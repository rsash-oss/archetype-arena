import { APP_CONFIG } from '@config/appConfig';

export function MethodologyPage() {
  return (
    <section className="page-section" aria-label="Methodology, Privacy, and Terms">
      <div className="page-header-block">
        <span className="page-kicker">Methodology &amp; Governance</span>
        <h1 className="page-h1">How Cross-Era Normalization Works</h1>
        <p className="page-lead">
          Transparent statistical math, role-adaptive comparison rules, and privacy-first architecture powering{' '}
          {APP_CONFIG.brandName}.
        </p>
      </div>

      <div className="editorial-two-col">
        <article className="editorial-card">
          <h2>1. Era Baseline Z-Scores &amp; Percentiles</h2>
          <p>
            Rather than comparing raw 1970s strike rates or 1980s three-point volume directly against the 2020s, every
            metric is standardized against the player’s own decade mean and league standard deviation:
          </p>
          <div className="formula-box">
            <code>z = (Player Metric − Era Baseline) / League StdDev</code>
          </div>
          <p>
            Lower-is-better stats such as Cricket Economy Rate, Bowling Strike Rate, and NBA Defensive Rating are sign-inverted
            so higher percentiles always extend outward on the 6-skill radar chart.
          </p>
        </article>

        <article className="editorial-card">
          <h2>2. Role-Adaptive Cricket Matchups</h2>
          <p>
            Cricket comparisons automatically select the fairest 6-skill lens based on both players’ primary roles:
          </p>
          <ul className="clean-list">
            <li><strong>Batting Duel</strong>: Batter/Keeper/All-Rounder vs. Batter (6 pure batting skills)</li>
            <li><strong>Bowling Duel</strong>: Bowler/All-Rounder vs. Bowler (6 pure bowling skills)</li>
            <li><strong>Keeper Duel</strong>: Wicketkeeper vs. Wicketkeeper (3 batting + 3 glovework skills)</li>
            <li><strong>All-Round Duel</strong>: All-Rounder vs. All-Rounder (3 batting + 3 bowling skills)</li>
            <li><strong>Bat vs. Ball Clash</strong>: Batter vs. Bowler (6 phase &amp; match-impact indices)</li>
          </ul>
        </article>
      </div>

      <div className="editorial-two-col">
        <article className="editorial-card">
          <h2>Privacy &amp; Client-Side Security</h2>
          <p>
            {APP_CONFIG.brandName} is designed to minimize data collection. Comparisons, era projections, and local
            neural voices execute directly inside your browser without transmitting personal data to third-party tracking
            brokers.
          </p>
          <ul className="clean-list">
            <li><strong>Strict Content Security Policy (CSP)</strong> restricts network connections to approved APIs only.</li>
            <li><strong>Session-Scoped API Keys</strong>: Optional cloud voice keys stay only in browser session memory and clear when you close the tab.</li>
            <li><strong>Safe Media Uploads</strong>: Uploaded audio files are verified for audio MIME type and capped at 25 MB.</li>
          </ul>
        </article>

        <article className="editorial-card">
          <h2>Terms of Use (Placeholder)</h2>
          <p>
            All historical metrics, era projections, and generated media assets on {APP_CONFIG.brandName} are provided
            for informational and editorial entertainment purposes. Live biographical snippets and “On This Day” entries
            are sourced from open Wikimedia REST endpoints under Creative Commons attribution.
          </p>
          <p>
            {APP_CONFIG.brandName} is an independent product and is not endorsed by or affiliated with the International
            Cricket Council (ICC), Board of Control for Cricket in India (BCCI), or the National Basketball Association
            (NBA).
          </p>
        </article>
      </div>
    </section>
  );
}
