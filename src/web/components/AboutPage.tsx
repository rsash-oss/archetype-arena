import { APP_CONFIG } from '@config/appConfig';
import { AVAILABLE_SPORTS } from '@core/sports/registry';
import heroBannerUrl from '@web/assets/hero-stadium.jpg?inline';

interface AboutPageProps {
  onLaunchArena: () => void;
}

export function AboutPage({ onLaunchArena }: AboutPageProps) {
  const totalPlayers = AVAILABLE_SPORTS.reduce((acc, s) => acc + s.players.length, 0);

  return (
    <section className="page-section" aria-label="About ApexStat">
      <div className="about-hero">
        <img
          src={heroBannerUrl}
          alt="Modern sports stadium architecture at twilight"
          className="about-hero-img"
        />
        <div className="about-hero-overlay">
          <span className="about-hero-kicker">About {APP_CONFIG.brandName}</span>
          <h1 className="about-hero-title">Settling cross-era sports debates with calm, transparent data.</h1>
          <p className="about-hero-copy">
            {APP_CONFIG.brandName} is an independent sports intelligence platform built on the {APP_CONFIG.engineName}{' '}
            normalization engine — comparing athletes fairly across six decades of evolving rules, pace, and strategy.
          </p>
        </div>
      </div>

      <div className="about-metrics-strip">
        <div className="about-metric">
          <span className="about-metric-val">{totalPlayers}+</span>
          <span className="about-metric-lbl">Modeled Athletes</span>
        </div>
        <div className="about-metric">
          <span className="about-metric-val">6 Decades</span>
          <span className="about-metric-lbl">1970s through 2020s</span>
        </div>
        <div className="about-metric">
          <span className="about-metric-val">24 Roles</span>
          <span className="about-metric-lbl">Universal Archetypes</span>
        </div>
        <div className="about-metric">
          <span className="about-metric-val">EN &amp; हिन्दी</span>
          <span className="about-metric-lbl">Bilingual Narrative Engine</span>
        </div>
      </div>

      <div className="editorial-two-col">
        <article className="editorial-card">
          <h2>Why We Built {APP_CONFIG.brandName}</h2>
          <p>
            Comparing a 1970s fast bowler on uncovered pitches against a modern death-overs specialist — or a 1980s
            post-up forward against a 2020s floor-spacing stretch five — fails when you only stare at raw box scores.
          </p>
          <p>
            Every era had different scoring environments, ball rules, shot clocks, and tactical norms. Our platform
            translates every athlete relative to their own decade’s league baseline so fans, writers, and analysts can
            evaluate true dominance side by side.
          </p>
          <button type="button" className="btn-primary" style={{ maxWidth: 230, marginTop: 8 }} onClick={onLaunchArena}>
            Open Comparison Arena
          </button>
        </article>

        <article className="editorial-card">
          <h2>Editorial Standards &amp; Independence</h2>
          <p>
            This is placeholder editorial copy ready for your final company narrative. {APP_CONFIG.brandName} operates
            independently with no affiliation to the ICC, BCCI, NBA, or any sportsbook.
          </p>
          <p>
            Our architecture separates core statistical computation from the web interface so the exact same engine can
            power desktop web, mobile apps, and live broadcast research desks as new leagues and historical seasons are
            added.
          </p>
        </article>
      </div>

      <div className="editorial-card">
        <h2>Team &amp; Advisory (Placeholder)</h2>
        <div className="team-grid">
          <div className="team-member">
            <div className="team-avatar">AR</div>
            <div>
              <strong>Aarav Rao</strong>
              <span className="team-role">Founder &amp; Lead Data Architect</span>
              <p className="team-bio">Focuses on cross-era statistical modeling, cricket white-ball metrics, and product systems.</p>
            </div>
          </div>
          <div className="team-member">
            <div className="team-avatar">MC</div>
            <div>
              <strong>Maya Chen</strong>
              <span className="team-role">Head of Basketball Analytics</span>
              <p className="team-bio">Specializes in pace-adjusted possession baselines, defensive synergy, and historical NBA charting.</p>
            </div>
          </div>
          <div className="team-member">
            <div className="team-avatar">DP</div>
            <div>
              <strong>Dev Patel</strong>
              <span className="team-role">Editorial &amp; Media Systems</span>
              <p className="team-bio">Leads bilingual storytelling templates, motion graphics readability, and creator workflows.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="editorial-card contact-strip">
        <div>
          <h3>Press, Partnerships &amp; Data Inquiries</h3>
          <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
            Reach our editorial and engineering desk at <strong>{APP_CONFIG.contactEmail}</strong> · {APP_CONFIG.companyLocation}.
          </p>
        </div>
      </div>
    </section>
  );
}
