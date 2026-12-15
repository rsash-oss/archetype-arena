// Renders pixel-crisp 1080x1920 (9:16 Reels/Shorts) & 1080x1350 (4:5 IG Post) duel cards
// with zero-overflow text bounds, high-energy Gen-Z Reel motion choreography (card slam,
// VS shockwave, odometer stat counters, kinetic captions), and MP4-first muxed audio export.

import { scheduleReelAudioBed } from '../engine/speechEngine.js';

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

// Split script into punchy 4-5 word kinetic caption chunks for burned-in Reel subtitles
function getActiveCaptionChunk(scriptText, progress) {
  const words = String(scriptText || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return null;

  const chunks = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 5 || (cur.length >= 3 && /[.?!—]$/.test(w))) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);

  // Map progress (0.03..0.96) smoothly across chunks & active word index
  const norm = Math.max(0, Math.min(0.999, (progress - 0.02) / 0.94));
  const totalWords = words.length;
  const globalWordIdx = Math.min(totalWords - 1, Math.floor(norm * totalWords));

  let offset = 0;
  for (const chunk of chunks) {
    if (globalWordIdx < offset + chunk.length) {
      return {
        words: chunk,
        activeIdx: globalWordIdx - offset,
      };
    }
    offset += chunk.length;
  }
  const last = chunks[chunks.length - 1];
  return { words: last, activeIdx: last.length - 1 };
}

function formatOdometerVal(rawStr, factor) {
  if (factor >= 0.995) return rawStr;
  const hasPct = rawStr.endsWith('%');
  const num = parseFloat(rawStr);
  if (Number.isNaN(num)) return rawStr;
  const hasDecimal = rawStr.includes('.');
  const cur = num * factor;
  const formatted = hasDecimal ? cur.toFixed(1) : String(Math.round(cur));
  return hasPct ? `${formatted}%` : formatted;
}

// Detect best browser-supported video codec — strongly prefers native H.264/AAC MP4!
export function getBestVideoFormat() {
  if (typeof MediaRecorder === 'undefined') {
    return { supported: false, mimeType: '', ext: 'mp4', label: 'Unsupported' };
  }
  const candidates = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4', label: 'MP4 (H.264 + AAC)' },
    { mime: 'video/mp4;codecs=avc1,mp4a', ext: 'mp4', label: 'MP4 (H.264 + AAC)' },
    { mime: 'video/mp4', ext: 'mp4', label: 'MP4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm', label: 'WebM (VP9 + Opus)' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm', label: 'WebM (VP8 + Opus)' },
    { mime: 'video/webm', ext: 'webm', label: 'WebM' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mime)) {
      return { supported: true, mimeType: c.mime, ext: c.ext, label: c.label };
    }
  }
  return { supported: true, mimeType: '', ext: 'webm', label: 'WebM' };
}

export function renderInstagramCard(canvas, duel, options = {}) {
  const {
    theme = 'editorial', // 'editorial' | 'broadcast'
    format = 'reel', // 'reel' (1080x1920) | 'post' (1080x1350)
    watermark = true,
    plainEnglish = true,
    progress = 1, // 0..1 for animated Reel rendering; 1 = final static frame
    scriptText = '',
    burnCaptions = true,
  } = options;

  const isReel = format === 'reel';
  const isAnimating = progress < 0.999;
  const W = 1080;
  const H = isReel ? 1920 : 1350;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;

  const ctx = canvas.getContext('2d');
  const isDark = theme === 'broadcast';
  const palette = isDark
    ? {
        bg: '#111418',
        surface: '#1A1F26',
        border: '#2D3642',
        ink: '#F6F4EE',
        muted: '#9CA6B2',
        ring: '#2D3644',
        ringMid: '#4A576B',
        accentA: '#F26430',
        accentB: '#1CC5D1',
        captionBg: 'rgba(12, 15, 19, 0.90)',
      }
    : {
        bg: '#F5F2EB',
        surface: '#FFFFFF',
        border: '#DDD6C9',
        ink: '#141619',
        muted: '#5A616B',
        ring: '#E3DDD2',
        ringMid: '#BFB6A4',
        accentA: '#C84B24',
        accentB: '#0F6B75',
        captionBg: 'rgba(20, 22, 25, 0.92)',
      };

  const sans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const display = '"Space Grotesk", "Inter", -apple-system, sans-serif';
  const mono = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

  // Safe layout coordinates (Reels reserves top 140px & bottom 250px for IG/TikTok UI chrome)
  const padX = isReel ? 74 : 64;
  const contentW = W - padX * 2;
  const topOffset = isReel ? 136 : 0;

  // High-energy 4-beat Reel choreography
  const pHeader = easeOutCubic(phase(progress, 0.0, 0.10));
  const pSlamA = easeOutBack(phase(progress, 0.03, 0.16));
  const pSlamB = easeOutBack(phase(progress, 0.06, 0.19));
  const pVsImpact = phase(progress, 0.12, 0.24);
  const pVsScale = easeOutBack(phase(progress, 0.12, 0.21));
  const pRadarZoom = easeOutCubic(phase(progress, 0.19, 0.32));
  const pPolyA = easeOutCubic(phase(progress, 0.28, 0.45));
  const pPolyB = easeOutCubic(phase(progress, 0.39, 0.56));
  const pStats = phase(progress, 0.54, 0.72);
  const pInsight = easeOutBack(phase(progress, 0.68, 0.80));
  const pInsightReveal = phase(progress, 0.73, 0.92);

  // Background fill
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle dynamic diagonal slash wipe during opening clash (kinetic Gen-Z energy)
  if (isAnimating && progress < 0.26) {
    const wipe = easeOutCubic(phase(progress, 0.0, 0.24));
    ctx.save();
    ctx.globalAlpha = (1 - wipe) * 0.12;
    ctx.fillStyle = palette.accentA;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * (0.65 - wipe * 0.4), 0);
    ctx.lineTo(W * (0.25 - wipe * 0.4), H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = palette.accentB;
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W * (0.55 + wipe * 0.4), 0);
    ctx.lineTo(W * (0.85 + wipe * 0.4), H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Top split accent bar (or 4-segment Reels Story progress bar while animating!)
  if (isAnimating) {
    const segCount = 4;
    const segGap = 10;
    const segW = (contentW - segGap * (segCount - 1)) / segCount;
    const segY = isReel ? 84 : 18;
    for (let s = 0; s < segCount; s++) {
      const sx = padX + s * (segW + segGap);
      const segFill = Math.max(0, Math.min(1, progress * segCount - s));
      drawRoundedRect(ctx, sx, segY, segW, 7, 3.5);
      ctx.fillStyle = palette.border;
      ctx.fill();
      if (segFill > 0) {
        drawRoundedRect(ctx, sx, segY, Math.max(7, segW * segFill), 7, 3.5);
        ctx.fillStyle = s % 2 === 0 ? palette.accentA : palette.accentB;
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = palette.accentA;
    ctx.fillRect(0, 0, W / 2, 10);
    ctx.fillStyle = palette.accentB;
    ctx.fillRect(W / 2, 0, W / 2, 10);
  }

  // --- Header Row ---
  ctx.save();
  ctx.globalAlpha = pHeader;
  const headerY = topOffset + 58;
  ctx.fillStyle = palette.muted;
  ctx.font = `700 20px ${mono}`;
  ctx.textAlign = 'left';
  ctx.fillText('ARCHETYPE ARENA  ·  NBA CROSS-ERA DUEL', padX, headerY);

  const splitText = duel.split === 'playoffs' ? 'PLAYOFFS' : 'REGULAR';
  const tierText = duel.tier.toUpperCase();
  ctx.textAlign = 'right';
  ctx.fillText(`${splitText}  ·  ${tierText} COHORT`, W - padX, headerY);

  // Kinetic animated divider sweep
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, headerY + 20);
  ctx.lineTo(padX + contentW * pHeader, headerY + 20);
  ctx.stroke();

  if (isReel) {
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink;
    const reelHeadline = duel.sideA.slug === duel.sideB.slug
      ? `Era Evolution: ${duel.sideA.label}`
      : `${duel.sideA.eraShort} ${duel.sideA.label} vs ${duel.sideB.eraShort} ${duel.sideB.label}`;
    fitSingleLineFont(ctx, reelHeadline, contentW, 40, 26, 700, display);
    ctx.fillText(reelHeadline, padX, headerY + 72);
  }
  ctx.restore();

  // --- Hero Matchup Columns (Spring Slam In + Zero Overflow) ---
  const heroY = isReel ? headerY + 98 : 112;
  const colGap = 36;
  const colW = (contentW - colGap) / 2;
  const colH = isReel ? 200 : 196;

  const drawHeroBox = (x, side, accentColor, isLeft, slamVal) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, slamVal * 1.4);
    const offset = (1 - slamVal) * (isLeft ? -140 : 140);
    ctx.translate(offset, 0);

    drawRoundedRect(ctx, x, heroY, colW, colH, 18);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    const stripX = isLeft ? x + 18 : x + colW - 30;
    drawRoundedRect(ctx, stripX, heroY + 20, 12, colH - 40, 6);
    ctx.fillStyle = accentColor;
    ctx.fill();

    const textX = isLeft ? x + 44 : x + 36;
    const textMaxW = colW - 84;

    ctx.textAlign = 'left';
    ctx.fillStyle = accentColor;
    ctx.font = `700 20px ${mono}`;
    ctx.fillText(
      plainEnglish ? `${side.era} · ${side.cohort_size} players` : `${side.era}  ·  n=${side.cohort_size}`,
      textX,
      heroY + 46
    );

    ctx.fillStyle = palette.ink;
    const titleSize = fitSingleLineFont(ctx, side.label, textMaxW, 31, 22, 700, display);
    ctx.font = `700 ${titleSize}px ${display}`;
    ctx.fillText(side.label, textX, heroY + 88);

    ctx.fillStyle = palette.muted;
    ctx.font = `500 19px ${sans}`;
    const playerText = side.exemplars.slice(0, 3).join(' · ');
    const playerLines = wrapTextBounded(ctx, playerText, textMaxW, 2);
    playerLines.forEach((ln, idx) => {
      ctx.fillText(ln, textX, heroY + 126 + idx * 27);
    });

    ctx.restore();
  };

  drawHeroBox(padX, duel.sideA, palette.accentA, true, pSlamA);
  drawHeroBox(padX + colW + colGap, duel.sideB, palette.accentB, false, pSlamB);

  // Center VS Badge + Shockwave Impact Ring
  const vsX = W / 2;
  const vsY = heroY + colH / 2;
  if (isAnimating && pVsImpact > 0 && pVsImpact < 1) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(vsX, vsY, 28 + pVsImpact * 88, 0, Math.PI * 2);
    ctx.strokeStyle = palette.accentA;
    ctx.globalAlpha = (1 - pVsImpact) * 0.65;
    ctx.lineWidth = 6 * (1 - pVsImpact);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(vsX, vsY);
  const vsS = Math.max(0.01, pVsScale);
  ctx.scale(vsS, vsS);
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2);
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

  // --- Radar Chart Box (Zoom-In + Kinetic Dual Sweep + Ticking Score) ---
  const radarBoxY = heroY + colH + (isReel ? 24 : 22);
  const radarBoxH = isReel ? 580 : 520;

  ctx.save();
  ctx.globalAlpha = pRadarZoom;
  drawRoundedRect(ctx, padX, radarBoxY, contentW, radarBoxH, 22);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 16px ${mono}`;
  ctx.fillText(
    plainEnglish ? '6-SKILL ERA RANK (OUTWARD = STRONGER)' : 'ERA-ADJUSTED PERCENTILE RANK (0–100)',
    padX + 26,
    radarBoxY + 34
  );

  // Live ticking score badge during polygon sweep
  const shownWinsA = isAnimating ? Math.round(duel.score.winsA * pPolyA) : duel.score.winsA;
  const shownWinsB = isAnimating ? Math.round(duel.score.winsB * pPolyB) : duel.score.winsB;
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.ink;
  ctx.font = `700 17px ${mono}`;
  ctx.fillText(`6-SKILL SCORE  ${shownWinsA} – ${shownWinsB}`, W - padX - 26, radarBoxY + 34);

  const cx = W / 2;
  const cy = radarBoxY + radarBoxH / 2 + 16;
  const maxR = (isReel ? 188 : 168) * (0.86 + 0.14 * pRadarZoom);
  const axes = duel.axisComparison;
  const count = axes.length;

  const polar = (idx, pct) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const r = (Math.max(8, pct) / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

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
    ctx.fillStyle = color + '36';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    axes.forEach((axis, idx) => {
      const animatedPct = 8 + (axis[field] - 8) * animFactor;
      const p = polar(idx, animatedPct);
      // Subtle animated pulse ring on vertices during sweep
      if (isAnimating && animFactor < 0.98) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
        ctx.fillStyle = color + '33';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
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

  // --- Key Stat Strip (Spring Pop + Rolling Odometer Counters) ---
  const stripY = radarBoxY + radarBoxH + (isReel ? 22 : 20);
  const stripH = isReel ? 128 : 122;
  const stripMetrics = [
    { label: plainEnglish ? 'SCORING' : 'PTS / 100', a: String(duel.sideA.metrics.pts_per_100), b: String(duel.sideB.metrics.pts_per_100) },
    { label: plainEnglish ? 'OFFENSE' : 'OFF RATING', a: String(duel.sideA.metrics.ortg), b: String(duel.sideB.metrics.ortg) },
    { label: plainEnglish ? 'DEFENSE ↓' : 'DEF RATING', a: String(duel.sideA.metrics.drtg), b: String(duel.sideB.metrics.drtg) },
    { label: plainEnglish ? '3-PT RATE' : '3PA RATE', a: `${duel.sideA.metrics.three_pt_rate}%`, b: `${duel.sideB.metrics.three_pt_rate}%` },
  ];
  const tileGap = 16;
  const tileW = (contentW - tileGap * 3) / 4;

  stripMetrics.forEach((m, i) => {
    const rawTileP = phase(pStats, i * 0.14, 0.56 + i * 0.14);
    const tilePop = easeOutBack(rawTileP);
    const numRoll = easeOutCubic(rawTileP);
    ctx.save();
    ctx.globalAlpha = Math.min(1, rawTileP * 2);
    ctx.translate(0, (1 - tilePop) * 28);

    const x = padX + i * (tileW + tileGap);
    drawRoundedRect(ctx, x, stripY, tileW, stripH, 16);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 15px ${mono}`;
    ctx.fillText(m.label, x + tileW / 2, stripY + 29);

    const innerPad = 18;
    const row1Y = stripY + (isReel ? 68 : 65);
    const row2Y = stripY + (isReel ? 104 : 100);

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
    ctx.fillText(formatOdometerVal(m.a, numRoll), x + tileW - innerPad, row1Y);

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
    ctx.fillText(formatOdometerVal(m.b, numRoll), x + tileW - innerPad, row2Y);

    ctx.restore();
  });

  // --- "Did You Know?" Insight Drop (Spring Punch-In + Kinetic Highlight Reveal) ---
  const insightY = stripY + stripH + (isReel ? 24 : 20);
  const insightH = isReel ? 236 : 210;

  ctx.save();
  ctx.globalAlpha = Math.min(1, pInsight * 1.4);
  ctx.translate(0, (1 - pInsight) * 44);

  drawRoundedRect(ctx, padX, insightY, contentW, insightH, 20);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = isAnimating && pInsightReveal > 0 ? palette.accentA : palette.border;
  ctx.lineWidth = isAnimating && pInsightReveal > 0 ? 3 : 2;
  ctx.stroke();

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
    isReel ? [27, 24, 22, 20] : [25, 23, 21, 19],
    600,
    sans
  );

  ctx.font = `600 ${fitted.size}px ${sans}`;
  const lineH = Math.round(fitted.size * 1.38);

  // Kinetic progressive highlight during animation; full ink on static PNG
  const totalInsightWords = fitted.lines.join(' ').split(/\s+/).filter(Boolean).length;
  const revealedWords = isAnimating
    ? Math.max(1, Math.ceil(totalInsightWords * easeOutCubic(pInsightReveal)))
    : totalInsightWords;

  let seenWords = 0;
  fitted.lines.forEach((ln, idx) => {
    const wordsInLine = ln.split(' ');
    let xCursor = padX + 42;
    const yPos = insightY + 86 + idx * lineH;
    wordsInLine.forEach((w) => {
      const shown = seenWords < revealedWords;
      ctx.fillStyle = shown ? palette.ink : palette.muted + '44';
      ctx.fillText(w, xCursor, yPos);
      xCursor += ctx.measureText(`${w} `).width;
      seenWords++;
    });
  });
  ctx.restore();

  // --- Burned-in TikTok/Reels Kinetic Captions (During Reel Playback / Export) ---
  if (isReel && isAnimating && burnCaptions && scriptText) {
    const activeChunk = getActiveCaptionChunk(scriptText, progress);
    if (activeChunk) {
      const capY = insightY + insightH + 92;
      ctx.save();
      ctx.font = `800 32px ${display}`;
      const fullStr = activeChunk.words.join(' ');
      const pillW = Math.min(contentW, ctx.measureText(fullStr).width + 58);
      const pillH = 66;
      const pillX = (W - pillW) / 2;

      drawRoundedRect(ctx, pillX, capY - 42, pillW, pillH, 16);
      ctx.fillStyle = palette.captionBg;
      ctx.fill();

      // Center words with pop highlight on active spoken word
      let totalW = ctx.measureText(fullStr).width;
      let cxWord = (W - totalW) / 2;
      ctx.textAlign = 'left';
      activeChunk.words.forEach((word, wIdx) => {
        const isCurrent = wIdx === activeChunk.activeIdx;
        ctx.fillStyle = isCurrent ? '#FFD166' : '#FFFFFF';
        ctx.fillText(word, cxWord, capY);
        cxWord += ctx.measureText(`${word} `).width;
      });
      ctx.restore();
    }
  }

  // --- Footer / Debate CTA (Inside Reels Safe Zone) ---
  const footerY = isReel ? insightY + insightH + 178 : H - 42;
  ctx.save();
  ctx.globalAlpha = Math.max(pHeader, 0.9);
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 19px ${mono}`;
  ctx.fillText(
    watermark ? 'archetypearena.app  ·  FREE EDITION' : 'archetypearena.app',
    padX,
    footerY
  );

  // Subtle CTA pulse near the end of the Reel
  const ctaPulse = isAnimating && progress > 0.85 ? 1 + Math.sin((progress - 0.85) * 42) * 0.05 : 1;
  ctx.translate(W - padX, footerY);
  ctx.scale(ctaPulse, ctaPulse);
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.accentA;
  ctx.font = `700 20px ${display}`;
  ctx.fillText(isReel ? 'DROP YOUR PICK BELOW ↓' : 'Who are you taking? →', 0, 0);
  ctx.restore();

  return canvas;
}

export function playCardAnimation(canvas, duel, options = {}) {
  const { durationSec = 8, onDone } = options;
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

// Records an animated Reel video in MP4 (H.264 + AAC) when supported, else WebM,
// muxing attached voiceover AudioBuffer AND/OR procedural Reel SFX Beat!
export async function recordReelVideo(canvas, duel, options = {}) {
  const {
    durationSec = 15,
    fps = 30,
    audioBlob = null,
    includeSfx = true,
    onProgress,
  } = options;

  const formatInfo = getBestVideoFormat();
  if (!formatInfo.supported || !canvas.captureStream) {
    throw new Error('This browser does not support native video recording (MediaRecorder).');
  }

  let audioCtx = null;
  let voiceBuffer = null;
  let finalDurationSec = durationSec;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (AudioCtx && (audioBlob || includeSfx)) {
    audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => {});
    }
    if (audioBlob) {
      const arrayBuf = await audioBlob.arrayBuffer();
      voiceBuffer = await audioCtx.decodeAudioData(arrayBuf.slice(0));
      // Match video length cleanly to voiceover duration + 0.8s outro hold
      finalDurationSec = Math.max(8, Math.ceil((voiceBuffer.duration + 0.8) * 10) / 10);
    }
  }

  return new Promise((resolve, reject) => {
    const canvasStream = canvas.captureStream(fps);
    const tracks = [...canvasStream.getVideoTracks()];

    let audioDest = null;
    if (audioCtx) {
      audioDest = audioCtx.createMediaStreamDestination();
      if (voiceBuffer) {
        const src = audioCtx.createBufferSource();
        src.buffer = voiceBuffer;
        src.connect(audioDest);
        // Also monitor softly? No — keep recording quiet or connect only to destination so no echo
        src.start(audioCtx.currentTime + 0.05);
      }
      if (includeSfx) {
        scheduleReelAudioBed(audioCtx, audioDest, finalDurationSec, Boolean(voiceBuffer));
      }
      tracks.push(...audioDest.stream.getAudioTracks());
    }

    const mixedStream = new MediaStream(tracks);
    const recOpts = formatInfo.mimeType
      ? { mimeType: formatInfo.mimeType, videoBitsPerSecond: 5_000_000, audioBitsPerSecond: 128_000 }
      : { videoBitsPerSecond: 5_000_000 };

    let recorder;
    try {
      recorder = new MediaRecorder(mixedStream, recOpts);
    } catch {
      recorder = new MediaRecorder(mixedStream);
    }

    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onerror = (err) => {
      if (audioCtx) audioCtx.close().catch(() => {});
      reject(err);
    };
    recorder.onstop = () => {
      if (audioCtx) audioCtx.close().catch(() => {});
      const actualMime = recorder.mimeType || formatInfo.mimeType || 'video/mp4';
      const ext = actualMime.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: actualMime });
      renderInstagramCard(canvas, duel, { ...options, progress: 1 });
      resolve({
        blob,
        ext,
        mimeType: actualMime,
        durationSec: finalDurationSec,
        hasVoiceover: Boolean(voiceBuffer),
        hasSfx: Boolean(includeSfx && audioCtx),
      });
    };

    const totalMs = finalDurationSec * 1000;
    const start = performance.now();
    recorder.start(250);

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / totalMs);
      renderInstagramCard(canvas, duel, { ...options, progress });
      if (onProgress) onProgress(Math.min(finalDurationSec, elapsed / 1000), finalDurationSec);
      if (elapsed < totalMs) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, 150);
      }
    };
    requestAnimationFrame(step);
  });
}
