import type {
  ArchetypeDef,
  ComparisonModeConfig,
  CricketDiscipline,
  CricketModeId,
  EraId,
  EraMeta,
  MetricMeta,
  PlayerRecord,
  PresetDuel,
  SportPluginConfig,
} from '@core/types';

export const CRICKET_ERAS: EraMeta[] = [
  { id: '1970s', label: '1970s', short: "'70s", desc: 'Inaugural World Cups, 60-over red-ball ODIs, uncovered pitches, 225 par' },
  { id: '1980s', label: '1980s', short: "'80s", desc: 'West Indies pace supremacy, 1983 & 1987 Cups, 235 par totals' },
  { id: '1990s', label: '1990s', short: "'90s", desc: 'Classic 50-over era, one white ball, 250 par totals' },
  { id: '2000s', label: '2000s', short: "'00s", desc: 'Powerplay expansion, early T20 birth, 285 par totals' },
  { id: '2010s', label: '2010s', short: "'10s", desc: 'Two new balls, IPL boom, 320 ODI & 175 T20 par' },
  { id: '2020s', label: '2020s', short: "'20s", desc: 'Ultra-aggressive modern T20/white-ball, 200+ chases' },
];

export const CRICKET_ALL_METRICS: Record<string, MetricMeta> = {
  // --- Batting skills (6) ---
  sr_per_100: { key: 'sr_per_100', label: 'Strike Rate', short: 'SR', plainShort: 'Scoring Speed', plainLabel: 'Runs / 100 Balls', unit: '', decimals: 1, higherIsBetter: true, desc: 'Runs scored per 100 balls faced', plainDesc: 'How fast the batter scores per 100 balls (higher = more explosive)' },
  bat_avg: { key: 'bat_avg', label: 'Batting Avg', short: 'AVG', plainShort: 'Consistency', plainLabel: 'Runs / Dismissal', unit: '', decimals: 1, higherIsBetter: true, desc: 'Average runs scored per dismissal', plainDesc: 'Runs scored before getting out (higher = more dependable)' },
  boundary_pct: { key: 'boundary_pct', label: 'Boundary %', short: 'BDRY%', plainShort: 'Boundary Power', plainLabel: '4s & 6s Share', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls hit for fours or sixes', plainDesc: 'Share of balls smashed for 4s or 6s (higher = bigger boundary hitter)' },
  control_pct: { key: 'control_pct', label: 'Shot Control', short: 'CTRL%', plainShort: 'Clean Hits', plainLabel: 'Control %', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of deliveries middled cleanly without false shots', plainDesc: 'How cleanly the batter connects without edges or mishits (higher = safer)' },
  spin_sr: { key: 'spin_sr', label: 'SR vs Spin', short: 'SPIN SR', plainShort: 'Spin Mastery', plainLabel: 'Scoring vs Spin', unit: '', decimals: 1, higherIsBetter: true, desc: 'Strike rate against spin bowling in middle overs', plainDesc: 'How fast the batter scores against spinners (higher = stronger spin player)' },
  death_bat_sr: { key: 'death_bat_sr', label: 'Death Overs SR', short: 'DEATH SR', plainShort: 'Finish Power', plainLabel: 'Final Overs SR', unit: '', decimals: 1, higherIsBetter: true, desc: 'Strike rate in the final death overs', plainDesc: 'Explosive hitting rate in the closing overs (higher = deadlier finisher)' },

  // --- Bowling skills (6) ---
  wkts_per_100: { key: 'wkts_per_100', label: 'Wicket Threat', short: 'WKT/100', plainShort: 'Wickets', plainLabel: 'Wickets / 100 Balls', unit: '', decimals: 1, higherIsBetter: true, desc: 'Wickets taken per 100 balls bowled', plainDesc: 'How often the bowler strikes per 100 balls (higher = deadlier wicket-taker)' },
  econ_rate: { key: 'econ_rate', label: 'Economy (RPO)', short: 'ECON', plainShort: 'Economy ↓', plainLabel: 'Runs / Over ↓', unit: '', decimals: 2, higherIsBetter: false, desc: 'Runs conceded per over (lower = tighter bowling)', plainDesc: 'Runs given away per 6-ball over (LOWER is better; radar flips outward)' },
  dot_pct: { key: 'dot_pct', label: 'Dot-Ball Squeeze', short: 'DOT%', plainShort: 'Dot Pressure', plainLabel: 'Scoreless Balls', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls bowled with zero runs conceded', plainDesc: 'Share of deliveries where batters cannot score (higher = strangles scoring)' },
  bowl_sr: { key: 'bowl_sr', label: 'Bowling SR ↓', short: 'B-SR ↓', plainShort: 'Strike Speed ↓', plainLabel: 'Balls / Wicket ↓', unit: '', decimals: 1, higherIsBetter: false, desc: 'Deliveries bowled per wicket taken (lower = strikes faster)', plainDesc: 'How few balls the bowler needs to take a wicket (LOWER is better)' },
  false_shot_pct: { key: 'false_shot_pct', label: 'False Shot %', short: 'FALSE%', plainShort: 'Deception', plainLabel: 'Beats & Edges %', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls inducing edges, misses, or mistimed shots', plainDesc: 'How often the bowler fools batters into edges or swings-and-misses' },
  death_econ: { key: 'death_econ', label: 'Death Econ ↓', short: 'D-ECON ↓', plainShort: 'Death Lockdown ↓', plainLabel: 'Death RPO ↓', unit: '', decimals: 2, higherIsBetter: false, desc: 'Economy rate in the final death overs (lower = stronger closer)', plainDesc: 'Runs conceded per over in the pressure-packed death overs (LOWER is better)' },

  // --- Wicketkeeping skills (3) ---
  keep_dismissals: { key: 'keep_dismissals', label: 'Dismissals / 10M', short: 'DISM/10', plainShort: 'Glovework', plainLabel: 'Catches+Stumps', unit: '', decimals: 1, higherIsBetter: true, desc: 'Catches and stumpings effected per 10 white-ball innings', plainDesc: 'Total catches & stumpings per 10 matches behind the stumps' },
  stumping_speed: { key: 'stumping_speed', label: 'Stumping Reflex', short: 'REFLEX', plainShort: 'Quick Hands', plainLabel: 'Lightning Stump', unit: '', decimals: 0, higherIsBetter: true, desc: 'Stumping speed and standing-up-to-spin reflex rating (0–100)', plainDesc: 'How fast the keeper whips off bails and reacts up to the stumps' },
  clean_glove_pct: { key: 'clean_glove_pct', label: 'Clean Takes %', short: 'GLOVE%', plainShort: 'Safe Gloves', plainLabel: 'Clean Takes %', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of chances & tough takes gathered cleanly with minimal byes', plainDesc: 'Reliability behind the stumps — fewer drops and fewer byes conceded' },

  // --- Universal Bat-vs-Ball Phase & Impact skills (6) ---
  pp_battle: { key: 'pp_battle', label: 'Powerplay Dom.', short: 'PP IDX', plainShort: 'Powerplay', plainLabel: 'Opening Impact', unit: '', decimals: 0, higherIsBetter: true, desc: 'Era-normalized Powerplay dominance in their primary discipline (0–100)', plainDesc: 'How strongly they dominate the opening Powerplay overs in their role' },
  mid_battle: { key: 'mid_battle', label: 'Middle-Overs Grip', short: 'MID IDX', plainShort: 'Middle Overs', plainLabel: 'Mid-Game Control', unit: '', decimals: 0, higherIsBetter: true, desc: 'Era-normalized middle-overs command in their primary discipline (0–100)', plainDesc: 'Control and dominance during the crucial middle overs of an innings' },
  death_index: { key: 'death_index', label: 'Death Overs', short: 'DEATH', plainShort: 'Death Clutch', plainLabel: 'Final Overs', unit: '', decimals: 0, higherIsBetter: true, desc: 'Performance rating under maximum pressure in the closing overs (0–100)', plainDesc: 'Clutch dominance when the match is on the line in the final overs' },
  clutch_index: { key: 'clutch_index', label: 'Big-Game Nerve', short: 'CLUTCH', plainShort: 'Big-Game', plainLabel: 'Pressure Index', unit: '', decimals: 0, higherIsBetter: true, desc: 'High-leverage ICC knockout and tight-chase performance rating (0–100)', plainDesc: 'How much they raise their game in World Cups, knockouts & pressure chases' },
  discipline_ctrl: { key: 'discipline_ctrl', label: 'Craft Precision', short: 'CRAFT', plainShort: 'Precision', plainLabel: 'Skill Control', unit: '', decimals: 0, higherIsBetter: true, desc: 'Role-normalized technical precision (bat control vs bowling accuracy, 0–100)', plainDesc: 'Pure technical mastery — clean ball-striking for batters, pinpoint execution for bowlers' },
  impact_rating: { key: 'impact_rating', label: 'Match Impact', short: 'IMPACT', plainShort: 'Match Impact', plainLabel: 'Win Factor', unit: '', decimals: 0, higherIsBetter: true, desc: 'Composite win-probability impact rating per match (0–100)', plainDesc: 'Overall ability to single-handedly swing a match in their team’s favor' },
};

export const CRICKET_MODE_CONFIGS: Record<CricketModeId, ComparisonModeConfig> = {
  batting: {
    id: 'batting',
    badgeEn: 'BATTING DUEL · 6 Pure Batting Skills',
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
    badgeEn: 'BOWLING DUEL · 6 Pure Bowling Skills',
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
    badgeEn: 'KEEPER DUEL · Batting + Wicketkeeping Skills',
    badgeHi: 'कीपर मुक़ाबला · बैटिंग + कीपिंग स्किल्स',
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
    badgeEn: 'ALL-ROUND DUEL · Batting + Bowling Combined',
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

export const CRICKET_LEAGUE_STD: Record<string, number> = {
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

export const CRICKET_ERA_BASELINES: Record<EraId, Record<string, number>> = {
  '1970s': {
    sr_per_100: 63.5, bat_avg: 30.8, boundary_pct: 6.8, control_pct: 79.0, spin_sr: 60.5, death_bat_sr: 79.0,
    wkts_per_100: 2.15, dot_pct: 53.5, econ_rate: 4.10, bowl_sr: 39.5, false_shot_pct: 22.0, death_econ: 5.25,
    keep_dismissals: 9.8, stumping_speed: 71, clean_glove_pct: 87.2,
    pp_battle: 72, mid_battle: 72, death_index: 71, clutch_index: 72, discipline_ctrl: 74, impact_rating: 72,
  },
  '1980s': {
    sr_per_100: 68.8, bat_avg: 32.0, boundary_pct: 7.9, control_pct: 78.6, spin_sr: 65.5, death_bat_sr: 86.5,
    wkts_per_100: 2.22, dot_pct: 51.0, econ_rate: 4.45, bowl_sr: 38.0, false_shot_pct: 22.5, death_econ: 5.65,
    keep_dismissals: 10.2, stumping_speed: 73, clean_glove_pct: 88.0,
    pp_battle: 73, mid_battle: 73, death_index: 72, clutch_index: 73, discipline_ctrl: 75, impact_rating: 73,
  },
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

export const CRICKET_ARCHETYPES: ArchetypeDef[] = [
  { slug: 'anchor-batter', label: 'Anchor Batter', hiLabel: 'एंकर बैटर', roleTag: 'Batter', discipline: 'batter', summary: 'High-control run machine who paces chases and dominates middle overs.' },
  { slug: 'powerplay-dasher', label: 'Powerplay Dasher', hiLabel: 'पॉवरप्ले डैशर', roleTag: 'Opener', discipline: 'batter', summary: 'Fearless opener who dismantles fielding restrictions inside the first 6 overs.' },
  { slug: '360-innovator', label: '360° Innovator', hiLabel: '360° इनोवेटर', roleTag: 'Middle-Order', discipline: 'batter', summary: 'Unorthodox shot-maker who manipulates every corner of the ground.' },
  { slug: 'death-finisher', label: 'Death Finisher', hiLabel: 'डेथ फिनिशर', roleTag: 'Finisher', discipline: 'batter', summary: 'Ice-cold lower-middle batter built to clear ropes in the final 4 overs.' },
  { slug: 'keeper-enforcer', label: 'Wicketkeeper-Batter', hiLabel: 'कीपर-बैटर', roleTag: 'Wicketkeeper', discipline: 'keeper', summary: 'Lightning-fast glovework combined with match-turning white-ball batting.' },
  { slug: 'death-specialist', label: 'Death-Overs Specialist', hiLabel: 'डेथ-ओवर स्पेशलिस्ट', roleTag: 'Death Bowler', discipline: 'bowler', summary: 'Pinpoint yorker & slower-ball closer who strangles chases in overs 16–20.' },
  { slug: 'swing-king', label: 'Swing & Seam King', hiLabel: 'स्विंग किंग', roleTag: 'Seam Bowler', discipline: 'bowler', summary: 'New-ball craftsman and reverse-swing artist who breaks top orders early.' },
  { slug: 'express-enforcer', label: 'Express Pace Enforcer', hiLabel: 'एक्सप्रेस पेसर', roleTag: 'Express Pacer', discipline: 'bowler', summary: '145–155 km/h enforcer generating raw bounce, hurry, and false shots.' },
  { slug: 'wrist-spin-attacker', label: 'Wrist-Spin Attacker', hiLabel: 'रिस्ट स्पिनर', roleTag: 'Leg-Spinner', discipline: 'bowler', summary: 'Aggressive leg-spin/googly strike bowler breaking partnerships in middle overs.' },
  { slug: 'mystery-spinner', label: 'Mystery Spinner', hiLabel: 'मिस्ट्री स्पिनर', roleTag: 'Mystery Spin', discipline: 'bowler', summary: 'Carrom ball, doosra & unreadable variations locking down runs across phases.' },
  { slug: 'seam-allrounder', label: 'Pace All-Rounder', hiLabel: 'पेस ऑलराउंडर', roleTag: 'Seam All-Rounder', discipline: 'allrounder', summary: 'Two-way match-winner delivering clutch overs with seam and explosive middle-order runs.' },
  { slug: 'spin-allrounder', label: 'Spin All-Rounder', hiLabel: 'स्पिन ऑलराउंडर', roleTag: 'Spin All-Rounder', discipline: 'allrounder', summary: 'Economical middle-overs spin plus sharp lower-order acceleration and elite fielding.' },
];

interface RawCricketPlayer {
  id: string;
  name: string;
  hiName: string;
  shortName: string;
  initials: string;
  arch: string;
  era: EraId;
  team: string;
  tagline: string;
  aliases?: string[];
  m: Partial<Record<string, number>>;
}

function makeCricketPlayer(p: RawCricketPlayer): PlayerRecord {
  const arch = CRICKET_ARCHETYPES.find((a) => a.slug === p.arch) || CRICKET_ARCHETYPES[0];
  const disc: CricketDiscipline = arch.discipline || 'batter';
  const base = CRICKET_ERA_BASELINES[p.era];
  const m = p.m;

  const sr = m.sr_per_100 ?? (disc === 'bowler' ? Number((base.sr_per_100 * 0.48).toFixed(1)) : base.sr_per_100);
  const batAvg = m.bat_avg ?? (disc === 'batter' ? 42.0 : disc === 'keeper' ? 37.5 : disc === 'allrounder' ? 31.0 : 12.5);
  const bdry = m.boundary_pct ?? (disc === 'bowler' ? Number((base.boundary_pct * 0.55).toFixed(1)) : base.boundary_pct);
  const ctrl = m.control_pct ?? (disc === 'bowler' ? 63.0 : 81.5);
  const spinSr = m.spin_sr ?? Number((sr * (disc === 'batter' || disc === 'keeper' ? 0.96 : 0.88)).toFixed(1));
  const deathBat = m.death_bat_sr ?? Number((sr * (disc === 'batter' || disc === 'keeper' || disc === 'allrounder' ? 1.24 : 1.05)).toFixed(1));

  const wkts = m.wkts_per_100 ?? (disc === 'bowler' ? 3.8 : disc === 'allrounder' ? 2.8 : 0.25);
  const econ = m.econ_rate ?? (disc === 'bowler' ? Number((base.econ_rate - 0.75).toFixed(2)) : Number((base.econ_rate + 1.25).toFixed(2)));
  const dot = m.dot_pct ?? (disc === 'bowler' ? Number((base.dot_pct + 7.5).toFixed(1)) : Number((base.dot_pct - 10).toFixed(1)));
  const bowlSr = m.bowl_sr ?? (disc === 'bowler' || disc === 'allrounder'
    ? Number(Math.max(13.0, Math.min(48.0, 100 / Math.max(0.5, wkts))).toFixed(1))
    : Number(Math.min(54.0, base.bowl_sr + 14).toFixed(1)));
  const falseShot = m.false_shot_pct ?? (disc === 'bowler'
    ? Number(Math.min(41.0, base.false_shot_pct + (wkts - base.wkts_per_100) * 3.1).toFixed(1))
    : disc === 'allrounder'
      ? Number((base.false_shot_pct + 1.2).toFixed(1))
      : Number((base.false_shot_pct - 6.5).toFixed(1)));
  const deathEcon = m.death_econ ?? Number((econ + (disc === 'bowler' ? 1.12 : 1.95)).toFixed(2));

  const keepDism = m.keep_dismissals ?? (disc === 'keeper' ? Number((base.keep_dismissals + 1.6).toFixed(1)) : 3.8);
  const stumpSpd = m.stumping_speed ?? (disc === 'keeper' ? 86 : 50);
  const cleanGlove = m.clean_glove_pct ?? (disc === 'keeper' ? 92.8 : 80.5);

  const impact = m.impact_rating ?? 86;
  const deathIdx = m.death_index ?? 84;
  const pp = m.pp_battle ?? 84;
  const mid = m.mid_battle ?? 85;
  const clutch = m.clutch_index ?? Math.min(98, Math.round((impact + deathIdx) / 2));
  const craft = m.discipline_ctrl ?? (disc === 'bowler'
    ? Math.round(Math.min(98, Math.max(74, 78 + (base.econ_rate - econ) * 14 + (dot - base.dot_pct) * 0.42)))
    : Math.round(Math.min(98, Math.max(72, ctrl + 4))));

  return {
    id: p.id,
    name: p.name,
    hiName: p.hiName,
    shortName: p.shortName,
    initials: p.initials,
    sport: 'cricket',
    archetypeSlug: p.arch,
    era: p.era,
    countryOrTeam: p.team,
    roleLabel: arch.roleTag,
    discipline: disc,
    tagline: p.tagline,
    aliases: p.aliases,
    metrics: {
      sr_per_100: sr,
      bat_avg: batAvg,
      boundary_pct: bdry,
      control_pct: ctrl,
      spin_sr: spinSr,
      death_bat_sr: deathBat,
      wkts_per_100: wkts,
      econ_rate: econ,
      dot_pct: dot,
      bowl_sr: bowlSr,
      false_shot_pct: falseShot,
      death_econ: deathEcon,
      keep_dismissals: keepDism,
      stumping_speed: stumpSpd,
      clean_glove_pct: cleanGlove,
      pp_battle: pp,
      mid_battle: mid,
      death_index: deathIdx,
      clutch_index: clutch,
      discipline_ctrl: craft,
      impact_rating: impact,
    },
  };
}

// 84 Elaborative, Player-Specific Cricket Profiles across all 12 roles & 4 eras
const RAW_CRICKET_PLAYERS: RawCricketPlayer[] = [
  // ==================== ANCHOR BATTERS (11) ====================
  { id: 'sachin-tendulkar', name: 'Sachin Tendulkar', hiName: 'सचिन तेंदुलकर', shortName: 'Sachin', initials: 'ST', arch: 'anchor-batter', era: '1990s', team: 'India', tagline: 'Master Blaster · 1990s Desert Storm peak', aliases: ['Master Blaster', 'Little Master', 'SRT'], m: { sr_per_100: 88.6, bat_avg: 49.4, boundary_pct: 12.6, control_pct: 90.4, spin_sr: 91.5, death_bat_sr: 116.8, pp_battle: 94, mid_battle: 95, death_index: 88, clutch_index: 94, discipline_ctrl: 96, impact_rating: 94 } },
  { id: 'brian-lara', name: 'Brian Lara', hiName: 'ब्रायन लारा', shortName: 'Lara', initials: 'BL', arch: 'anchor-batter', era: '1990s', team: 'West Indies', tagline: 'Prince of Trinidad · Effortless gap-piercing genius', aliases: ['Prince'], m: { sr_per_100: 81.2, bat_avg: 46.8, boundary_pct: 11.4, control_pct: 88.8, spin_sr: 89.4, death_bat_sr: 108.0, pp_battle: 86, mid_battle: 93, death_index: 84, clutch_index: 89, discipline_ctrl: 94, impact_rating: 90 } },
  { id: 'ricky-ponting', name: 'Ricky Ponting', hiName: 'रिकी पोंटिंग', shortName: 'Ponting', initials: 'RP', arch: 'anchor-batter', era: '2000s', team: 'Australia', tagline: 'Punter · Fierce pull-shot World Cup final commander', aliases: ['Punter'], m: { sr_per_100: 84.8, bat_avg: 45.2, boundary_pct: 12.2, control_pct: 87.6, spin_sr: 83.2, death_bat_sr: 118.4, pp_battle: 88, mid_battle: 91, death_index: 87, clutch_index: 96, discipline_ctrl: 91, impact_rating: 91 } },
  { id: 'rahul-dravid', name: 'Rahul Dravid', hiName: 'राहुल द्रविड़', shortName: 'Dravid', initials: 'RD', arch: 'anchor-batter', era: '2000s', team: 'India', tagline: 'The Wall · Ice-calm innings builder & crisis stabilizer', aliases: ['The Wall', 'Jammy'], m: { sr_per_100: 74.2, bat_avg: 42.4, boundary_pct: 8.6, control_pct: 92.6, spin_sr: 76.5, death_bat_sr: 101.2, pp_battle: 79, mid_battle: 90, death_index: 80, clutch_index: 88, discipline_ctrl: 96, impact_rating: 85 } },
  { id: 'sourav-ganguly', name: 'Sourav Ganguly', hiName: 'सौरव गांगुली', shortName: 'Ganguly', initials: 'SG', arch: 'anchor-batter', era: '2000s', team: 'India', tagline: 'Dada · Off-side God & fearless spinner step-out hitter', aliases: ['Dada', 'Prince of Kolkata'], m: { sr_per_100: 77.8, bat_avg: 43.1, boundary_pct: 11.1, control_pct: 85.4, spin_sr: 87.4, death_bat_sr: 105.0, pp_battle: 87, mid_battle: 88, death_index: 80, clutch_index: 89, discipline_ctrl: 88, impact_rating: 87 } },
  { id: 'virat-kohli', name: 'Virat Kohli', hiName: 'विराट कोहली', shortName: 'Kohli', initials: 'VK', arch: 'anchor-batter', era: '2010s', team: 'India', tagline: 'Chase Master · Highest-control run-chase machine in history', aliases: ['King Kohli', 'Chase Master', 'Cheeku'], m: { sr_per_100: 131.6, bat_avg: 58.2, boundary_pct: 16.8, control_pct: 91.6, spin_sr: 124.2, death_bat_sr: 168.5, pp_battle: 89, mid_battle: 96, death_index: 93, clutch_index: 97, discipline_ctrl: 96, impact_rating: 95 } },
  { id: 'kane-williamson', name: 'Kane Williamson', hiName: 'केन विलियमसन', shortName: 'Kane', initials: 'KW', arch: 'anchor-batter', era: '2010s', team: 'New Zealand', tagline: 'Silky late-cut surgeon & knockout composure leader', aliases: ['Steady the Ship'], m: { sr_per_100: 114.2, bat_avg: 47.6, boundary_pct: 13.4, control_pct: 91.2, spin_sr: 112.6, death_bat_sr: 141.0, pp_battle: 82, mid_battle: 92, death_index: 83, clutch_index: 91, discipline_ctrl: 95, impact_rating: 87 } },
  { id: 'joe-root', name: 'Joe Root', hiName: 'जो रूट', shortName: 'Root', initials: 'JR', arch: 'anchor-batter', era: '2010s', team: 'England', tagline: 'Elite strike-rotator & sweep-shot specialist', m: { sr_per_100: 116.8, bat_avg: 49.1, boundary_pct: 13.8, control_pct: 90.6, spin_sr: 119.5, death_bat_sr: 142.4, pp_battle: 82, mid_battle: 92, death_index: 82, clutch_index: 87, discipline_ctrl: 94, impact_rating: 87 } },
  { id: 'steve-smith', name: 'Steve Smith', hiName: 'स्टीव स्मिथ', shortName: 'Smith', initials: 'SS', arch: 'anchor-batter', era: '2010s', team: 'Australia', tagline: 'Hand-eye wizard with relentless leg-side manipulation', m: { sr_per_100: 118.4, bat_avg: 44.8, boundary_pct: 14.2, control_pct: 89.2, spin_sr: 121.0, death_bat_sr: 148.2, pp_battle: 83, mid_battle: 91, death_index: 84, clutch_index: 92, discipline_ctrl: 93, impact_rating: 88 } },
  { id: 'shubman-gill', name: 'Shubman Gill', hiName: 'शुभमन गिल', shortName: 'Gill', initials: 'SG', arch: 'anchor-batter', era: '2020s', team: 'India', tagline: 'Prince · Effortless lofted extra-cover timer in modern white-ball', aliases: ['Prince'], m: { sr_per_100: 138.4, bat_avg: 53.6, boundary_pct: 19.6, control_pct: 87.2, spin_sr: 135.4, death_bat_sr: 171.2, pp_battle: 90, mid_battle: 91, death_index: 86, clutch_index: 86, discipline_ctrl: 91, impact_rating: 89 } },
  { id: 'babar-azam', name: 'Babar Azam', hiName: 'बाबर आज़म', shortName: 'Babar', initials: 'BA', arch: 'anchor-batter', era: '2020s', team: 'Pakistan', tagline: 'Textbook cover-drive technician & consistent top-order anchor', m: { sr_per_100: 129.2, bat_avg: 48.8, boundary_pct: 16.4, control_pct: 88.6, spin_sr: 121.8, death_bat_sr: 152.0, pp_battle: 85, mid_battle: 89, death_index: 81, clutch_index: 82, discipline_ctrl: 92, impact_rating: 86 } },

  // ==================== POWERPLAY DASHERS (10) ====================
  { id: 'sanath-jayasuriya', name: 'Sanath Jayasuriya', hiName: 'सनथ जयसूर्या', shortName: 'Jayasuriya', initials: 'SJ', arch: 'powerplay-dasher', era: '1990s', team: 'Sri Lanka', tagline: '1996 World Cup pioneer who invented Powerplay carnage', aliases: ['Matara Mauler'], m: { sr_per_100: 96.4, bat_avg: 34.8, boundary_pct: 16.4, control_pct: 77.6, spin_sr: 94.2, death_bat_sr: 118.0, pp_battle: 96, mid_battle: 83, death_index: 81, clutch_index: 90, discipline_ctrl: 81, impact_rating: 91 } },
  { id: 'virender-sehwag', name: 'Virender Sehwag', hiName: 'वीरेंद्र सहवाग', shortName: 'Sehwag', initials: 'VS', arch: 'powerplay-dasher', era: '2000s', team: 'India', tagline: 'Nawab of Najafgarh · Zero footwork, maximum first-ball fear', aliases: ['Viru', 'Nawab of Najafgarh'], m: { sr_per_100: 108.6, bat_avg: 37.2, boundary_pct: 19.4, control_pct: 78.2, spin_sr: 112.4, death_bat_sr: 128.0, pp_battle: 96, mid_battle: 86, death_index: 82, clutch_index: 88, discipline_ctrl: 82, impact_rating: 91 } },
  { id: 'chris-gayle', name: 'Chris Gayle', hiName: 'क्रिस गेल', shortName: 'Gayle', initials: 'CG', arch: 'powerplay-dasher', era: '2010s', team: 'West Indies', tagline: 'Universe Boss · Stand-and-deliver six-hitting juggernaut', aliases: ['Universe Boss'], m: { sr_per_100: 148.2, bat_avg: 38.6, boundary_pct: 25.4, control_pct: 77.8, spin_sr: 141.6, death_bat_sr: 186.4, pp_battle: 94, mid_battle: 89, death_index: 91, clutch_index: 89, discipline_ctrl: 82, impact_rating: 92 } },
  { id: 'rohit-sharma', name: 'Rohit Sharma', hiName: 'रोहित शर्मा', shortName: 'Rohit', initials: 'RS', arch: 'powerplay-dasher', era: '2020s', team: 'India', tagline: 'Hitman · Effortless pull-shot sixes & selfless Powerplay tempo setter', aliases: ['Hitman', 'Ro'], m: { sr_per_100: 152.4, bat_avg: 44.2, boundary_pct: 24.8, control_pct: 83.4, spin_sr: 146.0, death_bat_sr: 189.2, pp_battle: 96, mid_battle: 91, death_index: 90, clutch_index: 94, discipline_ctrl: 89, impact_rating: 93 } },
  { id: 'david-warner', name: 'David Warner', hiName: 'डेविड वॉर्नर', shortName: 'Warner', initials: 'DW', arch: 'powerplay-dasher', era: '2010s', team: 'Australia', tagline: 'Switch-hit & cut-shot IPL/T20 WC winning opener', m: { sr_per_100: 141.8, bat_avg: 42.6, boundary_pct: 22.1, control_pct: 82.8, spin_sr: 138.4, death_bat_sr: 174.5, pp_battle: 93, mid_battle: 88, death_index: 85, clutch_index: 90, discipline_ctrl: 87, impact_rating: 90 } },
  { id: 'abhishek-sharma', name: 'Abhishek Sharma', hiName: 'अभिषेक शर्मा', shortName: 'Abhishek', initials: 'AS', arch: 'powerplay-dasher', era: '2020s', team: 'India', tagline: '2025–26 T20 phenomenon · 190+ SR clean bat-swing destroyer', aliases: ['Abhi'], m: { sr_per_100: 189.6, bat_avg: 34.4, boundary_pct: 32.8, control_pct: 77.6, spin_sr: 194.2, death_bat_sr: 204.5, pp_battle: 98, mid_battle: 90, death_index: 89, clutch_index: 86, discipline_ctrl: 83, impact_rating: 92 } },
  { id: 'travis-head', name: 'Travis Head', hiName: 'ट्रैविस हेड', shortName: 'Head', initials: 'TH', arch: 'powerplay-dasher', era: '2020s', team: 'Australia', tagline: 'Big-match wrecker · Relentless Powerplay & ICC Finals blaster', m: { sr_per_100: 168.4, bat_avg: 41.2, boundary_pct: 28.6, control_pct: 79.8, spin_sr: 158.0, death_bat_sr: 192.0, pp_battle: 97, mid_battle: 89, death_index: 88, clutch_index: 96, discipline_ctrl: 85, impact_rating: 93 } },
  { id: 'yashasvi-jaiswal', name: 'Yashasvi Jaiswal', hiName: 'यशस्वी जायसवाल', shortName: 'Jaiswal', initials: 'YJ', arch: 'powerplay-dasher', era: '2020s', team: 'India', tagline: 'Fearless left-hander attacking pace & spin from ball one', aliases: ['Jaisball'], m: { sr_per_100: 164.2, bat_avg: 38.4, boundary_pct: 27.9, control_pct: 80.6, spin_sr: 162.5, death_bat_sr: 188.0, pp_battle: 95, mid_battle: 88, death_index: 85, clutch_index: 86, discipline_ctrl: 85, impact_rating: 90 } },
  { id: 'phil-salt', name: 'Phil Salt', hiName: 'फिल सॉल्ट', shortName: 'Salt', initials: 'PS', arch: 'powerplay-dasher', era: '2020s', team: 'England', tagline: 'Explosive right-handed T20 Powerplay enforcer', m: { sr_per_100: 166.8, bat_avg: 35.1, boundary_pct: 28.2, control_pct: 78.4, spin_sr: 154.0, death_bat_sr: 184.0, pp_battle: 95, mid_battle: 85, death_index: 84, clutch_index: 85, discipline_ctrl: 82, impact_rating: 88 } },
  { id: 'matthew-hayden', name: 'Matthew Hayden', hiName: 'मैथ्यू हेडन', shortName: 'Hayden', initials: 'MH', arch: 'powerplay-dasher', era: '2000s', team: 'Australia', tagline: 'Walking down the pitch to 145 km/h bowlers in the 2000s', aliases: ['Haydos'], m: { sr_per_100: 87.2, bat_avg: 44.6, boundary_pct: 13.6, control_pct: 84.5, spin_sr: 91.2, death_bat_sr: 116.5, pp_battle: 91, mid_battle: 89, death_index: 83, clutch_index: 91, discipline_ctrl: 88, impact_rating: 89 } },

  // ==================== 360° INNOVATORS (6) ====================
  { id: 'suryakumar-yadav', name: 'Suryakumar Yadav', hiName: 'सूर्यकुमार यादव', shortName: 'SKY', initials: 'SKY', arch: '360-innovator', era: '2020s', team: 'India', tagline: 'Mr. 360 T20I · Unstoppable scoop, whip & fine-leg dominance', aliases: ['SKY', 'Mr 360'], m: { sr_per_100: 171.4, bat_avg: 42.8, boundary_pct: 27.6, control_pct: 84.8, spin_sr: 168.4, death_bat_sr: 204.2, pp_battle: 91, mid_battle: 97, death_index: 95, clutch_index: 90, discipline_ctrl: 92, impact_rating: 94 } },
  { id: 'ab-de-villiers', name: 'AB de Villiers', hiName: 'एबी डिविलियर्स', shortName: 'ABD', initials: 'ABD', arch: '360-innovator', era: '2010s', team: 'South Africa', tagline: 'Original Mr. 360 · Fastest ODI 50/100/150 & unmatched versatility', aliases: ['ABD', 'Mr 360'], m: { sr_per_100: 151.8, bat_avg: 53.5, boundary_pct: 24.2, control_pct: 88.4, spin_sr: 149.2, death_bat_sr: 202.8, pp_battle: 90, mid_battle: 97, death_index: 97, clutch_index: 92, discipline_ctrl: 95, impact_rating: 96 } },
  { id: 'glenn-maxwell', name: 'Glenn Maxwell', hiName: 'ग्लेन मैक्सवेल', shortName: 'Maxwell', initials: 'GM', arch: '360-innovator', era: '2020s', team: 'Australia', tagline: 'Big Show · Reverse-sweep chaos & 201* on one leg miracle', aliases: ['Big Show', 'Maxi'], m: { sr_per_100: 158.6, bat_avg: 33.8, boundary_pct: 26.2, control_pct: 77.2, spin_sr: 164.8, death_bat_sr: 194.6, pp_battle: 85, mid_battle: 92, death_index: 93, clutch_index: 92, discipline_ctrl: 82, impact_rating: 91 } },
  { id: 'kevin-pietersen', name: 'Kevin Pietersen', hiName: 'केविन पीटरसन', shortName: 'KP', initials: 'KP', arch: '360-innovator', era: '2000s', team: 'England', tagline: 'Switch-hit pioneer who changed white-ball batting angles', aliases: ['KP'], m: { sr_per_100: 96.8, bat_avg: 41.2, boundary_pct: 15.2, control_pct: 83.0, spin_sr: 102.4, death_bat_sr: 132.5, pp_battle: 84, mid_battle: 91, death_index: 88, clutch_index: 90, discipline_ctrl: 87, impact_rating: 89 } },
  { id: 'tilak-varma', name: 'Tilak Varma', hiName: 'तिलक वर्मा', shortName: 'Tilak', initials: 'TV', arch: '360-innovator', era: '2020s', team: 'India', tagline: 'Rising left-handed T20 No.3 with crisp ramps & spin dominance', m: { sr_per_100: 156.2, bat_avg: 44.6, boundary_pct: 23.4, control_pct: 84.2, spin_sr: 159.0, death_bat_sr: 188.4, pp_battle: 87, mid_battle: 92, death_index: 89, clutch_index: 87, discipline_ctrl: 88, impact_rating: 89 } },
  { id: 'aravinda-de-silva', name: 'Aravinda de Silva', hiName: 'अरविंदा डी सिल्वा', shortName: 'Aravinda', initials: 'AD', arch: '360-innovator', era: '1990s', team: 'Sri Lanka', tagline: '1996 World Cup Final century hero & original wristy innovator', m: { sr_per_100: 84.5, bat_avg: 38.4, boundary_pct: 12.1, control_pct: 85.8, spin_sr: 90.6, death_bat_sr: 112.0, pp_battle: 82, mid_battle: 91, death_index: 86, clutch_index: 95, discipline_ctrl: 90, impact_rating: 89 } },

  // ==================== DEATH FINISHERS (7) ====================
  { id: 'michael-bevan', name: 'Michael Bevan', hiName: 'माइकल बेवन', shortName: 'Bevan', initials: 'MB', arch: 'death-finisher', era: '1990s', team: 'Australia', tagline: 'Original ODI Finisher · 53.6 average & last-ball chase surgeon', m: { sr_per_100: 76.4, bat_avg: 53.6, boundary_pct: 8.8, control_pct: 91.4, spin_sr: 79.2, death_bat_sr: 112.6, pp_battle: 76, mid_battle: 92, death_index: 95, clutch_index: 96, discipline_ctrl: 95, impact_rating: 91 } },
  { id: 'yuvraj-singh', name: 'Yuvraj Singh', hiName: 'युवराज सिंह', shortName: 'Yuvraj', initials: 'YS', arch: 'death-finisher', era: '2000s', team: 'India', tagline: 'Six sixes & 2007/2011 ICC World Cup Player of the Tournament', aliases: ['Yuvi'], m: { sr_per_100: 94.6, bat_avg: 39.2, boundary_pct: 15.8, control_pct: 83.2, spin_sr: 98.4, death_bat_sr: 146.8, pp_battle: 80, mid_battle: 90, death_index: 94, clutch_index: 97, discipline_ctrl: 88, impact_rating: 93 } },
  { id: 'kieron-pollard', name: 'Kieron Pollard', hiName: 'कीरोन पोलार्ड', shortName: 'Pollard', initials: 'KP', arch: 'death-finisher', era: '2010s', team: 'West Indies', tagline: 'Towering T20 clutch finisher & MI dynasty death destroyer', m: { sr_per_100: 151.4, bat_avg: 31.6, boundary_pct: 25.6, control_pct: 76.4, spin_sr: 148.2, death_bat_sr: 198.4, pp_battle: 76, mid_battle: 86, death_index: 95, clutch_index: 92, discipline_ctrl: 81, impact_rating: 89 } },
  { id: 'andre-russell', name: 'Andre Russell', hiName: 'आंद्रे रसेल', shortName: 'Russell', initials: 'AR', arch: 'death-finisher', era: '2010s', team: 'West Indies', tagline: 'Dre Russ · Brutal bat speed & 175+ T20 strike rate power', aliases: ['Dre Russ'], m: { sr_per_100: 172.8, bat_avg: 29.8, boundary_pct: 30.8, control_pct: 74.8, spin_sr: 165.0, death_bat_sr: 214.2, pp_battle: 78, mid_battle: 88, death_index: 97, clutch_index: 90, discipline_ctrl: 80, impact_rating: 91 } },
  { id: 'heinrich-klaasen', name: 'Heinrich Klaasen', hiName: 'हेनरिक क्लासेन', shortName: 'Klaasen', initials: 'HK', arch: 'death-finisher', era: '2020s', team: 'South Africa', tagline: 'Deadliest spin-bashing & death-overs six hitter of the 2020s', m: { sr_per_100: 174.6, bat_avg: 41.4, boundary_pct: 29.4, control_pct: 82.6, spin_sr: 198.5, death_bat_sr: 212.4, pp_battle: 84, mid_battle: 96, death_index: 96, clutch_index: 91, discipline_ctrl: 89, impact_rating: 94 } },
  { id: 'rinku-singh', name: 'Rinku Singh', hiName: 'रिंकू सिंह', shortName: 'Rinku', initials: 'RK', arch: 'death-finisher', era: '2020s', team: 'India', tagline: 'Five consecutive sixes & ice-cold 20th-over Indian finisher', aliases: ['Lord Rinku'], m: { sr_per_100: 165.4, bat_avg: 46.2, boundary_pct: 25.8, control_pct: 84.6, spin_sr: 158.2, death_bat_sr: 206.8, pp_battle: 79, mid_battle: 88, death_index: 96, clutch_index: 93, discipline_ctrl: 89, impact_rating: 90 } },
  { id: 'david-miller', name: 'David Miller', hiName: 'डेविड मिलर', shortName: 'Miller', initials: 'DM', arch: 'death-finisher', era: '2020s', team: 'South Africa', tagline: 'Killer Miller · Clean left-handed arc & pressure run-chase closer', aliases: ['Killer Miller'], m: { sr_per_100: 146.8, bat_avg: 41.8, boundary_pct: 22.6, control_pct: 84.4, spin_sr: 142.0, death_bat_sr: 191.5, pp_battle: 78, mid_battle: 89, death_index: 93, clutch_index: 92, discipline_ctrl: 88, impact_rating: 89 } },

  // ==================== WICKETKEEPER-BATTERS (8 — distinct keeping + batting stats!) ====================
  { id: 'ms-dhoni', name: 'MS Dhoni', hiName: 'एमएस धोनी', shortName: 'Dhoni', initials: 'MSD', arch: 'keeper-enforcer', era: '2010s', team: 'India', tagline: 'Captain Cool · 0.08s lightning stumpings & 50.6 ODI finishing avg', aliases: ['MSD', 'Thala', 'Mahi', 'Captain Cool'], m: { sr_per_100: 135.4, bat_avg: 50.6, boundary_pct: 17.8, control_pct: 88.2, spin_sr: 129.4, death_bat_sr: 196.8, keep_dismissals: 14.4, stumping_speed: 99, clean_glove_pct: 96.8, pp_battle: 81, mid_battle: 90, death_index: 98, clutch_index: 98, discipline_ctrl: 95, impact_rating: 95 } },
  { id: 'rishabh-pant', name: 'Rishabh Pant', hiName: 'ऋषभ पंत', shortName: 'Pant', initials: 'RP', arch: 'keeper-enforcer', era: '2020s', team: 'India', tagline: 'Spidey · One-handed sixes, fearless counter-attacks & agile diving takes', aliases: ['Spidey'], m: { sr_per_100: 148.9, bat_avg: 37.8, boundary_pct: 24.4, control_pct: 79.4, spin_sr: 156.2, death_bat_sr: 187.4, keep_dismissals: 13.6, stumping_speed: 88, clean_glove_pct: 91.6, pp_battle: 84, mid_battle: 91, death_index: 90, clutch_index: 92, discipline_ctrl: 85, impact_rating: 90 } },
  { id: 'adam-gilchrist', name: 'Adam Gilchrist', hiName: 'एडम गिलक्रिस्ट', shortName: 'Gilly', initials: 'AG', arch: 'keeper-enforcer', era: '2000s', team: 'Australia', tagline: 'Gilly · Revolutionized keeper-openers with 3 straight WC titles', aliases: ['Gilly'], m: { sr_per_100: 99.4, bat_avg: 38.6, boundary_pct: 17.4, control_pct: 83.2, spin_sr: 102.6, death_bat_sr: 126.0, keep_dismissals: 16.4, stumping_speed: 91, clean_glove_pct: 95.8, pp_battle: 96, mid_battle: 88, death_index: 86, clutch_index: 96, discipline_ctrl: 91, impact_rating: 94 } },
  { id: 'kumar-sangakkara', name: 'Kumar Sangakkara', hiName: 'कुमार संगकारा', shortName: 'Sanga', initials: 'KS', arch: 'keeper-enforcer', era: '2000s', team: 'Sri Lanka', tagline: 'Velvet cover drives & safest hands keeping to Murali', aliases: ['Sanga'], m: { sr_per_100: 82.8, bat_avg: 44.8, boundary_pct: 11.4, control_pct: 90.6, spin_sr: 87.2, death_bat_sr: 114.8, keep_dismissals: 14.8, stumping_speed: 94, clean_glove_pct: 96.2, pp_battle: 84, mid_battle: 93, death_index: 85, clutch_index: 92, discipline_ctrl: 95, impact_rating: 92 } },
  { id: 'jos-buttler', name: 'Jos Buttler', hiName: 'जोस बटलर', shortName: 'Buttler', initials: 'JB', arch: 'keeper-enforcer', era: '2020s', team: 'England', tagline: 'White-ball genius · Rapid ramp shots & athletic glovework', m: { sr_per_100: 152.6, bat_avg: 41.2, boundary_pct: 24.8, control_pct: 83.6, spin_sr: 144.8, death_bat_sr: 196.4, keep_dismissals: 12.9, stumping_speed: 87, clean_glove_pct: 92.8, pp_battle: 93, mid_battle: 90, death_index: 94, clutch_index: 94, discipline_ctrl: 88, impact_rating: 93 } },
  { id: 'nicholas-pooran', name: 'Nicholas Pooran', hiName: 'निकोलस पूरन', shortName: 'Pooran', initials: 'NP', arch: 'keeper-enforcer', era: '2020s', team: 'West Indies', tagline: 'Nicky P · League-leading left-handed six machine & sharp keeper', aliases: ['Nicky P'], m: { sr_per_100: 164.8, bat_avg: 34.6, boundary_pct: 28.4, control_pct: 79.8, spin_sr: 174.2, death_bat_sr: 201.6, keep_dismissals: 11.8, stumping_speed: 85, clean_glove_pct: 90.8, pp_battle: 87, mid_battle: 94, death_index: 94, clutch_index: 88, discipline_ctrl: 84, impact_rating: 91 } },
  { id: 'quinton-de-kock', name: 'Quinton de Kock', hiName: 'क्विंटन डी कॉक', shortName: 'QDK', initials: 'QDK', arch: 'keeper-enforcer', era: '2010s', team: 'South Africa', tagline: 'Pick-up pull specialist & effortless standing-back athleticism', aliases: ['QDK', 'Quinny'], m: { sr_per_100: 138.6, bat_avg: 42.4, boundary_pct: 21.8, control_pct: 83.8, spin_sr: 134.2, death_bat_sr: 168.0, keep_dismissals: 15.1, stumping_speed: 89, clean_glove_pct: 94.4, pp_battle: 92, mid_battle: 88, death_index: 84, clutch_index: 86, discipline_ctrl: 89, impact_rating: 90 } },
  { id: 'sanju-samson', name: 'Sanju Samson', hiName: 'संजू सैमसन', shortName: 'Samson', initials: 'SS', arch: 'keeper-enforcer', era: '2020s', team: 'India', tagline: 'Silky timing, back-to-back T20I hundreds & clean standing-up work', aliases: ['Chetta'], m: { sr_per_100: 156.4, bat_avg: 36.2, boundary_pct: 25.8, control_pct: 81.2, spin_sr: 162.8, death_bat_sr: 184.6, keep_dismissals: 12.2, stumping_speed: 87, clean_glove_pct: 92.4, pp_battle: 92, mid_battle: 89, death_index: 86, clutch_index: 85, discipline_ctrl: 86, impact_rating: 89 } },

  // ==================== DEATH-OVERS BOWLERS (7) ====================
  { id: 'jasprit-bumrah', name: 'Jasprit Bumrah', hiName: 'जसप्रीत बुमराह', shortName: 'Bumrah', initials: 'JB', arch: 'death-specialist', era: '2020s', team: 'India', tagline: 'Boom Boom · Generational all-phase freak with lethal yorkers', aliases: ['Boom', 'Boom Boom', 'Jassi'], m: { wkts_per_100: 4.9, econ_rate: 6.42, dot_pct: 52.8, bowl_sr: 16.4, false_shot_pct: 36.4, death_econ: 7.18, pp_battle: 96, mid_battle: 94, death_index: 99, clutch_index: 98, discipline_ctrl: 98, impact_rating: 98 } },
  { id: 'lasith-malinga', name: 'Lasith Malinga', hiName: 'लसिथ मलिंगा', shortName: 'Malinga', initials: 'LM', arch: 'death-specialist', era: '2010s', team: 'Sri Lanka', tagline: 'Slinga · Toe-crushing round-arm yorkers & 4-in-4 legend', aliases: ['Slinga'], m: { wkts_per_100: 4.7, econ_rate: 6.95, dot_pct: 48.6, bowl_sr: 17.8, false_shot_pct: 34.8, death_econ: 7.62, pp_battle: 88, mid_battle: 90, death_index: 98, clutch_index: 96, discipline_ctrl: 94, impact_rating: 95 } },
  { id: 'waqar-younis', name: 'Waqar Younis', hiName: 'वकार यूनुस', shortName: 'Waqar', initials: 'WY', arch: 'death-specialist', era: '1990s', team: 'Pakistan', tagline: 'Burewala Express · Fastest toe-crushing reverse-swinging yorkers', aliases: ['Burewala Express'], m: { wkts_per_100: 4.1, econ_rate: 4.58, dot_pct: 57.4, bowl_sr: 24.4, false_shot_pct: 33.6, death_econ: 5.38, pp_battle: 89, mid_battle: 90, death_index: 96, clutch_index: 91, discipline_ctrl: 91, impact_rating: 93 } },
  { id: 'arshdeep-singh', name: 'Arshdeep Singh', hiName: 'अर्शदीप सिंह', shortName: 'Arshdeep', initials: 'AS', arch: 'death-specialist', era: '2020s', team: 'India', tagline: 'Left-arm swing upfront + ice-cool T20 World Cup death overs', m: { wkts_per_100: 4.6, econ_rate: 7.92, dot_pct: 44.2, bowl_sr: 17.2, false_shot_pct: 31.4, death_econ: 8.64, pp_battle: 92, mid_battle: 84, death_index: 92, clutch_index: 92, discipline_ctrl: 88, impact_rating: 90 } },
  { id: 'matheesha-pathirana', name: 'Matheesha Pathirana', hiName: 'मथीशा पथिराना', shortName: 'Pathirana', initials: 'MP', arch: 'death-specialist', era: '2020s', team: 'Sri Lanka', tagline: 'Baby Malinga · 150 km/h slingy death-overs wicket machine', aliases: ['Baby Malinga'], m: { wkts_per_100: 4.8, econ_rate: 7.88, dot_pct: 45.6, bowl_sr: 16.8, false_shot_pct: 33.8, death_econ: 8.24, pp_battle: 78, mid_battle: 85, death_index: 95, clutch_index: 89, discipline_ctrl: 84, impact_rating: 89 } },
  { id: 'dwayne-bravo', name: 'Dwayne Bravo', hiName: 'ड्वेन ब्रावो', shortName: 'Bravo', initials: 'DJB', arch: 'death-specialist', era: '2010s', team: 'West Indies', tagline: 'DJ Bravo · Dipping slower-ball & wide-yorker T20 champion', aliases: ['DJ Bravo'], m: { wkts_per_100: 4.2, econ_rate: 7.64, dot_pct: 42.8, bowl_sr: 19.4, false_shot_pct: 30.8, death_econ: 8.38, pp_battle: 76, mid_battle: 86, death_index: 94, clutch_index: 93, discipline_ctrl: 88, impact_rating: 89 } },
  { id: 'nathan-bracken', name: 'Nathan Bracken', hiName: 'नाथन ब्रैकन', shortName: 'Bracken', initials: 'NB', arch: 'death-specialist', era: '2000s', team: 'Australia', tagline: 'No.1 ranked left-arm cutter specialist of the late 2000s', m: { wkts_per_100: 3.6, econ_rate: 4.41, dot_pct: 56.2, bowl_sr: 27.6, false_shot_pct: 30.2, death_econ: 5.55, pp_battle: 88, mid_battle: 88, death_index: 92, clutch_index: 88, discipline_ctrl: 92, impact_rating: 89 } },

  // ==================== SWING & SEAM KINGS (8) ====================
  { id: 'wasim-akram', name: 'Wasim Akram', hiName: 'वसीम अकरम', shortName: 'Wasim', initials: 'WA', arch: 'swing-king', era: '1990s', team: 'Pakistan', tagline: 'Sultan of Swing · Unplayable left-arm conventional & reverse swing', aliases: ['Sultan of Swing'], m: { wkts_per_100: 4.0, econ_rate: 3.92, dot_pct: 61.2, bowl_sr: 25.1, false_shot_pct: 35.8, death_econ: 4.86, pp_battle: 96, mid_battle: 93, death_index: 95, clutch_index: 96, discipline_ctrl: 97, impact_rating: 96 } },
  { id: 'glenn-mcgrath', name: 'Glenn McGrath', hiName: 'ग्लेन मैक्ग्रा', shortName: 'McGrath', initials: 'GM', arch: 'swing-king', era: '2000s', team: 'Australia', tagline: 'Pigeon · Metronomic fourth-stump corridor & WC record wickets', aliases: ['Pigeon'], m: { wkts_per_100: 3.9, econ_rate: 3.88, dot_pct: 63.4, bowl_sr: 25.6, false_shot_pct: 35.2, death_econ: 5.12, pp_battle: 96, mid_battle: 94, death_index: 91, clutch_index: 97, discipline_ctrl: 99, impact_rating: 96 } },
  { id: 'shaun-pollock', name: 'Shaun Pollock', hiName: 'शॉन पोलॉक', shortName: 'Pollock', initials: 'SP', arch: 'swing-king', era: '2000s', team: 'South Africa', tagline: 'Relentless seam accuracy & 3.67 career ODI economy', m: { wkts_per_100: 3.4, econ_rate: 3.69, dot_pct: 64.2, bowl_sr: 29.2, false_shot_pct: 31.8, death_econ: 4.98, pp_battle: 93, mid_battle: 91, death_index: 88, clutch_index: 88, discipline_ctrl: 97, impact_rating: 92 } },
  { id: 'trent-boult', name: 'Trent Boult', hiName: 'ट्रेंट बोल्ट', shortName: 'Boult', initials: 'TB', arch: 'swing-king', era: '2020s', team: 'New Zealand', tagline: 'Footballer · Lethal first-over left-arm inswinger to right-handers', aliases: ['Boulty'], m: { wkts_per_100: 4.3, econ_rate: 7.42, dot_pct: 48.4, bowl_sr: 19.2, false_shot_pct: 33.4, death_econ: 8.78, pp_battle: 97, mid_battle: 86, death_index: 85, clutch_index: 91, discipline_ctrl: 92, impact_rating: 91 } },
  { id: 'bhuvneshwar-kumar', name: 'Bhuvneshwar Kumar', hiName: 'भुवनेश्वर कुमार', shortName: 'Bhuvi', initials: 'BK', arch: 'swing-king', era: '2010s', team: 'India', tagline: 'Bhuvi · Banana two-way swing + knuckleball Powerplay control', aliases: ['Bhuvi'], m: { wkts_per_100: 3.8, econ_rate: 6.84, dot_pct: 50.6, bowl_sr: 21.8, false_shot_pct: 32.1, death_econ: 8.15, pp_battle: 95, mid_battle: 85, death_index: 88, clutch_index: 87, discipline_ctrl: 94, impact_rating: 89 } },
  { id: 'mohammed-shami', name: 'Mohammed Shami', hiName: 'मोहम्मद शमी', shortName: 'Shami', initials: 'MS', arch: 'swing-king', era: '2020s', team: 'India', tagline: 'Upright seam perfection · World Cup 2023 highest wicket-taker', aliases: ['Lala'], m: { wkts_per_100: 4.7, econ_rate: 7.48, dot_pct: 47.8, bowl_sr: 17.6, false_shot_pct: 35.4, death_econ: 8.62, pp_battle: 94, mid_battle: 93, death_index: 89, clutch_index: 95, discipline_ctrl: 94, impact_rating: 93 } },
  { id: 'shaheen-afridi', name: 'Shaheen Afridi', hiName: 'शाहीन अफरीदी', shortName: 'Shaheen', initials: 'SA', arch: 'swing-king', era: '2020s', team: 'Pakistan', tagline: 'Eagle · Full, fast, late-swinging first-over thunderbolts', aliases: ['Eagle'], m: { wkts_per_100: 4.5, econ_rate: 7.72, dot_pct: 46.2, bowl_sr: 18.1, false_shot_pct: 33.6, death_econ: 8.84, pp_battle: 96, mid_battle: 85, death_index: 87, clutch_index: 90, discipline_ctrl: 88, impact_rating: 90 } },
  { id: 'chaminda-vaas', name: 'Chaminda Vaas', hiName: 'चमिंडा वास', shortName: 'Vaas', initials: 'CV', arch: 'swing-king', era: '1990s', team: 'Sri Lanka', tagline: '8/19 ODI record & first-over hat-trick left-arm maestro', m: { wkts_per_100: 3.5, econ_rate: 4.18, dot_pct: 58.6, bowl_sr: 28.4, false_shot_pct: 31.2, death_econ: 5.42, pp_battle: 93, mid_battle: 87, death_index: 86, clutch_index: 89, discipline_ctrl: 92, impact_rating: 89 } },

  // ==================== EXPRESS PACE ENFORCERS (7) ====================
  { id: 'shoaib-akhtar', name: 'Shoaib Akhtar', hiName: 'शोएब अख्तर', shortName: 'Shoaib', initials: 'SA', arch: 'express-enforcer', era: '2000s', team: 'Pakistan', tagline: 'Rawalpindi Express · 161.3 km/h fastest delivery in cricket history', aliases: ['Rawalpindi Express'], m: { wkts_per_100: 4.1, econ_rate: 4.76, dot_pct: 55.2, bowl_sr: 24.2, false_shot_pct: 35.6, death_econ: 5.92, pp_battle: 93, mid_battle: 92, death_index: 88, clutch_index: 89, discipline_ctrl: 85, impact_rating: 92 } },
  { id: 'brett-lee', name: 'Brett Lee', hiName: 'ब्रेट ली', shortName: 'Binga', initials: 'BL', arch: 'express-enforcer', era: '2000s', team: 'Australia', tagline: 'Binga · 155 km/h outswing & lethal strike rate across ODIs', aliases: ['Binga'], m: { wkts_per_100: 4.0, econ_rate: 4.72, dot_pct: 55.8, bowl_sr: 24.8, false_shot_pct: 34.8, death_econ: 5.84, pp_battle: 93, mid_battle: 90, death_index: 89, clutch_index: 91, discipline_ctrl: 88, impact_rating: 92 } },
  { id: 'dale-steyn', name: 'Dale Steyn', hiName: 'डेल स्टेन', shortName: 'Steyn', initials: 'DS', arch: 'express-enforcer', era: '2010s', team: 'South Africa', tagline: 'Steyn Gun · 148 km/h late outswing & fiery competitive intensity', aliases: ['Steyn Gun'], m: { wkts_per_100: 4.4, econ_rate: 6.72, dot_pct: 51.8, bowl_sr: 19.6, false_shot_pct: 36.2, death_econ: 7.96, pp_battle: 95, mid_battle: 92, death_index: 90, clutch_index: 91, discipline_ctrl: 95, impact_rating: 94 } },
  { id: 'mitchell-starc', name: 'Mitchell Starc', hiName: 'मिशेल स्टार्क', shortName: 'Starc', initials: 'MS', arch: 'express-enforcer', era: '2010s', team: 'Australia', tagline: '150 km/h left-arm thunderbolts & World Cup knockout destroyer', m: { wkts_per_100: 4.8, econ_rate: 7.24, dot_pct: 49.4, bowl_sr: 17.4, false_shot_pct: 35.8, death_econ: 8.12, pp_battle: 95, mid_battle: 90, death_index: 93, clutch_index: 96, discipline_ctrl: 90, impact_rating: 94 } },
  { id: 'allan-donald', name: 'Allan Donald', hiName: 'एलन डोनाल्ड', shortName: 'Donald', initials: 'AD', arch: 'express-enforcer', era: '1990s', team: 'South Africa', tagline: 'White Lightning · Pure 150 km/h hostility & 21.7 ODI bowling avg', aliases: ['White Lightning'], m: { wkts_per_100: 3.9, econ_rate: 4.15, dot_pct: 59.8, bowl_sr: 25.4, false_shot_pct: 34.4, death_econ: 5.26, pp_battle: 94, mid_battle: 92, death_index: 89, clutch_index: 89, discipline_ctrl: 93, impact_rating: 93 } },
  { id: 'pat-cummins', name: 'Pat Cummins', hiName: 'पैट कमिंस', shortName: 'Cummins', initials: 'PC', arch: 'express-enforcer', era: '2020s', team: 'Australia', tagline: 'Captain Clutch · Hard-length bouncers & slower-ball mastery', m: { wkts_per_100: 4.1, econ_rate: 7.64, dot_pct: 46.8, bowl_sr: 20.2, false_shot_pct: 32.8, death_econ: 8.48, pp_battle: 88, mid_battle: 93, death_index: 91, clutch_index: 96, discipline_ctrl: 93, impact_rating: 92 } },
  { id: 'jofra-archer', name: 'Jofra Archer', hiName: 'जोफ्रा आर्चर', shortName: 'Archer', initials: 'JA', arch: 'express-enforcer', era: '2020s', team: 'England', tagline: 'Effortless 152 km/h action · 2019 Super Over hero', m: { wkts_per_100: 4.4, econ_rate: 7.46, dot_pct: 49.2, bowl_sr: 18.8, false_shot_pct: 34.6, death_econ: 8.32, pp_battle: 94, mid_battle: 89, death_index: 91, clutch_index: 92, discipline_ctrl: 91, impact_rating: 91 } },

  // ==================== WRIST-SPIN ATTACKERS (6) ====================
  { id: 'shane-warne', name: 'Shane Warne', hiName: 'शेन वॉर्न', shortName: 'Warne', initials: 'SW', arch: 'wrist-spin-attacker', era: '1990s', team: 'Australia', tagline: 'King of Spin · Massive leg-breaks, flipper & 1999 WC semi-final magic', aliases: ['Warnie', 'King of Spin'], m: { wkts_per_100: 3.8, econ_rate: 4.25, dot_pct: 56.4, bowl_sr: 26.2, false_shot_pct: 35.8, death_econ: 5.38, pp_battle: 82, mid_battle: 98, death_index: 90, clutch_index: 97, discipline_ctrl: 96, impact_rating: 95 } },
  { id: 'anil-kumble', name: 'Anil Kumble', hiName: 'अनिल कुंबले', shortName: 'Kumble', initials: 'AK', arch: 'wrist-spin-attacker', era: '1990s', team: 'India', tagline: 'Jumbo · Skidder bounce, pinpoint top-spinners & relentless control', aliases: ['Jumbo'], m: { wkts_per_100: 3.3, econ_rate: 4.30, dot_pct: 57.2, bowl_sr: 30.2, false_shot_pct: 31.4, death_econ: 5.45, pp_battle: 80, mid_battle: 94, death_index: 88, clutch_index: 92, discipline_ctrl: 95, impact_rating: 91 } },
  { id: 'rashid-khan', name: 'Rashid Khan', hiName: 'राशिद खान', shortName: 'Rashid', initials: 'RK', arch: 'wrist-spin-attacker', era: '2020s', team: 'Afghanistan', tagline: 'Karamati Khan · Rapid 94 km/h skidding googly & 6.5 T20 economy', aliases: ['Karamati Khan'], m: { wkts_per_100: 5.1, econ_rate: 6.48, dot_pct: 50.8, bowl_sr: 15.8, false_shot_pct: 37.2, death_econ: 7.45, pp_battle: 86, mid_battle: 98, death_index: 93, clutch_index: 93, discipline_ctrl: 96, impact_rating: 96 } },
  { id: 'kuldeep-yadav', name: 'Kuldeep Yadav', hiName: 'कुलदीप यादव', shortName: 'Kuldeep', initials: 'KY', arch: 'wrist-spin-attacker', era: '2020s', team: 'India', tagline: 'Left-arm wrist-spin magician · Flight, drift & middle-overs wickets', m: { wkts_per_100: 4.8, econ_rate: 7.12, dot_pct: 46.8, bowl_sr: 16.9, false_shot_pct: 35.6, death_econ: 8.32, pp_battle: 80, mid_battle: 96, death_index: 86, clutch_index: 91, discipline_ctrl: 92, impact_rating: 92 } },
  { id: 'yuzvendra-chahal', name: 'Yuzvendra Chahal', hiName: 'युजवेंद्र चहल', shortName: 'Chahal', initials: 'YC', arch: 'wrist-spin-attacker', era: '2010s', team: 'India', tagline: 'IPL all-time wicket leader · Brave wide-of-off leg-spin traps', aliases: ['Yuzi'], m: { wkts_per_100: 4.5, econ_rate: 7.58, dot_pct: 42.4, bowl_sr: 18.2, false_shot_pct: 33.4, death_econ: 8.76, pp_battle: 76, mid_battle: 93, death_index: 85, clutch_index: 88, discipline_ctrl: 88, impact_rating: 89 } },
  { id: 'adam-zampa', name: 'Adam Zampa', hiName: 'एडम ज़म्पा', shortName: 'Zampa', initials: 'AZ', arch: 'wrist-spin-attacker', era: '2020s', team: 'Australia', tagline: 'Australia’s premier white-ball wicket-taker in World Cups', m: { wkts_per_100: 4.6, econ_rate: 7.28, dot_pct: 45.2, bowl_sr: 17.8, false_shot_pct: 34.0, death_econ: 8.44, pp_battle: 78, mid_battle: 94, death_index: 86, clutch_index: 92, discipline_ctrl: 91, impact_rating: 91 } },

  // ==================== MYSTERY SPINNERS (6) ====================
  { id: 'muttiah-muralitharan', name: 'Muttiah Muralitharan', hiName: 'मुथैया मुरलीधरन', shortName: 'Murali', initials: 'MM', arch: 'mystery-spinner', era: '2000s', team: 'Sri Lanka', tagline: '534 ODI wickets · Unreadable doosra & sharp off-break turn', aliases: ['Murali'], m: { wkts_per_100: 4.1, econ_rate: 3.93, dot_pct: 61.8, bowl_sr: 24.4, false_shot_pct: 37.8, death_econ: 4.92, pp_battle: 90, mid_battle: 99, death_index: 93, clutch_index: 95, discipline_ctrl: 98, impact_rating: 97 } },
  { id: 'saqlain-mushtaq', name: 'Saqlain Mushtaq', hiName: 'सकलैन मुश्ताक', shortName: 'Saqlain', initials: 'SM', arch: 'mystery-spinner', era: '1990s', team: 'Pakistan', tagline: 'Inventor of the Doosra · Fastest to 100/200/250 ODI wickets', m: { wkts_per_100: 4.0, econ_rate: 4.29, dot_pct: 57.6, bowl_sr: 25.0, false_shot_pct: 35.4, death_econ: 5.18, pp_battle: 84, mid_battle: 96, death_index: 94, clutch_index: 91, discipline_ctrl: 95, impact_rating: 93 } },
  { id: 'sunil-narine', name: 'Sunil Narine', hiName: 'सुनील नरेन', shortName: 'Narine', initials: 'SN', arch: 'mystery-spinner', era: '2010s', team: 'West Indies', tagline: 'Ultimate T20 economy machine · Unreadable knuckle & carrom balls', m: { wkts_per_100: 4.3, econ_rate: 6.18, dot_pct: 53.6, bowl_sr: 19.2, false_shot_pct: 36.6, death_econ: 7.22, pp_battle: 95, mid_battle: 97, death_index: 92, clutch_index: 92, discipline_ctrl: 97, impact_rating: 95 } },
  { id: 'varun-chakravarthy', name: 'Varun Chakravarthy', hiName: 'वरुण चक्रवर्ती', shortName: 'Varun', initials: 'VC', arch: 'mystery-spinner', era: '2020s', team: 'India', tagline: '2025–26 mystery sensation · Rapid overspin & lethal seam-up googly', aliases: ['CV Varun'], m: { wkts_per_100: 5.0, econ_rate: 6.94, dot_pct: 49.4, bowl_sr: 16.2, false_shot_pct: 37.4, death_econ: 7.98, pp_battle: 88, mid_battle: 97, death_index: 89, clutch_index: 92, discipline_ctrl: 94, impact_rating: 93 } },
  { id: 'ravichandran-ashwin', name: 'Ravichandran Ashwin', hiName: 'रविचंद्रन अश्विन', shortName: 'Ashwin', initials: 'RA', arch: 'mystery-spinner', era: '2010s', team: 'India', tagline: 'Carrom-ball tactical genius & Powerplay chessmaster', aliases: ['Ash'], m: { wkts_per_100: 3.8, econ_rate: 6.98, dot_pct: 48.2, bowl_sr: 21.8, false_shot_pct: 33.2, death_econ: 8.12, pp_battle: 92, mid_battle: 92, death_index: 86, clutch_index: 91, discipline_ctrl: 95, impact_rating: 90 } },
  { id: 'noor-ahmad', name: 'Noor Ahmad', hiName: 'नूर अहमद', shortName: 'Noor', initials: 'NA', arch: 'mystery-spinner', era: '2020s', team: 'Afghanistan', tagline: 'Young left-arm rapid wrist-spinner baffling modern T20 hitters', m: { wkts_per_100: 4.8, econ_rate: 7.18, dot_pct: 46.6, bowl_sr: 16.8, false_shot_pct: 35.8, death_econ: 8.22, pp_battle: 82, mid_battle: 94, death_index: 87, clutch_index: 87, discipline_ctrl: 90, impact_rating: 89 } },

  // ==================== PACE ALL-ROUNDERS (8) ====================
  { id: 'hardik-pandya', name: 'Hardik Pandya', hiName: 'हार्दिक पांड्या', shortName: 'Hardik', initials: 'HP', arch: 'seam-allrounder', era: '2020s', team: 'India', tagline: 'Kung Fu Pandya · 140 km/h clutch death overs + towering sixes', aliases: ['Kung Fu Pandya'], m: { sr_per_100: 151.6, bat_avg: 33.4, boundary_pct: 24.6, control_pct: 80.4, spin_sr: 158.4, death_bat_sr: 196.2, wkts_per_100: 3.8, econ_rate: 8.14, dot_pct: 42.6, bowl_sr: 21.4, false_shot_pct: 30.2, death_econ: 9.18, pp_battle: 87, mid_battle: 89, death_index: 95, clutch_index: 96, discipline_ctrl: 88, impact_rating: 93 } },
  { id: 'jacques-kallis', name: 'Jacques Kallis', hiName: 'जैक कैलिस', shortName: 'Kallis', initials: 'JK', arch: 'seam-allrounder', era: '2000s', team: 'South Africa', tagline: '11,579 ODI runs + 273 wickets · Greatest two-way statistical titan', m: { sr_per_100: 76.2, bat_avg: 45.1, boundary_pct: 9.8, control_pct: 90.2, spin_sr: 77.6, death_bat_sr: 108.4, wkts_per_100: 3.1, econ_rate: 4.84, dot_pct: 53.8, bowl_sr: 31.8, false_shot_pct: 29.6, death_econ: 5.96, pp_battle: 88, mid_battle: 94, death_index: 87, clutch_index: 91, discipline_ctrl: 95, impact_rating: 95 } },
  { id: 'ben-stokes', name: 'Ben Stokes', hiName: 'बेन स्टोक्स', shortName: 'Stokes', initials: 'BS', arch: 'seam-allrounder', era: '2010s', team: 'England', tagline: '2019 & 2022 World Cup Final miracle finisher + golden-arm seam', m: { sr_per_100: 128.4, bat_avg: 39.4, boundary_pct: 18.6, control_pct: 82.8, spin_sr: 126.2, death_bat_sr: 168.4, wkts_per_100: 3.3, econ_rate: 7.82, dot_pct: 41.8, bowl_sr: 24.6, false_shot_pct: 28.8, death_econ: 8.92, pp_battle: 82, mid_battle: 89, death_index: 94, clutch_index: 98, discipline_ctrl: 89, impact_rating: 93 } },
  { id: 'lance-klusener', name: 'Lance Klusener', hiName: 'लांस क्लूजनर', shortName: 'Zulu', initials: 'LK', arch: 'seam-allrounder', era: '1990s', team: 'South Africa', tagline: 'Zulu · 1999 World Cup Player of Tournament · Heavy-bat finisher + seam', aliases: ['Zulu'], m: { sr_per_100: 93.4, bat_avg: 41.1, boundary_pct: 15.2, control_pct: 83.4, spin_sr: 94.8, death_bat_sr: 138.6, wkts_per_100: 3.4, econ_rate: 4.70, dot_pct: 54.4, bowl_sr: 29.4, false_shot_pct: 30.8, death_econ: 5.65, pp_battle: 84, mid_battle: 90, death_index: 97, clutch_index: 95, discipline_ctrl: 89, impact_rating: 94 } },
  { id: 'kapil-dev', name: 'Kapil Dev', hiName: 'कपिल देव', shortName: 'Kapil', initials: 'KD', arch: 'seam-allrounder', era: '1980s', team: 'India', tagline: 'Haryana Hurricane · 1983 World Cup winner, iconic outswinger & 95+ SR pioneer', aliases: ['Haryana Hurricane'], m: { sr_per_100: 95.1, bat_avg: 31.8, boundary_pct: 16.0, control_pct: 81.2, spin_sr: 96.4, death_bat_sr: 126.0, wkts_per_100: 3.2, econ_rate: 3.72, dot_pct: 61.5, bowl_sr: 31.2, false_shot_pct: 31.4, death_econ: 4.88, pp_battle: 92, mid_battle: 90, death_index: 90, clutch_index: 96, discipline_ctrl: 92, impact_rating: 94 } },
  { id: 'andrew-flintoff', name: 'Andrew Flintoff', hiName: 'एंड्रयू फ्लिंटॉफ', shortName: 'Freddie', initials: 'AF', arch: 'seam-allrounder', era: '2000s', team: 'England', tagline: 'Freddie · Heavy 145 km/h bounce & towering mid-order sixes', aliases: ['Freddie'], m: { sr_per_100: 91.2, bat_avg: 34.4, boundary_pct: 15.4, control_pct: 80.2, spin_sr: 92.0, death_bat_sr: 131.4, wkts_per_100: 3.6, econ_rate: 4.40, dot_pct: 57.6, bowl_sr: 27.6, false_shot_pct: 32.8, death_econ: 5.52, pp_battle: 87, mid_battle: 91, death_index: 91, clutch_index: 93, discipline_ctrl: 88, impact_rating: 92 } },
  { id: 'shane-watson', name: 'Shane Watson', hiName: 'शेन वॉटसन', shortName: 'Watto', initials: 'SW', arch: 'seam-allrounder', era: '2010s', team: 'Australia', tagline: 'Watto · 2× IPL MVP & T20 World Cup Player of Tournament', aliases: ['Watto'], m: { sr_per_100: 141.6, bat_avg: 38.2, boundary_pct: 22.8, control_pct: 82.4, spin_sr: 139.2, death_bat_sr: 176.4, wkts_per_100: 3.6, econ_rate: 7.56, dot_pct: 44.2, bowl_sr: 22.4, false_shot_pct: 30.4, death_econ: 8.64, pp_battle: 93, mid_battle: 89, death_index: 89, clutch_index: 92, discipline_ctrl: 88, impact_rating: 92 } },
  { id: 'nitish-kumar-reddy', name: 'Nitish Kumar Reddy', hiName: 'नीतीश कुमार रेड्डी', shortName: 'NKR', initials: 'NKR', arch: 'seam-allrounder', era: '2020s', team: 'India', tagline: 'Breakout 2025–26 Indian seam-bowling power-hitter', aliases: ['NKR'], m: { sr_per_100: 154.2, bat_avg: 34.6, boundary_pct: 24.4, control_pct: 81.2, spin_sr: 159.4, death_bat_sr: 186.2, wkts_per_100: 3.1, econ_rate: 8.45, dot_pct: 39.8, bowl_sr: 25.4, false_shot_pct: 27.8, death_econ: 9.65, pp_battle: 84, mid_battle: 87, death_index: 88, clutch_index: 88, discipline_ctrl: 85, impact_rating: 88 } },

  // ==================== SPIN ALL-ROUNDERS (7) ====================
  { id: 'ravindra-jadeja', name: 'Ravindra Jadeja', hiName: 'रवींद्र जडेजा', shortName: 'Jadeja', initials: 'RJ', arch: 'spin-allrounder', era: '2020s', team: 'India', tagline: 'Sir Jadeja · Rapid dart-like left-arm spin, clutch 6s & gun fielding', aliases: ['Sir Jadeja', 'Jaddu'], m: { sr_per_100: 134.8, bat_avg: 33.8, boundary_pct: 19.4, control_pct: 83.6, spin_sr: 132.4, death_bat_sr: 178.6, wkts_per_100: 3.5, econ_rate: 7.22, dot_pct: 46.8, bowl_sr: 22.8, false_shot_pct: 30.4, death_econ: 8.24, pp_battle: 84, mid_battle: 94, death_index: 92, clutch_index: 94, discipline_ctrl: 94, impact_rating: 93 } },
  { id: 'shakib-al-hasan', name: 'Shakib Al Hasan', hiName: 'शाकिब अल हसन', shortName: 'Shakib', initials: 'SH', arch: 'spin-allrounder', era: '2010s', team: 'Bangladesh', tagline: 'Decade-long World No.1 all-rounder across white-ball formats', m: { sr_per_100: 122.4, bat_avg: 38.8, boundary_pct: 16.4, control_pct: 86.2, spin_sr: 126.8, death_bat_sr: 154.2, wkts_per_100: 3.9, econ_rate: 6.78, dot_pct: 47.4, bowl_sr: 20.6, false_shot_pct: 31.8, death_econ: 7.98, pp_battle: 88, mid_battle: 94, death_index: 87, clutch_index: 91, discipline_ctrl: 93, impact_rating: 93 } },
  { id: 'axar-patel', name: 'Axar Patel', hiName: 'अक्षर पटेल', shortName: 'Axar', initials: 'AP', arch: 'spin-allrounder', era: '2020s', team: 'India', tagline: 'Bapu · Stump-to-stump arm-ball lockdown + T20 WC Final clutch bat', aliases: ['Bapu'], m: { sr_per_100: 141.2, bat_avg: 31.6, boundary_pct: 21.6, control_pct: 82.8, spin_sr: 149.6, death_bat_sr: 176.8, wkts_per_100: 3.7, econ_rate: 7.12, dot_pct: 47.8, bowl_sr: 21.8, false_shot_pct: 31.2, death_econ: 8.34, pp_battle: 90, mid_battle: 93, death_index: 89, clutch_index: 93, discipline_ctrl: 93, impact_rating: 92 } },
  { id: 'shahid-afridi', name: 'Shahid Afridi', hiName: 'शाहिद अफरीदी', shortName: 'Afridi', initials: 'SA', arch: 'spin-allrounder', era: '2000s', team: 'Pakistan', tagline: 'Boom Boom · 37-ball century & 115 km/h ripping leg-spinners', aliases: ['Boom Boom', 'Lala'], m: { sr_per_100: 118.4, bat_avg: 24.8, boundary_pct: 23.4, control_pct: 71.2, spin_sr: 122.6, death_bat_sr: 152.8, wkts_per_100: 3.7, econ_rate: 4.62, dot_pct: 55.2, bowl_sr: 26.8, false_shot_pct: 33.4, death_econ: 5.78, pp_battle: 86, mid_battle: 91, death_index: 90, clutch_index: 92, discipline_ctrl: 84, impact_rating: 91 } },
  { id: 'washington-sundar', name: 'Washington Sundar', hiName: 'वॉशिंगटन सुंदर', shortName: 'Sundar', initials: 'WS', arch: 'spin-allrounder', era: '2020s', team: 'India', tagline: 'Powerplay off-spin metronome with composed left-handed strokeplay', aliases: ['Washi'], m: { sr_per_100: 128.6, bat_avg: 31.4, boundary_pct: 17.8, control_pct: 84.8, spin_sr: 131.2, death_bat_sr: 158.4, wkts_per_100: 3.4, econ_rate: 7.18, dot_pct: 48.2, bowl_sr: 23.6, false_shot_pct: 29.8, death_econ: 8.46, pp_battle: 93, mid_battle: 88, death_index: 83, clutch_index: 87, discipline_ctrl: 92, impact_rating: 88 } },
  { id: 'glenn-phillips', name: 'Glenn Phillips', hiName: 'ग्लेन फिलिप्स', shortName: 'Phillips', initials: 'GP', arch: 'spin-allrounder', era: '2020s', team: 'New Zealand', tagline: 'Superman fielder, explosive 150+ SR hitter & golden-arm off-spin', m: { sr_per_100: 149.4, bat_avg: 34.8, boundary_pct: 24.2, control_pct: 81.4, spin_sr: 152.6, death_bat_sr: 189.2, wkts_per_100: 2.8, econ_rate: 7.42, dot_pct: 43.2, bowl_sr: 27.2, false_shot_pct: 28.4, death_econ: 8.68, pp_battle: 84, mid_battle: 90, death_index: 91, clutch_index: 91, discipline_ctrl: 87, impact_rating: 90 } },
  { id: 'aravinda-jayasuriya-spin', name: 'Daniel Vettori', hiName: 'डैनियल विटोरी', shortName: 'Vettori', initials: 'DV', arch: 'spin-allrounder', era: '2000s', team: 'New Zealand', tagline: 'Master of flight, drift & 4.12 ODI economy plus gritty runs', m: { sr_per_100: 83.2, bat_avg: 27.6, boundary_pct: 10.6, control_pct: 84.2, spin_sr: 84.8, death_bat_sr: 112.4, wkts_per_100: 3.1, econ_rate: 4.12, dot_pct: 59.4, bowl_sr: 32.0, false_shot_pct: 30.6, death_econ: 5.26, pp_battle: 85, mid_battle: 93, death_index: 86, clutch_index: 89, discipline_ctrl: 95, impact_rating: 89 } },

  // ==================== 1970s & 1980s GOLDEN ERA LEGENDS (32) ====================
  { id: 'viv-richards', name: 'Viv Richards', hiName: 'विव रिचर्ड्स', shortName: 'Viv', initials: 'VR', arch: '360-innovator', era: '1970s', team: 'West Indies', tagline: 'King Viv · 90.2 SR & 47.0 avg without a helmet in the 70s/80s', aliases: ['King Viv', 'Master Blaster'], m: { sr_per_100: 90.2, bat_avg: 47.0, boundary_pct: 15.8, control_pct: 88.2, spin_sr: 93.4, death_bat_sr: 121.5, pp_battle: 95, mid_battle: 98, death_index: 95, clutch_index: 98, discipline_ctrl: 94, impact_rating: 98 } },
  { id: 'sunil-gavaskar', name: 'Sunil Gavaskar', hiName: 'सुनील गावस्कर', shortName: 'Gavaskar', initials: 'SG', arch: 'anchor-batter', era: '1970s', team: 'India', tagline: 'Little Master · First to 10,000 Test runs & fearless anchor vs Windies pace', aliases: ['Little Master', 'Sunny'], m: { sr_per_100: 66.8, bat_avg: 44.2, boundary_pct: 8.6, control_pct: 94.4, spin_sr: 70.2, death_bat_sr: 88.0, pp_battle: 91, mid_battle: 94, death_index: 84, clutch_index: 93, discipline_ctrl: 98, impact_rating: 93 } },
  { id: 'greg-chappell', name: 'Greg Chappell', hiName: 'ग्रेग चैपल', shortName: 'Chappell', initials: 'GC', arch: 'anchor-batter', era: '1970s', team: 'Australia', tagline: 'Silky on-drive stylist & 1970s ODI batting pacesetter', m: { sr_per_100: 75.7, bat_avg: 40.2, boundary_pct: 10.2, control_pct: 91.5, spin_sr: 77.4, death_bat_sr: 99.6, pp_battle: 88, mid_battle: 93, death_index: 88, clutch_index: 91, discipline_ctrl: 95, impact_rating: 92 } },
  { id: 'clive-lloyd', name: 'Clive Lloyd', hiName: 'क्लाइव लॉयड', shortName: 'Lloyd', initials: 'CL', arch: 'death-finisher', era: '1970s', team: 'West Indies', tagline: 'Supercat · 2× World Cup-winning captain & 1975 Final century hero', aliases: ['Supercat'], m: { sr_per_100: 81.2, bat_avg: 39.5, boundary_pct: 13.4, control_pct: 86.0, spin_sr: 84.5, death_bat_sr: 112.0, pp_battle: 84, mid_battle: 92, death_index: 93, clutch_index: 97, discipline_ctrl: 90, impact_rating: 94 } },
  { id: 'gordon-greenidge', name: 'Gordon Greenidge', hiName: 'गॉर्डन ग्रीनिज', shortName: 'Greenidge', initials: 'GG', arch: 'powerplay-dasher', era: '1980s', team: 'West Indies', tagline: 'Destructive square-cut opener averaging 45+ with ferocious power', m: { sr_per_100: 74.9, bat_avg: 45.0, boundary_pct: 12.6, control_pct: 86.8, spin_sr: 73.2, death_bat_sr: 98.4, pp_battle: 96, mid_battle: 91, death_index: 86, clutch_index: 93, discipline_ctrl: 91, impact_rating: 94 } },
  { id: 'desmond-haynes', name: 'Desmond Haynes', hiName: 'डेसमंड हेन्स', shortName: 'Haynes', initials: 'DH', arch: 'anchor-batter', era: '1980s', team: 'West Indies', tagline: '8,648 ODI runs · Ice-calm half of cricket’s greatest opening pair', m: { sr_per_100: 67.2, bat_avg: 41.4, boundary_pct: 9.1, control_pct: 90.4, spin_sr: 68.5, death_bat_sr: 87.2, pp_battle: 90, mid_battle: 92, death_index: 84, clutch_index: 90, discipline_ctrl: 94, impact_rating: 91 } },
  { id: 'zaheer-abbas', name: 'Zaheer Abbas', hiName: 'जहीर अब्बास', shortName: 'Zaheer', initials: 'ZA', arch: 'anchor-batter', era: '1970s', team: 'Pakistan', tagline: 'Asian Bradman · 47.6 ODI avg & 84.8 SR decades ahead of his time', aliases: ['Asian Bradman'], m: { sr_per_100: 84.8, bat_avg: 47.6, boundary_pct: 13.8, control_pct: 91.2, spin_sr: 89.4, death_bat_sr: 109.2, pp_battle: 90, mid_battle: 96, death_index: 89, clutch_index: 92, discipline_ctrl: 95, impact_rating: 95 } },
  { id: 'javed-miandad', name: 'Javed Miandad', hiName: 'जावेद मियांदाद', shortName: 'Miandad', initials: 'JM', arch: 'death-finisher', era: '1980s', team: 'Pakistan', tagline: 'Sharjah last-ball six icon · Master of strike rotation & spin', m: { sr_per_100: 71.0, bat_avg: 41.7, boundary_pct: 9.0, control_pct: 91.6, spin_sr: 79.4, death_bat_sr: 108.6, pp_battle: 82, mid_battle: 95, death_index: 95, clutch_index: 96, discipline_ctrl: 94, impact_rating: 94 } },
  { id: 'allan-border', name: 'Allan Border', hiName: 'एलन बॉर्डर', shortName: 'Border', initials: 'AB', arch: 'anchor-batter', era: '1980s', team: 'Australia', tagline: 'Captain Grumpy · 1987 World Cup champion & ultimate pressure fighter', m: { sr_per_100: 71.4, bat_avg: 36.2, boundary_pct: 8.8, control_pct: 89.4, spin_sr: 74.6, death_bat_sr: 96.4, pp_battle: 83, mid_battle: 91, death_index: 89, clutch_index: 95, discipline_ctrl: 93, impact_rating: 91 } },
  { id: 'dean-jones', name: 'Dean Jones', hiName: 'डीन जोन्स', shortName: 'Deano', initials: 'DJ', arch: '360-innovator', era: '1980s', team: 'Australia', tagline: 'Deano · Revolutionized ODI running between wickets & charging pacers', aliases: ['Deano'], m: { sr_per_100: 76.6, bat_avg: 44.6, boundary_pct: 10.6, control_pct: 88.8, spin_sr: 81.2, death_bat_sr: 106.4, pp_battle: 88, mid_battle: 95, death_index: 91, clutch_index: 93, discipline_ctrl: 92, impact_rating: 93 } },
  { id: 'martin-crowe', name: 'Martin Crowe', hiName: 'मार्टिन क्रो', shortName: 'Crowe', initials: 'MC', arch: 'anchor-batter', era: '1980s', team: 'New Zealand', tagline: '1992 World Cup Player of Tournament & tactical batting innovator', m: { sr_per_100: 72.6, bat_avg: 38.6, boundary_pct: 10.1, control_pct: 91.0, spin_sr: 76.2, death_bat_sr: 98.0, pp_battle: 86, mid_battle: 94, death_index: 87, clutch_index: 92, discipline_ctrl: 95, impact_rating: 92 } },
  { id: 'david-gower', name: 'David Gower', hiName: 'डेविड गॉवर', shortName: 'Gower', initials: 'DG', arch: 'anchor-batter', era: '1980s', team: 'England', tagline: 'Effortless left-handed cover-drive elegance with 75+ 80s SR', m: { sr_per_100: 75.2, bat_avg: 36.8, boundary_pct: 11.4, control_pct: 88.2, spin_sr: 77.6, death_bat_sr: 95.8, pp_battle: 86, mid_battle: 91, death_index: 84, clutch_index: 88, discipline_ctrl: 91, impact_rating: 89 } },
  { id: 'dilip-vengsarkar', name: 'Dilip Vengsarkar', hiName: 'दिलीप वेंगसरकर', shortName: 'Colonel', initials: 'DV', arch: 'anchor-batter', era: '1980s', team: 'India', tagline: 'The Colonel · World No.1 batter of the late 80s & Lord’s specialist', aliases: ['Colonel'], m: { sr_per_100: 68.4, bat_avg: 37.8, boundary_pct: 9.2, control_pct: 90.6, spin_sr: 73.4, death_bat_sr: 90.2, pp_battle: 84, mid_battle: 92, death_index: 83, clutch_index: 89, discipline_ctrl: 94, impact_rating: 89 } },
  { id: 'richie-richardson', name: 'Richie Richardson', hiName: 'रिची रिचर्डसन', shortName: 'Richardson', initials: 'RR', arch: 'powerplay-dasher', era: '1980s', team: 'West Indies', tagline: 'Flamboyant maroon-hat hook & pull-shot destroyer', m: { sr_per_100: 73.4, bat_avg: 36.4, boundary_pct: 11.6, control_pct: 85.4, spin_sr: 72.2, death_bat_sr: 97.6, pp_battle: 88, mid_battle: 90, death_index: 86, clutch_index: 89, discipline_ctrl: 88, impact_rating: 89 } },
  { id: 'imran-khan', name: 'Imran Khan', hiName: 'इमरान खान', shortName: 'Imran', initials: 'IK', arch: 'seam-allrounder', era: '1980s', team: 'Pakistan', tagline: '1992 World Cup captain · Reverse-swing pioneer & fierce all-round leader', m: { sr_per_100: 74.6, bat_avg: 35.8, boundary_pct: 9.8, control_pct: 86.2, spin_sr: 76.0, death_bat_sr: 102.4, wkts_per_100: 3.4, econ_rate: 3.89, dot_pct: 61.2, bowl_sr: 29.4, false_shot_pct: 33.6, death_econ: 4.86, pp_battle: 93, mid_battle: 94, death_index: 93, clutch_index: 97, discipline_ctrl: 95, impact_rating: 96 } },
  { id: 'ian-botham', name: 'Ian Botham', hiName: 'इयान बॉथम', shortName: 'Beefy', initials: 'IB', arch: 'seam-allrounder', era: '1980s', team: 'England', tagline: 'Beefy · Outswinging match-breaker & fearless counter-attacking six-hitter', aliases: ['Beefy'], m: { sr_per_100: 79.4, bat_avg: 30.6, boundary_pct: 13.8, control_pct: 80.6, spin_sr: 82.0, death_bat_sr: 114.2, wkts_per_100: 3.3, econ_rate: 3.96, dot_pct: 59.8, bowl_sr: 30.2, false_shot_pct: 32.4, death_econ: 5.04, pp_battle: 90, mid_battle: 91, death_index: 91, clutch_index: 95, discipline_ctrl: 88, impact_rating: 94 } },
  { id: 'richard-hadlee', name: 'Richard Hadlee', hiName: 'रिचर्ड हैडली', shortName: 'Hadlee', initials: 'RH', arch: 'swing-king', era: '1980s', team: 'New Zealand', tagline: 'Sir Richard · 3.30 ODI economy & surgical seam precision', m: { wkts_per_100: 3.8, econ_rate: 3.30, dot_pct: 66.4, bowl_sr: 26.2, false_shot_pct: 36.2, death_econ: 4.25, pp_battle: 97, mid_battle: 95, death_index: 92, clutch_index: 94, discipline_ctrl: 99, impact_rating: 96 } },
  { id: 'malcolm-marshall', name: 'Malcolm Marshall', hiName: 'मैल्कम मार्शल', shortName: 'Marshall', initials: 'MM', arch: 'express-enforcer', era: '1980s', team: 'West Indies', tagline: 'Skiddy 150 km/h swing, lethal bouncer & 3.53 ODI economy perfection', m: { wkts_per_100: 3.7, econ_rate: 3.53, dot_pct: 64.6, bowl_sr: 27.0, false_shot_pct: 37.8, death_econ: 4.52, pp_battle: 97, mid_battle: 96, death_index: 94, clutch_index: 96, discipline_ctrl: 97, impact_rating: 97 } },
  { id: 'joel-garner', name: 'Joel Garner', hiName: 'जोएल गार्नर', shortName: 'Big Bird', initials: 'JG', arch: 'death-specialist', era: '1980s', team: 'West Indies', tagline: 'Big Bird · 6’8” toe-crushing yorkers & all-time best 3.09 ODI economy', aliases: ['Big Bird'], m: { wkts_per_100: 3.9, econ_rate: 3.09, dot_pct: 68.2, bowl_sr: 25.4, false_shot_pct: 37.4, death_econ: 3.88, pp_battle: 95, mid_battle: 96, death_index: 99, clutch_index: 97, discipline_ctrl: 98, impact_rating: 98 } },
  { id: 'michael-holding', name: 'Michael Holding', hiName: 'माइकल होल्डिंग', shortName: 'Holding', initials: 'MH', arch: 'express-enforcer', era: '1970s', team: 'West Indies', tagline: 'Whispering Death · Silky run-up, 150 km/h thunderbolts & 3.32 econ', aliases: ['Whispering Death'], m: { wkts_per_100: 3.7, econ_rate: 3.32, dot_pct: 66.2, bowl_sr: 27.1, false_shot_pct: 36.8, death_econ: 4.38, pp_battle: 96, mid_battle: 94, death_index: 92, clutch_index: 94, discipline_ctrl: 96, impact_rating: 95 } },
  { id: 'andy-roberts', name: 'Andy Roberts', hiName: 'एंडी रॉबर्ट्स', shortName: 'Roberts', initials: 'AR', arch: 'express-enforcer', era: '1970s', team: 'West Indies', tagline: 'Godfather of Windies pace · Two-bouncer trap & 3.40 ODI economy', m: { wkts_per_100: 3.6, econ_rate: 3.40, dot_pct: 65.4, bowl_sr: 27.6, false_shot_pct: 35.4, death_econ: 4.46, pp_battle: 95, mid_battle: 93, death_index: 90, clutch_index: 93, discipline_ctrl: 95, impact_rating: 94 } },
  { id: 'dennis-lillee', name: 'Dennis Lillee', hiName: 'डेनिस लिली', shortName: 'Lillee', initials: 'DL', arch: 'express-enforcer', era: '1970s', team: 'Australia', tagline: 'Textbook fast-bowling icon · Pace, seam, leg-cutter & ferocious heart', m: { wkts_per_100: 3.9, econ_rate: 3.58, dot_pct: 64.0, bowl_sr: 25.6, false_shot_pct: 37.2, death_econ: 4.68, pp_battle: 97, mid_battle: 94, death_index: 91, clutch_index: 95, discipline_ctrl: 95, impact_rating: 96 } },
  { id: 'jeff-thomson', name: 'Jeff Thomson', hiName: 'जेफ थॉमसन', shortName: 'Thommo', initials: 'JT', arch: 'express-enforcer', era: '1970s', team: 'Australia', tagline: 'Thommo · 160 km/h slingshot terror generating unmatched 70s hurry', aliases: ['Thommo'], m: { wkts_per_100: 3.4, econ_rate: 3.84, dot_pct: 61.4, bowl_sr: 29.2, false_shot_pct: 36.6, death_econ: 4.94, pp_battle: 95, mid_battle: 89, death_index: 87, clutch_index: 90, discipline_ctrl: 88, impact_rating: 91 } },
  { id: 'courtney-walsh', name: 'Courtney Walsh', hiName: 'कर्टनी वॉल्श', shortName: 'Walsh', initials: 'CW', arch: 'swing-king', era: '1980s', team: 'West Indies', tagline: 'Tireless 6’6” bounce metronome & first bowler to 500 Test wickets', m: { wkts_per_100: 3.3, econ_rate: 3.83, dot_pct: 62.6, bowl_sr: 30.2, false_shot_pct: 32.8, death_econ: 4.82, pp_battle: 92, mid_battle: 93, death_index: 90, clutch_index: 92, discipline_ctrl: 96, impact_rating: 92 } },
  { id: 'abdul-qadir', name: 'Abdul Qadir', hiName: 'अब्दुल कादिर', shortName: 'Qadir', initials: 'AQ', arch: 'wrist-spin-attacker', era: '1980s', team: 'Pakistan', tagline: 'Dancing run-up leg-spin wizard who kept wrist spin alive in the 80s', m: { wkts_per_100: 3.6, econ_rate: 4.06, dot_pct: 59.6, bowl_sr: 27.6, false_shot_pct: 36.2, death_econ: 5.12, pp_battle: 84, mid_battle: 96, death_index: 89, clutch_index: 92, discipline_ctrl: 92, impact_rating: 93 } },
  { id: 'bishan-singh-bedi', name: 'Bishan Singh Bedi', hiName: 'बिशन सिंह बेदी', shortName: 'Bedi', initials: 'BSB', arch: 'mystery-spinner', era: '1970s', team: 'India', tagline: 'Poetry in motion · Sublime left-arm flight, loop & 1975 WC spell', m: { wkts_per_100: 3.1, econ_rate: 3.48, dot_pct: 64.2, bowl_sr: 32.0, false_shot_pct: 33.8, death_econ: 4.55, pp_battle: 86, mid_battle: 96, death_index: 85, clutch_index: 90, discipline_ctrl: 97, impact_rating: 91 } },
  { id: 'rod-marsh', name: 'Rod Marsh', hiName: 'रॉड मार्श', shortName: 'Marsh', initials: 'RM', arch: 'keeper-enforcer', era: '1970s', team: 'Australia', tagline: 'Iron Gloves · Flying one-handed catches off Lillee & fearless lower-order runs', aliases: ['Iron Gloves'], m: { sr_per_100: 82.9, bat_avg: 26.8, boundary_pct: 12.2, control_pct: 82.0, spin_sr: 84.0, death_bat_sr: 108.4, keep_dismissals: 13.6, stumping_speed: 85, clean_glove_pct: 95.8, pp_battle: 80, mid_battle: 86, death_index: 89, clutch_index: 91, discipline_ctrl: 93, impact_rating: 90 } },
  { id: 'jeff-dujon', name: 'Jeff Dujon', hiName: 'जेफ दुजोन', shortName: 'Dujon', initials: 'JD', arch: 'keeper-enforcer', era: '1980s', team: 'West Indies', tagline: 'Acrobatic keeper to the fearsome four-pronged pace quartet + classy bat', m: { sr_per_100: 71.2, bat_avg: 30.4, boundary_pct: 9.6, control_pct: 85.4, spin_sr: 73.6, death_bat_sr: 96.2, keep_dismissals: 14.2, stumping_speed: 87, clean_glove_pct: 96.4, pp_battle: 81, mid_battle: 87, death_index: 86, clutch_index: 91, discipline_ctrl: 95, impact_rating: 90 } },
  { id: 'syed-kirmani', name: 'Syed Kirmani', hiName: 'सैयद किरमानी', shortName: 'Kirmani', initials: 'SK', arch: 'keeper-enforcer', era: '1980s', team: 'India', tagline: '1983 World Cup Best Wicketkeeper · Classic glovework & 175* partner', m: { sr_per_100: 66.8, bat_avg: 27.6, boundary_pct: 8.4, control_pct: 84.2, spin_sr: 69.0, death_bat_sr: 91.4, keep_dismissals: 13.0, stumping_speed: 89, clean_glove_pct: 95.2, pp_battle: 79, mid_battle: 85, death_index: 86, clutch_index: 92, discipline_ctrl: 94, impact_rating: 89 } },
  { id: 'mohinder-amarnath', name: 'Mohinder Amarnath', hiName: 'मोहिंदर अमरनाथ', shortName: 'Jimmy', initials: 'MA', arch: 'seam-allrounder', era: '1980s', team: 'India', tagline: '1983 World Cup Semi & Final MOTM · Hooked the fastest bowlers fearlessly', aliases: ['Jimmy'], m: { sr_per_100: 69.8, bat_avg: 36.2, boundary_pct: 9.2, control_pct: 87.8, spin_sr: 72.4, death_bat_sr: 94.8, wkts_per_100: 2.6, econ_rate: 4.18, dot_pct: 57.6, bowl_sr: 36.2, false_shot_pct: 28.4, death_econ: 5.18, pp_battle: 86, mid_battle: 91, death_index: 89, clutch_index: 97, discipline_ctrl: 92, impact_rating: 92 } },
  { id: 'ravi-shastri', name: 'Ravi Shastri', hiName: 'रवि शास्त्री', shortName: 'Shastri', initials: 'RS', arch: 'spin-allrounder', era: '1980s', team: 'India', tagline: '1985 Champion of Champions · Steady left-arm spin & versatile batting', m: { sr_per_100: 68.2, bat_avg: 33.4, boundary_pct: 8.4, control_pct: 87.2, spin_sr: 71.0, death_bat_sr: 92.4, wkts_per_100: 2.9, econ_rate: 4.21, dot_pct: 58.2, bowl_sr: 34.4, false_shot_pct: 29.2, death_econ: 5.24, pp_battle: 84, mid_battle: 91, death_index: 85, clutch_index: 91, discipline_ctrl: 93, impact_rating: 90 } },
  { id: 'krishnamachari-srikkanth', name: 'Krishnamachari Srikkanth', hiName: 'कृष्णमाचारी श्रीकांत', shortName: 'Srikkanth', initials: 'KS', arch: 'powerplay-dasher', era: '1980s', team: 'India', tagline: 'Original 1980s fearless pinch-hitter & 1983 Final top scorer', aliases: ['Cheeka'], m: { sr_per_100: 82.4, bat_avg: 31.2, boundary_pct: 15.6, control_pct: 77.4, spin_sr: 84.6, death_bat_sr: 108.0, pp_battle: 94, mid_battle: 84, death_index: 86, clutch_index: 92, discipline_ctrl: 82, impact_rating: 90 } },
];

export const CRICKET_PLAYERS: PlayerRecord[] = RAW_CRICKET_PLAYERS.map(makeCricketPlayer);

export const CRICKET_PRESETS: PresetDuel[] = [
  { id: 'sachin-vs-bumrah', label: 'Sachin vs Bumrah', playerA: 'sachin-tendulkar', playerB: 'jasprit-bumrah', split: 'regular', tier: 'p50' },
  { id: 'viv-vs-kohli', label: "Viv ('70s) vs Kohli ('10s)", playerA: 'viv-richards', playerB: 'virat-kohli', split: 'regular', tier: 'p50' },
  { id: 'marshall-vs-bumrah', label: "Marshall ('80s) vs Bumrah", playerA: 'malcolm-marshall', playerB: 'jasprit-bumrah', split: 'regular', tier: 'p50' },
  { id: 'dhoni-vs-pant', label: 'MS Dhoni vs Pant', playerA: 'ms-dhoni', playerB: 'rishabh-pant', split: 'regular', tier: 'p50' },
  { id: 'kapil-vs-hardik', label: "Kapil ('80s) vs Hardik", playerA: 'kapil-dev', playerB: 'hardik-pandya', split: 'regular', tier: 'p50' },
  { id: 'kohli-vs-sky', label: 'Kohli vs SKY', playerA: 'virat-kohli', playerB: 'suryakumar-yadav', split: 'regular', tier: 'p50' },
  { id: 'warne-vs-rashid', label: 'Warne vs Rashid', playerA: 'shane-warne', playerB: 'rashid-khan', split: 'regular', tier: 'p50' },
  { id: 'garner-vs-wasim', label: "Garner ('80s) vs Wasim", playerA: 'joel-garner', playerB: 'wasim-akram', split: 'playoffs', tier: 'p50' },
];

export const CRICKET_SPORT_CONFIG: SportPluginConfig = {
  id: 'cricket',
  label: 'Cricket',
  masthead: 'APEXSTAT  ·  CRICKET ERA COMPARISON',
  subtitle: '120+ Cricket legends & modern stars spanning the 1970s to 2020s, era-normalized across role-adaptive 6-skill profiles.',
  unitLabel: 'per 100 balls',
  plainUnitLabel: 'Per 100 Balls',
  rawModeLabel: 'Per-100 Balls',
  splitLabels: { regular: 'League / Bilaterals', playoffs: 'ICC Knockouts' },
  splitShort: { regular: 'WHITE-BALL', playoffs: 'KNOCKOUTS' },
  tierLabels: { p50: 'Career Base', p75: 'Prime Peak', p90: 'World XI Peak' },
  searchPlaceholder: 'Search 120+ Cricket players across 6 decades (Viv, Gavaskar, Kapil, Marshall, Sachin, Dhoni, Kohli, Bumrah)…',
  eras: CRICKET_ERAS,
  allMetrics: CRICKET_ALL_METRICS,
  defaultAxisKeys: ['sr_per_100', 'boundary_pct', 'control_pct', 'wkts_per_100', 'dot_pct', 'econ_rate'],
  defaultExtraKeys: ['impact_rating', 'death_index'],
  leagueStd: CRICKET_LEAGUE_STD,
  eraBaselines: CRICKET_ERA_BASELINES,
  archetypes: CRICKET_ARCHETYPES,
  players: CRICKET_PLAYERS,
  presets: CRICKET_PRESETS,
  modeConfigs: CRICKET_MODE_CONFIGS,
  defaultPlayerA: 'sachin-tendulkar',
  defaultPlayerB: 'jasprit-bumrah',
  defaultCardTiles: CRICKET_MODE_CONFIGS.clash.cardTileKeys,
  defaultTmKeys: CRICKET_MODE_CONFIGS.clash.tmKeys,
};
