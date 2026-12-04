"""Polish the emergency wording that a find-and-replace left awkward.

Runs over resources/content/**/*.md and lib/generated/pages/*.json (html)
with the same rules so Markdown and the rendered page stay in step.
Safe to re-run: every rule only matches the old wording.
"""
import glob, json, re

N = "+91 81200 12121"
CHC = f"Chirag Heart Care on {N}"
OLD = f"call {CHC}, or 108 or 112 for an ambulance"
NEW_LIST = f"call {CHC} at once, or 108 or 112 for an ambulance,"

RULES = [
    # leftover double phrase on locations
    (f"{OLD[0].upper()+OLD[1:]} for an ambulance and go to the nearest hospital emergency.",
     f"Call {CHC}, or 108 or 112 for an ambulance."),
    # parenthetical lead-ins before a list
    (f"Seek emergency care immediately ({OLD}) if, while deciding, you have:",
     f"While you decide, {NEW_LIST} if you have any of these:"),
    (f"Seek emergency care ({OLD}) for an abnormal ECG with:",
     f"{NEW_LIST[0].upper()+NEW_LIST[1:]} for an abnormal ECG with any of these:"),
    (f"Go to emergency care the same day ({OLD}) if BP is above 180/120 with:",
     f"{NEW_LIST[0].upper()+NEW_LIST[1:]} if BP is above 180/120 with any of these:"),
    *[(f"{lead} ({OLD}) {tail}", f"{NEW_LIST[0].upper()+NEW_LIST[1:]} if you have any of these:")
      for lead in ("Seek emergency care", "Seek same-day emergency care", "Go to emergency care immediately")
      for tail in ("for:", "if you have:")],
    (f"{OLD[0].upper()+OLD[1:]} immediately for:", f"{NEW_LIST[0].upper()+NEW_LIST[1:]} if you have any of these:"),
    # heading in the BP table
    (f"Hypertensive crisis ({OLD})", "Hypertensive crisis (emergency)"),
    # trailing adverbs
    (f"signs of a stroke, {OLD} straight away and go to the nearest emergency department.",
     f"signs of a stroke, call 108 or 112 for an ambulance straight away. For heart symptoms, you can also call {CHC}."),
    (f"Call {CHC}, or 108 or 112 for an ambulance straight away", f"Call {CHC} straight away, or 108 or 112 for an ambulance"),
    (f"Call {CHC}, or 108 or 112 for an ambulance immediately", f"Call {CHC} immediately, or 108 or 112 for an ambulance"),
    (f"{OLD} straight away", f"call {CHC} straight away, or 108 or 112 for an ambulance"),
    (f"{OLD} immediately", f"call {CHC} immediately, or 108 or 112 for an ambulance"),
    (f"For emergencies, always {OLD} first.", f"For emergencies, always call {CHC}, or 108 or 112 for an ambulance."),
    (f"For chest pain that will not settle, {OLD} first.", f"For chest pain that will not settle, call {CHC}, or 108 or 112 for an ambulance."),
    (f"If the pain is happening now, {OLD} first.", f"If the pain is happening now, do not wait for a test. Call {CHC}, or 108 or 112 for an ambulance."),
    (f"{OLD[0].upper()+OLD[1:]} at once for chest pain.", f"For chest pain, call {CHC} at once, or 108 or 112 for an ambulance."),
    (f"{OLD[0].upper()+OLD[1:]} if chest pain lasts more than 10 minutes.", f"If chest pain lasts more than 10 minutes, call {CHC}, or 108 or 112 for an ambulance."),
    (f"Book an earlier visit, or {OLD} in an emergency.", f"Book an earlier visit. In an emergency, call {CHC}, or 108 or 112 for an ambulance."),
    # WhatsApp FAQ: use the doctor's approved wording (C4)
    (f"In an emergency, {OLD} and go to the nearest hospital with emergency care.",
     f"In a heart emergency, call {CHC} so the team can guide you and get the cath lab ready at Aarogya Hospital, Raipur. If you need an ambulance, call 108 or 112."),
    # meta-line links that dialled 108 for the clinic's number
    ('<a class="em" href="tel:108">Chest pain now? Call Chirag Heart Care on +91 81200 12121, or 108 or 112 for an ambulance</a>',
     '<a class="em" href="tel:+918120012121">Chest pain now? Call +91 81200 12121 · Ambulance 108 or 112</a>'),
    (f"[Call {CHC}, or 108 or 112 for an ambulance](tel:108)",
     f"[Call {CHC}](tel:+918120012121), or [108](tel:108) or [112](tel:112) for an ambulance"),
    ('<a href="tel:108">108 or 112 for an ambulance</a>', '<a href="tel:108">108</a> or <a href="tel:112">112</a> for an ambulance'),
    ("[108 or 112](tel:108) for an ambulance", "[108](tel:108) or [112](tel:112) for an ambulance"),
    # "Chest pain right now?" strip only offered 108
    ('or <a href="tel:108">108</a> for an ambulance.', 'or <a href="tel:108">108</a> or <a href="tel:112">112</a> for an ambulance.'),
    ("or [108](tel:108) for an ambulance.", "or [108](tel:108) or [112](tel:112) for an ambulance."),
    ("Call +91 81200 12121, or 108 for an ambulance.", "Call +91 81200 12121, or 108 or 112 for an ambulance."),
]

def apply(s):
    n = 0
    for a, b in RULES:
        if a in s:
            n += s.count(a)
            s = s.replace(a, b)
    return s, n

total = 0
for f in glob.glob("resources/content/**/*.md", recursive=True):
    s = open(f).read()
    new, n = apply(s)
    if n:
        open(f, "w").write(new); total += n
for f in glob.glob("lib/generated/pages/*.json"):
    raw = open(f).read()
    d = json.loads(raw)
    new, n = apply(d["html"])
    if n:
        d["html"] = new
        open(f, "w").write(json.dumps(d, ensure_ascii=False, separators=(",", ":"))); total += n
print("replacements", total)
