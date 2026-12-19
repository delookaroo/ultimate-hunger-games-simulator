import React from 'react';
import {
  MEGA_BANNER_SCENES,
  MEGA_BIOME_BANNER_KEYS,
} from '../../engine/biomes';
import type {
  MegaBackdropKind,
  MegaSceneMotif,
} from '../../engine/biomes/biomeBuilder';

const MEGA_KEY_SET: ReadonlySet<string> = new Set(MEGA_BIOME_BANNER_KEYS);

export function isMegaBiomeBannerKey(key: string): boolean {
  return MEGA_KEY_SET.has(key);
}

/** Deterministic PRNG (Mulberry32) for consistent per-scene artwork variations */
function makeRng(seed: number) {
  let s = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function renderBackdrop(
  backdrop: MegaBackdropKind,
  accent: string,
  accent2: string,
  ground: string,
  seed: number,
): React.ReactNode {
  const shift = ((seed % 7) - 3) * 14;
  switch (backdrop) {
    case 'winter_village':
      return (
        <g>
          {/* Distant snowy peaks */}
          <path d="M0,255 L150,150 L310,235 L490,130 L680,220 L860,138 L1040,210 L1200,155 L1200,400 L0,400 Z" fill={ground} opacity="0.45" />
          {/* Toyshop gables & clocktower */}
          <g fill={ground} opacity="0.88" transform={`translate(${shift},0)`}>
            <polygon points="480,290 540,185 600,290" />
            <rect x="495" y="230" width="90" height="80" />
            <rect x="610" y="195" width="46" height="115" />
            <polygon points="602,198 633,145 664,198" />
            <polygon points="668,295 725,212 782,295" />
            <rect x="682" y="245" width="85" height="65" />
            {/* Warm glowing windows */}
            <circle cx="633" cy="222" r="10" fill={accent} opacity="0.92" />
            <rect x="515" y="252" width="16" height="22" rx="2" fill={accent} opacity="0.85" />
            <rect x="548" y="252" width="16" height="22" rx="2" fill={accent2} opacity="0.85" />
            <rect x="706" y="262" width="14" height="20" rx="2" fill={accent} opacity="0.85" />
            <rect x="734" y="262" width="14" height="20" rx="2" fill={accent} opacity="0.85" />
          </g>
          {/* Pine silhouettes */}
          {[90, 170, 260, 355, 860, 945, 1035, 1120].map((x, i) => (
            <polygon
              key={i}
              points={`${x},310 ${x + 26},${215 + (i % 3) * 16} ${x + 52},310`}
              fill={ground}
              opacity="0.82"
            />
          ))}
        </g>
      );

    case 'fairground_midway':
      return (
        <g>
          {/* Giant haunted Ferris wheel */}
          <g transform={`translate(${840 + shift},182)`} stroke={ground} fill="none">
            <circle cx="0" cy="0" r="96" strokeWidth="5" opacity="0.82" />
            <circle cx="0" cy="0" r="72" strokeWidth="2" opacity="0.65" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              const x = Math.cos(a) * 96;
              const y = Math.sin(a) * 96;
              return (
                <g key={i}>
                  <line x1="0" y1="0" x2={x} y2={y} strokeWidth="2" opacity="0.65" />
                  <circle cx={x} cy={y} r="5" fill={i % 2 === 0 ? accent : accent2} stroke="none" opacity="0.85" />
                </g>
              );
            })}
            <line x1="-50" y1="130" x2="0" y2="0" strokeWidth="6" />
            <line x1="50" y1="130" x2="0" y2="0" strokeWidth="6" />
          </g>
          {/* Circus big-top tents */}
          <g fill={ground} opacity="0.88">
            <path d="M120,310 L260,180 L400,310 Z" />
            <path d="M410,310 L515,215 L620,310 Z" />
            <line x1="260" y1="150" x2="260" y2="185" stroke={accent} strokeWidth="3" />
            <polygon points="260,150 288,160 260,170" fill={accent} />
            <path d="M120,255 Q260,285 400,255 Q515,280 620,255" fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray="6 8" opacity="0.85" />
          </g>
        </g>
      );

    case 'chateau_hedges':
      return (
        <g>
          {/* Baroque chateau spires */}
          <g fill={ground} opacity="0.85" transform={`translate(${shift},0)`}>
            <rect x="405" y="190" width="390" height="115" />
            <polygon points="395,192 440,120 485,192" />
            <polygon points="715,192 760,120 805,192" />
            <path d="M530,192 Q600,115 670,192 Z" />
            {[460, 505, 550, 595, 640, 685, 730].map((x, i) => (
              <rect key={i} x={x} y="216" width="16" height="32" rx="8" fill={accent} opacity="0.72" />
            ))}
          </g>
          {/* Manicured labyrinth hedges */}
          <path d="M0,290 L190,290 L190,262 L355,262 L355,310 L845,310 L845,262 L1010,262 L1010,290 L1200,290 L1200,400 L0,400 Z" fill={ground} opacity="0.9" />
          {[70, 145, 255, 920, 1055, 1135].map((x, i) => (
            <circle key={i} cx={x} cy={278 - (i % 2) * 14} r="6" fill={accent2} opacity="0.85" />
          ))}
        </g>
      );

    case 'emerald_cliffs':
      return (
        <g>
          {/* Shimmering rainbow arc */}
          <path d="M180,330 A420,280 0 0,1 1020,330" fill="none" stroke={accent} strokeWidth="14" opacity="0.26" />
          <path d="M196,330 A404,264 0 0,1 1004,330" fill="none" stroke={accent2} strokeWidth="10" opacity="0.24" />
          {/* Dramatic Irish sea cliffs & Celtic standing stones */}
          <path d="M0,195 L180,185 L290,255 L420,285 L520,310 L760,305 L910,230 L1050,180 L1200,205 L1200,400 L0,400 Z" fill={ground} opacity="0.82" />
          <g fill={ground} opacity="0.92" transform={`translate(${shift},0)`}>
            <rect x="520" y="218" width="22" height="82" rx="3" />
            <rect x="595" y="224" width="22" height="76" rx="3" />
            <rect x="506" y="206" width="124" height="18" rx="3" />
          </g>
        </g>
      );

    case 'candy_hills':
      return (
        <g>
          {/* Pastel rolling frosted hills */}
          <path d="M0,275 Q220,175 450,265 Q680,165 920,255 Q1080,195 1200,265 L1200,400 L0,400 Z" fill={ground} opacity="0.58" />
          {/* Giant swirl lollipops & painted egg pavilions */}
          {[170, 340, 860, 1020].map((x, i) => (
            <g key={i} transform={`translate(${x + shift},${190 + (i % 2) * 28})`}>
              <rect x="-4" y="28" width="8" height="95" fill="#FFF7ED" opacity="0.85" />
              <circle cx="0" cy="0" r="32" fill={i % 2 === 0 ? accent : accent2} opacity="0.88" />
              <circle cx="0" cy="0" r="21" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="10 6" opacity="0.85" />
              <circle cx="0" cy="0" r="9" fill="#FFFFFF" opacity="0.7" />
            </g>
          ))}
          <ellipse cx="600" cy="242" rx="46" ry="62" fill={accent2} opacity="0.85" />
          <path d="M558,236 Q600,256 642,236" fill="none" stroke="#FFFFFF" strokeWidth="5" opacity="0.85" />
        </g>
      );

    case 'neon_megacity':
      return (
        <g>
          {/* Layered cyberpunk megatowers */}
          {[40, 120, 210, 295, 390, 485, 580, 685, 780, 875, 965, 1060, 1135].map((x, i) => {
            const h = 110 + ((i * 53 + seed * 17) % 155);
            const w = 52 + (i % 3) * 18;
            const y = 330 - h;
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h + 70} fill={ground} opacity={0.78 + (i % 2) * 0.15} />
                <rect x={x + 6} y={y + 10} width={w - 12} height="5" fill={i % 2 === 0 ? accent : accent2} opacity="0.92" />
                <rect x={x + w - 10} y={y + 26} width="4" height={Math.max(24, h - 55)} fill={i % 3 === 0 ? accent2 : accent} opacity="0.55" />
              </g>
            );
          })}
          {/* Floating holo-billboard */}
          <rect x={515 + shift} y="128" width="170" height="52" rx="4" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.5" />
          <line x1={535 + shift} y1="146" x2={665 + shift} y2="146" stroke={accent2} strokeWidth="4" opacity="0.9" />
          <line x1={555 + shift} y1="162" x2={645 + shift} y2="162" stroke={accent} strokeWidth="3" opacity="0.7" />
        </g>
      );

    case 'machine_ruins':
      return (
        <g>
          {/* Shattered skyline + colossal derelict war-mech silhouette */}
          <path d="M0,295 L130,220 L175,260 L270,190 L330,275 L460,240 L520,295 L810,285 L920,198 L985,260 L1100,210 L1200,285 L1200,400 L0,400 Z" fill={ground} opacity="0.78" />
          <g transform={`translate(${620 + shift},185)`} fill={ground} opacity="0.95">
            <rect x="-55" y="-35" width="110" height="65" rx="8" />
            <rect x="-25" y="-65" width="50" height="32" rx="6" />
            <circle cx="-8" cy="-49" r="5" fill={accent} />
            <circle cx="8" cy="-49" r="5" fill={accent} />
            <line x1="-42" y1="30" x2="-78" y2="130" stroke={ground} strokeWidth="18" />
            <line x1="42" y1="30" x2="72" y2="130" stroke={ground} strokeWidth="18" />
            <line x1="55" y1="-10" x2="128" y2="-28" stroke={ground} strokeWidth="12" />
          </g>
        </g>
      );

    case 'orbital_hull':
      return (
        <g>
          {/* Curved planet horizon below */}
          <path d="M-80,360 Q600,195 1280,360 L1280,420 L-80,420 Z" fill={accent} opacity="0.22" />
          <path d="M-80,360 Q600,195 1280,360" fill="none" stroke={accent} strokeWidth="3.5" opacity="0.75" />
          {/* Orbital truss beams & solar arrays */}
          <g stroke={ground} fill="none" opacity="0.88">
            <line x1="0" y1="115" x2="1200" y2="115" strokeWidth="10" />
            <line x1="0" y1="150" x2="1200" y2="150" strokeWidth="8" />
            {Array.from({ length: 15 }).map((_, i) => (
              <line key={i} x1={i * 85} y1="115" x2={i * 85 + 42} y2="150" strokeWidth="4" />
            ))}
          </g>
          <rect x={445 + shift} y="82" width="310" height="96" rx="14" fill={ground} opacity="0.92" />
          <circle cx={600 + shift} cy="130" r="24" fill={accent2} opacity="0.35" stroke={accent2} strokeWidth="3" />
        </g>
      );

    case 'sky_armada':
      return (
        <g>
          {/* Cloud bank */}
          <path d="M0,315 Q160,265 320,305 Q520,250 720,300 Q940,248 1200,305 L1200,400 L0,400 Z" fill="#FFFFFF" opacity="0.18" />
          {/* Brass airship zeppelins */}
          {[
            { x: 260 + shift, y: 155, rx: 120, ry: 42 },
            { x: 860 - shift, y: 132, rx: 145, ry: 48 },
          ].map((ship, i) => (
            <g key={i} transform={`translate(${ship.x},${ship.y})`} fill={ground} opacity="0.88">
              <ellipse cx="0" cy="0" rx={ship.rx} ry={ship.ry} />
              <line x1={-ship.rx + 18} y1="0" x2={ship.rx - 18} y2="0" stroke={accent} strokeWidth="3" opacity="0.8" />
              <rect x="-42" y={ship.ry + 6} width="84" height="22" rx="4" />
              <line x1="-26" y1={ship.ry - 2} x2="-26" y2={ship.ry + 8} stroke={accent} strokeWidth="2" />
              <line x1="26" y1={ship.ry - 2} x2="26" y2={ship.ry + 8} stroke={accent} strokeWidth="2" />
            </g>
          ))}
          {/* Interlocking brass clockwork gears */}
          <circle cx="585" cy="272" r="56" fill="none" stroke={accent} strokeWidth="8" strokeDasharray="16 10" opacity="0.45" />
          <circle cx="672" cy="296" r="36" fill="none" stroke={accent2} strokeWidth="6" strokeDasharray="12 8" opacity="0.45" />
        </g>
      );

    case 'jurassic_caldera':
      return (
        <g>
          {/* Smoking volcanic caldera rim */}
          <path d="M0,255 L210,165 L350,240 L540,125 L675,125 L820,235 L1010,155 L1200,245 L1200,400 L0,400 Z" fill={ground} opacity="0.72" />
          <ellipse cx="608" cy="126" rx="68" ry="12" fill={accent} opacity="0.65" />
          {/* Giant prehistoric ferns & sauropod neck silhouette */}
          <g fill={ground} opacity="0.92" transform={`translate(${shift},0)`}>
            <path d="M295,318 Q325,270 365,245 Q388,210 398,175 Q412,172 418,184 Q404,218 390,262 Q435,260 468,288 L452,328 L434,328 L428,296 L355,296 L345,328 L325,328 Z" />
          </g>
          {[80, 150, 960, 1065, 1140].map((x, i) => (
            <path key={i} d={`M${x},340 Q${x + 15},250 ${x + 48},225 Q${x + 16},265 ${x + 12},340 Z`} fill={ground} opacity="0.88" />
          ))}
        </g>
      );

    case 'mirror_citadel':
      return (
        <g>
          {/* Escher impossible staircases & floating arches */}
          <g stroke={accent} fill={ground} opacity="0.82" strokeWidth="2">
            <polygon points="150,290 310,170 430,210 270,330" />
            <polygon points="770,190 940,115 1065,175 895,250" />
            <polygon points="465,120 600,72 735,120 600,172" />
            <polygon points="465,275 600,225 735,275 600,328" />
          </g>
          {/* Floating mirror shards */}
          {[220, 410, 600, 790, 980].map((x, i) => (
            <polygon
              key={i}
              points={`${x + shift},${120 + (i % 2) * 55} ${x + 28 + shift},${165 + (i % 2) * 55} ${x + shift},${210 + (i % 2) * 55} ${x - 28 + shift},${165 + (i % 2) * 55}`}
              fill={i % 2 === 0 ? accent : accent2}
              opacity="0.28"
              stroke={accent}
              strokeWidth="1.5"
            />
          ))}
        </g>
      );

    case 'gothic_castle':
      return (
        <g>
          {/* Giant harvest/blood moon behind Transylvanian castle */}
          <circle cx={600 + shift} cy="135" r="78" fill={accent} opacity="0.32" />
          {/* Spired gothic citadel */}
          <g fill={ground} opacity="0.92">
            <path d="M0,310 L180,260 L260,185 L295,105 L330,185 L395,215 L440,130 L472,72 L505,130 L565,190 L615,112 L645,58 L675,112 L735,195 L810,145 L842,92 L875,145 L940,255 L1200,305 L1200,400 L0,400 Z" />
          </g>
          {/* Bat silhouettes */}
          {[230, 360, 750, 890, 960].map((x, i) => (
            <path key={i} d={`M${x},${110 + (i % 3) * 28} Q${x + 12},${98 + (i % 3) * 28} ${x + 20},${108 + (i % 3) * 28} Q${x + 28},${98 + (i % 3) * 28} ${x + 40},${110 + (i % 3) * 28}`} fill="none" stroke={ground} strokeWidth="3.5" opacity="0.85" />
          ))}
        </g>
      );

    case 'warzone_front':
      return (
        <g>
          {/* Flak bursts & searchlights */}
          <polygon points="220,340 430,40 475,40" fill={accent} opacity="0.16" />
          <polygon points="940,340 720,40 765,40" fill={accent2} opacity="0.14" />
          {/* Shattered concrete bunker, watchtower & barbed-wire ridge */}
          <path d="M0,285 L190,265 L220,235 L360,235 L390,275 L560,280 L610,248 L740,248 L770,285 L970,255 L1200,285 L1200,400 L0,400 Z" fill={ground} opacity="0.88" />
          <g stroke={ground} fill="none" strokeWidth="4" opacity="0.92" transform={`translate(${shift},0)`}>
            <line x1="875" y1="275" x2="892" y2="150" />
            <line x1="945" y1="275" x2="928" y2="150" />
            <rect x="880" y="132" width="60" height="24" fill={ground} />
          </g>
          {/* Tactical slit glow */}
          <rect x="255" y="252" width="70" height="8" fill={accent} opacity="0.85" />
        </g>
      );

    case 'camelot_keep':
      return (
        <g>
          {/* Fairytale stone castle & pennant towers */}
          <g fill={ground} opacity="0.88" transform={`translate(${shift},0)`}>
            <rect x="380" y="185" width="440" height="125" />
            <rect x="360" y="155" width="60" height="155" />
            <polygon points="354,158 390,95 426,158" />
            <rect x="780" y="155" width="60" height="155" />
            <polygon points="774,158 810,95 846,158" />
            <rect x="555" y="122" width="90" height="188" />
            <polygon points="546,125 600,56 654,125" />
            {/* Pennants */}
            <polygon points="600,56 640,68 600,80" fill={accent} />
            <polygon points="390,95 424,105 390,115" fill={accent2} />
            <polygon points="810,95 844,105 810,115" fill={accent2} />
            <path d="M568,310 L568,248 A32,32 0 0,1 632,248 L632,310 Z" fill={accent} opacity="0.45" />
          </g>
        </g>
      );

    case 'mars_canyon':
      return (
        <g>
          {/* Twin moons Phobos & Deimos */}
          <circle cx="240" cy="108" r="24" fill={accent2} opacity="0.45" />
          <circle cx="315" cy="84" r="10" fill={accent} opacity="0.5" />
          {/* Valles Marineris red mesas */}
          <path d="M0,220 L185,220 L245,275 L460,275 L525,210 L725,210 L795,280 L980,280 L1045,205 L1200,205 L1200,400 L0,400 Z" fill={ground} opacity="0.82" />
          {/* Geodesic colony dome */}
          <path d={`M${475 + shift},305 A125,95 0 0,1 ${725 + shift},305 Z`} fill={accent} opacity="0.24" stroke={accent} strokeWidth="3" />
          <line x1={540 + shift} y1="226" x2={540 + shift} y2="305" stroke={accent} strokeWidth="1.5" opacity="0.55" />
          <line x1={600 + shift} y1="210" x2={600 + shift} y2="305" stroke={accent} strokeWidth="1.5" opacity="0.55" />
          <line x1={660 + shift} y1="226" x2={660 + shift} y2="305" stroke={accent} strokeWidth="1.5" opacity="0.55" />
        </g>
      );

    case 'egypt_pyramids':
      return (
        <g>
          {/* Great Pyramids & obelisks */}
          <polygon points="160,315 395,120 630,315" fill={ground} opacity="0.72" />
          <polygon points="480,315 745,88 1010,315" fill={ground} opacity="0.86" />
          <polygon points="745,88 855,315 1010,315" fill={accent} opacity="0.18" />
          <polygon points="880,315 1040,175 1200,315" fill={ground} opacity="0.92" />
          {/* Twin obelisks */}
          <polygon points={`${270 + shift},315 ${278 + shift},182 ${286 + shift},166 ${294 + shift},182 ${302 + shift},315`} fill={ground} opacity="0.95" />
          <polygon points={`${905 + shift},315 ${913 + shift},182 ${921 + shift},166 ${929 + shift},182 ${937 + shift},315`} fill={ground} opacity="0.95" />
        </g>
      );

    case 'china_peaks':
      return (
        <g>
          {/* Misty karst limestone spires */}
          <path d="M0,310 Q75,115 150,295 Q235,85 320,285 Q420,145 505,305 L505,400 L0,400 Z" fill={ground} opacity="0.55" />
          <path d="M700,310 Q800,105 900,290 Q995,90 1095,280 Q1150,175 1200,275 L1200,400 L700,400 Z" fill={ground} opacity="0.6" />
          {/* Multi-tiered classical pagoda */}
          <g fill={ground} opacity="0.92" transform={`translate(${600 + shift},0)`}>
            <rect x="-48" y="255" width="96" height="55" />
            <path d="M-76,258 Q0,242 76,258 L54,236 L-54,236 Z" />
            <rect x="-36" y="205" width="72" height="34" />
            <path d="M-62,208 Q0,192 62,208 L42,188 L-42,188 Z" />
            <rect x="-24" y="160" width="48" height="30" />
            <path d="M-48,163 Q0,148 48,163 L28,142 L-28,142 Z" />
            <line x1="0" y1="108" x2="0" y2="145" stroke={accent} strokeWidth="4" />
          </g>
        </g>
      );

    case 'japan_pagoda':
      return (
        <g>
          {/* Distant Mt. Fuji snow cone */}
          <path d="M240,315 L560,122 L640,122 L960,315 Z" fill={ground} opacity="0.45" />
          <polygon points="560,122 640,122 690,162 630,152 600,170 570,152 510,162" fill="#FFFFFF" opacity="0.42" />
          {/* Iconic vermilion Torii gate */}
          <g transform={`translate(${600 + shift},0)`} fill={accent} opacity="0.88">
            <path d="M-125,176 Q0,196 125,176 L118,196 Q0,214 -118,196 Z" />
            <rect x="-102" y="216" width="204" height="14" />
            <rect x="-76" y="192" width="18" height="128" />
            <rect x="58" y="192" width="18" height="128" />
          </g>
        </g>
      );

    case 'zombie_highway':
      return (
        <g>
          {/* Broken elevated highway overpass & ruined city */}
          <path d="M0,240 L480,240 L515,270 L455,275 L0,262 Z" fill={ground} opacity="0.86" />
          <path d="M675,268 L740,235 L1200,235 L1200,260 L720,260 Z" fill={ground} opacity="0.86" />
          {[110, 260, 410, 790, 960, 1110].map((x, i) => (
            <rect key={i} x={x} y="252" width="22" height="108" fill={ground} opacity="0.88" />
          ))}
          {/* Leaning streetlamp */}
          <path d={`M${590 + shift},320 L${622 + shift},165 L${665 + shift},172`} fill="none" stroke={ground} strokeWidth="6" />
          <circle cx={665 + shift} cy="176" r="10" fill={accent} opacity="0.65" />
        </g>
      );

    case 'greek_acropolis':
      return (
        <g>
          {/* Parthenon temple atop rocky Acropolis */}
          <path d="M0,315 L250,245 L950,245 L1200,315 L1200,400 L0,400 Z" fill={ground} opacity="0.72" />
          <g fill={ground} opacity="0.92" transform={`translate(${shift},0)`}>
            <polygon points="365,168 600,104 835,168" />
            <rect x="380" y="168" width="440" height="14" />
            {[400, 452, 504, 556, 608, 660, 712, 764].map((x, i) => (
              <rect key={i} x={x} y="182" width="18" height="72" />
            ))}
            <rect x="372" y="254" width="456" height="14" />
          </g>
        </g>
      );

    case 'norse_fjords':
      return (
        <g>
          {/* Aurora ribbons */}
          <path d="M80,105 Q340,45 600,110 Q860,165 1140,85" fill="none" stroke={accent} strokeWidth="18" opacity="0.28" />
          <path d="M120,135 Q400,75 680,135 Q920,185 1160,115" fill="none" stroke={accent2} strokeWidth="12" opacity="0.24" />
          {/* Steep twin fjord cliffs */}
          <path d="M0,130 L270,225 L430,305 L770,305 L930,220 L1200,125 L1200,400 L0,400 Z" fill={ground} opacity="0.82" />
          {/* Viking dragon-prow longship */}
          <g transform={`translate(${600 + shift},288)`} fill={ground} opacity="0.95">
            <path d="M-110,0 Q0,35 110,0 L128,-28 L102,-14 Q0,12 -102,-14 L-128,-28 Z" />
            <line x1="0" y1="5" x2="0" y2="-95" stroke={ground} strokeWidth="5" />
            <path d="M-45,-82 L45,-82 Q55,-45 45,-20 L-45,-20 Q-35,-45 -45,-82 Z" fill={accent} opacity="0.72" />
          </g>
        </g>
      );

    case 'atlantis_spires':
      return (
        <g>
          {/* Sunlight shafts piercing ocean depths */}
          <polygon points="240,0 380,0 260,360 120,360" fill={accent} opacity="0.12" />
          <polygon points="620,0 790,0 640,360 470,360" fill={accent2} opacity="0.14" />
          {/* Sunken crystal domes & concentric aqueducts */}
          <g fill={ground} opacity="0.82" transform={`translate(${shift},0)`}>
            <path d="M460,295 A140,120 0 0,1 740,295 Z" fill={accent} opacity="0.24" stroke={accent} strokeWidth="3" />
            <polygon points="565,295 600,105 635,295" />
            <polygon points="365,305 395,165 425,305" />
            <polygon points="775,305 805,165 835,305" />
          </g>
        </g>
      );

    case 'arabian_palace':
      return (
        <g>
          {/* Crescent moon */}
          <path d="M920,76 A44,44 0 1,0 920,164 A34,34 0 1,1 920,76 Z" fill={accent} opacity="0.68" />
          {/* Onion domes & slender minarets */}
          <g fill={ground} opacity="0.9" transform={`translate(${shift},0)`}>
            <rect x="430" y="215" width="340" height="95" />
            <path d="M510,218 Q510,145 600,112 Q690,145 690,218 Z" />
            <path d="M430,218 Q430,175 470,156 Q510,175 510,218 Z" />
            <path d="M690,218 Q690,175 730,156 Q770,175 770,218 Z" />
            <rect x="358" y="132" width="22" height="178" />
            <polygon points="354,132 369,96 384,132" />
            <rect x="820" y="132" width="22" height="178" />
            <polygon points="816,132 831,96 846,132" />
          </g>
        </g>
      );

    case 'elven_canopy':
      return (
        <g>
          {/* Colossal silver mallorn trees & luminous sky-bridges */}
          {[140, 440, 760, 1060].map((x, i) => (
            <g key={i} fill={ground} opacity="0.86">
              <path d={`M${x - 42},360 Q${x - 24},220 ${x - 32},110 L${x + 32},110 Q${x + 24},220 ${x + 42},360 Z`} />
              <ellipse cx={x} cy="95" rx="145" ry="62" opacity="0.72" />
            </g>
          ))}
          <path d="M140,215 Q440,262 760,210 Q910,245 1060,205" fill="none" stroke={accent} strokeWidth="4" opacity="0.78" />
          <path d="M140,224 Q440,272 760,220 Q910,255 1060,215" fill="none" stroke={accent2} strokeWidth="2" strokeDasharray="8 8" opacity="0.7" />
        </g>
      );

    case 'meso_pyramid':
      return (
        <g>
          {/* Stepped Sun Pyramid */}
          <g fill={ground} opacity="0.9" transform={`translate(${shift},0)`}>
            <rect x="360" y="270" width="480" height="45" />
            <rect x="415" y="232" width="370" height="40" />
            <rect x="465" y="196" width="270" height="38" />
            <rect x="510" y="162" width="180" height="36" />
            <rect x="550" y="128" width="100" height="36" />
            {/* Central ceremonial stair */}
            <polygon points="575,128 625,128 655,315 545,315" fill={accent} opacity="0.28" />
          </g>
        </g>
      );

    case 'lovecraft_harbor':
      return (
        <g>
          {/* Cyclopean non-Euclidean monoliths & fogbound lighthouse */}
          <polygon points="220,320 265,128 320,140 290,320" fill={ground} opacity="0.78" />
          <polygon points="880,320 935,105 995,122 955,320" fill={ground} opacity="0.78" />
          <g transform={`translate(${600 + shift},0)`}>
            <polygon points="-24,315 -14,132 14,132 24,315" fill={ground} opacity="0.95" />
            <polygon points="14,142 520,65 520,195 14,158" fill={accent} opacity="0.2" />
            <circle cx="0" cy="148" r="12" fill={accent} opacity="0.9" />
          </g>
        </g>
      );

    case 'wild_west_mesa':
      return (
        <g>
          {/* Iconic Monument Valley red buttes */}
          <path d="M0,285 L95,285 L125,168 L260,168 L292,285 L475,285 L515,152 L645,152 L680,285 L890,285 L930,178 L1085,178 L1120,285 L1200,285 L1200,400 L0,400 Z" fill={ground} opacity="0.78" />
          {/* Saloon false-front silhouette */}
          <g fill={ground} opacity="0.94" transform={`translate(${shift},0)`}>
            <rect x="705" y="220" width="165" height="90" />
            <rect x="725" y="198" width="125" height="24" />
            <rect x="740" y="252" width="24" height="28" fill={accent} opacity="0.75" />
            <rect x="810" y="252" width="24" height="28" fill={accent} opacity="0.75" />
          </g>
        </g>
      );

    case 'victorian_street':
      return (
        <g>
          {/* Big Ben clocktower & rowhouse smokestacks */}
          <g fill={ground} opacity="0.88">
            <rect x="0" y="218" width="380" height="120" />
            <rect x="820" y="210" width="380" height="128" />
            <rect x={545 + shift} y="115" width="72" height="205" />
            <polygon points={`${538 + shift},118 ${581 + shift},52 ${624 + shift},118`} />
            <circle cx={581 + shift} cy="154" r="20" fill={accent} opacity="0.88" />
          </g>
          {/* Warm gaslamp halos */}
          {[220, 440, 760, 980].map((x, i) => (
            <g key={i}>
              <line x1={x} y1="325" x2={x} y2="245" stroke={ground} strokeWidth="4" />
              <circle cx={x} cy="242" r="22" fill={accent} opacity="0.22" />
              <circle cx={x} cy="242" r="6" fill={accent} opacity="0.95" />
            </g>
          ))}
        </g>
      );

    case 'arctic_outpost':
      return (
        <g>
          {/* Jagged glacial wall */}
          <path d="M0,255 L190,175 L340,235 L540,165 L760,225 L980,160 L1200,235 L1200,400 L0,400 Z" fill={ground} opacity="0.65" />
          {/* Polar research geodesic modules & radar dish */}
          <g fill={ground} opacity="0.94" transform={`translate(${shift},0)`}>
            <rect x="370" y="248" width="160" height="58" rx="6" />
            <rect x="550" y="236" width="185" height="70" rx="6" />
            <line x1="780" y1="305" x2="780" y2="195" stroke={ground} strokeWidth="7" />
            <path d="M742,188 Q780,225 818,175" fill="none" stroke={accent} strokeWidth="6" />
            {[398, 442, 486, 582, 628, 674].map((x, i) => (
              <rect key={i} x={x} y="264" width="22" height="14" rx="2" fill={accent} opacity="0.85" />
            ))}
          </g>
        </g>
      );

    case 'infernal_chasm':
      return (
        <g>
          {/* Jagged obsidian horns & lava falls */}
          <path d="M0,180 L145,275 L255,140 L370,285 L520,245 L600,315 L680,245 L830,285 L945,140 L1055,275 L1200,180 L1200,400 L0,400 Z" fill={ground} opacity="0.9" />
          <path d="M248,225 L268,360 M938,225 L918,360" stroke={accent} strokeWidth="14" opacity="0.65" />
          <ellipse cx="600" cy="342" rx="340" ry="32" fill={accent} opacity="0.38" />
        </g>
      );

    case 'alien_biomes':
      return (
        <g>
          {/* Ringed gas giant in sky */}
          <circle cx="880" cy="115" r="56" fill={accent2} opacity="0.32" />
          <ellipse cx="880" cy="115" rx="112" ry="18" transform="rotate(-14 880 115)" fill="none" stroke={accent} strokeWidth="4" opacity="0.52" />
          {/* Floating crystal islands & tendrils */}
          {[
            { x: 240 + shift, y: 155, w: 120 },
            { x: 590 + shift, y: 125, w: 160 },
            { x: 960 - shift, y: 175, w: 115 },
          ].map((isl, i) => (
            <g key={i} transform={`translate(${isl.x},${isl.y})`}>
              <polygon points={`${-isl.w / 2},0 ${isl.w / 2},0 ${isl.w / 4},48 0,72 ${-isl.w / 4},48`} fill={ground} opacity="0.88" />
              <line x1="-18" y1="55" x2="-18" y2="128" stroke={accent} strokeWidth="2.5" opacity="0.55" />
              <line x1="18" y1="55" x2="18" y2="112" stroke={accent2} strokeWidth="2" opacity="0.5" />
            </g>
          ))}
        </g>
      );

    case 'pirate_bay':
      return (
        <g>
          {/* Skull Rock cliff */}
          <path d="M770,315 L830,155 Q925,112 1015,165 L1085,315 Z" fill={ground} opacity="0.88" />
          <circle cx="892" cy="212" r="18" fill={accent} opacity="0.55" />
          <circle cx="952" cy="212" r="18" fill={accent} opacity="0.55" />
          {/* Three-masted galleon */}
          <g transform={`translate(${340 + shift},272)`} fill={ground} opacity="0.92">
            <path d="M-110,0 L110,0 L86,38 L-92,38 Z" />
            <line x1="-55" y1="0" x2="-55" y2="-115" stroke={ground} strokeWidth="5" />
            <line x1="0" y1="0" x2="0" y2="-142" stroke={ground} strokeWidth="6" />
            <line x1="55" y1="0" x2="55" y2="-108" stroke={ground} strokeWidth="5" />
            <path d="M-92,-95 Q-55,-85 -18,-95 L-24,-35 Q-55,-25 -86,-35 Z" fill="#F8FAFC" opacity="0.45" />
            <path d="M-42,-120 Q0,-108 42,-120 L35,-42 Q0,-30 -35,-42 Z" fill="#F8FAFC" opacity="0.52" />
          </g>
        </g>
      );

    case 'renaissance_canal':
      return (
        <g>
          {/* Florence/Venice Duomo dome & arched canal bridge */}
          <g fill={ground} opacity="0.88" transform={`translate(${shift},0)`}>
            <rect x="0" y="220" width="380" height="100" />
            <rect x="820" y="220" width="380" height="100" />
            <path d="M480,235 Q480,128 600,104 Q720,128 720,235 Z" />
            <rect x="586" y="76" width="28" height="32" />
            <polygon points="582,78 600,52 618,78" />
          </g>
          {/* Rialto bridge arch */}
          <path d="M260,312 Q600,222 940,312 L940,342 Q600,268 260,342 Z" fill={ground} opacity="0.95" />
        </g>
      );

    case 'art_deco_skyline':
      return (
        <g>
          {/* Sweeping 1920s jazz premiere searchlights */}
          <polygon points="180,350 470,20 535,20" fill={accent} opacity="0.18" />
          <polygon points="1020,350 695,20 755,20" fill={accent} opacity="0.18" />
          {/* Chrysler-style Art Deco tiered spire */}
          <g fill={ground} opacity="0.9" transform={`translate(${shift},0)`}>
            <rect x="110" y="190" width="110" height="160" />
            <rect x="260" y="155" width="130" height="195" />
            <rect x="515" y="145" width="170" height="205" />
            <rect x="545" y="108" width="110" height="40" />
            <path d="M560,110 Q600,52 640,110 Z" />
            <line x1="600" y1="18" x2="600" y2="66" stroke={accent} strokeWidth="4" />
            <rect x="795" y="165" width="135" height="185" />
            <rect x="970" y="198" width="120" height="152" />
          </g>
        </g>
      );

    case 'modern_overgrown':
      return (
        <g>
          {/* Tilted glass skyscrapers draped in emerald vines */}
          {[90, 240, 420, 620, 810, 990].map((x, i) => (
            <g key={i} transform={`rotate(${(i % 2 === 0 ? -1 : 1) * (i % 3) * 2} ${x} 320)`}>
              <rect x={x} y={115 + (i % 3) * 35} width="95" height="235" fill={ground} opacity="0.82" />
              <path d={`M${x + 15},${135 + (i % 3) * 35} Q${x + 55},210 ${x + 25},315`} fill="none" stroke={accent} strokeWidth="6" opacity="0.72" />
            </g>
          ))}
        </g>
      );

    case 'ice_age_glacier':
      return (
        <g>
          {/* Towering Pleistocene glacial ice wall */}
          <path d="M0,150 L210,120 L380,195 L560,112 L750,188 L955,118 L1200,165 L1200,400 L0,400 Z" fill={ground} opacity="0.7" />
          {/* Curved colossal mammoth tusks arch */}
          <path d={`M${430 + shift},320 Q${410 + shift},205 ${525 + shift},182`} fill="none" stroke="#F8FAFC" strokeWidth="14" strokeLinecap="round" opacity="0.8" />
          <path d={`M${770 + shift},320 Q${790 + shift},205 ${675 + shift},182`} fill="none" stroke="#F8FAFC" strokeWidth="14" strokeLinecap="round" opacity="0.8" />
        </g>
      );

    case 'giant_mushrooms':
      return (
        <g>
          {/* Towering bioluminescent toadstools */}
          {[
            { x: 210 + shift, y: 175, rx: 115, ry: 52 },
            { x: 600 + shift, y: 132, rx: 160, ry: 68 },
            { x: 985 - shift, y: 182, rx: 120, ry: 54 },
          ].map((m, i) => (
            <g key={i} transform={`translate(${m.x},${m.y})`}>
              <path d="M-26,35 Q-18,125 -36,185 L36,185 Q18,125 26,35 Z" fill={ground} opacity="0.88" />
              <path d={`M${-m.rx},42 Q0,${-m.ry * 1.35} ${m.rx},42 Q0,18 ${-m.rx},42 Z`} fill={i === 1 ? accent : accent2} opacity="0.72" />
              <circle cx={-m.rx * 0.35} cy="-8" r="10" fill="#FFFFFF" opacity="0.55" />
              <circle cx={m.rx * 0.25} cy="-16" r="13" fill="#FFFFFF" opacity="0.5" />
            </g>
          ))}
        </g>
      );

    case 'wizard_castle':
      return (
        <g>
          {/* Floating enchanted candles */}
          {[180, 290, 410, 790, 910, 1020].map((x, i) => (
            <g key={i} transform={`translate(${x},${82 + (i % 3) * 28})`}>
              <rect x="-3" y="0" width="6" height="22" fill="#FEF3C7" opacity="0.82" />
              <circle cx="0" cy="-6" r="6" fill={accent} opacity="0.92" />
            </g>
          ))}
          {/* Steep star-topped wizarding school spires */}
          <g fill={ground} opacity="0.92" transform={`translate(${shift},0)`}>
            <rect x="440" y="180" width="320" height="140" />
            <polygon points="425,182 465,86 505,182" />
            <polygon points="555,182 600,48 645,182" />
            <polygon points="695,182 735,86 775,182" />
            <circle cx="600" cy="148" r="18" fill={accent2} opacity="0.72" />
          </g>
        </g>
      );

    case 'cyber_grid':
      return (
        <g>
          {/* Retro-futuristic glowing perspective wireframe horizon */}
          <line x1="0" y1="220" x2="1200" y2="220" stroke={accent} strokeWidth="3" opacity="0.88" />
          {[242, 268, 300, 340, 385].map((y, i) => (
            <line key={i} x1="0" y1={y} x2="1200" y2={y} stroke={accent} strokeWidth={1.5 + i * 0.4} opacity={0.32 + i * 0.12} />
          ))}
          {Array.from({ length: 13 }).map((_, i) => {
            const xBottom = (i - 6) * 210 + 600;
            return (
              <line key={i} x1="600" y1="220" x2={xBottom} y2="400" stroke={accent2} strokeWidth="1.8" opacity="0.52" />
            );
          })}
          {/* Floating data monolith */}
          <polygon points={`${565 + shift},72 ${635 + shift},72 ${615 + shift},215 ${585 + shift},215`} fill={accent} opacity="0.24" stroke={accent} strokeWidth="2.5" />
        </g>
      );

    case 'mad_max_dunes':
      return (
        <g>
          {/* Jagged rusted oil derricks & war-rig silhouettes */}
          <path d="M0,295 Q280,245 580,285 Q880,235 1200,285 L1200,400 L0,400 Z" fill={ground} opacity="0.82" />
          {[220, 930].map((x, i) => (
            <g key={i} stroke={ground} fill="none" strokeWidth="4" opacity="0.92">
              <polygon points={`${x - 32},305 ${x},128 ${x + 32},305`} />
              <line x1={x - 20} y1="240" x2={x + 20} y2="240" />
              <line x1={x - 12} y1="190" x2={x + 12} y2="190" />
              <circle cx={x} cy="118" r="14" fill={accent} stroke="none" opacity="0.85" />
            </g>
          ))}
        </g>
      );

    case 'candyland_castle':
    default:
      return (
        <g>
          {/* Frosted waffle castle & peppermint turrets */}
          <g fill={ground} opacity="0.82" transform={`translate(${shift},0)`}>
            <rect x="425" y="192" width="350" height="125" rx="10" />
            <rect x="395" y="155" width="52" height="162" rx="8" />
            <polygon points="388,158 421,92 454,158" fill={accent} opacity="0.9" />
            <rect x="753" y="155" width="52" height="162" rx="8" />
            <polygon points="746,158 779,92 812,158" fill={accent} opacity="0.9" />
            <rect x="562" y="128" width="76" height="188" rx="8" />
            <polygon points="552,130 600,56 648,130" fill={accent2} opacity="0.9" />
            {/* Frosting drip trim */}
            <path d="M425,196 Q455,222 485,196 Q515,222 545,196 Q575,222 605,196 Q635,222 665,196 Q695,222 725,196 Q750,218 775,196" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
          </g>
        </g>
      );
  }
}

function renderMotif(
  motif: MegaSceneMotif,
  accent: string,
  accent2: string,
  ground: string,
  seed: number,
): React.ReactNode {
  const rng = makeRng(seed + 77);
  switch (motif) {
    case 'hub_citadel':
      return (
        <g>
          {/* Central iconic Cornucopia/Cache ring & supply pedestals */}
          <ellipse cx="600" cy="348" rx="280" ry="34" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.5" />
          <path d="M485,335 Q560,235 660,222 Q705,248 688,325 L505,342 Z" fill={ground} stroke={accent} strokeWidth="3" opacity="0.94" />
          <ellipse cx="662" cy="274" rx="26" ry="44" fill={accent} opacity="0.32" />
          {/* Pedestal markers */}
          {[-230, -145, 145, 230].map((dx, i) => (
            <rect key={i} x={600 + dx - 14} y="344" width="28" height="10" rx="3" fill={accent2} opacity="0.78" />
          ))}
        </g>
      );

    case 'forest_grove':
      return (
        <g>
          {/* Dense atmospheric framing foreground trunks & canopy */}
          {[40, 130, 225, 975, 1070, 1160].map((x, i) => (
            <g key={i} fill={ground} opacity={0.84 + (i % 2) * 0.1}>
              <rect x={x - 16} y="65" width="32" height="335" />
              <ellipse cx={x} cy={88 + (i % 2) * 26} rx="88" ry="52" />
            </g>
          ))}
          {/* Dappled light beams */}
          <polygon points="390,0 480,0 620,400 500,400" fill={accent} opacity="0.14" />
          <polygon points="720,0 795,0 650,400 560,400" fill={accent2} opacity="0.12" />
        </g>
      );

    case 'field_expanse':
      return (
        <g>
          {/* Wide open undulating terrain with horizon landmarks */}
          <path d="M0,318 Q280,272 580,312 Q880,268 1200,312 L1200,400 L0,400 Z" fill={ground} opacity="0.88" />
          <path d="M0,348 Q350,315 700,345 Q980,320 1200,348 L1200,400 L0,400 Z" fill={accent} opacity="0.16" />
          {Array.from({ length: 18 }).map((_, i) => {
            const x = 40 + i * 64 + Math.round(rng() * 18);
            const h = 18 + Math.round(rng() * 24);
            return (
              <line key={i} x1={x} y1="365" x2={x + (i % 2 === 0 ? 7 : -7)} y2={365 - h} stroke={accent2} strokeWidth="2.5" opacity="0.45" />
            );
          })}
        </g>
      );

    case 'water_basin':
      return (
        <g>
          {/* Reflective water basin & glowing ripples */}
          <rect x="0" y="290" width="1200" height="110" fill={ground} opacity="0.72" />
          <rect x="0" y="290" width="1200" height="110" fill={accent} opacity="0.18" />
          {Array.from({ length: 10 }).map((_, i) => (
            <ellipse
              key={i}
              cx={140 + i * 105 + Math.round(rng() * 25)}
              cy={312 + (i % 4) * 20}
              rx={55 + (i % 3) * 24}
              ry="4"
              fill={i % 2 === 0 ? accent : accent2}
              opacity="0.42"
            />
          ))}
        </g>
      );

    case 'fire_blaze':
      return (
        <g>
          {/* Roaring firestorm tongues & rising ember shower */}
          <path d="M0,400 L0,295 Q95,185 175,285 Q265,135 360,265 Q465,120 580,255 Q690,110 805,255 Q915,145 1020,275 Q1115,175 1200,285 L1200,400 Z" fill={accent} opacity="0.58" />
          <path d="M0,400 L0,335 Q140,225 275,320 Q415,195 570,312 Q730,185 885,315 Q1040,220 1200,330 L1200,400 Z" fill={accent2} opacity="0.72" />
          {Array.from({ length: 24 }).map((_, i) => (
            <circle key={i} cx={Math.round(rng() * 1200)} cy={Math.round(rng() * 320)} r={2 + rng() * 3.5} fill="#FEF08A" opacity={0.55 + rng() * 0.4} />
          ))}
        </g>
      );

    case 'storm_lightning':
      return (
        <g>
          {/* Dramatic forked lightning arcs */}
          {[270, 610, 920].map((x, i) => (
            <g key={i}>
              <polyline
                points={`${x},0 ${x - 28},95 ${x + 18},155 ${x - 32},255 ${x + 12},355`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={i === 1 ? 5.5 : 3.5}
                opacity="0.92"
              />
              <polyline
                points={`${x},0 ${x - 28},95 ${x + 18},155 ${x - 32},255 ${x + 12},355`}
                fill="none"
                stroke={accent}
                strokeWidth={i === 1 ? 14 : 9}
                opacity="0.38"
              />
            </g>
          ))}
        </g>
      );

    case 'ice_blizzard':
      return (
        <g>
          {/* Wind-driven diagonal snow streaks & jagged frost spikes */}
          {Array.from({ length: 28 }).map((_, i) => {
            const x = Math.round(rng() * 1200);
            const y = Math.round(rng() * 360);
            return (
              <line key={i} x1={x} y1={y} x2={x - 75} y2={y + 38} stroke="#FFFFFF" strokeWidth={1.5 + rng() * 2} opacity={0.35 + rng() * 0.45} />
            );
          })}
          <path d="M0,400 L65,295 L130,360 L220,275 L315,365 L1010,365 L1085,270 L1145,355 L1200,285 L1200,400 Z" fill={accent} opacity="0.45" />
        </g>
      );

    case 'flood_wave':
      return (
        <g>
          {/* Towering curling wall of water */}
          <path d="M0,335 Q240,145 520,205 Q780,105 1040,185 Q1135,215 1200,265 L1200,400 L0,400 Z" fill={accent} opacity="0.52" />
          <path d="M0,360 Q280,210 560,265 Q850,180 1200,295 L1200,400 L0,400 Z" fill={accent2} opacity="0.62" />
          <path d="M260,185 Q480,145 720,175" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="18 12" opacity="0.72" />
        </g>
      );

    case 'swarm_creatures':
      return (
        <g>
          {/* Swirling dark swarm silhouette + glowing eyes */}
          {Array.from({ length: 26 }).map((_, i) => {
            const x = 90 + Math.round(rng() * 1020);
            const y = 75 + Math.round(rng() * 230);
            const s = 10 + Math.round(rng() * 14);
            return (
              <g key={i} transform={`translate(${x},${y})`}>
                <path d={`M${-s},0 Q${-s / 2},${-s * 0.7} 0,0 Q${s / 2},${-s * 0.7} ${s},0`} fill="none" stroke={ground} strokeWidth="4" opacity="0.88" />
                <circle cx="0" cy="2" r="2.2" fill={accent} opacity="0.95" />
              </g>
            );
          })}
        </g>
      );

    case 'toxic_gas':
      return (
        <g>
          {/* Billowing luminous miasma clouds */}
          {[140, 340, 560, 790, 1020].map((x, i) => (
            <ellipse
              key={i}
              cx={x}
              cy={290 + (i % 2) * 32}
              rx={165 + (i % 3) * 35}
              ry={68 + (i % 2) * 20}
              fill={i % 2 === 0 ? accent : accent2}
              opacity="0.34"
            />
          ))}
        </g>
      );

    case 'collapse_quake':
      return (
        <g>
          {/* Fractured chasm & tumbling boulders */}
          <polygon points="480,400 545,270 595,315 645,255 715,400" fill="#020617" opacity="0.9" />
          <polyline points="545,270 595,315 645,255" fill="none" stroke={accent} strokeWidth="5" opacity="0.85" />
          {Array.from({ length: 14 }).map((_, i) => {
            const x = 140 + Math.round(rng() * 920);
            const y = 90 + Math.round(rng() * 195);
            const r = 10 + Math.round(rng() * 18);
            return (
              <polygon
                key={i}
                points={`${x},${y - r} ${x + r},${y} ${x + r * 0.5},${y + r} ${x - r},${y + r * 0.4}`}
                fill={ground}
                stroke={accent}
                strokeWidth="1.5"
                opacity="0.85"
              />
            );
          })}
        </g>
      );

    case 'laser_drones':
      return (
        <g>
          {/* Sweeping target lasers from hovering security drones */}
          {[280, 600, 920].map((x, i) => (
            <g key={i}>
              <polygon points={`${x},120 ${x - 95},400 ${x + 95},400`} fill={accent} opacity="0.18" />
              <line x1={x} y1="120" x2={x + (i - 1) * 85} y2="395" stroke={accent} strokeWidth="3" opacity="0.92" />
              <ellipse cx={x} cy="112" rx="34" ry="12" fill={ground} stroke={accent2} strokeWidth="2.5" />
              <circle cx={x} cy="116" r="6" fill={accent} />
            </g>
          ))}
        </g>
      );

    case 'gravity_warp':
      return (
        <g>
          {/* Concentric spacetime warp rings & floating debris */}
          {[75, 130, 195, 265].map((r, i) => (
            <ellipse key={i} cx="600" cy="200" rx={r * 1.45} ry={r * 0.62} fill="none" stroke={i % 2 === 0 ? accent : accent2} strokeWidth="3" strokeDasharray="16 10" opacity={0.62 - i * 0.1} />
          ))}
          <circle cx="600" cy="200" r="34" fill="#020617" stroke={accent} strokeWidth="4" />
        </g>
      );

    case 'artillery_barrage':
      return (
        <g>
          {/* Incoming glowing shell arcs & ground blast plumes */}
          {[240, 560, 880].map((x, i) => (
            <g key={i}>
              <path d={`M${x - 240},0 Q${x - 90},125 ${x},305`} fill="none" stroke={accent} strokeWidth="3" strokeDasharray="10 6" opacity="0.78" />
              <circle cx={x} cy="308" r={52 + (i % 2) * 18} fill={accent} opacity="0.5" />
              <circle cx={x} cy="308" r={26 + (i % 2) * 8} fill="#FEF9C3" opacity="0.82" />
            </g>
          ))}
        </g>
      );

    case 'blood_hunt':
      return (
        <g>
          {/* Crimson mist + prowling eyes along horizon */}
          <rect x="0" y="255" width="1200" height="145" fill={accent} opacity="0.22" />
          {[230, 420, 610, 795, 960].map((x, i) => (
            <g key={i} fill={accent2} opacity="0.95">
              <ellipse cx={x - 10} cy={272 + (i % 2) * 24} rx="5" ry="2.6" />
              <ellipse cx={x + 10} cy={272 + (i % 2) * 24} rx="5" ry="2.6" />
            </g>
          ))}
        </g>
      );

    case 'closing_dome':
      return (
        <g>
          {/* Glowing hexagonal force-field barrier closing inward */}
          <path d="M120,400 A480,340 0 0,1 1080,400" fill="none" stroke={accent} strokeWidth="8" opacity="0.78" />
          <path d="M165,400 A435,305 0 0,1 1035,400" fill="none" stroke={accent2} strokeWidth="3" strokeDasharray="14 8" opacity="0.72" />
          <path d="M0,400 L120,400 A480,340 0 0,1 1080,400 L1200,400 L1200,0 L0,0 Z" fill={accent} opacity="0.14" />
        </g>
      );

    case 'apex_pack':
      return (
        <g>
          {/* Stalking apex silhouettes with blazing eyes */}
          {[280, 600, 910].map((x, i) => (
            <g key={i} transform={`translate(${x},${295 + (i === 1 ? -18 : 8)})`}>
              <path d="M-75,65 Q-45,-15 0,-28 Q45,-15 75,65 Z" fill={ground} opacity="0.95" />
              <circle cx="-16" cy="-4" r="5" fill={accent} />
              <circle cx="16" cy="-4" r="5" fill={accent} />
            </g>
          ))}
        </g>
      );

    case 'sky_flock':
      return (
        <g>
          {/* Swooping massive winged predators across sky */}
          {[210, 440, 620, 820, 1010].map((x, i) => {
            const y = 95 + (i % 3) * 48;
            const s = 34 + (i % 2) * 18;
            return (
              <path
                key={i}
                d={`M${x - s},${y + 12} Q${x - s * 0.45},${y - 24} ${x},${y} Q${x + s * 0.45},${y - 24} ${x + s},${y + 12} Q${x},${y - 6} ${x - s},${y + 12} Z`}
                fill={ground}
                stroke={accent}
                strokeWidth="1.5"
                opacity="0.9"
              />
            );
          })}
        </g>
      );

    case 'abyssal_surge':
      return (
        <g>
          {/* Rising eldritch/sea tentacles & surging dark tide */}
          {[210, 420, 780, 990].map((x, i) => (
            <path
              key={i}
              d={`M${x},400 Q${x + (i % 2 === 0 ? 55 : -55)},275 ${x + (i % 2 === 0 ? -25 : 25)},145 Q${x + (i % 2 === 0 ? 15 : -15)},255 ${x + 36},400 Z`}
              fill={ground}
              stroke={accent}
              strokeWidth="2.5"
              opacity="0.92"
            />
          ))}
          <ellipse cx="600" cy="365" rx="440" ry="48" fill={accent2} opacity="0.34" />
        </g>
      );

    case 'magic_vortex':
      return (
        <g>
          {/* Arcane spiraling vortex & runic circle */}
          <circle cx="600" cy="185" r="128" fill={accent} opacity="0.18" stroke={accent} strokeWidth="3.5" strokeDasharray="12 8" />
          <circle cx="600" cy="185" r="88" fill={accent2} opacity="0.22" stroke={accent2} strokeWidth="2.5" />
          <polygon points="600,72 698,242 502,242" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.72" />
          <polygon points="600,298 698,128 502,128" fill="none" stroke={accent2} strokeWidth="2.5" opacity="0.72" />
        </g>
      );

    case 'stampede_rush':
      return (
        <g>
          {/* Dust clouds & charging horned silhouettes */}
          <ellipse cx="600" cy="338" rx="560" ry="62" fill={accent2} opacity="0.32" />
          {[190, 390, 600, 810, 1010].map((x, i) => (
            <g key={i} transform={`translate(${x},${302 + (i % 2) * 14})`} fill={ground} opacity="0.92">
              <ellipse cx="0" cy="15" rx="48" ry="26" />
              <circle cx="38" cy="2" r="15" />
              <path d="M44,-10 Q60,-28 50,-32" fill="none" stroke={accent} strokeWidth="4" />
            </g>
          ))}
        </g>
      );

    case 'crystal_shatter':
    default:
      return (
        <g>
          {/* Jagged exploding crystal spires */}
          {[160, 340, 600, 860, 1040].map((x, i) => (
            <polygon
              key={i}
              points={`${x - 36},400 ${x},${135 + (i % 2) * 65} ${x + 36},400`}
              fill={i % 2 === 0 ? accent : accent2}
              opacity="0.46"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          ))}
        </g>
      );
  }
}

interface MegaBiomeBannerVisualProps {
  kind: string;
  isNight: boolean;
}

export const MegaBiomeBannerVisual: React.FC<MegaBiomeBannerVisualProps> = ({
  kind,
  isNight,
}) => {
  const entry = MEGA_BANNER_SCENES[kind];
  if (!entry) return null;

  const { backdrop, scene } = entry;
  const rng = makeRng(scene.seed);
  const safeId = kind.replace(/[^a-zA-Z0-9_-]/g, '_');
  const skyGradId = `mb_sky_${safeId}`;
  const glowGradId = `mb_glow_${safeId}`;
  const celX = 240 + Math.round(rng() * 720);
  const celY = 72 + Math.round(rng() * 78);

  const stars = Array.from({ length: 24 }).map((_, i) => ({
    x: Math.round(rng() * 1200),
    y: Math.round(rng() * 210),
    r: 1 + rng() * 1.8,
    o: 0.28 + rng() * 0.52,
    key: i,
  }));

  return (
    <div className="relative w-full h-full overflow-hidden">
      <svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-label={`${entry.biomeName} — ${scene.label}`}
      >
        <defs>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={scene.skyTop} />
            <stop offset="56%" stopColor={scene.skyMid} />
            <stop offset="100%" stopColor={scene.skyBot} />
          </linearGradient>
          <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={scene.accent} stopOpacity="0.65" />
            <stop offset="55%" stopColor={scene.accent2} stopOpacity="0.22" />
            <stop offset="100%" stopColor={scene.skyMid} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Layer 1: Sky gradient, celestial glow, atmospheric stars */}
        <rect width="1200" height="400" fill={`url(#${skyGradId})`} />
        <circle cx={celX} cy={celY} r="185" fill={`url(#${glowGradId})`} />
        <circle cx={celX} cy={celY} r="32" fill={scene.accent} opacity="0.45" />
        <g>
          {stars.map((s) => (
            <circle key={s.key} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={s.o} />
          ))}
        </g>

        {/* Layer 2: Bespoke biome architectural / landscape horizon */}
        {renderBackdrop(backdrop, scene.accent, scene.accent2, scene.ground, scene.seed)}

        {/* Ground base strip */}
        <path
          d="M0,335 Q300,312 600,335 Q900,312 1200,335 L1200,400 L0,400 Z"
          fill={scene.ground}
          opacity="0.86"
        />

        {/* Layer 3: Bespoke scene/event focal artwork */}
        {renderMotif(scene.motif, scene.accent, scene.accent2, scene.ground, scene.seed)}

        {/* Night darkening veil for location scenes */}
        {isNight && scene.category === 'location' && (
          <rect width="1200" height="400" fill="#040814" opacity="0.48" />
        )}

        {/* Subtle cinematic vignette */}
        <rect
          width="1200"
          height="400"
          fill="none"
          stroke="#000000"
          strokeWidth="24"
          opacity="0.24"
        />
      </svg>
    </div>
  );
};
