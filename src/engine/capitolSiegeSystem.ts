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

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

export interface CapitolStageDef {
  stage: 1 | 2 | 3 | 4 | 5;
  title: string;
  loc: LocationId;
  podPool: string[];
  enemyLabel: string;
}

export const CAPITOL_SIEGE_STAGES: CapitolStageDef[] = [
  {
    stage: 1,
    title: 'Outer Capitol Barricades',
    loc: 'field',
    podPool: ['Tracker-Pod Mine', 'Net-Drop Snare Pod', 'Sniper Turret Pod'],
    enemyLabel: 'Capitol Perimeter Peacekeepers',
  },
  {
    stage: 2,
    title: 'Pod-Mined Marble Boulevards',
    loc: 'field',
    podPool: ['Black Tar Wave Pod', 'Light-Beam Incinerator Grid', 'Spinning Meat Grinder Pod'],
    enemyLabel: 'Armored Peacekeeper Squads',
  },
  {
    stage: 3,
    title: 'The Transfer Sewer Tunnels',
    loc: 'forest',
    podPool: ['Flesh-Melting Mist Pod', 'Sluice-Gate Ambush Pod', 'Flooded Conduit Trap'],
    enemyLabel: 'Pale Whispering Lizard Mutts',
  },
  {
    stage: 4,
    title: 'Tigris’s District & Refugee Streets',
    loc: 'lake',
    podPool: ['Silver Parachute Double-Wave Bomb', 'Hovercraft Searchlight Sweep', 'White-Rose Neuro-Gas Pod'],
    enemyLabel: 'Peacekeeper Hovercraft Patrols',
  },
  {
    stage: 5,
    title: 'City Circle & President Snow’s Mansion',
    loc: 'cornucopia',
    podPool: ['Mansion Perimeter Incinerator Grid', 'White-Rose Laser Turrets', 'City Circle Parachute Barrage'],
    enemyLabel: 'President Snow’s Elite Mansion Guard',
  },
];

const STANDARD_POD_NAMES = [
  'Black Tar Wave',
  'Meat Grinder Blade',
  'Light-Beam Incinerator',
  'Flesh-Melting Mist',
  'Tracker-Pod Mine',
  'Silver Parachute Bomb',
];

function ensureBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'capitol_city');
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function isCapitolSiegeMode(state: EngineState): boolean {
  return (
    state.config.arenaThemeId === 'capitol_city' &&
    (state.config.capitolMode ?? 'siege') === 'siege'
  );
}

export function getCapitolTributeTags(t: TributeState): string[] {
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs || !t.alive) return tags;
  if (bs.hasHolo) tags.push('Rebel Holo-Map');
  if (bs.capitolHasDisguise || t.armorId === 'capitol_disguise_cloak') tags.push('Tigris Disguise');
  if (bs.capitolHasNightlock) tags.push('Nightlock Pill');
  if ((bs.capitolPodDisarms ?? 0) > 0) tags.push(`Pods Cleared: ${bs.capitolPodDisarms}`);
  if ((bs.capitolPropoHeroism ?? 0) > 0) tags.push('Star Squad Propo');
  return tags;
}

export function getCapitolCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  let bonus = 0;
  if (t.weaponId === 'capitol_explosive_arrow') bonus += 1.0;
  else if (t.weaponId === 'capitol_holo_rifle') bonus += 0.9;
  else if (t.weaponId === 'capitol_incendiary_bow' && t.location === 'forest') bonus += 1.1;
  if (bs?.hasHolo) bonus += 0.6;
  if ((bs?.capitolPropoHeroism ?? 0) > 0) bonus += 0.5;
  return bonus;
}

export function getCapitolStealthDelta(t: TributeState): number {
  if (t.armorId === 'capitol_disguise_cloak' || t.biomeState?.capitolHasDisguise) return 0.22;
  return 0;
}

/**
 * Initialize Capitol Siege Co-Op state (called at start of game or first phase).
 * Rolls per-game Capitol defense fortification scalar calibrated so the Capitol
 * wins ~20% of runs across ALL roster sizes (12, 24, 36, 48+ tributes).
 */
export function initCapitolSiegeState(state: EngineState, rng: () => number): void {
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  const totalTributes = state.tributeOrder.length;
  sys.capitolInitialRosterCount = totalTributes;
  sys.capitolSiegeStage = 1;
  sys.capitolSiegeProgress = 0;
  sys.capitolSiegeCompleted = false;
  sys.capitolSiegeOutcome = null;
  sys.capitolPodsCleared = 0;
  sys.capitolPeacekeepersDefeated = 0;
  sys.capitolMuttsSlain = 0;
  sys.capitolTigrisFound = false;
  sys.capitolHoloSelfDestructs = 0;

  // Calibration curve: ~20% of runs hit an Iron Ring Capitol Defense Lockdown (high lethality),
  // while ~80% face fierce-but-surmountable Capitol defenses where Star Squad pushes through!
  const regimeRoll = rng();
  if (regimeRoll < 0.20) {
    sys.capitolDefenseIntensity = 1.68 + rng() * 0.28; // Iron Ring Lockdown (Capitol-favored)
  } else if (regimeRoll < 0.45) {
    sys.capitolDefenseIntensity = 1.08 + rng() * 0.20; // Heavy Resistance (nail-biter!)
  } else {
    sys.capitolDefenseIntensity = 0.70 + rng() * 0.26; // Standard / Rebel Momentum
  }
}

/**
 * Shared Mockingjay events for Standard PvP Capitol Mode:
 * Authentic Gamemaker Pods, Holo-Map + "Nightlock, Nightlock, Nightlock" self-destruct,
 * Tigris's Safe House, Whispering Sewer Lizard Mutts, Peacekeeper Patrols & Silver Parachutes.
 */
function runCapitolStandardPhase(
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
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  // 1. Scavenge Rebel Holo-Map (high-INT priority)
  const withoutHolo = living.filter((t) => !t.biomeState?.hasHolo);
  if (withoutHolo.length > 0 && rng() < 0.36) {
    const finder = withoutHolo.find((t) => t.int >= 2) ?? pick(withoutHolo, rng);
    const fbs = ensureBiome(finder);
    fbs.hasHolo = true;
    fbs.capitolHasNightlock = true;
    refreshTagsCb(finder);
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `REBEL HOLO-MAP RECOVERED: ${finder.name} salvages a glowing Star Squad Holo scanner and a Nightlock capsule in ${locLabel(state, finder.location)}, illuminating hidden Capitol Pods on their map!`,
      involvedIds: [finder.id],
    });
  }

  // 2. Authentic Capitol Pod Encounter
  if (sys.capitolPods && rng() < 0.62) {
    const activeLocs = ALL_LOCATIONS.filter(
      (loc) =>
        (sys.capitolPods![loc]?.hidden.length ?? 0) > 0 &&
        living.some((t) => t.location === loc)
    );
    if (activeLocs.length > 0) {
      const loc = pick(activeLocs, rng);
      const target = pick(living.filter((t) => t.location === loc), rng);
      const tbs = ensureBiome(target);
      const podName = sys.capitolPods[loc].hidden[0] || pick(STANDARD_POD_NAMES, rng);

      if (tbs.hasHolo || (target.int >= 3 && rng() < 0.50)) {
        sys.capitolPods[loc].hidden.shift();
        sys.capitolPods[loc].triggered.push(`${podName} (Disarmed)`);
        tbs.capitolPodDisarms = (tbs.capitolPodDisarms ?? 0) + 1;
        sys.capitolPodsCleared = (sys.capitolPodsCleared ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `HOLO POD ALERT! ${target.name}’s Holo chimes crimson — spotting a recessed ${podName} Pod in ${locLabel(state, loc)} and detonating it safely from behind marble cover!`,
          involvedIds: [target.id],
        });
      } else {
        sys.capitolPods[loc].hidden.shift();
        sys.capitolPods[loc].triggered.push(podName);
        if (target.dex >= 3 && rng() < 0.55) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `CAPITOL POD TRIGGERED! ${target.name} trips a hidden ${podName} Pod in ${locLabel(state, loc)}, diving behind shattered granite columns with searing shrapnel wounds!`,
            involvedIds: [target.id],
          });
          injureCb(target, `Capitol ${podName} Pod`);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `CAPITOL POD DETONATION! A hidden ${podName} Pod erupts beneath ${target.name} in ${locLabel(state, loc)}, killing ${target.name} instantly!`,
            involvedIds: [target.id],
          });
          killTributeCb(target, `a hidden Capitol ${podName} Pod`, null, logs);
        }
      }
      refreshTagsCb(target);
    }
  }

  // 3. Tigris's Underground Fur-Shop Safe House (heal + disguise cloak)
  if (rng() < 0.20) {
    const seeker = living.find((t) => t.criticalInjuries.length > 0) ?? pick(living, rng);
    if (seeker && seeker.alive) {
      const sbs = ensureBiome(seeker);
      sbs.capitolVisitedTigris = true;
      sbs.capitolHasDisguise = true;
      if (seeker.criticalInjuries.length > 0) seeker.criticalInjuries.shift();
      seeker.treatedFood += 1;
      if (seeker.armorId === 'none' || seeker.armorId === 'capitol_padded_parka') {
        if (ARMORS['capitol_disguise_cloak']) seeker.armorId = 'capitol_disguise_cloak';
      }
      refreshTagsCb(seeker);
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: `TIGRIS’S UNDERGROUND SAFE HOUSE: Slipping beneath a shuttered Capitol fur shop, ${seeker.name} receives shelter from Tigris — mending wounds, eating warm broth, and donning a fur-trimmed Capitol Disguise Cloak!`,
        involvedIds: [seeker.id],
      });
    }
  }

  // 4. Whispering Sewer Lizard Mutts (+ "Nightlock, Nightlock, Nightlock" Holo Self-Destruct!)
  const inSewers = living.filter((t) => t.alive && t.location === 'forest');
  if (inSewers.length > 0 && rng() < (isNight ? 0.42 : 0.26)) {
    const victim = pick(inSewers, rng);
    const vbs = ensureBiome(victim);
    if (vbs.hasHolo && victim.criticalInjuries.length >= 1 && rng() < 0.40) {
      vbs.hasHolo = false;
      sys.capitolHoloSelfDestructs = (sys.capitolHoloSelfDestructs ?? 0) + 1;
      sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 4;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `"NIGHTLOCK, NIGHTLOCK, NIGHTLOCK!" Cornered in the Transfer Sewer Tunnels by whispering pale Lizard Mutts, ${victim.name} triggers their Holo self-destruct and hurls it into the swarm — vaporizing the pack in a blinding shockwave!`,
        involvedIds: [victim.id],
      });
    } else if (victim.weaponId === 'capitol_incendiary_bow' || victim.weaponId === 'capitol_explosive_arrow' || victim.str + victim.dex >= 6) {
      sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 2;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `SEWER LIZARD MUTTS REPELLED! Hissing voices echo through the Transfer Tunnels as pale bipedal Lizard Mutts lunge at ${victim.name}, who blasts them back into the dark water!`,
        involvedIds: [victim.id],
      });
    } else if (rng() < 0.34 && living.length > 2) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `SEWER LIZARD MUTT AMBUSH! Whispering ${victim.name}’s name in the pitch-black Transfer Tunnels, a pack of pale Lizard Mutts drags ${victim.name} under the crimson water!`,
        involvedIds: [victim.id],
      });
      killTributeCb(victim, 'a pack of whispering Capitol Sewer Lizard Mutts', null, logs);
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `LIZARD MUTT SLASH! ${victim.name} barely escapes a whispering Lizard Mutt pack in the Transfer Tunnels, clambering up an iron ladder with deep claw gashes!`,
        involvedIds: [victim.id],
      });
      injureCb(victim, 'Sewer Lizard Mutt claws');
    }
    refreshTagsCb(victim);
  }

  // 5. Peacekeeper Hovercraft Sweep & Silver Parachute Double-Wave Bombing
  if (rng() < 0.24 && living.length > 2) {
    const target = pick(living, rng);
    const tbs = ensureBiome(target);
    if (tbs.capitolHasDisguise || target.armorId === 'capitol_disguise_cloak') {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `DISGUISE BYPASS: Blending into a column of fleeing Capitol citizens in ${locLabel(state, target.location)}, ${target.name} slips cleanly past a low-flying Peacekeeper Hovercraft searchlight!`,
        involvedIds: [target.id],
      });
    } else if (rng() < 0.24) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `SILVER PARACHUTE DOUBLE-WAVE! Shimmering silver parachutes drift over ${locLabel(state, target.location)} — ${target.name} is caught in the devastating second detonation wave!`,
        involvedIds: [target.id],
      });
      killTributeCb(target, 'a Capitol Silver Parachute double-wave blast', null, logs);
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `PEACEKEEPER HOVERCRAFT SWEEP: White armored Peacekeepers strafe ${locLabel(state, target.location)}, grazing ${target.name} as they dive through a shattered storefront!`,
        involvedIds: [target.id],
      });
      injureCb(target, 'Peacekeeper hovercraft strafe');
    }
  }
}

/**
 * UNIQUE STORY MODE: Co-Op "Storm President Snow's Mansion" Rebellion Siege!
 * All tributes fight together as Star Squad / Rebel Strike Force across 5 stages.
 * Obstacles and lethality scale directly with roster size N so Capitol wins ~20%
 * across 12, 24, 36, and 48+ tribute rosters!
 */
function runCapitolSiegeCoopPhase(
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
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  if (!sys.capitolSiegeStage || !sys.capitolDefenseIntensity) {
    initCapitolSiegeState(state, rng);
  }
  if (sys.capitolSiegeCompleted) return;

  const stageNum = (sys.capitolSiegeStage ?? 1) as 1 | 2 | 3 | 4 | 5;
  const stageDef = CAPITOL_SIEGE_STAGES[stageNum - 1];
  const intensity = sys.capitolDefenseIntensity ?? 1.0;

  // Move all living rebels together into the active Siege Stage sector
  for (const t of living) {
    t.location = stageDef.loc;
    // Keep Rebel rations/water topped up enough that starvation doesn't derail the siege
    if (t.treatedFood < 1 && rng() < 0.45) t.treatedFood += 1;
    if (t.treatedWater < 1 && rng() < 0.45) t.treatedWater += 1;
  }

  // Ensure squad has up to 2 Rebel Holo-Map bearers (helps spot pods and enables iconic Nightlock saves)
  const holoHolders = living.filter((t) => t.biomeState?.hasHolo);
  const desiredHolos = living.length >= 16 ? 2 : 1;
  if (holoHolders.length < desiredHolos && rng() < (holoHolders.length === 0 ? 0.65 : 0.38)) {
    const candidates = living.filter((t) => !t.biomeState?.hasHolo);
    if (candidates.length > 0) {
      const scout = candidates.find((t) => t.int >= 2) ?? pick(candidates, rng);
      ensureBiome(scout).hasHolo = true;
      ensureBiome(scout).capitolHasNightlock = true;
      refreshTagsCb(scout);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `STAR SQUAD HOLO SYNC: ${scout.name} boots up a salvaged Rebel Holo-Map in ${stageDef.title}, illuminating the Capitol’s recessed Gamemaker Pods for the whole strike force!`,
        involvedIds: [scout.id],
      });
    }
  }

  // Stage 4 special: Tigris's Underground Fur-Shop Safe House refuge!
  if (stageNum === 4 && !sys.capitolTigrisFound && rng() < 0.65) {
    sys.capitolTigrisFound = true;
    const healed: string[] = [];
    for (const t of living) {
      const bs = ensureBiome(t);
      bs.capitolVisitedTigris = true;
      bs.capitolHasDisguise = true;
      if (t.criticalInjuries.length > 0) {
        t.criticalInjuries.shift();
        healed.push(t.name);
      }
      refreshTagsCb(t);
    }
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      text: `TIGRIS’S UNDERGROUND SAFE HOUSE! Ducking into a shadowed fur-shop cellar off the refugee avenues, the Rebel Strike Force receives shelter from Tigris — donning Capitol Disguise Cloaks${healed.length > 0 ? ` and patching up ${healed.slice(0, 4).join(', ')}` : ''} before the final push on City Circle!`,
      involvedIds: living.slice(0, 6).map((t) => t.id),
    });
  }

  // Rebel Propo Morale & Equipment Drop (helps strong squads push through!)
  if (!isNight && rng() < 0.40) {
    const hero = pick(living, rng);
    const hbs = ensureBiome(hero);
    hbs.capitolPropoHeroism = (hbs.capitolPropoHeroism ?? 0) + 1;
    if (hero.weaponId === 'fists' || (WEAPONS[hero.weaponId]?.tier ?? 0) < 3) {
      hero.weaponId = rng() < 0.5 ? 'capitol_explosive_arrow' : 'capitol_rebel_carbine';
    }
    if (hero.armorId === 'none' || hero.armorId === 'capitol_padded_parka') {
      if (ARMORS['capitol_rebel_vest']) hero.armorId = 'capitol_rebel_vest';
    }
    refreshTagsCb(hero);
    logs.push({
      id: makeEntryId(),
      category: 'sponsor',
      text: `DISTRICT 13 PROPO BROADCAST: Standing defiant amid the marble rubble of ${stageDef.title}, ${hero.name} rallies the Rebel Strike Force with fresh District 13 munitions and a broadcast beamed across Panem!`,
      involvedIds: [hero.id],
    });
  }

  // =========================================================================
  // ROSTER-SCALED CAPITOL GAUNTLET (Scales obstacle count linearly with N!)
  // =========================================================================
  const aliveNow = living.filter((t) => t.alive);
  const startN = Math.max(6, sys.capitolInitialRosterCount ?? aliveNow.length);
  const hasSquadHolo = aliveNow.some((t) => t.biomeState?.hasHolo);
  const hasDisguise = aliveNow.some((t) => t.biomeState?.capitolHasDisguise);
  const isIronRing = intensity >= 1.55;

  // Number of Capitol obstacle encounters scales proportionally to CURRENT living squad size!
  // Normal runs test ~25-31% of squad per phase -> ~48-60% squad survives a gritty 5-stage march.
  // Iron Ring Lockdown escalates smoothly into Stage 4-5 so squads fight to Snow's Mansion gates!
  const rawEncounters = isIronRing
    ? aliveNow.length *
      (stageNum <= 2 ? 0.28 : stageNum === 3 ? 0.34 : stageNum === 4 ? 0.44 : 0.58)
    : aliveNow.length * (0.24 + (intensity - 0.70) * 0.14);
  const encounterCount = Math.max(
    1,
    Math.min(aliveNow.length, Math.floor(rawEncounters) + (rng() < rawEncounters % 1 ? 1 : 0))
  );

  // Shuffle living rebels to pick who faces this phase's pods / Peacekeepers / Mutts
  const shuffled = [...aliveNow].sort(() => rng() - 0.5);
  const tested = shuffled.slice(0, encounterCount);

  const holoMitigation = hasSquadHolo ? 0.06 : 0;
  const disguiseMitigation = hasDisguise && stageNum >= 4 ? 0.05 : 0;
  const stageEscalation = (stageNum - 1) * 0.038;

  let phaseKills = 0;
  let phaseClears = 0;

  for (const rebel of tested) {
    if (!rebel.alive) continue;
    const rbs = ensureBiome(rebel);
    const podName = pick(stageDef.podPool, rng);
    const wepTier = WEAPONS[rebel.weaponId]?.tier ?? 0;
    const armTier = ARMORS[rebel.armorId]?.tier ?? 0;
    const statEdge = (rebel.str + rebel.dex + rebel.int) * 0.011 + (wepTier + armTier) * 0.011;

    const baseLethal = isIronRing
      ? (stageNum <= 2 ? 0.34 : stageNum === 3 ? 0.44 : stageNum === 4 ? 0.58 : 0.78) +
        (intensity - 1.55) * 0.28 -
        holoMitigation * 0.45 -
        statEdge * 0.55
      : 0.30 + stageEscalation + (intensity - 0.85) * 0.22 - holoMitigation - disguiseMitigation - statEdge;

    const lethalChance = Math.max(0.08, Math.min(0.88, baseLethal));
    const roll = rng();

    // Heroic "Nightlock, Nightlock, Nightlock" Holo Self-Destruct save in Stage 3 (Sewers) or Stage 5!
    if (
      roll < lethalChance &&
      rbs.hasHolo &&
      (stageNum === 3 || stageNum === 5) &&
      rng() < 0.68
    ) {
      rbs.hasHolo = false;
      sys.capitolHoloSelfDestructs = (sys.capitolHoloSelfDestructs ?? 0) + 1;
      sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 5;
      phaseClears += 2;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `"NIGHTLOCK, NIGHTLOCK, NIGHTLOCK!" Surrounded by ${stageDef.enemyLabel} in ${stageDef.title}, ${rebel.name} activates the Rebel Holo self-destruct and hurls it into the ambush — blasting open a corridor for the Strike Force!`,
        involvedIds: [rebel.id],
      });
      refreshTagsCb(rebel);
      continue;
    }

    if (roll < lethalChance) {
      // Squadmate rescue chance when NOT in Iron Ring Lockdown (flat 14% independent of roster size N!)
      const braveAllies = !isIronRing
        ? aliveNow.filter((a) => a.alive && a.id !== rebel.id && a.courage === 'brave')
        : [];
      const rescuer = braveAllies.length > 0 && rng() < 0.14 ? pick(braveAllies, rng) : null;
      if (rescuer) {
        injureCb(rebel, `${podName} near-miss`);
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `SQUAD RESCUE! ${rescuer.name} tackles ${rebel.name} out of the kill-zone of a ${podName} in ${stageDef.title} — dragging them behind a shattered marble plinth alive!`,
          involvedIds: [rescuer.id, rebel.id],
        });
      } else {
        phaseKills++;
        const isPod = rng() < 0.52;
        const cause = isPod
          ? `a Capitol ${podName} in ${stageDef.title}`
          : `${stageDef.enemyLabel} in ${stageDef.title}`;
        logs.push({
          id: makeEntryId(),
          category: isPod ? 'hazard' : 'combat',
          text: isPod
            ? `STAGE ${stageNum} CASUALTY [${podName.toUpperCase()}]: ${rebel.name} is caught when a hidden ${podName} erupts across ${stageDef.title}!`
            : `STAGE ${stageNum} CASUALTY [${stageDef.enemyLabel.toUpperCase()}]: ${rebel.name} falls under relentless fire from ${stageDef.enemyLabel} while pushing through ${stageDef.title}!`,
          involvedIds: [rebel.id],
        });
        killTributeCb(rebel, cause, null, logs);
      }
    } else if (roll < lethalChance + 0.24) {
      injureCb(rebel, `${stageDef.title} crossfire`);
      phaseClears += 1;
      if (tested.length <= 4 || rng() < 0.4) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `HOLDING THE LINE: Wounded by ${stageDef.enemyLabel} in ${stageDef.title}, ${rebel.name} fires back and keeps the Rebel column moving forward!`,
          involvedIds: [rebel.id],
        });
      }
    } else {
      phaseClears += 1;
      if (rng() < 0.48) {
        rbs.capitolPodDisarms = (rbs.capitolPodDisarms ?? 0) + 1;
        sys.capitolPodsCleared = (sys.capitolPodsCleared ?? 0) + 1;
      } else if (stageNum === 3) {
        sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 1;
      } else {
        sys.capitolPeacekeepersDefeated = (sys.capitolPeacekeepersDefeated ?? 0) + 1;
      }
      if (tested.length <= 3 || rng() < 0.35) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `REBEL ADVANCE: ${rebel.name} neutralizes a ${podName} and clears a lane through ${stageDef.enemyLabel} in ${stageDef.title}!`,
          involvedIds: [rebel.id],
        });
      }
    }
    refreshTagsCb(rebel);
  }

  // IRON RING LOCKDOWN ENCIRCLEMENT WAVE (scales proportionally to remaining squad so 48-tribute rosters
  // experience the same ~20% Capitol Victory probability as 12-tribute rosters, escalating into dramatic
  // Stage 4 & Stage 5 Last-Stand battles at President Snow's Mansion gates!)
  const stillAlive = living.filter((t) => t.alive);
  if (isIronRing && stillAlive.length > 0 && stageNum >= 3) {
    const waveFraction = stageNum === 3 ? 0.24 : stageNum === 4 ? 0.54 : 0.96;
    const waveKillProb = stageNum === 3 ? 0.42 : stageNum === 4 ? 0.68 : 0.95;
    const waveTargets = [...stillAlive]
      .sort(() => rng() - 0.5)
      .slice(0, Math.max(1, Math.ceil(stillAlive.length * waveFraction)));
    const waveDeaths: TributeState[] = [];
    let holoShieldSaves = 0;
    const allowWaveHoloSave = stageNum <= 4 || (sys.capitolSiegeProgress ?? 0) < 25;

    for (const wt of waveTargets) {
      if (!wt.alive) continue;
      if (holoShieldSaves > 0) {
        holoShieldSaves--;
        continue;
      }
      const wbs = ensureBiome(wt);
      if (allowWaveHoloSave && wbs.hasHolo && rng() < 0.60) {
        wbs.hasHolo = false;
        sys.capitolHoloSelfDestructs = (sys.capitolHoloSelfDestructs ?? 0) + 1;
        sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 5;
        holoShieldSaves = 1; // Blasts an opening for 1 nearby comrade too!
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `"NIGHTLOCK, NIGHTLOCK, NIGHTLOCK!" Pinned inside President Snow’s Iron Ring cordon in ${stageDef.title}, ${wt.name} triggers the Rebel Holo self-destruct and hurls it into the charging ${stageDef.enemyLabel} — buying precious seconds for the Strike Force!`,
          involvedIds: [wt.id],
        });
        refreshTagsCb(wt);
        continue;
      }
      if (rng() < waveKillProb) {
        waveDeaths.push(wt);
        killTributeCb(wt, `President Snow’s Iron Ring Encirclement in ${stageDef.title}`, null, logs);
      }
    }
    if (waveDeaths.length > 0) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text:
          stageNum === 5
            ? `PRESIDENT SNOW’S MANSION LAST STAND! Golden City Circle laser turrets and Silver Parachute barrages rain down on the mansion steps — cutting down ${waveDeaths.length === 1 ? waveDeaths[0].name : `${waveDeaths.length} rebels (${waveDeaths.slice(0, 4).map((d) => d.name).join(', ')}${waveDeaths.length > 4 ? '…' : ''})`}!`
            : `CAPITOL IRON RING ENCIRCLEMENT! Peacekeeper Hovercraft seal off ${stageDef.title} with overlapping plasma-nets and Silver Parachute blasts — cutting down ${waveDeaths.length === 1 ? waveDeaths[0].name : `${waveDeaths.length} rebels (${waveDeaths.slice(0, 4).map((d) => d.name).join(', ')}${waveDeaths.length > 4 ? '…' : ''})`}!`,
        involvedIds: waveDeaths.slice(0, 8).map((d) => d.id),
      });
    }
  }

  // Check for Total Rebel Wipeout -> CAPITOL VICTORY!
  const remainingRebels = living.filter((t) => t.alive);
  if (remainingRebels.length === 0) {
    sys.capitolSiegeCompleted = true;
    sys.capitolSiegeOutcome = 'capitol_victory';
    state.gameOver = true;
    state.victorIds = [];
    state.victoryMessage = `THE CAPITOL PREVAILS! Every member of the Rebel Strike Force fell in Stage ${stageNum} (${stageDef.title}) before breaching President Snow’s Mansion. The Capitol’s golden regime endures.`;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `CAPITOL VICTORY — THE REBELLION IS CRUSHED: The final Rebel fighters fall in ${stageDef.title}. Above City Circle, Peacekeeper Hovercraft illuminate President Snow’s untouched white marble mansion.`,
      involvedIds: [],
    });
    return;
  }

  // Advance Siege Stage Progress!
  const survivalRatio = remainingRebels.length / startN;
  const clearRatio = phaseClears / Math.max(1, tested.length);
  const progressGain = isIronRing
    ? stageNum < 5
      ? Math.round(48 + clearRatio * 18 + rng() * 14) // Push battered squads into Stage 4-5 for epic Last Stands!
      : Math.round(15 + clearRatio * 8 + rng() * 8) // Stage 5 Mansion Gates become a brutal 4-5 phase last stand
    : Math.round(38 + clearRatio * 20 + survivalRatio * 10 + rng() * 10);

  sys.capitolSiegeProgress = (sys.capitolSiegeProgress ?? 0) + progressGain;

  if (sys.capitolSiegeProgress >= 100) {
    if (stageNum < 5) {
      const nextStage = (stageNum + 1) as 2 | 3 | 4 | 5;
      const nextDef = CAPITOL_SIEGE_STAGES[nextStage - 1];
      sys.capitolSiegeStage = nextStage;
      sys.capitolSiegeProgress = 0;
      for (const r of remainingRebels) {
        r.location = nextDef.loc;
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `STAGE ${stageNum} BREACHED! Pushing past the ruins of ${stageDef.title} (${remainingRebels.length} rebels remaining), the Star Squad Strike Force advances into STAGE ${nextStage}/5: ${nextDef.title.toUpperCase()}!`,
        involvedIds: remainingRebels.slice(0, 6).map((r) => r.id),
      });
    } else {
      // STAGE 5 BREACHED — PRESIDENT SNOW'S MANSION FALLS -> REBELLION VICTORY!
      sys.capitolSiegeCompleted = true;
      sys.capitolSiegeOutcome = 'rebellion_victory';
      state.gameOver = true;
      state.victorIds = remainingRebels.map((r) => r.id);
      const survNames = remainingRebels.map((r) => r.name);
      state.victoryMessage =
        remainingRebels.length === 1
          ? `REBELLION VICTORY! Lone survivor ${survNames[0]} breached President Snow’s Mansion in City Circle and raised the Mockingjay banner over the fallen Capitol!`
          : `REBELLION VICTORY! ${remainingRebels.length} surviving rebels (${survNames.slice(0, 5).join(', ')}${survNames.length > 5 ? ` + ${survNames.length - 5} more` : ''}) stormed President Snow’s Mansion and ended the Capitol’s tyranny!`;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `PRESIDENT SNOW’S MANSION BREACHED — REBELLION VICTORY! Shattering the gilded gates of City Circle, ${survNames.slice(0, 6).join(', ')}${survNames.length > 6 ? ` and ${survNames.length - 6} comrades` : ''} storm the Presidential Rose Greenhouse, capture President Snow, and raise the blazing Rebellion banner over the Capitol!`,
        involvedIds: remainingRebels.slice(0, 10).map((r) => r.id),
      });
    }
  } else if (phaseKills > 0 || phaseClears > 0) {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `CAPITOL SIEGE STATUS [STAGE ${stageNum}/5 — ${stageDef.title}]: ${Math.min(99, sys.capitolSiegeProgress)}% pushed · ${remainingRebels.length}/${startN} rebels standing.`,
      involvedIds: remainingRebels.slice(0, 4).map((r) => r.id),
    });
  }
}

/** Main entry point for The Capitol (Mockingjay) phase logic. */
export function runCapitolPhase(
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
  if (state.config.arenaThemeId !== 'capitol_city' || living.length === 0) return;
  if (isCapitolSiegeMode(state)) {
    runCapitolSiegeCoopPhase(state, living, isNight, logs, rng, makeEntryId, killTributeCb, injureCb, refreshTagsCb);
  } else {
    runCapitolStandardPhase(state, living, isNight, logs, rng, makeEntryId, killTributeCb, injureCb, refreshTagsCb);
  }
}

export interface CapitolMapEntity {
  id: string;
  name: string;
  location: LocationId;
  colorHex: string;
  icon: 'army' | 'beast' | 'borg' | 'clone' | 'dino' | 'flood' | 'ghost' | 'giant' | 'krampus' | 'ring';
  detail: string;
}

export function getCapitolMapOverlay(state: EngineState): {
  entities: CapitolMapEntity[];
  sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>>;
  bannerTitle: string;
  bannerDetail: string;
} {
  const sys = state.biomeSystemState ?? {};
  const entities: CapitolMapEntity[] = [];
  const sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>> = {};

  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorBadges[loc]) sectorBadges[loc] = [];
    sectorBadges[loc]!.push({ label, tone });
  };

  if (isCapitolSiegeMode(state)) {
    const stageNum = (sys.capitolSiegeStage ?? 1) as 1 | 2 | 3 | 4 | 5;
    const stageDef = CAPITOL_SIEGE_STAGES[stageNum - 1];
    pushBadge(stageDef.loc, `SIEGE STAGE ${stageNum}/5 (${Math.min(100, sys.capitolSiegeProgress ?? 0)}%)`, 'magic');
    pushBadge('cornucopia', 'PRESIDENT SNOW’S MANSION', 'danger');
    if (sys.capitolTigrisFound) pushBadge('lake', 'TIGRIS SAFE HOUSE', 'info');

    entities.push({
      id: 'capitol_defense_force',
      name: stageDef.enemyLabel,
      location: stageDef.loc,
      colorHex: '#F43F5E',
      icon: stageNum === 3 ? 'beast' : 'army',
      detail: `Stage ${stageNum}/5 Gauntlet`,
    });

    const livingCount = Object.values(state.tributes).filter((t) => t.alive).length;
    const startN = sys.capitolInitialRosterCount ?? state.tributeOrder.length;
    return {
      entities,
      sectorBadges,
      bannerTitle: `Rebellion Siege · Stage ${stageNum}/5: ${stageDef.title}`,
      bannerDetail: `Advance ${Math.min(100, sys.capitolSiegeProgress ?? 0)}% · Rebels Standing: ${livingCount}/${startN} · Pods Cleared: ${sys.capitolPodsCleared ?? 0}`,
    };
  }

  // Standard 76th Games pod overlay
  for (const loc of ALL_LOCATIONS) {
    const hiddenCount = sys.capitolPods?.[loc]?.hidden.length ?? 0;
    if (hiddenCount > 0) {
      pushBadge(loc, `${hiddenCount} ACTIVE POD${hiddenCount === 1 ? '' : 'S'}`, 'danger');
    }
  }
  return {
    entities,
    sectorBadges,
    bannerTitle: `The Capitol (76th Games) · Pods Cleared: ${sys.capitolPodsCleared ?? 0}`,
    bannerDetail: 'Holo-Map Pod Grid, Tigris Safe House, Transfer Lizard Mutts & Peacekeeper Sweeps',
  };
}
