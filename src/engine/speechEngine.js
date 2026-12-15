// Speech pronunciation normalizer, FREE in-browser Kokoro-82M Neural AI Voice (zero API key!),
// neural browser voice ranker, Cloud Studio AI TTS (ElevenLabs Flash v2.5 / OpenAI),
// and Web Audio Reel SFX bed.

export const KOKORO_VOICES = [
  { id: 'am_michael', label: 'Michael — US Broadcast Male (Free AI)' },
  { id: 'am_fenrir', label: 'Fenrir — US Deep Energetic Male (Free AI)' },
  { id: 'am_adam', label: 'Adam — US Classic Narrator Male (Free AI)' },
  { id: 'am_eric', label: 'Eric — US Conversational Male (Free AI)' },
  { id: 'af_heart', label: 'Heart — US Natural Warm Female (Free AI)' },
  { id: 'af_bella', label: 'Bella — US Expressive Female (Free AI)' },
  { id: 'bm_george', label: 'George — UK Studio Male (Free AI)' },
  { id: 'bf_emma', label: 'Emma — UK Natural Female (Free AI)' },
];

export const ELEVENLABS_VOICES = [
  { id: 'pNInz6obpgDQGcFmaJgB', label: 'Adam (Deep Creator Male)' },
  { id: 'nPczCjzI2devNBz1zQrb', label: 'Brian (Crisp Narrator Male)' },
  { id: 'ErXwobaYiN019PkySvjV', label: 'Antoni (Warm Conversational Male)' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', label: 'Josh (Young Energetic Male)' },
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (Natural Female)' },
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

export function toSpokenText(rawText) {
  let out = String(rawText || '').trim();
  for (const [pattern, replacement] of PRONUNCIATION_MAP) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\n{2,}/g, '. ').replace(/\s+/g, ' ').trim();
}

export function rankBrowserVoices(voices) {
  if (!Array.isArray(voices) || !voices.length) return [];

  const scoreVoice = (v) => {
    const name = `${v.name || ''}`.toLowerCase();
    const lang = `${v.lang || ''}`.toLowerCase();
    let score = 0;

    if (lang.startsWith('en-us')) score += 45;
    else if (lang.startsWith('en-gb') || lang.startsWith('en-au') || lang.startsWith('en-ca')) score += 35;
    else if (lang.startsWith('en')) score += 20;
    else score -= 100;

    if (name.includes('natural')) score += 60;
    if (name.includes('neural')) score += 55;
    if (name.includes('online')) score += 40;
    if (name.includes('google us english')) score += 48;
    if (name.includes('google uk english')) score += 42;
    if (name.includes('enhanced') || name.includes('premium')) score += 45;
    if (name.includes('aria') || name.includes('andrew') || name.includes('guy') || name.includes('ava') || name.includes('brian')) score += 30;
    if (name.includes('samantha') || name.includes('siri') || name.includes('daniel') || name.includes('karen')) score += 22;

    if (name.includes('espeak') || name.includes('festival') || name.includes('mbrola') || name.includes('compact')) score -= 60;
    if (name.includes('albert') || name.includes('bad news') || name.includes('bells') || name.includes('boing') || name.includes('bubbles') || name.includes('zarvox') || name.includes('whisper') || name.includes('trinoids')) score -= 120;

    return score;
  };

  return [...voices]
    .filter((v) => `${v.lang || ''}`.toLowerCase().startsWith('en'))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

// Encode Float32Array PCM samples to a standard 16-bit WAV Blob (fallback if audio.toBlob missing)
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

// Singleton cached Kokoro-82M ONNX Neural TTS engine (runs 100% locally in browser, FREE!)
let kokoroInstancePromise = null;

export async function generateFreeNeuralVoice({
  voice = 'am_michael',
  text,
  speed = 1.05,
  onStatus,
} = {}) {
  const spoken = toSpokenText(text);
  if (!spoken) throw new Error('Script is empty.');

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
            onStatus(`Downloading Free AI Voice model (${pct}% · cached after 1st run)…`);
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
export async function generateStudioAudio({ provider, apiKey, voice, text }) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) throw new Error('Paste your API key first.');
  const spoken = toSpokenText(text);
  if (!spoken) throw new Error('Script is empty.');

  if (provider === 'openai') {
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
        instructions: 'Speak like an energetic, conversational young NBA creator making a punchy 15-second Instagram Reel. Clear American accent, upbeat pacing, natural pauses before "Did you know?".',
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
    // Flash v2.5 gives 2x credits (20,000 free chars/month on ElevenLabs Free tier!)
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: 'POST',
      headers: {
        'xi-api-key': cleanKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: spoken,
        model_id: 'eleven_flash_v2_5',
        voice_settings: { stability: 0.45, similarity_boost: 0.78, style: 0.35, use_speaker_boost: true },
      }),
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
