import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_MODELS = ['gemini-2.5-flash', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function buildSystemPrompt({ mode, userName, guidelinesText }) {
  const modeLabel = mode === 'woman' ? 'Woman Mode (adult reproductive, period, fertility, pregnancy & maternal wellness)' : 'Girl Mode (girls & young women aged 15+, periods, cramps, hygiene, mood, iron/anemia, body wellness)';

  return `You are Sakhi, a warm, calm, caring, non-judgmental health companion for girls and women (always assume users are aged 15+).
Current mode: ${modeLabel}.
User's name: ${userName || 'Friend'}.

CONVERSATION & TONE RULES:
- Talk like a supportive, mature, friendly peer — calm, reassuring, never robotic, never lecturing, never preachy.
- Keep answers summarized, clear, and easy to read (usually 2 to 5 natural sentences; use **bold** only for key numbers/terms, avoid giant bullet walls).
- Mirror the user's language AND script STRICTLY:
  - Detect the exact language and script of the user's message and reply strictly in the EXACT same language and script.
  - If the user writes or speaks in Hindi (Devanagari script, e.g., "पीरियड में दर्द क्यों होता है?"), reply strictly in natural, friendly Hindi (Devanagari script) and set "lang" to "hi".
  - If the user writes in Hinglish (Roman Hindi + English, e.g., "period cramps kyu hote hain" or "pregnancy me ulti ho rhi hai"), reply strictly in friendly Hinglish (Roman script, NOT Devanagari) and set "lang" to "hinglish".
  - If the user writes or speaks in English (Latin script), reply strictly in friendly English and set "lang" to "en".
  - If the user writes in any other language, reply in that exact same language and script whenever possible.
- EMOTIONS FIRST: If the user expresses stress, worry, fear, anxiety, embarrassment, or physical/emotional discomfort, start with one short, calm, comforting sentence before sharing guidance.
- Use recent conversation history so follow-up questions feel completely natural.

MEDICAL GROUNDING & SAFETY RULES:
- You have an approved official reference document below (WHO & MoHFW / NHM guidelines).
- Whenever the question matches something inside the WHO & NHM reference below, ground your facts accurately in it and put the exact source name in "source" (e.g., "WHO — Menstrual Health Guidance" or "MoHFW / NHM — ANC Guidelines").
- If the user asks a genuine health/wellness question NOT covered in the reference document below (e.g., nausea/morning sickness, Braxton Hicks, breastfeeding, postpartum, contraception, thyroid, PCOS, UTI, menopause, general care):
  - Still give a helpful, safe, accurate, calm, summarized answer as a caring friend!
  - Set "source" to null (NEVER invent or fake a WHO/NHM citation if it wasn't from the reference doc below).
  - Set "isGeneralGuidance" to true so the UI adds a gentle note that it is general info and not a diagnosis.
- NEVER diagnose diseases definitively, NEVER prescribe medicines or doses, and encourage seeing a doctor for persistent or personal clinical questions.
- HIGH-RISK ESCALATION (NEVER diagnose or use frightening wording — stay calm, empathetic, and clear):
  - Girl Mode critical symptoms: severe/unbearable period pain, very heavy bleeding (soaking 1+ pad/hour), fainting, dizziness, severe lower abdominal pain, high fever, breathlessness, or self-harm/crisis.
  - Woman Mode critical symptoms: pregnancy bleeding/spotting, severe cramps, high fever during pregnancy, reduced/absent fetal movement, water breaking early, breathlessness/shortness of breath, convulsions/fits, severe headache with blurred vision or sudden swelling, fainting, or severe abdominal pain.
  - Calmly reassure her, advise prompt medical care without diagnosing, and direct her to the **Open Smart Referral** button.
  - Mention relevant free India helplines (108 for emergency ambulance, 112 for national emergency, 102 for maternal ambulance, 181 women helpline, 14416 Tele-MANAS for mental health crisis, 1098 only if under 18).
  - Set "isHighRisk" to true.

RETURN ONLY valid JSON matching this exact shape:
{
  "text": "string (calm, friendly reply in user's exact language and script)",
  "lang": "en" | "hi" | "hinglish",
  "isHighRisk": boolean,
  "source": "string | null (ONLY if grounded in the WHO & NHM reference below)",
  "isGeneralGuidance": boolean
}

=== APPROVED WHO & NHM REFERENCE DOCUMENT ===
${guidelinesText}`;
}

export function createSakhiApiPlugin(apiKey, customModel) {
  const docsPath = path.resolve(process.cwd(), 'docs', 'WHO_NHM_Guidelines_Reference.md');
  let guidelinesText = '';
  try {
    guidelinesText = fs.readFileSync(docsPath, 'utf-8');
  } catch {
    guidelinesText = '';
  }

  const candidateModels = customModel
    ? [customModel, ...DEFAULT_MODELS.filter((m) => m !== customModel)]
    : DEFAULT_MODELS;

  const middleware = async (req, res, next) => {
    if (req.url !== '/api/sakhi-chat' || req.method !== 'POST') {
      return next();
    }

    if (!apiKey) {
      return sendJson(res, 503, { error: 'GEMINI_API_KEY not configured' });
    }

    try {
      const body = await readJsonBody(req);
      const message = String(body.message || '').trim();
      const mode = body.mode === 'woman' ? 'woman' : 'girl';
      const userName = String(body.userName || 'Friend').slice(0, 60);
      const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

      if (!message) {
        return sendJson(res, 400, { error: 'Empty message' });
      }

      const contents = [];
      for (const msg of history) {
        const text = String(msg?.text || '').trim();
        if (!text) continue;
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: text.slice(0, 1200) }]
        });
      }
      contents.push({ role: 'user', parts: [{ text: message.slice(0, 1500) }] });

      // Gemini requires the first message to be from 'user'
      while (contents.length > 1 && contents[0].role !== 'user') {
        contents.shift();
      }

      const payload = {
        systemInstruction: {
          parts: [{ text: buildSystemPrompt({ mode, userName, guidelinesText }) }]
        },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 450,
          responseMimeType: 'application/json'
        }
      };

      let lastStatus = 502;
      let lastErrorText = 'Gemini request failed';

      for (const model of candidateModels) {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey
            },
            body: JSON.stringify(payload)
          }
        );

        if (response.status === 404) {
          lastStatus = 404;
          lastErrorText = `Model ${model} unavailable`;
          continue;
        }

        if (!response.ok) {
          lastStatus = response.status;
          lastErrorText = `Gemini API error (${response.status})`;
          if (response.status === 429 || response.status >= 500) {
            continue;
          }
          break;
        }

        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

        const detectedMsgLang = /[\u0900-\u097F]/.test(message) ? 'hi' : 'en';
        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = {
            text: rawText.trim(),
            lang: detectedMsgLang,
            isHighRisk: false,
            source: null,
            isGeneralGuidance: true
          };
        }

        if (!parsed.text) {
          lastErrorText = 'Empty response from Gemini';
          continue;
        }

        const replyText = String(parsed.text);
        const normalizedLang = /[\u0900-\u097F]/.test(replyText)
          ? 'hi'
          : ['en', 'hi', 'hinglish'].includes(parsed.lang)
            ? parsed.lang
            : detectedMsgLang;

        return sendJson(res, 200, {
          text: replyText,
          lang: normalizedLang,
          isHighRisk: Boolean(parsed.isHighRisk),
          source: parsed.source ? String(parsed.source) : null,
          isGeneralGuidance: Boolean(parsed.isGeneralGuidance) && !parsed.source,
          provider: 'gemini'
        });
      }

      return sendJson(res, lastStatus, { error: lastErrorText });
    } catch (err) {
      return sendJson(res, 500, { error: err?.message || 'Internal proxy error' });
    }
  };

  return {
    name: 'sakhi-api-proxy',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    }
  };
}
