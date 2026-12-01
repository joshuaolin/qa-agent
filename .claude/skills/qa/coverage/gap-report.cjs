const fs = require('fs');
const path = require('path');

class CoverageConfig {
  constructor(file) {
    const raw = JSON.parse(CoverageConfig.withoutBom(fs.readFileSync(file, 'utf8')));
    this.files = raw.files;
    this.headingPattern = new RegExp(raw.headingPattern);
    this.columns = raw.columns;
    this.requirementPattern = new RegExp(raw.requirementPattern);
    this.mapIdPattern = new RegExp(raw.mapIdPattern);
    this.tcId = raw.tcId;
    this.riskOrder = raw.riskOrder.map(CoverageConfig.lower);
    this.gapRisks = raw.gapRisks.map(CoverageConfig.lower);
    this.scoreRisk = CoverageConfig.lower(raw.scoreRisk);
    this.scoreLines = raw.scoreLines;
    this.passStatuses = raw.passStatuses.map(CoverageConfig.lower);
    this.failStatuses = raw.failStatuses.map(CoverageConfig.lower);
    this.notRunStatus = raw.notRunStatus;
    this.partMarkers = raw.partMarkers.map(CoverageConfig.wholePhrase);
    this.suiteLabels = raw.suiteLabels;
    this.designNoteFields = raw.designNoteFields;
    this.notWalkedStatuses = raw.notWalkedStatuses.map(CoverageConfig.lower);
    this.detailChars = raw.detailChars;
    this.gapKinds = raw.gapKinds;
  }

  static withoutBom(text) {
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  }

  static lower(text) {
    return String(text ?? '').trim().toLowerCase();
  }

  static wholePhrase(phrase) {
    const escaped = phrase.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    return new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, 'i');
  }

  isPartial(text) {
    return this.partMarkers.some((marker) => marker.test(text));
  }

  riskRank(risk) {
    const rank = this.riskOrder.indexOf(CoverageConfig.lower(risk));
    return rank === -1 ? this.riskOrder.length : rank;
  }

  kindRank(kind) {
    return this.gapKinds.findIndex((entry) => entry.key === kind);
  }

  kindLabel(kind) {
    return this.gapKinds.find((entry) => entry.key === kind).label;
  }

  formatTcId(ticket, seq) {
    return this.tcId.format.replace('{ticket}', ticket).replace('{seq}', String(seq).padStart(this.tcId.seqPad, '0'));
  }
}

class RiskTable {
  constructor(config) {
    this.config = config;
  }

  static cells(line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((cell) => cell.trim());
  }

  static isSeparator(cells) {
    return cells.every((cell) => /^:?-+:?$/.test(cell));
  }

  headingIndex(lines, headingText) {
    const found = [];
    lines.forEach((line, index) => {
      const match = line.match(this.config.headingPattern);
      if (match && match[2].startsWith(headingText)) found.push({ index, level: match[1].length, text: match[2] });
    });
    if (found.length === 0) throw new Error(`no heading starting with "${headingText}"`);
    if (found.length > 1) throw new Error(`${found.length} headings start with "${headingText}"; give more of the heading text`);
    return found[0];
  }

  tableLines(lines, heading) {
    const table = [];
    for (let i = heading.index + 1; i < lines.length; i++) {
      const match = lines[i].match(this.config.headingPattern);
      if (match && match[1].length <= heading.level) break;
      if (lines[i].trim().startsWith('|')) table.push(lines[i]);
      else if (table.length > 0) break;
    }
    if (table.length < 2) throw new Error(`no table under the heading "${heading.text}"`);
    return table;
  }

  columnIndexes(header) {
    const indexes = {};
    for (const [key, name] of Object.entries(this.config.columns)) {
      indexes[key] = header.findIndex((cell) => cell.toLowerCase() === name.toLowerCase());
      if (indexes[key] === -1) throw new Error(`risk table has no "${name}" column (has ${header.join(', ')})`);
    }
    return indexes;
  }

  read(file, headingText) {
    const lines = CoverageConfig.withoutBom(fs.readFileSync(file, 'utf8')).split(/\r?\n/);
    const heading = this.headingIndex(lines, headingText);
    const [header, ...body] = this.tableLines(lines, heading).map(RiskTable.cells);
    const indexes = this.columnIndexes(header);
    const rows = body.filter((cells) => !RiskTable.isSeparator(cells)).map((cells) => ({
      id: cells[indexes.id],
      row: cells[indexes.row],
      risk: CoverageConfig.lower(cells[indexes.risk]),
      why: cells[indexes.why],
    }));
    if (rows.length === 0) throw new Error(`the table under "${heading.text}" has no rows`);
    return { heading: heading.text, rows };
  }
}

class RunFolder {
  constructor(folder, config) {
    this.folder = folder;
    this.config = config;
  }

  file(key) {
    return path.join(this.folder, this.config.files[key]);
  }

  json(key, required) {
    const file = this.file(key);
    if (!fs.existsSync(file)) {
      if (required) throw new Error(`${file} not found`);
      return null;
    }
    try {
      return JSON.parse(CoverageConfig.withoutBom(fs.readFileSync(file, 'utf8')));
    } catch (error) {
      throw new Error(`${file} is not valid JSON: ${error.message}`);
    }
  }

  read() {
    if (!fs.existsSync(this.folder)) throw new Error(`run folder ${this.folder} not found`);
    const tcRows = this.json('tcRows', true);
    if (!Array.isArray(tcRows.rows)) throw new Error(`${this.file('tcRows')} has no rows array`);
    return { tcRows, coverage: this.json('coverage', false), results: this.json('results', false), explorer: this.json('explorer', false) };
  }
}

class CoverageGapReport {
  constructor(config, map, run) {
    this.config = config;
    this.map = map;
    this.run = run;
    this.unknown = [];
    this.ticket = run.tcRows.ticket;
    this.coverageBySeq = new Map((run.coverage || []).map((entry) => [entry.seq, entry]));
    this.resultByKey = new Map((run.results || []).map((entry) => [`${entry.seq}|${entry.locale}`, entry]));
    this.mapIndex = new Map(map.rows.map((row, index) => [row.id, index]));
    this.environments = this.findEnvironments();
    this.testCases = run.tcRows.rows.map((row) => this.testCase(row));
  }

  findEnvironments() {
    const order = Array.isArray(this.run.tcRows.order) ? [...this.run.tcRows.order] : [];
    for (const entry of this.run.results || []) if (!order.includes(entry.locale)) order.push(entry.locale);
    return order;
  }

  suiteCoverage(seq) {
    if (!this.run.coverage) return { level: 'unknown', text: null, script: null };
    const entry = this.coverageBySeq.get(seq);
    if (!entry) return { level: 'none', text: null, script: null, missing: true };
    const text = String(entry.automated ?? '').trim();
    if (!text) return { level: 'none', text: null, script: entry.script || null };
    const level = this.config.isPartial(text) ? 'part' : 'full';
    return { level, text, script: entry.script || null };
  }

  partClauses(text) {
    return text.split(/;\s*/).filter((clause) => this.config.isPartial(clause)).map((clause) => clause.trim());
  }

  status(seq, environment) {
    const entry = this.resultByKey.get(`${seq}|${environment}`);
    return entry ? { status: CoverageConfig.lower(entry.status), details: entry.details || '' } : { status: this.config.notRunStatus, details: '' };
  }

  testCase(row) {
    const requirement = String(row.requirement || '');
    const req = requirement.match(this.config.requirementPattern);
    const mapId = requirement.match(this.config.mapIdPattern);
    const id = this.config.formatTcId(this.ticket, row.seq);
    if (!req) this.unknown.push(`${id}: its requirement does not start with a [REQ-...] id, so it is not traced to a requirement`);
    if (!mapId) this.unknown.push(`${id}: its requirement names no MAP id, so it is not counted for any map row`);
    else if (!this.mapIndex.has(mapId[0])) this.unknown.push(`${id}: names ${mapId[0]}, which is not in the risk table`);
    const statuses = Object.fromEntries(this.environments.map((environment) => [environment, this.status(row.seq, environment)]));
    return { seq: row.seq, id, name: row.name, req: req ? req[1] : null, mapId: mapId ? mapId[0] : null, suite: this.suiteCoverage(row.seq), statuses };
  }

  isPass(status) {
    return this.config.passStatuses.includes(status);
  }

  isFail(status) {
    return this.config.failStatuses.includes(status);
  }

  rowSuite(testCases) {
    const labels = this.config.suiteLabels;
    if (testCases.length === 0) return labels.none;
    if (testCases.some((testCase) => testCase.suite.level === 'unknown')) return labels.unknown;
    if (testCases.every((testCase) => testCase.suite.level === 'full')) return labels.full;
    if (testCases.every((testCase) => testCase.suite.level === 'none')) return labels.none;
    return labels.part;
  }

  rowStatus(testCases, environment) {
    if (testCases.length === 0) return '-';
    const notPassing = new Map();
    for (const testCase of testCases) {
      const { status } = testCase.statuses[environment];
      if (this.isPass(status)) continue;
      if (!notPassing.has(status)) notPassing.set(status, []);
      notPassing.get(status).push(testCase.id);
    }
    if (notPassing.size === 0) return this.config.passStatuses[0];
    return [...notPassing.entries()].map(([status, ids]) => `${status}: ${ids.join(', ')}`).join('; ');
  }

  designNotes(mapId) {
    return this.config.designNoteFields
      .flatMap((field) => [].concat(this.run.tcRows[field] || []))
      .filter((line) => String(line).includes(mapId));
  }

  truncate(text) {
    const flat = String(text).replace(/\s+/g, ' ').trim();
    return flat.length > this.config.detailChars ? `${flat.slice(0, this.config.detailChars)}...` : flat;
  }

  rowGaps(row, testCases) {
    if (testCases.length > 0) return [];
    const kind = this.config.gapRisks.includes(row.risk) ? 'noTestCase' : 'notDesigned';
    const notes = this.designNotes(row.id);
    const detail = notes.length > 0 ? `tc_rows: ${notes.join(' / ')}` : 'no reason given in tc_rows';
    return [{ kind, risk: row.risk, mapId: row.id, row: row.row, tcId: '-', seq: 0, detail }];
  }

  testCaseGaps(testCase, row) {
    const base = { risk: row ? row.risk : 'unknown', mapId: testCase.mapId || '-', row: row ? row.row : '-', tcId: testCase.id, seq: testCase.seq };
    const gaps = [];
    const failed = this.environments.filter((environment) => this.isFail(testCase.statuses[environment].status));
    if (failed.length > 0) {
      const detail = failed.map((environment) => `${environment}: ${this.truncate(testCase.statuses[environment].details)}`).join(' / ');
      gaps.push({ ...base, kind: 'failed', detail });
    }
    if (testCase.suite.level === 'none') {
      const detail = testCase.suite.missing ? 'no entry in coverage.json' : `only ${testCase.suite.script || 'the run folder script'} covers it`;
      gaps.push({ ...base, kind: 'noSuite', detail });
    }
    if (testCase.suite.level === 'part') gaps.push({ ...base, kind: 'partSuite', detail: this.partClauses(testCase.suite.text).join(' / ') });
    return gaps;
  }

  sortGaps(gaps) {
    return gaps.sort((a, b) => this.config.riskRank(a.risk) - this.config.riskRank(b.risk)
      || this.config.kindRank(a.kind) - this.config.kindRank(b.kind)
      || (this.mapIndex.get(a.mapId) ?? Infinity) - (this.mapIndex.get(b.mapId) ?? Infinity)
      || a.seq - b.seq);
  }

  meetsScoreRule(rule, testCases) {
    if (testCases.length === 0 || this.environments.length === 0) return false;
    const passedOn = (environment) => (testCase) => this.isPass(testCase.statuses[environment].status);
    const rules = {
      everyTestCase: () => this.environments.every((environment) => testCases.every(passedOn(environment))),
      anyTestCase: () => this.environments.every((environment) => testCases.some(passedOn(environment))),
    };
    if (!rules[rule]) throw new Error(`unknown score rule "${rule}" (known: ${Object.keys(rules).join(', ')})`);
    return rules[rule]();
  }

  score(rows) {
    const scored = rows.filter((entry) => entry.row.risk === this.config.scoreRisk);
    const lines = this.config.scoreLines.map((line) => {
      const short = scored.filter((entry) => !this.meetsScoreRule(line.rule, entry.testCases)).map((entry) => entry.row.id);
      return { name: line.name, label: line.label, total: scored.length, passed: scored.length - short.length, short };
    });
    return { risk: this.config.scoreRisk, environments: this.environments, lines };
  }

  explorerNotes() {
    const explorer = this.run.explorer;
    if (!explorer) return [`${this.config.files.explorer} is not in the run folder, so which map rows were walked on the app is not known`];
    const walked = new Map((explorer.rows || []).map((row) => [row.id, CoverageConfig.lower(row.status)]));
    const notes = [];
    for (const row of this.map.rows) {
      if (!walked.has(row.id)) notes.push(`${row.id} (${row.row}): not walked by app-explorer (not in ${this.config.files.explorer} rows)`);
      else if (this.config.notWalkedStatuses.includes(walked.get(row.id))) notes.push(`${row.id} (${row.row}): app-explorer status "${walked.get(row.id)}"`);
    }
    for (const line of explorer.couldNotDetermine || []) notes.push(`app-explorer: ${line}`);
    return notes;
  }

  runNotes() {
    const notes = [];
    if (!this.run.coverage) notes.push(`${this.config.files.coverage} is not in the run folder, so suite coverage is unknown (shown as "${this.config.suiteLabels.unknown}")`);
    if (!this.run.results) notes.push(`${this.config.files.results} is not in the run folder, so every TC counts as "${this.config.notRunStatus}"`);
    const seqs = new Set(this.testCases.map((testCase) => testCase.seq));
    const strays = [...new Set((this.run.results || []).map((entry) => entry.seq).filter((seq) => !seqs.has(seq)))];
    if (strays.length > 0) notes.push(`${this.config.files.results} has results for seq ${strays.join(', ')}, which are not in ${this.config.files.tcRows}`);
    return notes;
  }

  build() {
    const rows = this.map.rows.map((row) => {
      const testCases = this.testCases.filter((testCase) => testCase.mapId === row.id);
      const statuses = Object.fromEntries(this.environments.map((environment) => [environment, this.rowStatus(testCases, environment)]));
      return { row, testCases, suite: this.rowSuite(testCases), statuses };
    });
    const rowById = new Map(this.map.rows.map((row) => [row.id, row]));
    const gaps = this.sortGaps([
      ...rows.flatMap((entry) => this.rowGaps(entry.row, entry.testCases)),
      ...this.testCases.flatMap((testCase) => this.testCaseGaps(testCase, rowById.get(testCase.mapId))),
    ]);
    return { ticket: this.ticket, heading: this.map.heading, environments: this.environments, testCases: this.testCases, rows, gaps, score: this.score(rows), couldNotDetermine: [...this.unknown, ...this.runNotes(), ...this.explorerNotes()] };
  }
}

class GapReportWriter {
  constructor(config, report, sources) {
    this.config = config;
    this.report = report;
    this.sources = sources;
  }

  static cell(value) {
    return String(value ?? '').replace(/\r?\n/g, ' ').replace(/(?<!\\)\|/g, '\\|');
  }

  static tableRow(values) {
    return `| ${values.map(GapReportWriter.cell).join(' | ')} |`;
  }

  static percent(passed, total) {
    return total === 0 ? 0 : Math.round((passed / total) * 100);
  }

  scoreLines() {
    const { risk, environments, lines } = this.report.score;
    const where = environments.length > 0 ? environments.join(', ') : 'no environment in the run';
    return lines.map(({ name, label, passed, total, short }) => {
      const line = `${name}: ${passed}/${total} ${risk}-risk rows (${GapReportWriter.percent(passed, total)}%), ${label} (${where})`;
      return short.length > 0 ? `${line}; short: ${short.join(', ')}` : line;
    });
  }

  mapTable() {
    const header = ['MAP id', 'Row', 'Risk', 'TCs', 'TC ids', 'Also in suite', ...this.report.environments];
    const lines = [GapReportWriter.tableRow(header), GapReportWriter.tableRow(header.map(() => '---'))];
    for (const entry of this.report.rows) {
      const ids = entry.testCases.map((testCase) => testCase.id).join(', ') || '-';
      lines.push(GapReportWriter.tableRow([entry.row.id, entry.row.row, entry.row.risk, entry.testCases.length, ids, entry.suite, ...this.report.environments.map((environment) => entry.statuses[environment])]));
    }
    return lines;
  }

  gapTable() {
    if (this.report.gaps.length === 0) return ['No gaps found.'];
    const header = ['#', 'Risk', 'Gap', 'MAP id', 'Row', 'TC', 'Detail'];
    const lines = [GapReportWriter.tableRow(header), GapReportWriter.tableRow(header.map(() => '---'))];
    this.report.gaps.forEach((gap, index) => {
      lines.push(GapReportWriter.tableRow([index + 1, gap.risk, this.config.kindLabel(gap.kind), gap.mapId, gap.row, gap.tcId, gap.detail]));
    });
    return lines;
  }

  markdown() {
    const notes = this.report.couldNotDetermine.length > 0 ? this.report.couldNotDetermine.map((line) => `- ${line}`) : ['- nothing noted'];
    const [headline, ...otherScores] = this.scoreLines();
    return [
      `# Coverage gaps: TC-${this.report.ticket}`,
      '',
      `- Map: \`${this.sources.map}\`, table "${this.report.heading}" (${this.report.rows.length} rows)`,
      `- Run: \`${this.sources.run}\`, ${this.report.testCases.length} TCs, environments ${this.report.environments.join(', ') || 'none'}`,
      `- Generated: ${this.sources.generatedAt}`,
      '',
      `**${headline}.**`,
      '',
      ...otherScores.map((line) => `${line}.`),
      ...(otherScores.length > 0 ? [''] : []),
      '## Map rows',
      '',
      ...this.mapTable(),
      '',
      '## Gaps, most risky first',
      '',
      ...this.gapTable(),
      '',
      '## Could not determine',
      '',
      ...notes,
      '',
    ].join('\n');
  }

  consoleSummary(outFile) {
    const lines = [...this.scoreLines().map((line) => `coverage-gaps: ${line}`), `coverage-gaps: ${this.report.gaps.length} gap(s), most risky first`];
    this.report.gaps.forEach((gap, index) => {
      lines.push(`  ${index + 1}. ${gap.risk} | ${this.config.kindLabel(gap.kind)} | ${gap.mapId} ${gap.tcId === '-' ? gap.row : gap.tcId}`);
    });
    lines.push(`coverage-gaps: ${this.report.couldNotDetermine.length} could-not-determine note(s)`);
    lines.push(`coverage-gaps: wrote ${outFile}`);
    return lines.join('\n');
  }
}

class Cli {
  static value(argv, index, flag) {
    const value = argv[index];
    if (value === undefined || value.startsWith('--')) throw new Error(`${flag} needs a value`);
    return value;
  }

  static options(argv) {
    const options = { map: null, riskHeading: null, run: null, config: path.join(__dirname, 'coverage.example.json') };
    const valued = { '--map': 'map', '--risk-heading': 'riskHeading', '--run': 'run', '--config': 'config' };
    for (let i = 0; i < argv.length; i++) {
      const arg = argv[i];
      if (valued[arg]) options[valued[arg]] = Cli.value(argv, ++i, arg);
      else throw new Error(`unknown option ${arg}`);
    }
    for (const [flag, key] of Object.entries(valued)) if (!options[key]) throw new Error(`${flag} is required`);
    return options;
  }

  static run(argv) {
    const options = Cli.options(argv);
    const config = new CoverageConfig(options.config);
    const map = new RiskTable(config).read(options.map, options.riskHeading);
    const run = new RunFolder(options.run, config).read();
    const report = new CoverageGapReport(config, map, run).build();
    const writer = new GapReportWriter(config, report, { map: options.map, run: options.run, generatedAt: new Date().toISOString() });
    const outFile = path.join(options.run, config.files.output);
    fs.writeFileSync(outFile, writer.markdown(), 'utf8');
    console.log(writer.consoleSummary(outFile));
    return 0;
  }
}

try {
  process.exitCode = Cli.run(process.argv.slice(2));
} catch (error) {
  console.error(`coverage-gaps: ${error.message}`);
  process.exitCode = 2;
}
