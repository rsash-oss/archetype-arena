import type { DuelResult } from '@core/types';

interface RadarChartProps {
  duel: DuelResult;
  activeAxisKey: string;
  plainEnglish: boolean;
  onSelectAxis: (key: string) => void;
}

export function RadarChart({ duel, activeAxisKey, plainEnglish, onSelectAxis }: RadarChartProps) {
  const width = 560;
  const height = 430;
  const cx = width / 2;
  const cy = height / 2 + 2;
  const maxR = 112;
  const axes = duel.axisComparison;
  const count = axes.length;

  const polar = (idx: number, pct: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const r = (Math.max(8, pct) / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const polyPoints = (field: 'pctA' | 'pctB') =>
    axes
      .map((a, idx) => {
        const p = polar(idx, a[field]);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  const activeAxis = axes.find((x) => x.key === activeAxisKey) || axes[0];

  return (
    <div className="radar-stage">
      <div className="radar-legend" aria-hidden="true">
        <span className="radar-legend-pill is-a">
          <span className="side-dot is-a" />
          {duel.sideA.headliner} ({duel.sideA.eraShort})
        </span>
        <span className="radar-legend-pill is-b">
          <span className="side-dot is-b" />
          {duel.sideB.headliner} ({duel.sideB.eraShort})
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="radar-svg"
        role="img"
        aria-label={`${duel.sideA.headliner} vs ${duel.sideB.headliner} 6-skill comparison radar`}
      >
        {[25, 50, 75, 100].map((pct) => {
          const pts = axes
            .map((_, idx) => {
              const p = polar(idx, pct);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={pct}
              points={pts}
              fill={pct === 100 ? 'var(--radar-fill-outer)' : 'none'}
              stroke={pct === 50 ? 'var(--radar-ring-mid)' : 'var(--radar-ring)'}
              strokeWidth={pct === 50 ? 1.4 : 1}
              strokeDasharray={pct === 50 ? '4 4' : undefined}
            />
          );
        })}

        {axes.map((axis, idx) => {
          const end = polar(idx, 100);
          const lbl = polar(idx, 126);
          const isTop = idx === 0;
          const isBottom = idx === 3;
          const anchor = isTop || isBottom ? 'middle' : lbl.x > cx ? 'start' : 'end';
          const xPad = isTop || isBottom ? 0 : lbl.x > cx ? 6 : -6;
          const dy = isTop ? -14 : isBottom ? 14 : -1;
          const isActive = axis.key === activeAxis.key;
          const mainLbl = plainEnglish ? axis.plainShort || axis.short : axis.short;
          const subLbl = plainEnglish ? axis.plainLabel || axis.label : axis.label;

          return (
            <g
              key={axis.key}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => onSelectAxis(axis.key)}
              onClick={() => onSelectAxis(axis.key)}
            >
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke={isActive ? 'var(--ink-primary)' : 'var(--radar-ring)'}
                strokeWidth={isActive ? 1.7 : 1}
              />
              <text
                x={lbl.x + xPad}
                y={lbl.y + dy}
                textAnchor={anchor}
                fill={isActive ? 'var(--accent-a)' : 'var(--ink-primary)'}
                fontFamily="var(--font-mono)"
                fontSize="11.5"
                fontWeight="700"
              >
                {mainLbl}
              </text>
              <text
                x={lbl.x + xPad}
                y={lbl.y + dy + 14}
                textAnchor={anchor}
                fill="var(--ink-muted)"
                fontFamily="var(--font-sans)"
                fontSize="10"
              >
                {subLbl}
              </text>
            </g>
          );
        })}

        <polygon
          points={polyPoints('pctA')}
          fill="var(--accent-a)"
          fillOpacity="0.16"
          stroke="var(--accent-a)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <polygon
          points={polyPoints('pctB')}
          fill="var(--accent-b)"
          fillOpacity="0.16"
          stroke="var(--accent-b)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {axes.map((axis, idx) => {
          const pA = polar(idx, axis.pctA);
          const pB = polar(idx, axis.pctB);
          const r = axis.key === activeAxis.key ? 6 : 4.3;
          return (
            <g key={`dots-${axis.key}`}>
              <circle
                cx={pA.x}
                cy={pA.y}
                r={r}
                fill="var(--accent-a)"
                stroke="var(--bg-surface)"
                strokeWidth="1.6"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => onSelectAxis(axis.key)}
                onClick={() => onSelectAxis(axis.key)}
              />
              <circle
                cx={pB.x}
                cy={pB.y}
                r={r}
                fill="var(--accent-b)"
                stroke="var(--bg-surface)"
                strokeWidth="1.6"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => onSelectAxis(axis.key)}
                onClick={() => onSelectAxis(axis.key)}
              />
            </g>
          );
        })}
      </svg>

      <div className="axis-inspector" aria-live="polite">
        <span className="inspector-title">
          {plainEnglish ? `${activeAxis.plainShort} — ${activeAxis.plainDesc}` : `${activeAxis.label} (${activeAxis.short})`}
        </span>
        <span className="inspector-vals">
          <span className="val-a">
            {duel.sideA.shortName}: {activeAxis.valA}{activeAxis.unit === '%' ? '%' : ''} ({activeAxis.pctA}th)
          </span>
          <span className="val-b">
            {duel.sideB.shortName}: {activeAxis.valB}{activeAxis.unit === '%' ? '%' : ''} ({activeAxis.pctB}th)
          </span>
        </span>
      </div>
    </div>
  );
}
