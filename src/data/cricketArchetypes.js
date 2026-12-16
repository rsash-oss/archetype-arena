// Curated per-100-balls Cricket archetype cohort data (1990s - 2020s)
// Covers white-ball & T20-era evolution with role-adaptive 6-skill comparison modes:
//   - batting  (6 Batting skills: Batter vs Batter, All-Rounder vs Batter, Keeper vs Batter)
//   - bowling  (6 Bowling skills: Bowler vs Bowler, All-Rounder vs Bowler)
//   - keeping  (3 Batting + 3 Wicketkeeping skills: Keeper vs Keeper)
//   - allround (3 Batting + 3 Bowling skills: All-Rounder vs All-Rounder / Keeper)
//   - clash    (6 Universal Phase & Impact Battle skills: Batter/Keeper vs Bowler)

export const CRICKET_ERAS = [
  { id: '1990s', label: '1990s', short: "'90s", avgSR: 74.5, avgEcon: 4.85, avgBdry: 9.2 },
  { id: '2000s', label: '2000s', short: "'00s", avgSR: 86.2, avgEcon: 5.75, avgBdry: 11.8 },
  { id: '2010s', label: '2010s', short: "'10s", avgSR: 118.4, avgEcon: 7.45, avgBdry: 16.4 },
  { id: '2020s', label: '2020s', short: "'20s", avgSR: 138.6, avgEcon: 8.55, avgBdry: 20.6 },
];

export const CRICKET_ALL_METRICS = {
  // --- Batting skills ---
  sr_per_100: { key: 'sr_per_100', label: 'Strike Rate', short: 'SR', plainShort: 'Scoring Speed', plainLabel: 'Runs / 100 Balls', unit: '', decimals: 1, higherIsBetter: true, desc: 'Runs scored per 100 balls faced', plainDesc: 'How fast the batter scores per 100 balls (higher = more explosive)' },
  bat_avg: { key: 'bat_avg', label: 'Batting Avg', short: 'AVG', plainShort: 'Consistency', plainLabel: 'Runs / Dismissal', unit: '', decimals: 1, higherIsBetter: true, desc: 'Average runs scored per dismissal', plainDesc: 'Runs scored before getting out (higher = more dependable)' },
  boundary_pct: { key: 'boundary_pct', label: 'Boundary %', short: 'BDRY%', plainShort: 'Boundary Power', plainLabel: '4s & 6s Share', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls hit for fours or sixes', plainDesc: 'Share of balls smashed for 4s or 6s (higher = bigger boundary hitter)' },
  control_pct: { key: 'control_pct', label: 'Shot Control', short: 'CTRL%', plainShort: 'Clean Hits', plainLabel: 'Control %', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of deliveries middled cleanly without false shots', plainDesc: 'How cleanly the batter connects without edges or mishits (higher = safer)' },
  spin_sr: { key: 'spin_sr', label: 'SR vs Spin', short: 'SPIN SR', plainShort: 'Spin Mastery', plainLabel: 'Scoring vs Spin', unit: '', decimals: 1, higherIsBetter: true, desc: 'Strike rate against spin bowling in middle overs', plainDesc: 'How fast the batter scores against spinners (higher = stronger spin player)' },
  death_bat_sr: { key: 'death_bat_sr', label: 'Death Overs SR', short: 'DEATH SR', plainShort: 'Finish Power', plainLabel: 'Final Overs SR', unit: '', decimals: 1, higherIsBetter: true, desc: 'Strike rate in the final death overs', plainDesc: 'Explosive hitting rate in the closing overs (higher = deadlier finisher)' },

  // --- Bowling skills ---
  wkts_per_100: { key: 'wkts_per_100', label: 'Wicket Threat', short: 'WKT/100', plainShort: 'Wickets', plainLabel: 'Wickets / 100 Balls', unit: '', decimals: 1, higherIsBetter: true, desc: 'Wickets taken per 100 balls bowled', plainDesc: 'How often the bowler strikes per 100 balls (higher = deadlier wicket-taker)' },
  econ_rate: { key: 'econ_rate', label: 'Economy (RPO)', short: 'ECON', plainShort: 'Economy ↓', plainLabel: 'Runs / Over ↓', unit: '', decimals: 2, higherIsBetter: false, desc: 'Runs conceded per over (lower = tighter bowling)', plainDesc: 'Runs given away per 6-ball over (LOWER is better; radar flips outward)' },
  dot_pct: { key: 'dot_pct', label: 'Dot-Ball Squeeze', short: 'DOT%', plainShort: 'Dot Pressure', plainLabel: 'Scoreless Balls', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls bowled with zero runs conceded', plainDesc: 'Share of deliveries where batters cannot score (higher = strangles scoring)' },
  bowl_sr: { key: 'bowl_sr', label: 'Bowling SR ↓', short: 'B-SR ↓', plainShort: 'Strike Speed ↓', plainLabel: 'Balls / Wicket ↓', unit: '', decimals: 1, higherIsBetter: false, desc: 'Deliveries bowled per wicket taken (lower = strikes faster)', plainDesc: 'How few balls the bowler needs to take a wicket (LOWER is better)' },
  false_shot_pct: { key: 'false_shot_pct', label: 'False Shot %', short: 'FALSE%', plainShort: 'Deception', plainLabel: 'Beats & Edges %', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls inducing edges, misses, or mistimed shots', plainDesc: 'How often the bowler fools batters into edges or swings-and-misses' },
  death_econ: { key: 'death_econ', label: 'Death Econ ↓', short: 'D-ECON ↓', plainShort: 'Death Lockdown ↓', plainLabel: 'Death RPO ↓', unit: '', decimals: 2, higherIsBetter: false, desc: 'Economy rate in the final death overs (lower = stronger closer)', plainDesc: 'Runs conceded per over in the pressure-packed death overs (LOWER is better)' },

  // --- Wicketkeeping skills ---
  keep_dismissals: { key: 'keep_dismissals', label: 'Dismissals / 10M', short: 'DISM/10', plainShort: 'Glovework', plainLabel: 'Catches+Stumps', unit: '', decimals: 1, higherIsBetter: true, desc: 'Catches and stumpings effected per 10 white-ball innings', plainDesc: 'Total catches & stumpings per 10 matches behind the stumps' },
  stumping_speed: { key: 'stumping_speed', label: 'Stumping Reflex', short: 'REFLEX', plainShort: 'Quick Hands', plainLabel: 'Lightning Stump', unit: '', decimals: 0, higherIsBetter: true, desc: 'Stumping speed and standing-up-to-spin reflex rating (0–100)', plainDesc: 'How fast the keeper whips off bails and reacts up to the stumps' },
  clean_glove_pct: { key: 'clean_glove_pct', label: 'Clean Takes %', short: 'GLOVE%', plainShort: 'Safe Gloves', plainLabel: 'Clean Takes %', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of chances & tough takes gathered cleanly with minimal byes', plainDesc: 'Reliability behind the stumps — fewer drops and fewer byes conceded' },

  // --- Universal Bat-vs-Ball Phase & Impact Contest skills ---
  pp_battle: { key: 'pp_battle', label: 'Powerplay Dom.', short: 'PP IDX', plainShort: 'Powerplay', plainLabel: 'Opening Impact', unit: '', decimals: 0, higherIsBetter: true, desc: 'Era-normalized Powerplay dominance in their primary discipline (0–100)', plainDesc: 'How strongly they dominate the opening Powerplay overs in their role' },
  mid_battle: { key: 'mid_battle', label: 'Middle-Overs Grip', short: 'MID IDX', plainShort: 'Middle Overs', plainLabel: 'Mid-Game Control', unit: '', decimals: 0, higherIsBetter: true, desc: 'Era-normalized middle-overs command in their primary discipline (0–100)', plainDesc: 'Control and dominance during the crucial middle overs of an innings' },
  death_index: { key: 'death_index', label: 'Death Overs', short: 'DEATH', plainShort: 'Death Clutch', plainLabel: 'Final Overs', unit: '', decimals: 0, higherIsBetter: true, desc: 'Performance rating under maximum pressure in the closing overs (0–100)', plainDesc: 'Clutch dominance when the match is on the line in the final overs' },
  clutch_index: { key: 'clutch_index', label: 'Big-Game Nerve', short: 'CLUTCH', plainShort: 'Big-Game', plainLabel: 'Pressure Index', unit: '', decimals: 0, higherIsBetter: true, desc: 'High-leverage ICC knockout and tight-chase performance rating (0–100)', plainDesc: 'How much they raise their game in World Cups, knockouts & pressure chases' },
  discipline_ctrl: { key: 'discipline_ctrl', label: 'Craft Precision', short: 'CRAFT', plainShort: 'Precision', plainLabel: 'Skill Control', unit: '', decimals: 0, higherIsBetter: true, desc: 'Role-normalized technical precision (bat control vs bowling accuracy, 0–100)', plainDesc: 'Pure technical mastery — clean ball-striking for batters, pinpoint execution for bowlers' },
  impact_rating: { key: 'impact_rating', label: 'Match Impact', short: 'IMPACT', plainShort: 'Match Impact', plainLabel: 'Win Factor', unit: '', decimals: 0, higherIsBetter: true, desc: 'Composite win-probability impact rating per match (0–100)', plainDesc: 'Overall ability to single-handedly swing a match in their team’s favor' },
};

// Backward-compatible default 6-axis array (all-round combined)
export const CRICKET_METRIC_META = [
  CRICKET_ALL_METRICS.sr_per_100,
  CRICKET_ALL_METRICS.boundary_pct,
  CRICKET_ALL_METRICS.control_pct,
  CRICKET_ALL_METRICS.wkts_per_100,
  CRICKET_ALL_METRICS.dot_pct,
  CRICKET_ALL_METRICS.econ_rate,
];

export const CRICKET_EXTRA_METRICS = [
  CRICKET_ALL_METRICS.impact_rating,
  CRICKET_ALL_METRICS.death_index,
];

export const CRICKET_MODE_CONFIGS = {
  batting: {
    id: 'batting',
    badgeEn: 'BATTING DUEL · 6 Batting Skills',
    badgeHi: 'बैटिंग मुक़ाबला · 6 बैटिंग स्किल्स',
    cardTag: 'BATTING DUEL',
    axisKeys: ['sr_per_100', 'bat_avg', 'boundary_pct', 'control_pct', 'spin_sr', 'death_bat_sr'],
    extraKeys: ['impact_rating', 'clutch_index'],
    cardTileKeys: [
      { key: 'sr_per_100', label: 'STRIKE RATE', plain: 'SCORING', suffix: '' },
      { key: 'bat_avg', label: 'BAT AVG', plain: 'CONSISTENCY', suffix: '' },
      { key: 'boundary_pct', label: 'BOUNDARY %', plain: 'BOUNDARY', suffix: '%' },
      { key: 'death_bat_sr', label: 'DEATH SR', plain: 'FINISH SR', suffix: '' },
    ],
    tmKeys: ['sr_per_100', 'bat_avg', 'boundary_pct', 'death_bat_sr'],
  },
  bowling: {
    id: 'bowling',
    badgeEn: 'BOWLING DUEL · 6 Bowling Skills',
    badgeHi: 'बॉलिंग मुक़ाबला · 6 बॉलिंग स्किल्स',
    cardTag: 'BOWLING DUEL',
    axisKeys: ['wkts_per_100', 'econ_rate', 'dot_pct', 'bowl_sr', 'false_shot_pct', 'death_econ'],
    extraKeys: ['impact_rating', 'clutch_index'],
    cardTileKeys: [
      { key: 'wkts_per_100', label: 'WKTS / 100', plain: 'WICKETS', suffix: '' },
      { key: 'econ_rate', label: 'ECONOMY ↓', plain: 'ECONOMY ↓', suffix: '' },
      { key: 'dot_pct', label: 'DOT BALL %', plain: 'DOT %', suffix: '%' },
      { key: 'death_econ', label: 'DEATH ECON ↓', plain: 'DEATH RPO ↓', suffix: '' },
    ],
    tmKeys: ['wkts_per_100', 'econ_rate', 'dot_pct', 'death_econ'],
  },
  keeping: {
    id: 'keeping',
    badgeEn: 'KEEPER DUEL · Keeping + Batting',
    badgeHi: 'कीपर मुक़ाबला · कीपिंग + बैटिंग',
    cardTag: 'KEEPER DUEL',
    axisKeys: ['sr_per_100', 'bat_avg', 'boundary_pct', 'keep_dismissals', 'stumping_speed', 'clean_glove_pct'],
    extraKeys: ['impact_rating', 'clutch_index'],
    cardTileKeys: [
      { key: 'sr_per_100', label: 'STRIKE RATE', plain: 'SCORING', suffix: '' },
      { key: 'keep_dismissals', label: 'DISM / 10M', plain: 'GLOVEWORK', suffix: '' },
      { key: 'stumping_speed', label: 'REFLEX IDX', plain: 'QUICK HANDS', suffix: '' },
      { key: 'clean_glove_pct', label: 'CLEAN GLOVE', plain: 'SAFE GLOVES', suffix: '%' },
    ],
    tmKeys: ['sr_per_100', 'bat_avg', 'keep_dismissals', 'clean_glove_pct'],
  },
  allround: {
    id: 'allround',
    badgeEn: 'ALL-ROUND DUEL · Batting + Bowling',
    badgeHi: 'ऑलराउंड मुक़ाबला · बैटिंग + बॉलिंग',
    cardTag: 'ALL-ROUND DUEL',
    axisKeys: ['sr_per_100', 'boundary_pct', 'control_pct', 'wkts_per_100', 'dot_pct', 'econ_rate'],
    extraKeys: ['impact_rating', 'death_index'],
    cardTileKeys: [
      { key: 'sr_per_100', label: 'STRIKE RATE', plain: 'SCORING', suffix: '' },
      { key: 'boundary_pct', label: 'BOUNDARY %', plain: 'BOUNDARY', suffix: '%' },
      { key: 'wkts_per_100', label: 'WKTS / 100', plain: 'WICKETS', suffix: '' },
      { key: 'econ_rate', label: 'ECONOMY ↓', plain: 'ECONOMY ↓', suffix: '' },
    ],
    tmKeys: ['sr_per_100', 'boundary_pct', 'econ_rate', 'impact_rating'],
  },
  clash: {
    id: 'clash',
    badgeEn: 'BAT vs BALL CLASH · 6 Phase & Impact Skills',
    badgeHi: 'बैट बनाम बॉल · 6 फेज़ और इम्पैक्ट स्किल्स',
    cardTag: 'BAT vs BALL',
    axisKeys: ['pp_battle', 'mid_battle', 'death_index', 'clutch_index', 'discipline_ctrl', 'impact_rating'],
    extraKeys: ['sr_per_100', 'econ_rate'],
    cardTileKeys: [
      { key: 'pp_battle', label: 'POWERPLAY', plain: 'POWERPLAY', suffix: '' },
      { key: 'mid_battle', label: 'MID OVERS', plain: 'MID OVERS', suffix: '' },
      { key: 'death_index', label: 'DEATH CLUTCH', plain: 'DEATH CLUTCH', suffix: '' },
      { key: 'impact_rating', label: 'MATCH IMPACT', plain: 'IMPACT', suffix: '' },
    ],
    tmKeys: ['pp_battle', 'mid_battle', 'death_index', 'impact_rating'],
  },
};

export const CRICKET_LEAGUE_STD = {
  sr_per_100: 24.0,
  bat_avg: 9.2,
  boundary_pct: 5.8,
  control_pct: 7.2,
  spin_sr: 22.0,
  death_bat_sr: 26.0,
  wkts_per_100: 1.75,
  dot_pct: 12.5,
  econ_rate: 1.05,
  bowl_sr: 6.5,
  false_shot_pct: 5.4,
  death_econ: 1.35,
  keep_dismissals: 2.2,
  stumping_speed: 8.5,
  clean_glove_pct: 3.4,
  pp_battle: 8.5,
  mid_battle: 8.5,
  death_index: 9.2,
  clutch_index: 8.8,
  discipline_ctrl: 8.4,
  impact_rating: 9.0,
};

export const CRICKET_ERA_BASELINES = {
  '1990s': {
    sr_per_100: 74.5, bat_avg: 33.0, boundary_pct: 9.2, control_pct: 78.0, spin_sr: 71.0, death_bat_sr: 94.0,
    wkts_per_100: 2.3, dot_pct: 48.0, econ_rate: 4.85, bowl_sr: 36.5, false_shot_pct: 23.0, death_econ: 6.10,
    keep_dismissals: 10.6, stumping_speed: 74, clean_glove_pct: 88.5,
    pp_battle: 74, mid_battle: 74, death_index: 73, clutch_index: 74, discipline_ctrl: 75, impact_rating: 74,
  },
  '2000s': {
    sr_per_100: 86.2, bat_avg: 34.5, boundary_pct: 11.8, control_pct: 77.5, spin_sr: 84.0, death_bat_sr: 112.0,
    wkts_per_100: 2.5, dot_pct: 45.0, econ_rate: 5.75, bowl_sr: 32.5, false_shot_pct: 24.0, death_econ: 7.20,
    keep_dismissals: 11.2, stumping_speed: 77, clean_glove_pct: 89.2,
    pp_battle: 75, mid_battle: 75, death_index: 75, clutch_index: 75, discipline_ctrl: 76, impact_rating: 75,
  },
  '2010s': {
    sr_per_100: 118.4, bat_avg: 32.5, boundary_pct: 16.4, control_pct: 76.5, spin_sr: 114.0, death_bat_sr: 152.0,
    wkts_per_100: 2.8, dot_pct: 39.5, econ_rate: 7.45, bowl_sr: 24.5, false_shot_pct: 25.2, death_econ: 9.15,
    keep_dismissals: 11.8, stumping_speed: 80, clean_glove_pct: 90.0,
    pp_battle: 77, mid_battle: 77, death_index: 77, clutch_index: 77, discipline_ctrl: 77, impact_rating: 77,
  },
  '2020s': {
    sr_per_100: 138.6, bat_avg: 30.8, boundary_pct: 20.6, control_pct: 75.5, spin_sr: 132.0, death_bat_sr: 174.0,
    wkts_per_100: 3.0, dot_pct: 36.8, econ_rate: 8.55, bowl_sr: 21.8, false_shot_pct: 26.0, death_econ: 10.35,
    keep_dismissals: 12.1, stumping_speed: 81, clean_glove_pct: 90.5,
    pp_battle: 78, mid_battle: 78, death_index: 78, clutch_index: 78, discipline_ctrl: 78, impact_rating: 78,
  },
};

// Role-calibrated metric enrichment so every archetype × era carries authentic batting, bowling,
// wicketkeeping, and Bat-vs-Ball phase metrics without missing keys.
function enrichCricketArchetype(arch) {
  const disc = arch.discipline;
  const enrichedEras = {};
  for (const [eraId, eraObj] of Object.entries(arch.eras)) {
    const base = CRICKET_ERA_BASELINES[eraId];
    const m = eraObj.metrics;
    const extra = eraObj.roleMetrics || {};

    const wkts = Math.max(0.2, m.wkts_per_100);
    const derivedBowlSr = disc === 'bowler' || disc === 'allrounder'
      ? Number(Math.max(13.5, Math.min(48.0, 100 / wkts)).toFixed(1))
      : Number(Math.min(54.0, base.bowl_sr + 14.0).toFixed(1));

    const batAvgDefault = disc === 'batter' ? 42.0 : disc === 'keeper' ? 38.5 : disc === 'allrounder' ? 31.5 : 14.5;
    const spinSrDefault = Number((m.sr_per_100 * (disc === 'batter' || disc === 'keeper' ? 0.96 : 0.88)).toFixed(1));
    const deathBatDefault = Number((m.sr_per_100 * (disc === 'batter' || disc === 'keeper' || disc === 'allrounder' ? 1.24 : 1.05)).toFixed(1));
    const falseShotDefault = disc === 'bowler'
      ? Number(Math.min(39.0, base.false_shot_pct + (m.wkts_per_100 - base.wkts_per_100) * 2.8).toFixed(1))
      : disc === 'allrounder'
        ? Number((base.false_shot_pct + 0.8).toFixed(1))
        : Number((base.false_shot_pct - 6.5).toFixed(1));
    const deathEconDefault = Number((m.econ_rate + (disc === 'bowler' ? 1.15 : 1.95)).toFixed(2));

    const keepDismDefault = disc === 'keeper' ? Number((base.keep_dismissals + 1.8).toFixed(1)) : 4.2;
    const stumpSpeedDefault = disc === 'keeper' ? 88 : 52;
    const cleanGloveDefault = disc === 'keeper' ? 93.2 : 81.0;

    // Universal Bat-vs-Ball Phase & Impact Contest metrics (0-100, role-normalized)
    const disciplineCtrlDefault = disc === 'bowler'
      ? Math.round(Math.min(97, Math.max(72, 76 + (base.econ_rate - m.econ_rate) * 14 + (m.dot_pct - base.dot_pct) * 0.45)))
      : Math.round(Math.min(97, Math.max(70, m.control_pct + 4)));

    enrichedEras[eraId] = {
      ...eraObj,
      metrics: {
        ...m,
        bat_avg: extra.bat_avg ?? batAvgDefault,
        spin_sr: extra.spin_sr ?? spinSrDefault,
        death_bat_sr: extra.death_bat_sr ?? deathBatDefault,
        bowl_sr: extra.bowl_sr ?? derivedBowlSr,
        false_shot_pct: extra.false_shot_pct ?? falseShotDefault,
        death_econ: extra.death_econ ?? deathEconDefault,
        keep_dismissals: extra.keep_dismissals ?? keepDismDefault,
        stumping_speed: extra.stumping_speed ?? stumpSpeedDefault,
        clean_glove_pct: extra.clean_glove_pct ?? cleanGloveDefault,
        pp_battle: extra.pp_battle ?? 82,
        mid_battle: extra.mid_battle ?? 84,
        clutch_index: extra.clutch_index ?? Math.min(97, Math.round((m.impact_rating + m.death_index) / 2)),
        discipline_ctrl: extra.discipline_ctrl ?? disciplineCtrlDefault,
      },
    };
  }
  return { ...arch, eras: enrichedEras };
}

const RAW_CRICKET_ARCHETYPES = [
  {
    slug: 'anchor-batter',
    label: 'Anchor Batter',
    roleTag: 'Batter',
    discipline: 'batter',
    summary: 'High-control run machine who paces chases and dominates middle overs.',
    eras: {
      '1990s': {
        cohort_size: 46,
        exemplars: ['Sachin Tendulkar', 'Brian Lara', 'Michael Bevan'],
        metrics: { sr_per_100: 86.4, boundary_pct: 11.8, control_pct: 89.2, wkts_per_100: 0.8, dot_pct: 36.0, econ_rate: 5.15, impact_rating: 90, death_index: 86 },
        roleMetrics: { bat_avg: 48.6, spin_sr: 88.2, death_bat_sr: 112.4, pp_battle: 91, mid_battle: 94, clutch_index: 92, discipline_ctrl: 95 },
      },
      '2000s': {
        cohort_size: 51,
        exemplars: ['Ricky Ponting', 'Kumar Sangakkara', 'Jacques Kallis'],
        metrics: { sr_per_100: 89.5, boundary_pct: 12.6, control_pct: 88.6, wkts_per_100: 0.7, dot_pct: 35.0, econ_rate: 5.95, impact_rating: 88, death_index: 84 },
        roleMetrics: { bat_avg: 47.2, spin_sr: 87.5, death_bat_sr: 118.6, pp_battle: 86, mid_battle: 93, clutch_index: 90, discipline_ctrl: 93 },
      },
      '2010s': {
        cohort_size: 54,
        exemplars: ['Virat Kohli', 'Kane Williamson', 'Joe Root'],
        metrics: { sr_per_100: 128.4, boundary_pct: 16.8, control_pct: 90.4, wkts_per_100: 0.4, dot_pct: 31.0, econ_rate: 7.85, impact_rating: 93, death_index: 91 },
        roleMetrics: { bat_avg: 53.4, spin_sr: 124.2, death_bat_sr: 166.5, pp_battle: 85, mid_battle: 96, clutch_index: 96, discipline_ctrl: 96 },
      },
      '2020s': {
        cohort_size: 48,
        exemplars: ['Shubman Gill', 'Virat Kohli', 'Rachin Ravindra'],
        metrics: { sr_per_100: 139.2, boundary_pct: 19.4, control_pct: 89.1, wkts_per_100: 0.5, dot_pct: 30.0, econ_rate: 8.85, impact_rating: 89, death_index: 86 },
        roleMetrics: { bat_avg: 48.2, spin_sr: 133.4, death_bat_sr: 172.0, pp_battle: 87, mid_battle: 92, clutch_index: 88, discipline_ctrl: 93 },
      },
    },
  },
  {
    slug: 'death-specialist',
    label: 'Death-Overs Specialist',
    roleTag: 'Bowler',
    discipline: 'bowler',
    summary: 'Yorker-and-slower-ball tactician who closes out innings under max pressure.',
    eras: {
      '1990s': {
        cohort_size: 28,
        exemplars: ['Wasim Akram', 'Waqar Younis', 'Darren Gough'],
        metrics: { sr_per_100: 66.2, boundary_pct: 6.4, control_pct: 67.5, wkts_per_100: 5.1, dot_pct: 58.2, econ_rate: 4.18, impact_rating: 90, death_index: 93 },
        roleMetrics: { bowl_sr: 19.6, false_shot_pct: 32.4, death_econ: 5.12, pp_battle: 89, mid_battle: 86, clutch_index: 92, discipline_ctrl: 91 },
      },
      '2000s': {
        cohort_size: 33,
        exemplars: ['Lasith Malinga', 'Nathan Bracken', 'Umar Gul'],
        metrics: { sr_per_100: 68.5, boundary_pct: 7.1, control_pct: 66.8, wkts_per_100: 5.4, dot_pct: 54.6, econ_rate: 4.92, impact_rating: 91, death_index: 95 },
        roleMetrics: { bowl_sr: 18.5, false_shot_pct: 33.8, death_econ: 5.94, pp_battle: 86, mid_battle: 87, clutch_index: 93, discipline_ctrl: 90 },
      },
      '2010s': {
        cohort_size: 39,
        exemplars: ['Jasprit Bumrah', 'Mitchell Starc', 'Bhuvneshwar Kumar'],
        metrics: { sr_per_100: 76.4, boundary_pct: 8.2, control_pct: 68.0, wkts_per_100: 5.6, dot_pct: 49.8, econ_rate: 6.42, impact_rating: 93, death_index: 96 },
        roleMetrics: { bowl_sr: 17.8, false_shot_pct: 34.6, death_econ: 7.38, pp_battle: 88, mid_battle: 89, clutch_index: 94, discipline_ctrl: 93 },
      },
      '2020s': {
        cohort_size: 36,
        exemplars: ['Jasprit Bumrah', 'Matheesha Pathirana', 'Arshdeep Singh'],
        metrics: { sr_per_100: 82.0, boundary_pct: 9.1, control_pct: 69.2, wkts_per_100: 5.9, dot_pct: 48.6, econ_rate: 6.95, impact_rating: 95, death_index: 97 },
        roleMetrics: { bowl_sr: 16.9, false_shot_pct: 36.2, death_econ: 7.82, pp_battle: 90, mid_battle: 90, clutch_index: 96, discipline_ctrl: 94 },
      },
    },
  },
  {
    slug: 'powerplay-dasher',
    label: 'Powerplay Dasher',
    roleTag: 'Batter',
    discipline: 'batter',
    summary: 'Fearless opener who destroys the field restrictions in the first 6 overs.',
    eras: {
      '1990s': {
        cohort_size: 31,
        exemplars: ['Sanath Jayasuriya', 'Romesh Kaluwitharana', 'Mark Waugh'],
        metrics: { sr_per_100: 96.8, boundary_pct: 16.4, control_pct: 77.2, wkts_per_100: 1.6, dot_pct: 42.0, econ_rate: 5.05, impact_rating: 86, death_index: 79 },
        roleMetrics: { bat_avg: 33.8, spin_sr: 94.5, death_bat_sr: 118.0, pp_battle: 95, mid_battle: 81, clutch_index: 84, discipline_ctrl: 79 },
      },
      '2000s': {
        cohort_size: 38,
        exemplars: ['Virender Sehwag', 'Adam Gilchrist', 'Chris Gayle'],
        metrics: { sr_per_100: 112.4, boundary_pct: 19.2, control_pct: 76.4, wkts_per_100: 1.1, dot_pct: 39.5, econ_rate: 5.95, impact_rating: 89, death_index: 81 },
        roleMetrics: { bat_avg: 36.4, spin_sr: 116.2, death_bat_sr: 132.5, pp_battle: 96, mid_battle: 83, clutch_index: 86, discipline_ctrl: 78 },
      },
      '2010s': {
        cohort_size: 47,
        exemplars: ['David Warner', 'Rohit Sharma', 'Chris Gayle'],
        metrics: { sr_per_100: 146.2, boundary_pct: 23.8, control_pct: 79.6, wkts_per_100: 0.4, dot_pct: 32.0, econ_rate: 7.90, impact_rating: 90, death_index: 84 },
        roleMetrics: { bat_avg: 41.2, spin_sr: 140.8, death_bat_sr: 176.4, pp_battle: 94, mid_battle: 86, clutch_index: 88, discipline_ctrl: 82 },
      },
      '2020s': {
        cohort_size: 53,
        exemplars: ['Abhishek Sharma', 'Travis Head', 'Yashasvi Jaiswal'],
        metrics: { sr_per_100: 174.6, boundary_pct: 29.8, control_pct: 78.2, wkts_per_100: 0.8, dot_pct: 33.5, econ_rate: 8.70, impact_rating: 92, death_index: 86 },
        roleMetrics: { bat_avg: 35.6, spin_sr: 171.2, death_bat_sr: 188.0, pp_battle: 98, mid_battle: 85, clutch_index: 89, discipline_ctrl: 80 },
      },
    },
  },
  {
    slug: '360-innovator',
    label: '360° Shotmaker',
    roleTag: 'Batter',
    discipline: 'batter',
    summary: 'Unorthodox stroke-maker who scoops, sweeps, and manipulates every field.',
    eras: {
      '1990s': {
        cohort_size: 18,
        exemplars: ['Aravinda de Silva', 'Andy Flower', 'Saeed Anwar'],
        metrics: { sr_per_100: 88.2, boundary_pct: 13.4, control_pct: 84.5, wkts_per_100: 0.6, dot_pct: 35.0, econ_rate: 5.20, impact_rating: 85, death_index: 85 },
        roleMetrics: { bat_avg: 40.4, spin_sr: 94.8, death_bat_sr: 118.2, pp_battle: 84, mid_battle: 91, clutch_index: 89, discipline_ctrl: 88 },
      },
      '2000s': {
        cohort_size: 24,
        exemplars: ['Kevin Pietersen', 'Brendon McCullum', 'Tillakaratne Dilshan'],
        metrics: { sr_per_100: 108.6, boundary_pct: 17.5, control_pct: 81.8, wkts_per_100: 0.5, dot_pct: 34.0, econ_rate: 6.05, impact_rating: 87, death_index: 87 },
        roleMetrics: { bat_avg: 39.2, spin_sr: 114.6, death_bat_sr: 138.4, pp_battle: 86, mid_battle: 90, clutch_index: 88, discipline_ctrl: 85 },
      },
      '2010s': {
        cohort_size: 29,
        exemplars: ['AB de Villiers', 'Glenn Maxwell', 'Jos Buttler'],
        metrics: { sr_per_100: 154.8, boundary_pct: 24.6, control_pct: 85.2, wkts_per_100: 0.5, dot_pct: 32.5, econ_rate: 7.75, impact_rating: 94, death_index: 95 },
        roleMetrics: { bat_avg: 46.8, spin_sr: 156.4, death_bat_sr: 196.2, pp_battle: 88, mid_battle: 95, clutch_index: 93, discipline_ctrl: 90 },
      },
      '2020s': {
        cohort_size: 34,
        exemplars: ['Suryakumar Yadav', 'Heinrich Klaasen', 'Harry Brook'],
        metrics: { sr_per_100: 168.4, boundary_pct: 27.9, control_pct: 83.4, wkts_per_100: 0.3, dot_pct: 30.0, econ_rate: 8.90, impact_rating: 93, death_index: 94 },
        roleMetrics: { bat_avg: 41.6, spin_sr: 169.8, death_bat_sr: 198.4, pp_battle: 87, mid_battle: 96, clutch_index: 91, discipline_ctrl: 88 },
      },
    },
  },
  {
    slug: 'death-finisher',
    label: 'Death-Overs Finisher',
    roleTag: 'Batter',
    discipline: 'batter',
    summary: 'Ice-cold lower-middle-order closer built for 15-an-over chases.',
    eras: {
      '1990s': {
        cohort_size: 26,
        exemplars: ['Lance Klusener', 'Michael Bevan', 'Ajay Jadeja'],
        metrics: { sr_per_100: 94.2, boundary_pct: 13.8, control_pct: 84.0, wkts_per_100: 2.2, dot_pct: 44.5, econ_rate: 4.82, impact_rating: 88, death_index: 94 },
        roleMetrics: { bat_avg: 46.2, spin_sr: 91.2, death_bat_sr: 129.6, pp_battle: 76, mid_battle: 87, clutch_index: 94, discipline_ctrl: 87 },
      },
      '2000s': {
        cohort_size: 34,
        exemplars: ['MS Dhoni', 'Yuvraj Singh', 'Andrew Symonds'],
        metrics: { sr_per_100: 109.8, boundary_pct: 16.2, control_pct: 83.6, wkts_per_100: 1.2, dot_pct: 40.0, econ_rate: 5.82, impact_rating: 90, death_index: 95 },
        roleMetrics: { bat_avg: 47.8, spin_sr: 106.4, death_bat_sr: 146.8, pp_battle: 78, mid_battle: 88, clutch_index: 96, discipline_ctrl: 88 },
      },
      '2010s': {
        cohort_size: 42,
        exemplars: ['MS Dhoni', 'Kieron Pollard', 'Andre Russell'],
        metrics: { sr_per_100: 149.4, boundary_pct: 22.9, control_pct: 80.5, wkts_per_100: 1.6, dot_pct: 37.2, econ_rate: 7.70, impact_rating: 91, death_index: 96 },
        roleMetrics: { bat_avg: 41.4, spin_sr: 136.8, death_bat_sr: 194.5, pp_battle: 77, mid_battle: 86, clutch_index: 95, discipline_ctrl: 85 },
      },
      '2020s': {
        cohort_size: 45,
        exemplars: ['Rinku Singh', 'Nicholas Pooran', 'Tim David'],
        metrics: { sr_per_100: 166.8, boundary_pct: 26.8, control_pct: 79.8, wkts_per_100: 0.4, dot_pct: 30.5, econ_rate: 8.85, impact_rating: 90, death_index: 97 },
        roleMetrics: { bat_avg: 38.9, spin_sr: 152.4, death_bat_sr: 206.2, pp_battle: 78, mid_battle: 85, clutch_index: 94, discipline_ctrl: 84 },
      },
    },
  },
  {
    slug: 'mystery-spinner',
    label: 'Mystery Spinner',
    roleTag: 'Bowler',
    discipline: 'bowler',
    summary: 'Unreadable variations (carrom, doosra, googly) choking batters in middle overs.',
    eras: {
      '1990s': {
        cohort_size: 19,
        exemplars: ['Muttiah Muralitharan', 'Saqlain Mushtaq', 'Brad Hogg'],
        metrics: { sr_per_100: 61.0, boundary_pct: 5.8, control_pct: 66.0, wkts_per_100: 5.2, dot_pct: 59.4, econ_rate: 3.96, impact_rating: 92, death_index: 87 },
        roleMetrics: { bowl_sr: 19.2, false_shot_pct: 34.8, death_econ: 5.24, pp_battle: 84, mid_battle: 96, clutch_index: 91, discipline_ctrl: 94 },
      },
      '2000s': {
        cohort_size: 22,
        exemplars: ['Ajantha Mendis', 'Muttiah Muralitharan', 'Harbhajan Singh'],
        metrics: { sr_per_100: 66.4, boundary_pct: 6.9, control_pct: 67.2, wkts_per_100: 5.0, dot_pct: 55.8, econ_rate: 4.82, impact_rating: 89, death_index: 86 },
        roleMetrics: { bowl_sr: 20.0, false_shot_pct: 33.4, death_econ: 6.18, pp_battle: 83, mid_battle: 94, clutch_index: 88, discipline_ctrl: 91 },
      },
      '2010s': {
        cohort_size: 28,
        exemplars: ['Sunil Narine', 'Rashid Khan', 'Samuel Badree'],
        metrics: { sr_per_100: 108.5, boundary_pct: 15.2, control_pct: 71.0, wkts_per_100: 5.4, dot_pct: 51.2, econ_rate: 6.28, impact_rating: 93, death_index: 90 },
        roleMetrics: { bowl_sr: 18.5, false_shot_pct: 35.6, death_econ: 7.45, pp_battle: 89, mid_battle: 96, clutch_index: 92, discipline_ctrl: 94 },
      },
      '2020s': {
        cohort_size: 31,
        exemplars: ['Varun Chakravarthy', 'Rashid Khan', 'Noor Ahmad'],
        metrics: { sr_per_100: 104.2, boundary_pct: 14.4, control_pct: 70.4, wkts_per_100: 5.8, dot_pct: 48.9, econ_rate: 7.05, impact_rating: 93, death_index: 91 },
        roleMetrics: { bowl_sr: 17.2, false_shot_pct: 36.8, death_econ: 8.12, pp_battle: 87, mid_battle: 97, clutch_index: 92, discipline_ctrl: 93 },
      },
    },
  },
  {
    slug: 'wrist-spin-attacker',
    label: 'Wrist-Spin Striker',
    roleTag: 'Bowler',
    discipline: 'bowler',
    summary: 'Flighted leg-break & wrong-un wicket-taker breaking partnerships at will.',
    eras: {
      '1990s': {
        cohort_size: 24,
        exemplars: ['Shane Warne', 'Anil Kumble', 'Mushtaq Ahmed'],
        metrics: { sr_per_100: 69.5, boundary_pct: 7.4, control_pct: 70.2, wkts_per_100: 5.1, dot_pct: 57.6, econ_rate: 4.12, impact_rating: 92, death_index: 85 },
        roleMetrics: { bowl_sr: 19.6, false_shot_pct: 34.2, death_econ: 5.45, pp_battle: 80, mid_battle: 97, clutch_index: 95, discipline_ctrl: 93 },
      },
      '2000s': {
        cohort_size: 27,
        exemplars: ['Shane Warne', 'Shahid Afridi', 'Brad Hogg'],
        metrics: { sr_per_100: 88.2, boundary_pct: 12.1, control_pct: 70.8, wkts_per_100: 4.8, dot_pct: 52.4, econ_rate: 5.05, impact_rating: 88, death_index: 84 },
        roleMetrics: { bowl_sr: 20.8, false_shot_pct: 32.1, death_econ: 6.40, pp_battle: 79, mid_battle: 93, clutch_index: 90, discipline_ctrl: 88 },
      },
      '2010s': {
        cohort_size: 35,
        exemplars: ['Yuzvendra Chahal', 'Imran Tahir', 'Adam Zampa'],
        metrics: { sr_per_100: 74.0, boundary_pct: 7.6, control_pct: 67.5, wkts_per_100: 5.5, dot_pct: 45.8, econ_rate: 6.95, impact_rating: 88, death_index: 84 },
        roleMetrics: { bowl_sr: 18.2, false_shot_pct: 33.4, death_econ: 8.35, pp_battle: 78, mid_battle: 94, clutch_index: 87, discipline_ctrl: 87 },
      },
      '2020s': {
        cohort_size: 38,
        exemplars: ['Kuldeep Yadav', 'Adam Zampa', 'Ravi Bishnoi'],
        metrics: { sr_per_100: 82.4, boundary_pct: 8.8, control_pct: 68.8, wkts_per_100: 5.7, dot_pct: 45.2, econ_rate: 7.42, impact_rating: 90, death_index: 86 },
        roleMetrics: { bowl_sr: 17.5, false_shot_pct: 35.2, death_econ: 8.65, pp_battle: 80, mid_battle: 95, clutch_index: 90, discipline_ctrl: 89 },
      },
    },
  },
  {
    slug: 'swing-king',
    label: 'New-Ball Swing King',
    roleTag: 'Bowler',
    discipline: 'bowler',
    summary: 'Late-moving seam artist striking inside the Powerplay with hoop and seam.',
    eras: {
      '1990s': {
        cohort_size: 41,
        exemplars: ['Wasim Akram', 'Chaminda Vaas', 'Shaun Pollock'],
        metrics: { sr_per_100: 71.4, boundary_pct: 8.2, control_pct: 71.2, wkts_per_100: 4.7, dot_pct: 60.8, econ_rate: 4.02, impact_rating: 90, death_index: 88 },
        roleMetrics: { bowl_sr: 21.3, false_shot_pct: 33.6, death_econ: 5.20, pp_battle: 96, mid_battle: 87, clutch_index: 92, discipline_ctrl: 94 },
      },
      '2000s': {
        cohort_size: 44,
        exemplars: ['Zaheer Khan', 'James Anderson', 'Irfan Pathan'],
        metrics: { sr_per_100: 74.2, boundary_pct: 8.6, control_pct: 70.5, wkts_per_100: 4.6, dot_pct: 56.2, econ_rate: 4.98, impact_rating: 86, death_index: 84 },
        roleMetrics: { bowl_sr: 21.7, false_shot_pct: 31.4, death_econ: 6.32, pp_battle: 93, mid_battle: 84, clutch_index: 87, discipline_ctrl: 90 },
      },
      '2010s': {
        cohort_size: 46,
        exemplars: ['Trent Boult', 'Bhuvneshwar Kumar', 'Mitchell Starc'],
        metrics: { sr_per_100: 79.5, boundary_pct: 9.0, control_pct: 69.2, wkts_per_100: 5.0, dot_pct: 51.4, econ_rate: 6.72, impact_rating: 89, death_index: 85 },
        roleMetrics: { bowl_sr: 20.0, false_shot_pct: 32.8, death_econ: 8.15, pp_battle: 95, mid_battle: 84, clutch_index: 89, discipline_ctrl: 91 },
      },
      '2020s': {
        cohort_size: 42,
        exemplars: ['Shaheen Afridi', 'Trent Boult', 'Mohammed Siraj'],
        metrics: { sr_per_100: 84.0, boundary_pct: 9.8, control_pct: 68.6, wkts_per_100: 5.2, dot_pct: 49.4, econ_rate: 7.55, impact_rating: 89, death_index: 85 },
        roleMetrics: { bowl_sr: 19.2, false_shot_pct: 33.5, death_econ: 8.92, pp_battle: 96, mid_battle: 83, clutch_index: 88, discipline_ctrl: 89 },
      },
    },
  },
  {
    slug: 'express-enforcer',
    label: 'Express Pace Enforcer',
    roleTag: 'Bowler',
    discipline: 'bowler',
    summary: '150 kph+ firebreather intimidating top orders with raw pace and bounce.',
    eras: {
      '1990s': {
        cohort_size: 32,
        exemplars: ['Allan Donald', 'Shoaib Akhtar', 'Curtly Ambrose'],
        metrics: { sr_per_100: 64.0, boundary_pct: 6.8, control_pct: 66.4, wkts_per_100: 5.2, dot_pct: 61.4, econ_rate: 4.08, impact_rating: 91, death_index: 86 },
        roleMetrics: { bowl_sr: 19.2, false_shot_pct: 35.4, death_econ: 5.48, pp_battle: 94, mid_battle: 89, clutch_index: 90, discipline_ctrl: 89 },
      },
      '2000s': {
        cohort_size: 36,
        exemplars: ['Dale Steyn', 'Brett Lee', 'Shoaib Akhtar'],
        metrics: { sr_per_100: 71.8, boundary_pct: 8.4, control_pct: 67.8, wkts_per_100: 5.3, dot_pct: 57.2, econ_rate: 5.02, impact_rating: 91, death_index: 87 },
        roleMetrics: { bowl_sr: 18.9, false_shot_pct: 34.9, death_econ: 6.38, pp_battle: 93, mid_battle: 88, clutch_index: 90, discipline_ctrl: 89 },
      },
      '2010s': {
        cohort_size: 34,
        exemplars: ['Dale Steyn', 'Kagiso Rabada', 'Jofra Archer'],
        metrics: { sr_per_100: 84.5, boundary_pct: 10.6, control_pct: 68.5, wkts_per_100: 5.4, dot_pct: 50.2, econ_rate: 7.05, impact_rating: 89, death_index: 87 },
        roleMetrics: { bowl_sr: 18.5, false_shot_pct: 34.4, death_econ: 8.32, pp_battle: 91, mid_battle: 87, clutch_index: 89, discipline_ctrl: 87 },
      },
      '2020s': {
        cohort_size: 30,
        exemplars: ['Mark Wood', 'Mayank Yadav', 'Haris Rauf'],
        metrics: { sr_per_100: 88.0, boundary_pct: 11.0, control_pct: 67.2, wkts_per_100: 5.5, dot_pct: 47.6, econ_rate: 7.95, impact_rating: 88, death_index: 86 },
        roleMetrics: { bowl_sr: 18.2, false_shot_pct: 35.8, death_econ: 9.25, pp_battle: 90, mid_battle: 88, clutch_index: 87, discipline_ctrl: 85 },
      },
    },
  },
  {
    slug: 'seam-allrounder',
    label: 'Seam All-Rounder',
    roleTag: 'All-Rounder',
    discipline: 'allrounder',
    summary: 'Two-way match-winner hitting middle-order sixes and bowling heavy-ball overs.',
    eras: {
      '1990s': {
        cohort_size: 35,
        exemplars: ['Jacques Kallis', 'Lance Klusener', 'Chris Cairns'],
        metrics: { sr_per_100: 84.6, boundary_pct: 12.2, control_pct: 82.4, wkts_per_100: 3.6, dot_pct: 49.5, econ_rate: 4.68, impact_rating: 90, death_index: 88 },
        roleMetrics: { bat_avg: 41.2, spin_sr: 82.0, death_bat_sr: 118.4, bowl_sr: 27.8, false_shot_pct: 26.8, death_econ: 5.88, pp_battle: 84, mid_battle: 89, clutch_index: 90, discipline_ctrl: 87 },
      },
      '2000s': {
        cohort_size: 39,
        exemplars: ['Andrew Flintoff', 'Shane Watson', 'Shaun Pollock'],
        metrics: { sr_per_100: 96.4, boundary_pct: 15.1, control_pct: 80.2, wkts_per_100: 3.8, dot_pct: 47.2, econ_rate: 5.45, impact_rating: 90, death_index: 87 },
        roleMetrics: { bat_avg: 37.8, spin_sr: 93.4, death_bat_sr: 132.0, bowl_sr: 26.3, false_shot_pct: 27.6, death_econ: 6.72, pp_battle: 86, mid_battle: 88, clutch_index: 90, discipline_ctrl: 86 },
      },
      '2010s': {
        cohort_size: 44,
        exemplars: ['Hardik Pandya', 'Ben Stokes', 'Andre Russell'],
        metrics: { sr_per_100: 144.8, boundary_pct: 22.4, control_pct: 78.8, wkts_per_100: 3.9, dot_pct: 41.4, econ_rate: 7.65, impact_rating: 92, death_index: 92 },
        roleMetrics: { bat_avg: 34.6, spin_sr: 138.2, death_bat_sr: 186.4, bowl_sr: 25.6, false_shot_pct: 27.4, death_econ: 9.05, pp_battle: 84, mid_battle: 89, clutch_index: 94, discipline_ctrl: 84 },
      },
      '2020s': {
        cohort_size: 47,
        exemplars: ['Hardik Pandya', 'Nitish Kumar Reddy', 'Cameron Green'],
        metrics: { sr_per_100: 152.6, boundary_pct: 24.1, control_pct: 79.4, wkts_per_100: 4.0, dot_pct: 39.8, econ_rate: 8.35, impact_rating: 92, death_index: 92 },
        roleMetrics: { bat_avg: 33.4, spin_sr: 144.8, death_bat_sr: 192.6, bowl_sr: 25.0, false_shot_pct: 28.2, death_econ: 9.65, pp_battle: 85, mid_battle: 89, clutch_index: 94, discipline_ctrl: 85 },
      },
    },
  },
  {
    slug: 'spin-allrounder',
    label: 'Spin All-Rounder',
    roleTag: 'All-Rounder',
    discipline: 'allrounder',
    summary: 'Economical middle-overs choke specialist who accelerates with the bat.',
    eras: {
      '1990s': {
        cohort_size: 33,
        exemplars: ['Sanath Jayasuriya', 'Carl Hooper', 'Aravinda de Silva'],
        metrics: { sr_per_100: 87.4, boundary_pct: 13.0, control_pct: 81.2, wkts_per_100: 3.1, dot_pct: 48.6, econ_rate: 4.62, impact_rating: 87, death_index: 83 },
        roleMetrics: { bat_avg: 35.8, spin_sr: 89.2, death_bat_sr: 114.0, bowl_sr: 32.2, false_shot_pct: 25.4, death_econ: 5.95, pp_battle: 85, mid_battle: 90, clutch_index: 86, discipline_ctrl: 85 },
      },
      '2000s': {
        cohort_size: 38,
        exemplars: ['Yuvraj Singh', 'Shahid Afridi', 'Daniel Vettori'],
        metrics: { sr_per_100: 102.8, boundary_pct: 16.4, control_pct: 79.4, wkts_per_100: 3.4, dot_pct: 46.8, econ_rate: 5.28, impact_rating: 89, death_index: 87 },
        roleMetrics: { bat_avg: 36.2, spin_sr: 106.5, death_bat_sr: 138.2, bowl_sr: 29.4, false_shot_pct: 26.8, death_econ: 6.75, pp_battle: 83, mid_battle: 91, clutch_index: 91, discipline_ctrl: 86 },
      },
      '2010s': {
        cohort_size: 45,
        exemplars: ['Ravindra Jadeja', 'Shakib Al Hasan', 'Moeen Ali'],
        metrics: { sr_per_100: 132.4, boundary_pct: 18.8, control_pct: 81.6, wkts_per_100: 3.6, dot_pct: 43.2, econ_rate: 6.95, impact_rating: 90, death_index: 89 },
        roleMetrics: { bat_avg: 34.2, spin_sr: 129.8, death_bat_sr: 172.0, bowl_sr: 27.8, false_shot_pct: 28.4, death_econ: 8.28, pp_battle: 82, mid_battle: 93, clutch_index: 90, discipline_ctrl: 89 },
      },
      '2020s': {
        cohort_size: 49,
        exemplars: ['Axar Patel', 'Ravindra Jadeja', 'Wanindu Hasaranga'],
        metrics: { sr_per_100: 141.8, boundary_pct: 20.6, control_pct: 82.0, wkts_per_100: 4.1, dot_pct: 42.6, econ_rate: 7.45, impact_rating: 91, death_index: 90 },
        roleMetrics: { bat_avg: 33.8, spin_sr: 142.6, death_bat_sr: 178.4, bowl_sr: 24.4, false_shot_pct: 29.8, death_econ: 8.68, pp_battle: 85, mid_battle: 94, clutch_index: 92, discipline_ctrl: 90 },
      },
    },
  },
  {
    slug: 'keeper-enforcer',
    label: 'Explosive Keeper-Batter',
    roleTag: 'Keeper',
    discipline: 'keeper',
    summary: 'Counter-attacking wicketkeeper combining razor-sharp glovework with fearless hitting.',
    eras: {
      '1990s': {
        cohort_size: 22,
        exemplars: ['Adam Gilchrist', 'Andy Flower', 'Romesh Kaluwitharana'],
        metrics: { sr_per_100: 93.6, boundary_pct: 15.2, control_pct: 81.4, wkts_per_100: 0.2, dot_pct: 32.0, econ_rate: 5.30, impact_rating: 86, death_index: 84 },
        roleMetrics: { bat_avg: 38.4, spin_sr: 92.6, death_bat_sr: 119.0, keep_dismissals: 13.6, stumping_speed: 86, clean_glove_pct: 92.8, pp_battle: 89, mid_battle: 85, clutch_index: 87, discipline_ctrl: 85 },
      },
      '2000s': {
        cohort_size: 29,
        exemplars: ['Adam Gilchrist', 'MS Dhoni', 'Brendon McCullum'],
        metrics: { sr_per_100: 109.4, boundary_pct: 17.8, control_pct: 82.0, wkts_per_100: 0.2, dot_pct: 31.0, econ_rate: 6.05, impact_rating: 90, death_index: 91 },
        roleMetrics: { bat_avg: 42.6, spin_sr: 108.4, death_bat_sr: 144.2, keep_dismissals: 14.8, stumping_speed: 95, clean_glove_pct: 95.4, pp_battle: 90, mid_battle: 88, clutch_index: 93, discipline_ctrl: 88 },
      },
      '2010s': {
        cohort_size: 36,
        exemplars: ['MS Dhoni', 'Jos Buttler', 'Quinton de Kock'],
        metrics: { sr_per_100: 144.6, boundary_pct: 22.8, control_pct: 81.2, wkts_per_100: 0.2, dot_pct: 30.0, econ_rate: 7.90, impact_rating: 91, death_index: 92 },
        roleMetrics: { bat_avg: 41.8, spin_sr: 139.2, death_bat_sr: 186.0, keep_dismissals: 14.4, stumping_speed: 96, clean_glove_pct: 95.8, pp_battle: 88, mid_battle: 89, clutch_index: 94, discipline_ctrl: 88 },
      },
      '2020s': {
        cohort_size: 41,
        exemplars: ['Rishabh Pant', 'Phil Salt', 'Sanju Samson'],
        metrics: { sr_per_100: 158.4, boundary_pct: 25.6, control_pct: 80.4, wkts_per_100: 0.2, dot_pct: 29.0, econ_rate: 8.95, impact_rating: 91, death_index: 91 },
        roleMetrics: { bat_avg: 37.9, spin_sr: 158.6, death_bat_sr: 194.2, keep_dismissals: 13.8, stumping_speed: 90, clean_glove_pct: 93.4, pp_battle: 90, mid_battle: 90, clutch_index: 91, discipline_ctrl: 86 },
      },
    },
  },
];

export const CRICKET_ARCHETYPES = RAW_CRICKET_ARCHETYPES.map(enrichCricketArchetype);

// Player-first trending Cricket face-offs showcasing all 5 role-adaptive comparison modes
export const CRICKET_PRESET_DUELS = [
  {
    id: 'sachin-bumrah',
    label: "Sachin ('90s) vs. Bumrah ('20s)",
    a: 'anchor-batter',
    eraA: '1990s',
    playerA: 'Sachin Tendulkar',
    b: 'death-specialist',
    eraB: '2020s',
    playerB: 'Jasprit Bumrah',
    split: 'regular',
    tier: 'p50',
  },
  {
    id: 'kohli-sky',
    label: "Kohli ('10s) vs. SKY ('20s)",
    a: 'anchor-batter',
    eraA: '2010s',
    playerA: 'Virat Kohli',
    b: '360-innovator',
    eraB: '2020s',
    playerB: 'Suryakumar Yadav',
    split: 'regular',
    tier: 'p75',
  },
  {
    id: 'bumrah-wasim',
    label: "Bumrah ('20s) vs. Wasim ('90s)",
    a: 'death-specialist',
    eraA: '2020s',
    playerA: 'Jasprit Bumrah',
    b: 'swing-king',
    eraB: '1990s',
    playerB: 'Wasim Akram',
    split: 'regular',
    tier: 'p75',
  },
  {
    id: 'dhoni-pant',
    label: "MS Dhoni ('10s) vs. Pant ('20s)",
    a: 'keeper-enforcer',
    eraA: '2010s',
    playerA: 'MS Dhoni',
    b: 'keeper-enforcer',
    eraB: '2020s',
    playerB: 'Rishabh Pant',
    split: 'regular',
    tier: 'p75',
  },
  {
    id: 'hardik-kallis',
    label: "Hardik ('20s) vs. Kallis ('90s)",
    a: 'seam-allrounder',
    eraA: '2020s',
    playerA: 'Hardik Pandya',
    b: 'seam-allrounder',
    eraB: '1990s',
    playerB: 'Jacques Kallis',
    split: 'regular',
    tier: 'p50',
  },
  {
    id: 'sehwag-abhishek',
    label: "Sehwag ('00s) vs. Abhishek ('20s)",
    a: 'powerplay-dasher',
    eraA: '2000s',
    playerA: 'Virender Sehwag',
    b: 'powerplay-dasher',
    eraB: '2020s',
    playerB: 'Abhishek Sharma',
    split: 'regular',
    tier: 'p50',
  },
  {
    id: 'warne-rashid',
    label: "Warne ('90s) vs. Rashid ('20s)",
    a: 'wrist-spin-attacker',
    eraA: '1990s',
    playerA: 'Shane Warne',
    b: 'mystery-spinner',
    eraB: '2020s',
    playerB: 'Rashid Khan',
    split: 'regular',
    tier: 'p75',
  },
];

export const CRICKET_PLAYER_ALIASES = [
  { name: 'Sachin Tendulkar', aliases: ['sachin', 'god of cricket', 'master blaster'], slug: 'anchor-batter', era: '1990s' },
  { name: 'Virat Kohli', aliases: ['kohli', 'king kohli', 'cheeku', 'vk'], slug: 'anchor-batter', era: '2010s' },
  { name: 'Jasprit Bumrah', aliases: ['bumrah', 'boom boom', 'jassi'], slug: 'death-specialist', era: '2020s' },
  { name: 'MS Dhoni', aliases: ['dhoni', 'msd', 'thala', 'captain cool'], slug: 'keeper-enforcer', era: '2010s' },
  { name: 'Suryakumar Yadav', aliases: ['sky', 'surya'], slug: '360-innovator', era: '2020s' },
  { name: 'AB de Villiers', aliases: ['abd', 'mr 360'], slug: '360-innovator', era: '2010s' },
  { name: 'Rohit Sharma', aliases: ['rohit', 'hitman'], slug: 'powerplay-dasher', era: '2010s' },
  { name: 'Abhishek Sharma', aliases: ['abhishek'], slug: 'powerplay-dasher', era: '2020s' },
  { name: 'Yashasvi Jaiswal', aliases: ['jaiswal', 'yashasvi'], slug: 'powerplay-dasher', era: '2020s' },
  { name: 'Travis Head', aliases: ['head'], slug: 'powerplay-dasher', era: '2020s' },
  { name: 'Shubman Gill', aliases: ['gill', 'prince'], slug: 'anchor-batter', era: '2020s' },
  { name: 'Rinku Singh', aliases: ['rinku'], slug: 'death-finisher', era: '2020s' },
  { name: 'Hardik Pandya', aliases: ['hardik', 'kung fu pandya'], slug: 'seam-allrounder', era: '2020s' },
  { name: 'Rashid Khan', aliases: ['rashid'], slug: 'mystery-spinner', era: '2020s' },
  { name: 'Varun Chakravarthy', aliases: ['varun', 'cv'], slug: 'mystery-spinner', era: '2020s' },
  { name: 'Ravindra Jadeja', aliases: ['jaddu', 'sir jadeja'], slug: 'spin-allrounder', era: '2010s' },
  { name: 'Virender Sehwag', aliases: ['sehwag', 'viru'], slug: 'powerplay-dasher', era: '2000s' },
  { name: 'Shane Warne', aliases: ['warne', 'warnie'], slug: 'wrist-spin-attacker', era: '1990s' },
  { name: 'Wasim Akram', aliases: ['wasim', 'sultan of swing'], slug: 'swing-king', era: '1990s' },
  { name: 'Lasith Malinga', aliases: ['malinga', 'slinga'], slug: 'death-specialist', era: '2000s' },
  { name: 'Rishabh Pant', aliases: ['pant', 'spidey'], slug: 'keeper-enforcer', era: '2020s' },
  { name: 'Heinrich Klaasen', aliases: ['klaasen'], slug: '360-innovator', era: '2020s' },
  { name: 'Mayank Yadav', aliases: ['mayank'], slug: 'express-enforcer', era: '2020s' },
  { name: 'Nitish Kumar Reddy', aliases: ['nkr', 'nitish reddy'], slug: 'seam-allrounder', era: '2020s' },
];
