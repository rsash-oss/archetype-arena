import { APP_CONFIG } from '@config/appConfig';
import { BrandLogo } from '@web/components/BrandLogo';
import type { PageId } from '@web/components/Header';
import type { SportId } from '@core/types';

interface FooterProps {
  totalPlayers: number;
  onNavigate: (page: PageId) => void;
  onSelectSport: (sport: SportId) => void;
}

export function Footer({ totalPlayers, onNavigate, onSelectSport }: FooterProps) {
  const jump = (page: PageId) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <BrandLogo size={30} showWordmark />
            <p className="footer-desc">
              {APP_CONFIG.brandTagline}. Independent cross-decade sports analytics normalizing {totalPlayers}+ Cricket
              and NBA players from the 1970s through the 2020s, powered by the {APP_CONFIG.engineName} engine.
            </p>
            <span className="footer-meta-line">{APP_CONFIG.companyLocation}</span>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links">
              <li><button type="button" onClick={() => jump('arena')}>Comparison Arena</button></li>
              <li><button type="button" onClick={() => jump('eras')}>Eras &amp; Legends (1970s–2020s)</button></li>
              <li><button type="button" onClick={() => jump('methodology')}>Normalization Methodology</button></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Sports Coverage</h4>
            <ul className="footer-links">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSport('cricket');
                    jump('arena');
                  }}
                >
                  Cricket Archive (6 Decades)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSport('nba');
                    jump('arena');
                  }}
                >
                  NBA Basketball (6 Decades)
                </button>
              </li>
              <li><button type="button" onClick={() => jump('eras')}>Era Baselines &amp; Pace</button></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Company</h4>
            <ul className="footer-links">
              <li><button type="button" onClick={() => jump('about')}>About {APP_CONFIG.brandName}</button></li>
              <li><button type="button" onClick={() => jump('methodology')}>Privacy &amp; Security</button></li>
              <li><button type="button" onClick={() => jump('methodology')}>Terms of Use</button></li>
              <li><span className="footer-static-item">{APP_CONFIG.contactEmail}</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {APP_CONFIG.brandName} Sports Analytics. All rights reserved.</span>
          <span>
            Historical figures are modeled for editorial era-normalized comparison and are not affiliated with the ICC, BCCI, or NBA.
          </span>
        </div>
      </div>
    </footer>
  );
}
