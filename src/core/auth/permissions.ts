import type { Permission, UserRole } from '@core/types';

/**
 * Role-Based Access Control (RBAC) Matrix.
 * - `admin`: Full Creator Studio (stats + broadcast cards + voiceover + music mixer + MP4/PNG/SRT/JSON exports).
 * - `viewer`: Future logged-in/public fans — full interactive stats, radar, Era Time-Machine & share links,
 *             with Creator Studio video/PNG/audio exports disabled.
 */
export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  admin: [
    'stats:view',
    'duel:share',
    'studio:access',
    'export:video',
    'export:png',
    'export:script',
    'export:json',
    'audio:studio',
  ],
  viewer: [
    'stats:view',
    'duel:share',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRoleSummary(role: UserRole): { label: string; description: string } {
  if (role === 'admin') {
    return {
      label: 'Admin Studio',
      description: 'Full access: player analytics + 9:16 Reels video, PNG, audio & script exports.',
    };
  }
  return {
    label: 'Viewer Mode',
    description: 'Read-only fan view: interactive player stats, 6-skill radar & Era Time-Machine (downloads disabled).',
  };
}
