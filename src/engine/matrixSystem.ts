import { ARMORS, WEAPONS } from './types';
import type {
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  BiomeUniqueItemBadge,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WeaponDef,
} from './types';
import { getArenaTheme } from './arenaThemes';

function ensureTributeBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function ensureSystem(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  return state.biomeSystemState;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function locLabel(state: EngineState, loc: LocationId): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels[loc];
}

const ZION_WEAPON_IDS = new Set([
  'zion_scrap_wrench',
  'zion_welding_lance',
  'mtx_emp_blaster',
  'zion_apu_autocannons',
]);

const ZION_ARMOR_IDS = new Set([
  'zion_crew_knit',
  'zion_flight_rig',
  'zion_dock_flak',
  'zion_apu_exosuit',
]);

const MATRIX_UPGRADE_WEAPONS_T3_T4 = [
  'mtx_lobby_shotgun',
  'mtx_chateau_sais',
  'mtx_chateau_halberd',
  'mtx_dual_mp5',
  'mtx_dual_pistols',
  'mtx_katana_code',
] as const;

export function isMatrixZionWeaponId(weaponId: string | undefined): boolean {
  return Boolean(weaponId && ZION_WEAPON_IDS.has(weaponId));
}

export function isMatrixZionArmorId(armorId: string | undefined): boolean {
  return Boolean(armorId && ZION_ARMOR_IDS.has(armorId));
}

export function isTributeInZion(t: TributeState | undefined | null): boolean {
  return Boolean(t && t.alive && t.biomeState?.matrixInZion);
}

export function areInSameRealityPlane(a: TributeState, b: TributeState): boolean {
  return Boolean(a.biomeState?.matrixInZion) === Boolean(b.biomeState?.matrixInZion);
}

export function hasZionSentinelShield(t: TributeState): boolean {
  return Boolean(t.biomeState?.matrixInZion && t.armorId === 'zion_apu_exosuit');
}

function getWeaponTier(id: string | undefined): number {
  return (id && WEAPONS[id]?.tier) || 0;
}

function getArmorTier(id: string | undefined): number {
  return (id && ARMORS[id]?.tier) || 0;
}

/**
 * Combat score bonus/penalty for The Matrix & Real-World Zion.
 * - Inside the Matrix: Bullet-Time, The One, Kung Fu Upload, Oracle Foresight, Agent Smith.
 * - In Real-World Zion: NO Bullet-Time or Kung Fu physics! Raw physical fragility (-1.0)
 *   offset by Zion hardware (APU Exosuit, Flak Armor, Lightning Rifle, APU Autocannons),
 *   The One's faint Machine-Sense (+1.5), or Real-World Agent Smith's ruthless synthetic nerve (+1.6).
 */
export function getMatrixCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs || !t.alive) return 0;

  if (bs.matrixInZion) {
    let realBonus = -0.8; // Real-world physical fragility without Matrix physics
    if (t.armorId === 'zion_apu_exosuit') realBonus += 1.8;
    else if (t.armorId === 'zion_dock_flak') realBonus += 0.8;
    else if (t.armorId === 'zion_flight_rig') realBonus += 0.3;

    if (t.weaponId === 'zion_apu_autocannons') realBonus += 1.0;
    else if (t.weaponId === 'mtx_emp_blaster') realBonus += 0.7;

    if (bs.matrixIsTheOne) realBonus += 1.5;
    if (bs.matrixSmithInRealWorld) realBonus += 1.2;
    return realBonus;
  }

  let bonus = 0;
  if (bs.matrixIsTheOne) bonus += 3.5;
  else if (bs.isRedPillAwakened) bonus += 2.0;

  if (bs.possessedByAgent) bonus += 1.6;
  if ((bs.matrixKungFuPhases ?? 0) > 0) bonus += 1.5;
  if ((bs.matrixOracleForesightPhases ?? 0) > 0) bonus += 1.0;
  return bonus;
}

export function getMatrixStealthDelta(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs || !t.alive) return 0;
  if (bs.matrixInZion) {
    return bs.matrixSmithInRealWorld ? 0.12 : 0;
  }
  let delta = 0;
  if ((bs.matrixOracleForesightPhases ?? 0) > 0) delta += 0.12;
  if (bs.matrixBackdoorKey) delta += 0.1;
  if (bs.possessedByAgent) delta -= 0.14;
  return delta;
}

export function getMatrixTributeTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const tags: string[] = [];
  if (bs.matrixInZion) tags.push('Zion (Real World)');
  if (bs.matrixSmithInRealWorld) tags.push('Smith (Real World)');
  else if (bs.possessedByAgent) tags.push('Agent Smith');
  if (bs.matrixIsTheOne) tags.push('The One');
  else if (bs.isRedPillAwakened) tags.push('Red Pill');
  if ((bs.matrixKungFuPhases ?? 0) > 0 && !bs.matrixInZion) tags.push('Kung Fu Upload');
  if ((bs.matrixOracleForesightPhases ?? 0) > 0) tags.push('Oracle Foresight');
  if (bs.matrixBackdoorKey) tags.push('Backdoor Key');
  if ((bs.matrixHardlineCutPhases ?? 0) > 0 && !bs.matrixInZion) tags.push('Hardline Cut');
  if ((bs.matrixCypherDealTurns ?? 0) > 0 && !bs.matrixInZion) tags.push('Cypher Deal');
  return tags;
}

export function getMatrixUniqueItemBadges(t: TributeState): BiomeUniqueItemBadge[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const badges: BiomeUniqueItemBadge[] = [];
  if (bs.matrixInZion) {
    badges.push({
      label: 'Jacked Out: Zion',
      detail: 'Physically in the Real World (Zion Docklands) — Matrix Bullet-Time & Kung Fu disabled; uses separate Zion hardware.',
      tone: 'sky',
    });
  }
  if (bs.matrixIsTheOne) {
    badges.push({
      label: 'The One',
      detail: 'Sees pure golden source code (+3.5 Matrix combat, Bullet-Time bullet-stop, immune to Agent overwrite, Machine-Sense in Zion).',
      tone: 'amber',
    });
  } else if (bs.isRedPillAwakened) {
    badges.push({
      label: 'Red Pill Awakened',
      detail: 'Bullet-Time reflexes (+2.0 Matrix combat, ranged gunfire evasion, eligible to jack out to Zion).',
      tone: 'emerald',
    });
  }
  if (bs.matrixSmithInRealWorld) {
    badges.push({
      label: 'Agent Smith (Real World)',
      detail: 'Agent Smith hijacked this body through a hardline exit into Zion! (+1.6 real-world CQC, sabotages Zion defenses).',
      tone: 'rose',
    });
  } else if (bs.possessedByAgent) {
    badges.push({
      label: 'Agent Smith Vessel',
      detail: 'Overwritten by Agent Smith inside the Matrix (+3.0 combat, relentless pursuit of Red Pills).',
      tone: 'rose',
    });
  }
  if (bs.matrixBackdoorKey) {
    badges.push({
      label: 'Keymaker Backdoor Key',
      detail: 'Unlocks a white Backdoor Corridor for a 1-use emergency escape from lethal blows or Zion plug-pulls.',
      tone: 'amber',
    });
  }
  if ((bs.matrixKungFuPhases ?? 0) > 0) {
    badges.push({
      label: `Kung Fu Upload (${bs.matrixKungFuPhases}p)`,
      detail: bs.matrixInZion
        ? 'Loaded in the Construct training chair — activates (+1.5 combat) upon jacking back into the Matrix.'
        : '+1.5 Matrix combat from Operator martial-arts upload.',
      tone: 'emerald',
    });
  }
  if ((bs.matrixOracleForesightPhases ?? 0) > 0) {
    badges.push({
      label: `Oracle Prophecy (${bs.matrixOracleForesightPhases}p)`,
      detail: '+1.0 Matrix combat, +12% ambush awareness & heightened Bullet-Time dodge.',
      tone: 'purple',
    });
  }
  return badges;
}

/**
 * Swap tribute OUT of the Matrix into The Real World (Zion Docklands).
 * Stores Matrix loadout and equips Zion-exclusive real-world hardware.
 */
export function jackOutToZion(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  options?: { isSmithInfiltration?: boolean; customText?: string }
): void {
  const bs = ensureTributeBiome(t);
  if (bs.matrixInZion || !t.alive) return;

  // Save current Matrix loadout (guard against accidentally saving a Zion item)
  bs.matrixSavedWeaponId = isMatrixZionWeaponId(t.weaponId) ? (bs.matrixSavedWeaponId ?? 'fists') : t.weaponId;
  bs.matrixSavedWeaponPoisoned = t.weaponPoisoned;
  bs.matrixSavedArmorId = isMatrixZionArmorId(t.armorId) ? (bs.matrixSavedArmorId ?? 'none') : t.armorId;

  // Equip Real-World Zion loadout
  t.weaponId = bs.zionWeaponId && WEAPONS[bs.zionWeaponId] ? bs.zionWeaponId : 'zion_scrap_wrench';
  t.weaponPoisoned = false;
  t.armorId = bs.zionArmorId && ARMORS[bs.zionArmorId] ? bs.zionArmorId : 'zion_crew_knit';

  bs.matrixInZion = true;
  bs.matrixZionPhases = 0;

  if (options?.isSmithInfiltration) {
    bs.matrixSmithInRealWorld = true;
    bs.possessedByAgent = true;
    bs.isRedPillAwakened = false;
    const sys = ensureSystem(state);
    sys.matrixSmithRealWorldId = t.id;
    sys.matrixZionEventsThisPhase = (sys.matrixZionEventsThisPhase ?? 0) + 1;
    sys.matrixZionMajorEventThisPhase = true;
    // Give infiltrating Smith a lethal dockyard cutting torch if he only had a wrench
    if (getWeaponTier(t.weaponId) < 2) {
      t.weaponId = 'zion_welding_lance';
      bs.zionWeaponId = 'zion_welding_lance';
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text:
        options.customText ??
        `REAL-WORLD BREACH — ZION: Overwritten by Agent Smith, ${t.name} answers a ringing hardline booth before the Operator can abort — riding the carrier signal OUT of the Matrix and waking up in a Zion hovercraft chair with cold, merciless eyes!`,
      involvedIds: [t.id],
      orangeEventIds: [t.id],
    });
  } else {
    const sys = ensureSystem(state);
    sys.matrixZionEventsThisPhase = (sys.matrixZionEventsThisPhase ?? 0) + 1;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text:
        options?.customText ??
        `HARDLINE EXIT — ZION: ${t.name} snatches a ringing payphone in ${locLabel(state, t.location)} and jacks OUT of the Matrix, gasping awake aboard a docked Zion hovercraft in tattered ${ARMORS[t.armorId]?.name ?? 'knitwear'} with a ${WEAPONS[t.weaponId]?.name ?? 'Bulkhead Wrench'}!`,
      involvedIds: [t.id],
    });
  }
}

/**
 * Swap tribute BACK into the Matrix from Zion, saving Zion hardware and restoring Matrix gear.
 */
export function jackBackIntoMatrix(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  reasonPhrase?: string,
  targetLoc?: LocationId
): void {
  const bs = ensureTributeBiome(t);
  if (!bs.matrixInZion) return;

  // Save Zion real-world hardware for future trips
  if (isMatrixZionWeaponId(t.weaponId)) bs.zionWeaponId = t.weaponId;
  if (isMatrixZionArmorId(t.armorId)) bs.zionArmorId = t.armorId;

  // Restore saved Matrix loadout
  t.weaponId =
    bs.matrixSavedWeaponId && WEAPONS[bs.matrixSavedWeaponId] && !isMatrixZionWeaponId(bs.matrixSavedWeaponId)
      ? bs.matrixSavedWeaponId
      : 'fists';
  t.weaponPoisoned = Boolean(bs.matrixSavedWeaponPoisoned);
  t.armorId =
    bs.matrixSavedArmorId && ARMORS[bs.matrixSavedArmorId] && !isMatrixZionArmorId(bs.matrixSavedArmorId)
      ? bs.matrixSavedArmorId
      : 'none';

  const wasRealSmith = Boolean(bs.matrixSmithInRealWorld);
  bs.matrixInZion = false;
  bs.matrixZionPhases = 0;
  bs.matrixSmithInRealWorld = false;

  const sys = ensureSystem(state);
  if (sys.matrixSmithRealWorldId === t.id) {
    sys.matrixSmithRealWorldId = null;
  }

  if (targetLoc) {
    t.location = targetLoc;
  }

  if (t.alive) {
    const dest = locLabel(state, t.location);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: wasRealSmith
        ? `MATRIX RE-ENTRY: Agent Smith plugs ${t.name}’s body back into a Zion broadcast chair and re-materializes inside ${dest} — ${reasonPhrase ?? 'rejoining the simulation hunt'}!`
        : `JACKED BACK IN: ${t.name} slides the headjack needle home in Zion and materializes inside ${dest} (${reasonPhrase ?? 'Matrix loadout & Bullet-Time restored'})!`,
      involvedIds: [t.id],
    });
  }
}

/**
 * Forces all living Zion tributes back into the Matrix (used when Final Event starts or endgame converges).
 */
export function forceAllZionTributesJackIn(
  state: EngineState,
  logs: LogEntry[],
  makeEntryId: () => string,
  reasonPhrase: string,
  targetLoc: LocationId = 'cornucopia'
): void {
  if (state.config.arenaThemeId !== 'matrix_construct') return;
  const inZion = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && t.biomeState?.matrixInZion);
  for (const t of inZion) {
    jackBackIntoMatrix(state, t, logs, makeEntryId, reasonPhrase, targetLoc);
  }
}

/**
 * Bullet-Time ranged gunfire evasion hook inside the Matrix.
 * Returns true if the defender dodged/stopped the ranged attack cleanly.
 */
export function tryMatrixBulletTimeDodge(
  state: EngineState,
  attacker: TributeState,
  defender: TributeState,
  attackerWeapon: WeaponDef,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  if (state.config.arenaThemeId !== 'matrix_construct') return false;
  if (!defender.alive || !attacker.alive) return false;
  const bs = defender.biomeState;
  if (!bs || bs.matrixInZion) return false; // NO Bullet-Time in Zion!
  if (!bs.isRedPillAwakened && !bs.matrixIsTheOne) return false;
  if (bs.possessedByAgent) return false;
  if (!bs.matrixIsTheOne && attackerWeapon.style !== 'ranged') return false;

  const baseChance = bs.matrixIsTheOne ? 0.58 : 0.36;
  const oracleBonus = (bs.matrixOracleForesightPhases ?? 0) > 0 ? 0.1 : 0;
  if (rng() >= baseChance + oracleBonus) return false;

  if (bs.matrixIsTheOne) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text:
        attackerWeapon.style === 'ranged'
          ? `THE ONE — BULLET STOP: ${attacker.name} unloads ${attackerWeapon.name} at ${defender.name}, but ${defender.name} calmly raises one palm — freezing every bullet mid-air in shimmering green code before letting them clatter harmlessly to the floor!`
          : `THE ONE — CODE PARRY: ${attacker.name} lunges with ${attackerWeapon.name}, but ${defender.name} effortlessly catches the strike one-handed in cascading emerald code and deflects it harmlessly aside!`,
      involvedIds: [defender.id, attacker.id],
      orangeEventIds: [defender.id],
    });
  } else {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `BULLET-TIME EVASION: Ripples slice the air as ${defender.name} bends impossibly backward in Bullet-Time, weaving clean past ${attacker.name}’s ${attackerWeapon.name} fire without a scratch!`,
      involvedIds: [defender.id, attacker.id],
    });
  }
  return true;
}

/**
 * Matrix Lethal Death-Save hook (Keymaker Backdoor Key escape, Bullet-Time death-save, or "The One" Awakening!).
 * Returns true if the defender narrowly escaped death.
 */
export function tryMatrixLethalSave(
  state: EngineState,
  attacker: TributeState,
  defender: TributeState,
  attackerWeapon: WeaponDef,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  if (state.config.arenaThemeId !== 'matrix_construct') return false;
  if (!defender.alive) return false;
  const bs = defender.biomeState;
  if (!bs || bs.matrixInZion) return false; // Real World has no Matrix death-saves!

  const sys = ensureSystem(state);

  // 1. Keymaker Backdoor Key — 1-use emergency corridor escape
  if (bs.matrixBackdoorKey) {
    bs.matrixBackdoorKey = false;
    const altLocs: LocationId[] = (['cornucopia', 'forest', 'field', 'lake'] as const).filter(
      (l) => l !== defender.location
    );
    if (!state.finalEventOccurred && altLocs.length > 0) {
      defender.location = pick(altLocs, rng);
    }
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `BACKDOOR KEY ESCAPE: Seconds before ${attacker.name} lands a fatal blow with ${attackerWeapon.name}, ${defender.name} jams the Keymaker’s Backdoor Key into a locked maintenance door, tumbling through the gleaming white Backdoors into ${locLabel(state, defender.location)}!`,
      involvedIds: [defender.id, attacker.id],
      orangeEventIds: [defender.id],
    });
    return true;
  }

  // 2. Once-per-game Bullet-Time Lethal Save (and rare "The One" Ascension against an Agent!)
  if ((bs.isRedPillAwakened || bs.matrixIsTheOne) && !bs.matrixBulletTimeSaveUsed) {
    const saveChance = bs.matrixIsTheOne ? 0.55 : 0.34;
    if (rng() < saveChance) {
      bs.matrixBulletTimeSaveUsed = true;

      // Dramatic "The One" Ascension if facing an Agent Smith vessel!
      if (
        !bs.matrixIsTheOne &&
        !sys.matrixTheOneSpawned &&
        state.dayNumber >= 2 &&
        (attacker.biomeState?.possessedByAgent || (sys.matrixSystemThreat ?? 0) >= 45)
      ) {
        bs.matrixIsTheOne = true;
        sys.matrixTheOneSpawned = true;
        sys.matrixTheOneId = defender.id;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `AWAKENING OF THE ONE: Pushed to the brink of death by ${attacker.name}’s ${attackerWeapon.name}, ${defender.name} stops running — the entire hallway dissolves into cascading emerald code as ${defender.name} ascends as THE ONE and effortlessly deflects the lethal strike!`,
          involvedIds: [defender.id, attacker.id],
          orangeEventIds: [defender.id],
        });
        return true;
      }

      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: bs.matrixIsTheOne
          ? `THE ONE: As ${attacker.name} strikes for the kill with ${attackerWeapon.name}, ${defender.name} catches the attack one-handed in frozen green code and hurls ${attacker.name} back across the room!`
          : `BULLET-TIME MIRACLE: Time slows to a crawl as ${defender.name} twists out of ${attacker.name}’s lethal ${attackerWeapon.name} strike at the last millisecond, rolling clear into cover!`,
        involvedIds: [defender.id, attacker.id],
        orangeEventIds: [defender.id],
      });
      return true;
    }
  }

  return false;
}

/**
 * Handles Matrix & Zion death consequences (both PvP and non-PvP deaths).
 */
export function handleMatrixKillRewards(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number
): void {
  if (state.config.arenaThemeId !== 'matrix_construct') return;
  const vbs = victim.biomeState;
  if (!vbs) return;
  const sys = ensureSystem(state);

  // Backdoor Key transfer on same-plane PvP kill
  if (vbs.matrixBackdoorKey) {
    vbs.matrixBackdoorKey = false;
    if (killer && killer.alive && !killer.biomeState?.matrixInZion && !vbs.matrixInZion) {
      ensureTributeBiome(killer).matrixBackdoorKey = true;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `${killer.name} retrieves the Keymaker’s glowing Backdoor Key from ${victim.name}’s fallen coat!`,
        involvedIds: [killer.id, victim.id],
      });
    }
  }

  // Real-World Agent Smith defeated in Zion
  if (vbs.matrixSmithInRealWorld) {
    vbs.matrixSmithInRealWorld = false;
    vbs.possessedByAgent = false;
    if (sys.matrixSmithRealWorldId === victim.id) sys.matrixSmithRealWorldId = null;
    sys.matrixSentinelThreat = Math.max(0, (sys.matrixSentinelThreat ?? 0) - 18);
    sys.matrixSystemThreat = Math.max(0, (sys.matrixSystemThreat ?? 0) - 12);
    if (killer && killer.id !== victim.id) {
      killer.randomEnemyKills = (killer.randomEnemyKills ?? 0) + 1;
      if (!killer.randomEnemyKillsByType) killer.randomEnemyKillsByType = {};
      killer.randomEnemyKillsByType['Agent Smith (Boss)'] =
        (killer.randomEnemyKillsByType['Agent Smith (Boss)'] ?? 0) + 1;
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `REAL-WORLD SMITH TERMINATED: With ${victim.name}’s hijacked body slain in Zion, Agent Smith’s real-world incursion collapses and Zion’s dock perimeter stabilizes!`,
      involvedIds: killer ? [killer.id, victim.id] : [victim.id],
    });
  } else if (vbs.possessedByAgent) {
    // Agent Smith killed inside the Matrix
    vbs.possessedByAgent = false;
    if (killer && killer.id !== victim.id) {
      killer.randomEnemyKills = (killer.randomEnemyKills ?? 0) + 1;
      if (!killer.randomEnemyKillsByType) killer.randomEnemyKillsByType = {};
      killer.randomEnemyKillsByType['Agent Smith'] =
        (killer.randomEnemyKillsByType['Agent Smith'] ?? 0) + 1;
    }
    const deletedByTheOne = Boolean(killer && killer.alive && killer.biomeState?.matrixIsTheOne);
    if (deletedByTheOne && killer) {
      sys.matrixSystemThreat = Math.max(0, (sys.matrixSystemThreat ?? 0) - 18);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `CODE DELETION: ${killer.name} dives straight through ${victim.name}’s shimmering form as The One — shattering the Agent Smith copy into blinding emerald shards and dropping System Threat!`,
        involvedIds: [killer.id, victim.id],
        orangeEventIds: [killer.id],
      });
    } else {
      // Agent jumps to another living Blue Pill if available (respects matrixSmithSpreadSpeed)!
      const smithSpeed = state.config.matrixSmithSpreadSpeed ?? 'standard';
      const jumpChance =
        smithSpeed === 'off' ? 0 : smithSpeed === 'slow' ? 0.20 : smithSpeed === 'pandemic' ? 0.80 : 0.45;
      const blueHosts = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter(
          (t) =>
            t.alive &&
            t.id !== victim.id &&
            !t.biomeState?.isRedPillAwakened &&
            !t.biomeState?.matrixIsTheOne &&
            !t.biomeState?.possessedByAgent &&
            !t.biomeState?.matrixInZion
        );
      if (jumpChance > 0 && blueHosts.length > 0 && rng() < jumpChance) {
        const nextHost = pick(blueHosts, rng);
        const nhbs = ensureTributeBiome(nextHost);
        nhbs.possessedByAgent = true;
        nhbs.isRedPillAwakened = false;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `AGENT CODE-JUMP: The instant ${victim.name} falls, Agent Smith’s program streams down the nearest wire and overwrites ${nextHost.name} in ${locLabel(state, nextHost.location)}!`,
          involvedIds: [nextHost.id, victim.id],
        });
      }
    }
  }

  if (vbs.matrixIsTheOne) {
    vbs.matrixIsTheOne = false;
    if (sys.matrixTheOneId === victim.id) sys.matrixTheOneId = null;
  }

  // Clear active Zion flag on death so fallen tributes don't linger in Zion roster
  vbs.matrixInZion = false;
  vbs.matrixZionPhases = 0;
}

export function sanitizeMatrixZionLoadouts(state: EngineState): void {
  if (state.config.arenaThemeId !== 'matrix_construct') return;
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive) continue;
    const bs = ensureTributeBiome(t);
    if (bs.matrixInZion) {
      if (!isMatrixZionWeaponId(t.weaponId)) {
        t.weaponId = bs.zionWeaponId && isMatrixZionWeaponId(bs.zionWeaponId) ? bs.zionWeaponId : 'zion_scrap_wrench';
        t.weaponPoisoned = false;
      }
      if (!isMatrixZionArmorId(t.armorId)) {
        t.armorId = bs.zionArmorId && isMatrixZionArmorId(bs.zionArmorId) ? bs.zionArmorId : 'zion_crew_knit';
      }
    } else {
      if (isMatrixZionWeaponId(t.weaponId)) {
        t.weaponId = bs.matrixSavedWeaponId && !isMatrixZionWeaponId(bs.matrixSavedWeaponId) ? bs.matrixSavedWeaponId : 'fists';
        t.weaponPoisoned = Boolean(bs.matrixSavedWeaponPoisoned);
      }
      if (isMatrixZionArmorId(t.armorId)) {
        t.armorId = bs.matrixSavedArmorId && !isMatrixZionArmorId(bs.matrixSavedArmorId) ? bs.matrixSavedArmorId : 'none';
      }
    }
    if (bs.possessedByAgent && bs.isRedPillAwakened) {
      bs.isRedPillAwakened = false;
    }
  }
}

/**
 * Full dual-reality Matrix & Real-World Zion phase processor.
 */
export function processMatrixPhaseMechanics(
  state: EngineState,
  pageKind: 'day' | 'night',
  dayNumber: number,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killer: TributeState | null,
    targetLogs: LogEntry[]
  ) => void,
  applyCriticalInjuryCb: (
    victim: TributeState,
    kind: 'wound' | 'poison',
    woundType: string,
    causedByName: string,
    targetLogs: LogEntry[],
    causedById?: string
  ) => void
): void {
  const sys = ensureSystem(state);
  sys.matrixZionEventsThisPhase = 0;
  sys.matrixZionMajorEventThisPhase = false;
  sanitizeMatrixZionLoadouts(state);

  let living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);
  if (living.length === 0) return;

  // Initialize meters
  if (typeof sys.matrixSystemThreat !== 'number') sys.matrixSystemThreat = 12;
  if (typeof sys.matrixSentinelThreat !== 'number') sys.matrixSentinelThreat = 15;

  // 1. Tick temporary buffs/debuffs & Zion duration
  for (const t of living) {
    const bs = t.biomeState;
    if (!bs) continue;
    if ((bs.matrixKungFuPhases ?? 0) > 0 && !bs.matrixInZion) {
      bs.matrixKungFuPhases = Math.max(0, (bs.matrixKungFuPhases ?? 1) - 1);
    }
    if ((bs.matrixOracleForesightPhases ?? 0) > 0) {
      bs.matrixOracleForesightPhases = Math.max(0, (bs.matrixOracleForesightPhases ?? 1) - 1);
    }
    if ((bs.matrixHardlineCutPhases ?? 0) > 0) {
      bs.matrixHardlineCutPhases = Math.max(0, (bs.matrixHardlineCutPhases ?? 1) - 1);
    }
    if ((bs.matrixCypherDealTurns ?? 0) > 0) {
      bs.matrixCypherDealTurns = Math.max(0, (bs.matrixCypherDealTurns ?? 1) - 1);
    }
    if (bs.matrixInZion) {
      bs.matrixZionPhases = (bs.matrixZionPhases ?? 0) + 1;
    }
  }

  // 2. Final Event / Endgame Convergence Guard — NEVER allow split-plane stall!
  const currentlyInZion = living.filter((t) => t.biomeState?.matrixInZion);
  const currentlyInMatrix = living.filter((t) => !t.biomeState?.matrixInZion);
  if (
    state.finalEventOccurred ||
    (living.length <= 2 && currentlyInZion.length > 0 && currentlyInMatrix.length > 0)
  ) {
    if (currentlyInZion.length > 0) {
      forceAllZionTributesJackIn(
        state,
        logs,
        makeEntryId,
        state.finalEventOccurred
          ? 'the Final Event broadcast lock forces all hovercraft crews back into the Construct Armory'
          : 'the final showdown pulls every remaining survivor back into the Matrix',
        state.finalEventOccurred ? 'cornucopia' : undefined
      );
    }
  }

  // Recompute plane rosters
  const inMatrix = () =>
    state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t.alive && !t.biomeState?.matrixInZion);
  const inZion = () =>
    state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t.alive && Boolean(t.biomeState?.matrixInZion));

  const smithSpeed = state.config.matrixSmithSpreadSpeed ?? 'standard';
  const awakenRate = state.config.matrixAwakeningRate ?? 'standard';
  const zionAllowed = state.config.matrixZionEscapeEnabled !== false;

  const redPillsCount = living.filter((t) => t.biomeState?.isRedPillAwakened || t.biomeState?.matrixIsTheOne).length;
  const threatGain =
    5 +
    Math.min(6, Math.floor(redPillsCount * 0.7)) +
    Math.floor(rng() * 4) +
    (smithSpeed === 'pandemic' ? 10 : smithSpeed === 'slow' ? -2 : 0);
  sys.matrixSystemThreat = Math.min(100, Math.max(0, (sys.matrixSystemThreat ?? 12) + threatGain));

  // =========================================================================
  // SECTION A: MATRIX SYSTEM THREAT, RED PILL AWAKENING & AGENT SMITH VIRUS
  // =========================================================================
  const matrixRoster = inMatrix();

  // Clear temporary System Agent possession only when System Threat < 45% (below Rogue Smith threshold)
  if ((sys.matrixSystemThreat ?? 0) < 45 || smithSpeed === 'off') {
    for (const t of matrixRoster) {
      if (t.biomeState?.possessedByAgent && !t.biomeState?.matrixSmithInRealWorld) {
        t.biomeState.possessedByAgent = false;
      }
    }
  }

  // Red Pill Awakening (scaled by matrixAwakeningRate)
  const redPillOdds = awakenRate === 'rare' ? 0.18 : awakenRate === 'high' ? 0.78 : 0.42;
  const redPillAttempts = awakenRate === 'high' ? 2 : 1;
  for (let rp = 0; rp < redPillAttempts; rp++) {
    const bluePillsInMatrix = inMatrix().filter(
      (t) => !t.biomeState?.isRedPillAwakened && !t.biomeState?.matrixIsTheOne && !t.biomeState?.possessedByAgent
    );
    if (bluePillsInMatrix.length > 0 && rng() < redPillOdds) {
      const candidate =
        bluePillsInMatrix.find((t) => t.int >= 3 && rng() < 0.65) ?? pick(bluePillsInMatrix, rng);
      ensureTributeBiome(candidate).isRedPillAwakened = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `RED PILL AWAKENING: ${candidate.name} swallows a crimson capsule offered in the rain — the city fractures into cascading emerald code as ${candidate.name} unlocks Bullet-Time reflexes inside the Matrix!`,
        involvedIds: [candidate.id],
      });
    }
  }

  // Once-per-game "The One" Ascension (Day 2+, System Threat >= 35%, Red Pill in Matrix)
  if (!sys.matrixTheOneSpawned && dayNumber >= 2 && (sys.matrixSystemThreat ?? 0) >= 35) {
    const oneCandidates = inMatrix().filter(
      (t) => t.biomeState?.isRedPillAwakened && !t.biomeState?.possessedByAgent
    );
    const oneOdds =
      awakenRate === 'rare'
        ? sys.matrixSystemThreat! >= 65
          ? 0.11
          : 0.06
        : awakenRate === 'high'
        ? sys.matrixSystemThreat! >= 65
          ? 0.50
          : 0.34
        : sys.matrixSystemThreat! >= 65
        ? 0.24
        : 0.14;
    if (oneCandidates.length > 0 && rng() < oneOdds) {
      const chosen =
        oneCandidates.find((t) => t.courage === 'brave' || t.int >= 3) ?? pick(oneCandidates, rng);
      ensureTributeBiome(chosen).matrixIsTheOne = true;
      sys.matrixTheOneSpawned = true;
      sys.matrixTheOneId = chosen.id;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `THE ANOMALY ASCENDS: Rain freezes mid-drop around ${chosen.name} in ${locLabel(state, chosen.location)} — every brick and bullet dissolves into golden-emerald source code as ${chosen.name} awakens as THE ONE!`,
        involvedIds: [chosen.id],
        orangeEventIds: [chosen.id],
      });
    }
  }

  // Agent Smith Escalation (System Agents -> Rogue Smith -> Smith Virus)
  const threat = sys.matrixSystemThreat ?? 0;
  const maxAgents =
    smithSpeed === 'off'
      ? 0
      : smithSpeed === 'slow'
      ? 1
      : smithSpeed === 'pandemic'
      ? Math.min(5, Math.max(2, Math.floor(matrixRoster.length * 0.35)))
      : threat >= 85
      ? 2
      : 1;
  const activeMatrixAgents = inMatrix().filter((t) => t.biomeState?.possessedByAgent);
  const eligibleHosts = inMatrix().filter(
    (t) =>
      !t.biomeState?.possessedByAgent &&
      !t.biomeState?.matrixIsTheOne &&
      (!t.biomeState?.isRedPillAwakened ||
        (smithSpeed === 'pandemic' && threat >= 35 && rng() < 0.45) ||
        (threat >= 80 && rng() < 0.2))
  );
  const redPillTargets = inMatrix().filter(
    (t) =>
      (t.biomeState?.isRedPillAwakened || t.biomeState?.matrixIsTheOne) &&
      !t.biomeState?.possessedByAgent &&
      (t.biomeState?.matrixCypherDealTurns ?? 0) <= 0
  );
  const smithSpawnOdds =
    smithSpeed === 'off'
      ? 0
      : smithSpeed === 'slow'
      ? 0.16
      : smithSpeed === 'pandemic'
      ? 0.78
      : threat >= 60
      ? 0.42
      : 0.30;

  if (
    smithSpeed !== 'off' &&
    activeMatrixAgents.length < maxAgents &&
    eligibleHosts.length > 0 &&
    (redPillTargets.length > 0 || smithSpeed === 'pandemic') &&
    rng() < smithSpawnOdds
  ) {
    const host = pick(eligibleHosts, rng);
    const target =
      redPillTargets.length > 0
        ? pick(redPillTargets, rng)
        : pick(inMatrix().filter((t) => t.id !== host.id), rng) ?? host;
    const hbs = ensureTributeBiome(host);
    hbs.possessedByAgent = true;
    hbs.isRedPillAwakened = false;
    // Equip Agent .50 Desert Eagle if stronger than current weapon
    if (getWeaponTier(host.weaponId) < 4) {
      host.weaponId = 'mtx_agent_deagle';
    }
    if (!state.finalEventOccurred && target.id !== host.id) {
      host.location = target.location;
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text:
        threat >= 45 || smithSpeed === 'pandemic'
          ? `AGENT SMITH VIRUS (${threat}% Threat): ${host.name}’s silhouette ripples into black wool and dark sunglasses — an unplugged Agent Smith clone overwrites ${host.name} ("Me... me... me!") and closes in on ${target.name} in ${locLabel(state, target.location)}!`
          : `SYSTEM OVERRIDE: ${host.name}’s form flickers into sunglasses and a dark suit — Agent Smith hijacks ${host.name} to hunt ${target.name} in ${locLabel(state, target.location)}!`,
      involvedIds: host.id === target.id ? [host.id] : [host.id, target.id],
    });
  }

  // Agent Smith Real-World Infiltration (The "Bane" Hijack into Zion!)
  if (
    zionAllowed &&
    smithSpeed !== 'off' &&
    !state.finalEventOccurred &&
    !sys.matrixSmithRealWorldId &&
    inZion().length < 4 &&
    threat >= 40
  ) {
    const smithCandidates = inMatrix().filter(
      (t) => t.biomeState?.possessedByAgent && !t.biomeState?.matrixIsTheOne
    );
    const zionHasTargets = inZion().length > 0;
    const infilOdds =
      smithSpeed === 'slow'
        ? 0.12
        : smithSpeed === 'pandemic'
        ? 0.55
        : zionHasTargets
        ? 0.36
        : 0.2;
    if (smithCandidates.length > 0 && rng() < infilOdds) {
      const infiltrator = pick(smithCandidates, rng);
      jackOutToZion(state, infiltrator, logs, makeEntryId, { isSmithInfiltration: true });
    }
  }

  // =========================================================================
  // SECTION B: ICONIC MATRIX LOCATION ENCOUNTERS (ONLY FOR TRIBUTES IN MATRIX)
  // =========================================================================
  const matrixPool = inMatrix();
  const actedMatrixIds = new Set<string>();

  // Helper to upgrade Matrix weapon cleanly
  const giveMatrixWeaponUpgrade = (t: TributeState, weaponId: string): boolean => {
    const w = WEAPONS[weaponId];
    if (!w) return false;
    if (w.tier > getWeaponTier(t.weaponId)) {
      t.weaponId = weaponId;
      t.weaponPoisoned = false;
      return true;
    }
    return false;
  };

  // Up to 2–3 distinct Matrix location encounters per phase
  const shuffledMatrix = [...matrixPool].sort(() => rng() - 0.5);
  let matrixLocationEventsFired = 0;

  for (const t of shuffledMatrix) {
    if (matrixLocationEventsFired >= 3 || !t.alive || t.biomeState?.matrixInZion) break;
    if (actedMatrixIds.has(t.id)) continue;
    const bs = ensureTributeBiome(t);

    // 1. Construct Armory (cornucopia): Scrolling Weapon Racks, Sparring Dojo, Operator Patch, or Hardline Exit
    if (t.location === 'cornucopia' && rng() < 0.58) {
      actedMatrixIds.add(t.id);
      matrixLocationEventsFired++;
      const roll = rng();
      if (
        zionAllowed &&
        !state.finalEventOccurred &&
        bs.isRedPillAwakened &&
        !bs.possessedByAgent &&
        (bs.matrixHardlineCutPhases ?? 0) <= 0 &&
        inZion().length < 4 &&
        roll < 0.28
      ) {
        jackOutToZion(state, t, logs, makeEntryId);
      } else if (roll < 0.55) {
        const wId = pick(MATRIX_UPGRADE_WEAPONS_T3_T4, rng);
        const upgraded = giveMatrixWeaponUpgrade(t, wId);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: upgraded
            ? `CONSTRUCT ARMORY UPLOAD: Infinite white weapon racks blur past ${t.name} ("Guns. Lots of guns.") — equipping ${WEAPONS[wId].name}!`
            : `CONSTRUCT ARMORY: ${t.name} calls down rows of white Construct racks, reloading ammunition and grabbing an emergency med-patch (+1 bandage)!`,
          involvedIds: [t.id],
        });
        if (!upgraded) t.bandages += 1;
      } else if (roll < 0.82) {
        bs.matrixKungFuPhases = 3;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `SPARRING CONSTRUCT: ${t.name} loads a rapid combat program inside the White Construct Dojo — eyes snapping open ("I know Kung Fu.") for +1.5 Matrix combat!`,
          involvedIds: [t.id],
        });
      } else {
        if (getArmorTier(t.armorId) < 3) {
          t.armorId = 'mtx_trench_weave';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `CONSTRUCT WARDROBE: ${t.name} downloads a fresh Construct Ballistic Trenchcoat straight from the White Construct racks!`,
            involvedIds: [t.id],
          });
        } else {
          t.bandages += 1;
          t.donationFund = (t.donationFund ?? 0) + 12;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `CONSTRUCT SUPPLY DROP: ${t.name} taps a white Construct terminal, receiving a fresh med-patch (+1 bandage) and +12 sponsor funds!`,
            involvedIds: [t.id],
          });
        }
      }
      continue;
    }

    // 2. Rain-Slicked Megacity Alleys (forest): Hardline Payphone Exit, Oracle's Kitchen, or Keymaker/Merovingian
    if (t.location === 'forest' && rng() < 0.58) {
      actedMatrixIds.add(t.id);
      matrixLocationEventsFired++;
      const roll = rng();
      if (
        zionAllowed &&
        !state.finalEventOccurred &&
        bs.isRedPillAwakened &&
        !bs.possessedByAgent &&
        (bs.matrixHardlineCutPhases ?? 0) <= 0 &&
        inZion().length < 4 &&
        roll < 0.34
      ) {
        jackOutToZion(state, t, logs, makeEntryId);
      } else if (roll < 0.66) {
        bs.matrixOracleForesightPhases = 3;
        t.insanityPoints = Math.max(0, t.insanityPoints - 25);
        t.treatedFood = Math.min(15, t.treatedFood + 2);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `THE ORACLE’S APARTMENT: In a sunlit tenement above the rain-slicked alleys, the Oracle hands ${t.name} a warm chocolate-chip cookie ("You’ll feel right as rain") — restoring calm and granting Oracle Foresight (+1.0 combat & ambush sense)!`,
          involvedIds: [t.id],
        });
      } else if (!bs.matrixBackdoorKey && roll < 0.88) {
        bs.matrixBackdoorKey = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `THE KEYMAKER: Slipping past Merovingian Exile guards in the alleys, ${t.name} earns a shimmering Backdoor Key from the Keymaker — unlocking a 1-use emergency escape from lethal blows!`,
          involvedIds: [t.id],
        });
      } else {
        const wId = rng() < 0.5 ? 'mtx_chateau_sais' : 'mtx_chateau_halberd';
        const upgraded = giveMatrixWeaponUpgrade(t, wId);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: upgraded
            ? `MEROVINGIAN CHÂTEAU CACHE: ${t.name} raids an Exile safe-house off the neon alley and snatches ${WEAPONS[wId].name} off the wall!`
            : `NEON ALLEY HARDLINE: ${t.name} ducks behind a ringing green payphone booth, shaking off nearby code tracers and recovering (+1 bandage).`,
          involvedIds: [t.id],
        });
        if (!upgraded) t.bandages += 1;
      }
      continue;
    }

    // 3. Downtown Helipad Rooftops (field): The Jump Program or Rooftop Chopper/Lobby Cache
    if (t.location === 'field' && rng() < 0.42) {
      actedMatrixIds.add(t.id);
      matrixLocationEventsFired++;
      const roll = rng();
      if (roll < 0.52 && !bs.possessedByAgent) {
        const passChance =
          0.42 +
          t.dex * 0.1 +
          (bs.isRedPillAwakened ? 0.2 : 0) +
          (t.courage === 'brave' ? 0.1 : -0.05);
        if (rng() < passChance) {
          if (!bs.isRedPillAwakened && !bs.possessedByAgent) {
            bs.isRedPillAwakened = true;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `THE JUMP PROGRAM: "Free your mind." ${t.name} sprints across the Downtown Helipad Rooftops and clears an impossible skyscraper chasm — awakening Red Pill Bullet-Time mid-leap!`,
              involvedIds: [t.id],
            });
          } else {
            t.donationFund = (t.donationFund ?? 0) + 18;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `ROOFTOP SKYBRIDGE LEAP: ${t.name} vaults cleanly across a forty-foot skyscraper gap in Bullet-Time, thrilling sponsors (+18 funds) and seizing high-ground overwatch!`,
              involvedIds: [t.id],
            });
          }
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `THE JUMP PROGRAM: "Everybody falls the first time." ${t.name} hesitates mid-leap between rooftops and slams hard onto the elastic concrete below, suffering a brutal impact bruise!`,
            involvedIds: [t.id],
          });
          applyCriticalInjuryCb(
            t,
            'wound',
            'rooftop impact bruise',
            'a failed Rooftop Jump Program leap',
            logs
          );
        }
      } else {
        const rooftopPool = [
          'mtx_dual_mp5',
          'mtx_lobby_shotgun',
          'mtx_dual_pistols',
          'mtx_katana_code',
          'mtx_chopper_minigun',
        ] as const;
        const wId = rng() < 0.14 ? 'mtx_chopper_minigun' : pick(rooftopPool.slice(0, 4), rng);
        const upgraded = giveMatrixWeaponUpgrade(t, wId);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: upgraded
            ? `ROOFTOP HELIPAD CACHE: ${t.name} pries open a military duffel beside an idling rooftop chopper and claims ${WEAPONS[wId].name}!`
            : `LOBBY SHATTERED GLASS: ${t.name} salvages tactical gear from a bullet-riddled skybridge lobby (+1 bandage, +10 funds).`,
          involvedIds: [t.id],
        });
        if (!upgraded) {
          t.bandages += 1;
          t.donationFund = (t.donationFund ?? 0) + 10;
        }
      }
      continue;
    }

    // 4. Flooded Subway & Storm Drains (lake): Hardline Exit Booth, Mobil Ave Trainman, or Drain Safe-House
    if (t.location === 'lake' && rng() < 0.56) {
      actedMatrixIds.add(t.id);
      matrixLocationEventsFired++;
      const roll = rng();
      if (
        zionAllowed &&
        !state.finalEventOccurred &&
        bs.isRedPillAwakened &&
        !bs.possessedByAgent &&
        (bs.matrixHardlineCutPhases ?? 0) <= 0 &&
        inZion().length < 4 &&
        roll < 0.42
      ) {
        jackOutToZion(state, t, logs, makeEntryId, {
          customText: `SUBWAY HARDLINE EXIT — ZION: As distant express headlights flare down the flooded tunnel, ${t.name} dives into the ringing Subway platform phone booth and jacks OUT of the Matrix into Zion Docklands!`,
        });
      } else if (roll < 0.72) {
        const dodgeRoll = 0.48 + t.dex * 0.1 + (bs.isRedPillAwakened ? 0.2 : 0);
        if (rng() < dodgeRoll) {
          const wId = rng() < 0.5 ? 'mtx_katana_code' : 'mtx_micro_uzi';
          const upgraded = giveMatrixWeaponUpgrade(t, wId);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: upgraded
              ? `MOBIL AVE LIMBO: ${t.name} outruns the Trainman’s spectral express along the flooded subway tiles and snatches ${WEAPONS[wId].name} from a hidden platform locker!`
              : `SUBWAY TUNNEL SAFE-HOUSE: ${t.name} slips past flickering green subway turnstiles, dodging the Trainman’s watch and salvaging clean water (+1.0 gal) & bandages (+1).`,
            involvedIds: [t.id],
          });
          if (!upgraded) {
            t.treatedWater = Math.min(2.0, t.treatedWater + 1.0);
            t.bandages += 1;
          }
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SUBWAY PLATFORM AMBUSH: The Trainman slams a phantom express gate shut on ${t.name} in the Flooded Subway Station, sending ${t.name} skidding across wet tiles with a sharp laceration!`,
            involvedIds: [t.id],
          });
          applyCriticalInjuryCb(
            t,
            'wound',
            'subway tile laceration',
            'the Mobil Ave Trainman',
            logs
          );
        }
      } else {
        t.treatedWater = Math.min(2.0, t.treatedWater + 1.0);
        if (getArmorTier(t.armorId) < 2) {
          t.armorId = 'mtx_vinyl_coat';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `STORM DRAIN STASH: Beneath the Flooded Subway Station, ${t.name} uncovers a dry cache containing an Operative Vinyl Trenchcoat and purified water.`,
            involvedIds: [t.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `STORM DRAIN STASH: ${t.name} filters clean runoff in a quiet subway drainage alcove (+1.0 gal water) and clears code-tracer interference.`,
            involvedIds: [t.id],
          });
        }
      }
    }
  }

  // Cypher's Blue-Pill Betrayal (demoralized or ruthless Red Pill sells out another Red Pill to Agent Smith)
  const cypherCandidates = inMatrix().filter(
    (t) =>
      t.biomeState?.isRedPillAwakened &&
      !t.biomeState?.matrixIsTheOne &&
      !t.biomeState?.possessedByAgent &&
      (t.biomeState?.matrixCypherDealTurns ?? 0) <= 0 &&
      (t.morality === 'evil' || t.insanityPoints >= 40)
  );
  const matrixAgentsNow = inMatrix().filter((t) => t.biomeState?.possessedByAgent);
  if (cypherCandidates.length > 0 && matrixAgentsNow.length > 0 && rng() < 0.22) {
    const cypher = pick(cypherCandidates, rng);
    const selloutTargets = inMatrix().filter(
      (o) =>
        o.id !== cypher.id &&
        (o.biomeState?.isRedPillAwakened || o.biomeState?.matrixIsTheOne) &&
        !o.biomeState?.possessedByAgent
    );
    if (selloutTargets.length > 0) {
      const victim =
        selloutTargets.find((o) => o.teamId && o.teamId === cypher.teamId) ?? pick(selloutTargets, rng);
      const agent = pick(matrixAgentsNow, rng);
      ensureTributeBiome(cypher).matrixCypherDealTurns = 2;
      cypher.treatedFood = Math.min(15, cypher.treatedFood + 5);
      cypher.donationFund = (cypher.donationFund ?? 0) + 25;
      cypher.insanityPoints = Math.max(0, cypher.insanityPoints - 20);
      if (!state.finalEventOccurred) {
        agent.location = victim.location;
      }
      ensureTributeBiome(victim).matrixHardlineCutPhases = 2;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `CYPHER’S STEAKHOUSE DEAL: "Ignorance is bliss." Over a simulated steak with Agent Smith (${agent.name}), ${cypher.name} sells out ${victim.name}’s hardline coordinates in ${locLabel(state, victim.location)} — cutting ${victim.name}’s exit line while pocketing lush rations, +25 funds, and Agent immunity!`,
        involvedIds: [cypher.id, victim.id, agent.id],
        orangeEventIds: [cypher.id, victim.id],
      });
    }
  }

  // =========================================================================
  // SECTION C: THE REAL WORLD — ZION DOCKLANDS MECHANICS
  // =========================================================================
  const zionRoster = inZion();
  if (zionRoster.length > 0) {
    sys.matrixZionEventsThisPhase = (sys.matrixZionEventsThisPhase ?? 0) + 1;
    // Active hovercraft broadcasts attract Machine Sentinels!
    sys.matrixSentinelThreat = Math.min(
      100,
      (sys.matrixSentinelThreat ?? 15) + 10 + zionRoster.length * 6
    );

    // C1. Real-World Agent Smith Infiltration (Bane Arc in Zion!)
    const realSmith = zionRoster.find((t) => t.biomeState?.matrixSmithInRealWorld);
    if (realSmith && realSmith.alive) {
      const otherZionHumans = zionRoster.filter(
        (t) => t.alive && t.id !== realSmith.id && !t.biomeState?.matrixSmithInRealWorld
      );
      if (otherZionHumans.length > 0 && rng() < 0.72) {
        const target = pick(otherZionHumans, rng);
        const detectChance =
          0.35 +
          target.int * 0.1 +
          (target.biomeState?.matrixIsTheOne ? 0.35 : 0) +
          (target.armorId === 'zion_apu_exosuit' ? 0.15 : 0);
        if (rng() < detectChance) {
          // Real-world brawl! No Bullet-Time!
          const targetPower = target.str + getWeaponTier(target.weaponId) + getArmorTier(target.armorId) + (target.biomeState?.matrixIsTheOne ? 2 : 0) + rng() * 3;
          const smithPower = realSmith.str + getWeaponTier(realSmith.weaponId) + getArmorTier(realSmith.armorId) + 1.8 + rng() * 3;
          if (targetPower >= smithPower) {
            if (targetPower - smithPower >= 1.8) {
              sys.matrixZionMajorEventThisPhase = true;
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                text: `ZION REAL-WORLD SHOWDOWN: ${target.name} catches the dead, metallic stare in ${realSmith.name}’s eyes aboard the hovercraft deck — unmasking Agent Smith’s real-world vessel and finishing ${realSmith.name} brutally with ${WEAPONS[target.weaponId]?.name ?? 'bare hands'}!`,
                involvedIds: [target.id, realSmith.id],
                orangeEventIds: [target.id, realSmith.id],
              });
              killTributeCb(
                realSmith,
                `killed in a brutal Real-World Zion struggle with ${target.name} while hijacked by Agent Smith`,
                target,
                logs
              );
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                text: `ZION DECK BRAWL: ${target.name} spots Agent Smith hiding inside ${realSmith.name}’s real-world body! Sparks fly across the steel catwalk as ${target.name} drives ${realSmith.name} back with ${WEAPONS[target.weaponId]?.name ?? 'a wrench'}, slashing ${realSmith.name} before Smith slips into the engine shafts!`,
                involvedIds: [target.id, realSmith.id],
              });
              applyCriticalInjuryCb(
                realSmith,
                'wound',
                'real-world catwalk gash',
                `${target.name} aboard the Zion hovercraft`,
                logs,
                target.id
              );
            }
          } else {
            if (smithPower - targetPower >= 2.2 && !hasZionSentinelShield(target)) {
              sys.matrixZionMajorEventThisPhase = true;
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                text: `ZION REAL-WORLD AMBUSH: With no Bullet-Time to save ${target.name} in the flesh, Agent Smith’s hijacked vessel (${realSmith.name}) ambushes ${target.name} in the dark hovercraft corridor and executes ${target.name} with ${WEAPONS[realSmith.weaponId]?.name ?? 'a plasma cutting torch'}!`,
                involvedIds: [realSmith.id, target.id],
                orangeEventIds: [realSmith.id, target.id],
              });
              killTributeCb(
                target,
                `ambushed and killed in Real-World Zion by Agent Smith (${realSmith.name})`,
                realSmith,
                logs
              );
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                text: `ZION REAL-WORLD AMBUSH: Agent Smith inside ${realSmith.name}’s body lunges from the hovercraft shadows with ${WEAPONS[realSmith.weaponId]?.name ?? 'a cutting torch'}, searing ${target.name} before ${target.name} slams a bulkhead hatch between them!`,
                involvedIds: [realSmith.id, target.id],
              });
              applyCriticalInjuryCb(
                target,
                'wound',
                'plasma-torch burn',
                `Agent Smith (${realSmith.name}) in Zion`,
                logs,
                realSmith.id
              );
            }
          }
        } else {
          // Smith sabotages Zion's dock perimeter!
          sys.matrixSentinelThreat = Math.min(100, (sys.matrixSentinelThreat ?? 20) + 22);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `ZION SABOTAGE: Wearing ${realSmith.name}’s flesh inside the Zion Docklands, Agent Smith quietly triggers a dock beacon and jams an EMP relay — spiking Sentinel Breach Threat to ${sys.matrixSentinelThreat}%!`,
            involvedIds: [realSmith.id],
            orangeEventIds: [realSmith.id],
          });
        }
      } else {
        // Smith alone in Zion sabotages grid or hunts via Operator chair
        sys.matrixSentinelThreat = Math.min(100, (sys.matrixSentinelThreat ?? 20) + 18);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `ZION INFILTRATOR: Stalking empty hovercraft corridors in ${realSmith.name}’s hijacked body, Agent Smith disables Zion proximity sensors — drawing Machine Sentinels closer (${sys.matrixSentinelThreat}% Sentinel Threat)!`,
          involvedIds: [realSmith.id],
        });
      }
    }

    // C2. Zion Survival, Real-World Gear Upgrades & Operator Console Sabotage / Plug-Pulling!
    for (const zt of inZion()) {
      if (!zt.alive || zt.biomeState?.matrixSmithInRealWorld) continue;
      const zbs = ensureTributeBiome(zt);
      const matrixEnemies = inMatrix().filter(
        (m) => m.alive && m.id !== zt.id && (!zt.teamId || m.teamId !== zt.teamId)
      );
      const matrixAllies = inMatrix().filter(
        (m) => m.alive && m.id !== zt.id && zt.teamId && m.teamId === zt.teamId
      );

      const actionRoll = rng();

      // Action 1: OPERATOR CONSOLE — Sabotage or Pull the Plug on a Matrix Rival!
      if (matrixEnemies.length > 0 && actionRoll < 0.42) {
        const victim = pick(matrixEnemies, rng);
        const ruthless =
          zt.morality === 'evil' ||
          (zt.vengefulTargets?.some((v) => v.targetId === victim.id) ?? false);
        const canPullPlug =
          (ruthless || zt.int >= 3) &&
          rng() < (ruthless ? 0.46 : 0.24) &&
          living.length > 2;

        if (canPullPlug) {
          // Check if an ally in Zion intercepts!
          const zionInterceptor = inZion().find(
            (o) =>
              o.alive &&
              o.id !== zt.id &&
              ((o.teamId && o.teamId === victim.teamId) || o.loverId === victim.id)
          );
          if (zionInterceptor) {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `ZION CHAIR INTERCEPT: ${zt.name} reaches for ${victim.name}’s live neural headjack to kill ${victim.name} inside the Matrix, but ${zionInterceptor.name} tackles ${zt.name} away from the broadcast chair just in time!`,
              involvedIds: [zt.id, zionInterceptor.id, victim.id],
              orangeEventIds: [zionInterceptor.id, victim.id],
            });
          } else if (victim.biomeState?.matrixIsTheOne || victim.biomeState?.matrixBackdoorKey) {
            if (victim.biomeState?.matrixBackdoorKey && !victim.biomeState?.matrixIsTheOne) {
              victim.biomeState.matrixBackdoorKey = false;
            }
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `PLUG-PULL RESISTED: From Zion’s Operator chair, ${zt.name} attempts to yank ${victim.name}’s neural jack without a hardline — but ${victim.name} reroutes through a Backdoor carrier signal inside the Matrix and survives the shock!`,
              involvedIds: [zt.id, victim.id],
            });
          } else {
            // LETHAL PLUG-PULL!
            sys.matrixPlugPullKills = (sys.matrixPlugPullKills ?? 0) + 1;
            sys.matrixZionMajorEventThisPhase = true;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `ZION SABOTAGE — PULLED THE PLUG: Sitting at the hovercraft Operator bay in Zion, ${zt.name} traces ${victim.name}’s live Matrix signal and violently yanks the headjack cord out — ${victim.name}’s body goes limp and collapses dead inside ${locLabel(state, victim.location)}!`,
              involvedIds: [zt.id, victim.id],
              orangeEventIds: [zt.id, victim.id],
            });
            killTributeCb(
              victim,
              `had their neural jack violently unplugged in Real-World Zion by ${zt.name}`,
              zt,
              logs
            );
          }
        } else {
          // Tactical Matrix Code Sabotage from Zion (Cut Hardline or Code-Spike Wound!)
          const vbs = ensureTributeBiome(victim);
          if (rng() < 0.5) {
            vbs.matrixHardlineCutPhases = 2;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `ZION OPERATOR SABOTAGE: Typing furiously at a green CRT console in Zion, ${zt.name} severs ${victim.name}’s hardline exit routes inside the Matrix (blocking jack-out for 2 phases) and drops a glitch wall in ${victim.name}’s path!`,
              involvedIds: [zt.id, victim.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `ZION CODE-SPIKE: From the hovercraft Operator deck in Zion, ${zt.name} injects a neural feedback surge into ${victim.name}’s Matrix feed — jolting ${victim.name} across ${locLabel(state, victim.location)} with a searing neural burn!`,
              involvedIds: [zt.id, victim.id],
            });
            applyCriticalInjuryCb(
              victim,
              'wound',
              'neural-jack feedback burn',
              `${zt.name}’s Zion Operator sabotage`,
              logs,
              zt.id
            );
          }
        }
        continue;
      }

      // Action 2: OPERATOR SUPPORT UPLOAD to a Matrix Ally!
      if (matrixAllies.length > 0 && actionRoll < 0.6) {
        const ally = pick(matrixAllies, rng);
        const wId = pick(MATRIX_UPGRADE_WEAPONS_T3_T4, rng);
        const upgraded = giveMatrixWeaponUpgrade(ally, wId);
        ensureTributeBiome(ally).matrixKungFuPhases = 3;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: upgraded
            ? `ZION OPERATOR UPLOAD: Seated at the hovercraft console in Zion, ${zt.name} beams ${WEAPONS[wId].name} and a fresh Kung Fu combat upload straight to teammate ${ally.name} inside the Matrix!`
            : `ZION OPERATOR SUPPORT: From Zion’s Operator console, ${zt.name} uploads a fresh Kung Fu program (+1.5 Matrix combat) and hardline coordinates directly to ally ${ally.name}!`,
          involvedIds: [zt.id, ally.id],
        });
        continue;
      }

      // Action 3: ZION REAL-WORLD GEAR, GALLEY, MED-BAY & CONSTRUCT TRAINING CHAIR!
      const zionPick = rng();
      if (zt.criticalInjuries.length > 0 && zionPick < 0.45) {
        const healed = zt.criticalInjuries.shift();
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `ZION HOVERCRAFT MED-BAY: ${zt.name} stitches up real-world trauma aboard a docked Zion ship — clearing ${healed?.woundType ?? healed?.kind ?? 'a critical injury'} so the body heals both in Zion and the Matrix!`,
          involvedIds: [zt.id],
        });
      } else if (zionPick < 0.65) {
        // Real-world Zion hardware upgrade!
        const gearRoll = rng();
        if (gearRoll < 0.3 && getWeaponTier(zt.weaponId) < 5) {
          zt.weaponId = 'zion_apu_autocannons';
          zbs.zionWeaponId = 'zion_apu_autocannons';
          zt.armorId = 'zion_apu_exosuit';
          zbs.zionArmorId = 'zion_apu_exosuit';
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `ZION DOCK MECH BAY: ${zt.name} straps into a towering Zion APU Armored Exosuit armed with Twin 30mm Autocannons — dominating Real-World Dock defense!`,
            involvedIds: [zt.id],
            orangeEventIds: [zt.id],
          });
        } else if (gearRoll < 0.65 && getWeaponTier(zt.weaponId) < 4) {
          zt.weaponId = 'mtx_emp_blaster';
          zbs.zionWeaponId = 'mtx_emp_blaster';
          if (getArmorTier(zt.armorId) < 3) {
            zt.armorId = 'zion_dock_flak';
            zbs.zionArmorId = 'zion_dock_flak';
          }
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `ZION ARMORY LOCKER: ${zt.name} grabs a high-voltage Zion Lightning Rifle and Dock Defender Flak Armor from the hovercraft weapons rack!`,
            involvedIds: [zt.id],
          });
        } else {
          if (getArmorTier(zt.armorId) < 2) {
            zt.armorId = 'zion_flight_rig';
            zbs.zionArmorId = 'zion_flight_rig';
          }
          if (getWeaponTier(zt.weaponId) < 2) {
            zt.weaponId = 'zion_welding_lance';
            zbs.zionWeaponId = 'zion_welding_lance';
          }
          zbs.matrixKungFuPhases = 3;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `NEBUCHADNEZZAR TRAINING DECK: ${zt.name} dons a ${ARMORS[zt.armorId]?.name ?? 'Zion Rig'}, loads a fresh Kung Fu upload for re-entry, and grabs a ${WEAPONS[zt.weaponId]?.name ?? 'Plasma Torch'}!`,
            involvedIds: [zt.id],
          });
        }
      } else {
        // Hovercraft Galley ("Tasty Wheat" nutrient gruel) + Construct prep
        zt.treatedFood = Math.min(15, zt.treatedFood + 4);
        zt.treatedWater = Math.min(2.0, zt.treatedWater + 1.0);
        zt.hunger = Math.max(0, zt.hunger - 35);
        zt.thirst = Math.max(0, zt.thirst - 35);
        zbs.matrixKungFuPhases = 3;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `ZION HOVERCRAFT GALLEY: ${zt.name} downs bowls of steaming single-cell protein gruel ("Everything the body needs") and queues a Kung Fu sparring upload before returning to the Matrix.`,
          involvedIds: [zt.id],
        });
      }
    }

    // C3. Real-World Zion PvP Skirmish (if 2+ non-allied tributes are in Zion!)
    const activeZion = inZion();
    if (activeZion.length >= 2 && rng() < 0.54) {
      const fighterA = pick(activeZion, rng);
      const foes = activeZion.filter(
        (o) =>
          o.id !== fighterA.id &&
          (!fighterA.teamId || o.teamId !== fighterA.teamId) &&
          fighterA.loverId !== o.id
      );
      if (foes.length > 0) {
        const fighterB = pick(foes, rng);
        const scoreA = fighterA.str + fighterA.dex * 0.6 + getWeaponTier(fighterA.weaponId) + getArmorTier(fighterA.armorId) + getMatrixCombatBonus(fighterA) + rng() * 3;
        const scoreB = fighterB.str + fighterB.dex * 0.6 + getWeaponTier(fighterB.weaponId) + getArmorTier(fighterB.armorId) + getMatrixCombatBonus(fighterB) + rng() * 3;
        const winner = scoreA >= scoreB ? fighterA : fighterB;
        const loser = winner.id === fighterA.id ? fighterB : fighterA;
        const margin = Math.abs(scoreA - scoreB);
        if (margin >= 1.8) {
          sys.matrixZionMajorEventThisPhase = true;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `ZION DOCKLANDS SKIRMISH: No Bullet-Time, no Matrix tricks — ${winner.name} and ${loser.name} clash brutally on the iron catwalks of Zion, and ${winner.name} puts ${loser.name} down for good with ${WEAPONS[winner.weaponId]?.name ?? 'a heavy wrench'}!`,
            involvedIds: [winner.id, loser.id],
          });
          killTributeCb(
            loser,
            `killed in a brutal Real-World Zion skirmish by ${winner.name}`,
            winner,
            logs
          );
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `ZION CATWALK CLASH: Sparks shower the Zion hovercraft bay as ${winner.name} batters ${loser.name} with ${WEAPONS[winner.weaponId]?.name ?? 'a wrench'}, leaving ${loser.name} bleeding before ${loser.name} dives behind an APU bulkhead!`,
            involvedIds: [winner.id, loser.id],
          });
          applyCriticalInjuryCb(
            loser,
            'wound',
            'real-world steel-catwalk wound',
            `${winner.name} in Zion Docklands`,
            logs,
            winner.id
          );
        }
      }
    }

    // C4. Machine Sentinel Breach & Hovercraft EMP Blast (Zion-Exclusive Hazard!)
    const zionForSentinels = inZion();
    if (zionForSentinels.length > 0 && (sys.matrixSentinelThreat ?? 0) >= 55 && rng() < 0.68) {
      sys.matrixZionMajorEventThisPhase = true;
      const empTriggerer =
        zionForSentinels.find((t) => !t.biomeState?.matrixSmithInRealWorld && t.int >= 2) ??
        zionForSentinels[0];
      const useEmp =
        !empTriggerer.biomeState?.matrixSmithInRealWorld &&
        ((sys.matrixSentinelThreat ?? 0) >= 75 || rng() < 0.48);

      if (useEmp) {
        sys.matrixSentinelThreat = 12;
        sys.matrixZionEmpCount = (sys.matrixZionEmpCount ?? 0) + 1;
        sys.matrixSystemThreat = Math.max(0, (sys.matrixSystemThreat ?? 0) - 22);

        // EMP purges Agent Smith overrides inside the Matrix!
        const purgedAgents: string[] = [];
        for (const m of inMatrix()) {
          if (m.biomeState?.possessedByAgent) {
            m.biomeState.possessedByAgent = false;
            purgedAgents.push(m.name);
          }
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `ZION HOVERCRAFT EMP BLAST: Red-eyed Machine Sentinels drill into the Zion Dock dome! ${empTriggerer.name} slams the Nebuchadnezzar’s EMP charge — dropping every Sentinel dead out of the air${purgedAgents.length > 0 ? ` and violently purging Agent Smith’s override from ${purgedAgents.join(', ')} inside the Matrix` : ' and knocking Matrix System Threat down by 22%'}!`,
          involvedIds: [empTriggerer.id],
          orangeEventIds: [empTriggerer.id],
        });

        // Strategic EMP trade-off: neural feedback shock to a random plugged-in Matrix tribute!
        const matrixShockPool = inMatrix().filter((m) => m.alive && !m.biomeState?.matrixIsTheOne);
        if (matrixShockPool.length > 0 && rng() < 0.35) {
          const shocked = pick(matrixShockPool, rng);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `EMP NEURAL FEEDBACK: The massive electromagnetic pulse from Zion spikes through ${shocked.name}’s headjack inside the Matrix, staggering ${shocked.name} with a crackling neural burn!`,
            involvedIds: [shocked.id],
          });
          applyCriticalInjuryCb(
            shocked,
            'wound',
            'EMP neural-feedback burn',
            'Zion Hovercraft EMP feedback',
            logs
          );
        }
      } else {
        // Direct Sentinel breach attack in Zion!
        const target = pick(zionForSentinels, rng);
        const defended =
          hasZionSentinelShield(target) ||
          target.weaponId === 'mtx_emp_blaster' ||
          target.weaponId === 'zion_apu_autocannons' ||
          Boolean(target.biomeState?.matrixIsTheOne);
        if (defended) {
          sys.matrixSentinelThreat = Math.max(20, (sys.matrixSentinelThreat ?? 60) - 25);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: target.biomeState?.matrixIsTheOne
              ? `SENTINEL BREACH — ZION: Squidding Machine Sentinels scream down the Zion dock tunnels toward ${target.name}, but ${target.name} raises one hand in the Real World — feeling the machines through wireless Machine-Sense and frying the entire pack in mid-air!`
              : `SENTINEL DEFENSE — ZION: Machine Sentinels breach the Zion Dock dome, but ${target.name} holds the catwalk with ${WEAPONS[target.weaponId]?.name ?? 'Zion hardware'} and ${ARMORS[target.armorId]?.name ?? 'dock armor'}, blasting the mechanical squids to scrap!`,
            involvedIds: [target.id],
          });
        } else {
          sys.matrixSentinelThreat = Math.max(25, (sys.matrixSentinelThreat ?? 60) - 15);
          if (rng() < (target.criticalInjuries.length >= 1 ? 0.45 : 0.22)) {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `SENTINEL BREACH — ZION: Writhing titanium tentacles drop out of the dark Zion dock vents, dragging ${target.name} down before ${target.name} can reach a Lightning Rifle or APU!`,
              involvedIds: [target.id],
            });
            killTributeCb(target, 'torn apart by Machine Sentinels breaching Zion Docklands', null, logs);
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `SENTINEL BREACH — ZION: A cutting laser from a diving Machine Sentinel slices across ${target.name} in the Zion Docklands before bulkhead blast doors slam shut!`,
              involvedIds: [target.id],
            });
            applyCriticalInjuryCb(
              target,
              'wound',
              'Sentinel cutting-laser burn',
              'a Machine Sentinel in Zion',
              logs
            );
          }
        }
      }
    }

    // C5. Scheduled Re-Entry Back Into the Matrix (tight max 2-phase trip for crisp pacing!)
    for (const zt of inZion()) {
      if (!zt.alive) continue;
      const phases = zt.biomeState?.matrixZionPhases ?? 0;
      const shouldJackIn =
        phases >= 2 ||
        (phases >= 1 && rng() < 0.48) ||
        (pageKind === 'day' && phases >= 1 && zt.biomeState?.matrixSmithInRealWorld && inZion().length === 1 && rng() < 0.6);
      if (shouldJackIn) {
        const reentryLoc = pick(['cornucopia', 'forest', 'field', 'lake'] as const, rng);
        jackBackIntoMatrix(
          state,
          zt,
          logs,
          makeEntryId,
          'returning to the simulation with fresh intel & uploads',
          state.finalEventOccurred ? 'cornucopia' : reentryLoc
        );
      }
    }
  }

  // Final end-of-phase loadout integrity sweep
  sanitizeMatrixZionLoadouts(state);
}

/**
 * Tactical Map Overlay for The Matrix: Simulated City + Real-World Zion Docklands!
 */
export function getMatrixMapOverlay(state: EngineState): BiomeMapOverlayState | null {
  if (state.config.arenaThemeId !== 'matrix_construct') return null;
  const sys = state.biomeSystemState;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);

  const threat = Math.min(100, Math.max(0, Math.round(sys?.matrixSystemThreat ?? 12)));
  const sentinel = Math.min(100, Math.max(0, Math.round(sys?.matrixSentinelThreat ?? 15)));
  const zionTributes = living.filter((t) => t.biomeState?.matrixInZion);
  const matrixAgents = living.filter((t) => t.biomeState?.possessedByAgent && !t.biomeState?.matrixInZion);
  const theOne = living.find((t) => t.biomeState?.matrixIsTheOne);
  const realSmith = living.find((t) => t.biomeState?.matrixSmithInRealWorld);

  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const entities: BiomeMapEntity[] = [];

  const pushBadge = (
    loc: LocationId,
    label: string,
    tone: 'danger' | 'warn' | 'info' | 'magic'
  ) => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    if (!sectorOverlays[loc]!.badges.some((b) => b.label === label)) {
      sectorOverlays[loc]!.badges.push({ label, tone });
    }
  };

  pushBadge('cornucopia', 'CONSTRUCT UPLINK', 'info');
  pushBadge('forest', 'ORACLE / PAYPHONES', 'magic');
  pushBadge('field', 'JUMP PROGRAM', 'warn');
  pushBadge('lake', 'SUBWAY HARDLINE', 'info');

  for (const ag of matrixAgents) {
    entities.push({
      id: `smith_${ag.id}`,
      name: `Agent Smith (${ag.name})`,
      location: ag.location,
      colorHex: '#EF4444',
      icon: 'clone',
      detail: threat >= 45 ? 'Unplugged Agent Smith Virus' : 'System Agent Override',
    });
    pushBadge(ag.location, 'AGENT SMITH', 'danger');
  }

  if (theOne && !theOne.biomeState?.matrixInZion) {
    entities.push({
      id: `the_one_${theOne.id}`,
      name: `The One (${theOne.name})`,
      location: theOne.location,
      colorHex: '#22C55E',
      icon: 'ring',
      detail: 'Awakened Source Code Anomaly',
    });
    pushBadge(theOne.location, 'THE ONE', 'magic');
  }

  const parts: string[] = [];
  if (zionTributes.length > 0) {
    parts.push(
      `REAL WORLD ZION (${zionTributes.length}): ${zionTributes.map((t) => (t.biomeState?.matrixSmithInRealWorld ? `${t.name} [SMITH!]` : t.name)).join(', ')}`
    );
  } else {
    parts.push('REAL WORLD ZION: Empty (Red Pills jack out via ringing hardlines)');
  }
  parts.push(`Sentinel Threat: ${sentinel}%`);
  if (theOne) parts.push(`The One: ${theOne.name}${theOne.biomeState?.matrixInZion ? ' (in Zion)' : ''}`);
  if (realSmith) parts.push(`ALERT: Smith Infiltrated Zion!`);
  else if (matrixAgents.length > 0) parts.push(`Active Smiths: ${matrixAgents.length}`);

  return {
    bannerTitle: `The Matrix · System Threat: ${threat}% · Zion Sentinels: ${sentinel}%`,
    bannerDetail: parts.join(' · '),
    meterLabel: 'System Threat',
    meterPct: threat,
    meterTone: threat >= 75 ? 'danger' : threat >= 45 ? 'warn' : 'ok',
    entities,
    sectorOverlays,
  };
}
