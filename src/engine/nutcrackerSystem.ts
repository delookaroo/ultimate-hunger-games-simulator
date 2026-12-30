import {
  ARMORS,
  ArenaBiomeSystemState,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BossEntitySnapshot,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';

const ALL_LOCS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCS: LocationId[] = ['forest', 'field', 'lake'];

export interface NutcrackerPhaseCallbacks {
  rng: () => number;
  makeEntryId: () => string;
  addPopularity: (t: TributeState, delta: number) => void;
  refreshTags: (t: TributeState) => void;
  injureSimple: (t: TributeState, label: string) => void;
  kill: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void;
}

export interface NutcrackerHazardCallbacks {
  rng: () => number;
  makeEntryId: () => string;
  injure: (
    victim: TributeState,
    kind: 'blunt' | 'claw_gash' | 'burn' | 'poison' | 'hypothermia',
    makeText: (part: string) => string
  ) => void;
  kill: (victim: TributeState, cause: string, killerId: string | null) => void;
}

export function isNutcrackerBiome(biomeId: string | undefined): boolean {
  return biomeId === 'nutcracker_kingdom';
}

export function getMouseKingMaxHp(state: EngineState): number {
  const rosterN = Object.keys(state.tributes).length;
  if (rosterN >= 32) return 320;
  if (rosterN >= 18) return 250;
  return 190;
}

function computeMouseKingHeads(hp: number, maxHp: number): number {
  if (hp <= 0) return 0;
  return Math.max(1, Math.min(7, Math.ceil((hp / Math.max(1, maxHp)) * 7)));
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; refl: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', refl: 'himself' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', refl: 'herself' };
  return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves' };
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function ensureTributeBiome(t: TributeState): NonNullable<TributeState['biomeState']> {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function ensureSys(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  return state.biomeSystemState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels[loc];
}

function recordNutcrackerEnemyKill(t: TributeState, label: string, count = 1): void {
  t.randomEnemyKills = (t.randomEnemyKills ?? 0) + count;
  if (!t.randomEnemyKillsByType) t.randomEnemyKillsByType = {};
  t.randomEnemyKillsByType[label] = (t.randomEnemyKillsByType[label] ?? 0) + count;
}

function areAllies(_state: EngineState, a: TributeState, b: TributeState): boolean {
  if (a.id === b.id) return false;
  if (a.teamId && b.teamId && a.teamId === b.teamId) return true;
  if (a.bloodOathPartnerId === b.id || b.bloodOathPartnerId === a.id) return true;
  return false;
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initNutcrackerState(state: EngineState, living: TributeState[], rng: () => number): void {
  if (!isNutcrackerBiome(state.config.arenaThemeId)) return;
  const sys = ensureSys(state);
  const maxHp = getMouseKingMaxHp(state);

  sys.nutClockChimePhase = 'Daylight Parlor';
  sys.mouseKingAlive = true;
  sys.mouseKingMaxHp = maxHp;
  sys.mouseKingHp = maxHp;
  sys.mouseKingHeadsRemaining = 7;
  sys.mouseKingEnraged = false;
  sys.mouseKingLocation = pick(OUTER_LOCS, rng);
  sys.mouseKingKills = 0;
  sys.mouseKingKilledNames = [];
  sys.mouseKingSlayerName = null;
  sys.mouseKingCrownHolderId = null;

  sys.nutPrinceAlive = true;
  sys.nutPrinceRepaired = false;
  sys.nutPrinceLocation = 'cornucopia';
  sys.nutPrinceAllyId = null;
  sys.nutPrinceMouseKills = 0;

  sys.drosselmeyerLocation = 'cornucopia';
  sys.drosselmeyerVisits = 0;
  sys.sugarPlumLocation = 'field';
  sys.sugarPlumBlessings = 0;
  sys.claraSlipperSaves = 0;
  sys.midnightSkirmishesCount = 0;
  sys.tinSoldiersVictoryCount = 0;
  sys.mouseArmyVictoryCount = 0;

  for (const t of living) {
    const bs = ensureTributeBiome(t);
    bs.windUpTension = 85 + Math.floor(rng() * 16); // 85..100%
    bs.nutOverwoundTurns = 0;
    bs.nutHasWindUpKey = false;
    bs.nutHasMouseCrown = false;
    bs.nutSugarPlumWardTurns = 0;
    bs.nutNutcrackerAlly = false;
    bs.nutSlipperSaveUsed = false;
    bs.nutTinRegimentJoined = false;
  }
}

// ============================================================================
// STATUS TAGS & COMBAT BONUSES
// ============================================================================

export function getNutcrackerStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const tags: string[] = [];
  if (bs.nutHasMouseCrown) tags.push('Mouse King’s Crown');
  if (bs.nutNutcrackerAlly) tags.push('Nutcracker Prince Ally');
  if ((bs.nutOverwoundTurns ?? 0) > 0) tags.push(`Overwound (${bs.nutOverwoundTurns}p)`);
  else if (typeof bs.windUpTension === 'number' && bs.windUpTension <= 25) {
    tags.push(`Stalled (${Math.round(bs.windUpTension)}%)`);
  } else if (typeof bs.windUpTension === 'number' && bs.windUpTension <= 45) {
    tags.push(`Low Wind-Up (${Math.round(bs.windUpTension)}%)`);
  }
  if (bs.nutHasWindUpKey) tags.push('Brass Wind-Up Key');
  if ((bs.nutSugarPlumWardTurns ?? 0) > 0) tags.push(`Frost-Sugar Ward (${bs.nutSugarPlumWardTurns}p)`);
  if (bs.nutTinRegimentJoined) tags.push('Tin Regiment');
  return tags;
}

export function getNutcrackerCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs || !t.alive) return 0;
  let bonus = 0;
  if ((bs.nutOverwoundTurns ?? 0) > 0) {
    bonus += 1.5;
  } else if (typeof bs.windUpTension === 'number' && bs.windUpTension <= 25) {
    bonus -= 1.5;
  }
  if (bs.nutHasMouseCrown) bonus += 1.8;
  if (bs.nutNutcrackerAlly) bonus += 1.6;
  if ((bs.nutSugarPlumWardTurns ?? 0) > 0) bonus += 1.0;
  return bonus;
}

// ============================================================================
// CLARA'S SLIPPER-THROW FATAL SAVE
// ============================================================================

export function tryNutcrackerFatalSave(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number
): boolean {
  if (!isNutcrackerBiome(state.config.arenaThemeId)) return false;
  const sys = ensureSys(state);
  const bs = ensureTributeBiome(victim);

  // Trigger specifically against Mouse King / rodent assaults (capped at 1 iconic save per match)
  if ((sys.claraSlipperSaves ?? 0) >= 1 || bs.nutSlipperSaveUsed) return false;
  if (!/mouse king|mouse army|rodent|grenadier/i.test(cause)) return false;
  if (/bleeding|starvation|dehydration|infection|suicide|final/i.test(cause)) return false;

  const odds = victim.cha >= 3 || bs.nutNutcrackerAlly ? 0.45 : 0.30;
  if (rng() >= odds) return false;

  bs.nutSlipperSaveUsed = true;
  sys.claraSlipperSaves = (sys.claraSlipperSaves ?? 0) + 1;

  // If the Mouse King is still alive, stunning him shaves off a bit of HP too!
  if (sys.mouseKingAlive && (sys.mouseKingHp ?? 0) > 10) {
    sys.mouseKingHp = Math.max(10, (sys.mouseKingHp ?? 100) - 14);
    sys.mouseKingHeadsRemaining = computeMouseKingHeads(
      sys.mouseKingHp,
      sys.mouseKingMaxHp ?? getMouseKingMaxHp(state)
    );
  }

  logs.push({
    id: makeEntryId(),
    category: 'combat',
    locationId: victim.location,
    text: `CLARA’S SLIPPER-THROW SAVE! Just as the Mouse King’s blade swings to finish ${victim.name} in ${locLabel(state, victim.location)}, a gleaming satin ballet slipper arcs through the candlelight and cracks the rodent monarch square across the snout—staggering him so ${victim.name} rolls clear alive!`,
    involvedIds: [victim.id],
  });
  return true;
}

// ============================================================================
// ON-DEATH CLEANUP & TROPHY TRANSFER
// ============================================================================

export function onNutcrackerTributeKilled(
  state: EngineState,
  victim: TributeState,
  killer: TributeState | null,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  if (!isNutcrackerBiome(state.config.arenaThemeId)) return;
  const sys = ensureSys(state);
  const vbs = victim.biomeState;

  // Transfer Mouse King's Crown to killer if applicable
  if (vbs?.nutHasMouseCrown) {
    vbs.nutHasMouseCrown = false;
    if (killer && killer.alive) {
      ensureTributeBiome(killer).nutHasMouseCrown = true;
      sys.mouseKingCrownHolderId = killer.id;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: killer.location,
        text: `ROYAL SPOILS: ${killer.name} claims the Seven-Headed Mouse King’s Crown from fallen ${victim.name} (+1.8 combat)!`,
        involvedIds: [killer.id, victim.id],
      });
    } else {
      sys.mouseKingCrownHolderId = null;
    }
  }

  // Transfer Brass Wind-Up Key to killer if they don't already have one
  if (vbs?.nutHasWindUpKey && killer && killer.alive && !ensureTributeBiome(killer).nutHasWindUpKey) {
    vbs.nutHasWindUpKey = false;
    ensureTributeBiome(killer).nutHasWindUpKey = true;
    ensureTributeBiome(killer).windUpTension = 100;
  }

  // If Nutcracker Prince's bonded ally died, clear bond so the Prince can champion another living tribute
  if (sys.nutPrinceAllyId === victim.id) {
    sys.nutPrinceAllyId = null;
    if (vbs) vbs.nutNutcrackerAlly = false;
  }
}

// ============================================================================
// MAIN PHASE TICK
// ============================================================================

export function runNutcrackerPhaseTick(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: NutcrackerPhaseCallbacks
): void {
  if (!isNutcrackerBiome(state.config.arenaThemeId) || living.length === 0) return;
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;

  // Ensure initialized even for mid-run edge cases
  if (sys.mouseKingMaxHp === undefined) {
    initNutcrackerState(state, living, rng);
  }

  const maxHp = sys.mouseKingMaxHp ?? getMouseKingMaxHp(state);
  sys.nutClockChimePhase = isNight
    ? 'Strike of Midnight'
    : dayNumber >= 2 && rng() < 0.35
    ? 'Twilight Chime'
    : 'Daylight Parlor';

  // ---- 1. TACTILE CLOCKWORK MAINSPRINGS (Tick, Ally Rewind, Overwound Surge, Stall Recovery) ----
  let stallNarrationBudget = 1;
  let allyRewindNarrationBudget = 1;
  let selfWindNarrationBudget = 1;

  for (const t of living) {
    const bs = ensureTributeBiome(t);
    const p = getPronouns(t);

    // Tick down temporary buffs
    if ((bs.nutOverwoundTurns ?? 0) > 0) {
      bs.nutOverwoundTurns = Math.max(0, (bs.nutOverwoundTurns ?? 0) - 1);
    }
    if ((bs.nutSugarPlumWardTurns ?? 0) > 0) {
      bs.nutSugarPlumWardTurns = Math.max(0, (bs.nutSugarPlumWardTurns ?? 0) - 1);
      // Frost-Sugar Ward melts away hypothermia/frostbite injuries passively
      const coldIdx = t.criticalInjuries.findIndex((inj) =>
        /frost|hypothermia|chill/i.test(inj.woundType ?? inj.kind)
      );
      if (coldIdx >= 0) {
        t.criticalInjuries.splice(coldIdx, 1);
      }
    }

    const prevTension = bs.windUpTension ?? 85;
    const wasStalled = prevTension <= 25;

    // Drain mainspring tension each phase (slower with Brass Key or Frost-Sugar Ward, faster at Midnight)
    let drain = isNight ? 18 : 14;
    if (bs.nutHasWindUpKey) drain -= 4;
    if ((bs.nutSugarPlumWardTurns ?? 0) > 0) drain -= 3;
    const nextTension = Math.max(10, prevTension - drain);
    bs.windUpTension = nextTension;

    // A. Ally Camp Rewind: if tension <= 40% and a living ally shares the sector, they wind up their teammate!
    if (bs.windUpTension <= 40) {
      const helper = living.find(
        (other) => other.id !== t.id && other.location === t.location && areAllies(state, t, other)
      );
      if (helper) {
        bs.windUpTension = 95;
        if (allyRewindNarrationBudget > 0) {
          allyRewindNarrationBudget -= 1;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: t.location,
            text: `CLOCKWORK REWIND: Noticing ${t.name}’s mainspring slowing in ${locLabel(state, t.location)}, ally ${helper.name} turns the brass key between ${p.poss} shoulders—winding ${t.name} right back up to 95% tension!`,
            involvedIds: [helper.id, t.id],
          });
        }
        refreshTags(t);
        continue;
      }
    }

    // B. Drosselmeyer Brass Wind-Up Key self-winding & optional Overwound burst!
    if (bs.nutHasWindUpKey && bs.windUpTension <= 48) {
      const tryOverwind = rng() < 0.45;
      if (tryOverwind && rng() < 0.14) {
        // Spring-snap risk!
        bs.windUpTension = 25;
        bs.nutOverwoundTurns = 0;
        if (selfWindNarrationBudget > 0) {
          selfWindNarrationBudget -= 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: t.location,
            text: `MAINSPRING SNAP! Pushing Drosselmeyer’s Brass Wind-Up Key one click too far in ${locLabel(state, t.location)}, ${t.name} snaps an internal brass coil—jolting ${p.poss} mainspring down to 25% tension!`,
            involvedIds: [t.id],
          });
        }
      } else if (tryOverwind) {
        bs.windUpTension = 100;
        bs.nutOverwoundTurns = 2;
        if (selfWindNarrationBudget > 0) {
          selfWindNarrationBudget -= 1;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: t.location,
            text: `OVERWOUND SURGE! Crank-turning Drosselmeyer’s Brass Wind-Up Key to peak tension in ${locLabel(state, t.location)}, ${t.name} surges with humming clockwork precision (+1.5 combat for 2 phases)!`,
            involvedIds: [t.id],
          });
        }
      } else {
        bs.windUpTension = 95;
      }
      refreshTags(t);
      continue;
    }

    // C. Solo Stalled Recovery (if already stalled last phase, take a breather to wind back to 75% so nobody stays stuck)
    if (wasStalled && bs.windUpTension <= 25) {
      bs.windUpTension = 75;
      if (selfWindNarrationBudget > 0) {
        selfWindNarrationBudget -= 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `MAINSPRING REWOUND: Ducking behind a velvet gift box in ${locLabel(state, t.location)}, ${t.name} catches ${p.poss} breath and cranks ${p.poss} clockwork spring back up to 75% tension.`,
          involvedIds: [t.id],
        });
      }
    } else if (!wasStalled && bs.windUpTension <= 25 && stallNarrationBudget > 0) {
      stallNarrationBudget -= 1;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: t.location,
        text: `MAINSPRING STALLED! ${t.name}’s clockwork gears grind sluggishly at ${Math.round(bs.windUpTension)}% tension in ${locLabel(state, t.location)} (−1.5 combat until rewound by an ally, a Brass Key, or camp rest).`,
        involvedIds: [t.id],
      });
    }

    refreshTags(t);
  }

  // ---- 2. THE NUTCRACKER PRINCE (Awakening, Bonding & Patrol) ----
  const princeAlly = sys.nutPrinceAllyId ? state.tributes[sys.nutPrinceAllyId] : null;
  if (princeAlly && !princeAlly.alive) {
    sys.nutPrinceAllyId = null;
  }

  if (sys.nutPrinceAlive !== false && !sys.nutPrinceRepaired) {
    const atTree = living.filter((t) => t.location === 'cornucopia');
    const repairer =
      atTree.find((t) => t.biomeState?.nutHasWindUpKey || t.int >= 2) ??
      (isNight && dayNumber >= 1 ? atTree[0] ?? pick(living, rng) : null);

    if (repairer && (repairer.location === 'cornucopia' || isNight)) {
      sys.nutPrinceRepaired = true;
      sys.nutPrinceAllyId = repairer.id;
      sys.nutPrinceLocation = repairer.location;
      const rbs = ensureTributeBiome(repairer);
      rbs.nutNutcrackerAlly = true;
      rbs.windUpTension = Math.max(rbs.windUpTension ?? 85, 95);
      addPopularity(repairer, 1.5);
      refreshTags(repairer);
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: repairer.location,
        text: `THE NUTCRACKER PRINCE AWAKENS! Beneath ${locLabel(state, 'cornucopia')}, ${repairer.name} mends the cracked walnut jaw and turns the gilded key of the painted Nutcracker Prince—who leaps to full soldier height, draws his tin cavalry saber, and swears allegiance to ${repairer.name} (+1.6 combat & Midnight Mouse King backup)!`,
        involvedIds: [repairer.id],
      });
    }
  } else if (sys.nutPrinceAlive !== false && sys.nutPrinceRepaired) {
    // Re-bond if previous ally fell
    if (!sys.nutPrinceAllyId && living.length > 0 && rng() < 0.6) {
      const sorted = [...living].sort((a, b) => b.cha - a.cha || b.int - a.int);
      const newAlly = sorted[0];
      sys.nutPrinceAllyId = newAlly.id;
      sys.nutPrinceLocation = newAlly.location;
      ensureTributeBiome(newAlly).nutNutcrackerAlly = true;
      refreshTags(newAlly);
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: newAlly.location,
        text: `NUTCRACKER PRINCE RALLIES! Marching out of the snowdrifts with drum-cadence steps, the Nutcracker Prince salutes ${newAlly.name} in ${locLabel(state, newAlly.location)} and joins ${getPronouns(newAlly).poss} side (+1.6 combat)!`,
        involvedIds: [newAlly.id],
      });
    } else if (sys.nutPrinceAllyId && state.tributes[sys.nutPrinceAllyId]?.alive) {
      sys.nutPrinceLocation = state.tributes[sys.nutPrinceAllyId].location;
    } else {
      sys.nutPrinceLocation = pick(ALL_LOCS, rng);
    }
  }

  // ---- 3. HERR DROSSELMEYER'S CLOCKWORK WORKSHOP (Day / Twilight) ----
  if (!isNight) {
    sys.drosselmeyerLocation = rng() < 0.55 ? 'cornucopia' : pick(OUTER_LOCS, rng);
    const visitors = living.filter((t) => t.location === sys.drosselmeyerLocation);
    if (visitors.length > 0 && rng() < 0.68) {
      // Prefer someone without a key or with lower-tier weapon/armor or low tension
      const guest =
        visitors.find((t) => !t.biomeState?.nutHasWindUpKey || (t.biomeState?.windUpTension ?? 100) <= 55) ??
        pick(visitors, rng);
      const gbs = ensureTributeBiome(guest);
      const gp = getPronouns(guest);
      sys.drosselmeyerVisits = (sys.drosselmeyerVisits ?? 0) + 1;

      const curWep = WEAPONS[guest.weaponId] ?? WEAPONS.fists;
      const curArm = ARMORS[guest.armorId ?? 'none'];

      if (!gbs.nutHasWindUpKey) {
        gbs.nutHasWindUpKey = true;
        gbs.windUpTension = 100;
        gbs.nutOverwoundTurns = 2;
        addPopularity(guest, 1.0);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: guest.location,
          text: `HERR DROSSELMEYER’S WORKSHOP: Emerging from the shadow of a chiming pendulum clock in ${locLabel(state, guest.location)}, the one-eyed toymaker Herr Drosselmeyer presses a gleaming Brass Wind-Up Key into ${guest.name}’s hand and winds ${gp.poss} mainspring to Overwound perfection (+1.5 combat for 2 phases)!`,
          involvedIds: [guest.id],
        });
      } else if (curWep.tier < 4 && rng() < 0.6) {
        const upgradeId =
          guest.str >= guest.dex
            ? pick(['nut_candy_halberd', 'nut_drosselmeyer_flail'] as const, rng)
            : pick(['nut_tin_saber', 'nut_toy_blunderbuss'] as const, rng);
        guest.weaponId = upgradeId;
        gbs.windUpTension = 100;
        const upgradedWep = WEAPONS[upgradeId];
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: guest.location,
          text: `DROSSELMEYER’S MASTERWORK: At his brass workbench in ${locLabel(state, guest.location)}, Herr Drosselmeyer tinkers over ${guest.name}’s kit and gifts ${gp.obj} a precision-balanced ${upgradedWep?.name ?? 'Clockwork Weapon'} while restoring ${gp.poss} mainspring to 100%!`,
          involvedIds: [guest.id],
        });
      } else if (!curArm || curArm.tier < 4) {
        guest.armorId = 'nut_brass_clockwork_plate';
        gbs.windUpTension = 100;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: guest.location,
          text: `DROSSELMEYER’S BRASS ARMORY: Herr Drosselmeyer buckles a gleaming Drosselmeyer Brass Clockwork Plate (Tier 4 armor) onto ${guest.name} in ${locLabel(state, guest.location)} and calibrates ${gp.poss} gears to 100%!`,
          involvedIds: [guest.id],
        });
      } else {
        gbs.windUpTension = 100;
        gbs.nutOverwoundTurns = 2;
        guest.bandages = (guest.bandages ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: guest.location,
          text: `DROSSELMEYER’S TUNE-UP: Herr Drosselmeyer oils ${guest.name}’s clockwork springs in ${locLabel(state, guest.location)}, restoring Overwound surge (+1.5 combat) and slipping a silk bandage pouch into ${gp.poss} pack.`,
          involvedIds: [guest.id],
        });
      }
      refreshTags(guest);
    }
  }

  // ---- 4. THE SUGAR PLUM FAIRY & LAND OF SWEETS COURT (Sugar Plum Citadel) ----
  sys.sugarPlumLocation = 'field';
  const atCitadelUnwarded = living.filter(
    (t) =>
      t.location === 'field' &&
      ((t.biomeState?.nutSugarPlumWardTurns ?? 0) === 0 ||
        (t.insanityPoints ?? 0) > 0 ||
        t.criticalInjuries.some((inj) => /frost|hypothermia/i.test(inj.woundType ?? inj.kind)))
  );
  if (atCitadelUnwarded.length > 0 && rng() < (isNight ? 0.16 : 0.38)) {
    const blessed = pick(atCitadelUnwarded, rng);
    const bbs = ensureTributeBiome(blessed);
    const bp = getPronouns(blessed);
    bbs.nutSugarPlumWardTurns = 3;
    blessed.insanityPoints = Math.max(0, (blessed.insanityPoints ?? 0) - 2);
    blessed.treatedFood = Math.min(8, (blessed.treatedFood ?? 0) + 2);
    // Clear any frostbite/hypothermia injury
    const hadFrost = blessed.criticalInjuries.some((inj) =>
      /frost|hypothermia|chill/i.test(inj.woundType ?? inj.kind)
    );
    if (hadFrost) {
      blessed.criticalInjuries = blessed.criticalInjuries.filter(
        (inj) => !/frost|hypothermia|chill/i.test(inj.woundType ?? inj.kind)
      );
    }
    sys.sugarPlumBlessings = (sys.sugarPlumBlessings ?? 0) + 1;
    addPopularity(blessed, 0.9);
    refreshTags(blessed);

    logs.push({
      id: makeEntryId(),
      category: 'medical',
      locationId: 'field',
      text: `DANCE OF THE SUGAR PLUM FAIRY! To chiming celesta notes inside ${locLabel(state, 'field')}, the Sugar Plum Fairy sweeps down in a shimmer of candied frost—gifting ${blessed.name} warm Land of Sweets rations, calming ${bp.poss} mind${hadFrost ? ', thawing away frostbite,' : ''} and draping ${bp.obj} in a Frost-Sugar Ward (+1.0 combat & cold shield for 3 phases)!`,
      involvedIds: [blessed.id],
    });
  }

  // ---- 5. MIDNIGHT TIN-SOLDIER VS. MOUSE ARMY FACTION WAR ----
  if (isNight && sys.mouseKingAlive !== false && living.length > 0) {
    const warLoc = pick(['field', 'cornucopia', 'lake'] as const, rng);
    const witnesses = living.filter((t) => t.location === warLoc);
    if (witnesses.length > 0 && rng() < 0.72) {
      sys.midnightSkirmishesCount = (sys.midnightSkirmishesCount ?? 0) + 1;
      const actor = pick(witnesses, rng);
      const abs = ensureTributeBiome(actor);
      const ap = getPronouns(actor);
      const combatPower =
        actor.str +
        actor.dex +
        (WEAPONS[actor.weaponId]?.tier ?? 0) +
        getNutcrackerCombatBonus(actor) +
        (abs.nutNutcrackerAlly ? 1.5 : 0);

      if (combatPower >= 9.2 || (combatPower >= 6.5 && rng() < 0.5) || rng() < 0.28) {
        sys.tinSoldiersVictoryCount = (sys.tinSoldiersVictoryCount ?? 0) + 1;
        abs.nutTinRegimentJoined = true;
        recordNutcrackerEnemyKill(actor, 'Mouse King Grenadier', 1);
        addPopularity(actor, 1.0);
        // Salvage a brass key or musket/saber if unarmed/weak
        let lootClause = 'and salvages a spare brass spring (+20% Wind-Up Tension)';
        abs.windUpTension = Math.min(100, (abs.windUpTension ?? 70) + 20);
        if (!abs.nutHasWindUpKey && rng() < 0.45) {
          abs.nutHasWindUpKey = true;
          lootClause = 'and recovers a Brass Wind-Up Key from a fallen tin officer';
        } else if ((WEAPONS[actor.weaponId]?.tier ?? 0) < 3) {
          actor.weaponId = rng() < 0.5 ? 'nut_windup_musket' : 'nut_sugar_rapier';
          lootClause = `and claims a gleaming ${WEAPONS[actor.weaponId].name} from the battle line`;
        }
        refreshTags(actor);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: warLoc,
          text: `MIDNIGHT TOY WAR! Drums thunder across ${locLabel(state, warLoc)} as crimson Tin-Soldier Regiments lock bayonets with the Mouse Army—${actor.name} rallies the tin ranks, cuts down a Mouse King Grenadier, ${lootClause}!`,
          involvedIds: [actor.id],
        });
      } else {
        sys.mouseArmyVictoryCount = (sys.mouseArmyVictoryCount ?? 0) + 1;
        injureSimple(actor, 'Mouse Army saber slash');
        abs.windUpTension = Math.max(15, (abs.windUpTension ?? 70) - 15);
        refreshTags(actor);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: warLoc,
          text: `MIDNIGHT TOY WAR AMBUSH! A screaming wedge of Mouse King Grenadiers shatters the Tin-Soldier line in ${locLabel(state, warLoc)}, slashing ${actor.name} across the ribs and jarring ${ap.poss} mainspring before ${ap.subj} breaks free!`,
          involvedIds: [actor.id],
        });
      }
    }
  }

  // ---- 6. THE SEVEN-HEADED MOUSE KING (ROAMING MULTI-HEAD HP BOSS) ----
  const aliveNow = living.filter((t) => t.alive);
  if (sys.mouseKingAlive !== false && aliveNow.length > 0) {
    // Move Mouse King: at Midnight he strongly hunts populated sectors (especially Yuletide Tree & Snowdrift)
    const occupiedLocs = Array.from(new Set(aliveNow.map((t) => t.location)));
    if (isNight && occupiedLocs.length > 0 && rng() < 0.8) {
      // Favor sector with Nutcracker Prince or largest group
      if (sys.nutPrinceLocation && occupiedLocs.includes(sys.nutPrinceLocation) && rng() < 0.5) {
        sys.mouseKingLocation = sys.nutPrinceLocation;
      } else {
        sys.mouseKingLocation = pick(occupiedLocs, rng);
      }
    } else if (occupiedLocs.length > 0 && rng() < 0.5) {
      sys.mouseKingLocation = pick(occupiedLocs, rng);
    } else {
      sys.mouseKingLocation = pick(ALL_LOCS, rng);
    }

    const mkLoc = sys.mouseKingLocation ?? 'forest';
    const inSector = aliveNow.filter((t) => t.location === mkLoc);
    const engageChance = isNight ? 0.78 : 0.42;

    if (inSector.length > 0 && rng() < engageChance) {
      // Gather a squad (up to 3 allies in the sector fight together against the Mouse King!)
      const lead = pick(inSector, rng);
      const squad = [
        lead,
        ...inSector
          .filter((other) => other.id !== lead.id && areAllies(state, lead, other))
          .slice(0, 2),
      ];
      const princeHelping =
        sys.nutPrinceAlive !== false &&
        sys.nutPrinceRepaired &&
        (squad.some((m) => m.id === sys.nutPrinceAllyId) || sys.nutPrinceLocation === mkLoc);

      const prevHp = sys.mouseKingHp ?? maxHp;
      const prevHeads = computeMouseKingHeads(prevHp, maxHp);

      // Compute squad damage against the Seven-Headed Mouse King (capped at ~28% of maxHp per clash so 7 heads fall dramatically across multiple fights!)
      let totalDmg = 0;
      for (const fighter of squad) {
        const wep = WEAPONS[fighter.weaponId] ?? WEAPONS.fists;
        const isNutBlade = fighter.weaponId.startsWith('nut_');
        const fbs = fighter.biomeState;
        let dmg =
          7 +
          fighter.str * 2.2 +
          fighter.dex * 2.0 +
          wep.tier * 3.0 +
          (isNutBlade ? 4 : 0) +
          ((fbs?.nutOverwoundTurns ?? 0) > 0 ? 7 : 0) +
          (rng() * 8 - 2);
        if (typeof fbs?.windUpTension === 'number' && fbs.windUpTension <= 25) dmg *= 0.7;
        totalDmg += Math.max(5, Math.round(dmg));
      }
      if (princeHelping) {
        totalDmg += 12 + Math.floor(rng() * 8);
      }
      const perClashCap = Math.round(maxHp * 0.28);
      totalDmg = Math.min(totalDmg, perClashCap);

      const newHp = Math.max(0, prevHp - totalDmg);
      sys.mouseKingHp = newHp;
      const newHeads = computeMouseKingHeads(newHp, maxHp);
      sys.mouseKingHeadsRemaining = newHeads;
      const headsLost = Math.max(0, prevHeads - newHeads);

      const squadNames =
        squad.length === 1
          ? squad[0].name
          : squad.length === 2
          ? `${squad[0].name} and ${squad[1].name}`
          : `${squad.slice(0, -1).map((m) => m.name).join(', ')}, and ${squad[squad.length - 1].name}`;

      if (newHp <= 0) {
        // SEVEN-HEADED MOUSE KING SLAIN!
        sys.mouseKingAlive = false;
        sys.mouseKingHeadsRemaining = 0;
        sys.mouseKingEnraged = false;
        const slayer = squad.reduce((best, cur) => {
          const bScore = best.str + best.dex + (WEAPONS[best.weaponId]?.tier ?? 0);
          const cScore = cur.str + cur.dex + (WEAPONS[cur.weaponId]?.tier ?? 0);
          return cScore > bScore ? cur : best;
        }, squad[0]);
        sys.mouseKingSlayerName = slayer.name;
        sys.mouseKingCrownHolderId = slayer.id;

        const sbs = ensureTributeBiome(slayer);
        sbs.nutHasMouseCrown = true;
        sbs.windUpTension = 100;
        slayer.weaponId = 'nut_mouse_king_rapier';

        for (const m of squad) {
          recordNutcrackerEnemyKill(m, 'Seven-Headed Mouse King (Boss)', 1);
          addPopularity(m, m.id === slayer.id ? 4.5 : 2.5);
          refreshTags(m);
        }
        if (princeHelping) {
          sys.nutPrinceMouseKills = (sys.nutPrinceMouseKills ?? 0) + 1;
        }

        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: mkLoc,
          text: `SEVEN-HEADED MOUSE KING SLAIN! ${princeHelping ? 'Charging alongside the Nutcracker Prince in' : 'Standing firm in'} ${locLabel(state, mkLoc)}, ${squadNames} shatter the rodent tyrant’s final golden crown! ${slayer.name} drives the killing stroke home—claiming the Seven-Headed Mouse Crown (+1.8 combat) and the Mouse King’s Seven-Crowned Rapier as the Mouse Army scatters into the floorboards!`,
          involvedIds: squad.map((m) => m.id),
        });
      } else {
        // Mouse King survives and strikes back!
        const justEnraged = !sys.mouseKingEnraged && newHeads <= 3;
        if (newHeads <= 3) sys.mouseKingEnraged = true;

        const target = pick(squad, rng);
        const tp = getPronouns(target);
        const armTier = ARMORS[target.armorId ?? 'none']?.tier ?? 0;
        const defense =
          target.str +
          target.dex +
          armTier * 1.2 +
          getNutcrackerCombatBonus(target) +
          (princeHelping ? 1.8 : 0) +
          (squad.length - 1) * 1.1;
        const mkThreat = (sys.mouseKingEnraged ? 12.6 : 10.4) + (isNight ? 1.6 : 0) + rng() * 5.0;

        const headNote =
          headsLost > 0
            ? ` severing ${headsLost === 1 ? 'one of his seven crowned heads' : `${headsLost} of his crowned heads`} (${newHeads}/7 heads left, ${newHp}/${maxHp} HP${justEnraged ? ' — THE MOUSE KING ENRAGES!' : ''})`
            : ` dealing ${totalDmg} damage (${newHeads}/7 heads, ${newHp}/${maxHp} HP)`;

        if (mkThreat > defense + 3.6) {
          // Lethal counterstrike — check Clara's Slipper-Throw Save inside kill hook (or directly)
          const savedBySlipper = tryNutcrackerFatalSave(
            state,
            target,
            'the Seven-Headed Mouse King',
            logs,
            makeEntryId,
            rng
          );
          if (savedBySlipper) {
            injureSimple(target, 'Mouse King saber graze');
            refreshTags(target);
          } else {
            sys.mouseKingKills = (sys.mouseKingKills ?? 0) + 1;
            if (!sys.mouseKingKilledNames) sys.mouseKingKilledNames = [];
            sys.mouseKingKilledNames.push(target.name);
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: mkLoc,
              text: `SEVEN-HEADED MOUSE KING! ${squadNames}${princeHelping ? ' and the Nutcracker Prince' : ''} clash with the towering rodent monarch in ${locLabel(state, mkLoc)},${headNote}—but his seven snarling jaws and gilded saber overwhelm ${target.name}, cutting ${tp.obj} down on the parlor planks!`,
              involvedIds: squad.map((m) => m.id),
            });
            kill(target, 'the Seven-Headed Mouse King', null, logs);
          }
        } else if (mkThreat > defense + 1.2) {
          injureSimple(target, 'Mouse King gilded saber gash');
          addPopularity(target, 1.0);
          refreshTags(target);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: mkLoc,
            text: `MOUSE KING DUEL! ${squadNames}${princeHelping ? ' (backed by the Nutcracker Prince)' : ''} trade ringing steel with the Seven-Headed Mouse King in ${locLabel(state, mkLoc)},${headNote}! His royal saber gashes ${target.name} before the survivors break clear!`,
            involvedIds: squad.map((m) => m.id),
          });
        } else {
          for (const m of squad) {
            addPopularity(m, 1.2);
            refreshTags(m);
          }
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: mkLoc,
            text: `MOUSE KING DRIVEN BACK! ${squadNames}${princeHelping ? ' and the Nutcracker Prince' : ''} outmaneuver the Seven-Headed Mouse King in ${locLabel(state, mkLoc)},${headNote}, forcing his royal guard to fall back toward the wainscoting!`,
            involvedIds: squad.map((m) => m.id),
          });
        }
      }
    }
  }
}

// ============================================================================
// BESPOKE NUTCRACKER HAZARDS (REPLACING GENERIC FOREST HAZARDS)
// ============================================================================

export function runNutcrackerUniqueHazard(
  state: EngineState,
  victim: TributeState,
  logs: LogEntry[],
  cb: NutcrackerHazardCallbacks
): boolean {
  if (!isNutcrackerBiome(state.config.arenaThemeId)) return false;
  const { rng, makeEntryId, injure, kill } = cb;
  const loc = locLabel(state, victim.location);
  const p = getPronouns(victim);
  const bs = ensureTributeBiome(victim);
  const roll = rng();

  // 1. Snap-Trap Giant Mousetrap
  if (roll < 0.22) {
    if (victim.dex >= 3 && rng() < 0.65) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `GIANT MOUSETRAP SNAP! A house-sized wooden spring-bar slams shut in ${loc}, rattling the floorboards—${victim.name} dives under the falling iron bale with inches to spare!`,
        involvedIds: [victim.id],
      });
    } else if (victim.dex <= 1 && rng() < 0.22) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `GIANT MOUSETRAP SNAP! Stepping onto a baited cheese-plate in ${loc}, ${victim.name} triggers a thunderous iron spring-bar that crushes ${p.obj} instantly!`,
        involvedIds: [victim.id],
      });
      kill(victim, 'a Giant Parlor Mousetrap', null);
    } else {
      injure(victim, 'blunt', (part) => `crushed ${part} from a giant parlor mousetrap spring`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `GIANT MOUSETRAP SNAP! A concealed wooden mousetrap snaps shut in ${loc}, grazing ${victim.name} with a bone-rattling iron blow before ${p.subj} wrenches free!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  // 2. Shattered Glass-Ornament Field
  if (roll < 0.44) {
    if ((victim.int >= 2 || victim.dex >= 3) && rng() < 0.6) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `SHATTERED ORNAMENT FIELD: Glittering crimson-and-gold glass bauble shards blanket the floor of ${loc}, but ${victim.name} tiptoes safely across ribbon scraps without a scratch.`,
        involvedIds: [victim.id],
      });
    } else {
      injure(victim, 'claw_gash', (part) => `deep crimson glass-ornament laceration across ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `SHATTERED ORNAMENT FIELD! ${victim.name} slips across exploded silver glass baubles in ${loc}, slicing open ${p.poss} limbs on razor-thin holiday glass!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  // 3. Tinsel Snare Garland (drains Wind-Up Tension!)
  if (roll < 0.66) {
    if (victim.dex >= 3 && rng() < 0.58) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `TINSEL SNARE GARLAND: Coils of metallic silver garland whip loose from overhead in ${loc}, but ${victim.name} slashes free before they can foul ${p.poss} clockwork gears!`,
        involvedIds: [victim.id],
      });
    } else {
      bs.windUpTension = Math.max(15, (bs.windUpTension ?? 75) - 25);
      injure(victim, 'blunt', (part) => `wire-tinsel bruise across ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `TINSEL SNARE GARLAND! Glittering wire-core garland tangles around ${victim.name}’s boots and brass winding key in ${loc}, draining ${p.poss} mainspring down to ${Math.round(bs.windUpTension)}% as ${p.subj} tears loose!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  // 4. Boiling Caramel & Molten-Sugar Spill
  if (roll < 0.84) {
    if ((bs.nutSugarPlumWardTurns ?? 0) > 0 || (victim.dex >= 3 && rng() < 0.55)) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `BOILING CARAMEL SPILL: A gilded saucepan tips a steaming river of molten sugar across ${loc}, but ${victim.name} ${(bs.nutSugarPlumWardTurns ?? 0) > 0 ? 'glides safely behind the Sugar Plum Fairy’s Frost Ward' : 'vaults atop a marzipan block clear of the blistering glaze'}!`,
        involvedIds: [victim.id],
      });
    } else {
      injure(victim, 'burn', (part) => `blistering molten-caramel scald on ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `BOILING CARAMEL SPILL! Sticky molten caramel floods the floorboards of ${loc}, scalding ${victim.name} as ${p.subj} fights free of the hardening glaze!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  // 5. Spinning Toy-Top Ambush Zone
  if (victim.dex >= 3 && rng() < 0.6) {
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      locationId: victim.location,
      text: `SPINNING TOY-TOP BARRAGE: Hum-whistling tin spinning tops ricochet like cannonballs across ${loc}, but ${victim.name} times the swirl and leaps clean over their spinning rims!`,
      involvedIds: [victim.id],
    });
  } else {
    injure(victim, 'blunt', (part) => `whistling tin toy-top impact across ${p.poss} ${part}`);
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      locationId: victim.location,
      text: `SPINNING TOY-TOP BARRAGE! A colossal whistling tin spinning top caroms off a painted wooden block in ${loc} and slams squarely into ${victim.name}, sending ${p.obj} sprawling!`,
      involvedIds: [victim.id],
    });
  }
  return true;
}

// ============================================================================
// LIVE ARENA MAP OVERLAY & CLICKABLE ENTITY CARDS
// ============================================================================

export function buildNutcrackerMapOverlay(
  state: EngineState,
  bossCardBuilder: (
    entityName: string,
    location: LocationId | null | undefined,
    fallback: { id: string; colorHex: string; detail: string; icon: string }
  ) => BossEntitySnapshot
): BiomeMapOverlayState | undefined {
  if (!isNutcrackerBiome(state.config.arenaThemeId)) return undefined;
  const sys = state.biomeSystemState;
  const living = Object.values(state.tributes).filter((t) => t.alive);
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    if (!sectorOverlays[loc]!.badges.some((b) => b.label === label)) {
      sectorOverlays[loc]!.badges.push({ label, tone });
    }
  };

  const mkAlive = sys?.mouseKingAlive !== false;
  const mkMaxHp = sys?.mouseKingMaxHp ?? getMouseKingMaxHp(state);
  const mkHp = sys?.mouseKingHp ?? (mkAlive ? mkMaxHp : 0);
  const mkHeads = sys?.mouseKingHeadsRemaining ?? computeMouseKingHeads(mkHp, mkMaxHp);
  const mkEnraged = Boolean(sys?.mouseKingEnraged);
  const chime = sys?.nutClockChimePhase ?? 'Daylight Parlor';

  // 1. Seven-Headed Mouse King (Clickable Boss)
  if (mkAlive && sys?.mouseKingLocation) {
    const mkCard = bossCardBuilder('Seven-Headed Mouse King', sys.mouseKingLocation, {
      id: 'nutcracker_mouse_king',
      colorHex: mkEnraged ? '#EF4444' : '#C084FC',
      detail: `${mkHeads}/7 Heads · ${mkHp}/${mkMaxHp} HP`,
      icon: 'beast',
    });
    entities.push({
      id: 'nutcracker_mouse_king',
      name: mkEnraged ? 'Enraged Mouse King' : 'Seven-Headed Mouse King',
      location: sys.mouseKingLocation,
      colorHex: mkEnraged ? '#EF4444' : '#C084FC',
      icon: 'beast',
      detail: `${mkHeads}/7 Heads · ${mkHp}/${mkMaxHp} HP`,
      bossCard: mkCard,
    });
    pushBadge(sys.mouseKingLocation, mkEnraged ? 'MOUSE KING ENRAGED' : `Mouse King (${mkHeads} Heads)`, 'danger');
  }

  // 2. The Nutcracker Prince (Clickable Champion Ally)
  if (sys?.nutPrinceAlive !== false) {
    const princeLoc = sys?.nutPrinceLocation ?? 'cornucopia';
    const ally = sys?.nutPrinceAllyId ? state.tributes[sys.nutPrinceAllyId] : null;
    const princeCard = bossCardBuilder('The Nutcracker Prince', princeLoc, {
      id: 'nutcracker_prince',
      colorHex: '#E11D48',
      detail: ally?.alive ? `Allied with ${ally.name}` : sys?.nutPrinceRepaired ? 'Marching for Tin Regiment' : 'Awaiting Repair at Yuletide Tree',
      icon: 'army',
    });
    entities.push({
      id: 'nutcracker_prince',
      name: 'Nutcracker Prince',
      location: princeLoc,
      colorHex: '#E11D48',
      icon: 'army',
      detail: ally?.alive ? `Ally: ${ally.name}` : sys?.nutPrinceRepaired ? 'Awakened' : 'Unwound',
      bossCard: princeCard,
    });
    if (ally?.alive) {
      pushBadge(princeLoc, `Nutcracker Prince (${ally.name})`, 'info');
    }
  }

  // 3. Herr Drosselmeyer (Clickable Toymaker)
  const drossLoc = sys?.drosselmeyerLocation ?? 'cornucopia';
  const drossCard = bossCardBuilder('Herr Drosselmeyer', drossLoc, {
    id: 'nutcracker_drosselmeyer',
    colorHex: '#FBBF24',
    detail: 'Brass Wind-Up Keys & Clockwork Armory',
    icon: 'ghost',
  });
  entities.push({
    id: 'nutcracker_drosselmeyer',
    name: 'Herr Drosselmeyer',
    location: drossLoc,
    colorHex: '#FBBF24',
    icon: 'ghost',
    detail: 'Clockwork Workshop',
    bossCard: drossCard,
  });
  pushBadge(drossLoc, 'Drosselmeyer Workshop', 'warn');

  // 4. The Sugar Plum Fairy (Clickable Sweets Court)
  const fairyLoc = sys?.sugarPlumLocation ?? 'field';
  const fairyCard = bossCardBuilder('Sugar Plum Fairy', fairyLoc, {
    id: 'nutcracker_sugar_plum',
    colorHex: '#F472B6',
    detail: 'Frost-Sugar Ward & Land of Sweets',
    icon: 'ghost',
  });
  entities.push({
    id: 'nutcracker_sugar_plum',
    name: 'Sugar Plum Fairy',
    location: fairyLoc,
    colorHex: '#F472B6',
    icon: 'ghost',
    detail: 'Frost-Sugar Court',
    bossCard: fairyCard,
  });
  pushBadge(fairyLoc, 'Sugar Plum Court', 'magic');

  if (chime === 'Strike of Midnight') {
    pushBadge('cornucopia', 'GRANDFATHER CLOCK: XII', 'warn');
  }

  const avgTension =
    living.length > 0
      ? Math.round(
          living.reduce((sum, t) => sum + (t.biomeState?.windUpTension ?? 80), 0) / living.length
        )
      : 0;
  const overwoundCount = living.filter((t) => (t.biomeState?.nutOverwoundTurns ?? 0) > 0).length;
  const stalledCount = living.filter((t) => (t.biomeState?.windUpTension ?? 80) <= 25).length;
  const crownHolder = sys?.mouseKingCrownHolderId ? state.tributes[sys.mouseKingCrownHolderId] : null;

  const bannerTitle = mkAlive
    ? `${chime} · Seven-Headed Mouse King (${mkHeads}/7 Heads · ${mkHp}/${mkMaxHp} HP)`
    : `${chime} · Mouse King Slain by ${sys?.mouseKingSlayerName ?? 'Victor'}`;

  const bannerDetail = [
    `Avg Mainspring ${avgTension}%`,
    overwoundCount > 0 ? `${overwoundCount} Overwound` : null,
    stalledCount > 0 ? `${stalledCount} Stalled` : null,
    crownHolder?.alive ? `Mouse Crown: ${crownHolder.name}` : null,
    (sys?.claraSlipperSaves ?? 0) > 0 ? `Clara Slipper Saves: ${sys?.claraSlipperSaves}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    bannerTitle,
    bannerDetail,
    meterLabel: 'Arena Mainspring Tension',
    meterPct: avgTension,
    meterTone: avgTension <= 35 ? 'danger' : avgTension <= 60 ? 'warn' : 'ok',
    entities,
    sectorOverlays,
  };
}
