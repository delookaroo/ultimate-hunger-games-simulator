export type Pronouns = 'he/him' | 'she/her' | 'they/them';
export type Morality = 'good' | 'neutral' | 'evil';
export type Courage = 'brave' | 'neutral' | 'cowardly';

export type LocationId = 'cornucopia' | 'forest' | 'field' | 'lake';
export type ArenaThemeId = 'classic' | 'desert' | 'tundra' | 'jungle' | 'ruins';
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
  | 'glass_downdraft';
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

export interface WeaponDef {
  id: string;
  name: string;
  tier: number;
  statType: WeaponStatType;
  damageType: DamageType;
  style: WeaponStyle;
  isCrafted?: boolean;
  inflictsPoisonOnly?: boolean;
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
  mutteredThisPhase?: boolean;
  wanderedOffThisPhase?: boolean;
  separatedFromTeam?: boolean;
  currentSubgroupId?: string | null;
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

  // Cumulative career stats for end-of-game trophies
  stats: TributeCareerStats;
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
  victorQuellAutoRivalries?: boolean; // default true
  gamemakerModeEnabled?: boolean; // default false
  preGameTrainingEnabled?: boolean; // default false
  weaponSpawns: number; // 0..48 (default 8/16/24/32)
  armorSpawns: number; // 0..48 (default 4/8/12/16)
  teamSizeCap: number; // 1..48 (default 6)
  romanceRateMultiplier: number; // 0, 0.5, 1..10 (default 2)
  horninessChance: number; // 0..100 step 5 (default 40)
  cheatingEnabled: boolean; // default true
  herpesEnabled: boolean; // default false
  betrayalRateMultiplier: number; // 0, 0.5, 1..10 (default 3)
  teamOddsMultiplier: number; // 0, 0.5, 1..5 (default 1)
  persuasionRateMultiplier: number; // 0.25, 0.5, 1..10 (default 1)
  hatePersuasionPenaltiesEnabled?: boolean; // default true
  hateBetrayalBonusEnabled?: boolean; // default true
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
  customStartingTeamsEnabled?: boolean; // default false
  customStartingTeams?: CustomStartingTeam[];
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
    bloodMoonChance: 1,
    arenaThemeId: 'classic',
    arenaThemeSelection: 'classic',
    predatorMultiplier: 1,
    trainingScoreVariance: 'standard',
    trainingRelationshipsEnabled: true,
    trainingInterviewsEnabled: true,
    biomeTwistIntensity: 'standard',
    capitolBountyOdds: 'normal',
    victorQuellAutoRivalries: true,
    gamemakerModeEnabled: false,
    preGameTrainingEnabled: false,
    weaponSpawns: getDefaultWeaponSpawns(tributesPerDistrict),
    armorSpawns: getDefaultArmorSpawns(tributesPerDistrict),
    teamSizeCap: getDefaultTeamSizeCap(tributesPerDistrict),
    romanceRateMultiplier: 2,
    horninessChance: 40,
    cheatingEnabled: true,
    herpesEnabled: false,
    betrayalRateMultiplier: 3,
    teamOddsMultiplier: 1,
    persuasionRateMultiplier: 1,
    hatePersuasionPenaltiesEnabled: true,
    hateBetrayalBonusEnabled: true,
    donationThreshold: 60,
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
    customStartingTeamsEnabled: false,
    customStartingTeams: [],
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
    | 'system';
  text: string;
  involvedIds?: string[];
  diedIds?: string[];
  victorIds?: string[];
  betrayerIds?: string[];
  donationRecipientIds?: string[];
  isRoutineSustenance?: boolean;
  isNegativeSpotlight?: boolean;
}

export interface LocationLogSection {
  location: LocationId;
  entries: LogEntry[];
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
  gameBadgeStats?: TributeGameBadgeStats;
  earnedBadgesThisGame?: TributeBadgeId[];
}

export interface TeamSnapshot {
  id: string;
  leaderId: string;
  leaderName: string;
  memberNames: string[];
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
}

export type PendingPhase =
  | { type: 'bloodbath'; dayNumber: 1 }
  | { type: 'day'; dayNumber: number; skipRandomEvent?: boolean }
  | { type: 'night'; dayNumber: number; skipRandomEvent?: boolean }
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
  activeArenaEventSuicideContext?: ArenaEventSuicideContext | null;
  deferImmediateMedicalTreatment?: boolean;
  finalEventOccurred: boolean;
  finalEventType?: 'mutts' | 'lizard_mutts' | 'dome' | 'flood' | 'birds' | 'blizzard' | null;
  finalEventDisplayName?: string | null;
  twoSameDistrictVictorsRuleActive?: boolean;
  sameDistrictRuleRevoked?: boolean;
  gamemakerTwoVictorOutcome?: 'honored' | 'revoked' | null;
  preGameRelationsApplied?: boolean;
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
  gameOver: boolean;
  victorIds: string[];
  victoryMessage: string;
  victorAnnouncementLogged?: boolean;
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
  // Scorched Desert biome weapons
  war_club: {
    id: 'war_club',
    name: 'Spiked War Club',
    tier: 2,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
  },
  crescent_sickle: {
    id: 'crescent_sickle',
    name: 'Crescent Sickle',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  scimitar: {
    id: 'scimitar',
    name: 'Desert Scimitar',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
  },
  khopesh: {
    id: 'khopesh',
    name: 'Gilded Khopesh',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  jambiya: {
    id: 'jambiya',
    name: 'Curved Jambiya',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
  },
  // Frozen Tundra biome weapons
  ice_pick: {
    id: 'ice_pick',
    name: 'Climbing Ice Pick',
    tier: 2,
    statType: 'strength',
    damageType: 'puncture',
    style: 'melee',
  },
  frost_battleaxe: {
    id: 'frost_battleaxe',
    name: 'Bearded Battleaxe',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  bone_harpoon: {
    id: 'bone_harpoon',
    name: 'Barbed Whalebone Harpoon',
    tier: 5,
    statType: 'either',
    damageType: 'puncture',
    style: 'melee',
  },
  frost_stiletto: {
    id: 'frost_stiletto',
    name: 'Ice Stiletto',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
  },
  // Tropical Jungle biome weapons
  obsidian_club: {
    id: 'obsidian_club',
    name: 'Obsidian Macuahuitl',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  machete: {
    id: 'machete',
    name: 'Jungle Machete',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
  },
  heavy_machete: {
    id: 'heavy_machete',
    name: 'Great Cleaver Machete',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  chakram: {
    id: 'chakram',
    name: 'Throwing Chakrams',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'thrown',
  },
  // Ruined Metropolis biome weapons
  rebar_club: {
    id: 'rebar_club',
    name: 'Spiked Rebar Club',
    tier: 2,
    statType: 'strength',
    damageType: 'blunt',
    style: 'melee',
  },
  crowbar: {
    id: 'crowbar',
    name: 'Sharpened Crowbar',
    tier: 2,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  scrap_blade: {
    id: 'scrap_blade',
    name: 'Sharpened Street Blade',
    tier: 3,
    statType: 'either',
    damageType: 'slash',
    style: 'melee',
  },
  fire_axe: {
    id: 'fire_axe',
    name: 'Heavy Fire Axe',
    tier: 4,
    statType: 'strength',
    damageType: 'slash',
    style: 'melee',
  },
  rebar_shiv: {
    id: 'rebar_shiv',
    name: 'Tempered Steel Shiv',
    tier: 2,
    statType: 'dex',
    damageType: 'puncture',
    style: 'melee',
  },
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
