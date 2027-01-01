import {
  ArenaThemeId,
  SimulationConfig,
  TributesPerDistrict,
  getDefaultDonationThreshold,
  getDefaultSimulationConfig,
} from './types';

export type GamePresetCategory =
  | 'standard'
  | 'combat'
  | 'drama'
  | 'specialty'
  | 'holiday';

export interface GamePresetDef {
  id: string;
  name: string;
  tagline: string;
  category: GamePresetCategory;
  badgeText?: string;
  recommendedBiome?: ArenaThemeId | 'random';
  buildConfig: (
    tributesPerDistrict: TributesPerDistrict,
    currentConfig?: SimulationConfig
  ) => SimulationConfig;
}

export const GAME_PRESET_CATEGORY_LABELS: Record<GamePresetCategory, string> = {
  standard: 'Default',
  combat: 'Combat & Chaos',
  drama: 'Drama & Storytelling',
  specialty: 'Classic & Specialty',
  holiday: 'Holiday Presets',
};

export const GAME_PRESET_CATEGORIES: { id: GamePresetCategory; label: string }[] = [
  { id: 'standard', label: GAME_PRESET_CATEGORY_LABELS.standard },
  { id: 'combat', label: GAME_PRESET_CATEGORY_LABELS.combat },
  { id: 'drama', label: GAME_PRESET_CATEGORY_LABELS.drama },
  { id: 'specialty', label: GAME_PRESET_CATEGORY_LABELS.specialty },
  { id: 'holiday', label: GAME_PRESET_CATEGORY_LABELS.holiday },
];

function mergePreset(
  tributesPerDistrict: TributesPerDistrict,
  presetId: string,
  overrides: Partial<SimulationConfig>,
  currentConfig?: SimulationConfig
): SimulationConfig {
  const base = getDefaultSimulationConfig(tributesPerDistrict);
  const preGameTrainingEnabled =
    overrides.preGameTrainingEnabled ?? base.preGameTrainingEnabled ?? false;
  const defaultDonation = getDefaultDonationThreshold(
    tributesPerDistrict,
    preGameTrainingEnabled
  );
  return {
    ...base,
    // Preserve user's custom pre-game relationships/teams setup if already configured
    preGameRelationshipsEnabled: currentConfig?.preGameRelationshipsEnabled ?? base.preGameRelationshipsEnabled,
    preGameRelations: currentConfig?.preGameRelations ?? base.preGameRelations,
    customStartingTeamsEnabled: currentConfig?.customStartingTeamsEnabled ?? base.customStartingTeamsEnabled,
    customStartingTeams: currentConfig?.customStartingTeams ?? base.customStartingTeams,
    donationThreshold: defaultDonation,
    ...overrides,
    activePresetId: presetId,
  };
}

export const GAME_PRESETS: GamePresetDef[] = [
  // Standard
  {
    id: 'standard_default',
    name: 'Standard Default',
    tagline: 'Balanced official Hunger Games ruleset & Classic Temperate Arena',
    category: 'standard',
    recommendedBiome: 'classic',
    buildConfig: (tpd, cur) =>
      mergePreset(tpd, 'standard_default', {
        arenaThemeId: 'classic',
        arenaThemeSelection: 'classic',
      }, cur),
  },

  // Combat & Chaos (5)
  {
    id: 'bloodbath_blitz',
    name: 'Bloodbath Blitz',
    tagline: 'Fast, brutal games: heavy encounters, abundant gear, small teams & early Finale',
    category: 'combat',
    badgeText: 'Fast',
    buildConfig: (tpd, cur) => {
      const base = getDefaultSimulationConfig(tpd);
      return mergePreset(
        tpd,
        'bloodbath_blitz',
        {
          tributeEncounterChance: 25,
          weaponSpawns: Math.min(48, Math.round(base.weaponSpawns * 1.5)),
          armorSpawns: Math.min(48, Math.round(base.armorSpawns * 1.5)),
          teamSizeCap: 2,
          capitolBountyOdds: 'high',
          criticalInjuryLimit: 2,
          finalEventTriggerMode: 'tributes_6',
        },
        cur
      );
    },
  },
  {
    id: 'no_alliances',
    name: 'No Alliances',
    tagline: 'Every tribute for themselves — solo survival, zero teams, pure 1v1 duels',
    category: 'combat',
    badgeText: 'Solo',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'no_alliances',
        {
          teamSizeCap: 1,
          teamOddsMultiplier: 0,
          persuasionRateMultiplier: 0.25,
          tributeEncounterChance: 15,
          capitolBountyOdds: 'high',
        },
        cur
      ),
  },
  {
    id: 'faction_warfare',
    name: 'Faction Warfare',
    tagline: 'Mega-alliances up to 12 strong clashing in massive squad-vs-squad wars',
    category: 'combat',
    badgeText: 'Squads',
    buildConfig: (tpd, cur) => {
      const base = getDefaultSimulationConfig(tpd);
      return mergePreset(
        tpd,
        'faction_warfare',
        {
          teamSizeCap: 12,
          teamOddsMultiplier: 5,
          persuasionRateMultiplier: 4,
          betrayalRateMultiplier: 1,
          weaponSpawns: Math.min(48, Math.round(base.weaponSpawns * 1.25)),
          armorSpawns: Math.min(48, Math.round(base.armorSpawns * 1.25)),
        },
        cur
      );
    },
  },
  {
    id: 'bare_hands_survival',
    name: 'Bare Hands & Survival',
    tagline: 'Scarcity mode: almost no weapons, no sponsors, harsh weather & unhealable wounds',
    category: 'combat',
    badgeText: 'Hardcore',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'bare_hands_survival',
        {
          weaponSpawns: 0,
          armorSpawns: 0,
          donationThreshold: null,
          starvationDeathEnabled: true,
          dehydrationDeathEnabled: true,
          healingCriticalInjuriesEnabled: false,
          weatherEventChance: 25,
          predatorMultiplier: 2,
          biomeTwistIntensity: 'intense',
        },
        cur
      ),
  },
  {
    id: 'gamemakers_nightmare',
    name: "Gamemaker's Nightmare",
    tagline: 'Maximum spectacle: relentless arena disasters, Blood Moons, apex beasts & bounties',
    category: 'combat',
    badgeText: 'Chaos',
    recommendedBiome: 'volcano',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'gamemakers_nightmare',
        {
          eventChance: 30,
          biomeTwistIntensity: 'intense',
          weatherEventChance: 25,
          bloodMoonOverride: 'frequent',
          predatorMultiplier: 3,
          capitolBountyOdds: 'frequent',
          randomEncounterChance: 20,
        },
        cur
      ),
  },
  {
    id: 'bare_knuckle_brawl',
    name: 'Bare-Knuckle Brawl',
    tagline: 'Pure stripped-back hand-to-hand combat: zero weapons, zero armor, zero sponsors or events',
    category: 'combat',
    badgeText: 'Fists Only',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'bare_knuckle_brawl',
        {
          noWeaponsOrArmor: true,
          autoScaleGearSpawns: false,
          weaponSpawns: 0,
          armorSpawns: 0,
          eventChance: 0,
          weatherEventChance: 0,
          bloodMoonOverride: 'off',
          predatorMultiplier: 0,
          biomeTwistIntensity: 'off',
          donationThreshold: null,
          capitolBountyOdds: 'off',
          tributeEncounterChance: 20,
          teamSizeCap: 2,
          teamOddsMultiplier: 0.5,
        },
        cur
      ),
  },
  {
    id: 'maximum_chaos',
    name: 'Maximum Overdrive Chaos',
    tagline: 'As over-the-top and unhinged as possible: constant disasters, max gear, Blood Moons, Nightlock & wild drama',
    category: 'combat',
    badgeText: 'Unhinged',
    recommendedBiome: 'random',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'maximum_chaos',
        {
          arenaThemeSelection: 'random',
          preGameTrainingEnabled: true,
          trainingRelationshipsEnabled: true,
          trainingInterviewsEnabled: true,
          trainingScoreVariance: 'wild',
          autoScaleGearSpawns: false,
          weaponSpawns: 48,
          armorSpawns: 32,
          eventChance: 45,
          randomEncounterChance: 30,
          tributeEncounterChance: 25,
          weatherEventChance: 35,
          thunderstormChance: 45,
          bloodMoonOverride: 'frequent',
          predatorMultiplier: 5,
          biomeTwistIntensity: 'intense',
          capitolBountyOdds: 'frequent',
          romanceRateMultiplier: 8,
          horninessChance: 80,
          affairsAndPolyculesMode: 'affairs_and_polycules',
          betrayalRateMultiplier: 10,
          teamOddsMultiplier: 4,
          persuasionRateMultiplier: 5,
          nightlockForAll: true,
          donationThreshold: 40,
          criticalInjuryLimit: 2,
          finalEventTriggerMode: 'tributes_6',
        },
        cur
      ),
  },

  // Drama & Storytelling (4)
  {
    id: 'capitol_soap_opera',
    name: 'Capitol Soap Opera',
    tagline: 'High drama: Training & Interviews, wild romances, secret affairs & explosive betrayals',
    category: 'drama',
    badgeText: 'Drama',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'capitol_soap_opera',
        {
          preGameTrainingEnabled: true,
          trainingRelationshipsEnabled: true,
          trainingInterviewsEnabled: true,
          romanceRateMultiplier: 6,
          horninessChance: 70,
          affairsAndPolyculesMode: 'affairs_and_polycules',
          betrayalRateMultiplier: 6,
          donationThreshold: Math.max(40, getDefaultDonationThreshold(tpd, true) - 20),
          predatorMultiplier: 0.5,
          eventChance: 5,
        },
        cur
      ),
  },
  {
    id: 'backstabbers_traitors',
    name: 'Backstabbers & Traitors',
    tagline: 'Paranoia mode: alliances form fast, Nightlock is everywhere, and everyone turns traitor',
    category: 'drama',
    badgeText: 'Paranoia',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'backstabbers_traitors',
        {
          teamOddsMultiplier: 3,
          betrayalRateMultiplier: 9,
          hatredMechanicsEnabled: true,
          nightlockForAll: true,
          capitolBountyOdds: 'high',
          persuasionRateMultiplier: 2,
        },
        cur
      ),
  },
  {
    id: 'star_crossed_lovers',
    name: 'Star-Crossed Lovers',
    tagline: 'Loyal bonds: frequent true romances, zero cheating, rare betrayal & tragic devotion',
    category: 'drama',
    badgeText: 'Romance',
    recommendedBiome: 'archipelago',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'star_crossed_lovers',
        {
          romanceRateMultiplier: 5,
          affairsAndPolyculesMode: 'off',
          betrayalRateMultiplier: 0.5,
          persuasionRateMultiplier: 3,
          donationThreshold: Math.max(40, getDefaultDonationThreshold(tpd, false) - 15),
        },
        cur
      ),
  },
  {
    id: 'full_broadcast_season',
    name: 'Full Broadcast Season',
    tagline: 'Prestige Capitol production: Training, Interviews, Wild scores, Bounties & Final 4 climax',
    category: 'drama',
    badgeText: 'Prestige',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'full_broadcast_season',
        {
          preGameTrainingEnabled: true,
          trainingRelationshipsEnabled: true,
          trainingInterviewsEnabled: true,
          trainingScoreVariance: 'wild',
          capitolBountyOdds: 'high',
          finalEventTriggerMode: 'tributes_4',
          biomeTwistIntensity: 'standard',
        },
        cur
      ),
  },

  // Classic & Specialty (4)
  {
    id: 'pure_canon',
    name: 'Pure Canon (74th Games)',
    tagline: 'Classic Temperate Arena, Pre-Game Training, grounded survival & zero Blood Moons',
    category: 'specialty',
    badgeText: 'Canon',
    recommendedBiome: 'classic',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'pure_canon',
        {
          arenaThemeId: 'classic',
          arenaThemeSelection: 'classic',
          preGameTrainingEnabled: true,
          trainingRelationshipsEnabled: true,
          trainingInterviewsEnabled: true,
          teamSizeCap: 5,
          romanceRateMultiplier: 2,
          betrayalRateMultiplier: 2,
          bloodMoonOverride: 'off',
          nightlockForAll: false,
          biomeTwistIntensity: 'standard',
        },
        cur
      ),
  },
  {
    id: 'all_stars_quarter_quell',
    name: 'All-Stars Quarter Quell',
    tagline: 'Victor Quell enabled with auto-rivalries, Clockwork Archipelago & intense twists',
    category: 'specialty',
    badgeText: 'Victors',
    recommendedBiome: 'archipelago',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'all_stars_quarter_quell',
        {
          arenaThemeId: 'archipelago',
          arenaThemeSelection: 'archipelago',
          victorQuellEnabled: true,
          pastGameRelationshipsEnabled: true,
          preGameTrainingEnabled: true,
          trainingRelationshipsEnabled: true,
          trainingInterviewsEnabled: true,
          biomeTwistIntensity: 'intense',
          capitolBountyOdds: 'high',
          eventChance: 20,
        },
        cur
      ),
  },
  {
    id: 'blood_moon_apocalypse',
    name: 'Blood Moon Apocalypse',
    tagline: 'Endless crimson nights, feral apex predators, soaring betrayals & fragile survival',
    category: 'specialty',
    badgeText: 'Horror',
    recommendedBiome: 'moor',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'blood_moon_apocalypse',
        {
          arenaThemeId: 'moor',
          arenaThemeSelection: 'moor',
          bloodMoonOverride: 'frequent',
          predatorMultiplier: 3,
          betrayalRateMultiplier: 6,
          criticalInjuryLimit: 2,
          weatherEventChance: 20,
        },
        cur
      ),
  },
  {
    id: 'low_tech_ironman',
    name: 'Low-Tech Ironman',
    tagline: 'Pure skill: zero arena events, weather hazards, predators, or sponsors — only combat & wits',
    category: 'specialty',
    badgeText: 'Pure Skill',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'low_tech_ironman',
        {
          eventChance: 0,
          weatherEventChance: 0,
          bloodMoonOverride: 'off',
          predatorMultiplier: 0,
          donationThreshold: null,
          biomeTwistIntensity: 'off',
          capitolBountyOdds: 'off',
          tributeEncounterChance: 15,
        },
        cur
      ),
  },

  // Holiday Presets (8) — paired with their bespoke holiday & celebratory biomes!
  {
    id: 'holiday_new_years',
    name: "New Year's Eve Gala",
    tagline: 'Roaring Twenties Champagne Skyline with Pre-Game Training, glittering galas & high bounties',
    category: 'holiday',
    badgeText: 'Jan 1',
    recommendedBiome: 'roaring_twenties',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_new_years',
        {
          arenaThemeId: 'roaring_twenties',
          arenaThemeSelection: 'roaring_twenties',
          preGameTrainingEnabled: true,
          donationThreshold: getDefaultDonationThreshold(tpd, true),
          eventChance: 15,
          capitolBountyOdds: 'high',
          biomeTwistIntensity: 'standard',
        },
        cur
      ),
  },
  {
    id: 'holiday_valentines',
    name: "Valentine's Day",
    tagline: 'Rose-Thorn Château & Hedge Labyrinth with soaring romances, passion & persuasion',
    category: 'holiday',
    badgeText: 'Feb 14',
    recommendedBiome: 'rose_chateau',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_valentines',
        {
          arenaThemeId: 'rose_chateau',
          arenaThemeSelection: 'rose_chateau',
          romanceRateMultiplier: 5,
          horninessChance: 70,
          persuasionRateMultiplier: 2,
        },
        cur
      ),
  },
  {
    id: 'holiday_st_patricks',
    name: "St. Patrick's Day",
    tagline: 'Emerald Leprechaun Isles with lucky gold encounters, heavy rain & boosted alliances',
    category: 'holiday',
    badgeText: 'Mar 17',
    recommendedBiome: 'leprechaun_isles',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_st_patricks',
        {
          arenaThemeId: 'leprechaun_isles',
          arenaThemeSelection: 'leprechaun_isles',
          rainChance: 25,
          randomEncounterChance: 20,
          teamOddsMultiplier: 2,
          donationThreshold: Math.max(40, getDefaultDonationThreshold(tpd, false) - 10),
        },
        cur
      ),
  },
  {
    id: 'holiday_easter',
    name: 'Easter Spring Hunt',
    tagline: 'Springtime Candy & Egg Wonderland with frequent surprise finds & generous sponsor drops',
    category: 'holiday',
    badgeText: 'Spring',
    recommendedBiome: 'candy_wonderland',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_easter',
        {
          arenaThemeId: 'candy_wonderland',
          arenaThemeSelection: 'candy_wonderland',
          randomEncounterChance: 25,
          donationThreshold: Math.max(40, getDefaultDonationThreshold(tpd, false) - 15),
        },
        cur
      ),
  },
  {
    id: 'holiday_fourth_of_july',
    name: 'Fourth of July Warzone',
    tagline: 'High-firepower Warzone arena with military firearms, artillery bombardments & thunderous skies',
    category: 'holiday',
    badgeText: 'Jul 4',
    recommendedBiome: 'warzone',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_fourth_of_july',
        {
          arenaThemeId: 'warzone',
          arenaThemeSelection: 'warzone',
          eventChance: 20,
          thunderstormChance: 40,
          biomeTwistIntensity: 'intense',
          weaponSpawns: Math.min(48, Math.round(getDefaultSimulationConfig(tpd).weaponSpawns * 1.4)),
        },
        cur
      ),
  },
  {
    id: 'holiday_halloween',
    name: 'Halloween Haunt',
    tagline: 'Cursed Harvest Fairground with Blood Moons, haunted attractions, feral beasts & betrayals',
    category: 'holiday',
    badgeText: 'Oct 31',
    recommendedBiome: 'cursed_fairground',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_halloween',
        {
          arenaThemeId: 'cursed_fairground',
          arenaThemeSelection: 'cursed_fairground',
          bloodMoonOverride: 'frequent',
          predatorMultiplier: 1.5,
          betrayalRateMultiplier: 4,
          weatherEventChance: 20,
        },
        cur
      ),
  },
  {
    id: 'holiday_thanksgiving',
    name: 'Thanksgiving Harvest',
    tagline: 'Classic Autumn Woods with larger alliances, warm persuasion & dramatic Feast showdowns',
    category: 'holiday',
    badgeText: 'Nov',
    recommendedBiome: 'classic',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_thanksgiving',
        {
          arenaThemeId: 'classic',
          arenaThemeSelection: 'classic',
          eventChance: 15,
          teamOddsMultiplier: 2,
          persuasionRateMultiplier: 2,
        },
        cur
      ),
  },
  {
    id: 'holiday_christmas',
    name: 'Christmas Wonderland',
    tagline: "North Pole / Santa's Workshop with festive gift drops, snowfall & toy-factory chaos",
    category: 'holiday',
    badgeText: 'Dec 25',
    recommendedBiome: 'north_pole',
    buildConfig: (tpd, cur) =>
      mergePreset(
        tpd,
        'holiday_christmas',
        {
          arenaThemeId: 'north_pole',
          arenaThemeSelection: 'north_pole',
          donationThreshold: Math.max(40, getDefaultDonationThreshold(tpd, false) - 20),
          rainChance: 25,
          weatherEventChance: 20,
          persuasionRateMultiplier: 1.5,
        },
        cur
      ),
  },
];

export function getGamePresetById(id?: string | null): GamePresetDef | undefined {
  if (!id) return undefined;
  return GAME_PRESETS.find((p) => p.id === id);
}
