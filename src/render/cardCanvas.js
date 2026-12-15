// Renders a pixel-crisp 1080x1350 Instagram portrait duel card directly onto an HTML5 Canvas
// Supports both Editorial Paper and Broadcast Charcoal themes, plus Free watermark toggle.

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderInstagramCard(canvas, duel, options = {}) {
  const {
    theme = 'editorial', // 'editorial' | 'broadcast'
    watermark = true,
  } = options;

  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const isDark = theme === 'broadcast';
  const palette = isDark
    ? {
        bg: '#13161A',
        surface: '#1C2127',
        border: '#2C333D',
        ink: '#F4F2EC',
        muted: '#9AA3AF',
        ring: '#2C343F',
        ringMid: '#434E5E',
        accentA: '#E86538',
        accentB: '#2BB3BF',
        badgeBg: '#252B33',
      }
    : {
        bg: '#F5F2EB',
        surface: '#FFFFFF',
        border: '#DDD6C9',
        ink: '#141619',
        muted: '#5A616B',
        ring: '#E3DDD2',
        ringMid: '#C3BBA9',
        accentA: '#C84B24',
        accentB: '#0F6B75',
        badgeBg: '#ECE7DC',
      };

  const sans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const display = '"Space Grotesk", "Inter", -apple-system, sans-serif';
  const mono = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

  // Background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top rule
  ctx.fillStyle = palette.accentA;
  ctx.fillRect(0, 0, W / 2, 10);
  ctx.fillStyle = palette.accentB;
  ctx.fillRect(W / 2, 0, W / 2, 10);

  // Header metadata row
  const padX = 72;
  ctx.fillStyle = palette.muted;
  ctx.font = `700 22px ${mono}`;
  ctx.textAlign = 'left';
  ctx.fillText('ARCHETYPE ARENA  ·  NBA CROSS-ERA DUEL', padX, 78);

  const splitText = duel.split === 'playoffs' ? 'PLAYOFFS' : 'REGULAR SEASON';
  const tierText = duel.tier.toUpperCase();
  ctx.textAlign = 'right';
  ctx.fillText(`${splitText}  ·  ${tierText} COHORT`, W - padX, 78);

  // Divider
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 104);
  ctx.lineTo(W - padX, 104);
  ctx.stroke();

  // Matchup Hero Columns (A vs B)
  const cardTop = 132;
  const colW = (W - padX * 2 - 28) / 2;
  const colH = 178;

  // Card A
  drawRoundedRect(ctx, padX, cardTop, colW, colH, 18);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Side A color strip
  drawRoundedRect(ctx, padX + 24, cardTop + 24, 14, colH - 48, 7);
  ctx.fillStyle = palette.accentA;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accentA;
  ctx.font = `700 22px ${mono}`;
  ctx.fillText(`${duel.sideA.era}  ·  n=${duel.sideA.cohort_size}`, padX + 54, cardTop + 52);

  ctx.fillStyle = palette.ink;
  ctx.font = `700 34px ${display}`;
  ctx.fillText(duel.sideA.label, padX + 54, cardTop + 98);

  ctx.fillStyle = palette.muted;
  ctx.font = `500 21px ${sans}`;
  ctx.fillText(duel.sideA.exemplars.slice(0, 3).join(', '), padX + 54, cardTop + 136);

  // Card B
  const colBX = padX + colW + 28;
  drawRoundedRect(ctx, colBX, cardTop, colW, colH, 18);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, colBX + 24, cardTop + 24, 14, colH - 48, 7);
  ctx.fillStyle = palette.accentB;
  ctx.fill();

  ctx.fillStyle = palette.accentB;
  ctx.font = `700 22px ${mono}`;
  ctx.fillText(`${duel.sideB.era}  ·  n=${duel.sideB.cohort_size}`, colBX + 54, cardTop + 52);

  ctx.fillStyle = palette.ink;
  ctx.font = `700 34px ${display}`;
  ctx.fillText(duel.sideB.label, colBX + 54, cardTop + 98);

  ctx.fillStyle = palette.muted;
  ctx.font = `500 21px ${sans}`;
  ctx.fillText(duel.sideB.exemplars.slice(0, 3).join(', '), colBX + 54, cardTop + 136);

  // Center VS badge
  const vsX = W / 2;
  const vsY = cardTop + colH / 2;
  ctx.beginPath();
  ctx.arc(vsX, vsY, 30, 0, Math.PI * 2);
  ctx.fillStyle = palette.ink;
  ctx.fill();
  ctx.fillStyle = palette.bg;
  ctx.font = `700 22px ${display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', vsX, vsY + 1);
  ctx.textBaseline = 'alphabetic';

  // Radar Chart Container
  const radarBoxY = 338;
  const radarBoxH = 524;
  drawRoundedRect(ctx, padX, radarBoxY, W - padX * 2, radarBoxH, 22);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  const cx = W / 2;
  const cy = radarBoxY + radarBoxH / 2 + 8;
  const maxR = 186;
  const axes = duel.axisComparison;
  const count = axes.length;

  const polar = (idx, pct) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const r = (Math.max(8, pct) / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  // Concentric rings
  for (const pct of [25, 50, 75, 100]) {
    ctx.beginPath();
    axes.forEach((_, idx) => {
      const p = polar(idx, pct);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.strokeStyle = pct === 50 ? palette.ringMid : palette.ring;
    ctx.lineWidth = pct === 50 ? 2.5 : 1.5;
    if (pct === 50) ctx.setLineDash([7, 7]);
    else ctx.setLineDash([]);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Spokes & Axis Labels
  axes.forEach((axis, idx) => {
    const end = polar(idx, 100);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const lbl = polar(idx, 124);
    ctx.textAlign = Math.abs(lbl.x - cx) < 20 ? 'center' : lbl.x > cx ? 'left' : 'right';
    const yOff = lbl.y < cy - 30 ? -8 : lbl.y > cy + 30 ? 18 : 6;
    ctx.fillStyle = palette.ink;
    ctx.font = `700 22px ${mono}`;
    ctx.fillText(axis.short, lbl.x, lbl.y + yOff);

    ctx.fillStyle = palette.muted;
    ctx.font = `500 18px ${sans}`;
    ctx.fillText(`${axis.valA} vs ${axis.valB}`, lbl.x, lbl.y + yOff + 24);
  });

  // Draw Polygons (A & B)
  const drawPoly = (key, color) => {
    ctx.beginPath();
    axes.forEach((axis, idx) => {
      const p = polar(idx, axis[key]);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = color + '33';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    axes.forEach((axis, idx) => {
      const p = polar(idx, axis[key]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = palette.surface;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  };

  drawPoly('pctA', palette.accentA);
  drawPoly('pctB', palette.accentB);

  // Subtle percentile scale note inside radar box
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 17px ${mono}`;
  ctx.fillText('ERA-ADJUSTED PERCENTILE RANK (0-100)', padX + 28, radarBoxY + 38);

  ctx.textAlign = 'right';
  ctx.fillText(`CATEGORY SCORE  ${duel.score.winsA} - ${duel.score.winsB}`, W - padX - 28, radarBoxY + 38);

  // Key Stat Strip (ORtg, DRtg, Net Rating)
  const stripY = 890;
  const stripH = 114;
  const stripMetrics = [
    { label: 'PTS / 100', a: duel.sideA.metrics.pts_per_100, b: duel.sideB.metrics.pts_per_100 },
    { label: 'OFF RATING', a: duel.sideA.metrics.ortg, b: duel.sideB.metrics.ortg },
    { label: 'DEF RATING', a: duel.sideA.metrics.drtg, b: duel.sideB.metrics.drtg },
    { label: '3PA RATE', a: `${duel.sideA.metrics.three_pt_rate}%`, b: `${duel.sideB.metrics.three_pt_rate}%` },
  ];
  const tileGap = 18;
  const tileW = (W - padX * 2 - tileGap * 3) / 4;

  stripMetrics.forEach((m, i) => {
    const x = padX + i * (tileW + tileGap);
    drawRoundedRect(ctx, x, stripY, tileW, stripH, 16);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 16px ${mono}`;
    ctx.fillText(m.label, x + tileW / 2, stripY + 34);

    ctx.font = `700 28px ${mono}`;
    ctx.fillStyle = palette.accentA;
    ctx.textAlign = 'right';
    ctx.fillText(String(m.a), x + tileW / 2 - 12, stripY + 84);

    ctx.fillStyle = palette.muted;
    ctx.font = `500 20px ${sans}`;
    ctx.textAlign = 'center';
    ctx.fillText('/', x + tileW / 2, stripY + 82);

    ctx.font = `700 28px ${mono}`;
    ctx.fillStyle = palette.accentB;
    ctx.textAlign = 'left';
    ctx.fillText(String(m.b), x + tileW / 2 + 12, stripY + 84);
  });

  // "Did You Know?" Insight Callout Box
  const insightY = 1032;
  const insightH = 196;
  drawRoundedRect(ctx, padX, insightY, W - padX * 2, insightH, 20);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accentA;
  ctx.font = `700 19px ${mono}`;
  ctx.fillText('DID YOU KNOW?', padX + 32, insightY + 46);

  ctx.fillStyle = palette.ink;
  ctx.font = `600 27px ${sans}`;
  const lines = wrapText(ctx, duel.insight, W - padX * 2 - 64);
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, padX + 32, insightY + 92 + idx * 38);
  });

  // Footer / Watermark
  const footerY = 1286;
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 20px ${mono}`;
  ctx.fillText(
    watermark ? 'archetypearena.app  ·  FREE EDITION' : 'archetypearena.app',
    padX,
    footerY
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.ink;
  ctx.font = `700 20px ${sans}`;
  ctx.fillText('Build your own duel →', W - padX, footerY);

  return canvas;
}
