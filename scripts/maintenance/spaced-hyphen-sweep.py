"""Replace ' - ' used as a dash in visible copy (house style: no dashes as punctuation).

Source titles become 'Publisher: Title'. Runs on page JSON html, Markdown,
references.json, the treatment page data and the JSON-LD schema.
"""
import glob, json, re

refs = json.load(open("resources/docs/seo/references.json"))
names = set()
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == "name" and isinstance(v, str) and " - " in v:
                names.add(v)
            walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(refs)
pairs = [(n, n.replace(" - ", ": ", 1)) for n in sorted(names, key=len, reverse=True)]
pairs += [
    ('<p class="asig">- Dr.', '<p class="asig">Dr.'),
    ("most in the OPD - on blood pressure", "most in the OPD, on blood pressure"),
    ("opens with a short message - type your details there", "opens with a short message. Type your details there"),
    ("European Heart Journal - Case Reports", "European Heart Journal: Case Reports"),
]
def fix(s):
    for a, b in pairs:
        s = s.replace(a, b)
        s = s.replace(a.replace("&", "&amp;"), b.replace("&", "&amp;"))
    return s

files = glob.glob("resources/content/**/*.md", recursive=True) + glob.glob("scripts/treatment-pages/pages/*.py") + ["lib/seo/schema.ts", "resources/docs/seo/references.json", "scripts/treatment-pages/build.py"]
n = 0
for f in files:
    s = open(f).read(); t = fix(s)
    if t != s: open(f, "w").write(t); n += 1
for f in glob.glob("lib/generated/pages/*.json"):
    d = json.load(open(f)); t = fix(d["html"])
    if t != d["html"]:
        d["html"] = t; open(f, "w").write(json.dumps(d, ensure_ascii=False, separators=(",", ":"))); n += 1
print("files changed", n, "names", len(names))
