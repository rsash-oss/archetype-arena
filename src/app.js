import { ARCHETYPES, ERAS, PRESET_DUELS } from './data/archetypes.js';
import { buildDuel, parseDuelFromQuery } from './engine/duelEngine.js';
import { renderRadarSvg } from './render/radarSvg.js';
import { renderInstagramCard } from './render/cardCanvas.js';

const state = {
  ...parseDuelFromQuery(window.location.search),
  activeAxis: 'stl_per_100',
  tableMode: 'raw', // 'raw' | 'percentile' | 'zscore'
  cardTheme: 'editorial', // 'editorial' | 'broadcast'
  watermark: true,
};

const els = {
  presetStrip: document.getElementById('preset-strip'),
  selectA: document.getElementById('select-a'),
  selectB: document.getElementById('select-b'),
  erasA: document.getElementById('eras-a'),
  erasB: document.getElementById('eras-b'),
  cohortA: document.getElementById('cohort-a'),
  cohortB: document.getElementById('cohort-b'),
  exemplarsA: document.getElementById('exemplars-a'),
  exemplarsB: document.getElementById('exemplars-b'),
  btnSwap: document.getElementById('btn-swap'),
  btnRandom: document.getElementById('btn-random'),
  splitToggle: document.getElementById('split-toggle'),
  tierToggle: document.getElementById('tier-toggle'),
  tableModeToggle: document.getElementById('table-mode-toggle'),
  radarContainer: document.getElementById('radar-container'),
  axisInspector: document.getElementById('axis-inspector'),
  duelScoreLabel: document.getElementById('duel-score-label'),
  insightText: document.getElementById('insight-text'),
  metricTableBody: document.getElementById('metric-table-body'),
  colHeadA: document.getElementById('col-head-a'),
  colHeadB: document.getElementById('col-head-b'),
  igCanvas: document.getElementById('ig-card-canvas'),
  cardThemeToggle: document.getElementById('card-theme-toggle'),
  watermarkCheck: document.getElementById('watermark-check'),
  btnDownloadPng: document.getElementById('btn-download-png'),
  btnCopyLink: document.getElementById('btn-copy-link'),
  btnCopyJson: document.getElementById('btn-copy-json'),
  toastStatus: document.getElementById('toast-status'),
  schemaPre: document.getElementById('schema-pre'),
};

let toastTimer = null;
function showToast(msg) {
  els.toastStatus.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toastStatus.textContent = '';
  }, 2600);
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

function render() {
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

  els.cohortA.textContent = `Cohort n=${duel.sideA.cohort_size}`;
  els.cohortB.textContent = `Cohort n=${duel.sideB.cohort_size}`;
  els.exemplarsA.textContent = `e.g., ${duel.sideA.exemplars.join(', ')}`;
  els.exemplarsB.textContent = `e.g., ${duel.sideB.exemplars.join(', ')}`;

  // Sync segmented controls
  els.splitToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.split === state.split);
  });
  els.tierToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tier === state.tier);
  });
  els.tableModeToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.mode === state.tableMode);
  });
  els.cardThemeToggle.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.theme === state.cardTheme);
  });

  // Radar Chart
  els.radarContainer.innerHTML = renderRadarSvg(duel, {
    activeAxisKey: state.activeAxis,
  });
  els.duelScoreLabel.textContent = `6-Axis Edge: ${duel.score.winsA} – ${duel.score.winsB}`;

  // Active axis inspector
  const activeAxisObj =
    duel.axisComparison.find((x) => x.key === state.activeAxis) || duel.axisComparison[0];
  els.axisInspector.innerHTML = `
    <span class="inspector-metric">${activeAxisObj.label} (${activeAxisObj.short})</span>
    <span class="inspector-vals">
      <span class="val-a">${duel.sideA.eraShort}: ${activeAxisObj.valA}${activeAxisObj.unit === '%' ? '%' : ''} (${activeAxisObj.pctA}th, ${activeAxisObj.zA >= 0 ? '+' : ''}${activeAxisObj.zA}σ)</span>
      <span class="val-b">${duel.sideB.eraShort}: ${activeAxisObj.valB}${activeAxisObj.unit === '%' ? '%' : ''} (${activeAxisObj.pctB}th, ${activeAxisObj.zB >= 0 ? '+' : ''}${activeAxisObj.zB}σ)</span>
    </span>
  `;

  // Insight
  els.insightText.textContent = duel.insight;

  // Table headers & rows (6 radar axes + ORtg & REB/100)
  els.colHeadA.textContent = `${duel.sideA.eraShort} ${duel.sideA.label.split(' ')[0]}`;
  els.colHeadB.textContent = `${duel.sideB.eraShort} ${duel.sideB.label.split(' ')[0]}`;

  const extraRows = [
    {
      key: 'ortg',
      label: 'Off. Rating',
      short: 'ORtg',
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
    .map(
      (row) => `
      <tr data-axis="${row.key}">
        <td><strong>${row.short}</strong> <span style="color:var(--muted);font-size:0.76rem">${row.label}</span></td>
        <td class="num-col val-a">${formatMetricCell(row, 'A', state.tableMode)}</td>
        <td class="bar-cell">
          <div class="dual-bar" title="Era-adjusted percentile: ${row.pctA}th vs ${row.pctB}th">
            <div class="bar-track"><div class="bar-fill-a" style="width:${row.pctA}%"></div></div>
            <div class="bar-track"><div class="bar-fill-b" style="width:${row.pctB}%"></div></div>
          </div>
        </td>
        <td class="num-col val-b">${formatMetricCell(row, 'B', state.tableMode)}</td>
      </tr>
    `
    )
    .join('');

  // Render 1080x1350 Instagram Portrait Canvas
  renderInstagramCard(els.igCanvas, duel, {
    theme: state.cardTheme,
    watermark: state.watermark,
  });

  // Render JSON payload
  els.schemaPre.textContent = JSON.stringify(duel.schemaPayload, null, 2);

  // Store latest duel for export actions
  window.__CURRENT_DUEL__ = duel;
}

function bindEvents() {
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
    render();
  });

  els.cardThemeToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme]');
    if (!btn) return;
    state.cardTheme = btn.dataset.theme;
    render();
  });

  els.watermarkCheck.addEventListener('change', (e) => {
    state.watermark = e.target.checked;
    render();
  });

  // Radar axis inspection on hover or click
  els.radarContainer.addEventListener('mouseover', (e) => {
    const trigger = e.target.closest('[data-axis]');
    if (!trigger) return;
    const key = trigger.dataset.axis;
    if (key !== state.activeAxis) {
      state.activeAxis = key;
      render();
    }
  });
  els.radarContainer.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-axis]');
    if (!trigger) return;
    state.activeAxis = trigger.dataset.axis;
    render();
  });

  // Download 1080x1350 PNG
  els.btnDownloadPng.addEventListener('click', () => {
    const duel = window.__CURRENT_DUEL__;
    if (!duel) return;
    const link = document.createElement('a');
    link.download = `${duel.duel_id}.png`;
    link.href = els.igCanvas.toDataURL('image/png');
    link.click();
    showToast(`Downloaded ${duel.duel_id}.png (1080×1350)`);
  });

  // Copy Deep Link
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

  // Copy Schema JSON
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
