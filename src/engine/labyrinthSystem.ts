import {
  ARMORS,
  WEAPONS,
  type BiomeMapEntity,
  type BiomeMapOverlayState,
  type BiomeSectorOverlay,
  type BossEntitySnapshot,
  type EngineState,
  type LabyrinthAnomalyKind,
  type LabyrinthMapState,
  type LocationId,
  type LogEntry,
  type TributeState,
} from './types';
import { buildMegaBiome, type BuiltMegaBiome } from './biomes/biomeBuilder';
import type { SiteThemePalette } from './siteThemes';
import { getPronouns } from './weaponsAndText';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

export const LABYRINTH_RING_META: ReadonlyArray<{
  ring: number;
  name: string;
  shortName: string;
  description: string;
  minProgress: number;
}> = [
  {
    ring: 0,
    name: 'Ring 0 · Entry Courtyard',
    shortName: 'Entry Courtyard',
    description: 'Sun-cracked Cretan marble plaza strewn with bronze blades, torches, and spools of golden thread.',
    minProgress: 0,
  },
  {
    ring: 1,
    name: 'Ring 1 · Outer Hedge & Stone Corridors',
    shortName: 'Outer Hedges',
    description: 'Overgrown ivy passages, carved dead-ends, false doors, and echoing stone arches.',
    minProgress: 20,
  },
  {
    ring: 2,
    name: 'Ring 2 · Torchlit Catacombs & Cisterns',
    shortName: 'Catacombs',
    description: 'Sunken aqueduct channels, pressure-plate dart halls, flickering sconces, and ancient bone alcoves.',
    minProgress: 40,
  },
  {
    ring: 3,
    name: 'Ring 3 · Hall of Mirrors & Shifting Walls',
    shortName: 'Hall of Mirrors',
    description: 'Grinding rotary limestone walls, bronze mirrors, and Sphinx riddle doors that split unwary teams.',
    minProgress: 60,
  },
  {
    ring: 4,
    name: 'Ring 4 · The Minotaur’s Inner Sanctum',
    shortName: 'Inner Sanctum',
    description: 'Torchlit brazen labyrinth core holding mythic relics, the Sunstone Exit Key, and the prowling Minotaur.',
    minProgress: 80,
  },
  {
    ring: 5,
    name: 'Ring 5 · The Gate of Dawn (Exit)',
    shortName: 'Gate of Dawn',
    description: 'Sunlit limestone archway opening beyond the Labyrinth to freedom and Victory.',
    minProgress: 100,
  },
];

export function getLabyrinthRingLabel(ring: number): string {
  const clamped = Math.max(0, Math.min(5, Math.floor(ring)));
  return LABYRINTH_RING_META[clamped]?.name ?? `Ring ${clamped}`;
}

export function getLabyrinthRingShortLabel(ring: number): string {
  const clamped = Math.max(0, Math.min(5, Math.floor(ring)));
  return LABYRINTH_RING_META[clamped]?.shortName ?? `Ring ${clamped}`;
}

export function progressToLabyrinthRing(progress: number, escaped?: boolean): number {
  if (escaped) return 5;
  if (progress >= 80) return 4;
  if (progress >= 60) return 3;
  if (progress >= 40) return 2;
  if (progress >= 20) return 1;
  return 0;
}

/**
 * Canonical 1-to-1 mapping from a Labyrinth Ring (0..5) to the engine LocationId.
 * - Ring 0 (Entry Courtyard) & Ring 1 (Outer Hedges) -> 'forest'
 * - Ring 2 (Torchlit Catacombs)                      -> 'lake'
 * - Ring 3 (Hall of Mirrors)                         -> 'field'
 * - Ring 4 (Inner Sanctum) & Ring 5 (Gate of Dawn)   -> 'cornucopia'
 */
export function labyrinthRingToLocation(ring: number): LocationId {
  if (ring >= 4) return 'cornucopia';
  if (ring === 3) return 'field';
  if (ring === 2) return 'lake';
  return 'forest';
}

export function syncLabyrinthTributeLocation(_state: EngineState, t: TributeState): LocationId {
  const bs = ensureLabTribute(t);
  const ring = bs.labyrinthEscaped
    ? 5
    : Math.max(
        0,
        Math.min(
          4,
          typeof bs.labyrinthRing === 'number'
            ? bs.labyrinthRing
            : progressToLabyrinthRing(bs.labyrinthProgress ?? 0, false)
        )
      );
  bs.labyrinthRing = ring;
  const loc = labyrinthRingToLocation(ring);
  t.location = loc;
  return loc;
}

export function syncAllLabyrinthLocations(state: EngineState): void {
  if (state.config.arenaThemeId !== 'labyrinth_maze') return;
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive) continue;
    syncLabyrinthTributeLocation(state, t);
  }
  for (const tm of Object.values(state.teams)) {
    const leader = state.tributes[tm.leaderId];
    if (leader && leader.alive) {
      tm.location = leader.location;
    } else {
      const firstAlive = tm.memberIds.map((mid) => state.tributes[mid]).find((m) => m?.alive);
      if (firstAlive) tm.location = firstAlive.location;
    }
  }
  const sys = state.biomeSystemState;
  if (sys && typeof sys.labyrinthMinotaurRing === 'number') {
    sys.labyrinthMinotaurRing = Math.max(1, Math.min(4, sys.labyrinthMinotaurRing));
    sys.labyrinthMinotaurLocation = labyrinthRingToLocation(sys.labyrinthMinotaurRing);
  }
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function makeLabyrinthPalette(): SiteThemePalette {
  return {
    bg: '#0B0E13',
    surface: '#131820',
    surfaceAlt: '#1A212C',
    surfaceElevated: '#222B39',
    border: '#333F52',
    accent: '#D4AF37',
    accentHover: '#E5C454',
    accentFg: '#0F1419',
    accentSoftText: '#F5DFA0',
    textStrong: '#F8F5EE',
    text: '#E6E1D6',
    textSecondary: '#C5BFA8',
    textMuted: '#949AA6',
    textDim: '#6B7280',
  };
}

function locLabel(loc: LocationId): string {
  switch (loc) {
    case 'cornucopia':
      return 'the Inner Sanctum (Ring 4)';
    case 'forest':
      return 'the Entry Courtyard & Outer Hedges';
    case 'field':
      return 'the Hall of Mirrors (Ring 3)';
    case 'lake':
      return 'the Torchlit Catacombs (Ring 2)';
  }
}

function anomalyDisplayLabel(kind: LabyrinthAnomalyKind): string {
  switch (kind) {
    case 'wall_shift':
      return 'Grinding Wall Shift';
    case 'torch_blackout':
      return 'Torch Blackout';
    case 'minotaur_roar':
      return 'Echoing Minotaur Roar';
    case 'catacomb_fog':
      return 'Creeping Catacomb Fog';
    case 'ceiling_tremor':
      return 'Crumbling Ceiling Tremor';
    default:
      return 'Torchlit Quiet';
  }
}

function ensureLabTribute(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  if (typeof t.biomeState.labyrinthProgress !== 'number') {
    t.biomeState.labyrinthProgress = 0;
  }
  if (typeof t.biomeState.labyrinthRing !== 'number') {
    t.biomeState.labyrinthRing = progressToLabyrinthRing(
      t.biomeState.labyrinthProgress,
      t.biomeState.labyrinthEscaped
    );
  }
  if (typeof t.biomeState.labyrinthSectorSlot !== 'number') {
    let hash = 0;
    for (let i = 0; i < t.id.length; i++) hash = (hash * 31 + t.id.charCodeAt(i)) % 8;
    t.biomeState.labyrinthSectorSlot = Math.abs(hash) % 8;
  }
  return t.biomeState;
}

export const LABYRINTH_MEGA_BIOME: BuiltMegaBiome = buildMegaBiome({
  id: 'labyrinth_maze',
  name: 'The Shifting Labyrinth',
  tagline: 'Concentric stone rings, Ariadne’s Thread, the Minotaur & the Gate of Dawn',
  description:
    'A monumental Cretan maze of shifting limestone corridors, overgrown hedge galleries, torchlit catacombs, mirror halls, and the Minotaur’s Inner Sanctum. Tracks every tribute’s depth across 5 concentric rings on a custom Concentric Labyrinth Map, disables outdoor sky weather in favor of indoor Maze Shifts, and supports 3 Escape Modes at the Gate of Dawn.',
  backdrop: 'greek_acropolis',
  accentHex: '#D4AF37',
  accent2Hex: '#C2410C',
  skyPalette: ['#0B0E13', '#1A1F28', '#2E251B'],
  groundHex: '#26211B',
  dayOverlayTint: 'rgba(212,175,55,0.06)',
  nightOverlayTint: 'rgba(11,14,19,0.34)',
  locations: {
    cornucopia: {
      label: 'Inner Sanctum (Ring 4)',
      narrative: 'the Inner Sanctum (Ring 4)',
      desc: 'Torchlit brazen labyrinth core (Ring 4) — required final showdown location holding mythic relics, the Sunstone Exit Key, and the Gate of Dawn',
      icon: 'compass',
      slug: 'brazen_sanctum',
    },
    forest: {
      label: 'Entry Courtyard & Outer Hedges (Rings 0–1)',
      narrative: 'the Entry Courtyard & Outer Hedges',
      desc: 'Sun-cracked Cretan entry plaza (Ring 0) and towering thorn-laced ivy corridors, false doors, and dead-end alleys (Ring 1)',
      icon: 'trees',
      slug: 'hedge_wing',
    },
    field: {
      label: 'Hall of Mirrors (Ring 3)',
      narrative: 'the Hall of Mirrors (Ring 3)',
      desc: 'Grinding rotary limestone walls, burnished bronze mirrors, and Sphinx riddle chambers (Ring 3)',
      icon: 'sparkles',
      slug: 'hall_of_mirrors',
    },
    lake: {
      label: 'Torchlit Catacombs (Ring 2)',
      narrative: 'the Torchlit Catacombs (Ring 2)',
      desc: 'Subterranean aqueduct basins, pressure-plate dart halls, and ancient skeletal alcoves (Ring 2)',
      icon: 'droplets',
      slug: 'catacomb_cisterns',
    },
  },
  terrain: {
    climbFeatureNoun: 'carved limestone ledge',
    climbActionVerb: 'scales a crumbling limestone cornice above the corridor',
    perchSpotPhrase: 'crouched atop a high stone balustrade overlooking the maze',
    perchInPhrase: 'along the upper stone gallery',
    perchUpPhrase: 'up the ivy-draped masonry pillars',
    perchBelowPhrase: 'on the flagstone passage below',
    perchWatchTarget: 'the overhead stone galleries',
    bluntImpactProp: 'a heavy bronze Minotaur brazier',
    scavengeStashSpot: 'inside a sealed Cretan burial niche',
    scavengeWeaponSpot: 'beside a fallen hoplite’s bronze rack',
    stealthBonus: 1,
    sponsorPriority: 'balanced',
    craftingNote:
      'INT 2+ tributes can fashion chalk route-markers, pitch torches, or bronze mirror-periscopes to scout shifting corridors.',
  },
  randomEncounterMultiplier: 1.05,
  predatorEncounterWeightMultiplier: 0.7,
  weatherMultipliers: { rain: 0, heatwave: 0, freezing: 0, fog: 0, thunderstorm: 0 },
  scarcity: {
    foodFindMult: 0.95,
    waterFindMult: 1.0,
    needsMode: 'scavenge',
    lakeWaterSource: 'the mossy sunken aqueduct cisterns',
    otherWaterSource: 'carved limestone spring-basins and sealed clay water jars',
  },
  huntingGame: {
    large: ['Cretan wild goat', 'Cretan wild goats', '10'],
    small: ['catacomb cave hare', 'catacomb cave hares', '4'],
    bird: ['labyrinth rock dove', 'labyrinth rock doves', '3'],
  },
  wildlife: {
    snake: {
      name: 'Cretan Horned Viper',
      plural: 'Cretan Horned Vipers',
      venomName: 'serpent venom',
      ambushStyle: 'venom',
    },
    boar: {
      name: 'Brazen Labyrinth Hound',
      plural: 'Brazen Labyrinth Hounds',
      combatScore: 7,
      meatLbs: 6,
      attackVerb: 'lunges out of a torchlit alcove with snapping bronze-plated jaws',
    },
    bear: {
      name: 'Stone Gargoyle Sentinel',
      plural: 'Stone Gargoyle Sentinels',
      combatScore: 9,
      meatLbs: 4,
      attackVerb: 'drops from a vaulted archway with grinding limestone talons',
    },
    bloodMoonApex: {
      singular: 'The Brazen Bull-Golem',
      plural: 'Brazen Bull-Golems',
      baseCombatScore: 11,
      attackVerb: 'charges down the echoing corridor with lowered bronze horns',
      meatLbs: 8,
    },
  },
  hazards: {
    insectName: 'Bronze Clockwork Scarabs',
    insectSingular: 'Bronze Clockwork Scarab',
    insectVenomLabel: 'alchemical needle-sting',
    quicksandName: 'a collapsing catacomb silt sinkhole',
    poisonPlantName: 'pale subterranean nightshade fungi',
    mimicBirdName: 'Echoing Sphinx Ravens',
  },
  uniqueMechanics: {
    craftingItemName: 'Chalk Route-Markers & Mirror Periscope',
    craftingPerk: 'Maps shifting corridors and spots pressure-plate traps before triggering them',
    craftingLogDesc: 'etched limestone chalk markers and a salvaged bronze mirror-periscope',
    twistTitle: 'Concentric Shifting Maze & Gate of Dawn',
    twistSummary:
      'Every tribute’s depth is tracked across Rings 0–5 on a custom Concentric Labyrinth Map. Ariadne’s Golden Thread locks progress against Wall Shifts, Sphinx Riddle Doors hold the Sunstone Exit Key, the Minotaur prowls Rings 1–4, and 3 Escape Modes govern the Gate of Dawn.',
    environmentalTwistOdds: 0.25,
    environmentalTwistKind: 'wall_shift',
    environmentalTwistText:
      'Counterweighted limestone corridors grind into a new configuration across the Labyrinth.',
  },
  events: [
    {
      id: 'collapse',
      loc: 'field',
      slug: 'grinding_wall_shift',
      eventName: 'Great Grinding Wall Shift',
      effectKind: 'collapse',
      motif: 'collapse_quake',
      verbDeath: 'crushed between two grinding monolithic labyrinth walls as the corridors rotate',
      failPhrase: 'is slammed against cold limestone as massive counterweighted walls slam shut across the passage',
      introText:
        'GREAT WALL SHIFT! Deafening stone-on-stone thunder shakes the Labyrinth as towering limestone corridors grind and rotate into an entirely new layout!',
      injuryKind: 'blunt',
      escapePhrase: 'dives cleanly through a narrowing archway just before the monolith locks shut',
    },
    {
      id: 'glass_downdraft',
      loc: 'lake',
      slug: 'daedalus_dart_gauntlet',
      eventName: 'Daedalus Pressure-Plate Gauntlet',
      effectKind: 'glass_storm',
      motif: 'artillery_barrage',
      verbDeath: 'skewered by a volley of bronze spring-loaded darts triggered in a sunken flagstone gallery',
      failPhrase: 'steps onto a recessed bronze pressure plate, unleashing a whistling hail of wall darts',
      introText:
        'DAEDALUS TRAP GAUNTLET! Ancient bronze counterweights snap throughout the corridors, arming pressure-plate dart vents and swinging scythe pendulums!',
      injuryKind: 'claw_gash',
      escapePhrase: 'spots the hairline flagstone seams and threads safely past the bronze vents',
    },
    {
      id: 'sinkhole',
      loc: 'lake',
      slug: 'catacomb_torch_blackout',
      eventName: 'Total Corridor Blackout',
      effectKind: 'sinkhole',
      motif: 'abyssal_surge',
      verbDeath: 'plunges down an unlit sunken cistern shaft during the pitch-black Labyrinth Blackout',
      failPhrase: 'loses all footing in pitch darkness as an icy subterranean draft extinguishes the wall sconces',
      introText:
        'TOTAL CORRIDOR BLACKOUT! A subterranean gale screams through the air shafts, snuffing out hundreds of bronze sconces and plunging the Labyrinth into suffocating dark!',
      injuryKind: 'blunt',
      escapePhrase: 'keeps one hand pressed along the carved frieze and navigates by touch',
    },
    {
      id: 'mutts',
      loc: 'forest',
      slug: 'gargoyle_sentinel_awakening',
      eventName: 'Stone Gargoyle Sentinel Awakening',
      effectKind: 'mutts',
      motif: 'apex_pack',
      verbDeath: 'torn apart by animated Bronze-Winged Gargoyle Sentinels swooping down a narrow gallery',
      failPhrase: 'is cornered beneath a vaulted arch by grinding stone Gargoyle Sentinels',
      introText:
        'GARGOYLE SENTINELS AWAKEN! Clockwork stone sentinels detach from the archway friezes with metallic screeches, patrolling the corridors for trespassers!',
      injuryKind: 'claw_gash',
      escapePhrase: 'smashes a sentinel’s bronze wing-joint and sprints through a low grate',
    },
    {
      id: 'acid_fog',
      loc: 'forest',
      slug: 'cistern_alchemical_mist',
      eventName: 'Sunken Cistern Vapor Surge',
      effectKind: 'acid_fog',
      motif: 'toxic_gas',
      verbDeath: 'overcome by blinding sulfurous vapor venting from ancient bronze pipes beneath the cisterns',
      failPhrase: 'inhales searing alchemical mist venting up through the catacomb floor grates',
      introText:
        'CISTERN VAPOR SURGE! Hissing amber-green alchemical steam erupts from bronze floor grates across the lower corridors!',
      injuryKind: 'poison',
      escapePhrase: 'climbs onto a high marble sarcophagus above the heavy rolling fumes',
    },
  ],
  finalEvents: [
    {
      id: 'dome',
      slug: 'collapsing_labyrinth',
      title: 'The Collapsing Labyrinth',
      motif: 'closing_dome',
      intro:
        'THE LABYRINTH COLLAPSES INWARD! Titanic limestone walls grind relentlessly toward the core, crushing Rings 0–3 (Entry Courtyard, Outer Hedges, Catacombs, and Hall of Mirrors) into rubble — only tributes who reached the Inner Sanctum (Ring 4) survive into the final showdown!',
      failText: 'is crushed beneath the collapsing outer stone rings as the Labyrinth folds inward',
      cause: 'the Collapsing Labyrinth',
      useStr: false,
      edgeHazard: {
        noun: 'the grinding outer limestone walls closing tight around the Inner Sanctum',
        causeNoun: 'the Collapsing Labyrinth',
        slipVerb: 'a shifting stone monolith slams {obj} against the collapsing outer wall',
      },
    },
    {
      id: 'mutts',
      slug: 'minotaur_blood_frenzy',
      title: 'The Minotaur’s Blood-Frenzy Rampage',
      motif: 'apex_pack',
      intro:
        'THE BULL OF KNOSSOS UNLEASHED! Deafening bellows shake loose dust from the arches as the enraged Minotaur and bronze-clad Labyrinth Hounds seal and purge Rings 0–3 — leaving only tributes already inside the Inner Sanctum (Ring 4) alive for the final clash!',
      failText: 'is gored and trampled in the outer corridors by the charging Minotaur’s Blood-Frenzy',
      cause: 'the Minotaur’s Blood-Frenzy',
      useStr: true,
    },
    {
      id: 'flood',
      slug: 'sunken_cistern_deluge',
      title: 'The Sunken Cistern Deluge',
      motif: 'flood_wave',
      intro:
        'ANCIENT AQUEDUCTS SHATTER! Roaring black floodwater bursts through the catacomb sluice gates, drowning Rings 0–3 completely — only tributes standing atop the elevated Inner Sanctum (Ring 4) escape the deluge!',
      failText: 'is swept beneath the churning black aqueduct floodwaters drowning the outer rings',
      cause: 'the Sunken Cistern Deluge',
      useStr: false,
      edgeHazard: {
        noun: 'the swirling black aqueduct torrent roaring around the Inner Sanctum steps',
        causeNoun: 'the Sunken Cistern Deluge',
        slipVerb: 'the slick wet flagstones send {obj} plunging into the flooded catacomb trench',
      },
    },
    {
      id: 'birds',
      slug: 'mirror_shatterstorm',
      title: 'The Hall of Mirrors Shatterstorm',
      motif: 'magic_vortex',
      intro:
        'A THOUSAND BRONZE MIRRORS SHATTER! A howling subterranean cyclone rips through Rings 0–3, shredding every outer corridor in razor-sharp mirrored glass — only tributes safely inside the Inner Sanctum (Ring 4) survive!',
      failText: 'is shredded by whirling mirrored shards sweeping the outer rings',
      cause: 'the Hall of Mirrors Shatterstorm',
      useStr: false,
    },
  ],
  weaponOverrides: {
    knife: 'lab_obsidian_dagger',
    daggers: 'lab_obsidian_dagger',
    club: 'lab_torch_club',
    mace: ['lab_torch_club', 'lab_chain_flail'],
    spear: 'lab_gorgon_spear',
    trident: 'lab_gorgon_spear',
    javelin: 'lab_gorgon_spear',
    shortsword: 'lab_bronze_kopis',
    longsword: 'lab_bronze_kopis',
    rapier: 'lab_bronze_kopis',
    sickle: 'lab_bronze_kopis',
    axe: 'lab_minotaur_labrys',
    battleaxe: 'lab_minotaur_labrys',
    bow: 'lab_daedalus_bow',
    crossbow: 'lab_daedalus_bow',
  },
  armorOverrides: {
    padded: 'lab_linen_chiton',
    leather: 'lab_leather_greaves',
    chainmail: 'lab_hoplite_bronze',
    kevlar: 'lab_aegis_plate',
  },
  siteTheme: {
    subtitle: 'Cretan Obsidian & Torchlight — carved limestone rings, golden thread & brazen sanctum glow',
    palette: makeLabyrinthPalette(),
  },
});

export interface LabyrinthTickCallbacks {
  makeEntryId: () => string;
  killTribute: (victim: TributeState, cause: string, killerId: string | null) => void;
  injureSimple: (victim: TributeState, kind: 'blunt' | 'slash' | 'pierce' | 'burn' | 'poison') => void;
  addInsanity: (t: TributeState, delta: number) => void;
  addPopularity: (t: TributeState, delta: number) => void;
  rng?: () => number;
}

function getLivingMazeTributes(state: EngineState): TributeState[] {
  return Object.values(state.tributes).filter(
    (t) => t.alive && !t.biomeState?.labyrinthEscaped
  );
}

function formatPartyNames(list: TributeState[]): string {
  if (list.length === 0) return '';
  if (list.length === 1) return list[0].name;
  if (list.length === 2) return `${list[0].name} and ${list[1].name}`;
  return `${list.slice(0, -1).map((t) => t.name).join(', ')}, and ${list[list.length - 1].name}`;
}

function bestWeaponUpgrade(t: TributeState, weaponId: string): boolean {
  const newW = WEAPONS[weaponId];
  if (!newW) return false;
  const curW = t.weaponId ? WEAPONS[t.weaponId] : null;
  if (!curW || newW.tier >= curW.tier) {
    t.weaponId = weaponId;
    return true;
  }
  return false;
}

function bestArmorUpgrade(t: TributeState, armorId: string): boolean {
  const newA = ARMORS[armorId];
  if (!newA) return false;
  const curA = t.armorId ? ARMORS[t.armorId] : null;
  if (!curA || newA.tier >= curA.tier) {
    t.armorId = armorId;
    return true;
  }
  return false;
}

export function ensureLabyrinthInitialized(state: EngineState, rng: () => number): void {
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  if (typeof sys.labyrinthWallShiftIndex === 'number') {
    syncAllLabyrinthLocations(state);
    return;
  }

  sys.labyrinthWallShiftIndex = Math.floor(rng() * 8);
  sys.labyrinthAnomaly = 'none';
  sys.labyrinthMinotaurAlive = true;
  sys.labyrinthMinotaurHp = 150;
  sys.labyrinthMinotaurRing = 3;
  sys.labyrinthMinotaurLocation = labyrinthRingToLocation(3);
  sys.labyrinthMinotaurKills = 0;
  sys.labyrinthMinotaurKilledNames = [];
  sys.labyrinthMinotaurEnraged = false;
  sys.labyrinthMinotaurSlayerName = null;
  sys.labyrinthEscapedIds = [];
  sys.labyrinthKeyHolderId = null;
  sys.labyrinthCollapsedOuterRings = 0;
  sys.labyrinthExitUnlocked = false;

  const allTributes = Object.values(state.tributes);
  const sortedByInt = [...allTributes].sort((a, b) => b.int - a.int);
  const threadCount = Math.max(2, Math.min(4, Math.floor(allTributes.length / 8)));
  const initialThreadIds = new Set(sortedByInt.slice(0, threadCount).map((t) => t.id));

  allTributes.forEach((t, idx) => {
    const bs = ensureLabTribute(t);
    bs.labyrinthRing = 0;
    bs.labyrinthProgress = Math.floor(rng() * 10);
    bs.labyrinthSectorSlot = idx % 8;
    bs.labyrinthHasTorch = rng() < 0.48 || t.int >= 3;
    bs.labyrinthHasThread = initialThreadIds.has(t.id);
    bs.labyrinthHasSunstoneLantern = false;
    bs.labyrinthHasKey = false;
    bs.labyrinthEscaped = false;
    bs.labyrinthRiddlesSolved = 0;
  });
}

export function runLabyrinthPhaseTick(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: LabyrinthTickCallbacks
): void {
  if (state.config.arenaThemeId !== 'labyrinth_maze' || state.gameOver) return;
  const rng = cb.rng ?? Math.random;
  ensureLabyrinthInitialized(state, rng);
  const sys = state.biomeSystemState!;
  const escapeMode = state.config.labyrinthEscapeMode ?? 'activated';
  const living = getLivingMazeTributes(state);
  if (living.length === 0) return;

  if (state.finalEventOccurred || state.inFinalePhase) {
    sys.labyrinthCollapsedOuterRings = 4;
    sys.labyrinthAnomaly = 'ceiling_tremor';
    if (sys.labyrinthMinotaurAlive) {
      sys.labyrinthMinotaurRing = 4;
      sys.labyrinthMinotaurLocation = labyrinthRingToLocation(4);
      sys.labyrinthMinotaurEnraged = true;
    }
    syncAllLabyrinthLocations(state);
  } else {
    const anomalyRoll = rng();
    let newAnomaly: LabyrinthAnomalyKind = 'none';
    if (anomalyRoll < 0.24) newAnomaly = 'wall_shift';
    else if (anomalyRoll < (isNight ? 0.48 : 0.36)) newAnomaly = 'torch_blackout';
    else if (anomalyRoll < 0.62 && sys.labyrinthMinotaurAlive) newAnomaly = 'minotaur_roar';
    else if (anomalyRoll < 0.76) newAnomaly = 'catacomb_fog';
    else if (anomalyRoll < 0.86) newAnomaly = 'ceiling_tremor';
    sys.labyrinthAnomaly = newAnomaly;

    if (newAnomaly === 'wall_shift') {
      const shiftStep = rng() < 0.5 ? 1 : 2;
      sys.labyrinthWallShiftIndex = ((sys.labyrinthWallShiftIndex ?? 0) + shiftStep) % 8;
      const unthreaded = living.filter((t) => !t.biomeState?.labyrinthHasThread);
      const splitCandidates = Object.values(state.teams).filter((tm) => {
        const aliveMems = tm.memberIds
          .map((id) => state.tributes[id])
          .filter((m): m is TributeState => Boolean(m && m.alive && !m.biomeState?.labyrinthEscaped));
        return (
          aliveMems.length >= 2 &&
          !aliveMems.some((m) => m.biomeState?.labyrinthHasThread)
        );
      });
      if (splitCandidates.length > 0 && rng() < 0.45) {
        const tm = pick(splitCandidates, rng);
        const aliveMems = tm.memberIds
          .map((id) => state.tributes[id])
          .filter((m): m is TributeState => Boolean(m && m.alive && !m.biomeState?.labyrinthEscaped));
        const separated = pick(aliveMems, rng);
        const sbs = ensureLabTribute(separated);
        sbs.labyrinthSectorSlot = ((sbs.labyrinthSectorSlot ?? 0) + 3) % 8;
        // Shifting walls shove the isolated tribute backward through the corridors instead of teleporting to an unrelated ring
        if ((sbs.labyrinthProgress ?? 0) >= 20) {
          sbs.labyrinthProgress = Math.max(0, (sbs.labyrinthProgress ?? 0) - (10 + Math.floor(rng() * 7)));
          sbs.labyrinthRing = progressToLabyrinthRing(sbs.labyrinthProgress, false);
        }
        syncLabyrinthTributeLocation(state, separated);
        const teamLeaderName = state.tributes[tm.leaderId]?.name;
        const teamLabel = teamLeaderName ? `${teamLeaderName}’s team` : 'their allies';
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: separated.location,
          involvedIds: aliveMems.map((m) => m.id),
          text: `SHIFTING STONE WALLS! Massive limestone blocks grind across the corridors, slamming shut between ${separated.name} and the rest of ${teamLabel} — cutting ${separated.name} off inside ${getLabyrinthRingLabel(sbs.labyrinthRing ?? 0)}! (Carrying Ariadne’s Golden Thread prevents team splits.)`,
        });
      } else {
        const affected = unthreaded.slice(0, 3);
        for (const t of affected) {
          const tbs = ensureLabTribute(t);
          if ((tbs.labyrinthProgress ?? 0) > 12 && rng() < 0.52) {
            tbs.labyrinthProgress = Math.max(0, (tbs.labyrinthProgress ?? 0) - 8);
            tbs.labyrinthRing = progressToLabyrinthRing(tbs.labyrinthProgress, false);
            syncLabyrinthTributeLocation(state, t);
          }
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          involvedIds: affected.map((t) => t.id),
          text: `GRINDING WALL SHIFT! Counterweighted slabs rotate across the Labyrinth’s concentric rings — sealing old archways and opening unfamiliar shortcuts while Golden Thread bearers hold their bearings.`,
        });
      }
    } else if (newAnomaly === 'torch_blackout') {
      const torchBearers = living.filter(
        (t) => t.biomeState?.labyrinthHasTorch && !t.biomeState?.labyrinthHasSunstoneLantern
      );
      const snuffed: TributeState[] = [];
      for (const tb of torchBearers) {
        if (rng() < 0.35 && snuffed.length < 2) {
          ensureLabTribute(tb).labyrinthHasTorch = false;
          snuffed.push(tb);
        }
      }
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        involvedIds: snuffed.map((t) => t.id),
        text:
          snuffed.length > 0
            ? `TORCH BLACKOUT! A freezing draft rushes down the maze shafts, plunging corridors into pitch dark and snuffing out ${formatPartyNames(snuffed)}’s torches!`
            : `TORCH BLACKOUT! Wall sconces flicker and die across the outer rings, slowing unlit tributes while Sunstone Lanterns cast steady golden pools.`,
      });
    } else if (newAnomaly === 'minotaur_roar' && sys.labyrinthMinotaurAlive) {
      const rattled = living.filter((t) => t.int <= 2).slice(0, 3);
      for (const r of rattled) cb.addInsanity(r, 6);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: sys.labyrinthMinotaurLocation,
        involvedIds: rattled.map((r) => r.id),
        text: `ECHOING MINOTAUR ROAR! A bone-rattling bellow reverberates through ${getLabyrinthRingLabel(sys.labyrinthMinotaurRing ?? 3)}, rattling nerves across the Labyrinth as heavy hooves thunder down the stone halls!`,
      });
    } else if (newAnomaly === 'catacomb_fog') {
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'lake',
        involvedIds: [],
        text: `CREEPING CATACOMB FOG! Dense white vapor wells up from the Sunken Cisterns, shrouding crossroads and testing every tribute’s sense of direction.`,
      });
    } else if (newAnomaly === 'ceiling_tremor') {
      const target = pick(living, rng);
      const p = getPronouns(target);
      if (target.dex >= 3 || rng() < 0.55) {
        const tbs = ensureLabTribute(target);
        tbs.labyrinthProgress = Math.min(100, (tbs.labyrinthProgress ?? 0) + 8);
        tbs.labyrinthRing = progressToLabyrinthRing(tbs.labyrinthProgress, false);
        syncLabyrinthTributeLocation(state, target);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: target.location,
          involvedIds: [target.id],
          text: `CEILING TREMOR! Falling limestone splits open a hidden passage ahead of ${target.name} — ${p.subj} ${p.subj === 'they' ? 'leap' : 'leaps'} clear of the rubble and advances deeper into ${getLabyrinthRingShortLabel(tbs.labyrinthRing)} (${tbs.labyrinthProgress}%)!`,
        });
      } else {
        cb.injureSimple(target, 'blunt');
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          involvedIds: [target.id],
          text: `CEILING TREMOR! Crumbling limestone chunks rain down in ${getLabyrinthRingShortLabel(target.biomeState?.labyrinthRing ?? 0)}, bruising ${target.name} as ${p.subj} ${p.subj === 'they' ? 'scramble' : 'scrambles'} under a bronze archway!`,
        });
      }
    }
  }

  const isBlackout = sys.labyrinthAnomaly === 'torch_blackout';
  const isFog = sys.labyrinthAnomaly === 'catacomb_fog';
  const breakthroughs: Array<{ tribute: TributeState; oldRing: number; newRing: number }> = [];

  if (!state.finalEventOccurred && !state.inFinalePhase) {
    for (const t of living) {
      const bs = ensureLabTribute(t);
      const oldRing = bs.labyrinthRing ?? 0;
      const hasLight = Boolean(bs.labyrinthHasTorch || bs.labyrinthHasSunstoneLantern);
      const hasThread = Boolean(bs.labyrinthHasThread);

      // Paced so strong navigators reach the Inner Sanctum (Ring 4, 80%+) by Day 4-6 before a Final Event,
      // while unlit/trapped/slow tributes remain in outer rings and risk collapse!
      let gain = 5 + Math.floor(rng() * 5); // 5..9 base per phase
      if (t.int >= 4) gain += 2;
      else if (t.int >= 3) gain += 1;
      else if (t.int <= 1) gain -= 1;
      if (hasLight) gain += 1;
      if (bs.labyrinthHasSunstoneLantern) gain += 1;
      if (hasThread) gain += 1;
      if (isBlackout && !hasLight) gain -= 3;
      if (isFog && !hasLight && !hasThread) gain -= 2;

      if (!hasThread && !hasLight && t.int <= 2 && rng() < 0.2 && (bs.labyrinthProgress ?? 0) > 12) {
        gain = -Math.min(6, 3 + Math.floor(rng() * 4));
      }

      const cap = escapeMode === 'off' ? 99 : 100;
      const nextProg = Math.max(0, Math.min(cap, (bs.labyrinthProgress ?? 0) + gain));
      bs.labyrinthProgress = nextProg;
      const newRing = progressToLabyrinthRing(nextProg, false);
      bs.labyrinthRing = newRing;
      syncLabyrinthTributeLocation(state, t);

      if (gain > 0) {
        bs.labyrinthSectorSlot = ((bs.labyrinthSectorSlot ?? 0) + (rng() < 0.5 ? 1 : 0)) % 8;
      }

      if (newRing > oldRing) {
        breakthroughs.push({ tribute: t, oldRing, newRing });
      }
    }

    for (const tm of Object.values(state.teams)) {
      const aliveMems = tm.memberIds
        .map((id) => state.tributes[id])
        .filter((m): m is TributeState => Boolean(m && m.alive && !m.biomeState?.labyrinthEscaped));
      if (aliveMems.length < 2) continue;
      const threadGuide = aliveMems
        .filter((m) => m.biomeState?.labyrinthHasThread)
        .sort((a, b) => (b.biomeState?.labyrinthProgress ?? 0) - (a.biomeState?.labyrinthProgress ?? 0))[0];
      if (!threadGuide) continue;
      const guideProg = threadGuide.biomeState?.labyrinthProgress ?? 0;
      const guideRing = threadGuide.biomeState?.labyrinthRing ?? 0;
      const guideRingFloor = LABYRINTH_RING_META[guideRing]?.minProgress ?? 0;
      const pulled: TributeState[] = [];
      for (const m of aliveMems) {
        if (m.id === threadGuide.id) continue;
        const mbs = ensureLabTribute(m);
        if ((mbs.labyrinthProgress ?? 0) + 8 < guideProg) {
          mbs.labyrinthProgress = Math.max(mbs.labyrinthProgress ?? 0, guideProg - 3, guideRingFloor);
          mbs.labyrinthRing = progressToLabyrinthRing(mbs.labyrinthProgress, false);
          syncLabyrinthTributeLocation(state, m);
          pulled.push(m);
        }
      }
      if (pulled.length > 0 && rng() < 0.65) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'movement',
          locationId: threadGuide.location,
          involvedIds: [threadGuide.id, ...pulled.map((m) => m.id)],
          text: `ARIADNE’S GOLDEN THREAD: ${formatPartyNames(pulled)} ${pulled.length === 1 ? 'follows' : 'follow'} ${threadGuide.name}’s shimmering golden thread straight through the twisting passages to ${getLabyrinthRingShortLabel(guideRing)} (${guideProg}%)!`,
        });
      }
    }
  }

  if (breakthroughs.length > 0) {
    const sortedBreaks = [...breakthroughs].sort((a, b) => b.newRing - a.newRing).slice(0, 2);
    for (const b of sortedBreaks) {
      const bs = ensureLabTribute(b.tribute);
      const isInner = b.newRing >= 4;
      logs.push({
        id: cb.makeEntryId(),
        category: 'movement',
        locationId: b.tribute.location,
        involvedIds: [b.tribute.id],
        text: isInner
          ? `INNER SANCTUM BREACHED! Navigating past the shifting mirrors, ${b.tribute.name} breaks into ${getLabyrinthRingLabel(4)} (${bs.labyrinthProgress}%)${escapeMode !== 'off' ? ' — within reach of the Sunstone Exit Key and the Gate of Dawn!' : ' — uncovering ancient hoplite relics in the Minotaur’s core!'}`
          : `LABYRINTH PROGRESSION: ${b.tribute.name} maps a route out of ${getLabyrinthRingShortLabel(b.oldRing)} and pushes into ${getLabyrinthRingLabel(b.newRing)} (${bs.labyrinthProgress}%).`,
      });
      if (isInner && escapeMode === 'off') {
        bestArmorUpgrade(b.tribute, 'lab_hoplite_bronze');
        cb.addPopularity(b.tribute, 1.0);
      }
    }
  }

  if (rng() < 0.52) {
    const needGear = living.filter(
      (t) => !t.biomeState?.labyrinthHasThread || !t.biomeState?.labyrinthHasTorch
    );
    if (needGear.length > 0) {
      const finder = pick(needGear, rng);
      const fbs = ensureLabTribute(finder);
      if (!fbs.labyrinthHasThread && (finder.int >= 2 || rng() < 0.45)) {
        fbs.labyrinthHasThread = true;
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          involvedIds: [finder.id],
          text: `ARIADNE’S THREAD FOUND: Inside a carved stone niche in ${getLabyrinthRingShortLabel(fbs.labyrinthRing ?? 0)}, ${finder.name} claims a spool of Ariadne’s Golden Thread — locking in maze progress against Wall Shifts and guiding teammates!`,
        });
      } else if (!fbs.labyrinthHasTorch) {
        fbs.labyrinthHasTorch = true;
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          involvedIds: [finder.id],
          text: `TORCHLIGHT RECOVERED: ${finder.name} ignites a pitch-soaked Cretan torch from a bronze sconce in ${locLabel(finder.location)}, banishing dark-corridor penalties.`,
        });
      }
    }
  }

  const threadBearers = living.filter((t) => t.biomeState?.labyrinthHasThread);
  if (threadBearers.length > 0 && living.length >= 4 && rng() < 0.16 && !state.finalEventOccurred) {
    const victim = pick(threadBearers, rng);
    const victimRing = victim.biomeState?.labyrinthRing ?? 0;
    // STRICT SAME-RING RULE: Only a rival in the exact same ring can stumble across & cut their thread!
    const rivals = living.filter(
      (r) =>
        r.id !== victim.id &&
        (!victim.teamId || r.teamId !== victim.teamId) &&
        (r.biomeState?.labyrinthRing ?? 0) === victimRing
    );
    if (rivals.length > 0) {
      const cutter = pick(rivals, rng);
      const cutLoc = cutter.location;
      const vbs = ensureLabTribute(victim);
      vbs.labyrinthHasThread = false;
      vbs.labyrinthProgress = Math.max(0, (vbs.labyrinthProgress ?? 0) - 8);
      vbs.labyrinthRing = progressToLabyrinthRing(vbs.labyrinthProgress, false);
      syncLabyrinthTributeLocation(state, victim);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: cutLoc,
        involvedIds: [cutter.id, victim.id],
        text: `GOLDEN THREAD SEVERED! Crossing paths in ${getLabyrinthRingShortLabel(victimRing)}, ${cutter.name} finds ${victim.name}’s gleaming trail of Ariadne’s Thread and slices it clean through — leaving ${victim.name} unmoored in ${getLabyrinthRingShortLabel(vbs.labyrinthRing)} (${vbs.labyrinthProgress}%)!`,
      });
    }
  }

  const riddleCandidates = living.filter((t) => (t.biomeState?.labyrinthRing ?? 0) >= 1);
  if (riddleCandidates.length > 0 && rng() < 0.42 && !state.finalEventOccurred) {
    const solver = pick(riddleCandidates, rng);
    const sbs = ensureLabTribute(solver);
    const preRingName = getLabyrinthRingShortLabel(sbs.labyrinthRing ?? 1);
    const p = getPronouns(solver);
    const solveChance = Math.min(0.85, 0.34 + solver.int * 0.12 + (sbs.labyrinthHasTorch ? 0.08 : 0));
    if (rng() < solveChance) {
      sbs.labyrinthRiddlesSolved = (sbs.labyrinthRiddlesSolved ?? 0) + 1;
      const cap = escapeMode === 'off' ? 99 : 100;
      sbs.labyrinthProgress = Math.min(cap, (sbs.labyrinthProgress ?? 0) + 9);
      sbs.labyrinthRing = progressToLabyrinthRing(sbs.labyrinthProgress, false);
      syncLabyrinthTributeLocation(state, solver);
      cb.addPopularity(solver, 1.2);

      const needsKey =
        escapeMode !== 'off' &&
        (sbs.labyrinthRing ?? 0) >= 3 &&
        (sbs.labyrinthProgress ?? 0) >= 68 &&
        !sbs.labyrinthHasKey &&
        (!sys.labyrinthKeyHolderId || !state.tributes[sys.labyrinthKeyHolderId]?.alive);
      if (needsKey) {
        sbs.labyrinthHasKey = true;
        sys.labyrinthKeyHolderId = solver.id;
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: solver.location,
          involvedIds: [solver.id],
          text: `SPHINX RIDDLE SOLVED — SUNSTONE EXIT KEY CLAIMED! ${solver.name} deciphers the bronze Daedalus inscription in ${getLabyrinthRingShortLabel(sbs.labyrinthRing)} (${sbs.labyrinthProgress}%), unsealing a hidden vault containing the SUNSTONE EXIT KEY to the Gate of Dawn!`,
        });
      } else if (!sbs.labyrinthHasSunstoneLantern && rng() < 0.5) {
        sbs.labyrinthHasSunstoneLantern = true;
        sbs.labyrinthHasTorch = true;
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: solver.location,
          involvedIds: [solver.id],
          text: `SPHINX RIDDLE SOLVED! ${solver.name} cracks the stone mechanism, leaping forward to ${getLabyrinthRingShortLabel(sbs.labyrinthRing)} (${sbs.labyrinthProgress}%) and claiming a permanent Sunstone Lantern that never dims in blackouts!`,
        });
      } else {
        bestWeaponUpgrade(solver, rng() < 0.5 ? 'lab_bronze_kopis' : 'lab_daedalus_bow');
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: solver.location,
          involvedIds: [solver.id],
          text: `SPHINX RIDDLE SOLVED! ${solver.name} answers the carved bronze riddle correctly — unlocking a hidden shortcut into ${getLabyrinthRingShortLabel(sbs.labyrinthRing)} (${sbs.labyrinthProgress}%) and a hoplite arms alcove!`,
        });
      }
    } else {
      const preLoc = solver.location;
      sbs.labyrinthProgress = Math.max(0, (sbs.labyrinthProgress ?? 0) - 10);
      sbs.labyrinthRing = progressToLabyrinthRing(sbs.labyrinthProgress, false);
      syncLabyrinthTributeLocation(state, solver);
      cb.injureSimple(solver, 'pierce');
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: preLoc,
        involvedIds: [solver.id],
        text: `RIDDLE DOOR TRAP! ${solver.name} turns the wrong bronze glyph in ${preRingName} — spring-loaded darts graze ${p.obj} as a rotating false wall shoves ${p.obj} back into ${getLabyrinthRingShortLabel(sbs.labyrinthRing)} (${sbs.labyrinthProgress}%)!`,
      });
    }
  }

  if (sys.labyrinthMinotaurAlive && !state.gameOver) {
    const aliveNow = getLivingMazeTributes(state);
    if (!state.finalEventOccurred && !state.inFinalePhase) {
      const wounded = aliveNow.filter(
        (t) =>
          (t.biomeState?.labyrinthRing ?? 0) >= 1 &&
          (t.criticalInjuries.length > 0 || t.str < t.initialStr || t.dex < t.initialDex)
      );
      const deepRunners = aliveNow.filter((t) => (t.biomeState?.labyrinthRing ?? 0) >= 3);
      if (wounded.length > 0 && rng() < 0.65) {
        const quarry = pick(wounded, rng);
        sys.labyrinthMinotaurRing = Math.max(1, Math.min(4, quarry.biomeState?.labyrinthRing ?? 2));
      } else if (deepRunners.length > 0 && rng() < 0.48) {
        // Actively stalks tributes pushing deep toward the Inner Sanctum & Gate of Dawn!
        const runner = [...deepRunners].sort(
          (a, b) => (b.biomeState?.labyrinthProgress ?? 0) - (a.biomeState?.labyrinthProgress ?? 0)
        )[0];
        sys.labyrinthMinotaurRing = Math.max(1, Math.min(4, runner.biomeState?.labyrinthRing ?? 3));
      } else {
        const populated = aliveNow.filter((t) => (t.biomeState?.labyrinthRing ?? 0) >= 1);
        if (populated.length > 0 && rng() < 0.55) {
          const stalked = pick(populated, rng);
          sys.labyrinthMinotaurRing = Math.max(1, Math.min(4, stalked.biomeState?.labyrinthRing ?? 2));
        } else {
          const curRing = sys.labyrinthMinotaurRing ?? 3;
          const step = rng() < 0.5 ? -1 : 1;
          sys.labyrinthMinotaurRing = Math.max(1, Math.min(4, curRing + step));
        }
      }
      sys.labyrinthMinotaurLocation = labyrinthRingToLocation(sys.labyrinthMinotaurRing ?? 3);
    }

    const mRing = sys.labyrinthMinotaurRing ?? 3;
    const sameRingTargets = aliveNow.filter((t) => (t.biomeState?.labyrinthRing ?? 0) === mRing);
    const minoEncounterOdds = sys.labyrinthMinotaurEnraged ? 0.76 : isNight ? 0.68 : 0.52;
    if (sameRingTargets.length > 0 && rng() < minoEncounterOdds) {
      // Prioritize wounded, unlit, or key-bearing prey inside the ring
      const priorityTargets = sameRingTargets.filter(
        (t) => t.criticalInjuries.length > 0 || t.biomeState?.labyrinthHasKey || !t.biomeState?.labyrinthHasTorch
      );
      const target = priorityTargets.length > 0 && rng() < 0.6 ? pick(priorityTargets, rng) : pick(sameRingTargets, rng);
      const p = getPronouns(target);
      const alliesPresent = aliveNow
        .filter(
          (m) =>
            m.id !== target.id &&
            Boolean(target.teamId && m.teamId === target.teamId) &&
            (m.biomeState?.labyrinthRing ?? 0) === mRing
        )
        .slice(0, 2);
      const fighters = [target, ...alliesPresent];
      const fNames = formatPartyNames(fighters);

      const weaponTier = target.weaponId ? WEAPONS[target.weaponId]?.tier ?? 1 : 0;
      const armorTier = target.armorId ? ARMORS[target.armorId]?.tier ?? 0 : 0;
      const injuryPenalty = target.criticalInjuries.length * 1.4;
      const partyPower =
        fighters.reduce((sum, m) => sum + m.str + m.dex + (m.weaponId ? WEAPONS[m.weaponId]?.tier ?? 1 : 0), 0) +
        armorTier * 0.75 -
        injuryPenalty;
      const enragedMod = sys.labyrinthMinotaurEnraged ? 2.0 : 0;
      const roll = partyPower + rng() * 5.5 - (10.2 + enragedMod);

      if (roll >= 3.2) {
        const dmg = Math.min(sys.labyrinthMinotaurHp ?? 150, 24 + Math.floor(rng() * 20) + weaponTier * 5);
        sys.labyrinthMinotaurHp = Math.max(0, (sys.labyrinthMinotaurHp ?? 150) - dmg);
        if (sys.labyrinthMinotaurHp <= 0) {
          sys.labyrinthMinotaurAlive = false;
          sys.labyrinthMinotaurSlayerName = target.name;
          bestWeaponUpgrade(target, 'lab_minotaur_labrys');
          bestArmorUpgrade(target, 'lab_aegis_plate');
          const tbs = ensureLabTribute(target);
          if (escapeMode !== 'off' && !tbs.labyrinthHasKey) {
            tbs.labyrinthHasKey = true;
            sys.labyrinthKeyHolderId = target.id;
          }
          for (const f of fighters) cb.addPopularity(f, 4.0);
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: target.location,
            involvedIds: fighters.map((f) => f.id),
            text: `THE MINOTAUR IS SLAIN! In a thunderous corridor duel inside ${getLabyrinthRingLabel(mRing)}, ${fNames} ${fighters.length === 1 ? 'brings' : 'bring'} down the Bull of Knossos! ${target.name} claims the colossal Minotaur’s Twin-Headed Labrys (Tier 4)${escapeMode !== 'off' ? ' and wrenches the Sunstone Exit Key from its brazen collar!' : ' and Gilded Daedalus Aegis Plate!'}`,
          });
        } else {
          if (sys.labyrinthMinotaurHp <= 75) sys.labyrinthMinotaurEnraged = true;
          cb.addPopularity(target, 1.5);
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: target.location,
            involvedIds: fighters.map((f) => f.id),
            text: `MINOTAUR WOUNDED! Cornered in ${getLabyrinthRingShortLabel(mRing)}, ${fNames} ${fighters.length === 1 ? 'drives' : 'drive'} steel into the charging Minotaur (${sys.labyrinthMinotaurHp}/150 HP remaining) before slipping down a side passage${sys.labyrinthMinotaurEnraged ? ' — leaving the beast ENRAGED!' : '!'}`,
          });
        }
      } else if (roll >= (target.criticalInjuries.length > 0 ? 0.8 : -0.3)) {
        if (target.dex >= 4 && rng() < 0.35) {
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: target.location,
            involvedIds: [target.id],
            text: `MINOTAUR PURSUIT! The Bull of Knossos charges down ${getLabyrinthRingShortLabel(mRing)} with horns lowered, but ${target.name} vaults through a narrow bronze grate and escapes unscathed!`,
          });
        } else {
          cb.injureSimple(target, 'blunt');
          const preLoc = target.location;
          const tbs = ensureLabTribute(target);
          if (!state.finalEventOccurred && !state.inFinalePhase) {
            tbs.labyrinthProgress = Math.max(0, (tbs.labyrinthProgress ?? 0) - 10);
            tbs.labyrinthRing = progressToLabyrinthRing(tbs.labyrinthProgress, false);
            syncLabyrinthTributeLocation(state, target);
          }
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: preLoc,
            involvedIds: [target.id],
            text:
              state.finalEventOccurred || state.inFinalePhase
                ? `MINOTAUR CHARGE! The towering beast blindsides ${target.name} inside ${getLabyrinthRingShortLabel(mRing)}, slamming ${p.obj} battered against a brazen pillar!`
                : `MINOTAUR CHARGE! The towering beast blindsides ${target.name} in ${getLabyrinthRingShortLabel(mRing)}, hurling ${p.obj} battered against a limestone pillar and forcing ${p.obj} back toward ${getLabyrinthRingShortLabel(tbs.labyrinthRing ?? 0)}!`,
          });
        }
      } else {
        const cause = `gored and trampled by the Minotaur inside ${getLabyrinthRingShortLabel(mRing)}`;
        cb.killTribute(target, cause, null);
        if (!target.alive) {
          sys.labyrinthMinotaurKills = (sys.labyrinthMinotaurKills ?? 0) + 1;
          const kn = sys.labyrinthMinotaurKilledNames ?? (sys.labyrinthMinotaurKilledNames = []);
          kn.push(target.name);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            involvedIds: [target.id],
            text: `MINOTAUR SLAUGHTER! Trapped at a limestone dead-end in ${getLabyrinthRingLabel(mRing)}, ${target.name} is gored and trampled by the roaring Minotaur!`,
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: target.location,
            involvedIds: [target.id],
            text: `MIRACULOUS ESCAPE! The Minotaur’s lethal charge slams into ${target.name} in ${getLabyrinthRingShortLabel(mRing)}, yet ${target.name} barely survives the impact and crawls into a drainage alcove!`,
          });
        }
      }
    }
  }

  if (escapeMode !== 'off' && !state.gameOver && !state.finalEventOccurred && dayNumber >= 5) {
    const aliveNow = getLivingMazeTributes(state);
    const totalRosterCount = Object.keys(state.tributes).length;
    const escapedSoFar = (sys.labyrinthEscapedIds ?? []).length;
    const maxActivatedEscapes = Math.max(1, Math.round(totalRosterCount * 0.14));
    const canMoreEscape =
      escapeMode === 'first_ends_game' || escapedSoFar < maxActivatedEscapes;

    const gateCandidates = canMoreEscape
      ? aliveNow.filter((t) => {
          const bs = t.biomeState;
          if (!bs || bs.labyrinthEscaped) return false;
          const prog = bs.labyrinthProgress ?? 0;
          const ring = bs.labyrinthRing ?? 0;
          return ring >= 4 && (prog >= 96 || (prog >= 89 && Boolean(bs.labyrinthHasKey)));
        })
      : [];

    if (gateCandidates.length > 0) {
      const leader = [...gateCandidates].sort((a, b) => {
        const ak = a.biomeState?.labyrinthHasKey ? 30 : 0;
        const bk = b.biomeState?.labyrinthHasKey ? 30 : 0;
        return (bk + (b.biomeState?.labyrinthProgress ?? 0)) - (ak + (a.biomeState?.labyrinthProgress ?? 0));
      })[0];
      const lbs = ensureLabTribute(leader);
      const hasKey = Boolean(lbs.labyrinthHasKey);
      const minotaurGuardingGate = Boolean(sys.labyrinthMinotaurAlive && (sys.labyrinthMinotaurRing ?? 3) >= 4);
      const escapeChance = Math.max(
        0.06,
        Math.min(
          0.5,
          (hasKey ? 0.36 : 0.14) +
            (lbs.labyrinthHasThread ? 0.06 : 0) +
            (lbs.labyrinthHasSunstoneLantern ? 0.05 : 0) +
            Math.max(0, (leader.int - 2) * 0.03) -
            (minotaurGuardingGate ? 0.1 : 0)
        )
      );

      if (rng() < escapeChance) {
        const maxExtraAllies =
          escapeMode === 'first_ends_game'
            ? 8
            : Math.max(0, maxActivatedEscapes - escapedSoFar - 1);
        const alliedEscapers = aliveNow
          .filter(
            (m) =>
              m.id !== leader.id &&
              Boolean(leader.teamId && m.teamId === leader.teamId) &&
              (m.biomeState?.labyrinthRing ?? 0) >= 3 &&
              (m.biomeState?.labyrinthProgress ?? 0) >= 72
          )
          .slice(0, maxExtraAllies);
        const escapeParty = [leader, ...alliedEscapers];
        const partyNames = formatPartyNames(escapeParty);
        const phaseText = `${isNight ? 'Night' : 'Day'} ${dayNumber}`;

        sys.labyrinthExitUnlocked = true;
        const escapedIds = sys.labyrinthEscapedIds ?? (sys.labyrinthEscapedIds = []);

        for (const esc of escapeParty) {
          const ebs = ensureLabTribute(esc);
          ebs.labyrinthRing = 5;
          ebs.labyrinthProgress = 100;
          ebs.labyrinthEscaped = true;
          ebs.labyrinthEscapePhaseLabel = phaseText;
          if (!escapedIds.includes(esc.id)) escapedIds.push(esc.id);
          cb.addPopularity(esc, 3.5);
        }

        if (escapeMode === 'first_ends_game') {
          state.gameOver = true;
          state.victorIds = escapeParty.map((e) => e.id);
          state.victoryMessage =
            escapeParty.length === 1
              ? `LABYRINTH ESCAPE VICTORY! ${leader.name} of District ${leader.district} conquered all five rings of The Shifting Labyrinth, unsealed the Gate of Dawn, and escaped into the sunlit hills to claim immediate Victory!`
              : `LABYRINTH ESCAPE VICTORY! ${partyNames} conquered all five rings of The Shifting Labyrinth together, unsealed the Gate of Dawn, and escaped into the sunlight to claim immediate Victory!`;
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            involvedIds: escapeParty.map((e) => e.id),
            victorIds: escapeParty.map((e) => e.id),
            text: `GATE OF DAWN BREACHED — IMMEDIATE VICTORY! Turning ${hasKey ? 'the Sunstone Exit Key' : 'the final Daedalus lock-ring'} inside the Inner Sanctum, ${partyNames} ${escapeParty.length === 1 ? 'throws' : 'throw'} open the towering Gate of Dawn and ${escapeParty.length === 1 ? 'steps' : 'step'} out into blinding sunlight — ESCAPING THE LABYRINTH AND WINNING THE GAMES!`,
          });
        } else {
          for (const esc of escapeParty) {
            if (esc.teamId && state.teams[esc.teamId]) {
              const tm = state.teams[esc.teamId];
              tm.memberIds = tm.memberIds.filter((id) => id !== esc.id);
              if (tm.memberIds.length <= 1) {
                const lastId = tm.memberIds[0];
                if (lastId && state.tributes[lastId]) state.tributes[lastId].teamId = null;
                delete state.teams[esc.teamId];
              } else if (tm.leaderId === esc.id) {
                tm.leaderId = tm.memberIds[0];
              }
              esc.teamId = null;
            }
            esc.alive = false;
          }
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            involvedIds: escapeParty.map((e) => e.id),
            text: `ESCAPED THE LABYRINTH! Unsealing the Gate of Dawn at Ring 5, ${partyNames} ${escapeParty.length === 1 ? 'breaks' : 'break'} free into the sunlit Cretan hills and secures Victor status — while the stone doors rumble behind ${escapeParty.length === 1 ? getPronouns(leader).obj : 'them'} and the Games continue for every tribute still trapped inside!`,
          });
        }
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: leader.location,
          involvedIds: [leader.id],
          text: `GATE OF DAWN ATTEMPT: ${leader.name} reaches the towering stone archway of Ring 5 (${lbs.labyrinthProgress}%), wrestling with its interlocking bronze seals — close to breaking out, but forced back into the Inner Sanctum as footsteps echo behind!`,
        });
      }
    }
  }

  syncAllLabyrinthLocations(state);
}

export function runLabyrinthUniqueHazard(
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
    rng?: () => number;
  }
): boolean {
  if (state.config.arenaThemeId !== 'labyrinth_maze') return false;
  const rng = cb.rng ?? Math.random;
  const p = getPronouns(victim);
  const bs = ensureLabTribute(victim);
  const ringName = getLabyrinthRingShortLabel(bs.labyrinthRing ?? 0);
  const variant = Math.floor(rng() * 3);

  if (variant === 0) {
    if ((victim.int >= 3 || bs.labyrinthHasTorch) && rng() < 0.55) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        involvedIds: [victim.id],
        text: `PRESSURE-PLATE DART TRAP: Torchlight glints off a sunken bronze flagstone in ${ringName} — ${victim.name} leaps cleanly over the trigger before the wall darts fire.`,
      });
    } else {
      cb.injure(
        victim,
        'claw_gash',
        (part) =>
          `PRESSURE-PLATE DART TRAP! Stepping onto a loose flagstone in ${ringName}, ${victim.name} takes a volley of bronze wall-darts across ${p.poss} ${part}!`
      );
    }
    return true;
  }

  if (variant === 1) {
    if (victim.dex >= 3 && rng() < 0.55) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        involvedIds: [victim.id],
        text: `COLLAPSING CATACOMB GRATE: Rusted iron bars give way beneath ${victim.name} in ${ringName}, but ${p.subj} ${p.subj === 'they' ? 'catch' : 'catches'} the stone lip and hauls ${p.refl} back up!`,
      });
    } else {
      if (!state.finalEventOccurred && !state.inFinalePhase) {
        bs.labyrinthProgress = Math.max(0, (bs.labyrinthProgress ?? 0) - 8);
        bs.labyrinthRing = progressToLabyrinthRing(bs.labyrinthProgress, false);
        syncLabyrinthTributeLocation(state, victim);
      }
      cb.injure(
        victim,
        'blunt',
        (part) =>
          `COLLAPSING CATACOMB GRATE! A corroded floor grille buckles beneath ${victim.name} in ${ringName}, bruising ${p.poss} ${part} and dropping ${p.obj} back into ${getLabyrinthRingShortLabel(bs.labyrinthRing ?? 0)}!`
      );
    }
    return true;
  }

  if (victim.dex <= 1 && victim.criticalInjuries.length >= 1 && rng() < 0.25) {
    cb.kill(victim, `cut down by a hidden bronze Daedalus pendulum trap in ${ringName}`, null);
    logs.push({
      id: cb.makeEntryId(),
      category: 'hazard',
      locationId: victim.location,
      involvedIds: [victim.id],
      text: `DAEDALUS PENDULUM TRAP! A concealed bronze scythe swings silently out of a ceiling slot in ${ringName}, felling ${victim.name} in the stone corridor!`,
    });
  } else {
    cb.injure(
      victim,
      'claw_gash',
      (part) =>
        `BRONZE PENDULUM TRAP! A concealed Daedalus scythe sweeps across ${ringName}, slicing ${victim.name}’s ${part} before ${p.subj} ${p.subj === 'they' ? 'drop' : 'drops'} flat beneath its arc!`
    );
  }
  return true;
}

export function buildLabyrinthMapOverlay(
  state: EngineState,
  minotaurBossCard?: BossEntitySnapshot
): BiomeMapOverlayState {
  const sys = state.biomeSystemState ?? {};
  const escapeMode = state.config.labyrinthEscapeMode ?? 'activated';
  const wallShiftIndex = sys.labyrinthWallShiftIndex ?? 0;
  const anomaly: LabyrinthAnomalyKind = sys.labyrinthAnomaly ?? 'none';
  const collapsed = sys.labyrinthCollapsedOuterRings ?? (state.finalEventOccurred ? 4 : 0);
  const escapedIds = sys.labyrinthEscapedIds ?? [];
  const escapedNames = escapedIds
    .map((id) => state.tributes[id]?.name)
    .filter((n): n is string => Boolean(n));
  const keyHolder = sys.labyrinthKeyHolderId ? state.tributes[sys.labyrinthKeyHolderId] : null;
  const keyHolderName =
    keyHolder && (keyHolder.alive || keyHolder.biomeState?.labyrinthEscaped)
      ? keyHolder.name
      : null;

  const exitGateState: LabyrinthMapState['exitGateState'] =
    escapeMode === 'off'
      ? 'disabled'
      : escapedIds.length > 0 || sys.labyrinthExitUnlocked
      ? 'breached'
      : keyHolderName
      ? 'key_found'
      : 'sealed';

  const minoAlive = sys.labyrinthMinotaurAlive !== false;
  const minoRing = Math.max(1, Math.min(4, sys.labyrinthMinotaurRing ?? 3));
  const minoLoc: LocationId = labyrinthRingToLocation(minoRing);
  const minoHp = sys.labyrinthMinotaurHp ?? 150;
  const minoKills = sys.labyrinthMinotaurKills ?? 0;
  const minoEnraged = Boolean(sys.labyrinthMinotaurEnraged);

  const entities: BiomeMapEntity[] = [];
  if (minoAlive) {
    entities.push({
      id: 'labyrinth_minotaur',
      name: minoEnraged ? `Enraged Minotaur (${minoHp} HP)` : `The Minotaur (${minoHp} HP)`,
      location: minoLoc,
      colorHex: minoEnraged ? '#EF4444' : '#F97316',
      icon: 'beast',
      detail: `Bull of Knossos prowling ${getLabyrinthRingLabel(minoRing)} · ${minoKills} kill${minoKills === 1 ? '' : 's'}`,
      bossCard: minotaurBossCard,
    });
  }

  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  if (anomaly === 'torch_blackout') {
    for (const loc of OUTER_LOCATIONS) {
      sectorOverlays[loc] = { badges: [{ label: 'BLACKOUT', tone: 'danger' }] };
    }
  } else if (anomaly === 'catacomb_fog') {
    sectorOverlays.lake = { badges: [{ label: 'CATACOMB FOG', tone: 'info' }] };
  } else if (anomaly === 'wall_shift') {
    sectorOverlays.field = { badges: [{ label: 'WALLS SHIFTED', tone: 'warn' }] };
  }

  const living = getLivingMazeTributes(state);
  const topProgress =
    living.length > 0
      ? Math.max(...living.map((t) => t.biomeState?.labyrinthProgress ?? 0))
      : escapedIds.length > 0
      ? 100
      : 0;

  const modeBadge =
    escapeMode === 'off'
      ? 'No Escapes'
      : escapeMode === 'first_ends_game'
      ? 'First Escape Wins'
      : 'Escapes Active';

  const labyrinthMapState: LabyrinthMapState = {
    escapeMode,
    wallShiftIndex,
    activeAnomaly: anomaly,
    anomalyLabel: anomalyDisplayLabel(anomaly),
    collapsedOuterRings: collapsed,
    exitGateState,
    escapedCount: escapedIds.length,
    escapedNames,
    keyHolderName,
    minotaur: {
      alive: minoAlive,
      ring: minoRing,
      location: minoLoc,
      hp: minoHp,
      maxHp: 150,
      kills: minoKills,
      enraged: minoEnraged,
      slayerName: sys.labyrinthMinotaurSlayerName ?? null,
      bossCard: minotaurBossCard,
    },
  };

  return {
    bannerTitle: `The Shifting Labyrinth · ${modeBadge}`,
    bannerDetail: `${anomalyDisplayLabel(anomaly)}${
      escapedIds.length > 0 ? ` · ${escapedIds.length} Escaped` : ''
    }${keyHolderName ? ` · Exit Key: ${keyHolderName}` : ''}`,
    meterLabel: 'Deepest Maze Progress',
    meterPct: topProgress,
    meterTone: topProgress >= 80 ? 'danger' : topProgress >= 50 ? 'warn' : 'ok',
    entities,
    sectorOverlays,
    labyrinthMapState,
  };
}
