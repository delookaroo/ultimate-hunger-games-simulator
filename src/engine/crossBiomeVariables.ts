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
import { createOwnedMonster, syncLeadPartnerFields } from './monsterTamerSystem';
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
    weaponIds: ['halo_magnum', 'halo_assault_rifle', 'halo_battle_rifle', 'halo_needler', 'halo_energy_sword', 'halo_gravity_hammer'],
  },
  {
    id: 'scifi_alien',
    label: 'Colonial Marines & Yautja',
    accentHex: '#10B981',
    weaponIds: ['aliens_pulse_rifle', 'aliens_smartgun', 'aliens_flamethrower', 'pred_wristblades', 'pred_combistick', 'pred_plasmacaster'],
  },
  {
    id: 'fantasy_mythic',
    label: 'Middle-earth, Hyrule & Labyrinth',
    accentHex: '#D4AF37',
    weaponIds: ['lotr_elven_blade', 'lotr_dwarven_axe', 'zelda_master_sword', 'zelda_light_bow', 'lab_minotaur_labrys', 'lab_daedalus_bow'],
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
    weaponIds: ['st_type2_phaser', 'st_phaser_rifle', 'st_batleth', 'st_mekleth', 'st_tr116_rifle'],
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
};

const NATIVE_THREATS_BY_BIOME: Partial<Record<ArenaThemeId, CrossBiomeThreatId[]>> = {
  arctic_station: ['the_thing'],
  star_trek_enterprise: ['borg_collective'],
  green_lantern_oa: ['blackest_night'],
  matrix_construct: ['agent_smith_virus'],
  hadleys_hope: ['xenomorph_hive'],
  orbital_station: ['xenomorph_hive'],
  avp_pyramid: ['xenomorph_hive', 'predator_hunter'],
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

// ============================================================================
// WEAPON POOL MIXING
// ============================================================================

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
  idx: number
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
      const corp = LANTERN_CORPS_LIST[(idx + Math.floor(rng() * LANTERN_CORPS_LIST.length)) % LANTERN_CORPS_LIST.length];
      t.lanternColor = corp.color;
      t.ringCharge = 100;
      if (!t.powerName) {
        t.powerName = corp.name;
        t.powerCategory = `${corp.color} Lantern Corps`;
        t.powerDescription = corp.desc;
        t.powerLevel = corp.level;
      }
      return {
        label: `${corp.color} Lantern Ring`,
        summary: `${corp.name} (100% Charge) · ${corp.desc}`,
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
        sys.crossBiomeBosses.push({
          id: 'cb_godzilla',
          threatId,
          name: 'Godzilla (Cross-Biome Kaiju)',
          title: 'King of the Monsters',
          location: pickBossLoc(),
          hp: 260,
          maxHp: 260,
          alive: true,
          kills: 0,
          accentHex: '#38BDF8',
        });
        break;
      }
      case 'predator_hunter': {
        sys.crossBiomeBosses.push({
          id: 'cb_predator',
          threatId,
          name: 'Jungle Hunter Yautja',
          title: 'Cloaked Apex Trophy-Hunter',
          location: pickBossLoc(),
          hp: 150,
          maxHp: 150,
          alive: true,
          kills: 0,
          accentHex: '#F97316',
        });
        break;
      }
      case 'mouse_king': {
        sys.crossBiomeBosses.push({
          id: 'cb_mouse_king',
          threatId,
          name: 'The Seven-Headed Mouse King',
          title: 'Crowned Rodent Tyrant',
          location: pickBossLoc(),
          hp: 140,
          maxHp: 140,
          alive: true,
          kills: 0,
          accentHex: '#D946EF',
        });
        break;
      }
      case 'minotaur_hunter': {
        sys.crossBiomeBosses.push({
          id: 'cb_minotaur',
          threatId,
          name: 'The Minotaur of Knossos',
          title: 'Labyrinth Bull-Colossus',
          location: pickBossLoc(),
          hp: 165,
          maxHp: 165,
          alive: true,
          kills: 0,
          accentHex: '#DC2626',
        });
        break;
      }
      case 'wonderland_bosses': {
        sys.crossBiomeBosses.push({
          id: 'cb_jabberwock',
          threatId,
          name: 'The Jabberwock',
          title: 'Jaws That Bite · Claws That Catch',
          location: pickBossLoc(),
          hp: 155,
          maxHp: 155,
          alive: true,
          kills: 0,
          accentHex: '#E11D48',
        });
        break;
      }
      case 'candyland_bosses': {
        sys.crossBiomeBosses.push({
          id: 'cb_lord_licorice',
          threatId,
          name: 'Lord Licorice',
          title: 'Tyrant of the Licorice Castle',
          location: pickBossLoc(),
          hp: 130,
          maxHp: 130,
          alive: true,
          kills: 0,
          accentHex: '#EC4899',
        });
        break;
      }
      case 'fnaf_animatronics': {
        sys.crossBiomeBosses.push({
          id: 'cb_freddy',
          threatId,
          name: 'Freddy Fazbear & Animatronics',
          title: 'Nocturnal Haunted Stalkers',
          location: pickBossLoc(),
          hp: 135,
          maxHp: 135,
          alive: true,
          kills: 0,
          accentHex: '#A855F7',
        });
        break;
      }
      case 'sandworms': {
        sys.crossBiomeBosses.push({
          id: 'cb_sandworm',
          threatId,
          name: 'Shai-Hulud Sandworm',
          title: 'Colossal Subterranean Leviathan',
          location: pickBossLoc(),
          hp: 240,
          maxHp: 240,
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
        sys.crossBiomeBosses.push({
          id: 'cb_nazgul',
          threatId,
          name: 'Witch-King of Angmar',
          title: 'Lord of the Nazgûl',
          location: pickBossLoc(),
          hp: 160,
          maxHp: 160,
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
        sys.crossBiomeBosses.push({
          id: 'cb_xeno_queen',
          threatId,
          name: 'Xenomorph Stalker Pack',
          title: 'Acid-Blooded Hive Predators',
          location: pickBossLoc(),
          hp: 145,
          maxHp: 145,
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
        const res = applySingleGimmickToTribute(t, gid, rng, usedMonsterIds, i);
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
        const res = applySingleGimmickToTribute(t, pick, rng, usedMonsterIds, i);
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
        case 'marvel_powers':
        case 'dc_powers':
        case 'xmen_mutants':
        case 'spider_verse':
        case 'batman_tech':
        case 'mortal_kombat': {
          const lv = t.powerLevel ?? 4;
          bonus += balanced ? Math.min(2.2, lv * 0.16) : lv * 0.25;
          break;
        }
        case 'lantern_rings': {
          const charge = t.ringCharge ?? 100;
          const base = charge > 15 ? 2.0 : 0.4;
          bonus += balanced ? Math.min(2.2, base) : base * 1.35;
          break;
        }
        case 'monster_tamer': {
          const aliveMons = (bs?.monsterParty ?? []).filter((m) => m.alive);
          bonus += aliveMons.length > 0 ? (balanced ? 1.8 : 2.3) : 0;
          break;
        }
        case 'dragon_rider': {
          const lv = t.powerLevel ?? 5;
          bonus += balanced ? Math.min(2.3, 1.0 + lv * 0.12) : 1.5 + lv * 0.2;
          break;
        }
        case 'elemental_bending': {
          const mastery = bs?.avatarMastery ?? 1;
          const nightWater = bs?.avatarElement === 'water' && isNight ? 0.5 : 0;
          const dayFire = bs?.avatarElement === 'fire' && !isNight ? 0.5 : 0;
          bonus += Math.min(2.2, 1.1 + mastery * 0.35 + nightWater + dayFire);
          break;
        }
        case 'wizard_spells': {
          bonus += 1.5 + (t.int >= 3 ? 0.5 : 0);
          break;
        }
        case 'star_wars_force': {
          bonus += 1.7 + (bs?.swForceAlignment === 'dark' ? 0.35 : 0.2);
          break;
        }
        case 'matrix_awakened': {
          bonus += bs?.isRedPillAwakened ? 1.9 : 0;
          break;
        }
        case 'starfleet_division': {
          bonus += bs?.stDivision === 'operations' ? 1.8 : bs?.stDivision === 'command' ? 1.5 : 1.3;
          break;
        }
        case 'hyrule_hero': {
          bonus += 1.6 + ((bs?.zeldaHeartContainers ?? 3) >= 5 ? 0.4 : 0);
          break;
        }
        case 'halo_spartan': {
          bonus += bs?.energyShieldUp ? 2.0 : 1.1;
          break;
        }
        case 'fallout_vault': {
          bonus += 1.5 + (t.dex >= 3 ? 0.4 : 0);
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

  // --- A. ROAMING CROSS-BIOME BOSSES & CROSS-BOSS CLASHES ---
  const bosses = (sys.crossBiomeBosses ?? []).filter((b) => b.alive);
  if (bosses.length > 0) {
    for (const boss of bosses) {
      if (layout.validLocations.length > 1 && rng() < 0.65) {
        boss.location = pickRng(layout.validLocations, rng);
      }
      if (boss.threatId === 'fnaf_animatronics' && !isNight) continue; // Nocturnal only!
    }

    // Check if 2+ cross-biome bosses are in the same location -> BOSS CLASH!
    for (let i = 0; i < bosses.length; i++) {
      for (let j = i + 1; j < bosses.length; j++) {
        const a = bosses[i];
        const b = bosses[j];
        if (!a.alive || !b.alive || a.location !== b.location) continue;
        if (!canLog() || rng() > 0.55) continue;
        spendLog();
        const dmgA = 25 + Math.floor(rng() * 35);
        const dmgB = 25 + Math.floor(rng() * 35);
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

    // Active bosses encounter tributes in their sector
    for (const boss of bosses) {
      if (!boss.alive || !canLog()) continue;
      if (boss.threatId === 'fnaf_animatronics' && !isNight) continue;
      const inSector = living.filter((t) => t.alive && (layout.locationCount === 1 || t.location === boss.location));
      if (inSector.length === 0 || rng() > 0.42) continue;

      spendLog();
      const target =
        boss.threatId === 'predator_hunter'
          ? [...inSector].sort((x, y) => y.kills - x.kills)[0]
          : boss.threatId === 'one_ring_sauron' && sys.crossBiomeRingBearerId
          ? inSector.find((t) => t.id === sys.crossBiomeRingBearerId) ?? pickRng(inSector, rng)
          : pickRng(inSector, rng);

      const locName = theme.locationLabels[boss.location];
      const tribPower =
        target.str +
        target.dex +
        (WEAPONS[target.weaponId]?.tier ?? 0) * 1.4 +
        getCrossBiomeCombatBonus(state, target, isNight) +
        rng() * 5;
      const bossPower = 8.5 + (boss.maxHp / 45) + rng() * 5;

      if (tribPower >= bossPower + 2.2) {
        const dmg = 35 + Math.floor(rng() * 40);
        boss.hp = Math.max(0, boss.hp - dmg);
        if (boss.hp <= 0) {
          boss.alive = false;
          target.donationFund += 30;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: boss.location,
            text: `BOSS SLAIN! In an unforgettable duel in ${locName}, ${target.name} strikes down ${boss.name} for good!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: boss.location,
            text: `${target.name} stands ${getPronouns(target).poss} ground against ${boss.name} in ${locName}, dealing ${dmg} damage (${boss.hp}/${boss.maxHp} HP left) and forcing the beast back!`,
            involvedIds: [target.id],
          });
        }
      } else if (bossPower >= tribPower + 2.8) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: boss.location,
          text: `${boss.name.toUpperCase()} STRIKES! Cornering ${target.name} in ${locName}, ${boss.name} unleashes a devastating assault!`,
          involvedIds: [target.id],
        });
        boss.kills += 1;
        killTribute(target, `slain by ${boss.name}`, null);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: boss.location,
          text: `${target.name} narrowly evades an ambush by ${boss.name} in ${locName}, scrambling out of lethal range!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // --- B. CROSS-BIOME OUTBREAKS (The Thing, Borg, Blackest Night, Smith, Zombies, Wonka) ---
  if (activeThreats.includes('the_thing') && canLog() && dayNumber >= 1) {
    const things = living.filter((t) => t.alive && t.isAssimilatedThing);
    const humans = living.filter((t) => t.alive && !t.isAssimilatedThing);
    if (things.length > 0 && humans.length > 0 && rng() < (isNight ? 0.45 : 0.28)) {
      spendLog();
      const hunter = pickRng(things, rng);
      const sameLocHumans = humans.filter((h) => layout.locationCount === 1 || h.location === hunter.location);
      const prey = sameLocHumans.length > 0 ? pickRng(sameLocHumans, rng) : pickRng(humans, rng);
      if (rng() < 0.58) {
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

  if (activeThreats.includes('borg_collective') && canLog() && dayNumber >= 2 && rng() < 0.34) {
    const target = pickRng(living, rng);
    if (target.alive && !target.biomeState?.stBorgDroneActive) {
      spendLog();
      if (target.int + target.str + rng() * 4 >= 7.5) {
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

  if (activeThreats.includes('blackest_night') && canLog() && state.deathLog.length >= 3 && rng() < 0.32) {
    spendLog();
    const fallen = pickRng(state.deathLog, rng);
    const target = pickRng(living, rng);
    if (target.alive) {
      if (target.str + target.dex + getCrossBiomeCombatBonus(state, target, isNight) + rng() * 4 >= 8) {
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

  if (activeThreats.includes('agent_smith_virus') && canLog() && rng() < 0.3) {
    spendLog();
    const target = pickRng(living, rng);
    const clones = sys.crossBiomeSmithClones ?? 1;
    if (target.dex + target.int + getCrossBiomeCombatBonus(state, target, isNight) + rng() * 4 >= 6.5 + clones * 0.4) {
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

  if (activeThreats.includes('zombie_horde') && canLog() && rng() < 0.34) {
    spendLog();
    const target = pickRng(living, rng);
    const horde = (sys.crossBiomeZombieCount ?? 6) + Math.min(10, Math.floor(state.deathLog.length / 3));
    if (target.str + target.dex + rng() * 5 >= 7.5) {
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

  if (activeThreats.includes('wonka_golden_tickets') && canLog() && (sys.crossBiomeWonkaTickets?.length ?? 0) < 5 && rng() < 0.35) {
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
  for (const boss of bosses) {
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
      threatLevel: 'Cross-Biome Roaming Boss',
      traits: ['Cross-Biome Invader', 'Clashes With Rival Bosses', 'Slayable'],
      loreNote: `Injected into this arena via Cross-Biome Game Variables.`,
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
