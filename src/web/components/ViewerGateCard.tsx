import { Lock, Shield } from 'lucide-react';
import { useAuth } from '@web/context/AuthContext';

export function ViewerGateCard() {
  const { allowRoleSwitch, setRole } = useAuth();

  return (
    <div className="viewer-notice" role="note">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Lock size={16} color="var(--ink-muted)" />
        <span>
          <strong>Viewer Mode:</strong> Fans can explore all 168+ players, 6-skill radars, and Era Time-Machine projections.
          Reels video, PNG, and audio exports are restricted to <strong>Admin</strong> accounts.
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
