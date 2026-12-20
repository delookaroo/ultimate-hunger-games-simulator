import {
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';
import { recordPowerEvolutionTrigger } from './specialBiomeSystems';

export type ComicUniverseKind = 'marvel' | 'dc' | 'xmen' | 'spiderman';

export function getComicUniverseForTheme(themeId?: string): ComicUniverseKind | null {
  if (themeId === 'marvel_universe') return 'marvel';
  if (themeId === 'dc_universe') return 'dc';
  if (themeId === 'xmen_mansion') return 'xmen';
  if (themeId === 'spiderman_nyc') return 'spiderman';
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
  // X-Men Relics
  {
    id: 'cerebro_helmet',
    name: 'Cerebro Amplifier Helmet',
    universe: 'xmen',
    shortDesc: '+2.0 combat power, unmasks spies & sharpens psychic awareness',
    combatBonus: 2.0,
    unmasksSpies: true,
  },
  {
    id: 'crimson_gem_cyttorak',
    name: 'Crimson Gem of Cyttorak',
    universe: 'xmen',
    shortDesc: '+3.5 unstoppable combat power & +1 Power Level Juggernaut surge',
    combatBonus: 3.5,
  },
  {
    id: 'phoenix_shard',
    name: 'Phoenix Force Ember Shard',
    universe: 'xmen',
    shortDesc: '+3.0 combat power & fiery cosmic rebirth once to cheat death',
    combatBonus: 3.0,
    grantsLethalSave: true,
    autoHeals: true,
  },
  {
    id: 'muramasa_blade',
    name: 'Muramasa Soul-Blade',
    universe: 'xmen',
    shortDesc: '+2.0 base combat, +3.5 counter power vs Level 8+ Omega threats',
    combatBonus: 2.0,
    heavyweightBonus: 3.5,
  },
  // Spider-Man Relics
  {
    id: 'iron_spider_harness',
    name: 'Stark Iron Spider Armor',
    universe: 'spiderman',
    shortDesc: '+3.0 combat power & automated Instant-Kill shield saves from death once',
    combatBonus: 3.0,
    grantsLethalSave: true,
  },
  {
    id: 'symbiote_canister',
    name: 'Oscorp Symbiote Canister',
    universe: 'spiderman',
    shortDesc: '+3.5 savage combat power & instant +1 Power Level bio-bond surge',
    combatBonus: 3.5,
  },
  {
    id: 'goblin_glider_pack',
    name: 'Oscorp Goblin Glider & Satchel',
    universe: 'spiderman',
    shortDesc: '+2.5 combat power & auto-stabilizing combat stims',
    combatBonus: 2.5,
    autoHeals: true,
  },
  {
    id: 'web_of_life_totem',
    name: 'Web of Life & Destiny Totem',
    universe: 'spiderman',
    shortDesc: '+1.5 combat power, +3.5 Spider-Verse counter vs Level 8+ heavyweights',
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
  // Marvel Roaming Bosses (8)
  {
    id: 'ultron_prime',
    name: 'Ultron Prime Squadron',
    title: 'Rogue Vibranium AI Swarm',
    universe: 'marvel',
    maxHp: 5,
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
    maxHp: 5,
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
    maxHp: 6,
    arrivalIntro: (loc) =>
      `COSMIC CRISIS! Riding a slab of shattered asteroid, Terrax the Herald crashes into ${loc}, splitting the ground with his Cosmic Axe!`,
    killCause: 'cleaved by Terrax the Herald’s Cosmic Axe',
    defeatHeadline: 'HERALD OF GALACTUS TOPPLED!',
  },
  {
    id: 'thanos_black_order',
    name: 'Thanos & the Black Order',
    title: 'The Mad Titan’s Vanguard',
    universe: 'marvel',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `TITAN-CLASS CRISIS! A Q-Ship darkens the clouds over ${loc} as Thanos and the Black Order descend in golden battle armor to cull half the sector!`,
    killCause: 'crushed by Thanos & the Black Order',
    defeatHeadline: 'THE MAD TITAN’S VANGUARD BROKEN!',
  },
  {
    id: 'doctor_doom_legion',
    name: 'Doctor Doom’s Doombot Legion',
    title: 'Armored Sorcerer-Monarch Division',
    universe: 'marvel',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! Emerald arcane lightning heralds Doctor Doom’s Armored Doombot Legion marching into ${loc} in flawless Latverian formation!`,
    killCause: 'annihilated by Doctor Doom’s Doombot Legion',
    defeatHeadline: 'DOOMBOT LEGION REDUCED TO SCRAP!',
  },
  {
    id: 'kang_conqueror',
    name: 'Kang the Conqueror',
    title: 'Chronopolis Time-Warlord',
    universe: 'marvel',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `TEMPORAL CRISIS! A cobalt time-sphere materializes above ${loc}—Kang the Conqueror steps forth with 40th-century chronal cannons locked on!`,
    killCause: 'erased from the timeline by Kang the Conqueror',
    defeatHeadline: 'KANG’S TIMELINE SHATTERED!',
  },
  {
    id: 'dormammu_avatar',
    name: 'Dormammu’s Dark Avatar',
    title: 'Dread Lord of the Dark Dimension',
    universe: 'marvel',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `MYSTIC CRISIS! Reality peels apart over ${loc} in blinding violet flames as Dormammu’s Dark Dimension Avatar manifests to devour the arena!`,
    killCause: 'consumed in Dark Dimension fire by Dormammu’s Avatar',
    defeatHeadline: 'DORMAMMU’S AVATAR BANISHED!',
  },
  {
    id: 'annihilus_wave',
    name: 'Annihilus & the Annihilation Wave',
    title: 'Lord of the Negative Zone',
    universe: 'marvel',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! A screeching Negative Zone rift erupts in ${loc} as Annihilus leads a chitinous Annihilation Wave swarm armed with the Cosmic Control Rod!`,
    killCause: 'torn apart by Annihilus & the Annihilation Wave',
    defeatHeadline: 'ANNIHILATION WAVE DRIVEN BACK!',
  },
  // DC Roaming Bosses (8)
  {
    id: 'doomsday_rampage',
    name: 'Doomsday',
    title: 'Unstoppable Kryptonian Monster',
    universe: 'dc',
    maxHp: 6,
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
    maxHp: 5,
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
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! A roaring Boom Tube rips open over ${loc}, unleashing an Apokolips Parademon War-Swarm armed with fire-pit cannons!`,
    killCause: 'overwhelmed by the Apokolips Parademon War-Swarm',
    defeatHeadline: 'PARADEMON INVASION REPELLED!',
  },
  {
    id: 'darkseid_omega',
    name: 'Darkseid & the Omega Elite',
    title: 'Tyrant of Apokolips',
    universe: 'dc',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `OMEGA CRISIS! Ash rains across ${loc} as Darkseid steps through a colossal Boom Tube, his eyes blazing with zig-zagging crimson Omega Beams!`,
    killCause: 'obliterated by Darkseid’s Omega Beams',
    defeatHeadline: 'DARKSEID FORCED BACK TO APOKOLIPS!',
  },
  {
    id: 'trigon_terrible',
    name: 'Trigon the Terrible',
    title: 'Interdimensional Demon Sovereign',
    universe: 'dc',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `HELLFIRE CRISIS! Four glowing crimson eyes open in the blood-red sky above ${loc} as Trigon the Terrible rises through cracked brimstone!`,
    killCause: 'incinerated by Trigon the Terrible’s hellfire',
    defeatHeadline: 'TRIGON BANISHED TO THE UNDERREALM!',
  },
  {
    id: 'parallax_fear',
    name: 'Parallax (Fear Entity)',
    title: 'Living Parasite of Yellow Fear',
    universe: 'dc',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `SPECTRUM CRISIS! A monstrous golden insectoid spectre of pure terror—Parallax—descends over ${loc}, turning every shadow into blinding yellow nightmares!`,
    killCause: 'consumed by Parallax’s yellow fear-constructs',
    defeatHeadline: 'PARALLAX CONTAINED AND SHATTERED!',
  },
  {
    id: 'starro_conqueror',
    name: 'Starro the Conqueror',
    title: 'Galactic Star-Spore Titan',
    universe: 'dc',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! A skyscraper-sized alien starfish—Starro the Conqueror—crashes into ${loc}, firing swarms of mind-controlling star-spores!`,
    killCause: 'overrun by Starro the Conqueror’s psychic spores',
    defeatHeadline: 'STARRO THE CONQUEROR TOPPLED!',
  },
  {
    id: 'zod_phantom_squad',
    name: 'General Zod’s Phantom Squad',
    title: 'Kryptonian Military Vanguard',
    universe: 'dc',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! A shimmering glass shard of the Phantom Zone shatters above ${loc}—General Zod and his Kryptonian soldiers descend screaming "KNEEL!"`,
    killCause: 'executed by General Zod’s Phantom Zone Squad',
    defeatHeadline: 'GENERAL ZOD’S SQUAD ROUTED!',
  },
  // X-Men Roaming Bosses (4)
  {
    id: 'xmen_master_mold',
    name: 'Master Mold Sentinel Task Force',
    title: 'Trask Mutant-Extermination Unit',
    universe: 'xmen',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `MUTANT CRISIS! Towering violet Master Mold Sentinels crash into ${loc}, broadcasting "MUTANT DETECTED — TERMINATE!" across every frequency!`,
    killCause: 'vaporized by the Master Mold Sentinel Task Force',
    defeatHeadline: 'MASTER MOLD SENTINELS SCRAPPED!',
  },
  {
    id: 'xmen_apocalypse',
    name: 'Apocalypse & the Horsemen',
    title: 'En Sabah Nur, First Mutant',
    universe: 'xmen',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `OMEGA CRISIS! A Celestial pyramid rises from the earth in ${loc} as Apocalypse and his Four Horsemen declare only the fittest mutants shall survive!`,
    killCause: 'erased by Apocalypse & the Four Horsemen',
    defeatHeadline: 'APOCALYPSE DEFEATED!',
  },
  {
    id: 'xmen_juggernaut',
    name: 'Unstoppable Juggernaut',
    title: 'Crimson Avatar of Cyttorak',
    universe: 'xmen',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! Walls explode into dust across ${loc} as the helmeted Juggernaut barrels forward in an unstoppable Cyttorak momentum charge!`,
    killCause: 'flattened by the Unstoppable Juggernaut',
    defeatHeadline: 'JUGGERNAUT STOPPED COLD!',
  },
  {
    id: 'xmen_sinister_marauders',
    name: 'Mister Sinister’s Marauders',
    title: 'Genetic Harvest Clone Squad',
    universe: 'xmen',
    maxHp: 4,
    arrivalIntro: (loc) =>
      `CRISIS ALERT! Crimson diamond sigils flare in ${loc} as Mister Sinister unleashes a ruthless Marauder clone squad to harvest X-Genes!`,
    killCause: 'eliminated by Mister Sinister’s Marauders',
    defeatHeadline: 'SINISTER’S MARAUDERS WIPED OUT!',
  },
  // Spider-Man Roaming Bosses (4)
  {
    id: 'spidey_carnage',
    name: 'Carnage Crimson Rampage',
    title: 'Maximum Symbiote Nightmare',
    universe: 'spiderman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `NYC CRISIS! Maniacal laughter echoes over ${loc} as Carnage erupts in a tornado of razor crimson symbiote axes and barbed tendrils!`,
    killCause: 'shredded by Carnage’s crimson symbiote blades',
    defeatHeadline: 'CARNAGE RAMPAGE ENDED!',
  },
  {
    id: 'spidey_sinister_six',
    name: 'Sinister Six Rooftop Ambush',
    title: 'Coordinated NYC Supervillain Syndicate',
    universe: 'spiderman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `NYC CRISIS! Green smoke, crackling lightning, and mechanical tentacles converge on ${loc}—the Sinister Six launch a coordinated syndicate ambush!`,
    killCause: 'overwhelmed in a Sinister Six ambush',
    defeatHeadline: 'SINISTER SIX SCATTERED!',
  },
  {
    id: 'spidey_morlun',
    name: 'Morlun the Inheritor',
    title: 'Relentless Spider-Totem Hunter',
    universe: 'spiderman',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `SPIDER-VERSE CRISIS! A cold dimensional rift tears open over ${loc} as Morlun the Inheritor steps into the street, hunting every enhanced totem in sight!`,
    killCause: 'drained of life-force by Morlun the Inheritor',
    defeatHeadline: 'MORLUN THE INHERITOR FELLED!',
  },
  {
    id: 'spidey_kingpin_enforcers',
    name: 'Kingpin’s Armored Enforcers',
    title: 'Fisk Tower Heavy Syndicate',
    universe: 'spiderman',
    maxHp: 4,
    arrivalIntro: (loc) =>
      `NYC CRISIS! Armored Fisk Tower black-ops trucks seal off ${loc}, deploying Kingpin’s elite shock-gauntlet Enforcers with orders to leave no witnesses!`,
    killCause: 'gunned down by Kingpin’s Armored Enforcers',
    defeatHeadline: 'KINGPIN’S ENFORCERS DISMANTLED!',
  },
];

const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

export function ensureComicWorldState(state: EngineState): NonNullable<EngineState['comicWorldState']> {
  if (!state.comicWorldState) {
    state.comicWorldState = {
      spawnedArtifactIds: [],
      weaknessDiscoveriesCount: 0,
      groundArtifacts: [],
      activeCrisisBoss: null,
      defeatedBossIds: [],
      crisisBossHistory: [],
      mutantCureUsed: false,
      krakoaGateUsed: false,
      dangerRoomSector: null,
      dangerRoomHazardName: null,
      latestBugleHeadline: null,
      sinisterSixTargetId: null,
      sinisterSixMemberIds: [],
    };
  }
  return state.comicWorldState;
}

/**
 * Builds the complete list of Crisis Bosses that appeared during the match
 * (both defeated bosses and any boss still prowling when the Games ended) for the Results screen.
 */
export function buildComicCrisisBossReport(
  state: EngineState
): NonNullable<EngineState['comicWorldState']>['crisisBossHistory'] | undefined {
  const world = state.comicWorldState;
  if (!world) return undefined;
  const list = world.crisisBossHistory.map((b) => ({
    ...b,
    killedNames: [...b.killedNames],
    slayerNames: b.slayerNames ? [...b.slayerNames] : undefined,
  }));
  if (world.activeCrisisBoss && !list.some((b) => b.id === world.activeCrisisBoss!.id)) {
    list.push({
      ...world.activeCrisisBoss,
      killedNames: [...world.activeCrisisBoss.killedNames],
      slayerNames: world.activeCrisisBoss.slayerNames
        ? [...world.activeCrisisBoss.slayerNames]
        : undefined,
    });
  }
  return list.length > 0 ? list : undefined;
}

export function hasRooftopMobilityPower(t: TributeState): boolean {
  const combined = `${t.powerName ?? ''} ${t.secondaryPowerName ?? ''}`;
  return /spider|web|vulture|goblin|prowler|black cat|captain universe|spot|venom|carnage|symbiote|shrieker/i.test(
    combined
  );
}

/**
 * Initializes Marvel / DC / X-Men / Spider-Man alignments, factions, identities, and world state at game start.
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

    if (universe === 'xmen') {
      if (!t.mutantFaction) {
        t.mutantFaction =
          t.comicAlignment === 'hero'
            ? 'xavier'
            : t.comicAlignment === 'villain'
            ? 'brotherhood'
            : Math.random() < 0.5
            ? 'xavier'
            : 'brotherhood';
      }
      t.powerDampenedTurns = 0;
      t.mutantCured = false;
      t.krakoaResurrected = false;
    }

    if (universe === 'spiderman') {
      t.secretIdentityStatus =
        t.comicAlignment === 'hero' || t.comicAlignment === 'antihero'
          ? 'protected'
          : undefined;
      t.hasRooftopMobility = hasRooftopMobilityPower(t);
      t.bugleMenaceMarked = false;
      t.sinisterSixTargetId = null;
    }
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
 * Flat combat bonus from an equipped Marvel/DC/X-Men/Spider-Man iconic artifact.
 */
export function getComicArtifactCombatBonus(t: TributeState): number {
  if (!t.comicArtifactId) return 0;
  const def = COMIC_ARTIFACT_BY_ID[t.comicArtifactId];
  return def ? def.combatBonus : 0;
}

/**
 * Flat combat modifiers from X-Men Brotherhood aggression and Spider-Man NYC Rooftop Verticality
 * (boosted in clear skies, grounded during thunderstorms).
 */
export function getComicTributeCombatBonus(t: TributeState, isThunderstorm = false): number {
  let bonus = 0;
  if (t.mutantFaction === 'brotherhood') {
    bonus += 1.0;
  }
  if (t.hasRooftopMobility && !t.mutantCured && (t.powerDampenedTurns ?? 0) <= 0) {
    bonus += isThunderstorm ? -1.0 : 1.5;
  }
  return bonus;
}

/**
 * Matchup-specific combat bonuses from Comic relics, Arch-Nemesis ferocity,
 * Discovered Secret Weaknesses, Dynamic Sinister Six Coalition, and Exposed Secret Identities.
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

  // Spider-Man: Dynamic Sinister Six Coalition (+1.5 coordinated takedown synergy vs marked target!)
  if (attacker.sinisterSixTargetId && attacker.sinisterSixTargetId === defender.id) {
    bonus += 1.5;
  }

  // Spider-Man: Exposed Secret Identity draws ruthless villain heat (+1.0 targeting edge)
  if (defender.secretIdentityStatus === 'exposed' && attacker.comicAlignment === 'villain') {
    bonus += 1.0;
  }

  return bonus;
}

/**
 * Logs a punchy callout and consumes a tribute's unlocked Contingency File
 * when they actually cash in their +3.5 counter edge during a live fight!
 */
export function consumeComicWeaknessExploit(
  attacker: TributeState,
  defender: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  if (
    !attacker.discoveredWeaknessTargetId ||
    attacker.discoveredWeaknessTargetId !== defender.id
  ) {
    return;
  }
  const label = attacker.discoveredWeaknessLabel || 'a critical tactical blind spot';
  const p = getPronouns(attacker);
  logs.push({
    id: makeEntryId(),
    category: 'combat',
    text: `WEAKNESS EXPLOITED! ${attacker.name} springs ${p.poss} contingency file against ${defender.name} (${label}), seizing a decisive +3.5 counter edge!`,
    involvedIds: [attacker.id, defender.id],
  });
  attacker.discoveredWeaknessTargetId = null;
  attacker.discoveredWeaknessLabel = null;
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
      (hasMech(a, 'tactician_prep') || hasMech(a, 'stealth_vanish'))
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
    const fName =
      universe === 'marvel'
        ? 'Avengers-style'
        : universe === 'dc'
        ? 'Justice-style'
        : universe === 'xmen'
        ? 'X-Men strike-team'
        : 'Spider-Verse';
    return {
      bonus: 1.0,
      logText: `HEROIC TEAM-UP! ${heroes[0].name} and ${heroes[1].name} execute a synchronized ${fName} tandem strike against ${targetName} (+1.0 synergy)!`,
      involvedIds: [heroes[0].id, heroes[1].id],
    };
  }
  if (villains.length >= 2) {
    const fName =
      universe === 'marvel'
        ? 'Cabal'
        : universe === 'dc'
        ? 'Legion of Doom'
        : universe === 'xmen'
        ? 'Brotherhood of Mutants'
        : 'Sinister Syndicate';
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
      text: `COSMIC CUBE REALITY WARP! Faced with a fatal blow, ${victim.name} shatters space around ${p.refl} with the Cosmic Cube and materializes alive in ${locName}!`,
      involvedIds: [victim.id],
    });
  } else if (def.id === 'phoenix_shard') {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `PHOENIX REBIRTH! Engulfed in blinding cosmic fire, ${victim.name} rises from the ashes via the Phoenix Force Ember Shard and streaks across the sky to ${locName}!`,
      involvedIds: [victim.id],
    });
  } else if (def.id === 'iron_spider_harness') {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `IRON SPIDER EMERGENCY EJECT! Four titanium Stark waldoes lock down to deflect the lethal strike and catapult ${victim.name} safely across the rooftops into ${locName}!`,
      involvedIds: [victim.id],
    });
  } else {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `MOTHER BOX BOOM TUBE! A blinding Apokoliptian Boom Tube snaps open beneath ${victim.name}, whisking ${p.obj} clear of a fatal strike to ${locName}!`,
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

  // Clear discovered weakness & Sinister Six target state if target died
  if (world.sinisterSixMemberIds?.includes(victim.id)) {
    world.sinisterSixMemberIds = world.sinisterSixMemberIds.filter((mid) => mid !== victim.id);
    victim.sinisterSixTargetId = null;
  }
  if (world.sinisterSixTargetId === victim.id) {
    if (killer && killer.alive && killer.sinisterSixTargetId === victim.id) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `SINISTER SIX TRIUMPH! ${killer.name} brings down the syndicate’s sworn target ${victim.name}, shattering their heroic reign over New York!`,
        involvedIds: [killer.id, victim.id],
      });
    }
    world.sinisterSixTargetId = null;
    world.sinisterSixMemberIds = [];
    for (const id of state.tributeOrder) {
      const m = state.tributes[id];
      if (m) m.sinisterSixTargetId = null;
    }
  }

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
  const pName = (target.powerName ?? '').toLowerCase();
  if (mech === 'solar_kryptonian') return 'Kryptonite & red-sun frequency';
  if (mech === 'symbiote_hunger' || /symbiote|venom|carnage/.test(pName))
    return 'high-frequency sonic & fire blasts';
  if (mech === 'healing_factor') return 'carbonadium / neural-lock overload';
  if (mech === 'vibranium_reflect') return 'kinetic-overload saturation limit';
  if (mech === 'speedster_blur') return 'frictionless ice-slick ambush timing';
  if (mech === 'mystic_portal' || /magic|sorcer|chaos|arcane|rune|scarlet|fate|zatanna/.test(pName))
    return 'spell-disruption silence timing';
  if (mech === 'gamma_rage') return 'calming gas & precision nerve-strike';
  if (mech === 'telepathy_read' || /telepath|psychic|psionic|mind/.test(pName))
    return 'psi-blocker helmet & mental static';
  if (/spider|web|arachn/.test(pName)) return 'ethyl-chloride & Spider-Sense jammer';
  if (/magnet|metal|iron|armor|tech|suit|cyborg|tentacle|glider|goblin/.test(pName))
    return 'localized EMP & magnetic polarity flip';
  if (/ice|frost|cryo|cold/.test(pName)) return 'thermite flare & flash-heat surge';
  if (/fire|flame|phoenix|nova|sun|heat|magma/.test(pName))
    return 'vacuum-foam oxygen starvation trap';
  if (/lightn|electro|storm|thunder|volt|spark/.test(pName))
    return 'rubberized grounding rod & Faraday snare';
  if (/sand|hydro|water|mud|earth|rock/.test(pName))
    return 'rapid kiln-vitrification & hydro-evaporation';
  if (/cosmic|silver|galactus|odin|omega|lantern|ring/.test(pName))
    return 'energy-siphon frequency nullifier';
  if (universe === 'xmen') return 'mutant power-dampener collar frequency';
  if (universe === 'spiderman') return 'Oscorp counter-serum & snare timing';
  if (universe === 'dc') return 'a Watchtower-grade contingency protocol';
  return 'a S.H.I.E.L.D. tactical counter-protocol';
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
  // Capped at max 2 alignment shifts per tribute per game so arcs feel meaningful instead of flip-flopping!
  for (const t of living) {
    if (!t.comicAlignment) {
      t.comicAlignment =
        t.morality === 'good' ? 'hero' : t.morality === 'evil' ? 'villain' : 'antihero';
    }
    const shifts = t.comicAlignmentShifts ?? 0;
    if (shifts >= 2) continue;
    const p = getPronouns(t);
    const bad = t.stats?.badDeedsCommitted ?? 0;
    const good = t.stats?.goodDeedsPerformed ?? 0;

    if (t.comicAlignment === 'hero' && (bad >= 3 || (t.kills >= 4 && bad >= 2)) && rng() < 0.45) {
      t.comicAlignment = bad >= 5 ? 'villain' : 'antihero';
      t.comicAlignmentShifts = shifts + 1;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text:
          t.comicAlignment === 'villain'
            ? `CORRUPTION ARC! Haunted by ruthless bloodshed in the arena, former Hero ${t.name} crosses the line and embraces life as a full-fledged Villain!`
            : `DARK TURN! Hardened by survival, ${t.name} abandons strict Hero ideals and becomes a ruthless Anti-Hero.`,
        involvedIds: [t.id],
      });
    } else if (t.comicAlignment === 'antihero' && bad >= 5 && rng() < 0.42) {
      t.comicAlignment = 'villain';
      t.comicAlignmentShifts = shifts + 1;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `VILLAIN ASCENSION! Embracing total ruthlessness, ${t.name} sheds ${p.poss} Anti-Hero code and turns Villain!`,
        involvedIds: [t.id],
      });
    } else if (
      t.comicAlignment === 'villain' &&
      good >= 3 &&
      good > bad &&
      rng() < 0.42
    ) {
      t.comicAlignment = 'antihero';
      t.comicAlignmentShifts = shifts + 1;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `REDEMPTION SPARK! After repeatedly defending and sparing others, former Villain ${t.name} breaks from pure cruelty and walks the path of an Anti-Hero!`,
        involvedIds: [t.id],
      });
    } else if (
      t.comicAlignment === 'antihero' &&
      good >= 4 &&
      good > bad &&
      rng() < 0.38
    ) {
      t.comicAlignment = 'hero';
      t.comicAlignmentShifts = shifts + 1;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `REDEMPTION ARC! After repeatedly defending and sparing others, former Anti-Hero ${t.name} earns the mantle of a true Hero!`,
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
        if (
          (def.id === 'infinity_stone' ||
            def.id === 'crimson_gem_cyttorak' ||
            def.id === 'symbiote_canister') &&
          (finder.powerLevel ?? 0) < 12
        ) {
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

  // --- 3. SECRET WEAKNESS DISCOVERY (Capped at 3 per match so every Contingency File feels dramatic!) ---
  const weaknessCount = world.weaknessDiscoveriesCount ?? 0;
  if (weaknessCount < 3 && rng() < 0.14) {
    const investigators = living
      .filter(
        (t) =>
          !t.discoveredWeaknessTargetId &&
          (t.int >= 3 ||
            t.powerMechanicId === 'tactician_prep' ||
            t.secondaryPowerMechanicId === 'tactician_prep' ||
            t.powerMechanicId === 'telepathy_read' ||
            t.secondaryPowerMechanicId === 'telepathy_read')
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
      world.weaknessDiscoveriesCount = weaknessCount + 1;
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
      const dmg = totalPower >= 24 ? 2 : totalPower >= 14 || rng() < 0.55 ? 1 : 0;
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
          text:
            dmg === 0
              ? `CRISIS REPULSE! ${fighterNames} throw everything at ${boss.name} in ${theme.locationLabels[boss.location]}, barely scratching its defenses (${boss.hp}/${boss.maxHp} HP left) before a brutal counter-blast erupts!`
              : `CRISIS CLASH! ${
                  hasMixedAlignments ? 'Forming an uneasy Hero-Villain truce, ' : ''
                }${fighterNames} hammer ${boss.name} in ${theme.locationLabels[boss.location]} (${boss.hp}/${boss.maxHp} HP left), drawing furious counter-fire!`,
          involvedIds: fighters.map((f) => f.id),
        });
        // Real Crisis lethality: failed or partial rallies can kill or severely wound even mid-to-high power fighters!
        const weakest = [...fighters].sort(
          (a, b) => (a.powerLevel ?? 0) + a.dex - ((b.powerLevel ?? 0) + b.dex)
        )[0];
        if (weakest && weakest.alive) {
          const lethalOdds = dmg === 0 ? 0.52 : (weakest.powerLevel ?? 0) <= 6 ? 0.36 : 0.22;
          if (rng() < lethalOdds) {
            const cause = tpl?.killCause ?? `slain by ${boss.name}`;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `CRISIS COUNTER-STRIKE! ${boss.name} unleashes a devastating barrage straight through ${weakest.name}’s guard!`,
              involvedIds: [weakest.id],
            });
            killFn(weakest, cause);
            if (!weakest.alive) {
              boss.kills += 1;
              boss.killedNames.push(weakest.name);
            }
          } else if (rng() < 0.45) {
            weakest.criticalInjuries.push({
              id: makeEntryId(),
              kind: 'wound',
              bodyPart: 'stomach',
              woundType: 'crushed ribs',
              isBlunt: true,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: 2,
              causedByName: boss.name,
            });
            recordPowerEvolutionTrigger(state, weakest, 'survived_wound', `enduring a counter-blast from ${boss.name}`);
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              text: `${weakest.name} survives ${boss.name}’s retaliatory shockwave in ${theme.locationLabels[boss.location]}, thrown clear with severely crushed ribs!`,
              involvedIds: [weakest.id],
            });
          }
        }
      }
    } else if (inSector.length === 1) {
      const solo = inSector[0];
      const escapeScore = (solo.powerLevel ?? 0) * 0.03 + solo.dex * 0.05;
      const roll = rng();
      if (roll < Math.max(0.18, 0.42 - escapeScore)) {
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
      } else if ((solo.powerLevel ?? 0) >= 8 && roll < 0.72) {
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
    } else if (rng() < 0.35 && living.length >= 3) {
      // Arena-wide shockwave pressure when nobody is contesting the active Crisis Boss!
      const unlucky = living[Math.floor(rng() * living.length)];
      unlucky.insanityPoints = Math.min(unlucky.insanityThreshold + 3, unlucky.insanityPoints + 1);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `CRISIS SHOCKWAVE! Left unchallenged in ${theme.locationLabels[boss.location]}, ${boss.name} fires a stray bombardment across the horizon—rattling ${unlucky.name} and every survivor nearby!`,
        involvedIds: [unlucky.id],
      });
    }
  }

  // =========================================================================
  // --- 5. X-MEN UNIQUE SYSTEMS (Schism, Collars & Cure, Krakoa, Danger Room)
  // =========================================================================
  if (universe === 'xmen') {
    const currentLiving = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);

    for (const m of currentLiving) {
      if (!m.mutantFaction) {
        m.mutantFaction =
          m.comicAlignment === 'hero'
            ? 'xavier'
            : m.comicAlignment === 'villain'
            ? 'brotherhood'
            : rng() < 0.5
            ? 'xavier'
            : 'brotherhood';
      }
    }

    // 5A. Xavier vs. Magneto Ideological Schism (Xavier healing/morale + Defections)
    const xavierMembers = currentLiving.filter((m) => m.mutantFaction === 'xavier');
    const brotherhoodMembers = currentLiving.filter((m) => m.mutantFaction === 'brotherhood');

    if (xavierMembers.length > 0 && rng() < 0.36) {
      const patient =
        xavierMembers.find((m) => m.criticalInjuries.length > 0) ??
        xavierMembers.find((m) => m.insanityPoints > 0) ??
        xavierMembers[Math.floor(rng() * xavierMembers.length)];
      if (patient.criticalInjuries.length > 0) {
        patient.criticalInjuries.shift();
        patient.spotlightPopularityBonus = (patient.spotlightPopularityBonus ?? 0) + 1.2;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `XAVIER’S SCHOOL RESOLVE! Drawing strength from Professor X’s dream of coexistence, ${patient.name} rallies in ${theme.locationLabels[patient.location]}, tending a critical injury and winning warm sponsor admiration!`,
          involvedIds: [patient.id],
        });
      } else {
        patient.insanityPoints = Math.max(0, patient.insanityPoints - 1);
        patient.spotlightPopularityBonus = (patient.spotlightPopularityBonus ?? 0) + 1.5;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `XAVIER’S SCHOOL IDEALS! ${patient.name} inspires fellow survivors in ${theme.locationLabels[patient.location]} with calm mutant solidarity—steadying nerves and earning Capitol sponsor favor!`,
          involvedIds: [patient.id],
        });
      }
    }

    if (xavierMembers.length > 0 && brotherhoodMembers.length > 0 && rng() < 0.28) {
      const defectorToBrotherhood = xavierMembers.find(
        (m) =>
          (m.kills >= 2 || (m.stats?.badDeedsCommitted ?? 0) >= 2 || m.comicAlignment !== 'hero') &&
          rng() < 0.65
      );
      const defectorToXavier = brotherhoodMembers.find(
        (m) =>
          ((m.stats?.goodDeedsPerformed ?? 0) >= 1 || m.comicAlignment !== 'villain') &&
          rng() < 0.6
      );
      if (defectorToBrotherhood) {
        const recruiter = brotherhoodMembers[Math.floor(rng() * brotherhoodMembers.length)];
        defectorToBrotherhood.mutantFaction = 'brotherhood';
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `MUTANT SCHISM DEFECTION! Disillusioned by the bloodshed, ${defectorToBrotherhood.name} abandons Xavier’s School after a fiery debate with ${recruiter.name} and joins the Brotherhood of Mutants (+1.0 combat aggression)!`,
          involvedIds: [defectorToBrotherhood.id, recruiter.id],
        });
      } else if (defectorToXavier) {
        const mentor = xavierMembers[Math.floor(rng() * xavierMembers.length)];
        defectorToXavier.mutantFaction = 'xavier';
        defectorToXavier.spotlightPopularityBonus =
          (defectorToXavier.spotlightPopularityBonus ?? 0) + 1.5;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `MUTANT SCHISM DEFECTION! Rejecting Magneto’s ruthless creed, ${defectorToXavier.name} breaks from the Brotherhood and pledges loyalty to ${mentor.name} and Xavier’s School!`,
          involvedIds: [defectorToXavier.id, mentor.id],
        });
      } else {
        const x = xavierMembers[Math.floor(rng() * xavierMembers.length)];
        const b = brotherhoodMembers[Math.floor(rng() * brotherhoodMembers.length)];
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `IDEOLOGICAL CLASH! ${x.name} (Xavier’s School) and ${b.name} (Brotherhood of Mutants) trade bitter words over mutant survival vs. supremacy—deepening the schism across the Mansion grounds!`,
          involvedIds: [x.id, b.id],
        });
      }
    }

    // 5B. Power-Dampener Collars & Once-Per-Game Mutant Cure Vial
    for (const m of currentLiving) {
      if ((m.powerDampenedTurns ?? 0) <= 0) continue;
      const allyHere = currentLiving.find(
        (o) => o.id !== m.id && o.teamId && o.teamId === m.teamId && o.location === m.location
      );
      if (allyHere && rng() < 0.65) {
        m.powerDampenedTurns = 0;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `COLLAR PRIED OPEN! ${allyHere.name} shorts out the blinking Power-Dampener Collar around ${m.name}’s neck in ${theme.locationLabels[m.location]}—restoring ${m.name}’s full X-Gene powers!`,
          involvedIds: [allyHere.id, m.id],
        });
        continue;
      }
      if (m.int >= 3 && rng() < 0.5) {
        m.powerDampenedTurns = 0;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text: `COLLAR HACKED! Using sheer technical brilliance, ${m.name} overrides the locking circuit on ${getPronouns(m).poss} Power-Dampener Collar and snaps it off—powers back online!`,
          involvedIds: [m.id],
        });
        continue;
      }
      m.powerDampenedTurns = Math.max(0, (m.powerDampenedTurns ?? 1) - 1);
      if (m.powerDampenedTurns === 0) {
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text: `DAMPENER DEPLETED! The Power-Dampener Collar around ${m.name}’s neck sparks out and falls away—${m.name}’s ${m.powerName ?? 'X-Gene'} roars back to full strength!`,
          involvedIds: [m.id],
        });
      }
    }

    const currentlyCollared = currentLiving.filter((m) => (m.powerDampenedTurns ?? 0) > 0).length;
    if (currentlyCollared < 2 && currentLiving.length >= 4 && rng() < 0.26) {
      const targets = currentLiving
        .filter((m) => !m.mutantCured && (m.powerDampenedTurns ?? 0) <= 0 && (m.powerLevel ?? 0) >= 4)
        .sort(() => rng() - 0.5);
      if (targets.length > 0) {
        const victim = targets[0];
        const rival = currentLiving.find(
          (o) => o.id !== victim.id && (!victim.teamId || o.teamId !== victim.teamId) && o.location === victim.location
        );
        victim.powerDampenedTurns = 2;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: rival
            ? `POWER-DAMPENER COLLAR! During a frantic ambush in ${theme.locationLabels[victim.location]}, ${rival.name} slaps a blinking Trask Power-Dampener Collar onto ${victim.name}—clamping ${victim.name}’s mutant powers to Level 0!`
            : `SENTINEL COLLAR SNARE! A roving Trask containment drone locks a blinking Power-Dampener Collar onto ${victim.name} in ${theme.locationLabels[victim.location]}—suppressing ${victim.name}’s X-Gene to Level 0!`,
          involvedIds: rival ? [rival.id, victim.id] : [victim.id],
        });
      }
    }

    if (!world.mutantCureUsed && state.dayNumber >= 2 && currentLiving.length >= 4 && rng() < 0.22) {
      const titans = currentLiving
        .filter((m) => !m.mutantCured && (m.powerLevel ?? 0) >= 9)
        .sort((a, b) => (b.powerLevel ?? 0) - (a.powerLevel ?? 0));
      if (titans.length > 0) {
        const titan = titans[0];
        const shooter = currentLiving.find(
          (o) => o.id !== titan.id && (!titan.teamId || o.teamId !== titan.teamId)
        );
        const prevPower = titan.powerName ?? 'Omega X-Gene';
        const prevLv = titan.powerLevel ?? 9;
        world.mutantCureUsed = true;
        titan.mutantCured = true;
        titan.powerLevel = 0;
        titan.powerDampenedTurns = 0;
        titan.secondaryPowerName = undefined;
        titan.secondaryPowerCategory = undefined;
        titan.secondaryPowerDescription = undefined;
        titan.secondaryPowerMechanicId = undefined;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text: shooter
            ? `MUTANT CURE INJECTED!! Obtaining a forbidden Worthington Cure dart, ${shooter.name} fires it straight into ${titan.name} in ${theme.locationLabels[titan.location]}—permanently stripping ${prevPower} (Lv ${prevLv}) down to Power Level 0!`
            : `MUTANT CURE STRIKE!! A rogue Trask suppression turret hits ${titan.name} in ${theme.locationLabels[titan.location]} with a forbidden Mutant Cure vial—permanently stripping ${prevPower} (Lv ${prevLv}) down to Power Level 0!`,
          involvedIds: shooter ? [shooter.id, titan.id] : [titan.id],
        });
      }
    }

    // 5C. Krakoa Resurrection Gate (Once-Per-Game)
    if (!world.krakoaGateUsed && state.dayNumber >= 2 && currentLiving.length >= 4) {
      const fallen = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t && !t.alive && !t.krakoaResurrected);
      if (fallen.length >= 3 && rng() < 0.35) {
        // Prefer a fallen mutant whose killer is still alive for maximum vendetta drama!
        const vendettaCandidates = fallen.filter(
          (f) => f.killedById && state.tributes[f.killedById]?.alive
        );
        const pool = vendettaCandidates.length > 0 ? vendettaCandidates : fallen;
        const reborn = [...pool].sort(
          (a, b) =>
            (b.spotlightPopularityBonus ?? 0) +
            (b.powerLevel ?? 0) -
            ((a.spotlightPopularityBonus ?? 0) + (a.powerLevel ?? 0))
        )[0];

        if (reborn) {
          const prevKillerId = reborn.killedById;
          const prevKiller = prevKillerId ? state.tributes[prevKillerId] : null;
          const gateLoc = OUTER_LOCATIONS[Math.floor(rng() * OUTER_LOCATIONS.length)];

          world.krakoaGateUsed = true;
          reborn.alive = true;
          reborn.krakoaResurrected = true;
          reborn.causeOfDeath = null;
          reborn.killedById = null;
          reborn.criticalInjuries = [];
          reborn.hunger = 0;
          reborn.thirst = 0;
          reborn.powerDampenedTurns = 0;
          reborn.location = gateLoc;
          reborn.spotlightPopularityBonus = (reborn.spotlightPopularityBonus ?? 0) + 3;

          // Keep death tracking consistent with live roster so final standings & victor checks stay exact
          state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== reborn.id);
          state.deathLog = state.deathLog.filter((d) => d.tributeId !== reborn.id);

          if (prevKiller && prevKiller.alive && prevKiller.id !== reborn.id) {
            reborn.archNemesisId = prevKiller.id;
            prevKiller.archNemesisId = reborn.id;
            if (!reborn.hatedTributes.some((h) => h.targetId === prevKiller.id)) {
              reborn.hatedTributes.push({
                targetId: prevKiller.id,
                kind: 'pre_game_rival',
                reason: `killing ${getPronouns(reborn).obj} before the Krakoa resurrection`,
              });
            }
            logs.push({
              id: makeEntryId(),
              category: 'gamemaker',
              text: `KRAKOA RESURRECTION GATE!! Living golden vines erupt in ${theme.locationLabels[gateLoc]} as a Krakoan resurrection egg cracks open—${reborn.name} steps back among the living with full X-Gene power and burning memories of ${prevKiller.name}, swearing immediate Arch-Nemesis vengeance!`,
              involvedIds: [reborn.id, prevKiller.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'gamemaker',
              text: `KRAKOA RESURRECTION GATE!! Living golden vines bloom across ${theme.locationLabels[gateLoc]}—a Krakoan pod bursts open and ${reborn.name} returns from death with full X-Gene power to rejoin the fight!`,
              involvedIds: [reborn.id],
            });
          }
        }
      }
    }

    // 5D. Danger Room Overclock Events
    world.dangerRoomSector = null;
    world.dangerRoomHazardName = null;
    const postKrakoaLiving = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);
    if (postKrakoaLiving.length >= 3 && rng() < 0.38) {
      const populatedOuter = OUTER_LOCATIONS.filter((loc) =>
        postKrakoaLiving.some((t) => t.location === loc)
      );
      const drSector =
        populatedOuter.length > 0
          ? populatedOuter[Math.floor(rng() * populatedOuter.length)]
          : OUTER_LOCATIONS[Math.floor(rng() * OUTER_LOCATIONS.length)];
      const hazards = [
        'Laser Sweep Grid',
        'Zero-G Gravity Flip',
        'Holographic Sentinel Gauntlet',
        'Hard-Light Turret Barrage',
      ];
      const hazardName = hazards[Math.floor(rng() * hazards.length)];
      world.dangerRoomSector = drSector;
      world.dangerRoomHazardName = hazardName;

      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `DANGER ROOM OVERCLOCK!! Hard-light projectors shimmer across ${theme.locationLabels[drSector]}, locking the entire sector into a lethal "${hazardName}" training drill!`,
        involvedIds: [],
      });

      const caught = postKrakoaLiving.filter((t) => t.location === drSector).slice(0, 3);
      for (const fighter of caught) {
        const effectiveLv =
          fighter.mutantCured || (fighter.powerDampenedTurns ?? 0) > 0
            ? 0
            : fighter.powerLevel ?? 0;
        const passChance = Math.min(0.86, Math.max(0.28, 0.42 + fighter.dex * 0.08 + effectiveLv * 0.025));
        if (rng() < passChance) {
          if (!fighter.mutantCured && (fighter.powerLevel ?? 0) < 12) {
            fighter.powerLevel = Math.min(12, (fighter.powerLevel ?? 0) + 1);
          }
          recordPowerEvolutionTrigger(
            state,
            fighter,
            'arena_event',
            `conquering Danger Room Overclock (${hazardName})`
          );
          logs.push({
            id: makeEntryId(),
            category: 'gamemaker',
            text: `DANGER ROOM MASTERED! ${fighter.name} clears the ${hazardName} in ${theme.locationLabels[drSector]}—sharpening combat instincts for +1 Power Level XP (now Lv ${fighter.powerLevel ?? 0})!`,
            involvedIds: [fighter.id],
          });
        } else if (rng() < 0.52) {
          fighter.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            bodyPart: 'stomach',
            woundType: 'hard-light laser scorch',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: 2,
            causedByName: `Danger Room (${hazardName})`,
          });
          recordPowerEvolutionTrigger(
            state,
            fighter,
            'survived_wound',
            `surviving Danger Room Overclock (${hazardName})`
          );
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            text: `DANGER ROOM HAZARD! Caught off-guard by the ${hazardName} in ${theme.locationLabels[drSector]}, ${fighter.name} takes a searing hard-light wound before diving clear!`,
            involvedIds: [fighter.id],
          });
        } else {
          const escapeLocs = OUTER_LOCATIONS.filter((l) => l !== drSector);
          const escapeDest = escapeLocs[Math.floor(rng() * escapeLocs.length)];
          fighter.location = escapeDest;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            text: `Overwhelmed by the ${hazardName} overclock, ${fighter.name} blasts through a hologram bulkhead and flees into ${theme.locationLabels[escapeDest]}!`,
            involvedIds: [fighter.id],
          });
        }
      }
    }
  }

  // =========================================================================
  // --- 6. SPIDER-MAN UNIQUE SYSTEMS (Bugle, Secret ID, Sinister Six, Rooftops)
  // =========================================================================
  if (universe === 'spiderman') {
    const currentLiving = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);

    // Ensure rooftop flags stay synced if someone evolved a secondary Spider/Goblin/Symbiote power!
    for (const m of currentLiving) {
      if (!m.hasRooftopMobility && hasRooftopMobilityPower(m)) {
        m.hasRooftopMobility = true;
      }
    }

    // 6A. Daily Bugle Headlines & J. Jonah Jameson Smear Campaigns
    if (currentLiving.length >= 2 && rng() < 0.48) {
      const heroes = currentLiving
        .filter((m) => m.comicAlignment === 'hero' || m.comicAlignment === 'antihero')
        .sort((a, b) => b.kills * 2 + (b.powerLevel ?? 0) - (a.kills * 2 + (a.powerLevel ?? 0)));
      const underdogs = currentLiving
        .filter((m) => (m.powerLevel ?? 0) <= 5 || m.criticalInjuries.length > 0)
        .sort(() => rng() - 0.5);

      if (heroes.length > 0 && (underdogs.length === 0 || rng() < 0.65)) {
        const smearTarget = heroes[0];
        const locTitle = theme.locationLabels[smearTarget.location].toUpperCase();
        const headlines = [
          `MENACE! ${smearTarget.name.toUpperCase()} TERRORIZES ${locTitle} — JAMESON DEMANDS ARREST!`,
          `MASKED VANDAL! ${smearTarget.name.toUpperCase()} WRECKS ${locTitle} — THREAT OR MENACE?!`,
          `PUBLIC ENEMY #1! J. JONAH JAMESON SLAMS ${smearTarget.name.toUpperCase()} AS A NYC MENACE!`,
        ];
        const headline = headlines[Math.floor(rng() * headlines.length)];
        world.latestBugleHeadline = headline;
        smearTarget.bugleMenaceMarked = true;
        smearTarget.spotlightPopularityBonus = (smearTarget.spotlightPopularityBonus ?? 0) - 3;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `DAILY BUGLE FRONT PAGE: "${headline}" — J. Jonah Jameson’s ruthless smear campaign slashes ${smearTarget.name}’s sponsor popularity (-3)!`,
          involvedIds: [smearTarget.id],
        });
      } else if (underdogs.length > 0) {
        const praised = underdogs[0];
        const headline = `DAILY BUGLE EXCLUSIVE: GRITTY UNDERDOG ${praised.name.toUpperCase()} STANDS TALL FOR NEW YORK!`;
        world.latestBugleHeadline = headline;
        praised.spotlightPopularityBonus = (praised.spotlightPopularityBonus ?? 0) + 2.5;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `DAILY BUGLE FRONT PAGE: "${headline}" — New Yorkers rally behind ${praised.name}, boosting sponsor favor (+2.5)!`,
          involvedIds: [praised.id],
        });
      }
    }

    // 6B. Secret Identity Leaks
    const protectedHeroes = currentLiving.filter((m) => m.secretIdentityStatus === 'protected');
    if (protectedHeroes.length > 0 && rng() < 0.24) {
      const target = protectedHeroes[Math.floor(rng() * protectedHeroes.length)];
      const leaker = currentLiving.find(
        (o) =>
          o.id !== target.id &&
          (!target.teamId || o.teamId !== target.teamId) &&
          (o.comicAlignment === 'villain' || o.int >= 3)
      );
      target.secretIdentityStatus = 'exposed';
      world.latestBugleHeadline = `BREAKING SCOOP! ${target.name.toUpperCase()}’S SECRET IDENTITY UNMASKED LIVE ACROSS NYC!`;

      const allies = currentLiving.filter(
        (o) => o.id !== target.id && target.teamId && o.teamId === target.teamId
      );
      for (const ally of allies) {
        ally.insanityPoints = Math.max(0, ally.insanityPoints - 1);
        ally.spotlightPopularityBonus = (ally.spotlightPopularityBonus ?? 0) + 1.5;
      }

      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: leaker
          ? `SECRET IDENTITY LEAKED!! ${leaker.name} rips away ${target.name}’s mask and broadcasts ${target.name}’s civilian identity to every rooftop screen in Manhattan—villains gain +1.0 hunting ferocity${allies.length > 0 ? `, while ${allies.map((a) => a.name).join(' and ')} rally fiercely to defend ${getPronouns(target).obj}` : ''}!`
          : `SECRET IDENTITY LEAKED!! A Daily Bugle telephoto lens catches ${target.name} unmasked in ${theme.locationLabels[target.location]}—ending ${getPronouns(target).poss} stealth edge and drawing ruthless villain heat (+1.0)!`,
        involvedIds: leaker ? [leaker.id, target.id] : [target.id],
      });
    }

    // 6C. Dynamic Sinister Six Coalition
    // Prune dead members or dead target
    if (world.sinisterSixTargetId && !state.tributes[world.sinisterSixTargetId]?.alive) {
      world.sinisterSixTargetId = null;
      world.sinisterSixMemberIds = [];
      for (const m of currentLiving) m.sinisterSixTargetId = null;
    }
    if (world.sinisterSixMemberIds) {
      world.sinisterSixMemberIds = world.sinisterSixMemberIds.filter(
        (mid) => state.tributes[mid]?.alive && state.tributes[mid]?.comicAlignment === 'villain'
      );
    }

    const livingVillains = currentLiving.filter((m) => m.comicAlignment === 'villain');
    if (!world.sinisterSixTargetId && livingVillains.length >= 2) {
      const heroTargets = currentLiving
        .filter((m) => m.comicAlignment !== 'villain')
        .sort((a, b) => {
          const scoreA =
            (a.powerLevel ?? 0) +
            a.kills * 2 +
            (a.bugleMenaceMarked ? 4 : 0) +
            (a.secretIdentityStatus === 'exposed' ? 3 : 0);
          const scoreB =
            (b.powerLevel ?? 0) +
            b.kills * 2 +
            (b.bugleMenaceMarked ? 4 : 0) +
            (b.secretIdentityStatus === 'exposed' ? 3 : 0);
          return scoreB - scoreA;
        });

      const target = heroTargets[0];
      if (target) {
        const motivatedVillains = livingVillains.filter(
          (v) =>
            (v.comicClashCounts?.[target.id] ?? 0) >= 1 ||
            v.archNemesisId === target.id ||
            v.hatedTributes.some((h) => h.targetId === target.id)
        );
        const foundingPool =
          motivatedVillains.length >= 2
            ? motivatedVillains.slice(0, 6)
            : state.dayNumber >= 2 && rng() < 0.42
            ? livingVillains.slice(0, Math.min(4, livingVillains.length))
            : [];

        if (foundingPool.length >= 2) {
          world.sinisterSixTargetId = target.id;
          world.sinisterSixMemberIds = foundingPool.map((v) => v.id);
          for (const v of foundingPool) {
            v.sinisterSixTargetId = target.id;
          }
          logs.push({
            id: makeEntryId(),
            category: 'social',
            text: `SINISTER SIX ASSEMBLED!! Fed up with ${target.name} dominating Manhattan, ${foundingPool.map((v) => v.name).join(', ')} forge a live Sinister Six Coalition—gaining +1.5 coordinated strike power whenever they clash with ${target.name}!`,
            involvedIds: [...foundingPool.map((v) => v.id), target.id],
          });
        }
      }
    } else if (
      world.sinisterSixTargetId &&
      (world.sinisterSixMemberIds?.length ?? 0) < 6 &&
      rng() < 0.35
    ) {
      const target = state.tributes[world.sinisterSixTargetId];
      const recruit = livingVillains.find(
        (v) => !world.sinisterSixMemberIds?.includes(v.id)
      );
      if (target && target.alive && recruit) {
        if (!world.sinisterSixMemberIds) world.sinisterSixMemberIds = [];
        world.sinisterSixMemberIds.push(recruit.id);
        recruit.sinisterSixTargetId = target.id;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `SINISTER SIX RECRUIT! ${recruit.name} joins the Sinister Six Coalition (${world.sinisterSixMemberIds.length}/6 strong) to hunt down ${target.name} (+1.5 syndicate combat edge)!`,
          involvedIds: [recruit.id, target.id],
        });
      }
    }

    // 6D. NYC Rooftop Verticality & Thunderstorm Grounding
    const rooftopFighters = currentLiving.filter(
      (m) => m.hasRooftopMobility && !m.mutantCured && (m.powerDampenedTurns ?? 0) <= 0
    );
    const isStorm = Boolean(state.isThunderstormPhase);
    if (rooftopFighters.length > 0) {
      if (isStorm && rng() < 0.72) {
        const grounded = rooftopFighters.slice(0, 3);
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          text: `STORM-GROUNDED IN MANHATTAN! Screaming thunderstorm crosswinds and lightning snap web-lines and destabilize gliders—grounding ${grounded.map((g) => g.name).join(', ')} to street level (-1.0 aerial combat penalty this phase)!`,
          involvedIds: grounded.map((g) => g.id),
        });
      } else if (!isStorm && rng() < 0.38) {
        const swinger = rooftopFighters[Math.floor(rng() * rooftopFighters.length)];
        const altLocs = OUTER_LOCATIONS.filter((l) => l !== swinger.location);
        const nextLoc = altLocs[Math.floor(rng() * altLocs.length)];
        swinger.location = nextLoc;
        swinger.hunger = Math.max(0, swinger.hunger - 1);
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          text: `ROOFTOP VERTICALITY! Soaring high above NYC traffic under clear skies, ${swinger.name} swings across the skyline into ${theme.locationLabels[nextLoc]}, seizing high-ground ambush advantage (+1.5 aerial combat edge) and snagging a rooftop stash!`,
          involvedIds: [swinger.id],
        });
      }
    }
  }

  return logs;
}
