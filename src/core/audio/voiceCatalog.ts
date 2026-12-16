import type { LangId } from '@core/types';

export interface LocalVoiceOption {
  id: string;
  engine: 'kokoro' | 'mms';
  label: string;
  sizeNote: string;
}

export interface DeliveryPreset {
  id: string;
  label: string;
  rate: number;
  pitch: number;
}

export interface BrowserVoiceLike {
  name: string;
  lang: string;
}

export interface VoiceGroup<T extends BrowserVoiceLike = BrowserVoiceLike> {
  label: string;
  voices: T[];
}

// Verified FREE Local English Neural Voices (non-blocking Web Worker):
// 1) Fast Meta MMS-TTS English (~36 MB q8, quick download)
// 2) Studio Kokoro-82M ONNX (8 studio accents, ~86 MB cached)
export const KOKORO_VOICES: LocalVoiceOption[] = [
  { id: 'mms-eng', engine: 'mms', label: 'MMS English — Fast Lightweight Voice (~36 MB · q8)', sizeNote: '~36 MB fast' },
  { id: 'am_michael', engine: 'kokoro', label: 'Michael — US Broadcast Male (Kokoro-82M Studio)', sizeNote: '~86 MB cached' },
  { id: 'am_fenrir', engine: 'kokoro', label: 'Fenrir — US Deep Energetic Male (Kokoro-82M Studio)', sizeNote: '~86 MB cached' },
  { id: 'am_adam', engine: 'kokoro', label: 'Adam — US Classic Narrator Male (Kokoro-82M Studio)', sizeNote: '~86 MB cached' },
  { id: 'af_heart', engine: 'kokoro', label: 'Heart — US Natural Warm Female (Kokoro-82M Studio)', sizeNote: '~86 MB cached' },
  { id: 'af_bella', engine: 'kokoro', label: 'Bella — US Expressive Female (Kokoro-82M Studio)', sizeNote: '~86 MB cached' },
  { id: 'bm_george', engine: 'kokoro', label: 'George — UK Studio Male (Kokoro-82M Studio)', sizeNote: '~86 MB cached' },
  { id: 'bf_emma', engine: 'kokoro', label: 'Emma — UK Natural Female (Kokoro-82M Studio)', sizeNote: '~86 MB cached' },
];

// Verified FREE Local Hindi Neural Voice (non-blocking Web Worker):
// Meta MMS-TTS Hindi q8 (~36 MB · self-contained Transformers.js v3.8.1 WASM)
export const HINDI_NEURAL_VOICES: LocalVoiceOption[] = [
  { id: 'mms-hin', engine: 'mms', label: 'MMS हिन्दी — Native Hindi Neural Voice (~36 MB · q8)', sizeNote: '~36 MB fast' },
];

export const ELEVENLABS_VOICES = [
  { id: 'pNInz6obpgDQGcFmaJgB', label: 'Adam (Deep Male · EN & हिन्दी)' },
  { id: 'nPczCjzI2devNBz1zQrb', label: 'Brian (Crisp Narrator · EN & हिन्दी)' },
  { id: 'ErXwobaYiN019PkySvjV', label: 'Antoni (Warm Conversational · EN & हिन्दी)' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', label: 'Josh (Young Energetic · EN & हिन्दी)' },
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (Natural Female · EN & हिन्दी)' },
];

export const VOICE_DELIVERY_PRESETS: DeliveryPreset[] = [
  { id: 'normal', label: 'Normal Pace (1.0x)', rate: 1.0, pitch: 1.0 },
  { id: 'anchor', label: 'Match Anchor · Deep (0.96x)', rate: 0.96, pitch: 0.88 },
  { id: 'hype', label: 'Reels Hype · Fast (1.14x)', rate: 1.14, pitch: 1.08 },
  { id: 'analyst', label: 'Crisp Analyst (1.06x)', rate: 1.06, pitch: 0.96 },
  { id: 'warm', label: 'Warm Storyteller (0.94x)', rate: 0.94, pitch: 1.04 },
];

export function getDeliveryPreset(presetId = 'normal'): DeliveryPreset {
  return VOICE_DELIVERY_PRESETS.find((p) => p.id === presetId) || VOICE_DELIVERY_PRESETS[0];
}

export function getLocalVoicesForLang(lang: LangId = 'en'): LocalVoiceOption[] {
  return lang === 'hi' ? HINDI_NEURAL_VOICES : KOKORO_VOICES;
}

function scoreHindiVoice(v: BrowserVoiceLike): number {
  const name = `${v.name || ''}`.toLowerCase();
  const vLang = `${v.lang || ''}`.toLowerCase();
  let score = 0;

  if (vLang === 'hi-in' || vLang.startsWith('hi-')) score += 120;
  else if (vLang === 'hi') score += 110;
  else if (vLang === 'en-in') score += 45;
  else return -999;

  if (name.includes('madhur')) score += 90;
  if (name.includes('swara')) score += 88;
  if (name.includes('natural')) score += 60;
  if (name.includes('neural')) score += 55;
  if (name.includes('online')) score += 40;
  if (name.includes('google') && (name.includes('हिन्दी') || name.includes('hindi'))) score += 82;
  if (name.includes('lekha') || name.includes('neel') || name.includes('kanya')) score += 50;
  if (name.includes('hemant') || name.includes('kalpana')) score += 30;
  if (name.includes('neerja') || name.includes('prabhat') || name.includes('rishi') || name.includes('veena')) score += 28;
  if (name.includes('enhanced') || name.includes('premium')) score += 35;

  if (name.includes('espeak') || name.includes('festival') || name.includes('mbrola') || name.includes('compact')) score -= 80;
  return score;
}

function scoreEnglishVoice(v: BrowserVoiceLike): number {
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

export function groupBrowserVoices<T extends BrowserVoiceLike>(
  voices: T[],
  lang: LangId = 'en'
): { total: number; groups: VoiceGroup<T>[]; flat: T[] } {
  if (!Array.isArray(voices) || !voices.length) return { total: 0, groups: [], flat: [] };

  const deduped: T[] = [];
  const seen = new Set<string>();
  for (const v of voices) {
    const key = `${v.name || ''}|${v.lang || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(v);
  }

  const groups: VoiceGroup<T>[] = [];
  const used = new Set<string>();
  const markUsed = (list: T[]) => list.forEach((v) => used.add(`${v.name || ''}|${v.lang || ''}`));
  const isUsed = (v: T) => used.has(`${v.name || ''}|${v.lang || ''}`);

  if (lang === 'hi') {
    const hiVoices = deduped
      .filter((v) => {
        const l = `${v.lang || ''}`.toLowerCase();
        const n = `${v.name || ''}`.toLowerCase();
        return l.startsWith('hi') || n.includes('hindi') || n.includes('हिन्दी');
      })
      .sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));
    if (hiVoices.length) {
      groups.push({ label: `Hindi Voices (${hiVoices.length})`, voices: hiVoices });
      markUsed(hiVoices);
    }

    const enInVoices = deduped
      .filter((v) => !isUsed(v) && `${v.lang || ''}`.toLowerCase().startsWith('en-in'))
      .sort((a, b) => scoreHindiVoice(b) - scoreHindiVoice(a));
    if (enInVoices.length) {
      groups.push({ label: `Indian English Voices (${enInVoices.length})`, voices: enInVoices });
      markUsed(enInVoices);
    }

    const otherVoices = deduped
      .filter((v) => !isUsed(v))
      .sort((a, b) => scoreEnglishVoice(b) - scoreEnglishVoice(a));
    if (otherVoices.length) {
      groups.push({ label: `All Other Free System Voices (${otherVoices.length})`, voices: otherVoices });
      markUsed(otherVoices);
    }
  } else {
    const enVoices = deduped
      .filter((v) => `${v.lang || ''}`.toLowerCase().startsWith('en'))
      .sort((a, b) => scoreEnglishVoice(b) - scoreEnglishVoice(a));
    if (enVoices.length) {
      groups.push({ label: `English System Voices (${enVoices.length})`, voices: enVoices });
      markUsed(enVoices);
    }

    const rest = deduped
      .filter((v) => !isUsed(v))
      .sort((a, b) => `${a.name || ''}`.localeCompare(`${b.name || ''}`));
    if (rest.length) {
      groups.push({ label: `All Other Multilingual Voices (${rest.length})`, voices: rest });
      markUsed(rest);
    }
  }

  const flat = groups.flatMap((g) => g.voices);
  return { total: flat.length, groups, flat };
}
