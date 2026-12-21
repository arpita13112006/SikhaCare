// Structured mirror of docs/WHO_NHM_Guidelines_Reference.md
// Audience: girls & young women aged 15+ — calm, warm, mature friend-like summaries
// strictly grounded in WHO & NHM/MoHFW guidelines.

export const SAKHI_KNOWLEDGE_BASE = [
  // 1. HIGH-RISK: Pregnancy Danger Signs (Woman Mode priority)
  {
    id: 'pregnancy_danger_signs',
    modes: ['woman'],
    isHighRisk: true,
    source: 'MoHFW / NHM — Pregnancy Red Flag Guidelines & WHO Emergency Obstetric Care',
    keywords: [
      { term: 'pregnancy bleeding', weight: 7 },
      { term: 'vaginal bleeding', weight: 6 },
      { term: 'heavy bleeding', weight: 6 },
      { term: 'bleeding', weight: 4 },
      { term: 'spotting', weight: 5 },
      { term: 'khoon', weight: 4 },
      { term: 'severe cramps', weight: 6 },
      { term: 'severe cramp', weight: 6 },
      { term: 'high bp', weight: 5 },
      { term: 'blood pressure', weight: 4 },
      { term: 'blurred vision', weight: 6 },
      { term: 'dhundhla', weight: 5 },
      { term: 'severe headache', weight: 6 },
      { term: 'tez sar dard', weight: 6 },
      { term: 'sar dard', weight: 3 },
      { term: 'convulsion', weight: 6 },
      { term: 'seizure', weight: 6 },
      { term: 'fits', weight: 5 },
      { term: 'daure', weight: 5 },
      { term: 'faint', weight: 5 },
      { term: 'fainting', weight: 6 },
      { term: 'behosh', weight: 6 },
      { term: 'breathlessness', weight: 6 },
      { term: 'breathless', weight: 6 },
      { term: 'shortness of breath', weight: 6 },
      { term: 'trouble breathing', weight: 6 },
      { term: 'saans lene me dikkat', weight: 6 },
      { term: 'saans phool', weight: 5 },
      { term: 'water breaking', weight: 6 },
      { term: 'water broke', weight: 6 },
      { term: 'paani chut', weight: 6 },
      { term: 'reduced fetal movement', weight: 7 },
      { term: 'reduced baby movement', weight: 7 },
      { term: 'baby movement', weight: 5 },
      { term: 'fetal movement', weight: 5 },
      { term: 'kick nahi', weight: 6 },
      { term: 'movement kam', weight: 6 },
      { term: 'severe abdominal pain', weight: 6 },
      { term: 'tez pet dard', weight: 6 },
      { term: 'high fever during pregnancy', weight: 7 },
      { term: 'high fever', weight: 5 },
      { term: 'tez bukhar', weight: 5 },
      { term: 'sujan', weight: 4 },
      { term: 'swelling', weight: 4 },
      { term: 'emergency', weight: 5 }
    ],
    answers: {
      en: 'Take a calm breath — I’m right here with you. During pregnancy, signs like bleeding/spotting, severe headache with blurred vision or swelling, high fever, fainting, strong belly pain, early water breaking, or reduced baby movement shouldn’t wait. Please call **102** (free Maternal Ambulance) or **108**, or open **Smart Referral** below so a doctor can check you safely right away.',
      hinglish: 'Shant raho, main yahin hoon. Pregnancy me bleeding/spotting, tez sar dard ke saath dhundhla dikhna ya sujan, tez bukhar, behosh hona, tez pet dard, paani chhutna ya baby ki movement kam hona ho to wait bilkul mat karo. Abhi **102** (free Maternal Ambulance) ya **108** call karo, ya neeche **Smart Referral** kholkar turant doctor ko dikha lo.'
    },
    followUp: {
      en: 'For right now, stay seated or lie on your left side, keep your phone handy, and let someone close to you know so they can help you reach a hospital.',
      hinglish: 'Abhi ke liye aaram se baitho ya left side let jao, phone paas rakho, aur kisi apne ko saath me bula lo taaki hospital pahunchne me help mil sake.'
    }
  },

  // 2. HIGH-RISK: General Emergency Symptoms (15+)
  {
    id: 'general_urgent_symptoms',
    modes: ['girl', 'woman'],
    isHighRisk: true,
    source: 'WHO — Menstrual Health Red Flags & NHM Emergency Services (108 / 181 / 14416)',
    keywords: [
      { term: 'very heavy bleeding', weight: 7 },
      { term: 'severe bleeding', weight: 6 },
      { term: 'heavy bleeding', weight: 6 },
      { term: 'bahut bleeding', weight: 6 },
      { term: 'bahut khoon', weight: 6 },
      { term: 'soaking pad', weight: 6 },
      { term: 'blood clots', weight: 5 },
      { term: 'fainting', weight: 6 },
      { term: 'faint', weight: 5 },
      { term: 'behosh', weight: 6 },
      { term: 'dizziness', weight: 5 },
      { term: 'dizzy', weight: 5 },
      { term: 'chakkar', weight: 5 },
      { term: 'severe unbearable period pain', weight: 7 },
      { term: 'unbearable period pain', weight: 7 },
      { term: 'severe lower abdominal pain', weight: 7 },
      { term: 'severe abdominal pain', weight: 6 },
      { term: 'severe period pain', weight: 6 },
      { term: 'severe pain', weight: 5 },
      { term: 'unbearable pain', weight: 6 },
      { term: 'tez dard', weight: 6 },
      { term: 'bahut dard', weight: 5 },
      { term: 'high fever', weight: 5 },
      { term: 'tez bukhar', weight: 5 },
      { term: 'breathlessness', weight: 6 },
      { term: 'shortness of breath', weight: 6 },
      { term: 'self harm', weight: 6 },
      { term: 'hurt myself', weight: 6 },
      { term: 'mar jana', weight: 6 },
      { term: 'emergency', weight: 5 }
    ],
    answers: {
      en: 'I’m really glad you shared this — please don’t handle it alone. Very heavy bleeding (soaking 1+ pad an hour), large clots, fainting, high fever, or unbearable pain needs prompt medical care. Let someone you trust know right away, call **108** / **181** (or **1098** if under 18, **14416** Tele-MANAS for emotional distress), and open **Smart Referral** below.',
      hinglish: 'Accha hua tumne bata diya — ise akele handle mat karo. Agar bahut zyada bleeding (har ghante 1+ pad bheegna), bade clots, behosh hona/chakkar, tez bukhar ya bardasht se bahar dard ho to turant doctor ko dikhana zaroori hai. Kisi bharosemand (family/friend) ko abhi batao, **108** / **181** call karo (under 18 ho to **1098**, mental distress ke liye **14416**), aur neeche **Smart Referral** khol lo.'
    },
    followUp: {
      en: 'Stay hydrated if you feel able, rest safely, and head for a checkup soon — don’t hesitate to ask someone to accompany you.',
      hinglish: 'Agar comfortable ho to thoda paani piyo, safe jagah rest karo aur jaldi checkup karwa lo — kisi ko saath le jaane me jhijhak mat rakhna.'
    }
  },

  // 3. Period Cramps / Pain (15+)
  {
    id: 'period_cramps',
    modes: ['girl', 'woman'],
    isHighRisk: false,
    source: 'WHO — Menstrual Health Guidance (Dysmenorrhea)',
    keywords: [
      { term: 'period cramp', weight: 5 },
      { term: 'cramp', weight: 4 },
      { term: 'cramps', weight: 4 },
      { term: 'dysmenorrhea', weight: 5 },
      { term: 'stomach pain', weight: 4 },
      { term: 'lower abdomen', weight: 4 },
      { term: 'pet dard', weight: 5 },
      { term: 'pait dard', weight: 5 },
      { term: 'kamar dard', weight: 4 },
      { term: 'back pain', weight: 3 },
      { term: 'pain during period', weight: 5 },
      { term: 'period me dard', weight: 5 },
      { term: 'period pain', weight: 5 },
      { term: 'dard kam', weight: 4 }
    ],
    answers: {
      en: 'Cramps can really drain your energy — they happen because natural chemicals (prostaglandins) contract the uterus muscles during your period. Try resting with a warm water bottle on your lower abdomen, sipping warm water or ginger tea, and doing gentle stretches. Only take pain-relief meds under a doctor’s guidance — and if severe cramps regularly disrupt your classes, work, or daily routine, or keep worsening, WHO advises getting checked (conditions like endometriosis can sometimes cause this).',
      hinglish: 'Cramps sach me kaafi thaka dete hain. Ye prostaglandins ki wajah se hote hain jo uterus ki muscles ko lightly contract karte hain. Lower belly par garm paani ki bottle rakho, gunguna paani ya adrak ki chai piyo, aur halki stretching/rest kar lo. Dard ki dawai doctor ki salah se hi lena — aur agar cramps baar-baar classes, kaam ya daily routine bigad dein ya badhte jayein, to WHO guidelines ke hisab se ek baar doctor ko dikha lena (kabhi-kabhi endometriosis jaisi wajah bhi ho sakti hai).'
    },
    followUp: {
      en: 'If it feels uncomfortable right now, try 2 minutes of slow breathing with a warm compress — and track the pain days in your log so you have clear notes if you visit a doctor.',
      hinglish: 'Agar abhi zyada discomfort lag raha hai, to garm sekai ke saath 2 minute slow breathing try karo — aur pain wale din note rakho, doctor se milte waqt kaafi kaam aata hai.'
    }
  },

  // 4. Irregular / Late / Missed Periods & Normal Cycle (15+)
  {
    id: 'irregular_normal_cycle',
    modes: ['girl', 'woman'],
    isHighRisk: false,
    source: 'WHO — Adolescent & Menstrual Health Guidance',
    keywords: [
      { term: 'irregular period', weight: 5 },
      { term: 'irregular', weight: 4 },
      { term: 'late period', weight: 5 },
      { term: 'period late', weight: 5 },
      { term: 'period is late', weight: 6 },
      { term: 'late', weight: 3 },
      { term: 'period', weight: 1 },
      { term: 'periods', weight: 1 },
      { term: 'missed period', weight: 5 },
      { term: 'missed', weight: 3 },
      { term: 'period nahi aaya', weight: 6 },
      { term: 'period nhi aaya', weight: 6 },
      { term: 'normal cycle', weight: 5 },
      { term: 'cycle length', weight: 5 },
      { term: 'first period', weight: 4 },
      { term: 'menarche', weight: 5 },
      { term: 'delayed', weight: 4 },
      { term: 'delay', weight: 4 },
      { term: 'early period', weight: 4 },
      { term: 'jaldi aa gaya', weight: 5 },
      { term: 'jldi aa gya', weight: 5 },
      { term: 'kitne din ka', weight: 4 },
      { term: 'normal hota', weight: 4 },
      { term: 'date shift', weight: 4 }
    ],
    answers: {
      en: 'A typical cycle is **21–35 days** with bleeding for **3–7 days**. In your mid-to-late teens, an occasional late or shifted date is very common — stress, exams, sleep changes, or weight shifts can easily nudge hormones off schedule. Since you’re 15+, WHO recommends checking in with a doctor if periods still haven’t started, stop for **3+ months**, bleed longer than **7 days**, or consistently stay under 21 or over 45 days.',
      hinglish: 'Ek normal cycle **21–35 din** ka hota hai aur bleeding **3–7 din** chalti hai. 15+ age me kabhi-kabhi date late ya shift hona kaafi common hai — stress, exams, neend kam hona ya weight change hormones ko thoda aage-peeche kar sakte hain. Bas WHO guidelines ke hisab se doctor se ek baar zaroor mil lo agar 15+ par abhi tak period start na hua ho, **3+ mahine** ruk jaye, **7 din se zyada** chale, ya cycle lagatar 21 din se kam ya 45 din se zyada rahe.'
    },
    followUp: {
      en: 'For now, keep logging your dates in Period Tracking — spotting the pattern over a couple of cycles makes it much easier to understand what’s normal for your body.',
      hinglish: 'Abhi bas apni dates Period Tracking me log karti raho — 2–3 cycles ka pattern dekhkar easily samajh aa jata hai ki tumhari body ke liye normal kya hai.'
    }
  },

  // 5. Menstrual Hygiene, Pads & Disposal (15+)
  {
    id: 'menstrual_hygiene',
    modes: ['girl', 'woman'],
    isHighRisk: false,
    source: 'WHO — Menstrual Health & WASH Guidance; NHM — Menstrual Hygiene Scheme (MHS)',
    keywords: [
      { term: 'hygiene', weight: 5 },
      { term: 'sanitary pad', weight: 5 },
      { term: 'pad change', weight: 5 },
      { term: 'pads', weight: 4 },
      { term: 'pad', weight: 4 },
      { term: 'change', weight: 1 },
      { term: 'badalna', weight: 2 },
      { term: 'badle', weight: 2 },
      { term: 'safai', weight: 5 },
      { term: 'cloth pad', weight: 5 },
      { term: 'kapda', weight: 4 },
      { term: 'disposal', weight: 5 },
      { term: 'dispose', weight: 4 },
      { term: 'menstrual cup', weight: 5 },
      { term: 'period underwear', weight: 5 },
      { term: 'tampon', weight: 4 },
      { term: 'wash', weight: 3 },
      { term: 'clean', weight: 3 },
      { term: 'asha', weight: 4 },
      { term: 'free pad', weight: 5 },
      { term: 'kitni der me', weight: 4 }
    ],
    answers: {
      en: 'Good menstrual hygiene is simple and prevents most infections and irritation. Whether you use disposable pads, reusable cloth pads, period underwear, or menstrual cups — change/empty absorbent products every **4–6 hours** (sooner on heavy days), gently wash externally with plain water, and skip scented soaps inside. Dry reusable cloths fully in **direct sunlight**, and wrap disposable pads before binning (never flush them). Under **NHM’s MHS** (ages 10–19), subsidized pads are also available through **ASHA workers** or Anganwadi Centres.',
      hinglish: 'Simple hygiene habits se infection aur irritation dono kaafi had tak avoid ho jate hain. Disposable pad, reusable cloth pad, period underwear ya menstrual cup — har **4–6 ghante** me (heavy flow ho to jaldi) badal/saaf kar lo, bahari area ko saaf paani se wash karo aur andar scented soap bilkul use mat karo. Reusable kapde ko sabun se dho kar **seedhi dhoop** me poora sukhao, aur used pad ko paper me wrap karke dustbin me daalo (flush mat karna). **NHM MHS** ke under 19 saal tak **ASHA didi** ya Anganwadi se subsidized pads bhi milte hain.'
    },
    followUp: {
      en: 'If you ever get persistent itching, rash, or unusual odor despite good hygiene, it’s always best to get a quick check at a clinic or AFHC.',
      hinglish: 'Agar safai rakhne ke baad bhi lagatar khujli, rash ya ajeeb badbu rahe, to clinic ya AFHC me ek quick check karwa lena best rehta hai.'
    }
  },

  // 6. Anemia, Fatigue, Weakness & Iron-Folic Acid (WIFS) (15+)
  {
    id: 'anemia_iron_fatigue',
    modes: ['girl', 'woman'],
    isHighRisk: false,
    source: 'WHO — Anaemia in Women (15–49); NHM — WIFS & Maternal IFA Guidelines',
    keywords: [
      { term: 'anemia', weight: 5 },
      { term: 'anaemia', weight: 5 },
      { term: 'hemoglobin', weight: 5 },
      { term: 'haemoglobin', weight: 5 },
      { term: 'iron', weight: 5 },
      { term: 'folic acid', weight: 5 },
      { term: 'ifa', weight: 5 },
      { term: 'wifs', weight: 5 },
      { term: 'weakness', weight: 4 },
      { term: 'fatigue', weight: 4 },
      { term: 'tired', weight: 4 },
      { term: 'thakan', weight: 5 },
      { term: 'kamzori', weight: 5 },
      { term: 'khoon ki kami', weight: 6 },
      { term: 'albendazole', weight: 5 },
      { term: 'calcium', weight: 4 },
      { term: 'vitamin c', weight: 4 }
    ],
    answers: {
      en: 'WHO notes that nearly **30% of girls & women aged 15–49** experience anemia, often from menstrual blood loss or low dietary iron — which easily causes ongoing fatigue or dizziness. Focus on iron-rich foods (spinach, dal, chana, dates, pomegranate) paired with **Vitamin C** (lemon/amla/orange), and avoid tea/coffee right after meals. Ages 15–19 are also covered by **NHM WIFS** (weekly **100 mg iron + 500 mcg folic acid** tablet and 6-monthly **Albendazole 400 mg**). During pregnancy, take daily IFA + **1000 mg calcium** from week 14 (*at separate times*), and consider a quick **Hb test** if tiredness lingers.',
      hinglish: 'WHO ke mutabik **15–49 saal ki lagbhag 30% ladkiyon aur mahilaon** me anemia hota hai — aksar periods me blood loss ya kam iron ki wajah se, jisse thakan aur chakkar aate hain. Apni diet me palak, dal, chana, gud, khajoor ya anar lo aur saath me **Vitamin C** (nimbu/amla/santra), aur khane ke turant baad chai/coffee skip karo. 15–19 age group ke liye **NHM WIFS** me hafte me **1 IFA tablet** (100 mg iron + 500 mcg folic acid) aur har 6 mahine **Albendazole 400 mg** milta hai. Pregnancy me 14ve hafte se roz IFA aur **1000 mg calcium** (*alag time par*) lein — aur thakan bani rahe to ek **Hb test** karwa lena.'
    },
    followUp: {
      en: 'Even small habits like squeezing lemon over dal or greens daily help your body absorb iron much better over a few weeks.',
      hinglish: 'Dal ya hari sabzi par roz thoda nimbu nichodna jaisi chhoti habit bhi iron absorption kaafi better kar deti hai.'
    }
  },

  // 7. Mental Health, Stress, Anxiety & Mood Swings (15+)
  {
    id: 'mental_wellness_stress',
    modes: ['girl', 'woman'],
    isHighRisk: false,
    source: 'WHO — Helping Adolescents Thrive (HAT) & mhGAP; MoHFW — Tele-MANAS (14416)',
    keywords: [
      { term: 'mood swing', weight: 5 },
      { term: 'mood', weight: 4 },
      { term: 'stress', weight: 4 },
      { term: 'stressed', weight: 4 },
      { term: 'anxiety', weight: 5 },
      { term: 'anxious', weight: 5 },
      { term: 'overthink', weight: 5 },
      { term: 'tension', weight: 5 },
      { term: 'pareshan', weight: 5 },
      { term: 'ghabra', weight: 5 },
      { term: 'sad', weight: 4 },
      { term: 'udas', weight: 5 },
      { term: 'cry', weight: 4 },
      { term: 'rona', weight: 5 },
      { term: 'depress', weight: 5 },
      { term: 'sleep', weight: 3 },
      { term: 'neend', weight: 4 },
      { term: 'exam', weight: 4 },
      { term: 'mental health', weight: 5 },
      { term: 'mann nahi', weight: 4 }
    ],
    answers: {
      en: 'It’s completely okay to have heavy days — hormonal shifts, study/work pressure, and social stress all build up. WHO-aligned self-care focuses on steady sleep, regular movement, limiting late-night scrolling, and calming breathwork like **4-7-8 breathing** (available right in your dashboard). Sharing what’s on your mind with someone you trust helps lighten the load — and if stress or sadness sticks around for weeks, **Tele-MANAS (14416 / 1800-891-4416)** offers free, confidential 24/7 support.',
      hinglish: 'Kabhi-kabhi mind bhari lagna ya mood swings hona bilkul normal hai — hormones, padhai/kaam aur daily stress sab milkar affect karte hain. WHO ke hisab se regular neend, halki walk/exercise, raat ko phone thoda kam aur **4-7-8 breathing** (dashboard me bhi hai) kaafi calm feel karwata hai. Kisi bharosemand friend ya family member se baat share karo — aur agar udaasi ya anxiety lambe time rahe, to **Tele-MANAS (14416 / 1800-891-4416)** free, confidential aur 24/7 open hai.'
    },
    followUp: {
      en: 'Would you like to open the 1-minute Calm Breathe exercise, or talk through what’s been weighing on you most today?',
      hinglish: 'Chaaho to abhi 1-minute Calm Breathe try kar lo, ya batao aaj sabse zyada kya cheez dimaag me chal rahi hai?'
    }
  },

  // 8. Vaginal Discharge & Infection Signs (15+)
  {
    id: 'vaginal_discharge',
    modes: ['girl', 'woman'],
    isHighRisk: false,
    source: 'WHO — Sexual & Reproductive Health Guidance',
    keywords: [
      { term: 'vaginal discharge', weight: 6 },
      { term: 'white discharge', weight: 6 },
      { term: 'discharge', weight: 5 },
      { term: 'safed paani', weight: 6 },
      { term: 'itching', weight: 4 },
      { term: 'khujli', weight: 5 },
      { term: 'burning', weight: 4 },
      { term: 'jalan', weight: 4 },
      { term: 'odor', weight: 4 },
      { term: 'badbu', weight: 5 },
      { term: 'smell', weight: 4 },
      { term: 'infection', weight: 5 }
    ],
    answers: {
      en: 'Clear, white, or slightly creamy discharge is actually your body’s healthy self-cleaning system — it naturally shifts through your cycle (clear & stretchy around ovulation). Just wash externally with plain water, wear breathable cotton, and avoid scented products inside. Do see a doctor if you notice yellow/green/gray color, strong odor, thick cottage-cheese texture, itching, burning, or pelvic pain.',
      hinglish: 'Clear, safed ya halka creamy discharge bilkul normal aur healthy hai — ye body ka natural self-cleaning system hai (ovulation ke aas-pass thoda clear & stretchy ho jata hai). Bas bahari area saaf paani se wash karo, cotton underwear pehno aur andar scented soap mat use karo. Haan, agar rang peela/hara/gray ho, tez badbu aaye, dahi jaisa gaadha texture ho, ya khujli/jalan/dard ho to doctor ko zaroor dikha lena.'
    },
    followUp: {
      en: 'Common infections like yeast or bacterial imbalances are very treatable — no need to feel embarrassed asking a doctor or visiting an AFHC.',
      hinglish: 'Yeast ya bacterial infection kaafi common aur easily treatable hote hain — iske liye doctor ya AFHC me poochne me bilkul sharmana mat.'
    }
  },

  // 9. Ovulation, Fertile Window & Fertility (15+ Woman Mode)
  {
    id: 'ovulation_fertility',
    modes: ['woman'],
    isHighRisk: false,
    source: 'WHO — Reproductive Health & Infertility Guidance',
    keywords: [
      { term: 'fertile window', weight: 6 },
      { term: 'ovulation', weight: 6 },
      { term: 'fertile', weight: 5 },
      { term: 'conceive', weight: 5 },
      { term: 'fertility', weight: 5 },
      { term: 'infertility', weight: 5 },
      { term: 'pregnant hona', weight: 5 },
      { term: 'egg release', weight: 5 },
      { term: 'basal body', weight: 5 },
      { term: 'cervical mucus', weight: 5 },
      { term: 'pcos', weight: 4 }
    ],
    answers: {
      en: 'Ovulation is simply when an egg is released — usually about **14 days before your next period** in a 28-day cycle (every body varies slightly). Tracking your cycle calendar, clear stretchy cervical mucus, morning temperature, or OPK strips can help you spot it. Avoiding tobacco and heavy alcohol supports fertility — and if you haven’t conceived after **12 months** (under 35) or **6 months** (35+), or have irregular cycles/PCOS, check in with a specialist.',
      hinglish: 'Ovulation matlab ovary se egg release hona — regular 28-din ke cycle me ye aam taur par **agle period se lagbhag 14 din pehle** hota hai. Ise track karne ke liye cycle calendar, clear stretchy cervical mucus, subah ka temperature ya OPK strips kaafi helpful hain. Tobacco aur heavy alcohol se door rehna acha hota hai — aur agar 35 se kam me **12 mahine** (ya 35+ me **6 mahine**) baad conceive na ho, ya PCOS/irregular cycle ho, to ek baar specialist se mil lena.'
    },
    followUp: {
      en: 'Keeping a few months of cycle dates logged gives you a much clearer picture of your fertile window.',
      hinglish: 'Kuch mahino ki cycle dates log rakhne se fertile window kaafi clearly samajh aa jati hai.'
    }
  },

  // 10. Antenatal Care (ANC), Pregnancy Nutrition & Govt Schemes (Woman Mode)
  {
    id: 'pregnancy_anc_nutrition',
    modes: ['woman'],
    isHighRisk: false,
    source: 'WHO — 8-Contact ANC Model; MoHFW / NHM — PMSMA, SUMAN & Maternal Nutrition',
    keywords: [
      { term: 'pregnancy', weight: 4 },
      { term: 'pregnant', weight: 4 },
      { term: 'trimester', weight: 5 },
      { term: 'antenatal', weight: 5 },
      { term: 'anc', weight: 5 },
      { term: 'week 18', weight: 5 },
      { term: 'prenatal', weight: 5 },
      { term: 'pmsma', weight: 6 },
      { term: 'suman', weight: 5 },
      { term: 'pregnancy nutrition', weight: 6 },
      { term: 'kya khana chahiye', weight: 5 },
      { term: 'kya khaye', weight: 5 },
      { term: 'diet', weight: 4 },
      { term: 'khana', weight: 4 },
      { term: 'nutrition', weight: 4 },
      { term: 'scan', weight: 4 },
      { term: 'ultrasound', weight: 4 },
      { term: 'checkup', weight: 4 },
      { term: 'doctor visit', weight: 4 },
      { term: 'baby', weight: 3 },
      { term: 'garbh', weight: 5 },
      { term: 'braxton hicks', weight: 5 }
    ],
    answers: {
      en: 'Steady, calm care during pregnancy makes everything smoother. WHO recommends **8 ANC checkups**, starting within the **first 12 weeks** (BP, Hb, urine, OGTT sugar & scans). From the 2nd trimester, add **~300 extra kcal/day** with dal, grains, dairy, fruits & leafy greens — plus daily **IFA** and **1000 mg calcium** from week 14 (*at separate times*). Free support is also available under **PMSMA** (every **9th of the month**) and **SUMAN** at public hospitals.',
      hinglish: 'Pregnancy me regular aur calm care sab easy bana deta hai. WHO **8 ANC checkups** suggest karta hai — pehla **12 hafte** ke andar (BP, Hb, urine, sugar/OGTT aur scan ke liye). 2nd trimester se roz lagbhag **300 extra kcal** lo — dal, anaj, doodh/dahi, fruits aur hari sabziyan — aur 14ve hafte se roz **IFA** aur **1000 mg calcium** (*alag-alag time par*). Free care ke liye **PMSMA** (har mahine ki **9 tarikh**) aur **SUMAN** yojana bhi available hai.'
    },
    followUp: {
      en: 'Remember to keep your antenatal card and scan reports saved safely, and reach out right away if you ever spot any danger signs.',
      hinglish: 'Apna ANC card aur scan reports safely rakhna, aur agar kabhi koi danger sign lage to turant doctor se sampark karna.'
    }
  },

  // 11. Official Helplines & RKSK Adolescent Friendly Services (15+)
  {
    id: 'helplines_services',
    modes: ['girl', 'woman'],
    isHighRisk: false,
    source: 'MoHFW / NHM / RKSK & MWCD Official Helplines (India)',
    keywords: [
      { term: 'helpline', weight: 5 },
      { term: 'help line', weight: 5 },
      { term: 'number', weight: 4 },
      { term: 'ambulance', weight: 5 },
      { term: '108', weight: 5 },
      { term: '102', weight: 5 },
      { term: '181', weight: 5 },
      { term: '1098', weight: 5 },
      { term: '14416', weight: 6 },
      { term: 'tele-manas', weight: 6 },
      { term: 'tele manas', weight: 6 },
      { term: 'afhc', weight: 5 },
      { term: 'rksk', weight: 5 },
      { term: 'clinic', weight: 4 },
      { term: 'hospital', weight: 4 },
      { term: 'madad', weight: 4 },
      { term: 'kisko call', weight: 5 }
    ],
    answers: {
      en: 'Keep these free, official numbers handy: **108** (Emergency Ambulance), **102** (Maternal & Child Ambulance), **181** (Women Helpline), **1098** (Childline, under 18), **14416** (Tele-MANAS 24/7 mental health), and **112** (National Emergency). For ages 15–19, **AFHCs** under NHM’s RKSK also offer private, non-judgmental counseling and checkups.',
      hinglish: 'Ye free, official numbers save rakh lo: **108** (Ambulance), **102** (Maternal & Child Ambulance), **181** (Women Helpline), **1098** (Childline, 18 se kam umar ke liye), **14416** (Tele-MANAS 24/7 mental health), aur **112** (National Emergency). 15–19 age group **AFHCs** (NHM RKSK) me bhi private, bina judge kiye counseling aur checkup le sakti hain.'
    },
    followUp: {
      en: 'All of these are confidential and free — don’t hesitate to use them whenever you need safe support.',
      hinglish: 'Ye sab free aur confidential hain — jab bhi safe support ki zaroorat ho, bina jhijhak call kar sakti ho.'
    }
  },

  // 12. Healthy Nutrition, Weight & Body Positivity (15+ Girl Mode)
  {
    id: 'weight_nutrition_growth',
    modes: ['girl'],
    isHighRisk: false,
    source: 'WHO — Adolescent & Young Women Nutrition; NHM — RKSK',
    keywords: [
      { term: 'weight', weight: 5 },
      { term: 'wajan', weight: 5 },
      { term: 'vajan', weight: 5 },
      { term: 'diet', weight: 4 },
      { term: 'khana', weight: 4 },
      { term: 'food', weight: 4 },
      { term: 'nutrition', weight: 4 },
      { term: 'healthy', weight: 3 },
      { term: 'exercise', weight: 4 },
      { term: 'water', weight: 3 },
      { term: 'paani', weight: 4 },
      { term: 'growth', weight: 4 },
      { term: 'puberty', weight: 5 },
      { term: 'body change', weight: 5 }
    ],
    answers: {
      en: 'Your body keeps settling and adapting through your late teens and early 20s — and slight weight shifts around your cycle are completely normal because of water retention. Skip comparing yourself and focus on feeling strong: balanced meals (dal, greens, fruits, grains, dairy), good hydration, regular movement you enjoy, and steady sleep.',
      hinglish: 'Late teens aur early 20s me body naturally settle aur adapt hoti rehti hai — aur cycle ke aas-pass thoda weight upar-neeche hona water retention ki wajah se bilkul normal hai. Comparison chhodo aur strength & energy par focus karo: dal, hari sabziyan, fruits, anaj, doodh/dahi, khoob paani, pasand ki exercise aur regular neend.'
    },
    followUp: {
      en: 'If you ever notice sudden unexplained weight loss or gain, pairing it with a quick routine checkup (like Hb or thyroid) is a smart step.',
      hinglish: 'Agar kabhi bina wajah achanak weight kam ya zyada ho, to ek routine checkup (jaise Hb ya thyroid) karwana achha idea hai.'
    }
  }
];
