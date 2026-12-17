"""Create the printable editions from the published OpenDoers Markdown."""
from html import escape
from pathlib import Path
import re
from urllib.parse import urljoin

import yaml
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, SimpleDocTemplate

root = Path(__file__).resolve().parents[1]
public_print = root / "public" / "print"
archived_print = root / "archive" / "print"
origin = "https://weopendoers.org/"
green = colors.HexColor("#173d29")
ink = colors.HexColor("#182622")
muted = colors.HexColor("#455e51")

styles = {
    "title": ParagraphStyle("title", fontName="Helvetica-Bold", fontSize=29, leading=31, textColor=green, spaceAfter=10),
    "summary": ParagraphStyle("summary", fontName="Helvetica", fontSize=11, leading=15, textColor=muted, spaceAfter=9),
    "facts": ParagraphStyle("facts", fontName="Helvetica-Bold", fontSize=9, leading=13, textColor=green, spaceAfter=11),
    "heading": ParagraphStyle("heading", fontName="Helvetica-Bold", fontSize=13, leading=16, spaceBefore=9, spaceAfter=4, keepWithNext=True, textColor=green),
    "body": ParagraphStyle("body", fontName="Helvetica", fontSize=10.5, leading=14.2, spaceAfter=6, textColor=ink, alignment=TA_LEFT),
    "quote": ParagraphStyle("quote", fontName="Helvetica-Oblique", fontSize=10.3, leading=14, spaceBefore=2, spaceAfter=7, leftIndent=12, rightIndent=12, textColor=green),
}


def paragraph_text(value):
    return re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        lambda m: f'<link href="{escape(urljoin(origin, m[2]), quote=True)}" color="#176642">{escape(m[1])}</link>',
        escape(value, quote=False),
    )


def published_content(path):
    _, frontmatter, body = path.read_text(encoding="utf-8").split("---", 2)
    return yaml.safe_load(frontmatter), body.strip()


def page_frame(canvas, document, label, url):
    canvas.saveState()
    canvas.setTitle(document.title)
    canvas.setAuthor("OpenDoers")
    canvas.drawImage(str(root / "public/brand/favicon.png"), 43, 744, width=22, height=22, mask="auto")
    canvas.setFillColor(green)
    canvas.setFont("Helvetica-Bold", 9)
    canvas.drawString(74, 751, label)
    canvas.setStrokeColor(colors.HexColor("#b8c8be"))
    canvas.line(43, 737, 569, 737)
    canvas.line(43, 39, 569, 39)
    canvas.setFillColor(muted)
    canvas.setFont("Helvetica", 8)
    canvas.drawString(43, 25, url.removeprefix("https://"))
    canvas.linkURL(url, (43, 22, 400, 35), relative=0)
    canvas.drawRightString(569, 25, str(document.page))
    canvas.restoreState()


def export(path, url, output):
    output.mkdir(parents=True, exist_ok=True)
    data, body = published_content(path)
    playbook = data.get("playbook")
    label = f"OPENDOERS PLAYBOOK {playbook['number']:03d}" if playbook else "OPENDOERS STARTER KIT"
    document = SimpleDocTemplate(
        str(output / f"{path.stem}.pdf"), pagesize=letter, title=data["title"],
        leftMargin=43, rightMargin=43, topMargin=67, bottomMargin=51, invariant=1,
    )
    story = [Paragraph(escape(data["title"]), styles["title"])]
    if playbook:
        facts = f"{playbook['minutes']} minutes  ·  {playbook['cost']}  ·  {playbook['level']}  ·  {playbook['evidence'].replace('-', ' ').title()}"
        story.extend([
            Paragraph(escape(data["summary"]), styles["summary"]),
            Paragraph(escape(facts), styles["facts"]),
        ])
    for block in body.split("\n\n"):
        if block.startswith("## "):
            story.append(Paragraph(paragraph_text(block[3:]), styles["heading"]))
        elif block.startswith("> "):
            story.append(Paragraph(paragraph_text(" ".join(line.removeprefix("> ") for line in block.splitlines())), styles["quote"]))
        elif block.startswith("- ") or re.match(r"\d+\. ", block):
            for line in block.splitlines():
                text = "• " + line[2:] if line.startswith("- ") else line
                story.append(Paragraph(paragraph_text(text), styles["body"]))
        else:
            story.append(Paragraph(paragraph_text(" ".join(block.splitlines())), styles["body"]))

    def render_frame(canvas, doc):
        page_frame(canvas, doc, label, url)

    document.build(story, onFirstPage=render_frame, onLaterPages=render_frame)


export(root / "src/content/starter-kit.md", urljoin(origin, "starter-kit/"), public_print)
for path in sorted((root / "src/content/resources").glob("*.md")):
    data, _ = published_content(path)
    if data.get("draft") is False and data.get("playbook"):
        export(path, urljoin(origin, f"resources/{path.stem}/"), archived_print)
