import {
  ARMORS,
  ArenaBiomeSystemState,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  BiomeUniqueItemBadge,
  EngineState,
  IllnessSubtype,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { isCriticallyIncapacitated } from './injuriesAndNeeds';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

function pron(t: TributeState): { subj: string; obj: string; poss: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her' };
  return { subj: 'they', obj: 'them', poss: 'their' };
}

export interface SpringfieldPhaseCallbacks {
  inflictWound: (
    t: TributeState,
    woundType: string,
    causeDesc: string,
    isBlunt?: boolean
  ) => void;
  inflictPoison: (t: TributeState, causeDesc: string) => void;
  inflictIllness: (t: TributeState, subtype: IllnessSubtype, causeDesc: string) => void;
  addSanityLoss: (t: TributeState, pts: number, causeDesc: string) => void;
  recordGood: (t: TributeState, label: string) => void;
  recordBad: (t: TributeState, label: string) => void;
  giveFood: (t: TributeState, lbs: number) => void;
  giveWater: (t: TributeState, gallons: number) => void;
}

export function ensureSpringfieldSys(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) {
    state.biomeSystemState = { initialized: true };
  }
  return state.biomeSystemState;
}

export function ensureSpringfieldTribute(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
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

export function maybeEquipBetterSpringfieldWeapon(t: TributeState, newWeaponId: string): boolean {
  if (!WEAPONS[newWeaponId]) return false;
  if (t.weaponId === newWeaponId) return false;
  if (getWeaponScoreForTribute(t, newWeaponId) > getWeaponScoreForTribute(t, t.weaponId)) {
    t.weaponId = newWeaponId;
    return true;
  }
  return false;
}

export function maybeEquipBetterSpringfieldArmor(t: TributeState, newArmorId: string): boolean {
  const nextArmor = ARMORS[newArmorId];
  if (!nextArmor) return false;
  const curTier = t.armorId ? ARMORS[t.armorId]?.tier ?? 0 : 0;
  if (nextArmor.tier > curTier) {
    t.armorId = newArmorId;
    return true;
  }
  return false;
}

export function hasSpringfieldRadProtection(t: TributeState): boolean {
  return t.armorId === 'simp_hazmat_suit' || t.armorId === 'simp_radioactive_suit';
}

export function initSpringfieldState(state: EngineState, rng: () => number): void {
  const sys = ensureSpringfieldSys(state);
  const meltdownMode = state.config.springfieldMeltdownTimer ?? 'standard';
  sys.springfieldMeltdownPct =
    meltdownMode === 'off'
      ? 0
      : meltdownMode === 'critical'
      ? 45 + Math.floor(rng() * 16)
      : 15 + Math.floor(rng() * 16); // 15..30%
  sys.springfieldMeltdownSurges = 0;
  sys.springfieldSideshowBobLoc = pick(ALL_LOCATIONS, rng);
  sys.springfieldSideshowBobTargetId = null;
  sys.springfieldBobCooldownPhases = 0;
  sys.springfieldRakeTrappedLocs = [];
  sys.springfieldJebediahStolen = false;
  sys.springfieldJebediahHolderId = null;
  sys.springfieldJebediahDroppedLoc = null;
  sys.springfieldKrustyDollSpawned = false;
  sys.springfieldKrustyDollHolderId = null;
  sys.springfieldTreehouseNightCount = 0;
}

export function getSpringfieldCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if (bs.mutation === 'three_eyes') bonus += 1.0;
  if (bs.mutation === 'glowing_skin') bonus += 1.5;
  if (bs.mutation === 'blinky_gills') bonus += t.location === 'lake' ? 1.5 : 0.4;
  if (bs.mutation === 'tomacco_frenzy' && (bs.springfieldTomaccoPhases ?? 0) > 0) bonus += 2.2;
  if ((bs.springfieldFlamingMoePhases ?? 0) > 0) bonus += 1.5;
  if ((bs.springfieldSquisheePhases ?? 0) > 0) bonus += 0.8;
  if ((bs.springfieldRakeStunPhases ?? 0) > 0) bonus -= 1.5;
  if (bs.springfieldKrustyDollMode === 'evil') bonus -= 0.6;
  if (bs.springfieldKrustyDollMode === 'good') bonus += 0.5;
  if (bs.springfieldFrinkGadget === 'cursed_frogurt') bonus -= 0.6;
  if (bs.springfieldSideshowBobVendetta) bonus -= 0.4;
  return bonus;
}

/** Pairwise combat modifier for attacker vs defender in Springfield. */
export function getSpringfieldMatchupBonus(
  attacker: TributeState,
  defender: TributeState
): number {
  let bonus = 0;
  const abs = attacker.biomeState;
  const dbs = defender.biomeState;
  if (dbs?.springfieldHasJebediahHead) bonus += 1.2;
  if (abs?.springfieldBurnsBribeTargetId === defender.id) bonus += 1.5;
  if (dbs?.springfieldSideshowBobVendetta) bonus += 0.7;
  if (dbs?.mutation === 'glowing_skin') bonus += 0.8; // Easy to spot glowing in the dark!
  if (abs?.mutation === 'three_eyes') bonus += 0.4;
  return bonus;
}

/** Stealth delta applied in Springfield ambush / spot calculations. Positive = stealthier/harder to ambush. */
export function getSpringfieldStealthDelta(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let delta = 0;
  if (bs.mutation === 'glowing_skin') delta -= 0.18;
  if (bs.mutation === 'three_eyes') delta += 0.14;
  if (bs.springfieldSideshowBobVendetta) delta -= 0.1;
  if (bs.springfieldFrinkGadget === 'auto_dialer') delta += 0.1;
  if (bs.springfieldHasJebediahHead) delta -= 0.08;
  return delta;
}

/** Escape agility bonus (for fleeing combat or events). */
export function getSpringfieldEscapeBonus(t: TributeState): number {
  const bs = t.biomeState;
  let bonus = 0;
  if (t.weaponId === 'simp_bart_skateboard') bonus += 0.12;
  if (bs?.springfieldFrinkGadget === 'hover_scooter') bonus += 0.15;
  if ((bs?.springfieldSquisheePhases ?? 0) > 0) bonus += 0.08;
  if (bs?.mutation === 'blinky_gills' && t.location === 'lake') bonus += 0.25;
  if ((bs?.springfieldRakeStunPhases ?? 0) > 0) bonus -= 0.15;
  return bonus;
}

/** Toxic melee effect for glowing_skin mutation in melee PvP exchanges (offense or close-range contact). */
export function trySpringfieldToxicMelee(
  state: EngineState,
  attacker: TributeState,
  defender: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  inflictPoison: (victim: TributeState, causeDesc: string) => void
): boolean {
  if (state.config.arenaThemeId !== 'springfield') return false;
  if (!attacker.alive || !defender.alive) return false;
  const w = WEAPONS[attacker.weaponId] || WEAPONS.fists;
  if (w.style !== 'melee' && w.style !== 'unarmed') return false;

  const attackerGlows = attacker.biomeState?.mutation === 'glowing_skin';
  const defenderGlows = defender.biomeState?.mutation === 'glowing_skin';
  if (!attackerGlows && !defenderGlows) return false;

  const radSource = attackerGlows ? attacker : defender;
  const target = attackerGlows ? defender : attacker;
  if (target.biomeState?.mutation === 'glowing_skin') return false;

  const alreadyPoisoned = target.criticalInjuries.some((ci) => ci.kind === 'poison');
  if (alreadyPoisoned) return false;
  if (rng() > 0.65) return false;

  if (hasSpringfieldRadProtection(target)) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `${radSource.name}’s glowing radioactive skin crackles against ${target.name} in close combat, but ${target.name}’s ${ARMORS[target.armorId!]?.name ?? 'protective suit'} blocks the fallout!`,
      involvedIds: [radSource.id, target.id],
    });
    return false;
  }

  inflictPoison(target, `${radSource.name}’s toxic radioactive skin`);
  logs.push({
    id: makeEntryId(),
    category: 'combat',
    text: attackerGlows
      ? `RADIOACTIVE MELEE: ${radSource.name}’s glowing neon-green skin sears ${target.name} at close range, inflicting Sector 7G radiation poisoning!`
      : `RADIOACTIVE MELEE: Clashing at close quarters with the glowing ${radSource.name}, ${target.name} absorbs a blistering dose of Sector 7G radiation poisoning!`,
    involvedIds: [radSource.id, target.id],
  });
  return true;
}

export function getMeltdownTierLabel(pct: number): string {
  if (pct >= 85) return 'CRITICAL MELTDOWN';
  if (pct >= 65) return 'Core Warning';
  if (pct >= 40) return 'Overheating';
  return 'Nominal (Mostly)';
}

function getOtherLocation(cur: LocationId, rng: () => number): LocationId {
  const others = ALL_LOCATIONS.filter((l) => l !== cur);
  return pick(others, rng);
}

export function processSpringfieldPhaseMechanics(
  state: EngineState,
  phase: 'day' | 'night',
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  cb: SpringfieldPhaseCallbacks
): void {
  if (state.config.arenaThemeId !== 'springfield') return;
  const sys = ensureSpringfieldSys(state);
  if (sys.springfieldMeltdownPct === undefined) {
    initSpringfieldState(state, rng);
  }
  const living = getLiving(state);
  if (living.length <= 1) return;

  // -------------------------------------------------------------------------
  // A. Tick down temporary effects, relics, and stale references
  // -------------------------------------------------------------------------
  if (sys.springfieldJebediahHolderId) {
    const holder = state.tributes[sys.springfieldJebediahHolderId];
    if (!holder || !holder.alive) {
      sys.springfieldJebediahHolderId = null;
    }
  }
  if (sys.springfieldKrustyDollHolderId) {
    const holder = state.tributes[sys.springfieldKrustyDollHolderId];
    if (!holder || !holder.alive) {
      sys.springfieldKrustyDollHolderId = null;
    }
  }
  if (sys.springfieldSideshowBobTargetId) {
    const bt = state.tributes[sys.springfieldSideshowBobTargetId];
    if (!bt || !bt.alive) {
      sys.springfieldSideshowBobTargetId = null;
    }
  }
  if ((sys.springfieldBobCooldownPhases ?? 0) > 0) {
    sys.springfieldBobCooldownPhases = Math.max(0, (sys.springfieldBobCooldownPhases ?? 0) - 1);
  }

  for (const t of living) {
    const bs = t.biomeState;
    if (!bs) continue;
    const tp = pron(t);
    if ((bs.springfieldFlamingMoePhases ?? 0) > 0) {
      bs.springfieldFlamingMoePhases = Math.max(0, (bs.springfieldFlamingMoePhases ?? 0) - 1);
    }
    if ((bs.springfieldSquisheePhases ?? 0) > 0) {
      bs.springfieldSquisheePhases = Math.max(0, (bs.springfieldSquisheePhases ?? 0) - 1);
    }
    if ((bs.springfieldRakeStunPhases ?? 0) > 0) {
      bs.springfieldRakeStunPhases = Math.max(0, (bs.springfieldRakeStunPhases ?? 0) - 1);
    }
    if ((bs.springfieldTomaccoPhases ?? 0) > 0) {
      bs.springfieldTomaccoPhases = Math.max(0, (bs.springfieldTomaccoPhases ?? 0) - 1);
      if (bs.springfieldTomaccoPhases === 0 && bs.mutation === 'tomacco_frenzy') {
        bs.mutation = undefined;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `The jittery Tomacco cravings finally fade from ${t.name}’s system, leaving ${tp.obj} exhausted but clear-headed.`,
          involvedIds: [t.id],
        });
      } else if (rng() < 0.4) {
        cb.addSanityLoss(t, 1, 'jittery Tomacco withdrawal');
      }
    }
    if (bs.springfieldBurnsBribeTargetId) {
      const target = state.tributes[bs.springfieldBurnsBribeTargetId];
      if (!target || !target.alive) {
        bs.springfieldBurnsBribeTargetId = null;
      }
    }
    if (bs.springfieldHasJebediahHead) {
      t.donationFund = (t.donationFund ?? 0) + 8;
    }
    if (bs.springfieldFrinkGadget === 'cursed_frogurt' && rng() < 0.35) {
      cb.addSanityLoss(t, 1, 'cursed Springfield Frogurt');
      bs.springfieldFrinkGadget = null;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `“The toppings contain potassium benzoate.” ${t.name}’s Cursed Frogurt finally hits ${tp.poss} stomach—that’s bad.`,
        involvedIds: [t.id],
      });
    }
  }

  // -------------------------------------------------------------------------
  // B. Sector 7G Meltdown Meter (0..100%)
  // -------------------------------------------------------------------------
  const meltdownMode = state.config.springfieldMeltdownTimer ?? 'standard';
  const atPlant = living.filter((t) => t.location === 'field');
  if (meltdownMode === 'off') {
    sys.springfieldMeltdownPct = 0;
  } else {
    const baseHeat =
      meltdownMode === 'critical'
        ? 14 + Math.floor(rng() * 10) + (atPlant.length > 0 ? 6 : 0)
        : 6 + Math.floor(rng() * 6) + (atPlant.length > 0 ? 3 : 0);
    sys.springfieldMeltdownPct = Math.min(100, (sys.springfieldMeltdownPct ?? 20) + baseHeat);

    // Tributes at the Nuclear Plant can vent or sabotage Sector 7G before it hits 100%
    if (atPlant.length > 0 && sys.springfieldMeltdownPct < 100) {
      const activeAtPlant = atPlant.filter((t) => !isCriticallyIncapacitated(state, t));
      if (activeAtPlant.length > 0) {
        const actor = pick(activeAtPlant, rng);
        const wantsVent =
          sys.springfieldMeltdownPct >= 45 &&
          (actor.int >= 2 || actor.morality === 'good') &&
          rng() < 0.42;
        const wantsSabotage =
          !wantsVent &&
          sys.springfieldMeltdownPct >= 30 &&
          (actor.morality === 'evil' || (actor.morality === 'neutral' && actor.courage === 'brave')) &&
          rng() < 0.28;

        if (wantsVent) {
          const drop = 22 + Math.floor(rng() * 11);
          sys.springfieldMeltdownPct = Math.max(10, sys.springfieldMeltdownPct - drop);
          actor.donationFund = (actor.donationFund ?? 0) + 15;
          cb.recordGood(actor, 'Vented overheating Sector 7G reactor');
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SECTOR 7G EMERGENCY VENT: Spotting a blinking red “MELTDOWN” console (and a half-eaten pink donut on the keyboard), ${actor.name} slams the manual vent lever at the Nuclear Power Plant—dropping core heat to ${sys.springfieldMeltdownPct}% and earning +15 sponsor funds!`,
            involvedIds: [actor.id],
          });
        } else if (wantsSabotage) {
          const spike = 22 + Math.floor(rng() * 9);
          sys.springfieldMeltdownPct = Math.min(100, sys.springfieldMeltdownPct + spike);
          const fleeLoc = getOtherLocation('field', rng);
          actor.location = fleeLoc;
          cb.recordBad(actor, 'Sabotaged Sector 7G cooling console');
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `SECTOR 7G SABOTAGE: ${actor.name} jams a crowbar into the Sector 7G cooling console—spiking reactor heat to ${sys.springfieldMeltdownPct}%—before sprinting toward ${locLabel(state, fleeLoc)}!`,
            involvedIds: [actor.id],
          });
        }
      }
    }
  }

  // Trigger Sector 7G Fallout Surge if meter hits 100%
  if (meltdownMode !== 'off' && (sys.springfieldMeltdownPct ?? 0) >= 100) {
    sys.springfieldMeltdownPct = meltdownMode === 'critical' ? 40 : 24;
    sys.springfieldMeltdownSurges = (sys.springfieldMeltdownSurges ?? 0) + 1;
    const exposed = living.filter((t) => t.location === 'field' || t.location === 'lake');
    const affectedIds = exposed.map((t) => t.id);
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      text: `SECTOR 7G FALLOUT SURGE! Klaxons blare across Springfield as the Nuclear Power Plant vents a blinding green plume across the cooling towers and Lake Springfield!`,
      involvedIds: affectedIds,
    });
    for (const t of exposed) {
      const tp = pron(t);
      if (hasSpringfieldRadProtection(t)) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `${t.name} seals ${tp.poss} ${ARMORS[t.armorId!]?.name ?? 'Hazmat Suit'} visor and walks straight through the glowing Sector 7G fallout completely unharmed!`,
          involvedIds: [t.id],
        });
        continue;
      }
      const bs = ensureSpringfieldTribute(t);
      if (!bs.mutation && rng() < 0.65) {
        const mut =
          t.location === 'lake'
            ? rng() < 0.55
              ? 'blinky_gills'
              : 'three_eyes'
            : rng() < 0.5
            ? 'glowing_skin'
            : 'three_eyes';
        bs.mutation = mut;
        const mutDesc =
          mut === 'blinky_gills'
            ? 'shimmering Blinky gills (Lake Springfield water/sludge immunity & faster shoreline escapes)'
            : mut === 'three_eyes'
            ? 'a blinking third eye (anti-ambush vision & +1.0 combat perception)'
            : 'neon-green radioactive glowing skin (-stealth, toxic melee strikes, +1.5 combat)';
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `SECTOR 7G MUTATION: Bathed in green fallout at ${locLabel(state, t.location)}, ${t.name} mutates—developing ${mutDesc}!`,
          involvedIds: [t.id],
        });
      } else if (rng() < 0.55 && !t.criticalInjuries.some((ci) => ci.kind === 'poison')) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `${t.name} inhales glowing Sector 7G vapor during the surge and suffers radiation poisoning!`,
          involvedIds: [t.id],
        });
        cb.inflictPoison(t, 'Sector 7G radioactive fallout surge');
      } else {
        const escapeLoc = getOtherLocation(t.location, rng);
        t.location = escapeLoc;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          text: `Coughing through the neon haze, ${t.name} bolts out of the fallout zone toward ${locLabel(state, escapeLoc)}!`,
          involvedIds: [t.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // C. Location-Tied Radiation & Tomacco Mutations (strictly location-aware!)
  // -------------------------------------------------------------------------
  const radZoneUnmutated = living.filter(
    (t) =>
      (t.location === 'field' || t.location === 'lake') &&
      !t.biomeState?.mutation &&
      !hasSpringfieldRadProtection(t)
  );
  if (radZoneUnmutated.length > 0 && rng() < 0.16) {
    const t = pick(radZoneUnmutated, rng);
    const tp = pron(t);
    const bs = ensureSpringfieldTribute(t);
    const mut =
      t.location === 'lake'
        ? rng() < 0.58
          ? 'blinky_gills'
          : 'three_eyes'
        : rng() < 0.5
        ? 'three_eyes'
        : 'glowing_skin';
    bs.mutation = mut;
    const desc =
      mut === 'blinky_gills'
        ? 'iridescent Blinky gills (Lake Springfield sludge/water immunity & lake combat edge)'
        : mut === 'three_eyes'
        ? 'a third Blinky-style eye (spotting ambushes early & +1.0 combat)'
        : 'neon-green glowing skin (terrible stealth, toxic melee strikes, +1.5 combat)';
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      text: `SPRINGFIELD RADIATION: Lingering near ${locLabel(state, t.location)}’s leaking drums mutates ${t.name}—${tp.subj} ${tp.subj === 'they' ? 'grow' : 'grows'} ${desc}!`,
      involvedIds: [t.id],
    });
  }

  // Rare Tomacco patch nibble in Gorge or Plant fields
  const tomaccoCandidates = living.filter(
    (t) =>
      (t.location === 'forest' || t.location === 'field') &&
      !t.biomeState?.mutation &&
      !isCriticallyIncapacitated(state, t)
  );
  if (tomaccoCandidates.length > 0 && rng() < 0.14) {
    const t = pick(tomaccoCandidates, rng);
    const bs = ensureSpringfieldTribute(t);
    bs.mutation = 'tomacco_frenzy';
    bs.springfieldTomaccoPhases = 3;
    cb.giveFood(t, 1);
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      text: `TOMACCO FRENZY: ${t.name} bites into a bizarre hybrid Tomacco plant near ${locLabel(state, t.location)}—“It tastes like grandma, and I want more!” ${t.name} enters a jittery Tomacco Frenzy (+2.2 combat for 3 phases, but sanity frays)!`,
      involvedIds: [t.id],
    });
  }

  // -------------------------------------------------------------------------
  // D. Sideshow Bob's Patrol, Rake-Field & Vendetta
  // -------------------------------------------------------------------------
  const prevBobLoc = sys.springfieldSideshowBobLoc ?? 'cornucopia';
  const nextBobLoc = getOtherLocation(prevBobLoc, rng);
  sys.springfieldSideshowBobLoc = nextBobLoc;
  const rakes = sys.springfieldRakeTrappedLocs ?? [];
  if (!rakes.includes(nextBobLoc)) {
    rakes.push(nextBobLoc);
    while (rakes.length > 2) rakes.shift();
  }
  sys.springfieldRakeTrappedLocs = rakes;

  // Check if someone steps on a hidden garden rake!
  const rakeVictims = living.filter(
    (t) =>
      rakes.includes(t.location) &&
      !isCriticallyIncapacitated(state, t) &&
      (t.biomeState?.springfieldRakeStunPhases ?? 0) === 0
  );
  if (rakeVictims.length > 0 && rng() < 0.36) {
    const victim = pick(rakeVictims, rng);
    const dodgeChance =
      0.15 +
      victim.int * 0.08 +
      victim.dex * 0.05 +
      (victim.biomeState?.mutation === 'three_eyes' ? 0.25 : 0);
    if (rng() < dodgeChance) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `RAKE TRAP DODGED: ${victim.name} spots one of Sideshow Bob’s camouflaged garden rakes in ${locLabel(state, victim.location)} and sidesteps it cleanly.`,
        involvedIds: [victim.id],
      });
    } else {
      const vbs = ensureSpringfieldTribute(victim);
      vbs.springfieldRakeStunPhases = 1;
      cb.addSanityLoss(victim, 1, "Sideshow Bob's rake-field");
      const hardHit = rng() < 0.35;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: hardHit
          ? `THWACK! “Nghhhrrrgh...” ${victim.name} steps straight onto a hidden garden rake in ${locLabel(state, victim.location)}—catching the wooden handle right in the face for a blunt head wound and dizzy stun!`
          : `THWACK! “Nghhhrrrgh...” ${victim.name} steps squarely onto one of Sideshow Bob’s hidden garden rakes in ${locLabel(state, victim.location)}—staggering dazed (-1.5 combat this phase) and rattled!`,
        involvedIds: [victim.id],
      });
      if (hardHit) {
        cb.inflictWound(victim, 'blunt rake concussion', "Sideshow Bob's garden rake", true);
      }
    }
  }

  // Sideshow Bob Vendetta selection or confrontation
  if (
    !sys.springfieldSideshowBobTargetId &&
    (sys.springfieldBobCooldownPhases ?? 0) === 0 &&
    state.dayNumber >= 2 &&
    rng() < 0.30
  ) {
    const aliveNow = getLiving(state);
    const ranked = [...aliveNow].sort(
      (a, b) =>
        b.int +
        b.cha * 0.5 +
        (b.morality === 'good' ? 1.5 : 0) -
        (a.int + a.cha * 0.5 + (a.morality === 'good' ? 1.5 : 0))
    );
    const topPool = ranked.slice(0, Math.min(3, ranked.length));
    const target = topPool.length > 0 ? pick(topPool, rng) : null;
    if (target) {
      sys.springfieldSideshowBobTargetId = target.id;
      ensureSpringfieldTribute(target).springfieldSideshowBobVendetta = true;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `SIDESHOW BOB VENDETTA: From the shadows of ${locLabel(state, nextBobLoc)}, Sideshow Bob recites Gilbert & Sullivan and declares a theatrical vendetta against ${target.name}—leaving ${target.name} marked for ambushes!`,
        involvedIds: [target.id],
      });
    }
  } else if (sys.springfieldSideshowBobTargetId) {
    const target = state.tributes[sys.springfieldSideshowBobTargetId];
    if (target && target.alive && target.location === nextBobLoc) {
      const outsmartRoll =
        0.18 +
        target.int * 0.09 +
        target.dex * 0.05 +
        (target.biomeState?.mutation === 'three_eyes' ? 0.12 : 0);
      if (rng() < outsmartRoll) {
        ensureSpringfieldTribute(target).springfieldSideshowBobVendetta = false;
        sys.springfieldSideshowBobTargetId = null;
        sys.springfieldBobCooldownPhases = 2 + Math.floor(rng() * 2);
        target.donationFund = (target.donationFund ?? 0) + 15;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `SIDESHOW BOB OUTSMARTED! Cornered by Sideshow Bob in ${locLabel(state, nextBobLoc)}, ${target.name} lures Bob into singing the entire score of H.M.S. Pinafore—and straight into his own rake pile! Vendetta cleared (+15 sponsor funds)!`,
          involvedIds: [target.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `SIDESHOW BOB AMBUSH: Sideshow Bob lunges from behind a hedge in ${locLabel(state, nextBobLoc)}, slashing ${target.name} before cackling into the mist!`,
          involvedIds: [target.id],
        });
        cb.inflictWound(target, 'machete slash', 'Sideshow Bob', false);
      }
    }
  }

  // -------------------------------------------------------------------------
  // E. Iconic Springfield Landmark Stops (Town Square priority + Outer Sectors)
  // -------------------------------------------------------------------------
  const landmarkActors = getLiving(state).filter((t) => !isCriticallyIncapacitated(state, t));

  // E1. Dedicated Town Square (cornucopia) landmark check so Moe's / Kwik-E-Mart / Flanders / Jebediah Head shine
  const townActors = landmarkActors.filter((t) => t.location === 'cornucopia');
  let usedTownActorId: string | null = null;
  if (townActors.length > 0 && rng() < 0.72) {
    const actor = pick(townActors, rng);
    usedTownActorId = actor.id;
    const ap = pron(actor);
    const bs = ensureSpringfieldTribute(actor);

    if (!sys.springfieldJebediahStolen && rng() < 0.45) {
      sys.springfieldJebediahStolen = true;
      sys.springfieldJebediahHolderId = actor.id;
      sys.springfieldJebediahDroppedLoc = null;
      bs.springfieldHasJebediahHead = true;
      actor.donationFund = (actor.donationFund ?? 0) + 20;
      cb.recordBad(actor, 'Sawed off Jebediah Springfield’s Bronze Head');
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `JEBEDIAH’S BRONZE HEAD STOLEN! ${actor.name} saws the famous bronze head straight off the Jebediah Springfield statue in Town Square—earning +20 sponsor funds (plus +8/phase) while painting a massive target on ${ap.poss} back!`,
        involvedIds: [actor.id],
      });
    } else if (
      sys.springfieldJebediahDroppedLoc === 'cornucopia' &&
      !sys.springfieldJebediahHolderId &&
      rng() < 0.65
    ) {
      sys.springfieldJebediahHolderId = actor.id;
      sys.springfieldJebediahDroppedLoc = null;
      bs.springfieldHasJebediahHead = true;
      actor.donationFund = (actor.donationFund ?? 0) + 12;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `JEBEDIAH’S BRONZE HEAD RECOVERED! Spotting the famous bronze head glinting amid the Town Square cobblestones, ${actor.name} hoists it into ${ap.poss} pack (+12 sponsor funds & +8/phase, but a massive target)!`,
        involvedIds: [actor.id],
      });
    } else {
      const stopRoll = rng();
      if (stopRoll < 0.34) {
        // Moe's Tavern
        if (rng() < 0.68) {
          bs.springfieldFlamingMoePhases = 2;
          const burnRisk = rng() < 0.14;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: burnRisk
              ? `MOE’S TAVERN: ${actor.name} mixes a purple-flaming Flaming Moe behind the counter—gaining fiery courage (+1.5 combat for 2 phases) despite singeing ${ap.poss} fingers!`
              : `MOE’S TAVERN: ${actor.name} downs a blazing Flaming Moe behind Moe’s bar—surging with chaotic tavern courage (+1.5 combat for 2 phases)!`,
            involvedIds: [actor.id],
          });
          if (burnRisk) {
            cb.inflictWound(actor, 'flaming cocktail burn', 'Flaming Moe splash', false);
          }
        } else {
          const upgraded = maybeEquipBetterSpringfieldWeapon(actor, 'simp_moe_shotgun');
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: upgraded
              ? `MOE’S TAVERN: Breaking up a dusty barroom scuffle behind the pickled eggs, ${actor.name} grabs Moe’s Double-Barrel shotgun from beneath the bar!`
              : `MOE’S TAVERN: ${actor.name} ducks behind Moe’s bar during a flying barstool scuffle, pocketing a jar of pickled eggs (+2 lbs food).`,
            involvedIds: [actor.id],
          });
          if (!upgraded) cb.giveFood(actor, 2);
        }
      } else if (stopRoll < 0.67) {
        // Kwik-E-Mart
        if (rng() < 0.56) {
          cb.giveWater(actor, 1.0);
          bs.springfieldSquisheePhases = 2;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `KWIK-E-MART: ${actor.name} chugs an All-Syrup Super Squishee straight from the dispenser—suffering a glorious 3-second brain-freeze before surging with sugar-fueled speed (+1 gal water, +0.8 combat & faster escapes for 2 phases)!`,
            involvedIds: [actor.id],
          });
        } else if (rng() < 0.62) {
          cb.giveFood(actor, 3);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `KWIK-E-MART: Gambling on the suspiciously ancient roller-grill hot dogs (and a pink-frosted Lard Lad donut), ${actor.name} lucks out with a surprisingly edible haul (+3 lbs food)!`,
            involvedIds: [actor.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `KWIK-E-MART GAMBLE: ${actor.name} eats a 1994 roller-grill hot dog from the Kwik-E-Mart and immediately regrets it—contracting foodborne illness!`,
            involvedIds: [actor.id],
          });
          cb.inflictIllness(actor, 'foodborne illness', 'expired Kwik-E-Mart roller-grill hot dog');
        }
      } else {
        // Ned Flanders' Bomb Shelter
        if (actor.morality === 'evil' && rng() < 0.7) {
          cb.giveFood(actor, 3);
          cb.giveWater(actor, 1.0);
          cb.recordBad(actor, 'Raided Ned Flanders’s Bomb Shelter');
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `FLANDERS’S BOMB SHELTER: Mutters of “Stupid Flanders...” echo as ${actor.name} pries open Ned’s neatly labeled emergency pantry, hauling off +3 lbs food and +1 gal water!`,
            involvedIds: [actor.id],
          });
        } else {
          cb.giveWater(actor, 1.0);
          cb.giveFood(actor, 1);
          const unbandaged = actor.criticalInjuries.find((ci) => ci.kind === 'wound' && !ci.isBandaged);
          if (unbandaged) unbandaged.isBandaged = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: unbandaged
              ? `FLANDERS’S BOMB SHELTER: “Hi-diddly-ho, neighborino!” Inside Ned’s spotless shelter, ${actor.name} drinks hot cocoa with extra marshmallows (+1 lb food, +1 gal water) and neatly bandages ${ap.poss} wounds!`
              : `FLANDERS’S BOMB SHELTER: “Hi-diddly-ho, neighborino!” ${actor.name} takes refuge in Ned’s stocked shelter, sharing warm cocoa and emergency rations (+1 lb food, +1 gal water)!`,
            involvedIds: [actor.id],
          });
        }
      }
    }
  }

  // E2. Outer-sector landmark stop (Power Plant, Springfield Gorge, Lake Springfield)
  const outerActors = getLiving(state).filter(
    (t) =>
      t.location !== 'cornucopia' &&
      t.id !== usedTownActorId &&
      !isCriticallyIncapacitated(state, t)
  );
  if (outerActors.length > 0 && rng() < 0.74) {
    const actor = pick(outerActors, rng);
    const ap = pron(actor);
    const bs = ensureSpringfieldTribute(actor);

    if (
      sys.springfieldJebediahDroppedLoc === actor.location &&
      !sys.springfieldJebediahHolderId &&
      rng() < 0.65
    ) {
      sys.springfieldJebediahHolderId = actor.id;
      sys.springfieldJebediahDroppedLoc = null;
      bs.springfieldHasJebediahHead = true;
      actor.donationFund = (actor.donationFund ?? 0) + 12;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `JEBEDIAH’S BRONZE HEAD RECOVERED! Exploring ${locLabel(state, actor.location)}, ${actor.name} stumbles across the abandoned Bronze Head of Jebediah Springfield and claims it (+12 sponsor funds & +8/phase, drawing rivals)!`,
        involvedIds: [actor.id],
      });
    } else if (actor.location === 'field') {
      const aliveNow = getLiving(state);
      const rivals = aliveNow.filter(
        (o) => o.id !== actor.id && (!actor.teamId || o.teamId !== actor.teamId)
      );
      if (
        (actor.morality === 'evil' || actor.cha >= 3) &&
        rivals.length > 0 &&
        !bs.springfieldBurnsBribeTargetId &&
        rng() < 0.55
      ) {
        const sameSectorRivals = rivals.filter((o) => o.location === actor.location);
        const mark = sameSectorRivals.length > 0 ? pick(sameSectorRivals, rng) : pick(rivals, rng);
        bs.springfieldBurnsBribeTargetId = mark.id;
        actor.donationFund = (actor.donationFund ?? 0) + 25;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `MR. BURNS’S BRIBE: “Excellent...” Mr. Burns slides +25 sponsor funds through the executive mail chute to ${actor.name}, offering another +25 if ${actor.name} eliminates ${mark.name} (+1.5 combat vs ${mark.name})!`,
          involvedIds: [actor.id, mark.id],
        });
      } else {
        const escapeRoll = 0.25 + actor.dex * 0.15 + getSpringfieldEscapeBonus(actor);
        if (rng() < escapeRoll) {
          const fleeLoc = getOtherLocation('field', rng);
          actor.location = fleeLoc;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `“SMITHERS, RELEASE THE HOUNDS!” Snarling Dobermans burst out of the Nuclear Plant gates—${actor.name} vaults a chain-link fence and escapes to ${locLabel(state, fleeLoc)}!`,
            involvedIds: [actor.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `“SMITHERS, RELEASE THE HOUNDS!” Mr. Burns’s feral attack hounds corner ${actor.name} outside Sector 7G, tearing a painful bite wound before ${actor.name} scrambles atop a cooling pipe!`,
            involvedIds: [actor.id],
          });
          cb.inflictWound(actor, 'hound bite', "Mr. Burns's attack hounds", false);
        }
      }
    } else if (actor.location === 'forest') {
      if (rng() < 0.5) {
        // Springfield Gorge Jump
        const hasBoard = actor.weaponId === 'simp_bart_skateboard';
        const jumpRoll = 0.22 + actor.dex * 0.16 + (hasBoard ? 0.25 : 0);
        if (rng() < jumpRoll) {
          const landLoc = getOtherLocation('forest', rng);
          actor.location = landLoc;
          actor.donationFund = (actor.donationFund ?? 0) + 20;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SPRINGFIELD GORGE JUMP! Launching off the canyon ramp${hasBoard ? ' on Bart’s Thrasher Skateboard' : ''}, ${actor.name} clears Springfield Gorge in one legendary arc—landing in ${locLabel(state, landLoc)} as sponsors roar (+20 funds)!`,
            involvedIds: [actor.id],
          });
        } else {
          cb.addSanityLoss(actor, 1, 'tumbling down Springfield Gorge twice');
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `D’OH! Attempting the Springfield Gorge jump, ${actor.name} stalls mid-air, bounces off every rock ledge on the way down—and somehow rolls back down a second time for a blunt tumble injury!`,
            involvedIds: [actor.id],
          });
          cb.inflictWound(actor, 'canyon tumble bruise', 'Springfield Gorge cliffside', true);
        }
      } else {
        // Groundskeeper Willie's Shack / Tire Fire Salvage
        const willieRoll = rng();
        if (willieRoll < 0.42 && maybeEquipBetterSpringfieldWeapon(actor, 'simp_willie_scythe')) {
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `GROUNDSKEEPER WILLIE’S SHACK: Slipping past a furious Scottish rant near Springfield Gorge, ${actor.name} snatches Groundskeeper Willie’s Rake & Scythe from the toolshed!`,
            involvedIds: [actor.id],
          });
        } else if (willieRoll < 0.78) {
          cb.giveFood(actor, 2);
          cb.giveWater(actor, 0.75);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `GROUNDSKEEPER WILLIE’S SHACK: Rummaging through Willie’s corrugated shack beside the Tire Fire smoke, ${actor.name} salvages tinned haggis and emergency jugs (+2 lbs food, +0.75 gal water)!`,
            involvedIds: [actor.id],
          });
        } else {
          const upgraded = maybeEquipBetterSpringfieldWeapon(actor, 'simp_bart_skateboard');
          if (upgraded) {
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `TIRE FIRE SALVAGE: Sifting through junk dumped at the edge of the Tire Fire, ${actor.name} pulls out Bart’s neon-green Thrasher Skateboard intact!`,
              involvedIds: [actor.id],
            });
          } else {
            actor.donationFund = (actor.donationFund ?? 0) + 12;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `TIRE FIRE SALVAGE: Braving thick black smoke above Springfield Gorge, ${actor.name} pulls a pristine box of Krusty-brand collectibles from the rubble—charming sponsors for +12 funds!`,
              involvedIds: [actor.id],
            });
          }
        }
      }
    } else if (actor.location === 'lake') {
      const lakeRoll = rng();
      if (lakeRoll < 0.38) {
        if (rng() < 0.55 && !hasSpringfieldRadProtection(actor)) {
          const upgraded = maybeEquipBetterSpringfieldArmor(actor, 'simp_hazmat_suit');
          if (upgraded) {
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `LAKE SPRINGFIELD CACHE: Salvaging an EPA quarantine crate washed up at Blinky’s Cove, ${actor.name} suits up in a yellow Springfield Nuclear Hazmat Suit (radiation & meltdown protected)!`,
              involvedIds: [actor.id],
            });
          } else {
            cb.giveFood(actor, 2);
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `BLINKY’S COVE: ${actor.name} nets a pair of glowing three-eyed Blinky fish along Lake Springfield (+2 lbs food—slightly tangy!).`,
              involvedIds: [actor.id],
            });
          }
        } else {
          cb.giveFood(actor, 2);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `BLINKY’S COVE: ${actor.name} nets glowing three-eyed Blinky fish along Lake Springfield (+2 lbs food).`,
            involvedIds: [actor.id],
          });
        }
      } else if (lakeRoll < 0.70) {
        // Itchy & Scratchy Land Ticket Booth
        const parkRoll = rng();
        if (parkRoll < 0.44 && maybeEquipBetterSpringfieldWeapon(actor, 'simp_itchy_mallet')) {
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `ITCHY & SCRATCHY LAND BOOTH: Cracking open a prize crate at the lakefront ferry pier, ${actor.name} arms ${ap.obj}self with an oversized Itchy & Scratchy Giant Mallet!`,
            involvedIds: [actor.id],
          });
        } else if (parkRoll < 0.78) {
          actor.donationFund = (actor.donationFund ?? 0) + 14;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `ITCHY & SCRATCHY LAND BOOTH: “We are out of Bort license plates!” ${actor.name} scavenges a gleaming souvenir Bort plate from the ferry gift booth, delighting Capitol sponsors (+14 funds)!`,
            involvedIds: [actor.id],
          });
        } else {
          const fleeLoc = getOtherLocation('lake', rng);
          actor.location = fleeLoc;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `ITCHY & SCRATCHY LAND BOOTH: A sparking Scratchy-Bot lurches awake behind the turnstiles—${actor.name} flashes a disposable camera to short-circuit it and sprints to ${locLabel(state, fleeLoc)}!`,
            involvedIds: [actor.id],
          });
        }
      } else {
        // The Frying Dutchman Dock
        cb.giveFood(actor, 2);
        cb.giveWater(actor, 1.0);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `THE FRYING DUTCHMAN DOCK: “Yarr! Tis no man, tis a remorseless eating machine!” Raiding the Sea Captain’s lakeside galley crates, ${actor.name} hauls off fried seafood and fresh water (+2 lbs food, +1 gal water)!`,
          involvedIds: [actor.id],
        });
      }
    }
  }

  // Professor Frink's Lab Gadget Drop (24% chance anywhere)
  if (landmarkActors.length > 0 && rng() < 0.24) {
    const actor = pick(landmarkActors, rng);
    const bs = ensureSpringfieldTribute(actor);
    const gadgetRoll = rng();
    if (gadgetRoll < 0.28 && maybeEquipBetterSpringfieldWeapon(actor, 'simp_frink_ray')) {
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `PROFESSOR FRINK’S LAB: “Good glavin!” ${actor.name} salvages Professor Frink’s Freeze-Shrink Ray from an abandoned science van!`,
        involvedIds: [actor.id],
      });
    } else if (gadgetRoll < 0.56) {
      bs.springfieldFrinkGadget = 'auto_dialer';
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `PROFESSOR FRINK’S LAB: ${actor.name} rigs up Homer’s AT-5000 Auto-Dialer as a noisy decoy—throwing off stalkers (+stealth)!`,
        involvedIds: [actor.id],
      });
    } else if (gadgetRoll < 0.82) {
      bs.springfieldFrinkGadget = 'hover_scooter';
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `PROFESSOR FRINK’S LAB: “Hoyvin-glavin!” ${actor.name} straps on Frink’s sputtering Hover-Scooter for rapid escapes!`,
        involvedIds: [actor.id],
      });
    } else {
      bs.springfieldFrinkGadget = 'cursed_frogurt';
      cb.giveFood(actor, 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `HOUSE OF EVIL: ${actor.name} claims a free cup of Frogurt (+1 lb food)—that’s good! The Frogurt is also cursed (-0.6 combat until it wears off)—that’s bad.`,
        involvedIds: [actor.id],
      });
    }
  }

  // -------------------------------------------------------------------------
  // F. Cursed Krusty Doll (1-per-game unique cursed item)
  // -------------------------------------------------------------------------
  if (!sys.springfieldKrustyDollSpawned && (phase === 'night' || state.dayNumber >= 2) && rng() < 0.24) {
    const finder = pick(living, rng);
    const fp = pron(finder);
    sys.springfieldKrustyDollSpawned = true;
    sys.springfieldKrustyDollHolderId = finder.id;
    ensureSpringfieldTribute(finder).springfieldKrustyDollMode = 'evil';
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      text: `CURSED KRUSTY DOLL! ${finder.name} discovers a talking Krusty the Clown doll grinning from ${fp.poss} pack—its hidden back switch set to “EVIL”! (“I’m Krusty the Clown, and I don’t like you!”)`,
      involvedIds: [finder.id],
    });
  } else if (sys.springfieldKrustyDollHolderId) {
    const holder = state.tributes[sys.springfieldKrustyDollHolderId];
    if (holder && holder.alive) {
      const hbs = ensureSpringfieldTribute(holder);
      if (hbs.springfieldKrustyDollMode === 'evil') {
        if (holder.int >= 3 && rng() < 0.45) {
          hbs.springfieldKrustyDollMode = 'good';
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `KRUSTY DOLL FIXED: “Yep, here’s your problem—someone set this thing to Evil!” ${holder.name} flips the Krusty Doll’s back switch to “GOOD”, turning the cackling menace into a cheery morale booster (+0.5 combat)!`,
            involvedIds: [holder.id],
          });
        } else if (
          (holder.morality === 'evil' || holder.int >= 2) &&
          rng() < 0.25 &&
          living.some(
            (o) =>
              o.id !== holder.id &&
              o.location === holder.location &&
              (!holder.teamId || o.teamId !== holder.teamId)
          )
        ) {
          const rivalsHere = living.filter(
            (o) =>
              o.id !== holder.id &&
              o.location === holder.location &&
              (!holder.teamId || o.teamId !== holder.teamId)
          );
          const mark = pick(rivalsHere, rng);
          hbs.springfieldKrustyDollMode = null;
          ensureSpringfieldTribute(mark).springfieldKrustyDollMode = 'evil';
          sys.springfieldKrustyDollHolderId = mark.id;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            text: `CURSED DOLL PLANTED! ${holder.name} quietly slips the Evil Krusty Doll into ${mark.name}’s pack before vanishing into the alley!`,
            involvedIds: [holder.id, mark.id],
          });
        } else if (phase === 'night' && rng() < 0.55) {
          cb.addSanityLoss(holder, 1, 'the Evil Krusty Doll whispering in the dark');
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `“The doll’s trying to kill me and the toaster’s been laughing at me!” The Evil Krusty Doll cackles in the dark, fraying ${holder.name}’s nerves!`,
            involvedIds: [holder.id],
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // G. Rare Treehouse of Horror Night Twists (Night only, ~26% chance)
  // -------------------------------------------------------------------------
  if (phase === 'night' && rng() < 0.26) {
    sys.springfieldTreehouseNightCount = (sys.springfieldTreehouseNightCount ?? 0) + 1;
    const twistRoll = rng();
    if (twistRoll < 0.4) {
      const victim = pick(living, rng);
      const vp = pron(victim);
      const dropLoc = getOtherLocation(victim.location, rng);
      victim.location = dropLoc;
      if (rng() < 0.42 && maybeEquipBetterSpringfieldWeapon(victim, 'simp_kang_ray')) {
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `TREEHOUSE OF HORROR — KANG & KODOS ABDUCTION! An emerald tractor beam hoists ${victim.name} skyward for a baffling Rigellian probe—and drops ${vp.obj} into ${locLabel(state, dropLoc)} clutching a glowing Kang & Kodos Disintegrator Ray (Tier 5)!`,
          involvedIds: [victim.id],
        });
      } else {
        cb.addSanityLoss(victim, 1, 'Kang & Kodos saucer abduction');
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `TREEHOUSE OF HORROR — KANG & KODOS SCAN! Twin flying saucers beam ${victim.name} aboard, mock Earth’s puny politics, and drop ${vp.obj} bewildered into ${locLabel(state, dropLoc)}!`,
          involvedIds: [victim.id],
        });
      }
    } else if (twistRoll < 0.72) {
      const desperate = living.filter(
        (t) =>
          t.criticalInjuries.length > 0 ||
          t.treatedFood + t.untreatedFood < 2 ||
          t.treatedWater + t.untreatedWater < 0.5
      );
      const target = desperate.length > 0 ? pick(desperate, rng) : pick(living, rng);
      const tp = pron(target);
      cb.giveFood(target, 3);
      cb.giveWater(target, 1.0);
      const healable = target.criticalInjuries.find((ci) => ci.kind === 'wound' && !ci.isBandaged);
      if (healable) healable.isBandaged = true;
      cb.recordBad(target, 'Signed Devil Flanders’s Forbidden Donut Deal');
      cb.addSanityLoss(target, 1, 'Devil Flanders’s forbidden donut pact');
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `TREEHOUSE OF HORROR — DEVIL FLANDERS’S DONUT DEAL! Hooves clacking in red brimstone, Devil Flanders offers ${target.name} a shimmering forbidden pink donut in exchange for ${tp.poss} soul—${target.name} takes a huge bite (+3 lbs food, +1 gal water${healable ? ', wound bandaged' : ''}, dark karma & eerie dread)!`,
        involvedIds: [target.id],
      });
    } else {
      const target = pick(living, rng);
      const tp = pron(target);
      if (target.int >= 3 || target.courage === 'brave') {
        target.donationFund = (target.donationFund ?? 0) + 12;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `TREEHOUSE OF HORROR — THE RAVEN: A Bart-faced raven perches over ${target.name} croaking “Eat my shorts—Nevermore!” Keeping ${tp.poss} nerve, ${target.name} out-stares the phantom and wins +12 sponsor funds!`,
          involvedIds: [target.id],
        });
      } else {
        const fleeLoc = getOtherLocation(target.location, rng);
        target.location = fleeLoc;
        cb.addSanityLoss(target, 1, 'haunted midnight whispers on Evergreen Terrace');
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `TREEHOUSE OF HORROR — HAUNTED EVERGREEN TERRACE: Bleeding walls and whispering ravens rattle ${target.name}’s nerves, sending ${tp.obj} fleeing through the dark toward ${locLabel(state, fleeLoc)}!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // H. The Stonecutters Secret Society Lodge (gated by springfieldStonecuttersEnabled)
  // -------------------------------------------------------------------------
  if (state.config.springfieldStonecuttersEnabled !== false && rng() < 0.22) {
    const candidates = getLiving(state).filter((t) => !isCriticallyIncapacitated(state, t));
    if (candidates.length > 0) {
      const initiate =
        candidates.find((t) => t.cha >= 3 || t.int >= 3) ?? pick(candidates, rng);
      const ip = pron(initiate);
      const shortcutDest = getOtherLocation(initiate.location, rng);
      initiate.donationFund = (initiate.donationFund ?? 0) + 22;
      cb.giveFood(initiate, 2);
      cb.giveWater(initiate, 0.75);
      if (rng() < 0.5) {
        initiate.location = shortcutDest;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `THE STONECUTTERS SECRET SOCIETY! Flashing a mysterious ring beneath an alley arch, ${initiate.name} is ushered through the Stonecutters’ private underground tunnel to ${locLabel(state, shortcutDest)}—emerging with +22 sponsor funds, ribs, and secret lodge backing (“Who rigs every Oscar night? We do!”)!`,
          involvedIds: [initiate.id],
        });
      } else {
        const bs = ensureSpringfieldTribute(initiate);
        bs.springfieldFlamingMoePhases = Math.max(bs.springfieldFlamingMoePhases ?? 0, 2);
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `THE STONECUTTERS LODGE! Robed figures spot the Chosen One birthmark on ${initiate.name} and shower ${ip.obj} with ceremonial lodge privileges (+22 sponsor funds, banquet rations & +1.5 Combat vigor for 2 phases)!`,
          involvedIds: [initiate.id],
        });
      }
    }
  }
}

export function handleSpringfieldKillRewards(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number = Math.random
): TributeState | null {
  if (state.config.arenaThemeId !== 'springfield') return null;
  const sys = ensureSpringfieldSys(state);
  const vbs = victim.biomeState;
  const livingKiller = killer && killer.alive && killer.id !== victim.id ? killer : null;
  let extraTagRefreshTribute: TributeState | null = null;

  // 1. Immediately pay out OR clear Mr. Burns's Bribe on ALL living tributes targeting this victim
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive || !t.biomeState) continue;
    if (t.biomeState.springfieldBurnsBribeTargetId === victim.id) {
      t.biomeState.springfieldBurnsBribeTargetId = null;
      if (livingKiller && t.id === livingKiller.id) {
        livingKiller.donationFund = (livingKiller.donationFund ?? 0) + 25;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `MR. BURNS’S BOUNTY PAID! “Smithers, release the funds!” ${livingKiller.name} collects +25 sponsor funds for eliminating Mr. Burns’s rival ${victim.name}!`,
          involvedIds: [livingKiller.id, victim.id],
        });
      }
    }
  }

  if (!vbs) return null;

  // 2. Jebediah's Bronze Head: transfer to PvP killer, OR drop in sector on non-PvP death
  if (vbs.springfieldHasJebediahHead) {
    vbs.springfieldHasJebediahHead = false;
    if (livingKiller) {
      const kbs = ensureSpringfieldTribute(livingKiller);
      kbs.springfieldHasJebediahHead = true;
      sys.springfieldJebediahHolderId = livingKiller.id;
      sys.springfieldJebediahDroppedLoc = null;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `JEBEDIAH’S HEAD CLAIMED! ${livingKiller.name} hoists Jebediah Springfield’s stolen Bronze Head off ${victim.name}—inheriting both the sponsor spotlight and Springfield’s wrath!`,
        involvedIds: [livingKiller.id, victim.id],
      });
    } else {
      sys.springfieldJebediahHolderId = null;
      sys.springfieldJebediahDroppedLoc = victim.location;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `JEBEDIAH’S HEAD LOST: As ${victim.name} falls, Jebediah Springfield’s Bronze Head rolls into the rubble of ${locLabel(state, victim.location)}—waiting for another scavenger to claim it!`,
        involvedIds: [victim.id],
      });
    }
  }

  // 3. Krusty Doll: transfer to PvP killer, OR Evil doll mysteriously jumps to another living tribute!
  if (vbs.springfieldKrustyDollMode) {
    const mode = vbs.springfieldKrustyDollMode;
    vbs.springfieldKrustyDollMode = null;
    if (livingKiller) {
      const kbs = ensureSpringfieldTribute(livingKiller);
      kbs.springfieldKrustyDollMode = mode;
      sys.springfieldKrustyDollHolderId = livingKiller.id;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text:
          mode === 'evil'
            ? `THE CURSED DOLL FOLLOWS: As ${livingKiller.name} steps away from ${victim.name}, the Evil Krusty Doll mysteriously appears inside ${livingKiller.name}’s pack with a sinister giggle!`
            : `${livingKiller.name} salvages the cheerful Good-mode Krusty Doll from ${victim.name}’s gear.`,
        involvedIds: [livingKiller.id, victim.id],
      });
    } else if (mode === 'evil') {
      const candidates = getLiving(state).filter((t) => t.id !== victim.id);
      if (candidates.length > 0) {
        const nextHost = pick(candidates, rng);
        ensureSpringfieldTribute(nextHost).springfieldKrustyDollMode = 'evil';
        sys.springfieldKrustyDollHolderId = nextHost.id;
        extraTagRefreshTribute = nextHost;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `THE CURSED DOLL RETURNS! Despite ${victim.name}’s demise, the Evil Krusty Doll mysteriously reappears grinning inside ${nextHost.name}’s pack—“You can’t get rid of me!”`,
          involvedIds: [nextHost.id, victim.id],
        });
      } else {
        sys.springfieldKrustyDollHolderId = null;
      }
    } else {
      sys.springfieldKrustyDollHolderId = null;
    }
  }

  // 4. Sideshow Bob Vendetta cleanup
  if (vbs.springfieldSideshowBobVendetta) {
    vbs.springfieldSideshowBobVendetta = false;
    if (sys.springfieldSideshowBobTargetId === victim.id) {
      sys.springfieldSideshowBobTargetId = null;
    }
  }

  return extraTagRefreshTribute;
}

export function getSpringfieldTributeTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const tags: string[] = [];
  if (bs.mutation === 'three_eyes') tags.push('3-Eyed');
  if (bs.mutation === 'glowing_skin') tags.push('Radioactive');
  if (bs.mutation === 'blinky_gills') tags.push('Blinky Gills');
  if (bs.mutation === 'tomacco_frenzy' && (bs.springfieldTomaccoPhases ?? 0) > 0) tags.push('Tomacco Frenzy');
  if ((bs.springfieldFlamingMoePhases ?? 0) > 0) tags.push('Flaming Moe');
  if ((bs.springfieldSquisheePhases ?? 0) > 0) tags.push('Super Squishee');
  if ((bs.springfieldRakeStunPhases ?? 0) > 0) tags.push('Rake-Bonked!');
  if (bs.springfieldSideshowBobVendetta) tags.push('Bob Vendetta!');
  if (bs.springfieldHasJebediahHead) tags.push('Jebediah Head');
  if (bs.springfieldKrustyDollMode === 'evil') tags.push('Evil Krusty Doll');
  if (bs.springfieldKrustyDollMode === 'good') tags.push('Good Krusty Doll');
  if (bs.springfieldFrinkGadget === 'auto_dialer') tags.push('Auto-Dialer');
  if (bs.springfieldFrinkGadget === 'hover_scooter') tags.push('Hover-Scooter');
  if (bs.springfieldFrinkGadget === 'cursed_frogurt') tags.push('Cursed Frogurt');
  return tags;
}

export function getSpringfieldUniqueItemBadges(t: TributeState): BiomeUniqueItemBadge[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const items: BiomeUniqueItemBadge[] = [];
  if (bs.mutation === 'three_eyes') {
    items.push({ label: 'Three Eyes', detail: '+1.0 Combat · Anti-Ambush', tone: 'sky' });
  } else if (bs.mutation === 'glowing_skin') {
    items.push({ label: 'Radioactive Glow', detail: '+1.5 Combat · Toxic Melee · -Stealth', tone: 'emerald' });
  } else if (bs.mutation === 'blinky_gills') {
    items.push({ label: 'Blinky Gills', detail: 'Lake Immunity · +1.5 Lake Combat', tone: 'sky' });
  } else if (bs.mutation === 'tomacco_frenzy' && (bs.springfieldTomaccoPhases ?? 0) > 0) {
    items.push({
      label: 'Tomacco Frenzy',
      detail: `+2.2 Combat (${bs.springfieldTomaccoPhases}p)`,
      tone: 'rose',
    });
  }
  if ((bs.springfieldFlamingMoePhases ?? 0) > 0) {
    items.push({
      label: 'Flaming Moe',
      detail: `+1.5 Combat (${bs.springfieldFlamingMoePhases}p)`,
      tone: 'purple',
    });
  }
  if ((bs.springfieldSquisheePhases ?? 0) > 0) {
    items.push({
      label: 'All-Syrup Squishee',
      detail: `+0.8 Combat · Agile (${bs.springfieldSquisheePhases}p)`,
      tone: 'sky',
    });
  }
  if (bs.springfieldHasJebediahHead) {
    items.push({ label: 'Jebediah’s Bronze Head', detail: '+8 Funds/p · Mob Target', tone: 'amber' });
  }
  if (bs.springfieldKrustyDollMode === 'evil') {
    items.push({ label: 'Krusty Doll (EVIL)', detail: 'Sanity Drain · Flip at INT 3+', tone: 'rose' });
  } else if (bs.springfieldKrustyDollMode === 'good') {
    items.push({ label: 'Krusty Doll (GOOD)', detail: '+0.5 Morale Combat', tone: 'emerald' });
  }
  if (bs.springfieldSideshowBobVendetta) {
    items.push({ label: 'Sideshow Bob Vendetta', detail: 'Marked for Ambush', tone: 'rose' });
  }
  if (bs.springfieldFrinkGadget === 'auto_dialer') {
    items.push({ label: 'Frink Auto-Dialer', detail: '+Stealth Decoy', tone: 'sky' });
  } else if (bs.springfieldFrinkGadget === 'hover_scooter') {
    items.push({ label: 'Frink Hover-Scooter', detail: '+Escape Agility', tone: 'sky' });
  } else if (bs.springfieldFrinkGadget === 'cursed_frogurt') {
    items.push({ label: 'Cursed Frogurt', detail: '-0.6 Combat (That’s Bad)', tone: 'purple' });
  }
  if ((bs.springfieldRakeStunPhases ?? 0) > 0) {
    items.push({ label: 'Rake-Bonked', detail: '-1.5 Combat (Dazed)', tone: 'amber' });
  }
  return items;
}

export function getSpringfieldMapOverlay(state: EngineState): BiomeMapOverlayState | null {
  if (state.config.arenaThemeId !== 'springfield') return null;
  const sys = state.biomeSystemState;
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const addBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  const meltdown = Math.round(sys?.springfieldMeltdownPct ?? 20);
  const tier = getMeltdownTierLabel(meltdown);

  if (sys?.springfieldSideshowBobLoc) {
    const targetName =
      sys.springfieldSideshowBobTargetId && state.tributes[sys.springfieldSideshowBobTargetId]?.alive
        ? state.tributes[sys.springfieldSideshowBobTargetId].name
        : null;
    entities.push({
      id: 'sideshow_bob',
      name: 'Sideshow Bob',
      location: sys.springfieldSideshowBobLoc,
      colorHex: '#DC2626',
      icon: 'krampus',
      detail: targetName ? `Hunting ${targetName} · Laying Rake Traps` : 'Stalking Springfield · Laying Rake Traps',
    });
    addBadge(sys.springfieldSideshowBobLoc, 'Sideshow Bob', 'danger');
  }

  for (const rakeLoc of sys?.springfieldRakeTrappedLocs ?? []) {
    addBadge(rakeLoc, 'Rake Field', 'warn');
  }

  if (sys?.springfieldJebediahHolderId) {
    const holder = state.tributes[sys.springfieldJebediahHolderId];
    if (holder && holder.alive) {
      addBadge(holder.location, `Jebediah Head: ${holder.name}`, 'magic');
    }
  } else if (sys?.springfieldJebediahDroppedLoc) {
    addBadge(sys.springfieldJebediahDroppedLoc, 'Jebediah Head (Dropped)', 'magic');
  }

  if (sys?.springfieldKrustyDollHolderId) {
    const holder = state.tributes[sys.springfieldKrustyDollHolderId];
    if (holder && holder.alive && holder.biomeState?.springfieldKrustyDollMode === 'evil') {
      addBadge(holder.location, 'Evil Krusty Doll', 'danger');
    }
  }

  if (meltdown >= 70) {
    addBadge('field', `7G Heat ${meltdown}%`, 'danger');
  } else {
    addBadge('field', `Sector 7G: ${meltdown}%`, 'info');
  }

  const detailParts: string[] = [`Sector 7G: ${tier}`];
  if (sys?.springfieldSideshowBobTargetId && state.tributes[sys.springfieldSideshowBobTargetId]?.alive) {
    detailParts.push(`Bob’s Vendetta: ${state.tributes[sys.springfieldSideshowBobTargetId].name}`);
  }
  if (sys?.springfieldJebediahHolderId && state.tributes[sys.springfieldJebediahHolderId]?.alive) {
    detailParts.push(`Bronze Head: ${state.tributes[sys.springfieldJebediahHolderId].name}`);
  }

  return {
    bannerTitle: 'Springfield — Sector 7G & Civic Chaos',
    bannerDetail: detailParts.join(' · '),
    meterLabel: 'Sector 7G Meltdown',
    meterPct: meltdown,
    meterTone: meltdown >= 75 ? 'danger' : meltdown >= 45 ? 'warn' : 'ok',
    entities,
    sectorOverlays,
  };
}
