import json
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
DRAWING = ('xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
           'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
           'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"')

LOOK = {
    "font": "Arial",
    "ink": "1A1A1A",
    "muted": "6B6B6B",
    "accent": "1F3864",
    "line": "D0D5DD",
    "zebra": "F3F5F8",
    "width": 9360,
    "label_width": 2700,
    "tile_gap": 160,
}

TILES = {
    "passed": ("2E7D32", "EEF6EE"),
    "failed": ("C62828", "FBEDED"),
    "blocked": ("B26A00", "FDF4E6"),
    "total": (LOOK["accent"], "EEF1F6"),
}


class OnePageReport:
    def __init__(self, config, base=Path(".")):
        self.config = config
        self.base = Path(base)
        self.media = {}
        self.extra_rels = []
        self.look = {**LOOK, **config.get("look", {})}

    @staticmethod
    def esc(s):
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

    def run(self, text, bold=False, size=21, color=None):
        font = self.look["font"]
        b = "<w:b/><w:bCs/>" if bold else ""
        return (f'<w:r><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}"/>{b}'
                f'<w:color w:val="{color or self.look["ink"]}"/><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr>'
                f'<w:t xml:space="preserve">{self.esc(text)}</w:t></w:r>')

    @staticmethod
    def para(runs, before=0, after=0, align=None, style=None, extra=""):
        st = f'<w:pStyle w:val="{style}"/>' if style else ""
        jc = f'<w:jc w:val="{align}"/>' if align else ""
        return (f'<w:p><w:pPr>{st}{extra}<w:spacing w:before="{before}" w:after="{after}"/>{jc}</w:pPr>'
                f'{runs}</w:p>')

    def heading(self, text):
        return f'<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t xml:space="preserve">{self.esc(text)}</w:t></w:r></w:p>'

    @staticmethod
    def borders(top=None, bottom=None, left=None, right=None):
        def side(name, spec):
            if not spec:
                return f'<w:{name} w:val="nil"/>'
            color, size = spec
            return f'<w:{name} w:val="single" w:sz="{size}" w:space="0" w:color="{color}"/>'
        return ("<w:tcBorders>" + side("top", top) + side("left", left)
                + side("bottom", bottom) + side("right", right) + "</w:tcBorders>")

    @staticmethod
    def cell(paragraphs, width, fill=None, tc_borders="", valign="center", mar=(70, 110)):
        shd = f'<w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>' if fill else ""
        v, h = mar
        margins = (f'<w:tcMar><w:top w:w="{v}" w:type="dxa"/><w:left w:w="{h}" w:type="dxa"/>'
                   f'<w:bottom w:w="{v}" w:type="dxa"/><w:right w:w="{h}" w:type="dxa"/></w:tcMar>')
        return (f'<w:tc><w:tcPr><w:tcW w:w="{width}" w:type="dxa"/>{tc_borders}{shd}{margins}'
                f'<w:vAlign w:val="{valign}"/></w:tcPr>{paragraphs}</w:tc>')

    @staticmethod
    def table(widths, rows_xml):
        grid = "".join(f'<w:gridCol w:w="{w}"/>' for w in widths)
        return (f'<w:tbl><w:tblPr><w:tblW w:w="{sum(widths)}" w:type="dxa"/>'
                f'<w:tblLayout w:type="fixed"/>'
                f'<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/>'
                f'<w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>'
                f'<w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar>'
                f'</w:tblPr><w:tblGrid>{grid}</w:tblGrid>{rows_xml}</w:tbl>')

    @staticmethod
    def row(cells, header=False):
        props = "<w:tblHeader/>" if header else ""
        return f"<w:tr><w:trPr>{props}<w:cantSplit/></w:trPr>{cells}</w:tr>"

    def key_values(self, items):
        widths = [self.look["label_width"], self.look["width"] - self.look["label_width"]]
        rows = ""
        for i, item in enumerate(items):
            label, value, note = item[0], item[1], item[2] if len(item) > 2 else ""
            bottom = (self.look["line"], 4) if i < len(items) - 1 else None
            b = self.borders(bottom=bottom)
            left = self.cell(self.para(self.run(label, color=self.look["muted"])), widths[0], tc_borders=b, mar=(80, 0))
            value_runs = self.run(value, bold=True)
            if note:
                value_runs += self.run("  " + note, color=self.look["muted"], size=19)
            right = self.cell(self.para(value_runs), widths[1], tc_borders=b, mar=(80, 80))
            rows += self.row(left + right)
        return self.table(widths, rows)

    def tiles(self, items):
        gap = self.look["tile_gap"]
        box = (self.look["width"] - gap * (len(items) - 1)) // len(items)
        widths = []
        cells = ""
        for i, item in enumerate(items):
            color, fill = TILES[item["kind"]]
            content = (self.para(self.run(str(item["value"]), bold=True, size=40, color=color), align="center")
                       + self.para(self.run(item["label"], size=18, color=self.look["muted"]), before=20, align="center"))
            cells += self.cell(content, box, fill=fill, tc_borders=self.borders(top=(color, 18)), mar=(110, 80))
            widths.append(box)
            if i < len(items) - 1:
                cells += self.cell(self.para(""), gap, tc_borders=self.borders())
                widths.append(gap)
        return self.table(widths, self.row(cells))

    def notes(self, items):
        self.note_lists += 1
        num = self.note_lists
        return "".join(
            self.para(self.run(text), after=60, extra=f'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="{num}"/></w:numPr>')
            for text in items)

    def grid(self, section):
        widths = list(section["widths"])
        widths.append(self.look["width"] - sum(widths))
        bold_column = section.get("bold_column")
        head = "".join(
            self.cell(self.para(self.run(t, bold=True, size=19, color="FFFFFF")), w, fill=self.look["accent"],
                      tc_borders=self.borders(), mar=(80, 110))
            for t, w in zip(section["header"], widths))
        body = ""
        for i, r in enumerate(section["rows"]):
            fill = self.look["zebra"] if i % 2 else None
            b = self.borders(bottom=(self.look["line"], 4))
            cells = "".join(
                self.cell(self.para(self.run(t, size=19, bold=(j == bold_column))), w, fill=fill, tc_borders=b, mar=(70, 110))
                for j, (t, w) in enumerate(zip(r, widths)))
            body += self.row(cells)
        return self.table(widths, self.row(head, header=True) + body)

    def relation(self, rel_type, target, external=False):
        rid = f"rId{len(self.extra_rels) + 4}"
        mode = ' TargetMode="External"' if external else ""
        self.extra_rels.append(
            f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/{rel_type}" '
            f'Target="{self.esc(target)}"{mode}/>')
        return rid

    @staticmethod
    def png_size(data):
        if data[:8] != b"\x89PNG\r\n\x1a\n":
            raise ValueError("images must be PNG files")
        return int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")

    def image(self, item):
        path = self.base / item["path"]
        data = path.read_bytes()
        px_w, px_h = self.png_size(data)
        name = f"image{len(self.media) + 1}.png"
        self.media[f"word/media/{name}"] = data
        rid = self.relation("image", f"media/{name}")
        width_in = min(item.get("width_in", 6.5), 6.5)
        cx = int(width_in * 914400)
        cy = int(cx * px_h / px_w)
        n = len(self.media)
        caption = item.get("caption", "")
        drawing = (
            f'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
            f'<wp:extent cx="{cx}" cy="{cy}"/><wp:docPr id="{n}" name="Picture {n}" descr="{self.esc(caption)}"/>'
            f'<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
            f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:pic><pic:nvPicPr><pic:cNvPr id="{n}" name="{name}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:ln w="6350"><a:solidFill><a:srgbClr val="{self.look["line"]}"/></a:solidFill></a:ln></pic:spPr>'
            f'</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>')
        keep = "<w:keepNext/>" if caption else ""
        out = self.para(drawing, before=60, extra=keep)
        if caption:
            out += self.para(self.run(caption, size=18, color=self.look["muted"]), before=40, after=120)
        return out

    def images(self, items):
        return "".join(self.image(item) for item in items)

    def links(self, items):
        out = ""
        for item in items:
            text, target, note = item[0], item[1], item[2] if len(item) > 2 else ""
            rid = self.relation("hyperlink", target, external=True)
            font = self.look["font"]
            link = (f'<w:hyperlink r:id="{rid}" w:history="1"><w:r><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}"/>'
                    f'<w:b/><w:bCs/><w:color w:val="0563C1"/><w:u w:val="single"/><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr>'
                    f'<w:t xml:space="preserve">{self.esc(text)}</w:t></w:r></w:hyperlink>')
            if note:
                link += self.run("  " + note, color=self.look["muted"], size=19)
            out += self.para(link, after=80)
        return out

    def paragraphs(self, items):
        return "".join(self.para(self.run(text), after=100) for text in items)

    def section(self, section):
        render = {
            "key_values": lambda s: self.key_values(s["items"]),
            "tiles": lambda s: self.tiles(s["items"]),
            "notes": lambda s: self.notes(s["items"]),
            "table": self.grid,
            "images": lambda s: self.images(s["items"]),
            "links": lambda s: self.links(s["items"]),
            "paragraphs": lambda s: self.paragraphs(s["items"]),
            "page_break": lambda s: '<w:p><w:r><w:br w:type="page"/></w:r></w:p>',
        }
        kind = section["kind"]
        if kind not in render:
            raise ValueError(f"unknown section kind '{kind}' ({', '.join(render)})")
        heading = self.heading(section["heading"]) if section.get("heading") else ""
        return heading + render[kind](section)

    def document(self):
        self.note_lists = 0
        self.media = {}
        self.extra_rels = []
        accent = self.look["accent"]
        parts = [
            self.para(self.run(self.config["title"], bold=True, size=36, color=accent), style="Title"),
            self.para(self.run(self.config["subtitle"], size=19, color=self.look["muted"]), after=120,
                      extra=f'<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="6" w:color="{accent}"/></w:pBdr>'),
        ]
        parts += [self.section(s) for s in self.config["sections"]]
        drawing = " " + DRAWING if self.media else ""
        sect = ('<w:sectPr><w:pgSz w:w="12240" w:h="15840"/>'
                '<w:pgMar w:top="1300" w:right="1440" w:bottom="1300" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>'
                '</w:sectPr>')
        return (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                f'<w:document {W} {R}{drawing}><w:body>{"".join(parts)}{sect}</w:body></w:document>')

    def styles(self):
        font, accent, ink = self.look["font"], self.look["accent"], self.look["ink"]
        return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles {W}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:eastAsia="{font}" w:cs="{font}"/>
<w:color w:val="{ink}"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault>
<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>
<w:pPr><w:spacing w:before="0" w:after="40"/></w:pPr><w:rPr><w:b/><w:bCs/><w:color w:val="{accent}"/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>
<w:pPr><w:keepNext/><w:spacing w:before="300" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr>
<w:rPr><w:b/><w:bCs/><w:color w:val="{accent}"/><w:sz w:val="25"/><w:szCs w:val="25"/></w:rPr></w:style>
</w:styles>'''

    def numbering(self):
        restarts = "".join(
            f'<w:num w:numId="{n}"><w:abstractNumId w:val="0"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>\n'
            for n in range(2, self.note_lists + 1))
        return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering {W}>
<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>
<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/>
<w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr>
<w:rPr><w:b/><w:bCs/><w:color w:val="{self.look["accent"]}"/></w:rPr></w:lvl></w:abstractNum>
<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
{restarts}</w:numbering>'''

    def core(self):
        return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>{self.esc(self.config["title"])}</dc:title><dc:creator>{self.esc(self.config.get("author", ""))}</dc:creator>
<dcterms:created xsi:type="dcterms:W3CDTF">{self.config.get("created", "2026-01-01")}T00:00:00Z</dcterms:created>
</cp:coreProperties>'''

    def parts(self):
        document = self.document()
        types = CONTENT_TYPES
        if self.media:
            types = types.replace('<Default Extension="xml"', '<Default Extension="png" ContentType="image/png"/>\n<Default Extension="xml"')
        rels = DOC_RELS.replace("</Relationships>", "".join(r + "\n" for r in self.extra_rels) + "</Relationships>")
        return {
            "[Content_Types].xml": types,
            "_rels/.rels": RELS,
            "word/document.xml": document,
            "word/_rels/document.xml.rels": rels,
            "word/styles.xml": self.styles(),
            "word/numbering.xml": self.numbering(),
            "word/settings.xml": SETTINGS,
            "docProps/core.xml": self.core(),
            "docProps/app.xml": APP,
        }

    def write(self, out):
        parts = self.parts()
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
            for name, content in parts.items():
                z.writestr(name, content.strip().encode("utf-8"))
            for name, data in self.media.items():
                z.writestr(name, data)
        with zipfile.ZipFile(out) as z:
            for name in z.namelist():
                if name not in self.media:
                    ET.fromstring(z.read(name))
            doc = z.read("word/document.xml").decode("utf-8")
        images = f"; images: {len(self.media)}" if self.media else ""
        print("XML OK", len(parts), "parts; tables:", doc.count("<w:tbl>"), "; rows:", str(doc.count("<w:tr>")) + images)


SETTINGS = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings {W}><w:defaultTabStop w:val="720"/><w:compat>
<w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/>
</w:compat></w:settings>'''

CONTENT_TYPES = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>'''

RELS = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>'''

DOC_RELS = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>'''

APP = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Office Word</Application></Properties>'''


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: one_page_report.py <report.json> <out.docx>")
    source = Path(sys.argv[1])
    OnePageReport(json.loads(source.read_text(encoding="utf-8-sig")), source.parent).write(sys.argv[2])
