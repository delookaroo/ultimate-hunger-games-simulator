import { Courage, Morality, TributeState } from './types';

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

export interface DarkMonsterSpecies {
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

export const DARK_MONSTER_CATALOG: DarkMonsterSpecies[] = [
  // =========================================================================
  // 1. PYROCLAST (4 species)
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

const MONSTER_BY_ID: Record<string, DarkMonsterSpecies> = Object.fromEntries(
  DARK_MONSTER_CATALOG.map((m) => [m.id, m])
);

export function getMonsterById(id?: string | null): DarkMonsterSpecies | null {
  if (!id) return null;
  return MONSTER_BY_ID[id] ?? null;
}

export function getMonsterStageName(species: DarkMonsterSpecies, stage: number): string {
  if (stage >= 3) return species.stage3Name;
  if (stage === 2) return species.stage2Name;
  return species.name;
}

export function getMonsterStageLabel(stage: number): string {
  if (stage >= 3) return 'Stage 3 Apex';
  if (stage === 2) return 'Stage 2 Evolved';
  return 'Stage 1 Starter';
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

export function pickStarterMonsterForTribute(
  tribute: TributeState,
  usedIds: Set<string>,
  rng: () => number
): { species: DarkMonsterSpecies; reason: string } {
  const scored = DARK_MONSTER_CATALOG.map((m) => {
    let score = 4.0; // Base weight so every species remains possible
    score += (tribute.str - 5) * m.statWeights.str * 0.65;
    score += (tribute.dex - 5) * m.statWeights.dex * 0.65;
    score += (tribute.int - 5) * m.statWeights.int * 0.65;
    score += (tribute.cha - 5) * m.statWeights.cha * 0.65;

    if (m.statWeights.moralityBias && tribute.morality === m.statWeights.moralityBias) {
      score += 3.2;
    }
    if (m.statWeights.courageBias && tribute.courage === m.statWeights.courageBias) {
      score += 2.6;
    }
    // Soft uniqueness bonus so rosters showcase a huge variety of the 48 species
    if (!usedIds.has(m.id)) {
      score += 4.5;
    } else {
      score *= 0.28;
    }

    // Controlled randomness so stats/traits clearly steer picks without becoming rigid
    const jitter = rng() * 6.5;
    return { species: m, total: Math.max(0.5, score) + jitter };
  });

  scored.sort((a, b) => b.total - a.total);
  const topPool = scored.slice(0, Math.min(5, scored.length));
  const sum = topPool.reduce((acc, item) => acc + item.total, 0);
  let roll = rng() * sum;
  let picked = topPool[0].species;
  for (const cand of topPool) {
    roll -= cand.total;
    if (roll <= 0) {
      picked = cand.species;
      break;
    }
  }

  // Build concise human-readable reason showing how stats/traits influenced the bond
  const reasons: string[] = [];
  const topStat = (
    [
      { key: 'STR', val: tribute.str, w: picked.statWeights.str },
      { key: 'DEX', val: tribute.dex, w: picked.statWeights.dex },
      { key: 'INT', val: tribute.int, w: picked.statWeights.int },
      { key: 'CHA', val: tribute.cha, w: picked.statWeights.cha },
    ] as const
  )
    .filter((s) => s.w >= 2 && s.val >= 6)
    .sort((a, b) => b.val * b.w - a.val * a.w)[0];

  if (topStat) {
    reasons.push(`high ${topStat.key} (${topStat.val})`);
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
 * Returns the tribute's active dark monster species + current display name + stage.
 */
export function getTributeMonsterContext(t: TributeState): {
  species: DarkMonsterSpecies | null;
  displayName: string;
  stage: number;
  element: MonsterElement | null;
  mechanic: MonsterMechanicDef | null;
} {
  const bs = t.biomeState;
  const stage = bs?.partnerStage ?? 1;
  const species = getMonsterById(bs?.partnerMonsterId);
  if (species) {
    return {
      species,
      displayName: getMonsterStageName(species, stage),
      stage,
      element: species.element,
      mechanic: MONSTER_MECHANICS[species.mechanicId],
    };
  }
  return {
    species: null,
    displayName: bs?.partnerMonster ?? 'Wild Companion',
    stage,
    element: null,
    mechanic: null,
  };
}

/**
 * Monster-driven base combat score contribution in Monster-Tamer Wilderness.
 * Factors monster ATK/DEF/SPD/SPEC, evolution Stage 1->3, and tamer tactical leadership (INT/CHA).
 */
export function getMonsterCombatRating(t: TributeState): number {
  const ctx = getTributeMonsterContext(t);
  if (!ctx.species) return 0;
  const { atk, def, spd, spec } = ctx.species.stats;
  const stageBonus = ctx.stage >= 3 ? 4.2 : ctx.stage === 2 ? 2.1 : 0;
  const statAvg = atk * 0.34 + spec * 0.30 + def * 0.20 + spd * 0.16;
  // Tamer's command skill (INT/CHA) subtly amplifies monster coordination
  const tamerCommand = (t.int * 0.14 + t.cha * 0.10);
  let passiveBonus = 0;
  if (ctx.species.mechanicId === 'chitin_aegis') passiveBonus += 0.9;
  if (ctx.species.mechanicId === 'volt_overcharge') passiveBonus += 0.8;
  if (ctx.species.mechanicId === 'predator_cloak') passiveBonus += 0.7;
  if (ctx.species.mechanicId === 'apex_command') passiveBonus += 0.8;
  return statAvg * 0.85 + stageBonus + tamerCommand + passiveBonus;
}

/**
 * Head-to-head Monster-vs-Monster matchup bonus (elemental effectiveness + stat edge).
 */
export function getMonsterMatchupBonus(attacker: TributeState, defender: TributeState): number {
  const aCtx = getTributeMonsterContext(attacker);
  const dCtx = getTributeMonsterContext(defender);
  if (!aCtx.species || !dCtx.species) return 0;

  let bonus = 0;
  const matchup = getElementMatchup(aCtx.species.element, dCtx.species.element);
  if (matchup === 'super_effective') {
    bonus += 2.6;
  } else if (matchup === 'resisted') {
    bonus -= 1.8;
  }

  // Speed initiative & burst penetration edge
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

const DARK_TWIST_ADDONS = [
  'Nobody blacks out and wakes up at a healing center out here.',
  'So much for politely handing over half your pocket money and walking away.',
  'There is no "return to orb" button once the jaws close.',
  'The Gamemakers cheerfully tally both the monster and its trainer on the fallen board.',
  'No nurse is waiting around the corner with a healing tray this time.',
  'So much for sportsmanship in the tall grass.',
];

/**
 * Overhauled Monster-vs-Monster Kill Message WITH the Dark Twist:
 * Attacker's monster kills Victim's monster in battle, and then immediately kills Victim too!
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

  const matchup =
    vCtx.species ? getElementMatchup(aCtx.species.element, vCtx.species.element) : 'neutral';
  const effectivenessTag =
    matchup === 'super_effective'
      ? ` (SUPER EFFECTIVE ${aCtx.species.element} vs. ${vCtx.species!.element}!)`
      : matchup === 'resisted'
      ? ` (brute-forcing past ${vCtx.species!.element} resistance!)`
      : '';

  const twist = formatTwist(aCtx.species.trainerKillTwist, victim);
  const quip = DARK_TWIST_ADDONS[Math.floor(Math.random() * DARK_TWIST_ADDONS.length)];
  const killClause = aCtx.species.monsterKillVerb.includes('{target}')
    ? aCtx.species.monsterKillVerb.replace(/\{target\}/g, `${victim.name}'s ${vMon}`)
    : `${aCtx.species.monsterKillVerb} ${victim.name}'s ${vMon}`;
  const roll = Math.random();

  if (roll < 0.42) {
    return `${attacker.name}'s ${aMon} unleashes ${aCtx.species.signatureMove}${effectivenessTag} and ${killClause}—${twist}. ${quip}`;
  }
  if (roll < 0.76) {
    return `In a brutal monster duel, ${attacker.name}'s ${aMon} overpowers ${victim.name}'s ${vMon} with ${aCtx.species.signatureMove}${effectivenessTag}, killing ${vMon} on the spot—${twist}!`;
  }
  return `${attacker.name} commands ${aMon} to finish the duel: ${aMon} ${killClause}${effectivenessTag}, ${twist}. ${quip}`;
}

/**
 * Overhauled Monster-vs-Monster Wound Message:
 * The two monsters clash violently and the defending monster takes the brunt while collateral force wounds the tamer.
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

  const matchup =
    vCtx.species ? getElementMatchup(aCtx.species.element, vCtx.species.element) : 'neutral';
  const effNote =
    matchup === 'super_effective' ? ` with super-effective ${aCtx.species.element} force` : '';

  const roll = Math.random();
  if (roll < 0.45) {
    return `${attacker.name}'s ${aMon} uses ${aCtx.species.signatureMove} and ${aCtx.species.attackVerb} ${victim.name}'s ${vMon}${effNote}; the shockwave tears open ${victim.name}'s ${bodyPart} as ${vMon} barely drags ${victim.name} clear!`;
  }
  if (roll < 0.78) {
    return `${attacker.name}'s ${aMon} overwhelms ${victim.name}'s ${vMon} in a savage clash${effNote}, clipping ${victim.name}'s ${bodyPart} in the crossfire before ${vMon} forces a retreat!`;
  }
  return `${victim.name}'s ${vMon} tries to counter ${attacker.name}'s ${aMon}, but ${aMon}'s ${aCtx.species.signatureMove} blasts past ${vMon}'s guard and mangles ${victim.name}'s ${bodyPart}!`;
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
  const twist = formatTwist(aCtx.species.trainerKillTwist, runner);
  return `${attacker.name}'s ${aMon} outruns the retreating pair, cuts down ${runner.name}'s ${rMon} with ${aCtx.species.signatureMove}—${twist}!`;
}

/**
 * Overhauled Monster Execution Message (finishing a downed loser).
 */
export function generateMonsterExecutionMessage(
  executioner: TributeState,
  loser: TributeState
): string {
  const eCtx = getTributeMonsterContext(executioner);
  const lCtx = getTributeMonsterContext(loser);
  const eMon = eCtx.displayName;
  const lMon = lCtx.displayName;

  if (!eCtx.species) {
    return `${executioner.name} signals ${eMon} to show no mercy—it slaughters ${loser.name}'s crippled ${lMon} and finishes ${loser.name} seconds later!`;
  }
  const twist = formatTwist(eCtx.species.trainerKillTwist, loser);
  const execClause = eCtx.species.monsterKillVerb.includes('{target}')
    ? eCtx.species.monsterKillVerb.replace(/\{target\}/g, `${loser.name}'s downed ${lMon}`)
    : `${eCtx.species.monsterKillVerb} ${loser.name}'s downed ${lMon}`;
  return `${executioner.name} gives the kill-order: ${eMon} ${execClause} with ${eCtx.species.signatureMove}—${twist}!`;
}
