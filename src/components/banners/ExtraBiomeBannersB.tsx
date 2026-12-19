import React from 'react';

export const EXTRA_BIOME_KEYS_B = [
  // Alpine (12)
  'theme_alpine',
  'alpine_cliffside',
  'alpine_ridge',
  'alpine_tarn',
  'alpine_rockslide',
  'alpine_avalanche',
  'alpine_whiteout',
  'alpine_dam_burst',
  'alpine_lightning',
  'alpine_hail_squall',
  'alpine_final_gale',
  'alpine_final_condors',
  'alpine_final_ice_wall',
  'alpine_final_yetis',
  // Biodome (14)
  'theme_biodome',
  'biodome_kelp',
  'biodome_walkway',
  'biodome_trench',
  'biodome_breach',
  'biodome_sterilization',
  'biodome_arc',
  'biodome_tentacle_ambush',
  'biodome_depressurization',
  'biodome_turret_sweep',
  'biodome_final_fracture',
  'biodome_final_drones',
  'biodome_final_kraken_siege',
  'biodome_final_thermal_boil',
  // Moor (14)
  'theme_moor',
  'moor_deadwood',
  'moor_barrows',
  'moor_tarn',
  'moor_brambles',
  'moor_ember_fire',
  'moor_fog',
  'moor_tarn_surge',
  'moor_bell_stampede',
  'moor_crypt_collapse',
  'moor_final_shadow_hounds',
  'moor_final_ravens',
  'moor_final_wraith_mist',
  'moor_final_bramble_ring',
  // Savanna (14)
  'theme_savanna',
  'savanna_acacia',
  'savanna_plains',
  'savanna_watering_hole',
  'savanna_brushfire',
  'savanna_bee_swarm',
  'savanna_drought',
  'savanna_flash_flood',
  'savanna_stampede',
  'savanna_haboob',
  'savanna_final_wildfire',
  'savanna_final_lions',
  'savanna_final_vulture_swarm',
  'savanna_final_hyena_pack',
] as const;

export type ExtraBiomeBannerKeyB = (typeof EXTRA_BIOME_KEYS_B)[number];

interface BannerSceneProps {
  kind: ExtraBiomeBannerKeyB;
  isNight: boolean;
}

const NIGHT_LOCATION_KEYS_B = new Set<string>([
  'theme_alpine',
  'alpine_cliffside',
  'alpine_ridge',
  'alpine_tarn',
  'theme_biodome',
  'biodome_kelp',
  'biodome_walkway',
  'biodome_trench',
  'theme_moor',
  'moor_deadwood',
  'moor_barrows',
  'moor_tarn',
  'theme_savanna',
  'savanna_acacia',
  'savanna_plains',
  'savanna_watering_hole',
]);

export const ExtraBiomeBannerVisualB: React.FC<BannerSceneProps> = ({ kind, isNight }) => {
  const showNightVeil = isNight && NIGHT_LOCATION_KEYS_B.has(kind);

  const renderSvg = () => {
    switch (kind) {
      /* ===================== ALPINE (12) ===================== */
      case 'theme_alpine':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isNight ? '#060E1F' : '#102A4C'} />
                <stop offset="55%" stopColor="#2B5B8C" />
                <stop offset="100%" stopColor="#162A42" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_corn_sky)" />
            {/* Sea of clouds below */}
            <g fill="#E0F2FE" opacity="0.22">
              <ellipse cx="220" cy="315" rx="220" ry="42" /><ellipse cx="620" cy="325" rx="260" ry="48" />
              <ellipse cx="1020" cy="310" rx="220" ry="40" />
            </g>
            {/* Jagged flanking alpine peaks */}
            <path d="M0,335 L155,145 L320,255 L465,165 L735,165 L880,255 L1045,135 L1200,265 L1200,400 L0,400 Z" fill="#1B2E48" />
            {/* Central Summit Altar stone plateau & metallic beacon */}
            <polygon points="445,355 510,235 690,235 755,355" fill="#0F1B2D" stroke="#93C5FD" strokeWidth="1.8" strokeOpacity="0.5" />
            <polygon points="565,235 600,130 635,235" fill="#E2E8F0" opacity="0.88" />
            <circle cx="600" cy="128" r="14" fill="#FDE047" opacity="0.88" />
          </svg>
        );

      case 'alpine_cliffside':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_clf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#142C47" />
                <stop offset="55%" stopColor="#3B6E99" />
                <stop offset="100%" stopColor="#1D354F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_clf_sky)" />
            {/* Sheer diagonal granite cliff wall dropping into misty valley */}
            <path d="M0,80 L360,155 L580,255 L740,400 L0,400 Z" fill="#1E293B" />
            <path d="M0,125 L315,195 L515,305 L625,400 L0,400 Z" fill="#0F172A" />
            {/* Windswept alpine pines clinging to ledge */}
            {[115, 225, 340, 445].map((x, i) => {
              const y = 105 + i * 48;
              return (
                <g key={i} fill="#071917">
                  <polygon points={`${x},${y - 68} ${x - 28},${y + 12} ${x + 28},${y + 12}`} />
                  <polygon points={`${x},${y - 92} ${x - 20},${y - 25} ${x + 20},${y - 25}`} />
                </g>
              );
            })}
            {/* Distant valley peaks */}
            <path d="M640,360 L835,215 L995,295 L1145,195 L1200,245 L1200,400 L640,400 Z" fill="#2A4463" opacity="0.7" />
          </svg>
        );

      case 'alpine_ridge':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_rdg_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A1B36" />
                <stop offset="55%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#1E3A5F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_rdg_sky)" />
            {/* Razor-back granite mountain spine */}
            <path d="M0,330 L280,195 L520,235 L765,135 L985,205 L1200,155 L1200,400 L0,400 Z" fill="#17253B" />
            <path d="M280,195 L325,218 L245,235 Z M765,135 L825,168 L715,175 Z" fill="#F8FAFC" opacity="0.78" />
            {/* Whipping horizontal spindrift snow plumes */}
            <g stroke="#E0F2FE" strokeLinecap="round" fill="none" opacity="0.62">
              <path d="M280,195 Q420,175 565,188" strokeWidth="5" />
              <path d="M765,135 Q925,115 1120,132" strokeWidth="7" />
              <path d="M520,235 Q675,218 825,228" strokeWidth="4" />
            </g>
          </svg>
        );

      case 'alpine_tarn':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_trn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0E253D" />
                <stop offset="55%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#0E4A6B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_trn_sky)" />
            {/* Cirque mountain bowl */}
            <path d="M0,260 L195,110 L385,215 L600,85 L815,215 L1005,110 L1200,260 L1200,400 L0,400 Z" fill="#1E334D" />
            <polygon points="555,138 600,85 645,138 618,148 600,128 580,145" fill="#F8FAFC" opacity="0.85" />
            {/* Mirror glacial tarn & pale floating ice floes */}
            <ellipse cx="600" cy="330" rx="510" ry="72" fill="#0284C7" opacity="0.86" />
            <ellipse cx="425" cy="325" rx="68" ry="12" fill="#E0F2FE" opacity="0.8" />
            <ellipse cx="755" cy="342" rx="82" ry="14" fill="#F0F9FF" opacity="0.75" />
          </svg>
        );

      case 'alpine_rockslide':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_rks_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B2230" />
                <stop offset="55%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1E293B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_rks_sky)" />
            <path d="M0,65 L520,205 L1080,400 L0,400 Z" fill="#1E293B" />
            {/* Tumbling angular granite boulders */}
            <g fill="#334155" stroke="#94A3B8" strokeWidth="2">
              <polygon points="340,120 415,105 435,175 360,190" />
              <polygon points="535,165 625,155 645,235 550,245" />
              <polygon points="735,215 815,195 845,275 760,295" />
              <polygon points="895,265 985,255 1005,335 915,345" />
            </g>
            {/* Dust clouds trailing boulders */}
            <g fill="#CBD5E1" opacity="0.34">
              <circle cx="490" cy="245" r="78" /><circle cx="710" cy="305" r="95" /><circle cx="945" cy="345" r="90" />
            </g>
          </svg>
        );

      case 'alpine_avalanche':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_avl_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="55%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1E293B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_avl_sky)" />
            {/* Massive billowing white-blue wall of cascading snow */}
            <g fill="#E2E8F0" opacity="0.92">
              <circle cx="140" cy="145" r="145" /><circle cx="325" cy="185" r="155" />
              <circle cx="520" cy="235" r="150" /><circle cx="715" cy="295" r="135" />
              <circle cx="865" cy="345" r="105" />
            </g>
            <g fill="#93C5FD" opacity="0.45">
              <circle cx="240" cy="215" r="95" /><circle cx="445" cy="265" r="105" /><circle cx="655" cy="325" r="90" />
            </g>
            {/* Overwhelmed pine silhouettes on right */}
            <polygon points="995,245 965,365 1025,365" fill="#0F172A" />
            <polygon points="1085,225 1050,365 1120,365" fill="#0F172A" />
          </svg>
        );

      case 'alpine_whiteout':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_who_sky" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#64748B" />
                <stop offset="50%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_who_sky)" />
            {/* Barely visible crags */}
            <path d="M0,335 L295,185 L545,275 L845,165 L1200,295 L1200,400 L0,400 Z" fill="#334155" opacity="0.38" />
            {/* Blinding diagonal gale snow streaks */}
            <g stroke="#FFFFFF" strokeLinecap="round" opacity="0.72">
              {Array.from({ length: 18 }).map((_, i) => (
                <line key={i} x1={i * 75 - 80} y1="15" x2={i * 75 + 210} y2="395" strokeWidth={i % 3 === 0 ? 5 : 2.5} />
              ))}
            </g>
          </svg>
        );

      case 'alpine_dam_burst':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_dam_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B192C" />
                <stop offset="55%" stopColor="#1E4E79" />
                <stop offset="100%" stopColor="#082F49" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_dam_sky)" />
            {/* Shattered ice-boulder dam walls */}
            <polygon points="0,125 415,155 375,400 0,400" fill="#1E293B" />
            <polygon points="1200,125 785,155 825,400 1200,400" fill="#1E293B" />
            {/* Roaring foaming blue-white glacial flood bursting through center */}
            <path d="M405,155 Q600,125 795,155 L960,400 L240,400 Z" fill="#38BDF8" opacity="0.88" />
            <path d="M465,175 Q600,155 735,175 L845,400 L355,400 Z" fill="#E0F2FE" opacity="0.58" />
          </svg>
        );

      case 'alpine_lightning':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_ltn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#090D1E" />
                <stop offset="55%" stopColor="#1E2952" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_ltn_sky)" />
            <path d="M0,335 L255,185 L495,265 L755,165 L995,245 L1200,195 L1200,400 L0,400 Z" fill="#0F172A" />
            {/* Multiple forking electric-gold & cyan ridge strikes */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="295,0 260,82 290,94 255,185" stroke="#FDE047" strokeWidth="7" opacity="0.78" />
              <polyline points="295,0 260,82 290,94 255,185" stroke="#FFFFFF" strokeWidth="2.5" />
              <polyline points="785,0 735,78 775,92 755,165" stroke="#38BDF8" strokeWidth="8" opacity="0.8" />
              <polyline points="785,0 735,78 775,92 755,165" stroke="#FFFFFF" strokeWidth="3" />
            </g>
          </svg>
        );

      case 'alpine_hail_squall':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_hal_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#131126" />
                <stop offset="55%" stopColor="#3B355C" />
                <stop offset="100%" stopColor="#16182B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_hal_sky)" />
            <path d="M0,320 L360,255 L740,295 L1200,245 L1200,400 L0,400 Z" fill="#0F172A" />
            {/* Gleaming razor crystalline ice-pellets slashing down */}
            <g fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.4">
              {Array.from({ length: 20 }).map((_, i) => {
                const x = (i * 63 + 45) % 1160;
                const y = (i * 47 + 35) % 275;
                return <polygon key={i} points={`${x},${y} ${x + 12},${y + 20} ${x - 6},${y + 34} ${x - 14},${y + 14}`} />;
              })}
            </g>
          </svg>
        );

      case 'alpine_final_gale':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_fgl_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#071121" />
                <stop offset="55%" stopColor="#1E3A5F" />
                <stop offset="100%" stopColor="#0C1726" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_fgl_sky)" />
            {/* Swirling hurricane cyclone bands around summit altar */}
            <g fill="none" stroke="#BAE6FD" strokeLinecap="round" opacity="0.58">
              <path d="M40,120 Q420,45 600,155 T1160,115" strokeWidth="6" />
              <path d="M80,210 Q460,135 640,245 T1140,195" strokeWidth="8" />
              <path d="M20,295 Q380,225 600,315 T1180,275" strokeWidth="5" />
            </g>
            <polygon points="515,355 555,225 645,225 685,355" fill="#0F172A" stroke="#7DD3FC" strokeWidth="2" />
            <polygon points="575,225 600,145 625,225" fill="#FDE047" opacity="0.88" />
          </svg>
        );

      case 'alpine_final_condors':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_fcn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0C1426" />
                <stop offset="55%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_fcn_sky)" />
            <path d="M0,335 L295,215 L600,295 L915,205 L1200,315 L1200,400 L0,400 Z" fill="#0F172A" />
            {/* Giant wide-winged condor mutts diving with glowing golden eyes */}
            {[
              [285, 135, 1.05], [605, 115, 1.4], [925, 145, 1.1],
            ].map(([x, y, s], i) => (
              <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
                <path d="M-115,-18 Q-55,-45 -12,0 L0,22 L12,0 Q55,-45 115,-18 Q65,12 18,16 L0,38 L-18,16 Q-65,12 -115,-18 Z" fill="#090D16" stroke="#94A3B8" strokeWidth="1.5" />
                <circle cx="-5" cy="8" r="3" fill="#FACC15" /><circle cx="5" cy="8" r="3" fill="#FACC15" />
              </g>
            ))}
          </svg>
        );

      /* ===================== BIODOME (12) ===================== */
      case 'theme_biodome':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#030C17" />
                <stop offset="55%" stopColor="#09344A" />
                <stop offset="100%" stopColor="#041926" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_corn_sky)" />
            {/* Geodesic glass dome ribs */}
            <path d="M90,400 A510,335 0 0 1 1110,400" fill="none" stroke="#67E8F9" strokeWidth="4" strokeOpacity="0.55" />
            <path d="M240,400 A360,255 0 0 1 960,400" fill="none" stroke="#22D3EE" strokeWidth="2" strokeOpacity="0.45" />
            <line x1="600" y1="65" x2="600" y2="400" stroke="#67E8F9" strokeOpacity="0.28" strokeWidth="2" />
            {/* Central Reinforced Titanium Airlock Hatch */}
            <circle cx="600" cy="255" r="88" fill="#0B1E2B" stroke="#38BDF8" strokeWidth="6" />
            <circle cx="600" cy="255" r="56" fill="#06131C" stroke="#34D399" strokeWidth="3" strokeDasharray="18 10" />
            <circle cx="600" cy="255" r="18" fill="#34D399" opacity="0.82" />
            <path d="M0,335 L1200,335 L1200,400 L0,400 Z" fill="#071620" />
          </svg>
        );

      case 'biodome_kelp':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_klp_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#041C24" />
                <stop offset="55%" stopColor="#0C4A52" />
                <stop offset="100%" stopColor="#042224" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_klp_sky)" />
            {/* Towering swaying giant emerald kelp fronds behind curved aquarium glass */}
            <g stroke="#10B981" fill="none" strokeLinecap="round" opacity="0.72">
              {[135, 295, 485, 715, 895, 1055].map((x, i) => (
                <path key={i} d={`M${x},400 Q${x - 35},295 ${x + 25},195 T${x - 15},25`} strokeWidth="14" />
              ))}
            </g>
            {/* Glass gallery mullions */}
            <g stroke="#67E8F9" strokeWidth="3" opacity="0.35">
              <line x1="300" y1="0" x2="300" y2="400" /><line x1="600" y1="0" x2="600" y2="400" /><line x1="900" y1="0" x2="900" y2="400" />
            </g>
            {/* Drifting oxygen bubbles */}
            <g fill="none" stroke="#A5F3FC" strokeWidth="2" opacity="0.65">
              <circle cx="220" cy="155" r="8" /><circle cx="545" cy="115" r="10" /><circle cx="815" cy="175" r="7" />
            </g>
          </svg>
        );

      case 'biodome_walkway':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_wlk_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#041224" />
                <stop offset="55%" stopColor="#0C3B5E" />
                <stop offset="100%" stopColor="#051726" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_wlk_sky)" />
            {/* Perspective arched glass submarine tunnel */}
            <path d="M180,400 A420,335 0 0 1 1020,400" fill="none" stroke="#38BDF8" strokeWidth="6" opacity="0.62" />
            <path d="M345,400 A255,205 0 0 1 855,400" fill="none" stroke="#38BDF8" strokeWidth="4" opacity="0.48" />
            <path d="M465,400 A135,108 0 0 1 735,400" fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0.38" />
            {/* Floor walkway & amber warning light strips */}
            <polygon points="300,400 495,285 705,285 900,400" fill="#0B1926" />
            <line x1="355" y1="400" x2="515" y2="285" stroke="#F59E0B" strokeWidth="4" strokeDasharray="16 12" />
            <line x1="845" y1="400" x2="685" y2="285" stroke="#F59E0B" strokeWidth="4" strokeDasharray="16 12" />
            {/* Spiderweb pressure crack in upper glass */}
            <g stroke="#E0F2FE" strokeWidth="2" opacity="0.82">
              <polyline points="745,125 695,155 715,205" fill="none" />
              <polyline points="695,155 645,135" fill="none" />
              <polyline points="695,155 765,175" fill="none" />
            </g>
          </svg>
        );

      case 'biodome_trench':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_trn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040C12" />
                <stop offset="55%" stopColor="#0B2A36" />
                <stop offset="100%" stopColor="#05181F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_trn_sky)" />
            {/* Metallic bulkhead walls & industrial pipes */}
            <rect x="0" y="0" width="245" height="400" fill="#0A1822" />
            <rect x="955" y="0" width="245" height="400" fill="#0A1822" />
            <rect x="245" y="65" width="710" height="22" fill="#163242" />
            <rect x="245" y="135" width="710" height="16" fill="#163242" />
            {/* Flooded glowing cyan-teal bilge water */}
            <rect x="245" y="255" width="710" height="145" fill="#0E7490" opacity="0.72" />
            {/* Pulsing teal beacons */}
            <circle cx="235" cy="195" r="9" fill="#34D399" /><circle cx="965" cy="195" r="9" fill="#34D399" />
          </svg>
        );

      case 'biodome_breach':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_brc_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1A050C" />
                <stop offset="55%" stopColor="#0C3554" />
                <stop offset="100%" stopColor="#062238" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_brc_sky)" />
            {/* Flashing red alarm halo */}
            <circle cx="240" cy="80" r="145" fill="#EF4444" opacity="0.28" />
            <circle cx="960" cy="80" r="145" fill="#EF4444" opacity="0.28" />
            {/* Shattered dome panel blasting pressurized ocean torrent */}
            <polygon points="485,0 715,0 855,400 345,400" fill="#38BDF8" opacity="0.82" />
            <polygon points="535,0 665,0 735,400 465,400" fill="#E0F2FE" opacity="0.58" />
            <path d="M0,315 Q300,275 600,320 T1200,305 L1200,400 L0,400 Z" fill="#0369A1" />
          </svg>
        );

      case 'biodome_sterilization':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_str_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1F0B05" />
                <stop offset="55%" stopColor="#7C2D12" />
                <stop offset="100%" stopColor="#1C0B06" />
              </linearGradient>
              <linearGradient id="bd_str_jet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#F97316" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#EA580C" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_str_sky)" />
            {/* Overhead sterilizer nozzle banks */}
            <rect x="0" y="0" width="1200" height="48" fill="#1C1917" />
            {[220, 600, 980].map((x, i) => (
              <g key={i}>
                <rect x={x - 36} y="38" width="72" height="24" fill="#44403C" />
                <polygon points={`${x - 24},62 ${x + 24},62 ${x + 125},400 ${x - 125},400`} fill="url(#bd_str_jet)" />
              </g>
            ))}
          </svg>
        );

      case 'biodome_arc':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_arc_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040B1A" />
                <stop offset="55%" stopColor="#0E3454" />
                <stop offset="100%" stopColor="#051324" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_arc_sky)" />
            <rect x="0" y="305" width="1200" height="95" fill="#072236" />
            {/* Exploding bulkhead conduits arcing jagged plasma bolts */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="85,120 265,165 240,195 455,245 430,275 595,315" stroke="#22D3EE" strokeWidth="9" opacity="0.78" />
              <polyline points="85,120 265,165 240,195 455,245 430,275 595,315" stroke="#FFFFFF" strokeWidth="3" />
              <polyline points="1115,115 935,175 960,205 745,255 765,285 605,315" stroke="#38BDF8" strokeWidth="9" opacity="0.78" />
              <polyline points="1115,115 935,175 960,205 745,255 765,285 605,315" stroke="#FEF08A" strokeWidth="3" />
            </g>
          </svg>
        );

      case 'biodome_tentacle_ambush':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_tnt_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040E1A" />
                <stop offset="55%" stopColor="#0B3B4C" />
                <stop offset="100%" stopColor="#041921" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_tnt_sky)" />
            {/* Colossal abyssal kraken tentacles smashing upward through grating */}
            <g stroke="#081C26" strokeLinecap="round" fill="none">
              <path d="M260,400 Q180,240 315,125 Q375,85 335,165" strokeWidth="34" />
              <path d="M585,400 Q655,225 535,95 Q475,55 525,145" strokeWidth="42" />
              <path d="M915,400 Q995,245 865,135 Q815,95 855,175" strokeWidth="34" />
            </g>
            {/* Glowing cyan bioluminescent suckers */}
            <g fill="#22D3EE">
              {[[255, 225], [275, 185], [585, 215], [565, 165], [915, 235], [895, 185]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="6.5" />
              ))}
            </g>
          </svg>
        );

      case 'biodome_depressurization':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_dep_sky" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#061321" />
                <stop offset="70%" stopColor="#0E3B59" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_dep_sky)" />
            {/* Torn emergency bulkhead pulling vacuum windstreams rightwards */}
            <rect x="1035" y="65" width="165" height="270" fill="#E0F2FE" opacity="0.82" />
            <g stroke="#BAE6FD" strokeLinecap="round" fill="none" opacity="0.72">
              <path d="M40,95 Q520,115 1035,145" strokeWidth="5" />
              <path d="M20,195 Q520,195 1035,195" strokeWidth="8" />
              <path d="M60,305 Q540,285 1035,255" strokeWidth="5" />
            </g>
            {/* Flying crates/debris */}
            <g fill="#1E293B" stroke="#F59E0B" strokeWidth="2">
              <rect x="445" y="155" width="38" height="30" transform="rotate(24 464 170)" />
              <rect x="745" y="215" width="32" height="26" transform="rotate(-18 761 228)" />
            </g>
          </svg>
        );

      case 'biodome_turret_sweep':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_tur_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A0B12" />
                <stop offset="55%" stopColor="#1E1826" />
                <stop offset="100%" stopColor="#0B0E17" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_tur_sky)" />
            {/* Ceiling auto-turrets & intersecting crimson targeting lasers */}
            <g fill="#1F2937" stroke="#64748B" strokeWidth="2">
              <rect x="230" y="0" width="64" height="58" rx="6" />
              <rect x="906" y="0" width="64" height="58" rx="6" />
            </g>
            <g stroke="#EF4444" strokeLinecap="round">
              <line x1="262" y1="58" x2="885" y2="395" strokeWidth="4" opacity="0.88" />
              <line x1="262" y1="58" x2="545" y2="395" strokeWidth="2.5" opacity="0.65" />
              <line x1="938" y1="58" x2="315" y2="395" strokeWidth="4" opacity="0.88" />
              <line x1="938" y1="58" x2="665" y2="395" strokeWidth="2.5" opacity="0.65" />
            </g>
            <circle cx="262" cy="58" r="8" fill="#FCA5A5" /><circle cx="938" cy="58" r="8" fill="#FCA5A5" />
          </svg>
        );

      case 'biodome_final_fracture':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_ffr_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1A060B" />
                <stop offset="55%" stopColor="#0A3A59" />
                <stop offset="100%" stopColor="#041E33" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_ffr_sky)" />
            {/* Spiderweb fracturing glass dome with cascading ocean torrents */}
            <path d="M80,400 A520,340 0 0 1 1120,400" fill="none" stroke="#FCA5A5" strokeWidth="4" />
            <g stroke="#E0F2FE" strokeWidth="3" opacity="0.85">
              <polyline points="600,60 545,145 435,195 365,285" fill="none" />
              <polyline points="600,60 665,135 795,185 845,275" fill="none" />
              <polyline points="545,145 645,205 585,295" fill="none" />
            </g>
            <g fill="#38BDF8" opacity="0.52">
              <rect x="355" y="195" width="38" height="205" /><rect x="575" y="145" width="52" height="255" /><rect x="815" y="185" width="40" height="215" />
            </g>
          </svg>
        );

      case 'biodome_final_drones':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_fdr_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#060A14" />
                <stop offset="55%" stopColor="#14243B" />
                <stop offset="100%" stopColor="#060D1A" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_fdr_sky)" />
            {/* Closing armored blast doors */}
            <rect x="0" y="0" width="215" height="400" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
            <rect x="985" y="0" width="215" height="400" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
            {/* Swarm of sleek angular hunter-drones sweeping red optical scanners */}
            {[
              [410, 155], [600, 115], [790, 160],
            ].map(([x, y], i) => (
              <g key={i}>
                <polygon points={`${x},${y} ${x - 65},395 ${x + 65},395`} fill="#EF4444" opacity="0.22" />
                <polygon points={`${x - 42},${y} ${x},${y - 18} ${x + 42},${y} ${x},${y + 16}`} fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
                <circle cx={x} cy={y} r="6" fill="#EF4444" />
              </g>
            ))}
          </svg>
        );

      /* ===================== MOOR (12) ===================== */
      case 'theme_moor':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isNight ? '#0A0614' : '#1E1433'} />
                <stop offset="55%" stopColor="#3B2559" />
                <stop offset="100%" stopColor="#140D21" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_corn_sky)" />
            {/* Pale harvest moon */}
            <circle cx="885" cy="105" r="52" fill="#FDE68A" opacity="0.48" />
            <path d="M0,305 Q300,255 600,285 T1200,275 L1200,400 L0,400 Z" fill="#181026" />
            {/* Gothic Iron Mausoleum & spiked wrought-iron fence */}
            <g fill="#0E0917" stroke="#C084FC" strokeWidth="1.5" strokeOpacity="0.45">
              <polygon points="510,215 600,125 690,215" />
              <rect x="528" y="215" width="144" height="125" />
              <path d="M578,340 L578,265 A22,22 0 0 1 622,265 L622,340 Z" fill="#FDBA74" opacity="0.45" />
            </g>
            <g stroke="#0A0612" strokeWidth="4">
              {Array.from({ length: 16 }).map((_, i) => (
                <line key={i} x1={i * 80 + 20} y1="295" x2={i * 80 + 20} y2="395" />
              ))}
            </g>
          </svg>
        );

      case 'moor_deadwood':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_dw_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#170E24" />
                <stop offset="55%" stopColor="#4A2B3F" />
                <stop offset="100%" stopColor="#1A0F1D" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_dw_sky)" />
            {/* Gnarled twisted leafless orchard trees */}
            <g stroke="#0D0812" fill="none" strokeLinecap="round">
              {[220, 585, 955].map((x, i) => (
                <g key={i}>
                  <path d={`M${x},365 Q${x - 18},245 ${x + 8},165`} strokeWidth="22" />
                  <path d={`M${x + 4},185 Q${x - 85},125 ${x - 115},65`} strokeWidth="10" />
                  <path d={`M${x + 8},175 Q${x + 85},115 ${x + 125},55`} strokeWidth="10" />
                  <path d={`M${x - 35},145 L${x - 65},95 M${x + 55},135 L${x + 95},105`} strokeWidth="6" />
                </g>
              ))}
            </g>
            <path d="M0,335 Q300,315 600,335 T1200,325 L1200,400 L0,400 Z" fill="#120B17" />
          </svg>
        );

      case 'moor_barrows':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_bar_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#130E24" />
                <stop offset="55%" stopColor="#372B59" />
                <stop offset="100%" stopColor="#161126" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_bar_sky)" />
            {/* Rolling barrow mounds */}
            <path d="M0,315 Q240,215 480,295 T960,265 T1200,305 L1200,400 L0,400 Z" fill="#1F1833" />
            {/* Ancient standing megalith trilithons */}
            <g fill="#0E0B1A" stroke="#A78BFA" strokeWidth="1.2" strokeOpacity="0.35">
              <rect x="255" y="195" width="26" height="95" /><rect x="315" y="195" width="26" height="95" /><rect x="245" y="182" width="106" height="18" />
              <rect x="755" y="175" width="28" height="105" /><rect x="820" y="182" width="28" height="98" /><rect x="742" y="162" width="118" height="18" />
            </g>
            <path d="M0,340 Q320,305 640,335 T1200,325 L1200,400 L0,400 Z" fill="#120E1F" />
          </svg>
        );

      case 'moor_tarn':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_trn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B0B1A" />
                <stop offset="55%" stopColor="#25284A" />
                <stop offset="100%" stopColor="#0E1021" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_trn_sky)" />
            <circle cx="600" cy="105" r="42" fill="#E2E8F0" opacity="0.62" />
            {/* Still black peat pond reflecting pale silver moon */}
            <rect x="0" y="245" width="1200" height="155" fill="#0B0D1C" />
            <ellipse cx="600" cy="315" rx="345" ry="48" fill="#1E293B" />
            <ellipse cx="600" cy="315" rx="68" ry="12" fill="#E2E8F0" opacity="0.32" />
            {/* Drifting white mist ribbons */}
            <ellipse cx="320" cy="255" rx="220" ry="18" fill="#CBD5E1" opacity="0.18" />
            <ellipse cx="890" cy="265" rx="240" ry="20" fill="#CBD5E1" opacity="0.16" />
          </svg>
        );

      case 'moor_brambles':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_brm_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14071A" />
                <stop offset="55%" stopColor="#4A154B" />
                <stop offset="100%" stopColor="#18081C" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_brm_sky)" />
            {/* Writhing giant spiked black-violet thorn vines */}
            <g stroke="#0C0510" fill="none" strokeLinecap="round">
              <path d="M0,360 Q215,165 445,255 T895,135 T1200,225" strokeWidth="22" />
              <path d="M0,245 Q285,355 565,175 T1045,275 T1200,155" strokeWidth="18" />
              <path d="M120,400 Q340,215 620,295 T1095,175" strokeWidth="15" />
            </g>
            {/* Glowing crimson-violet thorns */}
            <g fill="#E879F9" opacity="0.82">
              {[[215, 200], [445, 245], [685, 195], [895, 130], [340, 275], [765, 245]].map(([x, y], i) => (
                <polygon key={i} points={`${x},${y - 18} ${x + 9},${y + 6} ${x - 9},${y + 6}`} />
              ))}
            </g>
          </svg>
        );

      case 'moor_ember_fire':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_emf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1C0918" />
                <stop offset="55%" stopColor="#7C2D12" />
                <stop offset="100%" stopColor="#260C0E" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_emf_sky)" />
            {/* Ghostly orange & violet cursed wildfire flames */}
            <path d="M0,400 Q120,165 245,295 Q365,95 495,275 Q615,115 745,285 Q875,135 1015,285 Q1115,175 1200,295 L1200,400 Z" fill="#EA580C" opacity="0.82" />
            <path d="M0,400 Q160,215 315,325 Q465,175 615,315 Q775,185 935,325 Q1075,235 1200,335 L1200,400 Z" fill="#C084FC" opacity="0.45" />
          </svg>
        );

      case 'moor_fog':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_fog_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B182E" />
                <stop offset="55%" stopColor="#4C466B" />
                <stop offset="100%" stopColor="#25213B" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_fog_sky)" />
            {/* Shrouded megalith silhouettes */}
            <rect x="345" y="165" width="32" height="165" fill="#181429" opacity="0.55" />
            <rect x="815" y="155" width="36" height="175" fill="#181429" opacity="0.55" />
            {/* Dense billowing lavender-white barrow fog banks */}
            <g fill="#E9D5FF" opacity="0.34">
              <circle cx="195" cy="275" r="145" /><circle cx="485" cy="255" r="165" />
              <circle cx="795" cy="275" r="155" /><circle cx="1055" cy="255" r="145" />
            </g>
          </svg>
        );

      case 'moor_tarn_surge':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_tsg_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#070B19" />
                <stop offset="55%" stopColor="#1E3A5F" />
                <stop offset="100%" stopColor="#071326" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_tsg_sky)" />
            {/* Dark obsidian-blue freezing surge waves with hoarfrost crests */}
            <path d="M0,255 Q200,175 400,245 T800,225 T1200,245 L1200,400 L0,400 Z" fill="#0B1F3A" />
            <path d="M0,255 Q200,175 400,245 T800,225 T1200,245" stroke="#BAE6FD" strokeWidth="8" fill="none" opacity="0.82" />
            <path d="M0,335 Q240,285 480,330 T960,315 T1200,330 L1200,400 L0,400 Z" fill="#061224" />
          </svg>
        );

      case 'moor_bell_stampede':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_bel_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#120A21" />
                <stop offset="55%" stopColor="#3B1F5E" />
                <stop offset="100%" stopColor="#130B21" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_bel_sky)" />
            {/* Haunting concentric phantom bell sound waves */}
            <g fill="none" stroke="#E9D5FF">
              <circle cx="600" cy="145" r="75" strokeWidth="4" opacity="0.82" />
              <circle cx="600" cy="145" r="155" strokeWidth="3" opacity="0.58" />
              <circle cx="600" cy="145" r="245" strokeWidth="2.5" opacity="0.38" />
              <circle cx="600" cy="145" r="345" strokeWidth="2" opacity="0.22" />
            </g>
            {/* Cracked stone belfry arch */}
            <path d="M535,345 L535,125 L600,65 L665,125 L665,345 Z" fill="#0F091A" stroke="#C084FC" strokeWidth="2" />
            <path d="M575,165 Q600,115 625,165 L632,195 L568,195 Z" fill="#FDE68A" opacity="0.82" />
          </svg>
        );

      case 'moor_crypt_collapse':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_cry_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#110C1C" />
                <stop offset="55%" stopColor="#2D2345" />
                <stop offset="100%" stopColor="#0C0814" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_cry_sky)" />
            {/* Yawning subterranean sinkhole glowing with pale tomb-mist */}
            <polygon points="0,245 365,265 495,400 0,400" fill="#171226" />
            <polygon points="1200,245 835,265 705,400 1200,400" fill="#171226" />
            <ellipse cx="600" cy="365" rx="185" ry="52" fill="#A78BFA" opacity="0.32" />
            {/* Tilting gravestones & slabs falling inward */}
            <g fill="#0D0917" stroke="#94A3B8" strokeWidth="1.5">
              <rect x="335" y="195" width="34" height="75" rx="12" transform="rotate(26 352 232)" />
              <rect x="825" y="195" width="34" height="75" rx="12" transform="rotate(-24 842 232)" />
            </g>
          </svg>
        );

      case 'moor_final_shadow_hounds':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_fsh_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A0612" />
                <stop offset="55%" stopColor="#2B1945" />
                <stop offset="100%" stopColor="#0C0714" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_fsh_sky)" />
            {/* Encircled mausoleum & glowing violet shadow-hound eyes */}
            <polygon points="535,235 600,155 665,235" fill="#140D24" />
            <rect x="548" y="235" width="104" height="105" fill="#140D24" />
            <g fill="#C084FC" opacity="0.24">
              <circle cx="245" cy="315" r="105" /><circle cx="955" cy="315" r="105" />
            </g>
            <g fill="#FDE047">
              {[[215, 295], [235, 295], [375, 315], [395, 315], [795, 315], [815, 315], [955, 295], [975, 295]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="5" />
              ))}
            </g>
          </svg>
        );

      case 'moor_final_ravens':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="m_frv_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#090612" />
                <stop offset="55%" stopColor="#2E1E47" />
                <stop offset="100%" stopColor="#0E0A17" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#m_frv_sky)" />
            {/* Giant pale full moon eclipsed by dire-raven swarm */}
            <circle cx="600" cy="185" r="115" fill="#FEF3C7" opacity="0.65" />
            <g fill="#0A070F">
              {[
                [385, 135, 1.15], [565, 155, 1.45], [755, 125, 1.2], [465, 225, 1.0], [695, 215, 1.1], [245, 195, 0.9], [935, 195, 0.95],
              ].map(([x, y, s], i) => (
                <path key={i} transform={`translate(${x},${y}) scale(${s})`} d="M-48,-12 Q-20,-32 0,-4 Q20,-32 48,-12 Q22,6 6,8 L0,22 L-6,8 Q-22,6 -48,-12 Z" />
              ))}
            </g>
          </svg>
        );

      /* ===================== SAVANNA (12) ===================== */
      case 'theme_savanna':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_corn_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isNight ? '#170B06' : '#451A03'} />
                <stop offset="55%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#291206" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_corn_sky)" />
            {/* Blazing savanna sun */}
            <circle cx="600" cy="185" r="95" fill="#FDE047" opacity="0.58" />
            {/* Monumental flat-topped red Sunstone Mesa */}
            <polygon points="345,325 445,175 755,175 855,325" fill="#7C2D12" stroke="#F59E0B" strokeWidth="2" strokeOpacity="0.6" />
            <polygon points="445,175 755,175 725,215 475,215" fill="#B45309" opacity="0.7" />
            {/* Bronze supply monoliths atop mesa */}
            <g fill="#FBBF24">
              <rect x="535" y="138" width="14" height="37" /><rect x="593" y="122" width="16" height="53" /><rect x="652" y="140" width="14" height="35" />
            </g>
            <path d="M0,315 L1200,315 L1200,400 L0,400 Z" fill="#1F0E06" />
          </svg>
        );

      case 'savanna_acacia':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_aca_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B1406" />
                <stop offset="55%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#2B1206" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_aca_sky)" />
            <circle cx="600" cy="245" r="88" fill="#FEF08A" opacity="0.65" />
            {/* Iconic umbrella acacia silhouettes */}
            <g fill="#1A0C05">
              <rect x="245" y="185" width="18" height="145" /><ellipse cx="254" cy="182" rx="115" ry="24" />
              <rect x="895" y="195" width="16" height="135" /><ellipse cx="903" cy="192" rx="105" ry="22" />
              <rect x="615" y="235" width="10" height="95" /><ellipse cx="620" cy="232" rx="64" ry="14" />
            </g>
            <path d="M0,318 L1200,318 L1200,400 L0,400 Z" fill="#170A04" />
          </svg>
        );

      case 'savanna_plains':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_pln_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#451E07" />
                <stop offset="52%" stopColor="#CA8A04" />
                <stop offset="100%" stopColor="#713F12" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_pln_sky)" />
            <rect x="0" y="235" width="1200" height="165" fill="#854D0E" />
            {/* Swaying sea of golden tallgrass blades */}
            <g stroke="#FACC15" strokeWidth="3" strokeLinecap="round" opacity="0.68">
              {Array.from({ length: 34 }).map((_, i) => (
                <path key={i} d={`M${i * 38},400 Q${i * 38 + 18},310 ${i * 38 + 42},245`} fill="none" />
              ))}
            </g>
          </svg>
        );

      case 'savanna_watering_hole':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_wat_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B1A08" />
                <stop offset="55%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_wat_sky)" />
            <rect x="0" y="235" width="1200" height="165" fill="#5C2D12" />
            {/* Dwindling mirror oasis pool ringed by cracked mud */}
            <ellipse cx="600" cy="325" rx="340" ry="52" fill="#78350F" />
            <ellipse cx="600" cy="325" rx="265" ry="38" fill="#0EA5E9" opacity="0.72" />
            <ellipse cx="600" cy="325" rx="145" ry="18" fill="#FDE68A" opacity="0.45" />
            {/* Lone gnarled baobab tree */}
            <path d="M185,295 L195,155 L145,115 M215,165 L265,118 M195,155 L225,295 Z" fill="#1C0E06" stroke="#1C0E06" strokeWidth="14" strokeLinecap="round" />
          </svg>
        );

      case 'savanna_brushfire':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_brf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1C0604" />
                <stop offset="55%" stopColor="#9A3412" />
                <stop offset="100%" stopColor="#431407" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_brf_sky)" />
            {/* Roaring wall of tallgrass wildfire */}
            <path d="M0,400 L0,215 Q95,95 195,235 Q310,65 430,225 Q545,85 665,235 Q790,55 915,225 Q1045,95 1200,215 L1200,400 Z" fill="#EA580C" />
            <path d="M0,400 L0,285 Q135,175 265,295 Q415,165 565,295 Q725,155 885,295 Q1045,185 1200,285 L1200,400 Z" fill="#FACC15" opacity="0.82" />
          </svg>
        );

      case 'savanna_bee_swarm':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_bee_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2E1A04" />
                <stop offset="55%" stopColor="#A16207" />
                <stop offset="100%" stopColor="#3B2106" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_bee_sky)" />
            {/* Dense golden-black killer-bee monsoon cloud */}
            <ellipse cx="600" cy="195" rx="445" ry="125" fill="#1C1917" opacity="0.45" />
            <g>
              {Array.from({ length: 36 }).map((_, i) => {
                const x = 165 + ((i * 97) % 870);
                const y = 75 + ((i * 61) % 245);
                return (
                  <g key={i}>
                    <ellipse cx={x} cy={y} rx="10" ry="5" fill="#0C0A09" />
                    <rect x={x - 3} y={y - 5} width="4" height="10" fill="#FACC15" />
                  </g>
                );
              })}
            </g>
          </svg>
        );

      case 'savanna_drought':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_drt_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C2D12" />
                <stop offset="52%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#78350F" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_drt_sky)" />
            {/* Blinding oversized scorching white-gold sun */}
            <circle cx="600" cy="135" r="115" fill="#FEF9C3" opacity="0.88" />
            <rect x="0" y="245" width="1200" height="155" fill="#78350F" />
            {/* Deeply cracked sun-baked clay mudflats */}
            <g stroke="#291206" strokeWidth="4" fill="none">
              <polyline points="120,400 220,315 385,345 495,265" />
              <polyline points="385,345 585,375 745,295 925,355 1085,275" />
              <polyline points="585,375 615,400" />
            </g>
          </svg>
        );

      case 'savanna_flash_flood':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_flf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1C1917" />
                <stop offset="55%" stopColor="#57534E" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_flf_sky)" />
            {/* Violent mud-brown foaming torrent roaring through dry gully */}
            <path d="M0,245 Q280,155 560,225 T1200,195 L1200,400 L0,400 Z" fill="#92400E" />
            <path d="M0,245 Q280,155 560,225 T1200,195" stroke="#FEF3C7" strokeWidth="10" fill="none" opacity="0.82" />
            <path d="M0,335 Q300,285 600,325 T1200,305 L1200,400 L0,400 Z" fill="#451A03" />
          </svg>
        );

      case 'savanna_stampede':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_stp_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B1A08" />
                <stop offset="55%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_stp_sky)" />
            {/* Towering golden-brown dust cloud */}
            <g fill="#FDE68A" opacity="0.34">
              <circle cx="245" cy="265" r="125" /><circle cx="525" cy="245" r="145" />
              <circle cx="825" cy="255" r="135" /><circle cx="1065" cy="265" r="115" />
            </g>
            {/* Charging horned buffalo-mutt herd silhouettes */}
            {[245, 485, 725, 955].map((x, i) => (
              <g key={i} transform={`translate(${x},275)`} fill="#170A04">
                <ellipse cx="0" cy="25" rx="68" ry="38" />
                <circle cx="58" cy="18" r="24" />
                <path d="M48,2 Q68,-24 88,-8" stroke="#FDE68A" strokeWidth="6" fill="none" strokeLinecap="round" />
                <rect x="-45" y="45" width="14" height="55" /><rect x="25" y="45" width="14" height="55" />
              </g>
            ))}
          </svg>
        );

      case 'savanna_haboob':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_hab_sky" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7C2D12" />
                <stop offset="62%" stopColor="#C2410C" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_hab_sky)" />
            {/* Gargantuan rolling wall of terracotta-red dust swallowing horizon */}
            <g fill="#9A3412" opacity="0.95">
              <circle cx="145" cy="205" r="175" /><circle cx="355" cy="225" r="175" />
              <circle cx="565" cy="245" r="165" /><circle cx="755" cy="285" r="145" />
            </g>
            <g fill="#FB923C" opacity="0.38">
              <circle cx="265" cy="255" r="115" /><circle cx="495" cy="275" r="120" /><circle cx="705" cy="315" r="95" />
            </g>
          </svg>
        );

      case 'savanna_final_wildfire':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_fwf_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1A0503" />
                <stop offset="55%" stopColor="#9A3412" />
                <stop offset="100%" stopColor="#260A04" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_fwf_sky)" />
            {/* Encircling crown of crimson-gold flames closing on Sunstone Mesa */}
            <path d="M0,400 L0,145 Q135,55 265,215 Q375,115 475,265 L725,265 Q825,115 935,215 Q1065,55 1200,145 L1200,400 Z" fill="#EA580C" opacity="0.92" />
            <polygon points="445,355 505,215 695,215 755,355" fill="#1C0904" stroke="#FDE047" strokeWidth="2.5" />
          </svg>
        );

      case 'savanna_final_lions':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="s_fln_sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#290D04" />
                <stop offset="55%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#1F0B04" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#s_fln_sky)" />
            <circle cx="600" cy="215" r="105" fill="#FDE047" opacity="0.52" />
            <path d="M0,335 L295,265 L525,315 L685,315 L915,265 L1200,335 L1200,400 L0,400 Z" fill="#170904" />
            {/* Massive sun-mane apex lion silhouettes with blazing golden eyes */}
            {[
              { x: 315, y: 215, s: 1.1 },
              { x: 885, y: 215, s: 1.1 },
            ].map((l, i) => (
              <g key={i} transform={`translate(${l.x},${l.y}) scale(${l.s})`}>
                <circle cx="0" cy="0" r="56" fill="#170904" stroke="#F59E0B" strokeWidth="3" strokeDasharray="10 6" />
                <circle cx="-15" cy="-6" r="5" fill="#FEF08A" />
                <circle cx="15" cy="-6" r="5" fill="#FEF08A" />
              </g>
            ))}
          </svg>
        );

      case 'alpine_final_ice_wall':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_fiw_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A192F" />
                <stop offset="55%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_fiw_bg)" />
            <polygon points="0,380 0,70 360,115 430,380" fill="#BAE6FD" opacity="0.72" />
            <polygon points="1200,380 1200,70 840,115 770,380" fill="#BAE6FD" opacity="0.72" />
            <polygon points="480,380 535,235 665,235 720,380" fill="#0F172A" stroke="#E0F2FE" strokeWidth="2.5" />
          </svg>
        );

      case 'alpine_final_yetis':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="al_fyt_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B132B" />
                <stop offset="58%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#al_fyt_bg)" />
            <path d="M0,330 L280,210 L600,295 L920,205 L1200,330 L1200,400 L0,400 Z" fill="#1E293B" />
            {[315, 885].map((x, i) => (
              <g key={i} transform={`translate(${x},220)`}>
                <path d="M-75,140 L-62,-15 Q0,-85 62,-15 L75,140 Z" fill="#E2E8F0" opacity="0.88" />
                <circle cx="-18" cy="-16" r="5" fill="#38BDF8" />
                <circle cx="18" cy="-16" r="5" fill="#38BDF8" />
              </g>
            ))}
          </svg>
        );

      case 'biodome_final_kraken_siege':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_fks_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#02131F" />
                <stop offset="55%" stopColor="#0E4A5C" />
                <stop offset="100%" stopColor="#03121E" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_fks_bg)" />
            <path d="M120,400 A480,320 0 0,1 1080,400" fill="none" stroke="#67E8F9" strokeWidth="4" opacity="0.5" />
            {[220, 380, 820, 980].map((x, i) => (
              <path key={i} d={`M${x},400 C${x - 45},250 ${x + 55},185 ${x + (i < 2 ? 75 : -75)},95`} fill="none" stroke="#2DD4BF" strokeWidth="18" strokeLinecap="round" opacity="0.72" />
            ))}
            <circle cx="600" cy="285" r="78" fill="#0B1929" stroke="#EF4444" strokeWidth="4" />
          </svg>
        );

      case 'biodome_final_thermal_boil':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="bd_ftb_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E1B4B" />
                <stop offset="55%" stopColor="#9A3412" />
                <stop offset="100%" stopColor="#1C0A05" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#bd_ftb_bg)" />
            {[190, 370, 830, 1010].map((x, i) => (
              <g key={i}>
                <polygon points={`${x - 40},400 ${x},140 ${x + 40},400`} fill="#FB923C" opacity="0.48" />
                <ellipse cx={x} cy="120" rx="70" ry="38" fill="#FED7AA" opacity="0.35" />
              </g>
            ))}
            <rect x="495" y="210" width="210" height="190" rx="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
          </svg>
        );

      case 'moor_final_wraith_mist':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <radialGradient id="mr_fwm_bg" cx="50%" cy="62%" r="60%">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="55%" stopColor="#4C1D95" />
                <stop offset="100%" stopColor="#090714" />
              </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#mr_fwm_bg)" />
            <ellipse cx="220" cy="260" rx="280" ry="120" fill="#A78BFA" opacity="0.28" />
            <ellipse cx="980" cy="260" rx="280" ry="120" fill="#A78BFA" opacity="0.28" />
            <polygon points="505,360 600,175 695,360" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.5" />
          </svg>
        );

      case 'moor_final_bramble_ring':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="mr_fbr_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#140D1B" />
                <stop offset="55%" stopColor="#3B1D36" />
                <stop offset="100%" stopColor="#0A070D" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#mr_fbr_bg)" />
            {[70, 140, 215, 290, 360].map((y, i) => (
              <path key={i} d={`M0,${y} Q300,${y - 45} 465,${y + 15} M1200,${y} Q900,${y - 45} 735,${y + 15}`} fill="none" stroke="#1E1B2E" strokeWidth="14" />
            ))}
            <polygon points="510,365 600,195 690,365" fill="#181224" stroke="#E879F9" strokeWidth="2" />
          </svg>
        );

      case 'savanna_final_vulture_swarm':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="sv_fvs_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2A1205" />
                <stop offset="58%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#1C0C04" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#sv_fvs_bg)" />
            <circle cx="600" cy="240" r="110" fill="#FEF08A" opacity="0.58" />
            <polygon points="465,370 520,255 680,255 735,370" fill="#1C0D05" />
            {[
              [220, 95], [405, 130], [600, 80], [805, 125], [985, 95],
            ].map(([x, y], i) => (
              <path key={i} d={`M${x - 62},${y} Q${x - 24},${y - 38} ${x},${y - 4} Q${x + 24},${y - 38} ${x + 62},${y} Q${x + 22},${y - 8} ${x},${y + 14} Q${x - 22},${y - 8} ${x - 62},${y} Z`} fill="#170B05" />
            ))}
          </svg>
        );

      case 'savanna_final_hyena_pack':
        return (
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="sv_fhp_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1C0A04" />
                <stop offset="58%" stopColor="#92400E" />
                <stop offset="100%" stopColor="#140703" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#sv_fhp_bg)" />
            <polygon points="455,365 510,235 690,235 745,365" fill="#1C0A04" stroke="#FBBF24" strokeWidth="2" />
            {[200, 340, 860, 1000].map((x, i) => (
              <g key={i} transform={`translate(${x},275)`}>
                <ellipse cx="0" cy="25" rx="52" ry="34" fill="#0F0704" />
                <circle cx="-12" cy="14" r="4" fill="#FDE047" />
                <circle cx="12" cy="14" r="4" fill="#FDE047" />
              </g>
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
