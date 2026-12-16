import { useState } from 'react';
import { Link2 } from 'lucide-react';
import type { AxisComparisonRow, DuelResult, LangId } from '@core/types';
import { computeEraTranslation } from '@core/engine/duelEngine';
import { RadarChart } from '@web/components/RadarChart';

interface StatsPanelProps {
  duel: DuelResult;
  lang: LangId;
  plainEnglish: boolean;
  activeAxisKey: string;
  onSelectAxis: (key: string) => void;
  showShareButton?: boolean;
  onCopyLink?: () => void;
}

export function StatsPanel({
  duel,
  lang,
  plainEnglish,
  activeAxisKey,
  onSelectAxis,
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
    <section className="surface-card" aria-label="Player comparison radar, stats, and Era Time-Machine">
      <div className="card-head-row">
        <h2 className="card-title">
          {plainEnglish
            ? `${duel.sideA.headliner} vs. ${duel.sideB.headliner}`
            : `${cfg.label} Era-Adjusted Profile`}
        </h2>
        <div className="inline-row">
          <span className="card-score">
            {duel.sideA.shortName} {duel.score.winsA} – {duel.score.winsB} {duel.sideB.shortName}
          </span>
          {showShareButton && onCopyLink && (
            <button type="button" className="btn-secondary" onClick={onCopyLink}>
              <Link2 size={13} />
              Share Link
            </button>
          )}
        </div>
      </div>

      {duel.comparisonMode && (
        <div id="mode-badge" className="mode-badge">
          {duel.comparisonMode.badge}
        </div>
      )}

      <RadarChart
        duel={duel}
        activeAxisKey={activeAxisKey}
        plainEnglish={plainEnglish}
        onSelectAxis={onSelectAxis}
      />

      <div className="insight-card">
        <div className="insight-kicker">
          {lang === 'hi' ? 'क्या आप जानते हैं? (Did You Know?)' : 'Did You Know?'}
        </div>
        <p className="insight-body">{duel.insight}</p>
      </div>

      <div>
        <div className="card-head-row" style={{ marginBottom: 10 }}>
          <h3 className="card-title" style={{ fontSize: '0.95rem' }}>
            {plainEnglish
              ? cfg.id === 'cricket'
                ? 'Skill-by-Skill Breakdown (Normalized Per 100 Balls)'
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
              What if they played in the other decade?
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
