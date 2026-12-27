import React from 'react';

interface HolodeckBannerProps {
  bannerKey: string;
  isNight?: boolean;
}

/**
 * Bespoke cinematic vector banners for all 8 Star Trek Deck 11 Holodeck Projections
 * (2 TOS, 2 TNG, 2 DS9, 2 VOY) + their 8 unique safety-off Arena Event variants!
 * Every scene includes a subtle holographic LCARS amber-grid shutter flicker along the perimeter
 * so the projection unmistakably reads as a live Deck 11 Holodeck environment.
 */
export const HolodeckProgramBanner: React.FC<HolodeckBannerProps> = ({ bannerKey, isNight = false }) => {
  const isEvent = bannerKey.startsWith('holodeck_ev_');
  const progId = bannerKey.replace(/^holodeck_(ev_)?/, '');

  // Subtle amber Holodeck emitter grid rim overlay (stronger / crimson-amber during safety-off events)
  const renderHoloGridRim = (alertColor = '#F59E0B') => (
    <g opacity={isEvent ? 0.36 : 0.2}>
      <rect x="0" y="0" width="960" height="300" fill="none" stroke={alertColor} strokeWidth={isEvent ? 5 : 3} />
      {[60, 120, 180, 240].map((y) => (
        <line key={`h-${y}`} x1="0" y1={y} x2="88" y2={y} stroke={alertColor} strokeWidth="1" strokeDasharray="6 6" />
      ))}
      {[60, 120, 180, 240].map((y) => (
        <line key={`hr-${y}`} x1="872" y1={y} x2="960" y2={y} stroke={alertColor} strokeWidth="1" strokeDasharray="6 6" />
      ))}
      {[120, 240, 360, 480, 600, 720, 840].map((x) => (
        <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="28" stroke={alertColor} strokeWidth="1" strokeDasharray="4 4" />
      ))}
      {/* Subtle holodeck arch silhouette in upper corner */}
      <path d="M 12 292 L 12 18 L 62 18" fill="none" stroke={alertColor} strokeWidth="2.5" opacity="0.6" />
      <path d="M 948 292 L 948 18 L 898 18" fill="none" stroke={alertColor} strokeWidth="2.5" opacity="0.6" />
    </g>
  );

  const renderScene = () => {
    switch (progId) {
      case 'dixon_hill_noir':
        return (
          <>
            <defs>
              <linearGradient id="hdNoirSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isEvent ? '#1F0C12' : '#090C14'} />
                <stop offset="60%" stopColor={isEvent ? '#3A181E' : '#182032'} />
                <stop offset="100%" stopColor="#0E1118" />
              </linearGradient>
              <radialGradient id="hdNoirLamp" cx="50%" cy="40%" r="45%">
                <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="960" height="300" fill="url(#hdNoirSky)" />
            {/* 1941 San Francisco noir skyline */}
            <path d="M0 240 L0 110 L75 110 L75 80 L150 80 L150 130 L235 130 L235 65 L320 65 L320 120 L420 120 L420 95 L520 95 L520 135 L630 135 L630 70 L735 70 L735 115 L830 115 L830 85 L960 85 L960 240 Z" fill="#111622" />
            {/* Warm lit office windows */}
            {[95, 118, 255, 280, 445, 470, 655, 685, 855].map((x, idx) => (
              <rect key={x} x={x} y={96 + (idx % 3) * 18} width="12" height="16" fill="#F59E0B" opacity={0.45 + (idx % 2) * 0.3} />
            ))}
            {/* Glowing jazz speakeasy neon marquee */}
            <rect x="615" y="138" width="130" height="34" rx="4" fill="#1E0B14" stroke="#F43F5E" strokeWidth="2.5" />
            <line x1="632" y1="155" x2="728" y2="155" stroke="#FDA4AF" strokeWidth="4" strokeDasharray="16 8" />
            {/* Wet cobblestone street & reflection */}
            <rect x="0" y="218" width="960" height="82" fill="#0B0F17" />
            <ellipse cx="320" cy="242" rx="140" ry="30" fill="url(#hdNoirLamp)" />
            {/* Streetlamp & fedora trenchcoat silhouette */}
            <rect x="315" y="96" width="6" height="145" fill="#1E293B" />
            <circle cx="318" cy="96" r="14" fill="#FDE68A" opacity="0.85" />
            {/* Vintage 1941 Packard silhouette */}
            <path d="M470 232 L495 198 L585 198 L615 224 L655 228 L655 246 L460 246 Z" fill="#1F2937" stroke="#475569" strokeWidth="1.5" />
            <circle cx="502" cy="248" r="14" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="614" cy="248" r="14" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            <polygon points="462,232 340,214 340,256" fill="#FEF08A" opacity="0.22" />
            {/* Slanted noir rain streaks */}
            {Array.from({ length: 28 }).map((_, i) => (
              <line key={i} x1={i * 36 + 10} y1="0" x2={i * 36 - 24} y2="300" stroke="#94A3B8" strokeWidth="1" opacity="0.2" />
            ))}
            {isEvent && (
              <g>
                <polygon points="555,214 415,175 430,206" fill="#F97316" opacity="0.72" />
                <polygon points="555,214 445,192 454,210" fill="#FEF08A" opacity="0.9" />
              </g>
            )}
            {renderHoloGridRim(isEvent ? '#EF4444' : '#F59E0B')}
          </>
        );

      case 'sherlock_whitechapel':
        return (
          <>
            <defs>
              <linearGradient id="hdLonSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#09131C" />
                <stop offset="65%" stopColor="#1B3242" />
                <stop offset="100%" stopColor="#26404D" />
              </linearGradient>
            </defs>
            <rect width="960" height="300" fill="url(#hdLonSky)" />
            {/* Pale foggy London moon & Big Ben clocktower silhouette */}
            <circle cx="760" cy="74" r="34" fill="#E0F2FE" opacity="0.32" />
            <path d="M680 230 L680 86 L704 42 L728 86 L728 230 Z" fill="#101E28" />
            <circle cx="704" cy="112" r="13" fill="#FDE68A" opacity="0.78" />
            {/* Victorian Baker Street brownstones & chimneys */}
            <path d="M0 232 L0 105 L45 78 L95 105 L95 85 L180 85 L180 120 L270 90 L350 120 L350 232 Z" fill="#0F1B24" />
            <path d="M760 232 L760 112 L840 82 L960 115 L960 232 Z" fill="#0F1B24" />
            {/* Gaslight streetlamps glowing through swirling pea-soup fog */}
            {[210, 480, 820].map((x) => (
              <g key={x}>
                <rect x={x - 3} y="132" width="6" height="106" fill="#1E293B" />
                <circle cx={x} cy="128" r="36" fill="#38BDF8" opacity="0.16" />
                <circle cx={x} cy="128" r="10" fill="#FEF3C7" opacity="0.92" />
              </g>
            ))}
            {/* Rolling Victorian fog banks */}
            <ellipse cx="220" cy="248" rx="280" ry="44" fill="#94A3B8" opacity="0.22" />
            <ellipse cx="640" cy="256" rx="340" ry="52" fill="#CBD5E1" opacity="0.18" />
            <rect x="0" y="232" width="960" height="68" fill="#0D161F" opacity="0.82" />
            {isEvent && (
              <g opacity="0.72">
                <circle cx="480" cy="145" r="64" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="10 6" />
                <circle cx="480" cy="145" r="42" fill="none" stroke="#F43F5E" strokeWidth="2.5" />
              </g>
            )}
            {renderHoloGridRim(isEvent ? '#EF4444' : '#38BDF8')}
          </>
        );

      case 'vic_fontaine_vegas':
        return (
          <>
            <defs>
              <linearGradient id="hdVegasBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B0622" />
                <stop offset="55%" stopColor="#3B0D3C" />
                <stop offset="100%" stopColor="#17061A" />
              </linearGradient>
              <radialGradient id="hdStageSpot" cx="50%" cy="30%" r="55%">
                <stop offset="0%" stopColor="#F472B6" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="960" height="300" fill="url(#hdVegasBg)" />
            <rect width="960" height="300" fill="url(#hdStageSpot)" />
            {/* Art-deco Vegas stage curtains */}
            <path d="M0 0 L170 0 Q130 140 165 300 L0 300 Z" fill="#500724" opacity="0.85" />
            <path d="M960 0 L790 0 Q830 140 795 300 L960 300 Z" fill="#500724" opacity="0.85" />
            {/* Retro 1962 starburst neon marquee */}
            <ellipse cx="480" cy="76" rx="185" ry="38" fill="#1E0826" stroke="#F472B6" strokeWidth="3" />
            <ellipse cx="480" cy="76" rx="172" ry="29" fill="none" stroke="#FDE047" strokeWidth="1.5" strokeDasharray="8 6" />
            {/* Stage spotlight cones */}
            <polygon points="360,0 280,255 440,255" fill="#FDE68A" opacity="0.14" />
            <polygon points="600,0 520,255 680,255" fill="#F472B6" opacity="0.14" />
            {/* Classic chrome microphone stand & grand piano silhouette */}
            <rect x="477" y="138" width="6" height="98" fill="#E2E8F0" />
            <rect x="469" y="124" width="22" height="22" rx="8" fill="#CBD5E1" stroke="#F472B6" strokeWidth="1.5" />
            <path d="M560 226 L680 226 L695 186 L615 178 L560 198 Z" fill="#0F0516" stroke="#EC4899" strokeWidth="1.5" />
            {/* Velvet casino floor & roulette table */}
            <rect x="0" y="232" width="960" height="68" fill="#23071E" />
            <ellipse cx="260" cy="252" rx="74" ry="20" fill="#065F46" stroke="#FBBF24" strokeWidth="3" />
            {isEvent && (
              <g>
                <line x1="210" y1="180" x2="720" y2="142" stroke="#FDE047" strokeWidth="3" opacity="0.85" />
                <line x1="750" y1="196" x2="290" y2="155" stroke="#FB7185" strokeWidth="3" opacity="0.85" />
              </g>
            )}
            {renderHoloGridRim(isEvent ? '#EF4444' : '#EC4899')}
          </>
        );

      case 'alamo_bastion':
        return (
          <>
            <defs>
              <linearGradient id="hdAlamoSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isEvent ? '#3B110B' : '#2E1A12'} />
                <stop offset="52%" stopColor={isEvent ? '#9A3412' : '#B45309'} />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <rect width="960" height="300" fill="url(#hdAlamoSky)" />
            {/* Blazing dawn sun */}
            <circle cx="480" cy="145" r="54" fill="#FEF08A" opacity="0.58" />
            {/* Iconic curved Alamo mission chapel facade & adobe walls */}
            <path d="M0 245 L0 165 L260 165 L260 120 Q365 62 480 62 Q595 62 700 120 L700 165 L960 165 L960 245 Z" fill="#5C3A21" stroke="#3F2413" strokeWidth="2.5" />
            {/* Arched mission doorway & windows */}
            <path d="M446 245 L446 180 Q480 148 514 180 L514 245 Z" fill="#1C1009" />
            <rect x="355" y="138" width="24" height="34" rx="10" fill="#2A170D" />
            <rect x="581" y="138" width="24" height="34" rx="10" fill="#2A170D" />
            {/* Timber palisades & cannon embrasures */}
            <rect x="0" y="242" width="960" height="58" fill="#3B2313" />
            {[110, 175, 785, 850].map((x) => (
              <rect key={x} x={x} y="176" width="28" height="18" fill="#1F120A" />
            ))}
            {/* Cannon smoke plumes */}
            <circle cx="140" cy="152" r="34" fill="#E7E5E4" opacity="0.28" />
            <circle cx="815" cy="144" r="40" fill="#E7E5E4" opacity="0.26" />
            {isEvent && (
              <g>
                <circle cx="315" cy="148" r="38" fill="#F97316" opacity="0.72" />
                <circle cx="315" cy="148" r="20" fill="#FEF08A" opacity="0.9" />
                <circle cx="660" cy="134" r="32" fill="#EF4444" opacity="0.65" />
              </g>
            )}
            {renderHoloGridRim(isEvent ? '#EF4444' : '#F59E0B')}
          </>
        );

      case 'captain_proton_fortress':
        return (
          <>
            <defs>
              <linearGradient id="hdProtonBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#09090B" />
                <stop offset="58%" stopColor="#27272A" />
                <stop offset="100%" stopColor="#18181B" />
              </linearGradient>
            </defs>
            {/* Classic 1939 monochrome B-movie black-and-white palette */}
            <rect width="960" height="300" fill="url(#hdProtonBg)" />
            {/* Retro ringed Saturn planet & starfield */}
            <circle cx="195" cy="78" r="32" fill="#D4D4D8" opacity="0.7" />
            <ellipse cx="195" cy="78" rx="64" ry="12" fill="none" stroke="#F4F4F5" strokeWidth="3.5" opacity="0.75" transform="rotate(-14 195 78)" />
            {/* Silver retro finned rocketship silhouette */}
            <path d="M480 34 Q518 92 512 198 L448 198 Q442 92 480 34 Z" fill="#E4E4E7" stroke="#52525B" strokeWidth="2.5" />
            <path d="M448 164 L416 218 L452 198 Z" fill="#A1A1AA" />
            <path d="M512 164 L544 218 L508 198 Z" fill="#A1A1AA" />
            <circle cx="480" cy="108" r="14" fill="#27272A" stroke="#F4F4F5" strokeWidth="3" />
            {/* Towering B-movie Tesla lightning coils */}
            {[285, 675].map((x) => (
              <g key={x}>
                <rect x={x - 10} y="102" width="20" height="138" fill="#3F3F46" />
                {[118, 138, 158, 178].map((y) => (
                  <rect key={y} x={x - 24} y={y} width="48" height="7" rx="3" fill="#A1A1AA" />
                ))}
                <circle cx={x} cy="92" r="16" fill="#F4F4F5" />
              </g>
            ))}
            {/* Crackling white-silver lightning bolts */}
            <polyline points="285,92 365,68 410,104 456,82" fill="none" stroke="#FFFFFF" strokeWidth={isEvent ? 4.5 : 2.5} opacity="0.9" />
            <polyline points="675,92 600,64 554,108 506,86" fill="none" stroke="#FFFFFF" strokeWidth={isEvent ? 4.5 : 2.5} opacity="0.9" />
            {/* Metallic laboratory floor */}
            <rect x="0" y="232" width="960" height="68" fill="#18181B" stroke="#71717A" strokeWidth="2" />
            {renderHoloGridRim(isEvent ? '#F43F5E' : '#E4E4E7')}
          </>
        );

      case 'fair_haven_village':
        return (
          <>
            <defs>
              <linearGradient id="hdIrishSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isEvent ? '#05151E' : '#0C2434'} />
                <stop offset="60%" stopColor={isEvent ? '#134E4A' : '#1E4E5F'} />
                <stop offset="100%" stopColor="#0F2C38" />
              </linearGradient>
            </defs>
            <rect width="960" height="300" fill="url(#hdIrishSky)" />
            {/* Stormy emerald Irish coastal cliffs */}
            <path d="M0 245 L0 128 L120 112 L240 160 L345 198 L345 245 Z" fill="#11382B" />
            <path d="M635 245 L725 142 L845 110 L960 126 L960 245 Z" fill="#11382B" />
            {/* Stone village cottages & Sullivan's Pub with warm glowing hearth windows */}
            <rect x="330" y="156" width="145" height="84" fill="#2D3748" stroke="#1A202C" strokeWidth="2" />
            <polygon points="320,158 402,108 485,158" fill="#1E293B" />
            <rect x="355" y="182" width="26" height="28" fill="#FBBF24" opacity="0.9" />
            <rect x="424" y="182" width="26" height="28" fill="#FBBF24" opacity="0.9" />
            <rect x="505" y="172" width="110" height="68" fill="#334155" />
            <polygon points="496,174 560,132 624,174" fill="#1E293B" />
            <rect x="546" y="194" width="22" height="24" fill="#F59E0B" opacity="0.85" />
            {/* Crashing Atlantic breakers */}
            <rect x="0" y="236" width="960" height="64" fill="#0B2E3C" />
            <path d="M0 248 Q120 226 240 248 T480 248 T720 248 T960 248" fill="none" stroke="#99F6E4" strokeWidth="3" opacity="0.55" />
            {isEvent && (
              <polyline points="720,0 685,72 718,95 668,180" fill="none" stroke="#E0F2FE" strokeWidth="4.5" opacity="0.92" />
            )}
            {renderHoloGridRim(isEvent ? '#38BDF8' : '#10B981')}
          </>
        );

      case 'shore_leave_camelot':
        return (
          <>
            <defs>
              <linearGradient id="hdShoreSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isEvent ? '#1E1B4B' : '#1D4ED8'} />
                <stop offset="55%" stopColor={isEvent ? '#4C1D95' : '#60A5FA'} />
                <stop offset="100%" stopColor={isEvent ? '#312E81' : '#BFDBFE'} />
              </linearGradient>
            </defs>
            <rect width="960" height="300" fill="url(#hdShoreSky)" />
            {/* Enchanted sunlit rolling meadow hills */}
            <path d="M0 240 Q240 168 480 212 T960 198 L960 300 L0 300 Z" fill="#15803D" />
            <path d="M0 258 Q310 215 620 248 T960 236 L960 300 L0 300 Z" fill="#14532D" />
            {/* Medieval tournament silk pavilion tents & fluttering pennants */}
            <polygon points="210,218 265,126 320,218" fill="#E11D48" stroke="#FDE047" strokeWidth="2.5" />
            <line x1="265" y1="98" x2="265" y2="128" stroke="#FDE047" strokeWidth="3" />
            <polygon points="265,98 308,108 265,118" fill="#FDE047" />
            <polygon points="620,214 680,118 740,214" fill="#4F46E5" stroke="#E0E7FF" strokeWidth="2.5" />
            <line x1="680" y1="90" x2="680" y2="120" stroke="#E0E7FF" strokeWidth="3" />
            <polygon points="680,90 726,100 680,110" fill="#38BDF8" />
            {/* Shimmering manifestation illusion rings */}
            <circle cx="480" cy="148" r="52" fill="none" stroke="#E0E7FF" strokeWidth="2" strokeDasharray="8 6" opacity="0.7" />
            <circle cx="480" cy="148" r="28" fill="#818CF8" opacity="0.28" />
            {isEvent && (
              <g>
                <circle cx="480" cy="148" r="78" fill="none" stroke="#F43F5E" strokeWidth="3.5" opacity="0.85" />
              </g>
            )}
            {renderHoloGridRim(isEvent ? '#F43F5E' : '#818CF8')}
          </>
        );

      case 'magna_roma_colosseum':
      default:
        return (
          <>
            <defs>
              <linearGradient id="hdRomaSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isEvent ? '#29090D' : '#1E1B2E'} />
                <stop offset="55%" stopColor={isEvent ? '#7F1D1D' : '#4C1D24'} />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
            </defs>
            <rect width="960" height="300" fill="url(#hdRomaSky)" />
            {/* Stadium television floodlights beaming onto the marble sand */}
            <polygon points="150,20 340,260 50,260" fill="#FEF3C7" opacity="0.16" />
            <polygon points="810,20 910,260 620,260" fill="#FEF3C7" opacity="0.16" />
            {/* Towering curved Colosseum marble arches */}
            <rect x="0" y="96" width="960" height="138" fill="#D6D3D1" opacity="0.85" />
            {Array.from({ length: 11 }).map((_, idx) => {
              const x = 22 + idx * 86;
              return (
                <g key={x}>
                  <path d={`M${x} 234 L${x} 168 Q${x + 28} 138 ${x + 56} 168 L${x + 56} 234 Z`} fill="#292524" />
                  <path d={`M${x + 6} 134 L${x + 6} 112 Q${x + 28} 96 ${x + 50} 112 L${x + 50} 134 Z`} fill="#44403C" />
                </g>
              );
            })}
            {/* Crimson imperial banners */}
            {[205, 480, 755].map((x) => (
              <polygon key={x} points={`${x - 16},96 ${x + 16},96 ${x + 16},162 ${x},176 ${x - 16},162`} fill="#B91C1C" stroke="#FACC15" strokeWidth="2" />
            ))}
            {/* Arena sand floor */}
            <rect x="0" y="228" width="960" height="72" fill="#D97706" opacity="0.88" />
            <ellipse cx="480" cy="266" rx="340" ry="26" fill="#F59E0B" opacity="0.45" />
            {renderHoloGridRim(isEvent ? '#EF4444' : '#F59E0B')}
          </>
        );
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <svg
        viewBox="0 0 960 300"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full object-cover"
        aria-hidden="true"
      >
        {renderScene()}
      </svg>
      {isNight && !isEvent && (
        <div className="pointer-events-none absolute inset-0 bg-[#040916]/44" />
      )}
    </div>
  );
};
