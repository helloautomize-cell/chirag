"""Rewrite a content/*.md body from its generated page so both say the same thing.

Usage: python3 scripts/maintenance/md-sync.py <page-key> <md-path> ["## md-only heading" ...]
Frontmatter is kept. Any H2 section named in the extra arguments exists only in
the Markdown (extra help for readers of the .md mirror) and is carried over,
placed before the page's final H2.
"""
import re, subprocess, sys

key, path, keep = sys.argv[1], sys.argv[2], sys.argv[3:]
src = open(path).read()
m = re.match(r"^---\n.*?\n---\n", src, flags=re.S)
front, old = m.group(0), src[m.end():]
body = subprocess.run([sys.executable, "scripts/maintenance/html-to-md.py", key], capture_output=True, text=True, check=True).stdout
lines = body.split("\n")
if lines and lines[0].startswith("[Home](/)"):
    lines = lines[1:]
body = "\n".join(lines).strip() + "\n"

kept = []
for h in keep:
    mm = re.search(r"(^|\n)(" + re.escape(h) + r"\n.*?)(?=\n## |\Z)", old, flags=re.S)
    if not mm:
        sys.exit(f"section not found: {h}")
    # include a kicker line directly above the heading, if any
    kept.append(mm.group(2).strip())
if kept:
    idx = body.rfind("\n## ")
    # move back over a kicker paragraph that sits above the heading
    pre = body.rfind("\n\n", 0, idx)
    cut = pre if pre != -1 and "\n" not in body[pre + 2:idx].strip() else idx
    body = body[:cut] + "\n\n" + "\n\n".join(kept) + "\n" + body[cut:]
open(path, "w").write(front + "\n" + body)
print("synced", path)
