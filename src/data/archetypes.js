// Curated pace-adjusted NBA archetype cohort data (1990s - 2020s)
// Metrics normalized per 100 possessions (Regular Season baseline).
// Playoff & percentile-tier adjustments are computed deterministically by duelEngine.js.

export const ERAS = [
  { id: '1990s', label: '1990s', short: "'90s", avgPace: 93.1, avgOrtg: 106.4, avgDrtg: 106.4, avg3PR: 13.8 },
  { id: '2000s', label: '2000s', short: "'00s", avgPace: 91.2, avgOrtg: 105.8, avgDrtg: 105.8, avg3PR: 19.6 },
  { id: '2010s', label: '2010s', short: "'10s", avgPace: 95.8, avgOrtg: 107.9, avgDrtg: 107.9, avg3PR: 29.1 },
  { id: '2020s', label: '2020s', short: "'20s", avgPace: 99.4, avgOrtg: 113.8, avgDrtg: 113.8, avg3PR: 39.8 },
];

export const METRIC_META = [
  { key: 'pts_per_100', label: 'Scoring', short: 'PTS/100', plainShort: 'Scoring', plainLabel: 'Points (pace-adj.)', unit: 'pts', decimals: 1, higherIsBetter: true, desc: 'Points scored per 100 possessions', plainDesc: 'Points scored per 100 team turns with the ball (higher = bigger scorer)' },
  { key: 'ast_per_100', label: 'Playmaking', short: 'AST/100', plainShort: 'Passing', plainLabel: 'Assists (pace-adj.)', unit: 'ast', decimals: 1, higherIsBetter: true, desc: 'Assists per 100 possessions', plainDesc: 'Passes leading directly to a teammate\'s basket (higher = better passer)' },
  { key: 'stl_per_100', label: 'Perimeter Disruption', short: 'STL/100', plainShort: 'Steals', plainLabel: 'Ball Takeaways', unit: 'stl', decimals: 1, higherIsBetter: true, desc: 'Steals per 100 possessions', plainDesc: 'Taking the ball away from the opponent (higher = more disruptive defender)' },
  { key: 'blk_per_100', label: 'Rim Protection', short: 'BLK/100', plainShort: 'Blocks', plainLabel: 'Shots Blocked', unit: 'blk', decimals: 1, higherIsBetter: true, desc: 'Blocks per 100 possessions', plainDesc: 'Swatting opponent shots near the basket (higher = stronger rim protector)' },
  { key: 'three_pt_rate', label: 'Spacing Gravity', short: '3PA%', plainShort: '3-Pt Threat', plainLabel: 'Long-Range Shots', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Share of field goal attempts from 3PT range', plainDesc: 'Percent of shots taken from the 3-point arc — stretches defenders out' },
  { key: 'drtg', label: 'Defense (DRtg)', short: 'DRtg', plainShort: 'Defense ↓', plainLabel: 'Points Allowed ↓', unit: '', decimals: 0, higherIsBetter: false, desc: 'Defensive rating (lower = stronger defense)', plainDesc: 'Points the other team scores per 100 turns (LOWER is better; radar flips outward)' },
];

export const EXTRA_METRICS = [
  { key: 'ortg', label: 'Off. Rating', short: 'ORtg', plainShort: 'Offense', plainLabel: 'Team Off. Impact', unit: '', decimals: 0, higherIsBetter: true, plainDesc: 'Points scored per 100 turns when involved (higher = more efficient offense)' },
  { key: 'reb_per_100', label: 'Rebounding', short: 'REB/100', plainShort: 'Rebounds', plainLabel: 'Missed Shots Grabbed', unit: 'reb', decimals: 1, higherIsBetter: true, plainDesc: 'Missed shots grabbed off the rim per 100 turns (higher = dominates boards)' },
];

// Global league standard deviations across eras for pace-adjusted z-score computation
export const LEAGUE_STD = {
  pts_per_100: 5.4,
  ast_per_100: 2.9,
  reb_per_100: 3.8,
  stl_per_100: 0.55,
  blk_per_100: 0.72,
  three_pt_rate: 13.2,
  ortg: 5.8,
  drtg: 4.1,
};

// Era league baselines for non-rating counting stats (per 100 possessions)
export const ERA_BASELINES = {
  '1990s': { pts_per_100: 20.8, ast_per_100: 4.5, reb_per_100: 8.6, stl_per_100: 1.5, blk_per_100: 0.9, three_pt_rate: 13.8, ortg: 106.4, drtg: 106.4 },
  '2000s': { pts_per_100: 20.5, ast_per_100: 4.3, reb_per_100: 8.5, stl_per_100: 1.4, blk_per_100: 0.9, three_pt_rate: 19.6, ortg: 105.8, drtg: 105.8 },
  '2010s': { pts_per_100: 21.3, ast_per_100: 4.6, reb_per_100: 8.7, stl_per_100: 1.4, blk_per_100: 0.9, three_pt_rate: 29.1, ortg: 107.9, drtg: 107.9 },
  '2020s': { pts_per_100: 22.6, ast_per_100: 5.0, reb_per_100: 8.8, stl_per_100: 1.3, blk_per_100: 0.9, three_pt_rate: 39.8, ortg: 113.8, drtg: 113.8 },
};

export const ARCHETYPES = [
  {
    slug: 'two-way-wing',
    label: 'Two-Way Wing',
    roleTag: 'Wing',
    summary: 'High-usage perimeter scorer who guards the opponent\'s best creator.',
    eras: {
      '1990s': {
        cohort_size: 47,
        exemplars: ['Michael Jordan', 'Scottie Pippen', 'Eddie Jones'],
        metrics: { pts_per_100: 24.1, ast_per_100: 4.8, reb_per_100: 7.4, stl_per_100: 2.3, blk_per_100: 0.9, three_pt_rate: 8.6, ortg: 112, drtg: 104 },
      },
      '2000s': {
        cohort_size: 52,
        exemplars: ['Kobe Bryant', 'Shawn Marion', 'Ron Artest'],
        metrics: { pts_per_100: 25.0, ast_per_100: 4.5, reb_per_100: 7.6, stl_per_100: 2.0, blk_per_100: 0.9, three_pt_rate: 21.4, ortg: 110, drtg: 103 },
      },
      '2010s': {
        cohort_size: 58,
        exemplars: ['Kawhi Leonard', 'Paul George', 'Jimmy Butler'],
        metrics: { pts_per_100: 25.4, ast_per_100: 4.9, reb_per_100: 8.1, stl_per_100: 2.1, blk_per_100: 0.8, three_pt_rate: 31.8, ortg: 114, drtg: 104 },
      },
      '2020s': {
        cohort_size: 49,
        exemplars: ['Kawhi Leonard', 'Jaylen Brown', 'Jalen Williams'],
        metrics: { pts_per_100: 27.2, ast_per_100: 5.1, reb_per_100: 7.9, stl_per_100: 1.7, blk_per_100: 0.8, three_pt_rate: 36.4, ortg: 117, drtg: 110 },
      },
    },
  },
  {
    slug: 'stretch-five',
    label: 'Stretch Five',
    roleTag: 'Center',
    summary: 'Floor-spacing center who bends rim protection out to the 3-point arc.',
    eras: {
      '1990s': {
        cohort_size: 16,
        exemplars: ['Sam Perkins', 'Arvydas Sabonis', 'Clifford Robinson'],
        metrics: { pts_per_100: 20.4, ast_per_100: 2.9, reb_per_100: 10.6, stl_per_100: 1.1, blk_per_100: 1.5, three_pt_rate: 16.2, ortg: 109, drtg: 106 },
      },
      '2000s': {
        cohort_size: 21,
        exemplars: ['Rasheed Wallace', 'Mehmet Okur', 'Brad Miller'],
        metrics: { pts_per_100: 21.8, ast_per_100: 3.1, reb_per_100: 11.4, stl_per_100: 1.0, blk_per_100: 1.5, three_pt_rate: 24.8, ortg: 111, drtg: 105 },
      },
      '2010s': {
        cohort_size: 27,
        exemplars: ['Al Horford', 'Marc Gasol', 'Brook Lopez'],
        metrics: { pts_per_100: 23.4, ast_per_100: 4.3, reb_per_100: 11.2, stl_per_100: 0.9, blk_per_100: 1.7, three_pt_rate: 29.6, ortg: 114, drtg: 106 },
      },
      '2020s': {
        cohort_size: 31,
        exemplars: ['Nikola Jokić', 'Joel Embiid', 'Karl-Anthony Towns'],
        metrics: { pts_per_100: 26.8, ast_per_100: 5.2, reb_per_100: 12.8, stl_per_100: 0.7, blk_per_100: 1.4, three_pt_rate: 36.1, ortg: 118, drtg: 110 },
      },
    },
  },
  {
    slug: 'floor-general-pg',
    label: 'Floor-General PG',
    roleTag: 'Guard',
    summary: 'Tempo-controlling orchestrator maximizing assist-to-turnover efficiency.',
    eras: {
      '1990s': {
        cohort_size: 44,
        exemplars: ['John Stockton', 'Gary Payton', 'Mark Jackson'],
        metrics: { pts_per_100: 19.6, ast_per_100: 11.4, reb_per_100: 4.8, stl_per_100: 2.4, blk_per_100: 0.3, three_pt_rate: 16.5, ortg: 114, drtg: 105 },
      },
      '2000s': {
        cohort_size: 49,
        exemplars: ['Steve Nash', 'Jason Kidd', 'Chris Paul'],
        metrics: { pts_per_100: 20.9, ast_per_100: 11.8, reb_per_100: 5.6, stl_per_100: 2.1, blk_per_100: 0.3, three_pt_rate: 25.4, ortg: 116, drtg: 106 },
      },
      '2010s': {
        cohort_size: 41,
        exemplars: ['Chris Paul', 'Kyle Lowry', 'Rajon Rondo'],
        metrics: { pts_per_100: 21.8, ast_per_100: 11.2, reb_per_100: 5.8, stl_per_100: 2.0, blk_per_100: 0.3, three_pt_rate: 33.2, ortg: 117, drtg: 106 },
      },
      '2020s': {
        cohort_size: 34,
        exemplars: ['Tyrese Haliburton', 'Chris Paul', 'Mike Conley'],
        metrics: { pts_per_100: 23.1, ast_per_100: 11.9, reb_per_100: 5.5, stl_per_100: 1.6, blk_per_100: 0.4, three_pt_rate: 46.8, ortg: 121, drtg: 113 },
      },
    },
  },
  {
    slug: 'heliocentric-creator',
    label: 'Heliocentric Creator',
    roleTag: 'Guard',
    summary: 'Ultra-high-usage engine generating both 30+ PTS/100 and elite playmaking.',
    eras: {
      '1990s': {
        cohort_size: 19,
        exemplars: ['Penny Hardaway', 'Tim Hardaway', 'Kevin Johnson'],
        metrics: { pts_per_100: 26.8, ast_per_100: 9.2, reb_per_100: 5.2, stl_per_100: 1.9, blk_per_100: 0.4, three_pt_rate: 18.4, ortg: 113, drtg: 107 },
      },
      '2000s': {
        cohort_size: 26,
        exemplars: ['Allen Iverson', 'LeBron James', 'Dwyane Wade'],
        metrics: { pts_per_100: 31.2, ast_per_100: 8.6, reb_per_100: 6.4, stl_per_100: 2.1, blk_per_100: 0.6, three_pt_rate: 19.2, ortg: 112, drtg: 106 },
      },
      '2010s': {
        cohort_size: 29,
        exemplars: ['James Harden', 'Russell Westbrook', 'LeBron James'],
        metrics: { pts_per_100: 33.4, ast_per_100: 10.4, reb_per_100: 8.6, stl_per_100: 1.9, blk_per_100: 0.6, three_pt_rate: 36.7, ortg: 116, drtg: 108 },
      },
      '2020s': {
        cohort_size: 32,
        exemplars: ['Luka Dončić', 'Shai Gilgeous-Alexander', 'Trae Young'],
        metrics: { pts_per_100: 35.8, ast_per_100: 10.9, reb_per_100: 8.4, stl_per_100: 1.6, blk_per_100: 0.6, three_pt_rate: 40.5, ortg: 119, drtg: 114 },
      },
    },
  },
  {
    slug: 'three-and-d-wing',
    label: '3&D Specialist',
    roleTag: 'Wing',
    summary: 'Low-usage catch-and-shoot spacer locking down perimeter assignments.',
    eras: {
      '1990s': {
        cohort_size: 24,
        exemplars: ['Mario Elie', 'Dan Majerle', 'Stacey Augmon'],
        metrics: { pts_per_100: 15.8, ast_per_100: 3.1, reb_per_100: 5.5, stl_per_100: 1.7, blk_per_100: 0.5, three_pt_rate: 31.5, ortg: 111, drtg: 104 },
      },
      '2000s': {
        cohort_size: 38,
        exemplars: ['Bruce Bowen', 'Shane Battier', 'Raja Bell'],
        metrics: { pts_per_100: 15.1, ast_per_100: 2.8, reb_per_100: 5.9, stl_per_100: 1.6, blk_per_100: 0.7, three_pt_rate: 43.2, ortg: 110, drtg: 102 },
      },
      '2010s': {
        cohort_size: 63,
        exemplars: ['Danny Green', 'Robert Covington', 'Trevor Ariza'],
        metrics: { pts_per_100: 16.4, ast_per_100: 2.7, reb_per_100: 6.8, stl_per_100: 1.9, blk_per_100: 0.9, three_pt_rate: 56.4, ortg: 112, drtg: 104 },
      },
      '2020s': {
        cohort_size: 74,
        exemplars: ['OG Anunoby', 'Herb Jones', 'Alex Caruso'],
        metrics: { pts_per_100: 17.6, ast_per_100: 3.0, reb_per_100: 6.4, stl_per_100: 1.8, blk_per_100: 0.9, three_pt_rate: 59.8, ortg: 116, drtg: 109 },
      },
    },
  },
  {
    slug: 'rim-running-big',
    label: 'Rim-Running Big',
    roleTag: 'Center',
    summary: 'Vertical lob threat, screen-setter, and paint-protecting anchor.',
    eras: {
      '1990s': {
        cohort_size: 46,
        exemplars: ['Shawn Kemp', 'Dikembe Mutombo', 'Alonzo Mourning'],
        metrics: { pts_per_100: 19.2, ast_per_100: 1.9, reb_per_100: 14.6, stl_per_100: 1.0, blk_per_100: 3.1, three_pt_rate: 0.6, ortg: 111, drtg: 100 },
      },
      '2000s': {
        cohort_size: 51,
        exemplars: ['Dwight Howard', 'Tyson Chandler', 'Marcus Camby'],
        metrics: { pts_per_100: 18.7, ast_per_100: 1.7, reb_per_100: 15.2, stl_per_100: 1.0, blk_per_100: 2.9, three_pt_rate: 0.5, ortg: 113, drtg: 99 },
      },
      '2010s': {
        cohort_size: 48,
        exemplars: ['DeAndre Jordan', 'Rudy Gobert', 'Clint Capela'],
        metrics: { pts_per_100: 19.6, ast_per_100: 1.8, reb_per_100: 15.8, stl_per_100: 0.9, blk_per_100: 2.7, three_pt_rate: 0.8, ortg: 121, drtg: 102 },
      },
      '2020s': {
        cohort_size: 43,
        exemplars: ['Rudy Gobert', 'Jarrett Allen', 'Dereck Lively II'],
        metrics: { pts_per_100: 20.5, ast_per_100: 2.4, reb_per_100: 15.4, stl_per_100: 0.9, blk_per_100: 2.5, three_pt_rate: 1.4, ortg: 126, drtg: 107 },
      },
    },
  },
  {
    slug: 'movement-shooter',
    label: 'Movement Shooter',
    roleTag: 'Guard',
    summary: 'Relentless off-ball screen navigator generating elite perimeter gravity.',
    eras: {
      '1990s': {
        cohort_size: 28,
        exemplars: ['Reggie Miller', 'Dell Curry', 'Mitch Richmond'],
        metrics: { pts_per_100: 24.4, ast_per_100: 3.9, reb_per_100: 4.3, stl_per_100: 1.4, blk_per_100: 0.3, three_pt_rate: 34.2, ortg: 117, drtg: 108 },
      },
      '2000s': {
        cohort_size: 35,
        exemplars: ['Ray Allen', 'Rip Hamilton', 'Peja Stojaković'],
        metrics: { pts_per_100: 24.9, ast_per_100: 4.2, reb_per_100: 5.0, stl_per_100: 1.3, blk_per_100: 0.3, three_pt_rate: 39.6, ortg: 115, drtg: 107 },
      },
      '2010s': {
        cohort_size: 42,
        exemplars: ['Stephen Curry', 'Klay Thompson', 'JJ Redick'],
        metrics: { pts_per_100: 27.6, ast_per_100: 4.8, reb_per_100: 5.1, stl_per_100: 1.4, blk_per_100: 0.4, three_pt_rate: 52.8, ortg: 119, drtg: 108 },
      },
      '2020s': {
        cohort_size: 46,
        exemplars: ['Stephen Curry', 'Desmond Bane', 'Klay Thompson'],
        metrics: { pts_per_100: 28.4, ast_per_100: 5.3, reb_per_100: 5.4, stl_per_100: 1.2, blk_per_100: 0.4, three_pt_rate: 58.6, ortg: 121, drtg: 114 },
      },
    },
  },
  {
    slug: 'post-hub-big',
    label: 'Post-Up Bruiser',
    roleTag: 'Center',
    summary: 'Paint-commanding interior scorer who collapses defenses from the low block.',
    eras: {
      '1990s': {
        cohort_size: 42,
        exemplars: ['Hakeem Olajuwon', 'Shaquille O\'Neal', 'David Robinson'],
        metrics: { pts_per_100: 29.8, ast_per_100: 3.7, reb_per_100: 14.4, stl_per_100: 1.5, blk_per_100: 3.4, three_pt_rate: 0.9, ortg: 114, drtg: 100 },
      },
      '2000s': {
        cohort_size: 37,
        exemplars: ['Shaquille O\'Neal', 'Tim Duncan', 'Yao Ming'],
        metrics: { pts_per_100: 29.1, ast_per_100: 3.9, reb_per_100: 14.7, stl_per_100: 1.0, blk_per_100: 2.9, three_pt_rate: 1.1, ortg: 113, drtg: 100 },
      },
      '2010s': {
        cohort_size: 24,
        exemplars: ['DeMarcus Cousins', 'LaMarcus Aldridge', 'Al Jefferson'],
        metrics: { pts_per_100: 28.4, ast_per_100: 3.8, reb_per_100: 13.6, stl_per_100: 1.2, blk_per_100: 1.8, three_pt_rate: 7.4, ortg: 110, drtg: 105 },
      },
      '2020s': {
        cohort_size: 19,
        exemplars: ['Joel Embiid', 'Domantas Sabonis', 'Alperen Şengün'],
        metrics: { pts_per_100: 30.6, ast_per_100: 6.4, reb_per_100: 14.5, stl_per_100: 1.2, blk_per_100: 1.6, three_pt_rate: 12.8, ortg: 120, drtg: 110 },
      },
    },
  },
  {
    slug: 'point-forward',
    label: 'Point Forward',
    roleTag: 'Forward',
    summary: 'Oversized facilitator initiating offense from the wing and grab-and-go rebounds.',
    eras: {
      '1990s': {
        cohort_size: 23,
        exemplars: ['Scottie Pippen', 'Grant Hill', 'Toni Kukoč'],
        metrics: { pts_per_100: 22.8, ast_per_100: 7.4, reb_per_100: 9.2, stl_per_100: 2.1, blk_per_100: 0.9, three_pt_rate: 14.8, ortg: 111, drtg: 104 },
      },
      '2000s': {
        cohort_size: 27,
        exemplars: ['Lamar Odom', 'Andrei Kirilenko', 'Hedo Türkoğlu'],
        metrics: { pts_per_100: 21.4, ast_per_100: 6.9, reb_per_100: 10.1, stl_per_100: 1.6, blk_per_100: 1.3, three_pt_rate: 22.6, ortg: 110, drtg: 104 },
      },
      '2010s': {
        cohort_size: 31,
        exemplars: ['LeBron James', 'Draymond Green', 'Giannis Antetokounmpo'],
        metrics: { pts_per_100: 24.7, ast_per_100: 8.4, reb_per_100: 10.6, stl_per_100: 1.9, blk_per_100: 1.2, three_pt_rate: 25.1, ortg: 115, drtg: 104 },
      },
      '2020s': {
        cohort_size: 36,
        exemplars: ['Scottie Barnes', 'Paolo Banchero', 'Franz Wagner'],
        metrics: { pts_per_100: 25.9, ast_per_100: 7.8, reb_per_100: 10.2, stl_per_100: 1.5, blk_per_100: 1.1, three_pt_rate: 28.9, ortg: 116, drtg: 111 },
      },
    },
  },
  {
    slug: 'slashing-guard',
    label: 'Slashing Combo Guard',
    roleTag: 'Guard',
    summary: 'Downhill rim-pressure guard who bends defenses with burst and free throws.',
    eras: {
      '1990s': {
        cohort_size: 41,
        exemplars: ['Clyde Drexler', 'Latrell Sprewell', 'Kendall Gill'],
        metrics: { pts_per_100: 25.6, ast_per_100: 5.8, reb_per_100: 6.4, stl_per_100: 2.0, blk_per_100: 0.6, three_pt_rate: 15.1, ortg: 111, drtg: 107 },
      },
      '2000s': {
        cohort_size: 47,
        exemplars: ['Manu Ginóbili', 'Tony Parker', 'Dwyane Wade'],
        metrics: { pts_per_100: 26.8, ast_per_100: 6.3, reb_per_100: 5.7, stl_per_100: 1.8, blk_per_100: 0.5, three_pt_rate: 18.9, ortg: 112, drtg: 106 },
      },
      '2010s': {
        cohort_size: 50,
        exemplars: ['Kyrie Irving', 'John Wall', 'DeMar DeRozan'],
        metrics: { pts_per_100: 28.1, ast_per_100: 6.6, reb_per_100: 5.6, stl_per_100: 1.7, blk_per_100: 0.5, three_pt_rate: 24.4, ortg: 113, drtg: 108 },
      },
      '2020s': {
        cohort_size: 54,
        exemplars: ['Anthony Edwards', 'Ja Morant', 'De\'Aaron Fox'],
        metrics: { pts_per_100: 30.4, ast_per_100: 6.9, reb_per_100: 6.2, stl_per_100: 1.6, blk_per_100: 0.6, three_pt_rate: 31.8, ortg: 116, drtg: 113 },
      },
    },
  },
  {
    slug: 'switchable-four',
    label: 'Switchable Small-Ball 4',
    roleTag: 'Forward',
    summary: 'Positionless defensive eraser who switches 1-through-5 and anchors small lineups.',
    eras: {
      '1990s': {
        cohort_size: 29,
        exemplars: ['Dennis Rodman', 'Anthony Mason', 'Robert Horry'],
        metrics: { pts_per_100: 14.6, ast_per_100: 3.6, reb_per_100: 13.8, stl_per_100: 1.5, blk_per_100: 1.2, three_pt_rate: 11.4, ortg: 109, drtg: 101 },
      },
      '2000s': {
        cohort_size: 34,
        exemplars: ['Shawn Marion', 'Josh Smith', 'Andrei Kirilenko'],
        metrics: { pts_per_100: 18.9, ast_per_100: 3.4, reb_per_100: 12.1, stl_per_100: 1.9, blk_per_100: 2.2, three_pt_rate: 16.8, ortg: 111, drtg: 101 },
      },
      '2010s': {
        cohort_size: 45,
        exemplars: ['Draymond Green', 'Serge Ibaka', 'P.J. Tucker'],
        metrics: { pts_per_100: 17.8, ast_per_100: 4.9, reb_per_100: 11.4, stl_per_100: 1.7, blk_per_100: 1.9, three_pt_rate: 33.4, ortg: 114, drtg: 102 },
      },
      '2020s': {
        cohort_size: 51,
        exemplars: ['Bam Adebayo', 'Evan Mobley', 'Jaren Jackson Jr.'],
        metrics: { pts_per_100: 21.8, ast_per_100: 4.5, reb_per_100: 12.2, stl_per_100: 1.5, blk_per_100: 2.2, three_pt_rate: 27.6, ortg: 117, drtg: 107 },
      },
    },
  },
  {
    slug: 'microwave-sixth-man',
    label: 'Microwave Scorer',
    roleTag: 'Guard',
    summary: 'Instant-offense shot creator built to ignite bench lineups in short bursts.',
    eras: {
      '1990s': {
        cohort_size: 38,
        exemplars: ['Ricky Pierce', 'Toni Kukoč', 'Detlef Schrempf'],
        metrics: { pts_per_100: 25.4, ast_per_100: 4.6, reb_per_100: 5.8, stl_per_100: 1.4, blk_per_100: 0.4, three_pt_rate: 21.8, ortg: 113, drtg: 108 },
      },
      '2000s': {
        cohort_size: 44,
        exemplars: ['Jason Terry', 'Jamal Crawford', 'Ben Gordon'],
        metrics: { pts_per_100: 26.2, ast_per_100: 5.1, reb_per_100: 4.5, stl_per_100: 1.5, blk_per_100: 0.3, three_pt_rate: 33.6, ortg: 111, drtg: 109 },
      },
      '2010s': {
        cohort_size: 49,
        exemplars: ['Lou Williams', 'Jamal Crawford', 'Eric Gordon'],
        metrics: { pts_per_100: 27.8, ast_per_100: 5.7, reb_per_100: 4.2, stl_per_100: 1.4, blk_per_100: 0.3, three_pt_rate: 38.4, ortg: 114, drtg: 111 },
      },
      '2020s': {
        cohort_size: 52,
        exemplars: ['Malik Monk', 'Jordan Clarkson', 'Payton Pritchard'],
        metrics: { pts_per_100: 28.9, ast_per_100: 6.1, reb_per_100: 4.8, stl_per_100: 1.2, blk_per_100: 0.4, three_pt_rate: 45.2, ortg: 116, drtg: 116 },
      },
    },
  },
];

export const PRESET_DUELS = [
  {
    id: 'flagship',
    label: "'90s Two-Way Wing vs '20s Stretch Five",
    a: 'two-way-wing',
    eraA: '1990s',
    b: 'stretch-five',
    eraB: '2020s',
    split: 'regular',
    tier: 'p50',
  },
  {
    id: 'pg-evolution',
    label: "'90s Floor General vs '20s Heliocentric",
    a: 'floor-general-pg',
    eraA: '1990s',
    b: 'heliocentric-creator',
    eraB: '2020s',
    split: 'regular',
    tier: 'p50',
  },
  {
    id: 'big-clash',
    label: "'90s Post Bruiser vs '20s Switchable 4",
    a: 'post-hub-big',
    eraA: '1990s',
    b: 'switchable-four',
    eraB: '2020s',
    split: 'playoffs',
    tier: 'p75',
  },
  {
    id: 'era-shift',
    label: "Era Shift: '90s vs '20s Stretch Five",
    a: 'stretch-five',
    eraA: '1990s',
    b: 'stretch-five',
    eraB: '2020s',
    split: 'regular',
    tier: 'p50',
  },
];

// Additional famous player aliases & nicknames mapped to their closest archetype + era
export const PLAYER_ALIASES = [
  { name: 'MJ (Michael Jordan)', aliases: ['mj', 'air jordan'], slug: 'two-way-wing', era: '1990s' },
  { name: 'Shaq (Shaquille O\'Neal)', aliases: ['shaq'], slug: 'post-hub-big', era: '1990s' },
  { name: 'Steph Curry', aliases: ['steph', 'chef curry'], slug: 'movement-shooter', era: '2010s' },
  { name: 'Joker (Nikola Jokić)', aliases: ['joker', 'jokic'], slug: 'stretch-five', era: '2020s' },
  { name: 'KAT (Karl-Anthony Towns)', aliases: ['kat'], slug: 'stretch-five', era: '2020s' },
  { name: 'SGA (Shai Gilgeous-Alexander)', aliases: ['sga', 'shai'], slug: 'heliocentric-creator', era: '2020s' },
  { name: 'Luka Dončić', aliases: ['luka', 'doncic'], slug: 'heliocentric-creator', era: '2020s' },
  { name: 'CP3 (Chris Paul)', aliases: ['cp3'], slug: 'floor-general-pg', era: '2000s' },
  { name: 'AI (Allen Iverson)', aliases: ['ai', 'the answer'], slug: 'heliocentric-creator', era: '2000s' },
  { name: 'Kevin Durant', aliases: ['kd', 'durant'], slug: 'two-way-wing', era: '2010s' },
  { name: 'Dirk Nowitzki', aliases: ['dirk'], slug: 'stretch-five', era: '2000s' },
  { name: 'Victor Wembanyama', aliases: ['wemby', 'wembanyama'], slug: 'stretch-five', era: '2020s' },
  { name: 'Jayson Tatum', aliases: ['tatum'], slug: 'two-way-wing', era: '2020s' },
  { name: 'Ant (Anthony Edwards)', aliases: ['ant', 'ant-man'], slug: 'slashing-guard', era: '2020s' },
  { name: 'Giannis Antetokounmpo', aliases: ['greek freak', 'giannis'], slug: 'point-forward', era: '2010s' },
  { name: 'D-Wade (Dwyane Wade)', aliases: ['d-wade', 'dwade'], slug: 'slashing-guard', era: '2000s' },
];

