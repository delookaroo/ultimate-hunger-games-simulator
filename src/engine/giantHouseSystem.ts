// ============================================================================
// GIANT'S HOUSE SYSTEM (Shrunken-Scale Indoor Survival Ecosystem)
// ============================================================================
// Dedicated module for the Giant's House (`giant_house`) biome:
// - Giant Homeowner (Day/Night routine: roams Kitchen & Dining by day, sleeps at night unless woken)
// - Prowling Housecat (hunts day & night; distractible with Catnip, Yarn, or Laser Pointer)
// - Robotic Vacuum / Roomba Patrol (sweeps Shag-Carpet Living Room & tiled floor lanes)
// - Verticality / Elevation climbing checks between floor (`forest`) & elevated counters/tables
// - Household gear, gadgets, armed mousetraps, Matchbox Rafts, Paperclip Grappling Hooks & RC Vehicles
// - Daytime Appliance Chaos (Garbage Disposal countdown, Toaster Pop-Up, Boiling Steam, Ceiling Fan Gale)
// - Nighttime Nocturnal Pests (Colossal House Mouse, Black Widow Webs, Ant Colony Crumb Raids)

import {
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';
import { applyCriticalInjury } from './injuriesAndNeeds';

export type GiantHouseKillCallback = (
  victim: TributeState,
  cause: string,
  killerId: string | null,
  logs: LogEntry[]
) => void;

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const ELEVATED_LOCATIONS: LocationId[] = ['cornucopia', 'field', 'lake'];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId);
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels?.[loc] ?? loc;
}

function ensureGiantTributeState(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function isElevatedLoc(loc: LocationId): boolean {
  return loc !== 'forest';
}

function currentPhaseLabel(state: EngineState): string {
  const day = state.dayNumber ?? 1;
  return state.isNightPhase ? `Night ${day}` : `Day ${day}`;
}

export function isGiantRoutineEnabled(state: EngineState): boolean {
  return state.config.giantHouseGiantRoutine !== false;
}

export function isHousecatEnabled(state: EngineState): boolean {
  return state.config.giantHouseHousecatEnabled !== false;
}

export function isRoombaEnabled(state: EngineState): boolean {
  return state.config.giantHouseRoombaEnabled !== false;
}

export function isApplianceChaosEnabled(state: EngineState): boolean {
  return state.config.giantHouseApplianceChaos !== false;
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initGiantHouseSystem(
  state: EngineState,
  rng: () => number,
  logs?: LogEntry[],
  makeEntryId?: () => string
): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;

  const giantOn = isGiantRoutineEnabled(state);
  const catOn = isHousecatEnabled(state);
  const roombaOn = isRoombaEnabled(state);
  const appliancesOn = isApplianceChaosEnabled(state);

  sys.giantLocation = giantOn ? (rng() < 0.55 ? 'field' : 'cornucopia') : null;
  sys.giantSleeping = false;
  sys.giantWokenPhases = 0;
  sys.giantCatLocation = catOn ? 'forest' : null;
  sys.giantCatDistractedPhases = 0;
  sys.giantRoombaLocation = roombaOn ? 'forest' : null;
  sys.giantRoombaActive = roombaOn;
  sys.giantApplianceAlert = null;
  sys.giantDisposalCountdown = 0;
  sys.giantKills = 0;
  sys.giantCatKills = 0;
  sys.giantRoombaKills = 0;

  for (const t of getLiving(state)) {
    const bs = ensureGiantTributeState(t);
    bs.giantElevation = isElevatedLoc(t.location) ? 'elevated' : 'floor';
  }

  if (logs && makeEntryId) {
    const activeParts: string[] = [];
    if (giantOn) activeParts.push('the Giant Homeowner (daytime kitchen/dining routine, sleeps at night)');
    if (catOn) activeParts.push('a Prowling Tabby Housecat');
    if (roombaOn) activeParts.push('a patrolling Robotic Vacuum on the shag carpet');
    if (appliancesOn) activeParts.push('active kitchen appliances & nocturnal pests');
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: 'cornucopia',
      text: `HOUSEHOLD BRIEFING — Shrunk to paperclip height inside the Giant’s House! Active hazards: ${
        activeParts.length > 0 ? activeParts.join(', ') : 'standard miniature survival'
      }. Watch your footing climbing between the carpet floor and elevated counters, scavenge Paperclip Grappling Hooks, Matchbox Rafts, Cat Lures, and Toy RC Vehicles, and beware leaving crumb trails!`,
    });
  }
}

// ============================================================================
// COMBAT BONUS
// ============================================================================

export function getGiantHouseCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if (bs.giantRcVehicle) {
    bonus += t.location === 'forest' ? 1.1 : 0.45;
  }
  if (bs.giantGrappleHook) {
    bonus += 0.45;
  }
  if (bs.giantMousetrapArmed) {
    bonus += 0.75;
  }
  if (bs.giantMatchboxRaft && t.location === 'lake') {
    bonus += 0.7;
  }
  return Number(bonus.toFixed(2));
}

// ============================================================================
// PHASE TICK
// ============================================================================

export function processGiantHousePhaseTick(
  state: EngineState,
  isNight: boolean,
  rng: () => number,
  logs: LogEntry[],
  makeEntryId: () => string,
  killTributeCb: GiantHouseKillCallback
): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const phaseLabel = currentPhaseLabel(state);
  const living = getLiving(state);
  if (living.length === 0) return;

  sys.giantApplianceAlert = null;

  // --------------------------------------------------------------------------
  // 1. VERTICALITY / ELEVATION CLIMBING CHECKS (Floor <-> Elevated Surfaces)
  // --------------------------------------------------------------------------
  let climbEventsLogged = 0;
  for (const t of living) {
    if (!t.alive) continue;
    const bs = ensureGiantTributeState(t);
    const prevElev = bs.giantElevation ?? (isElevatedLoc(t.location) ? 'elevated' : 'floor');
    const newElev = isElevatedLoc(t.location) ? 'elevated' : 'floor';
    bs.giantElevation = newElev;

    if (prevElev !== newElev && climbEventsLogged < 2) {
      const tp = getPronouns(t);
      if (bs.giantGrappleHook) {
        if (rng() < 0.28) {
          climbEventsLogged++;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: t.location,
            text: `${t.name} fires ${tp.poss} Paperclip Grappling Hook onto a hanging tablecloth cord and smoothly ${
              newElev === 'elevated' ? 'ascends to' : 'rappels down into'
            } ${locLabel(state, t.location)}.`,
            involvedIds: [t.id],
          });
        }
      } else if (newElev === 'elevated' && !state.finalEventOccurred) {
        // Ascending from floor to elevated tabletop/counter without grapple carries slip risk
        const climbSuccess = rng() < Math.min(0.92, 0.54 + t.dex * 0.045);
        if (!climbSuccess) {
          climbEventsLogged++;
          t.location = 'forest';
          bs.giantElevation = 'floor';
          if (rng() < 0.35 && t.criticalInjuries.length < 2) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: 'forest',
              text: `${t.name} loses ${tp.poss} grip halfway up a chair leg and tumbles back into the Shag-Carpet Jungle, wrenching ${tp.poss} leg on a brass caster!`,
              involvedIds: [t.id],
            });
            applyCriticalInjury(
              state,
              t,
              {
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'left leg',
                woundType: 'broken bone',
                isBlunt: true,
                daysRemaining: 2,
                causedByName: 'Chair-Leg Fall',
                phaseLabel,
              },
              logs,
              phaseLabel
            );
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: 'forest',
              text: `${t.name} slips off a slick power cord while scaling up from the floor and drops hard into the thick shag carpet below.`,
              involvedIds: [t.id],
            });
          }
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 2. HOUSEHOLD SCAVENGING, GADGETS, RC VEHICLES, MOUSETRAPS & CRUMB RATIONS
  // --------------------------------------------------------------------------
  const activeLiving = getLiving(state);
  if (activeLiving.length > 0 && rng() < 0.72) {
    const finder = pick(activeLiving, rng);
    const bs = ensureGiantTributeState(finder);
    const tp = getPronouns(finder);

    // Wash off crumb trail automatically if in Porcelain Sink without threat
    if (bs.giantCrumbTrail && finder.location === 'lake' && rng() < 0.65) {
      bs.giantCrumbTrail = false;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: 'lake',
        text: `${finder.name} rinses sugar dust and bread crumbs off ${tp.poss} gear in a clean puddle along the Porcelain Sink rim, erasing ${tp.poss} scent trail.`,
        involvedIds: [finder.id],
      });
    } else {
      // Weighted pool of missing household gadgets, vehicles, traps, and partial crumb rations
      // so RC Vehicles, Matchbox Rafts, Mousetraps, Cat Lures, and Grappling Hooks all spawn evenly.
      type ScavengeOption = {
        kind: 'grapple' | 'raft' | 'lure' | 'rc' | 'mousetrap' | 'crumbs';
        weight: number;
      };
      const options: ScavengeOption[] = [];
      if (!bs.giantGrappleHook) options.push({ kind: 'grapple', weight: 22 });
      if (!bs.giantMatchboxRaft && (finder.location === 'lake' || finder.location === 'cornucopia')) {
        options.push({ kind: 'raft', weight: 20 });
      }
      if (!bs.giantCatLure && isHousecatEnabled(state)) {
        options.push({ kind: 'lure', weight: 22 });
      }
      if (!bs.giantRcVehicle && (finder.location === 'forest' || finder.location === 'cornucopia' || finder.location === 'field')) {
        options.push({ kind: 'rc', weight: 20 });
      }
      if (!bs.giantMousetrapArmed) {
        options.push({ kind: 'mousetrap', weight: 18 });
      }
      if (finder.hunger >= 2 && (finder.location === 'cornucopia' || finder.location === 'field')) {
        options.push({ kind: 'crumbs', weight: 22 });
      }

      if (options.length > 0) {
        const totalWeight = options.reduce((sum, opt) => sum + opt.weight, 0);
        let roll = rng() * totalWeight;
        let chosen = options[options.length - 1].kind;
        for (const opt of options) {
          roll -= opt.weight;
          if (roll <= 0) {
            chosen = opt.kind;
            break;
          }
        }

        if (chosen === 'grapple') {
          bs.giantGrappleHook = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            text: `${finder.name} twists a bent silver paperclip onto braided dental floss inside a junk drawer, crafting a Paperclip Grappling Hook for safe furniture climbing!`,
            involvedIds: [finder.id],
          });
        } else if (chosen === 'raft') {
          bs.giantMatchboxRaft = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            text: `${finder.name} waterproofs a sturdy cardboard matchbox with candle wax, building a buoyant Matchbox Raft for crossing the Porcelain Sink!`,
            involvedIds: [finder.id],
          });
        } else if (chosen === 'lure') {
          const lure = pick(['Catnip Pouch', 'Yarn Spool', 'Laser Pointer'] as const, rng);
          bs.giantCatLure = lure;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            text: `${finder.name} salvages a ${lure} tucked beside a baseboard — ready to distract the Prowling Housecat if cornered!`,
            involvedIds: [finder.id],
          });
        } else if (chosen === 'rc') {
          const veh = rng() < 0.55 ? 'Toy RC Car' : 'Wind-Up Racer';
          bs.giantRcVehicle = veh;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            text: `${finder.name} hotwires a miniature ${veh} parked beneath the furniture, gaining blazing speed across the household floors!`,
            involvedIds: [finder.id],
          });
        } else if (chosen === 'mousetrap') {
          bs.giantMousetrapArmed = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            text: `${finder.name} rigs a hair-trigger Spring-Loaded Mousetrap Snare baited with cheddar crust along a narrow baseboard choke point!`,
            involvedIds: [finder.id],
          });
        } else if (chosen === 'crumbs') {
          // Realistic partial crumb rationing + crumb trail risk (NO instant full hunger reset!)
          finder.hunger = Math.max(0, Number((finder.hunger - 1.5).toFixed(1)));
          finder.treatedFood = Math.min(finder.treatedFood + 1, 15);
          bs.giantCrumbTrail = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            text: `${finder.name} chips off ration chunks from giant toasted bread crumbs on ${locLabel(state, finder.location)} — easing hunger, though stray crumbs cling to ${tp.poss} clothes and leave a scent trail!`,
            involvedIds: [finder.id],
          });
        }
      }
    }
  }

  // Armed Mousetrap Ambush against a rival in the same sector
  const trapOwners = getLiving(state).filter((t) => t.biomeState?.giantMousetrapArmed);
  if (trapOwners.length > 0 && rng() < 0.32) {
    const owner = pick(trapOwners, rng);
    const rivals = getLiving(state).filter(
      (r) =>
        r.id !== owner.id &&
        r.location === owner.location &&
        (!owner.teamId || r.teamId !== owner.teamId)
    );
    if (rivals.length > 0) {
      const victim = pick(rivals, rng);
      const vp = getPronouns(victim);
      owner.biomeState!.giantMousetrapArmed = false;
      const dodgeRoll = rng() < 0.32 + victim.dex * 0.04;
      if (dodgeRoll) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: victim.location,
          text: `SNAP! ${victim.name} barely leaps clear as ${owner.name}’s baited Mousetrap Snare slams shut milliseconds behind ${vp.poss} heels!`,
          involvedIds: [owner.id, victim.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: victim.location,
          text: `CRACK! ${victim.name} steps onto ${owner.name}’s hair-trigger Mousetrap Snare — the iron spring-bar slams across ${vp.obj}, shattering bone!`,
          involvedIds: [owner.id, victim.id],
        });
        applyCriticalInjury(
          state,
          victim,
          {
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'right leg',
            woundType: 'broken bone',
            isBlunt: true,
            daysRemaining: 2.5,
            causedById: owner.id,
            causedByName: `${owner.name}'s Mousetrap Snare`,
            phaseLabel,
          },
          logs,
          phaseLabel
        );
      }
    }
  }

  // --------------------------------------------------------------------------
  // 3. GIANT HOMEOWNER DAY / NIGHT ROUTINE
  // --------------------------------------------------------------------------
  if (isGiantRoutineEnabled(state)) {
    const wokenLeft = sys.giantWokenPhases ?? 0;
    if (isNight && wokenLeft <= 0) {
      // Giant sleeps at night unless woken by midnight hunger/crumb trails or noisy RC/mousetrap commotion!
      const aliveNight = getLiving(state);
      const crumbHolders = aliveNight.filter((t) => t.biomeState?.giantCrumbTrail);
      const noisyTributes = aliveNight.filter(
        (t) => t.biomeState?.giantRcVehicle || t.biomeState?.giantMousetrapArmed
      );
      const wakeTrigger =
        (crumbHolders.length >= 1 && rng() < 0.16) ||
        (noisyTributes.length > 0 && rng() < 0.1);
      if (wakeTrigger) {
        sys.giantSleeping = false;
        sys.giantWokenPhases = 1;
        sys.giantLocation = state.finalEventOccurred
          ? 'cornucopia'
          : pick(['field', 'cornucopia'] as LocationId[], rng);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: sys.giantLocation,
          text: `MIDNIGHT SNACK! Heavy floorboards groan as the Giant Homeowner wakes up and shuffles into ${locLabel(state, sys.giantLocation)} for a glass of water, flicking on blinding overhead lights!`,
        });
      } else {
        const wasAwake = sys.giantSleeping === false;
        sys.giantSleeping = true;
        sys.giantLocation = 'cornucopia';
        if (wasAwake && rng() < 0.7) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            text: `LIGHTS OUT — The Giant Homeowner turns in for the night. Distant snores rumble upstairs, leaving the Dining Tabletop and Kitchen Counter quiet for nocturnal scavengers — and waking household pests.`,
          });
        }
      }
    } else {
      // Daytime routine (or woken briefly at night)
      if (isNight && wokenLeft > 0) {
        sys.giantWokenPhases = wokenLeft - 1;
      }
      sys.giantSleeping = false;
      const roll = rng();
      sys.giantLocation =
        roll < 0.38
          ? 'field'
          : roll < 0.74
          ? 'cornucopia'
          : roll < 0.88
          ? 'lake'
          : 'forest';

      const present = getLiving(state).filter((t) => t.location === sys.giantLocation);
      if (present.length > 0) {
        // Prioritize crumb-trail holders slightly
        const crumbTargets = present.filter((t) => t.biomeState?.giantCrumbTrail);
        const target = crumbTargets.length > 0 && rng() < 0.6 ? pick(crumbTargets, rng) : pick(present, rng);
        const tbs = ensureGiantTributeState(target);
        const tp = getPronouns(target);

        const evadeBonus =
          (tbs.giantRcVehicle ? 0.25 : 0) +
          (tbs.giantGrappleHook ? 0.16 : 0) +
          target.dex * 0.045 -
          (tbs.giantCrumbTrail ? 0.12 : 0);

        const caughtRoll = rng();
        if (caughtRoll > Math.min(0.94, 0.52 + evadeBonus)) {
          // Caught by the Giant's shadow/step! Lethal only if severely low DEX or already wounded
          const lethal = (target.dex <= 3 || target.criticalInjuries.length >= 1) && rng() < 0.36;
          if (lethal) {
            sys.giantKills = (sys.giantKills ?? 0) + 1;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantLocation,
              text: `THOOM! The Giant Homeowner’s colossal ${
                sys.giantLocation === 'forest' ? 'slippered boot' : 'heavy palm'
              } slams down across ${locLabel(state, sys.giantLocation)}, flattening ${target.name} before ${tp.subj} can reach cover!`,
              involvedIds: [target.id],
            });
            killTributeCb(target, 'the Giant Homeowner’s thunderous footstep', null, logs);
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantLocation,
              text: `THOOM! Shockwaves from the Giant Homeowner’s passing hurl ${target.name} into a ceramic bowl in ${locLabel(state, sys.giantLocation)}, bruising and rattling ${tp.obj} badly!`,
              involvedIds: [target.id],
            });
            applyCriticalInjury(
              state,
              target,
              {
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'stomach',
                woundType: 'concussion',
                isBlunt: true,
                daysRemaining: 2,
                causedByName: 'The Giant Homeowner',
                phaseLabel,
              },
              logs,
              phaseLabel
            );
          }
        } else {
          // Narrow escape + modest bread crumb scavenge (partial hunger, never instant full reset)
          if (sys.giantLocation === 'cornucopia' || sys.giantLocation === 'field') {
            target.hunger = Math.max(0, Number((target.hunger - 1.2).toFixed(1)));
            tbs.giantCrumbTrail = true;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantLocation,
              text: `Floorboards boom as the Giant Homeowner strides past ${locLabel(state, sys.giantLocation)} — ${target.name} ${
                tbs.giantRcVehicle
                  ? `zips under a salt shaker in ${tp.poss} ${tbs.giantRcVehicle}`
                  : 'presses flat behind a butter dish'
              } and pockets a couple fallen bread crumbs.`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantLocation,
              text: `Colossal footsteps rattle ${locLabel(state, sys.giantLocation)} as the Giant Homeowner walks through — ${target.name} ducks behind cover until the shadow passes.`,
              involvedIds: [target.id],
            });
          }
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 4. PROWLING HOUSECAT (Active Day & Night — Distractible by Lures!)
  // --------------------------------------------------------------------------
  if (isHousecatEnabled(state)) {
    const distracted = sys.giantCatDistractedPhases ?? 0;
    if (distracted > 0) {
      sys.giantCatDistractedPhases = distracted - 1;
      if (rng() < 0.5) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: sys.giantCatLocation ?? 'forest',
          text: `The Titanic Tabby Housecat remains distracted in ${locLabel(state, sys.giantCatLocation ?? 'forest')}, furiously batting at its toy lure while tributes slip past.`,
        });
      }
    } else {
      const stillAlive = getLiving(state);
      // Prefer stalking sectors with living tributes (especially crumb trails or forest/cornucopia)
      const populatedLocs = ALL_LOCATIONS.filter((l) => stillAlive.some((t) => t.location === l));
      sys.giantCatLocation =
        populatedLocs.length > 0 && rng() < 0.78
          ? pick(populatedLocs, rng)
          : pick(ALL_LOCATIONS, rng);

      const preyPool = stillAlive.filter((t) => t.location === sys.giantCatLocation);
      if (preyPool.length > 0 && rng() < 0.62) {
        const prey = pick(preyPool, rng);
        const pbs = ensureGiantTributeState(prey);
        const pp = getPronouns(prey);

        if (pbs.giantCatLure) {
          const lureUsed = pbs.giantCatLure;
          pbs.giantCatLure = null;
          const otherRoomRivals = stillAlive.filter(
            (r) =>
              r.id !== prey.id &&
              r.location !== sys.giantCatLocation &&
              (!prey.teamId || r.teamId !== prey.teamId)
          );
          if (!state.finalEventOccurred && otherRoomRivals.length > 0 && rng() < 0.45) {
            const rivalTarget = pick(otherRoomRivals, rng);
            const redirectLoc = rivalTarget.location;
            sys.giantCatLocation = redirectLoc;
            sys.giantCatDistractedPhases = 1;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: redirectLoc,
              text: `TACTICAL LURE! ${prey.name} aims ${pp.poss} ${lureUsed} toward ${locLabel(state, redirectLoc)} — sending the Titanic Tabby Housecat bounding straight toward ${rivalTarget.name}’s hiding spot!`,
              involvedIds: [prey.id, rivalTarget.id],
            });
          } else {
            sys.giantCatDistractedPhases = 2;
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: sys.giantCatLocation,
              text: `Clever! As gleaming yellow eyes lock onto ${prey.name} in ${locLabel(state, sys.giantCatLocation)}, ${prey.name} deploys ${pp.poss} ${lureUsed} — sending the Titanic Tabby Housecat pouncing harmlessly across the room for the next 2 phases!`,
              involvedIds: [prey.id],
            });
          }
        } else if (pbs.giantRcVehicle) {
          const vehName = pbs.giantRcVehicle;
          if (rng() < 0.76 + prey.dex * 0.02) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantCatLocation,
              text: `${prey.name} floors ${pp.poss} ${vehName} across ${locLabel(state, sys.giantCatLocation)}, drifting neatly between the Housecat’s swiping paws and escaping beneath a cabinet!`,
              involvedIds: [prey.id],
            });
          } else {
            pbs.giantRcVehicle = null;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantCatLocation,
              text: `SMASH! The Titanic Tabby Housecat bats ${prey.name}’s ${vehName} into the baseboard — wrecking the toy racer, though ${prey.name} bails out alive!`,
              involvedIds: [prey.id],
            });
          }
        } else {
          const escapeOdds = Math.min(
            0.9,
            0.46 + prey.dex * 0.045 + (pbs.giantGrappleHook ? 0.14 : 0)
          );
          if (rng() < escapeOdds) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantCatLocation,
              text: `The Titanic Tabby Housecat lunges across ${locLabel(state, sys.giantCatLocation)}, but ${prey.name} dives into a narrow crevice beneath an overturned teacup just out of claw’s reach!`,
              involvedIds: [prey.id],
            });
          } else if ((prey.criticalInjuries.length >= 1 || prey.dex <= 3) && rng() < 0.34) {
            sys.giantCatKills = (sys.giantCatKills ?? 0) + 1;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantCatLocation,
              text: `LETHAL POUNCE! The Titanic Tabby Housecat corners ${prey.name} in ${locLabel(state, sys.giantCatLocation)} and brings a thunderous clawed paw crashing down!`,
              involvedIds: [prey.id],
            });
            killTributeCb(prey, 'the Prowling Titanic Housecat', null, logs);
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: sys.giantCatLocation,
              text: `A razor-sharp claw from the Titanic Tabby Housecat grazes ${prey.name} in ${locLabel(state, sys.giantCatLocation)} before ${pp.subj} scrambles into a mousehole!`,
              involvedIds: [prey.id],
            });
            applyCriticalInjury(
              state,
              prey,
              {
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'stomach',
                woundType: 'cut',
                daysRemaining: 2,
                causedByName: 'Prowling Tabby Housecat',
                phaseLabel,
              },
              logs,
              phaseLabel
            );
          }
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 5. ROBOTIC VACUUM (ROOMBA) PATROL (Shag Carpet & Kitchen Floor Margin)
  // --------------------------------------------------------------------------
  if (isRoombaEnabled(state)) {
    // Runs on an automated schedule (active ~75% of phases; docks occasionally)
    const activeNow = rng() < 0.78;
    sys.giantRoombaActive = activeNow;
    sys.giantRoombaLocation = activeNow ? (rng() < 0.78 ? 'forest' : 'field') : 'forest';

    if (activeNow) {
      const victims = getLiving(state).filter((t) => t.location === sys.giantRoombaLocation);
      if (victims.length > 0 && rng() < 0.55) {
        const target = pick(victims, rng);
        const tbs = ensureGiantTributeState(target);
        const tp = getPronouns(target);

        if (tbs.giantCrumbTrail) {
          tbs.giantCrumbTrail = false;
        }

        if (tbs.giantGrappleHook || tbs.giantRcVehicle) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.giantRoombaLocation,
            text: `WHIRRR! The patrolling Robotic Vacuum barrels through ${locLabel(state, sys.giantRoombaLocation)} with spinning side-brushes — ${target.name} ${
              tbs.giantGrappleHook
                ? `zips up a sofa tassel with ${tp.poss} Paperclip Grappling Hook`
                : `outruns the bumper sensor in ${tp.poss} ${tbs.giantRcVehicle}`
            } while it vacuums up stray crumbs below!`,
            involvedIds: [target.id],
          });
        } else if (rng() < 0.52 + target.dex * 0.04) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.giantRoombaLocation,
            text: `BEEP-WHIRRR! The Robotic Vacuum’s headlights sweep across ${locLabel(state, sys.giantRoombaLocation)} — ${target.name} leaps onto a dropped television remote until the mechanical disk bumps past.`,
            involvedIds: [target.id],
          });
        } else if (target.pendingCriticalDeath || (target.criticalInjuries.length >= 2 && rng() < 0.45)) {
          sys.giantRoombaKills = (sys.giantRoombaKills ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.giantRoombaLocation,
            text: `ROARING INTAKE! Unable to climb clear in time, ${target.name} is swept straight into the Robotic Vacuum’s spinning roller brush across ${locLabel(state, sys.giantRoombaLocation)}!`,
            involvedIds: [target.id],
          });
          killTributeCb(target, 'the patrolling Robotic Vacuum (Roomba)', null, logs);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: sys.giantRoombaLocation,
            text: `WHAM! The Robotic Vacuum’s spinning side-brush clips ${target.name} across ${locLabel(state, sys.giantRoombaLocation)}, tossing ${tp.obj} bruised into a dust-bunny bank!`,
            involvedIds: [target.id],
          });
          applyCriticalInjury(
            state,
            target,
            {
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'left arm',
              woundType: 'cut',
              daysRemaining: 1.5,
              causedByName: 'Robotic Vacuum Patrol',
              phaseLabel,
            },
            logs,
            phaseLabel
          );
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 6. APPLIANCE CHAOS (Daytime) & NOCTURNAL HOUSEHOLD PESTS (Nighttime)
  // --------------------------------------------------------------------------
  if (isApplianceChaosEnabled(state)) {
    const aliveNow = getLiving(state);
    if (aliveNow.length === 0) return;

    if (!isNight) {
      // A) Garbage Disposal Countdown in Porcelain Kitchen Sink (`lake`)
      const countdown = sys.giantDisposalCountdown ?? 0;
      const inSink = aliveNow.filter((t) => t.location === 'lake');
      if (countdown > 0) {
        sys.giantDisposalCountdown = 0;
        sys.giantApplianceAlert = 'Garbage Disposal Roaring (Sink)';
        if (inSink.length > 0) {
          for (const t of inSink.slice(0, 2)) {
            if (!t.alive) continue;
            const tbs = ensureGiantTributeState(t);
            const tp = getPronouns(t);
            if (tbs.giantMatchboxRaft || tbs.giantGrappleHook) {
              if (!state.finalEventOccurred) {
                t.location = 'field';
                tbs.giantElevation = 'elevated';
              }
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                locationId: 'lake',
                text: `GARBAGE DISPOSAL ACTIVATED! As the Porcelain Sink drain erupts into a roaring vortex, ${t.name} ${
                  tbs.giantMatchboxRaft
                    ? `paddles ${tp.poss} Matchbox Raft to the rim`
                    : `winches up the steel wall with ${tp.poss} Paperclip Grappling Hook`
                } and escapes onto the Kitchen Counter!`,
                involvedIds: [t.id],
              });
            } else if (rng() < 0.56 + Math.max(t.str, t.dex) * 0.035) {
              if (!state.finalEventOccurred) {
                t.location = 'field';
                tbs.giantElevation = 'elevated';
              }
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                locationId: 'lake',
                text: `GARBAGE DISPOSAL ACTIVATED! ${t.name} claws desperately up a soapy spatula handle and scrambles onto the Kitchen Counter seconds before the drain vortex swallows the basin!`,
                involvedIds: [t.id],
              });
            } else if (rng() < 0.42) {
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                locationId: 'lake',
                text: `GARBAGE DISPOSAL ACTIVATED! The roaring sink vortex pulls ${t.name} off a slick porcelain plate and straight down into the grinding drain blades!`,
                involvedIds: [t.id],
              });
              killTributeCb(t, 'the Kitchen Sink Garbage Disposal', null, logs);
            } else {
              if (!state.finalEventOccurred) {
                t.location = 'field';
                tbs.giantElevation = 'elevated';
              }
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                locationId: 'lake',
                text: `GARBAGE DISPOSAL ACTIVATED! ${t.name} is slammed violently against the stainless drain rim before hauling ${tp.refl} onto the Kitchen Counter bleeding and gasping!`,
                involvedIds: [t.id],
              });
              applyCriticalInjury(
                state,
                t,
                {
                  id: makeEntryId(),
                  kind: 'wound',
                  bodyPart: 'right arm',
                  woundType: 'cut',
                  daysRemaining: 2,
                  causedByName: 'Kitchen Garbage Disposal',
                  phaseLabel,
                },
                logs,
                phaseLabel
              );
            }
          }
        }
      } else if (inSink.length > 0 && rng() < 0.34) {
        sys.giantDisposalCountdown = 1;
        sys.giantApplianceAlert = 'Sink Disposal Rumble (1 Phase!)';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'lake',
          text: `APPLIANCE WARNING — Water begins swirling in the Porcelain Sink as the Garbage Disposal motor hums to life! Anyone still in the sink next phase risks being pulled into the drain!`,
          involvedIds: inSink.map((t) => t.id),
        });
      } else {
        // Other Daytime Appliance / Indoor Climate Bursts
        const applianceRoll = rng();
        const counterTributes = aliveNow.filter((t) => t.location === 'field');
        if (applianceRoll < 0.33 && counterTributes.length > 0 && !state.finalEventOccurred) {
          // Toaster Pop-Up Launch
          const victim = pick(counterTributes, rng);
          const vp = getPronouns(victim);
          sys.giantApplianceAlert = 'Toaster Pop-Up Launch (Counter)';
          victim.location = 'cornucopia';
          ensureGiantTributeState(victim).giantElevation = 'elevated';
          if (rng() < 0.4 && victim.dex < 6) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: 'field',
              text: `KA-CHING! The colossal chrome Toaster snaps upward right beneath ${victim.name}, catapulting ${vp.obj} singed across the kitchen onto the Dining Tabletop!`,
              involvedIds: [victim.id],
            });
            applyCriticalInjury(
              state,
              victim,
              {
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'left arm',
                woundType: 'burn',
                daysRemaining: 1.5,
                causedByName: 'Kitchen Toaster Pop-Up',
                phaseLabel,
              },
              logs,
              phaseLabel
            );
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'movement',
              locationId: 'field',
              text: `KA-CHING! The giant Toaster springs open, launching ${victim.name} in a wild arc onto a soft linen napkin on the Dining Tabletop!`,
              involvedIds: [victim.id],
            });
          }
        } else if (applianceRoll < 0.62) {
          // Overhead Ceiling Fan Gale (Indoor Climate Event!)
          sys.giantApplianceAlert = 'Overhead Ceiling Fan Gale';
          const tableTributes = aliveNow.filter((t) => t.location === 'cornucopia');
          if (tableTributes.length > 0) {
            const blown = pick(tableTributes, rng);
            const bbs = ensureGiantTributeState(blown);
            const bp = getPronouns(blown);
            if (!state.finalEventOccurred && !bbs.giantGrappleHook && rng() < 0.55) {
              blown.location = 'forest';
              bbs.giantElevation = 'floor';
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                locationId: 'cornucopia',
                text: `INDOOR CLIMATE — OVERHEAD CEILING FAN GALE! Hurricane-force downdrafts sweep the Dining Tabletop, blowing ${blown.name} off the oak rim down into the Shag-Carpet Jungle!`,
                involvedIds: [blown.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: 'cornucopia',
                text: `INDOOR CLIMATE — OVERHEAD CEILING FAN GALE! Thunderous blades whip napkins and salt grains across the Dining Tabletop while ${blown.name} anchors ${bp.refl} behind a heavy silverware fork.`,
                involvedIds: [blown.id],
              });
            }
          }
        } else if (counterTributes.length > 0 && applianceRoll < 0.85) {
          // Boiling Pot Steam Cloud
          sys.giantApplianceAlert = 'Boiling Pot Steam Cloud (Counter)';
          const target = pick(counterTributes, rng);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: 'field',
            text: `APPLIANCE HAZARD — BOILING POT STEAM! A towering stockpot erupts in blinding white vapor across the Kitchen Counter, cloaking ${target.name} in dense indoor steam.`,
            involvedIds: [target.id],
          });
        }
      }
    } else {
      // NIGHTTIME NOCTURNAL PESTS (Colossal House Mouse, Black Widow Webs, Pantry Ant Colony)
      const crumbHolders = aliveNow.filter((t) => t.biomeState?.giantCrumbTrail);
      const pestRoll = rng();

      if (crumbHolders.length > 0 && pestRoll < 0.52) {
        const target = pick(crumbHolders, rng);
        const tbs = ensureGiantTributeState(target);
        const tp = getPronouns(target);
        tbs.giantCrumbTrail = false;

        if (rng() < 0.52) {
          // Colossal House Mouse raid
          sys.giantApplianceAlert = 'Colossal House Mouse Raid';
          if (rng() < 0.5 + target.str * 0.04) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: target.location,
              text: `NOCTURNAL PEST — Drawn by ${target.name}’s bread-crumb trail, a Colossal House Mouse charges across ${locLabel(state, target.location)}! ${target.name} drives it back with a fierce strike and ditches the crumbs.`,
              involvedIds: [target.id],
            });
          } else {
            target.treatedFood = Math.max(0, target.treatedFood - 1);
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: target.location,
              text: `NOCTURNAL PEST — A Colossal House Mouse tracks ${target.name}’s crumb trail in the dark, snapping at ${tp.obj} and snatching a ration before vanishing into the wall!`,
              involvedIds: [target.id],
            });
            applyCriticalInjury(
              state,
              target,
              {
                id: makeEntryId(),
                kind: 'wound',
                bodyPart: 'right leg',
                woundType: 'puncture',
                daysRemaining: 1.5,
                causedByName: 'Colossal House Mouse',
                phaseLabel,
              },
              logs,
              phaseLabel
            );
          }
        } else {
          // Pantry Ant Colony Raid
          sys.giantApplianceAlert = 'Pantry Ant Colony Swarm';
          target.treatedFood = Math.max(0, target.treatedFood - 1);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            text: `NOCTURNAL PEST — A marching column of giant Pantry Ants follows ${target.name}’s sugar-crumb trail in ${locLabel(state, target.location)}, forcing ${tp.obj} to abandon a food ration to break free!`,
            involvedIds: [target.id],
          });
        }
      } else {
        // Black Widow Spider Webs beneath the couch in Shag-Carpet Living Room
        const carpetTributes = aliveNow.filter((t) => t.location === 'forest');
        if (carpetTributes.length > 0 && rng() < 0.48) {
          const victim = pick(carpetTributes, rng);
          const vp = getPronouns(victim);
          sys.giantApplianceAlert = 'Black Widow Webs (Carpet)';
          if (rng() < 0.55 + Math.max(victim.str, victim.dex) * 0.04) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: 'forest',
              text: `NOCTURNAL PEST — ${victim.name} tangles in thick silk cables beneath the sofa cushions, slicing free before the Giant Black Widow descends from the springs!`,
              involvedIds: [victim.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: 'forest',
              text: `NOCTURNAL PEST — Stranded in thick Black Widow silk beneath the couch, ${victim.name} suffers a venomous fang-bite before wrenching ${vp.refl} loose into the shag carpet!`,
              involvedIds: [victim.id],
            });
            applyCriticalInjury(
              state,
              victim,
              {
                id: makeEntryId(),
                kind: 'poison',
                daysRemaining: 2,
                causedByName: 'Giant Black Widow Spider',
                phaseLabel,
              },
              logs,
              phaseLabel
            );
          }
        }
      }
    }
  }
}

// ============================================================================
// LIVE MAP OVERLAY
// ============================================================================

export function buildGiantHouseMapOverlay(state: EngineState): BiomeMapOverlayState {
  const sys = state.biomeSystemState ?? {};
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};

  const pushBadge = (
    loc: LocationId,
    label: string,
    tone: 'danger' | 'warn' | 'info' | 'magic'
  ) => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (isGiantRoutineEnabled(state) && sys.giantLocation) {
    entities.push({
      id: 'giant',
      name: sys.giantSleeping ? 'The Giant (Asleep)' : 'Giant Homeowner',
      location: sys.giantLocation,
      colorHex: sys.giantSleeping ? '#94A3B8' : '#F59E0B',
      icon: 'giant',
      detail: sys.giantSleeping ? 'Asleep Upstairs' : 'Thunderous Steps',
    });
  }

  if (isHousecatEnabled(state) && sys.giantCatLocation) {
    const distracted = (sys.giantCatDistractedPhases ?? 0) > 0;
    entities.push({
      id: 'giant_cat',
      name: distracted ? 'Tabby Cat (Distracted)' : 'Prowling Housecat',
      location: sys.giantCatLocation,
      colorHex: distracted ? '#38BDF8' : '#EA580C',
      icon: 'beast',
      detail: distracted ? `Lured (${sys.giantCatDistractedPhases}p)` : 'Stalking Prey',
    });
  }

  if (isRoombaEnabled(state) && sys.giantRoombaLocation) {
    entities.push({
      id: 'giant_roomba',
      name: sys.giantRoombaActive ? 'Robotic Vacuum' : 'Roomba (Docked)',
      location: sys.giantRoombaLocation,
      colorHex: sys.giantRoombaActive ? '#EF4444' : '#64748B',
      icon: 'borg',
      detail: sys.giantRoombaActive ? 'Sweeping Floor' : 'Recharging',
    });
  }

  // Elevation & Appliance Sector Badges
  pushBadge('forest', 'Floor Level', 'info');
  pushBadge('cornucopia', 'Elevated', 'warn');
  pushBadge('field', 'Elevated', 'warn');
  if ((sys.giantDisposalCountdown ?? 0) > 0) {
    pushBadge('lake', 'DISPOSAL ARMED!', 'danger');
  } else {
    pushBadge('lake', 'Sink Basin', 'info');
  }

  const parts: string[] = [];
  if (isGiantRoutineEnabled(state)) {
    parts.push(sys.giantSleeping ? 'Giant Asleep' : 'Giant Awake');
  }
  if (isHousecatEnabled(state)) {
    parts.push((sys.giantCatDistractedPhases ?? 0) > 0 ? 'Housecat Lured' : 'Housecat Prowling');
  }
  if (isRoombaEnabled(state)) {
    parts.push(sys.giantRoombaActive ? 'Roomba Active' : 'Roomba Docked');
  }
  if (sys.giantApplianceAlert) {
    parts.push(sys.giantApplianceAlert);
  }

  return {
    bannerTitle: sys.giantApplianceAlert
      ? `Giant’s House — ${sys.giantApplianceAlert}`
      : sys.giantSleeping
      ? 'Giant’s House — Nighttime (Giant Asleep · Pests Active)'
      : 'Giant’s House — Household Ecosystem Active',
    bannerDetail: parts.join(' · ') || 'Inch-tall indoor survival across elevated counters & carpet floor.',
    entities,
    sectorOverlays,
  };
}
