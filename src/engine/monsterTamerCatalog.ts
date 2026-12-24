import { Courage, LocationId, Morality, TributeState, WeatherType } from './types';
import {
  BASE_SPECIES_ENRICHMENT,
  ELEMENT_MOVE_POOLS,
  ELEMENT_TRIBUTE_AFFINITIES,
  EXPANSION_MONSTER_SPECIES,
  LegendarySpawnCondition,
  MONSTER_RARITIES,
  MonsterMoveDef,
  MonsterRarity,
  MoveEffectKind,
  RARITY_CATCH_DIFFICULTY,
  RARITY_POWER_MULTIPLIER,
  SHARED_MOVE_POOL,
} from './monsterTamerExpansionData';
import { MOVE_COMBAT_MESSAGES } from './monsterTamerMoveMessages';

export {
  ELEMENT_MOVE_POOLS,
  ELEMENT_TRIBUTE_AFFINITIES,
  MONSTER_RARITIES,
  RARITY_CATCH_DIFFICULTY,
  RARITY_POWER_MULTIPLIER,
  SHARED_MOVE_POOL,
};
export {
  getMonsterAllStageDescriptions,
  getMonsterStageDescription,
  MONSTER_EVOLUTION_DESCRIPTIONS,
} from './monsterTamerDescriptions';
export type {
  LegendarySpawnCondition,
  MonsterMoveDef,
  MonsterRarity,
  MoveEffectKind,
};

export type MonsterElement =
  | 'Pyroclast'
  | 'Abyssal'
  | 'Volt-Wraith'
  | 'Blight'
  | 'Ironclad'
  | 'Ossuary'
  | 'Frostbite'
  | 'Verdant'
  | 'Umbral'
  | 'Astral'
  | 'Sanguine'
  | 'Tempest';

export type MonsterMechanicId =
  | 'blood_siphon'
  | 'chitin_aegis'
  | 'carrion_forager'
  | 'venom_glands'
  | 'furnace_hearth'
  | 'predator_cloak'
  | 'volt_overcharge'
  | 'dread_whisper'
  | 'trophy_reaper'
  | 'cryo_shell'
  | 'mycelial_tether'
  | 'apex_command';

export interface MonsterStats {
  atk: number;  // Raw physical/bite/claw lethality (1-10)
  def: number;  // Carapace, resilience & damage soak (1-10)
  spd: number;  // Initiative, ambush & chase speed (1-10)
  spec: number; // Elemental, psychic or necrotic burst (1-10)
}

export interface MonsterMechanicDef {
  id: MonsterMechanicId;
  name: string;
  shortDesc: string;
  tributeEffect: string;
}

export interface BaseDarkMonsterSpecies {
  id: string;
  name: string;
  stage2Name: string;
  stage3Name: string;
  epithet: string;
  element: MonsterElement;
  archetype: string;
  stats: MonsterStats;
  strengths: string;
  weaknesses: string;
  signatureMove: string;
  attackVerb: string;
  monsterKillVerb: string;
  trainerKillTwist: string;
  mechanicId: MonsterMechanicId;
  statWeights: {
    str: number;
    dex: number;
    int: number;
    cha: number;
    moralityBias?: Morality;
    courageBias?: Courage;
  };
  selectionBlurb: string;
}

export interface DarkMonsterSpecies extends BaseDarkMonsterSpecies {
  rarity: MonsterRarity;
  maxStage: 1 | 2 | 3;
  secondaryElement?: MonsterElement;
  preferredLocations: LocationId[];
  preferredWeathers?: WeatherType[];
  sharedMoveIds: string[];
  legendaryCondition?: LegendarySpawnCondition;
}

export const MONSTER_ELEMENTS: MonsterElement[] = [
  'Pyroclast',
  'Abyssal',
  'Volt-Wraith',
  'Blight',
  'Ironclad',
  'Ossuary',
  'Frostbite',
  'Verdant',
  'Umbral',
  'Astral',
  'Sanguine',
  'Tempest',
];

export const ELEMENT_COLORS: Record<MonsterElement, { bg: string; text: string; border: string; hex: string }> = {
  Pyroclast: { bg: 'bg-orange-950/60', text: 'text-orange-300', border: 'border-orange-500/40', hex: '#F97316' },
  Abyssal: { bg: 'bg-cyan-950/60', text: 'text-cyan-300', border: 'border-cyan-500/40', hex: '#06B6D4' },
  'Volt-Wraith': { bg: 'bg-yellow-950/60', text: 'text-yellow-300', border: 'border-yellow-500/40', hex: '#EAB308' },
  Blight: { bg: 'bg-lime-950/60', text: 'text-lime-300', border: 'border-lime-500/40', hex: '#84CC16' },
  Ironclad: { bg: 'bg-slate-800/70', text: 'text-slate-200', border: 'border-slate-400/40', hex: '#94A3B8' },
  Ossuary: { bg: 'bg-stone-900/70', text: 'text-amber-200', border: 'border-amber-400/40', hex: '#D6D3D1' },
  Frostbite: { bg: 'bg-sky-950/60', text: 'text-sky-300', border: 'border-sky-400/40', hex: '#38BDF8' },
  Verdant: { bg: 'bg-emerald-950/60', text: 'text-emerald-300', border: 'border-emerald-500/40', hex: '#10B981' },
  Umbral: { bg: 'bg-purple-950/65', text: 'text-purple-300', border: 'border-purple-500/40', hex: '#A855F7' },
  Astral: { bg: 'bg-indigo-950/65', text: 'text-indigo-300', border: 'border-indigo-400/40', hex: '#818CF8' },
  Sanguine: { bg: 'bg-rose-950/65', text: 'text-rose-300', border: 'border-rose-500/40', hex: '#F43F5E' },
  Tempest: { bg: 'bg-teal-950/60', text: 'text-teal-300', border: 'border-teal-400/40', hex: '#2DD4BF' },
};

export interface MonsterElementDescription {
  themeLabel: string;
  basedOn: string;
  description: string;
}

export const MONSTER_ELEMENT_DESCRIPTIONS: Record<MonsterElement, MonsterElementDescription> = {
  Pyroclast: {
    themeLabel: 'Volcanic Fire & Molten Slag',
    basedOn: 'Fire, Magma, Cinders & Scorched Ash',
    description:
      'Smoldering furnace-beasts forged from lava, glowing charcoal, and choking ash. They incinerate flora, shatter ice, and warp forged armor through sheer thermal fury.',
  },
  Abyssal: {
    themeLabel: 'Deep-Sea Trenches & Dark Tides',
    basedOn: 'Water, Ocean Pressure, Brine & Crushing Depths',
    description:
      'Lurking benthic horrors drawn from lightless ocean trenches, oil-black brine, and drowning undertows. They snuff out flames and crush bone under suffocating hydraulic weight.',
  },
  'Volt-Wraith': {
    themeLabel: 'High-Voltage Lightning & Phantom Plasma',
    basedOn: 'Electricity, Static Arcs, Coils & Haunted Storms',
    description:
      'Crackling spectral conductors pulsing with lethal kilovolts and snapping arc-coils. Blindingly fast ambushers that fry wet hides, storm flyers, and conductive metal plating.',
  },
  Blight: {
    themeLabel: 'Plague Rot, Acid & Paralytic Venom',
    basedOn: 'Poison, Toxic Spores, Necrotic Bile & Decay',
    description:
      'Festering scavengers dripping with caustic saliva, blister-spores, and flesh-melting bile. They corrupt living roots, taint blood-drinkers, and dissolve psychic defenses.',
  },
  Ironclad: {
    themeLabel: 'Riveted Steel, Scrap & Siege Armor',
    basedOn: 'Metal, Forged Iron, Shrapnel & Industrial Machinery',
    description:
      'Bolted mechanical predators and steel-plated juggernauts built like living battering rams. They shrug off frost, bone spurs, and cosmic rays while shearing enemies apart.',
  },
  Ossuary: {
    themeLabel: 'Skeletal Crypts, Fossils & Grave-Earth',
    basedOn: 'Bone, Earth, Fossils & Undead Carcasses',
    description:
      'Burrowing marrow-beasts and ivory-armored horrors assembled from ancient crypts and grave-stone. Dense bone plates ground lightning and smash through flame and shadow.',
  },
  Frostbite: {
    themeLabel: 'Glacial Ice, Permafrost & Black Snow',
    basedOn: 'Ice, Subzero Cold, Blizzards & Rime',
    description:
      'Hypothermic stalkers coated in jagged black glacier ice and freezing sleet. They turn tempest winds brittle, snap living vines, and freeze toxic rot solid.',
  },
  Verdant: {
    themeLabel: 'Carnivorous Flora, Briar & Razor Roots',
    basedOn: 'Nature, Predatory Plants, Thorns & Parasitic Vines',
    description:
      'Blood-fed bramble beasts, snapping pitcher-maws, and strangler-root hunters. They drink deep from ocean tides, crack bone crypts, and ground electrical surges.',
  },
  Umbral: {
    themeLabel: 'Living Shadow, Dusk & Nightmares',
    basedOn: 'Darkness, Shadows, Fear & Nocturnal Stalking',
    description:
      'Soundless nocturnal predators woven from ink-black gloom and creeping dread. They blindside cosmic seers, eclipse blood-beasts, and slip straight past rushing gales.',
  },
  Astral: {
    themeLabel: 'Cosmic Void, Starlight & Gravity',
    basedOn: 'Space, Psychic Energy, Meteors & Singularity Rifts',
    description:
      'Eldritch star-touched entities that bend localized gravity and lance piercing psychic needles. They purge plague rot, compress blood-beasts, and snuff out wildfire.',
  },
  Sanguine: {
    themeLabel: 'Blood Magic, Hemovores & Crimson Gore',
    basedOn: 'Blood, Vampiric Siphoning, Arteries & Flesh',
    description:
      'Ravenous crimson predators that rip arteries open and siphon stolen vitality back into themselves and their tamers. Their boiling blood melts frost, rends shadow, and strips flora.',
  },
  Tempest: {
    themeLabel: 'Razor Gales, Cyclones & Supersonic Skies',
    basedOn: 'Wind, Hurricanes, Vacuum Blades & Air Pressure',
    description:
      'Sky-rending predators riding screaming updrafts and razor-edged air funnels. They starve volcanic fires, disperse shadow-cloaks, and churn abyssal waters into mist.',
  },
};

// Balanced elemental advantage graph: every element counters 3 elements and is countered by 3 elements
export const ELEMENT_SUPER_EFFECTIVE: Record<MonsterElement, MonsterElement[]> = {
  Pyroclast: ['Verdant', 'Frostbite', 'Ironclad'],
  Abyssal: ['Pyroclast', 'Ossuary', 'Blight'],
  'Volt-Wraith': ['Abyssal', 'Tempest', 'Ironclad'],
  Blight: ['Verdant', 'Sanguine', 'Astral'],
  Ironclad: ['Frostbite', 'Ossuary', 'Astral'],
  Ossuary: ['Volt-Wraith', 'Pyroclast', 'Umbral'],
  Frostbite: ['Tempest', 'Verdant', 'Blight'],
  Verdant: ['Abyssal', 'Ossuary', 'Volt-Wraith'],
  Umbral: ['Astral', 'Sanguine', 'Tempest'],
  Astral: ['Blight', 'Sanguine', 'Pyroclast'],
  Sanguine: ['Frostbite', 'Umbral', 'Verdant'],
  Tempest: ['Pyroclast', 'Umbral', 'Abyssal'],
};

export const ELEMENT_WEAK_TO: Record<MonsterElement, MonsterElement[]> = (() => {
  const map = {} as Record<MonsterElement, MonsterElement[]>;
  for (const el of MONSTER_ELEMENTS) map[el] = [];
  for (const atk of MONSTER_ELEMENTS) {
    for (const def of ELEMENT_SUPER_EFFECTIVE[atk]) {
      map[def].push(atk);
    }
  }
  return map;
})();

export const MONSTER_MECHANICS: Record<MonsterMechanicId, MonsterMechanicDef> = {
  blood_siphon: {
    id: 'blood_siphon',
    name: 'Hemovore Siphon',
    shortDesc: 'Transfers stolen vitality into its tamer after bloody clashes.',
    tributeEffect: 'Heals a tribute wound after kills and grants periodic health stabilization.',
  },
  chitin_aegis: {
    id: 'chitin_aegis',
    name: 'Carapace Bulwark',
    shortDesc: 'Interposes armored plating between its tamer and collateral shrapnel.',
    tributeEffect: 'Grants strong defensive combat rating and halves injury risk from backlash.',
  },
  carrion_forager: {
    id: 'carrion_forager',
    name: 'Carrion Sniffer',
    shortDesc: 'Tracks hidden caches, fresh water, and edible remains across the wilds.',
    tributeEffect: 'Periodically secures extra food and clean water for its tribute.',
  },
  venom_glands: {
    id: 'venom_glands',
    name: 'Seeping Venom',
    shortDesc: 'Floods battles with paralytic bile that lingers long after contact.',
    tributeEffect: 'Surviving foes are frequently left poisoned after clashes.',
  },
  furnace_hearth: {
    id: 'furnace_hearth',
    name: 'Kiln Heart',
    shortDesc: 'Radiates steady furnace heat to sear infections and defy arctic cold.',
    tributeEffect: 'Cauterizes wounds, purges cold hazards, and keeps its tamer warm at night.',
  },
  predator_cloak: {
    id: 'predator_cloak',
    name: 'Predator Shroud',
    shortDesc: 'Masks scent and silhouette to engineer brutal ambush strikes.',
    tributeEffect: 'Boosts ambush initiative and helps its tribute slip past hostile patrols.',
  },
  volt_overcharge: {
    id: 'volt_overcharge',
    name: 'Arc Surge',
    shortDesc: 'Jolts enemy monsters with high-voltage spikes before they can react.',
    tributeEffect: 'Grants bonus combat burst and high pursuit speed in chases.',
  },
  dread_whisper: {
    id: 'dread_whisper',
    name: 'Psionic Dread',
    shortDesc: 'Broadcasts bone-deep panic into rival tamers during and between fights.',
    tributeEffect: 'Inflicts sanity loss on nearby rivals and disrupts enemy focus.',
  },
  trophy_reaper: {
    id: 'trophy_reaper',
    name: 'Grim Harvester',
    shortDesc: 'Strips supplies, bandages, and packs off fallen tamers automatically.',
    tributeEffect: 'Every kill yields bonus rations, water, or medical supplies.',
  },
  cryo_shell: {
    id: 'cryo_shell',
    name: 'Rime Preservation',
    shortDesc: 'Flash-freezes scavenged meat and numbs pain with glacial rime.',
    tributeEffect: 'Purifies untreated rations and slows down pursuing predators.',
  },
  mycelial_tether: {
    id: 'mycelial_tether',
    name: 'Spore Suture',
    shortDesc: 'Stitches torn tissue with living fungal filaments and purges sepsis.',
    tributeEffect: 'Cures infections/illness and rapidly stabilizes critical injuries.',
  },
  apex_command: {
    id: 'apex_command',
    name: 'Predator Majesty',
    shortDesc: 'Exudes terrifying arena presence that thrills ruthless sponsors.',
    tributeEffect: 'Boosts popularity, sponsor payouts, and raw offensive pressure.',
  },
};

const BASE_DARK_MONSTER_CATALOG: BaseDarkMonsterSpecies[] = [
  // =========================================================================
  // 1. PYROCLAST (4 base species + 4 expansion = 8 total)
  // =========================================================================
  {
    id: 'cinderjaw',
    name: 'Cinderjaw',
    stage2Name: 'Slagmaw',
    stage3Name: 'Kilnreaper',
    epithet: 'Furnace-Lung Hound',
    element: 'Pyroclast',
    archetype: 'Apex Striker',
    stats: { atk: 8, def: 6, spd: 6, spec: 5 },
    strengths: 'Crushes Verdant, Frostbite & Ironclad monsters; searing bite strength',
    weaknesses: 'Doused by Abyssal, Tempest & Ossuary; heavy frame tires in long chases',
    signatureMove: 'Cremation Clamp',
    attackVerb: 'clamps white-hot furnace jaws around',
    monsterKillVerb: 'melts straight through the throat of {target}',
    trainerKillTwist: 'and then trots over to incinerate {victim} before {victim} can even reach for a white flag',
    mechanicId: 'furnace_hearth',
    statWeights: { str: 3, dex: 1, int: 0, cha: 1, courageBias: 'brave' },
    selectionBlurb: 'Cinderjaw bit straight through its steel kennel grate and curled up at {name}\'s boots, smelling of sulfur and scorched meat.',
  },
  {
    id: 'ashmoth',
    name: 'Ashmoth',
    stage2Name: 'Cinderveil',
    stage3Name: 'Pyresermon',
    epithet: 'Crematorium Wing',
    element: 'Pyroclast',
    archetype: 'Hex Weaver',
    stats: { atk: 4, def: 4, spd: 8, spec: 9 },
    strengths: 'Blistering Special burst & aerial speed; melts Frostbite & Verdant foes',
    weaknesses: 'Fragile wings shatter under Ironclad or Ossuary counterblows; weak to Abyssal',
    signatureMove: 'Ember-Dust Ignition',
    attackVerb: 'scatters detonating kiln-scales across',
    monsterKillVerb: 'reduces {target} to drifting soot',
    trainerKillTwist: 'and casually dusts {victim} with glowing ash that ignites {vPos} jacket into a human bonfire',
    mechanicId: 'predator_cloak',
    statWeights: { str: 0, dex: 2, int: 3, cha: 1 },
    selectionBlurb: 'Ashmoth drifted silently onto {name}\'s shoulder, its charred wings shedding warm sparks that never burn its chosen master.',
  },
  {
    id: 'slagback',
    name: 'Slagback',
    stage2Name: 'Cruciblex',
    stage3Name: 'Calderadon',
    epithet: 'Molten-Plate Tortoise',
    element: 'Pyroclast',
    archetype: 'Armored Juggernaut',
    stats: { atk: 7, def: 9, spd: 2, spec: 7 },
    strengths: 'Near-impenetrable basalt shell; cooks armored Ironclad opponents alive',
    weaknesses: 'Glacial speed; cracked wide open by Abyssal pressure and Astral blasts',
    signatureMove: 'Smelter Vent',
    attackVerb: 'blasts superheated foundry slag into',
    monsterKillVerb: 'flattens and vitrifies {target}',
    trainerKillTwist: 'before rolling lazily onto {victim} like a 900-pound cast-iron skillet',
    mechanicId: 'chitin_aegis',
    statWeights: { str: 3, dex: 0, int: 1, cha: 0, moralityBias: 'neutral' },
    selectionBlurb: 'Slagback cracked the containment floor under its volcanic shell and nudged {name}\'s shin with a glowing snout.',
  },
  {
    id: 'wickfiend',
    name: 'Wickfiend',
    stage2Name: 'Tallowghoul',
    stage3Name: 'Pyreking',
    epithet: 'Wax-Flesh Arsonist',
    element: 'Pyroclast',
    archetype: 'Blight Skirmisher',
    stats: { atk: 6, def: 4, spd: 7, spec: 8 },
    strengths: 'Relentless fire-trickery; high Special & Speed; thrives on chaotic brawls',
    weaknesses: 'Soft tallow body; extinguished rapidly by Abyssal, Tempest & Astral',
    signatureMove: 'Boiling Wax Flood',
    attackVerb: 'flings blistering tallow-flames across',
    monsterKillVerb: 'drowns {target} in liquid fire',
    trainerKillTwist: 'and giggles as it seals {victim}\'s mouth and lungs shut with boiling red candlewax',
    mechanicId: 'trophy_reaper',
    statWeights: { str: 1, dex: 2, int: 1, cha: 2, moralityBias: 'evil' },
    selectionBlurb: 'Wickfiend grinned with a skull-shaped candle wick burning between its teeth and dropped a charred charm into {name}\'s palm.',
  },

  // =========================================================================
  // 2. ABYSSAL (4 species)
  // =========================================================================
  {
    id: 'gulperon',
    name: 'Gulperon',
    stage2Name: 'Trenchmaw',
    stage3Name: 'Hadalith',
    epithet: 'Lantern-Jaw Eel',
    element: 'Abyssal',
    archetype: 'Siphon Bruiser',
    stats: { atk: 8, def: 6, spd: 5, spec: 6 },
    strengths: 'Unhinges its jaw to swallow Pyroclast & Ossuary foes whole',
    weaknesses: 'Fried by Volt-Wraith arcs; strangled by Verdant roots and Tempest gales',
    signatureMove: 'Benthic Swallow',
    attackVerb: 'snaps translucent needle-fangs onto',
    monsterKillVerb: 'swallows {target} screaming whole',
    trainerKillTwist: 'and immediately unhinges its jaw a second time to slurp {victim} down boots-first',
    mechanicId: 'carrion_forager',
    statWeights: { str: 2, dex: 1, int: 1, cha: 0, moralityBias: 'evil' },
    selectionBlurb: 'Gulperon pressed its pale, lure-lit snout against the flooded tank glass until {name} unlocked the latch.',
  },
  {
    id: 'brineveil',
    name: 'Brineveil',
    stage2Name: 'Siltwraith',
    stage3Name: 'Drownmother',
    epithet: 'Sunken Jelly-Choir',
    element: 'Abyssal',
    archetype: 'Hex Weaver',
    stats: { atk: 4, def: 6, spd: 6, spec: 9 },
    strengths: 'High Special pressure & paralytic tendrils; dissolves Blight & Pyroclast',
    weaknesses: 'Crisped by Volt-Wraith & shredded by Verdant razor-vines',
    signatureMove: 'Salt-Lung Undertow',
    attackVerb: 'wraps stinging brine-filaments around',
    monsterKillVerb: 'drowns {target} in crushing seawater',
    trainerKillTwist: 'then drifts calmly over to {victim} and fills {vPos} lungs with stinging ocean brine right on dry land',
    mechanicId: 'dread_whisper',
    statWeights: { str: 0, dex: 1, int: 3, cha: 2 },
    selectionBlurb: 'Brineveil hummed a low sonar dirge through its containment bell, resonating with {name}\'s pulse.',
  },
  {
    id: 'barnaclux',
    name: 'Barnaclux',
    stage2Name: 'Keelbreaker',
    stage3Name: 'Wrecknought',
    epithet: 'Hull-Crushing Hermit',
    element: 'Abyssal',
    archetype: 'Armored Juggernaut',
    stats: { atk: 7, def: 9, spd: 3, spec: 5 },
    strengths: 'Living shipwreck armor; shrugs off physical strikes and crushes Pyroclast',
    weaknesses: 'Slow lumbering stride; vulnerable to Volt-Wraith & Verdant root-cracks',
    signatureMove: 'Anchor-Claw Guillotine',
    attackVerb: 'slams rusted barnacle-pincers into',
    monsterKillVerb: 'shears {target} cleanly in half',
    trainerKillTwist: 'before snapping its rusted crab-claw shut on {victim} like a tin can',
    mechanicId: 'chitin_aegis',
    statWeights: { str: 3, dex: 0, int: 0, cha: 1, courageBias: 'brave' },
    selectionBlurb: 'Barnaclux dragged its encrusted ship-bell shell across the floor and planted itself defensively in front of {name}.',
  },
  {
    id: 'mirenip',
    name: 'Mirenip',
    stage2Name: 'Riptalon',
    stage3Name: 'Pelagore',
    epithet: 'Glass-Tooth Barracuda',
    element: 'Abyssal',
    archetype: 'Ambush Stalker',
    stats: { atk: 7, def: 4, spd: 9, spec: 5 },
    strengths: 'Blinding lunge speed; shreds Pyroclast, Ossuary & Blight before they react',
    weaknesses: 'Paper-thin scales; folded instantly by Volt-Wraith shocks',
    signatureMove: 'Riptide Evisceration',
    attackVerb: 'darts through spray to gouge',
    monsterKillVerb: 'fillets {target} down to the spine',
    trainerKillTwist: 'and skids across the dirt on wet fins just to take {victim}\'s throat out too',
    mechanicId: 'blood_siphon',
    statWeights: { str: 1, dex: 3, int: 1, cha: 0 },
    selectionBlurb: 'Mirenip leapt straight out of its blackwater trough and hovered over wet air beside {name}, jaws clicking eagerly.',
  },

  // =========================================================================
  // 3. VOLT-WRAITH (4 species)
  // =========================================================================
  {
    id: 'galvanix',
    name: 'Galvanix',
    stage2Name: 'Coilfang',
    stage3Name: 'Arcseraph',
    epithet: 'Copper-Spine Jackal',
    element: 'Volt-Wraith',
    archetype: 'Ambush Stalker',
    stats: { atk: 7, def: 4, spd: 9, spec: 6 },
    strengths: 'Lightning-fast pursuit; fries Abyssal, Tempest & Ironclad monsters',
    weaknesses: 'Grounded hard by Ossuary bone-plates and Verdant insulation',
    signatureMove: 'Defibrillator Lunge',
    attackVerb: 'drives live copper-fangs into',
    monsterKillVerb: 'stops the heart of {target} with ten thousand volts',
    trainerKillTwist: 'then leaps onto {victim}\'s chest and cooks {vObj} like a cheap toaster — no healing center can fix charred ribs',
    mechanicId: 'volt_overcharge',
    statWeights: { str: 1, dex: 3, int: 1, cha: 1, courageBias: 'brave' },
    selectionBlurb: 'Galvanix snapped blue arcs off its copper ribs and fell into step at {name}\'s heel, hair standing on end.',
  },
  {
    id: 'teslure',
    name: 'Teslure',
    stage2Name: 'Voltworm',
    stage3Name: 'Gridwyrm',
    epithet: 'Substation Centipede',
    element: 'Volt-Wraith',
    archetype: 'Hex Weaver',
    stats: { atk: 5, def: 5, spd: 6, spec: 9 },
    strengths: 'Chain-lightning Special attacks that arc straight through Ironclad armor',
    weaknesses: 'Insulated Ossuary & Verdant beasts resist its arcs and crush its segments',
    signatureMove: 'High-Tension Coils',
    attackVerb: 'wraps crackling transformer rings around',
    monsterKillVerb: 'welds {target} shut and vaporizes it',
    trainerKillTwist: 'and sends a courtesy surge right through the tether to pop {victim}\'s fillings and stop {vPos} heart',
    mechanicId: 'volt_overcharge',
    statWeights: { str: 0, dex: 1, int: 3, cha: 1 },
    selectionBlurb: 'Teslure coiled up {name}\'s arm like a living copper cable, its glass eyes flickering in sync with the overhead lights.',
  },
  {
    id: 'staticrow',
    name: 'Staticrow',
    stage2Name: 'Pylonrook',
    stage3Name: 'Thundershrike',
    epithet: 'Wire-Perch Carrion Bird',
    element: 'Volt-Wraith',
    archetype: 'Blight Skirmisher',
    stats: { atk: 6, def: 4, spd: 8, spec: 7 },
    strengths: 'Aerial shock dives; dismantles Tempest & Abyssal beasts effortlessly',
    weaknesses: 'Hollow bones snap against Ossuary and heavy physical brawlers',
    signatureMove: 'Blackout Dive',
    attackVerb: 'rakes ionized iron-talons across',
    monsterKillVerb: 'impales and electrocutes {target}',
    trainerKillTwist: 'before swooping down to peck {victim}\'s eyes out while {vSub} is still fumbling for a revive potion',
    mechanicId: 'trophy_reaper',
    statWeights: { str: 0, dex: 3, int: 2, cha: 1, moralityBias: 'evil' },
    selectionBlurb: 'Staticrow dropped a sparking wire-ring at {name}\'s feet and cawed with the screech of blown speakers.',
  },
  {
    id: 'faradusk',
    name: 'Faradusk',
    stage2Name: 'Capacitorn',
    stage3Name: 'Dynamoct',
    epithet: 'Storm-Bell Husk',
    element: 'Volt-Wraith',
    archetype: 'Armored Juggernaut',
    stats: { atk: 6, def: 8, spd: 4, spec: 7 },
    strengths: 'Stores kinetic blows as electrical charge; tanks hits and fries Ironclad foes',
    weaknesses: 'Sluggish footwork; buried by Ossuary bone-spikes and Verdant strangle-roots',
    signatureMove: 'Overload Detonation',
    attackVerb: 'discharges a blinding arc-pulse into',
    monsterKillVerb: 'blows {target} apart in a shower of blue sparks',
    trainerKillTwist: 'and discharges the leftover capacitor burst directly into {victim}, leaving nothing but smoking boots',
    mechanicId: 'chitin_aegis',
    statWeights: { str: 2, dex: 0, int: 2, cha: 1 },
    selectionBlurb: 'Faradusk rang like a charged iron bell when {name} approached, dimming every lamp in the sanctuary.',
  },

  // =========================================================================
  // 4. BLIGHT (4 species)
  // =========================================================================
  {
    id: 'rotmaw',
    name: 'Rotmaw',
    stage2Name: 'Bilehound',
    stage3Name: 'Plaguefang',
    epithet: 'Carcass-Prowling Hyena',
    element: 'Blight',
    archetype: 'Siphon Bruiser',
    stats: { atk: 8, def: 6, spd: 6, spec: 5 },
    strengths: 'Septic bite tears through Verdant, Sanguine & Astral creatures',
    weaknesses: 'Scoured clean by Abyssal brine, Frostbite rime & Astral purge-beams',
    signatureMove: 'Necrotic Lockjaw',
    attackVerb: 'sinks pus-dripping molars into',
    monsterKillVerb: 'rots {target} apart from the wound out',
    trainerKillTwist: 'and bounds straight onto {victim}\'s throat before {vSub} can even pretend this was a friendly exhibition match',
    mechanicId: 'venom_glands',
    statWeights: { str: 3, dex: 1, int: 0, cha: 0, moralityBias: 'evil' },
    selectionBlurb: 'Rotmaw coughed up a tarnished brass tag and grinned wetly at {name}, tail thumping against the bars.',
  },
  {
    id: 'mycogrim',
    name: 'Mycogrim',
    stage2Name: 'Sporewretch',
    stage3Name: 'Cordycepsaur',
    epithet: 'Puppet-Fungus Stalker',
    element: 'Blight',
    archetype: 'Hex Weaver',
    stats: { atk: 5, def: 7, spd: 4, spec: 9 },
    strengths: 'Infectious spores hijack Sanguine & Verdant foes; stubborn durability',
    weaknesses: 'Slow advance; flash-frozen by Frostbite or purged by Astral fire',
    signatureMove: 'Cordyceps Bloom',
    attackVerb: 'bursts choking spore-cysts over',
    monsterKillVerb: 'hollows out and blooms through the ribs of {target}',
    trainerKillTwist: 'and gently exhales a cloud of fruiting spores straight down {victim}\'s windpipe as {vSub} gasps in horror',
    mechanicId: 'mycelial_tether',
    statWeights: { str: 0, dex: 0, int: 3, cha: 1 },
    selectionBlurb: 'Mycogrim tilted its pale mushroom cap toward {name}, weaving a harmless luminous thread around {name}\'s wrist.',
  },
  {
    id: 'biletoad',
    name: 'Biletoad',
    stage2Name: 'Vatswell',
    stage3Name: 'Sludgeking',
    epithet: 'Caustic Sump-Toad',
    element: 'Blight',
    archetype: 'Armored Juggernaut',
    stats: { atk: 6, def: 8, spd: 3, spec: 8 },
    strengths: 'Acidic mucus eats through armor and Verdant hide; massive defensive bulk',
    weaknesses: 'Can barely outrun a snail; flushed by Abyssal surges & frozen by Frostbite',
    signatureMove: 'Vitriol Belch',
    attackVerb: 'hoses blistering stomach-acid onto',
    monsterKillVerb: 'dissolves {target} into bubbling slurry',
    trainerKillTwist: 'then belches a parting wave of caustic bile straight across {victim}\'s face — no antidote sold in stores',
    mechanicId: 'venom_glands',
    statWeights: { str: 2, dex: 0, int: 2, cha: 0, courageBias: 'cowardly' },
    selectionBlurb: 'Biletoad inflated its iridescent throat sac and spat out a corroded coin for {name} like a grotesque pet.',
  },
  {
    id: 'tickwraith',
    name: 'Tickwraith',
    stage2Name: 'Lousefiend',
    stage3Name: 'Plaguelocust',
    epithet: 'Needle-Legged Parasite',
    element: 'Blight',
    archetype: 'Ambush Stalker',
    stats: { atk: 6, def: 4, spd: 9, spec: 6 },
    strengths: 'Blistering ambush speed; injects neurotoxin into Sanguine & Astral targets',
    weaknesses: 'Squashed quickly if caught by heavy hitters or Frostbite blasts',
    signatureMove: 'Paralytic Proboscis',
    attackVerb: 'jabs venomous glass-needles into',
    monsterKillVerb: 'pumps {target} full of liquifying venom',
    trainerKillTwist: 'and skitters up {victim}\'s leg to jab its dripping needle straight into {vPos} carotid artery',
    mechanicId: 'carrion_forager',
    statWeights: { str: 0, dex: 3, int: 2, cha: 0, courageBias: 'cowardly' },
    selectionBlurb: 'Tickwraith clicked its six needle legs in a nervous rhythm and perched neatly on {name}\'s backpack strap.',
  },

  // =========================================================================
  // 5. IRONCLAD (4 species)
  // =========================================================================
  {
    id: 'rivetjaw',
    name: 'Rivetjaw',
    stage2Name: 'Boilerback',
    stage3Name: 'Foundryrex',
    epithet: 'Scrap-Iron Crocodilian',
    element: 'Ironclad',
    archetype: 'Armored Juggernaut',
    stats: { atk: 8, def: 9, spd: 3, spec: 4 },
    strengths: 'Crushes Frostbite, Ossuary & Astral foes with hydraulic steel jaws',
    weaknesses: 'Melted by Pyroclast slag and short-circuited by Volt-Wraith arcs',
    signatureMove: 'Hydraulic Shear',
    attackVerb: 'clamps riveted vise-jaws across',
    monsterKillVerb: 'snaps {target} clean in two with a deafening crunch',
    trainerKillTwist: 'and lumbers over to chomp {victim} at the waist before {vSub} can even drop {vPos} prize money',
    mechanicId: 'chitin_aegis',
    statWeights: { str: 3, dex: 0, int: 1, cha: 0, courageBias: 'brave' },
    selectionBlurb: 'Rivetjaw spat a chewed iron bolt at {name}\'s feet and lowered its welded snout to be scratched.',
  },
  {
    id: 'shrapneling',
    name: 'Shrapneling',
    stage2Name: 'Flakwing',
    stage3Name: 'Barrageon',
    epithet: 'Razor-Bearing Swarm',
    element: 'Ironclad',
    archetype: 'Blight Skirmisher',
    stats: { atk: 7, def: 5, spd: 8, spec: 5 },
    strengths: 'High-speed shrapnel flurries shred Frostbite & Astral casters',
    weaknesses: 'Warped by Pyroclast heat and magnetized by Volt-Wraith shocks',
    signatureMove: 'Guillotine Hail',
    attackVerb: 'fires spinning razor-bearings into',
    monsterKillVerb: 'perforates {target} into unrecognizable ribbons',
    trainerKillTwist: 'and redirects its remaining shrapnel halo straight through {victim} like an industrial shredder',
    mechanicId: 'trophy_reaper',
    statWeights: { str: 1, dex: 3, int: 1, cha: 0 },
    selectionBlurb: 'Shrapneling orbited {name}\'s head like a halo of humming razor-cogs, never nicking a single hair.',
  },
  {
    id: 'ironmaiden',
    name: 'Clankveil',
    stage2Name: 'Cagedread',
    stage3Name: 'Coffinaught',
    epithet: 'Spiked Reliquary Mimic',
    element: 'Ironclad',
    archetype: 'Armored Juggernaut',
    stats: { atk: 6, def: 10, spd: 2, spec: 6 },
    strengths: 'Highest raw armor in the arena; turns Frostbite & Ossuary strikes aside',
    weaknesses: 'Painfully slow; cooks inside its own casing against Pyroclast & Volt-Wraith',
    signatureMove: 'Iron Embrace',
    attackVerb: 'slams spiked hinge-doors shut on',
    monsterKillVerb: 'impales {target} inside its spiked iron cavity',
    trainerKillTwist: 'then swings its bloody hinge-doors wide open and snaps shut around {victim} for a matching set',
    mechanicId: 'dread_whisper',
    statWeights: { str: 2, dex: 0, int: 1, cha: 1, moralityBias: 'evil' },
    selectionBlurb: 'Clankveil creaked open its spiked iron doors just an inch, offering {name} a rusted iron key.',
  },
  {
    id: 'clockhound',
    name: 'Tockfang',
    stage2Name: 'Pendulynx',
    stage3Name: 'Chronomaul',
    epithet: 'Mainspring Predator',
    element: 'Ironclad',
    archetype: 'Apex Striker',
    stats: { atk: 8, def: 6, spd: 7, spec: 4 },
    strengths: 'Relentless ticking precision; shreds Ossuary & Astral monsters cleanly',
    weaknesses: 'Gears jam in Pyroclast slag and fuse under Volt-Wraith lightning',
    signatureMove: 'Scythe-Pendulum',
    attackVerb: 'carves spring-loaded blade-claws across',
    monsterKillVerb: 'bisects {target} with clockwork precision',
    trainerKillTwist: 'before ticking calmly over to {victim} and severing {vPos} spine on the exact chime of the hour',
    mechanicId: 'apex_command',
    statWeights: { str: 2, dex: 2, int: 2, cha: 1 },
    selectionBlurb: 'Tockfang wound its own brass sternum-key until its ticking matched {name}\'s footsteps.',
  },

  // =========================================================================
  // 6. OSSUARY (4 species)
  // =========================================================================
  {
    id: 'marrowpup',
    name: 'Marrowpup',
    stage2Name: 'Ribstalker',
    stage3Name: 'Catacombex',
    epithet: 'Calcified Grave-Hound',
    element: 'Ossuary',
    archetype: 'Apex Striker',
    stats: { atk: 8, def: 6, spd: 7, spec: 4 },
    strengths: 'Insulated bone shatters Volt-Wraith, Pyroclast & Umbral monsters',
    weaknesses: 'Shattered by Ironclad hammers, Abyssal pressure & Verdant root-crush',
    signatureMove: 'Femur Splinter',
    attackVerb: 'crunches serrated jawbones through',
    monsterKillVerb: 'rips the spine straight out of {target}',
    trainerKillTwist: 'and trots cheerfully over to {victim} to add {vPos} skull to its ribcage collection',
    mechanicId: 'carrion_forager',
    statWeights: { str: 3, dex: 2, int: 0, cha: 0, moralityBias: 'evil' },
    selectionBlurb: 'Marrowpup rattled its exposed ribcage and dropped a bleached elk femur gently at {name}\'s shoes.',
  },
  {
    id: 'skullmoth',
    name: 'Ossuwing',
    stage2Name: 'Ivoryshrike',
    stage3Name: 'Charnelroc',
    epithet: 'Pelvis-Crest Vulture',
    element: 'Ossuary',
    archetype: 'Blight Skirmisher',
    stats: { atk: 7, def: 5, spd: 8, spec: 5 },
    strengths: 'Swoops through Volt-Wraith lightning and tears Umbral shadows apart',
    weaknesses: 'Brittle bone feathers crack against Ironclad & Abyssal impacts',
    signatureMove: 'Bone-Talon Drop',
    attackVerb: 'drives ivory talons deep into',
    monsterKillVerb: 'drops {target} from thirty feet to smash it flat',
    trainerKillTwist: 'and immediately dives back down to crack {victim}\'s collarbone like a wishbone',
    mechanicId: 'trophy_reaper',
    statWeights: { str: 1, dex: 3, int: 1, cha: 1 },
    selectionBlurb: 'Ossuwing clacked its skull-plated beak and fanned its skeletal wings behind {name} like a dark mantle.',
  },
  {
    id: 'knuckleox',
    name: 'Knuckleox',
    stage2Name: 'Cryptbull',
    stage3Name: 'Ossuaroch',
    epithet: 'Horned Tomb-Bison',
    element: 'Ossuary',
    archetype: 'Armored Juggernaut',
    stats: { atk: 9, def: 8, spd: 4, spec: 3 },
    strengths: 'Bone-plating shrugs off Pyroclast & Volt-Wraith; devastating gore damage',
    weaknesses: 'Zero Special defense; drowned by Abyssal tides & cracked by Ironclad steel',
    signatureMove: 'Catacomb Stampede',
    attackVerb: 'gores thick ivory horns straight through',
    monsterKillVerb: 'tramples {target} into splintered pulp',
    trainerKillTwist: 'and keeps charging straight through {victim}, turning {vObj} into a red smear across the grass',
    mechanicId: 'apex_command',
    statWeights: { str: 4, dex: 0, int: 0, cha: 1, courageBias: 'brave' },
    selectionBlurb: 'Knuckleox snorted bone-dust from its nostrils and bowed its massive skull-crest only to {name}.',
  },
  {
    id: 'spineweaver',
    name: 'Vertebrix',
    stage2Name: 'Marrowloom',
    stage3Name: 'Skeletarch',
    epithet: 'Bone-Stitching Weaver',
    element: 'Ossuary',
    archetype: 'Hex Weaver',
    stats: { atk: 5, def: 6, spd: 6, spec: 8 },
    strengths: 'Launches bone-needles that pin Umbral & Volt-Wraith targets cold',
    weaknesses: 'Fractures under Ironclad weight and Verdant root-wraps',
    signatureMove: 'Marrow-Needle Volley',
    attackVerb: 'fires calcified bone-lances through',
    monsterKillVerb: 'nails {target} lifelessly to the dirt',
    trainerKillTwist: 'and fires three spare vertebrae straight through {victim}\'s chest so trainer and monster match',
    mechanicId: 'mycelial_tether',
    statWeights: { str: 0, dex: 2, int: 3, cha: 0 },
    selectionBlurb: 'Vertebrix knitted a tiny bone talisman out of shed splinters and hung it from {name}\'s collar.',
  },

  // =========================================================================
  // 7. FROSTBITE (4 species)
  // =========================================================================
  {
    id: 'rimewolf',
    name: 'Rimejaw',
    stage2Name: 'Permafang',
    stage3Name: 'Glaciermaw',
    epithet: 'Black-Ice Direhound',
    element: 'Frostbite',
    archetype: 'Apex Striker',
    stats: { atk: 8, def: 6, spd: 7, spec: 5 },
    strengths: 'Freezes Tempest, Verdant & Blight monsters brittle in seconds',
    weaknesses: 'Shattered by Ironclad steel, melted by Pyroclast & drained by Sanguine',
    signatureMove: 'Frostbite Sever',
    attackVerb: 'clamps subzero ice-fangs onto',
    monsterKillVerb: 'shatters {target} like frozen glass',
    trainerKillTwist: 'then breathes a flash-freeze cone over {victim} and tips {vObj} over into fifty icy pieces',
    mechanicId: 'cryo_shell',
    statWeights: { str: 2, dex: 2, int: 1, cha: 1, courageBias: 'brave' },
    selectionBlurb: 'Rimejaw exhaled a plume of glittering frost that rimed {name}\'s sleeves without ever biting {name}\'s skin.',
  },
  {
    id: 'hailwisp',
    name: 'Hailshroud',
    stage2Name: 'Sleetmaiden',
    stage3Name: 'Whiteoutrix',
    epithet: 'Hypothermia Phantom',
    element: 'Frostbite',
    archetype: 'Hex Weaver',
    stats: { atk: 3, def: 5, spd: 8, spec: 9 },
    strengths: 'Piercing subzero Special waves that shut down Tempest & Blight spores',
    weaknesses: 'Low physical bulk; evaporated by Pyroclast & crushed by Ironclad',
    signatureMove: 'Zero-Kelvin Dirge',
    attackVerb: 'blasts razor-sleet gusts across',
    monsterKillVerb: 'freezes {target} solid from the marrow out',
    trainerKillTwist: 'and presses two frostbitten palms to {victim}\'s temples until {vPos} eyes glaze into solid ice',
    mechanicId: 'dread_whisper',
    statWeights: { str: 0, dex: 1, int: 3, cha: 2 },
    selectionBlurb: 'Hailshroud whispered through crystallized chimes and floated beside {name}, dropping the room ten degrees.',
  },
  {
    id: 'tuskglace',
    name: 'Tuskglace',
    stage2Name: 'Floehide',
    stage3Name: 'Permafrostodon',
    epithet: 'Glacial-Tusked Mammoth',
    element: 'Frostbite',
    archetype: 'Armored Juggernaut',
    stats: { atk: 8, def: 9, spd: 3, spec: 5 },
    strengths: 'Thick permafrost plating crushes Verdant & Blight ambushers',
    weaknesses: 'Slow turning radius; thawed by Pyroclast & dented by Ironclad',
    signatureMove: 'Avalanche Crush',
    attackVerb: 'slams glacial-iron tusks into',
    monsterKillVerb: 'buries {target} beneath an avalanche of ice',
    trainerKillTwist: 'and casually stomps {victim} flat into the frozen mud like a discarded trainer cap',
    mechanicId: 'cryo_shell',
    statWeights: { str: 3, dex: 0, int: 0, cha: 1 },
    selectionBlurb: 'Tuskglace rumbled like shifting pack-ice and knelt on massive frosted knees beside {name}.',
  },
  {
    id: 'iciclem',
    name: 'Shiverisk',
    stage2Name: 'Glaivefrost',
    stage3Name: 'Cryomantis',
    epithet: 'Icicle-Scythe Mantis',
    element: 'Frostbite',
    archetype: 'Ambush Stalker',
    stats: { atk: 8, def: 4, spd: 9, spec: 4 },
    strengths: 'Blinding blade speed; carves Tempest & Verdant foes apart',
    weaknesses: 'Fragile ice-chitin; snaps against Ironclad & melts under Pyroclast',
    signatureMove: 'Shatter-Scythe Cross',
    attackVerb: 'slashes jagged icicle-scythes across',
    monsterKillVerb: 'dices {target} into frostbitten chunks',
    trainerKillTwist: 'before flicking a razor-sharp icicle straight through {victim}\'s throat before {vSub} can reach an emergency escape rope',
    mechanicId: 'predator_cloak',
    statWeights: { str: 1, dex: 3, int: 1, cha: 0 },
    selectionBlurb: 'Shiverisk folded its translucent ice-scythes cleanly and mirrored {name}\'s stance with eerie discipline.',
  },

  // =========================================================================
  // 8. VERDANT (4 species)
  // =========================================================================
  {
    id: 'briarfang',
    name: 'Briarfang',
    stage2Name: 'Thornmaul',
    stage3Name: 'Brambleking',
    epithet: 'Razor-Vine Lynx',
    element: 'Verdant',
    archetype: 'Ambush Stalker',
    stats: { atk: 8, def: 5, spd: 8, spec: 5 },
    strengths: 'Roots ground Volt-Wraith and strangle Abyssal & Ossuary beasts',
    weaknesses: 'Torched by Pyroclast, rotted by Blight & frozen by Frostbite',
    signatureMove: 'Barbed Garrote',
    attackVerb: 'whips barbed thorn-tendrils across',
    monsterKillVerb: 'strangles and shreds {target} to ribbons',
    trainerKillTwist: 'and shoots a thorny vine straight through {victim}\'s ankles, yanking {vObj} into a thicket of razor-briars',
    mechanicId: 'predator_cloak',
    statWeights: { str: 2, dex: 3, int: 1, cha: 0 },
    selectionBlurb: 'Briarfang uncurled from a tangle of blood-red thorns and brushed its leafy cheek against {name}\'s hand.',
  },
  {
    id: 'pitchermaw',
    name: 'Pitchermaw',
    stage2Name: 'Nectarot',
    stage3Name: 'Devourbloom',
    epithet: 'Carnivorous Pitcher-Stalk',
    element: 'Verdant',
    archetype: 'Siphon Bruiser',
    stats: { atk: 6, def: 8, spd: 3, spec: 8 },
    strengths: 'Digestive sap drinks Abyssal & Volt-Wraith energy dry; huge bulk',
    weaknesses: 'Immobile; incinerated by Pyroclast & wilted by Blight/Frostbite',
    signatureMove: 'Digestive Snare',
    attackVerb: 'snaps acid-lined petals around',
    monsterKillVerb: 'digests {target} alive inside its gaping bell',
    trainerKillTwist: 'then snaps its giant sticky pitcher shut over {victim}\'s head like a carnivorous sleeping bag',
    mechanicId: 'mycelial_tether',
    statWeights: { str: 1, dex: 0, int: 2, cha: 1, moralityBias: 'neutral' },
    selectionBlurb: 'Pitchermaw dipped its sweet-scented crimson bell toward {name} and spat out a bundle of healing herbs.',
  },
  {
    id: 'gallwood',
    name: 'Gallwood',
    stage2Name: 'Knotwarden',
    stage3Name: 'Gallowsoak',
    epithet: 'Hangman\'s Root-Hulk',
    element: 'Verdant',
    archetype: 'Armored Juggernaut',
    stats: { atk: 8, def: 9, spd: 2, spec: 5 },
    strengths: 'Ironwood bark shatters Ossuary bones & ignores Volt-Wraith arcs',
    weaknesses: 'Burns like dry kindling against Pyroclast; rots under Blight',
    signatureMove: 'Noose-Bough Slam',
    attackVerb: 'batters ironwood root-fists into',
    monsterKillVerb: 'crushes {target} into splintered pulp',
    trainerKillTwist: 'and hoists {victim} effortlessly by the neck with a creeping noose-vine until {vPos} kicking stops',
    mechanicId: 'chitin_aegis',
    statWeights: { str: 3, dex: 0, int: 1, cha: 0, courageBias: 'brave' },
    selectionBlurb: 'Gallwood tore its knotted roots free of the nursery planter and stood like a grim sentinel behind {name}.',
  },
  {
    id: 'needleburr',
    name: 'Needleburr',
    stage2Name: 'Spinehedge',
    stage3Name: 'Quillthicket',
    epithet: 'Venom-Quill Porcupine',
    element: 'Verdant',
    archetype: 'Blight Skirmisher',
    stats: { atk: 6, def: 6, spd: 7, spec: 6 },
    strengths: 'Well-rounded spike shooter; counters Abyssal, Ossuary & Volt-Wraith',
    weaknesses: 'Scorched by Pyroclast, blighted by rot & frozen brittle by Frostbite',
    signatureMove: 'Briar-Quill Fusillade',
    attackVerb: 'launches barbed seed-spines into',
    monsterKillVerb: 'turns {target} into a bleeding pincushion',
    trainerKillTwist: 'and fires a final quill-burst into {victim}\'s face while {vSub} is still protesting that the match is over',
    mechanicId: 'carrion_forager',
    statWeights: { str: 1, dex: 2, int: 2, cha: 1 },
    selectionBlurb: 'Needleburr flattened its glistening thorn-quills completely smooth whenever {name} reached out to pet it.',
  },

  // =========================================================================
  // 9. UMBRAL (4 species)
  // =========================================================================
  {
    id: 'gloomkit',
    name: 'Gloomkit',
    stage2Name: 'Duskstalk',
    stage3Name: 'Nocturnyx',
    epithet: 'Shadow-Pelt Panther',
    element: 'Umbral',
    archetype: 'Ambush Stalker',
    stats: { atk: 8, def: 4, spd: 9, spec: 5 },
    strengths: 'Rips Astral minds, Sanguine vessels & Tempest flyers from blind spots',
    weaknesses: 'Exposed by Ossuary wards, Tempest gales & Sanguine blood-sense',
    signatureMove: 'Eclipse Throat-Rip',
    attackVerb: 'materializes from shadow to maul',
    monsterKillVerb: 'drags {target} shrieking into the dark and tears it apart',
    trainerKillTwist: 'then steps cleanly out of {victim}\'s own shadow to slit {vPos} throat from behind',
    mechanicId: 'predator_cloak',
    statWeights: { str: 1, dex: 3, int: 1, cha: 1, moralityBias: 'evil' },
    selectionBlurb: 'Gloomkit stepped straight out of {name}\'s own shadow on the concrete floor, yellow eyes blinking upward.',
  },
  {
    id: 'inkwretch',
    name: 'Inkwretch',
    stage2Name: 'Sootfiend',
    stage3Name: 'Abyssoul',
    epithet: 'Black-Tar Mimic',
    element: 'Umbral',
    archetype: 'Hex Weaver',
    stats: { atk: 5, def: 5, spd: 6, spec: 9 },
    strengths: 'Suffocating shadow-tar blinds Astral & Tempest monsters effortlessly',
    weaknesses: 'Washed aside by Tempest winds & pierced by Ossuary bone-spears',
    signatureMove: 'Pitch-Drown',
    attackVerb: 'floods suffocating shadow-tar over',
    monsterKillVerb: 'smothers {target} in living pitch',
    trainerKillTwist: 'before pouring down {victim}\'s throat like warm motor oil until {vSub} stops thrashing',
    mechanicId: 'dread_whisper',
    statWeights: { str: 0, dex: 1, int: 3, cha: 1, courageBias: 'cowardly' },
    selectionBlurb: 'Inkwretch pooled beneath {name}\'s boots like spilled ink, shaping itself into a faithful dark hound.',
  },
  {
    id: 'bellshade',
    name: 'Bellshade',
    stage2Name: 'Knellwraith',
    stage3Name: 'Mourninglord',
    epithet: 'Funeral-Chime Specter',
    element: 'Umbral',
    archetype: 'Hex Weaver',
    stats: { atk: 4, def: 7, spd: 6, spec: 9 },
    strengths: 'Spectral resonance shatters Astral barriers & drains Sanguine beasts',
    weaknesses: 'Anchored by Ossuary bone-charms and torn apart by Tempest squalls',
    signatureMove: 'Death-Knell Toll',
    attackVerb: 'tolls a skull-splitting funeral chord through',
    monsterKillVerb: 'ruptures every vessel inside {target}',
    trainerKillTwist: 'and tolls once more directly beside {victim}\'s ear, rupturing {vPos} eardrums and stopping {vPos} heart instantly',
    mechanicId: 'dread_whisper',
    statWeights: { str: 0, dex: 0, int: 3, cha: 2, moralityBias: 'evil' },
    selectionBlurb: 'Bellshade chimed softly when {name} passed its iron shroud, silencing every other monster in the hall.',
  },
  {
    id: 'grinmoth',
    name: 'Grinmaw',
    stage2Name: 'Cheshirend',
    stage3Name: 'Nightmarex',
    epithet: 'Teeth-In-The-Dark Fiend',
    element: 'Umbral',
    archetype: 'Apex Striker',
    stats: { atk: 8, def: 5, spd: 7, spec: 6 },
    strengths: 'Relentless terror bites; punishes Astral, Sanguine & Tempest monsters',
    weaknesses: 'Cracked by Ossuary bone-clubs and scattered by Tempest pressure',
    signatureMove: 'Phantom Mangle',
    attackVerb: 'snaps a grin of phantom fangs across',
    monsterKillVerb: 'devours {target} down to the marrow',
    trainerKillTwist: 'and widens its impossibly huge smile before biting {victim} cleanly in half — trainer battles here don\'t end in handshakes',
    mechanicId: 'trophy_reaper',
    statWeights: { str: 2, dex: 2, int: 1, cha: 2, moralityBias: 'evil' },
    selectionBlurb: 'Only a floating row of needle-teeth was visible in the cage until {name} opened the door and Grinmaw purred.',
  },

  // =========================================================================
  // 10. ASTRAL (4 species)
  // =========================================================================
  {
    id: 'oculith',
    name: 'Oculith',
    stage2Name: 'Prismeye',
    stage3Name: 'Seraphoid',
    epithet: 'Floating Geometric Eye',
    element: 'Astral',
    archetype: 'Hex Weaver',
    stats: { atk: 3, def: 6, spd: 7, spec: 10 },
    strengths: 'Highest raw Special burst; vaporizes Blight, Sanguine & Pyroclast',
    weaknesses: 'Shattered by Umbral ambushers, Blight parasites & Ironclad shells',
    signatureMove: 'Non-Euclidean Beam',
    attackVerb: 'sears impossible star-geometry through',
    monsterKillVerb: 'unravels {target} into drifting stardust',
    trainerKillTwist: 'then rotates its glowing iris toward {victim} and folds {vPos} ribcage inside-out with a flick of telekinesis',
    mechanicId: 'dread_whisper',
    statWeights: { str: 0, dex: 1, int: 4, cha: 1 },
    selectionBlurb: 'Oculith hovered silently at eye level with {name}, its crystalline rings aligning like a lock finding its key.',
  },
  {
    id: 'vesperfox',
    name: 'Vesperfox',
    stage2Name: 'Oraclynx',
    stage3Name: 'Astromancer',
    epithet: 'Star-Eyed Mind-Fox',
    element: 'Astral',
    archetype: 'Ambush Stalker',
    stats: { atk: 5, def: 4, spd: 9, spec: 8 },
    strengths: 'Teleports short distances; outplays Blight, Pyroclast & Sanguine',
    weaknesses: 'Paper defense; torn apart by Umbral stalkers & Ironclad crushers',
    signatureMove: 'Synapse Fracture',
    attackVerb: 'warps behind to shatter the mind of',
    monsterKillVerb: 'detonates the nervous system of {target}',
    trainerKillTwist: 'and blinks directly in front of {victim}, politely telekinetically snapping {vPos} neck before {vSub} can yell "return!"',
    mechanicId: 'predator_cloak',
    statWeights: { str: 0, dex: 2, int: 3, cha: 2 },
    selectionBlurb: 'Vesperfox whispered {name}\'s secret thoughts right back to {name} without opening its jaws, winning instant trust.',
  },
  {
    id: 'gravimoth',
    name: 'Gravicube',
    stage2Name: 'Orbitron',
    stage3Name: 'Singulark',
    epithet: 'Gravity-Well Monolith',
    element: 'Astral',
    archetype: 'Armored Juggernaut',
    stats: { atk: 6, def: 8, spd: 3, spec: 8 },
    strengths: 'Crushes Pyroclast, Blight & Sanguine under localized 10-G wells',
    weaknesses: 'Slow drift; disrupted by Umbral phasing and Ironclad magnetic mass',
    signatureMove: 'Event Horizon Crush',
    attackVerb: 'slams a localized gravity spike onto',
    monsterKillVerb: 'compresses {target} into a fist-sized sphere',
    trainerKillTwist: 'before casually cranking the gravity over {victim} to 12 Gs until {vSub} pancakes into the turf',
    mechanicId: 'chitin_aegis',
    statWeights: { str: 1, dex: 0, int: 3, cha: 1 },
    selectionBlurb: 'Gravicube lifted pebbles into miniature orbits around {name}\'s shoulders as it drifted loyally behind {name}.',
  },
  {
    id: 'cometsnake',
    name: 'Cometcoil',
    stage2Name: 'Nebuladder',
    stage3Name: 'Aetherwyrm',
    epithet: 'Meteor-Scaled Serpent',
    element: 'Astral',
    archetype: 'Apex Striker',
    stats: { atk: 7, def: 5, spd: 7, spec: 7 },
    strengths: 'Balanced physical & cosmic pressure; scorches Blight, Sanguine & Pyroclast',
    weaknesses: 'Ambushed by Umbral hunters & blunted by heavy Ironclad armor',
    signatureMove: 'Starfall Constriction',
    attackVerb: 'coils blazing star-glass scales around',
    monsterKillVerb: 'incinerates {target} in cosmic fire',
    trainerKillTwist: 'and whips its meteor-hard tail straight across {victim}\'s skull like a falling satellite',
    mechanicId: 'apex_command',
    statWeights: { str: 1, dex: 2, int: 2, cha: 2, courageBias: 'brave' },
    selectionBlurb: 'Cometcoil draped its shimmering star-glass coils across {name}\'s shoulders, humming like deep-space radio.',
  },

  // =========================================================================
  // 11. SANGUINE (4 species)
  // =========================================================================
  {
    id: 'leechhound',
    name: 'Clotfang',
    stage2Name: 'Veinripper',
    stage3Name: 'Crimsonarch',
    epithet: 'Flayed-Hide Bloodhound',
    element: 'Sanguine',
    archetype: 'Siphon Bruiser',
    stats: { atk: 8, def: 6, spd: 7, spec: 5 },
    strengths: 'Drains Frostbite, Umbral & Verdant foes while healing its own tamer',
    weaknesses: 'Poisoned by Blight blood, purged by Astral & stalked by Umbral',
    signatureMove: 'Arterial Tear',
    attackVerb: 'sinks serrated siphon-fangs into',
    monsterKillVerb: 'bleeds {target} completely dry in seconds',
    trainerKillTwist: 'and lunges straight at {victim} next — apparently your monster\'s blood wasn\'t quite enough for a full meal',
    mechanicId: 'blood_siphon',
    statWeights: { str: 3, dex: 2, int: 0, cha: 0, moralityBias: 'evil' },
    selectionBlurb: 'Clotfang licked a drop of blood off {name}\'s scraped knuckle and pressed its warm crimson snout into {name}\'s palm.',
  },
  {
    id: 'crimsonbat',
    name: 'Veinwing',
    stage2Name: 'Hemoroc',
    stage3Name: 'Nosferawing',
    epithet: 'Sanguine-Lantern Bat',
    element: 'Sanguine',
    archetype: 'Ambush Stalker',
    stats: { atk: 7, def: 4, spd: 9, spec: 6 },
    strengths: 'Razor-fast swoops drain Verdant, Umbral & Frostbite monsters dry',
    weaknesses: 'Contaminated by Blight toxins & blasted out of the sky by Astral beams',
    signatureMove: 'Exsanguinate Swoop',
    attackVerb: 'slices twin carotid-claws across',
    monsterKillVerb: 'drains {target} into a shriveled husk',
    trainerKillTwist: 'before latching onto {victim}\'s neck and draining {vObj} dry like an oversized juice box',
    mechanicId: 'blood_siphon',
    statWeights: { str: 1, dex: 3, int: 1, cha: 1 },
    selectionBlurb: 'Veinwing dropped silently from the sanctuary rafters and folded its velvet wings around {name}\'s forearm.',
  },
  {
    id: 'clotgolem',
    name: 'Hematisk',
    stage2Name: 'Scabnought',
    stage3Name: 'Gorebastion',
    epithet: 'Coagulated Armor-Beast',
    element: 'Sanguine',
    archetype: 'Armored Juggernaut',
    stats: { atk: 7, def: 8, spd: 3, spec: 7 },
    strengths: 'Hardened clot-plates absorb heavy hits and crush Frostbite & Umbral foes',
    weaknesses: 'Slow movement; rots from Blight infection & shattered by Astral rays',
    signatureMove: 'Coagulation Spike',
    attackVerb: 'impales hardened blood-lances through',
    monsterKillVerb: 'skewers {target} on a cage of crimson spikes',
    trainerKillTwist: 'then shoots a hardened blood-javelin straight through {victim}\'s chest before {vSub} can even turn to run',
    mechanicId: 'furnace_hearth',
    statWeights: { str: 3, dex: 0, int: 1, cha: 0, courageBias: 'brave' },
    selectionBlurb: 'Hematisk pulsed with a slow, steady heartbeat that synced itself to {name}\'s breathing.',
  },
  {
    id: 'needlefly',
    name: 'Lancetrix',
    stage2Name: 'Phlebotomaw',
    stage3Name: 'Sanguisere',
    epithet: 'Syringe-Winged Wasp',
    element: 'Sanguine',
    archetype: 'Blight Skirmisher',
    stats: { atk: 6, def: 4, spd: 8, spec: 7 },
    strengths: 'Precision arterial jabs counter Verdant, Frostbite & Umbral targets',
    weaknesses: 'Fragile carapace; poisoned by Blight & crushed by Astral pressure',
    signatureMove: 'Scarlet Syringe',
    attackVerb: 'plunges hollow crimson stingers into',
    monsterKillVerb: 'ruptures and drains {target} empty',
    trainerKillTwist: 'and buzzes cheerfully over to {victim} to perform an entirely unsolicited full-body blood draw',
    mechanicId: 'blood_siphon',
    statWeights: { str: 0, dex: 3, int: 2, cha: 1, moralityBias: 'evil' },
    selectionBlurb: 'Lancetrix buzzed a sharp crimson figure-eight around {name}, waiting with unnerving surgical poise.',
  },

  // =========================================================================
  // 12. TEMPEST (4 species)
  // =========================================================================
  {
    id: 'galeraptor',
    name: 'Shearwing',
    stage2Name: 'Cyclonex',
    stage3Name: 'Hurriclaw',
    epithet: 'Razor-Wind Falcon',
    element: 'Tempest',
    archetype: 'Ambush Stalker',
    stats: { atk: 7, def: 4, spd: 10, spec: 5 },
    strengths: 'Fastest monster in the sanctuary; shreds Pyroclast, Umbral & Abyssal',
    weaknesses: 'Grounded by Volt-Wraith arcs and frozen midair by Frostbite',
    signatureMove: 'Mach-Blade Dive',
    attackVerb: 'slices supersonic pressure-wings through',
    monsterKillVerb: 'decapitates {target} at hurricane speed',
    trainerKillTwist: 'and banks right back around to shear {victim}\'s head clean off before {vSub} can even blink',
    mechanicId: 'apex_command',
    statWeights: { str: 1, dex: 4, int: 1, cha: 1, courageBias: 'brave' },
    selectionBlurb: 'Shearwing shrieked once, snapping the sanctuary banners taut before landing proudly on {name}\'s gauntleted wrist.',
  },
  {
    id: 'vacuummaw',
    name: 'Gaspfiend',
    stage2Name: 'Voidlung',
    stage3Name: 'Baromaw',
    epithet: 'Air-Thief Gargoyle',
    element: 'Tempest',
    archetype: 'Hex Weaver',
    stats: { atk: 5, def: 6, spd: 7, spec: 8 },
    strengths: 'Vacuum bursts snuff Pyroclast fires & scatter Umbral shadows',
    weaknesses: 'Conductive lungs fried by Volt-Wraith & iced solid by Frostbite',
    signatureMove: 'Lung-Collapse Vacuum',
    attackVerb: 'rips the air straight out of',
    monsterKillVerb: 'implodes {target} in a zero-pressure snap',
    trainerKillTwist: 'then inhales all the oxygen around {victim} until {vPos} lungs collapse in terrifying silence',
    mechanicId: 'dread_whisper',
    statWeights: { str: 0, dex: 2, int: 3, cha: 1 },
    selectionBlurb: 'Gaspfiend hushed the wind around {name} into dead calm, offering {name} eerie silence in the noisy hall.',
  },
  {
    id: 'squallram',
    name: 'Squallram',
    stage2Name: 'Galehorn',
    stage3Name: 'Typhoonox',
    epithet: 'Storm-Horned Ram',
    element: 'Tempest',
    archetype: 'Apex Striker',
    stats: { atk: 8, def: 7, spd: 6, spec: 5 },
    strengths: 'Battering wind-charges flatten Pyroclast, Abyssal & Umbral foes',
    weaknesses: 'Shocked through its horns by Volt-Wraith & chilled slow by Frostbite',
    signatureMove: 'Microburst Gore',
    attackVerb: 'slams gale-wreathed horns into',
    monsterKillVerb: 'launches {target} fifty yards into a boulder',
    trainerKillTwist: 'and follows up by punting {victim} forty feet across the clearing into a jagged tree trunk',
    mechanicId: 'apex_command',
    statWeights: { str: 3, dex: 1, int: 0, cha: 2, courageBias: 'brave' },
    selectionBlurb: 'Squallram stamped its hooves in a rolling thunderclap and pressed its storm-curved horns gently to {name}\'s palm.',
  },
  {
    id: 'whirlshrike',
    name: 'Whirlshrike',
    stage2Name: 'Vortexal',
    stage3Name: 'Tempestrix',
    epithet: 'Tornado-Plumed Crane',
    element: 'Tempest',
    archetype: 'Blight Skirmisher',
    stats: { atk: 6, def: 5, spd: 8, spec: 7 },
    strengths: 'Razor-wind vortexes slice Pyroclast, Abyssal & Umbral creatures',
    weaknesses: 'Zapped out of its spin by Volt-Wraith & iced by Frostbite squalls',
    signatureMove: 'Twister Flay',
    attackVerb: 'whips a blade-filled funnel across',
    monsterKillVerb: 'shreds {target} midair in a crimson vortex',
    trainerKillTwist: 'before dropping its spinning debris-vortex right on top of {victim} — zero chance of "whiting out" safely here',
    mechanicId: 'carrion_forager',
    statWeights: { str: 0, dex: 3, int: 1, cha: 2 },
    selectionBlurb: 'Whirlshrike pirouetted in a miniature dust-devil and bowed gracefully before {name}.',
  },
];

export const DARK_MONSTER_CATALOG: DarkMonsterSpecies[] = [
  ...BASE_DARK_MONSTER_CATALOG.map((base): DarkMonsterSpecies => {
    const enrich = BASE_SPECIES_ENRICHMENT[base.id] ?? {
      rarity: 'Common' as MonsterRarity,
      maxStage: 3 as const,
      preferredLocations: ['forest', 'field'] as LocationId[],
      sharedMoveIds: ['tendon_rip', 'throat_clamp'],
    };
    return {
      ...base,
      rarity: enrich.rarity,
      maxStage: enrich.maxStage,
      secondaryElement: enrich.secondaryElement,
      preferredLocations: enrich.preferredLocations,
      preferredWeathers: enrich.preferredWeathers,
      sharedMoveIds: enrich.sharedMoveIds,
      legendaryCondition: enrich.legendaryCondition,
    };
  }),
  ...EXPANSION_MONSTER_SPECIES,
];

const MONSTER_BY_ID: Record<string, DarkMonsterSpecies> = Object.fromEntries(
  DARK_MONSTER_CATALOG.map((m) => [m.id, m])
);

export const LEGENDARY_MONSTERS: DarkMonsterSpecies[] = DARK_MONSTER_CATALOG.filter(
  (m) => m.rarity === 'Legendary'
);

export function getMonsterById(id?: string | null): DarkMonsterSpecies | null {
  if (!id) return null;
  return MONSTER_BY_ID[id] ?? null;
}

export interface MonsterHarvestProfile {
  /** Base Stage-1 raw meat yield in lbs (0 if non-edible: metal, bone, spectral, toxic blight, lava/rock, pure energy). */
  meatLbs: number;
  /** Base Stage-1 harvestable water yield in gallons (0.5 increments; 0 if none). */
  waterGal: number;
  /** True if water comes from clean melted glacial ice or clear potable tree sap; false if untreated aquatic/plant reservoir. */
  waterTreated?: boolean;
  /** Optional short narrative source phrase for water (e.g. "glacial meltwater", "clear bark-sap", "freshwater sac"). */
  waterSource?: string;
  /** Optional short explanation when neither meat nor water can be harvested. */
  inedibleReason?: string;
}

export interface ResolvedMonsterHarvest {
  meatLbs: number;
  waterGal: number;
  waterTreated: boolean;
  waterSource: string;
  inedibleReason: string;
}

/**
 * Tailored meat (lbs) and water (gal) harvest values for every Monster Tamer species.
 * Non-fleshy constructs (Ironclad, Ossuary, living shadow/starlight, molten rock, and toxic Blight)
 * yield 0 meat, while Abyssal, Frostbite, and moisture-storing Verdant species can yield water.
 */
export const MONSTER_HARVEST_PROFILES: Record<string, MonsterHarvestProfile> = {
  // --- PYROCLAST ---
  cinderjaw:   { meatLbs: 9,  waterGal: 0 },
  ashmoth:     { meatLbs: 0,  waterGal: 0, inedibleReason: 'it crumbles into dry soot and glowing ash' },
  slagback:    { meatLbs: 0,  waterGal: 0, inedibleReason: 'its body is solid cooled basalt and molten slag' },
  wickfiend:   { meatLbs: 0,  waterGal: 0, inedibleReason: 'it dissolves into melted tallow and smoke' },
  cinderjack:  { meatLbs: 6,  waterGal: 0 },
  pyrevult:    { meatLbs: 5,  waterGal: 0 },
  magmarok:    { meatLbs: 0,  waterGal: 0, inedibleReason: 'only cracked volcanic rock remains' },
  vulcanrax:   { meatLbs: 0,  waterGal: 0, inedibleReason: 'its body cools into inedible obsidian crust' },
  sootrat:     { meatLbs: 2,  waterGal: 0 },

  // --- ABYSSAL (aquatic flesh + water bladders/reservoirs) ---
  gulperon:    { meatLbs: 11, waterGal: 1.0, waterTreated: false, waterSource: 'water from its swollen gullet-sac' },
  brineveil:   { meatLbs: 0,  waterGal: 1.0, waterTreated: false, waterSource: 'moisture wrung from its translucent jelly-bell' },
  barnaclux:   { meatLbs: 7,  waterGal: 0.5, waterTreated: false, waterSource: 'water pooled inside its shell cavity' },
  mirenip:     { meatLbs: 5,  waterGal: 0.5, waterTreated: false, waterSource: 'water from its gill-pouches' },
  trenchmaw:   { meatLbs: 8,  waterGal: 0.5, waterTreated: false, waterSource: 'water drained from its gill-bladders' },
  kralken:     { meatLbs: 12, waterGal: 1.0, waterTreated: false, waterSource: 'water from its mantle reservoir' },
  pelagorex:   { meatLbs: 18, waterGal: 1.5, waterTreated: false, waterSource: 'water from its deep-sea ballast sacs' },
  abysseidon:  { meatLbs: 20, waterGal: 2.0, waterTreated: false, waterSource: 'water from its tidal bladders' },
  kelpslug:    { meatLbs: 3,  waterGal: 0.5, waterTreated: false, waterSource: 'moisture pressed from its bloated mantle' },

  // --- VOLT-WRAITH ---
  galvanix:    { meatLbs: 6,  waterGal: 0 },
  teslure:     { meatLbs: 0,  waterGal: 0, inedibleReason: 'the electric phantom dissipates into ozone' },
  staticrow:   { meatLbs: 3,  waterGal: 0 },
  faradusk:    { meatLbs: 12, waterGal: 0 },
  sparklynx:   { meatLbs: 7,  waterGal: 0 },
  coilgeist:   { meatLbs: 0,  waterGal: 0, inedibleReason: 'only crackling copper-dust and static remain' },
  fulgurax:    { meatLbs: 10, waterGal: 0 },
  raijenvolt:  { meatLbs: 0,  waterGal: 0, inedibleReason: 'the storm-spirit vanishes in a flash of ionized air' },
  sparkmidge:  { meatLbs: 0,  waterGal: 0, inedibleReason: 'the tiny sparking insect has no usable meat' },

  // --- BLIGHT (diseased, venomous, or rotted—inedible!) ---
  rotmaw:      { meatLbs: 0, waterGal: 0, inedibleReason: 'its putrid flesh is crawling with lethal rot' },
  mycogrim:    { meatLbs: 0, waterGal: 0, inedibleReason: 'its toxic fungal cap would poison anyone who ate it' },
  biletoad:    { meatLbs: 0, waterGal: 0, inedibleReason: 'its caustic bile glands taint the entire carcass' },
  tickwraith:  { meatLbs: 0, waterGal: 0, inedibleReason: 'the bloated plague-husk is too foul and toxic to touch' },
  miretick:    { meatLbs: 0, waterGal: 0, inedibleReason: 'its venomous ichor renders it completely inedible' },
  cankerwyrm:  { meatLbs: 0, waterGal: 0, inedibleReason: 'its corrosive venom ruins every scrap of tissue' },
  blightmare:  { meatLbs: 0, waterGal: 0, inedibleReason: 'black plague-spores make the remains deadly to eat' },
  pestilox:    { meatLbs: 0, waterGal: 0, inedibleReason: 'its blight-soaked body decays into toxic sludge' },
  pustulek:    { meatLbs: 0, waterGal: 0, inedibleReason: 'nothing remains but sizzling neon sludge' },

  // --- IRONCLAD (metal/clockwork constructs—no meat, no water) ---
  rivetjaw:    { meatLbs: 0, waterGal: 0, inedibleReason: 'it is bolted together out of solid riveted iron' },
  shrapneling: { meatLbs: 0, waterGal: 0, inedibleReason: 'only jagged scrap metal scatters across the ground' },
  ironmaiden:  { meatLbs: 0, waterGal: 0, inedibleReason: 'the hollow iron shell holds nothing edible' },
  clockhound:  { meatLbs: 0, waterGal: 0, inedibleReason: 'its body is pure brass gears and coiled springs' },
  anvilram:    { meatLbs: 0, waterGal: 0, inedibleReason: 'it is forged from solid tempered steel' },
  gearwasp:    { meatLbs: 0, waterGal: 0, inedibleReason: 'only snapped clockwork wings and cogs remain' },
  bastionox:   { meatLbs: 0, waterGal: 0, inedibleReason: 'its siege-plate frame contains no flesh' },
  ferrocoloss: { meatLbs: 0, waterGal: 0, inedibleReason: 'the colossal iron construct yields no food or water' },
  nailmite:    { meatLbs: 0, waterGal: 0, inedibleReason: 'it is nothing but a fistful of sharp iron nails' },

  // --- OSSUARY (animated bone/skeletons—no meat, no water) ---
  marrowpup:   { meatLbs: 0, waterGal: 0, inedibleReason: 'it collapses into dry, meatless bones' },
  skullmoth:   { meatLbs: 0, waterGal: 0, inedibleReason: 'only brittle bone-plates and dust remain' },
  knuckleox:   { meatLbs: 0, waterGal: 0, inedibleReason: 'it shatters into a heap of bleached ribs and knuckles' },
  spineweaver: { meatLbs: 0, waterGal: 0, inedibleReason: 'its skeletal vertebrae hold no edible flesh' },
  graveshark:  { meatLbs: 0, waterGal: 0, inedibleReason: 'it breaks apart into pale ivory cartilage and teeth' },
  ossuviper:   { meatLbs: 0, waterGal: 0, inedibleReason: 'only a rattling coil of bare spine remains' },
  sepulchrex:  { meatLbs: 0, waterGal: 0, inedibleReason: 'the ancient bone-crusher has no flesh left on its frame' },
  mortuon:     { meatLbs: 0, waterGal: 0, inedibleReason: 'the skeletal titan crumbles into dry bone-dust' },
  knucklerat:  { meatLbs: 0, waterGal: 0, inedibleReason: 'it is little more than animated knuckles and skull' },

  // --- FROSTBITE (cold-climate game + clean glacial ice meltwater!) ---
  rimewolf:    { meatLbs: 10, waterGal: 0.5, waterTreated: true, waterSource: 'clean meltwater from its thick rime-frost coat' },
  hailwisp:    { meatLbs: 0,  waterGal: 1.5, waterTreated: true, waterSource: 'pure glacial meltwater as its ice-core thaws' },
  tuskglace:   { meatLbs: 16, waterGal: 1.0, waterTreated: true, waterSource: 'clean meltwater chipped from its glacial armor' },
  iciclem:     { meatLbs: 4,  waterGal: 0.5, waterTreated: true, waterSource: 'clean meltwater from its shattered icicle crest' },
  sleethare:   { meatLbs: 4,  waterGal: 0.5, waterTreated: true, waterSource: 'clean meltwater from its frosted fur' },
  cryoscarab:  { meatLbs: 2,  waterGal: 1.0, waterTreated: true, waterSource: 'pure meltwater from its crystalline ice carapace' },
  wendiglace:  { meatLbs: 12, waterGal: 1.0, waterTreated: true, waterSource: 'clean meltwater from its frozen antler-crust' },
  borealith:   { meatLbs: 0,  waterGal: 2.0, waterTreated: true, waterSource: 'pure glacial meltwater from its shattered crystal core' },
  sleetshrew:  { meatLbs: 2,  waterGal: 0.5, waterTreated: true, waterSource: 'clean snowmelt from its icy pelt' },

  // --- VERDANT (forest beasts + moisture/sap-bearing plant monsters!) ---
  briarfang:    { meatLbs: 7,  waterGal: 0 },
  pitchermaw:   { meatLbs: 0,  waterGal: 1.5, waterTreated: false, waterSource: 'rainwater collected inside its giant pitcher-cup' },
  gallwood:     { meatLbs: 0,  waterGal: 1.0, waterTreated: true,  waterSource: 'clear potable sap tapped from its split trunk' },
  needleburr:   { meatLbs: 3,  waterGal: 0 },
  stranglelynx: { meatLbs: 8,  waterGal: 0 },
  thornstag:    { meatLbs: 15, waterGal: 0.5, waterTreated: true,  waterSource: 'sweet dew-sap from its blooming antler-boughs' },
  dendromaw:    { meatLbs: 0,  waterGal: 1.5, waterTreated: true,  waterSource: 'fresh sap drained from its mossy hardwood heart' },
  sylvanox:     { meatLbs: 16, waterGal: 1.5, waterTreated: true,  waterSource: 'pure spring-sap from its verdant crest' },
  burrtoad:     { meatLbs: 3,  waterGal: 0.5, waterTreated: false, waterSource: 'stored dew-water from its throat sac' },

  // --- UMBRAL (shadow spirits = 0; tangible night-beasts = lean meat) ---
  gloomkit:     { meatLbs: 0, waterGal: 0, inedibleReason: 'its shadowy form evaporates into cold mist' },
  inkwretch:    { meatLbs: 0, waterGal: 0, inedibleReason: 'it melts into an inedible puddle of black ink' },
  bellshade:    { meatLbs: 0, waterGal: 0, inedibleReason: 'the phantom toll-spirit fades to nothing' },
  grinmoth:     { meatLbs: 0, waterGal: 0, inedibleReason: 'its hollow shadow-wings dissolve into dark dust' },
  duskjackal:   { meatLbs: 6, waterGal: 0 },
  noctowl:      { meatLbs: 4, waterGal: 0 },
  nightreaver:  { meatLbs: 0, waterGal: 0, inedibleReason: 'the living nightmare unravels into thin darkness' },
  eclipsophage: { meatLbs: 0, waterGal: 0, inedibleReason: 'the eclipse entity leaves no physical flesh behind' },
  duskling:     { meatLbs: 2, waterGal: 0 },

  // --- ASTRAL (light/stone/gravity spirits = 0; physical astral beasts = modest meat) ---
  oculith:    { meatLbs: 0, waterGal: 0, inedibleReason: 'only inert carved stone fragments remain' },
  vesperfox:  { meatLbs: 5, waterGal: 0 },
  gravimoth:  { meatLbs: 0, waterGal: 0, inedibleReason: 'its crystalline prism fractures into stardust' },
  cometsnake: { meatLbs: 5, waterGal: 0 },
  prismwisp:  { meatLbs: 0, waterGal: 0, inedibleReason: 'the prism of starlight fades into empty air' },
  nebuleel:   { meatLbs: 6, waterGal: 0 },
  quasarion:  { meatLbs: 0, waterGal: 0, inedibleReason: 'its solar plasma dissipates without leaving flesh' },
  aetherion:  { meatLbs: 0, waterGal: 0, inedibleReason: 'the astral titan dissolves into shimmering starlight' },
  starlouse:  { meatLbs: 0, waterGal: 0, inedibleReason: 'the tiny glowing carapace holds no usable meat' },

  // --- SANGUINE (fleshy crimson predators = meat; blood golems & tiny insects = 0) ---
  leechhound:   { meatLbs: 6,  waterGal: 0 },
  crimsonbat:   { meatLbs: 3,  waterGal: 0 },
  clotgolem:    { meatLbs: 0,  waterGal: 0, inedibleReason: 'the congealed blood-construct collapses into clotted ooze' },
  needlefly:    { meatLbs: 0,  waterGal: 0, inedibleReason: 'the fragile blood-gnat yields no meat' },
  veinlynx:     { meatLbs: 7,  waterGal: 0 },
  hemoraptor:   { meatLbs: 9,  waterGal: 0 },
  carminefiend: { meatLbs: 11, waterGal: 0 },
  sanguinarch:  { meatLbs: 0,  waterGal: 0, inedibleReason: 'the crimson phantom disperses into red mist' },
  clotmoth:     { meatLbs: 0,  waterGal: 0, inedibleReason: 'the papery moth has no edible meat' },

  // --- TEMPEST (wind beasts & birds = lean game meat; vortex spirits & tiny fleas = 0) ---
  galeraptor:  { meatLbs: 6,  waterGal: 0 },
  vacuummaw:   { meatLbs: 0,  waterGal: 0, inedibleReason: 'the hollow wind-vortex collapses into a silent breeze' },
  squallram:   { meatLbs: 14, waterGal: 0 },
  whirlshrike: { meatLbs: 3,  waterGal: 0 },
  gustviper:   { meatLbs: 4,  waterGal: 0 },
  cyclohawk:   { meatLbs: 5,  waterGal: 0 },
  typhoonix:   { meatLbs: 9,  waterGal: 0 },
  zephyrodon:  { meatLbs: 18, waterGal: 0 },
  gustflea:    { meatLbs: 0,  waterGal: 0, inedibleReason: 'the tiny wind-flea is far too small to butcher' },
};

export function getMonsterHarvestYield(speciesId: string, stage: number = 1): ResolvedMonsterHarvest {
  const profile = MONSTER_HARVEST_PROFILES[speciesId];
  if (!profile) {
    return {
      meatLbs: 0,
      waterGal: 0,
      waterTreated: false,
      waterSource: 'water',
      inedibleReason: 'nothing edible remains',
    };
  }
  const stageMult = stage >= 3 ? 1.65 : stage === 2 ? 1.3 : 1.0;
  const meatLbs = profile.meatLbs > 0 ? Math.max(1, Math.round(profile.meatLbs * stageMult)) : 0;
  // Round water to nearest 0.5 gallon increment, capped at 2.0 gal
  const rawWater = profile.waterGal > 0 ? Math.min(2.0, profile.waterGal * (stage >= 3 ? 1.5 : stage === 2 ? 1.25 : 1.0)) : 0;
  const waterGal = rawWater > 0 ? Math.max(0.5, Math.round(rawWater * 2) / 2) : 0;
  return {
    meatLbs,
    waterGal,
    waterTreated: Boolean(profile.waterTreated),
    waterSource: profile.waterSource ?? 'water',
    inedibleReason: profile.inedibleReason ?? 'nothing edible remains',
  };
}

export function getMonsterStageName(species: DarkMonsterSpecies, stage: number): string {
  const clamped = Math.min(species.maxStage, Math.max(1, stage));
  if (clamped >= 3) return species.stage3Name;
  if (clamped === 2) return species.stage2Name;
  return species.name;
}

export function getMonsterStageLabel(stage: number, maxStage: number = 3): string {
  if (maxStage <= 1) return 'Single-Form';
  if (stage >= 3) return 'Stage 3 Final';
  if (stage === 2) return maxStage === 2 ? 'Stage 2 Final' : 'Stage 2 Evolved';
  return 'Stage 1 Base';
}

export function getEvolutionLineLabel(species: DarkMonsterSpecies): string {
  if (species.maxStage <= 1) {
    return `${species.name} (No Evolution)`;
  }
  if (species.maxStage === 2) {
    return `${species.name} → ${species.stage2Name}`;
  }
  return `${species.name} → ${species.stage2Name} → ${species.stage3Name}`;
}

export function getElementMatchup(
  attackerEl: MonsterElement,
  defenderEl: MonsterElement
): 'super_effective' | 'resisted' | 'neutral' {
  if (ELEMENT_SUPER_EFFECTIVE[attackerEl]?.includes(defenderEl)) {
    return 'super_effective';
  }
  if (ELEMENT_SUPER_EFFECTIVE[defenderEl]?.includes(attackerEl)) {
    return 'resisted';
  }
  return 'neutral';
}

/**
 * Dual-type matchup evaluation: checks attacker's primary & secondary elements
 * against defender's primary & secondary elements, returning a net effectiveness multiplier.
 */
export function getDualElementMatchup(
  atkPrimary: MonsterElement,
  atkSecondary: MonsterElement | undefined,
  defPrimary: MonsterElement,
  defSecondary: MonsterElement | undefined
): {
  multiplier: number;
  label: 'super_effective' | 'resisted' | 'neutral';
  bestAttackElement: MonsterElement;
} {
  const atkTypes: MonsterElement[] = atkSecondary ? [atkPrimary, atkSecondary] : [atkPrimary];
  const defTypes: MonsterElement[] = defSecondary ? [defPrimary, defSecondary] : [defPrimary];

  let bestMult = 0;
  let bestEl: MonsterElement = atkPrimary;

  for (const aEl of atkTypes) {
    let mult = 1.0;
    for (const dEl of defTypes) {
      const m = getElementMatchup(aEl, dEl);
      if (m === 'super_effective') mult *= 1.32;
      else if (m === 'resisted') mult *= 0.78;
    }
    if (mult > bestMult) {
      bestMult = mult;
      bestEl = aEl;
    }
  }

  const label: 'super_effective' | 'resisted' | 'neutral' =
    bestMult >= 1.18 ? 'super_effective' : bestMult <= 0.88 ? 'resisted' : 'neutral';
  return { multiplier: bestMult, label, bestAttackElement: bestEl };
}

/**
 * Tribute Stat & Trait Affinity for commanding/training a monster's element(s).
 * Tributes whose stats/morality/courage align with an element train faster, maintain
 * higher loyalty, and get a real command bonus in battle.
 */
export function getTributeElementAffinity(
  tribute: Pick<TributeState, 'str' | 'dex' | 'int' | 'cha' | 'morality' | 'courage'>,
  primary: MonsterElement,
  secondary?: MonsterElement
): {
  score: number; // -2 .. +6
  combatBonus: number;
  xpMultiplier: number;
  loyaltyBonus: number;
  tierLabel: 'Master Affinity' | 'Strong Affinity' | 'Neutral' | 'Clashing';
} {
  const evalOne = (el: MonsterElement): number => {
    const aff = ELEMENT_TRIBUTE_AFFINITIES[el];
    let s = 0;
    for (const statKey of aff.favoredStats) {
      const val = tribute[statKey];
      // Stats are 0..4 in setup (or scaled up in some variants); handle both 0..4 and 0..10 gracefully
      const highThresh = val > 4 ? 7 : 3;
      const midThresh = val > 4 ? 5 : 2;
      if (val >= highThresh) s += 1.6;
      else if (val >= midThresh) s += 0.6;
      else s -= 0.4;
    }
    if (aff.favoredMorality) {
      if (tribute.morality === aff.favoredMorality) s += 1.4;
      else if (
        (aff.favoredMorality === 'good' && tribute.morality === 'evil') ||
        (aff.favoredMorality === 'evil' && tribute.morality === 'good')
      ) {
        s -= 0.9;
      }
    }
    if (aff.favoredCourage) {
      if (tribute.courage === aff.favoredCourage) s += 1.1;
      else if (aff.favoredCourage === 'brave' && tribute.courage === 'cowardly') {
        s -= 0.7;
      }
    }
    return s;
  };

  const score = secondary ? Math.max(evalOne(primary), evalOne(secondary) * 0.9) : evalOne(primary);
  const clamped = Math.max(-2, Math.min(5.5, score));
  const tierLabel =
    clamped >= 3.2
      ? 'Master Affinity'
      : clamped >= 1.5
      ? 'Strong Affinity'
      : clamped <= -0.5
      ? 'Clashing'
      : 'Neutral';

  return {
    score: clamped,
    combatBonus: clamped >= 3.2 ? 1.5 : clamped >= 1.5 ? 0.75 : clamped <= -0.5 ? -0.6 : 0,
    xpMultiplier: clamped >= 3.2 ? 1.28 : clamped >= 1.5 ? 1.14 : clamped <= -0.5 ? 0.88 : 1.0,
    loyaltyBonus: clamped >= 3.2 ? 14 : clamped >= 1.5 ? 7 : clamped <= -0.5 ? -10 : 0,
    tierLabel,
  };
}

/**
 * Elemental Weather Resonance bonus: matching weather empowers specific monster types.
 */
export function getWeatherElementResonance(
  weather: WeatherType | undefined,
  primary: MonsterElement,
  secondary?: MonsterElement
): { bonus: number; note: string | null } {
  if (!weather || weather === 'clear') return { bonus: 0, note: null };
  const types: MonsterElement[] = secondary ? [primary, secondary] : [primary];
  const has = (el: MonsterElement) => types.includes(el);

  if (weather === 'thunderstorm') {
    if (has('Volt-Wraith') || has('Tempest') || has('Abyssal')) {
      return { bonus: 1.4, note: 'supercharged by the thunderstorm' };
    }
    if (has('Pyroclast')) return { bonus: -0.7, note: 'dampened by the storm' };
  } else if (weather === 'rain') {
    if (has('Abyssal') || has('Verdant') || has('Blight')) {
      return { bonus: 1.1, note: 'empowered by the downpour' };
    }
    if (has('Pyroclast')) return { bonus: -0.8, note: 'hissing weakly in the rain' };
  } else if (weather === 'heatwave') {
    if (has('Pyroclast') || has('Astral')) {
      return { bonus: 1.4, note: 'blazing in the scorching heatwave' };
    }
    if (has('Frostbite')) return { bonus: -1.0, note: 'melting in the heatwave' };
  } else if (weather === 'freezing') {
    if (has('Frostbite') || has('Ossuary')) {
      return { bonus: 1.4, note: 'empowered by the freezing cold' };
    }
    if (has('Verdant') || has('Blight')) return { bonus: -0.8, note: 'sluggish in the frost' };
  } else if (weather === 'fog') {
    if (has('Umbral') || has('Blight') || has('Ossuary')) {
      return { bonus: 1.2, note: 'cloaked in the eerie fog' };
    }
  } else if (weather === 'blood_moon') {
    if (has('Sanguine') || has('Umbral') || has('Astral')) {
      return { bonus: 1.7, note: 'frenzied beneath the Blood Moon' };
    }
  }
  return { bonus: 0, note: null };
}

/**
 * Sector Habitat Resonance bonus: fighting in a preferred territory gives a home-turf edge.
 */
export function getSectorElementResonance(
  location: LocationId | undefined,
  species: DarkMonsterSpecies
): number {
  if (!location) return 0;
  return species.preferredLocations.includes(location) ? 0.7 : 0;
}

/**
 * Returns the full learnable move pool for a species (elemental + shared + unique signature).
 */
export function getSpeciesMovePool(species: DarkMonsterSpecies): MonsterMoveDef[] {
  const primaryPool = ELEMENT_MOVE_POOLS[species.element] ?? [];
  const secondaryPool = species.secondaryElement
    ? (ELEMENT_MOVE_POOLS[species.secondaryElement] ?? []).slice(0, 2)
    : [];
  const sharedPool = species.sharedMoveIds
    .map((id) => SHARED_MOVE_POOL[id])
    .filter((m): m is MonsterMoveDef => Boolean(m));
  const uniqueMove: MonsterMoveDef = {
    id: `sig_${species.id}`,
    name: species.signatureMove,
    scope: 'unique',
    element: species.element,
    power: species.rarity === 'Legendary' ? 10 : species.rarity === 'Apex' ? 9 : 8,
    minLevel: species.rarity === 'Legendary' || species.rarity === 'Apex' ? 1 : 4,
    verb: species.attackVerb,
  };
  return [...primaryPool, ...secondaryPool, ...sharedPool, uniqueMove];
}

/**
 * Resolves the aligned MonsterElement for any move name (or null if it is a universal any-type move).
 */
export function getMoveElementByName(
  moveName: string,
  speciesId?: string | null
): MonsterElement | null {
  const sp = speciesId ? getMonsterById(speciesId) : null;
  if (sp) {
    if (sp.signatureMove === moveName) return sp.element;
    const found = getSpeciesMovePool(sp).find((m) => m.name === moveName);
    if (found) return found.element ?? null;
  }
  for (const el of MONSTER_ELEMENTS) {
    const hit = ELEMENT_MOVE_POOLS[el]?.find((m) => m.name === moveName);
    if (hit) return el;
  }
  for (const m of Object.values(SHARED_MOVE_POOL)) {
    if (m.name === moveName) return m.element ?? null;
  }
  const sigOwner = DARK_MONSTER_CATALOG.find((s) => s.signatureMove === moveName);
  return sigOwner ? sigOwner.element : null;
}

/**
 * Initial known moves when a monster is bonded or captured at a given level & stage.
 */
export function getInitialMovesForSpecies(
  species: DarkMonsterSpecies,
  level: number,
  stage: number
): string[] {
  const pool = getSpeciesMovePool(species);
  const eligible = pool.filter((m) => m.minLevel <= level || (m.scope === 'unique' && stage >= 2));
  // Always ensure at least the tier-1 elemental move + shared or signature move
  const picked: string[] = [];
  const pushUnique = (name: string) => {
    if (!picked.includes(name)) picked.push(name);
  };
  if (species.rarity === 'Legendary' || species.rarity === 'Apex' || stage >= 2) {
    pushUnique(species.signatureMove);
  }
  const sorted = [...eligible].sort((a, b) => b.power - a.power);
  for (const m of sorted) {
    if (picked.length >= 4) break;
    pushUnique(m.name);
  }
  if (picked.length === 0 && pool.length > 0) {
    pushUnique(pool[0].name);
  }
  if (picked.length < 2 && species.sharedMoveIds.length > 0) {
    const sh = SHARED_MOVE_POOL[species.sharedMoveIds[0]];
    if (sh) pushUnique(sh.name);
  }
  return picked.slice(0, 4);
}

/**
 * Computes any newly learned moves after leveling up or evolving, updating the 4-move list.
 */
export function learnNewMovesForMonster(
  species: DarkMonsterSpecies,
  newLevel: number,
  newStage: number,
  currentMoves: string[]
): { moves: string[]; newlyLearned: string[] } {
  const pool = getSpeciesMovePool(species);
  const moves = [...currentMoves];
  const newlyLearned: string[] = [];

  const unlocked = pool.filter((m) => {
    if (moves.includes(m.name)) return false;
    if (m.scope === 'unique') {
      return newStage >= 2 || newLevel >= m.minLevel;
    }
    return newLevel >= m.minLevel;
  });

  // Prioritize unique signature move, then highest power newly unlocked move
  unlocked.sort((a, b) => {
    if (a.scope === 'unique' && b.scope !== 'unique') return -1;
    if (b.scope === 'unique' && a.scope !== 'unique') return 1;
    return b.power - a.power;
  });

  for (const move of unlocked) {
    if (moves.length < 4) {
      moves.push(move.name);
      newlyLearned.push(move.name);
    } else {
      // Replace weakest non-signature move if new move is stronger
      let weakestIdx = -1;
      let weakestPower = move.power;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i] === species.signatureMove) continue;
        const found = pool.find((p) => p.name === moves[i]);
        const pwr = found?.power ?? 4;
        if (pwr < weakestPower) {
          weakestPower = pwr;
          weakestIdx = i;
        }
      }
      if (weakestIdx >= 0) {
        moves[weakestIdx] = move.name;
        newlyLearned.push(move.name);
      }
    }
    if (newlyLearned.length >= 1) break; // Learn at most 1 new move per milestone for crisp logs
  }

  return { moves, newlyLearned };
}

export function pickStarterMonsterForTribute(
  tribute: TributeState,
  usedIds: Set<string>,
  rng: () => number
): { species: DarkMonsterSpecies; reason: string } {
  // Starters come exclusively from Common & Uncommon species (Rare/Apex/Legendary must be hunted in the wild!)
  const starterPool = DARK_MONSTER_CATALOG.filter(
    (m) => m.rarity === 'Common' || m.rarity === 'Uncommon'
  );

  const scored = starterPool.map((m) => {
    let score = 4.0;
    const aff = getTributeElementAffinity(tribute, m.element, m.secondaryElement);
    score += aff.score * 1.15;
    score += (tribute.str - 2) * m.statWeights.str * 0.75;
    score += (tribute.dex - 2) * m.statWeights.dex * 0.75;
    score += (tribute.int - 2) * m.statWeights.int * 0.75;
    score += (tribute.cha - 2) * m.statWeights.cha * 0.75;

    if (m.statWeights.moralityBias && tribute.morality === m.statWeights.moralityBias) {
      score += 2.8;
    }
    if (m.statWeights.courageBias && tribute.courage === m.statWeights.courageBias) {
      score += 2.2;
    }
    if (!usedIds.has(m.id)) {
      score += 4.5;
    } else {
      score *= 0.28;
    }

    const jitter = rng() * 6.0;
    return { species: m, total: Math.max(0.5, score) + jitter, aff };
  });

  scored.sort((a, b) => b.total - a.total);
  const topPool = scored.slice(0, Math.min(5, scored.length));
  const sum = topPool.reduce((acc, item) => acc + item.total, 0);
  let roll = rng() * sum;
  let pickedEntry = topPool[0];
  for (const cand of topPool) {
    roll -= cand.total;
    if (roll <= 0) {
      pickedEntry = cand;
      break;
    }
  }
  const picked = pickedEntry.species;

  const reasons: string[] = [];
  const topStat = (
    [
      { key: 'STR', val: tribute.str, w: picked.statWeights.str },
      { key: 'DEX', val: tribute.dex, w: picked.statWeights.dex },
      { key: 'INT', val: tribute.int, w: picked.statWeights.int },
      { key: 'CHA', val: tribute.cha, w: picked.statWeights.cha },
    ] as const
  )
    .filter((s) => s.w >= 2 && s.val >= 3)
    .sort((a, b) => b.val * b.w - a.val * a.w)[0];

  if (topStat) {
    reasons.push(`high ${topStat.key} (${topStat.val})`);
  }
  if (pickedEntry.aff.tierLabel === 'Master Affinity' || pickedEntry.aff.tierLabel === 'Strong Affinity') {
    reasons.push(`${picked.element} affinity`);
  }
  if (picked.statWeights.moralityBias && tribute.morality === picked.statWeights.moralityBias) {
    reasons.push(`${tribute.morality} alignment`);
  }
  if (picked.statWeights.courageBias && tribute.courage === picked.statWeights.courageBias) {
    reasons.push(`${tribute.courage} temperament`);
  }

  const reason =
    reasons.length > 0
      ? `drawn to ${tribute.name}'s ${reasons.join(' & ')}`
      : `instinctively resonated with ${tribute.name}'s arena aura`;

  return { species: picked, reason };
}

/**
 * Returns the tribute's active lead dark monster species + current display name + stage + level.
 */
export function getTributeMonsterContext(t: TributeState): {
  species: DarkMonsterSpecies | null;
  displayName: string;
  stage: number;
  level: number;
  element: MonsterElement | null;
  secondaryElement?: MonsterElement;
  mechanic: MonsterMechanicDef | null;
  partyAliveCount: number;
  partyTotalCount: number;
  corrupted: boolean;
  loyalty: number;
} {
  const bs = t.biomeState;
  const party = bs?.monsterParty;
  if (party && party.length > 0) {
    const lead = party.find((m) => m.alive) ?? party[0];
    const species = getMonsterById(lead.speciesId);
    const aliveCount = party.filter((m) => m.alive).length;
    if (species) {
      return {
        species,
        displayName: getMonsterStageName(species, lead.stage),
        stage: lead.stage,
        level: lead.level,
        element: species.element,
        secondaryElement: species.secondaryElement,
        mechanic: MONSTER_MECHANICS[species.mechanicId],
        partyAliveCount: aliveCount,
        partyTotalCount: party.length,
        corrupted: Boolean(lead.corrupted),
        loyalty: lead.loyalty,
      };
    }
  }

  const stage = bs?.partnerStage ?? 1;
  const species = getMonsterById(bs?.partnerMonsterId);
  if (species) {
    return {
      species,
      displayName: getMonsterStageName(species, stage),
      stage,
      level: 1,
      element: species.element,
      secondaryElement: species.secondaryElement,
      mechanic: MONSTER_MECHANICS[species.mechanicId],
      partyAliveCount: 1,
      partyTotalCount: 1,
      corrupted: false,
      loyalty: 80,
    };
  }
  return {
    species: null,
    displayName: bs?.partnerMonster ?? 'Wild Companion',
    stage,
    level: 1,
    element: null,
    mechanic: null,
    partyAliveCount: 0,
    partyTotalCount: 0,
    corrupted: false,
    loyalty: 75,
  };
}

/**
 * Monster-driven combat rating for a single tribute's standing party in Monster-Tamer Wilderness.
 * Factors lead + backup squad depth, species rarity, level (1..20), evolution stage,
 * tribute element affinity, Blood Badges, Shadow Mutagen corruption, weather & sector resonance.
 */
export function getMonsterCombatRating(
  t: TributeState,
  weather?: WeatherType
): number {
  const ctx = getTributeMonsterContext(t);
  if (!ctx.species) return 0;

  const party = t.biomeState?.monsterParty;
  const standing = party && party.length > 0 ? party.filter((m) => m.alive) : [];

  const calcOne = (
    species: DarkMonsterSpecies,
    stage: number,
    level: number,
    corrupted: boolean,
    loyalty: number
  ): number => {
    const { atk, def, spd, spec } = species.stats;
    const rarityMult = RARITY_POWER_MULTIPLIER[species.rarity] ?? 1.0;
    const stageBonus = stage >= 3 ? 3.8 : stage === 2 ? 1.9 : 0;
    const levelBonus = (Math.max(1, level) - 1) * 0.42;
    const statAvg = (atk * 0.34 + spec * 0.30 + def * 0.20 + spd * 0.16) * rarityMult;
    const aff = getTributeElementAffinity(t, species.element, species.secondaryElement);
    const weatherRes = getWeatherElementResonance(weather, species.element, species.secondaryElement);
    const sectorRes = getSectorElementResonance(t.location, species);
    const corruptBonus = corrupted ? 1.85 : 0;
    const loyaltyPenalty = loyalty < 35 ? -1.4 : loyalty < 55 ? -0.5 : 0;
    let passiveBonus = 0;
    if (species.mechanicId === 'chitin_aegis') passiveBonus += 0.9;
    if (species.mechanicId === 'volt_overcharge') passiveBonus += 0.8;
    if (species.mechanicId === 'predator_cloak') passiveBonus += 0.7;
    if (species.mechanicId === 'apex_command') passiveBonus += 0.9;
    return Math.max(
      1,
      statAvg * 0.82 +
        stageBonus +
        levelBonus +
        aff.combatBonus +
        weatherRes.bonus +
        sectorRes +
        corruptBonus +
        loyaltyPenalty +
        passiveBonus
    );
  };

  const leadPower = calcOne(ctx.species, ctx.stage, ctx.level, ctx.corrupted, ctx.loyalty);
  // Squad depth: each additional standing monster adds meaningful staying power (up to 6 monsters!)
  let backupPower = 0;
  if (standing.length > 1) {
    for (let i = 1; i < standing.length; i++) {
      const sp = getMonsterById(standing[i].speciesId);
      if (!sp) continue;
      backupPower += calcOne(sp, standing[i].stage, standing[i].level, Boolean(standing[i].corrupted), standing[i].loyalty) * 0.36;
    }
  }
  const badgeBonus = (t.biomeState?.bloodBadges?.length ?? 0) * 0.85;
  const tamerCommand = t.int * 0.25 + t.cha * 0.2;
  return leadPower + backupPower + badgeBonus + tamerCommand;
}

/**
 * Head-to-head Monster-vs-Monster matchup bonus (dual-type effectiveness + stat edge).
 */
export function getMonsterMatchupBonus(attacker: TributeState, defender: TributeState): number {
  const aCtx = getTributeMonsterContext(attacker);
  const dCtx = getTributeMonsterContext(defender);
  if (!aCtx.species || !dCtx.species) return 0;

  let bonus = 0;
  const matchup = getDualElementMatchup(
    aCtx.species.element,
    aCtx.species.secondaryElement,
    dCtx.species.element,
    dCtx.species.secondaryElement
  );
  if (matchup.multiplier >= 1.5) {
    bonus += 3.6; // Double super-effective against dual-type!
  } else if (matchup.label === 'super_effective') {
    bonus += 2.4;
  } else if (matchup.multiplier <= 0.65) {
    bonus -= 2.5;
  } else if (matchup.label === 'resisted') {
    bonus -= 1.6;
  }

  if (aCtx.species.stats.spd >= dCtx.species.stats.spd + 3) {
    bonus += 0.7;
  }
  if (aCtx.species.stats.spec >= 8 && dCtx.species.stats.def <= 5) {
    bonus += 0.6;
  }
  return bonus;
}

function getPronouns(t: TributeState): { sub: string; obj: string; pos: string } {
  if (t.pronouns === 'he/him') return { sub: 'he', obj: 'him', pos: 'his' };
  if (t.pronouns === 'she/her') return { sub: 'she', obj: 'her', pos: 'her' };
  return { sub: 'they', obj: 'them', pos: 'their' };
}

function formatTwist(template: string, victim: TributeState): string {
  const vp = getPronouns(victim);
  return template
    .replace(/\{victim\}/g, victim.name)
    .replace(/\{vSub\}/g, vp.sub)
    .replace(/\{vObj\}/g, vp.obj)
    .replace(/\{vPos\}/g, vp.pos);
}

// ============================================================================
// PER-ELEMENT / ATTACK-TYPE COMBAT MESSAGE BANKS (ALL 12 ELEMENTS)
// Every monster attack type has distinct monster-downing, trainer-kill & wound text!
// ============================================================================
interface ElementCombatTemplates {
  monsterDowned: string[];
  trainerKill: string[];
  wound: string[];
  woundType: string;
  isBlunt: boolean;
}

const ELEMENT_COMBAT_TEMPLATES: Record<MonsterElement, ElementCombatTemplates> = {
  Pyroclast: {
    monsterDowned: [
      '{aOwner}\'s {aMon} erupts with {move}{eff} and blasts {dOwner}\'s {dMon} in a torrent of white-hot slag, dropping {dMon} in a smoking heap!',
      '{aOwner}\'s {aMon} unleashes {move}{eff}, scorching clean through {dOwner}\'s {dMon}\'s guard until {dMon} collapses charred and motionless!',
      'Blazing embers flare as {aOwner}\'s {aMon} slams {move}{eff} into {dOwner}\'s {dMon}, roasting {dMon} out of the fight in a cloud of ash!',
    ],
    trainerKill: [
      'With {victim}\'s last beast charred to ash by {move}, {aOwner}\'s {aMon} turns its glowing furnace-jaws on {victim} and incinerates {vObj} where {vSub} stands!',
      '{aOwner}\'s {aMon} finishes {victim}\'s last {dMon} in a blinding volcanic burst of {move}—then engulfs the defenseless {victim} in molten slag!',
    ],
    wound: [
      '{aOwner}\'s {aMon} fires {move}{eff} into {victim}\'s {dMon}; stray molten cinders spray across {victim}\'s {bodyPart}, blistering flesh to the bone!',
      'Searing slag from {aOwner}\'s {aMon}\'s {move}{eff} splashes past {victim}\'s {dMon} and scorches a deep burn across {victim}\'s {bodyPart}!',
    ],
    woundType: 'volcanic slag burn',
    isBlunt: false,
  },
  Abyssal: {
    monsterDowned: [
      '{aOwner}\'s {aMon} unleashes {move}{eff}, battering {dOwner}\'s {dMon} under crushing trench-water pressure until {dMon} goes limp in a pool of dark brine!',
      '{aOwner}\'s {aMon} drags {dOwner}\'s {dMon} into a choking surge of {move}{eff}, drowning {dMon}\'s resistance and slamming it down for the count!',
      'A scalding geyser of black ocean brine from {aOwner}\'s {aMon}\'s {move}{eff} folds {dOwner}\'s {dMon} backward and knocks {dMon} cold!',
    ],
    trainerKill: [
      'After crushing {victim}\'s final {dMon} beneath {move}, {aOwner}\'s {aMon} drags {victim} into a choking black undertow and drowns {vObj} on dry ground!',
      '{aOwner}\'s {aMon} swamps {victim}\'s last {dMon} with {move}, then whips a pressurized jet of trench-brine straight through {victim}\'s chest!',
    ],
    wound: [
      '{aOwner}\'s {aMon} blasts {move}{eff} against {victim}\'s {dMon}, and the high-pressure brine shockwave tears open {victim}\'s {bodyPart}!',
      'Crushing abyssal spray from {aOwner}\'s {aMon}\'s {move}{eff} slips past {victim}\'s {dMon} and batters {victim}\'s {bodyPart} raw!',
    ],
    woundType: 'high-pressure brine laceration',
    isBlunt: true,
  },
  'Volt-Wraith': {
    monsterDowned: [
      '{aOwner}\'s {aMon} discharges {move}{eff}, coursing blinding blue lightning through {dOwner}\'s {dMon} until {dMon} spasms and crashes down smoking!',
      'Crackling arc-coils snap as {aOwner}\'s {aMon} strikes {dOwner}\'s {dMon} with {move}{eff}, short-circuiting {dMon}\'s nerves and dropping it flat!',
      '{aOwner}\'s {aMon} zips behind {dOwner}\'s {dMon} in a flash of phantom voltage, detonating {move}{eff} and knocking {dMon} out cold!',
    ],
    trainerKill: [
      'With {victim}\'s last {dMon} fried lifeless by {move}, {aOwner}\'s {aMon} arcs a roaring pillar of phantom voltage straight through {victim}\'s heart!',
      '{aOwner}\'s {aMon} electrocutes {victim}\'s final {dMon} with {move}—and lets the chaining lightning bolt leap directly into {victim}, stopping {vObj} dead!',
    ],
    wound: [
      'Forked lightning from {aOwner}\'s {aMon}\'s {move}{eff} jumps off {victim}\'s {dMon} and sears jagged Lichtenberg burns across {victim}\'s {bodyPart}!',
      '{aOwner}\'s {aMon} unleashes {move}{eff} in a blinding spark-burst; stray kilovolts jolt {victim}\'s {bodyPart}, leaving it numb and blackened!',
    ],
    woundType: 'high-voltage arc burn',
    isBlunt: false,
  },
  Blight: {
    monsterDowned: [
      '{aOwner}\'s {aMon} drenches {dOwner}\'s {dMon} in {move}{eff}, melting through its guard with caustic rot-bile until {dMon} collapses wheezing!',
      'A blistering cloud of toxic spores erupts from {aOwner}\'s {aMon}\'s {move}{eff}, liquefying {dOwner}\'s {dMon}\'s footing and dropping {dMon} unconscious!',
      '{aOwner}\'s {aMon} saturates {dOwner}\'s {dMon} with virulent {move}{eff}; frothing venom locks {dMon}\'s muscles and puts it down hard!',
    ],
    trainerKill: [
      'Once {move} reduces {victim}\'s final {dMon} to a quivering husk, {aOwner}\'s {aMon} hoses the horrified {victim} down in flesh-melting septic bile!',
      '{aOwner}\'s {aMon} finishes {victim}\'s last {dMon} in a billowing shroud of {move}—then floods {victim}\'s lungs with lethal necrotic spores!',
    ],
    wound: [
      'Caustic bile from {aOwner}\'s {aMon}\'s {move}{eff} splashes off {victim}\'s {dMon} and eats a blistering trench into {victim}\'s {bodyPart}!',
      'Necrotic mist from {aOwner}\'s {aMon}\'s {move}{eff} washes past {victim}\'s {dMon}, burning toxic welts across {victim}\'s {bodyPart}!',
    ],
    woundType: 'caustic blight burn',
    isBlunt: false,
  },
  Ironclad: {
    monsterDowned: [
      '{aOwner}\'s {aMon} brings {move}{eff} crashing down with fortress-shattering steel force, crumpling {dOwner}\'s {dMon} into the dirt!',
      'Riveted iron shrieks as {aOwner}\'s {aMon} fires {move}{eff} through {dOwner}\'s {dMon}\'s stance, hurling {dMon} broken and downed across the ground!',
      '{aOwner}\'s {aMon} shears straight through {dOwner}\'s {dMon} with {move}{eff}, leaving {dMon} battered and unable to rise!',
    ],
    trainerKill: [
      'With {victim}\'s last {dMon} flattened by {move}, {aOwner}\'s {aMon} pistons forward like a runaway locomotive and crushes {victim} into the earth!',
      '{aOwner}\'s {aMon} demolishes {victim}\'s final {dMon} with {move}, then vents a volley of jagged steel shrapnel straight through {victim}!',
    ],
    wound: [
      'Flying iron shrapnel from {aOwner}\'s {aMon}\'s {move}{eff} ricochets off {victim}\'s {dMon} and slices deep into {victim}\'s {bodyPart}!',
      'The heavy metallic shockwave of {aOwner}\'s {aMon}\'s {move}{eff} knocks {victim} backward, bruising and splitting {victim}\'s {bodyPart}!',
    ],
    woundType: 'jagged steel shrapnel gash',
    isBlunt: false,
  },
  Ossuary: {
    monsterDowned: [
      '{aOwner}\'s {aMon} drives {move}{eff} straight through {dOwner}\'s {dMon} in a hail of splintered ivory spurs, pinning {dMon} down for good!',
      'Grave-earth explodes upward as {aOwner}\'s {aMon} clamps {move}{eff} onto {dOwner}\'s {dMon}, snapping its defense and knocking {dMon} out of the battle!',
      '{aOwner}\'s {aMon} batters {dOwner}\'s {dMon} with dense fossil force using {move}{eff} until {dMon} collapses in a rattle of cracked bone!',
    ],
    trainerKill: [
      'After shattering {victim}\'s final {dMon} with {move}, {aOwner}\'s {aMon} erupts beneath {victim}\'s boots and skewers {vObj} on jagged ivory ribs!',
      '{aOwner}\'s {aMon} buries {victim}\'s last {dMon} under {move}—then drags {victim} face-first into a splintering bone vise!',
    ],
    wound: [
      'Splintered bone shards from {aOwner}\'s {aMon}\'s {move}{eff} burst past {victim}\'s {dMon} and stab deep into {victim}\'s {bodyPart}!',
      'A shockwave of grave-stone and serrated bone from {aOwner}\'s {aMon}\'s {move}{eff} rakes open {victim}\'s {bodyPart}!',
    ],
    woundType: 'splintered bone puncture',
    isBlunt: false,
  },
  Frostbite: {
    monsterDowned: [
      '{aOwner}\'s {aMon} unleashes {move}{eff}, encasing {dOwner}\'s {dMon} in jagged black glacier ice until {dMon} topples frozen stiff!',
      'A howling subzero blast from {aOwner}\'s {aMon}\'s {move}{eff} flash-freezes {dOwner}\'s {dMon}\'s limbs, dropping {dMon} motionless in the frost!',
      '{aOwner}\'s {aMon} drives razor permafrost lances through {dOwner}\'s {dMon} with {move}{eff}, leaving {dMon} shivering and downed!',
    ],
    trainerKill: [
      'With {victim}\'s final {dMon} frozen solid by {move}, {aOwner}\'s {aMon} exhales an absolute-zero coffin over {victim} and shatters {vObj} like glass!',
      '{aOwner}\'s {aMon} puts {victim}\'s last {dMon} down in a blizzard of {move}—then impales the frost-numbed {victim} on a lance of black ice!',
    ],
    wound: [
      'Razor sleet from {aOwner}\'s {aMon}\'s {move}{eff} whips past {victim}\'s {dMon}, carving frostbitten lacerations across {victim}\'s {bodyPart}!',
      'A subzero shockwave from {aOwner}\'s {aMon}\'s {move}{eff} flash-chills {victim}\'s {bodyPart}, cracking the skin black with frostbite!',
    ],
    woundType: 'black-ice frostbite gash',
    isBlunt: false,
  },
  Verdant: {
    monsterDowned: [
      '{aOwner}\'s {aMon} erupts barbed ironwood roots with {move}{eff}, ensnaring and crushing {dOwner}\'s {dMon} until {dMon} goes limp!',
      'Hooked briars whip forward from {aOwner}\'s {aMon}\'s {move}{eff}, flaying {dOwner}\'s {dMon} and slamming it downed into the undergrowth!',
      '{aOwner}\'s {aMon} drags {dOwner}\'s {dMon} into a snapping tangle of predatory vines via {move}{eff}, knocking {dMon} completely out of the fight!',
    ],
    trainerKill: [
      'Once {move} strangles {victim}\'s last {dMon} into stillness, {aOwner}\'s {aMon} erupts ironwood thorns under {victim}\'s heels and impales {vObj} skyward!',
      '{aOwner}\'s {aMon} drags {victim}\'s final {dMon} down with {move}—then coils razor-barbed strangler roots tight around {victim}\'s throat!',
    ],
    wound: [
      'Whip-fast thorns from {aOwner}\'s {aMon}\'s {move}{eff} lash past {victim}\'s {dMon} and rip ragged trenches across {victim}\'s {bodyPart}!',
      'Barbed subterranean vines from {aOwner}\'s {aMon}\'s {move}{eff} burst beneath {victim}, gashing {victim}\'s {bodyPart} before {dMon} rips them loose!',
    ],
    woundType: 'barbed briar laceration',
    isBlunt: false,
  },
  Umbral: {
    monsterDowned: [
      '{aOwner}\'s {aMon} melts into the gloom and executes {move}{eff}, slicing {dOwner}\'s {dMon} from its own blind spot until {dMon} drops lifelessly!',
      'Pitch-black tendrils erupt from {aOwner}\'s {aMon}\'s {move}{eff}, ripping through {dOwner}\'s {dMon}\'s silhouette and putting {dMon} down cold!',
      'The light dims around {dOwner}\'s {dMon} as {aOwner}\'s {aMon} delivers {move}{eff}, severing {dMon}\'s stance and collapsing it into the shadows!',
    ],
    trainerKill: [
      'With {victim}\'s final {dMon} butchered in the dark by {move}, {aOwner}\'s {aMon} rises straight out of {victim}\'s own shadow and opens {vPos} throat!',
      '{aOwner}\'s {aMon} snuffs out {victim}\'s last {dMon} with {move}—then drags the screaming {victim} pitch-black into the shadows for good!',
    ],
    wound: [
      'Ink-black shadow claws from {aOwner}\'s {aMon}\'s {move}{eff} rake past {victim}\'s {dMon} and leave freezing dark gashes across {victim}\'s {bodyPart}!',
      'A nightmare tendril from {aOwner}\'s {aMon}\'s {move}{eff} whips out of {victim}\'s blind spot, tearing open {victim}\'s {bodyPart}!',
    ],
    woundType: 'shadow-claw laceration',
    isBlunt: false,
  },
  Astral: {
    monsterDowned: [
      '{aOwner}\'s {aMon} folds space with {move}{eff}, slamming {dOwner}\'s {dMon} into the ground under crushing starlight gravity until {dMon} stops moving!',
      'A howling violet rift tears open from {aOwner}\'s {aMon}\'s {move}{eff}, blasting {dOwner}\'s {dMon} senseless and knocking it out of battle!',
      '{aOwner}\'s {aMon} lances warped cosmic beams through {dOwner}\'s {dMon} via {move}{eff}, shattering its balance and dropping {dMon} flat!',
    ],
    trainerKill: [
      'After imploding {victim}\'s last {dMon} with {move}, {aOwner}\'s {aMon} opens a miniature gravity rift directly over {victim} and crushes {vObj} flat!',
      '{aOwner}\'s {aMon} obliterates {victim}\'s final {dMon} with {move}—then fires a blinding cosmic lance straight through {victim}\'s chest!',
    ],
    wound: [
      'A warped gravity shockwave from {aOwner}\'s {aMon}\'s {move}{eff} slams past {victim}\'s {dMon}, wrenching and battering {victim}\'s {bodyPart}!',
      'Stray cosmic shear from {aOwner}\'s {aMon}\'s {move}{eff} sears a glowing violet burn straight across {victim}\'s {bodyPart}!',
    ],
    woundType: 'cosmic radiation sear',
    isBlunt: false,
  },
  Sanguine: {
    monsterDowned: [
      '{aOwner}\'s {aMon} lunges in a crimson blur with {move}{eff}, tearing into {dOwner}\'s {dMon} and siphoning its strength until {dMon} collapses drained!',
      'Pressurized blood-clots burst from {aOwner}\'s {aMon}\'s {move}{eff}, shredding {dOwner}\'s {dMon}\'s guard and dropping {dMon} in a red spray!',
      '{aOwner}\'s {aMon} sinks its fangs deep with {move}{eff}, leaving {dOwner}\'s {dMon} pale, staggered, and knocked cleanly out of the duel!',
    ],
    trainerKill: [
      'With {victim}\'s last {dMon} bled dry by {move}, {aOwner}\'s {aMon} leaps straight onto {victim}\'s chest and rips {vPos} jugular open!',
      '{aOwner}\'s {aMon} slaughters {victim}\'s final {dMon} in a crimson surge of {move}—then drains the helpless {victim} empty on the grass!',
    ],
    wound: [
      'Razor blood-shards from {aOwner}\'s {aMon}\'s {move}{eff} spray past {victim}\'s {dMon}, slicing deep bleeding cuts into {victim}\'s {bodyPart}!',
      'In a ferocious crimson clash, {aOwner}\'s {aMon}\'s {move}{eff} clips {victim}\'s {bodyPart} before {victim}\'s {dMon} pulls {victim} back!',
    ],
    woundType: 'hemovore arterial slash',
    isBlunt: false,
  },
  Tempest: {
    monsterDowned: [
      '{aOwner}\'s {aMon} whips up {move}{eff}, launching razor wind-blades that slice {dOwner}\'s {dMon} off its feet and slam it downed into the dirt!',
      'A screaming air-vortex erupts from {aOwner}\'s {aMon}\'s {move}{eff}, flinging {dOwner}\'s {dMon} tumbling end-over-end until {dMon} lies motionless!',
      '{aOwner}\'s {aMon} dives at supersonic speed with {move}{eff}, blasting {dOwner}\'s {dMon} backward in a deafening sonic boom and knocking it cold!',
    ],
    trainerKill: [
      'With {victim}\'s final {dMon} shredded midair by {move}, {aOwner}\'s {aMon} drops a razor-filled hurricane vortex right onto {victim}!',
      '{aOwner}\'s {aMon} smashes {victim}\'s last {dMon} down with {move}—then snaps a lethal vacuum shockwave straight through {victim}\'s ribcage!',
    ],
    wound: [
      'Razor wind-shears from {aOwner}\'s {aMon}\'s {move}{eff} whip past {victim}\'s {dMon}, slicing clean surgical gashes across {victim}\'s {bodyPart}!',
      'A violent cyclonic backdraft from {aOwner}\'s {aMon}\'s {move}{eff} flings debris into {victim}\'s {bodyPart}, tearing skin and muscle!',
    ],
    woundType: 'supersonic wind-shear gash',
    isBlunt: false,
  },
};

function pickFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fillMoveTemplate(
  template: string,
  vars: {
    aSubj?: string;
    dObj?: string;
    aOwner?: string;
    aMon?: string;
    dOwner?: string;
    dMon?: string;
    victim?: string;
    vSub?: string;
    vObj?: string;
    vPos?: string;
    bodyPart?: string;
    move: string;
    eff?: string;
  }
): string {
  let out = template;
  if (vars.aSubj !== undefined) out = out.replace(/\{aSubj\}/g, vars.aSubj);
  if (vars.dObj !== undefined) out = out.replace(/\{dObj\}/g, vars.dObj);
  if (vars.aOwner !== undefined) out = out.replace(/\{aOwner\}/g, vars.aOwner);
  if (vars.aMon !== undefined) out = out.replace(/\{aMon\}/g, vars.aMon);
  if (vars.dOwner !== undefined) out = out.replace(/\{dOwner\}/g, vars.dOwner);
  if (vars.dMon !== undefined) out = out.replace(/\{dMon\}/g, vars.dMon);
  if (vars.victim !== undefined) out = out.replace(/\{victim\}/g, vars.victim);
  if (vars.vSub !== undefined) out = out.replace(/\{vSub\}/g, vars.vSub);
  if (vars.vObj !== undefined) out = out.replace(/\{vObj\}/g, vars.vObj);
  if (vars.vPos !== undefined) out = out.replace(/\{vPos\}/g, vars.vPos);
  if (vars.bodyPart !== undefined) out = out.replace(/\{bodyPart\}/g, vars.bodyPart);
  out = out.replace(/\{move\}/g, vars.move);
  out = out.replace(/\{eff\}/g, vars.eff ?? '');
  return out;
}

/**
 * Picks an attack move from a monster's known move list (or species pool) and returns
 * its display name, attack element (supporting dual-type & elemental moves!), effect, verb,
 * and whether it is a physical untyped/normal move.
 */
export function pickMonsterCombatMove(
  species: DarkMonsterSpecies | null,
  knownMoves?: string[]
): {
  moveName: string;
  element: MonsterElement;
  effect?: MoveEffectKind;
  verb: string;
  isUntyped: boolean;
} {
  if (!species) {
    return {
      moveName: 'Tendon Rip',
      element: 'Sanguine',
      verb: 'lunges viciously at',
      isUntyped: true,
    };
  }
  const pool = getSpeciesMovePool(species);
  const candidates =
    knownMoves && knownMoves.length > 0
      ? pool.filter((m) => knownMoves.includes(m.name))
      : pool;
  const chosen =
    candidates.length > 0
      ? pickFrom(candidates)
      : pool[pool.length - 1];

  const isUntyped =
    Boolean(MOVE_COMBAT_MESSAGES[chosen.name]?.isUntyped) ||
    (!chosen.element && chosen.scope === 'shared');

  const attackElement: MonsterElement =
    chosen.element ??
    (species.secondaryElement && Math.random() < 0.35
      ? species.secondaryElement
      : species.element);

  return {
    moveName: chosen.name,
    element: attackElement,
    effect: chosen.effect,
    verb: chosen.verb,
    isUntyped,
  };
}

/**
 * Unique per-move message whenever a monster is knocked out/downed
 * (in 1v1 PvP, outnumbered PvP, Gym Leader battles, Rocketeer ambushes, or Wild clashes).
 * Prioritizes bespoke per-move templates (including strictly non-elemental normal moves)
 * and species signature-move verbs before falling back to elemental templates.
 */
export function generateMonsterDownedMessage(params: {
  attackerMonName: string;
  attackerSpecies: DarkMonsterSpecies | null;
  attackerOwner: string;
  attackerIsWild?: boolean;
  defenderMonName: string;
  defenderSpecies: DarkMonsterSpecies | null;
  defenderOwner: string;
  defenderIsWild?: boolean;
  moveName: string;
  attackElement: MonsterElement;
  effectiveness?: 'super_effective' | 'resisted' | 'neutral';
  remainingDefenderMonsters: number;
}): string {
  const {
    attackerMonName,
    attackerSpecies,
    attackerOwner,
    attackerIsWild = false,
    defenderMonName,
    defenderSpecies,
    defenderOwner,
    defenderIsWild = false,
    moveName,
    attackElement,
    effectiveness = 'neutral',
    remainingDefenderMonsters,
  } = params;

  const moveTpl = MOVE_COMBAT_MESSAGES[moveName];
  const isUntypedMove = Boolean(moveTpl?.isUntyped);
  const eff = isUntypedMove
    ? ''
    : effectiveness === 'super_effective' && defenderSpecies
    ? ` (SUPER EFFECTIVE ${attackElement} vs. ${defenderSpecies.element}!)`
    : effectiveness === 'resisted' && defenderSpecies
    ? ` (breaking past ${defenderSpecies.element} resistance!)`
    : '';

  const attackerSubject = attackerIsWild
    ? `The wild ${attackerMonName}`
    : `${attackerOwner}'s ${attackerMonName}`;
  const defenderObject = defenderIsWild
    ? `the wild ${defenderMonName}`
    : `${defenderOwner}'s ${defenderMonName}`;

  let base: string;

  if (moveTpl) {
    base = fillMoveTemplate(pickFrom(moveTpl.monsterDowned), {
      aSubj: attackerSubject,
      dObj: defenderObject,
      aOwner: attackerIsWild ? 'The wild beast' : attackerOwner,
      aMon: attackerMonName,
      dOwner: defenderIsWild ? 'the wild beast' : defenderOwner,
      dMon: defenderMonName,
      move: moveName,
      eff,
    });
  } else if (attackerSpecies) {
    // Species unique signatureMove: ALWAYS use this species' bespoke combat imagery!
    const killClause = attackerSpecies.monsterKillVerb.includes('{target}')
      ? attackerSpecies.monsterKillVerb.replace(/\{target\}/g, defenderObject)
      : `${attackerSpecies.monsterKillVerb} ${defenderObject}`;
    const sigVariants = [
      `${attackerSubject} unleashes ${moveName}${eff} and ${killClause}!`,
      `Channeling its signature ${moveName}${eff}, ${attackerSubject} ${attackerSpecies.attackVerb} ${defenderObject} and ${killClause}!`,
    ];
    base = pickFrom(sigVariants);
  } else {
    const tpl = ELEMENT_COMBAT_TEMPLATES[attackElement] ?? ELEMENT_COMBAT_TEMPLATES.Sanguine;
    const rawTemplate = pickFrom(tpl.monsterDowned);
    base = rawTemplate
      .replace(/\{aOwner\}'s \{aMon\}/g, attackerSubject)
      .replace(/\{aOwner\}’s \{aMon\}/g, attackerSubject)
      .replace(/\{dOwner\}'s \{dMon\}/g, defenderObject)
      .replace(/\{dOwner\}’s \{dMon\}/g, defenderObject)
      .replace(/\{aOwner\}/g, attackerIsWild ? 'The wild beast' : attackerOwner)
      .replace(/\{aMon\}/g, attackerMonName)
      .replace(/\{dOwner\}/g, defenderIsWild ? 'the wild beast' : defenderOwner)
      .replace(/\{dMon\}/g, defenderMonName)
      .replace(/\{move\}/g, moveName)
      .replace(/\{eff\}/g, eff);
  }

  if (defenderIsWild) {
    const wildEndings = [
      ' The wild monster collapses to the dirt, defeated!',
      ' The wild beast crashes down unconscious!',
      ' The wild creature is knocked out cold!',
    ];
    return `${base}${pickFrom(wildEndings)}`;
  }

  const tail =
    remainingDefenderMonsters > 0
      ? ` (${defenderOwner} still has ${remainingDefenderMonsters} standing monster${remainingDefenderMonsters === 1 ? '' : 's'} left!)`
      : ` (${defenderOwner}'s last standing monster is DOWN!)`;
  return `${base}${tail}`;
}

/**
 * Unique per-move dark-twist trainer kill message fired when a helpless tamer is executed
 * after their final standing monster falls.
 */
export function generateMonsterTrainerKillMessage(params: {
  attackerMonName: string;
  attackerSpecies: DarkMonsterSpecies | null;
  attackerOwner: string;
  defenderMonName: string;
  victim: TributeState;
  moveName: string;
  attackElement: MonsterElement;
}): string {
  const {
    attackerMonName,
    attackerSpecies,
    attackerOwner,
    defenderMonName,
    victim,
    moveName,
    attackElement,
  } = params;
  const vp = getPronouns(victim);
  const moveTpl = MOVE_COMBAT_MESSAGES[moveName];

  if (moveTpl) {
    return fillMoveTemplate(pickFrom(moveTpl.trainerKill), {
      aSubj: `${attackerOwner}'s ${attackerMonName}`,
      dObj: `${victim.name}'s ${defenderMonName}`,
      aOwner: attackerOwner,
      aMon: attackerMonName,
      dMon: defenderMonName,
      victim: victim.name,
      vSub: vp.sub,
      vObj: vp.obj,
      vPos: vp.pos,
      move: moveName,
    });
  }

  if (attackerSpecies) {
    // Species unique signatureMove: ALWAYS use this species' bespoke lethal dark twist!
    const twist = formatTwist(attackerSpecies.trainerKillTwist, victim);
    return `With ${victim.name}'s last monster (${defenderMonName}) downed by ${moveName}, ${attackerOwner}'s ${attackerMonName} closes in—${twist}!`;
  }

  const tpl = ELEMENT_COMBAT_TEMPLATES[attackElement] ?? ELEMENT_COMBAT_TEMPLATES.Sanguine;
  return pickFrom(tpl.trainerKill)
    .replace(/\{aOwner\}/g, attackerOwner)
    .replace(/\{aMon\}/g, attackerMonName)
    .replace(/\{dMon\}/g, defenderMonName)
    .replace(/\{victim\}/g, victim.name)
    .replace(/\{vSub\}/g, vp.sub)
    .replace(/\{vObj\}/g, vp.obj)
    .replace(/\{vPos\}/g, vp.pos)
    .replace(/\{move\}/g, moveName);
}

/**
 * Unique per-move wounding message (and accurate woundType/isBlunt metadata).
 */
export function generateMonsterElementWoundMessage(params: {
  attackerMonName: string;
  attackerSpecies: DarkMonsterSpecies | null;
  attackerOwner: string;
  defenderMonName: string;
  victim: TributeState;
  bodyPart: string;
  moveName: string;
  attackElement: MonsterElement;
  effectiveness?: 'super_effective' | 'resisted' | 'neutral';
}): { message: string; woundType: string; isBlunt: boolean } {
  const {
    attackerMonName,
    attackerSpecies,
    attackerOwner,
    defenderMonName,
    victim,
    bodyPart,
    moveName,
    attackElement,
    effectiveness = 'neutral',
  } = params;

  const vp = getPronouns(victim);
  const moveTpl = MOVE_COMBAT_MESSAGES[moveName];
  if (moveTpl) {
    const eff =
      !moveTpl.isUntyped && effectiveness === 'super_effective'
        ? ` with super-effective ${attackElement} force`
        : '';
    const message = fillMoveTemplate(pickFrom(moveTpl.wound), {
      aSubj: `${attackerOwner}'s ${attackerMonName}`,
      dObj: `${victim.name}'s ${defenderMonName}`,
      aOwner: attackerOwner,
      aMon: attackerMonName,
      dMon: defenderMonName,
      victim: victim.name,
      vSub: vp.sub,
      vObj: vp.obj,
      vPos: vp.pos,
      bodyPart,
      move: moveName,
      eff,
    });
    return {
      message,
      woundType: moveTpl.woundType,
      isBlunt: moveTpl.isBlunt,
    };
  }

  const tpl = ELEMENT_COMBAT_TEMPLATES[attackElement] ?? ELEMENT_COMBAT_TEMPLATES.Sanguine;
  const eff =
    effectiveness === 'super_effective'
      ? ` with super-effective ${attackElement} force`
      : '';

  if (attackerSpecies) {
    const sigWoundVariants = [
      `Unleashing ${moveName}${eff}, ${attackerOwner}'s ${attackerMonName} ${attackerSpecies.attackVerb} ${victim.name}'s ${defenderMonName}—and the follow-through catches ${victim.name}'s ${bodyPart}, leaving a brutal ${tpl.woundType}!`,
      `As ${attackerOwner}'s ${attackerMonName} drives ${moveName}${eff} past ${victim.name}'s ${defenderMonName}, it ${attackerSpecies.attackVerb} ${victim.name}'s ${bodyPart} and inflicts a deep ${tpl.woundType}!`,
    ];
    return {
      message: pickFrom(sigWoundVariants),
      woundType: tpl.woundType,
      isBlunt: tpl.isBlunt,
    };
  }

  const message = pickFrom(tpl.wound)
    .replace(/\{aOwner\}/g, attackerOwner)
    .replace(/\{aMon\}/g, attackerMonName)
    .replace(/\{dMon\}/g, defenderMonName)
    .replace(/\{victim\}/g, victim.name)
    .replace(/\{bodyPart\}/g, bodyPart)
    .replace(/\{move\}/g, moveName)
    .replace(/\{eff\}/g, eff);
  return {
    message,
    woundType: tpl.woundType,
    isBlunt: tpl.isBlunt,
  };
}

/**
 * Overhauled Monster-vs-Monster Kill Message WITH the Dark Twist:
 * Uses the attacker monster's actual move for unique per-move lethality!
 */
export function generateMonsterKillBlowMessage(
  attacker: TributeState,
  victim: TributeState
): string {
  const aCtx = getTributeMonsterContext(attacker);
  const vCtx = getTributeMonsterContext(victim);
  const aMon = aCtx.displayName;
  const vMon = vCtx.displayName;

  if (!aCtx.species) {
    return `${attacker.name}'s ${aMon} slaughters ${victim.name}'s ${vMon} in a savage monster clash—and immediately turns to rip ${victim.name} apart as well!`;
  }

  const leadInst = attacker.biomeState?.monsterParty?.find((m) => m.alive);
  const picked = pickMonsterCombatMove(aCtx.species, leadInst?.moves);
  return generateMonsterTrainerKillMessage({
    attackerMonName: aMon,
    attackerSpecies: aCtx.species,
    attackerOwner: attacker.name,
    defenderMonName: vMon,
    victim,
    moveName: picked.moveName,
    attackElement: picked.element,
  });
}

/**
 * Overhauled Monster-vs-Monster Wound Message:
 * Uses unique per-move wounding descriptions for every move.
 */
export function generateMonsterWoundMessage(
  attacker: TributeState,
  victim: TributeState,
  bodyPart: string
): string {
  const aCtx = getTributeMonsterContext(attacker);
  const vCtx = getTributeMonsterContext(victim);
  const aMon = aCtx.displayName;
  const vMon = vCtx.displayName;

  if (!aCtx.species) {
    return `${attacker.name}'s ${aMon} batters ${victim.name}'s ${vMon} back, catching ${victim.name}'s ${bodyPart} in the collateral blast!`;
  }

  const leadInst = attacker.biomeState?.monsterParty?.find((m) => m.alive);
  const picked = pickMonsterCombatMove(aCtx.species, leadInst?.moves);
  const matchup =
    !picked.isUntyped && vCtx.species
      ? getElementMatchup(picked.element, vCtx.species.element)
      : 'neutral';

  return generateMonsterElementWoundMessage({
    attackerMonName: aMon,
    attackerSpecies: aCtx.species,
    attackerOwner: attacker.name,
    defenderMonName: vMon,
    victim,
    bodyPart,
    moveName: picked.moveName,
    attackElement: picked.element,
    effectiveness: matchup,
  }).message;
}

/**
 * Overhauled Monster-vs-Monster Chase Kill Message (pursuit after a runner flees).
 */
export function generateMonsterChaseKillMessage(
  attacker: TributeState,
  runner: TributeState
): string {
  const aCtx = getTributeMonsterContext(attacker);
  const rCtx = getTributeMonsterContext(runner);
  const aMon = aCtx.displayName;
  const rMon = rCtx.displayName;

  if (!aCtx.species) {
    return `${attacker.name}'s ${aMon} runs down ${runner.name}'s ${rMon}, kills the fleeing monster, and finishes ${runner.name} off on the trail!`;
  }
  const leadInst = attacker.biomeState?.monsterParty?.find((m) => m.alive);
  const picked = pickMonsterCombatMove(aCtx.species, leadInst?.moves);
  const finish = generateMonsterTrainerKillMessage({
    attackerMonName: aMon,
    attackerSpecies: aCtx.species,
    attackerOwner: attacker.name,
    defenderMonName: rMon,
    victim: runner,
    moveName: picked.moveName,
    attackElement: picked.element,
  });
  return `${attacker.name}'s ${aMon} runs down the retreating ${runner.name}! ${finish}`;
}

/**
 * Overhauled Monster Execution Message (finishing a downed loser).
 * Supports passing the exact finishing monster/move context from the preceding monster clash.
 */
export function generateMonsterExecutionMessage(
  executioner: TributeState,
  loser: TributeState,
  finishContext?: {
    attackerMonName: string;
    attackerSpecies: DarkMonsterSpecies | null;
    defenderMonName: string;
    moveName: string;
    attackElement: MonsterElement;
  }
): string {
  if (finishContext) {
    return generateMonsterTrainerKillMessage({
      attackerMonName: finishContext.attackerMonName,
      attackerSpecies: finishContext.attackerSpecies,
      attackerOwner: executioner.name,
      defenderMonName: finishContext.defenderMonName,
      victim: loser,
      moveName: finishContext.moveName,
      attackElement: finishContext.attackElement,
    });
  }

  const eCtx = getTributeMonsterContext(executioner);
  const lCtx = getTributeMonsterContext(loser);
  const eMon = eCtx.displayName;
  const lMon = lCtx.displayName;

  if (!eCtx.species) {
    return `${executioner.name} signals ${eMon} to show no mercy—it slaughters ${loser.name}'s crippled ${lMon} and finishes ${loser.name} seconds later!`;
  }
  const leadInst = executioner.biomeState?.monsterParty?.find((m) => m.alive);
  const picked = pickMonsterCombatMove(eCtx.species, leadInst?.moves);
  return generateMonsterTrainerKillMessage({
    attackerMonName: eMon,
    attackerSpecies: eCtx.species,
    attackerOwner: executioner.name,
    defenderMonName: lMon,
    victim: loser,
    moveName: picked.moveName,
    attackElement: picked.element,
  });
}

