"""Builds the press, podium and cath lab blocks into the page JSON.

    python3 scripts/press/build.py

Idempotent: every injected block sits between <!--pz:NAME--> markers and
every script addition between /*pz*/ markers, so a re-run replaces them.
Writes lib/generated/pages/in-the-news.json, injects blocks into home,
about, locations, angioplasty and the health library, and builds the three
library articles from articles.py.
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from content import (ARW, ZOOM, PREV, NEXT, CLOSE, PRESS, FULLPAGE, OUTLETS, CONVO, TALK,  # noqa: E402
                     TOPICS, CATH, INVITE_WA, PRESS_WA, CAMP_WA)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PAGES = os.path.join(ROOT, "lib", "generated", "pages")
E = html.escape


def load(key):
    with open(os.path.join(PAGES, key + ".json"), encoding="utf8") as f:
        return json.load(f)


def save(key, doc):
    with open(os.path.join(PAGES, key + ".json"), "w", encoding="utf8") as f:
        json.dump(doc, f, ensure_ascii=False)


def block(name, body):
    return f"<!--pz:{name}-->{body}<!--/pz:{name}-->"


def strip_blocks(h):
    return re.sub(r"<!--pz:([\w-]+)-->.*?<!--/pz:\1-->", "", h, flags=re.S)


def strip_js(s):
    return re.sub(r"\n?/\*pz\*/.*?/\*/pz\*/", "", s, flags=re.S)


def wa(msg):
    return f'href="/book/" data-wa="{E(msg)}" target="_blank" rel="noopener"'


# ------------------------------------------------------------------ runtime
JS = r"""/*pz*/
(function(){var R=matchMedia('(prefers-reduced-motion: reduce)').matches;
var lb=document.getElementById('pzlb');
if(lb){var im=lb.querySelector('img'),cp=lb.querySelector('.foot p'),ct=lb.querySelector('.bar b'),st=lb.querySelector('.stage'),items=[].slice.call(document.querySelectorAll('[data-lb]')),k=0,z=1,tx=0,ty=0,dn=null,mv=false;
 function ap(){im.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')';st.classList.toggle('z',z>1)}
 function show(i){k=(i+items.length)%items.length;var el=items[k];im.src=el.getAttribute('data-lb');im.alt=el.getAttribute('data-alt')||'';cp.textContent=el.getAttribute('data-cap')||'';ct.textContent=(k+1)+' / '+items.length;z=1;tx=ty=0;ap()}
 items.forEach(function(el,i){el.addEventListener('click',function(e){e.preventDefault();show(i);if(!lb.open)lb.showModal()})});
 lb.querySelector('.x').addEventListener('click',function(){lb.close()});
 lb.querySelector('[data-pv]').addEventListener('click',function(){show(k-1)});
 lb.querySelector('[data-nx]').addEventListener('click',function(){show(k+1)});
 lb.addEventListener('keydown',function(e){if(e.key==='ArrowRight')show(k+1);if(e.key==='ArrowLeft')show(k-1)});
 lb.addEventListener('close',function(){im.removeAttribute('src')});
 st.addEventListener('click',function(e){if(mv)return;if(e.target!==im){lb.close();return}
  if(z>1){z=1;tx=ty=0}else{z=2.4;var r=im.getBoundingClientRect();tx=(r.left+r.width/2-e.clientX)*1.4;ty=(r.top+r.height/2-e.clientY)*1.4}ap()});
 st.addEventListener('pointerdown',function(e){if(z>1){dn=[e.clientX-tx,e.clientY-ty];mv=false}});
 st.addEventListener('pointermove',function(e){if(dn){var nx=e.clientX-dn[0],ny=e.clientY-dn[1];if(Math.abs(nx-tx)+Math.abs(ny-ty)>2)mv=true;tx=nx;ty=ny;ap()}});
 st.addEventListener('pointerup',function(){dn=null;setTimeout(function(){mv=false},30)});
}
document.querySelectorAll('[data-rail]').forEach(function(w){var r=w.querySelector('.pz-rail'),p=w.querySelector('.prog i'),pv=w.querySelector('[data-pv]'),nx=w.querySelector('[data-nx]');if(!r)return;
 function up(){var m=r.scrollWidth-r.clientWidth;if(p)p.style.setProperty('--p',m>0?Math.max(.06,r.scrollLeft/m):1)}
 r.addEventListener('scroll',up,{passive:true});up();
 function go(d){var c=r.firstElementChild,s=c?c.getBoundingClientRect().width+18:400;r.scrollBy({left:d*s,behavior:R?'auto':'smooth'})}
 if(pv)pv.addEventListener('click',function(){go(-1)});if(nx)nx.addEventListener('click',function(){go(1)});
 var sx=null,sl=0,dr=0;r.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;sx=e.clientX;sl=r.scrollLeft;dr=0});
 window.addEventListener('pointermove',function(e){if(sx===null)return;var d=e.clientX-sx;if(Math.abs(d)>5){dr=1;r.classList.add('drag')}if(dr)r.scrollLeft=sl-d});
 window.addEventListener('pointerup',function(){if(sx===null)return;sx=null;setTimeout(function(){r.classList.remove('drag')},10)});
 r.addEventListener('click',function(e){if(dr){e.preventDefault();e.stopImmediatePropagation();dr=0}},true);
});
var fan=document.querySelector('.pz-fan');if(fan){setTimeout(function(){fan.classList.add('in')},R?0:320);
 if(!R&&matchMedia('(pointer:fine)').matches){var hh=fan.closest('section');hh.addEventListener('pointermove',function(e){var b=hh.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;fan.style.transform='rotateY('+(x*12).toFixed(2)+'deg) rotateX('+(-y*9).toFixed(2)+'deg)'});hh.addEventListener('pointerleave',function(){fan.style.transform=''})}}
var mf=[].slice.call(document.querySelectorAll('[data-sscale]'));if(mf.length&&!R){var ms=function(){mf.forEach(function(f){var b=f.getBoundingClientRect(),t=1-Math.min(Math.max((b.top+b.height/2)/innerHeight,0),1);f.style.setProperty('--sc',(1.18-t*.18).toFixed(3))})};window.addEventListener('scroll',ms,{passive:true});ms()}
document.querySelectorAll('a[data-wa]').forEach(function(a){if(window.CHC&&CHC.wa)a.href=CHC.wa(a.getAttribute('data-wa'))});
})();
/*/pz*/"""

LIGHTBOX = block("lb", f"""<dialog class="pz-lb" id="pzlb" aria-label="Clipping viewer"><div class="bar"><span>Tap the image to zoom · drag to move · <b>1 / 1</b></span><button type="button" class="x" aria-label="Close">{CLOSE}</button></div><div class="stage"><img alt="" src="" decoding="async"></div><div class="foot"><button type="button" class="nv" data-pv aria-label="Previous">{PREV}</button><p></p><button type="button" class="nv" data-nx aria-label="Next">{NEXT}</button></div></dialog>""")


def lb_attrs(img, alt, cap):
    return f'data-lb="{img}" data-alt="{E(alt)}" data-cap="{E(cap)}"'


def marquee(light=False):
    items = []
    for o in OUTLETS:
        cls = ' class="hi"' if re.search(r"[\u0900-\u097F]", o) else ""
        items.append(f"<span{cls}>{E(o)}</span><i></i>")
    row = "".join(items)
    return f'<div class="pz-marq{" light" if light else ""}" aria-hidden="true"><div>{row}{row}</div></div>'


def press_cap(p):
    return f"{p['outlet']}, {p['date']}: {p['title']}."


def railnav():
    return (f'<div class="pz-railnav wrap"><button type="button" data-pv aria-label="Previous photo">{PREV}</button>'
            f'<span class="prog"><i></i></span><button type="button" data-nx aria-label="Next photo">{NEXT}</button></div>')


def talk_grid(n=6):
    cls = ["t1", "t2", "t3", "t4", "t5", "t6"]
    out = []
    for i, t in enumerate(TALK[:n]):
        cap = f"{t['c']}. Heart health talk at SSB SHQ (Spl Ops), Bhilai, with Sparsh Hospital."
        out.append(f'<button type="button" class="pz-tile {cls[i]} rv d{i % 4 + 1}" {lb_attrs(t["img"], t["alt"], cap)}>'
                   f'<img src="{t["img"]}" alt="{E(t["alt"])}" loading="lazy" decoding="async">'
                   f'<span class="cap"><small>{E(t["k"])}</small>{E(t["c"])}</span></button>')
    return "".join(out)


def talk_section(head_id, compact=False):
    topics = "".join(f"<span>{E(t)}</span>" for t in TOPICS)
    lead = ("Dr. Chirag spoke to the jawans, officers and staff of the Sashastra Seema Bal at its Sector "
            "Headquarters (Special Operations) in Bhilai, in a programme run with Sparsh Multispeciality "
            "Hospital. The brief was simple: what a heart attack really feels like, what to do in the first "
            "hour, and the small daily habits that keep a heart working for decades.")
    return f"""<section class="pz-talk pz-sec" aria-labelledby="{head_id}"><div class="wrap">
<div class="pz-head"><div><p class="kicker">Heart talks in the community</p><h2 class="rise" id="{head_id}">The best heart care <span class="it">starts before the clinic.</span></h2></div>
<div class="rv d1"><p class="lead">{lead}</p><div class="pz-topics">{topics}</div></div></div>
<div class="pz-tgrid">{talk_grid(6 if not compact else 3)}</div>
<div class="pz-invite rv"><div><h3>Invite Dr. Chirag to speak.</h3><p>Offices, schools, housing societies, police and force units, banks and factories in Raipur, Bhilai and Durg. A 45 minute talk in Hindi or English, with time for questions, on heart attack warning signs, the golden hour and everyday prevention.</p></div><a class="btn mag" {wa(INVITE_WA)}>Invite on WhatsApp {ARW}</a></div>
</div></section>"""


def convo_section(head_id):
    return f"""<section class="pz-mile pz-sec" aria-labelledby="{head_id}"><div class="wrap">
<div><p class="kicker">A milestone</p><h2 class="rise" id="{head_id}">Trained in Delhi. <span class="it">Conferred on a national stage.</span></h2>
<p class="lead rv d1" style="margin-top:22px">Dr. Chirag received his DM in Cardiology at the convocation of Vardhman Mahavir Medical College and Safdarjung Hospital, one of India's busiest public hospitals, where he trained in interventional cardiology before bringing that training home to Chhattisgarh.</p>
<dl class="rv d2"><div><dt>Degree</dt><dd>DM Cardiology<small>Super-specialty training in heart disease and the cath lab</small></dd></div>
<div><dt>Institution</dt><dd>VMMC and Safdarjung Hospital<small>New Delhi</small></dd></div>
<div><dt>Chief guest</dt><dd>Shri C.P. Radhakrishnan<small>Hon'ble Vice President of India</small></dd></div>
<div><dt>Presided by</dt><dd>Shri Jagat Prakash Nadda<small>Union Minister of Health and Family Welfare</small></dd></div></dl></div>
<button type="button" class="pz-tile rv d1" style="border-radius:32px;aspect-ratio:1360/1020;box-shadow:0 50px 100px -50px rgba(6,37,42,.6)" data-sscale {lb_attrs(CONVO["img"], CONVO["alt"], CONVO["cap"])}><img src="{CONVO["img"]}" alt="{E(CONVO["alt"])}" loading="lazy" decoding="async" style="transform:scale(var(--sc,1.12));transition:transform .2s linear"><span class="cap"><small>Convocation · New Delhi</small>On stage to receive the DM Cardiology degree</span></button>
</div></section>"""


def cath_section(head_id, with_case=True, title=None):
    shots = "".join(
        f'<button type="button" class="pz-shot" {lb_attrs(c["img"], c["alt"], c["c"] + ". " + c["k"] + ".")}>'
        f'<img src="{c["img"]}" alt="{E(c["alt"])}" loading="lazy" decoding="async">'
        f'<span class="cap"><small>{E(c["k"])}</small>{E(c["c"])}</span></button>' for c in CATH)
    hindi = PRESS[2]
    case = ""
    if with_case:
        case = (f'<article class="pz-casecard"><div class="pz-meta"><span class="out">{E(hindi["outlet"])}</span><span>Recent case</span></div>'
                f'<h3>A severe heart attack, a complex angioplasty, a patient home.</h3>'
                f'<p>{E(hindi["summary"])}</p>'
                f'<button type="button" class="pz-link" {lb_attrs(hindi["img"], hindi["alt"], press_cap(hindi))}>Read the Hindi clipping <i>→</i></button></article>')
    t = title or 'Inside the cath lab. <span class="it">Real photos, real work.</span>'
    return f"""<section class="pz-cath" aria-labelledby="{head_id}" data-rail><div class="wrap"><div class="pz-head"><div><p class="kicker">Chirag Heart Care, Raipur · Aarogya Hospital</p><h2 class="rise" id="{head_id}">{t}</h2></div>
<p class="lead rv d1">No stock images here. These are from the cath lab at Aarogya Hospital, where Dr. Chirag does angiography, angioplasty and pacemaker work with a team that treats heart attacks at any hour. Photos shared with the patient's consent.</p></div></div>
<div class="pz-rail">{shots}{case}</div>{railnav()}</section>"""


def press_card(p, cls, dark=False):
    hindi = f'<p style="font-family:var(--hindi);font-size:17px;color:inherit;opacity:.85">{E(p["hindi"])}</p>' if p.get("hindi") else ""
    quote = f"<blockquote>“{E(p['quote'])}”</blockquote>" if p["quote"] else f"<p>{E(p['summary'])}</p>"
    more = f"<p>{E(p['summary'])}</p>" if p["quote"] and cls in ("c-hero", "c-tall") else ""
    link_label = "Read the full article" if p["article"].startswith("/health-library/") else (
        "About angioplasty" if "angioplasty" in p["article"] else "Find the centre")
    lang = f'<span class="lang">{E(p["lang"])}</span>' if p["lang"] == "Hindi" else ""
    return f"""<article class="pz-card {cls}{' c-dark' if dark else ''} rv">
<button type="button" class="ph" {lb_attrs(p["img"], p["alt"], press_cap(p))}><img src="{p["img"]}" alt="{E(p["alt"])}" width="{p["w"]}" height="{p["h"]}" loading="lazy" decoding="async"><span class="zoom">{ZOOM}Read the clipping</span></button>
<div class="bd"><div class="pz-meta"><span class="out">{E(p["outlet"])}</span>{lang}<span>{E(p["section"])}</span><span>·</span><span>{E(p["date"])}</span></div>
<h3>{E(p["title"])}</h3>{hindi}{quote}{more}
<div class="acts"><a class="pz-link red" href="{p["article"]}">{link_label} <i>→</i></a></div></div></article>"""


# ------------------------------------------------------------------ /in-the-news/
def news_page():
    P = {p["key"]: p for p in PRESS}
    fan = "".join(
        f'<figure class="sheet {c}" {lb_attrs(P[k]["img"], P[k]["alt"], press_cap(P[k]))} tabindex="0" role="button" aria-label="Open clipping: {E(P[k]["title"])}">'
        f'<img src="{P[k]["img"]}" alt="" width="{P[k]["w"]}" height="{P[k]["h"]}" decoding="async">'
        f'<figcaption><b>{E(P[k]["outlet"])}</b><span>{E(P[k]["date"])}</span></figcaption></figure>'
        for c, k in (("s1", "thinners"), ("s2", "experts"), ("s3", "emotional")))
    stamp = ('<div class="stamp" aria-hidden="true"><svg viewBox="0 0 132 132"><defs><path id="pzc" d="M66 66m-50 0a50 50 0 1 1 100 0a50 50 0 1 1-100 0"/></defs>'
             '<text><textPath href="#pzc">AS FEATURED IN · IN THE PRESS · ON THE PODIUM ·</textPath></text></svg><span>Press<br>2026</span></div>')
    hero = f"""<section class="pz-hero" data-hero aria-labelledby="h1"><span class="glow" aria-hidden="true"></span><div class="wrap">
<div><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/about/">Dr. Chirag</a><span>/</span><span>In the news</span></nav>
<p class="kicker">Press, podium and cath lab</p>
<h1 class="rise" id="h1"><span class="ln">In the papers.</span><span class="ln">On the podium.</span><span class="ln it">In the cath lab.</span></h1>
<p class="lead rv d1">Newspapers in Raipur turn to Dr. Chirag Agrawal when they need a cardiologist to explain the heart in plain words. Here is every feature, talk and milestone, with the original clippings you can open and read.</p>
<div class="ctas rv d2"><a class="btn btn-red mag" href="#clippings">Read the clippings {ARW}</a><a class="btn btn-ghost mag" href="#talks">Invite him to speak</a></div>
<div class="pz-stats rv d3"><div><b data-count="5">5</b><small>Press features</small></div><div><b data-count="2">2</b><small>Languages</small></div><div><b data-count="1">1</b><small>Force HQ talk</small></div><div><b>DM</b><small>VMMC convocation</small></div></div></div>
<div class="pz-fan">{fan}{stamp}</div>
</div>{marquee()}</section>"""

    bento = (press_card(P["emotional"], "c-hero") + press_card(P["hindi"], "c-tall", dark=True)
             + press_card(P["thinners"], "c-third") + press_card(P["experts"], "c-third")
             + press_card(P["heartday"], "c-third"))
    fp = FULLPAGE
    note = f"""<article class="pz-card c-note rv"><div class="bd"><p class="big">29.09</p><div class="pz-meta"><span class="out">World Heart Day</span><span>2026</span></div><h3>Two papers on one day.</h3><p>On World Heart Day, Central Chronicle ran his column on stress and the heart, and Haribhoomi carried the Aarogya heart department's notice. Open the full newspaper page to see it as readers did.</p><div class="acts"><button type="button" class="pz-link red" {lb_attrs(fp["img"], fp["alt"], fp["cap"])}>Open the full page <i>→</i></button></div></div></article>"""
    clips = f"""<section class="pz-sec wrap" id="clippings" aria-labelledby="cl-h"><div class="pz-head"><div><span class="pz-num">01 / The clippings</span><h2 class="rise" id="cl-h">What he told <span class="it">the papers.</span></h2></div>
<p class="lead rv d1">Each card carries the original clipping. Tap it to read the page itself, zoom into any line, and follow the link to the full, updated article in the health library. The print spelling of his name varies; the doctor is Dr. Chirag Agrawal.</p></div>
<div class="pz-bento">{bento}{note}</div></section>"""

    convo = convo_section("cv-h").replace('<p class="kicker">A milestone</p>', '<span class="pz-num">02 / A milestone</span>')
    talks = talk_section("tk-h").replace('<section class="pz-talk pz-sec"', '<section class="pz-talk pz-sec" id="talks"').replace(
        '<p class="kicker">Heart talks in the community</p>', '<span class="pz-num" style="color:#FF8A80">03 / Heart talks</span>')
    cath = cath_section("ca-h").replace('<p class="kicker">Chirag Heart Care, Raipur · Aarogya Hospital</p>',
                                         '<span class="pz-num" style="color:#FF8A80">04 / The cath lab</span>')

    ic_press = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5M8 13h5M8 16h3"/></svg>'
    ic_mic = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>'
    ic_camp = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.7 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.5 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M9 12h2l1-2 1 4 1-2h1"/></svg>'
    desk = f"""<section class="pz-sec wrap" aria-labelledby="dk-h"><div class="pz-head"><div><span class="pz-num">05 / The media desk</span><h2 class="rise" id="dk-h">Need a cardiologist <span class="it">on the record?</span></h2></div>
<p class="lead rv d1">Dr. Chirag explains heart disease in Hindi and English, in words readers and audiences can use. Messages reach the clinic's WhatsApp; the team replies during OPD hours.</p></div>
<div class="pz-desk"><article class="rv"><span class="ic">{ic_press}</span><h3>Journalists and editors</h3><p>Quotes, explainers and interviews on heart attacks, BP, cholesterol, stents and World Heart Day features.</p><a class="pz-link red" {wa(PRESS_WA)}>Message for a quote <i>→</i></a></article>
<article class="rv d1"><span class="ic">{ic_mic}</span><h3>Offices and institutions</h3><p>Heart health talks for staff, force units, schools, banks and housing societies, with a question and answer round.</p><a class="pz-link red" {wa(INVITE_WA)}>Invite for a talk <i>→</i></a></article>
<article class="rv d2"><span class="ic">{ic_camp}</span><h3>Camps and community groups</h3><p>Heart check-up camps with BP and ECG screening, planned with Chirag Heart Care in Raipur and Bhilai.</p><a class="pz-link red" {wa(CAMP_WA)}>Plan a camp <i>→</i></a></article></div>
<p class="rv" style="margin-top:22px;color:var(--ink-3);font-size:14.5px">Prefer email? Write to <a href="mailto:drchiragcardiologist@gmail.com" style="color:var(--teal);font-weight:700">drchiragcardiologist@gmail.com</a>.</p></section>"""

    cta = f"""<section class="ctaband" aria-labelledby="cb-h"><svg class="pulse" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 H260 L280 70 L292 40 L304 96 L320 10 L336 86 L346 70 H620 L640 70 L652 40 L664 96 L680 10 L696 86 L706 70 H980 L1000 70 L1012 40 L1024 96 L1040 10 L1056 86 L1066 70 H1200"/></svg>
<div class="wrap cx-grid"><div class="cx-copy"><p class="kicker">Read about him. Now meet him.</p><h2 id="cb-h" class="rise">The same doctor <span class="it">at your OPD.</span></h2><p class="lead rv d1">Chirag Heart Care at Aarogya Hospital, Raipur, and at Sparsh Hospital, Bhilai. Bring your reports.</p>
<div class="row2 rv d2"><a class="btn btn-red mag" href="/book/">Book a visit {ARW}</a><a class="btn btn-ghost mag" href="/about/">About Dr. Chirag</a></div><p class="cx-em">Chest pain right now? Do not wait for an appointment. Call <a href="tel:+918120012121">+91 81200 12121</a>, or <a href="tel:108">108</a> or <a href="tel:112">112</a> for an ambulance.</p></div><figure class="cx-ph rv d2"><img src="/images/press/ssb-podium.jpg" alt="Dr. Chirag Agrawal speaking at a heart health talk in Bhilai" loading="lazy"><figcaption><span class="pip"></span>Raipur · Bhilai</figcaption></figure></div></section>"""

    html_ = hero + clips + convo + talks + cath + desk + cta + LIGHTBOX
    return {"url": "/in-the-news/", "solid": False, "html": html_, "css": "",
            "defs": '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs></defs></svg>',
            "script": JS}


# ------------------------------------------------------------------ home + about teaser
def feat_block(head_id, kicker, h2):
    P = {p["key"]: p for p in PRESS}
    c = CATH[0]
    t = TALK[0]
    return f"""<section class="pz-featblock" aria-labelledby="{head_id}"><div class="wrap">
<div class="pz-head" style="margin-bottom:40px"><div><p class="kicker">{kicker}</p><h2 class="rise" id="{head_id}">{h2}</h2></div>
<p class="lead rv d1">Columns in Raipur's papers, a heart talk for the Sashastra Seema Bal in Bhilai, and the cath lab at Aarogya Hospital. The proof is in the clippings.</p></div>
<div class="pz-fb"><a class="f1 paper rv" href="/in-the-news/#clippings"><img src="{FULLPAGE["img"]}" alt="{E(FULLPAGE["alt"])}" loading="lazy" decoding="async"><span class="tx"><small>Central Chronicle · World Heart Day</small><b>Emotional distress can affect heart health</b></span></a>
<a class="f2 rv d1" href="/in-the-news/#talks"><img src="{t["img"]}" alt="{E(t["alt"])}" loading="lazy" decoding="async"><span class="tx"><small>SSB SHQ (Spl Ops), Bhilai</small><b>A heart talk for the force</b></span></a>
<a class="f3 rv d2" href="/treatments/angioplasty-and-stents/"><img src="{c["img"]}" alt="{E(c["alt"])}" loading="lazy" decoding="async"><span class="tx"><small>Aarogya Hospital</small><b>Inside the cath lab</b></span></a>
<a class="f4 rv d3" href="/in-the-news/"><img src="{CONVO["img"]}" alt="{E(CONVO["alt"])}" loading="lazy" decoding="async" style="object-position:55% 30%"><span class="tx"><small>VMMC convocation</small><b>DM Cardiology, New Delhi</b></span></a></div>
<div class="pz-featrow rv"><p style="margin:0;color:var(--ink-2)">Featured in Central Chronicle, Haribhoomi and Vishwa Parivar.</p><a class="btn btn-line mag" href="/in-the-news/">See all press and talks {ARW}</a></div>
</div>{marquee(light=True)}</section>"""


# ------------------------------------------------------------------ locations: Bhilai
def bhilai_block():
    a, b = TALK[1], TALK[0]
    return f"""<div class="pz-centre"><button type="button" class="pz-tile a rv" {lb_attrs(a["img"], a["alt"], "Chirag Heart Care, Bhilai: Dr. Chirag with Sparsh Hospital's heart department at a community talk.")}><img src="{a["img"]}" alt="{E(a["alt"])}" loading="lazy" decoding="async"><span class="cap"><small>Bhilai · with Sparsh Hospital</small>Out in the community</span></button>
<button type="button" class="pz-tile b rv d1" {lb_attrs(b["img"], b["alt"], "A heart health talk for the SSB at SHQ (Spl Ops), Bhilai.")}><img src="{b["img"]}" alt="{E(b["alt"])}" loading="lazy" decoding="async"><span class="cap"><small>SSB SHQ (Spl Ops), Bhilai</small>Heart talk for jawans and officers</span></button>
<div class="txt"><span>Chirag Heart Care, Bhilai works with Sparsh Hospital's heart department, in the OPD and out in the community.</span><a class="pz-link red" href="/in-the-news/#talks">See the Bhilai talk <i>→</i></a></div></div>"""


def raipur_block():
    c = CATH[1]
    return f"""<div class="pz-centre"><button type="button" class="pz-tile b rv" style="grid-column:span 12;aspect-ratio:2/1" {lb_attrs(c["img"], c["alt"], "Chirag Heart Care, Raipur: the cath lab at Aarogya Hospital.")}><img src="{c["img"]}" alt="{E(c["alt"])}" loading="lazy" decoding="async"><span class="cap"><small>Raipur · Aarogya Hospital cath lab</small>Where angiography and angioplasty are done</span></button></div>"""


# ------------------------------------------------------------------ inject
def inject(key, pairs, add_lb=True, add_js=True):
    d = load(key)
    h = strip_blocks(d["html"])
    for anchor, name, frag, where in pairs:
        i = h.find(anchor)
        if i < 0:
            raise SystemExit(f"{key}: anchor not found: {anchor[:60]}")
        b = block(name, frag)
        if where == "before":
            h = h[:i] + b + h[i:]
        else:
            j = i + len(anchor)
            h = h[:j] + b + h[j:]
    if add_lb:
        h = h + LIGHTBOX
    d["html"] = h
    if add_js:
        d["script"] = strip_js(d["script"]) + "\n" + JS
    save(key, d)
    print("injected", key)


def main():
    save("in-the-news", news_page())
    print("wrote in-the-news")

    inject("index", [('<section aria-labelledby="p-h" class="places wrap" id="places">', "home-feat",
                      feat_block("pzf-h", "In the papers · on the podium", 'Trusted beyond <span class="it">the clinic walls.</span>'), "before")])

    about = load("about")["html"]
    anchor = '<section aria-labelledby="p-h" class="sec promise">'
    assert anchor in about
    inject("about", [(anchor, "about-press",
                      convo_section("pzc-h") + feat_block("pzf-h", "In the news", 'What Raipur\'s papers <span class="it">asked him.</span>')
                      + talk_section("pzt-h", compact=False), "before")])

    inject("treatments__angioplasty-and-stents", [('<div class="ameta">', "cath",
                                                    cath_section("pzca-h"), "before")])

    inject_after_bento()


def inject_after_bento():
    d = load("locations-and-timings")
    h = strip_blocks(d["html"])
    i = h.find('id="bhilai"')
    j = h.find("</article>\n</div>", i)
    if j < 0:
        raise SystemExit("locations: bento end not found")
    j += len("</article>\n</div>")
    h = h[:j] + block("centres", raipur_block() + bhilai_block()) + h[j:]
    d["html"] = h + LIGHTBOX
    d["script"] = strip_js(d["script"]) + "\n" + JS
    save("locations-and-timings", d)
    print("injected locations-and-timings")


if __name__ == "__main__":
    main()
    import articles  # noqa: E402
    articles.main()
