// Curated per-100-balls Cricket archetype cohort data (1990s - 2020s)
// Covers white-ball & T20-era evolution with trending 2025-2026 stars + all-time legends.

export const CRICKET_ERAS = [
  { id: '1990s', label: '1990s', short: "'90s", avgSR: 74.5, avgEcon: 4.85, avgBdry: 9.2 },
  { id: '2000s', label: '2000s', short: "'00s", avgSR: 86.2, avgEcon: 5.75, avgBdry: 11.8 },
  { id: '2010s', label: '2010s', short: "'10s", avgSR: 118.4, avgEcon: 7.45, avgBdry: 16.4 },
  { id: '2020s', label: '2020s', short: "'20s", avgSR: 138.6, avgEcon: 8.55, avgBdry: 20.6 },
];

export const CRICKET_METRIC_META = [
  { key: 'sr_per_100', label: 'Strike Rate', short: 'SR', plainShort: 'Scoring Speed', plainLabel: 'Runs / 100 Balls', unit: '', decimals: 1, higherIsBetter: true, desc: 'Runs scored per 100 balls faced', plainDesc: 'How fast the player scores per 100 balls (higher = more explosive)' },
  { key: 'boundary_pct', label: 'Boundary %', short: 'BDRY%', plainShort: 'Boundary Power', plainLabel: '4s & 6s Share', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls hit for fours or sixes', plainDesc: 'Share of balls smashed for 4s or 6s (higher = bigger boundary hitter)' },
  { key: 'control_pct', label: 'Shot Control', short: 'CTRL%', plainShort: 'Consistency', plainLabel: 'Control Index', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of deliveries played cleanly / low false-shot rate', plainDesc: 'How reliably the player avoids mistakes and holds control (higher = steadier)' },
  { key: 'wkts_per_100', label: 'Wicket Threat', short: 'WKT/100', plainShort: 'Wickets', plainLabel: 'Wickets / 100 Balls', unit: '', decimals: 1, higherIsBetter: true, desc: 'Wickets taken per 100 balls bowled', plainDesc: 'How often the bowler strikes per 100 balls (higher = deadlier wicket-taker)' },
  { key: 'dot_pct', label: 'Dot-Ball Squeeze', short: 'DOT%', plainShort: 'Dot Pressure', plainLabel: 'Scoreless Balls', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Percentage of balls bowled with zero runs conceded', plainDesc: 'Share of deliveries where batters cannot score (higher = strangles scoring)' },
  { key: 'econ_rate', label: 'Economy (RPO)', short: 'ECON', plainShort: 'Economy ↓', plainLabel: 'Runs / Over ↓', unit: '', decimals: 2, higherIsBetter: false, desc: 'Runs conceded per over (lower = tighter bowling)', plainDesc: 'Runs given away per 6-ball over (LOWER is better; radar flips outward)' },
];

export const CRICKET_EXTRA_METRICS = [
  { key: 'impact_rating', label: 'Match Impact', short: 'IMP', plainShort: 'Match Impact', plainLabel: 'Overall Impact', unit: '', decimals: 0, higherIsBetter: true, plainDesc: 'Composite per-100-balls match-winning impact index (higher = bigger game-changer)' },
  { key: 'death_index', label: 'Clutch Overs', short: 'CLUTCH', plainShort: 'Death Overs', plainLabel: 'Final-Overs Index', unit: '', decimals: 0, higherIsBetter: true, plainDesc: 'Performance rating under maximum pressure in the final 4–5 overs' },
];

export const CRICKET_LEAGUE_STD = {
  sr_per_100: 24.0,
  boundary_pct: 5.8,
  control_pct: 7.2,
  wkts_per_100: 1.75,
  dot_pct: 12.5,
  econ_rate: 1.05,
  impact_rating: 9.5,
  death_index: 10.2,
};

export const CRICKET_ERA_BASELINES = {
  '1990s': { sr_per_100: 74.5, boundary_pct: 9.2, control_pct: 78.0, wkts_per_100: 2.3, dot_pct: 48.0, econ_rate: 4.85, impact_rating: 72, death_index: 70 },
  '2000s': { sr_per_100: 86.2, boundary_pct: 11.8, control_pct: 77.5, wkts_per_100: 2.5, dot_pct: 45.0, econ_rate: 5.75, impact_rating: 74, death_index: 72 },
  '2010s': { sr_per_100: 118.4, boundary_pct: 16.4, control_pct: 76.5, wkts_per_100: 2.8, dot_pct: 39.5, econ_rate: 7.45, impact_rating: 76, death_index: 75 },
  '2020s': { sr_per_100: 138.6, boundary_pct: 20.6, control_pct: 75.5, wkts_per_100: 3.0, dot_pct: 36.8, econ_rate: 8.55, impact_rating: 78, death_index: 77 },
};

export const CRICKET_ARCHETYPES = [
  {
    slug: 'anchor-batter',
    label: 'Anchor Batter',
    roleTag: 'Batter',
    summary: 'High-control run machine who paces chases and dominates middle overs.',
    eras: {
      '1990s': {
        cohort_size: 46,
        exemplars: ['Sachin Tendulkar', 'Brian Lara', 'Michael Bevan'],
        metrics: { sr_per_100: 86.4, boundary_pct: 11.8, control_pct: 89.2, wkts_per_100: 0.8, dot_pct: 36.0, econ_rate: 5.15, impact_rating: 86, death_index: 84 },
      },
      '2000s': {
        cohort_size: 51,
        exemplars: ['Ricky Ponting', 'Kumar Sangakkara', 'Jacques Kallis'],
        metrics: { sr_per_100: 89.5, boundary_pct: 12.6, control_pct: 88.6, wkts_per_100: 0.7, dot_pct: 35.0, econ_rate: 5.95, impact_rating: 85, death_index: 83 },
      },
      '2010s': {
        cohort_size: 54,
        exemplars: ['Virat Kohli', 'Kane Williamson', 'Joe Root'],
        metrics: { sr_per_100: 128.4, boundary_pct: 16.8, control_pct: 90.4, wkts_per_100: 0.4, dot_pct: 31.0, econ_rate: 7.85, impact_rating: 90, death_index: 88 },
      },
      '2020s': {
        cohort_size: 48,
        exemplars: ['Shubman Gill', 'Virat Kohli', 'Rachin Ravindra'],
        metrics: { sr_per_100: 139.2, boundary_pct: 19.4, control_pct: 89.1, wkts_per_100: 0.5, dot_pct: 30.0, econ_rate: 8.85, impact_rating: 88, death_index: 85 },
      },
    },
  },
  {
    slug: 'death-specialist',
    label: 'Death-Overs Specialist',
    roleTag: 'Bowler',
    summary: 'Yorker-and-slower-ball tactician who closes out innings under max pressure.',
    eras: {
      '1990s': {
        cohort_size: 28,
        exemplars: ['Wasim Akram', 'Waqar Younis', 'Darren Gough'],
        metrics: { sr_per_100: 66.2, boundary_pct: 6.4, control_pct: 67.5, wkts_per_100: 5.1, dot_pct: 58.2, econ_rate: 4.18, impact_rating: 88, death_index: 91 },
      },
      '2000s': {
        cohort_size: 33,
        exemplars: ['Lasith Malinga', 'Nathan Bracken', 'Umar Gul'],
        metrics: { sr_per_100: 68.5, boundary_pct: 7.1, control_pct: 66.8, wkts_per_100: 5.4, dot_pct: 54.6, econ_rate: 4.92, impact_rating: 89, death_index: 93 },
      },
      '2010s': {
        cohort_size: 39,
        exemplars: ['Jasprit Bumrah', 'Mitchell Starc', 'Bhuvneshwar Kumar'],
        metrics: { sr_per_100: 76.4, boundary_pct: 8.2, control_pct: 68.0, wkts_per_100: 5.6, dot_pct: 49.8, econ_rate: 6.42, impact_rating: 92, death_index: 95 },
      },
      '2020s': {
        cohort_size: 36,
        exemplars: ['Jasprit Bumrah', 'Matheesha Pathirana', 'Arshdeep Singh'],
        metrics: { sr_per_100: 82.0, boundary_pct: 9.1, control_pct: 69.2, wkts_per_100: 5.9, dot_pct: 48.6, econ_rate: 6.95, impact_rating: 95, death_index: 97 },
      },
    },
  },
  {
    slug: 'powerplay-dasher',
    label: 'Powerplay Dasher',
    roleTag: 'Batter',
    summary: 'Fearless opener who destroys the field restrictions in the first 6 overs.',
    eras: {
      '1990s': {
        cohort_size: 31,
        exemplars: ['Sanath Jayasuriya', 'Romesh Kaluwitharana', 'Mark Waugh'],
        metrics: { sr_per_100: 96.8, boundary_pct: 16.4, control_pct: 77.2, wkts_per_100: 1.6, dot_pct: 42.0, econ_rate: 5.05, impact_rating: 85, death_index: 78 },
      },
      '2000s': {
        cohort_size: 38,
        exemplars: ['Virender Sehwag', 'Adam Gilchrist', 'Chris Gayle'],
        metrics: { sr_per_100: 112.4, boundary_pct: 19.2, control_pct: 76.4, wkts_per_100: 1.1, dot_pct: 39.5, econ_rate: 5.95, impact_rating: 88, death_index: 80 },
      },
      '2010s': {
        cohort_size: 47,
        exemplars: ['David Warner', 'Rohit Sharma', 'Chris Gayle'],
        metrics: { sr_per_100: 146.2, boundary_pct: 23.8, control_pct: 79.6, wkts_per_100: 0.4, dot_pct: 32.0, econ_rate: 7.90, impact_rating: 89, death_index: 83 },
      },
      '2020s': {
        cohort_size: 53,
        exemplars: ['Abhishek Sharma', 'Travis Head', 'Yashasvi Jaiswal'],
        metrics: { sr_per_100: 174.6, boundary_pct: 29.8, control_pct: 78.2, wkts_per_100: 0.8, dot_pct: 33.5, econ_rate: 8.70, impact_rating: 92, death_index: 86 },
      },
    },
  },
  {
    slug: '360-innovator',
    label: '360° Shotmaker',
    roleTag: 'Batter',
    summary: 'Unorthodox stroke-maker who scoops, sweeps, and manipulates every field.',
    eras: {
      '1990s': {
        cohort_size: 18,
        exemplars: ['Aravinda de Silva', 'Andy Flower', 'Saeed Anwar'],
        metrics: { sr_per_100: 88.2, boundary_pct: 13.4, control_pct: 84.5, wkts_per_100: 0.6, dot_pct: 35.0, econ_rate: 5.20, impact_rating: 83, death_index: 84 },
      },
      '2000s': {
        cohort_size: 24,
        exemplars: ['Kevin Pietersen', 'Brendon McCullum', 'Tillakaratne Dilshan'],
        metrics: { sr_per_100: 108.6, boundary_pct: 17.5, control_pct: 81.8, wkts_per_100: 0.5, dot_pct: 34.0, econ_rate: 6.05, impact_rating: 86, death_index: 86 },
      },
      '2010s': {
        cohort_size: 29,
        exemplars: ['AB de Villiers', 'Glenn Maxwell', 'Jos Buttler'],
        metrics: { sr_per_100: 154.8, boundary_pct: 24.6, control_pct: 85.2, wkts_per_100: 0.5, dot_pct: 32.5, econ_rate: 7.75, impact_rating: 94, death_index: 94 },
      },
      '2020s': {
        cohort_size: 34,
        exemplars: ['Suryakumar Yadav', 'Heinrich Klaasen', 'Harry Brook'],
        metrics: { sr_per_100: 168.4, boundary_pct: 27.9, control_pct: 83.4, wkts_per_100: 0.3, dot_pct: 30.0, econ_rate: 8.90, impact_rating: 93, death_index: 93 },
      },
    },
  },
  {
    slug: 'death-finisher',
    label: 'Death-Overs Finisher',
    roleTag: 'Batter',
    summary: 'Ice-cold lower-middle-order closer built for 15-an-over chases.',
    eras: {
      '1990s': {
        cohort_size: 26,
        exemplars: ['Lance Klusener', 'Michael Bevan', 'Ajay Jadeja'],
        metrics: { sr_per_100: 94.2, boundary_pct: 13.8, control_pct: 84.0, wkts_per_100: 2.2, dot_pct: 44.5, econ_rate: 4.82, impact_rating: 87, death_index: 93 },
      },
      '2000s': {
        cohort_size: 34,
        exemplars: ['MS Dhoni', 'Yuvraj Singh', 'Andrew Symonds'],
        metrics: { sr_per_100: 109.8, boundary_pct: 16.2, control_pct: 83.6, wkts_per_100: 1.2, dot_pct: 40.0, econ_rate: 5.82, impact_rating: 89, death_index: 94 },
      },
      '2010s': {
        cohort_size: 42,
        exemplars: ['MS Dhoni', 'Kieron Pollard', 'Andre Russell'],
        metrics: { sr_per_100: 149.4, boundary_pct: 22.9, control_pct: 80.5, wkts_per_100: 1.6, dot_pct: 37.2, econ_rate: 7.70, impact_rating: 90, death_index: 95 },
      },
      '2020s': {
        cohort_size: 45,
        exemplars: ['Rinku Singh', 'Nicholas Pooran', 'Tim David'],
        metrics: { sr_per_100: 166.8, boundary_pct: 26.8, control_pct: 79.8, wkts_per_100: 0.4, dot_pct: 30.5, econ_rate: 8.85, impact_rating: 89, death_index: 96 },
      },
    },
  },
  {
    slug: 'mystery-spinner',
    label: 'Mystery Spinner',
    roleTag: 'Bowler',
    summary: 'Unreadable variations (carrom, doosra, googly) choking batters in middle overs.',
    eras: {
      '1990s': {
        cohort_size: 19,
        exemplars: ['Muttiah Muralitharan', 'Saqlain Mushtaq', 'Brad Hogg'],
        metrics: { sr_per_100: 61.0, boundary_pct: 5.8, control_pct: 66.0, wkts_per_100: 5.2, dot_pct: 59.4, econ_rate: 3.96, impact_rating: 91, death_index: 86 },
      },
      '2000s': {
        cohort_size: 22,
        exemplars: ['Ajantha Mendis', 'Muttiah Muralitharan', 'Harbhajan Singh'],
        metrics: { sr_per_100: 66.4, boundary_pct: 6.9, control_pct: 67.2, wkts_per_100: 5.0, dot_pct: 55.8, econ_rate: 4.82, impact_rating: 88, death_index: 85 },
      },
      '2010s': {
        cohort_size: 28,
        exemplars: ['Sunil Narine', 'Rashid Khan', 'Samuel Badree'],
        metrics: { sr_per_100: 108.5, boundary_pct: 15.2, control_pct: 71.0, wkts_per_100: 5.4, dot_pct: 51.2, econ_rate: 6.28, impact_rating: 93, death_index: 90 },
      },
      '2020s': {
        cohort_size: 31,
        exemplars: ['Varun Chakravarthy', 'Rashid Khan', 'Noor Ahmad'],
        metrics: { sr_per_100: 104.2, boundary_pct: 14.4, control_pct: 70.4, wkts_per_100: 5.8, dot_pct: 48.9, econ_rate: 7.05, impact_rating: 93, death_index: 91 },
      },
    },
  },
  {
    slug: 'wrist-spin-attacker',
    label: 'Wrist-Spin Striker',
    roleTag: 'Bowler',
    summary: 'Flighted leg-break & wrong-un wicket-taker breaking partnerships at will.',
    eras: {
      '1990s': {
        cohort_size: 24,
        exemplars: ['Shane Warne', 'Anil Kumble', 'Mushtaq Ahmed'],
        metrics: { sr_per_100: 69.5, boundary_pct: 7.4, control_pct: 70.2, wkts_per_100: 5.1, dot_pct: 57.6, econ_rate: 4.12, impact_rating: 91, death_index: 84 },
      },
      '2000s': {
        cohort_size: 27,
        exemplars: ['Shane Warne', 'Shahid Afridi', 'Brad Hogg'],
        metrics: { sr_per_100: 88.2, boundary_pct: 12.1, control_pct: 70.8, wkts_per_100: 4.8, dot_pct: 52.4, econ_rate: 5.05, impact_rating: 87, death_index: 83 },
      },
      '2010s': {
        cohort_size: 35,
        exemplars: ['Yuzvendra Chahal', 'Imran Tahir', 'Adam Zampa'],
        metrics: { sr_per_100: 74.0, boundary_pct: 7.6, control_pct: 67.5, wkts_per_100: 5.5, dot_pct: 45.8, econ_rate: 6.95, impact_rating: 87, death_index: 84 },
      },
      '2020s': {
        cohort_size: 38,
        exemplars: ['Kuldeep Yadav', 'Adam Zampa', 'Ravi Bishnoi'],
        metrics: { sr_per_100: 82.4, boundary_pct: 8.8, control_pct: 68.8, wkts_per_100: 5.7, dot_pct: 45.2, econ_rate: 7.42, impact_rating: 90, death_index: 86 },
      },
    },
  },
  {
    slug: 'swing-king',
    label: 'New-Ball Swing King',
    roleTag: 'Bowler',
    summary: 'Late-moving seam artist striking inside the Powerplay with hoop and seam.',
    eras: {
      '1990s': {
        cohort_size: 41,
        exemplars: ['Wasim Akram', 'Chaminda Vaas', 'Shaun Pollock'],
        metrics: { sr_per_100: 71.4, boundary_pct: 8.2, control_pct: 71.2, wkts_per_100: 4.7, dot_pct: 60.8, econ_rate: 4.02, impact_rating: 89, death_index: 85 },
      },
      '2000s': {
        cohort_size: 44,
        exemplars: ['Zaheer Khan', 'James Anderson', 'Irfan Pathan'],
        metrics: { sr_per_100: 74.2, boundary_pct: 8.6, control_pct: 70.5, wkts_per_100: 4.6, dot_pct: 56.2, econ_rate: 4.98, impact_rating: 85, death_index: 82 },
      },
      '2010s': {
        cohort_size: 46,
        exemplars: ['Trent Boult', 'Bhuvneshwar Kumar', 'Mitchell Starc'],
        metrics: { sr_per_100: 79.5, boundary_pct: 9.0, control_pct: 69.2, wkts_per_100: 5.0, dot_pct: 51.4, econ_rate: 6.72, impact_rating: 88, death_index: 84 },
      },
      '2020s': {
        cohort_size: 42,
        exemplars: ['Shaheen Afridi', 'Trent Boult', 'Mohammed Siraj'],
        metrics: { sr_per_100: 84.0, boundary_pct: 9.8, control_pct: 68.6, wkts_per_100: 5.2, dot_pct: 49.4, econ_rate: 7.55, impact_rating: 88, death_index: 84 },
      },
    },
  },
  {
    slug: 'express-enforcer',
    label: 'Express Pace Enforcer',
    roleTag: 'Bowler',
    summary: '150 kph+ firebreather intimidating top orders with raw pace and bounce.',
    eras: {
      '1990s': {
        cohort_size: 32,
        exemplars: ['Allan Donald', 'Shoaib Akhtar', 'Curtly Ambrose'],
        metrics: { sr_per_100: 64.0, boundary_pct: 6.8, control_pct: 66.4, wkts_per_100: 5.2, dot_pct: 61.4, econ_rate: 4.08, impact_rating: 90, death_index: 85 },
      },
      '2000s': {
        cohort_size: 36,
        exemplars: ['Dale Steyn', 'Brett Lee', 'Shoaib Akhtar'],
        metrics: { sr_per_100: 71.8, boundary_pct: 8.4, control_pct: 67.8, wkts_per_100: 5.3, dot_pct: 57.2, econ_rate: 5.02, impact_rating: 90, death_index: 86 },
      },
      '2010s': {
        cohort_size: 34,
        exemplars: ['Dale Steyn', 'Kagiso Rabada', 'Jofra Archer'],
        metrics: { sr_per_100: 84.5, boundary_pct: 10.6, control_pct: 68.5, wkts_per_100: 5.4, dot_pct: 50.2, econ_rate: 7.05, impact_rating: 89, death_index: 87 },
      },
      '2020s': {
        cohort_size: 30,
        exemplars: ['Mark Wood', 'Mayank Yadav', 'Haris Rauf'],
        metrics: { sr_per_100: 88.0, boundary_pct: 11.0, control_pct: 67.2, wkts_per_100: 5.5, dot_pct: 47.6, econ_rate: 7.95, impact_rating: 87, death_index: 85 },
      },
    },
  },
  {
    slug: 'seam-allrounder',
    label: 'Seam All-Rounder',
    roleTag: 'All-Rounder',
    summary: 'Two-way match-winner hitting middle-order sixes and bowling heavy-ball overs.',
    eras: {
      '1990s': {
        cohort_size: 35,
        exemplars: ['Jacques Kallis', 'Lance Klusener', 'Chris Cairns'],
        metrics: { sr_per_100: 84.6, boundary_pct: 12.2, control_pct: 82.4, wkts_per_100: 3.6, dot_pct: 49.5, econ_rate: 4.68, impact_rating: 89, death_index: 87 },
      },
      '2000s': {
        cohort_size: 39,
        exemplars: ['Andrew Flintoff', 'Shane Watson', 'Shaun Pollock'],
        metrics: { sr_per_100: 96.4, boundary_pct: 15.1, control_pct: 80.2, wkts_per_100: 3.8, dot_pct: 47.2, econ_rate: 5.45, impact_rating: 89, death_index: 86 },
      },
      '2010s': {
        cohort_size: 44,
        exemplars: ['Hardik Pandya', 'Ben Stokes', 'Andre Russell'],
        metrics: { sr_per_100: 144.8, boundary_pct: 22.4, control_pct: 78.8, wkts_per_100: 3.9, dot_pct: 41.4, econ_rate: 7.65, impact_rating: 92, death_index: 91 },
      },
      '2020s': {
        cohort_size: 47,
        exemplars: ['Hardik Pandya', 'Nitish Kumar Reddy', 'Cameron Green'],
        metrics: { sr_per_100: 152.6, boundary_pct: 24.1, control_pct: 79.4, wkts_per_100: 4.0, dot_pct: 39.8, econ_rate: 8.35, impact_rating: 92, death_index: 91 },
      },
    },
  },
  {
    slug: 'spin-allrounder',
    label: 'Spin All-Rounder',
    roleTag: 'All-Rounder',
    summary: 'Economical middle-overs choke specialist who accelerates with the bat.',
    eras: {
      '1990s': {
        cohort_size: 33,
        exemplars: ['Sanath Jayasuriya', 'Carl Hooper', 'Aravinda de Silva'],
        metrics: { sr_per_100: 87.4, boundary_pct: 13.0, control_pct: 81.2, wkts_per_100: 3.1, dot_pct: 48.6, econ_rate: 4.62, impact_rating: 86, death_index: 82 },
      },
      '2000s': {
        cohort_size: 38,
        exemplars: ['Yuvraj Singh', 'Shahid Afridi', 'Daniel Vettori'],
        metrics: { sr_per_100: 102.8, boundary_pct: 16.4, control_pct: 79.4, wkts_per_100: 3.4, dot_pct: 46.8, econ_rate: 5.28, impact_rating: 88, death_index: 86 },
      },
      '2010s': {
        cohort_size: 45,
        exemplars: ['Ravindra Jadeja', 'Shakib Al Hasan', 'Moeen Ali'],
        metrics: { sr_per_100: 132.4, boundary_pct: 18.8, control_pct: 81.6, wkts_per_100: 3.6, dot_pct: 43.2, econ_rate: 6.95, impact_rating: 90, death_index: 88 },
      },
      '2020s': {
        cohort_size: 49,
        exemplars: ['Axar Patel', 'Ravindra Jadeja', 'Wanindu Hasaranga'],
        metrics: { sr_per_100: 141.8, boundary_pct: 20.6, control_pct: 82.0, wkts_per_100: 4.1, dot_pct: 42.6, econ_rate: 7.45, impact_rating: 91, death_index: 89 },
      },
    },
  },
  {
    slug: 'keeper-enforcer',
    label: 'Explosive Keeper-Batter',
    roleTag: 'Keeper',
    summary: 'Counter-attacking wicketkeeper flipping momentum with fearless boundary hitting.',
    eras: {
      '1990s': {
        cohort_size: 22,
        exemplars: ['Adam Gilchrist', 'Andy Flower', 'Romesh Kaluwitharana'],
        metrics: { sr_per_100: 93.6, boundary_pct: 15.2, control_pct: 81.4, wkts_per_100: 0.2, dot_pct: 32.0, econ_rate: 5.30, impact_rating: 85, death_index: 84 },
      },
      '2000s': {
        cohort_size: 29,
        exemplars: ['Adam Gilchrist', 'MS Dhoni', 'Brendon McCullum'],
        metrics: { sr_per_100: 109.4, boundary_pct: 17.8, control_pct: 82.0, wkts_per_100: 0.2, dot_pct: 31.0, econ_rate: 6.05, impact_rating: 89, death_index: 88 },
      },
      '2010s': {
        cohort_size: 36,
        exemplars: ['Jos Buttler', 'Quinton de Kock', 'Rishabh Pant'],
        metrics: { sr_per_100: 144.6, boundary_pct: 22.8, control_pct: 81.2, wkts_per_100: 0.2, dot_pct: 30.0, econ_rate: 7.90, impact_rating: 89, death_index: 88 },
      },
      '2020s': {
        cohort_size: 41,
        exemplars: ['Rishabh Pant', 'Phil Salt', 'Sanju Samson'],
        metrics: { sr_per_100: 158.4, boundary_pct: 25.6, control_pct: 80.4, wkts_per_100: 0.2, dot_pct: 29.0, econ_rate: 8.95, impact_rating: 90, death_index: 90 },
      },
    },
  },
];

// Player-first trending Cricket face-offs targeting young cricket fans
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
    id: 'dhoni-rinku',
    label: "MS Dhoni ('00s) vs. Rinku ('20s)",
    a: 'death-finisher',
    eraA: '2000s',
    playerA: 'MS Dhoni',
    b: 'death-finisher',
    eraB: '2020s',
    playerB: 'Rinku Singh',
    split: 'playoffs',
    tier: 'p75',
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
  {
    id: 'abd-bumrah',
    label: "AB de Villiers ('10s) vs. Bumrah ('20s)",
    a: '360-innovator',
    eraA: '2010s',
    playerA: 'AB de Villiers',
    b: 'death-specialist',
    eraB: '2020s',
    playerB: 'Jasprit Bumrah',
    split: 'playoffs',
    tier: 'p90',
  },
];

export const CRICKET_PLAYER_ALIASES = [
  { name: 'Sachin Tendulkar', aliases: ['sachin', 'god of cricket', 'master blaster'], slug: 'anchor-batter', era: '1990s' },
  { name: 'Virat Kohli', aliases: ['kohli', 'king kohli', 'cheeku', 'vk'], slug: 'anchor-batter', era: '2010s' },
  { name: 'Jasprit Bumrah', aliases: ['bumrah', 'boom boom', 'jassi'], slug: 'death-specialist', era: '2020s' },
  { name: 'MS Dhoni', aliases: ['dhoni', 'msd', 'thala', 'captain cool'], slug: 'death-finisher', era: '2000s' },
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
