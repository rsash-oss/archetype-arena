export type SportId = 'cricket' | 'nba';
export type EraId = '1970s' | '1980s' | '1990s' | '2000s' | '2010s' | '2020s';
export type SplitId = 'regular' | 'playoffs';
export type TierId = 'p50' | 'p75' | 'p90';
export type LangId = 'en' | 'hi';
export type UserRole = 'admin' | 'viewer';
export type CricketDiscipline = 'batter' | 'bowler' | 'allrounder' | 'keeper';
export type CricketModeId = 'batting' | 'bowling' | 'keeping' | 'allround' | 'clash';

export type Permission =
  | 'stats:view'
  | 'duel:share'
  | 'studio:access'
  | 'export:video'
  | 'export:png'
  | 'export:script'
  | 'export:json'
  | 'audio:studio';

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  provider: 'local' | 'supabase' | 'clerk';
}

export interface EraMeta {
  id: EraId;
  label: string;
  short: string;
  desc: string;
}

export interface MetricMeta {
  key: string;
  label: string;
  short: string;
  plainShort: string;
  plainLabel: string;
  unit: string;
  decimals: number;
  higherIsBetter: boolean;
  desc: string;
  plainDesc: string;
}

export interface CardTileKey {
  key: string;
  label: string;
  plain: string;
  suffix: string;
}

export interface ComparisonModeConfig {
  id: CricketModeId;
  badgeEn: string;
  badgeHi: string;
  cardTag: string;
  axisKeys: string[];
  extraKeys: string[];
  cardTileKeys: CardTileKey[];
  tmKeys: string[];
}

export interface ArchetypeDef {
  slug: string;
  label: string;
  hiLabel: string;
  roleTag: string;
  discipline?: CricketDiscipline;
  summary: string;
}

export interface PlayerRecord {
  id: string;
  name: string;
  hiName?: string;
  shortName: string;
  initials: string;
  sport: SportId;
  archetypeSlug: string;
  era: EraId;
  countryOrTeam: string;
  roleLabel: string;
  discipline?: CricketDiscipline;
  tagline: string;
  aliases?: string[];
  /** Individual player career/peak era-normalized metrics */
  metrics: Record<string, number>;
}

export interface PresetDuel {
  id: string;
  label: string;
  playerA: string; // PlayerRecord.id
  playerB: string; // PlayerRecord.id
  split: SplitId;
  tier: TierId;
}

export interface SportPluginConfig {
  id: SportId;
  label: string;
  masthead: string;
  subtitle: string;
  unitLabel: string;
  plainUnitLabel: string;
  rawModeLabel: string;
  splitLabels: Record<SplitId, string>;
  splitShort: Record<SplitId, string>;
  tierLabels: Record<TierId, string>;
  searchPlaceholder: string;
  eras: EraMeta[];
  allMetrics: Record<string, MetricMeta>;
  defaultAxisKeys: string[];
  defaultExtraKeys: string[];
  leagueStd: Record<string, number>;
  eraBaselines: Record<EraId, Record<string, number>>;
  archetypes: ArchetypeDef[];
  players: PlayerRecord[];
  presets: PresetDuel[];
  modeConfigs?: Record<CricketModeId, ComparisonModeConfig>;
  defaultPlayerA: string;
  defaultPlayerB: string;
  defaultCardTiles: CardTileKey[];
  defaultTmKeys: string[];
}

export interface ComputedSide {
  sport: SportId;
  playerId: string;
  isCohortAverage: boolean;
  slug: string;
  label: string;
  hiLabel: string;
  roleTag: string;
  discipline: CricketDiscipline | null;
  countryOrTeam: string;
  tagline: string;
  era: EraId;
  eraShort: string;
  cohort_size: number;
  peers: string[];
  headliner: string;
  hiName: string;
  shortName: string;
  initials: string;
  ovr: number;
  metrics: Record<string, number>;
  netRating: number;
  zScores: Record<string, number>;
  percentiles: Record<string, number>;
  radarPercentiles: Record<string, number>;
}

export interface AxisComparisonRow extends MetricMeta {
  valA: number;
  valB: number;
  pctA: number;
  pctB: number;
  zA: number;
  zB: number;
  winner?: 'A' | 'B' | 'tie';
}

export interface DuelResult {
  duel_id: string;
  sport: string;
  sportId: SportId;
  lang: LangId;
  sportConfig: SportPluginConfig;
  comparisonMode: {
    id: CricketModeId;
    badge: string;
    badgeEn: string;
    badgeHi: string;
    cardTag: string;
  } | null;
  cardTileKeys: CardTileKey[];
  tmKeys: string[];
  split: SplitId;
  tier: TierId;
  tierLabel: string;
  sideA: ComputedSide;
  sideB: ComputedSide;
  insight: string;
  axisComparison: AxisComparisonRow[];
  extraComparison: AxisComparisonRow[];
  score: { winsA: number; winsB: number; ties: number };
  deep_link: string;
  local_link: string;
  schemaPayload: Record<string, unknown>;
}
