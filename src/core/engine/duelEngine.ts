import type {
  AxisComparisonRow,
  ComputedSide,
  CricketDiscipline,
  CricketModeId,
  DuelResult,
  EraId,
  LangId,
  PlayerRecord,
  SplitId,
  SportId,
  TierId,
} from '@core/types';
import { getSportConfig } from '@core/sports/registry';
import { CRICKET_ALL_METRICS, CRICKET_MODE_CONFIGS } from '@core/sports/cricketData';
import { getScriptTemplate, PLAYER_CUSTOM_SCRIPTS } from '@config/scriptTemplates';
import { getCuratedPlayerFact } from '@config/playerFacts';

const NBA_SPLIT_MODS: Record<SplitId, Record<string, number>> = {
  regular: { pts_per_100: 1.0, ast_per_100: 1.0, reb_per_100: 1.0, stl_per_100: 1.0, blk_per_100: 1.0, three_pt_rate: 1.0, ortg: 0, drtg: 0 },
  playoffs: { pts_per_100: 1.03, ast_per_100: 0.96, reb_per_100: 1.04, stl_per_100: 0.95, blk_per_100: 1.06, three_pt_rate: 1.02, ortg: -1, drtg: -2 },
};

const CRICKET_SPLIT_MODS: Record<SplitId, Record<string, number>> = {
  regular: {
    sr_per_100: 1.0, bat_avg: 1.0, boundary_pct: 1.0, control_pct: 1.0, spin_sr: 1.0, death_bat_sr: 1.0,
    wkts_per_100: 1.0, econ_rate: 0, dot_pct: 1.0, bowl_sr: 1.0, false_shot_pct: 1.0, death_econ: 0,
    keep_dismissals: 1.0, stumping_speed: 0, clean_glove_pct: 0,
    pp_battle: 0, mid_battle: 0, death_index: 0, clutch_index: 0, discipline_ctrl: 0, impact_rating: 0,
  },
  playoffs: {
    sr_per_100: 0.96, bat_avg: 0.96, boundary_pct: 0.95, control_pct: 1.02, spin_sr: 0.96, death_bat_sr: 0.98,
    wkts_per_100: 1.06, econ_rate: -0.25, dot_pct: 1.05, bowl_sr: 0.95, false_shot_pct: 1.05, death_econ: -0.28,
    keep_dismissals: 1.04, stumping_speed: 1, clean_glove_pct: 0.4,
    pp_battle: 2, mid_battle: 2, death_index: 3, clutch_index: 3, discipline_ctrl: 2, impact_rating: 2,
  },
};

const TIER_OFFSETS: Record<TierId, { scale: number; ratingDelta: number; drtgDelta: number; econDelta: number }> = {
  p50: { scale: 1.0, ratingDelta: 0, drtgDelta: 0, econDelta: 0 },
  p75: { scale: 1.07, ratingDelta: 2, drtgDelta: -2, econDelta: -0.28 },
  p90: { scale: 1.14, ratingDelta: 4, drtgDelta: -3, econDelta: -0.52 },
};

const HI_ERA_LABELS: Record<EraId, string> = {
  '1970s': '70 के दशक',
  '1980s': '80 के दशक',
  '1990s': '90 के दशक',
  '2000s': '2000 के दशक',
  '2010s': '2010 के दशक',
  '2020s': '2020 के दशक',
};

function roundTo(val: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

function zToPercentile(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const cdf = z >= 0 ? 1 - p : p;
  return Math.max(1, Math.min(99, Math.round(cdf * 100)));
}

export function toHindiEra(eraId: EraId): string {
  return HI_ERA_LABELS[eraId] || eraId;
}

export function getPlayerById(playerId: string, sportId: SportId): PlayerRecord {
  const cfg = getSportConfig(sportId);
  return cfg.players.find((p) => p.id === playerId) || cfg.players[0];
}

export function filterPlayers(
  sportId: SportId,
  opts: { archetypeSlug?: string; era?: EraId | 'all' } = {}
): PlayerRecord[] {
  const cfg = getSportConfig(sportId);
  return cfg.players.filter((p) => {
    if (opts.archetypeSlug && opts.archetypeSlug !== 'all' && p.archetypeSlug !== opts.archetypeSlug) return false;
    if (opts.era && opts.era !== 'all' && p.era !== opts.era) return false;
    return true;
  });
}

function normalizeSearch(str: string): string {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function searchPlayers(query: string, sportId: SportId, limit = 8): PlayerRecord[] {
  const q = normalizeSearch(query);
  if (!q) return [];
  const cfg = getSportConfig(sportId);
  const matches = cfg.players.filter((p) => {
    const arch = cfg.archetypes.find((a) => a.slug === p.archetypeSlug);
    const hay = normalizeSearch(
      `${p.name} ${p.shortName} ${p.hiName || ''} ${(p.aliases || []).join(' ')} ${p.countryOrTeam} ${p.roleLabel} ${arch?.label || ''} ${p.era}`
    );
    return hay.includes(q);
  });
  matches.sort((a, b) => {
    const aStarts = normalizeSearch(a.name).startsWith(q) || normalizeSearch(a.shortName).startsWith(q) ? 0 : 1;
    const bStarts = normalizeSearch(b.name).startsWith(q) || normalizeSearch(b.shortName).startsWith(q) ? 0 : 1;
    return aStarts - bStarts;
  });
  return matches.slice(0, limit);
}

/**
 * Resolves the fair 6-skill Cricket comparison mode for any two Cricket players:
 *  - Keeper vs Keeper -> 'keeping' (3 Batting + 3 Wicketkeeping skills)
 *  - All-Rounder vs All-Rounder -> 'allround' (3 Batting + 3 Bowling skills)
 *  - Batter/Keeper/All-Rounder vs Batter (or Keeper vs All-Rounder) -> 'batting' (6 Pure Batting skills)
 *  - Bowler vs Bowler or All-Rounder vs Bowler -> 'bowling' (6 Pure Bowling skills)
 *  - Batter/Keeper vs Bowler -> 'clash' (6 Universal Phase & Impact Battle skills)
 */
export function resolveCricketComparisonMode(
  sideA: Pick<PlayerRecord | ComputedSide, 'discipline'>,
  sideB: Pick<PlayerRecord | ComputedSide, 'discipline'>
): CricketModeId {
  const dA: CricketDiscipline = sideA.discipline || 'batter';
  const dB: CricketDiscipline = sideB.discipline || 'batter';

  if (dA === 'keeper' && dB === 'keeper') return 'keeping';
  if (dA === 'allrounder' && dB === 'allrounder') return 'allround';

  const isBatGroup = (d: CricketDiscipline) => d === 'batter' || d === 'keeper' || d === 'allrounder';
  const isBowlGroup = (d: CricketDiscipline) => d === 'bowler' || d === 'allrounder';

  if (isBatGroup(dA) && isBatGroup(dB)) return 'batting';
  if (isBowlGroup(dA) && isBowlGroup(dB)) return 'bowling';
  return 'clash';
}

export function computePlayerSide(
  playerId: string,
  sportId: SportId,
  split: SplitId = 'regular',
  tier: TierId = 'p50'
): ComputedSide {
  const cfg = getSportConfig(sportId);
  const player = getPlayerById(playerId, cfg.id);
  const arch = cfg.archetypes.find((a) => a.slug === player.archetypeSlug) || cfg.archetypes[0];
  const eraMeta = cfg.eras.find((e) => e.id === player.era) || cfg.eras[0];
  const baseline = cfg.eraBaselines[player.era] || cfg.eraBaselines['2020s'];
  const tierMod = TIER_OFFSETS[tier] || TIER_OFFSETS.p50;
  const raw = player.metrics;

  const metrics: Record<string, number> = {};
  if (cfg.id === 'cricket') {
    const sm = CRICKET_SPLIT_MODS[split] || CRICKET_SPLIT_MODS.regular;
    const tb = tierMod.scale - 1;
    metrics.sr_per_100 = roundTo(raw.sr_per_100 * sm.sr_per_100 * (1 + tb * 0.5), 1);
    metrics.bat_avg = roundTo(raw.bat_avg * sm.bat_avg * (1 + tb * 0.5), 1);
    metrics.boundary_pct = roundTo(Math.min(48, raw.boundary_pct * sm.boundary_pct * (1 + tb * 0.55)), 1);
    metrics.control_pct = roundTo(Math.min(98, raw.control_pct * sm.control_pct * (1 + tb * 0.14)), 1);
    metrics.spin_sr = roundTo(raw.spin_sr * sm.spin_sr * (1 + tb * 0.48), 1);
    metrics.death_bat_sr = roundTo(raw.death_bat_sr * sm.death_bat_sr * (1 + tb * 0.48), 1);

    metrics.wkts_per_100 = roundTo(raw.wkts_per_100 * sm.wkts_per_100 * (1 + tb * 0.55), 1);
    metrics.econ_rate = roundTo(Math.max(3.1, raw.econ_rate + sm.econ_rate + tierMod.econDelta), 2);
    metrics.dot_pct = roundTo(Math.min(76, raw.dot_pct * sm.dot_pct * (1 + tb * 0.2)), 1);
    metrics.bowl_sr = roundTo(Math.max(11.5, raw.bowl_sr * sm.bowl_sr * (1 - tb * 0.45)), 1);
    metrics.false_shot_pct = roundTo(Math.min(46, raw.false_shot_pct * sm.false_shot_pct * (1 + tb * 0.35)), 1);
    metrics.death_econ = roundTo(Math.max(3.8, raw.death_econ + sm.death_econ + tierMod.econDelta * 1.1), 2);

    metrics.keep_dismissals = roundTo(Math.min(24, raw.keep_dismissals * sm.keep_dismissals * (1 + tb * 0.35)), 1);
    metrics.stumping_speed = Math.min(99, Math.round(raw.stumping_speed + sm.stumping_speed + tierMod.ratingDelta));
    metrics.clean_glove_pct = roundTo(Math.min(99.5, raw.clean_glove_pct + sm.clean_glove_pct + tb * 6), 1);

    metrics.pp_battle = Math.min(99, Math.round(raw.pp_battle + sm.pp_battle + tierMod.ratingDelta));
    metrics.mid_battle = Math.min(99, Math.round(raw.mid_battle + sm.mid_battle + tierMod.ratingDelta));
    metrics.death_index = Math.min(99, Math.round(raw.death_index + sm.death_index + tierMod.ratingDelta));
    metrics.clutch_index = Math.min(99, Math.round(raw.clutch_index + sm.clutch_index + tierMod.ratingDelta));
    metrics.discipline_ctrl = Math.min(99, Math.round(raw.discipline_ctrl + sm.discipline_ctrl + tierMod.ratingDelta));
    metrics.impact_rating = Math.min(99, Math.round(raw.impact_rating + sm.impact_rating + tierMod.ratingDelta));
  } else {
    const sm = NBA_SPLIT_MODS[split] || NBA_SPLIT_MODS.regular;
    const tb = tierMod.scale - 1;
    metrics.pts_per_100 = roundTo(raw.pts_per_100 * sm.pts_per_100 * tierMod.scale, 1);
    metrics.ast_per_100 = roundTo(raw.ast_per_100 * sm.ast_per_100 * (1 + tb * 0.8), 1);
    metrics.reb_per_100 = roundTo(raw.reb_per_100 * sm.reb_per_100 * (1 + tb * 0.45), 1);
    metrics.stl_per_100 = roundTo(raw.stl_per_100 * sm.stl_per_100 * (1 + tb * 0.55), 1);
    metrics.blk_per_100 = roundTo(raw.blk_per_100 * sm.blk_per_100 * (1 + tb * 0.55), 1);
    metrics.three_pt_rate = roundTo(Math.min(75, raw.three_pt_rate * sm.three_pt_rate * (1 + tb * 0.15)), 1);
    metrics.ortg = Math.round(raw.ortg + sm.ortg + tierMod.ratingDelta);
    metrics.drtg = Math.round(raw.drtg + sm.drtg + tierMod.drtgDelta);
  }

  const zScores: Record<string, number> = {};
  const percentiles: Record<string, number> = {};
  const radarPercentiles: Record<string, number> = {};

  for (const meta of Object.values(cfg.allMetrics)) {
    const val = metrics[meta.key];
    const mean = baseline[meta.key];
    const std = cfg.leagueStd[meta.key];
    const rawZ = (val - mean) / std;
    const advZ = meta.higherIsBetter ? rawZ : -rawZ;
    zScores[meta.key] = roundTo(advZ, 2);

    const pctBetter = zToPercentile(advZ);
    percentiles[meta.key] = meta.higherIsBetter ? pctBetter : Math.max(1, 100 - pctBetter);
    radarPercentiles[meta.key] = pctBetter;
  }

  const netRating = cfg.id === 'cricket'
    ? roundTo(metrics.impact_rating - 75, 0)
    : metrics.ortg - metrics.drtg;

  let ovrKeys = cfg.defaultAxisKeys;
  if (cfg.id === 'cricket') {
    const discMode: CricketModeId = player.discipline === 'bowler'
      ? 'bowling'
      : player.discipline === 'keeper'
        ? 'keeping'
        : player.discipline === 'allrounder'
          ? 'allround'
          : 'batting';
    ovrKeys = CRICKET_MODE_CONFIGS[discMode].axisKeys;
  }
  const avgRadar = ovrKeys.reduce((acc, k) => acc + (radarPercentiles[k] ?? 50), 0) / ovrKeys.length;
  const ovr = cfg.id === 'cricket'
    ? Math.max(80, Math.min(99, Math.round(70 + avgRadar * 0.15 + (metrics.impact_rating - 70) * 0.55)))
    : Math.max(80, Math.min(99, Math.round(74 + avgRadar * 0.21 + netRating * 0.42)));

  const sameArchPeers = cfg.players
    .filter((p) => p.archetypeSlug === player.archetypeSlug && p.id !== player.id)
    .map((p) => p.name);

  return {
    sport: cfg.id,
    playerId: player.id,
    isCohortAverage: false,
    slug: arch.slug,
    label: arch.label,
    hiLabel: arch.hiLabel,
    roleTag: arch.roleTag,
    discipline: player.discipline || null,
    countryOrTeam: player.countryOrTeam,
    tagline: player.tagline,
    era: player.era,
    eraShort: eraMeta.short,
    cohort_size: sameArchPeers.length + 1,
    peers: sameArchPeers.slice(0, 3),
    headliner: player.name,
    hiName: player.hiName || player.name,
    shortName: player.shortName,
    initials: player.initials,
    ovr,
    metrics,
    netRating,
    zScores,
    percentiles,
    radarPercentiles,
  };
}

interface InsightMetricDef {
  key: string;
  phrase: string;
  verb?: string;
  lowerIsBetter?: boolean;
}

const HI_CRICKET_MODE_METRICS: Record<CricketModeId, InsightMetricDef[]> = {
  batting: [
    { key: 'sr_per_100', phrase: 'स्ट्राइक रेट (प्रति 100 बॉल रन)' },
    { key: 'bat_avg', phrase: 'बैटिंग औसत' },
    { key: 'boundary_pct', phrase: 'बाउंड्री रेट (चौके और छक्के)' },
    { key: 'death_bat_sr', phrase: 'डेथ-ओवर स्ट्राइक रेट' },
    { key: 'spin_sr', phrase: 'स्पिन के खिलाफ स्ट्राइक रेट' },
    { key: 'control_pct', phrase: 'शॉट कंट्रोल कंसिस्टेंसी' },
  ],
  bowling: [
    { key: 'wkts_per_100', phrase: 'विकेट प्रति 100 बॉल' },
    { key: 'econ_rate', phrase: 'किफ़ायती इकोनॉमी रेट', lowerIsBetter: true },
    { key: 'dot_pct', phrase: 'डॉट-बॉल प्रेशर' },
    { key: 'bowl_sr', phrase: 'तेज़ बॉलिंग स्ट्राइक रेट', lowerIsBetter: true },
    { key: 'false_shot_pct', phrase: 'फ़ॉल्स-शॉट डिसेप्शन' },
    { key: 'death_econ', phrase: 'डेथ-ओवर इकोनॉमी कंट्रोल', lowerIsBetter: true },
  ],
  keeping: [
    { key: 'stumping_speed', phrase: 'स्टंपिंग रिफ्लेक्स स्पीड' },
    { key: 'clean_glove_pct', phrase: 'क्लीन ग्लववर्क एक्यूरेसी' },
    { key: 'keep_dismissals', phrase: 'विकेटकीपिंग डिस्मिसल प्रति 10 मैच' },
    { key: 'bat_avg', phrase: 'बैटिंग औसत' },
    { key: 'sr_per_100', phrase: 'बैटिंग स्ट्राइक रेट' },
    { key: 'boundary_pct', phrase: 'बाउंड्री पावर' },
  ],
  allround: [
    { key: 'wkts_per_100', phrase: 'विकेट प्रति 100 बॉल' },
    { key: 'boundary_pct', phrase: 'बाउंड्री रेट (चौके और छक्के)' },
    { key: 'sr_per_100', phrase: 'स्ट्राइक रेट (प्रति 100 बॉल रन)' },
    { key: 'dot_pct', phrase: 'डॉट-बॉल प्रेशर' },
    { key: 'econ_rate', phrase: 'किफ़ायती इकोनॉमी रेट', lowerIsBetter: true },
    { key: 'control_pct', phrase: 'शॉट कंट्रोल कंसिस्टेंसी' },
  ],
  clash: [
    { key: 'pp_battle', phrase: 'पॉवरप्ले दबदबा' },
    { key: 'mid_battle', phrase: 'मिडिल-ओवर कंट्रोल' },
    { key: 'death_index', phrase: 'डेथ-ओवर क्लच स्कोर' },
    { key: 'clutch_index', phrase: 'बिग-गेम प्रेशर रेटिंग' },
    { key: 'discipline_ctrl', phrase: 'टेक्निकल स्किल प्रिसिज़न' },
    { key: 'impact_rating', phrase: 'ओवरऑल मैच इम्पैक्ट' },
  ],
};

const EN_CRICKET_MODE_METRICS: Record<CricketModeId, InsightMetricDef[]> = {
  batting: [
    { key: 'boundary_pct', phrase: 'boundary rate (4s & 6s)', verb: 'blasted' },
    { key: 'sr_per_100', phrase: 'strike rate (runs per 100 balls)', verb: 'scored at' },
    { key: 'bat_avg', phrase: 'batting average', verb: 'averaged' },
    { key: 'death_bat_sr', phrase: 'death-overs strike rate', verb: 'finished at' },
    { key: 'spin_sr', phrase: 'strike rate vs spin', verb: 'attacked spin at' },
    { key: 'control_pct', phrase: 'shot control consistency', verb: 'held' },
  ],
  bowling: [
    { key: 'wkts_per_100', phrase: 'wickets per 100 balls', verb: 'struck for' },
    { key: 'econ_rate', phrase: 'tighter economy rate (RPO)', verb: 'conceded', lowerIsBetter: true },
    { key: 'dot_pct', phrase: 'dot-ball squeeze pressure', verb: 'built' },
    { key: 'bowl_sr', phrase: 'faster bowling strike rate (balls/wkt)', verb: 'struck at', lowerIsBetter: true },
    { key: 'false_shot_pct', phrase: 'false-shot deception rate', verb: 'forced' },
    { key: 'death_econ', phrase: 'tighter death-overs economy', verb: 'locked down', lowerIsBetter: true },
  ],
  keeping: [
    { key: 'stumping_speed', phrase: 'stumping reflex rating', verb: 'posted' },
    { key: 'clean_glove_pct', phrase: 'clean glovework accuracy', verb: 'held' },
    { key: 'keep_dismissals', phrase: 'dismissals per 10 matches', verb: 'effected' },
    { key: 'bat_avg', phrase: 'batting average', verb: 'averaged' },
    { key: 'sr_per_100', phrase: 'batting strike rate', verb: 'scored at' },
    { key: 'boundary_pct', phrase: 'boundary rate', verb: 'blasted' },
  ],
  allround: [
    { key: 'wkts_per_100', phrase: 'wickets per 100 balls', verb: 'struck for' },
    { key: 'boundary_pct', phrase: 'boundary rate (4s & 6s)', verb: 'blasted' },
    { key: 'sr_per_100', phrase: 'strike rate (runs per 100 balls)', verb: 'scored at' },
    { key: 'dot_pct', phrase: 'dot-ball squeeze pressure', verb: 'built' },
    { key: 'econ_rate', phrase: 'tighter economy rate', verb: 'held', lowerIsBetter: true },
    { key: 'control_pct', phrase: 'shot control consistency', verb: 'held' },
  ],
  clash: [
    { key: 'pp_battle', phrase: 'Powerplay dominance rating', verb: 'posted' },
    { key: 'mid_battle', phrase: 'middle-overs command', verb: 'held' },
    { key: 'death_index', phrase: 'death-overs clutch rating', verb: 'owned' },
    { key: 'clutch_index', phrase: 'big-game ICC pressure rating', verb: 'brought' },
    { key: 'discipline_ctrl', phrase: 'craft precision rating', verb: 'executed' },
    { key: 'impact_rating', phrase: 'match impact rating', verb: 'delivered' },
  ],
};

const EN_NBA_METRICS: InsightMetricDef[] = [
  { key: 'stl_per_100', phrase: 'steals per 100 possessions', verb: 'generated' },
  { key: 'blk_per_100', phrase: 'blocks per 100 possessions', verb: 'posted' },
  { key: 'ast_per_100', phrase: 'assists per 100 possessions', verb: 'dished' },
  { key: 'three_pt_rate', phrase: 'spacing gravity (3PA rate)', verb: 'created' },
  { key: 'reb_per_100', phrase: 'rebounds per 100 possessions', verb: 'pulled down' },
  { key: 'pts_per_100', phrase: 'points per 100 possessions', verb: 'scored' },
  { key: 'drtg', phrase: 'better defensive rating', verb: 'anchored', lowerIsBetter: true },
];

const HI_NBA_METRICS: InsightMetricDef[] = [
  { key: 'stl_per_100', phrase: 'स्टील्स प्रति 100 पोज़ेशन' },
  { key: 'blk_per_100', phrase: 'ब्लॉक्स प्रति 100 पोज़ेशन' },
  { key: 'ast_per_100', phrase: 'असिस्ट्स प्रति 100 पोज़ेशन' },
  { key: 'three_pt_rate', phrase: 'थ्री-पॉइंट अटेम्प्ट रेट' },
  { key: 'reb_per_100', phrase: 'रिबाउंड्स प्रति 100 पोज़ेशन' },
  { key: 'pts_per_100', phrase: 'पॉइंट्स प्रति 100 पोज़ेशन' },
  { key: 'drtg', phrase: 'बेहतर डिफेंसिव रेटिंग', lowerIsBetter: true },
];

interface EdgePick extends InsightMetricDef {
  ratio: number;
  diff: number;
  score: number;
  winVal: number;
  loseVal: number;
}

function pickModeEdges(sideA: ComputedSide, sideB: ComputedSide, metricList: InsightMetricDef[]): { bestA: EdgePick | null; bestB: EdgePick | null } {
  let bestA: EdgePick | null = null;
  let bestB: EdgePick | null = null;
  for (const m of metricList) {
    const vA = sideA.metrics[m.key];
    const vB = sideB.metrics[m.key];
    if (vA == null || vB == null || vA === vB) continue;

    const aWins = m.lowerIsBetter ? vA < vB : vA > vB;
    const diff = Math.abs(vA - vB);
    const ratio = m.lowerIsBetter
      ? (aWins ? vB / Math.max(0.1, vA) : vA / Math.max(0.1, vB))
      : (aWins ? vA / Math.max(0.1, vB) : vB / Math.max(0.1, vA));
    const pctGap = Math.abs((sideA.radarPercentiles[m.key] ?? 50) - (sideB.radarPercentiles[m.key] ?? 50)) / 100;
    const score = ratio >= 1.2 ? ratio : 1 + pctGap;

    if (aWins) {
      if (!bestA || score > bestA.score) bestA = { ...m, ratio, diff, score, winVal: vA, loseVal: vB };
    } else if (!bestB || score > bestB.score) {
      bestB = { ...m, ratio, diff, score, winVal: vB, loseVal: vA };
    }
  }
  return { bestA, bestB };
}

export function generateInsight(
  sideA: ComputedSide,
  sideB: ComputedSide,
  sportId: SportId,
  lang: LangId = 'en',
  modeId: CricketModeId | null = null
): string {
  const isMirror = sideA.playerId === sideB.playerId;

  if (lang === 'hi') {
    const nameA = `${sideA.hiName} (${toHindiEra(sideA.era)})`;
    const nameB = `${sideB.hiName} (${toHindiEra(sideB.era)})`;
    if (isMirror) {
      return `यह एक ही खिलाड़ी (${sideA.hiName}) की तुलना है — दो अलग खिलाड़ियों को चुनें और उनके असली आंकड़ों की टक्कर देखें!`;
    }
    const list = sportId === 'cricket'
      ? HI_CRICKET_MODE_METRICS[modeId || resolveCricketComparisonMode(sideA, sideB)]
      : HI_NBA_METRICS;
    const { bestA, bestB } = pickModeEdges(sideA, sideB, list);

    const fmtHi = (w: string, l: string, e: EdgePick) => {
      if (e.lowerIsBetter) {
        return `${w} ने ${l} से ${roundTo(e.diff, e.key.includes('econ') ? 2 : 1)} बेहतर ${e.phrase} (${e.winVal} बनाम ${e.loseVal}) दर्ज किया`;
      }
      if (e.ratio >= 1.35) {
        return `${w} ने ${l} से ${roundTo(e.ratio, 1)} गुना ज्यादा ${e.phrase} (${e.winVal} बनाम ${e.loseVal}) निकाला`;
      }
      return `${w} ने ${l} से +${roundTo(e.diff, 1)} ज्यादा ${e.phrase} (${e.winVal} बनाम ${e.loseVal}) दर्ज किया`;
    };

    if (bestA && bestB) {
      const rhs = bestB.lowerIsBetter
        ? `${nameB} ने ${roundTo(bestB.diff, bestB.key.includes('econ') ? 2 : 1)} बेहतर ${bestB.phrase} (${bestB.winVal} बनाम ${bestB.loseVal}) दिखाया`
        : bestB.ratio >= 1.35
          ? `${nameB} ने ${roundTo(bestB.ratio, 1)} गुना ज्यादा ${bestB.phrase} (${bestB.winVal} बनाम ${bestB.loseVal}) हासिल किया`
          : `${nameB} ने +${roundTo(bestB.diff, 1)} ज्यादा ${bestB.phrase} (${bestB.winVal} बनाम ${bestB.loseVal}) बनाया`;
      return `${fmtHi(nameA, nameB, bestA)}, जबकि ${rhs}।`;
    }
    if (bestA) return `${fmtHi(nameA, nameB, bestA)}।`;
    if (bestB) return `${fmtHi(nameB, nameA, bestB)}।`;
    return `${nameA} और ${nameB} सभी पैमानों पर कांटे की टक्कर दे रहे हैं।`;
  }

  const nameA = `${sideA.headliner} (${sideA.eraShort})`;
  const nameB = `${sideB.headliner} (${sideB.eraShort})`;
  if (isMirror) {
    return `Mirror matchup: pick two different players to compare their individual stat profiles head-to-head.`;
  }

  const list = sportId === 'cricket'
    ? EN_CRICKET_MODE_METRICS[modeId || resolveCricketComparisonMode(sideA, sideB)]
    : EN_NBA_METRICS;
  const { bestA, bestB } = pickModeEdges(sideA, sideB, list);

  const fmtEn = (w: string, l: string, e: EdgePick) => {
    const verb = e.verb || 'posted';
    if (e.lowerIsBetter) {
      return `${w} ${verb} a ${roundTo(e.diff, e.key.includes('econ') ? 2 : 1)} better ${e.phrase} (${e.winVal} vs ${e.loseVal}) than ${l}`;
    }
    if (e.ratio >= 1.35) {
      return `${w} ${verb} ${roundTo(e.ratio, 1)}x higher ${e.phrase} (${e.winVal} vs ${e.loseVal}) than ${l}`;
    }
    return `${w} ${verb} +${roundTo(e.diff, 1)} higher ${e.phrase} (${e.winVal} vs ${e.loseVal}) than ${l}`;
  };

  if (bestA && bestB) {
    const verbB = bestB.verb || 'posted';
    const rhs = bestB.lowerIsBetter
      ? `${nameB} ${verbB} a ${roundTo(bestB.diff, bestB.key.includes('econ') ? 2 : 1)} better ${bestB.phrase} (${bestB.winVal} vs ${bestB.loseVal})`
      : bestB.ratio >= 1.35
        ? `${nameB} ${verbB} ${roundTo(bestB.ratio, 1)}x higher ${bestB.phrase} (${bestB.winVal} vs ${bestB.loseVal})`
        : `${nameB} ${verbB} +${roundTo(bestB.diff, 1)} higher ${bestB.phrase} (${bestB.winVal} vs ${bestB.loseVal})`;
    return `${fmtEn(nameA, nameB, bestA)}, while ${rhs}.`;
  }
  if (bestA) return `${fmtEn(nameA, nameB, bestA)}.`;
  if (bestB) return `${fmtEn(nameB, nameA, bestB)}.`;
  return `${nameA} and ${nameB} grade out nearly dead even across era-adjusted metrics.`;
}

export interface BuildDuelParams {
  sport?: SportId;
  lang?: LangId;
  playerA?: string;
  playerB?: string;
  split?: SplitId;
  tier?: TierId;
  baseUrl?: string;
}

export function buildDuel({
  sport = 'cricket',
  lang = 'en',
  playerA,
  playerB,
  split = 'regular',
  tier = 'p50',
  baseUrl = 'https://rsash-oss.github.io/archetype-arena',
}: BuildDuelParams = {}): DuelResult {
  const cfg = getSportConfig(sport);
  const resolvedLang: LangId = lang === 'hi' ? 'hi' : 'en';
  const idA = playerA || cfg.defaultPlayerA;
  const idB = playerB || cfg.defaultPlayerB;

  const sideA = computePlayerSide(idA, cfg.id, split, tier);
  const sideB = computePlayerSide(idB, cfg.id, split, tier);

  let axisKeys = cfg.defaultAxisKeys;
  let extraKeys = cfg.defaultExtraKeys;
  let cardTileKeys = cfg.defaultCardTiles;
  let tmKeys = cfg.defaultTmKeys;
  let comparisonMode: DuelResult['comparisonMode'] = null;

  if (cfg.id === 'cricket') {
    const modeId = resolveCricketComparisonMode(sideA, sideB);
    const modeCfg = CRICKET_MODE_CONFIGS[modeId] || CRICKET_MODE_CONFIGS.allround;
    axisKeys = modeCfg.axisKeys;
    extraKeys = modeCfg.extraKeys;
    cardTileKeys = modeCfg.cardTileKeys;
    tmKeys = modeCfg.tmKeys;
    comparisonMode = {
      id: modeCfg.id,
      badge: resolvedLang === 'hi' ? modeCfg.badgeHi : modeCfg.badgeEn,
      badgeEn: modeCfg.badgeEn,
      badgeHi: modeCfg.badgeHi,
      cardTag: modeCfg.cardTag,
    };
  }

  const insight = generateInsight(sideA, sideB, cfg.id, resolvedLang, comparisonMode?.id || null);

  let winsA = 0;
  let winsB = 0;
  const axisComparison: AxisComparisonRow[] = axisKeys.map((key) => {
    const meta = cfg.allMetrics[key];
    const pA = sideA.radarPercentiles[key];
    const pB = sideB.radarPercentiles[key];
    const winner: 'A' | 'B' | 'tie' = pA > pB ? 'A' : pB > pA ? 'B' : 'tie';
    if (winner === 'A') winsA++;
    if (winner === 'B') winsB++;
    return {
      ...meta,
      valA: sideA.metrics[key],
      valB: sideB.metrics[key],
      pctA: pA,
      pctB: pB,
      zA: sideA.zScores[key],
      zB: sideB.zScores[key],
      winner,
    };
  });

  const extraComparison: AxisComparisonRow[] = extraKeys.map((key) => {
    const meta = cfg.allMetrics[key];
    return {
      ...meta,
      valA: sideA.metrics[key],
      valB: sideB.metrics[key],
      pctA: sideA.radarPercentiles[key],
      pctB: sideB.radarPercentiles[key],
      zA: sideA.zScores[key],
      zB: sideB.zScores[key],
    };
  });

  const compactA = sideA.playerId.replace(/[^a-z0-9]/gi, '');
  const compactB = sideB.playerId.replace(/[^a-z0-9]/gi, '');
  const duel_id = `duel_${compactA}_vs_${compactB}`;

  const queryParams = new URLSearchParams({
    sport: cfg.id,
    lang: resolvedLang,
    pA: sideA.playerId,
    pB: sideB.playerId,
    split,
    tier,
  });

  const cleanBase = baseUrl.replace(/\/$/, '');
  const local_link = `?${queryParams.toString()}`;
  const deep_link = `${cleanBase}/${local_link}`;

  const schemaPayload = {
    duel_id,
    sport: cfg.label,
    lang: resolvedLang,
    ...(comparisonMode ? { comparison_mode: comparisonMode.id } : {}),
    filters: { split, tier },
    player_a: {
      id: sideA.playerId,
      name: sideA.headliner,
      team: sideA.countryOrTeam,
      archetype: sideA.label,
      era: sideA.era,
      ovr: sideA.ovr,
      metrics: sideA.metrics,
      percentiles: sideA.percentiles,
      z_scores: sideA.zScores,
    },
    player_b: {
      id: sideB.playerId,
      name: sideB.headliner,
      team: sideB.countryOrTeam,
      archetype: sideB.label,
      era: sideB.era,
      ovr: sideB.ovr,
      metrics: sideB.metrics,
      percentiles: sideB.percentiles,
      z_scores: sideB.zScores,
    },
    insight,
    deep_link,
  };

  return {
    duel_id,
    sport: cfg.label,
    sportId: cfg.id,
    lang: resolvedLang,
    sportConfig: cfg,
    comparisonMode,
    cardTileKeys,
    tmKeys,
    split,
    tier,
    tierLabel: cfg.tierLabels[tier] || cfg.tierLabels.p50,
    sideA,
    sideB,
    insight,
    axisComparison,
    extraComparison,
    score: { winsA, winsB, ties: 6 - winsA - winsB },
    deep_link,
    local_link,
    schemaPayload,
  };
}

export function parseDuelFromQuery(
  searchString: string,
  defaultSport: SportId = 'cricket'
): { sport: SportId; lang: LangId; playerA: string; playerB: string; split: SplitId; tier: TierId } {
  const params = new URLSearchParams(searchString || '');
  const rawSport = (params.get('sport') || '').toLowerCase();
  const sport: SportId = rawSport === 'nba' || rawSport === 'cricket' ? rawSport : defaultSport;
  const cfg = getSportConfig(sport);
  const validIds = new Set(cfg.players.map((p) => p.id));

  const rawLang = (params.get('lang') || '').toLowerCase();
  const lang: LangId = rawLang === 'hi' || rawLang === 'en' ? rawLang : (sport === 'cricket' ? 'hi' : 'en');
  const pA = params.get('pA') || '';
  const pB = params.get('pB') || '';
  const playerA = validIds.has(pA) ? pA : cfg.defaultPlayerA;
  const playerB = validIds.has(pB) ? pB : cfg.defaultPlayerB;
  const split: SplitId = params.get('split') === 'playoffs' ? 'playoffs' : 'regular';
  const rawTier = params.get('tier') || '';
  const tier: TierId = rawTier === 'p75' || rawTier === 'p90' ? rawTier : 'p50';

  return { sport, lang, playerA, playerB, split, tier };
}

export interface EraTranslationResult {
  sportId: SportId;
  sourceEra: EraId;
  targetEra: EraId;
  sameEra: boolean;
  displayKeys: string[];
  projected: Record<string, number>;
  deltas: Record<string, number>;
  summary: string;
}

export function computeEraTranslation(
  sourceSide: ComputedSide,
  targetEraId: EraId,
  lang: LangId = 'en',
  customTmKeys?: string[]
): EraTranslationResult {
  const cfg = getSportConfig(sourceSide.sport);
  const targetBaseline = cfg.eraBaselines[targetEraId] || cfg.eraBaselines['2020s'];
  const displayKeys = customTmKeys && customTmKeys.length ? customTmKeys : cfg.defaultTmKeys;
  const computeKeys = Array.from(new Set([...cfg.defaultTmKeys, ...displayKeys, ...(cfg.id === 'cricket' ? ['sr_per_100', 'boundary_pct', 'econ_rate', 'wkts_per_100'] : [])]));

  const projected: Record<string, number> = {};
  const deltas: Record<string, number> = {};

  for (const key of computeKeys) {
    const meta = cfg.allMetrics[key];
    if (!meta) continue;
    const z = sourceSide.zScores[key] ?? 0;
    const rawZ = meta.higherIsBetter ? z : -z;
    let val = targetBaseline[key] + rawZ * cfg.leagueStd[key];

    if (key === 'three_pt_rate') val = Math.max(0.5, Math.min(72, val));
    if (key === 'boundary_pct') val = Math.max(3, Math.min(48, val));
    if (key === 'econ_rate') val = Math.max(3.1, Math.min(12.5, val));
    if (key === 'death_econ') val = Math.max(3.8, Math.min(14.5, val));
    if (key === 'bowl_sr') val = Math.max(11.5, Math.min(54, val));
    if (key === 'dot_pct') val = Math.max(18, Math.min(76, val));
    if (key === 'clean_glove_pct') val = Math.max(75, Math.min(99.5, val));
    if (key === 'keep_dismissals') val = Math.max(3, Math.min(24, val));
    if (['impact_rating', 'pp_battle', 'mid_battle', 'death_index', 'clutch_index', 'discipline_ctrl', 'stumping_speed'].includes(key)) {
      val = Math.max(55, Math.min(99, val));
    }
    if (['sr_per_100', 'pts_per_100', 'spin_sr', 'death_bat_sr'].includes(key)) val = Math.max(20, val);
    if (key === 'bat_avg') val = Math.max(8, Math.min(75, val));

    projected[key] = roundTo(val, meta.decimals);
    deltas[key] = roundTo(projected[key] - sourceSide.metrics[key], meta.decimals);
  }

  const sameEra = sourceSide.era === targetEraId;
  const isBowlerTm = cfg.id === 'cricket' && (displayKeys.includes('wkts_per_100') || sourceSide.discipline === 'bowler');
  const isKeeperTm = cfg.id === 'cricket' && displayKeys.includes('keep_dismissals');

  let summary = '';
  if (lang === 'hi') {
    if (sameEra) {
      summary = `${sourceSide.hiName} पहले से ही ${toHindiEra(sourceSide.era)} में हैं — क्रॉस-एरा टाइम-मशीन देखने के लिए दो अलग दौर के खिलाड़ी चुनें।`;
    } else if (cfg.id === 'cricket') {
      if (isBowlerTm) {
        summary = `अगर ${sourceSide.hiName} का ${toHindiEra(sourceSide.era)} वाला बॉलिंग दबदबा ${toHindiEra(targetEraId)} की पिचों पर लाया जाए, तो उनके अनुमानित विकेट ${projected.wkts_per_100} प्रति 100 बॉल (${deltas.wkts_per_100 >= 0 ? '+' : ''}${deltas.wkts_per_100}) और इकोनॉमी ${projected.econ_rate} (${deltas.econ_rate >= 0 ? '+' : ''}${deltas.econ_rate}) होगी।`;
      } else if (isKeeperTm) {
        summary = `अगर ${sourceSide.hiName} को ${toHindiEra(targetEraId)} में लाया जाए, तो उनका अनुमानित स्ट्राइक रेट ${projected.sr_per_100} (${deltas.sr_per_100 >= 0 ? '+' : ''}${deltas.sr_per_100}) और कीपिंग डिस्मिसल ${projected.keep_dismissals} प्रति 10 मैच होंगे।`;
      } else {
        summary = `अगर ${sourceSide.hiName} का ${toHindiEra(sourceSide.era)} वाला दबदबा ${toHindiEra(targetEraId)} की टी20 स्कोरिंग में लाया जाए, तो उनका अनुमानित स्ट्राइक रेट ${projected.sr_per_100} (${deltas.sr_per_100 >= 0 ? '+' : ''}${deltas.sr_per_100}) और बाउंड्री रेट ${projected.boundary_pct}% (${deltas.boundary_pct >= 0 ? '+' : ''}${deltas.boundary_pct}%) होगा।`;
      }
    } else {
      summary = `अगर ${sourceSide.hiName} का ${toHindiEra(sourceSide.era)} वाला दबदबा ${toHindiEra(targetEraId)} की तेज़ रफ्तार में लाया जाए, तो उनके अनुमानित पॉइंट्स ${projected.pts_per_100} प्रति 100 पोज़ेशन (${deltas.pts_per_100 >= 0 ? '+' : ''}${deltas.pts_per_100}) और थ्री-पॉइंट रेट ${projected.three_pt_rate}% (${deltas.three_pt_rate >= 0 ? '+' : ''}${deltas.three_pt_rate}%) होगा।`;
    }
  } else if (sameEra) {
    summary = `${sourceSide.headliner} is already in the ${targetEraId} baseline — pick two players from different decades to simulate a cross-era time jump.`;
  } else if (cfg.id === 'cricket') {
    if (isBowlerTm) {
      summary = `Drop ${sourceSide.headliner}'s ${sourceSide.era} bowling dominance into ${targetEraId} conditions and they project to ${projected.wkts_per_100} Wkts/100 (${deltas.wkts_per_100 >= 0 ? '+' : ''}${deltas.wkts_per_100}) with ${projected.econ_rate} economy (${deltas.econ_rate >= 0 ? '+' : ''}${deltas.econ_rate}).`;
    } else if (isKeeperTm) {
      summary = `Drop ${sourceSide.headliner}'s ${sourceSide.era} keeping & batting profile into ${targetEraId} cricket and they project to ${projected.sr_per_100} SR (${deltas.sr_per_100 >= 0 ? '+' : ''}${deltas.sr_per_100}) with ${projected.keep_dismissals} dismissals per 10 matches.`;
    } else {
      summary = `Drop ${sourceSide.headliner}'s ${sourceSide.era} dominance into ${targetEraId} T20-era scoring conditions and they project to ${projected.sr_per_100} SR (${deltas.sr_per_100 >= 0 ? '+' : ''}${deltas.sr_per_100}) with ${projected.boundary_pct}% boundaries (${deltas.boundary_pct >= 0 ? '+' : ''}${deltas.boundary_pct}%).`;
    }
  } else {
    summary = `Drop ${sourceSide.headliner}'s ${sourceSide.era} dominance into ${targetEraId} pace & spacing and they project to ${projected.pts_per_100} PTS/100 (${deltas.pts_per_100 >= 0 ? '+' : ''}${deltas.pts_per_100}) on ${projected.three_pt_rate}% 3PA rate (${deltas.three_pt_rate >= 0 ? '+' : ''}${deltas.three_pt_rate}%).`;
  }

  return {
    sportId: cfg.id,
    sourceEra: sourceSide.era,
    targetEra: targetEraId,
    sameEra,
    displayKeys,
    projected,
    deltas,
    summary,
  };
}

export interface VoiceoverScriptOptions {
  templateId?: string;
  includeFact?: boolean;
  funFactText?: string;
  usePlayerHook?: boolean;
}

export interface VoiceoverScriptResult {
  duration: number;
  lang: LangId;
  templateId: string;
  templateName: string;
  text: string;
  wordCount: number;
  estimatedSeconds: number;
}

function formatFactSnippet(raw: string, lang: LangId): string {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const hasPrefix = lang === 'hi'
    ? /^(दिलचस्प फैक्ट|क्या आप जानते|इतिहास में आज|खास बात)/i.test(clean)
    : /^(fun fact|did you know|on this day|trivia)/i.test(clean);
  const body = hasPrefix
    ? clean
    : lang === 'hi'
      ? `दिलचस्प फैक्ट: ${clean}`
      : `Fun fact: ${clean}`;
  const endsWithPunct = /[।.?!]$/.test(body);
  return `${body}${endsWithPunct ? '' : (lang === 'hi' ? '।' : '.')} `;
}

function applyTemplateTokens(templateStr: string, tokens: Record<string, string>): string {
  let out = templateStr;
  for (const [key, val] of Object.entries(tokens)) {
    out = out.split(`{{${key}}}`).join(val);
  }
  return out
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ \n/g, '\n')
    .replace(/\n /g, '\n')
    .replace(/\s+([।.,?!])/g, '$1')
    .trim();
}

export function generateVoiceoverScript(
  duel: DuelResult,
  duration: 15 | 30 = 15,
  lang: LangId = duel.lang,
  options: VoiceoverScriptOptions = {}
): VoiceoverScriptResult {
  const { sideA, sideB, score, insight, sportConfig: cfg, comparisonMode } = duel;
  const modeId = comparisonMode?.id || (cfg.id === 'cricket' ? resolveCricketComparisonMode(sideA, sideB) : null);
  const template = getScriptTemplate(options.templateId);
  const shouldIncludeFact = options.includeFact ?? (template.id === 'trivia-lead');

  const resolveRawFact = (): string => {
    if (!shouldIncludeFact) return '';
    if (options.funFactText && options.funFactText.trim()) {
      return options.funFactText.trim();
    }
    const overrideA = PLAYER_CUSTOM_SCRIPTS[sideA.playerId];
    const overrideB = PLAYER_CUSTOM_SCRIPTS[sideB.playerId];
    const customFact = lang === 'hi'
      ? (overrideA?.customFactHi || overrideB?.customFactHi)
      : (overrideA?.customFactEn || overrideB?.customFactEn);
    if (customFact) return customFact;
    const playerRecA = getPlayerById(sideA.playerId, cfg.id);
    return getCuratedPlayerFact(playerRecA, lang);
  };

  const formattedFact = formatFactSnippet(resolveRawFact(), lang);
  const overrideA = PLAYER_CUSTOM_SCRIPTS[sideA.playerId];

  if (lang === 'hi') {
    const hiA = sideA.hiName;
    const hiB = sideB.hiName;
    const eraA = toHindiEra(sideA.era);
    const eraB = toHindiEra(sideB.era);
    const hiInsight = duel.lang === 'hi' ? insight : generateInsight(sideA, sideB, cfg.id, 'hi', modeId);

    const hiModePhrase = modeId
      ? {
          batting: '6 प्योर बैटिंग स्किल्स',
          bowling: '6 प्योर बॉलिंग स्किल्स',
          keeping: 'कीपिंग और बैटिंग की 6 स्किल्स',
          allround: 'बैटिंग और बॉलिंग की 6 ऑलराउंड स्किल्स',
          clash: 'बैट बनाम बॉल के 6 फेज़ और इम्पैक्ट स्किल्स',
        }[modeId]
      : '6 मुख्य स्किल्स';

    const hiStatHighlight = (() => {
      if (cfg.id !== 'cricket') {
        return `स्कोरिंग ${sideA.metrics.pts_per_100} बनाम ${sideB.metrics.pts_per_100} प्रति 100 पोज़ेशन रही`;
      }
      if (modeId === 'batting') {
        return `स्ट्राइक रेट ${sideA.metrics.sr_per_100} बनाम ${sideB.metrics.sr_per_100} और बैटिंग औसत ${sideA.metrics.bat_avg} बनाम ${sideB.metrics.bat_avg} रहा`;
      }
      if (modeId === 'bowling') {
        return `विकेट ${sideA.metrics.wkts_per_100} बनाम ${sideB.metrics.wkts_per_100} प्रति 100 बॉल और इकोनॉमी ${sideA.metrics.econ_rate} बनाम ${sideB.metrics.econ_rate} रही`;
      }
      if (modeId === 'keeping') {
        return `बैटिंग औसत ${sideA.metrics.bat_avg} बनाम ${sideB.metrics.bat_avg} और स्टंपिंग रिफ्लेक्स ${sideA.metrics.stumping_speed} बनाम ${sideB.metrics.stumping_speed} रहा`;
      }
      if (modeId === 'clash') {
        return `पॉवरप्ले स्कोर ${sideA.metrics.pp_battle} बनाम ${sideB.metrics.pp_battle} और डेथ-ओवर क्लच ${sideA.metrics.death_index} बनाम ${sideB.metrics.death_index} रहा`;
      }
      return `स्ट्राइक रेट ${sideA.metrics.sr_per_100} बनाम ${sideB.metrics.sr_per_100} और इकोनॉमी ${sideA.metrics.econ_rate} बनाम ${sideB.metrics.econ_rate} रही`;
    })();

    const leaderHi = score.winsA > score.winsB
      ? `${hiA} ने 6 में से ${score.winsA} स्किल्स अपने नाम किए`
      : score.winsB > score.winsA
        ? `${hiB} ने 6 में से ${score.winsB} स्किल्स अपने नाम किए`
        : `${hiA} और ${hiB} छहों स्किल्स में बिल्कुल बराबरी पर रहे`;

    const rawTemplate = duration >= 30 ? template.hi30 : template.hi15;
    let text = applyTemplateTokens(rawTemplate, {
      playerA: hiA,
      playerB: hiB,
      shortA: hiA.split(' ').slice(-1)[0] || hiA,
      shortB: hiB.split(' ').slice(-1)[0] || hiB,
      eraA,
      eraB,
      modePhrase: hiModePhrase,
      leader: leaderHi,
      statHighlight: hiStatHighlight,
      insight: hiInsight,
      funFact: formattedFact,
      unitLabel: cfg.id === 'cricket' ? 'प्रति 100 बॉल' : 'प्रति 100 पोज़ेशन',
    });

    if (options.usePlayerHook && duration >= 30 && overrideA?.hookHi && template.id !== 'trivia-lead') {
      text = `${overrideA.hookHi}\n\n${text}`;
    }

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    return {
      duration,
      lang: 'hi',
      templateId: template.id,
      templateName: template.name,
      text,
      wordCount,
      estimatedSeconds: Math.max(8, Math.round(wordCount / 2.45)),
    };
  }

  const enInsight = duel.lang === 'en' ? insight : generateInsight(sideA, sideB, cfg.id, 'en', modeId);
  const enModePhrase = modeId
    ? {
        batting: 'six pure batting skills',
        bowling: 'six pure bowling skills',
        keeping: 'six combined batting and wicketkeeping skills',
        allround: 'six all-round batting and bowling skills',
        clash: 'six phase-by-phase Bat versus Ball impact skills',
      }[modeId]
    : 'six core skills';

  const enStatHighlight = (() => {
    if (cfg.id !== 'cricket') {
      return `scoring ${sideA.metrics.pts_per_100} versus ${sideB.metrics.pts_per_100} per hundred possessions`;
    }
    if (modeId === 'batting') {
      return `a ${sideA.metrics.sr_per_100} versus ${sideB.metrics.sr_per_100} strike rate and ${sideA.metrics.bat_avg} versus ${sideB.metrics.bat_avg} batting average`;
    }
    if (modeId === 'bowling') {
      return `${sideA.metrics.wkts_per_100} versus ${sideB.metrics.wkts_per_100} wickets per 100 balls and ${sideA.metrics.econ_rate} versus ${sideB.metrics.econ_rate} economy`;
    }
    if (modeId === 'keeping') {
      return `a ${sideA.metrics.bat_avg} versus ${sideB.metrics.bat_avg} batting average and ${sideA.metrics.stumping_speed} versus ${sideB.metrics.stumping_speed} stumping reflex rating`;
    }
    if (modeId === 'clash') {
      return `Powerplay ratings of ${sideA.metrics.pp_battle} versus ${sideB.metrics.pp_battle} and death-overs clutch scores of ${sideA.metrics.death_index} versus ${sideB.metrics.death_index}`;
    }
    return `a ${sideA.metrics.sr_per_100} versus ${sideB.metrics.sr_per_100} strike rate and ${sideA.metrics.econ_rate} versus ${sideB.metrics.econ_rate} economy`;
  })();

  const leader = score.winsA > score.winsB
    ? `${sideA.shortName} takes ${score.winsA} of 6 skill categories`
    : score.winsB > score.winsA
      ? `${sideB.shortName} takes ${score.winsB} of 6 skill categories`
      : `${sideA.shortName} and ${sideB.shortName} split the six-skill radar dead even`;

  const rawTemplate = duration >= 30 ? template.en30 : template.en15;
  let text = applyTemplateTokens(rawTemplate, {
    playerA: sideA.headliner,
    playerB: sideB.headliner,
    shortA: sideA.shortName,
    shortB: sideB.shortName,
    eraA: sideA.era,
    eraB: sideB.era,
    modePhrase: enModePhrase,
    leader,
    statHighlight: enStatHighlight,
    insight: enInsight,
    funFact: formattedFact,
    unitLabel: cfg.unitLabel,
  });

  if (options.usePlayerHook && duration >= 30 && overrideA?.hookEn && template.id !== 'trivia-lead') {
    text = `${overrideA.hookEn}\n\n${text}`;
  }

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  return {
    duration,
    lang: 'en',
    templateId: template.id,
    templateName: template.name,
    text,
    wordCount,
    estimatedSeconds: Math.max(8, Math.round(wordCount / 2.55)),
  };
}
