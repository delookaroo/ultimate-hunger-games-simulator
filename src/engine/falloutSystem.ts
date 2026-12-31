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
const FALLOUT_PERKS = ['Mysterious Stranger', 'Bloody Mess', 'Rad Resistant', 'Nerd Rage'] as const;

function ensureBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'fallout_wasteland');
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function hasFalloutPerk(t: TributeState, perk: string): boolean {
  return Boolean(t.biomeState?.foPerks?.includes(perk));
}

export function hasPoweredPowerArmor(t: TributeState): boolean {
  const bs = t.biomeState;
  return Boolean(bs?.hasPowerArmor && !bs?.foIsFeral && (bs.foFusionCores ?? 0) > 0);
}

export function isFalloutPowerArmorItem(armorId: string | null | undefined): boolean {
  return armorId === 'fo_t51_power_armor' || armorId === 'fo_x01_power_armor';
}

function getActiveCompanions(t: TributeState) {
  const list =
    t.bondedCompanions && t.bondedCompanions.length > 0
      ? t.bondedCompanions
      : t.bondedCompanion
      ? [t.bondedCompanion]
      : [];
  return list.filter((c) => c.active && c.status !== 'dead' && c.status !== 'departed');
}

function hasEyebotCompanion(t: TributeState): boolean {
  return getActiveCompanions(t).some(
    (c) => c.species.toLowerCase().includes('eyebot') || c.name.toUpperCase().includes('ED-E')
  );
}

/** Keeps Power Armor, Fusion Core charges, Feral exclusions, and Fat Man Mini-Nukes synced immediately. */
export function syncFalloutEquipmentFlags(t: TributeState): void {
  const bs = ensureBiome(t);
  // Feral Ghouls cannot operate Power Armor hydraulics — strip Power Armor if equipped!
  if (bs.foIsFeral) {
    bs.hasPowerArmor = false;
    bs.foPowerArmorModel = undefined;
    if (isFalloutPowerArmorItem(t.armorId)) {
      t.armorId = ARMORS['fo_raider_armor'] ? 'fo_raider_armor' : 'none';
    }
  } else if (t.armorId === 'fo_x01_power_armor') {
    bs.hasPowerArmor = true;
    bs.foPowerArmorModel = 'X-01';
    if (bs.foFusionCores === undefined) bs.foFusionCores = 3;
  } else if (t.armorId === 'fo_t51_power_armor') {
    bs.hasPowerArmor = true;
    bs.foPowerArmorModel = 'T-51b';
    if (bs.foFusionCores === undefined) bs.foFusionCores = 2;
  } else if (bs.hasPowerArmor) {
    const targetArmor = bs.foPowerArmorModel === 'X-01' ? 'fo_x01_power_armor' : 'fo_t51_power_armor';
    if (ARMORS[targetArmor]) {
      t.armorId = targetArmor;
      if (bs.foFusionCores === undefined) bs.foFusionCores = bs.foPowerArmorModel === 'X-01' ? 3 : 2;
    }
  }
  if (t.weaponId === 'fo_fat_man' && bs.foMiniNukes === undefined) {
    bs.foMiniNukes = 2;
  }
}

export function getFalloutTributeTags(t: TributeState): string[] {
  if (t.alive && (isFalloutPowerArmorItem(t.armorId) || t.biomeState?.hasPowerArmor)) {
    syncFalloutEquipmentFlags(t);
  }
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs) return tags;

  if (bs.foIsFeral) {
    tags.push('Feral Ghoul');
  } else if (bs.isGhoulified) {
    tags.push('Ghoulified');
  } else if (bs.foRadSickness && t.alive) {
    tags.push(`Rad Sickness (${Math.round(bs.rads ?? 0)}%)`);
  } else if ((bs.rads ?? 0) >= 25 && t.alive) {
    tags.push(`Rads ${Math.round(bs.rads ?? 0)}%`);
  }

  if (bs.hasPowerArmor && t.alive) {
    const model = bs.foPowerArmorModel ?? 'T-51b';
    const cores = bs.foFusionCores ?? 0;
    tags.push(cores > 0 ? `${model} Power Armor (${cores} Core${cores === 1 ? '' : 's'})` : `${model} Unpowered`);
  }
  if (bs.vatsReady && !bs.foIsFeral && t.alive) {
    tags.push(`V.A.T.S. ${Math.round(bs.foVatsAp ?? 0)} AP`);
  }
  if (bs.foChemBuff && (bs.foChemTurns ?? 0) > 0 && t.alive) {
    tags.push(`Chem: ${bs.foChemBuff}`);
  } else if (bs.foChemAddicted && t.alive) {
    tags.push('Chem Withdrawal');
  }
  if (bs.foStealthBoy && t.alive) tags.push('Stealth Boy');
  if ((bs.foStimpaks ?? 0) > 0 && t.alive) tags.push(`Stimpaks x${bs.foStimpaks}`);
  if ((bs.foBottlecaps ?? 0) >= 15 && t.alive) tags.push(`${bs.foBottlecaps} Caps`);
  if (t.weaponId === 'fo_fat_man' && (bs.foMiniNukes ?? 0) > 0 && t.alive) {
    tags.push(`Mini-Nukes x${bs.foMiniNukes}`);
  }
  if (bs.foPerks && bs.foPerks.length > 0 && t.alive) {
    tags.push(bs.foPerks[0]);
  }
  return tags;
}

export function getFalloutCombatBonus(t: TributeState): number {
  if (t.alive && (isFalloutPowerArmorItem(t.armorId) || t.biomeState?.hasPowerArmor)) {
    syncFalloutEquipmentFlags(t);
  }
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;

  if (bs.hasPowerArmor && !bs.foIsFeral) {
    if ((bs.foFusionCores ?? 0) > 0) {
      bonus += bs.foPowerArmorModel === 'X-01' ? 2.8 : 2.2;
    } else {
      // Unpowered frame servos are heavy and sluggish
      bonus -= 1.5;
    }
  }

  if (bs.foIsFeral) {
    bonus += 2.2;
  } else if (bs.isGhoulified) {
    bonus += 1.3;
  } else if (bs.foRadSickness) {
    bonus -= 1.8;
  } else if ((bs.rads ?? 0) >= 45) {
    bonus -= 0.7;
  }

  if (bs.vatsReady && !bs.foIsFeral) {
    bonus += 0.5;
  }

  if (bs.foChemBuff && (bs.foChemTurns ?? 0) > 0) {
    bonus += bs.foChemBuff === 'Psycho' ? 2.2 : bs.foChemBuff === 'Buffout' ? 1.8 : 1.6;
  } else if (bs.foChemAddicted) {
    bonus -= 1.4;
  }

  if (hasFalloutPerk(t, 'Bloody Mess')) bonus += 1.0;
  if (hasFalloutPerk(t, 'Nerd Rage') && t.criticalInjuries.length > 0) bonus += 2.0;

  return bonus;
}

/** Matchup-specific bonuses: Gauss/Plasma vs Power Armor, active V.A.T.S. AP lock, Feral melee frenzy. */
export function getFalloutMatchupBonus(attacker: TributeState, defender: TributeState): number {
  if (attacker.alive && isFalloutPowerArmorItem(attacker.armorId)) syncFalloutEquipmentFlags(attacker);
  if (defender.alive && isFalloutPowerArmorItem(defender.armorId)) syncFalloutEquipmentFlags(defender);
  let bonus = 0;
  if (hasPoweredPowerArmor(defender)) {
    if (attacker.weaponId === 'fo_gauss_rifle' || attacker.weaponId === 'fo_plasma_rifle') {
      bonus += 1.4;
    }
  }
  const abs = attacker.biomeState;
  if (abs?.vatsReady && !abs.foIsFeral && (abs.foVatsAp ?? 0) >= 65) {
    bonus += 1.4;
  }
  if (abs?.foIsFeral && attacker.weaponId === 'fists') {
    bonus += 1.0;
  }
  return bonus;
}

export type FalloutPreCombatOutcome = 'continue' | 'nuked' | 'fled';

/**
 * Runs iconic Fallout pre-combat hooks:
 * 1. Fat Man Tactical Mini-Nuke launch (auto-swaps empty launcher to sidearm once depleted!)
 * 2. Stealth Boy optical cloak evasion or invisible ambush
 * 3. Mysterious Stranger .44 Magnum intervention
 * 4. Active Pip-Boy V.A.T.S. 95% Critical targeting strike
 */
export function runFalloutPreCombatCheck(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void
): FalloutPreCombatOutcome {
  if (state.config.arenaThemeId !== 'fallout_wasteland' || !tA.alive || !tB.alive) {
    return 'continue';
  }
  syncFalloutEquipmentFlags(tA);
  syncFalloutEquipmentFlags(tB);
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  // 1. Fat Man Tactical Mini-Nuke Launcher
  const nukeOrder: [TributeState, TributeState][] =
    rng() < 0.5 ? [[tA, tB], [tB, tA]] : [[tB, tA], [tA, tB]];
  for (const [nuker, target] of nukeOrder) {
    const nbs = ensureBiome(nuker);
    if (
      nuker.alive &&
      target.alive &&
      nuker.weaponId === 'fo_fat_man' &&
      (nbs.foMiniNukes ?? 0) >= 1 &&
      !nbs.foIsFeral &&
      rng() < 0.68
    ) {
      nbs.foMiniNukes = (nbs.foMiniNukes ?? 1) - 1;
      sys.foMiniNukesFired = (sys.foMiniNukesFired ?? 0) + 1;
      const tbs = ensureBiome(target);
      const survived = hasPoweredPowerArmor(target) && rng() < 0.48;
      if (survived) {
        tbs.foFusionCores = Math.max(0, (tbs.foFusionCores ?? 1) - 1);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `TACTICAL MINI-NUKE! ${nuker.name} launches a whistling Fat Man Mini-Nuke at ${target.name} in ${locLabel(state, nuker.location)} — a blinding mushroom cloud erupts, and only ${target.name}’s ${tbs.foPowerArmorModel ?? 'T-51b'} Power Armor keeps them alive through the scorched shockwave!`,
          involvedIds: [nuker.id, target.id],
        });
        injureCb(target, 'atomic shockwave trauma');
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `TACTICAL MINI-NUKE! ${nuker.name} shoulders the Fat Man and fires a whistling Mini-Nuke straight at ${target.name} — an emerald-white mushroom cloud engulfs ${locLabel(state, nuker.location)}, vaporizing ${target.name} in atomic fire!`,
          involvedIds: [nuker.id, target.id],
        });
        killTributeCb(target, `a Fat Man Mini-Nuke fired by ${nuker.name}`, nuker.id, logs);
      }
      // If that was the last Mini-Nuke, drop the spent catapult and draw a sidearm!
      if ((nbs.foMiniNukes ?? 0) <= 0 && nuker.alive) {
        const backupWep = rng() < 0.55 ? 'fo_combat_shotgun' : 'fo_10mm_pistol';
        nuker.weaponId = backupWep;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `OUT OF MINI-NUKES: ${nuker.name} drops the spent Fat Man catapult and slings up a backup ${backupWep === 'fo_combat_shotgun' ? 'Wasteland Combat Shotgun' : 'Vault-Tec 10mm Pistol'}.`,
          involvedIds: [nuker.id],
        });
      }
      // Fallout radiation washes over non-ghouls in that sector
      for (const other of Object.values(state.tributes)) {
        if (other.alive && other.location === nuker.location && !other.biomeState?.isGhoulified && !hasPoweredPowerArmor(other)) {
          const obs = ensureBiome(other);
          obs.rads = Math.min(100, (obs.rads ?? 0) + 20);
        }
      }
      if (!target.alive) return 'nuked';
      break;
    }
  }

  // 2. Stealth Boy Optical Cloak (evasion when outmatched/injured, or invisible opening ambush)
  for (const [cloaker, foe] of [[tA, tB], [tB, tA]] as [TributeState, TributeState][]) {
    const cbs = ensureBiome(cloaker);
    if (cloaker.alive && foe.alive && cbs.foStealthBoy && !cbs.foIsFeral) {
      const wantsEscape =
        cloaker.criticalInjuries.length > 0 ||
        getFalloutCombatBonus(foe) - getFalloutCombatBonus(cloaker) >= 1.4;
      if (wantsEscape && rng() < 0.52) {
        cbs.foStealthBoy = false;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `STEALTH BOY ACTIVE: ${cloaker.name} triggers a RobCo Stealth Boy, bending light into translucent static and slipping cleanly past ${foe.name} in ${locLabel(state, cloaker.location)}!`,
          involvedIds: [cloaker.id, foe.id],
        });
        return 'fled';
      }
      if (rng() < 0.36) {
        cbs.foStealthBoy = false;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `STEALTH BOY AMBUSH: Shimmering invisible behind ${foe.name}, ${cloaker.name} decloaks at point-blank range for a devastating sneak-attack critical strike!`,
          involvedIds: [cloaker.id, foe.id],
        });
        injureCb(foe, 'Stealth Boy sneak-attack wound');
        break;
      }
    }
  }

  // 3. Mysterious Stranger Perk Intervention (boosted trigger rate!)
  for (const [lucky, foe] of [[tA, tB], [tB, tA]] as [TributeState, TributeState][]) {
    if (
      lucky.alive &&
      foe.alive &&
      hasFalloutPerk(lucky, 'Mysterious Stranger') &&
      !lucky.biomeState?.foIsFeral &&
      rng() < 0.34
    ) {
      sys.foMysteriousStrangerCount = (sys.foMysteriousStrangerCount ?? 0) + 1;
      if (rng() < 0.46) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `MYSTERIOUS STRANGER! A haunting guitar chord echoes through ${locLabel(state, lucky.location)} — a trench-coated figure in a fedora materializes beside ${lucky.name}, blasts ${foe.name} dead with a thunderous .44 Magnum shot, and vanishes in a puff of ash!`,
          involvedIds: [lucky.id, foe.id],
        });
        killTributeCb(foe, `the Mysterious Stranger aiding ${lucky.name}`, lucky.id, logs);
        if (!foe.alive) return 'continue';
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `MYSTERIOUS STRANGER! A stark guitar riff rings out as a trench-coated stranger steps from the shadows beside ${lucky.name}, clips ${foe.name} with a .44 Magnum round, and disappears before the smoke clears!`,
          involvedIds: [lucky.id, foe.id],
        });
        injureCb(foe, 'Mysterious Stranger .44 Magnum shot');
      }
      break;
    }
  }

  // 4. Active Pip-Boy V.A.T.S. 95% Critical Targeting Strike
  for (const [shooter, target] of [[tA, tB], [tB, tA]] as [TributeState, TributeState][]) {
    const sbs = ensureBiome(shooter);
    if (
      shooter.alive &&
      target.alive &&
      sbs.vatsReady &&
      !sbs.foIsFeral &&
      (sbs.foVatsAp ?? 0) >= 65 &&
      rng() < 0.65
    ) {
      sbs.foVatsAp = Math.max(0, (sbs.foVatsAp ?? 65) - 65);
      const part = pick(['HEAD — 95%', 'TORSO — 95%', 'WEAPON ARM — 92%', 'LEGS — 95%'], rng);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `PIP-BOY V.A.T.S. CRITICAL [${part}]: Time slows in phosphor-green wireframe as ${shooter.name} locks onto ${target.name} and delivers a surgical critical strike!`,
        involvedIds: [shooter.id, target.id],
      });
      injureCb(target, 'V.A.T.S. targeted critical strike');
      break;
    }
  }

  return 'continue';
}

/**
 * Combat death-prevention hooks for Fallout:
 * 1. Mysterious Stranger dramatic rescue (38% if defender holds the perk!)
 * 2. Powered T-51b / X-01 Power Armor absorbs a lethal blow (54%, drains 1 Fusion Core)
 * 3. Emergency Stimpak Auto-Inject (32%, stabilizes + heals a wound)
 * 4. Stealth Boy emergency optical vanish (44%)
 */
export function tryFalloutCombatSave(
  state: EngineState,
  attacker: TributeState,
  defender: TributeState,
  _weapon: WeaponDef,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  refreshTagsCb: (t: TributeState) => void
): boolean {
  if (state.config.arenaThemeId !== 'fallout_wasteland' || !defender.alive) return false;
  syncFalloutEquipmentFlags(defender);
  const dbs = ensureBiome(defender);
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  // 1. Mysterious Stranger Lethal Rescue
  if (hasFalloutPerk(defender, 'Mysterious Stranger') && !dbs.foIsFeral && rng() < 0.38) {
    sys.foMysteriousStrangerCount = (sys.foMysteriousStrangerCount ?? 0) + 1;
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `MYSTERIOUS STRANGER RESCUE! Just as ${attacker.name} delivers the killing blow, a sharp guitar chord slices the air — the trench-coated Stranger blasts ${attacker.name}’s weapon aside with a .44 Magnum and vanishes before the smoke clears, saving ${defender.name}!`,
      involvedIds: [defender.id, attacker.id],
    });
    return true;
  }

  // 2. Powered Power Armor hydraulic save (tuned from 72% -> 54% for brisker pacing)
  if (dbs.hasPowerArmor && !dbs.foIsFeral && (dbs.foFusionCores ?? 0) > 0 && rng() < 0.54) {
    const model = dbs.foPowerArmorModel ?? 'T-51b';
    dbs.foFusionCores = Math.max(0, (dbs.foFusionCores ?? 1) - 1);
    const depletedNote =
      dbs.foFusionCores === 0
        ? ' — the Fusion Core burns out, leaving the heavy steel frame unpowered!'
        : ` (${dbs.foFusionCores} Fusion Core charge${dbs.foFusionCores === 1 ? '' : 's'} remaining).`;
    refreshTagsCb(defender);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `${defender.name}’s ${model} Power Armor hydraulics slam shut and absorb ${attacker.name}’s killing blow${depletedNote}`,
      involvedIds: [defender.id, attacker.id],
    });
    return true;
  }

  // 3. Emergency Stimpak Auto-Inject (tuned from 45% -> 32%)
  if ((dbs.foStimpaks ?? 0) >= 1 && !dbs.foIsFeral && rng() < 0.32) {
    dbs.foStimpaks = (dbs.foStimpaks ?? 1) - 1;
    if (defender.criticalInjuries.length > 0) {
      defender.criticalInjuries.pop();
    }
    refreshTagsCb(defender);
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      text: `EMERGENCY STIMPAK! Reeling from ${attacker.name}’s lethal strike, ${defender.name} slams a Stimpak into their chest, surging back from the brink of death!`,
      involvedIds: [defender.id, attacker.id],
    });
    return true;
  }

  // 4. Emergency Stealth Boy escape (tuned from 50% -> 44%)
  if (dbs.foStealthBoy && !dbs.foIsFeral && rng() < 0.44) {
    dbs.foStealthBoy = false;
    refreshTagsCb(defender);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `OPTICAL VANISH! Just as ${attacker.name} moves in for the kill, ${defender.name} slaps a Stealth Boy and vanishes into shimmering distortion!`,
      involvedIds: [defender.id, attacker.id],
    });
    return true;
  }

  return false;
}

/** Post-kill Fallout salvage: Bottlecaps, Fusion Cores, Stimpaks, and Bloody Mess flavor. */
export function onFalloutCombatKill(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): void {
  if (state.config.arenaThemeId !== 'fallout_wasteland' || !winner.alive) return;
  const wbs = ensureBiome(winner);
  const lbs = loser.biomeState;

  const baseCaps = 15 + Math.floor(rng() * 21);
  const lootedCaps = Math.floor((lbs?.foBottlecaps ?? 0) * 0.65);
  const totalCaps = baseCaps + lootedCaps;
  wbs.foBottlecaps = (wbs.foBottlecaps ?? 0) + totalCaps;

  const salvaged: string[] = [`${totalCaps} Bottlecaps`];
  if ((lbs?.foFusionCores ?? 0) > 0) {
    wbs.foFusionCores = (wbs.foFusionCores ?? 0) + 1;
    salvaged.push('a Fusion Core');
  }
  if ((lbs?.foStimpaks ?? 0) > 0) {
    wbs.foStimpaks = (wbs.foStimpaks ?? 0) + 1;
    salvaged.push('a Stimpak');
  }
  if (lbs?.foStealthBoy && !wbs.foStealthBoy) {
    wbs.foStealthBoy = true;
    salvaged.push('a Stealth Boy');
  }

  const bloodyPrefix = hasFalloutPerk(winner, 'Bloody Mess')
    ? 'BLOODY MESS! After the grisly Wasteland finish, '
    : 'WASTELAND SALVAGE: ';
  logs.push({
    id: makeEntryId(),
    category: 'supply',
    text: `${bloodyPrefix}${winner.name} strips ${salvaged.join(', ')} off ${loser.name}’s gear in ${locLabel(state, winner.location)}.`,
    involvedIds: [winner.id, loser.id],
  });
}

function breakTributeOutOfTeamForFeral(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  if (!t.teamId) return;
  const team = state.teams?.[t.teamId];
  if (team) {
    team.memberIds = team.memberIds.filter((id) => id !== t.id);
    if (team.memberIds.length <= 1) {
      for (const remId of team.memberIds) {
        const rem = state.tributes[remId];
        if (rem) rem.teamId = null;
      }
      delete state.teams[t.teamId];
    }
  }
  t.teamId = null;
  logs.push({
    id: makeEntryId(),
    category: 'hazard',
    text: `FERAL FRENZY! Snarling with mindless radiation rage, ${t.name} turns on their former allies and bolts from the alliance!`,
    involvedIds: [t.id],
  });
}

function awardRandomBobblehead(
  actor: TributeState,
  locationText: string,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  const bs = ensureBiome(actor);
  const unownedPerks = FALLOUT_PERKS.filter((p) => !hasFalloutPerk(actor, p));
  if (unownedPerks.length === 0) return false;
  const perk = pick(unownedPerks, rng);
  bs.foPerks = [...(bs.foPerks ?? []), perk];
  logs.push({
    id: makeEntryId(),
    category: 'supply',
    text: `VAULT-TEC BOBBLEHEAD! Searching ${locationText}, ${actor.name} claims a brass Vault-Tec Bobblehead and unlocks the [${perk}] perk!`,
    involvedIds: [actor.id],
  });
  return true;
}

/** Main per-phase Capital Wasteland engine loop. */
export function runFalloutWastelandPhase(
  state: EngineState,
  living: TributeState[],
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void,
  refreshTagsCb: (t: TributeState) => void
): void {
  if (state.config.arenaThemeId !== 'fallout_wasteland' || living.length === 0) return;
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  // 1. Move roaming map entities (Wasteland Caravan, Brotherhood Patrol, Apex Beast)
  if (!sys.foCaravanRaided) {
    sys.foCaravanLocation = pick(ALL_LOCATIONS, rng);
  } else {
    sys.foCaravanLocation = null;
  }
  sys.foBosLocation = pick(ALL_LOCATIONS, rng);
  sys.foApexLocation = pick(OUTER_LOCATIONS, rng);
  if (!sys.foApexName || rng() < 0.25) {
    sys.foApexName = rng() < 0.58 ? 'Alpha Deathclaw' : 'Super Mutant Behemoth';
  }

  // 2. Roll Emerald Rad-Storm weather (20% per phase)
  sys.foRadStormActive = rng() < 0.20;
  if (sys.foRadStormActive) {
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      text: `EMERALD RAD-STORM: Crackling radioactive green clouds roll over the Capital Wasteland! Pip-Boy Geiger counters scream across every outer sector while mutated Ghouls feel strangely invigorated.`,
      involvedIds: [],
    });
  }

  // 3. Per-tribute status maintenance: Sync gear, V.A.T.S. AP, Chems, Stimpaks, Fusion Cores, Location RADs
  for (const t of living) {
    if (!t.alive) continue;
    syncFalloutEquipmentFlags(t);
    const bs = ensureBiome(t);

    // Ensure Feral Ghouls never stay on a team
    if (bs.foIsFeral && t.teamId) {
      breakTributeOutOfTeamForFeral(state, t, logs, makeEntryId);
    }

    // Recharge V.A.T.S. AP
    if (bs.vatsReady && !bs.foIsFeral) {
      const apGain = hasEyebotCompanion(t) ? 45 : 30;
      bs.foVatsAp = Math.min(100, (bs.foVatsAp ?? 0) + apGain);
    }

    // Tick Rad-X duration
    if ((bs.foRadXTurns ?? 0) > 0) {
      bs.foRadXTurns = (bs.foRadXTurns ?? 1) - 1;
    }

    // Tick active Chem Buff & addiction risk on comedown
    if (bs.foChemBuff && (bs.foChemTurns ?? 0) > 0) {
      bs.foChemTurns = (bs.foChemTurns ?? 1) - 1;
      if (bs.foChemTurns <= 0) {
        const wornChem = bs.foChemBuff;
        bs.foChemBuff = null;
        if (!bs.foChemAddicted && rng() < 0.36) {
          bs.foChemAddicted = true;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `CHEM WITHDRAWAL: As the ${wornChem} wears off, ${t.name} breaks into cold sweats and tremors — Chem Addiction kicks in (-combat until cured with Addictol)!`,
            involvedIds: [t.id],
          });
        }
      }
    }

    // Auto-use Stimpak to mend an untreated critical wound (tuned from 65% -> 44%)
    if (t.criticalInjuries.length > 0 && (bs.foStimpaks ?? 0) >= 1 && !bs.foIsFeral && rng() < 0.44) {
      bs.foStimpaks = (bs.foStimpaks ?? 1) - 1;
      t.criticalInjuries.shift();
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: `${t.name} injects a pre-war Stimpak in ${locLabel(state, t.location)}, rapidly sealing a critical wound!`,
        involvedIds: [t.id],
      });
    }

    // Power Armor Fusion Core drain & unpowered eject logic
    if (bs.hasPowerArmor && !bs.foIsFeral) {
      if ((bs.foFusionCores ?? 0) > 0 && rng() < 0.50) {
        bs.foFusionCores = Math.max(0, (bs.foFusionCores ?? 1) - 1);
        if (bs.foFusionCores === 0) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `FUSION CORE DEPLETED: ${t.name}’s ${bs.foPowerArmorModel ?? 'T-51b'} Power Armor whines down to 0% — the servos lock sluggishly until a fresh Fusion Core is installed!`,
            involvedIds: [t.id],
          });
        }
      } else if ((bs.foFusionCores ?? 0) === 0 && rng() < 0.45) {
        const oldModel = bs.foPowerArmorModel ?? 'T-51b';
        bs.hasPowerArmor = false;
        bs.foPowerArmorModel = undefined;
        t.armorId = ARMORS['fo_combat_armor'] ? 'fo_combat_armor' : 'fo_vault_suit';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} cranks the rear hatch and abandons their dead ${oldModel} Power Armor frame in ${locLabel(state, t.location)}, salvaging lightweight Combat Armor underneath.`,
          involvedIds: [t.id],
        });
      }
    }

    // Location-driven RAD accumulation (tuned ~28% slower for balanced Ghoul rarity & pacing)
    if (bs.isGhoulified) {
      if (sys.foRadStormActive && t.criticalInjuries.length > 0 && rng() < 0.45) {
        t.criticalInjuries.pop();
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `GHOULISH REGENERATION: ${t.name} absorbs the crackling Emerald Rad-Storm, mending a lingering wound with ambient radiation!`,
          involvedIds: [t.id],
        });
      }
    } else {
      const baseLocRad =
        t.location === 'lake'
          ? 12 + Math.floor(rng() * 8) // Glowing Potomac Basin: high RADs
          : t.location === 'forest'
          ? 7 + Math.floor(rng() * 6) // Irradiated Woods: moderate
          : t.location === 'field'
          ? 4 + Math.floor(rng() * 6) // Highway Overpass: low-moderate
          : Math.floor(rng() * 3); // Vault 101 Blast Door: minimal

      let radGain = baseLocRad + (sys.foRadStormActive && t.location !== 'cornucopia' ? 10 : 0);
      if (hasPoweredPowerArmor(t)) {
        radGain = Math.round(radGain * (bs.foPowerArmorModel === 'X-01' ? 0.1 : 0.22));
      }
      if ((bs.foRadXTurns ?? 0) > 0) radGain = Math.round(radGain * 0.25);
      if (hasFalloutPerk(t, 'Rad Resistant')) radGain = Math.round(radGain * 0.55);

      if (radGain > 0 && rng() < 0.58) {
        const prevRads = bs.rads ?? 0;
        bs.rads = Math.min(100, prevRads + radGain);

        if (bs.rads >= 60 && !bs.foRadSickness && bs.rads < 85) {
          bs.foRadSickness = true;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `ACUTE RADIATION SICKNESS: ${t.name}’s Pip-Boy clicks past ${Math.round(bs.rads)}% RADs in ${locLabel(state, t.location)} — nausea and cell damage sap their combat strength!`,
            involvedIds: [t.id],
          });
        } else if (bs.rads >= 85) {
          const fateRoll = rng();
          const allowGhoul = state.config.falloutGhoulificationEnabled !== false;
          if (allowGhoul && fateRoll < 0.42) {
            // Resilient Sentient Ghoul
            bs.isGhoulified = true;
            bs.foRadSickness = false;
            bs.rads = 100;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `GHOULIFICATION! At lethal Geiger levels in ${locLabel(state, t.location)}, ${t.name}’s body mutates into a resilient Wasteland Ghoul — scarred and raspy, but now completely immune to radiation and healed by Rad-Storms!`,
              involvedIds: [t.id],
            });
          } else if (allowGhoul && fateRoll < 0.72) {
            // Feral Ghoulification! Also rips out of Power Armor if wearing any!
            const hadPa = bs.hasPowerArmor;
            bs.isGhoulified = true;
            bs.foIsFeral = true;
            bs.foRadSickness = false;
            bs.vatsReady = false;
            bs.hasPowerArmor = false;
            bs.foPowerArmorModel = undefined;
            if (isFalloutPowerArmorItem(t.armorId)) {
              t.armorId = ARMORS['fo_raider_armor'] ? 'fo_raider_armor' : 'none';
            }
            bs.rads = 100;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              text: `FERAL GHOUL MUTATION! Extreme fallout melts ${t.name}’s mind in ${locLabel(state, t.location)}${hadPa ? ' — they violently claw free of their Power Armor frame and' : ' — they'} shriek as a relentless Feral Ghoul, turning hostile to everyone!`,
              involvedIds: [t.id],
            });
            if (t.teamId) {
              breakTributeOutOfTeamForFeral(state, t, logs, makeEntryId);
            }
          } else {
            // Lethal Radiation Collapse (unless Stimpak saves them)
            if ((bs.foStimpaks ?? 0) >= 1) {
              bs.foStimpaks = (bs.foStimpaks ?? 1) - 1;
              bs.rads = 55;
              bs.foRadSickness = false;
              logs.push({
                id: makeEntryId(),
                category: 'medical',
                text: `CRITICAL RAD SPIKE! ${t.name} collapses from lethal radiation poisoning, barely stabbing themselves with an emergency Stimpak to purge the worst of the shock!`,
                involvedIds: [t.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                text: `LETHAL FALLOUT! Geiger counters flatline as ${t.name} succumbs to catastrophic acute radiation poisoning in ${locLabel(state, t.location)}!`,
                involvedIds: [t.id],
              });
              killTributeCb(t, 'catastrophic acute radiation poisoning', null, logs);
            }
          }
        }
      }
    }
    refreshTagsCb(t);
  }

  let stillAlive = living.filter((t) => t.alive);
  if (stillAlive.length === 0) return;

  // 3b. Active Feral Ghoul Lunge (Ferals proactively pounce on nearby non-ferals!)
  const ferals = stillAlive.filter((t) => t.biomeState?.foIsFeral);
  if (ferals.length > 0 && rng() < 0.42) {
    const feral = pick(ferals, rng);
    const victims = stillAlive.filter((o) => o.id !== feral.id && o.location === feral.location && !o.biomeState?.foIsFeral);
    if (victims.length > 0) {
      const prey = pick(victims, rng);
      const preyPower = getFalloutCombatBonus(prey);
      if (preyPower >= 2.4 && rng() < 0.42) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `FERAL GHOUL AMBUSH REPELLED! Mindless Feral Ghoul ${feral.name} shrieks and lunges at ${prey.name} in ${locLabel(state, feral.location)}, but ${prey.name} puts them down cleanly with heavy fire!`,
          involvedIds: [feral.id, prey.id],
        });
        killTributeCb(feral, `heavy fire from ${prey.name} during a Feral lunge`, prey.id, logs);
      } else if (rng() < 0.28 && !hasPoweredPowerArmor(prey)) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `FERAL GHOUL FRENZY! Screaming from the shadows of ${locLabel(state, feral.location)}, Feral Ghoul ${feral.name} pounces on ${prey.name} and tears them apart!`,
          involvedIds: [feral.id, prey.id],
        });
        killTributeCb(prey, `a savage Feral Ghoul frenzy by ${feral.name}`, feral.id, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `FERAL GHOUL LUNGE! Feral Ghoul ${feral.name} leaps out at ${prey.name} in ${locLabel(state, feral.location)}, raking them with irradiated claws before being shoved back!`,
          involvedIds: [feral.id, prey.id],
        });
        injureCb(prey, `Feral Ghoul claw slash from ${feral.name}`);
      }
      refreshTagsCb(feral);
      refreshTagsCb(prey);
    }
  }

  stillAlive = living.filter((t) => t.alive);
  if (stillAlive.length === 0) return;

  // 4. Sector-Specific Wasteland Encounters (up to 2 tributes per phase)
  const shuffled = [...stillAlive].sort(() => rng() - 0.5);
  const encounterCandidates = shuffled.slice(0, Math.min(2, shuffled.length));

  for (const actor of encounterCandidates) {
    if (!actor.alive) continue;
    const bs = ensureBiome(actor);
    if (bs.foIsFeral) continue;

    if (actor.location === 'cornucopia') {
      // Vault 101 Blast Door encounters
      const roll = rng();
      if (!bs.vatsReady && roll < 0.40) {
        bs.vatsReady = true;
        bs.foVatsAp = 75;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `VAULT 101 G.O.A.T. TERMINAL: ${actor.name} straps on a pristine Pip-Boy 3000 inside the blast-door vestibule — V.A.T.S. Critical Targeting is online (75 AP)!`,
          involvedIds: [actor.id],
        });
      } else if (roll < 0.72) {
        if (rng() < 0.58 && awardRandomBobblehead(actor, 'the Overseer’s desk near Vault 101', logs, rng, makeEntryId)) {
          // awarded bobblehead
        } else {
          bs.foStimpaks = (bs.foStimpaks ?? 0) + 1;
          bs.foBottlecaps = (bs.foBottlecaps ?? 0) + 20;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `VAULT-TEC MED-BAY: ${actor.name} cracks a Vault 101 wall kit, pocketing a Stimpak and 20 pre-war Nuka-Cola Bottlecaps.`,
            involvedIds: [actor.id],
          });
        }
      } else {
        if (rng() < 0.45) {
          bs.foRadXTurns = Math.max(bs.foRadXTurns ?? 0, 2);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `VAULT-TEC EXPERIMENT TEST #101: The Overseer’s intercom dispenses an automated Rad-X decontamination mist over ${actor.name} (2 phases of radiation shielding)!`,
            involvedIds: [actor.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `VAULT-TEC LOCKDOWN DRILL! Automated turret sprinklers hiss caustic Vault-Tec test gas across the Blast Door — ${actor.name} dives clear, coughing hard!`,
            involvedIds: [actor.id],
          });
          injureCb(actor, 'Vault-Tec containment burn');
        }
      }
    } else if (actor.location === 'forest') {
      // Rivet City Aircraft Carrier — Carrier Market, Chems, Stealth Boys & Bobbleheads
      const roll = rng();
      if (roll < 0.36) {
        const chem = pick(['Jet', 'Psycho', 'Buffout'] as const, rng);
        bs.foChemBuff = chem;
        bs.foChemTurns = 2;
        bs.foBottlecaps = (bs.foBottlecaps ?? 0) + 15;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `RIVET CITY MARKET CLINIC: ${actor.name} pops a salvaged ${chem} inhaler behind a rusted hangar counter (+combat boost for 2 phases, addiction risk) and pockets 15 Bottlecaps!`,
          involvedIds: [actor.id],
        });
      } else if (roll < 0.54 && awardRandomBobblehead(actor, 'the Rivet City Science Lab terminal desk', logs, rng, makeEntryId)) {
        // bobblehead found in Rivet City!
      } else if (roll < 0.74) {
        if (!bs.foStealthBoy && rng() < 0.52) {
          bs.foStealthBoy = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `NIGHTKIN STASH: Hidden inside a sealed lower bulkhead aboard Rivet City Aircraft Carrier, ${actor.name} salvages a working RobCo Stealth Boy optical cloaking unit!`,
            involvedIds: [actor.id],
          });
        } else {
          bs.foChemAddicted = false;
          bs.rads = Math.max(0, (bs.rads ?? 0) - 45);
          bs.foRadSickness = false;
          bs.foVatsAp = Math.min(100, (bs.foVatsAp ?? 0) + 50);
          actor.thirst = 0;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            text: `NUKA-COLA QUANTUM & RADAWAY: ${actor.name} raids a glowing blue vending machine on Rivet City’s flight deck, downing an ice-cold Nuka-Cola Quantum (+50 V.A.T.S. AP) and a RadAway IV pack!`,
            involvedIds: [actor.id],
          });
        }
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `RAIDER BOTTLECAP MINE! ${actor.name} trips a lunchbox proximity mine along Rivet City’s rusted bridge ramp — shrapnel blasts across the steel deck!`,
          involvedIds: [actor.id],
        });
        injureCb(actor, 'Bottlecap Mine shrapnel');
      }
    } else if (actor.location === 'field') {
      // Collapsed Highway Overpass — Red Rocket Fusion Cores, rarer Power Armor & rare Fat Man
      const roll = rng();
      if (state.config.falloutPowerArmorEnabled !== false && !bs.hasPowerArmor && roll < 0.20) {
        const isX01 = rng() < 0.28;
        bs.hasPowerArmor = true;
        bs.foPowerArmorModel = isX01 ? 'X-01' : 'T-51b';
        bs.foFusionCores = isX01 ? 3 : 2;
        actor.armorId = isX01 ? 'fo_x01_power_armor' : 'fo_t51_power_armor';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: isX01
            ? `ENCLAVE POWER ARMOR BAY! Inside a sealed military convoy truck on the Overpass, ${actor.name} powers up gleaming Enclave X-01 Power Armor (3 Fusion Cores)!`
            : `RED ROCKET POWER ARMOR STATION: ${actor.name} snaps a fresh Fusion Core into a derelict Brotherhood T-51b Power Armor frame on the Collapsed Highway Overpass!`,
          involvedIds: [actor.id],
        });
      } else if (roll < 0.62) {
        bs.foFusionCores = (bs.foFusionCores ?? 0) + 2;
        bs.foBottlecaps = (bs.foBottlecaps ?? 0) + 25;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `RED ROCKET GENERATOR BAY: ${actor.name} pulls 2 glowing Fusion Cores from a humming highway basement generator and scoops 25 Bottlecaps from the register!`,
          involvedIds: [actor.id],
        });
      } else if (roll < 0.68 && actor.weaponId !== 'fo_fat_man') {
        actor.weaponId = 'fo_fat_man';
        bs.foMiniNukes = 2;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `NATIONAL GUARD ARMORY CRATE! Beneath a wrecked military truck on the Overpass, ${actor.name} unearths a legendary Fat Man Mini-Nuke Launcher loaded with 2 tactical Mini-Nukes!`,
          involvedIds: [actor.id],
        });
      } else {
        bs.foRadXTurns = Math.max(bs.foRadXTurns ?? 0, 2);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `CORVEGA EMERGENCY KIT: ${actor.name} pries open a rusted trunk on the Overpass, taking Rad-X radiation shielding before the sedan’s leaking nuclear cell flares.`,
          involvedIds: [actor.id],
        });
      }
    } else if (actor.location === 'lake') {
      // Megaton Crater & Springvale Ruins — Water Processing Plant, Armory Cache + Bobbleheads & Radscorpions
      const roll = rng();
      if (roll < 0.34) {
        bs.rads = Math.max(0, (bs.rads ?? 0) - 50);
        bs.foRadSickness = false;
        actor.thirst = 0;
        bs.foBottlecaps = (bs.foBottlecaps ?? 0) + 15;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `MEGATON WATER PROCESSING PLANT: ${actor.name} cranks an auxiliary purification valve inside Megaton Crater, drinking pure Aqua Pura that purges 50% RADs and cures thirst!`,
          involvedIds: [actor.id],
        });
      } else if (roll < 0.50 && awardRandomBobblehead(actor, 'Sheriff Simms’s shack overlooking Megaton Crater', logs, rng, makeEntryId)) {
        // bobblehead found at Megaton!
      } else if (roll < 0.74) {
        const heavyWep = pick(['fo_gauss_rifle', 'fo_plasma_rifle', 'fo_railway_rifle'] as const, rng);
        actor.weaponId = heavyWep;
        const wepName =
          heavyWep === 'fo_gauss_rifle'
            ? 'M72 Electromagnetic Gauss Rifle'
            : heavyWep === 'fo_plasma_rifle'
            ? 'Enclave Plasma Rifle'
            : 'Steam-Powered Railway Rifle';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `MEGATON ARMORY STASH: Prying open a welded munitions crate in the Springvale ruins, ${actor.name} claims a ${wepName}!`,
          involvedIds: [actor.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `SPRINGVALE RADSCORPION AMBUSH! Giant armored Radscorpions burst from the cracked pavement around Megaton Crater, slashing ${actor.name} before they scramble over the scrap-iron rim!`,
          involvedIds: [actor.id],
        });
        injureCb(actor, 'Radscorpion claw slash');
      }
    }
    refreshTagsCb(actor);
  }

  // 5. Roaming Wasteland Caravan Trader (Bottlecap Economy + Optional Raid!)
  if (sys.foCaravanLocation && !sys.foCaravanRaided) {
    const caravanVisitors = stillAlive.filter(
      (t) => t.alive && t.location === sys.foCaravanLocation && !t.biomeState?.foIsFeral
    );
    if (caravanVisitors.length > 0 && rng() < 0.54) {
      const buyer = pick(caravanVisitors, rng);
      const bbs = ensureBiome(buyer);
      const caps = bbs.foBottlecaps ?? 0;

      if (caps >= 25) {
        bbs.foBottlecaps = caps - 25;
        if (bbs.foChemAddicted) {
          bbs.foChemAddicted = false;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `WASTELAND CARAVAN TRADER: Meeting a two-headed Brahmin merchant in ${locLabel(state, buyer.location)}, ${buyer.name} trades 25 Bottlecaps for a dose of Addictol, curing their Chem Addiction!`,
            involvedIds: [buyer.id],
          });
        } else if (bbs.hasPowerArmor && (bbs.foFusionCores ?? 0) <= 1) {
          bbs.foFusionCores = (bbs.foFusionCores ?? 0) + 2;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `WASTELAND CARAVAN TRADER: ${buyer.name} drops 25 Bottlecaps at a traveling Brahmin caravan in ${locLabel(state, buyer.location)} to buy 2 charged Fusion Cores!`,
            involvedIds: [buyer.id],
          });
        } else if (!bbs.isGhoulified && (bbs.rads ?? 0) >= 45) {
          bbs.rads = Math.max(0, (bbs.rads ?? 0) - 55);
          bbs.foRadSickness = false;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            text: `WASTELAND CARAVAN TRADER: ${buyer.name} spends 25 Bottlecaps with a roving Wasteland Doctor in ${locLabel(state, buyer.location)} for a full RadAway & Aqua Pura purge!`,
            involvedIds: [buyer.id],
          });
        } else if (!bbs.foStealthBoy && rng() < 0.45) {
          bbs.foStealthBoy = true;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `WASTELAND CARAVAN TRADER: ${buyer.name} bargains 25 Bottlecaps with a masked caravan merchant in ${locLabel(state, buyer.location)} for a rare Stealth Boy!`,
            involvedIds: [buyer.id],
          });
        } else {
          bbs.foStimpaks = (bbs.foStimpaks ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `WASTELAND CARAVAN TRADER: ${buyer.name} trades 25 Bottlecaps at a traveling Brahmin caravan in ${locLabel(state, buyer.location)} for a fresh Stimpak!`,
            involvedIds: [buyer.id],
          });
        }
        refreshTagsCb(buyer);
      } else if (rng() < 0.24) {
        if (getFalloutCombatBonus(buyer) >= 2.2 || rng() < 0.35) {
          sys.foCaravanRaided = true;
          sys.foCaravanLocation = null;
          bbs.foBottlecaps = (bbs.foBottlecaps ?? 0) + 50;
          bbs.foStimpaks = (bbs.foStimpaks ?? 0) + 2;
          bbs.foFusionCores = (bbs.foFusionCores ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `CARAVAN RAID! Short on caps, ${buyer.name} ambushes the Wasteland Brahmin Caravan in ${locLabel(state, buyer.location)}, scattering the guards and looting 50 Bottlecaps, 2 Stimpaks, and a Fusion Core!`,
            involvedIds: [buyer.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `CARAVAN GUARD REPRISAL! ${buyer.name} tries to rob the traveling Brahmin Caravan in ${locLabel(state, buyer.location)}, only to get peppered by heavily armed caravan mercenaries!`,
            involvedIds: [buyer.id],
          });
          injureCb(buyer, 'caravan guard shotgun blast');
        }
        refreshTagsCb(buyer);
      }
    }
  }

  // 6. Roaming Brotherhood of Steel Patrol (Hostile to Ghouls AND Enclave X-01 Remnants!)
  if (sys.foBosLocation) {
    const bosSectorTribs = stillAlive.filter((t) => t.alive && t.location === sys.foBosLocation);
    if (bosSectorTribs.length > 0 && rng() < 0.42) {
      const enclaveTarget = bosSectorTribs.find(
        (t) => t.armorId === 'fo_x01_power_armor' || t.biomeState?.foPowerArmorModel === 'X-01'
      );
      const ghoulTarget = bosSectorTribs.find((t) => t.biomeState?.isGhoulified);
      if (enclaveTarget) {
        if (rng() < 0.36) {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `BROTHERHOOD VS ENCLAVE CLASH! "Enclave remnant spotted — Ad Victoriam!" Brotherhood Paladins lock onto ${enclaveTarget.name}’s X-01 Power Armor in ${locLabel(state, enclaveTarget.location)} and obliterate them with heavy Gatling Lasers!`,
            involvedIds: [enclaveTarget.id],
          });
          killTributeCb(enclaveTarget, 'a Brotherhood of Steel anti-Enclave strike squad', null, logs);
        } else {
          const ebs = ensureBiome(enclaveTarget);
          ebs.foFusionCores = Math.max(0, (ebs.foFusionCores ?? 1) - 1);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `BROTHERHOOD VS ENCLAVE SKIRMISH! Paladins open fire on ${enclaveTarget.name}’s Enclave X-01 armor in ${locLabel(state, enclaveTarget.location)}, scorching their plating and draining a Fusion Core before ${enclaveTarget.name} breaks contact!`,
            involvedIds: [enclaveTarget.id],
          });
          injureCb(enclaveTarget, 'Brotherhood Gatling Laser burn');
          refreshTagsCb(enclaveTarget);
        }
      } else if (ghoulTarget) {
        if (rng() < 0.36 && !hasPoweredPowerArmor(ghoulTarget)) {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `BROTHERHOOD OF STEEL PURGE! "Ad Victoriam!" A Vertibird drops armored Brotherhood Paladins into ${locLabel(state, ghoulTarget.location)} — their Gatling Lasers cut down mutated Ghoul ${ghoulTarget.name}!`,
            involvedIds: [ghoulTarget.id],
          });
          killTributeCb(ghoulTarget, 'a Brotherhood of Steel Paladin patrol', null, logs);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `BROTHERHOOD OF STEEL SWEEP! Armored Paladins open fire with crimson laser beams on mutated Ghoul ${ghoulTarget.name} in ${locLabel(state, ghoulTarget.location)}, wounding them as they scramble into cover!`,
            involvedIds: [ghoulTarget.id],
          });
          injureCb(ghoulTarget, 'Brotherhood Gatling Laser burn');
        }
      } else {
        const luckyHuman = pick(bosSectorTribs, rng);
        const hbs = ensureBiome(luckyHuman);
        hbs.foFusionCores = (hbs.foFusionCores ?? 0) + 1;
        if (luckyHuman.weaponId === 'fists' || luckyHuman.weaponId === 'fo_10mm_pistol' || luckyHuman.weaponId === 'fo_pipe_pistol') {
          luckyHuman.weaponId = 'fo_laser_rifle';
        }
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `BROTHERHOOD SUPPLY DROP: A passing Brotherhood of Steel Vertibird jettisons a steel recon pod in ${locLabel(state, luckyHuman.location)} — ${luckyHuman.name} recovers a Fusion Core and Brotherhood energy tech!`,
          involvedIds: [luckyHuman.id],
        });
        refreshTagsCb(luckyHuman);
      }
    }
  }

  // 7. Roaming Wasteland Apex Monster (Alpha Deathclaw / Super Mutant Behemoth)
  if (sys.foApexLocation) {
    const apexTargets = stillAlive.filter((t) => t.alive && t.location === sys.foApexLocation);
    if (apexTargets.length > 0 && rng() < 0.36) {
      const prey = pick(apexTargets, rng);
      const pbs = ensureBiome(prey);
      const apexName = sys.foApexName ?? 'Alpha Deathclaw';
      const powerScore = getFalloutCombatBonus(prey) + (getActiveCompanions(prey).length > 0 ? 1.5 : 0);

      if (powerScore >= 3.0 && rng() < 0.50) {
        pbs.foBottlecaps = (pbs.foBottlecaps ?? 0) + 40;
        const unowned = FALLOUT_PERKS.filter((p) => !hasFalloutPerk(prey, p));
        if (unowned.length > 0 && !pbs.foIsFeral) {
          pbs.foPerks = [...(pbs.foPerks ?? []), pick(unowned, rng)];
        }
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `APEX WASTELAND SLAYER! A towering ${apexName} charges ${prey.name} in ${locLabel(state, prey.location)}, but ${prey.name} holds their ground and brings the titan crashing down (+40 Bottlecaps & Wasteland legend)!`,
          involvedIds: [prey.id],
        });
      } else if (rng() < 0.30 && !hasPoweredPowerArmor(prey)) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `WASTELAND APEX AMBUSH! A roaring ${apexName} lunges out of the smog in ${locLabel(state, prey.location)} and tears ${prey.name} apart in seconds!`,
          involvedIds: [prey.id],
        });
        killTributeCb(prey, `a roaming ${apexName}`, null, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `APEX MONSTER ENCOUNTER! A massive ${apexName} stalks into ${locLabel(state, prey.location)}, battering ${prey.name} before they dive through a collapsed steel doorway!`,
          involvedIds: [prey.id],
        });
        injureCb(prey, `${apexName} mauling`);
      }
      refreshTagsCb(prey);
    }
  }
}
