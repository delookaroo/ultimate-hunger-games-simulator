import React from 'react';

export const THEME_RESULT_BANNER_KEYS = [
  // Mordor (lotr_mordor)
  'mordor_res_ring_destroyed',
  'mordor_res_ringwraith',
  'mordor_res_two_victors',
  'mordor_res_no_victor',
  // Mortal Kombat: Outworld (mortal_kombat_outworld)
  'mk_res_champion',
  'mk_res_co_champions',
  'mk_res_no_victor',
  // Halo: Installation 04 (halo_ring)
  'halo_res_spartan_victor',
  'halo_res_fireteam_victors',
  'halo_res_no_victor',
  // Star Trek: USS Enterprise (star_trek_enterprise)
  'trek_res_borg_victory',
  'trek_res_starfleet_solo',
  'trek_res_starfleet_duo',
  'trek_res_no_victor',
  // Star Wars: Tatooine (star_wars_tatooine)
  'sw_res_jedi',
  'sw_res_sith',
  'sw_res_outlaw',
  'sw_res_no_victor',
  // The Simpsons: Springfield (springfield)
  'simpsons_res_champion',
  'simpsons_res_no_victor',
  // Mad Max (mad_max)
  'madmax_res_road_warrior',
  'madmax_res_no_victor',
  // Monster Tamer (monster_tamer)
  'tamer_res_hall_of_fame',
  'tamer_res_legendary_master',
  'tamer_res_co_champions',
  'tamer_res_no_victor',
  // Shrek's Swamp (shreks_swamp)
  'shrek_res_swamp_reclaimed',
  'shrek_res_duloc_takeover',
  // Fallout: Capital Wasteland (fallout_wasteland)
  'fallout_res_vault_victor',
  'fallout_res_ghoul_victor',
  'fallout_res_co_victors',
  'fallout_res_no_victor',
  // Hyrule: Shattered Kingdom (zelda_hyrule)
  'hyrule_res_hero',
  'hyrule_res_wild_victor',
  'hyrule_res_co_champions',
  'hyrule_res_calamity',
  // Superhero Biomes (X-Men, Spider-Man, Marvel, Batman, Green Lantern, DC)
  'xmen_res_mutants_triumph',
  'xmen_res_sentinels_win',
  'spidey_res_hero_nyc',
  'spidey_res_sinister_fall',
  'marvel_res_avengers_triumph',
  'marvel_res_snap_ashes',
  'batman_res_dark_knight',
  'batman_res_arkham_chaos',
  'gl_res_corps_triumph',
  'gl_res_yellow_victory',
  'gl_res_red_victory',
  'gl_res_blue_victory',
  'gl_res_indigo_victory',
  'gl_res_violet_victory',
  'gl_res_orange_victory',
  'gl_res_white_victory',
  'gl_res_spectrum_generic',
  'gl_res_blackest_night',
  'dc_res_justice_dawn',
  'dc_res_apokolips_fall',
  // Other Middle-earth Biomes (Shire, Elven Realms, Gondor/Rohan, Moria/Erebor/Lake-town, Isengard)
  'lotr_res_shire_peace',
  'lotr_res_shire_scoured',
  'lotr_res_elven_haven',
  'lotr_res_elven_fading',
  'lotr_res_gondor_rohan',
  'lotr_res_kingdoms_fallen',
  'lotr_res_mountain_king',
  'lotr_res_shadow_flame',
  'lotr_res_isengard_broken',
  'lotr_res_orthanc_dominion',
  // Hunger Games Sequel Biomes (Clockwork Archipelago & The Capitol)
  'archipelago_res_breakout',
  'archipelago_res_victor',
  'archipelago_res_collapse',
  'capitol_res_rebellion_victory',
  'capitol_res_capitol_victory',
  'capitol_res_pvp_victor',
  // Willy Wonka's Chocolate Factory
  'wonka_res_heir_elevator',
  'wonka_res_survivor',
  'wonka_res_oompa_finale',
] as const;

export type ThemeResultBannerKey = (typeof THEME_RESULT_BANNER_KEYS)[number];

const THEME_RESULT_KEY_SET = new Set<string>(THEME_RESULT_BANNER_KEYS);

export function isThemeResultBannerKey(key: string): key is ThemeResultBannerKey {
  return THEME_RESULT_KEY_SET.has(key);
}

interface ThemeResultVectorBannerProps {
  kind: ThemeResultBannerKey;
  alt: string;
}

export const ThemeResultVectorBanner: React.FC<ThemeResultVectorBannerProps> = ({ kind, alt }) => {
  switch (kind) {
    // ── MORDOR ────────────────────────────────────────────────────────────
    case 'mordor_res_ring_destroyed':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="mordorDestroySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B1F3A" />
              <stop offset="50%" stopColor="#7C2D12" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <radialGradient id="mordorDawnBurst" cx="50%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#F97316" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#mordorDestroySky)" />
          <rect width="1200" height="420" fill="url(#mordorDawnBurst)" />
          {/* Crumbling Barad-dur silhouette & Mount Doom */}
          <path d="M0,335 L210,255 L340,310 L510,165 L690,165 L860,310 L1020,245 L1200,330 L1200,420 L0,420 Z" fill="#1C1917" />
          <path d="M540,165 L600,260 L660,165 Z" fill="#F97316" opacity="0.85" />
          {/* Melting One Ring sinking into bright dawn fire */}
          <circle cx="600" cy="145" r="42" fill="none" stroke="#FDE047" strokeWidth="9" strokeDasharray="18 8" />
          <circle cx="600" cy="145" r="56" fill="none" stroke="#FB923C" strokeWidth="2.5" opacity="0.65" />
          {/* Great Eagles silhouette soaring into breaking clouds */}
          <path d="M270,118 Q295,100 320,115 Q345,100 370,118 Q345,112 320,124 Q295,112 270,118 Z" fill="#FEF3C7" opacity="0.9" />
          <path d="M840,104 Q862,89 884,102 Q906,89 928,104 Q906,99 884,110 Q862,99 840,104 Z" fill="#FEF3C7" opacity="0.85" />
        </svg>
      );

    case 'mordor_res_ringwraith':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="mordorWraithSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#09070B" />
              <stop offset="58%" stopColor="#2E1019" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#mordorWraithSky)" />
          <circle cx="600" cy="150" r="105" fill="#DC2626" opacity="0.22" />
          <path d="M0,320 L260,265 L480,315 L720,315 L940,260 L1200,320 L1200,420 L0,420 Z" fill="#0F0B10" />
          {/* Crowned Nazgul Ring-Lord */}
          <g transform="translate(600,255)">
            <path d="M-55,140 L-32,-42 L0,-84 L32,-42 L55,140 Z" fill="#09070B" stroke="#EF4444" strokeWidth="2" />
            <path d="M-24,-78 L-14,-108 L-5,-82 L0,-116 L5,-82 L14,-108 L24,-78 Z" fill="#991B1B" stroke="#F59E0B" strokeWidth="1.5" />
            <circle cx="0" cy="-16" r="14" fill="none" stroke="#FACC15" strokeWidth="4" />
            <circle cx="-7" cy="-54" r="2.6" fill="#EF4444" />
            <circle cx="7" cy="-54" r="2.6" fill="#EF4444" />
          </g>
        </svg>
      );

    case 'mordor_res_two_victors':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="mordorDuoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="55%" stopColor="#475569" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#mordorDuoSky)" />
          <circle cx="600" cy="145" r="80" fill="#FEF3C7" opacity="0.45" />
          <path d="M0,315 Q300,260 600,305 T1200,290 L1200,420 L0,420 Z" fill="#1E242B" />
          {[530, 670].map((x) => (
            <g key={x} transform={`translate(${x},255)`}>
              <circle cx="0" cy="-38" r="13" fill="#0F172A" stroke="#FDE68A" strokeWidth="1.5" />
              <path d="M-24,-20 L24,-20 L38,85 L-38,85 Z" fill="#1E293B" stroke="#D4AF37" strokeWidth="1.8" />
            </g>
          ))}
        </svg>
      );

    case 'mordor_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="mordorEyeSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090404" />
              <stop offset="58%" stopColor="#450A0A" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#mordorEyeSky)" />
          {/* Barad-dur twin horns */}
          <path d="M510,420 L545,175 L568,125 L575,180 L625,180 L632,125 L655,175 L690,420 Z" fill="#0A0606" stroke="#7F1D1D" strokeWidth="2" />
          {/* Great Eye of Sauron */}
          <ellipse cx="600" cy="142" rx="76" ry="38" fill="#F97316" stroke="#FDE047" strokeWidth="4" />
          <ellipse cx="600" cy="142" rx="48" ry="26" fill="#EF4444" />
          <ellipse cx="600" cy="142" rx="9" ry="30" fill="#090404" />
          <path d="M0,340 L240,290 L470,350 L730,350 L960,285 L1200,340 L1200,420 L0,420 Z" fill="#140707" />
        </svg>
      );

    // ── MORTAL KOMBAT: OUTWORLD ───────────────────────────────────────────
    case 'mk_res_champion':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="mkSoloSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C091F" />
              <stop offset="55%" stopColor="#7C2D12" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#mkSoloSky)" />
          <circle cx="600" cy="155" r="95" fill="none" stroke="#FACC15" strokeWidth="8" opacity="0.8" />
          <circle cx="600" cy="155" r="76" fill="#991B1B" opacity="0.55" />
          <path d="M0,335 L350,275 L850,275 L1200,335 L1200,420 L0,420 Z" fill="#18121E" />
          <g transform="translate(600,255)">
            <circle cx="0" cy="-42" r="15" fill="#0F172A" stroke="#FACC15" strokeWidth="2" />
            <path d="M-26,-20 L26,-20 L40,85 L-40,85 Z" fill="#0F172A" stroke="#F97316" strokeWidth="2.2" />
          </g>
        </svg>
      );

    case 'mk_res_co_champions':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="mkDuoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1A0B24" />
              <stop offset="55%" stopColor="#581C87" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#mkDuoSky)" />
          <circle cx="600" cy="148" r="90" fill="none" stroke="#FDE047" strokeWidth="6" opacity="0.7" />
          <path d="M0,325 L1200,325 L1200,420 L0,420 Z" fill="#140D1B" />
          {[520, 680].map((x) => (
            <g key={x} transform={`translate(${x},250)`}>
              <circle cx="0" cy="-40" r="14" fill="#0F172A" stroke="#FACC15" strokeWidth="2" />
              <path d="M-22,-20 L22,-20 L34,82 L-34,82 Z" fill="#111827" stroke="#F59E0B" strokeWidth="2" />
            </g>
          ))}
        </svg>
      );

    case 'mk_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="mkNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D0614" />
              <stop offset="55%" stopColor="#4C1D95" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#mkNoneSky)" />
          {/* Outworld Portal & Kahn Hammer */}
          <ellipse cx="600" cy="165" rx="140" ry="70" fill="#22C55E" opacity="0.22" stroke="#4ADE80" strokeWidth="3" />
          <path d="M585,95 L615,95 L615,300 L585,300 Z" fill="#374151" />
          <rect x="530" y="90" width="140" height="58" rx="6" fill="#7F1D1D" stroke="#F59E0B" strokeWidth="3" />
          <path d="M0,330 L1200,330 L1200,420 L0,420 Z" fill="#120915" />
        </svg>
      );

    // ── HALO: INSTALLATION 04 ─────────────────────────────────────────────
    case 'halo_res_spartan_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="haloSoloSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#041526" />
              <stop offset="55%" stopColor="#0369A1" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#haloSoloSky)" />
          {/* Iconic Halo Ring arc across the sky */}
          <path d="M180,420 Q420,25 600,25 Q780,25 1020,420" fill="none" stroke="#BAE6FD" strokeWidth="26" opacity="0.55" />
          <path d="M180,420 Q420,25 600,25 Q780,25 1020,420" fill="none" stroke="#38BDF8" strokeWidth="4" />
          {/* Pelican dropship silhouette */}
          <path d="M800,145 L880,125 L945,145 L905,165 L830,165 Z" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
          <path d="M0,320 L340,275 L760,315 L1200,285 L1200,420 L0,420 Z" fill="#0F172A" />
          <g transform="translate(560,255)">
            <rect x="-15" y="-52" width="30" height="26" rx="6" fill="#166534" stroke="#FACC15" strokeWidth="2.5" />
            <rect x="-10" y="-45" width="20" height="10" rx="2" fill="#FACC15" />
            <path d="M-24,-22 L24,-22 L32,78 L-32,78 Z" fill="#14532D" stroke="#4ADE80" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'halo_res_fireteam_victors':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="haloDuoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#061A2E" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#7DD3FC" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#haloDuoSky)" />
          <path d="M160,420 Q420,20 600,20 Q780,20 1040,420" fill="none" stroke="#E0F2FE" strokeWidth="22" opacity="0.5" />
          <path d="M0,320 L1200,320 L1200,420 L0,420 Z" fill="#0F172A" />
          {[525, 675].map((x) => (
            <g key={x} transform={`translate(${x},255)`}>
              <rect x="-14" y="-50" width="28" height="24" rx="5" fill="#166534" stroke="#FACC15" strokeWidth="2" />
              <rect x="-9" y="-43" width="18" height="9" rx="2" fill="#FACC15" />
              <path d="M-22,-22 L22,-22 L30,74 L-30,74 Z" fill="#14532D" stroke="#38BDF8" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
      );

    case 'halo_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="haloNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#04121C" />
              <stop offset="55%" stopColor="#14532D" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#haloNoneSky)" />
          {/* Firing Halo Pulse Beam */}
          <rect x="572" y="0" width="56" height="420" fill="#7DD3FC" opacity="0.7" />
          <rect x="588" y="0" width="24" height="420" fill="#F0F9FF" />
          <circle cx="600" cy="210" r="135" fill="none" stroke="#38BDF8" strokeWidth="6" strokeDasharray="16 10" />
          <path d="M0,335 Q300,295 600,330 T1200,320 L1200,420 L0,420 Z" fill="#091C14" />
        </svg>
      );

    // ── STAR TREK: USS ENTERPRISE ─────────────────────────────────────────
    case 'trek_res_borg_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#030D08" />
          {/* Borg Cube */}
          <g transform="translate(600,200)">
            <rect x="-110" y="-110" width="220" height="220" fill="#0A1F14" stroke="#22C55E" strokeWidth="4" />
            {[-75, -35, 5, 45, 85].map((p) => (
              <g key={p}>
                <line x1={p} y1="-110" x2={p} y2="110" stroke="#16A34A" strokeWidth="2" opacity="0.55" />
                <line x1="-110" y1={p} x2="110" y2={p} stroke="#16A34A" strokeWidth="2" opacity="0.55" />
              </g>
            ))}
            <circle cx="0" cy="0" r="34" fill="#22C55E" opacity="0.32" />
            <circle cx="0" cy="0" r="14" fill="#86EFAC" />
          </g>
        </svg>
      );

    case 'trek_res_starfleet_solo':
    case 'trek_res_starfleet_duo':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="trekWinSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#030712" />
              <stop offset="55%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#trekWinSky)" />
          {/* Warp streaks */}
          {[80, 140, 210, 290, 350].map((y) => (
            <line key={y} x1="0" y1={y} x2="1200" y2={y - 18} stroke="#BAE6FD" strokeWidth="1.5" opacity="0.35" />
          ))}
          {/* Starfleet Delta Emblem */}
          <path d="M600,72 L670,295 Q600,248 530,295 Z" fill="#FACC15" fillOpacity="0.22" stroke="#FDE047" strokeWidth="5" />
          {kind === 'trek_res_starfleet_duo' ? (
            <>
              <circle cx="545" cy="215" r="18" fill="#FDE047" opacity="0.8" />
              <circle cx="655" cy="215" r="18" fill="#38BDF8" opacity="0.8" />
            </>
          ) : (
            <circle cx="600" cy="205" r="22" fill="#FDE047" opacity="0.85" />
          )}
        </svg>
      );

    case 'trek_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#050814" />
          <ellipse cx="600" cy="195" rx="180" ry="62" fill="#1E293B" stroke="#EF4444" strokeWidth="3" opacity="0.85" />
          <line x1="485" y1="145" x2="725" y2="250" stroke="#F97316" strokeWidth="4" strokeDasharray="12 8" />
          <circle cx="660" cy="175" r="26" fill="#EF4444" opacity="0.45" />
        </svg>
      );

    // ── STAR WARS: TATOOINE ───────────────────────────────────────────────
    case 'sw_res_jedi':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="swJediSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C1B33" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#swJediSky)" />
          {/* Twin Suns of Tatooine */}
          <circle cx="480" cy="135" r="48" fill="#FEF08A" opacity="0.88" />
          <circle cx="565" cy="168" r="32" fill="#FDBA74" opacity="0.8" />
          <path d="M0,310 Q320,270 640,305 T1200,295 L1200,420 L0,420 Z" fill="#78350F" />
          {/* Glowing Blue Lightsaber */}
          <line x1="650" y1="295" x2="735" y2="120" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" opacity="0.55" />
          <line x1="650" y1="295" x2="735" y2="120" stroke="#E0F2FE" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'sw_res_sith':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="swSithSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0B0408" />
              <stop offset="58%" stopColor="#450A0A" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#swSithSky)" />
          <path d="M0,315 Q360,280 720,315 T1200,300 L1200,420 L0,420 Z" fill="#1C0A0A" />
          {/* Crimson Lightsaber */}
          <line x1="560" y1="305" x2="665" y2="110" stroke="#EF4444" strokeWidth="16" strokeLinecap="round" opacity="0.65" />
          <line x1="560" y1="305" x2="665" y2="110" stroke="#FECACA" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'sw_res_outlaw':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="swOutlawSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C1917" />
              <stop offset="55%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#swOutlawSky)" />
          <circle cx="810" cy="128" r="44" fill="#FDE68A" opacity="0.82" />
          <circle cx="885" cy="162" r="28" fill="#FB923C" opacity="0.78" />
          <path d="M0,310 Q320,275 640,308 T1200,295 L1200,420 L0,420 Z" fill="#451A03" />
          {/* Mandalorian T-visor helmet silhouette */}
          <g transform="translate(590,230)">
            <path d="M-32,-48 Q0,-75 32,-48 L36,15 L0,35 L-36,15 Z" fill="#334155" stroke="#D4AF37" strokeWidth="2.5" />
            <path d="M-24,-24 L24,-24 L24,-12 L6,-12 L6,22 L-6,22 L-6,-12 L-24,-12 Z" fill="#090D16" />
          </g>
        </svg>
      );

    case 'sw_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="swNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#261207" />
              <stop offset="58%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#swNoneSky)" />
          <path d="M0,295 L1200,295 L1200,420 L0,420 Z" fill="#78350F" />
          {/* Great Pit of Carkoon / Sarlacc */}
          <ellipse cx="600" cy="318" rx="220" ry="68" fill="#1C0C05" stroke="#D97706" strokeWidth="4" />
          <ellipse cx="600" cy="318" rx="135" ry="38" fill="#090302" stroke="#F59E0B" strokeWidth="3" strokeDasharray="10 8" />
        </svg>
      );

    // ── THE SIMPSONS: SPRINGFIELD ─────────────────────────────────────────
    case 'simpsons_res_champion':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#38BDF8" />
          {/* Iconic puffy Springfield clouds */}
          <g fill="#FFFFFF">
            <circle cx="220" cy="115" r="44" />
            <circle cx="268" cy="105" r="54" />
            <circle cx="322" cy="118" r="42" />
            <circle cx="880" cy="102" r="46" />
            <circle cx="935" cy="94" r="56" />
            <circle cx="990" cy="108" r="40" />
          </g>
          {/* Giant celebratory pink frosted donut */}
          <circle cx="600" cy="210" r="92" fill="#F472B6" stroke="#1E293B" strokeWidth="6" />
          <circle cx="600" cy="210" r="32" fill="#38BDF8" stroke="#1E293B" strokeWidth="5" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#22C55E" stroke="#1E293B" strokeWidth="4" />
        </svg>
      );

    case 'simpsons_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <rect width="1200" height="420" fill="#1E1B4B" />
          {/* Kang & Kodos Saucer + Nuclear Cooling Towers */}
          <path d="M360,420 L395,215 L485,215 L520,420 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="5" />
          <path d="M680,420 L715,215 L805,215 L840,420 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="5" />
          <ellipse cx="600" cy="128" rx="140" ry="34" fill="#A855F7" stroke="#0F172A" strokeWidth="5" />
          <path d="M530,115 Q600,40 670,115 Z" fill="#86EFAC" opacity="0.85" stroke="#0F172A" strokeWidth="4" />
          <polygon points="560,162 640,162 720,420 480,420" fill="#4ADE80" opacity="0.32" />
        </svg>
      );

    // ── MAD MAX ───────────────────────────────────────────────────────────
    case 'madmax_res_road_warrior':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="madmaxWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#431407" />
              <stop offset="55%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#madmaxWinSky)" />
          <circle cx="600" cy="165" r="88" fill="#FEF08A" opacity="0.72" />
          <path d="M0,315 L1200,315 L1200,420 L0,420 Z" fill="#291408" />
          {/* Chrome Flaming Wheel */}
          <circle cx="600" cy="235" r="64" fill="#1C1917" stroke="#E2E8F0" strokeWidth="8" />
          <circle cx="600" cy="235" r="24" fill="#F97316" stroke="#FEF08A" strokeWidth="3" />
        </svg>
      );

    case 'madmax_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="madmaxNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C0B05" />
              <stop offset="55%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#madmaxNoneSky)" />
          <path d="M0,320 Q300,275 600,315 T1200,305 L1200,420 L0,420 Z" fill="#1C0D06" />
          <path d="M480,320 L550,230 L650,245 L720,320 Z" fill="#0F0906" stroke="#F97316" strokeWidth="3" />
        </svg>
      );

    // ── MONSTER TAMER ─────────────────────────────────────────────────────
    case 'tamer_res_hall_of_fame':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="tamerWinSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="55%" stopColor="#B91C1C" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#tamerWinSky)" />
          {/* Hall of Fame Capture Orb Emblem */}
          <g transform="translate(600,205)">
            <circle cx="0" cy="0" r="88" fill="#F8FAFC" stroke="#0F172A" strokeWidth="8" />
            <path d="M-88,0 A88,88 0 0,1 88,0 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="6" />
            <line x1="-88" y1="0" x2="88" y2="0" stroke="#0F172A" strokeWidth="10" />
            <circle cx="0" cy="0" r="26" fill="#FDE047" stroke="#0F172A" strokeWidth="7" />
          </g>
        </svg>
      );

    case 'tamer_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="tamerNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="58%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#581C87" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#tamerNoneSky)" />
          <path d="M0,320 L1200,320 L1200,420 L0,420 Z" fill="#090D16" />
          <circle cx="600" cy="215" r="72" fill="none" stroke="#94A3B8" strokeWidth="6" strokeDasharray="24 14" />
          <line x1="545" y1="160" x2="655" y2="270" stroke="#EF4444" strokeWidth="6" />
        </svg>
      );

    // ── SHREK'S SWAMP ─────────────────────────────────────────────────────
    case 'shrek_res_swamp_reclaimed':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="shrekWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14532D" />
              <stop offset="55%" stopColor="#65A30D" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#shrekWinSky)" />
          <circle cx="600" cy="145" r="76" fill="#FEF08A" opacity="0.65" />
          <path d="M0,315 Q300,280 600,312 T1200,305 L1200,420 L0,420 Z" fill="#1A2E05" />
          {/* Wooden Swamp Cabin & "BEWARE OGRE" sign silhouette */}
          <path d="M510,320 L535,195 Q600,155 665,195 L690,320 Z" fill="#451A03" stroke="#A3E635" strokeWidth="3" />
          <rect x="578" y="248" width="44" height="72" rx="18" fill="#FACC15" opacity="0.82" />
        </svg>
      );

    case 'shrek_res_duloc_takeover':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="shrekNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="58%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#shrekNoneSky)" />
          {/* Towering white Duloc Keep */}
          <rect x="530" y="95" width="140" height="240" fill="#E2E8F0" stroke="#991B1B" strokeWidth="4" />
          <polygon points="520,95 600,35 680,95" fill="#B91C1C" stroke="#FACC15" strokeWidth="3" />
          <path d="M0,325 L1200,325 L1200,420 L0,420 Z" fill="#1E293B" />
        </svg>
      );

    // ── FALLOUT: CAPITAL WASTELAND ────────────────────────────────────────
    case 'fallout_res_vault_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="foVaultSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0A1A10" />
              <stop offset="55%" stopColor="#1E3A24" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#foVaultSky)" />
          {/* Giant Vault 101 Steel Gear Door */}
          <circle cx="600" cy="220" r="142" fill="#1C2520" stroke="#EAB308" strokeWidth="10" strokeDasharray="32 16" />
          <circle cx="600" cy="220" r="110" fill="#131B16" stroke="#22C55E" strokeWidth="3" />
          {/* Lone Vault Survivor & Dogmeat silhouette */}
          <g transform="translate(575,268)">
            <circle cx="0" cy="-42" r="15" fill="#0F172A" stroke="#FACC15" strokeWidth="2.2" />
            <path d="M-24,-20 L24,-20 L34,88 L-34,88 Z" fill="#1D4ED8" stroke="#EAB308" strokeWidth="2.5" />
          </g>
          <g transform="translate(648,308)">
            <ellipse cx="0" cy="0" rx="22" ry="12" fill="#451A03" stroke="#EAB308" strokeWidth="1.5" />
            <circle cx="20" cy="-12" r="9" fill="#451A03" />
          </g>
          <path d="M0,338 L1200,338 L1200,420 L0,420 Z" fill="#111610" />
        </svg>
      );

    case 'fallout_res_ghoul_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="foGhoulSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#051409" />
              <stop offset="55%" stopColor="#14532D" />
              <stop offset="100%" stopColor="#4ADE80" />
            </linearGradient>
            <radialGradient id="foRadGlow" cx="50%" cy="48%" r="45%">
              <stop offset="0%" stopColor="#86EFAC" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#22C55E" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#foGhoulSky)" />
          <rect width="1200" height="420" fill="url(#foRadGlow)" />
          {/* Glowing Rad-Storm lightning & ruined Capitol dome silhouette */}
          <path d="M0,325 L260,260 L440,310 L600,190 L760,310 L960,255 L1200,325 L1200,420 L0,420 Z" fill="#0A140C" />
          <g transform="translate(600,252)">
            <circle cx="0" cy="-42" r="15" fill="#14532D" stroke="#86EFAC" strokeWidth="2.5" />
            <circle cx="-5" cy="-44" r="2.5" fill="#DCFCE7" />
            <circle cx="5" cy="-44" r="2.5" fill="#DCFCE7" />
            <path d="M-24,-20 L24,-20 L38,90 L-38,90 Z" fill="#052E16" stroke="#4ADE80" strokeWidth="2.2" />
          </g>
        </svg>
      );

    case 'fallout_res_co_victors':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="foDuoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#141914" />
              <stop offset="55%" stopColor="#3F4D2A" />
              <stop offset="100%" stopColor="#EAB308" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#foDuoSky)" />
          <circle cx="600" cy="145" r="88" fill="#FEF08A" opacity="0.4" />
          <path d="M0,322 L300,280 L600,315 L920,275 L1200,322 L1200,420 L0,420 Z" fill="#161912" />
          {[525, 675].map((x) => (
            <g key={x} transform={`translate(${x},255)`}>
              <rect x="-15" y="-50" width="30" height="24" rx="6" fill="#334155" stroke="#EAB308" strokeWidth="2" />
              <path d="M-24,-22 L24,-22 L34,82 L-34,82 Z" fill="#1E293B" stroke="#22C55E" strokeWidth="2" />
            </g>
          ))}
        </svg>
      );

    case 'fallout_res_no_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="foNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#080D08" />
              <stop offset="58%" stopColor="#1F2E1A" />
              <stop offset="100%" stopColor="#65A30D" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#foNoneSky)" />
          {/* Distant Atomic Mushroom Cloud */}
          <rect x="572" y="135" width="56" height="190" fill="#4D7C0F" opacity="0.55" />
          <ellipse cx="600" cy="122" rx="145" ry="52" fill="#84CC16" opacity="0.42" stroke="#BEF264" strokeWidth="2.5" />
          <path d="M0,330 L1200,330 L1200,420 L0,420 Z" fill="#0B110B" />
          {/* Cracked Power Armor Helmet resting in the ash */}
          <g transform="translate(600,305)">
            <ellipse cx="0" cy="0" rx="44" ry="34" fill="#334155" stroke="#84CC16" strokeWidth="3" />
            <rect x="-24" y="-8" width="48" height="12" rx="4" fill="#0F172A" stroke="#EAB308" strokeWidth="1.5" />
          </g>
        </svg>
      );

    // ── MONSTER TAMER (EXPANDED) ──────────────────────────────────────────
    case 'tamer_res_legendary_master':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="tamerLegSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="50%" stopColor="#581C87" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#tamerLegSky)" />
          {/* Radiant Apex Vault Orb & Crown Rays */}
          <circle cx="600" cy="205" r="135" fill="#FDE047" opacity="0.18" />
          <g transform="translate(600,205)">
            <circle cx="0" cy="0" r="88" fill="#1E1B4B" stroke="#FACC15" strokeWidth="8" />
            <path d="M-88,0 A88,88 0 0,1 88,0 Z" fill="#9333EA" stroke="#FACC15" strokeWidth="5" />
            <line x1="-88" y1="0" x2="88" y2="0" stroke="#FACC15" strokeWidth="10" />
            <circle cx="0" cy="0" r="28" fill="#FEF08A" stroke="#581C87" strokeWidth="6" />
          </g>
        </svg>
      );

    case 'tamer_res_co_champions':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="tamerDuoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="55%" stopColor="#991B1B" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#tamerDuoSky)" />
          <path d="M0,330 L1200,330 L1200,420 L0,420 Z" fill="#0F172A" />
          {[500, 700].map((x) => (
            <g key={x} transform={`translate(${x},210)`}>
              <circle cx="0" cy="0" r="64" fill="#F8FAFC" stroke="#0F172A" strokeWidth="6" />
              <path d="M-64,0 A64,64 0 0,1 64,0 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="5" />
              <line x1="-64" y1="0" x2="64" y2="0" stroke="#0F172A" strokeWidth="8" />
              <circle cx="0" cy="0" r="20" fill="#FDE047" stroke="#0F172A" strokeWidth="5" />
            </g>
          ))}
        </svg>
      );

    // ── HYRULE: SHATTERED KINGDOM ─────────────────────────────────────────
    case 'hyrule_res_hero':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="hyHeroSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#082F49" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#hyHeroSky)" />
          {/* Triforce Crest & Radiant Master Sword */}
          <g fill="#FACC15" stroke="#FEF9C3" strokeWidth="2.5" opacity="0.9">
            <polygon points="600,42 560,110 640,110" />
            <polygon points="560,110 520,178 600,178" />
            <polygon points="640,110 600,178 680,178" />
          </g>
          <rect x="593" y="130" width="14" height="190" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
          <path d="M555,215 L600,198 L645,215 L600,228 Z" fill="#1D4ED8" stroke="#FACC15" strokeWidth="2.5" />
          <path d="M0,335 Q300,295 600,328 T1200,312 L1200,420 L0,420 Z" fill="#14532D" />
        </svg>
      );

    case 'hyrule_res_wild_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="hyWildSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C4A6E" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#hyWildSky)" />
          <circle cx="880" cy="115" r="56" fill="#FEF08A" opacity="0.78" />
          <path d="M0,305 Q320,245 640,295 T1200,280 L1200,420 L0,420 Z" fill="#15803D" />
          <path d="M0,340 Q400,310 800,345 T1200,330 L1200,420 L0,420 Z" fill="#14532D" />
          <rect x="582" y="195" width="36" height="120" fill="#1E293B" stroke="#38BDF8" strokeWidth="3" />
        </svg>
      );

    case 'hyrule_res_co_champions':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="hyDuoSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="55%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#hyDuoSky)" />
          <path d="M0,322 L1200,322 L1200,420 L0,420 Z" fill="#14532D" />
          {[525, 675].map((x) => (
            <g key={x} transform={`translate(${x},255)`}>
              <circle cx="0" cy="-42" r="14" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
              <path d="M-22,-22 L22,-22 L32,80 L-32,80 Z" fill="#0284C7" stroke="#FACC15" strokeWidth="2.2" />
            </g>
          ))}
        </svg>
      );

    case 'hyrule_res_calamity':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="hyCalSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1A050D" />
              <stop offset="55%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#hyCalSky)" />
          {/* Crimson Blood Moon over Hyrule Castle */}
          <circle cx="600" cy="135" r="84" fill="#EF4444" stroke="#FCA5A5" strokeWidth="4" opacity="0.88" />
          <path d="M460,340 L510,205 L560,245 L600,150 L640,245 L690,205 L740,340 Z" fill="#0F050A" stroke="#F43F5E" strokeWidth="3" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#090306" />
        </svg>
      );

    // ── SUPERHERO BIOMES ──────────────────────────────────────────────────
    case 'xmen_res_mutants_triumph':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="xmenWinSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0C1B3A" />
              <stop offset="55%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#xmenWinSky)" />
          <circle cx="600" cy="205" r="96" fill="#0F172A" stroke="#FACC15" strokeWidth="10" />
          <line x1="538" y1="143" x2="662" y2="267" stroke="#FACC15" strokeWidth="18" strokeLinecap="round" />
          <line x1="662" y1="143" x2="538" y2="267" stroke="#FACC15" strokeWidth="18" strokeLinecap="round" />
        </svg>
      );

    case 'xmen_res_sentinels_win':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="xmenNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1035" />
              <stop offset="55%" stopColor="#581C87" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#xmenNoneSky)" />
          <path d="M510,380 L535,120 L600,90 L665,120 L690,380 Z" fill="#1E1B4B" stroke="#E879F9" strokeWidth="4" />
          <rect x="556" y="162" width="32" height="14" rx="4" fill="#FDE047" />
          <rect x="612" y="162" width="32" height="14" rx="4" fill="#FDE047" />
        </svg>
      );

    case 'spidey_res_hero_nyc':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="spideyWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="55%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#spideyWinSky)" />
          {/* Web & Manhattan Skyline */}
          <g stroke="#F8FAFC" strokeWidth="1.5" opacity="0.35">
            <line x1="600" y1="160" x2="200" y2="40" />
            <line x1="600" y1="160" x2="1000" y2="40" />
            <circle cx="600" cy="160" r="75" fill="none" />
            <circle cx="600" cy="160" r="145" fill="none" />
          </g>
          <path d="M0,420 L0,275 L120,275 L120,210 L210,210 L210,260 L340,260 L340,170 L430,170 L430,245 L560,245 L560,125 L640,125 L640,245 L790,245 L790,190 L910,190 L910,270 L1060,270 L1060,220 L1200,220 L1200,420 Z" fill="#0F172A" />
        </svg>
      );

    case 'spidey_res_sinister_fall':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="spideyNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#05140A" />
              <stop offset="55%" stopColor="#14532D" />
              <stop offset="100%" stopColor="#7E22CE" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#spideyNoneSky)" />
          <path d="M0,420 L0,270 L180,270 L180,195 L320,195 L320,255 L520,255 L520,160 L680,160 L680,260 L920,260 L920,205 L1200,205 L1200,420 Z" fill="#090D16" />
          <circle cx="600" cy="125" r="56" fill="#4ADE80" opacity="0.35" stroke="#A855F7" strokeWidth="4" />
        </svg>
      );

    case 'marvel_res_avengers_triumph':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="marvelWinSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="52%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#marvelWinSky)" />
          <circle cx="600" cy="205" r="102" fill="none" stroke="#F8FAFC" strokeWidth="10" opacity="0.85" />
          <polygon points="600,95 660,295 628,295 600,195 572,295 540,295" fill="#FACC15" stroke="#FEF9C3" strokeWidth="3" />
        </svg>
      );

    case 'marvel_res_snap_ashes':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="marvelNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1030" />
              <stop offset="55%" stopColor="#581C87" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#marvelNoneSky)" />
          {/* Six glowing Infinity gems in an arc */}
          {(['#3B82F6', '#FACC15', '#EF4444', '#A855F7', '#22C55E', '#F97316'] as const).map((col, idx) => (
            <circle key={col} cx={440 + idx * 64} cy={175 + Math.abs(idx - 2.5) * 18} r="16" fill={col} stroke="#FEF08A" strokeWidth="3" />
          ))}
          <path d="M0,330 L1200,330 L1200,420 L0,420 Z" fill="#0F0914" />
        </svg>
      );

    case 'batman_res_dark_knight':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="batWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="60%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#batWinSky)" />
          {/* Gotham Searchlight Beam */}
          <polygon points="350,420 520,125 680,125 460,420" fill="#FEF08A" opacity="0.22" />
          <ellipse cx="600" cy="135" rx="92" ry="56" fill="#FEF08A" opacity="0.82" />
          <path d="M535,142 Q565,115 588,132 L600,115 L612,132 Q635,115 665,142 Q635,138 618,158 Q600,145 582,158 Q565,138 535,142 Z" fill="#090D16" />
          <path d="M0,420 L0,295 L160,295 L160,245 L290,245 L290,305 L880,305 L880,235 L1030,235 L1030,290 L1200,290 L1200,420 Z" fill="#090D16" />
        </svg>
      );

    case 'batman_res_arkham_chaos':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="batNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#13051F" />
              <stop offset="55%" stopColor="#4C1D95" />
              <stop offset="100%" stopColor="#22C55E" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#batNoneSky)" />
          <path d="M480,340 L515,155 L565,200 L600,115 L635,200 L685,155 L720,340 Z" fill="#090D16" stroke="#4ADE80" strokeWidth="3" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#05080F" />
        </svg>
      );

    case 'gl_res_corps_triumph':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glWinSky" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="42%" stopColor="#15803D" />
              <stop offset="82%" stopColor="#052E16" />
              <stop offset="100%" stopColor="#021109" />
            </radialGradient>
            <radialGradient id="glWinGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#BBF7D0" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#22C55E" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glWinSky)" />
          <g fill="#DCFCE7" opacity="0.55">
            <circle cx="110" cy="68" r="2" /><circle cx="245" cy="118" r="1.5" /><circle cx="360" cy="54" r="2.2" />
            <circle cx="845" cy="72" r="2" /><circle cx="965" cy="135" r="1.8" /><circle cx="1085" cy="62" r="2.2" />
            <circle cx="170" cy="240" r="1.5" /><circle cx="1020" cy="255" r="1.8" />
          </g>
          {/* Oa Citadel Horizon */}
          <path d="M0,360 L190,320 L320,342 L450,285 L525,330 L675,330 L750,285 L880,342 L1010,320 L1200,360 L1200,420 L0,420 Z" fill="#021A0E" opacity="0.88" />
          <circle cx="600" cy="200" r="175" fill="url(#glWinGlow)" />
          {/* Green Lantern Emblem */}
          <circle cx="600" cy="200" r="76" fill="none" stroke="#DCFCE7" strokeWidth="14" />
          <line x1="510" y1="112" x2="690" y2="112" stroke="#DCFCE7" strokeWidth="14" strokeLinecap="round" />
          <line x1="510" y1="288" x2="690" y2="288" stroke="#DCFCE7" strokeWidth="14" strokeLinecap="round" />
        </svg>
      );

    case 'gl_res_yellow_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glYelSky" cx="50%" cy="48%" r="72%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="38%" stopColor="#CA8A04" />
              <stop offset="78%" stopColor="#422006" />
              <stop offset="100%" stopColor="#090704" />
            </radialGradient>
            <radialGradient id="glYelGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#EAB308" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#EAB308" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glYelSky)" />
          {/* Jagged Qwardian lightning & spires */}
          <path d="M120,30 L175,140 L145,145 L215,260" fill="none" stroke="#FEF08A" strokeWidth="3" opacity="0.45" />
          <path d="M1070,40 L1015,155 L1050,162 L985,270" fill="none" stroke="#FEF08A" strokeWidth="3" opacity="0.45" />
          <path d="M0,355 L160,290 L260,340 L410,275 L520,335 L680,335 L790,275 L940,340 L1040,290 L1200,355 L1200,420 L0,420 Z" fill="#140C02" opacity="0.92" />
          <circle cx="600" cy="198" r="180" fill="url(#glYelGlow)" />
          {/* Sinestro Corps Fear Crest */}
          <circle cx="600" cy="198" r="64" fill="none" stroke="#FEF9C3" strokeWidth="12" />
          <path d="M495,126 C535,165 535,231 495,270" fill="none" stroke="#FEF9C3" strokeWidth="13" strokeLinecap="round" />
          <path d="M705,126 C665,165 665,231 705,270" fill="none" stroke="#FEF9C3" strokeWidth="13" strokeLinecap="round" />
          <line x1="518" y1="112" x2="682" y2="112" stroke="#FEF9C3" strokeWidth="10" strokeLinecap="round" />
          <line x1="518" y1="284" x2="682" y2="284" stroke="#FEF9C3" strokeWidth="10" strokeLinecap="round" />
        </svg>
      );

    case 'gl_res_red_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glRedSky" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="36%" stopColor="#B91C1C" />
              <stop offset="76%" stopColor="#450A0A" />
              <stop offset="100%" stopColor="#0C0202" />
            </radialGradient>
            <radialGradient id="glRedGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FECACA" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#EF4444" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glRedSky)" />
          {/* Ysmault Blood Ocean & Jagged Crags */}
          <path d="M0,330 Q300,305 600,330 T1200,326 L1200,420 L0,420 Z" fill="#2A0404" opacity="0.92" />
          <path d="M80,350 L145,235 L205,350 Z M995,350 L1055,235 L1120,350 Z" fill="#160202" opacity="0.85" />
          <circle cx="600" cy="196" r="185" fill="url(#glRedGlow)" />
          {/* Red Lantern Rage Crest */}
          <circle cx="600" cy="204" r="64" fill="none" stroke="#FEE2E2" strokeWidth="13" />
          <path d="M518,108 L556,154 M682,108 L644,154 M518,300 L556,254 M682,300 L644,254" stroke="#FEE2E2" strokeWidth="13" strokeLinecap="round" />
          <path d="M542,106 Q600,136 658,106" fill="none" stroke="#FEE2E2" strokeWidth="11" strokeLinecap="round" />
          <path d="M542,302 Q600,272 658,302" fill="none" stroke="#FEE2E2" strokeWidth="11" strokeLinecap="round" />
        </svg>
      );

    case 'gl_res_blue_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glBlueSky" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="38%" stopColor="#0284C7" />
              <stop offset="78%" stopColor="#0C2A5A" />
              <stop offset="100%" stopColor="#030B1A" />
            </radialGradient>
            <radialGradient id="glBlueGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glBlueSky)" />
          {/* Odym Radiant Rays */}
          <g stroke="#BAE6FD" strokeWidth="2.5" opacity="0.28">
            <line x1="600" y1="196" x2="120" y2="40" /><line x1="600" y1="196" x2="1080" y2="40" />
            <line x1="600" y1="196" x2="60" y2="210" /><line x1="600" y1="196" x2="1140" y2="210" />
          </g>
          <path d="M0,348 Q300,312 600,346 T1200,342 L1200,420 L0,420 Z" fill="#061634" opacity="0.88" />
          <circle cx="600" cy="196" r="182" fill="url(#glBlueGlow)" />
          {/* Blue Lantern Hope Crest */}
          <circle cx="600" cy="198" r="64" fill="none" stroke="#E0F2FE" strokeWidth="13" />
          <path d="M498,176 C524,116 676,116 702,176" fill="none" stroke="#E0F2FE" strokeWidth="12" strokeLinecap="round" />
          <path d="M518,242 C552,296 648,296 682,242" fill="none" stroke="#E0F2FE" strokeWidth="12" strokeLinecap="round" />
          <polygon points="600,104 614,132 586,132" fill="#E0F2FE" />
        </svg>
      );

    case 'gl_res_indigo_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glIndSky" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stopColor="#A5B4FC" />
              <stop offset="38%" stopColor="#4338CA" />
              <stop offset="78%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#07051A" />
            </radialGradient>
            <radialGradient id="glIndGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E0E7FF" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#6366F1" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glIndSky)" />
          {/* Nok Ancient Sanctuary Silhouettes */}
          <path d="M0,348 L220,305 L360,340 L600,320 L840,340 L980,305 L1200,348 L1200,420 L0,420 Z" fill="#0F0D2E" opacity="0.9" />
          <circle cx="600" cy="198" r="180" fill="url(#glIndGlow)" />
          {/* Indigo Tribe Compassion Crest (Circle + Upper & Lower Triangles) */}
          <circle cx="600" cy="198" r="56" fill="none" stroke="#E0E7FF" strokeWidth="12" />
          <polygon points="600,82 642,140 558,140" fill="none" stroke="#E0E7FF" strokeWidth="10" strokeLinejoin="round" />
          <polygon points="600,314 642,256 558,256" fill="none" stroke="#E0E7FF" strokeWidth="10" strokeLinejoin="round" />
          <line x1="600" y1="82" x2="600" y2="314" stroke="#C7D2FE" strokeWidth="5" opacity="0.65" />
        </svg>
      );

    case 'gl_res_violet_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glVioSky" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="38%" stopColor="#A21CAF" />
              <stop offset="78%" stopColor="#4A044E" />
              <stop offset="100%" stopColor="#140219" />
            </radialGradient>
            <radialGradient id="glVioGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.94" />
              <stop offset="55%" stopColor="#EC4899" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glVioSky)" />
          {/* Zamaron Crystal Spires */}
          <polygon points="110,420 175,215 245,420" fill="#2E0233" opacity="0.85" />
          <polygon points="955,420 1025,215 1090,420" fill="#2E0233" opacity="0.85" />
          <path d="M0,352 L1200,352 L1200,420 L0,420 Z" fill="#1F0224" opacity="0.9" />
          <circle cx="600" cy="198" r="185" fill="url(#glVioGlow)" />
          {/* Star Sapphire Crystal Crest */}
          <polygon points="600,82 642,162 722,198 642,234 600,314 558,234 478,198 558,162" fill="none" stroke="#FCE7F3" strokeWidth="12" strokeLinejoin="round" />
          <polygon points="600,142 638,198 600,254 562,198" fill="#FCE7F3" opacity="0.85" />
        </svg>
      );

    case 'gl_res_orange_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glOrgSky" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="38%" stopColor="#EA580C" />
              <stop offset="78%" stopColor="#431407" />
              <stop offset="100%" stopColor="#0E0401" />
            </radialGradient>
            <radialGradient id="glOrgGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFEDD5" stopOpacity="0.94" />
              <stop offset="55%" stopColor="#F97316" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glOrgSky)" />
          {/* Okaara Treasure Cavern Horizon */}
          <path d="M0,340 L180,295 L320,335 L490,290 L600,328 L710,290 L880,335 L1020,295 L1200,340 L1200,420 L0,420 Z" fill="#1F0802" opacity="0.92" />
          <circle cx="600" cy="198" r="185" fill="url(#glOrgGlow)" />
          {/* Orange Lantern Avarice Crest */}
          <circle cx="600" cy="198" r="56" fill="none" stroke="#FFEDD5" strokeWidth="13" />
          <path d="M510,136 L556,166 M690,136 L644,166 M600,82 L600,142 M512,258 L556,228 M688,258 L644,228 M600,314 L600,254" stroke="#FFEDD5" strokeWidth="12" strokeLinecap="round" />
          <circle cx="600" cy="198" r="18" fill="#FFEDD5" />
        </svg>
      );

    case 'gl_res_white_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glWhtSky" cx="50%" cy="46%" r="76%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#E0F2FE" />
              <stop offset="65%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
            <linearGradient id="glWhtPrism" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.48" />
              <stop offset="18%" stopColor="#F97316" stopOpacity="0.48" />
              <stop offset="36%" stopColor="#EAB308" stopOpacity="0.48" />
              <stop offset="52%" stopColor="#22C55E" stopOpacity="0.48" />
              <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.48" />
              <stop offset="84%" stopColor="#6366F1" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.48" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glWhtSky)" />
          <rect x="0" y="168" width="1200" height="60" fill="url(#glWhtPrism)" opacity="0.55" />
          <path d="M0,356 Q600,300 1200,356 L1200,420 L0,420 Z" fill="#1E293B" opacity="0.86" />
          {/* White Lantern Life Crest */}
          <circle cx="600" cy="198" r="88" fill="#FFFFFF" opacity="0.35" />
          <polygon points="600,90 688,256 512,256" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinejoin="round" />
          <polygon points="600,90 688,256 512,256" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinejoin="round" />
          <circle cx="600" cy="202" r="24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="6" />
          <line x1="600" y1="145" x2="600" y2="294" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
          <line x1="560" y1="274" x2="640" y2="274" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );

    case 'gl_res_spectrum_generic':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="glSpecBg" cx="50%" cy="46%" r="78%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="55%" stopColor="#0B1120" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
            <linearGradient id="glSpecArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="16%" stopColor="#F97316" />
              <stop offset="33%" stopColor="#FACC15" />
              <stop offset="50%" stopColor="#22C55E" />
              <stop offset="67%" stopColor="#38BDF8" />
              <stop offset="84%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glSpecBg)" />
          {/* 7-Color Emotional Spectrum Beams Converging on Oa */}
          <g strokeWidth="14" strokeLinecap="round" opacity="0.65">
            <line x1="40" y1="40" x2="600" y2="205" stroke="#EF4444" />
            <line x1="210" y1="20" x2="600" y2="205" stroke="#F97316" />
            <line x1="410" y1="15" x2="600" y2="205" stroke="#FACC15" />
            <line x1="600" y1="10" x2="600" y2="205" stroke="#22C55E" />
            <line x1="790" y1="15" x2="600" y2="205" stroke="#38BDF8" />
            <line x1="990" y1="20" x2="600" y2="205" stroke="#6366F1" />
            <line x1="1160" y1="40" x2="600" y2="205" stroke="#EC4899" />
          </g>
          {/* Citadel of Oa Skyline */}
          <path d="M0,350 L200,316 L360,340 L515,286 L600,262 L685,286 L840,340 L1000,316 L1200,350 L1200,420 L0,420 Z" fill="#040814" opacity="0.92" />
          {/* Radiant Emotional Spectrum Ring */}
          <circle cx="600" cy="205" r="88" fill="#020617" fillOpacity="0.6" stroke="url(#glSpecArc)" strokeWidth="16" />
          <circle cx="600" cy="205" r="46" fill="none" stroke="#F8FAFC" strokeWidth="7" opacity="0.9" />
        </svg>
      );

    case 'gl_res_blackest_night':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="glNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="60%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#glNoneSky)" />
          <circle cx="600" cy="205" r="95" fill="#020617" stroke="#E2E8F0" strokeWidth="8" />
          <polygon points="600,130 662,250 538,250" fill="none" stroke="#94A3B8" strokeWidth="6" />
        </svg>
      );

    case 'dc_res_justice_dawn':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="dcWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C1B3A" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#dcWinSky)" />
          <path d="M360,335 Q600,135 840,335 Z" fill="#E2E8F0" stroke="#FACC15" strokeWidth="5" />
          <rect x="460" y="255" width="280" height="80" fill="#1E3A8A" stroke="#FACC15" strokeWidth="3" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#0F172A" />
        </svg>
      );

    case 'dc_res_apokolips_fall':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="dcNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#140404" />
              <stop offset="55%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#dcNoneSky)" />
          {/* Blazing Omega Symbol */}
          <path d="M510,275 L555,275 A78,78 0 1,1 645,275 L690,275" fill="none" stroke="#EF4444" strokeWidth="18" strokeLinecap="round" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#140806" />
        </svg>
      );

    // ── OTHER MIDDLE-EARTH BIOMES ─────────────────────────────────────────
    case 'lotr_res_shire_peace':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="shireWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#15803D" />
              <stop offset="55%" stopColor="#65A30D" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#shireWinSky)" />
          <path d="M0,320 Q350,200 600,245 T1200,305 L1200,420 L0,420 Z" fill="#166534" />
          {/* Iconic Round Green Hobbit Door */}
          <circle cx="600" cy="295" r="56" fill="#22C55E" stroke="#78350F" strokeWidth="9" />
          <circle cx="600" cy="295" r="9" fill="#FACC15" />
        </svg>
      );

    case 'lotr_res_shire_scoured':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="shireNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C1917" />
              <stop offset="55%" stopColor="#7C2D12" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#shireNoneSky)" />
          <path d="M0,320 Q350,235 600,265 T1200,315 L1200,420 L0,420 Z" fill="#292524" />
          <circle cx="600" cy="300" r="52" fill="#451A03" stroke="#EF4444" strokeWidth="6" />
        </svg>
      );

    case 'lotr_res_elven_haven':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="elvenWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#0369A1" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#elvenWinSky)" />
          <circle cx="600" cy="145" r="64" fill="#FEF9C3" opacity="0.72" />
          <path d="M470,340 Q600,145 730,340" fill="none" stroke="#FDE68A" strokeWidth="8" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#064E3B" />
        </svg>
      );

    case 'lotr_res_elven_fading':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="elvenNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090D16" />
              <stop offset="55%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#elvenNoneSky)" />
          <path d="M470,340 Q600,155 730,340" fill="none" stroke="#64748B" strokeWidth="6" strokeDasharray="12 10" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#05080F" />
        </svg>
      );

    case 'lotr_res_gondor_rohan':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="gondorWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#1E40AF" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#gondorWinSky)" />
          {/* White Citadel Spire & Golden Dawn */}
          <polygon points="600,75 545,335 655,335" fill="#F8FAFC" stroke="#FACC15" strokeWidth="4" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#1E293B" />
        </svg>
      );

    case 'lotr_res_kingdoms_fallen':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="gondorNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C0A09" />
              <stop offset="55%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#gondorNoneSky)" />
          <polygon points="600,130 545,335 655,335" fill="#292524" stroke="#EF4444" strokeWidth="4" />
          <path d="M0,335 L1200,335 L1200,420 L0,420 Z" fill="#0C0A09" />
        </svg>
      );

    case 'lotr_res_mountain_king':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="ereborWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C1B2A" />
              <stop offset="55%" stopColor="#0F766E" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#ereborWinSky)" />
          <polygon points="360,340 600,90 840,340" fill="#1E293B" stroke="#FACC15" strokeWidth="4" />
          <polygon points="600,165 628,215 600,265 572,215" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
          <path d="M0,340 L1200,340 L1200,420 L0,420 Z" fill="#0F172A" />
        </svg>
      );

    case 'lotr_res_shadow_flame':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="moriaNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090505" />
              <stop offset="55%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#moriaNoneSky)" />
          <path d="M440,340 Q600,105 760,340 Z" fill="#1C0A06" stroke="#FB923C" strokeWidth="5" />
          <path d="M0,340 L1200,340 L1200,420 L0,420 Z" fill="#090404" />
        </svg>
      );

    case 'lotr_res_isengard_broken':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="isenWinSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#064E3B" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#A7F3D0" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#isenWinSky)" />
          <polygon points="575,335 588,125 612,125 625,335" fill="#1E293B" stroke="#38BDF8" strokeWidth="3" />
          <path d="M0,315 Q300,285 600,315 T1200,305 L1200,420 L0,420 Z" fill="#0369A1" />
        </svg>
      );

    case 'lotr_res_orthanc_dominion':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="isenNoneSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090D16" />
              <stop offset="55%" stopColor="#334155" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#isenNoneSky)" />
          <polygon points="565,340 582,85 595,120 605,120 618,85 635,340" fill="#020617" stroke="#E2E8F0" strokeWidth="4" />
          <path d="M0,340 L1200,340 L1200,420 L0,420 Z" fill="#090D16" />
        </svg>
      );

    case 'archipelago_res_breakout':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="archBreakSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="50%" stopColor="#0C4A6E" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
            <radialGradient id="archBoltGlow" cx="50%" cy="32%" r="40%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#archBreakSky)" />
          <rect width="1200" height="420" fill="url(#archBoltGlow)" />
          {/* Shattering Forcefield Dome Arc & Hex Shards */}
          <path d="M80,360 Q600,-20 1120,360" fill="none" stroke="#67E8F9" strokeWidth="5" strokeDasharray="24 14" opacity="0.85" />
          <polygon points="540,75 585,95 560,130" fill="#E0F2FE" opacity="0.7" />
          <polygon points="645,82 692,102 662,140" fill="#BAE6FD" opacity="0.65" />
          {/* Midnight Lightning Bolt & Gold Conductive Wire */}
          <polyline points="600,0 578,105 620,122 586,238 612,250 595,355" fill="none" stroke="#FEF08A" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="600,0 578,105 620,122 586,238 612,250 595,355" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M240,340 Q420,305 595,345 T960,295" fill="none" stroke="#FACC15" strokeWidth="3" opacity="0.9" />
          {/* District 13 Hovercraft Silhouette Descending */}
          <path d="M770,118 L875,112 L910,134 L860,148 L760,142 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
          <polygon points="810,145 775,260 885,260 850,145" fill="#38BDF8" opacity="0.16" />
          {/* Lagoon Horizon & Mangrove Silhouettes */}
          <path d="M0,330 Q300,312 600,334 T1200,322 L1200,420 L0,420 Z" fill="#082F49" />
          <path d="M0,362 L1200,362 L1200,420 L0,420 Z" fill="#041827" />
        </svg>
      );

    case 'archipelago_res_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="archVicSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C4A6E" />
              <stop offset="55%" stopColor="#0E7490" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#archVicSky)" />
          {/* Rising Golden Dawn & Subtle 12-Hour Dial Rings */}
          <circle cx="600" cy="245" r="145" fill="#FDE047" opacity="0.22" />
          <circle cx="600" cy="245" r="128" fill="none" stroke="#FACC15" strokeWidth="3" strokeDasharray="10 18" opacity="0.65" />
          {/* Golden Reef Cornucopia & Trident Silhouette */}
          <polygon points="485,335 600,170 715,335" fill="#B45309" stroke="#FDE047" strokeWidth="3" />
          <polygon points="530,335 600,210 670,335" fill="#0F172A" opacity="0.6" />
          <path d="M0,325 Q300,305 600,328 T1200,318 L1200,420 L0,420 Z" fill="#0E7490" />
          <path d="M0,355 Q360,340 720,358 T1200,350 L1200,420 L0,420 Z" fill="#083344" />
        </svg>
      );

    case 'archipelago_res_collapse':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="archColSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="55%" stopColor="#3B0764" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#archColSky)" />
          <path d="M120,350 Q600,10 1080,350" fill="none" stroke="#F43F5E" strokeWidth="5" strokeDasharray="14 14" opacity="0.8" />
          <path d="M0,305 Q280,255 580,315 T1200,285 L1200,420 L0,420 Z" fill="#042F2E" />
          <path d="M0,352 L1200,352 L1200,420 L0,420 Z" fill="#020617" />
        </svg>
      );

    case 'capitol_res_rebellion_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="capRebelSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="48%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
            <radialGradient id="capMockingGlow" cx="50%" cy="44%" r="36%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#capRebelSky)" />
          <rect width="1200" height="420" fill="url(#capMockingGlow)" />
          {/* Golden Mockingjay Emblem Ring Rising Over Snow's Mansion */}
          <circle cx="600" cy="175" r="78" fill="none" stroke="#FDE047" strokeWidth="7" />
          <path d="M542,188 Q585,135 655,152 Q620,175 636,204 Q594,188 558,214 Z" fill="#FEF08A" />
          {/* Marble Mansion Columns & Broken Imperial Banner */}
          <rect x="330" y="275" width="540" height="90" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="370" y="275" width="24" height="90" fill="#CBD5E1" />
          <rect x="445" y="275" width="24" height="90" fill="#CBD5E1" />
          <rect x="731" y="275" width="24" height="90" fill="#CBD5E1" />
          <rect x="806" y="275" width="24" height="90" fill="#CBD5E1" />
          <path d="M0,348 L1200,348 L1200,420 L0,420 Z" fill="#0F172A" />
        </svg>
      );

    case 'capitol_res_capitol_victory':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="capRegimeSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090B10" />
              <stop offset="55%" stopColor="#450A0A" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#capRegimeSky)" />
          {/* Imperial Searchlights Sweeping City Circle */}
          <polygon points="220,360 390,0 455,0" fill="#FDE68A" opacity="0.12" />
          <polygon points="980,360 745,0 810,0" fill="#FDE68A" opacity="0.12" />
          {/* Intact Capitol Mansion Facade & Crimson-Gold Imperial Crest */}
          <polygon points="360,255 600,170 840,255" fill="#1E293B" stroke="#E5C158" strokeWidth="4" />
          <rect x="380" y="255" width="440" height="100" fill="#111827" stroke="#E5C158" strokeWidth="3" />
          <circle cx="600" cy="215" r="24" fill="#DC2626" stroke="#FDE047" strokeWidth="3.5" />
          {/* White Rose Petal Accent */}
          <circle cx="600" cy="215" r="9" fill="#F8FAFC" />
          <path d="M0,348 L1200,348 L1200,420 L0,420 Z" fill="#090B10" />
        </svg>
      );

    case 'capitol_res_pvp_victor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="capPvpSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="52%" stopColor="#334155" />
              <stop offset="100%" stopColor="#E5C158" />
            </linearGradient>
            <radialGradient id="capPvpMedallion" cx="50%" cy="46%" r="34%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#E5C158" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#capPvpSky)" />
          <rect width="1200" height="420" fill="url(#capPvpMedallion)" />
          {/* Golden 76th Games Victor Medallion over Pod-Scarred Marble Plaza */}
          <circle cx="600" cy="182" r="76" fill="#0F172A" stroke="#E5C158" strokeWidth="7" opacity="0.92" />
          <circle cx="600" cy="182" r="56" fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeDasharray="8 6" />
          <polygon points="600,136 614,170 650,172 622,194 632,228 600,208 568,228 578,194 550,172 586,170" fill="#FACC15" />
          {/* Broken Marble Columns & Glowing Pod Craters */}
          <rect x="230" y="258" width="32" height="105" fill="#94A3B8" opacity="0.85" />
          <rect x="295" y="292" width="32" height="71" fill="#64748B" opacity="0.85" />
          <rect x="873" y="285" width="32" height="78" fill="#64748B" opacity="0.85" />
          <rect x="938" y="252" width="32" height="111" fill="#94A3B8" opacity="0.85" />
          <path d="M0,348 L1200,348 L1200,420 L0,420 Z" fill="#111827" />
        </svg>
      );

    case 'wonka_res_heir_elevator':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="wonkaHeirSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E0B36" />
              <stop offset="45%" stopColor="#6B21A8" />
              <stop offset="80%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
            <radialGradient id="wonkaSunGlow" cx="50%" cy="38%" r="42%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#F5C542" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#1E0B36" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#wonkaHeirSky)" />
          <rect width="1200" height="420" fill="url(#wonkaSunGlow)" />
          {/* Factory Smokestacks & Shattered Glass Roof Burst */}
          <path d="M0,335 L260,300 L430,315 L520,275 L680,275 L770,315 L940,300 L1200,335 L1200,420 L0,420 Z" fill="#230E35" />
          <rect x="175" y="210" width="38" height="115" fill="#180A26" />
          <rect x="985" y="205" width="42" height="120" fill="#180A26" />
          {/* Bursting Golden Shards from Factory Roof */}
          <polygon points="600,280 510,205 535,272" fill="#FDE68A" opacity="0.55" />
          <polygon points="600,280 690,205 665,272" fill="#FDE68A" opacity="0.55" />
          <polygon points="600,280 460,248 518,286" fill="#E879F9" opacity="0.35" />
          <polygon points="600,280 740,248 682,286" fill="#E879F9" opacity="0.35" />
          {/* Ascending Great Glass Elevator */}
          <g transform="translate(532,76)">
            <rect x="0" y="0" width="136" height="162" rx="14" fill="#38BDF8" fillOpacity="0.24" stroke="#FDE047" strokeWidth="5" />
            <line x1="68" y1="0" x2="68" y2="162" stroke="#FEF08A" strokeWidth="2.5" opacity="0.7" />
            <line x1="0" y1="81" x2="136" y2="81" stroke="#FEF08A" strokeWidth="2.5" opacity="0.7" />
            {/* Glowing Button Array */}
            <circle cx="24" cy="108" r="4" fill="#F472B6" />
            <circle cx="38" cy="108" r="4" fill="#34D399" />
            <circle cx="24" cy="122" r="4" fill="#FACC15" />
            <circle cx="38" cy="122" r="4" fill="#38BDF8" />
            {/* Golden Ticket Crown Emblem */}
            <polygon points="68,26 78,48 102,50 83,65 89,88 68,75 47,88 53,65 34,50 58,48" fill="#FACC15" />
          </g>
          {/* Floating Golden Sparkles */}
          <circle cx="420" cy="125" r="5" fill="#FEF08A" />
          <circle cx="785" cy="118" r="6" fill="#FDE047" />
          <circle cx="350" cy="185" r="4" fill="#F472B6" />
          <circle cx="850" cy="188" r="4" fill="#34D399" />
        </svg>
      );

    case 'wonka_res_survivor':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="wonkaSurvSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#160B1E" />
              <stop offset="52%" stopColor="#3B154D" />
              <stop offset="100%" stopColor="#5C2D16" />
            </linearGradient>
            <linearGradient id="wonkaTicketGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F5C542" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#wonkaSurvSky)" />
          {/* Chocolate River & Peppermint Hills */}
          <path d="M0,315 Q300,260 600,310 T1200,300 L1200,420 L0,420 Z" fill="#14532D" opacity="0.85" />
          <path d="M360,320 Q600,348 840,320 L940,420 L260,420 Z" fill="#451A03" />
          {/* Giant Golden Ticket Centerpiece */}
          <g transform="translate(360,92)">
            <rect x="0" y="0" width="480" height="190" rx="14" fill="url(#wonkaTicketGold)" stroke="#FEF9C3" strokeWidth="5" />
            <rect x="18" y="18" width="444" height="154" rx="8" fill="none" stroke="#78350F" strokeWidth="3" strokeDasharray="10 6" />
            {/* Top Hat Silhouette inside Ticket */}
            <rect x="204" y="44" width="72" height="58" rx="6" fill="#3B154D" />
            <rect x="182" y="98" width="116" height="14" rx="7" fill="#3B154D" />
            <rect x="204" y="84" width="72" height="12" fill="#F5C542" />
            <circle cx="96" cy="95" r="22" fill="#78350F" opacity="0.25" />
            <circle cx="384" cy="95" r="22" fill="#78350F" opacity="0.25" />
          </g>
          {/* Candy Swirl Lollipops */}
          <circle cx="170" cy="242" r="36" fill="#EC4899" stroke="#FDF2F8" strokeWidth="6" />
          <rect x="166" y="278" width="8" height="70" fill="#F8FAFC" />
          <circle cx="1030" cy="236" r="38" fill="#2DD4BF" stroke="#ECFEFF" strokeWidth="6" />
          <rect x="1026" y="274" width="8" height="74" fill="#F8FAFC" />
        </svg>
      );

    case 'wonka_res_oompa_finale':
      return (
        <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover select-none" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="wonkaOompaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D0614" />
              <stop offset="55%" stopColor="#2E1065" />
              <stop offset="100%" stopColor="#7C2D12" />
            </linearGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#wonkaOompaSky)" />
          {/* Swirling Confectionery Smoke & Spotlights */}
          <polygon points="360,360 540,0 660,0 840,360" fill="#F59E0B" opacity="0.14" />
          {/* Closed Golden Factory Gates */}
          <rect x="290" y="90" width="620" height="260" fill="none" stroke="#F5C542" strokeWidth="6" opacity="0.65" />
          <line x1="600" y1="90" x2="600" y2="350" stroke="#F5C542" strokeWidth="5" opacity="0.65" />
          {/* Oompa-Loompa Choir Silhouettes with Bright Green Hair & Orange Glow */}
          {[360, 480, 600, 720, 840].map((cx, idx) => (
            <g key={idx} transform={`translate(${cx}, 235)`}>
              <ellipse cx="0" cy="-16" rx="22" ry="12" fill="#22C55E" />
              <circle cx="0" cy="2" r="18" fill="#FB923C" />
              <rect x="-20" y="22" width="40" height="62" rx="10" fill="#451A03" />
              <line x1="-10" y1="22" x2="-10" y2="84" stroke="#F8FAFC" strokeWidth="6" />
              <line x1="10" y1="22" x2="10" y2="84" stroke="#F8FAFC" strokeWidth="6" />
            </g>
          ))}
          <path d="M0,348 L1200,348 L1200,420 L0,420 Z" fill="#120718" />
        </svg>
      );
  }
};
