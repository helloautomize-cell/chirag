"""Report sentences visible on a page (JSON html) that its Markdown lacks, and the reverse.

Usage: python3 scripts/maintenance/md-sync-report.py <page-key> <md-path>
"""
import json, re, sys, html as H

def text_of_html(h):
    h = re.sub(r"<(script|style|svg)\b.*?</\1>", " ", h, flags=re.S)
    h = re.sub(r"<br\s*/?>|</(p|li|h[1-6]|div|span|b|figcaption|summary|dt|dd|td|th|a|button|small)>", ". ", h)
    return H.unescape(re.sub(r"<[^>]+>", " ", h))

def text_of_md(m):
    m = re.sub(r"^---\n.*?\n---\n", "", m, flags=re.S)
    m = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", m)
    m = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", m)
    m = re.sub(r"[*_#>`|]", " ", m)
    return m.replace("\n", ". ")

def sents(t):
    t = re.sub(r"\s+", " ", t)
    out = set()
    for s in re.split(r"(?<=[.?!:])\s+|\.\s*\.", t):
        s = s.strip(" .")
        if len(s.split()) >= 5:
            out.add(re.sub(r"[^a-z0-9 ]", "", s.lower()).strip())
    return out

key, md = sys.argv[1], sys.argv[2]
hs = sents(text_of_html(json.load(open(f"lib/generated/pages/{key}.json"))["html"]))
ms_raw = open(md).read()
ms = sents(text_of_md(ms_raw))
flat_md = re.sub(r"[^a-z0-9 ]", "", re.sub(r"\s+", " ", text_of_md(ms_raw).lower()))
flat_h = re.sub(r"[^a-z0-9 ]", "", re.sub(r"\s+", " ", text_of_html(json.load(open(f"lib/generated/pages/{key}.json"))["html"]).lower()))
flat_md = re.sub(r" +", " ", flat_md); flat_h = re.sub(r" +", " ", flat_h)
miss_md = sorted(s for s in hs if s not in flat_md)
miss_h = sorted(s for s in ms if s not in flat_h)
print(f"== {key}: page-only {len(miss_md)}, md-only {len(miss_h)}")
for s in miss_md: print("  PAGE>", s[:200])
for s in miss_h: print("  MD  >", s[:200])
