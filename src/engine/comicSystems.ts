import {
  EngineState,
  LanternCorpsHistoryEntry,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import {
  getCombatScore,
  getPronouns,
  getWinProbability,
  getWoundProbability,
} from './weaponsAndText';
import { recordPowerEvolutionTrigger } from './specialBiomeSystems';
import { recordGoodDeedPerformed } from './trophies';
import { enforceAllCriticalInjuryIncapacitations } from './injuriesAndNeeds';

export type ComicUniverseKind = 'marvel' | 'dc' | 'xmen' | 'spiderman' | 'green_lantern' | 'batman';

function creditSpecialKill(
  t: TributeState | null | undefined,
  enemyName: string,
  count = 1
): void {
  if (!t || !enemyName || count <= 0) return;
  const cleanName = enemyName.trim();
  if (!cleanName) return;
  t.randomEnemyKills = (t.randomEnemyKills ?? 0) + count;
  if (!t.randomEnemyKillsByType) t.randomEnemyKillsByType = {};
  t.randomEnemyKillsByType[cleanName] = (t.randomEnemyKillsByType[cleanName] ?? 0) + count;
}

export function getComicUniverseForTheme(themeId?: string): ComicUniverseKind | null {
  if (themeId === 'marvel_universe') return 'marvel';
  if (themeId === 'dc_universe') return 'dc';
  if (themeId === 'xmen_mansion') return 'xmen';
  if (themeId === 'spiderman_nyc') return 'spiderman';
  if (themeId === 'green_lantern_oa') return 'green_lantern';
  if (themeId === 'batman_gotham') return 'batman';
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
    name: 'Nanotech Iron Spider Armor',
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
  // Green Lantern Relics
  {
    id: 'book_of_oa',
    name: 'The Book of Oa',
    universe: 'green_lantern',
    shortDesc: '+2.5 combat power, unmasks spies & steadies cosmic sanity',
    combatBonus: 2.5,
    unmasksSpies: true,
  },
  {
    id: 'phantom_ring',
    name: 'The Phantom Ring',
    universe: 'green_lantern',
    shortDesc: '+3.5 unstable full-spectrum combat power & instant +1 Ring Power Level surge',
    combatBonus: 3.5,
  },
  {
    id: 'blue_battery_core',
    name: 'Blue Power Battery Core',
    universe: 'green_lantern',
    shortDesc: '+3.0 combat power, auto-mends wounds & bends Hope-light once to escape death',
    combatBonus: 3.0,
    grantsLethalSave: true,
    autoHeals: true,
  },
  {
    id: 'starheart_shard',
    name: 'Starheart Emerald Shard',
    universe: 'green_lantern',
    shortDesc: '+2.0 base combat, +3.5 wild-magic counter vs Level 8+ cosmic titans',
    combatBonus: 2.0,
    heavyweightBonus: 3.5,
  },
  // Batman: Gotham City Relics
  {
    id: 'hellbat_gauntlets',
    name: 'WayneTech Hellbat Prototype Gauntlets',
    universe: 'batman',
    shortDesc: '+3.5 combat power & instant +1 Power Level kinetic WayneTech surge',
    combatBonus: 3.5,
  },
  {
    id: 'lazarus_vial',
    name: 'Lazarus Pit Vial',
    universe: 'batman',
    shortDesc: '+3.0 combat power, auto-mends wounds & stabilizes one mortal blow before death (cannot revive the dead)',
    combatBonus: 3.0,
    grantsLethalSave: true,
    autoHeals: true,
  },
  {
    id: 'batcomputer_uplink',
    name: 'Batcomputer Tactical Uplink',
    universe: 'batman',
    shortDesc: '+2.5 combat power, unmasks spies via Gotham CCTV & sharpens tactical planning',
    combatBonus: 2.5,
    unmasksSpies: true,
  },
  {
    id: 'court_electrum_daggers',
    name: 'Court of Owls Electrum Daggers',
    universe: 'batman',
    shortDesc: '+2.0 base combat, +3.5 lethal assassin counter vs Level 8+ heavyweights',
    combatBonus: 2.0,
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
  // X-Men Roaming Bosses (8)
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
  {
    id: 'xmen_nimrod',
    name: 'Nimrod the Hunter-Sentinel',
    title: 'Adaptive Future Exterminator',
    universe: 'xmen',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `FUTURE CRISIS! A sleek white-and-magenta Nimrod Sentinel drops from a temporal rift into ${loc}, adapting instantaneously to every mutant signature!`,
    killCause: 'terminated by Nimrod the Hunter-Sentinel',
    defeatHeadline: 'NIMROD SENTINEL SHATTERED!',
  },
  {
    id: 'xmen_onslaught',
    name: 'Onslaught (Psionic Entity)',
    title: 'Dark Fusion of Xavier & Magneto',
    universe: 'xmen',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `PSIONIC CRISIS! Towering violet armor crackles with magnetic lightning over ${loc}—Onslaught manifests to crush mind and metal alike!`,
    killCause: 'obliterated by Onslaught’s psionic tempest',
    defeatHeadline: 'ONSLAUGHT DISPERSED!',
  },
  {
    id: 'xmen_mojo_warwolves',
    name: 'Mojo & the Mojoworld Warwolves',
    title: 'Interdimensional Ratings Tyrant',
    universe: 'xmen',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `BROADCAST CRISIS! Floating hover-cameras flood ${loc} as spider-legged tyrant Mojo unleashes silver-furred Warwolves for prime-time ratings!`,
    killCause: 'hunted live on-air by Mojo’s Warwolves',
    defeatHeadline: 'MOJO’S BROADCAST CANCELLED!',
  },
  {
    id: 'xmen_brood_queen',
    name: 'The Brood Queen Swarm',
    title: 'Alien Parasite Hive-Matriarch',
    universe: 'xmen',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `ALIEN CRISIS! Winged chitinous horrors descend over ${loc} as a towering Brood Queen leads a shrieking interstellar hive-swarm!`,
    killCause: 'overrun by the Brood Queen Swarm',
    defeatHeadline: 'BROOD QUEEN HIVE EXTERMINATED!',
  },
  // Spider-Man Roaming Bosses (8)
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
  {
    id: 'spidey_doc_ock_armada',
    name: 'Doctor Octopus’s Superior Octobots',
    title: 'Titanium Tentacle Drone Armada',
    universe: 'spiderman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `NYC CRISIS! Four gleaming adamantium arms tear through the skyline of ${loc} as Doctor Octopus unleashes a swarm of Superior Octobot attack drones!`,
    killCause: 'crushed by Doctor Octopus’s Superior Octobot Armada',
    defeatHeadline: 'OCTOBOT ARMADA SHORT-CIRCUITED!',
  },
  {
    id: 'spidey_green_goblin_raid',
    name: 'Green Goblin’s Pumpkin-Bomb Raid',
    title: 'Oscorp Aerial Terror Squadron',
    universe: 'spiderman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `SKYLINE CRISIS! Cackling echoes across ${loc} as the Green Goblin swoops low on a blazing Oscorp Glider, carpet-bombing the block with razor bats and Pumpkin Bombs!`,
    killCause: 'incinerated in the Green Goblin’s Pumpkin-Bomb Raid',
    defeatHeadline: 'GOBLIN GLIDER SHOT DOWN!',
  },
  {
    id: 'spidey_kraven_last_hunt',
    name: 'Kraven’s Last Hunt Ambush',
    title: 'Master Apex Tracker & Trap-Network',
    universe: 'spiderman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `HUNTER CRISIS! Electrified jungle nets snap across ${loc} as Kraven the Hunter stalks out of the shadows with poison-laced spears, declaring the ultimate hunt!`,
    killCause: 'impaled in Kraven’s Last Hunt Ambush',
    defeatHeadline: 'KRAVEN’S HUNT BROKEN!',
  },
  {
    id: 'spidey_knull_symbiote_hive',
    name: 'Knull’s Symbiote Dragon Hive',
    title: 'King in Black Abyssal Invasion',
    universe: 'spiderman',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `ABYSSAL CRISIS! Living black tar rains over ${loc} as a roaring Symbiote Dragon heralding Knull coils around the skyscrapers!`,
    killCause: 'devoured by Knull’s Symbiote Dragon Hive',
    defeatHeadline: 'SYMBIOTE DRAGON VAPORIZED!',
  },
  // Green Lantern Roaming Bosses (8)
  {
    id: 'gl_sinestro_corps',
    name: 'Sinestro & the Sinestro Corps Elite',
    title: 'Master of Yellow Fear-Light',
    universe: 'green_lantern',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `SPECTRUM CRISIS! Blinding yellow fear-lightning splits the sky above ${loc} as Thaal Sinestro leads a ruthless Sinestro Corps strike wing!`,
    killCause: 'executed by Sinestro & the Sinestro Corps Elite',
    defeatHeadline: 'SINESTRO CORPS STRIKE WING BROKEN!',
  },
  {
    id: 'gl_atrocitus_pack',
    name: 'Atrocitus & the Red Lantern Butcher Pack',
    title: 'Blood-Ocean Rage Vanguard',
    universe: 'green_lantern',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `RAGE CRISIS! Boiling crimson napalm rains down on ${loc} as Atrocitus and his snarling Red Lantern Butcher Pack tear through the sector!`,
    killCause: 'incinerated by Atrocitus’s Red Lantern Butcher Pack',
    defeatHeadline: 'RED LANTERN PACK EXTINGUISHED!',
  },
  {
    id: 'gl_larfleeze_army',
    name: 'Larfleeze’s Orange Construct Army',
    title: 'Agent Orange — Sole Bearer of Avarice',
    universe: 'green_lantern',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `AVARICE CRISIS! Shrieking “MINE!!” across ${loc}, Larfleeze unleashes a ravenous horde of glowing Orange Lantern soul-constructs!`,
    killCause: 'devoured by Larfleeze’s Orange Construct Army',
    defeatHeadline: 'AGENT ORANGE’S HORDE SCATTERED!',
  },
  {
    id: 'gl_krona_guardian',
    name: 'Krona the Renegade Guardian',
    title: 'Gauntlet-Wielding Rogue Oan Immortal',
    universe: 'green_lantern',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `OAN CRISIS! Ancient blue-skinned rogue Guardian Krona descends over ${loc} wearing all seven spectrum rings at once, bending space around the sector!`,
    killCause: 'erased by Krona the Renegade Guardian',
    defeatHeadline: 'RENEGADE GUARDIAN KRONA TOPPLED!',
  },
  {
    id: 'gl_black_hand',
    name: 'Black Hand & the Black Lantern Vanguard',
    title: 'Herald of Nekron & the Blackest Night',
    universe: 'green_lantern',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `BLACKEST NIGHT CRISIS! A freezing eclipse swallows ${loc} as Black Hand raises a chilling phalanx of undead Black Lanterns chanting “RISE!”`,
    killCause: 'claimed by Black Hand’s Black Lantern Vanguard',
    defeatHeadline: 'BLACK LANTERN VANGUARD BANISHED!',
  },
  {
    id: 'gl_cyborg_superman',
    name: 'Cyborg Superman’s Manhunter Armada',
    title: 'Grandmaster of the Rogue Android Legions',
    universe: 'green_lantern',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `MANHUNTER CRISIS! Crimson ocular beams lock onto ${loc} as Cyborg Superman Hank Henshaw leads a marching armada of upgraded Manhunter Androids!`,
    killCause: 'vaporized by Cyborg Superman’s Manhunter Armada',
    defeatHeadline: 'MANHUNTER ARMADA SHATTERED!',
  },
  {
    id: 'gl_volthoom',
    name: 'Volthoom the First Lantern',
    title: 'Reality-Warping Spectrum God',
    universe: 'green_lantern',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `COSMIC CRISIS! All seven colors of the Emotional Spectrum fracture across ${loc} as Volthoom the First Lantern steps through reality to feed on raw emotion!`,
    killCause: 'unmade by Volthoom the First Lantern',
    defeatHeadline: 'THE FIRST LANTERN SHATTERED!',
  },
  {
    id: 'gl_relic_titan',
    name: 'Relic the Lightsmith Titan',
    title: 'Colossal Light-Draining Monolith',
    universe: 'green_lantern',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `SPECTRUM CRISIS! A towering cosmic titan from the prior universe crashes into ${loc}—Relic activates his siphon engines to drain every Power Ring dry!`,
    killCause: 'drained dry by Relic the Lightsmith Titan',
    defeatHeadline: 'RELIC THE LIGHTSMITH FELLED!',
  },
  // Batman: Gotham City Roaming Bosses (8)
  {
    id: 'batman_joker_breakout',
    name: 'The Joker’s Arkham Breakout Mob',
    title: 'Clown Prince of Crime Riot Vanguard',
    universe: 'batman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `GOTHAM CRISIS! Maniacal cackling blasts from loudspeakers across ${loc} as the Joker leads an armed Arkham breakout mob hurling Smilex gas and rigged carnival bombs!`,
    killCause: 'slaughtered by the Joker’s Arkham Breakout Mob',
    defeatHeadline: 'JOKER’S ARKHAM MOB CRUSHED!',
  },
  {
    id: 'batman_bane_league',
    name: 'Bane & the League of Assassins',
    title: 'Venom-Enhanced Knightfall Tactician',
    universe: 'batman',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `GOTHAM CRISIS! Emerald Venom tubes hiss in the rain over ${loc} as Bane marches in at the head of a ruthless League of Assassins strike force!`,
    killCause: 'broken by Bane & the League of Assassins',
    defeatHeadline: 'BANE’S ASSAULT FORCE BROKEN!',
  },
  {
    id: 'batman_scarecrow_militia',
    name: 'Scarecrow’s Fear-Toxin Militia',
    title: 'Nightmare Gas Tactical Division',
    universe: 'batman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `GOTHAM CRISIS! Amber fear-gas canisters rain across ${loc} as Scarecrow and an armored Arkham militia sweep the streets under nightmare fog!`,
    killCause: 'overrun by Scarecrow’s Fear-Toxin Militia',
    defeatHeadline: 'SCARECROW’S MILITIA DISPERSED!',
  },
  {
    id: 'batman_court_owls',
    name: 'Court of Owls Talon Death-Squad',
    title: 'Immortal Labyrinth Assassins',
    universe: 'batman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `GOTHAM CRISIS! White owl-masks emerge silently from every shadow in ${loc}—a Court of Owls Talon Death-Squad closes in with twin Electrum blades!`,
    killCause: 'executed by the Court of Owls Talon Death-Squad',
    defeatHeadline: 'TALON DEATH-SQUAD SHATTERED!',
  },
  {
    id: 'batman_ras_al_ghul',
    name: 'Ra’s al Ghul’s Demon’s Head Vanguard',
    title: 'Immortal Master of the League of Shadows',
    universe: 'batman',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `GOTHAM CRISIS! Green smoke-flares engulf ${loc} as Ra’s al Ghul steps forward scimitar drawn, ordering his Demon’s Head assassins to purge Gotham!`,
    killCause: 'cut down by Ra’s al Ghul’s Demon’s Head Vanguard',
    defeatHeadline: 'DEMON’S HEAD VANGUARD REPELLED!',
  },
  {
    id: 'batman_deathstroke_contract',
    name: 'Deathstroke’s Hired Mercenary Contract',
    title: 'World’s Deadliest Tactical Assassin',
    universe: 'batman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CONTRACT CRISIS! Laser sights crisscross ${loc} as Deathstroke drops from a black chopper with Promethium steel and a heavy mercenary kill-team!`,
    killCause: 'eliminated by Deathstroke’s Mercenary Contract',
    defeatHeadline: 'DEATHSTROKE’S CONTRACT TERMINATED!',
  },
  {
    id: 'batman_mr_freeze_siege',
    name: 'Mr. Freeze’s Armored Cryo-Siege',
    title: 'Sub-Zero Gotham Lockdown Tank',
    universe: 'batman',
    maxHp: 5,
    arrivalIntro: (loc) =>
      `CRYO CRISIS! Frost spiders across the asphalt of ${loc} as Mr. Freeze advances in heavy cryo-mech armor backed by automated freeze-turrets!`,
    killCause: 'shattered in Mr. Freeze’s Armored Cryo-Siege',
    defeatHeadline: 'MR. FREEZE’S CRYO-SIEGE MELTED!',
  },
  {
    id: 'batman_who_laughs',
    name: 'The Batman Who Laughs & Rabid Robins',
    title: 'Dark Multiverse Nightmare Tactician',
    universe: 'batman',
    maxHp: 6,
    arrivalIntro: (loc) =>
      `DARK MULTIVERSE CRISIS! Chains rattle across ${loc} as the spiked-visor Batman Who Laughs unleashes snarling Rabid Robins and twisted Bat-traps!`,
    killCause: 'butchered by the Batman Who Laughs',
    defeatHeadline: 'THE BATMAN WHO LAUGHS BANISHED!',
  },
];

const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

export function ensureComicWorldState(state: EngineState): NonNullable<EngineState['comicWorldState']> {
  if (!state.comicWorldState) {
    const totalRoster = Math.max(8, state.tributeOrder?.length ?? 24);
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
      sinisterSixCooldownUntilDay: 0,
      secretIdLeaksCount: 0,
      webWarriorsRallyActive: false,
      hudsonStormGaleActive: false,
      lanternDecree: null,
      spawnedEntityNames: [],
      blackestNightMeter: 0,
      blackestNightTargetDeaths: getBlackestNightTargetDeaths(totalRoster),
      blackestNightTriggered: false,
      blackestNightPendingEvent: false,
      blackestNightActive: false,
      blackestNightVictory: false,
      nekronState: null,
      blackLanterns: [],
      preBlackestNightTeams: undefined,
      preBlackestNightTributeTeamIds: undefined,
      whiteLanternAllyRevivals: {},
      whiteLanternsFormed: 0,
      arkhamInmateIds: [],
      arkhamBreakoutMeter: 0,
      arkhamBreakoutCount: 0,
      batSignalActive: false,
      gothamBounty: null,
      riddlerTrophiesSolved: 0,
      lazarusPitLocation: OUTER_LOCATIONS[Math.floor(Math.random() * OUTER_LOCATIONS.length)],
      lazarusPitDiscovered: false,
      lazarusPitDiscovererName: null,
      lazarusResurrectionsCount: 0,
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
  if (world.nekronState && !list.some((b) => b.id === 'nekron_lord_of_unliving')) {
    list.push({
      id: 'nekron_lord_of_unliving',
      name: 'Nekron, Lord of the Unliving',
      title: 'Avatar of Death & Master of the Black Lantern Corps',
      universe: 'green_lantern',
      location: world.nekronState.location,
      hp: world.nekronState.hp,
      maxHp: world.nekronState.maxHp,
      alive: world.nekronState.alive,
      kills: world.nekronState.kills,
      killedNames: [...world.nekronState.killedNames],
      slayerNames: world.nekronState.slayerNames ? [...world.nekronState.slayerNames] : undefined,
    });
  }
  return list.length > 0 ? list : undefined;
}

export function buildBlackestNightSummary(state: EngineState): {
  nekronKills: number;
  nekronKilledNames: string[];
  blackLanternKills: number;
  blackLanternNames: string[];
  nekronSlayers?: string[];
  defeated: boolean;
} | undefined {
  const world = state.comicWorldState;
  if (!world || !world.blackestNightTriggered || !world.nekronState) return undefined;
  const bls = world.blackLanterns ?? [];
  return {
    nekronKills: world.nekronState.kills,
    nekronKilledNames: [...world.nekronState.killedNames],
    blackLanternKills: bls.reduce((sum, bl) => sum + bl.kills, 0),
    blackLanternNames: bls.map((bl) => bl.name),
    nekronSlayers: world.nekronState.slayerNames ? [...world.nekronState.slayerNames] : undefined,
    defeated: !world.nekronState.alive,
  };
}

export function isBlackLanternTribute(t?: TributeState | null): boolean {
  if (!t) return false;
  return Boolean(
    t.isBlackLantern ||
      t.hasBlackPowerBattery ||
      t.isBlackLanternMinion ||
      t.lanternColor === 'Black'
  );
}

function getCurrentLanternPhaseLabel(state: EngineState): string {
  if (state.dayNumber <= 0) return 'Opening';
  return `${state.isNightPhase ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;
}

function preservePreBlackLanternRing(t: TributeState): void {
  if (t.preBlackLanternColor) return;
  if (t.lanternColor && t.lanternColor !== 'Black') {
    t.preBlackLanternColor = t.lanternColor;
    t.preBlackLanternPowerName = t.powerName;
    t.preBlackLanternPowerCategory = t.powerCategory;
    t.preBlackLanternPowerDescription = t.powerDescription;
  }
}

function recordLanternCorpsJoin(
  state: EngineState,
  t: TributeState,
  corpsColor: string,
  role: LanternCorpsHistoryEntry['role'],
  phaseLabel?: string
): void {
  if (state.config.arenaThemeId !== 'green_lantern_oa' || !corpsColor) return;
  const world = ensureComicWorldState(state);
  if (!world.lanternCorpsHistory) world.lanternCorpsHistory = [];
  const existingCurrent = world.lanternCorpsHistory.find(
    (e) => e.tributeId === t.id && e.corpsColor === corpsColor && e.isCurrent
  );
  if (existingCurrent) return;
  world.lanternCorpsHistory.push({
    tributeId: t.id,
    tributeName: t.name,
    district: t.district,
    corpsColor,
    role,
    joinedPhase: phaseLabel ?? getCurrentLanternPhaseLabel(state),
    leftPhase: null,
    leftReason: null,
    isCurrent: true,
  });
}

function recordLanternCorpsLeave(
  state: EngineState,
  t: TributeState,
  corpsColor: string | null | undefined,
  leftReason: string,
  phaseLabel?: string
): void {
  if (state.config.arenaThemeId !== 'green_lantern_oa') return;
  const world = ensureComicWorldState(state);
  if (!world.lanternCorpsHistory) return;
  const when = phaseLabel ?? getCurrentLanternPhaseLabel(state);
  for (const entry of world.lanternCorpsHistory) {
    if (
      entry.tributeId === t.id &&
      entry.isCurrent &&
      (!corpsColor || entry.corpsColor === corpsColor)
    ) {
      entry.isCurrent = false;
      entry.leftPhase = when;
      entry.leftReason = leftReason;
    }
  }
}

export function buildLanternCorpsDirectory(state: EngineState): {
  history: LanternCorpsHistoryEntry[];
  corpsSummary: {
    corpsColor: string;
    totalMembers: number;
    currentMembers: { id: string; name: string; district: number; alive: boolean }[];
    formerMembers: { id: string; name: string; district: number; leftReason?: string | null }[];
  }[];
} | undefined {
  if (state.config.arenaThemeId !== 'green_lantern_oa') return undefined;
  const world = ensureComicWorldState(state);
  // Ensure every tribute with a Lantern color has at least their initial record
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t) continue;
    const initialColor = t.preBlackLanternColor ?? t.lanternColor;
    if (initialColor) {
      const hasAny = (world.lanternCorpsHistory ?? []).some((e) => e.tributeId === t.id);
      if (!hasAny) {
        recordLanternCorpsJoin(state, t, initialColor, initialColor === 'Black' ? 'black_revenant' : 'primary', 'Opening');
      }
    }
  }
  const history = [...(world.lanternCorpsHistory ?? [])];
  if (history.length === 0) return undefined;

  const CORPS_ORDER = ['White', 'Green', 'Blue', 'Indigo', 'Violet', 'Yellow', 'Orange', 'Red', 'Black'];
  const allColors = Array.from(new Set(history.map((h) => h.corpsColor))).sort((a, b) => {
    const ia = CORPS_ORDER.indexOf(a);
    const ib = CORPS_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const corpsSummary = allColors.map((corpsColor) => {
    const entries = history.filter((h) => h.corpsColor === corpsColor);
    const byTribute = new Map<string, LanternCorpsHistoryEntry>();
    for (const e of entries) {
      // Latest entry per tribute for this corps determines current vs former status
      byTribute.set(e.tributeId, e);
    }
    const currentMembers: { id: string; name: string; district: number; alive: boolean }[] = [];
    const formerMembers: { id: string; name: string; district: number; leftReason?: string | null }[] = [];
    for (const [, e] of byTribute) {
      const t = state.tributes[e.tributeId];
      if (e.isCurrent) {
        currentMembers.push({
          id: e.tributeId,
          name: e.tributeName,
          district: e.district,
          alive: Boolean(t?.alive),
        });
      } else {
        formerMembers.push({
          id: e.tributeId,
          name: e.tributeName,
          district: e.district,
          leftReason: e.leftReason,
        });
      }
    }
    return {
      corpsColor,
      totalMembers: byTribute.size,
      currentMembers,
      formerMembers,
    };
  });

  return { history, corpsSummary };
}

export function hasRooftopMobilityPower(t: TributeState): boolean {
  const combined = `${t.powerName ?? ''} ${t.secondaryPowerName ?? ''}`;
  return /spider|web|vulture|goblin|prowler|black cat|captain universe|spot|venom|carnage|symbiote|shrieker|waynetech|grapple|league of shadows|acrobat|cat-burglar|dark knight|jetpack|hellbat|talon|kite-man|man-bat/i.test(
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
      t.schismDefected = false;
      t.xavierTeamworkActive = false;
      t.powerDampenedTurns = 0;
      t.mutantCured = false;
      t.mutantCuredDay = null;
      t.krakoaResurrected = false;
      t.krakoaVendettaTargetId = null;
      t.dangerRoomFocusTurns = 0;
    }

    if (universe === 'spiderman' || universe === 'batman') {
      t.secretIdentityStatus =
        t.comicAlignment === 'hero' || t.comicAlignment === 'antihero'
          ? 'protected'
          : undefined;
      t.secretIdDecoyUsed = false;
      t.hasRooftopMobility = hasRooftopMobilityPower(t);
      t.bugleMenaceMarked = false;
      t.bugleSmearCount = 0;
      t.sinisterSixTargetId = null;
      t.webWarriorsRallyActive = false;
      if (universe === 'batman') {
        t.isArkhamInmate = false;
        t.arkhamCaptorId = null;
        t.arkhamEscapedDay = null;
        t.gothamPredatorAuraActive = false;
        t.gothamBountyTargetId = null;
        t.riddlerCluesSolved = 0;
        t.gothamPrepBoostTurns = 0;
        t.gothamTurfBuffTurns = 0;
        t.crimeAlleyGritTurns = 0;
        t.fearToxinTurns = 0;
        t.lazarusRevived = false;
        t.lazarusMadnessActive = false;
        t.lazarusResurrectedById = null;
        t.carryingBodyForLazarusId = null;
      }
    }

    if (universe === 'green_lantern') {
      const isLowChargeCadet = /4%-Charge|Cadet/i.test(t.powerName ?? '');
      t.ringCharge = isLowChargeCadet ? 35 : 100;
      t.blueHopeOvercharged = false;
      t.emotionalEntityName = null;
      t.emotionalEntityColor = null;
      t.emotionalEntityTurns = 0;
      t.compassionPacifiedTurns = 0;
      if (t.lanternColor) {
        if (t.lanternColor === 'Green' || t.lanternColor === 'Blue' || t.lanternColor === 'Indigo' || t.lanternColor === 'White') {
          t.comicAlignment = 'hero';
        } else if (t.lanternColor === 'Violet') {
          t.comicAlignment = 'antihero';
        } else if (t.lanternColor === 'Yellow' || t.lanternColor === 'Red' || t.lanternColor === 'Orange' || t.lanternColor === 'Black') {
          t.comicAlignment = 'villain';
        }
        recordLanternCorpsJoin(
          state,
          t,
          t.lanternColor,
          t.lanternColor === 'White' ? 'white_ascended' : t.lanternColor === 'Black' ? 'black_revenant' : 'primary',
          'Opening'
        );
      }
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
 * Refreshes Xavier's School Teamwork combat flag for living X-Men tributes who share a sector
 * with at least one fellow Xavier mutant (call right after movement before combat begins).
 */
export function syncXavierTeamworkFlags(state: EngineState): void {
  if (state.config.arenaThemeId !== 'xmen_mansion') return;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  for (const t of living) {
    if (t.mutantFaction === 'xavier') {
      t.xavierTeamworkActive = living.some(
        (other) => other.id !== t.id && other.location === t.location && other.mutantFaction === 'xavier'
      );
    } else {
      t.xavierTeamworkActive = false;
    }
  }
}

export const REGULAR_LANTERN_COLORS = [
  'Red',
  'Orange',
  'Yellow',
  'Green',
  'Blue',
  'Indigo',
  'Violet',
] as const;

export type RegularLanternColor = (typeof REGULAR_LANTERN_COLORS)[number];

const REGULAR_LANTERN_EMOTION: Record<RegularLanternColor, string> = {
  Red: 'Rage',
  Orange: 'Avarice',
  Yellow: 'Fear',
  Green: 'Willpower',
  Blue: 'Hope',
  Indigo: 'Compassion',
  Violet: 'Love',
};

function isRegularLanternColor(color?: string | null): color is RegularLanternColor {
  return Boolean(color && (REGULAR_LANTERN_COLORS as readonly string[]).includes(color));
}

function getBlackestNightTargetDeaths(totalRoster: number): number {
  return Math.max(4, Math.round(totalRoster * 0.50));
}

export function extractRegularLanternColor(text?: string | null): RegularLanternColor | null {
  if (!text) return null;
  for (const color of REGULAR_LANTERN_COLORS) {
    if (new RegExp(`\\b${color}\\b`, 'i').test(text)) return color;
  }
  return null;
}

export function ensureMasteredLanternColors(t: TributeState): RegularLanternColor[] {
  if (!Array.isArray(t.masteredLanternColors)) {
    t.masteredLanternColors = [];
  }
  const set = new Set<RegularLanternColor>(
    t.masteredLanternColors.filter((c): c is RegularLanternColor => isRegularLanternColor(c))
  );
  if (isRegularLanternColor(t.lanternColor)) {
    set.add(t.lanternColor);
  }
  const secColor = extractRegularLanternColor(t.secondaryPowerName ?? t.secondaryPowerCategory);
  if (secColor) {
    set.add(secColor);
  }
  t.masteredLanternColors = Array.from(set);
  return t.masteredLanternColors as RegularLanternColor[];
}

function getActivelyHeldRegularColors(t: TributeState): RegularLanternColor[] {
  const out: RegularLanternColor[] = [];
  if (isRegularLanternColor(t.lanternColor)) out.push(t.lanternColor);
  const sec = extractRegularLanternColor(t.secondaryPowerName ?? t.secondaryPowerCategory);
  if (sec && !out.includes(sec)) out.push(sec);
  return out;
}

function attemptMasterLanternColor(
  state: EngineState,
  t: TributeState,
  color: RegularLanternColor,
  masteryChance: number,
  sourceDescription: string,
  involvedIds: string[],
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number,
  logFailure = false
): { mastered: boolean; ascendedWhite: boolean } {
  if (!t.alive || t.lanternColor === 'White' || t.whiteLanternAscended || isBlackLanternTribute(t)) {
    return { mastered: false, ascendedWhite: false };
  }
  const mastered = ensureMasteredLanternColors(t);
  if (mastered.includes(color)) {
    return { mastered: false, ascendedWhite: false };
  }

  const theme = getArenaTheme(state.config.arenaThemeId);
  const emotion = REGULAR_LANTERN_EMOTION[color];
  // Keep White Lanterns rare across all roster sizes: once enough White Lanterns have formed, final 7/7 ascensions become much rarer
  const worldForCap = ensureComicWorldState(state);
  const whitesSoFar = worldForCap.whiteLanternsFormed ?? 0;
  const softCap = state.tributeOrder.length <= 36 ? 1 : 2;
  const globalScarcity =
    mastered.length >= 5 && whitesSoFar >= softCap
      ? 0.08
      : whitesSoFar >= softCap + 1
      ? 0.10
      : mastered.length >= 5
      ? 0.72
      : 1.0;
  if (rng() >= masteryChance * globalScarcity) {
    if (logFailure) {
      logs.push({
        id: makeEntryId(),
        category: 'character',
        locationId: t.location,
        text: `${t.name} briefly channels a ${color} Power Ring (${sourceDescription}), feeling the surge of ${emotion}, but cannot yet master its emotional wavelength.`,
        involvedIds: Array.from(new Set([t.id, ...involvedIds])),
      });
    }
    return { mastered: false, ascendedWhite: false };
  }

  mastered.push(color);
  t.masteredLanternColors = mastered;
  const count = mastered.length;
  t.ringCharge = Math.max(t.ringCharge ?? 100, 100);

  if (count >= REGULAR_LANTERN_COLORS.length) {
    // Mastered ALL 7 regular Emotional Spectrum Corps -> Permanent White Lantern Ascension!
    const world = ensureComicWorldState(state);
    world.whiteLanternsFormed = (world.whiteLanternsFormed ?? 0) + 1;
    recordLanternCorpsLeave(state, t, null, 'Ascended to the White Lantern Corps');
    t.lanternColor = 'White';
    t.powerName = 'White Lantern Ring (Life)';
    t.powerCategory = 'Life Spectrum';
    t.powerDescription =
      'An extraordinarily rare incandescent ring commanding all seven hues of the Emotional Spectrum and defying death.';
    t.powerMechanicId = 'healing_factor';
    t.comicAlignment = 'hero';
    t.secondaryPowerName = undefined;
    t.secondaryPowerCategory = undefined;
    t.secondaryPowerDescription = undefined;
    t.secondaryPowerMechanicId = undefined;
    t.powerCheatDeathUsed = false;
    t.powerLevel = 12;
    t.ringCharge = 200;
    t.whiteLanternAscended = true;
    t.whiteLanternAscendedTurns = 999;
    t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 4;
    recordLanternCorpsJoin(state, t, 'White', 'white_ascended');
    recordPowerEvolutionTrigger(
      state,
      t,
      'arena_event',
      'mastering all seven regular Lantern Corps to forge the White Light of Life'
    );
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: t.location,
      text: `WHITE LANTERN ASCENSION!! Mastering ${color} (${emotion}) ${sourceDescription}, ${t.name} completes all 7 Emotional Spectrum Corps! Prismatic fire fuses ${getPronouns(t).poss} ring into a blazing WHITE LANTERN RING OF LIFE in ${theme.locationLabels[t.location]} (Power Lv 12/12 · 200% Life-Light · All 7 Corps Mastery)!`,
      involvedIds: Array.from(new Set([t.id, ...involvedIds])),
      whiteLanternIds: [t.id],
    });
    return { mastered: true, ascendedWhite: true };
  }

  logs.push({
    id: makeEntryId(),
    category: 'character',
    locationId: t.location,
    text: `SPECTRUM MASTERY (${count}/7)! ${t.name} masters the ${color} Lantern light of ${emotion} (${sourceDescription}), harmonizing its power without abandoning ${getPronouns(t).poss} primary ring!`,
    involvedIds: Array.from(new Set([t.id, ...involvedIds])),
  });
  return { mastered: true, ascendedWhite: false };
}

export function hasLanternColor(t: TributeState, color: string): boolean {
  if (isBlackLanternTribute(t)) {
    return color === 'Black';
  }
  const isWhite = t.lanternColor === 'White' || Boolean(t.whiteLanternAscended);
  if (color === 'White' && isWhite) return true;
  if (isWhite && isRegularLanternColor(color)) return true;
  if (t.lanternColor === color) return true;
  if (t.secondaryPowerName && new RegExp(`\\b${color}\\b`, 'i').test(t.secondaryPowerName)) return true;
  return false;
}

/**
 * Refreshes Blue Hope 200% Overcharge for living Green Lanterns who share a sector with a Blue Lantern.
 */
export function syncGreenLanternPhaseState(state: EngineState): void {
  if (state.config.arenaThemeId !== 'green_lantern_oa') return;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  const world = ensureComicWorldState(state);
  const existingIds = new Set((world.lanternCorpsHistory ?? []).map((e) => e.tributeId));
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t && t.lanternColor && !existingIds.has(t.id)) {
      recordLanternCorpsJoin(
        state,
        t,
        t.lanternColor,
        t.lanternColor === 'White' ? 'white_ascended' : t.lanternColor === 'Black' ? 'black_revenant' : 'primary',
        'Opening'
      );
      existingIds.add(t.id);
    }
  }
  for (const t of living) {
    if (t.ringCharge === undefined) {
      t.ringCharge = 100;
    }
    const isGreen = hasLanternColor(t, 'Green');
    const blueNearby =
      isGreen &&
      living.some(
        (other) => other.id !== t.id && other.location === t.location && hasLanternColor(other, 'Blue')
      );
    if (blueNearby) {
      t.blueHopeOvercharged = true;
      t.ringCharge = Math.max(t.ringCharge, 200);
    } else {
      t.blueHopeOvercharged = false;
      if (t.ringCharge > 100 && !hasLanternColor(t, 'White')) {
        t.ringCharge = 100;
      }
    }
  }
  syncBlackLanternMinionTeams(state);
  syncGreenLanternCorpsTeams(state);
}

export function isGreenLanternCorpsTeamsMode(state: EngineState): boolean {
  return (
    state.config.arenaThemeId === 'green_lantern_oa' &&
    Boolean(state.config.greenLanternCorpsTeamsEnabled)
  );
}

export function isGreenLanternCorpsAutoWinMode(state: EngineState): boolean {
  return (
    state.config.arenaThemeId === 'green_lantern_oa' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.greenLanternCorpsAutoWinEnabled)
  );
}

export function getEffectiveLanternCorps(t: TributeState): string | null {
  if (isBlackLanternTribute(t)) return 'Black';
  const color = (t.lanternColor ?? '').trim();
  return color || null;
}

export function getLanternCorpsDisplayMeta(color: string): {
  corpsName: string;
  emotion: string;
} {
  switch (color.toLowerCase()) {
    case 'green':
      return { corpsName: 'Green Lantern Corps', emotion: 'Willpower' };
    case 'yellow':
      return { corpsName: 'Sinestro Corps', emotion: 'Fear' };
    case 'red':
      return { corpsName: 'Red Lantern Corps', emotion: 'Rage' };
    case 'blue':
      return { corpsName: 'Blue Lantern Corps', emotion: 'Hope' };
    case 'indigo':
      return { corpsName: 'Indigo Tribe', emotion: 'Compassion' };
    case 'violet':
      return { corpsName: 'Star Sapphires', emotion: 'Love' };
    case 'orange':
      return { corpsName: 'Orange Lantern Corps', emotion: 'Avarice' };
    case 'white':
      return { corpsName: 'White Lantern Corps', emotion: 'Life' };
    case 'black':
      return { corpsName: 'Black Lantern Corps', emotion: 'Death' };
    default:
      return { corpsName: `${color} Lantern Corps`, emotion: 'Emotional Spectrum' };
  }
}

/**
 * Keeps living tributes grouped onto their Lantern Corps team when greenLanternCorpsTeamsEnabled is active
 * (e.g., after Ring Succession, White Lantern ascension, or the end of Blackest Night).
 */
export function syncGreenLanternCorpsTeams(state: EngineState): void {
  if (!isGreenLanternCorpsTeamsMode(state)) return;
  const world = ensureComicWorldState(state);
  if (world.blackestNightActive) return;
  if (!world.corpsTeamsInitialized) return;

  const currentPhaseTag = `${state.isNightPhase ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;

  // Group living tributes by effective Corps (excluding Black Power Battery masters/minions managed by syncBlackLanternMinionTeams)
  const byCorps = new Map<string, TributeState[]>();
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive) continue;
    if (t.hasBlackPowerBattery || t.isBlackLanternMinion) continue;
    const corps = getEffectiveLanternCorps(t);
    if (!corps) continue;
    const list = byCorps.get(corps) ?? [];
    list.push(t);
    byCorps.set(corps, list);
  }

  const detachFromOldTeam = (t: TributeState, targetTeamId: string | null) => {
    const oldTid = t.teamId;
    if (!oldTid || oldTid === targetTeamId) return;
    const oldTeam = state.teams[oldTid];
    if (oldTeam) {
      oldTeam.memberIds = oldTeam.memberIds.filter((mid) => mid !== t.id);
      const aliveRem = oldTeam.memberIds.filter((mid) => state.tributes[mid]?.alive);
      if (aliveRem.length <= 1) {
        for (const remId of aliveRem) {
          if (state.tributes[remId]) state.tributes[remId].teamId = null;
        }
        delete state.teams[oldTid];
        const oldHist = state.teamHistory.find((r) => r.id === oldTid && !r.endedPhaseLabel);
        if (oldHist) {
          oldHist.endedPhaseLabel = currentPhaseTag;
          oldHist.endedReason = 'dissolved as Corps membership shifted';
        }
      } else if (oldTeam.leaderId === t.id) {
        oldTeam.leaderId = aliveRem[0];
      }
    }
    t.teamId = null;
  };

  const activeCorpsTeamIds = new Set<string>();

  for (const [corps, members] of byCorps.entries()) {
    const corpsTeamId = `gl_corps_${corps.toLowerCase()}`;
    if (members.length < 2) {
      const sole = members[0];
      if (sole && sole.teamId && sole.teamId.startsWith('gl_corps_')) {
        detachFromOldTeam(sole, null);
      }
      continue;
    }

    activeCorpsTeamIds.add(corpsTeamId);
    let team = state.teams[corpsTeamId];
    let created = false;
    if (!team) {
      const sorted = [...members].sort((a, b) => b.initialCha - a.initialCha);
      const leader = sorted[0];
      team = {
        id: corpsTeamId,
        leaderId: leader.id,
        memberIds: members.map((m) => m.id),
        location: leader.location,
        trap: null,
      };
      state.teams[corpsTeamId] = team;
      created = true;
    }

    // Prune dead or switched-Corps members from existing Corps team
    const memberIdSet = new Set(members.map((m) => m.id));
    team.memberIds = team.memberIds.filter((mid) => memberIdSet.has(mid));
    if (!memberIdSet.has(team.leaderId)) {
      const sorted = [...members].sort((a, b) => b.initialCha - a.initialCha);
      team.leaderId = sorted[0].id;
    }
    const leaderLoc = state.tributes[team.leaderId]?.location ?? team.location;
    team.location = leaderLoc;

    const meta = getLanternCorpsDisplayMeta(corps);
    let histRec = state.teamHistory.find((r) => r.id === corpsTeamId);
    if (created && !histRec) {
      histRec = {
        id: corpsTeamId,
        teamNumber: state.teamHistory.length + 1,
        initialLeaderName: state.tributes[team.leaderId]?.name ?? 'Unknown',
        initialMemberIds: [...team.memberIds],
        initialMemberNames: team.memberIds.map((mid) => state.tributes[mid]?.name ?? 'Unknown'),
        formedPhaseLabel: currentPhaseTag,
        formedNote: `${meta.corpsName} alliance`,
        endedPhaseLabel: null,
        endedReason: null,
        isActiveAtEnd: false,
        events: [],
      };
      state.teamHistory.push(histRec);
    }

    for (const m of members) {
      const wasAlreadyIn = m.teamId === corpsTeamId && team.memberIds.includes(m.id);
      if (m.teamId && m.teamId !== corpsTeamId) {
        detachFromOldTeam(m, corpsTeamId);
      }
      if (!team.memberIds.includes(m.id)) {
        team.memberIds.push(m.id);
      }
      m.teamId = corpsTeamId;
      if (!wasAlreadyIn) {
        m.separatedFromTeam = false;
        m.location = team.location;
        if (histRec && !created) {
          histRec.endedPhaseLabel = null;
          histRec.endedReason = null;
          histRec.events.push({
            id: `glcorps_${corpsTeamId}_${m.id}_${histRec.events.length}`,
            phaseLabel: currentPhaseTag,
            kind: 'joined',
            tributeIds: [m.id],
            tributeNames: [m.name],
            reason: `united with the ${meta.corpsName}`,
          });
        }
        clearHostilityBetweenTributeAndTeam(state, m, team.memberIds);
      }
    }
  }

  // Clean up any stale gl_corps_* teams that no longer have 2+ living members
  for (const tid of Object.keys(state.teams)) {
    if (!tid.startsWith('gl_corps_')) continue;
    if (!activeCorpsTeamIds.has(tid)) {
      const tm = state.teams[tid];
      for (const mid of tm.memberIds) {
        if (state.tributes[mid]?.teamId === tid) {
          state.tributes[mid].teamId = null;
        }
      }
      delete state.teams[tid];
      const oldHist = state.teamHistory.find((r) => r.id === tid && !r.endedPhaseLabel);
      if (oldHist) {
        oldHist.endedPhaseLabel = currentPhaseTag;
        oldHist.endedReason = 'dissolved as Corps dwindled below 2 members';
      }
    }
  }
}

function matchesCurrentPhaseLabel(
  label: string | null | undefined,
  phaseTag: string
): boolean {
  if (!label) return false;
  return (
    label === phaseTag ||
    label === `Arena Event (${phaseTag})` ||
    label === `Final Event (${phaseTag})`
  );
}

function didDieOrFallAsBlackLanternOnPhase(
  state: EngineState,
  t: TributeState,
  phaseTag: string
): boolean {
  if (matchesCurrentPhaseLabel(t.deathPhaseLabel, phaseTag)) return true;
  if (matchesCurrentPhaseLabel(t.blackLanternDestroyedWhen, phaseTag)) return true;
  return state.deathLog.some(
    (dr) => dr.tributeId === t.id && matchesCurrentPhaseLabel(dr.phaseLabel, phaseTag)
  );
}

function getLanternDefaultMechanicId(color: string): TributeState['powerMechanicId'] {
  switch (color) {
    case 'Green':
      return 'vibranium_reflect';
    case 'Yellow':
      return 'hellfire_vengeance';
    case 'Red':
      return 'gamma_rage';
    case 'Blue':
      return 'healing_factor';
    case 'Violet':
      return 'telepathy_read';
    case 'Orange':
      return 'symbiote_hunger';
    case 'Indigo':
      return 'mystic_portal';
    case 'White':
      return 'healing_factor';
    case 'Black':
      return 'symbiote_hunger';
    default:
      return 'vibranium_reflect';
  }
}

function getLanternDefaultAlignment(color: string): 'hero' | 'villain' {
  if (color === 'Yellow' || color === 'Red' || color === 'Orange' || color === 'Black') {
    return 'villain';
  }
  return 'hero';
}

function clearHostilityBetweenTributeAndTeam(
  state: EngineState,
  tribute: TributeState,
  allyIds: Iterable<string>
): void {
  const allySet = new Set<string>(allyIds);
  allySet.delete(tribute.id);
  if (tribute.archNemesisId && allySet.has(tribute.archNemesisId)) {
    tribute.archNemesisId = null;
  }
  tribute.hatedTributes = (tribute.hatedTributes ?? []).filter(
    (h) => !allySet.has(h.targetId)
  );
  if (tribute.killedAllyGrudges) {
    tribute.killedAllyGrudges = tribute.killedAllyGrudges.filter(
      (g) => !allySet.has(g.killerId)
    );
  }
  for (const allyId of allySet) {
    const ally = state.tributes[allyId];
    if (!ally) continue;
    if (ally.archNemesisId === tribute.id) ally.archNemesisId = null;
    ally.hatedTributes = (ally.hatedTributes ?? []).filter(
      (h) => h.targetId !== tribute.id
    );
    if (ally.killedAllyGrudges) {
      ally.killedAllyGrudges = ally.killedAllyGrudges.filter(
        (g) => g.killerId !== tribute.id
      );
    }
  }
}

/**
 * Authoritative invariant: every living Black Lantern Minion is permanently bound to their
 * Black Power Battery master's team (creating a team for the master if solo) and can never leave it.
 */
export function syncBlackLanternMinionTeams(state: EngineState): void {
  if (state.comicWorldState?.blackestNightActive) return;
  const currentPhaseTag = `${state.isNightPhase ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;
  for (const id of state.tributeOrder) {
    const m = state.tributes[id];
    if (!m || !m.alive || !m.isBlackLanternMinion || !m.blackLanternMasterId) continue;
    const master = state.tributes[m.blackLanternMasterId];
    if (!master || !master.alive || !master.hasBlackPowerBattery) continue;

    let masterTeamId = master.teamId;
    let createdMasterTeam = false;
    if (!masterTeamId || !state.teams[masterTeamId]) {
      masterTeamId = `bl_battery_${master.id}`;
      state.teams[masterTeamId] = {
        id: masterTeamId,
        leaderId: master.id,
        memberIds: [master.id],
        location: master.location,
        trap: null,
      };
      master.teamId = masterTeamId;
      createdMasterTeam = true;
    }

    const oldTeamId = m.teamId;
    if (oldTeamId && oldTeamId !== masterTeamId && state.teams[oldTeamId]) {
      state.teams[oldTeamId].memberIds = state.teams[oldTeamId].memberIds.filter((mid) => mid !== m.id);
      const remaining = state.teams[oldTeamId].memberIds.filter((mid) => state.tributes[mid]?.alive);
      if (remaining.length <= 1) {
        for (const remId of remaining) {
          if (state.tributes[remId]) state.tributes[remId].teamId = null;
        }
        delete state.teams[oldTeamId];
      }
    }

    const mTeam = state.teams[masterTeamId];
    if (!mTeam.memberIds.includes(master.id)) mTeam.memberIds.unshift(master.id);
    const wasAlreadyInTeam = mTeam.memberIds.includes(m.id);
    if (!wasAlreadyInTeam) mTeam.memberIds.push(m.id);
    m.teamId = masterTeamId;
    m.separatedFromTeam = false;
    m.location = master.location;

    // Record in teamHistory if newly formed or newly joined
    let histRec = state.teamHistory.find((r) => r.id === masterTeamId);
    if (createdMasterTeam && !histRec) {
      histRec = {
        id: masterTeamId,
        teamNumber: state.teamHistory.length + 1,
        initialLeaderName: master.name,
        initialMemberIds: [...mTeam.memberIds],
        initialMemberNames: mTeam.memberIds.map((mid) => state.tributes[mid]?.name ?? 'Unknown'),
        formedPhaseLabel: currentPhaseTag,
        formedNote: `${master.name} bound ${m.name} with the Black Power Battery`,
        endedPhaseLabel: null,
        endedReason: null,
        isActiveAtEnd: false,
        events: [],
      };
      state.teamHistory.push(histRec);
    } else if (!wasAlreadyInTeam && histRec) {
      histRec.events.push({
        id: `bljoin_${masterTeamId}_${m.id}_${histRec.events.length}`,
        phaseLabel: currentPhaseTag,
        kind: 'joined',
        tributeIds: [m.id],
        tributeNames: [m.name],
        reason: `raised as ${master.name}’s Black Lantern Minion`,
      });
    }

    clearHostilityBetweenTributeAndTeam(state, m, mTeam.memberIds);
  }
}

export function isGothamPredatorSpecialist(t: TributeState): boolean {
  const combined = `${t.powerName ?? ''} ${t.secondaryPowerName ?? ''}`;
  return (
    t.comicAlignment === 'hero' ||
    t.powerMechanicId === 'stealth_vanish' ||
    /dark knight|waynetech|league of shadows|acrobat|cat-burglar|detective|talon|man-bat|oracle/i.test(
      combined
    )
  );
}

export function isGothamDaytimeSpecialist(t: TributeState): boolean {
  const combined = `${t.powerName ?? ''} ${t.secondaryPowerName ?? ''}`;
  return /crime boss|syndicate|two-face|sniper|deadshot|mercenary|swat|beat-cop|falcone|red hood/i.test(
    combined
  );
}

export function isGothamContractHunter(t: TributeState): boolean {
  const combined = `${t.powerName ?? ''} ${t.secondaryPowerName ?? ''}`;
  return (
    t.comicAlignment === 'villain' ||
    /mercenary|sniper|deadshot|assassin|league of shadows|talon|red hood|crime boss|two-face|thug|disguise|lazarus/i.test(
      combined
    )
  );
}

/**
 * Applies Lazarus Pit personality & sanity warping whenever a tribute is revived by a Lazarus Pit or Vial.
 */
export function applyLazarusPersonalityWarp(t: TributeState): string {
  t.lazarusMadnessActive = true;
  t.insanityPoints = Math.min((t.insanityThreshold ?? 4) + 6, (t.insanityPoints ?? 0) + 3);
  const shifts: string[] = [];

  if (t.morality === 'good') {
    t.morality = 'neutral';
    t.comicAlignment = 'antihero';
    t.comicAlignmentShifts = (t.comicAlignmentShifts ?? 0) + 1;
    shifts.push('Good → Neutral Anti-Hero (Red Hood snap — No-Kill Code shattered)');
  } else if (t.morality === 'neutral') {
    t.morality = 'evil';
    t.comicAlignment = 'villain';
    t.comicAlignmentShifts = (t.comicAlignmentShifts ?? 0) + 1;
    shifts.push('Neutral → Ruthless Villain');
  } else {
    t.comicAlignment = 'villain';
    if ((t.powerLevel ?? 0) < 12) {
      t.powerLevel = Math.min(12, (t.powerLevel ?? 0) + 1);
      shifts.push('Manic Villain fury (+1 Power Lv)');
    } else {
      shifts.push('Manic Villain bloodlust');
    }
  }

  if (t.courage === 'cowardly') {
    t.courage = 'neutral';
    shifts.push('Courage hardened to Neutral');
  } else if (t.courage === 'neutral') {
    t.courage = 'brave';
    shifts.push('Fearless recklessness (Brave)');
  }

  shifts.push('Sanity fractured (+3 Insanity, +1.0 berserk Lazarus fury)');
  return shifts.join('; ');
}

/**
 * Syncs Batman: Gotham City per-phase combat flags (Bat-Signal Night Predator Fear Aura & Underworld Bounty contracts)
 * right before movement/combat begins.
 */
export function syncBatmanGothamPhaseState(state: EngineState): void {
  if (state.config.arenaThemeId !== 'batman_gotham') return;
  const world = ensureComicWorldState(state);
  const isNight = Boolean(state.isNightPhase);
  world.batSignalActive = isNight;

  if (world.gothamBounty && (!world.gothamBounty.active || !state.tributes[world.gothamBounty.targetId]?.alive)) {
    world.gothamBounty = null;
  }

  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  for (const t of living) {
    t.gothamPredatorAuraActive = isNight && isGothamPredatorSpecialist(t);

    if (
      world.gothamBounty?.active &&
      world.gothamBounty.targetId !== t.id &&
      (!t.teamId || state.tributes[world.gothamBounty.targetId]?.teamId !== t.teamId) &&
      isGothamContractHunter(t)
    ) {
      t.gothamBountyTargetId = world.gothamBounty.targetId;
    } else {
      t.gothamBountyTargetId = null;
    }

    if (t.carryingBodyForLazarusId) {
      const fallen = state.tributes[t.carryingBodyForLazarusId];
      if (!fallen || fallen.alive || fallen.isArkhamInmate || fallen.lazarusRevived) {
        t.carryingBodyForLazarusId = null;
      }
    }
  }
}

/**
 * Checks whether a heroic Gotham vigilante invokes the "No-Kill Code" to incapacitate and lock
 * a defeated foe inside Arkham Asylum instead of killing them.
 */
export function tryGothamNoKillArkhamCapture(
  state: EngineState,
  victim: TributeState,
  killerId?: string
): { captured: boolean; causeOfDeath: string; breakoutMeter: number; captorName: string } | null {
  if (state.config.arenaThemeId !== 'batman_gotham') return null;
  if (state.config.batmanNoKillArkhamEnabled === false) return null;
  if (!killerId || killerId === victim.id) return null;
  const killer = state.tributes[killerId];
  if (!killer || !killer.alive) return null;
  if (killer.comicAlignment !== 'hero') return null;
  // Lazarus Madness or lethal/syndicate kits break the No-Kill Code
  if (killer.lazarusMadnessActive || killer.lazarusRevived) return null;
  if (/red hood|assassin|mercenary|sniper|deadshot|joker|crime boss|two-face|talon|killer croc|clayface|venom|grundy|man-bat|thug/i.test(killer.powerName ?? '')) {
    return null;
  }
  // Don't immediately recapture someone who just broke out of Arkham on the same day
  if (victim.arkhamEscapedDay === state.dayNumber) return null;

  const chance = state.inBloodbathPhase ? 0.50 : 0.72;
  if (Math.random() >= chance) return null;

  const world = ensureComicWorldState(state);
  victim.isArkhamInmate = true;
  victim.arkhamCaptorId = killer.id;
  if (!world.arkhamInmateIds) world.arkhamInmateIds = [];
  if (!world.arkhamInmateIds.includes(victim.id)) {
    world.arkhamInmateIds.push(victim.id);
  }
  const nextMeter = Math.min(100, (world.arkhamBreakoutMeter ?? 0) + 24);
  world.arkhamBreakoutMeter = nextMeter;

  // Reward upholding Gotham's No-Kill Code with steadied sanity, Good Deed credit & Bat-Family tactical resolve
  killer.insanityPoints = Math.max(0, (killer.insanityPoints ?? 0) - 1);
  killer.gothamPrepBoostTurns = Math.max(killer.gothamPrepBoostTurns ?? 0, 2);
  killer.hunger = Math.max(0, killer.hunger - 1);
  if (killer.stats) {
    killer.stats.goodDeedsPerformed = (killer.stats.goodDeedsPerformed ?? 0) + 1;
    if ((killer.stats.badDeedsCommitted ?? 0) > 0) {
      killer.stats.badDeedsCommitted = Math.max(0, killer.stats.badDeedsCommitted - 1);
    }
  }

  return {
    captured: true,
    causeOfDeath: `incapacitated & locked in Arkham Asylum by ${killer.name} (No-Kill Code)`,
    breakoutMeter: nextMeter,
    captorName: killer.name,
  };
}

/**
 * Flat combat modifiers from X-Men Schism (Brotherhood aggression, Xavier Teamwork, Danger Room Focus),
 * Spider-Man NYC Rooftop Verticality vs. Street-Level Concrete Jungle Counter,
 * Green Lantern Ring Charge / Blue Overcharge / Emotional Entities / Guardians of Oa Law Decrees,
 * and Batman: Gotham City Nighttime Bat-Signal Predator Aura / Daytime Syndicate-SWAT / Turf / Fear-Toxin / Lazarus Madness!
 */
export function getComicTributeCombatBonus(
  t: TributeState,
  isThunderstorm = false,
  isSpiderManOrBatmanBiome = false,
  activeLanternDecreeId: string | null = null,
  isNightPhase = false,
  isBatmanBiome = false
): number {
  let bonus = 0;
  if (t.mutantFaction === 'brotherhood') {
    bonus += 0.75;
  } else if (t.mutantFaction === 'xavier' && t.xavierTeamworkActive) {
    bonus += 1.25;
  }
  if ((t.dangerRoomFocusTurns ?? 0) > 0 && !t.mutantCured && (t.powerDampenedTurns ?? 0) <= 0) {
    bonus += 1.5;
  }
  if (t.hasRooftopMobility && !t.mutantCured && (t.powerDampenedTurns ?? 0) <= 0) {
    bonus += isThunderstorm ? -1.0 : 0.9;
  } else if (isSpiderManOrBatmanBiome && !t.hasRooftopMobility) {
    // Street-Level Bruiser ("Concrete Jungle / Alley Grit") grit bonus during storms or close-quarters Cornucopia brawls
    if (isThunderstorm || t.location === 'cornucopia') {
      bonus += 1.0;
    }
  }
  // Batman: Gotham City Unique Modifiers
  if (isBatmanBiome) {
    if (isNightPhase) {
      if (isGothamPredatorSpecialist(t)) {
        bonus += 1.25; // Bat-Signal Nighttime Predator Edge
      }
      if (t.courage === 'cowardly' || t.secretIdentityStatus === 'exposed') {
        bonus -= 0.75; // Rattled in Gotham's shadowed night
      }
    } else if (isGothamDaytimeSpecialist(t)) {
      bonus += 1.0; // Daytime Syndicate / Sniper / SWAT tactical leverage
    }
    if ((t.gothamPrepBoostTurns ?? 0) > 0) bonus += 1.25;
    if ((t.gothamTurfBuffTurns ?? 0) > 0) bonus += 1.0;
    if ((t.crimeAlleyGritTurns ?? 0) > 0) bonus += 1.5;
    if ((t.fearToxinTurns ?? 0) > 0) bonus -= 1.5;
    if (t.lazarusMadnessActive) bonus += 1.0;
  }
  // Green Lantern Ring Battery Charge, Blue Hope Overcharge, Emotional Entities & Guardian Decrees
  if (t.ringCharge !== undefined) {
    if (t.ringCharge < 20) {
      bonus -= 2.0;
    } else if (t.blueHopeOvercharged && t.ringCharge >= 150) {
      bonus += 1.5;
    }
  }
  if ((t.emotionalEntityTurns ?? 0) > 0 && t.emotionalEntityName) {
    bonus += 2.5;
  }
  if ((t.compassionPacifiedTurns ?? 0) > 0) {
    bonus -= 1.0;
  }
  // Green Lantern "Overcome Great Fear" Willpower Grit (+1.0 when wounded or fighting solo, +1.5 Willpower Surge after surviving Yellow Fear)
  if (hasLanternColor(t, 'Green')) {
    if (t.criticalInjuries.length > 0 || !t.teamId) {
      bonus += 1.0;
    }
    if ((t.willpowerSurgeTurns ?? 0) > 0) {
      bonus += 1.5;
    }
  }
  // Orange Lantern (Avarice) Construct Phantom from slain foe (+1.5 for 3 phases)
  if ((t.orangePhantomTurns ?? 0) > 0 && t.orangePhantomName) {
    bonus += 1.5;
  }
  // Brightest Day temporary White Lantern Ascension (+2.0 Life-Light radiance)
  if (t.whiteLanternAscended && (t.whiteLanternAscendedTurns ?? 0) > 0) {
    bonus += 2.0;
  }
  // Black Lantern Power Battery Bearer & Reanimated Minions
  if (t.hasBlackPowerBattery) {
    bonus += 2.65;
  } else if (t.isBlackLanternMinion) {
    bonus += 0.95;
  }
  if (activeLanternDecreeId === 'lethal_force') {
    bonus += 1.0;
  } else if (activeLanternDecreeId === 'yellow_impurity') {
    if (hasLanternColor(t, 'Green')) bonus -= 1.0;
    if (hasLanternColor(t, 'Yellow')) bonus += 1.0;
  } else if (activeLanternDecreeId === 'alpha_audit') {
    if (t.comicAlignment === 'villain' || hasLanternColor(t, 'Red') || hasLanternColor(t, 'Yellow') || hasLanternColor(t, 'Orange')) {
      bonus -= 1.0;
    } else if (t.comicAlignment === 'hero') {
      bonus += 0.75;
    }
  }
  return bonus;
}

/**
 * Matchup-specific combat bonuses from Comic relics, Arch-Nemesis ferocity,
 * Discovered Secret Weaknesses, Dynamic Sinister Six Coalition, Web-Warriors Counter-Rally,
 * Exposed Secret Identities, and the Green Lantern Emotional Spectrum Counter-Wheel!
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

  // Spider-Man: Web-Warriors Assemble counter-rally (+1.25 vs active Sinister Six members!)
  if (attacker.webWarriorsRallyActive && defender.sinisterSixTargetId) {
    bonus += 1.25;
  }

  // Spider-Man & Batman: Exposed Secret Identity draws ruthless villain heat (+1.0 targeting edge)
  if (defender.secretIdentityStatus === 'exposed' && attacker.comicAlignment === 'villain') {
    bonus += 1.0;
  }

  // Batman: Nighttime Predator Fear Aura (+1.0 ambush edge vs cowardly, exposed, or Fear-Toxined foes)
  if (
    attacker.gothamPredatorAuraActive &&
    (defender.courage === 'cowardly' ||
      defender.secretIdentityStatus === 'exposed' ||
      (defender.fearToxinTurns ?? 0) > 0)
  ) {
    bonus += 1.0;
  }

  // Batman: Underworld Bounty Contract (+1.5 contract-hunting edge for Mercenaries, Snipers, Assassins & Villains)
  if (attacker.gothamBountyTargetId && attacker.gothamBountyTargetId === defender.id) {
    bonus += 1.5;
  }

  // Green Lantern: Emotional Spectrum Counter-Wheel
  if (attacker.lanternColor || attacker.secondaryPowerName) {
    // Blue (Hope) drains Yellow (Fear) and purges Red (Rage)
    if (hasLanternColor(attacker, 'Blue')) {
      if (hasLanternColor(defender, 'Yellow')) bonus += 1.5;
      if (hasLanternColor(defender, 'Red')) bonus += 1.5;
    }
    // Yellow (Fear) preys on low-charge/rookie Green Lanterns or cowardly tributes
    if (hasLanternColor(attacker, 'Yellow')) {
      if (
        (hasLanternColor(defender, 'Green') && ((defender.ringCharge ?? 100) < 40 || (defender.powerLevel ?? 0) <= 4)) ||
        defender.courage === 'cowardly'
      ) {
        bonus += 1.5;
      }
    }
    // Orange (Avarice) overwhelms non-Blue rings (Blue Hope is immune to Greed!)
    if (hasLanternColor(attacker, 'Orange') && !hasLanternColor(defender, 'Blue')) {
      bonus += 1.0;
    }
    // Indigo (Compassion) channels & mirrors notably stronger foes (+1.0 when trailing by 2+ Power Levels)
    if (hasLanternColor(attacker, 'Indigo') && (defender.powerLevel ?? 0) >= (attacker.powerLevel ?? 0) + 2) {
      bonus += 1.0;
    }
    // White (Life) deals massive purifying light vs Black (Death)
    if (hasLanternColor(attacker, 'White') && hasLanternColor(defender, 'Black')) {
      bonus += 3.5;
    }
  }

  return bonus;
}

/**
 * Green Lantern Multi-Corps Hunting Group Buff:
 * Tributes with living allies from OTHER Lantern Corps in their hunting group
 * gain a combat buff even if those other-corps allies aren't engaged in their current fight specifically!
 */
export function getLanternHuntingGroupMultiCorpsInfo(
  state: EngineState | null | undefined,
  t: TributeState,
  explicitGroup?: TributeState[]
): {
  bonus: number;
  otherColors: string[];
  hasWhiteAlly: boolean;
  hasBlueGreenSynergy: boolean;
} {
  if (
    !state ||
    state.config.arenaThemeId !== 'green_lantern_oa' ||
    !t.alive ||
    t.isBlackLantern ||
    t.isBlackLanternMinion ||
    t.lanternColor === 'Black'
  ) {
    return { bonus: 0, otherColors: [], hasWhiteAlly: false, hasBlueGreenSynergy: false };
  }

  let allies: TributeState[] = [];
  if (explicitGroup && explicitGroup.length > 0) {
    allies = explicitGroup.filter((m) => m && m.alive && m.id !== t.id);
  } else {
    const activeSubId = t.currentSubgroupId ?? t.lastHuntingSubgroupId ?? null;
    if (activeSubId) {
      allies = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter(
          (m) =>
            m &&
            m.alive &&
            m.id !== t.id &&
            m.location === t.location &&
            (m.currentSubgroupId === activeSubId || m.lastHuntingSubgroupId === activeSubId)
        );
    } else if (
      t.teamId &&
      t.teamId !== 'coalition_of_light' &&
      state.teams[t.teamId] &&
      !t.separatedFromTeam
    ) {
      allies = state.teams[t.teamId].memberIds
        .map((id) => state.tributes[id])
        .filter(
          (m) =>
            m &&
            m.alive &&
            m.id !== t.id &&
            m.location === t.location &&
            !m.separatedFromTeam &&
            !m.currentSubgroupId
        );
    }
  }

  if (allies.length === 0) {
    return { bonus: 0, otherColors: [], hasWhiteAlly: false, hasBlueGreenSynergy: false };
  }

  const myColor = t.lanternColor && t.lanternColor !== 'Black' ? t.lanternColor : undefined;
  const otherColorSet = new Set<string>();
  let hasWhiteAlly = false;
  let hasBlueGreenSynergy = false;

  for (const ally of allies) {
    if (ally.isBlackLantern || ally.isBlackLanternMinion || ally.lanternColor === 'Black') continue;
    const allyColors: string[] = [];
    if (ally.lanternColor && ally.lanternColor !== 'Black') allyColors.push(ally.lanternColor);
    const sec = extractRegularLanternColor(ally.secondaryPowerName ?? ally.secondaryPowerCategory);
    if (sec) allyColors.push(sec);

    for (const c of allyColors) {
      if (c === 'White') {
        hasWhiteAlly = true;
        if (myColor !== 'White') otherColorSet.add('White');
      } else if (c !== myColor) {
        otherColorSet.add(c);
      }
      if (
        (hasLanternColor(t, 'Green') && c === 'Blue') ||
        (hasLanternColor(t, 'Blue') && c === 'Green')
      ) {
        hasBlueGreenSynergy = true;
      }
    }
  }

  const otherColors = Array.from(otherColorSet);
  if (otherColors.length === 0 && !hasWhiteAlly) {
    return { bonus: 0, otherColors: [], hasWhiteAlly: false, hasBlueGreenSynergy: false };
  }

  let bonus = 0;
  if (hasWhiteAlly) {
    bonus = 2.15;
  } else if (otherColors.length >= 2) {
    bonus = 1.75;
  } else {
    bonus = 1.25;
  }
  if (hasBlueGreenSynergy) {
    bonus += 0.35;
  }

  return { bonus, otherColors, hasWhiteAlly, hasBlueGreenSynergy };
}

type BlackLanternRecord = NonNullable<
  NonNullable<EngineState['comicWorldState']>['blackLanterns']
>[number];

function computeBlackLanternCombatScore(
  state: EngineState,
  bl: BlackLanternRecord,
  opponent: TributeState | null,
  isNight: boolean
): number {
  const blTrib = state.tributes[bl.tributeId];
  const baseStat = blTrib
    ? Math.max(blTrib.initialStr ?? blTrib.str ?? 2, blTrib.initialDex ?? blTrib.dex ?? 2)
    : 2;
  const relBonus = opponent && bl.targetIds.includes(opponent.id) ? 0.75 : 0;
  const nightBonus = isNight ? 0.30 : 0;
  return Math.max(3.2, baseStat + 1.05 + bl.powerLevel * 0.45 + relBonus + nightBonus);
}

/**
 * Resolves a real, full regular combat clash between a living Coalition hunting group
 * and a paired Black Lantern pack (1v1 duels + outnumbered bouts + Wave 2 pile-on).
 * Black Lanterns are NEVER passively driven away—every pairing resolves through genuine combat exchanges!
 */
function resolveBlackLanternRegularFight(params: {
  state: EngineState;
  sector: LocationId;
  livingGroup: TributeState[];
  fullHuntingGroup: TributeState[];
  blPack: BlackLanternRecord[];
  isNight: boolean;
  phaseTag: string;
  rng: () => number;
  makeEntryId: () => string;
  killFn: (victim: TributeState, cause: string, logs?: LogEntry[]) => void;
  logs: LogEntry[];
  contextLabel: 'sector_hunt' | 'nekron_guard';
}): {
  survivingLiving: TributeState[];
  survivingBLs: BlackLanternRecord[];
  destroyedBLs: BlackLanternRecord[];
  killedLiving: TributeState[];
} {
  const {
    state,
    sector,
    livingGroup,
    fullHuntingGroup,
    blPack,
    isNight,
    phaseTag,
    rng,
    makeEntryId,
    killFn,
    logs,
    contextLabel,
  } = params;
  const theme = getArenaTheme(state.config.arenaThemeId);
  const locLabel = theme.locationLabels[sector];
  const critLimit = Math.max(1, state.config.criticalInjuryLimit ?? 3);

  const destroyedBLs: BlackLanternRecord[] = [];
  const killedLiving: TributeState[] = [];

  const getLivingScore = (t: TributeState) => {
    const autoMC = getLanternHuntingGroupMultiCorpsInfo(state, t).bonus;
    const groupMC = getLanternHuntingGroupMultiCorpsInfo(state, t, fullHuntingGroup);
    const mcDelta = Math.max(0, groupMC.bonus - autoMC);
    const whiteEdge = hasLanternColor(t, 'White') ? 3.5 : 0;
    return {
      score: getCombatScore(t) + mcDelta + whiteEdge,
      groupMC,
      hasWhite: hasLanternColor(t, 'White'),
    };
  };

  const destroyBL = (bl: BlackLanternRecord, slayers: TributeState[], viaMultiCorps: boolean, viaWhite: boolean) => {
    if (!bl.alive) return;
    bl.alive = false;
    bl.hp = 0;
    destroyedBLs.push(bl);
    const slayerNames = slayers.map((s) => s.name).join(' and ');
    const method = viaWhite
      ? 'blinding White Life-Light'
      : viaMultiCorps
      ? 'multi-Corps Spectrum resonance'
      : `${slayers[0]?.lanternColor ?? 'Lantern'} hard-light fire`;
    const blTrib = state.tributes[bl.tributeId];
    if (blTrib) {
      blTrib.blackLanternDestroyedCause = `shattered in ${locLabel} by ${slayerNames} using ${method}`;
      blTrib.blackLanternDestroyedWhen = phaseTag;
      recordLanternCorpsLeave(state, blTrib, 'Black', 'Shattered in combat', phaseTag);
    }
    for (const s of slayers) {
      if (s.alive) {
        s.spotlightPopularityBonus = (s.spotlightPopularityBonus ?? 0) + 1.5;
        creditSpecialKill(s, 'Black Lantern', 1);
      }
    }
  };

  const applyBLWoundOrKill = (
    bl: BlackLanternRecord,
    victim: TributeState,
    lethal: boolean,
    outnumberedBLs: BlackLanternRecord[]
  ) => {
    if (!victim.alive) return;
    const blOrig = state.tributes[bl.tributeId];
    const packHelperText =
      outnumberedBLs.length > 1
        ? ` alongside ${outnumberedBLs
            .filter((o) => o.tributeId !== bl.tributeId)
            .map((o) => o.name)
            .join(' and ')}`
        : '';
    if (lethal) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: sector,
        text: `BLACK RING HARVEST! Fighting tooth and nail in ${locLabel}, Black Lantern ${bl.name}${packHelperText} overpowers ${victim.name}, punching straight through ${getPronouns(victim).poss} guard and tearing the light from ${getPronouns(victim).poss} chest!`,
        involvedIds: [victim.id, ...outnumberedBLs.map((o) => o.tributeId)],
        blackLanternIds: outnumberedBLs.map((o) => o.tributeId),
      });
      killFn(victim, `slain in combat by Black Lantern ${bl.name} during the Blackest Night`);
      if (!victim.alive) {
        killedLiving.push(victim);
        bl.kills += 1;
        bl.killedNames.push(victim.name);
        if (blOrig) blOrig.blackLanternKills = (blOrig.blackLanternKills ?? 0) + 1;
      }
      return;
    }

    const bodyParts: Array<'left arm' | 'right arm' | 'left leg' | 'right leg' | 'stomach'> = [
      'left arm',
      'right arm',
      'left leg',
      'right leg',
      'stomach',
    ];
    const bp = bodyParts[Math.floor(rng() * bodyParts.length)];
    victim.criticalInjuries.push({
      id: makeEntryId(),
      kind: 'wound',
      bodyPart: bp,
      woundType: 'necrotic black-ring laceration',
      isBlunt: false,
      isBandaged: false,
      halfDaysUnbandaged: 0,
      daysRemaining: 2,
      causedByName: `Black Lantern ${bl.name}`,
    });

    if (victim.criticalInjuries.length >= critLimit) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: sector,
        text: `FATAL NECROTIC STRIKE! Black Lantern ${bl.name}${packHelperText} slashes ${victim.name} across the ${bp} in ${locLabel}—the catastrophic wound overwhelms ${victim.name}’s ring shield and claims ${getPronouns(victim).poss} life!`,
        involvedIds: [victim.id, ...outnumberedBLs.map((o) => o.tributeId)],
        blackLanternIds: outnumberedBLs.map((o) => o.tributeId),
      });
      killFn(victim, `slain in combat by Black Lantern ${bl.name} during the Blackest Night`);
      if (!victim.alive) {
        killedLiving.push(victim);
        bl.kills += 1;
        bl.killedNames.push(victim.name);
        if (blOrig) blOrig.blackLanternKills = (blOrig.blackLanternKills ?? 0) + 1;
      }
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: sector,
        text: `Black Lantern ${bl.name}${packHelperText} rips a deep necrotic gash across ${victim.name}’s ${bp} in ${locLabel} as the melee rages on!`,
        involvedIds: [victim.id, ...outnumberedBLs.map((o) => o.tributeId)],
        blackLanternIds: outnumberedBLs.map((o) => o.tributeId),
      });
      enforceAllCriticalInjuryIncapacitations(state, logs, phaseTag, [victim.id]);
    }
  };

  // Opening clash callout
  const initLivingNames = livingGroup.map((d) => d.name).join(', ');
  const initBLNames = blPack.map((b) => b.name).join(', ');
  const distinctGroupColors = new Set<string>();
  for (const m of fullHuntingGroup) {
    if (!m.alive || m.isBlackLantern || m.lanternColor === 'Black') continue;
    if (m.lanternColor) distinctGroupColors.add(m.lanternColor);
    const sec = extractRegularLanternColor(m.secondaryPowerName ?? m.secondaryPowerCategory);
    if (sec) distinctGroupColors.add(sec);
  }
  const hasGroupMultiCorps = distinctGroupColors.size >= 2 || distinctGroupColors.has('White');
  if (contextLabel === 'sector_hunt') {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: sector,
      text: `BLACK LANTERN CLASH! In ${locLabel}, ${initLivingNames} collide head-on with Black Lanterns ${initBLNames}${hasGroupMultiCorps ? `—multi-Corps Spectrum resonance (${Array.from(distinctGroupColors).join('/')}) surging through the hunting group!` : '!'}`,
      involvedIds: [...livingGroup.map((d) => d.id), ...blPack.map((b) => b.tributeId)],
      blackLanternIds: blPack.map((b) => b.tributeId),
    });
  }

  // Run 1 decisive regular-combat wave with up to 2 exchanges per paired bout (no passive retreat/driven away!)
  for (let wave = 0; wave < 1; wave++) {
    const activeLiving = livingGroup.filter((t) => t.alive);
    const activeBLs = blPack.filter((b) => b.alive);
    if (activeLiving.length === 0 || activeBLs.length === 0) break;

    const shuffledLiving = [...activeLiving].sort(() => rng() - 0.5);
    const shuffledBLs = [...activeBLs].sort(() => rng() - 0.5);

    // Pair combatants into 1v1 and outnumbered bouts (exact mirror of regular team-vs-team combat!)
    const bouts: Array<{ living: TributeState[]; bls: BlackLanternRecord[] }> = [];
    if (shuffledLiving.length >= shuffledBLs.length) {
      for (let i = 0; i < shuffledBLs.length; i++) {
        bouts.push({ living: [shuffledLiving[i]], bls: [shuffledBLs[i]] });
      }
      for (let i = shuffledBLs.length; i < shuffledLiving.length; i++) {
        bouts[i % bouts.length].living.push(shuffledLiving[i]);
      }
    } else {
      for (let i = 0; i < shuffledLiving.length; i++) {
        bouts.push({ living: [shuffledLiving[i]], bls: [shuffledBLs[i]] });
      }
      for (let i = shuffledLiving.length; i < shuffledBLs.length; i++) {
        bouts[i % bouts.length].bls.push(shuffledBLs[i]);
      }
    }

    for (const bout of bouts) {
      // Each paired bout runs up to 2 decisive exchanges until one side in the bout falls!
      for (let round = 0; round < 2; round++) {
        const curLiving = bout.living.filter((t) => t.alive);
        const curBLs = bout.bls.filter((b) => b.alive);
        if (curLiving.length === 0 || curBLs.length === 0) break;

        const fighterIdx = Math.floor(rng() * curLiving.length);
        const blIdx = Math.floor(rng() * curBLs.length);
        const fighter = curLiving[fighterIdx];
        const bl = curBLs[blIdx];

        const livingInfoList = curLiving.map((m) => getLivingScore(m));
        const fighterInfo = livingInfoList[fighterIdx];
        const livingAllyBonus =
          curLiving.length > 1
            ? (livingInfoList.reduce((s, x) => s + x.score, 0) - fighterInfo.score) /
              curLiving.length
            : 0;
        const totalLivingScore = fighterInfo.score + livingAllyBonus;

        const blScores = curBLs.map((b) => computeBlackLanternCombatScore(state, b, fighter, isNight));
        const blAllyBonus =
          curBLs.length > 1
            ? (blScores.reduce((s, x) => s + x, 0) - blScores[blIdx]) / curBLs.length
            : 0;
        // Uncapped swarm advantage when Black Lanterns heavily outnumber living targets (3v1, 5v1, 15v1)!
        const blOutnumberDelta = Math.max(0, curBLs.length - curLiving.length);
        const blSwarmBonus =
          blOutnumberDelta >= 2
            ? (blOutnumberDelta - 1) * 0.58 + Math.max(0, blOutnumberDelta - 3) * 0.25
            : 0;
        const totalBLScore = blScores[blIdx] + blAllyBonus + blSwarmBonus;

        const diff = totalLivingScore - totalBLScore;
        const livingWinsRound = rng() < getWinProbability(diff);
        const winnerDiff = livingWinsRound ? diff : -diff;
        const woundProb = getWoundProbability(winnerDiff);

        if (livingWinsRound) {
          const hasMultiCorpsBuff =
            fighterInfo.groupMC.bonus > 0 || fighterInfo.groupMC.hasWhiteAlly;
          let dmg = 1;
          if (fighterInfo.hasWhite || hasMultiCorpsBuff || winnerDiff >= 2.2 || curLiving.length >= 2) {
            dmg = 2;
          }

          bl.hp = Math.max(0, bl.hp - dmg);
          if (bl.hp <= 0) {
            destroyBL(bl, curLiving, hasMultiCorpsBuff, fighterInfo.hasWhite);
            const slayerPhrase =
              curLiving.length > 1 ? curLiving.map((m) => m.name).join(' and ') : fighter.name;
            const synergyNote = fighterInfo.hasWhite
              ? ' with blinding White Life-Light'
              : hasMultiCorpsBuff
              ? `—empowered by ${fighterInfo.groupMC.otherColors.join('/')} allies in ${getPronouns(fighter).poss} hunting group`
              : ` with a piercing ${fighter.lanternColor ?? 'Lantern'} ring blast`;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: sector,
              text: `BLACK LANTERN SHATTERED! ${slayerPhrase} overwhelm${curLiving.length > 1 ? '' : 's'} Black Lantern ${bl.name} in ${locLabel}${synergyNote}, blasting the undead revenant to ash!`,
              involvedIds: [...curLiving.map((m) => m.id), bl.tributeId],
              blackLanternIds: [bl.tributeId],
            });
            // On a close victory, the Black Lantern can still land a parting necrotic wound!
            if (woundProb > 0 && rng() < woundProb * 0.52 && fighter.alive) {
              applyBLWoundOrKill(bl, fighter, false, [bl]);
            }
          } else if (woundProb > 0 && rng() < woundProb * 0.35 && fighter.alive) {
            // Fierce close exchange: BL survives the hit and slices back before the next round
            applyBLWoundOrKill(bl, fighter, false, curBLs);
          }
        } else {
          // Black Lantern wins the exchange!
          const woundSurviveScale =
            fighter.criticalInjuries.length >= 2 ? 0.30 : fighter.criticalInjuries.length === 1 ? 0.78 : 1.25;
          const survivesWounded = woundProb > 0 && rng() < Math.min(0.50, woundProb * woundSurviveScale);
          if (!survivesWounded) {
            applyBLWoundOrKill(bl, fighter, true, curBLs);
          } else {
            applyBLWoundOrKill(bl, fighter, false, curBLs);
          }
        }
      }
    }
  }

  return {
    survivingLiving: livingGroup.filter((t) => t.alive),
    survivingBLs: blPack.filter((b) => b.alive),
    destroyedBLs,
    killedLiving,
  };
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
    locationId: attacker.location,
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

  // 0. Green Lantern Spectrum Synergies (Blue Hope supercharging Green Willpower — never for Black Lanterns!)
  if (universe === 'green_lantern') {
    const blueL = living.find(
      (a) =>
        !isBlackLanternTribute(a) &&
        (a.lanternColor === 'Blue' || /Blue Lantern/i.test(a.secondaryPowerName ?? ''))
    );
    const greenL = living.find(
      (a) =>
        a.id !== blueL?.id &&
        !isBlackLanternTribute(a) &&
        (a.lanternColor === 'Green' || /Green Lantern/i.test(a.secondaryPowerName ?? ''))
    );
    if (blueL && greenL) {
      return {
        bonus: 2.0,
        logText: `SPECTRUM OVERCHARGE — HOPE & WILL! ${blueL.name}’s sapphire Hope light supercharges ${greenL.name}’s Green Ring to 200%, unleashing a colossal emerald barrage at ${targetName} (+2.0 combo)!`,
        involvedIds: [blueL.id, greenL.id],
      };
    }
  }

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

  // 6. Matching Faction Coalition Finisher (Green Lantern uses each fighter's ACTUAL current ring color!)
  if (universe === 'green_lantern') {
    const getCurRingColor = (t: TributeState): string =>
      isBlackLanternTribute(t) ? 'Black' : t.lanternColor || 'Green';
    const blackDuo = living.filter((a) => isBlackLanternTribute(a));
    if (blackDuo.length >= 2) {
      return {
        bonus: 1.0,
        logText: `BLACK LANTERN ONSLAUGHT! ${blackDuo[0].name} and ${blackDuo[1].name} unleash a chilling twin Black Lantern necrotic assault on ${targetName} (+1.0 synergy)!`,
        involvedIds: [blackDuo[0].id, blackDuo[1].id],
      };
    }
    const nonBlackHeroes = living.filter(
      (a) => !isBlackLanternTribute(a) && a.comicAlignment === 'hero'
    );
    if (nonBlackHeroes.length >= 2) {
      const a = nonBlackHeroes[0];
      const b = nonBlackHeroes[1];
      const cA = getCurRingColor(a);
      const cB = getCurRingColor(b);
      const logText =
        cA === cB
          ? `HEROIC TEAM-UP! ${a.name} and ${b.name} execute a synchronized twin ${cA} Lantern tandem strike against ${targetName} (+1.0 synergy)!`
          : `HEROIC TEAM-UP! ${a.name} and ${b.name} combine their ${cA} and ${cB} Lantern powers in a synchronized tandem strike against ${targetName} (+1.0 synergy)!`;
      return {
        bonus: 1.0,
        logText,
        involvedIds: [a.id, b.id],
      };
    }
    const glVillains = living.filter(
      (a) => isBlackLanternTribute(a) || a.comicAlignment === 'villain'
    );
    if (glVillains.length >= 2) {
      const a = glVillains[0];
      const b = glVillains[1];
      const cA = getCurRingColor(a);
      const cB = getCurRingColor(b);
      const logText =
        cA === 'Black' && cB === 'Black'
          ? `BLACK LANTERN ONSLAUGHT! ${a.name} and ${b.name} unleash a chilling twin Black Lantern necrotic assault on ${targetName} (+1.0 synergy)!`
          : cA === cB
          ? `VILLAINOUS CROSSFIRE! ${a.name} and ${b.name} unleash a ruthless twin ${cA} Lantern ambush on ${targetName} (+1.0 synergy)!`
          : `VILLAINOUS CROSSFIRE! ${a.name} and ${b.name} combine their ${cA} and ${cB} Lantern powers in a ruthless ambush on ${targetName} (+1.0 synergy)!`;
      return {
        bonus: 1.0,
        logText,
        involvedIds: [a.id, b.id],
      };
    }
    return null;
  }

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

  // Green Lantern: Ring Charge combat drain & Spectrum Counter-Wheel after-effects
  if (universe === 'green_lantern') {
    const world = ensureComicWorldState(state);
    const lockdownMult = world.lanternDecree?.id === 'manhunter_lockdown' ? 1.6 : 1;
    for (const fighter of [tA, tB]) {
      if (!fighter.alive) continue;
      if (fighter.ringCharge === undefined) fighter.ringCharge = 100;
      const drain = Math.round((10 + Math.random() * 8) * lockdownMult);
      fighter.ringCharge = Math.max(0, fighter.ringCharge - drain);
    }
    // Orange (Avarice) charge siphon vs non-Blue rings
    const applyOrangeSiphon = (orange: TributeState, foe: TributeState) => {
      if (orange.alive && hasLanternColor(orange, 'Orange') && !hasLanternColor(foe, 'Blue')) {
        const stolen = Math.min(20, foe.ringCharge ?? 0);
        if (stolen > 0) {
          foe.ringCharge = Math.max(0, (foe.ringCharge ?? 0) - stolen);
          orange.ringCharge = Math.min(120, (orange.ringCharge ?? 0) + stolen);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: orange.location,
            text: `AVARICE SIPHON! ${orange.name}’s Orange Ring greedily drains ${stolen}% charge straight out of ${foe.name}’s ring!`,
            involvedIds: [orange.id, foe.id],
          });
        }
      }
    };
    applyOrangeSiphon(tA, tB);
    applyOrangeSiphon(tB, tA);

    // Blue (Hope) drains Yellow (Fear) ring battery on contact
    const applyBlueDrain = (blue: TributeState, yellow: TributeState) => {
      if (blue.alive && yellow.alive && hasLanternColor(blue, 'Blue') && hasLanternColor(yellow, 'Yellow')) {
        yellow.ringCharge = Math.max(0, (yellow.ringCharge ?? 100) - 20);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: blue.location,
          text: `HOPE EXTINGUISHES FEAR! ${blue.name}’s serene Blue Light saps 20% charge from ${yellow.name}’s Yellow Fear Ring (down to ${yellow.ringCharge}%)!`,
          involvedIds: [blue.id, yellow.id],
        });
      }
    };
    applyBlueDrain(tA, tB);
    applyBlueDrain(tB, tA);

    // Indigo (Compassion) temporarily compels surviving Villains into merciful pacification
    const applyIndigoCompassion = (indigo: TributeState, foe: TributeState) => {
      if (
        indigo.alive &&
        foe.alive &&
        hasLanternColor(indigo, 'Indigo') &&
        foe.comicAlignment === 'villain' &&
        (foe.compassionPacifiedTurns ?? 0) <= 0 &&
        Math.random() < 0.28
      ) {
        foe.compassionPacifiedTurns = 2;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: indigo.location,
          text: `NOK — INDIGO COMPASSION! ${indigo.name}’s Indigo Light floods ${foe.name}’s mind with overwhelming empathy, temporarily dulling ${foe.name}’s ruthless fury (−1.0 aggression for 2 phases)!`,
          involvedIds: [indigo.id, foe.id],
        });
      }
    };
    applyIndigoCompassion(tA, tB);
    applyIndigoCompassion(tB, tA);

    // Green Lantern "Overcome Great Fear" Willpower Surge after surviving a clash with Yellow Fear!
    const applyGreenOvercomeFear = (green: TributeState, yellow: TributeState) => {
      if (
        green.alive &&
        hasLanternColor(green, 'Green') &&
        hasLanternColor(yellow, 'Yellow') &&
        (green.willpowerSurgeTurns ?? 0) <= 0
      ) {
        green.willpowerSurgeTurns = 2;
        green.ringCharge = Math.min(100, (green.ringCharge ?? 80) + 15);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: green.location,
          text: `OVERCOME GREAT FEAR! Standing unbroken against ${yellow.name}’s Sinestro Fear constructs, ${green.name}’s Emerald Willpower flares brightly (+15% ring charge & +1.5 Willpower Surge for 2 phases)!`,
          involvedIds: [green.id, yellow.id],
        });
      }
    };
    applyGreenOvercomeFear(tA, tB);
    applyGreenOvercomeFear(tB, tA);
  }

  const areAlliedOrBound =
    (tA.teamId !== null && tA.teamId === tB.teamId) ||
    (tA.isBlackLanternMinion && tA.blackLanternMasterId === tB.id) ||
    (tB.isBlackLanternMinion && tB.blackLanternMasterId === tA.id);
  if (areAlliedOrBound || tA.isBlackLanternMinion || tB.isBlackLanternMinion) {
    return;
  }

  if (!tA.comicClashCounts) tA.comicClashCounts = {};
  if (!tB.comicClashCounts) tB.comicClashCounts = {};
  tA.comicClashCounts[tB.id] = (tA.comicClashCounts[tB.id] ?? 0) + 1;
  tB.comicClashCounts[tA.id] = (tB.comicClashCounts[tA.id] ?? 0) + 1;

  // If already Arch-Nemeses, announce the rematch if both are alive
  if (tA.archNemesisId === tB.id && tA.alive && tB.alive) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: tA.location,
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
      locationId: tA.location,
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
  const isFinalBattle = Boolean(state.finalEventOccurred || state.inFinalePhase);
  const prevLocation = victim.location;
  if (!isFinalBattle) {
    const otherLocs = OUTER_LOCATIONS.filter((l) => l !== victim.location);
    if (otherLocs.length > 0) {
      victim.location = otherLocs[Math.floor(Math.random() * otherLocs.length)];
    }
    if (victim.location !== prevLocation) {
      victim.teleportedAwayThisAction = true;
    }
  }
  const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
  const p = getPronouns(victim);

  if (def.id === 'cosmic_cube') {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      locationId: prevLocation,
      text: isFinalBattle
        ? `COSMIC CUBE REALITY WARP! Faced with a fatal blow, ${victim.name} shatters space around ${p.refl} with the Cosmic Cube and rematerializes across ${locName} out of immediate reach!`
        : `COSMIC CUBE REALITY WARP! Faced with a fatal blow, ${victim.name} shatters space around ${p.refl} with the Cosmic Cube and materializes alive in ${locName}!`,
      involvedIds: [victim.id],
    });
  } else if (def.id === 'phoenix_shard') {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      locationId: prevLocation,
      text: isFinalBattle
        ? `PHOENIX REBIRTH! Engulfed in blinding cosmic fire, ${victim.name} rises from the ashes via the Phoenix Force Ember Shard and streaks across ${locName} to rejoin the fray!`
        : `PHOENIX REBIRTH! Engulfed in blinding cosmic fire, ${victim.name} rises from the ashes via the Phoenix Force Ember Shard and streaks across the sky to ${locName}!`,
      involvedIds: [victim.id],
    });
  } else if (def.id === 'iron_spider_harness') {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      locationId: prevLocation,
      text: isFinalBattle
        ? `IRON SPIDER EMERGENCY EJECT! Four titanium Stark waldoes lock down to deflect the lethal strike and catapult ${victim.name} across ${locName} clear of the blow!`
        : `IRON SPIDER EMERGENCY EJECT! Four titanium Stark waldoes lock down to deflect the lethal strike and catapult ${victim.name} safely across the rooftops into ${locName}!`,
      involvedIds: [victim.id],
    });
  } else if (def.id === 'blue_battery_core') {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      locationId: prevLocation,
      text: isFinalBattle
        ? `BLUE HOPE AEGIS! Radiant sapphire light erupts from ${victim.name}’s Blue Power Battery Core, shattering the lethal blow and whisking ${p.obj} alive to the far side of ${locName}!`
        : `BLUE HOPE AEGIS! Radiant sapphire light erupts from ${victim.name}’s Blue Power Battery Core, shattering the lethal blow and whisking ${p.obj} alive to ${locName}!`,
      involvedIds: [victim.id],
    });
  } else if (def.id === 'lazarus_vial') {
    const warpSummary = applyLazarusPersonalityWarp(victim);
    // Shattering the vial consumes it permanently so it cannot infinitely transfer & save
    victim.comicArtifactId = null;
    victim.comicArtifactName = null;
    victim.comicArtifactDesc = null;
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      locationId: prevLocation,
      text: isFinalBattle
        ? `LAZARUS ELIXIR EMERGENCY SAVE! Crushing Ra’s al Ghul’s Lazarus Pit Vial just before the strike turns fatal, ${victim.name} seals the mortal wound in a flash of emerald vapor and scrambles across ${locName}—though the volatile elixir warps ${p.poss} mind and temperament (${warpSummary})!`
        : `LAZARUS ELIXIR EMERGENCY SAVE! Crushing Ra’s al Ghul’s Lazarus Pit Vial just before the strike turns fatal, ${victim.name} seals the mortal wound in a flash of emerald vapor and escapes to ${locName}—though the volatile elixir warps ${p.poss} mind and temperament (${warpSummary})!`,
      involvedIds: [victim.id],
    });
  } else {
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      locationId: prevLocation,
      text: isFinalBattle
        ? `MOTHER BOX BOOM TUBE! A blinding Apokoliptian Boom Tube snaps open beneath ${victim.name}, whisking ${p.obj} clear of a fatal strike to the far side of ${locName}!`
        : `MOTHER BOX BOOM TUBE! A blinding Apokoliptian Boom Tube snaps open beneath ${victim.name}, whisking ${p.obj} clear of a fatal strike to ${locName}!`,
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
      locationId: victim.location,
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
        locationId: victim.location,
        text: `SINISTER SIX TRIUMPH! ${killer.name} brings down the syndicate’s sworn target ${victim.name}, shattering their heroic reign over New York!`,
        involvedIds: [killer.id, victim.id],
      });
    }
    world.sinisterSixTargetId = null;
    world.sinisterSixMemberIds = [];
    world.sinisterSixCooldownUntilDay = state.dayNumber + 3;
    world.webWarriorsRallyActive = false;
    for (const id of state.tributeOrder) {
      const m = state.tributes[id];
      if (m) {
        m.sinisterSixTargetId = null;
        m.webWarriorsRallyActive = false;
      }
    }
  }

  // Batman: Underworld Bounty Payout when marked target is eliminated or captured!
  if (universe === 'batman' && world.gothamBounty?.active && world.gothamBounty.targetId === victim.id) {
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    if (killer && killer.alive && killer.id !== victim.id) {
      let payoutDesc = 'a black-market WayneTech / Penguin supply cache (+1.25 combat focus & healed wounds)';
      if ((killer.powerLevel ?? 0) < 12) {
        killer.powerLevel = Math.min(12, (killer.powerLevel ?? 0) + 1);
        payoutDesc = `a black-market syndicate upgrade (+1 Power Lv → Lv ${killer.powerLevel} & +1.25 prep focus)`;
      } else if (killer.criticalInjuries.length > 0) {
        killer.criticalInjuries.pop();
      }
      killer.gothamPrepBoostTurns = Math.max(killer.gothamPrepBoostTurns ?? 0, 3);
      killer.spotlightPopularityBonus = (killer.spotlightPopularityBonus ?? 0) + 3;
      killer.hunger = Math.max(0, killer.hunger - 2);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: victim.location,
        text: `UNDERWORLD BOUNTY CLAIMED!! Taking down marked target ${victim.name} in ${locName}, ${killer.name} cashes in ${world.gothamBounty.postedByName}’s Gotham contract for ${payoutDesc}!`,
        involvedIds: [killer.id, victim.id],
      });
    }
    world.gothamBounty = null;
    for (const id of state.tributeOrder) {
      const m = state.tributes[id];
      if (m) m.gothamBountyTargetId = null;
    }
  }

  victim.carryingBodyForLazarusId = null;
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
    if (t.carryingBodyForLazarusId === victim.id) {
      t.carryingBodyForLazarusId = null;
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
            locationId: victim.location,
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
            locationId: victim.location,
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
          locationId: victim.location,
          text: `${def.name} falls unclaimed onto the ground in ${locName}, radiating power for any tribute bold enough to seize it!`,
          involvedIds: [victim.id],
        });
      }
    }
  }

  // Green Lantern: Clear Emotional Entity host if host died, Probabilistic Ring Succession, & Blackest Night Meter
  if (universe === 'green_lantern') {
    if (victim.emotionalEntityName) {
      const entityName = victim.emotionalEntityName;
      victim.emotionalEntityName = null;
      victim.emotionalEntityColor = null;
      victim.emotionalEntityTurns = 0;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: victim.location,
        text: `ENTITY UNBOUND! With ${victim.name}’s fall, ${entityName} erupts in blinding spectrum fire and streaks back toward the Oan Central Battery!`,
        involvedIds: [victim.id],
      });
    }

    // Orange Lantern (Avarice) Greed Hoarding: ensnare slain foe as an Orange Construct Phantom (+1.5 combat for 3 phases)!
    if (killer && killer.alive && hasLanternColor(killer, 'Orange') && killer.id !== victim.id) {
      killer.orangePhantomName = victim.name;
      killer.orangePhantomTurns = 3;
      killer.ringCharge = Math.min(120, (killer.ringCharge ?? 80) + 15);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: killer.location,
        text: `“MINE!!” Consuming fallen ${victim.name}’s fading spark, ${killer.name}’s Orange Ring projects an Orange Construct Phantom of ${victim.name} to fight at ${getPronouns(killer).poss} side (+1.5 combat for 3 phases)!`,
        involvedIds: [killer.id, victim.id],
      });
    }

    const livingNow = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);
    const phaseTag = `${state.isNightPhase ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;
    const theme = getArenaTheme(state.config.arenaThemeId);

    // Track Black Lantern kills when a Black Lantern Battery Bearer or Minion scores a combat kill
    if (killer && killer.isBlackLantern && killer.id !== victim.id) {
      killer.blackLanternKills = (killer.blackLanternKills ?? 0) + 1;
    }

    // Capture Black Lantern status BEFORE clearing so a destroyed Black Lantern Minion or Battery Bearer
    // is never immediately reanimated in the same death handler, and so the slayer is properly credited.
    const wasBlackLanternMinion = Boolean(victim.isBlackLanternMinion);
    const wasBatteryBearer = Boolean(victim.hasBlackPowerBattery);

    if (killer && killer.id !== victim.id) {
      if (wasBatteryBearer) {
        creditSpecialKill(killer, 'Black Lantern Master', 1);
      } else if (wasBlackLanternMinion) {
        creditSpecialKill(killer, 'Black Lantern Minion', 1);
      }
    }

    // Track separate cause of destruction AS a Black Lantern if a Black Power Battery Bearer or Black Lantern Minion falls in combat/hazards
    if (wasBatteryBearer || wasBlackLanternMinion) {
      const blCause =
        victim.causeOfDeath ??
        (killer ? `destroyed by ${killer.name}` : 'destroyed in the arena');
      victim.blackLanternDestroyedCause = blCause;
      victim.blackLanternDestroyedWhen = phaseTag;
      if (wasBlackLanternMinion) {
        victim.isBlackLanternMinion = false;
        victim.blackLanternMasterId = null;
        victim.blackLanternMasterName = null;
        if (victim.preBlackLanternCauseOfDeath) {
          victim.causeOfDeath = victim.preBlackLanternCauseOfDeath;
        }
      }
    }

    // 1. Looting the Black Lantern Power Battery when the Battery Bearer falls!
    if (victim.hasBlackPowerBattery) {
      victim.hasBlackPowerBattery = false;
      const livingMinions = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((m) => m && m.alive && m.isBlackLanternMinion && m.blackLanternMasterId === victim.id);
      const validKiller = killer && killer.alive && killer.id !== victim.id ? killer : null;
      const blackestNightAllowed = state.config.greenLanternBlackestNightEnabled !== false;
      const killerTakesControl =
        blackestNightAllowed &&
        validKiller &&
        !validKiller.isBlackLanternMinion &&
        !validKiller.whiteLanternAscended &&
        validKiller.lanternColor !== 'White' &&
        (validKiller.morality === 'evil' ||
          (validKiller.morality === 'neutral' && Math.random() < 0.5));

      if (killerTakesControl && validKiller) {
        preservePreBlackLanternRing(validKiller);
        recordLanternCorpsLeave(state, validKiller, null, 'Seized the Black Power Battery', phaseTag);
        validKiller.hasBlackPowerBattery = true;
        validKiller.isBlackLantern = true;
        validKiller.becameBlackLanternWhen = validKiller.becameBlackLanternWhen ?? phaseTag;
        validKiller.blackLanternKills = validKiller.blackLanternKills ?? 0;
        validKiller.blackLanternDestroyedCause = null;
        validKiller.blackLanternDestroyedWhen = null;
        validKiller.lanternColor = 'Black';
        validKiller.comicAlignment = 'villain';
        validKiller.powerName = 'Black Lantern Power Battery';
        validKiller.powerCategory = 'Death Spectrum';
        validKiller.powerMechanicId = 'symbiote_hunger';
        validKiller.powerDescription =
          'Commands the Black Lantern Power Battery, raising slain foes and fallen allies as obedient Black Lantern Minions.';
        validKiller.secondaryPowerName = undefined;
        validKiller.secondaryPowerCategory = undefined;
        validKiller.secondaryPowerDescription = undefined;
        validKiller.secondaryPowerMechanicId = undefined;
        validKiller.powerLevel = Math.min(11, Math.max((validKiller.powerLevel ?? 6) + 2, 9));
        validKiller.ringCharge = 150;
        recordLanternCorpsJoin(state, validKiller, 'Black', 'black_revenant', phaseTag);
        if (livingMinions.length > 0) {
          for (const min of livingMinions) {
            min.blackLanternMasterId = validKiller.id;
            min.blackLanternMasterName = validKiller.name;
          }
          syncBlackLanternMinionTeams(state);
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: victim.location,
          text: `BLACK POWER BATTERY SEIZED!! Ripping the obsidian Black Lantern Power Battery from fallen ${victim.name}’s grasp, ${validKiller.name} binds ${getPronouns(validKiller).refl} to Death’s light${livingMinions.length > 0 ? `—commanding ${livingMinions.map((m) => m.name).join(', ')} straight onto ${validKiller.name}’s team` : ''}!`,
          involvedIds: [validKiller.id, victim.id, ...livingMinions.map((m) => m.id)],
          blackLanternIds: [validKiller.id, ...livingMinions.map((m) => m.id)],
        });
      } else {
        // Good killer (or White Lantern, or Neutral deciding not to use it, or hazard death) purifies the Battery & frees minions!
        const freedNames: string[] = [];
        const freedIds: string[] = [];
        const releaseReason = validKiller
          ? `released to the afterlife when ${validKiller.name} shattered the Black Power Battery`
          : `released to the afterlife when ${victim.name}’s Black Power Battery collapsed`;
        for (const min of livingMinions) {
          if (min.teamId && state.teams[min.teamId]) {
            state.teams[min.teamId].memberIds = state.teams[min.teamId].memberIds.filter((id) => id !== min.id);
          }
          min.alive = false;
          min.isBlackLanternMinion = false;
          min.blackLanternMasterId = null;
          min.blackLanternMasterName = null;
          min.teamId = null;
          min.blackLanternDestroyedCause = releaseReason;
          min.blackLanternDestroyedWhen = phaseTag;
          min.causeOfDeath = min.preBlackLanternCauseOfDeath ?? releaseReason;
          recordLanternCorpsLeave(state, min, 'Black', 'Black Power Battery purified', phaseTag);
          freedNames.push(min.name);
          freedIds.push(min.id);
          const deathRec = {
            tributeId: min.id,
            name: min.name,
            district: min.district,
            avatarUrl: min.avatarUrl,
            causeOfDeath: releaseReason,
            phaseLabel: phaseTag,
            order: state.deathLog.length + 1,
            location: min.location,
            criticalInjuries: [],
            killerId: validKiller ? validKiller.id : null,
            killerName: validKiller ? validKiller.name : null,
            witnessIds: validKiller ? [validKiller.id] : [],
          };
          state.deathsThisCycle.push(deathRec);
          state.deathLog.push(deathRec);
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: victim.location,
          text: validKiller
            ? `BLACK POWER BATTERY SHATTERED! Refusing to wield Death’s dark power, ${validKiller.name} smashes fallen ${victim.name}’s Black Lantern Power Battery—recalling every Black Ring into the void${freedNames.length > 0 ? ` and freeing ${freedNames.join(', ')} peacefully to the afterlife` : ''}!`
            : `BLACK POWER BATTERY EXTINGUISHED! With ${victim.name}’s fall, the Black Lantern Power Battery collapses into ash${freedNames.length > 0 ? `, freeing ${freedNames.join(', ')} to the afterlife` : ''}!`,
          involvedIds: [...(validKiller ? [validKiller.id] : []), victim.id, ...freedIds],
          diedIds: freedIds.length > 0 ? freedIds : undefined,
        });
      }
    }

    // 2. While Nekron is alive during Blackest Night: EVERY dying tribute is 100% guaranteed to rise as a Black Lantern!
    if (
      state.config.greenLanternBlackestNightEnabled !== false &&
      world.blackestNightActive &&
      world.nekronState?.alive
    ) {
      if (!world.blackLanterns) world.blackLanterns = [];
      const alreadyBL = world.blackLanterns.some((b) => b.tributeId === victim.id && b.alive);
      if (!alreadyBL) {
        preservePreBlackLanternRing(victim);
        recordLanternCorpsLeave(state, victim, null, 'Reanimated during Blackest Night', phaseTag);
        victim.isBlackLantern = true;
        victim.becameBlackLanternWhen = victim.becameBlackLanternWhen ?? phaseTag;
        victim.blackLanternKills = victim.blackLanternKills ?? 0;
        victim.blackLanternDestroyedCause = null;
        victim.blackLanternDestroyedWhen = null;
        victim.lanternColor = 'Black';
        victim.comicAlignment = 'villain';
        victim.powerMechanicId = 'symbiote_hunger';
        victim.secondaryPowerName = undefined;
        victim.secondaryPowerCategory = undefined;
        victim.secondaryPowerDescription = undefined;
        victim.secondaryPowerMechanicId = undefined;
        recordLanternCorpsJoin(state, victim, 'Black', 'black_revenant', phaseTag);
        world.blackLanterns.push(createBlackLanternFromDead(state, victim));
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: victim.location,
          text: `“${victim.name.toUpperCase()} OF DISTRICT ${victim.district} — RISE!” Drawn instantly by Nekron’s eclipse, a Black Power Ring slams onto fallen ${victim.name} in ${theme.locationLabels[victim.location]}, raising them into the Black Lantern Corps!`,
          involvedIds: [victim.id],
          blackLanternIds: [victim.id],
        });
      }
    } else if (
      state.config.greenLanternBlackestNightEnabled !== false &&
      !wasBlackLanternMinion &&
      !wasBatteryBearer
    ) {
      // 3. Post-Nekron Black Lantern Power Battery Bearer raises slain foes & dead teammates as Evil Black Lantern Minions!
      const activeBearer = livingNow.find((t) => t.hasBlackPowerBattery && t.id !== victim.id);
      if (activeBearer) {
        const killerIsBearerOrTeammate = Boolean(
          killer &&
            (killer.id === activeBearer.id ||
              (activeBearer.teamId !== null && killer.teamId === activeBearer.teamId))
        );
        const victimWasBearerTeammate = Boolean(
          activeBearer.teamId !== null &&
            (victim.teamId === activeBearer.teamId ||
              victim.teammateIdsAtDeath?.includes(activeBearer.id))
        );
        if (killerIsBearerOrTeammate || victimWasBearerTeammate) {
          // Raise victim as an Evil Black Lantern Minion bound to activeBearer!
          preservePreBlackLanternRing(victim);
          if (victim.causeOfDeath && !victim.preBlackLanternCauseOfDeath) {
            victim.preBlackLanternCauseOfDeath = victim.causeOfDeath;
          }
          recordLanternCorpsLeave(state, victim, null, `Raised as ${activeBearer.name}’s Black Lantern Minion`, phaseTag);
          victim.alive = true;
          victim.causeOfDeath = null;
          victim.criticalInjuries = [];
          victim.pendingCriticalDeath = false;
          victim.morality = 'evil';
          victim.comicAlignment = 'villain';
          victim.isBlackLantern = true;
          victim.isBlackLanternMinion = true;
          victim.blackLanternMasterId = activeBearer.id;
          victim.blackLanternMasterName = activeBearer.name;
          victim.becameBlackLanternWhen = victim.becameBlackLanternWhen ?? phaseTag;
          victim.blackLanternKills = victim.blackLanternKills ?? 0;
          victim.blackLanternDestroyedCause = null;
          victim.blackLanternDestroyedWhen = null;
          victim.lanternColor = 'Black';
          victim.powerName = 'Black Lantern Ring (Minion)';
          victim.powerCategory = 'Death Spectrum';
          victim.powerMechanicId = 'symbiote_hunger';
          victim.powerDescription = `Reanimated Black Lantern Minion bound unconditionally to ${activeBearer.name}’s Black Power Battery.`;
          victim.secondaryPowerName = undefined;
          victim.secondaryPowerCategory = undefined;
          victim.secondaryPowerDescription = undefined;
          victim.secondaryPowerMechanicId = undefined;
          victim.powerLevel = Math.max(5, Math.min(7, Math.round((victim.powerLevel ?? 5) * 0.9)));
          victim.ringCharge = 100;
          victim.location = activeBearer.location;
          recordLanternCorpsJoin(state, victim, 'Black', 'black_revenant', phaseTag);

          // Remove from deathsThisCycle so Fallen page only shows tributes permanently dead at cycle end
          const cycIdx = state.deathsThisCycle.findIndex((d) => d.tributeId === victim.id);
          if (cycIdx !== -1) state.deathsThisCycle.splice(cycIdx, 1);

          // Automatically place minion onto activeBearer's team (creating one if solo) & clear all hostilities
          syncBlackLanternMinionTeams(state);
          const newTeamMemberIds =
            activeBearer.teamId && state.teams[activeBearer.teamId]
              ? state.teams[activeBearer.teamId].memberIds
              : [activeBearer.id];
          clearHostilityBetweenTributeAndTeam(state, victim, newTeamMemberIds);

          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: activeBearer.location,
            text: `BLACK POWER BATTERY — “${victim.name.toUpperCase()}, RISE!” Channeling the Black Power Battery, ${activeBearer.name} forces a Black Power Ring onto fallen ${victim.name}—reanimating them as an obedient Evil Black Lantern Minion on ${activeBearer.name}’s team!`,
            involvedIds: [activeBearer.id, victim.id],
            blackLanternIds: [activeBearer.id, victim.id],
          });
        }
      }
    }

    // Killer Ring Claim & Emotional Spectrum Mastery (dual-wielding rings is rare; White & Black Lanterns NEVER dual-wield!)
    const victimRegularColors = getActivelyHeldRegularColors(victim);
    if (
      killer &&
      killer.alive &&
      killer.id !== victim.id &&
      victimRegularColors.length > 0 &&
      killer.lanternColor !== 'White' &&
      !killer.whiteLanternAscended &&
      !isBlackLanternTribute(killer)
    ) {
      const killerMastered = ensureMasteredLanternColors(killer);
      const unmasteredFromVictim = victimRegularColors.filter((c) => !killerMastered.includes(c));
      for (const stolenColor of unmasteredFromVictim) {
        const equippingSecondRing =
          !killer.secondaryPowerName && killer.lanternColor !== stolenColor && Math.random() < 0.10;
        if (equippingSecondRing) {
          killer.secondaryPowerName = `${stolenColor} Lantern Ring (Claimed)`;
          killer.secondaryPowerCategory = `${stolenColor} Spectrum`;
          killer.secondaryPowerDescription = `Claimed ${stolenColor} Lantern ring wielding dual-spectrum constructs (+1.5 synergy).`;
          killer.ringCharge = Math.max(killer.ringCharge ?? 100, 100);
          recordLanternCorpsJoin(state, killer, stolenColor, 'secondary', phaseTag);
        }
        attemptMasterLanternColor(
          state,
          killer,
          stolenColor,
          0.42,
          equippingSecondRing
            ? `claiming fallen ${victim.name}’s ${stolenColor} Ring as a second band`
            : `temporarily channeling fallen ${victim.name}’s ${stolenColor} Ring before letting it fly off`,
          [victim.id],
          logs,
          makeEntryId,
          Math.random,
          false
        );
      }
    }

    // Ring Succession ("Ring Seeks a New Bearer") — happens SOMETIMES (~28%), strictly for living-spectrum rings!
    const LIVING_SUCCESSION_COLORS = new Set(['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet']);
    if (
      !victim.alive &&
      victim.lanternColor &&
      LIVING_SUCCESSION_COLORS.has(victim.lanternColor) &&
      (victim.powerLevel ?? 0) >= 3 &&
      livingNow.length >= 2 &&
      Math.random() < 0.28
    ) {
      const succColor = victim.lanternColor as RegularLanternColor;
      const rookies = livingNow
        .filter(
          (t) =>
            (t.powerLevel ?? 0) <= 3 &&
            !t.secondaryPowerName &&
            t.lanternColor !== 'White' &&
            !t.whiteLanternAscended &&
            !isBlackLanternTribute(t)
        )
        .sort((a, b) => (a.powerLevel ?? 0) - (b.powerLevel ?? 0));
      const dualCandidates = livingNow
        .filter(
          (t) =>
            !t.secondaryPowerName &&
            t.lanternColor !== succColor &&
            t.lanternColor !== 'White' &&
            !t.whiteLanternAscended &&
            !isBlackLanternTribute(t)
        )
        .sort(() => Math.random() - 0.5);
      if (rookies.length > 0) {
        const heir = rookies[0];
        const prevName = heir.powerName ?? 'Rookie Ring';
        const prevColor = heir.lanternColor;
        const upgradedLv = Math.min(10, Math.max((heir.powerLevel ?? 0) + 2, Math.round((victim.powerLevel ?? 5) * 0.78)));
        if (prevColor && prevColor !== succColor) {
          recordLanternCorpsLeave(state, heir, prevColor, `Inherited ${succColor} Ring from ${victim.name}`, phaseTag);
        }
        heir.lanternColor = succColor;
        heir.powerName = `${succColor} Lantern Ring (Inherited)`;
        heir.powerLevel = upgradedLv;
        heir.ringCharge = 100;
        recordLanternCorpsJoin(state, heir, succColor, 'primary', phaseTag);
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: heir.location,
          text: `RING SUCCESSION! Slipping off fallen ${victim.name}’s hand, the ${succColor} Power Ring streaks across Oa to ${theme.locationLabels[heir.location]} and chooses underdog ${heir.name}—replacing ${prevName} and surging to Power Lv ${upgradedLv} (100% Charge)!`,
          involvedIds: [victim.id, heir.id],
        });
        attemptMasterLanternColor(
          state,
          heir,
          succColor,
          0.38,
          `bonding with ${victim.name}’s inherited ${succColor} Ring`,
          [victim.id],
          logs,
          makeEntryId,
          Math.random,
          false
        );
      } else if (dualCandidates.length > 0 && Math.random() < 0.14) {
        const heir = dualCandidates[0];
        heir.secondaryPowerName = `${succColor} Lantern Ring (Succession)`;
        heir.secondaryPowerCategory = `${succColor} Spectrum`;
        heir.secondaryPowerDescription = `Inherited ${succColor} Lantern ring wielding dual-spectrum constructs (+1.5 synergy).`;
        heir.ringCharge = Math.max(heir.ringCharge ?? 100, 100);
        recordLanternCorpsJoin(state, heir, succColor, 'secondary', phaseTag);
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: heir.location,
          text: `RING SUCCESSION — DUAL-RING BEARER! Seeking a worthy replacement for fallen ${victim.name}, the ${succColor} Power Ring streaks to ${theme.locationLabels[heir.location]} and locks onto ${heir.name}’s off-hand (+1.5 Dual-Spectrum synergy)!`,
          involvedIds: [victim.id, heir.id],
        });
        attemptMasterLanternColor(
          state,
          heir,
          succColor,
          0.38,
          `channeling ${victim.name}’s succession ${succColor} Ring`,
          [victim.id],
          logs,
          makeEntryId,
          Math.random,
          false
        );
      }
    }

    // Dynamic Blackest Night Meter consistently triggers at ~50% of roster dead across ALL roster sizes!
    if (
      state.config.greenLanternBlackestNightEnabled !== false &&
      !world.blackestNightTriggered &&
      !world.blackestNightPendingEvent &&
      !state.finalEventOccurred
    ) {
      const totalRoster = Math.max(8, state.tributeOrder.length);
      const targetDeaths = getBlackestNightTargetDeaths(totalRoster);
      world.blackestNightTargetDeaths = targetDeaths;
      const totalDead = state.tributeOrder.filter((id) => state.tributes[id] && !state.tributes[id].alive).length;
      const nextMeter = Math.min(100, Math.round((totalDead / targetDeaths) * 100));
      world.blackestNightMeter = nextMeter;
      if (totalDead >= targetDeaths && livingNow.length >= 2) {
        world.blackestNightPendingEvent = true;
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
  if (universe === 'batman') {
    if (/venom|bane/.test(pName)) return 'Venom pump tube severing maneuver';
    if (/fear|toxin|scarecrow/.test(pName)) return 'WayneTech rebreather & antidote dart';
    if (/clayface|mud/.test(pName)) return 'cryo-polymer molecular stabilizer';
    return 'a Batcomputer contingency protocol';
  }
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
  rawKillFn: (victim: TributeState, cause: string, targetLogs?: LogEntry[]) => void
): LogEntry[] {
  const universe = getComicUniverseForTheme(state.config.arenaThemeId);
  if (!universe) return [];

  const logs: LogEntry[] = [];
  const killFn = (victim: TributeState, cause: string) => rawKillFn(victim, cause, logs);
  const world = ensureComicWorldState(state);
  const theme = getArenaTheme(state.config.arenaThemeId);
  const comicPhaseLabel = `${isNight ? 'Night' : 'Day'} ${state.dayNumber}`;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  if (living.length === 0 || (living.length <= 1 && !world.blackestNightActive)) return logs;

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
        category: 'character',
        locationId: t.location,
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
        category: 'character',
        locationId: t.location,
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
        category: 'character',
        locationId: t.location,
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
        category: 'character',
        locationId: t.location,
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
      const healLog =
        def.id === 'blue_battery_core'
          ? `HOPE LIGHT RESTORATION! ${t.name}’s Blue Power Battery Core bathes ${getPronouns(t).obj} in serene sapphire light, knitting away a critical injury!`
          : def.id === 'lazarus_vial'
          ? `LAZARUS ELIXIR MEND! A drop from ${t.name}’s Lazarus Pit Vial surges emerald warmth through ${getPronouns(t).poss} veins, sealing a critical injury!`
          : def.id === 'phoenix_shard'
          ? `PHOENIX EMBER MEND! Warm golden fire from ${t.name}’s Phoenix Force Ember Shard seals a critical injury cleanly!`
          : def.id === 'goblin_glider_pack'
          ? `OSCORP COMBAT STIMS! ${t.name}’s Goblin Glider satchel auto-injects rapid restorative serum, clearing a critical injury!`
          : `MOTHER BOX PING! ${t.name}’s Mother Box hums with New Genesis energy and instantly knits away a critical injury!`;
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        locationId: t.location,
        text: healLog,
        involvedIds: [t.id],
      });
    }
    if (def.unmasksSpies && rng() < 0.45) {
      const hiddenFoe = living.find(
        (o) =>
          o.id !== t.id &&
          o.location === t.location &&
          o.isCamouflaged &&
          (!t.teamId || o.teamId !== t.teamId)
      );
      if (hiddenFoe) {
        hiddenFoe.isCamouflaged = false;
        const unmaskLog =
          def.id === 'batcomputer_uplink'
            ? `BATCOMPUTER CCTV LOCK! ${t.name}’s Oracle Batcomputer Uplink cross-matches thermal Gotham feeds, exposing camouflaged ambusher ${hiddenFoe.name} on the spot!`
            : def.id === 'book_of_oa'
            ? `BOOK OF OA REVELATION! Glowing Oan runes blaze across ${t.name}’s Book of Oa, stripping away ${hiddenFoe.name}’s hidden camouflage on the spot!`
            : def.id === 'cerebro_helmet'
            ? `CEREBRO LOCK-ON! ${t.name}’s Cerebro Amplifier Helmet pinpoints ${hiddenFoe.name}’s brainwaves in the shadows, blowing ${getPronouns(hiddenFoe).poss} ambush cover!`
            : `LASSO OF TRUTH! Flaring with golden light, ${t.name}’s Lasso of Truth pierces the shadows and exposes hidden ambusher ${hiddenFoe.name}!`;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: t.location,
          text: unmaskLog,
          involvedIds: [t.id, hiddenFoe.id],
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
      locationId: dropLoc,
      text:
        universe === 'batman'
          ? `WAYNETECH / GOTHAM CACHE DROP! An unmarked Batwing cargo pod impacts ${theme.locationLabels[dropLoc]}—leaving ${relic.name} (${relic.shortDesc}) waiting to be claimed!`
          : `COSMIC ARTIFACT DROP! A blinding beam splits ${theme.locationLabels[dropLoc]}—leaving ${relic.name} (${relic.shortDesc}) waiting to be claimed!`,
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
            locationId: drop.location,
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
            def.id === 'symbiote_canister' ||
            def.id === 'phantom_ring' ||
            def.id === 'hellbat_gauntlets') &&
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
          locationId: drop.location,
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
        locationId: inv.location,
        text: `CONTINGENCY FILE UNLOCKED! Analyzing combat telemetry in ${theme.locationLabels[inv.location]}, ${inv.name} discovers ${target.name}’s secret weakness (${weakness})—gaining a massive +3.5 counter edge in their next clash!`,
        involvedIds: [inv.id, target.id],
      });
      break;
    }
  }

  // Active Contingency File Pursuit: hunters holding a Secret Weakness close in on their target's sector!
  for (const hunter of living) {
    if (!hunter.discoveredWeaknessTargetId) continue;
    const target = state.tributes[hunter.discoveredWeaknessTargetId];
    if (!target || !target.alive) {
      hunter.discoveredWeaknessTargetId = null;
      hunter.discoveredWeaknessLabel = null;
      continue;
    }
    if (hunter.location !== target.location && rng() < 0.58) {
      hunter.location = target.location;
      logs.push({
        id: makeEntryId(),
        category: 'movement',
        locationId: target.location,
        text: `CONTINGENCY PURSUIT! Armed with ${target.name}’s secret weakness (${hunter.discoveredWeaknessLabel ?? 'tactical counter'}), ${hunter.name} tracks ${target.name} straight into ${theme.locationLabels[target.location]}!`,
        involvedIds: [hunter.id, target.id],
      });
    }
  }

  // --- 4. ROAMING SUPERVILLAIN CAMEOS / CRISIS BOSSES ---
  if (!world.activeCrisisBoss) {
    const availableBosses = COMIC_CRISIS_BOSSES.filter(
      (b) =>
        b.universe === universe &&
        !world.defeatedBossIds.includes(b.id) &&
        !(
          state.config.xmenSentinelCrisisEnabled === false &&
          /sentinel|master_mold/i.test(b.id)
        )
    );
    const spawnChance = world.blackestNightActive ? 0.22 : 0.26;
    if (
      state.dayNumber >= 2 &&
      living.length >= 4 &&
      world.defeatedBossIds.length < 2 &&
      availableBosses.length > 0 &&
      rng() < spawnChance
    ) {
      const tpl = availableBosses[Math.floor(rng() * availableBosses.length)];
      const spawnLoc = OUTER_LOCATIONS[Math.floor(rng() * OUTER_LOCATIONS.length)];
      const rosterSize = state.tributeOrder.length;
      const scaledBossMaxHp =
        tpl.maxHp + (rosterSize >= 48 ? 5 : rosterSize >= 30 ? 3 : rosterSize >= 18 ? 2 : 1);
      world.activeCrisisBoss = {
        id: tpl.id,
        name: tpl.name,
        title: tpl.title,
        universe,
        location: spawnLoc,
        hp: scaledBossMaxHp,
        maxHp: scaledBossMaxHp,
        alive: true,
        kills: 0,
        killedNames: [],
        slayerNames: [],
      };
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: spawnLoc,
        text: tpl.arrivalIntro(theme.locationLabels[spawnLoc]),
        involvedIds: [],
      });
    }
  } else if (world.activeCrisisBoss?.alive) {
    const boss = world.activeCrisisBoss;
    const tpl = COMIC_CRISIS_BOSSES.find((b) => b.id === boss.id);
    const rosterSize = state.tributeOrder.length;

    // 52% chance the roaming Crisis Boss shifts to another outer sector (preferring occupied sectors!)
    if (rng() < 0.52) {
      const otherLocs = OUTER_LOCATIONS.filter((l) => l !== boss.location);
      const occupiedOther = otherLocs.filter((l) => living.some((t) => t.location === l));
      const nextLoc =
        occupiedOther.length > 0 && rng() < 0.65
          ? occupiedOther[Math.floor(rng() * occupiedOther.length)]
          : otherLocs[Math.floor(rng() * otherLocs.length)];
      boss.location = nextLoc;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: nextLoc,
        text: `CRISIS PATROL: ${boss.name} (${boss.hp}/${boss.maxHp} HP) sweeps into ${theme.locationLabels[nextLoc]}, triggering red-alert threat beacons!`,
        involvedIds: [],
      });
    }

    // During Blackest Night, active Black Lanterns in the Crisis Boss's sector (or nearby) clash directly with the Crisis Boss!
    const activeSectorBLs =
      world.blackestNightActive && (world.blackLanterns?.length ?? 0) > 0
        ? (world.blackLanterns ?? []).filter((bl) => bl.alive && bl.location === boss.location)
        : [];
    const livingBLAlliesInSector = living.filter(
      (t) => t.location === boss.location && (t.hasBlackPowerBattery || t.isBlackLanternMinion)
    );
    let bossClashedWithBL = false;
    if (
      boss.alive &&
      (activeSectorBLs.length > 0 || (world.blackestNightActive && livingBLAlliesInSector.length > 0))
    ) {
      bossClashedWithBL = true;
      const blSquad = activeSectorBLs.slice(0, Math.min(6, activeSectorBLs.length));
      const blCount = blSquad.length + livingBLAlliesInSector.length;
      const blForceNames = [
        ...blSquad.map((b) => `Black Lantern ${b.name}`),
        ...livingBLAlliesInSector.map((t) => t.name),
      ].join(', ');
      const blForceIds = [
        ...blSquad.map((b) => b.tributeId),
        ...livingBLAlliesInSector.map((t) => t.id),
      ];
      const blPower =
        blSquad.reduce((s, b) => s + (b.powerLevel ?? 6), 0) +
        livingBLAlliesInSector.reduce((s, t) => s + (t.powerLevel ?? 6) + 2, 0) +
        Math.max(0, blCount - 1) * 3;
      const dmgToBoss = blPower >= 24 ? 3 : blPower >= 14 ? 2 : rng() < 0.72 ? 1 : 0;
      boss.hp = Math.max(0, boss.hp - dmgToBoss);

      if (boss.hp <= 0) {
        boss.alive = false;
        boss.slayerNames = [
          ...blSquad.map((b) => `Black Lantern ${b.name}`),
          ...livingBLAlliesInSector.map((t) => t.name),
        ];
        world.defeatedBossIds.push(boss.id);
        world.crisisBossHistory.push({ ...boss, killedNames: [...boss.killedNames] });
        world.activeCrisisBoss = null;

        for (const b of blSquad) {
          b.kills += 1;
          const blTrib = state.tributes[b.tributeId];
          if (blTrib) {
            blTrib.blackLanternKills = (blTrib.blackLanternKills ?? 0) + 1;
            creditSpecialKill(blTrib, `${boss.name} (Boss)`, 1);
          }
        }
        for (const t of livingBLAlliesInSector) {
          t.powerLevel = Math.min(12, (t.powerLevel ?? 6) + 1);
          creditSpecialKill(t, `${boss.name} (Boss)`, 1);
        }
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: boss.location,
          text: `BLACK LANTERNS OVERWHELM CRISIS BOSS! Swarming ${theme.locationLabels[boss.location]} in a tidal wave of necrotic black fire, ${blForceNames} tear ${boss.name} apart and extinguish the Crisis threat!`,
          involvedIds: blForceIds,
          blackLanternIds: blSquad.map((b) => b.tributeId),
        });
      } else {
        // Boss retaliates against the Black Lantern pack!
        const shatteredBLs: typeof blSquad = [];
        const strikes = blSquad.length >= 2 && rng() < 0.55 ? 2 : 1;
        for (let si = 0; si < strikes && blSquad.length > 0; si++) {
          const targetBL = blSquad[si];
          if (!targetBL || !targetBL.alive) continue;
          if (rng() < (dmgToBoss === 0 ? 0.68 : 0.42)) {
            targetBL.alive = false;
            targetBL.hp = 0;
            boss.kills += 1;
            boss.killedNames.push(`Black Lantern ${targetBL.name}`);
            const blTrib = state.tributes[targetBL.tributeId];
            if (blTrib) {
              blTrib.blackLanternDestroyedWhen = comicPhaseLabel;
              blTrib.blackLanternDestroyedCause = `Destroyed in battle by ${boss.name} during the Blackest Night`;
            }
            shatteredBLs.push(targetBL);
          }
        }
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: boss.location,
          text:
            shatteredBLs.length > 0
              ? `CRISIS BOSS VS. BLACK LANTERNS! ${boss.name} clashes violently with ${blForceNames} in ${theme.locationLabels[boss.location]} (${boss.hp}/${boss.maxHp} HP left), vaporizing Black Lantern${shatteredBLs.length === 1 ? '' : 's'} ${shatteredBLs.map((b) => b.name).join(', ')} in a blinding counter-barrage!`
              : `CRISIS BOSS VS. BLACK LANTERNS! ${blForceNames} hurl necrotic constructs into ${boss.name} in ${theme.locationLabels[boss.location]} (${boss.hp}/${boss.maxHp} HP left), trading titanic blows across the sector!`,
          involvedIds: blForceIds,
          blackLanternIds: blSquad.map((b) => b.tributeId),
        });
      }
    }

    // Tributes currently in the Crisis Boss's sector confront or flee the threat (skip if boss was tied up battling Black Lanterns)!
    const inSector =
      boss.alive && !bossClashedWithBL
        ? living.filter(
            (t) =>
              t.location === boss.location &&
              !(world.blackestNightActive && (t.hasBlackPowerBattery || t.isBlackLanternMinion))
          )
        : [];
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
      const dmg = totalPower >= 30 ? 2 : totalPower >= 18 || rng() < 0.45 ? 1 : 0;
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
          creditSpecialKill(f, `${boss.name} (Boss)`, 1);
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
          locationId: boss.location,
          text: `${tpl?.defeatHeadline ?? 'CRISIS THREAT DEFEATED!'} ${
            hasMixedAlignments ? 'Setting aside Hero vs. Villain grudges, ' : ''
          }${fighterNames} combine powers in ${theme.locationLabels[boss.location]} to destroy ${boss.name}—earning a massive +2 Power Level Surge!`,
          involvedIds: fighters.map((f) => f.id),
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: boss.location,
          text:
            dmg === 0
              ? `CRISIS REPULSE! ${fighterNames} throw everything at ${boss.name} in ${theme.locationLabels[boss.location]}, barely scratching its defenses (${boss.hp}/${boss.maxHp} HP left) before a brutal counter-blast erupts!`
              : `CRISIS CLASH! ${
                  hasMixedAlignments ? 'Forming an uneasy Hero-Villain truce, ' : ''
                }${fighterNames} hammer ${boss.name} in ${theme.locationLabels[boss.location]} (${boss.hp}/${boss.maxHp} HP left), drawing furious counter-fire!`,
          involvedIds: fighters.map((f) => f.id),
        });
        // Real Crisis lethality: stronger superhero bosses punish rallying squads harshly (and can hit 2 fighters in large clashes!)
        const sortedFighters = [...fighters].sort(
          (a, b) => (a.powerLevel ?? 0) + a.dex - ((b.powerLevel ?? 0) + b.dex)
        );
        const strikeCount =
          sortedFighters.length >= 2 && (dmg === 0 || rosterSize >= 30) ? 2 : 1;
        for (let si = 0; si < strikeCount; si++) {
          const targetF = sortedFighters[si];
          if (!targetF || !targetF.alive) continue;
          const baseLethal =
            dmg === 0 ? 0.64 : (targetF.powerLevel ?? 0) <= 6 ? 0.48 : 0.32;
          const lethalOdds = si === 0 ? baseLethal : baseLethal * 0.55;
          if (rng() < lethalOdds) {
            const cause = tpl?.killCause ?? `slain by ${boss.name}`;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: boss.location,
              text: `CRISIS COUNTER-STRIKE! ${boss.name} unleashes a devastating barrage straight through ${targetF.name}’s guard!`,
              involvedIds: [targetF.id],
            });
            killFn(targetF, cause);
            if (!targetF.alive) {
              boss.kills += 1;
              boss.killedNames.push(targetF.name);
            }
          } else if (rng() < 0.52) {
            targetF.criticalInjuries.push({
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
            recordPowerEvolutionTrigger(state, targetF, 'survived_wound', `enduring a counter-blast from ${boss.name}`);
            logs.push({
              id: makeEntryId(),
              category: 'medical',
              locationId: boss.location,
              text: `${targetF.name} survives ${boss.name}’s retaliatory shockwave in ${theme.locationLabels[boss.location]}, thrown clear with severely crushed ribs!`,
              involvedIds: [targetF.id],
            });
          }
        }
      }
    } else if (inSector.length === 1) {
      const solo = inSector[0];
      const escapeScore = (solo.powerLevel ?? 0) * 0.028 + solo.dex * 0.045;
      const roll = rng();
      if (roll < Math.max(0.28, 0.56 - escapeScore)) {
        const cause = tpl?.killCause ?? `slain by ${boss.name}`;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: boss.location,
          text: `CRISIS CASUALTY! Caught alone in ${theme.locationLabels[boss.location]}, ${solo.name} cannot outrun ${boss.name} and is overwhelmed!`,
          involvedIds: [solo.id],
        });
        killFn(solo, cause);
        if (!solo.alive) {
          boss.kills += 1;
          boss.killedNames.push(solo.name);
        }
      } else if ((solo.powerLevel ?? 0) >= 9 && roll < 0.72) {
        boss.hp = Math.max(0, boss.hp - 1);
        if (boss.hp <= 0) {
          boss.alive = false;
          boss.slayerNames = [solo.name];
          world.defeatedBossIds.push(boss.id);
          world.crisisBossHistory.push({ ...boss, killedNames: [...boss.killedNames] });
          world.activeCrisisBoss = null;
          solo.powerLevel = Math.min(12, (solo.powerLevel ?? 0) + 2);
          solo.spotlightPopularityBonus = (solo.spotlightPopularityBonus ?? 0) + 4;
          creditSpecialKill(solo, `${boss.name} (Boss)`, 1);
          recordPowerEvolutionTrigger(state, solo, 'kill', `solo-defeating ${boss.name}`);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: boss.location,
            text: `SOLO LEGEND! ${tpl?.defeatHeadline ?? 'CRISIS DEFEATED!'} ${solo.name} stands alone in ${theme.locationLabels[boss.location]} and obliterates ${boss.name} with ${solo.powerName} (+2 Power Level Surge)!`,
            involvedIds: [solo.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: boss.location,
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
          locationId: dest,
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
        locationId: boss.location,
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
      if ((m.dangerRoomFocusTurns ?? 0) > 0) {
        m.dangerRoomFocusTurns = Math.max(0, (m.dangerRoomFocusTurns ?? 1) - 1);
      }
    }

    // Refresh Xavier's School Teamwork (+1.25 combat synergy when sharing a sector with another Xavier mutant!)
    for (const m of currentLiving) {
      m.xavierTeamworkActive =
        m.mutantFaction === 'xavier' &&
        currentLiving.some(
          (o) => o.id !== m.id && o.mutantFaction === 'xavier' && o.location === m.location
        );
    }

    // 5A. Xavier vs. Magneto Ideological Schism (Xavier healing/morale + Max-1 Defections per tribute)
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
          locationId: patient.location,
          text: `XAVIER’S SCHOOL RESOLVE! Drawing strength from Professor X’s dream of coexistence, ${patient.name} rallies in ${theme.locationLabels[patient.location]}, tending a critical injury and winning warm sponsor admiration!`,
          involvedIds: [patient.id],
        });
      } else {
        patient.insanityPoints = Math.max(0, patient.insanityPoints - 1);
        patient.spotlightPopularityBonus = (patient.spotlightPopularityBonus ?? 0) + 1.5;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: patient.location,
          text: `XAVIER’S SCHOOL IDEALS! ${patient.name} inspires fellow survivors in ${theme.locationLabels[patient.location]} with calm mutant solidarity—steadying nerves and earning Capitol sponsor favor!`,
          involvedIds: [patient.id],
        });
      }
    }

    if (xavierMembers.length > 0 && brotherhoodMembers.length > 0 && rng() < 0.22) {
      const defectorToBrotherhood = xavierMembers.find(
        (m) =>
          !m.schismDefected &&
          (m.kills >= 2 || (m.stats?.badDeedsCommitted ?? 0) >= 2 || m.comicAlignment === 'villain') &&
          rng() < 0.5
      );
      const defectorToXavier = brotherhoodMembers.find(
        (m) =>
          !m.schismDefected &&
          ((m.stats?.goodDeedsPerformed ?? 0) >= 1 || m.comicAlignment !== 'villain') &&
          rng() < 0.55
      );
      if (defectorToBrotherhood) {
        const recruiter = brotherhoodMembers[Math.floor(rng() * brotherhoodMembers.length)];
        defectorToBrotherhood.mutantFaction = 'brotherhood';
        defectorToBrotherhood.schismDefected = true;
        defectorToBrotherhood.xavierTeamworkActive = false;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: defectorToBrotherhood.location,
          text: `MUTANT SCHISM DEFECTION! Disillusioned by the bloodshed, ${defectorToBrotherhood.name} abandons Xavier’s School after a fiery debate with ${recruiter.name} and joins the Brotherhood of Mutants (+0.75 combat aggression)!`,
          involvedIds: [defectorToBrotherhood.id, recruiter.id],
        });
      } else if (defectorToXavier) {
        const mentor = xavierMembers[Math.floor(rng() * xavierMembers.length)];
        defectorToXavier.mutantFaction = 'xavier';
        defectorToXavier.schismDefected = true;
        defectorToXavier.spotlightPopularityBonus =
          (defectorToXavier.spotlightPopularityBonus ?? 0) + 1.5;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: defectorToXavier.location,
          text: `MUTANT SCHISM DEFECTION! Rejecting Magneto’s ruthless creed, ${defectorToXavier.name} breaks from the Brotherhood and pledges loyalty to ${mentor.name} and Xavier’s School (+1.25 teamwork alongside Xavier allies)!`,
          involvedIds: [defectorToXavier.id, mentor.id],
        });
      } else {
        const x = xavierMembers[Math.floor(rng() * xavierMembers.length)];
        const b = brotherhoodMembers[Math.floor(rng() * brotherhoodMembers.length)];
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: x.location,
          text: `IDEOLOGICAL CLASH! ${x.name} (Xavier’s School) and ${b.name} (Brotherhood of Mutants) trade bitter words over mutant survival vs. supremacy—deepening the schism across the Mansion grounds!`,
          involvedIds: [x.id, b.id],
        });
      }
    }

    // 5B. Power-Dampener Collars, Once-Per-Game Mutant Cure & Rare X-Gene Re-Ignition
    for (const m of currentLiving) {
      // Rare X-Gene Re-Ignition for a Cured mutant who survives 3+ days!
      if (
        m.mutantCured &&
        typeof m.mutantCuredDay === 'number' &&
        state.dayNumber - m.mutantCuredDay >= 3 &&
        rng() < 0.28
      ) {
        m.mutantCured = false;
        m.mutantCuredDay = null;
        m.powerLevel = rng() < 0.5 ? 3 : 4;
        recordPowerEvolutionTrigger(state, m, 'survived_wound', 're-igniting a latent X-Gene after the Mutant Cure');
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: m.location,
          text: `X-GENE RE-IGNITION!! Defying the Worthington Mutant Cure after days of pure grit, ${m.name}’s suppressed X-Gene sparks back to life in ${theme.locationLabels[m.location]} (Power Lv ${m.powerLevel})!`,
          involvedIds: [m.id],
        });
      }

      if ((m.powerDampenedTurns ?? 0) <= 0) continue;
      const allyHere = currentLiving.find(
        (o) => o.id !== m.id && o.teamId && o.teamId === m.teamId && o.location === m.location
      );
      if (allyHere && rng() < 0.65) {
        m.powerDampenedTurns = 0;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: m.location,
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
          locationId: m.location,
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
          locationId: m.location,
          text: `DAMPENER DEPLETED! The Power-Dampener Collar around ${m.name}’s neck sparks out and falls away—${m.name}’s ${m.powerName ?? 'X-Gene'} roars back to full strength!`,
          involvedIds: [m.id],
        });
      }
    }

    const currentlyCollared = currentLiving.filter((m) => (m.powerDampenedTurns ?? 0) > 0).length;
    if (currentlyCollared < 2 && currentLiving.length >= 4 && rng() < 0.24) {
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
          locationId: victim.location,
          text: rival
            ? `POWER-DAMPENER COLLAR! During a frantic ambush in ${theme.locationLabels[victim.location]}, ${rival.name} slaps a blinking Trask Power-Dampener Collar onto ${victim.name}—clamping ${victim.name}’s mutant powers to Level 0!`
            : `SENTINEL COLLAR SNARE! A roving Trask containment drone locks a blinking Power-Dampener Collar onto ${victim.name} in ${theme.locationLabels[victim.location]}—suppressing ${victim.name}’s X-Gene to Level 0!`,
          involvedIds: rival ? [rival.id, victim.id] : [victim.id],
        });
      }
    }

    if (!world.mutantCureUsed && state.dayNumber >= 2 && currentLiving.length >= 4 && rng() < 0.16) {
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
        titan.mutantCuredDay = state.dayNumber;
        titan.powerLevel = 0;
        titan.powerDampenedTurns = 0;
        titan.dangerRoomFocusTurns = 0;
        titan.secondaryPowerName = undefined;
        titan.secondaryPowerCategory = undefined;
        titan.secondaryPowerDescription = undefined;
        titan.secondaryPowerMechanicId = undefined;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: titan.location,
          text: shooter
            ? `MUTANT CURE INJECTED!! Obtaining a forbidden Worthington Cure dart, ${shooter.name} fires it straight into ${titan.name} in ${theme.locationLabels[titan.location]}—stripping ${prevPower} (Lv ${prevLv}) down to Power Level 0!`
            : `MUTANT CURE STRIKE!! A rogue Trask suppression turret hits ${titan.name} in ${theme.locationLabels[titan.location]} with a forbidden Mutant Cure vial—stripping ${prevPower} (Lv ${prevLv}) down to Power Level 0!`,
          involvedIds: shooter ? [shooter.id, titan.id] : [titan.id],
        });
      }
    }

    // 5C. Krakoa Resurrection Gate (Once-Per-Game) + Active Vendetta Pursuit!
    for (const rebornHunter of currentLiving) {
      if (!rebornHunter.krakoaVendettaTargetId) continue;
      const killerTarget = state.tributes[rebornHunter.krakoaVendettaTargetId];
      if (!killerTarget || !killerTarget.alive) {
        rebornHunter.krakoaVendettaTargetId = null;
        continue;
      }
      if (rebornHunter.location !== killerTarget.location) {
        rebornHunter.location = killerTarget.location;
        rebornHunter.krakoaVendettaTargetId = null;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: killerTarget.location,
          text: `KRAKOA VENDETTA PURSUIT! Driven by searing memories of ${getPronouns(rebornHunter).poss} own death, ${rebornHunter.name} hunts ${killerTarget.name} straight into ${theme.locationLabels[killerTarget.location]} for a lethal Arch-Nemesis rematch!`,
          involvedIds: [rebornHunter.id, killerTarget.id],
        });
      } else {
        rebornHunter.krakoaVendettaTargetId = null;
      }
    }

    if (!world.krakoaGateUsed && state.dayNumber >= 2 && currentLiving.length >= 4) {
      const fallen = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t && !t.alive && !t.krakoaResurrected);
      if (fallen.length >= 3 && rng() < 0.35) {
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

          state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== reborn.id);
          state.deathLog = state.deathLog.filter((d) => d.tributeId !== reborn.id);

          if (prevKiller && prevKiller.alive && prevKiller.id !== reborn.id) {
            reborn.archNemesisId = prevKiller.id;
            prevKiller.archNemesisId = reborn.id;
            reborn.krakoaVendettaTargetId = prevKiller.id;
            if (!reborn.hatedTributes.some((h) => h.targetId === prevKiller.id)) {
              reborn.hatedTributes.push({
                targetId: prevKiller.id,
                kind: 'pre_game_rival',
                reason: `killing ${getPronouns(reborn).obj} before the Krakoa resurrection`,
              });
            }
            logs.push({
              id: makeEntryId(),
              category: 'revival',
              locationId: gateLoc,
              text: `KRAKOA RESURRECTION GATE!! Living golden vines erupt in ${theme.locationLabels[gateLoc]} as a Krakoan resurrection egg cracks open—${reborn.name} steps back among the living with full X-Gene power and burning memories of ${prevKiller.name}, swearing immediate Arch-Nemesis vengeance!`,
              involvedIds: [reborn.id, prevKiller.id],
              revivedIds: [reborn.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'revival',
              locationId: gateLoc,
              text: `KRAKOA RESURRECTION GATE!! Living golden vines bloom across ${theme.locationLabels[gateLoc]}—a Krakoan pod bursts open and ${reborn.name} returns from death with full X-Gene power to rejoin the fight!`,
              involvedIds: [reborn.id],
              revivedIds: [reborn.id],
            });
          }
        }
      }
    }

    // 5D. Danger Room Overclock Events (19% cadence; +1 Power XP below Lv 9, Danger Room Focus for Lv 9+)
    world.dangerRoomSector = null;
    world.dangerRoomHazardName = null;
    const postKrakoaLiving = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);
    if (postKrakoaLiving.length >= 3 && rng() < 0.19) {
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
        locationId: drSector,
        text: `DANGER ROOM OVERCLOCK!! Hard-light projectors shimmer across ${theme.locationLabels[drSector]}, locking the entire sector into a lethal "${hazardName}" training drill!`,
        involvedIds: [],
      });

      const caught = postKrakoaLiving.filter((t) => t.location === drSector).slice(0, 3);
      for (const fighter of caught) {
        const effectiveLv =
          fighter.mutantCured || (fighter.powerDampenedTurns ?? 0) > 0
            ? 0
            : fighter.powerLevel ?? 0;
        const passChance = Math.min(0.84, Math.max(0.28, 0.40 + fighter.dex * 0.08 + effectiveLv * 0.025));
        if (rng() < passChance) {
          recordPowerEvolutionTrigger(
            state,
            fighter,
            'arena_event',
            `conquering Danger Room Overclock (${hazardName})`
          );
          if (!fighter.mutantCured && (fighter.powerLevel ?? 0) < 9) {
            fighter.powerLevel = Math.min(9, (fighter.powerLevel ?? 0) + 1);
            logs.push({
              id: makeEntryId(),
              category: 'gamemaker',
              locationId: drSector,
              text: `DANGER ROOM MASTERED! ${fighter.name} clears the ${hazardName} in ${theme.locationLabels[drSector]}—sharpening combat instincts for +1 Power Level XP (now Lv ${fighter.powerLevel ?? 0})!`,
              involvedIds: [fighter.id],
            });
          } else {
            fighter.dangerRoomFocusTurns = 2;
            logs.push({
              id: makeEntryId(),
              category: 'gamemaker',
              locationId: drSector,
              text: `DANGER ROOM MASTERED! ${fighter.name} dismantles the ${hazardName} in ${theme.locationLabels[drSector]}—entering tactical Danger Room Focus (+1.5 combat edge for 2 phases)!`,
              involvedIds: [fighter.id],
            });
          }
        } else if (rng() < 0.55) {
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
            locationId: drSector,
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
            locationId: drSector,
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

    for (const m of currentLiving) {
      if (!m.hasRooftopMobility && hasRooftopMobilityPower(m)) {
        m.hasRooftopMobility = true;
      }
    }

    // 6A. Daily Bugle Headlines (24% cadence, capped smears + Friendly Neighborhood Rescue counter-event)
    const smearedHeroes = currentLiving.filter((m) => m.bugleMenaceMarked);
    if (smearedHeroes.length > 0 && rng() < 0.22) {
      const redeemed = smearedHeroes[Math.floor(rng() * smearedHeroes.length)];
      redeemed.bugleMenaceMarked = false;
      redeemed.spotlightPopularityBonus = (redeemed.spotlightPopularityBonus ?? 0) + 3;
      const headline = `HERO OF NEW YORK! ${redeemed.name.toUpperCase()} WINS BACK MANHATTAN AFTER DARING STREET RESCUE!`;
      world.latestBugleHeadline = headline;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        locationId: redeemed.location,
        text: `FRIENDLY NEIGHBORHOOD RESCUE! Shrugging off Jameson’s smears in ${theme.locationLabels[redeemed.location]}, ${redeemed.name} wins back NYC crowds—clearing Menace status and surging +3 sponsor favor!`,
        involvedIds: [redeemed.id],
      });
    } else if (currentLiving.length >= 2 && rng() < 0.24) {
      const heroes = currentLiving
        .filter(
          (m) =>
            (m.comicAlignment === 'hero' || m.comicAlignment === 'antihero') &&
            (m.bugleSmearCount ?? 0) < 2
        )
        .sort((a, b) => b.kills * 2 + (b.powerLevel ?? 0) - (a.kills * 2 + (a.powerLevel ?? 0)));
      const underdogs = currentLiving
        .filter((m) => (m.powerLevel ?? 0) <= 5 || m.criticalInjuries.length > 0)
        .sort(() => rng() - 0.5);

      if (heroes.length > 0 && (underdogs.length === 0 || rng() < 0.58)) {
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
        smearTarget.bugleSmearCount = (smearTarget.bugleSmearCount ?? 0) + 1;
        smearTarget.spotlightPopularityBonus = (smearTarget.spotlightPopularityBonus ?? 0) - 3;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: smearTarget.location,
          text: `DAILY BUGLE FRONT PAGE: "${headline}" — J. Jonah Jameson’s smear campaign slashes ${smearTarget.name}’s sponsor popularity (-3)!`,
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
          locationId: praised.location,
          text: `DAILY BUGLE FRONT PAGE: "${headline}" — New Yorkers rally behind ${praised.name}, boosting sponsor favor (+2.5)!`,
          involvedIds: [praised.id],
        });
      }
    }

    // 6B. Secret Identity Leaks (max 2 per game, 10% roll) + High-INT Body Double Decoy!
    const exposedTechHeroes = currentLiving.filter(
      (m) => m.secretIdentityStatus === 'exposed' && !m.secretIdDecoyUsed && m.int >= 3
    );
    if (exposedTechHeroes.length > 0 && rng() < 0.24) {
      const decoyHero = exposedTechHeroes[0];
      decoyHero.secretIdentityStatus = 'protected';
      decoyHero.secretIdDecoyUsed = true;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: decoyHero.location,
        text: `BODY DOUBLE DECOY! Staging a clever holographic decoy in ${theme.locationLabels[decoyHero.location]}, ${decoyHero.name} debunks the Bugle unmasking—restoring ${getPronouns(decoyHero).poss} protected Secret Identity (+12% stealth)!`,
        involvedIds: [decoyHero.id],
      });
    }

    const leaksSoFar = world.secretIdLeaksCount ?? 0;
    const protectedHeroes = currentLiving.filter((m) => m.secretIdentityStatus === 'protected');
    if (
      state.config.comicSecretIdentityEnabled !== false &&
      leaksSoFar < 2 &&
      protectedHeroes.length > 0 &&
      rng() < 0.10
    ) {
      const target = protectedHeroes[Math.floor(rng() * protectedHeroes.length)];
      const leaker = currentLiving.find(
        (o) =>
          o.id !== target.id &&
          (!target.teamId || o.teamId !== target.teamId) &&
          (o.comicAlignment === 'villain' || o.int >= 3)
      );
      target.secretIdentityStatus = 'exposed';
      world.secretIdLeaksCount = leaksSoFar + 1;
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
        locationId: target.location,
        text: leaker
          ? `SECRET IDENTITY LEAKED!! ${leaker.name} rips away ${target.name}’s mask and broadcasts ${target.name}’s civilian identity to every rooftop screen in Manhattan—villains gain +1.0 hunting ferocity${allies.length > 0 ? `, while ${allies.map((a) => a.name).join(' and ')} rally fiercely to defend ${getPronouns(target).obj}` : ''}!`
          : `SECRET IDENTITY LEAKED!! A Daily Bugle telephoto lens catches ${target.name} unmasked in ${theme.locationLabels[target.location]}—ending ${getPronouns(target).poss} stealth edge and drawing ruthless villain heat (+1.0)!`,
        involvedIds: leaker ? [leaker.id, target.id] : [target.id],
      });
    }

    // 6C. Dynamic Sinister Six Coalition (3-day cooldown after collapse) + Web-Warriors Counter-Rally!
    if (world.sinisterSixTargetId && !state.tributes[world.sinisterSixTargetId]?.alive) {
      world.sinisterSixTargetId = null;
      world.sinisterSixMemberIds = [];
      world.sinisterSixCooldownUntilDay = state.dayNumber + 3;
      world.webWarriorsRallyActive = false;
      for (const m of currentLiving) {
        m.sinisterSixTargetId = null;
        m.webWarriorsRallyActive = false;
      }
    }
    if (world.sinisterSixMemberIds) {
      world.sinisterSixMemberIds = world.sinisterSixMemberIds.filter(
        (mid) => state.tributes[mid]?.alive && state.tributes[mid]?.comicAlignment === 'villain'
      );
    }

    const livingVillains = currentLiving.filter((m) => m.comicAlignment === 'villain');
    const canFormSix = state.dayNumber >= (world.sinisterSixCooldownUntilDay ?? 0);
    if (!world.sinisterSixTargetId && canFormSix && livingVillains.length >= 2) {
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
            : state.dayNumber >= 2 && rng() < 0.34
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
            locationId: target.location,
            text: `SINISTER SIX ASSEMBLED!! Fed up with ${target.name} dominating Manhattan, ${foundingPool.map((v) => v.name).join(', ')} forge a live Sinister Six Coalition—gaining +1.5 coordinated strike power whenever they clash with ${target.name}!`,
            involvedIds: [...foundingPool.map((v) => v.id), target.id],
          });
        }
      }
    } else if (
      world.sinisterSixTargetId &&
      (world.sinisterSixMemberIds?.length ?? 0) < 6 &&
      rng() < 0.30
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
          locationId: recruit.location,
          text: `SINISTER SIX RECRUIT! ${recruit.name} joins the Sinister Six Coalition (${world.sinisterSixMemberIds.length}/6 strong) to hunt down ${target.name} (+1.5 syndicate combat edge)!`,
          involvedIds: [recruit.id, target.id],
        });
      }
    }

    // Trigger "WEB-WARRIORS ASSEMBLE!" counter-rally whenever 4+ villains unite in the Sinister Six!
    if (
      world.sinisterSixTargetId &&
      (world.sinisterSixMemberIds?.length ?? 0) >= 4 &&
      !world.webWarriorsRallyActive
    ) {
      const defenders = currentLiving.filter((m) => m.comicAlignment !== 'villain');
      if (defenders.length >= 2) {
        world.webWarriorsRallyActive = true;
        for (const d of defenders) {
          d.webWarriorsRallyActive = true;
        }
        const leadDefender = defenders[0];
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: leadDefender.location,
          text: `WEB-WARRIORS ASSEMBLE!! Answering the Sinister Six threat, ${defenders.slice(0, 4).map((d) => d.name).join(', ')} unite across the Manhattan skyline—gaining +1.25 heroic counter-synergy against every Sinister Six member!`,
          involvedIds: defenders.slice(0, 4).map((d) => d.id),
        });
      }
    }

    // 6D. NYC Rooftop Verticality, Hudson River High-Wind Gales & Street-Level Counter
    const rooftopFighters = currentLiving.filter(
      (m) => m.hasRooftopMobility && !m.mutantCured && (m.powerDampenedTurns ?? 0) <= 0
    );
    const hudsonGale = Boolean(state.isThunderstormPhase) || rng() < 0.16;
    world.hudsonStormGaleActive = hudsonGale;
    if (rooftopFighters.length > 0) {
      if (hudsonGale && rng() < 0.78) {
        const grounded = rooftopFighters.slice(0, 3);
        const primaryLoc = grounded[0]?.location ?? 'field';
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: primaryLoc,
          text: `STORM-GROUNDED IN MANHATTAN! Fierce Hudson River thunderstorm gales whip across the skyscrapers—snapping web-lines and grounding ${grounded.map((g) => g.name).join(', ')} to street level (-1.0 aerial penalty; Street-Level Bruisers gain +1.0 Concrete Jungle grit)!`,
          involvedIds: grounded.map((g) => g.id),
        });
      } else if (!hudsonGale && rng() < 0.22) {
        const swinger = rooftopFighters[Math.floor(rng() * rooftopFighters.length)];
        const altLocs = OUTER_LOCATIONS.filter((l) => l !== swinger.location);
        const nextLoc = altLocs[Math.floor(rng() * altLocs.length)];
        swinger.location = nextLoc;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: nextLoc,
          text: `ROOFTOP VERTICALITY! Soaring high above NYC traffic under clear skies, ${swinger.name} swings across the skyline into ${theme.locationLabels[nextLoc]}, seizing high-ground ambush advantage (+0.9 aerial combat edge)!`,
          involvedIds: [swinger.id],
        });
      }
    }
  }

  // =========================================================================
  // --- 7. GREEN LANTERN: OA UNIQUE SYSTEMS (Ring Charge & Oaths, Entities,
  //        Guardians of Oa Decrees, & Persistent Blackest Night Invasion)
  // =========================================================================
  if (universe === 'green_lantern') {
    const currentLiving = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);

    // 7A. Tick down Compassion Pacification, Willpower Surge, Orange Phantoms, White Ascension, Entity timers, Battery Sabotage & Decrees
    for (const m of currentLiving) {
      if ((m.compassionPacifiedTurns ?? 0) > 0) {
        m.compassionPacifiedTurns = Math.max(0, (m.compassionPacifiedTurns ?? 1) - 1);
      }
      if ((m.willpowerSurgeTurns ?? 0) > 0) {
        m.willpowerSurgeTurns = Math.max(0, (m.willpowerSurgeTurns ?? 1) - 1);
      }
      if ((m.orangePhantomTurns ?? 0) > 0) {
        m.orangePhantomTurns = Math.max(0, (m.orangePhantomTurns ?? 1) - 1);
        if (m.orangePhantomTurns === 0) m.orangePhantomName = null;
      }
      if (m.whiteLanternAscended && m.lanternColor !== 'White' && (m.whiteLanternAscendedTurns ?? 0) > 0) {
        m.whiteLanternAscendedTurns = Math.max(0, (m.whiteLanternAscendedTurns ?? 1) - 1);
        if (m.whiteLanternAscendedTurns === 0 && !world.blackestNightActive) {
          m.whiteLanternAscended = false;
        }
      }
      if ((m.emotionalEntityTurns ?? 0) > 0 && m.emotionalEntityName) {
        m.emotionalEntityTurns = Math.max(0, (m.emotionalEntityTurns ?? 1) - 1);
        if (m.emotionalEntityTurns === 0) {
          const departingEntity = m.emotionalEntityName;
          m.emotionalEntityName = null;
          m.emotionalEntityColor = null;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: m.location,
            text: `ENTITY DEPARTS! Its cosmic surge spent, ${departingEntity} detaches from ${m.name} in ${theme.locationLabels[m.location]} and streaks back into Oa’s Central Power Battery!`,
            involvedIds: [m.id],
          });
        }
      }
    }

    if ((world.centralBatterySabotagedTurns ?? 0) > 0) {
      // A Green or Blue Lantern at Cornucopia can accelerate Battery repairs!
      const repairer = currentLiving.find(
        (m) => m.location === 'cornucopia' && (hasLanternColor(m, 'Green') || hasLanternColor(m, 'Blue'))
      );
      world.centralBatterySabotagedTurns = repairer
        ? 0
        : Math.max(0, (world.centralBatterySabotagedTurns ?? 1) - 1);
      if (world.centralBatterySabotagedTurns === 0) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          text: repairer
            ? `CENTRAL BATTERY RESTORED! Channeling pure Will and Hope at ${theme.locationLabels.cornucopia}, ${repairer.name} seals the cracked Oan Battery—restoring Plaza ring recharges!`
            : `CENTRAL BATTERY STABILIZED! Oan Citadel engineers seal the cracked Central Power Battery, restoring ring recharges across ${theme.locationLabels.cornucopia}.`,
          involvedIds: repairer ? [repairer.id] : [],
        });
      }
    } else if (
      !world.blackestNightActive &&
      (world.centralBatterySabotageCount ?? 0) < 2 &&
      currentLiving.length >= 4 &&
      rng() < 0.14
    ) {
      const saboteur = currentLiving.find(
        (m) =>
          (hasLanternColor(m, 'Yellow') || hasLanternColor(m, 'Red')) &&
          (m.comicAlignment === 'villain' || m.comicAlignment === 'antihero')
      );
      if (saboteur) {
        saboteur.location = 'cornucopia';
        world.centralBatterySabotagedTurns = 2;
        world.centralBatterySabotageCount = (world.centralBatterySabotageCount ?? 0) + 1;
        const greenVictims = currentLiving.filter((m) => hasLanternColor(m, 'Green'));
        for (const g of greenVictims) {
          g.ringCharge = Math.max(5, (g.ringCharge ?? 100) - 25);
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          text: `CENTRAL POWER BATTERY SABOTAGE!! Storming ${theme.locationLabels.cornucopia}, ${saboteur.name} blasts a fracture into Oa’s Central Power Battery—draining 25% charge from ${greenVictims.length > 0 ? `${greenVictims.length} Green Lantern${greenVictims.length === 1 ? '' : 's'}` : 'Emerald rings'} and disabling Plaza recharges for 2 phases!`,
          involvedIds: [saboteur.id],
        });
      }
    }

    if (world.lanternDecree) {
      world.lanternDecree.turnsRemaining -= 1;
      if (world.lanternDecree.turnsRemaining <= 0) {
        const expired = world.lanternDecree.name;
        world.lanternDecree = null;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: 'cornucopia',
          text: `GUARDIANS OF OA REVOKE DECREE: "${expired}" concludes as the Citadel recalibrates standard Power Ring protocols.`,
          involvedIds: [],
        });
      }
    }

    // 7B. Ring Battery Charge Decay & Corps Oath Recharging
    const lockdownDrainMult = world.lanternDecree?.id === 'manhunter_lockdown' ? 1.85 : 1;
    const batterySabotaged = (world.centralBatterySabotagedTurns ?? 0) > 0;
    let rechargedThisPhase = 0;
    for (const m of currentLiving) {
      if (m.ringCharge === undefined) m.ringCharge = 100;
      const baseDecay =
        hasLanternColor(m, 'Blue') || hasLanternColor(m, 'White')
          ? 3
          : Math.round((6 + rng() * 5) * lockdownDrainMult);
      m.ringCharge = Math.max(0, m.ringCharge - baseDecay);

      const canRechargeHere =
        (!batterySabotaged && m.location === 'cornucopia') || m.biomeCraftedPerk === 'combat_edge';
      if (m.ringCharge <= 35 && canRechargeHere) {
        m.ringCharge = 100;
        if (rechargedThisPhase < 2) {
          rechargedThisPhase += 1;
          const oath = getLanternOathForColor(m.lanternColor);
          const sourceLabel =
            !batterySabotaged && m.location === 'cornucopia'
              ? theme.locationLabels.cornucopia
              : `${getPronouns(m).poss} Portable Power Battery`;
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: m.location,
            text: `RING RECHARGED (100%)! Raising ${getPronouns(m).poss} ring to ${sourceLabel}, ${m.name} recites the ${m.lanternColor ?? 'Lantern'} Oath—"${oath}"—restoring full Spectrum power!`,
            involvedIds: [m.id],
          });
        }
      } else if (
        m.ringCharge <= 22 &&
        !canRechargeHere &&
        !batterySabotaged &&
        !world.blackestNightActive &&
        rng() < 0.48
      ) {
        m.location = 'cornucopia';
        m.ringCharge = 100;
        if (rechargedThisPhase < 2) {
          rechargedThisPhase += 1;
          const oath = getLanternOathForColor(m.lanternColor);
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: 'cornucopia',
            text: `EMERGENCY RECHARGE! With ${getPronouns(m).poss} ring sputtering below 20%, ${m.name} streaks back to ${theme.locationLabels.cornucopia}, recites "${oath}", and surges back to 100% charge!`,
            involvedIds: [m.id],
          });
        }
      }
    }
    syncGreenLanternPhaseState(state);

    // 7B.5. Spectrum Ring-Sharing & Emotional Mastery (normal ally sharing vs heightened cross-faction Blackest Night sharing; Black Lanterns excluded!)
    {
      const nonWhiteLiving = currentLiving.filter(
        (m) => m.lanternColor !== 'White' && !m.whiteLanternAscended && !isBlackLanternTribute(m)
      );
      for (const m of nonWhiteLiving) ensureMasteredLanternColors(m);
      const whitesAlready = world.whiteLanternsFormed ?? 0;
      const whiteSoftCap = state.tributeOrder.length <= 36 ? 1 : 2;
      const scarcityMult = whitesAlready >= whiteSoftCap ? 0.18 : 1.0;

      if (world.blackestNightActive && nonWhiteLiving.length >= 2) {
        // During Blackest Night, tributes readily share rings & emotional techniques EVEN WITH NON-ALLIES / FORMER RIVALS!
        const preTeams = world.preBlackestNightTributeTeamIds ?? {};
        const sortedStudents = [...nonWhiteLiving].sort(
          (a, b) =>
            (b.masteredLanternColors?.length ?? 1) -
            (a.masteredLanternColors?.length ?? 1) +
            (rng() - 0.5) * 0.4
        );
        const maxShares = state.tributeOrder.length >= 48 ? 3 : 3;
        let sharesDone = 0;
        const candidateQueue =
          whitesAlready === 0 && sortedStudents[0]
            ? [sortedStudents[0], ...sortedStudents]
            : sortedStudents;
        for (const student of candidateQueue) {
          if (sharesDone >= maxShares) break;
          if (!student.alive || student.lanternColor === 'White' || isBlackLanternTribute(student)) continue;
          const studentMastered = ensureMasteredLanternColors(student);
          const lenders = currentLiving.filter((lender) => {
            if (lender.id === student.id || !lender.alive || isBlackLanternTribute(lender)) return false;
            const lenderPool =
              lender.lanternColor === 'White'
                ? [...REGULAR_LANTERN_COLORS]
                : Array.from(new Set([...getActivelyHeldRegularColors(lender), ...ensureMasteredLanternColors(lender)]));
            return lenderPool.some((c) => !studentMastered.includes(c));
          });
          if (lenders.length === 0) continue;
          const lender = lenders[Math.floor(rng() * lenders.length)];
          const lenderPool =
            lender.lanternColor === 'White'
              ? [...REGULAR_LANTERN_COLORS]
              : Array.from(new Set([...getActivelyHeldRegularColors(lender), ...ensureMasteredLanternColors(lender)]));
          const unmasteredChoices = lenderPool.filter((c) => !studentMastered.includes(c));
          if (unmasteredChoices.length === 0) continue;
          const sharedColor = unmasteredChoices[Math.floor(rng() * unmasteredChoices.length)];
          const werePreAllies = Boolean(preTeams[student.id] && preTeams[student.id] === preTeams[lender.id]);
          const sharePhrase = werePreAllies
            ? `borrowing ally ${lender.name}’s ${sharedColor} ring amid the Blackest Night`
            : `setting aside old rivalries as ${lender.name} lends ${getPronouns(lender).poss} ${sharedColor} ring against Nekron`;
          attemptMasterLanternColor(
            state,
            student,
            sharedColor,
            0.58 * scarcityMult,
            sharePhrase,
            [lender.id],
            logs,
            makeEntryId,
            rng,
            false
          );
          sharesDone += 1;
        }
      } else if (!world.blackestNightActive && nonWhiteLiving.length >= 2) {
        // Normal play: allies temporarily share rings to practice & master each other's emotional light
        const allyPairs: { student: TributeState; lender: TributeState; color: RegularLanternColor }[] = [];
        for (const student of nonWhiteLiving) {
          const sMastered = ensureMasteredLanternColors(student);
          for (const lender of currentLiving) {
            if (lender.id === student.id || !lender.alive || isBlackLanternTribute(lender)) continue;
            const sameTeam = Boolean(student.teamId && student.teamId === lender.teamId);
            const romantic = Boolean(student.loverIds?.includes(lender.id));
            if (!sameTeam && !romantic) continue;
            const lenderColors =
              lender.lanternColor === 'White'
                ? [...REGULAR_LANTERN_COLORS]
                : getActivelyHeldRegularColors(lender);
            const missing = lenderColors.filter((c) => !sMastered.includes(c));
            if (missing.length > 0) {
              allyPairs.push({
                student,
                lender,
                color: missing[Math.floor(rng() * missing.length)],
              });
            }
          }
        }
        allyPairs.sort(
          (a, b) =>
            (b.student.masteredLanternColors?.length ?? 1) -
            (a.student.masteredLanternColors?.length ?? 1) +
            (rng() - 0.5) * 1.1
        );
        const usedStudentIds = new Set<string>();
        let allyShares = 0;
        for (const pair of allyPairs) {
          if (allyShares >= 2) break;
          if (usedStudentIds.has(pair.student.id) || pair.student.lanternColor === 'White' || isBlackLanternTribute(pair.student)) continue;
          if (rng() < 0.52) {
            usedStudentIds.add(pair.student.id);
            allyShares += 1;
            attemptMasterLanternColor(
              state,
              pair.student,
              pair.color,
              0.40 * scarcityMult,
              `temporarily channeling ally ${pair.lender.name}’s ${pair.color} ring`,
              [pair.lender.id],
              logs,
              makeEntryId,
              rng,
              false
            );
          }
        }

        // Occasional stray wandering Power Ring / Oan Spectrum conduit encountered in the arena
        const seekers = [...nonWhiteLiving].sort(
          (a, b) =>
            (b.masteredLanternColors?.length ?? 1) -
            (a.masteredLanternColors?.length ?? 1) +
            (rng() - 0.5) * 1.4
        );
        for (const seeker of seekers.slice(0, 1)) {
          if (usedStudentIds.has(seeker.id) || seeker.lanternColor === 'White' || isBlackLanternTribute(seeker)) continue;
          const sMastered = ensureMasteredLanternColors(seeker);
          const missing = REGULAR_LANTERN_COLORS.filter((c) => !sMastered.includes(c));
          if (missing.length === 0) continue;
          if (rng() < 0.28) {
            const strayColor = missing[Math.floor(rng() * missing.length)];
            attemptMasterLanternColor(
              state,
              seeker,
              strayColor,
              0.24 * scarcityMult,
              `briefly attuning to a wandering ${strayColor} Power Ring drifting through ${theme.locationLabels[seeker.location]}`,
              [],
              logs,
              makeEntryId,
              rng,
              false
            );
          }
        }
      }
    }

    // (White Lantern Ally Revival runs right after 7E so tributes & Black Lanterns fallen on this exact phase are eligible.)

    // 7C. Guardians of Oa Law Decrees (periodic 2-phase rules shifts when Blackest Night is inactive)
    if (!world.blackestNightActive && !world.lanternDecree && currentLiving.length >= 4 && rng() < 0.24) {
      const decrees: {
        id: 'lethal_force' | 'yellow_impurity' | 'manhunter_lockdown' | 'alpha_audit';
        name: string;
        detail: string;
      }[] = [
        {
          id: 'lethal_force',
          name: 'Lethal Force Authorized',
          detail: 'All ring safeties disabled — +1.0 combat power to every Lantern across Oa!',
        },
        {
          id: 'yellow_impurity',
          name: 'Yellow Impurity Interference',
          detail: 'Parallax static weakens Green Willpower (−1.5) while boosting Yellow Fear (+1.0)!',
        },
        {
          id: 'manhunter_lockdown',
          name: 'Manhunter Lockdown Protocol',
          detail: 'Rogue Manhunter dampeners nearly double Ring Battery drain in every sector!',
        },
        {
          id: 'alpha_audit',
          name: 'Alpha Lantern Audit',
          detail: 'Oan enforcers sanction Villain/Red/Yellow/Orange Corps (−1.0) and bolster Heroic Corps (+0.75)!',
        },
      ];
      const chosen = decrees[Math.floor(rng() * decrees.length)];
      world.lanternDecree = {
        id: chosen.id,
        name: chosen.name,
        detail: chosen.detail,
        turnsRemaining: 2,
      };
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        locationId: 'cornucopia',
        text: `GUARDIANS OF OA DECREE — ${chosen.name.toUpperCase()}! ${chosen.detail}`,
        involvedIds: [],
      });
    }

    // 7D. Emotional Entities Possession (Ion, Parallax, The Butcher, Adara, Ophidian, The Predator, Proselyte — max 2/game)
    const activeEntityHost = currentLiving.find((m) => Boolean(m.emotionalEntityName));
    const spawnedEntities = world.spawnedEntityNames ?? [];
    if (
      !world.blackestNightActive &&
      !activeEntityHost &&
      state.dayNumber >= 2 &&
      currentLiving.length >= 4 &&
      spawnedEntities.length < 2 &&
      rng() < 0.24
    ) {
      const entityDefs = [
        { name: 'Ion', color: 'Green', domain: 'Willpower' },
        { name: 'Parallax', color: 'Yellow', domain: 'Fear' },
        { name: 'The Butcher', color: 'Red', domain: 'Rage' },
        { name: 'Adara', color: 'Blue', domain: 'Hope' },
        { name: 'Ophidian', color: 'Orange', domain: 'Avarice' },
        { name: 'The Predator', color: 'Violet', domain: 'Love' },
        { name: 'Proselyte', color: 'Indigo', domain: 'Compassion' },
      ].filter((e) => !spawnedEntities.includes(e.name));

      const matchedPairs = entityDefs
        .map((ent) => ({
          ent,
          hosts: currentLiving.filter((m) => hasLanternColor(m, ent.color)),
        }))
        .filter((pair) => pair.hosts.length > 0);

      let chosenEnt = entityDefs[0];
      let host: TributeState | undefined;
      if (matchedPairs.length > 0) {
        const pick = matchedPairs[Math.floor(rng() * matchedPairs.length)];
        chosenEnt = pick.ent;
        host = pick.hosts[Math.floor(rng() * pick.hosts.length)];
      } else if (entityDefs.length > 0 && currentLiving.length > 0) {
        chosenEnt = entityDefs[Math.floor(rng() * entityDefs.length)];
        host = currentLiving[Math.floor(rng() * currentLiving.length)];
      }

      if (chosenEnt && host) {
        world.spawnedEntityNames = [...spawnedEntities, chosenEnt.name];
        host.emotionalEntityName = chosenEnt.name;
        host.emotionalEntityColor = chosenEnt.color;
        host.emotionalEntityTurns = 3;
        host.ringCharge = Math.max(host.ringCharge ?? 100, 100);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: host.location,
          text: `EMOTIONAL ENTITY POSSESSION!! Breaking free of Oa’s Central Battery, ${chosenEnt.name} (Living Entity of ${chosenEnt.domain}) surges into ${theme.locationLabels[host.location]} and bonds with ${host.name}—granting +2.5 cosmic combat power for 3 phases!`,
          involvedIds: [host.id],
        });
      }
    }

    // 7D2. Ring-Color-Specific Power Level Resonances (new color-authentic ways for Lanterns to gain +1 Power Level!)
    if (currentLiving.length >= 2) {
      const resonanceCandidates = [...currentLiving]
        .filter((m) => m.alive && Boolean(m.lanternColor) && (m.powerLevel ?? 0) < 12 && !m.isBlackLanternMinion)
        .sort(() => rng() - 0.5);
      let resonancesTriggered = 0;
      const maxResonancesPerPhase = currentLiving.length >= 16 ? 2 : 1;

      for (const t of resonanceCandidates) {
        if (resonancesTriggered >= maxResonancesPerPhase) break;
        const color = t.lanternColor;
        const p = getPronouns(t);
        const locLabel = theme.locationLabels[t.location];
        let triggerText: string | null = null;
        let chance = 0;

        if (color === 'Green') {
          const overcomingAdversity =
            t.criticalInjuries.length > 0 ||
            !t.teamId ||
            (t.willpowerSurgeTurns ?? 0) > 0 ||
            t.courage === 'brave';
          if (overcomingAdversity) {
            chance = 0.15;
            triggerText = `WILLPOWER BREAKTHROUGH! Reciting the Green Lantern Oath through ${t.criticalInjuries.length > 0 ? 'searing wounds' : 'crushing fear'} in ${locLabel}, ${t.name}’s emerald construct blazes twice as bright (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
          }
        } else if (color === 'Yellow') {
          const terrorEarned = t.kills >= 1 || t.morality === 'evil' || t.courage === 'brave';
          if (terrorEarned) {
            chance = 0.20;
            triggerText = `SINESTRO FEAR SURGE! Feeding on the rising dread rippling across ${locLabel}, ${t.name}’s Yellow Power Ring swells with nightmare constructs (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
          }
        } else if (color === 'Red') {
          const hasGrudge = (t.vengefulTargets?.length ?? 0) > 0;
          const rageFueled =
            t.criticalInjuries.length > 0 ||
            t.kills >= 2 ||
            hasGrudge;
          if (rageFueled) {
            chance = 0.26;
            triggerText = `CRIMSON RAGE OVERLOAD! Boiling fury over ${hasGrudge ? 'a sworn grudge' : t.criticalInjuries.length > 0 ? 'fresh battle wounds' : 'arena bloodshed'} ignites ${t.name}’s Red Lantern Ring in ${locLabel} (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
          }
        } else if (color === 'Blue') {
          const sameSectorAllies = currentLiving.filter(
            (o) => o.id !== t.id && o.location === t.location && ((t.teamId && o.teamId === t.teamId) || o.lanternColor === 'Green')
          );
          if (sameSectorAllies.length > 0 || Object.keys(t.goodDeedsToward ?? {}).length > 0 || (t.insanityPoints ?? 0) <= 1) {
            chance = 0.14;
            triggerText = `ALL WILL BE WELL! Radiating serene Hope across ${locLabel}${sameSectorAllies.length > 0 ? ` beside ${sameSectorAllies[0].name}` : ''}, ${t.name}’s Blue Lantern Ring climbs in harmonic clarity (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
          }
        } else if (color === 'Indigo') {
          const otherColorsNearby = new Set(
            currentLiving
              .filter((o) => o.id !== t.id && o.location === t.location && o.lanternColor && o.lanternColor !== 'Indigo')
              .map((o) => o.lanternColor!)
          );
          if (otherColorsNearby.size > 0 || Object.keys(t.goodDeedsToward ?? {}).length > 0 || t.morality === 'good') {
            chance = 0.26;
            const mirrored = Array.from(otherColorsNearby)[0];
            triggerText = `INDIGO COMPASSION HARMONIC! Channeling ${mirrored ? `nearby ${mirrored} Spectrum light` : 'deep empathy for fallen tributes'} in ${locLabel}, ${t.name}’s Indigo Staff resonates at a higher plane (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
          }
        } else if (color === 'Violet') {
          const bondedId = t.loverId ?? t.loverIds[0] ?? t.bloodOathPartnerId;
          const bonded = bondedId ? state.tributes[bondedId] : null;
          if (bonded || t.teamId) {
            chance = 0.25;
            triggerText = `STAR SAPPHIRE DEVOTION! Fierce crystalline love ${bonded ? `for ${bonded.name}` : 'for sworn allies'} flares through ${t.name}’s Violet Ring in ${locLabel} (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
          }
        } else if (color === 'Orange') {
          const hoarded = t.kills >= 1 || Boolean(t.comicArtifactId) || Boolean(t.orangePhantomName);
          if (hoarded) {
            chance = 0.25;
            triggerText = `AVARICE CONSUMPTION! Snarling "MINE!" over every trophy in ${locLabel}, ${t.name}’s Orange Lantern Ring drinks deeper of pure greed (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
          }
        } else if (color === 'White') {
          chance = 0.22;
          triggerText = `PRISMATIC LIFE SURGE! Embracing every emotion of the Spectrum in ${locLabel}, White Lantern ${t.name} shines with heightened mastery (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
        } else if (color === 'Black' && t.hasBlackPowerBattery) {
          chance = 0.26;
          triggerText = `NECROTIC BATTERY HARVEST! Drawing cold death-energy from Oa’s fallen in ${locLabel}, ${t.name}’s Black Power Battery swells darker (+1 Power Lv -> Lv ${Math.min(12, (t.powerLevel ?? 1) + 1)})!`;
        }

        if (triggerText && rng() < chance) {
          t.powerLevel = Math.min(12, (t.powerLevel ?? 1) + 1);
          t.ringCharge = Math.min(200, (t.ringCharge ?? 100) + 15);
          resonancesTriggered += 1;
          void p;
          logs.push({
            id: makeEntryId(),
            category: 'gamemaker',
            locationId: t.location,
            involvedIds: [t.id],
            text: triggerText,
          });
        }
      }
    }

    // 7D3. Post-Nekron Black Power Battery Corpse-Harvest Pulse (ONLY tributes or Black Lanterns fallen on THIS exact phase!)
    if (state.config.greenLanternBlackestNightEnabled !== false && !world.blackestNightActive) {
      const batteryBearer = currentLiving.find((m) => m.alive && m.hasBlackPowerBattery);
      if (batteryBearer) {
        const bearerMinions = currentLiving.filter(
          (m) => m.alive && m.isBlackLanternMinion && m.blackLanternMasterId === batteryBearer.id
        );
        const phaseTag = `${isNight ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;
        if (bearerMinions.length < 2 && rng() < 0.30) {
          const fallenPool = state.tributeOrder
            .map((id) => state.tributes[id])
            .filter(
              (d) =>
                d &&
                !d.alive &&
                !d.isBlackLanternMinion &&
                !d.hasBlackPowerBattery &&
                d.id !== batteryBearer.id &&
                didDieOrFallAsBlackLanternOnPhase(state, d, phaseTag)
            );
          if (fallenPool.length > 0) {
            const corpse = fallenPool[Math.floor(rng() * fallenPool.length)];
            preservePreBlackLanternRing(corpse);
            if (corpse.causeOfDeath && !corpse.preBlackLanternCauseOfDeath) {
              corpse.preBlackLanternCauseOfDeath = corpse.causeOfDeath;
            }
            recordLanternCorpsLeave(state, corpse, null, `Raised by ${batteryBearer.name}’s Black Power Battery`, phaseTag);
            corpse.alive = true;
            corpse.causeOfDeath = null;
            corpse.criticalInjuries = [];
            corpse.pendingCriticalDeath = false;
            corpse.morality = 'evil';
            corpse.comicAlignment = 'villain';
            corpse.isBlackLantern = true;
            corpse.isBlackLanternMinion = true;
            corpse.blackLanternMasterId = batteryBearer.id;
            corpse.blackLanternMasterName = batteryBearer.name;
            corpse.becameBlackLanternWhen = corpse.becameBlackLanternWhen ?? phaseTag;
            corpse.blackLanternKills = corpse.blackLanternKills ?? 0;
            corpse.blackLanternDestroyedCause = null;
            corpse.blackLanternDestroyedWhen = null;
            corpse.lanternColor = 'Black';
            corpse.powerName = 'Black Lantern Ring (Minion)';
            corpse.powerCategory = 'Death Spectrum';
            corpse.powerMechanicId = 'symbiote_hunger';
            corpse.powerDescription = `Reanimated Black Lantern Minion bound unconditionally to ${batteryBearer.name}’s Black Power Battery.`;
            corpse.secondaryPowerName = undefined;
            corpse.secondaryPowerCategory = undefined;
            corpse.secondaryPowerDescription = undefined;
            corpse.secondaryPowerMechanicId = undefined;
            corpse.powerLevel = Math.max(5, Math.min(7, Math.round((corpse.powerLevel ?? 5) * 0.9)));
            corpse.ringCharge = 100;
            corpse.location = batteryBearer.location;
            recordLanternCorpsJoin(state, corpse, 'Black', 'black_revenant', phaseTag);
            state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== corpse.id);
            syncBlackLanternMinionTeams(state);
            const bearerTeamMembers =
              batteryBearer.teamId && state.teams[batteryBearer.teamId]
                ? state.teams[batteryBearer.teamId].memberIds
                : [batteryBearer.id];
            clearHostilityBetweenTributeAndTeam(state, corpse, bearerTeamMembers);
            currentLiving.push(corpse);

            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: batteryBearer.location,
              involvedIds: [batteryBearer.id, corpse.id],
              blackLanternIds: [batteryBearer.id, corpse.id],
              text: `BLACK POWER BATTERY PULSE! Raising Nekron’s obsidian lantern in ${theme.locationLabels[batteryBearer.location]}, ${batteryBearer.name} summons a Black Ring onto freshly fallen ${corpse.name}—“RISE!”—binding ${corpse.name} onto ${batteryBearer.name}’s team as a Lv ${corpse.powerLevel} Black Lantern Minion!`,
            });
          }
        }
      }
    }

    // 7E. Persistent Blackest Night Resolution (Regular Black Lantern Fights, Multi-Corps Hunting Group Buff, & Nekron Bodyguards at Central Power Battery)
    if (world.blackestNightActive && world.nekronState) {
      const nekron = world.nekronState;
      const blackLanterns = world.blackLanterns ?? [];
      const phaseTag = `${isNight ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;
      const allSectors: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
      const outerSectors: LocationId[] = ['forest', 'field', 'lake'];

      // Keep temporary Coalition of Light alliance synced to all currently living tributes
      const liveIds = currentLiving.map((t) => t.id);
      if (liveIds.length > 0) {
        const leader =
          [...currentLiving].sort(
            (a, b) =>
              (b.comicAlignment === 'hero' ? 3 : 0) +
              (b.powerLevel ?? 0) -
              ((a.comicAlignment === 'hero' ? 3 : 0) + (a.powerLevel ?? 0))
          )[0] ?? currentLiving[0];
        state.teams = {
          coalition_of_light: {
            id: 'coalition_of_light',
            leaderId: leader.id,
            memberIds: liveIds,
            location: leader.location,
            trap: null,
          },
        };
        for (const t of currentLiving) {
          t.teamId = 'coalition_of_light';
        }
      }

      // Step 1: Deploy Nekron's Bodyguards at the Central Power Battery ('cornucopia') & send remaining Black Lantern packs to hunt outer sectors
      const activeBLs = blackLanterns.filter((bl) => bl.alive);
      const rosterSizeBN = state.tributeOrder.length;
      if (activeBLs.length > 0) {
        const currentAliveNow = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t && t.alive);

        // Station ~20% of active Black Lanterns at the Central Power Battery ('cornucopia') to protect Nekron,
        // scaling proportionally with roster size (no tiny cap of 4 in 100+ tribute games!).
        const guardCap = Math.max(2, Math.ceil(currentAliveNow.length * 0.22));
        const desiredGuards =
          nekron.alive
            ? activeBLs.length === 1
              ? rng() < 0.70
                ? 1
                : 0
              : Math.min(guardCap, Math.max(1, Math.round(activeBLs.length * 0.20)))
            : 0;

        const rankedForGuard = [...activeBLs].sort((a, b) => {
          const atPlazaA = a.location === 'cornucopia' ? 10 : 0;
          const atPlazaB = b.location === 'cornucopia' ? 10 : 0;
          return atPlazaB + b.powerLevel - (atPlazaA + a.powerLevel);
        });
        const nekronGuards = rankedForGuard.slice(0, desiredGuards);
        const guardIdSet = new Set(nekronGuards.map((g) => g.tributeId));
        const newlyRalliedGuards: BlackLanternRecord[] = [];
        for (const g of nekronGuards) {
          if (g.location !== 'cornucopia') {
            g.location = 'cornucopia';
            newlyRalliedGuards.push(g);
          }
        }
        if (newlyRalliedGuards.length > 0) {
          const guardNameSummary =
            newlyRalliedGuards.length <= 8
              ? newlyRalliedGuards.map((b) => b.name).join(', ')
              : `${newlyRalliedGuards.slice(0, 6).map((b) => b.name).join(', ')}, and ${newlyRalliedGuards.length - 6} other Black Lanterns`;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            text: `NEKRON’S UNDEAD GUARD! Answering the Lord of the Unliving’s call, ${newlyRalliedGuards.length} Black Lantern${newlyRalliedGuards.length === 1 ? '' : 's'} (${guardNameSummary}) converge on ${theme.locationLabels.cornucopia} to shield Nekron!`,
            involvedIds: newlyRalliedGuards.map((b) => b.tributeId),
            blackLanternIds: newlyRalliedGuards.map((b) => b.tributeId),
          });
        }

        const roamingBLs = activeBLs.filter((b) => !guardIdSet.has(b.tributeId));
        if (roamingBLs.length > 0 && currentAliveNow.length > 0) {
          const targetPackCount = Math.min(roamingBLs.length, Math.max(3, Math.min(9, Math.ceil(roamingBLs.length / 4))));
          const blSquadSize = Math.max(1, Math.ceil(roamingBLs.length / targetPackCount));
          const blSquads: BlackLanternRecord[][] = [];
          for (let i = 0; i < roamingBLs.length; i += blSquadSize) {
            blSquads.push(roamingBLs.slice(i, i + blSquadSize));
          }

          for (const blSquad of blSquads) {
            const leadBL = blSquad[0];
            const relTargets = blSquad
              .flatMap((b) => b.targetIds)
              .map((tid) => state.tributes[tid])
              .filter((t): t is TributeState => Boolean(t && t.alive));
            const outerRelTargets = relTargets.filter((t) => t.location !== 'cornucopia');
            const occupiedOuter = outerSectors.filter((s) =>
              currentAliveNow.some((t) => t.location === s)
            );
            let destSector: LocationId = leadBL.location;
            if (outerRelTargets.length > 0 && rng() < 0.86) {
              const prey = outerRelTargets[Math.floor(rng() * outerRelTargets.length)];
              destSector = prey.location;
            } else if (occupiedOuter.length > 0 && rng() < 0.90) {
              destSector = occupiedOuter[Math.floor(rng() * occupiedOuter.length)];
            } else if (relTargets.length > 0 && rng() < 0.85) {
              const prey = relTargets[Math.floor(rng() * relTargets.length)];
              destSector = prey.location;
            } else {
              const occupiedAny = allSectors.filter((s) =>
                currentAliveNow.some((t) => t.location === s)
              );
              destSector =
                occupiedAny.length > 0
                  ? occupiedAny[Math.floor(rng() * occupiedAny.length)]
                  : outerSectors[Math.floor(rng() * outerSectors.length)];
            }
            const moved = blSquad.some((b) => b.location !== destSector);
            for (const b of blSquad) b.location = destSector;
            if (moved && blSquad.length >= 2) {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: destSector,
                text: `BLACK LANTERN HUNTING PACK! Moving in dead silence, Black Lanterns ${blSquad.map((b) => b.name).join(', ')} sweep into ${theme.locationLabels[destSector]} hunting living Lanterns!`,
                involvedIds: blSquad.map((b) => b.tributeId),
                blackLanternIds: blSquad.map((b) => b.tributeId),
              });
            } else if (moved && relTargets.length > 0) {
              const prey = relTargets[0];
              const deadSrc = state.tributes[leadBL.tributeId];
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: destSector,
                text: `BLACK LANTERN HUNT! Chanting “FLESH…”, Black Lantern ${leadBL.name} drifts into ${theme.locationLabels[destSector]}, tracking ${prey.name} (${describeBlackLanternRelationship(deadSrc, prey)})!`,
                involvedIds: [leadBL.tributeId, prey.id],
                blackLanternIds: [leadBL.tributeId],
              });
            }
          }
        }
      }

      // Step 2: Regular Fights in Outer Sectors ('forest', 'field', 'lake') — Black Lanterns pair directly against living hunting groups!
      for (const sector of outerSectors) {
        const sectorBLs = blackLanterns.filter((bl) => bl.alive && bl.location === sector);
        if (sectorBLs.length === 0) continue;

        const sectorLiving = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t && t.alive && t.location === sector);
        if (sectorLiving.length === 0) continue;

        // Reconstruct living hunting groups in this sector (preserving Day/Night subgroup hunting parties!)
        const subMap = new Map<string, TributeState[]>();
        const ungrouped: TributeState[] = [];
        for (const t of sectorLiving) {
          const sid = t.currentSubgroupId ?? t.lastHuntingSubgroupId ?? null;
          if (sid) {
            const arr = subMap.get(sid) ?? [];
            arr.push(t);
            subMap.set(sid, arr);
          } else {
            ungrouped.push(t);
          }
        }
        const livingHuntingGroups: TributeState[][] = Array.from(subMap.values());
        if (ungrouped.length > 0) {
          const shuffledUngrouped = [...ungrouped].sort(() => rng() - 0.5);
          const groupSize = shuffledUngrouped.length >= 6 ? 3 : shuffledUngrouped.length >= 4 ? 2 : shuffledUngrouped.length;
          for (let i = 0; i < shuffledUngrouped.length; i += groupSize) {
            livingHuntingGroups.push(shuffledUngrouped.slice(i, i + groupSize));
          }
        }

        // Partition the sector's Black Lanterns across the living hunting groups so paired squads actually fight!
        const shuffledSectorBLs = [...sectorBLs].sort(() => rng() - 0.5);
        const shuffledGroups = [...livingHuntingGroups].sort(() => rng() - 0.5);
        const blCursorCap = shuffledSectorBLs.length;
        let blCursor = 0;
        const perGroupTargetBL = Math.max(
          1,
          Math.ceil(shuffledSectorBLs.length / Math.max(1, shuffledGroups.length))
        );

        for (const hGroup of shuffledGroups) {
          if (blCursor >= blCursorCap) break;
          const liveGroupNow = hGroup.filter((t) => t.alive && t.location === sector);
          if (liveGroupNow.length === 0) continue;
          // ~92% clash chance when paired in the same sector
          if (rng() > 0.92) continue;

          const blSlice = shuffledSectorBLs.slice(blCursor, blCursor + perGroupTargetBL);
          blCursor += blSlice.length;
          if (blSlice.length === 0) continue;

          resolveBlackLanternRegularFight({
            state,
            sector,
            livingGroup: liveGroupNow,
            fullHuntingGroup: liveGroupNow,
            blPack: blSlice,
            isNight,
            phaseTag,
            rng,
            makeEntryId,
            killFn,
            logs,
            contextLabel: 'sector_hunt',
          });
        }
      }

      // Step 3: Central Power Battery Plaza ('cornucopia') — Black Lantern Bodyguards Intercept FIRST Before Any Attack on Nekron!
      const remainingAlive = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t && t.alive);

      if (remainingAlive.length > 0 && nekron.alive) {
        const remainingBLCount = blackLanterns.filter((bl) => bl.alive).length;
        const alreadyAtPlaza = remainingAlive.filter((t) => t.location === 'cornucopia');
        const rallyTarget =
          remainingBLCount === 0
            ? Math.min(remainingAlive.length, Math.max(5, Math.ceil(remainingAlive.length * 0.45)))
            : Math.min(remainingAlive.length, Math.max(3, Math.round(remainingAlive.length * 0.25)));
        if (alreadyAtPlaza.length < rallyTarget) {
          const reinforcements = remainingAlive
            .filter((t) => t.location !== 'cornucopia')
            .sort((a, b) => (b.powerLevel ?? 0) - (a.powerLevel ?? 0))
            .slice(0, rallyTarget - alreadyAtPlaza.length);
          for (const r of reinforcements) {
            r.location = 'cornucopia';
            alreadyAtPlaza.push(r);
          }
        }

        const strikeTeamCap = Math.max(5, Math.ceil(remainingAlive.length * 0.32));
        let strikeTeam = alreadyAtPlaza.slice(0, strikeTeamCap);
        const fullStrikeHuntingGroup = [...strikeTeam];

        // Check if Black Lanterns at the Central Power Battery intercept to protect Nekron!
        const plazaBLs = blackLanterns.filter((bl) => bl.alive && bl.location === 'cornucopia');
        let nekronProtectedByGuards = false;
        let brokeThroughGuards = false;

        if (strikeTeam.length > 0 && plazaBLs.length > 0) {
          const interceptChance =
            plazaBLs.length >= 3 ? 0.85 : plazaBLs.length === 2 ? 0.78 : 0.70;
          if (rng() < interceptChance) {
            // Uncapped Black Lantern swarm when living holdouts are down to a desperate last stand!
            const guardCapHere =
              remainingAlive.length <= 3
                ? plazaBLs.length
                : Math.max(2, Math.round(strikeTeam.length * 0.85));
            const interceptors = plazaBLs.slice(0, guardCapHere);
            const interceptorLabel =
              interceptors.length <= 8
                ? interceptors.map((b) => b.name).join(', ')
                : `${interceptors.slice(0, 6).map((b) => b.name).join(', ')}, and ${interceptors.length - 6} more`;
            const strikeLabel =
              strikeTeam.length <= 8
                ? strikeTeam.map((t) => t.name).join(', ')
                : `${strikeTeam.slice(0, 6).map((t) => t.name).join(', ')}, and ${strikeTeam.length - 6} more`;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: 'cornucopia',
              text: `NEKRON’S BODYGUARDS INTERCEPT! Guarding ${theme.locationLabels.cornucopia}, Black Lanterns ${interceptorLabel} surge in front of Nekron—forcing ${strikeLabel} to fight through the undead wall first!`,
              involvedIds: [...strikeTeam.map((t) => t.id), ...interceptors.map((b) => b.tributeId)],
              blackLanternIds: interceptors.map((b) => b.tributeId),
            });

            const guardFight = resolveBlackLanternRegularFight({
              state,
              sector: 'cornucopia',
              livingGroup: strikeTeam,
              fullHuntingGroup: fullStrikeHuntingGroup,
              blPack: interceptors,
              isNight,
              phaseTag,
              rng,
              makeEntryId,
              killFn,
              logs,
              contextLabel: 'nekron_guard',
            });

            strikeTeam = guardFight.survivingLiving;
            if (strikeTeam.length === 0) {
              nekronProtectedByGuards = true;
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: 'cornucopia',
                text: `UNTOUCHED LORD OF DEATH! Nekron’s Black Lantern bodyguards wipe out the entire Coalition strike team at ${theme.locationLabels.cornucopia} before anyone can even touch Nekron (${nekron.hp}/${nekron.maxHp} HP)!`,
                involvedIds: interceptors.map((b) => b.tributeId),
                blackLanternIds: interceptors.map((b) => b.tributeId),
              });
            } else if (guardFight.survivingBLs.length > 0) {
              nekronProtectedByGuards = true;
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: 'cornucopia',
                text: `THE UNDEAD WALL HOLDS! Surviving Black Lanterns ${guardFight.survivingBLs.map((b) => b.name).join(', ')} lock down ${strikeTeam.map((t) => t.name).join(', ')} at ${theme.locationLabels.cornucopia}, shielding Nekron (${nekron.hp}/${nekron.maxHp} HP) from any direct strike!`,
                involvedIds: [
                  ...strikeTeam.map((t) => t.id),
                  ...guardFight.survivingBLs.map((b) => b.tributeId),
                ],
                blackLanternIds: guardFight.survivingBLs.map((b) => b.tributeId),
              });
            } else {
              brokeThroughGuards = true;
            }
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: 'cornucopia',
              text: `FLANKING THE UNDEAD GUARD! ${strikeTeam.map((t) => t.name).join(', ')} slip past ${plazaBLs.map((b) => b.name).join(', ')} at ${theme.locationLabels.cornucopia} to strike directly at Nekron!`,
              involvedIds: [...strikeTeam.map((t) => t.id), ...plazaBLs.map((b) => b.tributeId)],
              blackLanternIds: plazaBLs.map((b) => b.tributeId),
            });
          }
        }

        if (!nekronProtectedByGuards && strikeTeam.length > 0) {
          const strikeColors = new Set<string>();
          for (const d of fullStrikeHuntingGroup) {
            if (d.alive && d.lanternColor && d.lanternColor !== 'Black') strikeColors.add(d.lanternColor);
            const sec = extractRegularLanternColor(d.secondaryPowerName ?? d.secondaryPowerCategory);
            if (d.alive && sec) strikeColors.add(sec);
          }
          const hasWhite = strikeTeam.some((d) => hasLanternColor(d, 'White'));
          const hasMultiCorps = strikeColors.size >= 2 || hasWhite;
          const hasEntity = strikeTeam.some((d) => Boolean(d.emotionalEntityName));
          const teamPower = strikeTeam.reduce(
            (sum, d) =>
              sum +
              (d.powerLevel ?? 2) +
              (d.secondaryPowerName ? 1.5 : 0) +
              (d.comicArtifactId ? 1.5 : 0) +
              (d.emotionalEntityName ? 3 : 0) +
              getLanternHuntingGroupMultiCorpsInfo(state, d, fullStrikeHuntingGroup).bonus * 0.8,
            0
          );

          const remainingBLsNow = blackLanterns.filter((bl) => bl.alive).length;
          const liveRatioBL = remainingBLsNow / Math.max(1, remainingAlive.length);
          const basePowerDmg =
            teamPower >= 10
              ? Math.max(2, Math.round(teamPower / 10.5))
              : teamPower >= 5 || rng() < 0.80
              ? 1
              : 0;
          let dmgToNekron =
            basePowerDmg +
            (hasWhite ? Math.max(3, Math.ceil(strikeTeam.length * 0.45)) : 0) +
            (strikeColors.size >= 3 ? 2 : strikeColors.size >= 2 ? 1 : 0) +
            (hasEntity ? 1 : 0);
          if (liveRatioBL >= 0.65 && remainingBLsNow >= 4 && dmgToNekron > 1) {
            dmgToNekron = Math.max(1, Math.floor(dmgToNekron * 0.62));
          } else if (liveRatioBL >= 0.30 && remainingBLsNow >= 2 && dmgToNekron > 1) {
            dmgToNekron = Math.max(1, Math.floor(dmgToNekron * 0.78));
          }

          nekron.hp = Math.max(0, nekron.hp - dmgToNekron);
          const teamNames =
            strikeTeam.length <= 8
              ? strikeTeam.map((d) => d.name).join(', ')
              : `${strikeTeam.slice(0, 6).map((d) => d.name).join(', ')}, and ${strikeTeam.length - 6} Coalition Lanterns`;

          if (nekron.hp <= 0) {
            nekron.alive = false;
            nekron.slayerNames = strikeTeam.map((d) => d.name);
            for (const bl of blackLanterns) {
              if (bl.alive) {
                const blTrib = state.tributes[bl.tributeId];
                if (blTrib) {
                  blTrib.blackLanternDestroyedCause = `crumbled to dust when ${teamNames} shattered Nekron in Brightest Day`;
                  blTrib.blackLanternDestroyedWhen = phaseTag;
                  recordLanternCorpsLeave(state, blTrib, 'Black', 'Nekron shattered in Brightest Day', phaseTag);
                }
              }
              bl.alive = false;
              bl.hp = 0;
            }
            for (const hero of strikeTeam) {
              hero.powerLevel = Math.min(12, (hero.powerLevel ?? 0) + 1);
              hero.spotlightPopularityBonus = (hero.spotlightPopularityBonus ?? 0) + 3;
              creditSpecialKill(hero, 'Nekron (Boss)', 1);
              recordPowerEvolutionTrigger(
                state,
                hero,
                'arena_event',
                'vanquishing Nekron to end the Blackest Night'
              );
            }
            endBlackestNightAndRestoreAlliances(state);
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: 'cornucopia',
              text: `BRIGHTEST DAY!! ${brokeThroughGuards ? 'Cutting through Nekron’s Black Lantern bodyguards and combining' : 'Combining'} every hue of the Emotional Spectrum at ${theme.locationLabels.cornucopia}, ${teamNames} unleash a blinding White-Light surge that SHATTERS NEKRON! Every Black Lantern crumbles to dust, the Blackest Night ends, and the temporary Coalition of Light dissolves—the Games resume!`,
              involvedIds: strikeTeam.map((d) => d.id),
            });

            // Black Lantern Power Battery Villain Mechanic (~0.5 avg per game where Nekron is defeated!)
            const evilSlayers = strikeTeam.filter((d) => d.alive && d.morality === 'evil');
            const otherLivingEvil = state.tributeOrder
              .map((id) => state.tributes[id])
              .filter((t) => t && t.alive && t.morality === 'evil' && !evilSlayers.some((e) => e.id === t.id));
            const batteryCandidate =
              evilSlayers.length > 0 && rng() < 0.72
                ? evilSlayers[Math.floor(rng() * evilSlayers.length)]
                : evilSlayers.length === 0 && otherLivingEvil.length > 0 && rng() < 0.34
                ? otherLivingEvil[Math.floor(rng() * otherLivingEvil.length)]
                : null;

            if (batteryCandidate && batteryCandidate.alive && batteryCandidate.lanternColor !== 'White') {
              preservePreBlackLanternRing(batteryCandidate);
              recordLanternCorpsLeave(state, batteryCandidate, null, 'Claimed Nekron’s Black Power Battery', phaseTag);
              batteryCandidate.hasBlackPowerBattery = true;
              batteryCandidate.isBlackLantern = true;
              batteryCandidate.becameBlackLanternWhen = batteryCandidate.becameBlackLanternWhen ?? phaseTag;
              batteryCandidate.blackLanternKills = batteryCandidate.blackLanternKills ?? 0;
              batteryCandidate.lanternColor = 'Black';
              batteryCandidate.comicAlignment = 'villain';
              batteryCandidate.powerName = 'Black Lantern Power Battery';
              batteryCandidate.powerCategory = 'Death Spectrum';
              batteryCandidate.powerMechanicId = 'symbiote_hunger';
              batteryCandidate.powerDescription =
                'Commands Nekron’s salvaged Black Lantern Power Battery, turning slain foes and fallen allies into loyal Black Lantern Minions.';
              batteryCandidate.secondaryPowerName = undefined;
              batteryCandidate.secondaryPowerCategory = undefined;
              batteryCandidate.secondaryPowerDescription = undefined;
              batteryCandidate.secondaryPowerMechanicId = undefined;
              batteryCandidate.powerLevel = Math.min(11, Math.max((batteryCandidate.powerLevel ?? 6) + 2, 9));
              batteryCandidate.ringCharge = 150;
              batteryCandidate.criticalInjuries = [];
              batteryCandidate.pendingCriticalDeath = false;
              recordLanternCorpsJoin(state, batteryCandidate, 'Black', 'black_revenant', phaseTag);
              syncBlackLanternMinionTeams(state);
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: 'cornucopia',
                text: `THE BLACK POWER BATTERY LIVES!! Before the smoke clears at ${theme.locationLabels.cornucopia}, ${batteryCandidate.name} lunges into the obsidian crater and claims Nekron’s pulsing BLACK LANTERN POWER BATTERY—becoming a formidable Lv ${batteryCandidate.powerLevel} Black Lantern master (+2.65 Death Aura) capable of raising slain foes and fallen allies as undead minions!`,
                involvedIds: [batteryCandidate.id],
                blackLanternIds: [batteryCandidate.id],
              });
            }
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: 'cornucopia',
              text: `COALITION OF LIGHT ASSAULT! ${brokeThroughGuards ? `Breaking past Nekron’s fallen bodyguards, ${teamNames} surge forward and sear` : `${teamNames} converge on ${theme.locationLabels.cornucopia}, searing`} Nekron with ${hasWhite ? 'White Life-Light' : hasMultiCorps ? 'united multi-Corps Spectrum fire' : 'desperate ring blasts'}${remainingBLsNow >= 3 ? ' (partially dampened by active Black Lanterns)' : ''} (${nekron.hp}/${nekron.maxHp} HP left)!`,
              involvedIds: strikeTeam.map((d) => d.id),
            });

            // Proportional Nekron Death Scythe reaping (scales cleanly with strike team size up to 100+ tributes!)
            const sortedStrike = [...strikeTeam].sort(
              (a, b) => (a.powerLevel ?? 0) + a.dex - ((b.powerLevel ?? 0) + b.dex)
            );
            const scytheTargets = Math.max(
              1,
              Math.min(sortedStrike.length, Math.ceil(sortedStrike.length * 0.42))
            );
            const baseNekronKill =
              strikeTeam.length <= 1 ? 0.50 : strikeTeam.length === 2 ? 0.42 : 0.36;
            const protectionMult = hasWhite ? 0.52 : hasMultiCorps ? 0.80 : 1.0;

            for (let sc = 0; sc < scytheTargets; sc++) {
              const victimCandidate = sortedStrike[sc];
              if (!victimCandidate || !victimCandidate.alive) continue;
              const swingDecay = Math.max(0.55, 1.0 - sc * 0.12);
              const swingChance = Math.min(0.76, baseNekronKill * protectionMult * swingDecay);
              if (rng() < swingChance) {
                logs.push({
                  id: makeEntryId(),
                  category: 'combat',
                  locationId: 'cornucopia',
                  text: `NEKRON’S DEATH SCYTHE! Swinging his obsidian scythe across ${theme.locationLabels.cornucopia}, Nekron extinguishes ${victimCandidate.name}’s light in a flash of void-black fire!`,
                  involvedIds: [victimCandidate.id],
                });
                killFn(victimCandidate, 'reaped by Nekron’s Death Scythe during the Blackest Night');
                if (!victimCandidate.alive) {
                  nekron.kills += 1;
                  nekron.killedNames.push(victimCandidate.name);
                }
              } else if (sc === 0 && rng() < 0.42) {
                victimCandidate.criticalInjuries.push({
                  id: makeEntryId(),
                  kind: 'wound',
                  bodyPart: 'stomach',
                  woundType: 'void-scythe frostburn',
                  isBlunt: false,
                  isBandaged: false,
                  halfDaysUnbandaged: 0,
                  daysRemaining: 2,
                  causedByName: 'Nekron, Lord of the Unliving',
                });
                logs.push({
                  id: makeEntryId(),
                  category: 'medical',
                  locationId: 'cornucopia',
                  text: `Nekron’s sweeping Death Scythe grazes ${victimCandidate.name} in ${theme.locationLabels.cornucopia}, leaving a chilling void-frostburn as Coalition shields hold!`,
                  involvedIds: [victimCandidate.id],
                });
              }
            }
          }
        }
      }

      // Check if ALL living tributes fell during Blackest Night -> Black Lantern Corps Victory!
      const finalAliveCheck = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t && t.alive);
      if (finalAliveCheck.length === 0 && world.blackestNightActive) {
        world.blackestNightVictory = true;
        world.blackestNightActive = false;
        state.gameOver = true;
        state.victorIds = [];
        state.victoryMessage =
          'THE BLACKEST NIGHT TRIUMPHS! Nekron and the Black Lantern Corps extinguish every living light across Oa. Death claims total victory.';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          text: `BLACK LANTERN CORPS VICTORY!! With the last spark of living light snuffed out across Oa, Nekron raises his obsidian scythe over a silent arena—the Blackest Night claims total dominion!`,
          involvedIds: [],
        });
      }
    }

    // 7F. White Lantern Ally Revival (ONLY revives a tribute who died OR a Black Lantern destroyed on THIS exact phase, immediately making them allies on the reviver's team!)
    if (!state.gameOver) {
      const livingWhites = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((m): m is TributeState => Boolean(m && m.alive && m.lanternColor === 'White' && m.whiteLanternAscended));
      if (livingWhites.length > 0) {
        if (!world.whiteLanternAllyRevivals) world.whiteLanternAllyRevivals = {};
        const preTeams = world.preBlackestNightTributeTeamIds ?? {};
        const phaseTag = `${isNight ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;
        const shatteredBLThisPhaseIds = new Set(
          (world.blackLanterns ?? [])
            .filter((b) => {
              if (b.alive) return false;
              const bt = state.tributes[b.tributeId];
              return Boolean(bt && matchesCurrentPhaseLabel(bt.blackLanternDestroyedWhen, phaseTag));
            })
            .map((b) => b.tributeId)
        );

        for (const reviver of livingWhites) {
          const usedCount = world.whiteLanternAllyRevivals[reviver.id] ?? 0;
          if (usedCount >= 1) continue;
          if (rng() >= 0.28) continue;

          const eligibleFallen = state.tributeOrder
            .map((id) => state.tributes[id])
            .filter((dead): dead is TributeState => {
              if (!dead || dead.alive || dead.id === reviver.id) return false;
              if (dead.revivedById) return false;
              // STRICT SAME-PHASE RULE: only tributes who died on THIS phase or Black Lanterns destroyed on THIS phase!
              if (!didDieOrFallAsBlackLanternOnPhase(state, dead, phaseTag)) return false;
              const reviverHatesDead = reviver.hatedTributes.some((h) => h.targetId === dead.id);
              const deadHatesReviver = dead.hatedTributes.some((h) => h.targetId === reviver.id);
              if (reviverHatesDead || deadHatesReviver) return false;
              const wasRomantic = Boolean(reviver.loverIds?.includes(dead.id) || dead.loverIds?.includes(reviver.id));
              const wasBloodOath = Boolean(reviver.bloodOathPartnerId === dead.id || dead.bloodOathPartnerId === reviver.id);
              const wasPreTeam = Boolean(preTeams[reviver.id] && preTeams[reviver.id] === preTeams[dead.id]);
              const wasPastTeammate = state.teamHistory.some(
                (tr) => tr.initialMemberIds.includes(reviver.id) && tr.initialMemberIds.includes(dead.id)
              );
              const sameDistrict = reviver.district === dead.district;
              const coalitionComrade = Boolean(world.blackestNightActive);
              const wasShatteredBLThisPhase = shatteredBLThisPhaseIds.has(dead.id);
              return (
                wasRomantic ||
                wasBloodOath ||
                wasPreTeam ||
                wasPastTeammate ||
                sameDistrict ||
                coalitionComrade ||
                wasShatteredBLThisPhase
              );
            });

          if (eligibleFallen.length === 0) continue;
          const fallen = eligibleFallen[eligibleFallen.length - 1];
          const wasFormerBL = Boolean(fallen.isBlackLantern || shatteredBLThisPhaseIds.has(fallen.id));

          // Perform White Lantern Ally Revival!
          fallen.alive = true;
          fallen.causeOfDeath = null;
          fallen.criticalInjuries = [];
          fallen.pendingCriticalDeath = false;
          fallen.hunger = Math.min(fallen.hunger, 1);
          fallen.thirst = Math.min(fallen.thirst, 1);
          fallen.location = reviver.location;
          fallen.ringCharge = 100;
          fallen.revivedById = reviver.id;
          fallen.separatedFromTeam = false;
          state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== fallen.id);
          state.deathLog = state.deathLog.filter((d) => d.tributeId !== fallen.id);

          // If the revived tribute was a Black Lantern (active or shattered this phase), purge the Black Ring & restore their original primary ring!
          let purgedBLNote = '';
          if (world.blackLanterns) {
            const bl = world.blackLanterns.find((b) => b.tributeId === fallen.id);
            if (bl) {
              bl.alive = false;
              bl.hp = 0;
            }
          }
          if (wasFormerBL) {
            recordLanternCorpsLeave(state, fallen, 'Black', `Purified and revived by White Lantern ${reviver.name}`, phaseTag);
            fallen.blackLanternDestroyedCause = `purified and restored to life by White Lantern ${reviver.name}`;
            fallen.blackLanternDestroyedWhen = phaseTag;
            fallen.isBlackLantern = false;
            fallen.isBlackLanternMinion = false;
            fallen.hasBlackPowerBattery = false;
            fallen.blackLanternMasterId = null;
            fallen.blackLanternMasterName = null;
            const restoredColor =
              fallen.preBlackLanternColor && fallen.preBlackLanternColor !== 'Black'
                ? fallen.preBlackLanternColor
                : 'Green';
            fallen.lanternColor = restoredColor;
            fallen.powerName = fallen.preBlackLanternPowerName ?? `${restoredColor} Lantern Ring (Restored)`;
            fallen.powerCategory = fallen.preBlackLanternPowerCategory ?? `${restoredColor} Spectrum`;
            fallen.powerMechanicId = getLanternDefaultMechanicId(restoredColor);
            fallen.comicAlignment = getLanternDefaultAlignment(restoredColor);
            fallen.powerDescription =
              fallen.preBlackLanternPowerDescription ??
              `Restored ${restoredColor} Lantern ring purified from the grip of the Blackest Night.`;
            recordLanternCorpsJoin(state, fallen, restoredColor, 'revived', phaseTag);
            purgedBLNote = `, shattering Death’s hold and restoring ${getPronouns(fallen).poss} original ${restoredColor} Power Ring`;
          }

          // Cleanly detach from any stale team before allying with reviver
          if (fallen.teamId && state.teams[fallen.teamId] && fallen.teamId !== reviver.teamId) {
            state.teams[fallen.teamId].memberIds = state.teams[fallen.teamId].memberIds.filter(
              (mid) => mid !== fallen.id
            );
          }

          // Immediately make the revived tribute allies with the White Lantern reviver!
          let allyNote = '';
          if (world.blackestNightActive) {
            const coal = state.teams.coalition_of_light;
            if (coal) {
              if (!coal.memberIds.includes(fallen.id)) coal.memberIds.push(fallen.id);
              fallen.teamId = 'coalition_of_light';
            }
            if (!world.preBlackestNightTeams) world.preBlackestNightTeams = {};
            if (!world.preBlackestNightTributeTeamIds) world.preBlackestNightTributeTeamIds = {};
            const savedReviverTeamId = world.preBlackestNightTributeTeamIds[reviver.id];
            if (savedReviverTeamId && world.preBlackestNightTeams[savedReviverTeamId]) {
              const savedTm = world.preBlackestNightTeams[savedReviverTeamId];
              if (!savedTm.memberIds.includes(fallen.id)) savedTm.memberIds.push(fallen.id);
              world.preBlackestNightTributeTeamIds[fallen.id] = savedReviverTeamId;
              const histRec = state.teamHistory.find((r) => r.id === savedReviverTeamId);
              if (histRec) {
                histRec.events.push({
                  id: `wljoin_${savedReviverTeamId}_${fallen.id}_${histRec.events.length}`,
                  phaseLabel: phaseTag,
                  kind: 'joined',
                  tributeIds: [fallen.id],
                  tributeNames: [fallen.name],
                  reason: `revived by White Lantern ${reviver.name}`,
                });
              }
              allyNote = ` and immediately joining ${reviver.name}’s alliance`;
            } else {
              const newSavedTeamId = `wl_ally_${reviver.id}_${fallen.id}`;
              world.preBlackestNightTeams[newSavedTeamId] = {
                id: newSavedTeamId,
                leaderId: reviver.id,
                memberIds: [reviver.id, fallen.id],
                location: reviver.location,
                trap: null,
              };
              world.preBlackestNightTributeTeamIds[reviver.id] = newSavedTeamId;
              world.preBlackestNightTributeTeamIds[fallen.id] = newSavedTeamId;
              state.teamHistory.push({
                id: newSavedTeamId,
                teamNumber: state.teamHistory.length + 1,
                initialLeaderName: reviver.name,
                initialMemberIds: [reviver.id, fallen.id],
                initialMemberNames: [reviver.name, fallen.name],
                formedPhaseLabel: phaseTag,
                formedNote: `forged when White Lantern ${reviver.name} revived ${fallen.name}`,
                endedPhaseLabel: null,
                endedReason: null,
                isActiveAtEnd: false,
                events: [],
              });
              allyNote = ` and immediately forging a lasting alliance with ${reviver.name}`;
            }
          } else if (reviver.teamId && state.teams[reviver.teamId]) {
            const tm = state.teams[reviver.teamId];
            if (!tm.memberIds.includes(fallen.id)) tm.memberIds.push(fallen.id);
            fallen.teamId = reviver.teamId;
            const histRec = state.teamHistory.find((r) => r.id === reviver.teamId);
            if (histRec) {
              histRec.events.push({
                id: `wljoin_${reviver.teamId}_${fallen.id}_${histRec.events.length}`,
                phaseLabel: phaseTag,
                kind: 'joined',
                tributeIds: [fallen.id],
                tributeNames: [fallen.name],
                reason: `revived by White Lantern ${reviver.name}`,
              });
            }
            allyNote = ` and immediately joining ${reviver.name}’s team`;
          } else {
            const newTeamId = `wl_ally_${reviver.id}_${fallen.id}`;
            state.teams[newTeamId] = {
              id: newTeamId,
              leaderId: reviver.id,
              memberIds: [reviver.id, fallen.id],
              location: reviver.location,
              trap: null,
            };
            reviver.teamId = newTeamId;
            fallen.teamId = newTeamId;
            state.teamHistory.push({
              id: newTeamId,
              teamNumber: state.teamHistory.length + 1,
              initialLeaderName: reviver.name,
              initialMemberIds: [reviver.id, fallen.id],
              initialMemberNames: [reviver.name, fallen.name],
              formedPhaseLabel: phaseTag,
              formedNote: `forged when White Lantern ${reviver.name} revived ${fallen.name}`,
              endedPhaseLabel: null,
              endedReason: null,
              isActiveAtEnd: false,
              events: [],
            });
            allyNote = ` and immediately forming an alliance with ${reviver.name}`;
          }

          // Clear any stale hostilities between the revived tribute and reviver's team
          const alliedIds =
            reviver.teamId && state.teams[reviver.teamId]
              ? state.teams[reviver.teamId].memberIds
              : [reviver.id];
          clearHostilityBetweenTributeAndTeam(state, fallen, alliedIds);

          world.whiteLanternAllyRevivals[reviver.id] = usedCount + 1;
          recordGoodDeedPerformed(reviver, `Revived fallen ally ${fallen.name} with the White Light of Life`);
          reviver.goodDeedsToward[fallen.id] = (reviver.goodDeedsToward[fallen.id] ?? 0) + 2;
          reviver.permanentGoodDeedsToward[fallen.id] = (reviver.permanentGoodDeedsToward[fallen.id] ?? 0) + 2;
          fallen.goodDeedsToward[reviver.id] = (fallen.goodDeedsToward[reviver.id] ?? 0) + 2;
          fallen.permanentGoodDeedsToward[reviver.id] = (fallen.permanentGoodDeedsToward[reviver.id] ?? 0) + 2;

          logs.push({
            id: makeEntryId(),
            category: 'revival',
            locationId: reviver.location,
            text: `WHITE LIGHT REVIVAL!! Channeling the radiant Entity of Life in ${theme.locationLabels[reviver.location]}, White Lantern ${reviver.name} commands "${fallen.name} of District ${fallen.district}—LIVE!" Blinding white fire restores ${wasFormerBL ? 'former Black Lantern ' : 'fallen '}${fallen.name} to life at ${reviver.name}’s side${purgedBLNote}${allyNote}!`,
            involvedIds: [reviver.id, fallen.id],
            revivedIds: [fallen.id, reviver.id],
          });
          currentLiving.push(fallen);
        }
      }
    }
    syncBlackLanternMinionTeams(state);
  }

  // =========================================================================
  // --- 8. BATMAN: GOTHAM CITY UNIQUE & PORTED SYSTEMS
  //        8A. Secret Identities & Matches Malone Decoys
  //        8B. Gargoyle Rooftop Verticality vs. Gotham Rainstorm Alley Grit
  //        8C. The Bat-Signal & Nighttime Predator Fear Aura vs. Daytime Sweeps
  //        8D. Arkham Asylum Containment Meter & Breakout Riots
  //        8E. Underworld Bounties & Assassin Contracts
  //        8F. Riddler Trophies & Detective Case-Board
  //        8G. Gotham Turf Control & Syndicate Perks
  //        8H. Fear-Toxin & Lazarus Madness Sanity Twists
  //        8I. Ally Lazarus Pit Body Recovery & Resurrection
  // =========================================================================
  if (universe === 'batman') {
    let currentLiving = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);

    // Tick down temporary Gotham buffs / Fear-Toxin turns & refresh rooftop mobility
    for (const m of currentLiving) {
      if (!m.hasRooftopMobility && hasRooftopMobilityPower(m)) {
        m.hasRooftopMobility = true;
      }
      if ((m.gothamPrepBoostTurns ?? 0) > 0) m.gothamPrepBoostTurns = (m.gothamPrepBoostTurns ?? 1) - 1;
      if ((m.gothamTurfBuffTurns ?? 0) > 0) m.gothamTurfBuffTurns = (m.gothamTurfBuffTurns ?? 1) - 1;
      if ((m.crimeAlleyGritTurns ?? 0) > 0) m.crimeAlleyGritTurns = (m.crimeAlleyGritTurns ?? 1) - 1;
      if ((m.fearToxinTurns ?? 0) > 0) m.fearToxinTurns = (m.fearToxinTurns ?? 1) - 1;
    }

    // 8A. Gotham Secret Identity Leaks (max 2/game) + High-INT Matches Malone / Body Double Decoy!
    const exposedDetectives = currentLiving.filter(
      (m) => m.secretIdentityStatus === 'exposed' && !m.secretIdDecoyUsed && m.int >= 3
    );
    if (exposedDetectives.length > 0 && rng() < 0.26) {
      const decoyVigilante = exposedDetectives[0];
      decoyVigilante.secretIdentityStatus = 'protected';
      decoyVigilante.secretIdDecoyUsed = true;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: decoyVigilante.location,
        text: `MATCHES MALONE DECOY! Planting forged GCPD CCTV footage and a staged body double in ${theme.locationLabels[decoyVigilante.location]}, ${decoyVigilante.name} discredits the Gotham unmasking—restoring ${getPronouns(decoyVigilante).poss} Protected Secret Identity (+12% stealth)!`,
        involvedIds: [decoyVigilante.id],
      });
    }

    const leaksSoFar = world.secretIdLeaksCount ?? 0;
    const protectedVigilantes = currentLiving.filter((m) => m.secretIdentityStatus === 'protected');
    if (
      state.config.comicSecretIdentityEnabled !== false &&
      leaksSoFar < 2 &&
      protectedVigilantes.length > 0 &&
      rng() < 0.11
    ) {
      const target = protectedVigilantes[Math.floor(rng() * protectedVigilantes.length)];
      const leaker = currentLiving.find(
        (o) =>
          o.id !== target.id &&
          (!target.teamId || o.teamId !== target.teamId) &&
          (o.comicAlignment === 'villain' || o.int >= 3)
      );
      target.secretIdentityStatus = 'exposed';
      world.secretIdLeaksCount = leaksSoFar + 1;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: target.location,
        text: leaker
          ? `GOTHAM IDENTITY UNMASKED!! Hacking Arkham’s broadcast tower, ${leaker.name} leaks ${target.name}’s civilian identity across every billboard in ${theme.locationLabels[target.location]}—ending ${getPronouns(target).poss} stealth edge and drawing +1.0 rogue hunter heat!`
          : `GOTHAM IDENTITY UNMASKED!! A Gotham Gazette drone snaps ${target.name} without a cowl in ${theme.locationLabels[target.location]}—ending ${getPronouns(target).poss} stealth edge and drawing +1.0 rogue hunter heat!`,
        involvedIds: leaker ? [leaker.id, target.id] : [target.id],
      });
    }

    // 8B. Gargoyle Rooftop Verticality vs. Gotham Rainstorm Alley Grit
    const rooftopFighters = currentLiving.filter((m) => m.hasRooftopMobility);
    const gothamStormGale = Boolean(state.isThunderstormPhase) || rng() < 0.18;
    world.hudsonStormGaleActive = gothamStormGale;
    if (rooftopFighters.length > 0) {
      if (gothamStormGale && rng() < 0.72) {
        const grounded = rooftopFighters.slice(0, 3);
        const primaryLoc = grounded[0]?.location ?? 'field';
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: primaryLoc,
          text: `GOTHAM STORM GALE! Howling rainstorms whip across Gotham’s spires—forcing ${grounded.map((g) => g.name).join(', ')} off the gargoyles to street level (−1.0 rooftop penalty; grounded brawlers, snipers & crime bosses surge with +1.0 Alley Grit)!`,
          involvedIds: grounded.map((g) => g.id),
        });
      } else if (!gothamStormGale && rng() < 0.24) {
        const grappler = rooftopFighters[Math.floor(rng() * rooftopFighters.length)];
        const altLocs = OUTER_LOCATIONS.filter((l) => l !== grappler.location);
        const nextLoc = altLocs[Math.floor(rng() * altLocs.length)];
        grappler.location = nextLoc;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: nextLoc,
          text: `GARGOYLE PERCH! Firing a grapple line through the Gotham mist, ${grappler.name} vaults into ${theme.locationLabels[nextLoc]}, seizing high-ground ambush advantage (+0.9 rooftop combat edge)!`,
          involvedIds: [grappler.id],
        });
      }
    }

    // 8C. The Bat-Signal & Nighttime Predator Fear Aura vs. Daytime Syndicate/SWAT Leverage
    world.batSignalActive = isNight;
    if (isNight && currentLiving.length >= 2) {
      const nightPredators = currentLiving.filter(isGothamPredatorSpecialist);
      const rattledFoes = currentLiving.filter(
        (m) =>
          !isGothamPredatorSpecialist(m) &&
          (m.courage === 'cowardly' || m.secretIdentityStatus === 'exposed' || m.comicAlignment === 'villain')
      );
      if (nightPredators.length > 0 && (state.dayNumber === 1 || rng() < 0.26)) {
        const stalker = nightPredators[Math.floor(rng() * nightPredators.length)];
        const nearbyRattled =
          rattledFoes.find((f) => f.location === stalker.location && (!stalker.teamId || f.teamId !== stalker.teamId)) ??
          rattledFoes[0];
        if (nearbyRattled) {
          nearbyRattled.insanityPoints = Math.min(
            (nearbyRattled.insanityThreshold ?? 4) + 5,
            (nearbyRattled.insanityPoints ?? 0) + 1
          );
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: stalker.location,
            text: `THE BAT-SIGNAL & PREDATOR FEAR AURA! As the Bat-Signal pierces the rainclouds over ${theme.locationLabels.cornucopia}, ${stalker.name}’s shadow-prowl rattles ${nearbyRattled.name} in ${theme.locationLabels[stalker.location]} (+1.25 Night Predator Aura; +1.0 ambush edge against shaken/exposed foes)!`,
            involvedIds: [stalker.id, nearbyRattled.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            text: `THE BAT-SIGNAL IGNITES! A blazing golden silhouette cuts through Gotham’s storm clouds atop ${theme.locationLabels.cornucopia}—vigilantes and shadow assassins surge with +1.25 Nighttime Predator Fear Aura!`,
            involvedIds: nightPredators.slice(0, 3).map((p) => p.id),
          });
        }
      }
    } else if (!isNight && currentLiving.length >= 3 && rng() < 0.20) {
      const daySpecs = currentLiving.filter(isGothamDaytimeSpecialist);
      if (daySpecs.length > 0) {
        const rep = daySpecs[Math.floor(rng() * daySpecs.length)];
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: rep.location,
          text: `GOTHAM DAYLIGHT OPERATIONS! With the Bat-Signal dark overhead, ${rep.name} coordinates street-level sightlines across ${theme.locationLabels[rep.location]} (Crime Bosses, Snipers, Mercenaries & SWAT gain +1.0 Daytime tactical leverage)!`,
          involvedIds: [rep.id],
        });
      }
    }

    // 8D. Arkham Asylum Containment Meter & Breakout Riots (1 breakout for ≤24 rosters, up to 2 for 36+ rosters)
    const inmates = (world.arkhamInmateIds ?? [])
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && !t.alive && t.isArkhamInmate));
    world.arkhamInmateIds = inmates.map((i) => i.id);
    const maxArkhamBreakouts = state.tributeOrder.length >= 36 ? 2 : 1;

    if (inmates.length > 0 && currentLiving.length >= 3 && (world.arkhamBreakoutCount ?? 0) < maxArkhamBreakouts) {
      const bossPressure = world.activeCrisisBoss?.alive ? 20 : 0;
      const tickGain = 8 + inmates.length * 5 + bossPressure;
      world.arkhamBreakoutMeter = Math.min(100, (world.arkhamBreakoutMeter ?? 0) + tickGain);

      if (world.arkhamBreakoutMeter >= 100) {
        const releaseCount = Math.min(2, inmates.length);
        const escaped = inmates.slice(0, releaseCount);
        const escapedNames: string[] = [];
        const involvedBreakout: string[] = [];

        for (const rogue of escaped) {
          const captorId = rogue.arkhamCaptorId;
          const captor = captorId ? state.tributes[captorId] : null;
          rogue.alive = true;
          rogue.isArkhamInmate = false;
          rogue.arkhamEscapedDay = state.dayNumber;
          rogue.causeOfDeath = null;
          rogue.killedById = null;
          rogue.bodyInaccessible = false;
          rogue.criticalInjuries = [];
          rogue.hunger = 0;
          rogue.thirst = 0;
          rogue.location = 'forest'; // Arkham Asylum Grounds!
          state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== rogue.id);
          state.deathLog = state.deathLog.filter((d) => d.tributeId !== rogue.id);
          world.arkhamInmateIds = world.arkhamInmateIds.filter((id) => id !== rogue.id);
          escapedNames.push(rogue.name);
          involvedBreakout.push(rogue.id);

          if (captor && captor.alive && captor.id !== rogue.id) {
            rogue.archNemesisId = captor.id;
            captor.archNemesisId = rogue.id;
            if (!rogue.hatedTributes.some((h) => h.targetId === captor.id)) {
              rogue.hatedTributes.push({
                targetId: captor.id,
                kind: 'pre_game_rival',
                reason: `locking ${getPronouns(rogue).obj} inside Arkham Asylum`,
              });
            }
            involvedBreakout.push(captor.id);
          }
        }

        world.arkhamBreakoutMeter = 0;
        world.arkhamBreakoutCount = (world.arkhamBreakoutCount ?? 0) + 1;
        const triggerPhrase = world.activeCrisisBoss?.alive
          ? `Exploiting the chaos unleashed by ${world.activeCrisisBoss.name}`
          : 'Short-circuiting the cellblock security grid during a Gotham storm surge';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'forest',
          text: `ARKHAM ASYLUM BREAKOUT!! ${triggerPhrase}, ${escapedNames.join(' & ')} smash out of their padded cells in ${theme.locationLabels.forest} and storm back into the Games with blazing Arch-Nemesis vendettas!`,
          involvedIds: Array.from(new Set(involvedBreakout)),
        });

        currentLiving = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t && t.alive);
      }
    }

    // 8E. Underworld Bounties & Assassin Contracts (Black Mask / Penguin Contracts)
    if (world.gothamBounty && (!world.gothamBounty.active || !state.tributes[world.gothamBounty.targetId]?.alive)) {
      world.gothamBounty = null;
    }
    if (!world.gothamBounty && currentLiving.length >= 4 && rng() < 0.30) {
      const posters = currentLiving.filter(
        (m) =>
          m.comicAlignment === 'villain' ||
          /crime boss|two-face|joker|riddler|falcone|mercenary/i.test(m.powerName ?? '')
      );
      if (posters.length > 0) {
        const poster = posters[Math.floor(rng() * posters.length)];
        const candidates = currentLiving
          .filter((m) => m.id !== poster.id && (!poster.teamId || m.teamId !== poster.teamId))
          .sort((a, b) => {
            const sa =
              (a.secretIdentityStatus === 'exposed' ? 10 : 0) +
              (a.kills ?? 0) * 4 +
              (a.powerLevel ?? 0);
            const sb =
              (b.secretIdentityStatus === 'exposed' ? 10 : 0) +
              (b.kills ?? 0) * 4 +
              (b.powerLevel ?? 0);
            return sb - sa;
          });
        const mark = candidates[0];
        if (mark) {
          const reason =
            mark.secretIdentityStatus === 'exposed'
              ? 'unmasked vigilante identity'
              : (mark.kills ?? 0) >= 2
              ? `leading Gotham threat (${mark.kills} takedowns)`
              : `high-priority Power Lv ${mark.powerLevel ?? 5} rival`;
          world.gothamBounty = {
            targetId: mark.id,
            targetName: mark.name,
            postedById: poster.id,
            postedByName: poster.name,
            reason,
            active: true,
          };
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: poster.location,
            text: `UNDERWORLD BOUNTY POSTED!! Broadcasting across Gotham’s encrypted crime-net from ${theme.locationLabels[poster.location]}, ${poster.name} places a Black Mask / Penguin contract on ${mark.name} (${reason}) — Mercenaries, Snipers & Assassins surge with +1.5 contract-hunting power!`,
            involvedIds: [poster.id, mark.id],
          });
        }
      }
    } else if (world.gothamBounty?.active && rng() < 0.25) {
      const mark = state.tributes[world.gothamBounty.targetId];
      if (mark && mark.alive) {
        const hunters = currentLiving.filter(
          (m) =>
            m.id !== mark.id &&
            m.location !== mark.location &&
            (!m.teamId || m.teamId !== mark.teamId) &&
            isGothamContractHunter(m)
        );
        if (hunters.length > 0) {
          const hunter = hunters[Math.floor(rng() * hunters.length)];
          hunter.location = mark.location;
          hunter.gothamBountyTargetId = mark.id;
          logs.push({
            id: makeEntryId(),
            category: 'movement',
            locationId: mark.location,
            text: `ASSASSIN CONTRACT TRACKING! Locking onto ${world.gothamBounty.postedByName}’s underworld bounty ping, ${hunter.name} slips into ${theme.locationLabels[mark.location]} to hunt ${mark.name} (+1.5 contract bonus)!`,
            involvedIds: [hunter.id, mark.id],
          });
        }
      }
    }

    // 8F. Riddler Trophies & Detective Case-Board
    const detectives = currentLiving.filter(
      (m) =>
        m.int >= 3 ||
        /detective|oracle|dark knight|riddler|waynetech|batcomputer/i.test(m.powerName ?? '')
    );
    if (detectives.length > 0 && rng() < 0.22) {
      const sleuth = detectives[Math.floor(rng() * detectives.length)];
      sleuth.riddlerCluesSolved = (sleuth.riddlerCluesSolved ?? 0) + 1;
      world.riddlerTrophiesSolved = (world.riddlerTrophiesSolved ?? 0) + 1;
      const p = getPronouns(sleuth);

      const strongestRival = currentLiving
        .filter((o) => o.id !== sleuth.id && (!sleuth.teamId || o.teamId !== sleuth.teamId))
        .sort((a, b) => (b.powerLevel ?? 0) - (a.powerLevel ?? 0))[0];

      if (!sleuth.discoveredWeaknessTargetId && strongestRival) {
        const wLabel = getWeaknessNameForTarget(strongestRival, 'batman');
        sleuth.discoveredWeaknessTargetId = strongestRival.id;
        sleuth.discoveredWeaknessLabel = wLabel;
        world.weaknessDiscoveriesCount = (world.weaknessDiscoveriesCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: sleuth.location,
          text: `RIDDLER CASE-BOARD SOLVED! Cracking a glowing emerald Riddler Trophy cipher in ${theme.locationLabels[sleuth.location]}, ${sleuth.name} unlocks a complete Batcomputer Contingency File on ${strongestRival.name} (${wLabel} — +3.5 counter edge)!`,
          involvedIds: [sleuth.id, strongestRival.id],
        });
      } else if (sleuth.criticalInjuries.length > 0 || sleuth.hunger >= 2) {
        if (sleuth.criticalInjuries.length > 0) sleuth.criticalInjuries.pop();
        sleuth.hunger = Math.max(0, sleuth.hunger - 2);
        sleuth.thirst = Math.max(0, sleuth.thirst - 2);
        sleuth.gothamPrepBoostTurns = Math.max(sleuth.gothamPrepBoostTurns ?? 0, 2);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: sleuth.location,
          text: `WAYNETECH BAT-DROP UNLOCKED! Solving a hidden Riddler Trophy puzzle in ${theme.locationLabels[sleuth.location]}, ${sleuth.name} pops a concealed rooftop WayneTech cache—mending wounds, restocking rations, and gaining +1.25 tactical prep!`,
          involvedIds: [sleuth.id],
        });
      } else {
        sleuth.gothamPrepBoostTurns = Math.max(sleuth.gothamPrepBoostTurns ?? 0, 2);
        if ((sleuth.powerLevel ?? 0) < 10 && rng() < 0.45) {
          sleuth.powerLevel = Math.min(10, (sleuth.powerLevel ?? 0) + 1);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: sleuth.location,
            text: `RIDDLER TRAP DISARMED! Following neon crime-scene clues through ${theme.locationLabels[sleuth.location]}, ${sleuth.name} neutralizes a lethal Riddler pressure-snare and salvages its hardware (+1 Power Lv → Lv ${sleuth.powerLevel} & +1.25 prep)!`,
            involvedIds: [sleuth.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: sleuth.location,
            text: `DETECTIVE CASE-BOARD BREAKTHROUGH! Piecing together Riddler clues and crime-scene forensics in ${theme.locationLabels[sleuth.location]}, ${sleuth.name} maps enemy patrol routes—gaining +1.25 tactical prep for ${p.poss} next clash!`,
            involvedIds: [sleuth.id],
          });
        }
      }
    }

    // 8G. Gotham Turf Control & Syndicate Perks (Wayne Tower, Arkham, Crime Alley, Ace Chemicals)
    if (currentLiving.length >= 2 && rng() < 0.22) {
      const holder = currentLiving[Math.floor(rng() * currentLiving.length)];
      const loc = holder.location;
      const locLabel = theme.locationLabels[loc];
      if (loc === 'cornucopia') {
        holder.gothamTurfBuffTurns = Math.max(holder.gothamTurfBuffTurns ?? 0, 2);
        holder.hunger = Math.max(0, holder.hunger - 1);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: loc,
          text: `GOTHAM TURF — WAYNE TOWER RECON! Holding the rooftop consoles at ${locLabel}, ${holder.name} taps WayneTech Bat-drone telemetry and emergency rations (+1.0 tactical turf edge)!`,
          involvedIds: [holder.id],
        });
      } else if (loc === 'forest') {
        if (holder.comicAlignment === 'villain') {
          holder.gothamTurfBuffTurns = Math.max(holder.gothamTurfBuffTurns ?? 0, 2);
          if (inmates.length > 0) {
            world.arkhamBreakoutMeter = Math.min(100, (world.arkhamBreakoutMeter ?? 0) + 12);
          }
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: loc,
            text: `GOTHAM TURF — ARKHAM CONTRABAND! Raiding a locked evidence locker in ${locLabel}, ${holder.name} arms up with confiscated rogue gear (+1.0 turf edge${inmates.length > 0 ? ' & agitates Arkham inmates +12%' : ''})!`,
            involvedIds: [holder.id],
          });
        } else {
          holder.insanityPoints = Math.max(0, (holder.insanityPoints ?? 0) - 1);
          holder.gothamTurfBuffTurns = Math.max(holder.gothamTurfBuffTurns ?? 0, 2);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: loc,
            text: `GOTHAM TURF — ARKHAM PATIENT DOSSIERS! Studying rogue psychological profiles in ${locLabel}, ${holder.name} steels ${getPronouns(holder).poss} composure and gains +1.0 tactical counter-edge!`,
            involvedIds: [holder.id],
          });
        }
      } else if (loc === 'field') {
        if ((holder.powerLevel ?? 0) <= 5) {
          holder.crimeAlleyGritTurns = Math.max(holder.crimeAlleyGritTurns ?? 0, 2);
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: loc,
            text: `GOTHAM TURF — CRIME ALLEY GRIT! Fighting with back-to-the-wall desperation in ${locLabel}, underdog ${holder.name} channels gritty street resilience (+1.5 Crime Alley comeback edge)!`,
            involvedIds: [holder.id],
          });
        } else {
          holder.gothamTurfBuffTurns = Math.max(holder.gothamTurfBuffTurns ?? 0, 2);
          holder.hunger = Math.max(0, holder.hunger - 1);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: loc,
            text: `GOTHAM TURF — NARROWS SYNDICATE STASH! Shaking down an abandoned black-market drop in ${locLabel}, ${holder.name} claims extra supplies and +1.0 street-turf leverage!`,
            involvedIds: [holder.id],
          });
        }
      } else if (loc === 'lake') {
        holder.gothamTurfBuffTurns = Math.max(holder.gothamTurfBuffTurns ?? 0, 2);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: loc,
          text: `GOTHAM TURF — ACE CHEMICALS PREP! Salvaging volatile reagent canisters along ${locLabel}, ${holder.name} rigs blinding chemical flash-bombs (+1.0 ambush turf edge)!`,
          involvedIds: [holder.id],
        });
      }
    }

    // 8H. Fear-Toxin & Lazarus Madness Sanity Twists
    // 1) Fear-Toxin exposure from Scarecrow Boss or Fear-Toxin Chemist sharing a sector
    const fearChemist = currentLiving.find((m) => /fear-toxin|scarecrow/i.test(m.powerName ?? ''));
    const scarecrowBossActive = world.activeCrisisBoss?.alive && world.activeCrisisBoss.id === 'batman_scarecrow_militia';
    if ((fearChemist || scarecrowBossActive) && rng() < 0.28) {
      const sourceLoc = scarecrowBossActive ? world.activeCrisisBoss!.location : fearChemist!.location;
      const victim = currentLiving.find(
        (m) =>
          m.location === sourceLoc &&
          m.id !== fearChemist?.id &&
          (!fearChemist?.teamId || m.teamId !== fearChemist.teamId) &&
          (m.fearToxinTurns ?? 0) <= 0
      );
      if (victim) {
        victim.fearToxinTurns = 2;
        victim.insanityPoints = Math.min((victim.insanityThreshold ?? 4) + 6, (victim.insanityPoints ?? 0) + 2);
        const canKnightfallSnap =
          victim.comicAlignment === 'hero' && (victim.comicAlignmentShifts ?? 0) < 2 && rng() < 0.38;
        if (canKnightfallSnap) {
          victim.comicAlignment = 'antihero';
          victim.morality = 'neutral';
          victim.comicAlignmentShifts = (victim.comicAlignmentShifts ?? 0) + 1;
          victim.crimeAlleyGritTurns = Math.max(victim.crimeAlleyGritTurns ?? 0, 2);
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: sourceLoc,
            text: `FEAR-TOXIN KNIGHTFALL SNAP!! Choking on drifting amber Fear-Toxin in ${theme.locationLabels[sourceLoc]}, ${victim.name} fights through nightmare hallucinations—snapping into a ruthless Anti-Hero (+2 Insanity, abandons restraint for +1.5 Knightfall edge)!`,
            involvedIds: fearChemist ? [fearChemist.id, victim.id] : [victim.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: sourceLoc,
            text: `FEAR-TOXIN HALLUCINATION! Swirling orange Fear-Toxin engulfs ${victim.name} in ${theme.locationLabels[sourceLoc]}, rattling ${getPronouns(victim).poss} mind (+2 Insanity & −1.5 combat focus for 2 phases)!`,
            involvedIds: fearChemist ? [fearChemist.id, victim.id] : [victim.id],
          });
        }
      }
    }

    // 2) Ongoing Lazarus Madness Sanity Episodes for resurrected tributes
    const lazarusMadTributes = currentLiving.filter((m) => m.lazarusMadnessActive);
    if (lazarusMadTributes.length > 0 && rng() < 0.30) {
      const mad = lazarusMadTributes[Math.floor(rng() * lazarusMadTributes.length)];
      const p = getPronouns(mad);
      const nearbyAlly = currentLiving.find(
        (o) =>
          o.id !== mad.id &&
          o.location === mad.location &&
          ((mad.teamId && o.teamId === mad.teamId) || o.id === mad.lazarusResurrectedById)
      );
      if (nearbyAlly && rng() < 0.55) {
        mad.insanityPoints = Math.min((mad.insanityThreshold ?? 4) + 6, (mad.insanityPoints ?? 0) + 1);
        if (!mad.hatedTributes.some((h) => h.targetId === nearbyAlly.id)) {
          mad.hatedTributes.push({
            targetId: nearbyAlly.id,
            kind: 'pre_game_rival',
            reason: 'Lazarus Pit paranoid delirium',
          });
        }
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: mad.location,
          text: `LAZARUS MADNESS EPISODE!! Emerald-eyed paranoia surges through ${mad.name} in ${theme.locationLabels[mad.location]}—${p.subj} turns wildly on ally ${nearbyAlly.name} with snarling distrust, shattering their bond!`,
          involvedIds: [mad.id, nearbyAlly.id],
        });
      } else {
        mad.insanityPoints = Math.min((mad.insanityThreshold ?? 4) + 6, (mad.insanityPoints ?? 0) + 1);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: mad.location,
          text: `LAZARUS BLOOD-FURY! Haunted by visions from beyond death in ${theme.locationLabels[mad.location]}, ${mad.name} laughs bitterly through the rain—fighting with terrifying +1.0 Lazarus berserk intensity!`,
          involvedIds: [mad.id],
        });
      }
    }

    // 8I. RARE HIDDEN LAZARUS PIT DISCOVERY & ALLY LAZARUS PIT RESURRECTION
    // Bringing a dead tribute back to life is ONLY possible with an actual subterranean Lazarus Pit—never a Lazarus Vial—and the Pit itself is rare to find!
    const pitLoc: LocationId = world.lazarusPitLocation ?? 'forest';
    world.lazarusPitLocation = pitLoc;

    // Step 0: Rare subterranean discovery roll while the Lazarus Pit remains hidden
    if (
      state.config.batmanLazarusPitEnabled !== false &&
      !world.lazarusPitDiscovered &&
      state.dayNumber >= 2 &&
      currentLiving.length >= 2
    ) {
      const explorersAtPit = currentLiving.filter((m) => m.location === pitLoc);
      if (explorersAtPit.length > 0) {
        const isLazarusSavvy = (t: TributeState): boolean => {
          const pName = (t.powerName ?? '').toLowerCase();
          return (
            t.int >= 4 ||
            pName.includes('league of shadows') ||
            pName.includes('detective') ||
            pName.includes('oracle') ||
            pName.includes('riddler') ||
            pName.includes('talon') ||
            pName.includes('court of owls') ||
            pName.includes('dark knight')
          );
        };
        // Prioritize savvy explorers when rolling once per phase for the sector
        const sortedExplorers = [...explorersAtPit].sort(
          (a, b) => (isLazarusSavvy(b) ? 1 : 0) - (isLazarusSavvy(a) ? 1 : 0)
        );
        const explorer = sortedExplorers[0];
        const rasPresentOrDefeated =
          (world.activeCrisisBoss?.id === 'ras_al_ghul' && world.activeCrisisBoss.location === pitLoc) ||
          world.crisisBossHistory.some((b) => b.id === 'ras_al_ghul' && !b.alive);
        let discoverChance = 0.008;
        if (isLazarusSavvy(explorer)) discoverChance += 0.012;
        if (rasPresentOrDefeated) discoverChance += 0.025;

        if (rng() < discoverChance) {
          world.lazarusPitDiscovered = true;
          world.lazarusPitDiscovererName = explorer.name;
          explorer.spotlightPopularityBonus = (explorer.spotlightPopularityBonus ?? 0) + 2;
          let healNote = '';
          if (explorer.criticalInjuries.length > 0) {
            explorer.criticalInjuries.shift();
            healNote = ` Emerald steam wafting from the cavern seals one of ${getPronouns(explorer).poss} critical wounds!`;
          }
          logs.push({
            id: makeEntryId(),
            category: 'gamemaker',
            locationId: pitLoc,
            text: `HIDDEN LAZARUS PIT DISCOVERED!! Pushing past collapsed League of Shadows seals beneath ${theme.locationLabels[pitLoc]}, ${explorer.name} unearths a boiling emerald subterranean Lazarus Pit—rumored capable of dragging a fallen ally back from the dead at the cost of their sanity!${healNote}`,
            involvedIds: [explorer.id],
          });
        }
      }
    }

    const revivalsSoFar = world.lazarusResurrectionsCount ?? 0;
    const maxLazarusRevivals = state.tributeOrder.length >= 36 ? 2 : 1;

    if (
      state.config.batmanLazarusPitEnabled !== false &&
      world.lazarusPitDiscovered &&
      revivalsSoFar < maxLazarusRevivals &&
      currentLiving.length >= 2
    ) {
      const performLazarusResurrection = (
        ally: TributeState,
        dead: TributeState
      ) => {
        const prevKillerId = dead.killedById;
        const prevKiller = prevKillerId ? state.tributes[prevKillerId] : null;
        const reviveLoc = pitLoc;

        dead.alive = true;
        dead.lazarusRevived = true;
        dead.lazarusResurrectedById = ally.id;
        dead.causeOfDeath = null;
        dead.killedById = null;
        dead.bodyInaccessible = false;
        dead.criticalInjuries = [];
        dead.hunger = 0;
        dead.thirst = 0;
        dead.location = reviveLoc;
        dead.spotlightPopularityBonus = (dead.spotlightPopularityBonus ?? 0) + 3;
        ally.carryingBodyForLazarusId = null;

        state.deathsThisCycle = state.deathsThisCycle.filter((d) => d.tributeId !== dead.id);
        state.deathLog = state.deathLog.filter((d) => d.tributeId !== dead.id);

        const warpSummary = applyLazarusPersonalityWarp(dead);
        world.lazarusResurrectionsCount = (world.lazarusResurrectionsCount ?? 0) + 1;

        // Rejoin ally's team if applicable
        if (ally.teamId && state.teams[ally.teamId] && !state.teams[ally.teamId].memberIds.includes(dead.id)) {
          state.teams[ally.teamId].memberIds.push(dead.id);
          dead.teamId = ally.teamId;
        }

        const vendettaNote =
          prevKiller && prevKiller.alive && prevKiller.id !== dead.id && prevKiller.id !== ally.id
            ? (() => {
                dead.archNemesisId = prevKiller.id;
                prevKiller.archNemesisId = dead.id;
                if (!dead.hatedTributes.some((h) => h.targetId === prevKiller.id)) {
                  dead.hatedTributes.push({
                    targetId: prevKiller.id,
                    kind: 'pre_game_rival',
                    reason: `killing ${getPronouns(dead).obj} before the Lazarus Pit revival`,
                  });
                }
                return `—and swearing immediate blood-vengeance on ${prevKiller.name}`;
              })()
            : '';

        logs.push({
          id: makeEntryId(),
          category: 'revival',
          locationId: reviveLoc,
          text: `LAZARUS PIT RESURRECTION!! ${ally.name} defies death by lowering fallen ally ${dead.name}’s body into the boiling emerald Lazarus Pit hidden beneath ${theme.locationLabels[reviveLoc]}! Gasping in glowing green steam, ${dead.name} claws back from the dead—forever changed in mind and temperament (${warpSummary})${vendettaNote}!`,
          involvedIds: prevKiller && prevKiller.alive ? [ally.id, dead.id, prevKiller.id] : [ally.id, dead.id],
          revivedIds: [dead.id],
        });
      };

      // Step 1: Any ally already carrying a fallen friend's body who reaches (or moves into) the discovered Lazarus Pit completes the ritual!
      let didReviveThisPhase = false;
      const bodyCarrier = currentLiving.find((m) => m.carryingBodyForLazarusId);
      if (bodyCarrier && bodyCarrier.carryingBodyForLazarusId) {
        const fallenFriend = state.tributes[bodyCarrier.carryingBodyForLazarusId];
        if (fallenFriend && !fallenFriend.alive && !fallenFriend.isArkhamInmate && !fallenFriend.lazarusRevived) {
          bodyCarrier.location = pitLoc;
          performLazarusResurrection(bodyCarrier, fallenFriend);
          didReviveThisPhase = true;
        } else {
          bodyCarrier.carryingBodyForLazarusId = null;
        }
      }

      // Step 2: Check living allies who have direct access to an eligible fallen ally's body
      if (!didReviveThisPhase) {
        const eligibleFallen = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter(
            (t) =>
              t &&
              !t.alive &&
              !t.isArkhamInmate &&
              !t.bodyInaccessible &&
              !t.lazarusRevived
          );

        const isTrustedAllyOfFallen = (ally: TributeState, dead: TributeState): boolean => {
          if (ally.id === dead.id) return false;
          if (dead.killedById === ally.id) return false;
          if (ally.hatedTributes.some((h) => h.targetId === dead.id)) return false;
          if (dead.teammateIdsAtDeath?.includes(ally.id)) return true;
          if (dead.loverId === ally.id || dead.loverIds?.includes(ally.id)) return true;
          if (dead.bloodOathPartnerId === ally.id) return true;
          if (dead.district === ally.district && !dead.hatedTributes.some((h) => h.targetId === ally.id)) {
            return true;
          }
          return false;
        };

        for (const dead of eligibleFallen) {
          // Ally must have access to the body (same sector where the fallen ally died!)
          const presentAllies = currentLiving.filter(
            (a) => a.location === dead.location && !a.carryingBodyForLazarusId && isTrustedAllyOfFallen(a, dead)
          );
          if (presentAllies.length === 0) continue;

          if (dead.location === pitLoc && rng() < 0.38) {
            performLazarusResurrection(presentAllies[0], dead);
            break;
          }
          if (dead.location !== pitLoc && rng() < 0.18) {
            // Ally recovers the body and hauls it toward the discovered subterranean Lazarus Pit!
            const rescuer = presentAllies[0];
            rescuer.carryingBodyForLazarusId = dead.id;
            logs.push({
              id: makeEntryId(),
              category: 'movement',
              locationId: rescuer.location,
              text: `LAZARUS BODY RECOVERY! Refusing to leave fallen ally ${dead.name} behind in ${theme.locationLabels[dead.location]}, ${rescuer.name} lifts ${dead.name}’s body and sets out through Gotham’s storm tunnels toward the discovered Lazarus Pit beneath ${theme.locationLabels[pitLoc]}!`,
              involvedIds: [rescuer.id, dead.id],
            });
            break;
          }
        }
      }
    }
  }

  // --- RETROACTIVE SUPERHERO BIOME SIGNATURE ENCOUNTERS ---
  const postLiving = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  if (postLiving.length >= 2 && state.dayNumber >= 2) {
    // 1. X-Men: Orbital Sentinel Drop-Pod
    if (state.config.arenaThemeId === 'xmen_mansion' && !world.activeCrisisBoss && rng() < 0.20) {
      const target = postLiving[Math.floor(rng() * postLiving.length)];
      const locName = theme.locationLabels[target.location];
      const mutantPower = (target.powerLevel ?? 4) + target.str + target.dex + rng() * 5;
      if (mutantPower >= 14) {
        target.donationFund = (target.donationFund ?? 0) + 16;
        if ((target.powerDampenedTurns ?? 0) > 0) target.powerDampenedTurns = 0;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: target.location,
          text: `SENTINEL DROP-POD! A Trask orbital pod craters into ${locName} and unfolds a Mark IV Mutant-Hunter Sentinel—${target.name} unleashes ${target.powerName ?? 'mutant fury'} to rip its optical core apart (+16 sponsor funds)!`,
          involvedIds: [target.id],
        });
      } else {
        target.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'burn',
          bodyPart: rng() < 0.5 ? 'right arm' : 'stomach',
          daysRemaining: 3,
          causedByName: 'Trask Sentinel Drop-Pod',
        });
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `SENTINEL DROP-POD! "MUTANT DETECTED!" A dropped Trask Mark IV Sentinel blasts ${target.name} with a palm-plasma beam across ${locName} before ${target.name} scrambles into cover!`,
          involvedIds: [target.id],
        });
      }
    }

    // 2. Marvel Universe: Symbiote Hive Spill
    if (state.config.arenaThemeId === 'marvel_universe' && rng() < 0.19) {
      const target = postLiving[Math.floor(rng() * postLiving.length)];
      const locName = theme.locationLabels[target.location];
      const symRoll = rng();
      if (symRoll < 0.55 && (target.powerLevel ?? 5) < 12) {
        target.powerLevel = Math.min(12, (target.powerLevel ?? 5) + 1);
        target.insanityPoints = Math.min(target.insanityThreshold, target.insanityPoints + 1);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: target.location,
          text: `SYMBIOTE HIVE SPILL! A cracked Klyntar containment cylinder floods ${locName} with writhing obsidian tendrils—a rogue symbiote bonds onto ${target.name}, amplifying ${target.name}’s power to Lv.${target.powerLevel} while whispering violent impulses!`,
          involvedIds: [target.id],
        });
      } else if ((target.powerLevel ?? 4) + target.dex + rng() * 4 >= 12) {
        target.donationFund = (target.donationFund ?? 0) + 12;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: target.location,
          text: `SYMBIOTE HIVE SPILL! Feral Klyntar spawns erupt across ${locName}, but ${target.name} drives them off with ringing metallic concussion shocks (+12 sponsor funds)!`,
          involvedIds: [target.id],
        });
      } else {
        target.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'laceration',
          bodyPart: 'left arm',
          daysRemaining: 3,
          causedByName: 'feral Klyntar symbiote spawn',
        });
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `SYMBIOTE HIVE SPILL! A ruptured Klyntar vat unleashes fanged black tendrils in ${locName}, slashing ${target.name} before recoiling from a sparking conduit!`,
          involvedIds: [target.id],
        });
      }
    }

    // 3. Green Lantern: Sinestro Yellow-Ring Ambush
    if (state.config.arenaThemeId === 'green_lantern_oa' && !world.blackestNightActive && rng() < 0.19) {
      const nonYellow = postLiving.filter((t) => t.lanternColor !== 'Yellow');
      if (nonYellow.length > 0) {
        const target = nonYellow[Math.floor(rng() * nonYellow.length)];
        const locName = theme.locationLabels[target.location];
        const courageBonus = target.courage === 'brave' ? 4.5 : target.courage === 'neutral' ? 2.5 : 0.5;
        const resolveScore = (target.powerLevel ?? 5) + courageBonus + rng() * 4;
        if (resolveScore >= 13) {
          target.donationFund = (target.donationFund ?? 0) + 18;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `SINESTRO YELLOW-RING AMBUSH! Sinestro Corps raiders swoop into ${locName} wielding razor-toothed constructs of pure fear, but ${target.name} holds ${getPronouns(target).poss} nerve and shatters the yellow constructs in a blinding flash (+18 sponsor funds)!`,
            involvedIds: [target.id],
          });
        } else {
          target.insanityPoints = Math.min(target.insanityThreshold, target.insanityPoints + 1);
          target.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            woundType: 'laceration',
            bodyPart: rng() < 0.5 ? 'stomach' : 'right arm',
            daysRemaining: 3,
            causedByName: 'Sinestro Corps Yellow-Ring ambush',
          });
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `SINESTRO YELLOW-RING AMBUSH! Blazing amber fear-constructs strike ${target.name} out of the dark above ${locName}—rattling ${target.name}’s resolve and carving a searing wound before the raiders peel away!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  enforceAllCriticalInjuryIncapacitations(state, logs, comicPhaseLabel);
  return logs;
}

function getLanternOathForColor(color?: string): string {
  switch (color) {
    case 'Yellow':
      return 'In blackest day, in brightest night, beware your fears made into light!';
    case 'Red':
      return 'With blood and rage of crimson red, we burn you all—that is your fate!';
    case 'Blue':
      return 'In fearful day, in raging night, with strong hearts full, our souls ignite—all will be well!';
    case 'Violet':
      return 'For hearts long lost and full of fright, accept our ring and join our fight—love conquers all!';
    case 'Orange':
      return 'What’s mine is mine and mine and mine, not yours!';
    case 'Indigo':
      return 'Tor lorek san, bor nakka mur—Nok! Compassion guides our light!';
    case 'White':
      return 'In brightest day there will be light, to cleanse the soul and set wrongs right!';
    case 'Black':
      return 'The Blackest Night falls from the skies; the darkness grows as all light dies!';
    default:
      return 'In brightest day, in blackest night, no evil shall escape my sight—beware my power, Green Lantern’s light!';
  }
}

function describeBlackLanternRelationship(
  deadTribute: TributeState | undefined,
  target: TributeState
): string {
  if (!deadTribute) return 'drawn to living emotion';
  if (deadTribute.killedById === target.id) return 'seeking vengeance on their killer';
  if (deadTribute.loverIds?.includes(target.id) || deadTribute.loverId === target.id) {
    return 'haunting their former lover';
  }
  if (deadTribute.teammateIdsAtDeath?.includes(target.id)) {
    return 'hunting a former ally';
  }
  if (deadTribute.hatedTributes?.some((h) => h.targetId === target.id) || deadTribute.archNemesisId === target.id) {
    return 'stalking a sworn enemy';
  }
  if (deadTribute.district === target.district) {
    return `calling out to District ${target.district} partner`;
  }
  return 'drawn to bright living emotion';
}

function collectBlackLanternTargetIds(state: EngineState, dead: TributeState): string[] {
  const ordered: string[] = [];
  const push = (id?: string | null) => {
    if (!id || id === dead.id || ordered.includes(id)) return;
    if (state.tributes[id]?.alive) ordered.push(id);
  };
  // Priority: Killer -> Lovers -> Former Allies/Teammates -> Arch-Nemesis & Hated Enemies -> District Partner
  push(dead.killedById);
  push(dead.loverId);
  for (const lid of dead.loverIds ?? []) push(lid);
  for (const tid of dead.teammateIdsAtDeath ?? []) push(tid);
  push(dead.archNemesisId);
  for (const h of dead.hatedTributes ?? []) push(h.targetId);
  for (const id of state.tributeOrder) {
    const other = state.tributes[id];
    if (other && other.alive && other.district === dead.district) {
      push(other.id);
    }
  }
  return ordered;
}

function createBlackLanternFromDead(
  state: EngineState,
  dead: TributeState
): NonNullable<NonNullable<EngineState['comicWorldState']>['blackLanterns']>[number] {
  const blPower = Math.max(5, Math.min(11, (dead.powerLevel ?? 4) + 2));
  const blHp = blPower >= 9 ? 2 : 1;
  return {
    tributeId: dead.id,
    name: dead.name,
    district: dead.district,
    location: dead.location,
    spawnLocation: dead.location,
    hp: blHp,
    maxHp: blHp,
    alive: true,
    powerLevel: blPower,
    kills: 0,
    killedNames: [],
    targetIds: collectBlackLanternTargetIds(state, dead),
  };
}

/**
 * Triggers The Blackest Night Rising event:
 *  - Spawns Nekron at 'cornucopia' (Central Power Battery Plaza)
 *  - Reanimates 2–4 fallen tributes as Black Lanterns in the exact location where each tribute died
 *  - Links each Black Lantern to living tributes they had relationships with (killer, allies, lovers, enemies)
 *  - Saves prior alliances and unites ALL living tributes into the temporary Coalition of Light alliance
 */
export function startBlackestNightEvent(
  state: EngineState,
  makeEntryId: () => string,
  phaseLabel?: string
): LogEntry[] {
  const world = ensureComicWorldState(state);
  if (state.config.greenLanternBlackestNightEnabled === false) {
    world.blackestNightPendingEvent = false;
    world.blackestNightActive = false;
    return [];
  }
  const theme = getArenaTheme(state.config.arenaThemeId);
  const logs: LogEntry[] = [];
  const bnPhaseTag = phaseLabel ?? `${state.isNightPhase ? 'Night' : 'Day'} ${Math.max(1, state.dayNumber)}`;

  world.blackestNightPendingEvent = false;
  world.blackestNightTriggered = true;
  world.blackestNightActive = true;
  world.blackestNightMeter = 100;

  // Any roaming Crisis Boss already on Oa refuses to yield and stays to clash with the Black Lantern swarm!
  if (world.activeCrisisBoss && world.activeCrisisBoss.alive) {
    const stayingBoss = world.activeCrisisBoss.name;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: world.activeCrisisBoss.location,
      text: `COSMIC COLLISION! Refusing to cede Oa to the dead, ${stayingBoss} unleashes full power against the encroaching Black Lantern swarm!`,
      involvedIds: [],
    });
  }

  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  const dead = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && !t.alive);

  // Save prior alliances so they can be cleanly restored once Nekron falls!
  const savedTeams: Record<string, (typeof state.teams)[string]> = {};
  for (const [tid, tm] of Object.entries(state.teams)) {
    savedTeams[tid] = {
      ...tm,
      memberIds: [...tm.memberIds],
    };
  }
  const savedTributeTeamIds: Record<string, string | null> = {};
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t) savedTributeTeamIds[id] = t.teamId;
  }
  world.preBlackestNightTeams = savedTeams;
  world.preBlackestNightTributeTeamIds = savedTributeTeamIds;

  // Unite ALL living tributes in the temporary Coalition of Light alliance
  if (living.length > 0) {
    const commander =
      [...living].sort(
        (a, b) =>
          (b.comicAlignment === 'hero' ? 3 : 0) +
          (b.powerLevel ?? 0) -
          ((a.comicAlignment === 'hero' ? 3 : 0) + (a.powerLevel ?? 0))
      )[0] ?? living[0];
    state.teams = {
      coalition_of_light: {
        id: 'coalition_of_light',
        leaderId: commander.id,
        memberIds: living.map((t) => t.id),
        location: commander.location,
        trap: null,
      },
    };
    for (const t of living) {
      t.teamId = 'coalition_of_light';
      t.ringCharge = Math.max(t.ringCharge ?? 100, 85);
    }
  }

  // Spawn Nekron at the Central Power Battery Plaza ('cornucopia') — proportional to living Coalition size with no small-roster cap!
  const nekronMaxHp = Math.max(6, Math.round(living.length * 0.45) + 3);
  world.nekronState = {
    location: 'cornucopia',
    hp: nekronMaxHp,
    maxHp: nekronMaxHp,
    alive: true,
    kills: 0,
    killedNames: [],
    slayerNames: [],
  };

  logs.push({
    id: makeEntryId(),
    category: 'arena',
    locationId: 'cornucopia',
    text: `THE BLACKEST NIGHT RISES!! The sky above Oa fractures into pitch-black void—NEKRON, LORD OF THE UNLIVING (${nekronMaxHp}/${nekronMaxHp} HP), tears out of the ground at ${theme.locationLabels.cornucopia}, driving his obsidian Death Scythe into the plaza!`,
    involvedIds: [],
  });

  // Reanimate EVERY SINGLE dead tribute as a Black Lantern in the EXACT location where they died!
  const rankedDead = [...dead].sort((a, b) => {
    const scoreA = collectBlackLanternTargetIds(state, a).length * 3 + (a.powerLevel ?? 0);
    const scoreB = collectBlackLanternTargetIds(state, b).length * 3 + (b.powerLevel ?? 0);
    return scoreB - scoreA;
  });
  const spawnedBLs = rankedDead.map((d) => {
    preservePreBlackLanternRing(d);
    recordLanternCorpsLeave(state, d, null, 'Reanimated during Blackest Night', bnPhaseTag);
    d.isBlackLantern = true;
    d.becameBlackLanternWhen = d.becameBlackLanternWhen ?? bnPhaseTag;
    d.blackLanternKills = d.blackLanternKills ?? 0;
    d.lanternColor = 'Black';
    d.secondaryPowerName = undefined;
    d.secondaryPowerCategory = undefined;
    d.secondaryPowerDescription = undefined;
    d.secondaryPowerMechanicId = undefined;
    recordLanternCorpsJoin(state, d, 'Black', 'black_revenant', bnPhaseTag);
    return createBlackLanternFromDead(state, d);
  });
  world.blackLanterns = spawnedBLs;

  if (spawnedBLs.length <= 16) {
    for (const bl of spawnedBLs) {
      const primaryTarget = bl.targetIds[0] ? state.tributes[bl.targetIds[0]] : null;
      const deadObj = state.tributes[bl.tributeId];
      const targetPhrase = primaryTarget
        ? `—immediately fixing glowing black eyes on ${primaryTarget.name} (${describeBlackLanternRelationship(deadObj, primaryTarget)})`
        : '—scanning the arena for living hearts';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: bl.location,
        text: `“${bl.name.toUpperCase()} OF DISTRICT ${bl.district} — RISE!” A Black Power Ring slams onto ${bl.name}’s corpse in ${theme.locationLabels[bl.location]}, reanimating them as a Black Lantern Revenant${targetPhrase}!`,
        involvedIds: primaryTarget ? [bl.tributeId, primaryTarget.id] : [bl.tributeId],
        blackLanternIds: [bl.tributeId],
      });
    }
  } else if (spawnedBLs.length > 0) {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: 'cornucopia',
      text: `“FALLEN OF OA — RISE!” A storm of obsidian rings rains across every sector, reanimating ALL ${spawnedBLs.length} dead tributes into Nekron’s Black Lantern Corps!`,
      involvedIds: spawnedBLs.map((b) => b.tributeId),
      blackLanternIds: spawnedBLs.map((b) => b.tributeId),
    });
    const byLoc: Record<LocationId, typeof spawnedBLs> = {
      cornucopia: [],
      forest: [],
      field: [],
      lake: [],
    };
    for (const bl of spawnedBLs) {
      byLoc[bl.location].push(bl);
    }
    for (const loc of ['cornucopia', 'forest', 'field', 'lake'] as LocationId[]) {
      const group = byLoc[loc];
      if (group.length === 0) continue;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: loc,
        text: `BLACK LANTERNS RISE IN ${theme.locationLabels[loc].toUpperCase()} (${group.length}): ${group.map((b) => `${b.name} (D${b.district})`).join(', ')} tear free of death chanting “FLESH…”!`,
        involvedIds: group.map((b) => b.tributeId),
        blackLanternIds: group.map((b) => b.tributeId),
      });
    }
  }

  logs.push({
    id: makeEntryId(),
    category: 'social',
    locationId: 'cornucopia',
    text: `COALITION OF LIGHT FORMED! Setting aside every Spectrum war and District grudge, ALL ${living.length} living tributes unite in a temporary arena-wide alliance to destroy the Black Lantern hunting packs and vanquish Nekron at ${theme.locationLabels.cornucopia}!`,
    involvedIds: living.map((t) => t.id),
  });

  return logs;
}

/**
 * Ends Blackest Night and reforms alliances dynamically based on current social bonds:
 * - Romances and Blood Oaths / Protective Pacts are ALWAYS placed together on the same team.
 * - Tributes who now hate someone on their pre-Blackest Night team are strongly inclined to leave instead of rejoining.
 * - Tributes who grew to like someone (good deeds / spared / shared crisis bond) are much more likely to form or join a team with them.
 */
export function endBlackestNightAndRestoreAlliances(state: EngineState): void {
  const world = ensureComicWorldState(state);
  world.blackestNightActive = false;

  const savedTeams = world.preBlackestNightTeams ?? {};
  const savedTeamIds = world.preBlackestNightTributeTeamIds ?? {};

  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));

  // Clear dead tributes & expired White Lantern buffs
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t) continue;
    t.teamId = null;
    if (t.alive && t.whiteLanternAscended && t.lanternColor !== 'White') {
      t.whiteLanternAscended = false;
      t.whiteLanternAscendedTurns = 0;
    }
  }

  world.preBlackestNightTeams = undefined;
  world.preBlackestNightTributeTeamIds = undefined;

  if (isGreenLanternCorpsTeamsMode(state)) {
    state.teams = {};
    world.corpsTeamsInitialized = true;
    syncGreenLanternCorpsTeams(state);
    return;
  }

  const livingIdSet = new Set(living.map((t) => t.id));

  const hatesOther = (a: TributeState, bId: string): boolean =>
    Boolean(
      a.hatedTributes?.some((h) => h.targetId === bId) ||
        a.formerBetrayedIds?.includes(bId) ||
        a.killedLoverOfIds?.includes(bId) ||
        a.killedAllyGrudges?.some((g) => g.killerId === bId) ||
        a.pactVengefulTargetIds?.includes(bId)
    );

  const pairHates = (a: TributeState, b: TributeState): boolean =>
    hatesOther(a, b.id) || hatesOther(b, a.id);

  const pairLikeScore = (a: TributeState, b: TributeState): number => {
    let score = 0;
    score += (a.goodDeedsToward?.[b.id] ?? 0) + (b.goodDeedsToward?.[a.id] ?? 0);
    score +=
      Math.min(2, a.permanentGoodDeedsToward?.[b.id] ?? 0) +
      Math.min(2, b.permanentGoodDeedsToward?.[a.id] ?? 0);
    if (a.sparedByIds?.includes(b.id)) score += 2;
    if (b.sparedByIds?.includes(a.id)) score += 2;
    return score;
  };

  const isHardBonded = (a: TributeState, b: TributeState): boolean =>
    a.loverId === b.id ||
    b.loverId === a.id ||
    Boolean(a.loverIds?.includes(b.id)) ||
    Boolean(b.loverIds?.includes(a.id)) ||
    a.bloodOathPartnerId === b.id ||
    b.bloodOathPartnerId === a.id;

  // 1. Build guaranteed hard-bonded clusters (Union-Find over Romances & Blood Oaths / Protective Pacts)
  const parent = new Map<string, string>();
  for (const t of living) parent.set(t.id, t.id);
  const find = (x: string): string => {
    let cur = x;
    while (parent.get(cur) !== cur) {
      cur = parent.get(cur)!;
    }
    let walk = x;
    while (walk !== cur) {
      const nxt = parent.get(walk)!;
      parent.set(walk, cur);
      walk = nxt;
    }
    return cur;
  };
  const unite = (x: string, y: string) => {
    const rx = find(x);
    const ry = find(y);
    if (rx !== ry) parent.set(ry, rx);
  };

  for (let i = 0; i < living.length; i++) {
    for (let j = i + 1; j < living.length; j++) {
      if (isHardBonded(living[i], living[j])) {
        unite(living[i].id, living[j].id);
      }
    }
  }

  const hardClustersMap = new Map<string, TributeState[]>();
  for (const t of living) {
    const root = find(t.id);
    const list = hardClustersMap.get(root) ?? [];
    list.push(t);
    hardClustersMap.set(root, list);
  }

  // 2. Assign each hard cluster to a reformed group:
  //    - Check whether members want to return to their pre-crisis team (avoiding hated former teammates)
  //    - Otherwise keep as an independent group (to be merged with liked allies next)
  let reformedSeq = 0;
  const nextReformedId = () => `reformed_team_${state.dayNumber}_${++reformedSeq}`;
  const groups: { id: string; members: TributeState[] }[] = [];
  const groupByOldTeamId = new Map<string, { id: string; members: TributeState[] }>();

  const clusterList = Array.from(hardClustersMap.values());
  for (const cluster of clusterList) {
    // Check most common pre-crisis team among members of this cluster
    const oldCounts = new Map<string, number>();
    for (const m of cluster) {
      const oldTid = savedTeamIds[m.id];
      if (oldTid && oldTid !== 'coalition_of_light' && savedTeams[oldTid]) {
        oldCounts.set(oldTid, (oldCounts.get(oldTid) ?? 0) + 1);
      }
    }
    let bestOldTid: string | null = null;
    let bestOldCount = 0;
    for (const [oldTid, cnt] of oldCounts.entries()) {
      if (cnt > bestOldCount) {
        bestOldCount = cnt;
        bestOldTid = oldTid;
      }
    }

    let rejoinOldTeam = false;
    if (bestOldTid && savedTeams[bestOldTid]) {
      const oldPeers = savedTeams[bestOldTid].memberIds
        .filter((mid) => livingIdSet.has(mid) && !cluster.some((c) => c.id === mid))
        .map((mid) => state.tributes[mid])
        .filter((p): p is TributeState => Boolean(p && p.alive));

      if (oldPeers.length > 0) {
        const hasHateWithOldPeer = cluster.some((m) =>
          oldPeers.some((p) => pairHates(m, p))
        );
        const totalLikeWithOldPeer = cluster.reduce(
          (sum, m) => sum + oldPeers.reduce((s, p) => s + pairLikeScore(m, p), 0),
          0
        );
        // Much less likely to return if anyone hates an old teammate (12%); otherwise high chance boosted by likes
        const rejoinChance = hasHateWithOldPeer
          ? 0.12
          : Math.min(0.95, 0.72 + totalLikeWithOldPeer * 0.08);
        rejoinOldTeam = Math.random() < rejoinChance;
      }
    }

    if (rejoinOldTeam && bestOldTid) {
      let existingGroup = groupByOldTeamId.get(bestOldTid);
      if (!existingGroup) {
        existingGroup = {
          id: bestOldTid,
          members: [],
        };
        groupByOldTeamId.set(bestOldTid, existingGroup);
        groups.push(existingGroup);
      }
      // Double-check hatred against already-placed members of this restored group
      const conflictWithPlaced = existingGroup.members.some((placed) =>
        cluster.some((m) => pairHates(m, placed))
      );
      if (!conflictWithPlaced || Math.random() < 0.15) {
        existingGroup.members.push(...cluster);
      } else {
        groups.push({ id: nextReformedId(), members: [...cluster] });
      }
    } else {
      groups.push({ id: nextReformedId(), members: [...cluster] });
    }
  }

  // 3. Merge solo tributes or small groups with tributes they now LIKE (unless either side hates someone in the target group)
  const MAX_REFORMED_SIZE = 5;
  let mergedAny = true;
  let guard = 0;
  while (mergedAny && guard < 24) {
    mergedAny = false;
    guard++;
    for (let i = 0; i < groups.length; i++) {
      const gA = groups[i];
      if (gA.members.length === 0 || gA.members.length >= MAX_REFORMED_SIZE) continue;
      let bestIdx = -1;
      let bestLike = 0;
      for (let j = 0; j < groups.length; j++) {
        if (i === j) continue;
        const gB = groups[j];
        if (gB.members.length === 0) continue;
        if (gA.members.length + gB.members.length > MAX_REFORMED_SIZE) continue;
        const anyHate = gA.members.some((a) => gB.members.some((b) => pairHates(a, b)));
        if (anyHate) continue;
        const likeSum = gA.members.reduce(
          (sum, a) => sum + gB.members.reduce((s, b) => s + pairLikeScore(a, b), 0),
          0
        );
        if (likeSum > bestLike) {
          bestLike = likeSum;
          bestIdx = j;
        }
      }
      if (bestIdx >= 0 && bestLike > 0) {
        const joinChance = Math.min(0.85, 0.42 + bestLike * 0.14);
        if (Math.random() < joinChance) {
          groups[bestIdx].members.push(...gA.members);
          gA.members = [];
          mergedAny = true;
        }
      }
    }
  }

  // 4. Commit all groups with >= 2 members into state.teams
  const restoredTeams: Record<string, (typeof state.teams)[string]> = {};

  for (const g of groups) {
    if (g.members.length < 2) continue;
    const leader =
      [...g.members].sort((a, b) => b.cha - a.cha || b.str - a.str)[0] ?? g.members[0];
    const teamId = restoredTeams[g.id] ? nextReformedId() : g.id;
    const teamLoc = leader.location;
    restoredTeams[teamId] = {
      id: teamId,
      leaderId: leader.id,
      memberIds: g.members.map((m) => m.id),
      location: teamLoc,
      trap: null,
      orgyOccurred: false,
    };
    for (const m of g.members) {
      m.teamId = teamId;
      m.location = teamLoc;
    }
  }

  state.teams = restoredTeams;
}

/**
 * Returns the name of a truth/telepathy relic held by a tribute (Lasso of Truth or Cerebro)
 * that automatically exposes lies and deception attempts during persuasion.
 */
export function getTruthDetectionRelic(
  t: TributeState | null | undefined
): 'Lasso of Truth' | 'Cerebro' | null {
  if (!t || !t.alive) return null;
  if (t.comicArtifactId === 'lasso_of_truth') return 'Lasso of Truth';
  if (t.comicArtifactId === 'cerebro_helmet') return 'Cerebro';
  if (t.comicArtifactName && /lasso of truth/i.test(t.comicArtifactName)) return 'Lasso of Truth';
  if (t.comicArtifactName && /cerebro/i.test(t.comicArtifactName)) return 'Cerebro';
  if (t.biomeTags?.some((tag) => /lasso of truth/i.test(tag))) return 'Lasso of Truth';
  if (t.biomeTags?.some((tag) => /cerebro/i.test(tag))) return 'Cerebro';
  return null;
}

export function findTruthDetectionRelicInParty(
  party: TributeState[]
): { holder: TributeState; relicName: 'Lasso of Truth' | 'Cerebro' } | null {
  for (const m of party) {
    const relicName = getTruthDetectionRelic(m);
    if (relicName) return { holder: m, relicName };
  }
  return null;
}


