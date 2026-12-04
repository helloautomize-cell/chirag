"""Convert a generated page's visible HTML into Markdown, for syncing content/*.md.

Usage: python3 scripts/maintenance/html-to-md.py <page-key>  (prints Markdown)
Drops SVG, scripts, styles and text inputs; keeps visible labels and buttons.
"""
import json, re, sys
from bs4 import BeautifulSoup
from markdownify import markdownify

h = json.load(open(f"lib/generated/pages/{sys.argv[1]}.json"))["html"]
soup = BeautifulSoup(h, "html.parser")
for t in soup(["svg", "script", "style", "input", "textarea", "noscript"]):
    t.decompose()
for t in soup.select('[aria-label="Breadcrumb"]'):
    t.decompose()
# block wrappers become paragraphs so their text does not run together
for t in soup.find_all(["div", "figure", "figcaption", "article", "aside", "header", "footer", "section", "nav", "main", "dt", "dd", "summary", "details", "form", "button", "label", "select", "option"]):
    t.name = "p"
from bs4 import NavigableString
for a in soup.find_all(["a", "b", "strong", "span", "small", "em", "i"]):
    nxt = a.next_sibling
    if nxt is None or (isinstance(nxt, NavigableString) and (not str(nxt) or str(nxt)[0] in " \n,.;:)!?")):
        continue
    a.insert_after(" ")
md = markdownify(str(soup), heading_style="ATX", bullets="-", strip=["span", "small", "i"])
md = re.sub(r"[ \t]+\n", "\n", md)
md = re.sub(r"^[ \t]+", "", md, flags=re.M)
md = re.sub(r"(?<=\S)  +", " ", md)
md = re.sub(r"\n{3,}", "\n\n", md).strip() + "\n"
print(md)
