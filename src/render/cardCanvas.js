// Renders modern 2026 sports-broadcast 1080x1920 (9:16 Reels/Shorts) & 1080x1350 (4:5 Post) cards
// Player-first hero cards (headliner star + jersey crest + 2K-style OVR + archetype pill),
// visual comparison bar stat modules, high-energy Gen-Z motion choreography, kinetic captions,
// and native MP4 (H.264 + AAC) muxed audio export.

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

  const norm = Math.max(0, Math.min(0.999, (progress - 0.02) / 0.94));
  const totalWords = words.length;
  const globalWordIdx = Math.min(totalWords - 1, Math.floor(norm * totalWords));

  let offset = 0;
  for (const chunk of chunks) {
    if (globalWordIdx < offset + chunk.length) {
      return { words: chunk, activeIdx: globalWordIdx - offset };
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
  const decMatch = rawStr.match(/\.(\d+)/);
  const decimals = decMatch ? decMatch[1].length : 0;
  const cur = num * factor;
  const formatted = decimals > 0 ? cur.toFixed(decimals) : String(Math.round(cur));
  return hasPct ? `${formatted}%` : formatted;
}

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
    theme = 'broadcast', // DEFAULT: modern 'broadcast' (Courtside Dark) | 'editorial' (Studio Light)
    format = 'reel', // DEFAULT: 'reel' (1080x1920) | 'post' (1080x1350)
    watermark = true,
    plainEnglish = true,
    progress = 1,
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
        bg: '#0B0E14',
        surface: '#141923',
        surfaceElevated: '#1B2230',
        border: '#273142',
        ink: '#F8FAFC',
        muted: '#94A3B8',
        ring: '#242F40',
        ringMid: '#3E4F69',
        accentA: '#FF5E2B',
        accentB: '#00D1DF',
        pillBg: '#1F2736',
        barTrack: '#222B3B',
        captionBg: 'rgba(8, 11, 16, 0.92)',
      }
    : {
        bg: '#F4F1EA',
        surface: '#FFFFFF',
        surfaceElevated: '#FAF8F4',
        border: '#DCD5C7',
        ink: '#12151A',
        muted: '#586270',
        ring: '#E3DDD2',
        ringMid: '#BFB6A4',
        accentA: '#D14B1F',
        accentB: '#0D7885',
        pillBg: '#EFEAE0',
        barTrack: '#EAE4D8',
        captionBg: 'rgba(18, 21, 26, 0.94)',
      };

  const sans = '"Inter", "Noto Sans Devanagari", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const display = '"Space Grotesk", "Noto Sans Devanagari", "Inter", -apple-system, sans-serif';
  const mono = '"JetBrains Mono", "Noto Sans Devanagari", ui-monospace, SFMono-Regular, monospace';
  const isHindi = duel.lang === 'hi';

  const padX = isReel ? 68 : 60;
  const contentW = W - padX * 2;
  const topOffset = isReel ? 128 : 0;

  // High-energy 4-beat choreography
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

  // --- Modern Courtside Studio Background with Subtle Rim Lighting ---
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  if (isDark) {
    const glowA = ctx.createRadialGradient(padX + 120, topOffset + 220, 10, padX + 120, topOffset + 220, 560);
    glowA.addColorStop(0, 'rgba(255, 94, 43, 0.18)');
    glowA.addColorStop(1, 'rgba(255, 94, 43, 0)');
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, W, H);

    const glowB = ctx.createRadialGradient(W - padX - 120, topOffset + 240, 10, W - padX - 120, topOffset + 240, 560);
    glowB.addColorStop(0, 'rgba(0, 209, 223, 0.16)');
    glowB.addColorStop(1, 'rgba(0, 209, 223, 0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, W, H);
  }

  // Opening diagonal flash slash while animating
  if (isAnimating && progress < 0.25) {
    const wipe = easeOutCubic(phase(progress, 0.0, 0.23));
    ctx.save();
    ctx.globalAlpha = (1 - wipe) * 0.16;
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

  // Top Story Progress Bar (animated) or Dual Color Rule (static)
  if (isAnimating) {
    const segCount = 4;
    const segGap = 10;
    const segW = (contentW - segGap * (segCount - 1)) / segCount;
    const segY = isReel ? 78 : 16;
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
    ctx.fillRect(0, 0, W / 2, 8);
    ctx.fillStyle = palette.accentB;
    ctx.fillRect(W / 2, 0, W / 2, 8);
  }

  // --- Broadcast Top Masthead ---
  ctx.save();
  ctx.globalAlpha = pHeader;
  const headerY = topOffset + 46;
  ctx.fillStyle = palette.muted;
  ctx.font = `700 18px ${mono}`;
  ctx.textAlign = 'left';
  const mastheadText = duel.comparisonMode?.cardTag
    ? `ARCHETYPE ARENA  ·  ${duel.comparisonMode.cardTag}`
    : (duel.sportConfig?.masthead || 'ARCHETYPE ARENA  ·  ERA DUEL');
  ctx.fillText(mastheadText, padX, headerY);

  const splitTag = duel.sportConfig?.splitShort?.[duel.split]
    || (duel.split === 'playoffs' ? 'PLAYOFFS' : 'REGULAR SEASON');
  ctx.textAlign = 'right';
  ctx.fillText(`${splitTag}  ·  ${duel.tier.toUpperCase()}`, W - padX, headerY);

  if (isReel) {
    // Punchy Sports Headline: "MJ vs WEMBY"
    const heroHeadline = `${duel.sideA.shortName.toUpperCase()}  vs  ${duel.sideB.shortName.toUpperCase()}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink;
    const hlSize = fitSingleLineFont(ctx, heroHeadline, contentW, 54, 34, 700, display);
    ctx.font = `700 ${hlSize}px ${display}`;
    ctx.fillText(heroHeadline, padX, headerY + 60);
  }
  ctx.restore();

  // --- Player-Centric Broadcast Hero Cards (Monogram Crest + OVR + Headliner Star + Archetype Pill) ---
  const heroY = isReel ? headerY + 86 : 74;
  const colGap = 32;
  const colW = (contentW - colGap) / 2;
  const colH = isReel ? 236 : 218;

  const drawPlayerHeroCard = (x, side, accentColor, isLeft, slamVal) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, slamVal * 1.4);
    ctx.translate((1 - slamVal) * (isLeft ? -140 : 140), 0);

    // Card shell
    drawRoundedRect(ctx, x, heroY, colW, colH, 22);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle top accent band inside card
    ctx.save();
    drawRoundedRect(ctx, x, heroY, colW, colH, 22);
    ctx.clip();
    ctx.fillStyle = accentColor;
    ctx.fillRect(x, heroY, colW, 6);

    // Giant faint era watermark in bottom-right corner of card
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)';
    ctx.font = `700 112px ${display}`;
    ctx.textAlign = 'right';
    ctx.fillText(side.eraShort, x + colW - 10, heroY + colH + 14);
    ctx.restore();

    // Inner safe padding (leaves clearance near VS circle)
    const padL = isLeft ? 22 : 34;
    const padR = isLeft ? 34 : 22;
    const innerX = x + padL;
    const innerW = colW - padL - padR;

    // Top row inside card: Jersey Crest Monogram + 2K-style OVR pill
    const crestSize = 54;
    drawRoundedRect(ctx, innerX, heroY + 22, crestSize, crestSize, 14);
    ctx.fillStyle = accentColor;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${side.initials.length > 2 ? 19 : 24}px ${display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(side.initials, innerX + crestSize / 2, heroY + 22 + crestSize / 2 + 1);
    ctx.textBaseline = 'alphabetic';

    // OVR Badge
    const ovrW = 104;
    const ovrH = 38;
    const ovrX = x + colW - padR - ovrW;
    drawRoundedRect(ctx, ovrX, heroY + 28, ovrW, ovrH, 10);
    ctx.fillStyle = palette.pillBg;
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 15px ${mono}`;
    ctx.fillText('OVR', ovrX + 12, heroY + 52);
    ctx.textAlign = 'right';
    ctx.fillStyle = accentColor;
    ctx.font = `700 24px ${mono}`;
    ctx.fillText(String(side.ovr), ovrX + ovrW - 12, heroY + 54);

    // HEADLINER PLAYER NAME (Auto-fitted uppercase, zero overflow)
    const starUpper = side.headliner.toUpperCase();
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink;
    const nameSize = fitSingleLineFont(ctx, starUpper, innerW, 29, 19, 700, display);
    ctx.font = `700 ${nameSize}px ${display}`;
    ctx.fillText(starUpper, innerX, heroY + 118);

    // Era + Archetype Pill
    const archTag = `${side.era} · ${side.label.toUpperCase()}`;
    const tagSize = fitSingleLineFont(ctx, archTag, innerW - 18, 15, 12, 700, mono);
    ctx.font = `700 ${tagSize}px ${mono}`;
    const pillW = Math.min(innerW, ctx.measureText(archTag).width + 22);
    drawRoundedRect(ctx, innerX, heroY + 132, pillW, 30, 8);
    ctx.fillStyle = accentColor + '24';
    ctx.fill();
    ctx.fillStyle = accentColor;
    ctx.fillText(archTag, innerX + 11, heroY + 152);

    // Compact Peer Cohort Line (strictly bounded to 1-2 clean lines)
    ctx.fillStyle = palette.muted;
    ctx.font = `500 16px ${sans}`;
    const peers = side.exemplars.filter((p) => p !== side.headliner).slice(0, 2);
    const peerLine = peers.length
      ? `Style peers: ${peers.join(', ')} (${side.cohort_size})`
      : `${side.cohort_size} ${side.era} players averaged`;
    const wrappedPeers = wrapTextBounded(ctx, peerLine, innerW, 2);
    wrappedPeers.forEach((ln, idx) => {
      ctx.fillText(ln, innerX, heroY + 188 + idx * 22);
    });

    ctx.restore();
  };

  drawPlayerHeroCard(padX, duel.sideA, palette.accentA, true, pSlamA);
  drawPlayerHeroCard(padX + colW + colGap, duel.sideB, palette.accentB, false, pSlamB);

  // Center VS Medallion + Shockwave Ring
  const vsX = W / 2;
  const vsY = heroY + colH / 2;
  if (isAnimating && pVsImpact > 0 && pVsImpact < 1) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(vsX, vsY, 30 + pVsImpact * 94, 0, Math.PI * 2);
    ctx.strokeStyle = palette.accentA;
    ctx.globalAlpha = (1 - pVsImpact) * 0.7;
    ctx.lineWidth = 7 * (1 - pVsImpact);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(vsX, vsY);
  const sv = Math.max(0.01, pVsScale);
  ctx.scale(sv, sv);
  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  ctx.fillStyle = palette.ink;
  ctx.fill();
  ctx.strokeStyle = palette.bg;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = palette.bg;
  ctx.font = `700 22px ${display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 0, 1);
  ctx.restore();

  // --- Modern Broadcast Radar Arena ---
  const radarBoxY = heroY + colH + (isReel ? 22 : 18);
  const radarBoxH = isReel ? 560 : 492;

  ctx.save();
  ctx.globalAlpha = pRadarZoom;
  drawRoundedRect(ctx, padX, radarBoxY, contentW, radarBoxH, 24);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Broadcast Scoreboard Header Pill inside Radar Card
  const shownWinsA = isAnimating ? Math.round(duel.score.winsA * pPolyA) : duel.score.winsA;
  const shownWinsB = isAnimating ? Math.round(duel.score.winsB * pPolyB) : duel.score.winsB;
  const sbW = 360;
  const sbH = 40;
  const sbX = (W - sbW) / 2;
  const sbY = radarBoxY + 18;
  drawRoundedRect(ctx, sbX, sbY, sbW, sbH, 999);
  ctx.fillStyle = palette.pillBg;
  ctx.fill();

  ctx.font = `700 17px ${mono}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.accentA;
  ctx.fillText(`${duel.sideA.shortName.toUpperCase()}  ${shownWinsA}`, W / 2 - 14, sbY + 26);
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.muted;
  ctx.fillText('—', W / 2, sbY + 25);
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accentB;
  ctx.fillText(`${shownWinsB}  ${duel.sideB.shortName.toUpperCase()}`, W / 2 + 14, sbY + 26);

  const cx = W / 2;
  const cy = radarBoxY + radarBoxH / 2 + 24;
  const maxR = (isReel ? 178 : 154) * (0.86 + 0.14 * pRadarZoom);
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
    if (pct === 100 && isDark) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.fill();
    }
    ctx.strokeStyle = pct === 50 ? palette.ringMid : palette.ring;
    ctx.lineWidth = pct === 50 ? 2 : 1.4;
    ctx.setLineDash(pct === 50 ? [6, 6] : []);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Spokes & Winner-Highlighted Axis Labels
  axes.forEach((axis, idx) => {
    const end = polar(idx, 100);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const lbl = polar(idx, 124);
    const isTop = idx === 0;
    const isBottom = idx === 3;
    ctx.textAlign = isTop || isBottom ? 'center' : lbl.x > cx ? 'left' : 'right';
    const yOff = isTop ? -14 : isBottom ? 12 : 2;
    const axisName = (plainEnglish ? (axis.plainShort || axis.short) : axis.short).toUpperCase();

    ctx.fillStyle = axis.winner === 'A' ? palette.accentA : axis.winner === 'B' ? palette.accentB : palette.ink;
    ctx.font = `700 19px ${mono}`;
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
    ctx.fillStyle = color + '38';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.6;
    ctx.lineJoin = 'round';
    ctx.stroke();

    axes.forEach((axis, idx) => {
      const animatedPct = 8 + (axis[field] - 8) * animFactor;
      const p = polar(idx, animatedPct);
      if (isAnimating && animFactor < 0.98) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
        ctx.fillStyle = color + '33';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = palette.surface;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
    ctx.restore();
  };

  drawPoly('pctA', palette.accentA, pPolyA);
  drawPoly('pctB', palette.accentB, pPolyB);
  ctx.restore();

  // --- Visual Comparison Bar Stat Modules (4 Tiles with Odometer Roll + Bars) ---
  const stripY = radarBoxY + radarBoxH + (isReel ? 20 : 18);
  const stripH = isReel ? 156 : 138;
  const tileDefs = duel.cardTileKeys || duel.sportConfig?.cardTileKeys || [
    { key: 'pts_per_100', label: 'PTS / 100', plain: 'SCORING', suffix: '' },
    { key: 'ortg', label: 'OFF RATING', plain: 'OFFENSE', suffix: '' },
    { key: 'drtg', label: 'DEF RATING', plain: 'DEFENSE ↓', suffix: '' },
    { key: 'three_pt_rate', label: '3PA RATE', plain: '3-PT RANGE', suffix: '%' },
  ];
  const stripMetrics = tileDefs.map((t) => ({
    label: plainEnglish ? t.plain : t.label,
    a: `${duel.sideA.metrics[t.key]}${t.suffix || ''}`,
    b: `${duel.sideB.metrics[t.key]}${t.suffix || ''}`,
    pctA: duel.sideA.radarPercentiles[t.key] ?? 50,
    pctB: duel.sideB.radarPercentiles[t.key] ?? 50,
  }));
  const tileGap = 14;
  const tileW = (contentW - tileGap * 3) / 4;

  stripMetrics.forEach((m, i) => {
    const rawTileP = phase(pStats, i * 0.14, 0.56 + i * 0.14);
    const tilePop = easeOutBack(rawTileP);
    const numRoll = easeOutCubic(rawTileP);
    ctx.save();
    ctx.globalAlpha = Math.min(1, rawTileP * 2);
    ctx.translate(0, (1 - tilePop) * 26);

    const x = padX + i * (tileW + tileGap);
    drawRoundedRect(ctx, x, stripY, tileW, stripH, 18);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 14px ${mono}`;
    ctx.fillText(m.label, x + tileW / 2, stripY + 28);

    const ip = 16;
    const barW = tileW - ip * 2;
    const row1Y = stripY + (isReel ? 64 : 58);
    const row2Y = stripY + (isReel ? 114 : 102);

    // Side A value + mini visual bar
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 14px ${mono}`;
    ctx.fillText(duel.sideA.initials, x + ip, row1Y);
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.accentA;
    ctx.font = `700 22px ${mono}`;
    ctx.fillText(formatOdometerVal(m.a, numRoll), x + tileW - ip, row1Y);

    drawRoundedRect(ctx, x + ip, row1Y + 8, barW, 8, 4);
    ctx.fillStyle = palette.barTrack;
    ctx.fill();
    drawRoundedRect(ctx, x + ip, row1Y + 8, Math.max(8, barW * (m.pctA / 100) * numRoll), 8, 4);
    ctx.fillStyle = palette.accentA;
    ctx.fill();

    // Side B value + mini visual bar
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 14px ${mono}`;
    ctx.fillText(duel.sideB.initials, x + ip, row2Y);
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.accentB;
    ctx.font = `700 22px ${mono}`;
    ctx.fillText(formatOdometerVal(m.b, numRoll), x + tileW - ip, row2Y);

    drawRoundedRect(ctx, x + ip, row2Y + 8, barW, 8, 4);
    ctx.fillStyle = palette.barTrack;
    ctx.fill();
    drawRoundedRect(ctx, x + ip, row2Y + 8, Math.max(8, barW * (m.pctB / 100) * numRoll), 8, 4);
    ctx.fillStyle = palette.accentB;
    ctx.fill();

    ctx.restore();
  });

  // --- "DID YOU KNOW?" Broadcast Takeaway Card ---
  const insightY = stripY + stripH + (isReel ? 22 : 18);
  const insightH = isReel ? 228 : 196;

  ctx.save();
  ctx.globalAlpha = Math.min(1, pInsight * 1.4);
  ctx.translate(0, (1 - pInsight) * 40);

  drawRoundedRect(ctx, padX, insightY, contentW, insightH, 22);
  ctx.fillStyle = palette.surfaceElevated;
  ctx.fill();
  ctx.strokeStyle = isAnimating && pInsightReveal > 0 ? palette.accentA : palette.border;
  ctx.lineWidth = isAnimating && pInsightReveal > 0 ? 3 : 2;
  ctx.stroke();

  drawRoundedRect(ctx, padX + 18, insightY + 20, 8, insightH - 40, 4);
  ctx.fillStyle = palette.accentA;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accentA;
  ctx.font = `700 ${isHindi ? 19 : 17}px ${isHindi ? sans : mono}`;
  ctx.fillText(isHindi ? 'क्या आप जानते हैं?' : 'DID YOU KNOW?', padX + 42, insightY + 44);

  const insightMaxW = contentW - 72;
  const fitted = fitParagraph(
    ctx,
    duel.insight,
    insightMaxW,
    4,
    isReel ? [26, 23, 21, 19] : [24, 22, 20, 18],
    600,
    sans
  );

  ctx.font = `600 ${fitted.size}px ${sans}`;
  const lineH = Math.round(fitted.size * (isHindi ? 1.44 : 1.38));

  const totalInsightWords = fitted.lines.join(' ').split(/\s+/).filter(Boolean).length;
  const revealedWords = isAnimating
    ? Math.max(1, Math.ceil(totalInsightWords * easeOutCubic(pInsightReveal)))
    : totalInsightWords;

  let seenWords = 0;
  fitted.lines.forEach((ln, idx) => {
    let xCursor = padX + 42;
    const yPos = insightY + 84 + idx * lineH;
    ln.split(' ').forEach((w) => {
      ctx.fillStyle = seenWords < revealedWords ? palette.ink : palette.muted + '44';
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
      const capY = insightY + insightH + 86;
      ctx.save();
      ctx.font = `700 ${isHindi ? 29 : 32}px ${isHindi ? sans : display}`;
      const fullStr = activeChunk.words.join(' ');
      const pillW = Math.min(contentW, ctx.measureText(fullStr).width + 58);
      drawRoundedRect(ctx, (W - pillW) / 2, capY - 42, pillW, 66, 16);
      ctx.fillStyle = palette.captionBg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();

      let cxWord = (W - ctx.measureText(fullStr).width) / 2;
      ctx.textAlign = 'left';
      activeChunk.words.forEach((word, wIdx) => {
        ctx.fillStyle = wIdx === activeChunk.activeIdx ? '#FFD166' : '#FFFFFF';
        ctx.fillText(word, cxWord, capY);
        cxWord += ctx.measureText(`${word} `).width;
      });
      ctx.restore();
    }
  }

  // --- Footer / Debate CTA (Inside Reels Safe Zone) ---
  const footerY = isReel ? insightY + insightH + 168 : H - 36;
  ctx.save();
  ctx.globalAlpha = Math.max(pHeader, 0.92);
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 18px ${mono}`;
  ctx.fillText(
    watermark ? 'archetypearena.app  ·  FREE' : 'archetypearena.app',
    padX,
    footerY
  );

  const ctaPulse = isAnimating && progress > 0.85 ? 1 + Math.sin((progress - 0.85) * 42) * 0.05 : 1;
  ctx.translate(W - padX, footerY);
  ctx.scale(ctaPulse, ctaPulse);
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.accentA;
  ctx.font = `700 20px ${isHindi ? sans : display}`;
  const ctaText = isHindi
    ? (isReel ? 'आप किसे चुनोगे? कमेंट करें ↓' : 'आप किसे चुनोगे? →')
    : (isReel ? 'WHO YOU GOT? COMMENT ↓' : 'Who you got? →');
  ctx.fillText(ctaText, 0, 0);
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
