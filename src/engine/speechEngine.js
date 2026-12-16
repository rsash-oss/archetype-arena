// Speech pronunciation normalizer, FREE in-browser Neural AI Voices:
//   - Hindi:   Ninada v5 24kHz (28MB · Fast AI4Bharat Rasa), Quantized Meta MMS-TTS (~36MB), Supertonic 3 44.1kHz (5-step tuned)
//   - English: Kokoro-82M ONNX (kokoro-js) + Ninada Indian English 24kHz (22MB · IIT Madras)
// plus ALL free Microsoft/Google/Apple/System browser voices with delivery presets, Cloud Studio AI TTS, and Web Audio SFX.

export const KOKORO_VOICES = [
  { id: 'am_michael', engine: 'kokoro', label: 'Michael — US Broadcast Male (Kokoro AI)' },
  { id: 'am_fenrir', engine: 'kokoro', label: 'Fenrir — US Deep Energetic Male (Kokoro AI)' },
  { id: 'ninada-en-male', engine: 'ninada', lang: 'en', gender: 'male', label: 'Arjun — Fast Indian English Male (Ninada · 22MB)' },
  { id: 'ninada-en-female', engine: 'ninada', lang: 'en', gender: 'female', label: 'Kavya — Fast Indian English Female (Ninada · 22MB)' },
  { id: 'am_adam', engine: 'kokoro', label: 'Adam — US Classic Narrator Male (Kokoro AI)' },
  { id: 'am_eric', engine: 'kokoro', label: 'Eric — US Conversational Male (Kokoro AI)' },
  { id: 'af_heart', engine: 'kokoro', label: 'Heart — US Natural Warm Female (Kokoro AI)' },
  { id: 'af_bella', engine: 'kokoro', label: 'Bella — US Expressive Female (Kokoro AI)' },
  { id: 'bm_george', engine: 'kokoro', label: 'George — UK Studio Male (Kokoro AI)' },
  { id: 'bf_emma', engine: 'kokoro', label: 'Emma — UK Natural Female (Kokoro AI)' },
];

// Local in-browser Hindi neural voices ordered fastest/lightest first:
// 1) Ninada 24kHz (28MB · AI4Bharat Rasa Hindi · ~10x smaller & sub-second streaming)
// 2) Meta MMS-TTS Hindi q8 (~36MB · fast single-pass VITS)
// 3) Supertonic 3 44.1kHz Studio (5-step tuned ONNX)
export const HINDI_NEURAL_VOICES = [
  { id: 'ninada-hi-male', engine: 'ninada', lang: 'hi', gender: 'male', label: 'निनाद पुरुष — Fast Hindi Male (24kHz · 28MB · AI4Bharat)' },
  { id: 'ninada-hi-female', engine: 'ninada', lang: 'hi', gender: 'female', label: 'निनाद महिला — Fast Hindi Female (24kHz · 28MB · AI4Bharat)' },
  { id: 'mms-hin', engine: 'mms', label: 'MMS हिन्दी — Fast Lightweight Hindi (~36MB · q8)' },
  { id: 'M1', engine: 'supertonic3', label: 'वीर (M1) — Deep Hindi Anchor (Supertonic 3 · 44kHz)' },
  { id: 'M2', engine: 'supertonic3', label: 'आरव (M2) — Energetic Reels Male (Supertonic 3 · 44kHz)' },
  { id: 'M3', engine: 'supertonic3', label: 'कबीर (M3) — Crisp Cricket Analyst (Supertonic 3 · 44kHz)' },
  { id: 'F1', engine: 'supertonic3', label: 'अनन्या (F1) — Broadcast Female (Supertonic 3 · 44kHz)' },
  { id: 'F2', engine: 'supertonic3', label: 'मीरा (F2) — Warm Storyteller (Supertonic 3 · 44kHz)' },
];

export const VOICE_DELIVERY_PRESETS = [
  { id: 'normal', label: 'Normal Pace (1.0x)', rate: 1.0, pitch: 1.0 },
  { id: 'anchor', label: 'Match Anchor · Deep (0.96x)', rate: 0.96, pitch: 0.88 },
  { id: 'hype', label: 'Reels Hype · Fast (1.14x)', rate: 1.14, pitch: 1.08 },
  { id: 'analyst', label: 'Crisp Analyst (1.06x)', rate: 1.06, pitch: 0.96 },
  { id: 'warm', label: 'Warm Storyteller (0.94x)', rate: 0.94, pitch: 1.04 },
];

export function getDeliveryPreset(presetId = 'normal') {
  return VOICE_DELIVERY_PRESETS.find((p) => p.id === presetId) || VOICE_DELIVERY_PRESETS[0];
}

export function getLocalVoicesForLang(lang = 'en') {
  return lang === 'hi' ? HINDI_NEURAL_VOICES : KOKORO_VOICES;
}

export const ELEVENLABS_VOICES = [
  { id: 'pNInz6obpgDQGcFmaJgB', label: 'Adam (Deep Male · EN & हिन्दी)' },
  { id: 'nPczCjzI2devNBz1zQrb', label: 'Brian (Crisp Narrator · EN & हिन्दी)' },
  { id: 'ErXwobaYiN019PkySvjV', label: 'Antoni (Warm Conversational · EN & हिन्दी)' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', label: 'Josh (Young Energetic · EN & हिन्दी)' },
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (Natural Female · EN & हिन्दी)' },
];

const PRONUNCIATION_MAP = [
  // Tricky NBA player names (matched case-insensitively with optional diacritics)
  [/Nikola Joki[cć]/gi, 'Nee-ko-lah Yo-kitch'],
  [/Luka Don[cč]i[cć]/gi, 'Loo-kah Don-chitch'],
  [/Giannis Antetokounmpo/gi, 'Yah-niss Ahn-tet-oh-koom-poh'],
  [/Kawhi Leonard/gi, 'Kuh-wye Leonard'],
  [/Shai Gilgeous-Alexander/gi, 'Shay Gill-juss Alexander'],
  [/Alperen [SŞ]eng[uü]n/gi, 'Al-per-en Shen-goon'],
  [/Manu Gin[oó]bili/gi, 'Mah-noo Jih-noh-bee-lee'],
  [/Peja Stojakovi[cć]/gi, 'Pay-jah Stoy-ah-ko-vitch'],
  [/Toni Kuko[cč]/gi, 'Tony Koo-kotch'],
  [/Hedo T[uü]rko[gğ]lu/gi, 'Hay-doh Turk-oh-loo'],
  [/Arvydas Sabonis/gi, 'Ar-vee-dass Sah-bo-niss'],
  [/Domantas Sabonis/gi, 'Do-mahn-tass Sah-bo-niss'],
  [/Dwyane Wade/gi, 'Dwayne Wade'],
  [/Hakeem Olajuwon/gi, 'Hah-keem Oh-lah-zhoo-wahn'],
  [/Dikembe Mutombo/gi, 'Dih-kem-bay Moo-tom-bo'],
  [/Alonzo Mourning/gi, 'Ah-lon-zo Morning'],
  [/Detlef Schrempf/gi, 'Det-lef Shrempf'],
  [/Andrei Kirilenko/gi, 'Ahn-dray Kee-ree-len-ko'],
  [/Paolo Banchero/gi, 'Pow-lo Ban-kero'],
  [/OG Anunoby/gi, 'Oh-Gee Ah-noo-no-bee'],
  [/Victor Wembanyama/gi, 'Victor Wem-bahn-yah-mah'],
  [/\bWemby\b/gi, 'Wem-bee'],
  [/Jaren Jackson Jr\./gi, 'Jair-en Jackson Junior'],
  [/De'Aaron Fox/gi, 'Dee-Air-on Fox'],
  [/Ja Morant/gi, 'Jah More-ant'],
  [/Bam Adebayo/gi, 'Bam Ah-deh-bye-oh'],
  [/Karl-Anthony Towns/gi, 'Karl Anthony Towns'],
  [/Rudy Gobert/gi, 'Rudy Go-bear'],
  [/Dirk Nowitzki/gi, 'Dirk No-vit-skee'],
  [/Amen Thompson/gi, 'Ah-men Thompson'],
  [/Chet Holmgren/gi, 'Chet Home-gren'],
  [/Naz Reid/gi, 'Nahz Reed'],
  [/\bSGA\b/g, 'S-G-A'],

  // Tricky Cricket player names & cricket terms
  [/Sachin Tendulkar/gi, 'Suh-chin Ten-dool-kar'],
  [/Jasprit Bumrah/gi, 'Juss-preet Boom-rah'],
  [/Suryakumar Yadav/gi, 'Soor-yah-koo-mar Yah-duv'],
  [/Yashasvi Jaiswal/gi, 'Yah-shuss-vee Jice-wall'],
  [/Abhishek Sharma/gi, 'Uh-bee-shake Shar-mah'],
  [/Shubman Gill/gi, 'Shoob-mahn Gill'],
  [/Muttiah Muralitharan/gi, 'Moo-tye-ah Moo-rah-lee-thah-ran'],
  [/Sanath Jayasuriya/gi, 'Sah-nahth Jye-ah-soor-ee-ah'],
  [/Matheesha Pathirana/gi, 'Mah-thee-shah Pah-thee-rah-nah'],
  [/Varun Chakravarthy/gi, 'Vah-roon Chuck-rah-var-thee'],
  [/Heinrich Klaasen/gi, 'Hine-rik Klah-sen'],
  [/AB de Villiers/gi, 'A-B deh Vill-yers'],
  [/\bMS Dhoni\b/gi, 'M-S Doh-nee'],
  [/Virat Kohli/gi, 'Vee-raht Koh-lee'],
  [/Ravindra Jadeja/gi, 'Rah-vin-drah Jah-day-jah'],
  [/Virender Sehwag/gi, 'Vee-ren-der Say-wahg'],
  [/Hardik Pandya/gi, 'Har-dik Pahn-dyah'],
  [/Rishabh Pant/gi, 'Ree-shub Punt'],
  [/Kuldeep Yadav/gi, 'Kool-deep Yah-duv'],
  [/\bSKY\b/g, 'Sky'],
  [/\bT20\b/gi, 'T-twenty'],
  [/\bIPL\b/g, 'I-P-L'],
  [/\bODI\b/g, 'O-D-I'],
  [/\bWKT\/100\b/gi, 'wickets per hundred balls'],
  [/\bDISM\/10\b/gi, 'dismissals per ten matches'],
  [/\bB-SR\b/gi, 'bowling strike rate'],
  [/\bD-ECON\b/gi, 'death overs economy'],
  [/\bSPIN SR\b/gi, 'strike rate against spin'],
  [/\bDEATH SR\b/gi, 'death overs strike rate'],
  [/\bPP IDX\b/gi, 'powerplay dominance'],
  [/\bMID IDX\b/gi, 'middle overs grip'],
  [/\bFALSE%/gi, 'false shot percentage'],
  [/\bGLOVE%/gi, 'clean glovework percentage'],
  [/\bBDRY%/gi, 'boundary percentage'],
  [/\bDOT%/gi, 'dot ball percentage'],
  [/\bECON\b/g, 'economy rate'],
  [/\bSR\b/g, 'strike rate'],

  // Decades & eras
  [/\b1990s\b/gi, 'nineteen nineties'],
  [/\b2000s\b/gi, 'two thousands'],
  [/\b2010s\b/gi, 'twenty tens'],
  [/\b2020s\b/gi, 'twenty twenties'],
  [/'90s\b|\b90s\b/gi, 'nineties'],
  [/'00s\b|\b00s\b/gi, 'two thousands'],
  [/'10s\b|\b10s\b/gi, 'twenty tens'],
  [/'20s\b|\b20s\b/gi, 'twenty twenties'],

  // Sports analytics abbreviations & multipliers
  [/(\d+(?:\.\d+)?)x\b/gi, '$1 times'],
  [/\b3PA rate\b/gi, 'three-point attempt rate'],
  [/\b3PA%/gi, 'three-point attempt rate'],
  [/\b3PA\b/g, 'three-point attempts'],
  [/\b3&D\b/gi, 'three-and-D'],
  [/\bPTS\/100\b/gi, 'points per hundred possessions'],
  [/\bAST\/100\b/gi, 'assists per hundred possessions'],
  [/\bSTL\/100\b/gi, 'steals per hundred possessions'],
  [/\bBLK\/100\b/gi, 'blocks per hundred possessions'],
  [/\bREB\/100\b/gi, 'rebounds per hundred possessions'],
  [/\bDRtg\b/g, 'defensive rating'],
  [/\bORtg\b/g, 'offensive rating'],
  [/\bPG\b/g, 'point guard'],
  [/\bvs\.\s|\bvs\s/gi, 'versus '],
  [/—/g, ', '],
];

const HINDI_PRONUNCIATION_MAP = [
  [/360°/g, '360 डिग्री'],
  [/(\d+(?:\.\d+)?)%/g, '$1 प्रतिशत'],
  [/\+(\d+(?:\.\d+)?)/g, 'प्लस $1'],
  [/(\d+(?:\.\d+)?)x\b/gi, '$1 गुना'],
  [/\bT20\b/gi, 'टी20'],
  [/\bIPL\b/g, 'आईपीएल'],
  [/\bODI\b/g, 'वनडे'],
  [/\bB-SR\b/gi, 'बॉलिंग स्ट्राइक रेट'],
  [/\bD-ECON\b/gi, 'डेथ ओवर इकोनॉमी'],
  [/\bDISM\/10\b/gi, 'डिस्मिसल प्रति दस मैच'],
  [/\bFALSE%/gi, 'फ़ॉल्स शॉट प्रतिशत'],
  [/\bGLOVE%/gi, 'क्लीन ग्लववर्क प्रतिशत'],
  [/\bSPIN SR\b/gi, 'स्पिन स्ट्राइक रेट'],
  [/\bDEATH SR\b/gi, 'डेथ ओवर स्ट्राइक रेट'],
  [/\bPP IDX\b/gi, 'पॉवरप्ले स्कोर'],
  [/\bMID IDX\b/gi, 'मिडिल ओवर स्कोर'],
  [/\bSR\b/g, 'स्ट्राइक रेट'],
  [/\bECON\b/g, 'इकोनॉमी रेट'],
  [/\bBDRY%/gi, 'बाउंड्री रेट'],
  [/\bDOT%/gi, 'डॉट बॉल प्रतिशत'],
  [/\bWKT\/100\b/gi, 'विकेट प्रति 100 बॉल'],
  [/\bPTS\/100\b/gi, 'पॉइंट्स प्रति 100 पोज़ेशन'],
  [/\b3PA%/gi, 'थ्री-पॉइंट रेट'],
  [/\bDRtg\b/g, 'डिफेंसिव रेटिंग'],
  [/\bORtg\b/g, 'ऑफेंसिव रेटिंग'],
  [/\bvs\.\s|\bvs\s/gi, 'बनाम '],
  [/—/g, ', '],
];

export function toSpokenText(rawText, lang = null) {
  let out = String(rawText || '').trim();
  const isHindi = lang === 'hi' || (!lang && /[\u0900-\u097F]/.test(out));
  const rules = isHindi ? HINDI_PRONUNCIATION_MAP : PRONUNCIATION_MAP;
  for (const [pattern, replacement] of rules) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\n{2,}/g, isHindi ? '। ' : '. ').replace(/\s+/g, ' ').trim();
}

function scoreHindiVoice(v) {
  const name = `${v.name || ''}`.toLowerCase();
  const vLang = `${v.lang || ''}`.toLowerCase();
  let score = 0;

  if (vLang === 'hi-in' || vLang.startsWith('hi-')) score += 120;
  else if (vLang === 'hi') score += 110;
  else if (vLang === 'en-in') score += 45;
  else return -999;

  // Top free browser Hindi Neural voices:
  // Edge/Windows: Microsoft Madhur Online (Natural) & Microsoft Swara Online (Natural)
  // Chrome/Android: Google हिन्दी / Google Hindi
  if (name.includes('madhur')) score += 90;
  if (name.includes('swara')) score += 88;
  if (name.includes('natural')) score += 60;
  if (name.includes('neural')) score += 55;
  if (name.includes('online')) score += 40;
  if (name.includes('google') && (name.includes('हिन्दी') || name.includes('hindi'))) score += 82;
  if (name.includes('lekha') || name.includes('neel') || name.includes('kanya')) score += 50; // Apple macOS/iOS hi-IN
  if (name.includes('hemant') || name.includes('kalpana')) score += 30; // Windows offline hi-IN
  if (name.includes('neerja') || name.includes('prabhat') || name.includes('rishi') || name.includes('veena')) score += 28; // en-IN voices
  if (name.includes('enhanced') || name.includes('premium')) score += 35;

  if (name.includes('espeak') || name.includes('festival') || name.includes('mbrola') || name.includes('compact')) score -= 80;
  return score;
}

function scoreEnglishVoice(v) {
  const name = `${v.name || ''}`.toLowerCase();
  const vLang = `${v.lang || ''}`.toLowerCase();
  let score = 0;

  if (vLang.startsWith('en-us')) score += 45;
  else if (vLang.startsWith('en-in')) score += 40;
  else if (vLang.startsWith('en-gb') || vLang.startsWith('en-au') || vLang.startsWith('en-ca')) score += 36;
  else if (vLang.startsWith('en')) score += 22;
  else score -= 40;

  if (name.includes('natural')) score += 60;
  if (name.includes('neural')) score += 55;
  if (name.includes('online')) score += 40;
  if (name.includes('google us english')) score += 48;
  if (name.includes('google uk english')) score += 42;
  if (name.includes('enhanced') || name.includes('premium')) score += 45;
  if (name.includes('aria') || name.includes('andrew') || name.includes('guy') || name.includes('ava') || name.includes('brian') || name.includes('prabhat') || name.includes('neerja')) score += 30;
  if (name.includes('samantha') || name.includes('siri') || name.includes('daniel') || name.includes('karen') || name.includes('rishi')) score += 22;

  if (name.includes('espeak') || name.includes('festival') || name.includes('mbrola') || name.includes('compact')) score -= 60;
  if (name.includes('albert') || name.includes('bad news') || name.includes('bells') || name.includes('boing') || name.includes('bubbles') || name.includes('zarvox') || name.includes('whisper') || name.includes('trinoids')) score -= 120;

  return score;
}

export function rankBrowserVoices(voices, lang = 'en') {
  if (!Array.isArray(voices) || !voices.length) return [];

  if (lang === 'hi') {
    const hiPool = [...voices]
      .filter((v) => {
        const l = `${v.lang || ''}`.toLowerCase();
        const n = `${v.name || ''}`.toLowerCase();
        return l.startsWith('hi') || l === 'en-in' || n.includes('hindi') || n.includes('हिन्दी');
      })
      .sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));

    if (hiPool.length) return hiPool;
  }

  return [...voices]
    .filter((v) => `${v.lang || ''}`.toLowerCase().startsWith('en'))
    .sort((a, b) => scoreEnglishVoice(b) - scoreEnglishVoice(a));
}

// Exposes ALL installed free non-AI system/Microsoft/Google/Apple voices organized into clear optgroups
export function groupBrowserVoices(voices, lang = 'en') {
  if (!Array.isArray(voices) || !voices.length) return { total: 0, groups: [], flat: [] };

  const deduped = [];
  const seen = new Set();
  for (const v of voices) {
    const key = `${v.name || ''}|${v.lang || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(v);
  }

  const groups = [];
  const used = new Set();
  const markUsed = (list) => list.forEach((v) => used.add(`${v.name || ''}|${v.lang || ''}`));
  const isUsed = (v) => used.has(`${v.name || ''}|${v.lang || ''}`);

  if (lang === 'hi') {
    const hiVoices = deduped
      .filter((v) => {
        const l = `${v.lang || ''}`.toLowerCase();
        const n = `${v.name || ''}`.toLowerCase();
        return l.startsWith('hi') || n.includes('hindi') || n.includes('हिन्दी');
      })
      .sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));
    if (hiVoices.length) {
      groups.push({ label: `🇮🇳 Hindi Voices (${hiVoices.length})`, voices: hiVoices });
      markUsed(hiVoices);
    }

    const enInVoices = deduped
      .filter((v) => !isUsed(v) && `${v.lang || ''}`.toLowerCase().startsWith('en-in'))
      .sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));
    if (enInVoices.length) {
      groups.push({ label: `🇮🇳 Indian English Voices (${enInVoices.length})`, voices: enInVoices });
      markUsed(enInVoices);
    }

    const otherVoices = deduped
      .filter((v) => !isUsed(v))
      .sort((a, b) => scoreEnglishVoice(b) - scoreEnglishVoice(a));
    if (otherVoices.length) {
      groups.push({ label: `🌐 All Other Free System / Microsoft / Google Voices (${otherVoices.length})`, voices: otherVoices });
      markUsed(otherVoices);
    }
  } else {
    const enVoices = deduped
      .filter((v) => `${v.lang || ''}`.toLowerCase().startsWith('en'))
      .sort((a, b) => scoreEnglishVoice(b) - scoreEnglishVoice(a));
    if (enVoices.length) {
      groups.push({ label: `🎙️ English Voices · Microsoft / Google / System (${enVoices.length})`, voices: enVoices });
      markUsed(enVoices);
    }

    const hiAndOther = deduped
      .filter((v) => !isUsed(v))
      .sort((a, b) => {
        const aHi = `${a.lang || ''}`.toLowerCase().startsWith('hi') ? 1 : 0;
        const bHi = `${b.lang || ''}`.toLowerCase().startsWith('hi') ? 1 : 0;
        if (aHi !== bHi) return bHi - aHi;
        return `${a.name || ''}`.localeCompare(`${b.name || ''}`);
      });
    if (hiAndOther.length) {
      groups.push({ label: `🌐 All Other Free Multilingual System Voices (${hiAndOther.length})`, voices: hiAndOther });
      markUsed(hiAndOther);
    }
  }

  const flat = groups.flatMap((g) => g.voices);
  return { total: flat.length, groups, flat };
}

// Encode Float32Array PCM samples to a standard 16-bit WAV Blob
function encodeFloat32ToWav(samples, sampleRate = 24000) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);
  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

// Split Hindi/multilingual text into <= maxChars chunks respecting Devanagari danda (।) and sentence punctuation
export function chunkSpeechText(text, maxChars = 250) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const sentences = clean.split(/(?<=[।.?!])\s+/).filter(Boolean);
  const chunks = [];
  let cur = '';
  for (const s of sentences) {
    if (cur && cur.length + 1 + s.length > maxChars) {
      chunks.push(cur);
      cur = s;
    } else {
      cur = cur ? `${cur} ${s}` : s;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

function concatAudioChunks(chunkArrays, sampleRate, pauseSec = 0.14) {
  const pauseSamples = Math.round(sampleRate * pauseSec);
  const totalLen = chunkArrays.reduce(
    (acc, arr, i) => acc + arr.length + (i < chunkArrays.length - 1 ? pauseSamples : 0),
    0
  );
  const merged = new Float32Array(totalLen);
  let offset = 0;
  chunkArrays.forEach((arr, i) => {
    merged.set(arr, offset);
    offset += arr.length + (i < chunkArrays.length - 1 ? pauseSamples : 0);
  });
  return merged;
}

// Singleton cached local ONNX Neural TTS engines (all run 100% locally in browser, FREE!)
let kokoroInstancePromise = null;
let supertonicInstancePromise = null;
let mmsHindiInstancePromise = null;
const ninadaHandles = new Map();

async function getTransformersPipeline() {
  const mod = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2');
  if (mod.env) {
    mod.env.allowRemoteModels = true;
    mod.env.useBrowserCache = true;
  }
  return mod.pipeline;
}

async function importNinadaSdk() {
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/ninada/+esm');
    return mod.default || mod.ninada || mod;
  } catch {
    const mod = await import('https://esm.sh/ninada');
    return mod.default || mod.ninada || mod;
  }
}

async function synthesizeNinadaVoice({ spoken, lang = 'hi', gender = 'male', onStatus }) {
  const cacheKey = `${lang}:${gender}`;
  if (!ninadaHandles.has(cacheKey)) {
    const initPromise = (async () => {
      if (onStatus) {
        onStatus(lang === 'hi'
          ? 'Loading Ninada 24kHz Fast Hindi model (~28MB · cached locally)…'
          : 'Loading Ninada 24kHz Indian English model (~22MB · cached locally)…');
      }
      const ninadaFn = await importNinadaSdk();
      if (typeof ninadaFn !== 'function') {
        throw new Error('Ninada SDK export unavailable.');
      }
      return await ninadaFn('gnumanth/ninada', { lang, voice: gender });
    })().catch((err) => {
      ninadaHandles.delete(cacheKey);
      throw err;
    });
    ninadaHandles.set(cacheKey, initPromise);
  }

  const voiceHandle = await ninadaHandles.get(cacheKey);
  if (onStatus) {
    onStatus(lang === 'hi'
      ? 'Synthesizing fast Ninada 24kHz Hindi voice…'
      : 'Synthesizing fast Ninada 24kHz Indian English voice…');
  }
  const result = await voiceHandle.speak(spoken, { lang, voice: gender });
  if (result instanceof Blob) return result;
  if (result instanceof Uint8Array || result instanceof ArrayBuffer) {
    return new Blob([result], { type: 'audio/wav' });
  }
  if (result && result.buffer instanceof ArrayBuffer) {
    return new Blob([result.buffer], { type: 'audio/wav' });
  }
  if (result && result.audio) {
    return encodeFloat32ToWav(result.audio, result.sampling_rate || 24000);
  }
  throw new Error('Unexpected audio output from Ninada engine.');
}

async function synthesizeSupertonicHindi({ spoken, voice = 'M1', speed = 1.04, onStatus }) {
  if (!supertonicInstancePromise) {
    supertonicInstancePromise = (async () => {
      if (onStatus) onStatus('Loading Supertonic 3 Hindi 44kHz neural engine…');
      const pipeline = await getTransformersPipeline();
      const hasWebGPU = typeof navigator !== 'undefined' && Boolean(navigator.gpu);
      const opts = hasWebGPU
        ? {
            device: 'webgpu',
            dtype: 'fp16',
            progress_callback: (info) => {
              if (onStatus && info && typeof info.progress === 'number') {
                onStatus(`Downloading Supertonic 3 Hindi (${Math.min(99, Math.round(info.progress))}% · cached locally)…`);
              }
            },
          }
        : {
            device: 'wasm',
            // Recommended by Supertonic-3-ONNX model card: q8 denoiser + fp32 encoder/vocoder (40% less RAM, 2.6x faster)
            dtype: { text_encoder: 'fp32', latent_denoiser: 'q8', voice_decoder: 'fp32' },
            progress_callback: (info) => {
              if (onStatus && info && typeof info.progress === 'number') {
                onStatus(`Downloading Supertonic 3 Hindi (${Math.min(99, Math.round(info.progress))}% · cached locally)…`);
              }
            },
          };
      return await pipeline('text-to-speech', 'open-world-group/Supertonic-3-ONNX', opts);
    })().catch((err) => {
      supertonicInstancePromise = null;
      throw err;
    });
  }

  const tts = await supertonicInstancePromise;
  const safeVoice = ['M1', 'M2', 'M3', 'M4', 'M5', 'F1', 'F2', 'F3', 'F4', 'F5'].includes(voice) ? voice : 'M1';
  const speakerUrl = `https://huggingface.co/open-world-group/Supertonic-3-ONNX/resolve/main/voices/${safeVoice}.bin`;
  const chunks = chunkSpeechText(spoken, 250);
  const pcmParts = [];
  let sr = 44100;

  for (let i = 0; i < chunks.length; i++) {
    if (onStatus) onStatus(`Synthesizing Supertonic 3 Hindi (${i + 1}/${chunks.length})…`);
    const out = await tts(`<hi>${chunks[i]}</hi>`, {
      speaker_embeddings: speakerUrl,
      // Official Supertonic-3 model card default (5 steps = ~38% faster than 8 steps with crisp 44.1kHz clarity)
      num_inference_steps: 5,
      speed,
    });
    if (out && out.audio) {
      pcmParts.push(out.audio);
      if (out.sampling_rate) sr = out.sampling_rate;
    }
  }
  if (!pcmParts.length) throw new Error('Supertonic 3 returned empty audio.');
  return encodeFloat32ToWav(concatAudioChunks(pcmParts, sr, 0.14), sr);
}

async function synthesizeMmsHindi({ spoken, onStatus }) {
  if (!mmsHindiInstancePromise) {
    mmsHindiInstancePromise = (async () => {
      if (onStatus) onStatus('Loading Fast Quantized Meta MMS Hindi (~36MB)…');
      const pipeline = await getTransformersPipeline();
      const progress_callback = (info) => {
        if (onStatus && info && typeof info.progress === 'number') {
          onStatus(`Downloading MMS Hindi voice (${Math.min(99, Math.round(info.progress))}% · cached locally)…`);
        }
      };
      try {
        return await pipeline('text-to-speech', 'Xenova/mms-tts-hin', { dtype: 'q8', progress_callback });
      } catch {
        return await pipeline('text-to-speech', 'Xenova/mms-tts-hin', { progress_callback });
      }
    })().catch((err) => {
      mmsHindiInstancePromise = null;
      throw err;
    });
  }

  const tts = await mmsHindiInstancePromise;
  const chunks = chunkSpeechText(spoken, 220);
  const pcmParts = [];
  let sr = 16000;
  for (let i = 0; i < chunks.length; i++) {
    if (onStatus) onStatus(`Synthesizing MMS Hindi voice (${i + 1}/${chunks.length})…`);
    const out = await tts(chunks[i]);
    if (out && out.audio) {
      pcmParts.push(out.audio);
      if (out.sampling_rate) sr = out.sampling_rate;
    }
  }
  if (!pcmParts.length) throw new Error('MMS-TTS Hindi returned empty audio.');
  return encodeFloat32ToWav(concatAudioChunks(pcmParts, sr, 0.16), sr);
}

export async function generateFreeNeuralVoice({
  voice = 'am_michael',
  text,
  speed = 1.05,
  lang = 'en',
  onStatus,
} = {}) {
  const spoken = toSpokenText(text, lang);
  if (!spoken) throw new Error('Script is empty.');

  // Hindi local neural TTS: Ninada 24kHz (28MB fast) | MMS q8 (~36MB) | Supertonic 3 44.1kHz (5-step)
  if (lang === 'hi') {
    if (voice === 'ninada-hi-male' || voice === 'ninada-hi-female') {
      const gender = voice.endsWith('female') ? 'female' : 'male';
      try {
        return await synthesizeNinadaVoice({ spoken, lang: 'hi', gender, onStatus });
      } catch {
        if (onStatus) onStatus('Ninada unavailable on this network — switching to fast quantized MMS Hindi (~36MB)…');
        return await synthesizeMmsHindi({ spoken, onStatus });
      }
    }
    if (voice === 'mms-hin') {
      return await synthesizeMmsHindi({ spoken, onStatus });
    }
    try {
      return await synthesizeSupertonicHindi({ spoken, voice, speed, onStatus });
    } catch {
      if (onStatus) onStatus('Supertonic 3 unavailable — switching to fast quantized MMS Hindi…');
      return await synthesizeMmsHindi({ spoken, onStatus });
    }
  }

  // English Indian Accent fast option via Ninada 24kHz (22MB), falling back to Kokoro-82M if unavailable
  if (voice === 'ninada-en-male' || voice === 'ninada-en-female') {
    const gender = voice.endsWith('female') ? 'female' : 'male';
    try {
      return await synthesizeNinadaVoice({ spoken, lang: 'en', gender, onStatus });
    } catch {
      if (onStatus) onStatus('Ninada unavailable — switching to Kokoro-82M English voice…');
      voice = gender === 'female' ? 'af_heart' : 'am_michael';
    }
  }

  // English local neural TTS: Kokoro-82M ONNX (kokoro-js)
  if (!kokoroInstancePromise) {
    kokoroInstancePromise = (async () => {
      if (onStatus) onStatus('Loading Kokoro-82M neural engine…');
      const mod = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');
      const { KokoroTTS } = mod;
      return await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (info) => {
          if (!onStatus || !info) return;
          if (typeof info.progress === 'number') {
            const pct = Math.min(99, Math.round(info.progress));
            onStatus(`Downloading Kokoro AI Voice (${pct}% · cached after 1st run)…`);
          }
        },
      });
    })().catch((err) => {
      kokoroInstancePromise = null;
      throw err;
    });
  }

  const tts = await kokoroInstancePromise;
  if (onStatus) onStatus('Synthesizing human neural voice…');
  const rawAudio = await tts.generate(spoken, { voice, speed });

  if (rawAudio && typeof rawAudio.toBlob === 'function') {
    return rawAudio.toBlob();
  }
  if (rawAudio && rawAudio.audio) {
    return encodeFloat32ToWav(rawAudio.audio, rawAudio.sampling_rate || 24000);
  }
  throw new Error('Unexpected audio output from Kokoro engine.');
}

// Optional BYOK Cloud Studio Human AI Voice (ElevenLabs Flash v2.5 / OpenAI TTS) -> MP3 Blob
export async function generateStudioAudio({ provider, apiKey, voice, text, lang = 'en' }) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) throw new Error('Paste your API key first.');
  const spoken = toSpokenText(text, lang);
  if (!spoken) throw new Error('Script is empty.');

  if (provider === 'openai') {
    const instructions = lang === 'hi'
      ? 'Speak natural, energetic Indian Hindi sports commentary for a punchy 15-second Instagram Reel. Clear Hindi pronunciation, lively pacing, brief dramatic pause before "क्या आप जानते हैं?".'
      : 'Speak like an energetic, conversational sports creator making a punchy 15-second Instagram Reel. Clear accent, upbeat pacing, natural pauses before "Did you know?".';
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cleanKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: voice || 'onyx',
        input: spoken,
        response_format: 'mp3',
        instructions,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`OpenAI TTS error (${res.status}): ${errText.slice(0, 140) || res.statusText}`);
    }
    return await res.blob();
  }

  if (provider === 'elevenlabs') {
    const voiceId = (voice || 'pNInz6obpgDQGcFmaJgB').trim();
    // Flash v2.5 supports 32 languages including native Hindi (20,000 free chars/month on Free tier!)
    const body = {
      text: spoken,
      model_id: 'eleven_flash_v2_5',
      voice_settings: { stability: 0.45, similarity_boost: 0.78, style: 0.35, use_speaker_boost: true },
    };
    if (lang === 'hi') body.language_code = 'hi';

    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: 'POST',
      headers: {
        'xi-api-key': cleanKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`ElevenLabs error (${res.status}): ${errText.slice(0, 140) || res.statusText}`);
    }
    return await res.blob();
  }

  throw new Error(`Unsupported TTS provider: ${provider}`);
}

// Procedural Web Audio API Reel Beat + Broadcast Impact SFX (auto-ducked if voiceover is present)
export function scheduleReelAudioBed(audioCtx, destination, durationSec, hasVoiceover = false) {
  const now = audioCtx.currentTime + 0.04;
  const master = audioCtx.createGain();
  master.gain.setValueAtTime(hasVoiceover ? 0.12 : 0.34, now);
  master.gain.setValueAtTime(hasVoiceover ? 0.12 : 0.34, now + Math.max(0.5, durationSec - 0.8));
  master.gain.linearRampToValueAtTime(0.001, now + durationSec);
  master.connect(destination);

  const beatInterval = 60 / 112;
  const totalBeats = Math.floor(durationSec / beatInterval);

  for (let i = 0; i < totalBeats; i++) {
    const t = now + i * beatInterval;
    const isDownbeat = i % 4 === 0;
    const isSnare = i % 4 === 2;

    if (isDownbeat || (i % 4 === 3 && i % 8 === 7)) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(isDownbeat ? 0.55 : 0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.2);
    }

    if (isSnare) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.07);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.1);
    }

    const hatOsc = audioCtx.createOscillator();
    const hatGain = audioCtx.createGain();
    hatOsc.type = 'square';
    hatOsc.frequency.setValueAtTime(i % 2 === 0 ? 5200 : 6800, t);
    hatGain.gain.setValueAtTime(0.025, t);
    hatGain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
    hatOsc.connect(hatGain);
    hatGain.connect(master);
    hatOsc.start(t);
    hatOsc.stop(t + 0.032);
  }

  const scheduleImpact = (atRatio, freqStart, freqEnd) => {
    const t = now + durationSec * atRatio;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, t + 0.28);
    g.gain.setValueAtTime(0.42, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.32);
  };

  scheduleImpact(0.14, 180, 48);
  scheduleImpact(0.70, 520, 780);
}
