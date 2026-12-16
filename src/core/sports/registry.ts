import type { SportId, SportPluginConfig } from '@core/types';
import { CRICKET_SPORT_CONFIG } from '@core/sports/cricketData';
import { NBA_SPORT_CONFIG } from '@core/sports/nbaData';

/**
 * Extensible Sport Plugin Registry.
 * To add Football/Soccer, Tennis, NFL, or F1 in the future, simply create a
 * SportPluginConfig file and register it here — zero engine or UI rewrites needed.
 */
export const SPORT_REGISTRY: Record<SportId, SportPluginConfig> = {
  cricket: CRICKET_SPORT_CONFIG,
  nba: NBA_SPORT_CONFIG,
};

export const AVAILABLE_SPORTS: SportPluginConfig[] = [
  CRICKET_SPORT_CONFIG,
  NBA_SPORT_CONFIG,
];

export function getSportConfig(sportId?: string): SportPluginConfig {
  const key = String(sportId || 'cricket').toLowerCase() as SportId;
  return SPORT_REGISTRY[key] || SPORT_REGISTRY.cricket;
}
