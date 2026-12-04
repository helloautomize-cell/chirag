#!/usr/bin/env python3
"""
Builds the seven December 2026 treatment pages from ONE template and one data
file per page, so the visible page (lib/generated/pages/*.json) and its
Markdown source (resources/content/treatments/*.md) always say the same thing.

    python3 scripts/treatment-pages/build.py            # build all
    python3 scripts/treatment-pages/build.py tavi       # build one

The template is the approved pacemaker page: same sections, classes, motion
script and styles. Only words, artwork and data differ per page. Edit a page
by editing scripts/treatment-pages/pages/<slug>.py and re-running this file.
"""
from __future__ import annotations

import html
import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
GEN = ROOT / "lib" / "generated" / "pages"
CONTENT = ROOT / "resources" / "content" / "treatments"
REFS = ROOT / "resources" / "docs" / "seo" / "references.json"
TEMPLATE = GEN / "treatments__pacemaker.json"
RC_ARTS = HERE / "related-art.json"

SLUGS = [
    "heart-attack-care",
    "icd-and-crt",
    "eps-and-rfa",
    "asd-device-closure",
    "tavi",
    "peripheral-angioplasty",
    "renal-artery-stenting",
]

PHONE = "+91 81200 12121"
TEL = "tel:+918120012121"

# --------------------------------------------------------------------------
# Line icons (24px grid, the site's stroke style)
# --------------------------------------------------------------------------
ICONS = {
    "clip": "M9 4h6v3H9zM7 6H5v15h14V6h-2M9 12h6M9 16h4",
    "numb": "M18 2l4 4M17 3l4 4-10 10H7v-4zM7 17l-4 4M14 6l4 4",
    "wire": "M4 20c4-2 4-8 8-8s4-6 8-8M20 4h.01",
    "device": "M5 8h11a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3H5zM19 12h2M8 12h5",
    "check": "M20 6L9 17l-5-5",
    "heart": "M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z",
    "ecg": "M2 12h4l2-5 3 10 3-8 2 3h6",
    "shield": "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    "clock": "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
    "phone": "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
    "stent": "M3 12h18M7 9h10v6H7zM10 9v6M14 9v6",
    "walk": "M13 5.5a1.5 1.5 0 1 0 0-.1M10 21l2-6 3 3v3M8 12l3-3h3l2 3 2 1M12 9l-2 6",
    "pill": "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM8.5 8.5l7 7",
    "bolt": "M13 2L4 14h7l-1 8 9-12h-7z",
    "valve": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 12V3M12 12l7.8 4.5M12 12l-7.8 4.5",
    "leg": "M9 2c.5 6 1 9 0 13l-1 6h7l-1-3c1-5 1-10 0-16",
    "kidney": "M15 4c-4 0-7 3-7 7 0 2 1 3 1 4s-2 2-2 4 2 2 4 2c5 0 8-4 8-9s-1-8-4-8zM12 11H6",
    "plug": "M7 12a5 5 0 1 0 10 0 5 5 0 0 0-10 0M3 12h4M17 12h4M12 9v6",
    "home": "M3 11l9-7 9 7v9H5v-9M10 20v-5h4v5",
    "car": "M3 16h18v-4l-3-5H6l-3 5zM7 16v2M17 16v2M3 12h18",
    "rupee": "M7 4h10M7 8h10M14 4c3 0 3 8-3 8H7l8 8",
    "calendar": "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4",
    "scan": "M4 4h16v12H4zM8 20h8M7 12l3-3 2 2 4-4",
    "drop": "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z",
    "bed": "M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-8v5M6 11.5a1.5 1.5 0 1 0 0-.1",
    "warn": "M12 3l10 18H2zM12 10v5M12 18v.01",
    "people": "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M21 20c0-2.5-1.5-4-4-4.6",
    "lungs": "M12 4v8M12 12c-2 0-3-2-5-2-2 0-3 3-3 6s1 4 3 4 5-1 5-4zM12 12c2 0 3-2 5-2 2 0 3 3 3 6s-1 4-3 4-5-1-5-4z",
    "flame": "M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 2 4 1-2 1-5 1-8z",
    "gauge": "M4 17a8 8 0 1 1 16 0M12 17l4-5M8 17h.01M16 17h.01",
    "doc": "M14 3H6v18h12V7ZM14 3v4h4M9 13h6M9 17h6",
    "foot": "M8 3c2 0 3 2 3 5s-1 5-1 8-1 5-3 5-3-2-3-4 1-4 1-7 0-7 3-7zM15 5h.01M17 7h.01M18 10h.01",
    "arrowr": "M5 12h14M13 6l6 6-6 6",
}


def icon(name: str, size: int = 26, sw: str = "1.9") -> str:
    d = ICONS[name]
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        f'<path d="{d}"/></svg>'
    )


ARROW = icon("arrowr", 16, "2.4")
ARROW18 = icon("arrowr", 18, "2.2")


# --------------------------------------------------------------------------
# Tiny markup helpers
# --------------------------------------------------------------------------
def esc(s: str) -> str:
    return html.escape(s, quote=False)


def rich(s: str) -> str:
    """Escape text but keep the small set of inline tags we author: <a>, <b>, <i>."""
    out = html.escape(s, quote=False)
    out = re.sub(r"&lt;(/?)(b|i|em|strong)&gt;", r"<\1\2>", out)
    out = re.sub(r'&lt;a href="([^"]+)"&gt;', r'<a href="\1">', out)
    out = out.replace("&lt;/a&gt;", "</a>")
    return out


def md_text(s: str) -> str:
    """Inline markup to Markdown."""
    s = re.sub(r'<a href="([^"]+)">(.*?)</a>', r"[\2](\1)", s)
    s = re.sub(r"</?(b|strong)>", "**", s)
    s = re.sub(r"</?(i|em)>", "*", s)
    return s


def h2(plain: str, it: str) -> str:
    return f'{esc(plain)} <span class="it">{esc(it)}</span>'


DCLASS = ["d0", "d1", "d2"]

# --------------------------------------------------------------------------
# Page builder
# --------------------------------------------------------------------------


def fold_when(p: dict) -> None:
    """The template's scenario row holds three cards. A fourth becomes a
    closing paragraph under the cards, so no card sits alone on a row."""
    wh = p["when"]
    if len(wh["items"]) > 3 and "after" not in wh:
        tag, t, d = wh["items"][3]
        wh["items"] = wh["items"][:3]
        wh["after"] = f"<b>{t}.</b> {d}"


def load_page(slug: str) -> dict:
    spec = importlib.util.spec_from_file_location(slug, HERE / "pages" / f"{slug.replace('-', '_')}.py")
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader
    spec.loader.exec_module(mod)
    return mod.PAGE


def build_html(p: dict, refs: list[tuple[str, str]], rc_arts: dict) -> str:
    o: list[str] = []
    w = o.append
    wa_msg = f"Hello Dr. Chirag Agrawal, I would like to ask about {p['waTopic']}."
    from urllib.parse import quote

    wa_href = "https://wa.me/918120012121?text=" + quote(wa_msg, safe="")

    # ---------- hero
    w('<section class="shero" data-hero aria-labelledby="h1"><div class="wrap"><div>\n')
    w(
        '<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>'
        f'<a href="/treatments/">Treatment</a><span>/</span><span>{esc(p["crumb"])}</span></nav>\n'
    )
    w(
        f'<p class="kicker">{esc(p["kicker"])}</p><h1 id="h1" class="rise">{esc(p["h1"][0])} '
        f'<span class="it">{esc(p["h1"][1])}</span></h1>\n'
    )
    w(f'<p class="lead rv d1">{rich(p["lead"])}</p><div class="sfacts rv d1">')
    for ic, t in p["sfacts"]:
        w(f"<span>{icon(ic, 16)}{esc(t)}</span>")
    w("</div>\n")
    w(
        f'<div class="ctas rv d2"><a class="btn btn-red mag" href="/book/">Book a visit {ARROW}</a>'
        f'<a class="btn btn-ghost mag" data-wa="{esc(wa_msg)}" href="{wa_href}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>\n'
    )
    t1, t2 = p["heroTags"]
    w(
        f'<div class="sstage rv d2" aria-hidden="true">{p["heroArt"]}'
        f'<span class="tg" style="left:6%;top:8%"><small>{esc(t1[0])}</small>{esc(t1[1])}</span>'
        f'<span class="tg b" style="right:6%;bottom:10%"><small>{esc(t2[0])}</small>{esc(t2[1])}</span></div></div></section>\n'
    )

    # ---------- urgent card (heart attack page only)
    if p.get("urgent"):
        u = p["urgent"]
        w(
            '<div class="wrap"><div class="sos2" style="margin-top:28px"><b>'
            f'{esc(u["title"])}</b><p>{rich(u["text"])}</p>'
            f'<a href="{TEL}">Call Chirag Heart Care on {PHONE}</a>, or <a href="tel:108">108</a> or <a href="tel:112">112</a> for an ambulance</div></div>\n'
        )

    # ---------- centres
    w(
        '<section class="gsec" id="centres" aria-labelledby="centres-h"><div class="wrap"><p class="kicker">At Chirag Heart Care</p>'
        f'<h2 class="rise" id="centres-h">{h2(*p["centres"]["h2"])}</h2><p class="lead">{rich(p["centres"]["text"])}</p></div></section>\n'
    )

    # ---------- meta bar
    w(
        '<div class="ameta"><div class="wrap"><img class="av" src="/images/whitecoat.jpg" alt="" width="40" height="40">'
        "<span>Written and medically reviewed by <b>Dr. Chirag Agrawal</b>, interventional cardiologist</span>"
        '<span class="sep"></span><span>Updated <b>4 December 2026</b></span><span class="sep"></span>'
        f'<span>About {p["readMin"]} minutes to read</span>'
        f'<a class="em" href="{TEL}">Chest pain now? Call {PHONE} · Ambulance 108 or 112</a></div></div>\n'
    )

    # ---------- guide + toc
    toc = [
        ("minute", "In one minute"),
        ("when", p["when"]["toc"]),
        ("how", "How it is done"),
        ("shows", p["shows"]["toc"]),
        ("recovery", "Recovery"),
        ("deep", "In depth"),
        ("risks", "The risks"),
        ("faq", "Questions"),
    ]
    w('<div class="wrap guide"><aside class="toc" aria-label="On this page"><p>On this page</p><ol id="toc"><span class="fill" id="tocf"></span>')
    for i, t in toc:
        w(f'<li><a href="#{i}">{esc(t)}</a></li>')
    w("</ol></aside><article>")

    # ---------- minute
    m = p["minute"]
    w(
        '<section class="gsec" id="minute" aria-labelledby="minute-h"><p class="kicker">In one minute</p>'
        '<h2 id="minute-h" class="rise">The short <span class="it">version.</span></h2><div class="mbento">'
        f'<div class="mb big rv">{p["bentoArt"]}<div><h3>{esc(m["big"][0])}</h3><p style="margin-top:12px">{rich(m["big"][1])}</p></div></div>'
    )
    for k, (ic, t, d) in enumerate(m["tiles"]):
        red = " red" if k == 3 else ""
        w(f'<div class="mb rv{red} {DCLASS[k % 3]}"><span class="ic">{icon(ic)}</span><h3>{esc(t)}</h3><p>{rich(d)}</p></div>')
    w("</div></section>")

    # ---------- when
    wh = p["when"]
    w(
        f'<section class="gsec" id="when" aria-labelledby="when-h"><p class="kicker">{esc(wh["toc"])}</p>'
        f'<h2 id="when-h" class="rise">{h2(*wh["h2"])}</h2>'
    )
    if wh.get("lead"):
        w(f'<p class="lead rv">{rich(wh["lead"])}</p>')
    w('<div class="scen">')
    for k, (tag, t, d) in enumerate(wh["items"]):
        w(
            f'<article class="sc rv {DCLASS[k % 3]}" tabindex="0"><span class="tag">{esc(tag)}</span>'
            f'<span class="no" aria-hidden="true">{k + 1:02d}</span><h3>{esc(t)}</h3><p>{rich(d)}</p></article>'
        )
    w("</div>")
    if wh.get("after"):
        w(f'<p class="lead rv" style="margin-top:22px">{rich(wh["after"])}</p>')
    w("</section>")

    # ---------- how (5 steps)
    steps = p["steps"]
    assert len(steps) == 5
    w(
        '<section class="gsec" id="how" aria-labelledby="how-h"><p class="kicker">How it is done</p>'
        f'<h2 id="how-h" class="rise">{h2(*p.get("stepsH2", ("Five steps,", "start to finish.")))}</h2>'
        '<div class="steps rv" id="steps" role="group" aria-roledescription="carousel" aria-label="The steps"><div class="stv big" aria-hidden="true">'
    )
    for k, (ic, _, _) in enumerate(steps):
        w(f'<div class="sn{" on" if k == 0 else ""}"><b>{k + 1:02d}</b><span>{icon(ic, 56)}</span></div>')
    w('</div><div class="stt" aria-live="polite">')
    for k, (_, t, d) in enumerate(steps):
        w(f'<article{" class=\"on\"" if k == 0 else ""}><small>Step {k + 1} of 5</small><h3>{esc(t)}</h3><p>{rich(d)}</p></article>')
    w(
        '</div><div class="stc"><div class="num" id="stnum"></div><button class="ring" id="ring" type="button" aria-label="Pause the steps">'
        '<svg viewBox="0 0 56 56" aria-hidden="true"><circle class="bg" cx="28" cy="28" r="26"/><circle class="fg" id="ringfg" cx="28" cy="28" r="26"/></svg>'
        '<span class="pp" aria-hidden="true"><i></i><i></i></span></button></div></div>'
    )
    if p.get("stepsNote"):
        w(f'<p class="lead rv" style="margin-top:22px">{rich(p["stepsNote"])}</p>')
    w("</section>")

    # ---------- shows
    sh = p["shows"]
    w(
        f'<section class="gsec" id="shows" aria-labelledby="shows-h"><p class="kicker">{esc(sh["toc"])}</p>'
        f'<h2 id="shows-h" class="rise">{h2(*sh["h2"])}</h2><p class="lead rv">Tap each one to read more.</p>'
        '<div class="shows"><div class="shl" id="shl">'
    )
    for k, (ic, t, d) in enumerate(sh["items"]):
        w(f'<button type="button" aria-pressed="{"true" if k == 0 else "false"}" data-i="{k}">{esc(t)}<i>{k + 1:02d}</i></button>')
    w('</div><div class="shp rv" aria-live="polite">')
    for k, (ic, t, d) in enumerate(sh["items"]):
        w(
            f'<div class="pn{" on" if k == 0 else ""}"><small>{esc(sh["toc"])}</small><h3>{esc(t)}</h3><p>{rich(d)}</p>'
            f'<span class="bigi">{icon(ic, 220)}</span></div>'
        )
    w("</div></div></section>")

    # ---------- recovery (slider data lives in the script)
    w(
        '<section class="gsec" id="recovery" aria-labelledby="recovery-h"><p class="kicker">Recovery</p>'
        f'<h2 id="recovery-h" class="rise">{h2(*p["recovery"]["h2"])}</h2><p class="lead rv">{rich(p["recovery"]["lead"])}</p>'
        '<div class="rec rv"><div class="rtrack"><input type="range" id="rr" min="0" max="'
        f'{len(p["recovery"]["stages"]) - 1}" step="1" value="0" aria-label="Stage"></div><div class="rticks" id="rticks"></div><div class="rcard" id="rcard"></div></div>'
    )
    # no-JS / crawler copy of the slider
    w('<noscript><ul>')
    for st in p["recovery"]["stages"]:
        w(f"<li><b>{esc(st[0])}.</b> You can: {esc(st[1])} Avoid: {esc(st[2])}</li>")
    w("</ul></noscript></section>")

    # ---------- in depth
    dp = p["deep"]
    w(
        '<section class="gsec" id="deep" aria-labelledby="deep-h"><p class="kicker">In depth</p>'
        f'<h2 id="deep-h" class="rise">{h2(*dp["h2"])}</h2><p class="lead rv">{rich(dp["lead"])}</p>'
        f'<figure class="dfig rv"><figure class="pslot has " style="aspect-ratio:16/9"><img src="/images/{dp["img"]}" alt="{esc(dp["alt"])}" loading="lazy"></figure>'
        f'<figcaption>{esc(dp["caption"])}</figcaption></figure><div class="deep"><div class="dtext">'
    )
    for title, paras in deep_sections(p):
        w(f"<h3>{esc(title)}</h3>")
        for para in paras:
            w(f"<p>{rich(para)}</p>")
    w(
        '</div><aside class="dnote rv"><figure class="pslot has " style="aspect-ratio:4/5"><img src="/images/d-note.jpg" alt="Dr. Chirag Agrawal at his consultation desk" loading="lazy"></figure>'
        f'<p class="dq">&ldquo;{esc(dp["quote"])}&rdquo;</p><p class="dby"><b>Dr. Chirag Agrawal</b>A note from your cardiologist</p></aside></div></section>'
    )

    # ---------- risks
    rk = p["risks"]
    w(
        '<section class="gsec" id="risks" aria-labelledby="risks-h"><p class="kicker">The risks</p>'
        '<h2 id="risks-h" class="rise">Honest, <span class="it">not frightening.</span></h2>'
        f'<p class="lead rv">{rich(rk["lead"])}</p><div class="risks">'
    )
    tiers = [("r1", "More common, usually minor", 1), ("r2", "Uncommon", 2), ("r3", "Rare but serious", 3)]
    for k, (cls, title, n) in enumerate(tiers):
        meter = "".join('<i class="f"></i>' if j < n else "<i></i>" for j in range(3))
        items = "".join(f"<li>{rich(x)}</li>" for x in rk["tiers"][k])
        w(f'<div class="rk {cls} rv {DCLASS[k]}"><span class="meter" aria-hidden="true">{meter}</span><h3>{title}</h3><ul>{items}</ul></div>')
    w("</div></section>")

    # ---------- patient answers
    if p.get("answers"):
        w(
            '<section class="gsec refs" id="patient-answers" aria-labelledby="pa-h"><p class="kicker">Patient answers</p>'
            '<h2 id="pa-h">Questions patients ask about this.</h2><ul>'
        )
        for url, t in p["answers"]:
            w(f'<li><a href="{url}">{esc(t)}</a></li>')
        w("</ul></section>")

    # ---------- sources
    w(
        '<section class="gsec refs" id="sources" aria-labelledby="src-h"><p class="kicker">Sources and further reading</p>'
        '<h2 id="src-h">What this page is based on.</h2><ul>'
    )
    for name, url in refs:
        w(f'<li><a href="{url}" target="_blank" rel="noopener">{esc(name)}</a></li>')
    w("</ul></section>")

    # ---------- FAQ
    w(
        '<section class="gsec" id="faq" aria-labelledby="faq-h"><p class="kicker">Questions</p>'
        '<h2 id="faq-h" class="rise">What people <span class="it">ask us.</span></h2><div class="gfaq">'
    )
    for q, a in p["faqs"]:
        w(f'<details><summary>{esc(q)}<i aria-hidden="true"></i></summary><div class="a">{rich(a)}</div></details>')
    w("</div></section>")

    # ---------- related
    w(
        '<section class="gsec" id="related" aria-labelledby="re-h" style="padding-bottom:60px"><div style="display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap">'
        '<div><p class="kicker">Related</p><h2 id="re-h" class="rise" style="font-size:clamp(30px,3vw,44px)">Read <span class="it" style="color:var(--accent)">next.</span></h2></div>'
        f'<div class="relnav"><button type="button" id="rlP" aria-label="Previous">{icon("arrowr", 18, "2.2").replace("<path", "<path transform=\"rotate(180 12 12)\"")}</button>'
        f'<button type="button" id="rlN" aria-label="Next">{ARROW18}</button></div></div><div class="rel" id="rel">'
    )
    for href in p["related"]:
        art, small, title = rc_arts[href]
        w(f'<a class="rc" href="{href}"><div class="art">{art}</div><div class="t"><small>{esc(small)}</small><h3>{esc(title)}</h3></div></a>')
    w(
        '</div><p class="rev"><i></i>Medically reviewed by Dr. Chirag Agrawal · 4 December 2026. This guide explains the usual approach and does not replace advice about your own heart.'
        '<span class="sr">Medically reviewed by Dr. Chirag Agrawal, MBBS, MD (Medicine), DM (Cardiology), Consultant Interventional Cardiologist, Chirag Heart Care. Reg. CGMC 17355/2026.</span></p></section></article></div>\n'
    )

    # ---------- emergency strip + closing band
    w(
        '<div class="wrap"><div class="sos2"><b>Chest pain right now?</b><p>Pain or pressure in the chest that lasts more than a few minutes, '
        "with sweating or breathlessness, can be a heart attack.</p>"
        f'<a href="{TEL}">Call Chirag Heart Care on {PHONE}</a>, or <a href="tel:108">108</a> or <a href="tel:112">112</a> for an ambulance</div></div>\n'
    )
    cb = p["band"]
    w(
        f'<section class="ctaband" aria-labelledby="cb-h">{BAND_PULSE}\n<div class="wrap cx-grid"><div class="cx-copy"><p class="kicker">{esc(cb["kicker"])}</p>'
        f'<h2 id="cb-h" class="rise">{h2(*cb["h2"])}</h2><p class="lead rv d1">{rich(cb["lead"])}</p>\n'
        f'<div class="row2 rv d2"><a class="btn btn-red mag" href="/book/">Book a visit {ARROW18}</a><a class="btn btn-ghost mag" href="/treatments/">All treatments</a></div>'
        f'<p class="cx-em">Chest pain right now? Do not wait for an appointment. Call <a href="{TEL}">{PHONE}</a>, or <a href="tel:108">108</a> or <a href="tel:112">112</a> for an ambulance.</p></div>'
        f'<figure class="cx-ph rv d2"><img src="/images/{cb["img"]}" alt="{esc(cb["alt"])}" loading="lazy"><figcaption><span class="pip"></span>Raipur · Bhilai</figcaption></figure></div>\n</section>'
    )
    return "".join(o)


BAND_PULSE = ""  # filled from the template


def build_md(p: dict, refs: list[tuple[str, str]], rc_arts: dict, words: int) -> str:
    L: list[str] = []
    a = L.append

    def q(s: str) -> str:
        return json.dumps(s, ensure_ascii=False)

    a("---")
    a(f"title: {q(p['title'])}")
    a(f"seoTitleBase: {q(p['seoTitleBase'])}")
    a(f"h1: {q(p['h1'][0] + ' ' + p['h1'][1])}")
    a(f"url: {q(p['url'])}")
    a('type: "procedure"')
    a(f"description: {q(p['description'])}")
    a(f"ogImage: {q('/images/' + p['ogImage'])}")
    a('reviewer: "Dr. Chirag Agrawal"')
    a('lastReviewed: "2026-12-04"')
    a(f"previewFile: {q('generated: scripts/treatment-pages/pages/' + p['slug'].replace('-', '_') + '.py')}")
    a(f"wordCount: {words}")
    a("faqs:")
    for qq, aa in p["faqs"]:
        a(f"  - q: {q(md_text(qq))}")
        a(f"    a: {q(re.sub(r'<[^>]+>', '', aa))}")
    a("---")
    a("")
    a("<!-- Generated by scripts/treatment-pages/build.py from the page data file. Edit the data file, not this file. -->")
    a("")
    a(p["kicker"])
    a("")
    a(f"# {p['h1'][0]} {p['h1'][1]}")
    a("")
    a(md_text(p["lead"]))
    a("")
    a(" · ".join(t for _, t in p["sfacts"]))
    a("")
    a("[Book a visit](/book/) · [Ask on WhatsApp](https://wa.me/918120012121)")
    a("")
    if p.get("urgent"):
        a(f"> **{p['urgent']['title']}** {md_text(p['urgent']['text'])} Call Chirag Heart Care on [{PHONE}]({TEL}), or [108](tel:108) or [112](tel:112) for an ambulance.")
        a("")
    a("At Chirag Heart Care")
    a("")
    a(f"## {' '.join(p['centres']['h2'])}")
    a("")
    a(md_text(p["centres"]["text"]))
    a("")
    a(f"Written and medically reviewed by **Dr. Chirag Agrawal**, interventional cardiologist · Updated **4 December 2026** · About {p['readMin']} minutes to read · [Chest pain now? Call {PHONE}]({TEL})")
    a("")
    a("In one minute")
    a("")
    a("## The short version.")
    a("")
    m = p["minute"]
    a(f"### {m['big'][0]}")
    a("")
    a(md_text(m["big"][1]))
    a("")
    for _, t, d in m["tiles"]:
        a(f"### {t}")
        a("")
        a(md_text(d))
        a("")
    wh = p["when"]
    a(wh["toc"])
    a("")
    a(f"## {' '.join(wh['h2'])}")
    a("")
    if wh.get("lead"):
        a(md_text(wh["lead"]))
        a("")
    for tag, t, d in wh["items"]:
        a(tag)
        a("")
        a(f"### {t}")
        a("")
        a(md_text(d))
        a("")
    if wh.get("after"):
        a(md_text(wh["after"]))
        a("")
    a("How it is done")
    a("")
    a(f"## {' '.join(p.get('stepsH2', ('Five steps,', 'start to finish.')))}")
    a("")
    for k, (_, t, d) in enumerate(p["steps"]):
        a(f"Step {k + 1} of 5")
        a("")
        a(f"### {t}")
        a("")
        a(md_text(d))
        a("")
    if p.get("stepsNote"):
        a(md_text(p["stepsNote"]))
        a("")
    sh = p["shows"]
    a(sh["toc"])
    a("")
    a(f"## {' '.join(sh['h2'])}")
    a("")
    for _, t, d in sh["items"]:
        a(f"### {t}")
        a("")
        a(md_text(d))
        a("")
    a("Recovery")
    a("")
    a(f"## {' '.join(p['recovery']['h2'])}")
    a("")
    a(md_text(p["recovery"]["lead"]))
    a("")
    for st in p["recovery"]["stages"]:
        a(f"- **{st[0]}.** You can: {st[1]} Avoid: {st[2]}")
    a("")
    dp = p["deep"]
    a("In depth")
    a("")
    a(f"## {' '.join(dp['h2'])}")
    a("")
    a(md_text(dp["lead"]))
    a("")
    a(f"![{dp['alt']}](/images/{dp['img']})")
    a("")
    a(dp["caption"])
    a("")
    for title, paras in deep_sections(p):
        a(f"### {title}")
        a("")
        for para in paras:
            a(md_text(para))
            a("")
    a(f"> {dp['quote']}")
    a(">")
    a("> **Dr. Chirag Agrawal**, a note from your cardiologist")
    a("")
    rk = p["risks"]
    a("The risks")
    a("")
    a("## Honest, not frightening.")
    a("")
    a(md_text(rk["lead"]))
    a("")
    for (title, _), items in zip([("More common, usually minor", 1), ("Uncommon", 2), ("Rare but serious", 3)], rk["tiers"]):
        a(f"### {title}")
        a("")
        for x in items:
            a(f"- {md_text(x)}")
        a("")
    if p.get("answers"):
        a("Patient answers")
        a("")
        a("## Questions patients ask about this.")
        a("")
        for url, t in p["answers"]:
            a(f"- [{t}]({url})")
        a("")
    a("Sources and further reading")
    a("")
    a("## What this page is based on.")
    a("")
    for name, url in refs:
        a(f"- [{name}]({url})")
    a("")
    a("Questions")
    a("")
    a("## What people ask us.")
    a("")
    for qq, aa in p["faqs"]:
        a(f"### {qq}")
        a("")
        a(md_text(aa))
        a("")
    a("Related")
    a("")
    a("## Read next.")
    a("")
    for href in p["related"]:
        _, small, title = rc_arts[href]
        a(f"- [{title}]({href}) ({small})")
    a("")
    a("Medically reviewed by Dr. Chirag Agrawal · 4 December 2026. This guide explains the usual approach and does not replace advice about your own heart.")
    a("")
    a(f"**Chest pain right now?** Pain or pressure in the chest that lasts more than a few minutes, with sweating or breathlessness, can be a heart attack. Call Chirag Heart Care on [{PHONE}]({TEL}), or [108](tel:108) or [112](tel:112) for an ambulance.")
    a("")
    cb = p["band"]
    a(cb["kicker"])
    a("")
    a(f"## {' '.join(cb['h2'])}")
    a("")
    a(md_text(cb["lead"]))
    a("")
    a(f"[Book a visit](/book/) [All treatments](/treatments/)")
    a("")
    a(f"Chest pain right now? Do not wait for an appointment. Call [{PHONE}]({TEL}), or [108](tel:108) or [112](tel:112) for an ambulance.")
    a("")
    a("Raipur · Bhilai")
    a("")
    return "\n".join(L)


def deep_sections(p: dict) -> list:
    """In-depth sections, with follow-up and cost folded in as sub-sections so
    the page keeps exactly the same section structure as the other treatment
    pages."""
    return list(p["deep"]["sections"]) + list(p["deep"].get("followup", [])) + list(p["deep"].get("cost", []))


def visible_words(h: str) -> int:
    h = re.sub(r"<svg.*?</svg>|<noscript>.*?</noscript>", " ", h, flags=re.S)
    return len(re.sub(r"<[^>]+>", " ", html.unescape(h)).split())


def recovery_js(stages: list) -> str:
    return json.dumps([list(s) for s in stages], ensure_ascii=False)


def main(argv: list[str]) -> None:
    global BAND_PULSE
    tpl = json.loads(TEMPLATE.read_text())
    m = re.search(r'<section class="ctaband"[^>]*>(<svg class="pulse".*?</svg>)', tpl["html"], flags=re.S)
    assert m, "template closing band not found"
    BAND_PULSE = m.group(1)
    script_tpl = tpl["script"]
    assert "var R=[" in script_tpl
    rc_arts = json.loads(RC_ARTS.read_text())
    refs_file = json.loads(REFS.read_text())

    slugs = argv or SLUGS
    pages = {s: load_page(s) for s in SLUGS if (HERE / "pages" / f"{s.replace('-', '_')}.py").exists()}
    # register new pages as related-card art so pages can link to each other
    for s, p in pages.items():
        rc_arts.setdefault(p["url"], [p["relArt"], p["relSmall"], p["relTitle"]])
    for s in slugs:
        p = pages[s]
        fold_when(p)
        p["slug"] = s
        # references: write the page's own refs into references.json (shared + page keys)
        keys = []
        for key, name, url in p["refs"]:
            refs_file["shared"].setdefault(key, {"name": name, "url": url})
            refs_file["shared"][key] = {"name": name, "url": url}
            keys.append(key)
        refs_file["pages"][p["url"]] = {**refs_file["pages"].get(p["url"], {}), "refs": keys}
        refs = [(refs_file["shared"][k]["name"], refs_file["shared"][k]["url"]) for k in keys]

        body = build_html(p, refs, rc_arts)
        script = re.sub(r"var R=\[.*?\],rr=", "var R=" + recovery_js(p["recovery"]["stages"]) + ",rr=", script_tpl, count=1, flags=re.S)
        out = {"url": p["url"], "solid": False, "html": body, "css": tpl["css"], "defs": tpl["defs"], "script": script}
        key = "treatments__" + s
        (GEN / f"{key}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
        words = visible_words(body)
        (CONTENT / f"{s}.md").write_text(build_md(p, refs, rc_arts, words))
        dash = [c for c in "–—" if c in body]
        print(f"{s:26s} {words:5d} visible words  {len(p['faqs'])} FAQs  {len(refs)} sources{'  DASHES!' if dash else ''}")
    REFS.write_text(json.dumps(refs_file, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main(sys.argv[1:])
