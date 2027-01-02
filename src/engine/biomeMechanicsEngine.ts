import {
  ARMORS,
  ArenaBiomeSystemState,
  ArenaThemeId,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  EngineState,
  LocationId,
  LogEntry,
  PageKind,
  SimulationPage,
  TributeSnapshot,
  TributeState,
  WEAPONS,
} from './types';
import {
  appendCrossBiomeMapEntities,
  getCrossBiomeCombatBonus,
  getCrossBiomeStatusTags,
  hasCrossBiomeGimmickPool,
  processCrossBiomePhaseTick,
  tryCrossBiomeFatalSave,
} from './crossBiomeVariables';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';
import { createTrackedLogs } from './snapshotHelpers';
import { buildBossCardForMapEntity } from './entityCardBuilder';
import { enforceAllCriticalInjuryIncapacitations } from './injuriesAndNeeds';
import {
  buildLabyrinthMapOverlay,
  ensureLabyrinthInitialized,
  runLabyrinthPhaseTick,
} from './labyrinthSystem';
import {
  getBackroomsCombatModifier,
  getBackroomsMapOverlay,
  initializeBackroomsState,
  runBackroomsPhase,
  tryBackroomsPanicNoclip,
} from './backroomsSystem';
import {
  getLivingLeviathanCombatModifier,
  getLivingLeviathanMapOverlay,
  initLivingLeviathan,
  runLivingLeviathanPhase,
} from './livingLeviathanSystem';
import {
  getDragonspireCombatModifier,
  getDragonspireMapOverlay,
  initDragonspireAerie,
  runDragonspirePhase,
} from './dragonRiderSystem';
import {
  getCamelotCombatModifier,
  getCamelotMapOverlay,
  getCamelotStatusTags,
  handleCamelotKillHook,
  initCamelot,
  runCamelotPhase,
  tryCamelotPreventDeath,
} from './camelotSystem';
import {
  getAncientEgyptCombatModifier,
  getAncientEgyptMapOverlay,
  getAncientEgyptStatusTags,
  handleAncientEgyptKillHook,
  initAncientEgypt,
  runAncientEgyptPhase,
  tryAncientEgyptPreventDeath,
} from './ancientEgyptSystem';
import {
  buildHolidayBiomeMapOverlay,
  getHolidayCombatBonus,
  getHolidayTributeTags,
  handleHolidayDeathHook,
  initHolidayBiome,
  isHolidayBiome,
  runHolidayBiomePhaseTick,
  tryHolidayPreventDeath,
} from './holidayBiomesSystem';
import {
  buildWonderlandMapOverlay,
  getWonderlandCombatBonus,
  getWonderlandStatusTags,
  initWonderlandState,
  isWonderlandBiome,
  onWonderlandTributeKilled,
  runWonderlandPhase,
  tryWonderlandFatalSave,
} from './wonderlandSystem';
import {
  buildAlienBiomesMapOverlay,
  getAlienBiomesCombatBonus,
  getAlienBiomesStatusTags,
  initAlienBiomesState,
  isAlienFranchiseBiome,
  onAlienBiomesTributeKilled,
  runAlienBiomesPhase,
  tryAlienBiomesFatalSave,
} from './alienBiomesSystem';
import {
  buildPredatorBiomesMapOverlay,
  getPredatorBiomesCombatBonus,
  getPredatorBiomesStatusTags,
  initPredatorBiomesState,
  isPredatorFranchiseBiome,
  onPredatorBiomesTributeKilled,
  runPredatorBiomesPhase,
  tryPredatorBiomesFatalSave,
} from './predatorBiomesSystem';
import {
  buildNutcrackerMapOverlay,
  getNutcrackerCombatBonus,
  getNutcrackerStatusTags,
  initNutcrackerState,
  isNutcrackerBiome,
  onNutcrackerTributeKilled,
  runNutcrackerPhaseTick,
  tryNutcrackerFatalSave,
} from './nutcrackerSystem';
import {
  buildGothicEldritchMapOverlay,
  getGothicEldritchCombatBonus,
  getGothicEldritchStatusTags,
  handleGothicEldritchKillHook,
  initGothicEldritchState,
  isGothicEldritchBiome,
  processGothicEldritchPhaseTick,
  tryGothicEldritchPreventDeath,
} from './gothicEldritchSystem';
import {
  buildInfernalHellscapeMapOverlay,
  getInfernalHellscapeCombatBonus,
  getInfernalHellscapeStatusTags,
  handleInfernalHellscapeKillHook,
  initInfernalHellscapeState,
  isInfernalHellscapeBiome,
  processInfernalHellscapePhaseTick,
  tryInfernalHellscapePreventDeath,
} from './infernalHellscapeSystem';
import {
  buildGiantInsectHiveMapOverlay,
  getGiantInsectHiveCombatBonus,
  getGiantInsectHiveStatusTags,
  handleGiantInsectHiveKillHook,
  initGiantInsectHiveState,
  isGiantInsectHiveBiome,
  processGiantInsectHivePhaseTick,
  tryGiantInsectHivePreventDeath,
} from './giantInsectHiveSystem';
import {
  getEvolutionLineLabel,
  getMonsterById,
  getMonsterStageName,
  MONSTER_MECHANICS,
  MonsterMechanicId,
  pickStarterMonsterForTribute,
} from './monsterTamerCatalog';
import {
  awardMonsterXp,
  ensureTributeMonsterParty,
  processMonsterTamerPhaseUpkeep,
  reviveMonstersAtEndOfNight,
  syncLeadPartnerFields,
} from './monsterTamerSystem';
import {
  HALO_BOSSES,
  HALO_VEHICLES,
  HaloVehicleId,
  rollHaloGrenadeId,
} from './haloCatalog';
import {
  addHaloGrenade,
  ensureHaloSystemState,
  isTributeFightingInHaloVehicle,
  processHaloPhaseMechanics,
} from './haloSystem';
import {
  getDuneCombatBonus,
  getDuneTributeTags,
  runDuneArrakisPhase,
  syncDuneEquipmentFlags,
} from './duneSystem';
import {
  getFalloutCombatBonus,
  getFalloutTributeTags,
  runFalloutWastelandPhase,
  syncFalloutEquipmentFlags,
} from './falloutSystem';
import {
  getHyruleCombatBonus,
  getHyruleMapOverlay,
  getHyruleTributeTags,
  runHyrulePhase,
  tryHyruleDeathSave,
} from './hyruleSystem';
import {
  getArchipelagoCombatBonus,
  getArchipelagoMapOverlay,
  getArchipelagoTributeTags,
  runArchipelagoPhase,
} from './archipelagoSystem';
import {
  getCapitolCombatBonus,
  getCapitolMapOverlay,
  getCapitolTributeTags,
  initCapitolSiegeState,
  isCapitolSiegeMode,
  runCapitolPhase,
} from './capitolSiegeSystem';
import {
  buildMadMaxMapOverlay,
  getMadMaxCombatBonus,
  handleMadMaxDeathHook,
  hasMadMaxGoggles,
  initMadMaxArena,
  processMadMaxPhase,
  tryMadMaxPreventDeath,
} from './madMaxSystem';
import {
  buildStarWarsMapOverlay,
  getStarWarsCombatBonus,
  handleStarWarsDeathHook,
  initStarWarsSystem,
  processStarWarsPhase,
  tryStarWarsPreventDeath,
} from './starWarsSystem';
import {
  buildFnafMapOverlay,
  initFnafPizzeriaState,
  runFnafPhaseTick,
} from './fnafSystem';
import {
  buildClassicHungerGamesMapOverlay,
  getClassicHungerGamesCombatBonus,
  getClassicHungerGamesTributeTags,
  initClassicHungerGamesBiomeState,
  isClassicHungerGamesBiome,
  processClassicHungerGamesPhase,
} from './hungerGamesClassicBiomes';
import {
  buildWonkaMapOverlay,
  getWonkaCombatModifier,
  initWonkaFactoryState,
  processWonkaFactoryPhase,
} from './wonkaSystem';
import {
  buildStarTrekMapOverlay,
  getStarTrekCombatBonus,
  getStarTrekDivisionLabel,
  hasActiveStarTrekBorgDrones,
  hasStarTrekRemodulator,
  initStarTrekSystem,
  processStarTrekPhase,
  tryStarTrekPreventDeath,
} from './starTrekSystem';
import {
  buildGiantHouseMapOverlay,
  getGiantHouseCombatBonus,
  initGiantHouseSystem,
  processGiantHousePhaseTick,
} from './giantHouseSystem';
import {
  buildFantasyBiomeMapOverlay,
  getFantasyBiomeCombatBonus,
  getFantasyBiomeStatusTags,
  initFantasyBiomesState,
  isFantasyOverhaulBiome,
  processFantasyBiomesPhaseTick,
  tryFantasyBiomePreventDeath,
} from './fantasyBiomesSystem';
import {
  getShrekCombatBonus,
  getShrekMapOverlay,
  getShrekTributeTags,
  handleShrekKillRewards,
  hasDragonScaleArmor,
  initShrekSwampState,
  processShrekPhaseMechanics,
} from './shrekSystem';
import {
  getMortalKombatCombatBonus,
  getMortalKombatMapOverlay,
  getMortalKombatTributeTags,
  handleMortalKombatKillRewards,
  initMortalKombatState,
  processMortalKombatPhaseMechanics,
  tryMortalKombatPreventDeath,
} from './mortalKombatSystem';
import {
  getSpringfieldCombatBonus,
  getSpringfieldMapOverlay,
  getSpringfieldTributeTags,
  handleSpringfieldKillRewards,
  hasSpringfieldRadProtection,
  initSpringfieldState,
  processSpringfieldPhaseMechanics,
} from './springfieldSystem';
import {
  getMatrixCombatBonus,
  getMatrixMapOverlay,
  getMatrixTributeTags,
  handleMatrixKillRewards,
  processMatrixPhaseMechanics,
} from './matrixSystem';

const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];
const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

export type BiomeKillCallback = (
  victim: TributeState,
  cause: string,
  killerId: string | null,
  logs: LogEntry[],
  opts?: { skipDeathHook?: boolean }
) => void;

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function ensureTributeBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function ensureSys(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  return state.biomeSystemState;
}

function isMiddleEarth(id: ArenaThemeId): boolean {
  return id.startsWith('lotr_');
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'classic');
  return theme.locationLabels[loc];
}

function addInsanity(t: TributeState, amount: number): void {
  t.insanityPoints = Math.min(t.insanityThreshold + 10, (t.insanityPoints ?? 0) + Math.max(1, Math.round(amount / 15)));
}

function addSanity(t: TributeState, amount: number): void {
  t.insanityPoints = Math.max(0, (t.insanityPoints ?? 0) - Math.max(1, Math.round(amount / 15)));
}

function addPopularity(t: TributeState, delta: number): void {
  t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + delta;
}

/**
 * Recomputes crisp human-readable biome status tags on a tribute for Standings & Snapshot display.
 */
export function refreshTributeBiomeTags(t: TributeState): string[] {
  const bs = t.biomeState;
  const tags: string[] = [];

  // X-Men & Spider-Man Comic Universe Tags
  if (t.mutantFaction === 'xavier' && t.alive) tags.push('Xavier’s School');
  else if (t.mutantFaction === 'brotherhood' && t.alive) tags.push('Brotherhood');
  if ((t.powerDampenedTurns ?? 0) > 0 && t.alive) tags.push('Dampener Collar');
  if (t.mutantCured && t.alive) tags.push('Cured (Lv 0)');
  if (t.krakoaResurrected && t.alive) tags.push('Krakoa Reborn');
  if ((t.dangerRoomFocusTurns ?? 0) > 0 && t.alive) tags.push('Danger Room Focus');
  if (t.secretIdentityStatus === 'protected' && t.alive) tags.push('Secret ID');
  else if (t.secretIdentityStatus === 'exposed' && t.alive) tags.push('ID Exposed!');
  if (t.bugleMenaceMarked && t.alive) tags.push('Bugle Menace');
  if (t.sinisterSixTargetId && t.alive) tags.push('Sinister Six');
  if (t.webWarriorsRallyActive && t.alive) tags.push('Web-Warriors');
  if (t.hasRooftopMobility && t.alive) tags.push('Rooftop Agile');
  if (t.isArkhamInmate && !t.alive) tags.push('Arkham Inmate');
  if (t.lazarusMadnessActive && t.alive) tags.push('Lazarus Madness');
  if ((t.fearToxinTurns ?? 0) > 0 && t.alive) tags.push('Fear-Toxined');
  if (t.gothamPredatorAuraActive && t.alive) tags.push('Predator Aura');
  if ((t.crimeAlleyGritTurns ?? 0) > 0 && t.alive) tags.push('Crime Alley Grit');
  if (t.carryingBodyForLazarusId && t.alive) tags.push('Hauling Ally to Lazarus Pit');
  if (t.lanternColor && t.alive) {
    tags.push(t.secondaryPowerName ? `${t.lanternColor} · Dual-Ring` : `${t.lanternColor} Ring`);
  }
  if (t.ringCharge !== undefined && t.alive) {
    if (t.blueHopeOvercharged && t.ringCharge >= 150) {
      tags.push('200% Hope Overcharge');
    } else if (t.ringCharge < 20) {
      tags.push(`Ring ${t.ringCharge}% LOW`);
    } else {
      tags.push(`Ring ${t.ringCharge}%`);
    }
  }
  if (t.emotionalEntityName && t.alive) {
    tags.push(`Entity: ${t.emotionalEntityName}`);
  }
  if ((t.compassionPacifiedTurns ?? 0) > 0 && t.alive) {
    tags.push('Indigo Pacified');
  }
  if ((t.willpowerSurgeTurns ?? 0) > 0 && t.alive) {
    tags.push('Willpower Surge');
  }
  if ((t.orangePhantomTurns ?? 0) > 0 && t.orangePhantomName && t.alive) {
    tags.push(`Phantom: ${t.orangePhantomName}`);
  }
  if (t.whiteLanternAscended && t.alive) {
    tags.push('White Lantern Ascended');
  }

  if (!bs) {
    t.biomeTags = tags.length > 0 ? tags : undefined;
    return tags;
  }
  if (bs.wonkaHasGobstopper && t.alive) tags.push('Everlasting Gobstopper');
  if (bs.wonkaRefusedSlugworth && t.alive) tags.push('Wonka Heir Candidate');
  if (bs.wonkaBetrayedWonka && t.alive) tags.push('Slugworth Betrayer');
  if (bs.wonkaShrunken && t.alive) tags.push('Wonkavision Shrunken');
  if ((bs.wonkaFizzyCharges ?? 0) > 0 && t.alive) tags.push(`Fizzy Lifting x${bs.wonkaFizzyCharges}`);
  if (bs.forceAlignment === 'light') tags.push('Jedi');
  if (bs.forceAlignment === 'dark_jedi') tags.push('Dark Jedi');
  if (bs.forceAlignment === 'dark') tags.push('Sith');
  if (bs.stDivision && t.alive) tags.push(getStarTrekDivisionLabel(bs.stDivision));
  if (bs.isRedshirt && t.alive) tags.push('Redshirt');
  if (bs.isBorgAssimilated) tags.push('Borg Collective');
  if (bs.stBorgDeassimilated && t.alive) tags.push('Severed from Borg');
  if (bs.stCloakingDevice && (bs.stCloakCharges ?? 0) > 0 && t.alive) tags.push('Cloaking Device');
  if (bs.stHasForcefield && bs.stForcefieldUp && t.alive) tags.push('Forcefield');
  if (bs.stHasTricorder && t.alive) tags.push('Tricorder');
  if (bs.stHasHypospray && (bs.stHyposprayCharges ?? 0) > 0 && t.alive) tags.push('Hypospray');
  if (hasStarTrekRemodulator(t) && t.alive) tags.push('Remodulator');
  if (bs.stHasTransporterBeacon && t.alive) tags.push('Transporter Beacon');
  if ((bs.stKlingonHonor ?? 0) > 0 && t.alive) tags.push('Klingon Honor');
  if ((bs.stRomulanAleTurns ?? 0) > 0 && t.alive) tags.push('Romulan Ale');
  if ((bs.stTribbleCount ?? 0) > 0 && t.alive) tags.push(`Tribbles x${bs.stTribbleCount}`);
  if (bs.stQMark === 'blessed' && t.alive) tags.push('Q Blessed');
  else if (bs.stQMark === 'cursed' && t.alive) tags.push('Q Cursed');
  if (bs.energyShieldUp && t.alive) tags.push('Energy Shield');
  if ((bs.fnafSpringlockSuit || t.armorId === 'fnaf_springlock_suit') && t.alive) tags.push('Springlock Suit');
  if ((bs.fnafCameraIntelTurns ?? 0) > 0 && t.alive) tags.push('CCTV Intel');
  if ((bs.fnafFlashlightCharges ?? 0) > 0 && t.alive) tags.push(`Flashlight x${bs.fnafFlashlightCharges}`);
  if (bs.fnafDoorsLocked && t.alive) tags.push('Blast Doors Locked');
  for (const hgTag of getClassicHungerGamesTributeTags(t)) {
    tags.push(hgTag);
  }
  if (bs.haloOvershield && t.alive) tags.push('Overshield');
  if ((bs.haloActiveCamoTurns ?? 0) > 0 && t.alive) tags.push('Active Camo');
  if (bs.haloOffhandWeaponId && t.alive) tags.push('Dual-Wield');
  if ((bs.haloGrenades?.length ?? 0) > 0 && t.alive) {
    tags.push(
      bs.haloGrenades!.length === 1
        ? '1 Grenade'
        : `${bs.haloGrenades!.length} Grenades`
    );
  }
  if (bs.isFloodInfected) tags.push('Flood Form');
  tags.push(...getMatrixTributeTags(t));
  tags.push(...getSpringfieldTributeTags(t));
  tags.push(...getShrekTributeTags(t));
  tags.push(...getMortalKombatTributeTags(t));
  if (bs.isCyberpsycho) tags.push('Cyberpsycho');
  else if (bs.cyberware && bs.cyberware.length > 0) tags.push(`Chrome x${bs.cyberware.length}`);
  if (bs.terminatorExposed) tags.push('T-800 Exposed');
  if (bs.isZombieWalker) tags.push('Walker');
  else if ((bs.zombieBiteStage ?? 0) > 0 && t.alive) tags.push('Bitten');
  if (bs.hasEvaSuit && t.alive) tags.push('EVA Suit');
  if (bs.hasOneRing) tags.push(`One Ring (${Math.round(bs.ringCorruption ?? 0)}%)`);
  if (bs.hasPalantir) tags.push('Palantír');
  if (bs.elvenGift) tags.push(bs.elvenGift);
  if ((bs.athelasCount ?? 0) > 0 && t.alive) tags.push(`Athelas x${bs.athelasCount}`);
  if ((bs.lembasCount ?? 0) > 0 && t.alive) tags.push(`Lembas x${bs.lembasCount}`);
  if ((bs.miruvorCount ?? 0) > 0 && t.alive) tags.push(`Miruvor x${bs.miruvorCount}`);
  if ((bs.lotrMiruvorSurgeTurns ?? 0) > 0 && t.alive) tags.push('Miruvor Surge');
  if ((bs.lotrBlackBreathTurns ?? 0) > 0 && t.alive) tags.push('Black Breath!');
  if (bs.lotrWhiteTreeBlossom && t.alive) tags.push('White Tree Blossom');
  if (bs.lotrTowerShield && t.alive) tags.push('Tower-Shield');
  if (bs.rohanMount === 'mearas' && t.alive) tags.push('Mearas Steed');
  else if (bs.rohanMount === 'warhorse' && t.alive) tags.push('Rohan Warhorse');
  if (bs.hasOathbreakerPact && t.alive) tags.push('Oathbreaker Pact');
  if ((bs.blastingFireCount ?? 0) > 0 && t.alive) tags.push(`Blasting-Fire x${bs.blastingFireCount}`);
  if ((bs.lotrHornRallyTurns ?? 0) > 0 && t.alive) tags.push('Horn Rally');
  if (bs.lotrHasHornOfGondor && t.alive) tags.push('Horn of Gondor');
  if (bs.hasBlackArrow && t.alive) tags.push('Black Arrow');
  if (bs.hasLakeSkiff && t.alive) tags.push('Lake Skiff');
  if ((bs.laketownGold ?? 0) > 0 && t.alive) tags.push(`${bs.laketownGold} Gold`);
  if (bs.smaugSlayer && t.alive) tags.push('Dragonslayer');
  if ((bs.pipeWeedCount ?? 0) > 0 && t.alive) tags.push(`Pipe-Weed x${bs.pipeWeedCount}`);
  if ((bs.lotrPipeWeedCalmTurns ?? 0) > 0 && t.alive) tags.push('Old Toby Calm');
  if ((bs.lotrFerryWardTurns ?? 0) > 0 && t.alive) tags.push('Ferry Ward');
  if (bs.lotrFellowshipOath && t.alive) tags.push('Fellowship Oath');
  if (bs.lotrAndurilForged && t.alive) tags.push('Andúril');
  if ((bs.lotrMirrorForesightTurns ?? 0) > 0 && t.alive) tags.push('Mirror Foresight');
  if (bs.lotrGaladhrimFavor && t.alive) tags.push('Galadhrim Favor');
  if ((bs.lotrLostOffPathTurns ?? 0) > 0 && t.alive) tags.push('Off Elf-Path');
  if ((bs.lotrEnchantedSleepTurns ?? 0) > 0 && t.alive) tags.push('Enchanted Slumber!');
  if ((bs.lotrSpiderCocoonedTurns ?? 0) > 0 && t.alive) tags.push('Web-Cocooned!');
  if (bs.lotrThranduilCaptive && t.alive) tags.push('Thranduil Captive');
  if (bs.hasArkenstone && t.alive) tags.push(`Arkenstone${(bs.dragonSickness ?? 0) >= 40 ? ` (${Math.round(bs.dragonSickness ?? 0)}% Sickness)` : ''}`);
  if (bs.dwarvenForgedWeapon && t.alive) tags.push('Dwarven-Tempered');
  if (bs.hasBackDoorKey && t.alive) tags.push('Back-Door Key');
  if (bs.ringClaimedDarkLord && t.alive) tags.push('Ring-Lord');
  if (bs.destroyedOneRing && t.alive) tags.push('Ring-Destroyer');
  if ((bs.lidlessEyeMarkedTurns ?? 0) > 0 && t.alive) tags.push('Eye-Marked!');
  if ((bs.sarumanBewitchedTurns ?? 0) > 0 && t.alive) tags.push('Bewitched!');
  if (bs.whiteHandMark && t.alive) tags.push('White Hand');
  if (bs.wizardHouse) tags.push(`${bs.wizardHouse}${bs.spellTier ? ` · Spells Lv.${bs.spellTier}` : ''}`);
  if (bs.styxInvulnerable) tags.push(`Styx (${bs.achillesHeel ?? 'heel'})`);
  if (bs.resurrectedByHades) tags.push('Escaped Hades');
  if (bs.angelStatus === 'blessed') tags.push('Angelic Blessing');
  if (bs.angelStatus === 'fallen') tags.push('Fallen Angel');
  if (bs.sleepingCurse) tags.push('Sleeping Curse');
  if (bs.frogCurse) tags.push('Frog Curse');
  if (bs.mirrorCloneActive) tags.push('Hunted by Clone');
  if ((bs.wantedBounty ?? 0) > 0) tags.push(`Wanted $${bs.wantedBounty}`);
  if (bs.cursedAztecGold) tags.push('Cursed Gold');
  else if ((bs.treasureMapPieces ?? 0) > 0) tags.push(`Map ${bs.treasureMapPieces}/3`);
  if ((bs.killstreakTier ?? 0) > 0) tags.push(`Killstreak T${bs.killstreakTier}`);
  if (bs.uavActive) tags.push('UAV Recon');
  if (bs.shellshocked) tags.push('Shellshocked');
  if (bs.raptorMarked) tags.push('Raptor-Marked');
  if (bs.dinoHasFlareTorch && t.alive) tags.push('Pitch-Flare');
  if ((bs.dinoEggsCount ?? 0) > 0 && t.alive) tags.push(`Dino Egg x${bs.dinoEggsCount}`);
  if ((bs.dinoTarSlowedTurns ?? 0) > 0 && t.alive) tags.push('Tar-Slowed');
  if (bs.iceCaveSheltered && t.alive) tags.push('Painted Cave');
  if ((bs.iceFrostbiteStage ?? 0) >= 2 && t.alive) tags.push('Deep Frostbite');
  else if ((bs.iceFrostbiteStage ?? 0) === 1 && t.alive) tags.push('Glacial Chill');
  if (bs.iceMammothIvoryUpgrade && t.alive) tags.push('Mammoth Ivory');
  tags.push(...getHolidayTributeTags(t));
  tags.push(...getWonderlandStatusTags(t));
  tags.push(...getAlienBiomesStatusTags(t));
  tags.push(...getPredatorBiomesStatusTags(t));
  tags.push(...getNutcrackerStatusTags(t));
  // Wave 2 Biome Tags
  tags.push(...getDuneTributeTags(t));
  tags.push(...getFalloutTributeTags(t));
  tags.push(...getHyruleTributeTags(t));
  tags.push(...getArchipelagoTributeTags(t));
  tags.push(...getCapitolTributeTags(t));
  if ((bs.almondWaterCount ?? 0) > 0 && t.alive) tags.push(`Almond Water x${bs.almondWaterCount}`);
  if (bs.backroomsHasFlashlight && t.alive) tags.push('Flashlight');
  if ((bs.backroomsFiresaltCharges ?? 0) > 0 && t.alive) tags.push(`Firesalt x${bs.backroomsFiresaltCharges}`);
  if ((bs.backroomsLevelKeys ?? 0) > 0 && t.alive) tags.push(`Level Keys ${bs.backroomsLevelKeys}/3`);
  if (bs.backroomsHasRoyalRation && t.alive) tags.push('Royal Ration');
  if (bs.backroomsSurvivedLevelRun && t.alive) tags.push('Level ! Survivor');
  if ((bs.backroomsWretchStage ?? 0) === 1 && t.alive) tags.push('Pre-Wretch');
  if ((bs.backroomsWretchStage ?? 0) >= 2 && t.alive) tags.push('Wretch');
  if (bs.backroomsPartygoerConverted && t.alive) tags.push('Partygoer =)');
  if (bs.backroomsEscapedFrontrooms) tags.push('Escaped to Frontrooms');
  if (bs.partnerMonster && t.alive) {
    const stageLbl = bs.partnerStage === 3 ? 'Apex' : bs.partnerStage === 2 ? 'Stg 2' : 'Stg 1';
    const elLbl = bs.partnerMonsterElement ? ` · ${bs.partnerMonsterElement}` : '';
    tags.push(`${bs.partnerMonster}${elLbl} (${stageLbl})`);
  }
  if (bs.immuneMarked && t.alive) tags.push('Immune-Marked');
  if ((bs.leviathanAcidBurnStacks ?? 0) > 0 && t.alive) tags.push(`Acid Burn ${bs.leviathanAcidBurnStacks}/3`);
  if (bs.leviathanHasShipRaft && t.alive) tags.push('Shipwreck Raft');
  if ((bs.leviathanBlackPowderKegs ?? 0) > 0 && t.alive) tags.push(`Powder Keg x${bs.leviathanBlackPowderKegs}`);
  if ((bs.leviathanAntibodyPhials ?? 0) > 0 && t.alive) tags.push(`Antibody Phial x${bs.leviathanAntibodyPhials}`);
  if (bs.leviathanEjectedEscaped) tags.push('Ejected to Open Ocean');
  if ((bs.dragonWingGroundedTurns ?? 0) > 0 && t.alive) tags.push(`Wings Grounded (${bs.dragonWingGroundedTurns}p)`);
  if (bs.dragonAlphaCrest && t.alive) tags.push('Alpha Wyrm Crest');
  if (bs.dragonFlightSaddle && t.alive) tags.push('Flight-Saddle');
  if (bs.dragonScaleMail && t.alive) tags.push('Dragon-Scale Mail');
  if (bs.dragonHatchlingWingman && t.alive) tags.push('Hatchling Wingman');
  if ((bs.dragonSkyBolas ?? 0) > 0 && t.alive) tags.push(`Sky-Bola x${bs.dragonSkyBolas}`);
  if ((bs.dragonEelLures ?? 0) > 0 && t.alive) tags.push(`Eel Lure x${bs.dragonEelLures}`);
  if ((bs.dragonRootDarts ?? 0) > 0 && t.alive) tags.push(`Dragon-Root x${bs.dragonRootDarts}`);
  if (bs.hasLifejacket && t.alive) tags.push('Lifejacket');
  if (bs.shipLifeboatSecured && t.alive) tags.push('Lifeboat Berth');
  if ((bs.shipSosBoostTurns ?? 0) > 0 && t.alive) tags.push('Marconi SOS Intel');
  if (bs.biodomeDivePodSecured && t.alive) tags.push('Dive-Pod Shelter');
  if (bs.biofilmArmor && t.alive) tags.push('Biofilm');
  if ((bs.atpCharges ?? 0) > 0 && t.alive) tags.push(`ATP x${bs.atpCharges}`);
  if (bs.subwayHasFlare && t.alive) tags.push('Rail Flare');
  if (bs.subwayTransitMap && t.alive) tags.push('Transit Map');
  if ((bs.arcadeTokens ?? 0) > 0 && t.alive) tags.push(`Tokens: ${bs.arcadeTokens}/4`);
  if ((bs.waterparkCameraIntelTurns ?? 0) > 0 && t.alive) tags.push('CCTV Intel');
  if (bs.alcatrazEscaped) {
    tags.push('Escaped the Rock');
  } else if ((bs.escapeRaftParts ?? 0) > 0 && t.alive) {
    tags.push(
      (bs.escapeRaftParts ?? 0) >= 3
        ? bs.escapeRaftUsed
          ? 'Escape Raft (Bay Safe)'
          : 'Escape Raft 3/3'
        : `Raft ${bs.escapeRaftParts}/3`
    );
  }
  if (bs.alcatrazGangBlock && bs.alcatrazGangBlock === t.location && t.alive) {
    tags.push('Cellblock Control');
  }
  if ((bs.coconutCaches ?? 0) > 0 && t.alive) tags.push(`Coconuts x${bs.coconutCaches}`);
  if (bs.hasFlareGun && t.alive) tags.push('Flare Gun');

  // Godzilla: Tokyo Kaiju Zone Tags
  if (bs.hasOrcaEmitter && (bs.orcaCharges ?? 0) > 0 && t.alive) {
    tags.push(`ORCA Emitter (${bs.orcaCharges})`);
  }
  if (bs.kaijuRelicName && t.alive) tags.push(bs.kaijuRelicName);
  if (bs.hasSeismicBeacon && t.alive) tags.push('Seismic Beacon');

  // Original 4 Biomes (Desert, Tundra, Jungle, Ruins)
  if ((bs.desertHeatstrokeTurns ?? 0) > 0 && t.alive) tags.push('Heatstroke');
  if ((bs.desertOasisControlTurns ?? 0) > 0 && t.alive) tags.push('Oasis Control');
  if (bs.desertShadeSheltered && t.alive) tags.push('Canyon Shade');
  if (bs.tundraFrostbitten && t.alive) tags.push('Frostbitten');
  else if (typeof bs.tundraWarmth === 'number' && bs.tundraWarmth <= 50 && t.alive) {
    tags.push(`Warmth ${Math.round(bs.tundraWarmth)}%`);
  }
  if ((bs.tundraSnowShelterTurns ?? 0) > 0 && t.alive) tags.push('Snow Shelter');
  if (bs.tundraSnowAmbushReady && t.alive) tags.push('Snow Ambush');
  if ((bs.tundraTrackHunterTurns ?? 0) > 0 && t.alive) tags.push('Tracking Prey');
  if (bs.jungleInCanopy && t.alive) tags.push('In Canopy');
  if (bs.jungleVenomStage === 2 && t.alive) tags.push('Neurotoxin!');
  else if (bs.jungleVenomStage === 1 && t.alive) tags.push('Jungle Fever');
  if ((bs.jungleAntivenomCount ?? 0) > 0 && t.alive) {
    tags.push(`Antivenom x${bs.jungleAntivenomCount}`);
  }
  if ((bs.jungleBiolumBlessingTurns ?? 0) > 0 && t.alive) tags.push('Biolum Glow');
  if (bs.ruinsHighGround && t.alive) tags.push('Sniper Perch');
  if (bs.ruinsGasMask && t.alive) tags.push('Gas Mask');
  if (bs.ruinsTripwireSet && t.alive) tags.push('Tripwire Rigged');
  if (bs.hasAnebSyringe && t.alive) tags.push('ANEB Syringe');
  if ((bs.radiationSicknessTurns ?? 0) > 0 && t.alive) tags.push('Radiation Sickness');
  if ((bs.mothraBlessingTurns ?? 0) > 0 && t.alive) tags.push('Mothra’s Blessing');
  if ((bs.biollanteTangledTurns ?? 0) > 0 && t.alive) tags.push('Vine-Tangled');
  if ((bs.kongAdrenalineTurns ?? 0) > 0 && t.alive) tags.push('Alpha Surge');
  if (bs.inSubwayShelter && t.alive) tags.push('Subway Shelter');

  // 6 Natural Biomes: Volcano, Bayou, Cavern, Alpine, Savanna, Tropical Island (Expanded)
  if ((bs.volcanoSuperheatedTurns ?? 0) > 0 && t.alive) tags.push('Superheated Blade');
  if (bs.volcanoHasAshRespirator && t.alive) tags.push('Ash Respirator');
  if ((bs.volcanoSulfurChokedTurns ?? 0) > 0 && t.alive) tags.push('Sulfur-Choked');
  if (bs.bayouHasSkiff && t.alive) tags.push('Dugout Skiff');
  if (bs.bayouInMossBlind && t.alive) tags.push('Moss Blind');
  if ((bs.bayouSwampFeverTurns ?? 0) > 0 && t.alive) tags.push('Swamp Fever');
  if (bs.bayouBoggedDown && t.alive) tags.push('Mud-Bogged');
  if (bs.cavernLanternDoused && t.alive) tags.push('Lantern Doused');
  else if (bs.cavernInDarkness && t.alive) tags.push('Pitch-Black');
  if (bs.cavernFlashBlindReady && t.alive) tags.push('Prismatic Flash');
  if ((bs.cavernSporeBombs ?? 0) > 0 && t.alive) tags.push(`Spore-Bomb x${bs.cavernSporeBombs}`);
  if (bs.cavernCaltropsLoc && t.alive) tags.push('Quartz Caltrops');
  if ((bs.alpineHypoxia ?? 0) > 0 && t.alive) tags.push(`Hypoxia Lv.${bs.alpineHypoxia}`);
  else if (bs.alpineAcclimatized && t.alive) tags.push('Acclimatized');
  if ((bs.alpineOxygenCanisters ?? 0) > 0 && t.alive) tags.push(`O2 Canister x${bs.alpineOxygenCanisters}`);
  if ((bs.alpineOxygenBoostTurns ?? 0) > 0 && t.alive) tags.push('O2 Boost');
  if (bs.alpineHasRopeAnchor && t.alive) tags.push('Rope Anchor');
  if (bs.alpineHighGround && t.alive) tags.push('Ridge High-Ground');
  if (bs.savannaStalking && t.alive) tags.push('Tallgrass Stalk');
  if ((bs.savannaScoutedTurns ?? 0) > 0 && t.alive) tags.push('Mesa Scout');
  if (bs.islandHasRainCatcher && t.alive) tags.push('Rain Catcher');
  if (bs.islandHasOutrigger && t.alive) tags.push('Outrigger Raft');
  if (bs.islandSpyglass && t.alive) tags.push('Spyglass');
  if ((bs.islandFireCoralTurns ?? 0) > 0 && t.alive) tags.push('Fire-Coral Cuts');

  // Fury-Road Chrome Wasteland (mad_max)
  if ((bs.madMaxChromeFuryTurns ?? 0) > 0 && t.alive) tags.push('WITNESS ME! (Chrome)');
  if ((bs.madMaxDoofFrenzyTurns ?? 0) > 0 && t.alive) tags.push('Doof Frenzy');
  if (bs.madMaxBloodBagCaptorId && t.alive) tags.push('Blood-Bag Captive');
  if (bs.madMaxBloodBagCaptiveId && t.alive) tags.push('Blood-Bag Captor');
  if (bs.madMaxRadiatorStill && t.alive) tags.push('Radiator-Still');
  if (hasMadMaxGoggles(t) && t.alive) tags.push('Sand-Goggles');
  if ((bs.madMaxThunderdomeWins ?? 0) > 0 && t.alive) tags.push('Thunderdome Champ');

  // Star Wars: Tatooine (star_wars_tatooine)
  if (t.weaponId === 'sw_darksaber' && t.alive) tags.push('Darksaber Wielder');
  if (bs.swHasKraytPearl && t.alive) tags.push('Krayt Pearl');
  if (bs.swHasJetpack && t.alive) tags.push('Jetpack');
  if (bs.swForcePartnerId && bs.swForcePartnerRole && t.alive) {
    const roleLabel =
      bs.swForcePartnerRole === 'master'
        ? 'Force Master'
        : bs.swForcePartnerRole === 'padawan'
        ? 'Padawan'
        : 'Sith Apprentice';
    tags.push(roleLabel);
  }
  if ((bs.swCarboniteFrozenTurns ?? 0) > 0 && t.alive) tags.push('Carbonite Frozen');
  if ((bs.swBountyCredits ?? 0) >= 1000 && t.alive) tags.push(`${bs.swBountyCredits} Cr`);
  if ((bs.swBeskarIngots ?? 0) > 0 && t.alive) tags.push(`Beskar x${bs.swBeskarIngots}`);
  if ((bs.swThermalDetonators ?? 0) > 0 && t.alive) tags.push(`Detonator x${bs.swThermalDetonators}`);

  // Giant's House (giant_house)
  if (bs.giantGrappleHook && t.alive) tags.push('Paperclip Grapple');
  if (bs.giantMatchboxRaft && t.alive) tags.push('Matchbox Raft');
  if (bs.giantRcVehicle && t.alive) tags.push(bs.giantRcVehicle);
  if (bs.giantCatLure && t.alive) tags.push(bs.giantCatLure);
  if (bs.giantMousetrapArmed && t.alive) tags.push('Mousetrap Snare');
  if (bs.giantCrumbTrail && t.alive) tags.push('Crumb Trail');

  // Fantasy Overhaul Biomes (Mirror Citadel, Elven Fae Wood, Mycelium Forest, Grimm Woods)
  for (const ft of getFantasyBiomeStatusTags(t)) {
    if (!tags.includes(ft)) tags.push(ft);
  }

  // Gothic & Eldritch Horror Biomes (Haunted Castle & Innsmouth Harbor)
  for (const gt of getGothicEldritchStatusTags(t)) {
    if (!tags.includes(gt)) tags.push(gt);
  }

  // Infernal Brimstone Hellscape (Soul Debt, Sin Marks, Hellforged, Pure Soul, Halo Shard, Balrog Core)
  for (const it of getInfernalHellscapeStatusTags(t)) {
    if (!tags.includes(it)) tags.push(it);
  }

  // Giant Insect Hive (Royal Jelly stages, Pheromone Mask, Alarm-Marked, Silk-Cocooned, Boss Relics)
  for (const ht of getGiantInsectHiveStatusTags(t)) {
    if (!tags.includes(ht)) tags.push(ht);
  }

  // Kingdom of Camelot (Excalibur, Scabbard, Holy Grail, Knighthood / Oathbreaker, Green Girdle, Warhorse, Merlin/Morgana)
  for (const ct of getCamelotStatusTags(t)) {
    if (!tags.includes(ct)) tags.push(ct);
  }

  // Ancient Egypt & Valley of Kings (Pantheon Patronage, Pharaoh's Curse, Solar Crook & Flail, Ma'at Judgment, Isis Ankh, War-Chariot)
  for (const et of getAncientEgyptStatusTags(t)) {
    if (!tags.includes(et)) tags.push(et);
  }

  // Cross-Biome Starting Gimmicks & Active Env Rule tags
  const cbTags = getCrossBiomeStatusTags(t);
  for (const ct of cbTags) {
    if (!tags.includes(ct)) tags.push(ct);
  }

  t.biomeTags = tags.length > 0 ? tags : undefined;
  return tags;
}

/**
 * Initializes starting biome states at simulation start.
 * For Wizard School, also returns an opening Sorting Ceremony page!
 */
export function initBiomeMechanics(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string,
  buildRosterSnapshot: (state: EngineState) => TributeSnapshot[]
): SimulationPage | null {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const sys = ensureSys(state);
  if (sys.initialized) return null;
  sys.initialized = true;

  const living = getLiving(state);

  // 1. The Capitol: Hidden Holo Pod Grid + Siege Co-Op State
  if (biomeId === 'capitol_city') {
    const podPool = [
      'Black Tar Wave',
      'Light-Beam Incinerator',
      'Meat Grinder Blade',
      'Tracker-Pod Mine',
      'Flesh-Melting Mist',
      'Silver Parachute Bomb',
    ];
    const podDensity = state.config.capitolPodDensity ?? 'standard';
    if (podDensity === 'low') {
      sys.capitolPods = {
        cornucopia: { hidden: [], triggered: [] },
        forest: { hidden: [podPool[4]], triggered: [] },
        field: { hidden: [podPool[0]], triggered: [] },
        lake: { hidden: [podPool[5]], triggered: [] },
      };
    } else if (podDensity === 'gauntlet') {
      sys.capitolPods = {
        cornucopia: { hidden: [pick(podPool, rng), pick(podPool, rng)], triggered: [] },
        forest: { hidden: [podPool[4], podPool[3], podPool[1]], triggered: [] },
        field: { hidden: [podPool[0], podPool[1], podPool[2], podPool[3]], triggered: [] },
        lake: { hidden: [podPool[5], podPool[2], podPool[0]], triggered: [] },
      };
    } else {
      sys.capitolPods = {
        cornucopia: { hidden: [pick(podPool, rng)], triggered: [] },
        forest: { hidden: [podPool[4], podPool[3]], triggered: [] },
        field: { hidden: [podPool[0], podPool[1], podPool[2]], triggered: [] },
        lake: { hidden: [podPool[5], podPool[2]], triggered: [] },
      };
    }
    if (isCapitolSiegeMode(state)) {
      initCapitolSiegeState(state, rng);
    }
  }

  // 2. Star Trek: Assign Starfleet Uniform Divisions, Redshirt Curse flags & starter gear
  if (biomeId === 'star_trek_enterprise') {
    initStarTrekSystem(state, rng);
  }

  // 3. Halo Ring: Initialize vehicle/boss/Flood registries & sparse starter grenades
  if (biomeId === 'halo_ring') {
    ensureHaloSystemState(state);
    for (const t of living) {
      if (rng() < 0.16) {
        addHaloGrenade(t, rollHaloGrenadeId());
      }
    }
  }

  // 3b. Fury-Road Chrome Wasteland (mad_max): Initialize Garage War-Rigs & roaming Doof Wagon
  if (biomeId === 'mad_max') {
    initMadMaxArena(state, rng);
  }

  // 3c. Star Wars: Tatooine: Initialize Docking Bay 94 craft, roaming Outer Rim factions, Jabba bounties & Force kyber state
  const swStartLogs: LogEntry[] = [];
  if (biomeId === 'star_wars_tatooine') {
    initStarWarsSystem(state, rng, swStartLogs, makeEntryId);
    for (const t of living) refreshTributeBiomeTags(t);
  }

  // 4. Machine Wasteland: 1–2 secret T-800/T-1000 Infiltrators
  if (biomeId === 'machine_wasteland' && living.length >= 4) {
    const count = living.length >= 16 ? 2 : 1;
    const pool = [...living];
    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(rng() * pool.length);
      const chosen = pool.splice(idx, 1)[0];
      const bs = ensureTributeBiome(chosen);
      bs.isTerminator = true;
      bs.terminatorExposed = false;
    }
  }

  // 5. USCSS Nostromo (Alien, 1979) & LV-426: Hadley's Hope (Aliens, 1986)
  if (isAlienFranchiseBiome(biomeId)) {
    initAlienBiomesState(state, rng);
  }
  // 5b. Val Verde Jungle (Predator, 1987) & Bouvet Island Pyramid (AVP, 2004)
  if (isPredatorFranchiseBiome(biomeId)) {
    initPredatorBiomesState(state, rng);
  }

  // 6. Middle-Earth (all 12): Spawn The One Ring & Nazgûl + Deep Noise + Kingdoms of Men
  if (isMiddleEarth(biomeId)) {
    const isKingdomOfMen =
      biomeId === 'lotr_minas_tirith' ||
      biomeId === 'lotr_edoras' ||
      biomeId === 'lotr_helms_deep' ||
      biomeId === 'lotr_laketown';
    const isElvenOrWoodland =
      biomeId === 'lotr_rivendell' ||
      biomeId === 'lotr_lothlorien' ||
      biomeId === 'lotr_mirkwood';
    const oneRingSpawnOdds =
      state.config.lotrOneRingEnabled === false
        ? 0
        : isKingdomOfMen || isElvenOrWoodland
        ? 0.35
        : biomeId === 'lotr_shire'
        ? 0.55
        : 1;
    sys.oneRingLocation = oneRingSpawnOdds > 0 && rng() < oneRingSpawnOdds ? pick(OUTER_LOCATIONS, rng) : null;
    sys.oneRingHolderId = null;
    sys.nazgulLocation = sys.oneRingLocation ? pick(OUTER_LOCATIONS, rng) : null;
    if (biomeId === 'lotr_moria' || biomeId === 'lotr_erebor') {
      sys.deepNoiseMeter = 10;
      sys.awakenedBossName = null;
      sys.awakenedBossLocation = null;
    }
    if (biomeId === 'lotr_erebor') {
      sys.arkenstoneHolderId = null;
      sys.arkenstoneLocation = 'cornucopia';
      sys.ereborBackDoorFound = false;
    } else if (biomeId === 'lotr_moria') {
      sys.khazadBridgeShattered = false;
      sys.mazarbulAmbushOccurred = false;
    } else if (biomeId === 'lotr_mordor') {
      sys.oneRingDestroyed = false;
      sys.oneRingDestroyedByName = null;
      sys.lidlessEyeLocation = pick(OUTER_LOCATIONS, rng);
      sys.shelobSlain = false;
    } else if (biomeId === 'lotr_isengard') {
      sys.entsMarching = false;
      sys.isenDamBroken = false;
    }
    if (biomeId === 'lotr_minas_tirith') {
      sys.greatGateIntegrity = 100;
      sys.beaconsLit = false;
      sys.rohirrimReliefTriggered = false;
      sys.witchKingLocation = null;
    } else if (biomeId === 'lotr_edoras') {
      sys.oathbreakerPactClaimed = false;
    } else if (biomeId === 'lotr_helms_deep') {
      sys.helmsDeepStage = 1;
      sys.culvertFortified = false;
      sys.culvertBreached = false;
      sys.hornOfHelmSounded = false;
    } else if (biomeId === 'lotr_laketown') {
      sys.laketownTimberIntegrity = { forest: 100, field: 100, lake: 100 };
      sys.laketownBurningSectors = [];
      sys.smaugFury = 12;
      sys.smaugLocation = null;
      sys.smaugSlain = false;
      sys.smaugSlayerName = null;
    } else if (biomeId === 'lotr_shire') {
      sys.shireRiderAlert = 15;
      sys.shireBlackRiderLocation = null;
      sys.shireTomBombadilCount = 0;
    } else if (biomeId === 'lotr_rivendell') {
      sys.narsilReforgeStage = 0;
      sys.narsilReforgerName = null;
      sys.bruinenWardCooldown = 0;
    } else if (biomeId === 'lotr_lothlorien') {
      sys.dolGuldurPressure = 14;
      sys.dolGuldurRaidLocation = null;
    } else if (biomeId === 'lotr_mirkwood') {
      sys.mirkwoodBarrelEscapes = 0;
    }
  }

  // 7. Shrek's Swamp: Shrek starts in his Swamp with Ogre Rage tracker
  if (biomeId === 'shreks_swamp') {
    initShrekSwampState(state);
  }

  // 7b. Mortal Kombat: Outworld: Sub-Boss, Krypt, Relics & Test Your Luck
  if (biomeId === 'mortal_kombat_outworld') {
    initMortalKombatState(state, rng);
  }

  // 7c. The Simpsons: Springfield: Sector 7G Meltdown, Sideshow Bob & Unique Relics
  if (biomeId === 'springfield') {
    initSpringfieldState(state, rng);
  }

  // 8. Giant's House: Multi-entity Household Ecosystem (Giant, Housecat, Roomba & Elevation)
  if (biomeId === 'giant_house') {
    initGiantHouseSystem(state, rng);
  }

  // 9. Jurassic Caldera: Roaming T-Rex, Dinosaur Nest & Volcanic Tremor Gauge
  if (biomeId === 'jurassic_caldera') {
    sys.trexLocation = pick(OUTER_LOCATIONS, rng);
    sys.dinoNestLoc = rng() < 0.5 ? 'forest' : 'field';
    sys.dinoNestClutchesRemaining = 3;
    sys.dinoRaptorPackLoc = 'forest';
    sys.dinoCalderaTremorActive = false;
    sys.dinoStampedeLoc = null;
  }

  // 9b. Pleistocene Ice-Age Steppe: Migrating Mammoth Herd, Central Hearth Fire & Smilodon Den
  if (biomeId === 'ice_age') {
    sys.iceMammothHerdLoc = pick(OUTER_LOCATIONS, rng);
    sys.iceHearthFireLevel = 72;
    sys.iceHearthExtinguished = false;
    sys.iceHearthControllerId = null;
    sys.iceSmilodonDenLoc = rng() < 0.55 ? 'forest' : 'field';
  }

  // 10. Fantasy Overhaul Biomes (Mirror Citadel, Elven Fae Wood, Mycelium Forest, Grimm Woods)
  if (isFantasyOverhaulBiome(biomeId)) {
    initFantasyBiomesState(state, rng);
  }

  // 11. Holiday Biomes (North Pole, Cursed Harvest Fairground, Rose-Thorn Château)
  if (isHolidayBiome(biomeId)) {
    initHolidayBiome(state, living, rng);
  }
  if (isWonderlandBiome(biomeId)) {
    initWonderlandState(state);
  }

  // 12. Nutcracker Toy Kingdom: Seven-Headed Mouse King, Nutcracker Prince, Drosselmeyer, Sugar Plum & Mainsprings
  if (isNutcrackerBiome(biomeId)) {
    initNutcrackerState(state, living, rng);
  }

  // 13. Transylvanian Haunted Castle & Eldritch Harbor of Innsmouth
  if (isGothicEldritchBiome(biomeId)) {
    initGothicEldritchState(state, rng);
  }

  // 14. Infernal Brimstone Hellscape (Faustian Pacts, Sin Marks, Soul-Forges & 4 Infernal Bosses)
  if (isInfernalHellscapeBiome(biomeId)) {
    initInfernalHellscapeState(state, rng);
  }

  // 15. Giant Insect Hive (Colony Alert, Pheromone Masks, Silk-Cocoons, Royal Jelly & 4 Hive Bosses)
  if (isGiantInsectHiveBiome(biomeId)) {
    initGiantInsectHiveState(state, rng);
  }

  // Wave 2 Biome Initializations
  if (biomeId === 'dune_arrakis') {
    sys.sandwormLocation = pick(OUTER_LOCATIONS, rng);
    sys.wormsignLevel = 20;
    sys.duneLisanAlGaibId = null;
    sys.duneSubatomicCraterLoc = null;
    sys.duneThumperLoc = null;
    sys.duneThumperPlanterId = null;
    sys.duneWormRidesCount = 0;
    sys.duneDetonationsCount = 0;
    for (const t of living) {
      if (rng() < 0.30) {
        if (!t.armorId || t.armorId === 'none') {
          t.armorId = 'dune_stillsuit';
        }
        ensureTributeBiome(t).hasStillsuit = true;
      }
      if (rng() < 0.14) {
        ensureTributeBiome(t).duneShieldActive = true;
      }
      syncDuneEquipmentFlags(t);
    }
  }
  if (biomeId === 'fallout_wasteland') {
    sys.foCaravanLocation = pick(ALL_LOCATIONS, rng);
    sys.foBosLocation = pick(ALL_LOCATIONS, rng);
    sys.foApexLocation = pick(OUTER_LOCATIONS, rng);
    sys.foApexName = rng() < 0.6 ? 'Alpha Deathclaw' : 'Super Mutant Behemoth';
    sys.foRadStormActive = false;
    sys.foCaravanRaided = false;
    sys.foMysteriousStrangerCount = 0;
    sys.foMiniNukesFired = 0;
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      bs.rads = 0;
      bs.foBottlecaps = 10 + Math.floor(rng() * 16);
      if (rng() < 0.35) {
        bs.vatsReady = true;
        bs.foVatsAp = 55;
      }
      if (rng() < 0.30) {
        bs.foStimpaks = 1;
      }
      if (t.armorId === 'none' && rng() < 0.45 && ARMORS['fo_vault_suit']) {
        t.armorId = 'fo_vault_suit';
      }
      syncFalloutEquipmentFlags(t);
    }
  }
  if (biomeId === 'the_backrooms') {
    initializeBackroomsState(state, rng);
  }
  if (biomeId === 'zelda_hyrule') {
    sys.hyruleBloodMoonCount = 0;
    sys.hyruleBloodMoonActive = false;
    sys.hyruleMasterSwordClaimedBy = null;
    sys.hyruleGuardianAlive = true;
    sys.hyruleGuardianLocation = 'field';
    sys.hyruleLynelAlive = true;
    sys.hyruleLynelLocation = pick(OUTER_LOCATIONS, rng);
    sys.hyruleBeedleLocation = pick(ALL_LOCATIONS, rng);
    for (const t of living) {
      const hbs = ensureTributeBiome(t);
      hbs.hyruleRupees = 10 + Math.floor(rng() * 16);
      if (rng() < 0.35) hbs.heartContainers = 1;
    }
  }
  // Monster-Tamer Wilderness starter assignment happens in the dedicated Opening Ceremony block below.
  if (biomeId === 'living_leviathan') {
    initLivingLeviathan(state, rng);
  }
  if (biomeId === 'dragon_rider_peaks') {
    initDragonspireAerie(state, rng);
  }
  if (biomeId === 'camelot') {
    initCamelot(state, rng);
  }
  if (biomeId === 'ancient_egypt') {
    initAncientEgypt(state, rng);
  }
  if (biomeId === 'biodome') {
    sys.biodomeHullIntegrity = 100;
    sys.biodomeSealedSector = null;
    sys.biodomePermanentSealedSector = null;
    sys.biodomeDivePodUnlocked = false;
    sys.biodomeDivePodClaimedBy = null;
  }
  if (biomeId === 'sinking_ocean_liner') {
    sys.oceanFloodLevel = 8;
    sys.floodedDecks = [];
    sys.oceanListMilestone = 0;
    sys.oceanLifeboatsRemaining = 3;
    sys.oceanWirelessAlive = true;
    sys.oceanSosBroadcasted = false;
    sys.oceanBulkheadSealedLoc = null;
    for (const t of living) {
      if (rng() < 0.3) ensureTributeBiome(t).hasLifejacket = true;
    }
  }
  if (biomeId === 'microscopic_petri') {
    sys.tardigradeLocation = pick(OUTER_LOCATIONS, rng);
    sys.pipetteTargetSector = null;
  }
  if (biomeId === 'moor') {
    sys.moorBellLoc = null;
    sys.moorWispLoc = null;
  }
  if (biomeId === 'abandoned_subway') {
    sys.subwayBlackout = false;
    sys.subwayThirdRailLive = rng() < 0.5;
    sys.subwayGhostExpressLoc = null;
  }
  if (biomeId === 'abandoned_waterpark') {
    sys.waterparkPowerOn = false;
    sys.waterparkPowerSabotaged = false;
    sys.waterparkSabotagedLoc = null;
    sys.waterparkCameraHubActive = false;
    sys.waterparkCameraHubOperatorId = null;
    sys.animatronicLocation = pick(OUTER_LOCATIONS, rng);
  }
  if (biomeId === 'fnaf_pizzeria') {
    initFnafPizzeriaState(state, rng);
  }
  if (isClassicHungerGamesBiome(biomeId)) {
    initClassicHungerGamesBiomeState(state);
  }
  if (biomeId === 'willy_wonka_factory') {
    initWonkaFactoryState(state, rng);
  }
  if (biomeId === 'labyrinth_maze') {
    ensureLabyrinthInitialized(state, rng);
  }
  if (biomeId === 'alcatraz_prison') {
    sys.searchlightLocation = pick(['field', 'lake'], rng);
    sys.alcatrazEscapedIds = [];
    sys.alcatrazBreakoutAttemptCount = 0;
    sys.alcatrazGangBlockLoc = null;
    sys.alcatrazGangControllerTeamId = null;
    sys.alcatrazGangControllerName = null;
  }
  if (biomeId === 'tropical_island') {
    sys.islandTidePhase = 'Low Tide';
    sys.shipwreckLooted = false;
    sys.islandSponsorBeaconLoc = null;
    // Seed a handful of waterproof Castaway Signal Flare Guns at the Coral Cove Bloodbath!
    const flareSeedCount = Math.max(2, Math.min(5, Math.round(living.length * 0.14)));
    const shuffledIslanders = [...living].sort(() => rng() - 0.5);
    for (let i = 0; i < Math.min(flareSeedCount, shuffledIslanders.length); i++) {
      ensureTributeBiome(shuffledIslanders[i]).hasFlareGun = true;
    }
  }
  if (biomeId === 'volcano') {
    sys.volcanoMagmaPressure = 25;
    sys.volcanoActiveLavaLoc = null;
    sys.volcanoSulfurLoc = 'field';
  }
  if (biomeId === 'bayou') {
    sys.bayouWaterTable = 40;
    sys.bayouWispLoc = null;
    sys.bayouMarshGasLoc = 'field';
  }
  if (biomeId === 'cavern') {
    sys.cavernResonance = 15;
    sys.cavernEchoSector = null;
    for (const t of living) {
      ensureTributeBiome(t).cavernInDarkness = !t.hasGlowLantern;
    }
  }
  if (biomeId === 'alpine') {
    sys.alpineAvalancheRisk = 20;
    sys.alpineWhiteoutActive = false;
    sys.alpineIceCaveLoc = 'field';
    for (const t of living) {
      if (rng() < 0.14) ensureTributeBiome(t).alpineOxygenCanisters = 1;
    }
  }
  if (biomeId === 'savanna') {
    sys.savannaWaterHoleLevel = 85;
    sys.savannaHerdLoc = 'field';
    sys.savannaVultureLoc = null;
    sys.savannaBrushfireLoc = null;
  }

  // 13b. Star Wars: Tatooine — Optional Opening Force Awakening Roster Page (when Some or All start as Force Users)
  if (
    biomeId === 'star_wars_tatooine' &&
    (state.config.starWarsStartingForceMode === 'some' ||
      state.config.starWarsStartingForceMode === 'all')
  ) {
    const forceEntries: LogEntry[] = [...swStartLogs];
    for (const t of living) {
      const align = t.biomeState?.forceAlignment;
      if (!align) continue;
      const kyber = t.biomeState?.swKyberColor ?? (align === 'dark' ? 'crimson' : align === 'dark_jedi' ? 'purple' : 'blue');
      const roleLabel =
        align === 'light'
          ? 'Jedi (Light Side)'
          : align === 'dark'
          ? 'Sith (Dark Side)'
          : 'Rare Dark Jedi (Twilight of the Force)';
      forceEntries.push({
        id: makeEntryId(),
        category: 'character',
        text: `${t.name} (District ${t.district}) begins attuned to the Force as a ${roleLabel} — ${kyber} kyber resonance.`,
        involvedIds: [t.id],
      });
    }
    const snap = buildRosterSnapshot(state);
    return {
      id: `page_sw_force_awakening`,
      kind: 'training',
      title: 'Awakening of the Force — Jedi & Sith Roster',
      subtitle:
        state.config.starWarsStartingForceMode === 'all'
          ? 'Every tribute steps onto Tatooine awakened in the Force'
          : 'Selected Force-sensitive tributes awaken before the Bloodbath begins',
      dayNumber: 0,
      arenaThemeId: 'star_wars_tatooine',
      bannerLocation: 'cornucopia',
      entries: forceEntries,
      rosterSnapshot: snap,
      startRosterSnapshot: snap,
      isOriginStoriesPage: true,
      biomeMapOverlay: buildBiomeMapOverlay(state),
      startBiomeMapOverlay: buildBiomeMapOverlay(state),
    };
  }

  // 14. Wizard School: Opening Sorting Ceremony Page!
  if (biomeId === 'wizard_school') {
    const entries: LogEntry[] = [
      {
        id: makeEntryId(),
        category: 'gamemaker',
        text: 'Before the Bloodbath begins, the ancient Sorting Hat rests atop every tribute’s head in the Great Hall, dividing the arena into four rival Wizarding Houses.',
      },
    ];
    for (const t of living) {
      let house: 'Gryffindor' | 'Slytherin' | 'Ravenclaw' | 'Hufflepuff';
      if (t.courage === 'brave' && t.morality !== 'evil') house = 'Gryffindor';
      else if (t.morality === 'evil' || (t.cha >= 3 && t.morality === 'neutral')) house = 'Slytherin';
      else if (t.int >= 3) house = 'Ravenclaw';
      else if (t.morality === 'good') house = 'Hufflepuff';
      else house = pick(['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff'] as const, rng);

      const bs = ensureTributeBiome(t);
      bs.wizardHouse = house;
      bs.spellTier = Math.max(1, t.int);
      t.powerName = `House ${house}`;
      t.powerCategory = house;
      t.powerDescription = `Spell Mastery Lv.${bs.spellTier} — boosted alliances with fellow ${house} tributes.`;
      t.powerLevel = Math.min(12, bs.spellTier * 2 + 1);
      refreshTributeBiomeTags(t);

      entries.push({
        id: makeEntryId(),
        category: 'social',
        text: `The Sorting Hat cries "${house.toUpperCase()}!" for ${t.name} (Spell Mastery Lv.${bs.spellTier}).`,
        involvedIds: [t.id],
      });
    }

    const snap = buildRosterSnapshot(state);
    return {
      id: `page_sorting_ceremony`,
      kind: 'training',
      title: 'The Great Hall — Sorting Ceremony',
      subtitle: 'Four rival Houses are sworn before the wands are drawn',
      dayNumber: 0,
      arenaThemeId: 'wizard_school',
      bannerLocation: 'cornucopia',
      entries,
      rosterSnapshot: snap,
      startRosterSnapshot: snap,
      isOriginStoriesPage: true,
      biomeMapOverlay: buildBiomeMapOverlay(state),
      startBiomeMapOverlay: buildBiomeMapOverlay(state),
    };
  }

  // 15. Monster-Tamer Wilderness: Opening Starter Monster Selection Ceremony Page!
  // When cross-biome gimmicks are active, initCrossBiomeMechanics distributes the combined gimmick pool cleanly!
  if (biomeId === 'monster_tamer' && !hasCrossBiomeGimmickPool(state)) {
    const entries: LogEntry[] = [
      {
        id: makeEntryId(),
        category: 'gamemaker',
        text: 'Before the stadium gates rise, every tribute is marched into the iron-barred Containment Sanctuary to choose a bonded starter monster. Out here, battles are fought tooth-and-claw between monsters—and if your monster dies in the ring, the victor’s beast comes for you next.',
      },
    ];
    const usedIds = new Set<string>();
    for (const t of living) {
      const { species, reason } = pickStarterMonsterForTribute(t, usedIds, rng);
      usedIds.add(species.id);
      const mech = MONSTER_MECHANICS[species.mechanicId];
      const bs = ensureTributeBiome(t);
      bs.partnerMonsterId = species.id;
      bs.partnerMonster = species.name;
      bs.partnerMonsterElement = species.element;
      bs.partnerMonsterSecondaryElement = species.secondaryElement;
      bs.partnerMonsterMechanicId = species.mechanicId;
      bs.partnerMonsterKills = 0;
      const startTier = state.config.companionStartingTier ?? 'mixed';
      const hasStage2 = species.maxStage >= 2;
      bs.partnerStage = startTier === 'apex' && hasStage2 ? 2 : 1;
      const startLevel = startTier === 'apex' ? 5 : startTier === 'hatchlings' ? 1 : (rng() < 0.28 ? 2 : 1);
      const party = ensureTributeMonsterParty(t, startLevel);
      const lead = party[0];

      // Mirror key details into standard power fields for seamless inspector & badge compatibility
      const statTotal =
        species.stats.atk + species.stats.def + species.stats.spd + species.stats.spec;
      t.powerName = species.name;
      const typeLabel = species.secondaryElement
        ? `${species.element}/${species.secondaryElement}`
        : species.element;
      t.powerCategory = `${typeLabel} · ${species.rarity} · ${species.archetype}`;
      t.powerDescription = `${species.epithet} — Evolution: ${getEvolutionLineLabel(species)}. Signature: ${species.signatureMove}. Passive (${mech.name}): ${mech.shortDesc}`;
      t.powerLevel = Math.min(12, Math.max(4, Math.round(statTotal / 3.2)));
      syncLeadPartnerFields(t);

      const blurb = species.selectionBlurb.replace(/\{name\}/g, t.name);
      entries.push({
        id: makeEntryId(),
        category: 'wildlife',
        text: `${t.name} bonds with ${species.name} (${typeLabel} · ${species.rarity} — ${species.epithet}), ${reason}. ${blurb} [ATK ${species.stats.atk} · DEF ${species.stats.def} · SPD ${species.stats.spd} · SPEC ${species.stats.spec} | Moves: ${lead?.moves.join(', ') || species.signatureMove} | Passive: ${mech.name} | Belt: 4 Snare, 1 Dread Orb]`,
        involvedIds: [t.id],
      });
    }

    const snap = buildRosterSnapshot(state);
    return {
      id: `page_starter_monster_selection`,
      kind: 'training',
      title: 'The Containment Sanctuary — Starter Monster Selection',
      subtitle: 'Every tribute claims a bonded killer before the stadium gates open',
      dayNumber: 0,
      arenaThemeId: 'monster_tamer',
      bannerLocation: 'cornucopia',
      entries,
      rosterSnapshot: snap,
      startRosterSnapshot: snap,
      isOriginStoriesPage: true,
      isMonsterStarterPage: true,
      biomeMapOverlay: buildBiomeMapOverlay(state),
      startBiomeMapOverlay: buildBiomeMapOverlay(state),
    };
  }

  for (const t of living) refreshTributeBiomeTags(t);
  return null;
}

/**
 * Combat modifier hook invoked by `getCombatScore` for every living/active tribute.
 */
export function getBiomeCombatBonus(
  t: TributeState,
  isNight = false,
  state: EngineState | null = null
): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;

  // Star Wars Force & Tatooine bonuses are computed via getStarWarsCombatBonus below
  if (bs.isBorgAssimilated) bonus += 2.5;
  if (bs.isFloodInfected) bonus += 2.0;
  bonus += getMatrixCombatBonus(t);
  bonus += getSpringfieldCombatBonus(t);
  bonus += getShrekCombatBonus(t, null);
  bonus += getMortalKombatCombatBonus(t, null, isNight);
  bonus += getWonkaCombatModifier(t);
  bonus += getHolidayCombatBonus(t, isNight);
  bonus += getWonderlandCombatBonus(t);
  bonus += getAlienBiomesCombatBonus(t);
  bonus += getPredatorBiomesCombatBonus(t);
  bonus += getGiantHouseCombatBonus(t);
  bonus += getFantasyBiomeCombatBonus(t, state, isNight);
  if (bs.cyberware && bs.cyberware.length > 0) bonus += Math.min(3.5, bs.cyberware.length * 1.2);
  if (bs.isCyberpsycho) bonus += 2.0;
  if (bs.isTerminator) bonus += 2.5;
  if (bs.hasOneRing) bonus += 1.5;
  if (bs.elvenGift === 'Phial of Galadriel') bonus += isNight ? 1.8 : 1.0;
  if ((bs.lotrMiruvorSurgeTurns ?? 0) > 0) bonus += 1.4;
  if ((bs.lotrBlackBreathTurns ?? 0) > 0) bonus -= 2.0;
  if (bs.lotrTowerShield) bonus += 1.2;
  if ((bs.lotrHornRallyTurns ?? 0) > 0) bonus += 1.6;
  if (bs.rohanMount && t.location !== 'forest') {
    const isCavalryWeapon =
      t.weaponId === 'lotr_rohan_spear' ||
      t.weaponId === 'lotr_herugrim_sword' ||
      t.weaponId === 'lotr_rohan_javelins' ||
      t.weaponId === 'lotr_anduril_sword';
    if (t.location === 'field') {
      bonus += (bs.rohanMount === 'mearas' ? 2.4 : 1.7) + (isCavalryWeapon ? 0.6 : 0);
    } else {
      bonus += bs.rohanMount === 'mearas' ? 1.1 : 0.7;
    }
  }
  if ((bs.blastingFireCount ?? 0) > 0) bonus += 1.5;
  if (bs.hasLakeSkiff) bonus += 0.8;
  if (bs.smaugSlayer) bonus += 1.5;
  if (bs.lotrFellowshipOath && t.teamId) bonus += 1.2;
  if (bs.lotrAndurilForged && t.weaponId === 'lotr_anduril_sword') bonus += 1.5;
  if ((bs.lotrMirrorForesightTurns ?? 0) > 0) bonus += 2.0;
  if (bs.lotrGaladhrimFavor && t.location === 'forest') bonus += 1.0;
  if (
    t.location === 'forest' &&
    (t.weaponId === 'lotr_elven_longbow' || t.weaponId === 'lotr_ithilien_bow' || t.weaponId === 'bow') &&
    (bs.lotrGaladhrimFavor || bs.elvenGift === 'Elven Cloak')
  ) {
    bonus += 1.2;
  }
  if ((bs.lotrLostOffPathTurns ?? 0) > 0) bonus -= 1.2;
  if ((bs.lotrEnchantedSleepTurns ?? 0) > 0) bonus -= 4.0;
  if ((bs.lotrSpiderCocoonedTurns ?? 0) > 0) bonus -= 3.5;
  if (bs.dwarvenForgedWeapon) bonus += 1.2;
  if (bs.ringClaimedDarkLord) bonus += 3.0;
  if (bs.destroyedOneRing) bonus += 1.5;
  if (bs.whiteHandMark) bonus += 1.3;
  if ((bs.sarumanBewitchedTurns ?? 0) > 0) bonus -= 1.2;
  if ((bs.floodedPitSlowTurns ?? 0) > 0 && t.location === 'field') bonus -= 1.0;
  if ((bs.lidlessEyeMarkedTurns ?? 0) > 0) bonus -= 1.0;
  bonus += getGothicEldritchCombatBonus(state, t, isNight);
  bonus += getInfernalHellscapeCombatBonus(state, t, isNight);
  bonus += getGiantInsectHiveCombatBonus(state, t);
  if (state) {
    bonus += getBackroomsCombatModifier(state, t).bonus;
    bonus += getLivingLeviathanCombatModifier(state, t).bonus;
    bonus += getDragonspireCombatModifier(state, t).bonus;
    bonus += getCamelotCombatModifier(state, t).bonus;
    bonus += getAncientEgyptCombatModifier(state, t).bonus;
  }
  if (bs.spellTier) bonus += bs.spellTier * 0.65;
  if (bs.usedUnforgivable) bonus += 1.5;
  if (bs.styxInvulnerable) bonus += 3.0;
  if (bs.angelStatus === 'blessed') bonus += 1.5;
  if (bs.angelStatus === 'fallen') bonus += 3.0;
  if (bs.sleepingCurse) bonus -= 4.0;
  if (bs.frogCurse) bonus -= 3.5;
  if (bs.cursedAztecGold && isNight) bonus += 2.5;
  if (bs.uavActive) bonus += 1.5;
  if (bs.shellshocked) bonus -= 1.5;
  bonus += getNutcrackerCombatBonus(t);

  // Wave 2 Biome Combat Modifiers
  bonus += getDuneCombatBonus(t);
  bonus += getFalloutCombatBonus(t);
  bonus += getHyruleCombatBonus(t);
  bonus += getArchipelagoCombatBonus(t);
  bonus += getCapitolCombatBonus(t);
  if (bs.partnerMonster && !bs.partnerMonsterId) {
    bonus += bs.partnerStage === 3 ? 3.8 : bs.partnerStage === 2 ? 2.4 : 1.2;
  }
  if ((bs.atpCharges ?? 0) > 0) bonus += Math.min(2.5, (bs.atpCharges ?? 0) * 1.1);
  if (bs.hasFlareGun) bonus += 1.6;
  if ((bs.coconutCaches ?? 0) >= 2) bonus += 0.9;
  if ((bs.fnafCameraIntelTurns ?? 0) > 0) bonus += 1.1;
  if (bs.fnafSpringlockSuit || t.armorId === 'fnaf_springlock_suit') bonus += 1.2;
  if (bs.fnafDoorsLocked && t.location === 'field') bonus += 1.0;
  bonus += getClassicHungerGamesCombatBonus(t);

  // Godzilla: Tokyo Kaiju Zone Combat Modifiers
  if (bs.kaijuRelicId === 'dorsal_bone_axe') bonus += 3.0;
  else if (bs.kaijuRelicId === 'mechagodzilla_plating') bonus += 2.5;
  else if (bs.kaijuRelicId === 'mothra_silk_cloak' || bs.kaijuRelicId === 'g_cell_regen') {
    bonus += 1.5;
  }
  if ((bs.mothraBlessingTurns ?? 0) > 0) bonus += 1.5;
  if ((bs.kongAdrenalineTurns ?? 0) > 0) bonus += 1.0;
  if ((bs.radiationSicknessTurns ?? 0) > 0) bonus -= 1.2;
  if ((bs.biollanteTangledTurns ?? 0) > 0) bonus -= 1.0;

  // Original 4 Biomes Combat Modifiers (Desert, Tundra, Jungle, Ruins)
  if ((bs.desertHeatstrokeTurns ?? 0) > 0) bonus -= 1.5;
  if ((bs.desertOasisControlTurns ?? 0) > 0) bonus += 1.3;
  if (bs.tundraFrostbitten) bonus -= 1.6;
  if ((bs.tundraTrackHunterTurns ?? 0) > 0) bonus += 1.4;
  if (bs.tundraSnowAmbushReady) bonus += 1.2;
  if (bs.jungleInCanopy) bonus += 1.6;
  if (bs.jungleVenomStage === 2) bonus -= 2.2;
  else if (bs.jungleVenomStage === 1) bonus -= 1.2;
  if ((bs.jungleBiolumBlessingTurns ?? 0) > 0) bonus += 1.2;
  if (bs.ruinsHighGround) bonus += 1.8;
  if (bs.ruinsTripwireSet) bonus += 1.1;
  if (bs.ruinsVaultGearBonus) bonus += 1.0;

  // 6 Natural Biomes Combat Modifiers
  if ((bs.volcanoSuperheatedTurns ?? 0) > 0) bonus += 1.6;
  if ((bs.volcanoSulfurChokedTurns ?? 0) > 0) bonus -= 1.4;
  if (bs.bayouHasSkiff) bonus += 1.2;
  if (bs.bayouInMossBlind) bonus += 1.1;
  if ((bs.bayouSwampFeverTurns ?? 0) > 0) bonus -= 1.3;
  if (bs.bayouBoggedDown) bonus -= 1.0;
  if (bs.cavernFlashBlindReady) bonus += 1.4;
  if (bs.cavernInDarkness) bonus -= 1.1;
  else if (bs.cavernLanternDoused) bonus -= 0.5;
  if ((bs.alpineHypoxia ?? 0) > 0) bonus -= (bs.alpineHypoxia ?? 0) * 0.7;
  if ((bs.alpineOxygenBoostTurns ?? 0) > 0) bonus += 1.5;
  if (bs.alpineHighGround) bonus += 1.3;
  if (bs.savannaStalking) bonus += 1.3;
  if ((bs.savannaScoutedTurns ?? 0) > 0) bonus += 0.9;
  if (bs.islandSpyglass) bonus += 0.8;
  if (bs.islandHasOutrigger) bonus += 0.7;
  if ((bs.islandFireCoralTurns ?? 0) > 0) bonus -= 0.9;

  // Fury-Road Chrome Wasteland (mad_max)
  bonus += getMadMaxCombatBonus(null, t);

  // Star Wars: Tatooine (base Force, Beskar robes, Krayt Pearl, Sith Rage, Jetpack, Carbonite)
  bonus += getStarWarsCombatBonus(t, null);

  // Dino Caldera, Ice Age, Ocean Liner, Biodome, Waterpark & Alcatraz Combat Modifiers
  if ((bs.dinoTarSlowedTurns ?? 0) > 0) bonus -= 1.2;
  if (bs.dinoHasFlareTorch) bonus += 0.6;
  if ((bs.iceFrostbiteStage ?? 0) >= 2) bonus -= 1.4;
  else if ((bs.iceFrostbiteStage ?? 0) === 1) bonus -= 0.7;
  if (bs.iceCaveSheltered) bonus += 0.7;
  if ((bs.iceTarStuckTurns ?? 0) > 0) bonus -= 1.1;
  if (bs.iceMammothIvoryUpgrade) bonus += 0.8;
  if (bs.shipLifeboatSecured) bonus += 1.0;
  if ((bs.shipBulkheadTrappedTurns ?? 0) > 0) bonus -= 1.1;
  if ((bs.shipSosBoostTurns ?? 0) > 0) bonus += 0.9;
  if (bs.biodomeDivePodSecured) bonus += 1.5;
  if ((bs.waterparkCameraIntelTurns ?? 0) > 0) bonus += 1.1;
  if (bs.alcatrazGangBlock && bs.alcatrazGangBlock === t.location) bonus += 0.9;

  // Star Trek: U.S.S. Enterprise (Divisions, Klingon Honor, Romulan Ale, De-Assimilated, Q Mark)
  bonus += getStarTrekCombatBonus(t, null);

  // Cross-Biome Starting Gimmicks & Active Modifiers
  bonus += getCrossBiomeCombatBonus(state, t, isNight);

  return bonus;
}

/**
 * Checks whether a tribute's biome protection cancels a fatal blow BEFORE death is finalized
 * (Halo Energy Shield, Leprechaun Wish cheat-death, River Styx Invulnerability vs non-Achilles Heel, Cursed Aztec Gold at night).
 */
export function tryBiomePreventDeath(
  victim: TributeState,
  cause: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  isNight: boolean
): boolean {
  const bs = victim.biomeState;
  if (!bs || !victim.alive) return false;
  const lowerCause = cause.toLowerCase();

  // Holiday Biomes: Zoltar Fortune-Teller Token (Fairground) & Clockwork Toy-Soldier Sacrifice (North Pole)
  if (tryHolidayPreventDeath(victim, cause, state, logs, makeEntryId, refreshTributeBiomeTags)) {
    return true;
  }
  if (tryWonderlandFatalSave(state, victim, cause, logs, makeEntryId)) {
    refreshTributeBiomeTags(victim);
    return true;
  }
  if (tryAlienBiomesFatalSave(state, victim, cause, logs, makeEntryId, Math.random)) {
    refreshTributeBiomeTags(victim);
    return true;
  }
  if (tryPredatorBiomesFatalSave(state, victim, cause, logs, makeEntryId, Math.random)) {
    refreshTributeBiomeTags(victim);
    return true;
  }
  if (tryNutcrackerFatalSave(state, victim, cause, logs, makeEntryId, rng)) {
    refreshTributeBiomeTags(victim);
    return true;
  }
  if (tryCrossBiomeFatalSave(state, victim, cause, logs, makeEntryId)) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  // Halo Energy Shield absorbs sudden lethal blows on foot (NEVER while fighting inside a Halo vehicle,
  // NEVER on vehicle explosions because applyHaloVehicleDamage already handles explosion shield saves,
  // and NEVER during an execution of an already-downed tribute!).
  if (
    bs.energyShieldUp &&
    !/execut|finish|no mercy|downed/i.test(lowerCause) &&
    !(
      state.config.arenaThemeId === 'halo_ring' &&
      (isTributeFightingInHaloVehicle(state, victim) || /explod|vehicle/i.test(lowerCause))
    )
  ) {
    bs.energyShieldUp = false;
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `${victim.name}’s shimmering Energy Shield flares brightly and absorbs the lethal blow (${cause}), shattering just in time to save ${victim.name}’s life!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // River Styx Invulnerability (deflects anything except Achilles' Heel!)
  if (bs.styxInvulnerable && bs.achillesHeel) {
    const heelHit =
      (bs.achillesHeel === 'ranged' && /arrow|bow|gun|blaster|shot|sniper|spear|thrown|laser/i.test(lowerCause)) ||
      (bs.achillesHeel === 'fire' && /fire|burn|flame|lava|explos|plasma|thermal|solar/i.test(lowerCause)) ||
      (bs.achillesHeel === 'betrayal' && /betray|poison|sleep|backstab|ambush/i.test(lowerCause)) ||
      (bs.achillesHeel === 'blade' && /sword|knife|axe|blade|slash|stab|scythe|claw/i.test(lowerCause));
    if (!heelHit && rng() < 0.72) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `The dark waters of the River Styx turn aside the killing blow (${cause}) — ${victim.name}’s Achilles’ heel (${bs.achillesHeel}) remains untouched!`,
        involvedIds: [victim.id],
      });
      return true;
    }
  }

  // Pirate Cove: Cursed Aztec Gold grants nocturnal skeletal immunity to normal blades
  if (
    bs.cursedAztecGold &&
    isNight &&
    /sword|knife|blade|cutlass|dagger|axe|spear/i.test(lowerCause) &&
    rng() < 0.7
  ) {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `Moonlight strips the flesh from ${victim.name}’s bones — under the Curse of the Aztec Gold, the blade passes harmlessly through ${victim.name}’s skeletal ribs!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Shrek's Swamp: Dragon-Scale Knight Armor shrugs off lethal dragonfire / flames!
  if (
    state.config.arenaThemeId === 'shreks_swamp' &&
    hasDragonScaleArmor(victim) &&
    /fire|flame|burn|dragon|scorch|inferno/i.test(lowerCause) &&
    rng() < 0.8
  ) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `DRAGON-SCALE SHIELDING! Forged from Castle Dragon scales, ${victim.name}’s Dragon-Scale Knight Armor turns aside the lethal flames (${cause}) completely unscathed!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Mortal Kombat: Outworld: Kronika's Hourglass Shard / Temporal Sand rewind
  if (
    state.config.arenaThemeId === 'mortal_kombat_outworld' &&
    tryMortalKombatPreventDeath(victim, cause, logs, rng, makeEntryId)
  ) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  // The Simpsons: Springfield: Hazmat/Radioactive Suit shields radiation & meltdown; Blinky Gills shield lake sludge
  if (state.config.arenaThemeId === 'springfield') {
    if (
      hasSpringfieldRadProtection(victim) &&
      /radiation|sector 7g|meltdown|plutonium|fallout|sludge/i.test(lowerCause) &&
      rng() < 0.82
    ) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `HAZMAT SHIELDING! ${victim.name}’s ${ARMORS[victim.armorId!]?.name ?? 'Springfield Nuclear Hazmat Suit'} seals out the lethal radiation (${cause}), keeping ${victim.name} alive!`,
        involvedIds: [victim.id],
      });
      return true;
    }
    if (
      bs.mutation === 'blinky_gills' &&
      /sludge|lake|flood|wave|drown|water/i.test(lowerCause) &&
      rng() < 0.85
    ) {
      const vPoss = victim.pronouns === 'he/him' ? 'his' : victim.pronouns === 'she/her' ? 'her' : 'their';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `BLINKY GILLS SAVE! Flaring ${vPoss} mutated Blinky gills, ${victim.name} swims straight through the lethal surge (${cause}) unharmed!`,
        involvedIds: [victim.id],
      });
      return true;
    }
  }

  // Machine Wasteland: Hidden Terminator endoskeleton shrugs off first fatal non-heavy hit and exposes itself!
  if (bs.isTerminator && !bs.terminatorExposed && !/explos|lava|melt|plasma|nuke|disintegrat/i.test(lowerCause)) {
    bs.terminatorExposed = true;
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `Flesh tears away from ${victim.name} to reveal a gleaming chrome T-800 endoskeleton and glowing red optics — the Infiltrator Terminator shrugs off the fatal strike (${cause})!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Wave 2 Death-Prevention Hooks
  // Fallout: Powered T-51b / X-01 Power Armor absorbs a lethal non-combat hazard strike (drains 1 Fusion Core)
  if (state.config.arenaThemeId === 'fallout_wasteland') {
    syncFalloutEquipmentFlags(victim);
  }
  if (bs.hasPowerArmor && (bs.foFusionCores ?? 0) > 0 && rng() < 0.55) {
    const model = bs.foPowerArmorModel ?? 'T-51b';
    bs.foFusionCores = Math.max(0, (bs.foFusionCores ?? 1) - 1);
    const coreNote =
      bs.foFusionCores === 0
        ? ' — the Fusion Core burns dry, locking the frame unpowered!'
        : ` (${bs.foFusionCores} Fusion Core${bs.foFusionCores === 1 ? '' : 's'} remaining).`;
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `${victim.name}’s ${model} Power Armor hydraulics lock and absorb the fatal blow (${cause}), saving ${victim.name}’s life${coreNote}`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Zelda: Hyrule — Daruk's Protection, Mipha's Grace, Fairy-in-a-Bottle, Heart Container saves
  if (
    state.config.arenaThemeId === 'zelda_hyrule' &&
    tryHyruleDeathSave(state, victim, cause, null, logs, rng, makeEntryId, refreshTributeBiomeTags)
  ) {
    return true;
  }

  // Monster-Tamer: Only Carapace Bulwark / Spore Suture can buffer NON-COMBAT environmental hazards.
  // In monster combat, if your monster falls, the dark twist applies—no safe blackouts!
  if (
    state.config.arenaThemeId === 'monster_tamer' &&
    bs.partnerMonsterId &&
    (bs.partnerMonsterMechanicId === 'chitin_aegis' || bs.partnerMonsterMechanicId === 'mycelial_tether') &&
    !/killed by|monster|battle|duel|slaughter|execution|combat|ambush/i.test(lowerCause) &&
    rng() < 0.35
  ) {
    const monName = bs.partnerMonster ?? 'companion monster';
    logs.push({
      id: makeEntryId(),
      category: 'wildlife',
      text: `${victim.name}’s ${monName} braces its body against the environmental hazard (${cause}), absorbing the worst of the shock so ${victim.name} escapes!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // The Backrooms: Capped, scaled Panic Noclip glitch / Emergency Level Key Warp
  if (
    state.config.arenaThemeId === 'the_backrooms' &&
    tryBackroomsPanicNoclip(state, victim, cause, logs, makeEntryId, addInsanity, rng)
  ) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  // Kingdom of Camelot (and Cross-Biome Relic Quest): Excalibur's Scabbard, Green Girdle, Holy Grail & Merlin's Prophecy saves
  if (tryCamelotPreventDeath(state, victim, cause, logs, rng, makeEntryId)) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  // Ancient Egypt & Valley of Kings (and Cross-Biome Pantheon / Plagues): Isis Ankh of Rebirth & War-Chariot Breakout saves
  if (tryAncientEgyptPreventDeath(state, victim, cause, logs, rng, makeEntryId)) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  // Sinking Ocean Liner: Cork Lifejacket rescues tribute from flooding/water death
  if (bs.hasLifejacket && /flood|drown|plunge|wave|tide|atlantic|water|hypotherm/i.test(lowerCause) && rng() < 0.72) {
    bs.hasLifejacket = false;
    victim.location = 'cornucopia';
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `${victim.name}’s cork lifejacket buoys them above the icy surge (${cause}), letting ${victim.name} claw back onto the Boat Deck!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Microscopic Petri Dish: Symbiotic Biofilm blocks chemical/acid/toxin death
  if (bs.biofilmArmor && /acid|bleach|penicillin|enzyme|poison|toxic|lytic|dissolv/i.test(lowerCause) && rng() < 0.75) {
    bs.biofilmArmor = false;
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `${victim.name}’s waxy Biofilm membrane blisters and dissolves away, shielding ${victim.name} from (${cause})!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Middle-Earth Kingdoms of Men Death-Prevention Hooks
  // Edoras: Oathbreaker Pact spectral defense (once)
  if (bs.hasOathbreakerPact) {
    bs.hasOathbreakerPact = false;
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `THE DEAD KEEP THEIR OATH: Translucent emerald warriors of Dunharrow surge around ${victim.name}, shattering the fatal blow (${cause}) before fading into mountain mist!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Edoras: Mounted cavalry escape across open terrain (not Dunharrow cliffs)
  if (
    bs.rohanMount &&
    victim.location !== 'forest' &&
    /fire|stampede|trampl|warg|wolf|ambush|flee|pursu|arrow|squall|wildfire/i.test(lowerCause) &&
    rng() < (bs.rohanMount === 'mearas' ? 0.68 : 0.48)
  ) {
    const dest: LocationId = victim.location === 'field' ? 'cornucopia' : 'field';
    const mountName = bs.rohanMount === 'mearas' ? 'silver Mearas steed' : 'Rohirrim warhorse';
    victim.location = dest;
    if (bs.rohanMount === 'warhorse' && rng() < 0.35) {
      bs.rohanMount = undefined;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${victim.name}’s ${mountName} bolts through (${cause}) and carries ${victim.name} safely to ${locLabel(state, dest)}, before bolting off exhausted into the steppe!`,
        involvedIds: [victim.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${victim.name} spurs their ${mountName} into a blinding gallop, outrunning (${cause}) straight to ${locLabel(state, dest)}!`,
        involvedIds: [victim.id],
      });
    }
    refreshTributeBiomeTags(victim);
    return true;
  }

  // Minas Tirith: Gondor Tower-Shield shatters to block a lethal strike or siege hazard
  if (
    bs.lotrTowerShield &&
    /arrow|volley|boulder|catapult|trebuchet|spear|sword|cleave|orc|troll|killed by|combat|duel/i.test(lowerCause) &&
    rng() < 0.48
  ) {
    bs.lotrTowerShield = false;
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `${victim.name} raises their Gondor Tower-Shield just in time — the white-tree steel splinters apart absorbing (${cause}), saving ${victim.name}’s life!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Helm's Deep: Last-ditch Isengard Blasting-Fire detonation
  if (
    (bs.blastingFireCount ?? 0) > 0 &&
    /killed by|ambush|uruk|orc|combat|duel|ladder|siege/i.test(lowerCause) &&
    rng() < 0.52
  ) {
    bs.blastingFireCount = Math.max(0, (bs.blastingFireCount ?? 1) - 1);
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `Cornered by (${cause}), ${victim.name} hurls an Isengard Blasting-Fire satchel at the ground — the thunderous flash-blast throws back the threat so ${victim.name} scrambles clear!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Lake-town: Wooden Skiff saves tribute from burning stilts, collapses, or freezing Long Lake plunges
  if (
    bs.hasLakeSkiff &&
    /drown|plunge|water|lake|fire|burn|stilt|piling|collapse|wave|smaug|hypotherm/i.test(lowerCause) &&
    rng() < 0.68
  ) {
    victim.location = 'cornucopia';
    if (rng() < 0.45) {
      bs.hasLakeSkiff = false;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${victim.name} leaps into their Lake Skiff and poles frantically clear of (${cause}) — the boat splinters against the Great Town Hall dock as ${victim.name} hauls ashore alive!`,
        involvedIds: [victim.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${victim.name} cuts the mooring line and rows their Lake Skiff clear of (${cause}), gliding safely back to ${locLabel(state, 'cornucopia')}!`,
        involvedIds: [victim.id],
      });
    }
    refreshTributeBiomeTags(victim);
    return true;
  }

  // The Shire: Bucklebury Ferry Ward actively blocks Nazgûl / Black Rider pursuit kills
  if (
    (bs.lotrFerryWardTurns ?? 0) > 0 &&
    /nazgûl|black rider|morgul|wraith|black breath|fell beast/i.test(lowerCause)
  ) {
    bs.lotrFerryWardTurns = 0;
    victim.location = 'lake';
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `BUCKLEBURY FERRY WARD SAVES! Sprinting onto the Brandywine raft, ${victim.name} shoves off into deep running water — leaving (${cause}) hissing impotently on the misty shore!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // Lothlórien: Mirror of Galadriel Foresight warns tribute in time to evade a fatal hazard or ambush
  if (
    (bs.lotrMirrorForesightTurns ?? 0) > 0 &&
    !/starv|dehydrat|bleed|bled out|infect|hypotherm|illness/i.test(lowerCause) &&
    rng() < 0.58
  ) {
    bs.lotrMirrorForesightTurns = 0;
    refreshTributeBiomeTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `MIRROR FORESIGHT SAVES! Recalling a shimmering warning from Galadriel’s silver basin, ${victim.name} sidesteps (${cause}) a heartbeat before it strikes — escaping with their life!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  if (tryMadMaxPreventDeath(victim, cause, state, logs, rng, makeEntryId)) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  if (tryStarWarsPreventDeath(state, victim, cause, null, logs, rng, makeEntryId)) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  if (
    state.config.arenaThemeId === 'star_trek_enterprise' &&
    tryStarTrekPreventDeath(victim, cause, state, logs, rng, makeEntryId)
  ) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  if (
    isFantasyOverhaulBiome(state.config.arenaThemeId) &&
    tryFantasyBiomePreventDeath(victim, cause, state, logs, rng, makeEntryId)
  ) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  if (
    isGothicEldritchBiome(state.config.arenaThemeId) &&
    tryGothicEldritchPreventDeath(state, victim, cause, isNight, logs, makeEntryId)
  ) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  if (
    (isInfernalHellscapeBiome(state.config.arenaThemeId) ||
      Boolean(state.config.crossBiomeEnvRules?.includes('faustian_pacts'))) &&
    tryInfernalHellscapePreventDeath(state, victim, cause, isNight, logs, makeEntryId)
  ) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  if (
    (isGiantInsectHiveBiome(state.config.arenaThemeId) ||
      Boolean(state.config.crossBiomeEnvRules?.includes('hive_swarm_patrols'))) &&
    tryGiantInsectHivePreventDeath(state, victim, cause, logs, makeEntryId)
  ) {
    refreshTributeBiomeTags(victim);
    return true;
  }

  return false;
}

/**
 * Post-death hook called from `killTribute` for biome-specific death reactions:
 * - One Ring drops onto the ground
 * - Wanted Bounty / Queen's Bounty payout to killer
 * - Borg / Flood / Zombie Walker conversion
 * - Hades Underworld once-per-game Bargain resurrection
 * - Warzone Killstreak progression
 */
export function handleBiomeDeathHook(
  victim: TributeState,
  killer: TributeState | null,
  cause: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): void {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const sys = ensureSys(state);
  const vbs = victim.biomeState;

  // 1. One Ring drops if Ring-Bearer dies
  if (vbs?.hasOneRing) {
    vbs.hasOneRing = false;
    sys.oneRingHolderId = null;
    if (killer && killer.alive) {
      const kbs = ensureTributeBiome(killer);
      kbs.hasOneRing = true;
      kbs.ringCorruption = Math.max(15, kbs.ringCorruption ?? 15);
      sys.oneRingHolderId = killer.id;
      sys.oneRingLocation = killer.location;
      refreshTributeBiomeTags(killer);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${killer.name} pries the One Ring from ${victim.name}’s cooling fingers — its golden band shrinks to fit ${killer.name}’s hand.`,
        involvedIds: [killer.id, victim.id],
      });
    } else {
      sys.oneRingLocation = victim.location;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `The One Ring slips from ${victim.name}’s hand and vanishes into the shadows of ${locLabel(state, victim.location)}, waiting for a new bearer.`,
        involvedIds: [victim.id],
      });
    }
  }

  // 1a. The Arkenstone transfers or drops if its bearer dies
  if (vbs?.hasArkenstone) {
    vbs.hasArkenstone = false;
    sys.arkenstoneHolderId = null;
    if (killer && killer.alive) {
      const kbs = ensureTributeBiome(killer);
      kbs.hasArkenstone = true;
      kbs.dragonSickness = Math.max(20, kbs.dragonSickness ?? 20);
      sys.arkenstoneHolderId = killer.id;
      sys.arkenstoneLocation = killer.location;
      addPopularity(killer, 2.0);
      refreshTributeBiomeTags(killer);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${killer.name} claims the gleaming Arkenstone from ${victim.name}’s fallen pack — its starlight Heart of the Mountain already whispering greed into ${killer.name}’s mind.`,
        involvedIds: [killer.id, victim.id],
      });
    } else {
      sys.arkenstoneLocation = victim.location;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `The Arkenstone rolls across the stones of ${locLabel(state, victim.location)}, gleaming like captured starlight for the next seeker.`,
        involvedIds: [victim.id],
      });
    }
  }

  // 1b. Middle-Earth key item looting on tribute death
  if (isMiddleEarth(biomeId) && vbs && killer && killer.alive) {
    const kbs = ensureTributeBiome(killer);
    const looted: string[] = [];
    if (vbs.hasBlackArrow && !kbs.hasBlackArrow) {
      kbs.hasBlackArrow = true;
      vbs.hasBlackArrow = false;
      looted.push('the Dwarven Black Arrow');
    }
    if ((vbs.blastingFireCount ?? 0) > 0) {
      kbs.blastingFireCount = Math.min(3, (kbs.blastingFireCount ?? 0) + (vbs.blastingFireCount ?? 0));
      vbs.blastingFireCount = 0;
      looted.push('Isengard Blasting-Fire');
    }
    if ((vbs.athelasCount ?? 0) > 0) {
      kbs.athelasCount = Math.min(4, (kbs.athelasCount ?? 0) + (vbs.athelasCount ?? 0));
      vbs.athelasCount = 0;
      looted.push('Athelas Kingsfoil');
    }
    if ((vbs.lembasCount ?? 0) > 0) {
      kbs.lembasCount = Math.min(4, (kbs.lembasCount ?? 0) + (vbs.lembasCount ?? 0));
      vbs.lembasCount = 0;
      looted.push('Lembas Waybread');
    }
    if ((vbs.miruvorCount ?? 0) > 0) {
      kbs.miruvorCount = Math.min(4, (kbs.miruvorCount ?? 0) + (vbs.miruvorCount ?? 0));
      vbs.miruvorCount = 0;
      looted.push('Miruvor Cordial');
    }
    if ((vbs.pipeWeedCount ?? 0) > 0) {
      kbs.pipeWeedCount = Math.min(4, (kbs.pipeWeedCount ?? 0) + (vbs.pipeWeedCount ?? 0));
      vbs.pipeWeedCount = 0;
      looted.push('a pouch of Old Toby pipe-weed');
    }
    if ((vbs.laketownGold ?? 0) > 0) {
      kbs.laketownGold = (kbs.laketownGold ?? 0) + (vbs.laketownGold ?? 0);
      vbs.laketownGold = 0;
      looted.push('a pouch of Lake-town gold');
    }
    if (vbs.rohanMount && !kbs.rohanMount && killer.location !== 'forest') {
      kbs.rohanMount = vbs.rohanMount;
      vbs.rohanMount = undefined;
      looted.push(kbs.rohanMount === 'mearas' ? 'the silver Mearas steed' : 'a Rohirrim warhorse');
    }
    if (victim.weaponId === 'lotr_anduril_sword' && killer.weaponId !== 'lotr_anduril_sword') {
      killer.weaponId = 'lotr_anduril_sword';
      killer.weaponPoisoned = false;
      kbs.lotrAndurilForged = true;
      looted.push('Andúril, Flame of the West');
    }
    if (looted.length > 0) {
      refreshTributeBiomeTags(killer);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `${killer.name} claims ${looted.join(' and ')} from ${victim.name}’s fallen gear.`,
        involvedIds: [killer.id, victim.id],
      });
    }
  }

  // 2. Wild West / Roaring Twenties: Wanted Bounty escalation & payout
  if (biomeId === 'wild_west' || biomeId === 'roaring_twenties') {
    if (killer && killer.alive) {
      const kbs = ensureTributeBiome(killer);
      if ((vbs?.wantedBounty ?? 0) > 0) {
        const bounty = vbs!.wantedBounty!;
        addPopularity(killer, 2.5);
        killer.donationFund = (killer.donationFund ?? 0) + 12;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `${killer.name} collects the $${bounty} Most Wanted bounty on ${victim.name}’s head, triggering an immediate Capitol sponsor windfall!`,
          involvedIds: [killer.id, victim.id],
        });
      }
      kbs.wantedBounty = (kbs.wantedBounty ?? 0) + 250;
      refreshTributeBiomeTags(killer);
    }
  }

  // 3. Wonderland: Queen of Hearts Bounty clear/payout & mythic Vorpal Blade transfer
  if (isWonderlandBiome(biomeId)) {
    onWonderlandTributeKilled(
      state,
      victim,
      killer,
      logs,
      makeEntryId,
      addPopularity,
      refreshTributeBiomeTags
    );
  }
  // 3b. USCSS Nostromo & LV-426 Hadley's Hope: drop/transfer Jonesy or Power Loader & clear incubation/cocoon
  if (isAlienFranchiseBiome(biomeId)) {
    onAlienBiomesTributeKilled(state, victim, killer?.id ?? null, '', logs, makeEntryId);
    if (killer?.alive) refreshTributeBiomeTags(killer);
  }
  // 3c. Val Verde Jungle (Predator) & Bouvet Island Pyramid (AVP): heat spikes, Plasmacaster loot & ally release
  if (isPredatorFranchiseBiome(biomeId)) {
    onPredatorBiomesTributeKilled(state, victim, killer?.id ?? null, '', logs, makeEntryId);
    if (killer?.alive) refreshTributeBiomeTags(killer);
  }
  // 3d. Nutcracker Toy Kingdom: Mouse Crown transfer & Nutcracker Prince bond refresh
  if (isNutcrackerBiome(biomeId)) {
    onNutcrackerTributeKilled(state, victim, killer, logs, makeEntryId);
    if (killer?.alive) refreshTributeBiomeTags(killer);
  }

  // 4. Warzone: Killstreaks on 2+ kills
  if (biomeId === 'warzone' && killer && killer.alive) {
    const kbs = ensureTributeBiome(killer);
    if (killer.kills >= 2 && (kbs.killstreakTier ?? 0) < 1) {
      kbs.killstreakTier = 1;
      kbs.uavActive = true;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `KILLSTREAK UNLOCKED: After ${killer.kills} kills, ${killer.name} calls in a tactical UAV recon sweep over ${locLabel(state, killer.location)}!`,
        involvedIds: [killer.id],
      });
    } else if (killer.kills >= 4 && (kbs.killstreakTier ?? 0) < 2) {
      kbs.killstreakTier = 2;
      killer.criticalInjuries = [];
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `KILLSTREAK UNLOCKED: ${killer.name} deploys an emergency Medevac Stim-Drop, instantly patching all critical injuries!`,
        involvedIds: [killer.id],
      });
    }
    refreshTributeBiomeTags(killer);
  }

  // 5. Celestial Heavens: Killing strips halo -> Fallen Angel
  if (biomeId === 'celestial_heavens' && killer && killer.alive) {
    const kbs = ensureTributeBiome(killer);
    if (kbs.angelStatus !== 'fallen') {
      kbs.angelStatus = 'fallen';
      refreshTributeBiomeTags(killer);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `Blood stains the marble clouds — ${killer.name}’s golden halo shatters, branding ${killer.name} a Fallen Angel hunted by the Seraphim!`,
        involvedIds: [killer.id],
      });
    }
  }

  // 6. Haunted Castle & Eldritch Harbor: Vampiric feeding, siring & Silver Key drops
  if (isGothicEldritchBiome(biomeId) || killer?.biomeState?.isVampire) {
    handleGothicEldritchKillHook(state, killer, victim, logs, makeEntryId, rng);
    if (killer?.alive) refreshTributeBiomeTags(killer);
  }

  // 6b. Infernal Brimstone Hellscape: Blood Tithe payoff, Wrath Sin Mark, Soul-Embers & relic looting
  if (
    isInfernalHellscapeBiome(biomeId) ||
    Boolean(state.config.crossBiomeEnvRules?.includes('faustian_pacts')) ||
    (killer?.biomeState?.infernalSoulDebt ?? 0) > 0
  ) {
    handleInfernalHellscapeKillHook(state, killer, victim, logs, makeEntryId, rng);
    if (killer?.alive) refreshTributeBiomeTags(killer);
  }

  // 6c. Giant Insect Hive: Colony Alert bloodshed spike & boss relic looting
  if (
    (isGiantInsectHiveBiome(biomeId) ||
      Boolean(state.config.crossBiomeEnvRules?.includes('hive_swarm_patrols'))) &&
    killer &&
    killer.alive
  ) {
    handleGiantInsectHiveKillHook(state, killer, victim, logs, makeEntryId);
    refreshTributeBiomeTags(killer);
  }

  // 7. Holiday Biomes (North Pole Naughty Score & Rose Château Unmasking / Scorned Fury)
  if (isHolidayBiome(biomeId)) {
    handleHolidayDeathHook(state, killer, victim, logs, makeEntryId, refreshTributeBiomeTags);
  }

  // 7b. Shrek's Swamp: Royal Bounty payout & Magic Mirror / Potion looting
  if (biomeId === 'shreks_swamp' && killer && killer.alive) {
    handleShrekKillRewards(state, killer, victim, logs, makeEntryId);
    refreshTributeBiomeTags(killer);
  }

  // 7c. Mortal Kombat: Outworld: Relic looting, Flawless Victory, Soul Harvest, Blood Magik & Exploding Corpses
  if (biomeId === 'mortal_kombat_outworld') {
    handleMortalKombatKillRewards(
      state,
      killer,
      victim,
      logs,
      rng,
      makeEntryId,
      (v, desc) => {
        if (!v.alive) return;
        v.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'hellfire blast burn',
          bodyPart: rng() < 0.5 ? 'left arm' : 'right arm',
          daysRemaining: 3,
          causedByName: desc,
        });
        enforceAllCriticalInjuryIncapacitations(state, logs, `Day ${state.dayNumber}`, [v.id]);
      }
    );
    if (killer && killer.alive) refreshTributeBiomeTags(killer);
  }

  // 7d. The Simpsons: Springfield: Burns Bribe payout/cleanup, Jebediah Head & Krusty Doll transfer/persistence
  if (biomeId === 'springfield') {
    const extraRefresh = handleSpringfieldKillRewards(
      state,
      killer && killer.alive ? killer : null,
      victim,
      logs,
      makeEntryId,
      rng
    );
    if (killer && killer.alive) refreshTributeBiomeTags(killer);
    if (extraRefresh && extraRefresh.alive) refreshTributeBiomeTags(extraRefresh);
  }

  // 7e. The Matrix & Real-World Zion: Agent Smith code-jump / deletion, Backdoor Key transfer, Real-World Smith cleanup
  if (biomeId === 'matrix_construct') {
    handleMatrixKillRewards(
      state,
      killer && killer.alive ? killer : null,
      victim,
      logs,
      makeEntryId,
      rng
    );
    for (const tid of state.tributeOrder) {
      const m = state.tributes[tid];
      if (m && m.alive) refreshTributeBiomeTags(m);
    }
  }

  // 7f. Kingdom of Camelot (and Cross-Biome Chivalry / Relic Quest): Excalibur transfer/return & Honor shifts
  handleCamelotKillHook(
    state,
    killer && killer.alive ? killer : null,
    victim,
    logs,
    makeEntryId,
    rng,
    refreshTributeBiomeTags
  );

  // 7g. Ancient Egypt (and Cross-Biome Pantheon / Tomb Plagues): Solar Crook & Flail transfer, Anubis/Set kill rewards & Curse spread
  handleAncientEgyptKillHook(
    state,
    killer && killer.alive ? killer : null,
    victim,
    logs,
    makeEntryId,
    rng,
    refreshTributeBiomeTags
  );

  // 8. Star Trek: Borg assimilation if killed by Borg (only when Borg Collective is enabled)
  if (
    biomeId === 'star_trek_enterprise' &&
    state.config.starTrekBorgEnabled !== false &&
    (/borg/i.test(cause) || killer?.biomeState?.isBorgAssimilated)
  ) {
    const tState = ensureTributeBiome(victim);
    const phaseWhen = state.finalEventOccurred
      ? `Final Battle (Night ${state.dayNumber})`
      : state.isNightPhase
      ? `Night ${state.dayNumber}`
      : `Day ${state.dayNumber}`;
    tState.isBorgAssimilated = true;
    tState.stBorgDroneActive = true;
    if (!tState.becameBorgWhen) tState.becameBorgWhen = phaseWhen;
    tState.borgKills = tState.borgKills ?? 0;
    victim.becameBorgWhen = tState.becameBorgWhen;
    victim.borgKills = tState.borgKills;
    if (killer && killer.biomeState?.isBorgAssimilated) {
      killer.biomeState.borgKills = (killer.biomeState.borgKills ?? 0) + 1;
      killer.borgKills = killer.biomeState.borgKills;
    }
    sys.borgOutbreakActive = true;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `Nanoprobes surge through ${victim.name}’s body — ${victim.name} rises as a drone of the Borg Collective (dead and ineligible to win, hunting living tributes as one hive-mind).`,
      involvedIds: killer?.biomeState?.isBorgAssimilated ? [victim.id, killer.id] : [victim.id],
      borgAssimilatedIds: killer?.biomeState?.isBorgAssimilated ? [victim.id, killer.id] : [victim.id],
    });
  }

  // 9. Halo Ring: Disembark slain crew cleanly & reanimate Flood kills
  if (biomeId === 'halo_ring') {
    const vUid = victim.biomeState?.haloVehicleUid;
    if (vUid && state.biomeSystemState?.haloVehicles?.[vUid]) {
      const vInst = state.biomeSystemState.haloVehicles[vUid];
      vInst.crewIds = vInst.crewIds.filter((id) => id !== victim.id);
    }
    if (
      (/flood/i.test(cause) || killer?.biomeState?.isFloodInfected) &&
      !victim.biomeState?.isFloodInfected
    ) {
      const tState = ensureTributeBiome(victim);
      tState.isFloodInfected = true;
      sys.floodOutbreakActive = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `Flood infection forms burrow into ${victim.name}’s remains, twisting the body into a mutated Flood Combat Form stalking ${locLabel(state, victim.location)}!`,
        involvedIds: [victim.id],
      });
    }
  }

  // 10. Zombie Apocalypse: Killed by zombie rises as Walker
  if (biomeId === 'zombie_apocalypse' && (/zombie|walker|bite|undead/i.test(cause) || victim.biomeState?.zombieBiteStage)) {
    const tState = ensureTributeBiome(victim);
    tState.isZombieWalker = true;
    tState.zombieBiteStage = 2;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `Moments after collapsing, ${victim.name}’s eyes snap open milky-white — ${victim.name} lurches upright as a shambling Walker in ${locLabel(state, victim.location)}!`,
      involvedIds: [victim.id],
    });
  }

  // 11. Hades Underworld: Once-per-game Bargain with Hades for high-CHA / bold tributes!
  if (
    biomeId === 'hades_underworld' &&
    !sys.hadesBargainClaimed &&
    !victim.biomeState?.resurrectedByHades &&
    (victim.courage === 'brave' || victim.cha >= 3) &&
    getLiving(state).length >= 2 &&
    rng() < 0.35
  ) {
    sys.hadesBargainClaimed = true;
    victim.alive = true;
    victim.causeOfDeath = null;
    victim.criticalInjuries = [];
    victim.hunger = 0;
    victim.thirst = 0;
    const tbs = ensureTributeBiome(victim);
    tbs.resurrectedByHades = true;
    // Remove from deathsThisCycle & deathLog so they genuinely return!
    state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== victim.id);
    state.deathLog = state.deathLog.filter((d) => d.tributeId !== victim.id);
    logs.push({
      id: makeEntryId(),
      category: 'revival',
      text: `BARGAIN WITH HADES: Standing before the Obsidian Throne, ${victim.name} strikes a daring wager with the Lord of the Dead and bursts back out of the Asphodel Rift among the living!`,
      involvedIds: [victim.id],
      revivedIds: [victim.id],
    });
  }

  // 12. Fury-Road Chrome Wasteland (mad_max): Disembark slain rig crew, free Blood-Bags & Valhalla detonation
  if (biomeId === 'mad_max') {
    handleMadMaxDeathHook(victim, killer, cause, state, logs, rng, makeEntryId);
  }

  // 13. Star Wars: Tatooine: Disembark craft, Darksaber combat claim, Jabba Bounty payout, Sarlacc flavor (direct combat only)
  if (biomeId === 'star_wars_tatooine') {
    handleStarWarsDeathHook(state, victim, killer, logs, makeEntryId, rng, cause);
  }

  refreshTributeBiomeTags(victim);
}

/**
 * Main per-phase biome mechanics processor called during Bloodbath, Day, and Night phases.
 */
export function processBiomePhaseEffects(
  state: EngineState,
  pageKind: PageKind,
  dayNumber: number,
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: BiomeKillCallback,
  isBloodMoon = false,
  applyCriticalInjuryCb?: (
    victim: TributeState,
    injury: import('./types').CriticalInjury,
    targetLogs: LogEntry[]
  ) => boolean
): LogEntry[] {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const sys = ensureSys(state);
  const logs: LogEntry[] = createTrackedLogs(state);
  const living = getLiving(state);
  if (
    living.length === 0 ||
    (living.length <= 1 &&
      !isCapitolSiegeMode(state) &&
      !(biomeId === 'star_trek_enterprise' && hasActiveStarTrekBorgDrones(state)))
  ) {
    return logs;
  }

  const isNight = pageKind === 'night';
  const phaseLabelNow = `${isNight ? 'Night' : 'Day'} ${dayNumber}`;

  const injureSimpleCb = (v: TributeState, desc: string) => {
    if (!v.alive) return;
    v.criticalInjuries.push({
      id: makeEntryId(),
      kind: 'wound',
      woundType: desc,
      bodyPart: rng() < 0.5 ? 'left arm' : 'right arm',
      daysRemaining: 3,
      causedByName: desc,
    });
    enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabelNow, [v.id]);
  };

  // --- 0. CROSS-BIOME WORLD THREATS, BOSSES, ENV RULES & UNIVERSAL HALO SKULLS ---
  processCrossBiomePhaseTick(
    state,
    isNight,
    dayNumber,
    logs,
    phaseLabelNow,
    (v, cause, killerId) => killTributeCb(v, cause, killerId ?? null, logs),
    rng,
    makeEntryId
  );
  // Universal Halo Skulls active in non-Halo biomes
  const activeSkulls = state.config.haloSkulls ?? [];
  if (biomeId !== 'halo_ring' && activeSkulls.length > 0 && !state.gameOver) {
    if (activeSkulls.includes('famine')) {
      for (const t of living) {
        if (t.alive && t.treatedFood > 0 && rng() < 0.25) {
          t.treatedFood = Math.max(0, t.treatedFood - 1);
        }
      }
    }
    if (activeSkulls.includes('black_eye')) {
      for (const t of living) {
        if (
          t.alive &&
          t.kills > 0 &&
          t.criticalInjuries.length > 0 &&
          typeof t.criticalInjuries[0].daysRemaining === 'number' &&
          rng() < 0.2
        ) {
          t.criticalInjuries[0].daysRemaining = Math.max(0.5, t.criticalInjuries[0].daysRemaining - 0.5);
        }
      }
    }
  }

  // --- 1. THE CAPITOL (MOCKINGJAY): 76th Games Pods OR Co-Op Siege on Snow's Mansion ---
  if (biomeId === 'capitol_city') {
    runCapitolPhase(
      state,
      living,
      isNight,
      logs,
      rng,
      makeEntryId,
      (v, cause, killerId, targetLogs) => killTributeCb(v, cause, killerId, targetLogs),
      injureSimpleCb,
      refreshTributeBiomeTags
    );
  }

  // --- 1b. CLOCKWORK ARCHIPELAGO (CATCHING FIRE): 12-Hour Clockwork Wheel & Rebel Breakout ---
  if (biomeId === 'archipelago') {
    runArchipelagoPhase(
      state,
      living,
      isNight,
      logs,
      rng,
      makeEntryId,
      (v, cause, killerId, targetLogs) => killTributeCb(v, cause, killerId, targetLogs),
      injureSimpleCb,
      refreshTributeBiomeTags
    );
  }

  // --- 2. STAR WARS TATOOINE: Full Force, Bounty Board, Repulsor Craft, Darksaber & Outer Rim Factions ---
  if (biomeId === 'star_wars_tatooine') {
    processStarWarsPhase(
      state,
      pageKind,
      logs,
      rng,
      makeEntryId,
      (v, cause, killerId, targetLogs) => killTributeCb(v, cause, killerId, targetLogs),
      (v, desc) => {
        if (!v.alive) return;
        v.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'blaster burn',
          bodyPart: rng() < 0.5 ? 'left arm' : 'right arm',
          daysRemaining: 3,
          causedByName: desc,
        });
        enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabelNow, [v.id]);
      }
    );
  }

  // --- 3. STAR TREK ENTERPRISE: Starfleet Divisions, Borg Collective, Ship Systems & Faction Encounters ---
  if (biomeId === 'star_trek_enterprise') {
    processStarTrekPhase(
      state,
      pageKind,
      dayNumber,
      logs,
      rng,
      makeEntryId,
      (v, cause, killerId, targetLogs) => killTributeCb(v, cause, killerId, targetLogs),
      (v, desc) => {
        if (!v.alive) return;
        v.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'plasma burn',
          bodyPart: rng() < 0.5 ? 'left arm' : 'right arm',
          daysRemaining: 3,
          causedByName: desc,
        });
        enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabelNow, [v.id]);
      }
    );
  }

  // --- 4. HALO RING: MJOLNIR Shields, Vehicles, Drop Pods, Flood Infestation & Roaming Halo Bosses ---
  if (biomeId === 'halo_ring') {
    processHaloPhaseMechanics(
      state,
      isNight,
      logs,
      makeEntryId,
      (v, c, k) => killTributeCb(v, c, k ?? null, logs)
    );
  }

  // --- 5. MATRIX CONSTRUCT & REAL-WORLD ZION: Bullet-Time, The One, Agent Smith Virus, Zion Jack-Outs & Sabotage ---
  if (biomeId === 'matrix_construct') {
    processMatrixPhaseMechanics(
      state,
      isNight ? 'night' : 'day',
      dayNumber,
      logs,
      rng,
      makeEntryId,
      (v, c, k, targetLogs) => killTributeCb(v, c, k ? k.id : null, targetLogs),
      (v, kind, woundType, causedByName, targetLogs, causedById) => {
        if (!v.alive) return;
        const inj: import('./types').CriticalInjury =
          kind === 'poison'
            ? {
                id: makeEntryId(),
                kind: 'poison',
                daysRemaining: 2,
                causedById,
                causedByName,
                poisonStatPenalties: ['str', 'dex'],
              }
            : {
                id: makeEntryId(),
                kind: 'wound',
                woundType,
                bodyPart: rng() < 0.5 ? 'left arm' : 'stomach',
                daysRemaining: 3,
                causedById,
                causedByName,
              };
        if (applyCriticalInjuryCb) {
          applyCriticalInjuryCb(v, inj, targetLogs);
        } else {
          v.criticalInjuries.push(inj);
        }
      }
    );
  }

  // --- 6. MORTAL KOMBAT OUTWORLD: Tournament Challenges, Fatalities, Test Your Might/Luck, Krypt & Sub-Boss ---
  if (biomeId === 'mortal_kombat_outworld' && living.length >= 2) {
    processMortalKombatPhaseMechanics(
      state,
      pageKind,
      dayNumber,
      logs,
      rng,
      makeEntryId,
      (v, c, k, targetLogs) => killTributeCb(v, c, k, targetLogs),
      (v, desc) => {
        if (!v.alive) return;
        const inj: import('./types').CriticalInjury = {
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'kombat impact wound',
          bodyPart: rng() < 0.5 ? 'left arm' : 'right arm',
          daysRemaining: 3,
          causedByName: desc,
        };
        if (applyCriticalInjuryCb) {
          applyCriticalInjuryCb(v, inj, logs);
        } else {
          v.criticalInjuries.push(inj);
        }
      }
    );
  }

  // --- 7. SPRINGFIELD: Sector 7G Meltdown, Sideshow Bob, Landmarks, Mutations & Treehouse of Horror ---
  if (biomeId === 'springfield') {
    processSpringfieldPhaseMechanics(
      state,
      isNight ? 'night' : 'day',
      logs,
      rng,
      makeEntryId,
      {
        inflictWound: (t, woundType, causeDesc, isBlunt) => {
          if (!t.alive) return;
          const inj: import('./types').CriticalInjury = {
            id: makeEntryId(),
            kind: 'wound',
            woundType,
            isBlunt: Boolean(isBlunt),
            bodyPart: rng() < 0.5 ? 'left arm' : 'stomach',
            daysRemaining: 3,
            causedByName: causeDesc,
          };
          if (applyCriticalInjuryCb) {
            applyCriticalInjuryCb(t, inj, logs);
          } else {
            t.criticalInjuries.push(inj);
          }
        },
        inflictPoison: (t, causeDesc) => {
          if (!t.alive || t.criticalInjuries.some((ci) => ci.kind === 'poison')) return;
          const inj: import('./types').CriticalInjury = {
            id: makeEntryId(),
            kind: 'poison',
            daysRemaining: 2,
            causedByName: causeDesc,
            poisonStatPenalties: ['str', 'dex'],
          };
          if (applyCriticalInjuryCb) {
            applyCriticalInjuryCb(t, inj, logs);
          } else {
            t.criticalInjuries.push(inj);
          }
        },
        inflictIllness: (t, subtype, causeDesc) => {
          if (!t.alive || t.criticalInjuries.some((ci) => ci.kind === 'illness')) return;
          const inj: import('./types').CriticalInjury = {
            id: makeEntryId(),
            kind: 'illness',
            illnessSubtype: subtype,
            daysRemaining: 2,
            causedByName: causeDesc,
          };
          if (applyCriticalInjuryCb) {
            applyCriticalInjuryCb(t, inj, logs);
          } else {
            t.criticalInjuries.push(inj);
          }
        },
        addSanityLoss: (t, pts) => {
          addInsanity(t, pts * 15);
        },
        recordGood: (t) => {
          t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 4;
        },
        recordBad: (t) => {
          t.vendettaPopularityBonus = (t.vendettaPopularityBonus ?? 0) + 2;
        },
        giveFood: (t, lbs) => {
          const totalFood = (t.treatedFood ?? 0) + (t.untreatedFood ?? 0);
          const room = Math.max(0, 15 - totalFood);
          t.treatedFood = (t.treatedFood ?? 0) + Math.min(lbs, room);
          t.hunger = Math.max(0, (t.hunger ?? 0) - 1);
        },
        giveWater: (t, gallons) => {
          const totalWater = (t.treatedWater ?? 0) + (t.untreatedWater ?? 0);
          const room = Math.max(0, 2.0 - totalWater);
          t.treatedWater = Math.round(((t.treatedWater ?? 0) + Math.min(gallons, room)) * 10) / 10;
          t.thirst = Math.max(0, (t.thirst ?? 0) - 1);
        },
      }
    );
    for (const t of living) refreshTributeBiomeTags(t);
  }

  // --- 8. SHREK'S SWAMP: Ogre Rage, Fairy Godmother Potions, Rumpel Contracts, Farquaad Bounties & Sidekicks ---
  if (biomeId === 'shreks_swamp') {
    processShrekPhaseMechanics(
      state,
      logs,
      rng,
      makeEntryId,
      `${pageKind === 'night' ? 'Night' : 'Day'} ${dayNumber}`,
      (v, desc) => {
        if (!v.alive) return;
        v.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: /dragon|fire/i.test(desc) ? 'burn' : 'laceration',
          bodyPart: rng() < 0.5 ? 'stomach' : 'left arm',
          daysRemaining: 3,
          causedByName: desc,
        });
        enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabelNow, [v.id]);
      },
      (v, cause, killerId) => killTributeCb(v, cause, killerId ?? null, logs),
      addSanity,
      addInsanity,
      isNight
    );
  }

  // --- 9. CYBERPUNK NEON MEGACITY: Cyberware & Cyberpsychosis ---
  if (biomeId === 'cyberpunk_city') {
    const t = pick(living, rng);
    const bs = ensureTributeBiome(t);
    const chromeOptions = ['Mantis Blades', 'Sandevistan Reflex Booster', 'Optical Camo', 'Gorilla Arms'];
    if (!bs.isCyberpsycho && rng() < 0.6) {
      const existing = bs.cyberware ?? [];
      const available = chromeOptions.filter((c) => !existing.includes(c));
      if (available.length > 0) {
        const piece = pick(available, rng);
        bs.cyberware = [...existing, piece];
        bs.cyberpsychosis = (bs.cyberpsychosis ?? 0) + 35 + Math.floor(rng() * 20);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} jacks into a back-alley ripperdoc rig and installs ${piece} (Cyberpsychosis: ${Math.min(100, bs.cyberpsychosis)}%).`,
          involvedIds: [t.id],
        });
        if (bs.cyberpsychosis >= 100) {
          bs.isCyberpsycho = true;
          addInsanity(t, 45);
          logs.push({
            id: makeEntryId(),
            category: 'betrayal',
            text: `CYBERPSYCHOSIS OVERLOAD: ${t.name}’s neural link fries in a storm of amber glitches — snapping completely and attacking anyone in sight!`,
            involvedIds: [t.id],
          });
        }
      }
    }
  }

  // --- 10. MACHINE WASTELAND: Terminators immune to needs ---
  if (biomeId === 'machine_wasteland') {
    for (const t of living) {
      if (t.biomeState?.isTerminator) {
        t.hunger = 0;
        t.thirst = 0;
        t.criticalInjuries = t.criticalInjuries.filter((c) => c.kind !== 'starvation' && c.kind !== 'dehydration' && c.kind !== 'infection');
      }
    }
  }

  // --- 11. ZOMBIE APOCALYPSE: Bite Incubation & Walker Ambushes ---
  if (biomeId === 'zombie_apocalypse') {
    // Advance incubating bites
    for (const t of living) {
      const stage = t.biomeState?.zombieBiteStage ?? 0;
      if (stage === 1) {
        t.biomeState!.zombieBiteStage = 2;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `${t.name}’s hidden zombie bite burns with black veins and fever — ${t.morality === 'good' ? 'confessing to nearby tributes before losing control' : 'hiding the worsening infection beneath a bloody sleeve'}.`,
          involvedIds: [t.id],
        });
      } else if (stage >= 2) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `The zombie bite finally claims ${t.name} — ${t.name} collapses in convulsions and reanimates as a ravenous Walker!`,
          involvedIds: [t.id],
        });
        killTributeCb(t, 'a zombie bite infection', null, logs);
      }
    }
    // New bite chance
    const clean = getLiving(state).filter((t) => !(t.biomeState?.zombieBiteStage));
    if (clean.length > 1 && rng() < 0.35) {
      const bitten = pick(clean, rng);
      ensureTributeBiome(bitten).zombieBiteStage = 1;
      logs.push({
        id: makeEntryId(),
        category: 'wildlife',
        text: `A lunging zombie sinks its teeth into ${bitten.name}’s forearm in ${locLabel(state, bitten.location)} before ${bitten.name} escapes — starting a fatal bite incubation timer!`,
        involvedIds: [bitten.id],
      });
    }
    // Existing Walkers ambush living tributes
    const walkers = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && !t.alive && t.biomeState?.isZombieWalker);
    const aliveNow = getLiving(state);
    if (walkers.length > 0 && aliveNow.length > 1 && rng() < 0.45) {
      const w = pick(walkers, rng);
      const prey = pick(aliveNow, rng);
      w.location = prey.location;
      if (prey.str + prey.dex >= 5 && rng() < 0.65) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `The reanimated Walker of ${w.name} lunges from the wreckage of ${locLabel(state, prey.location)}, but ${prey.name} fends it off!`,
          involvedIds: [w.id, prey.id],
        });
      } else if (!prey.biomeState?.zombieBiteStage) {
        ensureTributeBiome(prey).zombieBiteStage = 1;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `The Walker of ${w.name} ambushes ${prey.name} in ${locLabel(state, prey.location)} and bites ${prey.name} before being shoved back!`,
          involvedIds: [w.id, prey.id],
        });
      }
    }
  }

  // --- 12. USCSS NOSTROMO (Alien, 1979) & LV-426: HADLEY'S HOPE (Aliens, 1986) ---
  if (isAlienFranchiseBiome(biomeId)) {
    runAlienBiomesPhase(state, living, isNight, dayNumber, logs, {
      kill: killTributeCb,
      makeEntryId,
      rng,
    });
  }

  // --- 12b. VAL VERDE JUNGLE (Predator, 1987) & BOUVET ISLAND PYRAMID (AVP, 2004) ---
  if (isPredatorFranchiseBiome(biomeId)) {
    runPredatorBiomesPhase(state, living, isNight, dayNumber, logs, {
      kill: killTributeCb,
      makeEntryId,
      rng,
    });
  }

  // --- 13. MIDDLE-EARTH (ALL 12 BIOMES): The One Ring, Nazgûl, Noise/Balrog/Smaug, Palantír & Elven Gifts ---
  if (isMiddleEarth(biomeId)) {
    // 13a. One Ring discovery & corruption (halted permanently if destroyed in Mount Doom!)
    if (!sys.oneRingDestroyed && !sys.oneRingHolderId && sys.oneRingLocation) {
      const candidates = living.filter((t) => t.location === sys.oneRingLocation);
      if (candidates.length > 0 && rng() < 0.65) {
        const finder = pick(candidates, rng);
        const fbs = ensureTributeBiome(finder);
        fbs.hasOneRing = true;
        fbs.ringCorruption = 15;
        sys.oneRingHolderId = finder.id;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `ONE RING FOUND: In ${locLabel(state, sys.oneRingLocation)}, ${finder.name} discovers the One Ring glinting in the dust — slipping it on grants phantom stealth, but awakens the Eye of Sauron!`,
          involvedIds: [finder.id],
        });
      }
    } else if (!sys.oneRingDestroyed && sys.oneRingHolderId) {
      const bearer = state.tributes[sys.oneRingHolderId];
      if (bearer && bearer.alive && bearer.biomeState?.hasOneRing) {
        bearer.biomeState.ringCorruption = Math.min(100, (bearer.biomeState.ringCorruption ?? 15) + 18);
        sys.oneRingLocation = bearer.location;
        sys.nazgulLocation = bearer.location;
        addInsanity(bearer, 10);

        // Mordor: Mount Doom (Sammath Naur) — Destroy or Claim the One Ring!
        if (biomeId === 'lotr_mordor' && bearer.location === 'cornucopia' && !bearer.biomeState.ringClaimedDarkLord) {
          const corruption = bearer.biomeState.ringCorruption ?? 15;
          const mountDoomAlly = living.find(
            (t) =>
              t.id !== bearer.id &&
              t.location === 'cornucopia' &&
              ((bearer.teamId && t.teamId === bearer.teamId) ||
                bearer.loverId === t.id ||
                Boolean(bearer.biomeState?.lotrFellowshipOath && t.biomeState?.lotrFellowshipOath))
          );
          const hasFellowshipResolve =
            bearer.biomeState.elvenGift === 'Phial of Galadriel' ||
            Boolean(bearer.biomeState.lotrFellowshipOath);
          const willChance =
            (bearer.morality === 'good' ? 0.62 : bearer.morality === 'neutral' ? 0.36 : 0.10) +
            (bearer.int >= 4 ? 0.16 : bearer.int >= 3 ? 0.08 : 0) +
            (mountDoomAlly ? 0.24 : 0) +
            (hasFellowshipResolve ? 0.06 : 0) -
            (corruption >= 75 ? 0.18 : corruption >= 50 ? 0.08 : 0);
          if (rng() < Math.max(0.10, Math.min(mountDoomAlly ? 0.90 : 0.84, willChance))) {
            bearer.biomeState.hasOneRing = false;
            bearer.biomeState.ringCorruption = 0;
            bearer.biomeState.destroyedOneRing = true;
            sys.oneRingHolderId = null;
            sys.oneRingLocation = null;
            sys.nazgulLocation = null;
            sys.lidlessEyeLocation = null;
            sys.oneRingDestroyed = true;
            sys.oneRingDestroyedByName = bearer.name;
            addPopularity(bearer, 5.0);
            bearer.donationFund = (bearer.donationFund ?? 0) + 30;
            addSanity(bearer, 40);
            if (mountDoomAlly) {
              addPopularity(mountDoomAlly, 2.5);
              addSanity(mountDoomAlly, 25);
            }
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: mountDoomAlly
                ? `THE ONE RING IS DESTROYED! Standing above the Cracks of Doom in ${locLabel(state, 'cornucopia')}, ${mountDoomAlly.name} steadies ${bearer.name}’s trembling hand against the Ring’s malice — together they cast the One Ring into the molten chasm, shattering Barad-dûr’s Lidless Eye and banishing the Nazgûl forever (+1.5 combat & huge sponsor acclaim)!`
                : `THE ONE RING IS DESTROYED! Standing above the Cracks of Doom in ${locLabel(state, 'cornucopia')}, ${bearer.name} conquers the Ring’s malice and hurls it into the molten chasm — shattering Barad-dûr’s Lidless Eye and banishing the Nazgûl forever (+1.5 combat & huge sponsor acclaim)!`,
              involvedIds: mountDoomAlly ? [bearer.id, mountDoomAlly.id] : [bearer.id],
            });
          } else {
            bearer.biomeState.ringClaimedDarkLord = true;
            bearer.biomeState.ringCorruption = 100;
            bearer.morality = 'evil';
            addPopularity(bearer, 2.5);
            logs.push({
              id: makeEntryId(),
              category: 'character',
              text: `THE RING IS CLAIMED AT MOUNT DOOM! At the edge of the fire in ${locLabel(state, 'cornucopia')}, ${bearer.name} refuses to cast the One Ring away and claims mastery over it as a new Dark Lord (+3.0 combat, Evil alignment, and eternal Nazgûl fixation)!`,
              involvedIds: [bearer.id],
            });
          }
        }

        if (!sys.oneRingDestroyed && bearer.alive && bearer.biomeState.hasOneRing && bearer.biomeState.ringCorruption >= 70 && rng() < 0.5) {
          const hasShadowCounter =
            bearer.weaponId === 'lotr_barrow_blade' ||
            bearer.weaponId === 'lotr_anduril_sword' ||
            bearer.biomeState.elvenGift === 'Phial of Galadriel' ||
            (bearer.biomeState.lotrMirrorForesightTurns ?? 0) > 0;
          if (hasShadowCounter) {
            const counterName =
              bearer.biomeState.elvenGift === 'Phial of Galadriel'
                ? 'the starlight Phial of Galadriel'
                : bearer.weaponId === 'lotr_anduril_sword'
                ? 'the blazing Flame of Andúril'
                : bearer.weaponId === 'lotr_barrow_blade'
                ? 'a rune-carved Westernesse Barrow-Blade'
                : 'the foresight of Galadriel’s Mirror';
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `A Nazgûl swoops into ${locLabel(state, bearer.location)} after the One Ring, but ${bearer.name} turns it aside with ${counterName} and drives the Ringwraith screeching back into the mist!`,
              involvedIds: [bearer.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `A Nazgûl swoops straight into ${locLabel(state, bearer.location)}, drawn by the One Ring (${bearer.biomeState.ringCorruption}% corruption) on ${bearer.name}’s hand!`,
              involvedIds: [bearer.id],
            });
            if (bearer.dex + bearer.str < 5 && rng() < 0.4) {
              killTributeCb(bearer, 'a Nazgûl Morgul-blade drawn to the One Ring', null, logs);
            }
          }
        }
      }
    }

    // 13a-ii. Universal Middle-Earth Utility Relics across ALL 12 lotr_* biomes:
    // Phial of Galadriel, Lembas Bread, Athelas (Kingsfoil), Horn of Gondor, and Palantír
    const curLotrLiving = getLiving(state);
    for (const lt of curLotrLiving) {
      const lbs = lt.biomeState;
      if (!lbs) continue;
      if ((lbs.athelasCount ?? 0) > 0 && (lt.criticalInjuries.length > 0 || (lbs.lotrBlackBreathTurns ?? 0) > 0)) {
        lbs.athelasCount = Math.max(0, (lbs.athelasCount ?? 1) - 1);
        if ((lbs.lotrBlackBreathTurns ?? 0) > 0) lbs.lotrBlackBreathTurns = 0;
        const cured = lt.criticalInjuries.shift();
        addSanity(lt, 15);
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `ATHELAS (KINGSFOIL)! Crushing fragrant Kingsfoil leaves in steaming water, ${lt.name} breathes in the clear green scent—cleansing ${cured ? cured.woundType || cured.kind : 'the Shadow’s Black Breath'} and steadying ${lt.name}’s spirit!`,
          involvedIds: [lt.id],
        });
      }
      if ((lbs.lembasCount ?? 0) > 0 && lt.hunger >= 2) {
        lbs.lembasCount = Math.max(0, (lbs.lembasCount ?? 1) - 1);
        lt.hunger = 0;
        addSanity(lt, 10);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `LEMBAS WAYBREAD: A single bite of mallorn-wrapped Elven Lembas restores ${lt.name}’s strength and warmth across the long march.`,
          involvedIds: [lt.id],
        });
      }
      if (lbs.lotrHasHornOfGondor && (lbs.lotrHornRallyTurns ?? 0) === 0 && rng() < 0.28) {
        lbs.lotrHasHornOfGondor = false;
        lbs.lotrHornRallyTurns = 2;
        const rallied: TributeState[] = [lt];
        for (const ally of curLotrLiving) {
          if (ally.id !== lt.id && lt.teamId && ally.teamId === lt.teamId && ally.location === lt.location) {
            ensureTributeBiome(ally).lotrHornRallyTurns = 2;
            addSanity(ally, 15);
            rallied.push(ally);
          }
        }
        addSanity(lt, 15);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `HORN OF GONDOR! ${lt.name} lifts the silver-bound Great Horn in ${locLabel(state, lt.location)}—its booming call echoes across the realm, rallying ${rallied.map((r) => r.name).join(' & ')} (+1.6 Combat for 2 phases)!`,
          involvedIds: rallied.map((r) => r.id),
        });
      }
    }

    if (curLotrLiving.length >= 2 && rng() < 0.28) {
      const seeker = pick(curLotrLiving, rng);
      const sbs = ensureTributeBiome(seeker);
      const relicRoll = rng();
      if (relicRoll < 0.24 && (sbs.athelasCount ?? 0) < 2) {
        sbs.athelasCount = (sbs.athelasCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `KINGSFOIL FOUND: Growing beside weathered stones in ${locLabel(state, seeker.location)}, ${seeker.name} gathers a bundle of healing Athelas leaves!`,
          involvedIds: [seeker.id],
        });
      } else if (relicRoll < 0.48 && (sbs.lembasCount ?? 0) < 2) {
        sbs.lembasCount = (sbs.lembasCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `ELVEN WAYBREAD: ${seeker.name} uncovers a leaf-wrapped packet of Lembas Bread tucked inside a ranger satchel in ${locLabel(state, seeker.location)}.`,
          involvedIds: [seeker.id],
        });
      } else if (relicRoll < 0.68 && !sbs.elvenGift) {
        sbs.elvenGift = 'Phial of Galadriel';
        addSanity(seeker, 14);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `PHIAL OF GALADRIEL: In ${locLabel(state, seeker.location)}, ${seeker.name} discovers a crystal phial brimming with Eärendil’s starlight—warding off Nazgûl dread and granting +1.8 Night / +1.0 Day Combat!`,
          involvedIds: [seeker.id],
        });
      } else if (relicRoll < 0.85 && !sbs.lotrHasHornOfGondor && !curLotrLiving.some((x) => x.biomeState?.lotrHasHornOfGondor)) {
        sbs.lotrHasHornOfGondor = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `HORN OF GONDOR: ${seeker.name} recovers the cloven-silver Horn of Gondor in ${locLabel(state, seeker.location)}—ready to sound a rallying blast in battle!`,
          involvedIds: [seeker.id],
        });
      } else if (!sbs.hasPalantir && !curLotrLiving.some((x) => x.biomeState?.hasPalantir)) {
        sbs.hasPalantir = true;
        addInsanity(seeker, 10);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `PALANTÍR OF ORTHANC: Peering into a dark Seeing-Stone in ${locLabel(state, seeker.location)}, ${seeker.name} glimpses rival movements across Middle-Earth—at the eerie price of Sauron’s lingering gaze!`,
          involvedIds: [seeker.id],
        });
      }
    }

    // 13b. Moria & Erebor: Deep Noise Meter -> Durin's Bane (Balrog) or Smaug + Shared Middle-Earth Relics & Horn/Black Arrow
    if (biomeId === 'lotr_moria' || biomeId === 'lotr_erebor') {
      const bossName = biomeId === 'lotr_moria' ? 'Durin’s Bane (The Balrog)' : 'Smaug the Golden';

      // Rare Dwarven Vault / Deep Hall relic discovery: Mithril-Mail Shirt or Elven Orc-cleaver (Sting / Glamdring)
      const mithrilCount = getLiving(state).filter((t) => t.armorId === 'lotr_mithril_shirt').length;
      if (mithrilCount === 0 && rng() < 0.14) {
        const seekers = getLiving(state).filter(
          (t) => t.armorId !== 'lotr_mithril_shirt' && (t.location === 'cornucopia' || t.location === 'forest')
        );
        if (seekers.length > 0) {
          const finder = pick(seekers, rng);
          finder.armorId = 'lotr_mithril_shirt';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `DWARVEN TREASURE VAULT: Sifting through a collapsed stone coffer in ${locLabel(state, finder.location)}, ${finder.name} claims a gleaming Mithril-Mail Shirt — light as linen yet harder than dragon-scales!`,
            involvedIds: [finder.id],
          });
        }
      }
      const elvenBladeHolders = getLiving(state).filter(
        (t) =>
          t.weaponId === 'lotr_sting_blade' ||
          t.weaponId === 'lotr_glamdring_sword' ||
          t.weaponId === 'lotr_orcrist_sword'
      ).length;
      if (elvenBladeHolders === 0 && rng() < 0.14) {
        const bladeSeekers = getLiving(state).filter(
          (t) => t.weaponId !== 'lotr_anduril_sword' && t.weaponId !== 'lotr_barrow_blade'
        );
        if (bladeSeekers.length > 0) {
          const finder = pick(bladeSeekers, rng);
          const bladeRoll = rng();
          const chosenBlade =
            bladeRoll < 0.34
              ? { id: 'lotr_orcrist_sword', label: 'Orcrist, the Goblin-Cleaver' }
              : bladeRoll < 0.67
              ? { id: 'lotr_glamdring_sword', label: 'Glamdring, the Foe-Hammer' }
              : { id: 'lotr_sting_blade', label: 'Sting' };
          finder.weaponId = chosenBlade.id;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `GONDOLIN STEEL: Uncovering a dusty alcove in ${locLabel(state, finder.location)}, ${finder.name} draws ${chosenBlade.label} — its pale Elven edge already shimmering blue with warning!`,
            involvedIds: [finder.id],
          });
        }
      }

      // Erebor: Shared Dwarven Black Arrow discovery (to slay Smaug once awakened) & Great Horn of Erebor rally
      if (biomeId === 'lotr_erebor') {
        const anyHasBlackArrow = getLiving(state).some((t) => t.biomeState?.hasBlackArrow);
        if (!sys.smaugSlain && !anyHasBlackArrow && rng() < 0.24) {
          const arrowSeekers = getLiving(state).filter(
            (t) => t.location === 'cornucopia' || t.location === 'field'
          );
          if (arrowSeekers.length > 0) {
            const finder = pick(arrowSeekers, rng);
            ensureTributeBiome(finder).hasBlackArrow = true;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `DWARVEN BLACK ARROW: Inside an ancient forged rack at ${locLabel(state, finder.location)}, ${finder.name} recovers a heavy iron Dwarven Black Arrow — capable of piercing Smaug’s bare chest hollow!`,
              involvedIds: [finder.id],
            });
          }
        }

        // Erebor: 1) The Arkenstone & Dragon-Sickness
        if (!sys.arkenstoneHolderId && sys.arkenstoneLocation) {
          const arkenSeekers = getLiving(state).filter((t) => t.location === sys.arkenstoneLocation);
          if (arkenSeekers.length > 0 && rng() < 0.46) {
            const finder = pick(arkenSeekers, rng);
            const fbs = ensureTributeBiome(finder);
            fbs.hasArkenstone = true;
            fbs.dragonSickness = 20;
            sys.arkenstoneHolderId = finder.id;
            addPopularity(finder, 3.0);
            finder.donationFund = (finder.donationFund ?? 0) + 18;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE ARKENSTONE FOUND! Beneath drifts of dwarven gold in ${locLabel(state, finder.location)}, ${finder.name} uncovers the Heart of the Mountain — winning massive sponsor acclaim (+3.0 fame & +18 funds), though gold-fever begins to cloud ${finder.name}’s eyes!`,
              involvedIds: [finder.id],
            });
          }
        } else if (sys.arkenstoneHolderId) {
          const arkenBearer = state.tributes[sys.arkenstoneHolderId];
          if (arkenBearer && arkenBearer.alive && arkenBearer.biomeState?.hasArkenstone) {
            sys.arkenstoneLocation = arkenBearer.location;
            const calmed = (arkenBearer.biomeState.lotrPipeWeedCalmTurns ?? 0) > 0;
            const delta = calmed ? 6 : 20;
            arkenBearer.biomeState.dragonSickness = Math.min(100, (arkenBearer.biomeState.dragonSickness ?? 20) + delta);
            if (!calmed) addInsanity(arkenBearer, 10);

            // Arkenstone Diplomatic Parley: an ally or nearby tribute can bargain over shares of the hoard to defuse Dragon-Sickness!
            let parleyDefused = false;
            if ((arkenBearer.biomeState.dragonSickness ?? 0) >= 50) {
              const sameLocOthers = getLiving(state).filter(
                (t) => t.id !== arkenBearer.id && t.location === arkenBearer.location
              );
              const negotiator =
                sameLocOthers.find(
                  (t) =>
                    (arkenBearer.teamId && t.teamId === arkenBearer.teamId) ||
                    arkenBearer.loverId === t.id
                ) ??
                sameLocOthers.find((t) => t.cha >= 3) ??
                (sameLocOthers.length > 0 ? pick(sameLocOthers, rng) : null);
              if (negotiator) {
                const isAllyNeg = Boolean(
                  (arkenBearer.teamId && negotiator.teamId === arkenBearer.teamId) ||
                    arkenBearer.loverId === negotiator.id
                );
                const parleyChance = 0.28 + (isAllyNeg ? 0.16 : 0) + (negotiator.cha >= 3 ? 0.14 : 0);
                if (rng() < parleyChance) {
                  parleyDefused = true;
                  arkenBearer.biomeState.dragonSickness = Math.max(
                    15,
                    (arkenBearer.biomeState.dragonSickness ?? 50) - 25
                  );
                  addSanity(arkenBearer, 18);
                  addPopularity(negotiator, 1.2);
                  logs.push({
                    id: makeEntryId(),
                    category: 'arena',
                    text: `ARKENSTONE PARLEY! Confronting ${arkenBearer.name} amidst the gold of ${locLabel(state, arkenBearer.location)}, ${negotiator.name} bargains calmly over a fair share of Erebor’s hoard — breaking through ${arkenBearer.name}’s Dragon-Sickness and securing a fragile truce!`,
                    involvedIds: [arkenBearer.id, negotiator.id],
                  });
                }
              }
            }

            if (!parleyDefused && arkenBearer.biomeState.dragonSickness >= 60 && arkenBearer.morality === 'good' && rng() < 0.45) {
              arkenBearer.morality = 'neutral';
            } else if (!parleyDefused && arkenBearer.biomeState.dragonSickness >= 85 && arkenBearer.morality !== 'evil' && rng() < 0.5) {
              arkenBearer.morality = 'evil';
              logs.push({
                id: makeEntryId(),
                category: 'character',
                text: `DRAGON-SICKNESS! Clutching the Arkenstone in ${locLabel(state, arkenBearer.location)}, ${arkenBearer.name} succumbs to gold-mad paranoia — suspecting every ally of plotting theft!`,
                involvedIds: [arkenBearer.id],
              });
            }
          }
        }

        // Erebor: 2) Great Forges of Thrór (forest) — Capped frequency & paced noise so Smaug doesn't wake prematurely
        const currentPhaseIdx = dayNumber * 2 + (isNight ? 1 : 0);
        const canUseGreatForges =
          (sys.ereborForgeCount ?? 0) < 3 &&
          (sys.ereborLastForgePhase === undefined || currentPhaseIdx - sys.ereborLastForgePhase >= 2);
        const forgeCandidates = canUseGreatForges
          ? getLiving(state).filter(
              (t) =>
                t.location === 'forest' &&
                t.int >= 2 &&
                (!t.biomeState?.dwarvenForgedWeapon || t.armorId !== 'lotr_dwarven_plate')
            )
          : [];
        if (forgeCandidates.length > 0 && rng() < 0.24) {
          const smith = pick(forgeCandidates, rng);
          const sbs = ensureTributeBiome(smith);
          sys.ereborForgeCount = (sys.ereborForgeCount ?? 0) + 1;
          sys.ereborLastForgePhase = currentPhaseIdx;
          sys.deepNoiseMeter = Math.min(100, (sys.deepNoiseMeter ?? 10) + 14);
          if (!sbs.dwarvenForgedWeapon && (smith.weaponId || rng() < 0.65)) {
            sbs.dwarvenForgedWeapon = true;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `GREAT FORGES OF THRÓR: Rekindling the ancient bellows in ${locLabel(state, 'forest')}, ${smith.name} tempers ${smith.name}’s weapon in dwarven furnace-fire (+1.2 combat) — the ringing hammer-blows echo deep beneath the mountain (+14% Deep Noise)!`,
              involvedIds: [smith.id],
            });
          } else {
            smith.armorId = 'lotr_dwarven_plate';
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `GREAT FORGES OF THRÓR: Working the stone anvils in ${locLabel(state, 'forest')}, ${smith.name} fits gleaming Erebor Forged Iron-Plate armor — ringing steel echoing through the vaults (+14% Deep Noise)!`,
              involvedIds: [smith.id],
            });
          }
        }

        // Erebor: 3) Hidden Back Door (Thrush's Knock) in field (Ravenhill) or cornucopia
        const backDoorSeekers = getLiving(state).filter(
          (t) => (t.location === 'field' || t.location === 'cornucopia') && !t.biomeState?.hasBackDoorKey
        );
        if (!sys.ereborBackDoorFound && backDoorSeekers.length > 0 && rng() < 0.3) {
          const scout = pick(backDoorSeekers, rng);
          ensureTributeBiome(scout).hasBackDoorKey = true;
          sys.ereborBackDoorFound = true;
          scout.hunger = 0;
          scout.thirst = 0;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `THE THRUSH’S KNOCK! Following a mountain thrush along the cliffs of ${locLabel(state, scout.location)}, ${scout.name} unlocks Erebor’s Hidden Back Door — slipping inside to raid quiet dwarven stores and securing a secret bolt-hole from Smaug!`,
            involvedIds: [scout.id],
          });
        }

        // Great Horn of Erebor (shared Horn Rally mechanic from Helm's Deep, once per match)
        if (!sys.hornOfHelmSounded && ((sys.deepNoiseMeter ?? 0) >= 50 || Boolean(sys.awakenedBossName))) {
          const hallTributes = getLiving(state).filter((t) => t.location === 'cornucopia');
          if (hallTributes.length > 0 && rng() < 0.42) {
            const blower = pick(hallTributes, rng);
            sys.hornOfHelmSounded = true;
            const rallied = hallTributes.filter(
              (t) => t.id === blower.id || (blower.teamId && t.teamId === blower.teamId)
            );
            for (const r of rallied) {
              ensureTributeBiome(r).lotrHornRallyTurns = 2;
              addSanity(r, 25);
            }
            addPopularity(blower, 2.0);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE GREAT HORN OF EREBOR! Sounding the bronze war-horn beneath the Lonely Mountain, ${blower.name} sends booming echoes down the golden halls — rallying ${rallied.length > 1 ? `${blower.name} and their allies` : blower.name} (+combat resolve)!`,
              involvedIds: rallied.map((r) => r.id),
            });
          }
        }
      }

      // Mines of Moria: 1) Chamber of Mazarbul Ambush (forest = Balin's Tomb) — Mithril-Mail absorbs Cave Troll spear!
      if (biomeId === 'lotr_moria') {
        const tombTributes = getLiving(state).filter((t) => t.location === 'forest');
        if (tombTributes.length > 0 && rng() < (sys.mazarbulAmbushOccurred ? 0.22 : 0.45)) {
          sys.mazarbulAmbushOccurred = true;
          sys.deepNoiseMeter = Math.min(100, (sys.deepNoiseMeter ?? 10) + 18);
          const target = pick(tombTributes, rng);
          const alliesPresent = tombTributes.filter(
            (t) => t.id !== target.id && target.teamId && t.teamId === target.teamId
          );
          if (target.armorId === 'lotr_mithril_shirt') {
            addPopularity(target, 2.2);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `DRUMS IN THE DEEP! Goblins and a massive Cave Troll smash into ${locLabel(state, 'forest')} — the Cave Troll drives a heavy spear straight into ${target.name}’s chest, but ${target.name}’s Mithril-Mail Shirt turns the fatal thrust cleanly aside!`,
              involvedIds: [target.id],
            });
          } else if (target.str + target.dex + alliesPresent.length * 2 >= 8 && rng() < 0.72) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `CHAMBER OF MAZARBUL AMBUSH! Goblins and a Cave Troll burst into ${locLabel(state, 'forest')}, but ${target.name}${alliesPresent.length > 0 ? ` and ${alliesPresent[0].name}` : ''} hold the stone threshold and drive the beast back into the dark (+18% Deep Noise)!`,
              involvedIds: [target.id, ...alliesPresent.map((a) => a.id)],
            });
          } else if (rng() < 0.34) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `CHAMBER OF MAZARBUL! A Cave Troll smashes through the barricaded door of ${locLabel(state, 'forest')} and skewers ${target.name} with an iron-shod spear!`,
              involvedIds: [target.id],
            });
            killTributeCb(target, 'a Moria Cave Troll spear in the Chamber of Mazarbul', null, logs);
          } else {
            target.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'stomach',
              woundType: 'Cave Troll spear gash',
              daysRemaining: 2,
              phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
            });
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `DRUMS IN THE DEEP! In ${locLabel(state, 'forest')}, a Moria Cave Troll’s spear grazes ${target.name}’s side before ${target.name} scrambles out through the east stairwell, critically wounded!`,
              involvedIds: [target.id],
            });
          }
        }

        // Mines of Moria: 2) Watcher in the Water (lake = West-Gate Watcher Pool)
        const poolTributes = getLiving(state).filter((t) => t.location === 'lake');
        if (poolTributes.length > 0 && rng() < 0.38) {
          const victim = pick(poolTributes, rng);
          const rescuer = poolTributes.find(
            (t) => t.id !== victim.id && victim.teamId && t.teamId === victim.teamId
          );
          const hasSharpBlade =
            victim.weaponId === 'lotr_sting_blade' ||
            victim.weaponId === 'lotr_glamdring_sword' ||
            victim.weaponId === 'lotr_orcrist_sword' ||
            victim.weaponId === 'lotr_anduril_sword' ||
            victim.weaponId === 'lotr_dwarven_axe' ||
            victim.weaponId === 'sword' ||
            victim.weaponId === 'axe';
          if (hasSharpBlade || victim.str >= 4) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE WATCHER IN THE WATER! Pale tentacles erupt from ${locLabel(state, 'lake')} and wrap around ${victim.name}’s ankle, but ${victim.name} hacks the writhing limb clean through and scrambles onto the West-Gate rocks!`,
              involvedIds: [victim.id],
            });
          } else if (rescuer) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE WATCHER IN THE WATER! A monstrous tentacle hauls ${victim.name} toward the black pool at ${locLabel(state, 'lake')}, until ${rescuer.name} strikes the beast’s eyes and yanks ${victim.name} back to shore!`,
              involvedIds: [victim.id, rescuer.id],
            });
          } else if (rng() < 0.32) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE WATCHER IN THE WATER! Dozens of thrashing tentacles erupt from ${locLabel(state, 'lake')} and drag ${victim.name} beneath the black surface forever!`,
              involvedIds: [victim.id],
            });
            killTributeCb(victim, 'dragged into the dark depths by the Watcher in the Water', null, logs);
          } else {
            victim.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'left leg',
              woundType: 'crushed ankle from tentacle grip',
              isBlunt: true,
              daysRemaining: 2,
              phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
            });
            victim.location = 'cornucopia';
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `THE WATCHER IN THE WATER! Tentacles lash out from ${locLabel(state, 'lake')}, wrenching ${victim.name}’s leg before ${victim.name} breaks free and limps into ${locLabel(state, 'cornucopia')}!`,
              involvedIds: [victim.id],
            });
          }
        }

        // Mines of Moria: 2b) Shattered Bridge of Khazad-dûm — risky DEX "leap the broken span" hazard
        if (sys.khazadBridgeShattered) {
          const brokenSpanTributes = getLiving(state).filter((t) => t.location === 'field');
          if (brokenSpanTributes.length > 0 && rng() < 0.55) {
            const leaper = pick(brokenSpanTributes, rng);
            const hasLightGear =
              leaper.armorId === 'lotr_mithril_shirt' ||
              leaper.armorId === 'lotr_elven_cloak' ||
              leaper.biomeState?.elvenGift === 'Elven Cloak';
            const leapSuccess =
              leaper.dex >= 4
                ? rng() < 0.92
                : leaper.dex === 3
                ? rng() < (hasLightGear ? 0.80 : 0.65)
                : rng() < (hasLightGear ? 0.50 : 0.34);
            if (leapSuccess) {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `SHATTERED BRIDGE OF KHAZAD-DÛM: Reaching the broken chasm in ${locLabel(state, 'field')}, ${leaper.name} sprints across the crumbling ledge and clears the dark gulf in a daring leap!`,
                involvedIds: [leaper.id],
              });
            } else if (leaper.dex <= 2 && rng() < 0.24) {
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                text: `SHATTERED BRIDGE OF KHAZAD-DÛM! Attempting to vault the broken span in ${locLabel(state, 'field')}, ${leaper.name} loses footing on crumbling dwarf-stone and plummets into the bottomless abyss!`,
                involvedIds: [leaper.id],
              });
              killTributeCb(leaper, 'plummeted through the shattered Bridge of Khazad-dûm', null, logs);
            } else {
              leaper.criticalInjuries.push({
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'right leg',
                woundType: 'sprained leg from shattered bridge slip',
                isBlunt: true,
                daysRemaining: 2,
                phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
              });
              leaper.location = 'cornucopia';
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                text: `SHATTERED BRIDGE OF KHAZAD-DÛM! ${leaper.name} mistimes the jump across the broken chasm in ${locLabel(state, 'field')}, slams hard against the fractured stone lip, and hauls back injured into ${locLabel(state, 'cornucopia')}!`,
                involvedIds: [leaper.id],
              });
            }
          }
        }
      }

      if (!(biomeId === 'lotr_erebor' && sys.smaugSlain)) {
        if (!sys.awakenedBossName) {
          sys.deepNoiseMeter = Math.min(100, (sys.deepNoiseMeter ?? 10) + 22 + Math.floor(rng() * 18));
          if (sys.deepNoiseMeter >= 100) {
            sys.awakenedBossName = bossName;
            sys.awakenedBossLocation = pick(OUTER_LOCATIONS, rng);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `DUG TOO DEEP! The arena’s Deep Noise Meter hits 100% — ${bossName} awakens in roaring flame inside ${locLabel(state, sys.awakenedBossLocation)}!`,
            });
          }
        } else {
          let balrogStalledThisPhase = false;
          sys.awakenedBossLocation = pick(OUTER_LOCATIONS, rng);

          // Mines of Moria: 3) Bridge of Khazad-dûm Choke-Point Stand ("You shall not pass!")
          if (biomeId === 'lotr_moria' && !sys.khazadBridgeShattered && sys.awakenedBossLocation === 'field') {
            const bridgeTributes = getLiving(state).filter((t) => t.location === 'field');
            if (bridgeTributes.length > 0 && rng() < 0.62) {
              const standHero =
                bridgeTributes.find((t) => t.weaponId === 'lotr_wizard_staff' || t.weaponId === 'lotr_glamdring_sword' || t.morality === 'good') ??
                pick(bridgeTributes, rng);
              const fleeingAllies = bridgeTributes.filter((t) => t.id !== standHero.id);
              for (const ally of fleeingAllies) {
                ally.location = 'cornucopia';
              }
              sys.khazadBridgeShattered = true;
              balrogStalledThisPhase = true;
              addPopularity(standHero, 3.5);
              const hasStaffOrElven =
                standHero.weaponId === 'lotr_wizard_staff' ||
                standHero.weaponId === 'lotr_glamdring_sword' ||
                standHero.weaponId === 'lotr_orcrist_sword' ||
                standHero.weaponId === 'lotr_anduril_sword';
              const survivesStand = hasStaffOrElven ? rng() < 0.72 : standHero.str + standHero.int >= 7 ? rng() < 0.56 : rng() < 0.34;
              if (survivesStand) {
                standHero.location = 'cornucopia';
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `BRIDGE OF KHAZAD-DÛM — "YOU SHALL NOT PASS!" Blocking the narrow stone span in ${locLabel(state, 'field')}${fleeingAllies.length > 0 ? ` so ${fleeingAllies.map((a) => a.name).join(', ')} can escape to ${locLabel(state, 'cornucopia')}` : ''}, ${standHero.name} shatters the bridge beneath Durin’s Bane — plunging the Balrog into the chasm for now while leaping clear!`,
                  involvedIds: [standHero.id, ...fleeingAllies.map((a) => a.id)],
                });
              } else {
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `BRIDGE OF KHAZAD-DÛM — "FLY, YOU FOOLS!" Holding the narrow span in ${locLabel(state, 'field')}${fleeingAllies.length > 0 ? ` so ${fleeingAllies.map((a) => a.name).join(', ')} reach safety` : ''}, ${standHero.name} cracks the stone arch beneath Durin’s Bane — but the Balrog’s fiery whip coils around ${standHero.name}’s ankle and drags them both into the abyss!`,
                  involvedIds: [standHero.id, ...fleeingAllies.map((a) => a.id)],
                });
                killTributeCb(standHero, 'dragged into the abyss of Khazad-dûm by Durin’s Bane', null, logs);
              }
            }
          }

          // Erebor: If a tribute holds the Dwarven Black Arrow when Smaug is awake, they can take the dragonslayer shot!
          if (biomeId === 'lotr_erebor' && !sys.smaugSlain) {
            const arrowHero = getLiving(state).find(
              (t) =>
                t.biomeState?.hasBlackArrow &&
                (t.location === sys.awakenedBossLocation || t.location === 'cornucopia')
            );
            if (arrowHero) {
              const hbs = ensureTributeBiome(arrowHero);
              hbs.hasBlackArrow = false;
              const aimScore =
                arrowHero.dex +
                arrowHero.int +
                (arrowHero.weaponId === 'lotr_bard_greatbow' ? 2 : 0);
              const hitChance =
                aimScore >= 9 ? 0.56 : aimScore >= 7 ? 0.40 : aimScore >= 5 ? 0.28 : 0.16;
              if (rng() < hitChance) {
                sys.smaugSlain = true;
                sys.smaugSlayerName = arrowHero.name;
                sys.awakenedBossName = null;
                sys.awakenedBossLocation = null;
                hbs.smaugSlayer = true;
                arrowHero.randomEnemyKills = (arrowHero.randomEnemyKills ?? 0) + 1;
                if (!arrowHero.randomEnemyKillsByType) arrowHero.randomEnemyKillsByType = {};
                arrowHero.randomEnemyKillsByType['Smaug (Boss)'] =
                  (arrowHero.randomEnemyKillsByType['Smaug (Boss)'] ?? 0) + 1;
                addPopularity(arrowHero, 3.2);
                arrowHero.donationFund = (arrowHero.donationFund ?? 0) + 20;
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `DRAGONSLAYER OF EREBOR! As Smaug banks across ${locLabel(state, arrowHero.location)}, ${arrowHero.name} looses the Dwarven Black Arrow straight into the bare patch of the wyrm’s chest — Smaug crashes lifeless into the treasure vaults, ending the dragon’s reign forever!`,
                  involvedIds: [arrowHero.id],
                });
              } else {
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `${arrowHero.name} looses the Dwarven Black Arrow at Smaug inside ${locLabel(state, arrowHero.location)}, but the shaft glances off jeweled armor — forcing ${arrowHero.name} to dive behind a stone pillar as dragonfire roars overhead!`,
                  involvedIds: [arrowHero.id],
                });
              }
            }
          }

          if (!balrogStalledThisPhase && sys.awakenedBossName && sys.awakenedBossLocation) {
            const present = getLiving(state).filter((t) => t.location === sys.awakenedBossLocation);
            if (present.length > 0 && rng() < 0.6) {
              const target = pick(present, rng);
              const hasBackDoorEscape = biomeId === 'lotr_erebor' && Boolean(target.biomeState?.hasBackDoorKey);
              const hasElvenWarning =
                target.weaponId === 'lotr_sting_blade' ||
                target.weaponId === 'lotr_glamdring_sword' ||
                target.weaponId === 'lotr_orcrist_sword' ||
                target.biomeState?.elvenGift === 'Phial of Galadriel';
              if (hasBackDoorEscape) {
                target.location = target.location === 'field' ? 'cornucopia' : 'field';
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `Smaug floods ${locLabel(state, sys.awakenedBossLocation)} with roaring dragonfire, but ${target.name} slips straight through Erebor’s Hidden Back Door completely unscathed!`,
                  involvedIds: [target.id],
                });
              } else if (target.dex >= 3 || (hasElvenWarning && rng() < 0.78) || rng() < 0.35) {
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `${bossName} sweeps across ${locLabel(state, sys.awakenedBossLocation)}, scorching the pillars as ${target.name}${hasElvenWarning ? ' (forewarned by glowing Elven light)' : ''} dives for cover!`,
                  involvedIds: [target.id],
                });
              } else {
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `${bossName} engulfs ${target.name} in shadow and flame across ${locLabel(state, sys.awakenedBossLocation)}!`,
                  involvedIds: [target.id],
                });
                killTributeCb(target, bossName, null, logs);
              }
            }
          }
        }
      }
    }

    // 13c. Mordor, Isengard & Minas Tirith: Palantír Surveillance + Shared Blasting-Fire, Nazgûl Black Breath & Cirith Ungol Webs
    if (biomeId === 'lotr_mordor' || biomeId === 'lotr_isengard' || biomeId === 'lotr_minas_tirith') {
      const palantirChance = biomeId === 'lotr_minas_tirith' ? 0.24 : 0.4;
      const candidate = getLiving(state).find(
        (t) =>
          t.int >= 2 &&
          !t.biomeState?.hasPalantir &&
          (biomeId !== 'lotr_minas_tirith' || t.location === 'cornucopia')
      );
      if (candidate && rng() < palantirChance) {
        ensureTributeBiome(candidate).hasPalantir = true;
        if (candidate.morality !== 'evil' && rng() < 0.5) candidate.morality = 'evil';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text:
            biomeId === 'lotr_minas_tirith'
              ? `Atop the White Tower, ${candidate.name} uncovers the Stone of Anor (a Palantír seeing-stone) — gaining omniscience over enemy movements as Sauron’s dark visions twist ${candidate.name}’s heart!`
              : `${candidate.name} gazes into a black Palantír seeing-stone — gaining omniscience over enemy movements as dark whispers twist ${candidate.name}’s heart!`,
          involvedIds: [candidate.id],
        });
      }
    }

    // Shared Isengard Blasting-Fire satchels & Nazgûl Black Breath sweeps in Mordor and Isengard
    if (biomeId === 'lotr_isengard' || biomeId === 'lotr_mordor') {
      const blastSeekers = getLiving(state).filter(
        (t) =>
          (t.biomeState?.blastingFireCount ?? 0) < 2 &&
          !(biomeId === 'lotr_isengard' && sys.isenDamBroken && t.location === 'field')
      );
      if (blastSeekers.length > 0 && rng() < (biomeId === 'lotr_isengard' ? 0.34 : 0.22)) {
        const finder = pick(blastSeekers, rng);
        const fbs = ensureTributeBiome(finder);
        fbs.blastingFireCount = (fbs.blastingFireCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${finder.name} scavenges an iron sphere of Isengard Blasting-Fire from ${biomeId === 'lotr_isengard' ? 'Saruman’s subterranean foundry pits' : 'an Orc siege munitions cart'} in ${locLabel(state, finder.location)}!`,
          involvedIds: [finder.id],
        });
      }

      // Patrolling Nazgûl Black Breath sweep (shared mechanic from Minas Tirith & Shire; halted if One Ring destroyed!)
      if (!sys.oneRingDestroyed && (dayNumber >= 2 || isNight) && rng() < (biomeId === 'lotr_mordor' ? 0.36 : 0.22)) {
        const sweepLoc = pick(OUTER_LOCATIONS, rng);
        const exposed = getLiving(state).filter((t) => t.location === sweepLoc);
        if (exposed.length > 0) {
          const target = pick(exposed, rng);
          const tbs = ensureTributeBiome(target);
          const hasWard =
            target.weaponId === 'lotr_barrow_blade' ||
            target.weaponId === 'lotr_anduril_sword' ||
            tbs.elvenGift === 'Phial of Galadriel';
          if (hasWard) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `NAZGÛL PATROL REPELLED: A Fell Beast dives over ${locLabel(state, sweepLoc)}, but ${target.name} flashes ${tbs.elvenGift === 'Phial of Galadriel' ? 'the starlight Phial of Galadriel' : target.weaponId === 'lotr_anduril_sword' ? 'Andúril, Flame of the West' : 'a rune-carved Westernesse Barrow-Blade'}, driving the Ringwraith back into the ash clouds!`,
              involvedIds: [target.id],
            });
          } else {
            tbs.lotrBlackBreathTurns = 2;
            addInsanity(target, 16);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE BLACK BREATH! A screeching Nazgûl sweeps low across ${locLabel(state, sweepLoc)} — enveloping ${target.name} in freezing shadow-dread (-2.0 combat until cleansed with Athelas)!`,
              involvedIds: [target.id],
            });
          }
        }
      }

      // Mordor-Specific Mechanics: Lidless Eye Sweep, Shelob's Lair Ambush & Cirith Ungol Orc Infighting
      if (biomeId === 'lotr_mordor') {
        // 1) Gaze of the Lidless Eye (sweeps 1 sector per phase unless One Ring was destroyed)
        if (!sys.oneRingDestroyed) {
          const ringHolder = sys.oneRingHolderId ? state.tributes[sys.oneRingHolderId] : null;
          const eyeLoc: LocationId =
            ringHolder && ringHolder.alive && rng() < 0.45
              ? ringHolder.location
              : pick(['cornucopia', 'forest', 'field', 'lake'] as const, rng);
          sys.lidlessEyeLocation = eyeLoc;
          const underEye = getLiving(state).filter((t) => t.location === eyeLoc);
          if (underEye.length > 0) {
            const spotted =
              underEye.find((t) => t.biomeState?.hasOneRing) ?? pick(underEye, rng);
            const sbs = ensureTributeBiome(spotted);
            sbs.lidlessEyeMarkedTurns = 2;
            if (sbs.hasOneRing) {
              sbs.ringCorruption = Math.min(100, (sbs.ringCorruption ?? 15) + 15);
            }
            addInsanity(spotted, 12);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE LIDLESS EYE! A burning beam from Barad-dûr sweeps across ${locLabel(state, eyeLoc)}, pinning ${spotted.name} in scorching red glare — stripping all stealth (-1.0 combat)${sbs.hasOneRing ? ' and surging One Ring corruption (+15%)' : ''}!`,
              involvedIds: [spotted.id],
            });
          }
        }

        // 2) Shelob's Lair (forest): Full Shelob Ambush + Webbing
        if (!sys.shelobSlain && rng() < 0.34) {
          const lairTributes = getLiving(state).filter((t) => t.location === 'forest');
          if (lairTributes.length > 0) {
            const prey = pick(lairTributes, rng);
            const pbs = ensureTributeBiome(prey);
            const hasLightOrElven =
              prey.weaponId === 'lotr_sting_blade' ||
              prey.weaponId === 'lotr_glamdring_sword' ||
              prey.weaponId === 'lotr_orcrist_sword' ||
              prey.weaponId === 'lotr_anduril_sword' ||
              pbs.elvenGift === 'Phial of Galadriel';
            if (hasLightOrElven) {
              if (rng() < 0.35) {
                sys.shelobSlain = true;
                addPopularity(prey, 3.0);
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `SHELOB DEFEATED! Lunging from the roof of ${locLabel(state, 'forest')}, the Great Spider impales herself upon ${prey.name}’s ${pbs.elvenGift === 'Phial of Galadriel' ? 'blinding Phial of Galadriel and blade' : prey.weaponId === 'lotr_sting_blade' ? 'gleaming Sting' : 'First-Age Elven steel'} — retreating mortally wounded into the abyss forever!`,
                  involvedIds: [prey.id],
                });
              } else {
                logs.push({
                  id: makeEntryId(),
                  category: 'arena',
                  text: `SHELOB REPELLED! Shelob drops from the blackness of ${locLabel(state, 'forest')}, but ${prey.name} drives the monstrous spider shrieking backward with ${pbs.elvenGift === 'Phial of Galadriel' ? 'the blazing starlight of Eärendil’s Phial' : 'shining Elven steel'}!`,
                  involvedIds: [prey.id],
                });
              }
            } else if (!(pbs.lotrSpiderCocoonedTurns ?? 0) && rng() < 0.48) {
              pbs.lotrSpiderCocoonedTurns = 2;
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                text: `SHELOB’S LAIR WEBBING! Blinded in the dark clefts of ${locLabel(state, 'forest')}, ${prey.name} blunders straight into thick Cirith Ungol spider-silk and is cocooned!`,
                involvedIds: [prey.id],
              });
            } else if (rng() < 0.28) {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `SHELOB’S STINGER! Striking silently out of the blackness in ${locLabel(state, 'forest')}, Shelob drives her venomous stinger straight through ${prey.name}’s back!`,
                involvedIds: [prey.id],
              });
              killTributeCb(prey, 'Shelob’s venomous stinger in Cirith Ungol', null, logs);
            } else {
              prey.criticalInjuries.push({
                id: makeEntryId(),
                kind: 'poison',
                daysRemaining: 2,
                phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
              });
              addInsanity(prey, 15);
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                text: `SHELOB’S VENOM! Shelob ambushes ${prey.name} in ${locLabel(state, 'forest')}, nicking ${prey.name} with burning spider venom before ${prey.name} tumbles down a dark crevice to escape!`,
                involvedIds: [prey.id],
              });
            }
          }
        }

        // 3) Tower of Cirith Ungol Orc Infighting (free Orc weapons/provisions!)
        if (rng() < 0.28) {
          const scavengers = getLiving(state).filter((t) => t.location === 'field' || t.location === 'forest');
          if (scavengers.length > 0) {
            const looter = pick(scavengers, rng);
            const lootRoll = rng();
            if (lootRoll < 0.45 && !looter.weaponId) {
              looter.weaponId = pick(['lotr_orc_scimitar', 'lotr_mordor_flail', 'lotr_haradrim_scimitar'] as const, rng);
            } else if (lootRoll < 0.72 && !looter.armorId) {
              looter.armorId = 'lotr_uruk_iron';
            } else {
              looter.hunger = 0;
              looter.thirst = 0;
            }
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `CIRITH UNGOL ORC INFIGHTING: Rival Minas Morgul and Cirith Ungol Orc patrols slaughter each other over a shiny shirt in ${locLabel(state, looter.location)} — letting ${looter.name} slip through the carnage and loot abandoned war-gear and rations!`,
              involvedIds: [looter.id],
            });
          }
        }
      }

      // Isengard-Specific Mechanics: Voice of Saruman, Uruk-hai Breeding Pits & March of the Ents + Breaking the Dam
      if (biomeId === 'lotr_isengard') {
        // 1) Voice of Saruman (cornucopia = Tower of Orthanc)
        const orthancTributes = getLiving(state).filter(
          (t) => t.location === 'cornucopia' && !(t.biomeState?.sarumanBewitchedTurns ?? 0)
        );
        if (orthancTributes.length > 0 && rng() < 0.4) {
          const listener = pick(orthancTributes, rng);
          const lbs = ensureTributeBiome(listener);
          const resisted =
            listener.int >= 4 ||
            (lbs.lotrPipeWeedCalmTurns ?? 0) > 0 ||
            listener.weaponId === 'lotr_wizard_staff';
          if (resisted) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `VOICE OF SARUMAN RESISTED: Honeyed whispers drift down from ${locLabel(state, 'cornucopia')}, but ${listener.name} sees straight through Saruman’s silver-tongued deceit and holds firm!`,
              involvedIds: [listener.id],
            });
          } else {
            const allySnapper = orthancTributes.find(
              (t) => t.id !== listener.id && listener.teamId && t.teamId === listener.teamId && t.cha >= 3
            );
            if (allySnapper && rng() < 0.55) {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `Saruman’s mellifluous voice nearly entrances ${listener.name} at ${locLabel(state, 'cornucopia')}, until ${allySnapper.name} grabs ${listener.name}’s shoulders and snaps them out of the spell!`,
                involvedIds: [listener.id, allySnapper.id],
              });
            } else {
              lbs.sarumanBewitchedTurns = 2;
              addInsanity(listener, 18);
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `THE VOICE OF SARUMAN! Flowing from the high balcony of ${locLabel(state, 'cornucopia')}, Saruman’s enchanting cadence bewitches ${listener.name} — sapping battle resolve (-1.2 combat) and planting bitter distrust against allies!`,
                involvedIds: [listener.id],
              });
            }
          }
        }

        // 2) Uruk-hai Breeding Pits & White Hand Conscription (field = Smelting Caverns & Pits, before dam breaks)
        if (!sys.isenDamBroken) {
          const pitRaiders = getLiving(state).filter(
            (t) => t.location === 'field' && !t.biomeState?.whiteHandMark
          );
          if (pitRaiders.length > 0 && rng() < 0.36) {
            const raider = pick(pitRaiders, rng);
            const rbs = ensureTributeBiome(raider);
            rbs.whiteHandMark = true;
            if (!raider.weaponId || rng() < 0.5) {
              raider.weaponId = pick(['lotr_uruk_cleaver', 'lotr_uruk_crossbow', 'lotr_uruk_pike'] as const, rng);
            }
            if (!raider.armorId) {
              raider.armorId = 'lotr_uruk_iron';
            }
            if (raider.morality === 'good' && rng() < 0.35) raider.morality = 'neutral';
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `WHITE HAND CONSCRIPTION! Raiding ${locLabel(state, 'field')}, ${raider.name} claims forged Uruk-hai war-gear and daubs the White Hand of Saruman across their brow (+1.3 combat — though Fangorn’s Ents will show no mercy)!`,
              involvedIds: [raider.id],
            });
          }
        } else {
          // Once the Isen Dam breaks, the flooded Smelting Caverns (field) become a water-hazard zone:
          // dousing Blasting-Fire and slowing wading tributes (-1.0 combat while inside flooded field).
          const floodedFieldTributes = getLiving(state).filter((t) => t.location === 'field');
          if (floodedFieldTributes.length > 0) {
            const soakedBlastNames: string[] = [];
            for (const ft of floodedFieldTributes) {
              const ftbs = ensureTributeBiome(ft);
              ftbs.floodedPitSlowTurns = 1;
              if ((ftbs.blastingFireCount ?? 0) > 0) {
                ftbs.blastingFireCount = 0;
                soakedBlastNames.push(ft.name);
              }
            }
            if (soakedBlastNames.length > 0) {
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                text: `FLOODED WAR-PITS: Churning Isen floodwater filling ${locLabel(state, 'field')} drenches and ruins Blasting-Fire carried by ${soakedBlastNames.join(', ')} while bogging down footing (-1.0 combat)!`,
                involvedIds: floodedFieldTributes.map((t) => t.id),
              });
            } else if (rng() < 0.38) {
              const wader = pick(floodedFieldTributes, rng);
              if (wader.str + wader.dex < 5 && rng() < 0.45) {
                wader.location = 'cornucopia';
                logs.push({
                  id: makeEntryId(),
                  category: 'hazard',
                  text: `FLOODED WAR-PITS: Waist-deep currents surging through ${locLabel(state, 'field')} sweep ${wader.name} off-balance and force ${wader.name} out toward the steps of ${locLabel(state, 'cornucopia')}!`,
                  involvedIds: [wader.id],
                });
              } else {
                logs.push({
                  id: makeEntryId(),
                  category: 'hazard',
                  text: `FLOODED WAR-PITS: Navigating waist-deep icy river water and steam in ${locLabel(state, 'field')}, ${wader.name} struggles for steady footing (fire suppressed, -1.0 combat while inside the flooded caverns).`,
                  involvedIds: [wader.id],
                });
              }
            }
          }
        }

        // 3) March of the Ents & Breaking the River Isen Dam!
        const whiteHandCount = getLiving(state).filter((t) => t.biomeState?.whiteHandMark).length;
        if (!sys.entsMarching && (dayNumber >= 3 || (dayNumber >= 2 && whiteHandCount >= 2)) && rng() < 0.52) {
          sys.entsMarching = true;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `THE LAST MARCH OF THE ENTS! With a thunderous "Hoom-hom!" echoing out of ${locLabel(state, 'forest')}, Treebeard and the enraged Ents stride onto the ring of Isengard — hurling boulders at siege works and hunting anyone bearing the White Hand!`,
          });
        } else if (sys.entsMarching && !sys.isenDamBroken && rng() < 0.58) {
          sys.isenDamBroken = true;
          const flooded = getLiving(state).filter((t) => t.location === 'field' || t.location === 'lake');
          const washedOutNames: string[] = [];
          for (const t of flooded) {
            const tbs = ensureTributeBiome(t);
            if ((tbs.blastingFireCount ?? 0) > 0) {
              tbs.blastingFireCount = 0;
              washedOutNames.push(t.name);
            }
            if (tbs.whiteHandMark && t.dex < 3 && rng() < 0.38) {
              killTributeCb(t, 'swept away when the Ents broke the Dam of the River Isen', null, logs);
            } else {
              t.location = 'cornucopia';
            }
          }
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `RELEASE THE RIVER! The Ents smash open ${locLabel(state, 'lake')} — a roaring tidal wave floods ${locLabel(state, 'field')}, dousing Saruman’s furnaces${washedOutNames.length > 0 ? `, ruining Blasting-Fire carried by ${washedOutNames.join(', ')}` : ''}, and driving survivors up onto the steps of ${locLabel(state, 'cornucopia')}!`,
            involvedIds: flooded.map((t) => t.id),
          });
        } else if (sys.entsMarching && rng() < 0.42) {
          const markedTargets = getLiving(state).filter(
            (t) => t.biomeState?.whiteHandMark && t.location !== 'cornucopia'
          );
          const forestTargets = getLiving(state).filter((t) => t.location === 'forest');
          const target = markedTargets.length > 0 ? pick(markedTargets, rng) : forestTargets.length > 0 ? pick(forestTargets, rng) : null;
          if (target) {
            const isMarked = Boolean(target.biomeState?.whiteHandMark);
            if (isMarked && target.dex < 3 && rng() < 0.35) {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `ENT WRATH! Spotting the White Hand upon ${target.name} in ${locLabel(state, target.location)}, a towering Ent brings a granite boulder crashing down!`,
                involvedIds: [target.id],
              });
              killTributeCb(target, 'crushed by a marching Ent of Fangorn', null, logs);
            } else {
              target.criticalInjuries.push({
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'left arm',
                woundType: 'crushed shoulder from Ent boulder',
                isBlunt: true,
                daysRemaining: 2,
                phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
              });
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                text: `ENT BOMBARDMENT! A marching Ent hurls splintered stone across ${locLabel(state, target.location)}${isMarked ? ` at White-Hand bearer ${target.name}` : ''}, bruising ${target.name} badly as they scramble for shelter!`,
                involvedIds: [target.id],
              });
            }
          }
        }
      }
    }

    // 13d. Lothlórien, Rivendell, The Shire & Mirkwood: Elven Gifts, Barrow-Blades & Woodland Caches
    if (biomeId === 'lotr_lothlorien' || biomeId === 'lotr_rivendell') {
      const noble = getLiving(state).filter((t) => t.morality === 'good' && !t.biomeState?.elvenGift);
      if (noble.length > 0 && rng() < 0.55) {
        const t = pick(noble, rng);
        const tbs = ensureTributeBiome(t);
        const giftPool =
          biomeId === 'lotr_rivendell'
            ? (['Miruvor Cordial', 'Lembas Bread', 'Elven Cloak', 'Phial of Galadriel'] as const)
            : (['Lembas Bread', 'Elven Cloak', 'Phial of Galadriel'] as const);
        const gift = pick(giftPool, rng);
        tbs.elvenGift = gift;
        let giftEffect = '';
        if (gift === 'Lembas Bread') {
          t.hunger = 0;
          tbs.lembasCount = (tbs.lembasCount ?? 0) + 2;
          giftEffect = ' (restoring hunger and packing 2 Lembas Waybread rations)';
        } else if (gift === 'Miruvor Cordial') {
          tbs.miruvorCount = (tbs.miruvorCount ?? 0) + 2;
          giftEffect = ' (packing 2 flasks of revitalizing Rivendell Miruvor)';
        } else if (gift === 'Elven Cloak') {
          if (t.armorId === 'none' || t.armorId === 'padded' || t.armorId === 'leather' || t.armorId === 'lotr_rangers_leather') {
            t.armorId = 'lotr_elven_cloak';
          }
          giftEffect = ' (donning a woven Galadhrim stealth cloak)';
        } else {
          tbs.lotrBlackBreathTurns = 0;
          addSanity(t, 25);
          giftEffect = ' (warding off Ringwraith terror and lighting the dark)';
        }
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `Recognizing ${t.name}’s noble spirit, the Elves of ${biomeId === 'lotr_rivendell' ? 'Imladris' : 'Lothlórien'} bestow ${gift} upon ${t.name}${giftEffect}!`,
          involvedIds: [t.id],
        });
      }
    }

    if (biomeId === 'lotr_shire') {
      // Westernesse Barrow-Blade discovery along the Old Forest & Barrow-Downs (max 2 in play)
      const barrowHolders = getLiving(state).filter((t) => t.weaponId === 'lotr_barrow_blade').length;
      if (barrowHolders < 2 && rng() < 0.24) {
        const seekers = getLiving(state).filter(
          (t) =>
            t.location === 'forest' &&
            t.weaponId !== 'lotr_barrow_blade' &&
            t.weaponId !== 'lotr_sting_blade' &&
            t.weaponId !== 'lotr_anduril_sword'
        );
        if (seekers.length > 0) {
          const finder = pick(seekers, rng);
          finder.weaponId = 'lotr_barrow_blade';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `Inside a mist-shrouded stone cairn bordering the Old Forest, ${finder.name} uncovers a rune-carved Westernesse Barrow-Blade — ancient steel forged to break Nazgûl spells!`,
            involvedIds: [finder.id],
          });
        }
      }
    }

    if (biomeId === 'lotr_mirkwood') {
      // Wood-Elf hidden patrol caches granting Elven Cloak or Lembas Waybread
      const cacheSeekers = getLiving(state).filter(
        (t) => t.location === 'cornucopia' || t.location === 'field'
      );
      if (cacheSeekers.length > 0 && rng() < 0.22) {
        const lucky = pick(cacheSeekers, rng);
        const lbs = ensureTributeBiome(lucky);
        if (lucky.armorId === 'none' || lucky.armorId === 'padded' || lucky.armorId === 'leather') {
          lucky.armorId = 'lotr_elven_cloak';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `Hidden inside a hollow oak along ${locLabel(state, lucky.location)}, ${lucky.name} claims a Wood-Elf Camo Cloak left by Thranduil’s scouts!`,
            involvedIds: [lucky.id],
          });
        } else {
          lbs.lembasCount = (lbs.lembasCount ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `Along ${locLabel(state, lucky.location)}, ${lucky.name} discovers a dry Wood-Elf supply satchel holding Elven Lembas Waybread!`,
            involvedIds: [lucky.id],
          });
        }
      }
    }

    // 13e. Shared Third Age Consumable Items (Athelas Kingsfoil, Lembas Waybread, Miruvor Cordial)
    const isColdOrStormy = Boolean(state.isThunderstormPhase || isNight);
    for (const t of getLiving(state)) {
      const tbs = ensureTributeBiome(t);
      if ((tbs.lotrMiruvorSurgeTurns ?? 0) > 0) tbs.lotrMiruvorSurgeTurns = (tbs.lotrMiruvorSurgeTurns ?? 1) - 1;
      if ((tbs.lotrHornRallyTurns ?? 0) > 0) tbs.lotrHornRallyTurns = (tbs.lotrHornRallyTurns ?? 1) - 1;
      if ((tbs.lotrPipeWeedCalmTurns ?? 0) > 0) tbs.lotrPipeWeedCalmTurns = (tbs.lotrPipeWeedCalmTurns ?? 1) - 1;
      if ((tbs.lotrFerryWardTurns ?? 0) > 0) tbs.lotrFerryWardTurns = (tbs.lotrFerryWardTurns ?? 1) - 1;
      if ((tbs.lotrMirrorForesightTurns ?? 0) > 0) tbs.lotrMirrorForesightTurns = (tbs.lotrMirrorForesightTurns ?? 1) - 1;
      if ((tbs.lotrLostOffPathTurns ?? 0) > 0) tbs.lotrLostOffPathTurns = (tbs.lotrLostOffPathTurns ?? 1) - 1;
      if ((tbs.lidlessEyeMarkedTurns ?? 0) > 0) tbs.lidlessEyeMarkedTurns = (tbs.lidlessEyeMarkedTurns ?? 1) - 1;
      if ((tbs.sarumanBewitchedTurns ?? 0) > 0) tbs.sarumanBewitchedTurns = (tbs.sarumanBewitchedTurns ?? 1) - 1;
      if ((tbs.floodedPitSlowTurns ?? 0) > 0) tbs.floodedPitSlowTurns = (tbs.floodedPitSlowTurns ?? 1) - 1;
      if ((tbs.lotrBlackBreathTurns ?? 0) > 0) {
        tbs.lotrBlackBreathTurns = (tbs.lotrBlackBreathTurns ?? 1) - 1;
        addInsanity(t, 12);
      }

      // Smart auto-use of Athelas (Kingsfoil)
      const hasAthelasCurableInjury = t.criticalInjuries.some(
        (ci) => ci.kind === 'poison' || ci.kind === 'infection' || ci.kind === 'illness' || ci.kind === 'wound'
      );
      const needsAthelas =
        (tbs.lotrBlackBreathTurns ?? 0) > 0 ||
        hasAthelasCurableInjury ||
        t.criticalInjuries.length > 0 ||
        (t.insanityPoints ?? 0) >= Math.max(2, Math.floor(t.insanityThreshold * 0.6));
      if (needsAthelas && (tbs.athelasCount ?? 0) > 0) {
        tbs.athelasCount = (tbs.athelasCount ?? 1) - 1;
        const curedBlackBreath = (tbs.lotrBlackBreathTurns ?? 0) > 0;
        tbs.lotrBlackBreathTurns = 0;
        const idx = t.criticalInjuries.findIndex(
          (ci) => ci.kind === 'poison' || ci.kind === 'infection' || ci.kind === 'illness' || ci.kind === 'wound'
        );
        if (idx >= 0) t.criticalInjuries.splice(idx, 1);
        else if (t.criticalInjuries.length > 0) t.criticalInjuries.pop();
        addSanity(t, 30);
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `${t.name} crushes fragrant Athelas (Kingsfoil) leaves in warm water — ${curedBlackBreath ? 'banishing the icy dread of the Black Breath' : 'cleansing wounds, poison, and darkening despair'}!`,
          involvedIds: [t.id],
        });
      }

      // Smart auto-use of Lembas Waybread (triggers reliably once moderately hungry)
      if (t.hunger >= Math.max(2, Math.floor(t.hungerThreshold * 0.25)) && (tbs.lembasCount ?? 0) > 0) {
        tbs.lembasCount = (tbs.lembasCount ?? 1) - 1;
        t.hunger = 0;
        t.thirst = Math.max(0, t.thirst - 1);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} unwraps a leaf of Elven Lembas Waybread — a single bite restores full strength and staves off hunger.`,
          involvedIds: [t.id],
        });
      }

      // Smart auto-use of Miruvor Cordial
      const hasHypothermia = t.criticalInjuries.some((ci) => ci.kind === 'illness' && ci.illnessSubtype === 'hypothermia');
      const needsMiruvor =
        hasHypothermia ||
        isColdOrStormy ||
        (t.insanityPoints ?? 0) >= Math.max(2, Math.floor(t.insanityThreshold * 0.5));
      if (needsMiruvor && (tbs.miruvorCount ?? 0) > 0 && !(tbs.lotrMiruvorSurgeTurns ?? 0)) {
        tbs.miruvorCount = (tbs.miruvorCount ?? 1) - 1;
        tbs.lotrMiruvorSurgeTurns = 2;
        t.criticalInjuries = t.criticalInjuries.filter((ci) => !(ci.kind === 'illness' && ci.illnessSubtype === 'hypothermia'));
        addSanity(t, 20);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} drinks a drop of warm Miruvor cordial — fiery Rivendell vitality banishes the chill and sharpens ${t.name}’s battle reflexes!`,
          involvedIds: [t.id],
        });
      }

      // Smart auto-use of Old Toby / Longbottom Leaf Pipe-Weed across ALL Middle-Earth realms
      const stressedForPipe =
        (t.insanityPoints ?? 0) >= Math.max(1, Math.floor(t.insanityThreshold * 0.35)) ||
        (tbs.lotrBlackBreathTurns ?? 0) > 0;
      if (stressedForPipe && (tbs.pipeWeedCount ?? 0) > 0 && !(tbs.lotrPipeWeedCalmTurns ?? 0)) {
        tbs.pipeWeedCount = (tbs.pipeWeedCount ?? 1) - 1;
        tbs.lotrPipeWeedCalmTurns = 2;
        addSanity(t, 35);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} packs a clay pipe with Southfarthing pipe-weed and blows steady smoke rings — banishing rising paranoia and steadying ${t.name}’s nerves.`,
          involvedIds: [t.id],
        });
      }
    }

    // Periodic Third Age supply discovery (Athelas, Lembas, Miruvor, plus lore-fitting Pipe-Weed caches!)
    const supplyFinders = getLiving(state).filter(
      (t) => ((t.biomeState?.athelasCount ?? 0) + (t.biomeState?.lembasCount ?? 0) + (t.biomeState?.miruvorCount ?? 0)) < 2
    );
    if (supplyFinders.length > 0 && rng() < 0.58) {
      const finder = pick(supplyFinders, rng);
      const fbs = ensureTributeBiome(finder);
      const pipeWeedRealm =
        biomeId === 'lotr_isengard' ||
        biomeId === 'lotr_erebor' ||
        biomeId === 'lotr_laketown' ||
        biomeId === 'lotr_edoras' ||
        biomeId === 'lotr_rivendell' ||
        biomeId === 'lotr_minas_tirith';
      const roll = rng();
      if (pipeWeedRealm && (fbs.pipeWeedCount ?? 0) < 2 && roll < (biomeId === 'lotr_isengard' ? 0.24 : 0.14)) {
        fbs.pipeWeedCount = (fbs.pipeWeedCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text:
            biomeId === 'lotr_isengard'
              ? `Inside Saruman’s flooded storerooms at ${locLabel(state, finder.location)}, ${finder.name} cracks open a sealed Southfarthing barrel of Longbottom Leaf pipe-weed!`
              : `In a quiet supply nook at ${locLabel(state, finder.location)}, ${finder.name} uncovers a dry pouch of Shire Old Toby pipe-weed.`,
          involvedIds: [finder.id],
        });
      } else if (roll < 0.45) {
        fbs.athelasCount = (fbs.athelasCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `Searching the stone borders of ${locLabel(state, finder.location)}, ${finder.name} gathers wild Athelas (Kingsfoil) — a potent healer of wounds, poison, and Ringwraith dread.`,
          involvedIds: [finder.id],
        });
      } else if (roll < 0.76) {
        fbs.lembasCount = (fbs.lembasCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${finder.name} uncovers a mallorn-wrapped packet of Elven Lembas Waybread tucked inside a fallen ranger’s pack in ${locLabel(state, finder.location)}.`,
          involvedIds: [finder.id],
        });
      } else {
        fbs.miruvorCount = (fbs.miruvorCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${finder.name} salvages a silver flask of Miruvor cordial in ${locLabel(state, finder.location)}, warming their hands with Elven vitality.`,
          involvedIds: [finder.id],
        });
      }
    }

    // 13f. MINAS TIRITH: Great Gate Siege, Beacons of Gondor, White Tree & Witch-king
    if (biomeId === 'lotr_minas_tirith') {
      const prevGate = sys.greatGateIntegrity ?? 100;
      const dmg = prevGate > 0 ? 13 + Math.floor(rng() * 11) : 0;
      const nextGate = Math.max(0, prevGate - dmg);
      sys.greatGateIntegrity = nextGate;

      if (prevGate > 60 && nextGate <= 60) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `SIEGE OF GONDOR: Mordor catapults rain white-hot stone across the First Circle as Grond rolls up to the outer walls! (Great Gate: ${nextGate}%)`,
        });
      } else if (prevGate > 30 && nextGate <= 30) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `“GROND! GROND!” The wolf-headed battering ram slams the ironbound Great Gate of Minas Tirith — huge cracks split the hinges! (Great Gate: ${nextGate}%)`,
        });
      } else if (prevGate > 0 && nextGate === 0) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `THE GREAT GATE HAS FALLEN! Grond shatters the gates of Minas Tirith in blinding fire as Olog-hai trolls and Mordor Orcs pour into the Lower City Tiers!`,
        });
      }

      // Lighting the Beacons of Gondor (once per match) -> Rohirrim Relief Charge on the following phase
      if ((sys.rohirrimReliefGateHoldTurns ?? 0) > 0) {
        sys.rohirrimReliefGateHoldTurns = (sys.rohirrimReliefGateHoldTurns ?? 1) - 1;
      }
      if (sys.beaconsLit && !sys.rohirrimReliefTriggered) {
        sys.rohirrimReliefTriggered = true;
        const gateWasBreached = (sys.greatGateIntegrity ?? 100) <= 0;
        if (gateWasBreached) {
          // Never "un-breach" a smashed gate — instead drive back Olog-hai assaults for 3 phases!
          sys.greatGateIntegrity = 0;
          sys.rohirrimReliefGateHoldTurns = 3;
        } else {
          sys.greatGateIntegrity = Math.min(100, (sys.greatGateIntegrity ?? 0) + 25);
        }
        const pelennorTributes = getLiving(state).filter((t) => t.location === 'field');
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: gateWasBreached
            ? `ROHAN HAS ANSWERED! Six thousand horns shatter the dawn over Pelennor Fields — the Rohirrim charge smashes into Mordor’s flanks, driving the Olog-hai siege trolls back from the shattered Great Gate!`
            : `ROHAN HAS ANSWERED! Six thousand horns shatter the dawn over Pelennor Fields — the Rohirrim charge smashes Mordor’s siege lines, scattering supplies and relieving pressure on the Great Gate (${sys.greatGateIntegrity}%)!`,
          involvedIds: pelennorTributes.slice(0, 4).map((t) => t.id),
        });
        for (const t of pelennorTributes.slice(0, 2)) {
          const tbs = ensureTributeBiome(t);
          tbs.athelasCount = (tbs.athelasCount ?? 0) + 1;
          addSanity(t, 25);
        }
      } else if (!sys.beaconsLit && (sys.greatGateIntegrity ?? 100) <= 78) {
        const citadelTributes = getLiving(state).filter((t) => t.location === 'cornucopia');
        if (citadelTributes.length > 0 && rng() < 0.55) {
          const lighter = pick(citadelTributes, rng);
          const lbs = ensureTributeBiome(lighter);
          sys.beaconsLit = true;
          lbs.lotrBeaconsLitBy = true;
          addPopularity(lighter, 2.2);
          lighter.donationFund = (lighter.donationFund ?? 0) + 12;
          logs.push({
            id: makeEntryId(),
            category: 'sponsor',
            text: `THE BEACONS ARE LIT! Climbing the watch-pyre above the Court of the White Tree, ${lighter.name} ignites the Great Beacon of Minas Tirith — mountain fire leaps toward Rohan as sponsors shower ${lighter.name} with favor!`,
            involvedIds: [lighter.id],
          });
        }
      }

      // Horn of Gondor rally (shared Horn Rally mechanic, once per match when Great Gate <= 65%)
      if (!sys.hornOfHelmSounded && (sys.greatGateIntegrity ?? 100) <= 65) {
        const citadelTributes = getLiving(state).filter((t) => t.location === 'cornucopia');
        if (citadelTributes.length > 0 && rng() < 0.36) {
          const blower = pick(citadelTributes, rng);
          sys.hornOfHelmSounded = true;
          const rallied = citadelTributes.filter(
            (t) => t.id === blower.id || (blower.teamId && t.teamId === blower.teamId)
          );
          for (const r of rallied) {
            ensureTributeBiome(r).lotrHornRallyTurns = 2;
            addSanity(r, 25);
          }
          addPopularity(blower, 2.0);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `THE HORN OF GONDOR! Sounding the cloven silver war-horn across the seven tiers, ${blower.name} rallies ${rallied.length > 1 ? `${blower.name} and their allies` : blower.name} (+combat resolve) against Mordor’s siege!`,
            involvedIds: rallied.map((r) => r.id),
          });
        }
      }

      // Gondor Tower-Shield & White Tree Blossom discovery at Citadel
      const citadelSeekers = getLiving(state).filter(
        (t) => t.location === 'cornucopia' && (!t.biomeState?.lotrTowerShield || !t.biomeState?.lotrWhiteTreeBlossom)
      );
      if (citadelSeekers.length > 0 && rng() < 0.42) {
        const finder = pick(citadelSeekers, rng);
        const fbs = ensureTributeBiome(finder);
        if (!fbs.lotrWhiteTreeBlossom && rng() < 0.45) {
          fbs.lotrWhiteTreeBlossom = true;
          addSanity(finder, 30);
          if (finder.criticalInjuries.length > 0) finder.criticalInjuries.pop();
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `Beneath the courtyard fountain, ${finder.name} catches a glowing silver Blossom of the White Tree — steadying their mind against the Steward’s Despair.`,
            involvedIds: [finder.id],
          });
        } else if (!fbs.lotrTowerShield) {
          fbs.lotrTowerShield = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${finder.name} straps on a steel-rimmed Gondor Tower-Shield from the Citadel Armory, gaining heavy protection against volleys and blades.`,
            involvedIds: [finder.id],
          });
        }
      }

      // Westernesse Barrow-Blade discovery at Citadel Armory or Pelennor (genuine counter to the Witch-king)
      const barrowHolders = getLiving(state).filter((t) => t.weaponId === 'lotr_barrow_blade').length;
      if (barrowHolders < 2) {
        const bladeSeekers = getLiving(state).filter(
          (t) =>
            (t.location === 'cornucopia' || t.location === 'field') &&
            t.weaponId !== 'lotr_barrow_blade' &&
            t.weaponId !== 'lotr_anduril_sword'
        );
        if (bladeSeekers.length > 0 && rng() < 0.24) {
          const finder = pick(bladeSeekers, rng);
          finder.weaponId = 'lotr_barrow_blade';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `WESTERNESSE RELIC: Searching a fallen Dúnedain knight’s gear in ${locLabel(state, finder.location)}, ${finder.name} draws a rune-etched Westernesse Barrow-Blade — ancient steel forged to break the spells of Angmar!`,
            involvedIds: [finder.id],
          });
        }
      }

      // Steward's Dread during heavy siege
      if ((sys.greatGateIntegrity ?? 100) <= 50) {
        const dreadTargets = getLiving(state).filter(
          (t) => !t.biomeState?.lotrWhiteTreeBlossom && t.morality !== 'good' && rng() < 0.25
        );
        if (dreadTargets.length > 0) {
          const victim = pick(dreadTargets, rng);
          addInsanity(victim, 16);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `STEWARD’S DESPAIR: Watching the blackened sky over Minas Tirith, ${victim.name} is gripped by suffocating siege-madness as ash drifts across ${locLabel(state, victim.location)}.`,
            involvedIds: [victim.id],
          });
        }
      }

      // Breached Gate: Mordor Orc & Olog-hai surge in Lower Tiers / Pelennor (suppressed while Rohirrim hold the breach)
      if ((sys.greatGateIntegrity ?? 100) <= 0 && (sys.rohirrimReliefGateHoldTurns ?? 0) <= 0) {
        const exposed = getLiving(state).filter((t) => t.location === 'forest' || t.location === 'field');
        if (exposed.length > 0 && rng() < 0.45) {
          const target = pick(exposed, rng);
          const power = target.str + target.dex + (target.biomeState?.lotrTowerShield ? 2 : 0);
          if (power >= 5 || rng() < 0.62) {
            target.location = 'cornucopia';
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `An armored Olog-hai troll charges through the shattered Lower Tiers! ${target.name} fights back through the rubble and retreats up the ramps to the Court of the White Tree.`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `Mordor Orcs and a towering Olog-hai siege troll corner ${target.name} amid the burning ruins of ${locLabel(state, target.location)}!`,
              involvedIds: [target.id],
            });
            killTributeCb(target, 'an Olog-hai siege troll in the breached tiers of Minas Tirith', null, logs);
          }
        }
      }

      // Witch-king of Angmar roaming threat with cooldown pacing (scary apex boss without constant spam)
      if ((sys.witchKingCooldown ?? 0) > 0) {
        sys.witchKingCooldown = (sys.witchKingCooldown ?? 1) - 1;
      }
      if (((sys.greatGateIntegrity ?? 100) <= 38 || isBloodMoon) && (sys.witchKingCooldown ?? 0) <= 0) {
        sys.witchKingLocation = pick(OUTER_LOCATIONS, rng);
        const present = getLiving(state).filter((t) => t.location === sys.witchKingLocation);
        if (present.length > 0 && rng() < (isBloodMoon ? 0.48 : 0.3)) {
          sys.witchKingCooldown = 2;
          const target = pick(present, rng);
          const tbs = ensureTributeBiome(target);
          const hasBarrowBlade = target.weaponId === 'lotr_barrow_blade';
          const hasPhial = tbs.elvenGift === 'Phial of Galadriel';
          if (hasBarrowBlade) {
            addPopularity(target, 2.5);
            sys.witchKingCooldown = 3;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE WITCH-KING DESCENDS! Swooping into ${locLabel(state, sys.witchKingLocation)}, the Lord of the Nazgûl strikes at ${target.name} — but ${target.name} slashes back with a runed Westernesse Barrow-Blade, forcing the shrieking wraith skyward!`,
              involvedIds: [target.id],
            });
          } else if (hasPhial || (target.dex + target.int >= 5 && rng() < 0.62)) {
            tbs.lotrBlackBreathTurns = 2;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `The Witch-king of Angmar dives across ${locLabel(state, sys.witchKingLocation)} on his Fell Beast! ${target.name} barely escapes his iron flail, but is chilled to the bone by the Black Breath!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `A bone-shattering shriek splits ${locLabel(state, sys.witchKingLocation)} as the Witch-king of Angmar swoops down upon ${target.name}!`,
              involvedIds: [target.id],
            });
            killTributeCb(target, 'the Witch-king of Angmar’s Black Flail', null, logs);
          }
        }
      }
    }

    // 13g. EDORAS & ROHAN: Warhorses / Mearas Mounts, Wormtongue's Whispers & Dunharrow Oathbreakers
    if (biomeId === 'lotr_edoras') {
      // Claiming Rohirrim Warhorses & unique legendary Mearas steed (max 1 Mearas per match)
      const unmounted = getLiving(state).filter(
        (t) => !t.biomeState?.rohanMount && (t.location === 'cornucopia' || t.location === 'field')
      );
      if (unmounted.length > 0 && rng() < 0.58) {
        const rider = pick(unmounted, rng);
        const rbs = ensureTributeBiome(rider);
        const isMearas = !sys.mearasClaimed && (rider.cha >= 3 || rider.morality === 'good') && rng() < 0.24;
        if (isMearas) sys.mearasClaimed = true;
        rbs.rohanMount = isMearas ? 'mearas' : 'warhorse';
        rbs.lotrDismountedAtDunharrow = false;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: isMearas
            ? `LORD OF HORSES: On ${locLabel(state, rider.location)}, a gleaming silver-grey Mearas steed allows ${rider.name} to mount — granting unmatched speed and devastating cavalry charges across the Westfold!`
            : `${rider.name} saddles a stout Rohirrim Warhorse from ${locLabel(state, rider.location)}, gaining swift escapes and cavalry charge power on the open steppe.`,
          involvedIds: [rider.id],
        });
      }

      // Mounted tributes entering Dunharrow Cliffs dismount once on arrival (no repeat log spam)
      for (const t of getLiving(state)) {
        if (!t.biomeState?.rohanMount) continue;
        if (t.location === 'forest') {
          if (!t.biomeState.lotrDismountedAtDunharrow) {
            t.biomeState.lotrDismountedAtDunharrow = true;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `The narrow, ghost-lit switchbacks of Dunharrow spook ${t.name}’s ${t.biomeState.rohanMount === 'mearas' ? 'Mearas steed' : 'warhorse'}, forcing ${t.name} to dismount and proceed on foot until returning to the plains.`,
              involvedIds: [t.id],
            });
          }
        } else if (t.biomeState.lotrDismountedAtDunharrow) {
          t.biomeState.lotrDismountedAtDunharrow = false;
        }
      }

      // Wormtongue's Whispers inside Meduseld Hall (court paranoia that carries over & splits alliances)
      const hallTributes = getLiving(state).filter((t) => t.location === 'cornucopia');
      if (hallTributes.length > 0 && rng() < 0.52) {
        const target = pick(hallTributes, rng);
        const tbs = ensureTributeBiome(target);
        if (target.int >= 4 && rng() < 0.45) {
          tbs.lotrWormtongueSuspicion = 0;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            text: `WORMTONGUE’S WHISPERS: Sly court rumors slither through Meduseld Hall, but sharp-minded ${target.name} sees straight through the poisoned counsel.`,
            involvedIds: [target.id],
          });
        } else {
          tbs.lotrWormtongueSuspicion = (tbs.lotrWormtongueSuspicion ?? 0) + 1;
          addInsanity(target, 14);
          const breakChance = (tbs.lotrWormtongueSuspicion ?? 0) >= 2 ? 0.72 : 0.36;
          if (target.teamId && rng() < breakChance) {
            const oldTeam = state.teams[target.teamId];
            if (oldTeam && oldTeam.memberIds.length > 1) {
              const leaderName = state.tributes[oldTeam.leaderId]?.name;
              const teamLabel = leaderName && oldTeam.leaderId !== target.id ? `${leaderName}’s alliance` : 'their alliance';
              oldTeam.memberIds = oldTeam.memberIds.filter((id) => id !== target.id);
              target.teamId = null;
              tbs.lotrWormtongueSuspicion = 0;
              logs.push({
                id: makeEntryId(),
                category: 'social',
                text: `POISONED COUNSEL: Consumed by Wormtongue’s whispered paranoia inside Meduseld Hall, ${target.name} turns their back on ${teamLabel} and rides out alone!`,
                involvedIds: [target.id],
              });
            }
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'social',
              text: `WORMTONGUE’S WHISPERS: Dark rumors inside Meduseld’s timber halls sow suspicion and unease in ${target.name}’s mind.`,
              involvedIds: [target.id],
            });
          }
        }
      }

      // Lingering Wormtongue paranoia can also fracture alliances outside Meduseld Hall
      const paranoidTeammates = getLiving(state).filter(
        (t) =>
          t.location !== 'cornucopia' &&
          t.teamId &&
          (t.biomeState?.lotrWormtongueSuspicion ?? 0) >= 1 &&
          (state.teams[t.teamId]?.memberIds.length ?? 0) > 1
      );
      if (paranoidTeammates.length > 0 && rng() < 0.34) {
        const snapper = pick(paranoidTeammates, rng);
        const oldTeam = snapper.teamId ? state.teams[snapper.teamId] : null;
        if (oldTeam && oldTeam.memberIds.length > 1) {
          const leaderName = state.tributes[oldTeam.leaderId]?.name;
          const teamLabel = leaderName && oldTeam.leaderId !== snapper.id ? `${leaderName}’s alliance` : 'their alliance';
          oldTeam.memberIds = oldTeam.memberIds.filter((id) => id !== snapper.id);
          snapper.teamId = null;
          ensureTributeBiome(snapper).lotrWormtongueSuspicion = 0;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            text: `POISONED COUNSEL: Still haunted by Wormtongue’s Meduseld whispers, ${snapper.name} accuses ${teamLabel} of treachery and splits off on their own!`,
            involvedIds: [snapper.id],
          });
        }
      }

      // Oathbreaker Pact at Dunharrow (Paths of the Dead) — rarer & favors kingly blades / true leaders
      if (!sys.oathbreakerPactClaimed) {
        const dunharrowSeekers = getLiving(state).filter((t) => t.location === 'forest');
        if (dunharrowSeekers.length > 0 && rng() < 0.24) {
          const seeker = pick(dunharrowSeekers, rng);
          const hasKinglyBlade =
            seeker.weaponId === 'lotr_anduril_sword' ||
            seeker.weaponId === 'lotr_herugrim_sword' ||
            seeker.weaponId === 'lotr_gondor_sword' ||
            seeker.weaponId === 'lotr_glamdring_sword';
          const worthy = hasKinglyBlade || (seeker.courage === 'brave' && seeker.cha >= 3) || seeker.cha >= 4;
          if (worthy && rng() < (hasKinglyBlade ? 0.85 : 0.45)) {
            sys.oathbreakerPactClaimed = true;
            ensureTributeBiome(seeker).hasOathbreakerPact = true;
            addPopularity(seeker, 1.8);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE WAY IS SHUT — YET THEY OBEY: Stepping boldly through the Dark Door of Dunharrow${hasKinglyBlade ? ' with kingly steel raised high' : ''}, ${seeker.name} binds the Dead Men of Dunharrow to an Oathbreaker Pact!`,
              involvedIds: [seeker.id],
            });
          } else {
            addInsanity(seeker, 14);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `Cold green mist spills from Dunharrow’s Dark Door — ${seeker.name} recoils in terror from the whispering Oathbreakers.`,
              involvedIds: [seeker.id],
            });
          }
        }
      }
    }

    // 13h. HELM'S DEEP: 5-Stage Siege Timeline, Culvert Fortify/Blasting-Fire, Horn of Helm & Glittering Caves
    if (biomeId === 'lotr_helms_deep') {
      const stage = sys.helmsDeepStage ?? 1;

      // Deeping-Stream Culvert actions (Stages 1-2 fortify/sapper loot; Stage 3 breach wreckage salvage)
      if (stage <= 3) {
        const streamTributes = getLiving(state).filter((t) => t.location === 'lake');
        if (streamTributes.length > 0 && rng() < 0.62) {
          const actor = pick(streamTributes, rng);
          const abs = ensureTributeBiome(actor);
          if (stage <= 2 && !sys.culvertBreached && !sys.culvertFortified && (actor.morality === 'good' || rng() < 0.42)) {
            sys.culvertFortified = true;
            addPopularity(actor, 1.8);
            actor.donationFund = (actor.donationFund ?? 0) + 10;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `CULVERT FORTIFIED: Braving the freezing torrent at the Deeping-Stream, ${actor.name} jams iron pikes across the drainage grate — delaying Isengard’s blasting-fire breach and earning sponsor acclaim!`,
              involvedIds: [actor.id],
            });
          } else if ((abs.blastingFireCount ?? 0) < 2) {
            abs.blastingFireCount = (abs.blastingFireCount ?? 0) + 1;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `${actor.name} wrenches a waterproof iron sphere of Isengard Blasting-Fire from ${stage === 3 ? 'the breached culvert wreckage' : 'a downed sapper'} along the Deeping-Stream!`,
              involvedIds: [actor.id],
            });
          }
        }
      }

      // Day-milestone anchored 5-Stage Siege progression (Dawn of the Fifth Day truly arrives Day 5+!)
      let nextStage = stage;
      const shouldAdvance =
        (stage === 1 && ((dayNumber === 1 && isNight) || dayNumber >= 2) && rng() < 0.75) ||
        (stage === 2 && dayNumber >= 3 && (sys.culvertFortified ? rng() < 0.48 : rng() < 0.78)) ||
        (stage === 3 && dayNumber >= 4 && rng() < 0.76) ||
        (stage === 4 && dayNumber >= 5 && !isNight && rng() < 0.85);
      if (shouldAdvance && stage < 5) {
        nextStage = (stage + 1) as 1 | 2 | 3 | 4 | 5;
        sys.helmsDeepStage = nextStage;

        if (nextStage === 2) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SIEGE STAGE 2 — LADDERS ON THE DEEPING WALL: Ten thousand Uruk-hai roar in the rain as iron grappling ladders slam onto the Deeping Wall!`,
          });
        } else if (nextStage === 3) {
          sys.culvertBreached = true;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SIEGE STAGE 3 — THE CULVERT BREACH! A torch-bearing Uruk berserker dives into the drain — Saruman’s blasting-fire blows a smoking crater straight through the Deeping Wall, shaking even the Glittering Caves!`,
          });
          // Shake Glittering Caves & Deeping Wall tributes
          const wallVictims = getLiving(state).filter((t) => t.location === 'field');
          for (const wv of wallVictims.slice(0, 2)) {
            if (wv.dex >= 3 || rng() < 0.52) {
              wv.location = 'cornucopia';
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `Hurled across shattered stone by the culvert blast, ${wv.name} scrambles back up the causeway into the Hornburg Keep!`,
                involvedIds: [wv.id],
              });
            } else {
              killTributeCb(wv, 'Saruman’s Blasting-Fire breach on the Deeping Wall', null, logs);
            }
          }
          const caveTributes = getLiving(state).filter((t) => t.location === 'forest');
          if (caveTributes.length > 0 && rng() < 0.5) {
            const cv = pick(caveTributes, rng);
            if (cv.dex >= 2 || rng() < 0.65) {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `Shockwaves from the wall breach rain jagged crystals inside the Glittering Caves, but ${cv.name} dives behind a calcite pillar unharmed.`,
                involvedIds: [cv.id],
              });
            } else {
              killTributeCb(cv, 'falling quartz stalactites shaken loose in the Glittering Caves', null, logs);
            }
          }
        } else if (nextStage === 4) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SIEGE STAGE 4 — LAST STAND AT THE HORNBURG: Armored Uruk-hai swarm the breached courtyard, driving desperate survivors toward the Keep and Glittering Caves!`,
          });
        } else if (nextStage === 5) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SIEGE STAGE 5 — DAWN OF THE FIFTH DAY! Blinding sunrise crests the eastern ridge as Gandalf and Éomer’s Rohirrim thunder down the slope — smashing the Uruk-hai lines and rallying every surviving tribute!`,
          });
          for (const t of getLiving(state)) {
            addSanity(t, 25);
            t.criticalInjuries = t.criticalInjuries.filter((ci) => !(ci.kind === 'illness' && ci.illnessSubtype === 'hypothermia'));
          }
        }
      }

      // Active siege hazards by stage (Stages 2-4 sustained intensity)
      const activeStage = sys.helmsDeepStage ?? 1;
      if (activeStage >= 2 && activeStage <= 4) {
        const wallExposed = getLiving(state).filter((t) => t.location === 'field' || (activeStage >= 3 && t.location === 'lake'));
        if (wallExposed.length > 0 && rng() < 0.56) {
          const target = pick(wallExposed, rng);
          if (target.str + target.dex >= 6 || rng() < 0.55) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `Uruk-hai berserkers surge across ${locLabel(state, target.location)} in the pouring rain, but ${target.name} holds the breach and cuts down the lead attacker!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `Overwhelmed by Uruk-hai pike-lines surging through ${locLabel(state, target.location)}, ${target.name} is driven to the stone!`,
              involvedIds: [target.id],
            });
            killTributeCb(target, 'an Uruk-hai siege assault at Helm’s Deep', null, logs);
          }
        }
      }

      // Sounding the Horn of Helm Hammerhand (once per game, Stage >= 2)
      if (!sys.hornOfHelmSounded && activeStage >= 2) {
        const keepTributes = getLiving(state).filter((t) => t.location === 'cornucopia');
        if (keepTributes.length > 0 && rng() < 0.48) {
          const blower = pick(keepTributes, rng);
          sys.hornOfHelmSounded = true;
          const rallied = keepTributes.filter((t) => t.id === blower.id || (blower.teamId && t.teamId === blower.teamId));
          for (const r of rallied) {
            ensureTributeBiome(r).lotrHornRallyTurns = 2;
            addSanity(r, 25);
          }
          addPopularity(blower, 2.0);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `THE HORN OF HELM HAMMERHAND SHALL SOUND IN THE DEEP! ${blower.name} blasts the great brass horn atop the Hornburg — the thunderous boom rallies ${rallied.length > 1 ? `${blower.name} and their allies` : blower.name} (+combat resolve) while echoing across every gorge cliff!`,
            involvedIds: rallied.map((r) => r.id),
          });
        }
      }

      // Glittering Caves Shelter & rare Galadhrim Vanguard cache
      const caveSheltered = getLiving(state).filter((t) => t.location === 'forest');
      for (const cs of caveSheltered) {
        cs.criticalInjuries = cs.criticalInjuries.filter((ci) => !(ci.kind === 'illness' && ci.illnessSubtype === 'hypothermia'));
      }
      if (caveSheltered.length > 0 && rng() < 0.32) {
        const lucky = pick(caveSheltered, rng);
        const lbs = ensureTributeBiome(lucky);
        lbs.lembasCount = (lbs.lembasCount ?? 0) + 1;
        if (lucky.armorId === 'none' || lucky.armorId === 'lotr_rangers_leather') {
          lucky.armorId = 'lotr_elven_cloak';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `GALADHRIM VANGUARD CACHE: Sheltering from the storm inside the Glittering Caves, ${lucky.name} recovers Lothlórien Leaf-Weave Mail and Lembas left by Haldir’s fallen archers.`,
            involvedIds: [lucky.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `Dry and sheltered from the torrential storm inside the Glittering Caves, ${lucky.name} salvages Elven Lembas from a Galadhrim supply pack.`,
            involvedIds: [lucky.id],
          });
        }
      }
    }

    // 13i. LAKE-TOWN (ESGAROTH): Timber Integrity & Canal Fires, Smaug vs Windlance Black Arrow, Skiffs & Black Market
    if (biomeId === 'lotr_laketown') {
      if (!sys.laketownTimberIntegrity) sys.laketownTimberIntegrity = { forest: 100, field: 100, lake: 100 };
      if (!sys.laketownBurningSectors) sys.laketownBurningSectors = [];

      // 1) Active fires burn timber integrity & can spread across wooden stilts
      const isWetWeather = Boolean(state.isThunderstormPhase || state.isFoggy);
      for (const sec of [...sys.laketownBurningSectors]) {
        const cur = sys.laketownTimberIntegrity[sec] ?? 100;
        const burnLoss = isWetWeather ? 10 : 18 + Math.floor(rng() * 11);
        sys.laketownTimberIntegrity[sec] = Math.max(0, cur - burnLoss);
        if (isWetWeather && rng() < 0.45) {
          sys.laketownBurningSectors = sys.laketownBurningSectors.filter((s) => s !== sec);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `Freezing lake rain hisses across ${locLabel(state, sec)}, dampening the spreading timber fire (Timber: ${sys.laketownTimberIntegrity[sec]}%).`,
          });
        }
      }
      // Wind-driven fire spread between outer timber sectors
      if (sys.laketownBurningSectors.length > 0 && sys.laketownBurningSectors.length < 3 && !isWetWeather && rng() < 0.35) {
        const unburned = OUTER_LOCATIONS.filter((l) => !sys.laketownBurningSectors!.includes(l));
        if (unburned.length > 0) {
          const nextBurn = pick(unburned, rng);
          sys.laketownBurningSectors.push(nextBurn);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `WIND-WHIPPED EMBERS: Burning shingles leap across the wooden bridges, setting ${locLabel(state, nextBurn)} ablaze!`,
          });
        }
      }

      // 2) Collapsed stilts plunge tributes into freezing Long Lake (balanced so Smaug stays the #1 apex danger)
      for (const sec of OUTER_LOCATIONS) {
        const integrity = sys.laketownTimberIntegrity[sec] ?? 100;
        if (integrity <= 30) {
          const onWalkway = getLiving(state).filter((t) => t.location === sec && !t.biomeState?.hasLakeSkiff);
          if (onWalkway.length > 0 && rng() < 0.24) {
            const victim = pick(onWalkway, rng);
            const hasFurCoat = victim.armorId === 'lotr_laketown_coat';
            if (hasFurCoat || victim.dex >= 2 || rng() < 0.65) {
              victim.location = 'cornucopia';
              if (!hasFurCoat && !victim.criticalInjuries.some((ci) => ci.kind === 'illness' && ci.illnessSubtype === 'hypothermia') && rng() < 0.55) {
                victim.criticalInjuries.push({
                  id: makeEntryId(),
                  kind: 'illness',
                  illnessSubtype: 'hypothermia',
                  daysRemaining: 2,
                  phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
                });
              }
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `Charred pilings collapse beneath ${victim.name} in ${locLabel(state, sec)}! ${hasFurCoat ? 'Protected from the icy shock by their Fur-Lined Lake-Guard Coat, ' : 'Shivering from the freezing plunge, '}${victim.name} swims back to the Great Town Hall piers.`,
                involvedIds: [victim.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `The burning wooden walkways of ${locLabel(state, sec)} shear apart under ${victim.name}, plunging them into the black, ice-choked waters of Long Lake!`,
                involvedIds: [victim.id],
              });
              killTributeCb(victim, 'collapsed burning stilts plunging into freezing Long Lake', null, logs);
            }
          }
        }
      }

      // 3) Lake Skiffs & Floating Mirkwood Barrel Salvage
      const boatSeekers = getLiving(state).filter(
        (t) => !t.biomeState?.hasLakeSkiff && (t.location === 'forest' || t.location === 'lake')
      );
      if (boatSeekers.length > 0 && rng() < 0.5) {
        const boater = pick(boatSeekers, rng);
        const bbs = ensureTributeBiome(boater);
        bbs.hasLakeSkiff = true;
        bbs.laketownGold = (bbs.laketownGold ?? 0) + 2;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${boater.name} unties a nimble Lake-town Skiff in ${locLabel(state, boater.location)} and hauls aboard a drifting Mirkwood merchant barrel (+2 Gold).`,
          involvedIds: [boater.id],
        });
      } else {
        const skiffOwners = getLiving(state).filter((t) => t.biomeState?.hasLakeSkiff);
        if (skiffOwners.length > 0 && rng() < 0.45) {
          const salvager = pick(skiffOwners, rng);
          const sbs = ensureTributeBiome(salvager);
          const goldGain = 2 + Math.floor(rng() * 3);
          sbs.laketownGold = (sbs.laketownGold ?? 0) + goldGain;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `Gliding through foggy canals by Skiff, ${salvager.name} salvages sunken merchant trade-chests (+${goldGain} Gold).`,
            involvedIds: [salvager.id],
          });
        }
      }

      // 4) Master's Black Market at Great Town Hall & Black Arrow discovery
      const blackArrowSeekers = getLiving(state).filter(
        (t) => !t.biomeState?.hasBlackArrow && !sys.smaugSlain && (t.location === 'cornucopia' || t.location === 'forest')
      );
      const anyHasBlackArrow = getLiving(state).some((t) => t.biomeState?.hasBlackArrow);
      if (!anyHasBlackArrow && blackArrowSeekers.length > 0 && rng() < 0.34) {
        const finder = pick(blackArrowSeekers, rng);
        ensureTributeBiome(finder).hasBlackArrow = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `DWARVEN BLACK ARROW FOUND! Hidden beneath the rafters of ${locLabel(state, finder.location)}, ${finder.name} uncovers a six-foot iron Black Arrow — the only shaft capable of piercing Smaug’s scales from the Belltower Windlance!`,
          involvedIds: [finder.id],
        });
      }

      const marketBuyers = getLiving(state).filter(
        (t) => t.location === 'cornucopia' && (t.biomeState?.laketownGold ?? 0) >= 3
      );
      if (marketBuyers.length > 0 && rng() < 0.68) {
        const buyer = pick(marketBuyers, rng);
        const bbs = ensureTributeBiome(buyer);
        bbs.laketownGold = Math.max(0, (bbs.laketownGold ?? 3) - 3);
        if (!bbs.hasBlackArrow && !sys.smaugSlain && rng() < 0.34) {
          bbs.hasBlackArrow = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `MASTER’S BLACK MARKET: ${buyer.name} bribes a shadowy Town Hall smuggler (3 Gold) for a contraband Dwarven Black Arrow!`,
            involvedIds: [buyer.id],
          });
        } else if (buyer.armorId === 'none' || buyer.armorId === 'lotr_rangers_leather') {
          buyer.armorId = 'lotr_laketown_coat';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `MASTER’S BLACK MARKET: ${buyer.name} trades 3 Gold at Great Town Hall for a warm Fur-Lined Lake-Guard Coat.`,
            involvedIds: [buyer.id],
          });
        } else if (rng() < 0.5) {
          bbs.miruvorCount = (bbs.miruvorCount ?? 0) + 1;
          bbs.athelasCount = (bbs.athelasCount ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `MASTER’S BLACK MARKET: ${buyer.name} exchanges 3 Gold at Great Town Hall for contraband Rivendell Miruvor cordial and fresh Athelas leaves.`,
            involvedIds: [buyer.id],
          });
        } else {
          bbs.athelasCount = (bbs.athelasCount ?? 0) + 1;
          if (buyer.weaponId === 'fists' || buyer.weaponId === 'lotr_orc_scimitar' || buyer.weaponId === 'lotr_lake_harpoon') {
            buyer.weaponId = 'lotr_bard_greatbow';
          }
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `MASTER’S BLACK MARKET: ${buyer.name} exchanges 3 Gold at Great Town Hall for smuggled Athelas herbs and a masterwork Yew Greatbow.`,
            involvedIds: [buyer.id],
          });
        }
      }

      // 5) Belltower Windlance Showdown vs Smaug (heroic ~35-45% kill rate; missed shot provokes Smaug retaliation!)
      if (!sys.smaugSlain) {
        const windlanceHero = getLiving(state).find(
          (t) => t.location === 'field' && t.biomeState?.hasBlackArrow
        );
        if (windlanceHero && (sys.smaugFury ?? 0) >= 55) {
          const hbs = ensureTributeBiome(windlanceHero);
          hbs.hasBlackArrow = false;
          const aimScore = windlanceHero.dex + windlanceHero.int + (windlanceHero.weaponId === 'lotr_bard_greatbow' ? 2 : 0);
          const hitChance = aimScore >= 9 ? 0.56 : aimScore >= 7 ? 0.40 : aimScore >= 5 ? 0.28 : 0.16;
          if (rng() < hitChance) {
            sys.smaugSlain = true;
            sys.smaugSlayerName = windlanceHero.name;
            sys.smaugLocation = null;
            sys.smaugFury = 0;
            hbs.smaugSlayer = true;
            windlanceHero.randomEnemyKills = (windlanceHero.randomEnemyKills ?? 0) + 1;
            if (!windlanceHero.randomEnemyKillsByType) windlanceHero.randomEnemyKillsByType = {};
            windlanceHero.randomEnemyKillsByType['Smaug (Boss)'] =
              (windlanceHero.randomEnemyKillsByType['Smaug (Boss)'] ?? 0) + 1;
            addPopularity(windlanceHero, 3.2);
            windlanceHero.donationFund = (windlanceHero.donationFund ?? 0) + 20;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `DRAGONSLAYER OF ESGAROTH! Perched atop the burning Belltower Roofs, ${windlanceHero.name} cranks the Dwarven Windlance and drives the Black Arrow straight into the bare hollow of Smaug’s chest — the golden wyrm plunges roaring into Long Lake, ending the dragon raids forever!`,
              involvedIds: [windlanceHero.id],
            });
          } else {
            // Missed shot provokes Smaug's fiery retaliation against the Belltower!
            if (!sys.laketownBurningSectors.includes('field')) sys.laketownBurningSectors.push('field');
            sys.laketownTimberIntegrity.field = Math.max(0, (sys.laketownTimberIntegrity.field ?? 100) - 22);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `${windlanceHero.name} looses the Black Arrow from the Belltower Windlance, but gale winds deflect the iron shaft off Smaug’s jeweled scales — the enraged dragon banks hard and unleashes roaring fire across the Belltower Roofs!`,
              involvedIds: [windlanceHero.id],
            });
            if (windlanceHero.dex >= 3 || rng() < 0.65) {
              windlanceHero.location = 'cornucopia';
            } else {
              killTributeCb(windlanceHero, 'Smaug’s retaliatory dragonfire atop the Belltower Roofs', null, logs);
            }
          }
        }
      }

      // 6) Smaug's Escalating Approach & Strafing Runs (apex threat of Esgaroth while alive)
      if (!sys.smaugSlain) {
        sys.smaugFury = Math.min(100, (sys.smaugFury ?? 15) + 20 + Math.floor(rng() * 14));
        if (sys.smaugFury >= 100) {
          const strikeLoc = pick(OUTER_LOCATIONS, rng);
          sys.smaugLocation = strikeLoc;
          sys.smaugFury = 48;
          if (!sys.laketownBurningSectors.includes(strikeLoc)) {
            sys.laketownBurningSectors.push(strikeLoc);
          }
          sys.laketownTimberIntegrity[strikeLoc] = Math.max(
            0,
            (sys.laketownTimberIntegrity[strikeLoc] ?? 100) - 24
          );
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SMAUG’S WRATH OVER ESGAROTH! Swooping out of the northern sky, Smaug strafes ${locLabel(state, strikeLoc)} in blinding golden fire — setting the pilings ablaze (Timber: ${sys.laketownTimberIntegrity[strikeLoc]}%)!`,
          });
          const struck = getLiving(state).filter((t) => t.location === strikeLoc);
          if (struck.length > 0 && rng() < 0.78) {
            const target = pick(struck, rng);
            if (target.dex >= 4 && rng() < 0.55) {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                text: `${target.name} dives beneath a waterlogged pier just as Smaug’s dragonfire roars inches overhead!`,
                involvedIds: [target.id],
              });
            } else {
              killTributeCb(target, 'Smaug’s strafing dragonfire over Lake-town', null, logs);
            }
          }
        } else {
          sys.smaugLocation = null;
        }
      }
    }

    // 13j. THE SHIRE: Second Breakfast Feasts, Old Toby Pipe-Weed, Old Man Willow & Tom Bombadil,
    //      Black Rider Pursuit & Bucklebury Ferry, Farmer Maggot's Hounds & Ruffian Stashes
    if (biomeId === 'lotr_shire') {
      // 1) Second Breakfast & Hobbit Pantry Feasts (Bag End / Farmer Maggot's Fields)
      const pantryCandidates = getLiving(state).filter(
        (t) =>
          (t.location === 'cornucopia' || t.location === 'field') &&
          (t.hunger >= Math.max(1, Math.floor(t.hungerThreshold * 0.25)) || (t.insanityPoints ?? 0) >= 1)
      );
      if (pantryCandidates.length > 0 && rng() < 0.56) {
        const feaster = pick(pantryCandidates, rng);
        const fbs = ensureTributeBiome(feaster);
        feaster.hunger = 0;
        feaster.thirst = 0;
        addSanity(feaster, 25);
        const gotWeed = (fbs.pipeWeedCount ?? 0) < 3 && rng() < 0.55;
        if (gotWeed) fbs.pipeWeedCount = (fbs.pipeWeedCount ?? 0) + 1;
        sys.shireRiderAlert = Math.min(100, (sys.shireRiderAlert ?? 15) + 14 + Math.floor(rng() * 8));
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `SECOND BREAKFAST: Raiding a cozy pantry in ${locLabel(state, feaster.location)}, ${feaster.name} feasts on seed-cakes, bacon, and warm cider (clearing hunger, thirst & dread${gotWeed ? ' and pocketing Old Toby pipe-weed' : ''}) — though drifting chimney smoke draws Black Rider attention! (Rider Alert: ${Math.round(sys.shireRiderAlert)}%)`,
          involvedIds: [feaster.id],
        });
      }

      // 2) Old Toby Pipe-Weed discovery (auto-use runs globally in 13e across all LOTR realms)
      const pipeSeekers = getLiving(state).filter((t) => (t.biomeState?.pipeWeedCount ?? 0) < 2);
      if (pipeSeekers.length > 0 && rng() < 0.34) {
        const finder = pick(pipeSeekers, rng);
        const fbs = ensureTributeBiome(finder);
        fbs.pipeWeedCount = (fbs.pipeWeedCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `Inside a carved wooden keg at ${locLabel(state, finder.location)}, ${finder.name} finds a pouch of Southfarthing Old Toby pipe-weed.`,
          involvedIds: [finder.id],
        });
      }

      // 3) Old Man Willow's Drowsy Snare & Tom Bombadil's Rescue (Old Forest Border)
      const oldForestTributes = getLiving(state).filter((t) => t.location === 'forest');
      if (oldForestTributes.length > 0 && rng() < 0.22) {
        const snared = pick(oldForestTributes, rng);
        const sbs = ensureTributeBiome(snared);
        const allyRescuer = oldForestTributes.find((m) => m.id !== snared.id && m.teamId && m.teamId === snared.teamId);
        if (allyRescuer) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `OLD MAN WILLOW: Drowsy whispering roots snap shut around ${snared.name} in the Old Forest, but ${allyRescuer.name} hacks the gnarled bark apart and hauls ${snared.name} free!`,
            involvedIds: [snared.id, allyRescuer.id],
          });
        } else if ((sys.shireTomBombadilCount ?? 0) < 2 && rng() < 0.36) {
          sys.shireTomBombadilCount = (sys.shireTomBombadilCount ?? 0) + 1;
          sbs.lotrBlackBreathTurns = 0;
          addSanity(snared, 40);
          const giftBlade =
            snared.weaponId !== 'lotr_barrow_blade' &&
            snared.weaponId !== 'lotr_sting_blade' &&
            snared.weaponId !== 'lotr_anduril_sword';
          if (giftBlade) snared.weaponId = 'lotr_barrow_blade';
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `TOM BOMBADIL’S RESCUE! As Old Man Willow swallows ${snared.name} in the Old Forest, a bright blue jacket and yellow boots bound down the trail singing “Hey dol! merry dol!” — Tom Bombadil commands the willow to release ${snared.name}, banishes all dread${giftBlade ? ', and gifts a rune-carved Westernesse Barrow-Blade' : ''}!`,
            involvedIds: [snared.id],
          });
        } else if (snared.str >= 2 && rng() < 0.65) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `Old Man Willow’s drowsy roots close around ${snared.name} in the Old Forest, but ${snared.name} wrenches free through sheer strength before the trunk seals shut!`,
            involvedIds: [snared.id],
          });
        } else if (rng() < 0.22) {
          killTributeCb(snared, 'crushed inside Old Man Willow’s ancient trunk', null, logs);
        } else {
          snared.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'stomach',
            woundType: 'crushed ribs',
            isBlunt: true,
            daysRemaining: 2,
            phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `Old Man Willow’s roots slam across ${snared.name} in the Old Forest, bruising ${snared.name} badly before they scramble clear!`,
            involvedIds: [snared.id],
          });
        }
      }

      // 4) Farmer Maggot's Hounds & Friendly Wagon Ride (Farmer Maggot's Fields) + Scouring Ruffian Stashes
      const maggotVisitors = getLiving(state).filter((t) => t.location === 'field');
      if (maggotVisitors.length > 0 && rng() < 0.34) {
        const visitor = pick(maggotVisitors, rng);
        if (visitor.morality === 'evil' || (visitor.cha <= 1 && rng() < 0.65)) {
          visitor.location = 'lake';
          if (visitor.dex < 3 && rng() < 0.55) {
            visitor.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'right leg',
              woundType: 'deep hound bites',
              daysRemaining: 2,
              phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
            });
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `FARMER MAGGOT’S HOUNDS! Catching ${visitor.name} skulking through his mushrooms, Farmer Maggot looses Grip, Fang, and Wolf — the hounds maul ${visitor.name} and chase them all the way to Brandywine Ferry!`,
              involvedIds: [visitor.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `Farmer Maggot’s hounds Grip, Fang, and Wolf bark furiously at ${visitor.name}, driving ${visitor.name} out of the crop fields toward Brandywine Ferry!`,
              involvedIds: [visitor.id],
            });
          }
        } else {
          visitor.hunger = 0;
          visitor.treatedFood = Math.min(15, (visitor.treatedFood ?? 0) + 3);
          visitor.location = 'lake';
          ensureTributeBiome(visitor).lotrFerryWardTurns = 2;
          logs.push({
            id: makeEntryId(),
            category: 'sponsor',
            text: `FARMER MAGGOT’S WAGON: Recognizing ${visitor.name}’s honest nature, Farmer Maggot hands over a covered basket of mushrooms and drives ${visitor.name} safely through the mist to Brandywine Ferry!`,
            involvedIds: [visitor.id],
          });
        }
      }
      if (dayNumber >= 3 && rng() < 0.28) {
        const scav = pick(getLiving(state), rng);
        if (scav) {
          const sbs = ensureTributeBiome(scav);
          if (scav.weaponId === 'fists' || scav.weaponId === 'lotr_hobbit_pan') {
            scav.weaponId = rng() < 0.5 ? 'lotr_ithilien_bow' : 'lotr_gondor_sword';
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `SCOURING RUFFIAN STASH: Breaking open a lockbox hidden by Sharkey’s ruffians in ${locLabel(state, scav.location)}, ${scav.name} arms up with smuggled war-steel!`,
              involvedIds: [scav.id],
            });
          } else {
            scav.treatedFood = Math.min(15, (scav.treatedFood ?? 0) + 3);
            sbs.pipeWeedCount = Math.min(3, (sbs.pipeWeedCount ?? 0) + 1);
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `SCOURING RUFFIAN STASH: ${scav.name} raids a contraband barrel left by Sharkey’s ruffians in ${locLabel(state, scav.location)}, claiming rations and Longbottom Leaf!`,
              involvedIds: [scav.id],
            });
          }
        }
      }

      // 5) Bucklebury Ferry Crossing Ward & Escalating Black Rider Scent Patrol
      const ferryTributes = getLiving(state).filter(
        (t) => t.location === 'lake' && !(t.biomeState?.lotrFerryWardTurns ?? 0)
      );
      if (ferryTributes.length > 0 && rng() < 0.42) {
        const crosser = pick(ferryTributes, rng);
        ensureTributeBiome(crosser).lotrFerryWardTurns = 2;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `BUCKLEBURY FERRY: ${crosser.name} poles the heavy timber raft across the misty Brandywine — putting deep running water between ${crosser.name} and pursuing Black Riders!`,
          involvedIds: [crosser.id],
        });
      }

      const ringActive = Boolean(sys.oneRingHolderId && state.tributes[sys.oneRingHolderId]?.alive);
      sys.shireRiderAlert = Math.min(
        100,
        (sys.shireRiderAlert ?? 15) + 6 + (ringActive ? 18 : 0) + (isNight ? 5 : 0)
      );
      if (sys.shireRiderAlert >= 85) {
        const huntLoc = pick(OUTER_LOCATIONS, rng);
        sys.shireBlackRiderLocation = huntLoc;
        sys.shireRiderAlert = 30;
        const targets = getLiving(state).filter((t) => t.location === huntLoc);
        if (targets.length > 0) {
          const prey = pick(targets, rng);
          const pbs = ensureTributeBiome(prey);
          if ((pbs.lotrFerryWardTurns ?? 0) > 0) {
            pbs.lotrFerryWardTurns = 0;
            prey.location = 'lake';
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `BUCKLEBURY FERRY WARD SAVES! A shrieking Nazgûl Black Rider lunges down the lane toward ${prey.name} in ${locLabel(state, huntLoc)}, but ${prey.name} casts off on the Brandywine Ferry — shaking the Black Rider behind deep running water!`,
              involvedIds: [prey.id],
            });
          } else if (prey.weaponId === 'lotr_barrow_blade' || prey.weaponId === 'lotr_anduril_sword' || pbs.elvenGift === 'Phial of Galadriel') {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `BLACK RIDER HUNT: A cloaked Nazgûl gallops into ${locLabel(state, huntLoc)}, sniffing for the Ring — but ${prey.name} raises ${pbs.elvenGift === 'Phial of Galadriel' ? 'the Phial of Galadriel' : 'ancient Westernesse steel'} and drives the Black Rider back into the dark!`,
              involvedIds: [prey.id],
            });
          } else if (prey.dex >= 3 && rng() < 0.58) {
            prey.location = 'lake';
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `BLACK RIDER HUNT: Hoofbeats thunder through ${locLabel(state, huntLoc)} as a shrieking Nazgûl nearly overtakes ${prey.name} — ${prey.name} dives beneath a mossy tree-root and races toward Brandywine Ferry!`,
              involvedIds: [prey.id],
            });
          } else if (rng() < 0.34) {
            killTributeCb(prey, 'run down by a shrieking Nazgûl Black Rider on the Shire road', null, logs);
          } else {
            pbs.lotrBlackBreathTurns = 2;
            addInsanity(prey, 22);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `BLACK RIDER HUNT: A Nazgûl sweeps past ${prey.name} in ${locLabel(state, huntLoc)}, chilling ${prey.name} to the bone with the icy terror of the Black Breath!`,
              involvedIds: [prey.id],
            });
          }
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `BLACK RIDER PATROL: A hooded Nazgûl prowls ${locLabel(state, huntLoc)} with a cold hiss before galloping down the lane—finding the road deserted.`,
          });
        }
      } else {
        sys.shireBlackRiderLocation = null;
      }
    }

    // 13k. RIVENDELL: Council of Elrond Fellowship Oath, Reforging Narsil (Andúril),
    //      Elrond's House of Healing, Enchanted Flood of Bruinen & High Pass Treachery
    if (biomeId === 'lotr_rivendell') {
      if ((sys.bruinenWardCooldown ?? 0) > 0) {
        sys.bruinenWardCooldown = (sys.bruinenWardCooldown ?? 1) - 1;
      }

      // 1) Council of Elrond & Fellowship Oath (Council Pavilion — works with same-sector visitors or distant teammates!)
      const councilEligible = getLiving(state).filter(
        (t) =>
          t.location === 'cornucopia' &&
          !t.biomeState?.lotrFellowshipOath &&
          (t.morality === 'good' || t.cha >= 2)
      );
      if (councilEligible.length >= 1 && rng() < 0.62) {
        const a = pick(councilEligible, rng);
        const partner =
          councilEligible.find((m) => m.id !== a.id && (!a.teamId || m.teamId === a.teamId)) ??
          getLiving(state).find(
            (m) => m.id !== a.id && a.teamId && m.teamId === a.teamId && !m.biomeState?.lotrFellowshipOath
          ) ??
          getLiving(state).find(
            (m) => m.id !== a.id && m.location === 'cornucopia' && m.morality !== 'evil' && !m.biomeState?.lotrFellowshipOath
          );
        if (partner) {
          const abs = ensureTributeBiome(a);
          const bbs = ensureTributeBiome(partner);
          abs.lotrFellowshipOath = true;
          bbs.lotrFellowshipOath = true;
          abs.lembasCount = Math.min(4, (abs.lembasCount ?? 0) + 1);
          bbs.miruvorCount = Math.min(4, (bbs.miruvorCount ?? 0) + 1);
          addSanity(a, 20);
          addSanity(partner, 20);
          logs.push({
            id: makeEntryId(),
            category: 'social',
            text: `COUNCIL OF ELROND — FELLOWSHIP OATH! Beneath the autumn arches of Imladris, ${a.name} and ${partner.name} swear a solemn Fellowship Oath — resisting betrayal, sharing Elven provisions, and gaining battle synergy!`,
            involvedIds: [a.id, partner.id],
          });
        }
      }

      // 2) Reforging the Shards of Narsil -> Andúril, Flame of the West (2-stage quest)
      const stage = sys.narsilReforgeStage ?? 0;
      if (stage < 2) {
        const smiths = getLiving(state).filter(
          (t) => t.location === 'cornucopia' && (t.int >= 2 || t.cha >= 3 || t.morality === 'good')
        );
        if (smiths.length > 0 && rng() < (stage === 0 ? 0.42 : 0.55)) {
          const smith = pick(smiths, rng);
          if (stage === 0) {
            sys.narsilReforgeStage = 1;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `SHARDS OF NARSIL KINDLED! At Rivendell’s ancient forge, ${smith.name} gathers the broken Shards of Narsil and stokes the Elven bellows to reforge the sword that was broken!`,
              involvedIds: [smith.id],
            });
          } else {
            sys.narsilReforgeStage = 2;
            sys.narsilReforgerName = smith.name;
            smith.weaponId = 'lotr_anduril_sword';
            ensureTributeBiome(smith).lotrAndurilForged = true;
            addPopularity(smith, 2.8);
            smith.donationFund = (smith.donationFund ?? 0) + 15;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `ANDÚRIL, FLAME OF THE WEST! Sparks ring through the Council Pavilion as ${smith.name} quenches the newly reforged Andúril — wielding legendary royal steel that strikes terror into Nazgûl and foes alike!`,
              involvedIds: [smith.id],
            });
          }
        }
      }

      // 3) Elrond's House of Healing (Golden Beech Terraces & Council Pavilion)
      const patients = getLiving(state).filter(
        (t) =>
          (t.location === 'forest' || t.location === 'cornucopia') &&
          (t.criticalInjuries.length > 0 || (t.biomeState?.lotrBlackBreathTurns ?? 0) > 0 || (t.insanityPoints ?? 0) >= Math.max(2, Math.floor(t.insanityThreshold * 0.5)))
      );
      if (patients.length > 0 && rng() < 0.65) {
        const healed = pick(patients, rng);
        const hbs = ensureTributeBiome(healed);
        const hadBlackBreath = (hbs.lotrBlackBreathTurns ?? 0) > 0;
        hbs.lotrBlackBreathTurns = 0;
        const hasAthelas = (hbs.athelasCount ?? 0) > 0;
        if (healed.criticalInjuries.length > 0) {
          healed.criticalInjuries.shift();
          if (hasAthelas && healed.criticalInjuries.length > 0) healed.criticalInjuries.shift();
        }
        addSanity(healed, hasAthelas ? 40 : 28);
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `ELROND’S HOUSE OF HEALING: Resting in ${locLabel(state, healed.location)}, ${healed.name} receives Elven lore and cool valley draughts${hasAthelas ? ' steeped with fragrant Athelas' : ''} — ${hadBlackBreath ? 'banishing the Black Breath and knitting grievous wounds' : 'mending critical wounds and restoring peace of mind'}!`,
          involvedIds: [healed.id],
        });
      }

      // 4) Enchanted Flood of the Ford of Bruinen (lake)
      const bruinenTributes = getLiving(state).filter((t) => t.location === 'lake');
      if (bruinenTributes.length >= 2 && (sys.bruinenWardCooldown ?? 0) <= 0 && rng() < 0.32) {
        const warder =
          bruinenTributes.find((t) => t.morality === 'good' || t.int >= 3 || t.biomeState?.lotrFellowshipOath) ??
          pick(bruinenTributes, rng);
        const rivals = bruinenTributes.filter(
          (m) => m.id !== warder.id && (!warder.teamId || m.teamId !== warder.teamId)
        );
        if (rivals.length > 0) {
          sys.bruinenWardCooldown = 5;
          const sweptNames: string[] = [];
          for (const foe of rivals.slice(0, 2)) {
            if (foe.str + foe.dex <= 2 && rng() < 0.20) {
              killTributeCb(foe, 'swept under by the roaring white-horse floodwaters of the Bruinen', warder.id, logs);
              sweptNames.push(`${foe.name} (swept away!)`);
            } else {
              foe.location = 'forest';
              foe.criticalInjuries.push({
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'stomach',
                woundType: 'bruised by flood-rapids',
                isBlunt: true,
                daysRemaining: 1,
                phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
              });
              sweptNames.push(foe.name);
            }
          }
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `FLOOD OF THE FORD OF BRUINEN! Holding the river bank, ${warder.name} triggers Elrond’s enchanted water-ward — roaring white-foam horses crash down the gorge, sweeping ${sweptNames.join(', ')} downstream while sparing ${warder.name}!`,
            involvedIds: [warder.id, ...rivals.slice(0, 2).map((r) => r.id)],
          });
        }
      }

      // 5) High Pass Treachery (field — Stone-Giant Rockfalls & Alpine Blizzards)
      const highPassTributes = getLiving(state).filter((t) => t.location === 'field');
      if (highPassTributes.length > 0 && rng() < 0.34) {
        const climber = pick(highPassTributes, rng);
        const wellEquipped = climber.armorId !== 'none' && climber.armorId !== 'padded';
        if (climber.dex >= 3 || wellEquipped && rng() < 0.65) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `HIGH PASS TREACHERY: Distant stone-giants hurl thunderous boulders down the High Pass Cliffs, but ${climber.name} ducks into a carved Elven ledge and avoids the rockslide!`,
            involvedIds: [climber.id],
          });
        } else if (rng() < 0.28) {
          killTributeCb(climber, 'crushed by a High Pass stone-giant rockfall', null, logs);
        } else {
          climber.criticalInjuries.push({
            id: makeEntryId(),
            kind: isNight ? 'illness' : 'wound',
            illnessSubtype: isNight ? 'hypothermia' : undefined,
            bodyPart: isNight ? undefined : 'left arm',
            woundType: isNight ? undefined : 'shattered shoulder',
            isBlunt: !isNight,
            daysRemaining: 2,
            phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `HIGH PASS TREACHERY: ${isNight ? 'Bitter mountain gusts sweep the High Pass Cliffs, afflicting' : 'Jagged granite boulders crash across the High Pass, battering'} under-equipped ${climber.name}!`,
            involvedIds: [climber.id],
          });
        }
      }
    }

    // 13l. LOTHLÓRIEN: Mirror of Galadriel, Galadhrim Trial of the Heart,
    //      Mallorn Treetop Flets & Nenya's Timelessness, Dol Guldur Border Incursions
    if (biomeId === 'lotr_lothlorien') {
      // 1) Gazing into the Mirror of Galadriel (lake)
      const mirrorVisitors = getLiving(state).filter(
        (t) => t.location === 'lake' && (t.biomeState?.lotrMirrorGazedDay ?? -1) !== dayNumber
      );
      if (mirrorVisitors.length > 0 && rng() < 0.58) {
        const gazer = pick(mirrorVisitors, rng);
        const gbs = ensureTributeBiome(gazer);
        gbs.lotrMirrorGazedDay = dayNumber;
        const tainted = gazer.morality === 'evil' || (gbs.ringCorruption ?? 0) >= 45;
        if (tainted) {
          addInsanity(gazer, 30);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `MIRROR OF GALADRIEL: Peering into the silver basin, ${gazer.name} sees the Lidless Eye wreathed in emerald fire — staggering back shaken by terrifying visions of ruin!`,
            involvedIds: [gazer.id],
          });
        } else {
          gbs.lotrMirrorForesightTurns = 3;
          addSanity(gazer, 25);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `MIRROR OF GALADRIEL: Gazing into Galadriel’s silver basin, ${gazer.name} glimpses shifting paths of things that may yet be — gaining Mirror Foresight (+2.0 combat precision & ambush evasion)!`,
            involvedIds: [gazer.id],
          });
        }
      }

      // 2) Galadhrim Border Blindfold & Trial of the Heart (forest — Golden Mallorn Canopy)
      const untested = getLiving(state).filter(
        (t) => t.location === 'forest' && !t.biomeState?.lotrGaladhrimTested
      );
      if (untested.length > 0 && rng() < 0.56) {
        const entrant = pick(untested, rng);
        const ebs = ensureTributeBiome(entrant);
        ebs.lotrGaladhrimTested = true;
        const corrupted = entrant.morality === 'evil' || (ebs.ringCorruption ?? 0) >= 35;
        if (!corrupted && (entrant.morality === 'good' || entrant.cha >= 2)) {
          ebs.lotrGaladhrimFavor = true;
          ebs.lembasCount = Math.min(4, (ebs.lembasCount ?? 0) + 1);
          let gearNote = 'and Lembas Waybread';
          if (entrant.weaponId === 'fists' || entrant.weaponId === 'lotr_mirkwood_knives' || entrant.dex >= entrant.str) {
            entrant.weaponId = 'lotr_elven_longbow';
            gearNote = 'a Galadhrim Longbow, and Lembas Waybread';
          }
          if (entrant.armorId === 'none' || entrant.armorId === 'padded' || entrant.armorId === 'leather') {
            entrant.armorId = 'lotr_elven_cloak';
          }
          logs.push({
            id: makeEntryId(),
            category: 'sponsor',
            text: `GALADHRIM TRIAL OF THE HEART: Silent treetop wardens blindfold and test ${entrant.name} in the Golden Mallorn Canopy — finding a steadfast heart, they grant Galadhrim Favor, ${gearNote}!`,
            involvedIds: [entrant.id],
          });
        } else if (corrupted) {
          const deeplyCorrupted = (ebs.ringCorruption ?? 0) >= 35;
          if (entrant.dex >= 2 || rng() < 0.62) {
            entrant.location = 'field';
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `GALADHRIM BORDER VOLLEY! Unseen silver warning arrows hiss inches past ${entrant.name}’s boots in the Mallorn Canopy — driving the intruder down onto Cerin Amroth!`,
              involvedIds: [entrant.id],
            });
          } else if (deeplyCorrupted ? rng() < 0.22 : rng() < 0.10) {
            killTributeCb(entrant, 'felled by unseen Galadhrim border archers in the Mallorn Canopy', null, logs);
          } else {
            entrant.location = 'field';
            entrant.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'right arm',
              woundType: 'arrow graze',
              daysRemaining: 1,
              phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
            });
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `GALADHRIM BORDER VOLLEY! Sensing dark intent, unseen Galadhrim archers wing ${entrant.name} and force ${entrant.name} down from the Mallorn Canopy!`,
              involvedIds: [entrant.id],
            });
          }
        }
      }

      // 3) Nenya's Timeless Preservation (Caras Galadhon & Cerin Amroth) + Mallorn Flet high ground
      let nenyaBlessedCount = 0;
      for (const t of getLiving(state)) {
        if (t.location === 'cornucopia' || t.location === 'field') {
          if (t.hunger > 0 && rng() < 0.55) t.hunger = Math.max(0, t.hunger - 1);
          if (t.thirst > 0 && rng() < 0.55) t.thirst = Math.max(0, t.thirst - 1);
          if (t.criticalInjuries.length > 0 && rng() < 0.22) {
            t.criticalInjuries[0].daysRemaining = Math.max(0, (t.criticalInjuries[0].daysRemaining ?? 1) - 1);
          }
          nenyaBlessedCount += 1;
        }
      }
      if (nenyaBlessedCount > 0 && dayNumber % 2 === 1 && !isNight && rng() < 0.45) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `TIMELESSNESS OF NENYA: Silver starlight drifts across Caras Galadhon and Cerin Amroth — slowing hunger, thirst, and weary decay for all who linger beneath the Ring of Adamant.`,
        });
      }

      // 4) Dol Guldur Border Incursions (escalates across days)
      sys.dolGuldurPressure = Math.min(100, (sys.dolGuldurPressure ?? 14) + 8 + dayNumber * 2 + (isNight ? 6 : 0));
      if (sys.dolGuldurPressure >= 92) {
        const raidLoc = pick(OUTER_LOCATIONS, rng);
        sys.dolGuldurRaidLocation = raidLoc;
        sys.dolGuldurPressure = 25;
        const present = getLiving(state).filter((t) => t.location === raidLoc);
        if (present.length > 0) {
          const target = pick(present, rng);
          const tbs = ensureTributeBiome(target);
          const hasWard =
            tbs.elvenGift === 'Phial of Galadriel' ||
            target.armorId === 'lotr_elven_cloak' ||
            (tbs.lotrMirrorForesightTurns ?? 0) > 0;
          if (hasWard) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `DOL GULDUR INCURSION REPELLED: Shadow-spiders and fell wraiths creep across the Anduin into ${locLabel(state, raidLoc)}, but ${target.name}’s ${tbs.elvenGift === 'Phial of Galadriel' ? 'starlight Phial of Galadriel' : target.armorId === 'lotr_elven_cloak' ? 'woven Elven Cloak' : 'Mirror Foresight'} turns the dark raiders aside!`,
              involvedIds: [target.id],
            });
          } else if (rng() < 0.24) {
            killTributeCb(target, 'slain by Dol Guldur shadow-raiders across the eastern border', null, logs);
          } else {
            target.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'poison',
              daysRemaining: 2,
              phaseLabel: isNight ? `Night ${dayNumber}` : `Day ${dayNumber}`,
            });
            addInsanity(target, 18);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `DOL GULDUR INCURSION! Shadow-spiders and Orc scouts from across the Anduin ambush ${target.name} in ${locLabel(state, raidLoc)}, leaving ${target.name} poisoned and reeling!`,
              involvedIds: [target.id],
            });
          }
        }
      } else {
        sys.dolGuldurRaidLocation = null;
      }
    }

    // Shared Giant Spider Cocoon resolution (Mirkwood & Mordor's Cirith Ungol)
    if (biomeId === 'lotr_mirkwood' || biomeId === 'lotr_mordor') {
      for (const t of getLiving(state)) {
        const tbs = ensureTributeBiome(t);
        if ((tbs.lotrSpiderCocoonedTurns ?? 0) > 0) {
          const hasElvenBlade =
            t.weaponId === 'lotr_sting_blade' ||
            t.weaponId === 'lotr_glamdring_sword' ||
            t.weaponId === 'lotr_anduril_sword' ||
            t.weaponId === 'lotr_mirkwood_knives';
          const ally = getLiving(state).find(
            (m) => m.id !== t.id && m.teamId && m.teamId === t.teamId && m.location === t.location && !(m.biomeState?.lotrSpiderCocoonedTurns ?? 0)
          );
          if (hasElvenBlade) {
            tbs.lotrSpiderCocoonedTurns = 0;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `SILK SLASHED FREE! Trapped in thick ${biomeId === 'lotr_mordor' ? 'Cirith Ungol' : 'Mirkwood'} webbing, ${t.name} draws ${t.weaponId === 'lotr_sting_blade' ? 'Sting' : 'an Elven blade'} and shears straight through the spider cocoon before the brood returns!`,
              involvedIds: [t.id],
            });
          } else if (ally) {
            tbs.lotrSpiderCocoonedTurns = 0;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `COCOON RESCUE! ${ally.name} hacks into the spider webbing and cuts ${t.name} loose from choking silk before the giant spiders close in!`,
              involvedIds: [ally.id, t.id],
            });
          } else {
            tbs.lotrSpiderCocoonedTurns = (tbs.lotrSpiderCocoonedTurns ?? 1) - 1;
            if (tbs.lotrSpiderCocoonedTurns <= 0) {
              if ((t.str >= 2 || t.dex >= 3) && rng() < 0.58) {
                logs.push({
                  id: makeEntryId(),
                  category: 'hazard',
                  text: `With a desperate burst of strength, ${t.name} rips through the spider-silk cocoon and drops free alive!`,
                  involvedIds: [t.id],
                });
              } else {
                killTributeCb(
                  t,
                  biomeId === 'lotr_mordor'
                    ? 'drained inside a Cirith Ungol spider cocoon'
                    : 'drained inside a giant Mirkwood spider cocoon',
                  null,
                  logs
                );
              }
            }
          }
        }
      }
    }

    // 13m. MIRKWOOD: Never Leave the Elf-Path (Feast-Lights), Enchanted Black Stream Slumber,
    //      Giant Spider Cocooning & Blade Rescue, Thranduil's Dungeons & Barrel-Rider Escape
    if (biomeId === 'lotr_mirkwood') {

      // 2) Resolve existing Enchanted Black Stream Slumber (ally wake, Miruvor cure, or vulnerable slumber)
      for (const t of getLiving(state)) {
        const tbs = ensureTributeBiome(t);
        if ((tbs.lotrEnchantedSleepTurns ?? 0) > 0) {
          const ally = getLiving(state).find(
            (m) => m.id !== t.id && m.teamId && m.teamId === t.teamId && m.location === t.location && !(m.biomeState?.lotrEnchantedSleepTurns ?? 0)
          );
          if ((tbs.miruvorCount ?? 0) > 0) {
            tbs.miruvorCount = (tbs.miruvorCount ?? 1) - 1;
            tbs.lotrEnchantedSleepTurns = 0;
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              text: `A sip of fiery Miruvor cordial shatters the Enchanted Black Stream’s spell, jolting ${t.name} wide awake!`,
              involvedIds: [t.id],
            });
          } else if (ally) {
            tbs.lotrEnchantedSleepTurns = 0;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `${ally.name} drags ${t.name} away from the bewitched bank of the Enchanted Stream and shakes ${t.name} awake before prowling spiders arrive!`,
              involvedIds: [ally.id, t.id],
            });
          } else {
            tbs.lotrEnchantedSleepTurns = (tbs.lotrEnchantedSleepTurns ?? 1) - 1;
            if (rng() < 0.12) {
              killTributeCb(t, 'carried off by giant spiders while trapped in Enchanted Stream slumber', null, logs);
            }
          }
        }
      }

      // 3) Resolve Thranduil's Cellar Captives -> Barrel-Rider Escape!
      for (const t of getLiving(state)) {
        const tbs = ensureTributeBiome(t);
        if (tbs.lotrThranduilCaptive) {
          if (t.dex >= 1 || t.int >= 1 || rng() < 0.60) {
            tbs.lotrThranduilCaptive = false;
            t.location = 'lake';
            t.hunger = 0;
            t.treatedFood = Math.min(15, (t.treatedFood ?? 0) + 3);
            sys.mirkwoodBarrelEscapes = (sys.mirkwoodBarrelEscapes ?? 0) + 1;
            addPopularity(t, 1.5);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `BARREL-RIDER ESCAPE! While Thranduil’s cellar guards doze over Dorwinion wine, ${t.name} seals into an empty oak barrel and rides the foaming Forest River sluice out of Thranduil’s Halls — shaking pursuers and snagging cellar provisions!`,
              involvedIds: [t.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `Still locked beneath Thranduil’s Halls, ${t.name} bides their time listening for the cellar barrel-hatch to open.`,
              involvedIds: [t.id],
            });
          }
        }
      }

      // 4) Never Leave the Elf-Path (Woodland Feast-Lights -> disorientation & diversion to Spider Web-Thickets)
      const pathWalkers = getLiving(state).filter(
        (t) => t.location === 'field' && !(t.biomeState?.lotrLostOffPathTurns ?? 0)
      );
      if (pathWalkers.length > 0 && rng() < 0.36) {
        const walker = pick(pathWalkers, rng);
        const wbs = ensureTributeBiome(walker);
        const hasGuidance =
          walker.int >= 3 ||
          Boolean(walker.hasBiomeCraftedItem) ||
          wbs.elvenGift === 'Phial of Galadriel';
        if (hasGuidance) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `WOODLAND FEAST-LIGHTS: Enchanting music and golden lanterns flicker off the Elf-Path, but ${walker.name} resists the illusion and keeps firmly to the mossy stones!`,
            involvedIds: [walker.id],
          });
        } else {
          wbs.lotrLostOffPathTurns = 2;
          walker.location = 'forest';
          addInsanity(walker, 20);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `STRAYED OFF THE ELF-PATH! Lured toward vanishing Woodland Elf feast-lights, ${walker.name} stumbles into pitch-black darkness — disoriented and diverted straight into the Spider Web-Thickets!`,
            involvedIds: [walker.id],
          });
        }
      }

      // 5) Enchanted Black Stream Slumber trigger (lake)
      const streamCrossers = getLiving(state).filter(
        (t) => t.location === 'lake' && !(t.biomeState?.lotrEnchantedSleepTurns ?? 0)
      );
      if (streamCrossers.length > 0 && rng() < 0.32) {
        const crosser = pick(streamCrossers, rng);
        if (crosser.dex >= 3 && rng() < 0.55) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `${crosser.name} vaults cleanly across the Enchanted Black Stream without letting a single bewitched drop touch their skin!`,
            involvedIds: [crosser.id],
          });
        } else {
          ensureTributeBiome(crosser).lotrEnchantedSleepTurns = 2;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `ENCHANTED BLACK STREAM SLUMBER! Splashed by bewitched dark water while crossing the stream, ${crosser.name} collapses into a deep magical sleep on the mossy bank!`,
            involvedIds: [crosser.id],
          });
        }
      }

      // 6) Giant Spider Cocooning trigger (forest — Spider Web-Thickets)
      const webTargets = getLiving(state).filter(
        (t) => t.location === 'forest' && !(t.biomeState?.lotrSpiderCocoonedTurns ?? 0)
      );
      if (webTargets.length > 0 && rng() < 0.26) {
        const victim = pick(webTargets, rng);
        const vbs = ensureTributeBiome(victim);
        if (victim.weaponId === 'lotr_sting_blade' || victim.hasBiomeCraftedItem) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `Giant Mirkwood spiders descend from the black canopy toward ${victim.name}, but ${victim.weaponId === 'lotr_sting_blade' ? 'Sting’s blue Elven gleam' : 'a blazing Wood-Elf Torch-Lantern'} drives the brood skittering back!`,
            involvedIds: [victim.id],
          });
        } else {
          vbs.lotrSpiderCocoonedTurns = 3;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `SPIDER COCOON! Rappelling down on thick silk lines in the Spider Web-Thickets, giant Mirkwood spiders bind ${victim.name} in sticky webs — leaving ${victim.name} helpless unless cut free before the broodmother returns!`,
            involvedIds: [victim.id],
          });
        }
      }

      // 7) Thranduil's Halls & Woodland Feast-Lights Patrol Capture (cornucopia & field)
      const hallsIntruders = getLiving(state).filter(
        (t) =>
          (t.location === 'cornucopia' || t.location === 'field') &&
          !t.biomeState?.lotrThranduilCaptive &&
          !t.biomeState?.elvenGift &&
          t.armorId !== 'lotr_elven_cloak'
      );
      if (hallsIntruders.length > 0 && rng() < 0.48) {
        const captive = pick(hallsIntruders, rng);
        const capturedInField = captive.location === 'field';
        ensureTributeBiome(captive).lotrThranduilCaptive = true;
        captive.location = 'cornucopia';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `CAPTURED BY THRANDUIL’S GUARD! Wood-Elf spearmen surround ${captive.name} ${capturedInField ? 'near the Woodland Feast-Lights' : 'at the carved gates of Thranduil’s Halls'} and march ${captive.name} down into the wine-cellar dungeons!`,
          involvedIds: [captive.id],
        });
      }
    }
  }

  // --- 14 & 15. HAUNTED CASTLE & ELDITCH HARBOR OF INNSMOUTH (Full Overhaul) ---
  if (isGothicEldritchBiome(biomeId)) {
    processGothicEldritchPhaseTick(
      state,
      isNight,
      dayNumber,
      logs,
      rng,
      makeEntryId,
      killTributeCb,
      injureSimpleCb
    );
  }

  // --- 15b. INFERNAL BRIMSTONE HELLSCAPE (Faustian Pacts, Sin Marks, Soul-Forges & 4 Bosses) ---
  if (isInfernalHellscapeBiome(biomeId)) {
    processInfernalHellscapePhaseTick(
      state,
      isNight,
      dayNumber,
      logs,
      rng,
      makeEntryId,
      killTributeCb,
      injureSimpleCb
    );
  }

  // --- 16. WIZARD SCHOOL: Spell Mastery Escalation & Unforgivable Curses ---
  if (biomeId === 'wizard_school') {
    const caster = pick(living, rng);
    const bs = ensureTributeBiome(caster);
    if (rng() < 0.5 && (bs.spellTier ?? 1) < 5) {
      bs.spellTier = (bs.spellTier ?? 1) + 1;
      caster.powerLevel = Math.min(12, (caster.powerLevel ?? 2) + 2);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `${caster.name} (${bs.wizardHouse ?? 'Student'}) masters a higher-tier incantation in the Restricted Section (Spell Mastery Lv.${bs.spellTier})!`,
        involvedIds: [caster.id],
      });
    } else if (
      state.config.wizardUnforgivableCursesEnabled !== false &&
      caster.morality === 'evil' &&
      living.length > 1 &&
      rng() < 0.35
    ) {
      const target = pick(living.filter((t) => t.id !== caster.id), rng);
      bs.usedUnforgivable = true;
      addPopularity(caster, -2);
      if (target.int >= 3 && rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `${caster.name} hurls a blazing green Unforgivable Curse at ${target.name} — ${target.name} deflects it with a desperate Protego shield!`,
          involvedIds: [caster.id, target.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `${caster.name} casts an Unforgivable Killing Curse in a blinding emerald flash, striking ${target.name} dead on the flagstones!`,
          involvedIds: [caster.id, target.id],
        });
        killTributeCb(target, `an Unforgivable Curse cast by ${caster.name}`, caster.id, logs);
      }
    }
  }

  // --- 17. HADES' UNDERWORLD: River Styx Invulnerability ---
  if (biomeId === 'hades_underworld') {
    const unblessed = living.filter((t) => !t.biomeState?.styxInvulnerable && t.location === 'lake');
    const pool = unblessed.length > 0 ? unblessed : living.filter((t) => !t.biomeState?.styxInvulnerable);
    if (pool.length > 0 && rng() < 0.45) {
      const t = pick(pool, rng);
      const heel = pick(['ranged', 'fire', 'betrayal', 'blade'] as const, rng);
      const bs = ensureTributeBiome(t);
      bs.styxInvulnerable = true;
      bs.achillesHeel = heel;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${t.name} plunges into the black River Styx and emerges with mythic invulnerability — vulnerable only to a single hidden Achilles’ heel (${heel})!`,
        involvedIds: [t.id],
      });
    }
  }

  // --- 18. CELESTIAL HEAVENS: Angelic Blessings & Seraphim Pursuit of Fallen ---
  if (biomeId === 'celestial_heavens') {
    const goodTributes = living.filter((t) => t.morality === 'good' && !t.biomeState?.angelStatus);
    if (goodTributes.length > 0 && rng() < 0.5) {
      const t = pick(goodTributes, rng);
      ensureTributeBiome(t).angelStatus = 'blessed';
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `A choir of light crowns ${t.name} with an Angelic Blessing — granting winged escapes and radiant combat protection!`,
        involvedIds: [t.id],
      });
    }
    const fallen = living.filter((t) => t.biomeState?.angelStatus === 'fallen');
    if (fallen.length > 0 && rng() < 0.4) {
      const target = pick(fallen, rng);
      if (target.str + target.dex >= 6) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `Six-winged Seraphim descend upon Fallen Angel ${target.name} with flaming swords, but ${target.name} breaks through their formation!`,
          involvedIds: [target.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `Avenging Seraphim corner Fallen Angel ${target.name} and smite ${target.name} from the Celestial Spires!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'avenging Seraphim', null, logs);
      }
    }
  }

  // --- 19. WONDERLAND: Full Wonderland Engine (Jabberwock, Vorpal Relic, Timed Size-Shift, Cheshire Cat, Mad Hatter & Queen's Bounty) ---
  if (isWonderlandBiome(biomeId)) {
    runWonderlandPhase(state, living, isNight, dayNumber, logs, {
      kill: killTributeCb,
      injureSimple: injureSimpleCb,
      addPopularity,
      refreshTags: refreshTributeBiomeTags,
      makeEntryId,
      rng,
    });
  }

  // --- 20. FANTASY BIOMES OVERHAUL (Mirror Citadel, Elven Fae Wood, Mycelium Forest, Grimm Woods) ---
  if (isFantasyOverhaulBiome(biomeId)) {
    processFantasyBiomesPhaseTick(
      state,
      isNight,
      dayNumber,
      rng,
      logs,
      makeEntryId,
      killTributeCb,
      injureSimpleCb
    );
  }

  // --- 21. GIANT'S HOUSE: Full Household Ecosystem, Gear, Appliances & Nocturnal Pests ---
  if (biomeId === 'giant_house') {
    processGiantHousePhaseTick(state, isNight, rng, logs, makeEntryId, killTributeCb);
  }

  // --- 22. GIANT INSECT HIVE: Full Colony Alert, Pheromone, Silk-Cocoon, Royal Jelly & 4 Bosses ---
  if (isGiantInsectHiveBiome(biomeId)) {
    processGiantInsectHivePhaseTick(
      state,
      isNight,
      rng,
      logs,
      makeEntryId,
      killTributeCb,
      injureSimpleCb
    );
  }

  // (Mirror Citadel is now handled by processFantasyBiomesPhaseTick above)

  // --- 24. WILD WEST & ROARING TWENTIES: High Noon Quick-Draw Duels ---
  if ((biomeId === 'wild_west' || biomeId === 'roaring_twenties') && living.length >= 2 && rng() < 0.45) {
    const a = pick(living, rng);
    const rival = living.find((t) => t.id !== a.id && t.location === a.location) ?? pick(living.filter((t) => t.id !== a.id), rng);
    const drawA = a.dex * 2 + (a.courage === 'brave' ? 2 : a.courage === 'cowardly' ? -1 : 0) + rng() * 3;
    const drawB = rival.dex * 2 + (rival.courage === 'brave' ? 2 : rival.courage === 'cowardly' ? -1 : 0) + rng() * 3;
    const winner = drawA >= drawB ? a : rival;
    const loser = winner.id === a.id ? rival : a;
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text:
        biomeId === 'wild_west'
          ? `HIGH NOON QUICK-DRAW: Dust settles as ${a.name} and ${rival.name} face off down Main Street — ${winner.name} clears leather a heartbeat faster and guns down ${loser.name}!`
          : `SPEAKEASY STANDOFF: ${a.name} and ${rival.name} draw across the velvet tables — ${winner.name} fires first and drops ${loser.name}!`,
      involvedIds: [winner.id, loser.id],
    });
    killTributeCb(loser, `a High Noon quick-draw duel with ${winner.name}`, winner.id, logs);
  }

  // --- 25. PIRATE COVE: Buried Treasure Maps & Cursed Aztec Gold ---
  if (biomeId === 'pirate_cove') {
    const t = pick(living, rng);
    const bs = ensureTributeBiome(t);
    if (!bs.cursedAztecGold && rng() < 0.55) {
      bs.treasureMapPieces = (bs.treasureMapPieces ?? 0) + 1;
      if (bs.treasureMapPieces >= 3) {
        bs.cursedAztecGold = true;
        t.donationFund = (t.donationFund ?? 0) + 15;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} pieces together all 3 Treasure Map scraps and unearths a chest of Cursed Aztec Gold — granting skeletal immunity to blades under moonlight!`,
          involvedIds: [t.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} uncovers a weathered Treasure Map scrap (${bs.treasureMapPieces}/3) in ${locLabel(state, t.location)}.`,
          involvedIds: [t.id],
        });
      }
    }
  }

  // --- 26. WARZONE: Cross-Sector Mortar Killstreaks & Shellshock ---
  if (biomeId === 'warzone') {
    for (const t of living) {
      if (t.biomeState?.shellshocked && rng() < 0.5) t.biomeState.shellshocked = false;
    }
    const streakHolder = living.find((t) => (t.biomeState?.killstreakTier ?? 0) >= 1);
    if (streakHolder && living.length > 2 && rng() < 0.45) {
      const target = pick(living.filter((t) => t.id !== streakHolder.id), rng);
      ensureTributeBiome(target).shellshocked = true;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `TACTICAL MORTAR STRIKE: ${streakHolder.name} calls in artillery coordinates on ${locLabel(state, target.location)}, leaving ${target.name} rattled with Shellshock!`,
        involvedIds: [streakHolder.id, target.id],
      });
    }
  }

  // --- 27. JURASSIC CALDERA: Tracked Apex T-Rex, Amber-Mud/Flare Counters, Nest Raiding, Herbivore Stampedes & Tar Tremors ---
  if (biomeId === 'jurassic_caldera') {
    // Tick down short-term status timers
    for (const t of living) {
      const tbs = t.biomeState;
      if (!tbs) continue;
      if ((tbs.dinoTarSlowedTurns ?? 0) > 0) tbs.dinoTarSlowedTurns = Math.max(0, (tbs.dinoTarSlowedTurns ?? 0) - 1);
      if ((tbs.dinoParentAggroTurns ?? 0) > 0) tbs.dinoParentAggroTurns = Math.max(0, (tbs.dinoParentAggroTurns ?? 0) - 1);
    }
    sys.dinoCalderaTremorActive = false;
    sys.dinoStampedeLoc = null;

    // (0) Stolen Dinosaur Egg Inventory Usage: eat when hungry, or keep ready to hurl as predator bait!
    const eggHolders = living.filter(
      (t) => (t.biomeState?.dinoEggsCount ?? 0) > 0 && (t.hunger >= 1 || (t.treatedFood + t.untreatedFood) < 1.5)
    );
    if (eggHolders.length > 0 && rng() < 0.55) {
      const eater = pick(eggHolders, rng);
      const ebs = ensureTributeBiome(eater);
      ebs.dinoEggsCount = Math.max(0, (ebs.dinoEggsCount ?? 1) - 1);
      eater.hunger = 0;
      eater.treatedFood = Math.min(15, Math.round((eater.treatedFood + 1.5) * 10) / 10);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: eater.location,
        text: `STOLEN DINO EGG FEAST: Cracking open a prized dinosaur egg stashed in ${getPronouns(eater).poss} pack in ${locLabel(state, eater.location)}, ${eater.name} cooks a massive high-protein meal (hunger restored & +1.5 rations)!`,
        involvedIds: [eater.id],
      });
    }

    // (1) Tracked Apex T-Rex Patrol (with Blood-Scent Attraction!) & Tactical Counters (Egg/Flare Baiting, Amber-Mud Scent Mask, Ally Distraction)
    const prevRexLoc = sys.trexLocation ?? pick(OUTER_LOCATIONS, rng);
    const bleedingOuter = living.filter(
      (t) =>
        t.alive &&
        t.location !== 'cornucopia' &&
        !t.hasBiomeCraftedItem &&
        t.criticalInjuries.some((inj) => inj.kind === 'wound' && !inj.isBandaged)
    );
    let rexTrackedBlood = false;
    if (bleedingOuter.length > 0 && rng() < 0.65) {
      const bloodTrail = pick(bleedingOuter, rng);
      sys.trexLocation = bloodTrail.location;
      rexTrackedBlood = true;
    } else {
      const otherOuter = OUTER_LOCATIONS.filter((l) => l !== prevRexLoc);
      sys.trexLocation = pick(otherOuter.length > 0 ? otherOuter : OUTER_LOCATIONS, rng);
    }
    const inRexSector = living.filter((t) => t.alive && t.location === sys.trexLocation);

    if (inRexSector.length > 0 && rng() < 0.48) {
      const target =
        rexTrackedBlood
          ? inRexSector.find((t) => t.criticalInjuries.some((i) => i.kind === 'wound' && !i.isBandaged)) ?? pick(inRexSector, rng)
          : pick(inRexSector, rng);
      const tp = getPronouns(target);
      const tbs = ensureTributeBiome(target);
      const hasScentMask = Boolean(target.hasBiomeCraftedItem || target.biomeCraftedPerk);
      const hasBaitEgg = (tbs.dinoEggsCount ?? 0) > 0;
      const sameSectorAlly = inRexSector.find(
        (m) => m.id !== target.id && Boolean(target.teamId && m.teamId === target.teamId)
      );
      const rivalInOtherSector = living.find(
        (r) =>
          r.alive &&
          r.id !== target.id &&
          r.location !== sys.trexLocation &&
          r.location !== 'cornucopia' &&
          (!target.teamId || r.teamId !== target.teamId)
      );

      // Counter A: Predator Baiting with Stolen Dino Egg OR Pitch-Flare toward a rival's sector!
      if ((hasBaitEgg || tbs.dinoHasFlareTorch || (target.int >= 3 && rng() < 0.45)) && rivalInOtherSector) {
        const usedEgg = hasBaitEgg;
        if (usedEgg) {
          tbs.dinoEggsCount = Math.max(0, (tbs.dinoEggsCount ?? 1) - 1);
          tbs.raptorMarked = false;
          tbs.dinoParentAggroTurns = 0;
        } else {
          tbs.dinoHasFlareTorch = false;
        }
        const luredLoc = rivalInOtherSector.location;
        sys.trexLocation = luredLoc;
        addPopularity(target, 1.0);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: target.location,
          text: usedEgg
            ? `DINO EGG PREDATOR BAIT! As the Tyrannosaurus Rex storms into ${locLabel(state, target.location)}, ${target.name} cracks and hurls a stolen dinosaur egg toward ${locLabel(state, luredLoc)}, redirecting the apex predator’s fury straight onto ${rivalInOtherSector.name}’s sector!`
            : `APEX PREDATOR BAIT! As seismic footsteps shake ${locLabel(state, target.location)}, ${target.name} hurls a blazing pitch-flare toward ${locLabel(state, luredLoc)}, luring the towering Tyrannosaurus Rex straight onto ${rivalInOtherSector.name}’s hunting ground!`,
          involvedIds: [target.id, rivalInOtherSector.id],
        });
        // Lured T-Rex crashes into the rival's sector (wound-first!)
        if (rivalInOtherSector.dex >= 3 && rng() < 0.55) {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: luredLoc,
            text: `BAITED T-REX CHARGE: Caught off guard as the furious Tyrannosaurus bursts into ${locLabel(state, luredLoc)}, ${rivalInOtherSector.name} dives beneath a mossy fallen cycad just clear of its snapping jaws!`,
            involvedIds: [rivalInOtherSector.id],
          });
        } else {
          injureSimpleCb(rivalInOtherSector, 'blunt trauma');
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: luredLoc,
            text: `BAITED T-REX AMBUSH! Following the ${usedEgg ? 'cracked dinosaur egg scent' : 'burning flare'} into ${locLabel(state, luredLoc)}, the Tyrannosaurus Rex whips its massive tail into ${rivalInOtherSector.name}, knocking ${getPronouns(rivalInOtherSector).obj} bruised and battered into the ferns!`,
            involvedIds: [rivalInOtherSector.id],
          });
        }
      } else if (hasScentMask) {
        addPopularity(target, 0.5);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: sys.trexLocation,
          text: `APEX T-REX TERRITORY: Ripples shudder through every puddle in ${locLabel(state, sys.trexLocation)} as the roaming Tyrannosaurus Rex stalks past — ${target.name} freezes beneath ${tp.poss} Amber-Mud Scent Mask and goes completely undetected!`,
          involvedIds: [target.id],
        });
      } else if (sameSectorAlly && rng() < 0.65) {
        const safeEscapes = ALL_LOCATIONS.filter((l) => l !== sys.trexLocation);
        const escapeDest = pick(safeEscapes, rng);
        target.location = escapeDest;
        sameSectorAlly.location = escapeDest;
        if (target.teamId && state.teams[target.teamId]) {
          state.teams[target.teamId].location = escapeDest;
        }
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: sys.trexLocation,
          text: `T-REX DISTRACTION! When the towering Tyrannosaurus Rex lunges through ${locLabel(state, sys.trexLocation)}, ${sameSectorAlly.name} hurls a clattering stone to pull its gaze while ${target.name} and ${sameSectorAlly.name} break clear toward ${locLabel(state, escapeDest)}!`,
          involvedIds: [target.id, sameSectorAlly.id],
        });
      } else if (target.dex >= 3 && rng() < 0.68) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: sys.trexLocation,
          text: `The ground trembles as the roaming Tyrannosaurus Rex storms through ${locLabel(state, sys.trexLocation)} — ${target.name} stays dead-still in the fern shadow until the apex predator thunders onward!`,
          involvedIds: [target.id],
        });
      } else if (target.criticalInjuries.length >= 1 && target.dex <= 2 && rng() < 0.42) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: sys.trexLocation,
          text: `APEX T-REX KILL! ${rexTrackedBlood ? 'Drawn by the scent of fresh blood into' : 'Storming through'} ${locLabel(state, sys.trexLocation)}, the roaming Tyrannosaurus Rex runs down wounded ${target.name} and devours ${tp.obj}!`,
          involvedIds: [target.id],
          diedIds: [target.id],
        });
        killTributeCb(target, 'the roaming Tyrannosaurus Rex', null, logs);
      } else {
        const escapeLoc = pick(ALL_LOCATIONS.filter((l) => l !== sys.trexLocation), rng);
        target.location = escapeLoc;
        if (target.teamId && state.teams[target.teamId]) {
          state.teams[target.teamId].location = escapeLoc;
        }
        injureSimpleCb(target, 'claw gash');
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: sys.trexLocation,
          text: `T-REX MAULING! ${rexTrackedBlood ? 'Following the metallic scent of blood into' : 'Exploding from the canopy in'} ${locLabel(state, sys.trexLocation)}, the Tyrannosaurus Rex rakes a brutal gash across ${target.name} before ${tp.subj} scrambles into ${locLabel(state, escapeLoc)}!`,
          involvedIds: [target.id],
        });
      }
    }

    // (2) Dinosaur Nest Raiding — Capped at 3 total clutches per game! Stolen eggs become real inventory/bait items!
    const clutchesLeft = sys.dinoNestClutchesRemaining ?? 3;
    const nestLoc: LocationId | null = clutchesLeft > 0 ? (sys.dinoNestLoc ?? 'forest') : null;
    const nearNest = nestLoc ? living.filter((t) => t.alive && t.location === nestLoc) : [];
    if (nestLoc && nearNest.length > 0 && rng() < 0.36) {
      const raider = pick(nearNest, rng);
      const rbs = ensureTributeBiome(raider);
      const rp = getPronouns(raider);
      rbs.dinoEggsCount = (rbs.dinoEggsCount ?? 0) + 1;
      rbs.raptorMarked = true;
      rbs.dinoParentAggroTurns = 2;
      if (!rbs.dinoHasFlareTorch && rng() < 0.55) rbs.dinoHasFlareTorch = true;
      addPopularity(raider, 1.0);
      sys.dinoNestClutchesRemaining = Math.max(0, clutchesLeft - 1);
      sys.dinoRaptorPackLoc = nestLoc;
      sys.dinoNestLoc = sys.dinoNestClutchesRemaining > 0 ? (nestLoc === 'forest' ? 'field' : 'forest') : null;
      const curArmTier = ARMORS[raider.armorId]?.tier ?? 0;
      let bonusLoot = '';
      if (curArmTier < 4 && ARMORS.dino_osteoderm_plate && rng() < 0.25) {
        raider.armorId = 'dino_osteoderm_plate';
        bonusLoot = ' and scavenges shed Ankylosaur Osteoderm Plate beside the nest';
      }
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: nestLoc,
        text: `DINOSAUR NEST RAID (${sys.dinoNestClutchesRemaining} ${sys.dinoNestClutchesRemaining === 1 ? 'CLUTCH' : 'CLUTCHES'} LEFT)! ${raider.name} slips into a steaming clutch in ${locLabel(state, nestLoc)}, stashing a prized Dinosaur Egg in ${rp.poss} pack (eat later or hurl as predator bait${bonusLoot})—but enraged parent Velociraptors catch ${rp.poss} scent!`,
        involvedIds: [raider.id],
      });
    }

    // (3) Enraged Velociraptor Pack Pursuit on Marked Tributes
    const markedPrey = getLiving(state).filter(
      (t) => t.biomeState?.raptorMarked || (t.biomeState?.dinoParentAggroTurns ?? 0) > 0
    );
    if (markedPrey.length > 0 && rng() < 0.52) {
      const prey = pick(markedPrey, rng);
      const pbs = ensureTributeBiome(prey);
      const pp = getPronouns(prey);
      sys.dinoRaptorPackLoc = prey.location;
      const hasScentMask = Boolean(prey.hasBiomeCraftedItem || prey.biomeCraftedPerk);
      const alliesHere = getLiving(state).filter(
        (m) => m.id !== prey.id && m.location === prey.location && Boolean(prey.teamId && m.teamId === prey.teamId)
      );
      if (hasScentMask || prey.str + prey.dex >= 6 || alliesHere.length > 0) {
        pbs.raptorMarked = false;
        pbs.dinoParentAggroTurns = 0;
        let talonNote = '';
        if ((WEAPONS[prey.weaponId]?.tier ?? 0) < 4 && WEAPONS.raptor_talons && rng() < 0.35) {
          prey.weaponId = 'raptor_talons';
          talonNote = ` and claims Curved Velociraptor Talon Blades from a fallen pack-leader`;
        }
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: prey.location,
          text: hasScentMask
            ? `RAPTOR PACK SHAKEN: Hunting Velociraptors burst through ${locLabel(state, prey.location)} on ${prey.name}’s trail, but ${pp.poss} Amber-Mud Scent Mask throws the pack completely off the scent!`
            : `RAPTOR PACK REPELLED! Barking Velociraptors spring a flanking ambush in ${locLabel(state, prey.location)}, but ${prey.name}${alliesHere.length > 0 ? ` and ${alliesHere[0].name}` : ''} beat the pack back${talonNote}!`,
          involvedIds: alliesHere.length > 0 ? [prey.id, alliesHere[0].id] : [prey.id],
        });
      } else if (prey.criticalInjuries.length >= 1 && prey.str + prey.dex < 4 && rng() < 0.38) {
        pbs.raptorMarked = false;
        pbs.dinoParentAggroTurns = 0;
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: prey.location,
          text: `CLEVER GIRLS! Tracking ${prey.name}’s stolen-egg scent into ${locLabel(state, prey.location)}, the enraged Velociraptor pack boxes the wounded tribute in and tears ${pp.obj} apart!`,
          involvedIds: [prey.id],
          diedIds: [prey.id],
        });
        killTributeCb(prey, 'an enraged Velociraptor pack ambush', null, logs);
      } else {
        pbs.raptorMarked = false;
        pbs.dinoParentAggroTurns = 0;
        injureSimpleCb(prey, 'claw gash');
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: prey.location,
          text: `VELOCIRAPTOR FLANKING AMBUSH! Barking raptors leap from the ferns of ${locLabel(state, prey.location)}, raking deep claw gashes across ${prey.name} before ${pp.subj} scrambles up a basalt outcrop to shake them off!`,
          involvedIds: [prey.id],
        });
      }
    }

    // (4) Herbivore Stampede & Volcanic Caldera Tar-Pit Snare
    if (rng() < 0.28) {
      const stampedeLoc: LocationId = rng() < 0.55 ? 'field' : 'lake';
      sys.dinoStampedeLoc = stampedeLoc;
      const inPath = getLiving(state).filter((t) => t.location === stampedeLoc);
      if (inPath.length > 0) {
        const victim = pick(inPath, rng);
        const vp = getPronouns(victim);
        if (victim.dex >= 3 || rng() < 0.55) {
          if (!ensureTributeBiome(victim).dinoHasFlareTorch && rng() < 0.5) {
            ensureTributeBiome(victim).dinoHasFlareTorch = true;
          }
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: stampedeLoc,
            text: `TRICERATOPS & ANKYLOSAUR STAMPEDE! Spooked herbivores thunder across ${locLabel(state, stampedeLoc)} — ${victim.name} dives cleanly into a basalt ravine as armored flanks roar overhead!`,
            involvedIds: [victim.id],
          });
        } else {
          injureSimpleCb(victim, 'blunt trauma');
          const safeDest = pick(ALL_LOCATIONS.filter((l) => l !== stampedeLoc), rng);
          victim.location = safeDest;
          if (victim.teamId && state.teams[victim.teamId]) {
            state.teams[victim.teamId].location = safeDest;
          }
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: stampedeLoc,
            text: `HERBIVORE STAMPEDE! A panicked wall of Triceratops crashes through ${locLabel(state, stampedeLoc)}, clipping ${victim.name} with a glancing shoulder impact and driving ${vp.obj} into ${locLabel(state, safeDest)}!`,
            involvedIds: [victim.id],
          });
        }
      }
    } else if (rng() < 0.26) {
      sys.dinoCalderaTremorActive = true;
      const onFlats = getLiving(state).filter((t) => t.location === 'field');
      if (onFlats.length > 0) {
        const stuck = pick(onFlats, rng);
        const sbs = ensureTributeBiome(stuck);
        const sp = getPronouns(stuck);
        if (stuck.dex >= 3 || stuck.int >= 3) {
          sbs.dinoHasFlareTorch = true;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'field',
            text: `CALDERA TREMOR & TAR FISSURE: Sulfur geysers erupt across ${locLabel(state, 'field')}, but ${stuck.name} reads the crust cracks early, skirts the boiling tar-pit, and ignites a resinous pitch-torch!`,
            involvedIds: [stuck.id],
          });
        } else {
          sbs.dinoTarSlowedTurns = 1;
          injureSimpleCb(stuck, 'burn');
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'field',
            text: `TAR-PIT SNARE & GEYSER SCALD! A volcanic tremor cracks ${locLabel(state, 'field')} beneath ${stuck.name} — scalding steam burns ${sp.poss} flank as ${sp.subj} wrenches free of sticky black tar (slowed for next phase)!`,
            involvedIds: [stuck.id],
          });
        }
      }
    }
  }

  // --- 27B. PLEISTOCENE ICE-AGE STEPPE: Migrating Mammoth Herd, Mammoth-Tusk Hearth Fire, Painted Caves vs Smilodon Dens & La Brea Tar-Seep ---
  if (biomeId === 'ice_age') {
    for (const t of living) {
      const tbs = t.biomeState;
      if (!tbs) continue;
      tbs.iceCaveSheltered = false;
      if ((tbs.iceTarStuckTurns ?? 0) > 0) tbs.iceTarStuckTurns = Math.max(0, (tbs.iceTarStuckTurns ?? 0) - 1);
    }

    // (1) Migrating Woolly Mammoth Herd tracked on Live Arena Map (Smarter Solo Hunter AI!)
    const prevHerd = sys.iceMammothHerdLoc ?? pick(OUTER_LOCATIONS, rng);
    const nextHerdChoices = OUTER_LOCATIONS.filter((l) => l !== prevHerd);
    sys.iceMammothHerdLoc = pick(nextHerdChoices.length > 0 ? nextHerdChoices : OUTER_LOCATIONS, rng);
    const nearHerd = living.filter((t) => t.alive && t.location === sys.iceMammothHerdLoc);

    if (nearHerd.length > 0 && rng() < 0.44) {
      // Prefer teams, strong hunters, or spear-bearers; solo low-STR tributes prudently avoid charging bulls unless starving!
      const qualifiedHunters = nearHerd.filter((t) => {
        const hasAlly = nearHerd.some((m) => m.id !== t.id && Boolean(t.teamId && m.teamId === t.teamId));
        const hasSpear = t.weaponId === 'mammoth_spear' || t.weaponId === 'bone_harpoon' || t.weaponId === 'obsidian_ice_cleaver';
        const desperate = t.hunger >= 2 || (t.treatedFood + t.untreatedFood) <= 0.5;
        return hasAlly || t.str >= 3 || hasSpear || desperate;
      });
      const hunter = qualifiedHunters.length > 0 ? pick(qualifiedHunters, rng) : pick(nearHerd, rng);
      const hp = getPronouns(hunter);
      const alliesHere = nearHerd.filter(
        (m) => m.id !== hunter.id && Boolean(hunter.teamId && m.teamId === hunter.teamId)
      );
      const hasSpear = hunter.weaponId === 'mammoth_spear' || hunter.weaponId === 'bone_harpoon' || hunter.weaponId === 'obsidian_ice_cleaver';
      const isSoloCautious = alliesHere.length === 0 && hunter.str < 3 && !hasSpear && hunter.hunger < 2;

      if (isSoloCautious) {
        // Smart solo low-STR behavior: shadow the mammoth herd from downwind instead of suicidally attacking alone!
        hunter.treatedFood = Math.min(15, Math.round((hunter.treatedFood + 0.5) * 10) / 10);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: sys.iceMammothHerdLoc,
          text: `MAMMOTH HERD SHADOWING: Recognizing a lone strike would be suicide against the migrating Woolly Mammoth bulls in ${locLabel(state, sys.iceMammothHerdLoc)}, ${hunter.name} stays downwind, gathering shed wool-tufts and frozen steppe roots behind the herd.`,
          involvedIds: [hunter.id],
        });
      } else {
        const huntPower =
          hunter.str +
          hunter.dex +
          (alliesHere.length > 0 ? 3 : 0) +
          (hasSpear ? 2 : 0);

        if (huntPower >= 5 && rng() < 0.76) {
          hunter.treatedFood = Math.min(15, Math.round((hunter.treatedFood + 3) * 10) / 10);
          for (const a of alliesHere) {
            a.treatedFood = Math.min(15, Math.round((a.treatedFood + 1.5) * 10) / 10);
          }
          addPopularity(hunter, 1.2);
          let ivoryNote = '';
          const curArmTier = ARMORS[hunter.armorId]?.tier ?? 0;
          if (curArmTier < 4 && ARMORS.ice_ivory_plate && rng() < 0.36) {
            hunter.armorId = 'ice_ivory_plate';
            ensureTributeBiome(hunter).iceMammothIvoryUpgrade = true;
            ivoryNote = ` and lashes a Tier-4 Dire-Bear & Mammoth Ivory Plate from thick hide and curved tusk`;
          } else if (curArmTier < 3 && ARMORS.bone_plate_rig) {
            hunter.armorId = 'bone_plate_rig';
            ivoryNote = ` and crafts Lashed Megafauna Bone-Plate from the kill`;
          }
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: sys.iceMammothHerdLoc,
            text: `MEGAFAUNA MAMMOTH HUNT! ${hunter.name}${alliesHere.length > 0 ? ` and ${alliesHere.map((a) => a.name).join(' & ')}` : ''} bring down a shaggy bull from the migrating Woolly Mammoth herd in ${locLabel(state, sys.iceMammothHerdLoc)} — hauling massive winter meat reserves${ivoryNote}!`,
            involvedIds: [hunter.id, ...alliesHere.map((a) => a.id)],
          });
        } else if (hunter.dex >= 3 && rng() < 0.62) {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: sys.iceMammothHerdLoc,
            text: `BULL MAMMOTH CHARGE! A trumpeting Woolly Mammoth bull wheels on ${hunter.name} in ${locLabel(state, sys.iceMammothHerdLoc)}, but ${hp.subj} dives into a snowdrift just beneath its sweeping ivory tusks!`,
            involvedIds: [hunter.id],
          });
        } else if (hunter.criticalInjuries.length >= 2 && rng() < 0.32) {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: sys.iceMammothHerdLoc,
            text: `MAMMOTH TRAMPLE! Already critically injured in ${locLabel(state, sys.iceMammothHerdLoc)}, ${hunter.name} cannot clear the charging Woolly Mammoth herd and is crushed beneath colossal hooves!`,
            involvedIds: [hunter.id],
            diedIds: [hunter.id],
          });
          killTributeCb(hunter, 'a charging Woolly Mammoth bull', null, logs);
        } else {
          injureSimpleCb(hunter, 'fractured ribs');
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: sys.iceMammothHerdLoc,
            text: `BULL MAMMOTH GORE! A massive Woolly Mammoth clips ${hunter.name} with a sweeping tusk in ${locLabel(state, sys.iceMammothHerdLoc)}, cracking ${hp.poss} ribs before ${hp.subj} tumbles into a frosty gully!`,
            involvedIds: [hunter.id],
          });
        }
      }
    }

    // (2) Central Mammoth-Tusk Hearth Fire Control, Extinction (0%) & Relighting Drama + Night Frostbite Pressure
    const prevFire = sys.iceHearthFireLevel ?? 72;
    sys.iceHearthFireLevel = Math.max(0, prevFire - (isNight ? 20 : 14));
    const atHearth = getLiving(state).filter((t) => t.location === 'cornucopia');

    if (prevFire > 0 && sys.iceHearthFireLevel === 0) {
      sys.iceHearthExtinguished = true;
      sys.iceHearthControllerId = null;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `MAMMOTH-TUSK HEARTH EXTINGUISHED (0%)! Starved of fuel beneath howling glacial squalls, the great central hearth at ${locLabel(state, 'cornucopia')} dies down to black ice-crusted embers—plunging the entire steppe into lethal sub-zero dark until someone relights it!`,
      });
    }

    if (atHearth.length > 0) {
      if (sys.iceHearthExtinguished || sys.iceHearthFireLevel === 0) {
        const fireStarter = atHearth.find((t) => t.int >= 2 || t.hasBiomeCraftedItem || t.str >= 3);
        if (fireStarter && rng() < 0.72) {
          sys.iceHearthExtinguished = false;
          sys.iceHearthFireLevel = 55;
          sys.iceHearthControllerId = fireStarter.id;
          addPopularity(fireStarter, 1.0);
          for (const warm of atHearth) {
            if (warm.biomeState?.iceFrostbiteStage) warm.biomeState.iceFrostbiteStage = 0;
          }
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            text: `HEARTH RELIT (55%)! Striking flint against resinous pine and dried moss at ${locLabel(state, 'cornucopia')}, ${fireStarter.name} brings the dead Mammoth-Tusk Hearth roaring back to life—sending golden sparks skyward through the blizzard!`,
            involvedIds: atHearth.map((t) => t.id),
          });
        }
      } else {
        const stoker = pick(atHearth, rng);
        sys.iceHearthControllerId = stoker.id;
        if (sys.iceHearthFireLevel < 75 && rng() < 0.52) {
          sys.iceHearthFireLevel = Math.min(100, sys.iceHearthFireLevel + 22);
          for (const warm of atHearth) {
            if (warm.biomeState?.iceFrostbiteStage) warm.biomeState.iceFrostbiteStage = 0;
            warm.insanityPoints = Math.max(0, (warm.insanityPoints ?? 0) - 1);
          }
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            text: `MAMMOTH-TUSK HEARTH STOKED (${sys.iceHearthFireLevel}%): ${stoker.name} piles dried mammoth-dung and resinous pine into the roaring central bone-hearth at ${locLabel(state, 'cornucopia')}, driving back the glacial chill and steadying nerves!`,
            involvedIds: atHearth.map((t) => t.id),
          });
        }
      }
    } else {
      sys.iceHearthControllerId = null;
    }

    // Nighttime frostbite pressure (intensifies across ALL sectors if the central Hearth is extinguished!)
    if (isNight) {
      const hearthDead = Boolean(sys.iceHearthExtinguished || (sys.iceHearthFireLevel ?? 0) <= 0);
      const exposed = getLiving(state).filter(
        (t) =>
          (hearthDead || t.location !== 'cornucopia') &&
          !t.hasFurCloak &&
          !t.hasBiomeCraftedItem &&
          !t.biomeState?.iceCaveSheltered
      );
      if (exposed.length > 0 && rng() < (hearthDead ? 0.62 : 0.44)) {
        const chilled = pick(exposed, rng);
        const cbs = ensureTributeBiome(chilled);
        const cp = getPronouns(chilled);
        cbs.iceFrostbiteStage = Math.min(2, (cbs.iceFrostbiteStage ?? 0) + 1);
        if (cbs.iceFrostbiteStage >= 2 && applyCriticalInjuryCb) {
          applyCriticalInjuryCb(
            chilled,
            {
              id: `inj_ice_${makeEntryId()}`,
              kind: 'wound',
              bodyPart: 'left leg',
              woundType: 'frostbite',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
            },
            logs
          );
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: chilled.location,
            text: `PLEISTOCENE DEEP FREEZE! ${hearthDead ? 'With the central Mammoth-Tusk Hearth dead and dark,' : 'Exposed far from the Mammoth-Tusk Hearth without a fur cloak,'} ${chilled.name} suffers severe frostbite across ${locLabel(state, chilled.location)} as glacial winds howl through the dark!`,
            involvedIds: [chilled.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: chilled.location,
            text: `BITTER GLACIAL CHILL: ${hearthDead ? 'With the central bone-hearth extinguished,' : 'Without a Mammoth-Fur Survival Cloak in'} ${locLabel(state, chilled.location)}, numbing sub-zero winds sap ${chilled.name}’s warmth and slow ${cp.poss} reflexes!`,
            involvedIds: [chilled.id],
          });
        }
      }
    }

    // (3) Painted Cave Shelters vs. Smilodon Sabertooth Den (forest / field)
    const caveSeekers = getLiving(state).filter(
      (t) => t.location === 'forest' || t.location === 'field'
    );
    if (caveSeekers.length > 0 && rng() < 0.28) {
      const seeker = pick(caveSeekers, rng);
      const sbs = ensureTributeBiome(seeker);
      const sp = getPronouns(seeker);
      const isSmilodonDen = seeker.location === sys.iceSmilodonDenLoc && rng() < 0.48;
      if (!isSmilodonDen) {
        sbs.iceCaveSheltered = true;
        sbs.iceFrostbiteStage = 0;
        seeker.insanityPoints = Math.max(0, (seeker.insanityPoints ?? 0) - 1);
        if (rng() < 0.4) seeker.medicinalHerbs = (seeker.medicinalHerbs ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: seeker.location,
          text: `OCHRE-PAINTED CAVE SHELTER: Ducking out of the steppe wind in ${locLabel(state, seeker.location)}, ${seeker.name} discovers a dry rock-shelter painted with ancient mammoth murals—restoring warmth, shelter, and calm!`,
          involvedIds: [seeker.id],
        });
      } else {
        sys.iceSmilodonDenLoc = seeker.location === 'forest' ? 'field' : 'forest';
        if (seeker.str + seeker.dex >= 5 && rng() < 0.65) {
          let fangNote = '';
          if ((WEAPONS[seeker.weaponId]?.tier ?? 0) < 4 && WEAPONS.smilodon_fang_blades) {
            seeker.weaponId = 'smilodon_fang_blades';
            fangNote = ` and claims curved Smilodon Saber-Fang Daggers from the beast`;
          }
          addPopularity(seeker, 1.0);
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: seeker.location,
            text: `SMILODON DEN AMBUSH! A crouching sabertooth tiger lunges out of a dark cave mouth in ${locLabel(state, seeker.location)}, but ${seeker.name} stands ${sp.poss} ground, slays the predator${fangNote}!`,
            involvedIds: [seeker.id],
          });
        } else {
          injureSimpleCb(seeker, 'saber-claw gash');
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: seeker.location,
            text: `SMILODON DEN! Seeking shelter in ${locLabel(state, seeker.location)}, ${seeker.name} stumbles straight into a stalking sabertooth tiger—taking a savage claw gash before hurling a burning branch to escape!`,
            involvedIds: [seeker.id],
          });
        }
      }
    }

    // (4) La Brea Frozen Tar-Pond Seep (lake) — Salvage preserved Pleistocene gear vs. sticky tar snare (with Teammate Rescue!)
    const atTarPond = getLiving(state).filter((t) => t.location === 'lake');
    if (atTarPond.length > 0 && rng() < 0.28) {
      const salvager = pick(atTarPond, rng);
      const svp = getPronouns(salvager);
      const allyAtPond = atTarPond.find(
        (m) => m.id !== salvager.id && Boolean(salvager.teamId && m.teamId === salvager.teamId)
      );
      if (salvager.int >= 2 || salvager.dex >= 3 || rng() < 0.45) {
        const curWepTier = WEAPONS[salvager.weaponId]?.tier ?? 0;
        let foundLabel = 'preserved flint tips and medicinal pine pitch (+1 bandage)';
        if (curWepTier < 4 && WEAPONS.obsidian_ice_cleaver && rng() < 0.65) {
          salvager.weaponId = 'obsidian_ice_cleaver';
          foundLabel = `an ${WEAPONS.obsidian_ice_cleaver.name} (Tier 4)`;
        } else if (curWepTier < 4 && WEAPONS.glacial_sinew_bow) {
          salvager.weaponId = 'glacial_sinew_bow';
          foundLabel = `a ${WEAPONS.glacial_sinew_bow.name} (Tier 4)`;
        } else {
          salvager.bandages = (salvager.bandages ?? 0) + 1;
        }
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'lake',
          text: `LA BREA TAR-POND SALVAGE: Carefully probing the frozen asphalt crust of ${locLabel(state, 'lake')}, ${salvager.name} pries ${foundLabel} free from an ancient fossil ribcage!`,
          involvedIds: [salvager.id],
        });
      } else if (allyAtPond && (allyAtPond.str >= 2 || rng() < 0.72)) {
        addPopularity(allyAtPond, 0.8);
        salvager.insanityPoints = Math.max(0, (salvager.insanityPoints ?? 0) - 1);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: 'lake',
          text: `TAR-POND TEAMMATE RESCUE! When brittle ice cracks beneath ${salvager.name} along ${locLabel(state, 'lake')}, ${allyAtPond.name} braces a mammoth rib across the rim and hauls ${svp.obj} free of the freezing black asphalt before frostbite can take hold!`,
          involvedIds: [salvager.id, allyAtPond.id],
        });
      } else {
        ensureTributeBiome(salvager).iceTarStuckTurns = 1;
        injureSimpleCb(salvager, 'frostbite');
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `LA BREA TAR-SEEP SNARE! Brittle ice cracks beneath ${salvager.name} along ${locLabel(state, 'lake')}, plunging ${svp.poss} boots into freezing black asphalt—leaving ${svp.obj} frost-bitten and slowed as ${svp.subj} hauls free!`,
          involvedIds: [salvager.id],
        });
      }
    }
  }

  // --- 28–29b. HOLIDAY BIOMES (North Pole, Cursed Harvest Fairground, Rose-Thorn Château) ---
  if (isHolidayBiome(biomeId)) {
    runHolidayBiomePhaseTick(state, living, isNight, dayNumber, logs, {
      kill: killTributeCb,
      injureSimple: injureSimpleCb,
      addPopularity,
      refreshTags: refreshTributeBiomeTags,
      makeEntryId,
      rng,
    });
  }

  // --- 31. NUTCRACKER TOY KINGDOM: Seven-Headed Mouse King, Nutcracker Prince, Drosselmeyer, Sugar Plum & Mainsprings ---
  if (isNutcrackerBiome(biomeId)) {
    runNutcrackerPhaseTick(state, living, isNight, dayNumber, logs, {
      kill: killTributeCb,
      injureSimple: injureSimpleCb,
      addPopularity,
      refreshTags: refreshTributeBiomeTags,
      makeEntryId,
      rng,
    });
  }

  // --- 32. DUNE: ARRAKIS — Spice Melange, Stillsuits, Holtzman Shields, Water of Life, The Voice & Shai-Hulud ---
  if (biomeId === 'dune_arrakis') {
    runDuneArrakisPhase(
      state,
      living,
      isNight,
      logs,
      rng,
      makeEntryId,
      (v, cause, killerId, targetLogs) => killTributeCb(v, cause, killerId, targetLogs),
      (v, causeDesc) => {
        if (applyCriticalInjuryCb) {
          applyCriticalInjuryCb(
            v,
            {
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'right arm',
              woundType: `desert injury (${causeDesc})`,
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
              causedById: undefined,
            },
            logs
          );
        }
      }
    );
  }

  // --- 33. FALLOUT: CAPITAL WASTELAND — RADs, Fusion-Core Power Armor, Active V.A.T.S., Chems & Caravans ---
  if (biomeId === 'fallout_wasteland') {
    runFalloutWastelandPhase(
      state,
      living,
      logs,
      rng,
      makeEntryId,
      killTributeCb,
      (v, causeDesc) => {
        if (v.alive) {
          v.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            woundType: causeDesc,
            bodyPart: pick(['left arm', 'right arm', 'left leg', 'stomach'] as const, rng),
            daysRemaining: 2,
            causedByName: causeDesc,
          });
        }
      },
      refreshTributeBiomeTags
    );
  }

  // --- 34. THE BACKROOMS — Dedicated Liminal Horror Engine ---
  if (biomeId === 'the_backrooms') {
    runBackroomsPhase(
      state,
      isNight,
      isBloodMoon,
      logs,
      {
        makeEntryId,
        killTribute: (victim, cause, killer, phaseLogs) =>
          killTributeCb(victim, cause, killer ? killer.id : null, phaseLogs),
        addInsanity,
        addSanity,
        giveFood: (t, lbs) => {
          t.treatedFood += lbs;
        },
        giveWater: (t, gal) => {
          t.treatedWater += gal;
        },
        inflictWound: (v, causeDesc) => {
          if (v.alive) {
            v.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: causeDesc,
              bodyPart: pick(['left arm', 'right arm', 'left leg', 'stomach'] as const, rng),
              daysRemaining: 2,
              causedByName: causeDesc,
            });
          }
        },
        refreshTags: refreshTributeBiomeTags,
      },
      rng
    );
  }

  // --- 35. ZELDA: HYRULE — Master Sword Trial, Shrines, Runes, Blood Moons, Guardians, Lynels & Beedle ---
  if (biomeId === 'zelda_hyrule') {
    runHyrulePhase(
      state,
      living,
      isNight,
      isBloodMoon,
      logs,
      rng,
      makeEntryId,
      killTributeCb,
      (v, causeDesc) => {
        if (v.alive) {
          v.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            woundType: causeDesc,
            bodyPart: pick(['left arm', 'right arm', 'left leg', 'stomach'] as const, rng),
            daysRemaining: 2,
            causedByName: causeDesc,
          });
        }
      },
      refreshTributeBiomeTags
    );
  }

  // --- 36. MONSTER-TAMER WILDERNESS — Squad Upkeep, Training XP/Evolutions, Orb Revival & Monster Passives ---
  if (biomeId === 'monster_tamer') {
    // 1. Orb scavenging, Shadow Mutagen injections, loyalty drift & camp mutiny checks
    processMonsterTamerPhaseUpkeep(state, logs, makeEntryId, (v, c, k) => {
      killTributeCb(v, c, k ?? null, logs);
    });

    // 2. Organic Sparring / Training XP (respects 1/2/3-stage maxStage, levels up & learns new moves!)
    const stillLiving = living.filter((t) => t.alive && t.biomeState?.partnerMonsterId);
    const trainersCount = Math.min(2, stillLiving.length);
    for (let i = 0; i < trainersCount; i++) {
      if (rng() < 0.65) {
        const t = pick(stillLiving, rng);
        const party = ensureTributeMonsterParty(t);
        const standing = party.filter((m) => m.alive);
        if (standing.length > 0) {
          const targetMon = pick(standing, rng);
          awardMonsterXp(t, targetMon, 26 + Math.floor(rng() * 18), logs, makeEntryId);
        }
      }
    }

    // 3. End-of-Night Orb Revival: all knocked-out monsters belonging to living tributes heal inside their orbs!
    if (isNight) {
      reviveMonstersAtEndOfNight(state, logs, makeEntryId);
    }

    // 4. Active unique monster-tribute mechanics triggering in the wild
    const activeMonsterTamers = living.filter((t) => Boolean(t.biomeState?.partnerMonsterId));
    const triggers = Math.min(2, activeMonsterTamers.length);
    const chosenIds = new Set<string>();
    for (let i = 0; i < triggers; i++) {
      if (rng() > 0.68) continue;
      const pool = activeMonsterTamers.filter((t) => !chosenIds.has(t.id));
      if (pool.length === 0) break;
      const t = pick(pool, rng);
      chosenIds.add(t.id);
      const bs = ensureTributeBiome(t);
      const sp = getMonsterById(bs.partnerMonsterId);
      if (!sp) continue;
      const monName = getMonsterStageName(sp, bs.partnerStage ?? 1);
      const mechId = sp.mechanicId as MonsterMechanicId;
      const mech = MONSTER_MECHANICS[mechId];

      if (mechId === 'carrion_forager') {
        t.treatedFood += 1;
        t.treatedWater += 1;
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `[${mech.name}] ${t.name}’s ${monName} sniffs out a buried ration cache in ${locLabel(state, t.location)}, dragging fresh food and clean water back to ${t.name}.`,
          involvedIds: [t.id],
        });
      } else if (mechId === 'blood_siphon' || mechId === 'mycelial_tether') {
        if (t.criticalInjuries.length > 0) {
          const cured = t.criticalInjuries.shift();
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            text: `[${mech.name}] ${t.name}’s ${monName} ${mechId === 'mycelial_tether' ? 'weaves living spore-sutures into' : 'transfers siphoned vitality into'} ${t.name}, curing ${t.name}’s ${cured?.kind ?? 'injury'}!`,
            involvedIds: [t.id],
          });
        } else {
          t.bandages += 1;
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: `[${mech.name}] ${t.name}’s ${monName} secretes coagulating salve onto ${t.name}’s pack, leaving ${t.name} with an extra bandage.`,
            involvedIds: [t.id],
          });
        }
      } else if (mechId === 'furnace_hearth') {
        if (t.criticalInjuries.some((inj) => inj.kind === 'infection' || inj.kind === 'illness')) {
          const idx = t.criticalInjuries.findIndex((inj) => inj.kind === 'infection' || inj.kind === 'illness');
          t.criticalInjuries.splice(idx, 1);
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            text: `[${mech.name}] ${t.name}’s ${monName} radiates dry kiln-heat over ${t.name}, burning away ${t.name}’s fever and infection.`,
            involvedIds: [t.id],
          });
        } else if (t.untreatedFood > 0) {
          t.untreatedFood -= 1;
          t.treatedFood += 1;
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: `[${mech.name}] ${t.name} roasts raw scraps over ${monName}’s smoldering hide, turning them into safe cooked rations.`,
            involvedIds: [t.id],
          });
        }
      } else if (mechId === 'cryo_shell') {
        if (t.untreatedFood > 0) {
          t.untreatedFood -= 1;
          t.treatedFood += 1;
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: `[${mech.name}] ${t.name}’s ${monName} flash-freezes spoiled meat clean of parasites, preserving safe rations for ${t.name}.`,
            involvedIds: [t.id],
          });
        } else {
          t.treatedWater += 1;
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: `[${mech.name}] ${t.name} melts pure glacial rime shed from ${monName}’s hide into a canteen of clean water.`,
            involvedIds: [t.id],
          });
        }
      } else if (mechId === 'dread_whisper') {
        const rivals = living.filter((o) => o.id !== t.id && o.location === t.location && o.teamId !== t.teamId);
        if (rivals.length > 0) {
          const target = pick(rivals, rng);
          target.insanityPoints = Math.min(target.insanityThreshold, target.insanityPoints + 1);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `[${mech.name}] ${t.name}’s ${monName} broadcasts a bone-chilling subsonic dread through ${locLabel(state, t.location)}, rattling ${target.name}’s sanity!`,
            involvedIds: [t.id, target.id],
          });
        }
      } else if (mechId === 'apex_command') {
        addPopularity(t, 4);
        t.donationFund += 1;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `[${mech.name}] ${t.name}’s ${monName} lets out a terrifying stadium-shaking roar in ${locLabel(state, t.location)}, thrilling ruthless Capitol sponsors (+popularity & sponsor fund)!`,
          involvedIds: [t.id],
        });
      } else if (mechId === 'predator_cloak') {
        t.isCamouflaged = true;
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `[${mech.name}] ${t.name}’s ${monName} masks their scent and silhouette across ${locLabel(state, t.location)}, camouflaging ${t.name} from rival scouts.`,
          involvedIds: [t.id],
        });
      } else if (mechId === 'trophy_reaper') {
        t.treatedFood += 1;
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `[${mech.name}] ${t.name}’s ${monName} scavenges a discarded tamer pack in ${locLabel(state, t.location)} and drops extra rations at ${t.name}’s boots.`,
          involvedIds: [t.id],
        });
      } else if (mechId === 'venom_glands') {
        const rivals = living.filter((o) => o.id !== t.id && o.location === t.location && o.teamId !== t.teamId);
        if (rivals.length > 0 && rng() < 0.45) {
          const target = pick(rivals, rng);
          if (!target.criticalInjuries.some((inj) => inj.kind === 'poison')) {
            target.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'poison',
              daysRemaining: 3,
              isBandaged: false,
              causedByName: `${t.name}’s ${monName}`,
            });
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `[${mech.name}] ${target.name} brushes past caustic venom spoor left by ${t.name}’s ${monName} in ${locLabel(state, t.location)} and suffers neurotoxic poisoning!`,
              involvedIds: [t.id, target.id],
            });
          }
        }
      }
    }
  }

  // --- 37. INSIDE A LIVING LEVIATHAN — Dedicated Living Anatomy & Bio-Horror Engine ---
  if (biomeId === 'living_leviathan') {
    runLivingLeviathanPhase(
      state,
      isNight,
      isBloodMoon,
      logs,
      {
        makeEntryId,
        killTribute: (victim, cause, killer, phaseLogs) =>
          killTributeCb(victim, cause, killer ? killer.id : null, phaseLogs),
        addInsanity,
        addSanity,
        giveFood: (t, lbs) => {
          t.treatedFood += lbs;
        },
        giveWater: (t, gal) => {
          t.treatedWater += gal;
        },
        inflictWound: (v, causeDesc) => {
          if (v.alive) {
            v.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: causeDesc,
              bodyPart: pick(['left arm', 'right arm', 'left leg', 'stomach'] as const, rng),
              daysRemaining: 2,
              causedByName: causeDesc,
            });
          }
        },
        refreshTags: refreshTributeBiomeTags,
      },
      rng
    );
  }

  // --- 37A. DRAGONSPIRE AERIE — Roaming Mythic Elder Wyrm, Trapper Airships, Sky-Winds, Wing Grounding, Hatchery Eggs & Rider Counterplay ---
  if (biomeId === 'dragon_rider_peaks') {
    runDragonspirePhase(
      state,
      isNight,
      isBloodMoon,
      logs,
      {
        makeEntryId,
        killTribute: (victim, cause, killer, phaseLogs) =>
          killTributeCb(victim, cause, killer ? killer.id : null, phaseLogs),
        addInsanity,
        addSanity,
        giveFood: (t, lbs) => {
          t.treatedFood += lbs;
        },
        giveWater: (t, gal) => {
          t.treatedWater += gal;
        },
        inflictWound: (v, causeDesc) => {
          if (v.alive) {
            v.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: causeDesc,
              bodyPart: pick(['left arm', 'right arm', 'left leg', 'stomach'] as const, rng),
              daysRemaining: 2,
              causedByName: causeDesc,
            });
          }
        },
        refreshTags: refreshTributeBiomeTags,
      },
      rng
    );
  }

  // --- 37A-2. KINGDOM OF CAMELOT — Chivalry/Honor, Unique Excalibur & Scabbard, Holy Grail Quest, Grand Jousts, Green Knight, Questing Beast & Morgana ---
  if (biomeId === 'camelot') {
    runCamelotPhase(
      state,
      isNight,
      isBloodMoon,
      logs,
      {
        makeEntryId,
        killTribute: (victim, cause, killer, phaseLogs) =>
          killTributeCb(victim, cause, killer ? killer.id : null, phaseLogs),
        addInsanity,
        addSanity,
        giveFood: (t, lbs) => {
          t.treatedFood += lbs;
        },
        giveWater: (t, gal) => {
          t.treatedWater += gal;
        },
        inflictWound: (v, causeDesc) => {
          if (v.alive) {
            v.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: causeDesc,
              bodyPart: pick(['left arm', 'right arm', 'left leg', 'stomach'] as const, rng),
              daysRemaining: 2,
              causedByName: causeDesc,
            });
          }
        },
        refreshTags: refreshTributeBiomeTags,
      },
      rng
    );
  }

  // --- 37A-3. ANCIENT EGYPT & VALLEY OF KINGS — Tomb Raiding & Pharaoh's Curse, Pantheon Blessings, Sphinx Riddle, Weighing of the Heart, Awakened Mummy-Lord, War-Chariots & Nile Seasons ---
  if (biomeId === 'ancient_egypt') {
    runAncientEgyptPhase(
      state,
      isNight,
      isBloodMoon,
      logs,
      {
        makeEntryId,
        killTribute: (victim, cause, killer, phaseLogs) =>
          killTributeCb(victim, cause, killer ? killer.id : null, phaseLogs),
        addInsanity,
        addSanity,
        giveFood: (t, lbs) => {
          t.treatedFood += lbs;
        },
        giveWater: (t, gal) => {
          t.treatedWater += gal;
        },
        inflictWound: (v, causeDesc) => {
          if (v.alive) {
            v.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              woundType: causeDesc,
              bodyPart: pick(['left arm', 'right arm', 'left leg', 'stomach'] as const, rng),
              daysRemaining: 2,
              causedByName: causeDesc,
            });
          }
        },
        refreshTags: refreshTributeBiomeTags,
      },
      rng
    );
  }

  // --- 37B. SUNKEN GLASS BIODOME — Hull Integrity Pressure, Occupied Lockdowns, <=30% Permanent Seal & <=28% Emergency Dive-Pod Capstone ---
  if (biomeId === 'biodome') {
    const prevIntegrity = sys.biodomeHullIntegrity ?? 100;
    const integrityDrop = isNight ? 9 : 8;
    sys.biodomeHullIntegrity = Math.max(10, prevIntegrity - integrityDrop);

    // At <= 28% Hull Integrity, unlock the Emergency Surface Dive-Pod / Submersible in the Central Observatory!
    if (sys.biodomeHullIntegrity <= 28 && !sys.biodomeDivePodUnlocked) {
      sys.biodomeDivePodUnlocked = true;
      // Draw 1-2 nearest outer-sector tributes racing into the Central Observatory for the Dive-Pod!
      const outerRacers = getLiving(state)
        .filter((t) => t.location !== 'cornucopia')
        .sort(() => rng() - 0.5)
        .slice(0, 2);
      for (const racer of outerRacers) {
        racer.location = 'cornucopia';
        if (racer.teamId && state.teams[racer.teamId]) {
          state.teams[racer.teamId].location = 'cornucopia';
        }
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `CRITICAL HULL BREACH (${sys.biodomeHullIntegrity}%) — EMERGENCY DIVE-POD UNLOCKED! Red klaxons wail as the titanium Emergency Surface Dive-Pod drops its pressurized hatch in ${locLabel(state, 'cornucopia')}${outerRacers.length > 0 ? `, drawing ${outerRacers.map((r) => r.name).join(' and ')} sprinting toward the central dome` : ''}!`,
        involvedIds: outerRacers.map((r) => r.id),
      });
    }

    // Contest / claim the Emergency Surface Dive-Pod once unlocked (with guaranteed multi-team late-game Standoff!)
    if (sys.biodomeDivePodUnlocked) {
      const currentHolder = sys.biodomeDivePodClaimedBy
        ? state.tributes[sys.biodomeDivePodClaimedBy]
        : null;
      if (currentHolder && !currentHolder.alive) {
        if (currentHolder.biomeState) currentHolder.biomeState.biodomeDivePodSecured = false;
        sys.biodomeDivePodClaimedBy = null;
      }
      // During critical final surge (<= 22% hull), pull a rival contender into Central Observatory if none is present yet!
      if (sys.biodomeDivePodClaimedBy && sys.biodomeHullIntegrity <= 22) {
        const holder = state.tributes[sys.biodomeDivePodClaimedBy];
        const hasRivalInObs = getLiving(state).some(
          (t) => t.location === 'cornucopia' && t.id !== sys.biodomeDivePodClaimedBy && (!holder?.teamId || t.teamId !== holder.teamId)
        );
        if (!hasRivalInObs) {
          const outerChallenger = getLiving(state).find(
            (t) => t.location !== 'cornucopia' && t.id !== sys.biodomeDivePodClaimedBy && (!holder?.teamId || t.teamId !== holder.teamId)
          );
          if (outerChallenger) {
            outerChallenger.location = 'cornucopia';
            if (outerChallenger.teamId && state.teams[outerChallenger.teamId]) {
              state.teams[outerChallenger.teamId].location = 'cornucopia';
            }
          }
        }
      }
      const inObs = getLiving(state).filter((t) => t.location === 'cornucopia');
      if (!sys.biodomeDivePodClaimedBy && inObs.length > 0) {
        const claimer = [...inObs].sort((a, b) => b.str + b.dex + b.int - (a.str + a.dex + a.int))[0];
        sys.biodomeDivePodClaimedBy = claimer.id;
        ensureTributeBiome(claimer).biodomeDivePodSecured = true;
        claimer.bandages = (claimer.bandages ?? 0) + 1;
        claimer.treatedFood = Math.min(15, Math.round((claimer.treatedFood + 1.5) * 10) / 10);
        addPopularity(claimer, 1.5);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'cornucopia',
          text: `EMERGENCY DIVE-POD CLAIMED! ${claimer.name} vaults inside the pressurized titanium Dive-Pod in ${locLabel(state, 'cornucopia')}, sealing the hatch to seize emergency rations, trauma bandages, and fortified hull protection (+1.5 combat)!`,
          involvedIds: [claimer.id],
        });
      } else if (sys.biodomeDivePodClaimedBy && inObs.length > 1 && rng() < (sys.biodomeHullIntegrity <= 22 ? 0.88 : 0.62)) {
        const holder = state.tributes[sys.biodomeDivePodClaimedBy];
        const challenger = inObs.find(
          (t) => t.id !== sys.biodomeDivePodClaimedBy && (!holder?.teamId || t.teamId !== holder.teamId)
        );
        if (holder && holder.alive && challenger) {
          const challengerSquad = inObs.filter((m) => m.id === challenger.id || Boolean(challenger.teamId && m.teamId === challenger.teamId));
          const holderSquad = inObs.filter((m) => m.id === holder.id || Boolean(holder.teamId && m.teamId === holder.teamId));
          const chScore = challenger.str + challenger.int + (challengerSquad.length - 1) * 1.5;
          const hoScore = holder.str + holder.int + (holderSquad.length - 1) * 1.5;
          if (chScore > hoScore && rng() < 0.6) {
            if (holder.biomeState) holder.biomeState.biodomeDivePodSecured = false;
            sys.biodomeDivePodClaimedBy = challenger.id;
            ensureTributeBiome(challenger).biodomeDivePodSecured = true;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: 'cornucopia',
              text: `DIVE-POD STANDOFF! ${challengerSquad.map((m) => m.name).join(' & ')} override the manual pressure lock on the Emergency Dive-Pod in ${locLabel(state, 'cornucopia')}, forcing ${holderSquad.map((m) => m.name).join(' & ')} out onto the groaning glass deck and seizing the armored pod!`,
              involvedIds: [...challengerSquad.map((m) => m.id), ...holderSquad.map((m) => m.id)],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: 'cornucopia',
              text: `DIVE-POD STANDOFF: ${challengerSquad.map((m) => m.name).join(' & ')} hammer at the Emergency Dive-Pod hatch in ${locLabel(state, 'cornucopia')}, but ${holderSquad.map((m) => m.name).join(' & ')} hold the pressurized bulkhead locked tight against the mounting deep-sea roar!`,
              involvedIds: [...holderSquad.map((m) => m.id), ...challengerSquad.map((m) => m.id)],
            });
          }
        }
      }
    }

    // At <= 30% Hull Integrity, permanently flood/seal one outer chamber to force late-game convergence!
    if (sys.biodomeHullIntegrity <= 30 && !sys.biodomePermanentSealedSector) {
      const occupiedOuter = OUTER_LOCATIONS.filter((l) => living.some((t) => t.location === l));
      const permSealed = occupiedOuter.length > 0 ? pick(occupiedOuter, rng) : pick(OUTER_LOCATIONS, rng);
      sys.biodomePermanentSealedSector = permSealed;
      if (sys.biodomeSealedSector === permSealed) sys.biodomeSealedSector = null;
      const trapped = living.filter((t) => t.location === permSealed);
      const safeOutlets = ALL_LOCATIONS.filter((l) => l !== permSealed && l !== sys.biodomeSealedSector);
      for (const t of trapped) {
        const dest = pick(safeOutlets, rng);
        t.location = dest;
        if (t.teamId && state.teams[t.teamId]) {
          state.teams[t.teamId].location = dest;
        }
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: permSealed,
        text:
          trapped.length > 0
            ? `CATASTROPHIC PRESSURE FRACTURE (HULL ${sys.biodomeHullIntegrity}%): Deep-sea pressure blows out the viewing dome over ${locLabel(state, permSealed)}—emergency bulkheads weld permanently shut as ${trapped.map((t) => t.name).join(', ')} barely scramble through the airlock!`
            : `CATASTROPHIC PRESSURE FRACTURE (HULL ${sys.biodomeHullIntegrity}%): Abyssal pressure shatters ${locLabel(state, permSealed)}, flooding the chamber completely and permanently welding its bulkheads shut!`,
        involvedIds: trapped.map((t) => t.id),
      });
    } else if (sys.biodomeSealedSector) {
      const reopened = sys.biodomeSealedSector;
      sys.biodomeSealedSector = null;
      if (rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: reopened,
          text: `BULKHEAD PRESSURE EQUALIZED: Emergency blast doors hiss open, reopening ${locLabel(state, reopened)} (Hull Integrity ${sys.biodomeHullIntegrity}%).`,
        });
      }
    } else if (
      !state.finalEventOccurred &&
      dayNumber >= 2 &&
      rng() < (sys.biodomeHullIntegrity <= 30 ? 0.16 : sys.biodomeHullIntegrity <= 60 ? 0.30 : 0.22)
    ) {
      const eligibleOuter = OUTER_LOCATIONS.filter((l) => l !== sys.biodomePermanentSealedSector);
      const occupiedOuter = eligibleOuter.filter((l) => living.some((t) => t.location === l));
      if (occupiedOuter.length > 0) {
        const sealed = pick(occupiedOuter, rng);
        sys.biodomeSealedSector = sealed;
        const trapped = living.filter((t) => t.location === sealed);
        const safeOutlets = ALL_LOCATIONS.filter(
          (l) => l !== sealed && l !== sys.biodomePermanentSealedSector
        );
        for (const t of trapped) {
          const dest = pick(safeOutlets, rng);
          t.location = dest;
          if (t.teamId && state.teams[t.teamId]) {
            state.teams[t.teamId].location = dest;
          }
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: sealed,
          text: `BULKHEAD LOCKDOWN (HULL ${sys.biodomeHullIntegrity}%): Spiderweb fractures hiss across ${locLabel(state, sealed)}—steel flood-doors slam shut, forcing ${trapped.map((t) => t.name).join(', ')} through the airlock into adjoining corridors!`,
          involvedIds: trapped.map((t) => t.id),
        });
      }
    } else if (prevIntegrity > 50 && sys.biodomeHullIntegrity <= 50) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'field',
        text: `HULL INTEGRITY ${sys.biodomeHullIntegrity}%: Deep-sea pressure groans loudly against the sunken observatory glass—brine trickles across the Sonar Observation Deck and energized arcs dance through the Flooded Trench!`,
      });
    }

    // Emergency desalination line tap (reduces awkward dehydration inside a subsea research facility)
    const thirsty = living.filter((t) => t.treatedWater < 1 && t.untreatedWater < 1);
    if (thirsty.length > 0 && rng() < 0.32) {
      const drinker = pick(thirsty, rng);
      drinker.treatedWater += 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: drinker.location,
        text: `DESALINATION TAP: ${drinker.name} cracks an intact reverse-osmosis conduit along ${locLabel(state, drinker.location)}, filling a canteen with fresh drinking water.`,
        involvedIds: [drinker.id],
      });
    }
  }

  // --- 38. SINKING LUXURY OCEAN LINER — Rising Waterline, Ship-List Milestones, Cold-Water Pressure & Signal Flares ---
  if (biomeId === 'sinking_ocean_liner') {
    const sinkSpeed = state.config.sinkingLinerSpeed ?? 'standard';
    const floodStep =
      sinkSpeed === 'slow' ? (isNight ? 5 : 4) : sinkSpeed === 'rapid' ? (isNight ? 14 : 12) : isNight ? 8 : 7;
    const prevLevel = sys.oceanFloodLevel ?? 8;
    const prevFlooded = new Set<LocationId>(sys.floodedDecks ?? []);
    sys.oceanFloodLevel = Math.min(96, prevLevel + floodStep);
    const flooded: LocationId[] = [];
    if (sys.oceanFloodLevel >= 32) flooded.push('field');  // Boiler Rooms flood first
    if (sys.oceanFloodLevel >= 58) flooded.push('lake');   // Enclosed Promenade floods second
    if (sys.oceanFloodLevel >= 82) flooded.push('forest'); // Grand Ballroom floods last
    sys.floodedDecks = flooded;

    // 3 Dramatic Ship-List Milestones as the liner tilts deeper
    const curMilestone = sys.oceanListMilestone ?? 0;
    if (curMilestone < 1 && sys.oceanFloodLevel >= 32) {
      sys.oceanListMilestone = 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'field',
        text: `SHIP LIST 15° (WATERLINE ${sys.oceanFloodLevel}%): The bow settles sharply beneath freezing North Atlantic swells—the Submerged Boiler Rooms go under as china, deck chairs, and grand pianos slide across the tilting salons!`,
      });
    } else if (curMilestone < 2 && sys.oceanFloodLevel >= 58) {
      sys.oceanListMilestone = 2;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'lake',
        text: `SHIP LIST 30° (WATERLINE ${sys.oceanFloodLevel}%): Overhead chandeliers flicker as ship dynamos strain and emergency distress rockets burst in the freezing dark—icy water swallows the Flooded Promenade!`,
      });
    } else if (curMilestone < 3 && sys.oceanFloodLevel >= 82) {
      sys.oceanListMilestone = 3;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `FINAL STERN RISE (WATERLINE ${sys.oceanFloodLevel}%): Shearing iron groans through the hull as the Grand Ballroom plunges underwater—only the slanted Upper Boat Deck remains above the black North Atlantic!`,
      });
    }

    // Tick down short-term liner timers & check Dynamo failure for Marconi Wireless Room
    for (const t of living) {
      const tbs = t.biomeState;
      if (!tbs) continue;
      if ((tbs.shipBulkheadTrappedTurns ?? 0) > 0) tbs.shipBulkheadTrappedTurns = Math.max(0, (tbs.shipBulkheadTrappedTurns ?? 0) - 1);
      if ((tbs.shipSosBoostTurns ?? 0) > 0) tbs.shipSosBoostTurns = Math.max(0, (tbs.shipSosBoostTurns ?? 0) - 1);
    }
    sys.oceanBulkheadSealedLoc = null;
    if (sys.oceanWirelessAlive !== false && sys.oceanFloodLevel >= 75) {
      sys.oceanWirelessAlive = false;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `SHIP DYNAMOS SHORT OUT (WATERLINE ${sys.oceanFloodLevel}%): Freezing seawater shorts the main turbine generators — the Marconi Wireless Room sparks dead and deck bulbs dim to glowing amber filaments!`,
      });
    }

    // (A) Limited Lifeboats & Davit Launch Contests (capped by sinkingLinerLifeboatCap)
    const configuredLifeboats = state.config.sinkingLinerLifeboatCap ?? 2;
    const boatsLeft = sys.oceanLifeboatsRemaining ?? configuredLifeboats;
    if (sys.oceanFloodLevel >= 42 && boatsLeft > 0 && rng() < 0.44) {
      const boatContenders = living.filter(
        (t) =>
          t.alive &&
          !t.biomeState?.shipLifeboatSecured &&
          (t.location === 'cornucopia' || t.location === 'lake')
      );
      if (boatContenders.length > 0) {
        const claimer = pick(boatContenders, rng);
        const rival = boatContenders.find(
          (r) => r.id !== claimer.id && r.location === claimer.location && (!claimer.teamId || r.teamId !== claimer.teamId)
        );
        const cp = getPronouns(claimer);
        ensureTributeBiome(claimer).shipLifeboatSecured = true;
        ensureTributeBiome(claimer).hasLifejacket = true;
        sys.oceanLifeboatsRemaining = Math.max(0, boatsLeft - 1);
        claimer.treatedFood = Math.min(15, Math.round((claimer.treatedFood + 1.5) * 10) / 10);
        claimer.bandages = (claimer.bandages ?? 0) + 1;
        addPopularity(claimer, 1.2);
        if (rival) {
          const cutRope = claimer.morality === 'evil' || claimer.str >= rival.str;
          if (cutRope && rng() < 0.5) {
            injureSimpleCb(rival, 'blunt trauma');
          }
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: claimer.location,
            text: `DAVIT LIFEBOAT CONTEST (${sys.oceanLifeboatsRemaining} LEFT)! Fighting through freezing spray on ${locLabel(state, claimer.location)}, ${claimer.name} shoves ${rival.name} back from the swinging blocks, claims a provisioned Lifeboat berth (+1.0 defense & shelter), and cuts the loose rigging behind ${cp.obj}!`,
            involvedIds: [claimer.id, rival.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: claimer.location,
            text: `LIFEBOAT BERTH SECURED (${sys.oceanLifeboatsRemaining} LEFT): ${claimer.name} climbs into a dry, canvas-covered Davit Lifeboat along ${locLabel(state, claimer.location)}, claiming emergency biscuit tins, bandages, and warm windbreak shelter (+1.0 defense)!`,
            involvedIds: [claimer.id],
          });
        }
      }
    }

    // (B) Watertight Bulkhead Valves (balanced slow flooding vs rival trap + Hatch-Escape / Ally Valve Rescue counterplay!)
    if (sys.oceanFloodLevel < 80 && rng() < 0.34) {
      const valveWorkers = living.filter(
        (t) => t.alive && (t.int >= 2 || t.str >= 2) && (t.location === 'field' || t.location === 'lake' || t.location === 'forest')
      );
      if (valveWorkers.length > 0) {
        const actor = pick(valveWorkers, rng);
        const targetRival = living.find(
          (r) =>
            r.alive &&
            r.id !== actor.id &&
            r.location !== 'cornucopia' &&
            (!actor.teamId || r.teamId !== actor.teamId)
        );
        if (targetRival && (actor.morality === 'evil' ? rng() < 0.65 : rng() < 0.42)) {
          const rescuerAlly = living.find(
            (m) =>
              m.id !== targetRival.id &&
              m.id !== actor.id &&
              Boolean(targetRival.teamId && m.teamId === targetRival.teamId)
          );
          if (rescuerAlly && rng() < 0.58) {
            addPopularity(rescuerAlly, 0.7);
            logs.push({
              id: makeEntryId(),
              category: 'social',
              locationId: targetRival.location,
              text: `BULKHEAD OVERRIDE RESCUE! ${actor.name} slams a steel watertight bulkhead shut on ${targetRival.name} in ${locLabel(state, targetRival.location)}, but quick-thinking teammate ${rescuerAlly.name} cranks the emergency bypass wheel and hauls ${targetRival.name} back into the dry companionway!`,
              involvedIds: [actor.id, targetRival.id, rescuerAlly.id],
            });
          } else if (targetRival.str + targetRival.dex >= 6 && rng() < 0.52) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: targetRival.location,
              text: `BULKHEAD HATCH ESCAPE! Trapped behind slamming flood-doors in ${locLabel(state, targetRival.location)} by ${actor.name}, ${targetRival.name} wrenches open an overhead maintenance hatch and scrambles clear of the surging bilge!`,
              involvedIds: [actor.id, targetRival.id],
            });
          } else {
            ensureTributeBiome(targetRival).shipBulkheadTrappedTurns = 1;
            sys.oceanBulkheadSealedLoc = targetRival.location;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: targetRival.location,
              text: `WATERTIGHT BULKHEAD SEALED! ${actor.name} cranks an iron bulkhead valve shut from ${locLabel(state, actor.location)}, trapping ${targetRival.name} behind slamming steel flood-doors in ${locLabel(state, targetRival.location)} as icy bilge surges around ${getPronouns(targetRival).poss} boots!`,
              involvedIds: [actor.id, targetRival.id],
            });
          }
        } else {
          sys.oceanFloodLevel = Math.max(10, (sys.oceanFloodLevel ?? 20) - 6);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: actor.location,
            text: `WATERTIGHT BULKHEAD CLOSED: Wrenching a heavy brass wheel in ${locLabel(state, actor.location)}, ${actor.name} seals a breached watertight compartment — slowing the liner’s flooding (Waterline ${sys.oceanFloodLevel}%)!`,
            involvedIds: [actor.id],
          });
        }
      }
    }

    // (C) Marconi Wireless Distress Room (broadcast SOS while dynamos are still live < 75%)
    if (sys.oceanWirelessAlive !== false && sys.oceanFloodLevel < 75 && rng() < 0.24) {
      const operators = living.filter(
        (t) => t.alive && t.int >= 2 && (t.location === 'cornucopia' || t.location === 'forest')
      );
      if (operators.length > 0) {
        const op = pick(operators, rng);
        sys.oceanSosBroadcasted = true;
        ensureTributeBiome(op).shipSosBoostTurns = 2;
        op.donationFund += 55;
        op.bandages = (op.bandages ?? 0) + 1;
        addPopularity(op, 1.0);
        const hiddenRival = living.find(
          (r) => r.alive && r.id !== op.id && r.isCamouflaged && (!op.teamId || r.teamId !== op.teamId)
        );
        if (hiddenRival) hiddenRival.isCamouflaged = false;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: op.location,
          text: `MARCONI WIRELESS SOS! Tapping out frantic Morse distress calls over crackling dynamos in ${locLabel(state, op.location)}, ${op.name} draws an emergency Coast Guard supply drop (+$55 & bandages)${hiddenRival ? ` and intercepts thermal sweep telemetry exposing hidden rival ${hiddenRival.name}` : ' and secures deck radar intel (+0.9 combat)'}!`,
          involvedIds: hiddenRival ? [op.id, hiddenRival.id] : [op.id],
        });
      }
    }

    // Stateroom Cork Lifejacket discovery
    if (rng() < 0.34) {
      const rescuer = pick(living, rng);
      const bs = ensureTributeBiome(rescuer);
      if (!bs.hasLifejacket) {
        bs.hasLifejacket = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: rescuer.location,
          text: `${rescuer.name} straps on a reinforced cork Lifejacket from a stateroom locker in ${locLabel(state, rescuer.location)}.`,
          involvedIds: [rescuer.id],
        });
      }
    }

    // Fresh-water galley / upper-deck cistern refill on dry upper decks
    const thirstyUpper = living.filter(
      (t) =>
        t.treatedWater < 1 &&
        t.untreatedWater < 1 &&
        !flooded.includes(t.location) &&
        (t.location === 'cornucopia' || t.location === 'forest')
    );
    if (thirstyUpper.length > 0 && rng() < 0.38) {
      const drinker = pick(thirstyUpper, rng);
      drinker.treatedWater += 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: drinker.location,
        text: `UPPER-DECK GALLEY CISTERN: Before seawater reaches the dry salons of ${locLabel(state, drinker.location)}, ${drinker.name} salvages sealed fresh-water carafes from a tilted steward pantry.`,
        involvedIds: [drinker.id],
      });
    }

    // Bridge Brass Flare Pistol utility: flush out rival cover / hidden enemies in the same sector OR summon a sponsor lifeboat supply crate!
    const flareHolders = living.filter((t) => t.weaponId === 'ship_flare_gun');
    if (flareHolders.length > 0 && rng() < 0.28) {
      const shooter = pick(flareHolders, rng);
      const sectorRivals = living.filter(
        (r) =>
          r.id !== shooter.id &&
          r.location === shooter.location &&
          (!shooter.teamId || r.teamId !== shooter.teamId)
      );
      const hiddenRival = sectorRivals.find((r) => r.isCamouflaged);
      const flushTarget = hiddenRival ?? (sectorRivals.length > 0 && rng() < 0.55 ? pick(sectorRivals, rng) : null);

      if (flushTarget) {
        flushTarget.isCamouflaged = false;
        ensureTributeBiome(shooter).shipFlareEdge = true;
        shooter.spotlightPopularityBonus = Math.min(20, (shooter.spotlightPopularityBonus ?? 0) + 0.8);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: shooter.location,
          text: hiddenRival
            ? `DISTRESS FLARE ILLUMINATION! ${shooter.name} fires a blinding magnesium star-shell across ${locLabel(state, shooter.location)}—washing the listing deck in crimson glare and exposing hidden rival ${flushTarget.name}!`
            : `FLARE COVER FLUSH! ${shooter.name} arcs a blinding magnesium flare into ${flushTarget.name}’s darkened alcove in ${locLabel(state, shooter.location)}, forcing ${flushTarget.name} out of cover and seizing the tactical initiative!`,
          involvedIds: [shooter.id, flushTarget.id],
        });
      } else {
        shooter.donationFund += 45;
        if (shooter.treatedFood < 1) shooter.treatedFood += 1;
        else shooter.bandages += 1;
        shooter.spotlightPopularityBonus = Math.min(20, (shooter.spotlightPopularityBonus ?? 0) + 1.0);
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: shooter.location,
          text: `DISTRESS FLARE SIGNAL! ${shooter.name} fires a crimson magnesium rocket into the freezing sleet from ${locLabel(state, shooter.location)}—drawing a sponsor lifeboat supply drop (+$45 & emergency kit)!`,
          involvedIds: [shooter.id],
        });
      }
    }

    // Evacuate or pressure tributes caught on submerged decks (balanced so combat remains the main killer!)
    for (const t of living) {
      if (!flooded.includes(t.location)) continue;
      const prevLoc = t.location;
      const newlyFlooded = !prevFlooded.has(prevLoc);
      const safeDecks = ALL_LOCATIONS.filter((l) => !flooded.includes(l));
      const dest = safeDecks.length > 0 ? pick(safeDecks, rng) : 'cornucopia';
      const hasJacket = Boolean(t.biomeState?.hasLifejacket) || t.armorId === 'ship_cork_lifevest';
      if (hasJacket || rng() < (newlyFlooded ? 0.90 : 0.82)) {
        t.location = dest;
        if (t.teamId && state.teams[t.teamId]) {
          state.teams[t.teamId].location = dest;
        }
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: dest,
          text: hasJacket
            ? `WATERLINE ${sys.oceanFloodLevel}%: Buoyed by ${t.biomeState?.hasLifejacket ? 'a cork Lifejacket' : 'a canvas lifevest'}, ${t.name} scrambles clear of flooding ${locLabel(state, prevLoc)} up to ${locLabel(state, dest)}!`
            : `WATERLINE ${sys.oceanFloodLevel}%: Freezing seawater bursts into ${locLabel(state, prevLoc)} — ${t.name} scrambles up the tilting companionways toward ${locLabel(state, dest)}!`,
          involvedIds: [t.id],
        });
      } else {
        // Trapped in submerged compartment: cold-water hypothermia/drowning pressure
        if (t.str + t.dex >= 5 || rng() < 0.72) {
          t.location = dest;
          if (t.teamId && state.teams[t.teamId]) {
            state.teams[t.teamId].location = dest;
          }
          const alreadyHypo = t.criticalInjuries.some(
            (c) => c.kind === 'illness' && c.illnessSubtype === 'hypothermia'
          );
          if (!alreadyHypo && applyCriticalInjuryCb) {
            applyCriticalInjuryCb(
              t,
              {
                id: `inj_ship_${makeEntryId()}`,
                kind: 'illness',
                illnessSubtype: 'hypothermia',
                daysRemaining: 2,
              },
              logs
            );
          }
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: dest,
            text: `FREEZING FLOOD SURGE: Half-submerged in ${locLabel(state, prevLoc)}, ${t.name} barely fights free of the 28°F water to reach ${locLabel(state, dest)}, numb with bitter hypothermia!`,
            involvedIds: [t.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: prevLoc,
            text: `SWALLOWED BELOW DECKS: Trapped as freezing seawater seals ${locLabel(state, prevLoc)} overhead, ${t.name} is dragged under by the North Atlantic surge!`,
            involvedIds: [t.id],
          });
          killTributeCb(t, 'drowned in the freezing submerged compartments of the sinking liner', null, logs);
        }
      }
    }
  }

  // --- 39. MICROSCOPIC PETRI DISH — Biofilm, ATP, Tardigrade & Pipette Drops ---
  if (biomeId === 'microscopic_petri') {
    sys.tardigradeLocation = pick(OUTER_LOCATIONS, rng);
    sys.pipetteTargetSector = rng() < 0.55 ? pick(OUTER_LOCATIONS, rng) : null;
    if (rng() < 0.5) {
      const finder = pick(living, rng);
      const bs = ensureTributeBiome(finder);
      if (!bs.biofilmArmor && rng() < 0.5) {
        bs.biofilmArmor = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${finder.name} coats themselves in a shimmering Symbiotic Biofilm shield inside ${locLabel(state, finder.location)}!`,
          involvedIds: [finder.id],
        });
      } else {
        bs.atpCharges = Math.min(3, (bs.atpCharges ?? 0) + 1);
        finder.hunger = 0;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${finder.name} ruptures a glowing mitochondrion vesicle, absorbing pure ATP Energy (x${bs.atpCharges})!`,
          involvedIds: [finder.id],
        });
      }
    }
    if (sys.pipetteTargetSector) {
      const underDrop = living.filter((t) => t.location === sys.pipetteTargetSector);
      if (underDrop.length > 0 && rng() < 0.4) {
        const target = pick(underDrop, rng);
        if (target.dex >= 3 || target.biomeState?.biofilmArmor) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `PIPETTE DROP! A skyscraper-sized reagent droplet crashes into ${locLabel(state, sys.pipetteTargetSector)}, but ${target.name} surfs the surface-tension wave to safety!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `PIPETTE DROP! A colossal falling disinfectant drop slams straight onto ${target.name} in ${locLabel(state, sys.pipetteTargetSector)}!`,
            involvedIds: [target.id],
          });
          killTributeCb(target, 'a colossal laboratory Pipette Drop', null, logs);
        }
      }
    }
  }

  // --- 39B. HAUNTED AUTUMN MOOR — Will-o'-the-Wisp Lures, Tolling Iron Bell, Crypt Raiding & Warding Charms ---
  if (biomeId === 'moor') {
    const isFogOrNight = isNight || Boolean(state.isFoggy);

    // (1) Will-o'-the-Wisp Lures (Night or Fog) over Overgrown Barrow Fields ('field') & Misty Tarn ('lake')
    if (isFogOrNight) {
      sys.moorWispLoc = pick(['field', 'lake'] as LocationId[], rng);
      const wispCandidates = living.filter((t) => t.alive && t.location === sys.moorWispLoc);
      if (wispCandidates.length > 0 && rng() < (isNight ? 0.54 : 0.38)) {
        const target = pick(wispCandidates, rng);
        const tp = getPronouns(target);
        const hasWard = Boolean(target.hasWardingCharm || target.biomeCraftedPerk === 'hazard_ward');
        if (target.int >= 2 || hasWard) {
          // Sees through the false marsh light and finds a sunken crypt stash
          const stashRoll = rng();
          let rewardDesc = 'a dry tin of smoked rations and sealed water';
          const curWeaponTier = WEAPONS[target.weaponId]?.tier ?? 0;
          if (stashRoll < 0.35 && curWeaponTier < 3) {
            const gothicWeapons = ['silver_rapier', 'lantern_flail', 'barrow_dirk'];
            const wId = pick(gothicWeapons, rng);
            if (WEAPONS[wId]) {
              target.weaponId = wId;
              rewardDesc = `a gleaming ${WEAPONS[wId].name}`;
            }
          } else if (stashRoll < 0.68) {
            target.bandages = (target.bandages ?? 0) + 1;
            target.antipsychotics = (target.antipsychotics ?? 0) + 1;
            rewardDesc = 'cloth bandages and a vial of calming antipsychotics';
          } else {
            target.treatedFood = Math.min(8, (target.treatedFood ?? 0) + 2);
            target.treatedWater = Math.min(2, (target.treatedWater ?? 0) + 0.5);
          }
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: sys.moorWispLoc,
            text: hasWard
              ? `WILL-O’-THE-WISP DEFIED! ${target.name}’s Warding Iron Charm hums cold beside the false marsh lights in ${locLabel(state, sys.moorWispLoc)}—guiding ${tp.obj} around a sunken peat bog to a hidden barrow stash (${rewardDesc})!`
              : `WILL-O’-THE-WISP OUTSMARTED! Spotting the decoy flicker of pale marsh lights over ${locLabel(state, sys.moorWispLoc)}, ${target.name} circles wide of the mire and uncovers a hidden barrow stash (${rewardDesc})!`,
            involvedIds: [target.id],
          });
        } else {
          injureSimpleCb(target, 'barrow pit ankle sprain');
          addInsanity(target, 14);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.moorWispLoc,
            text: `WILL-O’-THE-WISP LURE! Drawn off the path by bobbing blue marsh lights in ${locLabel(state, sys.moorWispLoc)}, ${target.name} plunges into a moss-hidden barrow pit and twists ${tp.poss} ankle in the freezing mud!`,
            involvedIds: [target.id],
          });
        }
      }
    } else {
      sys.moorWispLoc = null;
    }

    // (2) Tolling Iron Mausoleum Bell & Haunted Night Character Development (Night only)
    if (isNight) {
      sys.moorBellLoc = pick(OUTER_LOCATIONS, rng);
      const bellTargets = living.filter((t) => t.alive && t.location === sys.moorBellLoc);
      // Track haunted nights endured strictly inside active Bell or Wisp sectors
      for (const m of living) {
        if (!m.alive) continue;
        if (m.location === sys.moorBellLoc || m.location === sys.moorWispLoc) {
          const mbs = ensureTributeBiome(m);
          mbs.moorHauntedNights = (mbs.moorHauntedNights ?? 0) + 1;
        }
      }
      if (bellTargets.length > 0 && rng() < 0.64) {
        // Prefer an unwarded tribute who shares the bell sector with a teammate when paranoid tension can spark
        const unwardedWithAlly = bellTargets.filter(
          (t) =>
            !t.hasWardingCharm &&
            t.biomeCraftedPerk !== 'hazard_ward' &&
            Boolean(t.teamId) &&
            bellTargets.some((o) => o.id !== t.id && o.alive && o.teamId === t.teamId)
        );
        const listener =
          unwardedWithAlly.length > 0 && rng() < 0.55
            ? pick(unwardedWithAlly, rng)
            : pick(bellTargets, rng);
        const lp = getPronouns(listener);
        const hasWard = Boolean(listener.hasWardingCharm || listener.biomeCraftedPerk === 'hazard_ward');
        const sameSectorAllies = bellTargets.filter(
          (o) => o.id !== listener.id && o.alive && listener.teamId && o.teamId === listener.teamId
        );
        if (hasWard) {
          const shakenAlly = sameSectorAllies.find((a) => (a.insanityPoints ?? 0) > 0);
          if (shakenAlly) {
            addSanity(shakenAlly, 16);
            logs.push({
              id: makeEntryId(),
              category: 'social',
              locationId: sys.moorBellLoc,
              text: `IRON BELL WARDED: The Iron Mausoleum Bell tolls mournfully across ${locLabel(state, sys.moorBellLoc)}, but ${listener.name} grips ${lp.poss} Warding Iron Charm and steadies shaken ally ${shakenAlly.name} through the echoing dark!`,
              involvedIds: [listener.id, shakenAlly.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.moorBellLoc,
              text: `TOLLING IRON BELL: Heavy iron chimes roll across ${locLabel(state, sys.moorBellLoc)}, yet ${listener.name}’s Warding Iron Charm keeps ${lp.poss} nerves steady beneath the black autumn boughs.`,
              involvedIds: [listener.id],
            });
          }
        } else {
          addInsanity(listener, 16);
          if (sameSectorAllies.length > 0 && ((listener.insanityPoints ?? 0) >= 1 || rng() < 0.45)) {
            const ally = pick(sameSectorAllies, rng);
            addInsanity(ally, 12);
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.moorBellLoc,
              text: `TOLLING IRON BELL! As the Iron Mausoleum Bell booms across ${locLabel(state, sys.moorBellLoc)}, paranoid whispers spark tense mistrust between ${listener.name} and ${ally.name} in the mist!`,
              involvedIds: [listener.id, ally.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.moorBellLoc,
              text: `TOLLING IRON BELL! A slow, echoing chime drifts out of the Iron Mausoleum across ${locLabel(state, sys.moorBellLoc)}, fraying unwarded ${listener.name}’s nerves as shadows shift behind every headstone.`,
              involvedIds: [listener.id],
            });
          }
        }
      }

      // Character Development after enduring 2+ haunted nights inside Bell or Wisp sectors
      const traitCandidates = living.filter((t) => {
        if (!t.alive) return false;
        const tbs = ensureTributeBiome(t);
        return (tbs.moorHauntedNights ?? 0) >= 2 && !tbs.moorTraitShifted;
      });
      if (traitCandidates.length > 0 && rng() < 0.24) {
        const changed = pick(traitCandidates, rng);
        const cbs = ensureTributeBiome(changed);
        cbs.moorTraitShifted = true;
        const existingTraits = changed.evolvingTraits ?? [];
        const goResolve =
          (changed.hasWardingCharm || changed.int >= 1 || rng() < 0.55) &&
          !existingTraits.includes('unbreakable_resolve');
        if (goResolve) {
          changed.evolvingTraits = [...existingTraits, 'unbreakable_resolve'];
          changed.insanityThreshold = (changed.insanityThreshold ?? 5) + 2;
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: changed.location,
            text: `MOOR-FORGED NERVE: After enduring nights of tolling iron bells and barrow mist in ${locLabel(state, changed.location)}, ${changed.name} refuses to flinch at the dark—developing Unbreakable Resolve!`,
            involvedIds: [changed.id],
          });
        } else if (!existingTraits.includes('survivors_instinct')) {
          changed.evolvingTraits = [...existingTraits, 'survivors_instinct'];
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: changed.location,
            text: `HAUNTED VIGILANCE: Sleepless nights listening to phantom echoes across ${locLabel(state, changed.location)} sharpen ${changed.name}’s hair-trigger reflexes—developing Survivor’s Instinct!`,
            involvedIds: [changed.id],
          });
        }
      }
    } else {
      sys.moorBellLoc = null;
    }

    // (3) Crypt Raiding in Iron Mausoleum ('cornucopia') or Overgrown Barrow Fields ('field')
    const cryptCandidates = living.filter((t) => {
      if (!t.alive || (t.location !== 'cornucopia' && t.location !== 'field')) return false;
      return !ensureTributeBiome(t).moorCryptRaided;
    });
    if (cryptCandidates.length > 0 && rng() < (isNight ? 0.36 : 0.46)) {
      const raider = pick(cryptCandidates, rng);
      const rbs = ensureTributeBiome(raider);
      rbs.moorCryptRaided = true;
      const rp = getPronouns(raider);
      const hasWard = Boolean(raider.hasWardingCharm || raider.biomeCraftedPerk === 'hazard_ward');
      const lootRoll = rng();
      const curArmorTier = raider.armorId ? ARMORS[raider.armorId]?.tier ?? 0 : 0;
      const curWeaponTier = WEAPONS[raider.weaponId]?.tier ?? 0;
      let lootDesc = 'a rusted iron offering box of bandages and dried rations';
      let foundFreshWard = false;
      if (!hasWard && lootRoll < 0.3) {
        raider.hasWardingCharm = true;
        foundFreshWard = true;
        lootDesc = 'a tarnished Warding Iron Charm (shields against Barrow Fog, Bell Echoes & dread)';
      } else if (lootRoll < 0.56 && curArmorTier < 4 && ARMORS.moor_crypt_plate) {
        raider.armorId = 'moor_crypt_plate';
        lootDesc = `ancient Tier-4 ${ARMORS.moor_crypt_plate.name}`;
      } else if (lootRoll < 0.82 && curWeaponTier < 4) {
        const cryptWeapons = ['grave_scythe', 'thornwood_longbow', 'silver_rapier', 'lantern_flail'];
        const chosenW = pick(cryptWeapons, rng);
        if (WEAPONS[chosenW] && WEAPONS[chosenW].tier > curWeaponTier) {
          raider.weaponId = chosenW;
          lootDesc = `a buried ${WEAPONS[chosenW].name}`;
        } else {
          raider.antipsychotics = (raider.antipsychotics ?? 0) + 1;
          raider.bandages = (raider.bandages ?? 0) + 1;
          lootDesc = 'sealed apothecary vials (bandages & antipsychotics)';
        }
      } else {
        raider.bandages = (raider.bandages ?? 0) + 1;
        raider.treatedFood = Math.min(8, (raider.treatedFood ?? 0) + 2);
      }

      if (!hasWard && !foundFreshWard) {
        addInsanity(raider, 15);
      }
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: raider.location,
        text: hasWard || foundFreshWard
          ? `CRYPT RAIDED: Prying back a cracked stone sarcophagus in ${locLabel(state, raider.location)}, ${raider.name} claims ${lootDesc} while cold iron seals off the grave-chill!`
          : `CRYPT RAIDED: Prying back a sealed sarcophagus in ${locLabel(state, raider.location)}, ${raider.name} claims ${lootDesc}—though an icy grave-chill rattles ${rp.poss} nerves!`,
        involvedIds: [raider.id],
      });
    }

    // (4) Warding Iron Charm Camp Calming (Day or Night)
    if (rng() < 0.36) {
      const wardHolders = living.filter(
        (t) => t.alive && (t.hasWardingCharm || t.biomeCraftedPerk === 'hazard_ward') && t.teamId
      );
      for (const holder of wardHolders) {
        const shakenAlly = living.find(
          (a) =>
            a.alive &&
            a.id !== holder.id &&
            a.teamId === holder.teamId &&
            a.location === holder.location &&
            (a.insanityPoints ?? 0) >= 1
        );
        if (shakenAlly) {
          addSanity(shakenAlly, 16);
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: holder.location,
            text: `WARDING CHARM SOLACE: At camp in ${locLabel(state, holder.location)}, ${holder.name} hangs ${getPronouns(holder).poss} cold Warding Iron Charm beside ${shakenAlly.name}, easing ${getPronouns(shakenAlly).poss} haunted dread.`,
            involvedIds: [holder.id, shakenAlly.id],
          });
          break;
        }
      }
    }
  }

  // --- 39C. ABANDONED SUBWAY NETWORK — Tunnel Blackouts, Ghost Express, 600V Third Rail & Conductor Cabs ---
  if (biomeId === 'abandoned_subway') {
    // (1) Emergency Lighting vs. Total Tunnel Blackout
    sys.subwayBlackout = isNight ? rng() < 0.62 : rng() < 0.28;
    if (sys.subwayBlackout) {
      const tunnelTributes = living.filter((t) => t.alive && t.location !== 'cornucopia');
      if (tunnelTributes.length > 0 && rng() < 0.48) {
        const walker = pick(tunnelTributes, rng);
        const wbs = ensureTributeBiome(walker);
        const wp = getPronouns(walker);
        const hasLightOrKit = Boolean(
          wbs.subwayHasFlare || walker.hasBiomeCraftedItem || walker.biomeCraftedPerk === 'hazard_ward'
        );
        if (hasLightOrKit) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: walker.location,
            text: wbs.subwayHasFlare
              ? `TOTAL TUNNEL BLACKOUT: Emergency lamps cut out across ${locLabel(state, walker.location)}, but ${walker.name} strikes a red Rail Flare to navigate the collapsed sleepers safely!`
              : `TOTAL TUNNEL BLACKOUT: Pitch darkness swallows ${locLabel(state, walker.location)}, yet ${walker.name}’s Transit Insulator Kit keeps ${wp.obj} grounded past rotten steel grates.`,
            involvedIds: [walker.id],
          });
        } else if (rng() < 0.45) {
          injureSimpleCb(walker, 'tunnel grate ankle twist');
          addInsanity(walker, 12);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: walker.location,
            text: `TOTAL TUNNEL BLACKOUT! Fluorescent lights die across ${locLabel(state, walker.location)}—stumbling blind over jagged rail ties, ${walker.name} twists ${wp.poss} ankle on a broken drainage grate!`,
            involvedIds: [walker.id],
          });
        } else {
          addInsanity(walker, 14);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: walker.location,
            text: `TOTAL TUNNEL BLACKOUT! Emergency lamps flicker out across ${locLabel(state, walker.location)}, leaving ${walker.name} listening to echoing footsteps in the pitch dark.`,
            involvedIds: [walker.id],
          });
        }
      }
    }

    // (2) Live 600-Volt Third Rail & Trackside Junction Switches on Express Tracks ('field')
    if (rng() < 0.35) {
      sys.subwayThirdRailLive = !sys.subwayThirdRailLive;
    }
    const switchOperators = living.filter(
      (t) =>
        t.alive &&
        (t.location === 'field' || t.location === 'cornucopia') &&
        (t.int >= 2 || t.hasBiomeCraftedItem || t.biomeCraftedPerk === 'hazard_ward')
    );
    let railHandled = false;
    if (switchOperators.length > 0 && rng() < 0.46) {
      const op = pick(switchOperators, rng);
      const opP = getPronouns(op);
      const rivalsOnTracks = living.filter(
        (r) =>
          r.alive &&
          r.location === 'field' &&
          r.id !== op.id &&
          (!op.teamId || r.teamId !== op.teamId)
      );
      if (!sys.subwayThirdRailLive && rivalsOnTracks.length > 0) {
        sys.subwayThirdRailLive = true;
        railHandled = true;
        const vic = pick(rivalsOnTracks, rng);
        const insulated = Boolean(
          vic.hasBiomeCraftedItem ||
            vic.biomeCraftedPerk === 'hazard_ward' ||
            vic.armorId === 'sub_hazmat_suit'
        );
        if (insulated) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'field',
            text: `JUNCTION BREAKER THROWN! ${op.name} slams the 600-volt substation lever ON to trap ${vic.name} on the Express Tracks, but ${vic.name}’s insulated gear grounds the blue arc harmlessly!`,
            involvedIds: [op.id, vic.id],
          });
        } else {
          injureSimpleCb(vic, 'third-rail electrical burn');
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'field',
            text: `JUNCTION BREAKER SABOTAGE! ${op.name} throws the substation lever ON across the Express Tracks—600-volt lightning arcs across the railbed and sears ${vic.name}!`,
            involvedIds: [op.id, vic.id],
          });
        }
      } else if (sys.subwayThirdRailLive && op.location === 'field') {
        sys.subwayThirdRailLive = false;
        railHandled = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'field',
          text: `THIRD RAIL DE-ENERGIZED: Using a trackside junction box in ${locLabel(state, 'field')}, ${op.name} kills the 600-volt current so ${opP.subj} can cross the Express Tracks safely.`,
          involvedIds: [op.id],
        });
      }
    }
    if (!railHandled && sys.subwayThirdRailLive) {
      const exposedTracks = living.filter(
        (t) =>
          t.alive &&
          t.location === 'field' &&
          !t.hasBiomeCraftedItem &&
          t.biomeCraftedPerk !== 'hazard_ward' &&
          t.armorId !== 'sub_hazmat_suit'
      );
      if (exposedTracks.length > 0 && rng() < 0.3) {
        const zapped = pick(exposedTracks, rng);
        injureSimpleCb(zapped, 'third-rail electrical burn');
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'field',
          text: `600-VOLT THIRD RAIL! A stray blue arc snaps off the live steel rail in ${locLabel(state, 'field')}, scorching ${zapped.name} across a wet puddle!`,
          involvedIds: [zapped.id],
        });
      }
    }

    // (3) Ghost Express Train Schedule (Tracked on Live Arena Map across 'field' or 'forest')
    const expressRuns = rng() < (isNight ? 0.58 : 0.44);
    sys.subwayGhostExpressLoc = expressRuns ? pick(['field', 'forest'] as LocationId[], rng) : null;
    if (sys.subwayGhostExpressLoc) {
      const onRail = living.filter((t) => t.alive && t.location === sys.subwayGhostExpressLoc);
      if (onRail.length > 0 && rng() < 0.65) {
        const runner = pick(onRail, rng);
        const rbs = ensureTributeBiome(runner);
        const rp = getPronouns(runner);
        const dodged =
          runner.dex >= 1 || Boolean(rbs.subwayTransitMap) || (runner.dex >= 0 && rng() < 0.58);
        if (dodged) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.subwayGhostExpressLoc,
            text: rbs.subwayTransitMap
              ? `GHOST EXPRESS ROARS PAST! Consulting ${rp.poss} laminated Transit Map, ${runner.name} ducks into a recessed maintenance alcove in ${locLabel(state, sys.subwayGhostExpressLoc)} seconds before the driverless train screams past!`
              : `GHOST EXPRESS ROARS PAST! Blinding headlights tear through ${locLabel(state, sys.subwayGhostExpressLoc)}, and ${runner.name} dives flat into a tiled maintenance alcove inches clear of the rusted steel cars!`,
            involvedIds: [runner.id],
          });
        } else if (runner.criticalInjuries.length > 0 && runner.dex <= -1 && rng() < 0.35) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.subwayGhostExpressLoc,
            text: `GHOST EXPRESS COLLISION! Already critically injured, ${runner.name} cannot reach the maintenance alcove in ${locLabel(state, sys.subwayGhostExpressLoc)} in time and is obliterated by the screeching driverless train!`,
            involvedIds: [runner.id],
            diedIds: [runner.id],
          });
          killTributeCb(runner, 'the runaway Ghost Express train', null, logs);
        } else {
          injureSimpleCb(runner, 'subway alcove impact bruising');
          addInsanity(runner, 12);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.subwayGhostExpressLoc,
            text: `GHOST EXPRESS NEAR-MISS! Caught on the railbed of ${locLabel(state, sys.subwayGhostExpressLoc)}, ${runner.name} throws ${rp.refl} sideways into a concrete pillar as the roaring train clips ${rp.poss} shoulder!`,
            involvedIds: [runner.id],
          });
        }
      }
    }

    // (4) Conductor Cab & Token Booth Scavenging (flares, transit maps, rations, smart metro gear)
    const aliveSubway = living.filter((t) => t.alive);
    if (aliveSubway.length > 0 && rng() < 0.5) {
      const underArmed = aliveSubway.filter((t) => (WEAPONS[t.weaponId]?.tier ?? 0) <= 2);
      const scav =
        underArmed.length > 0 && rng() < 0.45 ? pick(underArmed, rng) : pick(aliveSubway, rng);
      const sbs = ensureTributeBiome(scav);
      const spotName =
        scav.location === 'forest' || scav.location === 'field'
          ? 'a derailed conductor cab'
          : 'a shattered transit token booth';
      const curArmorTier = scav.armorId ? ARMORS[scav.armorId]?.tier ?? 0 : 0;
      const curWeaponTier = WEAPONS[scav.weaponId]?.tier ?? 0;
      const roll = rng();
      if (curWeaponTier <= 2 && roll < 0.36) {
        const metroWeapons = ['sub_sledgehammer', 'sub_flare_pistol', 'sub_rivet_gun', 'sub_third_rail_rod'];
        const wId = pick(metroWeapons, rng);
        if (WEAPONS[wId]) {
          scav.weaponId = wId;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: scav.location,
            text: `METRO TOOL CACHE: Ransacking ${spotName} in ${locLabel(state, scav.location)}, ${scav.name} upgrades to a ${WEAPONS[wId].name}!`,
            involvedIds: [scav.id],
          });
        }
      } else if (!sbs.subwayHasFlare && roll < 0.56) {
        sbs.subwayHasFlare = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: scav.location,
          text: `CONDUCTOR CAB SALVAGE: Prying open ${spotName} in ${locLabel(state, scav.location)}, ${scav.name} recovers a pack of red Emergency Rail Flares (blackout safety & ambush edge)!`,
          involvedIds: [scav.id],
        });
      } else if (!sbs.subwayTransitMap && roll < 0.72) {
        sbs.subwayTransitMap = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: scav.location,
          text: `TRANSIT MAP FOUND: Inside ${spotName} in ${locLabel(state, scav.location)}, ${scav.name} unfolds a laminated Subway Maintenance Map marking safe Ghost Express alcoves!`,
          involvedIds: [scav.id],
        });
      } else if (curArmorTier < 4 && roll < 0.84 && ARMORS.sub_hazmat_suit) {
        scav.armorId = 'sub_hazmat_suit';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: scav.location,
          text: `METRO LOCKER FIND: Breaking a rusted padlock inside ${spotName} in ${locLabel(state, scav.location)}, ${scav.name} suits up in a heavy Tier-4 ${ARMORS.sub_hazmat_suit.name}!`,
          involvedIds: [scav.id],
        });
      } else {
        scav.treatedFood = Math.min(8, (scav.treatedFood ?? 0) + 2);
        scav.treatedWater = Math.min(2, (scav.treatedWater ?? 0) + 1);
        scav.bandages = (scav.bandages ?? 0) + 1;
        scav.antibiotics = (scav.antibiotics ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: scav.location,
          text: `EMERGENCY KIT: Inside ${spotName} in ${locLabel(state, scav.location)}, ${scav.name} salvages a transit trauma kit (bandages & antibiotics) along with sealed rations and bottled water.`,
          involvedIds: [scav.id],
        });
      }
    }
  }

  // --- 40. ABANDONED WATERPARK & PIER — Day/Night Power Rhythm, Adjacent Captain-Shark Patrol, Sabotage & Arcade Prizes ---
  if (biomeId === 'abandoned_waterpark') {
    sys.waterparkPowerSabotaged = false;
    sys.waterparkSabotagedLoc = null;

    // (1) True Day vs. Night Backup Generator Rhythm
    sys.waterparkPowerOn = rng() < (isNight ? 0.72 : 0.24);

    // (2) Adjacent-Sector Patrol for Captain-Shark Animatronic (no cross-map teleporting!)
    const waterparkNeighbors: Record<LocationId, LocationId[]> = {
      cornucopia: ['forest', 'field', 'lake'],
      forest: ['cornucopia', 'field'],
      field: ['cornucopia', 'forest', 'lake'],
      lake: ['cornucopia', 'field'],
    };
    const prevBotLoc: LocationId = sys.animatronicLocation ?? pick(OUTER_LOCATIONS, rng);
    const nextChoices = waterparkNeighbors[prevBotLoc];
    const occupiedNeighbors = nextChoices.filter((loc) =>
      living.some((t) => t.alive && t.location === loc)
    );
    sys.animatronicLocation =
      sys.waterparkPowerOn && isNight && occupiedNeighbors.length > 0 && rng() < 0.55
        ? pick(occupiedNeighbors, rng)
        : pick(nextChoices, rng);

    // (3) Daytime-favored Arcade & Boardwalk Scavenging + Real Prize Redemption (with Jackpot Bell Risk!)
    const scavengeChance = isNight ? 0.36 : 0.62;
    if (living.length > 0 && rng() < scavengeChance) {
      const winner = pick(living, rng);
      const bs = ensureTributeBiome(winner);
      const wp = getPronouns(winner);
      bs.arcadeTokens = (bs.arcadeTokens ?? 0) + 2;
      if (bs.arcadeTokens >= 4) {
        bs.arcadeTokens -= 4;
        winner.donationFund += 60;
        const curWeaponTier = WEAPONS[winner.weaponId]?.tier ?? 0;
        let prizeLabel = 'bandages, antibiotics, and sealed boardwalk snacks';
        if (!winner.hasBiomeCraftedItem) {
          winner.hasBiomeCraftedItem = true;
          winner.biomeCraftedPerk = 'hazard_ward';
          prizeLabel = 'a Rubber-Soled Pier Electrician Kit (animatronic & ride-voltage sabotage)';
        } else if (curWeaponTier < 3 && WEAPONS.park_ticket_harpoon && rng() < 0.55) {
          winner.weaponId = 'park_ticket_harpoon';
          prizeLabel = `a ${WEAPONS.park_ticket_harpoon.name} (Tier 3)`;
        } else {
          winner.bandages = (winner.bandages ?? 0) + 1;
          winner.antibiotics = (winner.antibiotics ?? 0) + 1;
          winner.treatedFood = Math.min(8, (winner.treatedFood ?? 0) + 2);
          winner.treatedWater = Math.min(2, (winner.treatedWater ?? 0) + 1);
        }
        const drewShark = rng() < 0.45;
        if (drewShark) {
          sys.animatronicLocation = winner.location;
        }
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: winner.location,
          text: drewShark
            ? `ARCADE JACKPOT! ${winner.name} feeds 4 Arcade Tokens into a sputtering prize booth in ${locLabel(state, winner.location)}, dispensing ${prizeLabel} + sponsor funds—but blaring jackpot bells draw Captain-Shark Bot straight toward ${wp.poss} sector!`
            : `ARCADE REDEMPTION! ${winner.name} cashes 4 Arcade Tokens at a sparking prize counter in ${locLabel(state, winner.location)}, claiming ${prizeLabel} + sponsor funds!`,
          involvedIds: [winner.id],
        });
      } else {
        let extraNote = '';
        if (!isNight && rng() < 0.36) {
          if (rng() < 0.5) {
            winner.bandages = (winner.bandages ?? 0) + 1;
            extraNote = ' and a dry lifeguard first-aid bandage roll';
          } else {
            winner.treatedWater = Math.min(2, (winner.treatedWater ?? 0) + 0.5);
            extraNote = ' and sealed concession-stand water bottles';
          }
        }
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: winner.location,
          text: `${winner.name} scoops clinking brass Arcade Tokens (${bs.arcadeTokens}/4)${extraNote} from a sun-bleached arcade booth in ${locLabel(state, winner.location)}.`,
          involvedIds: [winner.id],
        });
      }
    }

    // (4) Security Booth Camera Hub: high-INT / observant tributes track Captain-Shark & strip camouflage from rivals!
    // Runs BEFORE animatronic clashes so waking CCTV immediately warns the operator & team this same phase!
    for (const t of living) {
      if ((t.biomeState?.waterparkCameraIntelTurns ?? 0) > 0) {
        t.biomeState!.waterparkCameraIntelTurns = Math.max(0, (t.biomeState!.waterparkCameraIntelTurns ?? 0) - 1);
      }
    }
    sys.waterparkCameraHubActive = false;
    sys.waterparkCameraHubOperatorId = null;
    const camCandidates = getLiving(state).filter(
      (t) => (t.int >= 2 || t.hasBiomeCraftedItem) && (t.location === 'cornucopia' || t.location === 'field')
    );
    if (camCandidates.length > 0 && rng() < (sys.waterparkPowerOn ? 0.44 : 0.26)) {
      const op = pick(camCandidates, rng);
      sys.waterparkCameraHubActive = true;
      sys.waterparkCameraHubOperatorId = op.id;
      ensureTributeBiome(op).waterparkCameraIntelTurns = 2;
      const hiddenTargets = getLiving(state).filter(
        (r) => r.id !== op.id && (!op.teamId || r.teamId !== op.teamId) && r.isCamouflaged
      );
      const otherSectorRivals = getLiving(state).filter(
        (r) => r.id !== op.id && r.location !== op.location && (!op.teamId || r.teamId !== op.teamId)
      );
      const exposedRival =
        hiddenTargets.length > 0
          ? pick(hiddenTargets, rng)
          : otherSectorRivals.length > 0
          ? pick(otherSectorRivals, rng)
          : null;
      if (exposedRival) {
        exposedRival.isCamouflaged = false;
      }
      // Offensive CCTV trick: remotely trigger a distant ride/arcade calliope noisemaker to lure Captain-Shark Bot into a rival's sector!
      const lureRival =
        otherSectorRivals.length > 0 && sys.waterparkPowerOn && (op.int >= 2 || op.hasBiomeCraftedItem) && rng() < 0.48
          ? pick(otherSectorRivals, rng)
          : null;
      if (lureRival) {
        sys.animatronicLocation = lureRival.location;
        addPopularity(op, 0.8);
      }
      const sharkLocText = sys.animatronicLocation ? locLabel(state, sys.animatronicLocation) : 'the boardwalk';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: op.location,
        text: lureRival
          ? `CCTV NOISEMAKER LURE! From the Security Booth console in ${locLabel(state, op.location)}, ${op.name} tracks ${lureRival.name} on the monitors and blasts a remote arcade calliope speaker in ${locLabel(state, lureRival.location)} — luring Captain-Shark Bot straight toward ${lureRival.name} (+1.1 tactical intel)!`
          : exposedRival
          ? `SECURITY BOOTH CAMERA HUB! Patching auxiliary juice into the cracked CCTV bank in ${locLabel(state, op.location)}, ${op.name} tracks Captain-Shark Bot across ${sharkLocText} and catches ${exposedRival.name}’s silhouette hiding in ${locLabel(state, exposedRival.location)} — stripping ${getPronouns(exposedRival).poss} cover (+1.1 tactical intel)!`
          : `SECURITY BOOTH CAMERA HUB! ${op.name} wakes the dusty CCTV monitors in ${locLabel(state, op.location)}, mapping Captain-Shark Bot’s patrol through ${sharkLocText} and locking down tactical sightlines (+1.1 combat intel)!`,
        involvedIds: lureRival ? [op.id, lureRival.id] : exposedRival ? [op.id, exposedRival.id] : [op.id],
      });
    }

    // (5) Wound-First Captain-Shark Animatronic Clashes & Electrician/INT Power Sabotage
    if (sys.waterparkPowerOn && sys.animatronicLocation) {
      const nearBot = living.filter((t) => t.alive && t.location === sys.animatronicLocation);
      const saboteur = nearBot.find(
        (t) => t.int >= 2 || t.hasBiomeCraftedItem || t.biomeCraftedPerk === 'hazard_ward'
      );
      if (saboteur && rng() < 0.52) {
        const sp = getPronouns(saboteur);
        const usedKit = Boolean(saboteur.hasBiomeCraftedItem || saboteur.biomeCraftedPerk === 'hazard_ward');
        sys.waterparkPowerSabotaged = true;
        sys.waterparkSabotagedLoc = sys.animatronicLocation;
        sys.waterparkPowerOn = false;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: sys.animatronicLocation,
          text: usedKit
            ? `POWER SABOTAGED! As calliope music blares in ${locLabel(state, sys.animatronicLocation)}, ${saboteur.name} uses ${sp.poss} Pier Electrician Kit to short-circuit Captain-Shark Bot’s junction box—killing power to the sector!`
            : `BREAKER TRIPPED! Spotting the sparking fuse panel in ${locLabel(state, sys.animatronicLocation)}, quick-thinking ${saboteur.name} yanks the main breaker and stalls Captain-Shark Bot dead in its tracks!`,
          involvedIds: [saboteur.id],
        });
      } else if (nearBot.length > 0 && rng() < (isNight ? 0.62 : 0.36)) {
        const target = pick(nearBot, rng);
        const tp = getPronouns(target);
        const hasCameraWarning =
          Boolean(sys.waterparkCameraHubActive) &&
          (target.id === sys.waterparkCameraHubOperatorId ||
            (target.biomeState?.waterparkCameraIntelTurns ?? 0) > 0 ||
            (target.teamId &&
              sys.waterparkCameraHubOperatorId &&
              state.tributes[sys.waterparkCameraHubOperatorId]?.teamId === target.teamId));
        if (hasCameraWarning) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.animatronicLocation,
            text: `CAMERA HUB EARLY WARNING: Tracking Captain-Shark Bot’s glowing eyes across the Security Booth monitors, ${target.name} slips cleanly out of ${locLabel(state, sys.animatronicLocation)} seconds before the animatronic lunges past!`,
            involvedIds: [target.id],
          });
        } else if (target.str + target.dex >= 2 || (target.dex >= 1 && rng() < 0.45)) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.animatronicLocation,
            text: `POWER SURGE: Calliope music blares as the Haywire Captain-Shark Animatronic lunges through ${locLabel(state, sys.animatronicLocation)}, but ${target.name} jams its steel jaws with scrap rebar and bolts clear!`,
            involvedIds: [target.id],
          });
        } else if (target.criticalInjuries.length > 0 && target.str + target.dex <= 0 && rng() < 0.4) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.animatronicLocation,
            text: `POWER SURGE! Already wounded and cornered beneath flaring neon in ${locLabel(state, sys.animatronicLocation)}, ${target.name} is crushed by the Haywire Captain-Shark Animatronic!`,
            involvedIds: [target.id],
            diedIds: [target.id],
          });
          killTributeCb(target, 'the Haywire Captain-Shark Animatronic', null, logs);
        } else {
          injureSimpleCb(target, 'hydraulic claw laceration');
          addInsanity(target, 14);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.animatronicLocation,
            text: `ANIMATRONIC AMBUSH! Neon arches flare across ${locLabel(state, sys.animatronicLocation)} as Captain-Shark Bot slashes ${target.name} with its rusted hydraulic claw before ${tp.subj} scrambles down a dry slide trough!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // --- 40b. FREDDY'S AFTER-HOURS PIZZERIA (FNAF-INSPIRED) ---
  if (biomeId === 'fnaf_pizzeria') {
    const fnafLocLogs: Record<LocationId, LogEntry[]> = {
      cornucopia: logs,
      forest: logs,
      field: logs,
      lake: logs,
    };
    runFnafPhaseTick(state, isNight, fnafLocLogs, logs, {
      kill: (victim, cause, killerId) => killTributeCb(victim, cause, killerId, logs),
      injure: (victim, _kind, makeText, loc, sourceLabel) => {
        injureSimpleCb(victim, sourceLabel ?? 'animatronic strike');
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc ?? victim.location,
          involvedIds: [victim.id],
          text: makeText('shoulder'),
        });
      },
      makeEntryId,
      rng,
    });
  }

  // --- 40c. 10TH & 50TH CLASSIC HUNGER GAMES BIOMES ---
  if (biomeId === 'tenth_hunger_games' || biomeId === 'fiftieth_hunger_games') {
    const hgLogs = processClassicHungerGamesPhase(
      state,
      isNight ? 'night' : 'day',
      dayNumber,
      rng,
      makeEntryId,
      (v, cause, killerId, targetLogs) => killTributeCb(v, cause, killerId ?? null, targetLogs ?? logs),
      applyCriticalInjuryCb
    );
    if (hgLogs.length > 0) logs.push(...hgLogs);
  }

  // --- 40d. WILLY WONKA'S CHOCOLATE FACTORY ---
  if (biomeId === 'willy_wonka_factory') {
    processWonkaFactoryPhase(
      state,
      isNight,
      dayNumber,
      logs,
      rng,
      makeEntryId,
      (v, cause, killerId) => killTributeCb(v, cause, killerId ?? null, logs),
      (v, inj, tLogs) => {
        if (applyCriticalInjuryCb) {
          applyCriticalInjuryCb(v, inj, tLogs);
        } else {
          v.criticalInjuries.push(inj);
        }
      },
      addSanity,
      addInsanity
    );
    for (const t of living) refreshTributeBiomeTags(t);
  }

  // --- 40e. THE SHIFTING LABYRINTH ---
  if (biomeId === 'labyrinth_maze') {
    runLabyrinthPhaseTick(state, isNight, dayNumber, logs, {
      makeEntryId,
      killTribute: (v, cause, killerId) => killTributeCb(v, cause, killerId ?? null, logs),
      injureSimple: (v, kind) => injureSimpleCb(v, kind),
      addInsanity,
      addPopularity,
      rng,
    });
    for (const t of living) refreshTributeBiomeTags(t);
  }

  // --- 41. ALCATRAZ ISLAND PENITENTIARY — Yard Time vs Lights-Out, Outdoor Searchlights, Cellblock Lockdowns, Solitary & Escape Rafts ---
  if (biomeId === 'alcatraz_prison') {
    // Clear previous phase's searchlight illumination and 1-turn cellblock lockdown pins
    for (const t of living) {
      if (t.biomeState?.alcatrazIlluminated) t.biomeState.alcatrazIlluminated = false;
      if (t.biomeState?.alcatrazLockedDownLoc) t.biomeState.alcatrazLockedDownLoc = null;
    }

    const isStormyOrNight = isNight || Boolean(state.isThunderstormPhase);
    const isFoggy = Boolean(state.isFoggy);
    const outdoorSectors: LocationId[] = ['field', 'lake'];
    sys.alcatrazSearchlightsSabotaged = false;

    // (0) High-INT / Contraband Lockpick Watchtower Searchlight Sabotage (knocks out spotlights for this night!)
    if (isStormyOrNight) {
      const saboteurs = living.filter(
        (t) =>
          (t.int >= 3 || t.hasBiomeCraftedItem) &&
          (t.location === 'cornucopia' || t.location === 'field')
      );
      if (saboteurs.length > 0 && rng() < 0.28) {
        const sab = pick(saboteurs, rng);
        sys.alcatrazSearchlightsSabotaged = true;
        sys.searchlightLocation = undefined;
        addPopularity(sab, 0.9);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: sab.location,
          text: `WATCHTOWER SEARCHLIGHT SABOTAGE! ${sab.name} cracks the perimeter junction box in ${locLabel(state, sab.location)}${sab.hasBiomeCraftedItem ? ' with a Contraband Lockpick' : ''} and kills the Alcatraz watchtower spotlights for the night—plunging the Rec Yard and Bay Cliffs into breakout-friendly darkness!`,
          involvedIds: [sab.id],
        });
      }
    }

    // (1) Watchtower Searchlights: strictly Lights-Out (nighttime) or heavy bay storms across outdoor Rec Yard & Bay Cliffs
    if (isStormyOrNight && !sys.alcatrazSearchlightsSabotaged) {
      sys.searchlightLocation = pick(outdoorSectors, rng);
      const exposed = living.filter((t) => t.location === sys.searchlightLocation);
      const searchlightChance = isNight ? 0.64 : 0.42;

      if (exposed.length > 0 && rng() < searchlightChance) {
        const spotted = pick(exposed, rng);
        const sp = getPronouns(spotted);
        const sbs = ensureTributeBiome(spotted);
        const hasBallisticVest = spotted.armorId === 'alc_riot_vest';
        const hasAnyArmor = Boolean(spotted.armorId && spotted.armorId !== 'none');
        const hasCompletedRaft = (sbs.escapeRaftParts ?? 0) >= 3;
        const nearbyRivals = exposed.filter(
          (other) => other.id !== spotted.id && (!spotted.teamId || other.teamId !== spotted.teamId)
        );
        const dodgedCleanly =
          spotted.dex >= 8 || (spotted.dex >= 6 && rng() < 0.42) || (spotted.dex >= 4 && rng() < 0.16);

        if (isFoggy) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.searchlightLocation,
            text: `WATCHTOWER SPOTLIGHT sweeps ${locLabel(state, sys.searchlightLocation)}, but thick San Francisco Bay fog diffuses the beam—letting ${spotted.name} slip unseen beneath the razor wire!`,
            involvedIds: [spotted.id],
          });
        } else if (hasCompletedRaft && (sys.searchlightLocation === 'lake' || sys.searchlightLocation === 'field')) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.searchlightLocation,
            text: `WATCHTOWER SPOTLIGHT rakes across ${locLabel(state, sys.searchlightLocation)} — ${spotted.name} slips into the misty shoreline surf behind ${sp.poss} Raincoat Escape Raft before guard turrets can track!`,
            involvedIds: [spotted.id],
          });
        } else if (dodgedCleanly) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.searchlightLocation,
            text: `WATCHTOWER SPOTLIGHT sweeps across ${locLabel(state, sys.searchlightLocation)} — ${spotted.name} rolls cleanly behind a concrete retaining wall before automated turrets lock on!`,
            involvedIds: [spotted.id],
          });
        } else if (hasBallisticVest) {
          sbs.alcatrazIlluminated = true;
          addInsanity(spotted, 8);
          const rivalNote =
            nearbyRivals.length > 0
              ? ` The blinding beam illuminates ${spotted.name} for nearby rival ${nearbyRivals[0].name}!`
              : '';
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.searchlightLocation,
            text: `WATCHTOWER TURRET BURST! Searchlights pin ${spotted.name} in ${locLabel(state, sys.searchlightLocation)}, but ${sp.poss} Alcatraz Guard Ballistic Vest absorbs the ricocheting rounds as ${sp.subj} dives for cover.${rivalNote}`,
            involvedIds: nearbyRivals.length > 0 ? [spotted.id, nearbyRivals[0].id] : [spotted.id],
          });
        } else if (
          isNight &&
          spotted.criticalInjuries.length > 0 &&
          !hasAnyArmor &&
          rng() < 0.44
        ) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.searchlightLocation,
            text: `LIGHTS-OUT LOCKDOWN SIREN! Already critically wounded and unarmored, ${spotted.name} is pinned in the clear night glare of ${locLabel(state, sys.searchlightLocation)} and cut down by Watchtower Turret fire!`,
            involvedIds: [spotted.id],
            diedIds: [spotted.id],
          });
          killTributeCb(spotted, 'an Alcatraz Watchtower Turret', null, logs);
        } else if (rng() < 0.56) {
          sbs.alcatrazIlluminated = true;
          injureSimpleCb(spotted, 'watchtower turret graze');
          addInsanity(spotted, 11);
          const rivalNote =
            nearbyRivals.length > 0
              ? ` Caught lit up in the glare, ${spotted.name} is left wide open to ${nearbyRivals[0].name}!`
              : '';
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.searchlightLocation,
            text: `WATCHTOWER CROSSFIRE! A blazing spotlight traps ${spotted.name} in ${locLabel(state, sys.searchlightLocation)}—automated turret rounds tear a critical graze across ${sp.poss} arm before ${sp.subj} scrambles behind concrete cover.${rivalNote}`,
            involvedIds: nearbyRivals.length > 0 ? [spotted.id, nearbyRivals[0].id] : [spotted.id],
          });
        } else {
          sbs.alcatrazIlluminated = true;
          addInsanity(spotted, 10);
          const rivalNote =
            nearbyRivals.length > 0
              ? ` Nearby rival ${nearbyRivals[0].name} clocks ${sp.poss} illuminated silhouette in the glare!`
              : '';
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.searchlightLocation,
            text: `A Watchtower Searchlight pins ${spotted.name} in ${locLabel(state, sys.searchlightLocation)}, exposing ${sp.poss} position during a frantic sprint out of the firing lane!${rivalNote}`,
            involvedIds: nearbyRivals.length > 0 ? [spotted.id, nearbyRivals[0].id] : [spotted.id],
          });
        }
      }
    } else {
      sys.searchlightLocation = undefined;
    }

    // (2) Indoor Cellblock Lockdowns (Main Cellhouse & Cellblock D) — pins unequipped inmates for 1 turn!
    const indoorLiving = living.filter(
      (t) => t.alive && (t.location === 'cornucopia' || t.location === 'forest')
    );
    const lockdownChance = isNight ? 0.48 : 0.14;
    if (indoorLiving.length > 0 && rng() < lockdownChance) {
      const trapped = pick(indoorLiving, rng);
      const tp = getPronouns(trapped);
      if (trapped.hasBiomeCraftedItem) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: trapped.location,
          text: `CELLBLOCK LOCKDOWN! Heavy steel cell bars slam shut around ${trapped.name} in ${locLabel(state, trapped.location)}, but ${tp.subj} deftly picks the electronic latch with ${tp.poss} Contraband Lockpick and slips free!`,
          involvedIds: [trapped.id],
        });
      } else {
        const tbs = ensureTributeBiome(trapped);
        tbs.alcatrazLockedDownLoc = trapped.location;
        addInsanity(trapped, isNight ? 13 : 8);
        if (trapped.treatedFood > 0) {
          trapped.treatedFood = Math.max(0, Math.round((trapped.treatedFood - 0.5) * 10) / 10);
        }
        const scraped = isNight && rng() < 0.24;
        if (scraped) {
          injureSimpleCb(trapped, 'jagged cell-vent laceration');
        }
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: trapped.location,
          text: isNight
            ? `LIGHTS-OUT CELLBLOCK LOCKDOWN! Slamming iron gates seal ${trapped.name} inside pitch-black ${locLabel(state, trapped.location)} for the night—pinning ${tp.obj} in the sector${scraped ? ' and slicing open a jagged vent laceration as ' + tp.subj + ' wrenches at a rusted grille' : ' as sirens echo through the steel tiers'}.`
            : `CELLBLOCK LOCKDOWN! Automated cell gates clang shut across ${locLabel(state, trapped.location)}, pinning ${trapped.name} inside the block and draining stamina.`,
          involvedIds: [trapped.id],
        });
      }
    }

    // (3) Nighttime Cellblock D Solitary Strain vs Main Cellhouse Riot-Squad Patrol
    if (isNight) {
      const cellblockDInmates = living.filter((t) => t.alive && t.location === 'forest');
      if (cellblockDInmates.length > 0 && rng() < 0.45) {
        const inmate = pick(cellblockDInmates, rng);
        const ibs = ensureTributeBiome(inmate);
        const ip = getPronouns(inmate);
        ibs.alcatrazSolitaryNights = (ibs.alcatrazSolitaryNights ?? 0) + 1;
        addInsanity(inmate, 14);
        if (
          ibs.alcatrazSolitaryNights >= 2 &&
          !(inmate.evolvingTraits ?? []).includes('survivors_instinct')
        ) {
          inmate.evolvingTraits = [...(inmate.evolvingTraits ?? []), 'survivors_instinct'];
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: 'forest',
            text: `STIR-CRAZY IN THE HOLE: After ${ibs.alcatrazSolitaryNights} freezing nights inside pitch-black Cellblock D & Utility Tunnels, claustrophobic paranoia sharpens ${inmate.name}’s survival edge—gaining Survivor’s Instinct as ${ip.poss} nerves fray!`,
            involvedIds: [inmate.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'forest',
            text: `LIGHTS-OUT SOLITARY: Freezing drafts and clanging echoes inside Cellblock D & Utility Tunnels gnaw at ${inmate.name}’s sanity in the pitch dark.`,
            involvedIds: [inmate.id],
          });
        }
      }

      // Main Cellhouse nighttime Armored Correctional Riot Squad patrol
      const cellhouseInmates = living.filter((t) => t.alive && t.location === 'cornucopia');
      if (cellhouseInmates.length > 0 && rng() < 0.32) {
        const target = pick(cellhouseInmates, rng);
        const tp = getPronouns(target);
        const hasRaft = (target.biomeState?.escapeRaftParts ?? 0) >= 3;
        if (hasRaft) {
          target.location = 'lake';
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'cornucopia',
            text: `RIOT SQUAD SWEEP! An Armored Correctional Riot Squad breaches Main Cellhouse & Armory, but ${target.name} slips through a storm-drain exit into the bay mist with ${tp.poss} Raincoat Escape Raft!`,
            involvedIds: [target.id],
          });
        } else if (target.dex >= 6 || target.hasBiomeCraftedItem) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'cornucopia',
            text: `RIOT SQUAD SWEEP! Boots thunder across the iron catwalks of Main Cellhouse & Armory, forcing ${target.name} to duck into an empty tier cell until the armored patrol passes.`,
            involvedIds: [target.id],
          });
        } else {
          injureSimpleCb(target, 'riot-baton fracture');
          addInsanity(target, 8);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: 'cornucopia',
            text: `RIOT SQUAD SWEEP! An Armored Correctional Riot Squad corners ${target.name} on the Main Cellhouse catwalks—cracking a heavy baton strike across ${tp.poss} arm before ${tp.subj} dives down a laundry stairwell!`,
            involvedIds: [target.id],
          });
        }
      }
    }

    // (4) Raincoat Escape Raft Salvaging (biases toward existing builders so 3/3 rafts realistically complete!)
    const raftFindChance = isNight ? 0.36 : 0.64;
    if (rng() < raftFindChance) {
      const existingBuilders = living.filter(
        (t) =>
          t.alive &&
          (t.biomeState?.escapeRaftParts ?? 0) > 0 &&
          (t.biomeState?.escapeRaftParts ?? 0) < 3
      );
      const preferredCrafters = living.filter(
        (t) =>
          t.alive &&
          (t.biomeState?.escapeRaftParts ?? 0) < 3 &&
          (t.location === 'forest' || t.location === 'lake')
      );
      const fallbackCrafters = living.filter(
        (t) => t.alive && (t.biomeState?.escapeRaftParts ?? 0) < 3
      );
      const pool =
        existingBuilders.length > 0 && rng() < 0.62
          ? existingBuilders
          : preferredCrafters.length > 0 && rng() < 0.78
          ? preferredCrafters
          : fallbackCrafters;
      if (pool.length > 0) {
        const crafter = pick(pool, rng);
        const bs = ensureTributeBiome(crafter);
        bs.escapeRaftParts = (bs.escapeRaftParts ?? 0) + 1;
        const whereFound =
          crafter.location === 'forest'
            ? 'a hollow Cellblock D utility vent'
            : crafter.location === 'lake'
            ? 'a driftwood cache beneath the Bay Cliffs dock'
            : !isNight
            ? 'the Recreation Yard contraband stash during Yard Time'
            : 'a loosened Cellhouse air-vent grille';
        const breakoutMode = state.config.alcatrazBreakoutMode ?? 'activated';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: crafter.location,
          text:
            bs.escapeRaftParts === 3
              ? `${crafter.name} finishes assembling all 3 Raincoat Escape Raft parts (3/3) from ${whereFound} — gaining immunity to bay riptides & gunboat swells, Riot-Squad evasion${breakoutMode !== 'off' ? ', and a daring chance to ESCAPE ALCATRAZ across San Francisco Bay!' : ', plus a one-time foggy-surf combat escape!'}`
              : `${crafter.name} stashes contraband Raincoat Escape Raft materials (${bs.escapeRaftParts}/3) salvaged from ${whereFound}.`,
          involvedIds: [crafter.id],
        });
      }
    }

    // (4B) ESCAPE THE ROCK CLIMAX — Rare Bay Breakout (~25% of games when enabled!)
    const alcatrazMode = state.config.alcatrazBreakoutMode ?? 'activated';
    if (alcatrazMode !== 'off' && dayNumber >= 3 && !state.gameOver) {
      const raftReady = getLiving(state).filter(
        (t) => (t.biomeState?.escapeRaftParts ?? 0) >= 3 && !t.biomeState?.alcatrazEscaped
      );
      if (raftReady.length > 0) {
        const leader = pick(raftReady, rng);
        const lp = getPronouns(leader);
        const lbs = ensureTributeBiome(leader);
        // Move toward shoreline first if indoors
        if (leader.location !== 'lake' && leader.location !== 'field') {
          if (rng() < 0.72) {
            leader.location = 'lake';
            if (leader.teamId && state.teams[leader.teamId]) {
              state.teams[leader.teamId].location = 'lake';
            }
            logs.push({
              id: makeEntryId(),
              category: 'movement',
              locationId: 'lake',
              text: `BREAKOUT STAGING: Clutching ${lp.poss} stitched 3/3 Raincoat Escape Raft, ${leader.name} slips through a storm-drain shaft down to ${locLabel(state, 'lake')}, waiting for a gap in the Coast Guard sweep!`,
              involvedIds: [leader.id],
            });
          }
        } else if (rng() < 0.65) {
          sys.alcatrazBreakoutAttemptCount = (sys.alcatrazBreakoutAttemptCount ?? 0) + 1;
          const launchLoc = leader.location;
          // Gather living teammates in the same sector (up to 3 total on raft)
          const sameSectorAllies = getLiving(state)
            .filter(
              (m) =>
                m.id !== leader.id &&
                m.location === launchLoc &&
                Boolean(leader.teamId && m.teamId === leader.teamId)
            )
            .slice(0, 2);
          const escapeParty = [leader, ...sameSectorAllies];
          const partyNames =
            escapeParty.length === 1
              ? leader.name
              : escapeParty.length === 2
              ? `${escapeParty[0].name} and ${escapeParty[1].name}`
              : `${escapeParty[0].name}, ${escapeParty[1].name}, and ${escapeParty[2].name}`;

          // Calibrated rare breakout odds (~25% of games end up seeing a successful breakout)
          const searchlightPenalty = sys.searchlightLocation === launchLoc ? -0.10 : 0;
          const sabotageBonus = sys.alcatrazSearchlightsSabotaged ? 0.12 : 0;
          const fogBonus = isFoggy ? 0.14 : 0;
          const lockpickBonus = leader.hasBiomeCraftedItem ? 0.05 : 0;
          const statBonus = Math.max(-0.04, Math.min(0.10, (leader.dex + leader.int - 3) * 0.025));
          const successChance = Math.max(
            0.10,
            Math.min(0.50, 0.25 + fogBonus + sabotageBonus + lockpickBonus + statBonus + searchlightPenalty)
          );

          if (rng() < successChance) {
            const escapedList = sys.alcatrazEscapedIds ?? (sys.alcatrazEscapedIds = []);
            const escapePhaseText = `${isNight ? 'Night' : 'Day'} ${dayNumber}`;
            for (const esc of escapeParty) {
              const ebs = ensureTributeBiome(esc);
              ebs.alcatrazEscaped = true;
              ebs.alcatrazEscapePhaseLabel = escapePhaseText;
              if (!escapedList.includes(esc.id)) escapedList.push(esc.id);
              addPopularity(esc, 3.0);
            }

            if (alcatrazMode === 'first_ends_game') {
              state.gameOver = true;
              state.victorIds = escapeParty.map((e) => e.id);
              state.victoryMessage =
                escapeParty.length === 1
                  ? `ALCATRAZ BREAKOUT VICTORY! ${leader.name} of District ${leader.district} braved the freezing San Francisco Bay currents on a Raincoat Escape Raft, slipped past the Coast Guard searchlights, and Escaped the Rock to claim immediate Victory!`
                  : `ALCATRAZ BREAKOUT VICTORY! ${partyNames} launched their Raincoat Escape Raft into the freezing bay mist, outran the Coast Guard searchlights, and Escaped the Rock together to claim immediate Victory!`;
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: launchLoc,
                text: `ESCAPE FROM ALCATRAZ! Under cover of crashing surf off ${locLabel(state, launchLoc)}, ${partyNames} paddle furiously past the sweeping watchtower beams and vanish into the San Francisco skyline — BREAKING OUT OF THE ROCK AND WINNING THE GAMES!`,
                involvedIds: escapeParty.map((e) => e.id),
                victorIds: escapeParty.map((e) => e.id),
              });
            } else {
              // 'activated' mode: escapers become additional victors while remaining inmates keep fighting!
              for (const esc of escapeParty) {
                if (esc.teamId && state.teams[esc.teamId]) {
                  const tm = state.teams[esc.teamId];
                  tm.memberIds = tm.memberIds.filter((id) => id !== esc.id);
                  if (tm.memberIds.length <= 1) {
                    const lastId = tm.memberIds[0];
                    if (lastId && state.tributes[lastId]) state.tributes[lastId].teamId = null;
                    delete state.teams[esc.teamId];
                  } else if (tm.leaderId === esc.id) {
                    tm.leaderId = tm.memberIds[0];
                  }
                  esc.teamId = null;
                }
                // Remove from active prison combat/hazards WITHOUT recording a death (restored at game end as additional victor!)
                esc.alive = false;
              }
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: launchLoc,
                text: `ESCAPE FROM ALCATRAZ! Defying the freezing bay riptides off ${locLabel(state, launchLoc)}, ${partyNames} paddle past the Coast Guard searchlights and reach the distant mainland! ${escapeParty.length === 1 ? `${leader.name} has` : `${partyNames} have`} Escaped the Rock and secured Victor status — while the sirens wail for the remaining inmates still trapped on Alcatraz!`,
                involvedIds: escapeParty.map((e) => e.id),
              });
            }
          } else {
            // Failed breakout: raft damaged, washed back ashore wounded/chilled
            lbs.escapeRaftParts = rng() < 0.55 ? 1 : 2;
            injureSimpleCb(leader, 'frostbite');
            addInsanity(leader, 10);
            leader.location = 'cornucopia';
            if (leader.teamId && state.teams[leader.teamId]) {
              state.teams[leader.teamId].location = 'cornucopia';
            }
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: launchLoc,
              text: `BREAKOUT FOILED! Launching from ${locLabel(state, launchLoc)}, ${partyNames} are hammered by freezing bay swells and pinned by a Coast Guard searchlight — shredding the Raincoat Raft (${lbs.escapeRaftParts}/3 parts salvaged) as ${leader.name} washes back onto the rocks frost-bitten and is driven back toward the Cellhouse!`,
              involvedIds: escapeParty.map((e) => e.id),
            });
          }
        }
      }
    }

    // (4C) Cellblock Control (dominant inmate or prison crew holds a cellblock for +0.9 combat & contraband cut)
    if (!state.gameOver && rng() < 0.32) {
      const blockCandidates = getLiving(state).filter(
        (t) => t.location === 'cornucopia' || t.location === 'forest'
      );
      if (blockCandidates.length > 0) {
        const boss = [...blockCandidates].sort((a, b) => b.str + b.cha - (a.str + a.cha))[0];
        const blockLoc = boss.location;
        const crew = boss.teamId
          ? getLiving(state).filter((m) => m.teamId === boss.teamId)
          : [boss];
        // Clear previous holders
        for (const t of getLiving(state)) {
          if (t.biomeState?.alcatrazGangBlock === blockLoc) t.biomeState.alcatrazGangBlock = null;
        }
        for (const m of crew) {
          ensureTributeBiome(m).alcatrazGangBlock = blockLoc;
        }
        sys.alcatrazGangBlockLoc = blockLoc;
        sys.alcatrazGangControllerTeamId = boss.teamId ?? boss.id;
        sys.alcatrazGangControllerName =
          crew.length > 1 ? `${boss.name}’s Crew` : boss.name;
        boss.bandages = (boss.bandages ?? 0) + (rng() < 0.45 ? 1 : 0);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: blockLoc,
          text: `CELLBLOCK CONTROL: ${sys.alcatrazGangControllerName} lock down the upper iron tiers of ${locLabel(state, blockLoc)}, collecting contraband rations and commanding the catwalk sightlines (+0.9 combat in block)!`,
          involvedIds: crew.map((m) => m.id),
        });
      }
    }

    // (5) Daytime YARD TIME Routine — 1 to 2 distinct prison-yard moments every Day!
    if (!isNight) {
      const yardCandidates = living.filter((t) => t.alive);
      const yardEventsCount = yardCandidates.length >= 6 && rng() < 0.55 ? 2 : 1;
      const usedYardIds = new Set<string>();

      for (let ye = 0; ye < yardEventsCount; ye++) {
        const yardPool = yardCandidates.filter(
          (t) =>
            !usedYardIds.has(t.id) &&
            (t.location === 'field' || t.location === 'cornucopia' || t.location === 'forest')
        );
        const activePool = yardPool.length > 0 ? yardPool : yardCandidates.filter((t) => !usedYardIds.has(t.id));
        if (activePool.length === 0) break;

        const actor = pick(activePool, rng);
        usedYardIds.add(actor.id);
        const ap = getPronouns(actor);
        const currentWeaponTier = WEAPONS[actor.weaponId]?.tier ?? 0;
        const isUnarmored = !actor.armorId || actor.armorId === 'none';

        const yardRivalCandidate = activePool.find(
          (other) =>
            other.id !== actor.id &&
            other.location === actor.location &&
            (!actor.teamId || other.teamId !== actor.teamId) &&
            !actor.hatedTributes.some((h) => h.targetId === other.id)
        );
        const tradePartner = activePool.find(
          (other) =>
            other.id !== actor.id &&
            other.location === actor.location &&
            !actor.hatedTributes.some((h) => h.targetId === other.id) &&
            !other.hatedTributes.some((h) => h.targetId === actor.id)
        );

        const roll = rng();
        if (actor.hasBiomeCraftedItem && roll < 0.28) {
          const curArmorTier = ARMORS[actor.armorId]?.tier ?? 0;
          if (curArmorTier < 2) {
            actor.armorId = 'alc_riot_pads';
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: actor.location,
              text: `YARD TIME GUARD LOCKER: Slipping past the Yard bleachers in ${locLabel(state, actor.location)}, ${actor.name} picks a steel Guard Locker with ${ap.poss} Contraband Lockpick and straps on Correctional Riot Pads!`,
              involvedIds: [actor.id],
            });
          } else {
            actor.bandages = (actor.bandages ?? 0) + 1;
            actor.treatedFood = Math.min(15, Math.round((actor.treatedFood + 2) * 10) / 10);
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: actor.location,
              text: `YARD TIME GUARD LOCKER: Using ${ap.poss} Contraband Lockpick during Yard Time in ${locLabel(state, actor.location)}, ${actor.name} cracks an officer supply locker for fresh rations and bandages!`,
              involvedIds: [actor.id],
            });
          }
        } else if (isUnarmored && roll < 0.50) {
          actor.armorId = 'alc_taped_jumpsuit';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: actor.location,
            text: `YARD TIME CONTRABAND: Layering thick smuggled magazines beneath ${ap.poss} coveralls with industrial duct tape in ${locLabel(state, actor.location)}, ${actor.name} improvises a Magazine-Taped Prison Jumpsuit!`,
            involvedIds: [actor.id],
          });
        } else if (currentWeaponTier <= 2 && roll < 0.68) {
          const pickedWep = rng() < 0.52 ? 'alc_pipe_wrench' : 'alc_prison_shiv';
          if ((WEAPONS[pickedWep]?.tier ?? 2) > currentWeaponTier) {
            actor.weaponId = pickedWep;
            const wepName = WEAPONS[pickedWep]?.name ?? 'Sharpened Prison Shiv';
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: actor.location,
              text: `YARD TIME CONTRABAND: Reaching beneath a loose concrete bench slab in ${locLabel(state, actor.location)}, ${actor.name} retrieves a stashed ${wepName}!`,
              involvedIds: [actor.id],
            });
          } else {
            actor.treatedFood = Math.min(15, Math.round((actor.treatedFood + 2) * 10) / 10);
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: actor.location,
              text: `YARD TIME STASH: ${actor.name} raids an unlocked mess-hall supply crate during Yard Time in ${locLabel(state, actor.location)} (+2 lbs rations).`,
              involvedIds: [actor.id],
            });
          }
        } else if (yardRivalCandidate && actor.location === 'field' && roll < 0.80) {
          usedYardIds.add(yardRivalCandidate.id);
          actor.hatedTributes.push({
            targetId: yardRivalCandidate.id,
            kind: 'pre_game_rival',
            reason: 'clashing over Yard Time turf on Alcatraz',
          });
          yardRivalCandidate.hatedTributes.push({
            targetId: actor.id,
            kind: 'pre_game_rival',
            reason: 'clashing over Yard Time turf on Alcatraz',
          });
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: actor.location,
            text: `YARD TENSION: Shoulders collide by the concrete bleachers during Yard Time in ${locLabel(state, actor.location)}—a heated standoff breaks out between ${actor.name} and ${yardRivalCandidate.name}, igniting a bitter prison grudge!`,
            involvedIds: [actor.id, yardRivalCandidate.id],
          });
        } else if (tradePartner && roll < 0.90) {
          usedYardIds.add(tradePartner.id);
          actor.treatedFood = Math.min(15, Math.round((actor.treatedFood + 1.5) * 10) / 10);
          tradePartner.bandages = (tradePartner.bandages ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: actor.location,
            text: `YARD TIME TRADE: Keeping their voices low in ${locLabel(state, actor.location)}, ${actor.name} and ${tradePartner.name} quietly swap smuggled mess-hall rations and contraband bandages.`,
            involvedIds: [actor.id, tradePartner.id],
          });
        } else if (!actor.hasBiomeCraftedItem && rng() < 0.5) {
          actor.hasBiomeCraftedItem = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: actor.location,
            text: `YARD TIME CONTRABAND: Under the clatter of Yard Time in ${locLabel(state, actor.location)}, ${actor.name} scores a hidden Contraband Lockpick & Raincoat Float from a loose bleacher pipe!`,
            involvedIds: [actor.id],
          });
        } else {
          actor.treatedFood = Math.min(15, Math.round((actor.treatedFood + 2) * 10) / 10);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: actor.location,
            text: `YARD TIME STASH: ${actor.name} raids an unlocked mess-hall supply crate during Yard Time in ${locLabel(state, actor.location)} (+2 lbs rations).`,
            involvedIds: [actor.id],
          });
        }
      }
    }
  }

  // --- 42. TROPICAL ISLAND PARADISE — Dynamic Tide Cycle, Shipwreck Diving, Active Flare Guns, Rain Catchers, Outriggers & Fire-Coral ---
  if (biomeId === 'tropical_island') {
    const tideOrder: Array<'Low Tide' | 'Rising Tide' | 'High Tide' | 'Monsoon Surge'> = [
      'Low Tide',
      'Rising Tide',
      'High Tide',
      'Monsoon Surge',
    ];
    const currentIdx = tideOrder.indexOf(sys.islandTidePhase ?? 'Low Tide');
    const nextPhase = tideOrder[(currentIdx + 1) % tideOrder.length];
    sys.islandTidePhase = nextPhase;
    sys.islandSponsorBeaconLoc = null;

    // Tick Fire-Coral cuts (flushed immediately if holding coconuts or at waterfall canopy)
    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);
      if ((bs.islandFireCoralTurns ?? 0) > 0) {
        if (t.location === 'forest' || (bs.coconutCaches ?? 0) > 0 || t.treatedWater >= 0.5) {
          bs.islandFireCoralTurns = 0;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `CORAL WOUND FLUSHED: ${t.name} rinses stinging fire-coral cuts with fresh water, soothing the burn and restoring full agility.`,
            involvedIds: [t.id],
          });
        } else {
          bs.islandFireCoralTurns = Math.max(0, (bs.islandFireCoralTurns ?? 1) - 1);
        }
      }
      // Saltwater scarcity outside the Waterfall Canopy unless holding Coconuts or a Rain Catcher
      if (t.location !== 'forest' && (bs.coconutCaches ?? 0) === 0 && !bs.islandHasRainCatcher && rng() < 0.24) {
        t.thirst = Math.min(t.thirstThreshold, t.thirst + 1);
      }
    }

    if (nextPhase === 'Low Tide') {
      const reefTributes = living
        .filter((t) => t.location === 'field' || t.location === 'lake' || t.location === 'cornucopia')
        .sort(() => rng() - 0.5);
      // Up to 3 coastal divers can scavenge the receding wreck & tidepools during Low Tide!
      const diverCount = Math.min(reefTributes.length, rng() < 0.55 ? 3 : 2);
      for (let dIdx = 0; dIdx < diverCount; dIdx++) {
        const finder = reefTributes[dIdx];
        if (!finder || !finder.alive) continue;
        const bs = ensureTributeBiome(finder);
        // Low-Tide Shipwreck Diving
        if ((finder.location === 'cornucopia' || finder.location === 'lake' || finder.location === 'field') && rng() < 0.72) {
          if (rng() < 0.14 && finder.dex < 2) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: finder.location,
              text: `SHIPWRECK DIVE AMBUSH: While diving inside the submerged hull at ${locLabel(state, finder.location)}, a reef shark corners ${finder.name} beneath the ribs—${finder.name} barely escapes with a jagged gash!`,
              involvedIds: [finder.id],
            });
            finder.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'left leg',
              woundType: 'reef-shark bite from a shipwreck dive',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
            });
          } else if (!bs.hasFlareGun && rng() < 0.62) {
            bs.hasFlareGun = true;
            sys.shipwreckLooted = true;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: finder.location,
              text: `SHIPWRECK DIVE: Receding low-tide water exposes a flooded captain's locker in ${locLabel(state, finder.location)} — ${finder.name} dives in and salvages a waterproof Castaway Signal Flare Gun!`,
              involvedIds: [finder.id],
            });
          } else if (!bs.islandSpyglass) {
            bs.islandSpyglass = true;
            finder.treatedFood = Math.min(15, finder.treatedFood + 2);
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: finder.location,
              text: `SHIPWRECK DIVE: ${finder.name} plunges into the exposed wreck at ${locLabel(state, finder.location)}, recovering a Brass Nautical Spyglass (+0.8 combat/scouting) and sealed hardtack rations!`,
              involvedIds: [finder.id],
            });
          } else {
            finder.treatedFood = Math.min(15, finder.treatedFood + 2);
            finder.treatedWater = Math.min(2, +(finder.treatedWater + 0.5).toFixed(1));
            finder.bandages = Math.min(5, finder.bandages + 1);
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: finder.location,
              text: `LOW TIDE HARVEST: Exposed coral tidepools and cargo crates in ${locLabel(state, finder.location)} yield fresh shellfish, bandages, and sealed shipwreck rations for ${finder.name}.`,
              involvedIds: [finder.id],
            });
          }
        } else {
          finder.treatedFood = Math.min(15, finder.treatedFood + 2);
          finder.treatedWater = Math.min(2, +(finder.treatedWater + 0.5).toFixed(1));
          finder.hunger = Math.max(0, finder.hunger - 1);
          finder.thirst = Math.max(0, finder.thirst - 1);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            text: `LOW TIDE HARVEST: Exposed coral tidepools in ${locLabel(state, finder.location)} yield fresh shellfish and sealed shipwreck rations for ${finder.name}.`,
            involvedIds: [finder.id],
          });
        }
      }
    } else if (nextPhase === 'Rising Tide') {
      // Risk of shipwreck diver getting caught by rising surge
      const wreckLingering = living.filter((t) => (t.location === 'lake' || t.location === 'field') && !t.biomeState?.islandHasOutrigger);
      if (wreckLingering.length > 0 && rng() < 0.25) {
        const diver = pick(wreckLingering, rng);
        const bs = ensureTributeBiome(diver);
        bs.islandFireCoralTurns = 2;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: diver.location,
          text: `RISING TIDE SCRAPE: Surging surf knocks ${diver.name} across razor-sharp fire coral in ${locLabel(state, diver.location)}, leaving stinging Fire-Coral Cuts (-0.9 combat until flushed with fresh water)!`,
          involvedIds: [diver.id],
        });
      }
    } else if (nextPhase === 'High Tide' || nextPhase === 'Monsoon Surge') {
      // Rain catchers fill up cleanly during Monsoon Surge!
      if (nextPhase === 'Monsoon Surge') {
        for (const t of living) {
          if (!t.alive) continue;
          const bs = ensureTributeBiome(t);
          if (bs.islandHasRainCatcher) {
            t.treatedWater = Math.min(2, +(t.treatedWater + 1).toFixed(1));
            t.thirst = 0;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: t.location,
              text: `RAIN CATCHER FILLED: Tropical downpours during the Monsoon Surge fill ${t.name}'s Palm-Frond Rain Catcher with crisp freshwater!`,
              involvedIds: [t.id],
            });
          }
        }
      }
      const coastal = living.filter((t) => t.location === 'field' || t.location === 'lake');
      if (coastal.length > 0 && rng() < (nextPhase === 'Monsoon Surge' ? 0.56 : 0.40)) {
        const caught = pick(coastal, rng);
        const bs = ensureTributeBiome(caught);
        if (bs.islandHasOutrigger) {
          const otherCoast: LocationId = caught.location === 'lake' ? 'cornucopia' : 'lake';
          caught.location = otherCoast;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: otherCoast,
            text: `OUTRIGGER CROSSING: Riding a lashed Driftwood Outrigger Raft cleanly over the ${nextPhase.toLowerCase()}, ${caught.name} glides safely to ${locLabel(state, otherCoast)}!`,
            involvedIds: [caught.id],
          });
        } else if (caught.dex >= 3) {
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            locationId: caught.location,
            text: `${nextPhase.toUpperCase()}: Foaming turquoise breakers swallow the reef flats in ${locLabel(state, caught.location)}, but ${caught.name} scrambles cleanly onto higher volcanic rock!`,
            involvedIds: [caught.id],
          });
        } else if (nextPhase === 'Monsoon Surge' && rng() < 0.30) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: caught.location,
            text: `MONSOON SURGE! A violent coral undertow sweeps ${caught.name} off the flooded reef in ${locLabel(state, caught.location)} straight into circling tiger sharks!`,
            involvedIds: [caught.id],
          });
          killTributeCb(caught, 'a Monsoon Reef Undertow & Tiger Sharks', null, logs);
        } else {
          caught.hunger = Math.min(caught.hungerThreshold, caught.hunger + 1);
          addInsanity(caught, 8);
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            locationId: caught.location,
            text: `${nextPhase.toUpperCase()} floods the shoreline of ${locLabel(state, caught.location)}, exhausting ${caught.name} as they battle waist-deep surf back to dry sand.`,
            involvedIds: [caught.id],
          });
        }
      }
    }

    // Active Signal Flare Gun tactics (Sponsor Beacon or Decoy Distress Trap; Incendiary Shot fires in combat!)
    const flareHolders = living.filter((t) => t.alive && t.biomeState?.hasFlareGun);
    for (const fh of flareHolders) {
      const bs = ensureTributeBiome(fh);
      const needsSupplies = fh.treatedFood <= 1 || fh.criticalInjuries.length > 0 || fh.thirst >= 2;
      if (needsSupplies && rng() < 0.36) {
        bs.hasFlareGun = false;
        sys.islandSponsorBeaconLoc = fh.location;
        fh.treatedFood = Math.min(15, fh.treatedFood + 3);
        fh.treatedWater = Math.min(2, +(fh.treatedWater + 1).toFixed(1));
        fh.bandages = Math.min(5, fh.bandages + 2);
        fh.hunger = 0;
        fh.thirst = 0;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: fh.location,
          text: `FLARE SPONSOR BEACON: ${fh.name} fires a blinding crimson distress flare over ${locLabel(state, fh.location)}—a silver sponsor parachute drops rich supplies immediately, though every rival on the island spots the smoke trail!`,
          involvedIds: [fh.id],
        });
        // Nearby hungry rival moves to investigate the flare!
        const hunters = living.filter(
          (r) => r.alive && r.id !== fh.id && r.location !== fh.location && (!fh.teamId || r.teamId !== fh.teamId)
        );
        if (hunters.length > 0 && rng() < 0.65) {
          const chaser = pick(hunters, rng);
          chaser.location = fh.location;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: fh.location,
            text: `FLARE PURSUIT: Spotting the crimson smoke column over ${locLabel(state, fh.location)}, ${chaser.name} rushes in to hunt the flare's shooter!`,
            involvedIds: [chaser.id, fh.id],
          });
        }
      } else if (fh.int >= 1 && rng() < 0.24) {
        bs.hasFlareGun = false;
        const decoyLoc = pick(OUTER_LOCATIONS.filter((l) => l !== fh.location), rng);
        bs.islandFlareDecoyLoc = decoyLoc;
        const fooled = living.filter(
          (r) => r.alive && r.id !== fh.id && r.location !== decoyLoc && (!fh.teamId || r.teamId !== fh.teamId)
        );
        if (fooled.length > 0) {
          const dupe = pick(fooled, rng);
          dupe.location = decoyLoc;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: decoyLoc,
            text: `DECOY DISTRESS FLARE: ${fh.name} arcs a fake distress flare over ${locLabel(state, decoyLoc)}, luring ${dupe.name} straight into an empty false trail!`,
            involvedIds: [fh.id, dupe.id],
          });
        }
      }
    }

    // Craft Palm-Frond Rain Catcher or Driftwood Outrigger Raft (rarer so saltwater scarcity & High Tides bite!)
    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);
      if (!bs.islandHasRainCatcher && (t.int >= 2 || (t.int >= 1 && t.location === 'forest')) && rng() < 0.06) {
        bs.islandHasRainCatcher = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `PALM-FROND RAIN CATCHER: ${t.name} weaves broad palm fronds and bamboo gutters into a freshwater Rain Catcher in ${locLabel(state, t.location)}.`,
          involvedIds: [t.id],
        });
      } else if (!bs.islandHasOutrigger && t.int >= 1 && (t.location === 'cornucopia' || t.location === 'field' || t.location === 'lake') && rng() < 0.06) {
        bs.islandHasOutrigger = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `DRIFTWOOD OUTRIGGER: ${t.name} lashes buoyant driftwood and vine cordage into a nimble Outrigger Raft (+0.7 combat & safe High-Tide crossings).`,
          involvedIds: [t.id],
        });
      }
    }

    // Coconut palm harvesting & hydration boost
    const groveTributes = living.filter((t) => t.alive && (t.location === 'forest' || rng() < 0.30));
    if (groveTributes.length > 0 && rng() < 0.5) {
      const forager = pick(groveTributes, rng);
      const bs = ensureTributeBiome(forager);
      bs.coconutCaches = Math.min(3, (bs.coconutCaches ?? 0) + 1);
      forager.treatedWater = Math.min(2, +(forager.treatedWater + 0.5).toFixed(1));
      forager.treatedFood = Math.min(15, forager.treatedFood + 1);
      forager.thirst = 0;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: forager.location,
        text: `${forager.name} cracks open fresh green coconuts under the swaying palms (Coconuts x${bs.coconutCaches}), restoring hydration and equatorial stamina!`,
        involvedIds: [forager.id],
      });
    }
  }

  // --- 43. SCORCHING DESERT — Shifting Oasis, Mirages, Sand-Buried Relics & Thermal Swing ---
  if (biomeId === 'desert') {
    if (sys.desertOasisLevel === undefined) sys.desertOasisLevel = 90;
    const isHeatwave = Boolean(state.isHeatwaveDay);
    const isRain = Boolean(state.isThunderstormPhase);

    if (isRain) {
      sys.desertOasisLevel = Math.min(100, (sys.desertOasisLevel ?? 60) + 35);
      if (sys.desertOasisPoisoned) {
        sys.desertOasisPoisoned = false;
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: 'lake',
          text: `DESERT SQUALL: A sudden flash rainstorm refills ${locLabel(state, 'lake')} to ${sys.desertOasisLevel}% and flushes out the tainted water!`,
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: 'lake',
          text: `DESERT SQUALL: Rare desert rain replenishes ${locLabel(state, 'lake')} up to ${sys.desertOasisLevel}% capacity!`,
        });
      }
    } else if (!isNight) {
      const drain = isHeatwave ? 22 : 13;
      const prevLvl = sys.desertOasisLevel ?? 90;
      sys.desertOasisLevel = Math.max(0, prevLvl - drain);
      if (sys.desertOasisLevel <= 20 && prevLvl > 20) {
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: 'lake',
          text: `DRYING OASIS (${sys.desertOasisLevel}%): Relentless sun evaporates ${locLabel(state, 'lake')} down to shallow muddy puddles—tributes desperate for water must fight over every drop!`,
        });
      }
    }

    // High-frequency Sandstorm / Solar Glare weather disruption
    sys.desertSandstormActive = false;
    if (!isRain && rng() < (isHeatwave ? 0.52 : 0.36)) {
      sys.desertSandstormActive = true;
      const isGlare = !isNight && rng() < 0.45;
      const exposed = living.filter((t) => !t.biomeState?.desertShadeSheltered && t.location !== 'forest');
      if (isGlare) {
        const dazzled = exposed.length > 0 ? pick(exposed, rng) : null;
        if (dazzled) {
          const dbs = ensureTributeBiome(dazzled);
          dbs.desertHeatstrokeTurns = Math.max(dbs.desertHeatstrokeTurns ?? 0, 1);
          dazzled.thirst = Math.min(dazzled.thirstThreshold, dazzled.thirst + 1);
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            locationId: dazzled.location,
            text: `SOLAR GLARE: Blinding desert sun reflects off the salt flats in ${locLabel(state, dazzled.location)}, scorching ${dazzled.name}'s vision and sapping hydration (-1.5 combat)!`,
            involvedIds: [dazzled.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            text: `SOLAR GLARE: Blinding heat shimmer sweeps across the open dunes, forcing tributes into the canyon shadows!`,
          });
        }
      } else {
        const displaced: TributeState[] = [];
        for (const t of exposed) {
          if (rng() < 0.35 && !state.finalEventOccurred) {
            const dest = pick(OUTER_LOCATIONS.filter((l) => l !== t.location), rng);
            t.location = dest;
            displaced.push(t);
          }
        }
        const scatterNote =
          displaced.length > 0
            ? ` Zero-visibility gusts drive ${displaced.slice(0, 3).map((d) => d.name).join(', ')} off course into ${locLabel(state, displaced[0].location)}!`
            : ' Blinding grit cuts visibility across every open dune!';
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          text: `SANDSTORM SQUALL: A wall of stinging red sand barrels across the desert arena!${scatterNote}`,
          involvedIds: displaced.map((d) => d.id),
        });
      }
    }

    // Clear old shade/heatstroke/oasis timers & apply Day/Night Thermal Swing
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      if ((bs.desertHeatstrokeTurns ?? 0) > 0) bs.desertHeatstrokeTurns = Math.max(0, (bs.desertHeatstrokeTurns ?? 0) - 1);
      if ((bs.desertOasisControlTurns ?? 0) > 0) bs.desertOasisControlTurns = Math.max(0, (bs.desertOasisControlTurns ?? 0) - 1);
      bs.desertShadeSheltered = false;
      if (!isNight) {
        const heavyArmor = t.armorId !== 'none' && /chain|kevlar|plate|steel|riot|iron|knight/i.test(t.armorId);
        if (t.location === 'forest' && (t.courage !== 'brave' || t.int >= 1)) {
          bs.desertShadeSheltered = true;
        } else if ((isHeatwave || heavyArmor) && !t.hasWaterCatchTarp && rng() < (heavyArmor ? 0.24 : 0.14)) {
          bs.desertHeatstrokeTurns = 2;
          t.thirst = Math.min(t.thirstThreshold, t.thirst + 1);
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            locationId: t.location,
            text: heavyArmor
              ? `DESERT HEATSTROKE: Baking inside heavy armor beneath the blistering sun in ${locLabel(state, t.location)}, ${t.name} suffers severe heat exhaustion (-1.5 combat).`
              : `DESERT HEATSTROKE: The searing midday glare across ${locLabel(state, t.location)} leaves ${t.name} dizzy and sun-baked (-1.5 combat).`,
            involvedIds: [t.id],
          });
        }
      } else {
        // Freezing desert night thermal swing
        if (!t.hasFurCloak && !t.hasWaterCatchTarp && t.biomeCraftedPerk !== 'weather_shield' && rng() < 0.14) {
          t.hunger = Math.min(t.hungerThreshold, t.hunger + 1);
          logs.push({
            id: makeEntryId(),
            category: 'weather',
            locationId: t.location,
            text: `FREEZING DESERT NIGHT: Temperatures plunge below freezing across ${locLabel(state, t.location)}; without a campfire or tarp, ${t.name} shivers violently through the night.`,
            involvedIds: [t.id],
          });
        }
      }
    }

    // Oasis Territorial Control, Water Toll / Blockade, Poison & Purify
    const atOasis = living.filter((t) => t.location === 'lake');
    // Validate existing controller is still alive at the oasis
    const existingController = sys.desertOasisControllerId ? state.tributes[sys.desertOasisControllerId] : null;
    if (!existingController || !existingController.alive || existingController.location !== 'lake') {
      const teamHolder = sys.desertOasisControllerTeamId
        ? atOasis.find((t) => t.teamId === sys.desertOasisControllerTeamId)
        : null;
      if (teamHolder) {
        sys.desertOasisControllerId = teamHolder.id;
      } else {
        sys.desertOasisControllerId = null;
        sys.desertOasisControllerTeamId = null;
      }
    }

    if (atOasis.length > 0 && (sys.desertOasisLevel ?? 0) > 10) {
      // Establish Oasis Control if uncontested or dominant holder present
      if (!sys.desertOasisControllerId && !sys.desertOasisPoisoned && rng() < 0.65) {
        const claimant = [...atOasis].sort((a, b) => (b.str + b.dex) - (a.str + a.dex))[0];
        sys.desertOasisControllerId = claimant.id;
        sys.desertOasisControllerTeamId = claimant.teamId ?? null;
        const cbs = ensureTributeBiome(claimant);
        cbs.desertOasisControlTurns = 2;
        claimant.thirst = 0;
        claimant.treatedWater = Math.min(2, +(claimant.treatedWater + 0.5).toFixed(1));
        for (const ally of atOasis) {
          if (claimant.teamId && ally.teamId === claimant.teamId) {
            ensureTributeBiome(ally).desertOasisControlTurns = 2;
            ally.thirst = 0;
          }
        }
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'lake',
          text: `OASIS CONTROL: ${claimant.name}${claimant.teamId ? "'s faction" : ''} secures the high palm banks of ${locLabel(state, 'lake')}, claiming free hydration and a territorial defense bonus (+1.3 combat)!`,
          involvedIds: [claimant.id],
        });
      } else if (sys.desertOasisControllerId) {
        const holder = state.tributes[sys.desertOasisControllerId];
        if (holder && holder.alive && holder.location === 'lake') {
          ensureTributeBiome(holder).desertOasisControlTurns = 2;
          holder.thirst = 0;
          const rivalsHere = atOasis.filter(
            (t) => t.id !== holder.id && (!holder.teamId || t.teamId !== holder.teamId)
          );
          if (rivalsHere.length > 0 && rng() < 0.68) {
            const rival = pick(rivalsHere, rng);
            if (rival.treatedFood >= 1 && rng() < 0.55) {
              rival.treatedFood = Math.max(0, rival.treatedFood - 1);
              holder.treatedFood = Math.min(15, holder.treatedFood + 1);
              rival.thirst = Math.max(0, rival.thirst - 1);
              logs.push({
                id: makeEntryId(),
                category: 'supply',
                locationId: 'lake',
                text: `OASIS WATER TOLL: Controlling ${locLabel(state, 'lake')}, ${holder.name} forces ${rival.name} to hand over a ration pack in exchange for a single canteen refill!`,
                involvedIds: [holder.id, rival.id],
              });
            } else {
              rival.thirst = Math.min(rival.thirstThreshold, rival.thirst + 1);
              if (!state.finalEventOccurred && rng() < 0.55) {
                const pushedDest = pick(OUTER_LOCATIONS.filter((l) => l !== 'lake'), rng);
                rival.location = pushedDest;
              }
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                locationId: 'lake',
                text: `OASIS BLOCKADE: ${holder.name} holds the shoreline of ${locLabel(state, 'lake')} at weapon-point, driving ${rival.name} away from the water parched and empty-handed!`,
                involvedIds: [holder.id, rival.id],
              });
            }
          }
        }
      }

      const actor = pick(atOasis, rng);
      if (sys.desertOasisPoisoned && actor.int >= 2 && rng() < 0.5) {
        sys.desertOasisPoisoned = false;
        actor.treatedWater = Math.min(2, +(actor.treatedWater + 0.75).toFixed(1));
        actor.thirst = 0;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'lake',
          text: `OASIS PURIFIED: Using charcoal and desert sand layers, ${actor.name} filters the tainted pools at ${locLabel(state, 'lake')} and refills ${actor.name}'s water supply!`,
          involvedIds: [actor.id],
        });
      } else if (!sys.desertOasisPoisoned && actor.morality === 'evil' && rng() < 0.28) {
        sys.desertOasisPoisoned = true;
        sys.desertOasisGuardianId = actor.id;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `OASIS SABOTAGE! ${actor.name} crushes desert nightshade and scorpion venom into ${locLabel(state, 'lake')}, poisoning the shrinking water table for rival survivors!`,
          involvedIds: [actor.id],
        });
      } else if (sys.desertOasisPoisoned && actor.id !== sys.desertOasisGuardianId && rng() < 0.32) {
        actor.thirst = Math.min(actor.thirstThreshold, actor.thirst + 1);
        addInsanity(actor, 14);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `POISONED OASIS: ${actor.name} drinks desperately from ${locLabel(state, 'lake')} before realizing it was tainted, retching violently in the sand!`,
          involvedIds: [actor.id],
        });
      }
    }

    // Mirage hallucinations for thirsty/heatstruck tributes
    const mirageCandidates = living.filter(
      (t) => t.thirst >= 2 || (t.biomeState?.desertHeatstrokeTurns ?? 0) > 0
    );
    if (!isNight && mirageCandidates.length > 0 && rng() < 0.42) {
      const mTribute = pick(mirageCandidates, rng);
      const mirageRoll = rng();
      if (mirageRoll < 0.42) {
        const dest = pick(OUTER_LOCATIONS.filter((l) => l !== mTribute.location), rng);
        mTribute.location = dest;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: dest,
          text: `DESERT MIRAGE: Delirious from thirst, ${mTribute.name} chases a shimmering phantom shoreline across the dunes and wanders off course into ${locLabel(state, dest)}!`,
          involvedIds: [mTribute.id],
        });
      } else if (mirageRoll < 0.72) {
        addInsanity(mTribute, 16);
        mTribute.thirst = Math.min(mTribute.thirstThreshold, mTribute.thirst + 1);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: mTribute.location,
          text: `DESERT MIRAGE: ${mTribute.name} lunges at a heat-haze phantom in ${locLabel(state, mTribute.location)}, wasting precious energy swinging at empty air!`,
          involvedIds: [mTribute.id],
        });
      } else if (mTribute.dex <= 0 && rng() < 0.35) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: mTribute.location,
          text: `FATAL MIRAGE! Chasing a glittering mirage pool across ${locLabel(state, mTribute.location)}, ${mTribute.name} stumbles headlong into sinking quicksand and is swallowed beneath the dunes!`,
          involvedIds: [mTribute.id],
        });
        killTributeCb(mTribute, 'walking into quicksand while chasing a desert mirage', null, logs);
      }
    }

    // Sand-buried relic cache uncovered by shifting dunes
    if (!sys.desertBuriedCacheLoc && rng() < 0.22) {
      sys.desertBuriedCacheLoc = pick(OUTER_LOCATIONS, rng);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: sys.desertBuriedCacheLoc,
        text: `SHIFTING DUNES: Howling desert winds sweep the sand off a buried relic cache in ${locLabel(state, sys.desertBuriedCacheLoc)}!`,
      });
    } else if (sys.desertBuriedCacheLoc) {
      const finders = living.filter((t) => t.location === sys.desertBuriedCacheLoc);
      if (finders.length > 0 && rng() < 0.65) {
        const lucky = pick(finders, rng);
        const cacheLoc = sys.desertBuriedCacheLoc;
        sys.desertBuriedCacheLoc = null;
        lucky.treatedWater = Math.min(2, +(lucky.treatedWater + 1).toFixed(1));
        lucky.treatedFood = Math.min(15, lucky.treatedFood + 2);
        lucky.thirst = 0;
        if (lucky.armorId === 'none') lucky.armorId = 'leather';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: cacheLoc,
          text: `SAND-BURIED CACHE CLAIMED: ${lucky.name} digs open the uncovered vault in ${locLabel(state, cacheLoc)}, claiming sealed desert canteens, rations, and sun-hardened gear!`,
          involvedIds: [lucky.id],
        });
      }
    }
  }

  // --- 44. FROZEN TUNDRA — Frostbite/Warmth Meter, Cracking Ice, Snow Footprints & Geothermal Vents ---
  if (biomeId === 'tundra') {
    if (!sys.tundraGeothermalLoc) {
      sys.tundraGeothermalLoc = pick(OUTER_LOCATIONS, rng);
    } else if (rng() < 0.18) {
      sys.tundraGeothermalLoc = pick(OUTER_LOCATIONS, rng);
      logs.push({
        id: makeEntryId(),
        category: 'weather',
        locationId: sys.tundraGeothermalLoc,
        text: `GEOTHERMAL SHIFT: Sub-glacial vents erupt with warm mineral steam in ${locLabel(state, sys.tundraGeothermalLoc)}, creating a glowing oasis of warmth across the snowfield!`,
      });
    }
    sys.tundraAuroraActive = isNight && rng() < 0.45;
    if (sys.tundraAuroraActive) {
      logs.push({
        id: makeEntryId(),
        category: 'weather',
        text: `AURORA BOREALIS: Ribbons of emerald and violet light ripple across the polar sky, illuminating tracks and distant silhouettes across every snow ridge!`,
      });
    }

    // Body warmth, Snow Shelter & Fire (INT >= 2), & frostbite progression
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      if (bs.tundraWarmth === undefined) bs.tundraWarmth = 100;
      if ((bs.tundraTrackHunterTurns ?? 0) > 0) {
        bs.tundraTrackHunterTurns = Math.max(0, (bs.tundraTrackHunterTurns ?? 0) - 1);
      }
      if ((bs.tundraSnowShelterTurns ?? 0) > 0) {
        bs.tundraSnowShelterTurns = Math.max(0, (bs.tundraSnowShelterTurns ?? 0) - 1);
      }
      const atGeo = t.location === sys.tundraGeothermalLoc;
      const inShelter = (bs.tundraSnowShelterTurns ?? 0) > 0;
      if (atGeo || t.biomeCraftedPerk === 'weather_shield' || inShelter) {
        bs.tundraWarmth = Math.min(100, bs.tundraWarmth + (atGeo ? 34 : inShelter ? 18 : 24));
      } else {
        const chill =
          (isNight ? 14 : 7) +
          (state.finalEventType === 'blizzard' ? 8 : 0) -
          (t.hasFurCloak ? 9 : 0);
        bs.tundraWarmth = Math.max(0, bs.tundraWarmth - Math.max(3, chill));
      }
      // High-INT (INT >= 2) tributes can dig a Snow Shelter & Campfire outside geothermal vents to actively recover warmth
      if (!atGeo && !inShelter && t.int >= 2 && bs.tundraWarmth <= 78 && rng() < (bs.tundraWarmth <= 45 ? 0.55 : 0.34)) {
        bs.tundraSnowShelterTurns = 2;
        bs.tundraWarmth = Math.min(100, bs.tundraWarmth + 24);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `SNOW SHELTER & FIRE: ${t.name} carves a wind-proof snow trench and kindles a sheltered campfire in ${locLabel(state, t.location)}, actively restoring core body heat (Warmth ${Math.round(bs.tundraWarmth)}%)!`,
          involvedIds: [t.id],
        });
      }
      const wasFrost = Boolean(bs.tundraFrostbitten);
      bs.tundraFrostbitten = bs.tundraWarmth <= 35;
      if (bs.tundraFrostbitten && !wasFrost) {
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: t.location,
          text: `FROSTBITE SETS IN: ${t.name}'s fingers turn numb in the subzero wind of ${locLabel(state, t.location)} (Warmth ${Math.round(bs.tundraWarmth)}% · -1.6 combat)!`,
          involvedIds: [t.id],
        });
      } else if (bs.tundraWarmth <= 0 && !t.hasFurCloak && rng() < 0.14) {
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: t.location,
          text: `HYPOTHERMIA COLLAPSE! With zero core warmth left in ${locLabel(state, t.location)}, ${t.name} sinks into the snowdrift and freezes to death.`,
          involvedIds: [t.id],
        });
        killTributeCb(t, 'severe tundra hypothermia', null, logs);
      }
    }

    // Cracking Glacial Ice on the Frozen Lake
    const onLake = living.filter((t) => t.alive && t.location === 'lake');
    if (onLake.length >= 2 && !sys.tundraIceCracked && rng() < 0.34) {
      sys.tundraIceCracked = true;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'lake',
        text: `CRACKING GLACIAL ICE! A thunderous fracture splits the frozen surface of ${locLabel(state, 'lake')} under the weight of multiple tributes!`,
        involvedIds: onLake.map((x) => x.id),
      });
    } else if (sys.tundraIceCracked && onLake.length > 0 && rng() < 0.45) {
      const victim = pick(onLake, rng);
      const bs = ensureTributeBiome(victim);
      if (victim.dex >= 2) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `CRACKING ICE: The ice shelf gives way beneath ${victim.name} at ${locLabel(state, 'lake')}, but ${victim.name} dives flat and scrambles across to solid snow!`,
          involvedIds: [victim.id],
        });
      } else if (rng() < 0.30) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `ICE BREAKTHROUGH! ${victim.name} plunges through cracked glacial ice at ${locLabel(state, 'lake')} and is dragged beneath the black freezing water!`,
          involvedIds: [victim.id],
        });
        killTributeCb(victim, 'plunging through cracked glacial ice', null, logs);
      } else {
        bs.tundraWarmth = Math.max(5, (bs.tundraWarmth ?? 60) - 35);
        bs.tundraFrostbitten = true;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `FREEZING PLUNGE: ${victim.name} breaks waist-deep through cracked ice at ${locLabel(state, 'lake')} before hauling out soaked and frostbitten (Warmth ${Math.round(bs.tundraWarmth)}%)!`,
          involvedIds: [victim.id],
        });
      }
    } else if (sys.tundraIceCracked && rng() < 0.25) {
      sys.tundraIceCracked = false;
    }

    // Active Snow-Tracking Pursuit: redirect active hunters into their tracked target's sector
    const livingNow = living.filter((t) => t.alive);
    if (sys.tundraTrackedTarget && !state.finalEventOccurred) {
      const trackedPrey = state.tributes[sys.tundraTrackedTarget.tributeId];
      if (trackedPrey && trackedPrey.alive) {
        const activePursuers = livingNow.filter(
          (t) =>
            (t.biomeState?.tundraTrackHunterTurns ?? 0) > 0 &&
            t.id !== trackedPrey.id &&
            (!t.teamId || t.teamId !== trackedPrey.teamId) &&
            t.location !== trackedPrey.location
        );
        if (activePursuers.length > 0 && rng() < 0.78) {
          const pursuer = pick(activePursuers, rng);
          const prevLoc = pursuer.location;
          pursuer.location = trackedPrey.location;
          sys.tundraTrackedTarget.loc = trackedPrey.location;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: trackedPrey.location,
            text: `SNOW-TRACKING PURSUIT: Following fresh bootprints out of ${locLabel(state, prevLoc)}, ${pursuer.name} closes directly into ${locLabel(state, trackedPrey.location)} on ${trackedPrey.name}'s trail!`,
            involvedIds: [pursuer.id, trackedPrey.id],
          });
        }
      } else {
        sys.tundraTrackedTarget = null;
      }
    }

    // Tracking footprints in snow & snow-drift ambushes
    const hunters = livingNow.filter((t) => t.int >= 1 || t.dex >= 2);
    if (hunters.length > 0 && livingNow.length >= 2 && rng() < 0.55) {
      const hunter = pick(hunters, rng);
      const preyPool = livingNow.filter((t) => t.id !== hunter.id && (!hunter.teamId || t.teamId !== hunter.teamId));
      if (preyPool.length > 0) {
        const prey = pick(preyPool, rng);
        const hbs = ensureTributeBiome(hunter);
        sys.tundraTrackedTarget = { tributeId: prey.id, tributeName: prey.name, loc: prey.location };
        if (rng() < 0.65) {
          hbs.tundraTrackHunterTurns = 2;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: hunter.location,
            text: `SNOW TRACKING: ${hunter.name} reads fresh bootprints in the powder leading toward ${prey.name} in ${locLabel(state, prey.location)}, gaining a lethal stalking edge (+1.4 combat)!`,
            involvedIds: [hunter.id, prey.id],
          });
        } else {
          hbs.tundraSnowAmbushReady = true;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: hunter.location,
            text: `SNOW-DRIFT AMBUSH: ${hunter.name} masks ${hunter.name}'s tracks and buries into a white snow-drift in ${locLabel(state, hunter.location)}, waiting to blindside passing rivals (+1.2 combat)!`,
            involvedIds: [hunter.id],
          });
        }
      }
    }
  }

  // --- 45. TROPICAL JUNGLE — Canopy Verticality, Venom/Antivenom Economy, Monsoon Floods & Apex Stalker ---
  if (biomeId === 'jungle') {
    // Territorial Apex Stalker (Shadow Jaguar or Titan Anaconda)
    if (!sys.jungleApexLocation && rng() < 0.55) {
      sys.jungleApexLocation = pick(OUTER_LOCATIONS, rng);
      sys.jungleApexName = rng() < 0.5 ? 'Shadow Jaguar' : 'Titan Anaconda';
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: sys.jungleApexLocation,
        text: `APEX TERRITORY: A massive ${sys.jungleApexName} claims hunting dominion over ${locLabel(state, sys.jungleApexLocation)}, driving smaller wildlife out of the undergrowth!`,
      });
    } else if (sys.jungleApexLocation && rng() < 0.30) {
      sys.jungleApexLocation = pick(OUTER_LOCATIONS, rng);
    }

    // Monsoon flooding & river rapids
    if ((Boolean(state.isThunderstormPhase) || rng() < 0.24) && !sys.jungleFloodedLoc) {
      sys.jungleFloodedLoc = rng() < 0.65 ? 'lake' : 'field';
      const swept = living.filter((t) => t.location === sys.jungleFloodedLoc && !t.biomeState?.jungleInCanopy);
      logs.push({
        id: makeEntryId(),
        category: 'weather',
        locationId: sys.jungleFloodedLoc,
        text: `MONSOON FLOODING: Torrential jungle downpours swell ${locLabel(state, sys.jungleFloodedLoc)} into raging muddy rapids!`,
        involvedIds: swept.map((x) => x.id),
      });
      if (swept.length > 0) {
        const target = pick(swept, rng);
        const newLoc: LocationId = sys.jungleFloodedLoc === 'lake' ? 'forest' : 'cornucopia';
        target.location = newLoc;
        target.treatedFood = Math.max(0, target.treatedFood - 1);
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: newLoc,
          text: `RIVER RAPIDS: Floodwaters wash away ${target.name}'s camp in ${locLabel(state, sys.jungleFloodedLoc)}, sweeping ${target.name} downstream into ${locLabel(state, newLoc)}!`,
          involvedIds: [target.id],
        });
      }
    } else if (sys.jungleFloodedLoc && rng() < 0.45) {
      sys.jungleFloodedLoc = null;
    }

    // Bioluminescent Night Flora
    if (isNight && rng() < 0.45) {
      sys.jungleBiolumLoc = pick(OUTER_LOCATIONS, rng);
      const present = living.filter((t) => t.location === sys.jungleBiolumLoc);
      if (present.length > 0) {
        const finder = pick(present, rng);
        const fbs = ensureTributeBiome(finder);
        fbs.jungleBiolumBlessingTurns = 2;
        if (finder.criticalInjuries.length > 0) finder.criticalInjuries.shift();
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: sys.jungleBiolumLoc,
          text: `BIOLUMINESCENT BLOOM: Glowing azure orchids open across ${locLabel(state, sys.jungleBiolumLoc)}! ${finder.name} harvests their luminous nectar, soothing wounds and sharpening nocturnal instincts (+1.2 combat)!`,
          involvedIds: [finder.id],
        });
      }
    } else {
      sys.jungleBiolumLoc = null;
    }

    // Canopy climbing, venom progression, antivenom brewing & apex encounters
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      if ((bs.jungleBiolumBlessingTurns ?? 0) > 0) {
        bs.jungleBiolumBlessingTurns = Math.max(0, (bs.jungleBiolumBlessingTurns ?? 0) - 1);
      }

      // Canopy climb / wind drop
      if (!bs.jungleInCanopy && (t.location === 'forest' || t.location === 'field') && t.dex >= 1 && rng() < 0.24) {
        bs.jungleInCanopy = true;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: t.location,
          text: `UPPER CANOPY: ${t.name} scales the towering vines of ${locLabel(state, t.location)} into the upper canopy, evading floor predators and setting up drop-ambushes (+1.6 combat).`,
          involvedIds: [t.id],
        });
      } else if (bs.jungleInCanopy && rng() < 0.22) {
        bs.jungleInCanopy = false;
        if (Boolean(state.isThunderstormPhase) && rng() < 0.4) {
          t.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'right leg',
            woundType: 'twisted ankle from a wet canopy branch',
            isBlunt: true,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: t.location,
            text: `CANOPY SLIP: Slick monsoon gusts knock ${t.name} down from the upper branches in ${locLabel(state, t.location)}, bruising ${t.name} on the jungle floor.`,
            involvedIds: [t.id],
          });
        }
      }

      // Active Canopy Drop-Ambush on floor patrols in the same sector
      if (bs.jungleInCanopy && rng() < 0.24) {
        const floorRivals = living.filter(
          (r) =>
            r.alive &&
            r.id !== t.id &&
            r.location === t.location &&
            !r.biomeState?.jungleInCanopy &&
            (!t.teamId || r.teamId !== t.teamId)
        );
        if (floorRivals.length > 0) {
          const victim = pick(floorRivals, rng);
          bs.jungleInCanopy = false;
          victim.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'right arm',
            woundType: `bleeding gash from ${t.name}'s canopy drop-ambush`,
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
          });
          if (victim.treatedFood > 0) {
            victim.treatedFood = Math.max(0, victim.treatedFood - 1);
            t.treatedFood = Math.min(15, t.treatedFood + 1);
          }
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: t.location,
            text: `CANOPY DROP-AMBUSH! Leaping silently from the upper boughs of ${locLabel(state, t.location)}, ${t.name} slashes ${victim.name} from above and snatches supplies before vanishing back into the ferns!`,
            involvedIds: [t.id, victim.id],
          });
        }
      }

      // High-INT antivenom brewing (lowered idle rate; heightened when self or teammate is envenomed)
      const poisonedTeammateHere = t.teamId
        ? living.find(
            (ally) =>
              ally.alive &&
              ally.id !== t.id &&
              ally.teamId === t.teamId &&
              ally.location === t.location &&
              (ally.biomeState?.jungleVenomStage ?? 0) > 0 &&
              (ally.biomeState?.jungleAntivenomCount ?? 0) === 0
          )
        : undefined;
      const antivenomCap = (bs.jungleVenomStage ?? 0) > 0 || poisonedTeammateHere ? 2 : 1;
      const brewOdds =
        (bs.jungleVenomStage ?? 0) > 0 || poisonedTeammateHere ? 0.28 : 0.035;
      if (t.int >= 1 && (bs.jungleAntivenomCount ?? 0) < antivenomCap && rng() < brewOdds) {
        bs.jungleAntivenomCount = (bs.jungleAntivenomCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `ANTIVENOM BREWED: ${t.name} crushes medicinal jungle orchids and bromeliad sap into a potent Antivenom Vial (x${bs.jungleAntivenomCount}).`,
          involvedIds: [t.id],
        });
      }

      // Share brewed Antivenom Vial with a poisoned teammate in the same sector
      if ((bs.jungleAntivenomCount ?? 0) > 0 && (bs.jungleVenomStage ?? 0) === 0 && poisonedTeammateHere) {
        const allyBs = ensureTributeBiome(poisonedTeammateHere);
        bs.jungleAntivenomCount = Math.max(0, (bs.jungleAntivenomCount ?? 0) - 1);
        allyBs.jungleVenomStage = 0;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: t.location,
          text: `ANTIVENOM SHARED: Seeing ${poisonedTeammateHere.name} trembling from jungle venom in ${locLabel(state, t.location)}, ${t.name} hands over a brewed Antivenom Vial, purging the toxin!`,
          involvedIds: [t.id, poisonedTeammateHere.id],
        });
      }

      // Venom escalation or antivenom cure
      if ((bs.jungleVenomStage ?? 0) > 0) {
        if ((bs.jungleAntivenomCount ?? 0) > 0) {
          bs.jungleAntivenomCount = Math.max(0, (bs.jungleAntivenomCount ?? 0) - 1);
          bs.jungleVenomStage = 0;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `ANTIVENOM CURE: ${t.name} drinks a bitter vial of orchid Antivenom, purging the jungle toxin cleanly from ${t.name}'s bloodstream!`,
            involvedIds: [t.id],
          });
        } else if (bs.jungleVenomStage === 1 && rng() < 0.35) {
          bs.jungleVenomStage = 2;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `NEUROTOXIN ESCALATION! Untreated jungle fever worsens inside ${t.name}, advancing to Stage 2 Neurotoxin (-2.2 combat)!`,
            involvedIds: [t.id],
          });
        } else if (bs.jungleVenomStage === 2 && rng() < 0.28) {
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `FATAL NEUROTOXIN! Paralytic jungle venom shuts down ${t.name}'s lungs in ${locLabel(state, t.location)}.`,
            involvedIds: [t.id],
          });
          killTributeCb(t, 'untreated tropical jungle neurotoxin', null, logs);
        }
      } else if (rng() < 0.08) {
        bs.jungleVenomStage = 1;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: t.location,
          text: `JUNGLE FEVER: Bitten by venomous canopy insects in ${locLabel(state, t.location)}, ${t.name} contracts Stage 1 Jungle Fever (-1.2 combat until cured with Antivenom).`,
          involvedIds: [t.id],
        });
      }
    }

    // Apex Stalker clash on the jungle floor
    if (sys.jungleApexLocation && sys.jungleApexName) {
      const floorPrey = living.filter(
        (t) => t.alive && t.location === sys.jungleApexLocation && !t.biomeState?.jungleInCanopy
      );
      if (floorPrey.length > 0 && rng() < 0.34) {
        const prey = pick(floorPrey, rng);
        const apexName = sys.jungleApexName;
        if (prey.str >= 2 || prey.dex >= 3) {
          sys.jungleApexLocation = null;
          prey.treatedFood = Math.min(15, prey.treatedFood + 4);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: prey.location,
            text: `APEX SLAIN! The territorial ${apexName} lunges out of the ferns in ${locLabel(state, prey.location)}, but ${prey.name} kills the beast and claims fresh meat!`,
            involvedIds: [prey.id],
          });
        } else if (rng() < 0.35) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: prey.location,
            text: `APEX PREDATOR! The territorial ${apexName} ambushes ${prey.name} on the floor of ${locLabel(state, prey.location)} and drags ${prey.name} into the dense thicket!`,
            involvedIds: [prey.id],
          });
          killTributeCb(prey, `ambushed by the territorial ${apexName}`, null, logs);
        } else {
          prey.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'left arm',
            woundType: `deep claw gashes from the ${apexName}`,
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: prey.location,
            text: `APEX AMBUSH: The ${apexName} slashes ${prey.name} in ${locLabel(state, prey.location)} before ${prey.name} scrambles away into the vines!`,
            involvedIds: [prey.id],
          });
        }
      }
    }
  }

  // --- 46. URBAN RUINS — Sniper Perches, Structural Collapse, Vaults/Power Grid, Acoustics & Drifting Smog ---
  if (biomeId === 'ruins') {
    if (!sys.ruinsInstability) {
      sys.ruinsInstability = { cornucopia: 10, forest: 20, field: 20, lake: 15 };
    }
    if (!sys.ruinsSmogLoc) {
      sys.ruinsSmogLoc = pick(OUTER_LOCATIONS, rng);
    } else if (rng() < 0.45) {
      sys.ruinsSmogLoc = pick(OUTER_LOCATIONS, rng);
    }
    if (!sys.ruinsVaultLoc && rng() < 0.35) {
      sys.ruinsVaultLoc = pick(OUTER_LOCATIONS, rng);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: sys.ruinsVaultLoc,
        text: `SEALED SUBWAY VAULT: A half-buried armored emergency vault is spotted beneath the rubble of ${locLabel(state, sys.ruinsVaultLoc)}!`,
      });
    }

    // Escalate structural instability in occupied sectors & trigger collapses at 80%+
    const occupiedCounts: Record<LocationId, number> = { cornucopia: 0, forest: 0, field: 0, lake: 0 };
    for (const t of living) occupiedCounts[t.location] = (occupiedCounts[t.location] ?? 0) + 1;
    for (const loc of ALL_LOCATIONS) {
      if (occupiedCounts[loc] > 0) {
        sys.ruinsInstability[loc] = Math.min(
          100,
          (sys.ruinsInstability[loc] ?? 15) + 6 + occupiedCounts[loc] * 3
        );
      }
      if ((sys.ruinsInstability[loc] ?? 0) >= 85 && rng() < 0.55) {
        sys.ruinsInstability[loc] = 25;
        sys.ruinsNoiseSector = loc;
        const inLoc = living.filter((t) => t.alive && t.location === loc);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: `STRUCTURAL COLLAPSE! Weakened concrete towers shear apart in ${locLabel(state, loc)}, burying upper perches in thunderous rubble whose echoes boom across nearby blocks!`,
          involvedIds: inLoc.map((x) => x.id),
        });
        for (const m of inLoc) {
          if (m.biomeState) m.biomeState.ruinsHighGround = false;
        }
        if (inLoc.length > 0 && rng() < 0.42) {
          const crushed = pick(inLoc, rng);
          if (crushed.dex >= 2) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: loc,
              text: `${crushed.name} sprints out of a crumbling doorway in ${locLabel(state, loc)} seconds before the roof caves in!`,
              involvedIds: [crushed.id],
            });
          } else if (rng() < 0.35) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: loc,
              text: `CRUSHED IN RUBBLE! Falling masonry seals ${crushed.name} beneath tons of collapsed concrete in ${locLabel(state, loc)}!`,
              involvedIds: [crushed.id],
            });
            killTributeCb(crushed, 'a collapsing urban ruins structure', null, logs);
          } else {
            crushed.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'stomach',
              woundType: 'battered ribs from falling ruins concrete',
              isBlunt: true,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
            });
          }
        }
      }
    }

    // Echoing acoustics: pull a scavenger into noisy sector
    if (sys.ruinsNoiseSector && rng() < 0.45) {
      const listeners = living.filter(
        (t) => t.alive && t.location !== sys.ruinsNoiseSector && (t.courage === 'brave' || t.morality === 'evil')
      );
      if (listeners.length > 0) {
        const hunter = pick(listeners, rng);
        const dest = sys.ruinsNoiseSector;
        hunter.location = dest;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: dest,
          text: `ECHOING ACOUSTICS: Hearing gunfire and collapsing stone echo from ${locLabel(state, dest)}, ${hunter.name} moves in to scavenge the chaos!`,
          involvedIds: [hunter.id],
        });
      }
      sys.ruinsNoiseSector = null;
    }

    // Per-tribute Ruins actions: Sniper perches, Gas Masks, Substation Power, Vault breaching, Tripwires, Smog
    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);

      // Salvage Gas Mask
      if (!bs.ruinsGasMask && rng() < 0.14) {
        bs.ruinsGasMask = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `URBAN SALVAGE: ${t.name} pulls an intact civil-defense Gas Mask from an abandoned fire truck in ${locLabel(state, t.location)}.`,
          involvedIds: [t.id],
        });
      }

      // High-Ground Sniper Perch
      if (!bs.ruinsHighGround && t.dex >= 1 && rng() < 0.18) {
        bs.ruinsHighGround = true;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: t.location,
          text: `HIGH-GROUND PERCH: ${t.name} fortifies a shattered rooftop sniper perch overlooking ${locLabel(state, t.location)} (+1.8 combat & above street smog).`,
          involvedIds: [t.id],
        });
      }

      // Restore Substation Power Grid
      if (!sys.ruinsPowerRestored && t.int >= 2 && rng() < 0.16) {
        sys.ruinsPowerRestored = true;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: t.location,
          text: `POWER GRID RESTORED! ${t.name} hotwires an auxiliary substation in ${locLabel(state, t.location)}—floodlights and electronic vault locks flicker back online across the ruins!`,
          involvedIds: [t.id],
        });
      }

      // Breach Sealed Vault
      if (sys.ruinsVaultLoc && t.location === sys.ruinsVaultLoc && (t.int >= 1 || sys.ruinsPowerRestored) && rng() < 0.55) {
        const vLoc = sys.ruinsVaultLoc;
        sys.ruinsVaultLoc = null;
        bs.ruinsVaultGearBonus = true;
        bs.ruinsGasMask = true;
        t.bandages = Math.min(5, t.bandages + 2);
        if (t.armorId === 'none' || t.armorId === 'padded' || t.armorId === 'leather') {
          t.armorId = 'kevlar';
        }
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: vLoc,
          text: `VAULT BREACHED: ${t.name} cracks open the armored subway vault in ${locLabel(state, vLoc)}, claiming tactical Kevlar armor, medkits, a Gas Mask, and military gear (+1.0 combat)!`,
          involvedIds: [t.id],
        });
      }

      // Wire doorway tripwire (stored with sector so combat trips ambushing enemies!)
      if (!bs.ruinsTripwireSet && t.int >= 1 && rng() < 0.20) {
        bs.ruinsTripwireSet = true;
        bs.ruinsTripwireLoc = t.location;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: t.location,
          text: `BOOBY-TRAPPED STAIRWELL: ${t.name} rigs a salvage wire trap across the stairwell leading into ${t.name}'s hideout in ${locLabel(state, t.location)} (wounds ambushing enemies pre-combat).`,
          involvedIds: [t.id],
        });
      }

      // Drifting Chemical Smog Pocket check
      if (sys.ruinsSmogLoc === t.location && !bs.ruinsGasMask && !bs.ruinsHighGround && rng() < 0.30) {
        t.hunger = Math.min(t.hungerThreshold, t.hunger + 1);
        addInsanity(t, 12);
        if (rng() < 0.22) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: t.location,
            text: `TOXIC CHEMICAL SMOG! A dense pocket of yellow industrial smog engulfs street level in ${locLabel(state, t.location)}, fatally choking ${t.name}!`,
            involvedIds: [t.id],
          });
          killTributeCb(t, 'choking in a drifting urban chemical smog pocket', null, logs);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: t.location,
            text: `CHEMICAL SMOG POCKET: Acrid yellow smog rolls down the avenues of ${locLabel(state, t.location)}, forcing ${t.name} coughing and wheezing out of street-level cover!`,
            involvedIds: [t.id],
          });
        }
      }
    }
  }

  // --- 47. VOLCANIC CALDERA — Magma Pressure, Active Lava Channels, Superheated Tempering, Sulfur Pockets & Thermal Recovery ---
  if (biomeId === 'volcano') {
    const prevPressure = sys.volcanoMagmaPressure ?? 25;
    let nextPressure = Math.min(100, prevPressure + 7 + Math.floor(rng() * 7));
    sys.volcanoMagmaPressure = nextPressure;

    // Shift Sulfur Gas Pocket (favors Ash Flats / outer sectors)
    if (!sys.volcanoSulfurLoc || rng() < 0.42) {
      sys.volcanoSulfurLoc = rng() < 0.55 ? 'field' : pick(OUTER_LOCATIONS, rng);
    }

    // Above 55% pressure, crack open an active lava fissure (stays active across several phases for lava combat!)
    if (nextPressure >= 55 && !sys.volcanoActiveLavaLoc) {
      sys.volcanoActiveLavaLoc = pick(OUTER_LOCATIONS, rng);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: sys.volcanoActiveLavaLoc,
        text: `MAGMA FISSURE CRACKS OPEN! Caldera pressure hits ${nextPressure}%, splitting glowing rivers of molten lava across ${locLabel(state, sys.volcanoActiveLavaLoc)}!`,
      });
    }

    // Venting eruption at 100% pressure
    if (nextPressure >= 100) {
      const eruptLoc = sys.volcanoActiveLavaLoc ?? pick(OUTER_LOCATIONS, rng);
      const caught = living.filter((t) => t.alive && t.location === eruptLoc);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: eruptLoc,
        text: `CALDERA VENT ERUPTION! Pressure peaks at 100% and blasts roaring magma jets across ${locLabel(state, eruptLoc)}, forcing everyone to scramble for high basalt ground as caldera pressure vents!`,
        involvedIds: caught.map((c) => c.id),
      });
      for (const c of caught) {
        if (c.dex >= 2 || rng() < 0.55) {
          const safeDest = pick(ALL_LOCATIONS.filter((l) => l !== eruptLoc), rng);
          c.location = safeDest;
        } else if (rng() < 0.35) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: eruptLoc,
            text: `CONSUMED BY MAGMA! A surging molten wave overtakes ${c.name} in ${locLabel(state, eruptLoc)}!`,
            involvedIds: [c.id],
          });
          killTributeCb(c, 'an erupting caldera magma fissure', null, logs);
        } else {
          c.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'right leg',
            woundType: 'searing caldera lava-splatter burns',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 3,
          });
        }
      }
      sys.volcanoMagmaPressure = 20;
      sys.volcanoActiveLavaLoc = null;
    }

    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);
      if ((bs.volcanoSuperheatedTurns ?? 0) > 0) {
        bs.volcanoSuperheatedTurns = Math.max(0, (bs.volcanoSuperheatedTurns ?? 1) - 1);
      }
      if ((bs.volcanoSulfurChokedTurns ?? 0) > 0) {
        bs.volcanoSulfurChokedTurns = Math.max(0, (bs.volcanoSulfurChokedTurns ?? 1) - 1);
      }

      // Active Lava Channel hazard (force occasional evacuation while leaving enough fighters for lava combat!)
      if (sys.volcanoActiveLavaLoc === t.location && rng() < 0.18) {
        const escapeLoc = pick(ALL_LOCATIONS.filter((l) => l !== t.location), rng);
        t.location = escapeLoc;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: escapeLoc,
          text: `LAVA EVACUATION: Crawling rivers of magma cut off ${locLabel(state, sys.volcanoActiveLavaLoc)}, forcing ${t.name} to retreat to ${locLabel(state, escapeLoc)}.`,
          involvedIds: [t.id],
        });
      }

      // Craft Wet-Cloth Ash Respirator at Thermal Springs (trimmed rate)
      if (!bs.volcanoHasAshRespirator && (t.location === 'lake' || t.int >= 2) && rng() < 0.11) {
        bs.volcanoHasAshRespirator = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `ASH RESPIRATOR CRAFTED: ${t.name} soaks cloth strips in mineral water from ${locLabel(state, t.location)} to fashion a Wet-Cloth Ash Respirator against toxic sulfur fumes.`,
          involvedIds: [t.id],
        });
      }

      // Sulfur Gas Pocket asphyxiation (trimmed rate)
      if (sys.volcanoSulfurLoc === t.location && !bs.volcanoHasAshRespirator && rng() < 0.20) {
        bs.volcanoSulfurChokedTurns = 2;
        t.hunger = Math.min(t.hungerThreshold, t.hunger + 1);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: t.location,
          text: `SULFUR GAS POCKET: Yellow volcanic fumes pool across ${locLabel(state, t.location)}, leaving ${t.name} hacking and gasping (-1.4 combat & ruined stealth without an Ash Respirator)!`,
          involvedIds: [t.id],
        });
      }

      // Superheated Weapon Tempering near Thermal Springs or Obsidian Spire (trimmed rate)
      if (
        (t.location === 'lake' || t.location === 'cornucopia') &&
        t.weaponId !== 'fists' &&
        (bs.volcanoSuperheatedTurns ?? 0) === 0 &&
        rng() < 0.12
      ) {
        bs.volcanoSuperheatedTurns = 3;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: t.location,
          text: `VOLCANIC FORGE TEMPERING: Holding ${t.name}'s weapon over a glowing thermal vent in ${locLabel(state, t.location)}, ${t.name} tempers a Superheated Blade (+1.6 combat & searing burn wounds)!`,
          involvedIds: [t.id],
        });
      }

      // Thermal Spring Recovery (heals wounds faster) — paired with active Steam-Veil Ambush risk in encounters!
      if (t.location === 'lake' && t.criticalInjuries.length > 0 && rng() < 0.34) {
        const inj = t.criticalInjuries[0];
        inj.daysRemaining = Math.max(0, (inj.daysRemaining ?? 1) - 1);
        if (inj.daysRemaining <= 0) t.criticalInjuries.shift();
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: 'lake',
          text: `THERMAL SPRING SOAK: Steaming mineral pools at ${locLabel(state, 'lake')} soothe ${t.name}'s wounds, accelerating recovery—though dense steam masks approaching rivals.`,
          involvedIds: [t.id],
        });
      }
    }
  }

  // --- 48. FLOODED BAYOU — Water Table & Dugout Skiffs, Mud Bogging, Gator-Bait Ambushes, Wisps, Marsh-Gas & Swamp Fever ---
  if (biomeId === 'bayou') {
    const isRain = Boolean(state.isThunderstormPhase);
    const prevWater = sys.bayouWaterTable ?? 40;
    sys.bayouWaterTable = Math.max(
      20,
      Math.min(100, prevWater + (isRain ? 22 : rng() < 0.55 ? 8 : -5))
    );
    sys.bayouWispLoc = isNight ? pick(OUTER_LOCATIONS, rng) : null;
    if (!sys.bayouMarshGasLoc || rng() < 0.4) {
      sys.bayouMarshGasLoc = rng() < 0.6 ? 'field' : 'lake';
    }

    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);

      // Mud Bogging in Sinking Marsh for Tier 3+ heavy armor (checks actual ARMORS tier so Bayou custom armors trigger!)
      const armorTier = ARMORS[t.armorId]?.tier ?? 0;
      const nowBogged = t.location === 'field' && armorTier >= 3 && !bs.bayouHasSkiff && (sys.bayouWaterTable ?? 40) >= 40;
      if (nowBogged && !bs.bayouBoggedDown) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'field',
          text: `MUD-BOGGED: Heavy ${ARMORS[t.armorId]?.name ?? 'armor'} drags ${t.name} thigh-deep into the flooded mire of ${locLabel(state, 'field')} (-1.0 combat & sluggish retreats without a Dugout Skiff)!`,
          involvedIds: [t.id],
        });
      }
      bs.bayouBoggedDown = nowBogged;

      // Build Dugout Skiff / Pole-Raft (more selective so Skiffs are prized and Skiff Evasion shines!)
      if (!bs.bayouHasSkiff && (t.location === 'forest' || (t.location === 'lake' && t.int >= 1)) && rng() < 0.08) {
        bs.bayouHasSkiff = true;
        bs.bayouBoggedDown = false;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `DUGOUT SKIFF BUILT: ${t.name} lashes hollow cypress logs into a silent Pole-Raft Skiff (+1.2 flooded combat edge & effortless water escapes)!`,
          involvedIds: [t.id],
        });
      }

      // Spanish-Moss Canopy Blinds in Cypress Canopy
      if (t.location === 'forest' && !bs.bayouInMossBlind && rng() < 0.22) {
        bs.bayouInMossBlind = true;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: 'forest',
          text: `MOSS-CURTAIN BLIND: ${t.name} weaves hanging Spanish moss high in ${locLabel(state, 'forest')} into a concealed canopy blind (+1.1 ambush edge & weighted snare-nets).`,
          involvedIds: [t.id],
        });
      } else if (t.location !== 'forest') {
        bs.bayouInMossBlind = false;
      }

      // Swamp Fever (cured by self OR teammate sharing Cypress Poultice / medicinal herbs!)
      if ((bs.bayouSwampFeverTurns ?? 0) > 0) {
        const poulticeAlly = t.teamId
          ? living.find(
              (a) =>
                a.alive &&
                a.id !== t.id &&
                a.teamId === t.teamId &&
                a.location === t.location &&
                (a.hasCypressPoultice || a.medicinalHerbs > 0)
            )
          : undefined;
        if (t.hasCypressPoultice || t.medicinalHerbs > 0) {
          if (!t.hasCypressPoultice) t.medicinalHerbs = Math.max(0, t.medicinalHerbs - 1);
          bs.bayouSwampFeverTurns = 0;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `SWAMP FEVER CURED: ${t.name} applies a bitter Cypress Poultice, breaking the bayou fever cleanly!`,
            involvedIds: [t.id],
          });
        } else if (poulticeAlly) {
          if (!poulticeAlly.hasCypressPoultice) {
            poulticeAlly.medicinalHerbs = Math.max(0, poulticeAlly.medicinalHerbs - 1);
          }
          bs.bayouSwampFeverTurns = 0;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `SWAMP FEVER CURED: Seeing ${t.name} shaking in ${locLabel(state, t.location)}, ${poulticeAlly.name} shares a bitter Cypress Poultice, breaking ${t.name}'s bayou fever!`,
            involvedIds: [poulticeAlly.id, t.id],
          });
        } else if (t.location === 'forest' && t.int >= 1 && rng() < 0.28) {
          bs.bayouSwampFeverTurns = 0;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: t.location,
            text: `SWAMP FEVER CURED: ${t.name} strips cypress bark and crushed moss in ${locLabel(state, 'forest')} to brew an emergency poultice, breaking the swamp fever!`,
            involvedIds: [t.id],
          });
        } else {
          bs.bayouSwampFeverTurns = Math.max(0, (bs.bayouSwampFeverTurns ?? 1) - 1);
        }
      } else if (!t.hasCypressPoultice && (t.location === 'field' || t.location === 'lake') && rng() < 0.11) {
        bs.bayouSwampFeverTurns = 3;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: t.location,
          text: `SWAMP FEVER: Stagnant bog water and biting mosquitoes in ${locLabel(state, t.location)} saddle ${t.name} with shaking Swamp Fever (-1.3 combat until cured by a Cypress Poultice)!`,
          involvedIds: [t.id],
        });
      }

      // Nighttime Will-o'-the-Wisp Lure
      if (isNight && sys.bayouWispLoc === t.location && t.int <= 1 && rng() < 0.24) {
        const lureLoc = pick(OUTER_LOCATIONS, rng);
        t.location = lureLoc;
        addInsanity(t, 10);
        if (rng() < 0.25) {
          t.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'right leg',
            woundType: 'cypress-root snare gash after chasing marsh wisps',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: lureLoc,
            text: `WILL-O'-THE-WISP LURE: Hypnotized by drifting blue marsh-gas lights in the dark, ${t.name} stumbles into submerged cypress snags in ${locLabel(state, lureLoc)} and slices a leg open!`,
            involvedIds: [t.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: lureLoc,
            text: `WILL-O'-THE-WISP LURE: Ghostly marsh lights draw ${t.name} off-trail through waist-deep blackwater into ${locLabel(state, lureLoc)}.`,
            involvedIds: [t.id],
          });
        }
      }

      // Gator-Bait Ambush (cunning tribute tosses meat to lure gators onto a rival!)
      if (
        (t.location === 'lake' || t.location === 'field') &&
        (t.treatedFood >= 1 || t.untreatedFood >= 1) &&
        (t.int >= 1 || t.morality === 'evil') &&
        rng() < 0.16
      ) {
        const targets = living.filter(
          (r) => r.alive && r.id !== t.id && r.location === t.location && (!t.teamId || r.teamId !== t.teamId)
        );
        if (targets.length > 0) {
          const vic = pick(targets, rng);
          if (t.untreatedFood > 0) t.untreatedFood -= 1;
          else t.treatedFood = Math.max(0, t.treatedFood - 1);
          if (vic.dex >= 3 || vic.biomeState?.bayouHasSkiff) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: t.location,
              text: `GATOR-BAIT AMBUSH: ${t.name} flings bloody bait toward ${vic.name}'s camp in ${locLabel(state, t.location)}—a massive bull alligator lunges from the reeds, but ${vic.name} vaults clear just in time!`,
              involvedIds: [t.id, vic.id],
            });
          } else if (rng() < 0.30) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: t.location,
              text: `GATOR-BAIT AMBUSH! ${t.name} baits a monstrous bayou gator straight into ${vic.name}'s camp in ${locLabel(state, t.location)}, dragging ${vic.name} beneath the blackwater!`,
              involvedIds: [t.id, vic.id],
            });
            killTributeCb(vic, `a bayou alligator lured by ${t.name}`, t.id, logs);
          } else {
            vic.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'left leg',
              woundType: 'crushing alligator bite from a gator-bait ambush',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 3,
            });
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: t.location,
              text: `GATOR-BAIT AMBUSH! ${t.name} tosses raw meat near ${vic.name} in ${locLabel(state, t.location)}, drawing a snapping bull gator that clamps onto ${vic.name}'s leg before breaking off!`,
              involvedIds: [t.id, vic.id],
            });
          }
        }
      }
    }
  }

  // --- 49. SUBTERRANEAN CRYSTAL CAVERN — Darkness/Lantern Tradeoff, Acoustic Resonance, Prismatic Flash, Quartz Caltrops & Spore Harvest ---
  if (biomeId === 'cavern') {
    const prevRes = sys.cavernResonance ?? 15;
    sys.cavernResonance = Math.min(100, prevRes + 4 + Math.floor(rng() * 5));

    // Echoing combat/noise pulls nearby scavengers BEFORE shatter clears cavernEchoSector!
    if (sys.cavernEchoSector && rng() < 0.60) {
      const listeners = living.filter(
        (t) => t.alive && t.location !== sys.cavernEchoSector && (t.courage === 'brave' || t.morality === 'evil' || t.int >= 2)
      );
      if (listeners.length > 0) {
        const stalker = pick(listeners, rng);
        const dest = sys.cavernEchoSector;
        stalker.location = dest;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: dest,
          text: `CAVERN ECHOES: Bouncing tunnel acoustics carry sounds of battle from ${locLabel(state, dest)}, drawing ${stalker.name} toward the commotion!`,
          involvedIds: [stalker.id],
        });
      }
      sys.cavernEchoSector = null;
    }

    // Peak Resonance -> Ceiling Quartz Shatter!
    if ((sys.cavernResonance ?? 0) >= 88) {
      const shatterLoc = sys.cavernEchoSector ?? pick(OUTER_LOCATIONS, rng);
      const under = living.filter((t) => t.alive && t.location === shatterLoc);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: shatterLoc,
        text: `CRYSTAL RESONANCE SHATTER! Reverberating echoes peak at ${sys.cavernResonance}%—razor-sharp quartz stalactites shear off the ceiling across ${locLabel(state, shatterLoc)}!`,
        involvedIds: under.map((u) => u.id),
      });
      for (const u of under) {
        if (u.dex >= 2 || rng() < 0.52) continue;
        if (rng() < 0.30) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: shatterLoc,
            text: `IMPALED BY QUARTZ! A tumbling spire of crystal crushes ${u.name} in ${locLabel(state, shatterLoc)}!`,
            involvedIds: [u.id],
          });
          killTributeCb(u, 'shattering overhead cavern quartz stalactites', null, logs);
        } else {
          u.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'left arm',
            woundType: 'razor-sharp crystal shrapnel lacerations',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
          });
        }
      }
      sys.cavernResonance = 18;
      sys.cavernEchoSector = null;
    }

    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);

      // Scavenge a Bioluminescent Lantern at Quartz Pillar (cornucopia) or Underground River (lake)
      if (!t.hasGlowLantern && (t.location === 'cornucopia' || t.location === 'lake') && rng() < 0.14) {
        t.hasGlowLantern = true;
        bs.cavernLanternDoused = false;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `BIOLUMINESCENT LANTERN SCAVENGED: ${t.name} pries a glowing cave-crystal Lantern from a luminous seam in ${locLabel(state, t.location)}, banishing pitch darkness!`,
          involvedIds: [t.id],
        });
      }

      bs.cavernInDarkness = !t.hasGlowLantern;

      // Lantern Douse toggle or Glowing Crystal Decoy toss
      if (t.hasGlowLantern) {
        if (!bs.cavernLanternDoused && t.int >= 2 && rng() < 0.14) {
          const decoyDest = pick(OUTER_LOCATIONS.filter((l) => l !== t.location), rng);
          const dupes = living.filter(
            (r) => r.alive && r.id !== t.id && r.location !== decoyDest && (!t.teamId || r.teamId !== t.teamId)
          );
          if (dupes.length > 0) {
            const lured = pick(dupes, rng);
            lured.location = decoyDest;
            logs.push({
              id: makeEntryId(),
              category: 'movement',
              locationId: decoyDest,
              text: `GLOWING CRYSTAL DECOY: ${t.name} chips a bright phosphor shard off ${t.name}'s lantern and skims it down a side shaft into ${locLabel(state, decoyDest)}, luring ${lured.name} onto a false trail!`,
              involvedIds: [t.id, lured.id],
            });
          }
        } else if (!bs.cavernLanternDoused && (t.courage === 'cowardly' || t.int >= 2) && rng() < 0.20) {
          bs.cavernLanternDoused = true;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: t.location,
            text: `LANTERN DOUSED: ${t.name} shutters ${t.name}'s Bioluminescent Lantern, vanishing into the pitch-black stalagmites to avoid giving away position.`,
            involvedIds: [t.id],
          });
        } else if (bs.cavernLanternDoused && rng() < 0.35) {
          bs.cavernLanternDoused = false;
        }
      }

      // Prismatic Flash-Blind setup (INT >= 1 with lit lantern near quartz spires)
      if (t.hasGlowLantern && !bs.cavernLanternDoused && !bs.cavernFlashBlindReady && t.int >= 1 && rng() < 0.24) {
        bs.cavernFlashBlindReady = true;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: t.location,
          text: `PRISMATIC REFRACTION: ${t.name} angles a Bioluminescent Lantern against faceted quartz mirrors in ${locLabel(state, t.location)}, priming a dazzling Prismatic Flash-Blind (+1.4 opening strike)!`,
          involvedIds: [t.id],
        });
      }

      // Rig Quartz Caltrops in Stalagmite Labyrinth or current tunnel
      if (!bs.cavernCaltropsLoc && t.int >= 1 && rng() < 0.18) {
        bs.cavernCaltropsLoc = t.location;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: t.location,
          text: `QUARTZ CALTROPS: ${t.name} scatters needle-sharp crystal splinters across a dark tunnel chokepoint in ${locLabel(state, t.location)} (wounds incoming foes pre-combat).`,
          involvedIds: [t.id],
        });
      }

      // Bioluminescent Spore Harvest in Fungus Grove (field)
      if (t.location === 'field' && rng() < 0.32) {
        if (t.criticalInjuries.length > 0 || t.hunger >= 2) {
          t.hunger = Math.max(0, t.hunger - 2);
          if (t.criticalInjuries.length > 0) t.criticalInjuries.shift();
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: 'field',
            text: `LUMINOUS HEALING SPORES: ${t.name} harvests glowing blue mycelia in ${locLabel(state, 'field')}, soothing wounds and banishing hunger!`,
            involvedIds: [t.id],
          });
        } else if ((bs.cavernSporeBombs ?? 0) < 2) {
          bs.cavernSporeBombs = (bs.cavernSporeBombs ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: 'field',
            text: `HALLUCINOGENIC SPORE-BOMB: ${t.name} seals violet psychoactive cave spores inside a brittle fungal sac (Spore-Bombs x${bs.cavernSporeBombs}) to throw mid-combat!`,
            involvedIds: [t.id],
          });
        }
      }
    }
  }

  // --- 50. HIGH-ALTITUDE ALPINE PEAKS — Hypoxia/Acclimatization, Oxygen Canisters, Avalanche Risk, Ridge High-Ground & Whiteout Ice-Caves ---
  if (biomeId === 'alpine') {
    const isBlizzard = Boolean(state.isThunderstormPhase || state.isFoggy);
    sys.alpineWhiteoutActive = isBlizzard || rng() < 0.28;
    const prevRisk = sys.alpineAvalancheRisk ?? 20;
    sys.alpineAvalancheRisk = Math.min(100, prevRisk + (sys.alpineWhiteoutActive ? 18 : 9));
    sys.alpineIceCaveLoc = sys.alpineWhiteoutActive ? pick(['forest', 'field'] as LocationId[], rng) : null;

    // Whiteout Ice-Cave Forced Shelter (pulls nearby Wind Ridge tributes into shared ice-cave!)
    if (sys.alpineWhiteoutActive && sys.alpineIceCaveLoc && rng() < 0.45) {
      const exposed = living.filter((t) => t.alive && (t.location === 'field' || t.location === 'cornucopia'));
      if (exposed.length >= 2) {
        const sheltered = exposed.slice(0, Math.min(3, exposed.length));
        for (const s of sheltered) s.location = sys.alpineIceCaveLoc;
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: sys.alpineIceCaveLoc,
          text: `WHITEOUT ICE-CAVE SHELTER: Howling ridge windchill snuffs out fires and forces ${sheltered.map((s) => s.name).join(', ')} into the same narrow ice-cave in ${locLabel(state, sys.alpineIceCaveLoc)}!`,
          involvedIds: sheltered.map((s) => s.id),
        });
      }
    }

    // Triggered Controlled Avalanche (INT >= 2 or Climbing Crampons when risk >= 55%)
    if ((sys.alpineAvalancheRisk ?? 0) >= 55 && rng() < 0.42) {
      const triggers = living.filter(
        (t) => t.alive && (t.int >= 2 || t.hasClimbingCrampons) && (t.location === 'field' || t.location === 'cornucopia')
      );
      const lowerTargets = living.filter((t) => t.alive && (t.location === 'forest' || t.location === 'lake'));
      if (triggers.length > 0 && lowerTargets.length > 0) {
        const saboteur = pick(triggers, rng);
        const victims = lowerTargets.filter((v) => !saboteur.teamId || v.teamId !== saboteur.teamId);
        if (victims.length > 0) {
          const hit = pick(victims, rng);
          sys.alpineAvalancheRisk = 20;
          const ropeRescuer = hit.teamId
            ? living.find(
                (a) =>
                  a.alive &&
                  a.id !== hit.id &&
                  a.teamId === hit.teamId &&
                  a.location === hit.location &&
                  a.biomeState?.alpineHasRopeAnchor
              )
            : undefined;
          if (hit.hasClimbingCrampons || hit.biomeState?.alpineHasRopeAnchor) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: hit.location,
              text: `TRIGGERED AVALANCHE! ${saboteur.name} dislodges an unstable snow cornice above ${locLabel(state, hit.location)}, sending a roaring wall of snow down—but ${hit.name}'s Crampons & Rope Anchor hold fast!`,
              involvedIds: [saboteur.id, hit.id],
            });
          } else if (ropeRescuer) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: hit.location,
              text: `ROPE ANCHOR TEAM RESCUE! ${saboteur.name} triggers a roaring avalanche into ${locLabel(state, hit.location)}, but ${ropeRescuer.name} belays ${hit.name} on an anchored climbing rope, hauling ${hit.name} above the snowslide!`,
              involvedIds: [saboteur.id, ropeRescuer.id, hit.id],
            });
          } else if (rng() < 0.34) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: hit.location,
              text: `TRIGGERED AVALANCHE! ${saboteur.name} deliberately sets off a thundering avalanche from the upper ridge, burying ${hit.name} beneath tons of crushing snow in ${locLabel(state, hit.location)}!`,
              involvedIds: [saboteur.id, hit.id],
            });
            killTributeCb(hit, `a controlled avalanche triggered by ${saboteur.name}`, saboteur.id, logs);
          } else {
            hit.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'stomach',
              woundType: 'crushed ribs from a triggered alpine avalanche',
              isBlunt: true,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
            });
            const scatterLoc = pick(ALL_LOCATIONS.filter((l) => l !== hit.location), rng);
            hit.location = scatterLoc;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: scatterLoc,
              text: `TRIGGERED AVALANCHE! ${saboteur.name} drops an unstable snowpack onto ${hit.name}, battering and sweeping ${hit.name} downslope into ${locLabel(state, scatterLoc)}!`,
              involvedIds: [saboteur.id, hit.id],
            });
          }
        }
      }
    }

    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);
      if ((bs.alpineOxygenBoostTurns ?? 0) > 0) {
        bs.alpineOxygenBoostTurns = Math.max(0, (bs.alpineOxygenBoostTurns ?? 1) - 1);
      }

      // Hypoxia / Altitude Acclimatization on high sectors (trimmed hypoxia tick rate)
      const isHighAltitude = t.location === 'cornucopia' || t.location === 'field';
      if (isHighAltitude) {
        if (!bs.alpineAcclimatized) {
          bs.alpineAcclimProgress = (bs.alpineAcclimProgress ?? 0) + (t.str >= 2 || t.courage === 'brave' ? 2 : 1);
          if (bs.alpineAcclimProgress >= 4) {
            bs.alpineAcclimatized = true;
            bs.alpineHypoxia = 0;
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              locationId: t.location,
              text: `ALTITUDE ACCLIMATIZED: ${t.name}'s lungs adapt to the thin mountain air atop ${locLabel(state, t.location)}, permanently shrugging off Hypoxia!`,
              involvedIds: [t.id],
            });
          } else if (rng() < 0.28) {
            bs.alpineHypoxia = Math.min(3, (bs.alpineHypoxia ?? 0) + 1);
            if ((bs.alpineOxygenCanisters ?? 0) > 0) {
              bs.alpineOxygenCanisters = Math.max(0, (bs.alpineOxygenCanisters ?? 1) - 1);
              bs.alpineHypoxia = 0;
              bs.alpineOxygenBoostTurns = 2;
              logs.push({
                id: makeEntryId(),
                category: 'medical',
                locationId: t.location,
                text: `OXYGEN CANISTER USED: ${t.name} cracks a pressurized Oxygen Canister on ${locLabel(state, t.location)}, instantly clearing Hypoxia and surging with crisp mountain stamina (+1.5 combat)!`,
                involvedIds: [t.id],
              });
            } else if (bs.alpineHypoxia === 1) {
              logs.push({
                id: makeEntryId(),
                category: 'medical',
                locationId: t.location,
                text: `ALTITUDE HYPOXIA: Thin freezing air on ${locLabel(state, t.location)} leaves ${t.name} dizzy and breathless (Hypoxia Lv.1, -0.7 combat until acclimatized or descending).`,
                involvedIds: [t.id],
              });
            }
          }
        }
      } else if ((bs.alpineHypoxia ?? 0) > 0) {
        bs.alpineHypoxia = Math.max(0, (bs.alpineHypoxia ?? 1) - 1);
      }

      // Scavenge Oxygen Canister or rig Rope Anchor & High-Ground Ledge
      if ((bs.alpineOxygenCanisters ?? 0) === 0 && t.location === 'cornucopia' && rng() < 0.22) {
        bs.alpineOxygenCanisters = 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'cornucopia',
          text: `OXYGEN CANISTER FOUND: ${t.name} salvages a pressurized mountaineering Oxygen Canister from a supply crate at ${locLabel(state, 'cornucopia')}!`,
          involvedIds: [t.id],
        });
      }
      if (!bs.alpineHasRopeAnchor && (t.hasClimbingCrampons || t.int >= 1) && rng() < 0.18) {
        bs.alpineHasRopeAnchor = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `ROPE ANCHOR RIGGED: ${t.name} drives iron pitons and alpine climbing rope into a harness, guarding against cliff falls and unlocking ridge shortcuts!`,
          involvedIds: [t.id],
        });
      }
      // Active Rope-Anchor Ridge Shortcut movement (reposition rapidly across cliffs to safer or vantage sectors)
      if (bs.alpineHasRopeAnchor && !state.finalEventOccurred && rng() < 0.14) {
        const shortcutDest: LocationId =
          t.location === 'lake' || t.location === 'forest'
            ? 'field'
            : (bs.alpineHypoxia ?? 0) > 0
            ? 'lake'
            : 'forest';
        if (shortcutDest !== t.location) {
          t.location = shortcutDest;
          bs.alpineHighGround = shortcutDest === 'field' || shortcutDest === 'forest';
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: shortcutDest,
            text: `RIDGE SHORTCUT: Clipping ${t.name}'s Rope Anchor across a sheer granite drop, ${t.name} rappels rapidly into ${locLabel(state, shortcutDest)} ahead of ground patrols!`,
            involvedIds: [t.id],
          });
        }
      }
      if ((t.location === 'forest' || t.location === 'field') && !bs.alpineHighGround && (t.hasClimbingCrampons || bs.alpineHasRopeAnchor || t.dex >= 2) && rng() < 0.16) {
        bs.alpineHighGround = true;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: t.location,
          text: `RIDGE HIGH-GROUND: ${t.name} climbs onto a sheer granite ledge overlooking ${locLabel(state, t.location)} (+1.3 combat advantage & drop-off leverage).`,
          involvedIds: [t.id],
        });
      } else if (t.location !== 'forest' && t.location !== 'field') {
        bs.alpineHighGround = false;
      }
    }
  }

  // --- 51. GOLDEN SAVANNA — Drought & Watering Hole Truces/Snaps, Tallgrass Stalking, Spreading Brushfires, Migrating Herds & Vultures/Hyenas ---
  if (biomeId === 'savanna') {
    const isHeat = Boolean(state.isHeatwaveDay);
    const isRain = Boolean(state.isThunderstormPhase);
    const prevPool = sys.savannaWaterHoleLevel ?? 85;
    sys.savannaWaterHoleLevel = isRain
      ? Math.min(100, prevPool + 30)
      : Math.max(15, prevPool - (isHeat ? 14 : 7));

    // Migrate Megafauna Herd across outer sectors
    sys.savannaHerdLoc = pick(OUTER_LOCATIONS, rng);

    // Spreading Brushfire continuation (can jump across dry sectors and burn/kill trapped tributes!)
    if (sys.savannaBrushfireLoc && !isRain) {
      const fireLoc = sys.savannaBrushfireLoc;
      const trapped = living.filter((t) => t.alive && t.location === fireLoc);
      if (trapped.length > 0 && rng() < 0.65) {
        const victim = pick(trapped, rng);
        if (victim.biomeState) victim.biomeState.savannaStalking = false;
        if ((victim.dex <= 1 || victim.criticalInjuries.length > 0) && rng() < 0.36) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: fireLoc,
            text: `RAGING SAVANNA WILDFIRE! Shifting trade winds whip the brushfire in ${locLabel(state, fireLoc)} into a towering inferno that overtakes and consumes ${victim.name}!`,
            involvedIds: [victim.id],
          });
          killTributeCb(victim, 'a roaring wind-driven savanna brushfire', null, logs);
        } else {
          const safeDest = pick(ALL_LOCATIONS.filter((l) => l !== fireLoc), rng);
          victim.location = safeDest;
          victim.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'left arm',
            woundType: 'blistering savanna wildfire burns',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: safeDest,
            text: `SPREADING BRUSHFIRE: Choking smoke and leaping sparks force ${victim.name} out of ${locLabel(state, fireLoc)} into ${locLabel(state, safeDest)} with blistering burns!`,
            involvedIds: [victim.id],
          });
        }
      }
      if (rng() < 0.48) {
        const nextBurn: LocationId = fireLoc === 'field' ? 'forest' : 'field';
        sys.savannaBrushfireLoc = nextBurn;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: nextBurn,
          text: `BRUSHFIRE SPREADS! Dry gale winds carry glowing embers straight into ${locLabel(state, nextBurn)}, igniting another wall of golden flames!`,
        });
      } else {
        sys.savannaBrushfireLoc = null;
      }
    } else if (isRain) {
      sys.savannaBrushfireLoc = null;
    }

    // Circling Vultures tip off nearby scavengers AND draw hungry Spotted Hyenas!
    if (sys.savannaVultureLoc && rng() < 0.62) {
      const vLoc = sys.savannaVultureLoc;
      const scavengers = living.filter((t) => t.alive && t.location !== vLoc);
      let drawnScav: TributeState | null = null;
      if (scavengers.length > 0) {
        drawnScav = pick(scavengers, rng);
        drawnScav.location = vLoc;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: vLoc,
          text: `CIRCLING VULTURES: Spotting a wheeling funnel of vultures spiraling above ${locLabel(state, vLoc)}, ${drawnScav.name} heads straight there to scavenge the fallen's supplies!`,
          involvedIds: [drawnScav.id],
        });
      }
      // Hyena pack drawn by the same circling vultures!
      const atCarcass = living.filter((t) => t.alive && t.location === vLoc);
      if (atCarcass.length > 0 && rng() < 0.50) {
        const prey = drawnScav && drawnScav.alive ? drawnScav : pick(atCarcass, rng);
        if (prey.str >= 2 || prey.dex >= 3) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: vLoc,
            text: `HYENA SCAVENGER CLASH: A cackling pack of Spotted Hyenas charges in beneath the circling vultures in ${locLabel(state, vLoc)}, but ${prey.name} beats them back and keeps the loot!`,
            involvedIds: [prey.id],
          });
        } else if (rng() < 0.34) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: vLoc,
            text: `HYENA PACK AMBUSH! Drawn by the circling vultures over ${locLabel(state, vLoc)}, a ferocious pack of Spotted Hyenas surrounds and tears down ${prey.name}!`,
            involvedIds: [prey.id],
          });
          killTributeCb(prey, 'a pack of scavenging spotted hyenas drawn by circling vultures', null, logs);
        } else {
          prey.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'right leg',
            woundType: 'crushing hyena-pack bite wounds',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
          });
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: vLoc,
            text: `HYENA PACK CLASH: Cackling Spotted Hyenas burst into ${locLabel(state, vLoc)} beneath the vultures, mauling ${prey.name}'s leg before ${prey.name} breaks free!`,
            involvedIds: [prey.id],
          });
        }
      }
      sys.savannaVultureLoc = null;
    }

    // Shrinking Watering Hole Truce, Ambush Snap, or Predator Crash!
    const atWaterHole = living.filter((t) => t.alive && t.location === 'lake');
    if (atWaterHole.length >= 2 && (sys.savannaWaterHoleLevel ?? 85) <= 72 && rng() < 0.48) {
      const a = atWaterHole[0];
      const b = atWaterHole.find((x) => !a.teamId || x.teamId !== a.teamId);
      if (b) {
        const roll = rng();
        const ruthless = a.morality === 'evil' ? a : b.morality === 'evil' ? b : null;
        if (ruthless && roll < 0.32) {
          const target = ruthless.id === a.id ? b : a;
          ruthless.thirst = 0;
          if (rng() < 0.32 && target.dex <= 1) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: 'lake',
              text: `WATERING HOLE BETRAYAL! Feigning an uneasy truce at the shrinking ${locLabel(state, 'lake')}, ${ruthless.name} lunges while ${target.name} kneels to drink and slays ${target.name} on the mudbank!`,
              involvedIds: [ruthless.id, target.id],
            });
            killTributeCb(target, `ambushed during a watering hole truce by ${ruthless.name}`, ruthless.id, logs);
          } else {
            target.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'left arm',
              woundType: 'treacherous watering-hole ambush slash',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
            });
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: 'lake',
              text: `WATERING HOLE TRUCE SHATTERED! ${ruthless.name} breaks the silent ceasefire at ${locLabel(state, 'lake')}, slashing ${target.name} across the bank before ${target.name} scrambles back!`,
              involvedIds: [ruthless.id, target.id],
            });
          }
        } else if (roll < 0.56) {
          const target = rng() < 0.5 ? a : b;
          const beast = rng() < 0.5 ? 'Nile Crocodile' : 'Savanna Lioness';
          if (target.dex <= 1 && rng() < 0.36) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: 'lake',
              text: `WATERING HOLE PREDATOR CRASH! A massive ${beast} erupts from the reeds during the tense standoff at ${locLabel(state, 'lake')}, dragging ${target.name} down in a spray of mud!`,
              involvedIds: [a.id, b.id],
            });
            killTributeCb(target, `a ${beast.toLowerCase()} ambushing the shrinking watering hole`, null, logs);
          } else {
            target.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'right leg',
              woundType: `savage ${beast.toLowerCase()} mauling at the watering hole`,
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
            });
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: 'lake',
              text: `WATERING HOLE PREDATOR CRASH! A lurking ${beast} shatters the fragile truce between ${a.name} and ${b.name} at ${locLabel(state, 'lake')}, mauling ${target.name} as both scatter!`,
              involvedIds: [a.id, b.id],
            });
          }
        } else {
          a.thirst = 0;
          b.thirst = 0;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: 'lake',
            text: `WATERING HOLE TRUCE: With ${locLabel(state, 'lake')} shrinking to ${sys.savannaWaterHoleLevel}%, ${a.name} and ${b.name} hold an uneasy weapon-drawn standoff while drinking from opposite banks before backing away.`,
            involvedIds: [a.id, b.id],
          });
        }
      }
    }

    // Migrating Herd hunting windfall
    if (sys.savannaHerdLoc) {
      const hunters = living.filter((t) => t.alive && t.location === sys.savannaHerdLoc);
      if (hunters.length > 0 && rng() < 0.36) {
        const h = pick(hunters, rng);
        h.treatedFood = Math.min(15, h.treatedFood + 3);
        h.hunger = 0;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: sys.savannaHerdLoc,
          text: `MIGRATING HERD HUNT: A thundering herd of wildebeest and zebra sweeps through ${locLabel(state, sys.savannaHerdLoc)}—${h.name} brings down a straggler for rich savanna rations!`,
          involvedIds: [h.id],
        });
      }
    }

    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureTributeBiome(t);
      if ((bs.savannaScoutedTurns ?? 0) > 0) {
        bs.savannaScoutedTurns = Math.max(0, (bs.savannaScoutedTurns ?? 1) - 1);
      }

      // Tallgrass Stalking in Tallgrass Plains (field)
      if (t.location === 'field' && (t.hasAcaciaCloak || t.dex >= 2) && !bs.savannaStalking && rng() < 0.32) {
        bs.savannaStalking = true;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: 'field',
          text: `TALLGRASS STALK: Vanishing low into the golden reeds of ${locLabel(state, 'field')}, ${t.name} lies silently in wait (+1.3 ambush combat & stealth vantage).`,
          involvedIds: [t.id],
        });
      } else if (t.location !== 'field') {
        bs.savannaStalking = false;
      }

      // Wind-Driven Brushfire Ignition (ruthless or clever tributes flush or burn rivals out of Tallgrass!)
      if (
        t.location === 'field' &&
        !sys.savannaBrushfireLoc &&
        (t.morality === 'evil' || t.int >= 2) &&
        rng() < 0.22
      ) {
        const rivalsInGrass = living.filter(
          (r) => r.alive && r.id !== t.id && r.location === 'field' && (!t.teamId || r.teamId !== t.teamId)
        );
        if (rivalsInGrass.length > 0) {
          sys.savannaBrushfireLoc = 'field';
          const flushed = pick(rivalsInGrass, rng);
          if (flushed.biomeState) flushed.biomeState.savannaStalking = false;
          if (flushed.dex <= 0 && rng() < 0.38) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: 'field',
              text: `WIND-DRIVEN BRUSHFIRE! ${t.name} sparks the dry tallgrass upwind in ${locLabel(state, 'field')}, trapping ${flushed.name} inside a roaring wall of golden flame!`,
              involvedIds: [t.id, flushed.id],
            });
            killTributeCb(flushed, `a wind-driven savanna brushfire ignited by ${t.name}`, t.id, logs);
          } else {
            const fleeLoc = pick(['forest', 'lake'] as LocationId[], rng);
            flushed.location = fleeLoc;
            flushed.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'right arm',
              woundType: 'scorched brushfire burns',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
            });
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: 'field',
              text: `WIND-DRIVEN BRUSHFIRE! ${t.name} sparks the dry tallgrass upwind in ${locLabel(state, 'field')}, sending a roaring wall of flame that scorches and flushes ${flushed.name} out of cover toward ${locLabel(state, fleeLoc)}!`,
              involvedIds: [t.id, flushed.id],
            });
          }
        }
      }

      // Sunstone Outcrop Scouting (with cooldown + active tactical steering toward herds/water or away from fires!)
      if ((t.location === 'cornucopia' || t.location === 'forest') && (bs.savannaScoutedTurns ?? 0) === 0 && rng() < 0.08) {
        bs.savannaScoutedTurns = 4;
        const steerTarget: LocationId | null =
          !state.finalEventOccurred && t.thirst >= 2
            ? 'lake'
            : !state.finalEventOccurred && sys.savannaHerdLoc && sys.savannaHerdLoc !== sys.savannaBrushfireLoc
            ? sys.savannaHerdLoc
            : null;
        if (steerTarget && steerTarget !== t.location && rng() < 0.6) {
          t.location = steerTarget;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: steerTarget,
            text: `SUNSTONE OUTCROP SCOUTING: Surveying the plains from the red rock ledges, ${t.name} spots clear ground and steers straight toward ${locLabel(state, steerTarget)} (+0.9 tactical combat).`,
            involvedIds: [t.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: t.location,
            text: `SUNSTONE OUTCROP SCOUTING: Climbing high atop the red rock ledges of ${locLabel(state, t.location)}, ${t.name} surveys rival movements across the golden plains (+0.9 tactical combat).`,
            involvedIds: [t.id],
          });
        }
      }
      if (t.location === 'forest' && (t.thirst >= 1 || (sys.savannaWaterHoleLevel ?? 85) <= 50) && !bs.savannaBaobabTapped && rng() < 0.28) {
        bs.savannaBaobabTapped = true;
        t.treatedWater = Math.min(2, +(t.treatedWater + 1).toFixed(1));
        t.thirst = 0;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'forest',
          text: `BAOBAB WATER TAP: During the dry heat, ${t.name} carves into a swollen baobab trunk in ${locLabel(state, 'forest')}, tapping gallons of cool stored rainwater!`,
          involvedIds: [t.id],
        });
      }
    }
  }

  // Fury-Road Chrome Wasteland (mad_max)
  if (biomeId === 'mad_max') {
    const mmLogs = processMadMaxPhase(
      state,
      pageKind,
      dayNumber,
      rng,
      makeEntryId,
      (v, cause, killer, targetLogs) => killTributeCb(v, cause, killer?.id ?? null, targetLogs)
    );
    logs.push(...mmLogs);
  }

  // Enforce universal 3rd critical injury incapacitation (and 4th fatality) across ALL biome-specific injuries!
  enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabelNow);

  // Refresh tags for all tributes
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t) refreshTributeBiomeTags(t);
  }

  return logs;
}

/**
 * Builds the live map overlay snapshot for LiveArenaMap showing roaming entities,
 * sector hazard statuses (O2%, Pods, Portals), and global arena meters (Noise, Gravity, One Ring).
 */
function enrichBiomeMapOverlay(
  state: EngineState,
  overlay: BiomeMapOverlayState | undefined
): BiomeMapOverlayState | undefined {
  if (!overlay) return undefined;
  const enrichedEntities: BiomeMapEntity[] = overlay.entities.map((ent) => {
    if (ent.tributeId || ent.bossCard) return ent;

    // 1. Tribute-backed undead / assimilated / clone entities -> open their Tribute Card!
    const tribMatch = ent.id.match(/^(?:black_lantern|borg|flood|walker|clone)_(.+)$/);
    if (tribMatch && state.tributes[tribMatch[1]]) {
      return {
        ...ent,
        tributeId: tribMatch[1],
      };
    }
    if (state.tributes[ent.id]) {
      return {
        ...ent,
        tributeId: ent.id,
      };
    }

    // 2. Bosses, Kaiju, Animatronics, Agents, Roaming NPCs -> attach rich Boss Card!
    return {
      ...ent,
      bossCard: buildBossCardForMapEntity(state, ent.name, ent.location, {
        id: ent.id,
        colorHex: ent.colorHex,
        detail: ent.detail,
        icon: ent.icon,
      }),
    };
  });
  return {
    ...overlay,
    entities: enrichedEntities,
  };
}

export function buildBiomeMapOverlay(state: EngineState): BiomeMapOverlayState | undefined {
  return enrichBiomeMapOverlay(state, appendCrossBiomeMapEntities(state, buildBiomeMapOverlayRaw(state)));
}

function buildBiomeMapOverlayRaw(state: EngineState): BiomeMapOverlayState | undefined {
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const sys = state.biomeSystemState;
  const isComicBiome =
    biomeId === 'marvel_universe' ||
    biomeId === 'dc_universe' ||
    biomeId === 'xmen_mansion' ||
    biomeId === 'spiderman_nyc' ||
    biomeId === 'green_lantern_oa' ||
    biomeId === 'batman_gotham';
  const isGodzillaBiome = biomeId === 'godzilla_tokyo';
  const isArcticBiome = biomeId === 'arctic_station';
  const isOriginalFour =
    biomeId === 'desert' ||
    biomeId === 'tundra' ||
    biomeId === 'jungle' ||
    biomeId === 'ruins';
  if (biomeId === 'fnaf_pizzeria') {
    return buildFnafMapOverlay(state);
  }
  if (biomeId === 'tenth_hunger_games' || biomeId === 'fiftieth_hunger_games') {
    return buildClassicHungerGamesMapOverlay(state);
  }
  if (biomeId === 'willy_wonka_factory') {
    return buildWonkaMapOverlay(state);
  }
  if (biomeId === 'giant_house') {
    return buildGiantHouseMapOverlay(state);
  }
  if (isFantasyOverhaulBiome(biomeId)) {
    return buildFantasyBiomeMapOverlay(state);
  }
  if (isGothicEldritchBiome(biomeId)) {
    return buildGothicEldritchMapOverlay(state) ?? undefined;
  }
  if (isInfernalHellscapeBiome(biomeId)) {
    return buildInfernalHellscapeMapOverlay(state) ?? undefined;
  }
  if (isGiantInsectHiveBiome(biomeId)) {
    return buildGiantInsectHiveMapOverlay(state) ?? undefined;
  }
  if (biomeId === 'labyrinth_maze') {
    const sysLab = state.biomeSystemState;
    const minoCard = buildBossCardForMapEntity(
      state,
      'The Minotaur',
      sysLab?.labyrinthMinotaurLocation ?? 'field',
      {
        id: 'labyrinth_minotaur',
        colorHex: sysLab?.labyrinthMinotaurEnraged ? '#EF4444' : '#F97316',
        detail: 'Bull of Knossos',
        icon: 'beast',
      }
    );
    return buildLabyrinthMapOverlay(state, minoCard);
  }
  if (isHolidayBiome(biomeId)) {
    return buildHolidayBiomeMapOverlay(state, (name, loc, fallback) =>
      buildBossCardForMapEntity(state, name, loc, fallback)
    );
  }
  if (isWonderlandBiome(biomeId)) {
    return buildWonderlandMapOverlay(state, (name, loc, fallback) =>
      buildBossCardForMapEntity(state, name, loc, fallback)
    );
  }
  if (isNutcrackerBiome(biomeId)) {
    return buildNutcrackerMapOverlay(state, (name, loc, fallback) =>
      buildBossCardForMapEntity(state, name, loc, fallback)
    );
  }
  if (isAlienFranchiseBiome(biomeId)) {
    return buildAlienBiomesMapOverlay(state, (name, loc, fallback) =>
      buildBossCardForMapEntity(state, name, loc, fallback)
    );
  }
  if (isPredatorFranchiseBiome(biomeId)) {
    return buildPredatorBiomesMapOverlay(state, (name, loc, fallback) =>
      buildBossCardForMapEntity(state, name, loc, fallback)
    );
  }
  if (!sys && !isComicBiome && !isGodzillaBiome && !isArcticBiome && !isOriginalFour) return undefined;

  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  let bannerTitle: string | undefined;
  let bannerDetail: string | undefined;
  let meterLabel: string | undefined;
  let meterPct: number | undefined;
  let meterTone: 'ok' | 'warn' | 'danger' | undefined;

  const pushSectorBadge = (
    loc: LocationId,
    label: string,
    tone: 'danger' | 'warn' | 'info' | 'magic'
  ) => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (isComicBiome) {
    const living = getLiving(state);
    const heroes = living.filter((t) => t.comicAlignment === 'hero').length;
    const antiheroes = living.filter((t) => t.comicAlignment === 'antihero').length;
    const villains = living.filter((t) => t.comicAlignment === 'villain').length;
    const heldRelics = living.filter((t) => Boolean(t.comicArtifactName)).length;
    const world = state.comicWorldState;
    const boss = world?.activeCrisisBoss?.alive ? world.activeCrisisBoss : null;

    const universeLabel =
      biomeId === 'marvel_universe'
        ? 'Marvel Universe'
        : biomeId === 'dc_universe'
        ? 'DC Universe'
        : biomeId === 'xmen_mansion'
        ? 'X-Men: Xavier Institute'
        : biomeId === 'green_lantern_oa'
        ? 'Green Lantern: Oa & Emotional Spectrum'
        : biomeId === 'batman_gotham'
        ? 'Batman: Gotham City'
        : 'Spider-Man: New York';

    if (biomeId === 'xmen_mansion') {
      const xavierCount = living.filter((t) => t.mutantFaction === 'xavier').length;
      const brotherCount = living.filter((t) => t.mutantFaction === 'brotherhood').length;
      const collaredCount = living.filter((t) => (t.powerDampenedTurns ?? 0) > 0).length;
      bannerTitle = boss
        ? `MUTANT CRISIS: ${boss.name} (${boss.hp}/${boss.maxHp} HP)`
        : `X-Men Schism — Xavier’s School: ${xavierCount} · Brotherhood: ${brotherCount}`;
      const xExtras: string[] = [];
      if (world?.dangerRoomSector && world?.dangerRoomHazardName) {
        xExtras.push(`Danger Room: ${world.dangerRoomHazardName}`);
        pushSectorBadge(
          world.dangerRoomSector,
          `DANGER ROOM: ${world.dangerRoomHazardName}`,
          'warn'
        );
      }
      if (collaredCount > 0) xExtras.push(`Collared: ${collaredCount}`);
      if (world?.krakoaGateUsed) xExtras.push('Krakoa Gate: Activated');
      if (world?.mutantCureUsed) xExtras.push('Mutant Cure: Deployed');
      bannerDetail = boss
        ? `${boss.title} prowls ${getArenaTheme(biomeId).locationLabels[boss.location]} — Xavier & Brotherhood mutants can rally together (+2 Power Surge)!`
        : xExtras.length > 0
        ? `${xExtras.join(' · ')} · Relics Held: ${heldRelics}`
        : `Relics Held: ${heldRelics} · Watch for Danger Room Overclocks, Dampener Collars, Mutant Cure & the Krakoa Resurrection Gate.`;
    } else if (biomeId === 'spiderman_nyc') {
      const s6Target = world?.sinisterSixTargetId
        ? state.tributes[world.sinisterSixTargetId]
        : null;
      const s6Count = world?.sinisterSixMemberIds?.filter((id) => state.tributes[id]?.alive).length ?? 0;
      const exposedCount = living.filter((t) => t.secretIdentityStatus === 'exposed').length;
      bannerTitle = boss
        ? `NYC CRISIS: ${boss.name} (${boss.hp}/${boss.maxHp} HP)`
        : world?.latestBugleHeadline
        ? `DAILY BUGLE: ${world.latestBugleHeadline}`
        : `Spider-Man NYC — ${heroes} Heroes · ${antiheroes} Anti-Heroes · ${villains} Villains`;
      const spExtras: string[] = [];
      if (s6Target && s6Target.alive && s6Count >= 2) {
        spExtras.push(`Sinister Six (${s6Count}/6) hunting ${s6Target.name}`);
        pushSectorBadge(s6Target.location, `SINISTER SIX TARGET`, 'danger');
      }
      if (world?.webWarriorsRallyActive) {
        spExtras.push('Web-Warriors Counter-Rally (+1.25 vs Sinister Six)');
      }
      if (exposedCount > 0) spExtras.push(`Exposed IDs: ${exposedCount}`);
      if (state.isThunderstormPhase || world?.hudsonStormGaleActive) {
        spExtras.push('HIGH-WIND GALE: AERIAL GROUNDED (-1.0) · STREET BRUISERS +1.0');
        pushSectorBadge('cornucopia', 'HIGH WINDS: AERIAL GROUNDED', 'warn');
      }
      bannerDetail = boss
        ? `${boss.title} tears through ${getArenaTheme(biomeId).locationLabels[boss.location]} — Heroes & Rogues can rally together (+2 Power Surge)!`
        : spExtras.length > 0
        ? `${spExtras.join(' · ')} · Relics Held: ${heldRelics}`
        : `Relics Held: ${heldRelics} · Watch for Daily Bugle smears, Secret Identity leaks, Sinister Six coalitions & NYC Rooftop Verticality.`;
    } else if (biomeId === 'green_lantern_oa') {
      const greenBlue = living.filter((t) => t.lanternColor === 'Green' || t.lanternColor === 'Blue' || t.lanternColor === 'White' || t.lanternColor === 'Indigo').length;
      const yellowRed = living.filter((t) => t.lanternColor === 'Yellow' || t.lanternColor === 'Red' || t.lanternColor === 'Orange' || t.lanternColor === 'Black').length;
      const dualBearers = living.filter((t) => Boolean(t.lanternColor && t.secondaryPowerName)).length;
      const bnActive = Boolean(world?.blackestNightActive);
      const nekron = world?.nekronState?.alive ? world.nekronState : null;
      const activeBLs = (world?.blackLanterns ?? []).filter((bl) => bl.alive);
      const bnMeter = Math.round(world?.blackestNightMeter ?? 0);
      const entityHost = living.find((t) => Boolean(t.emotionalEntityName));

      if (bnActive && nekron) {
        bannerTitle = `BLACKEST NIGHT ACTIVE — Nekron (${nekron.hp}/${nekron.maxHp} HP) · ${activeBLs.length} Black Lantern${activeBLs.length === 1 ? '' : 's'}`;
        bannerDetail = `COALITION OF LIGHT TRUCE: All ${living.length} living tributes stand united! Defeat Nekron at ${getArenaTheme(biomeId).locationLabels.cornucopia} to shatter the Black Lantern Corps and resume the Games.`;
        entities.push({
          id: 'nekron_boss',
          name: `Nekron (${nekron.hp}/${nekron.maxHp} HP)`,
          location: nekron.location,
          colorHex: '#C084FC',
          icon: 'ghost',
          detail: `Nekron, Lord of the Unliving · ${nekron.hp}/${nekron.maxHp} HP · Avatar of Death`,
        });

        for (const bl of activeBLs) {
          const primaryTarget = bl.targetIds
            .map((tid) => state.tributes[tid])
            .find((t) => t && t.alive);
          entities.push({
            id: `black_lantern_${bl.tributeId}`,
            tributeId: bl.tributeId,
            name: `Black Lantern ${bl.name}`,
            location: bl.location,
            colorHex: '#CBD5E1',
            icon: 'ghost',
            detail: primaryTarget
              ? `${bl.hp}/${bl.maxHp} HP · Hunting ${primaryTarget.name}`
              : `${bl.hp}/${bl.maxHp} HP · Revenant`,
          });
        }
      } else {
        const bnAllowed = state.config.greenLanternBlackestNightEnabled !== false;
        bannerTitle = boss
          ? `SPECTRUM CRISIS: ${boss.name} (${boss.hp}/${boss.maxHp} HP)`
          : bnAllowed
          ? `Oa Emotional Spectrum — Light Corps: ${greenBlue} · Dark Corps: ${yellowRed} · Blackest Night: ${bnMeter}%`
          : `Oa Emotional Spectrum — Light Corps: ${greenBlue} · Dark Corps: ${yellowRed}`;
        const glExtras: string[] = [];
        if (world?.lanternDecree) {
          glExtras.push(`Oan Decree: ${world.lanternDecree.name} (${world.lanternDecree.turnsRemaining}t)`);
          pushSectorBadge('cornucopia', `DECREE: ${world.lanternDecree.name}`, 'warn');
        }
        if ((world?.centralBatterySabotagedTurns ?? 0) > 0) {
          glExtras.push(`Central Battery Sabotaged (${world?.centralBatterySabotagedTurns}t)`);
          pushSectorBadge('cornucopia', 'BATTERY SABOTAGED', 'danger');
        }
        if (entityHost && entityHost.emotionalEntityName) {
          glExtras.push(`Entity Host: ${entityHost.emotionalEntityName} (${entityHost.name})`);
          pushSectorBadge(
            entityHost.location,
            `ENTITY: ${entityHost.emotionalEntityName.toUpperCase()}`,
            'magic'
          );
        }
        if (dualBearers > 0) glExtras.push(`Dual-Ring: ${dualBearers}`);
        if (world?.blackestNightTriggered && !bnActive) glExtras.push('Blackest Night: Defeated');
        glExtras.push(`Relics Held: ${heldRelics}`);
        bannerDetail = boss
          ? `${boss.title} prowls ${getArenaTheme(biomeId).locationLabels[boss.location]} — rival Corps can rally together (+2 Power Surge)!`
          : bnAllowed
          ? `${glExtras.join(' · ')} · Recharge rings at the Central Battery; beware Blackest Night rising at 100%!`
          : `${glExtras.join(' · ')} · Recharge rings at the Central Battery and master the seven Emotional Spectrum Corps!`;
      }
    } else if (biomeId === 'batman_gotham') {
      const exposedCount = living.filter((t) => t.secretIdentityStatus === 'exposed').length;
      const rooftopCount = living.filter((t) => t.hasRooftopMobility).length;
      const arkhamCount = (world?.arkhamInmateIds ?? []).filter(
        (id) => state.tributes[id] && !state.tributes[id].alive && state.tributes[id].isArkhamInmate
      ).length;
      const breakoutPct = Math.min(100, Math.round(world?.arkhamBreakoutMeter ?? 0));
      const lazarusMadCount = living.filter((t) => t.lazarusMadnessActive).length;
      const riddlerCount = world?.riddlerTrophiesSolved ?? 0;
      const bounty = world?.gothamBounty?.active ? world.gothamBounty : null;

      bannerTitle = boss
        ? `GOTHAM CRISIS: ${boss.name} (${boss.hp}/${boss.maxHp} HP)`
        : `Gotham City — ${heroes} Vigilantes · ${antiheroes} Anti-Heroes · ${villains} Rogues`;
      const batExtras: string[] = [];
      batExtras.push(state.isNightPhase ? 'Bat-Signal Lit (Predator Aura +1.25)' : 'Daylight Ops (Syndicate/SWAT +1.0)');
      if (arkhamCount > 0) batExtras.push(`Arkham Inmates: ${arkhamCount} (Breakout ${breakoutPct}%)`);
      if (bounty) batExtras.push(`Bounty: ${bounty.targetName}`);
      if (riddlerCount > 0) batExtras.push(`Riddler Clues: ${riddlerCount}`);
      if (world?.lazarusPitDiscovered) batExtras.push('Lazarus Pit Discovered');
      if (lazarusMadCount > 0) batExtras.push(`Lazarus Madness: ${lazarusMadCount}`);
      if (rooftopCount > 0) batExtras.push(`Gargoyle Agile: ${rooftopCount}`);
      if (exposedCount > 0) batExtras.push(`Exposed IDs: ${exposedCount}`);
      if (state.isThunderstormPhase || world?.hudsonStormGaleActive) {
        batExtras.push('Gotham Storm Gale (Rooftops −1.0 / Alley Grit +1.0)');
      }
      batExtras.push(`Relics: ${heldRelics}`);
      bannerDetail = boss
        ? `${boss.title} terrorizes ${getArenaTheme(biomeId).locationLabels[boss.location]} — vigilantes and rogues can rally together (+2 Power Surge)!`
        : `${batExtras.join(' · ')}`;

      if (state.isNightPhase) {
        pushSectorBadge('cornucopia', 'Bat-Signal Lit', 'info');
      }
      if (arkhamCount > 0) {
        pushSectorBadge('forest', `Arkham: ${arkhamCount} (${breakoutPct}%)`, breakoutPct >= 75 ? 'danger' : 'warn');
      }
      if (world?.lazarusPitDiscovered && world?.lazarusPitLocation) {
        pushSectorBadge(world.lazarusPitLocation, 'Lazarus Pit Discovered', 'magic');
      }
      if (bounty && state.tributes[bounty.targetId]?.alive) {
        pushSectorBadge(state.tributes[bounty.targetId].location, `Bounty: ${bounty.targetName}`, 'danger');
      }
    } else {
      bannerTitle = boss
        ? `CRISIS ALERT: ${boss.name} (${boss.hp}/${boss.maxHp} HP)`
        : `${universeLabel} — ${heroes} Heroes · ${antiheroes} Anti-Heroes · ${villains} Villains`;
      bannerDetail = boss
        ? `${boss.title} prowls ${getArenaTheme(biomeId).locationLabels[boss.location]} — rivals can rally together to topple it for a +2 Power Surge!`
        : `Iconic Relics Held: ${heldRelics} · Watch for dropped artifacts, team-up combos, Arch-Nemeses & Crisis Bosses.`;
    }

    if (boss) {
      entities.push({
        id: 'comic_crisis_boss',
        name: `${boss.name} (${boss.hp}/${boss.maxHp} HP)`,
        location: boss.location,
        colorHex: '#F87171',
        icon: 'beast',
        detail: `${boss.title} · ${boss.hp}/${boss.maxHp} HP · Crisis Threat`,
      });
    }

    if (world?.groundArtifacts?.length) {
      for (const drop of world.groundArtifacts) {
        pushSectorBadge(drop.location, `Relic: ${drop.name}`, 'magic');
      }
    }

    return {
      bannerTitle,
      bannerDetail,
      entities,
      sectorOverlays,
    };
  }

  if (!sys) return undefined;

  // Capitol (76th Games / Co-Op Siege)
  if (biomeId === 'capitol_city') {
    const capOverlay = getCapitolMapOverlay(state);
    for (const ent of capOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of capOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = capOverlay.bannerTitle;
    bannerDetail = capOverlay.bannerDetail;
  }

  // Clockwork Archipelago (12-Hour Wheel / Rebel Breakout)
  if (biomeId === 'archipelago') {
    const archOverlay = getArchipelagoMapOverlay(state);
    for (const ent of archOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of archOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = archOverlay.bannerTitle;
    bannerDetail = archOverlay.bannerDetail;
  }

  // (USCSS Nostromo & LV-426 Hadley's Hope map overlays are returned early via buildAlienBiomesMapOverlay above)

  // Middle-Earth One Ring, Nazgûl, Deep Noise & Kingdoms of Men
  if (isMiddleEarth(biomeId)) {
    const holder = sys.oneRingHolderId ? state.tributes[sys.oneRingHolderId] : null;
    bannerTitle = sys.oneRingDestroyed
      ? `One Ring Destroyed by ${sys.oneRingDestroyedByName ?? 'a Hero'}!`
      : holder
      ? `One Ring Bearer: ${holder.name} (${Math.round(holder.biomeState?.ringCorruption ?? 0)}% Corruption)`
      : 'The One Ring Awaits in Shadow';
    if (biomeId === 'lotr_erebor') {
      const arkenHolder = sys.arkenstoneHolderId ? state.tributes[sys.arkenstoneHolderId] : null;
      const bossStr = sys.smaugSlain
        ? `Smaug Slain (${sys.smaugSlayerName ?? 'Hero'})`
        : sys.awakenedBossName
        ? `AWAKENED: ${sys.awakenedBossName}`
        : `Deep Noise: ${Math.round(sys.deepNoiseMeter ?? 0)}%`;
      bannerDetail = `${bossStr} · Arkenstone: ${arkenHolder ? arkenHolder.name : 'Unclaimed'}`;
      pushSectorBadge('cornucopia', arkenHolder ? 'Treasury Vault' : 'Arkenstone Here', arkenHolder ? 'info' : 'magic');
      pushSectorBadge('forest', 'Thrór’s Forges', 'warn');
      pushSectorBadge('field', sys.ereborBackDoorFound ? 'Back Door Open' : 'Ravenhill Cliffs', sys.ereborBackDoorFound ? 'magic' : 'info');
      pushSectorBadge('lake', 'Running River', 'info');
    } else if (biomeId === 'lotr_moria') {
      bannerDetail = `${sys.awakenedBossName ? `AWAKENED: ${sys.awakenedBossName}` : `Deep Noise: ${Math.round(sys.deepNoiseMeter ?? 0)}%`} · Bridge: ${sys.khazadBridgeShattered ? 'SHATTERED' : 'Intact'}`;
      pushSectorBadge('cornucopia', 'Dwarrowdelf', 'info');
      pushSectorBadge('forest', sys.mazarbulAmbushOccurred ? 'Tomb Breached' : 'Balin’s Tomb', sys.mazarbulAmbushOccurred ? 'danger' : 'warn');
      pushSectorBadge('field', sys.khazadBridgeShattered ? 'BRIDGE SHATTERED' : 'Khazad Bridge', sys.khazadBridgeShattered ? 'danger' : 'warn');
      pushSectorBadge('lake', 'Watcher Pool', 'danger');
    } else if (biomeId === 'lotr_mordor') {
      bannerDetail = sys.oneRingDestroyed
        ? `Mount Doom Victory · Shelob: ${sys.shelobSlain ? 'Defeated' : 'Lurking'}`
        : `Eye Watching: ${sys.lidlessEyeLocation ? locLabel(state, sys.lidlessEyeLocation) : 'Scanning'} · Shelob: ${sys.shelobSlain ? 'Defeated' : 'Lurking'}`;
      pushSectorBadge('cornucopia', sys.oneRingDestroyed ? 'Ring Destroyed!' : 'Cracks of Doom', sys.oneRingDestroyed ? 'magic' : 'danger');
      pushSectorBadge('forest', sys.shelobSlain ? 'Lair Cleared' : 'Shelob’s Lair', sys.shelobSlain ? 'info' : 'danger');
      pushSectorBadge('field', 'Orc Infighting', 'warn');
      pushSectorBadge('lake', 'Dead Marshes', 'warn');
      if (!sys.oneRingDestroyed && sys.lidlessEyeLocation) {
        entities.push({
          id: 'lidless_eye',
          name: 'The Lidless Eye',
          location: sys.lidlessEyeLocation,
          colorHex: '#EF4444',
          icon: 'ghost',
          detail: 'Stealth Stripped!',
        });
      }
    } else if (biomeId === 'lotr_isengard') {
      const whiteHandCount = Object.values(state.tributes).filter((t) => t.alive && t.biomeState?.whiteHandMark).length;
      bannerDetail = `Ents: ${sys.isenDamBroken ? 'DAM BROKEN!' : sys.entsMarching ? 'MARCHING!' : 'Stirring'} · White Hand: ${whiteHandCount}`;
      pushSectorBadge('cornucopia', 'Saruman’s Voice', 'magic');
      pushSectorBadge('forest', sys.entsMarching ? 'ENTS MARCHING' : 'Fangorn Border', sys.entsMarching ? 'danger' : 'info');
      pushSectorBadge('field', sys.isenDamBroken ? 'PITS FLOODED' : 'Uruk War-Pits', sys.isenDamBroken ? 'magic' : 'danger');
      pushSectorBadge('lake', sys.isenDamBroken ? 'DAM BROKEN' : 'Isen Dam', sys.isenDamBroken ? 'danger' : 'warn');
    } else if (biomeId === 'lotr_minas_tirith') {
      const gate = Math.round(sys.greatGateIntegrity ?? 100);
      const beaconStr = sys.rohirrimReliefTriggered
        ? 'Rohirrim Arrived'
        : sys.beaconsLit
        ? 'Beacons Lit!'
        : 'Beacons Unlit';
      bannerDetail = `Great Gate: ${gate > 0 ? `${gate}%` : 'BREACHED!'} · ${beaconStr}`;
      pushSectorBadge('forest', gate > 0 ? `Gate ${gate}%` : 'GATE BREACHED', gate <= 30 ? 'danger' : gate <= 65 ? 'warn' : 'info');
      pushSectorBadge('cornucopia', sys.beaconsLit ? 'Beacons Lit' : 'White Tree', sys.beaconsLit ? 'magic' : 'info');
      if (sys.witchKingLocation) {
        entities.push({
          id: 'witch_king',
          name: 'Witch-king of Angmar',
          location: sys.witchKingLocation,
          colorHex: '#DC2626',
          icon: 'ghost',
          detail: 'Fell Beast Patrol',
        });
      }
    } else if (biomeId === 'lotr_edoras') {
      const mountedCount = Object.values(state.tributes).filter((t) => t.alive && t.biomeState?.rohanMount).length;
      bannerDetail = `Mounted Riders: ${mountedCount} · Dunharrow: ${sys.oathbreakerPactClaimed ? 'Oathbreakers Bound' : 'Oath Awaits'}`;
      pushSectorBadge('field', 'Cavalry Plains', 'info');
      pushSectorBadge('cornucopia', 'Hall Intrigue', 'warn');
      pushSectorBadge('forest', sys.oathbreakerPactClaimed ? 'Dead Bound' : 'Dark Door', 'magic');
    } else if (biomeId === 'lotr_helms_deep') {
      const st = sys.helmsDeepStage ?? 1;
      const stageNames: Record<number, string> = {
        1: 'Stage 1: Storm Skirmish',
        2: 'Stage 2: Wall Ladders',
        3: 'Stage 3: Culvert Breached!',
        4: 'Stage 4: Hornburg Last Stand',
        5: 'Stage 5: Dawn of the Fifth Day',
      };
      bannerDetail = `${stageNames[st] ?? 'Siege Active'} · Horn: ${sys.hornOfHelmSounded ? 'Sounded' : 'Ready'}`;
      pushSectorBadge('forest', 'Cave Shelter', 'info');
      pushSectorBadge('field', sys.culvertBreached ? 'WALL BREACHED' : st >= 2 ? 'Siege Ladders' : 'Wall Intact', sys.culvertBreached ? 'danger' : st >= 2 ? 'warn' : 'info');
      pushSectorBadge('lake', sys.culvertBreached ? 'Blasted Drain' : sys.culvertFortified ? 'Grate Fortified' : 'Culvert Open', sys.culvertBreached ? 'danger' : sys.culvertFortified ? 'magic' : 'warn');
    } else if (biomeId === 'lotr_laketown') {
      const fury = Math.round(sys.smaugFury ?? 0);
      const burning = sys.laketownBurningSectors ?? [];
      bannerDetail = sys.smaugSlain
        ? `SMAUG SLAIN by ${sys.smaugSlayerName ?? 'a Hero'}!`
        : `Smaug’s Fury: ${fury}% · Fires: ${burning.length} sector${burning.length === 1 ? '' : 's'}`;
      for (const loc of OUTER_LOCATIONS) {
        const timber = Math.round(sys.laketownTimberIntegrity?.[loc] ?? 100);
        const onFire = burning.includes(loc);
        pushSectorBadge(
          loc,
          onFire ? `🔥 Timber ${timber}%` : `Timber ${timber}%`,
          onFire || timber <= 30 ? 'danger' : timber <= 65 ? 'warn' : 'info'
        );
      }
      if (!sys.smaugSlain && sys.smaugLocation) {
        entities.push({
          id: 'smaug_esgaroth',
          name: 'Smaug the Golden',
          location: sys.smaugLocation,
          colorHex: '#F97316',
          icon: 'beast',
          detail: 'Strafing Run!',
        });
      }
    } else if (biomeId === 'lotr_shire') {
      const alert = Math.round(sys.shireRiderAlert ?? 15);
      bannerDetail = `Black Rider Alert: ${alert}% · Tom Bombadil Rescues: ${sys.shireTomBombadilCount ?? 0}`;
      pushSectorBadge('cornucopia', 'Hobbit Pantries', 'info');
      pushSectorBadge('forest', 'Old Man Willow', 'warn');
      pushSectorBadge('field', 'Maggot’s Hounds', 'warn');
      pushSectorBadge('lake', 'Ferry Crossing', 'magic');
      if (sys.shireBlackRiderLocation) {
        entities.push({
          id: 'shire_black_rider',
          name: 'Nazgûl Black Rider',
          location: sys.shireBlackRiderLocation,
          colorHex: '#DC2626',
          icon: 'ghost',
          detail: 'Hunting the Road',
        });
      }
    } else if (biomeId === 'lotr_rivendell') {
      const st = sys.narsilReforgeStage ?? 0;
      const narsilLabel =
        st === 2
          ? `Andúril Forged (${sys.narsilReforgerName ?? 'Hero'})`
          : st === 1
          ? 'Narsil Forge Kindled'
          : 'Shards of Narsil Rest';
      const fellowshipCount = Object.values(state.tributes).filter(
        (t) => t.alive && t.biomeState?.lotrFellowshipOath
      ).length;
      bannerDetail = `${narsilLabel} · Fellowship Oath: ${fellowshipCount} · Bruinen Ward: ${(sys.bruinenWardCooldown ?? 0) <= 0 ? 'Ready' : `CD ${sys.bruinenWardCooldown}`}`;
      pushSectorBadge('cornucopia', st === 2 ? 'Andúril Forged' : 'Council & Forge', st === 2 ? 'magic' : 'info');
      pushSectorBadge('forest', 'House of Healing', 'info');
      pushSectorBadge('field', 'High Pass Rocks', 'warn');
      pushSectorBadge('lake', (sys.bruinenWardCooldown ?? 0) <= 0 ? 'Bruinen Ward Ready' : 'Flood Recharging', (sys.bruinenWardCooldown ?? 0) <= 0 ? 'magic' : 'info');
    } else if (biomeId === 'lotr_lothlorien') {
      const pressure = Math.round(sys.dolGuldurPressure ?? 14);
      const favorCount = Object.values(state.tributes).filter(
        (t) => t.alive && t.biomeState?.lotrGaladhrimFavor
      ).length;
      bannerDetail = `Dol Guldur Pressure: ${pressure}% · Galadhrim Favored: ${favorCount}`;
      pushSectorBadge('cornucopia', 'Nenya Timeless', 'magic');
      pushSectorBadge('forest', 'Galadhrim Flets', 'info');
      pushSectorBadge('field', 'Cerin Amroth', 'info');
      pushSectorBadge('lake', 'Galadriel’s Mirror', 'magic');
      if (sys.dolGuldurRaidLocation) {
        entities.push({
          id: 'dol_guldur_raiders',
          name: 'Dol Guldur Shadow-Raiders',
          location: sys.dolGuldurRaidLocation,
          colorHex: '#9333EA',
          icon: 'ghost',
          detail: 'Border Incursion',
        });
      }
    } else if (biomeId === 'lotr_mirkwood') {
      const cocooned = Object.values(state.tributes).filter(
        (t) => t.alive && (t.biomeState?.lotrSpiderCocoonedTurns ?? 0) > 0
      ).length;
      const sleeping = Object.values(state.tributes).filter(
        (t) => t.alive && (t.biomeState?.lotrEnchantedSleepTurns ?? 0) > 0
      ).length;
      bannerDetail = `Web-Cocooned: ${cocooned} · Enchanted Slumber: ${sleeping} · Barrel Escapes: ${sys.mirkwoodBarrelEscapes ?? 0}`;
      pushSectorBadge('cornucopia', 'Cellar Dungeons', 'warn');
      pushSectorBadge('forest', cocooned > 0 ? `${cocooned} Cocooned!` : 'Spider Broods', cocooned > 0 ? 'danger' : 'warn');
      pushSectorBadge('field', 'Feast-Lights', 'magic');
      pushSectorBadge('lake', sleeping > 0 ? `${sleeping} Sleeping!` : 'Slumber Stream', sleeping > 0 ? 'danger' : 'warn');
    }
    if (!holder && sys.oneRingLocation) {
      entities.push({
        id: 'one_ring',
        name: 'The One Ring',
        location: sys.oneRingLocation,
        colorHex: '#FACC15',
        icon: 'ring',
        detail: 'Unclaimed',
      });
    }
    if (sys.nazgulLocation) {
      entities.push({
        id: 'nazgul',
        name: 'Nazgûl',
        location: sys.nazgulLocation,
        colorHex: '#A855F7',
        icon: 'ghost',
        detail: holder ? 'Hunting Ring-Bearer' : 'Patrolling',
      });
    }
    if (sys.awakenedBossName && sys.awakenedBossLocation) {
      entities.push({
        id: 'lotr_boss',
        name: sys.awakenedBossName,
        location: sys.awakenedBossLocation,
        colorHex: '#EF4444',
        icon: 'beast',
        detail: 'Awakened Terror',
      });
    }
  }

  // Borg Drones & Flood Forms & Walkers
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || t.alive || !t.biomeState) continue;
    if (t.biomeState.isBorgAssimilated && t.biomeState.stBorgDroneActive !== false) {
      entities.push({
        id: `borg_${t.id}`,
        name: `Borg: ${t.name}`,
        location: t.location,
        colorHex: '#22C55E',
        icon: 'borg',
        detail: 'Collective',
      });
    }
    if (t.biomeState.isFloodInfected) {
      entities.push({
        id: `flood_${t.id}`,
        name: `Flood: ${t.name}`,
        location: t.location,
        colorHex: '#A3E635',
        icon: 'flood',
        detail: 'Combat Form',
      });
    }
    if (t.biomeState.isZombieWalker) {
      entities.push({
        id: `walker_${t.id}`,
        name: `Walker: ${t.name}`,
        location: t.location,
        colorHex: '#84CC16',
        icon: 'ghost',
        detail: 'Undead',
      });
    }
  }

  // Shrek, Giant, T-Rex, Krampus, Mouse King
  if (sys.shrekLocation) {
    entities.push({
      id: 'shrek',
      name: 'Shrek',
      location: sys.shrekLocation,
      colorHex: '#65A30D',
      icon: 'giant',
      detail: 'Defending Swamp',
    });
  }
  if (sys.giantLocation) {
    entities.push({
      id: 'giant',
      name: 'The Giant',
      location: sys.giantLocation,
      colorHex: '#F59E0B',
      icon: 'giant',
      detail: 'Thunderous Steps',
    });
  }
  if (sys.trexLocation) {
    entities.push({
      id: 'trex',
      name: 'T-Rex',
      location: sys.trexLocation,
      colorHex: '#EF4444',
      icon: 'dino',
      detail: 'Apex Predator',
    });
  }
  if (sys.krampusLocation) {
    entities.push({
      id: 'krampus',
      name: 'Krampus',
      location: sys.krampusLocation,
      colorHex: '#DC2626',
      icon: 'krampus',
      detail: 'Hunting Naughty List',
    });
  }
  // (Nutcracker Toy Kingdom map overlay is returned early via buildNutcrackerMapOverlay above)

  // (Mirror Citadel map overlay is returned early via buildFantasyBiomeMapOverlay above)

  // (Haunted Castle & Lovecraft map overlays are returned early via buildGothicEldritchMapOverlay above)

  // (Wonderland map overlay is returned early via buildWonderlandMapOverlay above)

  // Wave 2 Live Arena Map Overlays
  if (biomeId === 'dune_arrakis') {
    const lisan = sys.duneLisanAlGaibId ? state.tributes[sys.duneLisanAlGaibId] : null;
    bannerTitle = lisan?.alive
      ? `Arrakis Wormsign: ${Math.round(sys.wormsignLevel ?? 0)}% · Lisan al-Gaib: ${lisan.name}`
      : `Arrakis Wormsign: ${Math.round(sys.wormsignLevel ?? 0)}%`;
    bannerDetail =
      'Beware Lasgun + Holtzman Shield detonations, plant Thumpers, ride Shai-Hulud with Maker Hooks, and survive the Water of Life.';
    if (sys.duneThumperLoc) {
      pushSectorBadge(sys.duneThumperLoc, 'Thumper Active', 'danger');
    }
    if (sys.duneSubatomicCraterLoc) {
      pushSectorBadge(sys.duneSubatomicCraterLoc, 'Glass Crater', 'danger');
    }
    if (sys.sandwormLocation) {
      entities.push({
        id: 'shai_hulud',
        name: 'Shai-Hulud',
        location: sys.sandwormLocation,
        colorHex: '#D97706',
        icon: 'beast',
        detail: 'Great Sandworm',
      });
    }
  }
  if (biomeId === 'fallout_wasteland') {
    const livingNow = getLiving(state);
    const ghouls = livingNow.filter((t) => t.biomeState?.isGhoulified && !t.biomeState?.foIsFeral).length;
    const ferals = livingNow.filter((t) => t.biomeState?.foIsFeral).length;
    const armors = livingNow.filter((t) => t.biomeState?.hasPowerArmor && (t.biomeState?.foFusionCores ?? 0) > 0).length;
    bannerTitle = sys.foRadStormActive
      ? 'EMERALD RAD-STORM ACTIVE · Geiger Grid'
      : 'Capital Wasteland Geiger Grid';
    bannerDetail = `Powered Armor: ${armors} · Ghouls: ${ghouls}${ferals > 0 ? ` · Feral: ${ferals}` : ''}${sys.foCaravanRaided ? ' · Caravan Raided' : ''}`;
    if (sys.foCaravanLocation && !sys.foCaravanRaided) {
      entities.push({
        id: 'fo_caravan',
        name: 'Wasteland Caravan',
        location: sys.foCaravanLocation,
        colorHex: '#EAB308',
        icon: 'ring',
        detail: 'Bottlecap Trader',
      });
    }
    if (sys.foBosLocation) {
      entities.push({
        id: 'fo_bos_patrol',
        name: 'Brotherhood Patrol',
        location: sys.foBosLocation,
        colorHex: '#38BDF8',
        icon: 'army',
        detail: 'Anti-Ghoul · Tech Drop',
      });
    }
    if (sys.foApexLocation) {
      entities.push({
        id: 'fo_apex_beast',
        name: sys.foApexName ?? 'Alpha Deathclaw',
        location: sys.foApexLocation,
        colorHex: '#22C55E',
        icon: 'beast',
        detail: 'Wasteland Apex',
      });
    }
  }
  if (biomeId === 'the_backrooms') {
    const brOverlay = getBackroomsMapOverlay(state);
    for (const ent of brOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of brOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = brOverlay.bannerTitle;
    bannerDetail = brOverlay.bannerDetail;
  }
  if (biomeId === 'zelda_hyrule') {
    const hyOverlay = getHyruleMapOverlay(state);
    for (const ent of hyOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of hyOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = hyOverlay.bannerTitle;
    bannerDetail = hyOverlay.bannerDetail;
  }
  if (biomeId === 'halo_ring') {
    const activeBosses = (sys.haloActiveBosses ?? []).filter((b) => b.alive);
    const activeVehicles = Object.values(sys.haloVehicles ?? {}).filter(
      (v) => !v.destroyed && v.crewIds.some((id) => state.tributes[id]?.alive)
    );
    const floodMap = sys.haloFloodInfestation ?? {};
    const infectedForms = sys.haloInfectedTributeForms ?? [];

    for (const boss of activeBosses) {
      const def = HALO_BOSSES[boss.bossId];
      if (!def) continue;
      entities.push({
        id: `halo_boss_${boss.uid}`,
        name: def.name,
        location: boss.location,
        colorHex: def.colorHex,
        icon: def.isVehicleBoss ? 'army' : 'beast',
        detail: `Boss · Score ${def.combatScore} · HP ${boss.hp}/${boss.maxHp}`,
      });
      pushSectorBadge(boss.location, `BOSS: ${def.name} (${boss.hp}/${boss.maxHp})`, 'danger');
    }

    for (const loc of ALL_LOCATIONS) {
      const fLvl = floodMap[loc] ?? 0;
      if (fLvl >= 2) {
        pushSectorBadge(loc, `FLOOD BIOMASS Lv.${fLvl}`, fLvl >= 4 ? 'danger' : 'warn');
      }
      const formsHere = infectedForms.filter((f) => f.location === loc);
      if (formsHere.length > 0) {
        pushSectorBadge(
          loc,
          `INFECTED TRIBUTE${formsHere.length > 1 ? ` x${formsHere.length}` : ''}`,
          'danger'
        );
      }
      const vehsHere = activeVehicles.filter((v) => v.location === loc);
      if (vehsHere.length > 0) {
        const names = vehsHere
          .slice(0, 2)
          .map((v) => HALO_VEHICLES[v.vehicleId as HaloVehicleId]?.name ?? v.vehicleId);
        pushSectorBadge(loc, `VEHICLE: ${names.join(', ')}`, 'info');
      }
    }

    const living = getLiving(state);
    const spartanCount = living.filter((t) => t.armorId === 'halo_mjolnir_plate').length;
    const dualCount = living.filter((t) => Boolean(t.biomeState?.haloOffhandWeaponId)).length;
    bannerTitle =
      activeBosses.length > 0
        ? `INSTALLATION 04 ALERT — ACTIVE BOSS${activeBosses.length > 1 ? 'ES' : ''}: ${activeBosses
            .map((b) => HALO_BOSSES[b.bossId]?.name ?? b.bossId)
            .join(', ')}`
        : `Halo: Installation 04 — Covenant, Flood & Sentinel Sectors Active`;
    bannerDetail = `Vehicles Deployed: ${activeVehicles.length} · Dual-Wielders: ${dualCount} · MJOLNIR Spartans: ${spartanCount}${
      sys.floodOutbreakActive ? ' · FLOOD CONTAINMENT BREACH' : ''
    }`;
  }
  if (biomeId === 'monster_tamer') {
    const bonded = getLiving(state).filter((t) => t.biomeState?.partnerMonster).length;
    const apex = getLiving(state).filter((t) => (t.biomeState?.partnerStage ?? 0) >= 3).length;
    bannerTitle = `Bonded Partner Monsters: ${bonded}`;
    bannerDetail = `Stage 3 Apex Evolutions active: ${apex}`;
  }
  if (biomeId === 'living_leviathan') {
    const levOverlay = getLivingLeviathanMapOverlay(state);
    for (const ent of levOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of levOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = levOverlay.bannerTitle;
    bannerDetail = levOverlay.bannerDetail;
  }
  if (biomeId === 'dragon_rider_peaks') {
    const dsOverlay = getDragonspireMapOverlay(state);
    for (const ent of dsOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of dsOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = dsOverlay.bannerTitle;
    bannerDetail = dsOverlay.bannerDetail;
  }
  if (biomeId === 'camelot') {
    const camOverlay = getCamelotMapOverlay(state);
    for (const ent of camOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of camOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = camOverlay.bannerTitle;
    bannerDetail = camOverlay.bannerDetail;
  }
  if (biomeId === 'ancient_egypt') {
    const egyptOverlay = getAncientEgyptMapOverlay(state);
    for (const ent of egyptOverlay.entities) {
      entities.push(ent);
    }
    for (const loc of ALL_LOCATIONS) {
      for (const b of egyptOverlay.sectorBadges[loc] ?? []) {
        pushSectorBadge(loc, b.label, b.tone);
      }
    }
    bannerTitle = egyptOverlay.bannerTitle;
    bannerDetail = egyptOverlay.bannerDetail;
  }
  if (biomeId === 'jurassic_caldera') {
    bannerTitle = sys.dinoCalderaTremorActive
      ? 'Jurassic Caldera: VOLCANIC TREMOR & APEX HUNT'
      : 'Jurassic Caldera: Apex T-Rex Territory Active';
    bannerDetail =
      'Track the roaming T-Rex, counter with Amber-Mud Scent Masks or pitch-flare baiting, and watch for enraged Velociraptors near raided nests.';
    if (sys.trexLocation) {
      entities.push({
        id: 'apex_trex',
        name: 'Apex T-Rex',
        location: sys.trexLocation,
        colorHex: '#DC2626',
        icon: 'beast',
        detail: 'Apex Predator',
      });
    }
    if (sys.dinoNestLoc) {
      pushSectorBadge(sys.dinoNestLoc, 'DINOSAUR NEST', 'magic');
    }
    if (sys.dinoRaptorPackLoc) {
      pushSectorBadge(sys.dinoRaptorPackLoc, 'RAPTOR PACK', 'danger');
    }
    if (sys.dinoStampedeLoc) {
      pushSectorBadge(sys.dinoStampedeLoc, 'HERBIVORE STAMPEDE', 'warn');
    }
    if (sys.dinoCalderaTremorActive) {
      pushSectorBadge('field', 'TAR-PIT TREMOR', 'danger');
    }
  }
  if (biomeId === 'ice_age') {
    const firePct = Math.round(sys.iceHearthFireLevel ?? 75);
    bannerTitle = `Ice-Age Steppe · Mammoth-Tusk Hearth: ${firePct}%`;
    bannerDetail =
      'Hunt the migrating Woolly Mammoth herd, stoke the central bone-hearth against sub-zero Night frostbite, and watch for Smilodon cave dens.';
    if (sys.iceMammothHerdLoc) {
      entities.push({
        id: 'mammoth_herd',
        name: 'Mammoth Herd',
        location: sys.iceMammothHerdLoc,
        colorHex: '#38BDF8',
        icon: 'beast',
        detail: 'Megafauna Herd',
      });
    }
    pushSectorBadge('cornucopia', `HEARTH FIRE ${firePct}%`, firePct >= 40 ? 'info' : 'warn');
    if (sys.iceSmilodonDenLoc) {
      pushSectorBadge(sys.iceSmilodonDenLoc, 'CAVE / SMILODON DEN', 'warn');
    }
    pushSectorBadge('lake', 'LA BREA TAR-SEEP', 'magic');
  }
  if (biomeId === 'biodome') {
    const hull = Math.round(sys.biodomeHullIntegrity ?? 100);
    const podHolder = sys.biodomeDivePodClaimedBy
      ? state.tributes[sys.biodomeDivePodClaimedBy]?.name
      : null;
    bannerTitle = sys.biodomeDivePodUnlocked
      ? `Biodome Hull: ${hull}% · EMERGENCY DIVE-POD ACTIVE`
      : `Biodome Hull Integrity: ${hull}%`;
    bannerDetail = sys.biodomeDivePodUnlocked
      ? podHolder
        ? `${podHolder} holds the pressurized Emergency Surface Dive-Pod in the Central Observatory!`
        : 'The Emergency Surface Dive-Pod hatch is open in the Central Observatory!'
      : 'Deep-sea pressure erodes glass bulkheads; Shock-Coils & arc weapons surge (+0.8) in the Flooded Trench.';
    pushSectorBadge('lake', 'Conductive Trench (+0.8 Shock)', 'info');
    if (sys.biodomeDivePodUnlocked) {
      pushSectorBadge(
        'cornucopia',
        podHolder ? `DIVE-POD (${podHolder})` : 'DIVE-POD OPEN',
        'magic'
      );
    }
    if (sys.biodomePermanentSealedSector) {
      pushSectorBadge(sys.biodomePermanentSealedSector, 'PERMANENTLY FLOODED', 'danger');
    }
    if (sys.biodomeSealedSector) {
      pushSectorBadge(sys.biodomeSealedSector, 'BULKHEAD LOCKDOWN', 'danger');
    }
  }
  if (biomeId === 'sinking_ocean_liner') {
    const floodPct = Math.round(sys.oceanFloodLevel ?? 0);
    const boatsLeft = sys.oceanLifeboatsRemaining ?? 3;
    const listLabel =
      (sys.oceanListMilestone ?? 0) >= 3
        ? 'Final Stern Rise'
        : (sys.oceanListMilestone ?? 0) === 2
        ? '30° List'
        : (sys.oceanListMilestone ?? 0) === 1
        ? '15° List'
        : 'Steady Trim';
    bannerTitle = `Ship Flooding: ${floodPct}% · ${listLabel} · Lifeboats Left: ${boatsLeft}`;
    bannerDetail = `${sys.oceanWirelessAlive !== false ? 'Marconi Wireless LIVE' : 'Dynamos Dead'} · Contest remaining Davit Lifeboats, crank Watertight Bulkheads, and climb toward the Boat Deck.`;
    for (const loc of sys.floodedDecks ?? []) {
      pushSectorBadge(loc, 'SUBMERGED', 'danger');
    }
    if (boatsLeft > 0 && floodPct >= 42) {
      pushSectorBadge('cornucopia', `LIFEBOATS: ${boatsLeft}`, 'magic');
    }
    if (sys.oceanBulkheadSealedLoc) {
      pushSectorBadge(sys.oceanBulkheadSealedLoc, 'BULKHEAD SEALED', 'warn');
    }
  }
  if (biomeId === 'microscopic_petri') {
    bannerTitle = '400x Microscope Stage Active';
    bannerDetail = 'Cultivate Biofilm against reagents and watch for overhead Pipette Drops.';
    if (sys.tardigradeLocation) {
      entities.push({
        id: 'giant_tardigrade',
        name: 'Giant Tardigrade',
        location: sys.tardigradeLocation,
        colorHex: '#14B8A6',
        icon: 'beast',
        detail: 'Armored Water-Bear',
      });
    }
    if (sys.pipetteTargetSector) {
      pushSectorBadge(sys.pipetteTargetSector, 'Pipette Drop Zone', 'warn');
    }
  }
  if (biomeId === 'moor') {
    const isNightPhase = Boolean(state.isNightPhase);
    bannerTitle = isNightPhase
      ? 'Haunted Moor: Bell Tolling & Barrow Wisps'
      : state.isFoggy
      ? 'Haunted Moor: Barrow Mist & Wisps'
      : 'Haunted Moor: Quiet Twilight Barrows';
    bannerDetail = isNightPhase
      ? 'The Iron Mausoleum Bell rattles unwarded nerves while Will-o’-the-Wisps lure wanderers across the barrows and tarn.'
      : 'Sealed sarcophagi hold gothic arms and Wrought-Iron Crypt Plate; Warding Iron Charms blunt curses and marsh fog.';
    if (sys.moorBellLoc) {
      pushSectorBadge(sys.moorBellLoc, 'TOLLING BELL', 'danger');
    }
    if (sys.moorWispLoc) {
      pushSectorBadge(sys.moorWispLoc, 'WILL-O’-THE-WISPS', 'warn');
    }
    pushSectorBadge('cornucopia', 'SEALED CRYPTS', 'info');
  }
  if (biomeId === 'abandoned_subway') {
    bannerTitle = sys.subwayBlackout
      ? 'Metro Grid: TOTAL TUNNEL BLACKOUT'
      : 'Metro Grid: Flickering Emergency Lamps';
    bannerDetail = `Express Third Rail: ${sys.subwayThirdRailLive ? '600V LIVE' : 'DE-ENERGIZED'} · ${
      sys.subwayGhostExpressLoc ? 'Ghost Express barreling down the tracks!' : 'Tracks quiet for now.'
    }`;
    if (sys.subwayThirdRailLive) {
      pushSectorBadge('field', '600V LIVE RAIL', 'danger');
    } else {
      pushSectorBadge('field', 'RAIL DE-ENERGIZED', 'info');
    }
    if (sys.subwayBlackout) {
      pushSectorBadge('forest', 'BLACKOUT AMBUSH', 'warn');
    }
    if (sys.subwayGhostExpressLoc) {
      entities.push({
        id: 'ghost_express_train',
        name: 'Ghost Express',
        location: sys.subwayGhostExpressLoc,
        colorHex: '#F59E0B',
        icon: 'ghost',
        detail: 'Driverless Express (70 mph)',
      });
    }
  }
  if (biomeId === 'abandoned_waterpark') {
    const isNightPhase = Boolean(state.isNightPhase);
    const camOpName = sys.waterparkCameraHubOperatorId
      ? state.tributes[sys.waterparkCameraHubOperatorId]?.name
      : null;
    bannerTitle = sys.waterparkPowerSabotaged
      ? 'Park Power Grid: SABOTAGED (OFFLINE)'
      : sys.waterparkPowerOn
      ? `Park Backup Power: ONLINE (${isNightPhase ? 'NIGHT SURGE' : 'SURGE'})`
      : `Park Backup Power: OFFLINE (${isNightPhase ? 'QUIET NIGHT' : 'DAY SCAVENGE'})`;
    bannerDetail = sys.waterparkCameraHubActive && camOpName
      ? `CCTV Camera Hub ONLINE (${camOpName} tracking Captain-Shark & exposing hidden rivals!)`
      : sys.waterparkPowerSabotaged
      ? 'Short-circuited breakers keep Captain-Shark Bot stalled for the phase.'
      : sys.waterparkPowerOn
      ? 'Backup generators awaken Captain-Shark Bot on adjacent boardwalk patrols!'
      : 'Generators quiet—safe window to scavenge Arcade Tokens, Security CCTV & prize booths.';
    if (sys.waterparkCameraHubActive) {
      pushSectorBadge('cornucopia', 'CCTV CAMERA HUB', 'magic');
    }
    if (sys.waterparkPowerSabotaged && sys.waterparkSabotagedLoc) {
      pushSectorBadge(sys.waterparkSabotagedLoc, 'POWER SABOTAGED', 'info');
    } else if (sys.waterparkPowerOn) {
      pushSectorBadge('cornucopia', 'GENERATOR SURGE', 'danger');
    } else {
      pushSectorBadge('cornucopia', 'PRIZE ARCADE', 'info');
    }
    if (sys.animatronicLocation) {
      entities.push({
        id: 'haywire_animatronic',
        name: 'Captain-Shark Bot',
        location: sys.animatronicLocation,
        colorHex: '#EC4899',
        icon: 'clone',
        detail: sys.waterparkPowerSabotaged
          ? 'Short-Circuited'
          : sys.waterparkPowerOn
          ? 'Hunting (Powered)'
          : 'Dormant',
      });
    }
  }
  if (biomeId === 'alcatraz_prison') {
    const isNightPhase = Boolean(state.isNightPhase);
    const escapedCount = sys.alcatrazEscapedIds?.length ?? 0;
    const modeLabel =
      (state.config.alcatrazBreakoutMode ?? 'activated') === 'off'
        ? 'No Breakouts'
        : state.config.alcatrazBreakoutMode === 'first_ends_game'
        ? 'First Breakout Wins'
        : 'Breakouts Active';
    bannerTitle = `${isNightPhase ? 'Alcatraz: Lights-Out Lockdown' : 'Alcatraz: Yard Time'} · ${modeLabel}${escapedCount > 0 ? ` (${escapedCount} Escaped!)` : ''}`;
    bannerDetail = isNightPhase
      ? 'Watchtower Searchlights sweep Rec Yard & Bay Cliffs while 3/3 Raft crews eye the bay fog for a breakout.'
      : 'Yard Time fuels contraband smuggling, Cellblock Control, Guard Locker raids & Escape Raft assembly.';
    if (sys.searchlightLocation && (isNightPhase || state.isThunderstormPhase)) {
      pushSectorBadge(sys.searchlightLocation, 'SEARCHLIGHT LOCK', 'danger');
    }
    if (sys.alcatrazGangBlockLoc && sys.alcatrazGangControllerName) {
      pushSectorBadge(sys.alcatrazGangBlockLoc, `HELD: ${sys.alcatrazGangControllerName}`, 'magic');
    }
    if (isNightPhase) {
      pushSectorBadge('forest', 'SOLITARY & LOCKDOWN', 'warn');
      pushSectorBadge('cornucopia', 'RIOT SQUAD PATROL', 'warn');
    } else {
      pushSectorBadge('field', 'YARD TIME SCAVENGE', 'info');
    }
  }
  if (biomeId === 'tropical_island') {
    const tide = sys.islandTidePhase ?? 'Low Tide';
    bannerTitle = `Tropical Reef Tide: ${tide}`;
    bannerDetail =
      tide === 'Low Tide'
        ? 'Exposed reef flats reveal shipwreck flare guns & tidepool rations.'
        : tide === 'Monsoon Surge'
        ? 'Storm-driven breakers & reef sharks flood the Atoll and Lagoon!'
        : 'Shifting equatorial tides reshape coastal hazards; harvest coconuts in the Palm Canopy.';
    if (tide === 'Low Tide') {
      pushSectorBadge('field', 'LOW TIDE SALVAGE', 'info');
      pushSectorBadge('cornucopia', 'SHIPWRECK LOOT', 'magic');
    } else if (tide === 'High Tide') {
      pushSectorBadge('field', 'HIGH TIDE FLOOD', 'warn');
      pushSectorBadge('lake', 'REEF SHARKS', 'warn');
    } else if (tide === 'Monsoon Surge') {
      pushSectorBadge('field', 'MONSOON SURGE', 'danger');
      pushSectorBadge('lake', 'RIPTIDE DANGER', 'danger');
    }
  }

  if (isGodzillaBiome) {
    const charge = Math.min(100, Math.max(0, Math.round(((state.godzillaNuclearCharge ?? 0) / 140) * 100)));
    const meltdown = Boolean(state.godzillaMeltdownTriggered || charge >= 100);
    const activeGuest = state.activeGuestKaiju;
    const threatText =
      activeGuest?.threatLevel === 'extreme'
        ? 'EXTREME THREAT'
        : activeGuest?.threatLevel === 'high'
        ? 'HIGH THREAT'
        : activeGuest?.threatLevel === 'moderate'
        ? 'MODERATE THREAT'
        : activeGuest?.threatLevel === 'low'
        ? 'LOW THREAT'
        : undefined;
    bannerTitle = meltdown
      ? `CRITICAL NUCLEAR MELTDOWN (100%) — BURNING GODZILLA IMMINENT!`
      : activeGuest
      ? `Godzilla Meltdown: ${charge}% · Active Rival: ${activeGuest.name}${threatText ? ` (${threatText})` : ''}`
      : `Godzilla Nuclear Meltdown Meter: ${charge}%`;

    const dist = state.tokyoDistrictDestruction ?? { forest: 0, field: 0, lake: 0 };
    const toPct = (v: number) => Math.min(100, Math.max(0, Math.round((v / 150) * 100)));
    const tierLbl = (v: number) => (v >= 112 ? 'Ruined' : v >= 52 ? 'Damaged' : 'Intact');
    const living = getLiving(state);
    const orcaHolders = living.filter((t) => t.biomeState?.hasOrcaEmitter && (t.biomeState.orcaCharges ?? 0) > 0).length;
    const relicHolders = living.filter((t) => Boolean(t.biomeState?.kaijuRelicId)).length;
    const extras: string[] = [
      `Shinjuku: ${tierLbl(dist.forest ?? 0)} (${toPct(dist.forest ?? 0)}%)`,
      `Shibuya: ${tierLbl(dist.field ?? 0)} (${toPct(dist.field ?? 0)}%)`,
      `Harbor: ${tierLbl(dist.lake ?? 0)} (${toPct(dist.lake ?? 0)}%)`,
    ];
    if (orcaHolders > 0) extras.push(`ORCA Emitters: ${orcaHolders}`);
    if (relicHolders > 0) extras.push(`Kaiju Relics: ${relicHolders}`);
    bannerDetail = extras.join(' · ');

    const outerLocs = ['forest', 'field', 'lake'] as const;
    for (const loc of outerLocs) {
      const dmg = Math.round(dist[loc] ?? 0);
      const pct = toPct(dmg);
      if (dmg >= 112) {
        pushSectorBadge(loc, `RUINED (${pct}%)`, 'danger');
      } else if (dmg >= 52) {
        pushSectorBadge(loc, `DAMAGED (${pct}%)`, 'warn');
      }
      const aura = state.godzillaSectorAftermath?.[loc];
      if (aura) {
        const auraMap: Record<string, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }> = {
          fallout: { label: 'ATOMIC FALLOUT', tone: 'danger' },
          mothra_scales: { label: 'MOTHRA SCALES', tone: 'magic' },
          ghidorah_storm: { label: 'GHIDORAH STORM', tone: 'danger' },
          hedorah_smog: { label: 'TOXIC SMOG (EXTREME)', tone: 'danger' },
          biollante_spores: { label: 'BIOLLANTE VINES', tone: 'warn' },
          rodan_heat: { label: 'VOLCANIC HEAT', tone: 'warn' },
          orbital_scan: { label: 'ORBITAL SCAN', tone: 'info' },
          seismic_tremor: { label: 'SEISMIC TREMORS', tone: 'warn' },
          alpha_roar: { label: 'ALPHA ROAR', tone: 'info' },
        };
        const badge = auraMap[aura.kind];
        if (badge) pushSectorBadge(loc, badge.label, badge.tone);
      }
      const relic = state.tokyoGroundRelics?.find((r) => r.location === loc);
      if (relic) {
        pushSectorBadge(loc, `RELIC: ${relic.name}`, 'magic');
      }
    }
  }

  if (isArcticBiome) {
    const aSys = state.arcticStationSystems;
    const fuelPct = Math.min(100, Math.max(0, Math.round(aSys?.generatorFuel ?? 100)));
    const powerOut = Boolean(state.arcticPowerOutage || fuelPct <= 0);
    meterLabel = 'Generator Fuel';
    meterPct = fuelPct;
    meterTone = powerOut || fuelPct <= 25 ? 'danger' : fuelPct <= 55 ? 'warn' : 'ok';
    bannerTitle = powerOut
      ? 'OUTPOST 31 · GENERATOR FAILED (0% FUEL — BLACKOUT!)'
      : `Outpost 31 · Generator Fuel: ${fuelPct}%${aSys?.generatorSabotaged ? ' (SABOTAGED — DRAINING)' : ''}`;
    const details: string[] = [
      `Blood Bank: ${aSys?.bloodBankIntact === false ? 'DESTROYED' : 'Intact'}`,
      `Comms: ${aSys?.commsIntact === false ? 'SEVERED' : 'Online'}`,
    ];
    if (aSys?.escapedThings && aSys.escapedThings.length > 0) {
      details.push(
        `Escaped Things Prowling: ${aSys.escapedThings.length}`
      );
      for (const esc of aSys.escapedThings) {
        entities.push({
          id: `escaped_thing_${esc.id}`,
          name: `${esc.name}-Thing (Escaped)`,
          location: esc.location,
          colorHex: '#E879F9',
          icon: 'ghost',
          detail: `Roaming Exposed Organism · ${esc.kills} kill${esc.kills === 1 ? '' : 's'}`,
        });
        pushSectorBadge(esc.location, 'ESCAPED THING SIGHTED', 'danger');
      }
    }
    if (aSys?.unheatedSectors && aSys.unheatedSectors.length > 0) {
      for (const u of aSys.unheatedSectors) {
        pushSectorBadge(u.loc, `NO HEAT (${u.phasesLeft}p)`, 'danger');
      }
    }
    if (aSys?.evidenceClues && aSys.evidenceClues.length > 0) {
      for (const clue of aSys.evidenceClues) {
        pushSectorBadge(clue.loc, 'THING CLUE', 'magic');
      }
    }
    const living = getLiving(state);
    const quarantinedLocs = new Set(
      living.filter((t) => (t.arcticQuarantinedPhases ?? 0) > 0).map((t) => t.location)
    );
    for (const qLoc of quarantinedLocs) {
      pushSectorBadge(qLoc, 'QUARANTINE', 'warn');
    }
    if (powerOut) {
      pushSectorBadge('cornucopia', 'POWER OUTAGE', 'danger');
    }
    bannerDetail = details.join(' · ');
  }

  if (biomeId === 'desert') {
    const oasisPct = Math.min(100, Math.max(0, Math.round(sys?.desertOasisLevel ?? 90)));
    meterLabel = 'Oasis Water';
    meterPct = oasisPct;
    meterTone = oasisPct <= 25 ? 'danger' : oasisPct <= 55 ? 'warn' : 'ok';
    bannerTitle = `Scorching Desert · Oasis Water: ${oasisPct}%${sys?.desertOasisPoisoned ? ' (TAINTED!)' : ''}`;
    const controller = sys?.desertOasisControllerId ? state.tributes[sys.desertOasisControllerId] : null;
    const dExtras: string[] = [
      sys?.desertOasisPoisoned ? 'Oasis Poisoned' : 'Oasis Fresh',
      ...(controller && controller.alive ? [`Oasis Held by ${controller.name}`] : []),
      ...(sys?.desertSandstormActive ? ['Sandstorm Active'] : []),
      sys?.desertBuriedCacheLoc
        ? `Buried Cache: ${locLabel(state, sys.desertBuriedCacheLoc)}`
        : 'Shifting Dunes',
    ];
    bannerDetail = dExtras.join(' · ');
    if (sys?.desertOasisPoisoned) pushSectorBadge('lake', 'POISONED OASIS', 'danger');
    else if (controller && controller.alive) pushSectorBadge('lake', `CONTROLLED: ${controller.name.toUpperCase()}`, 'info');
    else if (oasisPct <= 25) pushSectorBadge('lake', 'OASIS DRYING', 'warn');
    if (sys?.desertSandstormActive) pushSectorBadge('field', 'SANDSTORM', 'warn');
    if (sys?.desertBuriedCacheLoc) pushSectorBadge(sys.desertBuriedCacheLoc, 'BURIED CACHE', 'magic');
  }

  if (biomeId === 'tundra') {
    const living = getLiving(state);
    const frostCount = living.filter((t) => t.biomeState?.tundraFrostbitten).length;
    const avgWarmth =
      living.length > 0
        ? Math.round(
            living.reduce((s, t) => s + (t.biomeState?.tundraWarmth ?? 100), 0) / living.length
          )
        : 100;
    meterLabel = 'Avg Crew Warmth';
    meterPct = avgWarmth;
    meterTone = avgWarmth <= 40 ? 'danger' : avgWarmth <= 65 ? 'warn' : 'ok';
    bannerTitle = `Frozen Tundra · ${sys?.tundraAuroraActive ? 'Aurora Borealis Active' : 'Subzero Winds'}`;
    const tExtras: string[] = [];
    if (sys?.tundraGeothermalLoc) {
      tExtras.push(`Geothermal Vent: ${locLabel(state, sys.tundraGeothermalLoc)}`);
      pushSectorBadge(sys.tundraGeothermalLoc, 'GEOTHERMAL VENT', 'magic');
    }
    if (sys?.tundraIceCracked) {
      tExtras.push('Frozen Lake Ice Cracked');
      pushSectorBadge('lake', 'CRACKED ICE', 'danger');
    }
    if (frostCount > 0) tExtras.push(`Frostbitten: ${frostCount}`);
    bannerDetail = tExtras.join(' · ') || 'Snow footprints reveal movement across sectors.';
  }

  if (biomeId === 'jungle') {
    const living = getLiving(state);
    const canopyCount = living.filter((t) => t.biomeState?.jungleInCanopy).length;
    const poisonedCount = living.filter((t) => (t.biomeState?.jungleVenomStage ?? 0) > 0).length;
    bannerTitle = `Tropical Jungle · Canopy & Venom Ecology`;
    const jExtras: string[] = [`In Canopy: ${canopyCount}`];
    if (poisonedCount > 0) jExtras.push(`Envenomed: ${poisonedCount}`);
    if (sys?.jungleFloodedLoc) {
      jExtras.push(`Monsoon Flood: ${locLabel(state, sys.jungleFloodedLoc)}`);
      pushSectorBadge(sys.jungleFloodedLoc, 'MONSOON FLOOD', 'warn');
    }
    if (sys?.jungleBiolumLoc) {
      jExtras.push(`Biolum Bloom: ${locLabel(state, sys.jungleBiolumLoc)}`);
      pushSectorBadge(sys.jungleBiolumLoc, 'BIOLUM FLORA', 'magic');
    }
    if (sys?.jungleApexLocation && sys.jungleApexName) {
      entities.push({
        id: 'jungle_apex',
        name: sys.jungleApexName,
        location: sys.jungleApexLocation,
        colorHex: '#10B981',
        icon: 'beast',
        detail: 'Territorial Apex Stalker',
      });
      pushSectorBadge(sys.jungleApexLocation, `APEX: ${sys.jungleApexName.toUpperCase()}`, 'danger');
    }
    bannerDetail = jExtras.join(' · ');
  }

  if (biomeId === 'ruins') {
    const living = getLiving(state);
    const perches = living.filter((t) => t.biomeState?.ruinsHighGround).length;
    const masks = living.filter((t) => t.biomeState?.ruinsGasMask).length;
    bannerTitle = `Urban Ruins · ${sys?.ruinsPowerRestored ? 'Power Grid Online' : 'Blackout Ruins'}`;
    const rExtras: string[] = [`Sniper Perches: ${perches}`, `Gas Masks: ${masks}`];
    if (sys?.ruinsSmogLoc) {
      rExtras.push(`Smog: ${locLabel(state, sys.ruinsSmogLoc)}`);
      pushSectorBadge(sys.ruinsSmogLoc, 'CHEMICAL SMOG', 'danger');
    }
    if (sys?.ruinsVaultLoc) {
      rExtras.push(`Vault: ${locLabel(state, sys.ruinsVaultLoc)}`);
      pushSectorBadge(sys.ruinsVaultLoc, 'SEALED VAULT', 'magic');
    }
    if (sys?.ruinsNoiseSector) {
      pushSectorBadge(sys.ruinsNoiseSector, 'ECHOING NOISE', 'warn');
    }
    const instab = sys?.ruinsInstability;
    if (instab) {
      for (const loc of ALL_LOCATIONS) {
        const v = Math.round(instab[loc] ?? 0);
        if (v >= 65) pushSectorBadge(loc, `UNSTABLE (${v}%)`, 'warn');
      }
    }
    bannerDetail = rExtras.join(' · ');
  }

  if (biomeId === 'volcano') {
    const press = Math.min(100, Math.max(0, Math.round(sys?.volcanoMagmaPressure ?? 25)));
    meterLabel = 'Magma Pressure';
    meterPct = press;
    meterTone = press >= 75 ? 'danger' : press >= 50 ? 'warn' : 'ok';
    bannerTitle = `Volcanic Caldera · Magma Pressure: ${press}%`;
    const vExtras: string[] = [];
    if (sys?.volcanoActiveLavaLoc) {
      vExtras.push(`Lava Fissure: ${locLabel(state, sys.volcanoActiveLavaLoc)}`);
      pushSectorBadge(sys.volcanoActiveLavaLoc, 'ACTIVE LAVA', 'danger');
    }
    if (sys?.volcanoSulfurLoc) {
      vExtras.push(`Sulfur Pocket: ${locLabel(state, sys.volcanoSulfurLoc)}`);
      pushSectorBadge(sys.volcanoSulfurLoc, 'SULFUR GAS', 'warn');
    }
    pushSectorBadge('lake', 'THERMAL SPRINGS', 'info');
    bannerDetail = vExtras.join(' · ') || 'Temper blades over vents and watch caldera pressure.';
  }

  if (biomeId === 'bayou') {
    const water = Math.min(100, Math.max(0, Math.round(sys?.bayouWaterTable ?? 40)));
    meterLabel = 'Bayou Water Level';
    meterPct = water;
    meterTone = water >= 75 ? 'danger' : water >= 55 ? 'warn' : 'ok';
    bannerTitle = `Flooded Bayou · Water Table: ${water}%`;
    const bExtras: string[] = [];
    if (sys?.bayouWispLoc) {
      bExtras.push(`Wisps: ${locLabel(state, sys.bayouWispLoc)}`);
      pushSectorBadge(sys.bayouWispLoc, 'MARSH WISPS', 'magic');
    }
    if (sys?.bayouMarshGasLoc) {
      bExtras.push(`Marsh Gas: ${locLabel(state, sys.bayouMarshGasLoc)}`);
      pushSectorBadge(sys.bayouMarshGasLoc, 'FLAMMABLE GAS', 'warn');
    }
    bannerDetail = bExtras.join(' · ') || 'Build Dugout Skiffs to evade mud bogging and gators.';
  }

  if (biomeId === 'cavern') {
    const res = Math.min(100, Math.max(0, Math.round(sys?.cavernResonance ?? 15)));
    meterLabel = 'Crystal Resonance';
    meterPct = res;
    meterTone = res >= 75 ? 'danger' : res >= 50 ? 'warn' : 'ok';
    bannerTitle = `Subterranean Crystal Cavern · Resonance: ${res}%`;
    const cExtras: string[] = [];
    if (sys?.cavernEchoSector) {
      cExtras.push(`Echoes: ${locLabel(state, sys.cavernEchoSector)}`);
      pushSectorBadge(sys.cavernEchoSector, 'LOUD ECHOES', 'warn');
    }
    pushSectorBadge('field', 'BIOLUM SPORES', 'magic');
    bannerDetail = cExtras.join(' · ') || 'Lantern light aids sight but exposes position in the dark.';
  }

  if (biomeId === 'alpine') {
    const risk = Math.min(100, Math.max(0, Math.round(sys?.alpineAvalancheRisk ?? 20)));
    meterLabel = 'Avalanche Risk';
    meterPct = risk;
    meterTone = risk >= 70 ? 'danger' : risk >= 45 ? 'warn' : 'ok';
    bannerTitle = `Alpine Peaks · Avalanche Risk: ${risk}%${sys?.alpineWhiteoutActive ? ' (WHITEOUT)' : ''}`;
    const aExtras: string[] = [];
    if (sys?.alpineIceCaveLoc) {
      aExtras.push(`Ice-Cave Shelter: ${locLabel(state, sys.alpineIceCaveLoc)}`);
      pushSectorBadge(sys.alpineIceCaveLoc, 'ICE-CAVE SHELTER', 'info');
    }
    pushSectorBadge('field', 'HIGH ALTITUDE', 'warn');
    pushSectorBadge('cornucopia', 'THIN AIR', 'warn');
    bannerDetail = aExtras.join(' · ') || 'Acclimatize to thin air or carry Oxygen Canisters.';
  }

  if (biomeId === 'savanna') {
    const pool = Math.min(100, Math.max(0, Math.round(sys?.savannaWaterHoleLevel ?? 85)));
    meterLabel = 'Watering Hole';
    meterPct = pool;
    meterTone = pool <= 30 ? 'danger' : pool <= 55 ? 'warn' : 'ok';
    bannerTitle = `Golden Savanna · Watering Hole: ${pool}%`;
    const sExtras: string[] = [];
    if (sys?.savannaHerdLoc) {
      sExtras.push(`Herd: ${locLabel(state, sys.savannaHerdLoc)}`);
      entities.push({
        id: 'savanna_herd',
        name: 'Migrating Herd',
        location: sys.savannaHerdLoc,
        colorHex: '#F59E0B',
        icon: 'beast',
        detail: 'Wildebeest & Zebra Herd',
      });
      pushSectorBadge(sys.savannaHerdLoc, 'MIGRATING HERD', 'info');
    }
    if (sys?.savannaVultureLoc) {
      sExtras.push(`Vultures: ${locLabel(state, sys.savannaVultureLoc)}`);
      pushSectorBadge(sys.savannaVultureLoc, 'CIRCLING VULTURES', 'warn');
    }
    if (sys?.savannaBrushfireLoc) {
      sExtras.push(`Brushfire: ${locLabel(state, sys.savannaBrushfireLoc)}`);
      pushSectorBadge(sys.savannaBrushfireLoc, 'BRUSHFIRE', 'danger');
    }
    bannerDetail = sExtras.join(' · ') || 'Watch for watering hole truces and tallgrass ambushes.';
  }

  if (biomeId === 'tropical_island' && sys?.islandSponsorBeaconLoc) {
    pushSectorBadge(sys.islandSponsorBeaconLoc, 'FLARE BEACON', 'magic');
  }

  if (biomeId === 'mad_max') {
    return buildMadMaxMapOverlay(state);
  }

  if (biomeId === 'star_wars_tatooine') {
    return buildStarWarsMapOverlay(state) ?? undefined;
  }

  if (biomeId === 'star_trek_enterprise') {
    return buildStarTrekMapOverlay(state);
  }

  if (biomeId === 'shreks_swamp') {
    return getShrekMapOverlay(state) ?? undefined;
  }

  if (biomeId === 'mortal_kombat_outworld') {
    return getMortalKombatMapOverlay(state) ?? undefined;
  }

  if (biomeId === 'springfield') {
    return getSpringfieldMapOverlay(state) ?? undefined;
  }

  if (biomeId === 'matrix_construct') {
    return getMatrixMapOverlay(state) ?? undefined;
  }

  if (!bannerTitle && entities.length === 0 && Object.keys(sectorOverlays).length === 0) {
    return undefined;
  }

  return {
    bannerTitle,
    bannerDetail,
    meterLabel,
    meterPct,
    meterTone,
    entities,
    sectorOverlays,
  };
}
