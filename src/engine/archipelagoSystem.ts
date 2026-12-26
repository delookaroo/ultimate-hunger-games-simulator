import {
  ARMORS,
  BiomeTributeState,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';

const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];
const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

interface ClockWedgeSpec {
  hour: number;
  name: string;
  loc: LocationId;
  hazardKind: 'lightning' | 'blood_rain' | 'acid_fog' | 'monkeys' | 'jabberjays' | 'tidal' | 'insects' | 'calm';
  summary: string;
}

const CLOCKWORK_SCHEDULE: ClockWedgeSpec[] = [
  { hour: 12, name: '12:00 Lightning Tree', loc: 'forest', hazardKind: 'lightning', summary: 'Towering bolt-scarred tree arcs lethal sky-lightning' },
  { hour: 1, name: '1:00 Blood Rain Wedge', loc: 'forest', hazardKind: 'blood_rain', summary: 'Warm blinding crimson downpour disorients camps' },
  { hour: 2, name: '2:00 Blistering Acid Fog', loc: 'field', hazardKind: 'acid_fog', summary: 'Caustic nerve-searing emerald mist rolls across sandbars' },
  { hour: 3, name: '3:00 Orange Monkey Mutts', loc: 'forest', hazardKind: 'monkeys', summary: 'Snarling orange baboon mutts swarm through the branches' },
  { hour: 4, name: '4:00 Jabberjay Torment', loc: 'forest', hazardKind: 'jabberjays', summary: 'Jabberjays shriek with the voices of loved ones' },
  { hour: 5, name: '5:00 Razor Coral Swell', loc: 'lake', hazardKind: 'tidal', summary: 'Jagged reef currents surge across the lagoon edge' },
  { hour: 6, name: '6:00 Calm Reef Interval', loc: 'field', hazardKind: 'calm', summary: 'Eerie tropical calm between clockwork chimes' },
  { hour: 7, name: '7:00 Flesh-Eating Swarm', loc: 'field', hazardKind: 'insects', summary: 'Clicking armored reef-beetles and stingers sweep the flats' },
  { hour: 8, name: '8:00 Spinning Undertow', loc: 'lake', hazardKind: 'tidal', summary: 'Whirlpool channels churn the briny saltwater lagoon' },
  { hour: 9, name: '9:00 Acid Vapor Drift', loc: 'field', hazardKind: 'acid_fog', summary: 'Stinging chemical haze creeps down the dunes' },
  { hour: 10, name: '10:00 Crushing Tidal Wave', loc: 'lake', hazardKind: 'tidal', summary: 'Towering tsunami wall slams out of the jungle into the lagoon' },
  { hour: 11, name: '11:00 Quiet Before Midnight', loc: 'cornucopia', hazardKind: 'calm', summary: 'Static crackles over the mangrove canopy before 12:00' },
];

function ensureBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'archipelago');
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function isArchipelagoBreakoutMode(state: EngineState): boolean {
  return (
    state.config.arenaThemeId === 'archipelago' &&
    (state.config.archipelagoMode ?? 'breakout') === 'breakout'
  );
}

export function getArchipelagoTributeTags(t: TributeState): string[] {
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs || !t.alive) return tags;
  if (bs.archHasWireSpool) tags.push('Beetee’s Wire Spool');
  if (bs.archDecodedClock) tags.push('Clock Decoded');
  if (bs.archInBreakoutCrew) tags.push('Breakout Alliance');
  if (t.armorId === 'arch_flotation_suit') tags.push('Flotation Suit');
  if ((bs.archBreadSignalCount ?? 0) > 0) tags.push(`Bread Code x${bs.archBreadSignalCount}`);
  if ((bs.archJabberjayTrauma ?? 0) > 0) tags.push('Jabberjay Trauma');
  if ((bs.archBloodRainBlindedTurns ?? 0) > 0) tags.push('Blood-Rain Blinded');
  return tags;
}

export function getArchipelagoCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  let bonus = 0;
  if (t.weaponId === 'arch_finnick_trident' && t.location === 'lake') bonus += 1.2;
  if (t.weaponId === 'arch_johanna_axe') bonus += 0.7;
  if (t.weaponId === 'arch_katniss_bow') bonus += 0.8;
  if (t.armorId === 'arch_flotation_suit' && t.location === 'lake') bonus += 0.9;
  if (bs?.archDecodedClock) bonus += 0.5;
  if ((bs?.archJabberjayTrauma ?? 0) > 0) bonus -= 0.9;
  if ((bs?.archBloodRainBlindedTurns ?? 0) > 0) bonus -= 0.6;
  return bonus;
}

export function getArchipelagoStealthDelta(t: TributeState): number {
  if (t.armorId === 'arch_camo_cloak') return 0.18;
  return 0;
}

/** Transfer Beetee's Wire Spool on combat kill — rivals can HIJACK the Breakout Plan for their own alliance! */
export function onArchipelagoCombatKill(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  if (state.config.arenaThemeId !== 'archipelago' || !winner.alive) return;
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  const lbs = loser.biomeState;
  if (lbs?.archHasWireSpool || sys.archWireSpoolHolderId === loser.id) {
    if (lbs) lbs.archHasWireSpool = false;
    const wbs = ensureBiome(winner);
    wbs.archHasWireSpool = true;
    sys.archWireSpoolHolderId = winner.id;

    const wasInCrew = Boolean(wbs.archInBreakoutCrew) || (sys.archBreakoutCrewIds ?? []).includes(winner.id);
    if (isArchipelagoBreakoutMode(state) && !wasInCrew && (sys.archBreakoutStage ?? 0) >= 2 && !sys.archBreakoutSucceeded) {
      // COUNTER-BREAKOUT HIJACK! Rival alliance seizes Beetee's wire spool and takes over the escape plan!
      for (const t of Object.values(state.tributes)) {
        if (t.biomeState) t.biomeState.archInBreakoutCrew = false;
      }
      const hijackCrew = winner.teamId
        ? Object.values(state.tributes).filter((m) => m.alive && m.teamId === winner.teamId)
        : [winner];
      for (const m of hijackCrew) {
        const mbs = ensureBiome(m);
        mbs.archInBreakoutCrew = true;
        mbs.archDecodedClock = true;
      }
      sys.archClockDecoded = true;
      sys.archBreakoutLeaderId = winner.id;
      sys.archBreakoutCrewIds = hijackCrew.map((m) => m.id);
      sys.archBreakoutStage = Math.max(2, Math.min(3, sys.archBreakoutStage ?? 2));
      sys.archCounterBreakoutCount = (sys.archCounterBreakoutCount ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `COUNTER-BREAKOUT HIJACK! Slaying ${loser.name} in ${locLabel(state, winner.location)}, ${winner.name} wrenches away Beetee’s gleaming alloy Wire Spool and hijacks the Forcefield Breakout plan for ${hijackCrew.length > 1 ? `their alliance (${hijackCrew.map((m) => m.name).join(', ')})` : 'themselves'} (Stage ${sys.archBreakoutStage}/5)!`,
        involvedIds: hijackCrew.map((m) => m.id),
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `BEETEE’S WIRE SPOOL SEIZED! ${winner.name} claims the gleaming gold alloy wire spool from ${loser.name} in ${locLabel(state, winner.location)}!`,
        involvedIds: [winner.id, loser.id],
      });
    }
  }
}

/** Main per-phase Clockwork Archipelago (Catching Fire) engine loop. */
export function runArchipelagoPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void,
  refreshTagsCb: (t: TributeState) => void
): void {
  if (state.config.arenaThemeId !== 'archipelago' || living.length === 0) return;
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  const breakoutMode = isArchipelagoBreakoutMode(state);

  // Initialize clockwork arena state
  if (sys.archClockHour === undefined) {
    sys.archClockHour = 1;
    sys.archBreakoutStage = 0;
    sys.archCornucopiaSpins = 0;
    sys.archSabotageCount = 0;
    sys.archBreakoutCrewIds = [];
  } else {
    // Advance clock 2–3 hours per phase so 12:00 Midnight Lightning returns regularly (~every 4–5 phases)
    const step = breakoutMode && (sys.archBreakoutStage ?? 0) >= 3 ? 3 : 2;
    const nextHour = ((sys.archClockHour - 1 + step) % 12) + 1;
    // Snap cleanly to 12:00 if crossing past 12 so the Lightning Tree strike isn't skipped!
    if (sys.archClockHour < 12 && sys.archClockHour + step >= 12) {
      sys.archClockHour = 12;
    } else {
      sys.archClockHour = nextHour;
    }
  }

  const wedge = CLOCKWORK_SCHEDULE.find((w) => w.hour === sys.archClockHour) ?? CLOCKWORK_SCHEDULE[0];
  sys.archActiveWedgeLoc = wedge.loc;
  sys.archActiveWedgeName = wedge.name;

  // Decay Jabberjay trauma & Blood Rain blindness each phase + allow teammates to comfort Jabberjay trauma!
  for (const t of living) {
    const bs = ensureBiome(t);
    if ((bs.archBloodRainBlindedTurns ?? 0) > 0) {
      bs.archBloodRainBlindedTurns = Math.max(0, (bs.archBloodRainBlindedTurns ?? 1) - 1);
      refreshTagsCb(t);
    }
    if ((bs.archJabberjayTrauma ?? 0) > 0) {
      const comforter = t.teamId
        ? living.find(
            (a) =>
              a.alive &&
              a.id !== t.id &&
              a.teamId === t.teamId &&
              a.location === t.location &&
              (a.biomeState?.archJabberjayTrauma ?? 0) === 0
          )
        : null;
      if (comforter && rng() < 0.65) {
        bs.archJabberjayTrauma = 0;
        refreshTagsCb(t);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `ALLY COMFORT: Seeing ${t.name} shaken by the Jabberjay cries in ${locLabel(state, t.location)}, ${comforter.name} steadies them — reminding them the voices are just Capitol recordings and restoring their battle focus!`,
          involvedIds: [comforter.id, t.id],
        });
      } else {
        bs.archJabberjayTrauma = Math.max(0, (bs.archJabberjayTrauma ?? 1) - 1);
        refreshTagsCb(t);
      }
    }
  }

  // Verify wire spool holder is still alive
  if (sys.archWireSpoolHolderId) {
    const holder = state.tributes[sys.archWireSpoolHolderId];
    if (!holder || !holder.alive) {
      sys.archWireSpoolHolderId = null;
      if ((sys.archBreakoutStage ?? 0) >= 2 && (sys.archBreakoutStage ?? 0) < 4) {
        sys.archBreakoutStage = 1;
      }
    }
  }

  // 1. "TICK-TOCK" CLOCK DECODING (INT discovery warns alliance of active wedges!)
  const undecoded = living.filter((t) => !t.biomeState?.archDecodedClock);
  if (undecoded.length > 0 && rng() < (sys.archClockDecoded ? 0.28 : 0.45)) {
    const thinker =
      undecoded.find((t) => t.int >= 3) ??
      undecoded.find((t) => t.int >= 2) ??
      pick(undecoded, rng);
    const bs = ensureBiome(thinker);
    bs.archDecodedClock = true;
    sys.archClockDecoded = true;
    // Share decoding with teammates!
    const allies = thinker.teamId
      ? living.filter((m) => m.teamId === thinker.teamId)
      : [thinker];
    for (const ally of allies) {
      ensureBiome(ally).archDecodedClock = true;
      refreshTagsCb(ally);
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `"TICK-TOCK!" Studying the rhythmic thunderbolts and jungle chimes, ${thinker.name} decodes the 12-hour Clockwork Arena wheel${allies.length > 1 ? ' and alerts their alliance' : ''} — letting them anticipate each active danger wedge!`,
      involvedIds: allies.map((a) => a.id),
    });
  }

  // 2. ACTIVE 12-HOUR CLOCKWORK WEDGE PULSE (Real mechanical hazard!)
  if (wedge.hazardKind !== 'calm') {
    const targetsInWedge = living.filter((t) => t.alive && t.location === wedge.loc);
    if (targetsInWedge.length > 0 && rng() < 0.58) {
      const target = pick(targetsInWedge, rng);
      const tbs = ensureBiome(target);
      const dodgedByClock = Boolean(tbs.archDecodedClock) && rng() < 0.62;
      const savedByFlotation =
        wedge.hazardKind === 'tidal' && target.armorId === 'arch_flotation_suit' && rng() < 0.72;

      if (dodgedByClock) {
        const nextHour = (wedge.hour % 12) + 1;
        const nextWedge = CLOCKWORK_SCHEDULE.find((w) => w.hour === nextHour);
        const nextHint =
          nextWedge && nextWedge.hazardKind !== 'calm'
            ? ` — warning allies that ${nextWedge.name} activates next!`
            : '!';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `CLOCKWORK CHIME [${wedge.name}]: Hearing the telltale chime across ${locLabel(state, wedge.loc)}, ${target.name} checks the sun-angle and sprints across the wedge line moments before ${wedge.summary.toLowerCase()}${nextHint}`,
          involvedIds: [target.id],
        });
      } else if (savedByFlotation) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `CLOCKWORK CHIME [${wedge.name}]: A crushing tidal surge slams ${locLabel(state, wedge.loc)}, but ${target.name}’s Quarter Quell Flotation Jumpsuit buoys them safely above the reef!`,
          involvedIds: [target.id],
        });
      } else if (wedge.hazardKind === 'blood_rain') {
        tbs.archBloodRainBlindedTurns = 1;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CLOCKWORK CHIME [1:00 BLOOD RAIN WEDGE]: Thick, warm crimson rain pours over ${locLabel(state, wedge.loc)}, blinding ${target.name}’s vision (-20% ambush spotting & -0.6 combat until wiped clear)!`,
          involvedIds: [target.id],
        });
      } else if (wedge.hazardKind === 'jabberjays') {
        tbs.archJabberjayTrauma = 2;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CLOCKWORK CHIME [4:00 JABBERJAY WEDGE]: Dozens of crested black Jabberjays descend on ${target.name} in ${locLabel(state, wedge.loc)}, shrieking in the agonized voices of their loved ones and shattering their focus!`,
          involvedIds: [target.id],
        });
      } else if (rng() < 0.20 && living.length > 2) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CLOCKWORK CHIME [${wedge.name}]: The invisible wedge snaps active in ${locLabel(state, wedge.loc)} — ${target.name} is overwhelmed as ${wedge.summary.toLowerCase()}!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, `the ${wedge.name} clockwork hazard`, null, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CLOCKWORK CHIME [${wedge.name}]: Caught inside the active wedge in ${locLabel(state, wedge.loc)}, ${target.name} scrambles out battered as ${wedge.summary.toLowerCase()}!`,
          involvedIds: [target.id],
        });
        injureCb(target, `${wedge.name} clockwork wedge`);
      }
      refreshTagsCb(target);
    }
  }

  // 3. SPINNING CORNUCOPIA RESET (Scramble & plunge tributes into saltwater!)
  if (!isNight && rng() < 0.14 && living.length >= 4) {
    sys.archCornucopiaSpins = (sys.archCornucopiaSpins ?? 0) + 1;
    const onCorn = living.filter((t) => t.alive && t.location === 'cornucopia');
    for (const c of onCorn) {
      c.location = 'lake';
      if (c.armorId !== 'arch_flotation_suit' && rng() < 0.40) {
        injureCb(c, 'Spinning Cornucopia centrifuge impact');
      }
    }
    // Scrambles orientation for undecoded tributes; decoded alliances must re-verify 12:00
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `SPINNING CORNUCOPIA RESET! Hidden sea-gears roar beneath the Golden Reef Cornucopia — the entire central island spins violently like a centrifuge${onCorn.length > 0 ? `, flinging ${onCorn.map((x) => x.name).join(', ')} into the Saltwater Lagoon` : ''}, scrambling every sector’s bearings!`,
      involvedIds: onCorn.map((x) => x.id),
    });
  }

  // 4. INVISIBLE FORCEFIELD DOME SHIMMER CHECK
  const outerTributes = living.filter((t) => t.alive && OUTER_LOCATIONS.includes(t.location));
  if (outerTributes.length > 0 && rng() < 0.18) {
    const walker = pick(outerTributes, rng);
    const wbs = ensureBiome(walker);
    if (walker.int >= 3 || wbs.archDecodedClock || rng() < 0.45) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `FORCEFIELD SHIMMER SPOTTED! Tossing a palm nut ahead along the outer ridge of ${locLabel(state, walker.location)}, ${walker.name} watches it sizzle against the invisible hexagonal Forcefield Dome and notes the subtle glowing chink overhead!`,
        involvedIds: [walker.id],
      });
    } else {
      wbs.archForcefieldBurns = (wbs.archForcefieldBurns ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `FORCEFIELD DOME REBOUND! Stepping too far along the rim of ${locLabel(state, walker.location)}, ${walker.name} slams straight into the invisible hexagonal Forcefield Dome and is blasted backward in blue sparks!`,
        involvedIds: [walker.id],
      });
      injureCb(walker, 'Forcefield Dome electrical shock');
    }
    refreshTagsCb(walker);
  }

  // 5. SPONSOR BREAD-ROLL SIGNALS (exact countdown to 12:00 Midnight Strike!)
  if (rng() < 0.24) {
    const lucky =
      (breakoutMode && sys.archBreakoutLeaderId && state.tributes[sys.archBreakoutLeaderId]?.alive && rng() < 0.55)
        ? state.tributes[sys.archBreakoutLeaderId]
        : pick(living, rng);
    const lbs = ensureBiome(lucky);
    lbs.archBreadSignalCount = (lbs.archBreadSignalCount ?? 0) + 1;
    lucky.treatedFood += 1;
    if (lucky.armorId === 'none' && ARMORS['arch_flotation_suit'] && rng() < 0.5) {
      lucky.armorId = 'arch_flotation_suit';
    }
    const hrsToMidnight = sys.archClockHour === 12 ? 12 : 12 - (sys.archClockHour ?? 1);
    const countdownNote =
      hrsToMidnight <= 4
        ? ` — ${hrsToMidnight} District rolls = ${hrsToMidnight} hour${hrsToMidnight === 1 ? '' : 's'} until the 12:00 Lightning Strike!`
        : ` — fresh rations carrying a coded District 13 rescue signal (${lbs.archBreadSignalCount} received)!`;
    logs.push({
      id: makeEntryId(),
      category: 'sponsor',
      text: `DISTRICT BREAD-ROLL PARACHUTE: A silver parachute delivers warm District-stamped bread rolls to ${lucky.name} in ${locLabel(state, lucky.location)}${countdownNote}`,
      involvedIds: [lucky.id],
    });
    refreshTagsCb(lucky);
  }

  // =========================================================================
  // 6. UNIQUE STORY MODE: 5-STEP CATCHING FIRE REBEL BREAKOUT QUEST
  // =========================================================================
  if (!breakoutMode || sys.archBreakoutSucceeded || living.length < 2) return;

  const stage = sys.archBreakoutStage ?? 0;

  // Step 0 -> 1: Clock Decoded unlocks the Breakout Plan
  if (stage === 0 && sys.archClockDecoded) {
    const planner =
      living.find((t) => t.biomeState?.archDecodedClock && t.int >= 2) ??
      living.find((t) => t.biomeState?.archDecodedClock) ??
      pick(living, rng);
    const crew = planner.teamId
      ? living.filter((m) => m.teamId === planner.teamId)
      : [planner, ...living.filter((m) => m.id !== planner.id && m.location === planner.location).slice(0, 2)];
    sys.archBreakoutStage = 1;
    sys.archBreakoutLeaderId = planner.id;
    sys.archBreakoutCrewIds = crew.map((c) => c.id);
    for (const m of crew) {
      ensureBiome(m).archInBreakoutCrew = true;
      refreshTagsCb(m);
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `BREAKOUT PLAN [STAGE 1/5 — CLOCK DECODED]: Realizing the 12:00 Lightning Tree strikes the same spot like clockwork, ${planner.name}${crew.length > 1 ? ` and ${crew.slice(1).map((c) => c.name).join(', ')}` : ''} hatch a daring plot to conduct the midnight bolt into the Forcefield Dome!`,
      involvedIds: crew.map((c) => c.id),
    });
    return;
  }

  // Keep Breakout crew refreshed with living teammates of the leader
  let leader = sys.archBreakoutLeaderId ? state.tributes[sys.archBreakoutLeaderId] : null;
  if (!leader || !leader.alive) {
    leader =
      living.find((t) => t.biomeState?.archInBreakoutCrew) ??
      living.find((t) => t.biomeState?.archHasWireSpool) ??
      living.find((t) => t.biomeState?.archDecodedClock) ??
      null;
    sys.archBreakoutLeaderId = leader ? leader.id : null;
  }
  if (!leader) return;

  const crewSet = new Set<string>(
    living
      .filter(
        (t) =>
          t.id === leader!.id ||
          (leader!.teamId && t.teamId === leader!.teamId) ||
          Boolean(t.biomeState?.archInBreakoutCrew)
      )
      .map((t) => t.id)
  );
  sys.archBreakoutCrewIds = [...crewSet];
  const crewMembers = living.filter((t) => crewSet.has(t.id));
  const rivals = living.filter((t) => !crewSet.has(t.id));

  // Step 1 -> 2: Claim Beetee's Insulated Wire Spool from the Golden Reef Cornucopia
  if (stage === 1 && rng() < 0.40) {
    const collector =
      crewMembers.find((m) => m.location === 'cornucopia') ??
      crewMembers.find((m) => m.int >= 2) ??
      leader;
    const cbs = ensureBiome(collector);
    cbs.archHasWireSpool = true;
    sys.archWireSpoolHolderId = collector.id;
    sys.archBreakoutStage = 2;
    if (collector.weaponId === 'fists' || WEAPONS[collector.weaponId]?.tier <= 2) {
      collector.weaponId = 'arch_wire_garrote';
    }
    refreshTagsCb(collector);
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `BREAKOUT PLAN [STAGE 2/5 — WIRE SPOOL CLAIMED]: Darting across the Golden Reef Cornucopia spokes, ${collector.name} secures Beetee’s gleaming gold-alloy Insulated Wire Spool!`,
      involvedIds: [collector.id],
    });
    return;
  }

  // Step 2 -> 3: Anchor the Wire around the 12:00 Lightning Tree in Mangrove Jungle
  if (stage === 2 && sys.archWireSpoolHolderId && rng() < 0.42) {
    const spoolBearer = state.tributes[sys.archWireSpoolHolderId];
    if (spoolBearer && spoolBearer.alive) {
      spoolBearer.location = 'forest';
      sys.archBreakoutStage = 3;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `BREAKOUT PLAN [STAGE 3/5 — LIGHTNING TREE RIGGED]: Deep inside the Mangrove Jungle, ${spoolBearer.name} coils Beetee’s conductive alloy wire tightly around the towering, scorched 12:00 Lightning Tree while allies watch the treeline!`,
        involvedIds: crewMembers.map((c) => c.id),
      });
    }
    return;
  }

  // Step 3 -> 4 (or Rival Sabotage / Counter-Breakout Hijack!): Unspool Wire down to the Forcefield / Saltwater Lagoon
  if (stage === 3 && sys.archWireSpoolHolderId) {
    // Rival Careers can detect & cut — or HIJACK — the wire!
    if (rivals.length > 0 && rng() < 0.36) {
      const saboteur = pick(rivals, rng);
      sys.archSabotageCount = (sys.archSabotageCount ?? 0) + 1;
      if (saboteur.int >= 1 && rng() < 0.35) {
        // Rival seizes the spool and hijacks the Breakout plan for their own team!
        const oldHolder = state.tributes[sys.archWireSpoolHolderId];
        if (oldHolder?.biomeState) oldHolder.biomeState.archHasWireSpool = false;
        for (const t of living) {
          if (t.biomeState) t.biomeState.archInBreakoutCrew = false;
        }
        const hijackCrew = saboteur.teamId
          ? living.filter((m) => m.teamId === saboteur.teamId)
          : [saboteur];
        for (const m of hijackCrew) {
          const mbs = ensureBiome(m);
          mbs.archInBreakoutCrew = true;
          mbs.archDecodedClock = true;
          refreshTagsCb(m);
        }
        ensureBiome(saboteur).archHasWireSpool = true;
        sys.archWireSpoolHolderId = saboteur.id;
        sys.archBreakoutLeaderId = saboteur.id;
        sys.archBreakoutCrewIds = hijackCrew.map((m) => m.id);
        sys.archBreakoutStage = 2;
        sys.archCounterBreakoutCount = (sys.archCounterBreakoutCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `COUNTER-BREAKOUT HIJACK! Ambushing the wire team in the mangroves, ${saboteur.name} cuts the line, steals Beetee’s Wire Spool, and hijacks the Forcefield Escape Plan for ${hijackCrew.length > 1 ? `their alliance (${hijackCrew.map((m) => m.name).join(', ')})` : 'themselves'} (Stage 2/5)!`,
          involvedIds: [saboteur.id, leader.id],
        });
      } else {
        sys.archBreakoutStage = 2;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `WIRE SABOTAGE! Stumbling across the gleaming alloy line snaking through the jungle, rival ${saboteur.name} slashes the wire apart and ambushes the decoy line — setting the Breakout Plan back to Stage 2/5!`,
          involvedIds: [saboteur.id, leader.id],
        });
        if (crewMembers.length > 0 && rng() < 0.45) {
          injureCb(pick(crewMembers, rng), `rival wire ambush by ${saboteur.name}`);
        }
      }
      return;
    }

    if (rng() < 0.50) {
      const runner = crewMembers[crewMembers.length - 1] ?? leader;
      runner.location = 'lake';
      sys.archBreakoutStage = 4;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `BREAKOUT PLAN [STAGE 4/5 — WIRE STRUNG TO FORCEFIELD]: Racing downhill past the mangrove roots while allies draw off hunters, ${runner.name} drags the conductive wire all the way to the Saltwater Lagoon edge beneath the shimmering hexagonal chink in the Forcefield Dome — waiting for 12:00!`,
        involvedIds: crewMembers.map((c) => c.id),
      });
      return;
    }
  }

  // Step 4 -> 5: TRUE 12:00 MIDNIGHT LIGHTNING STRIKE — SHATTER THE FORCEFIELD DOME!
  if (stage === 4 && sys.archWireSpoolHolderId) {
    // One last chance for rivals to sabotage before 12:00!
    if (sys.archClockHour !== 12 && rivals.length > 0 && rng() < 0.30) {
      const saboteur = pick(rivals, rng);
      sys.archBreakoutStage = 3;
      sys.archSabotageCount = (sys.archSabotageCount ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `LAST-SECOND WIRE CUT! Minutes before the 12:00 strike, ${saboteur.name} severs the wire near the beach — forcing the Breakout Alliance to scramble back and splice the line (Stage 3/5)!`,
        involvedIds: [saboteur.id, leader.id],
      });
      return;
    }

    if (sys.archClockHour === 11) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `11:00 — ONE HOUR TO MIDNIGHT! Static electricity hums along Beetee’s gold alloy wire from the Lightning Tree to the Forcefield Dome as ${crewMembers.map((c) => c.name).join(', ')} brace for the 12:00 strike!`,
        involvedIds: crewMembers.map((c) => c.id),
      });
      return;
    }

    // Trigger STRICTLY on the true 12:00 Midnight Strike!
    if (sys.archClockHour === 12) {
      const shooter =
        crewMembers.find((m) => m.weaponId === 'arch_katniss_bow' || WEAPONS[m.weaponId]?.style === 'ranged') ??
        leader;
      sys.archBreakoutStage = 5;
      sys.archBreakoutSucceeded = true;

      // Extract the living Breakout crew (+ any living teammates) — non-crew rivals left behind are captured by the Capitol!
      const extracted = crewMembers.filter((m) => m.alive);
      sys.archBreakoutExtractedIds = extracted.map((m) => m.id);

      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `BREAKOUT PLAN [STAGE 5/5 — THE FORCEFIELD SHATTERS!]: Twelve thunderous chimes shake the island! As a blinding bolt slams into the Lightning Tree, ${shooter.name} wraps the electrified wire around an arrow and fires it straight into the glowing chink in the sky! Blue-white lightning surges up the cable — SHATTERING THE ARENA FORCEFIELD DOME IN A RAIN OF BURNING SHARDS!`,
        involvedIds: extracted.map((m) => m.id),
      });

      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `DISTRICT 13 HOVERCRAFT EXTRACTION: Descending through the blown-open storm clouds, a matte-black Rebel Hovercraft locks harnesses onto ${extracted.map((m) => m.name).join(', ')} and lifts them clear of the collapsing Clockwork Arena! The 75th Quarter Quell is broken open!`,
        involvedIds: extracted.map((m) => m.id),
      });

      // Immediately finish the simulation with the Breakout Crew as Victors!
      state.gameOver = true;
      state.victorIds = extracted.map((m) => m.id);
      state.victoryMessage =
        extracted.length === 1
          ? `REBEL BREAKOUT EXTRACTION! ${extracted[0].name} shattered the Clockwork Forcefield Dome with Beetee’s lightning wire and was rescued by District 13 hovercraft!`
          : `REBEL BREAKOUT EXTRACTION! ${extracted.map((m) => m.name).join(', ')} shattered the Clockwork Forcefield Dome and escaped the 75th Quarter Quell aboard a District 13 hovercraft!`;
    }
  }
}

export interface ArchipelagoMapEntity {
  id: string;
  name: string;
  location: LocationId;
  colorHex: string;
  icon: 'army' | 'beast' | 'borg' | 'clone' | 'dino' | 'flood' | 'ghost' | 'giant' | 'krampus' | 'ring';
  detail: string;
}

export function getArchipelagoMapOverlay(state: EngineState): {
  entities: ArchipelagoMapEntity[];
  sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>>;
  bannerTitle: string;
  bannerDetail: string;
} {
  const sys = state.biomeSystemState ?? {};
  const entities: ArchipelagoMapEntity[] = [];
  const sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>> = {};

  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorBadges[loc]) sectorBadges[loc] = [];
    sectorBadges[loc]!.push({ label, tone });
  };

  const hour = sys.archClockHour ?? 1;
  const activeLoc = sys.archActiveWedgeLoc ?? 'forest';
  const activeName = sys.archActiveWedgeName ?? `${hour}:00 Wedge`;
  pushBadge(activeLoc, `${hour}:00 ACTIVE WEDGE`, hour === 12 ? 'magic' : 'danger');
  pushBadge('forest', '12:00 LIGHTNING TREE', 'warn');

  if (sys.archWireSpoolHolderId) {
    const holder = state.tributes[sys.archWireSpoolHolderId];
    if (holder && holder.alive) {
      entities.push({
        id: 'arch_wire_spool',
        name: `Beetee’s Wire (${holder.name})`,
        location: holder.location,
        colorHex: '#FACC15',
        icon: 'ring',
        detail: `Breakout Stage ${sys.archBreakoutStage ?? 0}/5`,
      });
    }
  }

  const breakoutMode = isArchipelagoBreakoutMode(state);
  return {
    entities,
    sectorBadges,
    bannerTitle: breakoutMode
      ? `Clockwork Wheel: ${activeName} · Rebel Breakout Stage ${sys.archBreakoutStage ?? 0}/5`
      : `Clockwork Wheel: ${activeName} (Quarter Quell)`,
    bannerDetail: breakoutMode
      ? sys.archClockDecoded
        ? `Clock Decoded · ${sys.archWireSpoolHolderId ? 'Wire Spool Active' : 'Wire Spool at Cornucopia'} · Sabotages: ${sys.archSabotageCount ?? 0}`
        : 'Decode the 12-hour clock, claim Beetee’s Wire Spool, and strike the Forcefield at 12:00'
      : `12-Hour Rotating Danger Wedges · Cornucopia Spins: ${sys.archCornucopiaSpins ?? 0}`,
  };
}
