import type { ArenaThemeId } from '../types';
import type { ArenaThemeDef } from '../arenaThemes';
import type { SiteThemeDefinition } from '../siteThemes';
import type { BuiltMegaBiome, MegaBiomeBannerConfig, MegaBannerSceneSpec } from './biomeBuilder';
import { MEGA_BIOMES_PART_1 } from './megaBiomesPart1';
import { MEGA_BIOMES_PART_2 } from './megaBiomesPart2';
import { MEGA_BIOMES_PART_3 } from './megaBiomesPart3';
import { CAPITOL_AND_FRANCHISE_BIOMES } from './capitolAndFranchiseBiomes';
import { MIDDLE_EARTH_BIOMES } from './middleEarthBiomes';
import { GENRE_FANTASY_BIOMES } from './genreFantasyBiomes';
import { EXPANSION_WAVE_2_BIOMES } from './expansionWave2Biomes';
import { CLASSIC_HUNGER_GAMES_MEGA_BIOMES } from '../hungerGamesClassicBiomes';
import { WILLY_WONKA_MEGA_BIOME } from '../wonkaSystem';
import { LABYRINTH_MEGA_BIOME } from '../labyrinthSystem';
import { HADLEYS_HOPE_MEGA_BIOME } from '../alienBiomesSystem';
import { PREDATOR_JUNGLE_MEGA_BIOME, AVP_PYRAMID_MEGA_BIOME } from '../predatorBiomesSystem';

export const ALL_MEGA_BIOMES: BuiltMegaBiome[] = [
  ...MEGA_BIOMES_PART_1,
  ...MEGA_BIOMES_PART_2,
  ...MEGA_BIOMES_PART_3,
  ...CAPITOL_AND_FRANCHISE_BIOMES,
  ...MIDDLE_EARTH_BIOMES,
  ...GENRE_FANTASY_BIOMES,
  ...EXPANSION_WAVE_2_BIOMES,
  ...CLASSIC_HUNGER_GAMES_MEGA_BIOMES,
  WILLY_WONKA_MEGA_BIOME,
  LABYRINTH_MEGA_BIOME,
  HADLEYS_HOPE_MEGA_BIOME,
  PREDATOR_JUNGLE_MEGA_BIOME,
  AVP_PYRAMID_MEGA_BIOME,
];

export const MEGA_ARENA_THEMES: Record<string, ArenaThemeDef> = {};
export const MEGA_WEAPON_OVERRIDES: Record<string, Partial<Record<string, string | string[]>>> = {};
export const MEGA_ARMOR_OVERRIDES: Record<string, Partial<Record<string, string>>> = {};
export const MEGA_SITE_THEMES: SiteThemeDefinition[] = [];
export const MEGA_BANNER_CONFIGS: Record<string, MegaBiomeBannerConfig> = {};
export const MEGA_BANNER_SCENES: Record<
  string,
  { biomeId: ArenaThemeId; biomeName: string; backdrop: MegaBiomeBannerConfig['backdrop']; scene: MegaBannerSceneSpec }
> = {};
export const MEGA_BIOME_BANNER_KEYS: string[] = [];

for (const built of ALL_MEGA_BIOMES) {
  const id = built.themeDef.id;
  MEGA_ARENA_THEMES[id] = built.themeDef;
  MEGA_WEAPON_OVERRIDES[id] = built.weaponOverrides;
  MEGA_ARMOR_OVERRIDES[id] = built.armorOverrides;
  MEGA_SITE_THEMES.push(built.siteTheme);
  MEGA_BANNER_CONFIGS[id] = built.bannerConfig;
  for (const [key, scene] of Object.entries(built.bannerConfig.scenes)) {
    MEGA_BANNER_SCENES[key] = {
      biomeId: id,
      biomeName: built.bannerConfig.biomeName,
      backdrop: built.bannerConfig.backdrop,
      scene,
    };
    MEGA_BIOME_BANNER_KEYS.push(key);
  }
}

// Register Catching Fire Quarter Quell weapon & armor overrides for Clockwork Archipelago
MEGA_WEAPON_OVERRIDES['archipelago'] = {
  spear: 'arch_finnick_trident',
  trident: 'arch_finnick_trident',
  javelin: 'arch_finnick_trident',
  battleaxe: 'arch_johanna_axe',
  throwing_axes: 'arch_johanna_axe',
  bow: 'arch_katniss_bow',
  crossbow: 'arch_mags_harpoon',
  daggers: 'arch_wire_garrote',
  knife: 'arch_coral_machete',
  shortsword: 'arch_coral_machete',
  longsword: 'arch_coral_machete',
  rapier: 'arch_coral_machete',
  sickle: 'arch_coral_machete',
  mace: 'arch_bamboo_spear',
};
MEGA_ARMOR_OVERRIDES['archipelago'] = {
  padded: 'arch_flotation_suit',
  leather: 'arch_camo_cloak',
  chainmail: 'arch_reef_scale_vest',
  kevlar: 'arch_reef_scale_vest',
};

// Register dedicated Godzilla vs. Kaiju Clash & Kaiju Arrival banners into Godzilla's biome scenes
export const GODZILLA_KAIJU_BANNER_META: Array<{ id: string; name: string; accent: string; accent2: string }> = [
  { id: 'ghidorah', name: 'King Ghidorah', accent: '#FACC15', accent2: '#F59E0B' },
  { id: 'mothra', name: 'Mothra', accent: '#F59E0B', accent2: '#38BDF8' },
  { id: 'mechagodzilla', name: 'Mechagodzilla', accent: '#94A3B8', accent2: '#EF4444' },
  { id: 'rodan', name: 'Rodan', accent: '#EA580C', accent2: '#FACC15' },
  { id: 'anguirus', name: 'Anguirus', accent: '#A16207', accent2: '#FB923C' },
  { id: 'gigan', name: 'Gigan', accent: '#22C55E', accent2: '#EF4444' },
  { id: 'king_kong', name: 'King Kong', accent: '#B45309', accent2: '#38BDF8' },
  { id: 'hedorah', name: 'Hedorah', accent: '#84CC16', accent2: '#A855F7' },
  { id: 'biollante', name: 'Biollante', accent: '#16A34A', accent2: '#F97316' },
];

const gzConfig = MEGA_BANNER_CONFIGS['godzilla_tokyo'];
if (gzConfig) {
  const extraGodzillaScenes: MegaBannerSceneSpec[] = [];
  GODZILLA_KAIJU_BANNER_META.forEach((k, idx) => {
    extraGodzillaScenes.push({
      key: `mb_godzilla_tokyo_ev_arrival_${k.id}`,
      label: `Kaiju Arrival: ${k.name}`,
      category: 'event',
      motif: 'apex_pack',
      skyTop: '#070B16',
      skyMid: '#131D36',
      skyBot: '#1F2F4F',
      accent: k.accent,
      accent2: k.accent2,
      ground: '#111827',
      seed: 910 + idx * 7,
    });
    extraGodzillaScenes.push({
      key: `mb_godzilla_tokyo_ev_vs_${k.id}`,
      label: `Godzilla vs. ${k.name}`,
      category: 'event',
      motif: 'storm_lightning',
      skyTop: '#060916',
      skyMid: '#181430',
      skyBot: '#3B1824',
      accent: '#38BDF8',
      accent2: k.accent,
      ground: '#111827',
      seed: 950 + idx * 11,
    });
  });

  for (const scene of extraGodzillaScenes) {
    gzConfig.scenes[scene.key] = scene;
    MEGA_BANNER_SCENES[scene.key] = {
      biomeId: 'godzilla_tokyo',
      biomeName: gzConfig.biomeName,
      backdrop: gzConfig.backdrop,
      scene,
    };
    MEGA_BIOME_BANNER_KEYS.push(scene.key);
  }
}

// Register the 5th extra Real-World Zion Docklands banner for The Matrix: Simulated City
const matrixConfig = MEGA_BANNER_CONFIGS['matrix_construct'];
if (matrixConfig) {
  const zionScene: MegaBannerSceneSpec = {
    key: 'mb_matrix_construct_zion_real_world',
    label: 'The Real World: Zion Docklands',
    category: 'location',
    motif: 'hub_citadel',
    skyTop: '#070A10',
    skyMid: '#131D2B',
    skyBot: '#29221A',
    accent: '#38BDF8',
    accent2: '#F59E0B',
    ground: '#0B0F17',
    seed: 1999,
  };
  matrixConfig.scenes[zionScene.key] = zionScene;
  MEGA_BANNER_SCENES[zionScene.key] = {
    biomeId: 'matrix_construct',
    biomeName: matrixConfig.biomeName,
    backdrop: matrixConfig.backdrop,
    scene: zionScene,
  };
  MEGA_BIOME_BANNER_KEYS.push(zionScene.key);
}

export const MEGA_BIOME_BANNER_KEY_SET = new Set<string>(MEGA_BIOME_BANNER_KEYS);
