import React from 'react';

export const EXTRA_BIOME_KEYS_A = [
  // Volcano (12)
  'theme_volcano',
  'volcano_basalt',
  'volcano_ash_flats',
  'volcano_springs',
  'volcano_pyroclastic',
  'volcano_obsidian_hail',
  'volcano_sulfur_gas',
  'volcano_steam_geyser',
  'volcano_lava_fissure',
  'volcano_ash_lightning',
  'volcano_final_magma_rings',
  'volcano_final_hellhounds',
  'volcano_final_ash_dome',
  'volcano_final_fire_drakes',
  // Archipelago (14)
  'theme_archipelago',
  'archipelago_mangrove',
  'archipelago_sandbars',
  'archipelago_lagoon',
  'archipelago_lightning',
  'archipelago_blood_rain',
  'archipelago_tidal',
  'archipelago_shark_frenzy',
  'archipelago_waterspout',
  'archipelago_acid_mist',
  'archipelago_final_whirlpool',
  'archipelago_final_gull_swarm',
  'archipelago_final_lightning_ring',
  'archipelago_final_kraken_mutts',
  // Bayou (14)
  'theme_bayou',
  'bayou_cypress',
  'bayou_marsh',
  'bayou_blackwater',
  'bayou_bog_gas',
  'bayou_moss_collapse',
  'bayou_leech_flood',
  'bayou_gator_frenzy',
  'bayou_peat_surge',
  'bayou_wisp_fire',
  'bayou_final_gator_flood',
  'bayou_final_leviathans',
  'bayou_final_blood_mist',
  'bayou_final_swamp_hawks',
  // Cavern (14)
  'theme_cavern',
  'cavern_labyrinth',
  'cavern_fungus',
  'cavern_river',
  'cavern_cave_in',
  'cavern_sonic_shatter',
  'cavern_flash_flood',
  'cavern_vent_mist',
  'cavern_spores',
  'cavern_bat_stampede',
  'cavern_final_vault_flood',
  'cavern_final_echo_stalkers',
  'cavern_final_crystal_dome',
  'cavern_final_bat_swarm',
] as const;

export type ExtraBiomeBannerKeyA = (typeof EXTRA_BIOME_KEYS_A)[number];

interface BannerSceneProps {
  kind: ExtraBiomeBannerKeyA;
  isNight: boolean;
}

const NIGHT_LOCATION_KEYS_A = new Set<string>([
  'theme_volcano',
  'volcano_basalt',
  'volcano_ash_flats',
  'volcano_springs',
  'theme_archipelago',
  'archipelago_mangrove',
  'archipelago_sandbars',
  'archipelago_lagoon',
  'theme_bayou',
  'bayou_cypress',
  'bayou_marsh',
  'bayou_blackwater',
  'theme_cavern',
  'cavern_labyrinth',
  'cavern_fungus',
  'cavern_river',
]);

export const ExtraBiomeBannerVisualA: React.FC<BannerSceneProps> = ({ kind, isNight }) => {
  const showNightVeil = isNight && NIGHT_LOCATION_KEYS_A.has(kind);

  const renderSvg = () => {
    switch (kind) {
      /* ===================== VOLCANO (12) ===================== */
      case 'theme_volcano':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isNight ? '#090304' : '#1E0806'} />
                <stop offset="55%" stopColor="#5C190B" />
                <stop offset="100%" stopColor="#1A0705" />
              </linearGradient>
              <radialGradient id="v_corn_glow" cx="50%" cy="62%" r="48%">
                <stop offset="0%" stopColor="#FF6B1A" stopOpacity="0.72" />
                <stop offset="55%" stopColor="#DC2626" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#140504" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_corn_sky)" />
            <rect width="1200" height="400" fill="url(#v_corn_glow)" />
            {/* Far caldera rim */}
            <path d="M0,290 L180,175 L340,225 L495,120 L705,120 L860,225 L1020,165 L1200,280 L1200,400 L0,400 Z" fill="#2A0D09" />
            {/* Twin magma cascades down caldera */}
            <path d="M510,124 Q470,210 430,295 Q410,340 375,400" stroke="#FF5A1F" strokeWidth="10" fill="none" opacity="0.88" />
            <path d="M514,124 Q474,210 434,295" stroke="#FDE047" strokeWidth="3" fill="none" opacity="0.85" />
            <path d="M690,124 Q730,215 775,295 Q805,345 840,400" stroke="#FF5A1F" strokeWidth="10" fill="none" opacity="0.88" />
            <path d="M686,124 Q726,215 771,295" stroke="#FDE047" strokeWidth="3" fill="none" opacity="0.85" />
            {/* Central Obsidian Spire Cornucopia */}
            <polygon points="550,335 600,115 650,335" fill="#0F090A" stroke="#FB923C" strokeWidth="2" strokeOpacity="0.65" />
            <polygon points="574,335 600,148 618,335" fill="#1F1215" />
            <polygon points="530,335 562,215 585,335" fill="#140A0B" />
            <polygon points="615,335 638,220 672,335" fill="#140A0B" />
            {/* Pedestal & crate silhouettes */}
            <path d="M0,345 L320,318 L480,328 L720,328 L880,318 L1200,345 L1200,400 L0,400 Z" fill="#110606" />
            <g fill="#261210" stroke="#FB923C" strokeWidth="1" strokeOpacity="0.45">
              <rect x="492" y="314" width="22" height="16" />
              <rect x="520" y="319" width="16" height="11" />
              <rect x="668" y="315" width="24" height="15" />
              <rect x="698" y="320" width="14" height="10" />
            </g>
            {/* Drifting embers */}
            <g fill="#FDE047" opacity="0.85">
              <circle cx="290" cy="140" r="2.2" /><circle cx="430" cy="95" r="2.6" />
              <circle cx="760" cy="110" r="2.2" /><circle cx="910" cy="155" r="2.5" />
              <circle cx="620" cy="75" r="2" /><circle cx="545" cy="90" r="1.8" />
            </g>
          </svg>
        );

      case 'volcano_basalt':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_bas_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14090A" />
                <stop offset="60%" stopColor="#3D1710" />
                <stop offset="100%" stopColor="#1A0A08" />
              </linearGradient>
              <radialGradient id="v_bas_glow" cx="50%" cy="78%" r="55%">
                <stop offset="0%" stopColor="#F97316" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#140807" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_bas_sky)" />
            <rect width="1200" height="400" fill="url(#v_bas_glow)" />
            {/* Hexagonal basalt organ-pipe columns */}
            <g fill="#1F1112" stroke="#57261C" strokeWidth="1.2">
              <rect x="40" y="130" width="44" height="270" /><rect x="86" y="165" width="44" height="235" />
              <rect x="132" y="105" width="46" height="295" /><rect x="180" y="190" width="42" height="210" />
              <rect x="965" y="175" width="44" height="225" /><rect x="1011" y="110" width="48" height="290" />
              <rect x="1061" y="150" width="44" height="250" /><rect x="1107" y="95" width="52" height="305" />
            </g>
            {/* Petrified charred trees silhouetted in center */}
            <g stroke="#0D0708" strokeLinecap="round" fill="none">
              <path d="M350,360 L355,140 M355,215 L300,155 M355,185 L410,130 M355,250 L315,210" strokeWidth="14" />
              <path d="M615,365 L605,120 M608,200 L540,135 M608,175 L675,118 M610,245 L665,205" strokeWidth="16" />
              <path d="M840,360 L848,155 M845,220 L795,165 M846,195 L895,142" strokeWidth="13" />
            </g>
            {/* Glowing ember veins along forest floor */}
            <path d="M0,340 Q250,320 520,345 T1200,335 L1200,400 L0,400 Z" fill="#100606" />
            <path d="M240,365 L350,350 L490,372 L615,352 L770,370 L910,350" stroke="#FB923C" strokeWidth="3" fill="none" opacity="0.72" />
          </svg>
        );

      case 'volcano_ash_flats':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_ash_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#181214" />
                <stop offset="55%" stopColor="#4A251B" />
                <stop offset="100%" stopColor="#241310" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_ash_sky)" />
            {/* Distant low cinder cones */}
            <path d="M0,225 L160,185 L270,220 L480,175 L630,222 L870,165 L1030,218 L1200,195 L1200,400 L0,400 Z" fill="#261715" />
            {/* Wide ash plain */}
            <rect x="0" y="230" width="1200" height="170" fill="#171010" />
            {/* Cracked magma vein network in perspective */}
            <g stroke="#FF5A1F" fill="none" strokeLinecap="round">
              <path d="M120,400 L290,320 L420,285 L520,235" strokeWidth="5" opacity="0.9" />
              <path d="M290,320 L460,345 L680,310 L940,395" strokeWidth="4" opacity="0.85" />
              <path d="M680,310 L760,265 L860,232" strokeWidth="3.5" opacity="0.8" />
              <path d="M460,345 L410,400" strokeWidth="4.5" opacity="0.85" />
              <path d="M1060,400 L930,325 L1040,275 L1140,238" strokeWidth="3.5" opacity="0.78" />
            </g>
            <g stroke="#FDE047" fill="none" opacity="0.75">
              <path d="M120,400 L290,320 L420,285" strokeWidth="1.5" />
              <path d="M290,320 L460,345 L680,310 L940,395" strokeWidth="1.5" />
            </g>
            {/* Ash haze drifts */}
            <ellipse cx="320" cy="215" rx="220" ry="26" fill="#78716C" opacity="0.16" />
            <ellipse cx="890" cy="205" rx="240" ry="30" fill="#A8A29E" opacity="0.14" />
          </svg>
        );

      case 'volcano_springs':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_spr_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16141D" />
                <stop offset="55%" stopColor="#3D2A24" />
                <stop offset="100%" stopColor="#1D1614" />
              </linearGradient>
              <radialGradient id="v_spr_pool" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.92" />
                <stop offset="55%" stopColor="#0D9488" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#D97706" stopOpacity="0.9" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_spr_sky)" />
            <path d="M0,210 L240,165 L520,198 L780,158 L1040,190 L1200,170 L1200,400 L0,400 Z" fill="#231917" />
            {/* Travertine sulfur terraces & glowing boiling turquoise pools */}
            <ellipse cx="340" cy="300" rx="215" ry="44" fill="#92400E" opacity="0.65" />
            <ellipse cx="340" cy="296" rx="185" ry="34" fill="url(#v_spr_pool)" />
            <ellipse cx="830" cy="322" rx="250" ry="48" fill="#B45309" opacity="0.65" />
            <ellipse cx="830" cy="318" rx="215" ry="36" fill="url(#v_spr_pool)" />
            <ellipse cx="590" cy="360" rx="190" ry="32" fill="#0F766E" opacity="0.85" stroke="#F59E0B" strokeWidth="3" />
            {/* Rising curling steam plumes */}
            <g fill="#F8FAFC" opacity="0.22">
              <ellipse cx="320" cy="215" rx="68" ry="82" />
              <ellipse cx="375" cy="155" rx="52" ry="68" />
              <ellipse cx="810" cy="230" rx="85" ry="90" />
              <ellipse cx="870" cy="150" rx="64" ry="72" />
              <ellipse cx="590" cy="270" rx="56" ry="75" />
            </g>
            {/* Boiling bubble rings */}
            <g fill="none" stroke="#CCFBF1" strokeWidth="1.5" opacity="0.65">
              <ellipse cx="315" cy="295" rx="24" ry="6" /><ellipse cx="815" cy="316" rx="34" ry="8" />
              <ellipse cx="600" cy="358" rx="28" ry="6" />
            </g>
          </svg>
        );

      case 'volcano_pyroclastic':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_pyro_sky" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1F0704" />
                <stop offset="50%" stopColor="#7C1D0E" />
                <stop offset="100%" stopColor="#140605" />
              </linearGradient>
              <radialGradient id="v_pyro_core" cx="25%" cy="55%" r="60%">
                <stop offset="0%" stopColor="#FACC15" stopOpacity="0.85" />
                <stop offset="40%" stopColor="#EA580C" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#1C0907" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_pyro_sky)" />
            <rect width="1200" height="400" fill="url(#v_pyro_core)" />
            {/* Rolling pyroclastic cloud wall advancing left-to-right */}
            <g fill="#291412" opacity="0.92">
              <circle cx="110" cy="195" r="145" /><circle cx="265" cy="215" r="155" />
              <circle cx="430" cy="235" r="145" /><circle cx="585" cy="265" r="130" />
              <circle cx="710" cy="310" r="105" />
            </g>
            {/* Incandescent orange-gold belly inside the surge */}
            <g fill="#EA580C" opacity="0.52">
              <circle cx="180" cy="265" r="95" /><circle cx="350" cy="285" r="100" />
              <circle cx="520" cy="310" r="90" /><circle cx="660" cy="335" r="68" />
            </g>
            {/* Streaking glowing embers */}
            <g stroke="#FDE047" strokeWidth="2.5" opacity="0.85">
              <line x1="580" y1="150" x2="740" y2="195" /><line x1="650" y1="100" x2="850" y2="155" />
              <line x1="740" y1="220" x2="940" y2="265" /><line x1="820" y1="145" x2="1060" y2="205" />
            </g>
            <path d="M0,348 L420,330 L840,350 L1200,320 L1200,400 L0,400 Z" fill="#120605" />
          </svg>
        );

      case 'volcano_obsidian_hail':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_obs_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B0509" />
                <stop offset="60%" stopColor="#69121B" />
                <stop offset="100%" stopColor="#1A0708" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_obs_sky)" />
            <path d="M0,315 L220,245 L460,295 L720,235 L980,285 L1200,240 L1200,400 L0,400 Z" fill="#17090B" />
            {/* Raining razor obsidian glass shards */}
            <g fill="#09070B" stroke="#F87171" strokeWidth="1.6">
              {[
                [140, 70], [280, 120], [410, 55], [560, 140], [710, 75],
                [850, 130], [990, 65], [1090, 155], [220, 215], [490, 225],
                [640, 195], [810, 235], [940, 200], [360, 175],
              ].map(([x, y], i) => (
                <polygon
                  key={i}
                  points={`${x},${y} ${x + 14},${y + 34} ${x - 22},${y + 52} ${x - 16},${y + 18}`}
                />
              ))}
            </g>
            {/* Impact sparks along ridge */}
            <g stroke="#FDE047" strokeWidth="2" opacity="0.88">
              <path d="M220,245 L205,222 M220,245 L242,225 M220,245 L222,216" />
              <path d="M720,235 L702,210 M720,235 L744,214 M720,235 L724,204" />
              <path d="M980,285 L964,262 M980,285 L1002,265" />
            </g>
          </svg>
        );

      case 'volcano_sulfur_gas':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_sul_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B1F09" />
                <stop offset="55%" stopColor="#5C5A11" />
                <stop offset="100%" stopColor="#262409" />
              </linearGradient>
              <radialGradient id="v_sul_cloud" cx="50%" cy="65%" r="55%">
                <stop offset="0%" stopColor="#FACC15" stopOpacity="0.65" />
                <stop offset="60%" stopColor="#A3E635" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#1C1A08" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_sul_sky)" />
            <rect width="1200" height="400" fill="url(#v_sul_cloud)" />
            {/* Fumarole chimneys */}
            <path d="M160,400 L215,245 L265,245 L315,400 Z" fill="#1C190B" />
            <path d="M540,400 L585,225 L635,225 L680,400 Z" fill="#171509" />
            <path d="M880,400 L930,255 L975,255 L1025,400 Z" fill="#1C190B" />
            {/* Billowing chartreuse/sulfur gas clouds */}
            <g fill="#D9F99D" opacity="0.28">
              <circle cx="240" cy="185" r="85" /><circle cx="330" cy="145" r="78" />
              <circle cx="610" cy="165" r="105" /><circle cx="715" cy="130" r="88" />
              <circle cx="955" cy="195" r="90" /><circle cx="485" cy="215" r="92" />
            </g>
            <g fill="#EAB308" opacity="0.24">
              <circle cx="240" cy="235" r="55" /><circle cx="610" cy="215" r="65" /><circle cx="950" cy="240" r="55" />
            </g>
          </svg>
        );

      case 'volcano_steam_geyser':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_gey_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B1316" />
                <stop offset="55%" stopColor="#522B22" />
                <stop offset="100%" stopColor="#1E1412" />
              </linearGradient>
              <linearGradient id="v_gey_jet" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#F8FAFC" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.18" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_gey_sky)" />
            {/* Three violent vertical steam columns */}
            <polygon points="275,355 245,35 345,35 315,355" fill="url(#v_gey_jet)" />
            <polygon points="575,365 530,10 675,10 628,365" fill="url(#v_gey_jet)" />
            <polygon points="885,355 855,55 945,55 918,355" fill="url(#v_gey_jet)" />
            {/* Billowing caps */}
            <g fill="#F8FAFC" opacity="0.45">
              <circle cx="295" cy="55" r="68" /><circle cx="600" cy="35" r="95" /><circle cx="900" cy="70" r="62" />
            </g>
            <path d="M0,335 L240,320 L340,340 L540,315 L660,340 L860,318 L1200,338 L1200,400 L0,400 Z" fill="#180F0E" />
          </svg>
        );

      case 'volcano_lava_fissure':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_fis_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#140404" />
                <stop offset="55%" stopColor="#69140E" />
                <stop offset="100%" stopColor="#260705" />
              </linearGradient>
              <linearGradient id="v_fis_core" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="50%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#DC2626" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_fis_sky)" />
            {/* Splitting earth canyon fissure */}
            <polygon points="0,235 450,255 545,400 0,400" fill="#140909" />
            <polygon points="1200,235 750,255 655,400 1200,400" fill="#140909" />
            <polygon points="545,400 580,250 620,250 655,400" fill="url(#v_fis_core)" />
            {/* Arching lava fountains shooting out both sides */}
            <g fill="none" strokeLinecap="round">
              <path d="M595,280 Q500,95 360,255" stroke="#FF5A1F" strokeWidth="14" opacity="0.88" />
              <path d="M595,280 Q500,95 360,255" stroke="#FDE047" strokeWidth="4" />
              <path d="M605,280 Q710,85 845,255" stroke="#FF5A1F" strokeWidth="14" opacity="0.88" />
              <path d="M605,280 Q710,85 845,255" stroke="#FDE047" strokeWidth="4" />
              <path d="M600,275 Q600,55 600,145" stroke="#FEF08A" strokeWidth="10" opacity="0.85" />
            </g>
          </svg>
        );

      case 'volcano_ash_lightning':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_aln_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D0618" />
                <stop offset="55%" stopColor="#2E133B" />
                <stop offset="100%" stopColor="#1B0A0C" />
              </linearGradient>
              <radialGradient id="v_aln_plume" cx="50%" cy="40%" r="48%">
                <stop offset="0%" stopColor="#C084FC" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#F97316" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#0D0618" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_aln_sky)" />
            <rect width="1200" height="400" fill="url(#v_aln_plume)" />
            {/* Massive volcanic ash anvil cloud */}
            <g fill="#19101C" opacity="0.92">
              <circle cx="600" cy="140" r="145" /><circle cx="445" cy="155" r="105" />
              <circle cx="755" cy="155" r="105" /><circle cx="600" cy="245" r="88" />
            </g>
            {/* Electric violet & white-gold volcanic lightning bolts */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="560,70 520,145 555,155 495,260 530,270 475,355" stroke="#E879F9" strokeWidth="7" opacity="0.7" />
              <polyline points="560,70 520,145 555,155 495,260 530,270 475,355" stroke="#FFFFFF" strokeWidth="2.5" />
              <polyline points="645,85 695,155 660,168 725,265 695,278 750,350" stroke="#A855F7" strokeWidth="6" opacity="0.75" />
              <polyline points="645,85 695,155 660,168 725,265 695,278 750,350" stroke="#FEF08A" strokeWidth="2.2" />
            </g>
            <path d="M0,330 L320,275 L540,310 L660,310 L880,270 L1200,330 L1200,400 L0,400 Z" fill="#12070B" />
          </svg>
        );

      case 'volcano_final_magma_rings':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_fmr_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1A0404" />
                <stop offset="60%" stopColor="#7C1D0E" />
                <stop offset="100%" stopColor="#260A05" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_fmr_sky)" />
            {/* Concentric rising incandescent magma rings */}
            <ellipse cx="600" cy="310" rx="560" ry="125" fill="#DC2626" opacity="0.82" />
            <ellipse cx="600" cy="308" rx="475" ry="102" fill="#1B0A08" />
            <ellipse cx="600" cy="306" rx="400" ry="84" fill="#F97316" opacity="0.9" />
            <ellipse cx="600" cy="304" rx="315" ry="64" fill="#180908" />
            <ellipse cx="600" cy="302" rx="235" ry="48" fill="#FACC15" opacity="0.92" />
            <ellipse cx="600" cy="300" rx="145" ry="30" fill="#120707" />
            {/* Central Obsidian Spire last stand */}
            <polygon points="565,300 600,135 635,300" fill="#0B0607" stroke="#FDE047" strokeWidth="2.5" />
          </svg>
        );

      case 'volcano_final_hellhounds':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_fhh_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#120405" />
                <stop offset="55%" stopColor="#5C130C" />
                <stop offset="100%" stopColor="#120504" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_fhh_sky)" />
            <path d="M0,315 L280,260 L540,295 L820,255 L1200,305 L1200,400 L0,400 Z" fill="#140706" />
            {/* Pack of armored ember-fang hellhound silhouettes */}
            {[
              { x: 250, y: 245, s: 1.05 },
              { x: 560, y: 215, s: 1.3 },
              { x: 890, y: 240, s: 1.1 },
            ].map((h, i) => (
              <g key={i} transform={`translate(${h.x},${h.y}) scale(${h.s})`}>
                <path d="M-75,65 L-52,15 L-25,-5 L15,-12 L48,-35 L68,-18 L52,5 L78,12 L55,28 L25,25 L40,75 L15,75 L5,38 L-30,38 L-45,75 Z" fill="#0D0607" stroke="#F97316" strokeWidth="2" />
                <circle cx="48" cy="-14" r="4.5" fill="#FEF08A" />
                <path d="M55,-2 L72,6 L54,12 Z" fill="#FF5A1F" />
              </g>
            ))}
          </svg>
        );

      /* ===================== ARCHIPELAGO (12) ===================== */
      case 'theme_archipelago':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isNight ? '#041221' : '#0B354D'} />
                <stop offset="52%" stopColor="#147482" />
                <stop offset="100%" stopColor="#062B38" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_corn_sky)" />
            {/* Tropical sun & clockwork dial arcs */}
            <circle cx="600" cy="180" r="64" fill="#FDE68A" opacity="0.45" />
            <circle cx="600" cy="275" r="195" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="18 14" opacity="0.4" />
            {/* Ocean plane */}
            <rect x="0" y="210" width="1200" height="190" fill="#084C5E" />
            {/* 12 spoked stone causeways radiating from golden reef hub */}
            <g stroke="#B45309" strokeWidth="8" opacity="0.72">
              <line x1="600" y1="285" x2="120" y2="385" /><line x1="600" y1="285" x2="320" y2="400" />
              <line x1="600" y1="285" x2="880" y2="400" /><line x1="600" y1="285" x2="1080" y2="385" />
              <line x1="600" y1="285" x2="210" y2="245" /><line x1="600" y1="285" x2="990" y2="245" />
            </g>
            {/* Central island & Golden Horn */}
            <ellipse cx="600" cy="290" rx="145" ry="34" fill="#D97706" />
            <path d="M540,285 Q585,175 662,225 Q615,245 645,285 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="2" />
            {/* Distant jungle rim */}
            <path d="M0,212 Q180,170 360,208 T720,202 T1060,210 L1200,192 L1200,225 L0,225 Z" fill="#0A2E2B" />
          </svg>
        );

      case 'archipelago_mangrove':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_man_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#082422" />
                <stop offset="55%" stopColor="#13524A" />
                <stop offset="100%" stopColor="#062221" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_man_sky)" />
            {/* Humid sunbeams */}
            <polygon points="360,0 470,0 320,400 180,400" fill="#5EEAD4" opacity="0.1" />
            <polygon points="720,0 820,0 690,400 570,400" fill="#A7F3D0" opacity="0.1" />
            {/* Misty emerald water */}
            <rect x="0" y="295" width="1200" height="105" fill="#0B3B38" />
            {/* Arching mangrove stilt roots & canopy */}
            <g stroke="#071C19" fill="none" strokeLinecap="round">
              {[190, 460, 760, 1020].map((x, i) => (
                <g key={i}>
                  <path d={`M${x},60 L${x},225`} strokeWidth="22" />
                  <path d={`M${x},210 Q${x - 75},245 ${x - 95},340`} strokeWidth="10" />
                  <path d={`M${x},215 Q${x - 35},265 ${x - 45},355`} strokeWidth="9" />
                  <path d={`M${x},210 Q${x + 65},250 ${x + 90},345`} strokeWidth="10" />
                  <path d={`M${x},220 Q${x + 30},275 ${x + 35},360`} strokeWidth="8" />
                </g>
              ))}
            </g>
            {/* Top dense tropical foliage */}
            <path d="M0,0 L1200,0 L1200,115 Q980,75 820,120 T420,105 T0,125 Z" fill="#06211D" />
          </svg>
        );

      case 'archipelago_sandbars':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_snd_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D4B63" />
                <stop offset="52%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#0E7490" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_snd_sky)" />
            <rect x="0" y="185" width="1200" height="215" fill="#0891B2" />
            {/* Sweeping white-gold crescent tidal sandbars */}
            <path d="M-40,285 Q320,220 690,268 T1240,248 L1240,305 Q840,330 460,295 T-40,335 Z" fill="#FDE68A" opacity="0.88" />
            <path d="M140,365 Q520,310 860,348 T1240,332 L1240,400 L140,400 Z" fill="#F59E0B" opacity="0.72" />
            {/* Shallow turquoise foam edges */}
            <path d="M-20,282 Q320,218 690,265 T1220,246" stroke="#ECFEFF" strokeWidth="4" fill="none" opacity="0.8" />
            <path d="M140,362 Q520,308 860,346" stroke="#ECFEFF" strokeWidth="3.5" fill="none" opacity="0.7" />
          </svg>
        );

      case 'archipelago_lagoon':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_lag_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#09293D" />
                <stop offset="50%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_lag_sky)" />
            <circle cx="600" cy="175" r="52" fill="#FEF3C7" opacity="0.7" />
            {/* Calm lagoon water & shimmering reflection */}
            <rect x="0" y="205" width="1200" height="195" fill="#0F766E" />
            <ellipse cx="600" cy="270" rx="180" ry="38" fill="#2DD4BF" opacity="0.35" />
            {/* Flanking crescent headlands with leaning palms */}
            <path d="M0,185 Q180,215 290,285 L0,310 Z" fill="#062825" />
            <path d="M1200,190 Q1010,220 900,288 L1200,315 Z" fill="#062825" />
            <g stroke="#041C1A" fill="none" strokeLinecap="round">
              <path d="M130,245 Q175,165 225,120" strokeWidth="10" />
              <path d="M225,120 Q175,95 135,125 M225,120 Q235,75 280,95 M225,120 Q275,115 295,155" strokeWidth="6" />
              <path d="M1065,245 Q1025,170 975,125" strokeWidth="10" />
              <path d="M975,125 Q925,105 900,145 M975,125 Q975,78 930,92 M975,125 Q1025,102 1055,135" strokeWidth="6" />
            </g>
          </svg>
        );

      case 'archipelago_lightning':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_ltn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040D1A" />
                <stop offset="55%" stopColor="#0E3354" />
                <stop offset="100%" stopColor="#071B2C" />
              </linearGradient>
              <radialGradient id="a_ltn_flash" cx="50%" cy="45%" r="45%">
                <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.82" />
                <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#040D1A" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_ltn_sky)" />
            <rect width="1200" height="400" fill="url(#a_ltn_flash)" />
            {/* Clockwork pulse rings */}
            <circle cx="600" cy="195" r="145" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="12 10" opacity="0.55" />
            <circle cx="600" cy="195" r="90" fill="none" stroke="#FEF08A" strokeWidth="2" opacity="0.6" />
            {/* Towering dead lightning tree silhouette */}
            <path d="M585,375 L592,165 L520,105 M598,185 L675,112 M605,375 L608,165" stroke="#08131E" strokeWidth="18" fill="none" strokeLinecap="round" />
            {/* Blinding central bolt */}
            <polyline points="625,0 582,82 622,94 588,185 612,195 595,315" fill="none" stroke="#38BDF8" strokeWidth="10" opacity="0.72" />
            <polyline points="625,0 582,82 622,94 588,185 612,195 595,315" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
            <path d="M0,335 Q300,305 600,330 T1200,325 L1200,400 L0,400 Z" fill="#061420" />
          </svg>
        );

      case 'archipelago_blood_rain':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_br_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#26050B" />
                <stop offset="55%" stopColor="#69121C" />
                <stop offset="100%" stopColor="#2A070D" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_br_sky)" />
            {/* Heavy scarlet storm clouds */}
            <g fill="#3B0810" opacity="0.88">
              <circle cx="180" cy="50" r="110" /><circle cx="440" cy="35" r="125" />
              <circle cx="760" cy="45" r="120" /><circle cx="1040" cy="55" r="115" />
            </g>
            {/* Slanted sheets of blood rain */}
            <g stroke="#F87171" strokeWidth="2.2" opacity="0.7">
              {Array.from({ length: 24 }).map((_, i) => (
                <line key={i} x1={i * 55 + 20} y1="60" x2={i * 55 - 45} y2="335" />
              ))}
            </g>
            {/* Crimson-tinted churning sea */}
            <path d="M0,305 Q150,275 300,305 T600,300 T900,310 T1200,295 L1200,400 L0,400 Z" fill="#450A14" />
            <path d="M0,342 Q180,318 360,345 T720,338 T1080,348 L1200,335 L1200,400 L0,400 Z" fill="#210509" />
          </svg>
        );

      case 'archipelago_tidal':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_tid_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#061B29" />
                <stop offset="60%" stopColor="#0E4F66" />
                <stop offset="100%" stopColor="#072736" />
              </linearGradient>
              <linearGradient id="a_tid_wave" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="35%" stopColor="#0891B2" />
                <stop offset="100%" stopColor="#082F49" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_tid_sky)" />
            {/* Gargantuan curling clockwork tsunami wall */}
            <path d="M0,400 L0,115 Q260,55 470,95 Q640,128 730,225 Q615,170 495,215 Q395,255 445,355 L1200,355 L1200,400 Z" fill="url(#a_tid_wave)" />
            {/* Foaming crest curl */}
            <path d="M120,88 Q360,48 560,108 Q665,140 732,226" stroke="#ECFEFF" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.88" />
            <path d="M460,115 Q570,132 675,205" stroke="#CFFAFE" strokeWidth="6" fill="none" strokeDasharray="16 12" />
            {/* Tiny overwhelmed palm trees on right shore */}
            <path d="M980,360 Q995,305 1015,275 M1075,360 Q1085,315 1105,288" stroke="#051B24" strokeWidth="7" fill="none" />
          </svg>
        );

      case 'archipelago_shark_frenzy':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_shk_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#071E2E" />
                <stop offset="48%" stopColor="#0E5A6D" />
                <stop offset="100%" stopColor="#042938" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_shk_sky)" />
            <rect x="0" y="185" width="1200" height="215" fill="#074B5E" />
            {/* Crimson churn glow in lagoon center */}
            <ellipse cx="600" cy="295" rx="260" ry="48" fill="#DC2626" opacity="0.32" />
            {/* Circling reef shark dorsal fins slicing waves */}
            <g fill="#061923" stroke="#67E8F9" strokeWidth="1.5" strokeOpacity="0.45">
              <path d="M210,275 Q245,215 270,222 Q255,255 278,275 Z" />
              <path d="M430,295 Q462,235 492,245 Q475,275 495,295 Z" />
              <path d="M620,265 Q655,195 692,208 Q670,245 698,265 Z" />
              <path d="M845,305 Q880,245 910,255 Q892,285 915,305 Z" />
              <path d="M325,350 Q365,282 400,295 Q382,328 408,350 Z" />
              <path d="M740,348 Q778,285 812,298 Q792,330 816,348 Z" />
            </g>
            {/* Churning white foam streaks */}
            <g stroke="#E0F2FE" strokeWidth="3" fill="none" opacity="0.65">
              <path d="M180,278 Q245,285 305,276" /><path d="M585,268 Q660,278 730,268" />
              <path d="M395,298 Q465,308 528,298" /><path d="M815,308 Q885,318 948,308" />
            </g>
          </svg>
        );

      case 'archipelago_waterspout':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_wsp_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#091124" />
                <stop offset="55%" stopColor="#1E3A5F" />
                <stop offset="100%" stopColor="#082F49" />
              </linearGradient>
              <linearGradient id="a_wsp_funnel" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0E7490" />
                <stop offset="50%" stopColor="#A5F3FC" />
                <stop offset="100%" stopColor="#0C4A6E" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_wsp_sky)" />
            <rect x="0" y="295" width="1200" height="105" fill="#083344" />
            {/* Massive twisting waterspout vortex */}
            <path d="M430,0 Q545,120 568,215 Q585,275 562,330 L642,330 Q625,265 648,195 Q675,115 785,0 Z" fill="url(#a_wsp_funnel)" opacity="0.88" />
            {/* Spinning spiral bands & coral shards */}
            <g stroke="#ECFEFF" fill="none" strokeWidth="2.5" opacity="0.65">
              <ellipse cx="605" cy="95" rx="110" ry="18" />
              <ellipse cx="605" cy="175" rx="68" ry="14" />
              <ellipse cx="602" cy="255" rx="46" ry="10" />
              <ellipse cx="602" cy="328" rx="95" ry="22" />
            </g>
            {/* Spinning coral debris */}
            <g fill="#FB7185" opacity="0.85">
              <polygon points="485,150 502,142 496,162" /><polygon points="712,185 730,178 724,196" />
              <polygon points="520,245 536,238 530,256" /><polygon points="680,265 696,258 688,274" />
            </g>
          </svg>
        );

      case 'archipelago_acid_mist':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_acm_sky" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#072226" />
                <stop offset="48%" stopColor="#1B3B2B" />
                <stop offset="52%" stopColor="#84CC16" />
                <stop offset="100%" stopColor="#3F6212" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_acm_sky)" />
            {/* Sharp clockwork pie-wedge boundary of advancing luminous acid fog */}
            <polygon points="590,0 1200,0 1200,400 545,400" fill="#BEF264" opacity="0.34" />
            <line x1="590" y1="0" x2="545" y2="400" stroke="#ECFCCB" strokeWidth="5" opacity="0.85" />
            <g fill="#D9F99D" opacity="0.32">
              <circle cx="640" cy="140" r="95" /><circle cx="790" cy="215" r="120" />
              <circle cx="970" cy="155" r="110" /><circle cx="695" cy="310" r="100" />
            </g>
            <path d="M0,305 Q280,265 560,300 T1200,290 L1200,400 L0,400 Z" fill="#081C18" opacity="0.85" />
          </svg>
        );

      case 'archipelago_final_whirlpool':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_fwh_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040F1C" />
                <stop offset="55%" stopColor="#0B4F6C" />
                <stop offset="100%" stopColor="#042436" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_fwh_sky)" />
            {/* Giant spiraling electrified maelstrom */}
            <g fill="none">
              <ellipse cx="600" cy="285" rx="520" ry="118" stroke="#0EA5E9" strokeWidth="14" strokeDasharray="95 35" opacity="0.65" />
              <ellipse cx="600" cy="285" rx="390" ry="88" stroke="#22D3EE" strokeWidth="10" strokeDasharray="70 28" opacity="0.78" />
              <ellipse cx="600" cy="285" rx="260" ry="58" stroke="#67E8F9" strokeWidth="7" strokeDasharray="55 20" opacity="0.88" />
              <ellipse cx="600" cy="285" rx="140" ry="30" stroke="#FDE047" strokeWidth="4" opacity="0.9" />
            </g>
            {/* Central golden reef spire & electric arcs */}
            <polygon points="565,285 600,175 635,285" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
            <polyline points="260,120 345,195 315,205 425,265" fill="none" stroke="#67E8F9" strokeWidth="3.5" />
            <polyline points="940,115 855,190 885,202 775,262" fill="none" stroke="#67E8F9" strokeWidth="3.5" />
          </svg>
        );

      case 'archipelago_final_gull_swarm':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_fgl_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B1024" />
                <stop offset="52%" stopColor="#9A3412" />
                <stop offset="100%" stopColor="#0C2D3A" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_fgl_sky)" />
            <circle cx="600" cy="220" r="85" fill="#FDBA74" opacity="0.52" />
            <rect x="0" y="290" width="1200" height="110" fill="#07222D" />
            {/* Swarm of diving razor-gulls & jabberjays */}
            <g fill="none" stroke="#0A0A0F" strokeLinecap="round">
              {[
                [180, 95, 38], [290, 145, 30], [410, 85, 44], [520, 155, 36],
                [650, 105, 48], [780, 140, 34], [910, 90, 42], [1040, 150, 36],
                [350, 210, 26], [600, 195, 52], [840, 215, 30], [480, 60, 24],
                [720, 62, 26], [240, 200, 22], [960, 205, 28],
              ].map(([x, y, s], i) => (
                <path key={i} d={`M${x - s},${y + s * 0.25} Q${x - s * 0.45},${y - s * 0.45} ${x},${y} Q${x + s * 0.45},${y - s * 0.45} ${x + s},${y + s * 0.25}`} strokeWidth={Math.max(3, s * 0.12)} />
              ))}
            </g>
          </svg>
        );

      /* ===================== BAYOU (12) ===================== */
      case 'theme_bayou':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isNight ? '#040C09' : '#0E241C'} />
                <stop offset="55%" stopColor="#1E4234" />
                <stop offset="100%" stopColor="#081611" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_corn_sky)" />
            {/* Mirror blackwater */}
            <rect x="0" y="278" width="1200" height="122" fill="#071813" />
            {/* Sunken Victorian wrought-iron gazebo */}
            <g fill="#0D1C17" stroke="#A3E635" strokeWidth="1.5" strokeOpacity="0.4">
              <path d="M475,185 Q600,95 725,185 Z" />
              <rect x="500" y="185" width="14" height="115" />
              <rect x="593" y="185" width="14" height="115" />
              <rect x="686" y="185" width="14" height="115" />
              <rect x="485" y="280" width="230" height="16" />
            </g>
            {/* Glowing oil lanterns & reflection */}
            <circle cx="545" cy="215" r="7" fill="#FDE047" />
            <circle cx="655" cy="215" r="7" fill="#FDE047" />
            <ellipse cx="545" cy="325" rx="18" ry="5" fill="#FDE047" opacity="0.35" />
            <ellipse cx="655" cy="325" rx="18" ry="5" fill="#FDE047" opacity="0.35" />
            {/* Flanking moss-draped cypress trunks */}
            <rect x="85" y="0" width="38" height="340" fill="#06120E" />
            <rect x="1075" y="0" width="42" height="345" fill="#06120E" />
            <path d="M120,45 Q175,130 145,215 M1075,55 Q1025,135 1045,220" stroke="#1A3A2C" strokeWidth="12" fill="none" />
          </svg>
        );

      case 'bayou_cypress':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_cyp_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#071711" />
                <stop offset="55%" stopColor="#1B3E2E" />
                <stop offset="100%" stopColor="#07150F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_cyp_sky)" />
            <rect x="0" y="295" width="1200" height="105" fill="#071B14" />
            {/* Buttressed cypress trunks & drooping Spanish moss */}
            {[155, 395, 665, 925, 1110].map((x, i) => (
              <g key={i} fill="#08140F">
                <path d={`M${x - 16},0 L${x + 16},0 L${x + 22},245 L${x + 54},330 L${x - 54},330 L${x - 22},245 Z`} />
                <path d={`M${x - 60},35 Q${x - 45},135 ${x - 58},205 M${x + 52},25 Q${x + 68},125 ${x + 54},195`} stroke="#142F23" strokeWidth="10" fill="none" />
              </g>
            ))}
            {/* Glowing lime fireflies */}
            <g fill="#BEF264">
              {[[260, 190], [315, 240], [520, 175], [585, 225], [785, 195], [840, 245], [470, 260]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="3.5" opacity="0.88" />
              ))}
            </g>
          </svg>
        );

      case 'bayou_marsh':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_mar_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#131D15" />
                <stop offset="55%" stopColor="#2F402E" />
                <stop offset="100%" stopColor="#161D12" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_mar_sky)" />
            <rect x="0" y="215" width="1200" height="185" fill="#1A2116" />
            {/* Dark bubbling peat quicksand pools */}
            <ellipse cx="340" cy="305" rx="185" ry="34" fill="#0B110B" stroke="#4D5E3A" strokeWidth="3" />
            <ellipse cx="860" cy="325" rx="220" ry="38" fill="#0B110B" stroke="#4D5E3A" strokeWidth="3" />
            {/* Sawgrass tufts & tilting wooden warning post */}
            <g stroke="#293822" strokeWidth="4" strokeLinecap="round">
              {[90, 120, 150, 560, 590, 620, 1080, 1110, 1140].map((x, i) => (
                <line key={i} x1={x} y1="340" x2={x + (i % 2 === 0 ? -16 : 18)} y2="230" />
              ))}
            </g>
            <g transform="translate(525,245) rotate(14)" fill="#271E16">
              <rect x="-5" y="-55" width="10" height="85" />
              <rect x="-32" y="-45" width="64" height="18" />
            </g>
          </svg>
        );

      case 'bayou_blackwater':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_blk_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040A0B" />
                <stop offset="55%" stopColor="#122B2B" />
                <stop offset="100%" stopColor="#051111" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_blk_sky)" />
            <circle cx="860" cy="95" r="36" fill="#E2E8F0" opacity="0.38" />
            {/* Winding inky blackwater channel */}
            <path d="M0,210 L1200,210 L1200,400 L0,400 Z" fill="#0A1A15" />
            <path d="M510,210 Q420,275 565,315 T445,400 L795,400 Q900,320 715,285 T655,210 Z" fill="#030D0E" />
            <ellipse cx="640" cy="305" rx="68" ry="8" fill="#A7F3D0" opacity="0.22" />
            {/* Half-sunken wooden rowboat silhouette */}
            <path d="M295,328 L425,312 L405,342 L315,346 Z" fill="#1C1917" stroke="#3F6212" strokeWidth="1.5" />
          </svg>
        );

      case 'bayou_bog_gas':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_gas_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#091C0B" />
                <stop offset="55%" stopColor="#26541D" />
                <stop offset="100%" stopColor="#0A1A0B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_gas_sky)" />
            {/* Toxic emerald-lime methane clouds billowing across swamp */}
            <g fill="#84CC16" opacity="0.34">
              <circle cx="190" cy="240" r="115" /><circle cx="420" cy="215" r="135" />
              <circle cx="675" cy="235" r="130" /><circle cx="940" cy="210" r="140" />
            </g>
            <g fill="#D9F99D" opacity="0.24">
              <circle cx="310" cy="285" r="78" /><circle cx="595" cy="275" r="86" /><circle cx="850" cy="280" r="82" />
            </g>
            {/* Crooked cypress knees */}
            <path d="M0,340 L120,260 L155,340 L480,340 L515,245 L550,340 L920,340 L960,255 L1000,340 L1200,340 L1200,400 L0,400 Z" fill="#071409" />
          </svg>
        );

      case 'bayou_moss_collapse':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_mos_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A1710" />
                <stop offset="55%" stopColor="#1D3C27" />
                <stop offset="100%" stopColor="#09150E" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_mos_sky)" />
            {/* Snapping overhead limbs & heavy falling curtains of strangler moss */}
            <path d="M0,45 L460,115 L520,175 M1200,35 L730,105 L665,180" stroke="#111C14" strokeWidth="26" fill="none" strokeLinecap="round" />
            <g fill="#16301E" opacity="0.92">
              <path d="M180,65 Q210,195 165,335 L235,345 Q270,205 245,75 Z" />
              <path d="M445,105 Q495,225 465,365 L545,355 Q560,230 515,115 Z" />
              <path d="M685,110 Q645,235 685,365 L760,355 Q725,230 755,105 Z" />
              <path d="M945,55 Q915,190 960,330 L1030,320 Q985,185 1015,45 Z" />
            </g>
          </svg>
        );

      case 'bayou_leech_flood':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_lch_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#170A0D" />
                <stop offset="55%" stopColor="#421C1D" />
                <stop offset="100%" stopColor="#1C0D0C" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_lch_sky)" />
            {/* Submerged boardwalk planks */}
            <path d="M0,255 L1200,255 L1200,400 L0,400 Z" fill="#2A1212" />
            {/* Churning dark undulating leech swarms in crimson-brown floodwater */}
            <g fill="none" stroke="#0C0506" strokeWidth="9" strokeLinecap="round">
              <path d="M90,295 Q150,275 210,298 T330,295" />
              <path d="M390,335 Q460,312 530,338 T670,332" />
              <path d="M720,290 Q790,268 860,294 T1010,290" />
              <path d="M180,362 Q255,340 330,364 T480,360" />
              <path d="M760,365 Q835,342 910,368 T1060,362" />
            </g>
            <g stroke="#F87171" strokeWidth="2" fill="none" opacity="0.45">
              <path d="M0,262 Q240,248 480,265 T960,258 T1200,264" />
            </g>
          </svg>
        );

      case 'bayou_gator_frenzy':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_gat_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#07120C" />
                <stop offset="55%" stopColor="#163223" />
                <stop offset="100%" stopColor="#06120D" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_gat_sky)" />
            <rect x="0" y="220" width="1200" height="180" fill="#061812" />
            {/* Armored ridged gator backs & snapping jaws */}
            <path d="M110,285 L195,262 L270,272 L345,264 L415,285 Z" fill="#0D1F15" stroke="#4D7C0F" strokeWidth="2" />
            <path d="M690,310 L785,282 L875,295 L965,282 L1060,310 Z" fill="#0D1F15" stroke="#4D7C0F" strokeWidth="2" />
            {/* Pairs of glowing amber-red eyes above waterline */}
            <g fill="#FACC15">
              <circle cx="205" cy="264" r="4" /><circle cx="222" cy="264" r="4" />
              <circle cx="545" cy="248" r="4.5" /><circle cx="566" cy="248" r="4.5" />
              <circle cx="795" cy="284" r="4.5" /><circle cx="816" cy="284" r="4.5" />
              <circle cx="430" cy="342" r="4" /><circle cx="450" cy="342" r="4" />
            </g>
          </svg>
        );

      case 'bayou_peat_surge':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_pet_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14130D" />
                <stop offset="55%" stopColor="#3B3422" />
                <stop offset="100%" stopColor="#17140C" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_pet_sky)" />
            <rect x="0" y="210" width="1200" height="190" fill="#1C1810" />
            {/* Swirling concentric liquefying mire vortexes */}
            <g fill="none" stroke="#854D0E">
              <ellipse cx="360" cy="310" rx="210" ry="44" strokeWidth="8" strokeDasharray="65 24" opacity="0.7" />
              <ellipse cx="360" cy="310" rx="125" ry="26" strokeWidth="6" strokeDasharray="40 16" opacity="0.85" />
              <ellipse cx="360" cy="310" rx="55" ry="12" fill="#090704" strokeWidth="3" />
              <ellipse cx="855" cy="300" rx="225" ry="48" strokeWidth="8" strokeDasharray="72 24" opacity="0.7" />
              <ellipse cx="855" cy="300" rx="135" ry="28" strokeWidth="6" strokeDasharray="44 18" opacity="0.85" />
              <ellipse cx="855" cy="300" rx="60" ry="14" fill="#090704" strokeWidth="3" />
            </g>
          </svg>
        );

      case 'bayou_wisp_fire':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_wsp_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040D17" />
                <stop offset="55%" stopColor="#0E344D" />
                <stop offset="100%" stopColor="#07181E" />
              </linearGradient>
              <linearGradient id="b_wsp_flame" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#F97316" />
                <stop offset="45%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_wsp_sky)" />
            {/* Erupting pillars of eerie cyan-blue & orange swamp methane fire */}
            <path d="M220,350 Q180,190 250,70 Q315,190 280,350 Z" fill="url(#b_wsp_flame)" opacity="0.88" />
            <path d="M560,360 Q505,165 600,25 Q695,165 640,360 Z" fill="url(#b_wsp_flame)" opacity="0.92" />
            <path d="M895,350 Q860,200 925,90 Q985,200 955,350 Z" fill="url(#b_wsp_flame)" opacity="0.85" />
            {/* Floating ghost orbs */}
            <g fill="#7DD3FC">
              <circle cx="410" cy="185" r="9" /><circle cx="775" cy="165" r="10" /><circle cx="1075" cy="215" r="7" />
            </g>
            <path d="M0,335 Q300,315 600,335 T1200,330 L1200,400 L0,400 Z" fill="#061214" />
          </svg>
        );

      case 'bayou_final_gator_flood':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_fgf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#050D09" />
                <stop offset="55%" stopColor="#143628" />
                <stop offset="100%" stopColor="#04120D" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_fgf_sky)" />
            {/* Flooded drowned gazebo roof emerging from high blackwater */}
            <rect x="0" y="255" width="1200" height="145" fill="#051711" />
            <path d="M475,245 Q600,155 725,245 Z" fill="#0D221B" stroke="#84CC16" strokeWidth="2" />
            {/* Closing rings of glowing mutt eyes */}
            <g fill="#BEF264">
              {[[165, 290], [185, 290], [345, 315], [365, 315], [825, 310], [845, 310], [995, 288], [1015, 288]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="4.5" />
              ))}
            </g>
          </svg>
        );

      case 'bayou_final_leviathans':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_flv_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040C09" />
                <stop offset="55%" stopColor="#153B2F" />
                <stop offset="100%" stopColor="#051410" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_flv_sky)" />
            {/* Colossal horned swamp-leviathan silhouettes rising from splash plumes */}
            <path d="M180,350 Q260,185 385,155 L465,175 L410,210 L465,225 L365,245 Q315,290 315,365 Z" fill="#081712" stroke="#84CC16" strokeWidth="2.5" />
            <circle cx="385" cy="182" r="6" fill="#A3E635" />
            <path d="M1015,355 Q935,175 805,135 L715,165 L775,205 L720,222 L825,240 Q885,290 885,365 Z" fill="#081712" stroke="#84CC16" strokeWidth="2.5" />
            <circle cx="805" cy="168" r="6.5" fill="#A3E635" />
            {/* Exploding water plumes */}
            <path d="M0,330 Q260,290 540,335 T1200,320 L1200,400 L0,400 Z" fill="#061D17" />
          </svg>
        );

      /* ===================== CAVERN (12) ===================== */
      case 'theme_cavern':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#050714" />
                <stop offset="55%" stopColor="#131F4A" />
                <stop offset="100%" stopColor="#070B1E" />
              </linearGradient>
              <radialGradient id="c_corn_glow" cx="50%" cy="55%" r="42%">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.72" />
                <stop offset="55%" stopColor="#818CF8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#050714" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_corn_sky)" />
            <rect width="1200" height="400" fill="url(#c_corn_glow)" />
            {/* Vaulted stalactite ceiling */}
            <path d="M0,0 L1200,0 L1200,115 L1075,65 L965,135 L830,55 L690,115 L510,115 L370,55 L235,135 L125,65 L0,115 Z" fill="#080D21" />
            {/* Monumental luminous faceted Quartz Pillar at center */}
            <polygon points="535,345 572,115 600,72 628,115 665,345" fill="#22D3EE" opacity="0.82" stroke="#ECFEFF" strokeWidth="2" />
            <polygon points="572,115 600,72 600,345 535,345" fill="#67E8F9" opacity="0.45" />
            <polygon points="485,345 512,185 545,345" fill="#818CF8" opacity="0.72" />
            <polygon points="655,345 688,185 715,345" fill="#818CF8" opacity="0.72" />
            <path d="M0,335 L380,318 L600,338 L820,318 L1200,335 L1200,400 L0,400 Z" fill="#090D21" />
          </svg>
        );

      case 'cavern_labyrinth':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_lab_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#070917" />
                <stop offset="55%" stopColor="#1B2142" />
                <stop offset="100%" stopColor="#0A0D1E" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_lab_sky)" />
            {/* Dense maze of limestone stalactites & stalagmites */}
            <path d="M0,0 L1200,0 L1200,155 L1125,75 L1035,190 L945,65 L845,185 L745,75 L645,175 L545,65 L445,185 L345,70 L245,195 L145,80 L65,165 L0,115 Z" fill="#0C1024" />
            <path d="M0,400 L0,275 L95,185 L185,300 L285,170 L395,295 L515,160 L625,285 L735,175 L855,295 L965,165 L1085,290 L1200,195 L1200,400 Z" fill="#131936" />
            {/* Faint distant amber explorer glow in tunnel */}
            <circle cx="600" cy="245" r="46" fill="#F59E0B" opacity="0.22" />
          </svg>
        );

      case 'cavern_fungus':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_fng_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D061F" />
                <stop offset="55%" stopColor="#2A124D" />
                <stop offset="100%" stopColor="#0C081E" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_fng_sky)" />
            {/* Giant glowing bioluminescent mushrooms */}
            {[
              { x: 250, y: 215, rx: 115, ry: 48, col: '#E879F9' },
              { x: 600, y: 165, rx: 155, ry: 62, col: '#22D3EE' },
              { x: 935, y: 220, rx: 120, ry: 48, col: '#A855F7' },
            ].map((m, i) => (
              <g key={i}>
                <rect x={m.x - 16} y={m.y} width="32" height={390 - m.y} fill="#1E1B4B" />
                <path d={`M${m.x - m.rx},${m.y + 15} Q${m.x},${m.y - m.ry * 1.65} ${m.x + m.rx},${m.y + 15} Z`} fill={m.col} opacity="0.82" />
                <ellipse cx={m.x} cy={m.y + 14} rx={m.rx * 0.85} ry="12" fill="#F5D0FE" opacity="0.55" />
              </g>
            ))}
            {/* Floating luminescent spore motes */}
            <g fill="#67E8F9">
              {[[165, 130], [420, 115], [475, 225], [765, 110], [820, 195], [1065, 140]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="4" opacity="0.85" />
              ))}
            </g>
          </svg>
        );

      case 'cavern_river':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_riv_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#050B18" />
                <stop offset="55%" stopColor="#0C2C47" />
                <stop offset="100%" stopColor="#051324" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_riv_sky)" />
            {/* Natural stone arch bridge */}
            <path d="M0,0 L1200,0 L1200,260 L960,260 A360,185 0 0 0 240,260 L0,260 Z" fill="#0B1328" />
            {/* Glowing turquoise subterranean river winding underneath */}
            <path d="M360,260 Q480,315 395,400 L845,400 Q725,320 825,260 Z" fill="#06B6D4" opacity="0.72" />
            <path d="M480,268 Q560,325 510,395" stroke="#CFFAFE" strokeWidth="4" fill="none" opacity="0.75" />
            <path d="M685,268 Q625,325 695,395" stroke="#CFFAFE" strokeWidth="3.5" fill="none" opacity="0.65" />
          </svg>
        );

      case 'cavern_cave_in':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_cin_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#141118" />
                <stop offset="55%" stopColor="#3B313B" />
                <stop offset="100%" stopColor="#120F16" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_cin_sky)" />
            {/* Fracturing ceiling */}
            <path d="M0,0 L1200,0 L1200,95 L980,75 L810,125 L600,65 L390,125 L220,75 L0,105 Z" fill="#0A090F" />
            {/* Falling massive jagged boulders & broken stalactites */}
            <g fill="#1F1B26" stroke="#94A3B8" strokeWidth="1.5" strokeOpacity="0.4">
              <polygon points="240,125 320,105 345,185 265,205" />
              <polygon points="545,95 650,115 625,215 520,185" />
              <polygon points="845,135 940,120 965,210 860,225" />
              <polygon points="415,215 475,205 495,275 425,285" />
              <polygon points="710,220 790,210 775,285 695,275" />
            </g>
            {/* Billowing dust clouds at base */}
            <g fill="#CBD5E1" opacity="0.28">
              <circle cx="295" cy="355" r="85" /><circle cx="595" cy="345" r="115" /><circle cx="895" cy="355" r="95" />
            </g>
          </svg>
        );

      case 'cavern_sonic_shatter':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_son_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#070A21" />
                <stop offset="55%" stopColor="#1E3A8A" />
                <stop offset="100%" stopColor="#070B1F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_son_sky)" />
            {/* Expanding sonic resonance shockwave rings */}
            <g fill="none">
              <circle cx="600" cy="200" r="85" stroke="#ECFEFF" strokeWidth="6" opacity="0.92" />
              <circle cx="600" cy="200" r="165" stroke="#67E8F9" strokeWidth="4.5" opacity="0.72" />
              <circle cx="600" cy="200" r="255" stroke="#38BDF8" strokeWidth="3.5" opacity="0.52" />
              <circle cx="600" cy="200" r="355" stroke="#818CF8" strokeWidth="2.5" opacity="0.35" />
            </g>
            {/* Exploding glowing crystal shards */}
            <g fill="#A5F3FC" opacity="0.88">
              <polygon points="440,125 495,145 465,175" /><polygon points="755,115 715,155 765,165" />
              <polygon points="365,245 435,235 415,275" /><polygon points="795,255 865,235 835,285" />
              <polygon points="565,330 600,155 635,330" />
            </g>
          </svg>
        );

      case 'cavern_flash_flood':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_flf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#050D1D" />
                <stop offset="55%" stopColor="#0E4A68" />
                <stop offset="100%" stopColor="#042235" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_flf_sky)" />
            {/* Dark cavern tunnel mouth pouring violent white-teal flood wave */}
            <path d="M0,0 L1200,0 L1200,145 Q840,75 600,115 Q340,75 0,145 Z" fill="#060D1A" />
            <path d="M0,255 Q260,155 540,215 T1200,175 L1200,400 L0,400 Z" fill="#0891B2" opacity="0.85" />
            <path d="M0,258 Q260,158 540,218 T1200,178" stroke="#ECFEFF" strokeWidth="12" fill="none" opacity="0.85" />
            <path d="M0,335 Q300,285 600,330 T1200,310 L1200,400 L0,400 Z" fill="#062C43" />
          </svg>
        );

      case 'cavern_vent_mist':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_vnt_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#140C17" />
                <stop offset="55%" stopColor="#4F2426" />
                <stop offset="100%" stopColor="#1E0E0E" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_vnt_sky)" />
            {/* Glowing floor fissures blasting scalding steam */}
            <g fill="#FDE68A" opacity="0.32">
              <ellipse cx="290" cy="235" rx="95" ry="125" />
              <ellipse cx="600" cy="215" rx="125" ry="145" />
              <ellipse cx="910" cy="240" rx="100" ry="120" />
            </g>
            <path d="M0,330 L240,320 L340,348 L540,315 L660,348 L860,322 L1200,335 L1200,400 L0,400 Z" fill="#130A0D" />
            <g stroke="#FB923C" strokeWidth="6" strokeLinecap="round">
              <line x1="255" y1="348" x2="325" y2="348" />
              <line x1="555" y1="348" x2="645" y2="348" />
              <line x1="875" y1="342" x2="945" y2="342" />
            </g>
          </svg>
        );

      case 'cavern_spores':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_spr_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#190524" />
                <stop offset="55%" stopColor="#701A75" />
                <stop offset="100%" stopColor="#1F0829" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_spr_sky)" />
            {/* Dense glowing neon-magenta toxic spore clouds */}
            <g fill="#F0ABFC" opacity="0.32">
              <circle cx="220" cy="205" r="125" /><circle cx="520" cy="185" r="150" />
              <circle cx="835" cy="210" r="135" /><circle cx="1065" cy="195" r="115" />
            </g>
            {/* Pulsing fungal pods at bottom */}
            <g fill="#4A044E" stroke="#F472B6" strokeWidth="2.5">
              <ellipse cx="260" cy="365" rx="85" ry="52" />
              <ellipse cx="600" cy="360" rx="105" ry="62" />
              <ellipse cx="945" cy="365" rx="88" ry="54" />
            </g>
          </svg>
        );

      case 'cavern_bat_stampede':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_bat_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#070814" />
                <stop offset="55%" stopColor="#1E1B3A" />
                <stop offset="100%" stopColor="#090B1A" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_bat_sky)" />
            {/* Faint sonar arcs */}
            <g fill="none" stroke="#818CF8" strokeWidth="2" opacity="0.35">
              <circle cx="600" cy="200" r="95" /><circle cx="600" cy="200" r="195" /><circle cx="600" cy="200" r="295" />
            </g>
            {/* Vortex stream of blind echo-bat silhouettes */}
            <g fill="#06070F" stroke="#A5B4FC" strokeWidth="1" strokeOpacity="0.45">
              {[
                [210, 140, 1.1], [340, 95, 0.9], [465, 175, 1.3], [595, 125, 1.5],
                [735, 185, 1.2], [875, 115, 1.1], [995, 165, 0.95], [295, 255, 1.0],
                [535, 275, 1.15], [815, 265, 1.05], [665, 235, 0.85], [410, 225, 0.8],
              ].map(([x, y, s], i) => (
                <path
                  key={i}
                  transform={`translate(${x},${y}) scale(${s})`}
                  d="M0,0 L-16,-14 L-34,-4 L-22,10 L-8,4 L0,14 L8,4 L22,10 L34,-4 L16,-14 Z"
                />
              ))}
            </g>
          </svg>
        );

      case 'cavern_final_vault_flood':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_fvf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040817" />
                <stop offset="55%" stopColor="#122B5C" />
                <stop offset="100%" stopColor="#05132B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_fvf_sky)" />
            {/* Cascading waterfalls pouring from fractured cavern dome */}
            <g fill="#38BDF8" opacity="0.58">
              <rect x="215" y="0" width="38" height="315" />
              <rect x="415" y="0" width="26" height="315" />
              <rect x="755" y="0" width="30" height="315" />
              <rect x="945" y="0" width="42" height="315" />
            </g>
            {/* Central quartz spire emerging from rising dark abyssal flood */}
            <polygon points="560,315 600,115 640,315" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="2.5" />
            <path d="M0,295 Q240,265 480,298 T960,290 T1200,295 L1200,400 L0,400 Z" fill="#082F49" />
          </svg>
        );

      case 'cavern_final_echo_stalkers':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_fes_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#050712" />
                <stop offset="55%" stopColor="#161E42" />
                <stop offset="100%" stopColor="#060814" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_fes_sky)" />
            {/* Cavern walls framing elongated abyssal echo-stalkers */}
            <path d="M0,0 L240,0 L165,400 L0,400 Z" fill="#0B1024" />
            <path d="M1200,0 L960,0 L1035,400 L1200,400 Z" fill="#0B1024" />
            {/* Glowing cyan sonar ripples & piercing white stalker eyes */}
            {[
              [235, 195], [465, 225], [735, 215], [955, 190],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="52" fill="none" stroke="#22D3EE" strokeWidth="2" opacity="0.55" />
                <circle cx={cx} cy={cy} r="28" fill="none" stroke="#67E8F9" strokeWidth="2" opacity="0.72" />
                <circle cx={cx - 8} cy={cy} r="4.5" fill="#FFFFFF" />
                <circle cx={cx + 8} cy={cy} r="4.5" fill="#FFFFFF" />
              </g>
            ))}
          </svg>
        );

      case 'volcano_final_ash_dome':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <radialGradient id="v_fad_bg" cx="50%" cy="60%" r="60%">
                <stop offset="0%" stopColor="#7C2D12" />
                <stop offset="55%" stopColor="#1C1917" />
                <stop offset="100%" stopColor="#090707" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_fad_bg)" />
            <path d="M0,0 L1200,0 L1200,260 Q900,140 600,120 Q300,140 0,260 Z" fill="#0C0A09" opacity="0.88" />
            <ellipse cx="600" cy="360" rx="540" ry="155" fill="none" stroke="#F97316" strokeWidth="8" strokeDasharray="24 14" opacity="0.65" />
            <polygon points="560,360 600,150 640,360" fill="#181212" stroke="#FB923C" strokeWidth="2" />
            {[160, 290, 410, 520, 690, 820, 950, 1080].map((x, i) => (
              <circle key={i} cx={x} cy={80 + (i % 4) * 55} r={4 + (i % 3)} fill="#FDBA74" opacity="0.82" />
            ))}
          </svg>
        );

      case 'volcano_final_fire_drakes':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="v_ffd_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1C0604" />
                <stop offset="55%" stopColor="#9A3412" />
                <stop offset="100%" stopColor="#180503" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#v_ffd_bg)" />
            <polygon points="555,375 600,165 645,375" fill="#130909" />
            {[
              { x: 240, y: 120, s: 1.1 },
              { x: 520, y: 85, s: 0.9 },
              { x: 870, y: 125, s: 1.15 },
              { x: 1020, y: 205, s: 0.85 },
            ].map((d, i) => (
              <g key={i} transform={`translate(${d.x},${d.y}) scale(${d.s})`}>
                <path d="M-85,-10 Q-40,-55 0,-12 Q45,-55 90,-8 L30,14 L0,36 L-28,14 Z" fill="#1F0805" stroke="#F97316" strokeWidth="2.5" />
                <path d="M0,34 L-18,125 L14,125 Z" fill="#FDE047" opacity="0.42" />
              </g>
            ))}
          </svg>
        );

      case 'archipelago_final_lightning_ring':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_flr_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#041024" />
                <stop offset="60%" stopColor="#0E3A5D" />
                <stop offset="100%" stopColor="#041529" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_flr_bg)" />
            <ellipse cx="600" cy="310" rx="460" ry="68" fill="none" stroke="#38BDF8" strokeWidth="6" opacity="0.7" />
            <ellipse cx="600" cy="310" rx="220" ry="38" fill="#0B2A42" stroke="#FDE047" strokeWidth="2.5" />
            {[180, 320, 440, 760, 880, 1020].map((x, i) => (
              <polyline key={i} points={`${x},0 ${x - 24},110 ${x + 18},195 ${x - 16},305`} fill="none" stroke="#7DD3FC" strokeWidth="4.5" opacity="0.9" />
            ))}
          </svg>
        );

      case 'archipelago_final_kraken_mutts':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="a_fkm_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#051B2C" />
                <stop offset="55%" stopColor="#0F4C5C" />
                <stop offset="100%" stopColor="#03131F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#a_fkm_bg)" />
            <rect y="265" width="1200" height="135" fill="#052130" />
            <ellipse cx="600" cy="290" rx="185" ry="34" fill="#D97706" opacity="0.35" />
            {[190, 335, 865, 1010].map((x, i) => (
              <path key={i} d={`M${x},400 Q${x + (i < 2 ? 75 : -75)},250 ${x + (i < 2 ? 25 : -25)},115 Q${x + (i < 2 ? 95 : -95)},175 ${x + (i < 2 ? 50 : -50)},400 Z`} fill="#071B26" stroke="#2DD4BF" strokeWidth="2.5" />
            ))}
          </svg>
        );

      case 'bayou_final_blood_mist':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <radialGradient id="b_fbm_bg" cx="50%" cy="62%" r="58%">
                <stop offset="0%" stopColor="#14532D" />
                <stop offset="48%" stopColor="#7F1D1D" />
                <stop offset="100%" stopColor="#2A080A" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_fbm_bg)" />
            <path d="M0,0 L380,0 Q320,210 385,400 L0,400 Z" fill="#991B1B" opacity="0.62" />
            <path d="M1200,0 L820,0 Q880,210 815,400 L1200,400 Z" fill="#991B1B" opacity="0.62" />
            <polygon points="485,335 600,215 715,335" fill="#0B1F14" stroke="#86EFAC" strokeWidth="2" />
            <rect x="520" y="335" width="160" height="65" fill="#081710" />
          </svg>
        );

      case 'bayou_final_swamp_hawks':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="b_fsh_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A1B14" />
                <stop offset="60%" stopColor="#1E3A2A" />
                <stop offset="100%" stopColor="#07120D" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#b_fsh_bg)" />
            <rect y="300" width="1200" height="100" fill="#06140D" />
            {[
              [210, 110, 1.1], [410, 155, 0.9], [600, 95, 1.2], [810, 145, 0.95], [990, 105, 1.1],
            ].map(([x, y, s], i) => (
              <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
                <path d="M-70,0 Q-25,-42 0,-6 Q25,-42 70,0 Q28,-12 0,16 Q-28,-12 -70,0 Z" fill="#060D09" stroke="#A3E635" strokeWidth="2" />
              </g>
            ))}
          </svg>
        );

      case 'cavern_final_crystal_dome':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <radialGradient id="c_fcd_bg" cx="50%" cy="55%" r="58%">
                <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.45" />
                <stop offset="52%" stopColor="#312E81" />
                <stop offset="100%" stopColor="#09071A" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_fcd_bg)" />
            <polygon points="560,380 600,120 640,380" fill="#A5F3FC" opacity="0.82" />
            {[140, 260, 390, 810, 940, 1060].map((x, i) => (
              <polygon key={i} points={`${x},390 ${x + (i < 3 ? 45 : -45)},145 ${x + (i < 3 ? 85 : -85)},390`} fill="#4F46E5" stroke="#C4B5FD" strokeWidth="2" opacity="0.72" />
            ))}
          </svg>
        );

      case 'cavern_final_bat_swarm':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="c_fbs_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#070514" />
                <stop offset="58%" stopColor="#3B0764" />
                <stop offset="100%" stopColor="#07040F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#c_fbs_bg)" />
            <polygon points="565,380 600,175 635,380" fill="#67E8F9" opacity="0.35" />
            {[
              [220, 90], [340, 145], [470, 95], [600, 130], [740, 90], [875, 150], [995, 105], [295, 225], [905, 230],
            ].map(([x, y], i) => (
              <path key={i} d={`M${x - 42},${y} Q${x - 18},${y - 26} ${x},${y - 4} Q${x + 18},${y - 26} ${x + 42},${y} Q${x + 16},${y + 10} ${x},${y + 18} Q${x - 16},${y + 10} ${x - 42},${y} Z`} fill="#090412" stroke="#F43F5E" strokeWidth="1.5" />
            ))}
          </svg>
        );
    }
  };

  return (
    <div className="relative w-full h-full">
      {renderSvg()}
      {showNightVeil && <div className="absolute inset-0 bg-[#050914]/45" />}
    </div>
  );
};
