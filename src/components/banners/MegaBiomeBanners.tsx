import React from 'react';
import {
  MEGA_BANNER_SCENES,
  MEGA_BIOME_BANNER_KEYS,
} from '../../engine/biomes';
import type { BannerStyle } from '../../engine/bannerStyle';
import type {
  MegaSceneMotif,
} from '../../engine/biomes/biomeBuilder';

const MEGA_KEY_SET: ReadonlySet<string> = new Set(MEGA_BIOME_BANNER_KEYS);

export function isMegaBiomeBannerKey(key: string): boolean {
  return MEGA_KEY_SET.has(key) || key.includes('godzilla_tokyo');
}

/** Deterministic PRNG (Mulberry32) */
function makeRng(seed: number) {
  let s = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic hash from banner key so every single banner gets unique composition & palette variation */
function hashKey(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/** Blend two hex colors by ratio t in [0,1] */
function mixHex(hexA: string, hexB: string, t: number): string {
  const parse = (h: string) => {
    const clean = h.replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(r1 + (r2 - r1) * t);
  const g = clamp(g1 + (g2 - g1) * t);
  const b = clamp(b1 + (b2 - b1) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/** Render iconic Godzilla silhouette (always visible in Tokyo location backgrounds or clashes) */
function renderGodzillaSilhouette(
  x: number,
  y: number,
  scale: number,
  flip: boolean,
  bodyColor: string,
  plateColor: string,
  burning = false
): React.ReactNode {
  const dir = flip ? -scale : scale;
  return (
    <g transform={`translate(${x},${y}) scale(${dir},${scale})`}>
      {/* Massive tail & torso */}
      <path
        d="M-190,145 Q-115,135 -68,75 L-42,-15 L-24,-85 L18,-105 L56,-92 L62,-68 L28,-62 L44,-12 L68,22 L42,42 L52,145 L-52,145 L-62,92 Q-122,148 -190,145 Z"
        fill={bodyColor}
      />
      {/* Iconic jagged dorsal fins */}
      {[
        [-48, -68, 22],
        [-58, -38, 30],
        [-64, -2, 34],
        [-68, 34, 28],
        [-76, 68, 22],
        [-94, 96, 16],
      ].map(([dx, dy, sz], i) => (
        <polygon
          key={i}
          points={`${dx},${dy} ${dx - sz},${dy - sz * 0.45} ${dx - sz * 0.3},${dy + sz * 0.55}`}
          fill={plateColor}
          opacity={burning ? 0.98 : 0.88}
        />
      ))}
      {/* Glowing eye */}
      <circle cx="28" cy="-86" r="4" fill={burning ? '#FEF08A' : plateColor} />
      {burning && (
        <g stroke="#F97316" strokeWidth="4" opacity="0.85">
          <path d="M-20,-20 L18,-4 L-10,22" fill="none" />
          <path d="M-32,35 L16,52 L-18,86" fill="none" />
          <path d="M-4,70 L32,102" fill="none" />
        </g>
      )}
    </g>
  );
}

/** Render specific Guest Kaiju silhouette for Godzilla Tokyo arrivals & Godzilla vs [Kaiju] clashes */
function renderGuestKaiju(
  kaijuId: string,
  x: number,
  y: number,
  scale: number,
  accent: string,
  accent2: string
): React.ReactNode {
  switch (kaijuId) {
    case 'ghidorah':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          {/* Massive golden bat-like wings */}
          <path d="M0,10 L-195,-110 L-155,40 L-60,35 Z" fill="#B45309" stroke="#FDE047" strokeWidth="3" />
          <path d="M0,10 L195,-110 L155,40 L60,35 Z" fill="#B45309" stroke="#FDE047" strokeWidth="3" />
          {/* Three serpentine necks & horned dragon heads */}
          <path d="M-15,20 Q-75,-60 -90,-118 L-65,-125 Q-45,-65 -8,10 Z" fill="#D97706" />
          <path d="M0,20 Q0,-75 0,-138 L22,-136 Q18,-68 12,15 Z" fill="#F59E0B" />
          <path d="M15,20 Q75,-60 95,-112 L75,-122 Q50,-65 18,10 Z" fill="#D97706" />
          {/* Gravity lightning bolts */}
          <polyline points="-80,-118 -135,-70 -105,-40 -165,25" fill="none" stroke="#FEF08A" strokeWidth="4" />
          <polyline points="85,-114 140,-60 115,-25 170,35" fill="none" stroke="#FEF08A" strokeWidth="4" />
          <ellipse cx="0" cy="48" rx="46" ry="52" fill="#92400E" />
        </g>
      );
    case 'mothra':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          {/* Luminous stained-glass moth wings */}
          <path d="M0,0 C-95,-125 -225,-75 -210,18 C-195,95 -95,88 0,24 Z" fill="#F59E0B" stroke="#38BDF8" strokeWidth="4" opacity="0.92" />
          <path d="M0,0 C95,-125 225,-75 210,18 C195,95 95,88 0,24 Z" fill="#F59E0B" stroke="#38BDF8" strokeWidth="4" opacity="0.92" />
          <circle cx="-118" cy="-12" r="28" fill="#1E3A8A" stroke="#FEF08A" strokeWidth="4" />
          <circle cx="118" cy="-12" r="28" fill="#1E3A8A" stroke="#FEF08A" strokeWidth="4" />
          <ellipse cx="0" cy="14" rx="22" ry="54" fill="#451A03" />
          <circle cx="-8" cy="-26" r="6" fill="#38BDF8" />
          <circle cx="8" cy="-26" r="6" fill="#38BDF8" />
        </g>
      );
    case 'mechagodzilla':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M-56,135 L-44,-15 L-28,-95 L32,-95 L42,-58 L18,-50 L46,-8 L56,135 Z" fill="#475569" stroke="#CBD5E1" strokeWidth="3.5" />
          {/* Crimson cyber visor & glowing chest plasma cannon */}
          <rect x="-12" y="-82" width="38" height="10" rx="2" fill="#EF4444" />
          <circle cx="0" cy="2" r="18" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="3" />
          <line x1="28" y1="-77" x2="210" y2="-45" stroke="#EF4444" strokeWidth="5" opacity="0.85" />
        </g>
      );
    case 'rodan':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M0,-10 L-220,-65 L-135,38 L0,18 L135,38 L220,-65 Z" fill="#7F1D1D" stroke="#F97316" strokeWidth="4" />
          <polygon points="-14,-10 0,-68 24,-10" fill="#991B1B" />
          <polygon points="8,-48 64,-34 12,-24" fill="#F97316" />
          <circle cx="14" cy="-38" r="4.5" fill="#FEF08A" />
        </g>
      );
    case 'anguirus':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M-135,105 Q-75,-35 28,-25 Q105,-18 135,62 L135,115 L-135,115 Z" fill="#57534E" stroke="#D6D3D1" strokeWidth="3" />
          {[-85, -50, -15, 20, 55, 85].map((sx, i) => (
            <polygon key={i} points={`${sx},-15 ${sx + 10},-52 ${sx + 22},-12`} fill="#F59E0B" />
          ))}
          <polygon points="118,32 162,18 136,52" fill="#E7E5E4" />
        </g>
      );
    case 'gigan':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M-45,130 L-35,-25 L-18,-95 L22,-95 L38,-20 L50,130 Z" fill="#1E293B" stroke="#FACC15" strokeWidth="3" />
          <rect x="-12" y="-82" width="32" height="11" fill="#EF4444" />
          {/* Twin scythe hook arms & chest buzzsaw */}
          <path d="M-38,-5 L-115,-55 L-92,-12 Z" fill="#CBD5E1" />
          <path d="M38,-5 L115,-55 L92,-12 Z" fill="#CBD5E1" />
          <line x1="0" y1="-15" x2="0" y2="62" stroke="#FACC15" strokeWidth="8" strokeDasharray="8 6" />
        </g>
      );
    case 'king_kong':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M-78,135 L-88,10 L-58,-52 L-24,-96 L28,-96 L58,-52 L92,8 L74,135 Z" fill="#291D15" stroke="#78350F" strokeWidth="3" />
          {/* Glowing dorsal battle axe */}
          <line x1="72" y1="35" x2="128" y2="-92" stroke="#92400E" strokeWidth="8" />
          <polygon points="108,-98 158,-72 132,-38 92,-62" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.5" />
          <circle cx="-10" cy="-76" r="4" fill="#F59E0B" />
          <circle cx="12" cy="-76" r="4" fill="#F59E0B" />
        </g>
      );
    case 'hedorah':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <path d="M-110,135 Q-118,22 -72,-35 Q-45,-105 8,-98 Q68,-92 84,-25 Q125,35 110,135 Z" fill="#1C1917" stroke="#A3E635" strokeWidth="3" />
          <ellipse cx="-24" cy="-36" rx="18" ry="11" fill="#EF4444" />
          <ellipse cx="26" cy="-36" rx="18" ry="11" fill="#EF4444" />
          <circle cx="-24" cy="-36" r="5" fill="#FACC15" />
          <circle cx="26" cy="-36" r="5" fill="#FACC15" />
        </g>
      );
    case 'biollante':
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          {/* Giant toothed rose-vine tendrils */}
          <path d="M-140,135 Q-95,10 0,-30 Q95,10 140,135 Z" fill="#14532D" />
          <path d="M-38,-25 Q-140,-95 -170,-35" fill="none" stroke="#22C55E" strokeWidth="10" />
          <path d="M38,-25 Q140,-95 170,-35" fill="none" stroke="#22C55E" strokeWidth="10" />
          <circle cx="0" cy="48" r="36" fill="#F97316" opacity="0.9" />
          {/* Fanged croc-rose jaws */}
          <polygon points="-58,-52 0,-112 58,-52 0,-18" fill="#166534" stroke="#F43F5E" strokeWidth="4" />
          <circle cx="-18" cy="-68" r="5" fill="#FACC15" />
          <circle cx="18" cy="-68" r="5" fill="#FACC15" />
        </g>
      );
    default:
      return (
        <g transform={`translate(${x},${y}) scale(${scale})`}>
          <polygon points="-85,130 -45,-80 0,-120 45,-80 85,130" fill={accent2} stroke={accent} strokeWidth="4" />
        </g>
      );
  }
}

/** Special dedicated renderer for ALL Godzilla (Tokyo) banners */
function renderGodzillaBannerScene(
  key: string,
  accent: string,
  accent2: string,
  ground: string,
  seed: number,
  isRealistic: boolean
): React.ReactNode {
  const rng = makeRng(seed);
  // Distinct Tokyo district skylines per banner so every single banner has unique framing
  const towers = Array.from({ length: 14 }, (_, i) => {
    const x = i * 88 + (rng() - 0.5) * 18;
    const w = 44 + rng() * 34;
    const h = 80 + rng() * 140;
    return { x, w, h, lit: i % 2 === 0 };
  });

  const isVs = key.includes('_vs_');
  const isArrival = key.includes('_arrival_');
  const isRampage = key.includes('_rampage');
  const isDestoroyah = key.includes('destoroyah');
  const isSpace = key.includes('spacegodzilla');
  const isOxygen = key.includes('oxygen_destroyer');
  const isBurning = key.includes('burning_godzilla');

  const extractKaijuId = () => {
    const ids = ['ghidorah', 'mothra', 'mechagodzilla', 'rodan', 'anguirus', 'gigan', 'king_kong', 'hedorah', 'biollante'];
    return ids.find((id) => key.includes(id)) ?? 'ghidorah';
  };

  return (
    <g>
      {/* Unique Tokyo district foreground/midground skyline */}
      {towers.map((t, i) => (
        <g key={i}>
          <rect x={t.x} y={340 - t.h} width={t.w} height={t.h + 70} fill={ground} opacity={0.74 + (i % 3) * 0.08} />
          <rect x={t.x + 8} y={352 - t.h} width={t.w - 16} height="4" fill={t.lit ? accent : accent2} opacity="0.7" />
        </g>
      ))}
      {/* Iconic Tokyo Tower spire shifted per location */}
      <g transform={`translate(${170 + ((seed % 5) * 195)}, 105)`} stroke={accent2} strokeWidth="3" fill="none" opacity="0.82">
        <polygon points="0,0 -28,225 28,225" />
        <line x1="-18" y1="140" x2="18" y2="140" />
        <line x1="-10" y1="75" x2="10" y2="75" />
      </g>

      {isVs ? (
        <g>
          {/* Epic Godzilla vs Guest Kaiju Clash */}
          {renderGodzillaSilhouette(310, 235, 1.15, false, '#0B1220', '#38BDF8', false)}
          {/* Atomic breath beam clash */}
          <polygon points="365,142 735,165 735,195 365,165" fill="#38BDF8" opacity={isRealistic ? 0.65 : 0.85} />
          <circle cx="600" cy="175" r="56" fill="#E0F2FE" opacity="0.55" />
          {renderGuestKaiju(extractKaijuId(), 865, 225, 1.05, accent, accent2)}
        </g>
      ) : isArrival ? (
        <g>
          {/* Guest Kaiju Arrival descending over Tokyo */}
          {renderGuestKaiju(extractKaijuId(), 620, 195, 1.28, accent, accent2)}
          <circle cx="620" cy="185" r="145" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="16 12" opacity="0.45" />
        </g>
      ) : isRampage ? (
        <g>
          {renderGodzillaSilhouette(485, 225, 1.38, false, '#0B1220', '#38BDF8', false)}
          <polygon points="565,105 1200,25 1200,155 565,135" fill="#38BDF8" opacity="0.82" />
          <polygon points="565,112 1200,62 1200,115 565,126" fill="#FFFFFF" opacity="0.72" />
        </g>
      ) : isDestoroyah ? (
        <g>
          <path d="M410,330 L495,125 L600,62 L705,125 L790,330 Z" fill="#450A0A" stroke="#EF4444" strokeWidth="4" />
          <polygon points="600,62 290,20 455,190" fill="#7F1D1D" opacity="0.92" />
          <polygon points="600,62 910,20 745,190" fill="#7F1D1D" opacity="0.92" />
          <polygon points="588,64 600,8 612,64" fill="#FACC15" />
        </g>
      ) : isSpace ? (
        <g>
          {[140, 260, 410, 770, 910, 1030].map((cx, i) => (
            <polygon key={i} points={`${cx},340 ${cx + 34},${70 + (i % 3) * 42} ${cx + 68},340`} fill="#C084FC" opacity="0.82" />
          ))}
          {renderGodzillaSilhouette(610, 232, 1.25, false, '#1E1142', '#E879F9', false)}
        </g>
      ) : isOxygen ? (
        <g>
          <circle cx="600" cy="285" r="215" fill="#22D3EE" opacity="0.35" stroke="#BAE6FD" strokeWidth="5" />
          <circle cx="600" cy="285" r="128" fill="#E0F2FE" opacity="0.65" />
          <rect x="0" y="295" width="1200" height="105" fill="#082F49" opacity="0.82" />
        </g>
      ) : isBurning ? (
        <g>
          {renderGodzillaSilhouette(600, 225, 1.42, false, '#260805', '#FACC15', true)}
          <circle cx="600" cy="215" r="185" fill="#F97316" opacity="0.22" />
        </g>
      ) : (
        <g>
          {/* All 4 Tokyo locations ALWAYS feature Godzilla visibly towering in the background */}
          {renderGodzillaSilhouette(
            260 + ((seed % 3) * 330),
            245,
            0.95 + (seed % 2) * 0.14,
            seed % 2 === 1,
            '#0B1324',
            '#38BDF8',
            false
          )}
        </g>
      )}
      <rect x="0" y="330" width="1200" height="70" fill={ground} />
    </g>
  );
}

/**
 * 22 COMPLETELY UNIQUE FULL-SCENE ARCHITECTURAL & ENVIRONMENTAL COMPOSITIONS.
 * Every single banner inside a biome gets its OWN distinct camera composition,
 * terrain layout, architecture, and horizon — NEVER reusing a shared biome backdrop!
 */
function renderUniqueSceneComposition(
  motif: MegaSceneMotif,
  category: 'location' | 'event' | 'final',
  accent: string,
  accent2: string,
  ground: string,
  seed: number,
  isRealistic: boolean
): React.ReactNode {
  const rng = makeRng(seed);
  const gMid = mixHex(ground, accent, 0.16);
  const gFar = mixHex(ground, accent2, 0.24);
  const gDark = mixHex(ground, '#05070B', 0.45);
  const flip = seed % 2 === 1;
  const shift = ((seed % 9) - 4) * 24;

  // Pick a distinct scene composition based on motif + category + seed offset so NO two banners share layout
  switch (motif) {
    case 'hub_citadel':
      return (
        <g>
          {/* Grand central ceremonial arena plaza with monumental spire & tiered steps */}
          <path d={`M0,255 L210,${175 + shift * 0.2} L430,235 L600,145 L770,235 L990,${170 - shift * 0.2} L1200,250 L1200,400 L0,400 Z`} fill={gFar} opacity="0.58" />
          {/* Grand central monument / Cornucopia citadel */}
          <g transform={`translate(${600 + shift * 0.5},0)`}>
            <polygon points="-155,315 -95,120 95,120 155,315" fill={gMid} />
            <polygon points="-78,125 0,42 78,125" fill={accent} opacity="0.88" />
            <path d="M-46,315 L-46,205 A46,46 0 0,1 46,205 L46,315 Z" fill={accent2} opacity="0.35" stroke={accent} strokeWidth="3" />
            <line x1="-195" y1="315" x2="195" y2="315" stroke={accent} strokeWidth="4" />
          </g>
          {/* Flanking colonnade pillars */}
          {[-420, -310, 310, 420].map((dx, i) => (
            <g key={i} transform={`translate(${600 + dx},0)`}>
              <rect x="-18" y="185" width="36" height="145" fill={gDark} />
              <rect x="-24" y="176" width="48" height="12" fill={accent} opacity="0.75" />
            </g>
          ))}
          <ellipse cx="600" cy="345" rx="460" ry="38" fill={gDark} stroke={accent} strokeWidth="2.5" strokeOpacity="0.45" />
        </g>
      );

    case 'forest_grove':
      return (
        <g>
          {/* Deep perspective woodland corridor / canopy cathedral */}
          <path d="M0,240 Q320,175 600,235 Q880,170 1200,238 L1200,400 L0,400 Z" fill={gFar} opacity="0.65" />
          {/* Volumetric clearing rays */}
          <polygon points={`${480 + shift},0 ${660 + shift},0 ${790 + shift},340 ${380 + shift},340`} fill={accent} opacity={isRealistic ? 0.18 : 0.14} />
          {/* Towering multi-depth trunks & crowns framing left and right */}
          {[40, 145, 255, 360, 810, 915, 1025, 1130].map((x, i) => {
            const w = 26 + (i % 3) * 14;
            const cy = 92 + ((i * 37 + seed) % 70);
            return (
              <g key={i}>
                <rect x={x} y={cy} width={w} height={340 - cy} fill={i % 2 === 0 ? gDark : gMid} />
                <circle cx={x + w / 2} cy={cy} r={54 + (i % 3) * 18} fill={i % 2 === 0 ? gMid : gFar} />
                <circle cx={x + w / 2} cy={cy - 18} r={22} fill={accent2} opacity="0.32" />
              </g>
            );
          })}
          {/* Winding forest trail */}
          <path d="M495,400 Q560,320 600,265 Q640,320 710,400 Z" fill={accent} opacity="0.24" />
        </g>
      );

    case 'field_expanse':
      return (
        <g>
          {/* Sweeping open plains vista with dramatic low horizon & distant landmark */}
          <circle cx={flip ? 280 : 920} cy="118" r="58" fill={accent} opacity="0.82" />
          <path d="M0,228 Q260,188 540,226 Q860,180 1200,224 L1200,400 L0,400 Z" fill={gFar} opacity="0.72" />
          <path d="M0,272 Q340,236 690,278 Q970,248 1200,270 L1200,400 L0,400 Z" fill={gMid} />
          {/* Distant horizon monoliths / ruins / watchtowers */}
          {[220, 480, 740, 960].map((x, i) => (
            <polygon
              key={i}
              points={`${x + shift * 0.4},248 ${x + 14 + shift * 0.4},${170 + (i % 3) * 20} ${x + 34 + shift * 0.4},248`}
              fill={gDark}
              opacity="0.78"
            />
          ))}
          <path d="M0,316 Q400,290 800,322 T1200,310 L1200,400 L0,400 Z" fill={gDark} />
          {/* Foreground windswept reeds/ridges */}
          {Array.from({ length: 18 }).map((_, i) => (
            <line
              key={i}
              x1={35 + i * 66}
              y1="400"
              x2={45 + i * 66 + (flip ? -14 : 14)}
              y2={315 + (i % 4) * 14}
              stroke={i % 2 === 0 ? accent : accent2}
              strokeWidth="3"
              opacity="0.6"
            />
          ))}
        </g>
      );

    case 'water_basin':
      return (
        <g>
          {/* Dramatic cliff-ringed waterfront / harbor / lagoon with mirror reflection */}
          <path d="M0,155 L220,115 L360,215 L0,225 Z" fill={gDark} />
          <path d="M1200,145 L970,110 L820,215 L1200,225 Z" fill={gDark} />
          <path d="M310,222 L475,155 L615,198 L755,148 L885,222 Z" fill={gFar} opacity="0.7" />
          {/* Shimmering reflective water expanse */}
          <rect x="0" y="218" width="1200" height="182" fill={gMid} />
          <rect x="0" y="218" width="1200" height="182" fill={accent2} opacity="0.18" />
          {/* Luminous sun/moon reflection column on water */}
          <circle cx={600 + shift} cy="130" r="44" fill={accent} opacity="0.88" />
          {[242, 268, 298, 332, 366].map((y, i) => (
            <line
              key={i}
              x1={510 + shift - i * 24}
              y1={y}
              x2={690 + shift + i * 24}
              y2={y}
              stroke={accent}
              strokeWidth={5 - i * 0.6}
              opacity={0.7 - i * 0.1}
            />
          ))}
          {/* Pier / shoreline rocks */}
          <polygon points="0,335 280,305 340,400 0,400" fill={gDark} />
          <polygon points="1200,330 920,300 860,400 1200,400" fill={gDark} />
        </g>
      );

    case 'fire_blaze':
      return (
        <g>
          {/* Infernal canyon wall of leaping flames & silhouetted charred ruins */}
          <path d="M0,255 L190,175 L390,235 L620,165 L840,225 L1040,170 L1200,245 L1200,400 L0,400 Z" fill={gDark} />
          {Array.from({ length: 14 }).map((_, i) => {
            const x = i * 92 - 20;
            const peak = 78 + Math.round(rng() * 115);
            return (
              <path
                key={i}
                d={`M${x},345 Q${x + 28},${peak} ${x + 56},210 Q${x + 82},${peak + 35} ${x + 108},345 Z`}
                fill={i % 2 === 0 ? accent : accent2}
                opacity="0.84"
              />
            );
          })}
          {/* Rising glowing embers */}
          {Array.from({ length: 24 }).map((_, i) => (
            <circle key={i} cx={rng() * 1200} cy={40 + rng() * 240} r={2 + rng() * 4} fill="#FEF08A" opacity="0.85" />
          ))}
          <path d="M0,325 Q300,295 600,330 T1200,318 L1200,400 L0,400 Z" fill={gDark} />
        </g>
      );

    case 'storm_lightning':
      return (
        <g>
          {/* Dramatic brooding supercell cloudbank with forked lightning strikes hitting peaks */}
          {[160, 390, 620, 860, 1060].map((x, i) => (
            <ellipse key={i} cx={x} cy={78 + (i % 2) * 28} rx="210" ry="68" fill={gDark} opacity="0.82" />
          ))}
          {/* Forked lightning bolts */}
          {[260 + shift, 610 + shift, 920 - shift].map((x, i) => (
            <g key={i}>
              <polyline
                points={`${x},45 ${x - 42},132 ${x + 28},168 ${x - 32},285`}
                fill="none"
                stroke={i === 1 ? '#FFFFFF' : accent}
                strokeWidth={i === 1 ? 6 : 4}
              />
              <polyline
                points={`${x - 18},155 ${x + 52},220`}
                fill="none"
                stroke={accent2}
                strokeWidth="2.5"
              />
            </g>
          ))}
          <path d="M0,295 L180,220 L380,275 L610,210 L840,268 L1040,215 L1200,285 L1200,400 L0,400 Z" fill={gDark} />
        </g>
      );

    case 'ice_blizzard':
      return (
        <g>
          {/* Jagged glacial spire gorge battered by horizontal snow shear */}
          <path d="M0,275 L165,92 L320,248 L515,72 L705,235 L905,88 L1075,230 L1200,115 L1200,400 L0,400 Z" fill={gFar} />
          <path d="M0,310 L240,185 L450,290 L690,170 L940,285 L1200,195 L1200,400 L0,400 Z" fill={gMid} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="-60"
              y1={35 + i * 32}
              x2="1260"
              y2={95 + i * 32}
              stroke="#E0F2FE"
              strokeWidth={2 + (i % 3)}
              strokeDasharray={`${55 + (i % 4) * 24} 28`}
              opacity="0.52"
            />
          ))}
          <rect x="0" y="325" width="1200" height="75" fill={gDark} />
        </g>
      );

    case 'flood_wave':
    case 'abyssal_surge':
      return (
        <g>
          {/* Colossal curling tsunami wall towering over submerged architecture */}
          <path d={`M0,305 Q${220 + shift},35 ${560 + shift},135 Q${710 + shift},182 ${770 + shift},305 L1200,305 L1200,400 L0,400 Z`} fill={gMid} />
          <path d={`M${180 + shift},128 Q${380 + shift},45 ${585 + shift},126 Q${440 + shift},110 ${280 + shift},178 Z`} fill={accent} opacity="0.88" />
          {/* Sunken arches & spires poking through turbulent crest */}
          {[820, 945, 1060].map((x, i) => (
            <polygon key={i} points={`${x},315 ${x + 24},${165 + i * 28} ${x + 48},315`} fill={gDark} opacity="0.85" />
          ))}
          <path d="M0,318 Q280,278 560,318 T1120,310 L1200,318 L1200,400 L0,400 Z" fill={gDark} />
        </g>
      );

    case 'swarm_creatures':
    case 'sky_flock':
      return (
        <g>
          {/* Swirling darkened sky vortex filled with diving predatory winged swarms */}
          <ellipse cx={600 + shift} cy="128" rx="340" ry="92" fill={accent2} opacity="0.22" />
          <path d="M0,295 L230,235 L460,280 L690,225 L940,275 L1200,235 L1200,400 L0,400 Z" fill={gDark} />
          {Array.from({ length: 18 }).map((_, i) => {
            const x = 110 + ((i * 64 + seed * 19) % 980);
            const y = 48 + ((i * 41 + seed * 11) % 210);
            const s = 0.7 + (i % 4) * 0.28;
            return (
              <path
                key={i}
                transform={`translate(${x},${y}) scale(${s}) rotate(${(i % 5 - 2) * 11})`}
                d="M-24,5 Q-10,-14 0,-2 Q10,-14 24,5 Q10,-3 0,4 Q-10,-3 -24,5 Z"
                fill={i % 3 === 0 ? accent : gDark}
              />
            );
          })}
        </g>
      );

    case 'toxic_gas':
      return (
        <g>
          {/* Low-lying corrosive miasma valley with billowing noxious plumes & vents */}
          <path d="M0,245 L260,165 L520,235 L820,155 L1200,225 L1200,400 L0,400 Z" fill={gDark} />
          {[140, 380, 620, 860, 1080].map((x, i) => (
            <ellipse
              key={i}
              cx={x + shift * 0.4}
              cy={248 + (i % 2) * 34}
              rx={190 + (i % 3) * 35}
              ry={58 + (i % 2) * 18}
              fill={i % 2 === 0 ? accent : accent2}
              opacity="0.54"
            />
          ))}
          {Array.from({ length: 16 }).map((_, i) => (
            <circle key={i} cx={75 + i * 72} cy={170 + (i % 4) * 38} r={5 + (i % 3) * 4} fill={accent} opacity="0.72" />
          ))}
          <rect x="0" y="328" width="1200" height="72" fill={gDark} />
        </g>
      );

    case 'collapse_quake':
      return (
        <g>
          {/* Fractured chasm splitting right down the middle with falling monoliths */}
          <polygon points="0,120 340,145 455,280 515,400 0,400" fill={gMid} />
          <polygon points="1200,110 850,140 745,275 685,400 1200,400" fill={gMid} />
          <polygon points="455,280 745,275 685,400 515,400" fill={gDark} />
          {/* Glowing magma / rift cracks */}
          <polyline points="455,280 510,325 530,400" fill="none" stroke={accent} strokeWidth="5" />
          <polyline points="745,275 690,330 670,400" fill="none" stroke={accent2} strokeWidth="5" />
          {/* Tumbling architectural debris blocks */}
          {[490, 565, 635, 705].map((x, i) => (
            <rect
              key={i}
              x={x}
              y={115 + i * 44}
              width={32 + (i % 2) * 18}
              height={26 + (i % 3) * 12}
              fill={gDark}
              stroke={accent}
              strokeWidth="2"
              transform={`rotate(${22 + i * 28} ${x + 16} ${128 + i * 44})`}
            />
          ))}
        </g>
      );

    case 'laser_drones':
      return (
        <g>
          {/* High-security corridor with sweeping crimson/cyan scanner grids & airborne hunter drones */}
          <rect x="0" y="315" width="1200" height="85" fill={gDark} />
          {[180, 460, 740, 1020].map((x, i) => (
            <g key={i}>
              <polygon points={`${x + shift * 0.4},118 ${x - 105},330 ${x + 105},330`} fill={i % 2 === 0 ? accent : accent2} opacity="0.22" />
              <ellipse cx={x + shift * 0.4} cy="112" rx="40" ry="13" fill={gDark} stroke={accent} strokeWidth="3" />
              <circle cx={x + shift * 0.4} cy="112" r="5" fill={accent2} />
            </g>
          ))}
          {/* Crossing security beam lines */}
          <line x1="0" y1="220" x2="1200" y2="275" stroke={accent} strokeWidth="2.5" opacity="0.7" />
          <line x1="0" y1="275" x2="1200" y2="215" stroke={accent2} strokeWidth="2.5" opacity="0.7" />
        </g>
      );

    case 'gravity_warp':
    case 'magic_vortex':
      return (
        <g>
          {/* Shattered floating islands spiraling around a central dimensional vortex */}
          <circle cx={600 + shift} cy="185" r="138" fill={accent} opacity="0.18" />
          <circle cx={600 + shift} cy="185" r="95" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="22 10" />
          <circle cx={600 + shift} cy="185" r="52" fill="none" stroke={accent2} strokeWidth="4" />
          <circle cx={600 + shift} cy="185" r="20" fill="#FFFFFF" opacity="0.88" />
          {/* Levitating monolith shards */}
          {[
            [210, 155, 68, 36],
            [340, 265, 52, 28],
            [860, 145, 74, 38],
            [975, 255, 58, 30],
          ].map(([x, y, w, h], i) => (
            <polygon
              key={i}
              points={`${x},${y} ${x + w},${y - 12} ${x + w - 10},${y + h} ${x + 14},${y + h + 18}`}
              fill={gDark}
              stroke={i % 2 === 0 ? accent : accent2}
              strokeWidth="2.5"
            />
          ))}
          <rect x="0" y="345" width="1200" height="55" fill={gDark} />
        </g>
      );

    case 'artillery_barrage':
      return (
        <g>
          {/* Incoming parabolic bombardment arcs & explosive mushroom blooms across horizon */}
          {[180, 430, 740, 990].map((x, i) => (
            <g key={i}>
              <path d={`M${x - 160},0 Q${x - 40},135 ${x},285`} fill="none" stroke={accent2} strokeWidth="3" strokeDasharray="12 8" opacity="0.75" />
              <circle cx={x} cy={285 - (i % 2) * 18} r={54 + (i % 2) * 22} fill={accent} opacity="0.85" />
              <circle cx={x} cy={285 - (i % 2) * 18} r={28} fill="#FEF9C3" opacity="0.9" />
            </g>
          ))}
          <path d="M0,310 L260,275 L540,305 L820,268 L1200,302 L1200,400 L0,400 Z" fill={gDark} />
        </g>
      );

    case 'blood_hunt':
    case 'apex_pack':
    case 'stampede_rush':
      return (
        <g>
          {/* Low-angle predator ambush / thundering stampede ridge under crimson spotlight */}
          <circle cx={600 + shift} cy="135" r="78" fill={accent} opacity="0.34" />
          <path d="M0,265 Q300,205 600,262 Q900,208 1200,255 L1200,400 L0,400 Z" fill={gMid} />
          {/* Pack of menacing silhouetted beasts with glowing eyes */}
          {[220, 470, 730, 970].map((x, i) => (
            <g key={i} transform={`translate(${x},${252 + (i % 2) * 18})`}>
              <polygon points="-58,52 -42,-22 8,-32 48,-8 58,52" fill={gDark} />
              <circle cx="-12" cy="-12" r="5" fill={accent} />
              <circle cx="12" cy="-12" r="5" fill={accent} />
            </g>
          ))}
          <rect x="0" y="325" width="1200" height="75" fill={gDark} />
        </g>
      );

    case 'closing_dome':
      return (
        <g>
          {/* Massive constricting energy hemisphere sealing in the central landmark */}
          <path d="M0,295 L260,245 L520,285 L840,240 L1200,288 L1200,400 L0,400 Z" fill={gDark} />
          <path d="M135,335 A465,305 0 0,1 1065,335" fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="6" />
          <path d="M250,335 A350,232 0 0,1 950,335" fill="none" stroke={accent2} strokeWidth="3" strokeDasharray="18 10" />
          <polygon points="555,310 600,195 645,310" fill={accent2} opacity="0.85" />
        </g>
      );

    case 'crystal_shatter':
    default:
      return (
        <g>
          {/* Towering prismatic crystal spire chamber / kaleidoscopic cathedral */}
          {[95, 220, 365, 535, 685, 835, 980, 1105].map((x, i) => {
            const topY = 55 + ((i * 43 + seed * 13) % 145);
            const w = 36 + (i % 3) * 18;
            return (
              <g key={i}>
                <polygon points={`${x},345 ${x + w / 2},${topY} ${x + w},345`} fill={i % 2 === 0 ? accent : accent2} opacity="0.72" />
                <polygon points={`${x + w / 2},${topY} ${x + w},345 ${x + w * 0.62},345`} fill={gDark} opacity="0.52" />
              </g>
            );
          })}
          {category === 'final' && (
            <circle cx="600" cy="170" r="95" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" />
          )}
          <rect x="0" y="330" width="1200" height="70" fill={gDark} />
        </g>
      );
  }
}

export const MegaBiomeBannerVisual: React.FC<{
  kind: string;
  isNight: boolean;
  bannerStyle?: BannerStyle;
}> = ({ kind, isNight, bannerStyle = 'realistic' }) => {
  const entry = MEGA_BANNER_SCENES[kind];
  const scene = entry?.scene;
  const isGodzillaKey = kind.includes('godzilla_tokyo');

  if (!scene && !isGodzillaKey) return null;

  const h = hashKey(kind);
  const effectiveSeed = (scene?.seed ?? 1) + (h % 997);
  const safeId = `mb_${kind.replace(/[^a-zA-Z0-9]/g, '_')}_${bannerStyle}`;
  const isRealistic = bannerStyle === 'realistic';

  // Per-scene unique sky shift so no two banners inside the same biome have identical sky gradients
  const shiftT = ((h % 7) * 0.06);
  const baseTop = scene?.skyTop ?? '#081020';
  const baseMid = scene?.skyMid ?? '#172542';
  const baseBot = scene?.skyBot ?? '#3B1E28';
  const accent = scene?.accent ?? '#38BDF8';
  const accent2 = scene?.accent2 ?? '#F97316';
  const ground = scene?.ground ?? '#0B111E';

  const skyTop = isNight ? mixHex(baseTop, '#04070E', 0.45) : mixHex(baseTop, accent2, shiftT * 0.45);
  const skyMid = isNight ? mixHex(baseMid, '#091122', 0.4) : mixHex(baseMid, accent, shiftT * 0.55);
  const skyBot = isNight ? mixHex(baseBot, '#111827', 0.35) : mixHex(baseBot, accent2, shiftT * 0.4);

  return (
    <svg
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${safeId}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="56%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>

        {isRealistic && (
          <>
            <radialGradient
              id={`${safeId}_sunhalo`}
              cx={`${25 + (h % 55)}%`}
              cy={`${18 + (h % 28)}%`}
              r="55%"
            >
              <stop offset="0%" stopColor={accent} stopOpacity="0.48" />
              <stop offset="45%" stopColor={accent2} stopOpacity="0.18" />
              <stop offset="100%" stopColor={skyTop} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${safeId}_haze`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={skyBot} stopOpacity="0" />
              <stop offset="68%" stopColor={skyBot} stopOpacity="0.28" />
              <stop offset="100%" stopColor="#04070D" stopOpacity="0.68" />
            </linearGradient>
            <radialGradient id={`${safeId}_vignette`} cx="50%" cy="50%" r="68%">
              <stop offset="55%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.48" />
            </radialGradient>
            <filter id={`${safeId}_clouds`} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.008 0.022"
                numOctaves="4"
                seed={effectiveSeed % 99}
              />
              <feColorMatrix
                type="matrix"
                values="1 0 0 0 0.1  0 1 0 0 0.1  0 0 1 0 0.12  0 0 0 0.24 0"
              />
            </filter>
            <filter id={`${safeId}_softglow`}>
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </>
        )}
      </defs>

      {/* Sky Canvas */}
      <rect width="1200" height="400" fill={`url(#${safeId}_sky)`} />

      {/* Realistic Atmospheric Volumetric Clouds & Sun Scattering */}
      {isRealistic && (
        <>
          <rect width="1200" height="400" fill={`url(#${safeId}_sunhalo)`} />
          <rect width="1200" height="270" filter={`url(#${safeId}_clouds)`} opacity="0.85" />
        </>
      )}

      {/* Celestial Stars for Night or Space */}
      {isNight && (
        <g fill="#F8FAFC" opacity="0.65">
          {Array.from({ length: 24 }).map((_, i) => (
            <circle
              key={i}
              cx={((i * 157 + effectiveSeed * 29) % 1180) + 10}
              cy={((i * 67 + effectiveSeed * 17) % 165) + 12}
              r={(i % 3 === 0 ? 2 : 1.1)}
            />
          ))}
        </g>
      )}

      {/* Scene Composition (100% unique per location / event / final event) */}
      {isGodzillaKey
        ? renderGodzillaBannerScene(kind, accent, accent2, ground, effectiveSeed, isRealistic)
        : kind === 'mb_matrix_construct_zion_real_world'
        ? (
          <g>
            {/* Subterranean Steel Cavern Vault & Ribbed Arches */}
            <path d="M0,400 L0,70 Q600,-35 1200,70 L1200,400 Z" fill="#0B111B" opacity="0.88" />
            {[120, 290, 470, 730, 910, 1080].map((rx, idx) => (
              <path
                key={idx}
                d={`M${rx},360 L${rx},95 Q600,${30 + (idx % 2) * 18} ${1200 - rx},95 L${1200 - rx},360`}
                fill="none"
                stroke="#1E293B"
                strokeWidth="12"
                opacity="0.72"
              />
            ))}
            {/* Giant Circular Blast Door & Dock Breach Tunnel */}
            <circle cx="600" cy="185" r="108" fill="#070B12" stroke="#334155" strokeWidth="10" />
            <circle cx="600" cy="185" r="82" fill="#0E1726" stroke="#38BDF8" strokeWidth="2.5" opacity="0.55" />
            <circle cx="600" cy="185" r="46" fill="#05080F" stroke="#F59E0B" strokeWidth="2" opacity="0.45" />
            {/* Glowing Amber Dock Gantry Catwalks */}
            <rect x="0" y="255" width="1200" height="10" fill="#1E293B" />
            <rect x="0" y="265" width="1200" height="3" fill="#F59E0B" opacity="0.65" />
            {[90, 240, 390, 810, 960, 1110].map((lx, idx) => (
              <g key={idx}>
                <line x1={lx} y1="255" x2={lx} y2="390" stroke="#1E293B" strokeWidth="10" />
                <circle cx={lx} cy="248" r="6" fill="#F59E0B" opacity="0.85" />
                <circle cx={lx} cy="248" r="22" fill="#F59E0B" opacity="0.16" />
              </g>
            ))}
            {/* Docked Nebuchadnezzar-Class Hovercraft Silhouette with Blue Ion Pads */}
            <g transform="translate(600,222)">
              <path d="M-210,18 L-155,-26 L155,-26 L210,18 L175,44 L-175,44 Z" fill="#111827" stroke="#475569" strokeWidth="3" />
              <rect x="-125" y="-12" width="250" height="22" rx="6" fill="#1F2937" stroke="#38BDF8" strokeWidth="1.5" opacity="0.85" />
              {[-130, -65, 0, 65, 130].map((px, idx) => (
                <g key={idx}>
                  <ellipse cx={px} cy="48" rx="22" ry="8" fill="#38BDF8" opacity="0.72" />
                  <ellipse cx={px} cy="56" rx="34" ry="11" fill="#0EA5E9" opacity="0.22" />
                </g>
              ))}
              {/* Cockpit amber glow */}
              <rect x="-26" y="-20" width="52" height="10" rx="3" fill="#F59E0B" opacity="0.82" />
            </g>
            {/* Foreground Steel Dock Floor & APU Silhouettes */}
            <rect x="0" y="330" width="1200" height="70" fill="#060910" />
            <g fill="#0F172A" stroke="#334155" strokeWidth="2">
              <path d="M165,335 L182,272 L212,272 L228,335 Z" />
              <rect x="172" y="286" width="14" height="28" fill="#1E293B" />
              <rect x="208" y="286" width="14" height="28" fill="#1E293B" />
              <path d="M972,335 L988,272 L1018,272 L1035,335 Z" />
              <rect x="978" y="286" width="14" height="28" fill="#1E293B" />
              <rect x="1014" y="286" width="14" height="28" fill="#1E293B" />
            </g>
            {/* Subtle warm steam & blue ion reflections */}
            <ellipse cx="600" cy="340" rx="290" ry="20" fill="#38BDF8" opacity="0.16" />
          </g>
        )
        : renderUniqueSceneComposition(
            scene!.motif,
            scene!.category,
            accent,
            accent2,
            ground,
            effectiveSeed,
            isRealistic
          )}

      {/* Realistic Cinematic Depth Haze, Rim Glow & Vignette */}
      {isRealistic && (
        <>
          <ellipse
            cx={600 + ((h % 5) - 2) * 90}
            cy="265"
            rx="440"
            ry="62"
            fill={accent}
            opacity="0.16"
            filter={`url(#${safeId}_softglow)`}
          />
          <rect width="1200" height="400" fill={`url(#${safeId}_haze)`} />
          <rect width="1200" height="400" fill={`url(#${safeId}_vignette)`} />
        </>
      )}

      {isNight && <rect width="1200" height="400" fill="#030712" opacity={isRealistic ? 0.34 : 0.28} />}
    </svg>
  );
};
