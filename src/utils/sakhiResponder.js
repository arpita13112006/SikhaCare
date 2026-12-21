import { SAKHI_KNOWLEDGE_BASE } from '../data/sakhiKnowledgeBase.js';

// Common Roman-Hindi / Hinglish markers for automatic language detection
const HINGLISH_MARKERS = new Set([
  'hai', 'hain', 'hoon', 'hun', 'ho', 'tha', 'thi', 'the',
  'kya', 'kyu', 'kyun', 'kaise', 'kese', 'kab', 'kaha', 'kahan', 'kitna', 'kitni', 'kitne', 'kaun', 'kisko',
  'mera', 'meri', 'mere', 'mujhe', 'mujhko', 'hum', 'ham', 'aap', 'apna', 'apni', 'tum',
  'nahi', 'nhi', 'mat', 'na', 'bhi', 'toh', 'aur', 'ya', 'lekin', 'magar', 'agar',
  'par', 'se', 'me', 'mein', 'ko', 'ke', 'ka', 'ki', 'pe',
  'raha', 'rahi', 'rahe', 'rha', 'rhi', 'hota', 'hoti', 'hote', 'hua', 'hui', 'hue',
  'gaya', 'gayi', 'gya', 'gyi', 'aaya', 'aayi', 'aata', 'aati',
  'karna', 'krna', 'karu', 'kru', 'kr', 'krti', 'krte', 'karo', 'kare', 'karein', 'karke',
  'batao', 'btao', 'bata', 'bataye', 'puch', 'puchna', 'chahiye', 'chahie', 'sakta', 'sakti', 'sakte',
  'bahut', 'bht', 'thoda', 'thodi', 'zyada', 'zyaada', 'jyada', 'kam',
  'dard', 'pet', 'pait', 'kamar', 'sar', 'khoon', 'thakan', 'kamzori', 'bukhar', 'khujli', 'jalan', 'sujan',
  'safai', 'paani', 'pani', 'khana', 'khaye', 'peena', 'neend', 'wajan', 'vajan', 'dawai',
  'darr', 'dar', 'tension', 'pareshan', 'pareshani', 'ghabra', 'ghabrahat', 'udas', 'rona', 'sharm', 'sharam', 'madad',
  'takleef', 'taklif', 'bechain', 'bechaini', 'ajeeb', 'thak', 'phir', 'fir', 'ab', 'isliye',
  'jldi', 'jaldi', 'dekh', 'dikha', 'dikhana', 'samajh', 'lag', 'lagta', 'lagti', 'milta', 'milti',
  'shukriya', 'dhanyawad', 'theek', 'thik', 'accha', 'achha', 'bura', 'abhi', 'roz', 'din', 'saal', 'mahine', 'hafte', 'ghante', 'ghanta', 'der'
]);

// Signals of stress, worry, fear, or physical/emotional discomfort
const DISTRESS_TERMS = [
  // English
  'scared', 'afraid', 'worried', 'worry', 'worrying', 'anxious', 'anxiety', 'nervous', 'panic',
  'stressed', 'stress', 'overwhelmed', 'overthink', 'overthinking', 'fear', 'terrified',
  'shy', 'embarrassed', 'ashamed', 'awkward', 'confused',
  'uncomfortable', 'discomfort', 'uneasy', 'bothering', 'bothered', 'hurts', 'hurting', 'painful', 'sore',
  'unwell', 'exhausted', 'drained', 'miserable', 'upset', 'sad', 'crying', 'cry', 'alone',
  // Hinglish
  'darr', 'dar', 'tension', 'pareshan', 'pareshani', 'ghabra', 'ghabrahat', 'bechain', 'bechaini',
  'chinta', 'fikar', 'takleef', 'taklif', 'sharm', 'sharam', 'udas', 'rona', 'ro', 'akeli', 'akela',
  'ajeeb', 'bura lag', 'mann nahi', 'thak gayi', 'pareshaani'
];

export function detectLanguage(text) {
  const clean = (text || '').trim().toLowerCase();
  if (!clean) return 'en';

  // Detect Devanagari script -> Hindi
  if (/[\u0900-\u097F]/.test(clean)) {
    return 'hi';
  }

  const tokens = clean.replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(Boolean);
  let hits = 0;
  for (const token of tokens) {
    if (HINGLISH_MARKERS.has(token)) {
      hits += 1;
    }
  }

  if (hits >= 2 || (hits >= 1 && tokens.length <= 4)) {
    return 'hinglish';
  }

  return 'en';
}

function matchesTerm(lowerText, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:[^\\p{L}\\p{N}]|$)`, 'iu');
  return pattern.test(lowerText);
}

export function detectDistressOrDiscomfort(lowerText) {
  return DISTRESS_TERMS.some((w) => matchesTerm(lowerText, w));
}

const HIGH_RISK_SAFETY_NET = {
  girl: [
    'severe unbearable period pain',
    'unbearable period pain',
    'severe period pain',
    'severe lower abdominal pain',
    'severe abdominal pain',
    'unbearable pain',
    'very heavy bleeding',
    'heavy bleeding',
    'soaking pad',
    'fainting',
    'faint',
    'dizziness',
    'dizzy',
    'behosh',
    'chakkar',
    'bahut bleeding',
    'bahut khoon',
    'tez dard',
    'high fever',
    'tez bukhar',
    'breathlessness',
    'shortness of breath',
    'self harm',
    'hurt myself'
  ],
  woman: [
    'pregnancy bleeding',
    'vaginal bleeding',
    'heavy bleeding',
    'bleeding',
    'spotting',
    'severe cramps',
    'severe cramp',
    'high fever during pregnancy',
    'high fever',
    'tez bukhar',
    'reduced fetal movement',
    'reduced baby movement',
    'baby movement',
    'fetal movement',
    'kick nahi',
    'movement kam',
    'water breaking',
    'water broke',
    'paani chut',
    'breathlessness',
    'breathless',
    'shortness of breath',
    'trouble breathing',
    'saans lene me dikkat',
    'saans phool',
    'severe abdominal pain',
    'tez pet dard',
    'fainting',
    'faint',
    'behosh',
    'blurred vision',
    'convulsion',
    'seizure'
  ]
};

export function detectHighRiskSymptom(message, mode = 'girl') {
  const lower = (message || '').trim().toLowerCase();
  const terms = HIGH_RISK_SAFETY_NET[mode] || HIGH_RISK_SAFETY_NET.girl;
  return terms.some((term) => matchesTerm(lower, term));
}

function isGreetingOrThanks(lowerText) {
  const clean = lowerText.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
  const greetRegex = /^(hi+|hello+|hey+|namaste|namaskar|hii|hy|good morning|good afternoon|good evening|kaise ho|kaisi ho|kese ho|how are you)(\s+sakhi)?$/;
  const thanksRegex = /(thank\s*you|thanks|thx|shukriya|dhanyawad|tysm)/;
  const byeRegex = /^(bye+|goodbye|see you|take care|alvida)$/;

  if (greetRegex.test(clean)) return 'greet';
  if (thanksRegex.test(clean)) return 'thanks';
  if (byeRegex.test(clean)) return 'bye';
  return null;
}

function isFollowUpQuery(lowerText) {
  const clean = lowerText.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
  const followUpRegex = /^(aur|aur batao|aur btao|phir|fir|ab kya|kya karu|kya kru|then|more|tell me more|what else|what should i do|is it serious|kya ye serious hai|serious hai kya|okay|ok|accha|achha|hmm+)$/;
  return followUpRegex.test(clean);
}

function findLastTopicEntry(history = [], mode = 'girl') {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const msg = history[i];
    if (msg.sender === 'sakhi' && msg.matchedId) {
      const entry = SAKHI_KNOWLEDGE_BASE.find(
        (item) => item.id === msg.matchedId && item.modes.includes(mode)
      );
      if (entry) return entry;
    }
  }
  return null;
}

/**
 * Calm, natural, WHO/NHM-grounded responder designed for girls & young women (15+).
 * Auto-matches English vs Hinglish and calms the user first when stress/worry/discomfort is detected.
 */
export function getSakhiResponse({ message, mode = 'girl', userName = 'Friend', history = [] }) {
  const raw = (message || '').trim();
  const lower = raw.toLowerCase();
  const detected = detectLanguage(raw);
  // Local fallback knowledge base stores 'en' and 'hinglish'; map Devanagari 'hi' to 'hinglish' text if offline
  const lang = detected === 'hi' ? 'hinglish' : detected;
  const safeName = userName || (mode === 'girl' ? 'Friend' : 'Sister');
  const ongoingChat = history.some((m) => m.sender === 'user');
  const distressed = detectDistressOrDiscomfort(lower);

  // 1. Friendly greetings / thanks / goodbye
  const smallTalk = isGreetingOrThanks(lower);
  if (smallTalk === 'greet') {
    return {
      text:
        lang === 'hinglish'
          ? `Hey ${safeName}! 🌸 Main Sakhi hoon, tumhari friendly health buddy. Bolo, aaj kya chal raha hai? Bina jhijhak kuch bhi pooch sakti ho!`
          : `Hey ${safeName}! 🌸 I’m Sakhi, your friendly health buddy. How are you feeling today? Ask me anything comfortably.`,
      source: null,
      lang,
      isHighRisk: false,
      matchedId: 'greeting'
    };
  }
  if (smallTalk === 'thanks') {
    return {
      text:
        lang === 'hinglish'
          ? `Arre welcome ${safeName}! 💜 Apna dhyan rakhna — jab bhi baat karni ho, yahin hoon.`
          : `Anytime, ${safeName}! 💜 Take good care of yourself — I’m always here whenever you want to chat.`,
      source: null,
      lang,
      isHighRisk: false,
      matchedId: 'thanks'
    };
  }
  if (smallTalk === 'bye') {
    return {
      text:
        lang === 'hinglish'
          ? `Bye ${safeName}! Rest aur paani ka dhyan rakhna. Milte hain! 🌸`
          : `Take care, ${safeName}! Rest up and stay hydrated. Talk soon! 🌸`,
      source: null,
      lang,
      isHighRisk: false,
      matchedId: 'bye'
    };
  }

  // 2. Empathetic calming lead when stress, worry, or discomfort is detected
  const calmLead = distressed
    ? lang === 'hinglish'
      ? ongoingChat
        ? 'Pehle ek gehri, shant saans lo — aisa feel hona ya discomfort hona bilkul okay hai, main yahin hoon.\n\n'
        : `${safeName}, pehle ek gehri, shant saans lo — stressed ya uncomfortable feel hona bilkul okay hai, tum akeli nahi ho.\n\n`
      : ongoingChat
        ? 'First, take a slow calm breath — it’s completely okay to feel uneasy or stressed, I’m right here with you.\n\n'
        : `First, take a slow calm breath, ${safeName} — it’s completely okay to feel worried or uncomfortable, you’re not alone.\n\n`
    : '';

  // 3. Natural conversational follow-up ("jese bat chl rhi h vese kro")
  if (isFollowUpQuery(lower)) {
    const lastEntry = findLastTopicEntry(history, mode);
    if (lastEntry && lastEntry.followUp) {
      return {
        text: `${calmLead}${lastEntry.followUp[lang] || lastEntry.followUp.en}`,
        source: lastEntry.source,
        lang,
        isHighRisk: lastEntry.isHighRisk,
        matchedId: lastEntry.id
      };
    }
  }

  // 4. Score entries strictly from approved WHO & NHM knowledge base
  let bestEntry = null;
  let bestScore = 0;

  for (const entry of SAKHI_KNOWLEDGE_BASE) {
    if (!entry.modes.includes(mode)) continue;
    let score = 0;

    for (const kw of entry.keywords) {
      if (matchesTerm(lower, kw.term)) {
        score += kw.weight;
      }
    }

    if (score >= 4) {
      const adjustedScore = score + (entry.isHighRisk ? 10 : 0);
      if (adjustedScore > bestScore) {
        bestScore = adjustedScore;
        bestEntry = entry;
      }
    }
  }

  if (bestEntry && bestScore >= 4) {
    const body = bestEntry.answers[lang] || bestEntry.answers.en;
    return {
      text: bestEntry.isHighRisk ? body : `${calmLead}${body}`,
      source: bestEntry.source,
      lang,
      isHighRisk: bestEntry.isHighRisk,
      matchedId: bestEntry.id
    };
  }

  // 5. Honest, calm fallback (if worried/stressed, reassure first and keep conversation flowing)
  if (distressed) {
    return {
      text:
        lang === 'hinglish'
          ? `${calmLead}Agar tum thoda aur bata sako ki exactly kya feel ho raha hai (jaise periods, dard, stress ya koi aur symptom), to main **WHO & NHM guidelines** ke hisab se sahi aur calm guidance de paungi. Agar turant zaroorat lage to **Smart Referral** bhi khula hai.`
          : `${calmLead}If you’re comfortable sharing a bit more about what’s bothering you (like periods, discomfort, stress, or another symptom), I can share calm, verified **WHO & NHM** guidance. And if anything feels urgent, **Smart Referral** is always right there.`,
      source: null,
      lang,
      isHighRisk: false,
      matchedId: 'distress_fallback'
    };
  }

  return {
    text:
      lang === 'hinglish'
        ? `Is exact sawal ki verified detail abhi mere **WHO & NHM docs** me nahi hai, isliye andaza lagakar galat salah nahi dungi. Tum mujhse periods, cramps, hygiene, iron/thakan, mood/stress, ${mode === 'woman' ? 'pregnancy/ANC,' : 'wellness/body changes,'} ya official helplines (102, 108, 181, 14416) ke baare me pooch sakti ho — ya serious lage to **Smart Referral** check kar lena.`
        : `I don’t have enough verified info for that exact question in our **WHO & NHM docs** yet, so I won’t guess. You can ask me about periods, cramps, hygiene, iron/fatigue, mood/stress, ${mode === 'woman' ? 'pregnancy/ANC,' : 'wellness/body changes,'} or official helplines (102, 108, 181, 14416) — or check **Smart Referral** if something feels urgent.`,
    source: null,
    lang,
    isHighRisk: false,
    matchedId: 'fallback'
  };
}

/**
 * Calls the secure server-side Gemini proxy (/api/sakhi-chat) which holds GEMINI_API_KEY
 * and embeds docs/WHO_NHM_Guidelines_Reference.md. Falls back gracefully to local WHO/NHM
 * matching if the proxy/API is unavailable.
 */
export async function askSakhi({ message, mode = 'girl', userName = 'Friend', history = [] }) {
  try {
    const response = await fetch('/api/sakhi-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        mode,
        userName,
        history: history.slice(-8).map((m) => ({
          sender: m.sender,
          text: m.text
        }))
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.text) {
        const replyLang = /[\u0900-\u097F]/.test(data.text)
          ? 'hi'
          : ['en', 'hi', 'hinglish'].includes(data.lang)
            ? data.lang
            : detectLanguage(message);

        const safetyNetHighRisk = detectHighRiskSymptom(message, mode);

        return {
          text: data.text,
          source: data.source || null,
          lang: replyLang,
          isHighRisk: Boolean(data.isHighRisk) || safetyNetHighRisk,
          isGeneralGuidance: Boolean(data.isGeneralGuidance),
          matchedId: null,
          provider: 'gemini'
        };
      }
    }
  } catch {
    // Graceful offline/static fallback below
  }

  return getSakhiResponse({ message, mode, userName, history });
}
