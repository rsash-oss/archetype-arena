// Interactive 6-axis dual radar chart renderer (pure SVG, zero dependencies)

export function renderRadarSvg(duel, options = {}) {
  const {
    size = 380,
    colorA = '#C84B24',
    colorB = '#0F6B75',
    activeAxisKey = null,
    plainEnglish = false,
  } = options;

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.34;
  const axes = duel.axisComparison;
  const count = axes.length;
  const rings = [25, 50, 75, 100];

  const polar = (idx, pct) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const r = (Math.max(8, pct) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  const ringPolygons = rings
    .map((pct) => {
      const pts = axes
        .map((_, idx) => {
          const p = polar(idx, pct);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');
      const dash = pct === 50 ? 'stroke-dasharray="4 4"' : '';
      return `<polygon points="${pts}" class="radar-ring ${pct === 50 ? 'radar-ring-mid' : ''}" ${dash} />`;
    })
    .join('');

  const ringLabels = [50, 100]
    .map((pct) => {
      const y = cy - (pct / 100) * maxR - 4;
      return `<text x="${cx + 4}" y="${y.toFixed(1)}" class="radar-ring-label">${pct}th</text>`;
    })
    .join('');

  const spokes = axes
    .map((axis, idx) => {
      const end = polar(idx, 100);
      const labelPos = polar(idx, 122);
      const anchor =
        Math.abs(labelPos.x - cx) < 12
          ? 'middle'
          : labelPos.x > cx
            ? 'start'
            : 'end';
      const dy = labelPos.y < cy - 20 ? -2 : labelPos.y > cy + 20 ? 10 : 4;
      const isActive = activeAxisKey === axis.key;
      const primaryLbl = plainEnglish ? (axis.plainShort || axis.short) : axis.short;
      const subLbl = plainEnglish ? (axis.plainLabel || axis.label) : axis.label;

      return `
        <line x1="${cx}" y1="${cy}" x2="${end.x.toFixed(1)}" y2="${end.y.toFixed(1)}" class="radar-spoke ${isActive ? 'is-active' : ''}" />
        <g class="radar-axis-trigger ${isActive ? 'is-active' : ''}" data-axis="${axis.key}" role="button" tabindex="0" aria-label="Inspect ${subLbl}">
          <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + dy).toFixed(1)}" text-anchor="${anchor}" class="radar-axis-label">${primaryLbl}</text>
          <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + dy + 13).toFixed(1)}" text-anchor="${anchor}" class="radar-axis-sub">${subLbl}</text>
        </g>
      `;
    })
    .join('');

  const ptsA = axes
    .map((axis, idx) => {
      const p = polar(idx, axis.pctA);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const ptsB = axes
    .map((axis, idx) => {
      const p = polar(idx, axis.pctB);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const dotsA = axes
    .map((axis, idx) => {
      const p = polar(idx, axis.pctA);
      const r = activeAxisKey === axis.key ? 6 : 4.2;
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${colorA}" class="radar-dot" data-axis="${axis.key}" />`;
    })
    .join('');

  const dotsB = axes
    .map((axis, idx) => {
      const p = polar(idx, axis.pctB);
      const r = activeAxisKey === axis.key ? 6 : 4.2;
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${colorB}" class="radar-dot" data-axis="${axis.key}" />`;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${size} ${size}" class="radar-svg" role="img" aria-label="Dual radar chart comparing ${duel.sideA.era} ${duel.sideA.label} and ${duel.sideB.era} ${duel.sideB.label}">
      ${ringPolygons}
      ${ringLabels}
      ${spokes}
      <polygon points="${ptsA}" fill="${colorA}" fill-opacity="0.18" stroke="${colorA}" stroke-width="2.5" stroke-linejoin="round" class="radar-poly" />
      <polygon points="${ptsB}" fill="${colorB}" fill-opacity="0.18" stroke="${colorB}" stroke-width="2.5" stroke-linejoin="round" class="radar-poly" />
      ${dotsA}
      ${dotsB}
    </svg>
  `;
}
