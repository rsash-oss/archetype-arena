import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Film,
  Link2,
  Mic,
  Music,
  Play,
  Shuffle,
  Sliders,
  Sparkles,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import type { DuelResult, LangId } from '@core/types';
import { SCRIPT_TEMPLATES } from '@config/scriptTemplates';
import { generateVoiceoverScript } from '@core/engine/duelEngine';
import { generateSrtFromScript, toSpokenText } from '@core/engine/speechText';
import {
  ELEVENLABS_VOICES,
  VOICE_DELIVERY_PRESETS,
  getDeliveryPreset,
  getLocalVoicesForLang,
  groupBrowserVoices,
} from '@core/audio/voiceCatalog';
import { MUSIC_TRACKS, type MusicTrackId } from '@core/audio/musicCatalog';
import { generateFreeNeuralVoice, generateStudioAudio } from '@web/audio/voiceService';
import { startMusicPreview } from '@web/audio/musicEngine';
import {
  getBestVideoFormat,
  playCardAnimation,
  recordReelVideo,
  renderInstagramCard,
} from '@web/render/cardCanvas';
import type { FactSlot } from '@web/components/StatsPanel';

type StudioTab = 'script' | 'music' | 'card';

interface BroadcastStudioProps {
  duel: DuelResult;
  lang: LangId;
  plainEnglish: boolean;
  selectedFactText: string;
  activeFactSlot: FactSlot;
  onSelectFactSlot: (slot: FactSlot) => void;
  onCopyLink: () => void;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function downloadText(content: string, filename: string, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

export function BroadcastStudio({
  duel,
  lang,
  plainEnglish,
  selectedFactText,
  activeFactSlot,
  onSelectFactSlot,
  onCopyLink,
}: BroadcastStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const stopAnimRef = useRef<(() => void) | null>(null);
  const stopMusicPreviewRef = useRef<(() => void) | null>(null);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  const [activeTab, setActiveTab] = useState<StudioTab>('script');
  const [cardFormat, setCardFormat] = useState<'reel' | 'post'>('reel');
  const [cardTheme, setCardTheme] = useState<'broadcast' | 'editorial'>('broadcast');
  const [watermark, setWatermark] = useState(true);
  const [burnCaptions, setBurnCaptions] = useState(true);

  const [scriptDur, setScriptDur] = useState<15 | 30>(15);
  const [templateId, setTemplateId] = useState<string>(SCRIPT_TEMPLATES[0].id);
  const [includeFact, setIncludeFact] = useState<boolean>(true);
  const [scriptText, setScriptText] = useState('');
  const [scriptEdited, setScriptEdited] = useState(false);

  // Voice state
  const localVoices = useMemo(() => getLocalVoicesForLang(lang), [lang]);
  const [localVoiceId, setLocalVoiceId] = useState(localVoices[0].id);
  const [localAiBusy, setLocalAiBusy] = useState(false);
  const [localAiStatus, setLocalAiStatus] = useState('');

  const [attachedAudioBlob, setAttachedAudioBlob] = useState<Blob | null>(null);
  const [attachedAudioUrl, setAttachedAudioUrl] = useState('');
  const [attachedAudioLabel, setAttachedAudioLabel] = useState('');

  // Background Music Mixer state
  const [musicTrackId, setMusicTrackId] = useState<MusicTrackId>(duel.sportId === 'cricket' ? 'desi-trap' : 'phonk-drift');
  const [musicVolume, setMusicVolume] = useState(0.65);
  const [customMusicBlob, setCustomMusicBlob] = useState<Blob | null>(null);
  const [customMusicName, setCustomMusicName] = useState('');
  const [isPreviewingMusic, setIsPreviewingMusic] = useState(false);

  // Browser voices state
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedBrowserVoiceIdx, setSelectedBrowserVoiceIdx] = useState(0);
  const [deliveryPresetId, setDeliveryPresetId] = useState('normal');
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Cloud BYOK state
  const [cloudProvider, setCloudProvider] = useState<'elevenlabs' | 'openai'>(() => {
    try {
      return localStorage.getItem('aa_tts_provider') === 'openai' ? 'openai' : 'elevenlabs';
    } catch {
      return 'elevenlabs';
    }
  });
  const [cloudVoiceEleven, setCloudVoiceEleven] = useState(ELEVENLABS_VOICES[0].id);
  const [cloudVoiceOpenai, setCloudVoiceOpenai] = useState('onyx');
  const [cloudApiKey, setCloudApiKey] = useState(() => {
    try {
      return localStorage.getItem('aa_tts_key') || '';
    } catch {
      return '';
    }
  });
  const [cloudBusy, setCloudBusy] = useState(false);

  // Video & Mic state
  const [isPreviewingAnim, setIsPreviewingAnim] = useState(false);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [exportBtnLabel, setExportBtnLabel] = useState('');
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Reset local voice selection when language changes
  useEffect(() => {
    const list = getLocalVoicesForLang(lang);
    setLocalVoiceId(list[0].id);
    setLocalAiStatus(
      lang === 'hi'
        ? 'Verified non-blocking Hindi AI: Meta MMS-TTS q8 (~36 MB, background Web Worker). Cached after 1st run & auto-synced into MP4.'
        : 'Verified non-blocking English AI: Fast Meta MMS-TTS (~36 MB) or Studio Kokoro-82M (~86 MB, Web Worker). Auto-syncs into MP4.'
    );
  }, [lang]);

  // Auto-generate script when duel, duration, language, template, or selected fact changes
  useEffect(() => {
    const vo = generateVoiceoverScript(duel, scriptDur, lang, {
      templateId,
      includeFact,
      funFactText: selectedFactText,
    });
    setScriptText(vo.text);
    setScriptEdited(false);
  }, [duel, scriptDur, lang, templateId, includeFact, selectedFactText]);

  // Load ALL system browser voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => setBrowserVoices(window.speechSynthesis.getVoices());
    refresh();
    window.speechSynthesis.onvoiceschanged = refresh;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const groupedBrowser = useMemo(() => groupBrowserVoices(browserVoices, lang), [browserVoices, lang]);

  useEffect(() => {
    setSelectedBrowserVoiceIdx(0);
  }, [lang, groupedBrowser.total]);

  // Render static card whenever props change
  useEffect(() => {
    if (!canvasRef.current || isRecordingVideo) return;
    if (stopAnimRef.current) {
      stopAnimRef.current();
      stopAnimRef.current = null;
      setIsPreviewingAnim(false);
    }
    renderInstagramCard(canvasRef.current, duel, {
      theme: cardTheme,
      format: cardFormat,
      watermark,
      plainEnglish,
      scriptText,
      burnCaptions,
      progress: 1,
    });
  }, [duel, cardTheme, cardFormat, watermark, plainEnglish, scriptText, burnCaptions, isRecordingVideo]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAnimRef.current?.();
      stopMusicPreviewRef.current?.();
      if (attachedAudioUrl) URL.revokeObjectURL(attachedAudioUrl);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [attachedAudioUrl]);

  const handleShuffleTemplate = () => {
    const others = SCRIPT_TEMPLATES.filter((t) => t.id !== templateId);
    const next = others[Math.floor(Math.random() * others.length)] || SCRIPT_TEMPLATES[0];
    setTemplateId(next.id);
    showToast(`Switched script style: ${next.name}`);
  };

  const attachVoiceover = (blob: Blob, label: string) => {
    if (attachedAudioUrl) URL.revokeObjectURL(attachedAudioUrl);
    const url = URL.createObjectURL(blob);
    setAttachedAudioBlob(blob);
    setAttachedAudioUrl(url);
    setAttachedAudioLabel(label);
  };

  const clearVoiceover = () => {
    if (attachedAudioUrl) URL.revokeObjectURL(attachedAudioUrl);
    setAttachedAudioBlob(null);
    setAttachedAudioUrl('');
    setAttachedAudioLabel('');
    showToast('Cleared attached voiceover');
  };

  const handleGenerateLocalAi = async () => {
    if (!scriptText.trim()) return;
    const voiceObj = localVoices.find((v) => v.id === localVoiceId) || localVoices[0];
    const engineLabel = voiceObj.engine === 'mms'
      ? (lang === 'hi' ? 'MMS Hindi AI' : 'MMS English AI')
      : 'Kokoro-82M AI';

    setLocalAiBusy(true);
    setLocalAiStatus(`Initializing ${engineLabel}…`);
    try {
      const wavBlob = await generateFreeNeuralVoice({
        voice: voiceObj.id,
        text: scriptText,
        lang,
        speed: lang === 'hi' ? 1.03 : 1.05,
        onStatus: (msg) => setLocalAiStatus(msg),
      });
      const shortLbl = voiceObj.label.split('—')[0].trim();
      attachVoiceover(wavBlob, `${engineLabel} (${shortLbl})`);
      setLocalAiStatus(`✓ ${engineLabel} (${shortLbl}) generated (${Math.round(wavBlob.size / 1024)} KB WAV) & synced for MP4!`);
      showToast(`${engineLabel} voice ready!`);
      setTimeout(() => audioPlayerRef.current?.play().catch(() => {}), 80);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Model load error';
      setLocalAiStatus(`Could not load ${engineLabel}: ${msg}. Try Free Browser Voices or Cloud AI below.`);
      showToast(`${engineLabel} failed: ${msg}`);
    } finally {
      setLocalAiBusy(false);
    }
  };

  const handleCloudGenerate = async () => {
    if (!cloudApiKey.trim()) {
      showToast('Paste your ElevenLabs or OpenAI API key first');
      return;
    }
    setCloudBusy(true);
    try {
      const blob = await generateStudioAudio({
        provider: cloudProvider,
        apiKey: cloudApiKey,
        voice: cloudProvider === 'elevenlabs' ? cloudVoiceEleven : cloudVoiceOpenai,
        text: scriptText,
        lang,
      });
      attachVoiceover(blob, `Cloud AI (${cloudProvider})`);
      showToast('Cloud Studio MP3 ready & synced for MP4!');
      setTimeout(() => audioPlayerRef.current?.play().catch(() => {}), 80);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cloud TTS failed');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleToggleMusicPreview = async () => {
    if (isPreviewingMusic) {
      stopMusicPreviewRef.current?.();
      stopMusicPreviewRef.current = null;
      setIsPreviewingMusic(false);
      return;
    }
    if (musicTrackId === 'none') {
      showToast('Select a background music track first');
      return;
    }
    let customBuf: AudioBuffer | null = null;
    if (musicTrackId === 'custom') {
      if (!customMusicBlob) {
        showToast('Upload a custom MP3/WAV music file first');
        return;
      }
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const tmp = new AudioCtx();
      try {
        customBuf = await tmp.decodeAudioData((await customMusicBlob.arrayBuffer()).slice(0));
      } finally {
        tmp.close().catch(() => {});
      }
    }
    setIsPreviewingMusic(true);
    stopMusicPreviewRef.current = startMusicPreview({
      trackId: musicTrackId,
      volume: musicVolume,
      customAudioBuffer: customBuf,
    });
    window.setTimeout(() => {
      stopMusicPreviewRef.current = null;
      setIsPreviewingMusic(false);
    }, 10200);
  };

  const handleToggleBrowserSpeech = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Browser speech unavailable');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const spoken = toSpokenText(scriptText, lang);
    if (!spoken) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(spoken);
    u.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    const picked = groupedBrowser.flat[selectedBrowserVoiceIdx];
    if (picked) {
      u.voice = picked;
      if (picked.lang) u.lang = picked.lang;
    }
    const preset = getDeliveryPreset(deliveryPresetId);
    u.rate = preset.rate;
    u.pitch = preset.pitch;
    u.onend = u.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const handleToggleMic = async () => {
    if (isRecordingMic && micRecorderRef.current) {
      micRecorderRef.current.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('Microphone unavailable in this browser');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      micRecorderRef.current = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        micStreamRef.current?.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        setIsRecordingMic(false);
        attachVoiceover(blob, 'Mic Voiceover');
        showToast('Mic voiceover attached!');
      };
      rec.start();
      setIsRecordingMic(true);
      showToast('Recording mic… click Stop when done');
    } catch (err) {
      showToast(`Mic denied: ${err instanceof Error ? err.message : 'check permission'}`);
    }
  };

  const handlePreviewMotion = () => {
    if (!canvasRef.current || isRecordingVideo) return;
    if (stopAnimRef.current) {
      stopAnimRef.current();
      stopAnimRef.current = null;
      audioPlayerRef.current?.pause();
      if (audioPlayerRef.current) audioPlayerRef.current.currentTime = 0;
      setIsPreviewingAnim(false);
      return;
    }
    let durSec = 8;
    if (attachedAudioBlob && audioPlayerRef.current?.duration && Number.isFinite(audioPlayerRef.current.duration)) {
      durSec = Math.max(6, audioPlayerRef.current.duration + 0.6);
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current.play().catch(() => {});
    }
    setIsPreviewingAnim(true);
    stopAnimRef.current = playCardAnimation(canvasRef.current, duel, {
      theme: cardTheme,
      format: cardFormat,
      watermark,
      plainEnglish,
      scriptText,
      burnCaptions,
      durationSec: durSec,
      onDone: () => {
        stopAnimRef.current = null;
        setIsPreviewingAnim(false);
      },
    });
  };

  const handleExportVideo = async () => {
    if (!canvasRef.current || isRecordingVideo) return;
    stopAnimRef.current?.();
    stopAnimRef.current = null;
    stopMusicPreviewRef.current?.();
    stopMusicPreviewRef.current = null;
    setIsPreviewingAnim(false);
    setIsPreviewingMusic(false);

    setIsRecordingVideo(true);
    setExportBtnLabel('Rendering & muxing audio…');
    try {
      const res = await recordReelVideo(canvasRef.current, duel, {
        theme: cardTheme,
        format: cardFormat,
        watermark,
        plainEnglish,
        scriptText,
        burnCaptions,
        audioBlob: attachedAudioBlob,
        musicTrackId,
        musicVolume,
        customMusicBlob,
        durationSec: scriptDur === 30 ? 20 : 15,
        onProgress: (el, tot) => {
          setExportBtnLabel(`Recording ${Math.ceil(el)}s / ${Math.round(tot)}s…`);
        },
      });
      const suf = cardFormat === 'reel' ? '_9x16' : '_4x5';
      const filename = `${duel.duel_id}${suf}_${Math.round(res.durationSec)}s.${res.ext}`;
      downloadBlob(res.blob, filename);
      const audioSummary = res.hasVoiceover && res.hasMusic
        ? 'Voiceover + Music'
        : res.hasVoiceover
          ? 'Voiceover'
          : res.hasMusic
            ? 'Background Music'
            : 'Video Only';
      showToast(`Exported ${filename} (${audioSummary})`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Video export failed');
    } finally {
      setIsRecordingVideo(false);
      setExportBtnLabel('');
    }
  };

  const downloadCurrentPng = () => {
    if (!canvasRef.current) return '';
    const suf = cardFormat === 'reel' ? '_9x16' : '_4x5';
    const fn = `${duel.duel_id}${suf}.png`;
    const link = document.createElement('a');
    link.download = fn;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    return fn;
  };

  const fmt = getBestVideoFormat();
  const words = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;
  const estSec = Math.max(5, Math.round(words / 2.5));
  const hasActiveMusic = musicTrackId !== 'none' && musicVolume > 0.01 && (musicTrackId !== 'custom' || Boolean(customMusicBlob));
  const activeTrackShort = musicTrackId === 'custom'
    ? customMusicName || 'Custom'
    : MUSIC_TRACKS.find((t) => t.id === musicTrackId)?.name.split('·')[0].trim() || 'Music';
  const audioPillText = attachedAudioBlob
    ? `✓ ${attachedAudioLabel}`
    : hasActiveMusic
      ? `Music: ${activeTrackShort}`
      : 'Silent Video';
  const defaultExportText = `Export ${attachedAudioBlob ? 'Synced' : scriptDur === 30 ? '20s' : '15s'} ${fmt.ext.toUpperCase()} Reel (${
    attachedAudioBlob && hasActiveMusic
      ? 'Voice + Music'
      : attachedAudioBlob
        ? 'Voiceover'
        : hasActiveMusic
          ? 'with Music'
          : 'Video Only'
  })`;

  return (
    <aside className="surface-card studio-sticky" aria-label="Admin Broadcast Studio">
      <div className="card-head-row">
        <h2 className="card-title">
          {cardFormat === 'reel' ? 'Reels / Shorts Studio (1080×1920)' : 'Instagram Post Card (1080×1350)'}
        </h2>
        <span className={`status-pill ${attachedAudioBlob || hasActiveMusic ? 'is-ready' : ''}`}>{audioPillText}</span>
      </div>

      {/* Quick Format & Soft Dark/Light Theme Bar */}
      <div className="studio-controls-row">
        <div className="segmented">
          <button type="button" className={`seg-btn ${cardFormat === 'reel' ? 'is-active' : ''}`} onClick={() => setCardFormat('reel')}>
            9:16 Reel
          </button>
          <button type="button" className={`seg-btn ${cardFormat === 'post' ? 'is-active' : ''}`} onClick={() => setCardFormat('post')}>
            4:5 Post
          </button>
        </div>
        <div className="segmented">
          <button type="button" className={`seg-btn ${cardTheme === 'broadcast' ? 'is-active' : ''}`} onClick={() => setCardTheme('broadcast')}>
            Soft Dark
          </button>
          <button type="button" className={`seg-btn ${cardTheme === 'editorial' ? 'is-active' : ''}`} onClick={() => setCardTheme('editorial')}>
            Light
          </button>
        </div>
      </div>

      {/* Live Canvas Card Preview */}
      <div className="canvas-preview-frame">
        <canvas
          ref={canvasRef}
          id="ig-card-canvas"
          width={1080}
          height={cardFormat === 'reel' ? 1920 : 1350}
          className={`studio-canvas ${cardFormat === 'post' ? 'is-post' : ''}`}
        />
      </div>

      {/* Primary Export Actions */}
      <div className="cta-grid">
        <button
          type="button"
          id="btn-export-video"
          className="btn-primary span-2"
          disabled={isRecordingVideo}
          onClick={handleExportVideo}
        >
          <Film size={16} />
          {isRecordingVideo ? exportBtnLabel : defaultExportText}
        </button>

        <button type="button" className="btn-secondary" onClick={handlePreviewMotion}>
          {isPreviewingAnim ? <Square size={14} /> : <Play size={14} />}
          {isPreviewingAnim ? 'Stop Preview' : 'Preview Motion'}
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            const png = downloadCurrentPng();
            setTimeout(() => downloadText(`${scriptText.trim()}\n`, `${duel.duel_id}_${scriptDur}s_script.txt`), 200);
            showToast(`Downloaded ${png} + script .txt`);
          }}
        >
          <Download size={14} />
          PNG + {scriptDur}s Script
        </button>
      </div>

      {toast && <div className="toast-bar" role="status" aria-live="polite">{toast}</div>}

      {/* Modern 3-Tab Studio Navigation */}
      <div className="studio-tabs" role="tablist" aria-label="Studio workspace tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'script'}
          className={`studio-tab-btn ${activeTab === 'script' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('script')}
        >
          <Mic size={13} />
          Script &amp; Voice
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'music'}
          className={`studio-tab-btn ${activeTab === 'music' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('music')}
        >
          <Music size={13} />
          Music Mixer
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'card'}
          className={`studio-tab-btn ${activeTab === 'card' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('card')}
        >
          <Sliders size={13} />
          Card &amp; JSON
        </button>
      </div>

      {/* ==================== TAB 1: SCRIPT & VERIFIED VOICE STUDIO ==================== */}
      {activeTab === 'script' && (
        <div className="studio-section" aria-label="Voiceover script and narration studio">
          <div className="card-head-row">
            <div>
              <div className="studio-kicker">Reel Voiceover Script (15 Styles)</div>
              <span className="studio-note">
                {words} words · ~{estSec}s spoken {scriptEdited ? '(edited)' : ''}
              </span>
            </div>
            <div className="segmented">
              <button type="button" className={`seg-btn ${scriptDur === 15 ? 'is-active' : ''}`} onClick={() => setScriptDur(15)}>
                15–20s
              </button>
              <button type="button" className={`seg-btn ${scriptDur === 30 ? 'is-active' : ''}`} onClick={() => setScriptDur(30)}>
                30s
              </button>
            </div>
          </div>

          {/* 15 Configurable Script Style Selector + Shuffle */}
          <div className="template-bar">
            <select
              id="script-template-select"
              className="field-select is-compact"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              aria-label="Choose voiceover script template style"
            >
              {SCRIPT_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.vibe}
                </option>
              ))}
            </select>
            <button
              type="button"
              id="btn-shuffle-template"
              className="btn-secondary"
              style={{ whiteSpace: 'nowrap' }}
              onClick={handleShuffleTemplate}
              title="Shuffle script style"
            >
              <Shuffle size={13} />
              Shuffle
            </button>
          </div>

          {/* Optional Fact Injection Controls */}
          <div className="fact-inject-bar">
            <label className="toggle-pill" style={{ padding: '4px 9px' }}>
              <input
                id="include-fact-toggle"
                type="checkbox"
                checked={includeFact}
                onChange={(e) => setIncludeFact(e.target.checked)}
              />
              <span>Include 1 Fact in Voiceover</span>
            </label>
            {includeFact && (
              <div className="segmented">
                <button
                  type="button"
                  className={`seg-btn ${activeFactSlot === 'A' ? 'is-active' : ''}`}
                  style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                  onClick={() => onSelectFactSlot('A')}
                >
                  {duel.sideA.shortName}
                </button>
                <button
                  type="button"
                  className={`seg-btn ${activeFactSlot === 'B' ? 'is-active' : ''}`}
                  style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                  onClick={() => onSelectFactSlot('B')}
                >
                  {duel.sideB.shortName}
                </button>
                <button
                  type="button"
                  className={`seg-btn ${activeFactSlot === 'otd' ? 'is-active' : ''}`}
                  style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                  onClick={() => onSelectFactSlot('otd')}
                >
                  On This Day
                </button>
              </div>
            )}
          </div>

          <textarea
            id="script-textarea"
            className="script-textarea"
            rows={5}
            value={scriptText}
            onChange={(e) => {
              setScriptText(e.target.value);
              setScriptEdited(true);
            }}
            aria-label="Editable voiceover script"
          />
          <p className="studio-note">
            Customize all 15 templates &amp; per-player hooks anytime in <code>src/config/scriptTemplates.ts</code>.
          </p>

          {/* Verified Local Neural AI Voice */}
          <div className="studio-kicker" style={{ marginTop: 4 }}>
            {lang === 'hi'
              ? 'Free Local Hindi AI Voice (Meta MMS q8 · Background Web Worker)'
              : 'Free Local English AI Voice (MMS q8 · Kokoro-82M Studio)'}
          </div>
          <div className="inline-row">
            <select
              id="local-voice-select"
              className="field-select is-compact"
              value={localVoiceId}
              onChange={(e) => setLocalVoiceId(e.target.value)}
              aria-label="Select verified local neural AI voice"
            >
              {localVoices.map((v) => (
                <option key={v.id} value={v.id}>{v.label}</option>
              ))}
            </select>
            <button
              type="button"
              id="btn-generate-local-ai"
              className="btn-accent"
              disabled={localAiBusy}
              onClick={handleGenerateLocalAi}
            >
              <Sparkles size={14} />
              {localAiBusy ? 'Working…' : 'Generate'}
            </button>
          </div>
          <p id="local-ai-status" className="studio-note">{localAiStatus}</p>

          {attachedAudioUrl && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <audio ref={audioPlayerRef} src={attachedAudioUrl} controls className="audio-player" />
              <div className="inline-row" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    if (!attachedAudioBlob) return;
                    const ext = attachedAudioBlob.type.includes('wav') ? 'wav' : attachedAudioBlob.type.includes('mpeg') ? 'mp3' : 'webm';
                    downloadBlob(attachedAudioBlob, `${duel.duel_id}_voiceover.${ext}`);
                  }}
                >
                  <Download size={13} />
                  Download Audio
                </button>
                <button type="button" className="btn-secondary" onClick={clearVoiceover}>
                  ✕ Clear
                </button>
              </div>
            </div>
          )}

          <div className="cta-grid">
            <label className="btn-secondary">
              <Upload size={13} />
              Upload Voice MP3/WAV
              <input
                type="file"
                accept="audio/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  attachVoiceover(f, f.name.slice(0, 18));
                  showToast(`Attached voiceover: ${f.name}`);
                  e.target.value = '';
                }}
              />
            </label>
            <button type="button" className="btn-secondary" onClick={handleToggleMic}>
              <Mic size={13} />
              {isRecordingMic ? 'Stop Recording' : 'Record Mic'}
            </button>
          </div>

          {/* Free Regular Non-AI Browser Voices + Delivery Style */}
          <details className="drawer-details">
            <summary>
              Free Browser Voices ({lang === 'hi' ? 'Hindi & System' : 'English & System'} · {groupedBrowser.total} available)
            </summary>
            <div className="drawer-body">
              <div className="inline-row">
                <select
                  id="browser-voice-select"
                  className="field-select is-compact"
                  value={selectedBrowserVoiceIdx}
                  onChange={(e) => setSelectedBrowserVoiceIdx(Number(e.target.value))}
                  aria-label="Select free system browser voice"
                >
                  {groupedBrowser.groups.length === 0 ? (
                    <option value={0}>Default System Voice</option>
                  ) : (
                    (() => {
                      let idx = 0;
                      return groupedBrowser.groups.map((g) => (
                        <optgroup key={g.label} label={g.label}>
                          {g.voices.map((v) => {
                            const curIdx = idx++;
                            return (
                              <option key={`${v.name}-${v.lang}`} value={curIdx}>
                                {v.name} ({v.lang})
                              </option>
                            );
                          })}
                        </optgroup>
                      ));
                    })()
                  )}
                </select>
                <button type="button" id="btn-browser-listen" className="btn-secondary" onClick={handleToggleBrowserSpeech}>
                  <Volume2 size={14} />
                  {isSpeaking ? 'Stop' : 'Listen'}
                </button>
              </div>
              <div className="inline-row">
                <span className="filter-caption">Delivery</span>
                <select
                  className="field-select is-compact"
                  value={deliveryPresetId}
                  onChange={(e) => setDeliveryPresetId(e.target.value)}
                  aria-label="Voice delivery style"
                >
                  {VOICE_DELIVERY_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </details>

          {/* Cloud BYOK Studio TTS */}
          <details className="drawer-details">
            <summary>Cloud Studio AI Voice (ElevenLabs Free Tier / OpenAI · EN &amp; हिन्दी)</summary>
            <div className="drawer-body">
              <p className="studio-note">
                Optional BYOK: ElevenLabs Flash v2.5 (20k free chars/mo, native Hindi) or OpenAI TTS. Stored only in your local browser.
              </p>
              <div className="cta-grid">
                <select
                  className="field-select is-compact"
                  value={cloudProvider}
                  onChange={(e) => {
                    const val = e.target.value as 'elevenlabs' | 'openai';
                    setCloudProvider(val);
                    try { localStorage.setItem('aa_tts_provider', val); } catch { /* ignore */ }
                  }}
                >
                  <option value="elevenlabs">ElevenLabs (Flash v2.5)</option>
                  <option value="openai">OpenAI (gpt-4o-mini-tts)</option>
                </select>
                {cloudProvider === 'elevenlabs' ? (
                  <select className="field-select is-compact" value={cloudVoiceEleven} onChange={(e) => setCloudVoiceEleven(e.target.value)}>
                    {ELEVENLABS_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>{v.label}</option>
                    ))}
                  </select>
                ) : (
                  <select className="field-select is-compact" value={cloudVoiceOpenai} onChange={(e) => setCloudVoiceOpenai(e.target.value)}>
                    <option value="onyx">Onyx (Deep Broadcast Male)</option>
                    <option value="ash">Ash (Energetic Creator Male)</option>
                    <option value="nova">Nova (Natural Upbeat Female)</option>
                    <option value="coral">Coral (Warm Conversational)</option>
                    <option value="echo">Echo (Smooth Narrator)</option>
                  </select>
                )}
              </div>
              <input
                type="password"
                className="field-select is-compact"
                placeholder="Paste ElevenLabs or OpenAI API key…"
                value={cloudApiKey}
                onChange={(e) => {
                  setCloudApiKey(e.target.value);
                  try { localStorage.setItem('aa_tts_key', e.target.value); } catch { /* ignore */ }
                }}
              />
              <button type="button" className="btn-accent" disabled={cloudBusy} onClick={handleCloudGenerate}>
                <Sparkles size={14} />
                {cloudBusy ? 'Generating Cloud MP3…' : 'Generate Cloud MP3 & Sync to MP4'}
              </button>
            </div>
          </details>

          <div className="cta-grid">
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(scriptText.trim()).catch(() => {});
                showToast('Copied script to clipboard');
              }}
            >
              <Copy size={13} />
              Copy Script
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                downloadText(generateSrtFromScript(scriptText, Math.max(10, estSec)), `${duel.duel_id}_captions.srt`, 'application/x-subrip;charset=utf-8');
                showToast('Downloaded timed .srt captions');
              }}
            >
              <Download size={13} />
              Download .srt
            </button>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: MULTI-TRACK BACKGROUND MUSIC MIXER ==================== */}
      {activeTab === 'music' && (
        <div className="studio-section" aria-label="Background music mixer">
          <div className="card-head-row">
            <span className="studio-kicker">
              <Music size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Royalty-Free Music Tracks
            </span>
            <button type="button" className="btn-secondary" style={{ padding: '4px 10px' }} onClick={handleToggleMusicPreview}>
              {isPreviewingMusic ? <Square size={12} /> : <Play size={12} />}
              {isPreviewingMusic ? 'Stop' : 'Preview Track'}
            </button>
          </div>

          <div className="music-track-grid">
            {MUSIC_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                className={`music-track-card ${musicTrackId === track.id ? 'is-active' : ''}`}
                onClick={() => {
                  if (isPreviewingMusic) {
                    stopMusicPreviewRef.current?.();
                    setIsPreviewingMusic(false);
                  }
                  setMusicTrackId(track.id);
                }}
              >
                <span className="music-track-name">{track.name}</span>
                <span className="music-track-vibe">{track.vibe}</span>
              </button>
            ))}
          </div>

          <div className="inline-row">
            <label className="btn-secondary" style={{ flex: 1 }}>
              <Upload size={13} />
              {customMusicName ? `Custom: ${customMusicName.slice(0, 18)}` : 'Upload Custom Music (.mp3/.wav)'}
              <input
                type="file"
                accept="audio/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setCustomMusicBlob(f);
                  setCustomMusicName(f.name);
                  setMusicTrackId('custom');
                  showToast(`Loaded background music: ${f.name}`);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {musicTrackId !== 'none' && (
            <div className="volume-row">
              <Volume2 size={14} />
              <span>Music Vol</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => setMusicVolume(Number(e.target.value) / 100)}
                aria-label="Background music volume"
              />
              <span>{Math.round(musicVolume * 100)}%</span>
            </div>
          )}
          <p className="studio-note">
            Auto-ducking automatically lowers music volume whenever a voiceover is attached so speech stays crisp.
          </p>
        </div>
      )}

      {/* ==================== TAB 3: CARD OPTIONS & JSON SCHEMA ==================== */}
      {activeTab === 'card' && (
        <div className="studio-section" aria-label="Card display options and JSON export">
          <div className="studio-kicker">Card Overlay &amp; Export Options</div>
          <div className="studio-controls-row">
            <label className="toggle-pill" style={{ padding: '5px 10px' }}>
              <input type="checkbox" checked={watermark} onChange={(e) => setWatermark(e.target.checked)} />
              <span>Show Watermark</span>
            </label>
            <label className="toggle-pill" style={{ padding: '5px 10px' }}>
              <input type="checkbox" checked={burnCaptions} onChange={(e) => setBurnCaptions(e.target.checked)} />
              <span>Burn-in Captions</span>
            </label>
          </div>

          <div className="cta-grid">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                const fn = downloadCurrentPng();
                if (fn) showToast(`Downloaded ${fn}`);
              }}
            >
              <Download size={13} />
              PNG Only
            </button>
            <button type="button" className="btn-secondary" onClick={onCopyLink}>
              <Link2 size={13} />
              Copy Deep Link
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                downloadText(`${scriptText.trim()}\n`, `${duel.duel_id}_${scriptDur}s_script.txt`);
                showToast('Downloaded .txt script');
              }}
            >
              <Download size={13} />
              Script .txt
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(JSON.stringify(duel.schemaPayload, null, 2)).catch(() => {});
                showToast('Copied duel JSON schema');
              }}
            >
              <Copy size={13} />
              Copy JSON
            </button>
          </div>

          <div className="studio-kicker" style={{ marginTop: 4 }}>Duel Data Schema (JSON)</div>
          <pre className="schema-pre">{JSON.stringify(duel.schemaPayload, null, 2)}</pre>
        </div>
      )}
    </aside>
  );
}
