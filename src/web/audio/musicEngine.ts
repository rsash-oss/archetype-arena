import type { MusicTrackId } from '@core/audio/musicCatalog';

function createNoiseBuffer(ctx: AudioContext, durationSec = 0.25): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * durationSec);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function playKick(ctx: AudioContext, dest: AudioNode, t: number, punch = 0.55, startFreq = 135, endFreq = 38) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, t);
  osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.14);
  g.gain.setValueAtTime(punch, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.24);
}

function playSnare(ctx: AudioContext, dest: AudioNode, noiseBuf: AudioBuffer, t: number, gain = 0.24) {
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(1100, t);
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(gain, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
  noise.connect(hp);
  hp.connect(ng);
  ng.connect(dest);
  noise.start(t);
  noise.stop(t + 0.15);

  const body = ctx.createOscillator();
  const bg = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(210, t);
  body.frequency.exponentialRampToValueAtTime(95, t + 0.08);
  bg.gain.setValueAtTime(gain * 0.75, t);
  bg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  body.connect(bg);
  bg.connect(dest);
  body.start(t);
  body.stop(t + 0.1);
}

function playHat(ctx: AudioContext, dest: AudioNode, noiseBuf: AudioBuffer, t: number, gain = 0.07, open = false) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'highpass';
  bp.frequency.setValueAtTime(7200, t);
  const g = ctx.createGain();
  const dur = open ? 0.16 : 0.04;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(bp);
  bp.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + dur + 0.01);
}

function playSynthNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  t: number,
  dur: number,
  opts: { type?: OscillatorType; gain?: number; cutoff?: number; attack?: number } = {}
) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const g = ctx.createGain();
  osc.type = opts.type || 'sawtooth';
  osc.frequency.setValueAtTime(freq, t);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(opts.cutoff || 1800, t);
  const peak = opts.gain ?? 0.12;
  const atk = opts.attack ?? 0.015;
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(peak, t + atk);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(filter);
  filter.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function playCowbell(ctx: AudioContext, dest: AudioNode, freq: number, t: number, gain = 0.16) {
  // Classic 808 Phonk dual-square metallic cowbell
  [freq, freq * 1.498].forEach((f) => {
    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(f, t);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(f * 1.2, t);
    bp.Q.setValueAtTime(2.4, t);
    g.gain.setValueAtTime(gain * 0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(bp);
    bp.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.17);
  });
}

function playTablaHit(ctx: AudioContext, dest: AudioNode, t: number, pitch = 240, gain = 0.22) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitch * 1.25, t);
  osc.frequency.exponentialRampToValueAtTime(pitch, t + 0.06);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.16);
}

export interface ScheduleMusicOptions {
  trackId: MusicTrackId;
  durationSec: number;
  hasVoiceover?: boolean;
  volume?: number; // 0..1
  customAudioBuffer?: AudioBuffer | null;
}

/**
 * Schedules a multi-layered royalty-free background music track (or custom uploaded music)
 * into any Web Audio graph — used both for live Preview and MP4 Reel export muxing!
 */
export function scheduleBackgroundMusic(
  ctx: AudioContext,
  destination: AudioNode,
  opts: ScheduleMusicOptions
): void {
  const { trackId, durationSec, hasVoiceover = false, volume = 0.65, customAudioBuffer = null } = opts;
  if (trackId === 'none' || volume <= 0.01) return;

  const now = ctx.currentTime + 0.04;
  const duckFactor = hasVoiceover ? 0.34 : 0.92;
  const masterGainVal = Math.max(0.02, Math.min(1, volume * duckFactor));

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, now);
  master.gain.linearRampToValueAtTime(masterGainVal, now + 0.18);
  master.gain.setValueAtTime(masterGainVal, now + Math.max(0.5, durationSec - 0.9));
  master.gain.linearRampToValueAtTime(0.001, now + durationSec);
  master.connect(destination);

  // Custom Uploaded MP3/WAV Music Track (loops seamlessly if shorter than video)
  if (trackId === 'custom' && customAudioBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = customAudioBuffer;
    src.loop = true;
    src.connect(master);
    src.start(now);
    src.stop(now + durationSec + 0.05);
    return;
  }

  const noiseBuf = createNoiseBuffer(ctx, 0.22);

  if (trackId === 'desi-trap') {
    // 124 BPM Desi Trap: hard 808s, triplet hi-hats, tabla accents, Indian Raag Bhupali pentatonic synth
    const step = 60 / 124 / 2; // 8th notes
    const totalSteps = Math.floor(durationSec / step);
    const bassNotes = [73.42, 73.42, 82.41, 65.41]; // D2, D2, E2, C2
    const melody = [293.66, 329.63, 369.99, 440.0, 493.88, 440.0, 369.99, 329.63]; // D major pentatonic

    for (let i = 0; i < totalSteps; i++) {
      const t = now + i * step;
      const bar = Math.floor(i / 8);
      const pos = i % 8;

      if (pos === 0 || pos === 3 || pos === 6) {
        playKick(ctx, master, t, pos === 0 ? 0.62 : 0.44, 145, 40);
        const bassF = bassNotes[bar % bassNotes.length];
        playSynthNote(ctx, master, bassF, t, step * 2.1, { type: 'sine', gain: 0.34, cutoff: 320 });
      }
      if (pos === 4) playSnare(ctx, master, noiseBuf, t, 0.28);
      if (pos === 2 || pos === 5 || pos === 7) playTablaHit(ctx, master, t, pos === 2 ? 293.66 : 220, 0.16);
      playHat(ctx, master, noiseBuf, t, pos % 2 === 0 ? 0.07 : 0.05, pos === 7);
      if (pos === 6) playHat(ctx, master, noiseBuf, t + step * 0.5, 0.06, false);

      if (pos === 0 || pos === 2 || pos === 5) {
        const note = melody[(bar * 3 + pos) % melody.length];
        playSynthNote(ctx, master, note, t, step * 1.4, { type: 'triangle', gain: 0.12, cutoff: 2600, attack: 0.01 });
      }
    }
  } else if (trackId === 'stadium-anthem') {
    // 118 BPM Sports Broadcast Anthem: soaring brass chord swells + driving stadium kicks & snares
    const beat = 60 / 118;
    const totalBeats = Math.floor(durationSec / beat);
    const chords = [
      [130.81, 196.0, 261.63, 329.63], // C maj
      [110.0, 164.81, 220.0, 261.63],  // A min
      [87.31, 174.61, 220.0, 261.63],  // F maj
      [98.0, 196.0, 246.94, 293.66],   // G maj
    ];
    for (let i = 0; i < totalBeats; i++) {
      const t = now + i * beat;
      const bar = Math.floor(i / 4);
      const pos = i % 4;
      playKick(ctx, master, t, pos === 0 ? 0.6 : 0.45, 130, 42);
      if (pos === 1 || pos === 3) playSnare(ctx, master, noiseBuf, t, 0.24);
      playHat(ctx, master, noiseBuf, t, 0.06, false);
      playHat(ctx, master, noiseBuf, t + beat * 0.5, 0.05, pos === 3);

      if (pos === 0) {
        const chord = chords[bar % chords.length];
        chord.forEach((f) => {
          playSynthNote(ctx, master, f, t, beat * 3.8, { type: 'sawtooth', gain: 0.055, cutoff: 1450, attack: 0.08 });
        });
      }
    }
  } else if (trackId === 'phonk-drift') {
    // 128 BPM Gen-Z Phonk Drift: metallic cowbell melody + punchy sub 808 + snappy snare
    const step = 60 / 128 / 2;
    const totalSteps = Math.floor(durationSec / step);
    const riff = [587.33, 587.33, 698.46, 587.33, 523.25, 587.33, 440.0, 523.25];
    for (let i = 0; i < totalSteps; i++) {
      const t = now + i * step;
      const pos = i % 8;
      if (pos === 0 || pos === 3 || pos === 6) {
        playKick(ctx, master, t, 0.65, 150, 36);
        playSynthNote(ctx, master, pos === 6 ? 55.0 : 48.99, t, step * 1.9, { type: 'sawtooth', gain: 0.22, cutoff: 260 });
      }
      if (pos === 4) playSnare(ctx, master, noiseBuf, t, 0.3);
      playHat(ctx, master, noiseBuf, t, 0.065, pos === 7);
      if (pos !== 1 && pos !== 5) {
        playCowbell(ctx, master, riff[i % riff.length], t, 0.13);
      }
    }
  } else if (trackId === 'lofi-analytics') {
    // 92 BPM Lo-Fi Analytics: warm Rhodes minor 7th chords + mellow swing beat
    const beat = 60 / 92;
    const totalBeats = Math.floor(durationSec / beat);
    const jazzChords = [
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [164.81, 246.94, 293.66, 392.0], // Em7
    ];
    for (let i = 0; i < totalBeats; i++) {
      const t = now + i * beat;
      const bar = Math.floor(i / 4);
      const pos = i % 4;
      if (pos === 0 || pos === 2) playKick(ctx, master, t, 0.42, 100, 44);
      if (pos === 1 || pos === 3) playSnare(ctx, master, noiseBuf, t, 0.16);
      playHat(ctx, master, noiseBuf, t + beat * 0.52, 0.04, false);

      if (pos === 0) {
        const chord = jazzChords[bar % jazzChords.length];
        chord.forEach((f) => {
          playSynthNote(ctx, master, f, t, beat * 3.9, { type: 'sine', gain: 0.07, cutoff: 1200, attack: 0.04 });
        });
      }
    }
  } else if (trackId === 'cinematic-clash') {
    // 108 BPM Cinematic Knockout: pulsing sub drone + staccato tension strings + big reveal boom
    const step = 60 / 108 / 2;
    const totalSteps = Math.floor(durationSec / step);
    const ostinato = [220, 220, 261.63, 246.94, 220, 220, 293.66, 261.63];
    // Deep continuous tension drone
    playSynthNote(ctx, master, 55.0, now, durationSec - 0.2, { type: 'sawtooth', gain: 0.14, cutoff: 240, attack: 0.5 });
    for (let i = 0; i < totalSteps; i++) {
      const t = now + i * step;
      const pos = i % 8;
      if (pos === 0) playKick(ctx, master, t, 0.58, 115, 34);
      if (pos === 4) playKick(ctx, master, t, 0.4, 95, 38);
      playHat(ctx, master, noiseBuf, t, 0.045, false);
      playSynthNote(ctx, master, ostinato[pos], t, step * 0.8, { type: 'sawtooth', gain: 0.075, cutoff: 1400, attack: 0.008 });
    }
  }

  // Broadcast transition stingers on VS slam (14%) and Did You Know? reveal (70%)
  const scheduleImpact = (atRatio: number, freqStart: number, freqEnd: number) => {
    const t = now + durationSec * atRatio;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, t + 0.28);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.32);
  };
  scheduleImpact(0.14, 180, 46);
  scheduleImpact(0.7, 480, 740);
}

/**
 * Live 8-second audition player for previewing background music tracks inside the studio UI.
 */
export function startMusicPreview(opts: Omit<ScheduleMusicOptions, 'durationSec' | 'hasVoiceover'>): () => void {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  scheduleBackgroundMusic(ctx, ctx.destination, {
    ...opts,
    durationSec: 10,
    hasVoiceover: false,
  });
  const timer = window.setTimeout(() => {
    ctx.close().catch(() => {});
  }, 10300);

  return () => {
    window.clearTimeout(timer);
    ctx.close().catch(() => {});
  };
}
