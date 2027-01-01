// ============================================================================
// THE BACKROOMS — Dedicated Liminal Horror Engine
// ============================================================================
// Implements:
//  1. 4 Distinct Level Identities (Level 0 Hum & M.E.G. Caches, Level 2 Heat &
//     Firesalt, Level Fun Party Lures & High Loot, Level 37 Poolrooms Sanctuary)
//  2. Facility-Wide Lighting Cycle & "Lights-Out: Total Blackout" (Blood Moon replacement)
//  3. 4 Fightable, Tracked Entities (Wire-Frame Howler, Smiler Swarm, Partygoer
//     Pack, Skin-Stealer Mimic) with HP, weaknesses, combat resolution & loot
//  4. M.E.G. Gear (Flashlight, Firesalt, Level Keys, Royal Ration) & Fake Bottles
//     (Cashew Water lure & Liquid Pain caustic trap/weaponization)
//  5. The Wretched Cycle (sanity collapse -> Pre-Wretch -> Wretch) & Partygoer
//     Conversion ("=)")
//  6. Rare Sub-Level Noclip Detours (Level ! "Run For Your Life!", The Hub, Void)
//  7. Optional Frontrooms Escape Path (Level 3999 Exit Door via 3 Level Keys)
//  8. Capped, Scaled Panic Noclip Death-Save & Live Arena Map Overlay
// ============================================================================

import {
  ARMORS,
  BiomeMapEntity,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

export type BackroomsEntityId = 'howler' | 'smilers' | 'partygoers' | 'skin_stealer';

export interface BackroomsEntityState {
  id: BackroomsEntityId;
  name: string;
  alive: boolean;
  hp: number;
  maxHp: number;
  location: LocationId;
  kills: number;
  killedNames: string[];
  slayerName: string | null;
  respawnCooldown?: number;
}

export interface BackroomsPhaseCallbacks {
  makeEntryId: () => string;
  killTribute: (victim: TributeState, cause: string, killer: TributeState | null, logs: LogEntry[]) => void;
  addInsanity: (t: TributeState, delta: number) => void;
  addSanity: (t: TributeState, delta: number) => void;
  giveFood: (t: TributeState, lbs: number) => void;
  giveWater: (t: TributeState, gal: number) => void;
  inflictWound: (t: TributeState, causeDesc: string) => void;
  refreshTags: (t: TributeState) => void;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function locLabel(state: EngineState, loc: LocationId): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels[loc] ?? loc;
}

function ensureSys(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  return state.biomeSystemState;
}

function ensureBs(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function getLivingInArena(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && !t.biomeState?.backroomsEscapedFrontrooms));
}

function hasLightSource(t: TributeState): boolean {
  return Boolean(
    t.biomeState?.backroomsHasFlashlight ||
      t.weaponId === 'br_fluorescent_spear' ||
      t.weaponId === 'br_meg_flare_pistol' ||
      (t.biomeState?.backroomsFiresaltCharges ?? 0) > 0
  );
}

function lightSourceName(t: TributeState): string {
  if (t.biomeState?.backroomsHasFlashlight) return 'M.E.G. Tactical Flashlight';
  if (t.weaponId === 'br_meg_flare_pistol') return 'M.E.G. Signal Flare Pistol';
  if (t.weaponId === 'br_fluorescent_spear') return 'buzzing Fluorescent Tube Lance';
  return 'Firesalt crystal flare';
}

function getWeaponTier(t: TributeState): number {
  return WEAPONS[t.weaponId]?.tier ?? 0;
}

function getArmorTier(t: TributeState): number {
  return t.armorId ? ARMORS[t.armorId]?.tier ?? 0 : 0;
}

function equipWeaponIfBetter(t: TributeState, weaponId: string): boolean {
  const newW = WEAPONS[weaponId];
  if (!newW) return false;
  if (newW.tier > getWeaponTier(t) || t.weaponId === 'fists') {
    t.weaponId = weaponId;
    return true;
  }
  return false;
}

function equipArmorIfBetter(t: TributeState, armorId: string): boolean {
  const newA = ARMORS[armorId];
  if (!newA) return false;
  if (newA.tier > getArmorTier(t)) {
    t.armorId = armorId;
    return true;
  }
  return false;
}

function recordEntityKillForTribute(t: TributeState, entityName: string) {
  const bs = ensureBs(t);
  bs.backroomsEntityKills = (bs.backroomsEntityKills ?? 0) + 1;
  t.randomEnemyKills = (t.randomEnemyKills ?? 0) + 1;
  if (!t.randomEnemyKillsByType) t.randomEnemyKillsByType = {};
  t.randomEnemyKillsByType[entityName] = (t.randomEnemyKillsByType[entityName] ?? 0) + 1;
}

/**
 * Initialize Backrooms system state, entities, lighting, and M.E.G. cache.
 */
export function initializeBackroomsState(
  state: EngineState,
  rng: () => number = Math.random
): void {
  const sys = ensureSys(state);
  const density = state.config.backroomsEntityDensity ?? 'standard';
  const cast = state.config.backroomsEntityCast ?? 'full_cast';
  const rosterCount = Math.max(12, state.tributeOrder.length);
  const hpScale = Math.max(0.85, Math.min(1.55, 0.8 + rosterCount / 40));
  const densityHpMult = density === 'low' ? 0.8 : density === 'swarm' ? 1.25 : 1.0;

  const makeEntity = (
    id: BackroomsEntityId,
    name: string,
    baseHp: number,
    loc: LocationId
  ): BackroomsEntityState => {
    const maxHp = Math.round(baseHp * hpScale * densityHpMult);
    return {
      id,
      name,
      alive: true,
      hp: maxHp,
      maxHp,
      location: loc,
      kills: 0,
      killedNames: [],
      slayerName: null,
      respawnCooldown: 0,
    };
  };

  const howlerLoc = pick(OUTER_LOCATIONS, rng);
  const entities: BackroomsEntityState[] = [
    makeEntity('howler', 'Wire-Frame Howler (Bacteria)', 95, howlerLoc),
  ];
  if (cast === 'full_cast') {
    entities.push(
      makeEntity('smilers', 'Pitch-Black Smiler Swarm', 90, 'forest'),
      makeEntity('partygoers', 'Partygoer Pack (=))', 95, 'field'),
      makeEntity('skin_stealer', 'Skin-Stealer Mimic', 95, pick(['cornucopia', 'lake'] as const, rng))
    );
  }

  sys.backroomsEntities = entities;
  sys.backroomsEntityLocation = howlerLoc;
  sys.backroomsLightingState = 'normal';
  sys.backroomsBlackoutPhasesLeft = 0;
  sys.backroomsBlackoutCount = 0;
  sys.backroomsMegCacheLocation = 'cornucopia';
  sys.backroomsEscapedIds = [];
  sys.backroomsWretchConversions = 0;
  sys.backroomsPartygoerConversions = 0;
  sys.backroomsLevelRunSurvivors = [];
  sys.backroomsHubVisits = 0;
}

/**
 * Trigger a Facility-Wide Lights-Out Total Blackout (Blood Moon replacement for Backrooms).
 */
export function triggerBackroomsBlackout(
  state: EngineState,
  durationPhases: number,
  logs: LogEntry[],
  makeEntryId: () => string,
  reasonLabel?: string
): void {
  const sys = ensureSys(state);
  sys.backroomsLightingState = 'blackout';
  sys.backroomsBlackoutPhasesLeft = Math.max(sys.backroomsBlackoutPhasesLeft ?? 0, durationPhases);
  sys.backroomsBlackoutCount = (sys.backroomsBlackoutCount ?? 0) + 1;
  logs.push({
    id: makeEntryId(),
    category: 'weather',
    text: reasonLabel
      ? `LIGHTS-OUT TOTAL BLACKOUT (${reasonLabel})!! Every fluorescent ballast across Levels 0, 2, Fun, and 37 explodes into pitch darkness—luminescent white Smiler grins bloom down every hallway as sanity plummets!`
      : `LIGHTS-OUT TOTAL BLACKOUT!! With a deafening 60Hz power trip, every fluorescent tube in the Backrooms dies at once—Smilers surge out of the pitch-black corridors and only Flashlights, Flares, or Firesalt keep the dark at bay!`,
  });
}

/**
 * Capped, config-scaled Panic Noclip death-save hook for hazard / entity deaths.
 */
export function tryBackroomsPanicNoclip(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  makeEntryId: () => string,
  addInsanity: (t: TributeState, delta: number) => void,
  rng: () => number = Math.random
): boolean {
  if (state.config.arenaThemeId !== 'the_backrooms') return false;
  if (state.finalEventOccurred) return false;
  const bs = ensureBs(victim);
  if (bs.backroomsEscapedFrontrooms) return false;

  const shiftRate = state.config.backroomsLevelShiftRate ?? 'standard';
  const maxUses = shiftRate === 'low' ? 1 : shiftRate === 'frequent' ? 3 : 2;
  const used = bs.backroomsPanicNoclipsUsed ?? 0;
  if (used >= maxUses) return false;

  // Holding a Level Key gives a reliable emergency escape boost; otherwise scaled chance
  const hasKey = (bs.backroomsLevelKeys ?? 0) > 0;
  const baseOdds = shiftRate === 'low' ? 0.10 : shiftRate === 'frequent' ? 0.22 : 0.15;
  const odds = hasKey ? Math.min(0.45, baseOdds + 0.18) : baseOdds;
  if (rng() >= odds) return false;

  const dest = pick(ALL_LOCATIONS.filter((l) => l !== victim.location), rng);
  victim.location = dest;
  bs.noclipCount = (bs.noclipCount ?? 0) + 1;
  bs.backroomsPanicNoclipsUsed = used + 1;

  if (hasKey && rng() < 0.5) {
    bs.backroomsLevelKeys = Math.max(0, (bs.backroomsLevelKeys ?? 1) - 1);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `EMERGENCY LEVEL KEY WARP! Just as (${cause}) closes in, ${victim.name} jams a brass Level Key into a blank yellow wall—tearing open a doorway into ${locLabel(state, dest)}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  if (!bs.backroomsHasRoyalRation) {
    addInsanity(victim, 12);
  }
  logs.push({
    id: makeEntryId(),
    category: 'arena',
    text: `PANIC NOCLIP GLITCH! Right before (${cause}) lands, ${victim.name} clips straight through the damp carpet—tumbling disoriented into ${locLabel(state, dest)} (${bs.backroomsPanicNoclipsUsed}/${maxUses} glitch saves)!`,
    involvedIds: [victim.id],
  });
  return true;
}

/**
 * Combat modifier hook for Backrooms tributes.
 */
export function getBackroomsCombatModifier(
  state: EngineState,
  t: TributeState
): { bonus: number; tags: string[] } {
  if (state.config.arenaThemeId !== 'the_backrooms') return { bonus: 0, tags: [] };
  const bs = t.biomeState;
  const sys = state.biomeSystemState;
  let bonus = 0;
  const tags: string[] = [];

  if ((bs?.backroomsWretchStage ?? 0) >= 2) {
    bonus += 2.2;
    tags.push('Wretched Frenzy (+2.2)');
  }
  if (bs?.backroomsPartygoerConverted) {
    bonus += 2.0;
    tags.push('Partygoer Host =) (+2.0)');
  }
  if (bs?.backroomsSurvivedLevelRun) {
    bonus += 1.0;
    tags.push('Level ! Survivor (+1.0)');
  }
  if ((bs?.backroomsFiresaltCharges ?? 0) > 0) {
    bonus += 0.9;
    tags.push('Firesalt Reserve (+0.9)');
  }
  if (t.location === 'forest' && WEAPONS[t.weaponId]?.style === 'melee') {
    bonus += 0.6;
    tags.push('Level 2 Chokepoint (+0.6)');
  }
  if (sys?.backroomsLightingState === 'blackout') {
    if (hasLightSource(t)) {
      bonus += 0.7;
      tags.push('Blackout Light Advantage (+0.7)');
    } else {
      bonus -= 0.8;
      tags.push('Blinded by Blackout (-0.8)');
    }
  }
  return { bonus, tags };
}

/**
 * Helper: Execute a Frontrooms Escape for a tribute who met the exit criteria.
 */
function executeFrontroomsEscape(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  cb: BackroomsPhaseCallbacks,
  methodText: string
): boolean {
  const mode = state.config.backroomsEscapeMode ?? 'activated';
  if (mode === 'off') return false;
  const sys = ensureSys(state);
  const bs = ensureBs(t);
  if (bs.backroomsEscapedFrontrooms) return false;

  bs.backroomsEscapedFrontrooms = true;
  bs.backroomsEscapePhaseLabel = `Day ${state.dayNumber} ${state.isNightPhase ? 'Night' : 'Day'}`;
  const escaped = sys.backroomsEscapedIds ?? (sys.backroomsEscapedIds = []);
  if (!escaped.includes(t.id)) escaped.push(t.id);

  // Remove from arena combat pool (restored as Victor at game end — same pattern as Alcatraz/Labyrinth)
  t.alive = false;
  t.causeOfDeath = 'escaped to the Frontrooms via Level 3999';
  cb.refreshTags(t);

  logs.push({
    id: cb.makeEntryId(),
    category: 'arena',
    locationId: t.location,
    involvedIds: [t.id],
    text: `FRONTROOMS EXIT — LEVEL 3999!! ${methodText} ${t.name} steps through the blinding glass arcade doors and wakes back on solid sunlit pavement—escaping the Backrooms as a Victor!`,
  });

  if (mode === 'first_ends_game') {
    t.alive = true;
    state.gameOver = true;
    state.victorIds = [t.id];
    state.victoryMessage = `FRONTROOMS ESCAPE VICTORY! ${t.name} unlocked the glowing Level 3999 Exit Door and escaped the Backrooms back to reality, immediately winning the Games!`;
    return true;
  }
  return false;
}

/**
 * Resolve an encounter between a living tribute and one of the 4 fightable Backrooms Entities.
 */
function resolveEntityEncounter(
  state: EngineState,
  entity: BackroomsEntityState,
  target: TributeState,
  isBlackout: boolean,
  density: 'low' | 'standard' | 'swarm',
  sanityRate: 'forgiving' | 'standard' | 'relentless',
  logs: LogEntry[],
  cb: BackroomsPhaseCallbacks,
  rng: () => number
): void {
  const bs = ensureBs(target);
  const loc = locLabel(state, entity.location);
  const killScale = density === 'low' ? 0.65 : density === 'swarm' ? 1.25 : 1.0;
  const sanityGain = sanityRate === 'forgiving' ? 12 : sanityRate === 'relentless' ? 30 : 20;

  // --- 1. SMILER SWARM ---
  if (entity.id === 'smilers') {
    // Hard counter: Flashlight, Flare Pistol, Fluorescent Spear, or Firesalt
    if (hasLightSource(target)) {
      const tool = lightSourceName(target);
      const dmg =
        target.weaponId === 'br_meg_flare_pistol' || (bs.backroomsFiresaltCharges ?? 0) > 0
          ? 34 + Math.floor(rng() * 18)
          : 20 + Math.floor(rng() * 14);
      if ((bs.backroomsFiresaltCharges ?? 0) > 0 && !bs.backroomsHasFlashlight && target.weaponId !== 'br_meg_flare_pistol') {
        bs.backroomsFiresaltCharges = Math.max(0, (bs.backroomsFiresaltCharges ?? 1) - 1);
      }
      entity.hp = Math.max(0, entity.hp - dmg);
      if (entity.hp <= 0) {
        entity.alive = false;
        entity.slayerName = target.name;
        entity.respawnCooldown = density === 'swarm' ? 3 : 99;
        recordEntityKillForTribute(target, entity.name);
        bs.backroomsLevelKeys = Math.min(3, (bs.backroomsLevelKeys ?? 0) + 1);
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: entity.location,
          involvedIds: [target.id],
          text: `SMILER SWARM BANISHED! As glowing white grins rush down ${loc}, ${target.name} floods the hall with ${tool}, incinerating the Pitch-Black Smiler Swarm and claiming a brass Level Key (${bs.backroomsLevelKeys}/3)!`,
        });
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: entity.location,
          involvedIds: [target.id],
          text: `SMILER AMBUSH REPELLED! Floating white grins materialize in ${loc}—${target.name} sweeps ${tool} across the darkness, searing the Smiler Swarm (-${dmg} HP, ${entity.hp}/${entity.maxHp} HP left) and forcing them back!`,
        });
      }
      return;
    }

    // Backrooms lore counter: High INT/Brave slow-backing eye contact (much harder in Total Blackout when no lit stairwell exists!)
    const standoffChance = isBlackout ? 0.22 : 0.55;
    if (
      (target.int >= 4 && rng() < standoffChance) ||
      (target.int >= 3 && target.courage === 'brave' && rng() < standoffChance * 0.7)
    ) {
      cb.addInsanity(target, Math.round(sanityGain * 0.6));
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `SMILER STANDOFF! Surrounded by floating white grins in ${loc}, ${target.name} remembers M.E.G. protocol—holding steady eye contact and backing slowly down the hall without running!`,
      });
      return;
    }

    // Lethal strike in blackout / dark halls
    const killOdds = (isBlackout ? 0.62 : 0.32) * killScale * (target.dex <= 2 ? 1.2 : 0.9);
    if (rng() < killOdds) {
      entity.kills += 1;
      entity.killedNames.push(target.name);
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `DEVOURING DARKNESS! Without a light source in ${loc}, ${target.name} panics and sprints—dozens of glowing Smilers glide silently out of the dark and tear ${target.name} apart!`,
      });
      cb.killTribute(target, 'devoured by a Smiler Swarm in the dark', null, logs);
    } else {
      cb.addInsanity(target, sanityGain);
      cb.inflictWound(target, 'Smiler shadow-slash');
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `SMILER SLASH! Luminescent teeth lunge from the dark corners of ${loc}, raking ${target.name}’s shoulder before they dive into a buzzing lit alcove!`,
      });
    }
    return;
  }

  // --- 2. PARTYGOER PACK (=)) ---
  if (entity.id === 'partygoers') {
    // Already converted tributes are ignored by Partygoers!
    if (bs.backroomsPartygoerConverted) return;

    const fightPower = target.str + target.dex + getWeaponTier(target) * 1.4 + ((bs.backroomsFiresaltCharges ?? 0) > 0 ? 3 : 0);
    if (fightPower >= 10 && rng() < 0.52) {
      let dmg = 26 + getWeaponTier(target) * 6 + Math.floor(rng() * 14);
      let usedSalt = false;
      if ((bs.backroomsFiresaltCharges ?? 0) > 0) {
        bs.backroomsFiresaltCharges = Math.max(0, (bs.backroomsFiresaltCharges ?? 1) - 1);
        dmg += 24;
        usedSalt = true;
      }
      entity.hp = Math.max(0, entity.hp - dmg);
      if (entity.hp <= 0) {
        entity.alive = false;
        entity.slayerName = target.name;
        entity.respawnCooldown = density === 'swarm' ? 3 : 99;
        recordEntityKillForTribute(target, entity.name);
        bs.backroomsHasRoyalRation = true;
        bs.backroomsLevelKeys = Math.min(3, (bs.backroomsLevelKeys ?? 0) + 1);
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: entity.location,
          involvedIds: [target.id],
          text: `PARTYGOER PACK DESTROYED! ${target.name} ${usedSalt ? 'detonates a Firesalt Crystal amidst' : 'cuts straight through'} the grinning yellow-skinned Partygoers in ${loc}—ending their warped music and claiming a Royal Ration & Level Key (${bs.backroomsLevelKeys}/3)!`,
        });
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: entity.location,
          involvedIds: [target.id],
          text: `LEVEL FUN SKIRMISH! Smiling Partygoers corner ${target.name} beneath deflated balloons in ${loc}, but ${target.name} fights back fiercely${usedSalt ? ' with blinding Firesalt' : ''} (-${dmg} HP, ${entity.hp}/${entity.maxHp} HP left)!`,
        });
      }
      return;
    }

    // Conversion or kill
    const transformsOn = state.config.backroomsTransformationsEnabled !== false;
    if (transformsOn && rng() < 0.36 * killScale) {
      bs.backroomsPartygoerConverted = true;
      bs.backroomsWretchStage = 0;
      const sys = ensureSys(state);
      sys.backroomsPartygoerConversions = (sys.backroomsPartygoerConversions ?? 0) + 1;
      cb.addInsanity(target, 25);
      cb.refreshTags(target);
      logs.push({
        id: cb.makeEntryId(),
        category: 'character',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `PARTYGOER CONVERSION =)! Dragged behind a pastel curtain in ${loc}, ${target.name} emerges stiff-limbed with an unnatural painted smile—now hunting fellow tributes as a Partygoer Host (+2.0 Combat)! “Come join the party! =)”`,
      });
      return;
    }

    if (rng() < 0.34 * killScale) {
      entity.kills += 1;
      entity.killedNames.push(target.name);
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `THE PARTY NEVER ENDS =)! Confetti cannons pop in ${loc} as grinning yellow Partygoers drag ${target.name} behind the pastel banquet tables!`,
      });
      cb.killTribute(target, 'dragged away by grinning Partygoers in Level Fun', null, logs);
    } else {
      cb.addInsanity(target, sanityGain);
      const fleeLoc = pick(ALL_LOCATIONS.filter((l) => l !== target.location), rng);
      target.location = fleeLoc;
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `PARTYGOER AMBUSH! Spotting red balloons bobbing down ${loc}, ${target.name} vaults a banquet table and bolts into ${locLabel(state, fleeLoc)} just ahead of outstretched yellow hands!`,
      });
    }
    return;
  }

  // --- 3. SKIN-STEALER MIMIC ---
  if (entity.id === 'skin_stealer') {
    // Disguised as a fallen or distant tribute!
    const others = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((o) => o && o.id !== target.id);
    const mimicName = others.length > 0 ? pick(others, rng).name : 'a lost explorer';

    // High INT or keen senses spot the translucent blood / stiff voice!
    if (target.int >= 3 || (target.dex >= 4 && rng() < 0.5)) {
      const dmg = 30 + getWeaponTier(target) * 7 + Math.floor(rng() * 14);
      entity.hp = Math.max(0, entity.hp - dmg);
      if (entity.hp <= 0) {
        entity.alive = false;
        entity.slayerName = target.name;
        entity.respawnCooldown = density === 'swarm' ? 4 : 99;
        recordEntityKillForTribute(target, entity.name);
        bs.backroomsLevelKeys = Math.min(3, (bs.backroomsLevelKeys ?? 0) + 1);
        equipWeaponIfBetter(target, 'br_fire_axe');
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: entity.location,
          involvedIds: [target.id],
          text: `SKIN-STEALER UNMASKED & SLAIN! Spotting translucent blood and robotic cadence from “${mimicName}” in ${loc}, ${target.name} strikes first—felling the Skin-Stealer Mimic and looting a Level Key (${bs.backroomsLevelKeys}/3)!`,
        });
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: entity.location,
          involvedIds: [target.id],
          text: `MIMIC EXPOSED! A pale doppelganger wearing ${mimicName}’s face calls out in ${loc}, but ${target.name} clocks the translucent blood and wounds the Skin-Stealer (-${dmg} HP, ${entity.hp}/${entity.maxHp} HP left) before it scuttles into the vents!`,
        });
      }
      return;
    }

    if (rng() < 0.44 * killScale) {
      entity.kills += 1;
      entity.killedNames.push(target.name);
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `SKIN-STEALER DECEPTION! Lowering their guard for a familiar voice echoing “${mimicName}” in ${loc}, ${target.name} realizes the blood is translucent a second too late—ambushed by the Skin-Stealer Mimic!`,
      });
      cb.killTribute(target, 'ambushed by a disguised Skin-Stealer Mimic', null, logs);
    } else {
      cb.inflictWound(target, 'Skin-Stealer ambush claw-tear');
      cb.addInsanity(target, sanityGain);
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `DOPPELGANGER AMBUSH! A warped mimic wearing ${mimicName}’s face lunges at ${target.name} in ${loc}, slashing them badly before ${target.name} breaks free down a maintenance hall!`,
      });
    }
    return;
  }

  // --- 4. WIRE-FRAME HOWLER (BACTERIA) ---
  // Priority counter 1: Firesalt or strong armed combatant can damage/slay it!
  const combatPower = target.str + target.dex + getWeaponTier(target) * 1.5;
  if ((bs.backroomsFiresaltCharges ?? 0) > 0 || (combatPower >= 10 && rng() < 0.56)) {
    let dmg = 26 + getWeaponTier(target) * 7 + Math.floor(rng() * 14);
    let usedSalt = false;
    if ((bs.backroomsFiresaltCharges ?? 0) > 0) {
      bs.backroomsFiresaltCharges = Math.max(0, (bs.backroomsFiresaltCharges ?? 1) - 1);
      dmg += 28;
      usedSalt = true;
    }
    entity.hp = Math.max(0, entity.hp - dmg);
    if (entity.hp <= 0) {
      entity.alive = false;
      entity.slayerName = target.name;
      entity.respawnCooldown = density === 'swarm' ? 3 : 99;
      recordEntityKillForTribute(target, entity.name);
      bs.backroomsLevelKeys = Math.min(3, (bs.backroomsLevelKeys ?? 0) + 1);
      bs.backroomsFiresaltCharges = Math.min(3, (bs.backroomsFiresaltCharges ?? 0) + 1);
      logs.push({
        id: cb.makeEntryId(),
        category: 'combat',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `HOWLER ENTITY SLAIN!! As distorted static shrieks shake ${loc}, ${target.name} ${usedSalt ? 'shatters a Firesalt Crystal across' : 'stands their ground and cleaves through'} the towering Wire-Frame Howler—collapsing the nightmare in black smoke and claiming a Level Key (${bs.backroomsLevelKeys}/3)!`,
      });
    } else {
      logs.push({
        id: cb.makeEntryId(),
        category: 'combat',
        locationId: entity.location,
        involvedIds: [target.id],
        text: `HOWLER CLASH! The towering Wire-Frame Howler barrels down ${loc}—${target.name} ${usedSalt ? 'blinds it with exploding Firesalt' : 'drives it back with heavy strikes'} (-${dmg} HP, ${entity.hp}/${entity.maxHp} HP left) before it retreats through a dark wall seam!`,
      });
    }
    return;
  }

  // Counter 2: Almond Water splash
  if ((bs.almondWaterCount ?? 0) > 0) {
    bs.almondWaterCount = Math.max(0, (bs.almondWaterCount ?? 1) - 1);
    const dmg = 14;
    entity.hp = Math.max(1, entity.hp - dmg);
    logs.push({
      id: cb.makeEntryId(),
      category: 'hazard',
      locationId: entity.location,
      involvedIds: [target.id],
      text: `HOWLER REPELLED! A shrieking Wire-Frame Howler charges down ${loc}—${target.name} hurls a bottle of Almond Water into its static-wreathed frame (-${dmg} HP) and sprints around a corner!`,
    });
    return;
  }

  // Lethal check vs DEX escape
  const howlerKillOdds = (isBlackout ? 0.46 : 0.34) * killScale * (target.dex <= 2 ? 1.25 : 0.78);
  if (rng() < howlerKillOdds) {
    entity.kills += 1;
    entity.killedNames.push(target.name);
    logs.push({
      id: cb.makeEntryId(),
      category: 'hazard',
      locationId: entity.location,
      involvedIds: [target.id],
      text: `STATIC SHRIEK IN THE DARK! Fluorescent bulbs buzz violently in ${loc}—the towering Wire-Frame Howler overtakes ${target.name} in the endless yellow corridors!`,
    });
    cb.killTribute(target, 'the Backrooms Howler Entity', null, logs);
  } else {
    cb.addInsanity(target, sanityGain);
    logs.push({
      id: cb.makeEntryId(),
      category: 'hazard',
      locationId: entity.location,
      involvedIds: [target.id],
      text: `NARROW ESCAPE! The Wire-Frame Howler screeches inches behind ${target.name} down ${loc} before ${target.name} slams a heavy steel fire door shut!`,
    });
  }
}

/**
 * Main per-phase orchestrator for The Backrooms biome.
 */
export function runBackroomsPhase(
  state: EngineState,
  isNight: boolean,
  isBloodMoon: boolean,
  logs: LogEntry[],
  cb: BackroomsPhaseCallbacks,
  rng: () => number = Math.random
): void {
  if (state.config.arenaThemeId !== 'the_backrooms') return;
  const sys = ensureSys(state);
  if (!sys.backroomsEntities || sys.backroomsEntities.length === 0) {
    initializeBackroomsState(state, rng);
  }

  const living = getLivingInArena(state);
  if (living.length === 0) return;

  const sanityRate = state.config.backroomsSanityRate ?? 'standard';
  const density = state.config.backroomsEntityDensity ?? 'standard';
  const shiftRate = state.config.backroomsLevelShiftRate ?? 'standard';
  const blackoutsOn = state.config.backroomsBlackoutsEnabled !== false;
  const subLevelsOn = state.config.backroomsSubLevelsEnabled !== false;
  const transformsOn = state.config.backroomsTransformationsEnabled !== false;
  const escapeMode = state.config.backroomsEscapeMode ?? 'activated';

  // -------------------------------------------------------------------------
  // A. LIGHTING CYCLE & FACILITY-WIDE LIGHTS-OUT BLACKOUT
  // -------------------------------------------------------------------------
  const prevBlackoutLeft = sys.backroomsBlackoutPhasesLeft ?? 0;
  if (prevBlackoutLeft > 1) {
    sys.backroomsBlackoutPhasesLeft = prevBlackoutLeft - 1;
    sys.backroomsLightingState = 'blackout';
  } else if (prevBlackoutLeft === 1) {
    sys.backroomsBlackoutPhasesLeft = 0;
    sys.backroomsLightingState = 'normal';
    logs.push({
      id: cb.makeEntryId(),
      category: 'weather',
      text: `60HZ POWER RESTORED: With a staggered buzz down every corridor, the yellow fluorescent tubes flicker back online—driving the Smilers back into unlit vents.`,
    });
  } else if (blackoutsOn) {
    const bmOverride = state.config.bloodMoonOverride ?? 'default';
    const shouldBlackout =
      isBloodMoon ||
      (bmOverride === 'eternal' && isNight) ||
      (bmOverride === 'frequent' && isNight && rng() < 0.48) ||
      (isNight && state.dayNumber >= 2 && rng() < (density === 'swarm' ? 0.38 : density === 'low' ? 0.16 : 0.28));
    if (shouldBlackout) {
      triggerBackroomsBlackout(state, 1, logs, cb.makeEntryId);
    } else if (rng() < 0.32) {
      sys.backroomsLightingState = 'flickering';
    } else {
      sys.backroomsLightingState = 'normal';
    }
  } else {
    sys.backroomsLightingState = rng() < 0.22 ? 'flickering' : 'normal';
  }

  const isBlackout = sys.backroomsLightingState === 'blackout';
  const isFlickering = sys.backroomsLightingState === 'flickering';

  // Rotate M.E.G. Outpost Cache occasionally
  if (rng() < 0.38 || !sys.backroomsMegCacheLocation) {
    sys.backroomsMegCacheLocation = pick(ALL_LOCATIONS, rng);
  }

  // Decrement Cashew Water lures
  for (const t of living) {
    if ((t.biomeState?.backroomsCashewMarkedPhases ?? 0) > 0) {
      t.biomeState!.backroomsCashewMarkedPhases = Math.max(0, (t.biomeState!.backroomsCashewMarkedPhases ?? 1) - 1);
    }
  }

  // -------------------------------------------------------------------------
  // B. DISTINCT LEVEL IDENTITIES (Level 0, Level 2, Level Fun, Level 37)
  // -------------------------------------------------------------------------
  const humSanityDelta = sanityRate === 'forgiving' ? 8 : sanityRate === 'relentless' ? 22 : 14;

  // 1. Level 37 Poolrooms — Sanity Sanctuary (heals sanity & thirst, reverses Pre-Wretch!)
  const poolers = living.filter((t) => t.location === 'lake');
  if (poolers.length > 0) {
    for (const p of poolers) {
      const bs = ensureBs(p);
      if (!isBlackout) {
        p.thirst = 0;
        cb.addSanity(p, sanityRate === 'forgiving' ? 26 : 18);
        if (bs.backroomsWretchStage === 1) {
          bs.backroomsWretchStage = 0;
          cb.refreshTags(p);
        }
      }
    }
    if (!isBlackout && rng() < 0.45) {
      const calmed = pick(poolers, rng);
      logs.push({
        id: cb.makeEntryId(),
        category: 'character',
        locationId: 'lake',
        involvedIds: [calmed.id],
        text: `LEVEL 37 POOLROOMS SANCTUARY: Free from the 60Hz fluorescent hum, ${calmed.name} rests beside the warm echoing turquoise tiles—steadying their sanity and hydrating cleanly.`,
      });
    } else if (isBlackout && rng() < 0.35) {
      const startled = pick(poolers, rng);
      cb.addInsanity(startled, 15);
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: 'lake',
        involvedIds: [startled.id],
        text: `DARK POOLROOMS ECHO: With the skylight dead, ${startled.name} hears heavy splashing circling them across the pitch-black water of Level 37!`,
      });
    }
  }

  // 2. Level 0 Central Lobby — 60Hz Fluorescent Hum wear (without Almond Water / Royal Ration)
  const level0ers = living.filter((t) => t.location === 'cornucopia');
  if (level0ers.length > 0 && rng() < (sanityRate === 'relentless' ? 0.65 : sanityRate === 'forgiving' ? 0.25 : 0.42)) {
    const unprotected = level0ers.filter(
      (t) => (t.biomeState?.almondWaterCount ?? 0) <= 0 && !t.biomeState?.backroomsHasRoyalRation
    );
    if (unprotected.length > 0) {
      const drained = pick(unprotected, rng);
      cb.addInsanity(drained, humSanityDelta + (isBlackout ? 8 : 0));
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: 'cornucopia',
        involvedIds: [drained.id],
        text: `60HZ FLUORESCENT HUM: Endless damp yellow wallpaper and maddening overhead buzz in Level 0 fray ${drained.name}’s composure without Almond Water!`,
      });
    }
  }

  // 3. Level 2 Pipe-Dreams — Blistering steam heat & Firesalt/industrial scavenging
  const level2ers = living.filter((t) => t.location === 'forest');
  if (level2ers.length > 0) {
    for (const t of level2ers) {
      if ((t.biomeState?.almondWaterCount ?? 0) <= 0 && !t.biomeState?.backroomsHasRoyalRation) {
        t.thirst = Math.min(Math.max(1, (t.thirstThreshold ?? 4) - 1), (t.thirst ?? 0) + 0.5);
      }
    }
    if (rng() < 0.42) {
      const scav = pick(level2ers, rng);
      const bs = ensureBs(scav);
      if (rng() < 0.6) {
        bs.backroomsFiresaltCharges = Math.min(3, (bs.backroomsFiresaltCharges ?? 0) + 1);
        cb.refreshTags(scav);
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: 'forest',
          involvedIds: [scav.id],
          text: `LEVEL 2 FIRESALT HARVEST: Navigating blistering steam pipes in Pipe-Dreams, ${scav.name} scrapes glowing crimson Firesalt Crystals off a valve manifold (Firesalt x${bs.backroomsFiresaltCharges})!`,
        });
      } else {
        const foundWep = rng() < 0.45 ? 'br_sledge_breacher' : 'br_pipe_wrench';
        const upgraded = equipWeaponIfBetter(scav, foundWep);
        if (upgraded) {
          logs.push({
            id: cb.makeEntryId(),
            category: 'supply',
            locationId: 'forest',
            involvedIds: [scav.id],
            text: `PIPE-DREAMS MAINTENANCE LOCKER: ${scav.name} pries open a rusted Level 2 utility cage and claims a ${WEAPONS[foundWep].name}!`,
          });
        }
      }
    }
  }

  // 4. Level Fun — Cheerful "=)" Lure Note pulling nearby tribute into Level Fun (not during Final Event)
  if (!state.finalEventOccurred && rng() < 0.28) {
    const outsiders = living.filter(
      (t) =>
        t.location !== 'field' &&
        !t.biomeState?.backroomsPartygoerConverted &&
        (t.int <= 3 || (t.hunger ?? 0) >= Math.floor((t.hungerThreshold ?? 30) * 0.45))
    );
    if (outsiders.length > 0) {
      const lured = pick(outsiders, rng);
      lured.location = 'field';
      logs.push({
        id: cb.makeEntryId(),
        category: 'movement',
        locationId: 'field',
        involvedIds: [lured.id],
        text: `“COME TO THE PARTY! =)” Spotting a cheerful scribbled note promising cake and safe shelter, ${lured.name} follows red balloons straight into Level Fun Party Hall!`,
      });
    }
  }

  // -------------------------------------------------------------------------
  // C. M.E.G. SUPPLY CACHE, ALMOND WATER & FAKE BOTTLES (Cashew Water / Liquid Pain)
  // -------------------------------------------------------------------------
  const cacheLoc = sys.backroomsMegCacheLocation ?? 'cornucopia';
  const cacheCandidates = living.filter((t) => t.location === cacheLoc);
  const strictEscape = Boolean(state.config.requireEscapeToWin) && escapeMode !== 'off';
  const supplyChance = strictEscape
    ? 0.85
    : sanityRate === 'forgiving'
    ? 0.74
    : sanityRate === 'relentless'
    ? 0.40
    : 0.60;
  const supplyRolls = strictEscape && state.dayNumber >= 2 ? 2 : 1;
  for (let sr = 0; sr < supplyRolls; sr++) {
    if (rng() >= supplyChance) continue;
    const finder = cacheCandidates.length > 0 ? pick(cacheCandidates, rng) : pick(living, rng);
    const bs = ensureBs(finder);
    const roll = rng();

    if (roll < 0.13) {
      // Unlabeled Fake Bottle: Liquid Pain or Cashew Water!
      if (rng() < 0.55) {
        if (finder.int >= 3) {
          const upgraded = equipWeaponIfBetter(finder, 'br_liquid_pain_flask');
          logs.push({
            id: cb.makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            involvedIds: [finder.id],
            text: `LIQUID PAIN IDENTIFIED! Spotting the telltale crimson tint inside an unlabeled bottle in ${locLabel(state, finder.location)}, ${finder.name} avoids drinking it${upgraded ? ' and seals it as a throwable Liquid-Pain Caustic Vial' : ' and stashes it away safely'}!`,
          });
        } else {
          cb.inflictWound(finder, 'corrosive Liquid-Pain burns');
          cb.addInsanity(finder, 18);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: finder.location,
            involvedIds: [finder.id],
            text: `LIQUID PAIN TRAP! Mistaking a crimson bottle in ${locLabel(state, finder.location)} for Almond Water, ${finder.name} takes a searing gulp—spitting it out with agonizing caustic burns!`,
          });
        }
      } else {
        if (finder.int >= 3) {
          logs.push({
            id: cb.makeEntryId(),
            category: 'supply',
            locationId: finder.location,
            involvedIds: [finder.id],
            text: `CASHEW WATER SPOTTED! ${finder.name} sniffs an open bottle in ${locLabel(state, finder.location)}, recognizes the sickly sweet smell of Entity-attracting Cashew Water, and pours it down a vent.`,
          });
        } else {
          bs.backroomsCashewMarkedPhases = 2;
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: finder.location,
            involvedIds: [finder.id],
            text: `CASHEW WATER LURE! ${finder.name} drinks a warm sweet bottle in ${locLabel(state, finder.location)}—too late realizing it was Cashew Water, whose scent draws nearby Backrooms Entities straight toward them!`,
          });
        }
      }
    } else if (roll < (strictEscape ? 0.36 : 0.46)) {
      // Genuine Almond Water + M.E.G. Rations
      bs.almondWaterCount = Math.min(4, (bs.almondWaterCount ?? 0) + 1);
      finder.thirst = 0;
      cb.giveFood(finder, 2.5);
      cb.giveWater(finder, 0.75);
      cb.addSanity(finder, sanityRate === 'forgiving' ? 35 : 26);
      if (bs.backroomsWretchStage === 1) {
        bs.backroomsWretchStage = 0;
      }
      cb.refreshTags(finder);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: finder.location,
        involvedIds: [finder.id],
        text: `M.E.G. ALMOND WATER CACHE! ${finder.name} uncovers a cool vanilla-scented bottle of Almond Water and sealed M.E.G. ration bars in ${locLabel(state, finder.location)}, steadying their sanity.`,
      });
    } else if (roll < (strictEscape ? 0.50 : 0.64) && !bs.backroomsHasFlashlight) {
      // M.E.G. Tactical Flashlight (Smiler & Blackout hard-counter!)
      bs.backroomsHasFlashlight = true;
      cb.refreshTags(finder);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: finder.location,
        involvedIds: [finder.id],
        text: `M.E.G. TACTICAL FLASHLIGHT! ${finder.name} salvages a heavy-duty LED Tactical Flashlight from an M.E.G. outpost locker in ${locLabel(state, finder.location)}—ready to pierce Lights-Out Blackouts and repel Smilers!`,
      });
    } else if (roll < 0.90) {
      // Level Key + Gear! (Higher frequency especially when Require Escape to Win is ON)
      const keyTarget =
        strictEscape && rng() < 0.65
          ? living
              .filter((t) => (t.biomeState?.backroomsLevelKeys ?? 0) > 0 && (t.biomeState?.backroomsLevelKeys ?? 0) < 3)
              .sort((a, b) => (b.biomeState?.backroomsLevelKeys ?? 0) - (a.biomeState?.backroomsLevelKeys ?? 0))[0] ?? finder
          : finder;
      const kbs = ensureBs(keyTarget);
      kbs.backroomsLevelKeys = Math.min(3, (kbs.backroomsLevelKeys ?? 0) + 1);
      const gearPick = rng() < 0.5 ? 'br_meg_flare_pistol' : 'br_meg_nailgun';
      const upgraded = equipWeaponIfBetter(keyTarget, gearPick);
      cb.refreshTags(keyTarget);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: keyTarget.location,
        involvedIds: [keyTarget.id],
        text: `M.E.G. EXPLORER DROP! Inside a taped Base Alpha crate in ${locLabel(state, keyTarget.location)}, ${keyTarget.name} claims a brass Level Key (${kbs.backroomsLevelKeys}/3)${upgraded ? ` and a ${WEAPONS[gearPick].name}` : ''}!`,
      });
    } else {
      // Rare Royal Ration (especially in Level Fun or M.E.G. Cache)
      bs.backroomsHasRoyalRation = true;
      bs.backroomsWretchStage = 0;
      finder.hunger = 0;
      finder.thirst = 0;
      cb.addSanity(finder, 45);
      if (finder.criticalInjuries.length > 0) {
        finder.criticalInjuries.shift();
      }
      cb.refreshTags(finder);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: finder.location,
        involvedIds: [finder.id],
        text: `ROYAL RATION DISCOVERED!! ${finder.name} finds an impossibly glowing white gelatin Royal Ration in ${locLabel(state, finder.location)}—restoring full vitality, purging madness, and anchoring their sanity permanently!`,
      });
    }
  }

  // -------------------------------------------------------------------------
  // D. NOCLIP GLITCHES & SUB-LEVEL DETOURS (Level !, The Hub, The Void)
  // -------------------------------------------------------------------------
  if (!state.finalEventOccurred) {
    const noclipChance =
      (shiftRate === 'low' ? 0.16 : shiftRate === 'frequent' ? 0.66 : 0.36) + (isFlickering ? 0.1 : 0);
    const noclipRolls = shiftRate === 'frequent' ? 2 : 1;

    for (let nr = 0; nr < noclipRolls; nr++) {
      const aliveNow = getLivingInArena(state);
      if (aliveNow.length === 0) break;
      if (rng() >= noclipChance) continue;

      const glitched = pick(aliveNow, rng);
      const bs = ensureBs(glitched);
      bs.noclipCount = (bs.noclipCount ?? 0) + 1;

      // Sub-Level Detour Roll (Level !, The Hub, or Void)
      const subRoll = subLevelsOn ? rng() : 1;
      if (subLevelsOn && subRoll < 0.24 && !bs.backroomsSurvivedLevelRun) {
        // LEVEL ! ("RUN FOR YOUR LIFE!") — 10km Red-Strobe Hospital Hallway Gauntlet!
        const sprintScore = glitched.dex + glitched.str + (glitched.courage === 'brave' ? 1 : 0);
        if (sprintScore >= 7 || (sprintScore >= 5 && rng() < 0.55) || rng() < 0.22) {
          bs.backroomsSurvivedLevelRun = true;
          bs.backroomsLevelKeys = Math.min(3, (bs.backroomsLevelKeys ?? 0) + 1);
          const gotArmor = equipArmorIfBetter(glitched, 'br_meg_ballistic_suit');
          const gotWep = !gotArmor ? equipWeaponIfBetter(glitched, 'br_meg_nailgun') : false;
          sys.backroomsLevelRunSurvivors = [...(sys.backroomsLevelRunSurvivors ?? []), glitched.name];
          const dest = pick(ALL_LOCATIONS, rng);
          glitched.location = dest;
          cb.refreshTags(glitched);
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: dest,
            involvedIds: [glitched.id],
            text: `SUB-LEVEL NOCLIP — LEVEL ! (“RUN FOR YOUR LIFE!”)!! ${glitched.name} falls into an endless crimson-strobe hospital hallway chased by a roaring Entity horde—sprinting all 10 kilometers to crash through the exit doors into ${locLabel(state, dest)} with a Level Key (${bs.backroomsLevelKeys}/3)${gotArmor ? ', an M.E.G. Ballistic Exo-Rig' : gotWep ? ', an M.E.G. Pneumatic Nailgun' : ''}, and permanent +1.0 Adrenaline Combat!`,
          });
        } else if (rng() < 0.45) {
          cb.inflictWound(glitched, 'Level ! hospital-corridor mauling');
          cb.addInsanity(glitched, 22);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: glitched.location,
            involvedIds: [glitched.id],
            text: `SUB-LEVEL NOCLIP — LEVEL ! (“RUN FOR YOUR LIFE!”)! ${glitched.name} clips into the red-lit hospital corridor—barely diving through an emergency exit back into ${locLabel(state, glitched.location)} with ragged injuries and pounding terror!`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: glitched.location,
            involvedIds: [glitched.id],
            text: `SUB-LEVEL NOCLIP — LEVEL ! (“RUN FOR YOUR LIFE!”)!! ${glitched.name} falls into the endless crimson hospital corridor—their stamina gives out halfway down the 10-kilometer sprint as the howling Entity horde overtakes them!`,
          });
          cb.killTribute(glitched, 'overrun by the horde in Level ! (“Run For Your Life!”)', null, logs);
        }
      } else if (subLevelsOn && subRoll < 0.38 && (sys.backroomsHubVisits ?? 0) < Math.max(3, Math.floor(state.tributeOrder.length / 6))) {
        // THE HUB (M.E.G. Base Alpha Crossroads)
        sys.backroomsHubVisits = (sys.backroomsHubVisits ?? 0) + 1;
        bs.backroomsLevelKeys = Math.min(3, (bs.backroomsLevelKeys ?? 0) + 1);
        bs.almondWaterCount = Math.min(4, (bs.almondWaterCount ?? 0) + 1);
        cb.giveFood(glitched, 2);
        cb.giveWater(glitched, 0.75);
        cb.addSanity(glitched, 20);
        if (glitched.criticalInjuries.length > 0) {
          glitched.criticalInjuries[0].isBandaged = true;
        }
        // Smart tributes choose Level 37 Poolrooms Sanctuary; others pick another safe level
        const chosenDest: LocationId = glitched.location !== 'lake' ? 'lake' : 'cornucopia';
        glitched.location = chosenDest;
        cb.refreshTags(glitched);
        logs.push({
          id: cb.makeEntryId(),
          category: 'sponsor',
          locationId: chosenDest,
          involvedIds: [glitched.id],
          text: `SUB-LEVEL NOCLIP — THE HUB (M.E.G. BASE ALPHA)! Slipping through a numbered concrete door, ${glitched.name} reaches the dimly lit crossroads of The Hub—receiving M.E.G. rations, Almond Water, field bandaging, and a brass Level Key (${bs.backroomsLevelKeys}/3) before stepping cleanly into ${locLabel(state, chosenDest)}!`,
        });
      } else if (subLevelsOn && subRoll < 0.50 && state.dayNumber >= 2) {
        // THE VOID GLITCH HAZARD
        if (glitched.dex >= 3 || glitched.int >= 4) {
          cb.addInsanity(glitched, 14);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: glitched.location,
            involvedIds: [glitched.id],
            text: `VOID FLOOR GLITCH! The carpet dissolves beneath ${glitched.name} into pitch-black endless nothingness—they catch a solid drywall beam at the last second and haul themselves back onto Level geometry!`,
          });
        } else if ((bs.backroomsLevelKeys ?? 0) > 0) {
          bs.backroomsLevelKeys = Math.max(0, (bs.backroomsLevelKeys ?? 1) - 1);
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: glitched.location,
            involvedIds: [glitched.id],
            text: `VOID GLITCH ESCAPED! Falling through an unrendered tile toward The Void, ${glitched.name} burns a brass Level Key to snap back onto solid yellow carpet!`,
          });
        } else if (rng() < 0.45) {
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: glitched.location,
            involvedIds: [glitched.id],
            text: `SWALLOWED BY THE VOID!! A corrupted carpet tile vanishes beneath ${glitched.name} in ${locLabel(state, glitched.location)}—dropping them forever into the silent endless abyss of The Void!`,
          });
          cb.killTribute(glitched, 'fell forever into The Backrooms Void', null, logs);
        }
      } else {
        // Standard Cross-Level Noclip Warp
        const dest = pick(ALL_LOCATIONS.filter((l) => l !== glitched.location), rng);
        glitched.location = dest;
        logs.push({
          id: cb.makeEntryId(),
          category: 'movement',
          locationId: dest,
          involvedIds: [glitched.id],
          text: `NOCLIP GLITCH: ${glitched.name} leans against a damp yellow partition and phases straight through reality into ${locLabel(state, dest)}!`,
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // E. 4 FIGHTABLE TRACKED ENTITIES MOVEMENT & ENCOUNTERS
  // -------------------------------------------------------------------------
  const entities = (sys.backroomsEntities ?? []) as BackroomsEntityState[];
  for (const ent of entities) {
    if (!ent.alive) {
      if (density === 'swarm' && typeof ent.respawnCooldown === 'number' && ent.respawnCooldown > 0) {
        ent.respawnCooldown -= 1;
        if (ent.respawnCooldown === 0) {
          ent.alive = true;
          ent.hp = ent.maxHp;
          ent.location = ent.id === 'partygoers' ? 'field' : pick(ALL_LOCATIONS, rng);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: ent.location,
            text: `ENTITY RESURGENCE (SWARM): Another ${ent.name} steps out of the deep corridors into ${locLabel(state, ent.location)}!`,
          });
        }
      }
      continue;
    }

    // Move Entity (Partygoers strongly favor Level Fun; Cashew Water lures any Entity!)
    const aliveNow = getLivingInArena(state);
    if (aliveNow.length === 0) break;
    const cashewTarget = aliveNow.find((t) => (t.biomeState?.backroomsCashewMarkedPhases ?? 0) > 0);
    if (state.finalEventOccurred) {
      ent.location = 'cornucopia';
    } else if (cashewTarget && rng() < 0.65) {
      ent.location = cashewTarget.location;
    } else if (ent.id === 'partygoers') {
      ent.location = rng() < 0.68 ? 'field' : pick(ALL_LOCATIONS, rng);
    } else {
      ent.location = pick(ALL_LOCATIONS, rng);
    }

    if (ent.id === 'howler') {
      sys.backroomsEntityLocation = ent.location;
    }

    // Smilers mostly hunt during Blackouts, Flickering, or Night in Level 2
    const smilerActive =
      ent.id !== 'smilers' || isBlackout || isFlickering || (isNight && ent.location === 'forest');
    if (!smilerActive) continue;

    const baseChance =
      ent.id === 'howler'
        ? density === 'low'
          ? 0.24
          : density === 'swarm'
          ? 0.65
          : 0.42
        : ent.id === 'smilers'
        ? isBlackout
          ? 0.72
          : 0.34
        : density === 'low'
        ? 0.18
        : density === 'swarm'
        ? 0.48
        : 0.30;

    const rosterExtraRoll = living.length >= 26 ? 1 : 0;
    const blackoutSmilerBonus = ent.id === 'smilers' && isBlackout ? 1 : 0;
    const rolls =
      (density === 'swarm' && (ent.id === 'howler' || (ent.id === 'smilers' && isBlackout)) ? 2 : 1) +
      blackoutSmilerBonus +
      (ent.id === 'howler' || (ent.id === 'smilers' && isBlackout) ? rosterExtraRoll : 0);
    for (let r = 0; r < rolls; r++) {
      if (!ent.alive) break;
      const alivePool = getLivingInArena(state);
      // During a facility-wide Blackout, Smilers swarm EVERY corridor rather than only one sector!
      const inLoc =
        ent.id === 'smilers' && isBlackout
          ? alivePool
          : alivePool.filter((t) => t.location === ent.location);
      if (inLoc.length === 0 || rng() >= baseChance) continue;
      // Prefer cashew-marked targets!
      const preferred = inLoc.filter((t) => (t.biomeState?.backroomsCashewMarkedPhases ?? 0) > 0);
      const target = preferred.length > 0 ? pick(preferred, rng) : pick(inLoc, rng);
      if (ent.id === 'smilers' && isBlackout) {
        ent.location = target.location;
      }
      resolveEntityEncounter(state, ent, target, isBlackout, density, sanityRate, logs, cb, rng);
    }
  }

  // -------------------------------------------------------------------------
  // F. THE WRETCHED CYCLE (Sanity Collapse -> Pre-Wretch -> Wretch)
  // -------------------------------------------------------------------------
  if (transformsOn) {
    const aliveNow = getLivingInArena(state);
    for (const t of aliveNow) {
      const bs = ensureBs(t);
      if (bs.backroomsHasRoyalRation || bs.backroomsPartygoerConverted) continue;
      const ins = t.insanityPoints ?? 0;
      const thresh = Math.max(4, t.insanityThreshold ?? 6);
      const insRatio = ins / thresh;
      const stage = bs.backroomsWretchStage ?? 0;

      // Auto-drink Almond Water if about to turn Wretched!
      if ((insRatio >= 0.58 || (stage === 1 && insRatio >= 0.45)) && (bs.almondWaterCount ?? 0) > 0) {
        bs.almondWaterCount = Math.max(0, (bs.almondWaterCount ?? 1) - 1);
        cb.addSanity(t, 36);
        if (stage === 1) bs.backroomsWretchStage = 0;
        cb.refreshTags(t);
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: t.location,
          involvedIds: [t.id],
          text: `ALMOND WATER LIFELINE: Hands shaking on the edge of the Wretched Cycle, ${t.name} uncorks a bottle of Almond Water in ${locLabel(state, t.location)} and pulls their mind back from the brink!`,
        });
        continue;
      }

      if (stage === 0 && (insRatio >= 0.48 || ins >= 3)) {
        bs.backroomsWretchStage = 1;
        cb.refreshTags(t);
        logs.push({
          id: cb.makeEntryId(),
          category: 'character',
          locationId: t.location,
          involvedIds: [t.id],
          text: `THE WRETCHED CYCLE (STAGE 1): Pale veins and hollow static-staring eyes take hold of ${t.name} in ${locLabel(state, t.location)}—without Almond Water or Level 37 Poolrooms rest, they will turn Wretched!`,
        });
      } else if (stage === 1 && (insRatio >= 0.72 || ins >= Math.max(4, thresh - 1))) {
        bs.backroomsWretchStage = 2;
        sys.backroomsWretchConversions = (sys.backroomsWretchConversions ?? 0) + 1;
        t.morality = 'evil';
        // Expand threshold slightly so the newly transformed Wretch prowls the corridors instead of dying immediately to generic sanity breakdown
        t.insanityThreshold = thresh + 4;
        t.insanityPoints = Math.max(2, thresh - 2);
        cb.refreshTags(t);
        logs.push({
          id: cb.makeEntryId(),
          category: 'character',
          locationId: t.location,
          involvedIds: [t.id],
          text: `WRETCH TRANSFORMATION!! Consumed by the endless fluorescent madness, ${t.name} collapses and rises as a feral, gaunt Backrooms Wretch (+2.2 Feral Combat, hostile to all survivors)!`,
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // G. OPTIONAL FRONTROOMS ESCAPE (Level 3999 Arcade Exit Door)
  // -------------------------------------------------------------------------
  if (escapeMode !== 'off' && !state.finalEventOccurred) {
    const aliveNow = getLivingInArena(state);
    const escapedSoFar = (sys.backroomsEscapedIds ?? []).length;
    const maxEscapes = strictEscape ? Math.max(4, Math.ceil(state.tributeOrder.length / 4)) : 2;
    if (escapedSoFar < maxEscapes) {
      const ready = aliveNow.filter((t) => {
        const bs = t.biomeState;
        if (!bs || bs.backroomsEscapedFrontrooms || bs.backroomsPartygoerConverted || (bs.backroomsWretchStage ?? 0) >= 2) {
          return false;
        }
        return (bs.backroomsLevelKeys ?? 0) >= 3 || ((bs.backroomsLevelKeys ?? 0) >= 2 && Boolean(bs.backroomsSurvivedLevelRun));
      });
      const exitChance = strictEscape ? 0.95 : 0.85;
      for (const escaper of ready) {
        if ((sys.backroomsEscapedIds ?? []).length >= maxEscapes) break;
        if (rng() >= exitChance) continue;
        const bs = ensureBs(escaper);
        const methodText = bs.backroomsSurvivedLevelRun
          ? `Having survived Level ! and aligned ${bs.backroomsLevelKeys ?? 2} brass Level Keys against a glowing neon doorframe in ${locLabel(state, escaper.location)},`
          : `Turning all 3 brass Level Keys inside a shimmering glass doorway in ${locLabel(state, escaper.location)},`;
        const endedGame = executeFrontroomsEscape(state, escaper, logs, cb, methodText);
        if (endedGame) break;
      }
    }
  }
}

/**
 * Live Arena Map Overlay builder for The Backrooms.
 */
export function getBackroomsMapOverlay(state: EngineState): {
  bannerTitle: string;
  bannerDetail: string;
  entities: BiomeMapEntity[];
  sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>>;
} {
  const sys = state.biomeSystemState;
  const lighting = sys?.backroomsLightingState ?? 'normal';
  const entities: BiomeMapEntity[] = [];
  const sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>> = {
    cornucopia: [{ label: '60Hz Hum', tone: 'warn' }],
    forest: [{ label: 'High Heat · Firesalt', tone: 'danger' }],
    field: [{ label: 'Party Lure =)', tone: 'magic' }],
    lake: [{ label: lighting === 'blackout' ? 'Dark Tiles' : 'Sanity Sanctuary', tone: lighting === 'blackout' ? 'danger' : 'info' }],
  };

  if (sys?.backroomsMegCacheLocation) {
    sectorBadges[sys.backroomsMegCacheLocation]?.push({ label: 'M.E.G. Cache', tone: 'info' });
  }

  for (const ent of sys?.backroomsEntities ?? []) {
    if (!ent.alive) continue;
    entities.push({
      id: `backrooms_${ent.id}`,
      name: ent.name,
      location: ent.location,
      colorHex:
        ent.id === 'howler'
          ? '#CA8A04'
          : ent.id === 'smilers'
          ? '#F8FAFC'
          : ent.id === 'partygoers'
          ? '#F472B6'
          : '#A855F7',
      icon: ent.id === 'partygoers' ? 'clone' : 'ghost',
      detail: `${ent.hp}/${ent.maxHp} HP${ent.kills > 0 ? ` · ${ent.kills} kills` : ''}`,
    });
  }

  const escapedCount = (sys?.backroomsEscapedIds ?? []).length;
  const bannerTitle =
    lighting === 'blackout'
      ? 'LIGHTS-OUT: TOTAL BLACKOUT!'
      : lighting === 'flickering'
      ? 'Fluorescent Tubes Flickering — High Glitch Risk'
      : 'Liminal Lighting: 60Hz Buzzing Normal';
  const bannerDetail =
    lighting === 'blackout'
      ? 'Smilers surge across all levels! Flashlights, Flares, and Firesalt repel the dark.'
      : `M.E.G. Cache in ${locLabel(state, sys?.backroomsMegCacheLocation ?? 'cornucopia')} · Poolrooms restores sanity${escapedCount > 0 ? ` · ${escapedCount} Escaped to Frontrooms` : ''}.`;

  return { bannerTitle, bannerDetail, entities, sectorBadges };
}
