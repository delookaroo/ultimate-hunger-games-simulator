import {
  ARMORS,
  ArenaBiomeSystemState,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  EngineState,
  LocationId,
  LogEntry,
  PageKind,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import {
  getCombatScore,
  getPronouns,
  getWinProbability,
  getWoundProbability,
} from './weaponsAndText';
import {
  enforceAllCriticalInjuryIncapacitations,
  isCriticallyIncapacitated,
  recordRandomEnemyKill,
} from './injuriesAndNeeds';
import {
  HOLODECK_PROGRAM_BY_ID,
  HolodeckProgramId,
  getActiveHolodeckProgram,
  pickNextHolodeckProgram,
  runActiveHolodeckProgramEncounter,
  setHolodeckProgramOnState,
} from './holodeckPrograms';

export type StarTrekDivision = 'command' | 'sciences' | 'operations';

const ALL_DECKS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

export const STAR_TREK_PHASER_IDS = new Set(['st_hand_phaser', 'st_phaser_rifle']);
export const STAR_TREK_ENERGY_WEAPON_IDS = new Set([
  'st_hand_phaser',
  'st_phaser_rifle',
  'st_klingon_disruptor',
  'st_romulan_disruptor',
]);
export const STAR_TREK_MELEE_WEAPON_IDS = new Set([
  'st_batleth',
  'st_mekleth',
  'st_lirpa',
  'st_ahnwoon',
  'st_kartakin',
  'st_borg_arm',
]);
export const STAR_TREK_KLINGON_WEAPON_IDS = new Set([
  'st_batleth',
  'st_mekleth',
  'st_klingon_disruptor',
]);
export const STAR_TREK_VULCAN_WEAPON_IDS = new Set(['st_lirpa', 'st_ahnwoon']);

export function ensureStarTrekSys(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) {
    state.biomeSystemState = { initialized: true };
  }
  return state.biomeSystemState;
}

export function ensureStarTrekTribute(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

export function isStarTrekPhaserWeapon(weaponId: string): boolean {
  return STAR_TREK_PHASER_IDS.has(weaponId);
}

export function isStarTrekEnergyWeapon(weaponId: string): boolean {
  return STAR_TREK_ENERGY_WEAPON_IDS.has(weaponId);
}

export function isStarTrekMeleeWeapon(weaponId: string): boolean {
  return STAR_TREK_MELEE_WEAPON_IDS.has(weaponId);
}

export function hasStarTrekRemodulator(t: TributeState): boolean {
  return Boolean(
    t.biomeState?.stHasRemodulator ||
      t.biomeCraftedItemName === 'Personal Frequency Remodulator'
  );
}

export function hasKlingonGear(t: TributeState): boolean {
  return (
    STAR_TREK_KLINGON_WEAPON_IDS.has(t.weaponId) ||
    t.armorId === 'st_klingon_mail' ||
    (t.biomeState?.stKlingonHonor ?? 0) > 0
  );
}

export function getStarTrekDivisionLabel(div?: StarTrekDivision): string {
  if (div === 'command') return 'Command (Gold)';
  if (div === 'sciences') return 'Sciences (Blue)';
  if (div === 'operations') return 'Operations (Red)';
  return 'Starfleet Crew';
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId);
  return theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

export function getActiveStarTrekBorgDrones(state: EngineState): TributeState[] {
  if (
    state.config.arenaThemeId !== 'star_trek_enterprise' ||
    state.config.starTrekBorgEnabled === false
  ) {
    return [];
  }
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter(
      (t): t is TributeState =>
        Boolean(
          t &&
            !t.alive &&
            t.biomeState?.isBorgAssimilated &&
            t.biomeState?.stBorgDroneActive !== false
        )
    );
}

export function hasActiveStarTrekBorgDrones(state: EngineState): boolean {
  return getActiveStarTrekBorgDrones(state).length > 0;
}

/**
 * Forces all active Borg drones to beam straight to the Main Bridge ('cornucopia') during the Final Event
 * so the remaining living crew must confront and destroy the Collective before Victory can be declared.
 */
export function forceBorgDronesToFinalBattle(
  state: EngineState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const activeDrones = getActiveStarTrekBorgDrones(state);
  if (activeDrones.length === 0) return;
  for (const d of activeDrones) {
    d.location = 'cornucopia';
  }
  const droneNames = activeDrones.map((d) => d.name).join(', ');
  logs.push({
    id: makeLogId(),
    category: 'arena',
    locationId: 'cornucopia',
    text: `BORG FINAL CONVERGENCE! Shimmering emerald transporter columns flash across ${locLabel(state, 'cornucopia')} as ${activeDrones.length} active Borg drone${activeDrones.length === 1 ? '' : 's'} (${droneNames}) beam directly onto the Final Battle deck — the living crew must destroy the Collective before anyone can claim Victory!`,
    involvedIds: activeDrones.map((d) => d.id),
    borgAssimilatedIds: activeDrones.map((d) => d.id),
  });
}

/**
 * Maximum Borg hunting squad size — mirrors the simulator's hunting group size limits
 * so Borg drones operate as cohesive hive-mind teams without infinitely stacking into one mega-blob.
 */
export function getBorgMaxHuntingGroupSize(totalStart: number): number {
  if (totalStart >= 80) return 5;
  if (totalStart >= 40) return 4;
  return 3;
}

function formatBorgUnitNames(unit: TributeState[]): string {
  if (unit.length === 0) return 'Borg drones';
  if (unit.length === 1) return unit[0].name;
  if (unit.length === 2) return `${unit[0].name} and ${unit[1].name}`;
  return `${unit.slice(0, -1).map((d) => d.name).join(', ')}, and ${unit[unit.length - 1].name}`;
}

/**
 * Organizes active Borg drones into coordinated Collective hunting squads that stay together
 * on the same deck (respecting the max hunting group size limit) and regroup stragglers!
 */
function organizeBorgHuntingUnits(
  state: EngineState,
  drones: TributeState[],
  living: TributeState[],
  rng: () => number,
  maxGroupSize: number,
  logs?: LogEntry[],
  makeLogId?: () => string
): TributeState[][] {
  if (drones.length === 0) return [];
  const cap = Math.max(2, maxGroupSize);

  // 1. Group drones that are already sharing a deck so existing teams stay together
  const deckMap = new Map<LocationId, TributeState[]>();
  for (const d of drones) {
    const list = deckMap.get(d.location) ?? [];
    list.push(d);
    deckMap.set(d.location, list);
  }

  const units: TributeState[][] = [];
  const stragglers: TributeState[] = [];

  for (const [, group] of deckMap.entries()) {
    if (group.length === 1) {
      stragglers.push(group[0]);
    } else if (group.length <= cap) {
      units.push([...group]);
    } else {
      // Split oversized clusters evenly while respecting hunting group size cap
      const numSplits = Math.ceil(group.length / cap);
      const buckets: TributeState[][] = Array.from({ length: numSplits }, () => []);
      group.forEach((d, idx) => {
        buckets[idx % numSplits].push(d);
      });
      for (const b of buckets) {
        if (b.length === 1) stragglers.push(b[0]);
        else if (b.length > 0) units.push(b);
      }
    }
  }

  // 2. Strongly encourage Borg stragglers (82% chance) to regroup via subspace link into coordinated hunting teams!
  const regroupedDrones: TributeState[] = [];
  let regroupDest: LocationId | null = null;

  for (const lone of [...stragglers]) {
    const openUnit = units.find((u) => u.length < cap);
    if (openUnit && rng() < 0.84) {
      const destDeck = openUnit[0].location;
      if (lone.location !== destDeck) {
        lone.location = destDeck;
        regroupedDrones.push(lone);
        regroupDest = destDeck;
      }
      openUnit.push(lone);
      const idx = stragglers.indexOf(lone);
      if (idx >= 0) stragglers.splice(idx, 1);
    }
  }

  // Pair/bundle remaining stragglers together into new hunting teams of up to `cap` drones
  while (stragglers.length >= 2 && rng() < 0.84) {
    const takeCount = Math.min(cap, stragglers.length);
    const newUnit = stragglers.splice(0, takeCount);
    // Converge onto a deck that currently holds living crew (or the first drone's deck)
    const livingDecks = Array.from(new Set(living.map((t) => t.location)));
    const targetDeck =
      newUnit.find((d) => livingDecks.includes(d.location))?.location ??
      (livingDecks.length > 0 ? pick(livingDecks, rng) : newUnit[0].location);
    for (const d of newUnit) {
      if (d.location !== targetDeck) {
        d.location = targetDeck;
        regroupedDrones.push(d);
        regroupDest = targetDeck;
      }
    }
    units.push(newUnit);
  }

  for (const leftover of stragglers) {
    units.push([leftover]);
  }

  if (regroupedDrones.length > 0 && regroupDest && logs && makeLogId && rng() < 0.55) {
    logs.push({
      id: makeLogId(),
      category: 'arena',
      locationId: regroupDest,
      text: `BORG HIVE-MIND REGROUP! Guided by the Collective’s subspace link, Borg ${regroupedDrones.length === 1 ? `drone ${regroupedDrones[0].name}` : `drones ${formatBorgUnitNames(regroupedDrones)}`} converge into formation on ${locLabel(state, regroupDest)} to hunt as a unified squad!`,
      involvedIds: regroupedDrones.map((d) => d.id),
      borgAssimilatedIds: regroupedDrones.map((d) => d.id),
    });
  }

  return units;
}

/**
 * Computes an individual Borg drone's real combat score from the assimilated tribute's base stats,
 * cybernetic plating, adaptive shielding, and Locutus command status.
 */
function computeBorgDroneCombatScore(
  drone: TributeState,
  isLocutus: boolean,
  borgAdapted: boolean
): number {
  const baseStat = Math.max(
    drone.initialStr ?? drone.str ?? 2,
    drone.initialDex ?? drone.dex ?? 2
  );
  return Math.max(
    4.2,
    baseStat + 4.1 + (borgAdapted ? 0.65 : 0) + (isLocutus ? 1.8 : 0)
  );
}

/**
 * Resolves a genuine multi-combatant team fight between living Starfleet survivors and a Borg unit,
 * pairing combatants into 1v1 and outnumbered bouts just like normal team-vs-team combat.
 * When either side vastly outnumbers the other (e.g. 15 Borg vs 1 survivor in the Final Battle),
 * NO artificial cap limits the swarm — giving the larger force an overwhelming numerical advantage!
 */
export function resolveBorgRegularTeamFight(params: {
  state: EngineState;
  deck: LocationId;
  livingParty: TributeState[];
  borgSquad: TributeState[];
  phaseLabel: string;
  rng: () => number;
  makeLogId: () => string;
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId: string | null,
    logs: LogEntry[]
  ) => void;
  applyWoundCb: (victim: TributeState, desc: string) => void;
  logs: LogEntry[];
  isFinalBattle?: boolean;
  maxExchangesPerBout?: number;
}): {
  survivingLiving: TributeState[];
  survivingBorg: TributeState[];
  destroyedBorg: TributeState[];
  assimilatedLiving: TributeState[];
} {
  const {
    state,
    deck,
    livingParty,
    borgSquad,
    phaseLabel,
    rng,
    makeLogId,
    killTributeCb,
    applyWoundCb,
    logs,
    isFinalBattle = false,
    maxExchangesPerBout = isFinalBattle ? 3 : 2,
  } = params;
  const sys = ensureStarTrekSys(state);
  const deckName = locLabel(state, deck);
  const destroyedBorg: TributeState[] = [];
  const assimilatedLiving: TributeState[] = [];

  const isDroneActive = (d: TributeState) =>
    !d.alive &&
    Boolean(d.biomeState?.isBorgAssimilated) &&
    d.biomeState?.stBorgDroneActive !== false;

  const isFighterReady = (t: TributeState) =>
    t.alive && !isCriticallyIncapacitated(state, t);

  const getLivingAntiBorgCombatScore = (t: TributeState) => {
    const adapted = Boolean(sys.stBorgAdaptedToPhasers);
    const anti = computeAntiBorgScore(t, adapted);
    // Blend standard getCombatScore with anti-Borg specialization (melee bypass, remodulator, adaptation penalty)
    const baseCombat = getCombatScore(t);
    const adaptedAdj = anti.usedUnadaptedEnergy
      ? -2.0
      : anti.usedRemodulator
      ? 1.8
      : anti.usedMeleeBypass
      ? 1.5
      : 0;
    const sciEdge = t.biomeState?.stDivision === 'sciences' ? 0.65 : 0;
    return {
      score: Math.max(1.0, baseCombat + adaptedAdj + sciEdge),
      anti,
    };
  };

  const activeLivingStart = livingParty.filter(isFighterReady);
  const activeBorgStart = borgSquad.filter(isDroneActive);
  if (activeLivingStart.length === 0 || activeBorgStart.length === 0) {
    return {
      survivingLiving: livingParty.filter((t) => t.alive),
      survivingBorg: borgSquad.filter(isDroneActive),
      destroyedBorg,
      assimilatedLiving,
    };
  }

  // Opening clash banner (for normal deck encounters — Final Battle has its own once-per-battle banner)
  if (!isFinalBattle) {
    const liveLabel =
      activeLivingStart.length <= 4
        ? formatBorgUnitNames(activeLivingStart)
        : `${activeLivingStart.slice(0, 3).map((t) => t.name).join(', ')} and ${activeLivingStart.length - 3} others`;
    const borgLabel =
      activeBorgStart.length <= 4
        ? formatBorgUnitNames(activeBorgStart)
        : `${activeBorgStart.slice(0, 3).map((d) => d.name).join(', ')} and ${activeBorgStart.length - 3} more drones`;
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: deck,
      text: `BORG TEAM CLASH (${activeLivingStart.length}v${activeBorgStart.length})! In ${deckName}, ${liveLabel} collide head-on with Borg ${activeBorgStart.length === 1 ? `drone ${borgLabel}` : `unit ${borgLabel}`}!`,
      involvedIds: [
        ...activeLivingStart.map((t) => t.id),
        ...activeBorgStart.map((d) => d.id),
      ],
      borgAssimilatedIds: activeBorgStart.map((d) => d.id),
    });
  }

  const shuffledLiving = [...activeLivingStart].sort(() => rng() - 0.5);
  const shuffledBorg = [...activeBorgStart].sort(() => rng() - 0.5);

  // Pair into 1v1 and outnumbered bouts (exact mirror of normal team-vs-team combat!)
  const bouts: Array<{ living: TributeState[]; borg: TributeState[] }> = [];
  if (shuffledLiving.length >= shuffledBorg.length) {
    for (let i = 0; i < shuffledBorg.length; i++) {
      bouts.push({ living: [shuffledLiving[i]], borg: [shuffledBorg[i]] });
    }
    for (let i = shuffledBorg.length; i < shuffledLiving.length; i++) {
      bouts[i % bouts.length].living.push(shuffledLiving[i]);
    }
  } else {
    for (let i = 0; i < shuffledLiving.length; i++) {
      bouts.push({ living: [shuffledLiving[i]], borg: [shuffledBorg[i]] });
    }
    for (let i = shuffledLiving.length; i < shuffledBorg.length; i++) {
      bouts[i % bouts.length].borg.push(shuffledBorg[i]);
    }
  }

  for (const bout of bouts) {
    for (let ex = 0; ex < maxExchangesPerBout; ex++) {
      const curLiving = bout.living.filter(isFighterReady);
      const curBorg = bout.borg.filter(isDroneActive);
      if (curLiving.length === 0 || curBorg.length === 0) break;

      const fIdx = Math.floor(rng() * curLiving.length);
      const bIdx = Math.floor(rng() * curBorg.length);
      const fighter = curLiving[fIdx];
      const leadDrone = curBorg[bIdx];

      recordBorgEngagementAndMaybeAdapt(
        sys,
        fighter,
        [...curBorg.map((d) => d.id), fighter.id],
        logs,
        makeLogId
      );

      const adapted = Boolean(sys.stBorgAdaptedToPhasers);
      const livingInfos = curLiving.map((m) => getLivingAntiBorgCombatScore(m));
      const fighterInfo = livingInfos[fIdx];
      const livingAllyBonus =
        curLiving.length > 1
          ? (livingInfos.reduce((s, x) => s + x.score, 0) - fighterInfo.score) /
              curLiving.length +
            Math.max(0, curLiving.length - 2) * 0.65
          : 0;
      const totalLivingScore = fighterInfo.score + livingAllyBonus;

      const borgScores = curBorg.map((d) =>
        computeBorgDroneCombatScore(d, sys.stLocutusId === d.id, adapted)
      );
      // Uncapped numerical advantage: outnumbering 2v1, 5v1, or 15v1 gives the Borg a massive, decisive edge!
      const extraBorg = Math.max(0, curBorg.length - 1);
      const borgAllyAvg =
        extraBorg > 0
          ? (borgScores.reduce((s, x) => s + x, 0) - borgScores[bIdx]) / curBorg.length
          : 0;
      const borgSwarmBonus =
        extraBorg > 0
          ? borgAllyAvg * 0.55 +
            Math.min(3, extraBorg) * 0.95 +
            Math.max(0, extraBorg - 3) * 0.85
          : 0;
      const totalBorgScore = borgScores[bIdx] + borgSwarmBonus;

      const diff = totalLivingScore - totalBorgScore;
      const livingWinsRound = rng() < getWinProbability(diff);
      const winnerDiff = livingWinsRound ? diff : -diff;
      const woundProb = getWoundProbability(winnerDiff);
      const borgUnitIds = curBorg.map((d) => d.id);
      const outnumLabel =
        curBorg.length > curLiving.length
          ? ` (${curBorg.length}v${curLiving.length})`
          : curLiving.length > curBorg.length
          ? ` (${curLiving.length}v${curBorg.length})`
          : '';

      if (livingWinsRound) {
        const dbs = ensureStarTrekTribute(leadDrone);
        dbs.stBorgDroneActive = false;
        dbs.borgDestroyedWhen = phaseLabel;
        dbs.borgDestroyedCause = fighterInfo.anti.usedMeleeBypass
          ? `cleaved through adaptive shielding in melee by ${fighter.name} in ${deckName}`
          : fighterInfo.anti.usedRemodulator
          ? `cortical node shattered by ${fighter.name}’s remodulated fire in ${deckName}`
          : `shield matrix overloaded by ${fighter.name} in ${deckName}`;
        const wasLocutus = sys.stLocutusId === leadDrone.id;
        if (wasLocutus) sys.stLocutusDefeated = true;
        destroyedBorg.push(leadDrone);
        recordRandomEnemyKill(
          fighter,
          wasLocutus ? 'Locutus of Borg (Boss)' : 'Borg Drone',
          1
        );
        let dropArm = false;
        if ((sys.stBorgArmDrops ?? 0) < 2 && rng() < (wasLocutus ? 0.55 : 0.08)) {
          dropArm = maybeEquipBetterStarTrekWeapon(fighter, 'st_borg_arm');
          if (dropArm) sys.stBorgArmDrops = (sys.stBorgArmDrops ?? 0) + 1;
        }
        const helperText =
          curLiving.length > 1
            ? ` alongside ${curLiving
                .filter((m) => m.id !== fighter.id)
                .map((m) => m.name)
                .join(' and ')}`
            : '';
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: deck,
          text: `BORG DRONE DESTROYED${outnumLabel}! ${fighter.name}${helperText} breaks through ${
            curBorg.length > 1 ? `the ${curBorg.length}-drone Borg formation and ` : ''
          }${
            fighterInfo.anti.usedMeleeBypass
              ? `cleaves through Borg drone ${leadDrone.name}’s adaptive shielding with ${WEAPONS[fighter.weaponId]?.name ?? 'melee steel'}`
              : fighterInfo.anti.usedRemodulator
              ? `cycles remodulated frequencies to shatter Borg drone ${leadDrone.name}’s cortical node`
              : `overloads Borg drone ${leadDrone.name}’s shield matrix with concentrated fire`
          }, permanently shutting ${leadDrone.name} down${dropArm ? ' and salvaging a Tier 5 Borg Assimilation Arm' : ''}!`,
          involvedIds: [...curLiving.map((m) => m.id), ...borgUnitIds],
          borgAssimilatedIds: borgUnitIds,
        });
        // Close-fought bout: falling drone or its packmates can still land a parting critical wound
        if (woundProb > 0 && rng() < woundProb * 0.45 && fighter.alive) {
          applyWoundCb(fighter, `Borg drone ${leadDrone.name}`);
          enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabel, [fighter.id]);
        }
      } else {
        // Borg win the exchange! Overwhelming outnumbering makes survival far rarer.
        const overwhelmRatio = curBorg.length / Math.max(1, curLiving.length);
        const woundChance =
          overwhelmRatio >= 4
            ? 0.06
            : overwhelmRatio >= 2.5
            ? Math.min(0.22, woundProb * 0.45)
            : Math.min(0.46, woundProb * (fighter.criticalInjuries.length >= 2 ? 0.35 : 0.95));

        if (rng() < woundChance) {
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: deck,
            text: fighterInfo.anti.usedUnadaptedEnergy
              ? `ADAPTED SHIELDS${outnumLabel}! ${fighter.name}’s un-remodulated shots fizzle off ${
                  curBorg.length > 1
                    ? `${curBorg.length} advancing Borg drones`
                    : `Borg drone ${leadDrone.name}’s emerald shields`
                } in ${deckName}, and ${leadDrone.name} slashes ${fighter.name} with a cybernetic plasma claw!`
              : `BORG CLASH${outnumLabel}! ${
                  curBorg.length > 1
                    ? `Closing in as a ${curBorg.length}-drone pack, Borg drone ${leadDrone.name}`
                    : `Borg drone ${leadDrone.name}`
                } batters ${fighter.name} across ${deckName}, dealing a severe critical injury!`,
            involvedIds: [...borgUnitIds, fighter.id],
            borgAssimilatedIds: borgUnitIds,
          });
          applyWoundCb(fighter, `Borg drone ${leadDrone.name}`);
          enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabel, [fighter.id]);
        } else {
          const swarmDesc =
            curBorg.length >= 5
              ? `Swarmed on every side by ${curBorg.length} Borg drones led by ${leadDrone.name}`
              : curBorg.length > 1
              ? `Overpowered ${curBorg.length}v${curLiving.length} by Borg unit ${formatBorgUnitNames(curBorg)}`
              : `Pinned in ${deckName} by Borg drone ${leadDrone.name}`;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: deck,
            text: `ASSIMILATION${outnumLabel}! ${swarmDesc}, ${fighter.name} cannot hold them off as ${leadDrone.name} plunges assimilation tubules into ${fighter.name}’s neck—adding ${fighter.name} to the Collective!`,
            involvedIds: [...borgUnitIds, fighter.id],
            borgAssimilatedIds: [...borgUnitIds, fighter.id],
          });
          killTributeCb(fighter, `Borg assimilation by ${leadDrone.name}`, leadDrone.id, logs);
          if (!fighter.alive) {
            assimilatedLiving.push(fighter);
            ensureStarTrekTribute(fighter).stBorgAssimilationDay = state.dayNumber;
          }
        }
      }
    }
  }

  return {
    survivingLiving: livingParty.filter((t) => t.alive),
    survivingBorg: borgSquad.filter(isDroneActive),
    destroyedBorg,
    assimilatedLiving,
  };
}

/**
 * Living crew MUST fight ALL active Borg drones in the Final Battle ('cornucopia') before turning on each other.
 * There is NO 5-drone cap in the Final Battle — all remaining Borg drones swarm the Bridge together in
 * paired team-vs-team bouts, giving vastly outnumbering Borg swarms a huge, decisive numerical advantage!
 */
export function runStarTrekFinalBattleBorgCoalition(
  state: EngineState,
  phaseLabel: string,
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId: string | null,
    logs: LogEntry[]
  ) => void,
  applyWoundCb: (victim: TributeState, desc: string) => void
): boolean {
  const activeDrones = getActiveStarTrekBorgDrones(state);
  const living = getLiving(state);
  if (activeDrones.length === 0 || living.length === 0) return false;

  const sys = ensureStarTrekSys(state);
  for (const d of activeDrones) {
    d.location = 'cornucopia';
  }

  // Emit the Bridge Priority Directive banner ONCE per Final Battle (no repeated spam across rounds!)
  if (!(sys as Record<string, unknown>).stBorgFinalDirectiveLogged) {
    (sys as Record<string, unknown>).stBorgFinalDirectiveLogged = true;
    const droneCount = activeDrones.length;
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: 'cornucopia',
      text:
        living.length >= 2
          ? `PRIORITY DIRECTIVE — BORG ON THE BRIDGE! Setting aside all rival grudges, the ${living.length} living survivors unite against ALL ${droneCount} active Borg drone${droneCount === 1 ? '' : 's'} swarming ${locLabel(state, 'cornucopia')}—no human-vs-human battle can resume while a single Borg remains!`
          : `FINAL STAND AGAINST THE COLLECTIVE! Alone atop ${locLabel(state, 'cornucopia')}, ${living[0].name} faces ALL ${droneCount} advancing Borg drone${droneCount === 1 ? '' : 's'} at once (${droneCount}v1)!`,
      involvedIds: [...living.map((t) => t.id), ...activeDrones.map((d) => d.id)],
      borgAssimilatedIds: activeDrones.map((d) => d.id),
    });
  }

  // Fight ALL living humans against ALL active Borg drones (NO 5-drone cap!) until one side is completely eliminated!
  let waveSafety = 0;
  while (waveSafety < 30) {
    waveSafety += 1;
    const liveNow = getLiving(state);
    const dronesNow = getActiveStarTrekBorgDrones(state);
    if (liveNow.length === 0 || dronesNow.length === 0) break;

    const readyHumans = liveNow.filter((t) => !isCriticallyIncapacitated(state, t));
    if (readyHumans.length === 0) {
      // All remaining living survivors are critically incapacitated — the Borg finish assimilating them immediately!
      for (const downed of liveNow) {
        if (!downed.alive) continue;
        const lead = pick(dronesNow, rng);
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: 'cornucopia',
          text: `HELPLESS ASSIMILATION! Critically incapacitated on ${locLabel(state, 'cornucopia')}, ${downed.name} cannot resist as Borg drone ${lead.name} and the Collective close in and inject assimilation tubules!`,
          involvedIds: [lead.id, downed.id],
          borgAssimilatedIds: [lead.id, downed.id],
        });
        killTributeCb(downed, `Borg assimilation by ${lead.name} while critically incapacitated`, lead.id, logs);
        if (!downed.alive) {
          ensureStarTrekTribute(downed).stBorgAssimilationDay = state.dayNumber;
        }
      }
      break;
    }

    resolveBorgRegularTeamFight({
      state,
      deck: 'cornucopia',
      livingParty: readyHumans,
      borgSquad: dronesNow,
      phaseLabel,
      rng,
      makeLogId,
      killTributeCb,
      applyWoundCb,
      logs,
      isFinalBattle: true,
      maxExchangesPerBout: 3,
    });
  }

  if (getLiving(state).length === 0 && getActiveStarTrekBorgDrones(state).length > 0) {
    sys.stBorgCollectiveVictory = true;
    logs.push({
      id: makeLogId(),
      category: 'arena',
      locationId: 'cornucopia',
      text: `BORG COLLECTIVE VICTORY — RESISTANCE WAS FUTILE! Every last survivor aboard ${locLabel(state, 'cornucopia')} has been assimilated into the hive-mind!`,
      involvedIds: [],
    });
  } else if (getLiving(state).length > 0 && getActiveStarTrekBorgDrones(state).length === 0) {
    const survivors = getLiving(state);
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: 'cornucopia',
      text: `THE COLLECTIVE IS BROKEN! Every last Borg drone atop ${locLabel(state, 'cornucopia')} lies shut down—${
        survivors.length === 1
          ? `${survivors[0].name} stands victorious over the fallen drones!`
          : `leaving the ${survivors.length} surviving crew members to settle the Final Battle!`
      }`,
      involvedIds: survivors.map((t) => t.id),
    });
  }
  return true;
}

function getWeaponScoreForTribute(t: TributeState, weaponId: string): number {
  const w = WEAPONS[weaponId];
  if (!w) return 0;
  const statVal =
    w.statType === 'strength'
      ? t.str
      : w.statType === 'dex'
      ? t.dex
      : Math.max(t.str, t.dex);
  return w.tier * 2 + statVal;
}

export function maybeEquipBetterStarTrekWeapon(
  t: TributeState,
  newWeaponId: string
): boolean {
  if (!WEAPONS[newWeaponId]) return false;
  if (t.weaponId === newWeaponId) return false;
  if (t.weaponId === 'fists') {
    t.weaponId = newWeaponId;
    return true;
  }
  const curScore = getWeaponScoreForTribute(t, t.weaponId);
  const nextScore = getWeaponScoreForTribute(t, newWeaponId);
  if (nextScore > curScore || (WEAPONS[newWeaponId].tier > (WEAPONS[t.weaponId]?.tier ?? 0))) {
    t.weaponId = newWeaponId;
    return true;
  }
  return false;
}

export function maybeEquipBetterStarTrekArmor(
  t: TributeState,
  newArmorId: string
): boolean {
  const nextArmor = ARMORS[newArmorId];
  if (!nextArmor) return false;
  const curTier = t.armorId ? ARMORS[t.armorId]?.tier ?? 0 : 0;
  if (nextArmor.tier > curTier) {
    t.armorId = newArmorId;
    return true;
  }
  return false;
}

/**
 * Initialize Star Trek: U.S.S. Enterprise divisions, Redshirt Curse flags, and starter Starfleet gear.
 */
export function initStarTrekSystem(
  state: EngineState,
  rng: () => number
): void {
  const sys = ensureStarTrekSys(state);
  sys.stRedAlertBlackout = false;
  sys.stBorgAdaptedToPhasers = false;
  sys.stBorgPhaserHitsTaken = 0;
  sys.stBorgCubeArrived = false;
  sys.stLocutusId = null;
  sys.stLocutusName = null;
  sys.stLocutusDefeated = false;
  sys.stTurboliftLockoutLoc = null;
  sys.stQVisitCount = 0;
  sys.stKlingonBoardingCount = 0;
  sys.stTalShiarCount = 0;
  sys.stBorgArmDrops = 0;
  sys.stBorgRescuesCount = 0;
  sys.stBorgEncountersCount = 0;
  sys.stHolodeckHistoryIds = [];
  const openingProg = pickNextHolodeckProgram(state, rng, false);
  setHolodeckProgramOnState(state, openingProg, false);

  const living = getLiving(state);
  if (living.length === 0) return;

  // Stat-weighted balanced Starfleet Division assignment (~1/3 Command, ~1/3 Sciences, ~1/3 Operations)
  const targetPerDiv = Math.max(1, Math.floor(living.length / 3));
  const counts: Record<StarTrekDivision, number> = {
    command: 0,
    sciences: 0,
    operations: 0,
  };

  // Shuffle slightly so ties distribute fairly
  const shuffled = [...living].sort(() => rng() - 0.5);

  for (const t of shuffled) {
    const bs = ensureStarTrekTribute(t);
    const prefs: { div: StarTrekDivision; weight: number }[] = [
      { div: 'command', weight: t.cha * 1.35 + (t.courage === 'brave' ? 0.8 : 0) + rng() * 1.4 },
      { div: 'sciences', weight: t.int * 1.45 + rng() * 1.4 },
      { div: 'operations', weight: Math.max(t.str, t.dex) * 1.25 + (t.cha <= 2 ? 0.6 : 0) + rng() * 1.4 },
    ];
    prefs.sort((a, b) => b.weight - a.weight);

    // Pick highest-affinity division that hasn't exceeded balance cap, else pick least-filled
    let chosen: StarTrekDivision = prefs[0].div;
    if (counts[chosen] >= targetPerDiv + 1) {
      const under = prefs.find((p) => counts[p.div] < targetPerDiv);
      if (under) chosen = under.div;
    }
    bs.stDivision = chosen;
    counts[chosen]++;

    // Starter division equipment
    if (chosen === 'sciences') {
      if (rng() < 0.35) bs.stHasTricorder = true;
      if (rng() < 0.34) {
        bs.stHasHypospray = true;
        bs.stHyposprayCharges = 2;
      }
    } else if (chosen === 'operations') {
      if (rng() < 0.24) bs.stHasTransporterBeacon = true;
    } else if (chosen === 'command') {
      if (rng() < 0.16) bs.stHasTricorder = true;
      if (rng() < 0.24) {
        bs.stHasForcefield = true;
        bs.stForcefieldCharges = 2;
      }
    }
  }

  // Assign classic Redshirt Curse to a subset of Operations (Red) officers (unless disabled in Game Variables)
  if (state.config.starTrekRedshirtCurseEnabled !== false) {
    const opsCrew = living
      .filter((t) => t.biomeState?.stDivision === 'operations')
      .sort((a, b) => a.cha + a.int * 0.5 - (b.cha + b.int * 0.5));
    const redshirtCount = Math.max(1, Math.min(opsCrew.length, Math.round(opsCrew.length * 0.42)));
    for (let i = 0; i < redshirtCount; i++) {
      ensureStarTrekTribute(opsCrew[i]).isRedshirt = true;
    }
  }
}

/**
 * Base combat modifier for Star Trek tributes (called from getBiomeCombatBonus).
 */
export function getStarTrekCombatBonus(
  t: TributeState,
  state?: EngineState | null
): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;

  // Operations/Security (Red): Mastery of Star Trek energy weapons + tactical tech bonus
  if (bs.stDivision === 'operations') {
    if (isStarTrekEnergyWeapon(t.weaponId)) {
      bonus += 0.55;
    }
    if (hasStarTrekRemodulator(t) || bs.stHasForcefield) {
      bonus += 0.35;
    }
  }

  // Sciences/Medical (Blue): Tactical sensor analysis & precision targeting edge
  if (bs.stDivision === 'sciences') {
    bonus += 0.45;
  }

  // Command (Gold): Captain's tactical decisiveness (+ extra squad morale with living teammates)
  if (bs.stDivision === 'command') {
    bonus += 0.95;
    if (state && t.teamId && state.teams[t.teamId]) {
      const alliesAlive = state.teams[t.teamId].memberIds.filter(
        (id) => id !== t.id && state.tributes[id]?.alive
      ).length;
      if (alliesAlive > 0) {
        bonus += 0.45;
      }
    }
  }

  // Klingon Honor Duel renown
  if ((bs.stKlingonHonor ?? 0) > 0) {
    bonus += Math.min(2.0, (bs.stKlingonHonor ?? 0) * 0.7);
  }

  // Contraband Romulan Ale bravado
  if ((bs.stRomulanAleTurns ?? 0) > 0) {
    bonus += 1.6;
  }

  // Residual cybernetic reflexes after being severed from the Borg Collective
  if (bs.stBorgDeassimilated) {
    bonus += 0.8;
  }

  // Q Continuum blessing or curse
  if (bs.stQMark === 'blessed') bonus += 1.2;
  else if (bs.stQMark === 'cursed') bonus -= 1.2;

  // Dynamic Deck 11 Holodeck program tactical combat modifier
  if (t.location === 'forest') {
    const progId = (state?.biomeSystemState?.stHolodeckProgramId ??
      bs.stHolodeckProgramId) as HolodeckProgramId | undefined;
    if (progId && HOLODECK_PROGRAM_BY_ID[progId]) {
      bonus += HOLODECK_PROGRAM_BY_ID[progId].combatBonus(t);
    }
  }

  return bonus;
}

/**
 * Pairwise PvP matchup modifier for Star Trek (Cloaking Device vs Tricorder, Vulcan weapon mastery).
 */
export function getStarTrekMatchupBonus(
  attacker: TributeState,
  defender: TributeState
): number {
  let bonus = 0;
  const attBs = attacker.biomeState;
  const defBs = defender.biomeState;

  const attCloaked = Boolean(attBs?.stCloakingDevice && (attBs.stCloakCharges ?? 0) > 0);
  const defCloaked = Boolean(defBs?.stCloakingDevice && (defBs.stCloakCharges ?? 0) > 0);
  const attTricorder = Boolean(attBs?.stHasTricorder);
  const defTricorder = Boolean(defBs?.stHasTricorder);

  // Cloaked attacker gains a sharp ambush edge (partially mitigated—not erased—by a Tricorder)
  if (attCloaked) {
    bonus += defTricorder ? 0.8 : 2.2;
  }
  // Tricorder holder gains a tactical counter-scan bonus against a cloaked opponent
  if (attTricorder && defCloaked) {
    bonus += 1.0;
  }

  // Vulcan discipline bonus with Lirpa / Ahn-woon
  if (STAR_TREK_VULCAN_WEAPON_IDS.has(attacker.weaponId) && attacker.int >= 3) {
    bonus += 0.6;
  }

  return bonus;
}

/**
 * Persuasion / alliance CHA bonus for Command (Gold) division and active Vulcan Mind Melds.
 */
export function getStarTrekPersuadeBonus(party: TributeState[]): number {
  let bonus = 0;
  if (party.some((t) => t.alive && t.biomeState?.stDivision === 'command')) {
    bonus += 1.0;
  }
  if (party.some((t) => t.alive && (t.biomeState?.stVulcanMindMeldBonusTurns ?? 0) > 0)) {
    bonus += 2.0;
  }
  return bonus;
}

/**
 * Pre-PvP opener: Cloaking Device ambush (countered by Tricorder!) and Vulcan Nerve Pinch knockout.
 */
export function runStarTrekPrePvpExchange(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  applyWound: (victim: TributeState, causeDesc: string) => void,
  onNonLethalStun?: (winner: TributeState, loser: TributeState) => void
): void {
  const tryOpener = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveAtk = attackers.filter((t) => t.alive);
    const aliveDef = defenders.filter((t) => t.alive);
    if (aliveAtk.length === 0 || aliveDef.length === 0) return;

    // 1. Personal Cloaking Device opener
    const cloaker = aliveAtk.find(
      (t) => t.biomeState?.stCloakingDevice && (t.biomeState.stCloakCharges ?? 0) > 0
    );
    if (cloaker && rng() < 0.65) {
      const target = pick(aliveDef, rng);
      const tricorderSpotter = aliveDef.find((d) => d.biomeState?.stHasTricorder);
      const bs = ensureStarTrekTribute(cloaker);
      bs.stCloakCharges = Math.max(0, (bs.stCloakCharges ?? 1) - 1);
      if (bs.stCloakCharges === 0) {
        bs.stCloakingDevice = false;
      }

      const detectChance = tricorderSpotter
        ? Math.min(0.86, Math.max(0.36, 0.42 + tricorderSpotter.int * 0.06))
        : 0;
      if (tricorderSpotter && rng() < detectChance) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `TRICORDER LOCK! ${cloaker.name} engages a Personal Cloaking Device for a silent ambush, but ${tricorderSpotter.name}’s Tricorder chirps a tachyon warning—exposing ${cloaker.name} before the strike lands!`,
          involvedIds: Array.from(new Set([cloaker.id, tricorderSpotter.id, target.id])),
        });
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: tricorderSpotter
            ? `CLOAKED AMBUSH! ${tricorderSpotter.name}’s Tricorder flickers a faint tachyon spike a split second too late—${cloaker.name} decloaks behind ${target.name} and lands a vicious opening strike!`
            : `CLOAKED AMBUSH! Air shimmers behind ${target.name} as ${cloaker.name} decloaks at point-blank range and lands a vicious opening strike!`,
          involvedIds: [cloaker.id, target.id],
        });
        applyWound(target, `cloaked ambush by ${cloaker.name}`);
      }
      return;
    }

    // 2. Vulcan Nerve Pinch non-lethal opening takedown (outside Final Two deathmatch)
    if (onNonLethalStun && getLiving(state).length > 2) {
      const pincher = aliveAtk.find(
        (t) =>
          t.morality !== 'evil' &&
          (t.dex + t.int >= 7 || STAR_TREK_VULCAN_WEAPON_IDS.has(t.weaponId))
      );
      if (pincher && rng() < 0.14) {
        const target = pick(aliveDef, rng);
        if (target.alive && !isCriticallyIncapacitated(state, target)) {
          logs.push({
            id: makeLogId(),
            category: 'combat',
            text: `VULCAN NERVE PINCH! Moving with surgical precision, ${pincher.name} clamps fingers onto ${target.name}’s trapezius nerve cluster—dropping ${target.name} cleanly unconscious without shedding blood!`,
            involvedIds: [pincher.id, target.id],
          });
          onNonLethalStun(pincher, target);
        }
      }
    }
  };

  tryOpener(sideA, sideB);
  tryOpener(sideB, sideA);
}

/**
 * Phaser Stun vs. Kill option: Good and neutral Starfleet phaser users can down foes non-lethally
 * (routed into pendingSpares so they can spare, recruit, or disarm them).
 */
export function tryStarTrekPhaserStun(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  winnerWeaponId: string,
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string
): boolean {
  if (state.config.arenaThemeId !== 'star_trek_enterprise') return false;
  if (!isStarTrekPhaserWeapon(winnerWeaponId)) return false;
  if (!winner.alive || !loser.alive) return false;
  if (state.inFinalePhase || getLiving(state).length <= 2) return false;
  if (winner.morality === 'evil') return false;

  const stunChance = winner.morality === 'good' ? 0.62 : 0.32;
  if (rng() >= stunChance) return false;

  const wepName = WEAPONS[winnerWeaponId]?.name ?? 'phaser';
  const lp = getPronouns(loser);
  logs.push({
    id: makeLogId(),
    category: 'combat',
    text: `PHASERS ON STUN! ${winner.name} dials ${getPronouns(winner).poss} ${wepName} down to Heavy Stun and tags ${loser.name} square in the chest—${loser.name} collapses unconscious to the deck plates, unharmed and at ${winner.name}’s mercy!`,
    involvedIds: [winner.id, loser.id],
  });
  // Slight non-lethal daze doesn't wound, just drops them into pendingSpares
  void lp;
  return true;
}

function consumeStarTrekForcefieldCharge(bs: BiomeTributeState): boolean {
  bs.stForcefieldUp = false;
  const remaining = Math.max(0, (bs.stForcefieldCharges ?? 2) - 1);
  bs.stForcefieldCharges = remaining;
  if (remaining <= 0) {
    bs.stHasForcefield = false;
    return true; // burned out permanently
  }
  return false;
}

/**
 * Personal Forcefield Emitter combat shield check (prevents wounding AND lethal blows, mirroring Halo).
 */
export function tryStarTrekForcefieldCombatSave(
  winner: TributeState,
  loser: TributeState,
  winnerWeaponName: string,
  logs: LogEntry[],
  makeLogId: () => string,
  isInjuryPrevent: boolean
): boolean {
  const bs = loser.biomeState;
  if (!bs?.stHasForcefield || !bs.stForcefieldUp) return false;
  const burnedOut = consumeStarTrekForcefieldCharge(bs);
  const burnoutTail = burnedOut ? '—burning out its power cell permanently' : '—the duel continues';
  logs.push({
    id: makeLogId(),
    category: 'combat',
    text: isInjuryPrevent
      ? `FORCEFIELD FLARE! ${winner.name} strikes with ${winnerWeaponName}, but ${loser.name}’s Personal Forcefield Emitter snaps up a translucent cyan barrier and shatters to prevent any injury${burnoutTail}!`
      : `FORCEFIELD FLARE! ${winner.name} delivers a lethal blow with ${winnerWeaponName}, but ${loser.name}’s Personal Forcefield Emitter absorbs the discharge and overloads—saving ${loser.name}${burnedOut ? ' before the emitter burns out permanently' : ' as combat rages on'}!`,
    involvedIds: [winner.id, loser.id],
  });
  return true;
}

/**
 * Personal Forcefield Emitter pre-injury check (called in applyCriticalInjury).
 */
export function tryStarTrekForcefieldInjuryPrevent(
  victim: TributeState,
  injuryKind: string,
  woundType: string | undefined,
  logs: LogEntry[],
  makeLogId: () => string
): boolean {
  if (injuryKind !== 'wound') return false;
  const bs = victim.biomeState;
  if (!bs?.stHasForcefield || !bs.stForcefieldUp) return false;
  const burnedOut = consumeStarTrekForcefieldCharge(bs);
  logs.push({
    id: makeLogId(),
    category: 'combat',
    text: `FORCEFIELD FLARE! ${victim.name}’s Personal Forcefield Emitter flashes bright cyan and ${burnedOut ? 'burns out its last cell' : 'collapses into recharge'}, preventing ${woundType ? `a ${woundType}` : 'an injury'}!`,
    involvedIds: [victim.id],
  });
  return true;
}

/**
 * Star Trek death-prevention hook (Personal Forcefield Emitter + Emergency Site-to-Site Transporter Beam-Out).
 * Never blocks executions of already-downed tributes!
 */
export function tryStarTrekPreventDeath(
  victim: TributeState,
  cause: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!victim.alive) return false;
  const lowerCause = cause.toLowerCase();
  if (/execut|finish|no mercy|downed|starv|dehydr|poison|infect|illness|insan/i.test(lowerCause)) {
    return false;
  }

  const formatStarTrekThreatPhrase = (rawCause: string): string => {
    const c = rawCause.trim().replace(/[.!?]+$/, '');
    if (!c) return 'a lethal blow';
    const stripped = c
      .replace(
        /^(?:killed|slain|murdered|executed|felled|cut down|gunned down|shot dead|shot|stabbed to death|stabbed|slashed to death|slashed|hacked to death|hacked|beaten to death|beaten|bludgeoned to death|bludgeoned|strangled to death|strangled|choked to death|choked|crushed to death|crushed|impaled|skewered|decapitated|mauled|torn apart|torn to pieces|blown apart|vaporized|disintegrated|burned alive|burned|incinerated|electrocuted|struck down|thrown [^.]+?|slammed [^.]+?|smashed [^.]+?)\s+(?:by|with|from|in)\s+/i,
        ''
      )
      .trim();
    if (!stripped || stripped.toLowerCase() === c.toLowerCase()) {
      return /^(?:a|an|the)\s/i.test(c) ? c : `a lethal blow (${c})`;
    }
    if (/^(?:gunfire|blaster fire|phaser fire|plasma fire|shrapnel|flames|fire|lightning|acid|radiation)/i.test(stripped)) {
      return `lethal ${stripped}`;
    }
    if (/'s\s/i.test(stripped) || /’s\s/i.test(stripped)) {
      return `a lethal strike from ${stripped}`;
    }
    if (/^(?:a|an|the)\s/i.test(stripped)) {
      return `a lethal blow from ${stripped}`;
    }
    return `a lethal attack from ${stripped}`;
  };
  const threatPhrase = formatStarTrekThreatPhrase(cause);

  // 1. Personal Forcefield Emitter absorbs sudden lethal blow
  if (bs?.stHasForcefield && bs.stForcefieldUp) {
    const burnedOut = consumeStarTrekForcefieldCharge(bs);
    const forcedToBridge = Boolean(
      (state.finalEventOccurred || state.inFinalePhase) && victim.location !== 'cornucopia'
    );
    if (forcedToBridge) {
      victim.location = 'cornucopia';
      if (victim.teamId && state.teams[victim.teamId]) {
        state.teams[victim.teamId].location = 'cornucopia';
      }
    }
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: victim.location,
      text: `FORCEFIELD FLARE! ${victim.name}’s Personal Forcefield Emitter flashes across ${getPronouns(victim).obj} and deflects ${threatPhrase}, ${burnedOut ? 'burning out permanently' : 'overloading'} just in time to save ${victim.name}’s life${forcedToBridge ? `—allowing ${victim.name} to fight through into ${locLabel(state, 'cornucopia')}` : ''}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. Emergency Site-to-Site Transporter Beam-Out (beacon guaranteed; free Bridge/Engineering lock blocked by Borg jamming!)
  const sys = ensureStarTrekSys(state);
  const isFinalBattle = Boolean(state.inFinalePhase || state.finalEventOccurred);
  const isBorgThreat = /borg/i.test(lowerCause);
  const canBeamOut =
    getLiving(state).length > 2 &&
    (Boolean(bs?.stHasTransporterBeacon) ||
      (!isBorgThreat &&
        !isFinalBattle &&
        !sys.stRedAlertBlackout &&
        (victim.location === 'cornucopia' || victim.location === 'field') &&
        rng() < 0.08));

  if (canBeamOut) {
    const tbs = ensureStarTrekTribute(victim);
    const usedBeacon = Boolean(tbs.stHasTransporterBeacon);
    if (usedBeacon) tbs.stHasTransporterBeacon = false;

    const prevDeck = victim.location;
    if (isFinalBattle) {
      victim.location = 'cornucopia';
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `EMERGENCY MICRO-BEAM! ${victim.name} slaps ${usedBeacon ? `${getPronouns(victim).poss} Transporter Beacon` : 'an emergency commbadge lock'} a split second before ${threatPhrase} can land—dissolving in a shimmering blue column and rematerializing on the far side of ${locLabel(state, 'cornucopia')}!`,
        involvedIds: [victim.id],
      });
      return true;
    }

    const otherDecks = ALL_DECKS.filter((d) => d !== victim.location);
    const dest = pick(otherDecks, rng);
    victim.location = dest;
    victim.teleportedAwayThisAction = true;
    victim.stats.locationChanges++;

    // ~14% Transporter Buffer Glitch drama!
    if (rng() < 0.14) {
      const glitchRoll = rng();
      const otherLiving = getLiving(state).filter(
        (t) => t.id !== victim.id && t.location === dest
      );
      if (glitchRoll < 0.5 && otherLiving.length > 0) {
        const swapped = pick(otherLiving, rng);
        swapped.location = prevDeck;
        swapped.teleportedAwayThisAction = true;
        swapped.stats.locationChanges++;
        logs.push({
          id: makeLogId(),
          category: 'arena',
          locationId: prevDeck,
          text: `TRANSPORTER BUFFER GLITCH! ${victim.name} beams out of ${locLabel(state, prevDeck)} a split second before ${threatPhrase} can land—rematerializing safely in ${locLabel(state, dest)}, while the crossed pattern buffer accidentally pulls ${swapped.name} out of ${locLabel(state, dest)} and drops ${getPronouns(swapped).obj} into ${locLabel(state, prevDeck)} in ${victim.name}’s place!`,
          involvedIds: [victim.id, swapped.id],
        });
      } else {
        if (victim.treatedFood > 0) victim.treatedFood = Math.max(0, victim.treatedFood - 1);
        else if (victim.treatedWater > 0) victim.treatedWater = Math.max(0, victim.treatedWater - 1);
        logs.push({
          id: makeLogId(),
          category: 'arena',
          locationId: prevDeck,
          text: `TRANSPORTER BUFFER GLITCH! ${victim.name} beams out of ${locLabel(state, prevDeck)} in a frantic shimmer of blue particles just before ${threatPhrase} can land, rematerializing dizzy in ${locLabel(state, dest)} with part of ${getPronouns(victim).poss} pack lost in the pattern buffer!`,
          involvedIds: [victim.id],
        });
      }
    } else {
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: prevDeck,
        text: `EMERGENCY BEAM-OUT! ${victim.name} slaps ${usedBeacon ? `${getPronouns(victim).poss} Transporter Beacon` : 'an emergency commbadge lock'} a split second before ${threatPhrase} can land—dissolving out of ${locLabel(state, prevDeck)} in a shimmering blue column and rematerializing safely in ${locLabel(state, dest)}!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  return false;
}

/**
 * Loot Star Trek tactical gear (Cloaking Device, Tricorder, Hypospray, Forcefield, Remodulator, Transporter Beacon)
 * from fallen enemies or dead allies.
 */
export function lootStarTrekGearFromFallen(
  winners: TributeState[],
  losers: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const livingWinners = winners.filter((w) => w.alive && !w.teleportedAwayThisAction);
  if (livingWinners.length === 0 || losers.length === 0) return;

  const claims: string[] = [];
  const claimerIds = new Set<string>();

  for (const dead of losers) {
    const dbs = dead.biomeState;
    if (!dbs) continue;

    if (dbs.stCloakingDevice && (dbs.stCloakCharges ?? 0) > 0) {
      const target = livingWinners.find((w) => !w.biomeState?.stCloakingDevice) ?? livingWinners[0];
      const wbs = ensureStarTrekTribute(target);
      wbs.stCloakingDevice = true;
      wbs.stCloakCharges = Math.min(3, (wbs.stCloakCharges ?? 0) + (dbs.stCloakCharges ?? 1));
      dbs.stCloakingDevice = false;
      dbs.stCloakCharges = 0;
      claims.push(`${target.name} claims a Personal Cloaking Device`);
      claimerIds.add(target.id);
    }

    if (dbs.stHasForcefield && (dbs.stForcefieldCharges ?? 1) > 0) {
      const target = livingWinners.find((w) => !w.biomeState?.stHasForcefield);
      if (target) {
        const wbs = ensureStarTrekTribute(target);
        wbs.stHasForcefield = true;
        wbs.stForcefieldUp = true;
        wbs.stForcefieldCharges = Math.max(1, Math.min(3, dbs.stForcefieldCharges ?? 2));
        dbs.stHasForcefield = false;
        dbs.stForcefieldUp = false;
        dbs.stForcefieldCharges = 0;
        claims.push(`${target.name} claims a Personal Forcefield Emitter`);
        claimerIds.add(target.id);
      }
    }

    if (dbs.stHasTricorder) {
      const target = livingWinners.find((w) => !w.biomeState?.stHasTricorder);
      if (target) {
        ensureStarTrekTribute(target).stHasTricorder = true;
        dbs.stHasTricorder = false;
        claims.push(`${target.name} takes a Starfleet Tricorder`);
        claimerIds.add(target.id);
      }
    }

    if (dbs.stHasHypospray && (dbs.stHyposprayCharges ?? 0) > 0) {
      const target =
        livingWinners.find((w) => !w.biomeState?.stHasHypospray) ?? livingWinners[0];
      const wbs = ensureStarTrekTribute(target);
      wbs.stHasHypospray = true;
      wbs.stHyposprayCharges = Math.min(4, (wbs.stHyposprayCharges ?? 0) + (dbs.stHyposprayCharges ?? 1));
      dbs.stHasHypospray = false;
      dbs.stHyposprayCharges = 0;
      claims.push(`${target.name} recovers a Medical Hypospray`);
      claimerIds.add(target.id);
    }

    if (dbs.stHasRemodulator) {
      const target = livingWinners.find((w) => !hasStarTrekRemodulator(w));
      if (target) {
        ensureStarTrekTribute(target).stHasRemodulator = true;
        dbs.stHasRemodulator = false;
        claims.push(`${target.name} salvages a Frequency Remodulator`);
        claimerIds.add(target.id);
      }
    }

    if (dbs.stHasTransporterBeacon) {
      const target = livingWinners.find((w) => !w.biomeState?.stHasTransporterBeacon);
      if (target) {
        ensureStarTrekTribute(target).stHasTransporterBeacon = true;
        dbs.stHasTransporterBeacon = false;
        claims.push(`${target.name} pockets a Transporter Beacon`);
        claimerIds.add(target.id);
      }
    }
  }

  if (claims.length > 0) {
    logs.push({
      id: makeLogId(),
      category: 'supply',
      text: `STARFLEET SALVAGE: ${claims.join('; ')}.`,
      involvedIds: Array.from(claimerIds),
    });
  }
}

/**
 * Helper to pick a weighted victim for shipboard hazards / Borg incursions
 * (Redshirts have heightened weight to embody the classic Redshirt Curse!).
 */
function pickStarTrekHazardTarget(
  candidates: TributeState[],
  rng: () => number,
  redshirtMultiplier = 2.2,
  dayNumber = 1
): TributeState {
  const effectiveRedshirtMult = dayNumber <= 2 ? redshirtMultiplier : Math.min(1.2, redshirtMultiplier);
  const weights = candidates.map((t) => {
    if (t.biomeState?.isRedshirt) return effectiveRedshirtMult;
    if (t.biomeState?.stDivision === 'sciences') return 0.78;
    return 1.0;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

function recordBorgEngagementAndMaybeAdapt(
  sys: ArenaBiomeSystemState,
  target: TributeState,
  involvedIds: string[],
  logs: LogEntry[],
  makeLogId: () => string
): void {
  sys.stBorgEncountersCount = (sys.stBorgEncountersCount ?? 0) + 1;
  if (isStarTrekEnergyWeapon(target.weaponId)) {
    sys.stBorgPhaserHitsTaken = (sys.stBorgPhaserHitsTaken ?? 0) + 1;
  }
  if (
    !sys.stBorgAdaptedToPhasers &&
    ((sys.stBorgPhaserHitsTaken ?? 0) >= 1 || (sys.stBorgEncountersCount ?? 0) >= 2)
  ) {
    sys.stBorgAdaptedToPhasers = true;
    logs.push({
      id: makeLogId(),
      category: 'arena',
      text: `BORG SHIELD ADAPTATION! Green energy ripples across every Borg drone aboard the Enterprise—the Collective has adapted to standard phaser and disruptor harmonics! Only Frequency Remodulators or melee weapons (Bat'leth, Mek'leth, Lirpa) can reliably pierce their shields now!`,
      involvedIds,
    });
  }
}

/**
 * Compute tribute's effectiveness against a Borg drone (accounts for Borg Adaptive Shielding!).
 */
function computeAntiBorgScore(
  t: TributeState,
  borgAdapted: boolean
): { score: number; usedUnadaptedEnergy: boolean; usedMeleeBypass: boolean; usedRemodulator: boolean } {
  const wep = WEAPONS[t.weaponId] ?? WEAPONS.fists;
  const statVal =
    wep.statType === 'strength'
      ? t.str
      : wep.statType === 'dex'
      ? t.dex
      : Math.max(t.str, t.dex);
  const armorBonus = t.armorId ? (ARMORS[t.armorId]?.tier ?? 0) * 0.45 : 0;
  const sciencesAntiBorgBonus = t.biomeState?.stDivision === 'sciences' ? 0.95 : 0;
  let score =
    statVal +
    wep.tier * 1.32 +
    armorBonus +
    getStarTrekCombatBonus(t, null) +
    sciencesAntiBorgBonus;

  const isEnergy = isStarTrekEnergyWeapon(t.weaponId);
  const isMelee = isStarTrekMeleeWeapon(t.weaponId);
  const hasRemod = hasStarTrekRemodulator(t);

  let usedUnadaptedEnergy = false;
  let usedMeleeBypass = false;
  let usedRemodulator = false;

  if (isEnergy) {
    if (borgAdapted) {
      if (hasRemod) {
        score += 1.8;
        usedRemodulator = true;
      } else {
        score -= 4.4;
        usedUnadaptedEnergy = true;
      }
    } else {
      score += 0.4;
    }
  } else if (isMelee) {
    // Physical blades & kinetic melee bypass Borg energy adaptation!
    score += borgAdapted ? 1.6 : 0.65;
    usedMeleeBypass = borgAdapted;
  }

  return { score, usedUnadaptedEnergy, usedMeleeBypass, usedRemodulator };
}

/**
 * Main per-phase processor for Star Trek: U.S.S. Enterprise.
 */
export function processStarTrekPhase(
  state: EngineState,
  pageKind: PageKind,
  dayNumber: number,
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId: string | null,
    logs: LogEntry[]
  ) => void,
  applyWoundCb: (victim: TributeState, desc: string) => void
): void {
  const sys = ensureStarTrekSys(state);
  const living = getLiving(state);
  const borgEnabled = state.config.starTrekBorgEnabled !== false;
  if (living.length === 0) return;
  if (living.length === 1 && !hasActiveStarTrekBorgDrones(state)) return;

  const isBloodbath = pageKind === 'bloodbath';
  const totalStart = state.tributeOrder.length;
  const scaleFactor = Math.min(2.2, Math.max(1, totalStart / 24));

  // --- Dynamic Deck 11 Holodeck Projection Rotation (Daily ~58% chance to shift to a new TOS/TNG/DS9/VOY world!) ---
  if (!sys.stHolodeckProgramId) {
    setHolodeckProgramOnState(state, pickNextHolodeckProgram(state, rng, false), false);
  }
  if (pageKind === 'day') {
    if (dayNumber === 1) {
      const opening = getActiveHolodeckProgram(state);
      sys.stHolodeckProgramChangedToday = false;
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: 'forest',
        text: `DECK 11 HOLODECK ACTIVE (${opening.series}): The emitter grid stabilizes into ${opening.name} — ${opening.subtitle}. (${opening.mechanicSummary})`,
      });
    } else if (rng() < 0.58) {
      const nextProg = pickNextHolodeckProgram(state, rng, true);
      setHolodeckProgramOnState(state, nextProg, true);
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: 'forest',
        text: `${nextProg.transitionLog} (${nextProg.mechanicSummary})`,
      });
    } else {
      sys.stHolodeckProgramChangedToday = false;
    }
  }

  // --- 0. Tick temporary buffs, recharge forcefields, Sciences healing & Hypospray triage ---
  for (const t of living) {
    const bs = ensureStarTrekTribute(t);
    if ((bs.stRomulanAleTurns ?? 0) > 0) {
      bs.stRomulanAleTurns = Math.max(0, (bs.stRomulanAleTurns ?? 0) - 1);
    }
    if ((bs.stVulcanMindMeldBonusTurns ?? 0) > 0) {
      bs.stVulcanMindMeldBonusTurns = Math.max(0, (bs.stVulcanMindMeldBonusTurns ?? 0) - 1);
    }
    // Recharge Personal Forcefield Emitter when ship power is stable (if charges remain)
    if (
      bs.stHasForcefield &&
      !bs.stForcefieldUp &&
      (bs.stForcefieldCharges ?? 0) > 0 &&
      !sys.stRedAlertBlackout &&
      rng() < 0.25
    ) {
      bs.stForcefieldUp = true;
    }

    // Medical Hypospray instant triage (self or wounded same-location teammate)
    if (bs.stHasHypospray && (bs.stHyposprayCharges ?? 0) > 0) {
      const treatable = (cand: TributeState) =>
        cand.criticalInjuries.find(
          (inj) =>
            inj.kind === 'wound' ||
            inj.kind === 'poison' ||
            inj.kind === 'infection' ||
            inj.kind === 'illness'
        );
      let patient: TributeState | null = treatable(t) ? t : null;
      if (!patient && t.teamId && state.teams[t.teamId]) {
        patient =
          state.teams[t.teamId].memberIds
            .map((id) => state.tributes[id])
            .find(
              (m) => m && m.alive && m.id !== t.id && m.location === t.location && Boolean(treatable(m))
            ) ?? null;
      }
      if (patient) {
        const inj = treatable(patient)!;
        patient.criticalInjuries = patient.criticalInjuries.filter((i) => i.id !== inj.id);
        bs.stHyposprayCharges = Math.max(0, (bs.stHyposprayCharges ?? 1) - 1);
        if (bs.stHyposprayCharges === 0) bs.stHasHypospray = false;
        const injLabel = inj.woundType ?? inj.illnessSubtype ?? inj.kind;
        logs.push({
          id: makeLogId(),
          category: 'medical',
          text:
            patient.id === t.id
              ? `MEDICAL HYPOSPRAY: ${t.name} presses a Starfleet Hypospray to ${getPronouns(t).poss} neck with a sharp hiss—instantly sealing and curing ${getPronouns(t).poss} ${injLabel}!`
              : `MEDICAL HYPOSPRAY: ${t.name} administers a Starfleet Hypospray to teammate ${patient.name}—rapidly stabilizing and curing ${patient.name}’s ${injLabel}!`,
          involvedIds: patient.id === t.id ? [t.id] : [t.id, patient.id],
        });
      }
    }

    // Sciences/Medical (Blue) passive accelerated wound/infection treatment
    if (bs.stDivision === 'sciences' && !isBloodbath) {
      const sciPatient =
        t.criticalInjuries.some((i) => i.kind === 'wound' || i.kind === 'infection')
          ? t
          : t.teamId && state.teams[t.teamId]
          ? state.teams[t.teamId].memberIds
              .map((id) => state.tributes[id])
              .find(
                (m) =>
                  m &&
                  m.alive &&
                  m.location === t.location &&
                  m.criticalInjuries.some((i) => i.kind === 'wound' || i.kind === 'infection')
              ) ?? null
          : null;
      if (sciPatient && rng() < 0.45) {
        const inj = sciPatient.criticalInjuries.find(
          (i) => i.kind === 'wound' || i.kind === 'infection'
        );
        if (inj) {
          inj.daysRemaining = Math.max(0, (inj.daysRemaining ?? 1) - 1);
          if (inj.daysRemaining <= 0) {
            sciPatient.criticalInjuries = sciPatient.criticalInjuries.filter((i) => i.id !== inj.id);
            logs.push({
              id: makeLogId(),
              category: 'medical',
              text: `SCIENCES MEDICAL CARE: Using Starfleet field triage, ${t.name} (${getStarTrekDivisionLabel('sciences')}) finishes healing ${sciPatient.id === t.id ? `${getPronouns(t).poss} own` : `${sciPatient.name}’s`} ${inj.woundType ?? inj.kind}!`,
              involvedIds: sciPatient.id === t.id ? [t.id] : [t.id, sciPatient.id],
            });
          }
        }
      }
    }
  }

  if (isBloodbath) return;

  // --- 1. Red Alert / Warp Core Power Drain (toggles Sickbay EMH & Replicators) ---
  if (!sys.stRedAlertBlackout && rng() < 0.12) {
    sys.stRedAlertBlackout = true;
    logs.push({
      id: makeLogId(),
      category: 'arena',
      text: `RED ALERT — WARP CORE POWER DRAIN! Auxiliary conduits blow across the Enterprise, plunging decks into crimson emergency lighting and knocking Sickbay EMH and Food Replicators offline!`,
      involvedIds: [],
    });
  } else if (sys.stRedAlertBlackout && rng() < 0.35) {
    const opsEngineer = living.find((t) => t.biomeState?.stDivision === 'operations');
    sys.stRedAlertBlackout = false;
    logs.push({
      id: makeLogId(),
      category: 'arena',
      text: opsEngineer
        ? `POWER RESTORED: ${opsEngineer.name} (Operations) reroutes auxiliary EPS relays in ${locLabel(state, opsEngineer.location)}—bringing Sickbay EMH and Food Replicators back online!`
        : `POWER RESTORED: Backup fusion reactors stabilize aboard the Enterprise, restoring Sickbay EMH and Food Replicators across all decks!`,
      involvedIds: opsEngineer ? [opsEngineer.id] : [],
    });
  }

  // --- 2. Sickbay EMH & Food Replicators (only when ship power is online!) ---
  if (!sys.stRedAlertBlackout) {
    const emhCandidates = living.filter((t) =>
      t.criticalInjuries.some(
        (i) => i.kind === 'wound' || i.kind === 'illness' || i.kind === 'poison' || i.kind === 'infection'
      )
    );
    if (emhCandidates.length > 0 && rng() < 0.42) {
      const patient = pick(emhCandidates, rng);
      const inj = patient.criticalInjuries.find(
        (i) => i.kind === 'wound' || i.kind === 'illness' || i.kind === 'poison' || i.kind === 'infection'
      );
      if (inj) {
        patient.criticalInjuries = patient.criticalInjuries.filter((i) => i.id !== inj.id);
        logs.push({
          id: makeLogId(),
          category: 'medical',
          text: `SICKBAY EMH: "Please state the nature of the medical emergency." The Emergency Medical Hologram activates as ${patient.name} stumbles into Sickbay, scanning and fully curing ${patient.name}’s ${inj.woundType ?? inj.illnessSubtype ?? inj.kind}!`,
          involvedIds: [patient.id],
        });
      }
    }

    const hungryOrThirsty = living.filter(
      (t) => t.treatedFood <= 1 || t.treatedWater <= 1 || t.hunger >= 2 || t.thirst >= 2
    );
    if (hungryOrThirsty.length > 0 && rng() < 0.36) {
      const user = pick(hungryOrThirsty, rng);
      user.treatedFood += 2;
      user.treatedWater += 2;
      user.hunger = Math.max(0, user.hunger - 1);
      user.thirst = Math.max(0, user.thirst - 1);
      logs.push({
        id: makeLogId(),
        category: 'supply',
        text: `FOOD REPLICATOR: ${user.name} finds an active replicator panel in ${locLabel(state, user.location)}—materializing steaming replicated rations and purified water ("Tea, Earl Grey, hot").`,
        involvedIds: [user.id],
      });
    }
  }

  // --- 3. Turbolift Lockout & Jefferies Tubes ---
  if (!state.finalEventOccurred && !state.inFinalePhase && rng() < 0.3) {
    const lockedDeck = pick(ALL_DECKS, rng);
    sys.stTurboliftLockoutLoc = lockedDeck;
    const stuck = living.filter((t) => t.location === lockedDeck);
    if (stuck.length > 0) {
      const crawler = pick(stuck, rng);
      const destDeck = pick(ALL_DECKS.filter((d) => d !== lockedDeck), rng);
      if (
        crawler.dex >= 3 ||
        crawler.biomeState?.stDivision === 'operations' ||
        crawler.biomeState?.stDivision === 'sciences' ||
        rng() < 0.55
      ) {
        crawler.location = destDeck;
        crawler.stats.locationChanges++;
        logs.push({
          id: makeLogId(),
          category: 'arena',
          text: `TURBOLIFT LOCKOUT — JEFFERIES TUBES: Bulkheads seal turbolifts in ${locLabel(state, lockedDeck)}! ${crawler.name} pries open a maintenance hatch and crawls stealthily through the Jefferies Tubes to emerge unseen in ${locLabel(state, destDeck)}.`,
          involvedIds: [crawler.id],
        });
      } else {
        applyWoundCb(crawler, 'a Jefferies Tube plasma-relay ambush');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          text: `TURBOLIFT LOCKOUT — JEFFERIES TUBES: With turbolifts frozen in ${locLabel(state, lockedDeck)}, ${crawler.name} squeezes into a cramped Jefferies Tube—only to get seared by a sparking EPS relay choke-point!`,
          involvedIds: [crawler.id],
        });
      }
    }
  } else {
    sys.stTurboliftLockoutLoc = null;
  }

  // --- 4. Starfleet Tactical Gear Scavenging & Frequency Remodulator Engineering ---
  const scavengeRolls = Math.min(4, Math.max(1, Math.ceil(living.length / 26)));
  for (let s = 0; s < scavengeRolls; s++) {
    if (rng() > 0.42) continue;
    const finder = pick(living, rng);
    const fbs = ensureStarTrekTribute(finder);

    // Prioritize crafting/finding Frequency Remodulator if Borg adapted!
    if (
      sys.stBorgAdaptedToPhasers &&
      !hasStarTrekRemodulator(finder) &&
      (fbs.stDivision === 'operations' || finder.int >= 3 || rng() < 0.45)
    ) {
      fbs.stHasRemodulator = true;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        text: `FREQUENCY REMODULATOR: ${finder.name} rigs a rotating-harmonic Frequency Remodulator from Engineering spare parts—allowing phasers and disruptors to pierce adapted Borg shields!`,
        involvedIds: [finder.id],
      });
      continue;
    }

    const gearRoll = rng();
    if (gearRoll < 0.24 && !fbs.stHasForcefield) {
      fbs.stHasForcefield = true;
      fbs.stForcefieldUp = true;
      fbs.stForcefieldCharges = 3;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        text: `STARFLEET GEAR: Searching an armory locker in ${locLabel(state, finder.location)}, ${finder.name} straps on a Personal Forcefield Emitter (3 charges) capable of absorbing incoming wounds or lethal strikes!`,
        involvedIds: [finder.id],
      });
    } else if (gearRoll < 0.38 && !fbs.stHasTricorder) {
      fbs.stHasTricorder = true;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        text: `STARFLEET GEAR: ${finder.name} salvages an active Mark-IX Starfleet Tricorder in ${locLabel(state, finder.location)}—capable of scanning for cloaked saboteurs and Borg nanoprobes.`,
        involvedIds: [finder.id],
      });
    } else if (gearRoll < 0.64 && !fbs.stHasHypospray) {
      fbs.stHasHypospray = true;
      fbs.stHyposprayCharges = 2;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        text: `STARFLEET GEAR: ${finder.name} recovers a charged Medical Hypospray (2 doses) from an emergency med-bay kit in ${locLabel(state, finder.location)}.`,
        involvedIds: [finder.id],
      });
    } else if (gearRoll < 0.84 && !fbs.stHasTransporterBeacon) {
      fbs.stHasTransporterBeacon = true;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        text: `STARFLEET GEAR: ${finder.name} clips an emergency Site-to-Site Transporter Beacon to ${getPronouns(finder).poss} belt in ${locLabel(state, finder.location)}.`,
        involvedIds: [finder.id],
      });
    } else if (!fbs.stCloakingDevice && rng() < 0.62) {
      fbs.stCloakingDevice = true;
      fbs.stCloakCharges = 2;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        text: `CONTRABAND TECH: Hidden inside a smuggling bulkhead in ${locLabel(state, finder.location)}, ${finder.name} uncovers a salvaged Romulan Personal Cloaking Device (2 charges)!`,
        involvedIds: [finder.id],
      });
    }
  }

  // --- 5. Ten Forward (Synthale & Contraband Romulan Ale) ---
  const tenForwardCrew = living.filter(
    (t) => t.location === 'cornucopia' || t.location === 'lake'
  );
  if (tenForwardCrew.length > 0 && rng() < 0.26) {
    const drinker = pick(tenForwardCrew, rng);
    const dbs = ensureStarTrekTribute(drinker);
    if (rng() < 0.55) {
      // Contraband Romulan Ale!
      const brawlPartner = tenForwardCrew.find(
        (o) => o.id !== drinker.id && (!drinker.teamId || o.teamId !== drinker.teamId)
      );
      if (brawlPartner && rng() < 0.35) {
        applyWoundCb(brawlPartner, `a chaotic Romulan Ale brawl with ${drinker.name} in Ten Forward`);
        dbs.stRomulanAleTurns = 2;
        logs.push({
          id: makeLogId(),
          category: 'social',
          text: `TEN FORWARD — ROMULAN ALE BRAWL! ${drinker.name} uncorks a contraband bottle of electric-blue Romulan Ale behind the Ten Forward bar and picks a wild tavern brawl with ${brawlPartner.name}, shattering tables and leaving ${brawlPartner.name} bruised while ${drinker.name} rides a fearless bravado surge!`,
          involvedIds: [drinker.id, brawlPartner.id],
        });
      } else {
        dbs.stRomulanAleTurns = 2;
        drinker.criticalInjuries = drinker.criticalInjuries.filter((i) => i.kind !== 'insanity');
        logs.push({
          id: makeLogId(),
          category: 'social',
          text: `TEN FORWARD — CONTRABAND ROMULAN ALE: ${drinker.name} discovers Guinan’s hidden stash of cobalt-blue Romulan Ale—one fiery glass steadies ${getPronouns(drinker).poss} nerves and fuels reckless combat bravado (+1.6 combat for 2 phases)!`,
          involvedIds: [drinker.id],
        });
      }
    } else {
      // Synthale morale boost
      drinker.criticalInjuries = drinker.criticalInjuries.filter((i) => i.kind !== 'insanity');
      drinker.thirst = Math.max(0, drinker.thirst - 1);
      const ally = tenForwardCrew.find(
        (o) => o.id !== drinker.id && drinker.teamId && o.teamId === drinker.teamId
      );
      if (ally) {
        ally.criticalInjuries = ally.criticalInjuries.filter((i) => i.kind !== 'insanity');
        logs.push({
          id: makeLogId(),
          category: 'social',
          text: `TEN FORWARD: Beneath the panoramic viewport of drifting stars, ${drinker.name} and ${ally.name} share glasses of Synthale—rebuilding morale and steadying their minds before returning to the decks.`,
          involvedIds: [drinker.id, ally.id],
        });
      } else {
        logs.push({
          id: makeLogId(),
          category: 'social',
          text: `TEN FORWARD: ${drinker.name} pours a quiet glass of Synthale beneath the starlight viewport, calming ${getPronouns(drinker).poss} nerves and regaining focus.`,
          involvedIds: [drinker.id],
        });
      }
    }
  }

  // --- 6. Dynamic Holodeck Program Encounters & Hazards (Deck 11 — 'forest') ---
  const holodeckSafety = state.config.starTrekHolodeckSafety ?? 'glitching';
  const holodeckWoundHandler = (victim: TributeState, desc: string) => {
    if (holodeckSafety === 'on') {
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: 'forest',
        text: `HOLODECK SAFETIES ENGAGED: Deck 11's safety protocols shimmer emerald around ${victim.name}, dissipating ${desc} harmlessly before it can break skin!`,
        involvedIds: [victim.id],
      });
      return;
    }
    if (holodeckSafety === 'off' && getLiving(state).length > 2 && rng() < 0.34) {
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: 'forest',
        text: `HOLODECK SAFETIES OFFLINE — FATAL PROJECTION! With Deck 11 safeties completely disabled, ${desc} strikes with full lethal force, killing ${victim.name} on the holographic floor!`,
        involvedIds: [victim.id],
        diedIds: [victim.id],
      });
      killTributeCb(victim, `slain by ${desc} (Holodeck safeties offline)`, null, logs);
      return;
    }
    applyWoundCb(victim, desc);
  };
  const holodeckTributes = living.filter((t) => t.location === 'forest');
  const holodeckTriggerOdds = holodeckSafety === 'off' ? 0.68 : 0.52;
  if (holodeckTributes.length > 0 && rng() < holodeckTriggerOdds) {
    const player = pickStarTrekHazardTarget(holodeckTributes, rng, 1.8, dayNumber);
    runActiveHolodeckProgramEncounter(
      state,
      player,
      rng,
      makeLogId,
      holodeckWoundHandler,
      maybeEquipBetterStarTrekWeapon,
      logs
    );
    // If multiple tributes are exploring Deck 11, allow a second distinct tribute to experience the active Holodeck projection too!
    const otherHolodeck = holodeckTributes.filter((t) => t.alive && t.id !== player.id);
    if (otherHolodeck.length > 0 && rng() < (holodeckSafety === 'off' ? 0.52 : 0.36)) {
      const second = pick(otherHolodeck, rng);
      runActiveHolodeckProgramEncounter(
        state,
        second,
        rng,
        makeLogId,
        holodeckWoundHandler,
        maybeEquipBetterStarTrekWeapon,
        logs
      );
    }
  }

  // --- 7. Tribble Infestation ---
  for (const t of living) {
    const tbs = ensureStarTrekTribute(t);
    if ((tbs.stTribbleCount ?? 0) > 0) {
      if (hasKlingonGear(t)) {
        tbs.stTribbleCount = 0;
        logs.push({
          id: makeLogId(),
          category: 'social',
          text: `TRIBBLE PURGE! Carrying Klingon war-gear, ${t.name} hears the infuriating purr of multiplying Tribbles and ruthlessly blasts the furry pests out of ${getPronouns(t).poss} pack!`,
          involvedIds: [t.id],
        });
      } else if (rng() < 0.42) {
        tbs.stTribbleCount = 0;
        logs.push({
          id: makeLogId(),
          category: 'supply',
          text: `${t.name} finally seals every multiplying Tribble inside a cargo locker before they can strip ${getPronouns(t).poss} pack bare.`,
          involvedIds: [t.id],
        });
      } else {
        tbs.stTribbleCount = Math.min(64, (tbs.stTribbleCount ?? 1) * 2);
        const eaten = Math.min(t.treatedFood + t.untreatedFood, tbs.stTribbleCount >= 8 ? 2 : 1);
        if (eaten > 0) {
          if (t.treatedFood >= eaten) t.treatedFood -= eaten;
          else {
            const rem = eaten - t.treatedFood;
            t.treatedFood = 0;
            t.untreatedFood = Math.max(0, t.untreatedFood - rem);
          }
          logs.push({
            id: makeLogId(),
            category: 'hazard',
            text: `TRIBBLE INFESTATION! The Tribbles in ${t.name}’s pack multiply to ${tbs.stTribbleCount}, devouring ${eaten} food ${eaten === 1 ? 'ration' : 'rations'} while cooing blissfully!`,
            involvedIds: [t.id],
          });
        }
      }
    }
  }
  if (rng() < 0.14) {
    const clean = living.filter((t) => !(t.biomeState?.stTribbleCount ?? 0) && !hasKlingonGear(t));
    if (clean.length > 0) {
      const host = pick(clean, rng);
      ensureStarTrekTribute(host).stTribbleCount = 2;
      logs.push({
        id: makeLogId(),
        category: 'hazard',
        text: `THE TROUBLE WITH TRIBBLES: A soft, purring furball tumbles out of an overhead grain vent into ${host.name}’s pack in ${locLabel(state, host.location)}—by the next corridor, there are already two of them!`,
        involvedIds: [host.id],
      });
    }
  }

  // --- 8. Vulcan Mind Meld (social bonding / mental clarity / grudge exposure — ALLIES ONLY) ---
  if (rng() < 0.2) {
    const isAllyPair = (a: TributeState, b: TributeState): boolean =>
      Boolean(
        (a.teamId && a.teamId === b.teamId) ||
          a.loverId === b.id ||
          a.loverIds?.includes(b.id)
      );
    const melders = living.filter(
      (t) =>
        (t.int >= 3 || t.biomeState?.stDivision === 'sciences' || STAR_TREK_VULCAN_WEAPON_IDS.has(t.weaponId)) &&
        t.morality !== 'evil' &&
        living.some((o) => o.id !== t.id && o.location === t.location && isAllyPair(t, o))
    );
    if (melders.length > 0) {
      const melder = pick(melders, rng);
      const alliedPartners = living.filter(
        (o) => o.id !== melder.id && o.location === melder.location && isAllyPair(melder, o)
      );
      const partner = alliedPartners.length > 0 ? pick(alliedPartners, rng) : null;
      if (partner) {
        ensureStarTrekTribute(melder).stVulcanMindMeldBonusTurns = 2;
        ensureStarTrekTribute(partner).stVulcanMindMeldBonusTurns = 2;
        partner.criticalInjuries = partner.criticalInjuries.filter((i) => i.kind !== 'insanity');
        const hasGrudge = (partner.hatedTributes?.length ?? 0) > 0;
        logs.push({
          id: makeLogId(),
          category: 'social',
          locationId: melder.location,
          text: hasGrudge
            ? `VULCAN MIND MELD: "My mind to your mind..." ${melder.name} links thoughts with ${getPronouns(melder).poss} ally ${partner.name} in ${locLabel(state, melder.location)}—calming ${partner.name}’s fears while uncovering hidden grudges and cementing deep mutual trust!`
            : `VULCAN MIND MELD: "My mind to your mind..." ${melder.name} shares a brief Mind Meld with ${getPronouns(melder).poss} ally ${partner.name} in ${locLabel(state, melder.location)}, clearing panic and sharpening their diplomatic resonance!`,
          involvedIds: [melder.id, partner.id],
        });
      }
    }
  }

  // --- 9. BORG COLLECTIVE: Outbreak, Coordinated Hunting Units, Adaptive Shielding, Cube/Locutus & Assimilation ---
  const borgSpeed = state.config.starTrekBorgSpeed ?? 'standard';
  const borgAutoWin = state.config.starTrekBorgAutoWinEnabled !== false;
  const phaseTag = `${pageKind === 'night' ? 'Night' : 'Day'} ${Math.max(1, dayNumber)}`;
  const borgMaxGroupSize = getBorgMaxHuntingGroupSize(totalStart);
  const borgStartReady =
    borgSpeed === 'rapid' ? dayNumber >= 1 : borgSpeed === 'slow' ? dayNumber >= 3 : dayNumber >= 2;
  const borgStartOdds = borgSpeed === 'rapid' ? 0.96 : borgSpeed === 'slow' ? 0.55 : 0.90;
  if (borgEnabled && borgStartReady && !sys.borgOutbreakActive && rng() < borgStartOdds) {
    sys.borgOutbreakActive = true;
    const baseInitialWave = totalStart >= 72 ? 5 : totalStart >= 20 ? 3 : 2;
    const initialWaveCount =
      borgSpeed === 'rapid'
        ? baseInitialWave + 2
        : borgSpeed === 'slow'
        ? Math.max(1, baseInitialWave - 1)
        : baseInitialWave;
    // Boarding drones beam into one primary beachhead deck so newly assimilated drones start together as a hunting team!
    const liveWaveInit = getLiving(state);
    const beachheadDeck: LocationId | null =
      liveWaveInit.length > 0
        ? pickStarTrekHazardTarget(liveWaveInit, rng, 2.0, dayNumber).location
        : null;
    for (let iw = 0; iw < initialWaveCount; iw++) {
      const liveWave = getLiving(state);
      if (liveWave.length === 0) break;
      const sameDeckPool = beachheadDeck
        ? liveWave.filter((t) => t.location === beachheadDeck)
        : [];
      const target = pickStarTrekHazardTarget(
        sameDeckPool.length > 0 ? sameDeckPool : liveWave,
        rng,
        2.0,
        dayNumber
      );
      const anti = computeAntiBorgScore(target, Boolean(sys.stBorgAdaptedToPhasers));
      recordBorgEngagementAndMaybeAdapt(sys, target, [target.id], logs, makeLogId);
      if (anti.score + rng() * 3.0 >= 16.2) {
        logs.push({
          id: makeLogId(),
          category: 'arena',
          locationId: target.location,
          text: `"WE ARE THE BORG. RESISTANCE IS FUTILE." Green transporter beams flash in ${locLabel(state, target.location)}! Borg drones advance on ${target.name}, who blasts one drone apart and sprints through an emergency bulkhead!`,
          involvedIds: [target.id],
        });
      } else {
        logs.push({
          id: makeLogId(),
          category: 'arena',
          locationId: target.location,
          text: `"WE ARE THE BORG. RESISTANCE IS FUTILE." A green transporter beam materializes in ${locLabel(state, target.location)} and a Borg boarding unit overwhelms ${target.name}${target.biomeState?.isRedshirt ? ' (another fallen Redshirt!)' : ''}, injecting nanoprobes into ${target.name}’s neck!`,
          involvedIds: [target.id],
          borgAssimilatedIds: [target.id],
        });
        killTributeCb(target, 'Borg assimilation', null, logs);
        if (!target.alive) {
          ensureStarTrekTribute(target).stBorgAssimilationDay = dayNumber;
          if (beachheadDeck && iw < borgMaxGroupSize) {
            target.location = beachheadDeck;
          }
        }
      }
    }
  } else if (borgEnabled && sys.borgOutbreakActive) {
    const borgDrones = getActiveStarTrekBorgDrones(state);

    // 9a. Borg De-Assimilation Rescue (same-deck requirement, rare — capped at 1 rescue per game!)
    if (
      borgDrones.length > 0 &&
      (sys.stBorgRescuesCount ?? 0) < 1 &&
      living.length >= 3 &&
      !state.inFinalePhase
    ) {
      const recentDrones = borgDrones.filter(
        (d) =>
          !d.biomeState?.stBorgDeassimilated &&
          dayNumber - (d.biomeState?.stBorgAssimilationDay ?? dayNumber) <= 2
      );
      const rescuers = living.filter((t) => t.biomeState?.stHasTricorder);
      const sameDeckPairs: { rescuer: TributeState; drone: TributeState }[] = [];
      for (const r of rescuers) {
        for (const d of recentDrones) {
          if (r.location === d.location) {
            sameDeckPairs.push({ rescuer: r, drone: d });
          }
        }
      }
      if (sameDeckPairs.length > 0) {
        const chosenPair =
          sameDeckPairs.find((p) => p.drone.teammateIdsAtDeath?.includes(p.rescuer.id)) ??
          sameDeckPairs.find((p) => p.rescuer.biomeState?.stDivision === 'sciences') ??
          pick(sameDeckPairs, rng);
        const { rescuer, drone } = chosenPair;
        const rescueChance =
          0.11 +
          (rescuer.biomeState?.stDivision === 'sciences' ? 0.05 : 0) +
          (drone.teammateIdsAtDeath?.includes(rescuer.id) ? 0.05 : 0);
        if (rng() < rescueChance) {
          sys.stBorgRescuesCount = (sys.stBorgRescuesCount ?? 0) + 1;
          drone.alive = true;
          drone.causeOfDeath = null;
          drone.criticalInjuries = [];
          drone.hunger = Math.min(2, drone.hunger);
          drone.thirst = Math.min(2, drone.thirst);
          drone.location = rescuer.location;
          drone.revivedById = rescuer.id;
          const dbs = ensureStarTrekTribute(drone);
          dbs.isBorgAssimilated = false;
          dbs.stBorgDroneActive = false;
          dbs.stBorgDeassimilated = true;
          dbs.borgDestroyedCause = `severed from the Borg Collective and revived by ${rescuer.name}`;
          dbs.borgDestroyedWhen = phaseTag;
          state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== drone.id);
          state.deathLog = state.deathLog.filter((d) => d.tributeId !== drone.id);
          logs.push({
            id: makeLogId(),
            category: 'revival',
            locationId: rescuer.location,
            text: `SEVERED FROM THE COLLECTIVE! Using a Medical Tricorder and a neural-neutralizer pulse in ${locLabel(state, rescuer.location)}, ${rescuer.name} severs ${drone.name}’s cortical node from the Borg hive-mind—bringing ${drone.name} back among the living with cybernetic reflexes!`,
            involvedIds: [rescuer.id, drone.id],
            revivedIds: [drone.id, rescuer.id],
          });
        }
      }
    }

    // 9b. Borg Cube & Locutus of Borg (arrives mid-game and hunts WITH an escort squad until defeated!)
    const liveBeforeCube = getLiving(state);
    const activeBeforeCube = getActiveStarTrekBorgDrones(state);
    const aliveRatio = liveBeforeCube.length / Math.max(1, totalStart);
    const shouldCubeArrive =
      !sys.stBorgCubeArrived &&
      liveBeforeCube.length >= 1 &&
      activeBeforeCube.length >= 1 &&
      (dayNumber >= 3 || aliveRatio <= 0.70 || activeBeforeCube.length >= Math.max(2, Math.round(totalStart * 0.08))) &&
      rng() < 0.82;

    if (shouldCubeArrive || (sys.stBorgCubeArrived && !sys.stLocutusDefeated && liveBeforeCube.length >= 1 && activeBeforeCube.length > 0 && rng() < 0.68)) {
      const isArrival = !sys.stBorgCubeArrived;
      if (isArrival) {
        sys.stBorgCubeArrived = true;
        const locutusDrone = activeBeforeCube.length > 0 ? pick(activeBeforeCube, rng) : null;
        sys.stLocutusId = locutusDrone?.id ?? null;
        sys.stLocutusName = locutusDrone ? `Locutus (${locutusDrone.name})` : 'Locutus of Borg';
      }
      const locutusDrone = sys.stLocutusId ? state.tributes[sys.stLocutusId] : null;
      const locutusActive = Boolean(
        locutusDrone && !locutusDrone.alive && locutusDrone.biomeState?.stBorgDroneActive !== false
      );
      if (!locutusActive && locutusDrone) {
        sys.stLocutusDefeated = true;
      } else {
        const locutusName = sys.stLocutusName ?? 'Locutus of Borg';
        const locutusStrikes = totalStart >= 44 ? 2 : 1;

        for (let ls = 0; ls < locutusStrikes; ls++) {
          const liveForLocutus = getLiving(state);
          if (liveForLocutus.length === 0 || sys.stLocutusDefeated) break;
          const target = pickStarTrekHazardTarget(liveForLocutus, rng, 1.8, dayNumber);
          // Assemble Locutus's escort hunting unit (capped at borgMaxGroupSize total including Locutus)
          const otherActiveDrones = getActiveStarTrekBorgDrones(state).filter(
            (d) => !locutusDrone || d.id !== locutusDrone.id
          );
          const escortCount = Math.min(borgMaxGroupSize - 1, otherActiveDrones.length);
          const sameDeckEscorts = otherActiveDrones.filter((d) => d.location === target.location);
          const escorts = [
            ...sameDeckEscorts,
            ...otherActiveDrones.filter((d) => d.location !== target.location),
          ].slice(0, escortCount);
          if (locutusDrone) locutusDrone.location = target.location;
          for (const ed of escorts) ed.location = target.location;

          const sameSectorAllies = liveForLocutus.filter(
            (t) => t.id !== target.id && t.location === target.location
          );
          const squadHelp = Math.min(2.75, sameSectorAllies.length * 0.68);
          const escortBonus = Math.min(1.8, escorts.length * 0.6);
          const locutusInvolved = [
            ...(locutusDrone ? [locutusDrone.id] : []),
            ...escorts.map((e) => e.id),
          ];
          recordBorgEngagementAndMaybeAdapt(
            sys,
            target,
            [...locutusInvolved, target.id],
            logs,
            makeLogId
          );
          const anti = computeAntiBorgScore(target, Boolean(sys.stBorgAdaptedToPhasers));

          if (isArrival && ls === 0) {
            logs.push({
              id: makeLogId(),
              category: 'arena',
              locationId: target.location,
              text: `BORG CUBE ARRIVAL — ${locutusName.toUpperCase()}! A colossal obsidian Borg Cube drops out of transwarp beside the Enterprise, locking tractor beams on the hull and beaming ${locutusName}${escorts.length > 0 ? ` alongside an escort unit (${formatBorgUnitNames(escorts)})` : ''} straight into ${locLabel(state, target.location)} to confront ${target.name}!`,
              involvedIds: [...locutusInvolved, target.id],
              borgAssimilatedIds: locutusInvolved.length > 0 ? locutusInvolved : undefined,
            });
          }

          const locutusWinThresh = (totalStart <= 28 ? 15.25 : totalStart <= 60 ? 15.0 : 14.7) + escortBonus;
          if (anti.score + squadHelp + rng() * 3.8 >= locutusWinThresh) {
            sys.stLocutusDefeated = true;
            recordRandomEnemyKill(target, 'Locutus of Borg (Boss)', 1);
            if (locutusDrone) {
              const ldbs = ensureStarTrekTribute(locutusDrone);
              ldbs.stBorgDroneActive = false;
              ldbs.borgDestroyedWhen = phaseTag;
              ldbs.borgDestroyedCause = anti.usedMeleeBypass
                ? `tactical rig shattered as Locutus by ${target.name} in melee combat in ${locLabel(state, target.location)}`
                : anti.usedRemodulator
                ? `tactical rig shattered as Locutus by ${target.name}’s remodulated nadion fire in ${locLabel(state, target.location)}`
                : `tactical rig shattered as Locutus by ${target.name}’s point-blank burst in ${locLabel(state, target.location)}`;
            }
            let equippedArm = false;
            if ((sys.stBorgArmDrops ?? 0) < 2) {
              equippedArm = maybeEquipBetterStarTrekWeapon(target, 'st_borg_arm');
              if (equippedArm) {
                sys.stBorgArmDrops = (sys.stBorgArmDrops ?? 0) + 1;
              }
            }
            ensureStarTrekTribute(target).stHasRemodulator = true;
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: target.location,
              text: `LOCUTUS DEFEATED! ${
                anti.usedMeleeBypass
                  ? `Bypassing adaptive energy shields with brutal melee strikes`
                  : anti.usedRemodulator
                  ? `Cycling remodulated nadion frequencies`
                  : `Landing a devastating point-blank burst`
              }, ${target.name}${sameSectorAllies.length > 0 ? ` backed by ${sameSectorAllies[0].name}` : ''} shatters ${locutusName}’s tactical rig${
                equippedArm ? ` and salvages a Tier 5 Borg Assimilation Arm` : ''
              } plus a Frequency Remodulator!`,
              involvedIds: [target.id, ...locutusInvolved],
              borgAssimilatedIds: locutusInvolved.length > 0 ? locutusInvolved : undefined,
            });
          } else if (rng() < 0.24) {
            applyWoundCb(target, `${locutusName}’s Borg nanoprobe strike`);
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: target.location,
              text: `${locutusName}${escorts.length > 0 ? ` and ${escorts.length} escort drone${escorts.length === 1 ? '' : 's'}` : ''} shrug off ${target.name}’s fire behind shimmering emerald shields in ${locLabel(state, target.location)}, slashing ${target.name} before ${target.name} seals an emergency forcefield bulkhead!`,
              involvedIds: [...locutusInvolved, target.id],
              borgAssimilatedIds: locutusInvolved.length > 0 ? locutusInvolved : undefined,
            });
          } else {
            logs.push({
              id: makeLogId(),
              category: 'arena',
              locationId: target.location,
              text: `ASSIMILATED BY ${locutusName.toUpperCase()}! Declaring "Your biological and technological distinctiveness will be added to our own," ${locutusName}${escorts.length > 0 ? ` and ${formatBorgUnitNames(escorts)}` : ''} overwhelm ${target.name} in ${locLabel(state, target.location)} and assimilate them into the Borg Collective!`,
              involvedIds: [...locutusInvolved, target.id],
              borgAssimilatedIds: [...locutusInvolved, target.id],
            });
            killTributeCb(target, `Borg assimilation by ${locutusName}`, locutusDrone?.id ?? null, logs);
            if (!target.alive) {
              ensureStarTrekTribute(target).stBorgAssimilationDay = dayNumber;
            }
          }
        }
      }
    }

    // 9c. Coordinated Borg Hunting Units — engage living teams & solo tributes in REAL paired team fights!
    const updatedLiving = getLiving(state);
    const activeDrones = getActiveStarTrekBorgDrones(state);
    const borgUnits = organizeBorgHuntingUnits(
      state,
      activeDrones,
      updatedLiving,
      rng,
      borgMaxGroupSize,
      logs,
      makeLogId
    );

    const maxUnitEngagements = Math.min(
      5,
      Math.max(
        updatedLiving.length === 1 && activeDrones.length > 0 ? Math.min(2, activeDrones.length) : 1,
        borgUnits.length
      )
    );
    const baseSkirmishChance =
      updatedLiving.length === 1 && activeDrones.length > 0
        ? 0.94
        : Math.min(
            0.90,
            0.68 + activeDrones.length * 0.02 + (sys.stBorgCubeArrived && !sys.stLocutusDefeated ? 0.05 : 0)
          );
    const skirmishChance = Math.min(
      0.98,
      Math.max(0.25, baseSkirmishChance + (borgSpeed === 'rapid' ? 0.16 : borgSpeed === 'slow' ? -0.22 : 0))
    );

    for (let b = 0; b < maxUnitEngagements; b++) {
      const liveNow = getLiving(state);
      const dronesNow = getActiveStarTrekBorgDrones(state);
      if (liveNow.length === 0 || dronesNow.length === 0 || rng() > skirmishChance) break;

      // Pick the current Borg hunting unit (filtering out any drones destroyed earlier this phase)
      let activeUnit: TributeState[] = [];
      if (b < borgUnits.length) {
        activeUnit = borgUnits[b].filter(
          (d) => !d.alive && d.biomeState?.isBorgAssimilated && d.biomeState?.stBorgDroneActive !== false
        );
      }
      if (activeUnit.length === 0) {
        const deckDrones = dronesNow.filter((d) => liveNow.some((t) => t.location === d.location));
        const seedDrone = deckDrones.length > 0 ? pick(deckDrones, rng) : pick(dronesNow, rng);
        activeUnit = dronesNow
          .filter((d) => d.location === seedDrone.location)
          .slice(0, borgMaxGroupSize);
      }
      if (activeUnit.length === 0) continue;

      // Keep the entire hunting unit moving together and pair against a real living party (team or solo)!
      const unitDeck = activeUnit[0].location;
      const deckTargets = liveNow.filter((t) => t.location === unitDeck && !isCriticallyIncapacitated(state, t));
      const allReady = liveNow.filter((t) => !isCriticallyIncapacitated(state, t));
      const anchorTarget =
        deckTargets.length > 0
          ? pickStarTrekHazardTarget(deckTargets, rng, 1.8, dayNumber)
          : allReady.length > 0
          ? pickStarTrekHazardTarget(allReady, rng, 1.9, dayNumber)
          : null;
      if (!anchorTarget || !anchorTarget.alive) continue;

      const fightDeck = anchorTarget.location;
      for (const d of activeUnit) {
        d.location = fightDeck;
      }

      // Assemble the target's actual same-deck party (teammates on the same deck fight together like normal team combat!)
      const livingParty = anchorTarget.teamId
        ? liveNow.filter(
            (t) =>
              t.alive &&
              t.location === fightDeck &&
              t.teamId === anchorTarget.teamId &&
              !isCriticallyIncapacitated(state, t)
          )
        : [anchorTarget];
      if (livingParty.length === 0) continue;

      const res = resolveBorgRegularTeamFight({
        state,
        deck: fightDeck,
        livingParty,
        borgSquad: activeUnit,
        phaseLabel: phaseTag,
        rng,
        makeLogId,
        killTributeCb,
        applyWoundCb,
        logs,
        isFinalBattle: false,
        maxExchangesPerBout: 2,
      });

      // Newly assimilated drones join this hunting unit if under cap!
      for (const newlyAssimilated of res.assimilatedLiving) {
        if (b < borgUnits.length && borgUnits[b].length < borgMaxGroupSize) {
          borgUnits[b].push(newlyAssimilated);
        }
      }
    }

    // 9d. Shipwide Borg Assimilation Endgame Takeover (when Collective achieves critical mass over remaining holdouts!)
    const postSkirmishLiving = getLiving(state);
    const postDrones = getActiveStarTrekBorgDrones(state);
    const minDroneMass = Math.max(2, Math.ceil(totalStart * 0.12));
    const maxHoldouts = Math.max(3, Math.ceil(totalStart * 0.20));
    const baseWaveChance = totalStart <= 28 ? 0.28 : 0.24;
    const waveChance =
      borgSpeed === 'rapid'
        ? Math.min(0.65, baseWaveChance * 1.65)
        : borgSpeed === 'slow'
        ? baseWaveChance * 0.5
        : baseWaveChance;
    if (
      borgAutoWin &&
      postSkirmishLiving.length > 0 &&
      postSkirmishLiving.length <= maxHoldouts &&
      postDrones.length >= minDroneMass &&
      postDrones.length >= postSkirmishLiving.length + 1 &&
      rng() < waveChance
    ) {
      const locutusLabel = sys.stLocutusName ?? 'the Borg Collective';
      logs.push({
        id: makeLogId(),
        category: 'arena',
        text: `SHIPWIDE BORG ASSIMILATION WAVE! With ${postDrones.length} active drones sweeping every deck in coordinated hunting squads under ${locutusLabel}, the Collective floods life support with green nanoprobe mist and converges on the last ${postSkirmishLiving.length} survivor${postSkirmishLiving.length === 1 ? '' : 's'}!`,
        involvedIds: postSkirmishLiving.map((t) => t.id),
        borgAssimilatedIds: postDrones.slice(0, borgMaxGroupSize).map((d) => d.id),
      });
      for (const holdout of postSkirmishLiving) {
        if (!holdout.alive) continue;
        const dronesStillUp = getActiveStarTrekBorgDrones(state);
        if (dronesStillUp.length === 0) break;
        const anti = computeAntiBorgScore(holdout, Boolean(sys.stBorgAdaptedToPhasers));
        const assaultSquad = dronesStillUp.slice(0, Math.min(borgMaxGroupSize, dronesStillUp.length));
        const droneAttacker = pick(assaultSquad, rng);
        const wavePackBonus = Math.min(1.8, (assaultSquad.length - 1) * 0.6);
        if (anti.score + rng() * 4.0 >= 14.1 + wavePackBonus) {
          const dabs = ensureStarTrekTribute(droneAttacker);
          dabs.stBorgDroneActive = false;
          dabs.borgDestroyedWhen = phaseTag;
          dabs.borgDestroyedCause = `destroyed by ${holdout.name}’s overloaded plasma conduit during a Last Stand in ${locLabel(state, holdout.location)}`;
          const wasLocutus = sys.stLocutusId === droneAttacker.id;
          if (wasLocutus) sys.stLocutusDefeated = true;
          recordRandomEnemyKill(holdout, wasLocutus ? 'Locutus of Borg (Boss)' : 'Borg Drone', 1);
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: holdout.location,
            text: `LAST STAND! ${holdout.name} overloads a plasma conduit in ${locLabel(state, holdout.location)}, destroying Borg drone ${droneAttacker.name} and fighting free of assimilation!`,
            involvedIds: [holdout.id, droneAttacker.id],
            borgAssimilatedIds: [droneAttacker.id],
          });
        } else {
          logs.push({
            id: makeLogId(),
            category: 'arena',
            locationId: holdout.location,
            text: `RESISTANCE IS FUTILE! Overwhelmed from all sides by a ${assaultSquad.length}-drone Borg unit in ${locLabel(state, holdout.location)}, ${holdout.name} is assimilated into the Borg Collective!`,
            involvedIds: [holdout.id, ...assaultSquad.map((d) => d.id)],
            borgAssimilatedIds: [holdout.id, ...assaultSquad.map((d) => d.id)],
          });
          killTributeCb(holdout, `Borg shipwide assimilation by ${locutusLabel}`, droneAttacker.id, logs);
          if (!holdout.alive) {
            ensureStarTrekTribute(holdout).stBorgAssimilationDay = dayNumber;
          }
        }
      }
    }

    // Check if Borg Collective just assimilated every remaining living survivor!
    if (getLiving(state).length === 0 && getActiveStarTrekBorgDrones(state).length > 0) {
      sys.stBorgCollectiveVictory = true;
      logs.push({
        id: makeLogId(),
        category: 'arena',
        text: `BORG COLLECTIVE VICTORY — RESISTANCE WAS FUTILE! Every remaining survivor aboard the U.S.S. Enterprise has been assimilated into the hive-mind. The Enterprise locks into formation beside the Borg Cube as a vessel of the Collective!`,
        involvedIds: [],
      });
    }
  }

  // --- 10. ICONIC FACTION ENCOUNTERS & WILDCARDS ---
  const curLiving = getLiving(state);
  if (curLiving.length <= 2) return;

  // 10a. Q Continuum Trials (scaled cleanly for 24 / 48 / 104 tribute games)
  const maxQ = totalStart >= 80 ? 4 : totalStart >= 48 ? 3 : totalStart >= 36 ? 2 : 1;
  if ((sys.stQVisitCount ?? 0) < maxQ && dayNumber >= 2 && rng() < 0.16) {
    sys.stQVisitCount = (sys.stQVisitCount ?? 0) + 1;
    const qRoll = rng();
    if (qRoll < 0.34 && curLiving.length >= 2) {
      // Weapon swap prank
      const a = pick(curLiving, rng);
      const b = pick(curLiving.filter((t) => t.id !== a.id), rng);
      const tmp = a.weaponId;
      a.weaponId = b.weaponId;
      b.weaponId = tmp;
      logs.push({
        id: makeLogId(),
        category: 'gamemaker',
        text: `Q CONTINUUM TRIAL: A blinding white flash fills the deck! Q snaps his fingers with a mocking grin—"Let’s see how humanity adapts to a little improvisation"—instantly swapping ${a.name}’s and ${b.name}’s weapons!`,
        involvedIds: [a.id, b.id],
      });
    } else if (qRoll < 0.67) {
      // Moral Judgment Trial (rewards mercy/goodness or penalizes cruelty!)
      const judged = pick(curLiving, rng);
      const jbs = ensureStarTrekTribute(judged);
      if (judged.morality === 'good' || judged.kills === 0) {
        jbs.stQMark = 'blessed';
        if (!jbs.stHasForcefield) {
          jbs.stHasForcefield = true;
          jbs.stForcefieldUp = true;
          jbs.stForcefieldCharges = 3;
        }
        logs.push({
          id: makeLogId(),
          category: 'gamemaker',
          text: `Q CONTINUUM JUDGMENT: Dressed in 21st-century courtroom robes, Q puts ${judged.name} on trial for the crimes of humanity—amused by ${judged.name}’s restraint, Q snaps a glowing Personal Forcefield Emitter and Continuum Blessing onto ${judged.name}!`,
          involvedIds: [judged.id],
        });
      } else {
        jbs.stQMark = 'cursed';
        jbs.stTribbleCount = Math.max(4, jbs.stTribbleCount ?? 0);
        logs.push({
          id: makeLogId(),
          category: 'gamemaker',
          text: `Q CONTINUUM JUDGMENT: Q materializes in crimson judge’s robes and condemns ${judged.name}’s savagery—"Guilty, mon capitaine!"—cursing ${judged.name}’s luck and burying ${getPronouns(judged).obj} in four squeaking Tribbles!`,
          involvedIds: [judged.id],
        });
      }
    } else if (!state.finalEventOccurred && !state.inFinalePhase) {
      // Deck teleportation chaos (only before Final Event so tributes never leave the Bridge!)
      const moved = curLiving.slice(0, Math.min(3, curLiving.length));
      const targetDeck = pick(ALL_DECKS, rng);
      for (const m of moved) {
        m.location = targetDeck;
        m.stats.locationChanges++;
      }
      logs.push({
        id: makeLogId(),
        category: 'gamemaker',
        text: `Q CONTINUUM WHIM: With a theatrical snap of his fingers, Q teleports ${moved.map((m) => m.name).join(', ')} straight into ${locLabel(state, targetDeck)}—"Do try to entertain me!"`,
        involvedIds: moved.map((m) => m.id),
      });
    }
  }

  // 10b. Klingon Boarding Party / Honor Duel (clashes with Borg drones too when Borg are aboard!)
  const maxKlingon = !borgEnabled
    ? totalStart >= 80 ? 12 : totalStart >= 48 ? 8 : 6
    : totalStart >= 80 ? 6 : totalStart >= 48 ? 4 : 3;
  const klingonChance = !borgEnabled
    ? totalStart >= 80 ? 0.56 : 0.44
    : totalStart >= 80 ? 0.28 : 0.22;
  const klingonStrikes = !borgEnabled && totalStart >= 48 ? 2 : 1;
  for (let ks = 0; ks < klingonStrikes; ks++) {
    const aliveK = getLiving(state);
    if (aliveK.length <= 2) break;
    if ((sys.stKlingonBoardingCount ?? 0) < maxKlingon && rng() < klingonChance) {
      sys.stKlingonBoardingCount = (sys.stKlingonBoardingCount ?? 0) + 1;
      const activeBorgForKlingon = getActiveStarTrekBorgDrones(state);
      // When active Borg drones are prowling the Enterprise, Klingon warriors frequently clash with the Borg!
      if (activeBorgForKlingon.length > 0 && rng() < 0.44) {
        const borgFoe = pick(activeBorgForKlingon, rng);
        const isLocutusFoe = sys.stLocutusId === borgFoe.id;
        const borgClashScore =
          computeBorgDroneCombatScore(borgFoe, isLocutusFoe, Boolean(sys.stBorgAdaptedToPhasers)) +
          rng() * 3.5;
        const klingonWinThresh = isLocutusFoe ? 11.2 : 10.2;
        if (borgClashScore >= klingonWinThresh) {
          recordRandomEnemyKill(borgFoe, 'Klingon Boarding Warrior (Boss)', 1);
          const bbs = ensureStarTrekTribute(borgFoe);
          bbs.borgKills = (bbs.borgKills ?? 0) + 1;
          borgFoe.borgKills = bbs.borgKills;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: borgFoe.location,
            text: `KLINGON VS. BORG! A ferocious Klingon Bird-of-Prey boarding warrior beams into ${locLabel(state, borgFoe.location)} swinging a Bat'leth, but Borg drone ${borgFoe.name} locks onto the blade and drives assimilation tubules straight through the warrior's armor!`,
            involvedIds: [borgFoe.id],
            borgAssimilatedIds: [borgFoe.id],
          });
        } else {
          const bbs = ensureStarTrekTribute(borgFoe);
          bbs.stBorgDroneActive = false;
          bbs.borgDestroyedWhen = phaseTag;
          bbs.borgDestroyedCause = `cut down by a Klingon Boarding Party Bat'leth in ${locLabel(state, borgFoe.location)}`;
          if (isLocutusFoe) sys.stLocutusDefeated = true;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: borgFoe.location,
            text: `KLINGON VS. BORG — QAP'LA! A Klingon boarding warrior ambushes Borg drone ${borgFoe.name} in ${locLabel(state, borgFoe.location)}—bypassing emerald energy shields with heavy steel Bat'leth strikes and permanently shutting ${borgFoe.name} down!`,
            involvedIds: [borgFoe.id],
            borgAssimilatedIds: [borgFoe.id],
          });
        }
        continue;
      }

      const challenger = pickStarTrekHazardTarget(aliveK, rng, 1.5, dayNumber);
      const cbs = ensureStarTrekTribute(challenger);
      const meleeScore =
        challenger.str * 1.6 +
        challenger.dex * 0.7 +
        (isStarTrekMeleeWeapon(challenger.weaponId) ? 2.5 : 0) +
        (challenger.courage === 'brave' ? 1.2 : 0) +
        rng() * 3.5;

      const winReq = !borgEnabled ? 9.8 : 9.0;
      const woundReq = !borgEnabled ? 7.2 : 6.2;

      if (meleeScore >= winReq) {
        cbs.stKlingonHonor = (cbs.stKlingonHonor ?? 0) + 2;
        recordRandomEnemyKill(challenger, 'Klingon Boarding Warrior', 1);
        const gotArmor = maybeEquipBetterStarTrekArmor(challenger, 'st_klingon_mail');
        const rewardWep = rng() < 0.6 ? 'st_batleth' : 'st_mekleth';
        const gotWep = maybeEquipBetterStarTrekWeapon(challenger, rewardWep);
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: challenger.location,
          text: `KLINGON HONOR DUEL — QAP'LA! A Klingon Bird-of-Prey boarding warrior challenges ${challenger.name} to single melee combat in ${locLabel(state, challenger.location)}! ${challenger.name} bests the warrior in steel-on-steel combat, winning immense Klingon Honor${
            gotArmor ? ', Klingon Warrior Plate' : ''
          }${gotWep ? `, and a ${WEAPONS[rewardWep].name}` : ''}!`,
          involvedIds: [challenger.id],
        });
      } else if (meleeScore >= woundReq) {
        applyWoundCb(challenger, 'a Klingon Honor Duel blade strike');
        enforceAllCriticalInjuryIncapacitations(state, logs, phaseTag, [challenger.id]);
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: challenger.location,
          text: `KLINGON HONOR DUEL: A Klingon boarder clashes steel with ${challenger.name} in ${locLabel(state, challenger.location)}, carving a deep warning gash before roaring in contempt and beaming back to his Bird-of-Prey!`,
          involvedIds: [challenger.id],
        });
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: challenger.location,
          text: `KLINGON BOARDING PARTY: A ferocious Klingon boarding warrior overwhelms ${challenger.name} with a sweeping Bat'leth strike in ${locLabel(state, challenger.location)}!`,
          involvedIds: [challenger.id],
        });
        killTributeCb(challenger, 'a Klingon Boarding Party Bat\'leth', null, logs);
      }
    }
  }

  // 10c. Tal Shiar / Cloaked Romulan Saboteur & Warbird Strikes (clashes with Borg drones too when Borg are aboard!)
  const maxTalShiar = !borgEnabled
    ? totalStart >= 80 ? 12 : totalStart >= 48 ? 8 : 6
    : totalStart >= 80 ? 6 : totalStart >= 48 ? 4 : 3;
  const talShiarChance = !borgEnabled
    ? totalStart >= 80 ? 0.56 : 0.44
    : totalStart >= 80 ? 0.28 : 0.22;
  const romulanStrikes = !borgEnabled && totalStart >= 48 ? 2 : 1;
  for (let rs = 0; rs < romulanStrikes; rs++) {
    const aliveAfterKlingon = getLiving(state);
    if (
      aliveAfterKlingon.length > 2 &&
      (sys.stTalShiarCount ?? 0) < maxTalShiar &&
      rng() < talShiarChance
    ) {
      sys.stTalShiarCount = (sys.stTalShiarCount ?? 0) + 1;
      const activeBorgForRomulan = getActiveStarTrekBorgDrones(state);
      if (activeBorgForRomulan.length > 0 && rng() < 0.44) {
        const borgFoe = pick(activeBorgForRomulan, rng);
        const isLocutusFoe = sys.stLocutusId === borgFoe.id;
        // Borg adaptive shields excel against Romulan plasma disruptors!
        const borgAdaptEdge = sys.stBorgAdaptedToPhasers ? 1.5 : 0;
        const borgClashScore =
          computeBorgDroneCombatScore(borgFoe, isLocutusFoe, Boolean(sys.stBorgAdaptedToPhasers)) +
          borgAdaptEdge +
          rng() * 3.2;
        if (borgClashScore >= 9.6) {
          recordRandomEnemyKill(borgFoe, 'Tal Shiar Saboteur (Boss)', 1);
          const bbs = ensureStarTrekTribute(borgFoe);
          bbs.borgKills = (bbs.borgKills ?? 0) + 1;
          borgFoe.borgKills = bbs.borgKills;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: borgFoe.location,
            text: `ROMULAN VS. BORG! A cloaked Tal Shiar saboteur opens fire with a plasma disruptor in ${locLabel(state, borgFoe.location)}, but Borg drone ${borgFoe.name} adapts instantly behind emerald shields and assimilates the Romulan operative!`,
            involvedIds: [borgFoe.id],
            borgAssimilatedIds: [borgFoe.id],
          });
        } else {
          const bbs = ensureStarTrekTribute(borgFoe);
          bbs.stBorgDroneActive = false;
          bbs.borgDestroyedWhen = phaseTag;
          bbs.borgDestroyedCause = `ambushed and vaporized by a cloaked Tal Shiar Romulan saboteur in ${locLabel(state, borgFoe.location)}`;
          if (isLocutusFoe) sys.stLocutusDefeated = true;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: borgFoe.location,
            text: `ROMULAN VS. BORG! Decloaking behind Borg drone ${borgFoe.name} in ${locLabel(state, borgFoe.location)}, a Tal Shiar saboteur overcharges a point-blank disruptor blast before ${borgFoe.name}’s shields can adapt—permanently destroying the drone!`,
            involvedIds: [borgFoe.id],
            borgAssimilatedIds: [borgFoe.id],
          });
        }
        continue;
      }

      const victim = pickStarTrekHazardTarget(aliveAfterKlingon, rng, 2.0, dayNumber);
      const vbs = ensureStarTrekTribute(victim);
      const tricorderScanSuccess =
        Boolean(vbs.stHasTricorder) &&
        rng() < Math.min(0.86, Math.max(0.36, 0.42 + victim.int * 0.06));
      const spotted = tricorderScanSuccess || victim.int >= 4;
      const sciencesBonus = vbs.stDivision === 'sciences' ? 1.2 : 0;
      const fightScore =
        (spotted ? 2.6 : 0) +
        sciencesBonus +
        Math.max(victim.str, victim.dex) * 1.4 +
        (WEAPONS[victim.weaponId]?.tier ?? 1) * 0.85 +
        rng() * 3.5;

      const winReq = !borgEnabled ? 11.4 : 10.8;
      const woundReq = !borgEnabled ? 8.6 : 7.8;

      if (fightScore >= winReq) {
        vbs.stCloakingDevice = true;
        vbs.stCloakCharges = Math.min(3, (vbs.stCloakCharges ?? 0) + 2);
        recordRandomEnemyKill(victim, 'Tal Shiar Saboteur', 1);
        const gotDisruptor = maybeEquipBetterStarTrekWeapon(victim, 'st_romulan_disruptor');
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: victim.location,
          text: `TAL SHIAR SABOTEUR! ${
            spotted
              ? `${victim.name}’s ${tricorderScanSuccess ? 'Tricorder' : 'sharp instincts'} exposes a fake Federation distress beacon and spots a cloaked Romulan operative in ${locLabel(state, victim.location)}`
              : `A cloaked Tal Shiar saboteur springs from a false distress beacon in ${locLabel(state, victim.location)}`
          }—${victim.name} takes down the assassin, looting a Personal Cloaking Device${
            gotDisruptor ? ' and a Romulan Plasma Disruptor Rifle' : ''
          }!`,
          involvedIds: [victim.id],
        });
      } else if (fightScore >= woundReq) {
        applyWoundCb(victim, 'a cloaked Tal Shiar Romulan saboteur');
        enforceAllCriticalInjuryIncapacitations(state, logs, phaseTag, [victim.id]);
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: victim.location,
          text: `TAL SHIAR AMBUSH! Lured by a forged distress beacon in ${locLabel(state, victim.location)}, ${victim.name} is seared by emerald disruptor fire from a cloaked Romulan saboteur before diving behind a bulkhead!`,
          involvedIds: [victim.id],
        });
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: victim.location,
          text: `TAL SHIAR ASSASSINATION! Answering a fake distress beacon in ${locLabel(state, victim.location)}, ${victim.name} is vaporized from behind by a cloaked Romulan Tal Shiar saboteur!`,
          involvedIds: [victim.id],
        });
        killTributeCb(victim, 'a cloaked Tal Shiar Romulan saboteur', null, logs);
      }
    }
  }

  // 10d. When Borg Collective is disabled, Klingon Birds-of-Prey & Romulan Warbirds launch sector-wide border skirmishes!
  if (!borgEnabled && dayNumber >= 2 && rng() < 0.32) {
    const aliveBorder = getLiving(state);
    if (aliveBorder.length > 3) {
      const isKlingonRaid = rng() < 0.5;
      const raidDeck = pick(ALL_DECKS, rng);
      const targets = aliveBorder.filter((t) => t.location === raidDeck).slice(0, 3);
      if (targets.length > 0) {
        logs.push({
          id: makeLogId(),
          category: 'arena',
          locationId: raidDeck,
          text: isKlingonRaid
            ? `KLINGON BIRD-OF-PREY BOARDING RAID! A decloaked Klingon Bird-of-Prey hammers the hull and beams an armed strike squad straight into ${locLabel(state, raidDeck)}, forcing ${targets.map((t) => t.name).join(', ')} into a brutal corridor firefight!`
            : `ROMULAN WARBIRD DECLOAK! A D'deridex-class Romulan Warbird drops cloak off the starboard bow and beams Tal Shiar shock troopers into ${locLabel(state, raidDeck)}, ambushing ${targets.map((t) => t.name).join(', ')} with plasma disruptor fire!`,
          involvedIds: targets.map((t) => t.id),
        });
        for (const t of targets) {
          if (!t.alive) continue;
          const score =
            Math.max(t.str, t.dex) * 1.45 +
            (WEAPONS[t.weaponId]?.tier ?? 1) * 0.9 +
            (t.biomeState?.stHasForcefield ? 1.5 : 0) +
            rng() * 3.8;
          if (score >= 10.6) {
            const rewardWep = isKlingonRaid ? 'st_klingon_disruptor' : 'st_romulan_disruptor';
            const gotWep = maybeEquipBetterStarTrekWeapon(t, rewardWep);
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: raidDeck,
              text: `${t.name} repels the ${isKlingonRaid ? 'Klingon raiders' : 'Romulan shock troopers'} in ${locLabel(state, raidDeck)}${gotWep ? ` and claims a ${WEAPONS[rewardWep].name}` : ''}!`,
              involvedIds: [t.id],
            });
          } else if (score >= 8.2) {
            applyWoundCb(t, isKlingonRaid ? 'a Klingon Bird-of-Prey boarding squad' : 'a Romulan Warbird disruptor strike');
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: raidDeck,
              text: `${t.name} takes a searing disruptor graze during the ${isKlingonRaid ? 'Klingon' : 'Romulan'} raid in ${locLabel(state, raidDeck)} before sealing an emergency bulkhead!`,
              involvedIds: [t.id],
            });
          } else {
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: raidDeck,
              text: `${t.name} is gunned down in ${locLabel(state, raidDeck)} by the ${isKlingonRaid ? 'Klingon Bird-of-Prey boarding squad' : 'Romulan Warbird Tal Shiar troopers'}!`,
              involvedIds: [t.id],
            });
            killTributeCb(
              t,
              isKlingonRaid ? 'a Klingon Bird-of-Prey boarding squad' : 'a Romulan Warbird Tal Shiar squad',
              null,
              logs
            );
          }
        }
      }
    }
  }
}

/**
 * Map overlay builder for Star Trek: U.S.S. Enterprise (shows Red Alert Blackout, Borg Adaptation, Turbolift Lockout, Locutus).
 */
export function buildStarTrekMapOverlay(state: EngineState): BiomeMapOverlayState {
  const sys = ensureStarTrekSys(state);
  const borgEnabled = state.config.starTrekBorgEnabled !== false;
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const entities: BiomeMapEntity[] = [];

  const activeHolo = getActiveHolodeckProgram(state);
  for (const loc of ALL_DECKS) {
    const badges: { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[] = [];
    if (sys.stTurboliftLockoutLoc === loc) {
      badges.push({ label: 'TURBOLIFT LOCKOUT', tone: 'warn' });
    }
    if (loc === 'forest') {
      badges.push({
        label: `HOLODECK: ${activeHolo.shortLabel.toUpperCase()} (${activeHolo.series})`,
        tone: 'magic',
      });
    }
    if (loc === 'cornucopia' && !sys.stRedAlertBlackout) {
      badges.push({ label: 'SICKBAY EMH ONLINE', tone: 'info' });
    }
    if (sys.stRedAlertBlackout) {
      badges.push({ label: 'POWER DRAIN', tone: 'danger' });
    }
    if (badges.length > 0) {
      sectorOverlays[loc] = { badges: badges.slice(0, 2) };
    }
  }

  const activeDrones = getActiveStarTrekBorgDrones(state);
  for (const t of activeDrones) {
    entities.push({
      id: `borg_${t.id}`,
      name: `Borg: ${t.name}`,
      location: t.location,
      colorHex: '#15803D',
      icon: 'borg',
      detail: sys.stBorgAdaptedToPhasers ? 'Adapted Shields' : 'Active Drone',
    });
  }

  const details: string[] = [];
  details.push(`Deck 11 Holodeck: ${activeHolo.name} (${activeHolo.series})`);
  if (sys.stRedAlertBlackout) details.push('Sickbay EMH & Food Replicators offline');
  else details.push('Ship power stable — EMH & Replicators online');
  if (!borgEnabled) {
    details.push('Neutral Zone Alert: Klingon & Romulan Warbirds active (Borg disabled)');
  } else {
    if (sys.stBorgAdaptedToPhasers) details.push('Borg adapted to standard phasers!');
    else if (activeDrones.length > 0) details.push(`${activeDrones.length} active Borg drone${activeDrones.length === 1 ? '' : 's'} on deck`);
    if (sys.stBorgCubeArrived && !sys.stLocutusDefeated) {
      details.push(`${sys.stLocutusName ?? 'Locutus of Borg'} aboard`);
    }
  }

  return {
    bannerTitle: sys.stRedAlertBlackout
      ? 'U.S.S. Enterprise — RED ALERT BLACKOUT'
      : 'U.S.S. Enterprise — Shipwide Systems',
    bannerDetail: details.join(' · '),
    entities,
    sectorOverlays,
  };
}
