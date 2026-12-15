import {
  ARCHETYPES as NBA_ARCHETYPES,
  ERAS as NBA_ERAS,
  ERA_BASELINES as NBA_ERA_BASELINES,
  LEAGUE_STD as NBA_LEAGUE_STD,
  METRIC_META as NBA_METRIC_META,
  EXTRA_METRICS as NBA_EXTRA_METRICS,
  PRESET_DUELS as NBA_PRESET_DUELS,
  PLAYER_ALIASES as NBA_PLAYER_ALIASES,
} from '../data/archetypes.js';

import {
  CRICKET_ARCHETYPES,
  CRICKET_ERAS,
  CRICKET_ERA_BASELINES,
  CRICKET_LEAGUE_STD,
  CRICKET_METRIC_META,
  CRICKET_EXTRA_METRICS,
  CRICKET_PRESET_DUELS,
  CRICKET_PLAYER_ALIASES,
} from '../data/cricketArchetypes.js';

export const SPORTS = {
  cricket: {
    id: 'cricket',
    label: 'Cricket',
    masthead: 'ARCHETYPE ARENA  ·  CRICKET ERA DUEL',
    subtitle: 'Trending cricket stars vs. legends across eras — radar charts, Free AI voiceovers & 9:16 MP4 Reels.',
    unitLabel: 'per 100 balls',
    plainUnitLabel: 'Per 100 Balls',
    rawModeLabel: 'Per-100 Balls',
    splitLabels: { regular: 'League / Bilaterals', playoffs: 'ICC Knockouts' },
    splitShort: { regular: 'WHITE-BALL', playoffs: 'KNOCKOUTS' },
    tierLabels: { p50: 'Median (50th)', p75: 'Star (75th)', p90: 'World XI (90th)' },
    searchPlaceholder: 'Search any star (Sachin, Bumrah, Kohli, SKY, Dhoni, Abhishek, Rashid, Warne)…',
    eras: CRICKET_ERAS,
    metrics: CRICKET_METRIC_META,
    extraMetrics: CRICKET_EXTRA_METRICS,
    leagueStd: CRICKET_LEAGUE_STD,
    eraBaselines: CRICKET_ERA_BASELINES,
    archetypes: CRICKET_ARCHETYPES,
    presets: CRICKET_PRESET_DUELS,
    playerAliases: CRICKET_PLAYER_ALIASES,
    defaultMatchup: {
      a: 'anchor-batter',
      eraA: '1990s',
      playerA: 'Sachin Tendulkar',
      b: 'death-specialist',
      eraB: '2020s',
      playerB: 'Jasprit Bumrah',
      activeAxis: 'sr_per_100',
    },
    cardTileKeys: [
      { key: 'sr_per_100', label: 'STRIKE RATE', plain: 'SCORING', suffix: '' },
      { key: 'boundary_pct', label: 'BOUNDARY %', plain: 'BOUNDARY', suffix: '%' },
      { key: 'econ_rate', label: 'ECONOMY ↓', plain: 'ECONOMY ↓', suffix: '' },
      { key: 'impact_rating', label: 'IMPACT', plain: 'IMPACT', suffix: '' },
    ],
    tmKeys: ['sr_per_100', 'boundary_pct', 'econ_rate', 'impact_rating'],
  },
  nba: {
    id: 'nba',
    label: 'NBA',
    masthead: 'ARCHETYPE ARENA  ·  NBA ERA DUEL',
    subtitle: 'Trending NBA stars vs. legends across eras — radar charts, Free AI voiceovers & 9:16 MP4 Reels.',
    unitLabel: 'per 100 possessions',
    plainUnitLabel: 'Per 100 Turns',
    rawModeLabel: 'Per-100',
    splitLabels: { regular: 'Regular Season', playoffs: 'Playoffs' },
    splitShort: { regular: 'REGULAR SEASON', playoffs: 'PLAYOFFS' },
    tierLabels: { p50: 'Median (50th)', p75: 'Star (75th)', p90: 'All-NBA (90th)' },
    searchPlaceholder: 'Search any star (Wemby, Ant, SGA, Cooper Flagg, Jordan, Kobe, Jokic, Luka)…',
    eras: NBA_ERAS,
    metrics: NBA_METRIC_META,
    extraMetrics: NBA_EXTRA_METRICS,
    leagueStd: NBA_LEAGUE_STD,
    eraBaselines: NBA_ERA_BASELINES,
    archetypes: NBA_ARCHETYPES,
    presets: NBA_PRESET_DUELS,
    playerAliases: NBA_PLAYER_ALIASES,
    defaultMatchup: {
      a: 'two-way-wing',
      eraA: '1990s',
      playerA: 'Michael Jordan',
      b: 'stretch-five',
      eraB: '2020s',
      playerB: 'Victor Wembanyama',
      activeAxis: 'stl_per_100',
    },
    cardTileKeys: [
      { key: 'pts_per_100', label: 'PTS / 100', plain: 'SCORING', suffix: '' },
      { key: 'ortg', label: 'OFF RATING', plain: 'OFFENSE', suffix: '' },
      { key: 'drtg', label: 'DEF RATING', plain: 'DEFENSE ↓', suffix: '' },
      { key: 'three_pt_rate', label: '3PA RATE', plain: '3-PT RANGE', suffix: '%' },
    ],
    tmKeys: ['pts_per_100', 'three_pt_rate', 'ortg', 'drtg'],
  },
};

export function getSportConfig(sportId = 'cricket') {
  const key = String(sportId || 'cricket').toLowerCase();
  return SPORTS[key] || SPORTS.cricket;
}

const NBA_SPLIT_MODS = {
  regular: { pts_per_100: 1.0, ast_per_100: 1.0, reb_per_100: 1.0, stl_per_100: 1.0, blk_per_100: 1.0, three_pt_rate: 1.0, ortg: 0, drtg: 0 },
  playoffs: { pts_per_100: 1.03, ast_per_100: 0.96, reb_per_100: 1.04, stl_per_100: 0.95, blk_per_100: 1.06, three_pt_rate: 1.02, ortg: -2, drtg: -2 },
};

const CRICKET_SPLIT_MODS = {
  regular: { sr_per_100: 1.0, boundary_pct: 1.0, control_pct: 1.0, wkts_per_100: 1.0, dot_pct: 1.0, econ_rate: 0, impact_rating: 0, death_index: 0 },
  // ICC Knockouts: tighter bowling, slightly lower SR, higher pressure & dot-ball squeeze
  playoffs: { sr_per_100: 0.96, boundary_pct: 0.95, control_pct: 1.02, wkts_per_100: 1.06, dot_pct: 1.05, econ_rate: -0.25, impact_rating: 2, death_index: 3 },
};

const TIER_OFFSETS = {
  p50: { scale: 1.0, ratingDelta: 0, drtgDelta: 0, econDelta: 0 },
  p75: { scale: 1.11, ratingDelta: 3, drtgDelta: -2, econDelta: -0.35 },
  p90: { scale: 1.22, ratingDelta: 6, drtgDelta: -4, econDelta: -0.68 },
};

function roundTo(val, decimals = 1) {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

function zToPercentile(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const cdf = z >= 0 ? 1 - p : p;
  return Math.max(1, Math.min(99, Math.round(cdf * 100)));
}

export function getArchetype(slug, sportId = 'nba') {
  const cfg = getSportConfig(sportId);
  return cfg.archetypes.find((a) => a.slug === slug) || cfg.archetypes[0];
}

export function getEra(eraId, sportId = 'nba') {
  const cfg = getSportConfig(sportId);
  return cfg.eras.find((e) => e.id === eraId) || cfg.eras[0];
}

function derivePlayerMeta(fullName) {
  const clean = String(fullName || 'Star').trim();
  const knownShort = {
    // NBA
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
    // Cricket
    'Sachin Tendulkar': { shortName: 'Sachin', initials: 'ST' },
    'Virat Kohli': { shortName: 'Kohli', initials: 'VK' },
    'Jasprit Bumrah': { shortName: 'Bumrah', initials: 'JB' },
    'MS Dhoni': { shortName: 'Dhoni', initials: 'MSD' },
    'Suryakumar Yadav': { shortName: 'SKY', initials: 'SKY' },
    'AB de Villiers': { shortName: 'ABD', initials: 'ABD' },
    'Rohit Sharma': { shortName: 'Rohit', initials: 'RS' },
    'Abhishek Sharma': { shortName: 'Abhishek', initials: 'AS' },
    'Yashasvi Jaiswal': { shortName: 'Jaiswal', initials: 'YJ' },
    'Travis Head': { shortName: 'Head', initials: 'TH' },
    'Shubman Gill': { shortName: 'Gill', initials: 'SG' },
    'Rinku Singh': { shortName: 'Rinku', initials: 'RS' },
    'Hardik Pandya': { shortName: 'Hardik', initials: 'HP' },
    'Rashid Khan': { shortName: 'Rashid', initials: 'RK' },
    'Varun Chakravarthy': { shortName: 'Varun', initials: 'VC' },
    'Shane Warne': { shortName: 'Warne', initials: 'SW' },
    'Wasim Akram': { shortName: 'Wasim', initials: 'WA' },
    'Lasith Malinga': { shortName: 'Malinga', initials: 'LM' },
    'Virender Sehwag': { shortName: 'Sehwag', initials: 'VS' },
    'Rishabh Pant': { shortName: 'Pant', initials: 'RP' },
    'Ravindra Jadeja': { shortName: 'Jadeja', initials: 'RJ' },
    'Nitish Kumar Reddy': { shortName: 'NKR', initials: 'NKR' },
    'Sanath Jayasuriya': { shortName: 'Jayasuriya', initials: 'SJ' },
    'Muttiah Muralitharan': { shortName: 'Murali', initials: 'MM' },
  };
  if (knownShort[clean]) return knownShort[clean];
  const parts = clean.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
  const shortName = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  const initials = parts.length > 1
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : clean.slice(0, 2).toUpperCase();
  return { shortName, initials };
}

export function computeCohortSide(slug, eraId, split = 'regular', tier = 'p50', customHeadliner = '', sportId = 'nba') {
  const cfg = getSportConfig(sportId);
  const arch = getArchetype(slug, cfg.id);
  const eraData = arch.eras[eraId] || arch.eras['2020s'];
  const tierMod = TIER_OFFSETS[tier] || TIER_OFFSETS.p50;
  const baseline = cfg.eraBaselines[eraId] || cfg.eraBaselines['2020s'];
  const allMetrics = [...cfg.metrics, ...cfg.extraMetrics];
  const raw = eraData.metrics;

  let metrics;
  if (cfg.id === 'cricket') {
    const sm = CRICKET_SPLIT_MODS[split] || CRICKET_SPLIT_MODS.regular;
    const tierBoost = tierMod.scale - 1;
    metrics = {
      sr_per_100: roundTo(raw.sr_per_100 * sm.sr_per_100 * (1 + tierBoost * 0.52), 1),
      boundary_pct: roundTo(Math.min(48, raw.boundary_pct * sm.boundary_pct * (1 + tierBoost * 0.58)), 1),
      control_pct: roundTo(Math.min(97, raw.control_pct * sm.control_pct * (1 + tierBoost * 0.14)), 1),
      wkts_per_100: roundTo(raw.wkts_per_100 * sm.wkts_per_100 * (1 + tierBoost * 0.55), 1),
      dot_pct: roundTo(Math.min(76, raw.dot_pct * sm.dot_pct * (1 + tierBoost * 0.2)), 1),
      econ_rate: roundTo(Math.max(3.1, raw.econ_rate + sm.econ_rate + tierMod.econDelta), 2),
      impact_rating: Math.min(99, Math.round(raw.impact_rating + sm.impact_rating + tierMod.ratingDelta)),
      death_index: Math.min(99, Math.round(raw.death_index + sm.death_index + tierMod.ratingDelta)),
    };
  } else {
    const sm = NBA_SPLIT_MODS[split] || NBA_SPLIT_MODS.regular;
    metrics = {
      pts_per_100: roundTo(raw.pts_per_100 * sm.pts_per_100 * tierMod.scale, 1),
      ast_per_100: roundTo(raw.ast_per_100 * sm.ast_per_100 * (1 + (tierMod.scale - 1) * 0.85), 1),
      reb_per_100: roundTo(raw.reb_per_100 * sm.reb_per_100 * (1 + (tierMod.scale - 1) * 0.5), 1),
      stl_per_100: roundTo(raw.stl_per_100 * sm.stl_per_100 * (1 + (tierMod.scale - 1) * 0.6), 1),
      blk_per_100: roundTo(raw.blk_per_100 * sm.blk_per_100 * (1 + (tierMod.scale - 1) * 0.65), 1),
      three_pt_rate: roundTo(Math.min(75, raw.three_pt_rate * sm.three_pt_rate * (1 + (tierMod.scale - 1) * 0.2)), 1),
      ortg: Math.round(raw.ortg + sm.ortg + tierMod.ratingDelta),
      drtg: Math.round(raw.drtg + sm.drtg + tierMod.drtgDelta),
    };
  }

  const zScores = {};
  const percentiles = {};
  const radarPercentiles = {};

  for (const meta of allMetrics) {
    const val = metrics[meta.key];
    const mean = baseline[meta.key];
    const std = cfg.leagueStd[meta.key];
    const rawZ = (val - mean) / std;
    const advZ = meta.higherIsBetter ? rawZ : -rawZ;
    zScores[meta.key] = roundTo(advZ, 2);

    const pctBetter = zToPercentile(advZ);
    const isLowerBetter = !meta.higherIsBetter;
    percentiles[meta.key] = isLowerBetter ? Math.max(1, 100 - pctBetter) : pctBetter;
    radarPercentiles[meta.key] = pctBetter;
  }

  // Keep canonical NBA flagship numbers exact
  if (cfg.id === 'nba' && split === 'regular' && tier === 'p50') {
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

  const netRating = cfg.id === 'cricket'
    ? roundTo(metrics.impact_rating - 75, 0)
    : metrics.ortg - metrics.drtg;

  // Transparent 2K-style Archetype OVR rating (78-99)
  const avgRadar = cfg.metrics.reduce((acc, m) => acc + radarPercentiles[m.key], 0) / cfg.metrics.length;
  const ovr = cfg.id === 'cricket'
    ? Math.max(78, Math.min(99, Math.round(70 + avgRadar * 0.18 + (metrics.impact_rating - 70) * 0.55)))
    : Math.max(78, Math.min(99, Math.round(74 + avgRadar * 0.22 + netRating * 0.45)));

  const headliner = (customHeadliner && customHeadliner.trim()) || eraData.exemplars[0];
  const { shortName, initials } = derivePlayerMeta(headliner);

  return {
    sport: cfg.id,
    slug: arch.slug,
    label: arch.label,
    roleTag: arch.roleTag,
    summary: arch.summary,
    era: eraId,
    eraShort: getEra(eraId, cfg.id).short,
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

const HI_ERA_LABELS = {
  '1990s': '90 के दशक',
  '2000s': '2000 के दशक',
  '2010s': '2010 के दशक',
  '2020s': '2020 के दशक',
};

const HI_ARCHETYPE_LABELS = {
  // Cricket (12)
  'anchor-batter': 'एंकर बैटर',
  'powerplay-dasher': 'पॉवरप्ले डैशर',
  '360-innovator': '360° इनोवेटर',
  'finisher-striker': 'फिनिशर स्ट्राइकर',
  'death-specialist': 'डेथ-ओवर स्पेशलिस्ट',
  'express-pacer': 'एक्सप्रेस पेसर',
  'swing-king': 'स्विंग किंग',
  'mystery-spinner': 'मिस्ट्री स्पिनर',
  'wrist-spinner': 'रिस्ट स्पिनर',
  'pace-allrounder': 'पेस ऑलराउंडर',
  'spin-allrounder': 'स्पिन ऑलराउंडर',
  'keeper-batter': 'कीपर-बैटर',
  // NBA (12)
  'two-way-wing': 'टू-वे विंग',
  'stretch-five': 'स्ट्रेच फाइव',
  'floor-general-pg': 'फ्लोर जनरल पीजी',
  'rim-running-big': 'रिम-रनिंग बिग',
  '3-and-d-wing': 'थ्री-एंड-डी विंग',
  'scoring-combo-guard': 'स्कोरिंग कॉम्बो गार्ड',
  'heliocentric-creator': 'हेलियोसेंट्रिक क्रिएटर',
  'post-hub-big': 'पोस्ट-हब बिग',
  'movement-shooter': 'मूवमेंट शूटर',
  'slasher-wing': 'स्लैशर विंग',
  'switchable-four': 'स्विचेबल फोर',
  'sixth-man-spark': 'सिक्स्थ मैन स्पार्क',
};

const HI_PLAYER_NAMES = {
  // Cricket legends & trending 2025-26 stars
  'Sachin Tendulkar': 'सचिन तेंदुलकर',
  'Jasprit Bumrah': 'जसप्रीत बुमराह',
  'Virat Kohli': 'विराट कोहली',
  'Suryakumar Yadav': 'सूर्यकुमार यादव',
  'Abhishek Sharma': 'अभिषेक शर्मा',
  'Yashasvi Jaiswal': 'यशस्वी जायसवाल',
  'Shubman Gill': 'शुभमन गिल',
  'Rinku Singh': 'रिंकू सिंह',
  'MS Dhoni': 'एमएस धोनी',
  'Rohit Sharma': 'रोहित शर्मा',
  'Virender Sehwag': 'वीरेंद्र सहवाग',
  'AB de Villiers': 'एबी डिविलियर्स',
  'Wasim Akram': 'वसीम अकरम',
  'Waqar Younis': 'वकार यूनुस',
  'Shane Warne': 'शेन वॉर्न',
  'Muttiah Muralitharan': 'मुथैया मुरलीधरन',
  'Rashid Khan': 'राशिद खान',
  'Varun Chakravarthy': 'वरुण चक्रवर्ती',
  'Arshdeep Singh': 'अर्शदीप सिंह',
  'Hardik Pandya': 'हार्दिक पांड्या',
  'Ravindra Jadeja': 'रवींद्र जडेजा',
  'Rishabh Pant': 'ऋषभ पंत',
  'Travis Head': 'ट्रैविस हेड',
  'Heinrich Klaasen': 'हेनरिक क्लासेन',
  'Lasith Malinga': 'लसिथ मलिंगा',
  'Babar Azam': 'बाबर आज़म',
  'Sanath Jayasuriya': 'सनथ जयसूर्या',
  'Adam Gilchrist': 'एडम गिलक्रिस्ट',
  'Ricky Ponting': 'रिकी पोंटिंग',
  'Brian Lara': 'ब्रायन लारा',
  'Jacques Kallis': 'जैक कैलिस',
  'Yuvraj Singh': 'युवराज सिंह',
  'Shoaib Akhtar': 'शोएब अख्तर',
  'Brett Lee': 'ब्रेट ली',
  'Dale Steyn': 'डेल स्टेन',
  'Glenn McGrath': 'ग्लेन मैक्ग्रा',
  'Mitchell Starc': 'मिशेल स्टार्क',
  'Jofra Archer': 'जोफ्रा आर्चर',
  'Mayank Yadav': 'मयंक यादव',
  'Matheesha Pathirana': 'मथीशा पथिराना',
  'Nitish Kumar Reddy': 'नीतीश कुमार रेड्डी',
  'Jos Buttler': 'जोस बटलर',
  'Nicholas Pooran': 'निकोलस पूरन',
  'Glenn Maxwell': 'ग्लेन मैक्सवेल',
  'Ben Stokes': 'बेन स्टोक्स',
  'Sunil Narine': 'सुनील नरेन',
  'Kuldeep Yadav': 'कुलदीप यादव',
  'Yuzvendra Chahal': 'युजवेंद्र चहल',
  'Anil Kumble': 'अनिल कुंबले',
  'Saqlain Mushtaq': 'सकलैन मुश्ताक',
  'Harbhajan Singh': 'हरभजन सिंह',
  'Ravichandran Ashwin': 'रविचंद्रन अश्विन',
  'Pat Cummins': 'पैट कमिंस',
  'Shaheen Afridi': 'शाहीन अफरीदी',
  'Trent Boult': 'ट्रेंट बोल्ट',
  'Bhuvneshwar Kumar': 'भुवनेश्वर कुमार',
  'Mohammed Shami': 'मोहम्मद शमी',
  'Kane Williamson': 'केन विलियमसन',
  'Joe Root': 'जो रूट',
  'Steve Smith': 'स्टीव स्मिथ',
  'Chris Gayle': 'क्रिस गेल',
  'Kieron Pollard': 'कीरोन पोलार्ड',
  'Andre Russell': 'आंद्रे रसेल',
  'Shahid Afridi': 'शाहिद अफरीदी',
  'Kapil Dev': 'कपिल देव',
  'Lance Klusener': 'लांस क्लूजनर',
  'Andrew Flintoff': 'एंड्रयू फ्लिंटॉफ',
  'Shakib Al Hasan': 'शाकिब अल हसन',
  'Axar Patel': 'अक्षर पटेल',
  'Sanju Samson': 'संजू सैमसन',
  'Kumar Sangakkara': 'कुमार संगकारा',
  'Brendon McCullum': 'ब्रेंडन मैकुलम',
  'Quinton de Kock': 'क्विंटन डी कॉक',
  'Phil Salt': 'फिल सॉल्ट',
  // NBA stars
  'Michael Jordan': 'माइकल जॉर्डन',
  'Victor Wembanyama': 'विक्टर वेम्बान्यामा',
  'LeBron James': 'लेब्रॉन जेम्स',
  'Stephen Curry': 'स्टेफ करी',
  'Kobe Bryant': 'कोबी ब्रायंट',
  'Anthony Edwards': 'एंथनी एडवर्ड्स',
  'Shai Gilgeous-Alexander': 'शाई गिलजस-अलेक्जेंडर',
  'Nikola Jokić': 'निकोला योकिच',
  'Luka Dončić': 'लुका डॉन्चिच',
  'Cooper Flagg': 'कूपर फ्लैग',
  'Scottie Pippen': 'स्कॉटी पिप्पेन',
  'Kawhi Leonard': 'कावाई लियोनार्ड',
  'Kevin Durant': 'केविन ड्यूरेंट',
  'Giannis Antetokounmpo': 'यानिस एंटेटोकोनम्पो',
  "Shaquille O'Neal": 'शकील ओनील',
  'Tim Duncan': 'टिम डंकन',
  'Dennis Rodman': 'डेनिस रॉडमैन',
  'Allen Iverson': 'एलन आइवरसन',
  'Dirk Nowitzki': 'डर्क नोवित्ज़की',
  'Joel Embiid': 'जोएल एम्बीड',
  'Jayson Tatum': 'जेसन टैटम',
  'Chet Holmgren': 'चेट होल्मग्रेन',
};

export function toHindiName(name) {
  return HI_PLAYER_NAMES[name] || name;
}

export function toHindiArchetype(slug, fallbackLabel = '') {
  return HI_ARCHETYPE_LABELS[slug] || fallbackLabel || slug;
}

export function toHindiEra(eraId) {
  return HI_ERA_LABELS[eraId] || eraId;
}

function generateHindiInsight(sideA, sideB, sportId = 'cricket') {
  const isSameArchetype = sideA.slug === sideB.slug;
  const labelA = toHindiArchetype(sideA.slug, sideA.label);
  const labelB = toHindiArchetype(sideB.slug, sideB.label);
  const nameA = `${toHindiEra(sideA.era)} के ${labelA}`;
  const nameB = `${toHindiEra(sideB.era)} के ${labelB}`;

  if (sportId === 'cricket') {
    if (isSameArchetype && sideA.era === sideB.era) {
      return `यह एक ही दौर का मुकाबला है: अलग दशक या रोल चुनें और क्रॉस-एरा अंतर देखें (${nameA} का इम्पैक्ट रेटिंग ${sideA.metrics.impact_rating} है)।`;
    }
    if (isSameArchetype) {
      const dSr = roundTo(sideB.metrics.sr_per_100 - sideA.metrics.sr_per_100, 1);
      const dBdry = roundTo(sideB.metrics.boundary_pct - sideA.metrics.boundary_pct, 1);
      const sSr = dSr >= 0 ? `+${dSr}` : `${dSr}`;
      const sBdry = dBdry >= 0 ? `+${dBdry}` : `${dBdry}`;
      return `${labelA} का क्रॉस-एरा बदलाव: ${toHindiEra(sideA.era)} से ${toHindiEra(sideB.era)} तक स्ट्राइक रेट ${sSr} रन प्रति 100 बॉल बदला और बाउंड्री रेट में ${sBdry}% का फर्क आया।`;
    }

    const hiCricketKeys = [
      { key: 'wkts_per_100', phrase: 'विकेट प्रति 100 बॉल' },
      { key: 'boundary_pct', phrase: 'बाउंड्री रेट (चौके और छक्के)' },
      { key: 'sr_per_100', phrase: 'स्ट्राइक रेट (प्रति 100 बॉल रन)' },
      { key: 'dot_pct', phrase: 'डॉट-बॉल प्रेशर' },
      { key: 'control_pct', phrase: 'शॉट कंट्रोल कंसिस्टेंसी' },
    ];

    let bestA = null;
    let bestB = null;
    for (const m of hiCricketKeys) {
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

    const fmtHi = (w, l, e) => (e.ratio >= 1.3
      ? `${w} ने ${l} से ${roundTo(e.ratio, 1)} गुना ज्यादा ${e.phrase} निकाला`
      : `${w} ने ${l} से +${roundTo(e.diff, 1)} ज्यादा ${e.phrase} दर्ज किया`);

    if (bestA && bestB) {
      const rhs = bestB.ratio >= 1.3
        ? `${nameB} ने ${roundTo(bestB.ratio, 1)} गुना ज्यादा ${bestB.phrase} हासिल किया`
        : `${nameB} ने +${roundTo(bestB.diff, 1)} ज्यादा ${bestB.phrase} बनाया`;
      return `${fmtHi(nameA, nameB, bestA)}, जबकि ${rhs}।`;
    }
    if (bestA) return `${fmtHi(nameA, nameB, bestA)}।`;
    if (bestB) return `${fmtHi(nameB, nameA, bestB)}।`;
    return `${nameA} और ${nameB} प्रति 100 बॉल के आंकड़ों में बिल्कुल बराबरी पर हैं।`;
  }

  // Hindi NBA Insight
  if (isSameArchetype && sideA.era === sideB.era) {
    return 'यह एक ही दौर का मुकाबला है: अलग दशक या रोल चुनें और क्रॉस-एरा अंतर देखें।';
  }
  if (
    sideA.slug === 'two-way-wing' &&
    sideA.era === '1990s' &&
    sideB.slug === 'stretch-five' &&
    sideB.era === '2020s'
  ) {
    const stlRatio = roundTo(sideA.metrics.stl_per_100 / Math.max(0.1, sideB.metrics.stl_per_100), 1);
    const threeRatio = roundTo(sideB.metrics.three_pt_rate / Math.max(0.5, sideA.metrics.three_pt_rate), 1);
    return `90 के दशक के टू-वे विंग्स ने 2020 के दशक के स्ट्रेच फाइव्स से ${stlRatio} गुना ज्यादा स्टील्स किए, लेकिन स्ट्रेच फाइव्स ने ${threeRatio} गुना ज्यादा थ्री-पॉइंट स्पेसिंग बनाई।`;
  }

  const hiNbaKeys = [
    { key: 'stl_per_100', phrase: 'स्टील्स प्रति 100 पोज़ेशन' },
    { key: 'blk_per_100', phrase: 'ब्लॉक्स प्रति 100 पोज़ेशन' },
    { key: 'ast_per_100', phrase: 'असिस्ट्स प्रति 100 पोज़ेशन' },
    { key: 'three_pt_rate', phrase: 'थ्री-पॉइंट अटेम्प्ट रेट' },
    { key: 'pts_per_100', phrase: 'पॉइंट्स प्रति 100 पोज़ेशन' },
  ];
  let bestA = null;
  let bestB = null;
  for (const m of hiNbaKeys) {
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
  if (bestA && bestB) {
    const aPart = bestA.ratio >= 1.35
      ? `${nameA} ने ${nameB} से ${roundTo(bestA.ratio, 1)} गुना ज्यादा ${bestA.phrase} किया`
      : `${nameA} ने ${nameB} से +${roundTo(bestA.diff, 1)} ज्यादा ${bestA.phrase} किया`;
    const bPart = bestB.ratio >= 1.35
      ? `${nameB} ने ${roundTo(bestB.ratio, 1)} गुना ज्यादा ${bestB.phrase} निकाला`
      : `${nameB} ने +${roundTo(bestB.diff, 1)} ज्यादा ${bestB.phrase} किया`;
    return `${aPart}, जबकि ${bPart}।`;
  }
  return `${nameA} और ${nameB} पेस-एडजस्टेड आंकड़ों में कांटे की टक्कर दे रहे हैं।`;
}

export function generateInsight(sideA, sideB, sportId = 'nba', lang = 'en') {
  if (lang === 'hi') {
    return generateHindiInsight(sideA, sideB, sportId);
  }
  const isSameArchetype = sideA.slug === sideB.slug;
  const nameA = `${sideA.era} ${pluralizeArchetype(sideA.label)}`;
  const nameB = `${sideB.era} ${pluralizeArchetype(sideB.label)}`;

  if (sportId === 'cricket') {
    if (isSameArchetype && sideA.era === sideB.era) {
      return `Mirror matchup: pick two different cricket eras or roles to reveal cross-era edges (${nameA} carry an ${sideA.metrics.impact_rating} impact rating).`;
    }
    if (isSameArchetype) {
      const dSr = roundTo(sideB.metrics.sr_per_100 - sideA.metrics.sr_per_100, 1);
      const dBdry = roundTo(sideB.metrics.boundary_pct - sideA.metrics.boundary_pct, 1);
      const sSr = dSr >= 0 ? `+${dSr}` : `${dSr}`;
      const sBdry = dBdry >= 0 ? `+${dBdry}` : `${dBdry}`;
      return `Era evolution for ${pluralizeArchetype(sideA.label)}: from the ${sideA.era} to the ${sideB.era}, Strike Rate jumped ${sSr} runs per 100 balls while Boundary% shifted ${sBdry}%.`;
    }

    const cricketRatioKeys = [
      { key: 'wkts_per_100', phrase: 'wickets per 100 balls', verb: 'struck for' },
      { key: 'boundary_pct', phrase: 'boundary rate (4s & 6s)', verb: 'blasted' },
      { key: 'sr_per_100', phrase: 'strike rate (runs per 100 balls)', verb: 'scored at' },
      { key: 'dot_pct', phrase: 'dot-ball squeeze pressure', verb: 'built' },
      { key: 'control_pct', phrase: 'shot control consistency', verb: 'held' },
    ];

    let bestA = null;
    let bestB = null;
    for (const m of cricketRatioKeys) {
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

    const fmtC = (w, l, e) => e.ratio >= 1.3
      ? `${w} ${e.verb} ${roundTo(e.ratio, 1)}x higher ${e.phrase} than ${l}`
      : `${w} ${e.verb} +${roundTo(e.diff, 1)} more ${e.phrase} than ${l}`;

    if (bestA && bestB) {
      const rhs = bestB.ratio >= 1.3
        ? `${nameB} ${bestB.verb} ${roundTo(bestB.ratio, 1)}x higher ${bestB.phrase}`
        : `${nameB} ${bestB.verb} +${roundTo(bestB.diff, 1)} more ${bestB.phrase}`;
      return `${fmtC(nameA, nameB, bestA)}, while ${rhs}.`;
    }
    if (bestA) return `${fmtC(nameA, nameB, bestA)}.`;
    if (bestB) return `${fmtC(nameB, nameA, bestB)}.`;
    return `${nameA} and ${nameB} grade out neck-and-neck per 100 balls.`;
  }

  // --- NBA Insight Logic ---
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

  if (isSameArchetype && sideA.era === sideB.era) {
    return `Mirror matchup: pick two different eras or archetypes to uncover cross-era playstyle edges (currently comparing ${nameA} with itself at +${sideA.netRating} net rating).`;
  }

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

  if (bestA) return `${formatEdge(nameA, nameB, bestA)}, holding an overall +${roundTo(sideA.netRating - sideB.netRating, 1)} net rating edge.`;
  if (bestB) return `${formatEdge(nameB, nameA, bestB)}, holding an overall +${roundTo(sideB.netRating - sideA.netRating, 1)} net rating edge.`;
  return `${nameA} and ${nameB} grade out nearly dead even across pace-adjusted per-100 metrics.`;
}

function inferSport(sport, slugA) {
  if (sport) return getSportConfig(sport).id;
  if (slugA && CRICKET_ARCHETYPES.some((x) => x.slug === slugA)) return 'cricket';
  return 'nba';
}

export function buildDuel({
  sport,
  lang = 'en',
  a,
  eraA,
  playerA = '',
  b,
  eraB,
  playerB = '',
  split = 'regular',
  tier = 'p50',
  baseUrl = 'https://archetypearena.app',
} = {}) {
  const resolvedSport = inferSport(sport, a);
  const resolvedLang = lang === 'hi' ? 'hi' : 'en';
  const cfg = getSportConfig(resolvedSport);
  const def = cfg.defaultMatchup;

  const slugA = a || def.a;
  const slugB = b || def.b;
  const eA = eraA || def.eraA;
  const eB = eraB || def.eraB;

  const sideA = computeCohortSide(slugA, eA, split, tier, playerA, cfg.id);
  const sideB = computeCohortSide(slugB, eB, split, tier, playerB, cfg.id);
  sideA.hiName = toHindiName(sideA.headliner);
  sideB.hiName = toHindiName(sideB.headliner);
  sideA.hiLabel = toHindiArchetype(sideA.slug, sideA.label);
  sideB.hiLabel = toHindiArchetype(sideB.slug, sideB.label);

  const insight = generateInsight(sideA, sideB, cfg.id, resolvedLang);

  const compactA = sideA.slug.replace(/-/g, '');
  const compactB = sideB.slug.replace(/-/g, '');
  const duel_id = `duel_${compactA}_vs_${compactB}_20261214_001`;

  let winsA = 0;
  let winsB = 0;
  const axisComparison = cfg.metrics.map((meta) => {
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

  const extraComparison = cfg.extraMetrics.map((meta) => ({
    ...meta,
    valA: sideA.metrics[meta.key],
    valB: sideB.metrics[meta.key],
    pctA: sideA.radarPercentiles[meta.key],
    pctB: sideB.radarPercentiles[meta.key],
    zA: sideA.zScores[meta.key],
    zB: sideB.zScores[meta.key],
  }));

  const queryParams = new URLSearchParams({
    sport: cfg.id,
    lang: resolvedLang,
    a: sideA.slug,
    eraA: sideA.era,
    b: sideB.slug,
    eraB: sideB.era,
    split,
    tier,
  });

  const cleanBase = baseUrl.replace(/\/$/, '');
  const deep_link = `${cleanBase}/duel/${compactA}-vs-${compactB}?sport=${cfg.id}&lang=${resolvedLang}&era=${sideA.era},${sideB.era}&split=${split}&tier=${tier}`;
  const local_link = `?${queryParams.toString()}`;

  const schemaPayload = {
    duel_id,
    sport: cfg.label,
    lang: resolvedLang,
    filters: { split, cohort_tier: tier },
    archetype_a: {
      slug: sideA.slug,
      label: sideA.label,
      headliner: sideA.headliner,
      ovr: sideA.ovr,
      era: sideA.era,
      cohort_size: sideA.cohort_size,
      metrics: sideA.metrics,
      percentiles: sideA.percentiles,
      z_scores: sideA.zScores,
    },
    archetype_b: {
      slug: sideB.slug,
      label: sideB.label,
      headliner: sideB.headliner,
      ovr: sideB.ovr,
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
    sport: cfg.label,
    sportId: cfg.id,
    lang: resolvedLang,
    sportConfig: cfg,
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

export function parseDuelFromQuery(searchString, defaultSport = 'cricket') {
  const params = new URLSearchParams(searchString || '');
  const rawSport = (params.get('sport') || '').toLowerCase();
  let sportId = SPORTS[rawSport] ? rawSport : defaultSport;

  // Backward compatibility: if no ?sport= was passed but ?a= is a valid NBA slug, treat as NBA
  if (!rawSport && params.get('a') && NBA_ARCHETYPES.some((x) => x.slug === params.get('a'))) {
    sportId = 'nba';
  }

  const cfg = getSportConfig(sportId);
  const validSlugs = new Set(cfg.archetypes.map((x) => x.slug));
  const validEras = new Set(cfg.eras.map((x) => x.id));
  const def = cfg.defaultMatchup;

  const rawLang = (params.get('lang') || '').toLowerCase();
  const lang = rawLang === 'hi' || rawLang === 'en' ? rawLang : (cfg.id === 'cricket' ? 'hi' : 'en');

  const a = validSlugs.has(params.get('a')) ? params.get('a') : def.a;
  const b = validSlugs.has(params.get('b')) ? params.get('b') : def.b;
  const eraA = validEras.has(params.get('eraA')) ? params.get('eraA') : def.eraA;
  const eraB = validEras.has(params.get('eraB')) ? params.get('eraB') : def.eraB;
  const split = params.get('split') === 'playoffs' ? 'playoffs' : 'regular';
  const tier = ['p50', 'p75', 'p90'].includes(params.get('tier')) ? params.get('tier') : 'p50';

  return { sport: cfg.id, lang, a, eraA, b, eraB, split, tier };
}

function normalizeSearch(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function buildPlayerIndex(sportId) {
  const cfg = getSportConfig(sportId);
  const byKey = new Map();

  for (const arch of cfg.archetypes) {
    for (const era of cfg.eras) {
      const e = arch.eras[era.id];
      if (!e) continue;
      for (const player of e.exemplars) {
        const key = `${normalizeSearch(player)}|${arch.slug}|${era.id}`;
        if (byKey.has(key)) continue;
        byKey.set(key, {
          sport: cfg.id,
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

  for (const entry of cfg.playerAliases) {
    const arch = getArchetype(entry.slug, cfg.id);
    const era = getEra(entry.era, cfg.id);
    const key = `${normalizeSearch(entry.name)}|${arch.slug}|${era.id}`;
    const aliasTokens = normalizeSearch(entry.aliases.join(' '));
    if (byKey.has(key)) {
      const existing = byKey.get(key);
      existing.searchTokens = `${existing.searchTokens} ${aliasTokens}`;
      continue;
    }
    byKey.set(key, {
      sport: cfg.id,
      player: entry.name,
      slug: arch.slug,
      label: arch.label,
      era: era.id,
      eraShort: era.short,
      searchTokens: normalizeSearch(`${entry.name} ${aliasTokens} ${arch.label} ${era.id}`),
    });
  }

  return Array.from(byKey.values());
}

const PLAYER_INDEXES = {
  nba: buildPlayerIndex('nba'),
  cricket: buildPlayerIndex('cricket'),
};

export function searchPlayers(query, limit = 6, sportId = 'nba') {
  const q = normalizeSearch(query);
  if (!q) return [];
  const pool = PLAYER_INDEXES[getSportConfig(sportId).id] || PLAYER_INDEXES.cricket;
  const matches = pool.filter((item) => item.searchTokens.includes(q));
  matches.sort((a, b) => {
    const aStarts = normalizeSearch(a.player).startsWith(q) ? 0 : 1;
    const bStarts = normalizeSearch(b.player).startsWith(q) ? 0 : 1;
    return aStarts - bStarts;
  });
  return matches.slice(0, limit);
}

export function computeEraTranslation(sourceSide, targetEraId, lang = 'en') {
  const cfg = getSportConfig(sourceSide.sport || 'nba');
  const allMetrics = [...cfg.metrics, ...cfg.extraMetrics];
  const targetBaseline = cfg.eraBaselines[targetEraId] || cfg.eraBaselines['2020s'];
  const projected = {};
  const deltas = {};

  for (const key of cfg.tmKeys) {
    const meta = allMetrics.find((m) => m.key === key);
    const z = sourceSide.zScores[key] ?? 0;
    const rawZ = meta && !meta.higherIsBetter ? -z : z;
    let val = targetBaseline[key] + rawZ * cfg.leagueStd[key];
    if (key === 'three_pt_rate') val = Math.max(0.5, Math.min(72, val));
    if (key === 'boundary_pct') val = Math.max(3, Math.min(48, val));
    if (key === 'econ_rate') val = Math.max(3.1, Math.min(12.5, val));
    if (key === 'impact_rating') val = Math.max(55, Math.min(99, val));
    if (key === 'sr_per_100' || key === 'pts_per_100') val = Math.max(20, val);

    const decimals = meta ? (meta.decimals ?? 1) : 1;
    projected[key] = roundTo(val, decimals);
    deltas[key] = roundTo(projected[key] - sourceSide.metrics[key], decimals);
  }

  const sameEra = sourceSide.era === targetEraId;
  let summary = '';
  if (lang === 'hi') {
    const hiName = toHindiName(sourceSide.headliner || sourceSide.shortName);
    const hiLabel = toHindiArchetype(sourceSide.slug, sourceSide.label);
    if (sameEra) {
      summary = `${toHindiEra(sourceSide.era)} के ${hiLabel} पहले से ही इसी दशक में हैं — टाइम-मशीन देखने के लिए दो अलग दशक चुनें।`;
    } else if (cfg.id === 'cricket') {
      const srSign = deltas.sr_per_100 >= 0 ? '+' : '';
      const econSign = deltas.econ_rate >= 0 ? '+' : '';
      summary = `अगर ${hiName} का ${toHindiEra(sourceSide.era)} वाला दबदबा ${toHindiEra(targetEraId)} की टी20 स्कोरिंग में लाया जाए, तो उनका अनुमानित स्ट्राइक रेट ${projected.sr_per_100} (${srSign}${deltas.sr_per_100}) और इकोनॉमी ${projected.econ_rate} (${econSign}${deltas.econ_rate}) होगी।`;
    } else {
      const ptsSign = deltas.pts_per_100 >= 0 ? '+' : '';
      const threeSign = deltas.three_pt_rate >= 0 ? '+' : '';
      summary = `अगर ${hiName} का ${toHindiEra(sourceSide.era)} वाला दबदबा ${toHindiEra(targetEraId)} की तेज़ रफ्तार में लाया जाए, तो उनके अनुमानित पॉइंट्स ${projected.pts_per_100} प्रति 100 पोज़ेशन (${ptsSign}${deltas.pts_per_100}) और थ्री-पॉइंट रेट ${projected.three_pt_rate}% (${threeSign}${deltas.three_pt_rate}%) होगा।`;
    }
  } else if (sameEra) {
    summary = `${sourceSide.era} ${pluralizeArchetype(sourceSide.label)} are already in the ${targetEraId} baseline — pick two different decades to simulate a cross-era time jump.`;
  } else if (cfg.id === 'cricket') {
    const srSign = deltas.sr_per_100 >= 0 ? '+' : '';
    const econSign = deltas.econ_rate >= 0 ? '+' : '';
    summary = `Drop ${sourceSide.shortName}'s ${sourceSide.era} dominance into ${targetEraId} T20-era scoring conditions and they project to ${projected.sr_per_100} SR (${srSign}${deltas.sr_per_100}) with ${projected.econ_rate} economy (${econSign}${deltas.econ_rate}).`;
  } else {
    const ptsSign = deltas.pts_per_100 >= 0 ? '+' : '';
    const threeSign = deltas.three_pt_rate >= 0 ? '+' : '';
    summary = `Drop a ${sourceSide.era} ${sourceSide.label}'s era dominance into ${targetEraId} pace & spacing and they project to ${projected.pts_per_100} PTS/100 (${ptsSign}${deltas.pts_per_100}) on ${projected.three_pt_rate}% 3PA rate (${threeSign}${deltas.three_pt_rate}%).`;
  }

  return {
    sportId: cfg.id,
    sourceEra: sourceSide.era,
    sourceLabel: sourceSide.label,
    targetEra: targetEraId,
    sameEra,
    projected,
    deltas,
    summary,
  };
}

export function generateVoiceoverScript(duel, duration = 15, lang = duel.lang || 'en') {
  const { sideA, sideB, score, insight, sportConfig } = duel;
  const cfg = sportConfig || getSportConfig(duel.sportId || 'nba');
  const starA = sideA.headliner || sideA.exemplars[0];
  const starB = sideB.headliner || sideB.exemplars[0];
  const isSameArch = sideA.slug === sideB.slug;

  if (lang === 'hi') {
    const hiA = toHindiName(starA);
    const hiB = toHindiName(starB);
    const eraA = toHindiEra(sideA.era);
    const eraB = toHindiEra(sideB.era);
    const lblA = toHindiArchetype(sideA.slug, sideA.label);
    const lblB = toHindiArchetype(sideB.slug, sideB.label);
    const hiInsight = duel.lang === 'hi' ? insight : generateInsight(sideA, sideB, cfg.id, 'hi');

    const leaderHi =
      score.winsA > score.winsB
        ? `${hiA} के ${eraA} वाले स्टाइल ने 6 में से ${score.winsA} स्किल्स अपने नाम किए`
        : score.winsB > score.winsA
          ? `${hiB} के ${eraB} वाले स्टाइल ने 6 में से ${score.winsB} स्किल्स अपने नाम किए`
          : `${hiA} और ${hiB} के दौर छहों स्किल्स में बिल्कुल बराबरी पर रहे`;

    let text = '';
    if (duration >= 30) {
      const hook = isSameArch
        ? `${eraA} के ${hiA} बनाम ${eraB} के ${hiB} — आखिर ${lblA} का खेल कितना बदला है?`
        : `${hiA} बनाम ${hiB} — जब ${eraA} का ${lblA}, ${eraB} के ${lblB} से भिड़े तो कौन जीतेगा?`;

      const analysis = cfg.id === 'cricket'
        ? `सिर्फ हाईलाइट्स पर बहस करने के बजाय हमने दोनों दौर के खिलाड़ियों को प्रति 100 बॉल पर बराबर किया और 6 मुख्य क्रिकेट स्किल्स में रैंक किया। रडार पर ${leaderHi}, जहाँ स्ट्राइक रेट ${sideA.metrics.sr_per_100} बनाम ${sideB.metrics.sr_per_100} और इकोनॉमी ${sideA.metrics.econ_rate} बनाम ${sideB.metrics.econ_rate} रही।`
        : `सिर्फ हाईलाइट्स पर बहस करने के बजाय हमने दोनों दौर के खिलाड़ियों को प्रति 100 पोज़ेशन पर बराबर किया और 6 मुख्य स्किल्स में रैंक किया। रडार पर ${leaderHi}, जहाँ स्कोरिंग ${sideA.metrics.pts_per_100} बनाम ${sideB.metrics.pts_per_100} रही।`;

      const ending = `और क्या आप जानते हैं? ${hiInsight} कमेंट में बताओ — आप किसे चुनोगे?`;
      text = `${hook}\n\n${analysis}\n\n${ending}`;
    } else {
      const hook = isSameArch
        ? `${hiA} बनाम ${hiB} — ${eraA} की टक्कर ${eraB} से।`
        : `${hiA} बनाम ${hiB} — ${eraA} का ${lblA} बनाम ${eraB} का ${lblB}।`;

      const analysis = cfg.id === 'cricket'
        ? `प्रति 100 बॉल की 6 क्रिकेट स्किल्स में ${leaderHi}।`
        : `पेस-एडजस्टेड 6 स्किल्स में ${leaderHi}।`;

      const ending = `क्या आप जानते हैं? ${hiInsight} आप किसे चुनोगे?`;
      text = `${hook} ${analysis} ${ending}`;
    }

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const estimatedSeconds = Math.max(8, Math.round(wordCount / 2.45));
    return { duration, lang: 'hi', text, wordCount, estimatedSeconds };
  }

  const leader =
    score.winsA > score.winsB
      ? `${sideA.shortName}'s ${sideA.era} blueprint takes ${score.winsA} of 6 skill categories`
      : score.winsB > score.winsA
        ? `${sideB.shortName}'s ${sideB.era} blueprint takes ${score.winsB} of 6 skill categories`
        : `${sideA.shortName} and ${sideB.shortName}'s eras split the six-skill radar dead even`;

  const enInsight = duel.lang === 'en' ? insight : generateInsight(sideA, sideB, cfg.id, 'en');

  let text = '';
  if (duration >= 30) {
    const hook = isSameArch
      ? `${starA} in the ${sideA.era} versus ${starB} in the ${sideB.era} — how much did the ${sideA.label} really evolve?`
      : `${starA} versus ${starB} — what happens when a ${sideA.era} ${sideA.label} clashes with a ${sideB.era} ${sideB.label}?`;

    const analysis = cfg.id === 'cricket'
      ? `Instead of arguing over highlights, we normalized every player in both eras ${cfg.unitLabel} and ranked them across six core cricket skills. On the radar, ${leader}, with a ${sideA.metrics.sr_per_100} versus ${sideB.metrics.sr_per_100} strike rate and ${sideA.metrics.econ_rate} versus ${sideB.metrics.econ_rate} economy.`
      : `Instead of arguing over highlights, we adjusted every player in both eras ${cfg.unitLabel} and ranked them across six core skills. On the radar, ${leader}, scoring ${sideA.metrics.pts_per_100} versus ${sideB.metrics.pts_per_100} per hundred possessions.`;

    const ending = `And did you know? ${enInsight} Drop who you're taking in the comments!`;
    text = `${hook}\n\n${analysis}\n\n${ending}`;
  } else {
    const hook = isSameArch
      ? `${starA} versus ${starB} — ${sideA.era} against ${sideB.era}.`
      : `${starA} versus ${starB} — ${sideA.era} ${sideA.label} against a ${sideB.era} ${sideB.label}.`;

    const analysis = cfg.id === 'cricket'
      ? `Normalized per 100 balls across six skills, ${leader}.`
      : `Pace-adjusted across six skills, ${leader}.`;
    const ending = `Did you know? ${enInsight} Who you got?`;
    text = `${hook} ${analysis} ${ending}`;
  }

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const estimatedSeconds = Math.max(8, Math.round(wordCount / 2.55));
  return { duration, lang: 'en', text, wordCount, estimatedSeconds };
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

export function generateSrtFromScript(scriptText, totalDurationSec = 16) {
  const clean = String(scriptText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';

  const words = clean.split(' ');
  const chunks = [];
  let cur = [];

  for (const w of words) {
    cur.push(w);
    const endsSentence = /[.?!—।]$/.test(w);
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
