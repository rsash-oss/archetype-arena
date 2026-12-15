import { ARCHETYPES, ERAS, PRESET_DUELS } from './data/archetypes.js';
import {
  buildDuel,
  parseDuelFromQuery,
  searchPlayers,
  computeEraTranslation,
  generateVoiceoverScript,
  generateSrtFromScript,
} from './engine/duelEngine.js';
import { renderRadarSvg } from './render/radarSvg.js';
import {
  renderInstagramCard,
  playCardAnimation,
  recordReelVideo,
} from './render/cardCanvas.js';

const state = {
  ...parseDuelFromQuery(window.location.search),
  activeAxis: 'stl_per_100',
  tableMode: 'raw', // 'raw' | 'percentile' | 'zscore'
  cardTheme: 'editorial', // 'editorial' | 'broadcast'
  cardFormat: 'post', // 'post' (1080x1350) | 'reel' (1080x1920)
  watermark: true,
  plainEnglish: false,
  tmDir: 'a-to-b', // 'a-to-b' | 'b-to-a'
  scriptDur: 15, // 15 | 30
  scriptCustomEdited: false,
  isRecording: false,
  isSpeaking: false,
};

let stopAnimPreview = null;

const $ = (id) => document.getElementById(id);
const els = {
  plainEnglishCheck: $('plain-english-check'),
  presetStrip: $('preset-strip'),
  playerSearch: $('player-search'),
  playerSearchResults: $('player-search-results'),
  selectA: $('select-a'),
  selectB: $('select-b'),
  erasA: $('eras-a'),
  erasB: $('eras-b'),
  cohortA: $('cohort-a'),
  cohortB: $('cohort-b'),
  exemplarsA: $('exemplars-a'),
  exemplarsB: $('exemplars-b'),
  btnSwap: $('btn-swap'),
  btnRandom: $('btn-random'),
  splitToggle: $('split-toggle'),
  tierToggle: $('tier-toggle'),
  tableModeToggle: $('table-mode-toggle'),
  radarHeading: $('radar-heading'),
  tableHeading: $('table-heading'),
  radarContainer: $('radar-container'),
  axisInspector: $('axis-inspector'),
  duelScoreLabel: $('duel-score-label'),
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
  igCanvas: $('ig-card-canvas'),
  btnDownloadBundle: $('btn-download-bundle'),
  btnDownloadPng: $('btn-download-png'),
  btnPreviewAnim: $('btn-preview-anim'),
  btnExportVideo: $('btn-export-video'),
  btnCopyLink: $('btn-copy-link'),
  btnCopyJson: $('btn-copy-json'),
  toastStatus: $('toast-status'),
  scriptDurToggle: $('script-dur-toggle'),
  scriptMeta: $('script-meta'),
  scriptTextarea: $('script-textarea'),
  btnVoicePreview: $('btn-voice-preview'),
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
  }, 3200);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadText(content, filename, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

function populateSelects() {
  const optionsHtml = ARCHETYPES.map(
    (arch) => `<option value="${arch.slug}">${arch.label} (${arch.roleTag})</option>`
  ).join('');
  els.selectA.innerHTML = optionsHtml;
  els.selectB.innerHTML = optionsHtml;
}

function renderPresets() {
  els.presetStrip.innerHTML =
    `<span class="preset-label">Quick Duels</span>` +
    PRESET_DUELS.map((p) => {
      const active =
        state.a === p.a &&
        state.eraA === p.eraA &&
        state.b === p.b &&
        state.eraB === p.eraB &&
        state.split === p.split &&
        state.tier === p.tier;
      return `<button type="button" class="preset-chip ${active ? 'is-active' : ''}" data-preset="${p.id}">${p.label}</button>`;
    }).join('');
}

function renderEraButtons(container, activeEra, side) {
  container.innerHTML = ERAS.map((era) => {
    const activeClass = era.id === activeEra ? (side === 'a' ? 'is-active-a' : 'is-active-b') : '';
    return `<button type="button" class="era-btn ${activeClass}" data-era="${era.id}" data-side="${side}">${era.short}</button>`;
  }).join('');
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
    const nextUrl = `${window.location.pathname}${duel.local_link}`;
    window.history.replaceState(null, '', nextUrl);
  }
}

function updateScriptMeta() {
  const text = els.scriptTextarea.value.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const estSec = Math.max(5, Math.round(words / 2.55));
  els.scriptMeta.textContent = `${words} words · ~${estSec}s spoken`;
  els.btnDownloadBundle.textContent = `Download PNG + ${state.scriptDur}s Script`;
  els.btnExportVideo.textContent = state.isRecording
    ? els.btnExportVideo.textContent
    : `● Export ${state.scriptDur === 30 ? '20s' : '15s'} Reel Video (.webm)`;
}

function renderTimeMachine(duel) {
  const sourceSide = state.tmDir === 'a-to-b' ? duel.sideA : duel.sideB;
  const targetEra = state.tmDir === 'a-to-b' ? duel.sideB.era : duel.sideA.era;
  const tm = computeEraTranslation(sourceSide, targetEra);

  els.tmSummary.textContent = tm.summary;
  const tiles = [
    { key: 'pts_per_100', label: state.plainEnglish ? 'Scoring' : 'PTS/100', suffix: '' },
    { key: 'three_pt_rate', label: state.plainEnglish ? '3-Pt Rate' : '3PA%', suffix: '%' },
    { key: 'ortg', label: state.plainEnglish ? 'Offense' : 'ORtg', suffix: '' },
    { key: 'drtg', label: state.plainEnglish ? 'Defense ↓' : 'DRtg', suffix: '' },
  ];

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
  }

  const duel = buildDuel({
    a: state.a,
    eraA: state.eraA,
    b: state.b,
    eraB: state.eraB,
    split: state.split,
    tier: state.tier,
  });

  syncUrl(duel);
  renderPresets();

  // Sync selects & era chips
  els.selectA.value = state.a;
  els.selectB.value = state.b;
  renderEraButtons(els.erasA, state.eraA, 'a');
  renderEraButtons(els.erasB, state.eraB, 'b');

  els.cohortA.textContent = state.plainEnglish
    ? `${duel.sideA.cohort_size} players averaged`
    : `Cohort n=${duel.sideA.cohort_size}`;
  els.cohortB.textContent = state.plainEnglish
    ? `${duel.sideB.cohort_size} players averaged`
    : `Cohort n=${duel.sideB.cohort_size}`;
  els.exemplarsA.textContent = `e.g., ${duel.sideA.exemplars.join(', ')}`;
  els.exemplarsB.textContent = `e.g., ${duel.sideB.exemplars.join(', ')}`;

  // Plain-English headings & table mode labels
  els.radarHeading.textContent = state.plainEnglish
    ? '6-Skill Comparison Radar (Outward = Stronger)'
    : 'Era-Adjusted Radar Profile';
  els.tableHeading.textContent = state.plainEnglish
    ? 'Skill-by-Skill Breakdown (Adjusted for Game Speed)'
    : 'Pace-Adjusted Breakdown';

  const modeLabels = state.plainEnglish
    ? { raw: 'Per 100 Turns', percentile: 'Era Rank', zscore: 'vs Era Avg' }
    : { raw: 'Per-100', percentile: 'Percentile', zscore: 'Z-Score' };
  els.tableModeToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.textContent = modeLabels[btn.dataset.mode];
    btn.classList.toggle('is-active', btn.dataset.mode === state.tableMode);
  });

  // Sync segmented controls
  els.splitToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.split === state.split);
  });
  els.tierToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tier === state.tier);
  });
  els.tmDirToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.dir === state.tmDir);
  });
  els.cardFormatToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.format === state.cardFormat);
  });
  els.cardThemeToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.theme === state.cardTheme);
  });
  els.scriptDurToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.dur) === state.scriptDur);
  });

  // Radar Chart
  els.radarContainer.innerHTML = renderRadarSvg(duel, {
    activeAxisKey: state.activeAxis,
    plainEnglish: state.plainEnglish,
  });
  els.duelScoreLabel.textContent = `6-Axis Edge: ${duel.score.winsA} – ${duel.score.winsB}`;

  // Active axis inspector
  const activeAxisObj =
    duel.axisComparison.find((x) => x.key === state.activeAxis) || duel.axisComparison[0];
  const axTitle = state.plainEnglish
    ? `${activeAxisObj.plainShort} — ${activeAxisObj.plainDesc}`
    : `${activeAxisObj.label} (${activeAxisObj.short})`;
  els.axisInspector.innerHTML = `
    <span class="inspector-metric">${axTitle}</span>
    <span class="inspector-vals">
      <span class="val-a">${duel.sideA.eraShort}: ${activeAxisObj.valA}${activeAxisObj.unit === '%' ? '%' : ''} (${activeAxisObj.pctA}th, ${activeAxisObj.zA >= 0 ? '+' : ''}${activeAxisObj.zA}σ)</span>
      <span class="val-b">${duel.sideB.eraShort}: ${activeAxisObj.valB}${activeAxisObj.unit === '%' ? '%' : ''} (${activeAxisObj.pctB}th, ${activeAxisObj.zB >= 0 ? '+' : ''}${activeAxisObj.zB}σ)</span>
    </span>
  `;

  // Insight
  els.insightText.textContent = duel.insight;

  // Table headers & rows
  els.colHeadA.textContent = `${duel.sideA.eraShort} ${duel.sideA.label.split(' ')[0]}`;
  els.colHeadB.textContent = `${duel.sideB.eraShort} ${duel.sideB.label.split(' ')[0]}`;

  const extraRows = [
    {
      key: 'ortg',
      label: 'Off. Rating',
      short: 'ORtg',
      plainShort: 'Offense',
      plainLabel: 'Team Off. Impact',
      plainDesc: 'Points scored per 100 turns when involved (higher = better)',
      unit: '',
      valA: duel.sideA.metrics.ortg,
      valB: duel.sideB.metrics.ortg,
      pctA: duel.sideA.radarPercentiles.ortg,
      pctB: duel.sideB.radarPercentiles.ortg,
      zA: duel.sideA.zScores.ortg,
      zB: duel.sideB.zScores.ortg,
    },
    {
      key: 'reb_per_100',
      label: 'Rebounding',
      short: 'REB/100',
      plainShort: 'Rebounds',
      plainLabel: 'Missed Shots Grabbed',
      plainDesc: 'Missed shots grabbed off the rim per 100 turns',
      unit: '',
      valA: duel.sideA.metrics.reb_per_100,
      valB: duel.sideB.metrics.reb_per_100,
      pctA: duel.sideA.radarPercentiles.reb_per_100,
      pctB: duel.sideB.radarPercentiles.reb_per_100,
      zA: duel.sideA.zScores.reb_per_100,
      zB: duel.sideB.zScores.reb_per_100,
    },
  ];

  const allRows = [...duel.axisComparison, ...extraRows];
  els.metricTableBody.innerHTML = allRows
    .map((row) => {
      const mainLbl = state.plainEnglish ? (row.plainShort || row.short) : row.short;
      const subLbl = state.plainEnglish ? (row.plainLabel || row.label) : row.label;
      const tip = row.plainDesc || row.desc || '';
      return `
      <tr data-axis="${row.key}" title="${tip}">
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

  // Era Time-Machine
  renderTimeMachine(duel);

  // Card Export Header & Canvas Ratio
  const isReel = state.cardFormat === 'reel';
  els.exportHeading.textContent = isReel
    ? 'Reels / Shorts Card (1080×1920)'
    : 'Instagram Card (1080×1350)';
  els.exportRatioBadge.textContent = isReel ? '9:16 SAFE' : '4:5 PNG';
  els.igCanvas.classList.toggle('is-reel', isReel);

  renderInstagramCard(els.igCanvas, duel, {
    theme: state.cardTheme,
    format: state.cardFormat,
    watermark: state.watermark,
    plainEnglish: state.plainEnglish,
    progress: 1,
  });

  // Voiceover Script (auto-regenerate unless user only toggled visual display)
  if (!keepCustomScript || !state.scriptCustomEdited) {
    const vo = generateVoiceoverScript(duel, state.scriptDur);
    els.scriptTextarea.value = vo.text;
    state.scriptCustomEdited = false;
  }
  updateScriptMeta();

  // JSON Schema
  els.schemaPre.textContent = JSON.stringify(duel.schemaPayload, null, 2);

  window.__CURRENT_DUEL__ = duel;
}

function renderPlayerSearchDropdown(query) {
  const results = searchPlayers(query, 6);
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
          <button type="button" class="mini-assign-btn is-a" data-assign="a" data-slug="${r.slug}" data-era="${r.era}">Set A</button>
          <button type="button" class="mini-assign-btn is-b" data-assign="b" data-slug="${r.slug}" data-era="${r.era}">Set B</button>
        </div>
      </div>
    `
    )
    .join('');
}

function toggleVoicePreview() {
  if (!('speechSynthesis' in window)) {
    showToast('Browser Speech API unavailable — download .txt for your AI voice tool');
    return;
  }

  if (state.isSpeaking) {
    window.speechSynthesis.cancel();
    state.isSpeaking = false;
    els.btnVoicePreview.textContent = '🔊 Voice Preview';
    return;
  }

  const text = els.scriptTextarea.value.trim();
  if (!text) return;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1.05;
  utter.onend = () => {
    state.isSpeaking = false;
    els.btnVoicePreview.textContent = '🔊 Voice Preview';
  };
  utter.onerror = () => {
    state.isSpeaking = false;
    els.btnVoicePreview.textContent = '🔊 Voice Preview';
  };

  state.isSpeaking = true;
  els.btnVoicePreview.textContent = '⏹ Stop Voice';
  window.speechSynthesis.speak(utter);
}

function bindEvents() {
  els.plainEnglishCheck.addEventListener('change', (e) => {
    state.plainEnglish = e.target.checked;
    render({ keepCustomScript: true });
  });

  // Player Search
  els.playerSearch.addEventListener('input', (e) => {
    renderPlayerSearchDropdown(e.target.value);
  });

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
    } else {
      state.b = btn.dataset.slug;
      state.eraB = btn.dataset.era;
    }
    els.playerSearch.value = '';
    els.playerSearchResults.hidden = true;
    render();
    showToast(`Loaded ${btn.dataset.era} archetype onto Side ${btn.dataset.assign.toUpperCase()}`);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.player-search-wrap')) {
      els.playerSearchResults.hidden = true;
    }
  });

  els.presetStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    const preset = PRESET_DUELS.find((p) => p.id === btn.dataset.preset);
    if (!preset) return;
    state.a = preset.a;
    state.eraA = preset.eraA;
    state.b = preset.b;
    state.eraB = preset.eraB;
    state.split = preset.split;
    state.tier = preset.tier;
    render();
  });

  els.selectA.addEventListener('change', (e) => {
    state.a = e.target.value;
    render();
  });

  els.selectB.addEventListener('change', (e) => {
    state.b = e.target.value;
    render();
  });

  const handleEraClick = (e) => {
    const btn = e.target.closest('[data-era]');
    if (!btn) return;
    if (btn.dataset.side === 'a') state.eraA = btn.dataset.era;
    else state.eraB = btn.dataset.era;
    render();
  };
  els.erasA.addEventListener('click', handleEraClick);
  els.erasB.addEventListener('click', handleEraClick);

  els.btnSwap.addEventListener('click', () => {
    [state.a, state.b] = [state.b, state.a];
    [state.eraA, state.eraB] = [state.eraB, state.eraA];
    render();
  });

  els.btnRandom.addEventListener('click', () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const archA = pick(ARCHETYPES);
    let archB = pick(ARCHETYPES);
    if (archB.slug === archA.slug) archB = pick(ARCHETYPES);
    state.a = archA.slug;
    state.b = archB.slug;
    state.eraA = pick(ERAS).id;
    state.eraB = pick(ERAS).id;
    render();
  });

  els.splitToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-split]');
    if (!btn) return;
    state.split = btn.dataset.split;
    render();
  });

  els.tierToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tier]');
    if (!btn) return;
    state.tier = btn.dataset.tier;
    render();
  });

  els.tableModeToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    state.tableMode = btn.dataset.mode;
    render({ keepCustomScript: true });
  });

  els.tmDirToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dir]');
    if (!btn) return;
    state.tmDir = btn.dataset.dir;
    render({ keepCustomScript: true });
  });

  els.cardFormatToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-format]');
    if (!btn) return;
    state.cardFormat = btn.dataset.format;
    render({ keepCustomScript: true });
  });

  els.cardThemeToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme]');
    if (!btn) return;
    state.cardTheme = btn.dataset.theme;
    render({ keepCustomScript: true });
  });

  els.watermarkCheck.addEventListener('change', (e) => {
    state.watermark = e.target.checked;
    render({ keepCustomScript: true });
  });

  els.scriptDurToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dur]');
    if (!btn) return;
    state.scriptDur = Number(btn.dataset.dur);
    state.scriptCustomEdited = false;
    render();
  });

  els.scriptTextarea.addEventListener('input', () => {
    state.scriptCustomEdited = true;
    updateScriptMeta();
  });

  // Radar axis inspection
  const onAxisEvent = (e) => {
    const trigger = e.target.closest('[data-axis]');
    if (!trigger) return;
    const key = trigger.dataset.axis;
    if (key !== state.activeAxis) {
      state.activeAxis = key;
      render({ keepCustomScript: true });
    }
  };
  els.radarContainer.addEventListener('mouseover', onAxisEvent);
  els.radarContainer.addEventListener('click', onAxisEvent);

  const downloadCurrentPng = () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    const suffix = state.cardFormat === 'reel' ? '_9x16' : '_4x5';
    const link = document.createElement('a');
    link.download = `${duel.duel_id}${suffix}.png`;
    link.href = els.igCanvas.toDataURL('image/png');
    link.click();
    return `${duel.duel_id}${suffix}.png`;
  };

  // Download PNG + Script bundle
  els.btnDownloadBundle.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    const pngName = downloadCurrentPng();
    const scriptName = `${duel.duel_id}_${state.scriptDur}s_script.txt`;
    setTimeout(() => {
      downloadText(els.scriptTextarea.value.trim() + '\n', scriptName);
    }, 220);
    showToast(`Downloaded ${pngName} + ${scriptName}`);
  });

  // PNG only
  els.btnDownloadPng.addEventListener('click', () => {
    const pngName = downloadCurrentPng();
    if (pngName) showToast(`Downloaded ${pngName}`);
  });

  // Preview 6s motion choreography on canvas
  els.btnPreviewAnim.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel || state.isRecording) return;
    if (stopAnimPreview) {
      stopAnimPreview();
      stopAnimPreview = null;
      els.btnPreviewAnim.textContent = '▶ Preview Motion';
      return;
    }
    els.btnPreviewAnim.textContent = '⏹ Stop Preview';
    stopAnimPreview = playCardAnimation(els.igCanvas, duel, {
      theme: state.cardTheme,
      format: state.cardFormat,
      watermark: state.watermark,
      plainEnglish: state.plainEnglish,
      durationSec: 6,
      onDone: () => {
        stopAnimPreview = null;
        els.btnPreviewAnim.textContent = '▶ Preview Motion';
      },
    });
  });

  // Export 15s / 20s Animated Reel Video (.webm)
  els.btnExportVideo.addEventListener('click', async () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel || state.isRecording) return;
    if (stopAnimPreview) {
      stopAnimPreview();
      stopAnimPreview = null;
    }
    const videoSec = state.scriptDur === 30 ? 20 : 15;
    state.isRecording = true;
    els.btnExportVideo.disabled = true;
    els.btnExportVideo.textContent = `Recording 0s / ${videoSec}s…`;

    try {
      const result = await recordReelVideo(els.igCanvas, duel, {
        theme: state.cardTheme,
        format: state.cardFormat,
        watermark: state.watermark,
        plainEnglish: state.plainEnglish,
        durationSec: videoSec,
        onProgress: (elapsed, total) => {
          els.btnExportVideo.textContent = `Recording ${Math.ceil(elapsed)}s / ${total}s…`;
        },
      });
      const suffix = state.cardFormat === 'reel' ? '_reel_9x16' : '_post_4x5';
      const filename = `${duel.duel_id}${suffix}_${videoSec}s.${result.ext}`;
      downloadBlob(result.blob, filename);
      showToast(`Exported ${filename} — drop your audio track on top!`);
    } catch (err) {
      showToast(err.message || 'Video export unsupported in this browser');
    } finally {
      state.isRecording = false;
      els.btnExportVideo.disabled = false;
      updateScriptMeta();
    }
  });

  // Voiceover Script buttons
  els.btnVoicePreview.addEventListener('click', toggleVoicePreview);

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
    const filename = `${duel.duel_id}_captions.srt`;
    downloadText(srt, filename, 'application/x-subrip;charset=utf-8');
    showToast(`Downloaded timed captions (${filename})`);
  });

  // Copy Deep Link & JSON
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

populateSelects();
bindEvents();
render();

// Re-render canvas once Google Fonts load so text measurements match final glyph widths
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (!state.isRecording && !stopAnimPreview) {
      render({ keepCustomScript: true });
    }
  });
}
