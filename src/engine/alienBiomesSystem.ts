import type {
  ArenaThemeId,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BossEntitySnapshot,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { buildMegaBiome, makeDarkPalette, type BuiltMegaBiome } from './biomes/biomeBuilder';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

export function isNostromoBiome(id: ArenaThemeId | undefined): boolean {
  return id === 'orbital_station';
}

export function isHadleysHopeBiome(id: ArenaThemeId | undefined): boolean {
  return id === 'hadleys_hope';
}

export function isAlienFranchiseBiome(id: ArenaThemeId | undefined): boolean {
  return id === 'orbital_station' || id === 'hadleys_hope';
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; refl: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', refl: 'himself' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', refl: 'herself' };
  return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves' };
}

function ensureTributeBiome(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels[loc];
}

function hasFlamethrowerNostromo(t: TributeState): boolean {
  return t.weaponId === 'nostromo_incinerator' || t.weaponId === 'nostromo_cutting_torch' || t.weaponId === 'flamethrower';
}

function hasHeavyFirearmHadleys(t: TributeState): boolean {
  return t.weaponId === 'aliens_m41a_pulse_rifle' || t.weaponId === 'aliens_m56_smartgun' || t.weaponId === 'aliens_m37a2_shotgun';
}

function hasIncineratorHadleys(t: TributeState): boolean {
  return t.weaponId === 'aliens_m240_incinerator' || t.weaponId === 'flamethrower';
}

// ============================================================================
// BRAND-NEW BIOME DEFINITION: LV-426: HADLEY'S HOPE (ALIENS, 1986)
// ============================================================================
export const HADLEYS_HOPE_MEGA_BIOME: BuiltMegaBiome = buildMegaBiome({
  id: 'hadleys_hope',
  name: 'LV-426: Hadley’s Hope',
  tagline: 'Colonial Marines, sentry guns, Hive rescues, and the Xenomorph Queen',
  description:
    'A storm-lashed terraforming colony overrun by a Xenomorph hive. Deploy UA 571-C Sentry Guns, weld blast doors against Warrior swarms, rescue cocooned teammates from the Atmosphere Processor Hive, pilot the P-5000 Power Loader against the Xenomorph Queen, and reach Bishop’s Cheyenne Dropship before the 40-Megaton Reactor blows.',
  backdrop: 'machine_ruins',
  accentHex: '#38BDF8',
  accent2Hex: '#F59E0B',
  skyPalette: ['#040812', '#101C2E', '#0A111D'],
  groundHex: '#0C1219',
  dayOverlayTint: 'rgba(56, 189, 248, 0.10)',
  nightOverlayTint: 'rgba(3, 8, 18, 0.58)',
  locations: {
    cornucopia: {
      label: 'Operations Command & Medlab',
      narrative: 'Operations Command',
      desc: 'Motion-tracker consoles, weldable blast doors, sentry choke points & APC ramp',
      icon: 'radio',
      slug: 'operations',
    },
    forest: {
      label: 'Atmosphere Processor Hive',
      narrative: 'the Atmosphere Processor Hive',
      desc: 'Resin-coated cooling tunnels, Queen’s Egg Chamber & fragile nuclear core',
      icon: 'factory',
      slug: 'processor_hive',
    },
    field: {
      label: 'Storm Perimeter & Landing Pad',
      narrative: 'the Storm Landing Pad',
      desc: 'Acidic terraforming gales, M577 APC & UD-4L Cheyenne Dropship pad',
      icon: 'rocket',
      slug: 'landing_pad',
    },
    lake: {
      label: 'Sub-Level Maintenance & Tunnels',
      narrative: 'the Sub-Level Tunnels',
      desc: 'Welded barricades, ceiling crawlspace vents & pressurized cooling sumps',
      icon: 'wrench',
      slug: 'cooling_tunnels',
    },
  },
  terrain: {
    climbFeatureNoun: 'corrugated colony ventilation bulkhead',
    climbActionVerb: 'hauls up onto an elevated colony service gantry',
    perchSpotPhrase: 'braced behind a welded blast-door gun emplacement',
    perchInPhrase: 'up inside the dark sub-level ceiling crawlspace',
    perchUpPhrase: 'atop the armored M577 APC roof turret',
    perchBelowPhrase: 'crouched beneath the humming Atmosphere Processor piping',
    perchWatchTarget: 'the pulsing ceiling acoustic tiles overhead',
    bluntImpactProp: 'a reinforced steel Colonial Marine blast door',
    scavengeStashSpot: 'inside an overturned USCM munitions crate',
    scavengeWeaponSpot: 'racked inside the M577 APC weapon locker',
    stealthBonus: 0.04,
    sponsorPriority: 'armor_med',
    craftingNote: 'INT 2+ tributes deploy UA 571-C Sentry Guns, calibrate Motion Trackers, and weld perimeter doors.',
  },
  randomEncounterMultiplier: 1.15,
  predatorEncounterWeightMultiplier: 0.25,
  weatherMultipliers: { rain: 1.5, heatwave: 0.3, freezing: 0.7, fog: 1.4 },
  scarcity: {
    foodHuntMultiplier: 0.9,
    waterSearchMultiplier: 1.0,
    needsMode: 'scavenge',
    lakeWaterSource: 'filtered atmosphere-condenser water tanks in the Sub-Level Tunnels',
    otherWaterSource: 'USCM field canteens and colony commissary water dispensers',
  },
  huntingGame: {
    large: ['USCM squad MRE ration crate', 'USCM ration crates', 'a USCM squad MRE ration crate'],
    small: ['colony commissary vacuum ration pack', 'colony ration packs', 'a colony ration pack'],
    bird: ['sealed Dropship survival ration bar', 'survival ration bars', 'a Dropship survival ration bar'],
  },
  wildlife: {
    snake: {
      name: 'Medlab Containment Facehugger',
      encounterIntro: 'scuttles out from under an overturned gurney and leaps straight for the throat',
      deathCause: 'ambushed by a Medlab Facehugger',
      ambushStyle: 'disease',
    },
    boar: {
      name: 'Skittering Hive Runner Xenomorph',
      encounterVerb: 'sprints along the ceiling conduits shrieking and dripping acid',
      deathCause: 'torn apart by a Hive Xenomorph',
      meatLbs: 0,
      combatScore: 8,
    },
    bear: {
      name: 'Armored Praetorian Hive Guard',
      encounterVerb: 'steps out of the organic resin wall shielding the Queen’s nest',
      deathCause: 'eviscerated by a Praetorian Hive Guard',
      meatLbs: 0,
      combatScore: 11,
    },
    bloodMoonApex: {
      name: 'The Xenomorph Queen',
      plural: 'Xenomorph Queens',
      bloodCrazedLabel: 'the towering Xenomorph Queen',
      leapIntro: 'bursts through the steel bulkhead shrieking with twin obsidian jaws',
      deathCause: 'slaughtered by the Xenomorph Queen',
      fleeDeathCause: 'impaled across the Landing Pad by the Xenomorph Queen',
      woundVerb: 'whips a barbed chitin tail and rends armor with four claws',
      meatLbs: 0,
      combatScore: 15,
    },
  },
  hazards: {
    quicksandName: 'flooded sub-level resin drainage sump',
    quicksandDeathCause: 'dragged beneath a flooded sub-level hive sump',
    trackerJackersName: 'Loose Hive Facehugger Hatchlings',
    jabberJaysName: 'Static-Filled Marine Helmet-Cam Feeds',
    poisonBerriesName: 'Acid-Scorched Colony Mess Rations',
    poisonShortName: 'acid-contaminated rations',
    edibleForageName: 'sealed USCM MRE packs & colony commissary tins',
    suspiciousForageName: 'leaking industrial coolant rations near the sub-level pipes',
    memorialOfferings: {
      scatter: 'spent 10mm explosive-tip Pulse Rifle casings',
      cover: 'a scorched USCM camo poncho',
      wreath: 'a ring of cracked Marine dog-tags and green flare sticks',
    },
  },
  uniqueMechanics: {
    craftable: {
      itemName: 'Tactical Motion-Tracker & Door Welder Rig',
      bonusType: 'combat_edge',
      bonusSummary: 'Tracks incoming Warrior swarms (+1 combat edge) and helps reinforce colony barricades.',
      craftLog: (n, poss) =>
        `${n} wires a Colonial Marine Motion-Tracker & arc-welder harness from APC spares inside ${poss} pack.`,
    },
    passiveTwist: { id: 'high_lethality_firearms', label: 'Colonial Marine Firepower & Hive Siege' },
    guideSummary: {
      crafting: 'INT 2+ tributes deploy UA 571-C Sentry Turrets, weld blast doors, and rig Motion Trackers.',
      weatherAndTwists: 'Howling LV-426 acid-rain storms outside, Warrior swarms & Hive cocoon rescues inside, plus 40-Megaton Reactor Meltdown pressure.',
      specialNotes: 'Armed with M41A Pulse Rifles, M56 Smartguns, M240 Incinerators, M37A2 Shotguns, P-5000 Power Loader exo-suit, and M3 Colonial Marine Armor.',
    },
  },
  events: [
    {
      id: 'mutts',
      loc: 'forest',
      slug: 'hive_ambush_surge',
      eventName: 'Atmosphere Processor Hive Awakening',
      effectKind: 'mutts',
      motif: 'blood_hunt',
      verbDeath: 'overwhelmed in the resin tunnels by awakening Xenomorph Warriors',
      failPhrase: 'watches in horror as dozens of black chitin shapes peel straight off the biomechanical walls',
      introText: 'Motion trackers shriek across the Atmosphere Processor Hive as the resin walls come alive with dozens of awakening Xenomorph Warriors!',
      injuryKind: 'claw_gash',
      escapePhrase: 'fires a covering burst and sprints out of {loc}!',
      palette: ['#06131C', '#0284C7', '#02080E', '#38BDF8'],
    },
    {
      id: 'fire',
      loc: 'forest',
      slug: 'cooling_core_flare',
      eventName: 'Primary Heat-Exchanger Plasma Vent',
      effectKind: 'fire',
      motif: 'fire_blaze',
      verbDeath: 'incinerated by a ruptured Atmosphere Processor plasma vent',
      failPhrase: 'is scorched by white-hot fusion exhaust roaring out of damaged cooling towers',
      introText: 'Stray gunfire damages the Atmosphere Processor’s heat exchangers, unleashing blinding plasma plumes across the Hive!',
      injuryKind: 'burn',
      escapePhrase: 'dives behind a lead-lined turbine casing and flees {loc}!',
      palette: ['#1F0C06', '#EA580C', '#0E0503', '#FDE047'],
    },
    {
      id: 'acid_fog',
      loc: 'field',
      slug: 'lv426_acid_gale',
      eventName: 'LV-426 Terraforming Acid-Rain Gale',
      effectKind: 'acid_fog',
      motif: 'storm_lightning',
      verbDeath: 'choked and blinded in the corrosive LV-426 terraforming storm',
      failPhrase: 'is battered by hurricane-force volcanic ash and stinging chemical sleet across the tarmac',
      introText: 'Hurricane-force winds slam the Storm Perimeter & Landing Pad, whipping caustic terraforming sleet across the M577 APC!',
      injuryKind: 'poison',
      escapePhrase: 'hauls through the M577 APC side hatch and clears {loc}!',
      palette: ['#09131D', '#0EA5E9', '#04090F', '#BAE6FD'],
    },
    {
      id: 'collapse',
      loc: 'field',
      slug: 'dropship_crash_debris',
      eventName: 'Burning Dropship Crash-Skid Wave',
      effectKind: 'collapse',
      motif: 'artillery_barrage',
      verbDeath: 'crushed beneath flaming Cheyenne Dropship wreckage',
      failPhrase: 'is caught in the shockwave as a crippled transport skids across the tarmac in roaring JP-8 fire',
      introText: 'A stray missile bay ignites across the Storm Landing Pad, hurling burning fuselage plating and ordnance across the perimeter!',
      injuryKind: 'str_check',
      escapePhrase: 'rolls beneath a concrete blast deflector and escapes {loc}!',
      strCheck: {
        passPhrase: 'dives clear of a skidding titanium wing-spar and escapes {loc}!',
        failPhrase: 'is pinned by flaming composite debris sliding across the pad',
        cause: 'crushed by burning Dropship wreckage',
      },
      palette: ['#1C0F08', '#D97706', '#0A0604', '#FDE047'],
    },
    {
      id: 'mutts',
      loc: 'lake',
      slug: 'ceiling_crawlspace_breach',
      eventName: 'Ceiling Crawlspace Swarm Breach',
      effectKind: 'mutts',
      motif: 'swarm_creatures',
      verbDeath: 'torn apart as Xenomorph Warriors drop through the ceiling tiles',
      failPhrase: 'stares upward at the frantic motion-tracker ping one second before the ceiling grates explode inward',
      introText: '“They’re coming out of the goddamn walls!” Acoustic panels crash down across the Sub-Level Maintenance Tunnels as Warriors pour through the ceiling!',
      injuryKind: 'claw_gash',
      escapePhrase: 'seals an access ladder hatch behind them and escapes {loc}!',
      palette: ['#061319', '#0F766E', '#02080B', '#5EEAD4'],
    },
    {
      id: 'tidal',
      loc: 'lake',
      slug: 'acid_coolant_surge',
      eventName: 'Acid-Tainted Cooling Sump Surge',
      effectKind: 'tidal',
      motif: 'flood_wave',
      verbDeath: 'swept under by boiling acid-tainted coolant in the sub-level tunnels',
      failPhrase: 'loses footing as ruptured cooling tanks flood the lower grated walkways with scalding chemical runoff',
      introText: 'Pressurized cooling basins rupture inside the Sub-Level Tunnels, sending a roaring wave of steaming, acid-laced water down the corridor!',
      injuryKind: 'blunt',
      escapePhrase: 'climbs an electrical conduit cage above the floodline and clears {loc}!',
      palette: ['#05151E', '#0284C7', '#020A10', '#38BDF8'],
    },
  ],
  finalEvents: [
    {
      id: 'dome',
      slug: 'reactor_meltdown_ring',
      title: '40-Megaton Atmosphere Processor Meltdown',
      motif: 'fire_blaze',
      intro: 'Emergency klaxons roar: “ATTENTION: EMERGENCY DESTRUCT IN PROGRESS.” Superheated radiation sweeps inward from the Atmosphere Processor—driving every survivor into Operations Command & the Landing Pad!',
      failText: 'is vaporized as the Atmosphere Processor’s outer turbines detonate in blinding white fire',
      cause: 'vaporized in the 40-Megaton Reactor Meltdown',
      useStr: false,
      palette: ['#220B05', '#EF4444', '#0C0402', '#FDE047'],
    },
    {
      id: 'mutts',
      slug: 'queen_hive_stampede',
      title: 'The Xenomorph Queen’s Final Colony Siege',
      motif: 'apex_pack',
      intro: 'The towering Xenomorph Queen leads a screaming tide of Warriors out of the Hive, driving every remaining Marine into Operations Command!',
      failText: 'is overrun by the Queen’s Warrior swarm in the strobing dark',
      cause: 'overrun in the Xenomorph Queen’s Final Siege',
      useStr: false,
      edgeHazard: {
        noun: 'the screeching Xenomorph Queen and her Warriors encircling the Operations blast doors',
        causeNoun: 'the Xenomorph Hive Swarm',
        slipVerb: 'obsidian claws drag {obj} through a shattered bulkhead',
        mercyKill: true,
      },
      palette: ['#04141D', '#0369A1', '#02090F', '#38BDF8'],
    },
    {
      id: 'blizzard',
      slug: 'terraforming_acid_cyclone',
      title: 'Catastrophic LV-426 Acid Cyclone',
      motif: 'storm_lightning',
      intro: 'With the Atmosphere Processor failing, hurricane-force volcanic lightning and blinding chemical rain close around Hadley’s Hope—forcing every last survivor into Operations Command!',
      failText: 'is torn off the outer catwalks by the catastrophic LV-426 acid cyclone',
      cause: 'killed in the LV-426 Acid Cyclone',
      useStr: true,
      palette: ['#07121E', '#1D4ED8', '#02070D', '#93C5FD'],
    },
    {
      id: 'birds',
      slug: 'rogue_sentry_crossfire',
      title: 'Malfunctioning Sentry-Gun & Warrior Crossfire',
      motif: 'laser_drones',
      intro: 'Overheated UA 571-C Sentry Guns spin wildly in the smoke as Xenomorphs vault the barricades, driving all survivors into Operations Command!',
      failText: 'is shredded in the overlapping sentry-gun and Xenomorph crossfire',
      cause: 'eliminated in the Hadley’s Hope Crossfire',
      useStr: false,
      palette: ['#0A101D', '#B45309', '#04070D', '#F59E0B'],
    },
  ],
  weaponOverrides: {
    bow: ['aliens_m41a_pulse_rifle', 'aliens_m56_smartgun'],
    crossbow: ['aliens_m41a_pulse_rifle', 'aliens_m240_incinerator'],
    longsword: ['aliens_m41a_pulse_rifle', 'aliens_m56_smartgun'],
    battleaxe: ['aliens_m240_incinerator', 'aliens_m37a2_shotgun'],
    mace: ['aliens_m37a2_shotgun', 'aliens_welding_lance'],
    shortsword: ['aliens_m37a2_shotgun', 'aliens_vp70_sidearm'],
    daggers: ['aliens_vp70_sidearm', 'aliens_welding_lance'],
    knife: ['aliens_vp70_sidearm', 'aliens_welding_lance'],
    spear: ['aliens_m41a_pulse_rifle', 'aliens_m240_incinerator'],
  },
  armorOverrides: {
    padded: 'aliens_colonist_jacket',
    leather: 'aliens_colonial_flak',
    chainmail: 'aliens_uscm_armor',
    kevlar: 'aliens_smartgun_harness_plate',
  },
  siteTheme: {
    subtitle: 'USCM tactical steel blue, motion-tracker cyan & hazard amber',
    displayFont: "'Orbitron', 'Inter', sans-serif",
    googleFontsQuery: 'Orbitron:wght@600;700;800',
    palette: makeDarkPalette('#060B14', '#0F1826', '#38BDF8', '#F59E0B', '#1E324D', '#03060C'),
  },
});

// ============================================================================
// INITIALIZATION
// ============================================================================
export function initAlienBiomesState(state: EngineState, rng: () => number): void {
  const biomeId = state.config.arenaThemeId;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const rosterN = Object.keys(state.tributes).length;

  if (biomeId === 'orbital_station') {
    const bigChapMaxHp = rosterN >= 64 ? 460 : rosterN >= 40 ? 360 : rosterN >= 24 ? 270 : 190;
    sys.sectorOxygen = {
      cornucopia: 100,
      forest: 100,
      field: 100,
      lake: 100,
    };
    sys.nostromoBigChapAlive = true;
    sys.nostromoBigChapMaxHp = bigChapMaxHp;
    sys.nostromoBigChapHp = bigChapMaxHp;
    sys.nostromoBigChapLocation = 'forest';
    sys.nostromoBigChapEnraged = false;
    sys.nostromoBigChapKills = 0;
    sys.nostromoBigChapKilledNames = [];
    sys.nostromoBigChapSlayerName = null;
    sys.nostromoBigChapKillMethod = null;
    sys.nostromoChestburstersSpawned = 0;
    sys.avpXenoTributeKills = sys.avpXenoTributeKills ?? 0;
    sys.nostromoAshAlive = true;
    sys.nostromoAshExposed = false;
    sys.nostromoAshLocation = 'lake';
    sys.nostromoAshSabotages = 0;
    sys.nostromoAshKills = 0;
    sys.nostromoAshKilledNames = [];
    sys.nostromoAshSlayerName = null;
    sys.nostromoJonesyLocation = 'field';
    sys.nostromoJonesyCarrierId = null;
    sys.nostromoSelfDestructPhases = null;
    sys.nostromoSelfDestructArmedBy = null;
    sys.nostromoNarcissusEscapedIds = [];
    sys.nostromoHullRepairs = 0;
    if (state.config.xenoStartingHostEnabled) {
      const candidates = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => Boolean(t && t.alive));
      if (candidates.length > 0) {
        const host = pick(candidates, rng);
        if (!host.biomeState) host.biomeState = {};
        host.biomeState.nostromoFacehuggerStage = 1;
      }
    }
    return;
  }

  if (biomeId === 'hadleys_hope') {
    const queenEnabled = state.config.xenoQueenPresentEnabled !== false;
    const queenMaxHp = rosterN >= 64 ? 620 : rosterN >= 40 ? 500 : rosterN >= 24 ? 380 : 280;
    sys.aliensQueenAlive = queenEnabled;
    sys.aliensQueenMaxHp = queenMaxHp;
    sys.aliensQueenHp = queenEnabled ? queenMaxHp : 0;
    sys.aliensQueenLocation = 'forest';
    sys.aliensQueenEnraged = false;
    sys.aliensQueenKills = 0;
    sys.aliensQueenKilledNames = [];
    sys.aliensQueenSlayerName = null;
    sys.aliensQueenKillMethod = null;
    const xenoSwarmMode = state.config.xenoSwarmScaling ?? 'standard';
    const xenoSwarmMult =
      xenoSwarmMode === 'lone_stalker' ? 0.45 : xenoSwarmMode === 'swarm_overrun' ? 1.65 : 1.0;
    sys.aliensWarriorsActive = Math.max(
      4,
      Math.min(72, Math.round(rosterN * 0.62 * xenoSwarmMult))
    );
    sys.aliensWarriorsSlain = 0;
    sys.aliensWarriorLocation = pick(['forest', 'lake'], rng);
    sys.aliensWarriorKills = 0;
    sys.aliensWarriorKilledNames = [];
    sys.avpXenoTributeKills = sys.avpXenoTributeKills ?? 0;
    sys.aliensSentryLocations = {};
    sys.aliensSentryWarriorKills = 0;
    sys.aliensSentryTributeKills = 0;
    sys.aliensWeldedSectors = [];
    sys.aliensBishopAlive = true;
    sys.aliensBishopLocation = 'cornucopia';
    sys.aliensBishopDropshipReady = false;
    sys.aliensBurkeAlive = true;
    sys.aliensBurkeExposed = false;
    sys.aliensBurkeLocation = 'cornucopia';
    sys.aliensBurkeSabotages = 0;
    sys.aliensPowerLoaderHolderId = null;
    sys.aliensPowerLoaderSpawned = false;
    sys.aliensCoreInstability = 0;
    sys.aliensMeltdownPhases = null;
    sys.aliensDropshipEscapedIds = [];
    sys.aliensHiveRescues = 0;
    sys.aliensHiveCocoonsTotal = 0;
    if (state.config.xenoStartingHostEnabled) {
      const candidates = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => Boolean(t && t.alive));
      if (candidates.length > 0) {
        const host = pick(candidates, rng);
        if (!host.biomeState) host.biomeState = {};
        host.biomeState.nostromoFacehuggerStage = 1;
      }
    }
  }
}

// ============================================================================
// STATUS TAGS & COMBAT BONUSES
// ============================================================================
export function getAlienBiomesStatusTags(t: TributeState): string[] {
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs) return tags;
  if ((bs.nostromoFacehuggerStage ?? 0) === 1) tags.push('Facehugger Incubating');
  if ((bs.nostromoFacehuggerStage ?? 0) >= 2) tags.push('CHESTBURSTER IMMINENT');
  if (bs.nostromoHasJonesy) tags.push('Carrying Jonesy (+Ambush Save)');
  if (bs.nostromoAcidBurned) tags.push('Acid-Splashed');
  if (bs.aliensHasMotionTracker) tags.push('Motion Tracker');
  if (bs.aliensHasPowerLoader) tags.push('P-5000 Power Loader');
  if ((bs.aliensCocoonedPhases ?? 0) > 0) tags.push('Cocooned in Hive');
  return tags;
}

export function getAlienBiomesCombatBonus(t: TributeState, state?: EngineState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if (bs.nostromoHasJonesy) bonus += 0.45;
  if (bs.nostromoAcidBurned) bonus -= 0.9;
  if ((bs.nostromoFacehuggerStage ?? 0) >= 2) bonus -= 1.2;
  if (bs.aliensHasMotionTracker) bonus += 0.85;
  if (bs.aliensHasPowerLoader) bonus += 2.6;
  if ((bs.aliensCocoonedPhases ?? 0) > 0) bonus -= 3.0;
  // Bonus in Nostromo if holding EVA suit during low O2
  const sys = state?.biomeSystemState;
  if (state?.config.arenaThemeId === 'orbital_station' && sys?.sectorOxygen) {
    const o2 = sys.sectorOxygen[t.location] ?? 100;
    if (o2 <= 45 && !bs.hasEvaSuit) bonus -= 0.8;
    if (o2 <= 45 && bs.hasEvaSuit) bonus += 0.5;
  }
  return bonus;
}

// ============================================================================
// FATAL SAVES (Jonesy ambush save / Motion Tracker dodge / Power Loader soak)
// ============================================================================
export function tryAlienBiomesFatalSave(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number
): boolean {
  const biomeId = state.config.arenaThemeId;
  const bs = victim.biomeState;
  if (!bs) return false;
  const p = getPronouns(victim);

  // Nostromo: Jonesy hisses to warn against Big Chap / vent ambush (1-time save, cat bolts to another deck!)
  if (
    biomeId === 'orbital_station' &&
    bs.nostromoHasJonesy &&
    !/chestburster|auto-destruct|depressurization|vacuum/i.test(cause) &&
    rng() < 0.65
  ) {
    bs.nostromoHasJonesy = false;
    if (state.biomeSystemState) {
      state.biomeSystemState.nostromoJonesyCarrierId = null;
      state.biomeSystemState.nostromoJonesyLocation = pick(ALL_LOCATIONS, rng);
    }
    victim.location = pick(ALL_LOCATIONS.filter((l) => l !== victim.location), rng);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      involvedIds: [victim.id],
      text: `JONESY’S WARNING! Jonesy arches his orange back and hisses fiercely at the dark ceiling grate—giving ${victim.name} a split-second to dive through the bulkhead and evade lethal danger (${cause}), though the spooked cat bolts down another deck!`,
    });
    return true;
  }

  // Hadley's Hope: Motion Tracker early-warning ambush save vs Xenomorph Warriors / ambushes
  if (
    biomeId === 'hadleys_hope' &&
    bs.aliensHasMotionTracker &&
    !/meltdown|chestburster|cocoon/i.test(cause) &&
    rng() < 0.32
  ) {
    bs.aliensHasMotionTracker = false;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      involvedIds: [victim.id],
      text: `MOTION TRACKER PING! Frantic chirps spike to five meters—${victim.name} dives behind a steel blast bulkhead just in time to survive (${cause}), shattering ${p.poss} motion tracker in the scramble!`,
    });
    return true;
  }

  // Hadley's Hope: Power Loader hydraulic cage absorbs a fatal hit once (damaging/ejecting the exo-suit)
  if (
    biomeId === 'hadleys_hope' &&
    bs.aliensHasPowerLoader &&
    !/meltdown|chestburster/i.test(cause) &&
    rng() < 0.55
  ) {
    bs.aliensHasPowerLoader = false;
    if (state.biomeSystemState) {
      state.biomeSystemState.aliensPowerLoaderHolderId = null;
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      involvedIds: [victim.id],
      text: `POWER LOADER ROLL-CAGE SAVE! The Caterpillar P-5000’s yellow steel cage absorbs the lethal blow (${cause})—hydraulic fluid sprays across the deck as ${victim.name} unstraps and scrambles clear alive!`,
    });
    return true;
  }

  return false;
}

// ============================================================================
// ON TRIBUTE KILLED CLEANUP
// ============================================================================
export function onAlienBiomesTributeKilled(
  state: EngineState,
  victim: TributeState,
  killerId: string | null,
  _cause: string,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  const sys = state.biomeSystemState;
  const bs = victim.biomeState;
  if (!sys || !bs) return;

  if (state.config.arenaThemeId === 'orbital_station') {
    if (bs.nostromoHasJonesy) {
      bs.nostromoHasJonesy = false;
      sys.nostromoJonesyCarrierId = null;
      sys.nostromoJonesyLocation = victim.location;
    }
    bs.nostromoFacehuggerStage = 0;
  }

  if (state.config.arenaThemeId === 'hadleys_hope') {
    bs.aliensCocoonedPhases = 0;
    if (bs.aliensHasPowerLoader) {
      bs.aliensHasPowerLoader = false;
      const killer = killerId ? state.tributes[killerId] : null;
      if (killer && killer.alive) {
        ensureTributeBiome(killer).aliensHasPowerLoader = true;
        sys.aliensPowerLoaderHolderId = killer.id;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: killer.location,
          involvedIds: [killer.id, victim.id],
          text: `${killer.name} hauls into the abandoned Caterpillar P-5000 Power Loader left behind by ${victim.name}!`,
        });
      } else {
        sys.aliensPowerLoaderHolderId = null;
      }
    }
  }
}

// ============================================================================
// UNIQUE BIOME HAZARDS (replaces generic poison berries / tracker jackers)
// ============================================================================
export function runAlienBiomesUniqueHazard(
  state: EngineState,
  victim: TributeState,
  logs: LogEntry[],
  cb: {
    kill: (victim: TributeState, cause: string, killerId: string | null) => void;
    injure: (
      victim: TributeState,
      kind: 'blunt' | 'claw_gash' | 'burn' | 'poison' | 'hypothermia',
      makeText: (part: string) => string
    ) => void;
    makeEntryId: () => string;
    rng: () => number;
  }
): boolean {
  const biomeId = state.config.arenaThemeId;
  const rng = cb.rng;
  const loc = victim.location;
  const locName = locLabel(state, loc);
  const p = getPronouns(victim);

  if (biomeId === 'orbital_station') {
    const roll = rng();
    if (roll < 0.35) {
      // High-pressure coolant steam blast
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `COOLANT STEAM PIPE: A rusted refinery valve bursts in ${locName}, but ${victim.name} ducks behind an iron stanchion before the scalding white cloud reaches ${p.obj}.`,
        });
      } else {
        cb.injure(
          victim,
          'burn',
          (part) =>
            `COOLANT STEAM SCALD: A ruptured overhead pipe in ${locName} blasts ${victim.name} across ${p.poss} ${part} with blistering steam!`
        );
      }
      return true;
    }
    if (roll < 0.7) {
      // Acid blood residue dripping through deck plating
      if (victim.biomeState?.hasEvaSuit || (victim.int >= 3 && rng() < 0.55)) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `MOLECULAR ACID DRIP: Greenish smoke curls off the ceiling grid in ${locName}—${victim.name} leaps back as a glowing droplet of Xenomorph acid hisses straight through the steel grating where ${p.subj} just stood!`,
        });
      } else {
        ensureTributeBiome(victim).nostromoAcidBurned = true;
        cb.injure(
          victim,
          'burn',
          (part) =>
            `MOLECULAR ACID BURN: Pressurized Xenomorph blood drips through the overhead vents in ${locName}, searing ${victim.name}’s ${part} through ${p.poss} coveralls!`
        );
      }
      return true;
    }
    // Flickering emergency strobe & MU/TH/UR bulkhead slam
    if (victim.str >= 3 && rng() < 0.5) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `MU/TH/UR BULKHEAD LOCKDOWN: Under Special Order 937, a pressure door slams down in ${locName}, but ${victim.name} braces the hydraulics and rolls through intact!`,
      });
    } else if (rng() < 0.16 && Object.values(state.tributes).filter((t) => t.alive).length > 3) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `AIRLOCK VENT MALFUNCTION: Emergency lights strobe crimson as a jammed maintenance hatch pops open in ${locName}, blowing ${victim.name} out into deep space!`,
      });
      cb.kill(victim, 'vented through a malfunctioning Nostromo airlock', null);
    } else {
      cb.injure(
        victim,
        'blunt',
        (part) =>
          `BULKHEAD LOCKDOWN: A heavy steel pressure hatch snaps shut in ${locName}, slamming into ${victim.name}’s ${part} as emergency klaxons howl!`
      );
    }
    return true;
  }

  if (biomeId === 'hadleys_hope') {
    const roll = rng();
    if (roll < 0.38) {
      // Loose Facehugger darting in Medlab / Hive
      if (victim.biomeState?.aliensHasMotionTracker || (victim.dex >= 3 && rng() < 0.55)) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `FACEHUGGER AMBUSH: A pale arachnid Facehugger lunges off a specimen desk in ${locName}, but ${victim.name} blasts it into sizzling green acid mid-air!`,
        });
      } else {
        cb.injure(
          victim,
          'burn',
          (part) =>
            `FACEHUGGER ACID SPLASH: ${victim.name} wrenches a leaping Facehugger off ${p.poss} visor in ${locName}, taking stinging acid burns across ${p.poss} ${part}!`
        );
      }
      return true;
    }
    if (roll < 0.72) {
      // Acid-blood splatter from overhead Warrior corpse
      cb.injure(
        victim,
        'burn',
        (part) =>
          `HIVE ACID DRIP: Residual Xenomorph blood eats through the ceiling grating in ${locName}, scalding ${victim.name}’s ${part} with smoking molecular acid!`
      );
      return true;
    }
    // Welded barricade spark / collapsing ceiling acoustic duct
    if (victim.dex >= 3 && rng() < 0.55) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `CEILING DUCT COLLAPSE: Claw-scored ventilation ducts crash down across ${locName}, but ${victim.name} rolls cleanly beneath a steel reinforcement strut!`,
      });
    } else {
      cb.injure(
        victim,
        'blunt',
        (part) =>
          `CEILING DUCT COLLAPSE: Ripped steel crawlspace panels crash onto ${victim.name} in ${locName}, bruising ${p.poss} ${part} in a shower of sparks!`
      );
    }
    return true;
  }

  return false;
}

// ============================================================================
// MAIN PHASE TICK — DISPATCHER
// ============================================================================
export interface AlienPhaseCallbacks {
  kill: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void;
  makeEntryId: () => string;
  rng: () => number;
}

export function runAlienBiomesPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: AlienPhaseCallbacks
): void {
  if (state.config.arenaThemeId === 'orbital_station') {
    runNostromoPhase(state, living, isNight, dayNumber, logs, cb);
  } else if (state.config.arenaThemeId === 'hadleys_hope') {
    runHadleysHopePhase(state, living, isNight, dayNumber, logs, cb);
  }
}

// ============================================================================
// 1. USCSS NOSTROMO (ALIEN, 1979) PHASE ENGINE
// ============================================================================
function runNostromoPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: AlienPhaseCallbacks
): void {
  const sys = state.biomeSystemState;
  if (!sys) return;
  const rng = cb.rng;
  const rosterN = Object.keys(state.tributes).length;
  const activeLiving = () => living.filter((t) => t.alive);

  // Clear one-phase acid burn debuff gradually
  for (const t of activeLiving()) {
    if (t.biomeState?.nostromoAcidBurned && rng() < 0.45) {
      t.biomeState.nostromoAcidBurned = false;
    }
  }

  // 1A. Scavenge Nostromo Compression EVA Suit or adopt Jonesy the Ship's Cat
  const noEva = activeLiving().filter((t) => !t.biomeState?.hasEvaSuit);
  if (noEva.length > 0 && rng() < 0.28) {
    const finder = pick(noEva, rng);
    ensureTributeBiome(finder).hasEvaSuit = true;
    logs.push({
      id: cb.makeEntryId(),
      category: 'supply',
      locationId: finder.location,
      involvedIds: [finder.id],
      text: `${finder.name} seals into a bulky Nostromo Compression EVA Suit from an airlock locker in ${locLabel(state, finder.location)}, gaining vacuum & acid-mist protection.`,
    });
  }

  if (!sys.nostromoJonesyCarrierId) {
    const jLoc = sys.nostromoJonesyLocation ?? 'field';
    const candidates = activeLiving().filter((t) => t.location === jLoc && !t.biomeState?.nostromoHasJonesy);
    if (candidates.length > 0 && rng() < 0.45) {
      const carrier = pick(candidates, rng);
      ensureTributeBiome(carrier).nostromoHasJonesy = true;
      sys.nostromoJonesyCarrierId = carrier.id;
      sys.nostromoJonesyLocation = carrier.location;
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: carrier.location,
        involvedIds: [carrier.id],
        text: `JONESY THE SHIP’S CAT: ${carrier.name} scoops up Jonesy, the Nostromo’s orange tabby, in ${locLabel(state, carrier.location)}—the cat’s razor instincts will warn ${getPronouns(carrier).obj} before a vent ambush!`,
      });
    } else if (rng() < 0.5) {
      sys.nostromoJonesyLocation = pick(ALL_LOCATIONS, rng);
    }
  } else {
    const carrier = state.tributes[sys.nostromoJonesyCarrierId];
    if (carrier?.alive) {
      sys.nostromoJonesyLocation = carrier.location;
    } else {
      sys.nostromoJonesyCarrierId = null;
    }
  }

  // 1B. Hull O₂ Repairs (INT 2+ tributes can weld/re-pressurize breached decks!)
  if (sys.sectorOxygen) {
    const breachedLocs = OUTER_LOCATIONS.filter((l) => (sys.sectorOxygen?.[l] ?? 100) < 85);
    if (breachedLocs.length > 0) {
      const repairLoc = pick(breachedLocs, rng);
      const engineers = activeLiving().filter(
        (t) => (t.location === repairLoc || t.location === 'cornucopia') && (t.int >= 2 || t.weaponId === 'nostromo_cutting_torch')
      );
      if (engineers.length > 0 && rng() < 0.52) {
        const eng = pick(engineers, rng);
        const oldO2 = sys.sectorOxygen[repairLoc] ?? 50;
        const newO2 = Math.min(100, oldO2 + 35 + Math.floor(rng() * 25));
        sys.sectorOxygen[repairLoc] = newO2;
        sys.nostromoHullRepairs = (sys.nostromoHullRepairs ?? 0) + 1;
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: eng.location,
          involvedIds: [eng.id],
          text: `HULL SEALED: ${eng.name} patches an acid-breached bulkhead seam and cycles reserve oxygen tanks—restoring ${locLabel(state, repairLoc)} O₂ from ${oldO2}% to ${newO2}%!`,
        });
      }
    }
  }

  // 1C. Facehugger → Chestburster Incubation Arc
  const incubated = activeLiving().filter((t) => (t.biomeState?.nostromoFacehuggerStage ?? 0) > 0);
  for (const host of incubated) {
    const stage = host.biomeState?.nostromoFacehuggerStage ?? 0;
    const p = getPronouns(host);
    // Medbay Autodoc surgical cure chance (INT 2+ self or ally in Medbay)
    const medHelpers = activeLiving().filter(
      (t) => t.location === 'lake' && (t.id === host.id || t.teamId === host.teamId || t.int >= 2)
    );
    if (host.location === 'lake' && medHelpers.some((m) => m.int >= 2) && rng() < 0.62) {
      const surgeon = medHelpers.find((m) => m.int >= 2 && m.id !== host.id) ?? host;
      ensureTributeBiome(host).nostromoFacehuggerStage = 0;
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'lake',
        involvedIds: surgeon.id === host.id ? [host.id] : [surgeon.id, host.id],
        text: `MEDBAY AUTODOC EXTRACTION: ${surgeon.id === host.id ? host.name : `${surgeon.name} straps ${host.name} into the Medbay Autodoc and`} surgically extracts the Xenomorph embryo before it can burst—saving ${host.name}’s life!`,
      });
      continue;
    }

    const fhSpeed = state.config.xenoFacehuggerSpeed ?? 'standard';
    const burstStage = fhSpeed === 'fast' ? 1 : fhSpeed === 'slow' ? 3 : 2;
    if (stage < burstStage) {
      ensureTributeBiome(host).nostromoFacehuggerStage = stage + 1;
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: host.location,
        involvedIds: [host.id],
        text: `INCUBATION WARNING: The Facehugger drops off ${host.name} in ${locLabel(state, host.location)}—${p.subj} wakes up gasping with violent chest spasms! Only an INT 2+ Medbay Autodoc surgery can save ${p.obj} now.`,
      });
    } else if (stage >= burstStage) {
      ensureTributeBiome(host).nostromoFacehuggerStage = 0;
      sys.nostromoChestburstersSpawned = (sys.nostromoChestburstersSpawned ?? 0) + 1;
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: host.location,
        involvedIds: [host.id],
        text: `CHESTBURSTER ERUPTION! ${host.name} collapses onto the steel deck in ${locLabel(state, host.location)} as a shrieking Xenomorph Chestburster tears straight out of ${p.poss} ribs and skitters into the air-ducts!`,
      });
      cb.kill(host, 'Chestburster eruption aboard the USCSS Nostromo', null, logs);
      if (!host.alive) {
        sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
      }
      // If Big Chap was already killed, the Chestburster grows rapidly into a new Drone! Otherwise enrages Big Chap.
      if (!sys.nostromoBigChapAlive) {
        sys.nostromoBigChapAlive = true;
        sys.nostromoBigChapHp = Math.round((sys.nostromoBigChapMaxHp ?? 220) * 0.8);
        sys.nostromoBigChapLocation = 'forest';
        sys.nostromoBigChapEnraged = true;
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'forest',
          involvedIds: [],
          text: `NEW XENOMORPH DRONE! The escaped Chestburster molts inside the Air-Shaft Ducts into a full-grown stalker hunting the Nostromo!`,
        });
      } else {
        sys.nostromoBigChapEnraged = true;
      }
    }
  }

  // Fresh Facehugger latch (scales with roster size & xenoFacehuggerSpeed!)
  const fhLatchSpeed = state.config.xenoFacehuggerSpeed ?? 'standard';
  const livingForFace = activeLiving().length;
  const maxConcurrentHosts = rosterN >= 64 ? 5 : rosterN >= 40 ? 4 : rosterN >= 24 ? 2 : 1;
  const faceAttempts = (livingForFace >= 48 ? 2 : 1) + (fhLatchSpeed === 'fast' ? 1 : 0);
  const latchOddsBase = isNight ? 0.48 : 0.36;
  const latchOdds =
    fhLatchSpeed === 'fast'
      ? Math.min(0.82, latchOddsBase + 0.22)
      : fhLatchSpeed === 'slow'
      ? latchOddsBase * 0.52
      : latchOddsBase;
  for (let fa = 0; fa < faceAttempts; fa++) {
    const curIncubatedCount = activeLiving().filter((t) => (t.biomeState?.nostromoFacehuggerStage ?? 0) > 0).length;
    if (
      activeLiving().length <= 4 ||
      curIncubatedCount >= maxConcurrentHosts ||
      dayNumber > 9 ||
      rng() >= latchOdds
    ) {
      break;
    }
    let faceTargets = activeLiving().filter(
      (t) => (t.location === 'field' || t.location === 'lake' || t.location === 'forest') && !(t.biomeState?.nostromoFacehuggerStage)
    );
    if (faceTargets.length === 0) {
      faceTargets = activeLiving().filter((t) => !(t.biomeState?.nostromoFacehuggerStage));
    }
    if (faceTargets.length > 0) {
      const target = pick(faceTargets, rng);
      if ((target.dex >= 4 && rng() < 0.45) || (target.biomeState?.hasEvaSuit && rng() < 0.34)) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          involvedIds: [target.id],
          text: `OVOMORPH EGGS: A leathery pod splits open in ${locLabel(state, target.location)} and a Facehugger leaps at ${target.name}—but ${target.name} smashes it aside before it can crack ${getPronouns(target).poss} visor!`,
        });
      } else {
        ensureTributeBiome(target).nostromoFacehuggerStage = 1;
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          involvedIds: [target.id],
          text: `FACEHUGGER LATCH! An Ovomorph egg unfolds in ${locLabel(state, target.location)}—a pale Facehugger springs onto ${target.name}’s helmet, melts through the visor with acid, and latches tightly over ${getPronouns(target).poss} face!`,
        });
      }
    }
  }

  // 1D. Ash (Science Officer — Special Order 937 Synthetic Saboteur)
  if (sys.nostromoAshAlive) {
    const ashLoc = pick(['cornucopia', 'lake', 'field'] as LocationId[], rng);
    sys.nostromoAshLocation = ashLoc;
    const here = activeLiving().filter((t) => t.location === ashLoc);

    if (!sys.nostromoAshExposed) {
      // High-INT tribute at Bridge or Medbay can uncover Special Order 937!
      const detectives = here.filter((t) => t.int >= 3);
      if (detectives.length > 0 && rng() < 0.34) {
        const det = pick(detectives, rng);
        sys.nostromoAshExposed = true;
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: ashLoc,
          involvedIds: [det.id],
          text: `SPECIAL ORDER 937 EXPOSED! ${det.name} decrypts MU/TH/UR 6000 in ${locLabel(state, ashLoc)}—“Priority One: Ensure return of organism for analysis. Crew expendable.” Science Officer Ash is a rogue Weyland-Yutani synthetic!`,
        });
      } else if (rng() < 0.38 && sys.sectorOxygen) {
        // Ash covertly vents a sector or locks a bulkhead
        const sabotageLoc = pick(OUTER_LOCATIONS, rng);
        const prevO2 = sys.sectorOxygen[sabotageLoc] ?? 100;
        const nextO2 = Math.max(10, prevO2 - (28 + Math.floor(rng() * 18)));
        sys.sectorOxygen[sabotageLoc] = nextO2;
        sys.nostromoAshSabotages = (sys.nostromoAshSabotages ?? 0) + 1;
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: sabotageLoc,
          involvedIds: activeLiving().filter((t) => t.location === sabotageLoc).map((t) => t.id),
          text: `SPECIAL ORDER 937 SABOTAGE: Ash quietly overrides bulkhead relays from ${locLabel(state, ashLoc)}, venting ${locLabel(state, sabotageLoc)} down to ${nextO2}% O₂!`,
        });
      }
    } else if (here.length > 0 && rng() < 0.72) {
      // Exposed Ash clash — formidable android strength; takes heavy gear or elite combat to decapitate!
      const fighter = pick(here, rng);
      const fightScore = fighter.str + fighter.dex + (fighter.weaponId !== 'none' ? 2.0 : 0) + rng() * 3.0;
      if (fightScore >= 9.6 || (hasFlamethrowerNostromo(fighter) && rng() < 0.48)) {
        sys.nostromoAshAlive = false;
        sys.nostromoAshSlayerName = fighter.name;
        fighter.randomEnemyKills = (fighter.randomEnemyKills ?? 0) + 1;
        if (!fighter.randomEnemyKillsByType) fighter.randomEnemyKillsByType = {};
        fighter.randomEnemyKillsByType['Ash (Boss)'] = (fighter.randomEnemyKillsByType['Ash (Boss)'] ?? 0) + 1;
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: ashLoc,
          involvedIds: [fighter.id],
          text: `ASH DECAPITATED! Exposed synthetic Science Officer Ash lunges at ${fighter.name} in ${locLabel(state, ashLoc)}, but ${fighter.name} bashes Ash’s head clean off in a spray of milky white android coolant—ending Special Order 937 sabotage!`,
        });
      } else if (activeLiving().length > 2 && rng() < 0.72) {
        sys.nostromoAshKills = (sys.nostromoAshKills ?? 0) + 1;
        sys.nostromoAshKilledNames = [...(sys.nostromoAshKilledNames ?? []), fighter.name];
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: ashLoc,
          involvedIds: [fighter.id],
          text: `SYNTHETIC ASSAULT! Exposed android Ash corners ${fighter.name} in ${locLabel(state, ashLoc)} with terrifying mechanical strength and smothers ${getPronouns(fighter).obj} to protect the Xenomorph specimen!`,
        });
        cb.kill(fighter, 'eliminated by rogue synthetic Ash (Special Order 937)', null, logs);
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: ashLoc,
          involvedIds: [fighter.id],
          text: `SYNTHETIC SCUFFLE: Rogue android Ash grapples ${fighter.name} across the console bay in ${locLabel(state, ashLoc)}, leaking white coolant before ${fighter.name} wrenches free!`,
        });
      }
    }
  }

  // 1E. Big Chap (The Drone Xenomorph) — Relentless Air-Shaft Stalker scaling with roster & xenoSwarmScaling!
  if (sys.nostromoBigChapAlive && activeLiving().length > 1) {
    const xenoMode = state.config.xenoSwarmScaling ?? 'standard';
    const livingNow = activeLiving().length;
    const baseStrikes =
      livingNow >= 64 ? 5 : livingNow >= 44 ? 4 : livingNow >= 28 ? 3 : livingNow >= 14 ? 2 : 1;
    const burstDroneBonus = Math.min(2, Math.floor((sys.nostromoChestburstersSpawned ?? 0) / 2));
    const rawStrikes =
      baseStrikes +
      (isNight && livingNow >= 8 ? 1 : 0) +
      (sys.nostromoBigChapEnraged && livingNow >= 10 ? 1 : 0) +
      burstDroneBonus;
    const maxStrikes =
      xenoMode === 'lone_stalker'
        ? Math.max(1, Math.round(rawStrikes * 0.55))
        : xenoMode === 'swarm_overrun'
        ? rawStrikes + 2
        : rawStrikes;
    const huntChance =
      xenoMode === 'lone_stalker'
        ? isNight
          ? 0.72
          : 0.60
        : xenoMode === 'swarm_overrun'
        ? 0.98
        : isNight
        ? 0.96
        : 0.88;
    const attackedIds = new Set<string>();

    for (let strike = 0; strike < maxStrikes; strike++) {
      if (!sys.nostromoBigChapAlive || activeLiving().length <= 1) break;
      if (rng() >= huntChance) continue;

      // Big Chap uses the ship-wide Air-Shaft Ducts to strike across occupied decks (preferring isolated prey first, then prowling crowded decks!)
      const countsByLoc = ALL_LOCATIONS.map((loc) => ({
        loc,
        tributes: activeLiving().filter((t) => t.location === loc && !attackedIds.has(t.id)),
      })).filter((g) => g.tributes.length > 0);
      if (countsByLoc.length === 0) break;

      countsByLoc.sort((a, b) => a.tributes.length - b.tributes.length);
      const chosenGroup = rng() < 0.55 ? countsByLoc[0] : pick(countsByLoc, rng);
      const huntLoc = chosenGroup.loc;
      sys.nostromoBigChapLocation = huntLoc;

      const target = pick(chosenGroup.tributes, rng);
      attackedIds.add(target.id);
      const p = getPronouns(target);
      const hasFlamer = hasFlamethrowerNostromo(target);
      const hasHarpoon = target.weaponId === 'nostromo_harpoon_grapple';
      const curHp = sys.nostromoBigChapHp ?? 240;
      const maxHp = sys.nostromoBigChapMaxHp ?? 240;

      // Airlock Blowout Kill requires Big Chap to be heavily wounded (<= 42% HP) OR Auto-Destruct active!
      const isVulnerableToAirlock = curHp <= maxHp * 0.42 || sys.nostromoSelfDestructPhases !== null;
      const canAirlockKill =
        isVulnerableToAirlock &&
        (hasHarpoon || hasFlamer || target.int >= 3) &&
        rng() < (hasHarpoon ? 0.20 : 0.11);

      if (canAirlockKill) {
        sys.nostromoBigChapAlive = false;
        sys.nostromoBigChapHp = 0;
        sys.nostromoBigChapSlayerName = target.name;
        sys.nostromoBigChapKillMethod = hasHarpoon ? 'Pneumatic Harpoon Airlock Ejection' : 'Airlock Blowout';
        target.randomEnemyKills = (target.randomEnemyKills ?? 0) + 1;
        if (!target.randomEnemyKillsByType) target.randomEnemyKillsByType = {};
        target.randomEnemyKillsByType['Big Chap (Boss)'] = (target.randomEnemyKillsByType['Big Chap (Boss)'] ?? 0) + 1;
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: huntLoc,
          involvedIds: [target.id],
          text: `BIG CHAP BLOWN INTO DEEP SPACE! ${target.name} lures the wounded Xenomorph Drone into an exterior airlock in ${locLabel(state, huntLoc)}${hasHarpoon ? ', fires the Pneumatic Harpoon Grapple into its chest,' : ''} and slams the manual override—blasting Big Chap tumbling into the freezing void!`,
        });
        break;
      } else if (hasFlamer && rng() < 0.72) {
        // Flamethrower drives Big Chap back into the vents with ZERO acid blood splash — it slips into another deck!
        const burnDmg = 22 + Math.floor(rng() * 18);
        sys.nostromoBigChapHp = Math.max(15, curHp - burnDmg);
        sys.nostromoBigChapLocation = 'forest';
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: huntLoc,
          involvedIds: [target.id],
          text: `INCINERATOR DETERRENT! Big Chap unfolds from the dark overhead chains in ${locLabel(state, huntLoc)}, but ${target.name} sweeps a roaring wall of flamethrower fire across the corridor—driving the screeching Xenomorph back up into the Air-Shaft Ducts without drawing acid blood! (${sys.nostromoBigChapHp}/${maxHp} HP)`,
        });
        continue;
      } else {
        // Conventional combat vs Big Chap: Nostromo's apex terror is overwhelmingly lethal in tight corridors!
        const surviveScore =
          target.dex * 0.8 +
          target.str * 0.6 +
          (target.weaponId !== 'none' ? 1.45 : 0) +
          (target.biomeState?.hasEvaSuit ? 0.75 : 0) +
          (target.biomeCraftedPerk === 'hazard_ward' ? 0.75 : 0) +
          rng() * 3.5;
        const lethalThreshold =
          (isNight ? 9.7 : 9.0) +
          (sys.nostromoBigChapEnraged ? 0.55 : 0) +
          (livingNow >= 36 ? 0.4 : 0);

        if (surviveScore < lethalThreshold && activeLiving().length > 1) {
          sys.nostromoBigChapKills = (sys.nostromoBigChapKills ?? 0) + 1;
          sys.nostromoBigChapKilledNames = [...(sys.nostromoBigChapKilledNames ?? []), target.name];
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: huntLoc,
            involvedIds: [target.id],
            text: `BIG CHAP AMBUSH! Silence falls over ${locLabel(state, huntLoc)} as the towering obsidian Xenomorph drops behind ${target.name}—twin inner jaws snap forward in the strobing dark, killing ${target.name} before dragging ${p.obj} into the vents!`,
          });
          cb.kill(target, 'killed by Big Chap (the Nostromo Xenomorph)', null, logs);
          if (!target.alive) {
            sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
          }
        } else {
          // Target wounds/staggers Big Chap, triggering Molecular Acid Blood splash & hull O2 breach!
          const chipDmg = 16 + Math.floor(rng() * 20);
          sys.nostromoBigChapHp = Math.max(20, curHp - chipDmg);
          ensureTributeBiome(target).nostromoAcidBurned = true;
          let breachMsg = '';
          if (sys.sectorOxygen && huntLoc !== 'cornucopia') {
            const oldO2 = sys.sectorOxygen[huntLoc] ?? 100;
            const drop = 20 + Math.floor(rng() * 16);
            const newO2 = Math.max(10, oldO2 - drop);
            sys.sectorOxygen[huntLoc] = newO2;
            breachMsg = ` Pressurized molecular acid eats straight through two hull decks, dropping ${locLabel(state, huntLoc)} O₂ to ${newO2}%!`;
          }
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: huntLoc,
            involvedIds: [target.id],
            text: `ACID BLOOD SPLASH! ${target.name} fights off Big Chap in ${locLabel(state, huntLoc)} (${sys.nostromoBigChapHp}/${maxHp} HP), staggering it back into the ceiling grates—but pressurized Xenomorph acid splashes across ${target.name}’s gear!${breachMsg}`,
          });
        }
      }
    }
  }

  // 1F. Check Low-O₂ Suffocation only in actually breached decks (<= 25% O₂)
  if (sys.sectorOxygen) {
    for (const loc of OUTER_LOCATIONS) {
      const o2 = sys.sectorOxygen[loc] ?? 100;
      if (o2 <= 25) {
        const trapped = activeLiving().filter((t) => t.location === loc && !t.biomeState?.hasEvaSuit);
        for (const t of trapped) {
          if (t.dex >= 3 || t.biomeCraftedPerk === 'hazard_ward' || rng() < 0.72) {
            t.location = 'cornucopia';
            logs.push({
              id: cb.makeEntryId(),
              category: 'hazard',
              locationId: 'cornucopia',
              involvedIds: [t.id],
              text: `LOW O₂ EVACUATION: Alarms blare as ${locLabel(state, loc)} hits ${o2}% O₂—${t.name} sprints through slamming pressure doors into ${locLabel(state, 'cornucopia')}!`,
            });
          } else if (activeLiving().length > 2) {
            logs.push({
              id: cb.makeEntryId(),
              category: 'hazard',
              locationId: loc,
              involvedIds: [t.id],
              text: `HULL DEPRESSURIZATION: Without a Compression EVA Suit, ${t.name} collapses gasping in the breached ${locLabel(state, loc)} (${o2}% O₂) and suffocates in vacuum!`,
            });
            cb.kill(t, 'Nostromo hull depressurization', null, logs);
          }
        }
      }
    }
  }

  // 1G. 10-Minute Auto-Destruct Sequence & Narcissus Escape Shuttle (respects nostromoSelfDestructMode!)
  const sdMode = state.config.nostromoSelfDestructMode ?? 'standard';
  const aliveNow = activeLiving();
  if (sdMode !== 'off' && (sys.nostromoSelfDestructPhases === null || sys.nostromoSelfDestructPhases === undefined)) {
    const lateThreshold =
      sdMode === 'early'
        ? Math.max(6, Math.ceil(rosterN * 0.65))
        : Math.max(4, Math.ceil(rosterN * 0.28));
    const minTechDay = sdMode === 'early' ? 2 : 4;
    const minLateDay = sdMode === 'early' ? 3 : 5;
    const sdChance = sdMode === 'early' ? 0.55 : 0.24;
    const bridgeTechs = aliveNow.filter((t) => t.location === 'cornucopia' && t.int >= 3);
    const shouldArmByTech =
      dayNumber >= minTechDay &&
      aliveNow.length <= lateThreshold &&
      aliveNow.length >= 2 &&
      bridgeTechs.length > 0 &&
      rng() < sdChance;
    const shouldArmByLateGame =
      dayNumber >= minLateDay &&
      aliveNow.length <= Math.max(3, Math.ceil(rosterN * (sdMode === 'early' ? 0.55 : 0.22))) &&
      aliveNow.length >= 2 &&
      rng() < sdChance;
    if (shouldArmByTech || shouldArmByLateGame) {
      const armer = shouldArmByTech ? pick(bridgeTechs, rng) : null;
      sys.nostromoSelfDestructPhases = 5;
      sys.nostromoSelfDestructArmedBy = armer ? armer.name : 'MU/TH/UR 6000';
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        involvedIds: armer ? [armer.id] : [],
        text: `AUTO-DESTRUCT ARMED! ${armer ? `${armer.name} pulls the cooling-unit overrides at MU/TH/UR 6000!` : 'MU/TH/UR 6000 initiates emergency containment protocol!'} Red strobes flood every deck: “THE SHIP WILL AUTOMATICALLY DESTRUCT IN T-MINUS FIVE PHASES.” Survivors must race to the Cargo Hold’s Narcissus Escape Shuttle!`,
      });
    }
  } else if (typeof sys.nostromoSelfDestructPhases === 'number' && sys.nostromoSelfDestructPhases > 0) {
    const remaining = sys.nostromoSelfDestructPhases - 1;
    sys.nostromoSelfDestructPhases = remaining;
    const escapedList = sys.nostromoNarcissusEscapedIds ?? [];

    // Escape attempt to the Narcissus Shuttle in Cargo Hold ('field') — max 2 escapees so it stays tense and rare!
    if (remaining <= 2 && escapedList.length < 2 && aliveNow.length >= (state.config.requireEscapeToWin ? 1 : 2)) {
      const shuttleRunners = aliveNow.filter((t) => t.location === 'field' && !t.biomeState?.nostromoFacehuggerStage);
      if (shuttleRunners.length > 0 && rng() < (remaining === 0 ? 0.65 : 0.38)) {
        const runner = pick(shuttleRunners, rng);
        const canLaunch = runner.int >= 2 || runner.dex >= 3 || runner.biomeState?.nostromoHasJonesy || rng() < 0.45;
        if (canLaunch) {
          // If Big Chap is still alive, dramatic Narcissus stowaway airlock showdown!
          if (sys.nostromoBigChapAlive && rng() < 0.55) {
            if (runner.weaponId === 'nostromo_harpoon_grapple' || runner.int >= 3 || runner.dex >= 3 || rng() < 0.6) {
              sys.nostromoBigChapAlive = false;
              sys.nostromoBigChapHp = 0;
              sys.nostromoBigChapSlayerName = runner.name;
              sys.nostromoBigChapKillMethod = 'Narcissus Shuttle Airlock Ejection';
              runner.randomEnemyKills = (runner.randomEnemyKills ?? 0) + 1;
              if (!runner.randomEnemyKillsByType) runner.randomEnemyKillsByType = {};
              runner.randomEnemyKillsByType['Big Chap (Boss)'] = (runner.randomEnemyKillsByType['Big Chap (Boss)'] ?? 0) + 1;
              logs.push({
                id: cb.makeEntryId(),
                category: 'combat',
                locationId: 'field',
                involvedIds: [runner.id],
                text: `NARCISSUS STOWAWAY SHOWDOWN! Big Chap lunges out of the shuttle pipes—${runner.name} straps into a spacesuit, pops the Narcissus airlock, and blasts the Xenomorph into deep space with the thruster exhaust!`,
              });
            } else {
              sys.nostromoBigChapKills = (sys.nostromoBigChapKills ?? 0) + 1;
              sys.nostromoBigChapKilledNames = [...(sys.nostromoBigChapKilledNames ?? []), runner.name];
              logs.push({
                id: cb.makeEntryId(),
                category: 'combat',
                locationId: 'field',
                involvedIds: [runner.id],
                text: `STOWAWAY ON THE NARCISSUS! ${runner.name} seals the escape shuttle hatch—only to freeze in horror as Big Chap uncoils from the console alcove and strikes!`,
              });
              cb.kill(runner, 'killed by Big Chap stowed away aboard the Narcissus', null, logs);
            }
          }
          if (runner.alive) {
            ensureTributeBiome(runner).nostromoEscapedNarcissus = true;
            sys.nostromoNarcissusEscapedIds = [...escapedList, runner.id];
            runner.alive = false;
            runner.causeOfDeath = 'escaped aboard the Narcissus shuttle';
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: 'field',
              involvedIds: [runner.id],
              text: `NARCISSUS ESCAPE LAUNCH! ${runner.name}${runner.biomeState?.nostromoHasJonesy ? ' (with Jonesy safely in the pet carrier!)' : ''} fires the decoupling bolts and rockets clear of the USCSS Nostromo into deep space!`,
            });
          }
        }
      }
    }

    if (remaining > 0) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        involvedIds: [],
        text: `AUTO-DESTRUCT T-MINUS ${remaining} PHASE${remaining === 1 ? '' : 'S'}! Klaxons wail as the Nostromo’s refinery reactors superheat—${escapedList.length > 0 ? `${escapedList.length} survivor${escapedList.length === 1 ? ' has' : 's have'} already launched on the Narcissus!` : 'race to the Cargo Hold to reach the Narcissus Escape Shuttle!'}`,
      });
    } else {
      // DETONATION! If nobody escaped yet and 1 survivor is in the Cargo Hold, give them a heroic last-second shuttle escape so it doesn't always end in 0 victors!
      const trappedSurvivors = activeLiving();
      const alreadyEscaped = sys.nostromoNarcissusEscapedIds ?? [];
      if (alreadyEscaped.length === 0 && trappedSurvivors.length > 0) {
        const cargoHeroes = trappedSurvivors.filter((t) => t.location === 'field');
        const hero = cargoHeroes.length > 0 ? pick(cargoHeroes, rng) : (rng() < 0.5 ? pick(trappedSurvivors, rng) : null);
        if (hero && !hero.biomeState?.nostromoFacehuggerStage) {
          ensureTributeBiome(hero).nostromoEscapedNarcissus = true;
          sys.nostromoNarcissusEscapedIds = [hero.id];
          hero.alive = false;
          hero.causeOfDeath = 'escaped aboard the Narcissus shuttle';
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: 'field',
            involvedIds: [hero.id],
            text: `LAST-SECOND NARCISSUS LAUNCH! With seconds to spare, ${hero.name} slams the launch toggle and blasts clear as the Nostromo erupts in a blinding star-flash behind ${getPronouns(hero).obj}!`,
          });
        }
      }

      const doomed = activeLiving();
      if (doomed.length > 0) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          involvedIds: doomed.map((t) => t.id),
          text: `USCSS NOSTROMO DETONATION! The refinery core goes thermonuclear in a blinding white fireball—vaporizing the freighter and every remaining soul still trapped aboard!`,
        });
        for (const t of doomed) {
          cb.kill(t, 'vaporized in the USCSS Nostromo Auto-Destruct', null, logs);
        }
      }
      sys.nostromoBigChapAlive = false;
      sys.nostromoAshAlive = false;
    }
  }
}

// ============================================================================
// 2. LV-426: HADLEY'S HOPE (ALIENS, 1986) PHASE ENGINE
// ============================================================================
function runHadleysHopePhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: AlienPhaseCallbacks
): void {
  const sys = state.biomeSystemState;
  if (!sys) return;
  const rng = cb.rng;
  const rosterN = Object.keys(state.tributes).length;
  const activeLiving = () => living.filter((t) => t.alive);
  const freeLiving = () => activeLiving().filter((t) => !(t.biomeState?.aliensCocoonedPhases));

  // 2A. Scavenge Motion Trackers, Weld Blast Doors, Deploy UA 571-C Sentry Guns & Claim P-5000 Power Loader
  const noTracker = freeLiving().filter((t) => !t.biomeState?.aliensHasMotionTracker);
  if (noTracker.length > 0 && rng() < 0.30) {
    const finder = pick(noTracker, rng);
    ensureTributeBiome(finder).aliensHasMotionTracker = true;
    logs.push({
      id: cb.makeEntryId(),
      category: 'supply',
      locationId: finder.location,
      involvedIds: [finder.id],
      text: `MOTION TRACKER ONLINE: ${finder.name} salvages a USCM M314 Motion Tracker from an overturned Marine crate in ${locLabel(state, finder.location)} (+combat awareness & ambush detection).`,
    });
  }

  // Deploy UA 571-C Automated Sentry Gun (Operations or Sub-Level Tunnels)
  if (!sys.aliensSentryLocations) sys.aliensSentryLocations = {};
  const sentryEligible = freeLiving().filter(
    (t) =>
      (t.location === 'cornucopia' || t.location === 'lake' || t.location === 'field') &&
      t.int >= 2 &&
      (sys.aliensSentryLocations?.[t.location] ?? 0) <= 0
  );
  if (sentryEligible.length > 0 && rng() < 0.34) {
    const deployer = pick(sentryEligible, rng);
    sys.aliensSentryLocations[deployer.location] = 100;
    logs.push({
      id: cb.makeEntryId(),
      category: 'arena',
      locationId: deployer.location,
      involvedIds: [deployer.id],
      text: `UA 571-C SENTRY GUNS DEPLOYED! ${deployer.name} locks down the approach corridor in ${locLabel(state, deployer.location)} with twin remote-automated sentry turrets (100% ammo)!`,
    });
  }

  // Weld Blast Doors shut to fortify a sector against Warrior waves
  if (!sys.aliensWeldedSectors) sys.aliensWeldedSectors = [];
  const welders = freeLiving().filter(
    (t) =>
      (t.location === 'cornucopia' || t.location === 'lake') &&
      !sys.aliensWeldedSectors!.includes(t.location) &&
      (t.weaponId === 'aliens_welding_lance' || t.int >= 2)
  );
  if (welders.length > 0 && rng() < 0.30) {
    const w = pick(welders, rng);
    sys.aliensWeldedSectors.push(w.location);
    logs.push({
      id: cb.makeEntryId(),
      category: 'arena',
      locationId: w.location,
      involvedIds: [w.id],
      text: `BLAST DOORS WELDED! Sparks shower across ${locLabel(state, w.location)} as ${w.name} arc-welds the steel access doors shut to hold off incoming Xenomorph Warrior waves!`,
    });
  }

  // Spawn & Claim Caterpillar P-5000 Power Loader (Day 2+ in Landing Pad / Operations)
  if (!sys.aliensPowerLoaderHolderId && dayNumber >= 2) {
    const loaderCandidates = freeLiving().filter(
      (t) => (t.location === 'field' || t.location === 'cornucopia') && (t.str >= 3 || t.int >= 2)
    );
    if (loaderCandidates.length > 0 && rng() < (sys.aliensPowerLoaderSpawned ? 0.45 : 0.38)) {
      const pilot = pick(loaderCandidates, rng);
      sys.aliensPowerLoaderSpawned = true;
      sys.aliensPowerLoaderHolderId = pilot.id;
      ensureTributeBiome(pilot).aliensHasPowerLoader = true;
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: pilot.location,
        involvedIds: [pilot.id],
        text: `CATERPILLAR P-5000 POWER LOADER! ${pilot.name} straps into the towering yellow industrial exo-suit in ${locLabel(state, pilot.location)}—hydraulic claws clacking open, built to go toe-to-toe with the Xenomorph Queen!`,
      });
    }
  }

  // 2B. Hive Cocooning & Rescue Missions ("Newt" Mechanic)
  const cocooned = activeLiving().filter((t) => (t.biomeState?.aliensCocoonedPhases ?? 0) > 0);
  for (const captive of cocooned) {
    captive.location = 'forest';
    const phases = captive.biomeState?.aliensCocoonedPhases ?? 1;
    // Check if any ally / brave tribute rescues them from the Atmosphere Processor Hive!
    const rescuers = freeLiving().filter(
      (t) =>
        t.id !== captive.id &&
        (t.teamId === captive.teamId || t.district === captive.district || t.location === 'forest' || (t.morality === 'good' && t.courage === 'brave'))
    );
    const rescueChance = rescuers.some((r) => r.teamId === captive.teamId || r.district === captive.district)
      ? 0.36
      : rescuers.some((r) => r.location === 'forest')
      ? 0.22
      : 0.10;

    if (rescuers.length > 0 && rng() < rescueChance) {
      const hero =
        rescuers.find((r) => r.teamId === captive.teamId || r.district === captive.district) ??
        rescuers.find((r) => r.location === 'forest') ??
        pick(rescuers, rng);
      hero.location = 'forest';
      ensureTributeBiome(captive).aliensCocoonedPhases = 0;
      ensureTributeBiome(hero).aliensRescuedCount = (hero.biomeState?.aliensRescuedCount ?? 0) + 1;
      sys.aliensHiveRescues = (sys.aliensHiveRescues ?? 0) + 1;
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'forest',
        involvedIds: [hero.id, captive.id],
        text: `HIVE RESCUE! Charging deep into the resin walls of the Atmosphere Processor Hive, ${hero.name} torches an unfolding egg and slices ${captive.name} free from the Xenomorph cocoon just before it hatches!`,
      });
      continue;
    }

    if (phases >= 2) {
      ensureTributeBiome(captive).aliensCocoonedPhases = 0;
      sys.aliensWarriorsActive = (sys.aliensWarriorsActive ?? 4) + 2;
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: 'forest',
        involvedIds: [captive.id],
        text: `COCOONED IN THE HIVE! No rescue reached ${captive.name} in time inside the Atmosphere Processor Hive—an Ovomorph hatches and a Chestburster claims ${captive.name}, swelling the colony’s Xenomorph Warrior swarm (+2 Warriors)!`,
      });
      cb.kill(captive, 'cocooned in the Atmosphere Processor Hive and killed by a Chestburster', null, logs);
      if (!captive.alive) {
        sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
      }
    } else {
      ensureTributeBiome(captive).aliensCocoonedPhases = phases + 1;
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: 'forest',
        involvedIds: [captive.id],
        text: `HIVE DISTRESS SIGNAL: ${captive.name}’s helmet locator blinks weakly inside the Atmosphere Processor Hive resin—allies have ONE phase left to cut ${getPronouns(captive).obj} free!`,
      });
    }
  }

  // 2C. Bishop (Loyal Synthetic Ally) vs. Carter Burke (Weyland-Yutani Saboteur)
  if (sys.aliensBishopAlive) {
    sys.aliensBishopLocation = sys.aliensMeltdownPhases !== null ? 'field' : pick(['cornucopia', 'field'] as LocationId[], rng);
    if (!sys.aliensBishopDropshipReady && (dayNumber >= 3 || sys.aliensMeltdownPhases !== null) && rng() < 0.45) {
      sys.aliensBishopDropshipReady = true;
      sys.aliensBishopLocation = 'field';
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'field',
        involvedIds: [],
        text: `BISHOP REMOTE-PILOTS THE DROPSHIP! Crawling through the maintenance pipe to the uplink tower, loyal synthetic Bishop brings a second UD-4L Cheyenne Dropship down onto the Storm Landing Pad—extraction is now possible!`,
      });
    } else if (rng() < 0.25) {
      const wounded = freeLiving().filter(
        (t) => t.location === sys.aliensBishopLocation && (t.criticalInjuries.length > 0 || t.bandages < 2)
      );
      if (wounded.length > 0) {
        const patient = pick(wounded, rng);
        if (patient.criticalInjuries.length > 0) {
          patient.criticalInjuries.pop();
        } else {
          patient.bandages = Math.min(3, patient.bandages + 1);
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: patient.location,
          involvedIds: [patient.id],
          text: `BISHOP MEDLAB ASSIST: Android Bishop stitches ${patient.name}’s wounds in ${locLabel(state, patient.location)} and uploads fresh Hive thermal maps to ${getPronouns(patient).poss} HUD.`,
        });
      }
    }
  }

  if (sys.aliensBurkeAlive) {
    sys.aliensBurkeLocation = pick(['cornucopia', 'lake'] as LocationId[], rng);
    const burkeHere = freeLiving().filter((t) => t.location === sys.aliensBurkeLocation);
    if (burkeHere.length > 0 && rng() < 0.28) {
      const witness = pick(burkeHere, rng);
      if (!sys.aliensBurkeExposed) {
        sys.aliensBurkeExposed = true;
        sys.aliensBurkeSabotages = (sys.aliensBurkeSabotages ?? 0) + 1;
        // Burke opens a welded door or drains a sentry gun!
        if (sys.aliensWeldedSectors && sys.aliensWeldedSectors.length > 0) {
          const opened = sys.aliensWeldedSectors.pop()!;
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: opened,
            involvedIds: [witness.id],
            text: `CARTER BURKE’S BETRAYAL! ${witness.name} catches Weyland-Yutani executive Carter Burke unlocking the welded blast doors in ${locLabel(state, opened)} and loosing Medlab Facehuggers to smuggle a specimen back to Earth!`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: witness.location,
            involvedIds: [witness.id],
            text: `CARTER BURKE’S BETRAYAL! ${witness.name} catches Weyland-Yutani rep Carter Burke trying to seal ${getPronouns(witness).obj} inside the Medlab with loose Facehuggers for corporate profit!`,
          });
        }
      } else {
        // Exposed Burke gets taken out by a tribute or grabbed by a Warrior!
        sys.aliensBurkeAlive = false;
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: witness.location,
          involvedIds: [witness.id],
          text: `BURKE LOCKED OUT! Exposed corporate saboteur Carter Burke bolts through an airlock past ${witness.name} in ${locLabel(state, witness.location)}—only to run face-first into a hissing Xenomorph Warrior in the dark!`,
        });
      }
    }
  }

  // 2D. Xenomorph Warrior Swarm Assault + Sentry Guns + Atmosphere Processor Gunfire Rule!
  const warriorsActive = sys.aliensWarriorsActive ?? 0;
  if (warriorsActive > 0 && freeLiving().length > 1) {
    const occupiedLocs = ALL_LOCATIONS.filter((l) => freeLiving().some((t) => t.location === l));
    const assaultLoc = occupiedLocs.length > 0 ? pick(occupiedLocs, rng) : 'forest';
    sys.aliensWarriorLocation = assaultLoc;

    // Secondary: Active UA 571-C Sentry Guns can occasionally catch unwary rival tributes tripping their motion grid!
    const activeSentryLocs = (Object.entries(sys.aliensSentryLocations ?? {}) as [LocationId, number][])
      .filter(([, ammo]) => ammo >= 20)
      .map(([loc]) => loc);
    if (activeSentryLocs.length > 0 && freeLiving().length > 3 && rng() < 0.16) {
      const sLoc = pick(activeSentryLocs, rng);
      const unwary = freeLiving().filter((t) => t.location === sLoc && t.int <= 2 && !t.biomeState?.aliensHasMotionTracker);
      if (unwary.length > 0) {
        const victim = pick(unwary, rng);
        const curA = sys.aliensSentryLocations![sLoc] ?? 20;
        sys.aliensSentryLocations![sLoc] = Math.max(0, curA - 18);
        if (victim.dex >= 3 || rng() < 0.45) {
          if (victim.bandages > 0) victim.bandages -= 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: sLoc,
            involvedIds: [victim.id],
            text: `SENTRY KILLZONE! ${victim.name} accidentally trips an armed UA 571-C Sentry Gun’s motion beam in ${locLabel(state, sLoc)}—diving behind a bulkhead with grazing shrapnel wounds!`,
          });
        } else {
          sys.aliensSentryTributeKills = (sys.aliensSentryTributeKills ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: sLoc,
            involvedIds: [victim.id],
            text: `SENTRY GUN CROSSFIRE! Ignoring the flashing perimeter beacon in ${locLabel(state, sLoc)}, ${victim.name} sprints straight into an armed UA 571-C Sentry Gun’s killzone and is cut down in a hail of 10mm caseless fire!`,
          });
          cb.kill(victim, 'cut down by a UA 571-C Automated Sentry Gun', null, logs);
        }
      }
    }

    // First: Check UA 571-C Automated Sentry Gun defense in that sector!
    const sentryAmmo = sys.aliensSentryLocations?.[assaultLoc] ?? 0;
    let weldedBlocked = false;
    if (sentryAmmo > 0) {
      weldedBlocked = true;
      const ammoBurn = 28 + Math.floor(rng() * 22);
      const nextAmmo = Math.max(0, sentryAmmo - ammoBurn);
      sys.aliensSentryLocations![assaultLoc] = nextAmmo;
      const mowedDown = Math.min(warriorsActive, 1 + Math.floor(rng() * 3));
      sys.aliensWarriorsActive = Math.max(0, warriorsActive - mowedDown);
      sys.aliensWarriorsSlain = (sys.aliensWarriorsSlain ?? 0) + mowedDown;
      sys.aliensSentryWarriorKills = (sys.aliensSentryWarriorKills ?? 0) + mowedDown;
      logs.push({
        id: cb.makeEntryId(),
        category: 'combat',
        locationId: assaultLoc,
        involvedIds: [],
        text: `UA 571-C SENTRY GUN BARRAGE! Twin automated turrets roar across ${locLabel(state, assaultLoc)}, shredding ${mowedDown} charging Xenomorph Warrior${mowedDown === 1 ? '' : 's'} into smoking green mist! (Sentry Ammo: ${nextAmmo}%${nextAmmo === 0 ? ' — DRY! CLICK-CLICK!' : ''})`,
      });
    } else if (sys.aliensWeldedSectors?.includes(assaultLoc) && rng() < 0.78) {
      // Welded blast doors hold — or get bypassed dramatically through the ceiling crawlspace (leading straight into a Warrior drop ambush!)
      if (rng() < 0.35) {
        weldedBlocked = true;
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: assaultLoc,
          involvedIds: freeLiving().filter((t) => t.location === assaultLoc).map((t) => t.id),
          text: `WELDED DOORS HOLD: Xenomorph Warriors slam furiously against the arc-welded steel bulkheads of ${locLabel(state, assaultLoc)}, unable to break through this phase!`,
        });
      } else {
        sys.aliensWeldedSectors = sys.aliensWeldedSectors.filter((l) => l !== assaultLoc);
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: assaultLoc,
          involvedIds: freeLiving().filter((t) => t.location === assaultLoc).map((t) => t.id),
          text: `“THEY’RE COMING OUT OF THE GODDAMN WALLS!” Bypassing the welded doors, Xenomorph Warriors rip open the ceiling acoustic ducts of ${locLabel(state, assaultLoc)} and drop straight onto the defenders!`,
        });
      }
    }
    if (!weldedBlocked) {
      // Direct Warrior Swarm clash — scales multi-sector waves dramatically with living tribute count!
      const freeNow = freeLiving().length;
      const maxCocoons = rosterN >= 48 ? 4 : 2;
      const waveBudget =
        (freeNow >= 64 ? 5 : freeNow >= 44 ? 4 : freeNow >= 28 ? 3 : freeNow >= 14 ? 2 : 1) +
        (isNight && freeNow >= 10 ? 1 : 0);
      const waveCount = Math.min(sys.aliensWarriorsActive ?? 0, waveBudget);
      const struckIds = new Set<string>();
      for (let i = 0; i < waveCount; i++) {
        if ((sys.aliensWarriorsActive ?? 0) <= 0 || activeLiving().length <= 1) break;
        const primaryPool = freeLiving().filter((t) => t.location === assaultLoc && !struckIds.has(t.id));
        const fallbackPool = freeLiving().filter((t) => !struckIds.has(t.id));
        const pool = primaryPool.length > 0 ? primaryPool : fallbackPool;
        if (pool.length === 0) break;
        const defender = pick(pool, rng);
        struckIds.add(defender.id);
        const strikeLoc = defender.location;
        const p = getPronouns(defender);
        const heavyGun = hasHeavyFirearmHadleys(defender);
        const flamer = hasIncineratorHadleys(defender);
        const hasLoader = Boolean(defender.biomeState?.aliensHasPowerLoader);

        // Atmosphere Processor Gunfire Rule! Firing Pulse Rifles / Smartguns inside 'forest' destabilizes the cooling core!
        if (strikeLoc === 'forest' && heavyGun && sys.aliensMeltdownPhases === null) {
          const coreSpike = 32 + Math.floor(rng() * 18);
          sys.aliensCoreInstability = Math.min(100, (sys.aliensCoreInstability ?? 0) + coreSpike);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: 'forest',
            involvedIds: [defender.id],
            text: `REACTOR CORE WARNING! ${defender.name} opens fire with explosive-tip rounds inside the Atmosphere Processor Hive—stray rounds rupture primary heat-exchangers! (Core Instability: ${sys.aliensCoreInstability}%)`,
          });
        }

        const marineScore =
          defender.dex * 0.78 +
          defender.str * 0.68 +
          (heavyGun ? 2.4 : flamer ? 2.3 : defender.weaponId !== 'none' ? 1.35 : 0) +
          (hasLoader ? 2.6 : 0) +
          (defender.biomeState?.aliensHasMotionTracker ? 0.85 : 0) +
          rng() * 3.6;

        if (marineScore >= (isNight ? 8.4 : 7.8)) {
          // Defender kills a Xenomorph Warrior!
          sys.aliensWarriorsActive = Math.max(0, (sys.aliensWarriorsActive ?? 1) - 1);
          sys.aliensWarriorsSlain = (sys.aliensWarriorsSlain ?? 0) + 1;
          ensureTributeBiome(defender).aliensWarriorKills = (defender.biomeState?.aliensWarriorKills ?? 0) + 1;
          defender.randomEnemyKills = (defender.randomEnemyKills ?? 0) + 1;
          if (!defender.randomEnemyKillsByType) defender.randomEnemyKillsByType = {};
          defender.randomEnemyKillsByType['Xenomorph Warrior'] = (defender.randomEnemyKillsByType['Xenomorph Warrior'] ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: strikeLoc,
            involvedIds: [defender.id],
            text: `WARRIOR DOWN! ${defender.name} ${flamer ? 'torches' : hasLoader ? 'crushes' : 'cuts down'} a charging Xenomorph Warrior in ${locLabel(state, strikeLoc)}! (${sys.aliensWarriorsActive} Warriors remaining in the Hive)`,
          });
        } else if (activeLiving().length > 3 && rng() < 0.36 && activeLiving().filter((t) => (t.biomeState?.aliensCocoonedPhases ?? 0) > 0).length < maxCocoons) {
          // Dragged into the Hive & COCOONED for a rescue mission!
          ensureTributeBiome(defender).aliensCocoonedPhases = 1;
          defender.location = 'forest';
          sys.aliensHiveCocoonsTotal = (sys.aliensHiveCocoonsTotal ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: 'forest',
            involvedIds: [defender.id],
            text: `DRAGGED TO THE HIVE! A Xenomorph Warrior overpowers ${defender.name} in ${locLabel(state, strikeLoc)} and drags ${p.obj} alive into the Atmosphere Processor Hive resin wall—allies can still rescue ${p.obj}!`,
          });
        } else if (activeLiving().length > 1) {
          // Lethal Warrior kill
          sys.aliensWarriorKills = (sys.aliensWarriorKills ?? 0) + 1;
          sys.aliensWarriorKilledNames = [...(sys.aliensWarriorKilledNames ?? []), defender.name];
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: strikeLoc,
            involvedIds: [defender.id],
            text: `WARRIOR SWARM KILL! Hissing Xenomorph Warriors swarm ${defender.name} in ${locLabel(state, strikeLoc)} and tear through ${p.poss} armor in the strobing blue light!`,
          });
          cb.kill(defender, 'killed by Xenomorph Warriors at Hadley’s Hope', null, logs);
          if (!defender.alive) {
            sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
          }
        }
      }
    }
  }

  // Replenish Warriors while the Queen is alive so the Hive stays an overwhelming swarm
  if (sys.aliensQueenAlive && (sys.aliensWarriorsActive ?? 0) < Math.max(6, Math.round(rosterN * 0.40)) && rng() < 0.58) {
    sys.aliensWarriorsActive = (sys.aliensWarriorsActive ?? 0) + 2 + Math.floor(freeLiving().length / 24);
  }

  // 2E. Apex Boss — The Xenomorph Queen (Hive early, storms Operations & Landing Pad late!)
  if (sys.aliensQueenAlive && freeLiving().length > 1) {
    const coreInst = sys.aliensCoreInstability ?? 0;
    if (!sys.aliensQueenEnraged && (dayNumber >= 3 || coreInst >= 50 || sys.aliensMeltdownPhases !== null)) {
      sys.aliensQueenEnraged = true;
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'forest',
        involvedIds: [],
        text: `THE QUEEN DETACHES FROM HER OVIPOSITOR! Shrieking with fury, the towering 14-foot Xenomorph Queen rips free of the Egg Chamber and hunts straight into Hadley’s Hope!`,
      });
    }

    if (sys.aliensQueenEnraged) {
      const targetLocs: LocationId[] = (['cornucopia', 'field', 'forest', 'lake'] as LocationId[]).filter((l) =>
        freeLiving().some((t) => t.location === l)
      );
      sys.aliensQueenLocation = targetLocs.length > 0 ? pick(targetLocs, rng) : 'field';
    } else {
      sys.aliensQueenLocation = 'forest';
    }

    const qLoc = sys.aliensQueenLocation;
    const queenStrikes = freeLiving().length >= 40 && sys.aliensQueenEnraged ? 2 : 1;
    const queenFoughtIds = new Set<string>();
    for (let qs = 0; qs < queenStrikes; qs++) {
      if (!sys.aliensQueenAlive || freeLiving().length <= 1) break;
      const challengers = freeLiving().filter((t) => t.location === qLoc && !queenFoughtIds.has(t.id));
      if (challengers.length === 0 || rng() >= (sys.aliensQueenEnraged ? 0.88 : 0.74)) break;
      // Prioritize Power Loader pilot if present in the Queen's sector!
      const loaderPilot = challengers.find((t) => t.biomeState?.aliensHasPowerLoader);
      const fighter = loaderPilot ?? pick(challengers, rng);
      queenFoughtIds.add(fighter.id);
      const maxHp = sys.aliensQueenMaxHp ?? 380;
      const curHp = sys.aliensQueenHp ?? maxHp;

      if (loaderPilot) {
        // ICONIC POWER LOADER VS QUEEN BRAWL!
        const dmg = 65 + Math.floor(rng() * 40);
        const nextHp = Math.max(0, curHp - dmg);
        sys.aliensQueenHp = nextHp;
        if (nextHp <= 0) {
          sys.aliensQueenAlive = false;
          sys.aliensQueenSlayerName = loaderPilot.name;
          sys.aliensQueenKillMethod = 'Caterpillar P-5000 Power Loader Duel';
          loaderPilot.randomEnemyKills = (loaderPilot.randomEnemyKills ?? 0) + 1;
          if (!loaderPilot.randomEnemyKillsByType) loaderPilot.randomEnemyKillsByType = {};
          loaderPilot.randomEnemyKillsByType['Xenomorph Queen (Boss)'] = (loaderPilot.randomEnemyKillsByType['Xenomorph Queen (Boss)'] ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: qLoc,
            involvedIds: [loaderPilot.id],
            text: `“GET AWAY FROM HER, YOU BITCH!” ${loaderPilot.name} clamps the Caterpillar P-5000 Power Loader’s hydraulic pincers around the Xenomorph Queen’s crest in ${locLabel(state, qLoc)} and hurls the slain matriarch straight into the blast pit!`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: qLoc,
            involvedIds: [loaderPilot.id],
            text: `POWER LOADER VS. XENOMORPH QUEEN! Hydraulic pistons shriek as ${loaderPilot.name} slams the towering Queen across ${locLabel(state, qLoc)} for ${dmg} damage! (Queen HP: ${nextHp}/${maxHp})`,
          });
        }
      } else {
        // Atmosphere Processor Gunfire Rule also triggers when firing heavy guns at the Queen inside 'forest'!
        if (qLoc === 'forest' && hasHeavyFirearmHadleys(fighter) && sys.aliensMeltdownPhases === null) {
          const coreSpike = 28 + Math.floor(rng() * 18);
          sys.aliensCoreInstability = Math.min(100, (sys.aliensCoreInstability ?? 0) + coreSpike);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: 'forest',
            involvedIds: [fighter.id],
            text: `REACTOR CORE WARNING! ${fighter.name} fires explosive rounds at the Queen inside the Atmosphere Processor Hive—stray fire ruptures coolant pipes! (Core Instability: ${sys.aliensCoreInstability}%)`,
          });
        }
        // Colonial Marine squad volley vs Queen
        const dmg = (hasHeavyFirearmHadleys(fighter) || hasIncineratorHadleys(fighter) ? 44 : 26) + Math.floor(rng() * 28);
        const nextHp = Math.max(0, curHp - dmg);
        sys.aliensQueenHp = nextHp;

        if (nextHp <= 0) {
          sys.aliensQueenAlive = false;
          sys.aliensQueenSlayerName = fighter.name;
          sys.aliensQueenKillMethod = hasIncineratorHadleys(fighter) ? 'M240 Incinerator Purge' : 'Colonial Marine Concentrated Fire';
          fighter.randomEnemyKills = (fighter.randomEnemyKills ?? 0) + 1;
          if (!fighter.randomEnemyKillsByType) fighter.randomEnemyKillsByType = {};
          fighter.randomEnemyKillsByType['Xenomorph Queen (Boss)'] = (fighter.randomEnemyKillsByType['Xenomorph Queen (Boss)'] ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: qLoc,
            involvedIds: [fighter.id],
            text: `XENOMORPH QUEEN SLAIN! ${fighter.name} unloads a relentless salvo into the matriarch’s armored crest in ${locLabel(state, qLoc)}—bringing the towering Xenomorph Queen crashing down in a geyser of steaming acid!`,
          });
        } else {
          // Queen counterattacks!
          const evadeScore =
            fighter.dex * 0.85 +
            (fighter.biomeState?.aliensHasMotionTracker ? 1.0 : 0) +
            (hasHeavyFirearmHadleys(fighter) ? 1.05 : 0) +
            rng() * 3.4;
          if (evadeScore < (sys.aliensQueenEnraged ? 8.7 : 7.9) && activeLiving().length > 1) {
            sys.aliensQueenKills = (sys.aliensQueenKills ?? 0) + 1;
            sys.aliensQueenKilledNames = [...(sys.aliensQueenKilledNames ?? []), fighter.name];
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qLoc,
              involvedIds: [fighter.id],
              text: `QUEEN’S FURY! ${fighter.name} wounds the Xenomorph Queen (${nextHp}/${maxHp} HP) in ${locLabel(state, qLoc)}, but the 14-foot matriarch whips her barbed tail straight through ${fighter.name}!`,
            });
            cb.kill(fighter, 'impaled by the Xenomorph Queen at Hadley’s Hope', null, logs);
            if (!fighter.alive) {
              sys.avpXenoTributeKills = (sys.avpXenoTributeKills ?? 0) + 1;
            }
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qLoc,
              involvedIds: [fighter.id],
              text: `SKIRMISH WITH THE QUEEN: ${fighter.name} blasts the shrieking Xenomorph Queen for ${dmg} damage (${nextHp}/${maxHp} HP) in ${locLabel(state, qLoc)} before diving clear of her whipping tail!`,
            });
          }
        }
      }
    }
  }

  // 2F. 40-Megaton Atmosphere Processor Reactor Meltdown & UD-4L Cheyenne Dropship Extraction!
  const aliveNow = activeLiving();
  if (sys.aliensMeltdownPhases === null || sys.aliensMeltdownPhases === undefined) {
    const coreCritical = (sys.aliensCoreInstability ?? 0) >= 100;
    const lateThreshold = Math.max(3, Math.ceil(rosterN * 0.25));
    const lateTrigger = dayNumber >= 5 && aliveNow.length <= lateThreshold && aliveNow.length >= 2 && rng() < 0.28;
    if (coreCritical || lateTrigger) {
      sys.aliensMeltdownPhases = 5;
      sys.aliensBishopDropshipReady = true;
      sys.aliensBishopLocation = 'field';
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'forest',
        involvedIds: [],
        text: `40-MEGATON REACTOR MELTDOWN! ${coreCritical ? 'Gunfire ruptures have doomed the Atmosphere Processor cooling core!' : 'The damaged Atmosphere Processor enters runaway criticality!'} Emergency sirens wail: “T-MINUS FIVE PHASES TO THERMONUCLEAR DETONATION!” Bishop brings the UD-4L Cheyenne Dropship onto the Storm Landing Pad!`,
      });
    }
  } else if (sys.aliensMeltdownPhases > 0) {
    sys.aliensMeltdownPhases -= 1;
    const remaining = sys.aliensMeltdownPhases;
    const extracted = sys.aliensDropshipEscapedIds ?? [];

    // Dropship extraction from Storm Landing Pad ('field') — up to 2-3 Marines can extract!
    if (sys.aliensBishopDropshipReady && remaining <= 2 && extracted.length < 3 && freeLiving().length >= (state.config.requireEscapeToWin ? 1 : 2)) {
      const padRunners = freeLiving().filter((t) => t.location === 'field');
      if (padRunners.length > 0 && rng() < (remaining === 0 ? 0.72 : 0.42)) {
        const marine = pick(padRunners, rng);
        ensureTributeBiome(marine).aliensExtractedDropship = true;
        sys.aliensDropshipEscapedIds = [...extracted, marine.id];
        marine.alive = false;
        marine.causeOfDeath = 'extracted aboard Bishop’s UD-4L Cheyenne Dropship';
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'field',
          involvedIds: [marine.id],
          text: `DROPSHIP EXTRACTION! Sprinting up the storm-lashed loading ramp through Warrior crossfire, ${marine.name} vaults aboard Bishop’s UD-4L Cheyenne Dropship as the twin turbines roar skyward!`,
        });
      }
    }

    if (remaining > 0) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'forest',
        involvedIds: [],
        text: `REACTOR MELTDOWN T-MINUS ${remaining} PHASE${remaining === 1 ? '' : 'S'}! The Atmosphere Processor glows blinding white—${extracted.length > 0 ? `${extracted.length} Marine${extracted.length === 1 ? ' is' : 's are'} aboard Bishop’s Dropship!` : 'reach the Storm Landing Pad for Dropship extraction!'}`,
      });
    } else {
      // 40-MEGATON BLAST! Ensure if nobody extracted yet, a Landing Pad survivor gets a last-second extraction chance
      const stranded = freeLiving();
      const alreadyExtracted = sys.aliensDropshipEscapedIds ?? [];
      if (alreadyExtracted.length === 0 && stranded.length > 0 && sys.aliensBishopDropshipReady) {
        const padHero = stranded.find((t) => t.location === 'field') ?? (rng() < 0.55 ? pick(stranded, rng) : null);
        if (padHero) {
          ensureTributeBiome(padHero).aliensExtractedDropship = true;
          sys.aliensDropshipEscapedIds = [padHero.id];
          padHero.alive = false;
          padHero.causeOfDeath = 'extracted aboard Bishop’s UD-4L Cheyenne Dropship';
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: 'field',
            involvedIds: [padHero.id],
            text: `LAST-SECOND DROPSHIP LIFT-OFF! Bishop holds the Cheyenne Dropship inches above the buckling tarmac just long enough for ${padHero.name} to leap onto the ramp before punching into orbit!`,
          });
        }
      }

      const doomed = activeLiving();
      if (doomed.length > 0) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'forest',
          involvedIds: doomed.map((t) => t.id),
          text: `40-MEGATON THERMONUCLEAR DETONATION! Hadley’s Hope vanishes in a blinding cloud of vapor the size of Nebraska—wiping out the Hive and every survivor left on LV-426!`,
        });
        for (const t of doomed) {
          cb.kill(t, 'vaporized in the LV-426 40-Megaton Reactor Meltdown', null, logs);
        }
      }
      sys.aliensQueenAlive = false;
      sys.aliensWarriorsActive = 0;
    }
  }
}

// ============================================================================
// MAP OVERLAYS (Clickable Entities + Sector Telemetry Badges!)
// ============================================================================
export function buildAlienBiomesMapOverlay(
  state: EngineState,
  buildBossCard: (
    name: string,
    loc: LocationId,
    fallback: { id: string; colorHex: string; detail?: string; icon?: BiomeMapEntity['icon'] }
  ) => BossEntitySnapshot
): BiomeMapOverlayState {
  const biomeId = state.config.arenaThemeId;
  const sys = state.biomeSystemState ?? {};
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, { badges: Array<{ label: string; tone: 'info' | 'warn' | 'danger' | 'magic' }> }>> = {};
  const pushBadge = (loc: LocationId, label: string, tone: 'info' | 'warn' | 'danger' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (biomeId === 'orbital_station') {
    const destruct = sys.nostromoSelfDestructPhases;
    const escapedN = sys.nostromoNarcissusEscapedIds?.length ?? 0;
    const bannerTitle =
      destruct !== null && destruct !== undefined
        ? `AUTO-DESTRUCT: T-MINUS ${destruct} · Narcissus Escapes: ${escapedN}`
        : sys.nostromoBigChapAlive
        ? `USCSS Nostromo · Big Chap Stalking (${sys.nostromoBigChapHp ?? 0}/${sys.nostromoBigChapMaxHp ?? 180} HP)`
        : 'USCSS Nostromo · Big Chap Ejected';
    const bannerDetail = `Ash: ${
      !sys.nostromoAshAlive ? 'Decapitated' : sys.nostromoAshExposed ? 'EXPOSED (Order 937)' : 'Covert (Medbay)'
    } · Chestbursters: ${sys.nostromoChestburstersSpawned ?? 0} · Hull Repairs: ${sys.nostromoHullRepairs ?? 0}`;

    for (const loc of ALL_LOCATIONS) {
      const o2 = sys.sectorOxygen?.[loc] ?? 100;
      pushBadge(loc, `O₂ ${o2}%`, o2 <= 30 ? 'danger' : o2 <= 65 ? 'warn' : 'info');
    }
    if (destruct !== null && destruct !== undefined) {
      pushBadge('field', 'Narcissus Bay', 'magic');
    }

    if (sys.nostromoBigChapAlive) {
      const loc = sys.nostromoBigChapLocation ?? 'forest';
      entities.push({
        id: 'nostromo_big_chap',
        name: 'Big Chap',
        detail: `${sys.nostromoBigChapHp ?? 0}/${sys.nostromoBigChapMaxHp ?? 180} HP · ${sys.nostromoBigChapKills ?? 0} kills`,
        location: loc,
        colorHex: '#22C55E',
        icon: 'beast',
        bossCard: buildBossCard('Big Chap', loc, {
          id: 'boss_nostromo_big_chap',
          colorHex: '#22C55E',
          detail: 'Xenomorph Drone',
          icon: 'beast',
        }),
      });
    }
    if (sys.nostromoAshAlive) {
      const loc = sys.nostromoAshLocation ?? 'lake';
      entities.push({
        id: 'nostromo_ash',
        name: sys.nostromoAshExposed ? 'Ash (Rogue)' : 'Ash',
        detail: sys.nostromoAshExposed ? 'Special Order 937' : 'Science Officer',
        location: loc,
        colorHex: sys.nostromoAshExposed ? '#EF4444' : '#F59E0B',
        icon: 'borg',
        bossCard: buildBossCard('Ash', loc, {
          id: 'boss_nostromo_ash',
          colorHex: sys.nostromoAshExposed ? '#EF4444' : '#F59E0B',
          detail: 'Science Officer',
          icon: 'borg',
        }),
      });
    }
    if (sys.nostromoJonesyLocation) {
      const loc = sys.nostromoJonesyLocation;
      entities.push({
        id: 'nostromo_jonesy',
        name: 'Jonesy',
        detail: sys.nostromoJonesyCarrierId ? 'Carried' : 'Roaming',
        location: loc,
        colorHex: '#FB923C',
        icon: 'beast',
        bossCard: buildBossCard('Jonesy', loc, {
          id: 'boss_nostromo_jonesy',
          colorHex: '#FB923C',
          detail: 'Ship’s Cat',
          icon: 'beast',
        }),
      });
    }

    const minOuterO2 = Math.min(
      sys.sectorOxygen?.forest ?? 100,
      sys.sectorOxygen?.field ?? 100,
      sys.sectorOxygen?.lake ?? 100
    );
    return {
      bannerTitle,
      bannerDetail,
      meterLabel:
        destruct !== null && destruct !== undefined
          ? `Auto-Destruct T-${destruct}`
          : 'Lowest Deck O₂',
      meterPct:
        destruct !== null && destruct !== undefined
          ? Math.max(5, Math.min(100, ((5 - destruct) / 5) * 100))
          : minOuterO2,
      meterTone:
        destruct !== null && destruct !== undefined
          ? 'danger'
          : minOuterO2 <= 30
          ? 'danger'
          : minOuterO2 <= 65
          ? 'warn'
          : 'ok',
      entities,
      sectorOverlays,
    };
  }

  // LV-426: Hadley's Hope Map Overlay
  const melt = sys.aliensMeltdownPhases;
  const escapedN = sys.aliensDropshipEscapedIds?.length ?? 0;
  const bannerTitle =
    melt !== null && melt !== undefined
      ? `40-MEGATON MELTDOWN: T-${melt} · Dropship Extracted: ${escapedN}`
      : `Hadley’s Hope · Warriors: ${sys.aliensWarriorsActive ?? 0} · Core Instability: ${sys.aliensCoreInstability ?? 0}%`;
  const bannerDetail = `Queen: ${
    sys.aliensQueenAlive ? `${sys.aliensQueenHp ?? 0}/${sys.aliensQueenMaxHp ?? 360} HP` : `Slain (${sys.aliensQueenSlayerName ?? 'Hero'})`
  } · Sentry Kills: ${sys.aliensSentryWarriorKills ?? 0} · Hive Rescues: ${sys.aliensHiveRescues ?? 0}`;

  for (const loc of ALL_LOCATIONS) {
    const ammo = sys.aliensSentryLocations?.[loc] ?? 0;
    if (ammo > 0) pushBadge(loc, `Sentry ${ammo}%`, 'info');
    if (sys.aliensWeldedSectors?.includes(loc)) pushBadge(loc, 'Welded', 'magic');
  }
  if ((sys.aliensCoreInstability ?? 0) > 0 || melt !== null) {
    pushBadge('forest', melt !== null ? `MELTDOWN T-${melt}` : `Core ${sys.aliensCoreInstability ?? 0}%`, (sys.aliensCoreInstability ?? 0) >= 65 || melt !== null ? 'danger' : 'warn');
  }
  if (sys.aliensBishopDropshipReady) {
    pushBadge('field', 'Dropship Ready', 'magic');
  }

  if (sys.aliensQueenAlive) {
    const qLoc = sys.aliensQueenLocation ?? 'forest';
    entities.push({
      id: 'aliens_queen',
      name: sys.aliensQueenEnraged ? 'Xenomorph Queen!' : 'Xenomorph Queen',
      detail: `${sys.aliensQueenHp ?? 0}/${sys.aliensQueenMaxHp ?? 360} HP`,
      location: qLoc,
      colorHex: '#EF4444',
      icon: 'beast',
      bossCard: buildBossCard('Xenomorph Queen', qLoc, {
        id: 'boss_aliens_queen',
        colorHex: '#EF4444',
        detail: 'Hive Matriarch',
        icon: 'beast',
      }),
    });
  }
  if ((sys.aliensWarriorsActive ?? 0) > 0) {
    const wLoc = sys.aliensWarriorLocation ?? 'lake';
    entities.push({
      id: 'aliens_warriors',
      name: `Warriors (×${sys.aliensWarriorsActive})`,
      detail: `${sys.aliensWarriorKills ?? 0} kills`,
      location: wLoc,
      colorHex: '#38BDF8',
      icon: 'beast',
      bossCard: buildBossCard('Xenomorph Warriors', wLoc, {
        id: 'boss_aliens_warriors',
        colorHex: '#38BDF8',
        detail: 'Hive Swarm',
        icon: 'beast',
      }),
    });
  }
  if (sys.aliensBishopAlive) {
    const bLoc = sys.aliensBishopLocation ?? 'cornucopia';
    entities.push({
      id: 'aliens_bishop',
      name: 'Bishop',
      detail: sys.aliensBishopDropshipReady ? 'Dropship Pilot' : 'Loyal Android',
      location: bLoc,
      colorHex: '#22C55E',
      icon: 'borg',
      bossCard: buildBossCard('Bishop', bLoc, {
        id: 'boss_aliens_bishop',
        colorHex: '#22C55E',
        detail: 'USCM Synthetic',
        icon: 'borg',
      }),
    });
  }
  if (sys.aliensBurkeAlive) {
    const bkLoc = sys.aliensBurkeLocation ?? 'cornucopia';
    entities.push({
      id: 'aliens_burke',
      name: sys.aliensBurkeExposed ? 'Burke (Traitor)' : 'Carter Burke',
      detail: 'Weyland-Yutani',
      location: bkLoc,
      colorHex: '#F59E0B',
      icon: 'borg',
      bossCard: buildBossCard('Carter Burke', bkLoc, {
        id: 'boss_aliens_burke',
        colorHex: '#F59E0B',
        detail: 'Corporate Exec',
        icon: 'borg',
      }),
    });
  }

  const corePct = melt !== null && melt !== undefined ? 100 : (sys.aliensCoreInstability ?? 0);
  return {
    bannerTitle,
    bannerDetail,
    meterLabel:
      melt !== null && melt !== undefined
        ? `Reactor Meltdown T-${melt}`
        : 'Atmosphere Processor Core Instability',
    meterPct: corePct,
    meterTone: melt !== null || corePct >= 70 ? 'danger' : corePct >= 35 ? 'warn' : 'ok',
    entities,
    sectorOverlays,
  };
}
