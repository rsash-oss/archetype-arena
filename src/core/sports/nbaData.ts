import type {
  ArchetypeDef,
  EraId,
  EraMeta,
  MetricMeta,
  PlayerRecord,
  PresetDuel,
  SportPluginConfig,
} from '@core/types';

export const NBA_ERAS: EraMeta[] = [
  { id: '1990s', label: '1990s', short: "'90s", desc: 'Physical hand-check era, 92.4 avg pace, mid-range & post play' },
  { id: '2000s', label: '2000s', short: "'00s", desc: 'Iso-heavy defense era, 91.1 avg pace, elite wing scorers' },
  { id: '2010s', label: '2010s', short: "'10s", desc: 'Pace-and-space revolution, 95.8 avg pace, 3-point boom' },
  { id: '2020s', label: '2020s', short: "'20s", desc: '5-out spacing & unicorn bigs, 99.6 avg pace, 39% 3PA rate' },
];

export const NBA_ALL_METRICS: Record<string, MetricMeta> = {
  pts_per_100: { key: 'pts_per_100', label: 'PTS / 100', short: 'PTS', plainShort: 'Scoring', plainLabel: 'Points / 100 Turns', unit: '', decimals: 1, higherIsBetter: true, desc: 'Points scored per 100 team possessions', plainDesc: 'How many points they score per 100 possessions (adjusted for game speed)' },
  ast_per_100: { key: 'ast_per_100', label: 'AST / 100', short: 'AST', plainShort: 'Passing', plainLabel: 'Assists / 100 Turns', unit: '', decimals: 1, higherIsBetter: true, desc: 'Assists per 100 possessions', plainDesc: 'How often they set up teammates for easy baskets' },
  reb_per_100: { key: 'reb_per_100', label: 'REB / 100', short: 'REB', plainShort: 'Rebounding', plainLabel: 'Boards / 100 Turns', unit: '', decimals: 1, higherIsBetter: true, desc: 'Total rebounds per 100 possessions', plainDesc: 'How well they grab missed shots off the glass' },
  stl_per_100: { key: 'stl_per_100', label: 'STL / 100', short: 'STL', plainShort: 'Steals', plainLabel: 'Takeaways / 100', unit: '', decimals: 1, higherIsBetter: true, desc: 'Steals per 100 possessions', plainDesc: 'Perimeter disruption — poking balls loose & jumping passing lanes' },
  blk_per_100: { key: 'blk_per_100', label: 'BLK / 100', short: 'BLK', plainShort: 'Rim Blocks', plainLabel: 'Shot Blocks / 100', unit: '', decimals: 1, higherIsBetter: true, desc: 'Blocks per 100 possessions', plainDesc: 'Swatting shots at the hoop and protecting the paint' },
  three_pt_rate: { key: 'three_pt_rate', label: '3PA Rate', short: '3PA%', plainShort: '3-Pt Range', plainLabel: 'Long-Range Shot %', unit: '%', decimals: 1, higherIsBetter: true, desc: 'Share of field goal attempts taken from 3-point range', plainDesc: 'How often they stretch the floor with 3-point shots' },
  ortg: { key: 'ortg', label: 'Offensive Rating', short: 'ORtg', plainShort: 'Offense Score', plainLabel: 'Pts Scored / 100', unit: '', decimals: 0, higherIsBetter: true, desc: 'Points produced per 100 offensive possessions (higher = better)', plainDesc: 'Overall offensive efficiency when on the court (higher = better)' },
  drtg: { key: 'drtg', label: 'Defensive Rating ↓', short: 'DRtg ↓', plainShort: 'Defense ↓', plainLabel: 'Pts Allowed / 100 ↓', unit: '', decimals: 0, higherIsBetter: false, desc: 'Points allowed per 100 defensive possessions (lower = stronger defense)', plainDesc: 'Points allowed per 100 possessions — LOWER is stronger defense!' },
};

export const NBA_LEAGUE_STD: Record<string, number> = {
  pts_per_100: 6.2,
  ast_per_100: 2.9,
  reb_per_100: 3.4,
  stl_per_100: 0.65,
  blk_per_100: 0.95,
  three_pt_rate: 15.5,
  ortg: 6.0,
  drtg: 4.5,
};

export const NBA_ERA_BASELINES: Record<EraId, Record<string, number>> = {
  '1990s': { pts_per_100: 19.6, ast_per_100: 4.3, reb_per_100: 8.6, stl_per_100: 1.5, blk_per_100: 1.0, three_pt_rate: 13.8, ortg: 106, drtg: 106 },
  '2000s': { pts_per_100: 19.9, ast_per_100: 4.1, reb_per_100: 8.5, stl_per_100: 1.4, blk_per_100: 1.0, three_pt_rate: 19.6, ortg: 106, drtg: 106 },
  '2010s': { pts_per_100: 20.8, ast_per_100: 4.4, reb_per_100: 8.5, stl_per_100: 1.4, blk_per_100: 0.9, three_pt_rate: 28.4, ortg: 108, drtg: 108 },
  '2020s': { pts_per_100: 22.1, ast_per_100: 4.7, reb_per_100: 8.4, stl_per_100: 1.3, blk_per_100: 0.9, three_pt_rate: 39.2, ortg: 114, drtg: 114 },
};

export const NBA_ARCHETYPES: ArchetypeDef[] = [
  { slug: 'two-way-wing', label: 'Two-Way Wing', hiLabel: 'टू-वे विंग', roleTag: 'SG / SF', summary: 'Lockdown perimeter defender who carries elite three-level scoring load.' },
  { slug: 'stretch-five', label: 'Stretch Five', hiLabel: 'स्ट्रेच फाइव', roleTag: 'C', summary: 'Floor-spacing center blending rim protection, passing, and 3-point gravity.' },
  { slug: 'floor-general-pg', label: 'Floor-General PG', hiLabel: 'फ्लोर जनरल पीजी', roleTag: 'PG', summary: 'Pick-and-roll maestro who controls tempo, creates assists, and guards the ball.' },
  { slug: 'rim-running-big', label: 'Rim-Running Big', hiLabel: 'रिम-रनिंग बिग', roleTag: 'C', summary: 'Vertical lob threat, paint anchor, and relentless offensive glass force.' },
  { slug: '3-and-d-wing', label: '3&D Specialist', hiLabel: 'थ्री-एंड-डी विंग', roleTag: 'SG / SF', summary: 'Low-usage sniper who hounds the opponent’s best perimeter scorer.' },
  { slug: 'scoring-combo-guard', label: 'Scoring Combo Guard', hiLabel: 'स्कोरिंग कॉम्बो गार्ड', roleTag: 'PG / SG', summary: 'Self-creating bucket-getter thriving off pull-ups, drives, and late-clock iso.' },
  { slug: 'heliocentric-creator', label: 'Heliocentric Creator', hiLabel: 'हेलियोसेंट्रिक क्रिएटर', roleTag: 'PG / SF', summary: 'High-usage offensive engine generating both 35+ PTS/100 and 10+ AST/100.' },
  { slug: 'post-hub-big', label: 'Post-Hub Big', hiLabel: 'पोस्ट-हब बिग', roleTag: 'PF / C', summary: 'Dominant low-block & elbow initiator who collapses double-teams.' },
  { slug: 'movement-shooter', label: 'Movement Shooter', hiLabel: 'मूवमेंट शूटर', roleTag: 'PG / SG', summary: 'Relentless off-ball screen navigator whose gravity warps entire defenses.' },
  { slug: 'slasher-wing', label: 'Slasher Wing', hiLabel: 'स्लैशर विंग', roleTag: 'SG / PF', summary: 'Explosive rim-pressure athlete punishing transition and half-court lanes.' },
  { slug: 'switchable-four', label: 'Switchable 4', hiLabel: 'स्विचेबल फोर', roleTag: 'PF', summary: 'Defensive Swiss-army knife capable of guarding 1 through 5 and rebounding.' },
  { slug: 'sixth-man-spark', label: 'Sixth-Man Spark', hiLabel: 'सिक्स्थ मैन स्पार्क', roleTag: 'G / F', summary: 'Instant-offense microwave scorer who flips second-unit momentum.' },
];

interface RawNbaPlayer {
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
  m: {
    pts_per_100: number;
    ast_per_100: number;
    reb_per_100: number;
    stl_per_100: number;
    blk_per_100: number;
    three_pt_rate: number;
    ortg: number;
    drtg: number;
  };
}

function makeNbaPlayer(p: RawNbaPlayer): PlayerRecord {
  const arch = NBA_ARCHETYPES.find((a) => a.slug === p.arch) || NBA_ARCHETYPES[0];
  return {
    id: p.id,
    name: p.name,
    hiName: p.hiName,
    shortName: p.shortName,
    initials: p.initials,
    sport: 'nba',
    archetypeSlug: p.arch,
    era: p.era,
    countryOrTeam: p.team,
    roleLabel: arch.roleTag,
    tagline: p.tagline,
    aliases: p.aliases,
    metrics: p.m,
  };
}

// 84 Elaborative, Player-Specific NBA Profiles across all 12 archetypes & 4 eras
const RAW_NBA_PLAYERS: RawNbaPlayer[] = [
  // ==================== TWO-WAY WINGS (10) ====================
  { id: 'michael-jordan', name: 'Michael Jordan', hiName: 'माइकल जॉर्डन', shortName: 'MJ', initials: 'MJ', arch: 'two-way-wing', era: '1990s', team: 'Chicago Bulls', tagline: '6× Finals MVP · DPOY + 10× Scoring Champ peak', aliases: ['MJ', 'Air Jordan', 'GOAT'], m: { pts_per_100: 41.8, ast_per_100: 7.2, reb_per_100: 8.6, stl_per_100: 3.1, blk_per_100: 1.1, three_pt_rate: 12.6, ortg: 122, drtg: 101 } },
  { id: 'scottie-pippen', name: 'Scottie Pippen', hiName: 'स्कॉटी पिप्पेन', shortName: 'Pippen', initials: 'SP', arch: 'two-way-wing', era: '1990s', team: 'Chicago Bulls', tagline: 'Point-forward defensive terror guarding 1 through 4', m: { pts_per_100: 27.6, ast_per_100: 8.1, reb_per_100: 9.8, stl_per_100: 3.0, blk_per_100: 1.2, three_pt_rate: 19.4, ortg: 112, drtg: 99 } },
  { id: 'kobe-bryant', name: 'Kobe Bryant', hiName: 'कोबी ब्रायंट', shortName: 'Kobe', initials: 'KB', arch: 'two-way-wing', era: '2000s', team: 'LA Lakers', tagline: 'Black Mamba · Footwork artistry + 9× All-Defensive First Team', aliases: ['Black Mamba', 'Bean'], m: { pts_per_100: 38.4, ast_per_100: 6.9, reb_per_100: 7.4, stl_per_100: 2.2, blk_per_100: 0.7, three_pt_rate: 23.8, ortg: 115, drtg: 103 } },
  { id: 'kawhi-leonard', name: 'Kawhi Leonard', hiName: 'कावाई लियोनार्ड', shortName: 'Kawhi', initials: 'KL', arch: 'two-way-wing', era: '2010s', team: 'Spurs / Raptors', tagline: 'The Klaw · 2× DPOY + ruthless 2019 playoff mid-range machine', aliases: ['The Klaw'], m: { pts_per_100: 36.2, ast_per_100: 5.1, reb_per_100: 9.9, stl_per_100: 2.7, blk_per_100: 1.0, three_pt_rate: 27.6, ortg: 121, drtg: 99 } },
  { id: 'paul-george', name: 'Paul George', hiName: 'पॉल जॉर्ज', shortName: 'PG13', initials: 'PG', arch: 'two-way-wing', era: '2010s', team: 'Pacers / Thunder', tagline: 'Smooth pull-up 3s + All-Defense length & steals leader', aliases: ['PG13'], m: { pts_per_100: 33.4, ast_per_100: 5.4, reb_per_100: 9.6, stl_per_100: 2.6, blk_per_100: 0.6, three_pt_rate: 44.2, ortg: 114, drtg: 102 } },
  { id: 'jimmy-butler', name: 'Jimmy Butler', hiName: 'जिमी बटलर', shortName: 'Butler', initials: 'JB', arch: 'two-way-wing', era: '2020s', team: 'Miami Heat', tagline: 'Playoff Jimmy · Elite foul-drawing, steals & defensive toughness', aliases: ['Jimmy Buckets'], m: { pts_per_100: 31.4, ast_per_100: 8.2, reb_per_100: 8.6, stl_per_100: 2.6, blk_per_100: 0.6, three_pt_rate: 15.2, ortg: 126, drtg: 108 } },
  { id: 'jayson-tatum', name: 'Jayson Tatum', hiName: 'जेसन टैटम', shortName: 'Tatum', initials: 'JT', arch: 'two-way-wing', era: '2020s', team: 'Boston Celtics', tagline: 'Champion point-wing with side-step 3s & switchable size', m: { pts_per_100: 37.6, ast_per_100: 6.8, reb_per_100: 11.2, stl_per_100: 1.5, blk_per_100: 0.9, three_pt_rate: 45.6, ortg: 120, drtg: 108 } },
  { id: 'jaylen-brown', name: 'Jaylen Brown', hiName: 'जेलेन ब्राउन', shortName: 'JB', initials: 'JB', arch: 'two-way-wing', era: '2020s', team: 'Boston Celtics', tagline: '2024 Finals MVP · Explosive mid-range & physical on-ball defense', m: { pts_per_100: 34.8, ast_per_100: 5.2, reb_per_100: 8.1, stl_per_100: 1.7, blk_per_100: 0.7, three_pt_rate: 33.4, ortg: 115, drtg: 109 } },
  { id: 'cooper-flagg', name: 'Cooper Flagg', hiName: 'कूपर फ्लैग', shortName: 'Flagg', initials: 'CF', arch: 'two-way-wing', era: '2020s', team: '2025–26 Rising Star', tagline: '2025 #1 phenom · Disruptive help-side blocks, steals & all-around game', aliases: ['Flagg'], m: { pts_per_100: 29.8, ast_per_100: 6.4, reb_per_100: 11.4, stl_per_100: 2.3, blk_per_100: 2.4, three_pt_rate: 31.8, ortg: 116, drtg: 105 } },
  { id: 'grant-hill', name: 'Grant Hill', hiName: 'ग्रांट हिल', shortName: 'Hill', initials: 'GH', arch: 'two-way-wing', era: '1990s', team: 'Detroit Pistons', tagline: 'Blistering crossover first step & triple-double wing engine', m: { pts_per_100: 29.4, ast_per_100: 9.2, reb_per_100: 10.6, stl_per_100: 2.2, blk_per_100: 0.9, three_pt_rate: 6.8, ortg: 113, drtg: 103 } },

  // ==================== STRETCH FIVES (8) ====================
  { id: 'victor-wembanyama', name: 'Victor Wembanyama', hiName: 'विक्टर वेम्बान्यामा', shortName: 'Wemby', initials: 'VW', arch: 'stretch-five', era: '2020s', team: 'San Antonio Spurs', tagline: 'The Alien · 7’4” shot-eraser launching step-back 3s & 5+ BLK/100', aliases: ['Wemby', 'Alien'], m: { pts_per_100: 35.6, ast_per_100: 5.8, reb_per_100: 15.8, stl_per_100: 1.8, blk_per_100: 5.4, three_pt_rate: 44.2, ortg: 116, drtg: 102 } },
  { id: 'nikola-jokic', name: 'Nikola Jokić', hiName: 'निकोला योकिच', shortName: 'Jokić', initials: 'NJ', arch: 'stretch-five', era: '2020s', team: 'Denver Nuggets', tagline: 'The Joker · 3× MVP offensive singularity with 13+ AST/100', aliases: ['Joker', 'Jokic'], m: { pts_per_100: 38.4, ast_per_100: 13.6, reb_per_100: 17.4, stl_per_100: 2.1, blk_per_100: 1.1, three_pt_rate: 22.8, ortg: 132, drtg: 109 } },
  { id: 'joel-embiid', name: 'Joel Embiid', hiName: 'जोएल एम्बीड', shortName: 'Embiid', initials: 'JE', arch: 'stretch-five', era: '2020s', team: 'Philadelphia 76ers', tagline: 'MVP scoring titan · 48+ PTS/100 mid-range face-up + rim deterrence', m: { pts_per_100: 46.8, ast_per_100: 7.4, reb_per_100: 15.6, stl_per_100: 1.6, blk_per_100: 2.4, three_pt_rate: 19.6, ortg: 124, drtg: 106 } },
  { id: 'karl-anthony-towns', name: 'Karl-Anthony Towns', hiName: 'कार्ल-एंथनी टाउन्स', shortName: 'KAT', initials: 'KAT', arch: 'stretch-five', era: '2020s', team: 'New York Knicks', tagline: 'Greatest 3-point shooting 7-footer in league history (40%+ career)', aliases: ['KAT'], m: { pts_per_100: 34.2, ast_per_100: 4.8, reb_per_100: 16.4, stl_per_100: 1.1, blk_per_100: 1.4, three_pt_rate: 36.8, ortg: 122, drtg: 111 } },
  { id: 'chet-holmgren', name: 'Chet Holmgren', hiName: 'चेट होल्मग्रेन', shortName: 'Chet', initials: 'CH', arch: 'stretch-five', era: '2020s', team: 'OKC Thunder', tagline: 'Shot-blocking unicorn spacing the floor for OKC’s elite defense', aliases: ['Chet'], m: { pts_per_100: 27.6, ast_per_100: 3.9, reb_per_100: 13.4, stl_per_100: 1.2, blk_per_100: 4.1, three_pt_rate: 39.4, ortg: 122, drtg: 104 } },
  { id: 'dirk-nowitzki', name: 'Dirk Nowitzki', hiName: 'डर्क नोवित्ज़की', shortName: 'Dirk', initials: 'DN', arch: 'stretch-five', era: '2000s', team: 'Dallas Mavericks', tagline: 'Unstoppable one-legged fadeaway & 2011 championship legend', m: { pts_per_100: 35.8, ast_per_100: 3.9, reb_per_100: 12.6, stl_per_100: 1.2, blk_per_100: 1.4, three_pt_rate: 22.4, ortg: 121, drtg: 103 } },
  { id: 'kristaps-porzingis', name: 'Kristaps Porziņģis', hiName: 'क्रिस्टैप्स पोरज़िंगिस', shortName: 'KP', initials: 'KP', arch: 'stretch-five', era: '2020s', team: 'Boston Celtics', tagline: '7’3” deep pick-and-pop sniper & post-mismatch punisher', aliases: ['Unicorn'], m: { pts_per_100: 32.8, ast_per_100: 3.2, reb_per_100: 11.6, stl_per_100: 1.1, blk_per_100: 3.1, three_pt_rate: 41.2, ortg: 124, drtg: 108 } },
  { id: 'arvydas-sabonis', name: 'Arvydas Sabonis', hiName: 'अर्विदास सबोनिस', shortName: 'Sabonis', initials: 'AS', arch: 'stretch-five', era: '1990s', team: 'Portland Trail Blazers', tagline: 'Original 7’3” passing & 3-point shooting European pioneer', m: { pts_per_100: 27.2, ast_per_100: 4.6, reb_per_100: 15.2, stl_per_100: 1.4, blk_per_100: 2.2, three_pt_rate: 16.4, ortg: 114, drtg: 98 } },

  // ==================== FLOOR-GENERAL PGs (8) ====================
  { id: 'chris-paul', name: 'Chris Paul', hiName: 'क्रिस पॉल', shortName: 'CP3', initials: 'CP3', arch: 'floor-general-pg', era: '2010s', team: 'Clippers / Hornets', tagline: 'Point God · Mid-range pick-and-roll mastery & 6× steals leader', aliases: ['CP3', 'Point God'], m: { pts_per_100: 29.6, ast_per_100: 15.4, reb_per_100: 6.8, stl_per_100: 3.4, blk_per_100: 0.2, three_pt_rate: 28.4, ortg: 125, drtg: 104 } },
  { id: 'steve-nash', name: 'Steve Nash', hiName: 'स्टीव नैश', shortName: 'Nash', initials: 'SN', arch: 'floor-general-pg', era: '2000s', team: 'Phoenix Suns', tagline: '2× MVP · 7-Seconds-or-Less architect & 50-40-90 wizard', m: { pts_per_100: 26.8, ast_per_100: 16.2, reb_per_100: 5.1, stl_per_100: 1.1, blk_per_100: 0.1, three_pt_rate: 36.2, ortg: 123, drtg: 109 } },
  { id: 'john-stockton', name: 'John Stockton', hiName: 'जॉन स्टॉकटोन', shortName: 'Stockton', initials: 'JS', arch: 'floor-general-pg', era: '1990s', team: 'Utah Jazz', tagline: 'All-time assists & steals leader · Textbook pick-and-roll precision', m: { pts_per_100: 22.8, ast_per_100: 18.6, reb_per_100: 4.4, stl_per_100: 3.6, blk_per_100: 0.3, three_pt_rate: 22.8, ortg: 124, drtg: 103 } },
  { id: 'gary-payton', name: 'Gary Payton', hiName: 'गैरी पेटन', shortName: 'Payton', initials: 'GP', arch: 'floor-general-pg', era: '1990s', team: 'Seattle SuperSonics', tagline: 'The Glove · 1996 DPOY point guard & relentless post-up bully', aliases: ['The Glove'], m: { pts_per_100: 28.4, ast_per_100: 10.8, reb_per_100: 6.2, stl_per_100: 3.2, blk_per_100: 0.3, three_pt_rate: 20.6, ortg: 113, drtg: 101 } },
  { id: 'jason-kidd', name: 'Jason Kidd', hiName: 'जेसन किड', shortName: 'Kidd', initials: 'JK', arch: 'floor-general-pg', era: '2000s', team: 'New Jersey Nets', tagline: 'Fast-break visionary, rebounding guard & 9× All-Defensive ace', m: { pts_per_100: 22.4, ast_per_100: 13.8, reb_per_100: 10.4, stl_per_100: 3.0, blk_per_100: 0.4, three_pt_rate: 31.2, ortg: 108, drtg: 100 } },
  { id: 'tyrese-haliburton', name: 'Tyrese Haliburton', hiName: 'टायरीस हैलीबर्टन', shortName: 'Hali', initials: 'TH', arch: 'floor-general-pg', era: '2020s', team: 'Indiana Pacers', tagline: 'Elite assist-to-turnover engine fueling the league’s fastest pace', aliases: ['Hali'], m: { pts_per_100: 29.4, ast_per_100: 15.2, reb_per_100: 5.6, stl_per_100: 1.9, blk_per_100: 0.9, three_pt_rate: 52.8, ortg: 126, drtg: 115 } },
  { id: 'cade-cunningham', name: 'Cade Cunningham', hiName: 'केड कनिंघम', shortName: 'Cade', initials: 'CC', arch: 'floor-general-pg', era: '2020s', team: 'Detroit Pistons', tagline: '6’6” All-Star lead initiator orchestrating modern pick-and-rolls', m: { pts_per_100: 34.2, ast_per_100: 12.6, reb_per_100: 8.6, stl_per_100: 1.5, blk_per_100: 1.0, three_pt_rate: 31.4, ortg: 114, drtg: 111 } },
  { id: 'darius-garland', name: 'Darius Garland', hiName: 'डैरियस गारलैंड', shortName: 'Garland', initials: 'DG', arch: 'floor-general-pg', era: '2020s', team: 'Cleveland Cavaliers', tagline: 'Shifty deep-range playmaker driving Cleveland’s high-powered attack', m: { pts_per_100: 31.8, ast_per_100: 10.8, reb_per_100: 4.4, stl_per_100: 1.8, blk_per_100: 0.2, three_pt_rate: 44.6, ortg: 120, drtg: 113 } },

  // ==================== HELIOCENTRIC CREATORS (7) ====================
  { id: 'lebron-james', name: 'LeBron James', hiName: 'लेब्रॉन जेम्स', shortName: 'LeBron', initials: 'LBJ', arch: 'heliocentric-creator', era: '2010s', team: 'Heat / Cavs / Lakers', tagline: 'King James · 4× MVP all-time scorer, freight-train finisher & IQ legend', aliases: ['King James', 'LBJ', 'Bron'], m: { pts_per_100: 38.2, ast_per_100: 10.8, reb_per_100: 11.2, stl_per_100: 2.2, blk_per_100: 1.1, three_pt_rate: 25.4, ortg: 124, drtg: 103 } },
  { id: 'luka-doncic', name: 'Luka Dončić', hiName: 'लुका डॉन्चिच', shortName: 'Luka', initials: 'LD', arch: 'heliocentric-creator', era: '2020s', team: 'Mavs / Lakers', tagline: 'Luka Magic · Step-back 3s, 42+ PTS/100 & cross-court laser passes', aliases: ['Luka Magic', 'Doncic'], m: { pts_per_100: 43.8, ast_per_100: 12.8, reb_per_100: 12.1, stl_per_100: 1.9, blk_per_100: 0.7, three_pt_rate: 44.8, ortg: 122, drtg: 112 } },
  { id: 'james-harden', name: 'James Harden', hiName: 'जेम्स हार्डन', shortName: 'Harden', initials: 'JH', arch: 'heliocentric-creator', era: '2010s', team: 'Houston Rockets', tagline: 'The Beard · Historic 48 PTS/100 step-back & foul-drawing peak', aliases: ['The Beard'], m: { pts_per_100: 46.4, ast_per_100: 11.6, reb_per_100: 8.8, stl_per_100: 2.5, blk_per_100: 0.9, three_pt_rate: 52.4, ortg: 121, drtg: 109 } },
  { id: 'russell-westbrook', name: 'Russell Westbrook', hiName: 'रसेल वेस्टब्रुक', shortName: 'Russ', initials: 'RW', arch: 'heliocentric-creator', era: '2010s', team: 'OKC Thunder', tagline: 'Brodie · 2017 MVP averaging a 30-point triple-double with ferocious pace', aliases: ['Brodie', 'Russ'], m: { pts_per_100: 41.2, ast_per_100: 14.4, reb_per_100: 14.2, stl_per_100: 2.4, blk_per_100: 0.5, three_pt_rate: 28.2, ortg: 112, drtg: 105 } },
  { id: 'trae-young', name: 'Trae Young', hiName: 'ट्रे यंग', shortName: 'Trae', initials: 'TY', arch: 'heliocentric-creator', era: '2020s', team: 'Atlanta Hawks', tagline: 'Ice Trae · Logo 3-point range & league-leading lob playmaking', aliases: ['Ice Trae'], m: { pts_per_100: 36.2, ast_per_100: 15.2, reb_per_100: 4.4, stl_per_100: 1.6, blk_per_100: 0.2, three_pt_rate: 44.2, ortg: 117, drtg: 118 } },
  { id: 'paolo-banchero', name: 'Paolo Banchero', hiName: 'पाओलो बैंकेरो', shortName: 'Paolo', initials: 'PB', arch: 'heliocentric-creator', era: '2020s', team: 'Orlando Magic', tagline: '6’10” downhill freight train & primary point-forward creator', m: { pts_per_100: 36.4, ast_per_100: 7.8, reb_per_100: 10.6, stl_per_100: 1.3, blk_per_100: 0.9, three_pt_rate: 26.8, ortg: 112, drtg: 109 } },
  { id: 'magic-johnson', name: 'Magic Johnson', hiName: 'मैजिक जॉनसन', shortName: 'Magic', initials: 'MJ', arch: 'heliocentric-creator', era: '1990s', team: 'LA Lakers', tagline: 'Showtime 6’9” point-center genius · 1990 MVP & ultimate floor raiser', aliases: ['Showtime'], m: { pts_per_100: 28.6, ast_per_100: 16.4, reb_per_100: 9.4, stl_per_100: 2.1, blk_per_100: 0.4, three_pt_rate: 19.6, ortg: 125, drtg: 106 } },

  // ==================== SCORING COMBO GUARDS (10) ====================
  { id: 'shai-gilgeous-alexander', name: 'Shai Gilgeous-Alexander', hiName: 'शाई गिलजस-अलेक्जेंडर', shortName: 'SGA', initials: 'SGA', arch: 'scoring-combo-guard', era: '2020s', team: 'OKC Thunder', tagline: '2025 MVP · Unstoppable slithery drives, mid-range & 2.8+ STL/100', aliases: ['SGA'], m: { pts_per_100: 44.6, ast_per_100: 8.8, reb_per_100: 7.6, stl_per_100: 2.7, blk_per_100: 1.3, three_pt_rate: 24.4, ortg: 129, drtg: 106 } },
  { id: 'anthony-edwards', name: 'Anthony Edwards', hiName: 'एंथनी एडवर्ड्स', shortName: 'Ant', initials: 'AE', arch: 'scoring-combo-guard', era: '2020s', team: 'Minnesota Timberwolves', tagline: 'Ant-Man · Nuclear poster dunks + 40% high-volume pull-up 3s', aliases: ['Ant', 'Ant-Man'], m: { pts_per_100: 37.8, ast_per_100: 6.8, reb_per_100: 7.9, stl_per_100: 1.8, blk_per_100: 0.8, three_pt_rate: 47.6, ortg: 117, drtg: 108 } },
  { id: 'allen-iverson', name: 'Allen Iverson', hiName: 'एलन आइवरसन', shortName: 'Iverson', initials: 'AI', arch: 'scoring-combo-guard', era: '2000s', team: 'Philadelphia 76ers', tagline: 'The Answer · Killer crossover, relentless 40+ min scoring & 3× steals champ', aliases: ['AI', 'The Answer'], m: { pts_per_100: 39.2, ast_per_100: 6.8, reb_per_100: 4.9, stl_per_100: 3.1, blk_per_100: 0.3, three_pt_rate: 16.4, ortg: 107, drtg: 104 } },
  { id: 'dwyane-wade', name: 'Dwyane Wade', hiName: 'ड्वेन वेड', shortName: 'Wade', initials: 'DW', arch: 'scoring-combo-guard', era: '2000s', team: 'Miami Heat', tagline: 'Flash · 2006 Finals MVP · Greatest shot-blocking guard in NBA history', aliases: ['Flash', 'D-Wade'], m: { pts_per_100: 39.8, ast_per_100: 9.8, reb_per_100: 6.9, stl_per_100: 2.8, blk_per_100: 1.7, three_pt_rate: 14.8, ortg: 116, drtg: 103 } },
  { id: 'jalen-brunson', name: 'Jalen Brunson', hiName: 'जेलेन ब्रन्सन', shortName: 'Brunson', initials: 'JB', arch: 'scoring-combo-guard', era: '2020s', team: 'New York Knicks', tagline: 'Footwork & pivot master · Clutch MSG playoff closer', m: { pts_per_100: 39.4, ast_per_100: 9.8, reb_per_100: 4.8, stl_per_100: 1.2, blk_per_100: 0.2, three_pt_rate: 33.4, ortg: 124, drtg: 115 } },
  { id: 'donovan-mitchell', name: 'Donovan Mitchell', hiName: 'डोनोवन मिशेल', shortName: 'Spida', initials: 'DM', arch: 'scoring-combo-guard', era: '2020s', team: 'Cleveland Cavaliers', tagline: 'Spida · 71-point game explosive scorer & pull-up 3 threat', aliases: ['Spida'], m: { pts_per_100: 38.6, ast_per_100: 7.6, reb_per_100: 6.9, stl_per_100: 2.3, blk_per_100: 0.6, three_pt_rate: 44.8, ortg: 119, drtg: 110 } },
  { id: 'devin-booker', name: 'Devin Booker', hiName: 'डेविन बुकर', shortName: 'Booker', initials: 'DB', arch: 'scoring-combo-guard', era: '2020s', team: 'Phoenix Suns', tagline: 'Pure three-level shot-maker & smooth mid-range technician', aliases: ['Book'], m: { pts_per_100: 36.8, ast_per_100: 9.2, reb_per_100: 6.1, stl_per_100: 1.3, blk_per_100: 0.5, three_pt_rate: 32.6, ortg: 121, drtg: 114 } },
  { id: 'damian-lillard', name: 'Damian Lillard', hiName: 'डेमियन लिलार्ड', shortName: 'Dame', initials: 'DL', arch: 'scoring-combo-guard', era: '2020s', team: 'Blazers / Bucks', tagline: 'Dame Time · Deep 35-foot series winners & lethal PnR pull-ups', aliases: ['Dame', 'Dame Time'], m: { pts_per_100: 40.4, ast_per_100: 10.2, reb_per_100: 6.2, stl_per_100: 1.3, blk_per_100: 0.4, three_pt_rate: 53.2, ortg: 126, drtg: 117 } },
  { id: 'kyrie-irving', name: 'Kyrie Irving', hiName: 'कायरी इरविंग', shortName: 'Kyrie', initials: 'KI', arch: 'scoring-combo-guard', era: '2010s', team: 'Cavs / Mavs', tagline: 'Greatest ball-handler & ambidextrous rim-finisher ever + 2016 Shot', aliases: ['Uncle Drew'], m: { pts_per_100: 36.4, ast_per_100: 8.2, reb_per_100: 6.8, stl_per_100: 2.1, blk_per_100: 0.6, three_pt_rate: 35.8, ortg: 121, drtg: 109 } },
  { id: 'ja-morant', name: 'Ja Morant', hiName: 'जा मोरेंट', shortName: 'Ja', initials: 'JM', arch: 'scoring-combo-guard', era: '2020s', team: 'Memphis Grizzlies', tagline: 'Gravity-defying rim acrobat & lightning transition playmaker', aliases: ['Ja'], m: { pts_per_100: 38.6, ast_per_100: 11.4, reb_per_100: 7.8, stl_per_100: 1.6, blk_per_100: 0.5, three_pt_rate: 23.2, ortg: 115, drtg: 112 } },

  // ==================== MOVEMENT SHOOTERS (6) ====================
  { id: 'stephen-curry', name: 'Stephen Curry', hiName: 'स्टेफ करी', shortName: 'Steph', initials: 'SC', arch: 'movement-shooter', era: '2010s', team: 'Golden State Warriors', tagline: 'Chef Curry · Unanimous MVP who broke basketball with 43% off-dribble 3s', aliases: ['Steph', 'Chef Curry', 'Baby-Faced Assassin'], m: { pts_per_100: 42.6, ast_per_100: 9.5, reb_per_100: 7.7, stl_per_100: 2.6, blk_per_100: 0.3, three_pt_rate: 56.4, ortg: 126, drtg: 105 } },
  { id: 'klay-thompson', name: 'Klay Thompson', hiName: 'क्ले थॉम्पसन', shortName: 'Klay', initials: 'KT', arch: 'movement-shooter', era: '2010s', team: 'Golden State Warriors', tagline: '37 points in a quarter · Zero-dribble catch-and-shoot perfection + defense', aliases: ['Game 6 Klay'], m: { pts_per_100: 31.2, ast_per_100: 3.3, reb_per_100: 5.4, stl_per_100: 1.2, blk_per_100: 0.8, three_pt_rate: 47.6, ortg: 114, drtg: 106 } },
  { id: 'ray-allen', name: 'Ray Allen', hiName: 'रे एलन', shortName: 'Ray', initials: 'RA', arch: 'movement-shooter', era: '2000s', team: 'Sonics / Celtics / Heat', tagline: 'Jesus Shuttlesworth · Picture-perfect release & 2013 Game 6 miracle', aliases: ['Jesus Shuttlesworth'], m: { pts_per_100: 32.4, ast_per_100: 5.2, reb_per_100: 6.1, stl_per_100: 1.6, blk_per_100: 0.3, three_pt_rate: 43.2, ortg: 118, drtg: 108 } },
  { id: 'reggie-miller', name: 'Reggie Miller', hiName: 'रेगी मिलर', shortName: 'Reggie', initials: 'RM', arch: 'movement-shooter', era: '1990s', team: 'Indiana Pacers', tagline: '8 points in 9 seconds · Relentless pindown curl gravity in the 90s', m: { pts_per_100: 31.4, ast_per_100: 4.5, reb_per_100: 4.8, stl_per_100: 1.7, blk_per_100: 0.3, three_pt_rate: 36.8, ortg: 123, drtg: 108 } },
  { id: 'peja-stojakovic', name: 'Peja Stojaković', hiName: 'पेजा स्टोजाकोविच', shortName: 'Peja', initials: 'PS', arch: 'movement-shooter', era: '2000s', team: 'Sacramento Kings', tagline: '6’10” quick-trigger sniper finishing 4th in 2004 MVP voting', aliases: ['Peja'], m: { pts_per_100: 32.1, ast_per_100: 2.9, reb_per_100: 8.4, stl_per_100: 1.7, blk_per_100: 0.2, three_pt_rate: 40.4, ortg: 121, drtg: 105 } },
  { id: 'desmond-bane', name: 'Desmond Bane', hiName: 'डेसमंड बेन', shortName: 'Bane', initials: 'DB', arch: 'movement-shooter', era: '2020s', team: 'Memphis Grizzlies', tagline: '41% movement shooter with physical downhill finishing & playmaking', m: { pts_per_100: 32.4, ast_per_100: 7.4, reb_per_100: 7.6, stl_per_100: 1.6, blk_per_100: 0.7, three_pt_rate: 44.6, ortg: 116, drtg: 112 } },

  // ==================== POST-HUB BIGS (7) ====================
  { id: 'shaquille-oneal', name: "Shaquille O'Neal", hiName: 'शकील ओनील', shortName: 'Shaq', initials: 'SO', arch: 'post-hub-big', era: '2000s', team: 'LA Lakers', tagline: 'Most physically dominant paint force ever · 3× consecutive Finals MVP', aliases: ['Shaq', 'Diesel'], m: { pts_per_100: 39.8, ast_per_100: 5.1, reb_per_100: 17.8, stl_per_100: 0.8, blk_per_100: 3.9, three_pt_rate: 0.2, ortg: 118, drtg: 96 } },
  { id: 'hakeem-olajuwon', name: 'Hakeem Olajuwon', hiName: 'हकीम ओलाजुवोन', shortName: 'Hakeem', initials: 'HO', arch: 'post-hub-big', era: '1990s', team: 'Houston Rockets', tagline: 'The Dream · Dream Shake footwork + 1994 MVP, DPOY & Finals MVP sweep', aliases: ['The Dream'], m: { pts_per_100: 34.8, ast_per_100: 4.5, reb_per_100: 15.6, stl_per_100: 2.4, blk_per_100: 4.8, three_pt_rate: 1.4, ortg: 112, drtg: 95 } },
  { id: 'tim-duncan', name: 'Tim Duncan', hiName: 'टिम डंकन', shortName: 'Duncan', initials: 'TD', arch: 'post-hub-big', era: '2000s', team: 'San Antonio Spurs', tagline: 'Big Fundamental · 5× Champion, bank-shot mastery & 94 DRtg anchor', aliases: ['Big Fundamental'], m: { pts_per_100: 32.6, ast_per_100: 5.2, reb_per_100: 17.6, stl_per_100: 1.0, blk_per_100: 3.6, three_pt_rate: 1.2, ortg: 113, drtg: 94 } },
  { id: 'david-robinson', name: 'David Robinson', hiName: 'डेविड रॉबिन्सन', shortName: 'Admiral', initials: 'DR', arch: 'post-hub-big', era: '1990s', team: 'San Antonio Spurs', tagline: 'The Admiral · 71-point game, Quadruple-Double & elite two-way athlete', aliases: ['The Admiral'], m: { pts_per_100: 36.8, ast_per_100: 4.6, reb_per_100: 14.8, stl_per_100: 2.2, blk_per_100: 4.4, three_pt_rate: 1.5, ortg: 121, drtg: 96 } },
  { id: 'karl-malone', name: 'Karl Malone', hiName: 'कार्ल मेलोन', shortName: 'Malone', initials: 'KM', arch: 'post-hub-big', era: '1990s', team: 'Utah Jazz', tagline: 'The Mailman · 2× MVP ironman power forward & pick-and-roll bruiser', aliases: ['Mailman'], m: { pts_per_100: 37.2, ast_per_100: 5.6, reb_per_100: 13.8, stl_per_100: 1.9, blk_per_100: 0.9, three_pt_rate: 1.4, ortg: 117, drtg: 100 } },
  { id: 'alperen-sengun', name: 'Alperen Şengün', hiName: 'अलपेरेन शेंगुन', shortName: 'Şengün', initials: 'AS', arch: 'post-hub-big', era: '2020s', team: 'Houston Rockets', tagline: 'Baby Jokić · Crafty spin moves, post playmaking & rising All-Star hub', aliases: ['Sengun'], m: { pts_per_100: 31.8, ast_per_100: 7.8, reb_per_100: 15.2, stl_per_100: 1.8, blk_per_100: 1.2, three_pt_rate: 10.6, ortg: 117, drtg: 107 } },
  { id: 'domantas-sabonis', name: 'Domantas Sabonis', hiName: 'डोमैंटस सबोनिस', shortName: 'Sabonis', initials: 'DS', arch: 'post-hub-big', era: '2020s', team: 'Sacramento Kings', tagline: 'NBA rebounding leader & relentless DHO passing hub', m: { pts_per_100: 26.8, ast_per_100: 10.8, reb_per_100: 19.2, stl_per_100: 1.2, blk_per_100: 0.8, three_pt_rate: 8.6, ortg: 126, drtg: 110 } },

  // ==================== SLASHER WINGS (8) ====================
  { id: 'giannis-antetokounmpo', name: 'Giannis Antetokounmpo', hiName: 'यानिस एंटेटोकोनम्पो', shortName: 'Giannis', initials: 'GA', arch: 'slasher-wing', era: '2020s', team: 'Milwaukee Bucks', tagline: 'Greek Freak · 2× MVP, DPOY & unstoppable Euro-step paint dominance', aliases: ['Greek Freak'], m: { pts_per_100: 44.2, ast_per_100: 8.8, reb_per_100: 16.4, stl_per_100: 1.6, blk_per_100: 1.7, three_pt_rate: 10.2, ortg: 123, drtg: 104 } },
  { id: 'kevin-durant', name: 'Kevin Durant', hiName: 'केविन ड्यूरेंट', shortName: 'KD', initials: 'KD', arch: 'slasher-wing', era: '2010s', team: 'OKC / Warriors / Suns', tagline: 'Slim Reaper · 7-foot 50-40-90 pull-up assassin & 2× Finals MVP', aliases: ['KD', 'Slim Reaper', 'Easy Money Sniper'], m: { pts_per_100: 40.4, ast_per_100: 7.4, reb_per_100: 10.8, stl_per_100: 1.4, blk_per_100: 1.9, three_pt_rate: 29.8, ortg: 125, drtg: 105 } },
  { id: 'tracy-mcgrady', name: 'Tracy McGrady', hiName: 'ट्रेसी मैकग्रेडी', shortName: 'T-Mac', initials: 'TM', arch: 'slasher-wing', era: '2000s', team: 'Magic / Rockets', tagline: 'T-Mac · 13 points in 33 seconds & effortless 2× scoring champ peak', aliases: ['T-Mac'], m: { pts_per_100: 41.2, ast_per_100: 7.6, reb_per_100: 8.8, stl_per_100: 2.1, blk_per_100: 1.1, three_pt_rate: 26.8, ortg: 115, drtg: 105 } },
  { id: 'vince-carter', name: 'Vince Carter', hiName: 'विंस कार्टर', shortName: 'Vinsanity', initials: 'VC', arch: 'slasher-wing', era: '2000s', team: 'Toronto Raptors', tagline: 'Half Man, Half Amazing · Greatest in-game dunker + 40% deep range', aliases: ['Vinsanity', 'Air Canada'], m: { pts_per_100: 36.2, ast_per_100: 5.4, reb_per_100: 7.5, stl_per_100: 2.0, blk_per_100: 1.4, three_pt_rate: 25.2, ortg: 114, drtg: 105 } },
  { id: 'carmelo-anthony', name: 'Carmelo Anthony', hiName: 'कार्मेलो एंथनी', shortName: 'Melo', initials: 'CA', arch: 'slasher-wing', era: '2000s', team: 'Nuggets / Knicks', tagline: 'Jab-step triple-threat master & 2013 NBA scoring champion', aliases: ['Melo'], m: { pts_per_100: 37.8, ast_per_100: 4.1, reb_per_100: 9.2, stl_per_100: 1.5, blk_per_100: 0.7, three_pt_rate: 22.8, ortg: 112, drtg: 108 } },
  { id: 'zion-williamson', name: 'Zion Williamson', hiName: 'जायन विलियमसन', shortName: 'Zion', initials: 'ZW', arch: 'slasher-wing', era: '2020s', team: 'New Orleans Pelicans', tagline: '285-lb explosive paint battering ram shooting 60%+ inside the arc', aliases: ['Zion'], m: { pts_per_100: 37.6, ast_per_100: 7.8, reb_per_100: 9.4, stl_per_100: 1.7, blk_per_100: 1.1, three_pt_rate: 3.2, ortg: 121, drtg: 112 } },
  { id: 'clyde-drexler', name: 'Clyde Drexler', hiName: 'क्लाइड ड्रेक्सलर', shortName: 'Clyde', initials: 'CD', arch: 'slasher-wing', era: '1990s', team: 'Blazers / Rockets', tagline: 'Clyde the Glide · High-flying transition finisher & 1995 NBA champion', aliases: ['Glide'], m: { pts_per_100: 31.8, ast_per_100: 8.1, reb_per_100: 9.2, stl_per_100: 2.5, blk_per_100: 1.1, three_pt_rate: 22.4, ortg: 116, drtg: 103 } },
  { id: 'deaaron-fox', name: "De'Aaron Fox", hiName: 'डीआरोन फॉक्स', shortName: 'Fox', initials: 'DF', arch: 'slasher-wing', era: '2020s', team: 'Kings / Spurs', tagline: 'Swipa · Fastest end-to-end blur & inaugural Clutch Player of the Year', aliases: ['Swipa'], m: { pts_per_100: 35.8, ast_per_100: 8.4, reb_per_100: 6.2, stl_per_100: 2.5, blk_per_100: 0.6, three_pt_rate: 34.8, ortg: 115, drtg: 112 } },

  // ==================== RIM-RUNNING BIGS (7) ====================
  { id: 'anthony-davis', name: 'Anthony Davis', hiName: 'एंथनी डेविस', shortName: 'AD', initials: 'AD', arch: 'rim-running-big', era: '2020s', team: 'Lakers / Mavs', tagline: 'The Brow · One-man top-5 defense, lob finisher & 2020 bubble monster', aliases: ['AD', 'The Brow'], m: { pts_per_100: 35.4, ast_per_100: 4.8, reb_per_100: 17.6, stl_per_100: 1.8, blk_per_100: 3.4, three_pt_rate: 9.4, ortg: 123, drtg: 103 } },
  { id: 'dwight-howard', name: 'Dwight Howard', hiName: 'ड्वाइट हॉवर्ड', shortName: 'Dwight', initials: 'DH', arch: 'rim-running-big', era: '2000s', team: 'Orlando Magic', tagline: 'Superman · 3× consecutive DPOY anchoring Orlando’s 4-out Finals run', aliases: ['Superman'], m: { pts_per_100: 30.8, ast_per_100: 2.1, reb_per_100: 20.6, stl_per_100: 1.6, blk_per_100: 4.1, three_pt_rate: 0.4, ortg: 116, drtg: 94 } },
  { id: 'rudy-gobert', name: 'Rudy Gobert', hiName: 'रूडी गोबर्ट', shortName: 'Gobert', initials: 'RG', arch: 'rim-running-big', era: '2020s', team: 'Jazz / Timberwolves', tagline: 'Stifle Tower · 4× DPOY rim deterrent & 67% FG screen-and-roll giant', aliases: ['Stifle Tower'], m: { pts_per_100: 21.6, ast_per_100: 2.0, reb_per_100: 19.6, stl_per_100: 1.1, blk_per_100: 3.2, three_pt_rate: 0.1, ortg: 129, drtg: 102 } },
  { id: 'dikembe-mutombo', name: 'Dikembe Mutombo', hiName: 'डिकेम्बे मुटोम्बो', shortName: 'Mutombo', initials: 'DM', arch: 'rim-running-big', era: '1990s', team: 'Nuggets / Hawks', tagline: 'Finger wag legend · 4× DPOY averaging 5+ blocks/100 in his prime', m: { pts_per_100: 19.4, ast_per_100: 2.0, reb_per_100: 17.8, stl_per_100: 0.8, blk_per_100: 5.5, three_pt_rate: 0.1, ortg: 112, drtg: 95 } },
  { id: 'ben-wallace', name: 'Ben Wallace', hiName: 'बेन वॉलेस', shortName: 'Big Ben', initials: 'BW', arch: 'rim-running-big', era: '2000s', team: 'Detroit Pistons', tagline: 'Big Ben · 4× DPOY heart of the 2004 historic Pistons defense', aliases: ['Big Ben'], m: { pts_per_100: 12.6, ast_per_100: 2.4, reb_per_100: 20.4, stl_per_100: 2.5, blk_per_100: 4.6, three_pt_rate: 0.5, ortg: 106, drtg: 89 } },
  { id: 'alonzo-mourning', name: 'Alonzo Mourning', hiName: 'अलॉन्ज़ो मॉर्निंग', shortName: 'Zo', initials: 'AM', arch: 'rim-running-big', era: '1990s', team: 'Miami Heat', tagline: 'Zo · 2× DPOY ferocious rim protector & physical post scorer', aliases: ['Zo'], m: { pts_per_100: 31.4, ast_per_100: 2.6, reb_per_100: 15.8, stl_per_100: 1.0, blk_per_100: 5.2, three_pt_rate: 1.1, ortg: 112, drtg: 95 } },
  { id: 'jarrett-allen', name: 'Jarrett Allen', hiName: 'जैरेट एलन', shortName: 'Allen', initials: 'JA', arch: 'rim-running-big', era: '2020s', team: 'Cleveland Cavaliers', tagline: 'High-efficiency rim runner, lob catcher & paint anchor', m: { pts_per_100: 24.4, ast_per_100: 3.6, reb_per_100: 16.8, stl_per_100: 1.3, blk_per_100: 2.1, three_pt_rate: 0.8, ortg: 132, drtg: 106 } },

  // ==================== SWITCHABLE FOURS (7) ====================
  { id: 'kevin-garnett', name: 'Kevin Garnett', hiName: 'केविन गार्नेट', shortName: 'KG', initials: 'KG', arch: 'switchable-four', era: '2000s', team: 'Wolves / Celtics', tagline: 'Big Ticket · 2004 MVP & 2008 DPOY guarding every inch of the court', aliases: ['KG', 'Big Ticket'], m: { pts_per_100: 31.8, ast_per_100: 7.2, reb_per_100: 18.4, stl_per_100: 2.1, blk_per_100: 2.8, three_pt_rate: 4.6, ortg: 115, drtg: 94 } },
  { id: 'dennis-rodman', name: 'Dennis Rodman', hiName: 'डेनिस रॉडमैन', shortName: 'Rodman', initials: 'DR', arch: 'switchable-four', era: '1990s', team: 'Pistons / Bulls', tagline: 'The Worm · Greatest rebounder ever (25+ REB/100) & 1-to-5 lockdown', aliases: ['The Worm'], m: { pts_per_100: 10.6, ast_per_100: 3.4, reb_per_100: 25.2, stl_per_100: 1.1, blk_per_100: 0.9, three_pt_rate: 7.4, ortg: 112, drtg: 97 } },
  { id: 'draymond-green', name: 'Draymond Green', hiName: 'ड्रेमंड ग्रीन', shortName: 'Draymond', initials: 'DG', arch: 'switchable-four', era: '2010s', team: 'Golden State Warriors', tagline: 'Defensive quarterback · 2017 DPOY & short-roll playmaking genius', m: { pts_per_100: 18.6, ast_per_100: 10.8, reb_per_100: 13.4, stl_per_100: 2.8, blk_per_100: 2.1, three_pt_rate: 33.4, ortg: 114, drtg: 98 } },
  { id: 'bam-adebayo', name: 'Bam Adebayo', hiName: 'बाम एडेबायो', shortName: 'Bam', initials: 'BA', arch: 'switchable-four', era: '2020s', team: 'Miami Heat', tagline: 'All-Defense anchor switching effortlessly onto guards & wings', aliases: ['Bam'], m: { pts_per_100: 28.4, ast_per_100: 5.8, reb_per_100: 15.2, stl_per_100: 1.7, blk_per_100: 1.4, three_pt_rate: 8.8, ortg: 116, drtg: 106 } },
  { id: 'evan-mobley', name: 'Evan Mobley', hiName: 'इवान मोबली', shortName: 'Mobley', initials: 'EM', arch: 'switchable-four', era: '2020s', team: 'Cleveland Cavaliers', tagline: '2025 DPOY unicorn defending perimeter guards & erasing rim shots', m: { pts_per_100: 27.8, ast_per_100: 5.1, reb_per_100: 14.8, stl_per_100: 1.4, blk_per_100: 2.6, three_pt_rate: 21.4, ortg: 122, drtg: 104 } },
  { id: 'jaren-jackson-jr', name: 'Jaren Jackson Jr.', hiName: 'जैरेन जैक्सन जूनियर', shortName: 'JJJ', initials: 'JJJ', arch: 'switchable-four', era: '2020s', team: 'Memphis Grizzlies', tagline: '2023 DPOY weak-side shot-blocking monster with floor-spacing 3s', aliases: ['JJJ', 'Trip'], m: { pts_per_100: 33.6, ast_per_100: 3.1, reb_per_100: 9.8, stl_per_100: 1.8, blk_per_100: 4.4, three_pt_rate: 34.2, ortg: 114, drtg: 105 } },
  { id: 'charles-barkley', name: 'Charles Barkley', hiName: 'चार्ल्स बार्कले', shortName: 'Barkley', initials: 'CB', arch: 'switchable-four', era: '1990s', team: 'Phoenix Suns', tagline: 'Round Mound of Rebound · 1993 MVP efficiency & relentless glass power', aliases: ['Sir Charles'], m: { pts_per_100: 34.2, ast_per_100: 6.4, reb_per_100: 16.4, stl_per_100: 2.1, blk_per_100: 1.2, three_pt_rate: 15.8, ortg: 122, drtg: 103 } },

  // ==================== 3&D SPECIALISTS (7) ====================
  { id: 'og-anunoby', name: 'OG Anunoby', hiName: 'ओजी अनुनोबी', shortName: 'OG', initials: 'OG', arch: '3-and-d-wing', era: '2020s', team: 'New York Knicks', tagline: 'Premier wing stopper locking up stars while hitting 39% from deep', aliases: ['OG'], m: { pts_per_100: 22.8, ast_per_100: 3.1, reb_per_100: 6.8, stl_per_100: 2.4, blk_per_100: 1.3, three_pt_rate: 47.2, ortg: 118, drtg: 107 } },
  { id: 'derrick-white', name: 'Derrick White', hiName: 'डेरिक व्हाइट', shortName: 'White', initials: 'DW', arch: '3-and-d-wing', era: '2020s', team: 'Boston Celtics', tagline: 'Shot-blocking All-Defense guard shooting 39% on high-volume 3s', aliases: ['Buffalo'], m: { pts_per_100: 23.6, ast_per_100: 7.6, reb_per_100: 6.4, stl_per_100: 1.6, blk_per_100: 1.9, three_pt_rate: 60.4, ortg: 125, drtg: 108 } },
  { id: 'amen-thompson', name: 'Amen Thompson', hiName: 'आमेन थॉम्पसन', shortName: 'Amen', initials: 'AT', arch: '3-and-d-wing', era: '2020s', team: 'Houston Rockets', tagline: '2025–26 elite athletic terror averaging massive steals, blocks & boards', aliases: ['Amen'], m: { pts_per_100: 22.4, ast_per_100: 6.2, reb_per_100: 12.8, stl_per_100: 2.6, blk_per_100: 2.1, three_pt_rate: 13.8, ortg: 118, drtg: 103 } },
  { id: 'alex-caruso', name: 'Alex Caruso', hiName: 'एलेक्स कारुसो', shortName: 'Caruso', initials: 'AC', arch: '3-and-d-wing', era: '2020s', team: 'OKC Thunder', tagline: 'All-Defense First Team havoc-creator with 3.2 STL/100 + corner 3s', aliases: ['Bald Mamba', 'Carushow'], m: { pts_per_100: 17.8, ast_per_100: 6.1, reb_per_100: 6.8, stl_per_100: 3.3, blk_per_100: 1.6, three_pt_rate: 57.6, ortg: 120, drtg: 104 } },
  { id: 'mikal-bridges', name: 'Mikal Bridges', hiName: 'मिकाल ब्रिजेस', shortName: 'Bridges', initials: 'MB', arch: '3-and-d-wing', era: '2020s', team: 'New York Knicks', tagline: 'NBA ironman with 7’1” wingspan, corner-3 touch & pull-up mid-range', m: { pts_per_100: 25.4, ast_per_100: 4.8, reb_per_100: 5.4, stl_per_100: 1.6, blk_per_100: 0.9, three_pt_rate: 43.4, ortg: 116, drtg: 111 } },
  { id: 'shane-battier', name: 'Shane Battier', hiName: 'शेन बैटियर', shortName: 'Battier', initials: 'SB', arch: '3-and-d-wing', era: '2000s', team: 'Rockets / Heat', tagline: 'No-Stats All-Star · Hand-in-face analytics pioneer & corner-3 clutch', m: { pts_per_100: 14.8, ast_per_100: 3.6, reb_per_100: 7.4, stl_per_100: 1.7, blk_per_100: 1.6, three_pt_rate: 54.8, ortg: 116, drtg: 101 } },
  { id: 'bruce-bowen', name: 'Bruce Bowen', hiName: 'ब्रूस बोवेन', shortName: 'Bowen', initials: 'BB', arch: '3-and-d-wing', era: '2000s', team: 'San Antonio Spurs', tagline: '8× All-Defense lockdown shadow & deadeye corner 3-point specialist', m: { pts_per_100: 12.2, ast_per_100: 2.4, reb_per_100: 5.1, stl_per_100: 1.6, blk_per_100: 0.7, three_pt_rate: 48.2, ortg: 106, drtg: 98 } },

  // ==================== SIXTH-MAN SPARKS (6) ====================
  { id: 'manu-ginobili', name: 'Manu Ginóbili', hiName: 'मनु गिनोबिली', shortName: 'Manu', initials: 'MG', arch: 'sixth-man-spark', era: '2000s', team: 'San Antonio Spurs', tagline: '4× Champion Euro-step inventor · Hall of Fame closer off the bench', aliases: ['Manu', 'Ginobili'], m: { pts_per_100: 31.8, ast_per_100: 7.6, reb_per_100: 7.8, stl_per_100: 2.7, blk_per_100: 0.6, three_pt_rate: 39.2, ortg: 121, drtg: 99 } },
  { id: 'jamal-crawford', name: 'Jamal Crawford', hiName: 'जमाल क्रॉफर्ड', shortName: 'J-Crossover', initials: 'JC', arch: 'sixth-man-spark', era: '2010s', team: 'LA Clippers', tagline: '3× Sixth Man of the Year · Shake-and-bake handles & 4-point plays', aliases: ['J-Crossover'], m: { pts_per_100: 30.8, ast_per_100: 5.4, reb_per_100: 3.4, stl_per_100: 1.6, blk_per_100: 0.3, three_pt_rate: 41.2, ortg: 111, drtg: 112 } },
  { id: 'lou-williams', name: 'Lou Williams', hiName: 'लू विलियम्स', shortName: 'Sweet Lou', initials: 'LW', arch: 'sixth-man-spark', era: '2010s', team: 'LA Clippers', tagline: 'Sweet Lou · 3× Sixth Man of the Year drifting left-side shot-maker', aliases: ['Sweet Lou'], m: { pts_per_100: 36.2, ast_per_100: 9.4, reb_per_100: 5.2, stl_per_100: 1.5, blk_per_100: 0.3, three_pt_rate: 32.8, ortg: 116, drtg: 113 } },
  { id: 'naz-reid', name: 'Naz Reid', hiName: 'नाज़ रीड', shortName: 'Naz Reid', initials: 'NR', arch: 'sixth-man-spark', era: '2020s', team: 'Minnesota Timberwolves', tagline: '2024 Sixth Man of the Year · Stretch-big handles & 41% 3-point spark', aliases: ['Naz'], m: { pts_per_100: 28.4, ast_per_100: 3.4, reb_per_100: 11.4, stl_per_100: 1.5, blk_per_100: 1.8, three_pt_rate: 48.2, ortg: 116, drtg: 107 } },
  { id: 'payton-pritchard', name: 'Payton Pritchard', hiName: 'पेटन प्रिचर्ड', shortName: 'Pritchard', initials: 'PP', arch: 'sixth-man-spark', era: '2020s', team: 'Boston Celtics', tagline: '2025 Sixth Man of the Year · Half-court buzzer beaters & 41% deep 3s', aliases: ['FastPP'], m: { pts_per_100: 26.8, ast_per_100: 6.8, reb_per_100: 6.9, stl_per_100: 1.6, blk_per_100: 0.3, three_pt_rate: 67.4, ortg: 127, drtg: 111 } },
  { id: 'toni-kukoc', name: 'Toni Kukoč', hiName: 'टोनी कुकोच', shortName: 'Kukoč', initials: 'TK', arch: 'sixth-man-spark', era: '1990s', team: 'Chicago Bulls', tagline: '6’10” point-forward sparkplug on the 72-10 championship Bulls', aliases: ['Kukoc', 'Croatian Sensation'], m: { pts_per_100: 26.2, ast_per_100: 7.4, reb_per_100: 8.1, stl_per_100: 1.9, blk_per_100: 0.8, three_pt_rate: 29.4, ortg: 119, drtg: 103 } },
];

export const NBA_PLAYERS: PlayerRecord[] = RAW_NBA_PLAYERS.map(makeNbaPlayer);

export const NBA_PRESETS: PresetDuel[] = [
  { id: 'mj-vs-wemby', label: 'MJ vs Wemby (90s vs 20s)', playerA: 'michael-jordan', playerB: 'victor-wembanyama', split: 'regular', tier: 'p50' },
  { id: 'mj-vs-kawhi', label: 'MJ vs Kawhi (Same Archetype!)', playerA: 'michael-jordan', playerB: 'kawhi-leonard', split: 'playoffs', tier: 'p50' },
  { id: 'kobe-vs-ant', label: 'Kobe vs Ant-Man', playerA: 'kobe-bryant', playerB: 'anthony-edwards', split: 'regular', tier: 'p50' },
  { id: 'lebron-vs-luka', label: 'LeBron vs Luka', playerA: 'lebron-james', playerB: 'luka-doncic', split: 'regular', tier: 'p50' },
  { id: 'shaq-vs-jokic', label: 'Shaq vs Jokić (Bigs Clash)', playerA: 'shaquille-oneal', playerB: 'nikola-jokic', split: 'regular', tier: 'p50' },
  { id: 'steph-vs-reggie', label: 'Steph vs Reggie (Shooters)', playerA: 'stephen-curry', playerB: 'reggie-miller', split: 'regular', tier: 'p50' },
  { id: 'sga-vs-iverson', label: 'SGA vs Iverson (Guards)', playerA: 'shai-gilgeous-alexander', playerB: 'allen-iverson', split: 'regular', tier: 'p50' },
  { id: 'flagg-vs-pippen', label: 'Cooper Flagg vs Pippen', playerA: 'cooper-flagg', playerB: 'scottie-pippen', split: 'regular', tier: 'p50' },
];

export const NBA_SPORT_CONFIG: SportPluginConfig = {
  id: 'nba',
  label: 'NBA',
  masthead: 'ARCHETYPE ARENA  ·  NBA ERA DUEL',
  subtitle: '84+ NBA legends & 2025–26 stars with individual per-100 stats, radar charts, AI voiceovers & 9:16 Reels.',
  unitLabel: 'per 100 possessions',
  plainUnitLabel: 'Per 100 Turns',
  rawModeLabel: 'Per-100',
  splitLabels: { regular: 'Regular Season', playoffs: 'Playoffs' },
  splitShort: { regular: 'REGULAR SEASON', playoffs: 'PLAYOFFS' },
  tierLabels: { p50: 'Career Base', p75: 'Prime Peak', p90: 'All-NBA Peak' },
  searchPlaceholder: 'Search 84+ NBA players (MJ, Wemby, Kawhi, Ant, SGA, Flagg, Jokić, Kobe, Steph, Shaq, Luka)…',
  eras: NBA_ERAS,
  allMetrics: NBA_ALL_METRICS,
  defaultAxisKeys: ['pts_per_100', 'ast_per_100', 'reb_per_100', 'stl_per_100', 'blk_per_100', 'three_pt_rate'],
  defaultExtraKeys: ['ortg', 'drtg'],
  leagueStd: NBA_LEAGUE_STD,
  eraBaselines: NBA_ERA_BASELINES,
  archetypes: NBA_ARCHETYPES,
  players: NBA_PLAYERS,
  presets: NBA_PRESETS,
  defaultPlayerA: 'michael-jordan',
  defaultPlayerB: 'victor-wembanyama',
  defaultCardTiles: [
    { key: 'pts_per_100', label: 'PTS / 100', plain: 'SCORING', suffix: '' },
    { key: 'ortg', label: 'OFF RATING', plain: 'OFFENSE', suffix: '' },
    { key: 'drtg', label: 'DEF RATING ↓', plain: 'DEFENSE ↓', suffix: '' },
    { key: 'three_pt_rate', label: '3PA RATE', plain: '3-PT RANGE', suffix: '%' },
  ],
  defaultTmKeys: ['pts_per_100', 'three_pt_rate', 'ortg', 'drtg'],
};
