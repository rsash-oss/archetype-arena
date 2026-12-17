import { Lock, Shield } from 'lucide-react';
import { useAuth } from '@web/context/AuthContext';

export function ViewerGateCard() {
  const { allowRoleSwitch, setRole } = useAuth();

  return (
    <div className="viewer-notice" role="note">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Lock size={16} color="var(--ink-muted)" />
        <span>
          <strong>Public Viewer Mode:</strong> Explore all 240+ players across 6 decades (1970s–2020s), interactive
          6-skill radars, and Era Time-Machine projections. Media Studio video and audio exports are reserved for{' '}
          <strong>Admin</strong> accounts.
        </span>
      </div>
      {allowRoleSwitch && (
        <button type="button" className="btn-secondary" onClick={() => setRole('admin')}>
          <Shield size={14} />
          Switch to Admin Studio
        </button>
      )}
    </div>
  );
}
