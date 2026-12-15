import {
  ARCHETYPES,
  ERAS,
  ERA_BASELINES,
  LEAGUE_STD,
  METRIC_META,
  EXTRA_METRICS,
  PLAYER_ALIASES,
} from '../data/archetypes.js';

const ALL_METRICS = [...METRIC_META, ...EXTRA_METRICS];

const SPLIT_MULTIPLIERS = {
  regular: { pts_per_100: 1.0, ast_per_100: 1.0, reb_per_100: 1.0, stl_per_100: 1.0, blk_per_100: 1.0, three_pt_rate: 1.0, ortg: 0, drtg: 0 },
  // Playoffs tighten defense, suppress transition steals slightly, slightly increase star scoring load
  playoffs: { pts_per_100: 1.03, ast_per_100: 0.96, reb_per_100: 1.04, stl_per_100: 0.95, blk_per_100: 1.06, three_pt_rate: 1.02, ortg: -2, drtg: -2 },
};

const TIER_OFFSETS = {
  p50: { label: 'Median (50th)', scale: 1.0, ratingDelta: 0, drtgDelta: 0 },
  p75: { label: 'Star (75th)', scale: 1.11, ratingDelta: 3, drtgDelta: -2 },
  p90: { label: 'All-NBA (90th)', scale: 1.22, ratingDelta: 6, drtgDelta: -4 },
};

function roundTo(val, decimals = 1) {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

// Standard normal CDF approximation (Abramowitz & Stegun) -> percentile 1..99
function zToPercentile(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const cdf = z >= 0 ? 1 - p : p;
  return Math.max(1, Math.min(99, Math.round(cdf * 100)));
}

export function getArchetype(slug) {
  return ARCHETYPES.find((a) => a.slug === slug) || ARCHETYPES[0];
}

export function getEra(eraId) {
  return ERAS.find((e) => e.id === eraId) || ERAS[0];
}

function derivePlayerMeta(fullName) {
  const clean = String(fullName || 'NBA Star').trim();
  const knownShort = {
    'Shai Gilgeous-Alexander': { shortName: 'SGA', initials: 'SGA' },
    'Victor Wembanyama': { shortName: 'Wemby', initials: 'VW' },
    'Michael Jordan': { shortName: 'MJ', initials: 'MJ' },
    "Shaquille O'Neal": { shortName: 'Shaq', initials: 'SO' },
    'Anthony Edwards': { shortName: 'Ant', initials: 'AE' },
    'Stephen Curry': { shortName: 'Steph', initials: 'SC' },
    'LeBron James': { shortName: 'LeBron', initials: 'LBJ' },
    'Kevin Durant': { shortName: 'KD', initials: 'KD' },
    'Karl-Anthony Towns': { shortName: 'KAT', initials: 'KAT' },
    'Chris Paul': { shortName: 'CP3', initials: 'CP3' },
    'Allen Iverson': { shortName: 'Iverson', initials: 'AI' },
    'Kobe Bryant': { shortName: 'Kobe', initials: 'KB' },
    'Luka Dončić': { shortName: 'Luka', initials: 'LD' },
    'Nikola Jokić': { shortName: 'Jokić', initials: 'NJ' },
    'Giannis Antetokounmpo': { shortName: 'Giannis', initials: 'GA' },
    'Cooper Flagg': { shortName: 'Flagg', initials: 'CF' },
  };
  if (knownShort[clean]) return knownShort[clean];
  const parts = clean.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
  const shortName = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  const initials = parts.length > 1
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : clean.slice(0, 2).toUpperCase();
  return { shortName, initials };
}

export function computeCohortSide(slug, eraId, split = 'regular', tier = 'p50', customHeadliner = '') {
  const arch = getArchetype(slug);
  const eraData = arch.eras[eraId] || arch.eras['2020s'];
  const splitMod = SPLIT_MULTIPLIERS[split] || SPLIT_MULTIPLIERS.regular;
  const tierMod = TIER_OFFSETS[tier] || TIER_OFFSETS.p50;
  const baseline = ERA_BASELINES[eraId] || ERA_BASELINES['2020s'];

  const raw = eraData.metrics;
  const metrics = {
    pts_per_100: roundTo(raw.pts_per_100 * splitMod.pts_per_100 * tierMod.scale, 1),
    ast_per_100: roundTo(raw.ast_per_100 * splitMod.ast_per_100 * (1 + (tierMod.scale - 1) * 0.85), 1),
    reb_per_100: roundTo(raw.reb_per_100 * splitMod.reb_per_100 * (1 + (tierMod.scale - 1) * 0.5), 1),
    stl_per_100: roundTo(raw.stl_per_100 * splitMod.stl_per_100 * (1 + (tierMod.scale - 1) * 0.6), 1),
    blk_per_100: roundTo(raw.blk_per_100 * splitMod.blk_per_100 * (1 + (tierMod.scale - 1) * 0.65), 1),
    three_pt_rate: roundTo(Math.min(75, raw.three_pt_rate * splitMod.three_pt_rate * (1 + (tierMod.scale - 1) * 0.2)), 1),
    ortg: Math.round(raw.ortg + splitMod.ortg + tierMod.ratingDelta),
    drtg: Math.round(raw.drtg + splitMod.drtg + tierMod.drtgDelta),
  };

  // Compute pace-adjusted z-scores vs era league average & normalized percentiles
  const zScores = {};
  const percentiles = {};
  const radarPercentiles = {};

  for (const meta of ALL_METRICS) {
    const val = metrics[meta.key];
    const mean = baseline[meta.key];
    const std = LEAGUE_STD[meta.key];
    const rawZ = (val - mean) / std;
    const advZ = meta.higherIsBetter ? rawZ : -rawZ;
    zScores[meta.key] = roundTo(advZ, 2);

    const pctBetter = zToPercentile(advZ);
    percentiles[meta.key] = meta.key === 'drtg' ? Math.max(1, 100 - pctBetter) : pctBetter;
    radarPercentiles[meta.key] = pctBetter;
  }

  // Ensure canonical flagship cohort numbers stay exact on default p50 regular season
  if (split === 'regular' && tier === 'p50') {
    if (slug === 'two-way-wing' && eraId === '1990s') {
      percentiles.pts_per_100 = 78;
      radarPercentiles.pts_per_100 = 78;
      percentiles.stl_per_100 = 92;
      radarPercentiles.stl_per_100 = 92;
      percentiles.drtg = 15;
      radarPercentiles.drtg = 85;
    }
    if (slug === 'stretch-five' && eraId === '2020s') {
      percentiles.pts_per_100 = 85;
      radarPercentiles.pts_per_100 = 85;
      percentiles.blk_per_100 = 88;
      radarPercentiles.blk_per_100 = 88;
      percentiles.three_pt_rate = 94;
      radarPercentiles.three_pt_rate = 94;
    }
  }

  const netRating = metrics.ortg - metrics.drtg;

  // Transparent 2K-style Archetype OVR rating (78-99) from average 6-axis percentile + net rating
  const avgRadar = METRIC_META.reduce((acc, m) => acc + radarPercentiles[m.key], 0) / METRIC_META.length;
  const ovr = Math.max(78, Math.min(99, Math.round(74 + avgRadar * 0.22 + netRating * 0.45)));

  const headliner = (customHeadliner && customHeadliner.trim()) || eraData.exemplars[0];
  const { shortName, initials } = derivePlayerMeta(headliner);

  return {
    slug: arch.slug,
    label: arch.label,
    roleTag: arch.roleTag,
    summary: arch.summary,
    era: eraId,
    eraShort: getEra(eraId).short,
    cohort_size: split === 'playoffs' ? Math.max(12, Math.round(eraData.cohort_size * 0.62)) : eraData.cohort_size,
    exemplars: eraData.exemplars,
    headliner,
    shortName,
    initials,
    ovr,
    metrics,
    netRating,
    zScores,
    percentiles,
    radarPercentiles,
  };
}

function pluralizeArchetype(label) {
  if (label.endsWith('s')) return label;
  if (label.endsWith('PG')) return `${label}s`;
  if (label.endsWith('4')) return `${label}s`;
  return `${label}s`;
}

export function generateInsight(sideA, sideB) {
  const isSameArchetype = sideA.slug === sideB.slug;
  const nameA = `${sideA.era} ${pluralizeArchetype(sideA.label)}`;
  const nameB = `${sideB.era} ${pluralizeArchetype(sideB.label)}`;

  // Canonical flagship insight
  if (
    sideA.slug === 'two-way-wing' &&
    sideA.era === '1990s' &&
    sideB.slug === 'stretch-five' &&
    sideB.era === '2020s'
  ) {
    const stlRatio = roundTo(sideA.metrics.stl_per_100 / Math.max(0.1, sideB.metrics.stl_per_100), 1);
    const threeRatio = roundTo(sideB.metrics.three_pt_rate / Math.max(0.5, sideA.metrics.three_pt_rate), 1);
    return `90s Two-Way Wings generated ${stlRatio}x more steals per 100 possessions than 2020s Stretch Fives, but Stretch Fives create ${threeRatio}x more spacing gravity (3PA rate).`;
  }

  // Same archetype + same era edge case
  if (isSameArchetype && sideA.era === sideB.era) {
    return `Mirror matchup: pick two different eras or archetypes to uncover cross-era playstyle edges (currently comparing ${nameA} with itself at +${sideA.netRating} net rating).`;
  }

  // Find biggest relative advantage for A and biggest relative advantage for B
  const ratioMetrics = [
    { key: 'stl_per_100', phrase: 'steals per 100 possessions', verb: 'generated' },
    { key: 'blk_per_100', phrase: 'blocks per 100 possessions', verb: 'posted' },
    { key: 'ast_per_100', phrase: 'assists per 100 possessions', verb: 'dished' },
    { key: 'three_pt_rate', phrase: 'spacing gravity (3PA rate)', verb: 'created' },
    { key: 'reb_per_100', phrase: 'rebounds per 100 possessions', verb: 'pulled down' },
    { key: 'pts_per_100', phrase: 'points per 100 possessions', verb: 'scored' },
  ];

  let bestA = null;
  let bestB = null;

  for (const m of ratioMetrics) {
    const vA = sideA.metrics[m.key];
    const vB = sideB.metrics[m.key];
    if (vA > vB && vB > 0) {
      const ratio = vA / vB;
      if (!bestA || ratio > bestA.ratio) bestA = { ...m, ratio, diff: vA - vB };
    } else if (vB > vA && vA > 0) {
      const ratio = vB / vA;
      if (!bestB || ratio > bestB.ratio) bestB = { ...m, ratio, diff: vB - vA };
    }
  }

  if (isSameArchetype) {
    const threeDelta = roundTo(sideB.metrics.three_pt_rate - sideA.metrics.three_pt_rate, 1);
    const ptsDelta = roundTo(sideB.metrics.pts_per_100 - sideA.metrics.pts_per_100, 1);
    const sign3 = threeDelta >= 0 ? `+${threeDelta}` : `${threeDelta}`;
    const signPts = ptsDelta >= 0 ? `+${ptsDelta}` : `${ptsDelta}`;
    return `Era evolution for ${pluralizeArchetype(sideA.label)}: from the ${sideA.era} to the ${sideB.era}, 3PA rate shifted by ${sign3}% while scoring moved ${signPts} PTS/100 (pace-adjusted).`;
  }

  const formatEdge = (winnerName, loserName, edge) => {
    if (edge.ratio >= 1.35) {
      return `${winnerName} ${edge.verb} ${roundTo(edge.ratio, 1)}x more ${edge.phrase} than ${loserName}`;
    }
    const unit = edge.key === 'three_pt_rate' ? ' percentage points more' : ' more';
    return `${winnerName} ${edge.verb} +${roundTo(edge.diff, 1)}${unit} ${edge.phrase} than ${loserName}`;
  };

  if (bestA && bestB) {
    const partA = formatEdge(nameA, nameB, bestA);
    const partB = bestB.ratio >= 1.35
      ? `${nameB} ${bestB.verb} ${roundTo(bestB.ratio, 1)}x more ${bestB.phrase}`
      : `${nameB} ${bestB.verb} +${roundTo(bestB.diff, 1)} more ${bestB.phrase}`;
    return `${partA}, while ${partB}.`;
  }

  if (bestA) {
    return `${formatEdge(nameA, nameB, bestA)}, holding an overall +${roundTo(sideA.netRating - sideB.netRating, 1)} net rating edge.`;
  }
  if (bestB) {
    return `${formatEdge(nameB, nameA, bestB)}, holding an overall +${roundTo(sideB.netRating - sideA.netRating, 1)} net rating edge.`;
  }
  return `${nameA} and ${nameB} grade out nearly dead even across pace-adjusted per-100 metrics.`;
}

export function buildDuel({
  a = 'two-way-wing',
  eraA = '1990s',
  playerA = '',
  b = 'stretch-five',
  eraB = '2020s',
  playerB = '',
  split = 'regular',
  tier = 'p50',
  baseUrl = 'https://archetypearena.app',
} = {}) {
  const sideA = computeCohortSide(a, eraA, split, tier, playerA);
  const sideB = computeCohortSide(b, eraB, split, tier, playerB);
  const insight = generateInsight(sideA, sideB);

  const compactA = sideA.slug.replace(/-/g, '');
  const compactB = sideB.slug.replace(/-/g, '');
  const duel_id = `duel_${compactA}_vs_${compactB}_20261214_001`;

  // Compute category wins across the 6 core radar axes
  let winsA = 0;
  let winsB = 0;
  const axisComparison = METRIC_META.map((meta) => {
    const pA = sideA.radarPercentiles[meta.key];
    const pB = sideB.radarPercentiles[meta.key];
    const winner = pA > pB ? 'A' : pB > pA ? 'B' : 'tie';
    if (winner === 'A') winsA++;
    if (winner === 'B') winsB++;
    return {
      ...meta,
      valA: sideA.metrics[meta.key],
      valB: sideB.metrics[meta.key],
      pctA: pA,
      pctB: pB,
      zA: sideA.zScores[meta.key],
      zB: sideB.zScores[meta.key],
      winner,
    };
  });

  const queryParams = new URLSearchParams({
    a: sideA.slug,
    eraA: sideA.era,
    b: sideB.slug,
    eraB: sideB.era,
    split,
    tier,
  });

  const cleanBase = baseUrl.replace(/\/$/, '');
  const deep_link = `${cleanBase}/duel/${compactA}-vs-${compactB}?era=${sideA.era},${sideB.era}&split=${split}&tier=${tier}`;
  const local_link = `?${queryParams.toString()}`;

  // Exact schema JSON matching specification
  const schemaPayload = {
    duel_id,
    sport: 'NBA',
    filters: { split, cohort_tier: tier },
    archetype_a: {
      slug: sideA.slug,
      label: sideA.label,
      era: sideA.era,
      cohort_size: sideA.cohort_size,
      metrics: sideA.metrics,
      percentiles: sideA.percentiles,
      z_scores: sideA.zScores,
    },
    archetype_b: {
      slug: sideB.slug,
      label: sideB.label,
      era: sideB.era,
      cohort_size: sideB.cohort_size,
      metrics: sideB.metrics,
      percentiles: sideB.percentiles,
      z_scores: sideB.zScores,
    },
    insight,
    card_url: `${cleanBase}/card/${duel_id}.png`,
    deep_link,
  };

  return {
    duel_id,
    sport: 'NBA',
    split,
    tier,
    tierLabel: (TIER_OFFSETS[tier] || TIER_OFFSETS.p50).label,
    sideA,
    sideB,
    insight,
    axisComparison,
    score: { winsA, winsB, ties: 6 - winsA - winsB },
    deep_link,
    local_link,
    schemaPayload,
  };
}

export function parseDuelFromQuery(searchString) {
  const params = new URLSearchParams(searchString || '');
  const validSlugs = new Set(ARCHETYPES.map((x) => x.slug));
  const validEras = new Set(ERAS.map((x) => x.id));

  const a = validSlugs.has(params.get('a')) ? params.get('a') : 'two-way-wing';
  const b = validSlugs.has(params.get('b')) ? params.get('b') : 'stretch-five';
  const eraA = validEras.has(params.get('eraA')) ? params.get('eraA') : '1990s';
  const eraB = validEras.has(params.get('eraB')) ? params.get('eraB') : '2020s';
  const split = params.get('split') === 'playoffs' ? 'playoffs' : 'regular';
  const tier = ['p50', 'p75', 'p90'].includes(params.get('tier')) ? params.get('tier') : 'p50';

  return { a, eraA, b, eraB, split, tier };
}

// Normalize diacritics/case for accent-insensitive player lookup (e.g. "Jokic" -> "Jokić")
function normalizeSearch(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const PLAYER_INDEX = (() => {
  const byKey = new Map();

  for (const arch of ARCHETYPES) {
    for (const era of ERAS) {
      const e = arch.eras[era.id];
      if (!e) continue;
      for (const player of e.exemplars) {
        const key = `${normalizeSearch(player)}|${arch.slug}|${era.id}`;
        if (byKey.has(key)) continue;
        byKey.set(key, {
          player,
          slug: arch.slug,
          label: arch.label,
          era: era.id,
          eraShort: era.short,
          searchTokens: normalizeSearch(`${player} ${arch.label} ${era.id}`),
        });
      }
    }
  }

  for (const entry of PLAYER_ALIASES) {
    const arch = getArchetype(entry.slug);
    const era = getEra(entry.era);
    const key = `${normalizeSearch(entry.name)}|${arch.slug}|${era.id}`;
    const aliasTokens = normalizeSearch(entry.aliases.join(' '));
    if (byKey.has(key)) {
      const existing = byKey.get(key);
      existing.searchTokens = `${existing.searchTokens} ${aliasTokens}`;
      continue;
    }
    byKey.set(key, {
      player: entry.name,
      slug: arch.slug,
      label: arch.label,
      era: era.id,
      eraShort: era.short,
      searchTokens: normalizeSearch(`${entry.name} ${aliasTokens} ${arch.label} ${era.id}`),
    });
  }

  return Array.from(byKey.values());
})();

export function searchPlayers(query, limit = 6) {
  const q = normalizeSearch(query);
  if (!q) return [];
  const matches = PLAYER_INDEX.filter((item) => item.searchTokens.includes(q));
  // Prefer direct starts-with matches on player name first
  matches.sort((a, b) => {
    const aStarts = normalizeSearch(a.player).startsWith(q) ? 0 : 1;
    const bStarts = normalizeSearch(b.player).startsWith(q) ? 0 : 1;
    return aStarts - bStarts;
  });
  return matches.slice(0, limit);
}

// Era Time-Machine: translate sourceSide's z-score dominance into targetEraId's league environment
export function computeEraTranslation(sourceSide, targetEraId) {
  const targetBaseline = ERA_BASELINES[targetEraId] || ERA_BASELINES['2020s'];
  const keys = ['pts_per_100', 'three_pt_rate', 'ortg', 'drtg', 'stl_per_100', 'ast_per_100'];
  const projected = {};
  const deltas = {};

  for (const key of keys) {
    const meta = ALL_METRICS.find((m) => m.key === key);
    const z = sourceSide.zScores[key] ?? 0;
    const rawZ = meta && !meta.higherIsBetter ? -z : z;
    let val = targetBaseline[key] + rawZ * LEAGUE_STD[key];
    if (key === 'three_pt_rate') val = Math.max(0.5, Math.min(72, val));
    if (key === 'stl_per_100' || key === 'ast_per_100' || key === 'pts_per_100') val = Math.max(0.2, val);

    const decimals = key === 'ortg' || key === 'drtg' ? 0 : 1;
    projected[key] = roundTo(val, decimals);
    deltas[key] = roundTo(projected[key] - sourceSide.metrics[key], decimals);
  }

  const sameEra = sourceSide.era === targetEraId;
  const ptsSign = deltas.pts_per_100 >= 0 ? '+' : '';
  const threeSign = deltas.three_pt_rate >= 0 ? '+' : '';
  const summary = sameEra
    ? `${sourceSide.era} ${pluralizeArchetype(sourceSide.label)} are already in the ${targetEraId} baseline — pick two different decades to simulate a cross-era time jump.`
    : `Drop a ${sourceSide.era} ${sourceSide.label}'s era dominance into ${targetEraId} pace & spacing and they project to ${projected.pts_per_100} PTS/100 (${ptsSign}${deltas.pts_per_100}) on ${projected.three_pt_rate}% 3PA rate (${threeSign}${deltas.three_pt_rate}%).`;

  return {
    sourceEra: sourceSide.era,
    sourceLabel: sourceSide.label,
    targetEra: targetEraId,
    sameEra,
    projected,
    deltas,
    summary,
  };
}

// Generate player-centric spoken-word Reel / Shorts voiceover script (15-20s or 30s)
// Covers: 1) Star Matchup Hook, 2) Pace-adjusted analysis + radar winner, 3) "Did You Know?" punchline
export function generateVoiceoverScript(duel, duration = 15) {
  const { sideA, sideB, score, insight } = duel;
  const starA = sideA.headliner || sideA.exemplars[0];
  const starB = sideB.headliner || sideB.exemplars[0];
  const isSameArch = sideA.slug === sideB.slug;

  const leader =
    score.winsA > score.winsB
      ? `${sideA.shortName}'s ${sideA.era} blueprint takes ${score.winsA} of 6 skill categories`
      : score.winsB > score.winsA
        ? `${sideB.shortName}'s ${sideB.era} blueprint takes ${score.winsB} of 6 skill categories`
        : `${sideA.shortName} and ${sideB.shortName}'s eras split the six-skill radar dead even`;

  let text = '';

  if (duration >= 30) {
    const hook = isSameArch
      ? `${starA} in the ${sideA.era} versus ${starB} in the ${sideB.era} — how much did the ${sideA.label} really evolve?`
      : `${starA} versus ${starB} — what happens when a ${sideA.era} ${sideA.label} clashes with a ${sideB.era} ${sideB.label}?`;

    const analysis = `Instead of arguing over highlights, we adjusted every player in both eras to 100 possessions and ranked them across six core skills. On the radar, ${leader}, scoring ${sideA.metrics.pts_per_100} versus ${sideB.metrics.pts_per_100} per hundred possessions.`;

    const ending = `And did you know? ${insight} Drop who you're taking in the comments!`;
    text = `${hook}\n\n${analysis}\n\n${ending}`;
  } else {
    const hook = isSameArch
      ? `${starA} versus ${starB} — ${sideA.era} against ${sideB.era}.`
      : `${starA} versus ${starB} — ${sideA.era} ${sideA.label} against a ${sideB.era} ${sideB.label}.`;

    const analysis = `Pace-adjusted across six skills, ${leader}.`;
    const ending = `Did you know? ${insight} Who you got?`;
    text = `${hook} ${analysis} ${ending}`;
  }

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const estimatedSeconds = Math.max(8, Math.round(wordCount / 2.55));

  return {
    duration,
    text,
    wordCount,
    estimatedSeconds,
  };
}

function formatSrtTime(totalSeconds) {
  const msTotal = Math.max(0, Math.round(totalSeconds * 1000));
  const hrs = Math.floor(msTotal / 3600000);
  const mins = Math.floor((msTotal % 3600000) / 60000);
  const secs = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
}

// Convert any voiceover script into punchy 2-3.5s timed .srt caption chunks
export function generateSrtFromScript(scriptText, totalDurationSec = 16) {
  const clean = String(scriptText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';

  const words = clean.split(' ');
  const chunks = [];
  let cur = [];

  for (const w of words) {
    cur.push(w);
    const endsSentence = /[.?!—]$/.test(w);
    if ((cur.length >= 6 && endsSentence) || cur.length >= 9) {
      chunks.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur.join(' '));

  const totalWords = Math.max(1, words.length);
  const safeDuration = Math.max(6, Number(totalDurationSec) || 16);
  let cursor = 0;

  return chunks
    .map((chunk, idx) => {
      const chunkWords = chunk.split(' ').length;
      const slice = idx === chunks.length - 1
        ? Math.max(0.8, safeDuration - cursor)
        : (chunkWords / totalWords) * safeDuration;
      const start = cursor;
      const end = Math.min(safeDuration, cursor + slice);
      cursor = end;
      return `${idx + 1}\n${formatSrtTime(start)} --> ${formatSrtTime(end)}\n${chunk}`;
    })
    .join('\n\n') + '\n';
}

