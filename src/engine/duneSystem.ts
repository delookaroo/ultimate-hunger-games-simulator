import {
  ARMORS,
  BiomeTributeState,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WeaponDef,
} from './types';
import { getArenaTheme } from './arenaThemes';

const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];
const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

const SLOW_BLADE_WEAPONS = new Set([
  'dune_crysknife',
  'dune_kindjal',
  'dune_sardaukar_blade',
  'dune_atreides_blade',
  'dune_gom_jabbar',
  'dune_maker_hooks',
  'dune_stunner',
  'dune_hunter_seeker',
]);

const FAST_RANGED_WEAPONS = new Set([
  'dune_maula_pistol',
  'bow',
  'crossbow',
  'slingshot',
]);

function ensureBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'dune_arrakis');
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function hasDuneStillsuit(t: TributeState): boolean {
  return (
    t.armorId === 'dune_stillsuit' ||
    t.armorId === 'dune_fedaykin_stillsuit' ||
    Boolean(t.biomeState?.hasStillsuit)
  );
}

export function hasDuneHoltzmanShield(t: TributeState): boolean {
  return Boolean(t.biomeState?.duneShieldActive) || t.armorId === 'dune_holtzman_shield';
}

export function hasDuneMakerHooks(t: TributeState): boolean {
  return (
    t.weaponId === 'dune_maker_hooks' ||
    Boolean(t.biomeState?.duneHasMakerHooks) ||
    Boolean(t.biomeState?.duneIsLisanAlGaib)
  );
}

export function isDuneSlowBladeWeapon(weaponId: string): boolean {
  return SLOW_BLADE_WEAPONS.has(weaponId);
}

export function isDuneFastRangedWeapon(weaponId: string): boolean {
  return FAST_RANGED_WEAPONS.has(weaponId);
}

/** Keeps tribute biomeState flags cleanly synchronized with equipped Dune weapons & armors. */
export function syncDuneEquipmentFlags(t: TributeState): void {
  const bs = ensureBiome(t);
  if (t.armorId === 'dune_stillsuit' || t.armorId === 'dune_fedaykin_stillsuit') {
    bs.hasStillsuit = true;
  }
  // Holtzman Personal Shield Belt is worn independently alongside Stillsuit/armor!
  if (t.armorId === 'dune_holtzman_shield') {
    bs.duneShieldActive = true;
  }
  if (t.weaponId === 'dune_maker_hooks') {
    bs.duneHasMakerHooks = true;
  }
}

export function getDuneTributeTags(t: TributeState): string[] {
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs) return tags;
  if (bs.duneIsLisanAlGaib) tags.push('Lisan al-Gaib');
  if (bs.duneHasTheVoice && !bs.duneIsLisanAlGaib && t.alive) tags.push('The Voice');
  if (bs.duneSpiceWithdrawal && t.alive) tags.push('Spice Withdrawal');
  else if ((bs.spiceLevel ?? 0) >= 40) tags.push(`Spice ${Math.round(bs.spiceLevel ?? 0)}%`);
  if (hasDuneHoltzmanShield(t) && t.alive) tags.push('Holtzman Shield');
  if (hasDuneStillsuit(t) && t.alive) tags.push('Stillsuit');
  if (bs.duneHasMakerHooks && t.alive) tags.push('Maker Hooks');
  if (bs.duneHasThumper && t.alive) tags.push('Thumper');
  if ((bs.duneWaterRings ?? 0) > 0 && t.alive) tags.push(`Water Rings x${bs.duneWaterRings}`);
  return tags;
}

export function getDuneCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if (bs.duneIsLisanAlGaib) {
    bonus += 3.2;
  } else {
    if ((bs.spiceLevel ?? 0) >= 50) bonus += 2.0;
    else if ((bs.spiceLevel ?? 0) >= 25) bonus += 1.0;
    if (bs.duneHasTheVoice) bonus += 1.2;
  }
  if (bs.duneSpiceWithdrawal) bonus -= 1.8;
  if (hasDuneStillsuit(t)) bonus += 0.4;
  return bonus;
}

/** Matchup-specific bonus for Holtzman Shield vs Fast Ranged / Slow Blades and Fremen Crysknife mastery. */
export function getDuneMatchupBonus(attacker: TributeState, defender: TributeState): number {
  let bonus = 0;
  if (hasDuneHoltzmanShield(defender)) {
    if (isDuneFastRangedWeapon(attacker.weaponId)) {
      bonus -= 3.2;
    } else if (isDuneSlowBladeWeapon(attacker.weaponId)) {
      bonus += 1.2;
    }
  }
  if (attacker.weaponId === 'dune_crysknife' && (attacker.biomeState?.spiceLevel ?? 0) >= 40) {
    bonus += 0.8;
  }
  return bonus;
}

export type DunePreCombatOutcome = 'continue' | 'detonated' | 'fled';

/**
 * Runs iconic pre-combat Dune interactions:
 * 1. Lasgun + Holtzman Shield subatomic detonation (catastrophic pseudo-atomic explosion!)
 * 2. Bene Gesserit "The Voice" command (disarm / compel retreat / freeze)
 * 3. Formal Kanly blade duel salute ("May thy knife chip and shatter")
 */
export function runDunePreCombatCheck(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void
): DunePreCombatOutcome {
  if (state.config.arenaThemeId !== 'dune_arrakis' || !tA.alive || !tB.alive) {
    return 'continue';
  }
  syncDuneEquipmentFlags(tA);
  syncDuneEquipmentFlags(tB);

  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  // 1. LASGUN + HOLTZMAN SHIELD SUBATOMIC DETONATION
  const aLasgunVsBShield = tA.weaponId === 'dune_lasgun' && hasDuneHoltzmanShield(tB);
  const bLasgunVsAShield = tB.weaponId === 'dune_lasgun' && hasDuneHoltzmanShield(tA);
  if (aLasgunVsBShield || bLasgunVsAShield) {
    const shooter = aLasgunVsBShield ? tA : tB;
    const shielded = aLasgunVsBShield ? tB : tA;
    const knowsBetter =
      (shooter.int >= 4 || (shooter.biomeState?.spiceLevel ?? 0) >= 65 || shooter.biomeState?.duneIsLisanAlGaib) &&
      rng() < 0.40;

    if (knowsBetter) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `HOLTZMAN WARNING! Spotting the blue shimmer of ${shielded.name}’s personal shield at the last millisecond, ${shooter.name} jerks the Imperial Lasgun skyward to avoid a subatomic reaction and closes to hand-to-hand range!`,
        involvedIds: [shooter.id, shielded.id],
      });
    } else {
      const blastLoc = shooter.location;
      sys.duneSubatomicCraterLoc = blastLoc;
      sys.wormsignLevel = 100;
      sys.duneDetonationsCount = (sys.duneDetonationsCount ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `HOLTZMAN-LASGUN DETONATION! ${shooter.name}’s Imperial Lasgun beam strikes ${shielded.name}’s active Holtzman Personal Shield in ${locLabel(state, blastLoc)} — triggering a blinding pseudo-atomic fusion blast that vaporizes them both and glassifies the dunes!`,
        involvedIds: [shooter.id, shielded.id],
      });
      killTributeCb(shielded, 'a Lasgun-Holtzman subatomic detonation', shooter.id, logs);
      killTributeCb(shooter, 'a Lasgun-Holtzman subatomic detonation', shielded.id, logs);

      const bystanders = Object.values(state.tributes).filter(
        (t) => t.alive && t.location === blastLoc && t.id !== shooter.id && t.id !== shielded.id
      );
      if (bystanders.length > 0 && rng() < 0.65) {
        const caught = pick(bystanders, rng);
        if (caught.biomeState?.duneIsLisanAlGaib || (caught.biomeState?.spiceLevel ?? 0) >= 65) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `Forewarned by a blinding Spice vision a heartbeat before the Lasgun-Shield flash, ${caught.name} dives behind solid basalt rock and survives the shockwave!`,
            involvedIds: [caught.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `The searing shockwave from the Lasgun-Holtzman blast in ${locLabel(state, blastLoc)} hurls ${caught.name} across the vitrified sand!`,
            involvedIds: [caught.id],
          });
          injureCb(caught, 'the Lasgun-Holtzman shockwave');
        }
      }
      return 'detonated';
    }
  }

  // 2. THE VOICE (Bene Gesserit Command)
  const checkVoice = (speaker: TributeState, listener: TributeState): DunePreCombatOutcome | null => {
    const sBs = ensureBiome(speaker);
    const lBs = ensureBiome(listener);
    if (!sBs.duneHasTheVoice && !sBs.duneIsLisanAlGaib) return null;
    if ((sBs.duneVoiceCooldown ?? 0) > 0) return null;
    if (lBs.duneIsLisanAlGaib) return null;
    if (rng() > (sBs.duneIsLisanAlGaib ? 0.45 : 0.34)) return null;

    sBs.duneVoiceCooldown = 2;
    const roll = rng();
    if (roll < 0.42) {
      const escapes = ALL_LOCATIONS.filter((l) => l !== listener.location);
      const nextLoc = pick(escapes, rng);
      listener.location = nextLoc;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `THE VOICE! Pitching every harmonic to pierce ${listener.name}’s nerve centers, ${speaker.name} commands: “WALK AWAY!” Compelled against their will, ${listener.name} lowers their guard and retreats toward ${locLabel(state, nextLoc)}.`,
        involvedIds: [speaker.id, listener.id],
      });
      return 'fled';
    } else if (listener.weaponId !== 'fists' && roll < 0.78) {
      listener.weaponId = 'fists';
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `THE VOICE! ${speaker.name} unleashes a resonant Bene Gesserit command — “DROP IT!” — and ${listener.name}’s fingers spasmodically unclench, flinging their weapon into the sand before the clash begins!`,
        involvedIds: [speaker.id, listener.id],
      });
      return 'continue';
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `THE VOICE! “FREEZE!” ${speaker.name} locks ${listener.name}’s muscles mid-lunge with a razor-sharp Bene Gesserit vocal pitch, carving an immediate opening!`,
        involvedIds: [speaker.id, listener.id],
      });
      injureCb(listener, `${speaker.name}’s Bene Gesserit Voice command`);
      return 'continue';
    }
  };

  const voiceA = checkVoice(tA, tB);
  if (voiceA && voiceA !== 'continue') return voiceA;
  if (tA.alive && tB.alive) {
    const voiceB = checkVoice(tB, tA);
    if (voiceB && voiceB !== 'continue') return voiceB;
  }

  // 3. KANLY RITUAL BLADE DUEL CALLOUT
  const bladeSet = new Set([
    'dune_crysknife',
    'dune_kindjal',
    'dune_atreides_blade',
    'dune_sardaukar_blade',
  ]);
  if (bladeSet.has(tA.weaponId) && bladeSet.has(tB.weaponId) && rng() < 0.34) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `KANLY! ${tA.name} and ${tB.name} circle in formal desert dueling stance, blades raised in grim salute — “May thy knife chip and shatter!”`,
      involvedIds: [tA.id, tB.id],
    });
  }

  return 'continue';
}

/**
 * Intercepts lethal or wounding blows in Dune via:
 * 1. Holtzman Personal Shield deflecting fast projectiles (Maula pistol, arrows, etc.)
 * 2. Golden Path / Spice Melange Prescience vision anticipating a fatal blow
 */
export function tryDuneCombatSave(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  winnerWeapon: WeaponDef,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  isLethalBlow: boolean
): boolean {
  if (state.config.arenaThemeId !== 'dune_arrakis' || !loser.alive) return false;
  syncDuneEquipmentFlags(loser);

  // 1. Holtzman Shield blocks fast ranged fire!
  if (hasDuneHoltzmanShield(loser) && isDuneFastRangedWeapon(winnerWeapon.id) && rng() < 0.65) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `HOLTZMAN SHIELD! ${winner.name}’s high-velocity ${winnerWeapon.name} shot ricochets harmlessly off the shimmering azure field of ${loser.name}’s Holtzman Personal Shield, letting ${loser.name} roll clear!`,
      involvedIds: [winner.id, loser.id],
    });
    return true;
  }

  // 2. Prescience / Lisan al-Gaib foresight evades lethal strikes
  if (isLethalBlow) {
    const bs = loser.biomeState;
    const isLisan = Boolean(bs?.duneIsLisanAlGaib);
    const spice = bs?.spiceLevel ?? 0;
    const withdrawing = Boolean(bs?.duneSpiceWithdrawal);
    const dodgeChance = isLisan ? 0.38 : spice >= 60 && !withdrawing ? 0.22 : 0;
    if (dodgeChance > 0 && rng() < dodgeChance) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: isLisan
          ? `GOLDEN PATH PRESCIENCE! Having already seen ${winner.name}’s fatal ${winnerWeapon.name} strike in a waking vision, ${loser.name} sidesteps by a hair’s breadth and slips back into the dunes!`
          : `SPICE PRESCIENCE! Eyes blazing blue-within-blue, ${loser.name} glimpses ${winner.name}’s lethal strike a split-second before it lands and twists clear of the blow!`,
        involvedIds: [winner.id, loser.id],
      });
      return true;
    }
  }

  return false;
}

/**
 * Fremen Water Discipline & Deathstill Reclamation after a kill on Arrakis.
 */
export function onDuneCombatKill(
  state: EngineState,
  killer: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): void {
  if (state.config.arenaThemeId !== 'dune_arrakis' || !killer.alive) return;
  const bs = ensureBiome(killer);
  const odds = hasDuneStillsuit(killer) || (bs.spiceLevel ?? 0) >= 30 ? 0.68 : 0.40;
  if (rng() < odds) {
    killer.thirst = Math.max(0, killer.thirst - 3);
    killer.treatedWater = Math.min(2.0, Math.round((killer.treatedWater + 0.5) * 2) / 2);
    bs.duneWaterRings = (bs.duneWaterRings ?? 0) + 1;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `WATER DISCIPLINE: Honoring the harsh law of Arrakis, ${killer.name} reclaims ${victim.name}’s catchpocket moisture and fastens a brass Water Ring (${bs.duneWaterRings}) to their belt.`,
      involvedIds: [killer.id, victim.id],
    });
  }
}

/**
 * Main per-phase Dune: Arrakis engine:
 * - Stillsuit sync & moisture conservation
 * - Holtzman shield Wormsign spikes
 * - Spice Melange Prescience & Withdrawal
 * - 4 distinct Location-Specific Encounters (Harvester, Sietch Tabr, Deep Erg, Windtrap Basin)
 * - Water of Life Trial -> Lisan al-Gaib / Kwisatz Haderach Ascension (1 per game)
 * - Bene Gesserit The Voice out-of-combat compulsion
 * - Imperial Hunter-Seeker assassination drones
 * - Thumper sabotage & Shai-Hulud Sandworm Riding (Maker Hooks) / Breaches
 */
export function runDuneArrakisPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void
): void {
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  let wormsignDelta = isNight ? 10 : 18;

  // 1. Per-tribute equipment sync, Stillsuit hydration, Shield wormsign, Spice withdrawal & Voice cooldown
  for (const t of living) {
    syncDuneEquipmentFlags(t);
    const bs = ensureBiome(t);

    if ((bs.duneVoiceCooldown ?? 0) > 0) {
      bs.duneVoiceCooldown = Math.max(0, (bs.duneVoiceCooldown ?? 0) - 1);
    }

    // Stillsuit & Stilltent moisture conservation
    if (t.armorId === 'dune_fedaykin_stillsuit') {
      t.thirst = Math.max(0, t.thirst - 2);
    } else if (hasDuneStillsuit(t)) {
      t.thirst = Math.max(0, t.thirst - 1);
    }
    if (bs.duneHasStilltent && isNight) {
      t.thirst = Math.max(0, t.thirst - 1);
      t.insanityPoints = Math.max(0, t.insanityPoints - 1);
    }

    // Active Holtzman Shield in open desert attracts Shai-Hulud rapidly
    if (hasDuneHoltzmanShield(t) && t.location !== 'forest') {
      wormsignDelta += 12;
    }

    // Spice Addiction & Withdrawal check (for high-Spice tributes who haven't mastered the Water of Life)
    if ((bs.spiceLevel ?? 0) >= 55 && !bs.duneIsLisanAlGaib) {
      bs.dunePhasesSinceSpice = (bs.dunePhasesSinceSpice ?? 0) + 1;
      if (bs.dunePhasesSinceSpice >= 3) {
        const newlyWithdrawing = !bs.duneSpiceWithdrawal;
        bs.duneSpiceWithdrawal = true;
        t.insanityPoints = Math.min(t.insanityThreshold, t.insanityPoints + 1);
        if (newlyWithdrawing) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `SPICE WITHDRAWAL! Cut off from fresh Melange, ${t.name}’s blue-tinted eyes ache with feverish tremors and splintering visions — combat focus and sanity strain!`,
            involvedIds: [t.id],
          });
        }
      }
    }
  }

  sys.wormsignLevel = Math.min(100, (sys.wormsignLevel ?? 20) + wormsignDelta);

  // 2. Location-Specific Dune Encounters (up to 2 distinct sector beats per phase)
  const occupiedLocs = ALL_LOCATIONS.filter((loc) => living.some((t) => t.alive && t.location === loc));
  const sectorBeats = Math.min(2, occupiedLocs.length);
  const chosenLocs: LocationId[] = [];
  const pool = [...occupiedLocs];
  for (let i = 0; i < sectorBeats && pool.length > 0; i++) {
    const idx = Math.floor(rng() * pool.length);
    chosenLocs.push(pool.splice(idx, 1)[0]);
  }

  for (const loc of chosenLocs) {
    const locals = living.filter((t) => t.alive && t.location === loc);
    if (locals.length === 0) continue;
    const withdrawingLocal =
      loc === 'cornucopia' || loc === 'field' || loc === 'forest'
        ? locals.find((t) => Boolean(t.biomeState?.duneSpiceWithdrawal))
        : undefined;
    const actor = withdrawingLocal && rng() < 0.65 ? withdrawingLocal : pick(locals, rng);
    const bs = ensureBiome(actor);

    if (loc === 'cornucopia') {
      // WRECKED SPICE HARVESTER
      const r = rng();
      const spiceOdds = bs.duneSpiceWithdrawal ? 0.50 : 0.40;
      if (r < spiceOdds) {
        bs.spiceLevel = Math.min(100, (bs.spiceLevel ?? 0) + 30);
        bs.dunePhasesSinceSpice = 0;
        const cured = bs.duneSpiceWithdrawal;
        bs.duneSpiceWithdrawal = false;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: cured
            ? `${actor.name} cracks open a ruptured Spice Harvester hopper and inhales raw golden Melange — instantly ending their Spice withdrawal and sharpening blue-within-blue prescience (${bs.spiceLevel}%)!`
            : `${actor.name} scoops concentrated cinnamon-scented Melange from the Wrecked Spice Harvester’s spilled tanks, deepening their prescient trance (${bs.spiceLevel}%)!`,
          involvedIds: [actor.id],
        });
      } else if (r < 0.80) {
        const currentTier = actor.armorId && actor.armorId !== 'none' ? (ARMORS[actor.armorId]?.tier ?? 0) : 0;
        if (!hasDuneHoltzmanShield(actor) && rng() < 0.45) {
          bs.duneShieldActive = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} straps an independent Imperial Holtzman Personal Shield Belt over their desert gear at the Harvester wreckage — deflecting fast projectiles while humming dangerously to Shai-Hulud!`,
            involvedIds: [actor.id],
          });
        } else if (!hasDuneStillsuit(actor) && currentTier < 3 && rng() < 0.55) {
          actor.armorId = 'dune_stillsuit';
          bs.hasStillsuit = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} pries open a crashed Carryall locker beside the Spice Harvester and seals themselves into an intact Fremen Desert Stillsuit!`,
            involvedIds: [actor.id],
          });
        } else if (!bs.duneHasThumper) {
          bs.duneHasThumper = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} salvages a brass Fremen Thumper from the Wrecked Spice Harvester, ready to summon Shai-Hulud onto an unsuspecting rival!`,
            involvedIds: [actor.id],
          });
        } else {
          bs.duneHasMakerHooks = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} recovers a pair of tempered Fremen Maker Hooks from the Harvester cab, unlocking the ability to mount and ride Shai-Hulud!`,
            involvedIds: [actor.id],
          });
        }
      } else {
        if ((bs.spiceLevel ?? 0) >= 50 || actor.dex >= 4) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `Subsurface tremors buckle the Wrecked Spice Harvester’s hull, but ${actor.name} leaps cleanly off the collapsing catwalk onto stable sand.`,
            involvedIds: [actor.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `A deep sand-tremor shifts the Wrecked Spice Harvester — a shearing steel bulkhead slams into ${actor.name}!`,
            involvedIds: [actor.id],
          });
          injureCb(actor, 'the collapsing Spice Harvester hull');
        }
      }
    } else if (loc === 'forest') {
      // SIETCH TABR CAVERNS
      const lisanCandidate = !sys.duneLisanAlGaibId
        ? locals.find(
            (t) =>
              (t.biomeState?.spiceLevel ?? 0) >= (state.dayNumber >= 3 ? 50 : 65) &&
              !t.biomeState?.duneIsLisanAlGaib
          )
        : undefined;

      if (
        state.config.duneProphecyEnabled !== false &&
        lisanCandidate &&
        rng() < 0.58
      ) {
        const lBs = ensureBiome(lisanCandidate);
        const surviveChance = Math.min(
          0.78,
          0.42 + lisanCandidate.int * 0.06 + ((lBs.spiceLevel ?? 0) >= 75 ? 0.14 : 0)
        );
        if (rng() < surviveChance) {
          sys.duneLisanAlGaibId = lisanCandidate.id;
          lBs.duneIsLisanAlGaib = true;
          lBs.duneHasTheVoice = true;
          lBs.duneHasMakerHooks = true;
          lBs.spiceLevel = 100;
          lBs.dunePhasesSinceSpice = 0;
          lBs.duneSpiceWithdrawal = false;
          lisanCandidate.thirst = 0;
          lisanCandidate.insanityPoints = Math.max(0, lisanCandidate.insanityPoints - 3);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `THE WATER OF LIFE! Deep inside Sietch Tabr Caverns, ${lisanCandidate.name} drinks the glowing blue bile of a drowned Maker — transmuting the deadly poison through sheer will! Awakening with blinding Golden Path prescience, The Voice, and Maker mastery, ${lisanCandidate.name} rises as the LISAN AL-GAIB!`,
            involvedIds: [lisanCandidate.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `THE WATER OF LIFE! Attempting the sacred Fremen trial inside Sietch Tabr Caverns, ${lisanCandidate.name} drinks the blue Maker-bile — but cannot transmute the poison and collapses in burning agony!`,
            involvedIds: [lisanCandidate.id],
          });
          killTributeCb(lisanCandidate, 'the poisonous Water of Life', null, logs);
        }
      } else {
        const r = rng();
        if (r < 0.34 && !bs.duneHasTheVoice && (actor.cha >= 3 || actor.int >= 3 || rng() < 0.4)) {
          bs.duneHasTheVoice = true;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `BENE GESSERIT TRAINING: Studying hidden Missionaria Protectiva scrolls in Sietch Tabr Caverns, ${actor.name} unlocks THE VOICE — commanding rivals’ nerves with precision vocal pitch!`,
            involvedIds: [actor.id],
          });
        } else if (r < 0.70 || bs.duneSpiceWithdrawal) {
          actor.thirst = 0;
          actor.treatedWater = Math.min(2.0, Math.round((actor.treatedWater + 0.5) * 2) / 2);
          const curedWithdrawal = Boolean(bs.duneSpiceWithdrawal);
          if (curedWithdrawal) {
            bs.duneSpiceWithdrawal = false;
            bs.dunePhasesSinceSpice = 0;
            bs.spiceLevel = Math.min(100, (bs.spiceLevel ?? 0) + 15);
          }
          const ally = locals.find(
            (other) => other.id !== actor.id && other.teamId && other.teamId === actor.teamId
          );
          if (ally) {
            const allyBs = ensureBiome(ally);
            ally.thirst = 0;
            ally.treatedWater = Math.min(2.0, Math.round((ally.treatedWater + 0.5) * 2) / 2);
            if (allyBs.duneSpiceWithdrawal) {
              allyBs.duneSpiceWithdrawal = false;
              allyBs.dunePhasesSinceSpice = 0;
              allyBs.spiceLevel = Math.min(100, (allyBs.spiceLevel ?? 0) + 15);
            }
            actor.insanityPoints = Math.max(0, actor.insanityPoints - 1);
            ally.insanityPoints = Math.max(0, ally.insanityPoints - 1);
            logs.push({
              id: makeEntryId(),
              category: 'social',
              text: curedWithdrawal
                ? `SACRED WATER PACT: At Sietch Tabr’s subterranean cisterns, ${actor.name} and ${ally.name} share steaming Fremen melange-coffee and cool cistern water, banishing Spice withdrawal and cementing their desert bond.`
                : `SACRED WATER PACT: At the hidden subterranean cisterns of Sietch Tabr, ${actor.name} and ${ally.name} share measured cups of cool Fremen water, cementing their desert bond and quenching their thirst.`,
              involvedIds: [actor.id, ally.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: curedWithdrawal
                ? `${actor.name} drinks hot spiced Fremen melange-coffee from Sietch Tabr’s inner stores and refills their catchpockets — steadying their tremors and ending Spice withdrawal (${bs.spiceLevel}%)!`
                : `${actor.name} taps a sealed Fremen qanat cistern deep inside Sietch Tabr Caverns, filling their stillsuit catchpockets to capacity.`,
              involvedIds: [actor.id],
            });
          }
        } else {
          if (actor.armorId !== 'dune_fedaykin_stillsuit' && actor.armorId !== 'dune_sardaukar_plate' && rng() < 0.45) {
            actor.armorId = 'dune_fedaykin_stillsuit';
            bs.hasStillsuit = true;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `${actor.name} claims an armored Fedaykin Combat Stillsuit from a Sietch Tabr weapons alcove — elite desert protection with peak moisture reclamation!`,
              involvedIds: [actor.id],
            });
          } else {
            actor.weaponId = 'dune_crysknife';
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `${actor.name} unsheathes a milky, fixed Fremen Crysknife from a Sietch Tabr shrine — carved from the tooth of Shai-Hulud!`,
              involvedIds: [actor.id],
            });
          }
        }
      }
    } else if (loc === 'field') {
      // DEEP ERG SPICE FLATS
      const r = rng();
      const spiceOdds = bs.duneSpiceWithdrawal ? 0.62 : 0.52;
      if (r < spiceOdds) {
        bs.spiceLevel = Math.min(100, (bs.spiceLevel ?? 0) + 32);
        bs.dunePhasesSinceSpice = 0;
        const cured = bs.duneSpiceWithdrawal;
        bs.duneSpiceWithdrawal = false;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: cured
            ? `${actor.name} stumbles into a shimmering violet Spice blow across the Deep Erg — breathing deep of raw Melange to banish withdrawal and restore prescience (${bs.spiceLevel}%)!`
            : `${actor.name} harvests raw glowing Melange from a fresh Spice blow in the Deep Erg — eyes deepening to glowing blue-within-blue (${bs.spiceLevel}%)!`,
          involvedIds: [actor.id],
        });
      } else if (r < 0.80) {
        if (!bs.duneHasMakerHooks && rng() < 0.55) {
          bs.duneHasMakerHooks = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} unearths a Fremen fremkit buried in the Deep Erg dunes containing curved steel Maker Hooks for riding Shai-Hulud!`,
            involvedIds: [actor.id],
          });
        } else if (!bs.duneHasThumper) {
          bs.duneHasThumper = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} digs up a rhythmic Fremen Thumper spike along the Deep Erg ridge — a lethal tool for luring Sandworms toward rivals.`,
            involvedIds: [actor.id],
          });
        } else {
          bs.duneHasStilltent = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} pitches a camouflaged Fremen Stilltent in the lee of a dune, conserving moisture and shielding from the howling desert wind.`,
            involvedIds: [actor.id],
          });
        }
      } else {
        bs.duneHasStilltent = true;
        actor.thirst = Math.max(0, actor.thirst - 1);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${actor.name} anchors a sealed Fremen Stilltent beneath a drum-sand ridge, reclaiming condensation dew through the scorching Erg heat.`,
          involvedIds: [actor.id],
        });
      }
    } else if (loc === 'lake') {
      // IMPERIAL WINDTRAP BASIN
      const r = rng();
      if (r < 0.34) {
        actor.thirst = 0;
        actor.treatedWater = Math.min(2.0, Math.round((actor.treatedWater + 0.5) * 2) / 2);
        bs.spiceLevel = Math.min(100, (bs.spiceLevel ?? 0) + 18);
        bs.dunePhasesSinceSpice = 0;
        bs.duneSpiceWithdrawal = false;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `BOTANICAL TESTING STATION: ${actor.name} unlocks Dr. Kynes’s hidden ecological conservatory beneath Arrakeen Imperial Keep, drinking pure condensate and claiming refined Spice vials (${bs.spiceLevel}%)!`,
          involvedIds: [actor.id],
        });
      } else if (r < 0.64) {
        if (!hasDuneHoltzmanShield(actor) && rng() < 0.45) {
          bs.duneShieldActive = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} salvages a gleaming Imperial Holtzman Personal Shield Belt from a downed Sardaukar drop-pod along the Shield Wall ramparts — wearing it over their armor to deflect fast projectiles!`,
            involvedIds: [actor.id],
          });
        } else if (rng() < 0.48 && actor.armorId !== 'dune_sardaukar_plate') {
          actor.armorId = 'dune_sardaukar_plate';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} loots a downed Sardaukar drop-pod at Arrakeen Imperial Keep, strapping on stark white Sardaukar Imperial Armor!`,
            involvedIds: [actor.id],
          });
        } else {
          actor.weaponId = rng() < 0.55 ? 'dune_lasgun' : 'dune_sardaukar_blade';
          const wName = actor.weaponId === 'dune_lasgun' ? 'an Imperial Lasgun' : 'a Sardaukar Imperial Short-Sword';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `${actor.name} pries ${wName} from a smoked Imperial drop-pod inside Arrakeen Imperial Keep!`,
            involvedIds: [actor.id],
          });
        }
      } else if (r < 0.82) {
        // Stillsuit Repair OR Windtrap Sabotage beat
        if (!hasDuneStillsuit(actor) && rng() < 0.55) {
          const currentTier = actor.armorId && actor.armorId !== 'none' ? (ARMORS[actor.armorId]?.tier ?? 0) : 0;
          if (currentTier < 3) actor.armorId = 'dune_stillsuit';
          bs.hasStillsuit = true;
          actor.thirst = Math.max(0, actor.thirst - 2);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `WINDTRAP MAINTENANCE: Using spare polymer seals from an Imperial condenser bay, ${actor.name} patches and fits a working Fremen Stillsuit rig, stabilizing their moisture reserves.`,
            involvedIds: [actor.id],
          });
        } else {
          const rivals = living.filter(
            (t) => t.alive && t.id !== actor.id && (!actor.teamId || t.teamId !== actor.teamId)
          );
          if (rivals.length > 0 && rng() < 0.6) {
            const victim = pick(rivals, rng);
            victim.thirst = Math.min(10, victim.thirst + 2);
            actor.thirst = Math.max(0, actor.thirst - 1);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `PALACE CISTERN SABOTAGE: ${actor.name} bleeds an auxiliary Arrakeen Keep cistern valve dry and dumps the reserve line — leaving ${victim.name}’s forward water cache parched in the Arrakis heat!`,
              involvedIds: [actor.id, victim.id],
            });
          } else {
            actor.thirst = Math.max(0, actor.thirst - 2);
            actor.treatedWater = Math.min(2.0, Math.round((actor.treatedWater + 0.5) * 2) / 2);
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              text: `STILLSUIT SEAL CHECK: ${actor.name} tightens their stillsuit nose-plugs and heel-pumps beside the shaded palm courtyard of Arrakeen Imperial Keep, reclaiming precious dew.`,
              involvedIds: [actor.id],
            });
          }
        }
      } else {
        // Imperial Hunter-Seeker Assassination Drone ambush! (~18% rate)
        const highProfile = [...locals].sort(
          (a, b) =>
            (b.biomeState?.spiceLevel ?? 0) + b.kills * 18 + b.cha * 5 -
            ((a.biomeState?.spiceLevel ?? 0) + a.kills * 18 + a.cha * 5)
        )[0];
        const hpBs = highProfile.biomeState;
        const canCatch =
          hpBs?.duneIsLisanAlGaib ||
          (hpBs?.spiceLevel ?? 0) >= 60 ||
          highProfile.dex >= 4 ||
          rng() < 0.35;
        if (canCatch) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `HUNTER-SEEKER! A razor-thin Imperial assassination micro-drone darts silently from a windtrap vent at ${highProfile.name} — but ${highProfile.name} freezes motionless, waits for its blind-spot sweep, and crushes the needle cleanly in their palm!`,
            involvedIds: [highProfile.id],
          });
        } else if (rng() < 0.42) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `HUNTER-SEEKER! Hovering silent as a shadow inside Arrakeen Imperial Keep, a poisoned Imperial Hunter-Seeker needle plunges straight into ${highProfile.name}’s neck before they can react!`,
            involvedIds: [highProfile.id],
          });
          killTributeCb(highProfile, 'an Imperial Hunter-Seeker assassination drone', null, logs);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `HUNTER-SEEKER! A suspensor-driven Imperial Hunter-Seeker ambushes ${highProfile.name} in Arrakeen Imperial Keep, slicing a poisoned gash across their shoulder before shattering against stone!`,
            involvedIds: [highProfile.id],
          });
          injureCb(highProfile, 'an Imperial Hunter-Seeker drone');
        }
      }
    }
  }

  // 3. Out-of-Combat "The Voice" sabotage
  const stillAlive = living.filter((t) => t.alive);
  if (stillAlive.length > 2 && rng() < 0.18) {
    const voiceUsers = stillAlive.filter(
      (t) =>
        (t.biomeState?.duneHasTheVoice || t.biomeState?.duneIsLisanAlGaib) &&
        (t.biomeState?.duneVoiceCooldown ?? 0) <= 0
    );
    if (voiceUsers.length > 0) {
      const user = pick(voiceUsers, rng);
      const targets = stillAlive.filter(
        (t) =>
          t.id !== user.id &&
          t.location === user.location &&
          (!user.teamId || t.teamId !== user.teamId) &&
          !t.biomeState?.duneIsLisanAlGaib
      );
      if (targets.length > 0) {
        const victim = pick(targets, rng);
        ensureBiome(user).duneVoiceCooldown = 2;
        if (victim.teamId && state.teams[victim.teamId] && state.teams[victim.teamId].memberIds.length > 1 && rng() < 0.5) {
          const teammate = stillAlive.find((m) => m.id !== victim.id && m.teamId === victim.teamId);
          if (teammate) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE VOICE! Whispering in resonant Bene Gesserit command from the shadows, ${user.name} compels ${victim.name} to turn briefly in panic against ${teammate.name}, shaking their alliance’s trust!`,
              involvedIds: [user.id, victim.id, teammate.id],
            });
            victim.insanityPoints = Math.min(victim.insanityThreshold, victim.insanityPoints + 1);
            teammate.insanityPoints = Math.min(teammate.insanityThreshold, teammate.insanityPoints + 1);
          }
        } else {
          const escapes = ALL_LOCATIONS.filter((l) => l !== victim.location);
          victim.location = pick(escapes, rng);
          user.thirst = Math.max(0, user.thirst - 2);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `THE VOICE! “GIVE ME YOUR WATER AND RUN!” ${user.name}’s commanding Bene Gesserit cadence forces ${victim.name} to drop their water flask and flee toward ${locLabel(state, victim.location)}!`,
            involvedIds: [user.id, victim.id],
          });
        }
      }
    }
  }

  // 4. Thumper Sabotage Planting
  const aliveForThumper = living.filter((t) => t.alive);
  if (!sys.duneThumperLoc && aliveForThumper.length > 2 && rng() < 0.38) {
    const planters = aliveForThumper.filter((t) => t.biomeState?.duneHasThumper);
    if (planters.length > 0) {
      const planter = pick(planters, rng);
      const rivalLocs = OUTER_LOCATIONS.filter((loc) =>
        aliveForThumper.some(
          (t) =>
            t.location === loc &&
            t.id !== planter.id &&
            (!planter.teamId || t.teamId !== planter.teamId)
        )
      );
      if (rivalLocs.length > 0) {
        const targetLoc = pick(rivalLocs, rng);
        ensureBiome(planter).duneHasThumper = false;
        sys.duneThumperLoc = targetLoc;
        sys.duneThumperPlanterId = planter.id;
        sys.wormsignLevel = Math.min(100, (sys.wormsignLevel ?? 30) + 35);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `THUMPER SABOTAGE! ${planter.name} stakes a pounding Fremen Thumper into the dunes bordering ${locLabel(state, targetLoc)} — THUMP... THUMP... THUMP... summoning Shai-Hulud straight toward rival camps!`,
          involvedIds: [planter.id],
        });
      }
    }
  }

  // 5. Shai-Hulud Movement, Worm Riding & Breach Resolution
  const aliveNow = living.filter((t) => t.alive);
  const shieldWearersOutside = aliveNow.filter((t) => hasDuneHoltzmanShield(t) && t.location !== 'forest');
  if (sys.duneThumperLoc) {
    sys.sandwormLocation = sys.duneThumperLoc;
  } else if (shieldWearersOutside.length > 0 && rng() < 0.65) {
    const targetShield = pick(shieldWearersOutside, rng);
    sys.sandwormLocation = targetShield.location === 'cornucopia' ? 'field' : targetShield.location;
  } else {
    sys.sandwormLocation = rng() < 0.45 ? 'field' : pick(OUTER_LOCATIONS, rng);
  }

  if ((sys.wormsignLevel ?? 0) >= 65 && aliveNow.length > 1) {
    const wormLoc = sys.sandwormLocation ?? 'field';
    const thumperPlanterId = sys.duneThumperLoc === wormLoc ? (sys.duneThumperPlanterId ?? null) : null;
    sys.duneThumperLoc = null;
    sys.duneThumperPlanterId = null;
    sys.wormsignLevel = 22;

    const exposed = aliveNow.filter((t) => t.location === wormLoc);
    if (exposed.length > 0) {
      // Check if anyone in the sector can RIDE SHAI-HULUD!
      const rider = exposed.find(
        (t) =>
          t.biomeState?.duneIsLisanAlGaib ||
          hasDuneMakerHooks(t) ||
          (t.dex >= 4 && (t.biomeState?.spiceLevel ?? 0) >= 45)
      );

      if (
        state.config.duneSandwormRidingEnabled !== false &&
        rider &&
        rng() < (rider.biomeState?.duneIsLisanAlGaib ? 0.85 : 0.62)
      ) {
        sys.duneWormRidesCount = (sys.duneWormRidesCount ?? 0) + 1;
        const rivalTargets = aliveNow.filter(
          (t) =>
            t.id !== rider.id &&
            t.location !== 'forest' &&
            (!rider.teamId || t.teamId !== rider.teamId)
        );
        if (rivalTargets.length > 0 && rng() < 0.62) {
          const prey = pick(rivalTargets, rng);
          rider.location = prey.location;
          sys.sandwormLocation = prey.location;
          const preyEscapes =
            prey.biomeState?.duneIsLisanAlGaib ||
            (prey.biomeState?.spiceLevel ?? 0) >= 60 ||
            (prey.dex >= 4 && !hasDuneHoltzmanShield(prey));
          if (preyEscapes) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `WORM-RIDER! Planting Maker Hooks into Shai-Hulud’s armored ring-segments, ${rider.name} rides the colossal Sandworm straight into ${locLabel(state, prey.location)} — ${prey.name} barely scrambles up a basalt spire ahead of the roaring maw!`,
              involvedIds: [rider.id, prey.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `WORM-RIDER ASSAULT! Driving Maker Hooks deep into Shai-Hulud’s scales, ${rider.name} steers the 400-meter Great Maker across the dunes into ${locLabel(state, prey.location)} and sends the churning maw crashing straight over ${prey.name}!`,
              involvedIds: [rider.id, prey.id],
            });
            killTributeCb(prey, `Shai-Hulud ridden by ${rider.name}`, rider.id, logs);
          }
        } else {
          const dest = pick(ALL_LOCATIONS.filter((l) => l !== rider.location), rng);
          rider.location = dest;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `WORM-RIDER! As Shai-Hulud breaches ${locLabel(state, wormLoc)}, ${rider.name} sprints beside the roaring sand-wave, locks Maker Hooks into its ring-scales, and rides the Great Maker effortlessly to ${locLabel(state, dest)}!`,
            involvedIds: [rider.id],
          });
        }
      } else {
        const shieldTarget = exposed.find((t) => hasDuneHoltzmanShield(t));
        const target = shieldTarget ?? pick(exposed, rng);
        const targetBs = target.biomeState;

        if (shieldTarget && target.id === shieldTarget.id) {
          if ((targetBs?.spiceLevel ?? 0) >= 65 || target.dex >= 4) {
            if (target.armorId === 'dune_holtzman_shield') {
              target.armorId = 'none';
            }
            if (targetBs) targetBs.duneShieldActive = false;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `SHIELD WORMSIGN! Driven into a frenzy by ${target.name}’s humming Holtzman Shield in ${locLabel(state, wormLoc)}, Shai-Hulud erupts — ${target.name} unbuckles and flings the shield belt into the sand just in time to scramble onto bedrock!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `SHIELD WORMSIGN! Enraged by the rhythmic hum of ${target.name}’s Holtzman Personal Shield in ${locLabel(state, wormLoc)}, a colossal Shai-Hulud sandworm breaches directly beneath ${target.name} and devours them whole!`,
              involvedIds: [target.id],
            });
            killTributeCb(target, 'a shield-enraged Shai-Hulud sandworm', thumperPlanterId, logs);
          }
        } else if (
          targetBs?.duneIsLisanAlGaib ||
          ((targetBs?.spiceLevel ?? 0) >= 50 && !targetBs?.duneSpiceWithdrawal) ||
          target.dex >= 3
        ) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `WORMSIGN! Shai-Hulud erupts across ${locLabel(state, wormLoc)}, but ${target.name} breaks rhythm with Fremen sandwalk steps and scrambles onto solid Shield Wall rock!`,
            involvedIds: [target.id],
          });
        } else {
          const planter = thumperPlanterId ? state.tributes[thumperPlanterId] : null;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: planter && planter.id !== target.id
              ? `WORMSIGN! Drawn by ${planter.name}’s sabotaged Thumper in ${locLabel(state, wormLoc)}, a colossal Shai-Hulud sandworm erupts beneath ${target.name} and swallows them whole!`
              : `WORMSIGN! Drawn by rhythmic footsteps in ${locLabel(state, wormLoc)}, a colossal Shai-Hulud sandworm breaches beneath ${target.name} and swallows them whole!`,
            involvedIds: planter && planter.id !== target.id ? [target.id, planter.id] : [target.id],
          });
          killTributeCb(
            target,
            planter && planter.id !== target.id
              ? `Shai-Hulud (summoned by ${planter.name}’s Thumper)`
              : 'the Great Sandworm Shai-Hulud',
            planter && planter.id !== target.id ? planter.id : null,
            logs
          );
        }
      }
    }
  }
}
