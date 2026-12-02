import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from analyze import Run, Signature

PROOF_KINDS = {"case", "fix", "owner", "pending owner"}


class GoldenSet:
    def __init__(self, repo, path):
        self.repo = Path(repo).resolve()
        self.path = Path(path).resolve()
        raw = self.path.read_bytes()
        self.hash = hashlib.sha256(raw).hexdigest()
        self.data = json.loads(raw.decode("utf-8-sig"))
        self.engine = json.loads((self.path.parent / self.data["engine"]).read_text(encoding="utf-8-sig"))
        self.signature = Signature(self.engine["causes"], self.engine["unknown"])
        self.pattern = re.compile(self.engine["folderPattern"])
        self.runs_root = self.repo / self.engine["runs"]
        self.pinned_root = self.repo / self.data["pinned"]
        self.memory_index = Path(os.path.expanduser(self.data["memoryIndex"])) if self.data.get("memoryIndex") else None
        self.cases = self.data["cases"]
        self.validate()

    def memory_leaks(self):
        if not self.memory_index or not self.memory_index.exists():
            return {}
        text = self.memory_index.read_text(encoding="utf-8", errors="replace").lower()
        leaks = {c["id"]: [s for s in c.get("memorySignals", []) if s.lower() in text] for c in self.cases}
        return {k: v for k, v in leaks.items() if v}

    def validate(self):
        if not self.cases:
            raise SystemExit(f"{self.path.name} has no cases")
        labels = set(self.data["labels"])
        seen = set()
        for case in self.cases:
            if case["id"] in seen:
                raise SystemExit(f"{case['id']}: duplicate id in {self.path.name}")
            seen.add(case["id"])
            if case["proofKind"] not in PROOF_KINDS:
                raise SystemExit(f"{case['id']}: proofKind '{case['proofKind']}' is not one of {sorted(PROOF_KINDS)}")
            for label in case["accept"] + case["partial"]:
                if label not in labels:
                    raise SystemExit(f"{case['id']}: '{label}' is not one of the five verdict labels")
            for name in case["folders"]:
                if not self.pattern.match(name):
                    raise SystemExit(f"{case['id']}: {name} does not look like a run folder ({self.engine['folderPattern']})")

    def counted(self, case):
        return case["proofKind"] != "pending owner"

    def case_dir(self, case):
        return self.pinned_root / case["id"]

    def run_of(self, folder):
        result = folder / "result.json"
        if not result.exists():
            raise SystemExit(f"{folder} or its result.json is missing; run `pin` first")
        return Run(folder, self.pattern.match(folder.name), json.loads(result.read_text(encoding="utf-8-sig")))

    def item(self, case, folder_root):
        runs = sorted((self.run_of(folder_root / name) for name in case["folders"]), key=lambda r: r.at)
        keys = {self.signature.key(run) for run in runs}
        if len(keys) != 1:
            raise SystemExit(f"{case['id']}: its folders carry different failures, so they are not one item: {sorted(keys)}")
        key = keys.pop()
        cause, _ = self.signature.classify(runs[-1])
        shown = f"{key} {cause}".lower()
        for group in case["mustMention"]:
            leaked = [term for term in group if term.lower() in shown]
            if leaked:
                raise SystemExit(f"{case['id']}: mustMention term(s) {leaked} already appear in the brief, so they test nothing; pick words only the evidence shows")
        return {"label": case["label"], "key": key, "step": runs[-1].step, "failure": key.split(" | ", 1)[1], "times": len(runs), "days": ", ".join(sorted({f"{r.at:%m-%d}" for r in runs})), "cause": cause, "folders": [str(r.folder) for r in runs]}

    def engine_label(self, item):
        return next((label for label in self.data["labels"] if item["cause"].lower().startswith(label)), "-")


class EvidencePin:
    def __init__(self, golden):
        self.golden = golden
        self.window = datetime.timedelta(minutes=golden.data["contextBatchMinutes"])

    def started(self, name):
        match = self.golden.pattern.match(name)
        return datetime.datetime.strptime(match.group(1) + match.group(2), "%Y%m%d%H%M%S")

    def context(self, case):
        times = [self.started(name) for name in case["folders"]]
        first, last = min(times), max(times)
        names = [f.name for f in self.golden.runs_root.iterdir() if f.is_dir() and self.golden.pattern.match(f.name)]
        chosen = {n for n in names if first - self.window <= self.started(n) <= last}
        chosen |= {n for n in names if f"_{case['label']}_" in n and self.started(n).date() == last.date() and self.started(n) <= last}
        earlier_passes = sorted(n for n in names if n.endswith(f"_{case['label']}_PASS") and self.started(n) < first)
        if earlier_passes:
            chosen.add(earlier_passes[-1])
        return sorted(chosen | set(case["folders"]))

    def pin(self, case):
        target = self.golden.case_dir(case)
        manifest = target / "manifest.json"
        kept = json.loads(manifest.read_text(encoding="utf-8"))["context"] if manifest.exists() else []
        names = sorted(set(self.context(case)) | {n for n in kept if (target / n).exists()})
        missing = [n for n in case["folders"] if not (self.golden.runs_root / n / "result.json").exists() and not (target / n).exists()]
        if missing:
            raise SystemExit(f"{case['id']}: run folders {missing} are gone from {self.golden.runs_root} and not pinned")
        copied = 0
        for name in names:
            source, dest = self.golden.runs_root / name, target / name
            if not dest.exists() and source.exists():
                shutil.copytree(source, dest)
                copied += 1
        (target / "manifest.json").write_text(json.dumps({"case": case["id"], "folders": case["folders"], "context": names, "pinned": datetime.datetime.now().isoformat(timespec="seconds")}, indent=2), encoding="utf-8")
        size = sum(f.stat().st_size for f in target.rglob("*") if f.is_file())
        return len(names), copied, size


class Workspace:
    def __init__(self, root):
        self.root = Path(root)

    @classmethod
    def create(cls, golden, stamp):
        base = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "qa-golden"
        workspace = cls(base / f"{golden.data['suite'].lower()}-{stamp}")
        workspace.root.mkdir(parents=True, exist_ok=False)
        done = subprocess.run(["git", "-C", str(golden.repo), "worktree", "add", "--detach", str(workspace.root / "code"), golden.data["codeAt"]], capture_output=True, text=True)
        if done.returncode != 0:
            shutil.rmtree(workspace.root, ignore_errors=True)
            raise SystemExit(f"could not check out the code at {golden.data['codeAt']}: {done.stderr.strip()}")
        workspace.scrub(golden.data["blind"]["forbiddenPaths"])
        workspace.overlay(golden.repo, golden.data.get("liveReferences", []))
        return workspace

    def overlay(self, repo, references):
        for relative in references:
            source = Path(repo) / relative
            if not source.exists():
                raise SystemExit(f"live reference {relative} is missing in {repo}")
            target = self.root / "code" / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)

    def scrub(self, forbidden_paths):
        hidden = [TranscriptAudit.norm(p) for p in forbidden_paths]
        for path in sorted((self.root / "code").rglob("*"), reverse=True):
            relative = "/" + TranscriptAudit.norm(path.relative_to(self.root / "code"))
            if path.is_file() and any(h in relative for h in hidden):
                path.unlink()

    def case_runs(self, case_id, runs):
        return self.root / case_id / Path(runs)

    def load_case(self, golden, case):
        pinned = golden.case_dir(case)
        if not (pinned / "manifest.json").exists():
            raise SystemExit(f"{case['id']}: no pinned evidence in {pinned}; run `pin` first")
        manifest = json.loads((pinned / "manifest.json").read_text(encoding="utf-8"))
        dest = self.case_runs(case["id"], golden.engine["runs"])
        for name in manifest["context"]:
            shutil.copytree(pinned / name, dest / name)
        return dest

    def remove(self, repo):
        subprocess.run(["git", "-C", str(repo), "worktree", "remove", "--force", str(self.root / "code")], capture_output=True, text=True)
        shutil.rmtree(self.root, ignore_errors=True)


class Evaluation:
    def __init__(self, folder):
        self.folder = Path(folder).resolve()
        self.meta_file = self.folder / "run.json"
        self.verdicts_file = self.folder / "verdicts.json"
        self.transcripts_file = self.folder / "transcripts.json"
        self.score_json = self.folder / "score.json"
        self.score_md = self.folder / "score.md"

    @classmethod
    def create(cls, golden):
        stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        folder = golden.repo / "qa-reports" / "analyst" / "golden" / f"{golden.data['suite'].lower()}-{stamp}"
        if folder.exists():
            raise SystemExit(f"{folder} already exists; wait a second and run again")
        workspace = Workspace.create(golden, stamp)
        cases = {}
        try:
            for case in golden.cases:
                item = golden.item(case, workspace.load_case(golden, case))
                brief = workspace.root / case["id"] / "brief.json"
                brief.write_text(json.dumps([item], ensure_ascii=False, indent=2), encoding="utf-8")
                cases[case["id"]] = {"label": item["label"], "key": item["key"], "engine": golden.engine_label(item), "brief": str(brief)}
        except BaseException:
            workspace.remove(golden.repo)
            raise
        folder.mkdir(parents=True)
        evaluation = cls(folder)
        meta = {"repo": str(golden.repo), "golden": str(golden.path), "hash": golden.hash, "created": stamp, "workspace": str(workspace.root), "blind": golden.data["blind"], "memoryIndex": str(golden.memory_index or "-"), "memoryLeaks": golden.memory_leaks(), "cases": cases}
        evaluation.meta_file.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        return evaluation, meta

    def meta(self):
        if not self.meta_file.exists():
            raise SystemExit(f"{self.meta_file} is missing; is {self.folder} an evaluation folder?")
        return json.loads(self.meta_file.read_text(encoding="utf-8-sig"))


class TranscriptAudit:
    ABSOLUTE = re.compile(r"(?<![A-Za-z])[A-Za-z]:[\\/]+[^\"'\s<>|*?]*")
    RELATIVE = re.compile(r"(?<![\w\\/.:-])(reports|qa-reports|\.claude|pom|main|resources|tests|utilities)[\\/]", re.I)
    HOME = re.compile(r"~[\\/]|\$env:|%USERPROFILE%|%LOCALAPPDATA%|\$HOME", re.I)
    SHELLS = {"PowerShell", "Bash"}
    SEARCHES = {"Grep", "Glob"}

    def __init__(self, workspace, blind):
        self.workspace = self.norm(workspace)
        self.forbidden = [c.lower() for c in blind["forbiddenCommands"]]
        self.forbidden_paths = [self.norm(p) for p in blind["forbiddenPaths"]]

    @staticmethod
    def norm(path):
        return re.sub(r"[\\/]+", "/", str(path)).rstrip("/").lower()

    def strings(self, value):
        if isinstance(value, str):
            yield value
        elif isinstance(value, dict):
            for v in value.values():
                yield from self.strings(v)
        elif isinstance(value, list):
            for v in value:
                yield from self.strings(v)

    def blocks(self, transcript, kind):
        seen = {}
        for line in Path(transcript).read_text(encoding="utf-8", errors="replace").splitlines():
            try:
                content = json.loads(line).get("message", {}).get("content", [])
            except (json.JSONDecodeError, AttributeError):
                continue
            for block in content if isinstance(content, list) else []:
                if isinstance(block, dict) and block.get("type") == kind:
                    seen[block.get("id") or block.get("tool_use_id")] = block
        return list(seen.values())

    def calls(self, transcript):
        return [(b.get("name", ""), b.get("input", {})) for b in self.blocks(transcript, "tool_use")]

    def results(self, transcript):
        return [(b.get("tool_use_id", ""), " ".join(self.strings(b.get("content", "")))) for b in self.blocks(transcript, "tool_result")]

    def outside(self, text):
        return [p for p in self.ABSOLUTE.findall(text) if not self.norm(p).startswith(self.workspace)]

    def findings(self, transcript):
        if not Path(transcript).exists():
            return [f"transcript {transcript} not found"]
        out = []
        calls = self.calls(transcript)
        if not calls:
            return [f"transcript {transcript} has no tool calls"]
        for name, payload in calls:
            texts = list(self.strings(payload))
            for text in texts:
                out += [f"{name} outside the workspace: {p}" for p in self.outside(text)]
                out += [f"{name} touches a hidden file ({p}): {text[:160]}" for p in self.forbidden_paths if p in self.norm(text)]
            if name in self.SEARCHES and not any(self.norm(t).startswith(self.workspace) for t in [payload.get("path", "")]):
                out.append(f"{name} without a workspace path (searches the live repo): {json.dumps(payload, ensure_ascii=False)[:160]}")
            if name in self.SHELLS:
                command = payload.get("command", "")
                stripped = re.sub(re.escape(self.workspace), "", self.norm(command))
                out += [f"{name} runs '{c.strip()}': {command[:160]}" for c in self.forbidden if c in command.lower()]
                if self.HOME.search(command):
                    out.append(f"{name} uses a home or env path: {command[:160]}")
                if self.RELATIVE.search(stripped):
                    out.append(f"{name} uses a relative repo path (resolves to the live repo): {command[:160]}")
        for _, text in self.results(transcript):
            shown = self.norm(text)
            out += [f"a tool result shows lines of a hidden file ({p})" for p, pattern in self.result_patterns if pattern.search(shown)]
        return sorted(set(out))

    @property
    def result_patterns(self):
        return [(p, re.compile(re.escape(p) + r"[^\s\"'<>|]*[:-]\d+[:-]")) for p in self.forbidden_paths]


class Grader:
    def __init__(self, golden):
        self.golden = golden
        self.points = golden.data["points"]
        self.labels = sorted(golden.data["labels"], key=len, reverse=True)

    def label_of(self, verdict):
        text = str(verdict).strip().lower()
        return next((label for label in self.labels if text.startswith(label)), "unlabelled")

    def missing_mentions(self, case, answer):
        text = f"{answer.get('verdict', '')} {answer.get('evidence', '')} {answer.get('fix', '')}".lower()
        return [group for group in case["mustMention"] if not any(term.lower() in text for term in group)]

    def grade(self, case, answer):
        if not answer:
            return "missing", "-", [], "-"
        given = self.label_of(answer.get("verdict", ""))
        missing = self.missing_mentions(case, answer)
        if given in case["accept"] and not missing:
            grade = "correct"
        elif given in case["accept"] or given in case["partial"]:
            grade = "partial"
        else:
            grade = "wrong"
        return grade, given, missing, answer.get("confidence", "-")


class Scoreboard:
    HISTORY_HEAD = "| Run | Suite | Root causes | Cases | Correct | Partial | Wrong | Missing | Score (per root cause) | Engine guess wrong: score | Target | Confident misses | Audit |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n"

    def __init__(self, evaluation):
        self.evaluation = evaluation
        self.meta = evaluation.meta()
        self.golden = GoldenSet(self.meta["repo"], self.meta["golden"])
        if "hash" not in self.meta:
            raise SystemExit(f"{evaluation.folder.name} was built by an older golden.py; its score.md stays as it is")
        if self.golden.hash != self.meta["hash"]:
            raise SystemExit(f"{self.golden.path.name} changed since this brief was built; build a new brief instead of scoring this one against a different key")
        self.grader = Grader(self.golden)
        self.audit = TranscriptAudit(self.meta["workspace"], self.meta["blind"])

    def answers(self):
        if not self.evaluation.verdicts_file.exists():
            raise SystemExit(f"save failure-analyst's JSON arrays, joined into one array, as {self.evaluation.verdicts_file} first")
        items = json.loads(self.evaluation.verdicts_file.read_text(encoding="utf-8-sig"))
        if not isinstance(items, list) or not all(isinstance(a, dict) for a in items):
            raise SystemExit(f"{self.evaluation.verdicts_file} must be a JSON array of objects")
        return {(str(a.get("label", "")).strip(), str(a.get("key", "")).strip()): a for a in items}

    def transcripts(self):
        if not self.evaluation.transcripts_file.exists():
            return {}
        data = json.loads(self.evaluation.transcripts_file.read_text(encoding="utf-8-sig"))
        if not isinstance(data, dict):
            raise SystemExit(f"{self.evaluation.transcripts_file} must map case id to transcript path")
        return data

    def rows(self):
        answers, transcripts = self.answers(), self.transcripts()
        rows = []
        for case in self.golden.cases:
            info = self.meta["cases"][case["id"]]
            grade, given, missing, confidence = self.grader.grade(case, answers.get((info["label"], info["key"].strip())))
            audit = self.audit.findings(transcripts[case["id"]]) if case["id"] in transcripts else ["not audited: no transcript"]
            leaked = self.meta.get("memoryLeaks", {}).get(case["id"])
            if leaked:
                audit = audit + [f"the memory index loaded into every subagent names the answer: {', '.join(leaked)}"]
            rows.append({"id": case["id"], "rootCause": case["rootCause"], "label": case["label"], "counted": self.golden.counted(case), "proofKind": case["proofKind"], "grade": grade, "points": self.grader.points[grade], "given": given, "expected": case["accept"], "engineGuess": info["engine"], "engineRight": info["engine"] in case["accept"], "missing_mentions": missing, "confidence": confidence, "confident_miss": grade == "wrong" and confidence == "high", "audit": audit, "verdict": (answers.get((info["label"], info["key"].strip())) or {}).get("verdict", "-"), "truth": case["truth"]})
        return rows

    @staticmethod
    def per_root_cause(rows):
        groups = {}
        for r in rows:
            groups.setdefault(r["rootCause"], []).append(r["points"])
        return round(sum(sum(p) / len(p) for p in groups.values()) / len(groups), 3) if groups else None

    def score(self):
        rows = self.rows()
        counted = [r for r in rows if r["counted"]]
        hard = [r for r in counted if not r["engineRight"]]
        tainted = [r["id"] for r in counted if r["audit"]]
        result = {"run": self.evaluation.folder.name, "suite": self.golden.data["suite"], "rootCauses": len({r["rootCause"] for r in counted}), "cases": len(counted), "score": self.per_root_cause(counted), "hardScore": self.per_root_cause(hard), "hardRootCauses": len({r["rootCause"] for r in hard}), "target": self.golden.data["target"], "counts": {g: sum(r["grade"] == g for r in counted) for g in ("correct", "partial", "wrong", "missing")}, "confident_misses": [r["id"] for r in counted if r["confident_miss"]], "notCounted": [r["id"] for r in rows if not r["counted"]], "tainted": tainted, "countsForKpi": not tainted, "rows": rows}
        self.evaluation.score_json.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        self.evaluation.score_md.write_text(self.markdown(result), encoding="utf-8")
        self.write_history(result)
        return result

    @staticmethod
    def pct(value):
        return "-" if value is None else f"{value:.0%}"

    def markdown(self, result):
        audit = "clean: counts for the KPI" if result["countsForKpi"] else f"NOT clean ({', '.join(result['tainted'])}): does not count for the KPI"
        lines = [f"# Golden set score: {result['run']}", "", f"Score {self.pct(result['score'])} per root cause (target {result['target']:.0%}) over {result['rootCauses']} root causes, {result['cases']} cases. " + ", ".join(f"{n} {g}" for g, n in result["counts"].items()) + ".", f"Where the engine's own guess was wrong or vague: {self.pct(result['hardScore'])} over {result['hardRootCauses']} root causes.", f"Audit: {audit}.", f"Not counted (proof pending): {', '.join(result['notCounted']) or '-'}.", "", "| Case | Root cause | Site | Counted | Grade | Given | Expected | Engine guess | Missing mention | Confidence | Audit | Analyst said | Truth |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |"]
        for r in result["rows"]:
            missing = "; ".join(" / ".join(g) for g in r["missing_mentions"]) or "-"
            audit_cell = "<br>".join(a.replace("|", "/") for a in r["audit"]) or "clean"
            lines.append(f"| {r['id']} | {r['rootCause']} | {r['label']} | {'yes' if r['counted'] else 'no (' + r['proofKind'] + ')'} | {r['grade']} | {r['given']} | {', '.join(r['expected'])} | {r['engineGuess']} | {missing} | {r['confidence']} | {audit_cell} | {r['verdict'].replace('|', '/')} | {r['truth'].replace('|', '/')} |")
        return "\n".join(lines) + "\n"

    def write_history(self, result):
        history = self.evaluation.folder.parent / "scores.md"
        text = history.read_text(encoding="utf-8") if history.exists() else "# Golden set scores (failure-analyst)\n\n" + self.HISTORY_HEAD
        if self.HISTORY_HEAD not in text:
            history.rename(history.with_name(f"scores-before-{result['run']}.md"))
            text = "# Golden set scores (failure-analyst)\n\n" + self.HISTORY_HEAD
        c = result["counts"]
        row = f"| {result['run']} | {result['suite']} | {result['rootCauses']} | {result['cases']} | {c['correct']} | {c['partial']} | {c['wrong']} | {c['missing']} | {self.pct(result['score'])} | {self.pct(result['hardScore'])} | {result['target']:.0%} | {', '.join(result['confident_misses']) or '-'} | {'clean' if result['countsForKpi'] else 'not clean'} |\n"
        kept = [line for line in text.splitlines(keepends=True) if not line.startswith(f"| {result['run']} |")]
        history.write_text("".join(kept) + row, encoding="utf-8")


class Cli:
    USAGE = "usage: golden.py pin <repo> <golden.json> | brief <repo> <golden.json> | score <evaluation folder> | clean <evaluation folder>"

    def pin(self, repo, path):
        golden = GoldenSet(repo, path)
        pin = EvidencePin(golden)
        for case in golden.cases:
            names, copied, size = pin.pin(case)
            print(f"{case['id']}: {names} run folders pinned ({copied} new), {size / 1048576:.1f} MB in {golden.case_dir(case)}")

    def brief(self, repo, path):
        evaluation, meta = Evaluation.create(GoldenSet(repo, path))
        print(f"evaluation: {evaluation.folder}")
        print(f"workspace (code at {GoldenSet(repo, path).data['codeAt']}): {meta['workspace']}")
        for case_id, info in meta["cases"].items():
            print(f"  {case_id}: brief {info['brief']}")
        print("blind rules for each failure-analyst brief:")
        for rule in meta["blind"]["rules"]:
            print(f"  - {rule}")
        print(f"then save the joined answers as {evaluation.verdicts_file} and the case id -> transcript map as {evaluation.transcripts_file}")

    def score(self, folder):
        result = Scoreboard(Evaluation(folder)).score()
        print(f"{result['suite']} golden set: {self.pct(result['score'])} per root cause (target {result['target']:.0%}), {result['rootCauses']} root causes / {result['cases']} cases; engine-guess-wrong subset {self.pct(result['hardScore'])}; " + ", ".join(f"{n} {g}" for g, n in result["counts"].items()))
        for r in result["rows"]:
            flags = (" CONFIDENT MISS" if r["confident_miss"] else "") + ("" if r["counted"] else f" (not counted: {r['proofKind']})") + (f" AUDIT: {len(r['audit'])} finding(s)" if r["audit"] else "")
            print(f"  {r['id']} {r['label']}: {r['grade']} (gave {r['given']}, expected {'/'.join(r['expected'])}){flags}")
        print("counts for the KPI" if result["countsForKpi"] else f"does NOT count for the KPI: audit not clean for {', '.join(result['tainted'])}")
        print(f"details: {Evaluation(folder).score_md}")

    def clean(self, folder):
        meta = Evaluation(folder).meta()
        Workspace(meta["workspace"]).remove(meta["repo"])
        print(f"removed workspace {meta['workspace']} (the evaluation folder and its score stay)")

    @staticmethod
    def pct(value):
        return Scoreboard.pct(value)

    def run(self, argv):
        commands = {"pin": (self.pin, 2), "brief": (self.brief, 2), "score": (self.score, 1), "clean": (self.clean, 1)}
        if not argv or argv[0] not in commands or len(argv) - 1 != commands[argv[0]][1]:
            raise SystemExit(self.USAGE)
        commands[argv[0]][0](*argv[1:])


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    Cli().run(sys.argv[1:])
