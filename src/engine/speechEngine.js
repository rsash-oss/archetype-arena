// Speech pronunciation normalizer, neural browser voice ranker,
// optional client-side Studio AI TTS (OpenAI / ElevenLabs), and Web Audio Reel SFX bed.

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
  [/Jaren Jackson Jr\./gi, 'Jair-en Jackson Junior'],
  [/De'Aaron Fox/gi, 'Dee-Air-on Fox'],
  [/Ja Morant/gi, 'Jah More-ant'],
  [/Bam Adebayo/gi, 'Bam Ah-deh-bye-oh'],
  [/Karl-Anthony Towns/gi, 'Karl Anthony Towns'],
  [/Rudy Gobert/gi, 'Rudy Go-bear'],
  [/Dirk Nowitzki/gi, 'Dirk No-vit-skee'],

  // Decades & eras (prevent "one thousand nine hundred ninety s")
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

// Converts displayed Reel script into natural, phonetically accurate spoken text
export function toSpokenText(rawText) {
  let out = String(rawText || '').trim();
  for (const [pattern, replacement] of PRONUNCIATION_MAP) {
    out = out.replace(pattern, replacement);
  }
  // Collapse awkward whitespace while preserving sentence pauses
  return out.replace(/\n{2,}/g, '. ').replace(/\s+/g, ' ').trim();
}

// Score browser SpeechSynthesis voices so modern Neural/Natural/Enhanced US/UK voices come first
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

    // Strongly prefer modern cloud/neural/enhanced voices
    if (name.includes('natural')) score += 60;
    if (name.includes('neural')) score += 55;
    if (name.includes('online')) score += 40;
    if (name.includes('google us english')) score += 48;
    if (name.includes('google uk english')) score += 42;
    if (name.includes('enhanced') || name.includes('premium')) score += 45;
    if (name.includes('aria') || name.includes('andrew') || name.includes('guy') || name.includes('ava') || name.includes('brian')) score += 30;
    if (name.includes('samantha') || name.includes('siri') || name.includes('daniel') || name.includes('karen')) score += 22;

    // Penalize famously robotic legacy voices
    if (name.includes('espeak') || name.includes('festival') || name.includes('mbrola') || name.includes('compact')) score -= 60;
    if (name.includes('albert') || name.includes('bad news') || name.includes('bells') || name.includes('boing') || name.includes('bubbles') || name.includes('zarvox') || name.includes('whisper') || name.includes('trinoids')) score -= 120;

    return score;
  };

  return [...voices]
    .filter((v) => `${v.lang || ''}`.toLowerCase().startsWith('en'))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

// Optional BYOK Studio Human AI Voice (OpenAI TTS or ElevenLabs) -> returns MP3 Blob
export async function generateStudioAudio({ provider, apiKey, voice, text }) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) throw new Error('Paste your OpenAI or ElevenLabs API key first.');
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
    // Default voice ID: Adam / Antoni style energetic narrator if left blank
    const voiceId = (voice || 'pNInz6obpgDQGcFmaJgB').trim();
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: 'POST',
      headers: {
        'xi-api-key': cleanKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: spoken,
        model_id: 'eleven_turbo_v2_5',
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
  // Duck cleanly underneath human voiceover so narration stays crystal clear
  master.gain.setValueAtTime(hasVoiceover ? 0.14 : 0.34, now);
  master.gain.setValueAtTime(hasVoiceover ? 0.14 : 0.34, now + Math.max(0.5, durationSec - 0.8));
  master.gain.linearRampToValueAtTime(0.001, now + durationSec);
  master.connect(destination);

  // Subtle modern 112 BPM lo-fi trap/sports pulse
  const beatInterval = 60 / 112;
  const totalBeats = Math.floor(durationSec / beatInterval);

  for (let i = 0; i < totalBeats; i++) {
    const t = now + i * beatInterval;
    const isDownbeat = i % 4 === 0;
    const isSnare = i % 4 === 2;

    if (isDownbeat || i % 4 === 3 && i % 8 === 7) {
      // Warm sub-kick pulse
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
      // Crisp percussive snap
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

    // Soft off-beat hi-hat tick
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

  // Beat-synced hit SFX: VS slam (at 14%) and Did You Know drop (at 72%)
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

  scheduleImpact(0.14, 180, 48); // VS clash slam
  scheduleImpact(0.70, 520, 780); // Did You Know chime rise
}
