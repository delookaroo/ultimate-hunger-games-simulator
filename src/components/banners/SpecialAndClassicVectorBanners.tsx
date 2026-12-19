import React from 'react';

interface VectorSpec {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  accent: string;
  accent2: string;
  ground: string;
  ground2: string;
  scene:
    | 'cornucopia_clearing'
    | 'pine_forest'
    | 'meadow_field'
    | 'alpine_lake'
    | 'fire_wall'
    | 'monkey_canopy'
    | 'acid_mist'
    | 'tidal_surge'
    | 'dust_haboob'
    | 'tornado_funnel'
    | 'mutt_pack'
    | 'lizard_sewer'
    | 'force_dome'
    | 'flooded_spire'
    | 'bird_swarm'
    | 'polar_blizzard'
    | 'training_center'
    | 'blood_moon_sky'
    | 'fallen_beams'
    | 'home_staging'
    | 'victor_one'
    | 'victor_two'
    | 'victor_none'
    | 'desert_arena'
    | 'desert_canyon'
    | 'desert_dunes'
    | 'desert_oasis'
    | 'desert_sandstorm'
    | 'desert_geyser'
    | 'desert_scorpions'
    | 'desert_solar'
    | 'desert_sinkhole'
    | 'desert_mirage'
    | 'desert_lightning'
    | 'desert_sandworms'
    | 'desert_collapse'
    | 'tundra_arena'
    | 'tundra_taiga'
    | 'tundra_glacier'
    | 'tundra_ice_crack'
    | 'tundra_avalanche'
    | 'tundra_cryo'
    | 'tundra_blizzard'
    | 'tundra_crevasse'
    | 'tundra_aurora'
    | 'tundra_cryo_geyser'
    | 'tundra_stalkers'
    | 'jungle_arena'
    | 'jungle_canopy'
    | 'jungle_marsh'
    | 'jungle_river'
    | 'jungle_monsoon'
    | 'jungle_spores'
    | 'jungle_vines'
    | 'jungle_wildfire'
    | 'jungle_piranha'
    | 'jungle_ants'
    | 'jungle_panthers'
    | 'ruins_arena'
    | 'ruins_towers'
    | 'ruins_reservoir'
    | 'ruins_collapse'
    | 'ruins_chlorine'
    | 'ruins_arc'
    | 'ruins_demolition'
    | 'ruins_drones'
    | 'ruins_glass'
    | 'ruins_hounds'
    | 'gz_res_destoroyah'
    | 'gz_res_space'
    | 'gz_res_oxygen'
    | 'gz_res_ocean';
}

const VECTOR_SPECS: Record<string, VectorSpec> = {
  // Special Banners
  home_staging: { skyTop: '#0B111A', skyMid: '#1C2430', skyBot: '#33291A', accent: '#D4AF37', accent2: '#38BDF8', ground: '#11161E', ground2: '#1B2330', scene: 'home_staging' },
  training: { skyTop: '#101520', skyMid: '#1D2231', skyBot: '#2E2A22', accent: '#F59E0B', accent2: '#FDE68A', ground: '#141923', ground2: '#232B3A', scene: 'training_center' },
  blood_moon: { skyTop: '#140407', skyMid: '#3B0812', skyBot: '#7F1D1D', accent: '#EF4444', accent2: '#FCA5A5', ground: '#14060A', ground2: '#250A12', scene: 'blood_moon_sky' },
  fallen: { skyTop: '#050811', skyMid: '#0F172A', skyBot: '#1E293B', accent: '#D4AF37', accent2: '#FDE68A', ground: '#070C14', ground2: '#111827', scene: 'fallen_beams' },
  victor_one: { skyTop: '#080D16', skyMid: '#1B2230', skyBot: '#423315', accent: '#FACC15', accent2: '#FEF08A', ground: '#0E131B', ground2: '#1C2430', scene: 'victor_one' },
  victor_two: { skyTop: '#0E1520', skyMid: '#242B38', skyBot: '#5E4218', accent: '#F59E0B', accent2: '#FDE68A', ground: '#101620', ground2: '#202938', scene: 'victor_two' },
  victor_none: { skyTop: '#0A0E14', skyMid: '#1E2530', skyBot: '#333C4A', accent: '#94A3B8', accent2: '#64748B', ground: '#0D1218', ground2: '#1B222C', scene: 'victor_none' },

  // Godzilla Result Banners
  godzilla_res_destoroyah: { skyTop: '#160604', skyMid: '#4C1108', skyBot: '#9A3412', accent: '#FB923C', accent2: '#DC2626', ground: '#120807', ground2: '#23100E', scene: 'gz_res_destoroyah' },
  godzilla_res_spacegodzilla: { skyTop: '#070618', skyMid: '#1E1142', skyBot: '#4C1D95', accent: '#FB923C', accent2: '#C084FC', ground: '#0C0A1B', ground2: '#1B1536', scene: 'gz_res_space' },
  godzilla_res_oxygen: { skyTop: '#1A0507', skyMid: '#580F18', skyBot: '#991B1B', accent: '#F97316', accent2: '#FDE047', ground: '#100A0D', ground2: '#211419', scene: 'gz_res_oxygen' },
  godzilla_res_ocean: { skyTop: '#1E293B', skyMid: '#475569', skyBot: '#D97706', accent: '#FBBF24', accent2: '#38BDF8', ground: '#0F172A', ground2: '#1E3A5F', scene: 'gz_res_ocean' },

  // Classic Temperate Arena
  cornucopia_day: { skyTop: '#1E3A5F', skyMid: '#4E82A8', skyBot: '#D8C08E', accent: '#D4AF37', accent2: '#FEF3C7', ground: '#2C4A28', ground2: '#3F6636', scene: 'cornucopia_clearing' },
  cornucopia_night: { skyTop: '#050A14', skyMid: '#0F1D33', skyBot: '#1E3048', accent: '#D4AF37', accent2: '#93C5FD', ground: '#0B1610', ground2: '#132419', scene: 'cornucopia_clearing' },
  forest_day: { skyTop: '#1B4332', skyMid: '#40916C', skyBot: '#95D5B2', accent: '#D8F3DC', accent2: '#52B788', ground: '#081C15', ground2: '#1B4332', scene: 'pine_forest' },
  forest_night: { skyTop: '#040B0C', skyMid: '#0D2121', skyBot: '#173634', accent: '#6EE7B7', accent2: '#38BDF8', ground: '#05100E', ground2: '#0B1E1A', scene: 'pine_forest' },
  field_day: { skyTop: '#2563EB', skyMid: '#60A5FA', skyBot: '#FDE68A', accent: '#F59E0B', accent2: '#FEF3C7', ground: '#65A30D', ground2: '#A16207', scene: 'meadow_field' },
  field_night: { skyTop: '#090D1E', skyMid: '#182442', skyBot: '#2C3D5E', accent: '#93C5FD', accent2: '#E2E8F0', ground: '#142014', ground2: '#22331E', scene: 'meadow_field' },
  lake_day: { skyTop: '#0369A1', skyMid: '#38BDF8', skyBot: '#BAE6FD', accent: '#E0F2FE', accent2: '#0284C7', ground: '#0C4A6E', ground2: '#164E63', scene: 'alpine_lake' },
  lake_night: { skyTop: '#040915', skyMid: '#0C1E38', skyBot: '#163554', accent: '#7DD3FC', accent2: '#E0F2FE', ground: '#061524', ground2: '#0B2338', scene: 'alpine_lake' },
  fire_storm: { skyTop: '#1F0804', skyMid: '#7C2D12', skyBot: '#EA580C', accent: '#FACC15', accent2: '#FB923C', ground: '#1C0A05', ground2: '#3B1107', scene: 'fire_wall' },
  monkey_mutts: { skyTop: '#16110B', skyMid: '#362717', skyBot: '#5C4021', accent: '#F59E0B', accent2: '#EF4444', ground: '#121C10', ground2: '#1E2D18', scene: 'monkey_canopy' },
  acidic_fog: { skyTop: '#091412', skyMid: '#15382B', skyBot: '#365314', accent: '#A3E635', accent2: '#4ADE80', ground: '#0A1A14', ground2: '#173022', scene: 'acid_mist' },
  tidal_wave: { skyTop: '#081826', skyMid: '#0E4A66', skyBot: '#38BDF8', accent: '#E0F2FE', accent2: '#0284C7', ground: '#062030', ground2: '#0B354D', scene: 'tidal_surge' },
  dust_storm: { skyTop: '#261306', skyMid: '#78350F', skyBot: '#D97706', accent: '#FDE68A', accent2: '#B45309', ground: '#3A1D0A', ground2: '#5C3114', scene: 'dust_haboob' },
  tornado: { skyTop: '#0F172A', skyMid: '#334155', skyBot: '#64748B', accent: '#CBD5E1', accent2: '#38BDF8', ground: '#1E293B', ground2: '#0F172A', scene: 'tornado_funnel' },
  mutts: { skyTop: '#0F080A', skyMid: '#2D1219', skyBot: '#571A22', accent: '#F59E0B', accent2: '#EF4444', ground: '#120D10', ground2: '#1E161B', scene: 'mutt_pack' },
  lizard_mutts: { skyTop: '#070E0D', skyMid: '#132824', skyBot: '#1E3E35', accent: '#84CC16', accent2: '#E2E8F0', ground: '#091210', ground2: '#12211D', scene: 'lizard_sewer' },
  dome: { skyTop: '#040914', skyMid: '#0C2140', skyBot: '#0E3A5E', accent: '#38BDF8', accent2: '#D4AF37', ground: '#08121E', ground2: '#112233', scene: 'force_dome' },
  flood: { skyTop: '#09131E', skyMid: '#1A3447', skyBot: '#33596E', accent: '#D4AF37', accent2: '#7DD3FC', ground: '#071F2E', ground2: '#0D354A', scene: 'flooded_spire' },
  birds: { skyTop: '#1A080E', skyMid: '#581520', skyBot: '#9A3412', accent: '#FB923C', accent2: '#111827', ground: '#0C0A0F', ground2: '#1F1821', scene: 'bird_swarm' },
  blizzard: { skyTop: '#0F172A', skyMid: '#334155', skyBot: '#CBD5E1', accent: '#F59E0B', accent2: '#E0F2FE', ground: '#1E293B', ground2: '#475569', scene: 'polar_blizzard' },

  // Desert Wasteland
  theme_desert: { skyTop: '#7C2D12', skyMid: '#EA580C', skyBot: '#FDE68A', accent: '#FACC15', accent2: '#FB923C', ground: '#9A3412', ground2: '#C2410C', scene: 'desert_arena' },
  desert_canyon: { skyTop: '#451A03', skyMid: '#B45309', skyBot: '#FDBA74', accent: '#FED7AA', accent2: '#EA580C', ground: '#7C2D12', ground2: '#431407', scene: 'desert_canyon' },
  desert_dunes: { skyTop: '#1D4ED8', skyMid: '#60A5FA', skyBot: '#FEF08A', accent: '#F59E0B', accent2: '#FDE68A', ground: '#D97706', ground2: '#B45309', scene: 'desert_dunes' },
  desert_oasis: { skyTop: '#0E7490', skyMid: '#38BDF8', skyBot: '#FDE68A', accent: '#10B981', accent2: '#06B6D4', ground: '#B45309', ground2: '#0F766E', scene: 'desert_oasis' },
  desert_sandstorm: { skyTop: '#431407', skyMid: '#9A3412', skyBot: '#F59E0B', accent: '#FEF3C7', accent2: '#D97706', ground: '#451A03', ground2: '#78350F', scene: 'desert_sandstorm' },
  desert_geyser: { skyTop: '#1C1917', skyMid: '#57534E', skyBot: '#F59E0B', accent: '#E0F2FE', accent2: '#FB923C', ground: '#44403C', ground2: '#292524', scene: 'desert_geyser' },
  desert_scorpions: { skyTop: '#1C0A05', skyMid: '#6C1D0D', skyBot: '#D97706', accent: '#FACC15', accent2: '#EF4444', ground: '#2C1108', ground2: '#4D1F0D', scene: 'desert_scorpions' },
  desert_solar_flare: { skyTop: '#451A03', skyMid: '#D97706', skyBot: '#FEF9C3', accent: '#FFFFFF', accent2: '#FACC15', ground: '#78350F', ground2: '#B45309', scene: 'desert_solar' },
  desert_sinkhole: { skyTop: '#29150A', skyMid: '#78350F', skyBot: '#D97706', accent: '#FB923C', accent2: '#1C0A04', ground: '#54260D', ground2: '#1F0C04', scene: 'desert_sinkhole' },
  desert_mirage_oasis: { skyTop: '#1E110A', skyMid: '#5C2C14', skyBot: '#0F766E', accent: '#2DD4BF', accent2: '#A3E635', ground: '#3B1E10', ground2: '#115E59', scene: 'desert_mirage' },
  desert_glass_lightning: { skyTop: '#0F172A', skyMid: '#312E81', skyBot: '#B45309', accent: '#E0F2FE', accent2: '#38BDF8', ground: '#451A03', ground2: '#1E1B4B', scene: 'desert_lightning' },
  desert_sandworms: { skyTop: '#271207', skyMid: '#7C2D12', skyBot: '#EA580C', accent: '#FDBA74', accent2: '#EF4444', ground: '#59230C', ground2: '#2A1006', scene: 'desert_sandworms' },
  desert_canyon_collapse: { skyTop: '#290E05', skyMid: '#9A3412', skyBot: '#FDBA74', accent: '#FDE047', accent2: '#DC2626', ground: '#431407', ground2: '#1C0903', scene: 'desert_collapse' },

  // Frozen Tundra
  theme_tundra: { skyTop: '#0C4A6E', skyMid: '#38BDF8', skyBot: '#E0F2FE', accent: '#7DD3FC', accent2: '#FFFFFF', ground: '#1E3A5F', ground2: '#94A3B8', scene: 'tundra_arena' },
  tundra_taiga: { skyTop: '#0F172A', skyMid: '#1E3A5F', skyBot: '#7DD3FC', accent: '#E0F2FE', accent2: '#38BDF8', ground: '#0C2233', ground2: '#1E3A4C', scene: 'tundra_taiga' },
  tundra_glacier: { skyTop: '#082F49', skyMid: '#0284C7', skyBot: '#BAE6FD', accent: '#FFFFFF', accent2: '#38BDF8', ground: '#0369A1', ground2: '#0C4A6E', scene: 'tundra_glacier' },
  tundra_ice_crack: { skyTop: '#0B192C', skyMid: '#1D4E72', skyBot: '#7DD3FC', accent: '#38BDF8', accent2: '#E0F2FE', ground: '#061523', ground2: '#143854', scene: 'tundra_ice_crack' },
  tundra_avalanche: { skyTop: '#1E293B', skyMid: '#475569', skyBot: '#E2E8F0', accent: '#FFFFFF', accent2: '#93C5FD', ground: '#334155', ground2: '#CBD5E1', scene: 'tundra_avalanche' },
  tundra_cryo_mist: { skyTop: '#041221', skyMid: '#0E3A5C', skyBot: '#38BDF8', accent: '#BAE6FD', accent2: '#22D3EE', ground: '#082035', ground2: '#134063', scene: 'tundra_cryo' },
  tundra_blizzard: { skyTop: '#0F172A', skyMid: '#334155', skyBot: '#F1F5F9', accent: '#E0F2FE', accent2: '#94A3B8', ground: '#1E293B', ground2: '#64748B', scene: 'tundra_blizzard' },
  tundra_crevasse: { skyTop: '#071626', skyMid: '#154266', skyBot: '#7DD3FC', accent: '#38BDF8', accent2: '#020617', ground: '#0F2E4A', ground2: '#040B14', scene: 'tundra_crevasse' },
  tundra_aurora_blackout: { skyTop: '#040B16', skyMid: '#064E3B', skyBot: '#1E1B4B', accent: '#34D399', accent2: '#A855F7', ground: '#071324', ground2: '#11243D', scene: 'tundra_aurora' },
  tundra_cryo_geyser: { skyTop: '#061322', skyMid: '#164E63', skyBot: '#67E8F9', accent: '#E0F2FE', accent2: '#22D3EE', ground: '#0B2236', ground2: '#1B3D54', scene: 'tundra_cryo_geyser' },
  tundra_frost_stalkers: { skyTop: '#06101F', skyMid: '#172E4D', skyBot: '#476A8F', accent: '#38BDF8', accent2: '#E0F2FE', ground: '#0B192B', ground2: '#1E344D', scene: 'tundra_stalkers' },

  // Tropical Jungle
  theme_jungle: { skyTop: '#064E3B', skyMid: '#059669', skyBot: '#A7F3D0', accent: '#D4AF37', accent2: '#34D399', ground: '#022C22', ground2: '#065F46', scene: 'jungle_arena' },
  jungle_canopy: { skyTop: '#052E16', skyMid: '#15803D', skyBot: '#86EFAC', accent: '#FDE047', accent2: '#4ADE80', ground: '#052E16', ground2: '#14532D', scene: 'jungle_canopy' },
  jungle_marsh: { skyTop: '#0B1F19', skyMid: '#1B4D3E', skyBot: '#6EE7B7', accent: '#A3E635', accent2: '#34D399', ground: '#091A15', ground2: '#133329', scene: 'jungle_marsh' },
  jungle_river: { skyTop: '#064E3B', skyMid: '#0D9488', skyBot: '#99F6E4', accent: '#5EEAD4', accent2: '#FDE047', ground: '#042F2E', ground2: '#115E59', scene: 'jungle_river' },
  jungle_monsoon: { skyTop: '#08181D', skyMid: '#164E63', skyBot: '#0D9488', accent: '#BAE6FD', accent2: '#2DD4BF', ground: '#051A1C', ground2: '#0F363B', scene: 'jungle_monsoon' },
  jungle_spores: { skyTop: '#170B29', skyMid: '#3B1B54', skyBot: '#15803D', accent: '#E879F9', accent2: '#A3E635', ground: '#0F1A14', ground2: '#241436', scene: 'jungle_spores' },
  jungle_vines: { skyTop: '#052014', skyMid: '#115E3C', skyBot: '#4ADE80', accent: '#A3E635', accent2: '#166534', ground: '#03150D', ground2: '#0B3521', scene: 'jungle_vines' },
  jungle_wildfire: { skyTop: '#1F0805', skyMid: '#9A3412', skyBot: '#F97316', accent: '#FACC15', accent2: '#EF4444', ground: '#1A0B06', ground2: '#3D150A', scene: 'jungle_wildfire' },
  jungle_piranha_flood: { skyTop: '#160A0B', skyMid: '#451218', skyBot: '#0F766E', accent: '#EF4444', accent2: '#2DD4BF', ground: '#1A0B0D', ground2: '#0D3330', scene: 'jungle_piranha' },
  jungle_army_ants: { skyTop: '#170C07', skyMid: '#451A0A', skyBot: '#166534', accent: '#DC2626', accent2: '#F97316', ground: '#1E0D08', ground2: '#3B140C', scene: 'jungle_ants' },
  jungle_apex_panthers: { skyTop: '#04120D', skyMid: '#0D3326', skyBot: '#1E5240', accent: '#F59E0B', accent2: '#34D399', ground: '#030D09', ground2: '#0A2118', scene: 'jungle_panthers' },

  // Urban Ruins
  theme_ruins: { skyTop: '#18181B', skyMid: '#3F3F46', skyBot: '#A1A1AA', accent: '#F59E0B', accent2: '#EF4444', ground: '#09090B', ground2: '#27272A', scene: 'ruins_arena' },
  ruins_towers: { skyTop: '#0F172A', skyMid: '#334155', skyBot: '#94A3B8', accent: '#38BDF8', accent2: '#CBD5E1', ground: '#090D14', ground2: '#1E293B', scene: 'ruins_towers' },
  ruins_reservoir: { skyTop: '#0C1620', skyMid: '#1E3A4C', skyBot: '#64748B', accent: '#38BDF8', accent2: '#94A3B8', ground: '#07121A', ground2: '#132A38', scene: 'ruins_reservoir' },
  ruins_collapse: { skyTop: '#1C1917', skyMid: '#57534E', skyBot: '#D6D3D1', accent: '#F97316', accent2: '#A8A29E', ground: '#141210', ground2: '#292524', scene: 'ruins_collapse' },
  ruins_chlorine: { skyTop: '#111810', skyMid: '#365314', skyBot: '#84CC16', accent: '#BEF264', accent2: '#4D7C0F', ground: '#0E140D', ground2: '#1E2E14', scene: 'ruins_chlorine' },
  ruins_arc_storm: { skyTop: '#090B1A', skyMid: '#1E1B4B', skyBot: '#0284C7', accent: '#38BDF8', accent2: '#E0F2FE', ground: '#0A0D1C', ground2: '#171C36', scene: 'ruins_arc' },
  ruins_demolition: { skyTop: '#1C0A06', skyMid: '#7C2D12', skyBot: '#F59E0B', accent: '#FEF08A', accent2: '#EF4444', ground: '#140B09', ground2: '#2E1510', scene: 'ruins_demolition' },
  ruins_peacekeeper_drones: { skyTop: '#090D16', skyMid: '#1E293B', skyBot: '#475569', accent: '#EF4444', accent2: '#38BDF8', ground: '#0A0E17', ground2: '#1B2434', scene: 'ruins_drones' },
  ruins_glass_downdraft: { skyTop: '#0E1726', skyMid: '#334155', skyBot: '#BAE6FD', accent: '#E0F2FE', accent2: '#38BDF8', ground: '#0B121E', ground2: '#1E293B', scene: 'ruins_glass' },
  ruins_steel_hounds: { skyTop: '#0B0C10', skyMid: '#262934', skyBot: '#52586B', accent: '#EF4444', accent2: '#94A3B8', ground: '#090A0F', ground2: '#1B1E28', scene: 'ruins_hounds' },
};

export function hasSpecialOrClassicVector(key: string): boolean {
  return Boolean(VECTOR_SPECS[key]);
}

function renderSceneArt(spec: VectorSpec): React.ReactNode {
  const { accent, accent2, ground, ground2, scene } = spec;
  switch (scene) {
    case 'home_staging':
      return (
        <g>
          {/* Futuristic Capitol elevator launch room */}
          <rect x="0" y="290" width="1200" height="110" fill={ground} />
          <polygon points="480,0 720,0 660,295 540,295" fill={accent} opacity="0.18" />
          <rect x="520" y="90" width="160" height="205" fill="none" stroke={accent} strokeWidth="5" opacity="0.85" />
          <ellipse cx="600" cy="295" rx="95" ry="18" fill={accent} opacity="0.9" />
          {/* Left & right tributary pods */}
          {[140, 280, 920, 1060].map((x, i) => (
            <g key={i}>
              <rect x={x - 36} y="140" width="72" height="155" fill={ground2} stroke={accent2} strokeWidth="2" opacity="0.7" />
              <line x1={x - 24} y1="168" x2={x + 24} y2="168" stroke={accent} strokeWidth="3" opacity="0.65" />
            </g>
          ))}
          {/* Silhouette tribute in center tube */}
          <circle cx="600" cy="182" r="16" fill={ground} />
          <path d="M578,286 L584,210 L616,210 L622,286 Z" fill={ground} />
        </g>
      );
    case 'training_center':
      return (
        <g>
          <rect x="0" y="285" width="1200" height="115" fill={ground} />
          {/* Grand arched viewing gallery */}
          {[120, 420, 720, 1020].map((x, i) => (
            <path key={i} d={`M${x - 95},285 L${x - 95},135 A95,95 0 0,1 ${x + 95},135 L${x + 95},285 Z`} fill={ground2} opacity="0.65" />
          ))}
          {/* Archery targets & climbing wall */}
          {[220, 320, 420].map((x, i) => (
            <g key={i} transform={`translate(${x},225)`}>
              <circle r="24" fill="#F8FAFC" />
              <circle r="16" fill="#EF4444" />
              <circle r="8" fill={accent} />
            </g>
          ))}
          {/* Weapon racks */}
          <rect x="740" y="195" width="320" height="90" fill={ground} stroke={accent} strokeWidth="3" />
          {[770, 810, 850, 890, 930, 970, 1010].map((x, i) => (
            <line key={i} x1={x} y1="205" x2={x} y2="275" stroke={accent2} strokeWidth="4" />
          ))}
          {/* Spotlight beams */}
          <polygon points="500,0 590,0 640,285 450,285" fill={accent} opacity="0.16" />
        </g>
      );
    case 'blood_moon_sky':
      return (
        <g>
          <circle cx="600" cy="148" r="88" fill={accent} />
          <circle cx="600" cy="148" r="112" fill="none" stroke={accent2} strokeWidth="4" opacity="0.4" />
          <circle cx="624" cy="134" r="18" fill="#7F1D1D" opacity="0.45" />
          <circle cx="572" cy="168" r="24" fill="#7F1D1D" opacity="0.35" />
          <path d="M0,295 L160,210 L320,268 L510,205 L690,262 L890,195 L1080,255 L1200,220 L1200,400 L0,400 Z" fill={ground2} />
          {[90, 195, 290, 860, 970, 1090].map((x, i) => (
            <polygon key={i} points={`${x},320 ${x + 30},195 ${x + 60},320`} fill={ground} />
          ))}
        </g>
      );
    case 'fallen_beams':
      return (
        <g>
          {[140, 280, 460, 740, 920, 1060].map((x, i) => (
            <circle key={i} cx={x} cy={50 + (i % 3) * 32} r="2.5" fill={accent2} />
          ))}
          <polygon points="330,310 385,310 210,0 110,0" fill={accent} opacity="0.24" />
          <polygon points="815,310 870,310 1090,0 990,0" fill={accent} opacity="0.24" />
          <polygon points="560,310 640,310 695,0 505,0" fill={accent} opacity="0.3" />
          <path d="M0,295 L220,245 L430,275 L600,235 L810,275 L1030,240 L1200,270 L1200,400 L0,400 Z" fill={ground} />
        </g>
      );
    case 'victor_one':
      return (
        <g>
          {/* Futuristic Panem Victory Podium - 1 Victor */}
          <path d="M120,400 A480,320 0 0,1 1080,400" fill="none" stroke={accent} strokeWidth="6" opacity="0.35" />
          <polygon points="515,0 685,0 740,315 460,315" fill={accent} opacity="0.24" />
          <ellipse cx="600" cy="145" rx="190" ry="28" fill="none" stroke={accent2} strokeWidth="3" strokeDasharray="16 8" opacity="0.8" />
          <ellipse cx="600" cy="315" rx="185" ry="26" fill={ground2} stroke={accent} strokeWidth="4" />
          <rect x="520" y="315" width="160" height="85" fill={ground} />
          {/* Lone victorious silhouette with raised arms */}
          <circle cx="600" cy="186" r="16" fill={ground} stroke={accent2} strokeWidth="2" />
          <path d="M578,302 L584,212 L548,162 L560,154 L592,202 L608,202 L640,154 L652,162 L616,212 L622,302 Z" fill={ground} />
        </g>
      );
    case 'victor_two':
      return (
        <g>
          {/* Twin Spotlight Futuristic Victory Stage */}
          <polygon points="390,0 535,0 570,315 380,315" fill={accent} opacity="0.22" />
          <polygon points="665,0 810,0 820,315 630,315" fill={accent} opacity="0.22" />
          {/* Futuristic Capitol Skyline behind */}
          {[140, 210, 275, 860, 935, 1010].map((x, i) => (
            <rect key={i} x={x} y={135 + (i % 3) * 28} width="46" height="190" fill={ground2} opacity="0.75" />
          ))}
          <ellipse cx="600" cy="315" rx="225" ry="28" fill={ground2} stroke={accent} strokeWidth="4" />
          <rect x="460" y="315" width="280" height="85" fill={ground} />
          {/* Two co-victors standing together */}
          <circle cx="555" cy="195" r="15" fill={ground} />
          <path d="M534,302 L540,218 L570,218 L576,302 Z" fill={ground} />
          <circle cx="645" cy="195" r="15" fill={ground} />
          <path d="M624,302 L630,218 L660,218 L666,302 Z" fill={ground} />
          {/* Shared trophy cup */}
          <polygon points="586,215 614,215 606,238 594,238" fill={accent2} />
        </g>
      );
    case 'victor_none':
      return (
        <g>
          <path d="M0,275 L240,240 L520,265 L860,235 L1200,270 L1200,400 L0,400 Z" fill={ground2} />
          {/* Abandoned darkened Cornucopia */}
          <path d="M440,295 L595,125 L695,165 L615,255 L720,295 Z" fill={ground} stroke={accent} strokeWidth="3" />
          {/* Extinguished circular podiums */}
          {[180, 310, 880, 1020].map((x, i) => (
            <ellipse key={i} cx={x} cy={325 + (i % 2) * 18} rx="42" ry="11" fill={ground} stroke={accent2} strokeWidth="2" />
          ))}
        </g>
      );
    case 'gz_res_destoroyah':
      return (
        <g>
          <rect x="0" y="295" width="1200" height="105" fill={ground} />
          {/* Burning Godzilla left */}
          <path d="M220,330 L270,190 L330,120 L385,135 L360,185 L430,230 L390,330 Z" fill={ground2} stroke={accent} strokeWidth="4" />
          {[260, 275, 290, 305].map((x, i) => (
            <polygon key={i} points={`${x - 16},${210 - i * 18} ${x - 42},${196 - i * 18} ${x - 8},${186 - i * 18}`} fill={accent} />
          ))}
          {/* Destoroyah horned demon silhouette right */}
          <path d="M680,330 L735,175 L825,115 L915,175 L980,330 Z" fill="#450A0A" stroke={accent2} strokeWidth="4" />
          <polygon points="825,115 620,65 715,195" fill="#7F1D1D" />
          <polygon points="825,115 1045,65 935,195" fill="#7F1D1D" />
          <polygon points="815,115 825,62 835,115" fill={accent} />
        </g>
      );
    case 'gz_res_space':
      return (
        <g>
          <rect x="0" y="295" width="1200" height="105" fill={ground} />
          {/* Crystal Fortress + SpaceGodzilla left */}
          {[120, 210, 310, 420].map((x, i) => (
            <polygon key={i} points={`${x},310 ${x + 28},${115 + (i % 2) * 45} ${x + 56},310`} fill={accent2} opacity="0.82" />
          ))}
          <path d="M250,330 L295,140 L370,130 L420,210 L395,330 Z" fill={ground2} stroke={accent2} strokeWidth="4" />
          {/* Burning Godzilla right */}
          <path d="M760,330 L790,210 L840,125 L905,145 L945,245 L920,330 Z" fill={ground2} stroke={accent} strokeWidth="4" />
          {[890, 910, 925].map((x, i) => (
            <polygon key={i} points={`${x},${165 + i * 24} ${x + 34},${155 + i * 24} ${x + 8},${185 + i * 24}`} fill={accent} />
          ))}
        </g>
      );
    case 'gz_res_oxygen':
      return (
        <g>
          <rect x="0" y="305" width="1200" height="95" fill={ground} />
          {/* Enraged Burning Godzilla center */}
          <path d="M475,335 L525,155 L585,95 L655,120 L680,225 L715,335 Z" fill={ground2} stroke={accent} strokeWidth="5" />
          {/* Thermal beam into sky */}
          <polygon points="565,115 240,18 300,72" fill={accent} opacity="0.88" />
          {/* Jets & missiles */}
          {[170, 280, 910, 1020].map((x, i) => (
            <g key={i}>
              <polygon points={`${x},${120 + i * 18} ${x + 42},${132 + i * 18} ${x + 8},${142 + i * 18}`} fill="#E2E8F0" />
              <line x1={x + 42} y1={132 + i * 18} x2="565" y2="175" stroke={accent2} strokeWidth="2.5" strokeDasharray="10 8" />
            </g>
          ))}
        </g>
      );
    case 'gz_res_ocean':
      return (
        <g>
          <circle cx="290" cy="215" r="68" fill={accent} opacity="0.88" />
          <rect x="0" y="230" width="1200" height="170" fill={ground2} />
          {/* Distant quiet Tokyo skyline */}
          {[820, 870, 925, 980, 1045, 1105].map((x, i) => (
            <rect key={i} x={x} y={145 + (i % 3) * 22} width="38" height="90" fill={ground} opacity="0.8" />
          ))}
          {/* Godzilla wading peacefully into sea */}
          <path d="M495,335 L540,195 L595,120 L645,148 L675,260 L725,335 Z" fill={ground} />
          {[580, 595, 610, 625].map((x, i) => (
            <polygon key={i} points={`${x},${165 + i * 24} ${x + 22},${158 + i * 24} ${x + 6},${182 + i * 24}`} fill={accent} opacity="0.85" />
          ))}
          <path d="M0,295 Q300,278 600,296 T1200,290" fill="none" stroke={accent2} strokeWidth="4" opacity="0.55" />
        </g>
      );
    case 'cornucopia_clearing':
      return (
        <g>
          <path d="M0,250 Q300,210 600,248 T1200,240 L1200,400 L0,400 Z" fill={ground2} />
          <path d="M0,295 Q300,272 600,298 T1200,288 L1200,400 L0,400 Z" fill={ground} />
          {/* Iconic metallic Cornucopia horn */}
          <path d="M475,290 L615,128 L720,168 L632,258 L735,290 Z" fill={accent} />
          <path d="M510,290 L618,162 L672,184 L600,262 Z" fill={ground} opacity="0.45" />
          {/* Pedestal ring */}
          {[220, 340, 860, 980].map((x, i) => (
            <ellipse key={i} cx={x} cy={322 + (i % 2) * 14} rx="32" ry="9" fill={accent2} opacity="0.7" />
          ))}
        </g>
      );
    case 'pine_forest':
      return (
        <g>
          <path d="M0,265 L220,215 L480,255 L760,205 L1020,250 L1200,220 L1200,400 L0,400 Z" fill={ground2} />
          {[60, 145, 240, 350, 465, 580, 695, 810, 920, 1030, 1130].map((x, i) => {
            const topY = 95 + (i % 4) * 28;
            return (
              <g key={i} fill={i % 2 === 0 ? ground : ground2}>
                <polygon points={`${x},320 ${x + 36},${topY} ${x + 72},320`} />
                <polygon points={`${x + 8},250 ${x + 36},${topY - 25} ${x + 64},250`} />
              </g>
            );
          })}
          {/* Sunbeams cutting through woods */}
          <polygon points="480,0 590,0 710,330 560,330" fill={accent} opacity="0.16" />
        </g>
      );
    case 'meadow_field':
      return (
        <g>
          <circle cx="960" cy="95" r="46" fill={accent2} opacity="0.9" />
          <path d="M0,240 Q320,185 650,235 Q960,190 1200,232 L1200,400 L0,400 Z" fill={ground2} />
          <path d="M0,285 Q380,248 760,290 Q1000,265 1200,282 L1200,400 L0,400 Z" fill={ground} />
          {/* Tall grass & wildflower tufts */}
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i} transform={`translate(${45 + i * 74},${312 + (i % 3) * 14})`}>
              <line x1="0" y1="35" x2="-8" y2="0" stroke={accent} strokeWidth="3" />
              <line x1="0" y1="35" x2="8" y2="-4" stroke={accent2} strokeWidth="2.5" />
            </g>
          ))}
        </g>
      );
    case 'alpine_lake':
      return (
        <g>
          <path d="M0,220 L190,115 L370,195 L590,95 L810,188 L1010,112 L1200,195 L1200,245 L0,245 Z" fill={ground2} />
          <rect x="0" y="235" width="1200" height="165" fill={ground} />
          {[265, 295, 330, 365].map((y, i) => (
            <line key={i} x1={180 + i * 65} y1={y} x2={1020 - i * 65} y2={y} stroke={accent} strokeWidth="4" opacity={0.55 - i * 0.1} />
          ))}
        </g>
      );
    case 'fire_wall':
      return (
        <g>
          <path d="M0,305 L1200,305 L1200,400 L0,400 Z" fill={ground} />
          {Array.from({ length: 12 }).map((_, i) => {
            const x = i * 105;
            return (
              <path
                key={i}
                d={`M${x},315 Q${x + 30},${120 + (i % 3) * 35} ${x + 58},315 Z`}
                fill={i % 2 === 0 ? accent2 : accent}
                opacity="0.88"
              />
            );
          })}
          {[120, 310, 520, 740, 960].map((x, i) => (
            <polygon key={i} points={`${x},320 ${x + 18},185 ${x + 36},320`} fill={ground} />
          ))}
        </g>
      );
    case 'monkey_canopy':
      return (
        <g>
          <path d="M0,120 Q300,185 620,115 T1200,145" fill="none" stroke={ground} strokeWidth="24" />
          <path d="M0,280 Q400,220 820,275 T1200,245 L1200,400 L0,400 Z" fill={ground2} />
          {/* Glowing predator eye pairs */}
          {[[260, 175], [520, 155], [790, 185], [990, 165]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="7" fill={accent} />
              <circle cx={x + 24} cy={y} r="7" fill={accent} />
            </g>
          ))}
        </g>
      );
    case 'acid_mist':
      return (
        <g>
          <path d="M0,255 L260,180 L540,235 L860,165 L1200,230 L1200,400 L0,400 Z" fill={ground2} />
          {[190, 480, 770, 1040].map((x, i) => (
            <ellipse key={i} cx={x} cy={260 + (i % 2) * 26} rx="220" ry="52" fill={i % 2 === 0 ? accent : accent2} opacity="0.52" />
          ))}
          <rect x="0" y="315" width="1200" height="85" fill={ground} />
        </g>
      );
    case 'tidal_surge':
      return (
        <g>
          <path d="M0,285 Q240,85 520,165 Q680,210 740,285 L1200,285 L1200,400 L0,400 Z" fill={ground2} />
          <path d="M180,155 Q340,70 540,145 Q420,130 280,185 Z" fill={accent} opacity="0.92" />
          <path d="M0,315 Q300,280 600,315 T1200,305 L1200,400 L0,400 Z" fill={ground} />
        </g>
      );
    case 'dust_haboob':
      return (
        <g>
          <rect x="0" y="295" width="1200" height="105" fill={ground} />
          {/* Towering billowing haboob wall */}
          {[140, 320, 510, 710, 900].map((x, i) => (
            <circle key={i} cx={x} cy={210 - (i % 3) * 26} r={115 + (i % 2) * 28} fill={i % 2 === 0 ? accent2 : ground2} opacity="0.9" />
          ))}
          <line x1="0" y1="245" x2="1200" y2="215" stroke={accent} strokeWidth="4" strokeDasharray="48 22" opacity="0.55" />
        </g>
      );
    case 'tornado_funnel':
      return (
        <g>
          <rect x="0" y="305" width="1200" height="95" fill={ground} />
          <polygon points="410,0 790,0 640,315 560,315" fill={ground2} stroke={accent} strokeWidth="3" />
          {[65, 125, 185, 245].map((y, i) => (
            <ellipse key={i} cx="600" cy={y} rx={170 - i * 34} ry="14" fill="none" stroke={accent} strokeWidth="3" opacity="0.7" />
          ))}
        </g>
      );
    case 'mutt_pack':
    case 'tundra_stalkers':
    case 'jungle_panthers':
    case 'ruins_hounds':
      return (
        <g>
          <path d="M0,280 L300,240 L600,275 L900,230 L1200,270 L1200,400 L0,400 Z" fill={ground2} />
          {/* Bold geometric predator silhouettes + glowing eyes */}
          {[240, 560, 880].map((x, i) => (
            <g key={i} transform={`translate(${x},${245 + (i % 2) * 14})`}>
              <polygon points="-55,45 -35,-20 10,-28 45,-5 55,45" fill={ground} />
              <polygon points="-32,-20 -24,-42 -12,-22" fill={ground} />
              <polygon points="2,-24 12,-44 20,-20" fill={ground} />
              <circle cx="-12" cy="-10" r="5" fill={accent} />
              <circle cx="10" cy="-10" r="5" fill={accent} />
            </g>
          ))}
        </g>
      );
    case 'lizard_sewer':
      return (
        <g>
          {/* Arched subterranean tunnel */}
          <path d="M0,0 L1200,0 L1200,400 L0,400 Z M260,330 L260,165 A340,165 0 0,1 940,165 L940,330 Z" fill={ground} fillRule="evenodd" />
          <rect x="260" y="315" width="680" height="85" fill={ground2} />
          {[430, 590, 745].map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={245 + (i % 2) * 16} r="5.5" fill={accent} />
              <circle cx={x + 22} cy={245 + (i % 2) * 16} r="5.5" fill={accent} />
            </g>
          ))}
        </g>
      );
    case 'force_dome':
      return (
        <g>
          <rect x="0" y="305" width="1200" height="95" fill={ground} />
          <path d="M160,320 A440,295 0 0,1 1040,320" fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="6" />
          <path d="M260,320 A340,225 0 0,1 940,320" fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray="16 10" />
          <path d="M545,310 L605,220 L655,240 L620,285 L660,310 Z" fill={accent2} />
        </g>
      );
    case 'flooded_spire':
      return (
        <g>
          <path d="M530,245 L600,72 L670,245 Z" fill={accent} />
          <path d="M0,235 Q200,205 400,235 T800,230 T1200,235 L1200,400 L0,400 Z" fill={ground2} />
          <path d="M0,290 Q240,260 480,292 T960,286 T1200,292 L1200,400 L0,400 Z" fill={ground} />
          <line x1="200" y1="265" x2="1000" y2="265" stroke={accent2} strokeWidth="3" strokeDasharray="34 22" opacity="0.6" />
        </g>
      );
    case 'bird_swarm':
      return (
        <g>
          <path d="M0,305 L240,255 L520,288 L820,245 L1200,285 L1200,400 L0,400 Z" fill={ground} />
          {[[190, 110, 1.3], [330, 150, 1.0], [490, 95, 1.5], [630, 145, 1.4], [790, 105, 1.2], [950, 155, 1.1]].map(([x, y, s], i) => (
            <path key={i} transform={`translate(${x},${y}) scale(${s})`} d="M-28,6 Q-12,-14 0,-2 Q12,-14 28,6 Q12,-2 0,5 Q-12,-2 -28,6 Z" fill={ground} />
          ))}
        </g>
      );
    case 'polar_blizzard':
    case 'tundra_blizzard':
      return (
        <g>
          <path d="M0,275 L260,165 L520,245 L790,150 L1040,235 L1200,175 L1200,400 L0,400 Z" fill={ground2} />
          <path d="M555,295 L605,218 L655,295 Z" fill={accent} />
          {[80, 140, 200, 260].map((y, i) => (
            <line key={i} x1="0" y1={y} x2="1200" y2={y + 42} stroke={accent2} strokeWidth="4" strokeDasharray="44 26" opacity="0.65" />
          ))}
        </g>
      );
    case 'desert_arena':
    case 'desert_dunes':
      return (
        <g>
          <circle cx="880" cy="110" r="56" fill={accent} />
          <path d="M0,245 Q280,155 580,245 Q900,165 1200,240 L1200,400 L0,400 Z" fill={ground2} />
          <path d="M0,300 Q340,225 680,300 Q960,245 1200,295 L1200,400 L0,400 Z" fill={ground} />
        </g>
      );
    case 'desert_canyon':
    case 'desert_collapse':
      return (
        <g>
          <polygon points="0,80 320,80 410,275 490,340 0,340" fill={ground} />
          <polygon points="1200,90 860,90 770,270 700,340 1200,340" fill={ground2} />
          <rect x="0" y="330" width="1200" height="70" fill={ground} />
          {scene === 'desert_collapse' && (
            <g fill={accent}>
              <polygon points="520,210 565,235 535,275 495,250" />
              <polygon points="620,165 675,190 650,240 600,215" />
              <polygon points="565,285 625,295 610,335 550,320" />
            </g>
          )}
        </g>
      );
    case 'desert_oasis':
    case 'desert_mirage':
      return (
        <g>
          <path d="M0,255 Q600,220 1200,255 L1200,400 L0,400 Z" fill={ground} />
          <ellipse cx="600" cy="318" rx="340" ry="54" fill={accent2} />
          <ellipse cx="600" cy="318" rx="230" ry="30" fill={accent} opacity="0.65" />
          {[280, 910].map((x, i) => (
            <g key={i} transform={`translate(${x},275)`}>
              <rect x="-7" y="-115" width="14" height="115" fill={ground2} />
              <path d="M0,-115 Q-55,-145 -80,-95 Q-30,-115 0,-115 Z" fill={accent} />
              <path d="M0,-115 Q55,-145 80,-95 Q30,-115 0,-115 Z" fill={accent} />
            </g>
          ))}
        </g>
      );
    case 'desert_sandstorm':
    case 'desert_solar':
      return (
        <g>
          <circle cx="600" cy="135" r={scene === 'desert_solar' ? 92 : 52} fill={accent} />
          {scene === 'desert_solar' &&
            Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              return <line key={i} x1={600 + Math.cos(a) * 105} y1={135 + Math.sin(a) * 105} x2={600 + Math.cos(a) * 210} y2={135 + Math.sin(a) * 210} stroke={accent2} strokeWidth="6" />;
            })}
          <path d="M0,265 Q300,210 600,265 T1200,255 L1200,400 L0,400 Z" fill={ground} />
        </g>
      );
    case 'desert_geyser':
    case 'tundra_cryo_geyser':
      return (
        <g>
          <rect x="0" y="285" width="1200" height="115" fill={ground} />
          {[280, 600, 920].map((x, i) => (
            <polygon key={i} points={`${x - 52},300 ${x},${45 + (i % 2) * 45} ${x + 52},300`} fill={i === 1 ? accent : accent2} opacity="0.88" />
          ))}
        </g>
      );
    case 'desert_scorpions':
    case 'desert_sandworms':
      return (
        <g>
          <path d="M0,275 Q300,220 600,275 T1200,265 L1200,400 L0,400 Z" fill={ground} />
          <path d="M430,335 Q490,95 600,120 Q710,95 770,335 Z" fill={ground2} stroke={accent} strokeWidth="5" />
          <circle cx="600" cy="215" r="56" fill={ground} stroke={accent2} strokeWidth="4" />
        </g>
      );
    case 'desert_sinkhole':
    case 'tundra_crevasse':
      return (
        <g>
          <polygon points="0,245 450,245 535,400 0,400" fill={ground} />
          <polygon points="1200,245 750,245 665,400 1200,400" fill={ground} />
          <polygon points="450,245 750,245 665,400 535,400" fill={ground2} />
          <polyline points="450,245 510,305 535,400" fill="none" stroke={accent} strokeWidth="4" />
          <polyline points="750,245 690,305 665,400" fill="none" stroke={accent} strokeWidth="4" />
        </g>
      );
    case 'desert_lightning':
    case 'ruins_arc':
      return (
        <g>
          <rect x="0" y="295" width="1200" height="105" fill={ground} />
          {[320, 600, 880].map((x, i) => (
            <polyline key={i} points={`${x},0 ${x - 36},110 ${x + 24},145 ${x - 28},295`} fill="none" stroke={i === 1 ? accent : accent2} strokeWidth="7" />
          ))}
        </g>
      );
    case 'tundra_arena':
    case 'tundra_taiga':
    case 'tundra_glacier':
    case 'tundra_ice_crack':
    case 'tundra_avalanche':
    case 'tundra_cryo':
    case 'tundra_aurora':
      return (
        <g>
          {scene === 'tundra_aurora' && (
            <path d="M0,125 Q300,35 600,115 T1200,95 L1200,185 Q900,115 600,175 T0,180 Z" fill={accent} opacity="0.52" />
          )}
          <path d="M0,255 L200,125 L410,235 L640,105 L860,225 L1060,135 L1200,225 L1200,400 L0,400 Z" fill={ground2} />
          <path d="M0,305 L320,265 L640,310 L960,260 L1200,300 L1200,400 L0,400 Z" fill={ground} />
          {scene === 'tundra_ice_crack' && (
            <polyline points="180,320 420,285 590,340 830,280 1040,335" fill="none" stroke={accent} strokeWidth="5" />
          )}
        </g>
      );
    case 'jungle_arena':
    case 'jungle_canopy':
    case 'jungle_marsh':
    case 'jungle_river':
    case 'jungle_monsoon':
    case 'jungle_spores':
    case 'jungle_vines':
    case 'jungle_wildfire':
    case 'jungle_piranha':
    case 'jungle_ants':
      return (
        <g>
          <path d="M0,255 Q300,195 600,255 T1200,245 L1200,400 L0,400 Z" fill={ground2} />
          {[100, 260, 440, 760, 940, 1100].map((x, i) => (
            <g key={i}>
              <rect x={x - 16} y="95" width="32" height="230" fill={ground} />
              <circle cx={x} cy="105" r="76" fill={ground2} />
            </g>
          ))}
          {(scene === 'jungle_spores' || scene === 'jungle_ants' || scene === 'jungle_wildfire') &&
            Array.from({ length: 14 }).map((_, i) => (
              <circle key={i} cx={95 + i * 82} cy={145 + (i % 4) * 48} r={8 + (i % 3) * 4} fill={i % 2 === 0 ? accent : accent2} opacity="0.85" />
            ))}
          <rect x="0" y="315" width="1200" height="85" fill={ground} />
        </g>
      );
    default:
      // Urban Ruins suite
      return (
        <g>
          {[45, 140, 245, 360, 480, 610, 735, 860, 980, 1095].map((x, i) => {
            const h = 125 + ((i * 47) % 155);
            return (
              <g key={i}>
                <rect x={x} y={325 - h} width="74" height={h + 75} fill={i % 2 === 0 ? ground : ground2} />
                <rect x={x + 12} y={345 - h} width="14" height="18" fill={accent} opacity="0.65" />
                <rect x={x + 42} y={345 - h} width="14" height="18" fill={accent2} opacity="0.45" />
              </g>
            );
          })}
          {scene === 'ruins_drones' &&
            [300, 600, 900].map((x, i) => (
              <g key={i}>
                <polygon points={`${x},130 ${x - 85},330 ${x + 85},330`} fill={accent} opacity="0.24" />
                <ellipse cx={x} cy="122" rx="34" ry="12" fill={ground} stroke={accent2} strokeWidth="3" />
              </g>
            ))}
          {scene === 'ruins_demolition' && (
            <circle cx="600" cy="245" r="115" fill={accent2} opacity="0.85" />
          )}
        </g>
      );
  }
}

export const SpecialAndClassicVectorBanner: React.FC<{
  bannerKey: string;
  isNight?: boolean;
}> = ({ bannerKey, isNight = false }) => {
  const spec = VECTOR_SPECS[bannerKey];
  if (!spec) return null;
  const gradId = `vec_sky_${bannerKey.replace(/[^a-zA-Z0-9]/g, '_')}`;
  return (
    <svg
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={spec.skyTop} />
          <stop offset="55%" stopColor={spec.skyMid} />
          <stop offset="100%" stopColor={spec.skyBot} />
        </linearGradient>
      </defs>
      <rect width="1200" height="400" fill={`url(#${gradId})`} />
      {renderSceneArt(spec)}
      {isNight && <rect width="1200" height="400" fill="#050914" opacity="0.42" />}
    </svg>
  );
};
