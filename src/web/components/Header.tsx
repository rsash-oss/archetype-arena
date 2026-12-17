import { Eye, Moon, Shield, Sun } from 'lucide-react';
import type { LangId, SportId } from '@core/types';
import { AVAILABLE_SPORTS } from '@core/sports/registry';
import { useAuth } from '@web/context/AuthContext';
import { BrandLogo } from '@web/components/BrandLogo';

export type PageId = 'arena' | 'eras' | 'about' | 'methodology';
export type SiteTheme = 'light' | 'dark';

interface HeaderProps {
  activePage: PageId;
  onPageChange: (page: PageId) => void;
  sport: SportId;
  lang: LangId;
  plainEnglish: boolean;
  siteTheme: SiteTheme;
  onSportChange: (next: SportId) => void;
  onLangChange: (next: LangId) => void;
  onPlainEnglishChange: (next: boolean) => void;
  onThemeToggle: () => void;
}

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'arena', label: 'Arena' },
  { id: 'eras', label: 'Eras & Legends' },
  { id: 'about', label: 'About' },
  { id: 'methodology', label: 'Methodology' },
];

export function Header({
  activePage,
  onPageChange,
  sport,
  lang,
  plainEnglish,
  siteTheme,
  onSportChange,
  onLangChange,
  onPlainEnglishChange,
  onThemeToggle,
}: HeaderProps) {
  const { role, allowRoleSwitch, setRole } = useAuth();

  return (
    <header className="site-navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <button
            type="button"
            className="brand-home-btn"
            onClick={() => onPageChange('arena')}
            aria-label="ApexStat Home"
          >
            <BrandLogo size={32} showWordmark />
          </button>

          <nav className="primary-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link-btn ${activePage === item.id ? 'is-active' : ''}`}
                aria-current={activePage === item.id ? 'page' : undefined}
                onClick={() => onPageChange(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="navbar-right">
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
                {s.label}
              </button>
            ))}
          </div>

          <label className="toggle-pill" title="Toggle Hindi or English language">
            <input
              type="checkbox"
              id="hindi-mode-check"
              checked={lang === 'hi'}
              onChange={(e) => onLangChange(e.target.checked ? 'hi' : 'en')}
            />
            <span>हिन्दी</span>
          </label>

          <label className="toggle-pill" title="Show beginner-friendly skill labels">
            <input
              type="checkbox"
              id="plain-english-check"
              checked={plainEnglish}
              onChange={(e) => onPlainEnglishChange(e.target.checked)}
            />
            <span>Plain Labels</span>
          </label>

          <button
            type="button"
            id="btn-theme-toggle"
            className="icon-pill-btn"
            onClick={onThemeToggle}
            aria-label={siteTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={siteTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {siteTheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {allowRoleSwitch && (
            <div className="segmented" title="Preview Admin Studio vs Public Viewer mode">
              <button
                type="button"
                className={`seg-btn ${role === 'admin' ? 'is-active' : ''}`}
                onClick={() => setRole('admin')}
                aria-label="Admin mode"
              >
                <Shield size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                Admin
              </button>
              <button
                type="button"
                className={`seg-btn ${role === 'viewer' ? 'is-active' : ''}`}
                onClick={() => setRole('viewer')}
                aria-label="Viewer mode"
              >
                <Eye size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                Viewer
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
