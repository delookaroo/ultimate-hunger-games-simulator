import { MEGA_BIOME_ARMORS, MEGA_BIOME_WEAPONS } from './biomes/megaWeaponsAndArmors';
import { FRANCHISE_BIOME_ARMORS, FRANCHISE_BIOME_WEAPONS } from './biomes/franchiseWeaponsAndArmors';

export type Pronouns = 'he/him' | 'she/her' | 'they/them';
export type Morality = 'good' | 'neutral' | 'evil';
export type Courage = 'brave' | 'neutral' | 'cowardly';

export type LocationId = 'cornucopia' | 'forest' | 'field' | 'lake';
export type ArenaThemeId =
  // Original 5 Biomes
  | 'classic'
  | 'desert'
  | 'tundra'
  | 'jungle'
  | 'ruins'
  // 8 Expanded Biomes
  | 'volcano'
  | 'archipelago'
  | 'bayou'
  | 'cavern'
  | 'alpine'
  | 'biodome'
  | 'moor'
  | 'savanna'
  // 41 New Genre-Bending, Historical, Mythological & Holiday Biomes
  | 'north_pole'
  | 'cursed_fairground'
  | 'rose_chateau'
  | 'leprechaun_isles'
  | 'candy_wonderland'
  | 'cyberpunk_city'
  | 'machine_wasteland'
  | 'orbital_station'
  | 'sky_armada'
  | 'jurassic_caldera'
  | 'mirror_citadel'
  | 'haunted_castle'
  | 'warzone'
  | 'camelot'
  | 'mars'
  | 'ancient_egypt'
  | 'mystical_china'
  | 'feudal_japan'
  | 'zombie_apocalypse'
  | 'ancient_greece'
  | 'norse_myth'
  | 'atlantis'
  | 'arabian_nights'
  | 'elven_forest'
  | 'mesoamerica'
  | 'lovecraft'
  | 'wild_west'
  | 'victorian_london'
  | 'arctic_station'
  | 'infernal_hellscape'
  | 'alien_jungle'
  | 'pirate_cove'
  | 'renaissance'
  | 'roaring_twenties'
  | 'modern_city'
  | 'ice_age'
  | 'mushroom_forest'
  | 'wizard_school'
  | 'cyber_grid'
  | 'mad_max'
  | 'candyland'
  // The Capitol (Mockingjay) & 35 New Franchise, Middle-Earth & Fantasy Biomes
  | 'capitol_city'
  | 'star_wars_tatooine'
  | 'star_trek_enterprise'
  | 'halo_ring'
  | 'shreks_swamp'
  | 'mortal_kombat_outworld'
  | 'springfield'
  | 'matrix_construct'
  | 'godzilla_tokyo'
  | 'xmen_mansion'
  | 'spiderman_nyc'
  | 'marvel_universe'
  | 'batman_gotham'
  | 'green_lantern_oa'
  | 'dc_universe'
  | 'lotr_shire'
  | 'lotr_rivendell'
  | 'lotr_minas_tirith'
  | 'lotr_moria'
  | 'lotr_lothlorien'
  | 'lotr_helms_deep'
  | 'lotr_edoras'
  | 'lotr_mordor'
  | 'lotr_erebor'
  | 'lotr_mirkwood'
  | 'lotr_laketown'
  | 'lotr_isengard'
  | 'grimm_fairytale'
  | 'wonderland'
  | 'nutcracker_kingdom'
  | 'abandoned_subway'
  | 'celestial_heavens'
  | 'hades_underworld'
  | 'giant_house'
  | 'elemental_kingdom'
  | 'giant_insect_hive'
  // 10 New Expansion Biomes (Wave 2 — 100 Biomes Total)
  | 'dune_arrakis'
  | 'fallout_wasteland'
  | 'the_backrooms'
  | 'zelda_hyrule'
  | 'monster_tamer'
  | 'living_leviathan'
  | 'sinking_ocean_liner'
  | 'microscopic_petri'
  | 'abandoned_waterpark'
  | 'alcatraz_prison'
  | 'tropical_island'
  | 'dragon_rider_peaks'
  | 'fnaf_pizzeria'
  | 'original_capitol_arena'
  | 'tenth_hunger_games'
  | 'fiftieth_hunger_games'
  | 'willy_wonka_factory'
  | 'labyrinth_maze'
  | 'hadleys_hope'
  | 'predator_jungle'
  | 'avp_pyramid';

export type BiomeCategory =
  | 'original'
  | 'hunger_games_natural'
  | 'historical_myth'
  | 'scifi_apocalyptic'
  | 'fantasy_horror'
  | 'middle_earth'
  | 'franchise_worlds'
  | 'holiday_whimsical';

export type SuperpowerMode =
  | 'xmen'
  | 'marvel'
  | 'dc'
  | 'green_lantern'
  | 'elemental'
  | 'spiderman'
  | 'batman'
  | 'mortal_kombat'
  | 'dragon_rider';

export type GodzillaFinalEventId =
  | 'destoroyah'
  | 'spacegodzilla'
  | 'oxygen_destroyer'
  | 'burning_godzilla';

export interface ActiveGuestKaijuState {
  id: string;
  name: string;
  location: LocationId;
  threatLevel?: KaijuThreatLevel;
}

export type ArenaThemeSelection = ArenaThemeId | 'random';
export type TrainingScoreVariance = 'tight' | 'standard' | 'wild';
export type BiomeTwistIntensity = 'off' | 'standard' | 'intense';
export type CapitolBountyOdds = 'off' | 'low' | 'normal' | 'high' | 'frequent';
export type GamemakerForcedWeather =
  | 'clear'
  | 'rain'
  | 'thunderstorm'
  | 'fog'
  | 'heatwave'
  | 'freezing'
  | 'blood_moon';

export type WeatherType = GamemakerForcedWeather;
export type GamemakerForcedEvent =
  | 'feast'
  | 'fire_storm'
  | 'monkey_mutts'
  | 'acidic_fog'
  | 'tidal_wave'
  | 'dust_storm'
  | 'tornado'
  | 'glass_lightning'
  | 'cryo_geyser'
  | 'glass_downdraft'
  | 'kaiju_ghidorah'
  | 'kaiju_mothra'
  | 'kaiju_mechagodzilla'
  | 'kaiju_rodan'
  | 'kaiju_anguirus'
  | 'kaiju_gigan'
  | 'kaiju_king_kong'
  | 'kaiju_hedorah'
  | 'kaiju_biollante';
export type GamemakerForcedFinalEvent =
  | 'mutts'
  | 'lizard_mutts'
  | 'dome'
  | 'flood'
  | 'birds'
  | 'blizzard';

export type GamemakerQueuedEncounterKind =
  | 'spring_water'
  | 'medicinal_plants'
  | 'edible_berries'
  | 'item_drop'
  | 'enemy_camp'
  | 'tracker_jackers'
  | 'jabber_jays'
  | 'poison_berries'
  | 'enemy_trap'
  | 'snake'
  | 'boar'
  | 'bear'
  | 'dire_wolf'
  | 'quicksand';

export interface GamemakerQueuedEncounter {
  id: string;
  tributeId: string;
  tributeName: string;
  kind: GamemakerQueuedEncounterKind;
}

export interface GamemakerOverrides {
  forceWeather?: GamemakerForcedWeather | null;
  forceWeathers?: GamemakerForcedWeather[];
  forceArenaEvent?: GamemakerForcedEvent | null;
  forceFinalEvent?: GamemakerForcedFinalEvent | null;
  queueTwoVictorRule?: 'honored' | 'revoked' | null;
  queuedEncounters?: GamemakerQueuedEncounter[];
  queueBountyTributeId?: string | null;
  queueBountyReason?: string | null;
  queueTrackerSweep?: boolean;
}

export interface TrainingScoreEntry {
  tributeId: string;
  name: string;
  district: number;
  score: number;
  interviewHighlight: string;
  showcasePerformance?: string;
  interviewSpotlightDelta?: number;
  popularityDelta: number;
  avatarUrl?: string;
}

export type WeaponStatType = 'strength' | 'dex' | 'either';
export type DamageType = 'blunt' | 'puncture' | 'slash';
export type WeaponStyle = 'unarmed' | 'melee' | 'thrown' | 'ranged';

export type WeaponBiomeTrait =
  | 'armor_pierce'
  | 'sunder'
  | 'burn'
  | 'chill'
  | 'venom'
  | 'bleed'
  | 'shock'
  | 'stagger'
  | 'ambush'
  | 'reach'
  | 'infection_risk'
  | 'echo_disorient'
  | 'salt_sting';

export interface WeaponDef {
  id: string;
  name: string;
  tier: number;
  statType: WeaponStatType;
  damageType: DamageType;
  style: WeaponStyle;
  isCrafted?: boolean;
  inflictsPoisonOnly?: boolean;
  /** Non-classic biome unique mechanical combat trait */
  biomeTrait?: WeaponBiomeTrait;
  traitLabel?: string;
  traitDescription?: string;
}

export interface ArmorDef {
  id: string;
  name: string;
  tier: number;
}

export type TrapType = 'mines' | 'net' | 'rope';

export type BodyPart =
  | 'left arm'
  | 'right arm'
  | 'left leg'
  | 'right leg'
  | 'stomach';

export type StatKey = 'str' | 'dex' | 'int' | 'cha';

export type CriticalInjuryKind =
  | 'wound'
  | 'illness'
  | 'infection'
  | 'starvation'
  | 'dehydration'
  | 'insanity'
  | 'poison';

export type IllnessSubtype =
  | 'foodborne illness'
  | 'waterborne illness'
  | 'valley fever'
  | 'hypothermia';

export interface CriticalInjury {
  id: string;
  kind: CriticalInjuryKind;
  // Wound details
  bodyPart?: BodyPart;
  woundType?: string; // e.g., 'cut', 'puncture', 'broken bone', 'burn'
  isBlunt?: boolean;
  isBandaged?: boolean;
  treatedByFieldMedic?: boolean;
  halfDaysUnbandaged?: number;
  // Illness details
  illnessSubtype?: IllnessSubtype;
  // Healing countdown (in full days; 0.5 per half-day, or 1.0 per half-day if bandaged)
  daysRemaining?: number;
  // Infection post-heal timer (starts after wound heals, or tracked on wound/infection)
  infectionDaysAfterHeal?: number;
  // Who caused this injury (for kill credit on bleed out / infection death)
  causedById?: string;
  causedByName?: string;
  // True if inflicted accidentally by a teammate during outnumbered friendly fire
  isFriendlyFire?: boolean;
  // When the critical injury happened (e.g., 'Bloodbath', 'Day 2', 'Night 3')
  phaseLabel?: string;
  // Which wound ID caused an infection (optional link)
  sourceWoundId?: string;
  // Two distinct randomly chosen stats reduced by -1 while poisoned
  poisonStatPenalties?: [StatKey, StatKey];
  // If this insanity injury was triggered directly by receiving another critical injury (e.g. 2nd critical injury),
  // store a snapshot of that triggering injury so 3rd-injury death reflects that injury instead of suicide.
  triggeredByInjury?: {
    kind: CriticalInjuryKind;
    illnessSubtype?: IllnessSubtype;
    woundType?: string;
    bodyPart?: BodyPart;
    isBlunt?: boolean;
    causedById?: string;
    causedByName?: string;
    isFriendlyFire?: boolean;
  };
}

export interface TributeSetup {
  id: string;
  district: number; // 1..13
  slot: number; // 1..8
  name: string;
  pronouns: Pronouns;
  str: number; // 0..4
  dex: number; // 0..4
  int: number; // 0..4
  cha: number; // 0..4
  morality: Morality;
  courage: Courage;
  isEdited: boolean;
  avatarUrl?: string;
  nameColor?: string;
  pastWins?: number;
  victorQuellWins?: number;
  pastWinningBiomes?: ArenaThemeId[];
}

export type PreGameRelationType = 'ally' | 'couple' | 'rival';

export interface PreGameRelation {
  id: string;
  tributeAId: string;
  tributeBId: string;
  type: PreGameRelationType;
  origin?: 'setup' | 'training' | 'victor_quell';
  /** Curated or custom origin description of how the tributes became allies, lovers, or rivals */
  backstory?: string;
  /** For allies -> Blood Oath / Protective Pact; for couples -> Whirlwind Romance */
  assignBloodOath?: boolean;
  /** For rivals -> assign Vengeful trait to Tribute A targeting Tribute B */
  vengefulA?: boolean;
  /** For rivals -> assign Vengeful trait to Tribute B targeting Tribute A */
  vengefulB?: boolean;
}

export interface VengefulTargetEntry {
  targetId: string;
  targetName: string;
  /** Frozen ally IDs captured at the moment the target dies so +2 persists against those allies */
  allyIdsAtDeath?: string[];
}

export interface CustomStartingTeam {
  id: string;
  memberIds: string[];
  leaderId?: string;
}

export interface PendingRespectsEntry {
  victimId: string;
  victimName: string;
  victimLocation: LocationId;
  killerId: string | null;
  loverId: string | null;
  allyIds: string[];
  excludedMournerIds?: string[];
  blockedMournerIds?: string[];
  allowKillerToHonor?: boolean;
  bodyInaccessible?: boolean;
}

export interface TreeStandoffState {
  id: string;
  climberId: string;
  height: 'melee' | 'thrown' | 'all';
  watcherIds: string[];
  watcherTeamId: string | null;
  location: LocationId;
  startedPhase: 'day' | 'night';
  startedDayNumber: number;
  status: 'pending_regroup' | 'watching';
  abandonedByPartnerIds?: string[];
  checkedTrackerJackerHive?: boolean;
}

export interface TributeState {
  id: string;
  district: number;
  slot: number;
  name: string;
  pronouns: Pronouns;
  morality: Morality;
  courage: Courage;
  avatarUrl?: string;
  nameColor: string;

  initialStr: number;
  initialDex: number;
  initialInt: number;
  initialCha: number;

  str: number;
  dex: number;
  int: number;
  cha: number;

  // Permanent combat stat preference derived from initialStr vs initialDex
  combatStatPreference: 'strength' | 'dex' | 'either';

  alive: boolean;
  kills: number;
  killedNames: string[];
  randomEnemyKills?: number;
  randomEnemyKillsByType?: Record<string, number>;
  deathOrder: number | null;
  causeOfDeath: string | null;
  deathPhaseLabel: string | null;
  killedById: string | null;
  bodyInaccessible?: boolean;

  location: LocationId;
  teamId: string | null;
  formerBetrayedIds: string[];

  weaponId: string;
  weaponPoisoned: boolean;
  armorId: string;

  // Supplies
  treatedFood: number; // lbs (max total treated + untreated = 15)
  untreatedFood: number; // lbs
  untreatedGrooslingFood: number; // subset of untreatedFood that is raw groosling
  treatedWater: number; // gallons (0.5 increments, max total = 2.0)
  untreatedWater: number; // gallons
  hasWaterFilter: boolean;
  hasFurCloak?: boolean; // Tundra biome crafting: halves hypothermia odds
  hasWaterCatchTarp?: boolean; // Desert biome crafting: passive water condensation on dry days
  hasObsidianHoning?: boolean; // Volcano biome crafting: +1 combat edge honed with volcanic glass
  hasTreeTapSpile?: boolean; // Archipelago biome crafting: extracts clean freshwater from mangrove/palm trunks
  hasGlowLantern?: boolean; // Cavern biome crafting: counters darkness & boosts ambush spotting
  hasClimbingCrampons?: boolean; // Alpine biome crafting: prevents cliff falls & boosts chase escapes
  hasShockCoil?: boolean; // Biodome biome crafting: adds voltage arc shock (+1 vs armored foes)
  hasWardingCharm?: boolean; // Moor biome crafting: halves nocturnal dread insanity buildup
  hasAcaciaCloak?: boolean; // Savanna biome crafting: boosts tallgrass ambush stealth & heat resilience
  hasCypressPoultice?: boolean; // Bayou biome crafting: prevents bog wound infection & speeds recovery
  bandages: number; // regular medical bandage rolls
  medicinalHerbs: number; // medicinal plants usable as bandages (requires recognition to loot)
  ointment: number; // tubes of poison-curing ointment (one-time use)
  antibiotics: number; // antibiotic shots (one-time use, cures all illnesses & infections)
  antipsychotics: number; // bottles
  nightlockBerries: number; // count
  knowsNightlock: boolean; // remembers how to identify nightlock berries
  teammateIdsAtDeath?: string[]; // IDs of teammates on the same team at time of death
  trap: TrapType | null;
  trapDormant?: boolean;
  pendingMineExplosion?: boolean;
  pastWins?: number;
  victorQuellWins?: number;
  pastWinningBiomes?: ArenaThemeId[];
  trainingInterviewHighlight?: string;

  // Survival meters
  hunger: number;
  thirst: number;
  hungerThreshold: number;
  thirstThreshold: number;
  insanityPoints: number;
  insanityThreshold: number;

  criticalInjuries: CriticalInjury[];
  pendingCriticalDeath?: boolean;
  pendingCriticalDeathIsSuicide?: boolean;

  // Social & Sponsors
  hasHerpes: boolean;
  loverId: string | null;
  loverIds: string[];
  wasEverInRomance: boolean;
  hadLoverDie?: boolean;
  cheatedOnById: string | null;
  cheatedWithId: string | null;
  cheatedByAffairIds: string[];
  cheatedOnByHistoryIds: string[];
  cheatedWithHistory: {
    affairPartnerId: string;
    exPartnerId: string;
  }[];
  brokeUpWithIds: string[];
  dumpedByIds: string[];
  hatedTributes: HateEntry[];
  killedLoverOfIds: string[];
  forgivenLoverKillerBetrayalIds: string[];
  forgivenLoverKillerIds?: string[];
  killedLoverDetails: {
    widowId: string;
    partnerId: string;
    partnerName: string;
    partnerDistrict: number;
    murderPhaseLabel: string;
  }[];
  killedAllyGrudges: {
    killerId: string;
    allyId: string;
    allyName: string;
    allyDidGoodDeed: boolean;
  }[];
  sparedByIds: string[];
  goodDeedsToward: Record<string, number>;
  permanentGoodDeedsToward: Record<string, number>;
  badDeedsToward: Record<string, number>;
  woundedByIds: string[];
  affairPopularityBonus: number;
  vendettaPopularityBonus: number;
  spotlightPopularityBonus: number;
  donationFund: number;
  trainingScore?: number;
  hasCapitolBounty?: boolean;
  capitolBountyReason?: string | null;
  capitolBountyDaysActive?: number;
  capitolBountyEscalated?: boolean;
  hadNegativeInterviewSpotlight?: boolean;
  wasDefiantInInterview?: boolean;
  killedCapitolDarling?: boolean;
  killedCapitolDarlingName?: string | null;
  stoleSponsorParachute?: boolean;
  arenaEventsSurvivedCount?: number;
  survivedGamemakerThreat?: boolean;
  maxConcurrentRomances?: number;

  // Per-phase transient flags for camp guarding, separation, insanity, & dome restriction
  leftCornucopiaThisPhase?: boolean;
  craftedWeaponToday?: boolean;
  hasBiomeCraftedItem?: boolean;
  biomeCraftedItemName?: string;
  biomeCraftedPerk?: 'combat_edge' | 'weather_shield' | 'stealth_cloak' | 'antidote_kit' | 'hazard_ward';
  mutteredThisPhase?: boolean;
  wanderedOffThisPhase?: boolean;
  separatedFromTeam?: boolean;
  currentSubgroupId?: string | null;
  lastHuntingSubgroupId?: string | null;
  temporaryLeaderId?: string | null;
  pendingPsychDeaths?: {
    allyId: string;
    allyName: string;
    allyDidGoodDeed: boolean;
    wasLover: boolean;
    killerId: string | null;
  }[];
  pendingWitnessedKills?: {
    killerId: string;
    killerName: string;
    victimName: string;
  }[];
  hasConcussionHearingLoss?: boolean;
  hasSleepingSyrup?: boolean;
  isCamouflaged?: boolean;
  inTreeStandoffId?: string | null;
  watchingTreeStandoffId?: string | null;
  pendingPartnerInjuryBreakup?: {
    partnerId: string;
    reason: string;
  } | null;
  /** Transient flag set when a tribute teleports to a different sector mid-action so they immediately stop acting in their previous location */
  teleportedAwayThisAction?: boolean;

  // Green Lantern Black Lantern / Power Battery & Star Trek Borg dossier tracking
  isBlackLantern?: boolean;
  becameBlackLanternWhen?: string;
  blackLanternKills?: number;
  blackLanternDestroyedCause?: string | null;
  blackLanternDestroyedWhen?: string | null;
  preBlackLanternCauseOfDeath?: string | null;
  hasBlackPowerBattery?: boolean;
  isBlackLanternMinion?: boolean;
  blackLanternMasterId?: string | null;
  blackLanternMasterName?: string | null;
  becameBorgWhen?: string;
  borgKills?: number;

  // Deep biome special systems: Arctic Horror "The Thing" & Superpower Origin Stories
  isAssimilatedThing?: boolean;
  thingRevealed?: boolean;
  isInfiltratorThing?: boolean;
  thingExposed?: boolean;
  thingUntracked?: boolean;
  thingIsPatientZero?: boolean;
  thingAssimilatedWhen?: string;
  thingAssimilatedHow?: string;
  thingAssimilatedByName?: string | null;
  thingAssimilationCount?: number;
  thingKillsCount?: number;
  thingExposedWhen?: string | null;
  thingExposedHow?: string | null;
  thingFinalStatus?: 'won' | 'slain' | 'escaped' | 'alive_unexposed' | 'died_unexposed';
  arcticSuspicion?: number;
  /** Outpost 31 directed suspicion: map of accuserId -> suspicion score held toward this tribute */
  arcticSuspicionBy?: Record<string, number>;
  /** Count of solo trips / leaving-group incidents that raise Outpost 31 suspicion */
  arcticSoloActions?: number;
  /** Outpost 31 Blood-Test Ledger: day number until which this tribute is verified human */
  arcticClearedUntilDay?: number;
  /** Outpost 31 Quarantine: remaining phases this suspect is tied up / locked in quarantine */
  arcticQuarantinedPhases?: number;
  /** Count of real Things this human tribute has helped expose (sharper Thing-hunter over time) */
  arcticThingsExposedCount?: number;
  /** Count of exposed/escaped Things this human tribute has slain (boosts combat vs Things and living tributes) */
  arcticThingsKilledCount?: number;
  /** Count of heated-wire blood tests this tribute has conducted (higher odds to test again) */
  arcticBloodTestsConducted?: number;
  powerName?: string;
  powerCategory?: string;
  powerDescription?: string;
  powerLevel?: number; // 0..12
  powerMechanicId?: string;
  secondaryPowerName?: string;
  secondaryPowerCategory?: string;
  secondaryPowerDescription?: string;
  secondaryPowerMechanicId?: string;
  powerCheatDeathUsed?: boolean;
  pendingPowerEvoEvents?: {
    kind: 'kill' | 'survived_wound' | 'arena_event' | 'ally_loss' | 'underdog_clash';
    detail: string;
  }[];
  lanternColor?: string;
  elementType?: string;
  powerEvolutions?: string[];
  powerEvoCount?: number;
  // Dragon-Riding Biome (Dragonspire Aerie) bonded dragon metadata
  dragonName?: string;
  dragonClass?: string;
  dragonStrengths?: string;
  dragonWeaknesses?: string;
  // Cross-biome starting gimmick assignment metadata
  assignedGimmickIds?: CrossBiomeGimmickId[];
  assignedGimmickLabel?: string;
  assignedGimmickSummary?: string;
  assignedGimmickBadgeColor?: string;
  // Marvel, DC, X-Men & Spider-Man Comic Universe Systems (Alignment, Iconic Relics, Arch-Nemeses, Secret Weaknesses)
  comicAlignment?: 'hero' | 'antihero' | 'villain';
  comicAlignmentShifts?: number;
  comicArtifactId?: string | null;
  comicArtifactName?: string | null;
  comicArtifactDesc?: string | null;
  comicArtifactSaveUsed?: boolean;
  archNemesisId?: string | null;
  discoveredWeaknessTargetId?: string | null;
  discoveredWeaknessLabel?: string | null;
  comicClashCounts?: Record<string, number>;
  // X-Men Unique Systems (Schism, Dampener Collars, Mutant Cure, Krakoa Resurrection, Danger Room Focus)
  mutantFaction?: 'xavier' | 'brotherhood';
  schismDefected?: boolean;
  xavierTeamworkActive?: boolean;
  powerDampenedTurns?: number;
  mutantCured?: boolean;
  mutantCuredDay?: number | null;
  krakoaResurrected?: boolean;
  krakoaVendettaTargetId?: string | null;
  dangerRoomFocusTurns?: number;
  // Spider-Man Unique Systems (Daily Bugle, Secret Identity, Sinister Six, Web-Warriors, Rooftop Verticality)
  secretIdentityStatus?: 'protected' | 'exposed';
  secretIdDecoyUsed?: boolean;
  hasRooftopMobility?: boolean;
  bugleMenaceMarked?: boolean;
  bugleSmearCount?: number;
  sinisterSixTargetId?: string | null;
  webWarriorsRallyActive?: boolean;
  // Green Lantern Unique Systems (Ring Battery Charge, Blue Hope Overcharge, Emotional Entities, Compassion Pacification)
  ringCharge?: number; // 0..200 (normal max 100%, Blue Hope Overcharge up to 200%)
  blueHopeOvercharged?: boolean;
  emotionalEntityName?: string | null;
  emotionalEntityColor?: string | null;
  emotionalEntityTurns?: number;
  compassionPacifiedTurns?: number;
  willpowerSurgeTurns?: number;
  orangePhantomName?: string | null;
  orangePhantomTurns?: number;
  whiteLanternAscended?: boolean;
  whiteLanternAscendedTurns?: number;
  masteredLanternColors?: string[];
  revivedById?: string | null;
  // Batman: Gotham City Unique Systems (No-Kill Code/Arkham, Predator Fear Aura, Underworld Bounties, Riddler Case-Board, Turf, Fear-Toxin & Lazarus Madness)
  isArkhamInmate?: boolean;
  arkhamCaptorId?: string | null;
  arkhamEscapedDay?: number | null;
  gothamPredatorAuraActive?: boolean;
  gothamBountyTargetId?: string | null;
  riddlerCluesSolved?: number;
  gothamPrepBoostTurns?: number;
  gothamTurfBuffTurns?: number;
  crimeAlleyGritTurns?: number;
  fearToxinTurns?: number;
  lazarusRevived?: boolean;
  lazarusMadnessActive?: boolean;
  lazarusResurrectedById?: string | null;
  carryingBodyForLazarusId?: string | null;
  biomeState?: BiomeTributeState;
  biomeTags?: string[];

  // Engagement & Variety Systems (Blood Oaths, Whirlwind Romance, Hostages, Traits, Companions)
  bloodOathPartnerId?: string | null;
  bloodOathKind?: 'blood_oath' | 'protective_pact' | 'whirlwind_romance';
  whirlwindPactGrudgeTargetIds?: string[];
  pactVengefulTargetIds?: string[];
  preBlackLanternColor?: string | null;
  preBlackLanternPowerId?: string | null;
  preBlackLanternPowerName?: string | null;
  preBlackLanternPowerCategory?: string | null;
  preBlackLanternPowerDescription?: string | null;
  npcAllyAssists?: number;
  npcAllyKills?: number;
  joinedTeamDay?: number;
  spyTargetTeamId?: string | null;
  spySabotageCount?: number;
  isHostageOfId?: string | null;
  evolvingTraits?: EvolvingTraitId[];
  vengefulTargets?: VengefulTargetEntry[];
  survivedCriticallyInjuredCombat?: boolean;
  survivedEventOrInjuryThisPhase?: boolean;
  executedBeggingCount?: number;
  betrayalPersonalKills?: number;
  stealthAmbushTrapKills?: number;
  stealthKilledStrongerEnemy?: boolean;
  bandagesAppliedCount?: number;
  persuasionChecksPassed?: number;
  sponsorParachutesReceived?: number;
  cleanEscapesCount?: number;
  openingAmbushBonusActive?: boolean;
  secretAgenda?: {
    id: SecretAgendaId;
    label: string;
    targetId?: string | null;
    fulfilled?: boolean;
  } | null;
  bondedCompanion?: BondedCompanionState | null;
  bondedCompanions?: BondedCompanionState[];
  weaponBrokenCount?: number;
  trackingBeaconDays?: number;
  // Booby-trap awareness & grudge encounter weight
  boobyTrapWoundedCount?: number;
  triggeredTrapByOwnerIds?: string[];
  triggeredTrapByTeamIds?: string[];
  // Teammates / former teammates whose nightlock berries this tribute saw while on the same team
  knownNightlockOwnerIds?: string[];
  // Temporary combat penalty when lured into a villain's hostage ambush
  ambushCombatPenalty?: number;

  // Cumulative career stats for end-of-game trophies
  stats: TributeCareerStats;
}

export type SecretAgendaId =
  | 'protect_district_partner'
  | 'hunt_top_scorer'
  | 'pacifist_victory'
  | 'hoard_cornucopia'
  | 'sow_chaos'
  | 'dismantle_largest_alliance';

export type EvolvingTraitId =
  | 'battle_hardened'
  | 'vengeful_ruthless'
  | 'haunted_by_guilt'
  | 'unbreakable_resolve'
  | 'cold_blooded'
  | 'arena_stalker'
  | 'field_medic'
  | 'silver_tongued'
  | 'capitol_darling'
  | 'survivors_instinct'
  | 'shieldbearer'
  | 'heartbroken';

export interface CompanionInjury {
  id: string;
  kind: 'wound' | 'infection';
  woundType?: string;
  isBandaged: boolean;
  halfDaysUnbandaged: number;
  daysRemaining: number;
  sourceWoundId?: string;
  causedById?: string;
  causedByName?: string;
}

export type CompanionAttackStyle =
  | 'bite'
  | 'claw'
  | 'beak'
  | 'talon'
  | 'tusk'
  | 'kick'
  | 'scorch'
  | 'swoop'
  | 'laser'
  | 'beam'
  | 'shock'
  | 'electro_prod'
  | 'wrench'
  | 'talon_mech';

export interface BondedCompanionState {
  id: string;
  name: string;
  species: string;
  active: boolean;
  needsFood: boolean;
  isMechanical?: boolean;
  nonCombat?: boolean;
  baseCombatScore?: number;
  huntingBonus?: number;
  attackStyle?: CompanionAttackStyle;
  nightsUnfed: number;
  bandagedTrustBonus: number;
  injuries: CompanionInjury[];
  downed?: boolean;
  warnedAmbushes: number;
  savedOwnerOnce: boolean;
  ownerId?: string;
  status?: 'active' | 'dead' | 'departed';
  departedReason?: string;
  orphanedHandled?: boolean;
  /** Arctic Horror: hidden Dog-Thing mimic awaiting blood test or late-game reveal */
  isThingMimic?: boolean;
  arcticBloodTestedClean?: boolean;
}

export interface CompanionSnapshot {
  id: string;
  name: string;
  species: string;
  ownerId: string;
  ownerName: string;
  ownerColor?: string;
  active: boolean;
  downed?: boolean;
  status: 'active' | 'dead' | 'departed';
  departedReason?: string;
  injuries: string[];
  nightsUnfed: number;
  needsFood: boolean;
  isMechanical?: boolean;
  nonCombat?: boolean;
  combatScore: number;
  huntingBonus?: number;
  bandagedTrustBonus?: number;
  warnedAmbushes?: number;
  biomeTraits?: { label: string; detail: string }[];
}

export interface CycleHighlightRecord {
  key: string;
  tributeId: string;
  tributeName: string;
  kind:
    | 'outnumbered_win'
    | 'multi_kill'
    | 'boss_kill'
    | 'heroic_rescue'
    | 'lethal_ambush'
    | 'vendetta_kill'
    | 'vehicle_kill'
    | 'clutch_survival'
    | 'hostage_rescue'
    | 'companion_heroics'
    | 'feast_dominance';
  summary: string;
  rewardFunds: 5 | 10 | 15 | 20 | 25;
  dayNumber: number;
  phaseLabel?: string;
}

export interface ActiveTruceState {
  id: string;
  groupId?: string;
  tributeAId: string;
  tributeBId: string;
  sideAIds?: string[];
  sideBIds?: string[];
  expiresAfterDay: number;
  reason: string;
  resolved?: boolean;
}

export interface HostageState {
  id: string;
  captorId: string;
  hostageId: string;
  location: LocationId;
  capturedPhaseLabel: string;
  ransomRequested?: boolean;
}

export type SectorMutationKind =
  | 'flooded'
  | 'scorched'
  | 'toxic_miasma'
  | 'sector_lockdown';

export interface SectorMutationState {
  location: LocationId;
  kind: SectorMutationKind;
  label: string;
  startedDay: number;
  expiresOnDay: number;
}

export interface DecoyTrapState {
  id: string;
  ownerId: string;
  ownerName: string;
  teamId?: string | null;
  location: LocationId;
  description: string;
  armed: boolean;
}

export interface KaijuVictimRecord {
  tributeId: string;
  tributeName: string;
  district: number;
  phaseLabel: string;
  cause: string;
  context: 'rampage' | 'crossfire' | 'final_event' | 'military';
}

export interface KaijuMilitaryEncounterRecord {
  id: string;
  phaseLabel: string;
  kaijuId: string;
  kaijuName: string;
  location: LocationId;
  locationLabel: string;
  tier: 1 | 2 | 3 | 4;
  assaultName: string;
  areaDamage: number;
  nuclearChargeAdded: number;
  tributesCaught: number;
  tributesEscaped: number;
  tributesInjured: number;
  tributesKilled: number;
  casualtyNames: string[];
}

export interface KaijuRampageEntry {
  kaijuId: string;
  name: string;
  status: 'active' | 'slain' | 'final_event';
  currentLocation: LocationId | null;
  arrivalPhase: string;
  slainPhase?: string | null;
  slainBy?: string | null;
  phasesActive: number;
  movesCount: number;
  rampageChecks: number;
  rampageKills: number;
  rampageInjuries: number;
  rampageEscapes: number;
  crossfireKills?: number;
  finalEventKills?: number;
  killedTributes?: KaijuVictimRecord[];
  militaryEncounters?: KaijuMilitaryEncounterRecord[];
}

export interface KaijuCrossfireRecord {
  id: string;
  phaseLabel: string;
  kaijuId: string;
  kaijuName: string;
  location: LocationId;
  locationLabel: string;
  tributesInSector: number;
  caughtInCrossfire: number;
  escapedUnscathed: number;
  injured: number;
  killed: number;
  survivorNames: string[];
  casualtyNames: string[];
}

export interface KaijuTributeSurvivalStat {
  tributeId: string;
  tributeName: string;
  district: number;
  alive: boolean;
  rampageChecksSurvived: number;
  crossfiresSurvived: number;
  kaijuInjuries: number;
  killedByKaiju?: string | null;
}

export type KaijuThreatLevel = 'low' | 'moderate' | 'high' | 'extreme';

export interface KaijuLedgerState {
  godzillaLocation: LocationId | null;
  godzillaAlive: boolean;
  godzillaStatusNote: string;
  godzillaNuclearCharge?: number; // 0..100 (100 = Meltdown!)
  activeGuestKaiju: { id: string; name: string; location: LocationId; threatLevel?: KaijuThreatLevel } | null;
  kaijuEntries: KaijuRampageEntry[];
  crossfireHistory: KaijuCrossfireRecord[];
  militaryHistory?: KaijuMilitaryEncounterRecord[];
  totalMilitaryEncounters?: number;
  totalMilitaryKills?: number;
  totalMilitaryInjuries?: number;
  totalRampageChecks: number;
  totalRampageKills: number;
  totalRampageInjuries: number;
  totalRampageEscapes: number;
  totalCrossfireCaught: number;
  totalCrossfireSurvived: number;
  totalCrossfireInjured: number;
  totalCrossfireKilled: number;
  tributeSurvivalStats: KaijuTributeSurvivalStat[];
}

export type KaijuLedgerSnapshot = KaijuLedgerState;

export type CapitolSiegeRole =
  | 'vanguard'
  | 'medic'
  | 'engineer'
  | 'scout'
  | 'propo'
  | 'demolitions';

export interface BiomeTributeState {
  // Capitol (Mockingjay)
  hasHolo?: boolean;
  capitolHasDisguise?: boolean;
  capitolHasNightlock?: boolean;
  capitolVisitedTigris?: boolean;
  capitolPropoHeroism?: number;
  capitolPodDisarms?: number;
  capitolRole?: CapitolSiegeRole;
  capitolPeacekeeperKills?: number;
  capitolMuttKills?: number;
  /** Number of non-lethal friction fights / escalated grudge incidents with specific tribute IDs */
  capitolGrudgeIncidents?: Record<string, number>;
  /** Temporary combat edge from flushing rivals with the Ocean Liner flare pistol */
  shipFlareEdge?: boolean;
  // Clockwork Archipelago (Catching Fire)
  archDecodedClock?: boolean;
  archHasWireSpool?: boolean;
  archForcefieldBurns?: number;
  archJabberjayTrauma?: number;
  archBloodRainBlindedTurns?: number;
  archBreadSignalCount?: number;
  archInBreakoutCrew?: boolean;
  // 10th Hunger Games (Ballad of Songbirds & Snakes)
  hg10HasScentToken?: boolean;
  hg10HasRatPoison?: boolean;
  hg10HasRabies?: boolean;
  hg10RabiesTurns?: number;
  hg10ReaperFlagHonored?: boolean;
  hg10MentorDroneCount?: number;
  // 50th Hunger Games (Sunrise on the Reaping / 2nd Quarter Quell)
  hg50DiscoveredForcefield?: boolean;
  hg50ForcefieldReboundKills?: number;
  hg50SabotagedSubArena?: boolean;
  hg50PoisonedForageCount?: number;
  hg50QuellTwinBondId?: string;
  // Star Wars
  forceAlignment?: 'light' | 'dark_jedi' | 'dark' | null;
  // Star Trek (U.S.S. Enterprise)
  isRedshirt?: boolean;
  isBorgAssimilated?: boolean;
  stBorgDroneActive?: boolean;
  becameBorgWhen?: string;
  borgKills?: number;
  borgDestroyedCause?: string | null;
  borgDestroyedWhen?: string | null;
  stDivision?: 'command' | 'sciences' | 'operations';
  stCloakingDevice?: boolean;
  stCloakCharges?: number;
  stHasHypospray?: boolean;
  stHyposprayCharges?: number;
  stHasTricorder?: boolean;
  stHasForcefield?: boolean;
  stForcefieldUp?: boolean;
  stForcefieldCharges?: number;
  stHasRemodulator?: boolean;
  stHasTransporterBeacon?: boolean;
  stKlingonHonor?: number;
  stRomulanAleTurns?: number;
  stTribbleCount?: number;
  stBorgDeassimilated?: boolean;
  stBorgAssimilationDay?: number;
  stQMark?: 'blessed' | 'cursed' | null;
  stVulcanMindMeldBonusTurns?: number;
  stHolodeckProgramId?: string | null;
  // Halo
  energyShieldUp?: boolean;
  isFloodInfected?: boolean;
  // Matrix & Real-World Zion Dual-Reality
  isRedPillAwakened?: boolean;
  possessedByAgent?: boolean;
  matrixIsTheOne?: boolean;
  matrixBulletTimeSaveUsed?: boolean;
  matrixKungFuPhases?: number;
  matrixOracleForesightPhases?: number;
  matrixBackdoorKey?: boolean;
  matrixHardlineCutPhases?: number;
  matrixCypherDealTurns?: number;
  // Real-World Zion state (separate plane, gear & stats!)
  matrixInZion?: boolean;
  matrixZionPhases?: number;
  matrixSmithInRealWorld?: boolean;
  matrixSavedWeaponId?: string;
  matrixSavedWeaponPoisoned?: boolean;
  matrixSavedArmorId?: string;
  zionWeaponId?: string;
  zionArmorId?: string;
  // Springfield
  mutation?: 'three_eyes' | 'glowing_skin' | 'blinky_gills' | 'tomacco_frenzy';
  springfieldTomaccoPhases?: number;
  springfieldFlamingMoePhases?: number;
  springfieldSquisheePhases?: number;
  springfieldFrinkGadget?: 'auto_dialer' | 'hover_scooter' | 'cursed_frogurt' | null;
  springfieldSideshowBobVendetta?: boolean;
  springfieldHasJebediahHead?: boolean;
  springfieldKrustyDollMode?: 'evil' | 'good' | null;
  springfieldBurnsBribeTargetId?: string | null;
  springfieldRakeStunPhases?: number;
  // Shrek's Swamp & Willy Wonka's Chocolate Factory NPC sidekicks
  sidekick?:
    | 'Donkey'
    | 'Puss in Boots'
    | 'Gingy'
    | 'Big Bad Wolf'
    | 'Three Blind Mice'
    | 'Dronkey Pup'
    | 'Trained Golden Goose'
    | 'Loompaland Squirrel';
  shrekHappilyEverAfterPhases?: number;
  shrekHasLovePotion?: boolean;
  shrekHasFrogHex?: boolean;
  shrekFrogHexedPhases?: number;
  shrekRumpelContractUsed?: boolean;
  shrekRumpelCurseActive?: boolean;
  shrekFarquaadBounty?: boolean;
  shrekHasMagicMirror?: boolean;
  shrekHasWaffleOffering?: boolean;
  shrekDragonCalmedPhases?: number;
  // Cyberpunk
  cyberware?: string[];
  cyberpsychosis?: number;
  isCyberpsycho?: boolean;
  // Machine Wasteland
  isTerminator?: boolean;
  terminatorExposed?: boolean;
  // Zombie Apocalypse
  zombieBiteStage?: number; // 0 = clean, 1 = incubating, 2 = turning
  isZombieWalker?: boolean;
  // Orbital Station
  hasEvaSuit?: boolean;
  // Middle-Earth (Shared Third Age Items & Kingdoms of Men)
  hasOneRing?: boolean;
  ringCorruption?: number; // 0..100
  hasPalantir?: boolean;
  elvenGift?: 'Lembas Bread' | 'Elven Cloak' | 'Phial of Galadriel' | 'Miruvor Cordial';
  athelasCount?: number; // Kingsfoil healing herb (cures wounds, poison, Black Breath, sanity)
  lembasCount?: number; // Elven waybread (restores hunger/stamina)
  miruvorCount?: number; // Elven cordial (warmth & combat surge)
  lotrMiruvorSurgeTurns?: number;
  lotrBlackBreathTurns?: number; // Witch-king dread debuff (Minas Tirith)
  lotrWhiteTreeBlossom?: boolean; // Minas Tirith Citadel relic
  lotrTowerShield?: boolean; // Minas Tirith crafted/found shield
  lotrBeaconsLitBy?: boolean; // Lit the Beacons of Gondor
  rohanMount?: 'warhorse' | 'mearas'; // Edoras & Rohan mounted status
  lotrDismountedAtDunharrow?: boolean; // Prevents repeat dismount logs while in Dunharrow cliffs
  hasOathbreakerPact?: boolean; // Edoras Dunharrow spectral protection
  lotrWormtongueSuspicion?: number; // Edoras court intrigue paranoia
  blastingFireCount?: number; // Helm's Deep / Isengard explosive satchels
  lotrHornRallyTurns?: number; // Helm's Deep / Horn of Gondor rally buff
  lotrHasHornOfGondor?: boolean; // Universal Middle-Earth relic: rallies allies & boosts courage/combat
  hasBlackArrow?: boolean; // Lake-town Dwarven Black Arrow (for Windlance / Smaug)
  hasLakeSkiff?: boolean; // Lake-town wooden canal skiff
  laketownGold?: number; // Lake-town trade gold for Master's Black Market
  smaugSlayer?: boolean; // Slew Smaug with the Windlance!
  // Middle-Earth: Shire, Rivendell, Lothlórien & Mirkwood
  pipeWeedCount?: number; // Old Toby pipe-weed (calms paranoia/insanity & betrayal risk)
  lotrPipeWeedCalmTurns?: number;
  lotrFerryWardTurns?: number; // Brandywine Ferry river-crossing pursuit ward
  lotrFellowshipOath?: boolean; // Council of Elrond Fellowship Oath alliance bond
  lotrAndurilForged?: boolean; // Reforged Narsil into Andúril, Flame of the West
  lotrMirrorForesightTurns?: number; // Mirror of Galadriel foresight buff
  lotrMirrorGazedDay?: number;
  lotrGaladhrimTested?: boolean;
  lotrGaladhrimFavor?: boolean; // Passed the Galadhrim Trial of the Heart
  lotrLostOffPathTurns?: number; // Mirkwood lost off the Elf-Path disorientation
  lotrEnchantedSleepTurns?: number; // Mirkwood Enchanted Black Stream slumber
  lotrSpiderCocoonedTurns?: number; // Mirkwood & Mordor giant spider silk cocoon
  lotrThranduilCaptive?: boolean; // Imprisoned in Thranduil's wine-cellar dungeons
  // Middle-Earth: Erebor, Moria, Mordor & Isengard
  hasArkenstone?: boolean; // Heart of the Mountain (Erebor)
  dragonSickness?: number; // 0..100 Arkenstone gold-paranoia
  dwarvenForgedWeapon?: boolean; // Tempered at the Great Forges of Thrór (+1.2 combat)
  hasBackDoorKey?: boolean; // Erebor Hidden Back Door / Thrush's Knock
  ringClaimedDarkLord?: boolean; // Claimed the One Ring at Mount Doom (+3.0 combat, Evil)
  destroyedOneRing?: boolean; // Cast the One Ring into Mount Doom (+1.5 combat & fame)
  lidlessEyeMarkedTurns?: number; // Caught in the Eye of Sauron's gaze (-1.0 combat, no stealth)
  sarumanBewitchedTurns?: number; // Voice of Saruman thrall/paranoia (-1.2 combat, betrayal risk)
  whiteHandMark?: boolean; // Uruk-hai pit conscription (+1.3 combat, targeted by Ents)
  floodedPitSlowTurns?: number; // Wading through flooded Isengard Smelting Caverns (-1.0 combat, fire suppressed)
  // Haunted Castle (Dracula & Classic Monsters)
  isVampire?: boolean;
  isWerewolf?: boolean;
  werewolfTransformed?: boolean;
  vampireBloodThirst?: number; // 0..4 phases without feeding
  vampireBatEscapeUsed?: boolean; // Resets each night
  isMonsterHunter?: boolean; // Van Helsing hunter designation
  draculaThrallTurns?: number; // Mesmerized by Count Dracula
  castleCryptCurseTurns?: number; // Ancient Crypt Mummy curse
  castleFaction?: 'vampire' | 'werewolf' | 'hunter' | null;
  // Lovecraft (Eldritch Harbor of Innsmouth)
  forbiddenTomes?: number;
  eldritchWorshipper?: boolean;
  eldritchTomeTitles?: string[]; // Distinct named grimoires read
  eldritchSpell?: 'Shrivelling' | 'Wither Limb' | 'Portal Sight' | 'Hastur Whisper' | null;
  innsmouthLookStage?: number; // 0..3 Deep-One hybridization stage
  hasSilverKey?: boolean; // Mythic relic blocking Non-Euclidean Drift & sealing portals
  isMiskatonicInvestigator?: boolean; // Sane Elder-Sign / Silver-Key investigator
  tindalosMarked?: boolean; // Hunted by the Hound of Tindalos
  kingInYellowMarked?: boolean; // Spreads memetic madness on contact
  // Infernal Brimstone Hellscape
  infernalSoulDebt?: number; // 0..3 Faustian Soul Debt marks owed to Mephistopheles
  infernalPactBoon?: 'hellfire_might' | 'blood_vitality' | 'shadow_step' | null;
  infernalPactTitheDue?: number; // Phases remaining to pay blood tithe before Hellhound Debt-Collectors hunt
  infernalSinMarks?: string[]; // Active Deadly Sin Marks ('Wrath' | 'Greed' | 'Envy' | 'Pride')
  infernalHellforgedWeapon?: boolean; // Weapon tempered in Obsidian Iron Citadel Soul-Forge
  infernalSoulEmbers?: number; // 0..3 harvested soul ember charges
  infernalHasHaloShard?: boolean; // Mythic angelic relic granting fatal save & anti-demon power
  infernalHasBalrogCore?: boolean; // Mythic trophy looted from slaying Malphas the Balrog
  infernalPureSoul?: boolean; // Refused Faustian pacts / virtuous grace
  infernalDemonTouched?: boolean; // Embraced Hellfire / heatwave immunity
  infernalChainedTurns?: number; // Snared by Baelor's white-hot iron chains
  // Wizard School
  wizardHouse?: 'Gryffindor' | 'Slytherin' | 'Ravenclaw' | 'Hufflepuff';
  spellTier?: number;
  usedUnforgivable?: boolean;
  // Hades Underworld
  styxInvulnerable?: boolean;
  achillesHeel?: 'ranged' | 'fire' | 'betrayal' | 'blade';
  resurrectedByHades?: boolean;
  // Celestial Heavens
  angelStatus?: 'blessed' | 'fallen';
  // Wonderland
  sizeState?: 'tiny' | 'normal' | 'giant';
  sizeTurns?: number;
  queenBountyTarget?: boolean;
  wonderlandCheshireVanish?: boolean;
  wonderlandGrinDazed?: boolean;
  wonderlandMadnessSurge?: number;
  // USCSS Nostromo (Alien, 1979 — orbital_station)
  nostromoFacehuggerStage?: number; // 0 = clean, 1 = facehugger latched/incubating, 2 = chestburster imminent
  nostromoHasJonesy?: boolean;
  nostromoAcidBurned?: boolean;
  nostromoEscapedNarcissus?: boolean;
  // LV-426: Hadley's Hope (Aliens, 1986 — hadleys_hope)
  aliensHasMotionTracker?: boolean;
  aliensHasPowerLoader?: boolean;
  aliensCocoonedPhases?: number; // 0 = free, >0 = cocooned in Atmosphere Processor Hive awaiting rescue
  aliensRescuedCount?: number;
  aliensExtractedDropship?: boolean;
  aliensWarriorKills?: number;
  // Val Verde Jungle (Predator, 1987 — predator_jungle)
  predMudCamoPhases?: number; // 0 = exposed, >0 = cold riverbank mud shielding against thermal vision
  predHeatSignature?: number; // 0..100 threat/heat signature drawing the Jungle Hunter
  predTrapsRigged?: number; // Guerrilla deadfalls/claymores crafted by this tribute
  predThermalMaskActive?: boolean; // Salvaged Yautja Bio-Mask thermal vision bonus
  predChopperExtracted?: boolean; // Extracted via "Get to the Choppa!" Huey LZ
  predSparedByHonor?: number; // Times spared unarmed/downed by the Yautja Honor Code
  // Bouvet Island Pyramid (Alien vs. Predator, 2004 — avp_pyramid)
  avpStolePlasmacaster?: boolean; // Stole a Yautja Plasmacaster from the Sacrificial Chamber
  avpBloodedByPredator?: string | null; // Name of Youngblood Predator who Blood-Marked this tribute (truce!)
  avpHasXenoShield?: boolean; // Acid-proof Xenomorph head-shield forged during Human-Yautja truce
  avpFacehuggerStage?: number; // 0 = clean, 1 = incubating, 2 = burst imminent
  avpSealedInChamberPhases?: number; // Temporarily trapped by shifting pyramid slabs
  avpXenoKills?: number;
  avpPredatorKills?: number;
  avpElderHonored?: boolean;
  // Grimm Fairytale
  sleepingCurse?: boolean;
  frogCurse?: boolean;
  // Giant Insect Hive
  pheromoneDisguise?: boolean;
  royalJellyBoost?: number;
  hivePheromoneTurns?: number;
  hiveAlarmMarkedTurns?: number;
  hiveAlarmMarkedBy?: string;
  hiveSilkCocoonedTurns?: number;
  hiveAcidCorrodedTurns?: number;
  hiveQueenCrown?: boolean;
  hiveQueenCrownSaveUsed?: boolean;
  hiveSpiderSilkCloak?: boolean;
  hiveSilkCloakSaveUsed?: boolean;
  // Mirror Citadel
  mirrorCloneActive?: boolean;
  // Wild West / Roaring Twenties
  wantedBounty?: number;
  // Pirate Cove
  treasureMapPieces?: number;
  cursedAztecGold?: boolean;
  // Warzone
  killstreakTier?: number;
  uavActive?: boolean;
  shellshocked?: boolean;
  // Jurassic Caldera
  raptorMarked?: boolean;
  dinoEggsCount?: number;
  dinoParentAggroTurns?: number;
  dinoTarSlowedTurns?: number;
  dinoHasFlareTorch?: boolean;
  // Pleistocene Ice-Age Steppe
  iceFrostbiteStage?: number; // 0..2 cold exposure pressure
  iceCaveSheltered?: boolean;
  iceTarStuckTurns?: number;
  iceMammothIvoryUpgrade?: boolean;
  // North Pole
  naughtyScore?: number; // >0 nice, <0 naughty
  hasClockworkToySoldier?: boolean;
  clockworkToySoldierUses?: number;
  hasCursedCoal?: boolean;
  krampusMarked?: boolean;
  northPoleNiceDeeds?: number;
  northPoleNaughtyDeeds?: number;
  // Cursed Fairground
  carnivalTickets?: number;
  cursedMask?: boolean;
  zoltarTokens?: number;
  trickOrTreatCount?: number;
  carnivalRiggedWeapon?: boolean;
  fairgroundIllusionDazed?: boolean;
  // Rose-Thorn Château & Masquerade
  hasMasqueradeMask?: boolean;
  masqueradeUnmasked?: boolean;
  roseScornedFury?: boolean;
  roseBriarBleeding?: boolean;
  roseBallroomDuelsWon?: number;
  roseCupidTruceTurns?: number;
  // Emerald Leprechaun Isles
  wishesRemaining?: number;
  cursedLuck?: boolean;
  leprechaunGoldFever?: boolean;
  leprechaunFairyDazed?: boolean;
  leprechaunWishingWellBlessed?: boolean;
  // Springtime Candy & Egg Wonderland (Easter)
  easterEggsFound?: number;
  hasGoldenEgg?: boolean;
  sugarRushTurns?: number;
  sugarCrashTurns?: number;
  // Sugar-Spire Candyland Kingdom
  candylandMolassesTrapped?: boolean;
  candylandHasKingCrown?: boolean;
  candylandFrostineBuff?: number;
  candylandFrostineChilled?: boolean;
  candylandShortcutsDrawn?: number;
  // Nutcracker Toy Kingdom
  windUpTension?: number; // 0..100
  nutOverwoundTurns?: number;
  nutHasWindUpKey?: boolean;
  nutHasMouseCrown?: boolean;
  nutSugarPlumWardTurns?: number;
  nutNutcrackerAlly?: boolean;
  nutSlipperSaveUsed?: boolean;
  nutTinRegimentJoined?: boolean;
  // Dune: Arrakis
  spiceLevel?: number; // 0..100 (blue-within-blue prescience)
  hasStillsuit?: boolean;
  dunePhasesSinceSpice?: number;
  duneSpiceWithdrawal?: boolean;
  duneHasTheVoice?: boolean;
  duneIsLisanAlGaib?: boolean;
  duneHasMakerHooks?: boolean;
  duneHasThumper?: boolean;
  duneWaterRings?: number;
  duneVoiceCooldown?: number;
  duneShieldActive?: boolean;
  duneHasStilltent?: boolean;
  // Fallout: Capital Wasteland
  rads?: number; // 0..100
  isGhoulified?: boolean;
  foIsFeral?: boolean;
  foRadSickness?: boolean;
  hasPowerArmor?: boolean;
  foPowerArmorModel?: 'T-51b' | 'X-01';
  foFusionCores?: number; // Fusion Core charges powering Power Armor
  vatsReady?: boolean;
  foVatsAp?: number; // 0..100 Pip-Boy V.A.T.S. Action Points
  foBottlecaps?: number;
  foStimpaks?: number;
  foRadXTurns?: number;
  foChemBuff?: 'Jet' | 'Psycho' | 'Buffout' | null;
  foChemTurns?: number;
  foChemAddicted?: boolean;
  foStealthBoy?: boolean;
  foPerks?: string[];
  foMiniNukes?: number;
  // The Backrooms
  almondWaterCount?: number;
  noclipCount?: number;
  backroomsPanicNoclipsUsed?: number;
  backroomsHasFlashlight?: boolean;
  backroomsFiresaltCharges?: number;
  backroomsLevelKeys?: number;
  backroomsHasRoyalRation?: boolean;
  backroomsWretchStage?: number; // 0 = sane, 1 = Fraying (Pre-Wretch), 2 = Wretched
  backroomsPartygoerConverted?: boolean;
  backroomsSurvivedLevelRun?: boolean;
  backroomsEscapedFrontrooms?: boolean;
  backroomsEscapePhaseLabel?: string;
  backroomsEntityKills?: number;
  backroomsCashewMarkedPhases?: number;
  // Zelda: Hyrule
  heartContainers?: number; // extra vitality charges (0..4)
  championBlessing?: 'Mipha’s Grace' | 'Daruk’s Protection' | 'Urbosa’s Fury' | 'Revali’s Gale';
  hyruleDarukCharges?: number; // 0..3 parry/deflect charges for Daruk's Protection
  hyruleMiphaCooldown?: number; // phases until Mipha's Grace recharges
  hyruleRune?: 'Stasis+' | 'Remote Bombs' | 'Magnesis';
  hyruleFairies?: number; // Fairy-in-a-Bottle revives
  hyruleAncientArrows?: number; // rare 1-shot Ancient Arrows
  hyruleKorokSeeds?: number; // 3 seeds -> Hestu upgrade
  hyruleHestuUpgrades?: number;
  hyruleRupees?: number;
  hyruleGloom?: boolean; // Calamity Gloom locks a heart & saps combat until purged
  hyruleMasterSwordAwakened?: boolean; // true when claimed via Lost Woods Pedestal
  hyruleDragonScaleBuff?: number; // phases remaining on Sky Dragon Scale surge
  hyruleMightyBananas?: number; // phases remaining on Yiga Mighty Banana attack buff
  // Monster-Tamer Wilderness
  partnerMonster?: string;
  partnerMonsterId?: string;
  partnerMonsterElement?: string;
  partnerMonsterSecondaryElement?: string;
  partnerMonsterMechanicId?: string;
  partnerMonsterKills?: number;
  partnerStage?: number; // 1 = Base, 2 = Evolved, 3 = Final
  monsterParty?: OwnedMonster[]; // Up to 6 monsters, deployed one at a time
  monsterHistory?: MonsterHistoryEntry[]; // Complete log of every monster ever owned (including discarded/stolen/looted)
  captureOrbs?: CaptureOrbInventory;
  monstersLooted?: boolean;
  bloodBadges?: string[];
  mutagenCatalysts?: number;
  wildMonstersCaught?: number;
  legendariesCaught?: number;
  gymsDefeated?: number;
  rocketeersDefeated?: number;
  // Inside a Living Leviathan
  immuneMarked?: boolean;
  leviathanAcidBurnStacks?: number; // 0..3 progressive gastric acid burn
  leviathanHasShipRaft?: boolean; // salvaged shipwreck raft protects against Gastric Acid Abyss
  leviathanBlackPowderKegs?: number; // salvaged whaling powder kegs for Blowhole Ejection / combat
  leviathanAntibodyPhials?: number; // pheromone phials to mark rivals for the Macrophage Swarm
  leviathanNerveStimulations?: number; // nerve-cluster reflex sabotages triggered
  leviathanEjectedEscaped?: boolean;
  leviathanEscapePhaseLabel?: string;
  // Dragonspire Aerie (Dragon-Riding Biome)
  dragonWingGroundedTurns?: number; // >0 = Torn Wing / Grounded (no flight bonus/rescue until mended)
  dragonFlightSaddle?: boolean; // Reinforced Flight-Saddle (+0.9 combat, prevents unseating & wing-shear)
  dragonScaleMail?: boolean; // Dragon-Scale Flight Mail (+1.0 defense, elemental breath resistance)
  dragonSkyBolas?: number; // Weighted Sky-Bola charges to ground rival dragons
  dragonEelLures?: number; // Eel-Scent Lures to spook rival dragons or Elder Wyrm
  dragonRootDarts?: number; // Brewed Dragon-Root darts to disorient rival mounts
  dragonHatchlingWingman?: boolean; // Hatched a bonus Scrappy Hatchling wingman from a Crags egg
  dragonAlphaCrest?: boolean; // Trophy buff from slaying/challenging the Mythic Elder Dragon (+1.5 combat)
  dragonReplacementUsed?: boolean; // Replaceable mode wild drake swoop tracker
  // Kingdom of Camelot (Chivalry, Excalibur, Holy Grail, Green Knight, Morgana & Jousts)
  camelotHonor?: number; // -6..+10 (>= 3 Knight of the Round Table, <= -2 Oathbreaker)
  camelotRank?: 'squire' | 'knight' | 'oathbreaker';
  camelotHasExcalibur?: boolean;
  camelotHasScabbard?: boolean; // Excalibur's Scabbard lethal-blow ward from Lady of the Lake
  camelotScabbardUsed?: boolean;
  camelotHasGreenGirdle?: boolean; // Green Girdle lethal-blow ward from Green Knight's Beheading Game
  camelotGreenGirdleUsed?: boolean;
  camelotGrailClues?: number; // 0..2 clues toward the Holy Grail
  camelotHasGrail?: boolean; // Drank from the Holy Grail (full cure + miraculous death-save)
  camelotGrailSaveUsed?: boolean;
  camelotGrailAscended?: boolean; // Won via Grail Ascension Victory
  camelotWarhorse?: boolean; // Royal Warhorse won at Grand Jousting Lists (+1.0 / +1.4 field combat)
  camelotTournamentCrowns?: number;
  camelotProphecyTurns?: number; // Merlin's Prophetic Warning (dodges hazard/ambush or +0.9 combat)
  camelotMorganaHexTurns?: number; // Cursed by Morgana (-1.2 combat, nightshade malaise)
  camelotDarkPact?: boolean; // Accepted Morgana's Dark Bargain (+1.1 dark sorcery combat)
  camelotHuntChampion?: boolean; // Slayed the Great Questing Beast (+1.0 combat)
  // Ancient Egypt & Valley of Kings (Tomb Curses, Pantheon Blessings, Weighing of the Heart, Chariots & Regalia)
  egyptPatronGod?: 'ra' | 'anubis' | 'isis' | 'set' | null;
  egyptCurseLevel?: number; // 0..3 Pharaoh's Tomb Curse severity (cleansable at Sacred Nile Delta)
  egyptHasIsisAnkh?: boolean; // One-time Ankh of Rebirth lethal-blow save from Isis
  egyptIsisAnkhUsed?: boolean;
  egyptMaatJudgment?: 'blessed' | 'heavy_hearted' | null; // Weighing of the Heart outcome
  egyptWarChariot?: boolean; // Repaired Pharaoh's War-Chariot from Valley of Dunes
  egyptRegaliaCount?: number; // 0..3 Sacred Regalia relics collected toward Living Pharaoh
  egyptHasSolarRegalia?: boolean; // Wields the unique Solar Crook & Flail of Ra
  egyptPharaohAscended?: boolean; // Won via Living Pharaoh Ascension Victory
  egyptSphinxSolved?: boolean; // Solved the Great Sphinx's Riddle
  egyptTombsRaided?: number;
  // Sinking Luxury Ocean Liner
  hasLifejacket?: boolean;
  shipLifeboatSecured?: boolean;
  shipBulkheadTrappedTurns?: number;
  shipSosBoostTurns?: number;
  // Sunken Glass Biodome
  biodomeDivePodSecured?: boolean;
  // Microscopic Petri Dish
  biofilmArmor?: boolean;
  atpCharges?: number;
  // Haunted Autumn Moor
  moorHauntedNights?: number;
  moorCryptRaided?: boolean;
  moorTraitShifted?: boolean;
  // Abandoned Subway Network
  subwayHasFlare?: boolean;
  subwayTransitMap?: boolean;
  // Abandoned Waterpark & Pier
  arcadeTokens?: number;
  waterparkSlideEscapeUsed?: boolean;
  waterparkCameraIntelTurns?: number;
  // Alcatraz Island Penitentiary
  escapeRaftParts?: number; // 0..3
  escapeRaftUsed?: boolean; // one-time foggy-surf combat escape consumed
  contrabandItem?: string;
  alcatrazLockedDownLoc?: LocationId | null; // pinned inside cellblock for 1 phase when trapped without lockpick
  alcatrazIlluminated?: boolean; // lit up by outdoor Watchtower Searchlight (boosts rival ambush odds)
  alcatrazSolitaryNights?: number; // nights endured inside Cellblock D Solitary
  alcatrazEscaped?: boolean; // successfully broke off the Rock!
  alcatrazEscapePhaseLabel?: string;
  wonkaEscaped?: boolean; // escaped through the glass roof aboard the Great Glass Elevator!
  alcatrazGangBlock?: LocationId | null;
  // Tropical Island Paradise
  coconutCaches?: number; // fresh coconut hydration/stamina reserves
  hasFlareGun?: boolean; // salvaged shipwreck flare gun
  // Godzilla: Tokyo Kaiju Zone
  hasOrcaEmitter?: boolean;
  orcaCharges?: number;
  kaijuRelicId?: 'g_cell_regen' | 'dorsal_bone_axe' | 'mechagodzilla_plating' | 'mothra_silk_cloak';
  kaijuRelicName?: string;
  hasSeismicBeacon?: boolean;
  hasAnebSyringe?: boolean;
  radiationSicknessTurns?: number;
  mothraBlessingTurns?: number;
  biollanteTangledTurns?: number;
  kongAdrenalineTurns?: number;
  inSubwayShelter?: boolean;
  // Halo: Installation 04 Extended Gear, Dual-Wield, Grenades, Equipment, Vehicles & Power-Ups
  haloOffhandWeaponId?: string | null;
  haloGrenades?: string[]; // Single-use grenades kept alongside primary weapon
  haloEquipment?: HaloEquipmentId[]; // Single-use Halo tactical equipment (Bubble Shield, Regenerator, Power Drain, Jetpack)
  haloVehicleUid?: string | null;
  haloOvershield?: boolean;
  haloActiveCamoTurns?: number;
  haloEnemiesKilled?: number;
  haloBossesKilled?: number;
  haloVehiclesHijacked?: number;
  // Original 4 Biomes: Desert, Tundra, Jungle, Ruins
  desertHeatstrokeTurns?: number;
  desertShadeSheltered?: boolean;
  desertOasisControlTurns?: number;
  tundraWarmth?: number; // 0..100 body warmth
  tundraFrostbitten?: boolean;
  tundraSnowAmbushReady?: boolean;
  tundraTrackHunterTurns?: number;
  tundraSnowShelterTurns?: number;
  jungleInCanopy?: boolean;
  jungleVenomStage?: 0 | 1 | 2;
  jungleAntivenomCount?: number;
  jungleBiolumBlessingTurns?: number;
  ruinsHighGround?: boolean;
  ruinsGasMask?: boolean;
  ruinsTripwireSet?: boolean;
  ruinsTripwireLoc?: LocationId | null;
  ruinsVaultGearBonus?: boolean;
  // Volcanic Caldera
  volcanoSuperheatedTurns?: number; // temporary tempered weapon buff
  volcanoHasAshRespirator?: boolean;
  volcanoSulfurChokedTurns?: number;
  volcanoObsidianDurability?: number; // chips after heavy combat unless re-knapped
  // Flooded Bayou
  bayouHasSkiff?: boolean; // dugout skiff / pole-raft
  bayouSwampFeverTurns?: number;
  bayouInMossBlind?: boolean; // Spanish-moss canopy blind
  bayouBoggedDown?: boolean; // heavy armor penalty in sinking marsh
  // Subterranean Crystal Cavern
  cavernLanternDoused?: boolean; // intentionally doused lantern to hide in pitch-black
  cavernInDarkness?: boolean; // no lit lantern in pitch-black cavern
  cavernSporeBombs?: number; // hallucinogenic spore bombs
  cavernCaltropsLoc?: LocationId | null; // quartz caltrops rigged at chokepoint
  cavernFlashBlindReady?: boolean; // prismatic refraction opening strike
  // High-Altitude Alpine Peaks
  alpineHypoxia?: number; // 0..3 altitude fatigue stacks
  alpineAcclimatized?: boolean;
  alpineAcclimProgress?: number; // phases spent at high altitude
  alpineOxygenCanisters?: number;
  alpineOxygenBoostTurns?: number;
  alpineHasRopeAnchor?: boolean;
  alpineHighGround?: boolean;
  // Golden Savanna
  savannaStalking?: boolean; // crouched in tallgrass plains
  savannaScoutedTurns?: number; // climbed Sunstone Mesa / baobab lookout
  savannaBaobabTapped?: boolean;
  // Tropical Island Paradise (expanded)
  islandHasRainCatcher?: boolean;
  islandHasOutrigger?: boolean;
  islandFireCoralTurns?: number;
  islandFlareDecoyLoc?: LocationId | null;
  islandSpyglass?: boolean;
  // Fury-Road Chrome Wasteland (mad_max)
  madMaxVehicleUid?: string | null;
  madMaxGuzzolineCans?: number;
  madMaxChromeCans?: number;
  madMaxChromeFuryTurns?: number;
  madMaxRadiatorStill?: boolean;
  madMaxHasGoggles?: boolean;
  madMaxBloodBagCaptorId?: string | null;
  madMaxBloodBagCaptiveId?: string | null;
  madMaxThunderdomeWins?: number;
  madMaxDoofFrenzyTurns?: number;
  madMaxVehiclesHijacked?: number;
  madMaxNitroBoosters?: number;
  // Star Wars: Tatooine (expanded Force, Bounties, Vehicles & Gear)
  swKyberColor?: 'blue' | 'green' | 'purple' | 'yellow' | 'crimson' | 'white' | null;
  swHasKraytPearl?: boolean;
  swForcePartnerId?: string | null;
  swForcePartnerRole?: 'master' | 'padawan' | 'apprentice' | null;
  swVehicleUid?: string | null;
  swHasJetpack?: boolean;
  swJetpackRocketUsed?: boolean;
  swTrackingFobTargetId?: string | null;
  swBountyCredits?: number;
  swBeskarIngots?: number;
  swBactaCount?: number;
  swThermalDetonators?: number;
  swCarboniteFrozenTurns?: number;
  swCarboniteCaptorId?: string | null;
  swBountiesClaimed?: number;
  // Giant's House (Shrunken-Scale Survival)
  giantGrappleHook?: boolean;
  giantMatchboxRaft?: boolean;
  giantCatLure?: 'Catnip Pouch' | 'Yarn Spool' | 'Laser Pointer' | null;
  giantRcVehicle?: 'Toy RC Car' | 'Wind-Up Racer' | null;
  giantCrumbTrail?: boolean;
  giantMousetrapArmed?: boolean;
  giantElevation?: 'floor' | 'elevated';
  // Escher's Impossible Mirror Citadel
  mirrorSightCompass?: boolean;
  mirrorReflectionDecoys?: number;
  mirrorQuicksilverExposure?: number;
  mirrorSpyTargetId?: string | null;
  // Starlight Elven & Fae Wood
  faeBargainPatron?: 'Seelie Court' | 'Unseelie Court' | null;
  faeGeasActive?: boolean;
  faeGlamourTurns?: number;
  faeWaybreadCount?: number;
  faeColdIronWard?: boolean;
  // Giant Mycelium & Toadstool Forest
  mushroomSporeExposure?: number; // 0..3 escalating spore sickness / cordyceps risk
  mushroomCordycepsInfected?: boolean;
  mushroomTremorSense?: boolean;
  mushroomPuffballBombs?: number;
  mushroomGlowCap?: boolean;
  // Grimm's Fairytale Woods
  grimmRelic?: 'red_cloak' | 'glass_slipper' | 'magic_mirror_shard' | 'seven_league_boots' | null;
  grimmSleepingCurseTurns?: number;
  grimmBreadcrumbTrail?: boolean;
  grimmPondBoonActive?: boolean;
  grimmRumpelDebt?: boolean;
  // Mortal Kombat: Outworld
  mkFatalBlowReady?: boolean;
  mkFatalBlowUsed?: boolean;
  mkWinStreak?: number;
  mkHasShinnokAmulet?: boolean;
  mkHasDragonMedallion?: boolean;
  mkHasHourglassShard?: boolean;
  mkSoulsHarvested?: number;
  mkMercySparedById?: string | null;
  mkTestYourMightLevel?: number;
  // Freddy's After-Hours Pizzeria (fnaf_pizzeria)
  fnafSpringlockSuit?: boolean;
  fnafCameraIntelTurns?: number;
  fnafFlashlightCharges?: number;
  fnafVentEscapeUsed?: boolean;
  fnafDoorsLocked?: boolean;
  fnafSurvivedNights?: number;
  // Willy Wonka's Chocolate Factory (willy_wonka_factory)
  wonkaHeirFavor?: number;
  wonkaHasGobstopper?: boolean;
  wonkaRefusedSlugworth?: boolean;
  wonkaBetrayedWonka?: boolean;
  wonkaShrunken?: boolean;
  wonkaFizzyCharges?: number;
  wonkaCraftedRespirator?: boolean;
  wonkaCraftedApron?: boolean;
  // The Shifting Labyrinth (labyrinth_maze)
  labyrinthRing?: number; // 0 (Outer Courtyard) -> 4 (Minotaur's Sanctum) -> 5 (Gate of Dawn / Escaped)
  labyrinthProgress?: number; // 0..100 tracked progression through the maze
  labyrinthSectorSlot?: number; // 0..7 corridor slot for custom concentric map placement
  labyrinthHasThread?: boolean; // Ariadne's Golden Thread (protects against wall shifts & guides allies)
  labyrinthHasTorch?: boolean; // Torchlight (resists blackout & dark ambush)
  labyrinthHasSunstoneLantern?: boolean; // Permanent radiant lantern
  labyrinthHasKey?: boolean; // Sunstone Exit Sigil / Key for Gate of Dawn
  labyrinthEscaped?: boolean; // Escaped through the Gate of Dawn!
  labyrinthEscapePhaseLabel?: string;
  labyrinthRiddlesSolved?: number;
  // Cross-biome starting gimmick & environmental rule state
  avatarElement?: 'fire' | 'water' | 'earth' | 'air';
  avatarMastery?: number;
  avatarChiBlocked?: boolean;
  wizHouse?: 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';
  wizWandCore?: string;
  wizSpellPoints?: number;
  swForceSensitive?: boolean;
  swForceAlignment?: 'light' | 'dark' | 'gray';
  zeldaHeartContainers?: number;
  zeldaHasFairy?: boolean;
  zeldaRelicName?: string;
  falloutRadLevel?: number;
  falloutRadAway?: number;
  falloutHasPipBoy?: boolean;
  clockworkTension?: number;
  crossBiomeSpiceBoostTurns?: number;
  crossBiomeWonderlandSize?: number;
  crossBiomeEscapeParts?: number;
  crossBiomeWarRigName?: string;
  crossBiomeWarRigFuel?: number;
  crossBiomeGothicBloodline?: 'vampire' | 'werewolf' | 'hunter';
  crossBiomeMythicBoon?: string;
  crossBiomeStyxReviveReady?: boolean;
  crossBiomeChromeTier?: number;
  crossBiomeChromeName?: string;
  crossBiomeFairytaleRole?: string;
  crossBiomeSpringfieldQuirk?: string;
  crossBiomeStonecutterMember?: boolean;
  crossBiomeCordycepsInfected?: boolean;
  crossBiomeFloodInfected?: boolean;
}

export interface MonsterHistoryEntry {
  uid: string;
  speciesId: string;
  name: string;
  element: string;
  secondaryElement?: string;
  rarity: string;
  stage: 1 | 2 | 3;
  level: number;
  isStarter?: boolean;
  kills: number;
  status: 'active' | 'discarded' | 'stolen' | 'looted';
  acquiredWhen?: string;
  discardedWhen?: string;
  discardedFor?: string;
}

export interface BiomeUniqueItemBadge {
  label: string;
  detail?: string;
  tone?: 'amber' | 'emerald' | 'sky' | 'purple' | 'rose' | 'slate';
}

export type HaloEquipmentId = 'bubble_shield' | 'regenerator' | 'power_drain' | 'jetpack';

export type HaloSkullId =
  | 'grunt_birthday'
  | 'catch'
  | 'mythic'
  | 'famine'
  | 'black_eye'
  | 'iwhbyd'
  | 'iron'
  | 'thunderstorm';

export interface BiomeMapEntity {
  id: string;
  name: string;
  location: LocationId;
  colorHex: string;
  icon: 'ring' | 'beast' | 'ghost' | 'borg' | 'flood' | 'giant' | 'dino' | 'army' | 'clone' | 'krampus';
  detail?: string;
  /** When set, clicking this map entity opens the corresponding Tribute Card */
  tributeId?: string;
  /** When set, clicking this map entity opens the corresponding Boss / Entity Card */
  bossCard?: BossEntitySnapshot;
}

export interface BiomeSectorOverlay {
  badges: { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[];
}

export type LabyrinthAnomalyKind =
  | 'none'
  | 'wall_shift'
  | 'torch_blackout'
  | 'minotaur_roar'
  | 'catacomb_fog'
  | 'ceiling_tremor';

export interface LabyrinthMapState {
  escapeMode: 'off' | 'activated' | 'first_ends_game';
  wallShiftIndex: number; // 0..7 rotates open/sealed corridor walls visually on the concentric map
  activeAnomaly: LabyrinthAnomalyKind;
  anomalyLabel?: string;
  collapsedOuterRings: number; // 0..4 during Collapsing Labyrinth final event
  exitGateState: 'disabled' | 'sealed' | 'key_found' | 'breached';
  escapedCount: number;
  escapedNames: string[];
  keyHolderName?: string | null;
  minotaur: {
    alive: boolean;
    ring: number; // 1..4
    location: LocationId;
    hp: number;
    maxHp: number;
    kills: number;
    enraged: boolean;
    slayerName?: string | null;
    bossCard?: BossEntitySnapshot;
  };
}

export interface BiomeMapOverlayState {
  bannerTitle?: string;
  bannerDetail?: string;
  meterLabel?: string;
  meterPct?: number;
  meterTone?: 'ok' | 'warn' | 'danger';
  entities: BiomeMapEntity[];
  sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>>;
  labyrinthMapState?: LabyrinthMapState;
}

export interface ArenaBiomeSystemState {
  initialized?: boolean;
  /** Cross-biome active state for foreign threats/bosses/env rules enabled via Game Variables */
  crossBiomeBosses?: Array<{
    id: string;
    threatId: CrossBiomeThreatId;
    name: string;
    title: string;
    location: LocationId;
    hp: number;
    maxHp: number;
    alive: boolean;
    kills: number;
    accentHex: string;
  }>;
  crossBiomeEscapedIds?: string[];
  crossBiomeBreakoutStage?: number;
  crossBiomeBreakoutSucceeded?: boolean;
  crossBiomeSmithClones?: number;
  crossBiomeZombieCount?: number;
  crossBiomeXenoStage?: number;
  crossBiomeXenoCount?: number;
  crossBiomePredatorCount?: number;
  crossBiomePredatorInitialCount?: number;
  crossBiomeXenoSlainTotal?: number;
  crossBiomeRingBearerId?: string | null;
  crossBiomeWonkaTickets?: string[];
  crossBiomeFnafPower?: number;
  crossBiomeFnafDoorsLocked?: boolean;
  crossBiomeMusicBoxWind?: number;
  crossBiomeFloodStage?: number;
  crossBiomeFloodedLocations?: LocationId[];
  crossBiomeEldritchAwakening?: number;
  crossBiomeHaloFloodCount?: number;
  crossBiomeCordycepsHuskCount?: number;
  crossBiomeXenoQueenAlive?: boolean;
  // Capitol (Mockingjay) Holo Pods & Co-Op Rebellion Siege
  capitolPods?: Record<LocationId, { hidden: string[]; triggered: string[] }>;
  capitolSiegeStage?: 1 | 2 | 3 | 4 | 5;
  capitolSiegeProgress?: number; // 0..100 within current stage
  capitolDefenseIntensity?: number; // Per-game Capitol defense difficulty scalar
  capitolInitialRosterCount?: number;
  capitolSiegeCompleted?: boolean;
  capitolSiegeOutcome?: 'rebellion_victory' | 'capitol_victory' | null;
  capitolPodsCleared?: number;
  capitolPeacekeepersDefeated?: number;
  capitolMuttsSlain?: number;
  capitolTigrisFound?: boolean;
  capitolHoloSelfDestructs?: number;
  /** Accumulated squad friction from grudges & non-lethal infighting (0..100, lowers teamwork/rescues) */
  capitolSquadFriction?: number;
  capitolSquadBrawlCount?: number;
  capitolEscalatedBetrayals?: number;
  // Clockwork Archipelago (Catching Fire) 12-Hour Wheel & Rebel Breakout
  archClockHour?: number; // 1..12
  archActiveWedgeLoc?: LocationId | null;
  archActiveWedgeName?: string | null;
  archClockDecoded?: boolean;
  archWireSpoolHolderId?: string | null;
  archBreakoutStage?: number; // 0..5
  archBreakoutLeaderId?: string | null;
  archBreakoutCrewIds?: string[];
  archBreakoutSucceeded?: boolean;
  archBreakoutExtractedIds?: string[];
  archCornucopiaSpins?: number;
  archSabotageCount?: number;
  archCounterBreakoutCount?: number;
  // 10th Hunger Games (Bombed Capitol Arena)
  hg10SnakesReleased?: boolean;
  hg10SnakesLocation?: LocationId;
  hg10SnakesKills?: number;
  hg10DrGaulEnraged?: boolean;
  hg10ReaperMorgueCount?: number;
  hg10TaintedPuddleLocs?: LocationId[];
  // 50th Hunger Games (2nd Quarter Quell)
  hg50VolcanoPressure?: number;
  hg50VolcanoErupted?: boolean;
  hg50SubArenaSabotaged?: boolean;
  hg50SabotageDisruptTurns?: number;
  hg50MuttSwarmLoc?: LocationId | null;
  hg50MuttSwarmKind?: 'squirrels' | 'pink_birds' | 'butterflies' | null;
  // Orbital Station Oxygen (0..100)
  sectorOxygen?: Record<LocationId, number>;
  // Middle-Earth One Ring, Deep Noise & Kingdoms of Men
  oneRingLocation?: LocationId | null;
  oneRingHolderId?: string | null;
  nazgulLocation?: LocationId | null;
  deepNoiseMeter?: number; // 0..100 (Moria Balrog / Erebor Smaug)
  awakenedBossName?: string | null;
  awakenedBossLocation?: LocationId | null;
  // Minas Tirith: Great Gate siege, Beacons of Gondor, Witch-king
  greatGateIntegrity?: number; // 0..100 (100 intact -> 0 breached)
  beaconsLit?: boolean;
  rohirrimReliefTriggered?: boolean;
  rohirrimReliefGateHoldTurns?: number; // Suppresses Olog-hai surge when relief arrives post-breach
  witchKingLocation?: LocationId | null;
  witchKingCooldown?: number; // Phases before Witch-king can strike again
  // Edoras & Rohan: Dunharrow Oathbreaker pact & Mearas cap
  oathbreakerPactClaimed?: boolean;
  mearasClaimed?: boolean;
  // Helm's Deep: Escalating Night Siege & Culvert
  helmsDeepStage?: 1 | 2 | 3 | 4 | 5; // 1 Skirmish, 2 Ladders, 3 Breach, 4 Hornburg Last Stand, 5 Dawn Charge
  culvertFortified?: boolean;
  culvertBreached?: boolean;
  hornOfHelmSounded?: boolean;
  // Lake-town (Esgaroth): Timber integrity, spreading canal fires, Smaug & Windlance
  laketownTimberIntegrity?: Partial<Record<LocationId, number>>; // 0..100 for forest, field, lake
  laketownBurningSectors?: LocationId[];
  smaugFury?: number; // 0..100
  smaugLocation?: LocationId | null;
  smaugSlain?: boolean;
  smaugSlayerName?: string | null;
  // The Shire: Black Rider pursuit alert, Tom Bombadil rescue tracking
  shireRiderAlert?: number; // 0..100
  shireBlackRiderLocation?: LocationId | null;
  shireTomBombadilCount?: number;
  // Rivendell: Reforging Narsil & Ford of Bruinen ward
  narsilReforgeStage?: 0 | 1 | 2; // 0 = shards rest, 1 = forge kindled, 2 = Andúril reforged
  narsilReforgerName?: string | null;
  bruinenWardCooldown?: number; // 0 = ready to flood
  // Lothlórien: Dol Guldur border incursion pressure
  dolGuldurPressure?: number; // 0..100
  dolGuldurRaidLocation?: LocationId | null;
  // Mirkwood: Elf-Path feast lights & barrel escape counter
  mirkwoodBarrelEscapes?: number;
  // Erebor: The Arkenstone & Hidden Back Door
  arkenstoneHolderId?: string | null;
  arkenstoneLocation?: LocationId | null;
  ereborBackDoorFound?: boolean;
  ereborForgeCount?: number;
  ereborLastForgePhase?: number;
  // Mines of Moria: Bridge of Khazad-dûm & Chamber of Mazarbul
  khazadBridgeShattered?: boolean;
  mazarbulAmbushOccurred?: boolean;
  // Mordor: Mount Doom Ring Fate, Lidless Eye & Shelob
  oneRingDestroyed?: boolean;
  oneRingDestroyedByName?: string | null;
  lidlessEyeLocation?: LocationId | null;
  shelobSlain?: boolean;
  // Isengard: March of the Ents & River Isen Dam
  entsMarching?: boolean;
  isenDamBroken?: boolean;
  // Roaming Biome Entities
  shrekLocation?: LocationId | null;
  shrekOgreRage?: number; // 0..100 escalating swamp eviction rage
  shrekFarquaadBountyTargetId?: string | null;
  shrekDragonCalmedPhases?: number;
  giantLocation?: LocationId | null;
  giantSleeping?: boolean;
  giantWokenPhases?: number;
  giantCatLocation?: LocationId | null;
  giantCatDistractedPhases?: number;
  giantRoombaLocation?: LocationId | null;
  giantRoombaActive?: boolean;
  giantApplianceAlert?: string | null;
  giantDisposalCountdown?: number;
  giantKills?: number;
  giantCatKills?: number;
  giantRoombaKills?: number;
  // Escher's Impossible Mirror Citadel
  mirrorGravityAxis?: 'normal' | 'inverted' | 'west' | 'east';
  mirrorDoubleLocation?: LocationId | null;
  mirrorDoubleAlive?: boolean;
  mirrorDoubleHp?: number;
  mirrorDoubleMimicName?: string | null;
  mirrorDoubleKills?: number;
  mirrorPortalCooldown?: number;
  // Starlight Elven & Fae Wood
  faeWildHuntLocation?: LocationId | null;
  faeWildHuntActive?: boolean;
  faeWildHuntHp?: number;
  faeWildHuntKills?: number;
  faeCourtFavor?: 'seelie' | 'unseelie' | 'balanced';
  // Giant Mycelium & Toadstool Forest
  mushroomHuskLocation?: LocationId | null;
  mushroomHuskAlive?: boolean;
  mushroomHuskHp?: number;
  mushroomHuskCount?: number;
  mushroomHuskKills?: number;
  mushroomBioluminescence?: boolean;
  // Grimm's Fairytale Woods
  grimmWolfLocation?: LocationId | null;
  grimmWolfAlive?: boolean;
  grimmWolfHp?: number;
  grimmWolfKills?: number;
  grimmWitchLocation?: LocationId | null;
  grimmWitchAlive?: boolean;
  grimmWitchHp?: number;
  grimmWitchKills?: number;
  grimmRumpelLocation?: LocationId | null;
  grimmRumpelDeals?: number;
  trexLocation?: LocationId | null;
  mouseKingLocation?: LocationId | null;
  krampusLocation?: LocationId | null;
  krampusAlive?: boolean;
  krampusHp?: number;
  krampusEnraged?: boolean;
  krampusKills?: number;
  krampusKilledNames?: string[];
  krampusSlayerName?: string | null;
  northPoleSleighDropDone?: boolean;
  northPoleAuroraActive?: boolean;
  // Cursed Harvest Fairground Boss & Economy
  pumpkinKingLocation?: LocationId | null;
  pumpkinKingAlive?: boolean;
  pumpkinKingHp?: number;
  pumpkinKingEnraged?: boolean;
  pumpkinKingKills?: number;
  pumpkinKingKilledNames?: string[];
  pumpkinKingSlayerName?: string | null;
  fairgroundTicketsRedeemed?: number;
  // Rose-Thorn Château & Masquerade State
  roseMasqueradeNight?: boolean;
  roseDuelsHeld?: number;
  roseCupidBowClaimedById?: string | null;
  // Emerald Leprechaun Isles State & Dullahan Boss
  potOfGoldLocation?: LocationId | null;
  potOfGoldHolderId?: string | null;
  potOfGoldClaims?: number;
  leprechaunLocation?: LocationId | null;
  leprechaunCaughtCount?: number;
  dullahanLocation?: LocationId | null;
  dullahanAlive?: boolean;
  dullahanHp?: number;
  dullahanEnraged?: boolean;
  dullahanKills?: number;
  dullahanKilledNames?: string[];
  dullahanSlayerName?: string | null;
  // Springtime Candy & Egg Wonderland (Easter) State & March Hare Boss
  easterEggSectors?: LocationId[];
  goldenEggHolderId?: string | null;
  goldenEggLocation?: LocationId | null;
  goldenEggsSpawned?: number;
  easterEggsCracked?: number;
  marchHareLocation?: LocationId | null;
  marchHareAlive?: boolean;
  marchHareHp?: number;
  marchHareEnraged?: boolean;
  marchHareKills?: number;
  marchHareKilledNames?: string[];
  marchHareSlayerName?: string | null;
  // Sugar-Spire Candyland Kingdom State & Lord Licorice Boss
  kingKandyCrownHolderId?: string | null;
  lordLicoriceLocation?: LocationId | null;
  lordLicoriceAlive?: boolean;
  lordLicoriceHp?: number;
  lordLicoriceEnraged?: boolean;
  lordLicoriceKills?: number;
  lordLicoriceKilledNames?: string[];
  lordLicoriceSlayerName?: string | null;
  queenFrostineActive?: boolean;
  candylandShortcutsTriggered?: number;
  // Flood / Borg outbreak flags & Star Trek shipboard state
  borgOutbreakActive?: boolean;
  floodOutbreakActive?: boolean;
  stRedAlertBlackout?: boolean;
  stBorgAdaptedToPhasers?: boolean;
  stBorgPhaserHitsTaken?: number;
  stBorgCubeArrived?: boolean;
  stLocutusId?: string | null;
  stLocutusName?: string | null;
  stLocutusDefeated?: boolean;
  stTurboliftLockoutLoc?: LocationId | null;
  stQVisitCount?: number;
  stKlingonBoardingCount?: number;
  stTalShiarCount?: number;
  stBorgArmDrops?: number;
  stBorgRescuesCount?: number;
  stBorgEncountersCount?: number;
  stBorgCollectiveVictory?: boolean;
  // Star Trek Dynamic Deck 11 Holodeck Program State
  stHolodeckProgramId?: string | null;
  stHolodeckProgramLabel?: string | null;
  stHolodeckProgramSeries?: 'TOS' | 'TNG' | 'DS9' | 'VOY' | null;
  stHolodeckProgramBannerKey?: string | null;
  stHolodeckProgramChangedToday?: boolean;
  stHolodeckHistoryIds?: string[];
  stHolodeckSafetyOverrideBy?: string | null;
  // Haunted Castle: Classic Monster Bosses & Nocturnal State
  castleDraculaAlive?: boolean;
  castleDraculaHp?: number;
  castleDraculaLocation?: LocationId | null;
  castleDraculaCoffinLoc?: LocationId | null;
  castleDraculaKills?: number;
  castleDraculaKilledNames?: string[];
  castleDraculaSlayerName?: string | null;
  castleFrankensteinAlive?: boolean;
  castleFrankensteinHp?: number;
  castleFrankensteinLocation?: LocationId | null;
  castleFrankensteinProtectorId?: string | null;
  castleFrankensteinKills?: number;
  castleFrankensteinKilledNames?: string[];
  castleFrankensteinSlayerName?: string | null;
  castleMummyAlive?: boolean;
  castleMummyHp?: number;
  castleMummyLocation?: LocationId | null;
  castleMummyKills?: number;
  castleMummyKilledNames?: string[];
  castleMummySlayerName?: string | null;
  castleInvisibleManAlive?: boolean;
  castleInvisibleManHp?: number;
  castleInvisibleManLocation?: LocationId | null;
  castleInvisibleManKills?: number;
  castleInvisibleManKilledNames?: string[];
  castleInvisibleManSlayerName?: string | null;
  castleSiredCount?: number;
  castleCuredCount?: number;
  // Lovecraft: Active Eldritch Portals, Cosmic Awakening & Cosmic Horror Bosses
  eldritchPortals?: LocationId[];
  eldritchAwakening?: number; // 0..100 ("The Stars Are Right")
  eldritchPortalsSealed?: number;
  eldritchDagonAlive?: boolean;
  eldritchDagonHp?: number;
  eldritchDagonLocation?: LocationId | null;
  eldritchDagonKills?: number;
  eldritchDagonKilledNames?: string[];
  eldritchDagonSlayerName?: string | null;
  eldritchShoggothAlive?: boolean;
  eldritchShoggothHp?: number;
  eldritchShoggothLocation?: LocationId | null;
  eldritchShoggothKills?: number;
  eldritchShoggothKilledNames?: string[];
  eldritchShoggothSlayerName?: string | null;
  eldritchTindalosAlive?: boolean;
  eldritchTindalosHp?: number;
  eldritchTindalosLocation?: LocationId | null;
  eldritchTindalosTargetId?: string | null;
  eldritchTindalosKills?: number;
  eldritchTindalosKilledNames?: string[];
  eldritchTindalosSlayerName?: string | null;
  eldritchStarSpawnManifested?: boolean;
  eldritchStarSpawnAlive?: boolean;
  eldritchStarSpawnHp?: number;
  eldritchStarSpawnLocation?: LocationId | null;
  eldritchStarSpawnKills?: number;
  eldritchStarSpawnKilledNames?: string[];
  eldritchStarSpawnSlayerName?: string | null;
  eldritchSilverKeyHolderId?: string | null;
  // Infernal Brimstone Hellscape (Mephistopheles, Malphas Balrog, Baelor Chain-Warden, Abaddon Fallen Seraph)
  infernalMephistophelesAlive?: boolean;
  infernalMephistophelesHp?: number;
  infernalMephistophelesLocation?: LocationId | null;
  infernalMephistophelesPactsSigned?: number;
  infernalMephistophelesKills?: number;
  infernalMephistophelesKilledNames?: string[];
  infernalMephistophelesSlayerName?: string | null;
  infernalBalrogAlive?: boolean;
  infernalBalrogHp?: number;
  infernalBalrogLocation?: LocationId | null;
  infernalBalrogKills?: number;
  infernalBalrogKilledNames?: string[];
  infernalBalrogSlayerName?: string | null;
  infernalWardenAlive?: boolean;
  infernalWardenHp?: number;
  infernalWardenLocation?: LocationId | null;
  infernalWardenKills?: number;
  infernalWardenKilledNames?: string[];
  infernalWardenSlayerName?: string | null;
  infernalSeraphManifested?: boolean;
  infernalSeraphAlive?: boolean;
  infernalSeraphHp?: number;
  infernalSeraphLocation?: LocationId | null;
  infernalSeraphKills?: number;
  infernalSeraphKilledNames?: string[];
  infernalSeraphSlayerName?: string | null;
  infernalHaloShardHolderId?: string | null; // 'CONSUMED' once spent
  infernalBalrogCoreHolderId?: string | null;
  infernalCocytusFreezeActive?: boolean;
  infernalHellforgedCount?: number;
  infernalPactsBrokenCount?: number;
  // Mirror Citadel gravity orientation
  gravityDirection?: 'Normal' | 'Inverted' | 'Sideways (East)' | 'Zero-G Spiral';
  // Hades bargain tracking (once per game)
  hadesBargainClaimed?: boolean;
  // Wonderland (Queen Bounty, Vorpal Relic, Jabberwock Boss, Cheshire Cat, Mad Hatter & Card Guard)
  queenBountyTargetId?: string | null;
  queenBountiesCollected?: number;
  wonderlandVorpalHolderId?: string | null;
  wonderlandVorpalSpawned?: boolean;
  jabberwockAlive?: boolean;
  jabberwockHp?: number;
  jabberwockEnraged?: boolean;
  jabberwockLocation?: LocationId | null;
  jabberwockKills?: number;
  jabberwockKilledNames?: string[];
  jabberwockSlayerName?: string | null;
  cheshireLocation?: LocationId | null;
  cheshireRiddlesSolved?: number;
  madHatterTeaShifts?: number;
  cardSoldiersLocation?: LocationId | null;
  // Nutcracker Toy Kingdom (Seven-Headed Mouse King, Nutcracker Prince, Drosselmeyer & Sugar Plum Fairy)
  nutClockChimePhase?: 'Daylight Parlor' | 'Twilight Chime' | 'Strike of Midnight';
  mouseKingAlive?: boolean;
  mouseKingHp?: number;
  mouseKingMaxHp?: number;
  mouseKingHeadsRemaining?: number;
  mouseKingEnraged?: boolean;
  mouseKingKills?: number;
  mouseKingKilledNames?: string[];
  mouseKingSlayerName?: string | null;
  mouseKingCrownHolderId?: string | null;
  nutPrinceAlive?: boolean;
  nutPrinceRepaired?: boolean;
  nutPrinceLocation?: LocationId | null;
  nutPrinceAllyId?: string | null;
  nutPrinceMouseKills?: number;
  drosselmeyerLocation?: LocationId | null;
  drosselmeyerVisits?: number;
  sugarPlumLocation?: LocationId | null;
  sugarPlumBlessings?: number;
  claraSlipperSaves?: number;
  midnightSkirmishesCount?: number;
  tinSoldiersVictoryCount?: number;
  mouseArmyVictoryCount?: number;
  // USCSS Nostromo (Alien, 1979 — orbital_station)
  nostromoBigChapAlive?: boolean;
  nostromoBigChapHp?: number;
  nostromoBigChapMaxHp?: number;
  nostromoBigChapLocation?: LocationId | null;
  nostromoBigChapEnraged?: boolean;
  nostromoBigChapKills?: number;
  nostromoBigChapKilledNames?: string[];
  nostromoBigChapSlayerName?: string | null;
  nostromoBigChapKillMethod?: string | null;
  nostromoChestburstersSpawned?: number;
  nostromoAshAlive?: boolean;
  nostromoAshExposed?: boolean;
  nostromoAshLocation?: LocationId | null;
  nostromoAshSabotages?: number;
  nostromoAshKills?: number;
  nostromoAshKilledNames?: string[];
  nostromoAshSlayerName?: string | null;
  nostromoJonesyLocation?: LocationId | null;
  nostromoJonesyCarrierId?: string | null;
  nostromoSelfDestructPhases?: number | null;
  nostromoSelfDestructArmedBy?: string | null;
  nostromoNarcissusEscapedIds?: string[];
  nostromoHullRepairs?: number;
  // LV-426: Hadley's Hope (Aliens, 1986 — hadleys_hope)
  aliensQueenAlive?: boolean;
  aliensQueenHp?: number;
  aliensQueenMaxHp?: number;
  aliensQueenLocation?: LocationId | null;
  aliensQueenEnraged?: boolean;
  aliensQueenKills?: number;
  aliensQueenKilledNames?: string[];
  aliensQueenSlayerName?: string | null;
  aliensQueenKillMethod?: string | null;
  aliensWarriorsActive?: number;
  aliensWarriorsSlain?: number;
  aliensWarriorLocation?: LocationId | null;
  aliensWarriorKills?: number;
  aliensWarriorKilledNames?: string[];
  aliensSentryLocations?: Partial<Record<LocationId, number>>;
  aliensSentryWarriorKills?: number;
  aliensSentryTributeKills?: number;
  aliensWeldedSectors?: LocationId[];
  aliensBishopAlive?: boolean;
  aliensBishopLocation?: LocationId | null;
  aliensBishopDropshipReady?: boolean;
  aliensBurkeAlive?: boolean;
  aliensBurkeExposed?: boolean;
  aliensBurkeLocation?: LocationId | null;
  aliensBurkeSabotages?: number;
  aliensPowerLoaderHolderId?: string | null;
  aliensPowerLoaderSpawned?: boolean;
  aliensCoreInstability?: number;
  aliensMeltdownPhases?: number | null;
  aliensDropshipEscapedIds?: string[];
  aliensHiveRescues?: number;
  aliensHiveCocoonsTotal?: number;
  // Val Verde Jungle (Predator, 1987 — predator_jungle)
  predHunterAlive?: boolean;
  predHunterHp?: number;
  predHunterMaxHp?: number;
  predHunterLocation?: LocationId | null;
  predHunterCloaked?: boolean;
  predHunterUnmasked?: boolean;
  predHunterGreenBloodPhases?: number; // Glowing green blood trail revealing the Hunter
  predHunterTrophySkulls?: number;
  predHunterKilledNames?: string[];
  predHunterSlayerName?: string | null;
  predHunterKillMethod?: string | null;
  predHunterSparedCount?: number;
  predJungleTrapSectors?: Partial<Record<LocationId, number>>;
  predTrapHits?: number;
  predSelfDestructPhases?: number | null; // Ticking mini-nuke wrist bomb after Hunter is mortally wounded
  predSelfDestructLocation?: LocationId | null;
  predSelfDestructVictims?: string[];
  predChopperReady?: boolean;
  predChopperExtractedIds?: string[];
  // Bouvet Island Pyramid (Alien vs. Predator, 2004 — avp_pyramid)
  avpShiftCountdown?: number; // Phases until pyramid stone slabs grind & shift
  avpShiftCount?: number;
  avpSarcophagusCasters?: number; // Remaining unclaimed Yautja Plasmacasters in Sacrificial Chamber
  avpPredators?: Array<{
    id: 'scar' | 'celtic' | 'chopper' | 'wolf' | 'elder';
    name: string;
    alive: boolean;
    hp: number;
    maxHp: number;
    location: LocationId;
    hasPlasmacaster: boolean;
    blooded: boolean;
    tributeKills: number;
    xenoKills: number;
    killedNames: string[];
    allyTributeId: string | null;
    slayerName: string | null;
  }>;
  avpQueenAwakened?: boolean;
  avpQueenAlive?: boolean;
  avpQueenUnchained?: boolean; // Breaks chains & climbs to Frozen Whaling Station Surface ('field')
  avpQueenHp?: number;
  avpQueenMaxHp?: number;
  avpQueenLocation?: LocationId | null;
  avpQueenKills?: number;
  avpQueenKilledNames?: string[];
  avpQueenSlayerName?: string | null;
  avpGridAlive?: boolean; // Scarred Alpha Xenomorph Warrior ("Grid") hunting Predators
  avpGridHp?: number;
  avpGridMaxHp?: number;
  avpGridLocation?: LocationId | null;
  avpGridKills?: number;
  avpGridPredatorKills?: number;
  avpGridKilledNames?: string[];
  avpGridSlayerName?: string | null;
  avpWarriorsActive?: number;
  avpWarriorsSlain?: number;
  avpWarriorLocation?: LocationId | null;
  avpWarriorKills?: number;
  avpWarriorKilledNames?: string[];
  avpThreeWayClashes?: number;
  avpHumanYautjaTruces?: number;
  avpSelfDestructPhases?: number | null; // Subterranean pyramid wrist-bomb forcing escape to surface ('field')
  avpElderHonorWinnerName?: string | null;
  // Shared Native & Cross-Biome Alien vs. Predator Clash & Kill Ledger
  avpPredatorXenoKills?: number;        // Total Xenomorphs slain by Predators
  avpXenoPredatorKills?: number;        // Total Predators slain by Xenomorphs
  avpPredatorTributeKills?: number;     // Total tributes slain by Predators
  avpXenoTributeKills?: number;         // Total tributes slain by Xenomorphs
  avpTotalClashes?: number;             // Total Predator vs. Xenomorph clashes
  avpPredatorsSlainByXenos?: string[];  // Names of Predators killed by Xenomorphs
  // Springfield: Sector 7G Meltdown, Sideshow Bob, Unique Relics & Landmarks
  springfieldMeltdownPct?: number; // 0..100 Sector 7G console heat
  springfieldMeltdownSurges?: number;
  springfieldSideshowBobLoc?: LocationId | null;
  springfieldSideshowBobTargetId?: string | null;
  springfieldBobCooldownPhases?: number;
  springfieldRakeTrappedLocs?: LocationId[];
  springfieldJebediahStolen?: boolean;
  springfieldJebediahHolderId?: string | null;
  springfieldJebediahDroppedLoc?: LocationId | null;
  springfieldKrustyDollSpawned?: boolean;
  springfieldKrustyDollHolderId?: string | null;
  springfieldTreehouseNightCount?: number;
  // Mordor Mount Doom finale outcome
  mordorEndingOutcome?:
    | 'destroyed_solo'
    | 'destroyed_duo'
    | 'destroyed_struggle'
    | 'destroyed_push'
    | 'ringwraith_solo'
    | 'ringwraith_duo'
    | 'ringwraith_betrayal'
    | null;
  // The Matrix & Real-World Zion Dual-Reality Arena State
  matrixSystemThreat?: number; // 0..100 Matrix Agent/Smith escalation
  matrixSentinelThreat?: number; // 0..100 Zion Real-World Sentinel breach meter
  matrixTheOneId?: string | null;
  matrixTheOneSpawned?: boolean;
  matrixSmithRealWorldId?: string | null;
  matrixZionEmpCount?: number;
  matrixPlugPullKills?: number;
  matrixZionEventsThisPhase?: number;
  matrixZionMajorEventThisPhase?: boolean;
  // Mortal Kombat: Outworld tournament, modifiers, relics & roaming Sub-Boss
  mkDuelCount?: number;
  mkActiveLuckModifier?: 'none' | 'blood_rain' | 'ice_floor' | 'double_damage' | 'vampire_kombat' | 'exploding_corpses';
  mkBossName?: 'Goro' | 'Motaro';
  mkBossLocation?: LocationId | null;
  mkBossDefeated?: boolean;
  mkBossHp?: number;
  mkKryptLocation?: LocationId | null;
  mkKryptRaidsCount?: number;
  mkTournamentChampionId?: string | null;
  mkShinnokAmuletSpawned?: boolean;
  mkDragonMedallionSpawned?: boolean;
  mkHourglassShardSpawned?: boolean;
  // Wave 2 Biome System States
  sandwormLocation?: LocationId | null;
  wormsignLevel?: number; // 0..100 (Dune)
  duneLisanAlGaibId?: string | null;
  duneSubatomicCraterLoc?: LocationId | null;
  duneThumperLoc?: LocationId | null;
  duneThumperPlanterId?: string | null;
  duneWormRidesCount?: number;
  duneDetonationsCount?: number;
  // Fallout: Capital Wasteland System State
  foCaravanLocation?: LocationId | null;
  foBosLocation?: LocationId | null;
  foApexLocation?: LocationId | null;
  foApexName?: 'Alpha Deathclaw' | 'Super Mutant Behemoth';
  foRadStormActive?: boolean;
  foCaravanRaided?: boolean;
  foMysteriousStrangerCount?: number;
  foMiniNukesFired?: number;
  backroomsEntityLocation?: LocationId | null;
  backroomsLightingState?: 'normal' | 'flickering' | 'blackout';
  backroomsBlackoutPhasesLeft?: number;
  backroomsBlackoutCount?: number;
  backroomsMegCacheLocation?: LocationId | null;
  backroomsEntities?: Array<{
    id: 'howler' | 'smilers' | 'partygoers' | 'skin_stealer';
    name: string;
    alive: boolean;
    hp: number;
    maxHp: number;
    location: LocationId;
    kills: number;
    killedNames: string[];
    slayerName: string | null;
    respawnCooldown?: number;
  }>;
  backroomsEscapedIds?: string[];
  backroomsWretchConversions?: number;
  backroomsPartygoerConversions?: number;
  backroomsLevelRunSurvivors?: string[];
  backroomsHubVisits?: number;
  // Hyrule: Shattered Kingdom System State
  hyruleBloodMoonCount?: number;
  hyruleBloodMoonActive?: boolean;
  hyruleMasterSwordClaimedBy?: string | null;
  hyruleGuardianLocation?: LocationId | null;
  hyruleGuardianAlive?: boolean;
  hyruleLynelLocation?: LocationId | null;
  hyruleLynelAlive?: boolean;
  hyruleBeedleLocation?: LocationId | null;
  hyruleDragonName?: 'Dinraal' | 'Naydra' | 'Farosh' | null;
  hyruleDragonLocation?: LocationId | null;
  // Inside a Living Leviathan System State
  leviathanImmuneAlert?: number; // 0..100 (violence-driven)
  leviathanPrevDeathsCount?: number;
  leviathanPrevCombatEvents?: number;
  macrophageLocation?: LocationId | null;
  leviathanMacrophageHp?: number;
  leviathanMacrophageMaxHp?: number;
  leviathanMacrophageKills?: number;
  leviathanMacrophageRespawn?: number;
  leviathanBodyState?: 'cruising' | 'deep_dive' | 'surface_breach' | 'peristalsis';
  leviathanBioWeather?: 'calm' | 'mucus_drip' | 'neural_surge' | 'immune_fever' | 'gastric_fog' | 'feeding_frenzy';
  leviathanAcidLevel?: number; // 0..100
  leviathanGagProgress?: number; // 0..3 progress toward Titanic Cough / Blowhole Ejection
  leviathanTapewormAlive?: boolean;
  leviathanTapewormHp?: number;
  leviathanTapewormMaxHp?: number;
  leviathanTapewormLocation?: LocationId | null;
  leviathanTapewormKills?: number;
  leviathanTapewormSlayer?: string | null;
  leviathanLampreyLocation?: LocationId | null;
  leviathanEscapedIds?: string[];
  leviathanEscapeTriggeredBy?: string | null;
  leviathanTotalImmuneKills?: number;
  leviathanTotalAcidKills?: number;
  leviathanTotalParasiteKills?: number;
  // Dragonspire Aerie System State
  dragonElderName?: string | null;
  dragonElderAlive?: boolean;
  dragonElderHp?: number;
  dragonElderMaxHp?: number;
  dragonElderLocation?: LocationId | null;
  dragonElderKills?: number;
  dragonElderSlayer?: string | null;
  dragonElderBondedBy?: string | null;
  dragonHunterFleetLocation?: LocationId | null;
  dragonHunterFleetHp?: number;
  dragonHunterFleetMaxHp?: number;
  dragonHunterFleetRespawn?: number;
  dragonHunterFleetKills?: number;
  dragonSkyWindState?: 'steady_thermals' | 'super_thermal' | 'cliff_shear' | 'fjord_gale';
  dragonPrevDeathsCount?: number;
  dragonVengefulDragons?: Array<{
    dragonName: string;
    speciesName: string;
    dragonClass: string;
    targetKillerId: string | null;
    location: LocationId;
    turnsLeft: number;
  }>;
  dragonEggsRemaining?: number;
  dragonTotalElderKills?: number;
  dragonTotalHunterKills?: number;
  dragonTotalVengefulKills?: number;
  // Kingdom of Camelot System State
  camelotExcaliburState?: 'in_stone' | 'lady_of_lake' | 'wielded';
  camelotExcaliburHolderId?: string | null;
  camelotExcaliburScabbardClaimed?: boolean;
  camelotGrailFoundById?: string | null;
  camelotGrailAscendedIds?: string[];
  camelotGreenKnightAlive?: boolean;
  camelotGreenKnightLocation?: LocationId | null;
  camelotGreenKnightHp?: number;
  camelotGreenKnightMaxHp?: number;
  camelotGreenKnightChallengedIds?: string[];
  camelotQuestingBeastAlive?: boolean;
  camelotQuestingBeastLocation?: LocationId | null;
  camelotQuestingBeastHp?: number;
  camelotQuestingBeastMaxHp?: number;
  camelotQuestingBeastSlayer?: string | null;
  camelotBlackKnightAlive?: boolean;
  camelotBlackKnightLocation?: LocationId | null;
  camelotBlackKnightHp?: number;
  camelotBlackKnightMaxHp?: number;
  camelotBlackKnightKills?: number;
  camelotMorganaLocation?: LocationId | null;
  camelotMerlinLocation?: LocationId | null;
  camelotLastJoustDay?: number;
  camelotTotalJousts?: number;
  camelotTotalGreenKnightTrials?: number;
  camelotTotalDarkBargains?: number;
  // Ancient Egypt & Valley of Kings System State
  egyptSeason?: 'akhet_flood' | 'peret_solar' | 'shemu_plagues';
  egyptSeasonTurnCount?: number;
  egyptMummyAwakened?: boolean;
  egyptMummyAlive?: boolean;
  egyptMummyLocation?: LocationId | null;
  egyptMummyHp?: number;
  egyptMummyMaxHp?: number;
  egyptMummyKills?: number;
  egyptAmmitAlive?: boolean;
  egyptAmmitLocation?: LocationId | null;
  egyptAmmitHp?: number;
  egyptAmmitMaxHp?: number;
  egyptSphinxLocation?: LocationId | null;
  egyptSphinxRiddledIds?: string[];
  egyptWeighedHeartIds?: string[];
  egyptSolarRegaliaHolderId?: string | null;
  egyptSolarRegaliaClaimed?: boolean;
  egyptPharaohAscendedIds?: string[];
  egyptTotalTombsRaided?: number;
  egyptTotalCursesCleansed?: number;
  egyptTotalChariotsClaimed?: number;
  oceanFloodLevel?: number; // 0..100 (0-30 Boiler, 30-55 Promenade, 55-80 Ballroom, 80+ Boat Deck)
  floodedDecks?: LocationId[];
  oceanListMilestone?: number; // 0..3 (15° china slide, 30° dynamos/rockets, final stern rise)
  oceanLifeboatsRemaining?: number; // 0..3 seaworthy davit lifeboats
  oceanWirelessAlive?: boolean; // Marconi wireless room still powered
  oceanSosBroadcasted?: boolean;
  oceanBulkheadSealedLoc?: LocationId | null;
  biodomeHullIntegrity?: number; // 0..100 (Sunken Glass Biodome structural pressure gauge)
  biodomeSealedSector?: LocationId | null; // Temporary emergency bulkhead lockdown sector
  biodomePermanentSealedSector?: LocationId | null; // Permanently flooded outer sector when hull <= 30%
  biodomeDivePodUnlocked?: boolean; // Emergency surface submersible unlocked at critical hull integrity
  biodomeDivePodClaimedBy?: string | null;
  // Jurassic Caldera deep ecology
  dinoRaptorPackLoc?: LocationId | null;
  dinoNestLoc?: LocationId | null;
  dinoNestClutchesRemaining?: number;
  dinoCalderaTremorActive?: boolean;
  dinoStampedeLoc?: LocationId | null;
  // Pleistocene Ice-Age Steppe
  iceMammothHerdLoc?: LocationId | null;
  iceHearthFireLevel?: number; // 0..100 central Mammoth-Tusk hearth fire warmth
  iceHearthExtinguished?: boolean;
  iceHearthControllerId?: string | null;
  iceSmilodonDenLoc?: LocationId | null;
  swPendingDeedLogs?: LogEntry[];
  tardigradeLocation?: LocationId | null;
  pipetteTargetSector?: LocationId | null;
  // Haunted Autumn Moor
  moorBellLoc?: LocationId | null;
  // Freddy's After-Hours Pizzeria (fnaf_pizzeria)
  fnafPowerReserve?: number; // 0..100, starts each Night at 100%
  fnafPowerOutage?: boolean; // 0% power triggers Freddy Power-Outage Ambush
  fnafMusicBoxWind?: number; // 0..100, Prize Corner Music Box; 0% awakens The Puppet
  fnafDoorsLocked?: boolean; // Security Office blast doors sealed
  fnafDoorLockerId?: string | null;
  fnafAnimatronics?: {
    freddy: LocationId;
    bonnie: LocationId;
    chica: LocationId;
    foxy: LocationId;
    puppet: LocationId;
  };
  fnafAnimatronicKills?: {
    freddy: number;
    bonnie: number;
    chica: number;
    foxy: number;
    puppet: number;
    goldenFreddy: number;
  };
  fnafFoxyAggro?: number; // 0..3; escalates when unmonitored on CCTV
  fnafPuppetAwake?: boolean;
  fnafShiftCount?: number; // 6:00 AM chimes survived
  fnafSprinklerWetTurns?: number; // active moisture hazard from Kitchen Grease Fire / sprinklers
  // Willy Wonka's Chocolate Factory (willy_wonka_factory)
  wonkaLocation?: LocationId;
  wonkaElevatorLocation?: LocationId;
  wonkaActiveAnomaly?: 'steam_fog' | 'sugar_static' | 'boiler_overheat' | 'factory_blackout' | null;
  wonkaSlugworthActive?: boolean;
  wonkaOompaVerdictCount?: number;
  wonkaGobstoppersIssued?: number;
  wonkaHeirAwardedId?: string | null;
  wonkaEscapedIds?: string[];
  // The Shifting Labyrinth (labyrinth_maze)
  labyrinthWallShiftIndex?: number;
  labyrinthAnomaly?: LabyrinthAnomalyKind;
  labyrinthMinotaurRing?: number;
  labyrinthMinotaurLocation?: LocationId;
  labyrinthMinotaurHp?: number;
  labyrinthMinotaurAlive?: boolean;
  labyrinthMinotaurKills?: number;
  labyrinthMinotaurKilledNames?: string[];
  labyrinthMinotaurEnraged?: boolean;
  labyrinthMinotaurSlayerName?: string | null;
  labyrinthEscapedIds?: string[];
  labyrinthKeyHolderId?: string | null;
  labyrinthCollapsedOuterRings?: number;
  labyrinthExitUnlocked?: boolean;
  moorWispLoc?: LocationId | null;
  // Abandoned Subway Network
  subwayBlackout?: boolean;
  subwayThirdRailLive?: boolean;
  subwayGhostExpressLoc?: LocationId | null;
  // Abandoned Waterpark & Pier
  waterparkPowerOn?: boolean;
  waterparkSabotagedLoc?: LocationId | null;
  waterparkPowerSabotaged?: boolean;
  waterparkCameraHubActive?: boolean;
  waterparkCameraHubOperatorId?: string | null;
  animatronicLocation?: LocationId | null;
  searchlightLocation?: LocationId | null;
  // Alcatraz Island Penitentiary breakouts & yard control
  alcatrazEscapedIds?: string[];
  alcatrazBreakoutAttemptCount?: number;
  alcatrazSearchlightsSabotaged?: boolean;
  alcatrazGangBlockLoc?: LocationId | null;
  alcatrazGangControllerTeamId?: string | null;
  alcatrazGangControllerName?: string | null;
  // Tropical Island Paradise
  islandTidePhase?: 'Low Tide' | 'Rising Tide' | 'High Tide' | 'Monsoon Surge';
  shipwreckLooted?: boolean;
  // Monster-Tamer Wilderness Arena Tracking
  gymLeadersDefeated?: string[];
  legendariesEncounteredIds?: string[];
  legendariesCaughtIds?: string[];
  // Halo: Installation 04 Vehicles, Bosses & Flood Outbreak Escalation
  haloVehicles?: Record<string, HaloVehicleInstance>;
  cornucopiaHaloVehicles?: string[];
  haloActiveBosses?: HaloActiveBoss[];
  haloSpawnedBossIds?: string[];
  haloFloodInfestation?: Partial<Record<LocationId, number>>;
  haloFloodOutbreakStage?: 0 | 1 | 2 | 3;
  haloFloodInfectionCount?: number;
  haloInfectedTributeForms?: {
    id: string;
    tributeName: string;
    location: LocationId;
    weaponId: string;
    vehicleId?: string;
    combatScore: number;
  }[];
  haloDynamicSkull?: HaloSkullId | null;
  haloDynamicSkullPhases?: number;
  // Scorching Desert
  desertOasisLevel?: number; // 0..100
  desertOasisPoisoned?: boolean;
  desertOasisGuardianId?: string | null;
  desertOasisControllerId?: string | null;
  desertOasisControllerTeamId?: string | null;
  desertSandstormActive?: boolean;
  desertBuriedCacheLoc?: LocationId | null;
  // Frozen Tundra
  tundraGeothermalLoc?: LocationId;
  tundraIceCracked?: boolean;
  tundraAuroraActive?: boolean;
  tundraTrackedTarget?: { tributeId: string; tributeName: string; loc: LocationId } | null;
  // Tropical Jungle
  jungleFloodedLoc?: LocationId | null;
  jungleApexLocation?: LocationId | null;
  jungleApexName?: string | null;
  jungleBiolumLoc?: LocationId | null;
  // Urban Ruins
  ruinsInstability?: Record<LocationId, number>; // 0..100 per sector
  ruinsPowerRestored?: boolean;
  ruinsVaultLoc?: LocationId | null;
  ruinsSmogLoc?: LocationId | null;
  ruinsNoiseSector?: LocationId | null;
  // Volcanic Caldera
  volcanoMagmaPressure?: number; // 0..100
  volcanoActiveLavaLoc?: LocationId | null;
  volcanoSulfurLoc?: LocationId | null;
  // Flooded Bayou
  bayouWaterTable?: number; // 0..100
  bayouWispLoc?: LocationId | null;
  bayouMarshGasLoc?: LocationId | null;
  // Subterranean Crystal Cavern
  cavernResonance?: number; // 0..100 acoustic shatter buildup
  cavernEchoSector?: LocationId | null;
  // High-Altitude Alpine Peaks
  alpineAvalancheRisk?: number; // 0..100
  alpineWhiteoutActive?: boolean;
  alpineIceCaveLoc?: LocationId | null;
  // Golden Savanna
  savannaWaterHoleLevel?: number; // 0..100
  savannaHerdLoc?: LocationId | null;
  savannaVultureLoc?: LocationId | null;
  savannaBrushfireLoc?: LocationId | null;
  // Tropical Island Paradise (expanded)
  islandSponsorBeaconLoc?: LocationId | null;
  // Fury-Road Chrome Wasteland (mad_max)
  madMaxVehicles?: Record<string, MadMaxVehicleInstance>;
  madMaxGarageVehicles?: string[];
  madMaxAquaSurgeActive?: boolean;
  madMaxAquiferSabotagedTurns?: number;
  madMaxDustWallActive?: boolean;
  madMaxConvoyLoc?: LocationId | null;
  madMaxConvoyKind?: 'gas_town' | 'bullet_farm' | null;
  madMaxDoofWagonLoc?: LocationId | null;
  madMaxThunderdomeCount?: number;
  madMaxThunderdomeCooldown?: number;
  // Star Wars: Tatooine (expanded)
  swVehicles?: Record<string, StarWarsVehicleInstance>;
  swHangarVehicles?: StarWarsVehicleId[];
  swDarksaberSpawned?: boolean;
  swDarksaberHolderId?: string | null;
  swDarksaberDroppedLoc?: LocationId | null;
  swSandcrawlerLoc?: LocationId | null;
  swImperialPatrolLoc?: LocationId | null;
  swTuskenPartyLoc?: LocationId | null;
  swInquisitorLoc?: LocationId | null;
  swInquisitorHp?: number;
  swInquisitorDefeated?: boolean;
  swBountyTargetIds?: string[];
  // Giant Insect Hive (overhaul)
  hiveColonyAlert?: number;
  hiveRoyalJellyStock?: number;
  hiveWebTrapLocations?: LocationId[];
  hiveVespaAlive?: boolean;
  hiveVespaHp?: number;
  hiveVespaLocation?: LocationId;
  hiveVespaKills?: number;
  hiveVespaKilledNames?: string[];
  hiveVespaSlayerName?: string;
  hiveArachneAlive?: boolean;
  hiveArachneHp?: number;
  hiveArachneLocation?: LocationId;
  hiveArachneKills?: number;
  hiveArachneKilledNames?: string[];
  hiveArachneSlayerName?: string;
  hiveTitanusAlive?: boolean;
  hiveTitanusHp?: number;
  hiveTitanusLocation?: LocationId;
  hiveTitanusKills?: number;
  hiveTitanusKilledNames?: string[];
  hiveTitanusSlayerName?: string;
  hiveMantisAlive?: boolean;
  hiveMantisHp?: number;
  hiveMantisLocation?: LocationId;
  hiveMantisKills?: number;
  hiveMantisKilledNames?: string[];
  hiveMantisSlayerName?: string;
}

export type StarWarsVehicleId =
  | 'speeder_bike'
  | 'landspeeder'
  | 'sail_skiff'
  | 'podracer'
  | 'at_st';

export interface StarWarsVehicleInstance {
  uid: string;
  vehicleId: StarWarsVehicleId;
  location: LocationId;
  crewIds: string[];
  damagePoints: number;
  maxDamage: number;
  destroyed?: boolean;
}

export type MadMaxVehicleId =
  | 'interceptor_v8'
  | 'buzzard_buggy'
  | 'polecat_rig'
  | 'war_rig_tanker'
  | 'scrapyard_gyrocopter';

export interface MadMaxVehicleInstance {
  uid: string;
  vehicleId: MadMaxVehicleId;
  location: LocationId;
  crewIds: string[];
  damagePoints: number;
  maxDamage: number;
  fuel: number; // 0..100 Guzzoline reserve
  destroyed?: boolean;
}

export interface HaloVehicleInstance {
  uid: string;
  vehicleId: string;
  location: LocationId;
  crewIds: string[];
  damagePoints: number; // 0..2; 3 destroys the vehicle
  destroyed?: boolean;
}

export interface HaloActiveBoss {
  uid: string;
  bossId: 'prophet_of_regret' | 'guilty_spark' | 'tartarus' | 'elite_spartan_killer' | 'phantom' | 'scarab';
  name: string;
  location: LocationId;
  combatScore: number;
  alive: boolean;
  hp: number;
  maxHp: number;
}

export type CaptureOrbTier = 'snare' | 'dread' | 'apex';

export interface CaptureOrbInventory {
  snare: number; // Tier 1: Iron Snare Orb
  dread: number; // Tier 2: Dread-Lock Orb
  apex: number;  // Tier 3: Apex Vault Orb
}

export interface OwnedMonster {
  uid: string;
  speciesId: string;
  name: string;
  stage: number; // 1..species.maxStage
  maxStage: number; // 1 | 2 | 3
  level: number; // 1..20
  xp: number;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Apex' | 'Legendary';
  element: string;
  secondaryElement?: string;
  alive: boolean; // Knocked out monsters revive inside their orb at the end of each Night
  loyalty: number; // 0..100
  corrupted?: boolean; // Shadow/Mutagen enhanced (+power, lower loyalty)
  moves: string[]; // Up to 4 active moves (elemental, shared, unique signature)
  kills: number;
  origin?: 'starter' | 'wild' | 'looted' | 'stolen';
  originalOwnerName?: string;
  lootedFromName?: string;
  lootedByName?: string;
  lootedWhen?: string;
  heldItem?: 'focus_sash' | 'leftovers' | 'choice_band' | 'quick_claw' | 'eviolite';
  focusSashUsed?: boolean;
}

export type HateReasonKind =
  | 'killed_lover'
  | 'pre_game_rival'
  | 'betrayed_team'
  | 'partner_abandoned_team'
  | 'killed_ally'
  | 'unbelieved_accusation'
  | 'tattled_on_affair'
  | 'lied_about_affair'
  | 'believed_cheating_ex'
  | 'believed_affair_partner'
  | 'attempted_cheating'
  | 'friendly_fire_wound'
  | 'friendly_fire_kill'
  | 'allowed_hated_teammate'
  | 'resisted_execution';

export interface HateEntry {
  targetId: string;
  kind: HateReasonKind;
  /** Gerund clause completing "hating X for <reason>" or "out of hatred for <reason>" */
  reason: string;
  /** For unbelieved_accusation: who the whistleblower accused of cheating (so later discovery exonerates them) */
  accusedCheaterId?: string;
  accusedAffairPartnerId?: string;
  /** Day number & phase label when this grudge first started (0 for pre-game rivalries) */
  createdDay?: number;
  createdPhaseLabel?: string;
}

export interface TributeAffairStat {
  phaseLabel: string;
  withName: string;
  cheatedOnName: string;
}

export interface TributeWoundStat {
  label: string;
  inflictedBy: string;
}

export interface TributeCareerStats {
  locationChanges: number;
  highestCombatScore: number;
  highestCombatWeapon: string;
  highestCombatArmor: string;
  lowestCombatScore: number;
  lowestCombatWeapon: string;
  lowestCombatArmor: string;
  lowestCombatInjuries: string[];
  highestPopularity: number;
  totalDonationFunds: number;
  hazardsEncountered: number;
  combatFlees: number;
  sparedByNames: string[];
  foodConsumedLbs: number;
  waterConsumedGallons: number;
  maxHunger: number;
  maxThirst: number;
  receivedCriticalInjuries: string[];
  receivedWounds: TributeWoundStat[];
  receivedIllnessesAndInfections: string[];
  receivedInsanityCount: number;
  firesStarted: number;
  lightningPhaseLabel: string | null;
  affairs: TributeAffairStat[];
  successfulPersuasions: number;
  successfulPersuasionDetails: string[];
  breakupsInitiated: number;
  goodDeedsPerformed: number;
  goodDeedDetails: string[];
  badDeedsCommitted: number;
  badDeedDetails: string[];
  orgyCount?: number;
  bloodbathKills?: number;
  wonBloodbathFullLoot?: boolean;
  foughtBeforeFinale?: boolean;
  wonOutnumbered1v3Plus?: boolean;
  tributesTrapped?: number;
  poisonedWithNightlock?: boolean;
  joinedHatedTeam?: boolean;
  fullMutinyTakeover?: boolean;
  selfSacrificed?: boolean;
  starCrossedFinale?: boolean;
  inPolycule3Plus?: boolean;
  inLoverKillerRomance?: boolean;
  caughtInAffair?: boolean;
  uncaughtAffair?: boolean;
  maxSimultaneousHaters?: number;
  mercyKilledInFinalEvent?: boolean;
  killedBear?: boolean;
  killedDireWolf?: boolean;
  bloodMoonKills?: number;
  junglePredatorsSurvived?: number;
  championsEliminated?: number;
  recoveredFrom3Insanity?: boolean;
  acquiredTrident?: boolean;
  avengedLover?: boolean;
}

export type TributeBadgeId =
  | 'pacifist_victor'
  | 'bloodbath_champion'
  | 'unscathed_victor'
  | 'against_all_odds'
  | 'underdog'
  | 'back_to_back_victor'
  | 'nine_lives'
  | 'ghost_in_the_woods'
  | 'apex_predator'
  | 'reaper'
  | 'even_fight'
  | 'master_trapper'
  | 'this_tastes_funny'
  | 'silver_tongued_devil'
  | 'mastermind'
  | 'the_ultimate_price'
  | 'star_crossed'
  | 'polycule_pioneer'
  | 'forbidden_love'
  | 'life_of_the_party'
  | 'homewrecker'
  | 'super_secret_sex_scandal'
  | 'public_enemy_1'
  | 'capitol_darling'
  | 'mercy'
  | 'lightning_rod'
  | 'beast_slayer'
  | 'back_from_the_brink'
  | 'one_man_army'
  | 'king_of_the_sea'
  | 'cupid'
  | 'super_seducer'
  | 'professional_sex_haver'
  | 'genghis_khan'
  | 'scandalous'
  | 'trophy_collector'
  | 'backstabber'
  | 'the_top_1_percent'
  | 'another_one'
  | 'veteran'
  | 'patron_saint'
  | 'antichrist'
  | 'the_trophy_badge'
  | 'dumb_ways_to_die'
  | 'vengeance'
  | 'perfect_twelve'
  | 'zero_to_hero'
  | 'all_star_victor'
  | 'jungle_apex'
  | 'biome_specialist'
  | 'the_badge_badge';

export interface TributeGameBadgeStats {
  criticalInjuriesReceived: number;
  timesSpared: number;
  highestPopularity: number;
  highestCombatScore: number;
  struckByLightning: boolean;
  orgyCount: number;
  bloodbathKills: number;
  wonBloodbathFullLoot: boolean;
  foughtBeforeFinale: boolean;
  wonOutnumbered1v3Plus: boolean;
  tributesTrapped: number;
  poisonedWithNightlock: boolean;
  joinedHatedTeam: boolean;
  fullMutinyTakeover: boolean;
  selfSacrificed: boolean;
  starCrossedFinale: boolean;
  inPolycule3Plus: boolean;
  inLoverKillerRomance: boolean;
  caughtInAffair: boolean;
  uncaughtAffair: boolean;
  maxSimultaneousHaters: number;
  mercyKilledInFinalEvent: boolean;
  killedBear: boolean;
  killedDireWolf?: boolean;
  bloodMoonKills?: number;
  junglePredatorsSurvived?: number;
  trainingScore?: number;
  recoveredFrom3Insanity: boolean;
  acquiredTrident: boolean;
  avengedLover: boolean;
}

export interface GameAchievementFlags {
  noVictor?: boolean;
  starCrossedVictors?: boolean;
  doubleTragedy?: boolean;
  tragicPolycule?: boolean;
  theStandoff?: boolean;
  bloodbathDeaths?: number;
  startingTributeCount?: number;
  repeatOrgyOccurred?: boolean;
  forgiveAndForget?: boolean;
  courtroomDrama?: boolean;
  anythingForLove?: boolean;
  redWedding?: boolean;
  ultimateSacrifice?: boolean;
  friendlyFireKill?: boolean;
  davidVsGoliath?: boolean;
  nightlockEatingDeath?: boolean;
  mercyInTheMadness?: boolean;
  caughtRedHanded?: boolean;
  smiteMe?: boolean;
  herpesTransmitted?: boolean;
  loverKillerApologyAccepted?: boolean;
  cockroach?: boolean;
  bloodMoonOccurred?: boolean;
  direWolfSlain?: boolean;
  bloodMoonButcher?: boolean;
  puppetMaster?: boolean;
  isFullVictorQuell?: boolean;
  hotTogether?: boolean;
  bloodMoonBetrayal?: boolean;
  sidePiece?: boolean;
  etTuBrute?: boolean;
  againstTheElements?: boolean;
  coldBloodedSurvivor?: boolean;
  longHaul?: boolean;
  quickie?: boolean;
  karmasWrath?: boolean;
  theMockingjay?: boolean;
  naturalSelection?: boolean;
  completedBiomeId?: ArenaThemeId;
}

export interface TrophyWinner {
  tributeId: string;
  tributeName: string;
  district: number;
  headlineStat: string;
  details?: string[];
}

export interface TrophyAward {
  id: string;
  name: string;
  subtitle: string;
  winners: TrophyWinner[];
}

export interface TeamState {
  id: string;
  leaderId: string;
  memberIds: string[];
  location: LocationId;
  trap: TrapType | null;
  trapOwnerId?: string | null;
  trapDormant?: boolean;
  orgyOccurred?: boolean;
}

export interface SimulationConfig {
  eventChance: number; // 0..100 step 5 (default 10)
  randomEncounterChance: number; // 0..100 step 5 (default 10)
  tributeEncounterChance: number; // 0..100 step 5 (default 10)
  rainChance: number; // 0..100 step 5 (default 10)
  thunderstormChance: number; // 0..100 step 5 (default 25)
  weatherEventChance?: number; // 0..100 step 5 (default 10; fog, heatwave, freezing night)
  bloodMoonChance?: number; // 0..100 (default 1; night only)
  arenaThemeId?: ArenaThemeId; // resolved biome ('classic' | 'desert' | 'tundra' | 'jungle' | 'ruins')
  arenaThemeSelection?: ArenaThemeSelection; // setup selection (may be 'random')
  predatorMultiplier?: number; // 0, 0.5, 1, 1.5, 2, 3, 5 (default 1)
  trainingScoreVariance?: TrainingScoreVariance; // 'tight' | 'standard' | 'wild' (default 'standard')
  trainingRelationshipsEnabled?: boolean; // default true
  trainingInterviewsEnabled?: boolean; // default true
  biomeTwistIntensity?: BiomeTwistIntensity; // 'off' | 'standard' | 'intense' (default 'standard')
  capitolBountyOdds?: CapitolBountyOdds; // 'off' | 'low' | 'normal' | 'high' | 'frequent' (default 'normal')
  pastGameRelationshipsEnabled?: boolean; // default false (auto-enabled with Victor Quell, toggleable in any mode)
  gamemakerModeEnabled?: boolean; // default false
  preGameTrainingEnabled?: boolean; // default false
  autoScaleGearSpawns?: boolean; // when true, weaponSpawns/armorSpawns automatically scale to roster size (2/3 & 1/3)
  weaponSpawns: number; // 0..48 (default 8/16/24/32)
  armorSpawns: number; // 0..48 (default 4/8/12/16)
  noWeaponsOrArmor?: boolean; // when true, pure hand-to-hand combat (no weapons or armor anywhere)
  biomeWeaponsOnly?: boolean; // when true, strictly spawn/scavenge/donate biome-signature weapons only
  teamSizeCap: number; // 1..48 (default 6)
  romanceRateMultiplier: number; // 0, 0.5, 1..10 (default 2)
  horninessChance: number; // 0..100 step 5 (default 40)
  affairsAndPolyculesMode?: 'off' | 'affairs_only' | 'affairs_and_polycules'; // unified cheating/affairs/polycule toggle (default 'affairs_and_polycules')
  cheatingEnabled?: boolean; // legacy fallback for saved configs
  herpesEnabled: boolean; // default false
  betrayalRateMultiplier: number; // 0, 0.5, 1..10 (default 3)
  teamOddsMultiplier: number; // 0, 0.5, 1..5 (default 1)
  persuasionRateMultiplier: number; // 0.25, 0.5, 1..10 (default 1)
  hatredMechanicsEnabled?: boolean; // unified hatred persuasion penalties & betrayal odds boost (default true)
  hatePersuasionPenaltiesEnabled?: boolean; // legacy fallback
  hateBetrayalBonusEnabled?: boolean; // legacy fallback
  donationThreshold: number | null; // discrete options or null (off), default 60
  criticalInjuryStatDecreases: boolean; // default true
  criticalInjuryLimit: number | null; // 1..10 or null (unlimited), default 3
  starvationDeathEnabled: boolean; // default true
  dehydrationDeathEnabled: boolean; // default true
  healingCriticalInjuriesEnabled: boolean; // default true
  nightlockForAll: boolean; // default false
  finalEventWindowStart: number; // 1, 6, 11, ..., 46 (default depends on roster size)
  finalEventTriggerMode?: 'day' | 'tributes_6' | 'tributes_5' | 'tributes_4' | 'tributes_3';
  preGameRelationshipsEnabled?: boolean; // default false
  preGameRelations?: PreGameRelation[];
  preGameTributeTraits?: Record<string, EvolvingTraitId[]>;
  customStartingTeamsEnabled?: boolean; // default false
  customStartingTeams?: CustomStartingTeam[];
  victorQuellEnabled?: boolean; // default false — when on, all tributes must be previous victors
  activePresetId?: string; // optional selected rules preset ID
  haloSkulls?: HaloSkullId[]; // Halo: Installation 04 gameplay modifier skulls
  archipelagoMode?: 'standard' | 'breakout'; // Clockwork Archipelago: regular Quarter Quell vs Rebel Breakout escape mode
  capitolMode?: 'standard' | 'siege'; // The Capitol: regular 76th Games PvP vs Co-Op Storm President Snow's Mansion mode
  alcatrazBreakoutMode?: 'off' | 'activated' | 'first_ends_game'; // Alcatraz Island Penitentiary: No Breakouts | Breakouts Activated (additional victors) | First Breakout Ends Game
  starTrekBorgEnabled?: boolean; // Star Trek Enterprise: toggle Borg Collective outbreak on/off (default true)
  greenLanternBlackestNightEnabled?: boolean; // Green Lantern (Oa): toggle Blackest Night & Black Lanterns on/off (default true)
  greenLanternCorpsTeamsEnabled?: boolean; // Green Lantern (Oa): auto-pair same-Corps tributes onto teams at the start (default false)
  greenLanternCorpsAutoWinEnabled?: boolean; // Green Lantern (Oa): allow automatic shared victory if all remaining tributes share one Lantern Corps (default false)
  greenLanternEqualCorpsOddsEnabled?: boolean; // Green Lantern (Oa): equal starting spawn odds across all 7 Corps (still trait/stat influenced) with a unified wide starting power margin (default false)
  labyrinthEscapeMode?: 'off' | 'activated' | 'first_ends_game'; // The Shifting Labyrinth: No Escapes | Escapes Active (Game Continues) | First Escape Ends Game

  // Cross-Biome Mechanics (Toggleable in ANY Biome)
  crossBiomeGimmicks?: CrossBiomeGimmickId[];
  crossBiomeGimmickDistribution?: 'random_one' | 'stack_all' | 'include_normals';
  crossBiomePowerBalance?: 'balanced' | 'lore_chaos';
  crossBiomeGearBalance?: 'balanced' | 'canon';
  crossBiomeThreatScaling?: 'balanced' | 'canon';
  crossBiomeThreats?: CrossBiomeThreatId[];
  crossBiomeEnvRules?: CrossBiomeEnvRuleId[];
  crossBiomeWeaponPools?: string[];
  crossBiomeBossClashFrequency?: 'rare' | 'standard' | 'brawl';
  crossBiomeThreatTiming?: 'day_one' | 'gradual' | 'mid_game';
  bloodMoonOverride?: 'default' | 'off' | 'very_rare' | 'rare' | 'frequent' | 'eternal';

  // Expanded Base-Game Variables
  combatLethality?: 'low' | 'normal' | 'brutal';
  spareRate?: 'off' | 'low' | 'normal' | 'high';
  feastFrequency?: 'off' | 'normal' | 'frequent';
  trapsAndAmbushes?: 'off' | 'normal' | 'high';
  podiumMinesEnabled?: boolean;
  treeStandoffsAndRaidsEnabled?: boolean;
  infectionBleedingSeverity?: 'off' | 'mild' | 'normal' | 'lethal';
  insanityRate?: 'off' | 'low' | 'normal' | 'high';
  moralityShiftsEnabled?: boolean;
  dynamicDramaRate?: 'off' | 'normal' | 'high';
  vengeanceAndOathsRate?: 'off' | 'normal' | 'high';
  secretAffairsAndPolyculesEnabled?: boolean;
  lifeDebtsAndSacrificesEnabled?: boolean;
  teamMutiniesEnabled?: boolean;
  autoDistrictTeamsMode?: 'off' | 'start_paired' | 'permanent';
  sameDistrictFinalTwoRule?: 'standard' | 'always_honored' | 'never_allowed';
  allSameTeamAutoWin?: boolean;

  // Star Wars Biome Options
  starWarsStartingForceMode?: 'none' | 'some' | 'all';

  // Giant's House Biome Options
  giantHouseGiantRoutine?: boolean;
  giantHouseHousecatEnabled?: boolean;
  giantHouseRoombaEnabled?: boolean;
  giantHouseApplianceChaos?: boolean;

  // Escape-to-Win & Individual Biome-Specific Options
  requireEscapeToWin?: boolean; // Alcatraz & Shifting Labyrinth: non-escaped survivors after Final Event stay Alive but are NOT Victors
  xmenFactionTeamsEnabled?: boolean; // X-Men Mansion: Xavier's School vs Brotherhood starting teams
  xmenFactionAutoWinEnabled?: boolean; // X-Men Mansion: shared victory if all survivors belong to one faction
  xmenSentinelCrisisEnabled?: boolean; // X-Men Mansion: toggle Sentinel Crisis & Master Mold (default true)
  batmanNoKillArkhamEnabled?: boolean; // Batman Gotham: toggle No-Kill / Arkham Capture rule (default true)
  batmanLazarusPitEnabled?: boolean; // Batman Gotham: toggle Lazarus Pit revivals (default true)
  batmanPowerGrounding?: 'include_meta' | 'grounded_only'; // Batman Gotham: Include Metahumans vs Grounded Gadgets/Martial Arts Only
  comicAlignmentTeamsEnabled?: boolean; // Marvel / DC / Spider-Man: Hero vs Villain starting faction teams
  comicSecretIdentityEnabled?: boolean; // Marvel / DC / Spider-Man: toggle Secret Identity exposure drama (default true)
  comicRookieTierMode?: 'standard' | 'serious_only' | 'all_underdogs'; // Marvel / DC / Spider-Man: power tier filter
  wizardHouseTeamsEnabled?: boolean; // Wizard School: 4 House starting teams
  wizardHouseAutoWinEnabled?: boolean; // Wizard School: shared victory when all remaining wizards share one House
  wizardUnforgivableCursesEnabled?: boolean; // Wizard School: toggle Unforgivable Curses (default true)
  elementalNationTeamsEnabled?: boolean; // Elemental Kingdom: Nation starting teams
  elementalNationAutoWinEnabled?: boolean; // Elemental Kingdom: shared victory when all remaining tributes share one Nation
  elementalAvatarCycleEnabled?: boolean; // Elemental Kingdom: toggle Avatar & Avatar State awakening (default true)
  elementalChiBlockersEnabled?: boolean; // Elemental Kingdom: toggle Chi-Blocking non-bender specialists (default true)
  godzillaKaijuEra?: 'all' | 'classic_toho' | 'monsterverse'; // Godzilla Tokyo: Kaiju roster era filter
  godzillaAlignment?: 'neutral' | 'protector' | 'destroyer'; // Godzilla Tokyo: Godzilla behavior alignment
  godzillaMeltdownEnabled?: boolean; // Godzilla Tokyo: toggle Burning Godzilla Nuclear Meltdown finale (default true)
  arcticStartingThingCount?: 'random' | '1' | '2' | '3'; // Outpost 31: starting assimilated Thing count
  arcticBloodTestLedgerEnabled?: boolean; // Outpost 31: toggle copper-wire Blood Test & suspicion ledger (default true)
  companionStartingTier?: 'mixed' | 'hatchlings' | 'apex'; // Dragon Rider & Monster Tamer: starting companion tier
  companionMortalityMode?: 'bond_linked' | 'nuzlocke' | 'replaceable'; // Dragon Rider & Monster Tamer: companion loss impact
  companionLegendaryEncountersEnabled?: boolean; // Dragon Rider & Monster Tamer: toggle Elder Dragon / Mythic encounters (default true)
  xenoStartingHostEnabled?: boolean; // Alien / Aliens / AvP: start with a hidden Chestburster host
  yautjaHonorCode?: 'strict' | 'bad_blood'; // Predator / AvP: Strict Honor Code vs Bad Blood
  xenoQueenPresentEnabled?: boolean; // Aliens / AvP: toggle Xenomorph Queen boss (default true)
  duneProphecyEnabled?: boolean; // Dune Arrakis: toggle Kwisatz Haderach / Prophecy Awakening (default true)
  duneSandwormRidingEnabled?: boolean; // Dune Arrakis: toggle Sandworm Riding (default true)
  falloutGhoulificationEnabled?: boolean; // Fallout Wasteland: toggle radiation Ghoulification (default true)
  falloutPowerArmorEnabled?: boolean; // Fallout Wasteland: toggle Brotherhood Power Armor drops (default true)
  lotrOneRingEnabled?: boolean; // Lord of the Rings biomes: toggle the One Ring (default true)
  lotrFellowshipModeEnabled?: boolean; // Lord of the Rings biomes: Good tributes start allied as a Fellowship
  mushroomCordycepsHusksEnabled?: boolean; // Giant Mycelium: toggle roaming Cordyceps Spore-Husks (default true)
  // Transylvanian Haunted Castle Options
  hauntedCastleCurseMode?: 'organic' | 'patient_zero' | 'factions'; // Starting curse distribution
  hauntedCastleBossesEnabled?: boolean; // Toggle Count Dracula, Frankenstein's Monster, Crypt Mummy & Invisible Man (default true)
  hauntedCastleEternalMidnight?: boolean; // Permanent gothic night (no daytime sunlight burn)
  hauntedCastleFactionAutoWinEnabled?: boolean; // In Gothic Factions mode, shared victory if only one faction remains
  // Eldritch Harbor of Innsmouth Options
  lovecraftCultAutoWinEnabled?: boolean; // Old One Cultists auto-ally & shared Cultist Ascension victory
  lovecraftInnsmouthLookEnabled?: boolean; // Toggle 3-stage Innsmouth Look Deep-One hybridization (default true)
  lovecraftAwakeningEnabled?: boolean; // Toggle Cosmic Awakening meter & Star-Spawn manifestation (default true)
  lovecraftSanityRate?: 'standard' | 'relentless'; // Cosmic sanity erosion intensity
  // Infernal Brimstone Hellscape Options
  infernalPactMode?: 'standard' | 'aggressive' | 'off'; // Mephistopheles Faustian Pact intensity
  infernalBossesEnabled?: boolean; // Toggle Mephistopheles, Malphas Balrog, Baelor Chain-Warden & Abaddon (default true)
  infernalStartMode?: 'organic' | 'seeded_paths'; // Organic vs seeded Demon-Touched & Relic-Bearing Slayers
  infernalNinthCircleFreezeEnabled?: boolean; // Optional rare Cocytus Frost-Rift freeze twist (default false)
  // Giant Insect Hive Options
  hiveAlertIntensity?: 'standard' | 'frenzy' | 'calm'; // Colony Alert escalation speed & patrol intensity
  hiveBossesEnabled?: boolean; // Toggle Vespa, Arachne, Titanus & Orchid-Mantis Apex (default true)
  hiveRoyalJellyMode?: 'capped' | 'uncapped'; // Capped 3-Stage Evolution vs Uncapped Chaos stacking
  hiveSilkCocoonTrapsEnabled?: boolean; // Toggle Silk-Cocoon snares & ally rescues in Webbed Grove (default true)
  // FNAF Pizzeria Custom Night AI Threat Levels (0 = Off, 10 = Standard, 20 = Nightmare) & Pizzeria Modifiers
  fnafCustomNightLevels?: FnafCustomNightLevels;
  fnafPowerGenerosity?: 'tight' | 'standard' | 'backup_generator';
  fnafSpringlockRisk?: 'safe' | 'standard' | 'hair_trigger';
  fnafMusicBoxDrainSpeed?: 'forgiving' | 'standard' | 'relentless';
  // Star Wars (Tatooine) Expanded Modifiers
  starWarsDarkSideRate?: 'off' | 'standard' | 'high';
  starWarsFactionTeamsEnabled?: boolean;
  starWarsFactionAutoWinEnabled?: boolean;
  starWarsBountyThreat?: 'off' | 'standard' | 'brutal';
  // Star Trek (U.S.S. Enterprise) Expanded Modifiers
  starTrekBorgSpeed?: 'slow' | 'standard' | 'rapid';
  starTrekBorgAutoWinEnabled?: boolean;
  starTrekHolodeckSafety?: 'on' | 'glitching' | 'off';
  starTrekRedshirtCurseEnabled?: boolean;
  // The Matrix Expanded Modifiers
  matrixSmithSpreadSpeed?: 'off' | 'slow' | 'standard' | 'pandemic';
  matrixAwakeningRate?: 'rare' | 'standard' | 'high';
  matrixZionEscapeEnabled?: boolean;
  // Alien / Predator / AvP Expanded Modifiers
  xenoSwarmScaling?: 'lone_stalker' | 'standard' | 'swarm_overrun';
  predatorPackSize?: 'lone_hunter' | 'standard' | 'clan_hunt';
  xenoFacehuggerSpeed?: 'slow' | 'standard' | 'fast';
  nostromoSelfDestructMode?: 'off' | 'standard' | 'early';
  // Mortal Kombat: Outworld Expanded Modifiers
  mkFatalityLethality?: 'standard' | 'klassic_brutal';
  mkTournamentDuelBiasEnabled?: boolean;
  mkShokanChampionsEnabled?: boolean;
  // Halo: Installation 04 Expanded Modifiers
  haloFloodIntensity?: 'off' | 'standard' | 'overrun';
  haloFactionTeamsEnabled?: boolean;
  haloFactionAutoWinEnabled?: boolean;
  // Mad Max Wasteland Expanded Modifiers
  madMaxGuzzolineScarcity?: 'abundant' | 'standard' | 'dry';
  madMaxConvoyChaos?: 'standard' | 'fury_road';
  // Willy Wonka's Chocolate Factory Expanded Modifiers
  wonkaTicketEscapeMode?: 'buff_only' | 'escape_victor';
  wonkaTrapTone?: 'whimsical' | 'dark_lethal';
  // Wonderland & Candyland Expanded Modifiers
  wonderlandPotionChaos?: 'off' | 'standard' | 'chaotic';
  wonderlandBossAggression?: 'off' | 'standard' | 'tyrant';
  candylandBossAggression?: 'off' | 'standard' | 'tyrant';
  // Clockwork Archipelago & The Capitol Expanded Modifiers
  archipelagoWedgeSpeed?: 'slow' | 'standard' | 'overload';
  capitolPodDensity?: 'low' | 'standard' | 'gauntlet';
  // Hyrule / Backrooms / Sinking Liner / Shrek / Springfield Expanded Modifiers
  hyruleBloodMoonRespawnEnabled?: boolean;
  hyruleTriforceSpawnRate?: 'rare' | 'standard' | 'abundant';
  backroomsSanityRate?: 'forgiving' | 'standard' | 'relentless';
  backroomsEntityDensity?: 'low' | 'standard' | 'swarm';
  backroomsLevelShiftRate?: 'low' | 'standard' | 'frequent';
  backroomsBlackoutsEnabled?: boolean;
  backroomsEscapeMode?: 'off' | 'activated' | 'first_ends_game';
  backroomsSubLevelsEnabled?: boolean;
  backroomsTransformationsEnabled?: boolean;
  backroomsEntityCast?: 'howler_only' | 'full_cast';
  sinkingLinerSpeed?: 'slow' | 'standard' | 'rapid';
  sinkingLinerLifeboatCap?: 1 | 2 | 4;
  shrekDragonBossEnabled?: boolean;
  shrekFairyDealsEnabled?: boolean;
  springfieldMeltdownTimer?: 'off' | 'standard' | 'critical';
  springfieldStonecuttersEnabled?: boolean;
  // Inside a Living Leviathan Modifiers
  leviathanImmuneSensitivity?: 'calm' | 'standard' | 'hyperactive';
  leviathanBodyCycleMode?: 'standard' | 'turbulent';
  leviathanAcidTideMode?: 'standard' | 'rising_surge';
  leviathanEscapeMode?: 'off' | 'activated' | 'first_ends_game';
  leviathanParasiteBossesEnabled?: boolean;
  // Dragonspire Aerie Modifiers
  dragonElderBossMode?: 'off' | 'roaming_alpha' | 'nest_queen_siege';
  dragonHunterFleetEnabled?: boolean;
  dragonWingInjuryEnabled?: boolean;
  dragonRiderlessFate?: 'depart' | 'vengeful_feral' | 'rebondable';
  dragonHatcheryEggsEnabled?: boolean;
  // Kingdom of Camelot Modifiers
  camelotChivalryEnabled?: boolean;
  camelotExcaliburEnabled?: boolean;
  camelotGrailMode?: 'off' | 'relic_boon' | 'ascension_win';
  camelotRoamingBossesEnabled?: boolean;
  camelotMorganaSorceryEnabled?: boolean;
  camelotJoustsEnabled?: boolean;
  // Ancient Egypt & Valley of Kings Modifiers
  egyptTombCurseEnabled?: boolean;
  egyptPantheonEnabled?: boolean;
  egyptSphinxAndMummyEnabled?: boolean;
  egyptWeighingHeartEnabled?: boolean;
  egyptNileCycleEnabled?: boolean;
  egyptPharaohRegaliaMode?: 'off' | 'relic_boon' | 'ascension_win';
}

export interface FnafCustomNightLevels {
  freddy: number;
  bonnie: number;
  chica: number;
  foxy: number;
  puppet: number;
  goldenFreddy: number;
}

export interface AvpClashReport {
  active: boolean;
  isCrossBiome: boolean;
  predatorXenoKills: number;
  xenoPredatorKills: number;
  predatorTributeKills: number;
  xenoTributeKills: number;
  totalClashes: number;
  predatorsRemaining: number;
  predatorsTotal: number;
  xenosRemaining: number;
  xenosTotalSlain: number;
  predatorNamesSlainByXenos: string[];
}

export type CrossBiomeGimmickId =
  | 'marvel_powers'
  | 'dc_powers'
  | 'xmen_mutants'
  | 'spider_verse'
  | 'batman_tech'
  | 'mortal_kombat'
  | 'lantern_rings'
  | 'monster_tamer'
  | 'dragon_rider'
  | 'elemental_bending'
  | 'wizard_spells'
  | 'star_wars_force'
  | 'matrix_awakened'
  | 'starfleet_division'
  | 'hyrule_hero'
  | 'halo_spartan'
  | 'fallout_vault'
  | 'mad_max_vehicles'
  | 'gothic_bloodlines'
  | 'mythic_pantheon'
  | 'cyberpunk_chrome'
  | 'fairytale_archetypes'
  | 'springfield_chaos'
  | 'camelot_chivalry'
  | 'egypt_pantheon';

export type CrossBiomeThreatId =
  | 'the_thing'
  | 'borg_collective'
  | 'blackest_night'
  | 'agent_smith_virus'
  | 'xenomorph_hive'
  | 'xeno_queen_boss'
  | 'zombie_horde'
  | 'godzilla_kaiju'
  | 'predator_hunter'
  | 'mouse_king'
  | 'one_ring_sauron'
  | 'sandworms'
  | 'fnaf_animatronics'
  | 'minotaur_hunter'
  | 'wonderland_bosses'
  | 'candyland_bosses'
  | 'wonka_golden_tickets'
  | 'giant_housecat'
  | 'giant_roomba'
  | 'arch_demon_balrog'
  | 'brood_mother_queen'
  | 'comic_crisis_bosses'
  | 'gothic_monsters'
  | 'eldritch_awakening'
  | 'halo_flood_outbreak'
  | 'backrooms_entities'
  | 'fairytale_dragon'
  | 'leviathan_immune_swarm'
  | 'dragon_elder_wyrm'
  | 'dragon_hunter_fleet'
  | 'camelot_knights_boss'
  | 'egypt_mummy_ammit_boss';

export type CrossBiomeEnvRuleId =
  | 'fallout_radiation'
  | 'dune_spice_water'
  | 'clockwork_mainsprings'
  | 'candyland_shortcuts'
  | 'wonderland_potions'
  | 'capitol_pods'
  | 'escape_gate'
  | 'rebel_breakout'
  | 'giant_appliance_chaos'
  | 'gothic_curses'
  | 'eldritch_portals'
  | 'faustian_pacts'
  | 'hive_swarm_patrols'
  | 'fnaf_power_and_doors'
  | 'fnaf_music_box'
  | 'sinking_floodwaters'
  | 'backrooms_noclip'
  | 'holodeck_glitches'
  | 'cordyceps_spores'
  | 'poison_paradise'
  | 'leviathan_gastric_peristalsis'
  | 'dragon_sky_thermals'
  | 'camelot_relic_quest'
  | 'egypt_plagues_tombs';

export interface BiomeModeDefaultVars {
  finalEventWindowStart: number;
  eventChance: number;
  randomEncounterChance: number;
  tributeEncounterChance: number;
}

/**
 * Returns the recommended editable Game Rules variables for a given biome and biome mode,
 * so the setup UI immediately reflects biome-specific defaults while still letting users override them.
 */
export function getBiomeModeDefaultVars(
  arenaThemeId: ArenaThemeSelection | undefined,
  options?: {
    tributesPerDistrict?: TributesPerDistrict;
    archipelagoMode?: 'standard' | 'breakout';
  }
): BiomeModeDefaultVars {
  const tpd = options?.tributesPerDistrict ?? 2;
  const base: BiomeModeDefaultVars = {
    finalEventWindowStart: getDefaultFinalEventWindowStart(tpd),
    eventChance: 10,
    randomEncounterChance: 10,
    tributeEncounterChance: 10,
  };
  if (arenaThemeId === 'archipelago' && (options?.archipelagoMode ?? 'breakout') === 'breakout') {
    return {
      finalEventWindowStart: 6,
      eventChance: 20,
      randomEncounterChance: 20,
      tributeEncounterChance: 15,
    };
  }
  if (arenaThemeId === 'fnaf_pizzeria') {
    return {
      finalEventWindowStart: 6,
      eventChance: 10,
      randomEncounterChance: 10,
      tributeEncounterChance: 10,
    };
  }
  return base;
}

export type TributesPerDistrict = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export function getDefaultWeaponSpawns(tributesPerDistrict: TributesPerDistrict): number {
  return tributesPerDistrict * 8;
}

export function getDefaultArmorSpawns(tributesPerDistrict: TributesPerDistrict): number {
  return tributesPerDistrict * 4;
}

export function getDefaultTeamSizeCap(tributesPerDistrict: TributesPerDistrict): number {
  if (tributesPerDistrict === 5) return 8;
  if (tributesPerDistrict === 6) return 9;
  if (tributesPerDistrict === 7) return 11;
  if (tributesPerDistrict === 8) return 12;
  return 6;
}

export function getDefaultFinalEventWindowStart(
  _tributesPerDistrict: TributesPerDistrict
): number {
  return 16;
}

export function getDefaultDonationThreshold(
  tributesPerDistrict: TributesPerDistrict = 2,
  preGameTrainingEnabled = false
): number {
  const base =
    tributesPerDistrict >= 7 ? 80 : tributesPerDistrict >= 4 ? 70 : 60;
  return preGameTrainingEnabled ? base + 40 : base;
}

export function getDefaultSimulationConfig(
  tributesPerDistrict: TributesPerDistrict = 2
): SimulationConfig {
  return {
    eventChance: 10,
    randomEncounterChance: 10,
    tributeEncounterChance: 10,
    rainChance: 10,
    thunderstormChance: 25,
    weatherEventChance: 10,
    arenaThemeId: 'classic',
    arenaThemeSelection: 'classic',
    predatorMultiplier: 1,
    trainingScoreVariance: 'standard',
    trainingRelationshipsEnabled: true,
    trainingInterviewsEnabled: true,
    biomeTwistIntensity: 'standard',
    capitolBountyOdds: 'normal',
    pastGameRelationshipsEnabled: false,
    victorQuellEnabled: false,
    gamemakerModeEnabled: false,
    preGameTrainingEnabled: false,
    autoScaleGearSpawns: true,
    weaponSpawns: getDefaultWeaponSpawns(tributesPerDistrict),
    armorSpawns: getDefaultArmorSpawns(tributesPerDistrict),
    noWeaponsOrArmor: false,
    biomeWeaponsOnly: false,
    teamSizeCap: getDefaultTeamSizeCap(tributesPerDistrict),
    romanceRateMultiplier: 2,
    horninessChance: 40,
    affairsAndPolyculesMode: 'affairs_and_polycules',
    herpesEnabled: false,
    betrayalRateMultiplier: 3,
    teamOddsMultiplier: 1,
    persuasionRateMultiplier: 1,
    hatredMechanicsEnabled: true,
    donationThreshold: getDefaultDonationThreshold(tributesPerDistrict, false),
    criticalInjuryStatDecreases: true,
    criticalInjuryLimit: 3,
    starvationDeathEnabled: true,
    dehydrationDeathEnabled: true,
    healingCriticalInjuriesEnabled: true,
    nightlockForAll: false,
    finalEventWindowStart: getDefaultFinalEventWindowStart(tributesPerDistrict),
    finalEventTriggerMode: 'day',
    preGameRelationshipsEnabled: false,
    preGameRelations: [],
    preGameTributeTraits: {},
    customStartingTeamsEnabled: false,
    customStartingTeams: [],
    haloSkulls: [],
    archipelagoMode: 'breakout',
    capitolMode: 'siege',
    alcatrazBreakoutMode: 'activated',
    greenLanternBlackestNightEnabled: true,
    greenLanternCorpsTeamsEnabled: false,
    greenLanternEqualCorpsOddsEnabled: false,
    crossBiomeGimmicks: [],
    crossBiomeGimmickDistribution: 'random_one',
    crossBiomePowerBalance: 'balanced',
    crossBiomeGearBalance: 'balanced',
    crossBiomeThreatScaling: 'balanced',
    crossBiomeThreats: [],
    crossBiomeEnvRules: [],
    crossBiomeWeaponPools: [],
    crossBiomeBossClashFrequency: 'standard',
    crossBiomeThreatTiming: 'gradual',
    bloodMoonOverride: 'very_rare',
    combatLethality: 'normal',
    spareRate: 'normal',
    feastFrequency: 'normal',
    trapsAndAmbushes: 'normal',
    podiumMinesEnabled: true,
    treeStandoffsAndRaidsEnabled: true,
    infectionBleedingSeverity: 'normal',
    insanityRate: 'normal',
    moralityShiftsEnabled: true,
    dynamicDramaRate: 'normal',
    vengeanceAndOathsRate: 'normal',
    lifeDebtsAndSacrificesEnabled: true,
    teamMutiniesEnabled: true,
    autoDistrictTeamsMode: 'off',
    sameDistrictFinalTwoRule: 'standard',
    allSameTeamAutoWin: false,
    starWarsStartingForceMode: 'none',
    giantHouseGiantRoutine: true,
    giantHouseHousecatEnabled: true,
    giantHouseRoombaEnabled: true,
    giantHouseApplianceChaos: true,
    requireEscapeToWin: false,
    xmenFactionTeamsEnabled: false,
    xmenSentinelCrisisEnabled: true,
    batmanNoKillArkhamEnabled: true,
    batmanLazarusPitEnabled: true,
    batmanPowerGrounding: 'include_meta',
    comicAlignmentTeamsEnabled: false,
    comicSecretIdentityEnabled: true,
    comicRookieTierMode: 'standard',
    wizardHouseTeamsEnabled: false,
    wizardUnforgivableCursesEnabled: true,
    elementalNationTeamsEnabled: false,
    elementalAvatarCycleEnabled: true,
    elementalChiBlockersEnabled: true,
    godzillaKaijuEra: 'all',
    godzillaAlignment: 'neutral',
    godzillaMeltdownEnabled: true,
    arcticStartingThingCount: 'random',
    arcticBloodTestLedgerEnabled: true,
    companionStartingTier: 'mixed',
    companionMortalityMode: 'bond_linked',
    companionLegendaryEncountersEnabled: true,
    xenoStartingHostEnabled: false,
    yautjaHonorCode: 'strict',
    xenoQueenPresentEnabled: true,
    duneProphecyEnabled: true,
    duneSandwormRidingEnabled: true,
    falloutGhoulificationEnabled: true,
    falloutPowerArmorEnabled: true,
    lotrOneRingEnabled: true,
    lotrFellowshipModeEnabled: false,
    mushroomCordycepsHusksEnabled: true,
    hauntedCastleCurseMode: 'organic',
    hauntedCastleBossesEnabled: true,
    hauntedCastleEternalMidnight: false,
    lovecraftCultAutoWinEnabled: false,
    lovecraftInnsmouthLookEnabled: true,
    lovecraftAwakeningEnabled: true,
    lovecraftSanityRate: 'standard',
    infernalPactMode: 'standard',
    infernalBossesEnabled: true,
    infernalStartMode: 'organic',
    infernalNinthCircleFreezeEnabled: false,
    hiveAlertIntensity: 'standard',
    hiveBossesEnabled: true,
    hiveRoyalJellyMode: 'capped',
    hiveSilkCocoonTrapsEnabled: true,
    fnafCustomNightLevels: {
      freddy: 10,
      bonnie: 10,
      chica: 10,
      foxy: 10,
      puppet: 10,
      goldenFreddy: 10,
    },
    fnafPowerGenerosity: 'standard',
    fnafSpringlockRisk: 'standard',
    fnafMusicBoxDrainSpeed: 'standard',
    starWarsDarkSideRate: 'standard',
    starWarsFactionTeamsEnabled: false,
    starWarsBountyThreat: 'standard',
    starTrekBorgSpeed: 'standard',
    starTrekBorgAutoWinEnabled: false,
    starTrekHolodeckSafety: 'glitching',
    starTrekRedshirtCurseEnabled: true,
    matrixSmithSpreadSpeed: 'standard',
    matrixAwakeningRate: 'standard',
    matrixZionEscapeEnabled: true,
    xenoSwarmScaling: 'standard',
    predatorPackSize: 'standard',
    xenoFacehuggerSpeed: 'standard',
    nostromoSelfDestructMode: 'standard',
    mkFatalityLethality: 'standard',
    mkTournamentDuelBiasEnabled: false,
    mkShokanChampionsEnabled: true,
    haloFloodIntensity: 'standard',
    haloFactionTeamsEnabled: false,
    madMaxGuzzolineScarcity: 'standard',
    madMaxConvoyChaos: 'standard',
    wonkaTicketEscapeMode: 'buff_only',
    wonkaTrapTone: 'dark_lethal',
    wonderlandPotionChaos: 'standard',
    wonderlandBossAggression: 'standard',
    candylandBossAggression: 'standard',
    archipelagoWedgeSpeed: 'standard',
    capitolPodDensity: 'standard',
    hyruleBloodMoonRespawnEnabled: true,
    hyruleTriforceSpawnRate: 'standard',
    backroomsSanityRate: 'standard',
    backroomsEntityDensity: 'standard',
    backroomsLevelShiftRate: 'standard',
    backroomsBlackoutsEnabled: true,
    backroomsEscapeMode: 'activated',
    backroomsSubLevelsEnabled: true,
    backroomsTransformationsEnabled: true,
    backroomsEntityCast: 'full_cast',
    sinkingLinerSpeed: 'standard',
    sinkingLinerLifeboatCap: 2,
    shrekDragonBossEnabled: true,
    shrekFairyDealsEnabled: true,
    springfieldMeltdownTimer: 'standard',
    springfieldStonecuttersEnabled: true,
    leviathanImmuneSensitivity: 'standard',
    leviathanBodyCycleMode: 'standard',
    leviathanAcidTideMode: 'standard',
    leviathanEscapeMode: 'activated',
    leviathanParasiteBossesEnabled: true,
    dragonElderBossMode: 'roaming_alpha',
    dragonHunterFleetEnabled: true,
    dragonWingInjuryEnabled: true,
    dragonRiderlessFate: 'vengeful_feral',
    dragonHatcheryEggsEnabled: true,
  };
}

export interface DeathRecord {
  tributeId: string;
  name: string;
  district: number;
  avatarUrl?: string;
  causeOfDeath: string;
  phaseLabel: string;
  order: number;
  location: LocationId;
  criticalInjuries: string[];
  killerId?: string | null;
  killerName?: string | null;
  /** Living tributes who witnessed or already know about this death (killer, co-combatants, same-location teammates/witnesses, looters) */
  witnessIds?: string[];
}

export interface LogEntry {
  id: string;
  category:
    | 'combat'
    | 'movement'
    | 'supply'
    | 'social'
    | 'hazard'
    | 'arena'
    | 'wildlife'
    | 'weather'
    | 'romance'
    | 'betrayal'
    | 'gamemaker'
    | 'medical'
    | 'sponsor'
    | 'character'
    | 'revival'
    | 'system';
  text: string;
  locationId?: LocationId;
  involvedIds?: string[];
  diedIds?: string[];
  revivedIds?: string[];
  victorIds?: string[];
  betrayerIds?: string[];
  donationRecipientIds?: string[];
  orangeEventIds?: string[];
  assimilatedIds?: string[];
  blackLanternIds?: string[];
  whiteLanternIds?: string[];
  borgAssimilatedIds?: string[];
  breakupLeftIds?: string[];
  breakupStayedIds?: string[];
  partyGroups?: {
    teamId?: string;
    leaderId?: string;
    label?: string;
    color?: string;
    memberIds: string[];
  }[];
  tributeColorAtMessage?: Record<string, string>;
  pointInTimeSnapshots?: Record<string, TributeSnapshot>;
  involvedCompanions?: CompanionSnapshot[];
  involvedNpcAllies?: NpcAllySnapshot[];
  involvedBosses?: BossEntitySnapshot[];
  isRoutineSustenance?: boolean;
  isNegativeSpotlight?: boolean;
  narrativeLinks?: {
    text: string;
    targetEntryId: string;
    targetLoc: LocationId;
    direction: 'next' | 'prev';
  }[];
}

export interface MonsterCardMoveEntry {
  name: string;
  element: string | null;
}

export interface MonsterCardDetails {
  uid: string;
  speciesId: string;
  element: string;
  secondaryElement?: string | null;
  rarity?: string;
  epithet?: string;
  stage: number;
  maxStage: number;
  level: number;
  xp: number;
  loyalty: number;
  corrupted: boolean;
  alive: boolean;
  isLead: boolean;
  stats?: {
    atk: number;
    def: number;
    spd: number;
    spec: number;
  };
  stageDescription?: string;
  signatureMove?: string;
  signatureMoveElement?: string | null;
  mechanicName?: string;
  mechanicDesc?: string;
  strengths?: string;
  weaknesses?: string;
  moves: MonsterCardMoveEntry[];
  heldItem?: string | null;
  origin?: string;
  originalOwnerName?: string;
  lootedFromName?: string;
  lootedByName?: string;
  lootedWhen?: string;
}

export interface NpcAllySnapshot {
  id: string;
  name: string;
  role: string;
  biomeId: ArenaThemeId;
  ownerId: string;
  ownerName: string;
  ownerColor: string;
  status: 'active' | 'departed';
  combatBonus: number;
  kills: number;
  assists: number;
  abilities: string[];
  loreNote: string;
  monsterCard?: MonsterCardDetails;
}

export interface BossEntitySnapshot {
  id: string;
  name: string;
  title: string;
  biomeId: ArenaThemeId;
  accentHex: string;
  iconKind:
    | 'kaiju'
    | 'animatronic'
    | 'ogre'
    | 'dragon'
    | 'lantern'
    | 'villain'
    | 'borg'
    | 'flood'
    | 'mutt'
    | 'agent';
  status: 'active' | 'enraged' | 'defeated' | 'dormant';
  hp?: number;
  maxHp?: number;
  kills: number;
  killedNames?: string[];
  locationLabel?: string;
  threatLevel: string;
  traits: string[];
  loreNote: string;
}

export interface LanternCorpsHistoryEntry {
  tributeId: string;
  tributeName: string;
  district: number;
  corpsColor: string;
  role: 'primary' | 'secondary' | 'black_revenant' | 'white_ascended' | 'revived';
  joinedPhase: string;
  leftPhase?: string | null;
  leftReason?: string | null;
  isCurrent: boolean;
}

export interface LocationLogSection {
  location: LocationId;
  entries: LogEntry[];
  customLabel?: string;
  customSubtitle?: string;
  customBannerKey?: string;
}

export type PageKind =
  | 'training'
  | 'bloodbath'
  | 'event'
  | 'day'
  | 'night'
  | 'fallen'
  | 'final_event'
  | 'results';

export interface TributeInjurySnapshot {
  label: string;
  kind: CriticalInjuryKind;
  daysRemaining?: number;
  isBandaged?: boolean;
  causedByName?: string;
}

export interface TributeSnapshot {
  id: string;
  name: string;
  district: number;
  pronouns: Pronouns;
  avatarUrl?: string;
  nameColor?: string;
  teamId?: string | null;
  teamColor?: string | null;
  initialStr: number;
  initialDex: number;
  initialInt: number;
  initialCha: number;
  str: number;
  dex: number;
  int: number;
  cha: number;
  morality: Morality;
  courage: Courage;
  alive: boolean;
  kills: number;
  killedNames: string[];
  randomEnemyKills?: number;
  randomEnemyKillsByType?: Record<string, number>;
  location: LocationId;
  weaponName: string;
  weaponPoisoned?: boolean;
  armorName: string;
  hasWaterFilter?: boolean;
  treatedFood: number;
  untreatedFood: number;
  treatedWater: number;
  untreatedWater: number;
  bandages: number;
  medicinalHerbs: number;
  ointment: number;
  antibiotics: number;
  antipsychotics: number;
  nightlockBerries: number;
  knowsNightlock: boolean;
  trap: TrapType | null;
  hunger: number;
  hungerThreshold: number;
  thirst: number;
  thirstThreshold: number;
  insanityPoints: number;
  insanityThreshold: number;
  injuryCount: number;
  injuryLabels: string[];
  injuryDetails: TributeInjurySnapshot[];
  teamLeaderName: string | null;
  currentAllyNames: string[];
  /** Living teammates currently in this tribute's hunting group (only set when hunting as a partial subset of their full team) */
  currentHuntingGroupNames?: string[];
  /** True when this tribute is out hunting alone away from living teammates at camp/elsewhere */
  isHuntingSoloFromTeam?: boolean;
  loverName: string | null;
  secretAffairNames: string[];
  hatedEntries: { targetName: string; reason: string }[];
  goodDeedsGiven: number;
  badDeedsCommitted: number;
  popularity: number;
  donationFund: number;
  totalDonationFunds: number;
  affairsCount: number;
  sexCount: number;
  spotlightPopularityBonus: number;
  trainingScore?: number;
  trainingInterviewHighlight?: string;
  pastWins?: number;
  victorQuellWins?: number;
  hasFurCloak?: boolean;
  hasWaterCatchTarp?: boolean;
  bloodMoonKills?: number;
  killedDireWolf?: boolean;
  championsEliminated?: number;
  hasCapitolBounty?: boolean;
  capitolBountyReason?: string | null;
  causeOfDeath: string | null;
  isAssimilatedThing?: boolean;
  thingRevealed?: boolean;
  isInfiltratorThing?: boolean;
  thingExposed?: boolean;
  thingUntracked?: boolean;
  thingIsPatientZero?: boolean;
  thingAssimilatedWhen?: string;
  thingAssimilatedHow?: string;
  thingAssimilatedByName?: string | null;
  thingAssimilationCount?: number;
  thingKillsCount?: number;
  thingExposedWhen?: string | null;
  thingExposedHow?: string | null;
  thingFinalStatus?: 'won' | 'slain' | 'escaped' | 'alive_unexposed' | 'died_unexposed';
  arcticClearedHuman?: boolean;
  arcticQuarantined?: boolean;
  alcatrazEscaped?: boolean;
  alcatrazEscapePhaseLabel?: string;
  labyrinthRing?: number;
  labyrinthProgress?: number;
  labyrinthHasThread?: boolean;
  labyrinthHasTorch?: boolean;
  labyrinthHasSunstoneLantern?: boolean;
  labyrinthHasKey?: boolean;
  labyrinthEscaped?: boolean;
  labyrinthEscapePhaseLabel?: string;
  labyrinthRiddlesSolved?: number;
  backroomsEscaped?: boolean;
  backroomsEscapePhaseLabel?: string;
  backroomsWretch?: boolean;
  backroomsPartygoer?: boolean;
  nostromoEscaped?: boolean;
  hadleysEscaped?: boolean;
  predatorExtracted?: boolean;
  wonkaEscaped?: boolean;
  leviathanEscaped?: boolean;
  leviathanEscapePhaseLabel?: string;
  dragonWingGrounded?: boolean;
  dragonAlphaCrest?: boolean;
  dragonHatchlingWingman?: boolean;
  camelotRank?: 'squire' | 'knight' | 'oathbreaker';
  camelotHasExcalibur?: boolean;
  camelotHasGrail?: boolean;
  camelotGrailAscended?: boolean;
  egyptPatronGod?: 'ra' | 'anubis' | 'isis' | 'set' | null;
  egyptCurseLevel?: number;
  egyptMaatJudgment?: 'blessed' | 'heavy_hearted' | null;
  egyptHasSolarRegalia?: boolean;
  egyptPharaohAscended?: boolean;
  // Holiday biomes inspector fields
  naughtyScore?: number;
  hasClockworkToySoldier?: boolean;
  clockworkToySoldierUses?: number;
  hasCursedCoal?: boolean;
  krampusMarked?: boolean;
  carnivalTickets?: number;
  cursedMask?: boolean;
  zoltarTokens?: number;
  trickOrTreatCount?: number;
  fairgroundIllusionDazed?: boolean;
  hasMasqueradeMask?: boolean;
  masqueradeUnmasked?: boolean;
  roseScornedFury?: boolean;
  roseBriarBleeding?: boolean;
  roseBallroomDuelsWon?: number;
  roseCupidTruceTurns?: number;
  leprechaunGoldFever?: boolean;
  leprechaunWishingWellBlessed?: boolean;
  hasGoldenEgg?: boolean;
  sugarRushTurns?: number;
  sugarCrashTurns?: number;
  candylandMolassesTrapped?: boolean;
  candylandHasKingCrown?: boolean;
  candylandFrostineBuff?: number;
  isBlackLantern?: boolean;
  isBlackLanternActive?: boolean;
  isWhiteLantern?: boolean;
  becameBlackLanternWhen?: string;
  blackLanternKills?: number;
  blackLanternDestroyedCause?: string | null;
  blackLanternDestroyedWhen?: string | null;
  hasBlackPowerBattery?: boolean;
  isBlackLanternMinion?: boolean;
  blackLanternMasterId?: string | null;
  blackLanternMasterName?: string | null;
  isBorgAssimilated?: boolean;
  stBorgDroneActive?: boolean;
  becameBorgWhen?: string;
  borgKills?: number;
  borgDestroyedCause?: string | null;
  borgDestroyedWhen?: string | null;
  powerName?: string;
  powerCategory?: string;
  powerDescription?: string;
  powerLevel?: number;
  powerMechanicId?: string;
  secondaryPowerName?: string;
  secondaryPowerCategory?: string;
  secondaryPowerDescription?: string;
  secondaryPowerMechanicId?: string;
  lanternColor?: string;
  elementType?: string;
  powerEvolutions?: string[];
  dragonName?: string;
  dragonClass?: string;
  dragonStrengths?: string;
  dragonWeaknesses?: string;
  partnerMonsterId?: string;
  partnerMonsterName?: string;
  partnerMonsterStage?: number;
  partnerMonsterElement?: string;
  partnerMonsterSecondaryElement?: string;
  partnerMonsterRarity?: string;
  partnerMonsterLevel?: number;
  partnerMonsterEpithet?: string;
  partnerMonsterStats?: { atk: number; def: number; spd: number; spec: number };
  partnerMonsterStrengths?: string;
  partnerMonsterWeaknesses?: string;
  partnerMonsterSignatureMove?: string;
  partnerMonsterMechanicName?: string;
  partnerMonsterMechanicDesc?: string;
  partnerMonsterKills?: number;
  monsterParty?: OwnedMonster[];
  monsterHistory?: MonsterHistoryEntry[];
  captureOrbs?: CaptureOrbInventory;
  bloodBadges?: string[];
  mutagenCatalysts?: number;
  wildMonstersCaught?: number;
  legendariesCaught?: number;
  gymsDefeated?: number;
  rocketeersDefeated?: number;
  comicAlignment?: 'hero' | 'antihero' | 'villain';
  comicArtifactId?: string | null;
  comicArtifactName?: string | null;
  comicArtifactDesc?: string | null;
  archNemesisName?: string | null;
  discoveredWeaknessTargetName?: string | null;
  discoveredWeaknessLabel?: string | null;
  ringCharge?: number;
  blueHopeOvercharged?: boolean;
  emotionalEntityName?: string | null;
  biomeState?: BiomeTributeState;
  biomeTags?: string[];
  biomeCraftedItemName?: string | null;
  biomeUniqueItems?: BiomeUniqueItemBadge[];
  bloodOathPartnerName?: string | null;
  bloodOathKind?: 'blood_oath' | 'protective_pact' | 'whirlwind_romance';
  isDoubleAgentSpy?: boolean;
  hostageCaptorName?: string | null;
  evolvingTraits?: EvolvingTraitId[];
  vengefulTargetNames?: string[];
  secretAgendaLabel?: string | null;
  secretAgendaFulfilled?: boolean;
  bondedCompanionName?: string | null;
  bondedCompanions?: {
    id?: string;
    name: string;
    species: string;
    downed?: boolean;
    injuries: string[];
    nightsUnfed: number;
    needsFood: boolean;
    isMechanical?: boolean;
    combatScore?: number;
    huntingBonus?: number;
    bandagedTrustBonus?: number;
    warnedAmbushes?: number;
    biomeTraits?: { label: string; detail: string }[];
  }[];
  haloOffhandWeaponName?: string | null;
  haloGrenades?: string[];
  haloEquipment?: string[];
  haloEnergyShieldUp?: boolean;
  haloVehicleName?: string | null;
  haloVehicleDamage?: number;
  haloVehicleMaxCrew?: number;
  haloVehicleCrew?: {
    id: string;
    name: string;
    role: 'Driver' | 'Gunner' | 'Passenger';
    isSelf?: boolean;
  }[];
  haloOvershield?: boolean;
  haloActiveCamoTurns?: number;
  gameBadgeStats?: TributeGameBadgeStats;
  earnedBadgesThisGame?: TributeBadgeId[];
  matrixInZion?: boolean;
  matrixSmithInRealWorld?: boolean;
  assignedGimmickIds?: CrossBiomeGimmickId[];
  assignedGimmickLabel?: string;
  assignedGimmickSummary?: string;
  assignedGimmickBadgeColor?: string;
}

export interface TeamSnapshot {
  id: string;
  leaderId: string;
  leaderName: string;
  memberIds?: string[];
  memberNames: string[];
  teamColor?: string;
  location: LocationId;
}

export interface RomanceSpecialScenario {
  kind:
    | 'reunited_after_breakup'
    | 'with_cheating_ex'
    | 'with_affair_partner'
    | 'despite_hatred'
    | 'with_lover_killer';
  label: string;
  detail: string;
}

export interface RomanceDeathDetail {
  tributeId: string;
  tributeName: string;
  causeOfDeath: string;
  killerName?: string | null;
}

export interface RomanceMembershipEvent {
  phaseLabel: string;
  kind: 'joined' | 'left' | 'kicked_out' | 'died';
  tributeId: string;
  tributeName: string;
  district?: number;
  detail?: string;
}

export interface RomanceRecord {
  id: string;
  tributeAId: string;
  tributeAName: string;
  districtA: number;
  tributeBId: string;
  tributeBName: string;
  districtB: number;
  memberIds?: string[];
  allMemberIds?: string[];
  allMemberNames?: string[];
  allMemberDistricts?: number[];
  maxMemberCount?: number;
  memberIntimateCounts?: Record<string, number>;
  involvesLoverKiller?: boolean;
  membershipEvents?: RomanceMembershipEvent[];
  startedPhaseLabel: string;
  endedPhaseLabel: string | null;
  isCurrent: boolean;
  endedReason: 'cheated' | 'attempted_cheating' | 'false_affair' | 'death' | 'breakup' | null;
  endedDetail?: string | null;
  endedDeathDetails?: RomanceDeathDetail[];
  startedAsSecretAffair?: boolean;
  isSecretAffair?: boolean;
  revealedPhaseLabel?: string | null;
  revealedReason?: string | null;
  intimateCount: number;
  formedInTraining?: boolean;
  isWhirlwind?: boolean;
  specialScenarios?: RomanceSpecialScenario[];
}

export interface ArenaEventRecord {
  id: string;
  name: string;
  phaseLabel: string;
  locationLabel?: string;
  isFinalEvent?: boolean;
  deathsCount: number;
  deadTributeNames: string[];
}

export interface TeamMembershipEvent {
  id: string;
  phaseLabel: string;
  kind: 'joined' | 'left' | 'leadership';
  tributeIds: string[];
  tributeNames: string[];
  reason: string;
  previousLeaderName?: string;
  newLeaderName?: string;
}

export interface TeamRecord {
  id: string;
  teamNumber: number;
  initialLeaderName: string;
  initialMemberIds: string[];
  initialMemberNames: string[];
  formedPhaseLabel: string;
  formedNote?: string;
  endedPhaseLabel: string | null;
  endedReason: string | null;
  isActiveAtEnd: boolean;
  events: TeamMembershipEvent[];
}

export interface BetrayalCheatingTargetInfo {
  targetId: string;
  targetName: string;
  relation: 'cheated_on_betrayer' | 'cheated_with_lover' | 'involved_in_affair';
  cheaterName?: string;
}

export interface BetrayalRecord {
  id: string;
  phaseLabel: string;
  betrayerId: string;
  betrayerName: string;
  betrayerDistrict: number;
  kind:
    | 'nightlock_poison'
    | 'nightlock_caught'
    | 'sleep_murder'
    | 'kill_and_run'
    | 'kill_all'
    | 'convince_kill'
    | 'convince_kick'
    | 'mutiny'
    | 'run_away'
    | 'camp_supply_theft'
    | 'combat_defection'
    | 'spared_defection'
    | 'lover_finale_betrayal'
    | 'fake_nightlock_suicide';
  summary: string;
  targetIds: string[];
  targetNames: string[];
  cheatingTargets: BetrayalCheatingTargetInfo[];
  breakupTargets?: { targetId: string; targetName: string }[];
  hatedTargets?: { targetId: string; targetName: string; reason: string }[];
  romanticPartnerTargetNames?: string[];
  teamAftermath?: string;
  splitFactions?: { label: string; memberNames: string[] }[];
  duringBloodMoon?: boolean;
  deaths?: {
    tributeId: string;
    tributeName: string;
    district?: number;
    causeOfDeath: string;
    killerName?: string | null;
  }[];
}

export interface RevengeRecord {
  id: string;
  avengerId: string;
  avengerName: string;
  avengerDistrict: number;
  partnerId: string;
  partnerName: string;
  partnerDistrict: number;
  killerId: string;
  killerName: string;
  killerDistrict: number;
  murderPhaseLabel: string;
  revengePhaseLabel: string;
}

export interface PageWeatherState {
  isRaining?: boolean;
  isThunderstorm?: boolean;
  isHeatwave?: boolean;
  isFreezingNight?: boolean;
  isFoggy?: boolean;
  isBloodMoon?: boolean;
  hazardLocation?: LocationId;
  hazardLocations?: LocationId[];
  hazardRings?: number[];
  hazardName?: string;
  hazardEventId?: string;
  isFinalEvent?: boolean;
}

export type StorylineCategory =
  | 'rivalry'
  | 'revenge'
  | 'romance'
  | 'betrayal'
  | 'alliance'
  | 'streak';

export type StorylineStatus = 'active' | 'escalating' | 'resolved' | 'tragic';

export type StorylineHeatTier =
  | 'spark'
  | 'heating_up'
  | 'prime_time'
  | 'capitol_obsession';

export interface StorylineBeat {
  id: string;
  phaseLabel: string;
  dayNumber: number;
  text: string;
  kind: 'ignition' | 'escalation' | 'clash' | 'milestone' | 'payoff' | 'tragedy';
}

export interface StorylineArc {
  id: string;
  key: string;
  category: StorylineCategory;
  title: string;
  subtitle: string;
  status: StorylineStatus;
  heat: number;
  heatTier: StorylineHeatTier;
  tributeIds: string[];
  tributeNames: string[];
  hunterIds?: string[];
  targetIds?: string[];
  clashCount: number;
  startedPhaseLabel: string;
  startedDay: number;
  lastUpdatedPhaseLabel: string;
  lastUpdatedDay: number;
  resolvedPhaseLabel?: string;
  resolutionSummary?: string;
  broadcastedMilestones: string[];
  totalSponsorBuzzAwarded: number;
  activeEffects: string[];
  beats: StorylineBeat[];
}

export interface SimulationPage {
  id: string;
  kind: PageKind;
  title: string;
  subtitle: string;
  dayNumber: number;
  arenaThemeId?: ArenaThemeId;
  bannerLocation?: LocationId;
  customBannerKey?: string;
  activeWeather?: PageWeatherState;
  entries: LogEntry[];
  introEntries?: LogEntry[];
  locationSections?: LocationLogSection[];
  outroEntries?: LogEntry[];
  fallenThisCycle?: DeathRecord[];
  trainingScores?: TrainingScoreEntry[];
  rosterSnapshot: TributeSnapshot[];
  teamsSnapshot?: TeamSnapshot[];
  romancesSnapshot?: RomanceRecord[];
  startRosterSnapshot?: TributeSnapshot[];
  startTeamsSnapshot?: TeamSnapshot[];
  startRomancesSnapshot?: RomanceRecord[];
  startOrangeEventTributeIds?: string[];
  storylinesSnapshot?: StorylineArc[];
  victorIds?: string[];
  victors?: {
    ids: string[];
    names: string[];
    resolutionText: string;
  };
  allDeathsOrdered?: DeathRecord[];
  allRomances?: RomanceRecord[];
  allArenaEvents?: ArenaEventRecord[];
  allTeams?: TeamRecord[];
  allBetrayals?: BetrayalRecord[];
  allRevenges?: RevengeRecord[];
  allHatePairs?: Array<{ aName: string; bName: string }>;
  allTrophies?: TrophyAward[];
  finalEventType?: 'mutts' | 'lizard_mutts' | 'dome' | 'flood' | 'birds' | 'blizzard' | null;
  finalEventDisplayName?: string | null;
  orgyCount?: number;
  gameAchievementFlags?: GameAchievementFlags;
  gamemakerActionsLog?: string[];
  bloodMoonCount?: number;
  bloodMoonTotalKills?: number;
  direWolvesSlain?: number;
  isFullVictorQuell?: boolean;
  isOriginStoriesPage?: boolean;
  isMonsterStarterPage?: boolean;
  isMixedGimmicksPage?: boolean;
  gimmickRosterSummary?: { id: string; label: string; count: number; accentHex: string }[];
  kaijuMapState?: {
    godzillaLocation: LocationId | null;
    godzillaAlive: boolean;
    guestKaiju: ActiveGuestKaijuState | null;
    godzillaBossCard?: BossEntitySnapshot;
    guestKaijuBossCard?: BossEntitySnapshot;
  };
  godzillaFinalEventId?: GodzillaFinalEventId | null;
  godzillaEpilogueText?: string;
  godzillaResultBannerKey?: string;
  kaijuLedgerSnapshot?: KaijuLedgerSnapshot;
  avpClashReport?: AvpClashReport;
  comicCrisisBossReport?: {
    id: string;
    name: string;
    title: string;
    universe: 'marvel' | 'dc' | 'xmen' | 'spiderman' | 'green_lantern' | 'batman';
    location: LocationId;
    hp: number;
    maxHp: number;
    alive: boolean;
    kills: number;
    killedNames: string[];
    slayerNames?: string[];
  }[];
  blackLanternCorpsVictory?: boolean;
  blackestNightSummary?: {
    nekronKills: number;
    nekronKilledNames: string[];
    blackLanternKills: number;
    blackLanternNames: string[];
    nekronSlayers?: string[];
    defeated: boolean;
  };
  lanternCorpsDirectory?: {
    history: LanternCorpsHistoryEntry[];
    corpsSummary: {
      corpsColor: string;
      totalMembers: number;
      currentMembers: { id: string; name: string; district: number; alive: boolean }[];
      formerMembers: { id: string; name: string; district: number; leftReason?: string | null }[];
    }[];
  };
  arcticStationOutcome?: 'thing_victory' | 'no_victor' | 'one_victor' | 'two_victors';
  matrixArenaOutcome?: 'smith_victory' | 'the_one_victory' | 'one_victor' | 'two_victors' | 'no_victor';
  duneArenaOutcome?: 'lisan_al_gaib' | 'one_victor' | 'two_victors' | 'no_victor';
  themeResultBannerKey?: string;
  themeResultHeadline?: string;
  arcticStationSummary?: {
    survivingThingNames: string[];
    exposedThingsSlain: number;
    exposedThingsEscaped: number;
    totalAssimilated: number;
    bloodTestsRun: number;
    sabotagesCommitted?: number;
    quarantinesEnacted?: number;
    cluesDiscovered?: number;
    escapedThingAmbushes?: number;
    escapedThingsKilledLater?: number;
    generatorFuelRemaining?: number;
    bloodBankIntact?: boolean;
    commsIntact?: boolean;
    powerOutage: boolean;
    thingDossiers?: {
      id: string;
      name: string;
      isPatientZero: boolean;
      assimilatedWhen: string;
      assimilatedHow: string;
      assimilatedByName: string | null;
      assimilations: number;
      kills: number;
      exposed: boolean;
      exposedWhen: string | null;
      exposedHow: string | null;
      finalStatus: 'won' | 'slain' | 'escaped' | 'alive_unexposed' | 'died_unexposed';
    }[];
  };
  biomeMapOverlay?: BiomeMapOverlayState;
  startBiomeMapOverlay?: BiomeMapOverlayState;
  /** Optional explicit banner override key (e.g. Real-World Zion spotlight banner in Matrix biome) */
  bannerOverrideKey?: string;
}

export type PendingPhase =
  | { type: 'bloodbath'; dayNumber: 1 }
  | { type: 'day'; dayNumber: number; skipRandomEvent?: boolean; skipKaijuMove?: boolean }
  | { type: 'night'; dayNumber: number; skipRandomEvent?: boolean; skipKaijuMove?: boolean }
  | { type: 'fallen'; dayNumber: number }
  | { type: 'results' };

export interface SecretAffairState {
  id: string;
  teamId: string;
  partnerAId: string;
  partnerBId: string;
  memberIds?: string[];
  startedPhaseLabel: string;
  startedDay?: number;
  silencedWitnessIds: string[];
  goPublicOnDay?: number;
  goPublicTrigger?: string;
  intimateCount?: number;
  romanceRecordId?: string;
  cheaterSpotlightAwardedIds?: string[];
}

export interface SecretAffairIntimacyRecord {
  tributeAId: string;
  tributeAName: string;
  tributeBId: string;
  tributeBName: string;
  count: number;
}

export type ArenaEventSuicideContext =
  | 'fire_storm'
  | 'monkey_mutts'
  | 'acidic_fog'
  | 'tidal_wave'
  | 'dust_storm'
  | 'tornado'
  | 'glass_lightning'
  | 'cryo_geyser'
  | 'glass_downdraft'
  | 'mutts'
  | 'lizard_mutts'
  | 'dome'
  | 'flood'
  | 'birds'
  | 'blizzard';

export interface EngineState {
  config: SimulationConfig;
  dayNumber: number;
  pendingPhase: PendingPhase;
  tributes: Record<string, TributeState>;
  tributeOrder: string[]; // District 1 slot 1 .. District 12 slot 2
  teams: Record<string, TeamState>;
  cornucopiaWeapons: string[];
  cornucopiaArmors: string[];
  pendingMineHolderId: string | null;
  deathLog: DeathRecord[];
  deathsThisCycle: DeathRecord[];
  romanceHistory: RomanceRecord[];
  orgyCount?: number;
  arenaEventHistory: ArenaEventRecord[];
  teamHistory: TeamRecord[];
  betrayalHistory: BetrayalRecord[];
  revengeHistory: RevengeRecord[];
  secretAffairs: SecretAffairState[];
  endedSecretAffairIntimacy?: SecretAffairIntimacyRecord[];
  nightGoodDeedsThisPhase?: {
    helperId: string;
    recipientId: string;
    deedLabel: string;
  }[];
  isNightPhase?: boolean;
  isHeatwaveDay: boolean;
  isFoggy: boolean;
  isThunderstormPhase?: boolean;
  isBloodMoon?: boolean;
  gamemakerOverrides?: GamemakerOverrides;
  gamemakerActionsUsed?: {
    weather: boolean;
    arenaEvent: boolean;
    supplyDrop: boolean;
    twoVictorRule: boolean;
    log: string[];
  };
  bloodMoonCount?: number;
  bloodMoonTotalKills?: number;
  direWolvesSlain?: number;
  isFullVictorQuell?: boolean;
  pastGameRelationsApplied?: boolean;
  pastBondsLookup?: {
    active: boolean;
    bestFriends: Record<string, string[]>;
    trueLoves: Record<string, string[]>;
    archnemeses: Record<string, string[]>;
    predators: Record<string, string[]>;
  };
  activeArenaEventSuicideContext?: ArenaEventSuicideContext | null;
  deferImmediateMedicalTreatment?: boolean;
  finalEventOccurred: boolean;
  finalEventType?: 'mutts' | 'lizard_mutts' | 'dome' | 'flood' | 'birds' | 'blizzard' | null;
  finalEventDisplayName?: string | null;
  twoSameDistrictVictorsRuleActive?: boolean;
  sameDistrictRuleRevoked?: boolean;
  gamemakerTwoVictorOutcome?: 'honored' | 'revoked' | null;
  preGameRelationsApplied?: boolean;
  // Godzilla Kaiju Ecosystem State
  godzillaLocation?: LocationId | null;
  godzillaAlive?: boolean;
  godzillaNuclearCharge?: number; // 0..100; hitting 100 triggers rare early Burning Godzilla Meltdown!
  godzillaMeltdownTriggered?: boolean;
  tokyoDistrictDestruction?: Record<'forest' | 'field' | 'lake', number>; // 0..100 (0-34 Intact, 35-74 Damaged, 75-100 Ruined)
  godzillaSectorAftermath?: Partial<
    Record<
      LocationId,
      {
        kind:
          | 'fallout'
          | 'mothra_scales'
          | 'ghidorah_storm'
          | 'hedorah_smog'
          | 'biollante_spores'
          | 'rodan_heat'
          | 'orbital_scan'
          | 'seismic_tremor'
          | 'alpha_roar';
        sourceName: string;
        turnsLeft: number;
      }
    >
  >;
  tokyoGroundRelics?: {
    id: 'g_cell_regen' | 'dorsal_bone_axe' | 'mechagodzilla_plating' | 'mothra_silk_cloak';
    name: string;
    shortDesc: string;
    location: LocationId;
  }[];
  godzillaOrcasSpawned?: number;
  activeGuestKaiju?: ActiveGuestKaijuState | null;
  godzillaFinalEventId?: GodzillaFinalEventId | null;
  godzillaEpilogueText?: string;
  godzillaResultBannerKey?: string;
  godzillaKaijuSpawnedIds?: string[];
  godzillaKilledKaijuIds?: string[];
  godzillaKaijuJustArrived?: boolean;
  kaijuLedger?: KaijuLedgerState;
  // Engagement & Variety Systems State
  activeTruces?: ActiveTruceState[];
  activeHostages?: HostageState[];
  mutatedSectors?: SectorMutationState[];
  decoyTraps?: DecoyTrapState[];
  usedCompanionNames?: string[];
  currentCycleHighlights?: CycleHighlightRecord[];
  broadcastedHighlightKeys?: string[];
  pendingDisarmedWeapons?: {
    weaponId: string;
    poisoned: boolean;
    ownerId: string;
    ownerName: string;
  }[];
  /** Deferred Character Development logs (e.g. Heartbroken from breakup/cheating) flushed into location buckets each phase */
  pendingCharacterLogs?: LogEntry[];
  // Arctic Horror "The Thing" State
  arcticThingInitialized?: boolean;
  arcticOutbreakOccurred?: boolean;
  arcticStationOutcome?: 'thing_victory' | 'no_victor' | 'one_victor' | 'two_victors';
  arcticPowerOutage?: boolean;
  arcticStats?: {
    exposedThingsSlain: number;
    exposedThingsEscaped: number;
    totalAssimilated: number;
    bloodTestsRun: number;
    sabotagesCommitted?: number;
    quarantinesEnacted?: number;
    cluesDiscovered?: number;
    escapedThingAmbushes?: number;
    escapedThingsKilledLater?: number;
    accusationsMade?: number;
    confrontationsTriggered?: number;
    paranoiaBetrayalsOnThings?: number;
    paranoiaBetrayalsOnHumans?: number;
    suspicionClears?: number;
    blackoutsTriggered?: number;
  };
  arcticStationSystems?: {
    generatorFuel: number; // 0..100; hitting 0 cuts power early and triggers early Final Event
    generatorSabotaged?: boolean; // once sabotaged, damaged fuel manifold continues bleeding fuel each phase
    generatorSabotageStacks?: number; // repeated generator sabotages compound fuel bleed
    bloodBankIntact: boolean;
    commsIntact: boolean;
    lastBloodTestDayByTeam?: Record<string, number>;
    unheatedSectors: { loc: LocationId; phasesLeft: number }[];
    evidenceClues: {
      id: string;
      loc: LocationId;
      kind: 'torn_clothes' | 'cold_breath' | 'sabotage_marks';
      createdDay: number;
      suspectId?: string;
      suspectName?: string;
    }[];
    escapedThings: {
      id: string;
      name: string;
      location: LocationId;
      hp: number;
      kills: number;
    }[];
  };
  // Marvel, DC, X-Men & Spider-Man Comic Universe World State (Dropped Relics & Roaming Crisis Bosses)
  comicWorldState?: {
    spawnedArtifactIds: string[];
    weaknessDiscoveriesCount?: number;
    groundArtifacts: {
      id: string;
      name: string;
      shortDesc: string;
      location: LocationId;
      universe: 'marvel' | 'dc' | 'xmen' | 'spiderman' | 'green_lantern' | 'batman';
    }[];
    activeCrisisBoss: {
      id: string;
      name: string;
      title: string;
      universe: 'marvel' | 'dc' | 'xmen' | 'spiderman' | 'green_lantern' | 'batman';
      location: LocationId;
      hp: number;
      maxHp: number;
      alive: boolean;
      kills: number;
      killedNames: string[];
      slayerNames?: string[];
    } | null;
    defeatedBossIds: string[];
    crisisBossHistory: {
      id: string;
      name: string;
      title: string;
      universe: 'marvel' | 'dc' | 'xmen' | 'spiderman' | 'green_lantern' | 'batman';
      location: LocationId;
      hp: number;
      maxHp: number;
      alive: boolean;
      kills: number;
      killedNames: string[];
      slayerNames?: string[];
    }[];
    // X-Men world state
    mutantCureUsed?: boolean;
    krakoaGateUsed?: boolean;
    dangerRoomSector?: LocationId | null;
    dangerRoomHazardName?: string | null;
    // Spider-Man world state
    latestBugleHeadline?: string | null;
    sinisterSixTargetId?: string | null;
    sinisterSixMemberIds?: string[];
    sinisterSixCooldownUntilDay?: number;
    secretIdLeaksCount?: number;
    webWarriorsRallyActive?: boolean;
    hudsonStormGaleActive?: boolean;
    // Green Lantern: Oa Unique World State (Guardian Decrees, Emotional Entities, Rising Blackest Night)
    lanternDecree?: {
      id: 'lethal_force' | 'yellow_impurity' | 'manhunter_lockdown' | 'alpha_audit';
      name: string;
      detail: string;
      turnsRemaining: number;
    } | null;
    spawnedEntityNames?: string[];
    blackestNightMeter?: number; // 0..100
    blackestNightTargetDeaths?: number;
    blackestNightTriggered?: boolean;
    blackestNightPendingEvent?: boolean;
    blackestNightActive?: boolean;
    blackestNightVictory?: boolean;
    nekronState?: {
      location: LocationId;
      hp: number;
      maxHp: number;
      alive: boolean;
      kills: number;
      killedNames: string[];
      slayerNames?: string[];
    } | null;
    blackLanterns?: {
      tributeId: string;
      name: string;
      district: number;
      location: LocationId;
      spawnLocation: LocationId;
      hp: number;
      maxHp: number;
      alive: boolean;
      powerLevel: number;
      kills: number;
      killedNames: string[];
      targetIds: string[];
    }[];
    preBlackestNightTeams?: Record<string, TeamState>;
    preBlackestNightTributeTeamIds?: Record<string, string | null>;
    whiteLanternAllyRevivals?: Record<string, number>;
    whiteLanternsFormed?: number;
    corpsTeamsInitialized?: boolean;
    lanternCorpsHistory?: LanternCorpsHistoryEntry[];
    centralBatterySabotagedTurns?: number;
    centralBatterySabotageCount?: number;
    brightestDayAscended?: boolean;
    // Batman: Gotham City Unique World State (Arkham Containment/Breakouts, Bat-Signal, Underworld Bounties, Riddler Trophies, Lazarus Pit)
    arkhamInmateIds?: string[];
    arkhamBreakoutMeter?: number; // 0..100
    arkhamBreakoutCount?: number;
    batSignalActive?: boolean;
    gothamBounty?: {
      targetId: string;
      targetName: string;
      postedById: string;
      postedByName: string;
      reason: string;
      active: boolean;
    } | null;
    riddlerTrophiesSolved?: number;
    lazarusPitLocation?: LocationId;
    lazarusPitDiscovered?: boolean;
    lazarusPitDiscovererName?: string | null;
    lazarusResurrectionsCount?: number;
  };
  // All 34 Deep Biome Mechanics State
  biomeSystemState?: ArenaBiomeSystemState;
  treeStandoffs?: TreeStandoffState[];
  lastFallenIntoMuttsOrFish?: {
    tributeId: string;
    tributeName: string;
    kind: 'mutts' | 'lizard_mutts' | 'flood';
    hazardLabel?: string;
    killerId?: string;
  } | null;
  respectsDeferralDepth?: number;
  pendingRespects?: PendingRespectsEntry[];
  finalFightFormerAllyIds?: string[];
  activeBetrayalAccompliceIds?: string[];
  achievementFlags: GameAchievementFlags;
  inBloodbathPhase?: boolean;
  inFinalePhase?: boolean;
  pendingLoverSacrificeSpotlights?: {
    survivorId: string;
    heroId: string;
    heroName: string;
    location: LocationId;
  }[];
  storylines?: StorylineArc[];
  companionHistory?: Record<string, CompanionSnapshot>;
  gameOver: boolean;
  victorIds: string[];
  victoryMessage: string;
  victorAnnouncementLogged?: boolean;
  mordorMountDoomEndingResolved?: boolean;
}

export const WEAPONS: Record<string, WeaponDef> = {
  fists: {
    id: 'fists',
    name: 'Fists',
    tier: 0,
    statType: 'either',
    damageType: 'blunt',
    style: 'unarmed',
  },
  rock: {
    id: 'rock',
    name: 'Rock',
    tier: 1,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    isCrafted: true,
  },
  mace: {
    id: 'mace',
    name: 'Mace',
    tier: 2,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
  },
  sickle: {
    id: 'sickle',
    name: 'Sickle',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  throwing_axes: {
    id: 'throwing_axes',
    name: 'Throwing Axes',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'thrown',
  },
  crafted_spear: {
    id: 'crafted_spear',
    name: 'Crafted Spear',
    tier: 2,
    statType: 'strength',
    damageType: 'puncture',
    style: 'melee',
    isCrafted: true,
  },
  spear: {
    id: 'spear',
    name: 'Spear',
    tier: 3,
    statType: 'strength',
    damageType: 'puncture',
    style: 'melee',
  },
  longsword: {
    id: 'longsword',
    name: 'Longsword',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  battleaxe: {
    id: 'battleaxe',
    name: 'Battleaxe',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  crafted_slingshot: {
    id: 'crafted_slingshot',
    name: 'Crafted Slingshot',
    tier: 1,
    statType: 'dex',
    damageType: 'blunt',
    style: 'ranged',
    isCrafted: true,
  },
  crafted_blowdart: {
    id: 'crafted_blowdart',
    name: 'Blowdart Gun',
    tier: 1,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    isCrafted: true,
    inflictsPoisonOnly: true,
  },
  daggers: {
    id: 'daggers',
    name: 'Daggers',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
  },
  javelin: {
    id: 'javelin',
    name: 'Javelin',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'thrown',
  },
  rapier: {
    id: 'rapier',
    name: 'Rapier',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
  },
  crafted_bow: {
    id: 'crafted_bow',
    name: 'Crafted Bow',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    isCrafted: true,
  },
  bow: {
    id: 'bow',
    name: 'Bow',
    tier: 3,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
  },
  crossbow: {
    id: 'crossbow',
    name: 'Crossbow',
    tier: 4,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
  },
  shortsword: {
    id: 'shortsword',
    name: 'Shortsword',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
  },
  trident: {
    id: 'trident',
    name: 'Trident',
    tier: 5,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
  },
  // Scorched Desert biome weapons (unique traits)
  war_club: {
    id: 'war_club',
    name: 'Spiked War Club',
    tier: 2,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'stagger',
    traitLabel: 'Concussive',
    traitDescription: '+1 combat vs higher-DEX foes and hinders escapes',
  },
  crescent_sickle: {
    id: 'crescent_sickle',
    name: 'Crescent Sickle',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Deep Hook',
    traitDescription: 'Inflicts jagged wounds that heal slower and bleed sooner',
  },
  scimitar: {
    id: 'scimitar',
    name: 'Desert Scimitar',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Serrated Curve',
    traitDescription: 'Deep slashing wounds take longer to heal',
  },
  khopesh: {
    id: 'khopesh',
    name: 'Gilded Khopesh',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'sunder',
    traitLabel: 'Shield-Hook',
    traitDescription: 'Ignores 1 armor tier and can strip/crack enemy armor on hit',
  },
  jambiya: {
    id: 'jambiya',
    name: 'Curved Jambiya',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'ambush',
    traitLabel: 'Concealed Blade',
    traitDescription: '+1 combat bonus in surprise ambushes and against unarmored foes',
  },
  // Frozen Tundra biome weapons (unique traits)
  ice_pick: {
    id: 'ice_pick',
    name: 'Climbing Ice Pick',
    tier: 2,
    statType: 'strength',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Plate-Piercer',
    traitDescription: 'Punches straight through 1 tier of enemy armor',
  },
  frost_battleaxe: {
    id: 'frost_battleaxe',
    name: 'Bearded Battleaxe',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'sunder',
    traitLabel: 'Cleaving Frost',
    traitDescription: 'Ignores 1 armor tier and can shatter enemy armor on hit',
  },
  bone_harpoon: {
    id: 'bone_harpoon',
    name: 'Barbed Whalebone Harpoon',
    tier: 5,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'reach',
    traitLabel: 'Barbed Reach',
    traitDescription: '+1 combat reach vs shorter melee weapons and deepens wounds',
  },
  frost_stiletto: {
    id: 'frost_stiletto',
    name: 'Ice Stiletto',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'chill',
    traitLabel: 'Frostbite Edge',
    traitDescription: 'Chills wounded targets, risking hypothermia',
  },
  // Tropical Jungle biome weapons (unique traits)
  obsidian_club: {
    id: 'obsidian_club',
    name: 'Obsidian Macuahuitl',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Razor Obsidian',
    traitDescription: 'Volcanic glass teeth carve deep, slow-healing lacerations',
  },
  machete: {
    id: 'machete',
    name: 'Jungle Machete',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'ambush',
    traitLabel: 'Canopy Stalker',
    traitDescription: '+1 combat bonus in stealthy terrain and ambushes',
  },
  heavy_machete: {
    id: 'heavy_machete',
    name: 'Great Cleaver Machete',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Heavy Cleave',
    traitDescription: 'Inflicts severe bleeding wounds that resist rapid healing',
  },
  chakram: {
    id: 'chakram',
    name: 'Throwing Chakrams',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'thrown',
    biomeTrait: 'reach',
    traitLabel: 'Whirling Arc',
    traitDescription: '+1 combat edge against short-range brawlers',
  },
  // Ruined Metropolis biome weapons (unique traits)
  rebar_club: {
    id: 'rebar_club',
    name: 'Spiked Rebar Club',
    tier: 2,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'infection_risk',
    traitLabel: 'Rusted Iron',
    traitDescription: 'Jagged rust accelerates wound infection',
  },
  crowbar: {
    id: 'crowbar',
    name: 'Sharpened Crowbar',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'sunder',
    traitLabel: 'Pry & Shatter',
    traitDescription: 'Ignores 1 armor tier and pries apart enemy armor',
  },
  scrap_blade: {
    id: 'scrap_blade',
    name: 'Sharpened Street Blade',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Jagged Scrap',
    traitDescription: 'Saw-toothed edge inflicts lingering bleed wounds',
  },
  fire_axe: {
    id: 'fire_axe',
    name: 'Heavy Fire Axe',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'sunder',
    traitLabel: 'Breacher',
    traitDescription: 'Ignores 1 armor tier and can crush armor plates down a tier',
  },
  rebar_shiv: {
    id: 'rebar_shiv',
    name: 'Tempered Steel Shiv',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Gap-Seeker',
    traitDescription: 'Finds seams in armor, ignoring 1 armor tier',
  },
  // Volcanic Caldera biome weapons
  obsidian_greatsword: {
    id: 'obsidian_greatsword',
    name: 'Obsidian Greatsword',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Volcanic Glass',
    traitDescription: 'Micro-serrated glass edge causes brutal slow-healing wounds',
  },
  magma_spear: {
    id: 'magma_spear',
    name: 'Magma-Forged Spear',
    tier: 5,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'burn',
    traitLabel: 'Searing Tip',
    traitDescription: 'Thermal alloy tip can inflict searing burn wounds on hit',
  },
  basalt_maul: {
    id: 'basalt_maul',
    name: 'Basalt Crusher Maul',
    tier: 3,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'sunder',
    traitLabel: 'Crushing Stone',
    traitDescription: 'Ignores 1 armor tier and shatters enemy armor plates',
  },
  volcanic_kris: {
    id: 'volcanic_kris',
    name: 'Volcanic Glass Kris',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'burn',
    traitLabel: 'Cinder Edge',
    traitDescription: 'Superheated obsidian blade sears flesh on impact',
  },
  cinder_bolas: {
    id: 'cinder_bolas',
    name: 'Weighted Cinder Bolas',
    tier: 2,
    statType: 'dex',
    damageType: 'blunt',
    style: 'thrown',
    biomeTrait: 'stagger',
    traitLabel: 'Ensnare',
    traitDescription: '+1 combat vs agile DEX foes and stalls retreats',
  },
  // Clockwork Archipelago biome weapons
  coral_trident: {
    id: 'coral_trident',
    name: 'Coral-Edged Trident',
    tier: 5,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'salt_sting',
    traitLabel: 'Brine Barbs',
    traitDescription: 'Razor coral barbs leave stinging, slow-healing saltwater wounds',
  },
  shark_tooth_club: {
    id: 'shark_tooth_club',
    name: 'Shark-Tooth Warblade',
    tier: 3,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Serrated Teeth',
    traitDescription: 'Ragged shark teeth carve deep bleeding lacerations',
  },
  barnacle_cutlass: {
    id: 'barnacle_cutlass',
    name: 'Salt-Forged Cutlass',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'salt_sting',
    traitLabel: 'Brine Edge',
    traitDescription: 'Salt-encrusted steel slows recovery on wounded foes',
  },
  weighted_net_spear: {
    id: 'weighted_net_spear',
    name: 'Weighted Barbed Net',
    tier: 2,
    statType: 'dex',
    damageType: 'blunt',
    style: 'thrown',
    biomeTrait: 'stagger',
    traitLabel: 'Tangle',
    traitDescription: '+1 combat vs faster foes and hampers escape attempts',
  },
  harpoon_speargun: {
    id: 'harpoon_speargun',
    name: 'Pneumatic Speargun',
    tier: 4,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Deep Pierce',
    traitDescription: 'High-velocity steel bolt ignores 1 armor tier',
  },
  // Flooded Bayou biome weapons
  gator_jaw_cleaver: {
    id: 'gator_jaw_cleaver',
    name: 'Gator-Jaw Cleaver',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Mangling Bite',
    traitDescription: 'Heavy serrated blade causes severe bleeding wounds',
  },
  swamp_pitchfork: {
    id: 'swamp_pitchfork',
    name: 'Swamp-Iron Pitchfork',
    tier: 3,
    statType: 'strength',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'reach',
    traitLabel: 'Long Prongs',
    traitDescription: '+1 combat reach against close-range melee fighters',
  },
  bog_venom_blowpipe: {
    id: 'bog_venom_blowpipe',
    name: 'Bog-Venom Blowpipe',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    biomeTrait: 'venom',
    traitLabel: 'Swamp Toxin',
    traitDescription: '30% chance to inflict poison on non-lethal hits without Nightlock',
  },
  bayou_hatchet: {
    id: 'bayou_hatchet',
    name: 'Rusted Bayou Hatchet',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'infection_risk',
    traitLabel: 'Bog-Rot',
    traitDescription: 'Mire-coated iron accelerates wound infections',
  },
  frog_gig: {
    id: 'frog_gig',
    name: 'Barbed Frog-Gig',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'thrown',
    biomeTrait: 'ambush',
    traitLabel: 'Reed Ambush',
    traitDescription: '+1 combat bonus when ambushing from dense fog or bog cover',
  },
  // Subterranean Crystal Cavern biome weapons
  quartz_halberd: {
    id: 'quartz_halberd',
    name: 'Resonant Quartz Halberd',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'echo_disorient',
    traitLabel: 'Sonic Ring',
    traitDescription: 'Vibrating quartz strikes rattle foes with disorienting shockwaves',
  },
  crystal_kunai: {
    id: 'crystal_kunai',
    name: 'Crystal-Shard Kunai',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'thrown',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Razor Prism',
    traitDescription: 'Needle-sharp quartz ignores 1 armor tier',
  },
  miners_pickaxe: {
    id: 'miners_pickaxe',
    name: 'Deep Mining Pickaxe',
    tier: 3,
    statType: 'strength',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'sunder',
    traitLabel: 'Armor-Breaker',
    traitDescription: 'Ignores 1 armor tier and splits enemy armor on impact',
  },
  spore_lance: {
    id: 'spore_lance',
    name: 'Spore-Tipped Crystal Lance',
    tier: 5,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'venom',
    traitLabel: 'Toxic Spores',
    traitDescription: 'Releases toxic fungal spores on non-lethal wounds',
  },
  stalactite_club: {
    id: 'stalactite_club',
    name: 'Stalactite Hammer',
    tier: 2,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'stagger',
    traitLabel: 'Cavern Echo',
    traitDescription: '+1 combat vs agile foes and staggers retreating targets',
  },
  // High-Altitude Alpine Peaks biome weapons
  glacial_climbing_axe: {
    id: 'glacial_climbing_axe',
    name: 'Glacial Climbing Axe',
    tier: 3,
    statType: 'strength',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Ridge Spike',
    traitDescription: 'Tempered steel spike pierces 1 armor tier',
  },
  alpenstock_pike: {
    id: 'alpenstock_pike',
    name: 'Iron-Shod Alpenstock',
    tier: 3,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'reach',
    traitLabel: 'High-Ground Reach',
    traitDescription: '+1 combat edge against shorter melee weapons',
  },
  frost_kukri: {
    id: 'frost_kukri',
    name: 'Alpine Frost Kukri',
    tier: 2,
    statType: 'dex',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'chill',
    traitLabel: 'Biting Cold',
    traitDescription: 'Ice-cold steel risks inflicting hypothermia on wounded foes',
  },
  avalanche_warhammer: {
    id: 'avalanche_warhammer',
    name: 'Avalanche War-Hammer',
    tier: 4,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'sunder',
    traitLabel: 'Crag-Breaker',
    traitDescription: 'Ignores 1 armor tier and crushes armor on heavy impacts',
  },
  wind_recurve: {
    id: 'wind_recurve',
    name: 'Wind-Composite Recurve',
    tier: 4,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Gale-Piercer',
    traitDescription: 'Heavy draw arrows cut through wind and 1 tier of armor',
  },
  // Sunken Glass Biodome biome weapons
  arc_baton: {
    id: 'arc_baton',
    name: 'High-Voltage Arc Baton',
    tier: 3,
    statType: 'either',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'shock',
    traitLabel: 'Live Voltage',
    traitDescription: '+1 combat vs armored foes (Tier 2+) and jolts fleeing targets',
  },
  pressurized_harpoon: {
    id: 'pressurized_harpoon',
    name: 'Pressurized Harpoon Rifle',
    tier: 4,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Hull-Piercer',
    traitDescription: 'Hydraulic harpoon punches through 1 tier of armor',
  },
  glass_claymore: {
    id: 'glass_claymore',
    name: 'Tempered Glass Claymore',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Shatter Edge',
    traitDescription: 'Splintering dome-glass inflicts brutal bleeding wounds',
  },
  titanium_dive_knife: {
    id: 'titanium_dive_knife',
    name: 'Titanium Dive Knife',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'ambush',
    traitLabel: 'Silent Strike',
    traitDescription: '+1 combat bonus in surprise ambushes and close quarters',
  },
  taser_trident: {
    id: 'taser_trident',
    name: 'Taser-Coiled Trident',
    tier: 5,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'shock',
    traitLabel: 'Arc-Trident',
    traitDescription: '+1 combat vs armored foes and electrifies struck targets',
  },
  // Haunted Autumn Moor biome weapons
  grave_scythe: {
    id: 'grave_scythe',
    name: 'Grave-Iron Scythe',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Reaper Arc',
    traitDescription: 'Wide sweeping cuts inflict deep slow-healing wounds',
  },
  lantern_flail: {
    id: 'lantern_flail',
    name: 'Wrought-Iron Lantern Flail',
    tier: 3,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'burn',
    traitLabel: 'Ember-Chain',
    traitDescription: 'Blazing oil lantern can sear wounded foes with burns',
  },
  barrow_dirk: {
    id: 'barrow_dirk',
    name: 'Barrow Iron Dirk',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'infection_risk',
    traitLabel: 'Grave-Rust',
    traitDescription: 'Ancient tomb-iron accelerates wound infection',
  },
  silver_rapier: {
    id: 'silver_rapier',
    name: 'Tarnished Silver Rapier',
    tier: 3,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Wraith-Point',
    traitDescription: 'Fine silver blade slips past 1 tier of enemy armor',
  },
  thornwood_longbow: {
    id: 'thornwood_longbow',
    name: 'Thornwood Longbow',
    tier: 4,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    biomeTrait: 'bleed',
    traitLabel: 'Barbed Briars',
    traitDescription: 'Thorn-barbed shafts leave ragged, slow-healing wounds',
  },
  // Golden Savanna biome weapons
  assegai_spear: {
    id: 'assegai_spear',
    name: 'Assegai Short-Spear',
    tier: 3,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
    biomeTrait: 'reach',
    traitLabel: 'Stalker Thrust',
    traitDescription: '+1 combat reach vs shorter melee weapons',
  },
  knobkerrie: {
    id: 'knobkerrie',
    name: 'Ironwood Knobkerrie',
    tier: 2,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
    biomeTrait: 'stagger',
    traitLabel: 'Skull-Rattler',
    traitDescription: '+1 combat vs agile DEX foes and stalls retreats',
  },
  acacia_warblade: {
    id: 'acacia_warblade',
    name: 'Acacia-Thorn Warblade',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
    biomeTrait: 'bleed',
    traitLabel: 'Thorn-Serrated',
    traitDescription: 'Barbed steel inflicts deep slow-healing slashes',
  },
  hunting_boomerang: {
    id: 'hunting_boomerang',
    name: 'Weighted Hunting Boomerang',
    tier: 2,
    statType: 'dex',
    damageType: 'blunt',
    style: 'thrown',
    biomeTrait: 'ambush',
    traitLabel: 'Tallgrass Arc',
    traitDescription: '+1 combat bonus in surprise ambushes across open grass',
  },
  sun_hunting_bow: {
    id: 'sun_hunting_bow',
    name: 'Sun-Forged Hunting Bow',
    tier: 3,
    statType: 'dex',
    damageType: 'puncture',
    style: 'ranged',
    biomeTrait: 'armor_pierce',
    traitLabel: 'Piercing Draw',
    traitDescription: 'Broadhead hunting arrows pierce 1 armor tier',
  },
  ...MEGA_BIOME_WEAPONS,
  ...FRANCHISE_BIOME_WEAPONS,
};

export const ARMORS: Record<string, ArmorDef> = {
  none: { id: 'none', name: 'None', tier: 0 },
  padded: { id: 'padded', name: 'Padded Clothes', tier: 1 },
  leather: { id: 'leather', name: 'Leather Armor', tier: 2 },
  chainmail: { id: 'chainmail', name: 'Chainmail Armor', tier: 3 },
  kevlar: { id: 'kevlar', name: 'Kevlar Armor', tier: 4 },
  // Scorched Desert biome armors
  sun_wraps: { id: 'sun_wraps', name: 'Desert Sun-Wraps', tier: 1 },
  sand_hide: { id: 'sand_hide', name: 'Sun-Hardened Hide', tier: 2 },
  desert_lamellar: { id: 'desert_lamellar', name: 'Bronze Lamellar Armor', tier: 3 },
  // Frozen Tundra biome armors
  thermal_parka: { id: 'thermal_parka', name: 'Padded Thermal Parka', tier: 1 },
  pelt_armor: { id: 'pelt_armor', name: 'Reinforced Pelt Armor', tier: 2 },
  fur_brigandine: { id: 'fur_brigandine', name: 'Fur-Lined Brigandine', tier: 3 },
  // Tropical Jungle biome armors
  woven_bark: { id: 'woven_bark', name: 'Woven Bark Padding', tier: 1 },
  caiman_hide: { id: 'caiman_hide', name: 'Caiman-Hide Armor', tier: 2 },
  chitin_scale: { id: 'chitin_scale', name: 'Chitin Scale Mail', tier: 3 },
  // Ruined Metropolis biome armors
  utility_jacket: { id: 'utility_jacket', name: 'Padded Utility Jacket', tier: 1 },
  riot_pads: { id: 'riot_pads', name: 'Scavenged Riot Pads', tier: 2 },
  tactical_rig: { id: 'tactical_rig', name: 'Tactical Steel-Plate Rig', tier: 3 },
  ballistic_kevlar: { id: 'ballistic_kevlar', name: 'Peacekeeper Ballistic Kevlar', tier: 4 },
  // Volcanic Caldera biome armors
  ash_cloak: { id: 'ash_cloak', name: 'Ash-Woven Cloak', tier: 1 },
  basalt_vest: { id: 'basalt_vest', name: 'Basalt Scale Vest', tier: 2 },
  obsidian_plate: { id: 'obsidian_plate', name: 'Obsidian Plate Mail', tier: 3 },
  magma_weave: { id: 'magma_weave', name: 'Thermal Magma-Weave', tier: 4 },
  // Clockwork Archipelago biome armors
  driftwood_bracers: { id: 'driftwood_bracers', name: 'Driftwood Bracers', tier: 1 },
  sharkskin_vest: { id: 'sharkskin_vest', name: 'Sharkskin Guard Vest', tier: 2 },
  coral_brigandine: { id: 'coral_brigandine', name: 'Coral-Plated Brigandine', tier: 3 },
  capitol_dive_weave: { id: 'capitol_dive_weave', name: 'Capitol Dive-Weave', tier: 4 },
  // Flooded Bayou biome armors
  oilskin_poncho: { id: 'oilskin_poncho', name: 'Padded Oilskin Poncho', tier: 1 },
  gator_cuirass: { id: 'gator_cuirass', name: 'Gator-Hide Cuirass', tier: 2 },
  bog_iron_lamellar: { id: 'bog_iron_lamellar', name: 'Bog-Iron Lamellar', tier: 3 },
  // Subterranean Crystal Cavern biome armors
  miners_leather: { id: 'miners_leather', name: 'Reinforced Mining Leather', tier: 1 },
  shale_vest: { id: 'shale_vest', name: 'Layered Shale-Plate Vest', tier: 2 },
  quartz_mail: { id: 'quartz_mail', name: 'Quartz-Crystal Mail', tier: 3 },
  // High-Altitude Alpine Peaks biome armors
  wool_anorak: { id: 'wool_anorak', name: 'Wool-Lined Alpine Anorak', tier: 1 },
  ibex_coat: { id: 'ibex_coat', name: 'Ibex-Hide Ridge Coat', tier: 2 },
  crampon_mail: { id: 'crampon_mail', name: 'Alpine Crampon-Mail', tier: 3 },
  // Sunken Glass Biodome biome armors
  neoprene_suit: { id: 'neoprene_suit', name: 'Neoprene Pressure Suit', tier: 1 },
  dive_harness: { id: 'dive_harness', name: 'Reinforced Dive Harness', tier: 2 },
  polycarbonate_plate: { id: 'polycarbonate_plate', name: 'Ballistic Polycarbonate Plate', tier: 3 },
  deep_sea_exorig: { id: 'deep_sea_exorig', name: 'Capitol Deep-Sea Exo-Rig', tier: 4 },
  // Haunted Autumn Moor biome armors
  mourning_coat: { id: 'mourning_coat', name: 'Padded Mourning Greatcoat', tier: 1 },
  barrow_jerkin: { id: 'barrow_jerkin', name: 'Barrow-Hide Jerkin', tier: 2 },
  grave_iron_hauberk: { id: 'grave_iron_hauberk', name: 'Grave-Iron Hauberk', tier: 3 },
  moor_crypt_plate: { id: 'moor_crypt_plate', name: 'Wrought-Iron Crypt Plate', tier: 4 },
  // Golden Savanna biome armors
  acacia_wrap: { id: 'acacia_wrap', name: 'Acacia-Bark Shield-Wrap', tier: 1 },
  wildebeest_vest: { id: 'wildebeest_vest', name: 'Wildebeest-Hide Vest', tier: 2 },
  bronze_sun_scale: { id: 'bronze_sun_scale', name: 'Bronze Sun-Scale Mail', tier: 3 },
  ...MEGA_BIOME_ARMORS,
  ...FRANCHISE_BIOME_ARMORS,
};

export const LOCATION_LABELS: Record<LocationId, string> = {
  cornucopia: 'the Cornucopia',
  forest: 'the Forest',
  field: 'the Field',
  lake: 'the Lake',
};

export const LOCATION_NAMES: Record<LocationId, string> = {
  cornucopia: 'Cornucopia',
  forest: 'Forest',
  field: 'Field',
  lake: 'Lake',
};
