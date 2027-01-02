import {
  ARMORS,
  ArenaThemeId,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BossEntitySnapshot,
  CrossBiomeEnvRuleId,
  CrossBiomeGimmickId,
  CrossBiomeThreatId,
  EngineState,
  LocationId,
  LogEntry,
  SimulationPage,
  TributeSnapshot,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getBiomeSuperpowerPool } from './specialBiomeSystems';
import { DRAGON_SPECIES_POOL } from './dragonRiderSystem';
import { pickStarterMonsterForTribute } from './monsterTamerCatalog';
import {
  createOwnedMonster,
  reviveMonstersAtEndOfNight,
  runWildMonsterEncounter,
  syncLeadPartnerFields,
} from './monsterTamerSystem';
import { getPronouns } from './weaponsAndText';

// ============================================================================
// BIOME MAP LAYOUT METADATA (NO ASSUMPTION OF 4 LOCATIONS)
// ============================================================================

export type BiomeMapLayoutKind =
  | 'single_arena'
  | 'standard_4'
  | 'matrix_zion'
  | 'concentric_rings';

export interface BiomeMapLayoutMeta {
  locationCount: number;
  layoutKind: BiomeMapLayoutKind;
  validLocations: LocationId[];
  hasRealWorldPlane?: boolean;
  label: string;
}

export function getBiomeMapLayoutMeta(biomeId: ArenaThemeId): BiomeMapLayoutMeta {
  if (biomeId === 'original_capitol_arena') {
    return {
      locationCount: 1,
      layoutKind: 'single_arena',
      validLocations: ['cornucopia'],
      label: '1 Location (Single Capitol Amphitheater)',
    };
  }
  if (biomeId === 'matrix_construct') {
    return {
      locationCount: 5,
      layoutKind: 'matrix_zion',
      validLocations: ['cornucopia', 'forest', 'field', 'lake'],
      hasRealWorldPlane: true,
      label: '5 Locations (4 Matrix Sectors + Zion Real World)',
    };
  }
  if (biomeId === 'labyrinth_maze') {
    return {
      locationCount: 5,
      layoutKind: 'concentric_rings',
      validLocations: ['cornucopia', 'forest', 'field', 'lake'],
      label: '5 Locations (Concentric Rings 0–4)',
    };
  }
  return {
    locationCount: 4,
    layoutKind: 'standard_4',
    validLocations: ['cornucopia', 'forest', 'field', 'lake'],
    label: '4 Arena Locations',
  };
}

// ============================================================================
// CATALOGS: STARTING GIMMICKS, WORLD THREATS, ENV RULES, WEAPON POOLS
// ============================================================================

export interface CrossBiomeGimmickDef {
  id: CrossBiomeGimmickId;
  label: string;
  shortLabel: string;
  accentHex: string;
  sourceBiomeId: ArenaThemeId;
  category: 'powers' | 'companions' | 'classes';
  description: string;
}

export const CROSS_BIOME_GIMMICKS: CrossBiomeGimmickDef[] = [
  {
    id: 'marvel_powers',
    label: 'Marvel Superpowers',
    shortLabel: 'Marvel',
    accentHex: '#EF4444',
    sourceBiomeId: 'marvel_universe',
    category: 'powers',
    description: 'Tributes awaken iconic Marvel abilities (Lv 1–12) with origin stories and power evolution.',
  },
  {
    id: 'dc_powers',
    label: 'DC Metahuman Powers',
    shortLabel: 'DC Meta',
    accentHex: '#3B82F6',
    sourceBiomeId: 'dc_universe',
    category: 'powers',
    description: 'Tributes gain DC metahuman powers (Speed Force, Kryptonian Might, Amazonian Prowess, etc.).',
  },
  {
    id: 'xmen_mutants',
    label: 'X-Men Mutant X-Gene',
    shortLabel: 'Mutant',
    accentHex: '#F59E0B',
    sourceBiomeId: 'xmen_mansion',
    category: 'powers',
    description: 'Tributes manifest X-Gene mutations (Optic Blasts, Adamantium Claws, Telepathy, Weather Control).',
  },
  {
    id: 'spider_verse',
    label: 'Spider-Verse Totems',
    shortLabel: 'Spider-Verse',
    accentHex: '#EC4899',
    sourceBiomeId: 'spiderman_nyc',
    category: 'powers',
    description: 'Tributes gain Spider-Sense, web-slinging mobility, venom bio-blasts, and acrobatic dodges.',
  },
  {
    id: 'batman_tech',
    label: 'Gotham Vigilante & Tech',
    shortLabel: 'Gotham Tech',
    accentHex: '#94A3B8',
    sourceBiomeId: 'batman_gotham',
    category: 'classes',
    description: 'Tributes spawn with Batman rogue/vigilante gadgets, detective prep, and stealth mastery.',
  },
  {
    id: 'mortal_kombat',
    label: 'Mortal Kombat Konjurings',
    shortLabel: 'Kombatant',
    accentHex: '#F97316',
    sourceBiomeId: 'mortal_kombat_outworld',
    category: 'powers',
    description: 'Tributes wield Outworld martial kombat arts (Hellfire, Cryomancy, Thunder, Shadow Kick).',
  },
  {
    id: 'lantern_rings',
    label: 'Lantern Power Rings',
    shortLabel: 'Lantern',
    accentHex: '#10B981',
    sourceBiomeId: 'green_lantern_oa',
    category: 'powers',
    description: 'Chosen by an Emotional Spectrum ring (Will, Fear, Rage, Hope, Love, Compassion, Avarice).',
  },
  {
    id: 'monster_tamer',
    label: 'Monster Tamer Partners',
    shortLabel: 'Monster Tamer',
    accentHex: '#A855F7',
    sourceBiomeId: 'monster_tamer',
    category: 'companions',
    description: 'Tributes bond with a starter Dark Monster partner and carry Capture Orbs.',
  },
  {
    id: 'dragon_rider',
    label: 'Bonded Dragons',
    shortLabel: 'Dragon Rider',
    accentHex: '#EA580C',
    sourceBiomeId: 'dragon_rider_peaks',
    category: 'companions',
    description: 'Tributes ride a bonded dragon species with aerial firebreath and elemental strengths.',
  },
  {
    id: 'elemental_bending',
    label: 'Elemental Bending Arts',
    shortLabel: 'Bender',
    accentHex: '#06B6D4',
    sourceBiomeId: 'elemental_kingdom',
    category: 'powers',
    description: 'Tributes master Fire, Water, Earth, or Air bending forms that strengthen across phases.',
  },
  {
    id: 'wizard_spells',
    label: 'Wizard School Spellcasting',
    shortLabel: 'Wizard',
    accentHex: '#8B5CF6',
    sourceBiomeId: 'wizard_school',
    category: 'classes',
    description: 'Tributes are sorted into a magical House and wield wands for defensive wards & spell duels.',
  },
  {
    id: 'star_wars_force',
    label: 'Force Sensitivity',
    shortLabel: 'Force User',
    accentHex: '#38BDF8',
    sourceBiomeId: 'star_wars_tatooine',
    category: 'powers',
    description: 'Tributes attune to the Light, Dark, or Gray Force for precognitive parries and telekinesis.',
  },
  {
    id: 'matrix_awakened',
    label: 'Matrix Red-Pill Awakening',
    shortLabel: 'Red Pill',
    accentHex: '#22C55E',
    sourceBiomeId: 'matrix_construct',
    category: 'powers',
    description: 'Tributes see arena code—gaining Bullet-Time projectile dodges and martial Kung Fu uploads.',
  },
  {
    id: 'starfleet_division',
    label: 'Starfleet Divisions',
    shortLabel: 'Starfleet',
    accentHex: '#EAB308',
    sourceBiomeId: 'star_trek_enterprise',
    category: 'classes',
    description: 'Tributes receive Command, Tactical, Science, Medical, or Engineering Starfleet training.',
  },
  {
    id: 'hyrule_hero',
    label: 'Hyrule Hero Hearts & Relics',
    shortLabel: 'Hyrule Hero',
    accentHex: '#14B8A6',
    sourceBiomeId: 'zelda_hyrule',
    category: 'classes',
    description: 'Tributes carry Heart Containers, Hylian Relics, and a Bottled Fairy emergency death-save.',
  },
  {
    id: 'halo_spartan',
    label: 'Halo Spartan Shields',
    shortLabel: 'Spartan',
    accentHex: '#84CC16',
    sourceBiomeId: 'halo_ring',
    category: 'classes',
    description: 'Tributes deploy with rechargeable MJOLNIR energy shields and UNSC combat grenades.',
  },
  {
    id: 'fallout_vault',
    label: 'Fallout Vault Dweller (V.A.T.S.)',
    shortLabel: 'Vault Dweller',
    accentHex: '#FACC15',
    sourceBiomeId: 'fallout_wasteland',
    category: 'classes',
    description: 'Tributes wear a Pip-Boy with V.A.T.S. critical targeting, RadAway, and wasteland perks.',
  },
  {
    id: 'mad_max_vehicles',
    label: 'Mad Max War-Rigs & Guzzoline',
    shortLabel: 'Road Warrior',
    accentHex: '#F97316',
    sourceBiomeId: 'mad_max',
    category: 'classes',
    description: 'Tributes start with jury-rigged Interceptors or War-Rigs powered by scarce Guzzoline for ramming charges and convoy raids.',
  },
  {
    id: 'gothic_bloodlines',
    label: 'Gothic Bloodlines & Hunters',
    shortLabel: 'Gothic Blood',
    accentHex: '#DC2626',
    sourceBiomeId: 'haunted_castle',
    category: 'powers',
    description: 'Tributes spawn as Vampires (night drain), Werewolves (full-moon fury), or Silver-Armed Monster Hunters.',
  },
  {
    id: 'mythic_pantheon',
    label: 'Olympian Blessings & Styx Trials',
    shortLabel: 'Mythic Boon',
    accentHex: '#FBBF24',
    sourceBiomeId: 'celestial_heavens',
    category: 'powers',
    description: 'Tributes bear divine Olympian blessings and a one-time River Styx second-chance trial upon lethal injury.',
  },
  {
    id: 'cyberpunk_chrome',
    label: 'Cyberpunk Chrome & Cyberpsychosis',
    shortLabel: 'Netrunner',
    accentHex: '#06B6D4',
    sourceBiomeId: 'cyberpunk_city',
    category: 'classes',
    description: 'Sandevistan reflexes, Mantis Blades, and ICE-breaker hacks—with rising risk of cyberpsychosis overdrive.',
  },
  {
    id: 'fairytale_archetypes',
    label: 'Fairytale Archetypes & Potions',
    shortLabel: 'Fairytale',
    accentHex: '#84CC16',
    sourceBiomeId: 'shreks_swamp',
    category: 'classes',
    description: 'Ogre might, Swashbuckling Cat agility, or Fairy Godmother potion deals carried into any arena.',
  },
  {
    id: 'springfield_chaos',
    label: 'Springfield Quirks & Stonecutters',
    shortLabel: 'Springfield',
    accentHex: '#FACC15',
    sourceBiomeId: 'springfield',
    category: 'classes',
    description: 'Cartoon durability, Duff/Krusty survival quirks, and secret Stonecutters lodge pacts.',
  },
  {
    id: 'camelot_chivalry',
    label: 'Arthurian Chivalry & Knighthood',
    shortLabel: 'Round Table',
    accentHex: '#EAB308',
    sourceBiomeId: 'camelot',
    category: 'classes',
    description: 'Tributes follow the Camelot Code of Chivalry—earning Round Table Knighthood (+combat & favor) or falling as Oathbreakers open to Morgana’s dark bargains.',
  },
  {
    id: 'egypt_pantheon',
    label: 'Egyptian Pantheon Patronage',
    shortLabel: 'Nile Pantheon',
    accentHex: '#F59E0B',
    sourceBiomeId: 'ancient_egypt',
    category: 'classes',
    description: 'Tributes receive divine patronage from Ra (daytime power & heat ward), Anubis (night prowess & curse ward), Isis (Ankh of Rebirth fatal-blow save), or Set (storm & Blood Moon fury).',
  },
];

export interface CrossBiomeThreatDef {
  id: CrossBiomeThreatId;
  label: string;
  accentHex: string;
  sourceBiomeId: ArenaThemeId;
  kind: 'outbreak' | 'boss';
  description: string;
}

export const CROSS_BIOME_THREATS: CrossBiomeThreatDef[] = [
  {
    id: 'the_thing',
    label: 'The Thing (Secret Imitation)',
    accentHex: '#F43F5E',
    sourceBiomeId: 'arctic_station',
    kind: 'outbreak',
    description: 'A hidden shapeshifting organism infects a tribute at start (layered on top of any gimmick!) and silently assimilates victims.',
  },
  {
    id: 'borg_collective',
    label: 'Borg Assimilation Collective',
    accentHex: '#10B981',
    sourceBiomeId: 'star_trek_enterprise',
    kind: 'outbreak',
    description: 'Borg drones beam into the arena, assimilating fallen or isolated tributes into an adapting hive.',
  },
  {
    id: 'blackest_night',
    label: 'Blackest Night (Black Lanterns)',
    accentHex: '#94A3B8',
    sourceBiomeId: 'green_lantern_oa',
    kind: 'outbreak',
    description: 'Black Power Rings descend after bloodshed, reanimating fallen tributes as undead Black Lanterns.',
  },
  {
    id: 'agent_smith_virus',
    label: 'Agent Smith Viral Clones',
    accentHex: '#22C55E',
    sourceBiomeId: 'matrix_construct',
    kind: 'outbreak',
    description: 'Self-replicating Agent Smith programs hunt across sectors, overwriting weakened tributes.',
  },
  {
    id: 'xenomorph_hive',
    label: 'Xenomorph Hive & Facehuggers',
    accentHex: '#84CC16',
    sourceBiomeId: 'hadleys_hope',
    kind: 'outbreak',
    description: 'Acid-blooded Xenomorph stalkers and eggs infest dark corridors, ambushing tributes at night.',
  },
  {
    id: 'zombie_horde',
    label: 'Undead Walker Horde',
    accentHex: '#65A30D',
    sourceBiomeId: 'zombie_apocalypse',
    kind: 'outbreak',
    description: 'Wandering shamblers swarm noisy firefights and turn unburned corpses into fresh walkers.',
  },
  {
    id: 'godzilla_kaiju',
    label: 'Roaming Kaiju (Godzilla)',
    accentHex: '#38BDF8',
    sourceBiomeId: 'godzilla_tokyo',
    kind: 'boss',
    description: 'Godzilla stomps between arena locations unleashing Atomic Breath shockwaves and clashing with rival bosses.',
  },
  {
    id: 'predator_hunter',
    label: 'Cloaked Yautja Predator',
    accentHex: '#F97316',
    sourceBiomeId: 'predator_jungle',
    kind: 'boss',
    description: 'An honor-bound cloaked Yautja stalks the deadliest armed tributes with plasmacaster & wristblades.',
  },
  {
    id: 'mouse_king',
    label: 'The Seven-Headed Mouse King',
    accentHex: '#D946EF',
    sourceBiomeId: 'nutcracker_kingdom',
    kind: 'boss',
    description: 'The crowned Mouse King and rat skirmishers raid camps and duel armed tributes across the arena.',
  },
  {
    id: 'one_ring_sauron',
    label: 'The One Ring & Nazgûl Wraiths',
    accentHex: '#F59E0B',
    sourceBiomeId: 'lotr_mordor',
    kind: 'boss',
    description: 'The One Ring grants lethal power and invisibility while Ringwraiths relentlessly hunt its bearer.',
  },
  {
    id: 'sandworms',
    label: 'Arrakis Giant Sandworms',
    accentHex: '#D97706',
    sourceBiomeId: 'dune_arrakis',
    kind: 'boss',
    description: 'Colossal Shai-Hulud sandworms burst beneath rhythmic footsteps in outer sectors.',
  },
  {
    id: 'fnaf_animatronics',
    label: 'Nighttime Animatronics',
    accentHex: '#A855F7',
    sourceBiomeId: 'fnaf_pizzeria',
    kind: 'boss',
    description: 'Possessed animatronic stalkers roam the arena every Night phase hunting lone sleepers.',
  },
  {
    id: 'minotaur_hunter',
    label: 'The Roaming Minotaur',
    accentHex: '#DC2626',
    sourceBiomeId: 'labyrinth_maze',
    kind: 'boss',
    description: 'The bull-headed colossus of Knossos charges through sectors wielding a massive bronze labrys.',
  },
  {
    id: 'wonderland_bosses',
    label: 'Queen of Hearts & Jabberwock',
    accentHex: '#E11D48',
    sourceBiomeId: 'wonderland',
    kind: 'boss',
    description: 'Card Soldiers and the snapping Jabberwock stalk the arena demanding heads.',
  },
  {
    id: 'candyland_bosses',
    label: 'Lord Licorice & Frostine',
    accentHex: '#EC4899',
    sourceBiomeId: 'candyland',
    kind: 'boss',
    description: 'Lord Licorice lays sticky ambushes while Queen Frostine grants frost-sugar blessings.',
  },
  {
    id: 'wonka_golden_tickets',
    label: 'Wonka Golden Tickets & Oompa Hazards',
    accentHex: '#EAB308',
    sourceBiomeId: 'willy_wonka_factory',
    kind: 'boss',
    description: '5 Golden Tickets hide across the arena granting huge sponsor boons—alongside whimsical factory hazards.',
  },
  {
    id: 'giant_housecat',
    label: 'Colossal Prowling Housecat',
    accentHex: '#EA580C',
    sourceBiomeId: 'giant_house',
    kind: 'boss',
    description: 'A house-sized tabby predator prowls sectors day and night, swatting unwary tributes unless distracted.',
  },
  {
    id: 'giant_roomba',
    label: 'Rogue Robotic Vacuum (Roomba)',
    accentHex: '#EF4444',
    sourceBiomeId: 'giant_house',
    kind: 'boss',
    description: 'A towering autonomous vacuum sweeps across the arena floor, battering low-agility tributes and clearing loose trails.',
  },
  {
    id: 'arch_demon_balrog',
    label: 'Malphas, Arch-Demon Balrog',
    accentHex: '#F97316',
    sourceBiomeId: 'infernal_hellscape',
    kind: 'boss',
    description: 'A winged colossus of shadow and flame prowls the arena with a blazing fire-whip — supercharged during Heatwaves and Blood Moons.',
  },
  {
    id: 'brood_mother_queen',
    label: 'Vespa, Brood-Mother Hornet Queen',
    accentHex: '#F59E0B',
    sourceBiomeId: 'giant_insect_hive',
    kind: 'boss',
    description: 'A colossal venomous hornet matriarch hunts across sectors, targeting Royal Jelly thieves and Alarm-Marked prey.',
  },
  {
    id: 'xeno_queen_boss',
    label: 'Xenomorph Queen & Egg Chamber',
    accentHex: '#A3E635',
    sourceBiomeId: 'hadleys_hope',
    kind: 'boss',
    description: 'A towering Xenomorph Queen spawns independently with Facehugger eggs—mixable with or without standard Xeno stalkers.',
  },
  {
    id: 'comic_crisis_bosses',
    label: 'Comic Crisis Villains (Thanos / Darkseid)',
    accentHex: '#A855F7',
    sourceBiomeId: 'marvel_universe',
    kind: 'boss',
    description: 'An omega-level supervillain (Thanos, Darkseid, Magneto, or Master Mold) invades the arena and clashes with other bosses.',
  },
  {
    id: 'gothic_monsters',
    label: 'Classic Gothic Monsters (Dracula & Co.)',
    accentHex: '#B91C1C',
    sourceBiomeId: 'haunted_castle',
    kind: 'boss',
    description: 'Count Dracula, Frankenstein’s Monster, or the Crypt Mummy stalk the arena—strongest under nightfall and Blood Moons.',
  },
  {
    id: 'eldritch_awakening',
    label: 'Eldritch Cult & Star-Spawn Awakening',
    accentHex: '#14B8A6',
    sourceBiomeId: 'lovecraft',
    kind: 'outbreak',
    description: 'An escalating Cosmic Awakening meter erodes sanity, recruits Old One Cultists, and manifests a Star-Spawn colossus.',
  },
  {
    id: 'halo_flood_outbreak',
    label: 'Halo Flood Parasite Outbreak',
    accentHex: '#65A30D',
    sourceBiomeId: 'halo_ring',
    kind: 'outbreak',
    description: 'Flood Infection Forms swarm sectors and turn fallen or overwhelmed tributes into relentless Combat Forms.',
  },
  {
    id: 'backrooms_entities',
    label: 'Backrooms Entities (Smilers & Skin-Stealers)',
    accentHex: '#EAB308',
    sourceBiomeId: 'the_backrooms',
    kind: 'boss',
    description: 'Lurking Smilers, Skin-Stealers, and Partygoers prowl dark corridors and ambush isolated survivors.',
  },
  {
    id: 'fairytale_dragon',
    label: 'Castle Dragon & Fairytale Torch Mob',
    accentHex: '#EF4444',
    sourceBiomeId: 'shreks_swamp',
    kind: 'boss',
    description: 'A fire-breathing Castle Dragon swoops across sectors alongside angry pitchfork mobs hunting tributes.',
  },
  {
    id: 'leviathan_immune_swarm',
    label: 'Leviathan Macrophage Immune Swarm',
    accentHex: '#E11D48',
    sourceBiomeId: 'living_leviathan',
    kind: 'boss',
    description: 'Violence spikes Immune Alert and draws a fightable roaming Macrophage Swarm that tags and hunts antibody-marked fighters across sectors.',
  },
  {
    id: 'dragon_elder_wyrm',
    label: 'Roaming Mythic Elder Dragon',
    accentHex: '#F97316',
    sourceBiomeId: 'dragon_rider_peaks',
    kind: 'boss',
    description: 'An ancient Mythic Elder Wyrm (Red Death, Bewilderbeast, or Skrill-Lord) prowls the skies—tributes can flee, sky-raid for the Alpha Wyrm Crest, or attempt a rare Mythic Bond.',
  },
  {
    id: 'dragon_hunter_fleet',
    label: 'Dragon-Hunter Trapper Airship Fleet',
    accentHex: '#64748B',
    sourceBiomeId: 'dragon_rider_peaks',
    kind: 'boss',
    description: 'Iron-clad Trapper Skiffs patrol the arena firing weighted dragon-root nets that Ground flyers; torching an airship drops Sky-Bolas, Scale Mail, and Trapper weapons.',
  },
  {
    id: 'camelot_knights_boss',
    label: 'The Green Knight & Mordred’s Black Knight',
    accentHex: '#10B981',
    sourceBiomeId: 'camelot',
    kind: 'boss',
    description: 'The Green Knight roams issuing the Beheading Game (rewarding the Green Girdle death-save) while Mordred’s Black Knight stalks Excalibur & armored champions.',
  },
  {
    id: 'egypt_mummy_ammit_boss',
    label: 'Awakened Mummy-Lord & Ammit the Devourer',
    accentHex: '#D97706',
    sourceBiomeId: 'ancient_egypt',
    kind: 'boss',
    description: 'The Awakened Pharaoh Mummy-Lord stalks tomb-raiders guarding the one-of-a-kind Solar Crook & Flail of Ra, while Ammit the Devourer hunts ruthless Heavy-Hearted killers.',
  },
];

export interface CrossBiomeEnvRuleDef {
  id: CrossBiomeEnvRuleId;
  label: string;
  accentHex: string;
  sourceBiomeId: ArenaThemeId;
  description: string;
}

export const CROSS_BIOME_ENV_RULES: CrossBiomeEnvRuleDef[] = [
  {
    id: 'fallout_radiation',
    label: 'Wasteland Radiation & Rads',
    accentHex: '#84CC16',
    sourceBiomeId: 'fallout_wasteland',
    description: 'Background fallout accumulates Rads on tributes each phase, weakening STR unless cleared with RadAway.',
  },
  {
    id: 'dune_spice_water',
    label: 'Harsh Dehydration & Spice Melange',
    accentHex: '#F59E0B',
    sourceBiomeId: 'dune_arrakis',
    description: 'Thirst drains faster while rare Spice blooms grant temporary prescient combat reflexes.',
  },
  {
    id: 'clockwork_mainsprings',
    label: 'Clockwork Wind-Up Keys & Midnight Chime',
    accentHex: '#A78BFA',
    sourceBiomeId: 'nutcracker_kingdom',
    description: 'Tributes wind brass mainsprings to stay sharp or risk stiffening when the midnight chime strikes.',
  },
  {
    id: 'candyland_shortcuts',
    label: 'Rainbow Shortcuts & Molasses Traps',
    accentHex: '#EC4899',
    sourceBiomeId: 'candyland',
    description: 'Hidden rainbow paths slingshot tributes across sectors while sticky traps snare careless runners.',
  },
  {
    id: 'wonderland_potions',
    label: 'Drink Me / Eat Me Size Potions',
    accentHex: '#38BDF8',
    sourceBiomeId: 'wonderland',
    description: 'Mystery vials shrink tributes for stealth or embiggen them for monstrous melee strength.',
  },
  {
    id: 'capitol_pods',
    label: 'Hidden Capitol Mutts & Trap Pods',
    accentHex: '#EF4444',
    sourceBiomeId: 'capitol_city',
    description: 'Concealed Capitol street pods trigger black-tar floods, laser grids, or meat-grinder traps.',
  },
  {
    id: 'escape_gate',
    label: 'Secret Escape Exit (Alternate Win)',
    accentHex: '#10B981',
    sourceBiomeId: 'alcatraz_prison',
    description: 'Clever INT-focused tributes can assemble 3 escape components and flee the arena to claim survival!',
  },
  {
    id: 'rebel_breakout',
    label: 'Rebel Arena Breakout (Destroy Forcefield)',
    accentHex: '#F97316',
    sourceBiomeId: 'archipelago',
    description: 'Allied rebels can advance a 5-stage sabotage plan to shatter the arena dome and rescue survivors!',
  },
  {
    id: 'giant_appliance_chaos',
    label: 'Giant Footsteps & Appliance Chaos',
    accentHex: '#D97706',
    sourceBiomeId: 'giant_house',
    description: 'Colossal footsteps shake the floor by day while overhead ceiling-fan gales, kitchen steam bursts, and nocturnal pests rattle the arena.',
  },
  {
    id: 'gothic_curses',
    label: 'Vampirism & Lycanthropy Curses',
    accentHex: '#DC2626',
    sourceBiomeId: 'haunted_castle',
    description: 'Dark bites spread Vampirism (night prowess, kill-healing, daylight burn) and Lycanthropy (full-moon Werewolf frenzy) into any arena.',
  },
  {
    id: 'eldritch_portals',
    label: 'Forbidden Tomes & Eldritch Portals',
    accentHex: '#14B8A6',
    sourceBiomeId: 'lovecraft',
    description: 'Waterlogged occult grimoires grant dark power at the cost of sanity — pushing broken minds to become Old One Cultists and tear open sanity-draining rifts.',
  },
  {
    id: 'faustian_pacts',
    label: 'Faustian Demon Pacts & Soul Debt',
    accentHex: '#EF4444',
    sourceBiomeId: 'infernal_hellscape',
    description: 'Mephistopheles tempts desperate tributes with healing, Hellfire Might, and lethal-blow bargains — binding debtors to a Blood Tithe hunted by Hellhound Debt-Collectors.',
  },
  {
    id: 'hive_swarm_patrols',
    label: 'Hive Pheromones & Swarm Patrols',
    accentHex: '#EAB308',
    sourceBiomeId: 'giant_insect_hive',
    description: 'Giant soldier-ant patrols sweep sectors unless masked by Hive Pheromone Glands, while cunning rivals hurl Alarm Pheromone Sacs to paint targets for the swarm.',
  },
  {
    id: 'fnaf_power_and_doors',
    label: 'FNAF Night Power Grid & Security Doors',
    accentHex: '#F59E0B',
    sourceBiomeId: 'fnaf_pizzeria',
    description: '0–100% night battery reserve lets tributes lock steel blast doors against night threats—but hitting 0% triggers a lethal blackout!',
  },
  {
    id: 'fnaf_music_box',
    label: 'Prize Corner Music Box (The Puppet)',
    accentHex: '#F43F5E',
    sourceBiomeId: 'fnaf_pizzeria',
    description: 'An unwinding Music Box must be wound each cycle or The Puppet awakens and glides past every defense to claim a victim.',
  },
  {
    id: 'sinking_floodwaters',
    label: 'Rising Floodwaters & Sinking Countdown',
    accentHex: '#0EA5E9',
    sourceBiomeId: 'sinking_ocean_liner',
    description: 'Rising water progressively floods arena sectors phase by phase, forcing survivors toward high ground and desperate final stands.',
  },
  {
    id: 'backrooms_noclip',
    label: 'Backrooms No-Clip Reality Shifts',
    accentHex: '#CA8A04',
    sourceBiomeId: 'the_backrooms',
    description: 'Unstable geometry randomly no-clips tributes between sectors, breaking up alliances and dropping rivals straight into ambushes.',
  },
  {
    id: 'holodeck_glitches',
    label: 'Star Trek Holodeck Safety-Off Glitches',
    accentHex: '#38BDF8',
    sourceBiomeId: 'star_trek_enterprise',
    description: 'Malfunctioning holographic emitters conjure lethal historical traps, phantom duelists, or emergency med-bays mid-phase.',
  },
  {
    id: 'cordyceps_spores',
    label: 'Cordyceps Spore Haze & Reanimation',
    accentHex: '#A855F7',
    sourceBiomeId: 'mushroom_forest',
    description: 'Floating fungal spores infect weakened tributes and raise fallen corpses as roaming Cordyceps Spore-Husks.',
  },
  {
    id: 'poison_paradise',
    label: '50th Games Poison Paradise',
    accentHex: '#EC4899',
    sourceBiomeId: 'fiftieth_hunger_games',
    description: 'Deceptively lush flora, fruit, and sparkling water conceal deadly Capitol toxins unless purified or identified by sharp INT.',
  },
  {
    id: 'leviathan_gastric_peristalsis',
    label: 'Gastric Acid Tides & Peristalsis Shifts',
    accentHex: '#84CC16',
    sourceBiomeId: 'living_leviathan',
    description: 'Periodic digestive acid surges corrode unshielded gear while violent muscular peristalsis waves shove tributes between sectors.',
  },
  {
    id: 'dragon_sky_thermals',
    label: 'Volcanic Sky-Thermals & Cliff-Shear',
    accentHex: '#F97316',
    sourceBiomeId: 'dragon_rider_peaks',
    description: 'Shifting Dragonspire air currents alternate between Caldera Super-Thermals (+high-ground strike), Cliff-Shear Downdrafts (Grounding flyers), and Freezing Fjord Gales.',
  },
  {
    id: 'camelot_relic_quest',
    label: 'Excalibur & Holy Grail Relic Quest',
    accentHex: '#EAB308',
    sourceBiomeId: 'camelot',
    description: 'Plants the one-of-a-kind Sword in the Stone at the central hub and opens a multi-step Holy Grail quest granting miraculous healing, death-saves, or Grail Ascension Victory.',
  },
  {
    id: 'egypt_plagues_tombs',
    label: 'Pharaoh’s Curse, Tomb Raids & Desert Plagues',
    accentHex: '#D97706',
    sourceBiomeId: 'ancient_egypt',
    description: 'Opens plunderable tombs yielding Royal Regalia and Bronze-Age arms while unleashing the Pharaoh’s Curse, locust plagues, and optional Living Pharaoh Ascension.',
  },
];

export interface CrossBiomeWeaponPoolDef {
  id: string;
  label: string;
  accentHex: string;
  weaponIds: string[];
}

export const CROSS_BIOME_WEAPON_POOLS: CrossBiomeWeaponPoolDef[] = [
  {
    id: 'star_wars',
    label: 'Star Wars Armory',
    accentHex: '#38BDF8',
    weaponIds: ['sw_dl44_blaster', 'sw_e11_blaster', 'sw_vibroblade', 'sw_bowcaster', 'sw_lightsaber', 'sw_darksaber'],
  },
  {
    id: 'halo',
    label: 'Halo UNSC & Covenant',
    accentHex: '#84CC16',
    weaponIds: ['halo_m6d_magnum', 'halo_ma5b_rifle', 'halo_battle_rifle', 'halo_needler', 'halo_energy_sword', 'halo_gravity_hammer'],
  },
  {
    id: 'scifi_alien',
    label: 'Colonial Marines & Yautja',
    accentHex: '#10B981',
    weaponIds: ['aliens_m41a_pulse_rifle', 'aliens_m56_smartgun', 'aliens_m240_incinerator', 'pred_yautja_wristblades', 'pred_m134_minigun', 'pred_plasmacaster'],
  },
  {
    id: 'fantasy_mythic',
    label: 'Middle-earth, Hyrule & Labyrinth',
    accentHex: '#D4AF37',
    weaponIds: ['lotr_sting_blade', 'lotr_dwarven_axe', 'zelda_master_sword', 'zelda_ancient_bow', 'lab_minotaur_labrys', 'lab_daedalus_bow'],
  },
  {
    id: 'wasteland_cyber',
    label: 'Fallout & Cyberpunk',
    accentHex: '#FACC15',
    weaponIds: ['fo_10mm_pistol', 'fo_laser_rifle', 'fo_power_fist', 'fo_plasma_rifle', 'fo_fat_man', 'mtx_katana_code'],
  },
  {
    id: 'starfleet',
    label: 'Starfleet & Klingon',
    accentHex: '#F59E0B',
    weaponIds: ['st_hand_phaser', 'st_phaser_rifle', 'st_batleth', 'st_mekleth', 'st_tr116_rifle'],
  },
  {
    id: 'giant_house',
    label: "Giant's House Miniature Gear",
    accentHex: '#D97706',
    weaponIds: [
      'giant_sewing_needle',
      'giant_razor_blade',
      'giant_rubber_band_bow',
      'giant_toothpick_javelin',
      'giant_matchstick_torch',
      'giant_thumbtack_caltrops',
      'giant_mousetrap_snare',
      'giant_magnifying_lens',
    ],
  },
  {
    id: 'giant_insect_hive',
    label: 'Giant Insect Hive Chitin Armory',
    accentHex: '#EAB308',
    weaponIds: [
      'hive_silk_whip',
      'hive_fang_daggers',
      'hive_mantis_bow',
      'hive_acid_spitter',
      'hive_chitin_scythe',
      'hive_venom_stinger',
      'hive_goliath_maul',
      'hive_twin_scythes',
      'hive_queen_stinger',
    ],
  },
  {
    id: 'living_leviathan',
    label: 'Living Leviathan Bio-Arsenal',
    accentHex: '#E11D48',
    weaponIds: [
      'lev_boarding_cutlass',
      'lev_antibody_phial',
      'lev_bile_sprayer',
      'lev_whale_bomb',
      'lev_bone_glaive',
      'lev_nerve_whip',
      'lev_harpoon_relic',
    ],
  },
  {
    id: 'dragon_rider_peaks',
    label: 'Dragon-Rider & Trapper Armory',
    accentHex: '#F97316',
    weaponIds: [
      'dragon_sky_bola',
      'dragon_root_crossbow',
      'dragon_trapper_harpoon',
      'dragon_ember_lance',
    ],
  },
  {
    id: 'camelot',
    label: 'Camelot & Round Table Armory',
    accentHex: '#EAB308',
    weaponIds: [
      'pendragon_broadsword',
      'camelot_poleaxe',
      'jousting_lance',
      'english_longbow',
      'mordred_cursed_flail',
    ],
  },
  {
    id: 'ancient_egypt',
    label: 'Ancient Egypt Bronze-Age Armory',
    accentHex: '#F59E0B',
    weaponIds: [
      'pharaoh_khopesh',
      'anubis_staff',
      'asp_fang_daggers',
      'chariot_javelin',
      'pharaoh_war_mace',
      'composite_nomad_bow',
    ],
  },
];

// ============================================================================
// BIOME COMPATIBILITY MATRIX (ACCOUNTS FOR 1-LOC, 5-LOC, LABYRINTH RINGS)
// ============================================================================

export interface CrossBiomeCompatibility {
  compatible: boolean;
  reason?: string;
}

const NATIVE_GIMMICK_BY_BIOME: Partial<Record<ArenaThemeId, CrossBiomeGimmickId>> = {
  marvel_universe: 'marvel_powers',
  dc_universe: 'dc_powers',
  xmen_mansion: 'xmen_mutants',
  spiderman_nyc: 'spider_verse',
  batman_gotham: 'batman_tech',
  mortal_kombat_outworld: 'mortal_kombat',
  green_lantern_oa: 'lantern_rings',
  monster_tamer: 'monster_tamer',
  dragon_rider_peaks: 'dragon_rider',
  elemental_kingdom: 'elemental_bending',
  wizard_school: 'wizard_spells',
  star_wars_tatooine: 'star_wars_force',
  matrix_construct: 'matrix_awakened',
  star_trek_enterprise: 'starfleet_division',
  zelda_hyrule: 'hyrule_hero',
  halo_ring: 'halo_spartan',
  fallout_wasteland: 'fallout_vault',
  mad_max: 'mad_max_vehicles',
  haunted_castle: 'gothic_bloodlines',
  celestial_heavens: 'mythic_pantheon',
  hades_underworld: 'mythic_pantheon',
  cyberpunk_city: 'cyberpunk_chrome',
  shreks_swamp: 'fairytale_archetypes',
  springfield: 'springfield_chaos',
  camelot: 'camelot_chivalry',
  ancient_egypt: 'egypt_pantheon',
};

const NATIVE_THREATS_BY_BIOME: Partial<Record<ArenaThemeId, CrossBiomeThreatId[]>> = {
  arctic_station: ['the_thing'],
  star_trek_enterprise: ['borg_collective'],
  green_lantern_oa: ['blackest_night'],
  matrix_construct: ['agent_smith_virus'],
  hadleys_hope: ['xenomorph_hive', 'xeno_queen_boss'],
  orbital_station: ['xenomorph_hive'],
  avp_pyramid: ['xenomorph_hive', 'xeno_queen_boss', 'predator_hunter'],
  zombie_apocalypse: ['zombie_horde'],
  godzilla_tokyo: ['godzilla_kaiju'],
  predator_jungle: ['predator_hunter'],
  nutcracker_kingdom: ['mouse_king'],
  lotr_mordor: ['one_ring_sauron'],
  lotr_shire: ['one_ring_sauron'],
  lotr_rivendell: ['one_ring_sauron'],
  lotr_minas_tirith: ['one_ring_sauron'],
  lotr_moria: ['one_ring_sauron'],
  lotr_lothlorien: ['one_ring_sauron'],
  lotr_helms_deep: ['one_ring_sauron'],
  lotr_edoras: ['one_ring_sauron'],
  lotr_erebor: ['one_ring_sauron'],
  lotr_mirkwood: ['one_ring_sauron'],
  lotr_laketown: ['one_ring_sauron'],
  lotr_isengard: ['one_ring_sauron'],
  dune_arrakis: ['sandworms'],
  fnaf_pizzeria: ['fnaf_animatronics'],
  labyrinth_maze: ['minotaur_hunter'],
  wonderland: ['wonderland_bosses'],
  candyland: ['candyland_bosses'],
  willy_wonka_factory: ['wonka_golden_tickets'],
  giant_house: ['giant_housecat', 'giant_roomba'],
  infernal_hellscape: ['arch_demon_balrog'],
  giant_insect_hive: ['brood_mother_queen'],
  marvel_universe: ['comic_crisis_bosses'],
  dc_universe: ['comic_crisis_bosses'],
  xmen_mansion: ['comic_crisis_bosses'],
  spiderman_nyc: ['comic_crisis_bosses'],
  haunted_castle: ['gothic_monsters'],
  lovecraft: ['eldritch_awakening'],
  halo_ring: ['halo_flood_outbreak'],
  the_backrooms: ['backrooms_entities'],
  shreks_swamp: ['fairytale_dragon'],
  living_leviathan: ['leviathan_immune_swarm'],
  dragon_rider_peaks: ['dragon_elder_wyrm', 'dragon_hunter_fleet'],
  camelot: ['camelot_knights_boss'],
  ancient_egypt: ['egypt_mummy_ammit_boss'],
};

const NATIVE_ENV_RULES_BY_BIOME: Partial<Record<ArenaThemeId, CrossBiomeEnvRuleId[]>> = {
  fallout_wasteland: ['fallout_radiation'],
  dune_arrakis: ['dune_spice_water'],
  nutcracker_kingdom: ['clockwork_mainsprings'],
  candyland: ['candyland_shortcuts'],
  wonderland: ['wonderland_potions'],
  capitol_city: ['capitol_pods'],
  alcatraz_prison: ['escape_gate'],
  labyrinth_maze: ['escape_gate'],
  archipelago: ['rebel_breakout'],
  giant_house: ['giant_appliance_chaos'],
  haunted_castle: ['gothic_curses'],
  lovecraft: ['eldritch_portals'],
  infernal_hellscape: ['faustian_pacts'],
  giant_insect_hive: ['hive_swarm_patrols'],
  fnaf_pizzeria: ['fnaf_power_and_doors', 'fnaf_music_box'],
  sinking_ocean_liner: ['sinking_floodwaters'],
  the_backrooms: ['backrooms_noclip'],
  star_trek_enterprise: ['holodeck_glitches'],
  mushroom_forest: ['cordyceps_spores'],
  fiftieth_hunger_games: ['poison_paradise'],
  living_leviathan: ['leviathan_gastric_peristalsis'],
  dragon_rider_peaks: ['dragon_sky_thermals'],
  camelot: ['camelot_relic_quest'],
  ancient_egypt: ['egypt_plagues_tombs'],
};

export function getNativeGimmickForBiome(biomeId: ArenaThemeId): CrossBiomeGimmickId | null {
  return NATIVE_GIMMICK_BY_BIOME[biomeId] ?? null;
}

export function getCrossBiomeCompatibility(
  biomeId: ArenaThemeId,
  kind: 'gimmick' | 'threat' | 'env_rule',
  id: string
): CrossBiomeCompatibility {
  const layout = getBiomeMapLayoutMeta(biomeId);

  if (kind === 'gimmick') {
    if (NATIVE_GIMMICK_BY_BIOME[biomeId] === id) {
      return { compatible: false, reason: 'Already native to this biome' };
    }
    return { compatible: true };
  }

  if (kind === 'threat') {
    if (NATIVE_THREATS_BY_BIOME[biomeId]?.includes(id as CrossBiomeThreatId)) {
      return { compatible: false, reason: 'Already native to this biome' };
    }
    if (layout.layoutKind === 'single_arena') {
      if (id === 'sandworms' || id === 'fnaf_animatronics') {
        return { compatible: false, reason: 'Requires multi-location arena & night phases' };
      }
    }
    return { compatible: true };
  }

  // env_rule
  if (NATIVE_ENV_RULES_BY_BIOME[biomeId]?.includes(id as CrossBiomeEnvRuleId)) {
    return { compatible: false, reason: 'Already native to this biome' };
  }
  if (layout.layoutKind === 'single_arena') {
    if (
      id === 'candyland_shortcuts' ||
      id === 'escape_gate' ||
      id === 'rebel_breakout' ||
      id === 'clockwork_mainsprings'
    ) {
      return { compatible: false, reason: 'Requires a multi-location arena' };
    }
  }
  if (layout.layoutKind === 'concentric_rings') {
    if (id === 'candyland_shortcuts' || id === 'rebel_breakout' || id === 'escape_gate') {
      return { compatible: false, reason: 'Incompatible with Labyrinth ring layout' };
    }
  }
  return { compatible: true };
}

export function getActiveCrossBiomeGimmicks(state: EngineState): CrossBiomeGimmickId[] {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const raw = state.config.crossBiomeGimmicks ?? [];
  return raw.filter((g) => getCrossBiomeCompatibility(biomeId, 'gimmick', g).compatible);
}

export function getActiveCrossBiomeThreats(state: EngineState): CrossBiomeThreatId[] {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const raw = state.config.crossBiomeThreats ?? [];
  return raw.filter((t) => getCrossBiomeCompatibility(biomeId, 'threat', t).compatible);
}

export function getActiveCrossBiomeEnvRules(state: EngineState): CrossBiomeEnvRuleId[] {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const raw = state.config.crossBiomeEnvRules ?? [];
  return raw.filter((r) => getCrossBiomeCompatibility(biomeId, 'env_rule', r).compatible);
}

export function hasCrossBiomeGimmickPool(state: EngineState): boolean {
  return getActiveCrossBiomeGimmicks(state).length > 0;
}

export function hasCrossBiomeThreat(state: EngineState, threatId: CrossBiomeThreatId): boolean {
  return getActiveCrossBiomeThreats(state).includes(threatId);
}

export function hasCrossBiomeEnvRule(state: EngineState, ruleId: CrossBiomeEnvRuleId): boolean {
  return getActiveCrossBiomeEnvRules(state).includes(ruleId);
}

/**
 * True when cross-biome gimmicks are active AND Monster Tamer is one of the active gimmicks
 * (either native monster_tamer biome with extra cross-biome gimmicks, OR another biome with
 * monster_tamer selected in crossBiomeGimmicks).
 */
export function isCrossBiomeMonsterTamerHybrid(state: EngineState | null | undefined): boolean {
  if (!state) return false;
  if (!hasCrossBiomeGimmickPool(state)) return false;
  const active = getActiveCrossBiomeGimmicks(state);
  return state.config.arenaThemeId === 'monster_tamer' || active.includes('monster_tamer');
}

// ============================================================================
// WEAPON POOL MIXING & CANON GEAR / VEHICLE / ITEM POWER + SPAWN RARITY
// ============================================================================

/**
 * Lore-accurate canon weapon power ratings (1..10).
 * Higher canon tiers yield much greater combat strength AND proportionally lower spawn rarity
 * when crossBiomeGearBalance === 'canon'.
 */
const EXPLICIT_CANON_WEAPON_TIERS: Record<string, number> = {
  // Tier 10: Tactical WMD / Mythic God-Slayers / Iconic Plasma-Edge Legends
  fo_fat_man: 10.0,
  sw_lightsaber: 9.6,
  sw_darksaber: 9.7,
  zelda_master_sword: 9.5,
  halo_spartan_laser: 9.6,
  halo_rocket_launcher: 9.4,
  halo_fuel_rod_gun: 9.2,
  halo_gravity_hammer: 9.2,

  // Tier 8.0–9.0: Apex Alien / Sci-Fi Heavy / Legendary Relics
  pred_plasmacaster: 9.0,
  halo_energy_sword: 8.9,
  halo_sniper_rifle: 8.6,
  halo_beam_rifle: 8.7,
  fo_plasma_rifle: 8.5,
  fo_gatling_laser: 8.7,
  aliens_m56_smartgun: 8.4,
  pred_m134_minigun: 8.3,
  st_phaser_rifle: 8.6,
  zelda_ancient_bow: 8.6,
  lab_minotaur_labrys: 8.0,
  mtx_katana_code: 8.2,

  // Tier 6.8–7.9: Heavy Sci-Fi / Enchanted Elven / Yautja Melee
  aliens_m41a_pulse_rifle: 7.7,
  aliens_m240_incinerator: 7.4,
  fo_laser_rifle: 7.6,
  fo_power_fist: 7.4,
  sw_bowcaster: 7.6,
  st_hand_phaser: 7.8,
  st_tr116_rifle: 7.5,
  pred_yautja_wristblades: 7.3,
  halo_battle_rifle: 7.2,
  halo_needler: 7.5,
  halo_shotgun: 7.1,
  halo_ma5b_rifle: 7.0,
  halo_brute_shot: 7.4,
  halo_covenant_carbine: 7.1,
  halo_dmr: 7.2,
  lotr_sting_blade: 7.0,

  // Tier 5.2–6.7: Sci-Fi Sidearms / Modern Firearms / Masterwork Steel
  sw_dl44_blaster: 6.5,
  sw_e11_blaster: 6.3,
  sw_vibroblade: 6.4,
  halo_m6d_magnum: 6.2,
  halo_plasma_pistol: 6.1,
  halo_plasma_rifle: 6.6,
  halo_m7_smg: 5.9,
  fo_10mm_pistol: 5.6,
  st_batleth: 5.8,
  st_mekleth: 5.5,
  lotr_dwarven_axe: 5.8,
  lab_daedalus_bow: 5.6,

  // Classic Arena Steel & Bows (Grounded Reference Tier 3.0–4.5)
  trident: 4.3,
  longsword: 4.2,
  battleaxe: 4.2,
  crossbow: 4.4,
  bow: 3.9,
  spear: 3.8,
  rapier: 3.7,
  shortsword: 3.5,
  throwing_axes: 3.4,
  mace: 3.4,
  javelin: 3.2,
  daggers: 2.7,
  sickle: 2.5,
  fists: 1.0,

  // Giant's House Miniature Household Weapons (Grounded Tiny-Scale Tier 1.6–2.9)
  giant_mousetrap_snare: 2.9,
  giant_magnifying_lens: 2.8,
  giant_razor_blade: 2.7,
  giant_sewing_needle: 2.5,
  giant_matchstick_torch: 2.4,
  giant_rubber_band_bow: 2.2,
  giant_toothpick_javelin: 1.8,
  giant_thumbtack_caltrops: 1.7,
};

export function getCanonWeaponTier(weaponId: string): number {
  if (!weaponId || weaponId === 'fists') return 1.0;
  if (EXPLICIT_CANON_WEAPON_TIERS[weaponId] !== undefined) {
    return EXPLICIT_CANON_WEAPON_TIERS[weaponId];
  }
  const w = WEAPONS[weaponId];
  if (!w) return 3.0;
  const name = `${weaponId} ${w.name}`.toLowerCase();

  // Lore keyword estimation for every biome weapon across all franchises
  if (/fat man|mini.?nuke|infinity|mjolnir|stormbreaker|lightsaber|darksaber|master sword|spartan laser|plasma cannon|bfg|antimatter/.test(name)) {
    return 9.4;
  }
  if (/plasmacaster|energy sword|gravity hammer|phaser rifle|smartgun|plasma rifle|beam rifle|sniper|rocket|railgun|disruptor|photon|vorpal|valyrian|anduril|glamdring/.test(name)) {
    return 8.4;
  }
  if (/pulse rifle|laser|phaser|blaster|flamethrower|needler|power fist|combistick|wristblade|vibro|grenade|shotgun|assault rifle|battle rifle|carbine|machine gun|minigun|chainsaw|arcane|elder wand|staff of/.test(name)) {
    return 7.1;
  }
  if (/pistol|revolver|rifle|musket|magnum|smg|uzi|harpoons?|bat.?leth|elven|mithril|beskar|katana|halberd|greatsword|claymore|warhammer|crossbow|longbow|trident/.test(name)) {
    return 5.4;
  }
  if (/sword|axe|spear|bow|mace|rapier|lance|glaive|cutlass|scimitar|tomahawk|sabre|saber|blade|dagger|knife|crowbar|wrench|pickaxe/.test(name)) {
    return Math.min(4.8, Math.max(2.6, 2.2 + (w.tier ?? 2) * 0.6));
  }
  if (/candy|lollipop|licorice|cookie|rolling pin|frying pan|broom|umbrella|toy|wooden|spoon|stick|sewing|needle|thimble|slingshot|pebble|baton|club/.test(name)) {
    return Math.min(2.8, Math.max(1.4, 1.3 + (w.tier ?? 1) * 0.35));
  }
  return Math.min(8.5, Math.max(2.0, 2.0 + (w.tier ?? 2) * 0.85));
}

/**
 * In Canon mode, dramatically rarer spawns for apex/legendary weapons!
 * Tier 9.5+ -> weight 0.08 (ultra-rare), Tier 8-9 -> 0.18, Tier 6.5-8 -> 0.38,
 * Tier 5-6.5 -> 0.65, Tier 3-5 -> 1.0, Tier <3 -> 1.35.
 */
export function getWeaponCanonSpawnWeight(weaponId: string): number {
  const ct = getCanonWeaponTier(weaponId);
  if (ct >= 9.2) return 0.08;
  if (ct >= 8.2) return 0.18;
  if (ct >= 7.0) return 0.35;
  if (ct >= 5.5) return 0.62;
  if (ct >= 3.5) return 1.0;
  return 1.35;
}

export function pickWeaponWithGearBalance(
  weaponIds: string[],
  state: EngineState | null | undefined,
  rng: () => number = Math.random
): string {
  if (weaponIds.length === 0) return 'fists';
  const mode = state?.config.crossBiomeGearBalance ?? 'balanced';
  if (mode !== 'canon') {
    return weaponIds[Math.floor(rng() * weaponIds.length)];
  }
  let totalWeight = 0;
  const weights = weaponIds.map((wid) => {
    const w = getWeaponCanonSpawnWeight(wid);
    totalWeight += w;
    return w;
  });
  let roll = rng() * totalWeight;
  for (let i = 0; i < weaponIds.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return weaponIds[i];
  }
  return weaponIds[weaponIds.length - 1];
}

/**
 * Canon armor tier estimation (used for combat delta & spawn rarity in Canon mode).
 */
export function getCanonArmorTier(armorId: string): number {
  if (!armorId || armorId === 'none') return 0;
  if (armorId === 'giant_bottle_cap_buckler') return 1.1;
  if (armorId === 'giant_foil_cuirass') return 1.4;
  if (armorId === 'giant_thimble_helm') return 1.8;
  if (armorId === 'giant_tin_can_plate') return 2.2;
  const a = ARMORS[armorId];
  if (!a) return 1;
  const name = `${armorId} ${a.name}`.toLowerCase();
  if (/mjolnir|power armor|t-51|t-60|x-01|beskar|vibranium|adamantium|iron man|nanotech|spartan/.test(name)) {
    return 7.5;
  }
  if (/mithril|mandalorian|combat armor|stormtrooper|colonial marine|yautja|exo|cyber|kevlar|riot|tactical|ballistic|plate/.test(name)) {
    return 4.8;
  }
  if (/chainmail|scale|brigandine|chitin|carapace|bronze|iron|steel/.test(name)) {
    return 3.0;
  }
  if (/leather|hide|padded|cloth|cloak|robe|thimble|candy|gingerbread|paper|cardboard/.test(name)) {
    return 1.3;
  }
  return Math.max(1.0, (a.tier ?? 1) * 1.15);
}

export function getCanonArmorSpawnWeight(armorId: string): number {
  const ct = getCanonArmorTier(armorId);
  if (ct >= 6.5) return 0.14;
  if (ct >= 4.5) return 0.42;
  if (ct >= 2.8) return 0.85;
  return 1.25;
}

/**
 * Computes the combat score delta applied to a tribute's weapon, armor, and items
 * based on crossBiomeGearBalance ('balanced' vs 'canon').
 */
export function getCanonGearCombatDelta(
  state: EngineState | null | undefined,
  t: TributeState
): number {
  if (!state || !t.alive) return 0;
  const mode = state.config.crossBiomeGearBalance ?? 'balanced';
  const w = WEAPONS[t.weaponId];
  const a = ARMORS[t.armorId];
  const rawWepTier = w?.tier ?? 0;
  const rawArmTier = a?.tier ?? 0;

  if (mode === 'canon') {
    let delta = 0;
    if (w && w.id !== 'fists') {
      const canonWep = getCanonWeaponTier(w.id);
      // Scale canon tier onto the arena combat scale (~0.75x - 1.1x) relative to base raw tier
      const desiredWepBonus = canonWep * 1.05;
      delta += desiredWepBonus - rawWepTier;
    }
    if (a && a.id !== 'none') {
      const canonArm = getCanonArmorTier(a.id);
      delta += canonArm * 0.65 - rawArmTier;
    }
    // High-canon utility items / gadgets boost
    const bs = t.biomeState;
    if (bs?.stForcefieldUp) delta += 1.4;
    if (bs?.stCloakingDevice || bs?.foStealthBoy) delta += 1.2;
    if (bs?.zeldaRelicName) delta += 0.9;
    if (bs?.falloutHasPipBoy) delta += 0.7;
    if (bs?.hasHolo) delta += 0.4;
    return Number(delta.toFixed(2));
  }

  // Balanced mode: if cross-biome weapon pools are mixed into a classic/grounded arena,
  // gently compress outlier sci-fi weapon tiers (tier > 5) so every franchise stays competitive!
  if ((state.config.crossBiomeWeaponPools?.length ?? 0) > 0 && rawWepTier > 5) {
    const compressed = 5 + (rawWepTier - 5) * 0.35;
    return Number((compressed - rawWepTier).toFixed(2));
  }
  return 0;
}

/**
 * Vehicle strength multiplier & spawn rarity multiplier for Canon vs Balanced gear mode.
 */
export function getCanonVehicleCombatMultiplier(
  vehicleNameOrId: string,
  state: EngineState | null | undefined
): number {
  const mode = state?.config.crossBiomeGearBalance ?? 'balanced';
  if (mode !== 'canon') return 1.0;
  const key = vehicleNameOrId.toLowerCase();
  if (/scorpion|wraith|at-at|tank|mantis|titan|gunship/.test(key)) return 1.55;
  if (/falcon|hornet|banshee|at-st|war rig|interceptor|tie|x-wing|shuttle/.test(key)) return 1.32;
  if (/gauss|rocket|spectre|prowler|revenant|warthog|landspeeder|armored/.test(key)) return 1.18;
  if (/ghost|chopper|speeder bike|swoop|buggy/.test(key)) return 1.08;
  if (/mongoose|cart|raft|scooter/.test(key)) return 0.88;
  return 1.1;
}

export function getCanonVehicleSpawnWeightMultiplier(
  vehicleTier: number,
  state: EngineState | null | undefined
): number {
  const mode = state?.config.crossBiomeGearBalance ?? 'balanced';
  if (mode !== 'canon') return 1.0;
  if (vehicleTier >= 20) return 0.16; // Tanks / Heavy Gunships -> ultra rare
  if (vehicleTier >= 14) return 0.38; // Armed Aircraft / Heavy Cruisers -> rare
  if (vehicleTier >= 9) return 0.72;  // Warthogs / Ghosts -> uncommon
  return 1.3;                         // Light scouts / Mongoose -> common
}

// ============================================================================
// CANON THREAT & BOSS SCALING + SPAWN/ENCOUNTER RARITY
// ============================================================================

export interface CrossBiomeThreatScalingSpec {
  balancedHp: number;
  canonHp: number;
  balancedPowerBonus: number;
  canonPowerBonus: number;
  balancedEncounterRate: number;
  canonEncounterRate: number;
  canonTierLabel: string;
  balancedOutbreakThreshold?: number;
  canonOutbreakThreshold?: number;
}

export const CROSS_BIOME_THREAT_CANON_SPECS: Record<CrossBiomeThreatId, CrossBiomeThreatScalingSpec> = {
  godzilla_kaiju: {
    balancedHp: 260,
    canonHp: 650,
    balancedPowerBonus: 5.8,
    canonPowerBonus: 19.0,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.15,
    canonTierLabel: 'Extinction-Class Kaiju',
  },
  sandworms: {
    balancedHp: 240,
    canonHp: 440,
    balancedPowerBonus: 5.3,
    canonPowerBonus: 14.0,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.19,
    canonTierLabel: 'Colossal Apex Leviathan',
  },
  one_ring_sauron: {
    balancedHp: 160,
    canonHp: 340,
    balancedPowerBonus: 3.6,
    canonPowerBonus: 12.0,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.22,
    canonTierLabel: 'Mythic Wraith Lord',
  },
  predator_hunter: {
    balancedHp: 175,
    canonHp: 220,
    balancedPowerBonus: 3.4,
    canonPowerBonus: 7.6,
    balancedEncounterRate: 0.46,
    canonEncounterRate: 0.38,
    canonTierLabel: 'Apex Yautja Hunter',
  },
  xenomorph_hive: {
    balancedHp: 185,
    canonHp: 235,
    balancedPowerBonus: 3.5,
    canonPowerBonus: 8.4,
    balancedEncounterRate: 0.58,
    canonEncounterRate: 0.48,
    canonTierLabel: 'Perfect Organism Hive',
  },
  wonderland_bosses: {
    balancedHp: 155,
    canonHp: 195,
    balancedPowerBonus: 3.4,
    canonPowerBonus: 7.4,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.32,
    canonTierLabel: 'Mythic Wyrm & Court',
  },
  minotaur_hunter: {
    balancedHp: 165,
    canonHp: 190,
    balancedPowerBonus: 3.7,
    canonPowerBonus: 7.0,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.34,
    canonTierLabel: 'Mythological Titan-Beast',
  },
  fnaf_animatronics: {
    balancedHp: 135,
    canonHp: 115,
    balancedPowerBonus: 3.0,
    canonPowerBonus: 4.2,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.48,
    canonTierLabel: 'Haunted Endoskeleton',
  },
  mouse_king: {
    balancedHp: 140,
    canonHp: 105,
    balancedPowerBonus: 3.1,
    canonPowerBonus: 3.6,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.50,
    canonTierLabel: 'Toy-Kingdom Monarch',
  },
  candyland_bosses: {
    balancedHp: 130,
    canonHp: 95,
    balancedPowerBonus: 2.9,
    canonPowerBonus: 3.2,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.52,
    canonTierLabel: 'Confection Tyrant',
  },
  blackest_night: {
    balancedHp: 0,
    canonHp: 0,
    balancedPowerBonus: 0,
    canonPowerBonus: 0,
    balancedEncounterRate: 0.32,
    canonEncounterRate: 0.16,
    canonTierLabel: 'Cosmic Undead Corps',
    balancedOutbreakThreshold: 8.0,
    canonOutbreakThreshold: 13.0,
  },
  borg_collective: {
    balancedHp: 0,
    canonHp: 0,
    balancedPowerBonus: 0,
    canonPowerBonus: 0,
    balancedEncounterRate: 0.34,
    canonEncounterRate: 0.18,
    canonTierLabel: 'Cybernetic Hive Collective',
    balancedOutbreakThreshold: 7.5,
    canonOutbreakThreshold: 12.0,
  },
  agent_smith_virus: {
    balancedHp: 0,
    canonHp: 0,
    balancedPowerBonus: 0,
    canonPowerBonus: 0,
    balancedEncounterRate: 0.30,
    canonEncounterRate: 0.20,
    canonTierLabel: 'Self-Replicating Anomaly',
    balancedOutbreakThreshold: 6.5,
    canonOutbreakThreshold: 11.0,
  },
  the_thing: {
    balancedHp: 0,
    canonHp: 0,
    balancedPowerBonus: 0,
    canonPowerBonus: 0,
    balancedEncounterRate: 0.36,
    canonEncounterRate: 0.25,
    canonTierLabel: 'Apex Cellular Parasite',
    balancedOutbreakThreshold: 0.58,
    canonOutbreakThreshold: 0.74,
  },
  zombie_horde: {
    balancedHp: 0,
    canonHp: 0,
    balancedPowerBonus: 0,
    canonPowerBonus: 0,
    balancedEncounterRate: 0.34,
    canonEncounterRate: 0.46,
    canonTierLabel: 'Shambling Swarm',
    balancedOutbreakThreshold: 7.5,
    canonOutbreakThreshold: 6.2,
  },
  wonka_golden_tickets: {
    balancedHp: 0,
    canonHp: 0,
    balancedPowerBonus: 0,
    canonPowerBonus: 0,
    balancedEncounterRate: 0.35,
    canonEncounterRate: 0.30,
    canonTierLabel: 'Whimsical Factory Relic',
  },
  giant_housecat: {
    balancedHp: 170,
    canonHp: 195,
    balancedPowerBonus: 3.4,
    canonPowerBonus: 4.1,
    balancedEncounterRate: 0.40,
    canonEncounterRate: 0.33,
    canonTierLabel: 'Colossal Household Predator',
  },
  giant_roomba: {
    balancedHp: 145,
    canonHp: 135,
    balancedPowerBonus: 2.8,
    canonPowerBonus: 2.5,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.44,
    canonTierLabel: 'Autonomous Floor Sweeper',
  },
  arch_demon_balrog: {
    balancedHp: 185,
    canonHp: 310,
    balancedPowerBonus: 3.8,
    canonPowerBonus: 6.2,
    balancedEncounterRate: 0.36,
    canonEncounterRate: 0.24,
    canonTierLabel: 'Underworld Shadow-and-Flame Colossus',
  },
  brood_mother_queen: {
    balancedHp: 170,
    canonHp: 215,
    balancedPowerBonus: 3.4,
    canonPowerBonus: 4.6,
    balancedEncounterRate: 0.38,
    canonEncounterRate: 0.32,
    canonTierLabel: 'Colossal Hornet Hive Sovereign',
  },
  xeno_queen_boss: {
    balancedHp: 210,
    canonHp: 295,
    balancedPowerBonus: 4.2,
    canonPowerBonus: 9.2,
    balancedEncounterRate: 0.44,
    canonEncounterRate: 0.34,
    canonTierLabel: 'Xenomorph Hive Matriarch',
  },
  comic_crisis_bosses: {
    balancedHp: 230,
    canonHp: 520,
    balancedPowerBonus: 4.6,
    canonPowerBonus: 16.5,
    balancedEncounterRate: 0.38,
    canonEncounterRate: 0.18,
    canonTierLabel: 'Omega-Level Comic Tyrant',
  },
  gothic_monsters: {
    balancedHp: 175,
    canonHp: 235,
    balancedPowerBonus: 3.6,
    canonPowerBonus: 6.4,
    balancedEncounterRate: 0.40,
    canonEncounterRate: 0.32,
    canonTierLabel: 'Immortal Gothic Fiend',
  },
  eldritch_awakening: {
    balancedHp: 220,
    canonHp: 460,
    balancedPowerBonus: 4.4,
    canonPowerBonus: 14.5,
    balancedEncounterRate: 0.34,
    canonEncounterRate: 0.20,
    canonTierLabel: 'Cosmic Star-Spawn Outbreak',
    balancedOutbreakThreshold: 7.5,
    canonOutbreakThreshold: 11.5,
  },
  halo_flood_outbreak: {
    balancedHp: 0,
    canonHp: 0,
    balancedPowerBonus: 0,
    canonPowerBonus: 0,
    balancedEncounterRate: 0.36,
    canonEncounterRate: 0.24,
    canonTierLabel: 'Parasitic Flood Hive',
    balancedOutbreakThreshold: 7.4,
    canonOutbreakThreshold: 11.0,
  },
  backrooms_entities: {
    balancedHp: 150,
    canonHp: 170,
    balancedPowerBonus: 3.2,
    canonPowerBonus: 5.0,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.38,
    canonTierLabel: 'Liminal Stalker Entity',
  },
  fairytale_dragon: {
    balancedHp: 195,
    canonHp: 310,
    balancedPowerBonus: 4.0,
    canonPowerBonus: 8.8,
    balancedEncounterRate: 0.38,
    canonEncounterRate: 0.26,
    canonTierLabel: 'Fire-Breathing Keep Dragon',
  },
  leviathan_immune_swarm: {
    balancedHp: 155,
    canonHp: 215,
    balancedPowerBonus: 3.3,
    canonPowerBonus: 5.8,
    balancedEncounterRate: 0.40,
    canonEncounterRate: 0.36,
    canonTierLabel: 'Translucent Macrophage Swarm',
  },
  dragon_elder_wyrm: {
    balancedHp: 115,
    canonHp: 240,
    balancedPowerBonus: 3.8,
    canonPowerBonus: 8.2,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.30,
    canonTierLabel: 'Mythic Alpha Elder Dragon',
  },
  dragon_hunter_fleet: {
    balancedHp: 80,
    canonHp: 135,
    balancedPowerBonus: 2.7,
    canonPowerBonus: 4.5,
    balancedEncounterRate: 0.44,
    canonEncounterRate: 0.38,
    canonTierLabel: 'Iron-Clad Trapper Airship',
  },
  camelot_knights_boss: {
    balancedHp: 115,
    canonHp: 175,
    balancedPowerBonus: 3.1,
    canonPowerBonus: 5.2,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.34,
    canonTierLabel: 'Arthurian Knight Challenger',
  },
  egypt_mummy_ammit_boss: {
    balancedHp: 120,
    canonHp: 185,
    balancedPowerBonus: 3.2,
    canonPowerBonus: 5.4,
    balancedEncounterRate: 0.42,
    canonEncounterRate: 0.34,
    canonTierLabel: 'Undying Pharaoh / Duat Devourer',
  },
};

export function getMixedCrossBiomeWeaponPool(state: EngineState): string[] {
  const poolIds = state.config.crossBiomeWeaponPools ?? [];
  if (poolIds.length === 0) return [];
  const out: string[] = [];
  for (const pid of poolIds) {
    const def = CROSS_BIOME_WEAPON_POOLS.find((p) => p.id === pid);
    if (!def) continue;
    for (const wid of def.weaponIds) {
      if (WEAPONS[wid]) out.push(wid);
    }
  }
  return out;
}

// ============================================================================
// STARTING GIMMICK INITIALIZATION & UNIFIED ROSTER PAGE
// ============================================================================

const LANTERN_CORPS_LIST = [
  { color: 'Green' as const, name: 'Green Lantern (Willpower)', level: 8, desc: 'Emerald hard-light constructs forged by unbreakable willpower.' },
  { color: 'Yellow' as const, name: 'Sinestro Corps (Fear)', level: 8, desc: 'Yellow fear-light terror constructs fueled by intimidating foes.' },
  { color: 'Red' as const, name: 'Red Lantern (Rage)', level: 9, desc: 'Napalm blood-plasma rage blasts that incinerate melee enemies.' },
  { color: 'Blue' as const, name: 'Blue Lantern (Hope)', level: 7, desc: 'Soothing azure hope aura that shields allies and bolsters willpower.' },
  { color: 'Violet' as const, name: 'Star Sapphire (Love)', level: 7, desc: 'Crystalline violet love-light tethered to allies and romantic partners.' },
  { color: 'Indigo' as const, name: 'Indigo Tribe (Compassion)', level: 7, desc: 'Teleporting indigo staff-light channeling nearby spectrum energy.' },
  { color: 'Orange' as const, name: 'Agent Orange (Avarice)', level: 9, desc: 'Greedy orange construct projections stealing loot and overwhelming foes.' },
];

const WIZARD_HOUSES = [
  { house: 'gryffindor' as const, label: 'Gryffindor', wand: 'Holly & Phoenix Feather', perk: 'Courageous duelist spells (+Expelliarmus)' },
  { house: 'slytherin' as const, label: 'Slytherin', wand: 'Yew & Dragon Heartstring', perk: 'Cunning dark curses & ambush hexes' },
  { house: 'ravenclaw' as const, label: 'Ravenclaw', wand: 'Willow & Unicorn Hair', perk: 'Tactical Protego wards & counter-charms' },
  { house: 'hufflepuff' as const, label: 'Hufflepuff', wand: 'Badger-Ash & Phoenix Tail', perk: 'Protective herbology & restorative charms' },
];

const BENDING_ELEMENTS = [
  { id: 'fire' as const, label: 'Firebender', desc: 'Aggressive comet-fueled flame arcs and lightning redirection.' },
  { id: 'water' as const, label: 'Waterbender', desc: 'Adaptive ice blades, healing waters, and lunar night surges.' },
  { id: 'earth' as const, label: 'Earthbender', desc: 'Stone armor plating, seismic tremor sense, and crushing boulders.' },
  { id: 'air' as const, label: 'Airbender', desc: 'Evasive cyclone dodges, high-speed gliding, and disorienting gusts.' },
];

const STARFLEET_DIVISIONS = [
  { id: 'command' as const, label: 'Command Division', desc: 'Tactical gold-shirt leadership and decisive crisis instincts.' },
  { id: 'operations' as const, label: 'Security & Operations', desc: 'Phaser marksmanship, field engineering, and threat sweeps.' },
  { id: 'sciences' as const, label: 'Science & Medical', desc: 'Tricorder hazard scans, hypospray stabilization, and anomaly counters.' },
];

const HYRULE_RELICS = ['Hylian Shield', 'Hookshot', 'Gale Boomerang', 'Fire Rod', 'Sheikah Slate', 'Mirror Shield'];
const DRAGON_NAMES = [
  'Ignis', 'Vaelor', 'Cinderwing', 'Stormtalon', 'Nyxara', 'Brimstone',
  'Zephyrus', 'Obsidian', 'Aurelia', 'Rimefang', 'Sable', 'Solarius',
  'Thornscale', 'Vesper', 'Kaelith', 'Ashborn', 'Drakon', 'Pyra',
];

function pickRng<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function applySingleGimmickToTribute(
  t: TributeState,
  gimmickId: CrossBiomeGimmickId,
  rng: () => number,
  usedMonsterIds: Set<string>,
  idx: number,
  equalLanternCorpsOdds = false,
  allowCamelotOathbreakers = true
): { label: string; summary: string; color: string } {
  const def = CROSS_BIOME_GIMMICKS.find((g) => g.id === gimmickId)!;
  if (!t.biomeState) t.biomeState = {};

  switch (gimmickId) {
    case 'marvel_powers':
    case 'dc_powers':
    case 'xmen_mutants':
    case 'spider_verse':
    case 'batman_tech':
    case 'mortal_kombat': {
      const poolInfo = getBiomeSuperpowerPool(def.sourceBiomeId);
      const pool = poolInfo?.powers ?? [];
      if (pool.length > 0) {
        const chosen = pool[Math.floor(rng() * pool.length)];
        const lv = Math.max(
          chosen.minLevel,
          Math.min(chosen.maxLevel, chosen.minLevel + Math.floor(rng() * (chosen.maxLevel - chosen.minLevel + 1)))
        );
        if (!t.powerName) {
          t.powerName = chosen.name;
          t.powerCategory = chosen.category;
          t.powerDescription = chosen.description;
          t.powerLevel = lv;
        }
        return {
          label: `${def.shortLabel}: ${chosen.name}`,
          summary: `Lv ${lv} ${chosen.category} · ${chosen.description}`,
          color: def.accentHex,
        };
      }
      return { label: def.shortLabel, summary: def.description, color: def.accentHex };
    }

    case 'lantern_rings': {
      let corp = LANTERN_CORPS_LIST[(idx + Math.floor(rng() * LANTERN_CORPS_LIST.length)) % LANTERN_CORPS_LIST.length];
      let powerLv = corp.level;
      if (equalLanternCorpsOdds) {
        const clampW = (v: number) => Math.max(1.5, v);
        const weights = [
          clampW(10 + (t.courage === 'brave' ? 5 : t.courage === 'cowardly' ? -5 : 0) + (t.str - 2) * 1.5 + (t.morality === 'good' ? 2 : t.morality === 'evil' ? -2 : 0)), // Green
          clampW(10 + (t.morality === 'evil' ? 5 : t.morality === 'good' ? -5 : 0) + (t.int - 2) * 1.5 + (t.courage === 'brave' ? 2 : t.courage === 'cowardly' ? -2 : 0)), // Yellow
          clampW(10 + (t.morality === 'evil' ? 4 : t.morality === 'good' ? -4 : 0) + (t.str - 2) * 2.0 + (t.courage === 'brave' ? 1.5 : t.courage === 'cowardly' ? -1.5 : 0)), // Red
          clampW(10 + (t.morality === 'good' ? 5 : t.morality === 'evil' ? -5 : 0) + (t.cha - 2) * 1.5 + (t.courage === 'brave' ? 1.5 : t.courage === 'cowardly' ? -1.5 : 0)), // Blue
          clampW(10 + (t.cha - 2) * 2.5 + (t.dex - 2) * 1.5 + (t.morality === 'good' ? 1.5 : t.morality === 'evil' ? -1.5 : 0)), // Violet
          clampW(10 + (t.morality === 'good' ? 3 : t.morality === 'evil' ? -3 : 0) + (t.int - 2) * 2.0 + (t.dex - 2) * 1.5), // Indigo
          clampW(10 + (t.morality === 'evil' ? 4 : t.morality === 'good' ? -4 : 0) + (t.courage === 'cowardly' ? 4 : t.courage === 'brave' ? -4 : 0) + (t.dex - 2) * 1.5), // Orange
        ];
        const total = weights.reduce((a, b) => a + b, 0);
        let roll = rng() * total;
        let pickedIdx = 0;
        for (let wi = 0; wi < weights.length; wi++) {
          roll -= weights[wi];
          if (roll <= 0) {
            pickedIdx = wi;
            break;
          }
        }
        corp = LANTERN_CORPS_LIST[pickedIdx];
        const lvRoll = rng();
        powerLv =
          lvRoll < 0.24
            ? 1 + Math.floor(rng() * 2)
            : lvRoll < 0.68
            ? 3 + Math.floor(rng() * 3)
            : 6 + Math.floor(rng() * 4);
      }
      t.lanternColor = corp.color;
      t.ringCharge = 100;
      if (!t.powerName) {
        t.powerName = corp.name;
        t.powerCategory = `${corp.color} Lantern Corps`;
        t.powerDescription = corp.desc;
        t.powerLevel = powerLv;
      }
      return {
        label: `${corp.color} Lantern Ring`,
        summary: `${corp.name} (Lv ${powerLv} · 100% Charge) · ${corp.desc}`,
        color: def.accentHex,
      };
    }

    case 'monster_tamer': {
      const { species } = pickStarterMonsterForTribute(t, usedMonsterIds, rng);
      usedMonsterIds.add(species.id);
      const mon = createOwnedMonster(species, 5, 1, 'starter', t);
      t.biomeState.monsterParty = [...(t.biomeState.monsterParty ?? []), mon].slice(0, 6);
      t.biomeState.captureOrbs = t.biomeState.captureOrbs ?? { snare: 3, dread: 1, apex: 0 };
      syncLeadPartnerFields(t);
      return {
        label: `Monster Tamer · ${mon.name}`,
        summary: `Starter ${mon.name} (${species.element}, Lv ${mon.level}) + Capture Orbs`,
        color: def.accentHex,
      };
    }

    case 'dragon_rider': {
      const sp = DRAGON_SPECIES_POOL[Math.floor(rng() * DRAGON_SPECIES_POOL.length)];
      const dName = DRAGON_NAMES[idx % DRAGON_NAMES.length] + (idx >= DRAGON_NAMES.length ? ' II' : '');
      const lv = Math.max(
        sp.minLevel,
        Math.min(sp.maxLevel, sp.minLevel + Math.floor(rng() * (sp.maxLevel - sp.minLevel + 1)))
      );
      t.dragonName = dName;
      t.dragonClass = sp.dragonClass;
      t.dragonStrengths = sp.strengths;
      t.dragonWeaknesses = sp.weaknesses;
      if (!t.powerName) {
        t.powerName = sp.speciesName;
        t.powerCategory = sp.dragonClass;
        t.powerDescription = sp.description;
        t.powerLevel = lv;
        t.powerMechanicId = sp.mechanicId;
      }
      return {
        label: `Dragon Rider · ${dName} (${sp.speciesName})`,
        summary: `${sp.dragonClass} Lv ${lv} · ${sp.description}`,
        color: def.accentHex,
      };
    }

    case 'elemental_bending': {
      const el = BENDING_ELEMENTS[(idx + Math.floor(rng() * 4)) % 4];
      t.biomeState.avatarElement = el.id;
      t.biomeState.avatarMastery = 1 + Math.floor(rng() * 2);
      t.biomeState.avatarChiBlocked = false;
      return {
        label: `${el.label} (Mastery ${t.biomeState.avatarMastery})`,
        summary: el.desc,
        color: def.accentHex,
      };
    }

    case 'wizard_spells': {
      const wh = WIZARD_HOUSES[(idx + Math.floor(rng() * 4)) % 4];
      t.biomeState.wizHouse = wh.house;
      t.biomeState.wizWandCore = wh.wand;
      t.biomeState.wizSpellPoints = 3;
      return {
        label: `Wizard (${wh.label})`,
        summary: `${wh.wand} wand · ${wh.perk}`,
        color: def.accentHex,
      };
    }

    case 'star_wars_force': {
      const align = t.morality === 'evil' ? 'dark' : t.morality === 'good' ? 'light' : pickRng(['light', 'dark', 'gray'] as const, rng);
      const labelAlign = align === 'light' ? 'Light Side Jedi' : align === 'dark' ? 'Dark Side Sith' : 'Gray Force Adept';
      t.biomeState.swForceSensitive = true;
      t.biomeState.swForceAlignment = align;
      return {
        label: `Force User · ${labelAlign}`,
        summary: `Telekinetic strikes, danger precognition, and ${labelAlign} combat instincts.`,
        color: def.accentHex,
      };
    }

    case 'matrix_awakened': {
      t.biomeState.isRedPillAwakened = true;
      t.biomeState.matrixKungFuPhases = 3;
      return {
        label: 'Red-Pill Awakened',
        summary: 'Bullet-Time projectile evasion + Operator Kung Fu martial arts upload.',
        color: def.accentHex,
      };
    }

    case 'starfleet_division': {
      const div = STARFLEET_DIVISIONS[(idx + Math.floor(rng() * STARFLEET_DIVISIONS.length)) % STARFLEET_DIVISIONS.length];
      t.biomeState.stDivision = div.id;
      return {
        label: `Starfleet · ${div.label}`,
        summary: div.desc,
        color: def.accentHex,
      };
    }

    case 'hyrule_hero': {
      const relic = pickRng(HYRULE_RELICS, rng);
      t.biomeState.zeldaHeartContainers = 5;
      t.biomeState.zeldaHasFairy = true;
      t.biomeState.zeldaRelicName = relic;
      return {
        label: `Hyrule Hero · ${relic}`,
        summary: `5 Heart Containers, ${relic}, and a Bottled Fairy lethal-blow save.`,
        color: def.accentHex,
      };
    }

    case 'halo_spartan': {
      t.biomeState.energyShieldUp = true;
      t.biomeState.haloGrenades = ['frag', 'plasma'];
      return {
        label: 'Spartan-II (MJOLNIR Shields)',
        summary: 'Rechargeable MJOLNIR energy shield that absorbs a lethal hit + Frag & Plasma Grenades.',
        color: def.accentHex,
      };
    }

    case 'fallout_vault': {
      t.biomeState.falloutRadLevel = 0;
      t.biomeState.falloutRadAway = 2;
      t.biomeState.falloutHasPipBoy = true;
      return {
        label: 'Vault Dweller (Pip-Boy & V.A.T.S.)',
        summary: 'V.A.T.S. critical targeting bonus + 2 RadAway packs & radiation resilience.',
        color: def.accentHex,
      };
    }

    case 'mad_max_vehicles': {
      const rigs = ['V8 Pursuit Interceptor', 'Spiked Buzzard Buggy', 'Armored War-Rig', 'Nitro Sand-Runner'];
      const rigName = pickRng(rigs, rng);
      t.biomeState.crossBiomeWarRigName = rigName;
      t.biomeState.crossBiomeWarRigFuel = 4;
      return {
        label: `Road Warrior · ${rigName}`,
        summary: `High-speed vehicle armor, ramming momentum, and 4 Guzzoline charges.`,
        color: def.accentHex,
      };
    }

    case 'gothic_bloodlines': {
      const line =
        t.morality === 'good'
          ? 'hunter'
          : t.morality === 'evil'
          ? pickRng(['vampire', 'werewolf'] as const, rng)
          : pickRng(['vampire', 'werewolf', 'hunter'] as const, rng);
      t.biomeState.crossBiomeGothicBloodline = line;
      if (line === 'vampire') {
        t.biomeState.isVampire = true;
        t.biomeState.castleFaction = 'vampire';
      } else if (line === 'werewolf') {
        t.biomeState.isWerewolf = true;
        t.biomeState.castleFaction = 'werewolf';
      } else {
        t.biomeState.isMonsterHunter = true;
        t.biomeState.castleFaction = 'hunter';
      }
      const label =
        line === 'vampire'
          ? 'Vampire Aristocrat'
          : line === 'werewolf'
          ? 'Lycanthrope Werewolf'
          : 'Silver Monster Hunter';
      const summary =
        line === 'vampire'
          ? 'Nighttime combat surge & blood-drain healing; scorched by harsh daylight.'
          : line === 'werewolf'
          ? 'Ferocious nocturnal & Blood Moon melee power with relentless endurance.'
          : 'Blessed silver weaponry that shreds undead, cursed foes, and roaming monsters.';
      return { label: `Gothic Bloodline · ${label}`, summary, color: def.accentHex };
    }

    case 'mythic_pantheon': {
      const boons = [
        'Aegis of Athena',
        'Thunderbolt of Zeus',
        'Cunning of Hermes',
        'Fury of Ares',
        'Trident Tide of Poseidon',
        'Shadow of Hades',
      ];
      const boon = pickRng(boons, rng);
      t.biomeState.crossBiomeMythicBoon = boon;
      t.biomeState.crossBiomeStyxReviveReady = true;
      return {
        label: `Mythic Boon · ${boon}`,
        summary: `Divine combat favor (${boon}) plus a one-time River Styx trial against death.`,
        color: def.accentHex,
      };
    }

    case 'cyberpunk_chrome': {
      const chromeList = [
        'Sandevistan Reflex Booster',
        'Thermal Mantis Blades',
        'Gorilla Cyber-Arms',
        'Subdermal Arasaka Plating',
        'Netrunner Quickhack Deck',
      ];
      const chromeName = pickRng(chromeList, rng);
      t.biomeState.crossBiomeChromeTier = 2;
      t.biomeState.crossBiomeChromeName = chromeName;
      return {
        label: `Cyberware · ${chromeName}`,
        summary: `Military-grade ${chromeName} (+combat & evasion), risking cyberpsychosis overdrive.`,
        color: def.accentHex,
      };
    }

    case 'fairytale_archetypes': {
      const roles = [
        'Swamp Ogre Brawler',
        'Swashbuckling Boots Rogue',
        'Enchanted Dragon Knight',
        'Happily-Ever-After Alchemist',
      ];
      const role = pickRng(roles, rng);
      t.biomeState.crossBiomeFairytaleRole = role;
      return {
        label: `Fairytale · ${role}`,
        summary: `${role} instincts, fairytale durability, and lucky potion salvages.`,
        color: def.accentHex,
      };
    }

    case 'springfield_chaos': {
      const quirks = [
        'Stonecutters Secret Member',
        'Duff-Fueled Brawler',
        'Krusty Prop Daredevil',
        'Sector 7G Safety Inspector',
      ];
      const quirk = pickRng(quirks, rng);
      t.biomeState.crossBiomeSpringfieldQuirk = quirk;
      t.biomeState.crossBiomeStonecutterMember = quirk === 'Stonecutters Secret Member' || rng() < 0.35;
      return {
        label: `Springfield · ${quirk}`,
        summary: `Cartoon survival luck, ${quirk} perks${t.biomeState.crossBiomeStonecutterMember ? ', and Stonecutters lodge backing' : ''}.`,
        color: def.accentHex,
      };
    }

    case 'camelot_chivalry': {
      const isNoble = t.morality === 'good';
      const isDark = t.morality === 'evil';
      if (isNoble) {
        t.biomeState.camelotHonor = 3;
        t.biomeState.camelotRank = 'knight';
        return {
          label: 'Knight of the Round Table',
          summary: 'Sworn to Camelot’s Code of Chivalry (+0.9 combat, Grail & Excalibur worthiness).',
          color: '#EAB308',
        };
      }
      if (isDark && allowCamelotOathbreakers) {
        t.biomeState.camelotHonor = -3;
        t.biomeState.camelotRank = 'oathbreaker';
        t.biomeState.camelotDarkPact = true;
        return {
          label: 'Camelot Oathbreaker',
          summary: 'Forswore the Round Table for Morgana’s dark sorcery (+1.6 ruthless dark combat).',
          color: '#A855F7',
        };
      }
      t.biomeState.camelotHonor = 1;
      t.biomeState.camelotRank = 'squire';
      return {
        label: 'Camelot Squire',
        summary: 'Seeking Knighthood of the Round Table through honorable trials and duels.',
        color: '#60A5FA',
      };
    }

    case 'egypt_pantheon': {
      const godPool: Array<'ra' | 'anubis' | 'isis' | 'set'> =
        t.morality === 'evil'
          ? ['set', 'anubis', 'ra']
          : t.morality === 'good'
          ? ['ra', 'isis', 'anubis']
          : ['ra', 'anubis', 'isis', 'set'];
      const god = pickRng(godPool, rng);
      t.biomeState.egyptPatronGod = god;
      if (god === 'isis') {
        const getsAnkh = rng() < 0.25;
        if (getsAnkh) {
          t.biomeState.egyptHasIsisAnkh = true;
          t.biomeState.egyptIsisAnkhUsed = false;
        }
        return {
          label: 'Blessed of Isis',
          summary: getsAnkh
            ? 'Warded against curses and carries the rare Ankh of Rebirth (one-time fatal-blow save).'
            : 'Warded against the Pharaoh’s Curse with Isis’s restorative grace (+0.45 combat).',
          color: '#38BDF8',
        };
      }
      if (god === 'ra') {
        return {
          label: 'Favored of Ra',
          summary: 'Empowered by the Solar Disk (+1.1 daytime combat & blistering-heat resilience).',
          color: '#F59E0B',
        };
      }
      if (god === 'anubis') {
        return {
          label: 'Marked by Anubis',
          summary: 'Lord of the Duat grants +0.9 night prowess and immunity to the Pharaoh’s Curse.',
          color: '#A855F7',
        };
      }
      return {
        label: 'Chosen of Set',
        summary: 'Lord of Chaos grants +1.5 storm/Blood Moon ferocity at the cost of rising dread.',
        color: '#EF4444',
      };
    }
  }
}

export function initCrossBiomeMechanics(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string,
  buildRosterSnapshot: (state: EngineState) => TributeSnapshot[]
): SimulationPage | null {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const activeForeignGimmicks = getActiveCrossBiomeGimmicks(state);
  const activeThreats = getActiveCrossBiomeThreats(state);
  const activeEnvRules = getActiveCrossBiomeEnvRules(state);
  const nativeGimmick = getNativeGimmickForBiome(biomeId);

  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;

  // 1. Initialize enabled Cross-Biome Threats & Roaming Bosses
  const layout = getBiomeMapLayoutMeta(biomeId);
  const bossLocs = layout.validLocations;
  const pickBossLoc = (): LocationId =>
    bossLocs.length === 1 ? bossLocs[0] : pickRng(bossLocs.filter((l) => l !== 'cornucopia').length > 0 ? bossLocs.filter((l) => l !== 'cornucopia') : bossLocs, rng);

  if (!sys.crossBiomeBosses) sys.crossBiomeBosses = [];

  const livingTributes = state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t && t.alive);

  const canonThreats = (state.config.crossBiomeThreatScaling ?? 'balanced') === 'canon';
  const bossHp = (tid: CrossBiomeThreatId): number => {
    const spec = CROSS_BIOME_THREAT_CANON_SPECS[tid];
    return canonThreats ? spec.canonHp : spec.balancedHp;
  };

  for (const threatId of activeThreats) {
    switch (threatId) {
      case 'the_thing': {
        // Layered secretly on top of any starting gimmick!
        if (livingTributes.length >= 2 && !livingTributes.some((t) => t.isAssimilatedThing)) {
          const p0 = pickRng(livingTributes, rng);
          p0.isAssimilatedThing = true;
          p0.isInfiltratorThing = true;
          p0.thingIsPatientZero = true;
          p0.thingExposed = false;
          p0.thingRevealed = false;
          p0.thingAssimilatedWhen = 'Pre-Game Infiltration (Cross-Biome Modifier)';
          p0.thingAssimilatedHow = 'Arrived already replaced by the extraterrestrial Organism';
        }
        break;
      }
      case 'godzilla_kaiju': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_godzilla',
          threatId,
          name: 'Godzilla (Cross-Biome Kaiju)',
          title: 'King of the Monsters',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#38BDF8',
        });
        break;
      }
      case 'predator_hunter': {
        const hp = bossHp(threatId);
        const rosterCount = livingTributes.length;
        const predCount = rosterCount >= 56 ? 4 : rosterCount >= 32 ? 3 : 2;
        sys.crossBiomePredatorCount = predCount;
        sys.crossBiomePredatorInitialCount = predCount;
        sys.avpPredatorTributeKills = sys.avpPredatorTributeKills ?? 0;
        sys.crossBiomeBosses.push({
          id: 'cb_predator',
          threatId,
          name: predCount > 1 ? 'Yautja Hunting Pack' : 'Jungle Hunter Yautja',
          title: predCount > 1 ? `${predCount} Cloaked Trophy-Hunters` : 'Cloaked Apex Trophy-Hunter',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#F97316',
        });
        break;
      }
      case 'mouse_king': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_mouse_king',
          threatId,
          name: 'The Seven-Headed Mouse King',
          title: 'Crowned Rodent Tyrant',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#D946EF',
        });
        break;
      }
      case 'minotaur_hunter': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_minotaur',
          threatId,
          name: 'The Minotaur of Knossos',
          title: 'Labyrinth Bull-Colossus',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#DC2626',
        });
        break;
      }
      case 'wonderland_bosses': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_jabberwock',
          threatId,
          name: 'The Jabberwock',
          title: 'Jaws That Bite · Claws That Catch',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#E11D48',
        });
        break;
      }
      case 'candyland_bosses': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_lord_licorice',
          threatId,
          name: 'Lord Licorice',
          title: 'Tyrant of the Licorice Castle',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#EC4899',
        });
        break;
      }
      case 'fnaf_animatronics': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_freddy',
          threatId,
          name: 'Freddy Fazbear & Animatronics',
          title: 'Nocturnal Haunted Stalkers',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#A855F7',
        });
        break;
      }
      case 'sandworms': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_sandworm',
          threatId,
          name: 'Shai-Hulud Sandworm',
          title: 'Colossal Subterranean Leviathan',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#D97706',
        });
        break;
      }
      case 'one_ring_sauron': {
        if (livingTributes.length > 0) {
          const bearer = pickRng(livingTributes, rng);
          sys.crossBiomeRingBearerId = bearer.id;
        }
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_nazgul',
          threatId,
          name: 'Witch-King of Angmar',
          title: 'Lord of the Nazgûl',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#F59E0B',
        });
        break;
      }
      case 'agent_smith_virus': {
        sys.crossBiomeSmithClones = 1;
        break;
      }
      case 'zombie_horde': {
        sys.crossBiomeZombieCount = 6;
        break;
      }
      case 'xenomorph_hive': {
        sys.crossBiomeXenoStage = 1;
        const rosterCount = livingTributes.length;
        const xenoPackSize = Math.max(8, Math.min(30, Math.round(rosterCount * 0.45)));
        sys.crossBiomeXenoCount = xenoPackSize;
        sys.crossBiomeXenoSlainTotal = 0;
        sys.avpXenoTributeKills = sys.avpXenoTributeKills ?? 0;
        const hp = bossHp(threatId) + Math.min(120, Math.round(rosterCount * 1.4));
        sys.crossBiomeBosses.push({
          id: 'cb_xeno_queen',
          threatId,
          name: 'Xenomorph Hive Swarm',
          title: `${xenoPackSize} Acid-Blooded Hive Stalkers`,
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#84CC16',
        });
        break;
      }
      case 'wonka_golden_tickets': {
        sys.crossBiomeWonkaTickets = [];
        break;
      }
      case 'giant_housecat': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_giant_housecat',
          threatId,
          name: 'Titanic Tabby Housecat',
          title: 'Colossal Household Predator',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#EA580C',
        });
        break;
      }
      case 'giant_roomba': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_giant_roomba',
          threatId,
          name: 'Rogue Robotic Vacuum',
          title: 'Autonomous Floor Sweeper',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#EF4444',
        });
        break;
      }
      case 'arch_demon_balrog': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_arch_demon_balrog',
          threatId,
          name: 'Malphas, Arch-Demon Balrog',
          title: 'Shadow-and-Flame Colossus',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#F97316',
        });
        break;
      }
      case 'brood_mother_queen': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_brood_mother_queen',
          threatId,
          name: 'Vespa, Brood-Mother Hornet Queen',
          title: 'Colossal Hive Sovereign',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#F59E0B',
        });
        break;
      }
      case 'xeno_queen_boss': {
        const hp = bossHp(threatId);
        sys.crossBiomeXenoQueenAlive = true;
        sys.crossBiomeBosses.push({
          id: 'cb_xeno_queen',
          threatId,
          name: 'Xenomorph Queen',
          title: 'Egg-Chamber Hive Matriarch',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#A3E635',
        });
        break;
      }
      case 'comic_crisis_bosses': {
        const hp = bossHp(threatId);
        const villains = [
          { name: 'Thanos, The Mad Titan', title: 'Infinity Crisis Tyrant', color: '#A855F7' },
          { name: 'Darkseid of Apokolips', title: 'Lord of the Omega Effect', color: '#6366F1' },
          { name: 'Magneto, Master of Magnetism', title: 'Brotherhood Omega Mutant', color: '#DC2626' },
          { name: 'Master Mold Sentinel', title: 'Prime Mutant-Hunter Construct', color: '#38BDF8' },
        ];
        const v = pickRng(villains, rng);
        sys.crossBiomeBosses.push({
          id: 'cb_comic_crisis',
          threatId,
          name: v.name,
          title: v.title,
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: v.color,
        });
        break;
      }
      case 'gothic_monsters': {
        const hp = bossHp(threatId);
        const monsters = [
          { name: 'Count Dracula', title: 'Lord of the Undead', color: '#B91C1C' },
          { name: "Frankenstein's Monster", title: 'Stitched Lightning Colossus', color: '#22C55E' },
          { name: 'Imhotep, Crypt Mummy', title: 'Cursed Pharaoh Stalker', color: '#D97706' },
        ];
        const m = pickRng(monsters, rng);
        sys.crossBiomeBosses.push({
          id: 'cb_gothic_monster',
          threatId,
          name: m.name,
          title: m.title,
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: m.color,
        });
        break;
      }
      case 'eldritch_awakening': {
        sys.crossBiomeEldritchAwakening = 15;
        break;
      }
      case 'halo_flood_outbreak': {
        sys.crossBiomeHaloFloodCount = Math.max(4, Math.round(livingTributes.length * 0.25));
        break;
      }
      case 'backrooms_entities': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_backrooms_entity',
          threatId,
          name: 'Smiler & Skin-Stealer Pack',
          title: 'Liminal Corridor Stalkers',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#EAB308',
        });
        break;
      }
      case 'fairytale_dragon': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_fairytale_dragon',
          threatId,
          name: 'Crimson Castle Dragon',
          title: 'Fire-Breathing Keep Guardian',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#EF4444',
        });
        break;
      }
      case 'leviathan_immune_swarm': {
        const hp = bossHp(threatId);
        sys.leviathanImmuneAlert = 15;
        sys.crossBiomeBosses.push({
          id: 'cb_leviathan_macrophage',
          threatId,
          name: 'Leviathan Macrophage Swarm',
          title: 'Translucent Immune Purge',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#E11D48',
        });
        break;
      }
      case 'dragon_elder_wyrm': {
        const elderMode = state.config.dragonElderBossMode ?? 'roaming_alpha';
        if (elderMode !== 'off') {
          const elderPool = [
            { name: 'The Red Death', title: 'Colossal Caldera Queen' },
            { name: 'The Glacier-King Bewilderbeast', title: 'Frost-Alpha Sovereign' },
            { name: 'The Storm-Sovereign Skrill-Lord', title: 'Tempest Elder Wyrm' },
          ];
          const chosen = elderPool[Math.floor(rng() * elderPool.length)];
          const hp = Math.round(bossHp(threatId) * (elderMode === 'nest_queen_siege' ? 1.25 : 1.0));
          sys.crossBiomeBosses.push({
            id: 'cb_dragon_elder_wyrm',
            threatId,
            name: chosen.name,
            title: chosen.title,
            location: pickBossLoc(),
            hp,
            maxHp: hp,
            alive: true,
            kills: 0,
            accentHex: '#F97316',
          });
        }
        break;
      }
      case 'dragon_hunter_fleet': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push({
          id: 'cb_dragon_hunter_fleet',
          threatId,
          name: 'Dragon-Hunter Trapper Airship',
          title: 'Iron-Clad Netting Skiff',
          location: pickBossLoc(),
          hp,
          maxHp: hp,
          alive: true,
          kills: 0,
          accentHex: '#64748B',
        });
        break;
      }
      case 'camelot_knights_boss': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push(
          {
            id: 'cb_camelot_green_knight',
            threatId,
            name: 'The Green Knight',
            title: 'Emerald Beheading-Game Challenger',
            location: pickBossLoc(),
            hp,
            maxHp: hp,
            alive: true,
            kills: 0,
            accentHex: '#10B981',
          },
          {
            id: 'cb_camelot_black_knight',
            threatId,
            name: "Mordred's Black Knight",
            title: 'Oathbreaker Executioner',
            location: pickBossLoc(),
            hp,
            maxHp: hp,
            alive: true,
            kills: 0,
            accentHex: '#9333EA',
          }
        );
        break;
      }
      case 'egypt_mummy_ammit_boss': {
        const hp = bossHp(threatId);
        sys.crossBiomeBosses.push(
          {
            id: 'cb_egypt_mummy_lord',
            threatId,
            name: 'Awakened Pharaoh Mummy-Lord',
            title: 'Undying Guardian of Ra’s Regalia',
            location: pickBossLoc(),
            hp,
            maxHp: hp,
            alive: true,
            kills: 0,
            accentHex: '#D97706',
          },
          {
            id: 'cb_egypt_ammit',
            threatId,
            name: 'Ammit the Devourer',
            title: 'Crocodile-Lioness Judge of Heavy Hearts',
            location: pickBossLoc(),
            hp: Math.round(hp * 0.9),
            maxHp: Math.round(hp * 0.9),
            alive: true,
            kills: 0,
            accentHex: '#9333EA',
          }
        );
        break;
      }
      default:
        break;
    }
  }

  // 2. Initialize Cross-Biome Env Rules
  if (activeEnvRules.includes('escape_gate')) {
    sys.crossBiomeEscapedIds = [];
  }
  if (activeEnvRules.includes('rebel_breakout')) {
    sys.crossBiomeBreakoutStage = 0;
    sys.crossBiomeBreakoutSucceeded = false;
  }
  if (activeEnvRules.includes('clockwork_mainsprings')) {
    for (const t of livingTributes) {
      if (!t.biomeState) t.biomeState = {};
      t.biomeState.clockworkTension = 100;
    }
  }
  if (activeEnvRules.includes('fallout_radiation')) {
    for (const t of livingTributes) {
      if (!t.biomeState) t.biomeState = {};
      t.biomeState.falloutRadLevel = t.biomeState.falloutRadLevel ?? 0;
      t.biomeState.falloutRadAway = Math.max(t.biomeState.falloutRadAway ?? 0, 1);
    }
  }
  if (activeEnvRules.includes('fnaf_power_and_doors')) {
    sys.crossBiomeFnafPower = 100;
    sys.crossBiomeFnafDoorsLocked = false;
  }
  if (activeEnvRules.includes('fnaf_music_box')) {
    sys.crossBiomeMusicBoxWind = 100;
  }
  if (activeEnvRules.includes('sinking_floodwaters')) {
    sys.crossBiomeFloodStage = 0;
    sys.crossBiomeFloodedLocations = [];
  }
  if (activeEnvRules.includes('cordyceps_spores')) {
    sys.crossBiomeCordycepsHuskCount = 0;
  }

  // 3. Distribute Starting Gimmicks if any foreign starting gimmick is enabled!
  if (activeForeignGimmicks.length === 0) {
    return null;
  }

  // Build combined gimmick pool (include native biome gimmick if this biome already has one!)
  const poolGimmicks: CrossBiomeGimmickId[] = nativeGimmick
    ? [nativeGimmick, ...activeForeignGimmicks]
    : [...activeForeignGimmicks];

  const distMode = state.config.crossBiomeGimmickDistribution ?? 'random_one';
  const usedMonsterIds = new Set<string>();
  const summaryMap = new Map<string, { id: string; label: string; count: number; accentHex: string }>();

  const bumpSummary = (gid: string, label: string, accentHex: string) => {
    const cur = summaryMap.get(gid);
    if (cur) cur.count += 1;
    else summaryMap.set(gid, { id: gid, label, count: 1, accentHex });
  };

  // Build a fair shuffled deck for 'random_one' / 'include_normals' so every active gimmick gets balanced representation
  const deckChoices: Array<CrossBiomeGimmickId | 'normal'> =
    distMode === 'include_normals' ? [...poolGimmicks, 'normal'] : [...poolGimmicks];

  const assignmentDeck: Array<CrossBiomeGimmickId | 'normal'> = [];
  while (assignmentDeck.length < state.tributeOrder.length) {
    const batch = [...deckChoices];
    for (let i = batch.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [batch[i], batch[j]] = [batch[j], batch[i]];
    }
    assignmentDeck.push(...batch);
  }

  const entries: LogEntry[] = [];
  const activePoolNames = poolGimmicks
    .map((gid) => CROSS_BIOME_GIMMICKS.find((g) => g.id === gid)?.label ?? gid)
    .join(', ');
  const balanceNote =
    (state.config.crossBiomePowerBalance ?? 'balanced') === 'balanced'
      ? 'Balanced Crossover Scaling is active so superpowers, magic, dragons, monsters, and tech compete fairly.'
      : 'Lore-Accurate Chaos Scaling is active — full raw power ceilings are unleashed!';

  entries.push({
    id: makeEntryId(),
    category: 'gamemaker',
    text: `CROSS-BIOME STARTING GIMMICKS ACTIVE! Active pools: ${activePoolNames}. Distribution: ${
      distMode === 'stack_all'
        ? 'Stack All (every tribute receives every active gimmick)'
        : distMode === 'include_normals'
        ? 'Random 1 Per Tribute (including unpowered Normal tributes)'
        : 'Random 1 Per Tribute (each tribute spawns with a randomly assigned gimmick)'
    }. ${balanceNote}`,
  });

  if (activeThreats.length > 0) {
    const threatLabels = activeThreats
      .filter((t) => t !== 'the_thing') // Keep The Thing secret in the pre-game announcement!
      .map((tid) => CROSS_BIOME_THREATS.find((x) => x.id === tid)?.label ?? tid);
    if (threatLabels.length > 0) {
      entries.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `CROSS-BIOME WORLD THREATS DEPLOYED: ${threatLabels.join(', ')}.`,
      });
    }
  }

  for (let i = 0; i < state.tributeOrder.length; i++) {
    const tid = state.tributeOrder[i];
    const t = state.tributes[tid];
    if (!t) continue;

    if (distMode === 'stack_all') {
      const appliedLabels: string[] = [];
      const appliedSummaries: string[] = [];
      for (const gid of poolGimmicks) {
        const res = applySingleGimmickToTribute(
          t,
          gid,
          rng,
          usedMonsterIds,
          i,
          Boolean(state.config.greenLanternEqualCorpsOddsEnabled),
          state.config.camelotMorganaSorceryEnabled !== false
        );
        const gDef = CROSS_BIOME_GIMMICKS.find((g) => g.id === gid)!;
        appliedLabels.push(res.label);
        appliedSummaries.push(res.summary);
        bumpSummary(gid, gDef.shortLabel, gDef.accentHex);
      }
      t.assignedGimmickIds = [...poolGimmicks];
      t.assignedGimmickLabel = appliedLabels.join(' + ');
      t.assignedGimmickSummary = appliedSummaries.join(' | ');
      t.assignedGimmickBadgeColor = CROSS_BIOME_GIMMICKS.find((g) => g.id === poolGimmicks[0])?.accentHex ?? '#D4AF37';
      entries.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `${t.name} (D${t.district}) enters stacked with: ${t.assignedGimmickLabel}.`,
        involvedIds: [t.id],
      });
    } else {
      const pick = assignmentDeck[i];
      if (pick === 'normal') {
        t.assignedGimmickIds = [];
        t.assignedGimmickLabel = 'Normal Tribute (Unpowered)';
        t.assignedGimmickSummary = 'No supernatural gimmick — relies purely on wits, steel, alliances, and survival instincts.';
        t.assignedGimmickBadgeColor = '#94A3B8';
        bumpSummary('normal', 'Normal Tribute', '#94A3B8');
        entries.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text: `${t.name} (D${t.district}) enters as a Normal Tribute — relying on raw grit and arena weapons.`,
          involvedIds: [t.id],
        });
      } else {
        const res = applySingleGimmickToTribute(
          t,
          pick,
          rng,
          usedMonsterIds,
          i,
          Boolean(state.config.greenLanternEqualCorpsOddsEnabled),
          state.config.camelotMorganaSorceryEnabled !== false
        );
        const gDef = CROSS_BIOME_GIMMICKS.find((g) => g.id === pick)!;
        t.assignedGimmickIds = [pick];
        t.assignedGimmickLabel = res.label;
        t.assignedGimmickSummary = res.summary;
        t.assignedGimmickBadgeColor = res.color;
        bumpSummary(pick, gDef.shortLabel, gDef.accentHex);
        entries.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text: `${t.name} (D${t.district}) spawns with [${gDef.shortLabel}] — ${res.label}. ${res.summary}`,
          involvedIds: [t.id],
        });
      }
    }
  }

  const gimmickRosterSummary = Array.from(summaryMap.values()).sort((a, b) => b.count - a.count);

  return {
    id: makeEntryId(),
    kind: 'training',
    title: 'Starting Gimmicks & Origins Roster',
    subtitle: `${poolGimmicks.length} Active Gimmick Pool${poolGimmicks.length === 1 ? '' : 's'} · Pre-Game Lineup`,
    dayNumber: 0,
    arenaThemeId: biomeId,
    isOriginStoriesPage: true,
    isMixedGimmicksPage: true,
    gimmickRosterSummary,
    entries,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: [],
    romancesSnapshot: [],
  };
}

// ============================================================================
// COMBAT BONUSES, TAGS & FATAL-BLOW SAVES
// ============================================================================

export function getCrossBiomeCombatBonus(
  state: EngineState | null | undefined,
  t: TributeState,
  isNight: boolean
): number {
  if (!t.alive) return 0;
  const gIds = t.assignedGimmickIds ?? [];
  const bs = t.biomeState;
  const balanced = (state?.config.crossBiomePowerBalance ?? 'balanced') === 'balanced';
  let bonus = 0;

  if (gIds.length > 0) {
    for (const gid of gIds) {
      switch (gid) {
        case 'dc_powers':
        case 'marvel_powers': {
          const lv = t.powerLevel ?? 5;
          // Canon: Marvel & DC heavy-hitters sit near the apex of lore power
          bonus += balanced ? Math.min(2.2, lv * 0.16) : 2.2 + lv * 0.45;
          break;
        }
        case 'xmen_mutants': {
          const lv = t.powerLevel ?? 5;
          bonus += balanced ? Math.min(2.2, lv * 0.16) : 1.8 + lv * 0.38;
          break;
        }
        case 'spider_verse':
        case 'mortal_kombat': {
          const lv = t.powerLevel ?? 4;
          bonus += balanced ? Math.min(2.2, lv * 0.16) : 1.6 + lv * 0.28;
          break;
        }
        case 'batman_tech': {
          const lv = t.powerLevel ?? 4;
          // Canon: Peak human vigilante with gadgets
          bonus += balanced ? Math.min(2.1, lv * 0.16) : 1.1 + lv * 0.16;
          break;
        }
        case 'lantern_rings': {
          const charge = t.ringCharge ?? 100;
          const base = charge > 15 ? 2.0 : 0.4;
          // Canon: Cosmic Power Rings are among the strongest weapons in the universe
          bonus += balanced ? Math.min(2.2, base) : charge > 15 ? 5.6 : 0.5;
          break;
        }
        case 'monster_tamer': {
          const aliveMons = (bs?.monsterParty ?? []).filter((m) => m.alive);
          bonus += aliveMons.length > 0 ? (balanced ? 1.8 : 2.6 + Math.min(1.6, (aliveMons.length - 1) * 0.4)) : 0;
          break;
        }
        case 'dragon_rider': {
          const lv = t.powerLevel ?? 5;
          // Canon: A full fire-breathing dragon dominates standard human combatants
          bonus += balanced ? Math.min(2.3, 1.0 + lv * 0.12) : 3.2 + lv * 0.32;
          break;
        }
        case 'elemental_bending': {
          const mastery = bs?.avatarMastery ?? 1;
          const nightWater = bs?.avatarElement === 'water' && isNight ? 0.5 : 0;
          const dayFire = bs?.avatarElement === 'fire' && !isNight ? 0.5 : 0;
          bonus += balanced
            ? Math.min(2.2, 1.1 + mastery * 0.35 + nightWater + dayFire)
            : 2.0 + mastery * 0.55 + nightWater + dayFire;
          break;
        }
        case 'wizard_spells': {
          bonus += balanced ? 1.5 + (t.int >= 3 ? 0.5 : 0) : 2.4 + (t.int >= 3 ? 1.0 : 0.3);
          break;
        }
        case 'star_wars_force': {
          bonus += balanced
            ? 1.7 + (bs?.swForceAlignment === 'dark' ? 0.35 : 0.2)
            : 3.4 + (bs?.swForceAlignment === 'dark' ? 0.8 : 0.5);
          break;
        }
        case 'matrix_awakened': {
          bonus += bs?.isRedPillAwakened ? (balanced ? 1.9 : 3.6) : 0;
          break;
        }
        case 'starfleet_division': {
          // Canon: Elite academy training (grounded human tier)
          const base = bs?.stDivision === 'operations' ? 1.8 : bs?.stDivision === 'command' ? 1.5 : 1.3;
          bonus += balanced ? base : base * 0.85;
          break;
        }
        case 'hyrule_hero': {
          bonus += balanced
            ? 1.6 + ((bs?.zeldaHeartContainers ?? 3) >= 5 ? 0.4 : 0)
            : 2.2 + ((bs?.zeldaHeartContainers ?? 3) >= 5 ? 0.7 : 0);
          break;
        }
        case 'halo_spartan': {
          // Canon: Genetically augmented supersoldier in MJOLNIR armor
          bonus += balanced
            ? bs?.energyShieldUp ? 2.0 : 1.1
            : bs?.energyShieldUp ? 3.5 : 2.0;
          break;
        }
        case 'fallout_vault': {
          // Canon: Pip-Boy V.A.T.S. tactical edge (grounded human tier)
          bonus += balanced ? 1.5 + (t.dex >= 3 ? 0.4 : 0) : 1.3 + (t.dex >= 3 ? 0.5 : 0);
          break;
        }
        case 'mad_max_vehicles': {
          const hasFuel = (bs?.crossBiomeWarRigFuel ?? 0) > 0;
          bonus += hasFuel ? (balanced ? 1.8 : 2.6) : (balanced ? 0.5 : 0.4);
          break;
        }
        case 'gothic_bloodlines': {
          const line = bs?.crossBiomeGothicBloodline;
          if (line === 'vampire') {
            bonus += isNight ? (balanced ? 2.1 : 3.2) : (balanced ? 0.6 : 0.5);
          } else if (line === 'werewolf') {
            bonus += isNight ? (balanced ? 2.2 : 3.4) : (balanced ? 1.1 : 1.4);
          } else {
            bonus += balanced ? 1.7 : 2.2;
          }
          break;
        }
        case 'mythic_pantheon': {
          bonus += balanced ? 1.9 : 3.5;
          break;
        }
        case 'cyberpunk_chrome': {
          const tier = bs?.crossBiomeChromeTier ?? 1;
          bonus += balanced ? Math.min(2.2, 1.2 + tier * 0.45) : 1.8 + tier * 0.85;
          break;
        }
        case 'fairytale_archetypes': {
          bonus += balanced ? 1.5 : 1.9;
          break;
        }
        case 'springfield_chaos': {
          bonus += balanced ? 1.3 + (bs?.crossBiomeStonecutterMember ? 0.35 : 0) : 1.2 + (bs?.crossBiomeStonecutterMember ? 0.5 : 0);
          break;
        }
        case 'camelot_chivalry': {
          // Base Arthurian martial edge; detailed rank/relic modifiers also scale in getCamelotCombatModifier
          bonus += balanced ? 0.8 : 1.1;
          break;
        }
        case 'egypt_pantheon': {
          // Base divine martial edge; detailed god/curse/regalia modifiers scale in getAncientEgyptCombatModifier
          bonus += balanced ? 0.75 : 1.05;
          break;
        }
      }
    }
    if (balanced && gIds.length > 1) {
      bonus = Math.min(4.2, bonus);
    }
  }

  // Cross-biome threat & env rule modifiers
  if (state?.biomeSystemState?.crossBiomeRingBearerId === t.id) {
    bonus += 2.2;
  }
  if ((state ? hasCrossBiomeEnvRule(state, 'fallout_radiation') : false) && (bs?.falloutRadLevel ?? 0) >= 60) {
    bonus -= 1.2;
  }
  if ((state ? hasCrossBiomeEnvRule(state, 'clockwork_mainsprings') : false) && (bs?.clockworkTension ?? 100) <= 25) {
    bonus -= 1.1;
  }
  if ((bs?.crossBiomeSpiceBoostTurns ?? 0) > 0) {
    bonus += 1.4;
  }
  if ((bs?.crossBiomeWonderlandSize ?? 0) > 0) {
    bonus += 1.5;
  }

  return bonus;
}

export function getCrossBiomeStatusTags(t: TributeState): string[] {
  const tags: string[] = [];
  if (t.assignedGimmickIds && t.assignedGimmickIds.length > 0 && t.assignedGimmickLabel) {
    const shortTag = t.assignedGimmickLabel.split(' · ')[0].slice(0, 26);
    tags.push(shortTag);
  }
  const bs = t.biomeState;
  if (bs?.energyShieldUp && t.assignedGimmickIds?.includes('halo_spartan')) {
    tags.push('MJOLNIR Shield');
  }
  if (bs?.zeldaHasFairy && t.assignedGimmickIds?.includes('hyrule_hero')) {
    tags.push('Bottled Fairy');
  }
  if ((bs?.falloutRadLevel ?? 0) >= 40) {
    tags.push(`Rads ${Math.round(bs!.falloutRadLevel!)}%`);
  }
  return tags;
}

export function tryCrossBiomeFatalSave(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  makeEntryId: () => string
): boolean {
  if (!victim.alive) return false;
  const gIds = victim.assignedGimmickIds ?? [];
  const bs = victim.biomeState;
  if (!bs) return false;

  // 1. Hyrule Hero Bottled Fairy (1-use guaranteed revival)
  if (gIds.includes('hyrule_hero') && bs.zeldaHasFairy) {
    bs.zeldaHasFairy = false;
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `BOTTLED FAIRY REVIVAL! As ${victim.name} is nearly felled by ${cause}, a glowing Hyrule Fairy bursts from ${getPronouns(victim).poss} bottle, restoring ${victim.name}'s hearts in a shower of golden sparkles!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. Halo Spartan MJOLNIR Energy Shield Break (absorbs 1 fatal strike, then recharges later)
  if (gIds.includes('halo_spartan') && bs.energyShieldUp && Math.random() < 0.65) {
    bs.energyShieldUp = false;
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `MJOLNIR SHIELD OVERLOAD! ${victim.name}'s Spartan energy shielding flares bright gold and absorbs the lethal impact of ${cause} before shattering!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 3. Matrix Red-Pill Bullet-Time Emergency Dodge
  if (gIds.includes('matrix_awakened') && bs.isRedPillAwakened && Math.random() < 0.35) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `BULLET-TIME EVASION! Time slows to emerald ripples as ${victim.name} bends impossibly backward, narrowly dodging ${cause}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 4. Lantern Power Ring Emergency Hard-Light Bubble
  if (gIds.includes('lantern_rings') && (victim.ringCharge ?? 0) >= 35 && Math.random() < 0.42) {
    victim.ringCharge = Math.max(0, (victim.ringCharge ?? 100) - 35);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `POWER RING AUTOSHIELD! ${victim.name}'s ${victim.lanternColor ?? 'Power'} Ring flares with an automatic hard-light dome (-35% charge), deflecting ${cause}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

// ============================================================================
// PER-PHASE CROSS-BIOME WORLD THREATS, BOSS CLASHES & ENV RULES ENGINE
// ============================================================================

export function processCrossBiomePhaseTick(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  phaseLabel: string,
  killTribute: (victim: TributeState, cause: string, killerId?: string | null) => void,
  rng: () => number,
  makeEntryId: () => string
): void {
  if (state.gameOver) return;
  const activeThreats = getActiveCrossBiomeThreats(state);
  const activeEnvRules = getActiveCrossBiomeEnvRules(state);
  if (activeThreats.length === 0 && activeEnvRules.length === 0 && !hasCrossBiomeGimmickPool(state)) {
    return;
  }

  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  const theme = getArenaTheme(state.config.arenaThemeId);
  const layout = getBiomeMapLayoutMeta(state.config.arenaThemeId ?? 'classic');
  const living = state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t && t.alive);
  if (living.length === 0) return;

  // Recharge Spartan shields & Lantern rings gently each phase
  for (const t of living) {
    const gIds = t.assignedGimmickIds ?? [];
    if (gIds.includes('halo_spartan') && t.biomeState && !t.biomeState.energyShieldUp && rng() < 0.55) {
      t.biomeState.energyShieldUp = true;
    }
    if (gIds.includes('lantern_rings') && typeof t.ringCharge === 'number' && t.ringCharge < 100) {
      t.ringCharge = Math.min(100, t.ringCharge + 15);
    }
    if (t.biomeState?.crossBiomeSpiceBoostTurns && t.biomeState.crossBiomeSpiceBoostTurns > 0) {
      t.biomeState.crossBiomeSpiceBoostTurns -= 1;
    }
    if (t.biomeState?.crossBiomeWonderlandSize && rng() < 0.45) {
      t.biomeState.crossBiomeWonderlandSize = 0;
    }
  }

  // Per-phase log budget so enabling 6+ modules keeps the chronicle readable!
  let eventBudget = 4;
  const canLog = () => eventBudget > 0;
  const spendLog = () => {
    eventBudget = Math.max(0, eventBudget - 1);
  };

  // Cross-biome Monster Tamer upkeep on non-monster_tamer biomes:
  // overnight orb revival, orb scavenging (so armed/other-gimmick tributes can obtain monsters too),
  // and occasional wild monster encounters where non-tamers can fight monsters directly!
  if (isCrossBiomeMonsterTamerHybrid(state) && state.config.arenaThemeId !== 'monster_tamer') {
    if (isNight) {
      reviveMonstersAtEndOfNight(state, logs, makeEntryId);
    }
    if (canLog() && rng() < 0.22) {
      const noOrbPool = living.filter(
        (t) =>
          t.alive &&
          ((t.biomeState?.captureOrbs?.snare ?? 0) +
            (t.biomeState?.captureOrbs?.dread ?? 0) +
            (t.biomeState?.captureOrbs?.apex ?? 0)) === 0
      );
      const finder = noOrbPool.length > 0 ? pickRng(noOrbPool, rng) : pickRng(living, rng);
      if (!finder.biomeState) finder.biomeState = {};
      const orbs = finder.biomeState.captureOrbs ?? { snare: 0, dread: 0, apex: 0 };
      const foundDread = rng() < 0.35;
      if (foundDread) orbs.dread += 1;
      else orbs.snare += 2;
      finder.biomeState.captureOrbs = orbs;
      spendLog();
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: finder.location,
        text: `CONTAINMENT CACHE: ${finder.name} scavenges ${foundDread ? 'a Dread-Lock Orb' : '2 Iron Snare Orbs'} in ${theme.locationLabels[finder.location]}—ready to capture wild monsters alongside ${getPronouns(finder).poss} gear!`,
        involvedIds: [finder.id],
      });
    }
    if (canLog() && rng() < 0.26) {
      const target = pickRng(living, rng);
      if (target && target.alive) {
        spendLog();
        runWildMonsterEncounter(state, target, logs, makeEntryId, (v, cause, kid) => {
          killTribute(v, cause, kid);
        });
      }
    }
  }

  const canonThreats = (state.config.crossBiomeThreatScaling ?? 'balanced') === 'canon';
  const threatTiming = state.config.crossBiomeThreatTiming ?? 'gradual';
  const clashFreq = state.config.crossBiomeBossClashFrequency ?? 'standard';
  const threatsAwakeThisPhase =
    threatTiming === 'day_one'
      ? true
      : threatTiming === 'mid_game'
      ? dayNumber >= 3
      : dayNumber >= 2 || isNight;

  // --- A. ROAMING CROSS-BIOME BOSSES & CROSS-BOSS CLASHES ---
  const bosses = threatsAwakeThisPhase
    ? (sys.crossBiomeBosses ?? []).filter((b) => b.alive)
    : [];
  if (bosses.length > 0) {
    for (let bi = 0; bi < bosses.length; bi++) {
      const boss = bosses[bi];
      if (layout.validLocations.length > 1 && rng() < 0.65) {
        // In 'brawl' mode, bosses actively converge toward rival bosses to spark frequent Titan Clashes!
        const rival = bosses.find((other) => other.id !== boss.id && other.alive);
        if (clashFreq === 'brawl' && rival && rng() < 0.55) {
          boss.location = rival.location;
        } else {
          boss.location = pickRng(layout.validLocations, rng);
        }
      }
      if (boss.threatId === 'fnaf_animatronics' && !isNight) continue; // Nocturnal only!
    }

    // --- A1. DEDICATED ALIEN VS. PREDATOR CROSS-BIOME CLASHES ---
    // Fires whenever BOTH Predators (native or cross-biome) AND Xenomorphs (native or cross-biome) are active!
    const arenaId = state.config.arenaThemeId;
    const cbPred = bosses.find((b) => b.threatId === 'predator_hunter' && b.alive);
    const cbXeno = bosses.find((b) => b.threatId === 'xenomorph_hive' && b.alive);
    const hasNativePred = arenaId === 'predator_jungle' && Boolean(sys.predHunterAlive);
    const hasNativeXeno =
      (arenaId === 'orbital_station' && Boolean(sys.nostromoBigChapAlive)) ||
      (arenaId === 'hadleys_hope' && (Boolean(sys.aliensQueenAlive) || (sys.aliensWarriorsActive ?? 0) > 0));

    // Gently replenish cross-biome Xenos while the Hive is alive so Xenomorphs keep outnumbering Predators
    if (cbXeno && cbXeno.alive) {
      const cap = Math.max(8, Math.min(30, Math.round(state.tributeOrder.length * 0.45)));
      if ((sys.crossBiomeXenoCount ?? 0) < cap && rng() < 0.42) {
        sys.crossBiomeXenoCount = (sys.crossBiomeXenoCount ?? 0) + 1 + (living.length >= 48 ? 1 : 0);
      }
    }

    if (arenaId !== 'avp_pyramid' && (cbPred || hasNativePred) && (cbXeno || hasNativeXeno)) {
      const predLoc = cbPred ? cbPred.location : (sys.predHunterLocation ?? 'forest');
      const xenoLoc = cbXeno
        ? cbXeno.location
        : arenaId === 'orbital_station'
        ? (sys.nostromoBigChapLocation ?? 'forest')
        : (sys.aliensWarriorLocation ?? sys.aliensQueenLocation ?? 'forest');
      const sameSector = predLoc === xenoLoc;
      const clashOdds = sameSector ? 0.85 : 0.46;

      if (rng() < clashOdds) {
        sys.avpTotalClashes = (sys.avpTotalClashes ?? 0) + 1;
        const clashLoc = sameSector ? predLoc : pickRng([predLoc, xenoLoc], rng);
        const locName = theme.locationLabels[clashLoc];
        const predLabel = cbPred ? cbPred.name : 'Yautja Jungle Hunter';

        // Individual Predator beats individual Xenos (slays 1-3 Xenos per clash!),
        // while the outnumbering Xeno pack deals heavy acid/swarm damage that CAN bring down a Predator!
        const xenoPoolCount = cbXeno
          ? Math.max(1, sys.crossBiomeXenoCount ?? 6)
          : arenaId === 'hadleys_hope'
          ? Math.max(1, (sys.aliensWarriorsActive ?? 0) + (sys.aliensQueenAlive ? 1 : 0))
          : 1;
        const xenosSlain = Math.min(
          xenoPoolCount,
          arenaId === 'orbital_station' && !cbXeno ? 0 : 1 + Math.floor(rng() * 3)
        );
        const predDealsDmg =
          arenaId === 'orbital_station' && !cbXeno
            ? 46 + Math.floor(rng() * 38)
            : 34 + Math.floor(rng() * 34);
        const swarmBonus = xenoPoolCount >= 12 ? 22 : xenoPoolCount >= 6 ? 12 : 4;
        const xenoDealsDmg = 20 + swarmBonus + Math.floor(rng() * 26);

        // Apply Predator damage to Xenomorph side
        let xenoFellMsg = '';
        if (cbXeno) {
          if (xenosSlain > 0) {
            sys.crossBiomeXenoCount = Math.max(0, (sys.crossBiomeXenoCount ?? xenosSlain) - xenosSlain);
            sys.crossBiomeXenoSlainTotal = (sys.crossBiomeXenoSlainTotal ?? 0) + xenosSlain;
            sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + xenosSlain;
          }
          cbXeno.hp = Math.max(0, cbXeno.hp - Math.round(predDealsDmg * 0.52));
          if (cbXeno.hp <= 0 || (sys.crossBiomeXenoCount ?? 0) <= 0) {
            cbXeno.alive = false;
            sys.crossBiomeXenoCount = 0;
            if (xenosSlain === 0) {
              sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + 1;
            }
            xenoFellMsg = ` wiping out the last of the Xenomorph Hive Swarm`;
          }
        } else if (arenaId === 'hadleys_hope') {
          if ((sys.aliensWarriorsActive ?? 0) > 0 && xenosSlain > 0) {
            const actual = Math.min(sys.aliensWarriorsActive ?? 0, xenosSlain);
            sys.aliensWarriorsActive = Math.max(0, (sys.aliensWarriorsActive ?? 0) - actual);
            sys.aliensWarriorsSlain = (sys.aliensWarriorsSlain ?? 0) + actual;
            sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + actual;
          } else if (sys.aliensQueenAlive) {
            sys.aliensQueenHp = Math.max(0, (sys.aliensQueenHp ?? 300) - predDealsDmg);
            if (sys.aliensQueenHp <= 0) {
              sys.aliensQueenAlive = false;
              sys.aliensQueenSlayerName = predLabel;
              sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + 1;
              xenoFellMsg = ` and bringing down the Xenomorph Queen`;
            }
          }
        } else if (arenaId === 'orbital_station' && sys.nostromoBigChapAlive) {
          sys.nostromoBigChapHp = Math.max(0, (sys.nostromoBigChapHp ?? 240) - predDealsDmg);
          if (sys.nostromoBigChapHp <= 0) {
            sys.nostromoBigChapAlive = false;
            sys.nostromoBigChapSlayerName = predLabel;
            sys.nostromoBigChapKillMethod = 'Yautja Combi-Stick & Plasmacaster';
            sys.avpPredatorXenoKills = (sys.avpPredatorXenoKills ?? 0) + 1;
            xenoFellMsg = ` and claiming Big Chap’s elongated obsidian skull as a trophy`;
          }
        }

        // Apply Xenomorph swarm damage to Predator side
        let predSlain = false;
        if (cbPred) {
          cbPred.hp = Math.max(0, cbPred.hp - xenoDealsDmg);
          if (cbPred.hp <= 0) {
            predSlain = true;
            sys.avpXenoPredatorKills = (sys.avpXenoPredatorKills ?? 0) + 1;
            const remainingHunters = Math.max(0, (sys.crossBiomePredatorCount ?? 1) - 1);
            sys.crossBiomePredatorCount = remainingHunters;
            sys.avpPredatorsSlainByXenos = [
              ...(sys.avpPredatorsSlainByXenos ?? []),
              `Yautja Hunter #${(sys.crossBiomePredatorInitialCount ?? 1) - remainingHunters}`,
            ];
            if (remainingHunters > 0) {
              // Another Yautja in the hunting pack takes over with fresh HP
              cbPred.hp = cbPred.maxHp;
              cbPred.title = `${remainingHunters} Cloaked Trophy-Hunter${remainingHunters === 1 ? '' : 's'} Left`;
            } else {
              cbPred.alive = false;
            }
          }
        } else if (hasNativePred) {
          sys.predHunterHp = Math.max(0, (sys.predHunterHp ?? 290) - xenoDealsDmg);
          sys.predHunterCloaked = false;
          sys.predHunterGreenBloodPhases = 2;
          if (sys.predHunterHp <= 0) {
            predSlain = true;
            sys.predHunterAlive = false;
            sys.predHunterSlayerName = 'Xenomorph Hive Swarm';
            sys.predHunterKillMethod = 'Xenomorph Pack Ambush & Acid Blood';
            sys.avpXenoPredatorKills = (sys.avpXenoPredatorKills ?? 0) + 1;
            sys.avpPredatorsSlainByXenos = [...(sys.avpPredatorsSlainByXenos ?? []), 'Yautja Jungle Hunter'];
          }
        }

        const xenoKillPhrase =
          xenosSlain > 0
            ? `${predLabel} cuts down ${xenosSlain} Xenomorph${xenosSlain === 1 ? '' : 's'}${xenoFellMsg}`
            : `${predLabel} blasts the Xenomorph stalker for ${predDealsDmg} damage${xenoFellMsg}`;

        if (predSlain) {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: clashLoc,
            text: `ALIEN VS. PREDATOR CLASH! In ${locName}, ${xenoKillPhrase}—but the outnumbering Xenomorph pack swarms in boiling molecular acid and kills a Yautja Predator!${cbPred && cbPred.alive ? ` (${sys.crossBiomePredatorCount} Yautja Hunter${sys.crossBiomePredatorCount === 1 ? '' : 's'} still stalking)` : ''}`,
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: clashLoc,
            text: `ALIEN VS. PREDATOR CLASH! Plasma bolts and acid blood erupt across ${locName} as ${xenoKillPhrase}, taking ${xenoDealsDmg} swarm damage before disengaging!`,
          });
        }
      }
    }

    // Check if 2+ cross-biome bosses are in the same location -> BOSS CLASH!
    for (let i = 0; i < bosses.length; i++) {
      for (let j = i + 1; j < bosses.length; j++) {
        const a = bosses[i];
        const b = bosses[j];
        if (!a.alive || !b.alive || a.location !== b.location) continue;
        // Skip AvP pair here since it is handled with full asymmetric pack logic above!
        if (
          (a.threatId === 'predator_hunter' && b.threatId === 'xenomorph_hive') ||
          (a.threatId === 'xenomorph_hive' && b.threatId === 'predator_hunter')
        ) {
          continue;
        }
        const bossClashProb =
          clashFreq === 'brawl' ? 0.90 : clashFreq === 'rare' ? 0.20 : 0.55;
        if (!canLog() || rng() > bossClashProb) continue;
        spendLog();
        const specA = CROSS_BIOME_THREAT_CANON_SPECS[a.threatId];
        const specB = CROSS_BIOME_THREAT_CANON_SPECS[b.threatId];
        const powA = canonThreats ? specA.canonPowerBonus : specA.balancedPowerBonus;
        const powB = canonThreats ? specB.canonPowerBonus : specB.balancedPowerBonus;
        const dmgA = canonThreats
          ? Math.round(18 + powA * 5.5 + rng() * 35)
          : 25 + Math.floor(rng() * 35);
        const dmgB = canonThreats
          ? Math.round(18 + powB * 5.5 + rng() * 35)
          : 25 + Math.floor(rng() * 35);
        a.hp = Math.max(0, a.hp - dmgB);
        b.hp = Math.max(0, b.hp - dmgA);
        const locName = theme.locationLabels[a.location];
        if (a.hp <= 0 && b.hp > 0) {
          a.alive = false;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: a.location,
            text: `CROSS-BIOME TITAN CLASH! In ${locName}, ${b.name} obliterates ${a.name} in a cataclysmic battle of monsters!`,
          });
        } else if (b.hp <= 0 && a.hp > 0) {
          b.alive = false;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: a.location,
            text: `CROSS-BIOME TITAN CLASH! In ${locName}, ${a.name} tears down ${b.name}, claiming total dominance over the sector!`,
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: a.location,
            text: `CROSS-BIOME BOSS CLASH! ${a.name} (${a.hp}/${a.maxHp} HP) and ${b.name} (${b.hp}/${b.maxHp} HP) collide violently in ${locName}, sending shockwaves across the arena!`,
          });
        }
      }
    }

    // Active bosses encounter tributes in their sector (Xenomorph Hive & FNAF Animatronics scale strikes with tribute count!)
    for (const boss of bosses) {
      if (!boss.alive) continue;
      if (boss.threatId === 'fnaf_animatronics' && !isNight) continue;
      const spec = CROSS_BIOME_THREAT_CANON_SPECS[boss.threatId];
      const encounterRate = canonThreats ? spec.canonEncounterRate : spec.balancedEncounterRate;
      const livingNow = living.filter((t) => t.alive).length;
      const isSwarmScaler =
        boss.threatId === 'xenomorph_hive' || boss.threatId === 'fnaf_animatronics';
      const maxStrikes = isSwarmScaler
        ? livingNow >= 56
          ? 3
          : livingNow >= 28
          ? 2
          : 1
        : boss.threatId === 'predator_hunter'
        ? livingNow >= 52
          ? 3
          : livingNow >= 28
          ? 2
          : 1
        : 1;
      const struckIds = new Set<string>();

      for (let s = 0; s < maxStrikes; s++) {
        if (!boss.alive) break;
        if (s === 0 && !canLog()) break;
        const primarySector = living.filter(
          (t) => t.alive && !struckIds.has(t.id) && (layout.locationCount === 1 || t.location === boss.location)
        );
        const fallbackSector =
          isSwarmScaler || boss.threatId === 'predator_hunter'
            ? living.filter((t) => t.alive && !struckIds.has(t.id))
            : [];
        const inSector = primarySector.length > 0 ? primarySector : fallbackSector;
        if (inSector.length === 0 || rng() > encounterRate) continue;

        if (s === 0) spendLog();
        const target =
          boss.threatId === 'predator_hunter'
            ? [...inSector].sort((x, y) => y.kills - x.kills)[0]
            : boss.threatId === 'one_ring_sauron' && sys.crossBiomeRingBearerId
            ? inSector.find((t) => t.id === sys.crossBiomeRingBearerId) ?? pickRng(inSector, rng)
            : pickRng(inSector, rng);
        struckIds.add(target.id);

        const strikeLoc = target.location;
        const locName = theme.locationLabels[strikeLoc];
        const tribPower =
          target.str +
          target.dex +
          (WEAPONS[target.weaponId]?.tier ?? 0) * 1.4 +
          getCanonGearCombatDelta(state, target) +
          getCrossBiomeCombatBonus(state, target, isNight) +
          rng() * 5;
        const bossPower =
          (boss.threatId === 'xenomorph_hive' ? 9.0 : boss.threatId === 'predator_hunter' ? 8.9 : 8.5) +
          (canonThreats ? spec.canonPowerBonus : spec.balancedPowerBonus) +
          rng() * 5;

        const killMargin =
          boss.threatId === 'predator_hunter'
            ? 2.2
            : boss.threatId === 'xenomorph_hive'
            ? 2.2
            : 2.8;

        if (tribPower >= bossPower + 2.2) {
          const dmg = 35 + Math.floor(rng() * 40) + Math.max(0, Math.round((tribPower - bossPower) * 4));
          boss.hp = Math.max(0, boss.hp - dmg);
          if (boss.threatId === 'xenomorph_hive' && (sys.crossBiomeXenoCount ?? 0) > 1) {
            sys.crossBiomeXenoCount = Math.max(1, (sys.crossBiomeXenoCount ?? 1) - 1);
            sys.crossBiomeXenoSlainTotal = (sys.crossBiomeXenoSlainTotal ?? 0) + 1;
          }
          if (boss.hp <= 0) {
            if (boss.threatId === 'predator_hunter' && (sys.crossBiomePredatorCount ?? 1) > 1) {
              sys.crossBiomePredatorCount = (sys.crossBiomePredatorCount ?? 1) - 1;
              boss.hp = boss.maxHp;
              boss.title = `${sys.crossBiomePredatorCount} Cloaked Trophy-Hunter${sys.crossBiomePredatorCount === 1 ? '' : 's'} Left`;
              target.donationFund += 25;
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: strikeLoc,
                text: `YAUTJA HUNTER SLAIN! ${target.name} strikes down a cloaked Predator in ${locName} (${sys.crossBiomePredatorCount} Hunter${sys.crossBiomePredatorCount === 1 ? '' : 's'} still hunting)!`,
                involvedIds: [target.id],
              });
            } else {
              boss.alive = false;
              if (boss.threatId === 'predator_hunter') sys.crossBiomePredatorCount = 0;
              if (boss.threatId === 'xenomorph_hive') sys.crossBiomeXenoCount = 0;
              target.donationFund += canonThreats ? Math.round(25 + spec.canonPowerBonus * 2) : 30;
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: strikeLoc,
                text: `BOSS SLAIN! In an unforgettable duel in ${locName}, ${target.name} strikes down ${boss.name} for good!`,
                involvedIds: [target.id],
              });
            }
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: strikeLoc,
              text: `${target.name} stands ${getPronouns(target).poss} ground against ${boss.name} in ${locName}, dealing ${dmg} damage (${boss.hp}/${boss.maxHp} HP left) and forcing the beast back!`,
              involvedIds: [target.id],
            });
          }
        } else if (bossPower >= tribPower + killMargin && living.filter((t) => t.alive).length > 1) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: strikeLoc,
            text: `${boss.name.toUpperCase()} STRIKES! Cornering ${target.name} in ${locName}, ${boss.name} unleashes a devastating assault!`,
            involvedIds: [target.id],
          });
          boss.kills += 1;
          killTribute(target, `slain by ${boss.name}`, null);
          if (!target.alive) {
            if (boss.threatId === 'predator_hunter') {
              sys.avpPredatorTributeKills = (sys.avpPredatorTributeKills ?? 0) + 1;
            } else if (boss.threatId === 'xenomorph_hive') {
              sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
            }
          }
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: strikeLoc,
            text: `${target.name} narrowly evades an ambush by ${boss.name} in ${locName}, scrambling out of lethal range!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // --- B. CROSS-BIOME OUTBREAKS (The Thing, Borg, Blackest Night, Smith, Zombies, Wonka) ---
  if (activeThreats.includes('the_thing') && canLog() && dayNumber >= 1) {
    const things = living.filter((t) => t.alive && t.isAssimilatedThing);
    const humans = living.filter((t) => t.alive && !t.isAssimilatedThing);
    const thingSpec = CROSS_BIOME_THREAT_CANON_SPECS.the_thing;
    const thingRate = canonThreats
      ? isNight ? thingSpec.canonEncounterRate * 1.25 : thingSpec.canonEncounterRate * 0.8
      : isNight ? 0.45 : 0.28;
    const assimOdds = canonThreats
      ? (thingSpec.canonOutbreakThreshold ?? 0.74)
      : (thingSpec.balancedOutbreakThreshold ?? 0.58);
    if (things.length > 0 && humans.length > 0 && rng() < thingRate) {
      spendLog();
      const hunter = pickRng(things, rng);
      const sameLocHumans = humans.filter((h) => layout.locationCount === 1 || h.location === hunter.location);
      const prey = sameLocHumans.length > 0 ? pickRng(sameLocHumans, rng) : pickRng(humans, rng);
      if (rng() < assimOdds) {
        prey.isAssimilatedThing = true;
        prey.isInfiltratorThing = true;
        prey.thingExposed = false;
        prey.thingAssimilatedWhen = phaseLabel;
        prey.thingAssimilatedByName = hunter.name;
        hunter.thingAssimilationCount = (hunter.thingAssimilationCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: prey.location,
          text: `SILENT ASSIMILATION! Alone in the shadows of ${theme.locationLabels[prey.location]}, something wearing ${hunter.name}'s face quietly engulfs ${prey.name} — replacing ${getPronouns(prey).obj} with a flawless imitation!`,
          involvedIds: [hunter.id, prey.id],
        });
      } else {
        hunter.thingExposed = true;
        hunter.thingRevealed = true;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: hunter.location,
          text: `THING EXPOSED! ${prey.name} catches ${hunter.name} mid-mutation in ${theme.locationLabels[hunter.location]} — the imitation splits open in horrifying tendrils before fleeing!`,
          involvedIds: [hunter.id, prey.id],
        });
      }
    }
  }

  if (activeThreats.includes('borg_collective') && canLog() && dayNumber >= 2) {
    const borgSpec = CROSS_BIOME_THREAT_CANON_SPECS.borg_collective;
    const borgRate = canonThreats ? borgSpec.canonEncounterRate : borgSpec.balancedEncounterRate;
    const borgThresh = canonThreats ? (borgSpec.canonOutbreakThreshold ?? 12.0) : (borgSpec.balancedOutbreakThreshold ?? 7.5);
    if (rng() < borgRate) {
      const target = pickRng(living, rng);
      if (target.alive && !target.biomeState?.stBorgDroneActive) {
        spendLog();
        const defRoll =
          target.int +
          target.str +
          getCanonGearCombatDelta(state, target) * 0.5 +
          getCrossBiomeCombatBonus(state, target, isNight) +
          rng() * 4;
        if (defRoll >= borgThresh) {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `BORG INCURSION REPELLED! A Borg Collective drone beams into ${theme.locationLabels[target.location]} chanting "Resistance is futile," but ${target.name} shatters its ocular implant and escapes!`,
            involvedIds: [target.id],
          });
        } else {
          if (!target.biomeState) target.biomeState = {};
          target.biomeState.stBorgDroneActive = true;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `BORG ASSIMILATION! Emerald assimilation tubules plunge into ${target.name} in ${theme.locationLabels[target.location]} — ${target.name} is assimilated into the Borg Collective!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'assimilated by the Borg Collective', null);
        }
      }
    }
  }

  if (activeThreats.includes('blackest_night') && canLog() && state.deathLog.length >= 3) {
    const bnSpec = CROSS_BIOME_THREAT_CANON_SPECS.blackest_night;
    const bnRate = canonThreats ? bnSpec.canonEncounterRate : bnSpec.balancedEncounterRate;
    const bnThresh = canonThreats ? (bnSpec.canonOutbreakThreshold ?? 13.0) : (bnSpec.balancedOutbreakThreshold ?? 8.0);
    if (rng() < bnRate) {
      spendLog();
      const fallen = pickRng(state.deathLog, rng);
      const target = pickRng(living, rng);
      if (target.alive) {
        const defRoll =
          target.str +
          target.dex +
          getCanonGearCombatDelta(state, target) * 0.5 +
          getCrossBiomeCombatBonus(state, target, isNight) +
          rng() * 4;
        if (defRoll >= bnThresh) {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `BLACKEST NIGHT RISING! A Black Power Ring resurrects the fallen ${fallen.name} as an undead Black Lantern in ${theme.locationLabels[target.location]}, but ${target.name} blasts the dark ring to cinders!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `BLACKEST NIGHT! Risen as an undead Black Lantern, ${fallen.name} ambushes ${target.name} in ${theme.locationLabels[target.location]} and rips ${getPronouns(target).poss} heart out!`,
            involvedIds: [target.id],
          });
          killTribute(target, `slain by Black Lantern ${fallen.name}`, null);
        }
      }
    }
  }

  if (activeThreats.includes('agent_smith_virus') && canLog()) {
    const smithSpec = CROSS_BIOME_THREAT_CANON_SPECS.agent_smith_virus;
    const smithRate = canonThreats ? smithSpec.canonEncounterRate : smithSpec.balancedEncounterRate;
    const smithThresh = canonThreats ? (smithSpec.canonOutbreakThreshold ?? 11.0) : (smithSpec.balancedOutbreakThreshold ?? 6.5);
    if (rng() < smithRate) {
      spendLog();
      const target = pickRng(living, rng);
      const clones = sys.crossBiomeSmithClones ?? 1;
      const defRoll =
        target.dex +
        target.int +
        getCanonGearCombatDelta(state, target) * 0.5 +
        getCrossBiomeCombatBonus(state, target, isNight) +
        rng() * 4;
      if (defRoll >= smithThresh + clones * 0.4) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: target.location,
          text: `AGENT SMITH INTERCEPT! ${clones} suited Agent Smith clone${clones === 1 ? '' : 's'} corner ${target.name} in ${theme.locationLabels[target.location]}, but ${target.name} fights clear of the viral overwrite!`,
          involvedIds: [target.id],
        });
      } else {
        sys.crossBiomeSmithClones = Math.min(8, clones + 1);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `"ME, ME, ME." An Agent Smith clone plunges a hand into ${target.name}'s chest in ${theme.locationLabels[target.location]}, overwriting ${getPronouns(target).obj} into clone #${sys.crossBiomeSmithClones}!`,
          involvedIds: [target.id],
        });
        killTribute(target, 'overwritten by the Agent Smith Virus', null);
      }
    }
  }

  if (activeThreats.includes('zombie_horde') && canLog()) {
    const zSpec = CROSS_BIOME_THREAT_CANON_SPECS.zombie_horde;
    const zRate = canonThreats ? zSpec.canonEncounterRate : zSpec.balancedEncounterRate;
    const zThresh = canonThreats ? (zSpec.canonOutbreakThreshold ?? 6.2) : (zSpec.balancedOutbreakThreshold ?? 7.5);
    if (rng() < zRate) {
      spendLog();
      const target = pickRng(living, rng);
      const horde = (sys.crossBiomeZombieCount ?? 6) + Math.min(10, Math.floor(state.deathLog.length / 3));
      const defRoll = target.str + target.dex + getCanonGearCombatDelta(state, target) * 0.4 + rng() * 5;
      if (defRoll >= zThresh) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: target.location,
          text: `WALKER HORDE REPULSED! ${target.name} cuts down a pack of ${Math.min(5, horde)} shambling undead in ${theme.locationLabels[target.location]} and slips away unbitten.`,
          involvedIds: [target.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `SWARMED BY THE UNDEAD! A groaning horde of walkers traps ${target.name} in ${theme.locationLabels[target.location]} and drags ${getPronouns(target).obj} under!`,
          involvedIds: [target.id],
        });
        killTribute(target, 'devoured by the Undead Walker Horde', null);
      }
    }
  }

  if (activeThreats.includes('wonka_golden_tickets') && canLog() && (sys.crossBiomeWonkaTickets?.length ?? 0) < 5) {
    const wSpec = CROSS_BIOME_THREAT_CANON_SPECS.wonka_golden_tickets;
    const wRate = canonThreats ? wSpec.canonEncounterRate : wSpec.balancedEncounterRate;
    if (rng() < wRate) {
      const eligible = living.filter((t) => !(sys.crossBiomeWonkaTickets ?? []).includes(t.id));
      if (eligible.length > 0) {
        spendLog();
        const finder = pickRng(eligible, rng);
        if (!sys.crossBiomeWonkaTickets) sys.crossBiomeWonkaTickets = [];
        sys.crossBiomeWonkaTickets.push(finder.id);
        finder.donationFund += 35;
        finder.treatedFood += 3;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: finder.location,
          text: `GOLDEN TICKET #${sys.crossBiomeWonkaTickets.length}/5 FOUND! ${finder.name} unwraps a gleaming Wonka Golden Ticket in ${theme.locationLabels[finder.location]}, winning a lavish sponsor care package (+35 funds, +3 food)!`,
          involvedIds: [finder.id],
        });
      }
    }
  }

  // Threat Outbreak: Eldritch Cult & Star-Spawn Awakening
  if (threatsAwakeThisPhase && activeThreats.includes('eldritch_awakening') && living.length > 1) {
    sys.crossBiomeEldritchAwakening = Math.min(100, (sys.crossBiomeEldritchAwakening ?? 15) + (isNight ? 18 : 11));
    if (
      sys.crossBiomeEldritchAwakening >= 85 &&
      !(sys.crossBiomeBosses ?? []).some((b) => b.id === 'cb_eldritch_star_spawn')
    ) {
      const hp = canonThreats
        ? CROSS_BIOME_THREAT_CANON_SPECS.eldritch_awakening.canonHp
        : CROSS_BIOME_THREAT_CANON_SPECS.eldritch_awakening.balancedHp;
      if (!sys.crossBiomeBosses) sys.crossBiomeBosses = [];
      const loc = pickRng(layout.validLocations, rng);
      sys.crossBiomeBosses.push({
        id: 'cb_eldritch_star_spawn',
        threatId: 'eldritch_awakening',
        name: 'Star-Spawn of Cthulhu',
        title: 'Awakened Cosmic Horror',
        location: loc,
        hp,
        maxHp: hp,
        alive: true,
        kills: 0,
        accentHex: '#14B8A6',
      });
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: loc,
        text: `COSMIC AWAKENING (100%)!! The sky fractures above ${theme.locationLabels[loc]} as a towering, tentacled Star-Spawn of Cthulhu manifests into the arena!`,
      });
    } else if (canLog() && rng() < 0.34) {
      const target = pickRng(living.filter((t) => t.alive), rng);
      if (target) {
        spendLog();
        target.insanityPoints = (target.insanityPoints ?? 0) + 2;
        if (!target.biomeState) target.biomeState = {};
        if ((target.insanityPoints ?? 0) >= 5 && !target.biomeState.eldritchWorshipper) {
          target.biomeState.eldritchWorshipper = true;
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: target.location,
            text: `OLD ONE CULTIST! Whispering abyssal chants in ${theme.locationLabels[target.location]} shatter ${target.name}’s mind—swearing allegiance to the Awakening (${sys.crossBiomeEldritchAwakening}%)!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `ELDRITCH WHISPERS (${sys.crossBiomeEldritchAwakening}%): Impossible non-Euclidean shadows coil through ${theme.locationLabels[target.location]}, eroding ${target.name}’s sanity!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // Threat Outbreak: Halo Flood Parasite Outbreak
  if (threatsAwakeThisPhase && activeThreats.includes('halo_flood_outbreak') && living.length > 1 && canLog()) {
    const fSpec = CROSS_BIOME_THREAT_CANON_SPECS.halo_flood_outbreak;
    const fRate = canonThreats ? fSpec.canonEncounterRate : fSpec.balancedEncounterRate;
    const fThresh = canonThreats
      ? (fSpec.canonOutbreakThreshold ?? 11.0)
      : (fSpec.balancedOutbreakThreshold ?? 7.4);
    if (rng() < fRate) {
      const target = pickRng(living.filter((t) => t.alive), rng);
      if (target) {
        spendLog();
        const score = target.str + target.dex + getCrossBiomeCombatBonus(state, target, isNight) + rng() * 4.5;
        if (score >= fThresh) {
          sys.crossBiomeHaloFloodCount = Math.max(1, (sys.crossBiomeHaloFloodCount ?? 4) - 1);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `FLOOD SWARM REPULSED! ${target.name} blasts apart a skittering cluster of Flood Infection Forms in ${theme.locationLabels[target.location]} before they can latch on!`,
            involvedIds: [target.id],
          });
        } else {
          sys.crossBiomeHaloFloodCount = (sys.crossBiomeHaloFloodCount ?? 4) + 2;
          if (!target.biomeState) target.biomeState = {};
          target.biomeState.crossBiomeFloodInfected = true;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `FLOOD ASSIMILATION! Parasitic Flood Infection Forms swarm ${target.name} in ${theme.locationLabels[target.location]}, mutating ${getPronouns(target).obj} into a grotesque Flood Combat Form!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'assimilated by the Halo Flood Parasite', null);
        }
      }
    }
  }

  // --- C. CROSS-BIOME ENVIRONMENTAL RULES & ALTERNATE WIN CONDITIONS ---
  if (activeEnvRules.includes('fallout_radiation')) {
    for (const t of living) {
      if (!t.alive) continue;
      if (!t.biomeState) t.biomeState = {};
      const radGain = t.assignedGimmickIds?.includes('fallout_vault') ? 6 : 12;
      t.biomeState.falloutRadLevel = Math.min(100, (t.biomeState.falloutRadLevel ?? 0) + radGain);
      if (t.biomeState.falloutRadLevel >= 70 && (t.biomeState.falloutRadAway ?? 0) > 0) {
        t.biomeState.falloutRadAway = (t.biomeState.falloutRadAway ?? 1) - 1;
        t.biomeState.falloutRadLevel = Math.max(0, t.biomeState.falloutRadLevel - 55);
        if (canLog()) {
          spendLog();
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `RADAWAY INJECTION! ${t.name} flushes acute radiation sickness down to ${Math.round(t.biomeState.falloutRadLevel)}% Rads.`,
            involvedIds: [t.id],
          });
        }
      }
    }
  }

  if (activeEnvRules.includes('dune_spice_water') && canLog() && rng() < 0.35) {
    spendLog();
    const t = pickRng(living, rng);
    if (!t.biomeState) t.biomeState = {};
    t.biomeState.crossBiomeSpiceBoostTurns = 2;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: t.location,
      text: `SPICE MELANGE BLOOM! Inhaling drifting cinnamon-blue Spice in ${theme.locationLabels[t.location]}, ${t.name}'s eyes flash electric blue with heightened prescient reflexes (+1.4 combat for 2 phases)!`,
      involvedIds: [t.id],
    });
  }

  if (activeEnvRules.includes('clockwork_mainsprings')) {
    for (const t of living) {
      if (!t.biomeState) t.biomeState = {};
      t.biomeState.clockworkTension = Math.max(0, (t.biomeState.clockworkTension ?? 100) - (isNight ? 28 : 18));
      if (t.biomeState.clockworkTension <= 35 && rng() < 0.6) {
        t.biomeState.clockworkTension = 100;
      }
    }
  }

  if (activeEnvRules.includes('wonderland_potions') && canLog() && rng() < 0.3) {
    spendLog();
    const t = pickRng(living, rng);
    if (!t.biomeState) t.biomeState = {};
    const grew = rng() < 0.55;
    t.biomeState.crossBiomeWonderlandSize = grew ? 1 : -1;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: t.location,
      text: grew
        ? `EAT ME CAKE! ${t.name} nibbles a Wonderland cake in ${theme.locationLabels[t.location]} and towers briefly over the arena (+1.5 melee strength)!`
        : `DRINK ME VIAL! ${t.name} sips a glowing vial in ${theme.locationLabels[t.location]} and shrinks to mouse-size, vanishing effortlessly from pursuers!`,
      involvedIds: [t.id],
    });
  }

  if (activeEnvRules.includes('candyland_shortcuts') && layout.validLocations.length > 1 && canLog() && rng() < 0.28) {
    spendLog();
    const t = pickRng(living, rng);
    const dest = pickRng(layout.validLocations.filter((l) => l !== t.location), rng);
    t.location = dest;
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      locationId: dest,
      text: `RAINBOW TRAIL SHORTCUT! ${t.name} leaps onto a shimmering Candyland shortcut and lands directly in ${theme.locationLabels[dest]}!`,
      involvedIds: [t.id],
    });
  }

  if (activeEnvRules.includes('capitol_pods') && canLog() && rng() < 0.28) {
    spendLog();
    const t = pickRng(living, rng);
    if (t.int + t.dex + rng() * 4 >= 7) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: t.location,
        text: `CAPITOL POD SPOTTED! ${t.name} detects a hairline seam in ${theme.locationLabels[t.location]} and skirts cleanly around a hidden Capitol kill-pod!`,
        involvedIds: [t.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: t.location,
        text: `CAPITOL POD DETONATION! ${t.name} trips a concealed Capitol street-pod in ${theme.locationLabels[t.location]} — a lethal wave of black tar and laser beams erupts!`,
        involvedIds: [t.id],
      });
      killTribute(t, 'killed by a hidden Capitol trap pod', null);
    }
  }

  // Env Rule: Giant's House Footsteps & Appliance Chaos
  if (activeEnvRules.includes('giant_appliance_chaos') && living.length > 0 && rng() < 0.36 && canLog()) {
    spendLog();
    const target = pickRng(living, rng);
    if (!isNight) {
      if (target.dex < 4 && rng() < 0.32) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `GIANT FOOTSTEPS OVERHEAD! A colossal shadow sweeps across ${theme.locationLabels[target.location]} — the shockwave batters ${target.name} before the rumbling steps pass!`,
          involvedIds: [target.id],
        });
        target.hunger = Math.min(10, target.hunger + 0.5);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `APPLIANCE CHAOS — An overhead ceiling-fan gale and sudden burst of kitchen steam roar through ${theme.locationLabels[target.location]}, scattering loose debris as ${target.name} braces behind cover!`,
          involvedIds: [target.id],
        });
      }
    } else {
      target.treatedFood = Math.max(0, target.treatedFood - 1);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: target.location,
        text: `NOCTURNAL PEST RAID — While giant footsteps quiet for the night, a Colossal House Mouse and marching pantry ants raid ${target.name}’s pack in ${theme.locationLabels[target.location]}!`,
        involvedIds: [target.id],
      });
    }
  }

  // Env Rule: Gothic Vampirism & Lycanthropy Curses (from Haunted Castle)
  if (activeEnvRules.includes('gothic_curses') && living.length > 0) {
    for (const t of living) {
      if (t.biomeState?.isWerewolf) {
        t.biomeState.werewolfTransformed = isNight && (state.isBloodMoon || dayNumber % 2 === 0);
      }
    }
    const mortals = living.filter((t) => !t.biomeState?.isVampire && !t.biomeState?.isWerewolf);
    if (mortals.length > 0 && rng() < 0.34 && canLog()) {
      spendLog();
      const victim = pickRng(mortals, rng);
      if (!victim.biomeState) victim.biomeState = {};
      if (rng() < 0.5) {
        victim.biomeState.isVampire = true;
        victim.biomeState.vampireBloodThirst = 0;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: victim.location,
          text: `GOTHIC CURSE: A crimson nocturnal bite transforms ${victim.name} into a Vampire in ${theme.locationLabels[victim.location]} — lethal under moonlight, yet scorched by direct sunlight!`,
          involvedIds: [victim.id],
        });
      } else {
        victim.biomeState.isWerewolf = true;
        victim.biomeState.werewolfTransformed = isNight;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: victim.location,
          text: `LYCANTHROPY CURSE: Mauled by a spectral wolf in ${theme.locationLabels[victim.location]}, ${victim.name} contracts Lycanthropy — destined to erupt into a Werewolf under full and blood moons!`,
          involvedIds: [victim.id],
        });
      }
    }
  }

  // Env Rule: Forbidden Tomes & Eldritch Portals (from Eldritch Harbor)
  if (activeEnvRules.includes('eldritch_portals') && living.length > 0 && rng() < 0.38 && canLog()) {
    spendLog();
    const reader = pickRng(living, rng);
    if (!reader.biomeState) reader.biomeState = {};
    reader.biomeState.forbiddenTomes = (reader.biomeState.forbiddenTomes ?? 0) + 1;
    reader.insanityPoints = (reader.insanityPoints ?? 0) + 1;
    const tomes = reader.biomeState.forbiddenTomes;
    if (
      !reader.biomeState.eldritchWorshipper &&
      (tomes >= 2 || (reader.insanityPoints ?? 0) >= Math.max(2, (reader.insanityThreshold ?? 4) - 1))
    ) {
      reader.biomeState.eldritchWorshipper = true;
      if (!sys.eldritchPortals) sys.eldritchPortals = [];
      if (!sys.eldritchPortals.includes(reader.location)) {
        sys.eldritchPortals.push(reader.location);
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: reader.location,
        text: `ELDRITCH RIFT! Having read ${tomes} Forbidden Tomes, ${reader.name} pledges allegiance to the Old Ones and tears open a sanity-draining portal in ${theme.locationLabels[reader.location]}!`,
        involvedIds: [reader.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: reader.location,
        text: `FORBIDDEN TOME (${tomes}): ${reader.name} deciphers a waterlogged eldritch grimoire in ${theme.locationLabels[reader.location]}, gaining dark occult combat power as cosmic dread creeps in!`,
        involvedIds: [reader.id],
      });
    }
  }

  // Env Rule: Faustian Demon Pacts & Soul Debt (from Infernal Brimstone Hellscape)
  if (activeEnvRules.includes('faustian_pacts') && living.length > 1 && canLog()) {
    // 1. Tick Blood Tithe timers on indebted tributes
    for (const debtor of living) {
      if (!debtor.alive || (debtor.biomeState?.infernalSoulDebt ?? 0) <= 0) continue;
      const due = debtor.biomeState!.infernalPactTitheDue ?? 0;
      if (due > 0) {
        debtor.biomeState!.infernalPactTitheDue = due - 1;
        if (debtor.biomeState!.infernalPactTitheDue === 0) {
          if (debtor.int >= 3 && rng() < 0.45) {
            debtor.biomeState!.infernalSoulDebt = 0;
            logs.push({
              id: makeEntryId(),
              category: 'character',
              locationId: debtor.location,
              text: `CONTRACT LOOPHOLE! ${debtor.name} spots a hidden clause in Mephistopheles’s burning scroll—voiding ${debtor.name}’s Soul Debt while keeping the dark boon!`,
              involvedIds: [debtor.id],
            });
          } else if (debtor.str + debtor.dex + rng() * 5 < 8.5) {
            spendLog();
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: debtor.location,
              text: `FAUSTIAN COLLECTION! ${debtor.name}’s Blood Tithe expires unpaid—flaming Hellhound Debt-Collectors burst from a brimstone rift in ${theme.locationLabels[debtor.location]} and drag ${debtor.name} down!`,
              involvedIds: [debtor.id],
            });
            killTribute(debtor, "dragged down by Mephistopheles's Hellhound Debt-Collectors", null);
          } else {
            debtor.biomeState!.infernalPactTitheDue = 2;
            spendLog();
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: debtor.location,
              text: `FAUSTIAN COLLECTION! Flaming Hellhound Debt-Collectors corner ${debtor.name} over an unpaid Blood Tithe in ${theme.locationLabels[debtor.location]}, but ${debtor.name} fights the pack off—buying 2 more phases to spill blood!`,
              involvedIds: [debtor.id],
            });
          }
        }
      }
    }
    // 2. Tempt a new tribute into a Faustian Pact
    const stillAlivePact = living.filter((t) => t.alive && (t.biomeState?.infernalSoulDebt ?? 0) === 0);
    if (stillAlivePact.length > 0 && rng() < 0.36 && canLog()) {
      spendLog();
      const tempted = pickRng(stillAlivePact, rng);
      if (!tempted.biomeState) tempted.biomeState = {};
      const accepts = tempted.morality === 'good' ? rng() < 0.25 : rng() < 0.72;
      if (accepts) {
        tempted.biomeState.infernalSoulDebt = 1;
        tempted.biomeState.infernalPactBoon = tempted.criticalInjuries.length > 0 ? 'blood_vitality' : 'hellfire_might';
        tempted.biomeState.infernalPactTitheDue = 3;
        tempted.biomeState.infernalDemonTouched = true;
        if (tempted.biomeState.infernalPactBoon === 'blood_vitality') {
          tempted.criticalInjuries = [];
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: tempted.location,
          text: `FAUSTIAN PACT! Mephistopheles steps from crimson smoke in ${theme.locationLabels[tempted.location]} and seals a blood contract with ${tempted.name}—granting ${tempted.biomeState.infernalPactBoon === 'blood_vitality' ? 'instant Blood Vitality healing' : 'blazing Hellfire Might (+1.5 combat)'} in exchange for Soul Debt ×1 (Blood Tithe due in 3 phases)!`,
          involvedIds: [tempted.id],
        });
      } else {
        tempted.biomeState.infernalPureSoul = true;
        logs.push({
          id: makeEntryId(),
          category: 'character',
          locationId: tempted.location,
          text: `PURE SOUL! ${tempted.name} refuses Mephistopheles’s burning contract in ${theme.locationLabels[tempted.location]}, walking away with steadfast resolve (+0.6 combat).`,
          involvedIds: [tempted.id],
        });
      }
    }
  }

  // Env Rule: Hive Pheromones & Swarm Patrols (from Giant Insect Hive)
  if (activeEnvRules.includes('hive_swarm_patrols') && living.length > 1 && canLog()) {
    for (const t of living) {
      if (!t.biomeState) continue;
      if ((t.biomeState.hivePheromoneTurns ?? 0) > 0) {
        t.biomeState.hivePheromoneTurns = Math.max(0, (t.biomeState.hivePheromoneTurns ?? 0) - 1);
        if (t.biomeState.hivePheromoneTurns === 0) t.biomeState.pheromoneDisguise = false;
      }
      if ((t.biomeState.hiveAlarmMarkedTurns ?? 0) > 0) {
        t.biomeState.hiveAlarmMarkedTurns = Math.max(0, (t.biomeState.hiveAlarmMarkedTurns ?? 0) - 1);
      }
    }
    const roll = rng();
    if (roll < 0.34 && canLog()) {
      const unmasked = living.filter((t) => t.alive && (t.biomeState?.hivePheromoneTurns ?? 0) === 0);
      if (unmasked.length > 0) {
        spendLog();
        const harv = pickRng(unmasked, rng);
        if (!harv.biomeState) harv.biomeState = {};
        harv.biomeState.hivePheromoneTurns = 3;
        harv.biomeState.pheromoneDisguise = true;
        harv.biomeState.hiveAlarmMarkedTurns = 0;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: harv.location,
          text: `HIVE PHEROMONE MASK! ${harv.name} harvests a ruptured worker-ant gland in ${theme.locationLabels[harv.location]}, masking scent from roving soldier-insect patrols for 3 phases!`,
          involvedIds: [harv.id],
        });
      }
    } else if (roll < 0.56 && canLog()) {
      const saboteurs = living.filter((t) => t.alive && (t.int >= 3 || t.morality === 'evil'));
      if (saboteurs.length > 0) {
        const sab = pickRng(saboteurs, rng);
        const targets = living.filter(
          (o) => o.alive && o.id !== sab.id && o.location === sab.location && (!sab.teamId || o.teamId !== sab.teamId)
        );
        if (targets.length > 0) {
          spendLog();
          const vic = pickRng(targets, rng);
          if (!vic.biomeState) vic.biomeState = {};
          vic.biomeState.hiveAlarmMarkedTurns = 2;
          vic.biomeState.hivePheromoneTurns = 0;
          vic.biomeState.pheromoneDisguise = false;
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: sab.location,
            text: `ALARM PHEROMONE SABOTAGE! ${sab.name} hurls a volatile hive alarm sac onto ${vic.name} in ${theme.locationLabels[sab.location]}, painting ${vic.name} as a target for incoming soldier-ant swarms!`,
            involvedIds: [sab.id, vic.id],
          });
        }
      }
    } else if (roll < 0.85 && canLog()) {
      const marked = living.filter((t) => t.alive && (t.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0);
      const target = marked.length > 0 ? pickRng(marked, rng) : pickRng(living.filter((t) => t.alive), rng);
      if (target) {
        spendLog();
        const isMasked =
          Boolean((target.biomeState?.hivePheromoneTurns ?? 0) > 0 || target.biomeState?.hiveQueenCrown) &&
          (target.biomeState?.hiveAlarmMarkedTurns ?? 0) === 0;
        if (isMasked) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: target.location,
            text: `SWARM PATROL EVADED! Giant soldier ants sweep through ${theme.locationLabels[target.location]} and march right past ${target.name}—fooled by the Hive Pheromone Mask!`,
            involvedIds: [target.id],
          });
        } else if (target.str + target.dex + rng() * 5 < (marked.length > 0 ? 9.0 : 7.4)) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `SWARM OVERRUN! A furious column of giant soldier ants and hornets corners ${target.name} in ${theme.locationLabels[target.location]} and tears ${target.name} apart!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'overrun by a Giant Insect Swarm Patrol', null);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `SWARM PATROL! Giant soldier ants rush ${target.name} in ${theme.locationLabels[target.location]}, but ${target.name} fights free of the snapping mandibles!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // Env Rule: FNAF Night Power Grid & Security Doors
  if (activeEnvRules.includes('fnaf_power_and_doors') && living.length > 1) {
    if (!isNight) {
      sys.crossBiomeFnafPower = 100;
      sys.crossBiomeFnafDoorsLocked = false;
    } else {
      const drain = 26 + Math.floor(rng() * 20) + (state.dayNumber >= 3 ? 12 : 0);
      sys.crossBiomeFnafPower = Math.max(0, (sys.crossBiomeFnafPower ?? 100) - drain);
      sys.crossBiomeFnafDoorsLocked = sys.crossBiomeFnafPower > 20;
      if (sys.crossBiomeFnafPower <= 0 && canLog()) {
        const vic = pickRng(living.filter((t) => t.alive), rng);
        if (vic) {
          spendLog();
          if (vic.dex + rng() * 5 < 7.2) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: vic.location,
              text: `0% POWER BLACKOUT!! The security blast doors slam open across ${theme.locationLabels[vic.location]} as a glowing jingle echoes in the pitch dark—claiming ${vic.name} before 6:00 AM!`,
              involvedIds: [vic.id],
            });
            killTribute(vic, 'claimed during a 0% Security Grid Power Outage', null);
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: vic.location,
              text: `0% POWER BLACKOUT! Emergency lights die across ${theme.locationLabels[vic.location]}, forcing ${vic.name} to bolt blindly into the shadows until the 6:00 AM chime saves ${getPronouns(vic).obj}!`,
              involvedIds: [vic.id],
            });
          }
          sys.crossBiomeFnafPower = 45;
        }
      }
    }
  }

  // Env Rule: Standalone Prize Corner Music Box (The Puppet)
  if (activeEnvRules.includes('fnaf_music_box') && living.length > 1) {
    const smallScale = living.length <= 12 ? 0.60 : living.length <= 24 ? 0.78 : 1.0;
    const drain = Math.round((isNight ? 32 : 20) * smallScale);
    sys.crossBiomeMusicBoxWind = Math.max(0, (sys.crossBiomeMusicBoxWind ?? 100) - drain);
    if (sys.crossBiomeMusicBoxWind > 0 && sys.crossBiomeMusicBoxWind <= 45 && rng() < 0.52 && canLog()) {
      const winder = [...living.filter((t) => t.alive)].sort((a, b) => b.int - a.int)[0];
      if (winder) {
        spendLog();
        sys.crossBiomeMusicBoxWind = Math.min(100, sys.crossBiomeMusicBoxWind + 42);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: winder.location,
          text: `MUSIC BOX WOUND (${sys.crossBiomeMusicBoxWind}%): ${winder.name} cranks the eerie cross-biome Prize Corner Music Box in ${theme.locationLabels[winder.location]}, keeping The Puppet sealed away!`,
          involvedIds: [winder.id],
        });
      }
    } else if (sys.crossBiomeMusicBoxWind <= 0 && canLog()) {
      const vic = pickRng(living.filter((t) => t.alive), rng);
      if (vic) {
        spendLog();
        const lethalProb = living.length <= 14 ? 0.50 : 0.72;
        if (rng() < lethalProb) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: vic.location,
            text: `MUSIC BOX EMPTY — THE PUPPET AWAKENS!! Pop Goes the Weasel shrieks across ${theme.locationLabels[vic.location]} as the lanky Marionette glides straight past every defense and claims ${vic.name}!`,
            involvedIds: [vic.id],
          });
          killTribute(vic, 'claimed by The Puppet after the Music Box unwound', null);
        } else {
          vic.insanityPoints = (vic.insanityPoints ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: vic.location,
            text: `THE PUPPET STRIKES! The Marionette bursts from its gift box in ${theme.locationLabels[vic.location]}, slashing ${vic.name} before ${vic.name} scrambles away!`,
            involvedIds: [vic.id],
          });
        }
        sys.crossBiomeMusicBoxWind = living.length <= 24 ? 75 : 55;
      }
    }
  }

  // Env Rule: Rising Floodwaters & Sinking Countdown
  if (activeEnvRules.includes('sinking_floodwaters') && living.length > 1 && dayNumber >= 2) {
    sys.crossBiomeFloodStage = Math.min(4, (sys.crossBiomeFloodStage ?? 0) + (rng() < 0.55 ? 1 : 0));
    const floodable = layout.validLocations.filter((l) => l !== 'cornucopia');
    if (floodable.length > 0 && sys.crossBiomeFloodStage >= 2 && canLog() && rng() < 0.45) {
      const floodLoc = pickRng(floodable, rng);
      const caught = living.filter((t) => t.alive && t.location === floodLoc);
      if (caught.length > 0) {
        const vic = pickRng(caught, rng);
        spendLog();
        if (vic.str + vic.dex + rng() * 4 < 7.2) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: floodLoc,
            text: `RISING FLOODWATER SURGE (Stage ${sys.crossBiomeFloodStage}/4)! Raging dark water swallows ${theme.locationLabels[floodLoc]}, dragging ${vic.name} beneath the surge!`,
            involvedIds: [vic.id],
          });
          killTribute(vic, 'drowned in the Rising Floodwaters', null);
        } else {
          vic.location = 'cornucopia';
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: 'cornucopia',
            text: `HIGH-GROUND EVACUATION! Floodwaters surge through ${theme.locationLabels[floodLoc]}, forcing ${vic.name} to swim frantically toward ${theme.locationLabels.cornucopia}!`,
            involvedIds: [vic.id],
          });
        }
      }
    }
  }

  // Env Rule: Backrooms No-Clip Reality Shifts (includes rare Level ! Sprint & M.E.G. Hub warps)
  if (activeEnvRules.includes('backrooms_noclip') && layout.validLocations.length > 1 && living.length > 1 && canLog() && rng() < 0.44) {
    const shifted = pickRng(living.filter((t) => t.alive), rng);
    if (shifted) {
      const others = layout.validLocations.filter((l) => l !== shifted.location);
      const dest = pickRng(others, rng);
      const oldLoc = shifted.location;
      const subRoll = rng();
      spendLog();
      if (subRoll < 0.16) {
        // Mini Level ! ("Run For Your Life!") corridor sprint
        if (shifted.dex + rng() * 3 >= 4.2) {
          shifted.location = dest;
          shifted.treatedWater += 1;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: dest,
            text: `LEVEL ! (“RUN FOR YOUR LIFE!”) NO-CLIP! Flashing red hospital alarms tear ${shifted.name} out of ${theme.locationLabels[oldLoc]}—${getPronouns(shifted).subj} sprint past a howling entity horde and crash through an exit door into ${theme.locationLabels[dest]} with a bottle of Almond Water!`,
            involvedIds: [shifted.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: oldLoc,
            text: `LEVEL ! (“RUN FOR YOUR LIFE!”) NO-CLIP! The floor in ${theme.locationLabels[oldLoc]} drops ${shifted.name} into an endless red-lit hospital corridor—overrun before ${getPronouns(shifted).subj} can reach the Exit door!`,
            involvedIds: [shifted.id],
          });
          killTribute(shifted, 'overrun inside a Backrooms Level ! corridor', null);
        }
      } else if (subRoll < 0.30) {
        // Mini Hub M.E.G. supply warp
        shifted.location = dest;
        shifted.treatedFood += 2;
        shifted.treatedWater += 2;
        shifted.insanityPoints = Math.max(0, (shifted.insanityPoints ?? 0) - 10);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: dest,
          text: `BACKROOMS HUB WARP! ${shifted.name} slips through a glitching seam in ${theme.locationLabels[oldLoc]} into a quiet M.E.G. concrete tunnel—grabbing Almond Water and rations before emerging in ${theme.locationLabels[dest]}!`,
          involvedIds: [shifted.id],
        });
      } else {
        shifted.location = dest;
        shifted.insanityPoints = (shifted.insanityPoints ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: dest,
          text: `NO-CLIP REALITY SHIFT! The floor beneath ${shifted.name} flickers like wet yellow carpet in ${theme.locationLabels[oldLoc]}—dropping ${getPronouns(shifted).obj} straight into ${theme.locationLabels[dest]}!`,
          involvedIds: [shifted.id],
        });
      }
    }
  }

  // Threat Enhancement: Cross-Biome Backrooms Entities occasional Smiler Blackout surge at night
  if (
    isNight &&
    activeThreats.includes('backrooms_entities') &&
    (sys.crossBiomeBosses ?? []).some((b) => b.id === 'cb_backrooms_entity' && b.alive) &&
    living.length > 1 &&
    canLog() &&
    rng() < 0.24
  ) {
    const vic = pickRng(living.filter((t) => t.alive), rng);
    if (vic) {
      spendLog();
      if (vic.int + vic.dex + rng() * 3 < 7.2) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: vic.location,
          text: `LIGHTS-OUT SMILER SURGE!! An unnatural fluorescent blackout swallows ${theme.locationLabels[vic.location]}—rows of luminescent white grins close in on ${vic.name} in the dark!`,
          involvedIds: [vic.id],
        });
        killTribute(vic, 'dragged into the dark by a Backrooms Smiler Swarm', null);
      } else {
        vic.insanityPoints = (vic.insanityPoints ?? 0) + 14;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: vic.location,
          text: `LIGHTS-OUT SMILER SURGE! Every shadow in ${theme.locationLabels[vic.location]} flickers pitch black as glowing white grins swarm out—${vic.name} sparks a bright distraction and bolts clear, shaken!`,
          involvedIds: [vic.id],
        });
      }
    }
  }

  // Threat Enhancement: Cross-Biome Leviathan Macrophage Immune Swarm antibody-marking & alert scaling
  if (
    activeThreats.includes('leviathan_immune_swarm') &&
    (sys.crossBiomeBosses ?? []).some((b) => b.id === 'cb_leviathan_macrophage' && b.alive) &&
    living.length > 1 &&
    canLog()
  ) {
    const sens = state.config.leviathanImmuneSensitivity ?? 'standard';
    const sensMult = sens === 'calm' ? 0.7 : sens === 'hyperactive' ? 1.45 : 1.0;
    const prevD = sys.leviathanPrevDeathsCount ?? 0;
    const dKills = Math.max(0, state.deathLog.length - prevD);
    sys.leviathanPrevDeathsCount = state.deathLog.length;
    sys.leviathanImmuneAlert =
      dKills > 0
        ? Math.min(100, (sys.leviathanImmuneAlert ?? 15) + Math.min(20, Math.round(dKills * 6 * sensMult)))
        : Math.max(10, (sys.leviathanImmuneAlert ?? 15) - (sens === 'hyperactive' ? 3 : 6));

    const alertPct = sys.leviathanImmuneAlert ?? 15;
    if (alertPct >= (sens === 'hyperactive' ? 32 : 42) && rng() < 0.42) {
      const macBoss = (sys.crossBiomeBosses ?? []).find((b) => b.id === 'cb_leviathan_macrophage' && b.alive);
      const here = living.filter((t) => t.alive && (!macBoss || t.location === macBoss.location));
      const target = pickRng(here.length > 0 ? here : living.filter((t) => t.alive), rng);
      if (target) {
        spendLog();
        if (!target.biomeState) target.biomeState = {};
        if (!target.biomeState.immuneMarked) {
          target.biomeState.immuneMarked = true;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `ANTIBODY MARK (${alertPct}% Immune Alert)! Translucent Leviathan Macrophages spray ${target.name} in ${theme.locationLabels[target.location]} with glowing antigens, marking them for an Immune Purge!`,
            involvedIds: [target.id],
          });
        } else if (target.str + target.dex + rng() * 4 < 8.4 + alertPct / 30) {
          sys.leviathanTotalImmuneKills = (sys.leviathanTotalImmuneKills ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `MACROPHAGE IMMUNE PURGE (${alertPct}% Alert)!! Translucent white-cell juggernauts surround antibody-marked ${target.name} in ${theme.locationLabels[target.location]} and dissolve them completely!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'the Leviathan’s Macrophage Immune Swarm', null);
        } else {
          target.biomeState.immuneMarked = false;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `IMMUNE CLASH! Antibody-marked ${target.name} slashes clear of the surging Leviathan Macrophages in ${theme.locationLabels[target.location]} and scrubs off the scent marker!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // Env Rule: Gastric Acid Tides & Peristalsis Shifts
  if (activeEnvRules.includes('leviathan_gastric_peristalsis') && living.length > 1 && canLog()) {
    const acidMode = state.config.leviathanAcidTideMode ?? 'standard';
    const bodyMode = state.config.leviathanBodyCycleMode ?? 'standard';
    const triggerOdds = acidMode === 'rising_surge' || bodyMode === 'turbulent' ? 0.52 : 0.36;
    if (rng() < triggerOdds) {
      const victim = pickRng(living.filter((t) => t.alive), rng);
      if (victim) {
        spendLog();
        if (rng() < 0.48 && layout.validLocations.length > 1 && !state.finalEventOccurred) {
          const others = layout.validLocations.filter((l) => l !== victim.location);
          const dest = pickRng(others, rng);
          const oldLoc = victim.location;
          if (victim.str + rng() * 3.5 >= 5.0) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: oldLoc,
              text: `PERISTALSIS WAVE! Violent muscular tremors roll beneath ${theme.locationLabels[oldLoc]}, but ${victim.name} anchors tight and resists being hurled away!`,
              involvedIds: [victim.id],
            });
          } else {
            victim.location = dest;
            logs.push({
              id: makeEntryId(),
              category: 'movement',
              locationId: dest,
              text: `PERISTALSIS CONTRACTION! A titanic organic surge ripples through ${theme.locationLabels[oldLoc]}, shoving ${victim.name} headlong into ${theme.locationLabels[dest]}!`,
              involvedIds: [victim.id],
            });
          }
        } else {
          // Gastric acid surge corrodes unshielded gear or burns victim
          if (victim.armorId === 'lev_mucus_cloak' || victim.hasBiomeCraftedItem) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: victim.location,
              text: `GASTRIC ACID SURGE: Boiling emerald bile splashes across ${theme.locationLabels[victim.location]}, but ${victim.name}’s Alkaline protection neutralizes every drop!`,
              involvedIds: [victim.id],
            });
          } else if (victim.armorId && victim.armorId !== 'none' && (ARMORS[victim.armorId]?.tier ?? 0) <= 2 && rng() < 0.55) {
            const oldName = ARMORS[victim.armorId]?.name ?? 'armor';
            victim.armorId = 'none';
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: victim.location,
              text: `GASTRIC ACID SURGE! Corrosive digestive spray erupts across ${theme.locationLabels[victim.location]}, eating straight through ${victim.name}’s ${oldName}!`,
              involvedIds: [victim.id],
            });
          } else if (acidMode === 'rising_surge' && victim.dex + rng() * 3.5 < 4.4) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: victim.location,
              text: `RISING GASTRIC ACID SURGE!! A boiling emerald wave floods ${theme.locationLabels[victim.location]}, swallowing ${victim.name} before they can reach high ground!`,
              involvedIds: [victim.id],
            });
            killTribute(victim, 'a Rising Gastric Acid Surge', null);
          } else {
            victim.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: 'gastric acid burn',
              bodyPart: 'left leg',
              daysRemaining: 2,
              causedByName: 'Gastric Acid Surge',
            });
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: victim.location,
              text: `GASTRIC ACID SURGE! Sizzling digestive mist blisters ${victim.name} in ${theme.locationLabels[victim.location]}, leaving searing acid burns!`,
              involvedIds: [victim.id],
            });
          }
        }
      }
    }
  }

  // Threat Enhancement: Cross-Biome Roaming Mythic Elder Dragon (Alpha Wyrm Crest & Siege sweeps)
  if (
    activeThreats.includes('dragon_elder_wyrm') &&
    (sys.crossBiomeBosses ?? []).some((b) => b.id === 'cb_dragon_elder_wyrm' && b.alive) &&
    living.length > 1 &&
    canLog()
  ) {
    const elderBoss = (sys.crossBiomeBosses ?? []).find((b) => b.id === 'cb_dragon_elder_wyrm' && b.alive);
    const elderMode = state.config.dragonElderBossMode ?? 'roaming_alpha';
    const triggerChance = elderMode === 'nest_queen_siege' ? 0.54 : 0.42;
    if (elderBoss && rng() < triggerChance) {
      const here = living.filter((t) => t.alive && t.location === elderBoss.location);
      const target = pickRng(here.length > 0 ? here : living.filter((t) => t.alive), rng);
      if (target) {
        spendLog();
        if (!target.biomeState) target.biomeState = {};
        if (target.str + target.dex + rng() * 5.2 >= 6.8) {
          const dmg = 50 + Math.floor(rng() * 35);
          elderBoss.hp = Math.max(0, elderBoss.hp - dmg);
          if (elderBoss.hp <= 0) {
            elderBoss.alive = false;
            target.biomeState.dragonAlphaCrest = true;
            if (ARMORS['dragon_scale_flight_mail']) target.armorId = 'dragon_scale_flight_mail';
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `ELDER WYRM SLAIN!! ${target.name} strikes a fatal blow against ${elderBoss.name} over ${theme.locationLabels[target.location]}, claiming the Alpha Wyrm Crest (+1.5 Combat) and Dragon-Scale Flight Mail!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `ELDER WYRM SKY-RAID! ${target.name} drives back ${elderBoss.name} over ${theme.locationLabels[target.location]} (${elderBoss.hp}/${elderBoss.maxHp} HP remaining)!`,
              involvedIds: [target.id],
            });
          }
        } else if (target.dex + rng() * 3.5 < 3.4) {
          elderBoss.kills += 1;
          sys.dragonTotalElderKills = (sys.dragonTotalElderKills ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `MYTHIC ELDER WYRM INCINERATION!! ${elderBoss.name} engulfs ${theme.locationLabels[target.location]} in a cataclysmic breath-lance, obliterating ${target.name}!`,
            involvedIds: [target.id],
          });
          killTribute(target, `${elderBoss.name}’s Elder Wyrm breath`, null);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `ELDER WYRM FLYBY! ${elderBoss.name}’s shadow sweeps across ${theme.locationLabels[target.location]}—${target.name} dives behind cover just before the scorch-wave hits!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // Threat Enhancement: Cross-Biome Dragon-Hunter Trapper Airship Fleet (Grounds dragons & drops Trapper gear)
  if (
    activeThreats.includes('dragon_hunter_fleet') &&
    (sys.crossBiomeBosses ?? []).some((b) => b.id === 'cb_dragon_hunter_fleet' && b.alive) &&
    living.length > 1 &&
    canLog() &&
    rng() < 0.44
  ) {
    const fleetBoss = (sys.crossBiomeBosses ?? []).find((b) => b.id === 'cb_dragon_hunter_fleet' && b.alive);
    const here = living.filter((t) => t.alive && (!fleetBoss || t.location === fleetBoss.location));
    const target = pickRng(here.length > 0 ? here : living.filter((t) => t.alive), rng);
    if (fleetBoss && target) {
      spendLog();
      if (!target.biomeState) target.biomeState = {};
      if (target.str + target.int + rng() * 4.8 >= 5.8) {
        const dmg = 45 + Math.floor(rng() * 35);
        fleetBoss.hp = Math.max(0, fleetBoss.hp - dmg);
        if (fleetBoss.hp <= 0) {
          fleetBoss.alive = false;
          target.biomeState.dragonSkyBolas = (target.biomeState.dragonSkyBolas ?? 0) + 1;
          if (WEAPONS['dragon_trapper_harpoon']) target.weaponId = 'dragon_trapper_harpoon';
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `TRAPPER AIRSHIP TORCHED! ${target.name} brings the Dragon-Hunter Skiff crashing down in ${theme.locationLabels[target.location]}, salvaging a Dragon-Trapper Harpoon and Weighted Sky-Bola!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `TRAPPER SKIFF DAMAGED! ${target.name} rips through the Dragon-Hunter Airship’s rigging over ${theme.locationLabels[target.location]} (${fleetBoss.hp}/${fleetBoss.maxHp} HP)!`,
            involvedIds: [target.id],
          });
        }
      } else if (state.config.dragonWingInjuryEnabled !== false && target.dragonName && (target.biomeState.dragonWingGroundedTurns ?? 0) === 0) {
        target.biomeState.dragonWingGroundedTurns = 2;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `DRAGON-HUNTER NET SALVO! Weighted nets from the Trapper Airship snag ${target.name}’s dragon ${target.dragonName} over ${theme.locationLabels[target.location]}, leaving them GROUNDED for 2 phases!`,
          involvedIds: [target.id],
        });
      } else {
        target.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'trapper ballista graze',
          bodyPart: 'right arm',
          daysRemaining: 2,
          causedByName: 'Dragon-Hunter Trapper Airship',
        });
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `TRAPPER BALLISTA VOLLEY! Iron bolts from the Dragon-Hunter Airship clip ${target.name} across ${theme.locationLabels[target.location]}!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // Env Rule: Volcanic Sky-Thermals & Cliff-Shear
  if (activeEnvRules.includes('dragon_sky_thermals') && living.length > 1 && canLog() && rng() < 0.36) {
    const target = pickRng(living.filter((t) => t.alive), rng);
    if (target) {
      spendLog();
      if (!target.biomeState) target.biomeState = {};
      const roll = rng();
      if (roll < 0.42) {
        target.biomeState.dragonFlightSaddle = true;
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: target.location,
          text: `CALDERA SUPER-THERMAL! Roaring updrafts sweep through ${theme.locationLabels[target.location]}—${target.name} rides the warm thermal ridge to seize high-ground leverage (+0.9 Flight/Thermal edge)!`,
          involvedIds: [target.id],
        });
      } else if (roll < 0.74) {
        if (state.config.dragonWingInjuryEnabled !== false && target.dragonName) {
          target.biomeState.dragonWingGroundedTurns = 2;
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            locationId: target.location,
            text: `CLIFF-SHEAR DOWNDRAFT! Violent crosswinds slam ${theme.locationLabels[target.location]}, twisting ${target.dragonName}’s wing and leaving ${target.name} GROUNDED for 2 phases!`,
            involvedIds: [target.id],
          });
        } else {
          target.insanityPoints = Math.min(target.insanityThreshold, target.insanityPoints + 1);
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            locationId: target.location,
            text: `CLIFF-SHEAR GALE! Screaming volcanic crosswinds hammer ${target.name} in ${theme.locationLabels[target.location]}, staggering their footing and rattling their nerves!`,
            involvedIds: [target.id],
          });
        }
      } else {
        target.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'fjord gale frostbite',
          bodyPart: 'left arm',
          daysRemaining: 2,
          causedByName: 'Freezing Fjord Gale',
        });
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: target.location,
          text: `FREEZING FJORD GALE! Sleet-laced arctic winds rake across ${theme.locationLabels[target.location]}, stinging ${target.name} with numbing frostbite!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // Threat: The Green Knight & Mordred's Black Knight (cross-biome Beheading Game & Black Knight Ambush)
  if (activeThreats.includes('camelot_knights_boss') && living.length > 1 && canLog() && rng() < 0.38) {
    const gkBoss = (sys.crossBiomeBosses ?? []).find((b) => b.id === 'cb_camelot_green_knight' && b.alive);
    const bkBoss = (sys.crossBiomeBosses ?? []).find((b) => b.id === 'cb_camelot_black_knight' && b.alive);
    const target = pickRng(living.filter((t) => t.alive), rng);
    if (target && (gkBoss || bkBoss)) {
      spendLog();
      if (!target.biomeState) target.biomeState = {};
      if (gkBoss && (!bkBoss || rng() < 0.52) && !target.biomeState.camelotHasGreenGirdle) {
        const existingGirdles = Object.values(state.tributes).filter(
          (x) => x.biomeState?.camelotHasGreenGirdle
        ).length;
        if (rng() < 0.48 + target.str * 0.06 && existingGirdles < 2) {
          target.biomeState.camelotHasGreenGirdle = true;
          target.biomeState.camelotGreenGirdleUsed = false;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: target.location,
            text: `THE GREEN KNIGHT’S BEHEADING GAME! Stepping through ${theme.locationLabels[target.location]}, The Green Knight tests ${target.name}’s courage—${target.name} kneels unflinching and receives the enchanted Green Girdle (1 lethal-blow ward)!`,
            involvedIds: [target.id],
          });
        } else {
          target.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            woundType: 'Green Knight axe nick',
            bodyPart: 'left arm',
            daysRemaining: 2,
            causedByName: 'The Green Knight',
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `THE GREEN KNIGHT’S TRIAL! ${target.name} flinches beneath The Green Knight’s descending emerald axe in ${theme.locationLabels[target.location]}, taking a sharp warning gash!`,
            involvedIds: [target.id],
          });
        }
      } else if (bkBoss) {
        const dmg = 30 + target.str * 8 + (target.weaponId ? (WEAPONS[target.weaponId]?.tier ?? 2) * 5 : 0);
        if (target.str + target.dex + rng() * 5 >= 10) {
          bkBoss.hp = Math.max(0, bkBoss.hp - dmg);
          if (bkBoss.hp <= 0) {
            bkBoss.alive = false;
            target.weaponId = 'mordred_cursed_flail';
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `MORDRED’S BLACK KNIGHT SLAIN! ${target.name} shatters the Black Knight’s helm in ${theme.locationLabels[target.location]} and claims Mordred’s Cursed Iron Flail!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `BLACK KNIGHT CLASH! ${target.name} parries Mordred’s Black Knight across ${theme.locationLabels[target.location]}, staggering the armored fiend (${bkBoss.hp}/${bkBoss.maxHp} HP)!`,
              involvedIds: [target.id],
            });
          }
        } else {
          target.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            woundType: 'Black Knight greatsword cleave',
            bodyPart: 'stomach',
            daysRemaining: 2,
            causedByName: "Mordred's Black Knight",
          });
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `MORDRED’S BLACK KNIGHT STRIKES! Emerging from the shadows of ${theme.locationLabels[target.location]}, the Black Knight hacks deeply into ${target.name} before vanishing!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // Env Rule: Excalibur & Holy Grail Relic Quest (Cross-Biome)
  if (activeEnvRules.includes('camelot_relic_quest') && living.length > 1 && canLog() && rng() < 0.36) {
    const grailMode = state.config.camelotGrailMode ?? 'relic_boon';
    const exHolder = sys.camelotExcaliburHolderId ? state.tributes[sys.camelotExcaliburHolderId] : null;
    if ((!exHolder || !exHolder.alive) && state.config.camelotExcaliburEnabled !== false && rng() < 0.52) {
      const worthy = living.filter((t) => t.alive && t.biomeState?.camelotRank !== 'oathbreaker');
      const champion = pickRng(worthy.length > 0 ? worthy : living.filter((t) => t.alive), rng);
      if (champion) {
        spendLog();
        if (!champion.biomeState) champion.biomeState = {};
        champion.biomeState.camelotHasExcalibur = true;
        champion.weaponId = 'excalibur_blade';
        sys.camelotExcaliburState = 'wielded';
        sys.camelotExcaliburHolderId = champion.id;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: champion.location,
          text: `THE SWORD IN THE STONE DRAWN! Amid ${theme.locationLabels[champion.location]}, ${champion.name} pulls the one-of-a-kind Excalibur, Blade of Avalon free from an ancient stone anvil!`,
          involvedIds: [champion.id],
        });
      }
    } else if (grailMode !== 'off' && !sys.camelotGrailFoundById) {
      const seekers = living.filter((t) => t.alive && t.biomeState?.camelotRank !== 'oathbreaker');
      const seeker = pickRng(seekers, rng);
      if (seeker) {
        spendLog();
        if (!seeker.biomeState) seeker.biomeState = {};
        const clues = (seeker.biomeState.camelotGrailClues ?? 0) + 1;
        seeker.biomeState.camelotGrailClues = clues;
        const canAscendNow = grailMode !== 'ascension_win' || state.dayNumber >= 4;
        if (clues >= 3 && canAscendNow) {
          seeker.biomeState.camelotHasGrail = true;
          seeker.biomeState.camelotGrailSaveUsed = false;
          sys.camelotGrailFoundById = seeker.id;
          seeker.criticalInjuries = [];
          seeker.insanityPoints = 0;
          if (grailMode === 'ascension_win') {
            seeker.biomeState.camelotGrailAscended = true;
            sys.camelotGrailAscendedIds = [seeker.id];
            state.gameOver = true;
            state.victorIds = [seeker.id];
            state.victoryMessage = `HOLY GRAIL ASCENSION VICTORY! ${seeker.name} uncovered the Sacred Chalice in ${theme.locationLabels[seeker.location]} and ascended in golden Avalon light!`;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: seeker.location,
              text: `THE HOLY GRAIL IS CLAIMED! Golden Avalon light pours across ${theme.locationLabels[seeker.location]} as ${seeker.name} drinks from the Sacred Chalice—achieving an immediate GRAIL ASCENSION VICTORY!`,
              involvedIds: [seeker.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: seeker.location,
              text: `THE HOLY GRAIL FOUND! ${seeker.name} uncovers the Sacred Chalice inside ${theme.locationLabels[seeker.location]}—healing all wounds and gaining +0.65 Grail Vitality & a miraculous death-save!`,
              involvedIds: [seeker.id],
            });
          }
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: seeker.location,
            text: `HOLY GRAIL CLUE (${Math.min(clues, 3)}/3)! Prophetic ravens guide ${seeker.name} to a glowing Arthurian inscription hidden in ${theme.locationLabels[seeker.location]}!`,
            involvedIds: [seeker.id],
          });
        }
      }
    }
  }

  // Threat: Awakened Pharaoh Mummy-Lord & Ammit the Devourer (Cross-Biome Egyptian Bosses)
  if (activeThreats.includes('egypt_mummy_ammit_boss') && living.length > 1 && canLog() && rng() < 0.38) {
    const mummyBoss = (sys.crossBiomeBosses ?? []).find((b) => b.id === 'cb_egypt_mummy_lord' && b.alive);
    const ammitBoss = (sys.crossBiomeBosses ?? []).find((b) => b.id === 'cb_egypt_ammit' && b.alive);
    if (mummyBoss || ammitBoss) {
      const ruthlessTargets = living.filter(
        (t) => t.alive && (t.kills >= 1 || t.morality === 'evil' || t.biomeState?.egyptMaatJudgment === 'heavy_hearted')
      );
      const useAmmit = Boolean(ammitBoss && (!mummyBoss || (ruthlessTargets.length > 0 && rng() < 0.48)));
      const target = useAmmit
        ? pickRng(ruthlessTargets.length > 0 ? ruthlessTargets : living.filter((t) => t.alive), rng)
        : pickRng(living.filter((t) => t.alive), rng);
      if (target) {
        spendLog();
        if (!target.biomeState) target.biomeState = {};
        if (useAmmit && ammitBoss) {
          const dmg = 28 + target.str * 7 + target.dex * 3;
          if (target.str + target.dex + rng() * 5 >= 10) {
            ammitBoss.hp = Math.max(0, ammitBoss.hp - dmg);
            if (ammitBoss.hp <= 0) {
              ammitBoss.alive = false;
              target.biomeState.egyptMaatJudgment = 'blessed';
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: target.location,
                text: `AMMIT THE DEVOURER BANISHED! ${target.name} drives the crocodile-jawed judge back into the Duat amid ${theme.locationLabels[target.location]}, claiming Ma’at’s Favor!`,
                involvedIds: [target.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: target.location,
                text: `AMMIT STALKS ${theme.locationLabels[target.location].toUpperCase()}! ${target.name} beats back the roaring Devourer of Heavy Hearts (${ammitBoss.hp}/${ammitBoss.maxHp} HP)!`,
                involvedIds: [target.id],
              });
            }
          } else {
            target.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: 'Ammit crocodile maul',
              bodyPart: 'left leg',
              daysRemaining: 2,
              causedByName: 'Ammit the Devourer',
            });
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `AMMIT’S JUDGMENT! Ammit the Devourer lunges out of ${theme.locationLabels[target.location]}, savaging ${target.name} before vanishing into golden haze!`,
              involvedIds: [target.id],
            });
          }
        } else if (mummyBoss) {
          const dmg = 28 + target.str * 8 + (target.weaponId ? (WEAPONS[target.weaponId]?.tier ?? 2) * 5 : 0);
          if (target.str + target.dex + rng() * 5 >= 10.2) {
            mummyBoss.hp = Math.max(0, mummyBoss.hp - dmg);
            if (mummyBoss.hp <= 0) {
              mummyBoss.alive = false;
              // Keep Solar Crook & Flail strictly one-of-a-kind
              for (const oid of state.tributeOrder) {
                const o = state.tributes[oid];
                if (o && o.id !== target.id) {
                  if (o.biomeState?.egyptHasSolarRegalia) o.biomeState.egyptHasSolarRegalia = false;
                  if (o.weaponId === 'solar_crook_flail') o.weaponId = 'fists';
                }
              }
              target.weaponId = 'solar_crook_flail';
              target.biomeState.egyptHasSolarRegalia = true;
              target.biomeState.egyptCurseLevel = 0;
              sys.egyptSolarRegaliaHolderId = target.id;
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: target.location,
                text: `AWAKENED MUMMY-LORD SHATTERED! ${target.name} breaks the undying Pharaoh in ${theme.locationLabels[target.location]} and claims the one-of-a-kind Solar Crook & Flail of Ra!`,
                involvedIds: [target.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: target.location,
                text: `PHARAOH MUMMY-LORD CLASH! ${target.name} hacks through cursed linen bandages in ${theme.locationLabels[target.location]}, staggering the Awakened Mummy-Lord (${mummyBoss.hp}/${mummyBoss.maxHp} HP)!`,
                involvedIds: [target.id],
              });
            }
          } else {
            target.biomeState.egyptCurseLevel = Math.min(3, (target.biomeState.egyptCurseLevel ?? 0) + 1);
            target.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: 'Pharaoh bronze-flail blow',
              bodyPart: 'stomach',
              daysRemaining: 2,
              causedByName: 'Awakened Pharaoh Mummy-Lord',
            });
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `MUMMY-LORD’S WRATH! The Awakened Pharaoh Mummy-Lord batters ${target.name} in ${theme.locationLabels[target.location]}, afflicting them with the Pharaoh’s Curse (Lv ${target.biomeState.egyptCurseLevel})!`,
              involvedIds: [target.id],
            });
          }
        }
      }
    }
  }

  // Env Rule: Pharaoh's Curse, Tomb Raids & Desert Plagues (Cross-Biome)
  if (activeEnvRules.includes('egypt_plagues_tombs') && living.length > 1 && canLog() && rng() < 0.36) {
    const regaliaMode = state.config.egyptPharaohRegaliaMode ?? 'relic_boon';
    const tombCurseOn = state.config.egyptTombCurseEnabled !== false;
    const raider = pickRng(living.filter((t) => t.alive), rng);
    if (raider) {
      spendLog();
      if (!raider.biomeState) raider.biomeState = {};
      if (raider.location === 'lake' && (raider.biomeState.egyptCurseLevel ?? 0) > 0) {
        raider.biomeState.egyptCurseLevel = 0;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: raider.location,
          text: `SACRED PURIFICATION! Washing in ${theme.locationLabels[raider.location]}, ${raider.name} cleanses the Pharaoh’s Curse completely!`,
          involvedIds: [raider.id],
        });
      } else if (regaliaMode !== 'off' && rng() < 0.56) {
        const regalia = (raider.biomeState.egyptRegaliaCount ?? 0) + 1;
        raider.biomeState.egyptRegaliaCount = regalia;
        if (tombCurseOn && raider.biomeState.egyptPatronGod !== 'isis' && raider.biomeState.egyptPatronGod !== 'anubis' && rng() < 0.45) {
          raider.biomeState.egyptCurseLevel = Math.min(3, (raider.biomeState.egyptCurseLevel ?? 0) + 1);
        }
        const canAscendNow =
          regaliaMode === 'ascension_win' &&
          state.dayNumber >= 5 &&
          (raider.biomeState.egyptCurseLevel ?? 0) === 0;
        if (regalia >= 3 && canAscendNow) {
          raider.biomeState.egyptPharaohAscended = true;
          raider.biomeState.egyptHasSolarRegalia = true;
          sys.egyptPharaohAscendedIds = [raider.id];
          state.gameOver = true;
          state.victorIds = [raider.id];
          state.victoryMessage = `LIVING PHARAOH ASCENSION VICTORY! ${raider.name} united the 3 Royal Regalia in ${theme.locationLabels[raider.location]} and ascended in golden solar majesty!`;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: raider.location,
            text: `LIVING PHARAOH ASCENSION! Uniting all 3 Royal Regalia in ${theme.locationLabels[raider.location]}, ${raider.name} ascends as Living Pharaoh—claiming an immediate victory!`,
            involvedIds: [raider.id],
          });
        } else if (
          regalia >= 3 &&
          (!sys.egyptSolarRegaliaHolderId || !state.tributes[sys.egyptSolarRegaliaHolderId]?.alive)
        ) {
          for (const oid of state.tributeOrder) {
            const o = state.tributes[oid];
            if (o && o.id !== raider.id) {
              if (o.biomeState?.egyptHasSolarRegalia) o.biomeState.egyptHasSolarRegalia = false;
              if (o.weaponId === 'solar_crook_flail') o.weaponId = 'fists';
            }
          }
          raider.weaponId = 'solar_crook_flail';
          raider.biomeState.egyptHasSolarRegalia = true;
          raider.biomeState.egyptCurseLevel = 0;
          sys.egyptSolarRegaliaHolderId = raider.id;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: raider.location,
            text: `ROYAL REGALIA UNITED (3/3)! ${raider.name} unlocks a gilded pharaoh’s vault in ${theme.locationLabels[raider.location]} and claims the one-of-a-kind Solar Crook & Flail of Ra!`,
            involvedIds: [raider.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: raider.location,
            text: `GILDED TOMB RAID (${Math.min(regalia, 3)}/3 Regalia)! ${raider.name} unseals a buried Egyptian sarcophagus in ${theme.locationLabels[raider.location]}${(raider.biomeState.egyptCurseLevel ?? 0) > 0 ? ` — waking the Pharaoh’s Curse (Lv ${raider.biomeState.egyptCurseLevel})!` : '!'}`,
            involvedIds: [raider.id],
          });
        }
      } else {
        // Season of Plagues locust swarm / crimson silt
        const foodLost = Math.min(raider.treatedFood, 1);
        if (foodLost > 0) raider.treatedFood = Math.max(0, raider.treatedFood - foodLost);
        else raider.insanityPoints = (raider.insanityPoints ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: raider.location,
          text: `PLAGUE OF LOCUSTS! A roaring cloud of Egyptian desert locusts sweeps across ${theme.locationLabels[raider.location]}, ${foodLost > 0 ? `stripping rations from ${raider.name}` : `rattling ${raider.name}’s nerves`}!`,
          involvedIds: [raider.id],
        });
      }
    }
  }

  // Env Rule: Star Trek Holodeck Safety-Off Glitches
  if (activeEnvRules.includes('holodeck_glitches') && living.length > 1 && canLog() && rng() < 0.38) {
    const target = pickRng(living.filter((t) => t.alive), rng);
    if (target) {
      spendLog();
      const roll = rng();
      if (roll < 0.42) {
        if (target.dex + target.int + rng() * 4 < 7.6) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: target.location,
            text: `HOLODECK SAFETY OFF!! A glitching holo-emitter in ${theme.locationLabels[target.location]} materializes a lethal holographic Tommy-gun ambush—mowing down ${target.name}!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'slain by a Safety-Off Holodeck Glitch', null);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: target.location,
            text: `HOLODECK GLITCH! Flickering holographic swordsmen materialize in ${theme.locationLabels[target.location]}, but ${target.name} spots the emitter seam and dives clear!`,
            involvedIds: [target.id],
          });
        }
      } else {
        target.treatedFood += 2;
        target.treatedWater += 2;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: target.location,
          text: `HOLODECK REPLICATOR SURGE! A shimmering Starfleet galley flickers into existence in ${theme.locationLabels[target.location]}, letting ${target.name} grab replicated rations (+2 food, +2 water) before it vanishes!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // Env Rule: Cordyceps Spore Haze & Reanimation
  if (activeEnvRules.includes('cordyceps_spores') && living.length > 1 && canLog() && rng() < 0.38) {
    const target = pickRng(living.filter((t) => t.alive), rng);
    if (target) {
      spendLog();
      if (!target.biomeState) target.biomeState = {};
      if (target.biomeState.crossBiomeCordycepsInfected) {
        if (target.str + rng() * 4 < 6.4) {
          sys.crossBiomeCordycepsHuskCount = (sys.crossBiomeCordycepsHuskCount ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: target.location,
            text: `CORDYCEPS BLOOM! Fungal tendrils erupt across ${target.name} in ${theme.locationLabels[target.location]}, turning ${getPronouns(target).obj} into a shambling Cordyceps Spore-Husk!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'consumed by Cordyceps Spore-Husk infection', null);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: target.location,
            text: `SPORE FEVER! ${target.name} coughs up glowing violet spores in ${theme.locationLabels[target.location]} while fighting off the Cordyceps haze.`,
            involvedIds: [target.id],
          });
        }
      } else if (target.int + rng() * 4 < 6.2) {
        target.biomeState.crossBiomeCordycepsInfected = true;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `CORDYCEPS SPORE CLOUD! ${target.name} inhales drifting golden mycelium spores in ${theme.locationLabels[target.location]} and catches Spore Fever!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // Env Rule: 50th Games Poison Paradise
  if (activeEnvRules.includes('poison_paradise') && living.length > 1 && canLog() && rng() < 0.36) {
    const target = pickRng(living.filter((t) => t.alive), rng);
    if (target) {
      spendLog();
      if (target.int >= 3 && rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `POISON PARADISE SPOTTED: ${target.name} recognizes shimmering neurotoxin sap on vibrant fruit in ${theme.locationLabels[target.location]} and avoids eating it.`,
          involvedIds: [target.id],
        });
      } else if (rng() < 0.42) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `POISON PARADISE! Drawn to fragrant crystalline blossoms in ${theme.locationLabels[target.location]}, ${target.name} collapses from lethal sweet-scented pollen!`,
          involvedIds: [target.id],
        });
        killTribute(target, 'poisoned by the 50th Games Poison Paradise flora', null);
      } else {
        target.thirst = Math.max(10, target.thirst - 20);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `TOXIC NECTAR! ${target.name} sips deceptively clear stream water in ${theme.locationLabels[target.location]} and retches violently (-20 hydration)!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // Alternate Win: Escape Gate (3 components -> escape to safety)
  if (activeEnvRules.includes('escape_gate') && !state.finalEventOccurred && dayNumber >= 2) {
    const smartCandidates = living.filter(
      (t) => t.alive && t.int >= 2 && !(sys.crossBiomeEscapedIds ?? []).includes(t.id)
    );
    if (smartCandidates.length > 0 && rng() < 0.32) {
      const escaper = pickRng(smartCandidates, rng);
      if (!escaper.biomeState) escaper.biomeState = {};
      escaper.biomeState.crossBiomeEscapeParts = (escaper.biomeState.crossBiomeEscapeParts ?? 0) + 1;
      const parts = escaper.biomeState.crossBiomeEscapeParts;
      if (parts >= 3) {
        if (!sys.crossBiomeEscapedIds) sys.crossBiomeEscapedIds = [];
        sys.crossBiomeEscapedIds.push(escaper.id);
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: escaper.location,
          text: `ARENA ESCAPE BREACHED! Assembling all 3 hidden bypass components (3/3), ${escaper.name} pries open the secret perimeter exit gate and escapes the arena alive!`,
          involvedIds: [escaper.id],
        });
        // End game in escape victory for this tribute (and their team if any)
        const winners = [escaper.id];
        state.gameOver = true;
        state.victorIds = winners;
        return;
      } else if (canLog()) {
        spendLog();
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: escaper.location,
          text: `ESCAPE COMPONENT FOUND (${parts}/3)! ${escaper.name} salvages a hidden perimeter override key in ${theme.locationLabels[escaper.location]}.`,
          involvedIds: [escaper.id],
        });
      }
    }
  }

  // Alternate Win: Rebel Breakout (5 stages -> shatter arena dome)
  if (activeEnvRules.includes('rebel_breakout') && !state.finalEventOccurred && dayNumber >= 2) {
    const stage = sys.crossBiomeBreakoutStage ?? 0;
    const rebels = living.filter((t) => t.alive && t.int >= 2);
    if (rebels.length >= 2 && rng() < 0.28) {
      const nextStage = stage + 1;
      sys.crossBiomeBreakoutStage = nextStage;
      const lead = pickRng(rebels, rng);
      if (nextStage >= 5) {
        sys.crossBiomeBreakoutSucceeded = true;
        const rescuedIds = living.slice(0, Math.min(4, living.length)).map((t) => t.id);
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: lead.location,
          text: `REBEL ARENA BREAKOUT SUCCEEDS (STAGE 5/5)! ${lead.name} fires a conductive wire straight into the arena forcefield dome, shattering the sky as rebel hovercrafts extract ${living
            .filter((t) => rescuedIds.includes(t.id))
            .map((t) => t.name)
            .join(', ')} to freedom!`,
          involvedIds: rescuedIds,
        });
        state.gameOver = true;
        state.victorIds = rescuedIds;
        return;
      } else if (canLog()) {
        spendLog();
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: lead.location,
          text: `REBEL BREAKOUT PLOT (Stage ${nextStage}/5)! ${lead.name} maps a hidden forcefield seam in ${theme.locationLabels[lead.location]}, bringing the arena breakout one step closer!`,
          involvedIds: [lead.id],
        });
      }
    }
  }
}

// ============================================================================
// LIVE MAP OVERLAY MERGING FOR CROSS-BIOME BOSSES & THREATS
// ============================================================================

export function appendCrossBiomeMapEntities(
  state: EngineState,
  overlay: BiomeMapOverlayState | undefined
): BiomeMapOverlayState | undefined {
  const bosses = (state.biomeSystemState?.crossBiomeBosses ?? []).filter((b) => b.alive);
  const activeThreats = getActiveCrossBiomeThreats(state);
  const activeEnvRules = getActiveCrossBiomeEnvRules(state);
  if (bosses.length === 0 && activeThreats.length === 0 && activeEnvRules.length === 0) {
    return overlay;
  }

  const base: BiomeMapOverlayState = overlay
    ? {
        ...overlay,
        entities: [...overlay.entities],
        sectorOverlays: { ...overlay.sectorOverlays },
      }
    : {
        bannerTitle: 'Cross-Biome Modifiers Active',
        sectorOverlays: {},
        entities: [],
      };

  const theme = getArenaTheme(state.config.arenaThemeId);
  const canonThreats = (state.config.crossBiomeThreatScaling ?? 'balanced') === 'canon';
  for (const boss of bosses) {
    const spec = CROSS_BIOME_THREAT_CANON_SPECS[boss.threatId];
    const bossCard: BossEntitySnapshot = {
      id: boss.id,
      name: boss.name,
      title: `${boss.title} · Cross-Biome Threat`,
      biomeId: state.config.arenaThemeId ?? 'classic',
      accentHex: boss.accentHex,
      iconKind: boss.threatId === 'godzilla_kaiju' ? 'kaiju' : 'villain',
      status: boss.alive ? 'active' : 'defeated',
      hp: boss.hp,
      maxHp: boss.maxHp,
      kills: boss.kills,
      locationLabel: theme.locationLabels[boss.location],
      threatLevel: canonThreats ? `${spec.canonTierLabel} (Canon Scaling)` : 'Cross-Biome Roaming Boss (Balanced)',
      traits: [
        'Cross-Biome Invader',
        'Clashes With Rival Bosses',
        'Slayable (Outside Native Biome)',
        ...(canonThreats ? [`Canon Encounter Rate ${Math.round(spec.canonEncounterRate * 100)}%`] : []),
      ],
      loreNote: canonThreats
        ? `Injected via Cross-Biome Game Variables with Canon Strength & Rarity active (${spec.canonTierLabel}).`
        : `Injected into this arena via Cross-Biome Game Variables (Balanced Arena Scaling).`,
    };
    const ent: BiomeMapEntity = {
      id: boss.id,
      name: boss.name,
      location: boss.location,
      colorHex: boss.accentHex,
      icon: boss.threatId === 'godzilla_kaiju' ? 'giant' : 'beast',
      detail: `${boss.hp}/${boss.maxHp} HP`,
      bossCard,
    };
    base.entities.push(ent);
  }

  return base;
}
