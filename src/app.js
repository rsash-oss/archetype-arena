import {
  getSportConfig,
  buildDuel,
  parseDuelFromQuery,
  searchPlayers,
  computeEraTranslation,
  generateVoiceoverScript,
  generateSrtFromScript,
} from './engine/duelEngine.js';
import {
  getLocalVoicesForLang,
  ELEVENLABS_VOICES,
  VOICE_DELIVERY_PRESETS,
  getDeliveryPreset,
  toSpokenText,
  groupBrowserVoices,
  generateFreeNeuralVoice,
  generateStudioAudio,
} from './engine/speechEngine.js';
import { renderRadarSvg } from './render/radarSvg.js';
import {
  renderInstagramCard,
  playCardAnimation,
  recordReelVideo,
  getBestVideoFormat,
} from './render/cardCanvas.js';

const initialQuery = parseDuelFromQuery(window.location.search, 'cricket');
const initialCfg = getSportConfig(initialQuery.sport);
const isInitialDefault =
  initialQuery.a === initialCfg.defaultMatchup.a &&
  initialQuery.eraA === initialCfg.defaultMatchup.eraA &&
  initialQuery.b === initialCfg.defaultMatchup.b &&
  initialQuery.eraB === initialCfg.defaultMatchup.eraB;

const state = {
  ...initialQuery,
  playerA: isInitialDefault ? (initialCfg.defaultMatchup.playerA || '') : '',
  playerB: isInitialDefault ? (initialCfg.defaultMatchup.playerB || '') : '',
  activeAxis: initialCfg.defaultMatchup.activeAxis,
  tableMode: 'raw', // 'raw' | 'percentile' | 'zscore'
  cardTheme: 'broadcast', // DEFAULT: modern Broadcast Dark
  cardFormat: 'reel', // DEFAULT: 9:16 Reels/Shorts (1080x1920)
  watermark: true,
  plainEnglish: true, // DEFAULT: Plain-English Labels ON
  burnCaptions: true,
  includeSfx: true,
  tmDir: 'a-to-b',
  scriptDur: 15,
  scriptCustomEdited: false,
  isRecordingVideo: false,
  isRecordingMic: false,
  isSpeaking: false,
  attachedAudioBlob: null,
  attachedAudioUrl: '',
  attachedAudioLabel: '',
};

let stopAnimPreview = null;
let rankedVoices = [];
let micRecorder = null;
let micStream = null;
let micChunks = [];

const $ = (id) => document.getElementById(id);
const els = {
  brandSub: $('brand-sub'),
  sportSwitch: $('sport-switch'),
  hindiModeCheck: $('hindi-mode-check'),
  plainEnglishCheck: $('plain-english-check'),
  presetStrip: $('preset-strip'),
  playerSearch: $('player-search'),
  playerSearchResults: $('player-search-results'),
  selectA: $('select-a'),
  selectB: $('select-b'),
  erasA: $('eras-a'),
  erasB: $('eras-b'),
  starsA: $('stars-a'),
  starsB: $('stars-b'),
  cohortA: $('cohort-a'),
  cohortB: $('cohort-b'),
  btnSwap: $('btn-swap'),
  btnRandom: $('btn-random'),
  splitToggle: $('split-toggle'),
  tierToggle: $('tier-toggle'),
  tableModeToggle: $('table-mode-toggle'),
  radarHeading: $('radar-heading'),
  modeBadge: $('mode-badge'),
  tableHeading: $('table-heading'),
  radarContainer: $('radar-container'),
  axisInspector: $('axis-inspector'),
  duelScoreLabel: $('duel-score-label'),
  insightKicker: $('insight-kicker'),
  insightText: $('insight-text'),
  metricTableBody: $('metric-table-body'),
  colHeadA: $('col-head-a'),
  colHeadB: $('col-head-b'),
  tmDirToggle: $('tm-dir-toggle'),
  tmSummary: $('tm-summary'),
  tmGrid: $('tm-grid'),
  exportHeading: $('export-heading'),
  exportRatioBadge: $('export-ratio-badge'),
  cardFormatToggle: $('card-format-toggle'),
  cardThemeToggle: $('card-theme-toggle'),
  watermarkCheck: $('watermark-check'),
  captionsCheck: $('captions-check'),
  sfxCheck: $('sfx-check'),
  igCanvas: $('ig-card-canvas'),
  btnExportVideo: $('btn-export-video'),
  btnPreviewAnim: $('btn-preview-anim'),
  btnDownloadBundle: $('btn-download-bundle'),
  btnDownloadPng: $('btn-download-png'),
  btnCopyLink: $('btn-copy-link'),
  btnCopyJson: $('btn-copy-json'),
  toastStatus: $('toast-status'),
  scriptDurToggle: $('script-dur-toggle'),
  scriptMeta: $('script-meta'),
  scriptTextarea: $('script-textarea'),
  localAiKicker: $('local-ai-kicker'),
  browserVoiceSummary: $('browser-voice-summary'),
  kokoroVoiceSelect: $('kokoro-voice-select'),
  btnKokoroGen: $('btn-kokoro-gen'),
  kokoroStatus: $('kokoro-status'),
  voiceSelect: $('voice-select'),
  voiceDeliverySelect: $('voice-delivery-select'),
  btnVoicePreview: $('btn-voice-preview'),
  audioTrackStatus: $('audio-track-status'),
  btnRecordMic: $('btn-record-mic'),
  inputAudioFile: $('input-audio-file'),
  attachedAudioBar: $('attached-audio-bar'),
  attachedAudioPlayer: $('attached-audio-player'),
  btnDownloadAudio: $('btn-download-audio'),
  btnClearAudio: $('btn-clear-audio'),
  ttsProvider: $('tts-provider'),
  ttsVoiceElevenSelect: $('tts-voice-eleven-select'),
  ttsVoiceOpenai: $('tts-voice-openai'),
  ttsApiKey: $('tts-api-key'),
  btnGenerateAiVoice: $('btn-generate-ai-voice'),
  btnCopyScript: $('btn-copy-script'),
  btnDownloadTxt: $('btn-download-txt'),
  btnDownloadSrt: $('btn-download-srt'),
  schemaPre: $('schema-pre'),
};

let toastTimer = null;
function showToast(msg) {
  els.toastStatus.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toastStatus.textContent = '';
  }, 4000);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function downloadText(content, filename, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

function populateSportSelects() {
  const cfg = getSportConfig(state.sport);
  const optionsHtml = cfg.archetypes
    .map((arch) => `<option value="${arch.slug}">${arch.label} (${arch.roleTag})</option>`)
    .join('');
  els.selectA.innerHTML = optionsHtml;
  els.selectB.innerHTML = optionsHtml;
}

function populateLocalVoicesForLang() {
  const localVoices = getLocalVoicesForLang(state.lang);
  els.kokoroVoiceSelect.innerHTML = localVoices
    .map((v) => `<option value="${v.id}">${v.label}</option>`)
    .join('');
  if (els.localAiKicker) {
    els.localAiKicker.textContent = state.lang === 'hi'
      ? 'Free Local Hindi AI Voice (Ninada 28MB · MMS · Supertonic)'
      : 'Free Local English AI Voice (Kokoro-82M · Ninada Indian EN)';
  }
  els.kokoroStatus.textContent = state.lang === 'hi'
    ? '100% local in browser: Ninada 24kHz (~28MB, fastest AI4Bharat Hindi), quantized MMS (~36MB), or Supertonic 3 (44kHz). Auto-syncs into MP4.'
    : '100% local in browser: Kokoro-82M (~86MB) or Ninada 24kHz Indian English (~22MB). Cached after 1st run & auto-syncs into MP4.';
}

function populateVoiceSelects() {
  populateLocalVoicesForLang();
  els.ttsVoiceElevenSelect.innerHTML = ELEVENLABS_VOICES.map(
    (v) => `<option value="${v.id}">${v.label}</option>`
  ).join('');
  if (els.voiceDeliverySelect) {
    els.voiceDeliverySelect.innerHTML = VOICE_DELIVERY_PRESETS.map(
      (p) => `<option value="${p.id}">${p.label}</option>`
    ).join('');
  }
}

function switchSport(nextSport) {
  const cfg = getSportConfig(nextSport);
  if (cfg.id === state.sport) return;

  state.sport = cfg.id;
  // Default Hindi ON for Cricket, English for NBA (user can toggle anytime)
  state.lang = cfg.id === 'cricket' ? 'hi' : 'en';
  state.a = cfg.defaultMatchup.a;
  state.eraA = cfg.defaultMatchup.eraA;
  state.playerA = cfg.defaultMatchup.playerA || '';
  state.b = cfg.defaultMatchup.b;
  state.eraB = cfg.defaultMatchup.eraB;
  state.playerB = cfg.defaultMatchup.playerB || '';
  state.activeAxis = cfg.defaultMatchup.activeAxis;
  state.split = 'regular';
  state.tier = 'p50';
  state.scriptCustomEdited = false;

  els.playerSearch.value = '';
  els.playerSearchResults.hidden = true;
  populateSportSelects();
  populateLocalVoicesForLang();
  loadBrowserVoices();
  render();
  showToast(`Switched to ${cfg.label} (${state.lang === 'hi' ? 'हिन्दी' : 'English'})`);
}

function loadBrowserVoices() {
  if (!('speechSynthesis' in window)) {
    els.voiceSelect.innerHTML = '<option value="">Browser speech unavailable</option>';
    return;
  }
  const voices = window.speechSynthesis.getVoices();
  const grouped = groupBrowserVoices(voices, state.lang);
  rankedVoices = grouped.flat;
  if (els.browserVoiceSummary) {
    const langTag = state.lang === 'hi' ? 'Hindi & System' : 'English & System';
    const countLabel = grouped.total ? ` · ${grouped.total} available` : '';
    els.browserVoiceSummary.textContent = `🔊 Free Browser Voices (${langTag}${countLabel})`;
  }
  if (!rankedVoices.length) {
    els.voiceSelect.innerHTML = `<option value="">Default ${state.lang === 'hi' ? 'Hindi' : 'System'} Voice</option>`;
    return;
  }
  let idx = 0;
  els.voiceSelect.innerHTML = grouped.groups
    .map((g) => {
      const opts = g.voices
        .map((v) => {
          const optIdx = idx++;
          return `<option value="${optIdx}">${v.name} (${v.lang})</option>`;
        })
        .join('');
      return `<optgroup label="${g.label}">${opts}</optgroup>`;
    })
    .join('');
}

function attachVoiceoverAudio(blob, label) {
  if (state.attachedAudioUrl) URL.revokeObjectURL(state.attachedAudioUrl);
  state.attachedAudioBlob = blob;
  state.attachedAudioUrl = URL.createObjectURL(blob);
  state.attachedAudioLabel = label;

  els.attachedAudioPlayer.src = state.attachedAudioUrl;
  els.attachedAudioBar.hidden = false;
  els.audioTrackStatus.textContent = `✓ ${label}`;
  els.audioTrackStatus.classList.add('is-ready');
  updateExportButtons();
}

function clearVoiceoverAudio() {
  if (state.attachedAudioUrl) URL.revokeObjectURL(state.attachedAudioUrl);
  state.attachedAudioBlob = null;
  state.attachedAudioUrl = '';
  state.attachedAudioLabel = '';
  els.attachedAudioPlayer.removeAttribute('src');
  els.attachedAudioBar.hidden = true;
  els.audioTrackStatus.classList.remove('is-ready');
  updateExportButtons();
}

function updateExportButtons() {
  const text = els.scriptTextarea.value.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const estSec = Math.max(5, Math.round(words / 2.55));
  els.scriptMeta.textContent = `${words} words · ~${estSec}s spoken`;
  els.btnDownloadBundle.textContent = `PNG + ${state.scriptDur}s Script`;

  if (!state.attachedAudioBlob) {
    els.audioTrackStatus.textContent = state.includeSfx ? 'SFX Beat Only' : 'Silent Video';
  }

  if (!state.isRecordingVideo) {
    const fmt = getBestVideoFormat();
    const extUpper = fmt.ext.toUpperCase();
    const audioTag = state.attachedAudioBlob
      ? 'Voice + SFX'
      : state.includeSfx
        ? 'with SFX Audio'
        : 'Video Only';
    const durTag = state.attachedAudioBlob ? 'Synced' : `${state.scriptDur === 30 ? '20s' : '15s'}`;
    els.btnExportVideo.textContent = `● Export ${durTag} ${extUpper} Reel (${audioTag})`;
  }
}

function renderPresets() {
  const cfg = getSportConfig(state.sport);
  els.presetStrip.innerHTML =
    `<span class="preset-label">${cfg.label} Face-Offs</span>` +
    cfg.presets
      .map((p) => {
        const active =
          state.a === p.a &&
          state.eraA === p.eraA &&
          state.b === p.b &&
          state.eraB === p.eraB &&
          state.split === p.split &&
          state.tier === p.tier;
        return `<button type="button" class="preset-chip ${active ? 'is-active' : ''}" data-preset="${p.id}">${p.label}</button>`;
      })
      .join('');
}

function renderEraButtons(container, activeEra, side) {
  const cfg = getSportConfig(state.sport);
  container.innerHTML = cfg.eras
    .map((era) => {
      const activeClass = era.id === activeEra ? (side === 'a' ? 'is-active-a' : 'is-active-b') : '';
      return `<button type="button" class="era-btn ${activeClass}" data-era="${era.id}" data-side="${side}">${era.short}</button>`;
    })
    .join('');
}

function renderStarChips(container, sideData, sideKey) {
  const stars = [...sideData.exemplars];
  if (sideData.headliner && !stars.includes(sideData.headliner)) {
    stars.unshift(sideData.headliner);
  }
  container.innerHTML = stars
    .map((star) => {
      const on = star === sideData.headliner;
      const cls = on ? (sideKey === 'a' ? 'is-active-a' : 'is-active-b') : '';
      return `<button type="button" class="star-chip ${cls}" data-star="${star}" data-side="${sideKey}">${star}</button>`;
    })
    .join('');
}

function formatMetricCell(axis, sideKey, mode) {
  const val = sideKey === 'A' ? axis.valA : axis.valB;
  const pct = sideKey === 'A' ? axis.pctA : axis.pctB;
  const z = sideKey === 'A' ? axis.zA : axis.zB;
  if (mode === 'percentile') return `${pct}th`;
  if (mode === 'zscore') return `${z >= 0 ? '+' : ''}${z.toFixed(2)}σ`;
  return axis.unit === '%' ? `${val}%` : `${val}`;
}

function syncUrl(duel) {
  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, '', `${window.location.pathname}${duel.local_link}`);
  }
}

function renderTimeMachine(duel) {
  const sourceSide = state.tmDir === 'a-to-b' ? duel.sideA : duel.sideB;
  const targetEra = state.tmDir === 'a-to-b' ? duel.sideB.era : duel.sideA.era;
  const tmKeys = duel.tmKeys || duel.sportConfig.tmKeys;
  const tm = computeEraTranslation(sourceSide, targetEra, state.lang, tmKeys);
  const cfg = duel.sportConfig;
  const allMetas = cfg.id === 'cricket' && cfg.allMetrics
    ? Object.values(cfg.allMetrics)
    : [...cfg.metrics, ...cfg.extraMetrics];

  els.tmSummary.textContent = tm.summary;
  const tiles = (tm.displayKeys || tmKeys).map((key) => {
    const meta = allMetas.find((m) => m.key === key) || { short: key, plainShort: key, unit: '' };
    return {
      key,
      label: state.plainEnglish ? (meta.plainShort || meta.short) : meta.short,
      suffix: meta.unit === '%' ? '%' : '',
    };
  });

  els.tmGrid.innerHTML = tiles
    .map((t) => {
      const val = tm.projected[t.key];
      const d = tm.deltas[t.key];
      const sign = d >= 0 ? '+' : '';
      return `
        <div class="tm-stat-tile">
          <div class="tm-stat-label">${t.label}</div>
          <div class="tm-stat-val">${val}${t.suffix}</div>
          <div class="tm-stat-delta">${tm.sameEra ? 'baseline' : `${sign}${d}${t.suffix}`}</div>
        </div>
      `;
    })
    .join('');
}

function render(options = {}) {
  const { keepCustomScript = false } = options;
  if (stopAnimPreview) {
    stopAnimPreview();
    stopAnimPreview = null;
    els.btnPreviewAnim.textContent = '▶ Preview Motion';
  }

  const duel = buildDuel({
    sport: state.sport,
    lang: state.lang,
    a: state.a,
    eraA: state.eraA,
    playerA: state.playerA,
    b: state.b,
    eraB: state.eraB,
    playerB: state.playerB,
    split: state.split,
    tier: state.tier,
  });
  const cfg = duel.sportConfig;
  if (!duel.axisComparison.some((x) => x.key === state.activeAxis)) {
    state.activeAxis = duel.axisComparison[0].key;
  }

  syncUrl(duel);
  renderPresets();

  if (els.brandSub) els.brandSub.textContent = cfg.subtitle;
  els.playerSearch.placeholder = cfg.searchPlaceholder;
  if (els.sportSwitch) {
    els.sportSwitch.querySelectorAll('[data-sport]').forEach((btn) => {
      const active = btn.dataset.sport === state.sport;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }
  if (els.hindiModeCheck) {
    els.hindiModeCheck.checked = state.lang === 'hi';
  }

  els.plainEnglishCheck.checked = state.plainEnglish;
  els.selectA.value = state.a;
  els.selectB.value = state.b;
  renderEraButtons(els.erasA, state.eraA, 'a');
  renderEraButtons(els.erasB, state.eraB, 'b');
  renderStarChips(els.starsA, duel.sideA, 'a');
  renderStarChips(els.starsB, duel.sideB, 'b');

  els.cohortA.textContent = `OVR ${duel.sideA.ovr} · ${duel.sideA.cohort_size} players`;
  els.cohortB.textContent = `OVR ${duel.sideB.ovr} · ${duel.sideB.cohort_size} players`;

  els.radarHeading.textContent = state.plainEnglish
    ? `${duel.sideA.shortName} vs. ${duel.sideB.shortName} — 6-Skill Radar`
    : `${cfg.label} Era-Adjusted Radar Profile`;
  if (els.modeBadge) {
    if (duel.comparisonMode) {
      els.modeBadge.hidden = false;
      els.modeBadge.textContent = duel.comparisonMode.badge;
    } else {
      els.modeBadge.hidden = true;
      els.modeBadge.textContent = '';
    }
  }
  els.tableHeading.textContent = state.plainEnglish
    ? (cfg.id === 'cricket' ? 'Skill-by-Skill Breakdown (Normalized Per 100 Balls)' : 'Skill-by-Skill Breakdown (Adjusted for Game Speed)')
    : (cfg.id === 'cricket' ? 'Era-Normalized Cricket Breakdown' : 'Pace-Adjusted Breakdown');

  const modeLabels = state.plainEnglish
    ? { raw: cfg.plainUnitLabel, percentile: 'Era Rank', zscore: 'vs Era Avg' }
    : { raw: cfg.rawModeLabel, percentile: 'Percentile', zscore: 'Z-Score' };
  els.tableModeToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.textContent = modeLabels[btn.dataset.mode];
    btn.classList.toggle('is-active', btn.dataset.mode === state.tableMode);
  });

  els.splitToggle.querySelectorAll('.seg-btn').forEach((b) => {
    if (cfg.splitLabels[b.dataset.split]) b.textContent = cfg.splitLabels[b.dataset.split];
    b.classList.toggle('is-active', b.dataset.split === state.split);
  });
  els.tierToggle.querySelectorAll('.seg-btn').forEach((b) => {
    if (cfg.tierLabels[b.dataset.tier]) b.textContent = cfg.tierLabels[b.dataset.tier];
    b.classList.toggle('is-active', b.dataset.tier === state.tier);
  });
  els.tmDirToggle.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.dir === state.tmDir));
  els.cardFormatToggle.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.format === state.cardFormat));
  els.cardThemeToggle.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.theme === state.cardTheme));
  els.scriptDurToggle.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.dur) === state.scriptDur));

  els.radarContainer.innerHTML = renderRadarSvg(duel, {
    activeAxisKey: state.activeAxis,
    plainEnglish: state.plainEnglish,
  });
  els.duelScoreLabel.textContent = `${duel.sideA.shortName} ${duel.score.winsA} – ${duel.score.winsB} ${duel.sideB.shortName}`;

  const activeAxisObj = duel.axisComparison.find((x) => x.key === state.activeAxis) || duel.axisComparison[0];
  const axTitle = state.plainEnglish
    ? `${activeAxisObj.plainShort} — ${activeAxisObj.plainDesc}`
    : `${activeAxisObj.label} (${activeAxisObj.short})`;
  els.axisInspector.innerHTML = `
    <span class="inspector-metric">${axTitle}</span>
    <span class="inspector-vals">
      <span class="val-a">${duel.sideA.shortName}: ${activeAxisObj.valA}${activeAxisObj.unit === '%' ? '%' : ''} (${activeAxisObj.pctA}th)</span>
      <span class="val-b">${duel.sideB.shortName}: ${activeAxisObj.valB}${activeAxisObj.unit === '%' ? '%' : ''} (${activeAxisObj.pctB}th)</span>
    </span>
  `;

  if (els.insightKicker) {
    els.insightKicker.textContent = state.lang === 'hi' ? 'क्या आप जानते हैं? (Did You Know?)' : 'Did You Know?';
  }
  els.insightText.textContent = duel.insight;
  els.colHeadA.textContent = `${duel.sideA.shortName} (${duel.sideA.eraShort})`;
  els.colHeadB.textContent = `${duel.sideB.shortName} (${duel.sideB.eraShort})`;

  els.metricTableBody.innerHTML = [...duel.axisComparison, ...(duel.extraComparison || [])]
    .map((row) => {
      const mainLbl = state.plainEnglish ? (row.plainShort || row.short) : row.short;
      const subLbl = state.plainEnglish ? (row.plainLabel || row.label) : row.label;
      return `
      <tr data-axis="${row.key}" title="${row.plainDesc || row.desc || ''}">
        <td><strong>${mainLbl}</strong> <span style="color:var(--muted);font-size:0.76rem">${subLbl}</span></td>
        <td class="num-col val-a">${formatMetricCell(row, 'A', state.tableMode)}</td>
        <td class="bar-cell">
          <div class="dual-bar" title="Era-adjusted percentile: ${row.pctA}th vs ${row.pctB}th">
            <div class="bar-track"><div class="bar-fill-a" style="width:${row.pctA}%"></div></div>
            <div class="bar-track"><div class="bar-fill-b" style="width:${row.pctB}%"></div></div>
          </div>
        </td>
        <td class="num-col val-b">${formatMetricCell(row, 'B', state.tableMode)}</td>
      </tr>
    `;
    })
    .join('');

  renderTimeMachine(duel);

  const isReel = state.cardFormat === 'reel';
  els.exportHeading.textContent = isReel
    ? 'Reels / Shorts Card (1080×1920)'
    : 'Instagram Card (1080×1350)';
  els.exportRatioBadge.textContent = isReel ? '9:16 SAFE' : '4:5 PNG';
  els.igCanvas.classList.toggle('is-reel', isReel);

  if (!keepCustomScript || !state.scriptCustomEdited) {
    const vo = generateVoiceoverScript(duel, state.scriptDur, state.lang);
    els.scriptTextarea.value = vo.text;
    state.scriptCustomEdited = false;
  }

  renderInstagramCard(els.igCanvas, duel, {
    theme: state.cardTheme,
    format: state.cardFormat,
    watermark: state.watermark,
    plainEnglish: state.plainEnglish,
    scriptText: els.scriptTextarea.value,
    burnCaptions: state.burnCaptions,
    progress: 1,
  });

  updateExportButtons();
  els.schemaPre.textContent = JSON.stringify(duel.schemaPayload, null, 2);
  window.__CURRENT_DUEL__ = duel;
}

function renderPlayerSearchDropdown(query) {
  const results = searchPlayers(query, 6, state.sport);
  if (!results.length) {
    els.playerSearchResults.hidden = true;
    els.playerSearchResults.innerHTML = '';
    return;
  }
  els.playerSearchResults.hidden = false;
  els.playerSearchResults.innerHTML = results
    .map(
      (r) => `
      <div class="search-result-item">
        <div class="search-result-meta">
          <strong>${r.player}</strong>
          <span class="search-result-sub">${r.era} · ${r.label}</span>
        </div>
        <div class="search-result-actions">
          <button type="button" class="mini-assign-btn is-a" data-assign="a" data-player="${r.player}" data-slug="${r.slug}" data-era="${r.era}">Set A</button>
          <button type="button" class="mini-assign-btn is-b" data-assign="b" data-player="${r.player}" data-slug="${r.slug}" data-era="${r.era}">Set B</button>
        </div>
      </div>
    `
    )
    .join('');
}

function toggleVoicePreview() {
  if (!('speechSynthesis' in window)) {
    showToast('Browser speech unavailable — use Free Local AI Voice above!');
    return;
  }
  if (state.isSpeaking) {
    window.speechSynthesis.cancel();
    state.isSpeaking = false;
    els.btnVoicePreview.textContent = '🔊 Listen';
    return;
  }
  const rawText = els.scriptTextarea.value.trim();
  if (!rawText) return;
  const spoken = toSpokenText(rawText, state.lang);
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(spoken);
  utter.lang = state.lang === 'hi' ? 'hi-IN' : 'en-US';
  const voiceIdx = Number(els.voiceSelect.value);
  if (!Number.isNaN(voiceIdx) && rankedVoices[voiceIdx]) {
    utter.voice = rankedVoices[voiceIdx];
    if (rankedVoices[voiceIdx].lang) utter.lang = rankedVoices[voiceIdx].lang;
  }
  const preset = getDeliveryPreset(els.voiceDeliverySelect?.value || 'normal');
  utter.rate = preset.rate;
  utter.pitch = preset.pitch;
  utter.onend = utter.onerror = () => {
    state.isSpeaking = false;
    els.btnVoicePreview.textContent = '🔊 Listen';
  };
  state.isSpeaking = true;
  els.btnVoicePreview.textContent = '⏹ Stop';
  window.speechSynthesis.speak(utter);
}

async function toggleMicRecording() {
  if (state.isRecordingMic && micRecorder) {
    micRecorder.stop();
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Microphone recording unavailable in this browser');
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    micChunks = [];
    micRecorder = new MediaRecorder(micStream);
    micRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) micChunks.push(ev.data);
    };
    micRecorder.onstop = () => {
      const blob = new Blob(micChunks, { type: micRecorder.mimeType || 'audio/webm' });
      if (micStream) micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
      state.isRecordingMic = false;
      els.btnRecordMic.textContent = '🎙 Record Mic';
      attachVoiceoverAudio(blob, 'Mic Voiceover');
      showToast('Mic voiceover attached — video length will auto-sync on MP4 export!');
    };
    micRecorder.start();
    state.isRecordingMic = true;
    els.btnRecordMic.textContent = '⏹ Stop Recording';
    showToast('Recording mic… read the script, then click Stop');
  } catch (err) {
    showToast(`Mic access denied: ${err.message || 'check permission'}`);
  }
}

function bindEvents() {
  if (els.sportSwitch) {
    els.sportSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sport]');
      if (!btn) return;
      switchSport(btn.dataset.sport);
    });
  }

  if (els.hindiModeCheck) {
    els.hindiModeCheck.addEventListener('change', (e) => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        state.isSpeaking = false;
        els.btnVoicePreview.textContent = '🔊 Listen';
      }
      state.lang = e.target.checked ? 'hi' : 'en';
      state.scriptCustomEdited = false;
      populateLocalVoicesForLang();
      loadBrowserVoices();
      render();
      showToast(state.lang === 'hi' ? 'हिन्दी मोड चालू (Hindi text + Ninada 28MB, MMS, Supertonic & Browser voices)' : 'Switched to English mode');
    });
  }

  els.plainEnglishCheck.addEventListener('change', (e) => {
    state.plainEnglish = e.target.checked;
    render({ keepCustomScript: true });
  });
  els.captionsCheck.addEventListener('change', (e) => { state.burnCaptions = e.target.checked; });
  els.sfxCheck.addEventListener('change', (e) => { state.includeSfx = e.target.checked; updateExportButtons(); });

  // Player Quick Search
  els.playerSearch.addEventListener('input', (e) => renderPlayerSearchDropdown(e.target.value));
  els.playerSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      els.playerSearch.value = '';
      els.playerSearchResults.hidden = true;
    } else if (e.key === 'Enter') {
      const first = els.playerSearchResults.querySelector('[data-assign="a"]');
      if (first) first.click();
    }
  });
  els.playerSearchResults.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-assign]');
    if (!btn) return;
    if (btn.dataset.assign === 'a') {
      state.a = btn.dataset.slug;
      state.eraA = btn.dataset.era;
      state.playerA = btn.dataset.player;
    } else {
      state.b = btn.dataset.slug;
      state.eraB = btn.dataset.era;
      state.playerB = btn.dataset.player;
    }
    els.playerSearch.value = '';
    els.playerSearchResults.hidden = true;
    render();
    showToast(`Spotlighted ${btn.dataset.player} (${btn.dataset.era}) on Side ${btn.dataset.assign.toUpperCase()}`);
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.player-search-wrap')) els.playerSearchResults.hidden = true;
  });

  // Trending Face-Off Presets
  els.presetStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    const cfg = getSportConfig(state.sport);
    const p = cfg.presets.find((x) => x.id === btn.dataset.preset);
    if (!p) return;
    Object.assign(state, {
      a: p.a, eraA: p.eraA, playerA: p.playerA || '',
      b: p.b, eraB: p.eraB, playerB: p.playerB || '',
      split: p.split, tier: p.tier,
    });
    render();
  });

  els.selectA.addEventListener('change', (e) => { state.a = e.target.value; state.playerA = ''; render(); });
  els.selectB.addEventListener('change', (e) => { state.b = e.target.value; state.playerB = ''; render(); });

  const handleEraClick = (e) => {
    const btn = e.target.closest('[data-era]');
    if (!btn) return;
    if (btn.dataset.side === 'a') { state.eraA = btn.dataset.era; state.playerA = ''; }
    else { state.eraB = btn.dataset.era; state.playerB = ''; }
    render();
  };
  els.erasA.addEventListener('click', handleEraClick);
  els.erasB.addEventListener('click', handleEraClick);

  const handleStarClick = (e) => {
    const btn = e.target.closest('[data-star]');
    if (!btn) return;
    if (btn.dataset.side === 'a') state.playerA = btn.dataset.star;
    else state.playerB = btn.dataset.star;
    render();
  };
  els.starsA.addEventListener('click', handleStarClick);
  els.starsB.addEventListener('click', handleStarClick);

  els.btnSwap.addEventListener('click', () => {
    [state.a, state.b] = [state.b, state.a];
    [state.eraA, state.eraB] = [state.eraB, state.eraA];
    [state.playerA, state.playerB] = [state.playerB, state.playerA];
    render();
  });

  els.btnRandom.addEventListener('click', () => {
    const cfg = getSportConfig(state.sport);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const archA = pick(cfg.archetypes);
    let archB = pick(cfg.archetypes);
    if (archB.slug === archA.slug) archB = pick(cfg.archetypes);
    state.a = archA.slug; state.b = archB.slug;
    state.eraA = pick(cfg.eras).id; state.eraB = pick(cfg.eras).id;
    state.playerA = ''; state.playerB = '';
    render();
  });

  els.splitToggle.addEventListener('click', (e) => { const b = e.target.closest('[data-split]'); if (b) { state.split = b.dataset.split; render(); } });
  els.tierToggle.addEventListener('click', (e) => { const b = e.target.closest('[data-tier]'); if (b) { state.tier = b.dataset.tier; render(); } });
  els.tableModeToggle.addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) { state.tableMode = b.dataset.mode; render({ keepCustomScript: true }); } });
  els.tmDirToggle.addEventListener('click', (e) => { const b = e.target.closest('[data-dir]'); if (b) { state.tmDir = b.dataset.dir; render({ keepCustomScript: true }); } });
  els.cardFormatToggle.addEventListener('click', (e) => { const b = e.target.closest('[data-format]'); if (b) { state.cardFormat = b.dataset.format; render({ keepCustomScript: true }); } });
  els.cardThemeToggle.addEventListener('click', (e) => { const b = e.target.closest('[data-theme]'); if (b) { state.cardTheme = b.dataset.theme; render({ keepCustomScript: true }); } });
  els.watermarkCheck.addEventListener('change', (e) => { state.watermark = e.target.checked; render({ keepCustomScript: true }); });
  els.scriptDurToggle.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dur]');
    if (!b) return;
    state.scriptDur = Number(b.dataset.dur);
    state.scriptCustomEdited = false;
    render();
  });
  els.scriptTextarea.addEventListener('input', () => {
    state.scriptCustomEdited = true;
    updateExportButtons();
  });

  const onAxisEvent = (e) => {
    const t = e.target.closest('[data-axis]');
    if (t && t.dataset.axis !== state.activeAxis) {
      state.activeAxis = t.dataset.axis;
      render({ keepCustomScript: true });
    }
  };
  els.radarContainer.addEventListener('mouseover', onAxisEvent);
  els.radarContainer.addEventListener('click', onAxisEvent);

  const downloadCurrentPng = () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return '';
    const suffix = state.cardFormat === 'reel' ? '_9x16' : '_4x5';
    const link = document.createElement('a');
    link.download = `${duel.duel_id}${suffix}.png`;
    link.href = els.igCanvas.toDataURL('image/png');
    link.click();
    return `${duel.duel_id}${suffix}.png`;
  };

  els.btnDownloadBundle.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    const pngName = downloadCurrentPng();
    const scriptName = `${duel.duel_id}_${state.scriptDur}s_script.txt`;
    setTimeout(() => downloadText(els.scriptTextarea.value.trim() + '\n', scriptName), 220);
    showToast(`Downloaded ${pngName} + ${scriptName}`);
  });

  els.btnDownloadPng.addEventListener('click', () => {
    const pngName = downloadCurrentPng();
    if (pngName) showToast(`Downloaded ${pngName}`);
  });

  els.btnPreviewAnim.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel || state.isRecordingVideo) return;
    if (stopAnimPreview) {
      stopAnimPreview();
      stopAnimPreview = null;
      els.attachedAudioPlayer.pause();
      els.attachedAudioPlayer.currentTime = 0;
      els.btnPreviewAnim.textContent = '▶ Preview Motion';
      return;
    }

    let previewSec = 8;
    if (state.attachedAudioBlob && els.attachedAudioPlayer.duration && Number.isFinite(els.attachedAudioPlayer.duration)) {
      previewSec = Math.max(6, els.attachedAudioPlayer.duration + 0.6);
      els.attachedAudioPlayer.currentTime = 0;
      els.attachedAudioPlayer.play().catch(() => {});
    }

    els.btnPreviewAnim.textContent = '⏹ Stop Preview';
    stopAnimPreview = playCardAnimation(els.igCanvas, duel, {
      theme: state.cardTheme,
      format: state.cardFormat,
      watermark: state.watermark,
      plainEnglish: state.plainEnglish,
      scriptText: els.scriptTextarea.value,
      burnCaptions: state.burnCaptions,
      durationSec: previewSec,
      onDone: () => {
        stopAnimPreview = null;
        els.btnPreviewAnim.textContent = '▶ Preview Motion';
      },
    });
  });

  // Export MP4 (or WebM fallback) with Muxed Audio + Kinetic Captions
  els.btnExportVideo.addEventListener('click', async () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel || state.isRecordingVideo) return;
    if (stopAnimPreview) {
      stopAnimPreview();
      stopAnimPreview = null;
      els.btnPreviewAnim.textContent = '▶ Preview Motion';
    }

    const baseSec = state.scriptDur === 30 ? 20 : 15;
    state.isRecordingVideo = true;
    els.btnExportVideo.disabled = true;
    els.btnExportVideo.textContent = 'Rendering & muxing audio…';

    try {
      const result = await recordReelVideo(els.igCanvas, duel, {
        theme: state.cardTheme,
        format: state.cardFormat,
        watermark: state.watermark,
        plainEnglish: state.plainEnglish,
        scriptText: els.scriptTextarea.value,
        burnCaptions: state.burnCaptions,
        audioBlob: state.attachedAudioBlob,
        includeSfx: state.includeSfx,
        durationSec: baseSec,
        onProgress: (elapsed, total) => {
          els.btnExportVideo.textContent = `Recording ${Math.ceil(elapsed)}s / ${Math.round(total)}s…`;
        },
      });
      const suffix = state.cardFormat === 'reel' ? '_9x16' : '_4x5';
      const filename = `${duel.duel_id}${suffix}_${Math.round(result.durationSec)}s.${result.ext}`;
      downloadBlob(result.blob, filename);
      const audioDesc = result.hasVoiceover
        ? 'with Voiceover + SFX'
        : result.hasSfx
          ? 'with Reel SFX Beat'
          : 'silent';
      showToast(`Exported ${filename} (${audioDesc})`);
    } catch (err) {
      showToast(err.message || 'Video export failed in this browser');
    } finally {
      state.isRecordingVideo = false;
      els.btnExportVideo.disabled = false;
      updateExportButtons();
    }
  });

  // FREE In-Browser Neural AI Voice (Ninada 24kHz · MMS q8 · Supertonic 3 · Kokoro-82M — ZERO API KEY!)
  els.btnKokoroGen.addEventListener('click', async () => {
    const voice = els.kokoroVoiceSelect.value;
    const text = els.scriptTextarea.value.trim();
    if (!text) return;

    const localList = getLocalVoicesForLang(state.lang);
    const voiceObj = localList.find((v) => v.id === voice);
    const engineLabel = voiceObj?.engine === 'ninada'
      ? 'Ninada 24kHz AI'
      : voiceObj?.engine === 'mms'
        ? 'MMS Hindi AI'
        : state.lang === 'hi'
          ? 'Supertonic 3 Hindi AI'
          : 'Kokoro AI';

    els.btnKokoroGen.disabled = true;
    els.btnKokoroGen.textContent = 'Working…';
    els.kokoroStatus.textContent = `Initializing Free ${engineLabel}…`;

    try {
      const wavBlob = await generateFreeNeuralVoice({
        voice,
        text,
        lang: state.lang,
        speed: state.lang === 'hi' ? 1.04 : 1.06,
        onStatus: (msg) => {
          els.kokoroStatus.textContent = msg;
        },
      });
      const voiceShort = (voiceObj?.label || voice).split('—')[0].trim();
      attachVoiceoverAudio(wavBlob, `${engineLabel} (${voiceShort})`);
      els.kokoroStatus.textContent = `✓ Free ${engineLabel} (${voiceShort}) ready & synced for MP4 export!`;
      els.attachedAudioPlayer.play().catch(() => {});
      showToast(`Free ${engineLabel} voice ready — click Export MP4 Reel!`);
    } catch (err) {
      els.kokoroStatus.textContent = `${engineLabel} load error: ${err.message || 'try again or use Free Browser Voices / Cloud AI'}`;
      showToast(`${engineLabel} failed to load in this browser context`);
    } finally {
      els.btnKokoroGen.disabled = false;
      els.btnKokoroGen.textContent = '⚡ Generate';
    }
  });

  // Voice Preview + Mic + File Upload
  els.btnVoicePreview.addEventListener('click', toggleVoicePreview);
  els.btnRecordMic.addEventListener('click', toggleMicRecording);

  els.inputAudioFile.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    attachVoiceoverAudio(file, file.name.slice(0, 20));
    showToast(`Attached ${file.name} — video length auto-syncs on MP4 export!`);
    e.target.value = '';
  });

  els.btnDownloadAudio.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!state.attachedAudioBlob || !duel) return;
    const ext = state.attachedAudioBlob.type.includes('wav')
      ? 'wav'
      : state.attachedAudioBlob.type.includes('mpeg')
        ? 'mp3'
        : 'webm';
    downloadBlob(state.attachedAudioBlob, `${duel.duel_id}_voiceover.${ext}`);
  });

  els.btnClearAudio.addEventListener('click', () => {
    clearVoiceoverAudio();
    showToast('Removed voiceover track');
  });

  // Cloud Studio AI Voice (ElevenLabs Flash v2.5 / OpenAI — EN & Hindi)
  const savedProvider = localStorage.getItem('aa_tts_provider');
  const savedKey = localStorage.getItem('aa_tts_key');
  if (savedProvider) els.ttsProvider.value = savedProvider;
  if (savedKey) els.ttsApiKey.value = savedKey;

  const syncProviderUI = () => {
    const isEleven = els.ttsProvider.value === 'elevenlabs';
    els.ttsVoiceElevenSelect.hidden = !isEleven;
    els.ttsVoiceOpenai.hidden = isEleven;
    localStorage.setItem('aa_tts_provider', els.ttsProvider.value);
  };
  syncProviderUI();
  els.ttsProvider.addEventListener('change', syncProviderUI);
  els.ttsApiKey.addEventListener('input', () => {
    localStorage.setItem('aa_tts_key', els.ttsApiKey.value);
  });

  els.btnGenerateAiVoice.addEventListener('click', async () => {
    const provider = els.ttsProvider.value;
    const voice = provider === 'elevenlabs' ? els.ttsVoiceElevenSelect.value : els.ttsVoiceOpenai.value;
    const apiKey = els.ttsApiKey.value.trim();
    const text = els.scriptTextarea.value.trim();
    if (!apiKey) {
      showToast('Paste your ElevenLabs or OpenAI API key first');
      return;
    }

    els.btnGenerateAiVoice.disabled = true;
    els.btnGenerateAiVoice.textContent = 'Generating Cloud MP3…';
    try {
      const mp3Blob = await generateStudioAudio({ provider, apiKey, voice, text, lang: state.lang });
      attachVoiceoverAudio(mp3Blob, `Cloud AI (${provider})`);
      els.attachedAudioPlayer.play().catch(() => {});
      showToast('Cloud Human AI MP3 ready & attached — click Export MP4 Reel!');
    } catch (err) {
      showToast(err.message || 'Cloud AI voice failed');
    } finally {
      els.btnGenerateAiVoice.disabled = false;
      els.btnGenerateAiVoice.textContent = '✨ Generate Cloud MP3 & Attach to MP4';
    }
  });

  els.btnCopyScript.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(els.scriptTextarea.value.trim());
      showToast('Copied voiceover script to clipboard');
    } catch {
      showToast('Select text in the box to copy manually');
    }
  });

  els.btnDownloadTxt.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    const filename = `${duel.duel_id}_${state.scriptDur}s_script.txt`;
    downloadText(els.scriptTextarea.value.trim() + '\n', filename);
    showToast(`Downloaded ${filename}`);
  });

  els.btnDownloadSrt.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    const words = els.scriptTextarea.value.trim().split(/\s+/).filter(Boolean).length;
    const estSec = Math.max(10, Math.round(words / 2.55));
    const srt = generateSrtFromScript(els.scriptTextarea.value, estSec);
    downloadText(srt, `${duel.duel_id}_captions.srt`, 'application/x-subrip;charset=utf-8');
    showToast(`Downloaded timed captions (${duel.duel_id}_captions.srt)`);
  });

  els.btnCopyLink.addEventListener('click', async () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}${duel.local_link}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Copied interactive deep link to clipboard');
    } catch {
      showToast(`Deep link: ${duel.deep_link}`);
    }
  });

  els.btnCopyJson.addEventListener('click', async () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(duel.schemaPayload, null, 2));
      showToast('Copied duel JSON schema to clipboard');
    } catch {
      showToast('Open JSON drawer below to copy manually');
    }
  });
}

populateSportSelects();
populateVoiceSelects();
loadBrowserVoices();
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = loadBrowserVoices;
}
bindEvents();
render();

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (!state.isRecordingVideo && !stopAnimPreview) {
      render({ keepCustomScript: true });
    }
  });
}
