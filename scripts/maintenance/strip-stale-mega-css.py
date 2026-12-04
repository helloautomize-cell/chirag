"""Remove the preview's old mega menu rules from per-page CSS.

42 generated pages carried a frozen copy of the preview header styles
(.mgrid, .mcol, .mi ...). Those inline rules load after globals.css and
override the live mega menu, so the dropdown looked different per page.
The header is styled only in app/globals.css; page CSS must not touch it.
"""
import glob, json, re

MEGA = re.compile(r"^\s*(\.has-mega\b|\.mega\b|\.mgrid\b|\.mfeat\b|\.mfo\b|\.mgo\b|\.mcol\b|\.mk\b|\.mi\b|\.msheet details \.mi\b)")
RULE = re.compile(r"([^{}@]+)\{([^{}]*)\}")

def keep(sel):
    parts = [p for p in sel.split(",") if p.strip()]
    return not all(MEGA.match(p) for p in parts)

def clean(css):
    def sub(m):
        sel = m.group(1)
        return m.group(0) if keep(sel) else ("\n" if sel.startswith("\n") else "")
    return RULE.sub(sub, css)

changed = 0
for f in sorted(glob.glob("lib/generated/pages/*.json")):
    d = json.load(open(f))
    new = clean(d.get("css", ""))
    if new != d.get("css", ""):
        d["css"] = new
        with open(f, "w") as fh:
            fh.write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
        changed += 1
print("cleaned", changed)
