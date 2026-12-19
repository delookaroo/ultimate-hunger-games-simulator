import type { ArenaThemeId } from '../types';
import type { ArenaThemeDef } from '../arenaThemes';
import type { SiteThemeDefinition } from '../siteThemes';
import type { BuiltMegaBiome, MegaBiomeBannerConfig, MegaBannerSceneSpec } from './biomeBuilder';
import { MEGA_BIOMES_PART_1 } from './megaBiomesPart1';
import { MEGA_BIOMES_PART_2 } from './megaBiomesPart2';
import { MEGA_BIOMES_PART_3 } from './megaBiomesPart3';

export const ALL_MEGA_BIOMES: BuiltMegaBiome[] = [
  ...MEGA_BIOMES_PART_1,
  ...MEGA_BIOMES_PART_2,
  ...MEGA_BIOMES_PART_3,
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

export const MEGA_BIOME_BANNER_KEY_SET = new Set<string>(MEGA_BIOME_BANNER_KEYS);
