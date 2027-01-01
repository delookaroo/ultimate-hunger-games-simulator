import {
  ARMORS,
  WEAPONS,
  type BiomeMapEntity,
  type BiomeMapOverlayState,
  type BiomeSectorOverlay,
  type BodyPart,
  type CriticalInjury,
  type EngineState,
  type LocationId,
  type LogEntry,
  type TributeState,
} from './types';
import { buildMegaBiome, type BuiltMegaBiome } from './biomes/biomeBuilder';
import type { SiteThemePalette } from './siteThemes';
import { getPronouns } from './weaponsAndText';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function makePalette(
  bg: string,
  surface: string,
  surfaceAlt: string,
  elevated: string,
  border: string,
  accent: string,
  accentHover: string,
  accentSoft: string
): SiteThemePalette {
  return {
    bg,
    surface,
    surfaceAlt,
    surfaceElevated: elevated,
    border,
    accent,
    accentHover,
    accentFg: '#160B1E',
    accentSoftText: accentSoft,
    textStrong: '#FEF9E7',
    text: '#F5ECE0',
    textSecondary: '#E3D0EC',
    textMuted: '#B89AC9',
    textDim: '#896B9B',
  };
}

function locName(loc: LocationId): string {
  switch (loc) {
    case 'cornucopia':
      return 'The Chocolate Room & Meadow';
    case 'forest':
      return 'The Inventing Room';
    case 'field':
      return 'The Nut Sorting Room & Chute';
    case 'lake':
      return 'Wonkavision Studio & Psychedelic River Tunnel';
  }
}

function ensureWonkaTribute(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  if (typeof t.biomeState.wonkaHeirFavor !== 'number') t.biomeState.wonkaHeirFavor = 0;
  return t.biomeState;
}

export const WILLY_WONKA_MEGA_BIOME: BuiltMegaBiome = buildMegaBiome({
  id: 'willy_wonka_factory',
  name: "Willy Wonka's Chocolate Factory",
  tagline: 'Pure imagination, golden temptations & Oompa-Loompa verdicts',
  description:
    'A sealed confectionery wonderland of edible peppermint meadows, bubbling inventing cauldrons, nut-sorting chutes, and psychedelic chocolate rivers. Outdoor weather and wild hunting are replaced by indoor factory anomalies, temptation fatalities, roaming Willy Wonka Heir Favor tests, Arthur Slugworth bribes, the Great Glass Elevator, and the Wonkavision Shrink-Ray.',
  backdrop: 'candyland_castle',
  accentHex: '#F5C542',
  accent2Hex: '#E879F9',
  skyPalette: ['#1B0B26', '#3B154D', '#6D2866'],
  groundHex: '#3E2218',
  dayOverlayTint: 'rgba(59,21,77,0.08)',
  nightOverlayTint: 'rgba(20,7,30,0.28)',
  locations: {
    cornucopia: {
      label: 'The Chocolate Room & Meadow',
      narrative: 'the Chocolate Room & Meadow',
      desc: 'Lush edible peppermint grass, golden candy trees, and a roaring chocolate waterfall',
      icon: 'gift',
      slug: 'chocolate_room',
    },
    forest: {
      label: 'The Inventing Room',
      narrative: 'the Inventing Room',
      desc: 'Hissing copper vats, Everlasting Gobstopper presses, Fizzy Lifting pipes & Taffy Puller',
      icon: 'flask',
      slug: 'inventing_room',
    },
    field: {
      label: 'The Nut Sorting Room & Chute',
      narrative: 'the Nut Sorting Room & Chute',
      desc: 'Elevated chrome sorting deck patrolled by 100 trained squirrels above a bottomless chute',
      icon: 'factory',
      slug: 'nut_sorting_room',
    },
    lake: {
      label: 'Wonkavision Studio & Psychedelic River Tunnel',
      narrative: 'the Wonkavision Studio & Psychedelic River Tunnel',
      desc: 'Dazzling white shrink-ray cameras beside the eerie S.S. Wonkatania river tunnel dock',
      icon: 'sparkles',
      slug: 'wonkavision_studio',
    },
  },
  terrain: {
    climbFeatureNoun: 'twisted candy-cane gantry',
    climbActionVerb: 'scrambles up a towering peppermint-striped gantry',
    perchSpotPhrase: 'perched high atop a copper chocolate catwalk',
    perchInPhrase: 'along the copper confectionery catwalk',
    perchUpPhrase: 'up the candy-cane steel rigging',
    perchBelowPhrase: 'on the sugar-dusted factory floor below',
    perchWatchTarget: 'the overhead factory catwalks',
    bluntImpactProp: 'a heavy brass fudge-mixing vat',
    scavengeStashSpot: 'behind a sealed crate of Snozzberry rations',
    scavengeWeaponSpot: 'beside a spilled golden candy-press trolley',
    stealthBonus: 1,
    sponsorPriority: 'balanced',
    craftingNote: 'INT 2+ tributes can craft a Burp-Valve Respirator or Sugar-Shield Apron from Inventing Room brass and foil.',
  },
  randomEncounterMultiplier: 1.05,
  predatorEncounterWeightMultiplier: 0.75,
  weatherMultipliers: { rain: 0, heatwave: 0, freezing: 0, fog: 0, thunderstorm: 0 },
  scarcity: {
    foodFindMult: 1.0,
    waterFindMult: 1.0,
    needsMode: 'scavenge',
    lakeWaterSource: 'a sparkling soda-fountain dispenser near the Wonkatania dock',
    otherWaterSource: 'a pressurized mint-water tap along the factory wall',
  },
  huntingGame: {
    large: ['haywire candy-press drone', 'haywire candy-press drones', 'a'],
    small: ['rogue nut-sorting squirrel', 'rogue nut-sorting squirrels', 'a'],
    bird: ['clockwork chocolate-goose', 'clockwork chocolate-geese', 'a'],
  },
  wildlife: {
    snake: { name: 'writhing Vermicious Knid', venomName: 'alien slime', ambushStyle: 'venom' },
    boar: { name: 'rogue squirrel pack', combatScore: 5, meatLbs: 10, attackVerb: 'swarms and bites' },
    bear: { name: 'haywire candy-press drone', combatScore: 8, meatLbs: 0, attackVerb: 'crushes' },
    bloodMoonApex: {
      singular: 'swarming Vermicious Knid',
      plural: 'swarming Vermicious Knids',
      combatScore: 9,
      meatLbs: 0,
      attackVerb: 'engulfs',
    },
  },
  hazards: {
    insectName: 'swarming sugar-wasps',
    quicksandName: 'thick fudge and molten taffy vat',
    poisonPlantName: 'unstable prototype candy',
    mimicBirdName: 'Oompa-Loompa echo-chime',
    disabledHazards: ['jabber_jays', 'poison_berries', 'quicksand', 'snake', 'tracker_jackers'],
  },
  uniqueMechanics: {
    craftingItemName: 'Burp-Valve Respirator',
    craftingPerk: 'Protects against Fizzy Lifting drafts and sour-vapor hazards',
    craftingLogDesc: 'a brass Burp-Valve Respirator forged from Inventing Room tubing',
    twistTitle: 'Pure Imagination & Wonka’s Heir Test',
    twistSummary:
      'Indoor Factory Anomalies replace outdoor weather; greedy tributes risk Chocolate Pipe, Blueberry Gum, Fizzy Fan, and Bad Nut Chute fates while Willy Wonka secretly scores Heir Favor and Arthur Slugworth tempts Gobstopper holders.',
  },
  events: [
    {
      id: 'fire_storm',
      loc: 'forest',
      slug: 'molten_caramel_spill',
      eventName: 'Molten Caramel Spill',
      effectKind: 'fire',
      motif: 'fire_blaze',
      injuryKind: 'burn',
      verbDeath: 'engulfed by a roaring wave of boiling caramel in the Inventing Room',
      introText:
        'A copper pressure-valve blows in the Inventing Room—sending a scalding amber torrent of molten caramel surging across the floor!',
      failPhrase: 'slips on the glassy sugar slick and is swallowed by the boiling caramel wave, sealing {poss} fate.',
      escapePhrase: 'vaults onto an overhead copper pipe in {loc}, watching the glowing caramel hiss harmlessly below.',
    },
    {
      id: 'acid_fog',
      loc: 'forest',
      slug: 'sour_fizz_vapor',
      eventName: 'Sour-Fizz Vapor Leak',
      effectKind: 'acid_fog',
      motif: 'toxic_gas',
      injuryKind: 'poison',
      verbDeath: 'overwhelmed by choking Fizzy-Acid vapor in the Inventing Room',
      introText:
        'Experimental super-sour carbonation coils rupture, blanketing the Inventing Room in stinging neon-magenta fizz clouds!',
      failPhrase: 'inhales the blistering sour-fizz mist and collapses choking beside the copper vats, ending {poss} run.',
      escapePhrase: 'holds tight to a ventilation rail and sprints up-slope out of the fizzing cloud in {loc}.',
    },
    {
      id: 'monkey_mutts',
      loc: 'field',
      slug: 'squirrel_stampede',
      eventName: 'Nut-Room Squirrel Stampede',
      effectKind: 'mutts',
      motif: 'apex_pack',
      injuryKind: 'claw_gash',
      verbDeath: 'dragged toward the garbage chute by a frenzied stampede of 100 Nut-Sorting Squirrels',
      introText:
        'An alarm bell clangs in the Nut Sorting Room—all 100 trained squirrels leap off their stools in unison, hunting down "bad nuts"!',
      failPhrase: 'is pinned flat by dozens of furious squirrels who tap {poss} forehead and shove them straight into the roaring garbage chute.',
      escapePhrase: 'freezes motionless beside a chrome walnut bin in {loc} until the chittering squirrel tide surges past.',
    },
    {
      id: 'tidal_wave',
      loc: 'lake',
      slug: 'chocolate_river_surge',
      eventName: 'Chocolate River Surge',
      effectKind: 'tidal',
      motif: 'flood_wave',
      injuryKind: 'blunt',
      verbDeath: 'swept under the churning rapids of the Chocolate River',
      introText:
        'The Chocolate Waterfall sluice-gates jam wide open, blasting a massive brown tidal surge straight down the S.S. Wonkatania canal!',
      failPhrase: 'is torn off the Wonkatania dock and dragged beneath the churning cocoa torrent, ending {poss} struggle.',
      escapePhrase: 'latches onto a brass mooring bollard in {loc} and rides out the crashing chocolate wave.',
    },
    {
      id: 'dust_storm',
      loc: 'field',
      slug: 'sugar_dust_storm',
      eventName: 'Confectioner’s Sugar-Dust Storm',
      effectKind: 'dust',
      motif: 'storm_lightning',
      injuryKind: 'blunt',
      verbDeath: 'blasted off the sorting catwalk by an ignited sugar-dust shockwave',
      introText:
        'High-pressure sifters burst across the Nut Sorting Room, filling the air with blinding white powdered-sugar static!',
      failPhrase: 'is hurled violently across the steel railings when a spark ignites the sugar-dust cloud beside {poss} position.',
      escapePhrase: 'drops low behind a steel walnut hopper in {loc} until the choking sugar whiteout settles.',
    },
    {
      id: 'tornado',
      loc: 'lake',
      slug: 'wonkavision_overload',
      eventName: 'Wonkavision Beam Overload',
      effectKind: 'tornado',
      motif: 'laser_drones',
      injuryKind: 'burn',
      verbDeath: 'scattered into a million glittering Wonkavision particles',
      introText:
        'The colossal Wonkavision camera flares blinding white—firing erratic shrink-beam arcs across the studio floor!',
      failPhrase: 'is caught mid-stride by an uncontrolled Wonkavision beam, scattering {poss} silhouette in a blinding flash of static.',
      escapePhrase: 'dives behind a lead-lined studio monitor in {loc} as the crackling white beam shears overhead.',
    },
  ],
  finalEvents: [
    {
      id: 'flood',
      slug: 'fudge_boilover',
      title: 'The Great Chocolate Vat Boil-Over',
      motif: 'flood_wave',
      intro:
        'Every boiler in Willy Wonka’s factory screams redline! Molten fudge and boiling caramel overflow from every floor grate, forcing survivors toward the Chocolate Room mezzanine!',
      failText: 'is swallowed by the rising tide of boiling factory fudge before reaching the upper mezzanine.',
      cause: 'the Great Chocolate Vat Boil-Over',
      useStr: false,
    },
    {
      id: 'mutts',
      slug: 'vermicious_knids',
      title: 'Vermicious Knid Invasion',
      motif: 'apex_pack',
      intro:
        'The factory skylights shatter as egg-shaped, shape-shifting Vermicious Knids drop from the rafters spelling S-C-R-A-M across the glass!',
      failText: 'is engulfed by a marauding pack of shape-shifting Vermicious Knids.',
      cause: 'a marauding Vermicious Knid',
      useStr: true,
    },
    {
      id: 'birds',
      slug: 'fizzy_exhaust_cyclone',
      title: 'Fizzy-Lifting Exhaust Cyclone',
      motif: 'storm_lightning',
      intro:
        'Ventilation turbines spin into overdrive as Fizzy Lifting mist floods the halls—lifting unwary tributes straight toward the spinning brass ceiling blades!',
      failText: 'is swept skyward into the roaring brass ceiling exhaust blades.',
      cause: 'the Fizzy-Lifting Exhaust Cyclone',
      useStr: true,
    },
    {
      id: 'dome',
      slug: 'wonka_final_inspection',
      title: 'Wonka’s Final Inspection Lockdown',
      motif: 'closing_dome',
      intro:
        'Golden blast-shutters slam down across every wing of the Chocolate Factory as Willy Wonka taps his brass cane: only the worthiest survivor may step into the Great Glass Elevator!',
      failText: 'is sealed behind the collapsing golden candy-press shutters during Wonka’s Final Inspection.',
      cause: 'Wonka’s Final Inspection Lockdown',
      useStr: false,
    },
  ],
  weaponOverrides: {
    mace: 'wonka_jawbreaker_flail',
    battleaxe: 'wonka_candycane_halberd',
    spear: 'wonka_candycane_halberd',
    trident: 'wonka_candycane_halberd',
    longsword: 'wonka_candycane_halberd',
    shortsword: 'wonka_candycane_halberd',
    sickle: 'wonka_candycane_halberd',
    rapier: 'wonka_brass_cane',
    bow: 'wonka_fizzypop_launcher',
    crossbow: 'wonka_fizzypop_launcher',
    javelin: 'wonka_fizzypop_launcher',
    throwing_axes: 'wonka_toffee_hammer',
    knife: 'wonka_caramel_ladle',
    daggers: 'wonka_caramel_ladle',
  },
  armorOverrides: {
    padded: 'wonka_sugar_glass_vest',
    leather: 'wonka_nougat_cuirass',
    chainmail: 'wonka_loompa_overalls',
    kevlar: 'wonka_golden_foil_cloak',
  },
  siteTheme: {
    subtitle: 'Plum velvet, cocoa warmth, Golden Ticket gold & confectionery glow',
    palette: makePalette('#160B1E', '#21112D', '#2D173D', '#3B1E4E', '#5A3175', '#F5C542', '#FDE047', '#FDE68A'),
  },
});

const OOMPA_CHORUS_LINES: Record<string, string[]> = {
  river: [
    'Oompa Loompa doompety doo—greed in the cocoa will swallow you too!',
    'Oompa Loompa doompety dee—never dip fingers where chocolate runs free!',
  ],
  gum: [
    'Oompa Loompa doompety da—chewing raw prototypes goes way too far!',
    'Oompa Loompa doompety doon—off to the Juicing Room rolls a balloon!',
  ],
  fizzy: [
    'Oompa Loompa doompety digh—stealing sweet bubbles will lift you too high!',
    'Oompa Loompa doompety durp—rules can be saved with one glorious burp!',
  ],
  nut: [
    'Oompa Loompa doompety dut—tap on the forehead declares a bad nut!',
    'Oompa Loompa doompety dute—grabby young fingers go straight down the chute!',
  ],
  general: [
    'Oompa Loompa doompety doom—another proud challenger sweeps out the room!',
    'Oompa Loompa doompety day—pride in the factory never does pay!',
  ],
};

function emitOompaVerdict(
  state: EngineState,
  victim: TributeState,
  themeKey: keyof typeof OOMPA_CHORUS_LINES,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): void {
  const sys = state.biomeSystemState;
  if (sys) {
    sys.wonkaOompaVerdictCount = (sys.wonkaOompaVerdictCount ?? 0) + 1;
  }
  const lyric = pick(OOMPA_CHORUS_LINES[themeKey] ?? OOMPA_CHORUS_LINES.general, rng);
  // Cleanup crew may also confiscate excess food/snacks from a nearby greedy tribute
  const bystanders = Object.values(state.tributes).filter(
    (t) => t.alive && t.id !== victim.id && t.location === victim.location
  );
  let cleanupNote = '';
  const greedyBystander = bystanders.find(
    (b) => (b.treatedFood ?? 0) > 6 || b.morality === 'evil' || (b.biomeState?.wonkaHeirFavor ?? 0) < 0
  );
  if (greedyBystander && rng() < 0.55) {
    const confiscated = Math.min(3, Math.max(1, Math.floor((greedyBystander.treatedFood ?? 0) * 0.4)));
    if ((greedyBystander.treatedFood ?? 0) > 1) {
      greedyBystander.treatedFood = Math.max(1, (greedyBystander.treatedFood ?? 0) - confiscated);
      const bbs = ensureWonkaTribute(greedyBystander);
      bbs.wonkaHeirFavor = (bbs.wonkaHeirFavor ?? 0) - 1;
      cleanupNote = ` While sweeping the floor spotless, the Oompa-Loompa Cleanup Crew also confiscates ${confiscated} lbs of hoarded candy from ${greedyBystander.name}!`;
    }
  }
  const involved = greedyBystander ? [victim.id, greedyBystander.id] : [victim.id];
  logs.push({
    id: makeEntryId(),
    category: 'gamemaker',
    locationId: victim.location,
    involvedIds: involved,
    text: `OOMPA-LOOMPA CHOIR VERDICT: A synchronized troop of orange-faced, green-haired Oompa-Loompas marches into ${locName(victim.location)} beating brass drums: "${lyric}"${cleanupNote}`,
  });
}

export function initWonkaFactoryState(state: EngineState, rng: () => number): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  sys.wonkaLocation = 'cornucopia';
  sys.wonkaElevatorLocation = pick(['forest', 'field', 'lake'], rng);
  sys.wonkaActiveAnomaly = null;
  sys.wonkaSlugworthActive = false;
  sys.wonkaOompaVerdictCount = 0;
  sys.wonkaGobstoppersIssued = 0;
  sys.wonkaHeirAwardedId = null;

  for (const tid of state.tributeOrder) {
    const t = state.tributes[tid];
    if (!t) continue;
    const bs = ensureWonkaTribute(t);
    // Starting subtle Heir Favor based on morality/humility
    bs.wonkaHeirFavor = t.morality === 'good' ? 2 : t.morality === 'neutral' ? 1 : -1;
    bs.wonkaHasGobstopper = false;
    bs.wonkaRefusedSlugworth = false;
    bs.wonkaBetrayedWonka = false;
    bs.wonkaShrunken = false;
    bs.wonkaFizzyCharges = 0;
    bs.wonkaCraftedRespirator = false;
    bs.wonkaCraftedApron = false;
  }
}

export function getWonkaCombatModifier(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let mod = 0;
  if (bs.wonkaShrunken) mod -= 2.2;
  if (bs.wonkaBetrayedWonka) mod += 1.4; // Slugworth's illicit gear boost
  if (bs.wonkaCraftedRespirator) mod += 0.8;
  if (bs.wonkaCraftedApron) mod += 0.9;
  if (bs.sidekick === 'Trained Golden Goose') mod += 0.7;
  if (bs.sidekick === 'Loompaland Squirrel') mod += 0.8;
  return mod;
}

export function tryWonkaFizzyLiftingEscape(
  state: EngineState,
  defender: TributeState,
  attacker: TributeState,
  logs: LogEntry[],
  cb: {
    kill: (v: TributeState, cause: string, killerId: string | null) => void;
    injure: (v: TributeState, kind: 'blunt' | 'claw_gash' | 'burn', makeText: (part: string) => string) => void;
    makeEntryId: () => string;
    rng?: () => number;
  }
): boolean {
  if (state.config.arenaThemeId !== 'willy_wonka_factory') return false;
  const bs = defender.biomeState;
  if (!bs || (bs.wonkaFizzyCharges ?? 0) <= 0) return false;
  const rng = cb.rng ?? Math.random;
  bs.wonkaFizzyCharges = Math.max(0, (bs.wonkaFizzyCharges ?? 1) - 1);
  const p = getPronouns(defender);

  // Float straight up out of lethal melee! Low-INT risks hitting the ceiling exhaust fan unless wearing Burp-Valve Respirator.
  const fanRisk = bs.wonkaCraftedRespirator
    ? 0
    : defender.int <= 1
    ? 0.42
    : defender.int === 2
    ? 0.22
    : 0.08;

  const nextLoc = pick(
    ALL_LOCATIONS.filter((l) => l !== defender.location),
    rng
  );

  if (rng() < fanRisk) {
    if (rng() < 0.45) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: defender.location,
        involvedIds: [defender.id, attacker.id],
        diedIds: [defender.id],
        text: `FIZZY LIFTING ESCAPE GONE WRONG! ${defender.name} gulps a stolen Fizzy Lifting Drink to rocket away from ${attacker.name}’s killing blow—but forgets to burp and drifts straight into the screaming ceiling exhaust fan!`,
      });
      cb.kill(defender, 'pulled into the roaring Fizzy-Lifting ceiling exhaust fan', null);
      emitOompaVerdict(state, defender, 'fizzy', logs, rng, cb.makeEntryId);
      return true;
    }
    defender.location = nextLoc;
    cb.injure(
      defender,
      'claw_gash',
      (part) =>
        `FIZZY LIFTING ESCAPE! ${defender.name} chugs a Fizzy Lifting Drink to shoot skyward past ${attacker.name}’s fatal strike, clipping ${p.poss} ${part} on the ceiling fan blades before burping wildly and tumbling into ${locName(nextLoc)}!`
    );
    return true;
  }

  defender.location = nextLoc;
  logs.push({
    id: cb.makeEntryId(),
    category: 'combat',
    locationId: defender.location,
    involvedIds: [defender.id, attacker.id],
    text: `FIZZY LIFTING ESCAPE! Seconds before ${attacker.name}’s lethal strike lands, ${defender.name} uncorks a Fizzy Lifting Drink, shoots straight into the rafters, lets out a controlled burp${bs.wonkaCraftedRespirator ? ' through ' + p.poss + ' Burp-Valve Respirator' : ''}, and floats cleanly down into ${locName(nextLoc)}!`,
  });
  return true;
}

export function runWonkaUniqueHazard(
  state: EngineState,
  victim: TributeState,
  logs: LogEntry[],
  cb: {
    kill: (v: TributeState, cause: string, killerId: string | null) => void;
    injure: (
      v: TributeState,
      kind: 'blunt' | 'claw_gash' | 'burn' | 'poison' | 'hypothermia',
      makeText: (part: string) => string
    ) => void;
    makeEntryId: () => string;
    rng?: () => number;
  }
): boolean {
  const rng = cb.rng ?? Math.random;
  const p = getPronouns(victim);
  const bs = ensureWonkaTribute(victim);
  const loc = victim.location;
  const roll = rng();

  const isWhimsicalTone = state.config.wonkaTrapTone === 'whimsical';
  const lethalMult = isWhimsicalTone ? 0.25 : 1.0;

  // 1. Thick Fudge & Molten Taffy Vats (replaces quicksand)
  if (roll < 0.36) {
    if (bs.wonkaCraftedApron || bs.wonkaShrunken || (victim.str >= 3 && rng() < 0.5) || (victim.dex >= 4 && rng() < 0.48)) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `THICK FUDGE & MOLTEN TAFFY VAT: A crusted caramel floorplate gives way in ${locName(loc)}, but ${victim.name} ${bs.wonkaCraftedApron ? `lets ${p.poss} Sugar-Shield Apron shrug off the scalding taffy and` : bs.wonkaShrunken ? `uses ${p.poss} tiny Wonkavision frame to scamper across the thin crust and` : ''} hauls ${p.refl} cleanly onto a brass pipe.`,
      });
    } else if (!isWhimsicalTone && rng() < 0.22 * lethalMult) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        diedIds: [victim.id],
        text: `MOLTEN TAFFY VAT FATALITY! ${victim.name} tumbles waist-deep into a churning molten taffy vat in ${locName(loc)}—the sticky boiling ribbons pin ${p.obj} down before ${p.subj} can break free!`,
      });
      cb.kill(victim, 'pulled under a churning molten taffy vat', null);
      emitOompaVerdict(state, victim, 'general', logs, rng, cb.makeEntryId);
    } else {
      cb.injure(
        victim,
        'burn',
        (part) =>
          `MOLTEN TAFFY VAT SCALD! ${victim.name} breaks through a hardened fudge crust in ${locName(loc)}, blistering ${p.poss} ${part} in scalding taffy before tearing loose!`
      );
    }
    return true;
  }

  // 2. Swarming Sugar-Wasps (replaces tracker jackers)
  if (roll < 0.68) {
    if (bs.wonkaCraftedApron || (victim.dex >= 3 && rng() < 0.52)) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `SWARMING SUGAR-WASPS: A humming cloud of amber Sugar-Wasps erupts from a hollow peppermint tree in ${locName(loc)}, but ${victim.name} ducks behind a steam vent and slips away unstung.`,
      });
    } else {
      victim.insanityPoints = Math.min(10, (victim.insanityPoints ?? 0) + 1);
      cb.injure(
        victim,
        'poison',
        (part) =>
          `SWARMING SUGAR-WASPS! ${victim.name} brushes a crystallized honeycomb hive in ${locName(loc)}, drawing a vicious swarm of Sugar-Wasps that sting ${p.poss} ${part} with feverish caramelized venom (+1 Insanity)!`
      );
    }
    return true;
  }

  // 3. Unstable Prototype Candies (replaces poison berries)
  if (victim.int >= 3 && rng() < 0.6) {
    bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 1;
    logs.push({
      id: cb.makeEntryId(),
      category: 'hazard',
      locationId: loc,
      involvedIds: [victim.id],
      text: `UNSTABLE PROTOTYPE CANDY: Spotting a fizzing tray of unlabeled Hair-Toffee and Hot-Ice-Cream cubes in ${locName(loc)}, ${victim.name} wisely leaves the volatile confections untouched.`,
    });
  } else {
    const kind = rng() < 0.5 ? 'hypothermia' : 'burn';
    const candyName = kind === 'hypothermia' ? 'Sub-Zero Hot-Ice-Cream' : 'Exploding Jaw-Poppers';
    cb.injure(
      victim,
      kind,
      (part) =>
        `UNSTABLE PROTOTYPE CANDY! ${victim.name} samples a stray batch of ${candyName} in ${locName(loc)}—triggering a violent confectionery blast that damages ${p.poss} ${part}!`
    );
  }
  return true;
}

export function processWonkaFactoryPhase(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null) => void,
  applyCriticalInjuryCb: (
    victim: TributeState,
    injury: CriticalInjury,
    targetLogs: LogEntry[],
    causeText?: string
  ) => void,
  addSanity: (t: TributeState, amount: number) => void,
  addInsanity: (t: TributeState, amount: number) => void
): void {
  if (state.config.arenaThemeId !== 'willy_wonka_factory') return;
  const living = Object.values(state.tributes).filter((t) => t.alive);
  if (living.length === 0) return;

  if (!state.biomeSystemState) initWonkaFactoryState(state, rng);
  const sys = state.biomeSystemState!;
  const phaseLabel = `${isNight ? 'Night' : 'Day'} ${dayNumber}`;

  const inflictInjury = (
    victim: TributeState,
    kind: 'blunt' | 'burn' | 'laceration',
    causedByName: string,
    bodyPart?: BodyPart
  ) => {
    const part: BodyPart = bodyPart ?? pick(['left arm', 'right arm', 'left leg', 'right leg', 'stomach'] as const, rng);
    applyCriticalInjuryCb(
      victim,
      {
        id: makeEntryId(),
        kind: 'wound',
        bodyPart: part,
        woundType: kind === 'blunt' ? 'blunt trauma' : kind,
        isBlunt: kind === 'blunt',
        isBandaged: false,
        halfDaysUnbandaged: 0,
        daysRemaining: 3,
        causedByName,
      },
      logs
    );
  };

  // --- 0. INDOOR FACTORY ANOMALY (Replaces Outdoor Weather) ---
  sys.wonkaActiveAnomaly = null;
  if (rng() < 0.34) {
    const anomalies: Array<{
      id: 'steam_fog' | 'sugar_static' | 'boiler_overheat' | 'factory_blackout';
      title: string;
      desc: string;
    }> = [
      {
        id: 'steam_fog',
        title: 'Steam-Valve Fog',
        desc: 'Overhead confectionery pipes vent thick peppermint-scented steam across every corridor, shrouding ambushes in milky mist.',
      },
      {
        id: 'sugar_static',
        title: 'Sugar-Dust Static Surge',
        desc: 'Crackling clouds of spinning spun-sugar static arc between the brass rails, jolting careless hands and rattling metal weapons.',
      },
      {
        id: 'boiler_overheat',
        title: 'Boiler Overheat',
        desc: 'The furnace boilers roar beneath the factory floor—melting buttercup blossoms, thickening chocolate air, and parching every tribute.',
      },
      {
        id: 'factory_blackout',
        title: 'Factory Blackout',
        desc: 'Every chandelier flickers out save eerie violet emergency lamps while distant Oompa-Loompa drums echo through the dark.',
      },
    ];
    const anom = pick(anomalies, rng);
    sys.wonkaActiveAnomaly = anom.id;
    logs.push({
      id: makeEntryId(),
      category: 'weather',
      text: `FACTORY ANOMALY — ${anom.title.toUpperCase()}: ${anom.desc}`,
    });

    if (anom.id === 'boiler_overheat') {
      for (const t of living) {
        if (!t.biomeState?.wonkaCraftedApron && rng() < 0.55) {
          t.thirst = Math.min(5, (t.thirst ?? 0) + 1);
          if ((t.treatedFood ?? 0) > 2 && rng() < 0.45) {
            t.treatedFood = Math.max(0, (t.treatedFood ?? 0) - 1);
          }
        }
      }
    } else if (anom.id === 'steam_fog') {
      const disoriented = pick(living, rng);
      if (!disoriented.biomeState?.wonkaCraftedRespirator && rng() < 0.55) {
        addInsanity(disoriented, 1);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: disoriented.location,
          involvedIds: [disoriented.id],
          text: `Blinded by hissing peppermint steam during the Steam-Valve Fog, ${disoriented.name} stumbles into a scalding copper conduit in ${locName(disoriented.location)} (+1 Insanity)!`,
        });
        if (rng() < 0.45) {
          inflictInjury(disoriented, 'burn', 'Steam-Valve Fog Conduit');
        }
      }
    } else if (anom.id === 'factory_blackout') {
      const rattled = pick(living, rng);
      if ((rattled.int <= 3 || rattled.courage === 'cowardly') && rng() < 0.65) {
        addInsanity(rattled, 1);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: rattled.location,
          involvedIds: [rattled.id],
          text: `In the violet gloom of the Factory Blackout, whispering Oompa-Loompa silhouettes rattle ${rattled.name}’s nerves (+1 Insanity).`,
        });
      }
    } else if (anom.id === 'sugar_static') {
      const shocked = pick(living, rng);
      if (!shocked.biomeState?.wonkaCraftedRespirator && rng() < 0.52) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: shocked.location,
          involvedIds: [shocked.id],
          text: `A snap of Sugar-Dust Static arcs off a brass railing into ${shocked.name}’s arm in ${locName(shocked.location)}, numbing ${getPronouns(shocked).poss} grip!`,
        });
        inflictInjury(shocked, 'burn', 'Sugar-Dust Static Surge', 'right arm');
      }
    }
  }

  // --- 1. ROAMING WILLY WONKA GAMEMAKER BOSS & HEIR FAVOR ---
  const prevWonkaLoc = sys.wonkaLocation ?? 'cornucopia';
  const nextWonkaLoc = pick(
    ALL_LOCATIONS.filter((l) => l !== prevWonkaLoc),
    rng
  );
  sys.wonkaLocation = nextWonkaLoc;

  const wonkaVisitors = living.filter((t) => t.location === nextWonkaLoc);
  if (wonkaVisitors.length > 0 && rng() < 0.56) {
    const subject = pick(wonkaVisitors, rng);
    const bs = ensureWonkaTribute(subject);
    const p = getPronouns(subject);

    // Issue an Everlasting Gobstopper to a promising candidate (rare: 2 for <=24T, 3 for >24T)
    const maxGobstoppers = state.tributeOrder.length <= 24 ? 2 : 3;
    if (
      !bs.wonkaHasGobstopper &&
      !bs.wonkaBetrayedWonka &&
      (sys.wonkaGobstoppersIssued ?? 0) < maxGobstoppers &&
      (bs.wonkaHeirFavor ?? 0) >= 1 &&
      rng() < 0.34
    ) {
      bs.wonkaHasGobstopper = true;
      bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 2;
      sys.wonkaGobstoppersIssued = (sys.wonkaGobstoppersIssued ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        locationId: nextWonkaLoc,
        involvedIds: [subject.id],
        text: `WILLY WONKA’S SECRET TEST: Twirling his brass cane through ${locName(nextWonkaLoc)}, Willy Wonka leans down and presses a shimmering Everlasting Gobstopper into ${subject.name}’s palm—"Keep it secret, keep it safe—it never loses its flavor!" (Prevents starvation while held · Heir Favor rises)`,
      });
    } else if (bs.wonkaBetrayedWonka) {
      // Wonka coldly punishes a confirmed Slugworth traitor!
      bs.wonkaHeirFavor = Math.min(-10, (bs.wonkaHeirFavor ?? 0) - 3);
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        locationId: nextWonkaLoc,
        involvedIds: [subject.id],
        text: `WILLY WONKA’S COLD REBUKE: Willy Wonka fixes ${subject.name} with an icy stare in ${locName(nextWonkaLoc)}—"You stole Fizzy Lifting glory and sold out to Slugworth! You get NOTHING! Good day!"—snapping his fingers as a blast of scalding candy steam scorches ${subject.name}!`,
      });
      inflictInjury(subject, 'burn', 'Willy Wonka Steam Reprisal');
    } else {
      const virtuous =
        subject.morality === 'good' ||
        Object.keys(subject.goodDeedsToward ?? {}).length > 0 ||
        subject.int >= 3 ||
        (bs.wonkaHeirFavor ?? 0) >= 2;
      if (virtuous && rng() < 0.68) {
        bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 2;
        addSanity(subject, 1);
        const giftRoll = rng();
        let giftNote = '';
        if (giftRoll < 0.35 && (bs.wonkaFizzyCharges ?? 0) < 2) {
          bs.wonkaFizzyCharges = (bs.wonkaFizzyCharges ?? 0) + 1;
          giftNote = ` He winks and slips ${p.obj} a sealed Fizzy Lifting Drink vial!`;
        } else if (giftRoll < 0.7) {
          subject.treatedFood = (subject.treatedFood ?? 0) + 3;
          giftNote = ` He tosses ${p.obj} a gilded pouch of Snozzberry Rations (+3 lbs).`;
        }
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: nextWonkaLoc,
          involvedIds: [subject.id],
          text: `WILLY WONKA’S FAVOR: Tipping his plum velvet top hat in ${locName(nextWonkaLoc)}, Willy Wonka observes ${subject.name}’s composure with quiet delight—"A little nonsense now and then is relished by the wisest men." (+1 Sanity · Heir Favor rises)${giftNote}`,
        });
      } else {
        bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) - 1;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: nextWonkaLoc,
          involvedIds: [subject.id],
          text: `WILLY WONKA’S DISAPPROVAL: Willy Wonka narrows his eyes at ${subject.name}’s ruthless behavior in ${locName(nextWonkaLoc)}, muttering "We are the music makers, and we are the dreamers of dreams—not vandals!" before vanishing behind a candy-striped door.`,
        });
      }
    }
  }

  // --- 2. ARTHUR SLUGWORTH’S SECRET GOBSTOPPER BRIBE TEST ---
  const gobstopperHolders = living.filter(
    (t) =>
      t.biomeState?.wonkaHasGobstopper &&
      !t.biomeState?.wonkaRefusedSlugworth &&
      !t.biomeState?.wonkaBetrayedWonka
  );
  if (gobstopperHolders.length > 0 && dayNumber >= 2 && rng() < 0.45) {
    const target = pick(gobstopperHolders, rng);
    const bs = ensureWonkaTribute(target);
    const p = getPronouns(target);
    sys.wonkaSlugworthActive = true;

    // Morality, INT, and Heir Favor govern whether they refuse Slugworth or take the bribe!
    let refuseChance = 0.55;
    if (target.morality === 'good') refuseChance += 0.28;
    if (target.morality === 'evil') refuseChance -= 0.36;
    if (target.int >= 3) refuseChance += 0.1;
    if ((bs.wonkaHeirFavor ?? 0) >= 3) refuseChance += 0.12;
    refuseChance = Math.max(0.15, Math.min(0.92, refuseChance));

    if (rng() < refuseChance) {
      bs.wonkaRefusedSlugworth = true;
      bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 5;
      addSanity(target, 1);
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        locationId: target.location,
        involvedIds: [target.id],
        text: `ARTHUR SLUGWORTH’S TEST — PASSED! From a shadowy alcove in ${locName(target.location)}, Arthur Slugworth whispers an offer of elite weaponry and limitless rations for ${target.name}’s Everlasting Gobstopper. ${target.name} refuses coldly and keeps ${p.poss} word to Willy Wonka—unaware Slugworth smiles from the shadows in approval! (+1 Sanity · Huge Heir Favor)`,
      });
    } else {
      bs.wonkaBetrayedWonka = true;
      bs.wonkaHasGobstopper = false;
      bs.wonkaHeirFavor = -20;
      target.treatedFood = (target.treatedFood ?? 0) + 6;
      target.treatedWater = Math.min(2, (target.treatedWater ?? 0) + 1.5);
      // Upgrade to Willy Wonka's elite weapon or golden foil overalls as illicit bribe loot
      if (!target.weaponId || (WEAPONS[target.weaponId]?.tier ?? 0) < 4) {
        target.weaponId = 'wonka_brass_cane';
      }
      if (!target.armorId || (ARMORS[target.armorId]?.tier ?? 0) < 3) {
        target.armorId = 'wonka_loompa_overalls';
      }
      logs.push({
        id: makeEntryId(),
        category: 'betrayal',
        locationId: target.location,
        involvedIds: [target.id],
        betrayerIds: [target.id],
        text: `ARTHUR SLUGWORTH’S BRIBE — BETRAYAL! Tempted in the shadows of ${locName(target.location)}, ${target.name} hands over ${p.poss} Everlasting Gobstopper to Arthur Slugworth in exchange for illicit battle gear and a packed supply crate (+1.4 Combat, +6 lbs rations)—forfeiting Willy Wonka’s Heir Favor forever!`,
      });
    }
  }

  // --- 3. SIGNATURE TEMPTATION & "NAUGHTY CHILD" FATALITIES (balanced across all 4 factory rooms) ---
  const isWhimsicalTone = state.config.wonkaTrapTone === 'whimsical';
  const trapLethalMult = isWhimsicalTone ? 0.22 : 1.0;
  const livingNowForTempt = living.filter((t) => t.alive);
  const temptationSlots = livingNowForTempt.length >= 10 ? 2 : 1;
  const usedTemptRooms = new Set<LocationId>();
  const usedTemptIds = new Set<string>();
  for (let slot = 0; slot < temptationSlots; slot++) {
    const pool = livingNowForTempt.filter(
      (t) => t.alive && !usedTemptIds.has(t.id) && !usedTemptRooms.has(t.location)
    );
    if (pool.length === 0 || livingNowForTempt.filter((t) => t.alive).length <= 2) break;
    if (rng() >= (slot === 0 ? 0.64 : 0.42)) continue;
    // Prefer underrepresented rooms (especially Chocolate Room if anyone is still there) so all 4 iconic traps shine
    const cornPool = pool.filter((t) => t.location === 'cornucopia');
    const candidate = cornPool.length > 0 && rng() < 0.45 ? pick(cornPool, rng) : pick(pool, rng);
    usedTemptIds.add(candidate.id);
    usedTemptRooms.add(candidate.location);
    const bs = ensureWonkaTribute(candidate);
    const p = getPronouns(candidate);
    const loc = candidate.location;
    const aliveRemaining = livingNowForTempt.filter((t) => t.alive).length;
    // Greedy / low-INT / hungry / low-favor tributes are much more susceptible to temptation
    const resistBonus =
      (candidate.int >= 4 ? 0.16 : candidate.int >= 3 ? 0.08 : -0.06) +
      (candidate.morality === 'good' ? 0.1 : candidate.morality === 'evil' ? -0.14 : 0) +
      (bs.wonkaRefusedSlugworth ? 0.14 : 0);

    if (loc === 'cornucopia') {
      // Chocolate River Glass Pipe (Augustus Gloop trap)
      if (rng() < 0.46 + resistBonus) {
        bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [candidate.id],
          text: `CHOCOLATE RIVER TEMPTATION: Kneeling near the foaming river in ${locName(loc)}, ${candidate.name} catches the thunderous suction of the giant glass pipe just in time and steps cleanly back from the bank.`,
        });
      } else if (rng() < 0.54 * trapLethalMult && aliveRemaining > 2) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [candidate.id],
          diedIds: [candidate.id],
          text: `CHOCOLATE RIVER GLASS PIPE! Unable to resist scooping rich melted chocolate straight from the river, ${candidate.name} tumbles headfirst into the current and shoots straight up the giant glass suction pipe toward the Fudge Room!`,
        });
        killTributeCb(candidate, 'sucked up the Chocolate River glass pipe to the Fudge Room', null);
        emitOompaVerdict(state, candidate, 'river', logs, rng, makeEntryId);
      } else {
        bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) - 2;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [candidate.id],
          text: `CHOCOLATE RIVER SUCTION! ${candidate.name} leans too far over the Chocolate River bank and gets yanked halfway toward the glass suction pipe before clawing free, bruised and drenched in hot cocoa!`,
        });
        inflictInjury(candidate, 'blunt', 'Chocolate River Glass Pipe');
      }
    } else if (loc === 'forest') {
      // Three-Course-Dinner Blueberry Gum OR Fizzy Lifting Drinks
      if (rng() < 0.54) {
        if (rng() < 0.46 + resistBonus) {
          bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `THREE-COURSE-DINNER GUM: Spotting a gleaming strip of prototype blueberry-pie chewing gum on the Inventing Room belt, ${candidate.name} remembers Willy Wonka’s warning and walks away untouched.`,
          });
        } else if (rng() < 0.52 * trapLethalMult && aliveRemaining > 2) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            diedIds: [candidate.id],
            text: `BLUEBERRY GUM TRANSFORMATION! Defying every warning in ${locName(loc)}, ${candidate.name} chews the Three-Course-Dinner Gum—turning deep violet at dessert and swelling into an enormous immobile blueberry rolled straight to the Juicing Room!`,
          });
          killTributeCb(candidate, 'swelled into a giant blueberry from Three-Course-Dinner Gum', null);
          emitOompaVerdict(state, candidate, 'gum', logs, rng, makeEntryId);
        } else {
          bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) - 2;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `BLUEBERRY GUM SCARE! ${candidate.name} takes a reckless bite of Three-Course-Dinner Gum in ${locName(loc)}, spitting it out frantically as violet juice swells ${p.poss} cheeks and cramps ${p.poss} ribs!`,
          });
          inflictInjury(candidate, 'blunt', 'Three-Course-Dinner Gum');
        }
      } else {
        // Fizzy Lifting Vat temptation — can either pocket a vial safely or float toward the fan!
        if (rng() < 0.45 + resistBonus || bs.wonkaCraftedRespirator) {
          bs.wonkaFizzyCharges = Math.min(2, (bs.wonkaFizzyCharges ?? 0) + 1);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `FIZZY LIFTING STASH: Carefully siphoning from the bubbling Inventing Room cauldron, ${candidate.name} seals a Fizzy Lifting Drink vial for an emergency aerial escape!`,
          });
        } else if (rng() < 0.48 * trapLethalMult && aliveRemaining > 2) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            diedIds: [candidate.id],
            text: `FIZZY LIFTING EXHAUST FAN! Sneaking a reckless gulp from the Fizzy Lifting vat in ${locName(loc)}, ${candidate.name} shoots uncontrollably toward the spinning ceiling exhaust fan without burping in time!`,
          });
          killTributeCb(candidate, 'pulled into the roaring Fizzy-Lifting ceiling exhaust fan', null);
          emitOompaVerdict(state, candidate, 'fizzy', logs, rng, makeEntryId);
        } else {
          bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) - 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `FIZZY LIFTING CLOSE CALL! ${candidate.name} floats dangerously close to the Inventing Room ceiling fan before managing a desperate burp and crashing hard onto the tiled floor!`,
          });
          inflictInjury(candidate, 'blunt', 'Fizzy Lifting Fall');
        }
      }
    } else if (loc === 'field') {
      // Nut-Room "Bad Nut" Garbage Chute (100 Nut-Sorting Squirrels!)
      const hasSquirrelAlly = bs.sidekick === 'Loompaland Squirrel';
      if (hasSquirrelAlly || rng() < 0.46 + resistBonus) {
        bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [candidate.id],
          text: `100 NUT-SORTING SQUIRRELS: The 100 Nut-Sorting Squirrels pause mid-shell in ${locName(loc)} to glare at ${candidate.name}, who ${hasSquirrelAlly ? `receives a friendly chirp from ${p.poss} Loompaland Squirrel companion and` : ''} keeps hands politely off the golden walnuts.`,
        });
      } else if (rng() < 0.52 * trapLethalMult && aliveRemaining > 2) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [candidate.id],
          diedIds: [candidate.id],
          text: `BAD NUT — GARBAGE CHUTE! Reaching greedily for a prized golden walnut in ${locName(loc)}, ${candidate.name} is tackled by the 100 Nut-Sorting Squirrels, tapped firmly on the forehead, declared a "BAD NUT," and tossed straight down the garbage chute!`,
        });
        killTributeCb(candidate, 'declared a Bad Nut by the 100 Nut-Sorting Squirrels and thrown down the garbage chute', null);
        emitOompaVerdict(state, candidate, 'nut', logs, rng, makeEntryId);
      } else {
        bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) - 2;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [candidate.id],
          text: `100 NUT-SORTING SQUIRRELS AMBUSH! Several chittering Nut-Sorting Squirrels swarm ${candidate.name} near the chute rim in ${locName(loc)}, scratching ${p.obj} badly before ${p.subj} breaks free from the edge!`,
        });
        inflictInjury(candidate, 'laceration', '100 Nut-Sorting Squirrels');
      }
    } else if (loc === 'lake') {
      // Wonkavision Shrink-Ray OR S.S. Wonkatania Psychedelic Tunnel Ride
      if (!bs.wonkaShrunken && rng() < 0.48) {
        if (rng() < 0.48 + resistBonus) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `WONKAVISION SHRINK-RAY: The blinding studio camera flashes across ${locName(loc)}, but ${candidate.name} leaps cleanly outside the transmitter beam before ${p.subj} can be beamed across the room.`,
          });
        } else {
          bs.wonkaShrunken = true;
          bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) - 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `WONKAVISION SHRINK-RAY! Caught squarely in the blinding white transmitter flash in ${locName(loc)}, ${candidate.name} reassembles on the receiver screen at candy-bar height! (-2.2 Combat until restored at the Inventing Room Taffy Puller)`,
          });
        }
      } else {
        // S.S. Wonkatania Psychedelic Tunnel Ride
        if (candidate.int >= 4 && rng() < 0.4) {
          addSanity(candidate, 1);
          bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `S.S. WONKATANIA PSYCHEDELIC TUNNEL: Swept aboard the roaring S.S. Wonkatania paddle-boat into flashing strobe visions, ${candidate.name} keeps an iron gaze on the spinning kaleidoscope and emerges strangely lucid (+1 Sanity)!`,
          });
        } else {
          addInsanity(candidate, 2);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            involvedIds: [candidate.id],
            text: `S.S. WONKATANIA PSYCHEDELIC TUNNEL! Flashing strobes, roaring speed, and sinister nursery chants engulf ${candidate.name} inside the S.S. Wonkatania tunnel ("There’s no earthly way of knowing...")—leaving ${p.obj} trembling with vivid hallucinations (+2 Insanity)!`,
          });
        }
      }
    }
  }

  // --- 4. TAFFY PULLER RESTORATION (Un-shrinks Shrunken tributes in the Inventing Room) ---
  const shrunkenLiving = living.filter((t) => t.alive && t.biomeState?.wonkaShrunken);
  for (const tiny of shrunkenLiving) {
    if (tiny.location === 'forest' && rng() < 0.8) {
      tiny.biomeState!.wonkaShrunken = false;
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        locationId: 'forest',
        involvedIds: [tiny.id],
        text: `TAFFY PULLER RESTORATION! Reaching the Inventing Room’s brass Taffy Puller, ${tiny.name} cranks the stretching levers (with a reluctant Oompa-Loompa spotting the gears) and pops back to full human size!`,
      });
    } else if (tiny.location !== 'forest' && !tiny.teamId && rng() < 0.45) {
      // Gently steer solo shrunken tributes toward the Inventing Room so they aren't stuck tiny forever
      tiny.location = 'forest';
      logs.push({
        id: makeEntryId(),
        category: 'movement',
        locationId: 'forest',
        involvedIds: [tiny.id],
        text: `Still shrunk to candy-bar size, ${tiny.name} scurries beneath the candy pipes toward ${locName('forest')} in search of the Taffy Puller.`,
      });
    }
  }

  // --- 5. GREAT GLASS ELEVATOR FAST-TRAVEL (Team-Safe! Disabled once Final Event locks the showdown area) ---
  const prevElev = sys.wonkaElevatorLocation ?? 'forest';
  const riders = living.filter((t) => t.alive && t.location === prevElev);
  if (!state.finalEventOccurred && !state.inFinalePhase && riders.length > 0 && rng() < 0.25) {
    const rider = pick(riders, rng);
    const dest = pick(
      ALL_LOCATIONS.filter((l) => l !== prevElev),
      rng
    );
    const riderTeam = rider.teamId ? state.teams[rider.teamId] : null;
    const coLocatedParty = riderTeam
      ? riderTeam.memberIds
          .map((id) => state.tributes[id])
          .filter((m) => m && m.alive && m.location === prevElev)
      : [rider];
    for (const m of coLocatedParty) {
      m.location = dest;
    }
    if (riderTeam) {
      riderTeam.location = dest;
    }
    sys.wonkaElevatorLocation = dest;
    const dirWord = pick(['sideways', 'slantways', 'longways', 'squareways'], rng);
    const partyNames =
      coLocatedParty.length === 1
        ? rider.name
        : coLocatedParty.length === 2
        ? `${coLocatedParty[0].name} and ${coLocatedParty[1].name}`
        : `${coLocatedParty.slice(0, -1).map((m) => m.name).join(', ')}, and ${coLocatedParty[coLocatedParty.length - 1].name}`;
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      locationId: dest,
      involvedIds: coLocatedParty.map((m) => m.id),
      text:
        coLocatedParty.length === 1
          ? `GREAT GLASS ELEVATOR! ${partyNames} leaps into the hovering Great Glass Elevator in ${locName(prevElev)}, slams a glowing button, and rockets ${dirWord} across the rafters into ${locName(dest)}!`
          : `GREAT GLASS ELEVATOR! ${partyNames} pile together into the hovering Great Glass Elevator in ${locName(prevElev)}, slam a glowing button, and rocket ${dirWord} across the rafters into ${locName(dest)}!`,
    });
  } else {
    sys.wonkaElevatorLocation = pick(ALL_LOCATIONS, rng);
  }

  // --- 6. INT 2+ FACTORY CRAFTING, NPC ALLY BONDING & ALLY PERKS ---
  const stillLiving = living.filter((t) => t.alive);
  if (stillLiving.length > 0 && rng() < 0.36) {
    const actor = pick(stillLiving, rng);
    const bs = ensureWonkaTribute(actor);

    // 6a. INT 2+ Craftable (max 1 crafted gear piece per tribute unless INT >= 4)
    const canCraft =
      actor.int >= 2 &&
      ((!bs.wonkaCraftedRespirator && !bs.wonkaCraftedApron) ||
        (actor.int >= 4 && (!bs.wonkaCraftedRespirator || !bs.wonkaCraftedApron)));
    if (canCraft && rng() < 0.35) {
      if (!bs.wonkaCraftedRespirator && (bs.wonkaCraftedApron || rng() < 0.5)) {
        bs.wonkaCraftedRespirator = true;
        actor.hasBiomeCraftedItem = true;
        actor.biomeCraftedItemName = 'Burp-Valve Respirator';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: actor.location,
          involvedIds: [actor.id],
          text: `FACTORY CRAFTING: Using brass pressure-valves from ${locName(actor.location)}, ${actor.name} crafts a Burp-Valve Respirator (+0.8 Combat · negates Fizzy Fan & Steam-Valve hazards)!`,
        });
      } else if (!bs.wonkaCraftedApron) {
        bs.wonkaCraftedApron = true;
        actor.hasBiomeCraftedItem = true;
        actor.biomeCraftedItemName = 'Sugar-Shield Apron';
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: actor.location,
          involvedIds: [actor.id],
          text: `FACTORY CRAFTING: Weaving tempered sugar-glass and golden wrapper foil in ${locName(actor.location)}, ${actor.name} crafts a Sugar-Shield Apron (+0.9 Combat · resists Molten Taffy & Sugar-Wasps)!`,
        });
      }
    } else if (!bs.sidekick && (actor.cha >= 2 || actor.morality === 'good') && rng() < 0.36) {
      // 6b. NPC Ally Bonding: Trained Golden Goose or Loompaland Squirrel
      const isGoose = actor.location === 'cornucopia' || rng() < 0.5;
      const allyName = isGoose ? 'Trained Golden Goose' : 'Loompaland Squirrel';
      bs.sidekick = allyName;
      bs.wonkaHeirFavor = (bs.wonkaHeirFavor ?? 0) + 1;
      if (isGoose) {
        actor.spotlightPopularityBonus = (actor.spotlightPopularityBonus ?? 0) + 2;
      }
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: actor.location,
        involvedIds: [actor.id],
        text: isGoose
          ? `WONKA ALLY BONDED: Offering gentle peppermint crumbs in ${locName(actor.location)}, ${actor.name} earns the loyalty of a Trained Golden Goose (+0.7 Combat, lays gleaming golden sponsor eggs & pecks rivals in battle)!`
          : `WONKA ALLY BONDED: Sharing a whole unbroken walnut in ${locName(actor.location)}, ${actor.name} befriends a nimble Loompaland Squirrel (+0.8 Combat, warns against Bad Nut traps & assists in battle)!`,
      });
    } else if (bs.sidekick === 'Trained Golden Goose' && rng() < 0.45) {
      actor.spotlightPopularityBonus = (actor.spotlightPopularityBonus ?? 0) + 1;
      actor.treatedFood = (actor.treatedFood ?? 0) + 2;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: actor.location,
        involvedIds: [actor.id],
        text: `GOLDEN GOOSE BOUNTY: ${actor.name}’s Trained Golden Goose honks proudly in ${locName(actor.location)} and lays a shimmering foil-wrapped golden egg (+1 Sponsor Popularity, +2 lbs gourmet chocolate)!`,
      });
    } else if (bs.sidekick === 'Loompaland Squirrel' && rng() < 0.45) {
      actor.treatedFood = (actor.treatedFood ?? 0) + 2;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: actor.location,
        involvedIds: [actor.id],
        text: `SQUIRREL SCOUTING: ${actor.name}’s Loompaland Squirrel darts along the rafters of ${locName(actor.location)} and drops a stash of cracked golden walnuts into ${actor.name}’s pack (+2 lbs food)!`,
      });
    } else if (rng() < 0.45) {
      // 6c. Lickable Wallpaper / Snozzberry Rations
      actor.treatedFood = (actor.treatedFood ?? 0) + 2;
      actor.hunger = Math.max(0, (actor.hunger ?? 0) - 1);
      addSanity(actor, 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: actor.location,
        involvedIds: [actor.id],
        text: `SNOZZBERRY RATIONS: Stopping by a shimmering corridor of Lickable Wallpaper in ${locName(actor.location)}, ${actor.name} harvests fresh Snozzberry Rations—the snozzberries really taste like snozzberries! (+2 lbs food, +1 Sanity)`,
      });
    }
  }

  // --- 7. GOLDEN TICKET / GREAT GLASS ELEVATOR ESCAPE VICTORY (when wonkaTicketEscapeMode === 'escape_victor') ---
  if (
    state.config.wonkaTicketEscapeMode === 'escape_victor' &&
    !state.gameOver &&
    dayNumber >= 3
  ) {
    const strictEscape = Boolean(state.config.requireEscapeToWin);
    const worthyHeir = stillLiving.find(
      (t) =>
        t.alive &&
        !t.biomeState?.wonkaBetrayedWonka &&
        Boolean(t.biomeState?.wonkaHasGobstopper) &&
        Boolean(t.biomeState?.wonkaRefusedSlugworth) &&
        (t.biomeState?.wonkaHeirFavor ?? 0) >= 6
    );
    if (worthyHeir && rng() < 0.55) {
      sys.wonkaHeirAwardedId = worthyHeir.id;
      if (strictEscape) {
        if (!worthyHeir.biomeState) worthyHeir.biomeState = {};
        worthyHeir.biomeState.wonkaEscaped = true;
        const prevEscaped = sys.wonkaEscapedIds ?? [];
        if (!prevEscaped.includes(worthyHeir.id)) {
          sys.wonkaEscapedIds = [...prevEscaped, worthyHeir.id];
        }
        worthyHeir.alive = false;
        worthyHeir.causeOfDeath = 'escaped through the roof aboard the Great Glass Elevator';
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: worthyHeir.location,
          involvedIds: [worthyHeir.id],
          text: `GREAT GLASS ELEVATOR ESCAPE! Placing the Everlasting Gobstopper gently on Willy Wonka’s desk, ${worthyHeir.name} wins the Factory Deed and smashes straight through the glass roof into the sky—securing escape victory while the remaining guests still trapped inside the factory fight on!`,
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          locationId: worthyHeir.location,
          involvedIds: [worthyHeir.id],
          text: `SO SHINES A GOOD DEED IN A WEARY WORLD! Placing the Everlasting Gobstopper gently on Willy Wonka’s desk, ${worthyHeir.name} wins the Factory Deed—stepping with Wonka into the Great Glass Elevator and smashing straight through the glass roof into the sky as the Chocolate Factory’s Heir Victor!`,
        });
        state.gameOver = true;
        state.victorIds = [worthyHeir.id];
        state.victoryMessage = `GREAT GLASS ELEVATOR ESCAPE! ${worthyHeir.name} passed Willy Wonka’s Everlasting Gobstopper test, inherited the Chocolate Factory, and soared through the glass roof to victory!`;
      }
    }
  }

  // Silence unused phaseLabel lint warning if needed while keeping signature clean
  void phaseLabel;
}

export function buildWonkaMapOverlay(state: EngineState): BiomeMapOverlayState {
  const sys = state.biomeSystemState;
  const wonkaLoc: LocationId = sys?.wonkaLocation ?? 'cornucopia';
  const elevLoc: LocationId = sys?.wonkaElevatorLocation ?? 'forest';
  const living = Object.values(state.tributes).filter((t) => t.alive);

  const entities: BiomeMapEntity[] = [
    {
      id: 'wonka_boss',
      name: 'Willy Wonka',
      location: wonkaLoc,
      colorHex: '#F5C542',
      icon: 'ring',
      detail: 'Roaming Proprietor · Judging Heir Favor',
    },
    {
      id: 'wonka_elevator',
      name: 'Great Glass Elevator',
      location: elevLoc,
      colorHex: '#38BDF8',
      icon: 'clone',
      detail: 'Fast-Travel Dock',
    },
  ];

  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {
    cornucopia: { badges: [{ label: 'Chocolate Pipe', tone: 'warn' }] },
    forest: { badges: [{ label: 'Taffy Puller & Gum', tone: 'magic' }] },
    field: { badges: [{ label: '100 Squirrels & Chute', tone: 'danger' }] },
    lake: { badges: [{ label: 'Wonkavision & Tunnel', tone: 'info' }] },
  };

  if (sys?.wonkaActiveAnomaly) {
    const anomLabel: Record<string, string> = {
      steam_fog: 'Steam-Valve Fog',
      sugar_static: 'Sugar-Dust Static',
      boiler_overheat: 'Boiler Overheat',
      factory_blackout: 'Factory Blackout',
    };
    const lbl = anomLabel[sys.wonkaActiveAnomaly] ?? 'Factory Anomaly';
    for (const loc of ALL_LOCATIONS) {
      sectorOverlays[loc]?.badges.push({ label: lbl, tone: 'danger' });
    }
  }

  const topHeir = [...living]
    .filter((t) => !t.biomeState?.wonkaBetrayedWonka)
    .sort((a, b) => (b.biomeState?.wonkaHeirFavor ?? 0) - (a.biomeState?.wonkaHeirFavor ?? 0))[0];
  const gobCount = living.filter((t) => t.biomeState?.wonkaHasGobstopper).length;
  const shrunkenCount = living.filter((t) => t.biomeState?.wonkaShrunken).length;

  return {
    bannerTitle: "Willy Wonka's Chocolate Factory",
    bannerDetail: topHeir
      ? `Heir Frontrunner: ${topHeir.name} (Favor ${topHeir.biomeState?.wonkaHeirFavor ?? 0}) · Gobstoppers: ${gobCount}${shrunkenCount > 0 ? ` · Shrunken: ${shrunkenCount}` : ''}`
      : `Gobstoppers Active: ${gobCount} · Oompa-Loompa Verdicts: ${sys?.wonkaOompaVerdictCount ?? 0}`,
    meterLabel: 'Oompa-Loompa Verdicts',
    meterPct: Math.min(100, (sys?.wonkaOompaVerdictCount ?? 0) * 18),
    meterTone: (sys?.wonkaOompaVerdictCount ?? 0) >= 4 ? 'danger' : (sys?.wonkaOompaVerdictCount ?? 0) >= 2 ? 'warn' : 'ok',
    entities,
    sectorOverlays,
  };
}

export function resolveWonkaResultsOutcome(
  state: EngineState,
  victors: TributeState[]
): { themeResultBannerKey: string; themeResultHeadline: string } {
  const vCount = victors.length;
  const vNames = victors.map((v) => v.name);
  const multiNames =
    vCount <= 2 ? vNames.join(' & ') : `${vNames.slice(0, -1).join(', ')} & ${vNames[vCount - 1]}`;

  if (vCount === 0) {
    return {
      themeResultBannerKey: 'wonka_res_oompa_finale',
      themeResultHeadline: 'No Victor — The Oompa-Loompas Sing the Final Verdict',
    };
  }

  const heirVictors = victors.filter(
    (v) =>
      !v.biomeState?.wonkaBetrayedWonka &&
      (Boolean(v.biomeState?.wonkaRefusedSlugworth) ||
        (Boolean(v.biomeState?.wonkaHasGobstopper) && (v.biomeState?.wonkaHeirFavor ?? 0) >= 3) ||
        (v.biomeState?.wonkaHeirFavor ?? 0) >= 6)
  );

  if (heirVictors.length > 0) {
    if (state.biomeSystemState) {
      state.biomeSystemState.wonkaHeirAwardedId = heirVictors[0].id;
    }
    return {
      themeResultBannerKey: 'wonka_res_heir_elevator',
      themeResultHeadline:
        vCount === 1
          ? `Heir to the Chocolate Factory: ${vNames[0]} Ascends in the Great Glass Elevator!`
          : `Heirs to the Chocolate Factory: ${multiNames}`,
    };
  }

  return {
    themeResultBannerKey: 'wonka_res_survivor',
    themeResultHeadline:
      vCount === 1
        ? `Golden Ticket Survivor: ${vNames[0]}`
        : `Golden Ticket Co-Survivors: ${multiNames}`,
  };
}
