import { ArenaThemeId, LocationId } from './types';

export interface ArenaThemeDef {
  id: ArenaThemeId;
  name: string;
  tagline: string;
  description: string;
  locationLabels: Record<LocationId, string>;
  accentHex: string;
  /** CSS filter/tint applied to classic region photography when theme doesn't override per-region image */
  dayOverlayTint: string;
  nightOverlayTint: string;
  /** Subtle thematic multipliers applied on top of configured weather percentages (0% stays 0%) */
  weatherMultipliers: {
    rain: number;
    heatwave: number;
    freezing: number;
    fog: number;
  };
}

export const ARENA_THEMES: Record<ArenaThemeId, ArenaThemeDef> = {
  classic: {
    id: 'classic',
    name: 'Classic Temperate Arena',
    tagline: 'Forests, meadows, and clear waters',
    description:
      'The traditional balanced Capitol arena featuring dense pine woods, open fields, a central Cornucopia clearing, and a broad lake.',
    locationLabels: {
      cornucopia: 'The Cornucopia',
      forest: 'The Forest',
      field: 'The Field',
      lake: 'The Lake',
    },
    accentHex: '#D4A843',
    dayOverlayTint: 'rgba(0,0,0,0)',
    nightOverlayTint: 'rgba(0,0,0,0)',
    weatherMultipliers: { rain: 1, heatwave: 1, freezing: 1, fog: 1 },
  },
  desert: {
    id: 'desert',
    name: 'Scorching Desert Wasteland',
    tagline: 'Red canyons, alkali flats, and blistering heat',
    description:
      'An unforgiving sun-bleached canyon basin where blistering heatwaves strike twice as often and rain is scarce.',
    locationLabels: {
      cornucopia: 'Sun-Bleached Cornucopia',
      forest: 'Red Rock Canyon',
      field: 'The Alkali Flats',
      lake: 'Mirage Oasis',
    },
    accentHex: '#E07A38',
    dayOverlayTint: 'rgba(180, 92, 24, 0.20)',
    nightOverlayTint: 'rgba(88, 36, 18, 0.22)',
    weatherMultipliers: { rain: 0.45, heatwave: 2.0, freezing: 1.2, fog: 0.5 },
  },
  tundra: {
    id: 'tundra',
    name: 'Frozen Tundra',
    tagline: 'Frostpine woods, glacial flats, and subzero nights',
    description:
      'A subarctic arena wrapped in frost and ice where freezing nights strike twice as often and campfires mean survival.',
    locationLabels: {
      cornucopia: 'Frost-Rimed Cornucopia',
      forest: 'Frostpine Woods',
      field: 'Glacial Tundra',
      lake: 'The Frozen Lake',
    },
    accentHex: '#6CB8E6',
    dayOverlayTint: 'rgba(64, 130, 186, 0.18)',
    nightOverlayTint: 'rgba(20, 56, 98, 0.28)',
    weatherMultipliers: { rain: 0.75, heatwave: 0.2, freezing: 2.2, fog: 1.3 },
  },
  jungle: {
    id: 'jungle',
    name: 'Tropical Jungle',
    tagline: 'Emerald canopy, sunken marshes, and monsoon storms',
    description:
      'A steamy equatorial rainforest drenched in frequent torrential rains, blinding canopy fog, and thick humid heat.',
    locationLabels: {
      cornucopia: 'Overgrown Cornucopia',
      forest: 'The Emerald Canopy',
      field: 'The Sunken Marsh',
      lake: 'Lagoon Basin',
    },
    accentHex: '#3EB87A',
    dayOverlayTint: 'rgba(18, 102, 56, 0.18)',
    nightOverlayTint: 'rgba(10, 54, 34, 0.26)',
    weatherMultipliers: { rain: 1.85, heatwave: 1.35, freezing: 0.15, fog: 1.75 },
  },
  ruins: {
    id: 'ruins',
    name: 'Shattered Urban Ruins',
    tagline: 'Collapsed towers, rubble wastes, and ash-gray skies',
    description:
      'The decaying skeleton of a forgotten metropolis turned arena—crumbling viaducts, overcast storms, and treacherous fog.',
    locationLabels: {
      cornucopia: 'Capitol Plaza Cornucopia',
      forest: 'Collapsed District',
      field: 'The Rubble Wastes',
      lake: 'Flooded Reservoir',
    },
    accentHex: '#A79986',
    dayOverlayTint: 'rgba(42, 46, 52, 0.24)',
    nightOverlayTint: 'rgba(18, 20, 26, 0.30)',
    weatherMultipliers: { rain: 1.25, heatwave: 0.85, freezing: 1.15, fog: 1.5 },
  },
};

export const ARENA_THEME_LIST: ArenaThemeDef[] = [
  ARENA_THEMES.classic,
  ARENA_THEMES.desert,
  ARENA_THEMES.tundra,
  ARENA_THEMES.jungle,
  ARENA_THEMES.ruins,
];

export function getArenaTheme(themeId?: ArenaThemeId): ArenaThemeDef {
  if (themeId && ARENA_THEMES[themeId]) {
    return ARENA_THEMES[themeId];
  }
  return ARENA_THEMES.classic;
}

export function getThemeLocationLabel(
  themeId: ArenaThemeId | undefined,
  location: LocationId
): string {
  return getArenaTheme(themeId).locationLabels[location];
}
