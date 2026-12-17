import type { DuelResult } from '@core/types';
import type { MusicTrackId } from '@core/audio/musicCatalog';
import { scheduleBackgroundMusic } from '@web/audio/musicEngine';

function easeOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function phase(progress: number, start: number, end: number): number {
  if (progress >= 1) return 1;
  if (progress <= start) return 0;
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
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

export function wrapTextBounded(
  ctx: Pick<CanvasRenderingContext2D, 'measureText'>,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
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

function fitSingleLineFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxSize: number,
  minSize: number,
  weight: number,
  family: string
): number {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 1;
  }
  ctx.font = `${weight} ${minSize}px ${family}`;
  return minSize;
}

function fitParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  sizes: number[],
  weight: number,
  family: string
): { size: number; lines: string[] } {
  for (const size of sizes) {
    ctx.font = `${weight} ${size}px ${family}`;
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines: string[] = [];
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
    if (lines.length <= maxLines) return { size, lines };
  }
  const smallest = sizes[sizes.length - 1];
  ctx.font = `${weight} ${smallest}px ${family}`;
  return { size: smallest, lines: wrapTextBounded(ctx, text, maxWidth, maxLines) };
}

function getActiveCaptionChunk(scriptText: string, progress: number) {
  const words = String(scriptText || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return null;

  const chunks: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 5 || (cur.length >= 3 && /[.?!—।]$/.test(w))) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);

  const norm = Math.max(0, Math.min(0.999, (progress - 0.02) / 0.94));
  const globalWordIdx = Math.min(words.length - 1, Math.floor(norm * words.length));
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

function formatOdometerVal(rawStr: string, factor: number): string {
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

export function getBestVideoFormat(): { supported: boolean; mimeType: string; ext: 'mp4' | 'webm'; label: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { supported: false, mimeType: '', ext: 'mp4', label: 'Unsupported' };
  }
  const candidates: Array<{ mime: string; ext: 'mp4' | 'webm'; label: string }> = [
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

export interface CardRenderOptions {
  theme?: 'broadcast' | 'editorial';
  format?: 'reel' | 'post';
  watermark?: boolean;
  plainEnglish?: boolean;
  progress?: number;
  scriptText?: string;
  burnCaptions?: boolean;
}

export function renderInstagramCard(canvas: HTMLCanvasElement, duel: DuelResult, options: CardRenderOptions = {}) {
  const {
    theme = 'broadcast',
    format = 'reel',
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
  if (!ctx) return;

  const isDark = theme === 'broadcast';
  const palette = isDark
    ? {
        bg: '#131720',
        surface: '#1A1F2B',
        surfaceElevated: '#212736',
        border: '#2D3648',
        ink: '#E2E7F0',
        muted: '#94A2B8',
        ring: '#273142',
        ringMid: '#3E4C66',
        accentA: '#D97248',
        accentB: '#48A9B0',
        pillBg: '#232B3A',
        barTrack: '#252E3F',
        captionBg: 'rgba(15, 19, 27, 0.92)',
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

  const pHeader = easeOutCubic(phase(progress, 0.0, 0.1));
  const pSlamA = easeOutBack(phase(progress, 0.03, 0.16));
  const pSlamB = easeOutBack(phase(progress, 0.06, 0.19));
  const pVsImpact = phase(progress, 0.12, 0.24);
  const pVsScale = easeOutBack(phase(progress, 0.12, 0.21));
  const pRadarZoom = easeOutCubic(phase(progress, 0.19, 0.32));
  const pPolyA = easeOutCubic(phase(progress, 0.28, 0.45));
  const pPolyB = easeOutCubic(phase(progress, 0.39, 0.56));
  const pStats = phase(progress, 0.54, 0.72);
  const pInsight = easeOutBack(phase(progress, 0.68, 0.8));
  const pInsightReveal = phase(progress, 0.73, 0.92);

  // Studio background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  if (isDark) {
    const glowA = ctx.createRadialGradient(padX + 120, topOffset + 220, 10, padX + 120, topOffset + 220, 540);
    glowA.addColorStop(0, 'rgba(217, 114, 72, 0.075)');
    glowA.addColorStop(1, 'rgba(217, 114, 72, 0)');
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, W, H);

    const glowB = ctx.createRadialGradient(W - padX - 120, topOffset + 240, 10, W - padX - 120, topOffset + 240, 540);
    glowB.addColorStop(0, 'rgba(72, 169, 176, 0.065)');
    glowB.addColorStop(1, 'rgba(72, 169, 176, 0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, W, H);
  }

  // Story Progress Bar / Dual Color Rule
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

  // Masthead
  ctx.save();
  ctx.globalAlpha = pHeader;
  const headerY = topOffset + 46;
  ctx.fillStyle = palette.muted;
  ctx.font = `700 18px ${mono}`;
  ctx.textAlign = 'left';
  const mastheadText = duel.comparisonMode?.cardTag
    ? `ARCHETYPE ARENA  ·  ${duel.comparisonMode.cardTag}`
    : duel.sportConfig.masthead;
  ctx.fillText(mastheadText, padX, headerY);

  const splitTag = duel.sportConfig.splitShort[duel.split];
  ctx.textAlign = 'right';
  ctx.fillText(`${splitTag}  ·  ${duel.tierLabel.toUpperCase()}`, W - padX, headerY);

  if (isReel) {
    const heroHeadline = `${duel.sideA.shortName.toUpperCase()}  vs  ${duel.sideB.shortName.toUpperCase()}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink;
    const hlSize = fitSingleLineFont(ctx, heroHeadline, contentW, 54, 34, 700, display);
    ctx.font = `700 ${hlSize}px ${display}`;
    ctx.fillText(heroHeadline, padX, headerY + 60);
  }
  ctx.restore();

  // Player Hero Cards
  const heroY = isReel ? headerY + 86 : 74;
  const colGap = 32;
  const colW = (contentW - colGap) / 2;
  const colH = isReel ? 236 : 218;

  const drawPlayerHeroCard = (x: number, side: DuelResult['sideA'], accentColor: string, isLeft: boolean, slamVal: number) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, slamVal * 1.4);
    ctx.translate((1 - slamVal) * (isLeft ? -140 : 140), 0);

    drawRoundedRect(ctx, x, heroY, colW, colH, 22);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    drawRoundedRect(ctx, x, heroY, colW, colH, 22);
    ctx.clip();
    ctx.fillStyle = accentColor;
    ctx.fillRect(x, heroY, colW, 6);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)';
    ctx.font = `700 112px ${display}`;
    ctx.textAlign = 'right';
    ctx.fillText(side.eraShort, x + colW - 10, heroY + colH + 14);
    ctx.restore();

    const padL = isLeft ? 22 : 34;
    const padR = isLeft ? 34 : 22;
    const innerX = x + padL;
    const innerW = colW - padL - padR;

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

    // Player Name (auto-fitted, zero overflow)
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

    // Team & Tagline (bounded 2 lines)
    ctx.fillStyle = palette.muted;
    ctx.font = `500 16px ${sans}`;
    const subLine = `${side.countryOrTeam} · ${side.tagline}`;
    const wrapped = wrapTextBounded(ctx, subLine, innerW, 2);
    wrapped.forEach((ln, idx) => {
      ctx.fillText(ln, innerX, heroY + 188 + idx * 22);
    });

    ctx.restore();
  };

  drawPlayerHeroCard(padX, duel.sideA, palette.accentA, true, pSlamA);
  drawPlayerHeroCard(padX + colW + colGap, duel.sideB, palette.accentB, false, pSlamB);

  // VS Medallion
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

  // Radar Arena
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

  // Scoreboard Pill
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
  const maxR = (isReel ? 166 : 144) * (0.86 + 0.14 * pRadarZoom);
  const axes = duel.axisComparison;
  const count = axes.length;

  const polar = (idx: number, pct: number) => {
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
      ctx.fillStyle = 'rgba(226, 231, 240, 0.02)';
      ctx.fill();
    }
    ctx.strokeStyle = pct === 50 ? palette.ringMid : palette.ring;
    ctx.lineWidth = pct === 50 ? 2 : 1.4;
    ctx.setLineDash(pct === 50 ? [6, 6] : []);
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

    const lbl = polar(idx, 122);
    const isTop = idx === 0;
    const isBottom = idx === 3;
    ctx.textAlign = isTop || isBottom ? 'center' : lbl.x > cx ? 'left' : 'right';
    const yOff = isTop ? -16 : isBottom ? 14 : 0;
    const axisName = (plainEnglish ? axis.plainShort || axis.short : axis.short).toUpperCase();
    const maxLblW = isTop || isBottom ? 340 : 215;

    ctx.fillStyle = axis.winner === 'A' ? palette.accentA : axis.winner === 'B' ? palette.accentB : palette.ink;
    const axisSize = fitSingleLineFont(ctx, axisName, maxLblW, 18, 13, 700, mono);
    ctx.font = `700 ${axisSize}px ${mono}`;
    ctx.fillText(axisName, lbl.x, lbl.y + yOff);

    const suffix = axis.unit === '%' ? '%' : '';
    ctx.fillStyle = palette.muted;
    ctx.font = `600 16px ${sans}`;
    ctx.fillText(`${axis.valA}${suffix} vs ${axis.valB}${suffix}`, lbl.x, lbl.y + yOff + 22);
  });

  const drawPoly = (field: 'pctA' | 'pctB', color: string, animFactor: number) => {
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
    ctx.fillStyle = color + (isDark ? '28' : '30');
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

  // 4 Stat Comparison Tiles
  const stripY = radarBoxY + radarBoxH + (isReel ? 20 : 18);
  const stripH = isReel ? 156 : 138;
  const tileDefs = duel.cardTileKeys || duel.sportConfig.defaultCardTiles;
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
    const tProg = easeOutCubic(Math.max(0, Math.min(1, pStats * 1.45 - i * 0.14)));
    if (tProg <= 0.01) return;
    const tx = padX + i * (tileW + tileGap);
    ctx.save();
    ctx.globalAlpha = tProg;
    ctx.translate(0, (1 - tProg) * 26);

    drawRoundedRect(ctx, tx, stripY, tileW, stripH, 16);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = palette.muted;
    ctx.font = `700 14px ${mono}`;
    ctx.fillText(m.label, tx + tileW / 2, stripY + 28);

    const barX = tx + 16;
    const barW = tileW - 32;
    const barH = 9;

    ctx.textAlign = 'left';
    ctx.fillStyle = palette.accentA;
    ctx.font = `700 22px ${mono}`;
    ctx.fillText(formatOdometerVal(m.a, tProg), barX, stripY + 64);

    drawRoundedRect(ctx, barX, stripY + 72, barW, barH, 4.5);
    ctx.fillStyle = palette.barTrack;
    ctx.fill();
    drawRoundedRect(ctx, barX, stripY + 72, Math.max(8, (barW * m.pctA * tProg) / 100), barH, 4.5);
    ctx.fillStyle = palette.accentA;
    ctx.fill();

    ctx.fillStyle = palette.accentB;
    ctx.font = `700 22px ${mono}`;
    ctx.fillText(formatOdometerVal(m.b, tProg), barX, stripY + 114);

    drawRoundedRect(ctx, barX, stripY + 122, barW, barH, 4.5);
    ctx.fillStyle = palette.barTrack;
    ctx.fill();
    drawRoundedRect(ctx, barX, stripY + 122, Math.max(8, (barW * m.pctB * tProg) / 100), barH, 4.5);
    ctx.fillStyle = palette.accentB;
    ctx.fill();

    ctx.restore();
  });

  // Did You Know Insight Banner
  const insightY = stripY + stripH + (isReel ? 22 : 18);
  const insightH = isReel ? 236 : 210;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, pInsight));
  ctx.translate(0, (1 - Math.min(1, pInsight)) * 34);

  drawRoundedRect(ctx, padX, insightY, contentW, insightH, 20);
  ctx.fillStyle = palette.surfaceElevated;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  drawRoundedRect(ctx, padX, insightY, contentW, insightH, 20);
  ctx.clip();
  ctx.fillStyle = palette.accentA;
  ctx.fillRect(padX, insightY, 10, insightH);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accentA;
  ctx.font = `700 18px ${mono}`;
  ctx.fillText(isHindi ? '⚡  क्या आप जानते हैं? · DID YOU KNOW?' : '⚡  DID YOU KNOW?', padX + 34, insightY + 42);

  let visibleInsight = duel.insight;
  if (isAnimating && pInsightReveal < 0.99) {
    const words = duel.insight.split(' ');
    const countWords = Math.max(1, Math.ceil(words.length * pInsightReveal));
    visibleInsight = words.slice(0, countWords).join(' ');
  }

  const fitted = fitParagraph(ctx, visibleInsight, contentW - 68, isReel ? 4 : 3, [29, 26, 23, 20], 600, sans);
  ctx.fillStyle = palette.ink;
  ctx.font = `600 ${fitted.size}px ${sans}`;
  const lineH = Math.round(fitted.size * 1.38);
  fitted.lines.forEach((ln, idx) => {
    ctx.fillText(ln, padX + 34, insightY + 86 + idx * lineH);
  });
  ctx.restore();

  // Kinetic Captions (when animating)
  if (isReel && burnCaptions && isAnimating && scriptText) {
    const cap = getActiveCaptionChunk(scriptText, progress);
    if (cap && cap.words.length) {
      const capY = insightY + insightH + 34;
      const capH = 74;
      ctx.save();
      ctx.font = `700 28px ${display}`;
      const gap = 12;
      const widths = cap.words.map((w) => ctx.measureText(w.toUpperCase()).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (cap.words.length - 1);
      const pillW = Math.min(contentW, totalW + 52);
      const pillX = (W - pillW) / 2;

      drawRoundedRect(ctx, pillX, capY, pillW, capH, 16);
      ctx.fillStyle = palette.captionBg;
      ctx.fill();
      ctx.strokeStyle = palette.accentA;
      ctx.lineWidth = 2;
      ctx.stroke();

      let cursorX = W / 2 - Math.min(totalW, pillW - 36) / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      cap.words.forEach((w, idx) => {
        const up = w.toUpperCase();
        const isCurrent = idx === cap.activeIdx;
        ctx.fillStyle = isCurrent ? palette.accentA : '#E2E7F0';
        ctx.fillText(up, cursorX, capY + capH / 2 + 1);
        cursorX += widths[idx] + gap;
      });
      ctx.restore();
    }
  }

  // Footer
  const footerY = isReel ? H - 300 : H - 46;
  ctx.save();
  ctx.globalAlpha = pHeader;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerY - 34);
  ctx.lineTo(W - padX, footerY - 34);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.ink;
  ctx.font = `700 20px ${display}`;
  ctx.fillText(
    watermark ? 'APEXSTAT  ·  CROSS-ERA INTELLIGENCE' : `${duel.sportConfig.label} · ${duel.sportConfig.unitLabel}`,
    padX,
    footerY
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 16px ${mono}`;
  ctx.fillText(`${duel.sideA.shortName} vs ${duel.sideB.shortName}`, W - padX, footerY);
  ctx.restore();
}

export function playCardAnimation(
  canvas: HTMLCanvasElement,
  duel: DuelResult,
  options: CardRenderOptions & { durationSec?: number; onDone?: () => void } = {}
): () => void {
  const durationMs = Math.max(4000, (options.durationSec || 8) * 1000);
  let rafId = 0;
  let cancelled = false;
  const start = performance.now();

  const tick = (now: number) => {
    if (cancelled) return;
    const progress = Math.min(1, (now - start) / durationMs);
    renderInstagramCard(canvas, duel, { ...options, progress });
    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      options.onDone?.();
    }
  };
  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}

export interface RecordReelOptions extends CardRenderOptions {
  audioBlob?: Blob | null;
  musicTrackId?: MusicTrackId;
  musicVolume?: number;
  customMusicBlob?: Blob | null;
  durationSec?: number;
  onProgress?: (elapsedSec: number, totalSec: number) => void;
}

export async function recordReelVideo(
  canvas: HTMLCanvasElement,
  duel: DuelResult,
  options: RecordReelOptions = {}
): Promise<{ blob: Blob; ext: 'mp4' | 'webm'; mimeType: string; durationSec: number; hasVoiceover: boolean; hasMusic: boolean }> {
  const fmt = getBestVideoFormat();
  if (!fmt.supported || typeof canvas.captureStream !== 'function') {
    throw new Error('Video recording is not supported in this browser.');
  }

  const {
    audioBlob = null,
    musicTrackId = 'desi-trap',
    musicVolume = 0.65,
    customMusicBlob = null,
    durationSec: defaultDurationSec = 15,
    onProgress,
  } = options;

  let durationSec = defaultDurationSec;
  let audioCtx: AudioContext | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  let decodedVoice: AudioBuffer | null = null;
  let decodedCustomMusic: AudioBuffer | null = null;

  const hasMusic = musicTrackId !== 'none' && musicVolume > 0.01 && (musicTrackId !== 'custom' || Boolean(customMusicBlob));
  const wantAudio = Boolean(audioBlob) || hasMusic;

  if (wantAudio) {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtx();
      audioDest = audioCtx.createMediaStreamDestination();
      if (audioBlob) {
        const arrBuf = await audioBlob.arrayBuffer();
        decodedVoice = await audioCtx.decodeAudioData(arrBuf.slice(0));
        durationSec = Math.max(8, Math.min(45, decodedVoice.duration + 1.0));
      }
      if (musicTrackId === 'custom' && customMusicBlob) {
        const mBuf = await customMusicBlob.arrayBuffer();
        decodedCustomMusic = await audioCtx.decodeAudioData(mBuf.slice(0));
      }
    } catch {
      decodedVoice = null;
    }
  }

  renderInstagramCard(canvas, duel, { ...options, progress: 0 });

  const canvasStream = canvas.captureStream(30);
  const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
  if (audioDest && audioDest.stream.getAudioTracks().length) {
    tracks.push(...audioDest.stream.getAudioTracks());
  }
  const combinedStream = new MediaStream(tracks);

  const chunks: Blob[] = [];
  const recorderOpts: MediaRecorderOptions = fmt.mimeType
    ? { mimeType: fmt.mimeType, videoBitsPerSecond: 6_000_000, audioBitsPerSecond: 128_000 }
    : { videoBitsPerSecond: 6_000_000 };
  const recorder = new MediaRecorder(combinedStream, recorderOpts);

  return new Promise((resolve, reject) => {
    let rafId = 0;
    const durationMs = durationSec * 1000;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onerror = (ev) => {
      cancelAnimationFrame(rafId);
      audioCtx?.close().catch(() => {});
      reject(new Error(`Recording failed: ${String((ev as unknown as { error?: { message?: string } }).error?.message || 'encoder error')}`));
    };
    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      audioCtx?.close().catch(() => {});
      renderInstagramCard(canvas, duel, { ...options, progress: 1 });
      const blob = new Blob(chunks, { type: fmt.mimeType || (fmt.ext === 'mp4' ? 'video/mp4' : 'video/webm') });
      resolve({
        blob,
        ext: fmt.ext,
        mimeType: fmt.mimeType,
        durationSec,
        hasVoiceover: Boolean(decodedVoice),
        hasMusic,
      });
    };

    recorder.start(200);

    if (audioCtx && audioDest) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      if (decodedVoice) {
        const src = audioCtx.createBufferSource();
        src.buffer = decodedVoice;
        const gain = audioCtx.createGain();
        gain.gain.value = 1.0;
        src.connect(gain);
        gain.connect(audioDest);
        src.start(audioCtx.currentTime + 0.12);
      }
      if (hasMusic) {
        scheduleBackgroundMusic(audioCtx, audioDest, {
          trackId: musicTrackId,
          durationSec,
          hasVoiceover: Boolean(decodedVoice),
          volume: musicVolume,
          customAudioBuffer: decodedCustomMusic,
        });
      }
    }

    const startTime = performance.now();
    const frame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      renderInstagramCard(canvas, duel, { ...options, progress });
      onProgress?.(elapsed / 1000, durationSec);
      if (progress < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, 250);
      }
    };
    rafId = requestAnimationFrame(frame);
  });
}
