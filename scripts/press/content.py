"""Press, podium and cath lab content: one source for every block.

Spelling rule: the site always says "Dr. Chirag Agrawal" and "Aarogya",
even where a clipping prints "Agarwal" or "Aarogy".
"""

IMG = "/images/press/"

ARW = ('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
       'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
       '<path d="M5 12h14M13 6l6 6-6 6"/></svg>')
ZOOM = ('<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        'stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/>'
        '<path d="m20 20-4-4M11 8v6M8 11h6"/></svg>')
PREV = ('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>')
NEXT = ('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>')
CLOSE = ('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
         'stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>')

# ---------------------------------------------------------------- press
PRESS = [
    {
        "key": "emotional",
        "img": IMG + "clip-emotional.jpg",
        "w": 1280, "h": 936,
        "outlet": "Central Chronicle",
        "date": "29 September 2026",
        "iso": "2026-09-29",
        "section": "World Heart Day special",
        "lang": "English",
        "title": "Emotional distress can affect heart health",
        "quote": "You need a healthy mind and a healthy body to function well. Quit smoking, control your diabetes, and adopt a healthy lifestyle.",
        "summary": "On World Heart Day, Dr. Chirag explained broken heart syndrome (Takotsubo cardiomyopathy): how grief, fear or shock can suddenly weaken the heart muscle and mimic a heart attack.",
        "article": "/health-library/broken-heart-syndrome-stress-and-the-heart/",
        "alt": "Central Chronicle clipping: Emotional distress can affect heart health, with Dr. Chirag Agrawal",
    },
    {
        "key": "thinners",
        "img": IMG + "clip-blood-thinners.jpg",
        "w": 1280, "h": 876,
        "outlet": "Regional press",
        "date": "2026",
        "iso": "2026",
        "section": "Health column",
        "lang": "English",
        "title": "How modern blood thinners work in your body",
        "quote": "These medicines are designed to protect you from stroke without making you excessively prone to bleeding, when taken correctly.",
        "summary": "A plain-language column on atrial fibrillation, how clots form, and why newer blood thinners that act on a single clotting step are safer for many patients.",
        "article": "/health-library/modern-blood-thinners-af-stroke-prevention/",
        "alt": "Newspaper column: How Modern Blood Thinners Work in Your Body, by Dr. Chirag Agrawal",
    },
    {
        "key": "hindi",
        "img": IMG + "clip-angioplasty-hindi.jpg",
        "w": 989, "h": 1280,
        "outlet": "Vishwa Parivar",
        "date": "Raipur",
        "iso": "2026",
        "section": "Hindi daily",
        "lang": "Hindi",
        "title": "Successful angioplasty for a severe heart attack at Aarogya Hospital",
        "hindi": "आरोग्य हॉस्पिटल में डॉ. चिराग अग्रवाल ने की गंभीर हार्ट अटैक मरीज की सफल एंजियोप्लास्टी",
        "quote": "",
        "summary": "A patient reached Aarogya Hospital in a serious condition after a major heart attack. Dr. Chirag and the cardiac team performed a complex angioplasty, the patient stabilised under close monitoring and went home after a good recovery.",
        "article": "/treatments/angioplasty-and-stents/",
        "alt": "Hindi news clipping from Vishwa Parivar on a successful angioplasty by Dr. Chirag Agrawal at Aarogya Hospital",
    },
    {
        "key": "experts",
        "img": IMG + "clip-experts.jpg",
        "w": 1600, "h": 1501,
        "outlet": "City health supplement",
        "date": "Raipur, 2026",
        "iso": "2026",
        "section": "Expert Q&A series",
        "lang": "English",
        "title": "Experts help connect the dots between health and wellness",
        "quote": "Choosing healthy cooking methods such as steaming, grilling, or boiling instead of deep frying can also help.",
        "summary": "Dr. Chirag answered the question every family asks, \"What foods support a healthy heart?\", in a Q&A with a physician, an endocrinologist and a gynaecologist.",
        "article": "/health-library/foods-for-a-healthy-heart/",
        "alt": "Newspaper Q&A: Experts help connect the dots between health and wellness, with Dr. Chirag Agrawal, Cardiologist",
    },
    {
        "key": "heartday",
        "img": IMG + "clip-heart-day-camp.jpg",
        "w": 755, "h": 612,
        "outlet": "Haribhoomi",
        "date": "29 September 2026",
        "iso": "2026-09-29",
        "section": "World Heart Day",
        "lang": "Hindi",
        "title": "World Heart Day: advanced heart care with trust",
        "quote": "",
        "summary": "Aarogya Hospital's heart department marked World Heart Day in print, led by Dr. Chirag, with a list of the warning signs that should send you to a cardiologist.",
        "article": "/locations-and-timings/",
        "alt": "Haribhoomi World Heart Day notice from the Aarogya Hospital heart department featuring Dr. Chirag Agrawal",
    },
]

FULLPAGE = {
    "img": IMG + "clip-world-heart-day.jpg",
    "alt": "Full Central Chronicle World Heart Day page, 29 September 2026",
    "cap": "Central Chronicle, 29 September 2026: the full World Heart Day page.",
}

OUTLETS = ["Central Chronicle", "विश्व परिवार", "Haribhoomi", "Regional press", "City health supplement",
           "SSB SHQ (Spl Ops) Bhilai", "VMMC and Safdarjung convocation"]

# ---------------------------------------------------------------- convocation
CONVO = {
    "img": IMG + "convocation.jpg",
    "alt": "Dr. Chirag Agrawal receiving his DM Cardiology degree on stage at the VMMC and Safdarjung Hospital convocation",
    "cap": "Receiving the DM Cardiology degree at the VMMC and Safdarjung Hospital convocation, New Delhi.",
}

# ---------------------------------------------------------------- SSB talk
TALK = [
    {"img": IMG + "ssb-talk.jpg", "alt": "Dr. Chirag Agrawal speaking to SSB personnel in the conference hall at SHQ (Spl Ops) Bhilai", "k": "The talk", "c": "A full hall at SHQ (Spl Ops), Bhilai"},
    {"img": IMG + "ssb-podium.jpg", "alt": "Dr. Chirag Agrawal at the podium beside the Sparsh Hospital heart department standee", "k": "At the podium", "c": "With Sparsh Hospital's heart team"},
    {"img": IMG + "ssb-felicitation.jpg", "alt": "Dr. Chirag Agrawal welcomed with a plant by an SSB officer", "k": "Welcome", "c": "Welcomed by the force"},
    {"img": IMG + "ssb-audience.jpg", "alt": "SSB jawans and officers listening to the heart health talk", "k": "The audience", "c": "Jawans, officers and staff"},
    {"img": IMG + "ssb-audience-2.jpg", "alt": "Officers in the front rows during the heart health talk", "k": "Questions", "c": "Real questions, straight answers"},
    {"img": IMG + "ssb-felicitation-2.jpg", "alt": "Felicitation with SSB officers at SHQ (Spl Ops) Bhilai", "k": "Thanks", "c": "A green thank you"},
]
TOPICS = ["Warning signs of a heart attack", "The golden hour", "BP, sugar and cholesterol",
          "Stress, sleep and shift duty", "Fitness after 40", "When to get an ECG"]

# ---------------------------------------------------------------- cath lab
CATH = [
    {"img": IMG + "cath-1.jpg", "alt": "Dr. Chirag Agrawal and the cath lab team during a procedure at Aarogya Hospital, Raipur", "k": "Aarogya Hospital, Raipur", "c": "Live angiography on the screens"},
    {"img": IMG + "cath-2.jpg", "alt": "Dr. Chirag Agrawal working at the cath lab table with the team", "k": "At the table", "c": "Wire, balloon and stent, one step at a time"},
    {"img": IMG + "cath-3.jpg", "alt": "Dr. Chirag Agrawal and the cath lab nurse during angioplasty", "k": "The team", "c": "Nurses and technicians who do this daily"},
]

INVITE_WA = ("Hello Dr. Chirag Agrawal, we would like to invite you to give a heart health talk "
             "at our office or institution. Organisation: ")
PRESS_WA = "Hello Dr. Chirag Agrawal, I am a journalist and would like a comment or interview on heart health. Publication: "
CAMP_WA = "Hello Dr. Chirag Agrawal, we would like to plan a heart check-up camp or health talk. Details: "
