import type { ArenaThemeId, BiomeCategory, SuperpowerMode } from '../types';

export interface BiomeCategoryDef {
  id: BiomeCategory;
  label: string;
  description: string;
}

export const BIOME_CATEGORIES: BiomeCategoryDef[] = [
  { id: 'original', label: 'Original 5', description: 'The iconic core arenas of the Hunger Games Simulator.' },
  { id: 'hunger_games_natural', label: 'Panem & Natural', description: 'The Capitol and grounded wilderness or elemental biomes.' },
  { id: 'franchise_worlds', label: 'Franchise Worlds', description: 'Sci-fi icons, superhero realms, Godzilla Tokyo & pop-culture arenas.' },
  { id: 'middle_earth', label: 'Middle-Earth', description: 'Twelve legendary realms across Tolkien’s Third Age.' },
  { id: 'scifi_apocalyptic', label: 'Sci-Fi & Apocalyptic', description: 'Cyberpunk cities, orbital hulls, warzones & shattered futures.' },
  { id: 'historical_myth', label: 'Historical & Myth', description: 'Ancient empires, mythic realms & bygone eras.' },
  { id: 'fantasy_horror', label: 'Fantasy & Horror', description: 'Dark fairytales, gothic castles, eldritch shores & surreal worlds.' },
  { id: 'holiday_whimsical', label: 'Holiday & Whimsical', description: 'Festive wonderlands, toy kingdoms & enchanted playgrounds.' },
];

export interface BiomeCatalogMeta {
  category: BiomeCategory;
  defaultBiomeWeaponsOnly?: boolean;
  defaultNoWeaponsOrArmor?: boolean;
  superpowerMode?: SuperpowerMode;
  specialTag?: string;
}

export const BIOME_CATALOG_META: Record<ArenaThemeId, BiomeCatalogMeta> = {
  // Original 5
  classic: { category: 'original' },
  desert: { category: 'original' },
  tundra: { category: 'original' },
  jungle: { category: 'original' },
  ruins: { category: 'original' },

  // Panem & Natural
  original_capitol_arena: { category: 'hunger_games_natural', specialTag: '1-Day Brawl' },
  tenth_hunger_games: { category: 'hunger_games_natural', specialTag: 'Rainbow Snakes' },
  fiftieth_hunger_games: { category: 'hunger_games_natural', specialTag: '2nd Quarter Quell' },
  capitol_city: { category: 'hunger_games_natural', defaultBiomeWeaponsOnly: true, specialTag: '76th Games Pods' },
  volcano: { category: 'hunger_games_natural' },
  archipelago: { category: 'hunger_games_natural' },
  bayou: { category: 'hunger_games_natural' },
  cavern: { category: 'hunger_games_natural' },
  alpine: { category: 'hunger_games_natural' },
  biodome: { category: 'hunger_games_natural' },
  moor: { category: 'hunger_games_natural' },
  savanna: { category: 'hunger_games_natural' },
  ice_age: { category: 'hunger_games_natural' },
  jurassic_caldera: { category: 'hunger_games_natural', specialTag: 'Dinosaurs' },
  abandoned_subway: { category: 'hunger_games_natural', defaultBiomeWeaponsOnly: true },
  sinking_ocean_liner: { category: 'hunger_games_natural', defaultBiomeWeaponsOnly: true, specialTag: 'Rising Flood' },
  alcatraz_prison: { category: 'hunger_games_natural', defaultBiomeWeaponsOnly: true, specialTag: 'Lockdown Searchlights' },
  tropical_island: { category: 'hunger_games_natural', defaultBiomeWeaponsOnly: true, specialTag: 'Tidal Reef & Castaway' },

  // Franchise Worlds
  star_wars_tatooine: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Star Wars Gear' },
  star_trek_enterprise: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Starfleet Gear' },
  halo_ring: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'UNSC / Covenant' },
  shreks_swamp: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true },
  mortal_kombat_outworld: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, superpowerMode: 'mortal_kombat', specialTag: 'Kombat Powers' },
  springfield: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true },
  matrix_construct: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Bullet-Time' },
  godzilla_tokyo: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Living Kaiju' },
  xmen_mansion: { category: 'franchise_worlds', defaultNoWeaponsOrArmor: true, superpowerMode: 'xmen', specialTag: 'Mutant Powers' },
  spiderman_nyc: { category: 'franchise_worlds', defaultNoWeaponsOrArmor: true, superpowerMode: 'spiderman', specialTag: 'Spider-Verse' },
  marvel_universe: { category: 'franchise_worlds', defaultNoWeaponsOrArmor: true, superpowerMode: 'marvel', specialTag: 'Superpowers' },
  batman_gotham: { category: 'franchise_worlds', defaultNoWeaponsOrArmor: true, superpowerMode: 'batman', specialTag: 'Gotham Tech' },
  green_lantern_oa: { category: 'franchise_worlds', defaultNoWeaponsOrArmor: true, superpowerMode: 'green_lantern', specialTag: 'Power Rings' },
  dc_universe: { category: 'franchise_worlds', defaultNoWeaponsOrArmor: true, superpowerMode: 'dc', specialTag: 'Superpowers' },
  dune_arrakis: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Spice & Sandworms' },
  fallout_wasteland: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Rads & Power Armor' },
  zelda_hyrule: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Shrines & Hearts' },
  monster_tamer: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Evolving Partners' },

  // Middle-Earth (12)
  lotr_shire: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_rivendell: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_minas_tirith: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_moria: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_lothlorien: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_helms_deep: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_edoras: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_mordor: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_erebor: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_mirkwood: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_laketown: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },
  lotr_isengard: { category: 'middle_earth', defaultBiomeWeaponsOnly: true },

  // Sci-Fi & Apocalyptic
  cyberpunk_city: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  machine_wasteland: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  orbital_station: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true, specialTag: 'Alien (1979) · Nostromo' },
  hadleys_hope: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true, specialTag: 'Aliens (1986) · Hive Siege' },
  predator_jungle: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true, specialTag: 'Predator (1987) · Jungle Hunter' },
  avp_pyramid: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true, specialTag: 'AVP (2004) · 3-Way Pyramid War' },
  sky_armada: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  warzone: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true, specialTag: 'Modern Firearms' },
  mars: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  zombie_apocalypse: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  alien_jungle: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  modern_city: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  cyber_grid: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },
  mad_max: { category: 'scifi_apocalyptic', defaultBiomeWeaponsOnly: true },

  // Historical & Myth
  camelot: { category: 'historical_myth' },
  ancient_egypt: { category: 'historical_myth' },
  mystical_china: { category: 'historical_myth' },
  feudal_japan: { category: 'historical_myth' },
  ancient_greece: { category: 'historical_myth' },
  norse_myth: { category: 'historical_myth' },
  atlantis: { category: 'historical_myth' },
  arabian_nights: { category: 'historical_myth' },
  mesoamerica: { category: 'historical_myth' },
  wild_west: { category: 'historical_myth', defaultBiomeWeaponsOnly: true },
  victorian_london: { category: 'historical_myth' },
  pirate_cove: { category: 'historical_myth' },
  renaissance: { category: 'historical_myth' },
  roaring_twenties: { category: 'historical_myth', defaultBiomeWeaponsOnly: true },
  celestial_heavens: { category: 'historical_myth', defaultBiomeWeaponsOnly: true },
  hades_underworld: { category: 'historical_myth', defaultBiomeWeaponsOnly: true },
  labyrinth_maze: { category: 'historical_myth', defaultBiomeWeaponsOnly: true, specialTag: 'Shifting Maze & Escapes' },

  // Fantasy & Horror
  arctic_station: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true, specialTag: 'The Thing' },
  haunted_castle: { category: 'fantasy_horror' },
  lovecraft: { category: 'fantasy_horror' },
  infernal_hellscape: { category: 'fantasy_horror' },
  elven_forest: { category: 'fantasy_horror' },
  mirror_citadel: { category: 'fantasy_horror' },
  mushroom_forest: { category: 'fantasy_horror' },
  wizard_school: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true, specialTag: 'Spellcasting' },
  grimm_fairytale: { category: 'fantasy_horror' },
  elemental_kingdom: { category: 'fantasy_horror', defaultNoWeaponsOrArmor: true, superpowerMode: 'elemental', specialTag: 'Elemental Bending' },
  giant_insect_hive: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true },
  the_backrooms: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true, specialTag: 'Noclip & Entities' },
  living_leviathan: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true, specialTag: 'Immune Purge' },
  microscopic_petri: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true, specialTag: 'Micro Scale' },
  abandoned_waterpark: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true, specialTag: 'Rogue Animatronics' },
  fnaf_pizzeria: { category: 'fantasy_horror', defaultBiomeWeaponsOnly: true, specialTag: 'Animatronic Night Shift' },
  dragon_rider_peaks: { category: 'fantasy_horror', defaultNoWeaponsOrArmor: true, superpowerMode: 'dragon_rider', specialTag: 'Dragon Riding' },

  // Holiday & Whimsical
  north_pole: { category: 'holiday_whimsical' },
  cursed_fairground: { category: 'holiday_whimsical' },
  rose_chateau: { category: 'holiday_whimsical' },
  leprechaun_isles: { category: 'holiday_whimsical' },
  candy_wonderland: { category: 'holiday_whimsical' },
  candyland: { category: 'holiday_whimsical' },
  wonderland: { category: 'holiday_whimsical' },
  nutcracker_kingdom: { category: 'holiday_whimsical', defaultBiomeWeaponsOnly: true, specialTag: 'Midnight Toy War & Mouse King' },
  giant_house: { category: 'holiday_whimsical', defaultBiomeWeaponsOnly: true, specialTag: 'Shrunken Scale' },
  willy_wonka_factory: { category: 'franchise_worlds', defaultBiomeWeaponsOnly: true, specialTag: 'Golden Ticket & Wonka Heir' },
};

export function getBiomeCatalogMeta(id: ArenaThemeId): BiomeCatalogMeta {
  return BIOME_CATALOG_META[id] ?? { category: 'fantasy_horror' };
}

export function getBiomeCategory(id: ArenaThemeId): BiomeCategory {
  return getBiomeCatalogMeta(id).category;
}

export function getSuperpowerModeForBiome(id: ArenaThemeId): SuperpowerMode | undefined {
  return getBiomeCatalogMeta(id).superpowerMode;
}
