import type { DuelResult } from '@core/types';

interface RadarChartProps {
  duel: DuelResult;
  activeAxisKey: string;
  plainEnglish: boolean;
  onSelectAxis: (key: string) => void;
}

export function RadarChart({ duel, activeAxisKey, plainEnglish, onSelectAxis }: RadarChartProps) {
  const size = 400;
  const cx = 200;
  const cy = 200;
  const maxR = 132;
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
      <svg
        viewBox={`0 0 ${size} ${size}`}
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
              fill="none"
              stroke={pct === 50 ? '#bfb7a8' : '#e2ddd3'}
              strokeWidth={pct === 50 ? 1.4 : 1}
              strokeDasharray={pct === 50 ? '4 4' : undefined}
            />
          );
        })}

        {axes.map((axis, idx) => {
          const end = polar(idx, 100);
          const lbl = polar(idx, 124);
          const anchor = Math.abs(lbl.x - cx) < 12 ? 'middle' : lbl.x > cx ? 'start' : 'end';
          const dy = lbl.y < cy - 22 ? -3 : lbl.y > cy + 22 ? 10 : 4;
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
                stroke={isActive ? '#11141a' : '#e2ddd3'}
                strokeWidth={isActive ? 1.8 : 1}
              />
              <text
                x={lbl.x}
                y={lbl.y + dy}
                textAnchor={anchor}
                fill={isActive ? '#cf461b' : '#11141a'}
                fontFamily="var(--font-mono)"
                fontSize="11"
                fontWeight="700"
              >
                {mainLbl}
              </text>
              <text
                x={lbl.x}
                y={lbl.y + dy + 13}
                textAnchor={anchor}
                fill="#6c7788"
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
          fill="#cf461b"
          fillOpacity="0.18"
          stroke="#cf461b"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <polygon
          points={polyPoints('pctB')}
          fill="#0b7a88"
          fillOpacity="0.18"
          stroke="#0b7a88"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {axes.map((axis, idx) => {
          const pA = polar(idx, axis.pctA);
          const pB = polar(idx, axis.pctB);
          const r = axis.key === activeAxis.key ? 6 : 4.2;
          return (
            <g key={`dots-${axis.key}`}>
              <circle
                cx={pA.x}
                cy={pA.y}
                r={r}
                fill="#cf461b"
                stroke="#ffffff"
                strokeWidth="1.5"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => onSelectAxis(axis.key)}
                onClick={() => onSelectAxis(axis.key)}
              />
              <circle
                cx={pB.x}
                cy={pB.y}
                r={r}
                fill="#0b7a88"
                stroke="#ffffff"
                strokeWidth="1.5"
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
