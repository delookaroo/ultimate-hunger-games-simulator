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
const BLESSINGS = [
  'Mipha’s Grace',
  'Daruk’s Protection',
  'Urbosa’s Fury',
  'Revali’s Gale',
] as const;
const RUNES = ['Stasis+', 'Remote Bombs', 'Magnesis'] as const;
const SKY_DRAGONS = ['Dinraal', 'Naydra', 'Farosh'] as const;

const METAL_WEAPON_IDS = new Set([
  'zelda_traveler_sword',
  'zelda_soldier_broadsword',
  'zelda_zora_spear',
  'zelda_yiga_windcleaver',
  'zelda_flameblade',
  'zelda_frostblade',
  'zelda_thunderblade',
  'zelda_goron_claymore',
  'zelda_lynel_crusher',
]);

function ensureBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'zelda_hyrule');
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function isHyruleMasterSwordHolder(t: TributeState): boolean {
  return t.weaponId === 'zelda_master_sword';
}

export function getHyruleTributeTags(t: TributeState): string[] {
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs || !t.alive) return tags;

  if (t.weaponId === 'zelda_master_sword') {
    tags.push('Master Sword');
  }
  if ((bs.heartContainers ?? 0) > 0) {
    tags.push(`Hearts +${bs.heartContainers}`);
  }
  if (bs.championBlessing) {
    if (bs.championBlessing === 'Daruk’s Protection') {
      tags.push(`Daruk’s Protection (${bs.hyruleDarukCharges ?? 0})`);
    } else if (bs.championBlessing === 'Mipha’s Grace') {
      tags.push(
        (bs.hyruleMiphaCooldown ?? 0) > 0
          ? `Mipha Recharging (${bs.hyruleMiphaCooldown})`
          : 'Mipha’s Grace Ready'
      );
    } else {
      tags.push(bs.championBlessing);
    }
  }
  if (bs.hyruleRune) tags.push(`Rune: ${bs.hyruleRune}`);
  if ((bs.hyruleFairies ?? 0) > 0) tags.push(`Fairy x${bs.hyruleFairies}`);
  if ((bs.hyruleAncientArrows ?? 0) > 0) tags.push(`Ancient Arrows x${bs.hyruleAncientArrows}`);
  if ((bs.hyruleKorokSeeds ?? 0) > 0) tags.push(`Korok Seeds ${bs.hyruleKorokSeeds}/3`);
  if ((bs.hyruleRupees ?? 0) >= 20) tags.push(`${bs.hyruleRupees} Rupees`);
  if ((bs.hyruleDragonScaleBuff ?? 0) > 0) tags.push('Dragon Scale Buff');
  if ((bs.hyruleMightyBananas ?? 0) > 0) tags.push('Mighty Bananas');
  if (bs.hyruleGloom) tags.push('Calamity Gloom');

  return tags;
}

export function getHyruleCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;

  // Master Sword sacred edge (plus full-vitality Sacred Beam boost)
  if (t.weaponId === 'zelda_master_sword') {
    bonus += 1.6;
    if (t.criticalInjuries.length === 0) bonus += 0.6;
  }

  // Champion Blessings passive edge
  if (bs.championBlessing === 'Urbosa’s Fury') bonus += 1.5;
  else if (bs.championBlessing === 'Daruk’s Protection' && (bs.hyruleDarukCharges ?? 0) > 0) bonus += 1.2;
  else if (bs.championBlessing === 'Revali’s Gale') bonus += 0.8;

  // Armor specializations
  if (t.armorId === 'zelda_barbarian_armor') bonus += 1.4;
  else if (t.armorId === 'zelda_ancient_armor') bonus += 1.1;
  else if (t.armorId === 'zelda_champion_tunic') bonus += 0.8;

  // Elemental blade bonus
  if (
    t.weaponId === 'zelda_flameblade' ||
    t.weaponId === 'zelda_frostblade' ||
    t.weaponId === 'zelda_thunderblade'
  ) {
    bonus += 0.7;
  }

  // Temporary buffs & Gloom debuff
  if ((bs.hyruleDragonScaleBuff ?? 0) > 0) bonus += 1.6;
  if ((bs.hyruleMightyBananas ?? 0) > 0) bonus += 1.0;
  if (bs.hyruleGloom) bonus -= 1.3;

  return bonus;
}

export function getHyruleStealthDelta(t: TributeState): number {
  if (t.armorId === 'zelda_sheikah_stealth') return 0.22;
  return 0;
}

export function getHyruleMatchupBonus(attacker: TributeState, defender: TributeState): number {
  let bonus = 0;
  // Thunderblade shocks metal-armed foes
  if (attacker.weaponId === 'zelda_thunderblade' && METAL_WEAPON_IDS.has(defender.weaponId)) {
    bonus += 1.2;
  }
  // Master Sword overwhelms Gloom-afflicted or Lynel/Yiga-armed foes
  if (attacker.weaponId === 'zelda_master_sword' && defender.biomeState?.hyruleGloom) {
    bonus += 1.5;
  }
  // Revali's Gale synergizes strongly with bows
  if (
    attacker.biomeState?.championBlessing === 'Revali’s Gale' &&
    (attacker.weaponId === 'zelda_ancient_bow' || attacker.weaponId === 'zelda_korok_bow')
  ) {
    bonus += 1.1;
  }
  return bonus;
}

export type HyrulePreCombatOutcome = 'continue' | 'vaporized' | 'fled';

/**
 * Iconic Hyrule pre-combat hooks:
 * 1. Ancient Arrow vaporizer shot
 * 2. Revali's Gale aerial disengage or plunging bow crit
 * 3. Master Sword full-vitality Sacred Sword Beam
 * 4. Urbosa's Fury lightning dome (bonus lethality vs metal weapons)
 * 5. Sheikah Slate Runes (Stasis+, Remote Bombs, Magnesis disarm)
 */
export function runHyrulePreCombatCheck(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void
): HyrulePreCombatOutcome {
  if (state.config.arenaThemeId !== 'zelda_hyrule' || !tA.alive || !tB.alive) {
    return 'continue';
  }

  const order: [TributeState, TributeState][] =
    rng() < 0.5 ? [[tA, tB], [tB, tA]] : [[tB, tA], [tA, tB]];

  // 1. Ancient Arrow rare 1-shot vaporizer
  for (const [archer, target] of order) {
    const abs = ensureBiome(archer);
    if (archer.alive && target.alive && (abs.hyruleAncientArrows ?? 0) >= 1 && rng() < 0.58) {
      abs.hyruleAncientArrows = (abs.hyruleAncientArrows ?? 1) - 1;
      const tbs = ensureBiome(target);
      const blockedByDaruk =
        tbs.championBlessing === 'Daruk’s Protection' && (tbs.hyruleDarukCharges ?? 0) > 0;
      if (blockedByDaruk) {
        tbs.hyruleDarukCharges = Math.max(0, (tbs.hyruleDarukCharges ?? 1) - 1);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `ANCIENT ARROW PARRIED! ${archer.name} looses a blazing blue Sheikah Ancient Arrow at ${target.name} in ${locLabel(state, archer.location)}, but Daruk’s Protection flares crimson and shatters the arrow in midair!`,
          involvedIds: [archer.id, target.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `ANCIENT ARROW VAPORIZATION! ${archer.name} draws a glowing Sheikah Ancient Arrow and strikes ${target.name} dead-center in ${locLabel(state, archer.location)} — ${target.name} vanishes in an imploding swirl of cerulean light!`,
          involvedIds: [archer.id, target.id],
        });
        killTributeCb(target, `a Sheikah Ancient Arrow fired by ${archer.name}`, archer.id, logs);
        if (!target.alive) return 'vaporized';
      }
      break;
    }
  }

  // 2. Revali's Gale: aerial escape when outmatched/injured, or plunging bow ambush
  for (const [galeUser, foe] of order) {
    const gbs = ensureBiome(galeUser);
    if (galeUser.alive && foe.alive && gbs.championBlessing === 'Revali’s Gale') {
      const outmatched =
        galeUser.criticalInjuries.length > 0 ||
        getHyruleCombatBonus(foe) - getHyruleCombatBonus(galeUser) >= 1.3;
      if (outmatched && rng() < 0.44) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `REVALI’S GALE IS NOW READY! Emerald wind coils beneath ${galeUser.name}, rocketing them skyward on an updraft and gliding cleanly out of ${foe.name}’s reach in ${locLabel(state, galeUser.location)}!`,
          involvedIds: [galeUser.id, foe.id],
        });
        return 'fled';
      }
      if (rng() < 0.28) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `REVALI’S GALE DIVE! ${galeUser.name} vaults into the sky on a Rito updraft and rains slow-motion bullet-time arrows down onto ${foe.name} in ${locLabel(state, galeUser.location)}!`,
          involvedIds: [galeUser.id, foe.id],
        });
        injureCb(foe, 'Revali’s Gale aerial arrow volley');
        break;
      }
    }
  }

  // 3. Master Sword full-vitality Sacred Sword Beam
  for (const [hero, foe] of order) {
    if (
      hero.alive &&
      foe.alive &&
      hero.weaponId === 'zelda_master_sword' &&
      hero.criticalInjuries.length === 0 &&
      rng() < 0.42
    ) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `SACRED SWORD BEAM! At full vitality, ${hero.name} swings the gleaming Master Sword and launches a crescent beam of pure sky-blue light across ${locLabel(state, hero.location)}, slicing straight into ${foe.name}!`,
        involvedIds: [hero.id, foe.id],
      });
      injureCb(foe, 'Master Sword Sacred Beam');
      break;
    }
  }

  // 4. Urbosa's Fury lightning dome
  for (const [caller, foe] of order) {
    const cbs = ensureBiome(caller);
    if (caller.alive && foe.alive && cbs.championBlessing === 'Urbosa’s Fury' && rng() < 0.50) {
      const metalConduct = METAL_WEAPON_IDS.has(foe.weaponId);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `URBOSA’S FURY! ${caller.name} snaps their fingers and unleashes an emerald-gold dome of Gerudo lightning across ${locLabel(state, caller.location)}, blasting ${foe.name}${metalConduct ? ' as their metal weapon conducts the full voltage' : ''}!`,
        involvedIds: [caller.id, foe.id],
      });
      injureCb(foe, 'Urbosa’s Fury lightning strike');
      break;
    }
  }

  // 5. Elemental Blade Signatures (Thunderblade, Frostblade, Flameblade + Weather Synergy)
  for (const [wielder, foe] of order) {
    if (!wielder.alive || !foe.alive) continue;
    if (wielder.weaponId === 'zelda_thunderblade') {
      const wetOrStorm = Boolean(state.isThunderstormPhase) || wielder.location === 'lake';
      const metalTarget = METAL_WEAPON_IDS.has(foe.weaponId);
      const shockOdds = wetOrStorm || metalTarget ? 0.52 : 0.28;
      if (rng() < shockOdds) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `THUNDERBLADE SURGE! ${wielder.name}’s golden Thunderblade arcs blinding lightning through ${foe.name} in ${locLabel(state, wielder.location)}${wetOrStorm ? ', amplified violently by the storm-slick water' : metalTarget ? ', surging straight into their metal weapon' : ''}!`,
          involvedIds: [wielder.id, foe.id],
        });
        injureCb(foe, 'Thunderblade lightning shock');
        break;
      }
    } else if (wielder.weaponId === 'zelda_frostblade' && rng() < 0.34) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `FROSTBLADE SHATTER! ${wielder.name} slashes with a sapphire Frostblade in ${locLabel(state, wielder.location)}, encasing ${foe.name}’s guard in jagged ice before shattering it cleanly!`,
        involvedIds: [wielder.id, foe.id],
      });
      injureCb(foe, 'Frostblade flash-freeze shatter');
      break;
    } else if (wielder.weaponId === 'zelda_flameblade' && rng() < 0.34) {
      const wbs = ensureBiome(wielder);
      const burnedGloom = Boolean(wbs.hyruleGloom);
      wbs.hyruleGloom = false;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `FLAMEBLADE INFERNO! ${wielder.name} sweeps a blazing Flameblade through ${locLabel(state, wielder.location)}, scorching ${foe.name} with Din’s fire${burnedGloom ? ' and burning away their Calamity Gloom' : ''}!`,
        involvedIds: [wielder.id, foe.id],
      });
      injureCb(foe, 'Flameblade fire arc');
      break;
    }
  }

  // 6. Sheikah Slate Runes (Stasis+, Remote Bombs, Upgraded Magnesis)
  for (const [user, foe] of order) {
    const ubs = ensureBiome(user);
    if (user.alive && foe.alive && ubs.hyruleRune && rng() < 0.32) {
      if (ubs.hyruleRune === 'Stasis+') {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `SHEIKAH SLATE [STASIS+]: ${user.name} locks ${foe.name} in shimmering golden time-chains, hammering kinetic momentum into them before the freeze shatters!`,
          involvedIds: [user.id, foe.id],
        });
        injureCb(foe, 'Stasis+ kinetic impact');
      } else if (ubs.hyruleRune === 'Remote Bombs') {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `SHEIKAH SLATE [REMOTE BOMB]: ${user.name} rolls a glowing cyan square bomb beneath ${foe.name}’s boots and detonates it in a thunderous blast!`,
          involvedIds: [user.id, foe.id],
        });
        injureCb(foe, 'Sheikah Remote Bomb blast');
      } else if (ubs.hyruleRune === 'Magnesis') {
        if (METAL_WEAPON_IDS.has(foe.weaponId)) {
          const droppedId = foe.weaponId;
          const droppedDef = WEAPONS[droppedId];
          const userDef = WEAPONS[user.weaponId];
          foe.weaponId = 'zelda_boko_club';
          const canUpgrade =
            user.weaponId !== 'zelda_master_sword' &&
            droppedDef &&
            (!userDef || droppedDef.tier > userDef.tier);
          if (canUpgrade) {
            user.weaponId = droppedId;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `SHEIKAH SLATE [MAGNESIS]: ${user.name} locks onto ${foe.name}’s ${droppedDef.name} with crackling crimson magnetism, yanking it straight into their own hands!`,
              involvedIds: [user.id, foe.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `SHEIKAH SLATE [MAGNESIS]: ${user.name} wrenches ${foe.name}’s ${droppedDef?.name ?? 'metal weapon'} free with magnetic beams and whips it straight back into ${foe.name}!`,
              involvedIds: [user.id, foe.id],
            });
            injureCb(foe, 'Magnesis weapon rebound');
          }
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `SHEIKAH SLATE [MAGNESIS]: Spotting a half-buried iron Sheikah chest in ${locLabel(state, user.location)}, ${user.name} hoists it magnetically and slams it straight into ${foe.name}!`,
            involvedIds: [user.id, foe.id],
          });
          injureCb(foe, 'Magnesis iron chest slam');
        }
      }
      break;
    }
  }

  return 'continue';
}

/**
 * Hyrule lethal-save hierarchy (combat & non-combat):
 * 1. Daruk's Protection (consumes 1 of 3 charges, reflects shockwave back at attacker!)
 * 2. Mipha's Grace (full revival, clears all wounds + Gloom, starts 6-phase cooldown)
 * 3. Fairy-in-a-Bottle (golden flutter revival)
 * 4. Heart Container shatter (55% save, unless all hearts are locked by Calamity Gloom)
 */
export function tryHyruleDeathSave(
  state: EngineState,
  defender: TributeState,
  cause: string,
  attacker: TributeState | null,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  refreshTagsCb: (t: TributeState) => void,
  injureCb?: (victim: TributeState, causeDesc: string) => void
): boolean {
  if (state.config.arenaThemeId !== 'zelda_hyrule' || !defender.alive) return false;
  const dbs = ensureBiome(defender);

  // 1. Daruk's Protection (active ruby barrier parry)
  if (dbs.championBlessing === 'Daruk’s Protection' && (dbs.hyruleDarukCharges ?? 0) > 0) {
    dbs.hyruleDarukCharges = Math.max(0, (dbs.hyruleDarukCharges ?? 1) - 1);
    refreshTagsCb(defender);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `DARUK’S PROTECTION! A crimson Goron shield-dome flashes around ${defender.name}, deflecting the fatal blow (${cause})${attacker ? ` and jolting ${attacker.name} backward` : ''}! (${dbs.hyruleDarukCharges} charge${dbs.hyruleDarukCharges === 1 ? '' : 's'} left)`,
      involvedIds: attacker ? [defender.id, attacker.id] : [defender.id],
    });
    if (attacker && attacker.alive && injureCb && rng() < 0.45) {
      injureCb(attacker, 'Daruk’s Protection rebound');
    }
    return true;
  }

  // 2. Mipha's Grace (full revival + clears wounds + clears Gloom, enters 6-phase recharge)
  if (dbs.championBlessing === 'Mipha’s Grace' && (dbs.hyruleMiphaCooldown ?? 0) <= 0) {
    dbs.hyruleMiphaCooldown = 6;
    dbs.hyruleGloom = false;
    defender.criticalInjuries = [];
    refreshTagsCb(defender);
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      text: `MIPHA’S GRACE IS READY! Radiant cerulean Zora light envelops ${defender.name}, reviving them from a fatal blow (${cause}), purging any Gloom, and sealing every critical wound!`,
      involvedIds: [defender.id],
    });
    return true;
  }

  // 3. Fairy-in-a-Bottle golden revival
  if ((dbs.hyruleFairies ?? 0) >= 1) {
    dbs.hyruleFairies = (dbs.hyruleFairies ?? 1) - 1;
    if (defender.criticalInjuries.length > 0) {
      defender.criticalInjuries.pop();
    }
    refreshTagsCb(defender);
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      text: `FAIRY-IN-A-BOTTLE! A cork pops from ${defender.name}’s satchel — a glowing pink fountain fairy flutters around them in golden sparkles, reviving them from (${cause})!`,
      involvedIds: [defender.id],
    });
    return true;
  }

  // 4. Extra Heart Container shatter (Gloom locks 1 effective Heart Container; tuned to 38% to prevent 20-day stalls)
  const effectiveHearts = Math.max(0, (dbs.heartContainers ?? 0) - (dbs.hyruleGloom ? 1 : 0));
  if (effectiveHearts > 0 && rng() < 0.38) {
    dbs.heartContainers = Math.max(0, (dbs.heartContainers ?? 1) - 1);
    refreshTagsCb(defender);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `A glowing Heart Container shatters in ruby sparks, letting ${defender.name} narrowly survive (${cause})!`,
      involvedIds: [defender.id],
    });
    return true;
  }

  return false;
}

/** Post-kill Hyrule loot: Rupees, Fairies, Ancient Arrows, and Master Sword handoff. */
export function onHyruleCombatKill(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): void {
  if (state.config.arenaThemeId !== 'zelda_hyrule' || !winner.alive) return;
  const wbs = ensureBiome(winner);
  const lbs = loser.biomeState;
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  const gainedRupees = 15 + Math.floor(rng() * 25) + Math.floor((lbs?.hyruleRupees ?? 0) * 0.6);
  wbs.hyruleRupees = (wbs.hyruleRupees ?? 0) + gainedRupees;
  const salvaged: string[] = [`${gainedRupees} Rupees`];

  if ((lbs?.hyruleAncientArrows ?? 0) > 0 && (wbs.hyruleAncientArrows ?? 0) < 2) {
    wbs.hyruleAncientArrows = (wbs.hyruleAncientArrows ?? 0) + 1;
    salvaged.push('an Ancient Arrow');
  }
  if ((lbs?.hyruleFairies ?? 0) > 0 && (wbs.hyruleFairies ?? 0) < 1) {
    wbs.hyruleFairies = 1;
    salvaged.push('a Fairy-in-a-Bottle');
  }

  // If loser held the Master Sword, winner can claim it ONLY if worthy; otherwise it returns to Lost Woods!
  if (loser.weaponId === 'zelda_master_sword') {
    const worthy = (wbs.heartContainers ?? 0) >= 1 || winner.courage === 'brave' || winner.str >= 3;
    if (worthy) {
      winner.weaponId = 'zelda_master_sword';
      wbs.hyruleMasterSwordAwakened = true;
      wbs.hyruleGloom = false;
      sys.hyruleMasterSwordClaimedBy = winner.id;
      salvaged.push('the Master Sword');
    } else {
      sys.hyruleMasterSwordClaimedBy = null;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `THE BLADE RETURNS: As ${loser.name} falls, the Master Sword dissolves in golden light and teleports back to its sacred stone pedestal in the Korok Lost Woods!`,
        involvedIds: [loser.id],
      });
    }
  }

  logs.push({
    id: makeEntryId(),
    category: 'supply',
    text: `HYRULE SPOILS: ${winner.name} collects ${salvaged.join(', ')} from ${loser.name} in ${locLabel(state, winner.location)}.`,
    involvedIds: [winner.id, loser.id],
  });
}

/** Main per-phase Hyrule: Shattered Kingdom engine loop. */
export function runHyrulePhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  isBloodMoon: boolean,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void,
  refreshTagsCb: (t: TributeState) => void
): void {
  if (state.config.arenaThemeId !== 'zelda_hyrule' || living.length === 0) return;
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  // Initialize roaming threats & Beedle on first phase
  if (sys.hyruleGuardianAlive === undefined) sys.hyruleGuardianAlive = true;
  if (sys.hyruleLynelAlive === undefined) sys.hyruleLynelAlive = true;
  if (sys.hyruleGuardianAlive) {
    sys.hyruleGuardianLocation = rng() < 0.65 ? 'field' : 'cornucopia';
  } else {
    sys.hyruleGuardianLocation = null;
  }
  if (sys.hyruleLynelAlive) {
    sys.hyruleLynelLocation = pick(OUTER_LOCATIONS, rng);
  } else {
    sys.hyruleLynelLocation = null;
  }
  sys.hyruleBeedleLocation = pick(ALL_LOCATIONS, rng);

  // Check if Master Sword holder died to non-combat hazard so blade can return to pedestal
  if (sys.hyruleMasterSwordClaimedBy) {
    const holder = state.tributes[sys.hyruleMasterSwordClaimedBy];
    if (!holder || !holder.alive || holder.weaponId !== 'zelda_master_sword') {
      const aliveHolder = living.find((t) => t.weaponId === 'zelda_master_sword');
      sys.hyruleMasterSwordClaimedBy = aliveHolder ? aliveHolder.id : null;
    }
  }

  // 1. REAL BLOOD MOON MECHANICS (Synced directly to core state.isBloodMoon weather!)
  const allowBloodMoonRespawn = state.config.hyruleBloodMoonRespawnEnabled !== false;
  if (isNight && isBloodMoon) {
    sys.hyruleBloodMoonCount = (sys.hyruleBloodMoonCount ?? 0) + 1;
    sys.hyruleBloodMoonActive = true;
    const respawned: string[] = [];
    if (allowBloodMoonRespawn && !sys.hyruleGuardianAlive) {
      sys.hyruleGuardianAlive = true;
      sys.hyruleGuardianLocation = 'field';
      respawned.push('Guardian Stalker');
    }
    if (allowBloodMoonRespawn && !sys.hyruleLynelAlive) {
      sys.hyruleLynelAlive = true;
      sys.hyruleLynelLocation = pick(OUTER_LOCATIONS, rng);
      respawned.push('White-Maned Lynel');
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `THE BLOOD MOON RISES ONCE AGAIN (#${sys.hyruleBloodMoonCount}): Crimson ash swirls across Hyrule! ${respawned.length > 0 ? `Slain ${respawned.join(' and ')} materialize anew with glowing red eyes, ` : allowBloodMoonRespawn ? 'Guardians, Lynels, and Yiga assassins surge with malice, ' : 'Crimson malice washes across Hyrule (boss respawns disabled), '}while simmering campfires hum with critical Blood Moon cooking magic!`,
      involvedIds: [],
    });
  } else {
    sys.hyruleBloodMoonActive = false;
  }

  // 2. Per-tribute cooldowns, buff ticks & Calamity Gloom exposure
  for (const t of living) {
    if (!t.alive) continue;
    const bs = ensureBiome(t);
    if ((bs.hyruleMiphaCooldown ?? 0) > 0) {
      bs.hyruleMiphaCooldown = Math.max(0, (bs.hyruleMiphaCooldown ?? 1) - 1);
      if (bs.hyruleMiphaCooldown === 0 && bs.championBlessing === 'Mipha’s Grace') {
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `MIPHA’S GRACE RECHARGED: Gentle cerulean light pulses around ${t.name} — Mipha’s Grace is ready once again!`,
          involvedIds: [t.id],
        });
      }
    }
    if ((bs.hyruleDragonScaleBuff ?? 0) > 0) {
      bs.hyruleDragonScaleBuff = Math.max(0, (bs.hyruleDragonScaleBuff ?? 1) - 1);
    }
    if ((bs.hyruleMightyBananas ?? 0) > 0) {
      bs.hyruleMightyBananas = Math.max(0, (bs.hyruleMightyBananas ?? 1) - 1);
    }
    // Calamity Gloom hazard seep (higher during Blood Moon; Master Sword & Ancient Armor resist!)
    const gloomOdds = sys.hyruleBloodMoonActive ? 0.08 : 0.03;
    if (
      !bs.hyruleGloom &&
      t.weaponId !== 'zelda_master_sword' &&
      t.armorId !== 'zelda_ancient_armor' &&
      rng() < gloomOdds
    ) {
      bs.hyruleGloom = true;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `CALAMITY GLOOM EXPOSURE: Tendrils of black-red Gloom latch onto ${t.name} in ${locLabel(state, t.location)}, locking away a Heart Container and draining their combat strength until purged!`,
        involvedIds: [t.id],
      });
    }
    refreshTagsCb(t);
  }

  // 3. MASTER SWORD PEDESTAL TRIAL (Korok Lost Woods — unique 1-of-1 relic!)
  const relicRate = state.config.hyruleTriforceSpawnRate ?? 'standard';
  const masterSwordOdds = relicRate === 'rare' ? 0.22 : relicRate === 'abundant' ? 0.72 : 0.42;
  const shrineOdds = relicRate === 'rare' ? 0.26 : relicRate === 'abundant' ? 0.74 : 0.46;
  const dragonOdds = relicRate === 'rare' ? 0.08 : relicRate === 'abundant' ? 0.34 : 0.16;

  if (!sys.hyruleMasterSwordClaimedBy) {
    const forestSeekers = living.filter((t) => t.alive && t.location === 'forest');
    if (forestSeekers.length > 0 && rng() < masterSwordOdds) {
      const challenger = pick(forestSeekers, rng);
      const bs = ensureBiome(challenger);
      const passesTrial =
        (bs.heartContainers ?? 0) >= 2 ||
        ((bs.heartContainers ?? 0) >= 1 && (challenger.str >= 3 || challenger.courage === 'brave')) ||
        (relicRate === 'abundant' && challenger.str >= 4);
      if (passesTrial) {
        challenger.weaponId = 'zelda_master_sword';
        bs.hyruleMasterSwordAwakened = true;
        bs.hyruleGloom = false;
        sys.hyruleMasterSwordClaimedBy = challenger.id;
        refreshTagsCb(challenger);
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `THE MASTER SWORD AWAKENS! Pushing through the sunlit Korok Lost Woods clearing, ${challenger.name} grips the sacred pedestal hilt and pulls the gleaming Master Sword (Blade of Evil’s Bane) free in a pillar of azure light!`,
          involvedIds: [challenger.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `MASTER SWORD TRIAL FAILED! ${challenger.name} discovers the sacred sword in the Korok Lost Woods and tries to wrench it free, but the blade violently drains their life force — forcing them back gasping (needs more Heart Containers)!`,
          involvedIds: [challenger.id],
        });
        injureCb(challenger, 'Master Sword vitality drain');
      }
    }
  }

  // 4. SHEIKAH SHRINES, UNIQUE 4 CHAMPION BLESSINGS, SLATE RUNES & GODDESS STATUES
  if (rng() < shrineOdds) {
    const seeker = pick(living, rng);
    const bs = ensureBiome(seeker);
    const activeBlessings = new Set(
      living.map((t) => t.biomeState?.championBlessing).filter(Boolean)
    );
    const availableBlessings = BLESSINGS.filter((b) => !activeBlessings.has(b));
    const roll = rng();
    if (!bs.championBlessing && availableBlessings.length > 0 && roll < 0.38) {
      const blessing = pick(availableBlessings, rng);
      bs.championBlessing = blessing;
      if (blessing === 'Daruk’s Protection') bs.hyruleDarukCharges = 3;
      if (blessing === 'Mipha’s Grace') bs.hyruleMiphaCooldown = 0;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `SHEIKAH SHRINE CLEARED! ${seeker.name} conquers an ancient trial in ${locLabel(state, seeker.location)} and claims the unique Champion Blessing: ${blessing}!`,
        involvedIds: [seeker.id],
      });
    } else if (!bs.hyruleRune && roll < 0.68) {
      bs.hyruleRune = pick(RUNES, rng);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `SHEIKAH SLATE UPGRADE: Distilling glowing blue rune-light at a Sheikah pedestal in ${locLabel(state, seeker.location)}, ${seeker.name} unlocks the [${bs.hyruleRune}] Rune!`,
        involvedIds: [seeker.id],
      });
    } else {
      bs.heartContainers = Math.min(3, (bs.heartContainers ?? 0) + 1);
      const purged = bs.hyruleGloom;
      bs.hyruleGloom = false;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `GODDESS STATUE BLESSING: ${seeker.name} trades Spirit Orbs in ${locLabel(state, seeker.location)} for an extra Heart Container (+${bs.heartContainers})${purged ? ' and purges all Calamity Gloom' : ''}!`,
        involvedIds: [seeker.id],
      });
    }
    refreshTagsCb(seeker);
  }

  // 5. GREAT FAIRY FOUNTAINS (cap 1 Fairy), HEARTY COOKING & SUNDELION ELIXIRS
  if (rng() < 0.38) {
    const camper = pick(living, rng);
    const bs = ensureBiome(camper);
    if (camper.location === 'lake' && (bs.hyruleFairies ?? 0) < 1 && rng() < 0.45) {
      bs.hyruleFairies = 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `GREAT FAIRY FOUNTAIN: Near the luminous pools of Zora’s Domain, ${camper.name} gently catches a shimmering Fairy-in-a-Bottle!`,
        involvedIds: [camper.id],
      });
    } else {
      const bloodMoonCrit = Boolean(sys.hyruleBloodMoonActive);
      const curedGloom = Boolean(bs.hyruleGloom);
      bs.hyruleGloom = false;
      if (camper.criticalInjuries.length > 0) {
        camper.criticalInjuries.shift();
      }
      if (bloodMoonCrit) {
        bs.heartContainers = Math.min(3, (bs.heartContainers ?? 0) + 1);
      } else {
        camper.treatedFood += 1;
      }
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: bloodMoonCrit
          ? `BLOOD MOON CRITICAL COOKING! Simmering Hearty Truffles and Sundelions under the crimson sky, ${camper.name} brews a golden elixir that mends wounds${curedGloom ? ', purges Gloom,' : ''} and grants +1 Heart Container!`
          : `HEARTY CAMP COOKING: ${camper.name} simmers a warm Hearty Sundelion Elixir over a cooking pot in ${locLabel(state, camper.location)}, restoring stamina${curedGloom ? ' and cleansing Calamity Gloom' : ''}!`,
        involvedIds: [camper.id],
      });
    }
    refreshTagsCb(camper);
  }

  // 6. KOROK SEEDS & HESTU'S MARACA DANCE
  if (rng() < 0.34) {
    const finder = pick(living, rng);
    const bs = ensureBiome(finder);
    bs.hyruleKorokSeeds = (bs.hyruleKorokSeeds ?? 0) + 1;
    bs.hyruleRupees = (bs.hyruleRupees ?? 0) + 12;
    if (bs.hyruleKorokSeeds >= 3) {
      bs.hyruleKorokSeeds = 0;
      bs.hyruleHestuUpgrades = (bs.hyruleHestuUpgrades ?? 0) + 1;
      finder.treatedFood += 1;
      finder.treatedWater += 1;
      finder.bandages += 1;
      bs.heartContainers = Math.min(3, (bs.heartContainers ?? 0) + 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `YAHAHA! HESTU’S MARACA DANCE: Turning in 3 golden Korok Seeds in ${locLabel(state, finder.location)}, ${finder.name} watches giant Korok Hestu shake his maracas — expanding their stash (+food, water, bandage) and granting +1 Heart Container!`,
        involvedIds: [finder.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `YAHAHA! Lifting an odd stone ring in ${locLabel(state, finder.location)}, ${finder.name} uncovers a giggling forest Korok and earns a Korok Seed (${bs.hyruleKorokSeeds}/3) plus 12 Rupees!`,
        involvedIds: [finder.id],
      });
    }
    refreshTagsCb(finder);
  }

  // 7. BEEDLE'S WANDERING PACK & EXPANDED RUPEE ECONOMY
  const beedleBuyers = living.filter((t) => t.alive && t.location === sys.hyruleBeedleLocation);
  if (beedleBuyers.length > 0 && rng() < 0.45) {
    const buyer = pick(beedleBuyers, rng);
    const bs = ensureBiome(buyer);
    if ((bs.hyruleRupees ?? 0) < 20) {
      const foundRupees = 15 + Math.floor(rng() * 20);
      bs.hyruleRupees = (bs.hyruleRupees ?? 0) + foundRupees;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `BLUPEE SPIRIT-RABBIT! Spotting a glowing blue spirit-rabbit near ${locLabel(state, buyer.location)}, ${buyer.name} startles it into dropping ${foundRupees} shimmering Rupees!`,
        involvedIds: [buyer.id],
      });
    } else if (
      (bs.hyruleRupees ?? 0) >= 45 &&
      buyer.armorId !== 'zelda_ancient_armor' &&
      buyer.armorId !== 'zelda_champion_tunic' &&
      ARMORS['zelda_ancient_armor'] &&
      rng() < 0.42
    ) {
      bs.hyruleRupees = (bs.hyruleRupees ?? 45) - 45;
      buyer.armorId = 'zelda_ancient_armor';
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `BEEDLE’S WANDERING PACK: ${buyer.name} counts out 45 Rupees in ${locLabel(state, buyer.location)} and buys a prized Sheikah Ancient Cuirass straight from Beedle’s giant beetle backpack!`,
        involvedIds: [buyer.id],
      });
    } else if ((bs.hyruleRupees ?? 0) >= 35 && (bs.hyruleAncientArrows ?? 0) < 2 && rng() < 0.48) {
      bs.hyruleRupees = (bs.hyruleRupees ?? 35) - 35;
      bs.hyruleAncientArrows = (bs.hyruleAncientArrows ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `BEEDLE’S WANDERING PACK: Spotting Beedle’s giant beetle backpack in ${locLabel(state, buyer.location)}, ${buyer.name} trades 35 Rupees for a rare Sheikah Ancient Arrow!`,
        involvedIds: [buyer.id],
      });
    } else if ((bs.hyruleRupees ?? 0) >= 25 && (bs.hyruleFairies ?? 0) < 1) {
      bs.hyruleRupees = (bs.hyruleRupees ?? 25) - 25;
      bs.hyruleFairies = 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `BEEDLE’S WANDERING PACK: ${buyer.name} cheerfully haggles with Beedle in ${locLabel(state, buyer.location)}, trading 25 Rupees for a bottled Fountain Fairy!`,
        involvedIds: [buyer.id],
      });
    } else if ((bs.hyruleRupees ?? 0) >= 20) {
      bs.hyruleRupees = (bs.hyruleRupees ?? 20) - 20;
      bs.hyruleMightyBananas = 3;
      if (buyer.criticalInjuries.length > 0) buyer.criticalInjuries.shift();
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `BEEDLE’S WANDERING PACK: ${buyer.name} swaps 20 Rupees in ${locLabel(state, buyer.location)} for Beedle’s bubbling Mighty Banana Elixir, surging with attack power!`,
        involvedIds: [buyer.id],
      });
    }
    refreshTagsCb(buyer);
  }

  // 8. DIFFERENTIATED SKY DRAGON SIGHTINGS (Dinraal / Naydra / Farosh!)
  if (rng() < dragonOdds) {
    const dragon = pick(SKY_DRAGONS, rng);
    const dLoc = pick(OUTER_LOCATIONS, rng);
    sys.hyruleDragonName = dragon;
    sys.hyruleDragonLocation = dLoc;
    const witnesses = living.filter((t) => t.alive && t.location === dLoc);
    if (witnesses.length > 0) {
      const shooter = pick(witnesses, rng);
      const bs = ensureBiome(shooter);
      if (dragon === 'Dinraal') {
        bs.hyruleDragonScaleBuff = 3;
        bs.hyruleMightyBananas = Math.max(bs.hyruleMightyBananas ?? 0, 2);
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `SKY DRAGON DINRAAL! Coiling in ribbons of ruby flame over ${locLabel(state, dLoc)}, Dinraal sheds a blazing Fire Scale to ${shooter.name}’s arrow — igniting an overwhelming attack surge!`,
          involvedIds: [shooter.id],
        });
      } else if (dragon === 'Naydra') {
        bs.hyruleDragonScaleBuff = 2;
        if (shooter.criticalInjuries.length > 0) shooter.criticalInjuries.shift();
        bs.heartContainers = Math.min(3, (bs.heartContainers ?? 0) + 1);
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `SKY DRAGON NAYDRA! Gliding in crystalline frost mist over ${locLabel(state, dLoc)}, Naydra drops a luminous Ice Scale to ${shooter.name} — sealing wounds and blessing them with +1 Heart Container!`,
          involvedIds: [shooter.id],
        });
      } else {
        bs.hyruleDragonScaleBuff = 3;
        bs.hyruleGloom = false;
        bs.hyruleRupees = (bs.hyruleRupees ?? 0) + 20;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `SKY DRAGON FAROSH! Crackling with emerald lightning above ${locLabel(state, dLoc)}, Farosh sheds a radiant Volt Scale to ${shooter.name} — purging all Calamity Gloom and charging them with storm energy (+20 Rupees)!`,
          involvedIds: [shooter.id],
        });
      }
      refreshTagsCb(shooter);
    }
  } else {
    sys.hyruleDragonName = null;
    sys.hyruleDragonLocation = null;
  }

  // 9. YIGA CLAN DISGUISED TRAVELER AMBUSH (Sheikah Stealth Suit evasion!)
  const yigaOdds = sys.hyruleBloodMoonActive ? 0.38 : 0.24;
  if (rng() < yigaOdds) {
    const target = pick(living, rng);
    if (target.alive) {
      const tbs = ensureBiome(target);
      const combatPower = target.str + target.dex + getHyruleCombatBonus(target);
      if (target.armorId === 'zelda_sheikah_stealth' && rng() < 0.50) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `SHEIKAH STEALTH EVASION! Spotting the telltale banana-scented disguise of a Yiga Clan scout in ${locLabel(state, target.location)}, ${target.name} melts silently into the shadows in their Sheikah Stealth Suit!`,
          involvedIds: [target.id],
        });
      } else if (combatPower >= 5.5 && rng() < 0.58) {
        tbs.hyruleRupees = (tbs.hyruleRupees ?? 0) + 25;
        tbs.hyruleMightyBananas = 2;
        const upgradedWep = target.weaponId !== 'zelda_master_sword' && target.weaponId !== 'zelda_lynel_crusher' && target.weaponId !== 'zelda_ancient_bow' && target.weaponId !== 'zelda_goron_claymore';
        if (upgradedWep) target.weaponId = 'zelda_yiga_windcleaver';
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `YIGA AMBUSH FOILED! A grinning "traveler" in ${locLabel(state, target.location)} poofs into crimson smoke shouting "For Master Kohga!", but ${target.name} cuts the Yiga assassin down — looting 25 Rupees, Mighty Bananas${upgradedWep ? ', and a Yiga Windcleaver' : ''}!`,
          involvedIds: [target.id],
        });
      } else if (rng() < 0.26) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `YIGA CLAN ASSASSINATION! A disguised traveler in ${locLabel(state, target.location)} vanishes in crimson smoke and reappears behind ${target.name}, cutting them down with a crescent Windcleaver slash!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'a disguised Yiga Clan Blademaster ambush', null, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `YIGA CLAN AMBUSH! A laughing Yiga Footsoldier springs from disguise in ${locLabel(state, target.location)}, slashing ${target.name} before backflipping into a puff of red smoke!`,
          involvedIds: [target.id],
        });
        injureCb(target, 'Yiga Clan Windcleaver slash');
      }
      refreshTagsCb(target);
    }
  }

  // 10. ROAMING GUARDIAN STALKER (Sheikah Stealth evasion, crimson laser & Perfect Parry!)
  if (sys.hyruleGuardianAlive && sys.hyruleGuardianLocation && rng() < (sys.hyruleBloodMoonActive ? 0.52 : 0.34)) {
    const inSector = living.filter((t) => t.alive && t.location === sys.hyruleGuardianLocation);
    if (inSector.length > 0) {
      const target = pick(inSector, rng);
      const tbs = ensureBiome(target);
      const canParry =
        target.armorId === 'zelda_champion_tunic' ||
        target.armorId === 'zelda_ancient_armor' ||
        target.weaponId === 'zelda_master_sword' ||
        (tbs.championBlessing === 'Daruk’s Protection' && (tbs.hyruleDarukCharges ?? 0) > 0) ||
        target.dex >= 4;
      if (target.armorId === 'zelda_sheikah_stealth' && rng() < 0.45) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `SHEIKAH STEALTH EVASION! As a six-legged Guardian Stalker sweeps its crimson spotlight across ${locLabel(state, target.location)}, ${target.name} slips noiselessly behind ruined stonework in their Sheikah Stealth Suit!`,
          involvedIds: [target.id],
        });
      } else if (canParry && rng() < 0.56) {
        sys.hyruleGuardianAlive = false;
        sys.hyruleGuardianLocation = null;
        tbs.hyruleAncientArrows = Math.min(2, (tbs.hyruleAncientArrows ?? 0) + 1);
        tbs.hyruleRupees = (tbs.hyruleRupees ?? 0) + 30;
        if (target.armorId !== 'zelda_champion_tunic' && target.armorId !== 'zelda_ancient_armor' && ARMORS['zelda_ancient_armor']) {
          target.armorId = 'zelda_ancient_armor';
        }
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `PERFECT PARRY! Frantic piano notes crescendo as a six-legged Guardian Stalker locks onto ${target.name} in ${locLabel(state, target.location)} — at the exact microsecond, ${target.name} parries the crimson laser straight back into its glowing blue eye, shattering the Guardian for an Ancient Arrow and 30 Rupees!`,
          involvedIds: [target.id],
        });
      } else if (rng() < 0.36) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `GUARDIAN STALKER BEAM! Frantic piano music fills ${locLabel(state, target.location)} as a six-legged Sheikah Guardian locks its crimson laser onto ${target.name} and blasts them in an explosive plasma crater!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'a Sheikah Guardian Stalker laser blast', null, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `GUARDIAN LASER GRAZE! ${target.name} dives behind shattered marble masonry in ${locLabel(state, target.location)} as a Guardian Stalker’s targeting beam scorches their flank!`,
          involvedIds: [target.id],
        });
        injureCb(target, 'Guardian Stalker plasma scorch');
      }
      refreshTagsCb(target);
    }
  }

  // 11. ROAMING WHITE-MANED LYNEL APEX BOSS (Drops Savage Lynel Crusher!)
  if (sys.hyruleLynelAlive && sys.hyruleLynelLocation && rng() < (sys.hyruleBloodMoonActive ? 0.44 : 0.28)) {
    const inSector = living.filter((t) => t.alive && t.location === sys.hyruleLynelLocation);
    if (inSector.length > 0) {
      const target = pick(inSector, rng);
      const tbs = ensureBiome(target);
      const heroPower =
        target.str +
        target.dex +
        getHyruleCombatBonus(target) +
        (target.weaponId === 'zelda_master_sword' ? 2.5 : 0);
      if (heroPower >= 7.0 && rng() < 0.52) {
        sys.hyruleLynelAlive = false;
        sys.hyruleLynelLocation = null;
        tbs.hyruleRupees = (tbs.hyruleRupees ?? 0) + 40;
        const claimsCrusher = target.weaponId !== 'zelda_master_sword';
        if (claimsCrusher) target.weaponId = 'zelda_lynel_crusher';
        if (target.armorId !== 'zelda_champion_tunic' && target.armorId !== 'zelda_ancient_armor' && ARMORS['zelda_barbarian_armor']) {
          target.armorId = 'zelda_barbarian_armor';
        }
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `WHITE-MANED LYNEL SLAIN! Flurry-rushing past flaming shockwaves in ${locLabel(state, target.location)}, ${target.name} fells the roaring White-Maned Lynel and claims ${claimsCrusher ? 'its Savage Lynel Crusher and ' : ''}40 Rupees!`,
          involvedIds: [target.id],
        });
      } else if (rng() < 0.34) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `WHITE-MANED LYNEL RAMPAGE! A towering striped White-Maned Lynel charges through ${locLabel(state, target.location)} and obliterates ${target.name} with a fiery roar and Savage Crusher smash!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'a roaring White-Maned Lynel', null, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `LYNEL SHOCKWAVE! ${target.name} narrowly dodges a charging White-Maned Lynel in ${locLabel(state, target.location)}, taking scorching blast shrapnel as they sprint clear!`,
          involvedIds: [target.id],
        });
        injureCb(target, 'White-Maned Lynel fire shockwave');
      }
      refreshTagsCb(target);
    }
  }
}

export interface HyruleMapEntity {
  id: string;
  name: string;
  location: LocationId;
  colorHex: string;
  icon: 'army' | 'beast' | 'borg' | 'clone' | 'dino' | 'flood' | 'ghost' | 'giant' | 'krampus' | 'ring';
  detail: string;
}

export function getHyruleMapOverlay(state: EngineState): {
  entities: HyruleMapEntity[];
  sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>>;
  bannerTitle: string;
  bannerDetail: string;
} {
  const sys = state.biomeSystemState ?? {};
  const living = Object.values(state.tributes).filter((t) => t.alive);
  const entities: HyruleMapEntity[] = [];
  const sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>> = {};

  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorBadges[loc]) sectorBadges[loc] = [];
    sectorBadges[loc]!.push({ label, tone });
  };

  if (!sys.hyruleMasterSwordClaimedBy) {
    pushBadge('forest', 'MASTER SWORD PEDESTAL', 'magic');
  }
  if (sys.hyruleBloodMoonActive) {
    pushBadge('cornucopia', 'BLOOD MOON ACTIVE', 'danger');
  }
  if (sys.hyruleGuardianAlive && sys.hyruleGuardianLocation) {
    entities.push({
      id: 'hyrule_guardian',
      name: 'Guardian Stalker',
      location: sys.hyruleGuardianLocation,
      colorHex: '#EF4444',
      icon: 'army',
      detail: 'Crimson Laser Patrol',
    });
    pushBadge(sys.hyruleGuardianLocation, 'GUARDIAN STALKER', 'danger');
  }
  if (sys.hyruleLynelAlive && sys.hyruleLynelLocation) {
    entities.push({
      id: 'hyrule_lynel',
      name: 'White-Maned Lynel',
      location: sys.hyruleLynelLocation,
      colorHex: '#F97316',
      icon: 'beast',
      detail: 'Apex Boss · Savage Crusher',
    });
    pushBadge(sys.hyruleLynelLocation, 'WHITE-MANED LYNEL', 'danger');
  }
  if (sys.hyruleBeedleLocation) {
    entities.push({
      id: 'hyrule_beedle',
      name: 'Beedle’s Pack',
      location: sys.hyruleBeedleLocation,
      colorHex: '#FACC15',
      icon: 'ring',
      detail: 'Rupee Merchant',
    });
    pushBadge(sys.hyruleBeedleLocation, 'BEEDLE TRADER', 'info');
  }
  if (sys.hyruleDragonName && sys.hyruleDragonLocation) {
    entities.push({
      id: 'hyrule_dragon',
      name: `Sky Dragon ${sys.hyruleDragonName}`,
      location: sys.hyruleDragonLocation,
      colorHex: '#38BDF8',
      icon: 'dino',
      detail: 'Dragon Scale Harvest',
    });
    pushBadge(sys.hyruleDragonLocation, `${sys.hyruleDragonName.toUpperCase()} OVERHEAD`, 'magic');
  }

  const blessed = living.filter((t) => Boolean(t.biomeState?.championBlessing)).length;
  const swordHolder = sys.hyruleMasterSwordClaimedBy
    ? state.tributes[sys.hyruleMasterSwordClaimedBy]?.name
    : null;

  return {
    entities,
    sectorBadges,
    bannerTitle: sys.hyruleBloodMoonActive
      ? `Hyrule: Blood Moon Rising (#${sys.hyruleBloodMoonCount ?? 1})`
      : `Hyrule Kingdom · Blood Moons: ${sys.hyruleBloodMoonCount ?? 0}`,
    bannerDetail: `${swordHolder ? `Master Sword: ${swordHolder}` : 'Master Sword awaits in Lost Woods'} · Champion Blessings: ${blessed}`,
  };
}
