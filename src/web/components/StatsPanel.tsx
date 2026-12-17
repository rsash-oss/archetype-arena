import { useState } from 'react';
import { Calendar, Check, ExternalLink, Link2, Sparkles } from 'lucide-react';
import type { AxisComparisonRow, DuelResult, LangId } from '@core/types';
import { computeEraTranslation } from '@core/engine/duelEngine';
import { RadarChart } from '@web/components/RadarChart';
import { isSafeExternalUrl } from '@web/utils/security';
import type { LiveFactCard, OnThisDayFact } from '@web/services/factsService';

export type FactSlot = 'A' | 'B' | 'otd';

interface StatsPanelProps {
  duel: DuelResult;
  lang: LangId;
  plainEnglish: boolean;
  activeAxisKey: string;
  onSelectAxis: (key: string) => void;
  factA: LiveFactCard;
  factB: LiveFactCard;
  onThisDay: OnThisDayFact;
  activeFactSlot: FactSlot;
  onSelectFactSlot: (slot: FactSlot) => void;
  showShareButton?: boolean;
  onCopyLink?: () => void;
}

export function StatsPanel({
  duel,
  lang,
  plainEnglish,
  activeAxisKey,
  onSelectAxis,
  factA,
  factB,
  onThisDay,
  activeFactSlot,
  onSelectFactSlot,
  showShareButton = false,
  onCopyLink,
}: StatsPanelProps) {
  const [tableMode, setTableMode] = useState<'raw' | 'percentile' | 'zscore'>('raw');
  const [tmDir, setTmDir] = useState<'a-to-b' | 'b-to-a'>('a-to-b');

  const cfg = duel.sportConfig;
  const sourceSide = tmDir === 'a-to-b' ? duel.sideA : duel.sideB;
  const targetEra = tmDir === 'a-to-b' ? duel.sideB.era : duel.sideA.era;
  const tm = computeEraTranslation(sourceSide, targetEra, lang, duel.tmKeys);

  const fmtCell = (row: AxisComparisonRow, side: 'A' | 'B') => {
    const val = side === 'A' ? row.valA : row.valB;
    const pct = side === 'A' ? row.pctA : row.pctB;
    const z = side === 'A' ? row.zA : row.zB;
    if (tableMode === 'percentile') return `${pct}th`;
    if (tableMode === 'zscore') return `${z >= 0 ? '+' : ''}${z.toFixed(2)}σ`;
    return row.unit === '%' ? `${val}%` : `${val}`;
  };

  const modeLabels = plainEnglish
    ? { raw: cfg.plainUnitLabel, percentile: 'Era Rank', zscore: 'vs Era Avg' }
    : { raw: cfg.rawModeLabel, percentile: 'Percentile', zscore: 'Z-Score' };

  return (
    <section className="surface-card" aria-label="Player comparison radar, stats, trivia, and Era Time-Machine">
      {/* Head-to-Head Hero Scoreboard */}
      <div className="h2h-banner">
        <div className="h2h-player is-a">
          <div className="h2h-crest is-a">{duel.sideA.initials}</div>
          <div className="h2h-meta">
            <div className="h2h-name-row">
              <strong className="h2h-name">{duel.sideA.headliner}</strong>
              <span className="ovr-pill is-a">OVR {duel.sideA.ovr}</span>
            </div>
            <span className="h2h-sub">
              {duel.sideA.countryOrTeam} · {duel.sideA.era} · {duel.sideA.label}
            </span>
          </div>
        </div>

        <div className="h2h-score-center">
          <div className="h2h-score-num">
            <span className="val-a">{duel.score.winsA}</span>
            <span className="h2h-dash">—</span>
            <span className="val-b">{duel.score.winsB}</span>
          </div>
          <span className="h2h-score-caption">6-SKILL RADAR</span>
        </div>

        <div className="h2h-player is-b">
          <div className="h2h-meta is-right">
            <div className="h2h-name-row is-right">
              <span className="ovr-pill is-b">OVR {duel.sideB.ovr}</span>
              <strong className="h2h-name">{duel.sideB.headliner}</strong>
            </div>
            <span className="h2h-sub">
              {duel.sideB.countryOrTeam} · {duel.sideB.era} · {duel.sideB.label}
            </span>
          </div>
          <div className="h2h-crest is-b">{duel.sideB.initials}</div>
        </div>
      </div>

      <div className="card-head-row">
        {duel.comparisonMode ? (
          <div id="mode-badge" className="mode-badge" style={{ marginTop: 0 }}>
            {duel.comparisonMode.badge}
          </div>
        ) : (
          <span className="mode-badge" style={{ marginTop: 0 }}>
            NBA 6-Skill Era-Adjusted Profile
          </span>
        )}
        {showShareButton && onCopyLink && (
          <button type="button" className="btn-secondary" onClick={onCopyLink}>
            <Link2 size={13} />
            Share Link
          </button>
        )}
      </div>

      <RadarChart
        duel={duel}
        activeAxisKey={activeAxisKey}
        plainEnglish={plainEnglish}
        onSelectAxis={onSelectAxis}
      />

      <div className="insight-card">
        <div className="insight-kicker">
          {lang === 'hi' ? 'क्या आप जानते हैं? · Key Insight' : 'Key Analytical Insight'}
        </div>
        <p className="insight-body">{duel.insight}</p>
      </div>

      {/* Player Spotlight & Historical Context */}
      <div className="trivia-panel" aria-label="Player spotlight and historical context">
        <div className="card-head-row">
          <div>
            <div className="tm-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Sparkles size={12} />
              Player Spotlight &amp; On This Day
            </div>
            <h3 className="card-title" style={{ fontSize: '0.94rem' }}>
              Select any highlight to include in the narration script
            </h3>
          </div>
        </div>

        <div className="trivia-grid">
          <div className={`trivia-item ${activeFactSlot === 'A' ? 'is-selected is-a' : ''}`}>
            <div className="trivia-item-head">
              <span className="trivia-tag is-a">
                {duel.sideA.shortName} · {factA.source}
              </span>
              <div className="inline-row" style={{ gap: 6 }}>
                {isSafeExternalUrl(factA.url) && (
                  <a
                    href={factA.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="trivia-link"
                    title="Read reference article"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
                <button
                  type="button"
                  className={`trivia-use-btn ${activeFactSlot === 'A' ? 'is-active' : ''}`}
                  onClick={() => onSelectFactSlot('A')}
                >
                  {activeFactSlot === 'A' ? <><Check size={11} /> Active</> : 'Use in Script'}
                </button>
              </div>
            </div>
            <p className="trivia-text">{factA.text}</p>
          </div>

          <div className={`trivia-item ${activeFactSlot === 'B' ? 'is-selected is-b' : ''}`}>
            <div className="trivia-item-head">
              <span className="trivia-tag is-b">
                {duel.sideB.shortName} · {factB.source}
              </span>
              <div className="inline-row" style={{ gap: 6 }}>
                {isSafeExternalUrl(factB.url) && (
                  <a
                    href={factB.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="trivia-link"
                    title="Read reference article"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
                <button
                  type="button"
                  className={`trivia-use-btn ${activeFactSlot === 'B' ? 'is-active' : ''}`}
                  onClick={() => onSelectFactSlot('B')}
                >
                  {activeFactSlot === 'B' ? <><Check size={11} /> Active</> : 'Use in Script'}
                </button>
              </div>
            </div>
            <p className="trivia-text">{factB.text}</p>
          </div>

          <div className={`trivia-item is-otd ${activeFactSlot === 'otd' ? 'is-selected' : ''}`}>
            <div className="trivia-item-head">
              <span className="trivia-tag is-otd">
                <Calendar size={11} />
                On This Day ({onThisDay.year}) · {onThisDay.source}
              </span>
              <div className="inline-row" style={{ gap: 6 }}>
                {isSafeExternalUrl(onThisDay.url) && (
                  <a
                    href={onThisDay.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="trivia-link"
                    title="Read milestone source"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
                <button
                  type="button"
                  className={`trivia-use-btn ${activeFactSlot === 'otd' ? 'is-active' : ''}`}
                  onClick={() => onSelectFactSlot('otd')}
                >
                  {activeFactSlot === 'otd' ? <><Check size={11} /> Active</> : 'Use in Script'}
                </button>
              </div>
            </div>
            <p className="trivia-text">{onThisDay.text}</p>
          </div>
        </div>
      </div>

      <div>
        <div className="card-head-row" style={{ marginBottom: 10 }}>
          <h3 className="card-title" style={{ fontSize: '0.95rem' }}>
            {plainEnglish
              ? cfg.id === 'cricket'
                ? 'Skill-by-Skill Breakdown (Per 100 Balls)'
                : 'Skill-by-Skill Breakdown (Per 100 Possessions)'
              : `${cfg.label} Statistical Breakdown`}
          </h3>
          <div className="segmented">
            {(['raw', 'percentile', 'zscore'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={`seg-btn ${tableMode === m ? 'is-active' : ''}`}
                onClick={() => setTableMode(m)}
              >
                {modeLabels[m]}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="metric-table">
            <thead>
              <tr>
                <th>Skill</th>
                <th className="num-col">{duel.sideA.shortName} ({duel.sideA.eraShort})</th>
                <th>Era Rank</th>
                <th className="num-col">{duel.sideB.shortName} ({duel.sideB.eraShort})</th>
              </tr>
            </thead>
            <tbody>
              {[...duel.axisComparison, ...duel.extraComparison].map((row) => (
                <tr
                  key={row.key}
                  title={row.plainDesc || row.desc}
                  onClick={() => {
                    if (duel.axisComparison.some((a) => a.key === row.key)) onSelectAxis(row.key);
                  }}
                >
                  <td>
                    <strong>{plainEnglish ? row.plainShort || row.short : row.short}</strong>
                    <span className="metric-sub">{plainEnglish ? row.plainLabel || row.label : row.label}</span>
                  </td>
                  <td className="num-col val-a">{fmtCell(row, 'A')}</td>
                  <td>
                    <div className="dual-bar" title={`Era percentile: ${row.pctA}th vs ${row.pctB}th`}>
                      <div className="bar-track">
                        <div className="bar-fill-a" style={{ width: `${row.pctA}%` }} />
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill-b" style={{ width: `${row.pctB}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="num-col val-b">{fmtCell(row, 'B')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="timemachine-panel" aria-label="Era Time-Machine">
        <div className="card-head-row">
          <div>
            <div className="tm-kicker">Era Time-Machine</div>
            <h3 className="card-title" style={{ fontSize: '0.95rem' }}>
              Cross-decade statistical translation
            </h3>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${tmDir === 'a-to-b' ? 'is-active' : ''}`}
              onClick={() => setTmDir('a-to-b')}
            >
              {duel.sideA.shortName} → {duel.sideB.eraShort}
            </button>
            <button
              type="button"
              className={`seg-btn ${tmDir === 'b-to-a' ? 'is-active' : ''}`}
              onClick={() => setTmDir('b-to-a')}
            >
              {duel.sideB.shortName} → {duel.sideA.eraShort}
            </button>
          </div>
        </div>
        <p className="tm-summary">{tm.summary}</p>
        <div className="tm-grid">
          {tm.displayKeys.map((key) => {
            const meta = cfg.allMetrics[key];
            if (!meta) return null;
            const suf = meta.unit === '%' ? '%' : '';
            const val = tm.projected[key];
            const delta = tm.deltas[key];
            return (
              <div key={key} className="tm-tile">
                <div className="tm-label">{plainEnglish ? meta.plainShort : meta.short}</div>
                <div className="tm-val">{val}{suf}</div>
                <div className="tm-delta">
                  {tm.sameEra ? 'baseline' : `${delta >= 0 ? '+' : ''}${delta}${suf}`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
