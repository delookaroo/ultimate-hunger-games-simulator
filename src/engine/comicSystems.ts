import {
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';
import { recordPowerEvolutionTrigger } from './specialBiomeSystems';

export type ComicUniverseKind = 'marvel' | 'dc';

export function getComicUniverseForTheme(themeId?: string): ComicUniverseKind | null {
  if (themeId === 'marvel_universe') return 'marvel';
  if (themeId === 'dc_universe') return 'dc';
  return null;
}

export interface ComicArtifactDef {
  id: string;
  name: string;
  universe: ComicUniverseKind;
  shortDesc: string;
  combatBonus: number;
  heavyweightBonus?: number; // vs Lv 8+
  kryptonianBonus?: number;
  requiresWorthiness?: boolean;
  grantsLethalSave?: boolean;
  autoHeals?: boolean;
  unmasksSpies?: boolean;
}

export const COMIC_ARTIFACTS: ComicArtifactDef[] = [
  // Marvel Relics
  {
    id: 'infinity_stone',
    name: 'Infinity Stone',
    universe: 'marvel',
    shortDesc: '+3.5 combat power & instant +1 Power Level cosmic surge',
    combatBonus: 3.5,
  },
  {
    id: 'mjolnir',
    name: 'Mjolnir',
    universe: 'marvel',
    shortDesc: 'Worthiness required (Hero/Good) — +4.0 combat power & storm-lightning strikes',
    combatBonus: 4.0,
    requiresWorthiness: true,
  },
  {
    id: 'cosmic_cube',
    name: 'Cosmic Cube',
    universe: 'marvel',
    shortDesc: '+3.0 combat power & bends reality once to escape a fatal blow',
    combatBonus: 3.0,
    grantsLethalSave: true,
  },
  {
    id: 'ultimate_nullifier',
    name: 'Ultimate Nullifier',
    universe: 'marvel',
    shortDesc: '+1.5 base combat, +3.5 extra counter power vs Level 8+ titans',
    combatBonus: 1.5,
    heavyweightBonus: 3.5,
  },
  // DC Relics
  {
    id: 'kryptonite_shard',
    name: 'Kryptonite Shard',
    universe: 'dc',
    shortDesc: '+1.5 combat power, +4.5 lethal counter vs Kryptonian powerhouses',
    combatBonus: 1.5,
    kryptonianBonus: 4.5,
  },
  {
    id: 'mother_box',
    name: 'Mother Box',
    universe: 'dc',
    shortDesc: '+3.0 combat power, Boom-Tube escape from death once & auto-mends wounds',
    combatBonus: 3.0,
    grantsLethalSave: true,
    autoHeals: true,
  },
  {
    id: 'lasso_of_truth',
    name: 'Lasso of Truth',
    universe: 'dc',
    shortDesc: '+2.5 combat power, unmasks spies & steadies sanity',
    combatBonus: 2.5,
    unmasksSpies: true,
  },
  {
    id: 'phantom_zone_projector',
    name: 'Phantom Zone Projector',
    universe: 'dc',
    shortDesc: '+1.5 base combat, +3.5 extra counter power vs Level 8+ heavyweights',
    combatBonus: 1.5,
    heavyweightBonus: 3.5,
  },
];

export const COMIC_ARTIFACT_BY_ID: Record<string, ComicArtifactDef> = Object.fromEntries(
  COMIC_ARTIFACTS.map((a) => [a.id, a])
);

export interface CrisisBossTemplate {
  id: string;
  name: string;
  title: string;
  universe: ComicUniverseKind;
  maxHp: number;
  arrivalIntro: (locLabel: string) => string;
  killCause: string;
  defeatHeadline: string;
}

export const COMIC_CRISIS_BOSSES: CrisisBossTemplate[] = [
  // Marvel Roaming Bosses
  {
    id: 'ultron_prime',
    name: 'Ultron Prime Squadron',
    title: 'Rogue Vibranium AI Swarm',
    universe: 'marvel',
    maxHp: 3,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! An Ultron Prime Squadron tears open the sky above ${loc}, locking crimson targeting beams onto every superpowered tribute below!`,
    killCause: 'vaporized by the Ultron Prime Squadron',
    defeatHeadline: 'ULTRON SQUADRON SHATTERED!',
  },
  {
    id: 'master_mold_sentinel',
    name: 'Master Mold Sentinel Patrol',
    title: 'Mutant-Hunting Colossus',
    universe: 'marvel',
    maxHp: 3,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! Three-story Master Mold Sentinels drop into ${loc} with roaring boot-jets, scanning for mutant and metahuman signatures!`,
    killCause: 'incinerated by a Master Mold Sentinel Patrol',
    defeatHeadline: 'SENTINEL PATROL DISMANTLED!',
  },
  {
    id: 'terrax_herald',
    name: 'Terrax the Herald',
    title: 'Cosmic Axe-Bearer of Galactus',
    universe: 'marvel',
    maxHp: 4,
    arrivalIntro: (loc) =>
      `COSMIC CRISIS! Riding a slab of shattered asteroid, Terrax the Herald crashes into ${loc}, splitting the ground with his Cosmic Axe!`,
    killCause: 'cleaved by Terrax the Herald’s Cosmic Axe',
    defeatHeadline: 'HERALD OF GALACTUS TOPPLED!',
  },
  // DC Roaming Bosses
  {
    id: 'doomsday_rampage',
    name: 'Doomsday',
    title: 'Unstoppable Kryptonian Monster',
    universe: 'dc',
    maxHp: 4,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! A buried containment pod shatters in ${loc}—bone-spiked monster DOOMSDAY erupts with an earth-shaking roar!`,
    killCause: 'bludgeoned by a rampaging Doomsday',
    defeatHeadline: 'DOOMSDAY BROUGHT DOWN!',
  },
  {
    id: 'brainiac_collector',
    name: 'Brainiac Collector Ship',
    title: 'Skull-Ship Assimilation Probe',
    universe: 'dc',
    maxHp: 3,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! A gleaming tentacled Brainiac Collector Ship descends over ${loc}, deploying hunter-drones to bottle the strongest tributes!`,
    killCause: 'disintegrated by a Brainiac Collector Ship',
    defeatHeadline: 'BRAINIAC COLLECTOR SHIP CRASHED!',
  },
  {
    id: 'parademon_swarm',
    name: 'Apokolips Parademon War-Swarm',
    title: 'Boom-Tube Invasion Squadron',
    universe: 'dc',
    maxHp: 3,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! A roaring Boom Tube rips open over ${loc}, unleashing an Apokolips Parademon War-Swarm armed with fire-pit cannons!`,
    killCause: 'overwhelmed by the Apokolips Parademon War-Swarm',
    defeatHeadline: 'PARADEMON INVASION REPELLED!',
  },
];

const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

export function ensureComicWorldState(state: EngineState): NonNullable<EngineState['comicWorldState']> {
  if (!state.comicWorldState) {
    state.comicWorldState = {
      spawnedArtifactIds: [],
      groundArtifacts: [],
      activeCrisisBoss: null,
      defeatedBossIds: [],
      crisisBossHistory: [],
    };
  }
  return state.comicWorldState;
}

/**
 * Initializes Marvel / DC alignments (Hero, Anti-Hero, Villain) and world state at game start.
 */
export function initComicUniverseState(state: EngineState): void {
  const universe = getComicUniverseForTheme(state.config.arenaThemeId);
  if (!universe) return;
  ensureComicWorldState(state);
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t) continue;
    if (t.morality === 'good') {
      t.comicAlignment = 'hero';
    } else if (t.morality === 'evil') {
      t.comicAlignment = 'villain';
    } else {
      t.comicAlignment = 'antihero';
    }
    t.comicClashCounts = {};
  }
}

export function formatComicAlignmentLabel(alignment?: 'hero' | 'antihero' | 'villain'): string {
  if (alignment === 'hero') return 'Hero';
  if (alignment === 'villain') return 'Villain';
  if (alignment === 'antihero') return 'Anti-Hero';
  return '';
}

export function isWorthyOfMjolnir(t: TributeState): boolean {
  if (t.comicAlignment === 'hero') return true;
  if (t.morality === 'good' && (t.stats?.badDeedsCommitted ?? 0) === 0) return true;
  if ((t.stats?.goodDeedsPerformed ?? 0) >= 2 && t.morality !== 'evil') return true;
  return false;
}

/**
 * Flat combat bonus from an equipped Marvel/DC iconic artifact.
 */
export function getComicArtifactCombatBonus(t: TributeState): number {
  if (!t.comicArtifactId) return 0;
  const def = COMIC_ARTIFACT_BY_ID[t.comicArtifactId];
  return def ? def.combatBonus : 0;
}

/**
 * Matchup-specific combat bonuses from Marvel/DC relics, Arch-Nemesis ferocity,
 * and Discovered Secret Weaknesses.
 */
export function getComicMatchupBonus(attacker: TributeState, defender: TributeState): number {
  let bonus = 0;

  // Artifact matchup bonuses
  if (attacker.comicArtifactId) {
    const def = COMIC_ARTIFACT_BY_ID[attacker.comicArtifactId];
    if (def?.heavyweightBonus && (defender.powerLevel ?? 0) >= 8) {
      bonus += def.heavyweightBonus;
    }
    if (
      def?.kryptonianBonus &&
      (defender.powerMechanicId === 'solar_kryptonian' ||
        defender.secondaryPowerMechanicId === 'solar_kryptonian')
    ) {
      bonus += def.kryptonianBonus;
    }
  }

  // Arch-Nemesis intense focus (+1.5 to both sides when facing each other, or whoever holds the nemesis bond)
  if (attacker.archNemesisId && attacker.archNemesisId === defender.id) {
    bonus += 1.5;
  }

  // Discovered Secret Weakness (+3.5 huge tactical counter!)
  if (
    attacker.discoveredWeaknessTargetId &&
    attacker.discoveredWeaknessTargetId === defender.id
  ) {
    bonus += 3.5;
  }

  return bonus;
}

/**
 * Evaluates Marvel/DC team power combos when 2+ allies fight together.
 * Returns a combat bonus (+1.0 to +2.0) and a punchy comic combo callout!
 */
export function evaluateComicTeamCombo(
  state: EngineState,
  allies: TributeState[],
  targetName: string
): { bonus: number; logText: string; involvedIds: string[] } | null {
  const universe = getComicUniverseForTheme(state.config.arenaThemeId);
  if (!universe) return null;
  const living = allies.filter((a) => a && a.alive && a.powerName);
  if (living.length < 2) return null;

  const hasMech = (t: TributeState, m: string) =>
    t.powerMechanicId === m || t.secondaryPowerMechanicId === m;

  // 1. Fastball Special (Heavy thrower + Claw/Regen/Brawler)
  const thrower = living.find(
    (a) =>
      hasMech(a, 'gamma_rage') ||
      hasMech(a, 'vibranium_reflect') ||
      hasMech(a, 'solar_kryptonian') ||
      a.str >= 3
  );
  const projectile = living.find(
    (a) =>
      a.id !== thrower?.id &&
      (hasMech(a, 'healing_factor') ||
        hasMech(a, 'underdog_squirrel') ||
        hasMech(a, 'symbiote_hunger') ||
        (a.powerLevel ?? 0) >= 4)
  );
  if (thrower && projectile) {
    return {
      bonus: 2.0,
      logText: `COMBO MOVE — FASTBALL SPECIAL! ${thrower.name} hurls ${projectile.name} straight at ${targetName} like a human missile, combining ${thrower.powerName} with ${projectile.powerName} (+2.0 team combo)!`,
      involvedIds: [thrower.id, projectile.id],
    };
  }

  // 2. Speed-Blitz Volley (Speedster + Ranged/Energy)
  const speedster = living.find((a) => hasMech(a, 'speedster_blur'));
  const blaster = living.find(
    (a) => a.id !== speedster?.id && (a.powerLevel ?? 0) >= 4
  );
  if (speedster && blaster) {
    return {
      bonus: 2.0,
      logText: `COMBO MOVE — SPEED-BLITZ VOLLEY! ${speedster.name} circles ${targetName} in a supersonic vortex while ${blaster.name} fires ${blaster.powerName} straight through the gap (+2.0 team combo)!`,
      involvedIds: [speedster.id, blaster.id],
    };
  }

  // 3. Psychic Tactical Ambush (Telepath + Prep/Stealth)
  const telepath = living.find((a) => hasMech(a, 'telepathy_read'));
  const tactician = living.find(
    (a) =>
      a.id !== telepath?.id &&
      (hasMech(a, 'prep_counter') || hasMech(a, 'stealth_vanish'))
  );
  if (telepath && tactician) {
    return {
      bonus: 2.0,
      logText: `COMBO MOVE — PSYCHIC TACTICAL AMBUSH! ${telepath.name} telepathically broadcasts ${targetName}’s next strike in real time so ${tactician.name} counters cleanly with ${tactician.powerName} (+2.0 team combo)!`,
      involvedIds: [telepath.id, tactician.id],
    };
  }

  // 4. Mystic Portal Flank
  const mystic = living.find((a) => hasMech(a, 'mystic_portal'));
  const striker = living.find((a) => a.id !== mystic?.id);
  if (mystic && striker) {
    return {
      bonus: 2.0,
      logText: `COMBO MOVE — PORTAL FLANK! ${mystic.name} snaps open a glowing ring behind ${targetName} so ${striker.name} blasts straight through with ${striker.powerName} (+2.0 team combo)!`,
      involvedIds: [mystic.id, striker.id],
    };
  }

  // 5. Comic Chaos Distraction (Joke ally + Powerhouse)
  const joker = living.find(
    (a) => hasMech(a, 'joke_mishap') || hasMech(a, 'comic_gadget_wild')
  );
  const heavy = living.find((a) => a.id !== joker?.id && (a.powerLevel ?? 0) >= 5);
  if (joker && heavy) {
    return {
      bonus: 1.5,
      logText: `COMBO MOVE — RIDICULOUS DISTRACTION! ${joker.name} utterly baffles ${targetName} with ${joker.powerName}, leaving a wide-open lane for ${heavy.name} to slam in with ${heavy.powerName} (+1.5 team combo)!`,
      involvedIds: [joker.id, heavy.id],
    };
  }

  // 6. Matching Faction Coalition Finisher
  const heroes = living.filter((a) => a.comicAlignment === 'hero');
  const villains = living.filter((a) => a.comicAlignment === 'villain');
  if (heroes.length >= 2) {
    const fName = universe === 'marvel' ? 'Avengers-style' : 'Justice-style';
    return {
      bonus: 1.0,
      logText: `HEROIC TEAM-UP! ${heroes[0].name} and ${heroes[1].name} execute a synchronized ${fName} tandem strike against ${targetName} (+1.0 synergy)!`,
      involvedIds: [heroes[0].id, heroes[1].id],
    };
  }
  if (villains.length >= 2) {
    const fName = universe === 'marvel' ? 'Sinister Syndicate' : 'Legion of Doom';
    return {
      bonus: 1.0,
      logText: `VILLAINOUS CROSSFIRE! ${villains[0].name} and ${villains[1].name} unleash a ruthless ${fName} ambush on ${targetName} (+1.0 synergy)!`,
      involvedIds: [villains[0].id, villains[1].id],
    };
  }

  return null;
}

/**
 * Records a combat clash between two Marvel/DC tributes, escalating repeated clashes
 * or mutual feuds into official Arch-Nemesis Rivalries!
 */
export function recordComicClashAndNemesis(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  const universe = getComicUniverseForTheme(state.config.arenaThemeId);
  if (!universe || !tA || !tB || tA.id === tB.id) return;

  if (!tA.comicClashCounts) tA.comicClashCounts = {};
  if (!tB.comicClashCounts) tB.comicClashCounts = {};
  tA.comicClashCounts[tB.id] = (tA.comicClashCounts[tB.id] ?? 0) + 1;
  tB.comicClashCounts[tA.id] = (tB.comicClashCounts[tA.id] ?? 0) + 1;

  // If already Arch-Nemeses, announce the rematch if both are alive
  if (tA.archNemesisId === tB.id && tA.alive && tB.alive) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `ARCH-NEMESIS SHOWDOWN! ${tA.name} and ${tB.name} lock eyes with lethal fury—their legendary comic rivalry burns hotter than ever!`,
      involvedIds: [tA.id, tB.id],
    });
    return;
  }

  const clashes = tA.comicClashCounts[tB.id];
  const mutualHate =
    Boolean(tA.hatedTributes?.some((h) => h.targetId === tB.id)) &&
    Boolean(tB.hatedTributes?.some((h) => h.targetId === tA.id));
  const opposingAlignments =
    (tA.comicAlignment === 'hero' && tB.comicAlignment === 'villain') ||
    (tA.comicAlignment === 'villain' && tB.comicAlignment === 'hero');

  if (
    tA.alive &&
    tB.alive &&
    (clashes >= 2 || mutualHate || (opposingAlignments && clashes >= 1 && Math.random() < 0.45))
  ) {
    tA.archNemesisId = tB.id;
    tB.archNemesisId = tA.id;
    logs.push({
      id: makeEntryId(),
      category: 'social',
      text: `ARCH-NEMESIS DECLARED! After surviving each other’s wrath, ${tA.name} (${formatComicAlignmentLabel(tA.comicAlignment) || 'Fighter'}) and ${tB.name} (${formatComicAlignmentLabel(tB.comicAlignment) || 'Fighter'}) swear eternal enmity as sworn Arch-Nemeses (+1.5 clash ferocity in rematches)!`,
      involvedIds: [tA.id, tB.id],
    });
  }
}

/**
 * Checks once-per-game lethal-blow saves granted by Iconic Relics (Cosmic Cube, Mother Box).
 */
export function tryComicArtifactPreventDeath(
  victim: TributeState,
  causeOfDeath: string,
  state: EngineState,
  logs: LogEntry[],
  makeEntryId: () => string
): boolean {
  const universe = getComicUniverseForTheme(state.config.arenaThemeId);
  if (!universe || !victim.alive || !victim.comicArtifactId || victim.comicArtifactSaveUsed) {
    return false;
  }
  if (/starv|dehydrat|incursion|antimatter|crisis|landmine/i.test(causeOfDeath)) {
    return false;
  }
  const def = COMIC_ARTIFACT_BY_ID[victim.comicArtifactId];
  if (!def?.grantsLethalSave) return false;

  victim.comicArtifactSaveUsed = true;
  const otherLocs = OUTER_LOCATIONS.filter((l) => l !== victim.location);
  if (otherLocs.length > 0) {
    victim.location = otherLocs[Math.floor(Math.random() * otherLocs.length)];
  }
  const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
  const p = getPronouns(victim);

  if (def.id === 'cosmic_cube') {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `COSMIC CUBE REALITY WARP! Faced with death (${causeOfDeath}), ${victim.name} shatters space around ${p.refl} with the Cosmic Cube and materializes alive in ${locName}!`,
      involvedIds: [victim.id],
    });
  } else {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `MOTHER BOX BOOM TUBE! A blinding Apokoliptian Boom Tube snaps open beneath ${victim.name}, whisking ${p.obj} clear of death (${causeOfDeath}) to ${locName}!`,
      involvedIds: [victim.id],
    });
  }
  recordPowerEvolutionTrigger(state, victim, 'survived_wound', `cheating death with ${def.name}`);
  return true;
}

/**
 * Handles relic transfer/drop and Arch-Nemesis closure when a tribute dies in Marvel/DC.
 */
export function handleComicDeathHook(
  victim: TributeState,
  killer: TributeState | null,
  state: EngineState,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  const universe = getComicUniverseForTheme(state.config.arenaThemeId);
  if (!universe) return;
  const world = ensureComicWorldState(state);

  // Arch-Nemesis vanquished callout
  if (killer && killer.alive && killer.archNemesisId === victim.id) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `NEMESIS VANQUISHED! ${killer.name} finally ends ${getPronouns(killer).poss} bitter rivalry by striking down Arch-Nemesis ${victim.name}!`,
      involvedIds: [killer.id, victim.id],
    });
    killer.archNemesisId = null;
  }

  // Clear discovered weakness if target died
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t) continue;
    if (t.discoveredWeaknessTargetId === victim.id) {
      t.discoveredWeaknessTargetId = null;
      t.discoveredWeaknessLabel = null;
    }
    if (t.archNemesisId === victim.id && t.id !== killer?.id) {
      t.archNemesisId = null;
    }
  }

  // Transfer or drop Iconic Artifact
  if (victim.comicArtifactId) {
    const def = COMIC_ARTIFACT_BY_ID[victim.comicArtifactId];
    victim.comicArtifactId = null;
    victim.comicArtifactName = null;
    victim.comicArtifactDesc = null;

    if (def) {
      const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
      if (killer && killer.alive && !killer.comicArtifactId) {
        if (def.requiresWorthiness && !isWorthyOfMjolnir(killer)) {
          world.groundArtifacts.push({
            id: def.id,
            name: def.name,
            shortDesc: def.shortDesc,
            location: victim.location,
            universe: def.universe,
          });
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `UNWORTHY! ${killer.name} tries to wrench ${def.name} from fallen ${victim.name}’s grip in ${locName}, but the enchanted hammer refuses to budge a single millimeter!`,
            involvedIds: [killer.id, victim.id],
          });
        } else {
          killer.comicArtifactId = def.id;
          killer.comicArtifactName = def.name;
          killer.comicArtifactDesc = def.shortDesc;
          killer.comicArtifactSaveUsed = false;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            text: `RELIC CLAIMED! Standing over ${victim.name}, ${killer.name} seizes ${def.name} (${def.shortDesc})!`,
            involvedIds: [killer.id, victim.id],
          });
        }
      } else {
        world.groundArtifacts.push({
          id: def.id,
          name: def.name,
          shortDesc: def.shortDesc,
          location: victim.location,
          universe: def.universe,
        });
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${def.name} falls unclaimed onto the ground in ${locName}, radiating power for any tribute bold enough to seize it!`,
          involvedIds: [victim.id],
        });
      }
    }
  }
}

function getWeaknessNameForTarget(target: TributeState, universe: ComicUniverseKind): string {
  const mech = target.powerMechanicId;
  if (mech === 'solar_kryptonian') return 'Kryptonite & red-sun frequency';
  if (mech === 'symbiote_hunger') return 'high-frequency sonic & fire blasts';
  if (mech === 'healing_factor') return 'carbonadium / neural-lock overload';
  if (mech === 'vibranium_reflect') return 'kinetic-overload saturation limit';
  if (mech === 'speedster_blur') return 'frictionless ice-slick ambush timing';
  if (mech === 'mystic_portal') return 'spell-disruption silence timing';
  if (mech === 'gamma_rage') return 'calming gas & precision nerve-strike';
  return universe === 'dc'
    ? 'a Batman-grade contingency exploit'
    : 'a stark tactical blind spot';
}

/**
 * Runs all 5 Marvel & DC world systems each Day/Night phase:
 *  1. Dynamic Hero / Anti-Hero / Villain Alignment Shifts & Civil War Friction
 *  2. Iconic Relic Drops, Worthiness Checks & Relic Passives (Mother Box heal, Lasso spy scan)
 *  3. Secret Weakness Discovery by high-INT / Prep / Telepath tributes
 *  4. Roaming Supervillain Crisis Boss Spawning, Patrols & Multi-Tribute Showdowns
 */
export function processComicUniversePhase(
  state: EngineState,
  isNight: boolean,
  rng: () => number,
  makeEntryId: () => string,
  killFn: (victim: TributeState, cause: string) => void
): LogEntry[] {
  const universe = getComicUniverseForTheme(state.config.arenaThemeId);
  if (!universe) return [];

  const logs: LogEntry[] = [];
  const world = ensureComicWorldState(state);
  const theme = getArenaTheme(state.config.arenaThemeId);
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  if (living.length <= 1) return logs;

  // --- 1. HERO / ANTI-HERO / VILLAIN ALIGNMENT SHIFTS & CIVIL WAR TENSION ---
  for (const t of living) {
    if (!t.comicAlignment) {
      t.comicAlignment =
        t.morality === 'good' ? 'hero' : t.morality === 'evil' ? 'villain' : 'antihero';
    }
    const p = getPronouns(t);
    const bad = t.stats?.badDeedsCommitted ?? 0;
    const good = t.stats?.goodDeedsPerformed ?? 0;

    if (t.comicAlignment === 'hero' && (bad >= 2 || (t.kills >= 3 && bad >= 1))) {
      t.comicAlignment = bad >= 3 ? 'villain' : 'antihero';
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text:
          t.comicAlignment === 'villain'
            ? `CORRUPTION ARC! Haunted by ruthless bloodshed in the arena, former Hero ${t.name} crosses the line and embraces life as a full-fledged Villain!`
            : `DARK TURN! Hardened by survival, ${t.name} abandons strict Hero ideals and becomes a ruthless Anti-Hero.`,
        involvedIds: [t.id],
      });
    } else if (t.comicAlignment === 'antihero' && bad >= 3) {
      t.comicAlignment = 'villain';
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `VILLAIN ASCENSION! Embracing total ruthlessness, ${t.name} sheds ${p.poss} Anti-Hero code and turns Villain!`,
        involvedIds: [t.id],
      });
    } else if (
      (t.comicAlignment === 'villain' || t.comicAlignment === 'antihero') &&
      good >= 2 &&
      bad <= good
    ) {
      const prev = formatComicAlignmentLabel(t.comicAlignment);
      t.comicAlignment = 'hero';
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `REDEMPTION ARC! After repeatedly defending and sparing others, former ${prev} ${t.name} earns the mantle of a true Hero!`,
        involvedIds: [t.id],
      });
    }
  }

  // Civil War friction if a Hero and Villain share an alliance (when no Crisis Boss unites them)
  if (!world.activeCrisisBoss && rng() < 0.24) {
    for (const team of Object.values(state.teams)) {
      if (!team || team.memberIds.length < 2) continue;
      const members = team.memberIds
        .map((id) => state.tributes[id])
        .filter((m) => m && m.alive);
      const hero = members.find((m) => m.comicAlignment === 'hero');
      const villain = members.find((m) => m.comicAlignment === 'villain');
      if (hero && villain) {
        const locName = theme.locationLabels[hero.location];
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `CIVIL WAR TENSION! Hero ${hero.name} and Villain ${villain.name} clash furiously over tactics in ${locName}—their fragile comic alliance is stretched to the breaking point!`,
          involvedIds: [hero.id, villain.id],
        });
        hero.insanityPoints = Math.min(hero.insanityThreshold + 3, hero.insanityPoints + 1);
        break;
      }
    }
  }

  // --- 2. ICONIC ARTIFACT WORLD DROPS, CLAIMING & RELIC PASSIVES ---
  // Active relic passives (Mother Box auto-heal, Lasso of Truth spy reveal)
  for (const t of living) {
    if (!t.comicArtifactId) continue;
    const def = COMIC_ARTIFACT_BY_ID[t.comicArtifactId];
    if (!def) continue;
    if (def.autoHeals && t.criticalInjuries.length > 0 && rng() < 0.65) {
      t.criticalInjuries.shift();
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: `MOTHER BOX PING! ${t.name}’s Mother Box hums with New Genesis energy and instantly knits away a critical injury!`,
        involvedIds: [t.id],
      });
    }
    if (def.unmasksSpies && rng() < 0.45) {
      const spy = living.find(
        (o) =>
          o.id !== t.id &&
          o.location === t.location &&
          o.spyTargetTeamId &&
          o.spyTargetTeamId === t.teamId
      );
      if (spy) {
        spy.spyTargetTeamId = null;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `LASSO OF TRUTH! Wrapping the golden lasso around ${spy.name}, ${t.name} compels ${spy.name} to confess to being a double-agent spy on the spot!`,
          involvedIds: [t.id, spy.id],
        });
      }
    }
  }

  // Spawn a new universe relic mid-game (max 2 spawned per game so they feel legendary!)
  const universeArtifacts = COMIC_ARTIFACTS.filter(
    (a) => a.universe === universe && !world.spawnedArtifactIds.includes(a.id)
  );
  if (
    state.dayNumber >= 1 &&
    living.length >= 4 &&
    world.spawnedArtifactIds.length < 2 &&
    universeArtifacts.length > 0 &&
    rng() < 0.28
  ) {
    const relic = universeArtifacts[Math.floor(rng() * universeArtifacts.length)];
    const dropLoc = OUTER_LOCATIONS[Math.floor(rng() * OUTER_LOCATIONS.length)];
    world.spawnedArtifactIds.push(relic.id);
    world.groundArtifacts.push({
      id: relic.id,
      name: relic.name,
      shortDesc: relic.shortDesc,
      location: dropLoc,
      universe,
    });
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `COSMIC ARTIFACT DROP! A blinding beam splits ${theme.locationLabels[dropLoc]}—leaving ${relic.name} (${relic.shortDesc}) waiting to be claimed!`,
      involvedIds: [],
    });
  }

  // Let tributes in a relic's sector try to claim it!
  if (world.groundArtifacts.length > 0) {
    const remainingGround: typeof world.groundArtifacts = [];
    for (const drop of world.groundArtifacts) {
      const def = COMIC_ARTIFACT_BY_ID[drop.id];
      const candidates = living
        .filter((t) => t.location === drop.location && !t.comicArtifactId)
        .sort(() => rng() - 0.5);
      if (!def || candidates.length === 0) {
        remainingGround.push(drop);
        continue;
      }

      let claimed = false;
      const locName = theme.locationLabels[drop.location];
      for (const finder of candidates) {
        if (def.requiresWorthiness && !isWorthyOfMjolnir(finder)) {
          logs.push({
            id: makeEntryId(),
            category: 'gamemaker',
            text: `UNWORTHY! ${finder.name} discovers ${def.name} half-buried in ${locName}, strains with both hands until ${getPronouns(finder).poss} face turns purple, and fails to lift it an inch!`,
            involvedIds: [finder.id],
          });
          // Only log 1 unworthy attempt per phase so it stays punchy
          break;
        }
        finder.comicArtifactId = def.id;
        finder.comicArtifactName = def.name;
        finder.comicArtifactDesc = def.shortDesc;
        finder.comicArtifactSaveUsed = false;
        if (def.id === 'infinity_stone' && (finder.powerLevel ?? 0) < 12) {
          finder.powerLevel = Math.min(12, (finder.powerLevel ?? 0) + 1);
        }
        const underdogTag =
          (finder.powerLevel ?? 0) <= 3
            ? '—turning an overlooked underdog into an instant game-changer'
            : '';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text:
            def.id === 'mjolnir'
              ? `WORTHY!! Thunder shatters the sky over ${locName} as ${finder.name} lifts ${def.name} effortlessly${underdogTag} (${def.shortDesc})!`
              : `ICONIC RELIC CLAIMED! ${finder.name} recovers ${def.name} in ${locName}${underdogTag} (${def.shortDesc})!`,
          involvedIds: [finder.id],
        });
        claimed = true;
        break;
      }
      if (!claimed) {
        remainingGround.push(drop);
      }
    }
    world.groundArtifacts = remainingGround;
  }

  // --- 3. SECRET WEAKNESS DISCOVERY ---
  if (rng() < 0.28) {
    const investigators = living
      .filter(
        (t) =>
          !t.discoveredWeaknessTargetId &&
          (t.int >= 2 ||
            t.powerMechanicId === 'prep_counter' ||
            t.secondaryPowerMechanicId === 'prep_counter' ||
            t.powerMechanicId === 'telepathy_read')
      )
      .sort(() => rng() - 0.5);

    for (const inv of investigators) {
      const target =
        (inv.archNemesisId && state.tributes[inv.archNemesisId]?.alive
          ? state.tributes[inv.archNemesisId]
          : null) ??
        living
          .filter(
            (o) =>
              o.id !== inv.id &&
              (!inv.teamId || o.teamId !== inv.teamId) &&
              (o.powerLevel ?? 0) >= 7
          )
          .sort((a, b) => (b.powerLevel ?? 0) - (a.powerLevel ?? 0))[0];

      if (!target) continue;
      const weakness = getWeaknessNameForTarget(target, universe);
      inv.discoveredWeaknessTargetId = target.id;
      inv.discoveredWeaknessLabel = weakness;
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `CONTINGENCY FILE UNLOCKED! Analyzing combat telemetry in ${theme.locationLabels[inv.location]}, ${inv.name} discovers ${target.name}’s secret weakness (${weakness})—gaining a massive +3.5 counter edge in their next clash!`,
        involvedIds: [inv.id, target.id],
      });
      break;
    }
  }

  // --- 4. ROAMING SUPERVILLAIN CAMEOS / CRISIS BOSSES ---
  if (!world.activeCrisisBoss) {
    const availableBosses = COMIC_CRISIS_BOSSES.filter(
      (b) => b.universe === universe && !world.defeatedBossIds.includes(b.id)
    );
    if (
      state.dayNumber >= 2 &&
      living.length >= 5 &&
      world.defeatedBossIds.length < 2 &&
      availableBosses.length > 0 &&
      rng() < 0.26
    ) {
      const tpl = availableBosses[Math.floor(rng() * availableBosses.length)];
      const spawnLoc = OUTER_LOCATIONS[Math.floor(rng() * OUTER_LOCATIONS.length)];
      world.activeCrisisBoss = {
        id: tpl.id,
        name: tpl.name,
        title: tpl.title,
        universe,
        location: spawnLoc,
        hp: tpl.maxHp,
        maxHp: tpl.maxHp,
        alive: true,
        kills: 0,
        killedNames: [],
        slayerNames: [],
      };
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: tpl.arrivalIntro(theme.locationLabels[spawnLoc]),
        involvedIds: [],
      });
    }
  } else if (world.activeCrisisBoss.alive) {
    const boss = world.activeCrisisBoss;
    const tpl = COMIC_CRISIS_BOSSES.find((b) => b.id === boss.id);

    // 45% chance the roaming Crisis Boss shifts to another outer sector
    if (rng() < 0.45) {
      const otherLocs = OUTER_LOCATIONS.filter((l) => l !== boss.location);
      const nextLoc = otherLocs[Math.floor(rng() * otherLocs.length)];
      boss.location = nextLoc;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `CRISIS PATROL: ${boss.name} (${boss.hp}/${boss.maxHp} HP) sweeps into ${theme.locationLabels[nextLoc]}, triggering red-alert threat beacons!`,
        involvedIds: [],
      });
    }

    // Tributes currently in the Crisis Boss's sector confront or flee the threat!
    const inSector = living.filter((t) => t.location === boss.location);
    if (inSector.length >= 2) {
      // Cross-faction temporary team-up to battle the Crisis Boss!
      const fighters = inSector.slice(0, 3);
      const totalPower = fighters.reduce(
        (sum, f) =>
          sum +
          (f.powerLevel ?? 2) +
          (f.comicArtifactId ? 3 : 0) +
          (f.secondaryPowerName ? 2 : 0),
        0
      );
      const hasMixedAlignments =
        fighters.some((f) => f.comicAlignment === 'hero') &&
        fighters.some((f) => f.comicAlignment === 'villain');
      const fighterNames = fighters.map((f) => f.name).join(' and ');
      const dmg = totalPower >= 18 || rng() < 0.45 ? 2 : 1;
      boss.hp = Math.max(0, boss.hp - dmg);

      if (boss.hp <= 0) {
        boss.alive = false;
        boss.slayerNames = fighters.map((f) => f.name);
        world.defeatedBossIds.push(boss.id);
        world.crisisBossHistory.push({ ...boss, killedNames: [...boss.killedNames] });
        world.activeCrisisBoss = null;

        for (const f of fighters) {
          f.powerLevel = Math.min(12, (f.powerLevel ?? 0) + 2);
          f.spotlightPopularityBonus = (f.spotlightPopularityBonus ?? 0) + 3;
          recordPowerEvolutionTrigger(
            state,
            f,
            'underdog_clash',
            `helping topple ${boss.name}`
          );
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `${tpl?.defeatHeadline ?? 'CRISIS THREAT DEFEATED!'} ${
            hasMixedAlignments ? 'Setting aside Hero vs. Villain grudges, ' : ''
          }${fighterNames} combine powers in ${theme.locationLabels[boss.location]} to destroy ${boss.name}—earning a massive +2 Power Level Surge!`,
          involvedIds: fighters.map((f) => f.id),
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `CRISIS CLASH! ${
            hasMixedAlignments ? 'Forming an uneasy Hero-Villain truce, ' : ''
          }${fighterNames} hammer ${boss.name} in ${theme.locationLabels[boss.location]} (${boss.hp}/${boss.maxHp} HP left) before scrambling clear of counter-fire!`,
          involvedIds: fighters.map((f) => f.id),
        });
        // Small risk one fighter gets caught by counter-fire if weak
        const weakest = [...fighters].sort(
          (a, b) => (a.powerLevel ?? 0) + a.dex - ((b.powerLevel ?? 0) + b.dex)
        )[0];
        if (weakest && (weakest.powerLevel ?? 0) <= 5 && rng() < 0.22) {
          const cause = tpl?.killCause ?? `slain by ${boss.name}`;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `${boss.name} retaliates with a blinding salvo—catching ${weakest.name} square in the blast!`,
            involvedIds: [weakest.id],
          });
          killFn(weakest, cause);
          if (!weakest.alive) {
            boss.kills += 1;
            boss.killedNames.push(weakest.name);
          }
        }
      }
    } else if (inSector.length === 1) {
      const solo = inSector[0];
      const p = getPronouns(solo);
      const escapeScore = (solo.powerLevel ?? 0) * 0.04 + solo.dex * 0.06;
      const roll = rng();
      if (roll < Math.max(0.1, 0.26 - escapeScore)) {
        const cause = tpl?.killCause ?? `slain by ${boss.name}`;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `CRISIS CASUALTY! Caught alone in ${theme.locationLabels[boss.location]}, ${solo.name} cannot outrun ${boss.name} and is overwhelmed!`,
          involvedIds: [solo.id],
        });
        killFn(solo, cause);
        if (!solo.alive) {
          boss.kills += 1;
          boss.killedNames.push(solo.name);
        }
      } else if ((solo.powerLevel ?? 0) >= 8 && roll < 0.65) {
        boss.hp = Math.max(0, boss.hp - 1);
        if (boss.hp <= 0) {
          boss.alive = false;
          boss.slayerNames = [solo.name];
          world.defeatedBossIds.push(boss.id);
          world.crisisBossHistory.push({ ...boss, killedNames: [...boss.killedNames] });
          world.activeCrisisBoss = null;
          solo.powerLevel = Math.min(12, (solo.powerLevel ?? 0) + 2);
          solo.spotlightPopularityBonus = (solo.spotlightPopularityBonus ?? 0) + 4;
          recordPowerEvolutionTrigger(state, solo, 'kill', `solo-defeating ${boss.name}`);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SOLO LEGEND! ${tpl?.defeatHeadline ?? 'CRISIS DEFEATED!'} ${solo.name} stands alone in ${theme.locationLabels[boss.location]} and obliterates ${boss.name} with ${solo.powerName} (+2 Power Level Surge)!`,
            involvedIds: [solo.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `${solo.name} trades blistering blows with ${boss.name} in ${theme.locationLabels[boss.location]} (${boss.hp}/${boss.maxHp} HP left) before falling back!`,
            involvedIds: [solo.id],
          });
        }
      } else {
        const safeLocs = OUTER_LOCATIONS.filter((l) => l !== boss.location);
        const dest = safeLocs[Math.floor(rng() * safeLocs.length)];
        solo.location = dest;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          text: `Spotting ${boss.name} tearing through ${theme.locationLabels[boss.location]}, ${solo.name} dives for cover and retreats to ${theme.locationLabels[dest]}!`,
          involvedIds: [solo.id],
        });
      }
    }
  }

  return logs;
}
