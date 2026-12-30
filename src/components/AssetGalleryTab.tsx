import React, { useEffect, useMemo, useState } from 'react';
import {
  CloudRain,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  Palette,
  Play,
  Search,
  Sparkles,
  Square,
  Sun,
  Volume2,
  X,
  ZoomIn,
} from 'lucide-react';
import { ARENA_THEMES, ARENA_THEME_LIST } from '../engine/arenaThemes';
import { BIOME_CATEGORIES, getBiomeCatalogMeta } from '../engine/biomes/biomeCatalog';
import { GODZILLA_KAIJU_BANNER_META } from '../engine/biomes';
import { HOLODECK_PROGRAMS } from '../engine/holodeckPrograms';
import { BannerStyle, useBannerExpanded, useBannerStyle } from '../engine/bannerStyle';
import { SITE_THEMES } from '../engine/siteThemes';
import { SoundCue, soundEngine } from '../engine/soundEffects';
import type {
  ArenaThemeId,
  BiomeCategory,
  LogEntry,
  PageKind,
  PageWeatherState,
} from '../engine/types';
import { BannerPreviewByKey } from './PhaseBannerVisual';
import { ThemeCategoryIcon } from './ThemeSymbols';

type AssetSubTab = 'banners' | 'audio' | 'symbols' | 'visuals';

type WeatherPreviewPreset =
  | 'normal'
  | 'rain'
  | 'thunderstorm'
  | 'heatwave'
  | 'freezing'
  | 'fog'
  | 'blood_moon';

const WEATHER_PRESETS: { id: WeatherPreviewPreset; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'rain', label: 'Rain' },
  { id: 'thunderstorm', label: 'Thunderstorm' },
  { id: 'heatwave', label: 'Heatwave' },
  { id: 'freezing', label: 'Freezing' },
  { id: 'fog', label: 'Fog' },
  { id: 'blood_moon', label: 'Blood Moon' },
];

function buildPreviewWeather(
  preset: WeatherPreviewPreset,
  item?: BannerItem
): PageWeatherState | undefined {
  const weather: PageWeatherState = {};
  if (preset === 'rain') weather.isRaining = true;
  else if (preset === 'thunderstorm') {
    weather.isRaining = true;
    weather.isThunderstorm = true;
  } else if (preset === 'heatwave') weather.isHeatwave = true;
  else if (preset === 'freezing') weather.isFreezingNight = true;
  else if (preset === 'fog') weather.isFoggy = true;
  else if (preset === 'blood_moon') weather.isBloodMoon = true;

  if (item?.eventId) {
    weather.hazardEventId = item.eventId;
    weather.hazardName = item.title;
    if (item.section === 'final') weather.isFinalEvent = true;
  }

  return Object.keys(weather).length > 0 ? weather : undefined;
}

interface BannerItem {
  key: string;
  title: string;
  subtitle: string;
  section: 'location' | 'holodeck' | 'event' | 'kaiju' | 'final' | 'results' | 'special';
  eventId?: string;
}

const SPECIAL_BANNERS: BannerItem[] = [
  { key: 'home_staging', title: 'Home Staging Atrium', subtitle: 'Roster Setup Launch Pods', section: 'special' },
  { key: 'training', title: 'Pre-Game Training Hall', subtitle: 'Capitol Training Center', section: 'special' },
  { key: 'blood_moon', title: 'Blood Moon Night', subtitle: 'Apex Predator Phenomenon', section: 'special' },
  { key: 'fallen', title: 'Fallen Tributes Memorial', subtitle: 'Capitol Night Sky Projection', section: 'special' },
  { key: 'victor_one', title: 'Solo Victor Crowned', subtitle: 'Default Results Screen · 1 Victor', section: 'special' },
  { key: 'victor_two', title: 'Dual Victors Crowned', subtitle: 'Default Results Screen · 2 Victors', section: 'special' },
  { key: 'victor_none', title: 'No Victor Survives', subtitle: 'Default Results Screen · Arena Fallen', section: 'special' },
];

const LOTR_ELVEN_RESULTS: BannerItem[] = [
  { key: 'lotr_res_elven_haven', title: 'Middle-earth: Starlight Elven Haven', subtitle: 'Elven Realm Results · Victor(s)', section: 'results' },
  { key: 'lotr_res_elven_fading', title: 'Middle-earth: Fading of the Elven Woods', subtitle: 'Elven Realm Results · No Victor', section: 'results' },
];

const LOTR_KINGDOM_RESULTS: BannerItem[] = [
  { key: 'lotr_res_gondor_rohan', title: 'Middle-earth: Dawn Over Gondor & Rohan', subtitle: 'Free Kingdoms Results · Victor(s)', section: 'results' },
  { key: 'lotr_res_kingdoms_fallen', title: 'Middle-earth: Free Kingdoms Fallen', subtitle: 'Free Kingdoms Results · No Victor', section: 'results' },
];

const LOTR_MOUNTAIN_RESULTS: BannerItem[] = [
  { key: 'lotr_res_mountain_king', title: 'Middle-earth: King Under the Mountain', subtitle: 'Dwarven Realm Results · Victor(s)', section: 'results' },
  { key: 'lotr_res_shadow_flame', title: 'Middle-earth: Shadow and Flame', subtitle: 'Dwarven Realm Results · No Victor', section: 'results' },
];

const BIOME_RESULT_BANNERS: Partial<Record<ArenaThemeId, BannerItem[]>> = {
  godzilla_tokyo: [
    { key: 'godzilla_res_destoroyah', title: 'Godzilla Epilogue: Destoroyah', subtitle: 'Godzilla Results Banner', section: 'results' },
    { key: 'godzilla_res_spacegodzilla', title: 'Godzilla Epilogue: SpaceGodzilla', subtitle: 'Godzilla Results Banner', section: 'results' },
    { key: 'godzilla_res_oxygen', title: 'Godzilla Epilogue: Oxygen Destroyer', subtitle: 'Godzilla Results Banner', section: 'results' },
    { key: 'godzilla_res_ocean', title: 'Godzilla Epilogue: Return to the Sea', subtitle: 'Godzilla Results Banner', section: 'results' },
  ],
  arctic_station: [
    { key: 'arctic_res_one_victor', title: 'Arctic Outpost: Sole Human Survivor', subtitle: 'Arctic Horror Results Banner · 1 Victor', section: 'results' },
    { key: 'arctic_res_two_victors', title: 'Arctic Outpost: Dual Human Extraction', subtitle: 'Arctic Horror Results Banner · 2 Victors', section: 'results' },
    { key: 'arctic_res_no_victor', title: 'Arctic Outpost: Total Blackout', subtitle: 'Arctic Horror Results Banner · No Victor', section: 'results' },
    { key: 'arctic_res_thing_victory', title: 'Arctic Outpost: The Thing Escapes', subtitle: 'Arctic Horror Results Banner · Assimilation Victory', section: 'results' },
  ],
  matrix_construct: [
    { key: 'matrix_res_smith_victory', title: 'The Matrix: Agent Smith Assimilation', subtitle: 'Matrix Results Banner · Agent Smith Victory', section: 'results' },
    { key: 'matrix_res_the_one_victory', title: 'The Matrix: Ascension of The One', subtitle: 'Matrix Results Banner · The One Victory', section: 'results' },
    { key: 'matrix_res_one_victor', title: 'The Matrix: Unplugged Solo Victor', subtitle: 'Matrix Results Banner · 1 Victor', section: 'results' },
    { key: 'matrix_res_two_victors', title: 'The Matrix: Dual Red-Pill Survivors', subtitle: 'Matrix Results Banner · 2 Victors', section: 'results' },
    { key: 'matrix_res_no_victor', title: 'The Matrix: Machine Harvest', subtitle: 'Matrix Results Banner · No Victor (Sentinels Win)', section: 'results' },
  ],
  dune_arrakis: [
    { key: 'dune_res_lisan_al_gaib', title: 'Dune: Lisan al-Gaib Ascends', subtitle: 'Dune Results Banner · Kwisatz Haderach Victory', section: 'results' },
    { key: 'dune_res_one_victor', title: 'Dune: Sole Fremen Survivor', subtitle: 'Dune Results Banner · 1 Victor', section: 'results' },
    { key: 'dune_res_two_victors', title: 'Dune: Dual Sietch Survivors', subtitle: 'Dune Results Banner · 2 Victors', section: 'results' },
    { key: 'dune_res_no_victor', title: 'Dune: Shai-Hulud Claims Arrakis', subtitle: 'Dune Results Banner · No Victor (Sandworm Victory)', section: 'results' },
  ],
  lotr_mordor: [
    { key: 'mordor_res_ring_destroyed', title: 'Mordor: The One Ring Destroyed', subtitle: 'Mordor Results Banner · Mount Doom Triumph', section: 'results' },
    { key: 'mordor_res_ringwraith', title: 'Mordor: Corrupted Ring-Lord', subtitle: 'Mordor Results Banner · Ringwraith Ending', section: 'results' },
    { key: 'mordor_res_two_victors', title: 'Mordor: Fellowship Co-Victors', subtitle: 'Mordor Results Banner · 2 Victors', section: 'results' },
    { key: 'mordor_res_no_victor', title: 'Mordor: Eye of Sauron Claims All', subtitle: 'Mordor Results Banner · No Victor', section: 'results' },
  ],
  mortal_kombat_outworld: [
    { key: 'mk_res_champion', title: 'Mortal Kombat: Outworld Grand Champion', subtitle: 'Mortal Kombat Results Banner · 1 Victor', section: 'results' },
    { key: 'mk_res_co_champions', title: 'Mortal Kombat: Kombat Co-Champions', subtitle: 'Mortal Kombat Results Banner · 2 Victors', section: 'results' },
    { key: 'mk_res_no_victor', title: 'Mortal Kombat: Shao Kahn Claims Earthrealm', subtitle: 'Mortal Kombat Results Banner · No Victor', section: 'results' },
  ],
  halo_ring: [
    { key: 'halo_res_spartan_victor', title: 'Halo: Spartan Pelican Extraction', subtitle: 'Halo Results Banner · 1 Victor', section: 'results' },
    { key: 'halo_res_fireteam_victors', title: 'Halo: Fireteam Pelican Extraction', subtitle: 'Halo Results Banner · 2 Victors', section: 'results' },
    { key: 'halo_res_no_victor', title: 'Halo: Ring Fired / Flood Claims All', subtitle: 'Halo Results Banner · No Victor', section: 'results' },
  ],
  star_trek_enterprise: [
    { key: 'trek_res_borg_victory', title: 'Star Trek: Borg Collective Victory', subtitle: 'Star Trek Results Banner · Assimilated Victory', section: 'results' },
    { key: 'trek_res_starfleet_solo', title: 'Star Trek: Starfleet Commendation', subtitle: 'Star Trek Results Banner · 1 Victor', section: 'results' },
    { key: 'trek_res_starfleet_duo', title: 'Star Trek: Starfleet Bridge Co-Victors', subtitle: 'Star Trek Results Banner · 2 Victors', section: 'results' },
    { key: 'trek_res_no_victor', title: 'Star Trek: Enterprise Adrift in the Void', subtitle: 'Star Trek Results Banner · No Victor', section: 'results' },
  ],
  star_wars_tatooine: [
    { key: 'sw_res_jedi', title: 'Star Wars: Jedi Light Side Triumph', subtitle: 'Star Wars Results Banner · Light Side Victory', section: 'results' },
    { key: 'sw_res_sith', title: 'Star Wars: Sith Dark Side Dominion', subtitle: 'Star Wars Results Banner · Dark Side Victory', section: 'results' },
    { key: 'sw_res_outlaw', title: 'Star Wars: Bounty Hunter / Outlaw Victor', subtitle: 'Star Wars Results Banner · Outlaw Victory', section: 'results' },
    { key: 'sw_res_no_victor', title: 'Star Wars: Sarlacc & Twin Suns Claim All', subtitle: 'Star Wars Results Banner · No Victor', section: 'results' },
  ],
  springfield: [
    { key: 'simpsons_res_champion', title: 'Springfield: Town Square Champion', subtitle: 'Simpsons Results Banner · Victor(s)', section: 'results' },
    { key: 'simpsons_res_no_victor', title: 'Springfield: Sector 7-G Meltdown & Alien Takeover', subtitle: 'Simpsons Results Banner · No Victor', section: 'results' },
  ],
  mad_max: [
    { key: 'madmax_res_road_warrior', title: 'Mad Max: Chrome Road Warrior', subtitle: 'Mad Max Results Banner · Victor(s)', section: 'results' },
    { key: 'madmax_res_no_victor', title: 'Mad Max: The Fury Road Claims All', subtitle: 'Mad Max Results Banner · No Victor', section: 'results' },
  ],
  monster_tamer: [
    { key: 'tamer_res_hall_of_fame', title: 'Monster Tamer: Champion Hall of Fame', subtitle: 'Monster Tamer Results Banner · Solo Victor', section: 'results' },
    { key: 'tamer_res_legendary_master', title: 'Monster Tamer: Legendary Master', subtitle: 'Monster Tamer Results Banner · Legendary Victor', section: 'results' },
    { key: 'tamer_res_co_champions', title: 'Monster Tamer: Co-Champions', subtitle: 'Monster Tamer Results Banner · 2 Victors', section: 'results' },
    { key: 'tamer_res_no_victor', title: 'Monster Tamer: Wild Monsters Reclaim Region', subtitle: 'Monster Tamer Results Banner · No Victor', section: 'results' },
  ],
  shreks_swamp: [
    { key: 'shrek_res_swamp_reclaimed', title: "Shrek's Swamp: Swamp Reclaimed", subtitle: "Shrek's Swamp Results Banner · Victor(s)", section: 'results' },
    { key: 'shrek_res_duloc_takeover', title: "Shrek's Swamp: Duloc Claims the Swamp", subtitle: "Shrek's Swamp Results Banner · No Victor", section: 'results' },
  ],
  fallout_wasteland: [
    { key: 'fallout_res_vault_victor', title: 'Fallout: Vault 101 Wasteland Legend', subtitle: 'Fallout Results Banner · 1 Victor (Vault / Power Armor)', section: 'results' },
    { key: 'fallout_res_ghoul_victor', title: 'Fallout: Glowing Ghoul Wasteland Legend', subtitle: 'Fallout Results Banner · Ghoulified Solo Victor', section: 'results' },
    { key: 'fallout_res_co_victors', title: 'Fallout: Capital Wasteland Co-Survivors', subtitle: 'Fallout Results Banner · 2 Victors', section: 'results' },
    { key: 'fallout_res_no_victor', title: 'Fallout: War Never Changes', subtitle: 'Fallout Results Banner · No Victor', section: 'results' },
  ],
  zelda_hyrule: [
    { key: 'hyrule_res_hero', title: 'Hyrule: Hero of Hyrule', subtitle: 'Hyrule Results Banner · Master Sword / Champion Victor', section: 'results' },
    { key: 'hyrule_res_wild_victor', title: 'Hyrule: Champion of the Wild', subtitle: 'Hyrule Results Banner · Solo Victor', section: 'results' },
    { key: 'hyrule_res_co_champions', title: 'Hyrule: Twinned Champions of Hyrule', subtitle: 'Hyrule Results Banner · 2 Victors', section: 'results' },
    { key: 'hyrule_res_calamity', title: 'Hyrule: Calamity Claims Hyrule', subtitle: 'Hyrule Results Banner · No Victor (Blood Moon)', section: 'results' },
  ],
  xmen_mansion: [
    { key: 'xmen_res_mutants_triumph', title: 'X-Men: Mutant Victory at Xavier’s Mansion', subtitle: 'X-Men Results Banner · Victor(s)', section: 'results' },
    { key: 'xmen_res_sentinels_win', title: 'X-Men: Sentinel Siege Claims All', subtitle: 'X-Men Results Banner · No Victor', section: 'results' },
  ],
  spiderman_nyc: [
    { key: 'spidey_res_hero_nyc', title: 'Spider-Man: Champion of New York', subtitle: 'Spider-Man NYC Results Banner · Victor(s)', section: 'results' },
    { key: 'spidey_res_sinister_fall', title: 'Spider-Man: Sinister Shadows Over NYC', subtitle: 'Spider-Man NYC Results Banner · No Victor', section: 'results' },
  ],
  marvel_universe: [
    { key: 'marvel_res_avengers_triumph', title: 'Marvel: Earth’s Mightiest Survivor', subtitle: 'Marvel Universe Results Banner · Victor(s)', section: 'results' },
    { key: 'marvel_res_snap_ashes', title: 'Marvel: Infinity Fall', subtitle: 'Marvel Universe Results Banner · No Victor', section: 'results' },
  ],
  batman_gotham: [
    { key: 'batman_res_dark_knight', title: 'Batman: Dark Knight of Gotham', subtitle: 'Gotham Results Banner · Victor(s)', section: 'results' },
    { key: 'batman_res_arkham_chaos', title: 'Batman: Arkham Chaos Claims Gotham', subtitle: 'Gotham Results Banner · No Victor', section: 'results' },
  ],
  green_lantern_oa: [
    { key: 'gl_res_corps_triumph', title: 'Green Lantern Corps: Emerald Will Triumph', subtitle: 'Oa Results Banner · Green Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_yellow_victory', title: 'Sinestro Corps: Dominion of Fear', subtitle: 'Oa Results Banner · Yellow Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_red_victory', title: 'Red Lantern Corps: Blood & Rage Reign', subtitle: 'Oa Results Banner · Red Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_blue_victory', title: 'Blue Lantern Corps: All Will Be Well', subtitle: 'Oa Results Banner · Blue Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_indigo_victory', title: 'Indigo Tribe: Nok Light of Compassion', subtitle: 'Oa Results Banner · Indigo Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_violet_victory', title: 'Star Sapphire Corps: Zamaron Crystal Love', subtitle: 'Oa Results Banner · Violet Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_orange_victory', title: 'Orange Lantern: Mine! Avarice Absolute', subtitle: 'Oa Results Banner · Orange Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_white_victory', title: 'White Lantern Corps: Brightest Day of Life', subtitle: 'Oa Results Banner · White Lantern Victor(s)', section: 'results' },
    { key: 'gl_res_spectrum_generic', title: 'Emotional Spectrum: Coalition of Light', subtitle: 'Oa Results Banner · Mixed-Corps Co-Victors / Generic', section: 'results' },
    { key: 'gl_res_blackest_night', title: 'Black Lantern Corps: The Blackest Night', subtitle: 'Oa Results Banner · Black Lantern Victory / No Victor', section: 'results' },
  ],
  dc_universe: [
    { key: 'dc_res_justice_dawn', title: 'DC Universe: Dawn of Justice', subtitle: 'DC Universe Results Banner · Victor(s)', section: 'results' },
    { key: 'dc_res_apokolips_fall', title: 'DC Universe: Omega Skies of Apokolips', subtitle: 'DC Universe Results Banner · No Victor', section: 'results' },
  ],
  lotr_shire: [
    { key: 'lotr_res_shire_peace', title: 'Middle-earth: Peace in the Shire', subtitle: 'The Shire Results Banner · Victor(s)', section: 'results' },
    { key: 'lotr_res_shire_scoured', title: 'Middle-earth: Scouring of the Shire', subtitle: 'The Shire Results Banner · No Victor', section: 'results' },
  ],
  lotr_rivendell: LOTR_ELVEN_RESULTS,
  lotr_lothlorien: LOTR_ELVEN_RESULTS,
  lotr_mirkwood: LOTR_ELVEN_RESULTS,
  lotr_minas_tirith: LOTR_KINGDOM_RESULTS,
  lotr_helms_deep: LOTR_KINGDOM_RESULTS,
  lotr_edoras: LOTR_KINGDOM_RESULTS,
  lotr_moria: LOTR_MOUNTAIN_RESULTS,
  lotr_erebor: LOTR_MOUNTAIN_RESULTS,
  lotr_laketown: LOTR_MOUNTAIN_RESULTS,
  lotr_isengard: [
    { key: 'lotr_res_isengard_broken', title: 'Middle-earth: Orthanc Broken', subtitle: 'Isengard Results Banner · Victor(s)', section: 'results' },
    { key: 'lotr_res_orthanc_dominion', title: 'Middle-earth: White Hand Dominion', subtitle: 'Isengard Results Banner · No Victor', section: 'results' },
  ],
  archipelago: [
    { key: 'archipelago_res_breakout', title: 'Clockwork Archipelago: Rebel Breakout Extraction', subtitle: 'Catching Fire Results Banner · Forcefield Shattered & D13 Extraction', section: 'results' },
    { key: 'archipelago_res_victor', title: 'Clockwork Archipelago: Quarter Quell Victor', subtitle: 'Catching Fire Results Banner · Quarter Quell Victor(s)', section: 'results' },
    { key: 'archipelago_res_collapse', title: 'Clockwork Archipelago: Forcefield Collapse', subtitle: 'Catching Fire Results Banner · No Victor', section: 'results' },
  ],
  capitol_city: [
    { key: 'capitol_res_rebellion_victory', title: 'The Capitol: Rebellion Victory', subtitle: 'Mockingjay Siege Results · President Snow’s Mansion Falls', section: 'results' },
    { key: 'capitol_res_capitol_victory', title: 'The Capitol: Capitol Victory', subtitle: 'Mockingjay Siege Results · President Snow’s Regime Endures', section: 'results' },
    { key: 'capitol_res_pvp_victor', title: 'The Capitol: 76th Games Victor', subtitle: 'Capitol Regular Mode Results · 76th Hunger Games PvP Victor', section: 'results' },
  ],
  fnaf_pizzeria: [
    { key: 'fnaf_res_6am_survivor', title: "Freddy's Pizzeria: 6:00 AM Dawn Survivor", subtitle: 'FNAF Results Banner · Victor(s) Survive the Night Shift', section: 'results' },
    { key: 'fnaf_res_stuffed_blackout', title: "Freddy's Pizzeria: 0% Power Blackout", subtitle: 'FNAF Results Banner · No Victor (Animatronics Claim All)', section: 'results' },
  ],
  willy_wonka_factory: [
    { key: 'wonka_res_heir_elevator', title: "Willy Wonka's Factory: Heir in the Great Glass Elevator", subtitle: 'Wonka Results Banner · Heir to the Chocolate Factory', section: 'results' },
    { key: 'wonka_res_survivor', title: "Willy Wonka's Factory: Golden Ticket Survivor", subtitle: 'Wonka Results Banner · Victor(s) Survive the Factory', section: 'results' },
    { key: 'wonka_res_oompa_finale', title: "Willy Wonka's Factory: Oompa-Loompa Final Verdict", subtitle: 'Wonka Results Banner · No Victor', section: 'results' },
  ],
};

const SOUND_CUE_LIST: {
  cue: SoundCue;
  title: string;
  description: string;
  count?: number;
}[] = [
  { cue: 'horn', title: 'Bloodbath Launch Gong', description: 'Opening arena horn and gong at the start of the Games.' },
  { cue: 'cannon', title: 'Fallen Tribute Cannon (Single)', description: 'Booming aerial cannon signaling a fallen tribute.' },
  { cue: 'cannon', title: 'Fallen Tribute Cannon Volley (3x)', description: 'Multi-tribute salute firing across the arena sky.', count: 3 },
  { cue: 'event_alarm', title: 'Arena Event Klaxon', description: 'Gamemaker siren warning of an active sector hazard.' },
  { cue: 'blood_moon', title: 'Blood Moon Omen', description: 'Low dread drone heralding an apex Blood Moon night.' },
  { cue: 'parachute', title: 'Silver Sponsor Parachute', description: 'Chime & descent tone when a sponsor gift arrives.' },
  { cue: 'spotlight', title: 'Interview / Training Spotlight', description: 'Broadcast fanfare for Capitol training & stage spotlights.' },
  { cue: 'gamemaker', title: 'Gamemaker Intervention', description: 'Control-room cue for manual arena adjustments.' },
  { cue: 'announcement', title: 'Capitol Broadcast Chime', description: 'Herald tone for major announcements and phase headers.' },
  { cue: 'victory', title: 'Victor Fanfare', description: 'Triumphant horn chord crowning the surviving Victor(s).' },
  { cue: 'tick', title: 'UI / Chronicle Tick', description: 'Crisp mechanical cue for stepping between phases.' },
];

const AMBIENT_PAGE_KINDS: { id: PageKind; label: string }[] = [
  { id: 'bloodbath', label: 'Bloodbath' },
  { id: 'day', label: 'Day' },
  { id: 'night', label: 'Night' },
  { id: 'event', label: 'Arena Event' },
  { id: 'final_event', label: 'Final Event' },
  { id: 'fallen', label: 'Fallen Sky' },
  { id: 'training', label: 'Training' },
];

const SYMBOL_COLUMNS: {
  id: string;
  label: string;
  cat: LogEntry['category'];
  isVictor?: boolean;
}[] = [
  { id: 'combat', label: 'Combat', cat: 'combat' },
  { id: 'supply', label: 'Supplies', cat: 'supply' },
  { id: 'sponsor', label: 'Sponsor', cat: 'sponsor' },
  { id: 'romance', label: 'Romance', cat: 'romance' },
  { id: 'betrayal', label: 'Betrayal', cat: 'betrayal' },
  { id: 'arena', label: 'Event', cat: 'arena' },
  { id: 'hazard', label: 'Hazard', cat: 'hazard' },
  { id: 'weather', label: 'Weather', cat: 'weather' },
  { id: 'wildlife', label: 'Wildlife', cat: 'wildlife' },
  { id: 'medical', label: 'Medical', cat: 'medical' },
  { id: 'social', label: 'Social', cat: 'social' },
  { id: 'character', label: 'Character', cat: 'character' },
  { id: 'gamemaker', label: 'Gamemaker', cat: 'gamemaker' },
  { id: 'movement', label: 'Movement', cat: 'movement' },
  { id: 'victor', label: 'Victor', cat: 'arena', isVictor: true },
];

interface SymbolThemeRow {
  themeId: string;
  name: string;
  group: 'default' | 'holiday' | 'arena_season' | 'franchise' | 'style';
  note: string;
}

const SYMBOL_THEME_ROWS: SymbolThemeRow[] = [
  { themeId: 'hunger_games', name: 'Default Capitol', group: 'default', note: 'Baseline arena broadcast icons (purple betrayal symbol)' },
  { themeId: 'holiday_christmas', name: 'Christmas', group: 'holiday', note: 'Presents, crossed candy canes, ornaments, mistletoe, coal, snowflakes, peppermints, antlers, candle & star' },
  { themeId: 'holiday_halloween', name: 'Halloween', group: 'holiday', note: 'Crossed scythes, candy bucket, crystal ball, jack-o’-lantern, ghost, bat, potion, spiderweb & witch hat' },
  { themeId: 'holiday_valentines', name: "Valentine's Day", group: 'holiday', note: 'Heart gift-boxes, heart-tipped Cupid arrows, love letters, rose blossoms, broken hearts & rose tiara' },
  { themeId: 'holiday_st_patricks', name: "St. Patrick's Day", group: 'holiday', note: 'Crossed Irish shillelaghs, pots of gold, shamrocks, rainbows, horseshoes & leprechaun top hat' },
  { themeId: 'holiday_easter', name: 'Easter', group: 'holiday', note: 'Painted eggs, baskets, spring tulips, rainbows, bunnies & golden sunburst' },
  { themeId: 'holiday_fourth_of_july', name: 'Fourth of July', group: 'holiday', note: 'Crossed red-and-blue firework rockets, liberty torch, liberty bell, firework bursts, sparklers & patriot shield' },
  { themeId: 'holiday_thanksgiving', name: 'Thanksgiving', group: 'holiday', note: 'Harvest pie, maple leaves, acorns, autumn pumpkin & cornucopia' },
  { themeId: 'holiday_new_years', name: "New Year's Day", group: 'holiday', note: 'Champagne flutes, midnight clocks, party poppers, sparklers, fireworks & disco ball' },
  { themeId: 'season_spring', name: 'Spring', group: 'arena_season', note: 'Spring tulips, rainbows & wild rabbits' },
  { themeId: 'season_summer', name: 'Summer', group: 'arena_season', note: 'Golden sunburst weather & firework events' },
  { themeId: 'season_fall', name: 'Autumn / Fall', group: 'arena_season', note: 'Autumn maple leaf weather & acorns' },
  { themeId: 'season_winter', name: 'Winter / Tundra', group: 'arena_season', note: 'Snowflake weather & frozen peaks' },
  { themeId: 'volcano_arena', name: 'Volcanic Caldera', group: 'arena_season', note: 'Crossed molten obsidian blades, erupting volcano events & ember storms' },
  { themeId: 'archipelago_arena', name: 'Clockwork Archipelago', group: 'arena_season', note: 'Crossed 3-pronged tridents, brass gears, anchors & compass rose' },
  { themeId: 'cavern_arena', name: 'Bioluminescent Caverns', group: 'arena_season', note: 'Crystal clusters, cave wisps & bats' },
  { themeId: 'alpine_arena', name: 'High-Altitude Alpine', group: 'arena_season', note: 'Mountain peaks, snowflakes & compass navigation' },
  { themeId: 'biodome_arena', name: 'Sunken Glass Biodome', group: 'arena_season', note: 'Hexagonal dome grids, water droplets & glass orbs' },
  { themeId: 'moor_arena', name: 'Haunted Moor / Bayou', group: 'arena_season', note: 'Will-o’-wisp lanterns, crescent moon & swamp remedies' },
  { themeId: 'arena_warzone', name: 'Warzone · Modern Front', group: 'arena_season', note: 'Crossed rifles, field medkits, mines, radar monitors & crosshairs' },
  { themeId: 'arena_feudal_japan', name: 'Feudal Japan', group: 'arena_season', note: 'Crossed katanas, torii gates, sakura blossoms, waves & wax seals' },
  { themeId: 'arena_ancient_egypt', name: 'Ancient Egypt', group: 'arena_season', note: 'Crossed scimitars, pyramids, ankh remedies, golden chalices & hourglasses' },
  { themeId: 'arena_arabian_nights', name: 'Arabian Nights', group: 'arena_season', note: 'Crossed scimitars, genie magic lamps, golden chalices & crescent moons' },
  { themeId: 'arena_mesoamerica', name: 'Mesoamerican Temple', group: 'arena_season', note: 'Obsidian macuahuitl war-clubs, step pyramids & golden sun crests' },
  { themeId: 'arena_ancient_greece', name: 'Ancient Greece', group: 'arena_season', note: 'Spartan shield & crossed spears, Parthenon temple columns, plumed helms & laurel wreaths' },
  { themeId: 'arena_norse_myth', name: 'Norse Mythology', group: 'arena_season', note: 'Upgraded crossed bearded battleaxes, Viking horned helms, frost & peaks' },
  { themeId: 'arena_wild_west', name: 'Wild West Frontier', group: 'arena_season', note: 'Crossed six-shooter revolvers, saguaro cactus events, sheriff stars & horseshoes' },
  { themeId: 'arena_pirate_cove', name: 'Pirate Cove', group: 'arena_season', note: 'Crossed cutlasses, anchors, spyglasses, sea mines & compass rose' },
  { themeId: 'arena_sinking_ocean_liner', name: 'Sinking Ocean Liner', group: 'arena_season', note: 'Crossed harpoons, jagged icebergs, nautical lifebuoys, ocean swells & anchors' },
  { themeId: 'arena_alcatraz_prison', name: 'Alcatraz Island', group: 'arena_season', note: 'Cell bars, rifles, harbor mines, classified stamps & anchors' },
  { themeId: 'arena_tropical_island', name: 'Tropical Island Paradise', group: 'arena_season', note: 'Palm trees, coral tridents, coconuts, hibiscus, shells & ocean swells' },
  { themeId: 'arena_the_backrooms', name: 'The Backrooms', group: 'arena_season', note: 'Buzzing fluorescent lights, phantoms, VHS tapes & lost folders' },
  { themeId: 'arena_microscopic_petri', name: 'Microscopic Petri Dish', group: 'arena_season', note: 'Petri culture dishes, biohazard trefoils, glass orbs & droplets' },
  { themeId: 'arena_jurassic_caldera', name: 'Jurassic Caldera', group: 'arena_season', note: 'Raptor claws, amber fossils, Tyrannosaur skull victors & active calderas' },
  { themeId: 'arena_zombie_apocalypse', name: 'Zombie Apocalypse', group: 'arena_season', note: 'Barbed-wire bats, biohazard outbreaks, field medkits & emergency monitors' },
  { themeId: 'arena_mad_max', name: 'Wasteland Fury Road', group: 'arena_season', note: 'Flaming spiked wheels, fuel jerrycans, wasteland rifles & radiation hazards' },
  { themeId: 'arena_arctic_station', name: 'Arctic Horror Station', group: 'arena_season', note: 'Flamethrower combat bursts, petri dish blood tests, biohazards & snowstorms' },
  { themeId: 'arena_lovecraft', name: 'Eldritch Abyss', group: 'arena_season', note: 'Coiling eldritch tentacles, forbidden scrolls, spectral horrors & crystal orbs' },
  { themeId: 'arena_victorian_london', name: 'Victorian London', group: 'arena_season', note: 'Street gaslamps, crossed fencing rapiers, detective glass & midnight clocks' },
  { themeId: 'arena_camelot', name: 'Camelot & Medieval', group: 'arena_season', note: 'Crossed knight broadswords, wax seals, quills, scrolls & royal chalices' },
  { themeId: 'arena_elven_forest', name: 'Elven Forest', group: 'arena_season', note: 'Elven recurve bows, leaf brooches, remedies & woodland laurels' },
  { themeId: 'arena_mushroom_forest', name: 'Bioluminescent Mushroom Forest', group: 'arena_season', note: 'Glowing spotted toadstools, forest wisps, potions & violet moons' },
  { themeId: 'arena_giant_insect_hive', name: 'Giant Insect Hive', group: 'arena_season', note: 'Chitin pincer mandibles, golden honeycombs & biohazard swarms' },
  { themeId: 'arena_candyland', name: 'Candyland / Sugar Realm', group: 'arena_season', note: 'Swirled lollipops, crossed candy canes, peppermints & rainbows' },
  { themeId: 'arena_capitol_city', name: 'The Capitol (76th Games)', group: 'franchise', note: 'Mockingjay pins, deco fans, champagne flutes & broadcast cameras' },
  { themeId: 'arena_star_wars_tatooine', name: 'Star Wars · Tatooine', group: 'franchise', note: 'Upgraded crossed lightsabers, orbital battle station events, holocrons & twin suns' },
  { themeId: 'arena_star_trek_enterprise', name: 'Star Trek · Enterprise', group: 'franchise', note: 'Crossed Starfleet phasers, classic starships, Starfleet deltas & medkits' },
  { themeId: 'arena_halo_ring', name: 'Halo Ring', group: 'franchise', note: 'Crossed Covenant twin-pronged energy swords, Spartan visors, orbital Halo ring & UNSC data cubes' },
  { themeId: 'arena_godzilla_tokyo', name: 'Godzilla · Tokyo', group: 'franchise', note: 'Blazing atomic breath combat, Tokyo Tower events, dorsal spines & radiation hazards' },
  { themeId: 'arena_springfield', name: 'The Simpsons · Springfield', group: 'franchise', note: 'Pink frosted donuts, nuclear cooling towers, cartoon mallet & slingshot, three-eyed fish & radiation' },
  { themeId: 'arena_shreks_swamp', name: 'Fairytale Swamp', group: 'franchise', note: 'Layered swamp onions, will-o’-wisps, swamp potions & green moons' },
  { themeId: 'arena_willy_wonka_factory', name: "Willy Wonka's Chocolate Factory", group: 'franchise', note: 'Golden Tickets, velvet top hats, candy canes, bubbling inventing potions & factory swirls' },
  { themeId: 'arena_labyrinth_maze', name: 'The Shifting Labyrinth', group: 'arena_season', note: 'Concentric Cretan maze rings, Minotaur horns & Sunstone Exit Keys' },
  { themeId: 'arena_green_lantern_oa', name: 'Green Lantern · Oa', group: 'franchise', note: 'Emerald power construct fist, Power Lantern rings, hero masks & comic bubbles' },
  { themeId: 'arena_batman_gotham', name: 'Batman · Gotham City', group: 'franchise', note: 'Bat-signals, batarangs, bats, noir fedoras & detective glasses' },
  { themeId: 'arena_spiderman_nyc', name: 'Spider-Man · NYC', group: 'franchise', note: 'Web-slinger mask, spider-webs, action bursts & news cameras' },
  { themeId: 'arena_xmen_mansion', name: 'X-Men · Xavier Institute', group: 'franchise', note: 'Adamantium triple claws, Mutant X-Crests, Cerebro monitors & hero masks' },
  { themeId: 'arena_lotr_mordor', name: 'Middle-Earth · Mordor & Gondor', group: 'franchise', note: 'Crossed knight broadswords, The One Ring, Fiery Eye & Elven leaf brooches' },
  { themeId: 'arena_lotr_moria', name: 'Middle-Earth · Moria & Erebor', group: 'franchise', note: 'Upgraded crossed Dwarven battleaxes, mountain halls, The One Ring & scrolls' },
  { themeId: 'arena_lotr_rivendell', name: 'Middle-Earth · Rivendell & Lothlórien', group: 'franchise', note: 'Elven recurve bows, leaf brooches, The One Ring & ancient scrolls' },
  { themeId: 'arena_matrix_construct', name: 'Matrix Construct', group: 'franchise', note: 'Bullet-time twin pistols, CRT terminals, red/blue pills & floppy disks' },
  { themeId: 'arena_mortal_kombat_outworld', name: 'Mortal Kombat · Outworld', group: 'franchise', note: 'Dragon tournament crests, katanas, realms & spectral hazards' },
  { themeId: 'arena_dune_arrakis', name: 'Dune · Arrakis', group: 'franchise', note: 'Sandworms, crossed curved blades, scorching suns, spyglasses & compasses' },
  { themeId: 'arena_fallout_wasteland', name: 'Fallout Wasteland', group: 'franchise', note: 'Vault door gears, radiation trefoils, wasteland rifles & medkits' },
  { themeId: 'arena_zelda_hyrule', name: 'Zelda · Hyrule', group: 'franchise', note: 'Sacred Triforce, winged Master Sword, chests, hearts & potions' },
  { themeId: 'arena_monster_tamer', name: 'Monster-Tamer Region', group: 'franchise', note: 'Capture orbs, electric bolt clashes, league gym badges & healing potions' },
  { themeId: 'arena_celestial_heavens', name: 'Celestial Heavens', group: 'arena_season', note: 'Golden sunbursts, rose windows, winged blades & tarot cards' },
  { themeId: 'arena_hades_underworld', name: "Hades' Underworld", group: 'arena_season', note: 'Stygian bident spears, infernal iron crowns, volcanic rifts & dark elixirs' },
  { themeId: 'arena_wonderland', name: 'Wonderland', group: 'arena_season', note: 'Crossed rapiers, playing cards, teacups, pocket watches, rabbits & tiaras' },
  { themeId: 'arena_nutcracker_kingdom', name: "Nutcracker's Toy Kingdom", group: 'arena_season', note: 'Royal crowns, brass wind-up keys, crossed toy sabers, midnight clocks & sugar-plum stars' },
  { themeId: 'arena_wizard_school', name: 'Wizard School', group: 'arena_season', note: 'Arcane wands, witch hats, tarot cards, potions & crystal balls' },
  { themeId: 'win95_desktop', name: 'Windows 95 Desktop', group: 'style', note: 'Floppy disks, minesweeper bombs, retro cursors, hourglasses & CRT monitors' },
  { themeId: 'stained_glass_cathedral', name: 'Stained Glass Cathedral', group: 'style', note: 'Cathedral rose windows, votive candles, chalices, wax seals & scrolls' },
  { themeId: 'classified_dossier', name: 'Classified Dossier', group: 'style', note: 'Manila folders, top-secret stamps, crosshairs, fedoras & detective glass' },
  { themeId: 'frutiger_aero', name: 'Frutiger Aero 2007', group: 'style', note: 'Aero glass orbs, liquid water droplets, rainbows, tulips & prisms' },
  { themeId: 'ukiyo_e_woodblock', name: 'Ukiyo-e Woodblock', group: 'style', note: 'Torii gates, Great Wave, crossed katanas, sakura blossoms & vermilion seals' },
  { themeId: 'hand_drawn_sketchbook', name: 'Hand-Drawn Sketchbook', group: 'style', note: 'Crossed pencils, paper airplanes, notebook sheets, quills & compasses' },
  { themeId: 'vhs_camcorder', name: 'VHS Camcorder 1994', group: 'style', note: 'VHS cassettes, REC camcorders, CRT monitors, crosshairs & tapes' },
  { themeId: 'iridescent_foil', name: 'Iridescent Holo Foil', group: 'style', note: 'Holographic prism diamonds, crossed prism rapiers, crystal clusters & glass orbs' },
  { themeId: 'vaporwave_outrun', name: 'Vaporwave / Outrun', group: 'style', note: 'Synthwave sun, neon crossed katanas, cassette tapes, VHS & disco ball' },
  { themeId: 'illuminated_manuscript', name: 'Illuminated Manuscript', group: 'style', note: 'Crossed broadswords, parchment scrolls, wax seals, quills & laurel wreaths' },
  { themeId: 'film_noir', name: 'Film Noir', group: 'style', note: 'Detective fedoras, magnifying glass, crosshairs, dossiers & cameras' },
  { themeId: 'comic_pop_art', name: 'Comic Pop Art', group: 'style', note: 'Action starbursts, speech bubbles, hero masks & sunbursts' },
  { themeId: 'steampunk_brass', name: 'Steampunk Brass', group: 'style', note: 'Airships, brass gears, spyglasses, hourglasses, compasses & rifles' },
  { themeId: 'lofi_matcha', name: 'Lo-Fi Matcha', group: 'style', note: 'Matcha cups, vinyl records, headphones, notebooks & sakura blossoms' },
  { themeId: 'matrix_terminal', name: 'Matrix Terminal', group: 'style', note: 'Bullet-time twin pistols, CRT terminals, data cubes, red/blue pills & floppies' },
  { themeId: 'art_deco_gatsby', name: 'Art Deco Gatsby', group: 'style', note: 'Gilded deco fans, champagne flutes, prism diamonds & midnight clocks' },
  { themeId: 'celestial_tarot', name: 'Celestial Tarot', group: 'style', note: 'Crescent moons, tarot cards, crystal balls, rose windows & chalices' },
  { themeId: 'architect_blueprint', name: 'Architect Blueprint', group: 'style', note: 'Drafting compasses, set squares, wireframes, paper planes & biodomes' },
  { themeId: 'retro_8bit', name: '8-Bit Retro', group: 'style', note: 'Pixel-art sword, treasure chests, pixel hearts, mines & pixel crown' },
  { themeId: 'sci_fi', name: 'Sci-Fi Cyber', group: 'style', note: 'Plasma blasters, starships, holo-cubes, terminals & medkits' },
];

const CARD_GLOW_LEGEND = [
  {
    name: 'Arena Event (Orange)',
    color: '#F97316',
    ring: 'rgba(249,115,22,0.55)',
    desc: 'Tributes caught in, escaping, wounded by, or killed by an active Arena Event (highlighted immediately at event start for affected sectors).',
  },
  {
    name: 'Sponsor Donation (Blue)',
    color: '#38BDF8',
    ring: 'rgba(56,189,248,0.55)',
    desc: 'Tributes receiving a Capitol sponsor parachute or Gamemaker supply drop during the phase.',
  },
  {
    name: 'Romance / Intimacy (Pink)',
    color: '#EC4899',
    ring: 'rgba(236,72,153,0.55)',
    desc: 'Tributes starting a romance, sharing an intimate night, or involved in romantic drama on that page.',
  },
  {
    name: 'Team Betrayal (Purple)',
    color: '#A855F7',
    ring: 'rgba(168,85,247,0.55)',
    desc: 'Tributes who betray their team or turn on an ally (paired with the purple betrayal symbol).',
  },
  {
    name: 'Assimilated "Thing" (Magenta)',
    color: '#E879F9',
    ring: 'rgba(232,121,249,0.65)',
    desc: 'Arctic Horror Station tributes killed and replaced by a shape-shifting Thing—dead and ineligible to win, yet still walking with their team until exposed by fire or blood test.',
  },
  {
    name: 'Combat Clash (Red)',
    color: '#EF4444',
    ring: 'rgba(239,68,68,0.55)',
    desc: 'Tributes actively fighting, wounding, or clashing in lethal encounters.',
  },
  {
    name: 'Alliance Formed (Green)',
    color: '#10B981',
    ring: 'rgba(16,185,129,0.55)',
    desc: 'Tributes forging new teams or recruiting allies during that turn.',
  },
  {
    name: 'Black Lantern Corps (Black)',
    color: '#09090B',
    ring: 'rgba(113,113,122,0.75)',
    desc: 'Green Lantern tributes raised as undead Black Lantern revenants, Black Power Battery bearers, or Evil Black Lantern Minions—shown from the moment they turn onward.',
  },
  {
    name: 'Borg Collective (Dark Green)',
    color: '#15803D',
    ring: 'rgba(21,128,61,0.75)',
    desc: 'Star Trek tributes assimilated into the Borg Collective—shown with a dark emerald Borg glow on and after assimilation.',
  },
  {
    name: 'Revival (White)',
    color: '#F8FAFC',
    ring: 'rgba(248,250,252,0.7)',
    desc: 'Tributes brought back to life (and the ally who revived them) on a revival message.',
  },
  {
    name: 'Fallen on Page (Black)',
    color: '#111827',
    ring: 'rgba(148,163,184,0.45)',
    desc: 'Tributes killed on the current page (shown only from the message where they die onward, never spoiling early messages).',
  },
  {
    name: 'Victor Crown (Yellow / Gold)',
    color: '#FACC15',
    ring: 'rgba(250,204,21,0.6)',
    desc: 'The surviving Victor (or twin District Victors) crowned at the climax of the final page.',
  },
];

export const AssetGalleryTab: React.FC = () => {
  const [globalBannerStyle, setGlobalBannerStyle] = useBannerStyle();
  const [bannerExpanded, setBannerExpanded] = useBannerExpanded();
  const [subTab, setSubTab] = useState<AssetSubTab>('banners');
  const [biomeCategory, setBiomeCategory] = useState<'all' | BiomeCategory>('original');
  const [selectedBiome, setSelectedBiome] = useState<ArenaThemeId | 'special'>('classic');
  const [biomeQuery, setBiomeQuery] = useState('');
  const [previewNight, setPreviewNight] = useState(false);
  const [showEffects, setShowEffects] = useState(true);
  const [weatherPreset, setWeatherPreset] = useState<WeatherPreviewPreset>('normal');
  const [lightbox, setLightbox] = useState<BannerItem | null>(null);
  const [symbolGroupFilter, setSymbolGroupFilter] = useState<'all' | SymbolThemeRow['group']>('all');
  const [symbolQuery, setSymbolQuery] = useState('');
  const [paletteGroupFilter, setPaletteGroupFilter] = useState<string>('all');

  // Audio preview state
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [ambientBiome, setAmbientBiome] = useState<ArenaThemeId>('classic');
  const [ambientPhase, setAmbientPhase] = useState<PageKind>('day');
  const [ambientWeather, setAmbientWeather] = useState<WeatherPreviewPreset>('normal');
  const [lastPlayedCue, setLastPlayedCue] = useState<string | null>(null);

  // Clean up preview ambient if user unmounts Asset Viewer
  useEffect(() => {
    return () => {
      if (ambientPlaying) {
        soundEngine.stopAmbient();
      }
    };
  }, [ambientPlaying]);

  const handlePlayCue = (cue: SoundCue, label: string, count = 1) => {
    if (!soundEngine.isEnabled()) {
      soundEngine.setEnabled(true);
    }
    soundEngine.play(cue, count);
    setLastPlayedCue(label);
  };

  const handleStartAmbientPreview = (
    nextBiome = ambientBiome,
    nextPhase = ambientPhase,
    nextWeather = ambientWeather
  ) => {
    if (!soundEngine.isEnabled()) soundEngine.setEnabled(true);
    if (!soundEngine.isAmbientEnabled()) soundEngine.setAmbientEnabled(true);
    soundEngine.setAmbientContext(
      {
        pageKind: nextPhase,
        arenaThemeId: nextBiome,
        activeWeather: buildPreviewWeather(nextWeather),
      },
      true
    );
    setAmbientPlaying(true);
  };

  const handleStopAmbientPreview = () => {
    soundEngine.stopAmbient();
    soundEngine.stopCannons();
    setAmbientPlaying(false);
  };

  const filteredBiomes = useMemo(() => {
    const q = biomeQuery.trim().toLowerCase();
    return ARENA_THEME_LIST.filter((b) => {
      const meta = getBiomeCatalogMeta(b.id);
      if (!q && biomeCategory !== 'all' && meta.category !== biomeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        (meta.specialTag?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [biomeQuery, biomeCategory]);

  const bannerItems = useMemo<BannerItem[]>(() => {
    if (selectedBiome === 'special') return SPECIAL_BANNERS;
    const theme = ARENA_THEMES[selectedBiome];
    if (!theme) return [];
    const items: BannerItem[] = [
      {
        key: theme.locationBannerKeys.cornucopia,
        title: theme.locationLabels.cornucopia,
        subtitle: 'Location · Central Sector',
        section: 'location',
      },
      {
        key: theme.locationBannerKeys.forest,
        title: theme.locationLabels.forest,
        subtitle: 'Location · Sector 2',
        section: 'location',
      },
      {
        key: theme.locationBannerKeys.field,
        title: theme.locationLabels.field,
        subtitle: 'Location · Sector 3',
        section: 'location',
      },
      {
        key: theme.locationBannerKeys.lake,
        title: theme.locationLabels.lake,
        subtitle: 'Location · Sector 4',
        section: 'location',
      },
    ];

    if (selectedBiome === 'matrix_construct') {
      items.push({
        key: 'mb_matrix_construct_zion_real_world',
        title: 'The Real World: Zion Docklands',
        subtitle: 'Special 5th Location · Jack-Out Real World',
        section: 'location',
      });
    }

    if (selectedBiome === 'star_trek_enterprise') {
      for (const prog of HOLODECK_PROGRAMS) {
        items.push({
          key: prog.bannerKey,
          title: `Deck 11 Holodeck: ${prog.name}`,
          subtitle: `Holodeck Projection (${prog.series}) · ${prog.shortLabel}`,
          section: 'holodeck',
        });
        items.push({
          key: prog.arenaEvent.bannerKey,
          title: prog.arenaEvent.eventName,
          subtitle: `Holodeck Event (${prog.series}) · ${prog.shortLabel}`,
          section: 'holodeck',
          eventId: prog.arenaEvent.bannerKey,
        });
      }
    }

    if (selectedBiome === 'godzilla_tokyo') {
      // Godzilla's 18 bespoke Kaiju Arrival Events + Godzilla vs. Kaiju Fight Events
      for (const k of GODZILLA_KAIJU_BANNER_META) {
        items.push({
          key: `mb_godzilla_tokyo_ev_arrival_${k.id}`,
          title: `Kaiju Arrival: ${k.name}`,
          subtitle: 'Arena Event · Guest Kaiju Entry',
          section: 'kaiju',
          eventId: `arrival_${k.id}`,
        });
        items.push({
          key: `mb_godzilla_tokyo_ev_vs_${k.id}`,
          title: `Godzilla vs. ${k.name}`,
          subtitle: 'Arena Event · Titan Clash',
          section: 'kaiju',
          eventId: `vs_${k.id}`,
        });
      }
    } else {
      for (const loc of ['forest', 'field', 'lake'] as const) {
        for (const ev of theme.arenaEvents[loc]) {
          items.push({
            key: ev.bannerKey,
            title: ev.eventName,
            subtitle: `Arena Event · ${theme.locationLabels[loc]}`,
            section: 'event',
            eventId: ev.bannerKey,
          });
        }
      }
    }

    for (const fe of theme.finalEvents) {
      items.push({
        key: fe.bannerKey,
        title: fe.title,
        subtitle: 'Final Event',
        section: 'final',
        eventId: fe.bannerKey,
      });
    }

    const biomeResults = BIOME_RESULT_BANNERS[selectedBiome];
    if (biomeResults) {
      items.push(...biomeResults);
    }

    return items;
  }, [selectedBiome]);

  const visibleSymbolRows = useMemo(() => {
    const q = symbolQuery.trim().toLowerCase();
    return SYMBOL_THEME_ROWS.filter((r) => {
      if (symbolGroupFilter !== 'all' && r.group !== symbolGroupFilter) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || r.note.toLowerCase().includes(q);
    });
  }, [symbolGroupFilter, symbolQuery]);

  const visiblePalettes = useMemo(() => {
    if (paletteGroupFilter === 'all') return SITE_THEMES;
    return SITE_THEMES.filter((t) => t.group === paletteGroupFilter);
  }, [paletteGroupFilter]);

  const previewArenaId: ArenaThemeId | undefined =
    selectedBiome === 'special' ? 'classic' : selectedBiome;

  return (
    <div className="flex-1 overflow-y-auto flex flex-col">
      {/* Sub-tab header */}
      <div className="px-6 py-3 border-b border-[#2A3441] bg-[#131920] flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5">
          <button
            type="button"
            onClick={() => setSubTab('banners')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'banners'
                ? 'bg-[#D4AF37] text-[#0F1419]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Banners ({ARENA_THEME_LIST.length} Biomes)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('audio')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'audio'
                ? 'bg-[#D4AF37] text-[#0F1419]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            Audio &amp; Soundscapes
          </button>
          <button
            type="button"
            onClick={() => setSubTab('symbols')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'symbols'
                ? 'bg-[#D4AF37] text-[#0F1419]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Theme Symbols ({SYMBOL_THEME_ROWS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('visuals')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'visuals'
                ? 'bg-[#D4AF37] text-[#0F1419]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            Glows &amp; Palettes ({SITE_THEMES.length})
          </button>
        </div>

        {subTab === 'banners' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Realistic vs Vector toggle */}
            <div className="inline-flex rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5">
              {(
                [
                  { id: 'realistic' as BannerStyle, label: 'Realistic' },
                  { id: 'vector' as BannerStyle, label: 'Simple Vector' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGlobalBannerStyle(opt.id)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                    globalBannerStyle === opt.id
                      ? 'bg-[#D4AF37] text-[#0F1419]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPreviewNight((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                previewNight
                  ? 'bg-[#1E293B] border-[#38BDF8]/60 text-[#BAE6FD]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#FDE68A] hover:border-[#D4AF37]/60'
              }`}
            >
              {previewNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {previewNight ? 'Night' : 'Day'}
            </button>

            <button
              type="button"
              onClick={() => setShowEffects((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                showEffects
                  ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Effects: {showEffects ? 'On' : 'Off'}
            </button>
          </div>
        )}
      </div>

      {/* SUB-TAB 1: BANNERS */}
      {subTab === 'banners' && (
        <div className="p-6 space-y-5">
          {/* Weather & Effects Preview Bar */}
          <div className="rounded-xl border border-[#2A3441] bg-[#0F1419]/80 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
              <CloudRain className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Weather Variation</span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {WEATHER_PRESETS.map((w) => {
                const active = weatherPreset === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setWeatherPreset(w.id);
                      if (w.id !== 'normal' && !showEffects) setShowEffects(true);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#BAE6FD]'
                        : 'bg-[#131920] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categorized Biome Selector Bar */}
          <div className="rounded-xl border border-[#2A3441] bg-[#0F1419]/80 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={biomeQuery}
                  onChange={(e) => setBiomeQuery(e.target.value)}
                  placeholder={`Search all ${ARENA_THEME_LIST.length} biomes (e.g. Godzilla, Mordor, Capitol, Gotham...)`}
                  className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#131920] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
                />
                {biomeQuery && (
                  <button
                    type="button"
                    onClick={() => setBiomeQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedBiome('special')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  selectedBiome === 'special'
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                    : 'bg-[#131920] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/50'
                }`}
              >
                Special &amp; General Banners ({SPECIAL_BANNERS.length})
              </button>
            </div>

            {/* Category filter row */}
            <div className="flex flex-wrap gap-1">
              {BIOME_CATEGORIES.map((cat) => {
                const count = ARENA_THEME_LIST.filter(
                  (b) => getBiomeCatalogMeta(b.id).category === cat.id
                ).length;
                const active = biomeCategory === cat.id && !biomeQuery.trim();
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setBiomeCategory(cat.id);
                      setBiomeQuery('');
                    }}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                        : 'bg-[#131920] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setBiomeCategory('all');
                  setBiomeQuery('');
                }}
                className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                  biomeCategory === 'all' && !biomeQuery.trim()
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                    : 'bg-[#131920] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                All ({ARENA_THEME_LIST.length})
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              {filteredBiomes.map((b) => {
                const active = selectedBiome === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBiome(b.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F8FAFC]'
                        : 'bg-[#131920] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: b.accentHex }}
                    />
                    {b.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sectioned Banner Grid */}
          {(['special', 'location', 'holodeck', 'event', 'kaiju', 'final', 'results'] as const).map((sec) => {
            const list = bannerItems.filter((item) => item.section === sec);
            if (list.length === 0) return null;
            const heading =
              sec === 'location'
                ? `Locations (${list.length})`
                : sec === 'holodeck'
                ? `Deck 11 Holodeck Worlds & Events (${list.length})`
                : sec === 'event'
                ? `Regional Arena Events (${list.length})`
                : sec === 'kaiju'
                ? `Kaiju Arrivals & Titan Clashes (${list.length})`
                : sec === 'final'
                ? `Final Events (${list.length})`
                : sec === 'results'
                ? `Biome Results Banners (${list.length})`
                : `Special & General Banners (${list.length})`;
            return (
              <div key={sec} className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                  {heading}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((item, idx) => (
                    <button
                      key={`${item.key}_${idx}`}
                      type="button"
                      onClick={() => setLightbox(item)}
                      className="group text-left rounded-xl border border-[#2A3441] bg-[#0F1419] overflow-hidden hover:border-[#D4AF37]/70 transition-colors cursor-pointer"
                    >
                      <div className="relative aspect-[3/1] w-full overflow-hidden bg-[#0B0F14]">
                        <BannerPreviewByKey
                          bannerKey={item.key}
                          isNight={previewNight}
                          alt={item.title}
                          bannerStyleOverride={globalBannerStyle}
                          showEffects={showEffects}
                          activeWeather={buildPreviewWeather(weatherPreset, item)}
                          arenaThemeId={previewArenaId}
                        />
                        <div className="absolute top-2 right-2 p-1 rounded-md bg-black/60 text-[#F8FAFC] opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div className="px-3 py-2">
                        <div className="text-xs font-semibold text-[#F8FAFC] truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[#94A3B8] truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 2: AUDIO & SOUNDSCAPES */}
      {subTab === 'audio' && (
        <div className="p-6 space-y-6">
          {/* Ambient Soundscape Previewer */}
          <div className="rounded-xl border border-[#2A3441] bg-[#0F1419]/90 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#D4AF37]">
                  Live Biome &amp; Weather Ambient Soundscapes
                </h3>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Audition synthesized Web Audio arena atmospheres across any phase, biome, and weather condition.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {ambientPlaying ? (
                  <button
                    type="button"
                    onClick={handleStopAmbientPreview}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#EF4444] text-white hover:bg-[#DC2626] transition-colors cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Stop Ambient
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleStartAmbientPreview()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#D4AF37] text-[#0F1419] hover:bg-[#E5C158] transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Play Ambient Loop
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-[#CBD5E1]">Biome Atmosphere</span>
                <select
                  value={ambientBiome}
                  onChange={(e) => {
                    const next = e.target.value as ArenaThemeId;
                    setAmbientBiome(next);
                    if (ambientPlaying) handleStartAmbientPreview(next, ambientPhase, ambientWeather);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#131920] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {ARENA_THEME_LIST.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-[#CBD5E1]">Phase Context</span>
                <select
                  value={ambientPhase}
                  onChange={(e) => {
                    const next = e.target.value as PageKind;
                    setAmbientPhase(next);
                    if (ambientPlaying) handleStartAmbientPreview(ambientBiome, next, ambientWeather);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#131920] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {AMBIENT_PAGE_KINDS.map((pk) => (
                    <option key={pk.id} value={pk.id}>
                      {pk.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-semibold text-[#CBD5E1]">Weather Layer</span>
                <select
                  value={ambientWeather}
                  onChange={(e) => {
                    const next = e.target.value as WeatherPreviewPreset;
                    setAmbientWeather(next);
                    if (ambientPlaying) handleStartAmbientPreview(ambientBiome, ambientPhase, next);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#131920] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {WEATHER_PRESETS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* One-Shot Sound Effects Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#D4AF37]">
                Broadcast &amp; Arena Sound Effects ({SOUND_CUE_LIST.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  soundEngine.stopCannons();
                  setLastPlayedCue(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-[#2A3441] bg-[#0F1419] text-[#CBD5E1] hover:border-[#EF4444]/60 hover:text-[#FCA5A5] cursor-pointer"
              >
                <Square className="w-3 h-3" />
                Stop Volleys
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SOUND_CUE_LIST.map((item) => {
                const isLast = lastPlayedCue === item.title;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => handlePlayCue(item.cue, item.title, item.count ?? 1)}
                    className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isLast
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F8FAFC]'
                        : 'bg-[#0F1419] border-[#2A3441] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-bold text-[#F8FAFC]">{item.title}</div>
                      <p className="text-[11px] text-[#94A3B8] leading-snug">{item.description}</p>
                    </div>
                    <span className="p-2 rounded-lg bg-[#181F26] border border-[#2A3441] text-[#D4AF37] shrink-0">
                      <Play className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: THEME SYMBOLS MATRIX */}
      {subTab === 'symbols' && (
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={symbolQuery}
                onChange={(e) => setSymbolQuery(e.target.value)}
                placeholder="Search theme symbols..."
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
              />
              {symbolQuery && (
                <button
                  type="button"
                  onClick={() => setSymbolQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="inline-flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'holiday', label: 'Holidays (8)' },
                  { id: 'franchise', label: 'Franchise & Capitol' },
                  { id: 'arena_season', label: 'Seasons & Arenas' },
                  { id: 'style', label: 'Style Themes' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSymbolGroupFilter(f.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                    symbolGroupFilter === f.id
                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                      : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {visibleSymbolRows.map((row) => (
              <div
                key={row.themeId}
                className="rounded-xl border border-[#2A3441] bg-[#0F1419]/80 p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-[#F8FAFC]">{row.name}</span>
                  <span className="text-[11px] text-[#94A3B8]">{row.note}</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-13 gap-1.5">
                  {SYMBOL_COLUMNS.map((col) => (
                    <div
                      key={col.id}
                      className="flex flex-col items-center justify-center gap-1 rounded-lg bg-[#131920] border border-[#2A3441]/80 py-2 px-1"
                    >
                      <ThemeCategoryIcon
                        cat={col.cat}
                        themeId={row.themeId}
                        isVictorAnnouncement={Boolean(col.isVictor)}
                        className="w-5 h-5 shrink-0"
                      />
                      <span className="text-[9px] text-[#94A3B8] font-medium truncate max-w-full">
                        {col.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: GLOWS & SITE THEME PALETTES */}
      {subTab === 'visuals' && (
        <div className="p-6 space-y-6">
          {/* Tribute Card Glow Legend */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#D4AF37]">
                Tribute Card Glow Colors &amp; Standings Blending
              </h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Chronicle message cards glow strictly for the event happening in that message. Arena Standings cards blend all active glow colors earned on the current page when viewing End-of-Phase standings.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CARD_GLOW_LEGEND.map((g) => (
                <div
                  key={g.name}
                  className="rounded-xl bg-[#0F1419] p-3 flex items-start gap-3 border"
                  style={{
                    borderColor: g.color,
                    boxShadow: `0 0 12px ${g.ring}`,
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 border border-white/30"
                    style={{ backgroundColor: g.color }}
                  />
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#F8FAFC]">{g.name}</div>
                    <p className="text-[11px] text-[#CBD5E1] leading-snug">{g.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Website Theme Color Palettes */}
          <div className="space-y-3 pt-4 border-t border-[#2A3441]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#D4AF37]">
                Website Theme Color Palettes ({SITE_THEMES.length})
              </h3>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'default', label: 'Default' },
                  { id: 'holiday', label: 'Holidays' },
                  { id: 'seasons', label: 'Seasons' },
                  { id: 'arenas', label: 'Arenas' },
                  { id: 'districts', label: 'Districts' },
                  { id: 'panem_books', label: 'Capitol & Books' },
                  { id: 'special', label: 'Special' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setPaletteGroupFilter(g.id)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      paletteGroupFilter === g.id
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {visiblePalettes.map((theme) => (
                <div
                  key={theme.id}
                  className="rounded-xl border border-[#2A3441] p-3 flex items-start justify-between gap-3 overflow-hidden min-w-0"
                  style={{ backgroundColor: theme.palette.bg }}
                >
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-xs font-bold break-words leading-snug"
                      style={{ color: theme.palette.textStrong }}
                    >
                      {theme.name}
                    </div>
                    <div
                      className="text-[10px] break-words leading-snug mt-0.5"
                      style={{ color: theme.palette.textMuted }}
                    >
                      {theme.customUnlockLabel
                        ? `Unlock: ${theme.customUnlockLabel}`
                        : theme.requiredCompletedBiome
                        ? `Unlock: Complete a game in ${ARENA_THEMES[theme.requiredCompletedBiome]?.name ?? theme.name}`
                        : theme.requiredAchievements > 0
                        ? `Unlock: ${theme.requiredAchievements} Achievements`
                        : 'Unlocked by default'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {[
                      theme.palette.bg,
                      theme.palette.surface,
                      theme.palette.accent,
                      theme.palette.textStrong,
                    ].map((hex, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Banner Full-Size Preview */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="w-full max-w-4xl rounded-xl border border-[#D4AF37]/60 bg-[#0F1419] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`${bannerExpanded ? 'aspect-[16/9] max-h-[72vh]' : 'aspect-[3/1]'} w-full bg-black transition-all duration-300`}>
              <BannerPreviewByKey
                bannerKey={lightbox.key}
                isNight={previewNight}
                alt={lightbox.title}
                bannerStyleOverride={globalBannerStyle}
                showEffects={showEffects}
                activeWeather={buildPreviewWeather(weatherPreset, lightbox)}
                arenaThemeId={previewArenaId}
                expanded={bannerExpanded}
              />
            </div>
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#2A3441]">
              <div>
                <div className="text-sm font-bold text-[#F8FAFC]">{lightbox.title}</div>
                <div className="text-xs text-[#94A3B8]">
                  {lightbox.subtitle} · Style: <span className="capitalize">{globalBannerStyle}</span> · Key:{' '}
                  <span className="font-mono">{lightbox.key}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBannerExpanded(!bannerExpanded)}
                  aria-expanded={bannerExpanded}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2A3441] bg-[#181F26] text-[#F8FAFC] hover:border-[#D4AF37]/60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {bannerExpanded ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Collapse
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Expand
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGlobalBannerStyle(globalBannerStyle === 'realistic' ? 'vector' : 'realistic')
                  }
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2A3441] bg-[#181F26] text-[#F8FAFC] hover:border-[#D4AF37]/60 cursor-pointer"
                >
                  {globalBannerStyle === 'realistic' ? 'View Vector' : 'View Realistic'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEffects((v) => !v)}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2A3441] bg-[#181F26] text-[#F8FAFC] hover:border-[#D4AF37]/60 cursor-pointer"
                >
                  Effects: {showEffects ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewNight((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2A3441] bg-[#181F26] text-[#F8FAFC] hover:border-[#D4AF37]/60 cursor-pointer"
                >
                  {previewNight ? <Sun className="w-3.5 h-3.5 text-[#FDE68A]" /> : <Moon className="w-3.5 h-3.5 text-[#BAE6FD]" />}
                  {previewNight ? 'Day' : 'Night'}
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#D4AF37] text-[#0F1419] hover:bg-[#E5C158] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
