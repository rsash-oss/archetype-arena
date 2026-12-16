import { Shield, Eye } from 'lucide-react';
import type { LangId, SportId } from '@core/types';
import { AVAILABLE_SPORTS } from '@core/sports/registry';
import { APP_CONFIG } from '@config/appConfig';
import { useAuth } from '@web/context/AuthContext';

interface HeaderProps {
  sport: SportId;
  subtitle: string;
  lang: LangId;
  plainEnglish: boolean;
  onSportChange: (next: SportId) => void;
  onLangChange: (next: LangId) => void;
  onPlainEnglishChange: (next: boolean) => void;
}

export function Header({
  sport,
  subtitle,
  lang,
  plainEnglish,
  onSportChange,
  onLangChange,
  onPlainEnglishChange,
}: HeaderProps) {
  const { role, allowRoleSwitch, setRole } = useAuth();

  return (
    <header className="top-header">
      <div className="brand-block">
        <div className="brand-row">
          <span className="brand-mark" aria-hidden="true">AA</span>
          <h1 className="brand-title">{APP_CONFIG.appName}</h1>
          <span className="brand-version">v{APP_CONFIG.version}</span>
        </div>
        <p className="brand-subtitle">{subtitle}</p>
      </div>

      <div className="header-controls">
        <label
          className="toggle-pill"
          title="Check for Hindi text, captions & voices (default ON for Cricket); uncheck for English"
        >
          <input
            type="checkbox"
            id="hindi-mode-check"
            checked={lang === 'hi'}
            onChange={(e) => onLangChange(e.target.checked ? 'hi' : 'en')}
          />
          <span>हिन्दी (Hindi)</span>
        </label>

        <label
          className="toggle-pill"
          title="Show beginner-friendly skill labels instead of stat abbreviations"
        >
          <input
            type="checkbox"
            id="plain-english-check"
            checked={plainEnglish}
            onChange={(e) => onPlainEnglishChange(e.target.checked)}
          />
          <span>Plain-English Labels</span>
        </label>

        <div id="sport-switch" className="segmented" role="tablist" aria-label="Sport">
          {AVAILABLE_SPORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={sport === s.id}
              className={`seg-btn ${sport === s.id ? 'is-active' : ''}`}
              onClick={() => onSportChange(s.id)}
            >
              {s.label} ({s.players.length})
            </button>
          ))}
        </div>

        {allowRoleSwitch && (
          <div className="role-switch" title="Preview future user login: Admin has full Studio + Downloads; Viewer sees stats only">
            <span className="role-switch-label">Mode</span>
            <button
              type="button"
              className={`seg-btn ${role === 'admin' ? 'is-active' : ''}`}
              onClick={() => setRole('admin')}
            >
              <Shield size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Admin
            </button>
            <button
              type="button"
              className={`seg-btn ${role === 'viewer' ? 'is-active' : ''}`}
              onClick={() => setRole('viewer')}
            >
              <Eye size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Viewer
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
