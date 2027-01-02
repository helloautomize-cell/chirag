"""Three health library articles that grew out of Dr. Chirag's press pieces.

Each article is written fresh for the site (not copied from print), carries
an "As featured in" box with the original clipping, and is rendered with
the same markup, styles and script as the existing library articles.
Writes resources/content/health-library/<slug>.md and the page JSON, and
adds cards to the library hub.
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import build  # noqa: E402
from content import ARW, PRESS  # noqa: E402

ROOT = build.ROOT
E = html.escape
DATE = "2026-12-18"
DATE_H = "18 December 2026"
TOPIC = "In the news"

P = {p["key"]: p for p in PRESS}

ARTICLES = [
    {
        "slug": "broken-heart-syndrome-stress-and-the-heart",
        "press": "emotional",
        "title": "Broken Heart Syndrome: How Stress Can Weaken the Heart",
        "description": "Broken heart syndrome (Takotsubo cardiomyopathy) is a sudden weakening of the heart after severe emotional or physical stress. Symptoms, tests, treatment and recovery.",
        "og": "/images/press/clip-emotional.jpg",
        "read": 6,
        "short": "Broken heart syndrome, or Takotsubo cardiomyopathy, is a real heart condition. A sudden surge of stress hormones after grief, fear, shock or a serious illness stuns part of the heart muscle, so it pumps weakly for a while. It feels like a heart attack and must be treated as one until tests prove otherwise. Most people recover heart function within weeks, but the first days need hospital care.",
        "intro": "\"A broken heart\" sounds like poetry, but in some people intense emotional or physical stress really does injure the heart. Dr. Chirag Agrawal wrote about this for World Heart Day in Central Chronicle. This article explains what happens, who is at risk, how doctors tell it apart from a heart attack, and what recovery looks like.",
        "sections": [
            ("What is broken heart syndrome?", [
                ("p", "Broken heart syndrome is a temporary weakness of the heart muscle that comes on suddenly, usually after a stressful event. Doctors call it Takotsubo cardiomyopathy or stress cardiomyopathy. The name comes from a Japanese octopus trap, because on imaging the weakened left ventricle balloons into a shape that looks like one."),
                ("p", "Unlike a typical heart attack, the coronary arteries are usually open. The problem is in the muscle itself: a part of it is stunned and stops squeezing properly for a while."),
            ]),
            ("What triggers it?", [
                ("p", "The trigger is a sudden surge of stress hormones such as adrenaline. Common triggers include:"),
                ("ul", ["Grief, such as the death of a loved one",
                        "Fear, shock, a violent argument or an accident",
                        "Severe physical stress: a major illness, surgery, a bad asthma attack or a stroke",
                        "Sometimes even sudden good news, such as a surprise or a win"]),
                ("p", "In about one in three people no clear trigger is found. It is seen most often in women after menopause, but men and younger people can have it too."),
            ]),
            ("What does it feel like?", [
                ("p", "The symptoms are the same as a heart attack:"),
                ("ul", ["Chest pain or tightness", "Breathlessness", "Sweating, nausea or feeling faint",
                        "Palpitations, or in some people, collapse"]),
                ("callout", "You cannot tell broken heart syndrome from a heart attack at home. If you have chest pain after a shock or loss, call for help at once: +91 81200 12121 for Chirag Heart Care, or 108 or 112 for an ambulance. Read [what to do in a suspected heart attack](/health-library/suspected-heart-attack-what-to-do/)."),
            ]),
            ("How is it diagnosed?", [
                ("p", "Because it mimics a heart attack, doctors first rule a heart attack out. The usual steps are:"),
                ("ul", ["An [ECG](/tests/ecg/), which often shows changes like a heart attack",
                        "Blood tests for troponin, a marker of heart muscle injury",
                        "An [echocardiogram](/tests/2d-echo/), which shows the typical ballooning of part of the left ventricle",
                        "[Coronary angiography](/treatments/coronary-angiography/), which shows the arteries are not blocked"]),
                ("p", "Sometimes a cardiac MRI is added to confirm the diagnosis. The final answer comes from putting these results together, not from any single test."),
            ]),
            ("How is it treated?", [
                ("p", "Treatment supports the heart while it recovers. In hospital, the team watches the heart rhythm and blood pressure closely, because complications can occur in the first days, such as heart failure, low blood pressure, rhythm problems or a clot inside the weakened chamber."),
                ("p", "Medicines often include those used for [heart failure](/treatments/heart-failure/), chosen by your cardiologist. A blood thinner may be given for a short time if there is a clot risk. Once home, a follow-up echo checks that the heart has recovered."),
            ]),
            ("Will the heart recover?", [
                ("p", "Most people regain normal heart function within a few weeks to a few months. It can come back in a small number of people. Recovery is good news, but it does not mean the episode was minor; it deserves proper follow-up."),
            ]),
            ("Can you protect your heart from stress?", [
                ("p", "You cannot avoid every shock in life, but you can make the heart stronger and calmer. As Dr. Chirag put it in the paper, you need a healthy mind and a healthy body to function well."),
                ("ul", ["Stop smoking and tobacco in any form", "Keep diabetes, blood pressure and cholesterol under control",
                        "Walk or exercise most days", "Sleep seven to eight hours",
                        "Talk to someone during grief or long stress; ask for help early",
                        "Learn simple breathing or relaxation techniques"]),
            ]),
        ],
        "faqs": [
            ("Is broken heart syndrome the same as a heart attack?", "No. In a heart attack a blocked artery starves the heart muscle of blood. In broken heart syndrome the arteries are usually open, and a surge of stress hormones temporarily stuns the muscle. The symptoms are the same, so it is treated as a heart attack until tests show otherwise."),
            ("Can stress really damage the heart?", "Yes. Severe emotional or physical stress can trigger broken heart syndrome, and long-term stress adds to the risk of heart disease through blood pressure, sleep, smoking and eating habits. Managing stress is part of looking after your heart."),
            ("How long does it take to recover from broken heart syndrome?", "Most people recover normal heart function within a few weeks to a few months. Your cardiologist will check this with an echocardiogram and decide how long medicines are needed."),
            ("Can broken heart syndrome happen again?", "It can come back in a small number of people. Regular follow-up with a cardiologist, treatment of risk factors and support for stress help lower the chance."),
        ],
        "takeaways": ["Severe stress can suddenly weaken the heart muscle.", "It feels exactly like a heart attack: call for help at once.",
                      "Tests, including angiography, tell the two apart.", "Most hearts recover within weeks, with follow-up."],
        "related": ["/health-library/heart-attack-warning-signs-causes-treatment/", "/health-library/suspected-heart-attack-what-to-do/",
                    "/health-library/heart-attack-symptoms-women-diabetics-elderly/", "/treatments/heart-failure/"],
        "sources": [("https://www.escardio.org/Guidelines", "European Society of Cardiology: Guidelines"),
                    ("https://www.heart.org/en/health-topics/cardiomyopathy/what-is-cardiomyopathy-in-adults/is-broken-heart-syndrome-real", "American Heart Association: Is broken heart syndrome real?"),
                    ("https://www.csi.org.in/", "Cardiological Society of India")],
    },
    {
        "slug": "modern-blood-thinners-af-stroke-prevention",
        "press": "thinners",
        "title": "How Modern Blood Thinners Protect Against Stroke in AF",
        "description": "How newer blood thinners (DOACs) work in atrial fibrillation, how they differ from warfarin, who takes them, and how to take them safely without stopping suddenly.",
        "og": "/images/press/clip-blood-thinners.jpg",
        "read": 6,
        "short": "In atrial fibrillation (AF), blood can pool and clot inside the heart, and a clot can travel to the brain and cause a stroke. Modern blood thinners, called DOACs, block one step in the clotting chain. They lower stroke risk with less risk of serious brain bleeding than older medicines for many people, need no routine INR tests, and must be taken exactly as prescribed. Never stop them suddenly.",
        "intro": "Dr. Chirag Agrawal explained in a newspaper column how modern blood thinners work in the body. Many patients with an irregular heartbeat are started on one and worry that it will make them bleed. This article explains what these medicines actually do, why your cardiologist chose one, and how to take it safely.",
        "sections": [
            ("Why does AF cause strokes?", [
                ("p", "Your body has a natural clotting system to stop bleeding when you are hurt. In [atrial fibrillation](/health-library/atrial-fibrillation-symptoms-stroke-risk-treatment/), the upper chambers of the heart quiver instead of beating firmly. Blood moves slowly in a small pouch of the left atrium and can form a clot even when there is no injury."),
                ("p", "If a piece of that clot breaks off, it can travel to the brain and block an artery. Strokes caused by AF tend to be large, which is why preventing them matters so much."),
            ]),
            ("What do blood thinners really do?", [
                ("p", "Blood thinners do not literally thin the blood. They slow down the clotting process so that dangerous clots are less likely to form, while still letting the body control normal bleeding."),
                ("h3", "How do modern blood thinners work?"),
                ("p", "Clotting happens in a chain of steps, each driven by a clotting protein. Modern blood thinners, called direct oral anticoagulants or DOACs, each block one specific step. Some block Factor Xa (apixaban, rivaroxaban, edoxaban). One blocks thrombin (dabigatran). Blocking a single step prevents clots from forming while leaving the rest of the system working."),
            ]),
            ("How are they different from older medicines?", [
                ("table", ["", "Warfarin (older)", "Modern blood thinners (DOACs)"],
                 [["How it works", "Lowers several vitamin K dependent clotting factors", "Blocks one step: Factor Xa or thrombin"],
                  ["Blood tests", "Regular INR tests to adjust the dose", "No routine INR tests; kidney and blood counts checked"],
                  ["Food", "Green leafy vegetables and diet changes affect it", "Few food interactions"],
                  ["Start and stop", "Slow to start and to wear off", "Starts working within hours, wears off within a day or two"],
                  ["Brain bleeding", "Higher risk", "Lower risk of serious brain bleeding for most patients"]]),
                ("p", "Warfarin is still the right choice for some people, for example those with a mechanical heart valve or moderate to severe mitral stenosis. Your cardiologist chooses the medicine that suits your heart, kidneys, age and other medicines."),
            ]),
            ("Who needs a blood thinner in AF?", [
                ("p", "Not everyone with AF needs one. Cardiologists use a stroke risk score that adds up factors such as age, high blood pressure, diabetes, heart failure, a previous stroke and vascular disease. The higher the score, the greater the benefit. The bleeding risk is weighed at the same time, and many bleeding risks, such as uncontrolled BP or alcohol, can be improved."),
            ]),
            ("How to take them safely", [
                ("ul", ["Take the dose at the same time every day; set a phone reminder.",
                        "Never stop suddenly. Protection fades within a day or two, and stroke risk returns.",
                        "Tell every doctor, dentist and pharmacist that you take a blood thinner.",
                        "Avoid painkillers such as ibuprofen or diclofenac unless your doctor agrees.",
                        "Check with your doctor before any herbal medicine or supplement.",
                        "Get kidney function and blood counts checked as advised."]),
                ("p", "Before surgery, dental extraction or endoscopy, your cardiologist will plan if and when to pause the medicine. See [surgery and dental work on blood thinners](/health-library/surgery-dental-work-on-blood-thinners-stent/)."),
            ]),
            ("When to seek help", [
                ("p", "Small bruises or slightly longer bleeding from a cut are common. Seek urgent help for black or bloody stools, vomiting blood, blood in urine, a nosebleed that will not stop, a severe headache, or a fall with a head injury. Do not stop the medicine yourself; call your doctor."),
                ("callout", "Sudden weakness of the face, arm or leg, slurred speech or confusion can be a stroke. Call 108 or 112 at once, and note the time the symptoms started."),
            ]),
        ],
        "faqs": [
            ("Do blood thinners actually thin the blood?", "No. Blood thinners slow down the clotting process so that dangerous clots are less likely to form in the heart or blood vessels. The blood itself does not become thinner."),
            ("Are modern blood thinners safer than warfarin?", "For many people with atrial fibrillation, modern blood thinners (DOACs) prevent stroke as well as or better than warfarin, with a lower risk of serious brain bleeding and no routine INR tests. Warfarin is still preferred in some conditions, such as a mechanical heart valve. Your cardiologist decides which is right for you."),
            ("What happens if I stop my blood thinner suddenly?", "Modern blood thinners wear off within a day or two. Stopping suddenly removes your protection and the stroke risk returns. Never stop or skip doses without speaking to your cardiologist."),
            ("Can I take a painkiller with a blood thinner?", "Some painkillers, such as ibuprofen and diclofenac, raise the risk of bleeding with blood thinners. Paracetamol is usually preferred, but check with your doctor or pharmacist before taking any painkiller."),
        ],
        "takeaways": ["In AF, clots can form in the heart and cause strokes.", "Modern blood thinners block one clotting step.",
                      "They protect against stroke with less brain bleeding for many people.", "Take them daily and never stop suddenly."],
        "related": ["/health-library/atrial-fibrillation-symptoms-stroke-risk-treatment/", "/health-library/heart-rhythm-disorders-arrhythmia-guide/",
                    "/health-library/surgery-dental-work-on-blood-thinners-stent/", "/health-library/palpitations-harmless-or-serious/"],
        "sources": [("https://www.escardio.org/Guidelines", "European Society of Cardiology: Guidelines (atrial fibrillation)"),
                    ("https://www.nice.org.uk/guidance/ng196", "NICE NG196: Atrial fibrillation: diagnosis and management"),
                    ("https://www.csi.org.in/", "Cardiological Society of India")],
    },
    {
        "slug": "foods-for-a-healthy-heart",
        "press": "experts",
        "title": "Foods for a Healthy Heart: A Cardiologist's Indian Plate",
        "description": "Which foods support a healthy heart, which to limit, and how to cook them. A practical Indian guide to dal, millets, oils, salt and snacks from a cardiologist in Raipur.",
        "og": "/images/press/clip-experts.jpg",
        "read": 6,
        "short": "A heart-healthy diet is built on vegetables, fruits, whole grains, dals, nuts and lean protein, cooked by steaming, grilling, boiling or light tadka instead of deep frying. Keep salt under a teaspoon a day, avoid vanaspati and reused frying oil, and cut sugary drinks and packaged snacks. Small, daily changes protect the heart more than any single superfood.",
        "intro": "\"What foods support a healthy heart?\" was the question Dr. Chirag Agrawal answered in a newspaper Q&A with fellow specialists. It is also the question families ask most in the OPD. Here is the longer answer, built around the food people in Chhattisgarh actually eat.",
        "sections": [
            ("What should a heart-healthy plate look like?", [
                ("p", "A simple guide for lunch and dinner is to fill half the plate with vegetables and salad, a quarter with whole grains such as roti or brown rice, and a quarter with protein such as dal, chana, paneer, curd, eggs or fish."),
                ("ul", ["**Vegetables and fruit:** five portions a day, in many colours.",
                        "**Whole grains:** atta with bran, brown or hand-pounded rice, and millets such as ragi, jowar, bajra and kodo.",
                        "**Pulses:** dal, rajma, chana and sprouts are rich in protein and fibre.",
                        "**Nuts and seeds:** a small handful of unsalted almonds, walnuts, peanuts or flaxseed.",
                        "**Lean protein:** curd, paneer in moderation, eggs, fish and chicken that is not fried."]),
            ]),
            ("Why does fibre matter for the heart?", [
                ("p", "Soluble fibre, found in oats, dals, beans, fruits and vegetables, helps lower LDL cholesterol and steadies blood sugar after meals. Most adults should aim for 25 to 30 grams of fibre a day, and most people eat far less. Switching from maida to whole wheat and adding a bowl of dal and a fruit each day closes much of the gap."),
            ]),
            ("Which cooking methods are best?", [
                ("p", "How food is cooked matters as much as what is cooked. Steaming, grilling, boiling, roasting and pressure cooking keep calories and unhealthy fats low. Deep frying adds a lot of fat, and oil that is reused again and again forms harmful compounds."),
                ("ul", ["Use measured oil: about three to four teaspoons per person a day for all cooking.",
                        "Rotate oils such as mustard, groundnut, rice bran and soybean rather than using one forever.",
                        "Avoid vanaspati and other hydrogenated fats, a common source of trans fat.",
                        "Keep fried snacks such as samosa, pakoda and bhajia for occasions, not daily tea."]),
            ]),
            ("How much salt is too much?", [
                ("p", "Too much salt raises [blood pressure](/treatments/high-blood-pressure/), one of the biggest causes of heart attack and stroke. The World Health Organization advises less than 5 grams of salt a day, about one level teaspoon, including the salt already in food."),
                ("p", "Much of our salt is hidden in pickles, papad, namkeen, chips, sauces, instant noodles and bakery items. Taste before adding salt at the table, and use lemon, herbs and spices to add flavour."),
            ]),
            ("Which foods should you limit?", [
                ("table", ["Limit", "Choose instead"],
                 [["Sugary tea, cold drinks and packaged juice", "Plain water, buttermilk, nimbu pani without sugar, whole fruit"],
                  ["Maida: biscuits, white bread, bakery items", "Whole wheat roti, millet roti, oats, poha with vegetables"],
                  ["Namkeen, chips and fried snacks", "Roasted chana, makhana, sprouts chaat, a handful of nuts"],
                  ["Red and processed meat", "Dal, fish, eggs or chicken cooked without frying"],
                  ["Sweets every day", "Sweets on festivals, in small portions"]]),
            ]),
            ("Is diet enough on its own?", [
                ("p", "Food is one pillar. A healthy heart also needs regular walking, no tobacco, good sleep and control of diabetes, BP and cholesterol. If you have diabetes, kidney disease or are on heart medicines, your diet may need changes specific to you. Ask your doctor before starting supplements or extreme diets."),
                ("p", "A [coronary risk check](/tests/coronary-risk-check/) or a [prevention plan](/treatments/prevention-plan/) can show where you stand and which changes will help you most."),
            ]),
        ],
        "faqs": [
            ("What foods are good for the heart in an Indian diet?", "Vegetables, fruits, whole wheat, millets such as ragi and jowar, dals and pulses, sprouts, curd, nuts and seeds, and fish or chicken cooked without frying all support a healthy heart. The cooking method and the amount of oil and salt matter as much as the food itself."),
            ("Which cooking oil is best for the heart?", "No single oil is perfect. Use a measured amount, about three to four teaspoons per person a day, and rotate oils such as mustard, groundnut, rice bran and soybean. Avoid vanaspati and do not reuse frying oil."),
            ("How much salt should I eat in a day?", "The World Health Organization advises less than 5 grams of salt a day, about one level teaspoon, including the salt already in pickles, papad, namkeen and packaged food. People with high blood pressure or heart failure may be advised to take less."),
            ("Can diet lower cholesterol without medicines?", "A healthy diet can lower LDL cholesterol, especially with more fibre and fewer fried and processed foods. Many people with heart disease or high risk still need medicines such as statins. Your cardiologist will advise based on your overall risk."),
        ],
        "takeaways": ["Half the plate vegetables, a quarter whole grains, a quarter protein.", "Steam, grill, boil or roast instead of deep frying.",
                      "Keep salt under one teaspoon a day, including hidden salt.", "Daily small changes beat any superfood."],
        "related": ["/treatments/cholesterol/", "/treatments/prevention-plan/",
                    "/health-library/blood-pressure-numbers/", "/health-library/heart-attack-young-adults-30s-40s/"],
        "sources": [("https://www.who.int/news-room/fact-sheets/detail/salt-reduction", "World Health Organization: Salt reduction"),
                    ("https://www.nin.res.in/dietaryguidelines/", "ICMR-NIN: Dietary Guidelines for Indians"),
                    ("https://www.heart.org/en/healthy-living/healthy-eating", "American Heart Association: Healthy eating")],
    },
]


# ------------------------------------------------------------------ helpers
def slugify(t):
    t = t.lower().replace("'", "")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def inline(t):
    t = E(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', t)
    return t


def blocks_html(bl):
    out = []
    for b in bl:
        if b[0] == "p":
            out.append(f"<p>{inline(b[1])}</p>")
        elif b[0] == "h3":
            out.append(f"<h3>{inline(b[1])}</h3>")
        elif b[0] == "ul":
            out.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in b[1]) + "</ul>")
        elif b[0] == "callout":
            out.append(f'<div class="callout rv"><small>Important</small><p>{inline(b[1])}</p></div>')
        elif b[0] == "table":
            head = "".join(f"<th scope=\"col\">{inline(c)}</th>" for c in b[1])
            rows = "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in b[2])
            out.append(f'<div class="ctab"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>')
    return "".join(out)


def blocks_md(bl):
    out = []
    for b in bl:
        if b[0] == "p":
            out.append(b[1])
        elif b[0] == "h3":
            out.append("### " + b[1])
        elif b[0] == "ul":
            out.append("\n".join("- " + x for x in b[1]))
        elif b[0] == "callout":
            out.append("Important\n\n" + b[1])
        elif b[0] == "table":
            out.append("| " + " | ".join(b[1]) + " |\n|" + "---|" * len(b[1]) + "\n"
                       + "\n".join("| " + " | ".join(r) + " |" for r in b[2]))
    return "\n\n".join(out)


def hub_cards():
    """title, topic, art markup for every card on the hub, by URL."""
    h = build.load("health-library")["html"]
    cards = {}
    for m in re.finditer(r'<a class="pc[^"]*" href="([^"]+)"[^>]*>(?:<span class="new">[^<]*</span>)?(<div class="art">.*?</div>)<div class="t"><small>([^<]*)</small><h3>([^<]*)</h3>', h, re.S):
        cards[m.group(1)] = {"art": m.group(2), "topic": m.group(3), "title": html.unescape(m.group(4))}
    return cards


def guide_cards():
    """Treatment and test pages from an existing article's related rail."""
    out = {}
    for f in os.listdir(build.PAGES):
        if not f.startswith("health-library__"):
            continue
        h = json.load(open(os.path.join(build.PAGES, f)))["html"]
        for m in re.finditer(r'<a class="rc" href="(/(?:treatments|tests)/[^"]+)">(<div class="art">.*?</div>)<div class="t"><small>([^<]*)</small><h3>([^<]*)</h3>', h, re.S):
            out.setdefault(m.group(1), {"art": m.group(2), "topic": m.group(3), "title": html.unescape(m.group(4))})
    return out


def img_art(p, label=True):
    tag = '<span class="asf">In the news</span>' if label else ""
    return f'<div class="art pzimg"><img src="{p["img"]}" alt="" loading="lazy" decoding="async">{tag}</div>'


# ------------------------------------------------------------------ build
def build_article(a, template, cards, prev, nxt):
    p = P[a["press"]]
    url = f"/health-library/{a['slug']}/"
    h2s = [s[0] for s in a["sections"]] + ["Frequently asked questions", "Consult Dr. Chirag Agrawal", "Key Takeaways"]
    toc = "".join(f'<li><a href="#{slugify(t)}">{E(t)}</a></li>' for t in h2s)
    cover = (f'<button type="button" class="cover clip rv d2" {build.lb_attrs(p["img"], p["alt"], build.press_cap(p))} aria-label="Open the original clipping">'
             f'<img src="{p["img"]}" alt="{E(p["alt"])}" width="{p["w"]}" height="{p["h"]}" decoding="async">'
             f'<span class="chip"><small>As featured in</small>{E(p["outlet"])}</span></button>')
    hero = f"""
<div class="rbar" id="rbar" aria-hidden="true"></div>
<section class="bhero2" aria-labelledby="h1"><div class="wrap"><div>
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/health-library/">Library</a><span>/</span><span>{TOPIC}</span></nav>
<span class="topic">{TOPIC}</span>
<h1 id="h1" class="rise">{E(a["title"])}</h1>
<div class="bmeta rv d1"><img src="/images/dr-chirag-agrawal-cardiologist-raipur.webp" alt="" width="46" height="46"><span><b>Dr. Chirag Agrawal</b>Interventional cardiologist</span><span class="sep"></span><span>Published <time datetime="{DATE}">{DATE_H}</time></span><span class="sep"></span><span>{a["read"]} min read</span></div></div>
{cover}</div></section>"""
    asf = (f'<div class="pz-asf rv"><button type="button" {build.lb_attrs(p["img"], p["alt"], build.press_cap(p))} aria-label="Open the clipping"><img src="{p["img"]}" alt="" loading="lazy"></button>'
           f'<div><small>As featured in {E(p["outlet"])} · {E(p["date"])}</small><b>This article grew out of Dr. Chirag\'s piece "{E(p["title"])}". '
           f'<a href="/in-the-news/">See all press</a></b></div></div>')
    body = "".join(f'<h2 id="{slugify(t)}">{E(t)}</h2>{blocks_html(bl)}' for t, bl in a["sections"])
    faqs = "".join(f'<details><summary>{E(q)}<i aria-hidden="true"></i></summary><div class="a">{E(ans)}</div></details>' for q, ans in a["faqs"])
    chips = "".join(
        f'<a data-wa="Hello Dr. Chirag Agrawal, I would like to book a consultation. Reason: {r}." href="/book/" target="_blank" rel="noopener">{r}</a>'
        for r in ("Chest Pain or Discomfort", "High Blood Pressure / Hypertension", "Irregular Heartbeat", "General Heart Checkup", "Follow-up Visit", "Other"))
    consult = (f'<h2 id="consult-dr-chirag-agrawal">Consult Dr. Chirag Agrawal</h2><p>If this topic touches your own health, Dr. Chirag Agrawal can look at your reports and risks with you at Chirag Heart Care, Raipur (Aarogya Hospital) or Chirag Heart Care, Bhilai (Sparsh Hospital).</p>'
               f'<div class="bookc rv"><div><h3>Book a cardiology visit on WhatsApp</h3><p>Chirag Heart Care, Raipur and Bhilai, with Dr. Chirag Agrawal. Pick a reason and send it on WhatsApp.</p></div><a class="btn btn-red mag" href="/book/">Open booking {ARW}</a><div class="rchips">{chips}</div></div>')
    ktk = '<div class="ktk rv"><h2 id="key-takeaways">Key Takeaways</h2><ul>' + "".join(f"<li>{E(t)}</li>" for t in a["takeaways"]) + "</ul></div>"
    share = (f'<div class="share"><span>Share</span><a target="_blank" rel="noopener" data-share="{E(a["title"])} " href="#"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12Z"/></svg>WhatsApp</a>'
             '<button type="button" id="copyl"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6v18h12V7ZM14 3v4h4M9 13h6M9 17h6"/></svg><em style="font-style:normal">Copy link</em></button></div>')
    author = '<div class="author"><img src="/images/dr-chirag-agrawal-cardiologist-raipur.webp" alt="Dr. Chirag Agrawal" width="84" height="84" loading="lazy"><div><small>Written by</small><h3>Dr. Chirag Agrawal</h3><p>Interventional cardiologist. MBBS, MD (Medicine), DM (Cardiology), VMMC and Safdarjung Hospital, Delhi. <a href="/about/">About Dr. Chirag</a></p></div></div>'
    pn = (f'<nav class="pn2" aria-label="More articles"><a href="{prev[0]}"><small>Previous</small><b>{E(prev[1])}</b></a>'
          f'<a class="nx" href="{nxt[0]}"><small>Next</small><b>{E(nxt[1])}</b></a></nav>')
    rel_cards = []
    for u in a["related"]:
        c = cards.get(u)
        if not c:
            continue
        rel_cards.append(f'<a class="rc" href="{u}">{c["art"]}<div class="t"><small>{E(c["topic"])}</small><h3>{E(c["title"])}</h3></div></a>')
    rel = ('<section style="margin-top:70px" aria-labelledby="re-h"><div style="display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap"><div><p class="kicker">Related guides</p><h2 id="re-h" class="rise" style="font-size:clamp(28px,2.8vw,40px)">Go <span class="it" style="color:var(--accent)">deeper.</span></h2></div>'
           '<div class="relnav"><button type="button" id="rlP" aria-label="Previous"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button type="button" id="rlN" aria-label="Next"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div>'
           f'<div class="rel" id="rel">{"".join(rel_cards)}</div></section>')
    article = (f'<div class="wrap guide"><aside class="toc" aria-label="In this article"><p>In this article</p><ol id="toc"><span class="fill" id="tocf"></span>{toc}</ol></aside>'
               f'<article><details class="tocm"><summary>In this article</summary><ol>{toc}</ol></details><div class="prose" id="prose">'
               f'{asf}<p>{inline(a["intro"])}</p><div class="callout tl rv"><small>The short answer</small><p>{inline(a["short"])}</p></div>{body}'
               f'<h2 id="frequently-asked-questions">Frequently asked questions</h2><div class="gfaq">{faqs}</div>{consult}{ktk}</div>'
               f'{share}{author}{pn}{rel}<p class="sr"><span class="sr">Medically reviewed by Dr. Chirag Agrawal, MBBS, MD (Medicine), DM (Cardiology), Chirag Heart Care, Raipur.</span></p></article></div>')
    sos = '<div class="wrap"><div class="sos2"><b>Chest pain right now?</b><p>Pain or pressure in the chest that lasts more than a few minutes, with sweating or breathlessness, can be a heart attack.</p><a href="tel:+918120012121">Call Chirag Heart Care on +91 81200 12121</a>, or <a href="tel:108">108</a> or <a href="tel:112">112</a> for an ambulance</div></div>'
    src = '<section class="sec wrap refs" id="sources"><p class="kicker">Sources and further reading</p><h2>What this page is based on.</h2><ul>' + "".join(
        f'<li><a href="{u}" target="_blank" rel="noopener">{E(t)}</a></li>' for u, t in a["sources"]) + "</ul></section>"
    cta_i = template["html"].find('<section class="ctaband"')
    cta = template["html"][cta_i:]
    doc = {"url": url, "solid": True, "html": hero + article + sos + src + cta + build.LIGHTBOX,
           "css": template["css"], "defs": template["defs"],
           "script": build.strip_js(template["script"]) + "\n" + build.JS}
    build.save("health-library__" + a["slug"], doc)

    # ---- markdown mirror / frontmatter
    words_src = " ".join([a["intro"], a["short"]] + [blocks_md(bl) for _, bl in a["sections"]] + [q + " " + x for q, x in a["faqs"]])
    wc = len(re.sub(r"[#*|\-\[\]()]", " ", words_src).split())
    fm = ["---",
          f'title: "{a["title"]} | Chirag Heart Care"',
          f'seoTitleBase: "{a["title"]}"',
          f'h1: "{a["title"]}"',
          f'url: "{url}"',
          'type: "post"',
          f'description: "{a["description"]}"',
          f'ogImage: "{a["og"]}"',
          'reviewer: "Dr. Chirag Agrawal"',
          f'lastReviewed: "{DATE}"',
          f'datePublished: "{DATE}"',
          f"wordCount: {wc}",
          "faqs:"]
    for q, x in a["faqs"]:
        fm.append(f'  - q: "{q}"')
        fm.append(f'    a: "{x}"')
    fm.append("---")
    md = "\n".join(fm) + f"""

{TOPIC}

# {a["title"]}

**Dr. Chirag Agrawal** Interventional cardiologist Published {DATE_H} {a["read"]} min read

As featured in {p["outlet"]}: "{p["title"]}"

{a["intro"]}

The short answer

{a["short"]}

""" + "\n\n".join(f"## {t}\n\n{blocks_md(bl)}" for t, bl in a["sections"]) + "\n\n## Frequently asked questions\n\n" + "\n\n".join(
        f"### {q}\n\n{x}" for q, x in a["faqs"]) + f"""

## Consult Dr. Chirag Agrawal

If this topic touches your own health, Dr. Chirag Agrawal can look at your reports and risks with you at Chirag Heart Care, Raipur (Aarogya Hospital) or Chirag Heart Care, Bhilai (Sparsh Hospital). [Book a visit](/book/)

## Key Takeaways

""" + "\n".join("- " + t for t in a["takeaways"]) + "\n\n## Sources\n\n" + "\n".join(f"- [{t}]({u})" for u, t in a["sources"]) + "\n"
    with open(os.path.join(ROOT, "resources", "content", "health-library", a["slug"] + ".md"), "w", encoding="utf8") as f:
        f.write(md)
    print("article", a["slug"], wc, "words")


def update_hub():
    d = build.load("health-library")
    h = build.strip_blocks(d["html"])
    # restore the original "Latest" badge and filter counts before re-adding
    h = h.replace('<a class="pc rv" href="/health-library/pacemaker-vs-icd-difference/"',
                  '<a class="pc rv feat" href="/health-library/pacemaker-vs-icd-difference/"') if 'class="pc rv feat"' not in h else h
    cards = ""
    for i, a in enumerate(ARTICLES):
        p = P[a["press"]]
        u = f"/health-library/{a['slug']}/"
        s = E((a["title"] + " " + TOPIC + " " + a["description"]).lower())
        cards += (f'<a class="pc rv" href="{u}" data-k="press" data-s="{s}">{img_art(p)}<div class="t"><small>{TOPIC}</small>'
                  f'<h3>{E(a["title"])}</h3><p>{E(a["description"])}</p><span class="m"><span>{DATE_H}</span><span>{a["read"]} min read</span></span></div></a>')
    grid = '<div class="pgrid" id="pgrid">'
    i = h.find(grid) + len(grid)
    h = h[:i] + build.block("hub-cards", cards) + h[i:]
    # counts and filter
    n = len(re.findall(r'<a class="pc rv', h))
    h = re.sub(r'(data-k="all">All <span>)\d+(</span>)', rf"\g<1>{n}\g<2>", h)
    btn = f'<button type="button" aria-pressed="false" data-k="press">{TOPIC} <span>{len(ARTICLES)}</span></button>'
    h = re.sub(r'(data-k="all">All <span>\d+</span></button>)', r"\1" + build.block("hub-filter", btn), h)
    d["html"] = h
    build.save("health-library", d)
    print("hub updated:", n, "cards")


def update_md_hub():
    path = os.path.join(ROOT, "resources", "content", "pages", "health-library.md")
    md = open(path, encoding="utf8").read()
    md = re.sub(r"\n<!-- pz:hub -->.*?<!-- /pz:hub -->\n", "\n", md, flags=re.S)
    add = "\n".join(f"[{TOPIC}\n\n### {a['title']}\n\n{a['description']}\n\n{DATE_H} {a['read']} min read](/health-library/{a['slug']}/)\n"
                    for a in ARTICLES)
    marker = "[Heart rhythm"
    i = md.find(marker)
    if i < 0:
        raise SystemExit("hub md marker missing")
    md = md[:i] + "<!-- pz:hub -->\n" + add + "<!-- /pz:hub -->\n\n" + md[i:]
    open(path, "w", encoding="utf8").write(md)


def update_sitemap():
    path = os.path.join(ROOT, "resources", "docs", "seo", "sitemap-urls.txt")
    lines = [l for l in open(path).read().splitlines() if l.strip()]
    base = "https://chiragheartcare.com"
    new = [f"{base}/health-library/{a['slug']}/" for a in ARTICLES]
    lines = [l for l in lines if l not in new and l != f"{base}/in-the-news/"]
    lines = new + lines
    ai = lines.index(f"{base}/about/")
    lines.insert(ai + 1, f"{base}/in-the-news/")
    open(path, "w").write("\n".join(lines) + "\n")


def main():
    template = build.load("health-library__blood-thinners-after-stent-dapt")
    cards = hub_cards()
    cards.update(guide_cards())
    seq = [("/health-library/pacemaker-vs-icd-difference/", "Pacemaker vs ICD: How These Heart Devices Differ")]
    seq += [(f"/health-library/{a['slug']}/", a["title"]) for a in ARTICLES]
    seq += [("/health-library/heart-block-types-explained/", "Heart Block Types Explained: First, Second and Third Degree")]
    for i, a in enumerate(ARTICLES):
        build_article(a, template, cards, seq[i], seq[i + 2])
    update_hub()
    update_md_hub()
    update_sitemap()


if __name__ == "__main__":
    main()
