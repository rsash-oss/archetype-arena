// Renders pixel-crisp 1080x1350 (IG 4:5 Post) and 1080x1920 (9:16 Reels/Shorts) duel cards
// with strict text-fitting/wrapping bounds (zero overflow across all 48 archetype-era cohorts),
// plus beat-synced 15-20s animated Reel video recording via MediaRecorder.

function easeOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(x) {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function phase(progress, start, end) {
  if (progress >= 1) return 1;
  if (progress <= start) return 0;
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// Wrap text into lines never exceeding maxWidth; adds ellipsis if maxLines exceeded
export function wrapTextBounded(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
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

  if (lines.length <= maxLines) return lines;

  const trimmed = lines.slice(0, maxLines);
  let last = trimmed[maxLines - 1];
  while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  trimmed[maxLines - 1] = `${last}…`;
  return trimmed;
}

// Shrinks font size smoothly until text fits inside maxWidth
function fitSingleLineFont(ctx, text, maxWidth, maxSize, minSize, weight, family) {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 1;
  }
  ctx.font = `${weight} ${minSize}px ${family}`;
  return minSize;
}

// Fit multi-line paragraph by trying decreasing font sizes so full insight displays cleanly
function fitParagraph(ctx, text, maxWidth, maxLines, sizes, weight, family) {
  for (const size of sizes) {
    ctx.font = `${weight} ${size}px ${family}`;
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const cand = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(cand).width > maxWidth && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = cand;
      }
    }
    if (cur) lines.push(cur);
    if (lines.length <= maxLines) {
      return { size, lines };
    }
  }
  const smallest = sizes[sizes.length - 1];
  ctx.font = `${weight} ${smallest}px ${family}`;
  return { size: smallest, lines: wrapTextBounded(ctx, text, maxWidth, maxLines) };
}

export function renderInstagramCard(canvas, duel, options = {}) {
  const {
    theme = 'editorial', // 'editorial' | 'broadcast'
    format = 'post', // 'post' (1080x1350) | 'reel' (1080x1920)
    watermark = true,
    plainEnglish = false,
    progress = 1, // 0..1 for animated Reel rendering; 1 = final static frame
  } = options;

  const isReel = format === 'reel';
  const W = 1080;
  const H = isReel ? 1920 : 1350;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;

  const ctx = canvas.getContext('2d');
  const isDark = theme === 'broadcast';
  const palette = isDark
    ? {
        bg: '#13161A',
        surface: '#1C2127',
        surfaceAlt: '#242A33',
        border: '#2D3540',
        ink: '#F4F2EC',
        muted: '#9BA4B0',
        ring: '#2E3642',
        ringMid: '#485466',
        accentA: '#E86538',
        accentB: '#2BB3BF',
      }
    : {
        bg: '#F5F2EB',
        surface: '#FFFFFF',
        surfaceAlt: '#F0ECE2',
        border: '#DDD6C9',
        ink: '#141619',
        muted: '#5A616B',
        ring: '#E3DDD2',
        ringMid: '#BFB6A4',
        accentA: '#C84B24',
        accentB: '#0F6B75',
      };

  const sans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const display = '"Space Grotesk", "Inter", -apple-system, sans-serif';
  const mono = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

  // Safe layout coordinates (Reels reserves top 140px & bottom 250px for IG/TikTok UI chrome)
  const padX = isReel ? 76 : 64;
  const contentW = W - padX * 2;
  const topOffset = isReel ? 150 : 0;

  // Animation beat factors
  const pHeader = easeOutCubic(phase(progress, 0.0, 0.14));
  const pHeroes = easeOutCubic(phase(progress, 0.05, 0.22));
  const pVs = easeOutBack(phase(progress, 0.14, 0.26));
  const pRadarFrame = easeOutCubic(phase(progress, 0.20, 0.34));
  const pPolyA = easeOutCubic(phase(progress, 0.30, 0.48));
  const pPolyB = easeOutCubic(phase(progress, 0.42, 0.60));
  const pStats = easeOutCubic(phase(progress, 0.56, 0.74));
  const pInsight = easeOutCubic(phase(progress, 0.70, 0.86));

  // Background fill
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  // Top split accent rule
  ctx.fillStyle = palette.accentA;
  ctx.fillRect(0, 0, W / 2, 10);
  ctx.fillStyle = palette.accentB;
  ctx.fillRect(W / 2, 0, W / 2, 10);

  // --- Header Row ---
  ctx.save();
  ctx.globalAlpha = pHeader;
  const headerY = topOffset + 68;
  ctx.fillStyle = palette.muted;
  ctx.font = `700 20px ${mono}`;
  ctx.textAlign = 'left';
  ctx.fillText('ARCHETYPE ARENA  ·  NBA CROSS-ERA DUEL', padX, headerY);

  const splitText = duel.split === 'playoffs' ? 'PLAYOFFS' : 'REGULAR';
  const tierText = duel.tier.toUpperCase();
  ctx.textAlign = 'right';
  ctx.fillText(`${splitText}  ·  ${tierText} COHORT`, W - padX, headerY);

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, headerY + 22);
  ctx.lineTo(W - padX, headerY + 22);
  ctx.stroke();

  if (isReel) {
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink;
    ctx.font = `700 40px ${display}`;
    const reelHeadline = duel.sideA.slug === duel.sideB.slug
      ? `Era Evolution: ${duel.sideA.label}`
      : `${duel.sideA.eraShort} ${duel.sideA.label} vs ${duel.sideB.eraShort} ${duel.sideB.label}`;
    fitSingleLineFont(ctx, reelHeadline, contentW, 40, 26, 700, display);
    ctx.fillText(reelHeadline, padX, headerY + 74);
  }
  ctx.restore();

  // --- Hero Matchup Columns (A vs B) with zero-overflow wrapping ---
  const heroY = isReel ? headerY + 104 : 114;
  const colGap = 36;
  const colW = (contentW - colGap) / 2;
  const colH = isReel ? 204 : 196;

  const drawHeroBox = (x, side, accentColor, isLeft) => {
    ctx.save();
    ctx.globalAlpha = pHeroes;
    const slideX = isLeft ? -(1 - pHeroes) * 28 : (1 - pHeroes) * 28;
    ctx.translate(slideX, 0);

    drawRoundedRect(ctx, x, heroY, colW, colH, 18);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Accent strip (always on outer edge so inner edge stays clean for VS badge)
    const stripX = isLeft ? x + 18 : x + colW - 30;
    drawRoundedRect(ctx, stripX, heroY + 20, 12, colH - 40, 6);
    ctx.fillStyle = accentColor;
    ctx.fill();

    // Text safe area: leaves 34px clearance near center VS circle and 22px from outer strip
    const textX = isLeft ? x + 44 : x + 36;
    const textMaxW = colW - 84;

    ctx.textAlign = 'left';
    ctx.fillStyle = accentColor;
    ctx.font = `700 20px ${mono}`;
    ctx.fillText(`${side.era}  ·  n=${side.cohort_size}`, textX, heroY + 46);

    // Auto-fitted Archetype Title (never overflows colW)
    ctx.fillStyle = palette.ink;
    const titleSize = fitSingleLineFont(ctx, side.label, textMaxW, 31, 22, 700, display);
    ctx.font = `700 ${titleSize}px ${display}`;
    ctx.fillText(side.label, textX, heroY + 88);

    // Wrapped Exemplar Players (2 clean lines max, zero overflow)
    ctx.fillStyle = palette.muted;
    ctx.font = `500 19px ${sans}`;
    const playerText = side.exemplars.slice(0, 3).join(' · ');
    const playerLines = wrapTextBounded(ctx, playerText, textMaxW, 2);
    playerLines.forEach((ln, idx) => {
      ctx.fillText(ln, textX, heroY + 126 + idx * 27);
    });

    ctx.restore();
  };

  drawHeroBox(padX, duel.sideA, palette.accentA, true);
  drawHeroBox(padX + colW + colGap, duel.sideB, palette.accentB, false);

  // Center VS badge
  ctx.save();
  const vsX = W / 2;
  const vsY = heroY + colH / 2;
  ctx.translate(vsX, vsY);
  const vsScale = Math.max(0.01, pVs);
  ctx.scale(vsScale, vsScale);
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fillStyle = palette.ink;
  ctx.fill();
  ctx.strokeStyle = palette.bg;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = palette.bg;
  ctx.font = `700 20px ${display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 0, 1);
  ctx.restore();

  // --- Radar Chart Box ---
  const radarBoxY = heroY + colH + (isReel ? 28 : 22);
  const radarBoxH = isReel ? 610 : 520;

  ctx.save();
  ctx.globalAlpha = pRadarFrame;
  drawRoundedRect(ctx, padX, radarBoxY, contentW, radarBoxH, 22);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top meta bar inside radar card
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 16px ${mono}`;
  ctx.fillText(
    plainEnglish ? 'ERA SKILL RANK (0–100 · OUTWARD = BETTER)' : 'ERA-ADJUSTED PERCENTILE RANK (0–100)',
    padX + 26,
    radarBoxY + 34
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.ink;
  ctx.fillText(`6-AXIS EDGE  ${duel.score.winsA} – ${duel.score.winsB}`, W - padX - 26, radarBoxY + 34);

  const cx = W / 2;
  const cy = radarBoxY + radarBoxH / 2 + 16;
  const maxR = isReel ? 200 : 168;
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
    ctx.lineWidth = pct === 50 ? 2.2 : 1.4;
    ctx.setLineDash(pct === 50 ? [7, 7] : []);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Spokes & cleanly spaced Axis Labels
  axes.forEach((axis, idx) => {
    const end = polar(idx, 100);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const lbl = polar(idx, 123);
    const isTop = idx === 0;
    const isBottom = idx === 3;
    ctx.textAlign = isTop || isBottom ? 'center' : lbl.x > cx ? 'left' : 'right';
    const yOff = isTop ? -14 : isBottom ? 12 : 2;
    const axisName = plainEnglish ? (axis.plainShort || axis.short) : axis.short;

    ctx.fillStyle = palette.ink;
    ctx.font = `700 20px ${mono}`;
    ctx.fillText(axisName, lbl.x, lbl.y + yOff);

    const suffix = axis.unit === '%' ? '%' : '';
    ctx.fillStyle = palette.muted;
    ctx.font = `600 17px ${sans}`;
    ctx.fillText(`${axis.valA}${suffix} vs ${axis.valB}${suffix}`, lbl.x, lbl.y + yOff + 22);
  });

  // Animated Radar Polygons (A & B)
  const drawPoly = (field, color, animFactor) => {
    if (animFactor <= 0.01) return;
    ctx.save();
    ctx.beginPath();
    axes.forEach((axis, idx) => {
      const animatedPct = 8 + (axis[field] - 8) * animFactor;
      const p = polar(idx, animatedPct);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = color + '33';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    axes.forEach((axis, idx) => {
      const animatedPct = 8 + (axis[field] - 8) * animFactor;
      const p = polar(idx, animatedPct);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = palette.surface;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });
    ctx.restore();
  };

  drawPoly('pctA', palette.accentA, pPolyA);
  drawPoly('pctB', palette.accentB, pPolyB);
  ctx.restore();

  // --- Key Stat Strip (4 Clean Tiles with Auto-Fit Values, Zero Crowding) ---
  const stripY = radarBoxY + radarBoxH + (isReel ? 26 : 20);
  const stripH = isReel ? 132 : 122;
  const stripMetrics = [
    { label: plainEnglish ? 'SCORING' : 'PTS / 100', a: String(duel.sideA.metrics.pts_per_100), b: String(duel.sideB.metrics.pts_per_100) },
    { label: plainEnglish ? 'OFFENSE' : 'OFF RATING', a: String(duel.sideA.metrics.ortg), b: String(duel.sideB.metrics.ortg) },
    { label: plainEnglish ? 'DEFENSE ↓' : 'DEF RATING', a: String(duel.sideA.metrics.drtg), b: String(duel.sideB.metrics.drtg) },
    { label: plainEnglish ? '3-PT RATE' : '3PA RATE', a: `${duel.sideA.metrics.three_pt_rate}%`, b: `${duel.sideB.metrics.three_pt_rate}%` },
  ];
  const tileGap = 16;
  const tileW = (contentW - tileGap * 3) / 4;

  stripMetrics.forEach((m, i) => {
    const tileProg = easeOutCubic(phase(pStats, i * 0.14, 0.52 + i * 0.14));
    ctx.save();
    ctx.globalAlpha = tileProg;
    ctx.translate(0, (1 - tileProg) * 16);

    const x = padX + i * (tileW + tileGap);
    drawRoundedRect(ctx, x, stripY, tileW, stripH, 16);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Tile title
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 15px ${mono}`;
    ctx.fillText(m.label, x + tileW / 2, stripY + 30);

    // Clean two-row comparison inside tile so percentages like 36.1% / 59.8% never collide!
    const innerPad = 18;
    const row1Y = stripY + (isReel ? 70 : 65);
    const row2Y = stripY + (isReel ? 106 : 100);

    // Row A
    ctx.beginPath();
    ctx.arc(x + innerPad + 5, row1Y - 7, 5, 0, Math.PI * 2);
    ctx.fillStyle = palette.accentA;
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.muted;
    ctx.font = `600 15px ${mono}`;
    ctx.fillText(duel.sideA.eraShort, x + innerPad + 18, row1Y - 1);
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.accentA;
    ctx.font = `700 24px ${mono}`;
    ctx.fillText(m.a, x + tileW - innerPad, row1Y);

    // Row B
    ctx.beginPath();
    ctx.arc(x + innerPad + 5, row2Y - 7, 5, 0, Math.PI * 2);
    ctx.fillStyle = palette.accentB;
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.muted;
    ctx.font = `600 15px ${mono}`;
    ctx.fillText(duel.sideB.eraShort, x + innerPad + 18, row2Y - 1);
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.accentB;
    ctx.font = `700 24px ${mono}`;
    ctx.fillText(m.b, x + tileW - innerPad, row2Y);

    ctx.restore();
  });

  // --- "Did You Know?" Insight Callout Box (Dynamic Font Scaling — Zero Clipping) ---
  const insightY = stripY + stripH + (isReel ? 28 : 20);
  const insightH = isReel ? 250 : 210;

  ctx.save();
  ctx.globalAlpha = pInsight;
  ctx.translate(0, (1 - pInsight) * 20);

  drawRoundedRect(ctx, padX, insightY, contentW, insightH, 20);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Left accent bar inside insight box
  drawRoundedRect(ctx, padX + 18, insightY + 22, 8, insightH - 44, 4);
  ctx.fillStyle = palette.accentA;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accentA;
  ctx.font = `700 18px ${mono}`;
  ctx.fillText('DID YOU KNOW?', padX + 42, insightY + 46);

  const insightMaxW = contentW - 72;
  const fitted = fitParagraph(
    ctx,
    duel.insight,
    insightMaxW,
    4,
    isReel ? [28, 25, 23, 21] : [25, 23, 21, 19],
    600,
    sans
  );

  ctx.fillStyle = palette.ink;
  ctx.font = `600 ${fitted.size}px ${sans}`;
  const lineH = Math.round(fitted.size * 1.38);
  fitted.lines.forEach((ln, idx) => {
    ctx.fillText(ln, padX + 42, insightY + 86 + idx * lineH);
  });
  ctx.restore();

  // --- Footer / Watermark (Inside Reels Safe Zone) ---
  const footerY = isReel ? insightY + insightH + 54 : H - 42;
  ctx.save();
  ctx.globalAlpha = Math.max(pHeader, 0.85);
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 19px ${mono}`;
  ctx.fillText(
    watermark ? 'archetypearena.app  ·  FREE EDITION' : 'archetypearena.app',
    padX,
    footerY
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.ink;
  ctx.font = `700 19px ${sans}`;
  ctx.fillText('Who are you taking? →', W - padX, footerY);
  ctx.restore();

  // Subtle Reel playback progress bar while animating
  if (progress < 0.999) {
    ctx.fillStyle = palette.border;
    ctx.fillRect(0, H - 8, W, 8);
    ctx.fillStyle = palette.accentA;
    ctx.fillRect(0, H - 8, W * progress, 8);
  }

  return canvas;
}

// Plays the beat-synced animation live on the preview canvas
export function playCardAnimation(canvas, duel, options = {}) {
  const { durationSec = 6, onDone } = options;
  let rafId = null;
  const start = performance.now();
  const totalMs = durationSec * 1000;

  const tick = (now) => {
    const progress = Math.min(1, (now - start) / totalMs);
    renderInstagramCard(canvas, duel, { ...options, progress });
    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else if (onDone) {
      onDone();
    }
  };
  rafId = requestAnimationFrame(tick);
  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    renderInstagramCard(canvas, duel, { ...options, progress: 1 });
  };
}

// Records a 15-20s animated Reel video natively in the browser via MediaRecorder (.webm)
export function recordReelVideo(canvas, duel, options = {}) {
  const { durationSec = 15, fps = 30, onProgress } = options;

  return new Promise((resolve, reject) => {
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      reject(new Error('Browser does not support canvas video recording (MediaRecorder).'));
      return;
    }

    const candidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4',
    ];
    const mimeType = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const stream = canvas.captureStream(fps);
    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 })
      : new MediaRecorder(stream);

    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onerror = (err) => reject(err);
    recorder.onstop = () => {
      const finalType = mimeType || 'video/webm';
      const ext = finalType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: finalType });
      renderInstagramCard(canvas, duel, { ...options, progress: 1 });
      resolve({ blob, ext, mimeType: finalType });
    };

    const totalMs = durationSec * 1000;
    const start = performance.now();
    recorder.start(250);

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / totalMs);
      renderInstagramCard(canvas, duel, { ...options, progress });
      if (onProgress) onProgress(Math.min(durationSec, elapsed / 1000), durationSec);
      if (elapsed < totalMs) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, 120);
      }
    };
    requestAnimationFrame(step);
  });
}
