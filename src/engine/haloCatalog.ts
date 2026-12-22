import type { ArmorDef, HaloEquipmentId, HaloSkullId, LocationId, WeaponDef, WeaponStatType } from './types';

export type HaloRarity =
  | 'common'
  | 'less_common'
  | 'uncommon'
  | 'rare'
  | 'very_rare'
  | 'super_rare'
  | 'extremely_rare';

export const HALO_RARITY_WEIGHTS: Record<HaloRarity, number> = {
  common: 44,
  less_common: 28,
  uncommon: 18,
  rare: 10,
  very_rare: 5,
  super_rare: 2.2,
  extremely_rare: 0.9,
};

export const HALO_RARITY_LABELS: Record<HaloRarity, string> = {
  common: 'Common',
  less_common: 'Less Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  very_rare: 'Very Rare',
  super_rare: 'Super Rare',
  extremely_rare: 'Extremely Rare',
};

export type HaloFaction = 'covenant' | 'flood' | 'sentinel';

export interface HaloWeaponMeta {
  id: string;
  name: string;
  tier: number;
  rarity: HaloRarity;
  statType: WeaponStatType; // 'strength' | 'dex' | 'either'
  dualWield?: boolean;
  dualWieldOnlyWithSelf?: boolean; // Energy Sword can only dual-wield with another Energy Sword
  closeRange?: boolean;
  splashDamage?: boolean;
  canSupercombine?: boolean; // Needler & Needle Rifle
  goodAgainstVehicles?: boolean;
  badAgainstVehicles?: boolean;
  goodAgainstFlyingVehicles?: boolean;
  canEmp?: boolean; // Plasma Pistol & Grenade Launcher
  isCovenantWeapon?: boolean;
  bossOnly?: boolean; // Fist of Rukt
  starterOnly?: boolean; // Combat Knife (given to all tributes at start, excluded from Cornucopia/drops)
  /** Matchup modifiers vs Halo enemy factions */
  factionBonus?: Partial<Record<HaloFaction, number>>;
  damageType: 'slash' | 'puncture' | 'blunt';
  style: 'melee' | 'ranged' | 'thrown';
  traitLabel: string;
  traitDescription: string;
}

export interface HaloGrenadeDef {
  id: HaloGrenadeId;
  name: string;
  tier: number;
  rarity: HaloRarity;
  splashDamage: true;
  goodAgainstVehicles?: boolean;
  factionBonus?: Partial<Record<HaloFaction, number>>;
  description: string;
}

export type HaloGrenadeId =
  | 'halo_frag_grenade'
  | 'halo_plasma_grenade'
  | 'halo_spike_grenade'
  | 'halo_incendiary_grenade';

export interface HaloArmorMeta {
  id: string;
  name: string;
  tier: number;
  rarity: HaloRarity;
  starterOnly?: boolean; // UNSC Uniform (given to all tributes at start, excluded from Cornucopia/drops)
  grantsEnergyShield?: boolean;
  unarmedFistTier?: number; // Spartan armor raises bare fists to Tier 2 strength close-range
}

export type HaloVehicleId =
  | 'mongoose'
  | 'ghost'
  | 'warthog'
  | 'rocket_warthog'
  | 'gauss_warthog'
  | 'banshee'
  | 'scorpion'
  | 'wraith'
  | 'spectre'
  | 'prowler'
  | 'chopper'
  | 'hornet'
  | 'revenant'
  | 'falcon';

export interface HaloVehicleDef {
  id: HaloVehicleId;
  name: string;
  tier: number; // Base tier (Falcon uses 22 at 2 crew, 25 at 3 crew)
  tierAtFullCrew?: number; // Falcon 3-crew tier = 25
  rarity: HaloRarity;
  minCrewToUse: number; // Min crew to operate at all (transport or combat)
  minCrewForCombat: number; // Min crew to fight (Falcon needs 2 for combat, 1 for transport)
  maxCrew: number;
  flying?: boolean;
  canSplatter?: boolean;
  canSplatterOnlyWhenSolo?: boolean; // Mongoose
  canSplatterVehicles?: HaloVehicleId[]; // Chopper
  splashDamage?: boolean;
  goodAgainstVehicles?: boolean;
  goodAgainstFlyingVehicles?: boolean;
  badAgainstFlyingVehicles?: boolean;
  transportOnlyUnlessForced?: boolean; // Mongoose
  crewFormula:
    | 'solo_int' // Ghost, Banshee, Chopper
    | 'mongoose' // 1: tier+int (only if forced/better); 2: tier+driver.int+passenger(wep+stat)
    | 'warthog_like' // Warthog/Rocket/Gauss/Spectre/Prowler: tier+driver.int+gunner.dex + each passenger (half wep tier + stat)
    | 'tank_like' // Scorpion/Wraith: tier+driver.int + (gunner ? gunner.dex : 0)
    | 'hornet_revenant' // Hornet/Revenant: tier+driver.int + each passenger (half wep tier + stat)
    | 'falcon'; // 1: transport only; 2: 22+driver.int+gunner.dex; 3: 25+driver.int+gunner1.dex+gunner2.dex
  huntingBonus: number;
  travelFreqBonus: number;
  traitNote: string;
}

export interface HaloWeaponVariant {
  /** Single weapon ID, or dual weapon IDs (e.g. dual plasma rifles) */
  weaponIds: string[];
  combatScore?: number; // If omitted, Flood combat forms derive score from weapon tier (+ optional shieldBonus)
  weight?: number; // Relative spawn weight (e.g. Plasma Repeater / Plasma Launcher rarer on specific units)
}

export interface HaloEnemyDef {
  id: string;
  name: string;
  faction: HaloFaction;
  rarity: HaloRarity;
  baseCombatScore?: number; // Used for weaponless enemies (Hunters, Pure Forms, Swarms, Sentinels) or vehicle encounters
  shieldScoreBonus?: number; // Major Elite Combat Form (+4)
  weaponVariants?: HaloWeaponVariant[];
  dropsWeapon?: boolean;
  isStealth?: boolean; // Stealth Elite & Brute Stalker require perception check!
  isEngineer?: boolean; // +3 combat score to all allied Covenant while alive
  isHunter?: boolean; // Paired Hunter rule when >= 2 enemies!
  isDrone?: boolean; // Boosts Drone swarm odds!
  isInfectionSwarm?: boolean; // Converts slain tribute into Human Combat Form!
  isCarrierForm?: boolean; // Self-detonates splash & spawns Infection Swarm on death!
  isPureForm?: 'stalker' | 'ranged' | 'tank'; // Morphs between combat rounds!
  strongAgainstGroundVehicles?: boolean; // Enforcer Sentinel
  canDropPlasmaGrenade?: boolean; // Elites & Grunts
  canThrowPlasmaGrenade?: boolean; // Grunts & Elites throwing plasma grenades in combat
  bruteGrenadeTier?: 'basic' | 'high'; // basic: spike/plasma; high: spike/plasma/rare incendiary
  vehicleId?: HaloVehicleId; // Vehicle encounter!
  vehicleCrewCount?: number;
  vehicleCrewPool?: string[]; // Enemy IDs piloting this vehicle
  sameSpeciesCrew?: boolean; // Wraith: both Elite OR both Brute
  splashDamage?: boolean;
  flying?: boolean;
}

export interface HaloBossDef {
  id: 'prophet_of_regret' | 'guilty_spark' | 'tartarus' | 'elite_spartan_killer' | 'phantom' | 'scarab';
  name: string;
  title: string;
  faction: HaloFaction;
  combatScore: number;
  flying?: boolean;
  isVehicleBoss?: boolean;
  colorHex: string;
  dropNote: string;
  description: string;
}

// ============================================================================
// 1. HALO ARMORS (3 tiers with rarities)
// ============================================================================
export const HALO_ARMOR_META: Record<string, HaloArmorMeta> = {
  halo_unsc_uniform: {
    id: 'halo_unsc_uniform',
    name: 'UNSC Uniform',
    tier: 2,
    rarity: 'common',
    starterOnly: true,
  },
  halo_marine_bdu: {
    id: 'halo_marine_bdu',
    name: 'UNSC Marine Armor',
    tier: 4,
    rarity: 'common',
  },
  halo_odst_armor: {
    id: 'halo_odst_armor',
    name: 'ODST Armor',
    tier: 5,
    rarity: 'less_common',
  },
  halo_mjolnir_plate: {
    id: 'halo_mjolnir_plate',
    name: 'Spartan MJOLNIR Armor',
    tier: 7,
    rarity: 'uncommon',
    grantsEnergyShield: true,
    unarmedFistTier: 2,
  },
};

export const HALO_ARMOR_DEFS: Record<string, ArmorDef> = Object.fromEntries(
  Object.values(HALO_ARMOR_META).map((a) => [a.id, { id: a.id, name: a.name, tier: a.tier }])
);

// ============================================================================
// 2. HALO GRENADES (4 single-use splash weapons kept alongside primary weapon)
// ============================================================================
export const HALO_GRENADES: Record<HaloGrenadeId, HaloGrenadeDef> = {
  halo_frag_grenade: {
    id: 'halo_frag_grenade',
    name: 'Frag Grenade',
    tier: 10,
    rarity: 'less_common',
    splashDamage: true,
    factionBonus: { flood: 1 },
    description: 'UNSC M9 fragmentation grenade; bounces into cover and shreds clustered targets.',
  },
  halo_plasma_grenade: {
    id: 'halo_plasma_grenade',
    name: 'Plasma Grenade',
    tier: 11,
    rarity: 'less_common',
    splashDamage: true,
    goodAgainstVehicles: true,
    factionBonus: { covenant: 1, sentinel: 1 },
    description: 'Adhesive Covenant plasma charge; sticks to armor and hulls before detonating.',
  },
  halo_spike_grenade: {
    id: 'halo_spike_grenade',
    name: 'Spike Grenade',
    tier: 9,
    rarity: 'uncommon',
    splashDamage: true,
    factionBonus: { flood: 1 },
    description: 'Jiralhanae directional shrapnel charge spraying molten iron spikes in a lethal cone.',
  },
  halo_incendiary_grenade: {
    id: 'halo_incendiary_grenade',
    name: 'Incendiary Grenade',
    tier: 12,
    rarity: 'very_rare',
    splashDamage: true,
    factionBonus: { flood: 3 },
    description: 'Brute firebomb bursting into clinging white-hot gel—devastating against Flood biomass.',
  },
};

// ============================================================================
// 2B. HALO SINGLE-USE TACTICAL EQUIPMENT (Bubble Shield, Regenerator, Power Drain, Jetpack)
// ============================================================================
export interface HaloEquipmentDef {
  id: HaloEquipmentId;
  name: string;
  rarity: HaloRarity;
  shortTag: string;
  description: string;
}

export const HALO_EQUIPMENT: Record<HaloEquipmentId, HaloEquipmentDef> = {
  bubble_shield: {
    id: 'bubble_shield',
    name: 'Bubble Shield',
    rarity: 'less_common',
    shortTag: 'Blocks Ranged / Grenade',
    description: 'Deployable hexagonal energy dome that absorbs an incoming grenade, sniper shot, or boss blast.',
  },
  regenerator: {
    id: 'regenerator',
    name: 'Regenerator',
    rarity: 'uncommon',
    shortTag: 'Heals Squad Wounds',
    description: 'Golden field emitter that mends critical wounds for the bearer and a nearby teammate.',
  },
  power_drain: {
    id: 'power_drain',
    name: 'Power Drain',
    rarity: 'uncommon',
    shortTag: 'AoE EMP & Shield Strip',
    description: 'Arcing cyan orb that strips Spartan/Overshield barriers and EMP-stalls enemy vehicles for hijacking.',
  },
  jetpack: {
    id: 'jetpack',
    name: 'Jetpack / Thruster Pack',
    rarity: 'rare',
    shortTag: 'Dodge Splatters & Evade',
    description: 'High-thrust jump pack letting the bearer vault clear of vehicle splatters and lethal ambushes.',
  },
};

// ============================================================================
// 2C. HALO SKULLS (User-Activatable Gameplay Modifiers)
// ============================================================================
export interface HaloSkullDef {
  id: HaloSkullId;
  name: string;
  tagline: string;
  description: string;
  tone: 'fun' | 'combat' | 'hardcore';
}

export const HALO_SKULLS: Record<HaloSkullId, HaloSkullDef> = {
  grunt_birthday: {
    id: 'grunt_birthday',
    name: 'Grunt Birthday Party',
    tagline: 'Confetti AoE & Crowd Cheer',
    description: 'Slaying a Grunt triggers a festive confetti detonation that damages nearby enemies and boosts popularity (+3).',
    tone: 'fun',
  },
  iwhbyd: {
    id: 'iwhbyd',
    name: 'IWHBYD',
    tagline: 'Rare Halo Combat Chatter',
    description: 'Unlocks rare, irreverent Marine, Grunt, and Elite battle banter across firefights and drop pod scrambles.',
    tone: 'fun',
  },
  catch: {
    id: 'catch',
    name: 'Catch',
    tagline: '2× Grenades Everywhere',
    description: 'Doubles grenade drops in Ordnance Pods and drastically increases PvP and PvE grenade throws.',
    tone: 'combat',
  },
  black_eye: {
    id: 'black_eye',
    name: 'Black Eye',
    tagline: 'Melee-Only Shield Recharge',
    description: 'Spartan MJOLNIR Energy Shields no longer recharge passively—only scoring a close-quarters/melee kill restores them.',
    tone: 'hardcore',
  },
  famine: {
    id: 'famine',
    name: 'Famine',
    tagline: 'Scarce Ordnance & Drops',
    description: 'Cuts UNSC Drop Pod frequency and enemy weapon drop rates in half, forcing desperate scavenging.',
    tone: 'hardcore',
  },
  thunderstorm: {
    id: 'thunderstorm',
    name: 'Thunderstorm',
    tagline: 'Promoted Enemy Ranks',
    description: 'Upgrades Covenant, Flood, and Sentinel squads to higher-rank variants (Majors, Ultras, Zealots, Pure Forms, Enforcers).',
    tone: 'hardcore',
  },
  mythic: {
    id: 'mythic',
    name: 'Mythic',
    tagline: 'Tougher Foes, Richer Loot',
    description: 'Enemies (+2.5) and Bosses (+4 Score, +1 HP) hit far harder—but defeating them awards bonus ordnance & equipment.',
    tone: 'hardcore',
  },
  iron: {
    id: 'iron',
    name: 'Iron',
    tagline: 'Brutal Lethality',
    description: 'Reduces escape odds against bosses and heavy firefights while making splash blasts and ambushes deadlier.',
    tone: 'hardcore',
  },
};

export const HALO_SKULL_LIST: HaloSkullDef[] = Object.values(HALO_SKULLS);

// ============================================================================
// 3. ALL 39 HALO WEAPONS (38 spawnable + Fist of Rukt boss drop)
// ============================================================================
export const HALO_WEAPONS: Record<string, HaloWeaponMeta> = {
  halo_combat_knife: {
    id: 'halo_combat_knife',
    name: 'Combat Knife',
    tier: 3,
    rarity: 'common',
    statType: 'either',
    dualWield: true,
    dualWieldOnlyWithSelf: true,
    closeRange: true,
    badAgainstVehicles: true,
    starterOnly: true,
    damageType: 'slash',
    style: 'melee',
    traitLabel: 'CQC Utility Blade',
    traitDescription: 'Standard-issue UNSC titanium combat knife; can only be dual-wielded with another Combat Knife.',
  },
  halo_m6c_magnum: {
    id: 'halo_m6c_magnum',
    name: 'M6C Magnum',
    tier: 5,
    rarity: 'common',
    statType: 'dex',
    dualWield: true,
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Rapid Sidearm',
    traitDescription: 'High-rate semi-auto UNSC pistol suited for dual-wielding.',
  },
  halo_m6g_magnum: {
    id: 'halo_m6g_magnum',
    name: 'M6G Magnum',
    tier: 6,
    rarity: 'less_common',
    statType: 'dex',
    dualWield: true,
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Heavy Sidearm',
    traitDescription: '12.7mm semi-armor-piercing pistol capable of crisp headshots.',
  },
  halo_m6c_socom: {
    id: 'halo_m6c_socom',
    name: 'M6C/SOCOM Silenced Pistol',
    tier: 7,
    rarity: 'uncommon',
    statType: 'dex',
    dualWield: true,
    factionBonus: { covenant: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'ODST Stealth Optics',
    traitDescription: 'Suppressed ODST sidearm with 4x smart-link scope for silent precision kills.',
  },
  halo_m6d_magnum: {
    id: 'halo_m6d_magnum',
    name: 'M6D Magnum',
    tier: 8,
    rarity: 'rare',
    statType: 'dex',
    dualWield: true,
    factionBonus: { covenant: 1, flood: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'CE Hand Cannon',
    traitDescription: 'Legendary Pillar of Autumn officer magnum firing explosive-core 12.7mm rounds.',
  },
  halo_plasma_pistol: {
    id: 'halo_plasma_pistol',
    name: 'Plasma Pistol',
    tier: 6,
    rarity: 'common',
    statType: 'either',
    dualWield: true,
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    canEmp: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1, sentinel: 1, flood: -1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'EMP Overcharge',
    traitDescription: 'Charged bolt strips shields and EMP-stalls ground & flying vehicles for hijacking.',
  },
  halo_needler: {
    id: 'halo_needler',
    name: 'Needler',
    tier: 7,
    rarity: 'less_common',
    statType: 'either',
    dualWield: true,
    badAgainstVehicles: true,
    canSupercombine: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1, sentinel: -1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Blamite Supercombine',
    traitDescription: 'Homing crystal needles can trigger a pink supercombine splash detonation.',
  },
  halo_ma5b_rifle: {
    id: 'halo_ma5b_rifle',
    name: 'MA5B Assault Rifle',
    tier: 7,
    rarity: 'less_common',
    statType: 'either',
    factionBonus: { flood: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: '60-Round UNSC Burst',
    traitDescription: 'Standard UNSC 7.62mm workhorse effective at suppressing Flood swarms.',
  },
  halo_m7_smg: {
    id: 'halo_m7_smg',
    name: 'M7 SMG',
    tier: 6,
    rarity: 'less_common',
    statType: 'either',
    dualWield: true,
    factionBonus: { flood: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Caseless Bullet Hose',
    traitDescription: 'Compact dual-wieldable submachine gun saturating close targets.',
  },
  halo_suppressed_smg: {
    id: 'halo_suppressed_smg',
    name: 'Suppressed SMG',
    tier: 7,
    rarity: 'rare',
    statType: 'dex',
    dualWield: true,
    factionBonus: { covenant: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'ODST Silenced Burst',
    traitDescription: 'Stabilized silenced SMG favoring dexterous stealth ambushes.',
  },
  halo_battle_rifle: {
    id: 'halo_battle_rifle',
    name: 'Battle Rifle',
    tier: 8,
    rarity: 'less_common',
    statType: 'dex',
    factionBonus: { covenant: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: '3-Round Precision Burst',
    traitDescription: 'BR55 scoped rifle prized for crisp mid-range headshots.',
  },
  halo_covenant_carbine: {
    id: 'halo_covenant_carbine',
    name: 'Covenant Carbine',
    tier: 8,
    rarity: 'uncommon',
    statType: 'dex',
    isCovenantWeapon: true,
    factionBonus: { flood: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Radioactive Slugs',
    traitDescription: 'Fast semi-auto Covenant marksman carbine firing green caseless slugs.',
  },
  halo_plasma_rifle: {
    id: 'halo_plasma_rifle',
    name: 'Plasma Rifle',
    tier: 7,
    rarity: 'less_common',
    statType: 'either',
    dualWield: true,
    badAgainstVehicles: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1, sentinel: 1, flood: -1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Shield Stripper',
    traitDescription: 'Rapid blue plasma bolts shred energy shields and stun infantry.',
  },
  halo_brute_plasma_rifle: {
    id: 'halo_brute_plasma_rifle',
    name: 'Brute Plasma Rifle',
    tier: 7,
    rarity: 'rare',
    statType: 'strength',
    dualWield: true,
    badAgainstVehicles: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1, sentinel: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Overclocked Crimson Plasma',
    traitDescription: 'Higher-cadence red plasma carbine with heavy recoil suited to STR fighters.',
  },
  halo_spiker: {
    id: 'halo_spiker',
    name: 'Spiker',
    tier: 6,
    rarity: 'uncommon',
    statType: 'strength',
    dualWield: true,
    isCovenantWeapon: true,
    factionBonus: { flood: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Bayonet Spike-Thrower',
    traitDescription: 'Brute dual-wieldable spike repeater with twin wicked melee blades.',
  },
  halo_dmr: {
    id: 'halo_dmr',
    name: 'DMR',
    tier: 8,
    rarity: 'uncommon',
    statType: 'dex',
    factionBonus: { covenant: 1, sentinel: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Designated Marksman',
    traitDescription: 'Single-shot M392 marksman rifle delivering lethal long-range accuracy.',
  },
  halo_needle_rifle: {
    id: 'halo_needle_rifle',
    name: 'Needle Rifle',
    tier: 9,
    rarity: 'rare',
    statType: 'dex',
    canSupercombine: true,
    badAgainstVehicles: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Precision Supercombine',
    traitDescription: 'Scoped crystal carbine whose 3-round hits trigger explosive supercombines.',
  },
  halo_plasma_repeater: {
    id: 'halo_plasma_repeater',
    name: 'Plasma Repeater',
    tier: 6,
    rarity: 'super_rare',
    statType: 'either',
    badAgainstVehicles: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1, sentinel: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Vented Plasma',
    traitDescription: 'Rare Covenant assault plasma repeater that never jams completely.',
  },
  halo_shotgun: {
    id: 'halo_shotgun',
    name: 'Shotgun',
    tier: 9,
    rarity: 'uncommon',
    statType: 'strength',
    closeRange: true,
    factionBonus: { flood: 2.5, sentinel: -2 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Flood-Buster 8-Gauge',
    traitDescription: 'Devastating M90 close-range shotgun—deadly against Flood (+2.5), weak vs hovering Sentinels (-2).',
  },
  halo_energy_sword: {
    id: 'halo_energy_sword',
    name: 'Energy Sword',
    tier: 10,
    rarity: 'rare',
    statType: 'either',
    dualWield: true,
    dualWieldOnlyWithSelf: true,
    closeRange: true,
    isCovenantWeapon: true,
    factionBonus: { flood: 2, covenant: 1 },
    damageType: 'slash',
    style: 'melee',
    traitLabel: 'Sangheili Plasma Lunge',
    traitDescription: 'Twin plasma blades slicing cleanly through Flood & shields; can dual-wield ONLY with another Energy Sword.',
  },
  halo_gravity_hammer: {
    id: 'halo_gravity_hammer',
    name: 'Gravity Hammer',
    tier: 10,
    rarity: 'rare',
    statType: 'strength',
    splashDamage: true,
    goodAgainstVehicles: true,
    closeRange: true,
    isCovenantWeapon: true,
    factionBonus: { flood: 2 },
    damageType: 'blunt',
    style: 'melee',
    traitLabel: 'Gravity Shockwave',
    traitDescription: 'Crushing Chieftain warhammer unleashing splash shockwaves that send vehicles tumbling.',
  },
  halo_mauler: {
    id: 'halo_mauler',
    name: 'Mauler',
    tier: 6,
    rarity: 'rare',
    statType: 'strength',
    dualWield: true,
    closeRange: true,
    isCovenantWeapon: true,
    factionBonus: { flood: 1.5, sentinel: -1.5 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Pocket Scattergun',
    traitDescription: 'Brute one-handed shotgun pistol lethal in dual-wield CQC.',
  },
  halo_brute_shot: {
    id: 'halo_brute_shot',
    name: 'Brute Shot',
    tier: 9,
    rarity: 'rare',
    statType: 'strength',
    splashDamage: true,
    goodAgainstVehicles: true,
    isCovenantWeapon: true,
    factionBonus: { flood: 1.5 },
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'Grenade Cleaver',
    traitDescription: 'Bladed Brute grenade cannon flipping ground vehicles with concussive blasts.',
  },
  halo_sentinel_beam: {
    id: 'halo_sentinel_beam',
    name: 'Sentinel Beam',
    tier: 8,
    rarity: 'very_rare',
    statType: 'either',
    factionBonus: { flood: 2, sentinel: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Forerunner Containment Beam',
    traitDescription: 'Continuous golden thermal laser built to sterilize Flood outbreaks.',
  },
  halo_eliminator_beam: {
    id: 'halo_eliminator_beam',
    name: 'Eliminator Beam',
    tier: 9,
    rarity: 'super_rare',
    statType: 'either',
    factionBonus: { flood: 2.5, sentinel: 1.5, covenant: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Major Sentinel Overdrive',
    traitDescription: 'High-output azure Aggressor Eliminator laser melting heavy armor.',
  },
  halo_flamethrower: {
    id: 'halo_flamethrower',
    name: 'Flamethrower',
    tier: 10,
    rarity: 'super_rare',
    statType: 'strength',
    closeRange: true,
    factionBonus: { flood: 3.5, sentinel: -2 },
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'Pyro-Sterilizer',
    traitDescription: 'M7057 napalm projector—incinerates Flood (+3.5) at close range but struggles against Sentinels (-2).',
  },
  halo_concussion_rifle: {
    id: 'halo_concussion_rifle',
    name: 'Concussion Rifle',
    tier: 8,
    rarity: 'very_rare',
    statType: 'strength',
    splashDamage: true,
    goodAgainstVehicles: true,
    isCovenantWeapon: true,
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'Plasma Knockback',
    traitDescription: 'Fires volatile crimson bolts that scatter squads and rattle vehicles.',
  },
  halo_grenade_launcher: {
    id: 'halo_grenade_launcher',
    name: 'Grenade Launcher',
    tier: 9,
    rarity: 'very_rare',
    statType: 'either',
    splashDamage: true,
    goodAgainstVehicles: true,
    canEmp: true,
    factionBonus: { covenant: 1, sentinel: 1.5 },
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'Pro-Pipe EMP Blast',
    traitDescription: 'Manual-detonation 40mm launcher that deals splash damage and EMP-stalls vehicles.',
  },
  halo_plasma_launcher: {
    id: 'halo_plasma_launcher',
    name: 'Plasma Launcher',
    tier: 9,
    rarity: 'super_rare',
    statType: 'strength',
    splashDamage: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1 },
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'Homing Sticky Volley',
    traitDescription: 'Locks on and lobs up to four homing sticky plasma charges.',
  },
  halo_beam_rifle: {
    id: 'halo_beam_rifle',
    name: 'Beam Rifle',
    tier: 12,
    rarity: 'very_rare',
    statType: 'dex',
    isCovenantWeapon: true,
    factionBonus: { covenant: 1.5, sentinel: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Particle Sniper',
    traitDescription: 'Instantaneous Covenant ionized particle beam lethal at extreme range.',
  },
  halo_sniper_rifle: {
    id: 'halo_sniper_rifle',
    name: 'Sniper Rifle',
    tier: 12,
    rarity: 'very_rare',
    statType: 'dex',
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    factionBonus: { covenant: 1.5, sentinel: 1.5, flood: -1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Anti-Materiel 14.5mm',
    traitDescription: 'SRS99 anti-materiel sniper punching cleanly through armor and aircraft canopies.',
  },
  halo_rocket_launcher: {
    id: 'halo_rocket_launcher',
    name: 'Rocket Launcher',
    tier: 12,
    rarity: 'very_rare',
    statType: 'strength',
    splashDamage: true,
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    factionBonus: { flood: 1.5, sentinel: 1 },
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'SPNKr Lock-On',
    traitDescription: 'Twin-tube 102mm missile launcher obliterating squads, armor, and aircraft.',
  },
  halo_fuel_rod_gun: {
    id: 'halo_fuel_rod_gun',
    name: 'Fuel Rod Gun',
    tier: 11,
    rarity: 'very_rare',
    statType: 'strength',
    splashDamage: true,
    goodAgainstVehicles: true,
    isCovenantWeapon: true,
    factionBonus: { flood: 1.5 },
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'Radioactive Mortar',
    traitDescription: 'Rapid-fire green fuel-rod cannon saturating vehicles and infantry in splash blasts.',
  },
  halo_spartan_laser: {
    id: 'halo_spartan_laser',
    name: 'Spartan Laser',
    tier: 13,
    rarity: 'super_rare',
    statType: 'strength',
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    factionBonus: { sentinel: 2.5, covenant: 1.5 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'M6 G/GNR Anti-Armor Beam',
    traitDescription: 'Red targeting laser followed by a catastrophic beam vaporizing tanks and aircraft.',
  },
  halo_focus_rifle: {
    id: 'halo_focus_rifle',
    name: 'Focus Rifle',
    tier: 9,
    rarity: 'super_rare',
    statType: 'dex',
    isCovenantWeapon: true,
    factionBonus: { covenant: 1, sentinel: 1.5 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Sustained Particle Beam',
    traitDescription: 'Continuous amber sniper beam stripping shields from across canyons.',
  },
  halo_missile_pod: {
    id: 'halo_missile_pod',
    name: 'Missile Pod',
    tier: 11,
    rarity: 'super_rare',
    statType: 'strength',
    splashDamage: true,
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    factionBonus: { sentinel: 2 },
    damageType: 'blunt',
    style: 'ranged',
    traitLabel: 'LAU-65D Seeking Barrage',
    traitDescription: 'Detached eight-tube tracking missile pod locking onto ground & air vehicles.',
  },
  halo_mg_turret: {
    id: 'halo_mg_turret',
    name: 'Machine Gun Turret',
    tier: 9,
    rarity: 'rare',
    statType: 'strength',
    factionBonus: { flood: 1.5 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Detached AIE-486H',
    traitDescription: 'Heavy rotary chaingun ripped from its tripod for devastating sustained fire.',
  },
  halo_plasma_turret: {
    id: 'halo_plasma_turret',
    name: 'Plasma Turret',
    tier: 9,
    rarity: 'very_rare',
    statType: 'strength',
    badAgainstVehicles: true,
    isCovenantWeapon: true,
    factionBonus: { covenant: 1.5, sentinel: 1 },
    damageType: 'puncture',
    style: 'ranged',
    traitLabel: 'Detached Plasma Cannon',
    traitDescription: 'Torn-off Covenant shade turret hosing down infantry in relentless plasma streams.',
  },
  halo_fist_of_rukt: {
    id: 'halo_fist_of_rukt',
    name: 'Fist of Rukt',
    tier: 16,
    rarity: 'extremely_rare',
    statType: 'strength',
    splashDamage: true,
    goodAgainstVehicles: true,
    closeRange: true,
    isCovenantWeapon: true,
    bossOnly: true,
    factionBonus: { covenant: 2, flood: 2.5, sentinel: 2 },
    damageType: 'blunt',
    style: 'melee',
    traitLabel: 'Tartarus Chieftain Relic',
    traitDescription: 'Tartarus’s ceremonial Tier-16 gravity hammer unleashing devastating vortex shockwaves.',
  },
};

export const HALO_WEAPON_DEFS: Record<string, WeaponDef> = Object.fromEntries(
  Object.values(HALO_WEAPONS).map((w) => [
    w.id,
    {
      id: w.id,
      name: w.name,
      tier: w.tier,
      statType: w.statType,
      damageType: w.damageType,
      style: w.style,
      biomeTrait: w.canEmp
        ? 'shock'
        : w.splashDamage || w.canSupercombine
        ? 'burn'
        : w.closeRange
        ? 'stagger'
        : 'armor_pierce',
      traitLabel: w.traitLabel,
      traitDescription: w.traitDescription,
    },
  ])
);

// ============================================================================
// 4. ALL 14 HALO VEHICLES
// ============================================================================
export const HALO_VEHICLES: Record<HaloVehicleId, HaloVehicleDef> = {
  mongoose: {
    id: 'mongoose',
    name: 'Mongoose',
    tier: 7,
    rarity: 'common',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 2,
    canSplatter: true,
    canSplatterOnlyWhenSolo: true,
    transportOnlyUnlessForced: true,
    crewFormula: 'mongoose',
    huntingBonus: 0.22,
    travelFreqBonus: 0.35,
    traitNote: 'Scout ATV: boosts hunting & travel; only fights if forced or with an armed passenger.',
  },
  ghost: {
    id: 'ghost',
    name: 'Ghost',
    tier: 15,
    rarity: 'common',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 1,
    canSplatter: true,
    crewFormula: 'solo_int',
    huntingBonus: 0.18,
    travelFreqBonus: 0.32,
    traitNote: 'Agile Covenant hover-scout with twin plasma cannons and boost-splatter.',
  },
  warthog: {
    id: 'warthog',
    name: 'Warthog',
    tier: 22,
    rarity: 'less_common',
    minCrewToUse: 2,
    minCrewForCombat: 2,
    maxCrew: 3,
    canSplatter: true,
    crewFormula: 'warthog_like',
    huntingBonus: 0.20,
    travelFreqBonus: 0.28,
    traitNote: 'Iconic UNSC LRV: requires driver (INT) + turret gunner (DEX), optional armed passenger.',
  },
  rocket_warthog: {
    id: 'rocket_warthog',
    name: 'Rocket Warthog',
    tier: 25,
    rarity: 'super_rare',
    minCrewToUse: 2,
    minCrewForCombat: 2,
    maxCrew: 3,
    canSplatter: true,
    splashDamage: true,
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    crewFormula: 'warthog_like',
    huntingBonus: 0.18,
    travelFreqBonus: 0.28,
    traitNote: 'Rocket-pod Warthog blasting squads, tanks, and aircraft with splash salvos.',
  },
  gauss_warthog: {
    id: 'gauss_warthog',
    name: 'Gauss Warthog',
    tier: 30,
    rarity: 'very_rare',
    minCrewToUse: 2,
    minCrewForCombat: 2,
    maxCrew: 3,
    canSplatter: true,
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    crewFormula: 'warthog_like',
    huntingBonus: 0.18,
    travelFreqBonus: 0.28,
    traitNote: 'M68 Gauss cannon railgun punching instantaneous holes through ground & air armor.',
  },
  banshee: {
    id: 'banshee',
    name: 'Banshee',
    tier: 20,
    rarity: 'uncommon',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 1,
    flying: true,
    goodAgainstFlyingVehicles: true,
    canSplatter: true,
    crewFormula: 'solo_int',
    huntingBonus: 0.15,
    travelFreqBonus: 0.42,
    traitNote: 'Flying Covenant assault craft; immune to close-range weapons unless diving to splatter.',
  },
  scorpion: {
    id: 'scorpion',
    name: 'Scorpion Tank',
    tier: 33,
    rarity: 'very_rare',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 2,
    splashDamage: true,
    goodAgainstVehicles: true,
    goodAgainstFlyingVehicles: true,
    crewFormula: 'tank_like',
    huntingBonus: 0.10,
    travelFreqBonus: 0.12,
    traitNote: 'M808B Main Battle Tank with 90mm splash cannon & optional machine-gunner (DEX).',
  },
  wraith: {
    id: 'wraith',
    name: 'Wraith',
    tier: 31,
    rarity: 'rare',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 2,
    splashDamage: true,
    goodAgainstVehicles: true,
    canSplatter: true,
    crewFormula: 'tank_like',
    huntingBonus: 0.10,
    travelFreqBonus: 0.16,
    traitNote: 'Covenant plasma mortar tank with boost-ram splatter & optional plasma turret gunner.',
  },
  spectre: {
    id: 'spectre',
    name: 'Spectre',
    tier: 22,
    rarity: 'very_rare',
    minCrewToUse: 2,
    minCrewForCombat: 2,
    maxCrew: 4,
    canSplatter: true,
    crewFormula: 'warthog_like',
    huntingBonus: 0.18,
    travelFreqBonus: 0.30,
    traitNote: '4-seat Covenant hover-transport: driver (INT), turret gunner (DEX) & up to 2 firing passengers.',
  },
  prowler: {
    id: 'prowler',
    name: 'Prowler',
    tier: 22,
    rarity: 'super_rare',
    minCrewToUse: 2,
    minCrewForCombat: 2,
    maxCrew: 4,
    canSplatter: true,
    crewFormula: 'warthog_like',
    huntingBonus: 0.18,
    travelFreqBonus: 0.28,
    traitNote: '4-seat Brute assault hover-sled with heavy plasma turret & up to 2 firing passengers.',
  },
  chopper: {
    id: 'chopper',
    name: 'Chopper',
    tier: 17,
    rarity: 'uncommon',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 1,
    badAgainstFlyingVehicles: true,
    canSplatter: true,
    canSplatterVehicles: [
      'ghost',
      'warthog',
      'rocket_warthog',
      'gauss_warthog',
      'mongoose',
      'spectre',
      'prowler',
      'chopper',
    ],
    crewFormula: 'solo_int',
    huntingBonus: 0.15,
    travelFreqBonus: 0.30,
    traitNote: 'Bladed Brute wheel-rammer capable of shredding light & medium enemy vehicles on boost impact!',
  },
  hornet: {
    id: 'hornet',
    name: 'Hornet',
    tier: 19,
    rarity: 'rare',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 3,
    flying: true,
    goodAgainstFlyingVehicles: true,
    crewFormula: 'hornet_revenant',
    huntingBonus: 0.16,
    travelFreqBonus: 0.42,
    traitNote: 'UNSC VTOL gunship: flying immunity to close-range weapons + up to 2 firing skid-passengers.',
  },
  revenant: {
    id: 'revenant',
    name: 'Revenant',
    tier: 19,
    rarity: 'super_rare',
    minCrewToUse: 1,
    minCrewForCombat: 1,
    maxCrew: 2,
    canSplatter: true,
    splashDamage: true,
    badAgainstFlyingVehicles: true,
    crewFormula: 'hornet_revenant',
    huntingBonus: 0.16,
    travelFreqBonus: 0.34,
    traitNote: 'Nimble Covenant plasma-mortar skimmer with splash blasts & optional firing passenger.',
  },
  falcon: {
    id: 'falcon',
    name: 'Falcon',
    tier: 22,
    tierAtFullCrew: 25,
    rarity: 'very_rare',
    minCrewToUse: 1,
    minCrewForCombat: 2,
    maxCrew: 3,
    flying: true,
    crewFormula: 'falcon',
    huntingBonus: 0.18,
    travelFreqBonus: 0.45,
    traitNote: 'UNSC troop tiltrotor: 1 crew = transport only; 2 crew = Tier 22; 3 crew (dual gunners) = Tier 25!',
  },
};

// ============================================================================
// 5. ALL COVENANT, FLOOD & SENTINEL ENEMIES
// ============================================================================
export const HALO_ENEMIES: Record<string, HaloEnemyDef> = {
  // --- COVENANT INFANTRY & SUPPORT ---
  cov_grunt_minor: {
    id: 'cov_grunt_minor',
    name: 'Grunt (Minor)',
    faction: 'covenant',
    rarity: 'common',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    canThrowPlasmaGrenade: true,
    weaponVariants: [{ weaponIds: ['halo_plasma_pistol'], combatScore: 5 }],
  },
  cov_grunt_major: {
    id: 'cov_grunt_major',
    name: 'Grunt (Major)',
    faction: 'covenant',
    rarity: 'less_common',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    canThrowPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 6, weight: 55 },
      { weaponIds: ['halo_needler'], combatScore: 7, weight: 45 },
    ],
  },
  cov_grunt_ultra: {
    id: 'cov_grunt_ultra',
    name: 'Grunt (Ultra)',
    faction: 'covenant',
    rarity: 'uncommon',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    canThrowPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 7, weight: 50 },
      { weaponIds: ['halo_needler'], combatScore: 8, weight: 50 },
    ],
  },
  cov_grunt_heavy: {
    id: 'cov_grunt_heavy',
    name: 'Grunt (Heavy)',
    faction: 'covenant',
    rarity: 'rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    canThrowPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_fuel_rod_gun'], combatScore: 11, weight: 85 },
      { weaponIds: ['halo_plasma_launcher'], combatScore: 9, weight: 15 },
    ],
  },
  cov_grunt_spec_ops: {
    id: 'cov_grunt_spec_ops',
    name: 'Grunt (Spec Ops)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    canThrowPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 8, weight: 35 },
      { weaponIds: ['halo_needler'], combatScore: 9, weight: 35 },
      { weaponIds: ['halo_plasma_rifle'], combatScore: 9, weight: 30 },
    ],
  },
  cov_jackal_minor: {
    id: 'cov_jackal_minor',
    name: 'Jackal (Minor)',
    faction: 'covenant',
    rarity: 'less_common',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_plasma_pistol'], combatScore: 7 }],
  },
  cov_jackal_major: {
    id: 'cov_jackal_major',
    name: 'Jackal (Major)',
    faction: 'covenant',
    rarity: 'uncommon',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 8, weight: 55 },
      { weaponIds: ['halo_needler'], combatScore: 9, weight: 45 },
    ],
  },
  cov_jackal_sniper: {
    id: 'cov_jackal_sniper',
    name: 'Jackal (Sniper)',
    faction: 'covenant',
    rarity: 'rare',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_beam_rifle'], combatScore: 13, weight: 28 },
      { weaponIds: ['halo_needle_rifle'], combatScore: 10, weight: 24 },
      { weaponIds: ['halo_focus_rifle'], combatScore: 10, weight: 18 },
      { weaponIds: ['halo_covenant_carbine'], combatScore: 10, weight: 30 },
    ],
  },
  cov_skirmisher_minor: {
    id: 'cov_skirmisher_minor',
    name: 'Skirmisher (Minor)',
    faction: 'covenant',
    rarity: 'rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_plasma_pistol'], combatScore: 9 }],
  },
  cov_skirmisher_major: {
    id: 'cov_skirmisher_major',
    name: 'Skirmisher (Major)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 10, weight: 50 },
      { weaponIds: ['halo_needler'], combatScore: 11, weight: 50 },
    ],
  },
  cov_skirmisher_murmillo: {
    id: 'cov_skirmisher_murmillo',
    name: 'Skirmisher (Murmillo)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 11, weight: 35 },
      { weaponIds: ['halo_needler'], combatScore: 12, weight: 35 },
      { weaponIds: ['halo_needle_rifle'], combatScore: 14, weight: 30 },
    ],
  },
  cov_skirmisher_commando: {
    id: 'cov_skirmisher_commando',
    name: 'Skirmisher (Commando)',
    faction: 'covenant',
    rarity: 'super_rare',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 12, weight: 25 },
      { weaponIds: ['halo_needler'], combatScore: 13, weight: 25 },
      { weaponIds: ['halo_needle_rifle'], combatScore: 15, weight: 28 },
      { weaponIds: ['halo_focus_rifle'], combatScore: 15, weight: 22 },
    ],
  },
  cov_skirmisher_champion: {
    id: 'cov_skirmisher_champion',
    name: 'Skirmisher (Champion)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 13, weight: 20 },
      { weaponIds: ['halo_needler'], combatScore: 14, weight: 25 },
      { weaponIds: ['halo_needle_rifle'], combatScore: 16, weight: 30 },
      { weaponIds: ['halo_focus_rifle'], combatScore: 16, weight: 25 },
    ],
  },
  cov_elite_minor: {
    id: 'cov_elite_minor',
    name: 'Elite (Minor)',
    faction: 'covenant',
    rarity: 'uncommon',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle'], combatScore: 11, weight: 92 },
      { weaponIds: ['halo_plasma_repeater'], combatScore: 10, weight: 8 },
    ],
  },
  cov_elite_major: {
    id: 'cov_elite_major',
    name: 'Elite (Major)',
    faction: 'covenant',
    rarity: 'rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle'], combatScore: 12, weight: 55 },
      { weaponIds: ['halo_needler'], combatScore: 12, weight: 45 },
    ],
  },
  cov_elite_ranger: {
    id: 'cov_elite_ranger',
    name: 'Elite (Ranger)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_focus_rifle'], combatScore: 14, weight: 30 },
      { weaponIds: ['halo_needle_rifle'], combatScore: 14, weight: 35 },
      { weaponIds: ['halo_plasma_rifle', 'halo_plasma_rifle'], combatScore: 15.5, weight: 35 },
    ],
  },
  cov_elite_ultra: {
    id: 'cov_elite_ultra',
    name: 'Elite (Ultra)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle', 'halo_plasma_rifle'], combatScore: 16.5, weight: 20 },
      { weaponIds: ['halo_needler', 'halo_needler'], combatScore: 16.5, weight: 16 },
      { weaponIds: ['halo_plasma_pistol', 'halo_plasma_pistol'], combatScore: 15, weight: 14 },
      { weaponIds: ['halo_covenant_carbine'], combatScore: 14, weight: 20 },
      { weaponIds: ['halo_plasma_rifle'], combatScore: 13, weight: 16 },
      { weaponIds: ['halo_needler'], combatScore: 13, weight: 14 },
    ],
  },
  cov_elite_stealth: {
    id: 'cov_elite_stealth',
    name: 'Elite (Stealth)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    isStealth: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle'], combatScore: 10, weight: 35 },
      { weaponIds: ['halo_plasma_rifle', 'halo_plasma_rifle'], combatScore: 13.5, weight: 30 },
      { weaponIds: ['halo_energy_sword'], combatScore: 13, weight: 35 },
    ],
  },
  cov_elite_spec_ops: {
    id: 'cov_elite_spec_ops',
    name: 'Elite (Spec Ops)',
    faction: 'covenant',
    rarity: 'super_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle', 'halo_plasma_rifle'], combatScore: 17.5, weight: 22 },
      { weaponIds: ['halo_needler', 'halo_needler'], combatScore: 17.5, weight: 18 },
      { weaponIds: ['halo_plasma_rifle'], combatScore: 14, weight: 20 },
      { weaponIds: ['halo_needler'], combatScore: 14, weight: 16 },
      { weaponIds: ['halo_energy_sword'], combatScore: 17, weight: 24 },
    ],
  },
  cov_elite_zealot: {
    id: 'cov_elite_zealot',
    name: 'Elite (Zealot)',
    faction: 'covenant',
    rarity: 'super_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle', 'halo_plasma_rifle'], combatScore: 18.5, weight: 22 },
      { weaponIds: ['halo_plasma_rifle'], combatScore: 15, weight: 18 },
      { weaponIds: ['halo_energy_sword'], combatScore: 18, weight: 38 },
      { weaponIds: ['halo_concussion_rifle'], combatScore: 16, weight: 22 },
    ],
  },
  cov_elite_honor_guard: {
    id: 'cov_elite_honor_guard',
    name: 'Elite (Honor Guard)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [{ weaponIds: ['halo_energy_sword'], combatScore: 19 }],
  },
  cov_elite_general: {
    id: 'cov_elite_general',
    name: 'Elite (General)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle', 'halo_plasma_rifle'], combatScore: 19.5, weight: 25 },
      { weaponIds: ['halo_energy_sword'], combatScore: 19, weight: 30 },
      { weaponIds: ['halo_fuel_rod_gun'], combatScore: 20, weight: 25 },
      { weaponIds: ['halo_plasma_launcher'], combatScore: 18, weight: 20 },
    ],
  },
  cov_elite_field_marshal: {
    id: 'cov_elite_field_marshal',
    name: 'Elite (Field Marshal)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    canDropPlasmaGrenade: true,
    weaponVariants: [
      { weaponIds: ['halo_fuel_rod_gun'], combatScore: 21, weight: 50 },
      { weaponIds: ['halo_energy_sword'], combatScore: 20, weight: 50 },
    ],
  },
  cov_engineer: {
    id: 'cov_engineer',
    name: 'Engineer',
    faction: 'covenant',
    rarity: 'super_rare',
    baseCombatScore: 0,
    isEngineer: true,
    flying: true,
  },
  cov_hunter: {
    id: 'cov_hunter',
    name: 'Hunter',
    faction: 'covenant',
    rarity: 'very_rare',
    baseCombatScore: 19,
    isHunter: true,
    splashDamage: true,
  },
  cov_hunter_gold: {
    id: 'cov_hunter_gold',
    name: 'Hunter (Gold)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    baseCombatScore: 20,
    isHunter: true,
    splashDamage: true,
  },
  cov_drone_minor: {
    id: 'cov_drone_minor',
    name: 'Drone (Minor)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    isDrone: true,
    flying: true,
    weaponVariants: [{ weaponIds: ['halo_plasma_pistol'], combatScore: 6 }],
  },
  cov_drone_major: {
    id: 'cov_drone_major',
    name: 'Drone (Major)',
    faction: 'covenant',
    rarity: 'super_rare',
    dropsWeapon: true,
    isDrone: true,
    flying: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 7, weight: 50 },
      { weaponIds: ['halo_needler'], combatScore: 8, weight: 50 },
    ],
  },
  cov_drone_ultra: {
    id: 'cov_drone_ultra',
    name: 'Drone (Ultra)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    isDrone: true,
    flying: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_pistol'], combatScore: 8, weight: 30 },
      { weaponIds: ['halo_needler'], combatScore: 9, weight: 35 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 9, weight: 35 },
    ],
  },
  cov_brute_minor: {
    id: 'cov_brute_minor',
    name: 'Brute (Minor)',
    faction: 'covenant',
    rarity: 'rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'basic',
    weaponVariants: [{ weaponIds: ['halo_spiker'], combatScore: 10 }],
  },
  cov_brute_major: {
    id: 'cov_brute_major',
    name: 'Brute (Major)',
    faction: 'covenant',
    rarity: 'rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'basic',
    weaponVariants: [
      { weaponIds: ['halo_spiker'], combatScore: 11, weight: 55 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 12, weight: 45 },
    ],
  },
  cov_brute_captain: {
    id: 'cov_brute_captain',
    name: 'Brute (Captain)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'basic',
    weaponVariants: [
      { weaponIds: ['halo_spiker'], combatScore: 12, weight: 35 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 13, weight: 35 },
      { weaponIds: ['halo_brute_shot'], combatScore: 15, weight: 30 },
    ],
  },
  cov_brute_captain_major: {
    id: 'cov_brute_captain_major',
    name: 'Brute (Captain Major)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [
      { weaponIds: ['halo_spiker'], combatScore: 13, weight: 25 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 14, weight: 25 },
      { weaponIds: ['halo_brute_shot'], combatScore: 16, weight: 28 },
      { weaponIds: ['halo_covenant_carbine'], combatScore: 15, weight: 22 },
    ],
  },
  cov_brute_stalker: {
    id: 'cov_brute_stalker',
    name: 'Brute (Stalker)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    isStealth: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [
      { weaponIds: ['halo_spiker'], combatScore: 9, weight: 35 },
      { weaponIds: ['halo_mauler'], combatScore: 9, weight: 35 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 10, weight: 30 },
    ],
  },
  cov_brute_jump_pack: {
    id: 'cov_brute_jump_pack',
    name: 'Brute (Jump Pack)',
    faction: 'covenant',
    rarity: 'very_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [
      { weaponIds: ['halo_spiker'], combatScore: 12, weight: 35 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 13, weight: 35 },
      { weaponIds: ['halo_brute_shot'], combatScore: 15, weight: 30 },
    ],
  },
  cov_brute_captain_ultra: {
    id: 'cov_brute_captain_ultra',
    name: 'Brute (Captain Ultra)',
    faction: 'covenant',
    rarity: 'super_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [
      { weaponIds: ['halo_spiker'], combatScore: 14, weight: 16 },
      { weaponIds: ['halo_mauler'], combatScore: 14, weight: 16 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 15, weight: 18 },
      { weaponIds: ['halo_brute_shot'], combatScore: 17, weight: 20 },
      { weaponIds: ['halo_covenant_carbine'], combatScore: 16, weight: 15 },
      { weaponIds: ['halo_concussion_rifle'], combatScore: 16, weight: 15 },
    ],
  },
  cov_brute_chieftain: {
    id: 'cov_brute_chieftain',
    name: 'Brute (Chieftain)',
    faction: 'covenant',
    rarity: 'super_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [{ weaponIds: ['halo_gravity_hammer'], combatScore: 19 }],
  },
  cov_brute_bodyguard: {
    id: 'cov_brute_bodyguard',
    name: 'Brute (Bodyguard)',
    faction: 'covenant',
    rarity: 'super_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [
      { weaponIds: ['halo_spiker'], combatScore: 13, weight: 24 },
      { weaponIds: ['halo_mauler'], combatScore: 13, weight: 24 },
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 14, weight: 26 },
      { weaponIds: ['halo_brute_shot'], combatScore: 16, weight: 26 },
    ],
  },
  cov_brute_honor_guard: {
    id: 'cov_brute_honor_guard',
    name: 'Brute (Honor Guard)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [
      { weaponIds: ['halo_brute_plasma_rifle'], combatScore: 15, weight: 50 },
      { weaponIds: ['halo_brute_shot'], combatScore: 17, weight: 50 },
    ],
  },
  cov_brute_war_chieftain: {
    id: 'cov_brute_war_chieftain',
    name: 'Brute (War Chieftain)',
    faction: 'covenant',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    bruteGrenadeTier: 'high',
    weaponVariants: [
      { weaponIds: ['halo_fuel_rod_gun'], combatScore: 21, weight: 40 },
      { weaponIds: ['halo_plasma_launcher'], combatScore: 19, weight: 30 },
      { weaponIds: ['halo_plasma_turret'], combatScore: 19, weight: 30 },
    ],
  },

  // --- COVENANT VEHICLE ENCOUNTERS ---
  cov_veh_ghost: {
    id: 'cov_veh_ghost',
    name: 'Covenant Ghost',
    faction: 'covenant',
    rarity: 'rare',
    baseCombatScore: 14,
    vehicleId: 'ghost',
    vehicleCrewCount: 1,
    vehicleCrewPool: [
      'cov_grunt_minor',
      'cov_grunt_major',
      'cov_grunt_ultra',
      'cov_elite_minor',
      'cov_elite_major',
      'cov_elite_ultra',
    ],
  },
  cov_veh_banshee: {
    id: 'cov_veh_banshee',
    name: 'Covenant Banshee',
    faction: 'covenant',
    rarity: 'very_rare',
    baseCombatScore: 19,
    flying: true,
    vehicleId: 'banshee',
    vehicleCrewCount: 1,
    vehicleCrewPool: [
      'cov_elite_minor',
      'cov_elite_major',
      'cov_elite_ultra',
      'cov_brute_minor',
      'cov_brute_major',
      'cov_brute_captain',
    ],
  },
  cov_veh_wraith: {
    id: 'cov_veh_wraith',
    name: 'Covenant Wraith',
    faction: 'covenant',
    rarity: 'rare',
    baseCombatScore: 30,
    splashDamage: true,
    vehicleId: 'wraith',
    vehicleCrewCount: 2,
    sameSpeciesCrew: true,
    vehicleCrewPool: [
      'cov_elite_minor',
      'cov_elite_major',
      'cov_elite_ultra',
      'cov_brute_minor',
      'cov_brute_major',
      'cov_brute_captain',
    ],
  },
  cov_veh_spectre: {
    id: 'cov_veh_spectre',
    name: 'Covenant Spectre',
    faction: 'covenant',
    rarity: 'extremely_rare',
    baseCombatScore: 24,
    vehicleId: 'spectre',
    vehicleCrewCount: 4,
    vehicleCrewPool: ['cov_elite_minor', 'cov_elite_major', 'cov_elite_ultra'],
  },
  cov_veh_prowler: {
    id: 'cov_veh_prowler',
    name: 'Covenant Prowler',
    faction: 'covenant',
    rarity: 'extremely_rare',
    baseCombatScore: 24,
    vehicleId: 'prowler',
    vehicleCrewCount: 4,
    vehicleCrewPool: ['cov_brute_minor', 'cov_brute_major', 'cov_brute_captain'],
  },
  cov_veh_chopper: {
    id: 'cov_veh_chopper',
    name: 'Brute Chopper',
    faction: 'covenant',
    rarity: 'super_rare',
    baseCombatScore: 16,
    vehicleId: 'chopper',
    vehicleCrewCount: 1,
    vehicleCrewPool: ['cov_brute_minor', 'cov_brute_major', 'cov_brute_captain'],
  },
  cov_veh_revenant: {
    id: 'cov_veh_revenant',
    name: 'Covenant Revenant',
    faction: 'covenant',
    rarity: 'extremely_rare',
    baseCombatScore: 20,
    splashDamage: true,
    vehicleId: 'revenant',
    vehicleCrewCount: 2,
    vehicleCrewPool: ['cov_elite_minor', 'cov_elite_major', 'cov_elite_ultra'],
  },

  // --- FLOOD INFANTRY & PURE FORMS ---
  flood_infection_swarm: {
    id: 'flood_infection_swarm',
    name: 'Flood Infection Form Swarm',
    faction: 'flood',
    rarity: 'common',
    baseCombatScore: 4,
    isInfectionSwarm: true,
  },
  flood_carrier_form: {
    id: 'flood_carrier_form',
    name: 'Flood Carrier Form',
    faction: 'flood',
    rarity: 'uncommon',
    baseCombatScore: 7,
    isCarrierForm: true,
    splashDamage: true,
  },
  flood_human_combat: {
    id: 'flood_human_combat',
    name: 'Flood Human Combat Form',
    faction: 'flood',
    rarity: 'less_common',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_ma5b_rifle'] },
      { weaponIds: ['halo_battle_rifle'] },
      { weaponIds: ['halo_m6c_magnum'] },
      { weaponIds: ['halo_m6g_magnum'] },
      { weaponIds: ['halo_m6c_socom'] },
      { weaponIds: ['halo_m7_smg'] },
      { weaponIds: ['halo_suppressed_smg'] },
    ],
  },
  flood_human_shotgun: {
    id: 'flood_human_shotgun',
    name: 'Flood Human Combat Form (Shotgun)',
    faction: 'flood',
    rarity: 'very_rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_shotgun'], combatScore: 9 }],
  },
  flood_human_m6d: {
    id: 'flood_human_m6d',
    name: 'Flood Human Combat Form (M6D Magnum)',
    faction: 'flood',
    rarity: 'very_rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_m6d_magnum'], combatScore: 8 }],
  },
  flood_human_rocket: {
    id: 'flood_human_rocket',
    name: 'Flood Human Combat Form (Rocket Launcher)',
    faction: 'flood',
    rarity: 'super_rare',
    dropsWeapon: true,
    splashDamage: true,
    weaponVariants: [{ weaponIds: ['halo_rocket_launcher'], combatScore: 12 }],
  },
  flood_human_sniper: {
    id: 'flood_human_sniper',
    name: 'Flood Human Combat Form (Sniper Rifle)',
    faction: 'flood',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_sniper_rifle'], combatScore: 12 }],
  },
  flood_human_spartan_laser: {
    id: 'flood_human_spartan_laser',
    name: 'Flood Human Combat Form (Spartan Laser)',
    faction: 'flood',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_spartan_laser'], combatScore: 13 }],
  },
  flood_human_flamethrower: {
    id: 'flood_human_flamethrower',
    name: 'Flood Human Combat Form (Flamethrower)',
    faction: 'flood',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_flamethrower'], combatScore: 10 }],
  },
  flood_human_missile_pod: {
    id: 'flood_human_missile_pod',
    name: 'Flood Human Combat Form (Missile Pod)',
    faction: 'flood',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    splashDamage: true,
    weaponVariants: [{ weaponIds: ['halo_missile_pod'], combatScore: 11 }],
  },
  flood_elite_combat: {
    id: 'flood_elite_combat',
    name: 'Flood Elite Combat Form',
    faction: 'flood',
    rarity: 'uncommon',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle'] },
      { weaponIds: ['halo_needler'] },
      { weaponIds: ['halo_plasma_pistol'] },
      { weaponIds: ['halo_covenant_carbine'] },
    ],
  },
  flood_elite_sword: {
    id: 'flood_elite_sword',
    name: 'Flood Elite Combat Form (Energy Sword)',
    faction: 'flood',
    rarity: 'very_rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_energy_sword'], combatScore: 10 }],
  },
  flood_elite_beam: {
    id: 'flood_elite_beam',
    name: 'Flood Elite Combat Form (Beam Rifle)',
    faction: 'flood',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    weaponVariants: [{ weaponIds: ['halo_beam_rifle'], combatScore: 12 }],
  },
  flood_major_elite_shielded: {
    id: 'flood_major_elite_shielded',
    name: 'Major Flood Elite Combat Form (Shielded)',
    faction: 'flood',
    rarity: 'very_rare',
    dropsWeapon: true,
    shieldScoreBonus: 4,
    weaponVariants: [
      { weaponIds: ['halo_plasma_rifle'] },
      { weaponIds: ['halo_needler'] },
      { weaponIds: ['halo_plasma_pistol'] },
      { weaponIds: ['halo_covenant_carbine'] },
      { weaponIds: ['halo_energy_sword'] },
    ],
  },
  flood_major_elite_beam: {
    id: 'flood_major_elite_beam',
    name: 'Major Flood Elite Combat Form (Shielded, Beam Rifle)',
    faction: 'flood',
    rarity: 'extremely_rare',
    dropsWeapon: true,
    shieldScoreBonus: 4,
    weaponVariants: [{ weaponIds: ['halo_beam_rifle'], combatScore: 16 }],
  },
  flood_brute_combat: {
    id: 'flood_brute_combat',
    name: 'Flood Brute Combat Form',
    faction: 'flood',
    rarity: 'rare',
    dropsWeapon: true,
    weaponVariants: [
      { weaponIds: ['halo_spiker'] },
      { weaponIds: ['halo_mauler'] },
      { weaponIds: ['halo_brute_shot'] },
      { weaponIds: ['halo_brute_plasma_rifle'] },
      { weaponIds: ['halo_needler'] },
      { weaponIds: ['halo_covenant_carbine'] },
    ],
  },
  flood_brute_hammer: {
    id: 'flood_brute_hammer',
    name: 'Flood Brute Combat Form (Gravity Hammer)',
    faction: 'flood',
    rarity: 'super_rare',
    dropsWeapon: true,
    splashDamage: true,
    weaponVariants: [{ weaponIds: ['halo_gravity_hammer'], combatScore: 10 }],
  },
  flood_pure_stalker: {
    id: 'flood_pure_stalker',
    name: 'Flood Pure Stalker Form',
    faction: 'flood',
    rarity: 'very_rare',
    baseCombatScore: 12,
    isPureForm: 'stalker',
  },
  flood_pure_ranged: {
    id: 'flood_pure_ranged',
    name: 'Flood Pure Ranged Form',
    faction: 'flood',
    rarity: 'very_rare',
    baseCombatScore: 16,
    isPureForm: 'ranged',
  },
  flood_pure_tank: {
    id: 'flood_pure_tank',
    name: 'Flood Pure Tank Form',
    faction: 'flood',
    rarity: 'very_rare',
    baseCombatScore: 20,
    isPureForm: 'tank',
  },

  // --- FLOOD VEHICLE ENCOUNTERS ---
  flood_veh_mongoose: {
    id: 'flood_veh_mongoose',
    name: 'Flood-Crewed Mongoose',
    faction: 'flood',
    rarity: 'super_rare',
    baseCombatScore: 6, // + passenger combat form weapon tier!
    vehicleId: 'mongoose',
    vehicleCrewCount: 2,
    vehicleCrewPool: ['flood_human_combat'],
  },
  flood_veh_warthog: {
    id: 'flood_veh_warthog',
    name: 'Flood-Crewed Warthog',
    faction: 'flood',
    rarity: 'super_rare',
    baseCombatScore: 23,
    vehicleId: 'warthog',
    vehicleCrewCount: 3,
    vehicleCrewPool: ['flood_human_combat'],
  },
  flood_veh_rocket_warthog: {
    id: 'flood_veh_rocket_warthog',
    name: 'Flood-Crewed Rocket Warthog',
    faction: 'flood',
    rarity: 'extremely_rare',
    baseCombatScore: 26,
    splashDamage: true,
    vehicleId: 'rocket_warthog',
    vehicleCrewCount: 3,
    vehicleCrewPool: ['flood_human_combat'],
  },
  flood_veh_gauss_warthog: {
    id: 'flood_veh_gauss_warthog',
    name: 'Flood-Crewed Gauss Warthog',
    faction: 'flood',
    rarity: 'extremely_rare',
    baseCombatScore: 30,
    vehicleId: 'gauss_warthog',
    vehicleCrewCount: 3,
    vehicleCrewPool: ['flood_human_combat'],
  },
  flood_veh_scorpion: {
    id: 'flood_veh_scorpion',
    name: 'Flood-Crewed Scorpion Tank',
    faction: 'flood',
    rarity: 'extremely_rare',
    baseCombatScore: 32,
    splashDamage: true,
    vehicleId: 'scorpion',
    vehicleCrewCount: 2,
    vehicleCrewPool: ['flood_human_combat'],
  },
  flood_veh_hornet: {
    id: 'flood_veh_hornet',
    name: 'Flood-Crewed Hornet',
    faction: 'flood',
    rarity: 'extremely_rare',
    baseCombatScore: 20,
    flying: true,
    vehicleId: 'hornet',
    vehicleCrewCount: 3,
    vehicleCrewPool: ['flood_human_combat'],
  },
  flood_veh_falcon: {
    id: 'flood_veh_falcon',
    name: 'Flood-Crewed Falcon',
    faction: 'flood',
    rarity: 'extremely_rare',
    baseCombatScore: 24,
    flying: true,
    vehicleId: 'falcon',
    vehicleCrewCount: 4,
    vehicleCrewPool: ['flood_human_combat'],
  },

  // --- FORERUNNER SENTINEL ENEMIES ---
  sent_constructor: {
    id: 'sent_constructor',
    name: 'Constructor Sentinel',
    faction: 'sentinel',
    rarity: 'extremely_rare',
    baseCombatScore: 2,
    flying: true,
  },
  sent_aggressor: {
    id: 'sent_aggressor',
    name: 'Aggressor Sentinel',
    faction: 'sentinel',
    rarity: 'rare',
    dropsWeapon: true,
    flying: true,
    weaponVariants: [{ weaponIds: ['halo_sentinel_beam'], combatScore: 8 }],
  },
  sent_eliminator: {
    id: 'sent_eliminator',
    name: 'Aggressor Sentinel Eliminator',
    faction: 'sentinel',
    rarity: 'very_rare',
    dropsWeapon: true,
    flying: true,
    weaponVariants: [{ weaponIds: ['halo_eliminator_beam'], combatScore: 10 }],
  },
  sent_enforcer: {
    id: 'sent_enforcer',
    name: 'Enforcer Sentinel',
    faction: 'sentinel',
    rarity: 'extremely_rare',
    baseCombatScore: 24,
    flying: true,
    strongAgainstGroundVehicles: true,
    splashDamage: true,
  },
};

// ============================================================================
// 6. ALL 6 MAP-TRACKED HALO BOSSES
// ============================================================================
export const HALO_BOSSES: Record<HaloBossDef['id'], HaloBossDef> = {
  prophet_of_regret: {
    id: 'prophet_of_regret',
    name: 'Prophet of Regret',
    title: 'High Prophet & Honor Guard Escort',
    faction: 'covenant',
    combatScore: 29,
    flying: true,
    colorHex: '#A855F7',
    dropNote: 'Drops royal Covenant Plasma armament, Energy Sword & 2 Plasma Grenades',
    description: 'Hovers aboard a heavily shielded gravity throne flanked by Honor Guards, firing searing focused plasma cannons.',
  },
  guilty_spark: {
    id: 'guilty_spark',
    name: '343 Guilty Spark',
    title: 'Monitor of Installation 04',
    faction: 'sentinel',
    combatScore: 16,
    flying: true,
    colorHex: '#38BDF8',
    dropNote: 'Drops Eliminator Beam & Forerunner Overshield Core',
    description: 'Rampant floating Forerunner Monitor sweeping sectors with a crimson eye-laser.',
  },
  tartarus: {
    id: 'tartarus',
    name: 'Tartarus',
    title: 'Chieftain of the Jiralhanae',
    faction: 'covenant',
    combatScore: 32,
    colorHex: '#F97316',
    dropNote: 'Drops Fist of Rukt (Tier 16 Gravity Hammer)',
    description: 'Towering Brute warlord wrapped in near-impenetrable energy shields wielding the Fist of Rukt.',
  },
  elite_spartan_killer: {
    id: 'elite_spartan_killer',
    name: 'Elite Spartan Killer',
    title: 'Silent Shadow Blade-Master',
    faction: 'covenant',
    combatScore: 26,
    colorHex: '#22D3EE',
    dropNote: 'Drops Dual Energy Swords (2× Tier 10)',
    description: 'Master Sangheili assassin stalking tributes with twin blazing Energy Swords.',
  },
  phantom: {
    id: 'phantom',
    name: 'Covenant Phantom',
    title: 'Heavy Orbital Dropship',
    faction: 'covenant',
    combatScore: 32,
    flying: true,
    isVehicleBoss: true,
    colorHex: '#818CF8',
    dropNote: 'Drops 12 random Covenant weapons when destroyed',
    description: 'Armored Covenant troopship raking sectors with chin-mounted heavy plasma cannons.',
  },
  scarab: {
    id: 'scarab',
    name: 'Covenant Scarab',
    title: 'Type-47 Ultra-Heavy Assault Walker',
    faction: 'covenant',
    combatScore: 40,
    isVehicleBoss: true,
    colorHex: '#EF4444',
    dropNote: 'Drops 16 random Covenant weapons when destroyed',
    description: 'Colossal four-legged Covenant excavation walker vaporizing entire ridges with its focus cannon.',
  },
};

// ============================================================================
// 7. WEIGHTED ROLL HELPERS (Weapons, Armors, Grenades, Vehicles, Covenant Drops)
// ============================================================================
export function pickWeightedHaloItem<T extends { rarity: HaloRarity }>(
  items: T[],
  rng: () => number = Math.random
): T {
  let total = 0;
  for (const item of items) {
    total += HALO_RARITY_WEIGHTS[item.rarity] ?? 1;
  }
  let r = rng() * total;
  for (const item of items) {
    r -= HALO_RARITY_WEIGHTS[item.rarity] ?? 1;
    if (r <= 0) return item;
  }
  return items[0];
}

const SPAWNABLE_HALO_WEAPONS = Object.values(HALO_WEAPONS).filter(
  (w) => !w.bossOnly && !w.starterOnly
);
const SPAWNABLE_COVENANT_WEAPONS = SPAWNABLE_HALO_WEAPONS.filter((w) => w.isCovenantWeapon);
const ALL_HALO_ARMORS = Object.values(HALO_ARMOR_META).filter((a) => !a.starterOnly);
const ALL_HALO_GRENADES = Object.values(HALO_GRENADES);
const ALL_HALO_EQUIPMENT = Object.values(HALO_EQUIPMENT);
const ALL_HALO_VEHICLES = Object.values(HALO_VEHICLES);

export function rollHaloWeaponId(rng: () => number = Math.random): string {
  return pickWeightedHaloItem(SPAWNABLE_HALO_WEAPONS, rng).id;
}

export function rollCovenantWeaponId(rng: () => number = Math.random): string {
  return pickWeightedHaloItem(SPAWNABLE_COVENANT_WEAPONS, rng).id;
}

export function rollHaloArmorId(rng: () => number = Math.random): string {
  return pickWeightedHaloItem(ALL_HALO_ARMORS, rng).id;
}

export function rollHaloGrenadeId(rng: () => number = Math.random): HaloGrenadeId {
  return pickWeightedHaloItem(ALL_HALO_GRENADES, rng).id;
}

export function rollHaloEquipmentId(rng: () => number = Math.random): HaloEquipmentId {
  return pickWeightedHaloItem(ALL_HALO_EQUIPMENT, rng).id;
}

export function rollHaloVehicleId(rng: () => number = Math.random): HaloVehicleId {
  return pickWeightedHaloItem(ALL_HALO_VEHICLES, rng).id;
}

export function canDualWieldPair(wIdA: string, wIdB: string): boolean {
  const a = HALO_WEAPONS[wIdA];
  const b = HALO_WEAPONS[wIdB];
  if (!a?.dualWield || !b?.dualWield) return false;
  if (a.dualWieldOnlyWithSelf || b.dualWieldOnlyWithSelf) {
    return a.id === b.id; // Energy Sword ONLY dual-wields with another Energy Sword!
  }
  return true;
}

/**
 * Dual-wield combined weapon tier = (tierA + tierB) * 0.75
 */
export function getDualWieldCombinedTier(wIdA: string, wIdB: string): number {
  const a = HALO_WEAPONS[wIdA];
  const b = HALO_WEAPONS[wIdB];
  if (!a || !b) return a?.tier ?? b?.tier ?? 0;
  return Number(((a.tier + b.tier) * 0.75).toFixed(2));
}

export function getHaloBossPreferredSectors(bossId: HaloBossDef['id']): LocationId[] {
  switch (bossId) {
    case 'guilty_spark':
      return ['forest', 'cornucopia'];
    case 'prophet_of_regret':
      return ['cornucopia', 'lake'];
    case 'tartarus':
      return ['field', 'cornucopia'];
    case 'elite_spartan_killer':
      return ['forest', 'lake', 'field'];
    case 'phantom':
      return ['lake', 'field', 'cornucopia'];
    case 'scarab':
      return ['field', 'lake', 'cornucopia'];
  }
}
