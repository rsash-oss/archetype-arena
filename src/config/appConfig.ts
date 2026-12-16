import type { SportId, UserRole } from '@core/types';

export interface AppConfig {
  appName: string;
  version: string;
  defaultRole: UserRole;
  allowRoleSwitch: boolean;
  defaultSport: SportId;
  publicAppUrl: string;
  authProvider: 'local' | 'supabase' | 'clerk';
}

function readEnv(key: string, fallback: string): string {
  try {
    const meta = import.meta as unknown as { env?: Record<string, string | undefined> };
    const val = meta?.env?.[key];
    return val !== undefined && val !== '' ? val : fallback;
  } catch {
    return fallback;
  }
}

const rawRole = readEnv('VITE_DEFAULT_ROLE', 'admin').toLowerCase();
const rawSport = readEnv('VITE_DEFAULT_SPORT', 'cricket').toLowerCase();

export const APP_CONFIG: AppConfig = {
  appName: 'Archetype Arena',
  version: '2.0.0',
  defaultRole: rawRole === 'viewer' ? 'viewer' : 'admin',
  allowRoleSwitch: readEnv('VITE_ALLOW_ROLE_SWITCH', 'true') !== 'false',
  defaultSport: rawSport === 'nba' ? 'nba' : 'cricket',
  publicAppUrl: readEnv('VITE_PUBLIC_APP_URL', 'https://rsash-oss.github.io/archetype-arena'),
  authProvider: (readEnv('VITE_AUTH_PROVIDER', 'local') as AppConfig['authProvider']) || 'local',
};
