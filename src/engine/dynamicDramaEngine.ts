import {
  ActiveTruceState,
  ArenaThemeId,
  BondedCompanionState,
  CompanionAttackStyle,
  CompanionInjury,
  CycleHighlightRecord,
  DeathRecord,
  EngineState,
  EvolvingTraitId,
  HostageState,
  LocationId,
  LogEntry,
  TributeState,
  WeaponDef,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import {
  addInsanityPoints,
  getWoundDuration,
  isCriticallyIncapacitated,
  nextId,
} from './injuriesAndNeeds';
import { getPronouns, pickRandom, rollChance } from './weaponsAndText';
import { getComicUniverseForTheme } from './comicSystems';
import { getClaimedShrekSidekicks, ShrekSidekickName } from './shrekSystem';
import { recordBadDeedCommitted, recordGoodDeedPerformed } from './trophies';
import { isCapitolSiegeMode } from './capitolSiegeSystem';

/**
 * Multiplier applied to betrayal odds when the target is a Blood Oath / Protective Pact partner.
 * Makes betrayals of a Blood Oath ally much less likely (90% reduction).
 */
export const BLOOD_OATH_BETRAYAL_MULTIPLIER = 0.1;

/**
 * Probability that a tribute's Blood Oath / Protective Pact partner joins them as an accomplice
 * when they initiate a betrayal against OTHER allies.
 */
export const BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE = 0.88;

export function isSuperheroBiome(themeId?: ArenaThemeId): boolean {
  return getComicUniverseForTheme(themeId) !== null;
}

export function isComicVillain(t: TributeState): boolean {
  if (t.comicAlignment) return t.comicAlignment === 'villain';
  return t.morality === 'evil';
}

export function isBloodOathPair(
  a: Pick<TributeState, 'id' | 'bloodOathPartnerId'> | null | undefined,
  b: Pick<TributeState, 'id' | 'bloodOathPartnerId'> | null | undefined
): boolean {
  if (!a || !b || a.id === b.id) return false;
  return a.bloodOathPartnerId === b.id && b.bloodOathPartnerId === a.id;
}

export function getLivingBloodOathPartner(
  state: EngineState,
  t: TributeState
): TributeState | null {
  if (!t.bloodOathPartnerId) return null;
  const partner = state.tributes[t.bloodOathPartnerId];
  if (!partner || !partner.alive) return null;
  if (partner.bloodOathPartnerId !== t.id) return null;
  return partner;
}

export function getLivingBloodOathPartnerOnTeam(
  state: EngineState,
  actor: TributeState,
  teamMembers: TributeState[]
): TributeState | null {
  const partner = getLivingBloodOathPartner(state, actor);
  if (!partner) return null;
  return teamMembers.some((m) => m.id === partner.id && m.alive) ? partner : null;
}

export function hasEvolvingTrait(t: TributeState, trait: EvolvingTraitId): boolean {
  return Boolean(t.evolvingTraits?.includes(trait));
}

export function grantEvolvingTrait(
  t: TributeState,
  trait: EvolvingTraitId
): boolean {
  if (!t.evolvingTraits) t.evolvingTraits = [];
  if (t.evolvingTraits.includes(trait)) return false;
  t.evolvingTraits.push(trait);
  return true;
}

export function formatBloodOathLabel(
  kind?: 'blood_oath' | 'protective_pact' | 'whirlwind_romance'
): string {
  if (kind === 'whirlwind_romance') return 'Whirlwind Romance';
  if (kind === 'protective_pact') return 'Protective Pact';
  return 'Blood Oath';
}

function areRomanticPartnersLocal(
  a: Pick<TributeState, 'id' | 'loverId' | 'loverIds'>,
  b: Pick<TributeState, 'id' | 'loverId' | 'loverIds'>
): boolean {
  if (a.id === b.id) return false;
  return (
    a.loverId === b.id ||
    b.loverId === a.id ||
    Boolean(a.loverIds?.includes(b.id)) ||
    Boolean(b.loverIds?.includes(a.id))
  );
}

export function addVengefulTarget(
  state: EngineState,
  holder: TributeState,
  target: TributeState
): boolean {
  if (!holder || !target || holder.id === target.id) return false;
  const newlyGainedTrait = grantEvolvingTrait(holder, 'vengeful_ruthless');
  if (!holder.vengefulTargets) holder.vengefulTargets = [];
  const existing = holder.vengefulTargets.find((vt) => vt.targetId === target.id);
  if (!existing) {
    let allyIdsAtDeath: string[] | undefined;
    if (!target.alive && target.teamId && state.teams[target.teamId]) {
      allyIdsAtDeath = state.teams[target.teamId].memberIds.filter(
        (id) => id !== target.id && Boolean(state.tributes[id]?.alive)
      );
    }
    holder.vengefulTargets.push({
      targetId: target.id,
      targetName: target.name,
      ...(allyIdsAtDeath ? { allyIdsAtDeath } : {}),
    });
  }
  return newlyGainedTrait;
}

/**
 * Freeze ally lists for any living Vengeful tribute whose vengeance target just died,
 * so the +2 combat bonus persists against those allies from the time of the target's death.
 */
export function freezeVengefulTargetAlliesOnDeath(
  state: EngineState,
  victim: TributeState,
  victimAliveTeammateIdsBeforeDeath: string[]
): void {
  for (const tid of state.tributeOrder) {
    const holder = state.tributes[tid];
    if (!holder || !holder.vengefulTargets || holder.vengefulTargets.length === 0) continue;
    for (const vt of holder.vengefulTargets) {
      if (vt.targetId === victim.id && !vt.allyIdsAtDeath) {
        vt.allyIdsAtDeath = [...victimAliveTeammateIdsBeforeDeath];
      }
    }
  }
}

/**
 * Matchup combat bonus for Vengeful tributes:
 * - +3 vs the tribute they hold the vengeance grudge against
 * - +2 vs that target's current allies (if alive) OR allies at the time of target's death (if dead)
 * - +1 vs any other tribute
 */
export function getVengefulMatchupBonus(
  state: EngineState | null | undefined,
  attacker: TributeState,
  defender: TributeState
): number {
  if (!hasEvolvingTrait(attacker, 'vengeful_ruthless')) return 0;
  const targets = attacker.vengefulTargets ?? [];
  if (targets.some((vt) => vt.targetId === defender.id)) {
    return 3;
  }
  for (const vt of targets) {
    const target = state?.tributes?.[vt.targetId];
    if (target && target.alive) {
      if (target.teamId && defender.teamId && target.teamId === defender.teamId) {
        return 2;
      }
    } else if (vt.allyIdsAtDeath && vt.allyIdsAtDeath.includes(defender.id)) {
      return 2;
    }
  }
  return 1;
}

export interface EarnableTraitMeta {
  id: EvolvingTraitId;
  label: string;
  shortDesc: string;
}

export const ALL_EARNABLE_TRAIT_META: EarnableTraitMeta[] = [
  {
    id: 'battle_hardened',
    label: 'Battle-Hardened',
    shortDesc: '+1 combat score & heightened courage.',
  },
  {
    id: 'vengeful_ruthless',
    label: 'Vengeful',
    shortDesc: '+3 vs vengeance target, +2 vs their allies, +1 vs others.',
  },
  {
    id: 'haunted_by_guilt',
    label: 'Haunted by Guilt',
    shortDesc: '-1 combat score while at 2 or fewer kills.',
  },
  {
    id: 'unbreakable_resolve',
    label: 'Unbreakable Resolve',
    shortDesc: '+1 combat grit after defying near-fatal odds.',
  },
  {
    id: 'cold_blooded',
    label: 'Cold-Blooded',
    shortDesc: '+1 combat vs wounded or outnumbered foes; immune to kill sanity loss; half mercy spotlight; Good allies distrust them.',
  },
  {
    id: 'arena_stalker',
    label: 'Arena Stalker',
    shortDesc: 'Stronger stealth, ambushes, and trap craft/detection; +1.5 combat on opening ambush strikes.',
  },
  {
    id: 'field_medic',
    label: 'Field Medic',
    shortDesc: 'Treated wounds heal faster with half infection risk; may craft bandages while foraging; boosts ally loyalty.',
  },
  {
    id: 'silver_tongued',
    label: 'Silver-Tongued',
    shortDesc: 'Higher persuasion, recruitment, and talk-down odds; harder to betray; allies more likely to side with them in betrayal votes.',
  },
  {
    id: 'capitol_darling',
    label: 'Capitol Darling',
    shortDesc: 'Slightly lower sponsor donation cost; harder to betray; allies more likely to side with them in betrayal votes.',
  },
  {
    id: 'survivors_instinct',
    label: "Survivor's Instinct",
    shortDesc: 'Better flee/escape odds when outnumbered or wounded; sharper trap & hazard spotting.',
  },
  {
    id: 'shieldbearer',
    label: 'Shieldbearer',
    shortDesc: '+1.5 combat when fighting beside a critically injured ally or bonded partner; extra spotlight favor.',
  },
  {
    id: 'heartbroken',
    label: 'Heartbroken',
    shortDesc: 'Permanent -1 Charisma; far less likely to be seduced again; gaining it adds +1 (50% +2) Insanity.',
  },
];

export function formatEvolvingTraitLabel(trait: EvolvingTraitId): string {
  switch (trait) {
    case 'battle_hardened':
      return 'Battle-Hardened';
    case 'vengeful_ruthless':
      return 'Vengeful';
    case 'haunted_by_guilt':
      return 'Haunted by Guilt';
    case 'unbreakable_resolve':
      return 'Unbreakable Resolve';
    case 'cold_blooded':
      return 'Cold-Blooded';
    case 'arena_stalker':
      return 'Arena Stalker';
    case 'field_medic':
      return 'Field Medic';
    case 'silver_tongued':
      return 'Silver-Tongued';
    case 'capitol_darling':
      return 'Capitol Darling';
    case 'survivors_instinct':
      return "Survivor's Instinct";
    case 'shieldbearer':
      return 'Shieldbearer';
    case 'heartbroken':
      return 'Heartbroken';
  }
}

/**
 * Grants the Heartbroken trait when a tribute in a Whirlwind Romance has their partner
 * cheat on them, break up with them, or die. Applies permanent -1 CHA and +1 (50% +2) Insanity.
 */
export function triggerHeartbrokenFromWhirlwindRomance(
  state: EngineState,
  victim: TributeState,
  partner: TributeState,
  cause: 'died' | 'cheated' | 'breakup',
  logs: LogEntry[],
  phaseLabel: string,
  forceWhirlwind = false
): boolean {
  if (!victim || !victim.alive || victim.id === partner.id) return false;
  const wasWhirlwind =
    forceWhirlwind ||
    (victim.bloodOathPartnerId === partner.id &&
      (victim.bloodOathKind === 'whirlwind_romance' ||
        partner.bloodOathKind === 'whirlwind_romance'));
  if (!wasWhirlwind) return false;

  // Clear broken Whirlwind Romance link
  if (victim.bloodOathPartnerId === partner.id) {
    victim.bloodOathPartnerId = null;
    victim.bloodOathKind = undefined;
  }
  if (partner.bloodOathPartnerId === victim.id) {
    partner.bloodOathPartnerId = null;
    partner.bloodOathKind = undefined;
  }

  const newlyGained = grantEvolvingTrait(victim, 'heartbroken');
  if (!newlyGained) return false;

  victim.cha = Math.max(-3, victim.cha - 1);
  const bonusInsanity = rollChance(0.5) ? 1 : 0;
  const insanityDelta = 1 + bonusInsanity;
  const vp = getPronouns(victim);

  const causeText =
    cause === 'died'
      ? `Losing ${vp.poss} Whirlwind Romance partner ${partner.name}`
      : cause === 'cheated'
      ? `${partner.name}'s infidelity shattering their Whirlwind Romance`
      : `${partner.name} breaking off their Whirlwind Romance`;

  logs.push({
    id: nextId('log'),
    category: 'character',
    locationId: victim.location,
    text: `${causeText} leaves ${victim.name} deeply Heartbroken (-1 Charisma, closed off to future seduction, +${insanityDelta} Insanity)!`,
    involvedIds: [victim.id, partner.id],
    orangeEventIds: [victim.id],
  });

  addInsanityPoints(
    state,
    victim,
    insanityDelta,
    `${causeText} overwhelms ${victim.name} with grief`,
    logs,
    phaseLabel
  );
  return true;
}

/**
 * Combat score bonus from Evolving Traits, Blood Oath protective synergy,
 * Shieldbearer ally-protection synergy, and temporary hostage-ambush disadvantage.
 */
export function getDynamicDramaCombatBonus(
  t: TributeState,
  alliesInFight?: TributeState[]
): number {
  let bonus = 0;
  if (hasEvolvingTrait(t, 'battle_hardened')) bonus += 1;
  if (hasEvolvingTrait(t, 'unbreakable_resolve')) bonus += 1;
  if (hasEvolvingTrait(t, 'haunted_by_guilt') && t.kills <= 2) bonus -= 1;
  if (
    t.bloodOathPartnerId &&
    alliesInFight &&
    alliesInFight.some((a) => a.alive && a.id === t.bloodOathPartnerId)
  ) {
    bonus += 2;
  }
  if (
    hasEvolvingTrait(t, 'shieldbearer') &&
    alliesInFight &&
    alliesInFight.some(
      (a) =>
        a.alive &&
        a.id !== t.id &&
        (a.criticalInjuries.length >= 1 ||
          a.id === t.bloodOathPartnerId ||
          areRomanticPartnersLocal(t, a))
    )
  ) {
    bonus += 1.5;
  }
  if (t.ambushCombatPenalty && t.ambushCombatPenalty > 0) {
    bonus -= t.ambushCombatPenalty;
  }
  return bonus;
}

// ============================================================================
// RARE EARNABLE TRAIT UNLOCK HELPERS
// ============================================================================

export function recordBeggingExecution(
  _state: EngineState,
  killer: TributeState,
  victim: TributeState,
  logs: LogEntry[]
): void {
  if (!killer.alive) return;
  killer.executedBeggingCount = (killer.executedBeggingCount ?? 0) + 1;
  if (
    killer.executedBeggingCount >= 2 &&
    !hasEvolvingTrait(killer, 'cold_blooded') &&
    rollChance(0.45)
  ) {
    grantEvolvingTrait(killer, 'cold_blooded');
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: `After executing ${victim.name} without flinching as ${getPronouns(victim).subj} pleaded, ${killer.name}'s heart turns to ice—gaining the Cold-Blooded trait.`,
      involvedIds: [killer.id, victim.id],
    });
  }
}

export function recordBetrayalPersonalKill(
  _state: EngineState,
  killer: TributeState,
  victim: TributeState,
  logs: LogEntry[]
): void {
  if (!killer.alive) return;
  killer.betrayalPersonalKills = (killer.betrayalPersonalKills ?? 0) + 1;
  if (
    killer.betrayalPersonalKills >= 1 &&
    !hasEvolvingTrait(killer, 'cold_blooded') &&
    rollChance(0.32)
  ) {
    grantEvolvingTrait(killer, 'cold_blooded');
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: `Staring calmly over the former ally ${getPronouns(killer).subj} just murdered, ${killer.name} sheds all remorse—gaining the Cold-Blooded trait.`,
      involvedIds: [killer.id, victim.id],
    });
  }
}

export function recordStealthOrTrapKill(
  _state: EngineState,
  killer: TributeState,
  victim: TributeState,
  killerScore: number,
  victimScore: number,
  logs: LogEntry[]
): void {
  if (!killer.alive) return;
  killer.stealthAmbushTrapKills = (killer.stealthAmbushTrapKills ?? 0) + 1;
  if (victimScore > killerScore) {
    killer.stealthKilledStrongerEnemy = true;
  }
  if (
    killer.stealthAmbushTrapKills >= 2 &&
    killer.stealthKilledStrongerEnemy &&
    !hasEvolvingTrait(killer, 'arena_stalker') &&
    rollChance(0.55)
  ) {
    grantEvolvingTrait(killer, 'arena_stalker');
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: `Having felled stronger prey from the shadows, ${killer.name} becomes a phantom of the arena—gaining the Arena Stalker trait!`,
      involvedIds: [killer.id, victim.id],
    });
  }
}

export function recordBandageApplied(
  _state: EngineState,
  healer: TributeState,
  logs: LogEntry[]
): void {
  if (!healer.alive) return;
  healer.bandagesAppliedCount = (healer.bandagesAppliedCount ?? 0) + 1;
  if (
    healer.bandagesAppliedCount >= 3 &&
    !hasEvolvingTrait(healer, 'field_medic') &&
    rollChance(0.45)
  ) {
    grantEvolvingTrait(healer, 'field_medic');
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: `Steady-handed after dressing wounds across the arena, ${healer.name} earns the Field Medic trait—treating wounds faster and preventing infections.`,
      involvedIds: [healer.id],
    });
  }
}

export function recordPersuasionSuccess(
  _state: EngineState,
  actor: TributeState,
  logs?: LogEntry[]
): void {
  if (!actor.alive) return;
  actor.persuasionChecksPassed = (actor.persuasionChecksPassed ?? 0) + 1;
  if (
    actor.persuasionChecksPassed >= 2 &&
    !hasEvolvingTrait(actor, 'silver_tongued') &&
    rollChance(0.32)
  ) {
    grantEvolvingTrait(actor, 'silver_tongued');
    if (logs) {
      logs.push({
        id: nextId('log'),
        category: 'character',
        text: `Effortlessly swaying rivals and allies alike, ${actor.name} earns the Silver-Tongued trait!`,
        involvedIds: [actor.id],
      });
    }
  }
}

export function recordSponsorParachuteReceived(
  state: EngineState,
  recipient: TributeState,
  logs: LogEntry[]
): void {
  if (!recipient.alive) return;
  recipient.sponsorParachutesReceived = (recipient.sponsorParachutesReceived ?? 0) + 1;
  if (
    recipient.sponsorParachutesReceived >= 3 &&
    !hasEvolvingTrait(recipient, 'capitol_darling') &&
    rollChance(0.42)
  ) {
    grantEvolvingTrait(recipient, 'capitol_darling');
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: isCapitolSiegeMode(state)
        ? `Rallied behind by the rebel districts after repeated District 13 supply drops, ${recipient.name} becomes a Rebellion Icon—drawing faster supply drops and fierce loyalty from comrades!`
        : `Adored by the Capitol audience after receiving repeated sponsor gifts, ${recipient.name} becomes a Capitol Darling—drawing cheaper sponsor parachutes and fierce loyalty from allies!`,
      involvedIds: [recipient.id],
      orangeEventIds: [recipient.id],
    });
  }
}

export function recordCleanEscape(
  _state: EngineState,
  escaper: TributeState,
  logs: LogEntry[]
): void {
  if (!escaper.alive) return;
  escaper.cleanEscapesCount = (escaper.cleanEscapesCount ?? 0) + 1;
  if (
    escaper.cleanEscapesCount >= 2 &&
    !hasEvolvingTrait(escaper, 'survivors_instinct') &&
    rollChance(0.45)
  ) {
    grantEvolvingTrait(escaper, 'survivors_instinct');
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: `Slipping away unscathed time and again, ${escaper.name} hones a razor-sharp Survivor's Instinct—spotting traps and escaping danger with uncanny speed.`,
      involvedIds: [escaper.id],
    });
  }
}

export function recordShieldbearerMoment(
  _state: EngineState,
  protector: TributeState,
  protectedAlly: TributeState,
  logs: LogEntry[],
  viaLethalSave = false
): void {
  if (!protector.alive || protector.id === protectedAlly.id) return;
  if (hasEvolvingTrait(protector, 'shieldbearer')) return;
  if (rollChance(viaLethalSave ? 0.55 : 0.28)) {
    grantEvolvingTrait(protector, 'shieldbearer');
    protector.spotlightPopularityBonus = (protector.spotlightPopularityBonus ?? 0) + 2;
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: `Standing firm to shield ${protectedAlly.name} from harm, ${protector.name} earns the Shieldbearer trait (+1.5 combat beside wounded or bonded allies, +2 spotlight popularity)!`,
      involvedIds: [protector.id, protectedAlly.id],
      orangeEventIds: [protector.id],
    });
  }
}

// ============================================================================
// CAPITOL HIGHLIGHT BROADCAST TRACKING (SAME-DAY/NIGHT ONLY, ZERO DUPLICATES)
// ============================================================================

export function recordCycleHighlight(
  state: EngineState,
  record: CycleHighlightRecord
): void {
  if (state.gameOver) return;
  if (!state.broadcastedHighlightKeys) state.broadcastedHighlightKeys = [];
  if (state.broadcastedHighlightKeys.includes(record.key)) return;
  if (!state.currentCycleHighlights) state.currentCycleHighlights = [];
  if (state.currentCycleHighlights.some((h) => h.key === record.key)) return;
  state.currentCycleHighlights.push(record);
}

// ============================================================================
// ANIMAL COMPANION SYSTEM (MULTI-COMPANION, UNIQUE NAMES, FEEDING, COMBAT, HEALING)
// ============================================================================

const TRAIT_COMPANION_NAMES = {
  strongBrave: [
    'Fang', 'Titan', 'Brutus', 'Rex', 'Goliath', 'Fenrir', 'Cerberus', 'Ares',
    'Boulder', 'Grizzly', 'Kodiak', 'Ironjaw', 'Ragnar', 'Bruiser', 'Thor',
    'Juggernaut', 'Rampart', 'Crag', 'Valor', 'Garrick', 'Samson', 'Brawn',
  ],
  agileDex: [
    'Dash', 'Zephyr', 'Bolt', 'Dart', 'Whisper', 'Fleet', 'Flash', 'Strider',
    'Flicker', 'Vixen', 'Viper', 'Comet', 'Breeze', 'Scurry', 'Talon', 'Swoop',
    'Gale', 'Nimble', 'Arrow', 'Swift', 'Sprint', 'Zip',
  ],
  cleverInt: [
    'Sage', 'Cipher', 'Echo', 'Scout', 'Riddle', 'Atlas', 'Merlin', 'Rook',
    'Sherlock', 'Nova', 'Rune', 'Oracle', 'Quill', 'Scribe', 'Vector', 'Compass',
    'Gambit', 'Tactic', 'Beacon', 'Vesper', 'Lumen', 'Solstice',
  ],
  gentleGood: [
    'Clover', 'Sunny', 'Maple', 'Biscuit', 'Willow', 'Daisy', 'Pippin', 'Hazel',
    'Meadow', 'Robin', 'Milo', 'Peach', 'Lucky', 'Barnaby', 'Pepper', 'Teddy',
    'Buttercup', 'Poppy', 'Sprout', 'Honey', 'Acorn', 'Pebble',
  ],
  fierceEvil: [
    'Malice', 'Shade', 'Cinder', 'Ravager', 'Jinx', 'Nyx', 'Bane', 'Scourge',
    'Vex', 'Fangor', 'Grim', 'Nocturne', 'Obsidian', 'Dagger', 'Thorn', 'Razor',
    'Umbra', 'Havoc', 'Dread', 'Crow', 'Venom', 'Wraith',
  ],
  wildNeutral: [
    'Briar', 'Bramble', 'Shadow', 'Ash', 'Flint', 'Moss', 'Cedar', 'Birch',
    'Slate', 'Rusty', 'Jasper', 'Copper', 'Rowan', 'River', 'Storm', 'Dusk',
    'Ember', 'Ridge', 'Timber', 'Canyon', 'Oak', 'Kestrel',
  ],
};

const ALL_FALLBACK_COMPANION_NAMES: string[] = Array.from(
  new Set([
    ...TRAIT_COMPANION_NAMES.strongBrave,
    ...TRAIT_COMPANION_NAMES.agileDex,
    ...TRAIT_COMPANION_NAMES.cleverInt,
    ...TRAIT_COMPANION_NAMES.gentleGood,
    ...TRAIT_COMPANION_NAMES.fierceEvil,
    ...TRAIT_COMPANION_NAMES.wildNeutral,
    'Apollo', 'Athena', 'Bandit', 'Baron', 'Blaze', 'Bruno', 'Cash', 'Chief',
    'Cobalt', 'Diesel', 'Duke', 'Echoes', 'Falcon', 'Finn', 'Freya', 'Ghost',
    'Griffin', 'Gunnar', 'Harley', 'Hunter', 'Indigo', 'Juno', 'Koda', 'Loki',
    'Luna', 'Maverick', 'Moose', 'Nala', 'Odin', 'Onyx', 'Orion', 'Otis',
    'Ranger', 'Rebel', 'Rocky', 'Rocco', 'Sable', 'Sierra', 'Tango', 'Yuki',
  ])
);

interface CompanionTemplateDef {
  species: string;
  needsFood: boolean;
  isMechanical?: boolean;
  nonCombat?: boolean;
  baseCombatScore: number;
  huntingBonus: number;
  attackStyle: CompanionAttackStyle;
  biomeNames: string[];
}

export function isMechanicalCompanion(
  comp: { needsFood?: boolean; isMechanical?: boolean; species?: string } | null | undefined
): boolean {
  if (!comp) return false;
  if (comp.isMechanical === true) return true;
  if (comp.isMechanical === false) return false;
  return /\b(droid|drone|bot|automaton|clockwork|sentinel|exocomp|eyebot|handy|gutsy|animatronic|construct)\b/i.test(
    comp.species ?? ''
  );
}

function inferCompanionAttackStyle(
  species: string,
  mechanical: boolean
): CompanionAttackStyle {
  const sp = species.toLowerCase();
  if (mechanical) {
    if (sp.includes('astromech')) return 'electro_prod';
    if (sp.includes('pit droid')) return 'wrench';
    if (sp.includes('owl') || sp.includes('clockwork')) return 'talon_mech';
    if (sp.includes('sentinel')) return 'beam';
    if (sp.includes('combat') || sp.includes('exocomp') || sp.includes('unsc')) return 'laser';
    return 'shock';
  }
  if (sp.includes('macaw') || sp.includes('heron') || sp.includes('raven') || sp.includes('crow')) return 'beak';
  if (sp.includes('hawk') || sp.includes('eagle') || sp.includes('owl') || sp.includes('falcon')) return 'talon';
  if (sp.includes('bat')) return 'swoop';
  if (sp.includes('salamander')) return 'scorch';
  if (sp.includes('targ') || sp.includes('boar')) return 'tusk';
  if (sp.includes('moa') || sp.includes('stag')) return 'kick';
  if (sp.includes('cat') || sp.includes('badger') || sp.includes('lynx') || sp.includes('panther')) return 'claw';
  return 'bite';
}

function inferBaseCombatScore(species: string, mechanical: boolean): number {
  const sp = species.toLowerCase();
  if (sp.includes('sentinel') || sp.includes('security combat') || sp.includes('massiff') || sp.includes('sehlat') || sp.includes('targ') || sp.includes('husky') || sp.includes('wolf') || sp.includes('war-hound') || sp.includes('dire')) {
    return 5;
  }
  if (sp.includes('hound') || sp.includes('dog') || sp.includes('badger') || sp.includes('salamander') || sp.includes('boar')) {
    return 4;
  }
  if (sp.includes('macaw') || sp.includes('bat') || sp.includes('heron') || sp.includes('pit droid') || sp.includes('raven')) {
    return 2;
  }
  if (mechanical) return 3;
  return 3;
}

export function formatCompanionInjuryLabel(
  comp: { needsFood?: boolean; isMechanical?: boolean; species?: string },
  inj: CompanionInjury
): string {
  const mech = isMechanicalCompanion(comp);
  if (inj.kind === 'infection') {
    return mech ? 'system short-circuit' : 'infected wound';
  }
  const baseLabel = inj.woundType ?? (mech ? 'chassis damage' : 'wound');
  return `${baseLabel}${inj.isBandaged ? (mech ? ' (patched)' : ' (bandaged)') : ''}`;
}

export function normalizeMechanicalDamageDesc(woundDesc: string): string {
  const lower = woundDesc.toLowerCase();
  if (/chassis|servo|conduit|hull|actuator|circuit|plating|emitter|core|optic|frame/.test(lower)) {
    return woundDesc;
  }
  if (/blast|plasma|shrapnel|scorch|burn|laser|beam|shock/.test(lower)) {
    return pickRandom(['scorched chassis breach', 'fused power conduit', 'charred armor plating']);
  }
  if (/blunt|fracture|crush|slam|wrench/.test(lower)) {
    return pickRandom(['dented hull frame', 'bent actuator servo', 'cracked chassis casing']);
  }
  return pickRandom([
    'cracked chassis plating',
    'severed actuator servo',
    'short-circuited stabilizer',
    'ruptured power conduit',
  ]);
}

export function getCompanionAttackFlavor(
  attacker: BondedCompanionState,
  targetIsMechanical: boolean
): {
  flankWound: string;
  clashWound: string;
  compVsCompWound: string;
  flankLead: string;
  clashVerb: string;
  lethalPhrase: string;
} {
  const mech = isMechanicalCompanion(attacker);
  const style = attacker.attackStyle ?? inferCompanionAttackStyle(attacker.species, mech);

  if (mech) {
    switch (style) {
      case 'electro_prod':
        return {
          flankWound: targetIsMechanical ? 'short-circuited stabilizer' : 'arc-shock burn',
          clashWound: targetIsMechanical ? 'fried circuit array' : 'high-voltage scorch',
          compVsCompWound: targetIsMechanical ? 'overloaded power conduit' : 'arc-shock burn',
          flankLead: 'zips in and jabs an electro-shock prod',
          clashVerb: 'discharges a blinding stun-arc into',
          lethalPhrase: 'overloads its electro-shock prod and drops',
        };
      case 'wrench':
        return {
          flankWound: targetIsMechanical ? 'dented hull frame' : 'heavy wrench welt',
          clashWound: targetIsMechanical ? 'bent actuator servo' : 'crushing hydrospanner blow',
          compVsCompWound: targetIsMechanical ? 'cracked chassis casing' : 'blunt wrench welt',
          flankLead: 'darts low and swings a heavy hydrospanner',
          clashVerb: 'hammers a heavy steel wrench into',
          lethalPhrase: 'delivers a crushing hydrospanner strike that drops',
        };
      case 'beam':
        return {
          flankWound: targetIsMechanical ? 'melted armor plating' : 'sentinel beam burn',
          clashWound: targetIsMechanical ? 'seared core housing' : 'searing beam laceration',
          compVsCompWound: targetIsMechanical ? 'melted sensor housing' : 'sentinel beam burn',
          flankLead: 'hovers into flanking position and sweeps a focused beam',
          clashVerb: 'fires a sustained energy beam straight across',
          lethalPhrase: 'locks on with a full-power sentinel beam and obliterates',
        };
      case 'laser':
        return {
          flankWound: targetIsMechanical ? 'scorched chassis breach' : 'precision laser burn',
          clashWound: targetIsMechanical ? 'ruptured power conduit' : 'deep thermal scorch',
          compVsCompWound: targetIsMechanical ? 'scorched hull seam' : 'laser scorch',
          flankLead: 'angles overhead and fires a focused pulse burst',
          clashVerb: 'unleashes rapid defense-laser pulses into',
          lethalPhrase: 'overloads its defense emitter and guns down',
        };
      case 'talon_mech':
        return {
          flankWound: targetIsMechanical ? 'sheared servo linkage' : 'razor brass talon slash',
          clashWound: targetIsMechanical ? 'pried-open hull seam' : 'clockwork talon gash',
          compVsCompWound: targetIsMechanical ? 'sheared brass plating' : 'razor talon gash',
          flankLead: 'stoops silently on brass wings and rakes steel talons',
          clashVerb: 'dives with whirring brass talons into',
          lethalPhrase: 'drives its razor clockwork talons straight down into',
        };
      default:
        return {
          flankWound: targetIsMechanical ? 'short-circuited stabilizer' : 'shock burn',
          clashWound: targetIsMechanical ? 'fused power conduit' : 'arc-lash scorch',
          compVsCompWound: targetIsMechanical ? 'shorted actuator' : 'shock burn',
          flankLead: 'darts in and fires a crackling arc pulse',
          clashVerb: 'arcs a violent electrical surge across',
          lethalPhrase: 'overloads its arc emitters and brings down',
        };
    }
  }

  switch (style) {
    case 'beak':
      return {
        flankWound: targetIsMechanical ? 'cracked optic lens' : 'sharp beak puncture',
        clashWound: targetIsMechanical ? 'torn sensor wiring' : 'frenzied beak laceration',
        compVsCompWound: targetIsMechanical ? 'shattered optic lens' : 'beak puncture',
        flankLead: 'swoops in and strikes with its razor beak',
        clashVerb: 'dives head-on and rips with its sharp beak across',
        lethalPhrase: 'stoops from above with lethal accuracy and brings down',
      };
    case 'talon':
      return {
        flankWound: targetIsMechanical ? 'ripped wiring harness' : 'deep talon rake',
        clashWound: targetIsMechanical ? 'gouged armor plating' : 'vicious talon gash',
        compVsCompWound: targetIsMechanical ? 'sheared sensor cable' : 'talon gash',
        flankLead: 'dives from above and rakes with curved talons',
        clashVerb: 'crashes down talons-first onto',
        lethalPhrase: 'stoops like a thunderbolt and brings down',
      };
    case 'swoop':
      return {
        flankWound: targetIsMechanical ? 'snapped aerial antenna' : 'razor wing-claw nick',
        clashWound: targetIsMechanical ? 'scratched sensor dome' : 'frenzied bite and scratch',
        compVsCompWound: targetIsMechanical ? 'damaged optic sensor' : 'sharp bite',
        flankLead: 'flitters through the shadows and darts in',
        clashVerb: 'screeches and harries',
        lethalPhrase: 'flanks in a blinding dive and brings down',
      };
    case 'scorch':
      return {
        flankWound: targetIsMechanical ? 'melted sensor housing' : 'searing ember burn',
        clashWound: targetIsMechanical ? 'fused chassis seam' : 'blistering cinder bite',
        compVsCompWound: targetIsMechanical ? 'melted plating' : 'searing ember burn',
        flankLead: 'skitters forward and spits a gout of hot embers',
        clashVerb: 'lunges in a flash of white-hot sparks at',
        lethalPhrase: 'engulfs its foe in blistering embers and brings down',
      };
    case 'tusk':
      return {
        flankWound: targetIsMechanical ? 'dented hull frame' : 'jagged tusk gore',
        clashWound: targetIsMechanical ? 'cracked chassis casing' : 'brutal tusk gash',
        compVsCompWound: targetIsMechanical ? 'crushed frame strut' : 'tusk gore',
        flankLead: 'charges past the guard and hooks with heavy tusks',
        clashVerb: 'rams headlong with curling tusks into',
        lethalPhrase: 'charges with devastating force and gores',
      };
    case 'kick':
      return {
        flankWound: targetIsMechanical ? 'bent actuator servo' : 'heavy talon kick bruise',
        clashWound: targetIsMechanical ? 'cracked chassis casing' : 'crushing clawed kick',
        compVsCompWound: targetIsMechanical ? 'dented hull frame' : 'clawed kick wound',
        flankLead: 'sprints in and lashes out with a powerful kick',
        clashVerb: 'slams a thunderous clawed kick into',
        lethalPhrase: 'drives a crushing kick straight into',
      };
    case 'claw':
      return {
        flankWound: targetIsMechanical ? 'ripped wiring harness' : 'deep claw slash',
        clashWound: targetIsMechanical ? 'gouged chassis plating' : 'vicious claw maul',
        compVsCompWound: targetIsMechanical ? 'torn actuator cable' : 'claw wound',
        flankLead: 'springs past the guard with unsheathed claws',
        clashVerb: 'leaps head-on and rakes vicious claws across',
        lethalPhrase: 'pounces in a blur of fangs and claws and brings down',
      };
    default: // 'bite'
      return {
        flankWound: targetIsMechanical ? 'crushed servo cable' : 'deep bite',
        clashWound: targetIsMechanical ? 'chewed actuator housing' : 'vicious maul wound',
        compVsCompWound: targetIsMechanical ? 'crushed hull casing' : 'deep bite wound',
        flankLead: 'darts past the guard and clamps down with its jaws',
        clashVerb: 'lunges head-on and clamps its jaws onto',
        lethalPhrase: 'lunges fiercely with snapping jaws and brings down',
      };
  }
}

function getBiomeCompanionTemplate(
  themeId: ArenaThemeId | undefined,
  excludedShrekSidekicks?: Set<ShrekSidekickName>
): CompanionTemplateDef {
  const id = String(themeId ?? '');
  if (id === 'arctic_station') {
    return {
      species: 'sled-kennel husky',
      needsFood: true,
      baseCombatScore: 5,
      huntingBonus: 0.28,
      attackStyle: 'bite',
      biomeNames: ['Jed', 'Mac', 'Copper', 'Frost', 'Kodiak', 'Nanook', 'Yukon', 'Sled', 'Boreal', 'Balto', 'Togo', 'Rime'],
    };
  }
  if (id === 'tundra') {
    const r = Math.random();
    if (r < 0.36) {
      return {
        species: 'snow fox',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Frost', 'Drift', 'Wisp', 'Rime', 'Glacier', 'Tundra', 'Boreal', 'Flurry'],
      };
    }
    if (r < 0.68) {
      return {
        species: 'snowy owl',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.26,
        attackStyle: 'talon',
        biomeNames: ['Boreas', 'Hedwig', 'Sleet', 'Aurora', 'Icicle', 'Permafrost', 'Plume', 'Vesper'],
      };
    }
    return {
      species: 'arctic wolf',
      needsFood: true,
      baseCombatScore: 5,
      huntingBonus: 0.28,
      attackStyle: 'bite',
      biomeNames: ['Blizzard', 'Yukon', 'Fang', 'Nanook', 'Whitefang', 'Glacier', 'Fenrir', 'Rime'],
    };
  }
  if (/arctic|north_pole|glacier|ice/.test(id)) {
    return {
      species: 'snow fox',
      needsFood: true,
      baseCombatScore: 3,
      huntingBonus: 0.26,
      attackStyle: 'bite',
      biomeNames: ['Frost', 'Drift', 'Wisp', 'Rime', 'Glacier', 'Tundra', 'Boreal', 'Flurry', 'Blizzard', 'Snowy', 'Permafrost', 'Sleet'],
    };
  }
  if (id === 'star_wars_tatooine') {
    const roll = Math.random();
    if (roll < 0.32) {
      return {
        species: 'Astromech Droid',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 3,
        huntingBonus: 0.24,
        attackStyle: 'electro_prod',
        biomeNames: ['R2-D9', 'R5-K4', 'BB-7', 'C1-10P', 'R4-P8', 'R3-T2', 'T3-M6', 'R2-Q5', 'BB-9X', 'R6-V1'],
      };
    }
    if (roll < 0.56) {
      return {
        species: 'BD-Series Explorer Droid',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 3,
        huntingBonus: 0.28,
        attackStyle: 'shock',
        biomeNames: ['BD-1', 'BD-7', 'BD-9', 'BD-3X', 'BD-42', 'BD-88', 'BD-5', 'BD-09'],
      };
    }
    if (roll < 0.72) {
      return {
        species: 'Pit Droid',
        needsFood: false,
        isMechanical: true,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.24,
        attackStyle: 'wrench',
        biomeNames: ['DUM-4', 'WAC-7', 'Gonk-9', 'IG-8', 'K-2S', 'PZ-4', 'L3-R', 'WED-15', 'AP-5'],
      };
    }
    if (roll < 0.88) {
      return {
        species: 'Massiff Hound',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Dune', 'Krayt', 'Tusken', 'Fang', 'Jundland', 'Bantha', 'Gaffi', 'Sandspur', 'Rancor', 'Carkoon'],
      };
    }
    return {
      species: 'Loth-Cat',
      needsFood: true,
      baseCombatScore: 3,
      huntingBonus: 0.26,
      attackStyle: 'claw',
      biomeNames: ['Tooka', 'Lothal', 'Kyber', 'Suns', 'Ezra', 'Ahsoka', 'Porg', 'Mynock', 'Sabine', 'Twin-Sun'],
    };
  }
  if (id === 'halo_ring') {
    const roll = Math.random();
    if (roll < 0.45) {
      return {
        species: 'UNSC recon drone',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 3,
        huntingBonus: 0.24,
        attackStyle: 'laser',
        biomeNames: ['ECHO-7', 'PIP-9', 'VERGIL-3', 'FOE-4', 'OPTIC-2', 'VALKYRIE-1', 'RECON-6', 'CHIP-8', 'K-90', 'PULSE-2'],
      };
    }
    if (roll < 0.78) {
      return {
        species: 'Forerunner sentinel drone',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 5,
        huntingBonus: 0.24,
        attackStyle: 'beam',
        biomeNames: ['049-SPARK', '343-MOTE', '2401-BIT', 'Aegis-7', 'Lumen-4', 'Monitor-9', 'Glyph-3', 'Index-5', 'Halo-2', 'Relay-8'],
      };
    }
    return {
      species: 'Reach moa scout',
      needsFood: true,
      baseCombatScore: 3,
      huntingBonus: 0.24,
      attackStyle: 'kick',
      biomeNames: ['Noble', 'Visegrad', 'Reach', 'Strider', 'Dusty', 'Kestrel', 'Jumper', 'Sprint', 'Ridge', 'Plume'],
    };
  }
  if (id === 'star_trek_enterprise') {
    const roll = Math.random();
    if (roll < 0.45) {
      return {
        species: 'Exocomp utility drone',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 3,
        huntingBonus: 0.24,
        attackStyle: 'laser',
        biomeNames: ['Peanut-7', 'Exo-4', 'Data-Bit', 'Tri-9', 'Nano-2', 'Isolinear', 'Pulse-6', 'Warp-3', 'Beacon-5', 'Chip-11'],
      };
    }
    if (roll < 0.75) {
      return {
        species: 'Vulcan sehlat hound',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['I-Chaya', 'ShiKahr', 'T-Pol', 'Sarek', 'Forge', 'Surak', 'Lirpa', 'Vulcan', 'Fang', 'Tiberius'],
      };
    }
    return {
      species: 'Klingon targ',
      needsFood: true,
      baseCombatScore: 5,
      huntingBonus: 0.26,
      attackStyle: 'tusk',
      biomeNames: ['Gowron', 'QoNos', 'Batleth', 'Kahless', 'Worf', 'Targor', 'Martok', 'Barge', 'Gagh', 'Honor'],
    };
  }
  if (id === 'shreks_swamp') {
    const shrekTemplates: Array<{ kind: ShrekSidekickName; weight: number; def: CompanionTemplateDef }> = [
      {
        kind: 'Donkey',
        weight: 26,
        def: {
          species: 'talking swamp donkey',
          needsFood: true,
          baseCombatScore: 3,
          huntingBonus: 0.26,
          attackStyle: 'kick',
          biomeNames: ['Donkey', 'Waffles', 'Parfait', 'Noble Steed'],
        },
      },
      {
        kind: 'Puss in Boots',
        weight: 24,
        def: {
          species: 'swashbuckler cat',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.28,
          attackStyle: 'claw',
          biomeNames: ['Puss in Boots', 'El Gato', 'Softpaws', 'Swashbuckler'],
        },
      },
      {
        kind: 'Gingy',
        weight: 18,
        def: {
          species: 'gingerbread scout',
          needsFood: false,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.28,
          attackStyle: 'kick',
          biomeNames: ['Gingy', 'Gumdrop', 'Drury', 'Crumb'],
        },
      },
      {
        kind: 'Big Bad Wolf',
        weight: 14,
        def: {
          species: 'fairytale wolf',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.28,
          attackStyle: 'bite',
          biomeNames: ['Big Bad Wolf', 'Granny', 'Lupin', 'Nightcap'],
        },
      },
      {
        kind: 'Three Blind Mice',
        weight: 10,
        def: {
          species: 'trio of blind mice',
          needsFood: false,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.26,
          attackStyle: 'bite',
          biomeNames: ['Three Blind Mice', 'Pip & Squeak', 'Whiskers Trio', 'Cheddar Crew'],
        },
      },
      {
        kind: 'Dronkey Pup',
        weight: 8,
        def: {
          species: 'Dronkey pup',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.26,
          attackStyle: 'scorch',
          biomeNames: ['Bananas', 'Coco', 'Peanut', 'Debbie', 'Parfait', 'Eclair', 'Cinder-Hoof'],
        },
      },
    ];
    const pool =
      excludedShrekSidekicks && excludedShrekSidekicks.size > 0
        ? shrekTemplates.filter((entry) => !excludedShrekSidekicks.has(entry.kind))
        : shrekTemplates;
    const activePool = pool.length > 0 ? pool : shrekTemplates;
    const totalW = activePool.reduce((sum, entry) => sum + entry.weight, 0);
    let r = Math.random() * totalW;
    for (const entry of activePool) {
      r -= entry.weight;
      if (r <= 0) return entry.def;
    }
    return activePool[0].def;
  }
  if (id === 'mortal_kombat_outworld') {
    const r = Math.random();
    if (r < 0.22) {
      return {
        species: "Nightwolf's emerald spirit wolf",
        needsFood: false,
        baseCombatScore: 6,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Kiba', 'Matoka', 'Spiritfang', 'Ghost-Howl', 'Tala', 'Ancestral'],
      };
    }
    if (r < 0.44) {
      return {
        species: 'armored Outworld war-hound',
        needsFood: true,
        baseCombatScore: 6,
        huntingBonus: 0.26,
        attackStyle: 'bite',
        biomeNames: ['Kahn-Fang', 'Koliseum', 'Tarkata', 'Bloodjaw', 'Shokan', 'War-Maw'],
      };
    }
    if (r < 0.60) {
      return {
        species: "Onaga's mini-dragon hatchling",
        needsFood: true,
        baseCombatScore: 7,
        huntingBonus: 0.26,
        attackStyle: 'scorch',
        biomeNames: ['Onaga', 'Caro', 'Orin', 'Cinder-Kahn', 'Draco', 'Ember-King'],
      };
    }
    if (r < 0.76) {
      return {
        species: 'Cyber Lin Kuei recon drone',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 5,
        huntingBonus: 0.24,
        attackStyle: 'laser',
        biomeNames: ['LK-9T9', 'LK-4D4', 'LK-7T2', 'Triborg-Mini', 'Frost-Eye', 'Cyber-Scout'],
      };
    }
    if (r < 0.90) {
      return {
        species: 'tamed Zaterran stalker-lizard',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Syzoth', 'Khameleon', 'Acid-Scale', 'Zaterra', 'Viper-Tongue', 'Raptor'],
      };
    }
    return {
      species: 'Netherrealm shadow-crow',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.28,
      attackStyle: 'claw',
      biomeNames: ['Bi-Han', 'Saibot', 'Cinderwing', 'Ash-Beak', 'Noob', 'Raven-Pit'],
    };
  }
  if (id === 'matrix_construct') {
    const r = Math.random();
    if (r < 0.30) {
      return {
        species: 'déjà vu black cat',
        needsFood: false,
        baseCombatScore: 3,
        huntingBonus: 0.32,
        attackStyle: 'claw',
        biomeNames: ['Déjà Vu', 'Glitch', 'Sati-Cat', 'Oracle’s Stray', 'Double-Take'],
      };
    }
    if (r < 0.58) {
      return {
        species: 'white-rabbit glitch-guide',
        needsFood: false,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.36,
        attackStyle: 'bite',
        biomeNames: ['White Rabbit', 'Follow-Me', 'Switch-Bit', 'Trace-01', 'Knock-Knock'],
      };
    }
    if (r < 0.82) {
      return {
        species: 'Exile program hound',
        needsFood: false,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Seraph-Hound', 'Merovingian Mastiff', 'Château Fang', 'Bouncer', 'Phantom-Cur'],
      };
    }
    return {
      species: 'rooftop code-raven',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.32,
      attackStyle: 'swoop',
      biomeNames: ['Morpheus-Wing', 'Zero-One', 'Watch-Code', 'Neo-Crow', 'Hardline-Jay'],
    };
  }
  if (id === 'dune_arrakis') {
    const r = Math.random();
    if (r < 0.36) {
      return {
        species: 'Muad’Dib kangaroo mouse',
        needsFood: false,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.36,
        attackStyle: 'bite',
        biomeNames: ['Muad’Dib', 'Usul', 'Little Maker', 'Dune-Shadow', 'Sietch-Hopper'],
      };
    }
    if (r < 0.70) {
      return {
        species: 'Arrakeen hunting falcon',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.34,
        attackStyle: 'swoop',
        biomeNames: ['Caladan', 'Wind-Rider', 'Kynes-Eye', 'Sietch-Wing', 'Gurney-Talon'],
      };
    }
    return {
      species: 'Sietch desert watch-hound',
      needsFood: true,
      baseCombatScore: 5,
      huntingBonus: 0.28,
      attackStyle: 'bite',
      biomeNames: ['Fedaykin', 'Stilgar-Fang', 'Erg-Hound', 'Tabr-Guard', 'Chani-Watch'],
    };
  }
  if (id === 'fallout_wasteland') {
    const r = Math.random();
    if (r < 0.42) {
      return {
        species: 'battle-scarred wasteland German Shepherd',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.36,
        attackStyle: 'bite',
        biomeNames: ['Dogmeat', 'Rex', 'Cheyenne', 'Vault-Hound', 'Red Rocket'],
      };
    }
    if (r < 0.72) {
      return {
        species: 'repaired Enclave Reconnaissance Eyebot',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 4,
        huntingBonus: 0.34,
        attackStyle: 'laser',
        biomeNames: ['ED-E', 'ED-E Mk.II', 'Eyebot-7', 'Sputnik-101', 'Pip-Drone'],
      };
    }
    return {
      species: 'pre-war Mister Handy / Gutsy hover-robot',
      needsFood: false,
      isMechanical: true,
      baseCombatScore: 5,
      huntingBonus: 0.28,
      attackStyle: 'shock',
      biomeNames: ['Codsworth', 'Mister Gutsy', 'Sergeant RL-3', 'Curie-Bot', 'Wadsworth'],
    };
  }
  if (id === 'springfield') {
    const r = Math.random();
    if (r < 0.24) {
      return {
        species: 'lanky Springfield greyhound',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.30,
        attackStyle: 'bite',
        biomeNames: ["Santa's Little Helper", 'Santos L. Halper', 'Laddie', 'Evergreen Hound'],
      };
    }
    if (r < 0.46) {
      return {
        species: 'scrappy Evergreen Terrace alley cat',
        needsFood: true,
        baseCombatScore: 2,
        huntingBonus: 0.30,
        attackStyle: 'claw',
        biomeNames: ['Snowball II', 'Snowball V', 'Coltrane', 'Scratchy Jr.'],
      };
    }
    if (r < 0.66) {
      return {
        species: 'cape-wearing Springfield pig',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.28,
        attackStyle: 'tusk',
        biomeNames: ['Spider-Pig', 'Plopper', 'Harry Plopper', 'Truffle-Snout'],
      };
    }
    if (r < 0.80) {
      return {
        species: 'clever helper monkey',
        needsFood: true,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.32,
        attackStyle: 'claw',
        biomeNames: ['Mojo', 'Mr. Teeny', 'Bobo-Chimp', 'Krusty-Chimp'],
      };
    }
    if (r < 0.92) {
      return {
        species: 'Itchy-Bot animatronic',
        needsFood: false,
        isMechanical: true,
        baseCombatScore: 5,
        huntingBonus: 0.24,
        attackStyle: 'laser',
        biomeNames: ['Itchy-Bot 9000', 'Scratchy-Unit', 'Frink-Tron', 'Bort-Droid'],
      };
    }
    return {
      species: 'stomping Springfield circus elephant',
      needsFood: true,
      baseCombatScore: 8,
      huntingBonus: 0.26,
      attackStyle: 'tusk',
      biomeNames: ['Stampy', 'KBBL-Tusk', 'Big-Stomp', 'Trunk-Crusher'],
    };
  }
  if (id === 'batman_gotham') {
    const r = Math.random();
    if (r < 0.44) {
      return {
        species: 'Ace Bat-Hound',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Ace', 'Titus', 'Gotham', 'Shadow', 'Wayne', 'Knight', 'Sentinel', 'Bane-Bane'],
      };
    }
    if (r < 0.72) {
      return {
        species: 'Gotham gargoyle raven',
        needsFood: false,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.28,
        attackStyle: 'beak',
        biomeNames: ['Nevermore', 'Gargoyle', 'Belfry', 'Narrows', 'Arkham', 'Cowl', 'Nocturne', 'Vesper'],
      };
    }
    return {
      species: 'WayneTech Bat-Drone',
      needsFood: false,
      isMechanical: true,
      baseCombatScore: 4,
      huntingBonus: 0.24,
      attackStyle: 'shock',
      biomeNames: ['BAT-01', 'ORACLE-4', 'NIGHTWING-7', 'WAYNE-9', 'SONAR-3', 'SPECTER-6', 'LUCIUS-2'],
    };
  }
  if (id === 'godzilla_tokyo') {
    const r = Math.random();
    if (r < 0.42) {
      return {
        species: 'Shiba Inu',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.26,
        attackStyle: 'bite',
        biomeNames: ['Hachi', 'Kuro', 'Mochi', 'Sora', 'Haru', 'Kibo', 'Kenji', 'Yuzu', 'Ren', 'Taro'],
      };
    }
    if (r < 0.72) {
      return {
        species: 'Mothra fairy moth',
        needsFood: false,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.30,
        attackStyle: 'swoop',
        biomeNames: ['Mosura', 'Shobijin', 'Infant-Isle', 'Silkwind', 'Lumen', 'Cosmos', 'Aurelia', 'Zephyr'],
      };
    }
    return {
      species: 'JSDF recon drone',
      needsFood: false,
      isMechanical: true,
      baseCombatScore: 4,
      huntingBonus: 0.24,
      attackStyle: 'laser',
      biomeNames: ['KIRYU-1', 'G-FORCE-7', 'SUPERX-3', 'MASER-9', 'TOKYO-4', 'RADAR-6', 'SHINJUKU-2'],
    };
  }
  if (id === 'xmen_mansion') {
    return Math.random() < 0.65
      ? {
          species: 'Lockheed space dragon',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.26,
          attackStyle: 'scorch',
          biomeNames: ['Lockheed', 'Ember', 'Krakoa', 'Kitty-Wing', 'Spark', 'Xavier-Flame', 'Shiar', 'Brimstone'],
        }
      : {
          species: 'Krakoan timber wolf',
          needsFood: true,
          baseCombatScore: 4,
          huntingBonus: 0.28,
          attackStyle: 'bite',
          biomeNames: ['Logan', 'Rahne', 'Fenris', 'Grove', 'Fang', 'Alkali', 'Cerebro', 'Wolverine'],
        };
  }
  if (id === 'marvel_universe') {
    const r = Math.random();
    if (r < 0.36) {
      return {
        species: 'telepathic spacedog',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.26,
        attackStyle: 'bite',
        biomeNames: ['Cosmo', 'Knowhere', 'Laika', 'Comet', 'Star-Pup', 'Nova', 'Orbit'],
      };
    }
    if (r < 0.70) {
      return {
        species: 'Pizza Dog retriever',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Lucky', 'Arrow', 'Clint', 'Bishop', 'Brooklyn', 'Barton', 'Slice'],
      };
    }
    return {
      species: 'teleporting bulldog pup',
      needsFood: true,
      baseCombatScore: 5,
      huntingBonus: 0.26,
      attackStyle: 'bite',
      biomeNames: ['Lockjaw', 'Attilan', 'Terrigen', 'Blink', 'Bifrost', 'Rumble', 'Jaws'],
    };
  }
  if (id === 'green_lantern_oa') {
    const r = Math.random();
    if (r < 0.34) {
      return {
        species: 'Lantern Corps squirrel',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.26,
        attackStyle: 'laser',
        biomeNames: ["Ch'p", 'BdG', 'H-lven', 'Acorn', 'Will-Spark', 'Emerald', 'Oa-Scout'],
      };
    }
    if (r < 0.66) {
      return {
        species: 'Red-Rage cat',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.24,
        attackStyle: 'scorch',
        biomeNames: ['Dex-Starr', 'Atrocitus', 'Ysmault', 'Fury', 'Crimson', 'Bleez', 'Rage-Claw'],
      };
    }
    return {
      species: 'hard-light construct hound',
      needsFood: false,
      isMechanical: true,
      baseCombatScore: 5,
      huntingBonus: 0.24,
      attackStyle: 'beam',
      biomeNames: ['WILL-01', 'PRISM-7', 'OA-HOUND', 'SECTOR-2814', 'ION-4', 'AURA-9', 'CONSTRUCT-3'],
    };
  }
  if (id === 'mad_max') {
    return Math.random() < 0.65
      ? {
          species: 'Blue Heeler road dog',
          needsFood: true,
          baseCombatScore: 4,
          huntingBonus: 0.28,
          attackStyle: 'bite',
          biomeNames: ['Dog', 'Dinki-Di', 'Rusty', 'Diesel', 'Nitro', 'Chrome', 'V8', 'Red', 'Outback', 'Scrounger'],
        }
      : {
          species: 'wasteland scrap-hawk',
          needsFood: true,
          baseCombatScore: 3,
          huntingBonus: 0.28,
          attackStyle: 'talon',
          biomeNames: ['Raptor-V8', 'Buzzard', 'Talon', 'Sirocco', 'Guzzoline', 'Citadel', 'Screech', 'Ashwing'],
        };
  }
  if (id === 'desert') {
    const r = Math.random();
    if (r < 0.36) {
      return {
        species: 'fennec scout',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.26,
        attackStyle: 'bite',
        biomeNames: ['Dune', 'Sirocco', 'Amber', 'Mirage', 'Sahara', 'Ochre', 'Khamseen', 'Dusty'],
      };
    }
    if (r < 0.70) {
      return {
        species: 'dune jackal',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Anubis', 'Jackal', 'Sunburst', 'Canyon', 'Sandstorm', 'Redrock', 'Coyote', 'Oasis'],
      };
    }
    return {
      species: 'desert falcon',
      needsFood: true,
      baseCombatScore: 3,
      huntingBonus: 0.28,
      attackStyle: 'talon',
      biomeNames: ['Horus', 'Peregrine', 'Alkali', 'Gorge', 'Kestrel', 'Solaris', 'Mesa', 'Talon'],
    };
  }
  if (/dune|egypt|oasis|canyon|wild_west/.test(id)) {
    return {
      species: 'fennec scout',
      needsFood: true,
      baseCombatScore: 3,
      huntingBonus: 0.26,
      attackStyle: 'bite',
      biomeNames: ['Dune', 'Sirocco', 'Amber', 'Mirage', 'Sahara', 'Ochre', 'Khamseen', 'Dusty', 'Oasis', 'Sunburst', 'Sandstorm', 'Jackal'],
    };
  }
  if (id === 'jungle') {
    const r = Math.random();
    if (r < 0.35) {
      return {
        species: 'bright-plumed macaw',
        needsFood: false,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.26,
        attackStyle: 'beak',
        biomeNames: ['Squall', 'Mango', 'Coral', 'Riptide', 'Tropic', 'Calypso', 'Papaya', 'Saffron'],
      };
    }
    if (r < 0.70) {
      return {
        species: 'jaguar cub',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'claw',
        biomeNames: ['Balam', 'Ocelot', 'Panther', 'Shadow', 'Canopy', 'Tezca', 'Prowler', 'Jade'],
      };
    }
    return {
      species: 'capuchin monkey',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.32,
      attackStyle: 'claw',
      biomeNames: ['Bongo', 'Chatter', 'Treetop', 'Liana', 'Piko', 'Rico', 'Zuzu', 'Kiki'],
    };
  }
  if (id === 'tropical_island') {
    const r = Math.random();
    if (r < 0.40) {
      return {
        species: 'reef hawk',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.28,
        attackStyle: 'talon',
        biomeNames: ['Kestrel', 'Riptide', 'Atoll', 'Monsoon', 'Lagoon', 'Osprey', 'Tradewind', 'Coral'],
      };
    }
    if (r < 0.75) {
      return {
        species: 'island boar',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.26,
        attackStyle: 'tusk',
        biomeNames: ['Tusk', 'Koa', 'Bristle', 'Pua', 'Taro', 'Caldera', 'Bramble', 'Surf'],
      };
    }
    return {
      species: 'bright-plumed macaw',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.26,
      attackStyle: 'beak',
      biomeNames: ['Mango', 'Calypso', 'Papaya', 'Saffron', 'Breezy', 'Squall', 'Hibiscus', 'Tropic'],
    };
  }
  if (/pirate|island|archipelago/.test(id)) {
    return {
      species: 'bright-plumed macaw',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.26,
      attackStyle: 'beak',
      biomeNames: ['Squall', 'Mango', 'Kestrel', 'Coral', 'Riptide', 'Lagoon', 'Tropic', 'Calypso', 'Breezy', 'Papaya', 'Monsoon', 'Saffron'],
    };
  }
  if (id === 'ruins') {
    return Math.random() < 0.62
      ? {
          species: 'stray German Shepherd',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.28,
          attackStyle: 'bite',
          biomeNames: ['Rex', 'Shep', 'Rubble', 'Scout', 'Diesel', 'Sarge', 'Metro', 'Ashes'],
        }
      : {
          species: 'gutter crow',
          needsFood: false,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.28,
          attackStyle: 'beak',
          biomeNames: ['Cinder', 'Pigeon', 'Alley', 'Rook', 'Iron', 'Soot', 'Gutter', 'Vesper'],
        };
  }
  if (id === 'classic') {
    const r = Math.random();
    if (r < 0.42) {
      return {
        species: 'wild arena hound',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.26,
        attackStyle: 'bite',
        biomeNames: ['Bramble', 'Briar', 'Hunter', 'Scout', 'Meadow', 'Pine', 'Creek', 'Tracker'],
      };
    }
    if (r < 0.72) {
      return {
        species: 'mockingjay scout',
        needsFood: false,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.28,
        attackStyle: 'beak',
        biomeNames: ['Rue-Song', 'Trill', 'Whistle', 'Pinion', 'Meadowlark', 'Echo', 'Quill', 'Plume'],
      };
    }
    return {
      species: 'wild bobcat',
      needsFood: true,
      baseCombatScore: 3,
      huntingBonus: 0.28,
      attackStyle: 'claw',
      biomeNames: ['Lynx', 'Thicket', 'Claw', 'Amber', 'Prowl', 'Timber', 'Bramble', 'Cinder'],
    };
  }
  if (/cyber|orbital|matrix|sci_fi|machine|space/.test(id)) {
    const heavy = Math.random() < 0.35;
    return heavy
      ? {
          species: 'security combat drone',
          needsFood: false,
          isMechanical: true,
          baseCombatScore: 5,
          huntingBonus: 0.24,
          attackStyle: 'laser',
          biomeNames: ['AEGIS-4', 'VANGUARD-2', 'STRIKER-9', 'HEX-7', 'TITAN-3', 'KESTREL-8', 'WARDEN-5', 'APEX-6'],
        }
      : {
          species: 'recon droid',
          needsFood: false,
          isMechanical: true,
          baseCombatScore: 3,
          huntingBonus: 0.24,
          attackStyle: 'shock',
          biomeNames: ['Bit-7', 'Pip-9', 'Spark', 'BEEP-4', 'K-90', 'Nano', 'Bolt-3', 'Glitch', 'Byte', 'Gizmo', 'Pulse-2', 'Servo', 'Chip-8', 'Zed-5'],
        };
  }
  if (id === 'lotr_rivendell' || id === 'lotr_erebor') {
    return Math.random() < 0.58
      ? {
          species: 'Great Eagle fledgling',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.28,
          attackStyle: 'talon',
          biomeNames: ['Gwaihir', 'Landroval', 'Meneldor', 'Thorondor', 'Windlord', 'Aerie', 'Peakwing'],
        }
      : {
          species: 'Erebor raven',
          needsFood: false,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.28,
          attackStyle: 'beak',
          biomeNames: ['Roac', 'Carc', 'Corvus', 'Misty', 'Raven', 'Thrain', 'Durin'],
        };
  }
  if (id === 'lotr_edoras' || id === 'lotr_helms_deep') {
    return Math.random() < 0.55
      ? {
          species: 'Mearas steed',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.26,
          attackStyle: 'kick',
          biomeNames: ['Shadowfax', 'Brego', 'Hasufel', 'Arod', 'Snowmane', 'Firefoot', 'Felarof'],
        }
      : {
          species: 'war-hound of Rohan',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.28,
          attackStyle: 'bite',
          biomeNames: ['Huan', 'Fang', 'Aldor', 'Eorl', 'Westfold', 'Helm', 'Strider'],
        };
  }
  if (id === 'lotr_shire') {
    return Math.random() < 0.52
      ? {
          species: 'Shire pony',
          needsFood: true,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.28,
          attackStyle: 'kick',
          biomeNames: ['Bill', 'Fatty Lumpkin', 'Stybba', 'Bree', 'Clover', 'Brandy', 'Barley'],
        }
      : {
          species: 'Shire farm hound',
          needsFood: true,
          baseCombatScore: 4,
          huntingBonus: 0.28,
          attackStyle: 'bite',
          biomeNames: ['Grip', 'Fang', 'Wolf', 'Maggot', 'Gamgee', 'Baggins', 'Tuck'],
        };
  }
  if (id === 'lotr_lothlorien' || id === 'lotr_mirkwood') {
    return Math.random() < 0.55
      ? {
          species: 'Mirkwood owl',
          needsFood: false,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.30,
          attackStyle: 'talon',
          biomeNames: ['Silvan', 'Mallorn', 'Starlight', 'Thranduil', 'Loth', 'Glade', 'Tauriel'],
        }
      : {
          species: 'white woodland stag',
          needsFood: true,
          baseCombatScore: 4,
          huntingBonus: 0.26,
          attackStyle: 'tusk',
          biomeNames: ['Orome', 'Hart', 'Silverhorn', 'Lorian', 'Galad', 'Greenleaf', 'Bough'],
        };
  }
  if (id === 'lotr_mordor' || id === 'lotr_isengard') {
    return Math.random() < 0.65
      ? {
          species: 'Warg pup',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.26,
          attackStyle: 'bite',
          biomeNames: ['Sharku', 'Snaga', 'Ashfang', 'Gorgoroth', 'Orthanc', 'Grishnakh', 'Cindermaw'],
        }
      : {
          species: 'Crebain spy crow',
          needsFood: false,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.28,
          attackStyle: 'beak',
          biomeNames: ['Crebain', 'Dunland', 'Saruman', 'Morgul', 'Shadowwing', 'Obsidian'],
        };
  }
  if (/helms_deep|minas_tirith|mordor|moria|shire|lotr|middle_earth|isengard|rivendell/.test(id)) {
    const r = Math.random();
    if (r < 0.45) {
      return {
        species: 'war-hound of Rohan',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Huan', 'Fang', 'Grip', 'Wolf', 'Aldor', 'Brego', 'Shadow', 'Barrow', 'Strider', 'Eorl'],
      };
    }
    if (r < 0.78) {
      return {
        species: 'Erebor raven',
        needsFood: false,
        nonCombat: true,
        baseCombatScore: 0,
        huntingBonus: 0.28,
        attackStyle: 'beak',
        biomeNames: ['Roac', 'Carc', 'Crebain', 'Corvus', 'Misty', 'Raven', 'Gondor', 'Osgiliath', 'Thrain', 'Durin'],
      };
    }
    return {
      species: 'Great Eagle fledgling',
      needsFood: true,
      baseCombatScore: 5,
      huntingBonus: 0.28,
      attackStyle: 'talon',
      biomeNames: ['Gwaihir', 'Landroval', 'Meneldor', 'Thorondor', 'Windlord', 'Aerie'],
    };
  }
  if (id === 'volcano') {
    const r = Math.random();
    if (r < 0.36) {
      return {
        species: 'cinder hound',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.26,
        attackStyle: 'scorch',
        biomeNames: ['Pyre', 'Magma', 'Brimstone', 'Furnace', 'Char', 'Basalt', 'Ember'],
      };
    }
    if (r < 0.68) {
      return {
        species: 'ash falcon',
        needsFood: true,
        baseCombatScore: 3,
        huntingBonus: 0.28,
        attackStyle: 'talon',
        biomeNames: ['Soot', 'Flare', 'Caldera', 'Cinder', 'Pumice', 'Obsidian', 'Spark'],
      };
    }
    return {
      species: 'ember salamander',
      needsFood: true,
      baseCombatScore: 4,
      huntingBonus: 0.24,
      attackStyle: 'scorch',
      biomeNames: ['Igneous', 'Scorch', 'Lava', 'Slag', 'Sparky', 'Vesper', 'Sulfur'],
    };
  }
  if (/volcan|hades|lava|hell/.test(id)) {
    return {
      species: 'ember salamander',
      needsFood: true,
      baseCombatScore: 4,
      huntingBonus: 0.24,
      attackStyle: 'scorch',
      biomeNames: ['Cinder', 'Pyre', 'Soot', 'Magma', 'Igneous', 'Scorch', 'Brimstone', 'Flare', 'Furnace', 'Char', 'Basalt', 'Sparky'],
    };
  }
  if (id === 'cavern') {
    return Math.random() < 0.55
      ? {
          species: 'blind cave lynx',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.28,
          attackStyle: 'claw',
          biomeNames: ['Echo', 'Quartz', 'Onyx', 'Shale', 'Stalactite', 'Prism', 'Beryl', 'Umbra'],
        }
      : {
          species: 'bioluminescent cave bat',
          needsFood: false,
          nonCombat: true,
          baseCombatScore: 0,
          huntingBonus: 0.28,
          attackStyle: 'swoop',
          biomeNames: ['Glimmer', 'Opal', 'Amethyst', 'Spelunk', 'Sonar', 'Sparkle', 'Crystalline', 'Topaz'],
        };
  }
  if (/crystal|cavern/.test(id)) {
    return {
      species: 'bioluminescent cave bat',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.26,
      attackStyle: 'swoop',
      biomeNames: ['Glimmer', 'Quartz', 'Prism', 'Opal', 'Amethyst', 'Beryl', 'Shale', 'Spelunk', 'Sonar', 'Sparkle', 'Crystalline', 'Topaz'],
    };
  }
  if (id === 'bayou') {
    const r = Math.random();
    if (r < 0.42) {
      return {
        species: 'bayou coonhound',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.28,
        attackStyle: 'bite',
        biomeNames: ['Cajun', 'Cypress', 'Delta', 'Bayou', 'Gumbo', 'Mire', 'Huck', 'Bog'],
      };
    }
    if (r < 0.72) {
      return {
        species: 'alligator snapping turtle',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.24,
        attackStyle: 'bite',
        biomeNames: ['Mossback', 'Snapper', 'Shell', 'Gator-Bait', 'Reed', 'Peat', 'Tide'],
      };
    }
    return {
      species: 'marsh heron',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.28,
      attackStyle: 'beak',
      biomeNames: ['Mist', 'Willowisp', 'Lotus', 'Marsh', 'Plume', 'Egret', 'Swamp'],
    };
  }
  if (/bayou|swamp|marsh/.test(id)) {
    return {
      species: 'marsh heron',
      needsFood: false,
      nonCombat: true,
      baseCombatScore: 0,
      huntingBonus: 0.28,
      attackStyle: 'beak',
      biomeNames: ['Reed', 'Bayou', 'Cypress', 'Mist', 'Delta', 'Willowisp', 'Bog', 'Mire', 'Cajun', 'Lotus', 'Mossback', 'Marsh'],
    };
  }
  if (/clockwork|steampunk/.test(id)) {
    return {
      species: 'brass clockwork owl',
      needsFood: false,
      isMechanical: true,
      baseCombatScore: 3,
      huntingBonus: 0.24,
      attackStyle: 'talon_mech',
      biomeNames: ['Tick', 'Cog', 'Pendulum', 'Aether', 'Sprocket', 'Pinion', 'Ratchet', 'Mainspring', 'Chrono', 'Brass', 'Gears', 'Tock'],
    };
  }
  if (id === 'alpine') {
    const r = Math.random();
    if (r < 0.36) {
      return {
        species: 'golden eagle',
        needsFood: true,
        baseCombatScore: 4,
        huntingBonus: 0.28,
        attackStyle: 'talon',
        biomeNames: ['Aquila', 'Summit', 'Talon', 'Crest', 'Zephyr', 'Gale', 'Peak', 'Aerie'],
      };
    }
    if (r < 0.70) {
      return {
        species: 'snow leopard',
        needsFood: true,
        baseCombatScore: 5,
        huntingBonus: 0.28,
        attackStyle: 'claw',
        biomeNames: ['Ghost', 'Ridge', 'Avalanche', 'Rime', 'Crag', 'Cairn', 'Silver', 'Alpine'],
      };
    }
    return {
      species: 'timber wolf',
      needsFood: true,
      baseCombatScore: 5,
      huntingBonus: 0.28,
      attackStyle: 'bite',
      biomeNames: ['Fenrir', 'Timber', 'Ash', 'Pine', 'Lupin', 'Skoll', 'Lobo'],
    };
  }
  if (/forest|mountain|elven|viking|norse/.test(id)) {
    return Math.random() < 0.65
      ? {
          species: 'timber wolf',
          needsFood: true,
          baseCombatScore: 5,
          huntingBonus: 0.28,
          attackStyle: 'bite',
          biomeNames: ['Fenrir', 'Timber', 'Ash', 'Silver', 'Gale', 'Pine', 'Lupin', 'Skoll', 'Hati', 'Lobo'],
        }
      : {
          species: 'hunting hawk',
          needsFood: true,
          baseCombatScore: 3,
          huntingBonus: 0.28,
          attackStyle: 'talon',
          biomeNames: ['Talon', 'Kestrel', 'Peregrine', 'Skye', 'Goshawk', 'Zephyr', 'Arrow', 'Vesper', 'Plume', 'Raptor'],
        };
  }
  return {
    species: 'wild arena hound',
    needsFood: true,
    baseCombatScore: 4,
    huntingBonus: 0.24,
    attackStyle: 'bite',
    biomeNames: [],
  };
}

export function getActiveCompanions(t: TributeState): BondedCompanionState[] {
  const list = t.bondedCompanions ?? (t.bondedCompanion ? [t.bondedCompanion] : []);
  return list.filter((c) => c && c.active);
}

export function hasActiveCompanion(t: TributeState): boolean {
  return getActiveCompanions(t).length > 0;
}

export function getCompanionHuntingBonus(t: TributeState): number {
  const active = getActiveCompanions(t);
  if (active.length === 0) return 0;
  let best = 0.24;
  for (const c of active) {
    const b = c.huntingBonus ?? 0.24;
    if (b > best) best = b;
  }
  return best;
}

export function syncLegacyBondedCompanion(t: TributeState): void {
  const active = getActiveCompanions(t);
  t.bondedCompanion = active.length > 0 ? active[0] : null;
}

export function getCompanionCombatScore(comp: BondedCompanionState): number {
  if (comp.nonCombat || comp.baseCombatScore === 0) return 0;
  const base =
    comp.baseCombatScore ??
    inferBaseCombatScore(comp.species, isMechanicalCompanion(comp));
  if (base <= 0) return 0;
  return (comp.injuries?.length ?? 0) > 0 ? Math.max(1, base - 1) : base;
}

export function pickUniqueCompanionName(
  state: EngineState,
  owner: TributeState,
  themeId?: ArenaThemeId
): {
  name: string;
  species: string;
  needsFood: boolean;
  isMechanical: boolean;
  nonCombat: boolean;
  baseCombatScore: number;
  huntingBonus: number;
  attackStyle: CompanionAttackStyle;
} {
  if (!state.usedCompanionNames) state.usedCompanionNames = [];
  const used = new Set(state.usedCompanionNames);
  const claimedShrek = themeId === 'shreks_swamp' ? getClaimedShrekSidekicks(state) : undefined;
  const template = getBiomeCompanionTemplate(themeId, claimedShrek);
  const isMech = Boolean(template.isMechanical);
  const isNonCombat = Boolean(template.nonCombat || template.baseCombatScore <= 0);

  // Mechanical companions (droids, automatons) should draw from their biome designations first
  if (isMech && template.biomeNames.length > 0) {
    const unusedBiome = template.biomeNames.filter((n) => !used.has(n));
    if (unusedBiome.length > 0) {
      const chosenMech = pickRandom(unusedBiome);
      state.usedCompanionNames.push(chosenMech);
      return {
        name: chosenMech,
        species: template.species,
        needsFood: template.needsFood,
        isMechanical: isMech,
        nonCombat: isNonCombat,
        baseCombatScore: template.baseCombatScore,
        huntingBonus: template.huntingBonus,
        attackStyle: template.attackStyle,
      };
    }
  }

  // Build trait- and stat-weighted preferred name pool for this owner
  const preferred: string[] = [...template.biomeNames];
  if (owner.initialStr >= 3 || owner.courage === 'brave') {
    preferred.push(...TRAIT_COMPANION_NAMES.strongBrave);
  }
  if (owner.initialDex >= 3) {
    preferred.push(...TRAIT_COMPANION_NAMES.agileDex);
  }
  if (owner.initialInt >= 3) {
    preferred.push(...TRAIT_COMPANION_NAMES.cleverInt);
  }
  if (owner.morality === 'good' || owner.initialCha >= 3) {
    preferred.push(...TRAIT_COMPANION_NAMES.gentleGood);
  }
  if (owner.morality === 'evil') {
    preferred.push(...TRAIT_COMPANION_NAMES.fierceEvil);
  }
  preferred.push(...TRAIT_COMPANION_NAMES.wildNeutral);

  const uniquePreferred = Array.from(new Set(preferred)).filter((n) => !used.has(n));
  let chosen: string;
  if (uniquePreferred.length > 0) {
    chosen = pickRandom(uniquePreferred);
  } else {
    const remainingAll = ALL_FALLBACK_COMPANION_NAMES.filter((n) => !used.has(n));
    if (remainingAll.length > 0) {
      chosen = pickRandom(remainingAll);
    } else {
      // Pool completely exhausted — only now allow repeats!
      chosen = pickRandom(
        template.biomeNames.length > 0 ? template.biomeNames : ALL_FALLBACK_COMPANION_NAMES
      );
    }
  }

  state.usedCompanionNames.push(chosen);
  return {
    name: chosen,
    species: template.species,
    needsFood: template.needsFood,
    isMechanical: isMech,
    nonCombat: isNonCombat,
    baseCombatScore: template.baseCombatScore,
    huntingBonus: template.huntingBonus,
    attackStyle: template.attackStyle,
  };
}

/**
 * Inflicts a critical injury / chassis breach (or outright kill / destruction) on a companion during combat.
 * Companions recover at a 4-STR tribute rate and are lost upon reaching 2 critical injuries/faults.
 * Killing/destroying a companion is always recorded as a bad deed for the attacker.
 */
export function applyCompanionCombatHit(
  owner: TributeState,
  comp: BondedCompanionState,
  attacker: TributeState,
  isInstantKill: boolean,
  logs: LogEntry[],
  woundDesc = 'gash',
  attackerLabel?: string,
  extraInvolvedIds?: string[]
): { died: boolean; downed: boolean } {
  if (!comp.active) return { died: true, downed: false };
  if (!comp.injuries) comp.injuries = [];

  const mech = isMechanicalCompanion(comp);
  const atkName = attackerLabel ?? attacker.name;
  const involved = Array.from(new Set([attacker.id, owner.id, ...(extraInvolvedIds ?? [])]));
  const resolvedWoundDesc = mech ? normalizeMechanicalDamageDesc(woundDesc) : woundDesc;

  const willDieFromInjuryLimit = comp.injuries.length >= 1;
  if (isInstantKill || willDieFromInjuryLimit) {
    comp.active = false;
    comp.downed = false;
    comp.status = 'dead';
    comp.departedReason = mech
      ? `Destroyed in combat by ${atkName}`
      : `Killed in combat by ${atkName}`;
    syncLegacyBondedCompanion(owner);
    recordBadDeedCommitted(
      attacker,
      mech
        ? `Destroyed ${owner.name}'s droid ${comp.name}`
        : `Killed ${owner.name}'s companion ${comp.name}`
    );
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: mech
        ? isInstantKill
          ? `${atkName} smashes through ${owner.name}'s loyal ${comp.species} ${comp.name}, shattering its core and destroying the unit on the spot!`
          : `${atkName} tears a second critical breach into ${owner.name}'s ${comp.species} ${comp.name}—sparks erupt from its chassis as ${comp.name} powers down permanently!`
        : isInstantKill
        ? `${atkName} strikes down ${owner.name}'s loyal ${comp.species} ${comp.name}, killing it on the spot!`
        : `${atkName} inflicts a second critical wound on ${owner.name}'s ${comp.species} ${comp.name}—overwhelmed by its injuries, ${comp.name} collapses and dies!`,
      involvedIds: involved,
    });
    return { died: true, downed: false };
  }

  comp.injuries.push({
    id: nextId('cinj'),
    kind: 'wound',
    woundType: resolvedWoundDesc,
    isBandaged: false,
    halfDaysUnbandaged: 0,
    daysRemaining: getWoundDuration(4), // recovers at the same rate as a 4-STR tribute
    causedById: attacker.id,
    causedByName: atkName,
  });

  // Chance to be downed/disabled in combat (triggering post-combat spare/execute decision)
  const downed = rollChance(0.45);
  comp.downed = downed;
  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: mech
      ? downed
        ? `${atkName} blasts into ${owner.name}'s ${comp.species} ${comp.name}, leaving the droid sparking and disabled with a ${resolvedWoundDesc}!`
        : `${atkName} lands a heavy hit on ${owner.name}'s ${comp.species} ${comp.name} (${resolvedWoundDesc}), but its stabilizers hold as it keeps fighting!`
      : downed
      ? `${atkName} slams into ${owner.name}'s ${comp.species} ${comp.name}, leaving it critically wounded and downed on the battlefield!`
      : `${atkName} lands a harsh blow on ${owner.name}'s ${comp.species} ${comp.name}, leaving it wounded as it snarls and keeps fighting!`,
    involvedIds: involved,
  });
  return { died: false, downed };
}

/**
 * Post-combat spare or execute decision for a downed companion (animal or mechanical droid).
 * Tributes are much more likely to spare companions (especially good tributes),
 * though evil tributes still have a strong chance to destroy/kill them.
 */
export function resolveDownedCompanionSpareDecision(
  winner: TributeState,
  owner: TributeState,
  comp: BondedCompanionState,
  logs: LogEntry[]
): void {
  if (!comp.active || !comp.downed) return;
  comp.downed = false;
  const mech = isMechanicalCompanion(comp);
  const morality = winner.morality;
  const spareChance =
    morality === 'good' ? 0.92 : morality === 'neutral' ? 0.72 : 0.35;

  if (rollChance(spareChance)) {
    recordGoodDeedPerformed(
      winner,
      mech ? `Spared disabled droid ${comp.name}` : `Spared downed companion ${comp.name}`
    );
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: mech
        ? `Standing over ${owner.name}'s sparking ${comp.species} ${comp.name}, ${winner.name} lowers ${getPronouns(winner).poss} weapon and leaves the disabled droid intact.`
        : `Standing over ${owner.name}'s downed ${comp.species} ${comp.name}, ${winner.name} lowers ${getPronouns(winner).poss} weapon and spares the wounded animal.`,
      involvedIds: [winner.id, owner.id],
    });
  } else {
    comp.active = false;
    comp.status = 'dead';
    comp.departedReason = mech
      ? `Scrapped by ${winner.name}`
      : `Executed by ${winner.name}`;
    syncLegacyBondedCompanion(owner);
    recordBadDeedCommitted(
      winner,
      mech ? `Scrapped disabled droid ${comp.name}` : `Executed downed companion ${comp.name}`
    );
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: mech
        ? `Showing no mercy to the disabled unit, ${winner.name} smashes ${owner.name}'s damaged ${comp.species} ${comp.name} to scrap.`
        : `Showing no mercy to the downed creature, ${winner.name} finishes off ${owner.name}'s wounded ${comp.species} ${comp.name}.`,
      involvedIds: [winner.id, owner.id],
    });
  }
}

/**
 * When a companion's owner dies, each surviving companion either bonds with a living ally
 * of the owner (who did NOT kill the owner) or leaves/powers off into the arena.
 */
export function handleOrphanedCompanionsAfterOwnerDeath(
  state: EngineState,
  deadOwner: TributeState,
  killerId: string | undefined,
  logs: LogEntry[],
  fallbackAllies?: TributeState[]
): void {
  const activeComps = getActiveCompanions(deadOwner);
  if (activeComps.length === 0) return;

  const teamMemberIds = new Set<string>([
    ...(deadOwner.teammateIdsAtDeath ?? []),
    ...(deadOwner.teamId && state.teams[deadOwner.teamId]
      ? state.teams[deadOwner.teamId].memberIds
      : []),
    ...(fallbackAllies ?? []).map((a) => a.id),
  ]);

  const eligibleAllies = Array.from(teamMemberIds)
    .map((id) => state.tributes[id])
    .filter(
      (ally): ally is TributeState =>
        Boolean(
          ally &&
            ally.alive &&
            ally.id !== deadOwner.id &&
            ally.id !== killerId &&
            ally.id !== deadOwner.killedById &&
            !isCriticallyIncapacitated(state, ally) &&
            !(
              state.config.arenaThemeId === 'shreks_swamp' &&
              (ally.biomeState?.sidekick || getActiveCompanions(ally).length > 0)
            )
        )
    );

  const seenCompIds = new Set<string>();
  const uniqueActiveComps = activeComps.filter((c) => {
    if (!c || !c.active || c.orphanedHandled) return false;
    if (seenCompIds.has(c.id)) return false;
    seenCompIds.add(c.id);
    return true;
  });

  // Clear owner's companion slots upfront so nested hooks cannot process them twice
  deadOwner.bondedCompanions = [];
  deadOwner.bondedCompanion = null;

  if (!state.companionHistory) state.companionHistory = {};

  for (const comp of uniqueActiveComps) {
    const mech = isMechanicalCompanion(comp);
    comp.downed = false;
    const pickedAlly =
      eligibleAllies.length > 0
        ? [...eligibleAllies].sort(
            (a, b) =>
              (b.morality === 'good' ? 2 : 0) +
              b.cha -
              ((a.morality === 'good' ? 2 : 0) + a.cha)
          )[0]
        : null;

    const rebondChance = pickedAlly
      ? Math.min(
          0.78,
          0.48 +
            (pickedAlly.morality === 'good' ? 0.14 : 0) +
            Math.max(0, pickedAlly.cha) * 0.05
        )
      : 0;

    if (pickedAlly && rollChance(rebondChance)) {
      if (!pickedAlly.bondedCompanions) pickedAlly.bondedCompanions = [];
      comp.ownerId = pickedAlly.id;
      comp.status = 'active';
      if (!pickedAlly.bondedCompanions.some((existing) => existing.id === comp.id)) {
        pickedAlly.bondedCompanions.push(comp);
      }
      syncLegacyBondedCompanion(pickedAlly);
      const rebondText = mech
        ? `After ${deadOwner.name}'s death, ${deadOwner.name}'s loyal ${comp.species} ${comp.name} re-links its homing transponder to fallen handler's ally ${pickedAlly.name} and falls into formation beside ${getPronouns(pickedAlly).obj}.`
        : `After ${deadOwner.name}'s death, ${deadOwner.name}'s loyal ${comp.species} ${comp.name} stays close to fallen owner's ally ${pickedAlly.name} and bonds with ${getPronouns(pickedAlly).obj}.`;
      if (!logs.some((e) => e.text === rebondText)) {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: rebondText,
          involvedIds: [deadOwner.id, pickedAlly.id],
        });
      }
    } else {
      comp.active = false;
      comp.orphanedHandled = true;
      comp.status = 'departed';
      comp.departedReason = mech
        ? `Drifted off on standby after ${deadOwner.name}'s death`
        : `Vanished into the wilderness after ${deadOwner.name}'s death`;
      state.companionHistory[comp.id] = {
        id: comp.id,
        name: comp.name,
        species: comp.species,
        ownerId: deadOwner.id,
        ownerName: deadOwner.name,
        ownerColor: deadOwner.nameColor,
        active: false,
        status: 'departed',
        departedReason: comp.departedReason,
        injuries: (comp.injuries ?? []).map((inj) => formatCompanionInjuryLabel(comp, inj)),
        nightsUnfed: comp.nightsUnfed ?? 0,
        needsFood: comp.needsFood !== false,
        isMechanical: mech,
        combatScore: getCompanionCombatScore(comp),
        huntingBonus: comp.huntingBonus ?? 0.24,
        bandagedTrustBonus: comp.bandagedTrustBonus ?? 0,
        warnedAmbushes: comp.warnedAmbushes ?? 0,
      };
      const leaveText = mech
        ? `With ${deadOwner.name}'s vitals flatlined, ${comp.name} the ${comp.species} emits a mournful chime before drifting off into the arena on low-power standby.`
        : `Grieving the loss of ${deadOwner.name}, ${comp.name} the ${comp.species} lingers briefly before vanishing back into the wilderness.`;
      if (!logs.some((e) => e.text === leaveText)) {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: leaveText,
          involvedIds: [deadOwner.id],
        });
      }
    }
  }
}

/**
 * Exact nightly abandonment probability curve for going N consecutive nights without food.
 * Night 1: 0%, Night 2: 5%, Night 3: 15%, Night 4: 30%, Night 5: 50%, Night 6: 75%, Night 7+: 100%.
 * Bandaging a wounded companion reduces these odds!
 */
export function getCompanionUnfedLeaveChance(
  nightsUnfed: number,
  bandagedTrustBonus: number
): number {
  const baseTable = [0, 0, 0.05, 0.15, 0.30, 0.50, 0.75, 1.0];
  const base = nightsUnfed >= 7 ? 1.0 : baseTable[Math.max(0, nightsUnfed)] ?? 0;
  if (base <= 0) return 0;
  if (bandagedTrustBonus <= 0) return base;
  const trustMult = Math.max(0.45, 1 - 0.25 * bandagedTrustBonus);
  return nightsUnfed >= 7 ? Math.min(0.85, base * trustMult + 0.25) : base * trustMult;
}

/**
 * Processes companion bandaging / droid field-repairs, 4-STR recovery, untreated wound infections / short-circuits,
 * 2-injury death/shutdown limit, and (on Night) 1 lb meat feeding & abandonment checks for organic companions.
 */
export function processCompanionsHalfDayAndNight(
  state: EngineState,
  isNight: boolean,
  locLogsByLoc: Record<LocationId, LogEntry[]>,
  outroLogs: LogEntry[]
): void {
  if (state.gameOver) return;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));

  const pushToLoc = (loc: LocationId, entry: LogEntry) => {
    (locLogsByLoc[loc] ?? outroLogs).push(entry);
  };

  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  for (const owner of living) {
    const activeComps = getActiveCompanions(owner);
    if (activeComps.length === 0) continue;

    const sameLocTeammates =
      owner.teamId && state.teams[owner.teamId]
        ? state.teams[owner.teamId].memberIds
            .map((id) => state.tributes[id])
            .filter(
              (m): m is TributeState =>
                Boolean(m && m.alive && m.id !== owner.id && m.location === owner.location)
            )
        : [];

    for (const comp of activeComps) {
      if (!comp.active) continue;
      if (!comp.injuries) comp.injuries = [];
      const mech = isMechanicalCompanion(comp);

      // 1. Organic companions: auto-bandage using medical bandages.
      //    Mechanical droids: INT-based field repair using scavenged wire/scrap (NEVER consumes bandages!).
      for (const inj of comp.injuries) {
        if (inj.kind !== 'wound' || inj.isBandaged) continue;
        if (mech) {
          const repairCandidates = [owner, ...sameLocTeammates].sort((a, b) => b.int - a.int);
          const repairer = repairCandidates[0];
          const repairOdds = Math.min(0.95, 0.42 + Math.max(0, repairer.int) * 0.14);
          if (repairer && rollChance(repairOdds)) {
            inj.isBandaged = true;
            comp.bandagedTrustBonus = (comp.bandagedTrustBonus ?? 0) + 1;
            recordGoodDeedPerformed(repairer, `Repaired damaged droid ${comp.name}`);
            pushToLoc(owner.location, {
              id: nextId('log'),
              category: 'supply',
              text: `${repairer.name} splices frayed wiring and patches the ${inj.woundType ?? 'chassis damage'} on ${owner.id === repairer.id ? `${getPronouns(owner).poss}` : `${owner.name}'s`} ${comp.species} ${comp.name}, stabilizing its systems.`,
              involvedIds: Array.from(new Set([repairer.id, owner.id])),
            });
          }
        } else {
          const healer =
            owner.bandages > 0
              ? owner
              : sameLocTeammates.find((tm) => tm.bandages > 0) ?? null;
          if (healer) {
            healer.bandages -= 1;
            inj.isBandaged = true;
            comp.bandagedTrustBonus = (comp.bandagedTrustBonus ?? 0) + 1;
            recordGoodDeedPerformed(healer, `Bandaged wounded companion ${comp.name}`);
            pushToLoc(owner.location, {
              id: nextId('log'),
              category: 'medical',
              text: `${healer.name} gently wraps a bandage around ${owner.id === healer.id ? `${getPronouns(owner).poss} wounded` : `${owner.name}'s wounded`} ${comp.species} ${comp.name}, strengthening its loyalty.`,
              involvedIds: Array.from(new Set([healer.id, owner.id])),
            });
          }
        }
      }

      // 2. Recovery (same rate as a 4-STR tribute) & unpatched fault/infection odds (halfDays * 1%)
      const newInfections: typeof comp.injuries = [];
      const healedIds = new Set<string>();
      for (const inj of comp.injuries) {
        if (inj.kind === 'wound') {
          if (healingEnabled) {
            const step = inj.isBandaged ? 1.0 : 0.5;
            const remaining = (inj.daysRemaining ?? getWoundDuration(4)) - step;
            if (remaining <= 0) {
              healedIds.add(inj.id);
              pushToLoc(owner.location, {
                id: nextId('log'),
                category: mech ? 'supply' : 'medical',
                text: mech
                  ? `${owner.name}'s ${comp.species} ${comp.name} completes self-diagnostics and restores full power after its ${inj.woundType ?? 'chassis damage'}.`
                  : `${owner.name}'s ${comp.species} ${comp.name} fully recovers from its ${inj.woundType ?? 'wound'}.`,
                involvedIds: [owner.id],
              });
            } else {
              inj.daysRemaining = remaining;
            }
          }
          if (!healedIds.has(inj.id) && !inj.isBandaged) {
            const halfDays = inj.halfDaysUnbandaged ?? 0;
            const infectionChance = halfDays * 0.01;
            const alreadyInfected = comp.injuries.some(
              (c) => c.kind === 'infection' && c.sourceWoundId === inj.id
            );
            if (!alreadyInfected && infectionChance > 0 && rollChance(infectionChance)) {
              newInfections.push({
                id: nextId('cinj'),
                kind: 'infection',
                woundType: mech ? 'system short-circuit' : 'wound infection',
                isBandaged: false,
                halfDaysUnbandaged: 0,
                daysRemaining: 3,
                sourceWoundId: inj.id,
                causedById: inj.causedById,
                causedByName: inj.causedByName,
              });
            }
            inj.halfDaysUnbandaged = halfDays + 1;
          }
        } else if (inj.kind === 'infection' && healingEnabled) {
          const remaining = (inj.daysRemaining ?? 3) - 0.5;
          if (remaining <= 0) {
            healedIds.add(inj.id);
          } else {
            inj.daysRemaining = remaining;
          }
        }
      }

      if (healedIds.size > 0) {
        comp.injuries = comp.injuries.filter((i) => !healedIds.has(i.id));
      }
      if (newInfections.length > 0) {
        comp.injuries.push(...newInfections);
        pushToLoc(owner.location, {
          id: nextId('log'),
          category: mech ? 'hazard' : 'medical',
          text: mech
            ? `${owner.name}'s ${comp.species} ${comp.name} develops a cascading system short-circuit from its unpatched chassis damage!`
            : `${owner.name}'s ${comp.species} ${comp.name} develops a serious infection in its untreated wound!`,
          involvedIds: [owner.id],
        });
      }

      // Companion dies / shuts down permanently upon reaching 2 critical injuries/faults!
      if (comp.injuries.length >= 2) {
        comp.active = false;
        comp.status = 'dead';
        comp.departedReason = mech
          ? 'Shut down permanently from severe chassis damage and short-circuits'
          : 'Succumbed to severe injuries and infection';
        pushToLoc(owner.location, {
          id: nextId('log'),
          category: mech ? 'hazard' : 'medical',
          text: mech
            ? `Overloaded by critical chassis damage and cascading short-circuits, ${owner.name}'s loyal ${comp.species} ${comp.name} sparks violently and powers down permanently.`
            : `Weakened by severe injuries and infection, ${owner.name}'s loyal ${comp.species} ${comp.name} succumbs and passes away.`,
          involvedIds: [owner.id],
        });
        continue;
      }

      // 3. Nightly Feeding: 1 lb of meat/food per organic companion
      if (isNight && comp.needsFood) {
        const takeOnePound = (donor: TributeState): boolean => {
          if (donor.treatedFood >= 1) {
            donor.treatedFood -= 1;
            return true;
          }
          if (donor.untreatedFood >= 1) {
            donor.untreatedFood -= 1;
            if (donor.untreatedGrooslingFood > donor.untreatedFood) {
              donor.untreatedGrooslingFood = donor.untreatedFood;
            }
            return true;
          }
          return false;
        };

        let fed = takeOnePound(owner);
        if (!fed) {
          const foodHelper = sameLocTeammates.find(
            (tm) => tm.treatedFood >= 1 || tm.untreatedFood >= 1
          );
          if (foodHelper) {
            fed = takeOnePound(foodHelper);
          }
        }

        if (fed) {
          comp.nightsUnfed = 0;
        } else {
          comp.nightsUnfed = (comp.nightsUnfed ?? 0) + 1;
          const leaveChance = getCompanionUnfedLeaveChance(
            comp.nightsUnfed,
            comp.bandagedTrustBonus ?? 0
          );
          if (leaveChance > 0 && rollChance(leaveChance)) {
            comp.active = false;
            comp.status = 'departed';
            comp.departedReason = `Left to hunt in the wild after ${comp.nightsUnfed} unfed nights`;
            pushToLoc(owner.location, {
              id: nextId('log'),
              category: 'wildlife',
              text: `Hungry after going ${comp.nightsUnfed} ${comp.nightsUnfed === 1 ? 'night' : 'nights'} without food, ${comp.name} the ${comp.species} leaves ${owner.name} behind to hunt in the wild.`,
              involvedIds: [owner.id],
            });
          }
        }
      }
    }

    syncLegacyBondedCompanion(owner);
  }
}

/**
 * When a tribute is about to suffer a lethal combat blow, checks if:
 * Their Blood Oath / Protective Pact partner fighting alongside them body-blocks the strike (System #3).
 * Returns true if the lethal hit was intercepted and turned into a narrow escape/survival.
 */
export function tryDynamicLethalSave(
  state: EngineState,
  attacker: TributeState,
  defender: TributeState,
  defenderAllies: TributeState[] | undefined,
  logs: LogEntry[]
): boolean {
  // Blood Oath / Protective Pact partner body-block deflection (when fighting side-by-side)
  if (defender.bloodOathPartnerId && defenderAllies && defenderAllies.length > 0) {
    const oathPartner = defenderAllies.find(
      (a) => a.alive && a.id === defender.bloodOathPartnerId
    );
    if (oathPartner && rollChance(0.32)) {
      const pactLabel = formatBloodOathLabel(defender.bloodOathKind).toLowerCase();
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `Honoring their ${pactLabel}, ${oathPartner.name} slams into ${attacker.name} mid-swing, deflecting a fatal strike meant for ${defender.name} and pulling ${getPronouns(defender).obj} back from the brink!`,
        involvedIds: [oathPartner.id, defender.id, attacker.id],
        orangeEventIds: [oathPartner.id, defender.id],
      });
      recordCycleHighlight(state, {
        key: `oath_save_${state.dayNumber}_${oathPartner.id}_${defender.id}`,
        tributeId: oathPartner.id,
        tributeName: oathPartner.name,
        kind: 'heroic_rescue',
        summary: `leapt into the line of fire to deflect a fatal blow meant for ${defender.name}`,
        rewardFunds: 15,
        dayNumber: state.dayNumber,
      });
      recordShieldbearerMoment(state, oathPartner, defender, logs, true);
      return true;
    }
  }

  return false;
}

/**
 * Only crafted weapons (excluding solid rocks) can break in combat.
 * Non-crafted weapons never break—they can only be knocked loose via a STR-vs-STR disarm.
 */
export function canWeaponBreak(wDef: WeaponDef | undefined): boolean {
  if (!wDef || wDef.id === 'fists' || wDef.id === 'rock') return false;
  return Boolean(wDef.isCrafted);
}

/**
 * Checks for crafted-weapon breaking OR a rare STR-vs-STR disarm during 1v1 clashes.
 * Disarmed weapons are added to `state.pendingDisarmedWeapons` so survivors can loot them once the fight concludes.
 */
export function maybeTriggerWeaponDisarmOrBreak(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  loserSurvived: boolean,
  logs: LogEntry[]
): void {
  if (state.config.noWeaponsOrArmor) return;

  // 1. Crafted-weapon break check (ONLY crafted weapons can break)
  const breakCandidate =
    loserSurvived && canWeaponBreak(WEAPONS[loser.weaponId]) && rollChance(0.11)
      ? loser
      : canWeaponBreak(WEAPONS[winner.weaponId]) && rollChance(0.05)
      ? winner
      : null;

  if (breakCandidate) {
    const opponent = breakCandidate.id === winner.id ? loser : winner;
    const wDef = WEAPONS[breakCandidate.weaponId];
    breakCandidate.weaponId = 'fists';
    breakCandidate.weaponPoisoned = false;
    breakCandidate.weaponBrokenCount = (breakCandidate.weaponBrokenCount ?? 0) + 1;
    const breakVerb =
      wDef.style === 'ranged'
        ? 'snaps under the strain'
        : 'splinters and breaks under the brutal impact';
    const craftedLabel = /^crafted\b/i.test(wDef.name)
      ? wDef.name.toLowerCase()
      : `crafted ${wDef.name.toLowerCase()}`;
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `Mid-clash, ${breakCandidate.name}'s ${craftedLabel} ${breakVerb} against ${opponent.name}, leaving ${breakCandidate.name} forced back to bare hands!`,
      involvedIds: [breakCandidate.id, opponent.id],
    });
    return;
  }

  // 2. Rare STR-vs-STR disarm check (disarmed weapon becomes lootable after the fight concludes)
  const disarmTarget =
    loserSurvived && loser.weaponId !== 'fists' && rollChance(0.045)
      ? loser
      : winner.weaponId !== 'fists' && rollChance(0.022)
      ? winner
      : null;
  if (!disarmTarget) return;

  const disarmer = disarmTarget.id === winner.id ? loser : winner;
  const wDef = WEAPONS[disarmTarget.weaponId];
  if (!wDef || wDef.id === 'fists' || wDef.id === 'sw_darksaber') return;

  // STR vs STR contest: stronger disarmer has significantly better odds of wrenching the weapon free
  const strDiff = disarmer.str - disarmTarget.str;
  const disarmSuccessChance = Math.max(0.08, Math.min(0.84, 0.36 + strDiff * 0.11));
  if (!rollChance(disarmSuccessChance)) return;

  const droppedWeaponId = disarmTarget.weaponId;
  const droppedPoisoned = Boolean(disarmTarget.weaponPoisoned);
  disarmTarget.weaponId = 'fists';
  disarmTarget.weaponPoisoned = false;
  disarmTarget.weaponBrokenCount = (disarmTarget.weaponBrokenCount ?? 0) + 1;

  if (!state.pendingDisarmedWeapons) state.pendingDisarmedWeapons = [];
  state.pendingDisarmedWeapons.push({
    weaponId: droppedWeaponId,
    poisoned: droppedPoisoned,
    ownerId: disarmTarget.id,
    ownerName: disarmTarget.name,
  });

  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: `Overpowering ${disarmTarget.name} in a test of strength, ${disarmer.name} wrenches the ${wDef.name} clean out of ${disarmTarget.name}'s grip and sends it clattering to the ground, disarming ${getPronouns(disarmTarget).obj}!`,
    involvedIds: [disarmer.id, disarmTarget.id],
  });
}

/**
 * Mid-fight surrender or Superhero-only Villain hostage capture check when an outmatched loser survives a clash.
 * Hostages ONLY exist in superhero biomes, can ONLY be taken by villains, and ONLY when the hostage
 * is on a team with at least 1 other living, non-downed teammate (solo tributes can NEVER be taken hostage!).
 */
export function maybeTriggerSurrenderOrHostageCapture(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  phaseLabel: string,
  logs: LogEntry[],
  downedIdsInFight?: Set<string>
): 'hostage' | 'spared' | null {
  if (!winner.alive || !loser.alive || state.finalEventOccurred) return null;
  if (loser.isHostageOfId || winner.isHostageOfId) return null;
  if (winner.teamId && winner.teamId === loser.teamId) return null;

  const loserDisadvantaged =
    loser.criticalInjuries.length >= 1 || loser.weaponId === 'fists';
  if (!loserDisadvantaged) return null;

  const pLoser = getPronouns(loser);
  const pWin = getPronouns(winner);

  // Hostages ONLY in Superhero Biomes, ONLY by Villains, ONLY when target has living non-downed TEAMMATES!
  if (
    isSuperheroBiome(state.config.arenaThemeId) &&
    isComicVillain(winner) &&
    loser.teamId &&
    state.teams[loser.teamId]
  ) {
    const activeStandingTeammates = state.teams[loser.teamId].memberIds
      .map((id) => state.tributes[id])
      .filter(
        (t): t is TributeState =>
          Boolean(
            t &&
              t.alive &&
              t.id !== loser.id &&
              t.id !== winner.id &&
              !t.isHostageOfId &&
              !isCriticallyIncapacitated(state, t) &&
              !(downedIdsInFight && downedIdsInFight.has(t.id))
          )
      );

    if (activeStandingTeammates.length > 0 && rollChance(0.32)) {
      if (!state.activeHostages) state.activeHostages = [];
      if (state.activeHostages.length < 3) {
        loser.isHostageOfId = winner.id;
        loser.weaponId = 'fists';
        state.activeHostages.push({
          id: nextId('hostage'),
          captorId: winner.id,
          hostageId: loser.id,
          location: winner.location,
          capturedPhaseLabel: phaseLabel,
          ransomRequested: false,
        });
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `VILLAIN HOSTAGE CAPTURE: Cornered and overwhelmed, ${loser.name} is seized as a hostage by ${winner.name} to use as leverage against ${loser.name}'s teammates (${activeStandingTeammates.map((a) => a.name).join(', ')})!`,
          involvedIds: [winner.id, loser.id, ...activeStandingTeammates.map((a) => a.id)],
          orangeEventIds: [loser.id],
        });
        return 'hostage';
      }
    }
  }

  if (!rollChance(0.18)) return null;

  // Classic mid-fight surrender & morality/Force-driven mercy
  const swAlign =
    state.config.arenaThemeId === 'star_wars_tatooine'
      ? winner.biomeState?.forceAlignment ?? null
      : null;
  let spareMercyOdds =
    winner.morality === 'good' ? 1.0 : winner.morality === 'neutral' ? 0.55 : 0;
  if (swAlign === 'light') {
    spareMercyOdds = Math.max(spareMercyOdds, 0.92);
  } else if (swAlign === 'dark') {
    spareMercyOdds *= 0.15;
  }

  if (spareMercyOdds > 0 && rollChance(spareMercyOdds)) {
    const hadWeapon = loser.weaponId !== 'fists';
    const surrenderedDarksaber =
      state.config.arenaThemeId === 'star_wars_tatooine' && loser.weaponId === 'sw_darksaber';
    loser.weaponId = 'fists';
    if (surrenderedDarksaber) {
      winner.weaponId = 'sw_darksaber';
      if (!state.biomeSystemState) state.biomeSystemState = {};
      state.biomeSystemState.swDarksaberHolderId = winner.id;
      state.biomeSystemState.swDarksaberDroppedLoc = null;
    }
    if (!loser.sparedByIds.includes(winner.id)) {
      loser.sparedByIds.push(winner.id);
    }
    recordGoodDeedPerformed(winner, `Spared surrendering ${loser.name}`);
    winner.spotlightPopularityBonus = (winner.spotlightPopularityBonus ?? 0) + 1;
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: surrenderedDarksaber
        ? `Outmatched and trembling, ${loser.name} throws down the legendary Darksaber and begs for mercy. ${winner.name} claims the Darksaber by right of combat and spares ${pLoser.obj}, letting ${loser.name} crawl away alive.`
        : hadWeapon
        ? `Outmatched and trembling, ${loser.name} throws down ${pLoser.poss} weapon and begs for mercy. ${winner.name} lowers ${pWin.poss} guard and spares ${pLoser.obj}, letting ${loser.name} crawl away alive.`
        : `Outmatched and trembling, ${loser.name} drops to ${pLoser.poss} knees with empty hands raised and begs for mercy. ${winner.name} lowers ${pWin.poss} guard and spares ${pLoser.obj}, letting ${loser.name} crawl away alive.`,
      involvedIds: [winner.id, loser.id],
    });
    return 'spared';
  }
  return null;
}

/**
 * Evaluates Evolving Traits & Turning Points right after combat kills or hard survivals (System #11).
 */
export function evaluateEvolvingTraitsAfterCombat(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  loserDied: boolean,
  logs: LogEntry[]
): void {
  // Record surviving combat while critically injured for Battle-Hardened eligibility
  if (winner.alive && winner.criticalInjuries.length >= 1) {
    winner.survivedCriticallyInjuredCombat = true;
  }
  if (loser.alive && loser.criticalInjuries.length >= 1) {
    loser.survivedCriticallyInjuredCombat = true;
  }

  // 1. Haunted by Guilt: 1/4 (25%) for Good tributes, 1/8 (12.5%) for Neutral tributes on their very first kill
  if (
    loserDied &&
    winner.alive &&
    winner.kills === 1 &&
    !hasEvolvingTrait(winner, 'haunted_by_guilt')
  ) {
    const guiltOdds =
      winner.morality === 'good'
        ? 0.25
        : winner.morality === 'neutral'
        ? 0.125
        : 0;
    if (guiltOdds > 0 && rollChance(guiltOdds)) {
      grantEvolvingTrait(winner, 'haunted_by_guilt');
      winner.insanityPoints = Math.min(winner.insanityThreshold - 1, winner.insanityPoints + 1);
      logs.push({
        id: nextId('log'),
        category: 'character',
        text: `Staring at ${loser.name}'s lifeless body, ${winner.name} shudders with remorse—becoming Haunted by Guilt after taking ${getPronouns(winner).poss} first life.`,
        involvedIds: [winner.id, loser.id],
      });
    }
  }

  // 2. Battle-Hardened: Rare! Requires BOTH 3+ kills AND surviving combat while critically injured at some point
  if (
    winner.alive &&
    winner.kills >= 3 &&
    Boolean(winner.survivedCriticallyInjuredCombat) &&
    !hasEvolvingTrait(winner, 'battle_hardened') &&
    rollChance(0.16)
  ) {
    grantEvolvingTrait(winner, 'battle_hardened');
    if (winner.courage === 'cowardly') {
      winner.courage = 'neutral';
    } else if (winner.courage === 'neutral' && rollChance(0.5)) {
      winner.courage = 'brave';
    }
    logs.push({
      id: nextId('log'),
      category: 'character',
      text: `Forged in blood and pain after surviving combat while critically wounded, ${winner.name} hardens ${getPronouns(winner).poss} nerves—gaining the Battle-Hardened trait (+1 combat grit and heightened courage).`,
      involvedIds: [winner.id],
    });
  }

  // 3. Blood Oath / Protective Pact / Whirlwind Romance Vengeance & Heartbroken when partner dies
  if (loserDied && loser.bloodOathPartnerId) {
    const partner = state.tributes[loser.bloodOathPartnerId];
    if (partner && partner.alive && partner.id !== winner.id) {
      const wasWhirlwind =
        loser.bloodOathKind === 'whirlwind_romance' ||
        partner.bloodOathKind === 'whirlwind_romance';
      const bondLabel = formatBloodOathLabel(loser.bloodOathKind ?? partner.bloodOathKind).toLowerCase();
      partner.bloodOathPartnerId = null;
      partner.bloodOathKind = undefined;
      const gainedVengeful = addVengefulTarget(state, partner, winner);
      if (partner.morality === 'good') {
        partner.morality = 'neutral';
      } else if (partner.morality === 'neutral') {
        partner.morality = 'evil';
      }
      if (!partner.hatedTributes.some((h) => h.targetId === winner.id)) {
        partner.hatedTributes.push({
          targetId: winner.id,
          kind: 'killed_ally',
          reason: `killing ${getPronouns(partner).poss} ${bondLabel} partner ${loser.name}`,
          createdDay: state.dayNumber,
        });
      }
      if (gainedVengeful) {
        const witnessedFirsthand = partner.location === loser.location;
        logs.push({
          id: nextId('log'),
          category: 'character',
          text: witnessedFirsthand
            ? `Witnessing ${loser.name}'s death firsthand shatters ${partner.name}'s restraint—bound by their broken ${bondLabel}, ${partner.name} turns Vengeful and swears to hunt down ${winner.name}!`
            : `Word of ${loser.name}'s death shatters ${partner.name}'s restraint—bound by their broken ${bondLabel}, ${partner.name} turns Vengeful and swears to hunt down ${winner.name}!`,
          involvedIds: [partner.id, loser.id, winner.id],
          orangeEventIds: [partner.id],
        });
      }
      if (wasWhirlwind) {
        const phaseLbl =
          state.pendingPhase.type === 'night'
            ? `Night ${state.dayNumber}`
            : `Day ${state.dayNumber}`;
        triggerHeartbrokenFromWhirlwindRomance(
          state,
          partner,
          loser,
          'died',
          logs,
          phaseLbl,
          true
        );
      }
    }
  }
}

export interface DynamicDramaCallbacks {
  kill: (victim: TributeState, cause: string, killerId?: string) => void;
  injure: (
    victim: TributeState,
    kind: 'burn' | 'blunt' | 'claw_gash' | 'poison',
    customLogText: (partLabel: string) => string
  ) => void;
  resolveHostageAmbushCombat?: (
    captorParty: TributeState[],
    allyParty: TributeState[],
    hostage: TributeState,
    locLogs: LogEntry[]
  ) => void;
}

/**
 * Checks whether a tribute or their team already has an armed booby trap active.
 */
function hasArmedBoobyTrapForTributeOrTeam(
  state: EngineState,
  actor: TributeState
): boolean {
  const traps = state.decoyTraps ?? [];
  return traps.some((trap) => {
    if (!trap.armed) return false;
    if (trap.ownerId === actor.id) return true;
    if (actor.teamId) {
      if (trap.teamId === actor.teamId) return true;
      if (state.tributes[trap.ownerId]?.teamId === actor.teamId) return true;
    }
    return false;
  });
}

/**
 * Runs remaining active dynamic drama systems across Day and Night phases:
 * - Superhero-Only Villain Hostages (Supply Extortion OR Rigged Ambush Combat)
 * - Blood Oaths & Protective Pacts
 * - Temporary Ceasefires / Truces
 * - Secret Shelters & Booby-Trapped Decoys (max 1 per tribute/team, rarer, wounded-victim resistance, encounter weight)
 * - Overhauled Animal Companion Recruitment (rare, solo-favored, multi-companion, unique names, good deed)
 * - Companion Healing, Bandaging, Infections & Nightly Feeding
 * - Unbreakable Resolve Turning Point
 */
export function runDynamicDramaPhaseEvents(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  _phaseLabel: string,
  locLogsByLoc: Record<LocationId, LogEntry[]>,
  _introLogs: LogEntry[],
  outroLogs: LogEntry[],
  cb: DynamicDramaCallbacks
): void {
  if (state.gameOver || state.config.dynamicDramaRate === 'off') return;
  const living = () =>
    state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive && !t.biomeState?.matrixInZion);
  if (living().length <= 1) return;

  const theme = getArenaTheme(state.config.arenaThemeId);
  const locName = (loc: LocationId) => theme.locationLabels[loc] ?? loc;
  const pushToLoc = (loc: LocationId, entry: LogEntry) => {
    (locLogsByLoc[loc] ?? outroLogs).push(entry);
  };

  // =========================================================================
  // SYSTEM #2 (SUPERHERO BIOMES ONLY): Resolve Pending Villain Hostages
  // Two villain schemes: (A) Extort supplies from teammates OR (B) Lure teammates into a rigged ambush!
  // =========================================================================
  if (
    isSuperheroBiome(state.config.arenaThemeId) &&
    state.activeHostages &&
    state.activeHostages.length > 0
  ) {
    const remainingHostages: HostageState[] = [];
    for (const h of state.activeHostages) {
      const captor = state.tributes[h.captorId];
      const hostage = state.tributes[h.hostageId];
      if (!captor || !captor.alive || !hostage || !hostage.alive) {
        if (hostage) hostage.isHostageOfId = null;
        continue;
      }

      // Only active, living, non-downed TEAMMATES of the hostage (never solo/non-teammates)
      const allies =
        hostage.teamId && state.teams[hostage.teamId]
          ? state.teams[hostage.teamId].memberIds
              .map((id) => state.tributes[id])
              .filter(
                (t): t is TributeState =>
                  Boolean(
                    t &&
                      t.alive &&
                      t.id !== hostage.id &&
                      t.id !== captor.id &&
                      !t.isHostageOfId &&
                      !isCriticallyIncapacitated(state, t)
                  )
              )
          : [];

      if (allies.length === 0) {
        // No standing teammates left -> hostage slips free
        hostage.isHostageOfId = null;
        pushToLoc(captor.location, {
          id: nextId('log'),
          category: 'social',
          text: `With none of ${hostage.name}'s teammates left standing to bargain with, ${captor.name} loses interest—${hostage.name} slips ${getPronouns(hostage).poss} restraints and escapes into ${locName(captor.location)}.`,
          involvedIds: [captor.id, hostage.id],
        });
        continue;
      }

      const leadAlly = allies[0];
      const useAmbushTrap = rollChance(0.5);

      if (useAmbushTrap) {
        // Scheme B: Lure the hostage's teammates into a rigged ambush at a combat disadvantage!
        const captorParty =
          captor.teamId && state.teams[captor.teamId]
            ? state.teams[captor.teamId].memberIds
                .map((id) => state.tributes[id])
                .filter((m): m is TributeState => Boolean(m && m.alive && !isCriticallyIncapacitated(state, m)))
            : [captor];

        const locLogs = locLogsByLoc[captor.location] ?? outroLogs;
        locLogs.push({
          id: nextId('log'),
          category: 'combat',
          text: `HOSTAGE AMBUSH TRAP! Villain ${captor.name} broadcasts ${hostage.name}'s distress signal across ${locName(captor.location)}, luring ${allies.map((a) => a.name).join(', ')} straight into a rigged kill-zone where they are forced to fight at a severe disadvantage!`,
          involvedIds: [captor.id, hostage.id, ...allies.map((a) => a.id)],
          orangeEventIds: [hostage.id, ...allies.map((a) => a.id)],
        });

        hostage.isHostageOfId = null;
        if (cb.resolveHostageAmbushCombat) {
          for (const ally of allies) {
            ally.ambushCombatPenalty = 2.5;
          }
          try {
            cb.resolveHostageAmbushCombat(captorParty, allies, hostage, locLogs);
          } finally {
            for (const ally of allies) {
              ally.ambushCombatPenalty = 0;
            }
          }
          if (allies.some((a) => a.alive) && !captor.alive && hostage.alive) {
            const rescuer = allies.find((a) => a.alive)!;
            recordCycleHighlight(state, {
              key: `hostage_rescue_${dayNumber}_${rescuer.id}_${hostage.id}`,
              tributeId: rescuer.id,
              tributeName: rescuer.name,
              kind: 'hostage_rescue',
              summary: `fought through ${captor.name}'s rigged hostage ambush to rescue teammate ${hostage.name}`,
              rewardFunds: 20,
              dayNumber,
            });
          }
        } else {
          // Fallback if no combat callback provided
          cb.injure(
            leadAlly,
            'blunt',
            (part) =>
              `Caught in ${captor.name}'s rigged hostage ambush, ${leadAlly.name} takes a brutal blow to the ${part} while tearing ${hostage.name} free!`
          );
        }
      } else {
        // Scheme A: Extort supplies from the hostage's teammates!
        const hasSupplies = allies.some(
          (a) => a.treatedFood >= 1 || a.treatedWater >= 1 || a.bandages >= 1
        );
        const payer =
          allies.find((a) => a.treatedFood >= 1 || a.treatedWater >= 1 || a.bandages >= 1) ??
          leadAlly;
        if (hasSupplies && rollChance(0.68)) {
          const extortedItems: string[] = [];
          if (payer.treatedFood >= 1) {
            const amt = Math.min(2, payer.treatedFood);
            payer.treatedFood -= amt;
            captor.treatedFood += amt;
            extortedItems.push(`${amt} lb food`);
          }
          if (payer.treatedWater >= 1) {
            payer.treatedWater -= 1;
            captor.treatedWater += 1;
            extortedItems.push('clean water');
          }
          if (payer.bandages >= 1 && extortedItems.length < 2) {
            payer.bandages -= 1;
            captor.bandages += 1;
            extortedItems.push('bandages');
          }
          hostage.isHostageOfId = null;
          pushToLoc(captor.location, {
            id: nextId('log'),
            category: 'social',
            text: `HOSTAGE EXTORTION: Villain ${captor.name} forces ${payer.name} to hand over ${extortedItems.join(' and ')} at the edge of ${locName(captor.location)} in exchange for teammate ${hostage.name}'s safe release!`,
            involvedIds: [payer.id, captor.id, hostage.id],
            orangeEventIds: [hostage.id],
          });
        } else {
          // Allies refuse extortion -> villain executes hostage or leaves them behind
          hostage.isHostageOfId = null;
          if (living().length > 2 && rollChance(0.55)) {
            pushToLoc(captor.location, {
              id: nextId('log'),
              category: 'combat',
              text: `EXTORTION REFUSED: When ${leadAlly.name} refuses to surrender supplies to ${captor.name}, ${captor.name} ruthlessly executes hostage ${hostage.name} to send a message!`,
              involvedIds: [captor.id, hostage.id, leadAlly.id],
              diedIds: [hostage.id],
            });
            cb.kill(hostage, `executed as a hostage by ${captor.name}`, captor.id);
          } else {
            pushToLoc(captor.location, {
              id: nextId('log'),
              category: 'social',
              text: `When ${leadAlly.name} refuses ${captor.name}'s extortion demand, ${captor.name} strips ${hostage.name}'s spare gear and vanishes—leaving ${hostage.name} to struggle free and rejoin ${getPronouns(hostage).poss} team.`,
              involvedIds: [captor.id, hostage.id, leadAlly.id],
            });
          }
        }
      }
    }
    state.activeHostages = remainingHostages;
  } else if (!isSuperheroBiome(state.config.arenaThemeId) && state.activeHostages?.length) {
    // Safety clear if somehow set outside a superhero biome
    for (const h of state.activeHostages) {
      const host = state.tributes[h.hostageId];
      if (host) host.isHostageOfId = null;
    }
    state.activeHostages = [];
  }

  // =========================================================================
  // SYSTEM #3: Blood Oaths, Protective Pacts & Whirlwind Romances (Rare, Bond-Scaled)
  // =========================================================================
  // Odds scale up with mutual good deeds, romantic involvement, and days spent on the same team,
  // while staying rare overall (~2-4 formed across a full 104-tribute game on average).
  const teamsList = Object.values(state.teams);
  if (teamsList.length > 0) {
    const candidatePairs: { a: TributeState; b: TributeState; strength: number; isRomantic: boolean }[] = [];
    for (const tm of teamsList) {
      const unbonded = tm.memberIds
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t && t.alive && !t.bloodOathPartnerId));
      for (let i = 0; i < unbonded.length; i++) {
        for (let j = i + 1; j < unbonded.length; j++) {
          const a = unbonded[i];
          const b = unbonded[j];
          const hatesEachOther =
            a.hatedTributes.some((h) => h.targetId === b.id) ||
            b.hatedTributes.some((h) => h.targetId === a.id);
          if (hatesEachOther) continue;

          const deedsA = Math.max(a.permanentGoodDeedsToward?.[b.id] ?? 0, a.goodDeedsToward?.[b.id] ?? 0);
          const deedsB = Math.max(b.permanentGoodDeedsToward?.[a.id] ?? 0, b.goodDeedsToward?.[a.id] ?? 0);
          const mutualGoodDeeds = deedsA + deedsB;
          const isRomantic = areRomanticPartnersLocal(a, b);
          const sharedStartDay = Math.max(a.joinedTeamDay ?? 1, b.joinedTeamDay ?? 1);
          const daysTogether = Math.max(0, dayNumber - sharedStartDay);

          const deedFactor = 0.25 + Math.min(2.2, mutualGoodDeeds * 0.55);
          const romanceFactor = isRomantic ? 2.6 : 1.0;
          const tenureFactor = 1.0 + Math.min(2.4, daysTogether * 0.35);
          const strength = deedFactor * romanceFactor * tenureFactor;

          candidatePairs.push({ a, b, strength, isRomantic });
        }
      }
    }

    const oathsRate = state.config.vengeanceAndOathsRate ?? 'normal';
    if (candidatePairs.length > 0 && oathsRate !== 'off') {
      const totalStrength = candidatePairs.reduce((s, p) => s + p.strength, 0);
      const bestStrength = candidatePairs.reduce((m, p) => Math.max(m, p.strength), 0);
      // Scale phase trigger chance modestly by strongest eligible bond (not linearly with roster size!)
      const phaseBase = isNight ? 0.10 : 0.055;
      const bondScale = Math.min(3.0, 0.55 + bestStrength * 0.35);
      const rateMult = oathsRate === 'high' ? 1.8 : 1.0;
      const formationChance = Math.min(0.45, phaseBase * bondScale * rateMult);

      if (rollChance(formationChance)) {
        let pickR = Math.random() * totalStrength;
        let chosen = candidatePairs[0];
        for (const cand of candidatePairs) {
          pickR -= cand.strength;
          if (pickR <= 0) {
            chosen = cand;
            break;
          }
        }
        const { a, b, isRomantic } = chosen;
        const isGoodPair = a.morality === 'good' || b.morality === 'good';
        const kind: 'blood_oath' | 'protective_pact' | 'whirlwind_romance' = isRomantic
          ? 'whirlwind_romance'
          : isGoodPair
          ? 'protective_pact'
          : 'blood_oath';
        a.bloodOathPartnerId = b.id;
        b.bloodOathPartnerId = a.id;
        a.bloodOathKind = kind;
        b.bloodOathKind = kind;
        pushToLoc(a.location, {
          id: nextId('log'),
          category: isRomantic ? 'romance' : 'social',
          text:
            kind === 'whirlwind_romance'
              ? `WHIRLWIND ROMANCE: Swept up in fierce devotion beneath ${locName(a.location)}, ${a.name} and ${b.name} forge an unbreakable Whirlwind Romance—vowing to stay true to each other and stand united against the entire arena.`
              : kind === 'protective_pact'
              ? `PROTECTIVE PACT: Beneath the shelter of ${locName(a.location)}, ${a.name} and ${b.name} swear an unbreakable Protective Pact—vowing to shield each other in battle and stand united above every other alliance.`
              : `BLOOD OATH: ${a.name} and ${b.name} press palms in a solemn Blood Oath in ${locName(a.location)}, swearing ironclad loyalty to each other—even if it means turning on the rest of their alliance together.`,
          involvedIds: [a.id, b.id],
          orangeEventIds: [a.id, b.id],
        });
      }
    }
  }

  // (Paranoia & Rumor Events removed from core game; Arctic Horror Thing paranoia remains in arcticHorrorSystem.ts)

  // =========================================================================
  // SYSTEM #5: Mercy, Truces & Ceasefires
  // =========================================================================
  if (!state.activeTruces) state.activeTruces = [];
  const nextTruces: ActiveTruceState[] = [];
  const expiredByGroup = new Map<string, ActiveTruceState[]>();
  for (const tr of state.activeTruces) {
    const a = state.tributes[tr.tributeAId];
    const b = state.tributes[tr.tributeBId];
    if (!a || !a.alive || !b || !b.alive || tr.resolved) continue;
    if (dayNumber > tr.expiresAfterDay) {
      tr.resolved = true;
      const gKey = tr.groupId ?? tr.id;
      const arr = expiredByGroup.get(gKey) ?? [];
      arr.push(tr);
      expiredByGroup.set(gKey, arr);
    } else {
      nextTruces.push(tr);
    }
  }
  const formatCeasefireSide = (members: TributeState[]): string => {
    const list = members.map((m) => m.name);
    if (list.length <= 1) return list[0] ?? '';
    const joined =
      list.length === 2
        ? `${list[0]} & ${list[1]}`
        : `${list.slice(0, -1).join(', ')} & ${list[list.length - 1]}`;
    return `${joined}'s team`;
  };
  for (const groupTruces of expiredByGroup.values()) {
    const rep = groupTruces[0];
    const sideAIds = rep.sideAIds && rep.sideAIds.length > 0 ? rep.sideAIds : [rep.tributeAId];
    const sideBIds = rep.sideBIds && rep.sideBIds.length > 0 ? rep.sideBIds : [rep.tributeBId];
    const sideA = sideAIds.map((id) => state.tributes[id]).filter((t): t is TributeState => Boolean(t && t.alive));
    const sideB = sideBIds.map((id) => state.tributes[id]).filter((t): t is TributeState => Boolean(t && t.alive));
    if (sideA.length === 0 || sideB.length === 0) continue;
    const isSoloPair = sideA.length === 1 && sideB.length === 1;
    const a = sideA[0];
    const b = sideB[0];
    const sameLocation = sideA.some((ma) => sideB.some((mb) => ma.location === mb.location));
    const sharedLoc = sideA.find((ma) => sideB.some((mb) => ma.location === mb.location))?.location ?? a.location;
    const involvedIds = Array.from(new Set([...sideA.map((m) => m.id), ...sideB.map((m) => m.id)]));
    const canAlly =
      isSoloPair &&
      sameLocation &&
      !a.teamId &&
      !b.teamId &&
      (state.config.teamSizeCap ?? 6) >= 2 &&
      rollChance(0.5);
    if (canAlly) {
      const teamId = nextId('team');
      state.teams[teamId] = {
        id: teamId,
        leaderId: a.cha >= b.cha ? a.id : b.id,
        memberIds: [a.id, b.id],
        location: a.location,
        trap: null,
      };
      a.teamId = teamId;
      b.teamId = teamId;
      a.hatedTributes = a.hatedTributes.filter((h) => h.targetId !== b.id);
      b.hatedTributes = b.hatedTributes.filter((h) => h.targetId !== a.id);
      pushToLoc(a.location, {
        id: nextId('log'),
        category: 'social',
        text: `TRUCE FORGES ALLIANCE: After surviving side-by-side under their ceasefire, ${a.name} and ${b.name} set aside old hostilities and form a genuine alliance!`,
        involvedIds: [a.id, b.id],
      });
    } else if (sameLocation) {
      pushToLoc(sharedLoc, {
        id: nextId('log'),
        category: 'social',
        text: isSoloPair
          ? `CEASEFIRE EXPIRED: With the temporary truce over, ${a.name} and ${b.name} lock eyes in a tense standoff before backing away in opposite directions—enemies once more.`
          : `CEASEFIRE EXPIRED: With the temporary team ceasefire over, ${formatCeasefireSide(sideA)} and ${formatCeasefireSide(sideB)} draw weapons in a tense standoff before backing away—rivals once more.`,
        involvedIds,
      });
    } else {
      outroLogs.push({
        id: nextId('log'),
        category: 'social',
        text: isSoloPair
          ? `CEASEFIRE EXPIRED: Having drifted into separate sectors, ${a.name} and ${b.name}'s temporary truce quietly expires—the two are rivals once more.`
          : `CEASEFIRE EXPIRED: Having drifted into separate sectors, the temporary ceasefire between ${formatCeasefireSide(sideA)} and ${formatCeasefireSide(sideB)} quietly expires—they are rivals once more.`,
        involvedIds,
      });
    }
  }
  state.activeTruces = nextTruces;

  const harshConditions = Boolean(
    state.isHeatwaveDay ||
      state.isThunderstormPhase ||
      state.isFoggy ||
      state.isBloodMoon
  );
  if (
    !state.finalEventOccurred &&
    state.activeTruces.length < 1 &&
    rollChance(harshConditions ? 0.1 : 0.045)
  ) {
    const aliveList = living();
    const candidates = aliveList.filter(
      (t) =>
        !t.isHostageOfId &&
        (harshConditions || t.hunger >= 3 || t.thirst >= 2 || t.criticalInjuries.length > 0)
    );
    if (candidates.length >= 2) {
      const a = pickRandom(candidates);
      const b = candidates.find(
        (other) =>
          other.id !== a.id &&
          other.location === a.location &&
          (!a.teamId || other.teamId !== a.teamId)
      );
      if (b) {
        const sideA = a.teamId
          ? aliveList.filter((m) => m.teamId === a.teamId)
          : [a];
        const sideB = b.teamId
          ? aliveList.filter((m) => m.teamId === b.teamId)
          : [b];
        // Larger teams are progressively MUCH less likely to enter temporary ceasefires
        const maxSideSize = Math.max(sideA.length, sideB.length);
        const teamSizeCeasefireMult =
          maxSideSize <= 1
            ? 1.0
            : maxSideSize === 2
            ? 0.58
            : maxSideSize === 3
            ? 0.34
            : maxSideSize === 4
            ? 0.18
            : 0.1;
        if (rollChance(teamSizeCeasefireMult)) {
          const groupId = nextId('truce_grp');
          const sideAIds = sideA.map((m) => m.id);
          const sideBIds = sideB.map((m) => m.id);
          for (const ma of sideA) {
            for (const mb of sideB) {
              state.activeTruces.push({
                id: nextId('truce'),
                groupId,
                tributeAId: ma.id,
                tributeBId: mb.id,
                sideAIds,
                sideBIds,
                expiresAfterDay: dayNumber,
                reason: harshConditions ? 'brutal arena weather' : 'mutual exhaustion',
              });
            }
          }
          for (const m of [...sideA, ...sideB]) {
            m.hunger = Math.max(0, m.hunger - 1);
          }
          const isTeamCeasefire = sideA.length > 1 || sideB.length > 1;
          const involvedIds = Array.from(new Set([...sideAIds, ...sideBIds]));
          pushToLoc(a.location, {
            id: nextId('log'),
            category: 'social',
            text: isTeamCeasefire
              ? `TEMPORARY CEASEFIRE: Exhausted by ${harshConditions ? 'brutal arena conditions' : 'hunger and wounds'} in ${locName(a.location)}, ${formatCeasefireSide(sideA)} and ${formatCeasefireSide(sideB)} agree to a one-phase team-wide ceasefire to share shelter and catch their breath.`
              : `TEMPORARY CEASEFIRE: Exhausted by ${harshConditions ? 'brutal arena conditions' : 'hunger and wounds'} in ${locName(a.location)}, rivals ${a.name} and ${b.name} call a one-phase truce to share shelter and catch their breath.`,
            involvedIds,
          });
        }
      }
    }
  }

  // (Random Environmental Ambushes removed here — now integrated as an alternative to sneak attacks in combatAndEncounters.ts!)

  // =========================================================================
  // SYSTEM #9: Secret Shelters & Booby-Trapped Decoy Camps (Hidden Caches REMOVED)
  // =========================================================================
  if (!state.decoyTraps) state.decoyTraps = [];

  // (a) Trigger existing armed decoy traps if a scavenger enters that location
  for (const trap of state.decoyTraps) {
    if (!trap.armed) continue;
    const owner = state.tributes[trap.ownerId];
    const ownerTeamId = trap.teamId ?? owner?.teamId ?? null;
    const victim = living().find(
      (t) =>
        t.location === trap.location &&
        t.id !== trap.ownerId &&
        (!ownerTeamId || t.teamId !== ownerTeamId)
    );
    if (!victim) continue;

    // Tributes previously wounded by a booby trap are MUCH less likely to fall for another!
    const priorWounds = victim.boobyTrapWoundedCount ?? 0;
    const approachChance = priorWounds > 0 ? 0.18 : 0.42;
    if (!rollChance(approachChance)) continue;

    trap.armed = false;
    const trapSpotTraitBonus =
      (hasEvolvingTrait(victim, 'survivors_instinct') ? 0.22 : 0) +
      (hasEvolvingTrait(victim, 'arena_stalker') ? 0.16 : 0) -
      (owner && hasEvolvingTrait(owner, 'arena_stalker') ? 0.14 : 0);
    const baseSpotChance =
      priorWounds > 0
        ? Math.min(0.95, 0.78 + victim.int * 0.04 + (priorWounds - 1) * 0.05)
        : Math.min(0.75, 0.25 + victim.int * 0.08);
    const spotChance = Math.max(0.1, Math.min(0.96, baseSpotChance + trapSpotTraitBonus));

    // After a booby trap is set off, encounters with the trap-setter or their team become more likely!
    if (!victim.triggeredTrapByOwnerIds) victim.triggeredTrapByOwnerIds = [];
    if (!victim.triggeredTrapByOwnerIds.includes(trap.ownerId)) {
      victim.triggeredTrapByOwnerIds.push(trap.ownerId);
    }
    if (ownerTeamId) {
      if (!victim.triggeredTrapByTeamIds) victim.triggeredTrapByTeamIds = [];
      if (!victim.triggeredTrapByTeamIds.includes(ownerTeamId)) {
        victim.triggeredTrapByTeamIds.push(ownerTeamId);
      }
    }

    if (rollChance(spotChance)) {
      victim.treatedFood += 1;
      pushToLoc(trap.location, {
        id: nextId('log'),
        category: 'supply',
        text:
          priorWounds > 0
            ? `DECOY TRAP DISARMED: Wary after being burned by a booby trap before, ${victim.name} immediately spots the wire hidden inside ${trap.ownerName}'s ${trap.description} in ${locName(trap.location)}, disarms it, and claims the bait rations!`
            : `DECOY TRAP DISARMED: ${victim.name} spots the tripwire hidden inside ${trap.ownerName}'s ${trap.description} in ${locName(trap.location)}, disarms it cleanly, and salvages the bait rations!`,
        involvedIds: [victim.id, trap.ownerId],
      });
      recordCleanEscape(state, victim, locLogsByLoc[trap.location] ?? outroLogs);
    } else {
      victim.boobyTrapWoundedCount = priorWounds + 1;
      cb.injure(
        victim,
        'claw_gash',
        (part) =>
          `BOOBY-TRAPPED DECOY: Greedy for loot, ${victim.name} rummages through ${trap.ownerName}'s ${trap.description} in ${locName(trap.location)}—springing a concealed blade trap that gashes ${getPronouns(victim).poss} ${part}!`
      );
    }
  }
  state.decoyTraps = state.decoyTraps.filter((t) => t.armed);

  // (b) High-INT tribute or Arena Stalker rarely rigs a booby-trapped decoy camp (max 1 per tribute/team; Secret Shelters removed)
  const hasArenaStalkerAlive = living().some((t) => hasEvolvingTrait(t, 'arena_stalker'));
  if (!state.finalEventOccurred && rollChance(hasArenaStalkerAlive ? 0.085 : 0.055)) {
    const clever = living().filter(
      (t) =>
        (t.int >= 1 || hasEvolvingTrait(t, 'arena_stalker')) &&
        !hasArmedBoobyTrapForTributeOrTeam(state, t)
    );
    if (clever.length > 0) {
      const stalkers = clever.filter((t) => hasEvolvingTrait(t, 'arena_stalker'));
      const actor = stalkers.length > 0 && rollChance(0.55) ? pickRandom(stalkers) : pickRandom(clever);
      const desc = pickRandom([
        'rigged decoy backpack',
        'booby-trapped abandoned campfire',
        'false supply crate',
      ]);
      state.decoyTraps.push({
        id: nextId('decoy'),
        ownerId: actor.id,
        ownerName: actor.name,
        teamId: actor.teamId ?? null,
        location: actor.location,
        description: desc,
        armed: true,
      });
      pushToLoc(actor.location, {
        id: nextId('log'),
        category: 'hazard',
        text: `DECOY CAMP RIGGED: ${actor.name} leaves behind a ${desc} wired with spring-loaded snares in ${locName(actor.location)} to punish any greedy scavenger.`,
        involvedIds: [actor.id],
      });
    }
  }

  // =========================================================================
  // SYSTEM #10: Animal Companion Recruitment (Rare, Solo-Favored, Unique Names, Good Deed)
  // =========================================================================
  const noWildCompanionBiomes = new Set([
    'star_trek_enterprise',
    'green_lantern_oa',
    'matrix_construct',
    'alcatraz_prison',
    'fnaf_pizzeria',
  ]);
  if (
    !state.finalEventOccurred &&
    !noWildCompanionBiomes.has(state.config.arenaThemeId ?? '') &&
    rollChance(0.045)
  ) {
    const isShrekBiome = state.config.arenaThemeId === 'shreks_swamp';
    const claimedShrek = isShrekBiome ? getClaimedShrekSidekicks(state) : null;
    const eligible =
      isShrekBiome && claimedShrek && claimedShrek.size >= 6
        ? []
        : living().filter((t) => {
            if (isShrekBiome && (t.biomeState?.sidekick || getActiveCompanions(t).length > 0)) {
              return false;
            }
            return t.cha >= 0 || t.morality === 'good';
          });
    if (eligible.length > 0) {
      // Weight strongly toward solo tributes; lower weight the more allies a tribute has (and per existing companion)
      const weighted = eligible.map((t) => {
        const teamSize =
          t.teamId && state.teams[t.teamId]
            ? state.teams[t.teamId].memberIds.filter((id) => state.tributes[id]?.alive).length
            : 1;
        const allyCount = Math.max(0, teamSize - 1);
        const teamWeight =
          allyCount === 0 ? 1.0 : allyCount === 1 ? 0.42 : allyCount === 2 ? 0.2 : 0.08;
        const existingCount = getActiveCompanions(t).length;
        const multiWeight = Math.pow(0.45, existingCount);
        const personalityWeight = t.morality === 'good' ? 1.25 : t.cha >= 2 ? 1.1 : 0.8;
        return { t, weight: teamWeight * multiWeight * personalityWeight };
      });
      const totalWeight = weighted.reduce((s, w) => s + w.weight, 0);
      if (totalWeight > 0) {
        let r = Math.random() * totalWeight;
        let actor = weighted[0].t;
        for (const item of weighted) {
          r -= item.weight;
          if (r <= 0) {
            actor = item.t;
            break;
          }
        }
        const picked = pickUniqueCompanionName(state, actor, state.config.arenaThemeId);
        const cleanCompanionSpecies = picked.species.replace(/^stray\s+/i, '');
        const newComp: BondedCompanionState = {
          id: nextId('comp'),
          name: picked.name,
          species: cleanCompanionSpecies,
          active: true,
          needsFood: picked.needsFood,
          isMechanical: picked.isMechanical,
          nonCombat: picked.nonCombat,
          baseCombatScore: picked.baseCombatScore,
          huntingBonus: picked.huntingBonus,
          attackStyle: picked.attackStyle,
          nightsUnfed: 0,
          bandagedTrustBonus: 0,
          injuries: [],
          downed: false,
          warnedAmbushes: 0,
          savedOwnerOnce: false,
          ownerId: actor.id,
          status: 'active',
        };
        if (!actor.bondedCompanions) actor.bondedCompanions = [];
        actor.bondedCompanions.push(newComp);
        syncLegacyBondedCompanion(actor);
        actor.spotlightPopularityBonus = (actor.spotlightPopularityBonus ?? 0) + 1;
        const isMechComp = picked.isMechanical;
        recordGoodDeedPerformed(
          actor,
          isMechComp
            ? `Repaired and bonded with a stray ${cleanCompanionSpecies} designated ${picked.name}`
            : `Befriended a stray ${cleanCompanionSpecies} named ${picked.name}`
        );

        const hasFood = !isMechComp && picked.needsFood && actor.treatedFood + actor.untreatedFood > 0;
        const bondLead = isMechComp
          ? pickRandom([
              `Patching a damaged power cell in ${locName(actor.location)}`,
              `Rebooting a stranded diagnostic core in ${locName(actor.location)}`,
              `Tightening a loose actuator in ${locName(actor.location)}`,
            ])
          : hasFood
          ? `Sharing scraps of food in ${locName(actor.location)}`
          : `Offering quiet shelter in ${locName(actor.location)}`;
        const multiNote =
          getActiveCompanions(actor).length > 1
            ? ` (joining ${actor.name}'s ${isMechComp ? 'crew' : 'pack'})`
            : '';
        const companionHeader = isMechComp ? 'MECHANICAL COMPANION' : 'ANIMAL COMPANION';
        const companionActions = picked.nonCombat
          ? isMechComp
            ? 'travels, scouts, and watches for ambushes'
            : 'travels, scouts, and alerts for danger'
          : isMechComp
          ? 'travels, scouts, and fights'
          : 'travels, hunts, and fights';
        pushToLoc(actor.location, {
          id: nextId('log'),
          category: 'wildlife',
          text: isMechComp
            ? `${companionHeader}: ${bondLead}, ${actor.name} brings a stray ${cleanCompanionSpecies} online and designates it ${picked.name}${multiNote}—the loyal unit now ${companionActions} beside ${actor.name}!`
            : `${companionHeader}: ${bondLead}, ${actor.name} befriends a stray ${cleanCompanionSpecies} and names it ${picked.name}${multiNote}—the loyal companion now ${companionActions} beside ${actor.name}!`,
          involvedIds: [actor.id],
          orangeEventIds: [actor.id],
        });
      }
    }
  }

  // Companion Healing, Bandaging, Infections & Nightly Feeding
  processCompanionsHalfDayAndNight(state, isNight, locLogsByLoc, outroLogs);

  // =========================================================================
  // SYSTEM #11: Unbreakable Resolve Turning Point Check (Day & Night)
  // Requires 3+ total combined Arena Events + Critical Injuries endured,
  // and ONLY rolls on a Day or Night where the tribute actually survived an event or critical injury,
  // with odds starting low at 3 and increasing for each additional event/injury beyond 3.
  // =========================================================================
  for (const t of living()) {
    if (!t.survivedEventOrInjuryThisPhase) continue;
    const totalEndured =
      (t.arenaEventsSurvivedCount ?? 0) + (t.stats.receivedCriticalInjuries?.length ?? 0);
    if (!hasEvolvingTrait(t, 'unbreakable_resolve') && totalEndured >= 3) {
      const resolveOdds = Math.min(0.32, 0.045 + (totalEndured - 3) * 0.045);
      if (rollChance(resolveOdds)) {
        grantEvolvingTrait(t, 'unbreakable_resolve');
        t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 2;
        outroLogs.push({
          id: nextId('log'),
          category: 'character',
          text: `TURNING POINT: Having defied death through ${totalEndured} arena disasters and critical wounds, ${t.name} unlocks Unbreakable Resolve (+1 combat grit & Capitol spotlight)!`,
          involvedIds: [t.id],
          orangeEventIds: [t.id],
        });
      }
    }
    t.survivedEventOrInjuryThisPhase = false;
  }

  // (Secret Agendas #12, Sponsor Bidding Wars & Sabotage #13, and Arena Mutations #14 removed!)
}

/**
 * SYSTEM #15: Fallen Tribute Reactions & Capitol Highlight Broadcasts
 * Highlights MUST be actual events that occurred on THIS day or night, NEVER repeated,
 * and directly award +5, +10, +15, +20, or +25 sponsor funds to the highlighted tribute!
 */
export function runFallenTributeBroadcastReactions(
  state: EngineState,
  deaths: DeathRecord[],
  dayNum: number,
  logs: LogEntry[]
): void {
  if (state.gameOver) return;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  if (living.length === 0) {
    state.currentCycleHighlights = [];
    return;
  }

  if (deaths.length > 0) {
    const reactionBudget = Math.min(3, Math.max(1, Math.min(deaths.length, living.length)));
    const usedReactors = new Set<string>();
    let added = 0;

    const topFallen = [...deaths].sort((a, b) => {
      const ta = state.tributes[a.tributeId];
      const tb = state.tributes[b.tributeId];
      return (
        ((tb?.kills ?? 0) * 3 + (tb?.trainingScore ?? 0)) -
        ((ta?.kills ?? 0) * 3 + (ta?.trainingScore ?? 0))
      );
    })[0];

    const knowsAboutDeath = (t: TributeState, d: DeathRecord): boolean => {
      if (d.killerId && t.id === d.killerId) return true;
      if (d.witnessIds && d.witnessIds.includes(t.id)) return true;
      return false;
    };

    for (const d of deaths) {
      if (added >= reactionBudget) break;
      const deadT = state.tributes[d.tributeId];
      if (!deadT) continue;

      // Prefer a hater who did NOT already kill or witness the death
      const unawareHater = living.find(
        (t) =>
          !usedReactors.has(t.id) &&
          !knowsAboutDeath(t, d) &&
          t.hatedTributes.some((h) => h.targetId === d.tributeId)
      );
      if (unawareHater) {
        usedReactors.add(unawareHater.id);
        added++;
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `SKY PROJECTION REACTION: Seeing ${d.name}'s portrait illuminate the night sky, ${unawareHater.name} exhales a bitter laugh of relief—glad ${getPronouns(unawareHater).poss} rival is finally gone.`,
          involvedIds: [unawareHater.id, d.tributeId],
        });
        continue;
      }

      // Prefer a district partner who did not kill them; adjust phrasing if they already witnessed the death
      const distPartner =
        living.find(
          (t) =>
            !usedReactors.has(t.id) &&
            t.district === d.district &&
            t.id !== d.killerId &&
            !knowsAboutDeath(t, d)
        ) ??
        living.find(
          (t) =>
            !usedReactors.has(t.id) &&
            t.district === d.district &&
            t.id !== d.killerId
        );
      if (distPartner) {
        usedReactors.add(distPartner.id);
        added++;
        const alreadySaw = knowsAboutDeath(distPartner, d);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: alreadySaw
            ? `SKY PROJECTION REACTION: As District ${d.district} partner ${d.name}'s portrait illuminates the night sky, ${distPartner.name}—still shaken from witnessing ${getPronouns(deadT).poss} fall—bows ${getPronouns(distPartner).poss} head and vows to carry their district home.`
            : `SKY PROJECTION REACTION: Watching District ${d.district} partner ${d.name} appear in the night sky, ${distPartner.name} bows ${getPronouns(distPartner).poss} head in quiet grief and vows to carry their district home.`,
          involvedIds: [distPartner.id, d.tributeId],
        });
        continue;
      }

      // Only a tribute who did NOT witness or cause the death can be shocked by seeing them in the sky!
      if (
        d.tributeId === topFallen?.tributeId &&
        ((deadT.trainingScore ?? 0) >= 9 || deadT.kills >= 2)
      ) {
        const shocked = living.find(
          (t) => !usedReactors.has(t.id) && !knowsAboutDeath(t, d)
        );
        if (shocked) {
          usedReactors.add(shocked.id);
          added++;
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `SKY PROJECTION SHOCK: A ripple of disbelief sweeps the arena as powerhouse ${d.name} (${deadT.kills} ${deadT.kills === 1 ? 'kill' : 'kills'}) flashes across the sky—${shocked.name} realizes no one in this arena is untouchable.`,
            involvedIds: [shocked.id, d.tributeId],
          });
        }
      }
    }
  }

  // Also synthesize same-cycle multi-kill highlights directly from THIS cycle's deaths
  const killsByTributeThisCycle = new Map<string, string[]>();
  for (const d of deaths) {
    if (!d.killerId) continue;
    const killer = state.tributes[d.killerId];
    if (!killer || !killer.alive) continue;
    const arr = killsByTributeThisCycle.get(d.killerId) ?? [];
    arr.push(d.name);
    killsByTributeThisCycle.set(d.killerId, arr);
  }
  for (const [kId, vicNames] of killsByTributeThisCycle.entries()) {
    const killer = state.tributes[kId];
    if (!killer || !killer.alive) continue;
    if (vicNames.length >= 3) {
      recordCycleHighlight(state, {
        key: `cycle_multikill_${dayNum}_${kId}`,
        tributeId: kId,
        tributeName: killer.name,
        kind: 'multi_kill',
        summary: `eliminated ${vicNames.length} tributes (${vicNames.join(', ')}) in a single ruthless cycle`,
        rewardFunds: 25,
        dayNumber: dayNum,
      });
    } else if (vicNames.length === 2) {
      recordCycleHighlight(state, {
        key: `cycle_multikill_${dayNum}_${kId}`,
        tributeId: kId,
        tributeName: killer.name,
        kind: 'multi_kill',
        summary: `took down both ${vicNames[0]} and ${vicNames[1]} over the course of Day/Night ${dayNum}`,
        rewardFunds: 15,
        dayNumber: dayNum,
      });
    } else if (vicNames.length === 1) {
      recordCycleHighlight(state, {
        key: `cycle_kill_${dayNum}_${kId}_${vicNames[0]}`,
        tributeId: kId,
        tributeName: killer.name,
        kind: 'clutch_survival',
        summary: `defeated ${vicNames[0]} in a decisive clash`,
        rewardFunds: 5,
        dayNumber: dayNum,
      });
    }
  }

  // Capitol Highlight Broadcast: strictly from THIS day/night, NEVER repeated, rewards +5/+10/+15/+20/+25 sponsor funds!
  if (!state.broadcastedHighlightKeys) state.broadcastedHighlightKeys = [];
  const broadcastedSet = new Set(state.broadcastedHighlightKeys);
  const eligibleHighlights = (state.currentCycleHighlights ?? []).filter((h) => {
    const t = state.tributes[h.tributeId];
    return Boolean(t && t.alive && !broadcastedSet.has(h.key));
  });

  if (eligibleHighlights.length > 0) {
    eligibleHighlights.sort((a, b) => b.rewardFunds - a.rewardFunds);
    const chosen = eligibleHighlights[0];
    const t = state.tributes[chosen.tributeId];
    if (t && t.alive) {
      state.broadcastedHighlightKeys.push(chosen.key);
      t.donationFund = (t.donationFund ?? 0) + chosen.rewardFunds;
      const phaseRef = chosen.phaseLabel ? ` during ${chosen.phaseLabel}` : ` on Day ${dayNum}`;
      logs.push({
        id: nextId('log'),
        category: 'gamemaker',
        text: `CAPITOL HIGHLIGHT BROADCAST: Between anthem chimes, Capitol commentators replay ${t.name}'s standout moment${phaseRef}—${chosen.summary}—inspiring viewers to award ${t.name} +${chosen.rewardFunds} sponsor funds!`,
        involvedIds: [t.id],
      });
    }
  }

  // Clear this cycle's highlights so they can never leak into a future day
  state.currentCycleHighlights = [];
}
