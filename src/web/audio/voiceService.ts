import type { LangId } from '@core/types';
import { chunkSpeechText, toSpokenText } from '@core/engine/speechText';

function encodeFloat32ToWav(samples: Float32Array, sampleRate = 16000): Blob {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (off: number, str: string) => {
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

// Self-contained ES-module Web Worker source — works identically in Vite dev, GitHub Pages subpath, and Vercel
// with ZERO COOP/COEP header requirements (numThreads=1, proxy=false) and ZERO main-thread UI freeze!
const WORKER_SOURCE = `
const TRANSFORMERS_V3_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const KOKORO_CDN = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';

let transformersModPromise = null;
const mmsPipelines = new Map();
let kokoroPromise = null;

function postStatus(id, message) {
  self.postMessage({ type: 'status', id, message });
}

async function loadTransformers() {
  if (!transformersModPromise) {
    transformersModPromise = import(TRANSFORMERS_V3_CDN).then((mod) => {
      if (mod.env) {
        mod.env.allowRemoteModels = true;
        mod.env.useBrowserCache = true;
        if (mod.env.backends && mod.env.backends.onnx && mod.env.backends.onnx.wasm) {
          mod.env.backends.onnx.wasm.numThreads = 1;
          mod.env.backends.onnx.wasm.proxy = false;
        }
      }
      return mod;
    });
  }
  return transformersModPromise;
}

async function getMmsPipeline(modelId, id) {
  if (!mmsPipelines.has(modelId)) {
    const p = (async () => {
      postStatus(id, 'Loading ' + (modelId === 'Xenova/mms-tts-hin' ? 'MMS Hindi' : 'MMS English') + ' (~36 MB q8)...');
      const mod = await loadTransformers();
      return await mod.pipeline('text-to-speech', modelId, {
        dtype: 'q8',
        progress_callback: (info) => {
          if (info && typeof info.progress === 'number') {
            postStatus(id, 'Downloading neural voice (' + Math.min(99, Math.round(info.progress)) + '% · cached locally)...');
          }
        },
      });
    })().catch((err) => {
      mmsPipelines.delete(modelId);
      throw err;
    });
    mmsPipelines.set(modelId, p);
  }
  return mmsPipelines.get(modelId);
}

async function getKokoro(id) {
  if (!kokoroPromise) {
    kokoroPromise = (async () => {
      postStatus(id, 'Loading Kokoro-82M Studio (~86 MB · cached locally)...');
      const mod = await import(KOKORO_CDN);
      return await mod.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (info) => {
          if (info && typeof info.progress === 'number') {
            postStatus(id, 'Downloading Kokoro-82M (' + Math.min(99, Math.round(info.progress)) + '% · cached locally)...');
          }
        },
      });
    })().catch((err) => {
      kokoroPromise = null;
      throw err;
    });
  }
  return kokoroPromise;
}

function concatPcm(parts, sampleRate, pauseSec) {
  const pause = Math.round(sampleRate * pauseSec);
  const total = parts.reduce((acc, a, i) => acc + a.length + (i < parts.length - 1 ? pause : 0), 0);
  const out = new Float32Array(total);
  let off = 0;
  parts.forEach((a, i) => {
    out.set(a, off);
    off += a.length + (i < parts.length - 1 ? pause : 0);
  });
  return out;
}

self.onmessage = async (ev) => {
  const { id, engine, modelId, voice, chunks, speed } = ev.data;
  try {
    if (engine === 'mms') {
      const targetModel = modelId || 'Xenova/mms-tts-hin';
      const pipe = await getMmsPipeline(targetModel, id);
      const pcmParts = [];
      let sr = 16000;
      for (let i = 0; i < chunks.length; i++) {
        postStatus(id, 'Synthesizing voice segment ' + (i + 1) + '/' + chunks.length + '...');
        const out = await pipe(chunks[i]);
        if (out && out.audio) {
          pcmParts.push(out.audio instanceof Float32Array ? out.audio : new Float32Array(out.audio));
          if (out.sampling_rate) sr = out.sampling_rate;
        }
      }
      if (!pcmParts.length) throw new Error('MMS-TTS returned empty audio.');
      const merged = concatPcm(pcmParts, sr, 0.14);
      self.postMessage({ type: 'result', id, audio: merged, sampleRate: sr }, [merged.buffer]);
      return;
    }

    const tts = await getKokoro(id);
    const pcmParts = [];
    let sr = 24000;
    for (let i = 0; i < chunks.length; i++) {
      postStatus(id, 'Synthesizing Kokoro-82M (' + (i + 1) + '/' + chunks.length + ')...');
      const out = await tts.generate(chunks[i], { voice, speed });
      if (out && out.audio) {
        pcmParts.push(out.audio instanceof Float32Array ? out.audio : new Float32Array(out.audio));
        if (out.sampling_rate) sr = out.sampling_rate;
      }
    }
    if (!pcmParts.length) throw new Error('Kokoro-82M returned empty audio.');
    const merged = concatPcm(pcmParts, sr, 0.12);
    self.postMessage({ type: 'result', id, audio: merged, sampleRate: sr }, [merged.buffer]);
  } catch (err) {
    const message = err && err.message ? err.message : String(err);
    self.postMessage({ type: 'error', id, message });
  }
};
`;

let workerInstance: Worker | null = null;
let workerBlobUrl: string | null = null;
let nextReqId = 1;

function getTtsWorker(): Worker {
  if (!workerInstance) {
    workerBlobUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));
    workerInstance = new Worker(workerBlobUrl, { type: 'module' });
  }
  return workerInstance;
}

export async function generateFreeNeuralVoice({
  voice = 'mms-hin',
  text,
  speed = 1.04,
  lang = 'hi',
  onStatus,
}: {
  voice?: string;
  text: string;
  speed?: number;
  lang?: LangId;
  onStatus?: (msg: string) => void;
}): Promise<Blob> {
  const spoken = toSpokenText(text, lang);
  if (!spoken) throw new Error('Script is empty.');

  const isMms = lang === 'hi' || voice === 'mms-hin' || voice === 'mms-eng';
  const engine: 'mms' | 'kokoro' = isMms ? 'mms' : 'kokoro';
  const modelId = lang === 'hi' ? 'Xenova/mms-tts-hin' : 'Xenova/mms-tts-eng';
  const chunks = chunkSpeechText(spoken, isMms ? 180 : 220);

  const worker = getTtsWorker();
  const reqId = nextReqId++;

  return new Promise<Blob>((resolve, reject) => {
    const onMessage = (ev: MessageEvent<{ type: string; id: number; message?: string; audio?: Float32Array; sampleRate?: number }>) => {
      const data = ev.data;
      if (!data || data.id !== reqId) return;
      if (data.type === 'status' && data.message) {
        onStatus?.(data.message);
        return;
      }
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      if (data.type === 'result' && data.audio) {
        resolve(encodeFloat32ToWav(data.audio, data.sampleRate || (isMms ? 16000 : 24000)));
      } else {
        reject(new Error(data.message || 'Neural voice synthesis failed.'));
      }
    };
    const onError = (err: ErrorEvent) => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      workerInstance?.terminate();
      workerInstance = null;
      if (workerBlobUrl) {
        URL.revokeObjectURL(workerBlobUrl);
        workerBlobUrl = null;
      }
      const detail = err.message || `${err.type || 'error'}`;
      reject(new Error(`TTS Web Worker error (${detail}).`));
    };
    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id: reqId, engine, modelId, voice, chunks, speed });
  });
}

export async function generateStudioAudio({
  provider,
  apiKey,
  voice,
  text,
  lang = 'en',
}: {
  provider: 'elevenlabs' | 'openai';
  apiKey: string;
  voice: string;
  text: string;
  lang?: LangId;
}): Promise<Blob> {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) throw new Error('Paste your API key first.');
  const spoken = toSpokenText(text, lang);
  if (!spoken) throw new Error('Script is empty.');

  if (provider === 'openai') {
    const instructions = lang === 'hi'
      ? 'Speak natural, energetic Indian Hindi sports commentary for a punchy Instagram Reel. Clear Hindi pronunciation, lively pacing, brief pause before "क्या आप जानते हैं?".'
      : 'Speak like an energetic, conversational sports creator making a punchy Instagram Reel. Clear accent, upbeat pacing, natural pauses before "Did you know?".';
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

  const voiceId = (voice || 'pNInz6obpgDQGcFmaJgB').trim();
  const body: Record<string, unknown> = {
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
