import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Crown,
  Download,
  Flame,
  Heart,
  Moon,
  Newspaper,
  Radio,
  Skull,
  Swords,
  X,
} from 'lucide-react';
import { SimulationPage, TributeSnapshot } from '../engine/types';
import { getArenaTheme } from '../engine/arenaThemes';
import { getSiteThemeById } from '../engine/siteThemes';
import { TributeAvatar } from './TributeAvatar';

interface VisualStoryRecapModalProps {
  open: boolean;
  onClose: () => void;
  page: SimulationPage;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  let lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        let trimmed = line;
        while (trimmed.length > 3 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        ctx.fillText(`${trimmed}...`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function loadCanvasPortrait(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const done = (val: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = window.setTimeout(() => done(null), 1500);
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      window.clearTimeout(timer);
      done(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      done(null);
    };
    img.src = src;
  });
}

function drawCanvasPortrait(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    radius: number;
    img: HTMLImageElement | null;
    name: string;
    borderColor: string;
    bgColor: string;
    textColor: string;
    accentColor?: string;
    grayscale?: boolean;
  }
): void {
  const { cx, cy, radius, img, name, borderColor, bgColor, textColor, accentColor, grayscale } = opts;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.clip();

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    if (grayscale) {
      ctx.filter = 'grayscale(85%)';
    }
    ctx.drawImage(img, sx, sy, side, side, cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = accentColor ? `${accentColor}26` : bgColor;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = accentColor ?? textColor;
    ctx.font = `bold ${Math.max(12, Math.round(radius * 0.72))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(name), cx, cy + 1);
  }
  ctx.restore();

  // Outer ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(2, Math.round(radius * 0.08));
  ctx.stroke();
  ctx.restore();
}

export const VisualStoryRecapModal: React.FC<VisualStoryRecapModalProps> = ({
  open,
  onClose,
  page,
}) => {
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const story = useMemo(() => {
    const roster = page.rosterSnapshot ?? [];
    const victors = roster.filter((t) => page.victors?.ids.includes(t.id));
    const sortedKillers = [...roster].sort((a, b) => b.kills - a.kills);
    const topKiller = sortedKillers[0] && sortedKillers[0].kills > 0 ? sortedKillers[0] : null;
    const mostPopular = [...roster].sort((a, b) => b.popularity - a.popularity)[0] ?? null;

    const betrayals = page.allBetrayals ?? [];
    const biggestBetrayal =
      [...betrayals].sort((a, b) => (b.deaths?.length ?? 0) - (a.deaths?.length ?? 0))[0] ??
      null;

    const romances = page.allRomances ?? [];
    const topRomance =
      [...romances].sort(
        (a, b) =>
          (b.specialScenarios?.length ?? 0) * 3 +
          b.intimateCount -
          ((a.specialScenarios?.length ?? 0) * 3 + a.intimateCount)
      )[0] ?? null;

    const events = page.allArenaEvents ?? [];
    const deadliestEvent =
      [...events].sort((a, b) => b.deathsCount - a.deathsCount)[0] ?? null;

    const topTrophies = (page.allTrophies ?? []).slice(0, 4);
    const totalDeaths = page.allDeathsOrdered?.length ?? roster.filter((t) => !t.alive).length;
    const theme = getArenaTheme(page.arenaThemeId);

    const bloodMoonCount = page.bloodMoonCount ?? 0;
    const bloodMoonKills = page.bloodMoonTotalKills ?? 0;
    const direWolvesSlain = page.direWolvesSlain ?? 0;
    const direSlayers = roster.filter((t) => t.killedDireWolf);
    const gamemakerLog = page.gamemakerActionsLog ?? [];
    const victorInterviewQuote =
      victors.find((v) => v.trainingInterviewHighlight)?.trainingInterviewHighlight ?? null;

    const headline =
      victors.length === 0
        ? 'ARENA CLAIMS ALL — NO VICTOR CROWNED'
        : victors.length === 1
        ? `${victors[0].name.toUpperCase()} OF DISTRICT ${victors[0].district} REIGNS SUPREME`
        : `${victors.map((v) => v.name.toUpperCase()).join(' & ')} SHARE HISTORIC VICTORY`;

    const rosterById = new Map<string, TributeSnapshot>(roster.map((t) => [t.id, t]));
    const rosterByName = new Map<string, TributeSnapshot>(
      roster.map((t) => [t.name.toLowerCase(), t])
    );
    const resolveSnap = (id?: string, name?: string): TributeSnapshot | null => {
      if (id && rosterById.has(id)) return rosterById.get(id) ?? null;
      if (name && rosterByName.has(name.toLowerCase())) {
        return rosterByName.get(name.toLowerCase()) ?? null;
      }
      return null;
    };

    const betrayerSnap = biggestBetrayal
      ? resolveSnap(biggestBetrayal.betrayerId, biggestBetrayal.betrayerName)
      : null;
    const romanceASnap = topRomance
      ? resolveSnap(topRomance.tributeAId, topRomance.tributeAName)
      : null;
    const romanceBSnap = topRomance
      ? resolveSnap(topRomance.tributeBId, topRomance.tributeBName)
      : null;

    return {
      victors,
      topKiller,
      mostPopular,
      biggestBetrayal,
      betrayerSnap,
      topRomance,
      romanceASnap,
      romanceBSnap,
      deadliestEvent,
      topTrophies,
      totalDeaths,
      theme,
      headline,
      bloodMoonCount,
      bloodMoonKills,
      direWolvesSlain,
      direSlayers,
      gamemakerLog,
      victorInterviewQuote,
      resolveSnap,
    };
  }, [page]);

  if (!open) return null;

  const handleDownloadPoster = async () => {
    const equippedThemeId =
      typeof document !== 'undefined'
        ? document.documentElement.getAttribute('data-site-theme')
        : null;
    const siteTheme = getSiteThemeById(equippedThemeId);
    const p = siteTheme.palette;
    const isLight = Boolean(p.isLight);
    const isPixel = Boolean(siteTheme.pixelMode);

    // Wait briefly for any loaded Google Fonts of the equipped theme to settle before painting canvas
    try {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((resolve) => window.setTimeout(resolve, 500)),
        ]);
      }
    } catch {
      // ignore font loading failures and draw with fallback fonts
    }

    const displayFont = siteTheme.displayFont || 'Georgia, serif';
    const sansFont = siteTheme.sansFont || 'system-ui, sans-serif';
    const monoFont = siteTheme.monoFont || 'monospace';

    const displayScale = isPixel ? 0.62 : 1;
    const sansScale = isPixel ? 0.8 : 1;
    const monoScale = isPixel ? 0.78 : 1;
    const cornerRadius = isPixel ? 0 : 12;

    // Preload any custom portrait images so canvas draw is crisp and safe
    const portraitTargets: TributeSnapshot[] = [
      ...story.victors,
      ...(story.topKiller ? [story.topKiller] : []),
      ...(story.betrayerSnap ? [story.betrayerSnap] : []),
      ...(story.romanceASnap ? [story.romanceASnap] : []),
      ...(story.romanceBSnap ? [story.romanceBSnap] : []),
      ...story.topTrophies.flatMap((a) =>
        a.winners
          .slice(0, 1)
          .map((w) => story.resolveSnap(w.tributeId, w.tributeName))
          .filter((s): s is TributeSnapshot => Boolean(s))
      ),
    ];
    const loadedPortraits = new Map<string, HTMLImageElement | null>();
    await Promise.all(
      portraitTargets.map(async (snap) => {
        if (loadedPortraits.has(snap.id)) return;
        loadedPortraits.set(snap.id, await loadCanvasPortrait(snap.avatarUrl));
      })
    );

    const hasExtrasRow = story.bloodMoonCount > 0 || story.gamemakerLog.length > 0;
    const hasVictorRow = story.victors.length > 0;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = (hasExtrasRow ? 1740 : 1600) + (hasVictorRow ? 92 : 0);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background using equipped site theme palette
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle top editorial accent wash
    const topWash = ctx.createLinearGradient(0, 0, 0, 260);
    topWash.addColorStop(0, p.surfaceAlt);
    topWash.addColorStop(1, p.bg);
    ctx.fillStyle = topWash;
    ctx.fillRect(36, 36, canvas.width - 72, 224);

    // Outer double rule in equipped theme accent
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = p.accent;
    ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);
    ctx.restore();

    // Masthead
    ctx.fillStyle = p.accent;
    ctx.font = `bold ${Math.round(18 * monoScale)}px ${monoFont}`;
    ctx.textAlign = 'center';
    ctx.fillText('OFFICIAL SPECIAL EDITION · PANEM BROADCAST ARCHIVE', 600, 96);

    ctx.fillStyle = p.textStrong;
    ctx.font = `bold ${Math.round(52 * displayScale)}px ${displayFont}`;
    ctx.fillText('THE CAPITOL GAZETTE', 600, 158);

    ctx.fillStyle = p.textMuted;
    ctx.font = `${Math.round(17 * sansScale)}px ${sansFont}`;
    const metaParts = [
      story.theme.name,
      `${page.dayNumber} Days`,
      `${page.rosterSnapshot.length} Tributes`,
      `${story.totalDeaths} Fallen`,
    ];
    if (page.isFullVictorQuell) metaParts.push('All-Star Victor Quell');
    if (story.bloodMoonCount > 0) {
      metaParts.push(`${story.bloodMoonCount} Blood Moon${story.bloodMoonCount === 1 ? '' : 's'}`);
    }
    if (story.gamemakerLog.length > 0) {
      metaParts.push(`${story.gamemakerLog.length} Gamemaker Actions`);
    }
    ctx.fillText(metaParts.join('  ·  '), 600, 196);

    // Horizontal rule
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(76, 220);
    ctx.lineTo(1124, 220);
    ctx.stroke();

    // Front Page Headline Card (with Victor Portrait(s))
    const heroBoxX = 76;
    const heroBoxY = 242;
    const heroBoxW = 1048;
    const heroBoxH = hasVictorRow ? 280 : 182;
    drawRoundedRect(ctx, heroBoxX, heroBoxY, heroBoxW, heroBoxH, cornerRadius);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.48;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.75;
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = p.accent;
    ctx.font = `bold ${Math.round(14 * monoScale)}px ${monoFont}`;
    ctx.fillText(
      page.isFullVictorQuell ? 'ALL-STAR VICTOR QUELL EXCLUSIVE' : 'FRONT PAGE EXCLUSIVE',
      600,
      heroBoxY + 32
    );

    ctx.fillStyle = p.accentSoftText;
    ctx.font = `bold ${Math.round(33 * displayScale)}px ${displayFont}`;
    const afterHeadlineY = wrapCanvasText(
      ctx,
      story.headline,
      600,
      heroBoxY + 74,
      980,
      Math.round(40 * displayScale) + 4,
      2
    );

    ctx.fillStyle = p.textSecondary;
    ctx.font = `${Math.round(17 * sansScale)}px ${sansFont}`;
    wrapCanvasText(
      ctx,
      page.victors?.resolutionText ?? page.subtitle,
      600,
      Math.min(afterHeadlineY + 6, heroBoxY + 132),
      960,
      24,
      2
    );

    // Victor Portrait Showcase Strip inside the Hero Card
    if (hasVictorRow) {
      const shownVictors = story.victors.slice(0, 3);
      const pillW = shownVictors.length === 1 ? 470 : shownVictors.length === 2 ? 430 : 320;
      const pillH = 84;
      const gap = 18;
      const totalW = shownVictors.length * pillW + (shownVictors.length - 1) * gap;
      const startVX = 600 - totalW / 2;
      const pillY = heroBoxY + heroBoxH - pillH - 18;

      shownVictors.forEach((v, idx) => {
        const vx = startVX + idx * (pillW + gap);
        drawRoundedRect(ctx, vx, pillY, pillW, pillH, Math.min(cornerRadius, 10));
        ctx.fillStyle = p.surfaceAlt;
        ctx.fill();
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        drawCanvasPortrait(ctx, {
          cx: vx + 46,
          cy: pillY + pillH / 2,
          radius: 30,
          img: loadedPortraits.get(v.id) ?? null,
          name: v.name,
          borderColor: p.accent,
          bgColor: p.bg,
          textColor: p.textStrong,
          accentColor: v.nameColor,
        });

        ctx.textAlign = 'left';
        ctx.fillStyle = p.textStrong;
        ctx.font = `bold ${Math.round(20 * displayScale)}px ${displayFont}`;
        wrapCanvasText(ctx, `${v.name}  (D${v.district})`, vx + 90, pillY + 34, pillW - 104, 24, 1);

        ctx.fillStyle = p.textMuted;
        ctx.font = `${Math.round(14 * monoScale)}px ${monoFont}`;
        const vStat = `${v.kills} ${v.kills === 1 ? 'kill' : 'kills'} · ${v.powerName ?? v.weaponName} · Pop ${v.popularity}`;
        wrapCanvasText(ctx, vStat, vx + 90, pillY + 60, pillW - 104, 18, 1);
      });
    }

    // Cards grid (2x2) with light/dark contrast-safe category accents + Tribute Portraits
    ctx.textAlign = 'left';
    const cardAccents = isLight
      ? { killer: '#DC2626', betrayal: '#7E22CE', romance: '#BE185D', event: '#0284C7' }
      : { killer: '#F87171', betrayal: '#A855F7', romance: '#F472B6', event: '#38BDF8' };

    const cards: {
      title: string;
      accent: string;
      primary: string;
      body: string;
      portraits: TributeSnapshot[];
    }[] = [
      {
        title: 'DEADLIEST CONTENDER',
        accent: cardAccents.killer,
        primary: story.topKiller
          ? `${story.topKiller.name} (D${story.topKiller.district}) — ${story.topKiller.kills} Kills`
          : 'No Combat Kills Recorded',
        body: story.topKiller?.killedNames.length
          ? `Eliminated: ${story.topKiller.killedNames.slice(0, 6).join(', ')}`
          : 'The arena hazards claimed every fallen tribute.',
        portraits: story.topKiller ? [story.topKiller] : [],
      },
      {
        title: 'BIGGEST BETRAYAL',
        accent: cardAccents.betrayal,
        primary: story.biggestBetrayal
          ? `${story.biggestBetrayal.betrayerName} (${story.biggestBetrayal.phaseLabel})`
          : 'No Major Betrayals',
        body: story.biggestBetrayal
          ? story.biggestBetrayal.summary
          : 'Alliances held remarkably firm throughout these Games.',
        portraits: story.betrayerSnap ? [story.betrayerSnap] : [],
      },
      {
        title: 'GREATEST ROMANCE & SCANDAL',
        accent: cardAccents.romance,
        primary: story.topRomance
          ? `${story.topRomance.tributeAName} & ${story.topRomance.tributeBName}`
          : 'No Arena Romances',
        body: story.topRomance
          ? `Began ${story.topRomance.startedPhaseLabel}${
              story.topRomance.endedPhaseLabel
                ? ` · Ended ${story.topRomance.endedPhaseLabel}`
                : ' · Endured to the end'
            }${story.topRomance.specialScenarios?.[0] ? ` — ${story.topRomance.specialScenarios[0].label}` : ''}`
          : 'Tributes kept their focus strictly on survival.',
        portraits: [story.romanceASnap, story.romanceBSnap].filter(
          (s): s is TributeSnapshot => Boolean(s)
        ),
      },
      {
        title: 'TURNING POINT OF THE GAMES',
        accent: cardAccents.event,
        primary: story.deadliestEvent
          ? `${story.deadliestEvent.name} (${story.deadliestEvent.phaseLabel})`
          : `Final Stand — Day ${page.dayNumber}`,
        body: story.deadliestEvent
          ? `${story.deadliestEvent.deathsCount} ${
              story.deadliestEvent.deathsCount === 1 ? 'tribute fell' : 'tributes fell'
            }${
              story.deadliestEvent.deadTributeNames.length
                ? `: ${story.deadliestEvent.deadTributeNames.slice(0, 5).join(', ')}`
                : '.'
            }`
          : 'The arena reached its climax through sheer attrition.',
        portraits: [],
      },
    ];

    const startY = heroBoxY + heroBoxH + 24;
    cards.forEach((card, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 76 + col * 536;
      const cy = startY + row * 282;
      const cw = 512;
      const ch = 258;

      drawRoundedRect(ctx, cx, cy, cw, ch, cornerRadius);
      ctx.fillStyle = p.surface;
      ctx.fill();
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = card.accent;
      ctx.font = `bold ${Math.round(14 * sansScale)}px ${sansFont}`;
      ctx.fillText(card.title, cx + 24, cy + 36);

      // Draw 1 or 2 circular portraits beside the card primary title
      let textOffsetX = 0;
      if (card.portraits.length === 1) {
        const snap = card.portraits[0];
        drawCanvasPortrait(ctx, {
          cx: cx + 52,
          cy: cy + 84,
          radius: 26,
          img: loadedPortraits.get(snap.id) ?? null,
          name: snap.name,
          borderColor: card.accent,
          bgColor: p.bg,
          textColor: p.textStrong,
          accentColor: snap.nameColor,
          grayscale: !snap.alive,
        });
        textOffsetX = 66;
      } else if (card.portraits.length >= 2) {
        card.portraits.slice(0, 2).forEach((snap, pIdx) => {
          drawCanvasPortrait(ctx, {
            cx: cx + 48 + pIdx * 36,
            cy: cy + 84,
            radius: 24,
            img: loadedPortraits.get(snap.id) ?? null,
            name: snap.name,
            borderColor: card.accent,
            bgColor: p.bg,
            textColor: p.textStrong,
            accentColor: snap.nameColor,
            grayscale: !snap.alive,
          });
        });
        textOffsetX = 98;
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = p.textStrong;
      ctx.font = `bold ${Math.round(21 * displayScale)}px ${displayFont}`;
      const nextY = wrapCanvasText(
        ctx,
        card.primary,
        cx + 24 + textOffsetX,
        cy + 76,
        cw - 48 - textOffsetX,
        Math.round(27 * displayScale) + 3,
        2
      );

      ctx.fillStyle = isLight ? p.textSecondary : p.textMuted;
      ctx.font = `${Math.round(16 * sansScale)}px ${sansFont}`;
      wrapCanvasText(ctx, card.body, cx + 24, Math.max(nextY + 12, cy + 128), cw - 48, 24, 4);
    });

    // Optional Blood Moon / Gamemaker Chronicles strip
    let currentSectionY = startY + 572;
    if (hasExtrasRow) {
      const stripH = 122;
      const bothPresent = story.bloodMoonCount > 0 && story.gamemakerLog.length > 0;

      if (story.bloodMoonCount > 0) {
        const bx = 76;
        const bw = bothPresent ? 512 : 1048;
        drawRoundedRect(ctx, bx, currentSectionY, bw, stripH, cornerRadius);
        ctx.fillStyle = p.surface;
        ctx.fill();
        ctx.strokeStyle = cardAccents.killer;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = cardAccents.killer;
        ctx.font = `bold ${Math.round(14 * sansScale)}px ${sansFont}`;
        ctx.fillText('BLOOD MOON CHRONICLES', bx + 22, currentSectionY + 32);

        ctx.fillStyle = p.textStrong;
        ctx.font = `bold ${Math.round(20 * displayScale)}px ${displayFont}`;
        ctx.fillText(
          `${story.bloodMoonCount} Blood Moon${story.bloodMoonCount === 1 ? '' : 's'} · ${story.bloodMoonKills} ${story.bloodMoonKills === 1 ? 'Kill' : 'Kills'}`,
          bx + 22,
          currentSectionY + 64
        );

        ctx.fillStyle = isLight ? p.textSecondary : p.textMuted;
        ctx.font = `${Math.round(15 * sansScale)}px ${sansFont}`;
        const apex = story.theme.hostileWildlife.bloodMoonApex;
        const bmDesc =
          story.direWolvesSlain > 0
            ? `${story.direWolvesSlain} ${story.direWolvesSlain === 1 ? apex.name : apex.plural} felled${
                story.direSlayers.length > 0
                  ? ` by ${story.direSlayers.map((s) => s.name).join(', ')}`
                  : ''
              }.`
            : 'Predators ran rabid under the crimson sky.';
        wrapCanvasText(ctx, bmDesc, bx + 22, currentSectionY + 92, bw - 44, 21, 1);
      }

      if (story.gamemakerLog.length > 0) {
        const gx = bothPresent ? 612 : 76;
        const gw = bothPresent ? 512 : 1048;
        drawRoundedRect(ctx, gx, currentSectionY, gw, stripH, cornerRadius);
        ctx.fillStyle = p.surface;
        ctx.fill();
        ctx.strokeStyle = cardAccents.betrayal;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = cardAccents.betrayal;
        ctx.font = `bold ${Math.round(14 * sansScale)}px ${sansFont}`;
        ctx.fillText(`GAMEMAKER INTERFERENCE (${story.gamemakerLog.length})`, gx + 22, currentSectionY + 32);

        ctx.fillStyle = p.textSecondary;
        ctx.font = `${Math.round(15 * sansScale)}px ${sansFont}`;
        const previewLines = story.gamemakerLog.slice(0, 2);
        previewLines.forEach((entry, idx) => {
          wrapCanvasText(ctx, `· ${entry}`, gx + 22, currentSectionY + 62 + idx * 26, gw - 44, 22, 1);
        });
      }

      currentSectionY += stripH + 24;
    }

    // Bottom Awards strip (with winner mini-portraits)
    const awardsY = currentSectionY + 6;
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(76, awardsY);
    ctx.lineTo(1124, awardsY);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = p.accent;
    ctx.font = `bold ${Math.round(18 * displayScale)}px ${displayFont}`;
    ctx.fillText('HONORABLE MENTIONS & CAPITOL AWARDS', 76, awardsY + 42);

    story.topTrophies.forEach((award, idx) => {
      const ay = awardsY + 66 + idx * 58;
      drawRoundedRect(ctx, 76, ay, 1048, 46, Math.min(cornerRadius, 8));
      ctx.fillStyle = p.surfaceAlt;
      ctx.fill();
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 1;
      ctx.stroke();

      const leadWinner = award.winners[0];
      const leadSnap = leadWinner
        ? story.resolveSnap(leadWinner.tributeId, leadWinner.tributeName)
        : null;

      let awardLeftX = 96;
      if (leadSnap) {
        drawCanvasPortrait(ctx, {
          cx: 106,
          cy: ay + 23,
          radius: 16,
          img: loadedPortraits.get(leadSnap.id) ?? null,
          name: leadSnap.name,
          borderColor: p.accent,
          bgColor: p.bg,
          textColor: p.textStrong,
          accentColor: leadSnap.nameColor,
          grayscale: !leadSnap.alive,
        });
        awardLeftX = 134;
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = p.textStrong;
      ctx.font = `bold ${Math.round(17 * sansScale)}px ${sansFont}`;
      const labelText = `${award.name}:`;
      ctx.fillText(labelText, awardLeftX, ay + 29);

      const labelW = Math.min(340, Math.max(240, ctx.measureText(labelText).width + 20));
      const winnersText = award.winners
        .slice(0, 2)
        .map((w) => `${w.tributeName} (${w.headlineStat})`)
        .join(', ');
      ctx.fillStyle = p.textSecondary;
      ctx.font = `${Math.round(17 * sansScale)}px ${sansFont}`;
      wrapCanvasText(
        ctx,
        winnersText,
        awardLeftX + labelW,
        ay + 29,
        1104 - (awardLeftX + labelW),
        22,
        1
      );
    });

    // Footer edition stamp
    ctx.textAlign = 'center';
    ctx.fillStyle = p.textDim;
    ctx.font = `${Math.round(13 * monoScale)}px ${monoFont}`;
    ctx.fillText(
      `THE CAPITOL GAZETTE  ·  ${story.theme.name.toUpperCase()}  ·  EDITION THEME: ${siteTheme.name.toUpperCase()}`,
      600,
      canvas.height - 64
    );

    const link = document.createElement('a');
    link.download = `capitol-gazette-day-${page.dayNumber}-${siteTheme.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#121820] border-2 border-[#D4AF37]/45 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Action Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-[#121820]/95 border-b border-[#2A3441]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
            <Newspaper className="w-4 h-4" />
            <span>Visual Story Recap</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPoster}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0F1419] text-xs font-bold hover:bg-[#E5C158] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              {downloaded ? 'Saved Gazette PNG' : 'Download Gazette PNG'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2631] cursor-pointer"
              aria-label="Close Story Recap"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Broadsheet Editorial Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Masthead */}
          <div className="text-center border-y border-[#D4AF37]/40 py-5 space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37]">
              Official Panem Broadcast Edition · {story.theme.name}
              {page.isFullVictorQuell ? ' · All-Star Victor Quell' : ''}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-[#F8FAFC]">
              THE CAPITOL GAZETTE
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-[#94A3B8]">
              <span>{page.dayNumber} Days in Arena</span>
              <span>·</span>
              <span>{page.rosterSnapshot.length} Tributes</span>
              <span>·</span>
              <span>{story.totalDeaths} Fallen</span>
              <span>·</span>
              <span>{(page.allBetrayals ?? []).length} Betrayals</span>
              <span>·</span>
              <span>{(page.allRomances ?? []).length} Romances</span>
              {story.bloodMoonCount > 0 && (
                <>
                  <span>·</span>
                  <span className="text-[#FCA5A5]">
                    {story.bloodMoonCount} Blood Moon{story.bloodMoonCount === 1 ? '' : 's'}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Front Page Victor Headline */}
          <div className="bg-[#181F26] border border-[#D4AF37]/35 rounded-xl p-6 text-center space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              <Crown className="w-4 h-4" />
              <span>
                {page.isFullVictorQuell ? 'All-Star Victor Quell Exclusive' : 'Front Page Exclusive'}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FDE68A] leading-tight">
              {story.headline}
            </h3>
            <p className="text-sm text-[#CBD5E1] max-w-2xl mx-auto leading-relaxed">
              {page.victors?.resolutionText ?? page.subtitle}
            </p>
            {story.victors.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                {story.victors.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center gap-3.5 px-4 py-3 rounded-lg bg-[#0F1419] border border-[#D4AF37]/45 text-left"
                  >
                    <TributeAvatar
                      src={v.avatarUrl}
                      name={v.name}
                      nameColor={v.nameColor}
                      size="md"
                      showFallback
                      className="ring-2 ring-[#D4AF37]/70"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#F8FAFC]">
                        {v.name}{' '}
                        <span className="text-xs font-mono text-[#D4AF37]">D{v.district}</span>
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[#94A3B8]">
                        {v.kills} {v.kills === 1 ? 'kill' : 'kills'} · {v.powerName ?? v.weaponName} · Pop{' '}
                        {v.popularity}
                        {v.trainingScore !== undefined ? ` · Score ${v.trainingScore}/12` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {story.victorInterviewQuote && (
              <p className="text-xs italic text-[#FDE68A]/90 max-w-2xl mx-auto pt-1">
                &ldquo;{story.victorInterviewQuote}&rdquo;
              </p>
            )}
          </div>

          {/* 4-Panel Newspaper Feature Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Top Killer */}
            <div className="bg-[#181F26] border border-[#2A3441] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F87171]">
                <Swords className="w-4 h-4" />
                <span>Deadliest Contender</span>
              </div>
              {story.topKiller ? (
                <>
                  <div className="flex items-center gap-3">
                    <TributeAvatar
                      src={story.topKiller.avatarUrl}
                      name={story.topKiller.name}
                      nameColor={story.topKiller.nameColor}
                      size="sm"
                      grayscale={!story.topKiller.alive}
                      showFallback
                      className="ring-1 ring-[#F87171]/70 shrink-0"
                    />
                    <div className="font-display text-lg font-bold text-[#F8FAFC] leading-tight">
                      {story.topKiller.name}{' '}
                      <span className="text-xs font-mono text-[#94A3B8]">
                        (D{story.topKiller.district}) · {story.topKiller.kills} Kills
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Claimed the lives of{' '}
                    <span className="text-[#E6ECF2]">
                      {story.topKiller.killedNames.join(', ')}
                    </span>
                    .
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  No tribute recorded a direct kill—the arena itself claimed the fallen.
                </p>
              )}
            </div>

            {/* Biggest Betrayal */}
            <div className="bg-[#181F26] border border-[#2A3441] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                <Skull className="w-4 h-4" />
                <span>Most Shocking Betrayal</span>
              </div>
              {story.biggestBetrayal ? (
                <>
                  <div className="flex items-center gap-3">
                    {story.betrayerSnap && (
                      <TributeAvatar
                        src={story.betrayerSnap.avatarUrl}
                        name={story.betrayerSnap.name}
                        nameColor={story.betrayerSnap.nameColor}
                        size="sm"
                        grayscale={!story.betrayerSnap.alive}
                        showFallback
                        className="ring-1 ring-[#F59E0B]/70 shrink-0"
                      />
                    )}
                    <div className="font-display text-lg font-bold text-[#F8FAFC] leading-tight">
                      {story.biggestBetrayal.betrayerName}{' '}
                      <span className="text-xs font-mono text-[#94A3B8]">
                        · {story.biggestBetrayal.phaseLabel}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {story.biggestBetrayal.summary}
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  No major alliance betrayals shook the Capitol broadcast this Games.
                </p>
              )}
            </div>

            {/* Greatest Romance / Scandal */}
            <div className="bg-[#181F26] border border-[#2A3441] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F472B6]">
                <Heart className="w-4 h-4" />
                <span>Greatest Romance & Scandal</span>
              </div>
              {story.topRomance ? (
                <>
                  <div className="flex items-center gap-3">
                    {(story.romanceASnap || story.romanceBSnap) && (
                      <div className="flex items-center -space-x-2 shrink-0">
                        {story.romanceASnap && (
                          <TributeAvatar
                            src={story.romanceASnap.avatarUrl}
                            name={story.romanceASnap.name}
                            nameColor={story.romanceASnap.nameColor}
                            size="sm"
                            grayscale={!story.romanceASnap.alive}
                            showFallback
                            className="ring-2 ring-[#181F26]"
                          />
                        )}
                        {story.romanceBSnap && (
                          <TributeAvatar
                            src={story.romanceBSnap.avatarUrl}
                            name={story.romanceBSnap.name}
                            nameColor={story.romanceBSnap.nameColor}
                            size="sm"
                            grayscale={!story.romanceBSnap.alive}
                            showFallback
                            className="ring-2 ring-[#181F26]"
                          />
                        )}
                      </div>
                    )}
                    <div className="font-display text-lg font-bold text-[#F8FAFC] leading-tight">
                      {story.topRomance.tributeAName} &amp; {story.topRomance.tributeBName}
                    </div>
                  </div>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Sparked on {story.topRomance.startedPhaseLabel}
                    {story.topRomance.endedPhaseLabel
                      ? ` and ended on ${story.topRomance.endedPhaseLabel}.`
                      : ' and endured until the end.'}{' '}
                    {story.topRomance.specialScenarios?.[0]?.detail ?? ''}
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  No romantic entanglements bloomed inside the arena.
                </p>
              )}
            </div>

            {/* Turning Point */}
            <div className="bg-[#181F26] border border-[#2A3441] rounded-xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                <Flame className="w-4 h-4" />
                <span>Turning Point of the Games</span>
              </div>
              {story.deadliestEvent ? (
                <>
                  <div className="font-display text-lg font-bold text-[#F8FAFC]">
                    {story.deadliestEvent.name}{' '}
                    <span className="text-xs font-mono text-[#94A3B8]">
                      · {story.deadliestEvent.phaseLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Claimed {story.deadliestEvent.deathsCount}{' '}
                    {story.deadliestEvent.deathsCount === 1 ? 'tribute' : 'tributes'}
                    {story.deadliestEvent.deadTributeNames.length > 0
                      ? ` (${story.deadliestEvent.deadTributeNames.join(', ')})`
                      : ''}
                    .
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  A grueling {page.dayNumber}-day survival struggle decided by tribute clashes and
                  endurance.
                </p>
              )}
            </div>
          </div>

          {/* Blood Moon & Gamemaker Chronicle Notes (when applicable) */}
          {(story.bloodMoonCount > 0 || story.gamemakerLog.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {story.bloodMoonCount > 0 && (
                <div className="bg-[#181F26] border border-[#EF4444]/40 rounded-xl p-5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FCA5A5]">
                    <Moon className="w-4 h-4 text-[#EF4444]" />
                    <span>Blood Moon Chronicles</span>
                  </div>
                  <div className="font-display text-lg font-bold text-[#F8FAFC]">
                    {story.bloodMoonCount} Blood Moon{story.bloodMoonCount === 1 ? '' : 's'} ·{' '}
                    <span className="text-sm font-mono text-[#FCA5A5]">
                      {story.bloodMoonKills} {story.bloodMoonKills === 1 ? 'Kill' : 'Kills'}
                    </span>
                  </div>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {story.direWolvesSlain > 0
                      ? `${story.direWolvesSlain} ${
                          story.direWolvesSlain === 1
                            ? `${story.theme.hostileWildlife.bloodMoonApex.name} was`
                            : `${story.theme.hostileWildlife.bloodMoonApex.plural} were`
                        } felled under the crimson sky${
                          story.direSlayers.length > 0
                            ? ` by ${story.direSlayers.map((s) => s.name).join(', ')}`
                            : ''
                        }.`
                      : 'Predators ran rabid under the red moon, pushing morality and sanity to the brink.'}
                  </p>
                </div>
              )}

              {story.gamemakerLog.length > 0 && (
                <div className="bg-[#181F26] border border-[#F59E0B]/40 rounded-xl p-5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                    <Radio className="w-4 h-4 text-[#F59E0B]" />
                    <span>Gamemaker Interference ({story.gamemakerLog.length})</span>
                  </div>
                  <ul className="space-y-1 text-xs text-[#CBD5E1]">
                    {story.gamemakerLog.slice(0, 5).map((item, i) => (
                      <li key={i} className="truncate">
                        · {item}
                      </li>
                    ))}
                    {story.gamemakerLog.length > 5 && (
                      <li className="text-[#94A3B8]">
                        +{story.gamemakerLog.length - 5} more Capitol interventions
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Capitol Awards Digest */}
          {story.topTrophies.length > 0 && (
            <div className="bg-[#181F26] border border-[#2A3441] rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                <Award className="w-4 h-4" />
                <span>Capitol Awards Digest</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {story.topTrophies.map((award) => {
                  const leadWinner = award.winners[0];
                  const leadSnap = leadWinner
                    ? story.resolveSnap(leadWinner.tributeId, leadWinner.tributeName)
                    : null;
                  return (
                    <div
                      key={award.id}
                      className="p-3 rounded-lg bg-[#0F1419] border border-[#2A3441] flex items-center gap-3"
                    >
                      {leadSnap && (
                        <TributeAvatar
                          src={leadSnap.avatarUrl}
                          name={leadSnap.name}
                          nameColor={leadSnap.nameColor}
                          size="xs"
                          grayscale={!leadSnap.alive}
                          showFallback
                          className="shrink-0"
                        />
                      )}
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-bold text-[#FDE68A] truncate">{award.name}</div>
                        <div className="text-xs text-[#CBD5E1] truncate">
                          {award.winners
                            .slice(0, 2)
                            .map((w) => `${w.tributeName} (${w.headlineStat})`)
                            .join(', ')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
