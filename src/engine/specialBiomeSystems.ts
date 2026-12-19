import {
  ActiveGuestKaijuState,
  EngineState,
  GodzillaFinalEventId,
  LocationId,
  LogEntry,
  SimulationPage,
  SuperpowerMode,
  TributeSnapshot,
  TributeState,
} from './types';
import { getSuperpowerModeForBiome } from './biomes/biomeCatalog';
import { getArenaTheme } from './arenaThemes';

// ============================================================================
// 1. SUPERPOWER "ORIGIN STORIES" SYSTEM (8 SUPERPOWER BIOMES)
// ============================================================================

export interface PowerTemplate {
  name: string;
  category: string;
  description: string;
  flavorVerb: string;
  minLevel: number;
  maxLevel: number;
  elementType?: string;
}

const XMEN_POWERS: PowerTemplate[] = [
  { name: 'Optic Concussive Blasts', category: 'Energy Projection', description: 'Fires devastating ruby-quartz kinetic beams from their eyes.', flavorVerb: 'unleashes a scorching ruby optic beam at', minLevel: 6, maxLevel: 11 },
  { name: 'Adamantium Claws & Healing Factor', category: 'Regeneration', description: 'Retractable razor claws paired with rapid cellular regeneration.', flavorVerb: 'lunges with gleaming claws at', minLevel: 7, maxLevel: 11 },
  { name: 'Weather Manipulation', category: 'Elemental Mutant', description: 'Summons localized lightning, gale-force winds, and blinding fog.', flavorVerb: 'calls down a crackling lightning arc onto', minLevel: 8, maxLevel: 12 },
  { name: 'Omega Telepathy & Telekinesis', category: 'Psionic', description: 'Reads minds and hurls objects or foes with crushing psychic force.', flavorVerb: 'slams a psychic shockwave into', minLevel: 8, maxLevel: 12 },
  { name: 'Ferrokinesis (Magnetism)', category: 'Magnetic Mastery', description: 'Bends metal shards, weapons, and steel structures at will.', flavorVerb: 'hurls razor-sharp shrapnel with magnetic force at', minLevel: 8, maxLevel: 12 },
  { name: 'Brimstone Teleportation', category: 'Spatial', description: 'Blinks across shadows in bursts of purple smoke and sulfur.', flavorVerb: 'teleports behind and strikes', minLevel: 5, maxLevel: 10 },
  { name: 'Organic Steel Skin', category: 'Durability', description: 'Transforms flesh into near-indestructible living chrome-steel.', flavorVerb: 'delivers an armored steel haymaker to', minLevel: 6, maxLevel: 10 },
  { name: 'Cryokinesis (Sub-Zero Ice)', category: 'Thermokinesis', description: 'Freezes moisture instantly into jagged ice spears and armor.', flavorVerb: 'impales the path with jagged glacial ice toward', minLevel: 7, maxLevel: 11 },
  { name: 'Kinetic Card Charging', category: 'Explosive Kinetic', description: 'Charges everyday objects with volatile explosive kinetic energy.', flavorVerb: 'flings glowing kinetic projectiles at', minLevel: 5, maxLevel: 10 },
  { name: 'Molecular Phasing', category: 'Intangibility', description: 'Passes effortlessly through solid walls and disrupts electronics.', flavorVerb: 'phases straight through cover to ambush', minLevel: 4, maxLevel: 9 },
  { name: 'Power-Draining Touch', category: 'Absorption', description: 'Siphons vitality and combat reflexes on bare-skin contact.', flavorVerb: 'drains the strength out of', minLevel: 6, maxLevel: 11 },
  { name: 'Sonic Scream', category: 'Acoustic', description: 'Emits bone-rattling hypersonic waves that shatter cover.', flavorVerb: 'blasts a deafening sonic scream at', minLevel: 5, maxLevel: 9 },
  { name: 'Polymorphic Shapeshifting', category: 'Metamorph', description: 'Mimics rivals’ voices and appearances for lethal ambushes.', flavorVerb: 'shifts disguise mid-stride and strikes', minLevel: 4, maxLevel: 8 },
  { name: 'Pyrokinesis (Flame Sculpting)', category: 'Fire Control', description: 'Bends any nearby spark into roaring torrents of living flame.', flavorVerb: 'engulfs the ground in sculpted flames around', minLevel: 5, maxLevel: 10 },
  { name: 'Probability Hexes', category: 'Chaos Luck', description: 'Subtly tilts luck so rivals stumble and traps misfire.', flavorVerb: 'triggers a bizarre string of bad luck against', minLevel: 4, maxLevel: 9 },
  { name: 'Bioluminescent Sparks', category: 'Minor Mutation', description: 'Emits blinding fireworks sparks—flashy but lightly lethal.', flavorVerb: 'flashes dazzling plasmoids toward', minLevel: 1, maxLevel: 5 },
  { name: 'Acute Lupine Senses', category: 'Feral', description: 'Razor tracking instincts, night vision, and enhanced reflexes.', flavorVerb: 'pounces with feral speed onto', minLevel: 3, maxLevel: 8 },
  { name: 'Latent X-Gene Dormancy', category: 'Dormant Mutant', description: 'Barely flickers with faint adrenaline spikes—yet could awaken under mortal stress.', flavorVerb: 'desperately charges', minLevel: 0, maxLevel: 2 },
];

const MARVEL_POWERS: PowerTemplate[] = [
  { name: 'Super-Soldier Serum', category: 'Peak Human', description: 'Peak strength, tactical reflexes, and unbreakable stamina.', flavorVerb: 'drives a super-soldier strike into', minLevel: 6, maxLevel: 10 },
  { name: 'Arc-Reactor Repulsor Gauntlets', category: 'Stark Tech', description: 'Fires high-output plasma repulsors and short-burst thrusters.', flavorVerb: 'blasts twin repulsor beams at', minLevel: 7, maxLevel: 11 },
  { name: 'Asgardian Storm-Lightning', category: 'Mythic', description: 'Channels booming Bifrost thunder through every blow.', flavorVerb: 'smites with Asgardian lightning', minLevel: 9, maxLevel: 12 },
  { name: 'Gamma-Irradiated Rage', category: 'Gamma Mutate', description: 'Grows monumentally stronger the more injured or cornered they become.', flavorVerb: 'unleashes a ground-cracking gamma smash on', minLevel: 8, maxLevel: 12 },
  { name: 'Mystic Eldritch Mandalas', category: 'Sorcery', description: 'Conjures glowing orange rune shields, portals, and energy whips.', flavorVerb: 'conjures scorching eldritch whips against', minLevel: 7, maxLevel: 12 },
  { name: 'Pym-Particle Size Shifting', category: 'Quantum', description: 'Shrinks to insect scale to strike unseen or towers to giant height.', flavorVerb: 'shifts size mid-lunge and slams', minLevel: 5, maxLevel: 10 },
  { name: 'Vibranium Kinetic Absorption', category: 'Wakandan', description: 'Absorbs enemy impacts and releases violet kinetic shockwaves.', flavorVerb: 'unleashes a violet vibranium pulse at', minLevel: 7, maxLevel: 11 },
  { name: 'Photon Cosmic Blasts', category: 'Cosmic', description: 'Radiates blinding binary starlight capable of melting steel.', flavorVerb: 'blasts incandescent photon energy into', minLevel: 9, maxLevel: 12 },
  { name: 'Symbiote Tendril Bond', category: 'Alien Symbiote', description: 'Wraps in living alien ink forming razor tendrils and fangs.', flavorVerb: 'lashes out with black symbiote tendrils at', minLevel: 7, maxLevel: 11 },
  { name: 'Chaos Hex Magic', category: 'Reality Warp', description: 'Warps crimson probability spheres that unravel enemy defenses.', flavorVerb: 'hurls scarlet chaos hexes at', minLevel: 8, maxLevel: 12 },
  { name: 'Black-Widow Stinger Bite', category: 'Espionage', description: 'Master martial arts backed by high-voltage wrist tasers.', flavorVerb: 'tags with dual electro-stingers', minLevel: 4, maxLevel: 8 },
  { name: 'Trick-Arrow Mastery', category: 'Marksman', description: 'Never misses with explosive, sonic, and grapple arrows.', flavorVerb: 'looses a pinpoint trick shot at', minLevel: 4, maxLevel: 8 },
  { name: 'Super-Speed Blur', category: 'Speedster', description: 'Darts across sectors faster than the human eye can track.', flavorVerb: 'whirls in a supersonic cyclone around', minLevel: 6, maxLevel: 10 },
  { name: 'Unarmed Street Vigilante', category: 'Street-Level', description: 'Relies on sheer grit, acrobatics, and ruthless improvisation.', flavorVerb: 'brawls relentlessly with', minLevel: 1, maxLevel: 4 },
];

const DC_POWERS: PowerTemplate[] = [
  { name: 'Solar-Charged Kryptonian Physiology', category: 'Kryptonian', description: 'Heat vision, freeze breath, flight, and titanic strength under yellow sun.', flavorVerb: 'sears with crimson heat vision at', minLevel: 10, maxLevel: 12 },
  { name: 'Speed Force Conduit', category: 'Speedster', description: 'Generates crackling golden lightning while moving at relativistic speed.', flavorVerb: 'delivers an infinite-mass Speed Force strike to', minLevel: 8, maxLevel: 12 },
  { name: 'Amazonian Demigod Prowess', category: 'Olympian', description: 'Bracelets deflect strikes while divine strength overwhelms rivals.', flavorVerb: 'charges with Amazonian fury into', minLevel: 8, maxLevel: 11 },
  { name: 'Atlantean Hydrokinesis', category: 'Atlantean', description: 'Commands crushing ocean currents and superhuman aquatic resilience.', flavorVerb: 'calls a crushing hydro-surge against', minLevel: 7, maxLevel: 11 },
  { name: 'Martian Density & Telepathy', category: 'Martian', description: 'Phases through blows, shifts shape, and assaults minds.', flavorVerb: 'phases through guard to slam', minLevel: 8, maxLevel: 12 },
  { name: 'Backwards Spellcraft', category: 'Homo Magi', description: 'Speaks inverted incantations that twist reality on command.', flavorVerb: 'casts an inverted arcane bolt at', minLevel: 6, maxLevel: 11 },
  { name: 'Cybernetic Mother-Box Frame', category: 'Cyborg', description: 'Deploys white-noise sonic cannons and instant tactical targeting.', flavorVerb: 'fires a booming sonic cannon at', minLevel: 6, maxLevel: 10 },
  { name: 'Starbolt Tamaranean Energy', category: 'Cosmic', description: 'Hurls blazing emerald starbolts while soaring effortlessly overhead.', flavorVerb: 'launches blazing green starbolts at', minLevel: 6, maxLevel: 10 },
  { name: 'Living Shadow Portalcraft', category: 'Dark Magic', description: 'Summons spectral dark-energy tendrils from solid shadow.', flavorVerb: 'ensnares with living shadow tendrils', minLevel: 7, maxLevel: 11 },
  { name: 'Beast Morphing', category: 'Metamorph', description: 'Transforms instantaneously into emerald apex predators.', flavorVerb: 'morphs into a charging predator against', minLevel: 5, maxLevel: 9 },
  { name: 'Canary Cry', category: 'Metahuman', description: 'Shatters ear drums and cover with ultrasonic shockwaves.', flavorVerb: 'unleashes a shattering Canary Cry at', minLevel: 5, maxLevel: 9 },
  { name: 'Ninth-Level Tactician', category: 'Peak Human', description: 'Out-thinks superhumans with smoke pellets and counter-traps.', flavorVerb: 'outmaneuvers and counters', minLevel: 2, maxLevel: 6 },
];

const ELEMENTAL_POWERS: PowerTemplate[] = [
  { name: 'Firebending', category: 'Fire Nation', description: 'Generates blinding jets of solar flame and scorching fire-whips.', flavorVerb: 'unleashes roaring arcs of fire at', minLevel: 5, maxLevel: 11, elementType: 'Fire' },
  { name: 'Lightning Generation', category: 'Master Fire', description: 'Separates yin and yang chi to fire lethal bolts of azure lightning.', flavorVerb: 'channels cold-blooded blue lightning into', minLevel: 8, maxLevel: 12, elementType: 'Lightning' },
  { name: 'Waterbending', category: 'Water Tribe', description: 'Shapes liquid currents into razor ice-discs and healing streams.', flavorVerb: 'whips freezing ice-blades toward', minLevel: 5, maxLevel: 11, elementType: 'Water' },
  { name: 'Bloodbending Mastery', category: 'Forbidden Water', description: 'Twists the water inside living rivals under dark skies.', flavorVerb: 'seizes control of the stance of', minLevel: 9, maxLevel: 12, elementType: 'Water' },
  { name: 'Earthbending', category: 'Earth Kingdom', description: 'Launches seismic rock pillars and wraps limbs in stone armor.', flavorVerb: 'hurls jagged seismic boulders at', minLevel: 5, maxLevel: 11, elementType: 'Earth' },
  { name: 'Metalbending', category: 'Master Earth', description: 'Senses trace earth impurities to whip steel cables and shred armor.', flavorVerb: 'snaps twisted steel bands around', minLevel: 7, maxLevel: 12, elementType: 'Metal' },
  { name: 'Lavabending', category: 'Rare Earth', description: 'Superheats bedrock into spinning discs of molten magma.', flavorVerb: 'hurls a glowing shuriken of molten lava at', minLevel: 8, maxLevel: 12, elementType: 'Lava' },
  { name: 'Airbending', category: 'Air Nomads', description: 'Evades attacks on air scooters and blasts hurricane gusts.', flavorVerb: 'blasts a slicing cyclone of wind at', minLevel: 5, maxLevel: 11, elementType: 'Air' },
  { name: 'Spirit-Energy Bending', category: 'Avatar Lineage', description: 'Channels raw harmonic light capable of overpowering rival elements.', flavorVerb: 'unleashes blinding harmonic spirit-energy at', minLevel: 9, maxLevel: 12, elementType: 'Spirit' },
  { name: 'Chi-Blocking Acrobatics', category: 'Non-Bender', description: 'No bending—but lightning-fast nerve strikes paralyze benders mid-stance.', flavorVerb: 'strikes vital chi pressure-points on', minLevel: 3, maxLevel: 8, elementType: 'Chi' },
];

const SPIDERMAN_POWERS: PowerTemplate[] = [
  { name: 'Radioactive Spider-Sense & Wall-Crawling', category: 'Spider-Totem', description: 'Precognitive danger tingles, proportional spider strength, and acrobatic grace.', flavorVerb: 'vaults off walls with spider-agility against', minLevel: 7, maxLevel: 11 },
  { name: 'Bio-Electric Venom Blast & Camouflage', category: 'Spider-Totem', description: 'Turns invisibly translucent and discharges paralyzing bio-electricity.', flavorVerb: 'uncloaks and delivers a bio-electric Venom Strike to', minLevel: 7, maxLevel: 12 },
  { name: 'Black Symbiote Suit', category: 'Symbiote', description: 'Living alien suit amplifying aggression, reach, and durability.', flavorVerb: 'slams writhing symbiote coils into', minLevel: 8, maxLevel: 12 },
  { name: 'Goblin Formula & Glider Instincts', category: 'Oscorp Serum', description: 'Maniacal strength, razor reflexes, and high-speed aerial bombs.', flavorVerb: 'swoops in with Oscorp fury against', minLevel: 6, maxLevel: 10 },
  { name: 'Mechanical Tentacle Harness', category: 'Oscorp Tech', description: 'Four neural-linked titanium arms crush walls and parry blows.', flavorVerb: 'whips titanium actuator arms at', minLevel: 6, maxLevel: 10 },
  { name: 'Electro-Static Surge', category: 'High-Voltage', description: 'Rides NYC power grids and arcs blinding blue bolts.', flavorVerb: 'discharges a transformer-level lightning bolt at', minLevel: 6, maxLevel: 11 },
  { name: 'Sand-Particle Morphing', category: 'Elemental Rogue', description: 'Dissolves into swirling grit and forms colossal sandstone hammers.', flavorVerb: 'slams a massive sand-hammer into', minLevel: 6, maxLevel: 10 },
  { name: 'Daily Bugle Street Survivor', category: 'Street-Level', description: 'Unpowered New Yorker with grit, fire escapes, and sharp eyes.', flavorVerb: 'scraps fiercely with', minLevel: 1, maxLevel: 5 },
];

const BATMAN_POWERS: PowerTemplate[] = [
  { name: 'League of Shadows Ninjutsu', category: 'Vigilante Master', description: 'Silent rooftop ambushes, smoke bombs, and surgical hand-to-hand takedowns.', flavorVerb: 'drops from Gotham shadows onto', minLevel: 6, maxLevel: 10 },
  { name: 'WayneTech Utility Arsenal', category: 'Gadgeteer', description: 'Grapple lines, thermal lenses, and electrified batarang precision.', flavorVerb: 'deploys tactical WayneTech gadgets against', minLevel: 6, maxLevel: 10 },
  { name: 'Venom-Pump Super Strength', category: 'Chem-Enhanced', description: 'Emerald combat serum surges raw bone-breaking strength.', flavorVerb: 'triggers a surge of Venom strength to crush', minLevel: 7, maxLevel: 11 },
  { name: 'Fear-Toxin Alchemy', category: 'Rogue Chemist', description: 'Releases nightmare gas causing rivals to hallucinate their worst terrors.', flavorVerb: 'blinds with hallucination gas', minLevel: 5, maxLevel: 9 },
  { name: 'Botanical Pheromone Control', category: 'Bio-Rogue', description: 'Summons strangling Gotham greenhouse vines and hypnotic toxins.', flavorVerb: 'commands thorny Gotham vines to ensnare', minLevel: 6, maxLevel: 10 },
  { name: 'Sub-Zero Cryo Engineering', category: 'Cryo-Tech', description: 'Reinforced thermal suit paired with flash-freeze blasts.', flavorVerb: 'coats the ground in brittle ice beneath', minLevel: 5, maxLevel: 9 },
  { name: 'Lazarus Pit Resilience', category: 'Al Ghul', description: 'Supernatural poise, master swordsmanship, and rapid recovery.', flavorVerb: 'strikes with ancient assassin precision at', minLevel: 6, maxLevel: 10 },
  { name: 'Gotham Alley Brawler', category: 'Street-Level', description: 'Pure Crime Alley toughness and ruthless survival instinct.', flavorVerb: 'corners in the wet alleyways', minLevel: 2, maxLevel: 6 },
];

const MORTAL_KOMBAT_POWERS: PowerTemplate[] = [
  { name: 'Netherrealm Hellfire', category: 'Shirai Ryu', description: 'Ignites chains and fists in vengeance-fueled spectral flame.', flavorVerb: 'engulfs in Netherrealm hellfire', minLevel: 7, maxLevel: 11 },
  { name: 'Lin Kuei Cryomancy', category: 'Lin Kuei', description: 'Freezes opponents solid and shatters ice clones in melee.', flavorVerb: 'fires a freezing cryomancer blast at', minLevel: 7, maxLevel: 11 },
  { name: 'Thunder-God Lightning', category: 'Elder Realm', description: 'Teleports in crackling thunderclaps and unleashes white arcs.', flavorVerb: 'blasts Elder-Realm lightning through', minLevel: 8, maxLevel: 12 },
  { name: 'Shaolin Dragon Fire', category: 'White Lotus', description: 'Bicycle-kick flurries culminating in blazing dragon fireballs.', flavorVerb: 'launches a Shaolin dragon fireball at', minLevel: 7, maxLevel: 11 },
  { name: 'Soul-Stealing Sorcery', category: 'Outworld Magic', description: 'Drains emerald spirit energy and mimics fallen fighters.', flavorVerb: 'rips emerald soul-energy from', minLevel: 7, maxLevel: 12 },
  { name: 'Tarkatan Arm-Blades', category: 'Tarkatan', description: 'Serrated bone blades erupt from both forearms in berserk combos.', flavorVerb: 'slashes wildly with serrated arm-blades at', minLevel: 6, maxLevel: 10 },
  { name: 'Saurian Acid & Invisibility', category: 'Zaterran', description: 'Shimmers unseen before spitting flesh-melting emerald acid.', flavorVerb: 'spits sizzling corrosive acid at', minLevel: 5, maxLevel: 9 },
  { name: 'Shadow-Kick Stunt Force', category: 'Earthrealm', description: 'Glowing green kinetic energy wraps fists and acrobatic kicks.', flavorVerb: 'delivers a glowing green shadow-kick to', minLevel: 5, maxLevel: 9 },
];

interface LanternRingDef {
  color: string;
  corpsName: string;
  emotion: string;
  description: string;
  flavorVerb: string;
  minLevel: number;
  maxLevel: number;
}

const LANTERN_RINGS: Record<string, LanternRingDef> = {
  green: {
    color: 'Green',
    corpsName: 'Green Lantern Ring (Willpower)',
    emotion: 'Willpower',
    description: 'Forges emerald hard-light constructs fueled by unyielding courage and resolve.',
    flavorVerb: 'slams a blazing emerald hard-light construct into',
    minLevel: 7,
    maxLevel: 12,
  },
  yellow: {
    color: 'Yellow',
    corpsName: 'Sinestro Corps Ring (Fear)',
    emotion: 'Fear',
    description: 'Channels terrifying amber nightmare constructs fed by the dread of rivals.',
    flavorVerb: 'hurls terrifying yellow fear-constructs at',
    minLevel: 7,
    maxLevel: 12,
  },
  red: {
    color: 'Red',
    corpsName: 'Red Lantern Ring (Rage)',
    emotion: 'Rage',
    description: 'Ignites boiling crimson plasma fueled by unrelenting fury and vengeance.',
    flavorVerb: 'spews scorching crimson rage-plasma across',
    minLevel: 7,
    maxLevel: 12,
  },
  blue: {
    color: 'Blue',
    corpsName: 'Blue Lantern Ring (Hope)',
    emotion: 'Hope',
    description: 'Radiates serene sapphire light that shields allies and bolsters resolve.',
    flavorVerb: 'blasts purifying sapphire hope-light at',
    minLevel: 6,
    maxLevel: 11,
  },
  violet: {
    color: 'Violet',
    corpsName: 'Star Sapphire Ring (Love)',
    emotion: 'Love',
    description: 'Crystallizes fierce violet passion into lethal amethyst tether-constructs.',
    flavorVerb: 'binds in razor-sharp violet crystal constructs',
    minLevel: 6,
    maxLevel: 11,
  },
  orange: {
    color: 'Orange',
    corpsName: 'Orange Lantern Ring (Avarice)',
    emotion: 'Greed',
    description: 'Manifests ravenous orange constructs bent on claiming every weapon and life.',
    flavorVerb: 'unleashes greedy orange energy-phantoms at',
    minLevel: 7,
    maxLevel: 12,
  },
  indigo: {
    color: 'Indigo',
    corpsName: 'Indigo Tribe Staff & Ring (Compassion)',
    emotion: 'Compassion',
    description: 'Teleports in indigo flares and channels the light of rival rings nearby.',
    flavorVerb: 'channels an indigo teleport-strike against',
    minLevel: 6,
    maxLevel: 11,
  },
  white: {
    color: 'White',
    corpsName: 'White Lantern Ring (Life)',
    emotion: 'Life',
    description: 'An extraordinarily rare incandescent ring commanding the full emotional spectrum.',
    flavorVerb: 'unleashes blinding prismatic White-Light energy at',
    minLevel: 10,
    maxLevel: 12,
  },
  black: {
    color: 'Black',
    corpsName: 'Black Lantern Ring (Death)',
    emotion: 'Death',
    description: 'Pulses with cold necrotic blackness that drains warmth from living hearts.',
    flavorVerb: 'lashes with chilling Black-Lantern tendrils at',
    minLevel: 9,
    maxLevel: 12,
  },
};

function pickLanternRing(t: TributeState, rng: () => number): LanternRingDef {
  // Rare White or Black ring (4% each for extreme personalities)
  if (t.morality === 'good' && t.courage === 'brave' && rng() < 0.08) return LANTERN_RINGS.white;
  if (t.morality === 'evil' && t.courage === 'cowardly' && rng() < 0.08) return LANTERN_RINGS.black;

  if (t.morality === 'good') {
    if (t.courage === 'brave') return rng() < 0.65 ? LANTERN_RINGS.green : LANTERN_RINGS.blue;
    if (t.courage === 'cowardly') return rng() < 0.55 ? LANTERN_RINGS.blue : LANTERN_RINGS.indigo;
    return rng() < 0.5 ? LANTERN_RINGS.violet : LANTERN_RINGS.blue;
  }
  if (t.morality === 'evil') {
    if (t.courage === 'brave') return rng() < 0.55 ? LANTERN_RINGS.yellow : LANTERN_RINGS.red;
    if (t.courage === 'cowardly') return rng() < 0.55 ? LANTERN_RINGS.orange : LANTERN_RINGS.yellow;
    return rng() < 0.5 ? LANTERN_RINGS.red : LANTERN_RINGS.orange;
  }
  // Neutral
  if (t.courage === 'brave') return rng() < 0.65 ? LANTERN_RINGS.green : LANTERN_RINGS.violet;
  if (t.courage === 'cowardly') return rng() < 0.5 ? LANTERN_RINGS.orange : LANTERN_RINGS.indigo;
  const midPool = [LANTERN_RINGS.green, LANTERN_RINGS.indigo, LANTERN_RINGS.violet, LANTERN_RINGS.yellow];
  return midPool[Math.floor(rng() * midPool.length)];
}

function getPoolForMode(mode: SuperpowerMode): PowerTemplate[] {
  switch (mode) {
    case 'xmen': return XMEN_POWERS;
    case 'marvel': return MARVEL_POWERS;
    case 'dc': return DC_POWERS;
    case 'elemental': return ELEMENTAL_POWERS;
    case 'spiderman': return SPIDERMAN_POWERS;
    case 'batman': return BATMAN_POWERS;
    case 'mortal_kombat': return MORTAL_KOMBAT_POWERS;
    case 'green_lantern': return [];
  }
}

export function getOriginStoryTitle(mode: SuperpowerMode): { title: string; subtitle: string; intro: string } {
  switch (mode) {
    case 'xmen':
      return {
        title: 'Mutant Origin Stories',
        subtitle: 'Cerebro X-Gene Awakening Manifest',
        intro: 'Before the Danger Room opens, Cerebro scans every tribute and catalogs their awakened X-Gene mutation and Omega Power Rating (0–12).',
      };
    case 'green_lantern':
      return {
        title: 'Lantern Ring Selection',
        subtitle: 'Emotional Spectrum Choosing Ceremony on Oa',
        intro: 'Power Rings streak across the Central Power Battery of Oa, locking onto each tribute’s deepest morality, courage, and emotional resonance.',
      };
    case 'elemental':
      return {
        title: 'Elemental Awakening',
        subtitle: 'Harmonic Convergence Bending Manifest',
        intro: 'Spirit energy surges across the temple courtyard, revealing each tribute’s innate elemental bending affinity and mastery level (0–12).',
      };
    case 'marvel':
      return {
        title: 'Marvel Origin Stories',
        subtitle: 'S.H.I.E.L.D. Superhuman Threat Dossier',
        intro: 'Cosmic rays, gamma bursts, Stark tech, and mystic artifacts bestow every tribute with a signature Marvel power set and Power Level (0–12).',
      };
    case 'dc':
      return {
        title: 'DC Metahuman Origins',
        subtitle: 'Watchtower Metahuman Classification',
        intro: 'From Speed Force strikes to Kryptonian solar cells and Olympian blessings, Watchtower logs each tribute’s metahuman origin and Power Level (0–12).',
      };
    case 'spiderman':
      return {
        title: 'Spider-Verse & Oscorp Origins',
        subtitle: 'Daily Bugle Enhanced Incident File',
        intro: 'Oscorp experiments, radioactive bites, and alien symbiotes grant every tribute their NYC power or street-level edge.',
      };
    case 'batman':
      return {
        title: 'Gotham Dossiers',
        subtitle: 'Batcomputer Vigilante & Rogue Profiles',
        intro: 'Inside the Batcave, every tribute’s signature Gotham combat specialty, rogue serum, or WayneTech edge is cataloged.',
      };
    case 'mortal_kombat':
      return {
        title: 'Kombatant Origins',
        subtitle: 'Outworld Tournament Fighter Manifest',
        intro: 'Shang Tsung’s tournament gong rings out as every tribute’s realm magic, martial discipline, and Kombat Power Level (0–12) are revealed.',
      };
  }
}

/**
 * Assigns every tribute in `state` a superpower/ring/elemental power and returns an Origin Stories page.
 */
export function assignSuperpowersAndBuildPage(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string,
  buildRosterSnapshot: (state: EngineState) => TributeSnapshot[]
): SimulationPage | null {
  const mode = getSuperpowerModeForBiome(state.config.arenaThemeId ?? 'classic');
  if (!mode) return null;

  const meta = getOriginStoryTitle(mode);
  const entries: LogEntry[] = [
    {
      id: makeEntryId(),
      category: 'gamemaker',
      text: meta.intro,
    },
  ];

  const pool = getPoolForMode(mode);
  const shuffledPool = [...pool].sort(() => rng() - 0.5);
  let poolCursor = 0;

  for (const tid of state.tributeOrder) {
    const t = state.tributes[tid];
    if (!t) continue;

    if (mode === 'green_lantern') {
      const ring = pickLanternRing(t, rng);
      const level = Math.min(
        12,
        Math.max(
          0,
          ring.minLevel + Math.floor(rng() * (ring.maxLevel - ring.minLevel + 1))
        )
      );
      t.powerName = ring.corpsName;
      t.powerCategory = `${ring.emotion} Spectrum`;
      t.powerDescription = ring.description;
      t.powerLevel = level;
      t.lanternColor = ring.color;
      t.powerEvolutions = [];
      entries.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `A blazing ${ring.color} ring streaks across Oa and locks onto ${t.name}'s hand: "${t.name} of District ${t.district}—you have the capacity for great ${ring.emotion.toLowerCase()}." (${ring.corpsName} · Power Lv ${level}/12 — ${ring.description})`,
        involvedIds: [t.id],
      });
    } else {
      const tpl = shuffledPool[poolCursor % shuffledPool.length];
      poolCursor++;
      const statAvg = (t.str + t.dex + t.int + t.cha) / 4;
      const statTilt = statAvg >= 7.5 ? 1 : statAvg <= 3.5 ? -1 : 0;
      const rawLv =
        tpl.minLevel +
        Math.floor(rng() * (tpl.maxLevel - tpl.minLevel + 1)) +
        statTilt;
      const level = Math.max(0, Math.min(12, rawLv));

      t.powerName = tpl.name;
      t.powerCategory = tpl.category;
      t.powerDescription = tpl.description;
      t.powerLevel = level;
      if (tpl.elementType) t.elementType = tpl.elementType;
      t.powerEvolutions = [];

      entries.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `${t.name} (District ${t.district}) awakens ${tpl.name} [${tpl.category} · Power Lv ${level}/12] — ${tpl.description}`,
        involvedIds: [t.id],
      });
    }
  }

  const snap = buildRosterSnapshot(state);
  const arena = getArenaTheme(state.config.arenaThemeId);

  return {
    id: `origin-stories-${Date.now()}`,
    kind: 'training',
    title: meta.title,
    subtitle: `${arena.name} · ${meta.subtitle}`,
    dayNumber: 0,
    arenaThemeId: state.config.arenaThemeId,
    bannerLocation: 'cornucopia',
    entries,
    rosterSnapshot: snap,
    startRosterSnapshot: snap,
    isOriginStoriesPage: true,
  };
}

/**
 * Returns the combat bonus added by a tribute's Superpower Level (0..12).
 * Scales cleanly (+0 to +7.2) so high-level powers feel heroic while stats/allies still matter.
 */
export function getSuperpowerCombatBonus(t: TributeState): number {
  if (t.powerLevel === undefined || t.powerLevel <= 0) return 0;
  return t.powerLevel * 0.6;
}

/**
 * Returns a dramatic flavor phrase describing a tribute using their superpower in combat, or null.
 */
export function getSuperpowerCombatFlavor(t: TributeState): string | null {
  if (!t.powerName || (t.powerLevel ?? 0) <= 0) return null;
  if (t.lanternColor) {
    return `channeling their ${t.lanternColor} Lantern Ring (Lv ${t.powerLevel})`;
  }
  if (t.elementType) {
    return `unleashing ${t.powerName} (Lv ${t.powerLevel})`;
  }
  return `unleashing ${t.powerName} (Lv ${t.powerLevel})`;
}

/**
 * Chance for a living superpowered tribute to evolve/awaken their power mid-game
 * after combat survival, injuries, or kills.
 */
export function tryEvolveSuperpowersForPhase(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string
): LogEntry[] {
  const mode = getSuperpowerModeForBiome(state.config.arenaThemeId ?? 'classic');
  if (!mode) return [];

  const logs: LogEntry[] = [];
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && t.powerName && (t.powerLevel ?? 0) < 12);

  for (const t of living) {
    // Higher evolution odds if injured, veteran of kills, or dormant (Lv 0-2)
    let odds = 0.045;
    if ((t.powerLevel ?? 0) <= 2) odds += 0.09;
    if (t.criticalInjuries.length > 0) odds += 0.05;
    if (t.kills >= 2) odds += 0.04;
    if (rng() > odds) continue;

    const oldLv = t.powerLevel ?? 0;
    const gain = oldLv <= 2 && rng() < 0.5 ? 2 : 1;
    const newLv = Math.min(12, oldLv + gain);
    t.powerLevel = newLv;
    const note =
      oldLv === 0
        ? `Latent awakening → Lv ${newLv}`
        : `Power surge Lv ${oldLv} → Lv ${newLv}`;
    t.powerEvolutions = [...(t.powerEvolutions ?? []), note];

    let text: string;
    if (mode === 'green_lantern') {
      text = `${t.name}'s ${t.powerName} blazes with blinding emotional resonance, surging to Power Level ${newLv}/12!`;
    } else if (mode === 'elemental') {
      text = `Under the pressure of survival, ${t.name} achieves a breakthrough in ${t.powerName}, ascending to Power Level ${newLv}/12!`;
    } else if (oldLv <= 2) {
      text = `Pushed to the brink, ${t.name}'s dormant ${t.powerName} violently awakens, skyrocketing from Level ${oldLv} to Level ${newLv}/12!`;
    } else {
      text = `${t.name} pushes past their limits, evolving ${t.powerName} to Power Level ${newLv}/12!`;
    }

    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text,
      involvedIds: [t.id],
    });
  }
  return logs;
}

// ============================================================================
// 2. ARCTIC HORROR STATION ("THE THING") ASSIMILATION MECHANIC
// ============================================================================

/**
 * Checks whether a death cause in `arctic_station` was caused by a Thing entity.
 */
export function isThingCausedDeath(
  arenaTheme: string,
  causeOfDeath: string,
  killer?: TributeState | null
): boolean {
  if (arenaTheme !== 'arctic_station') return false;
  if (killer?.isAssimilatedThing) return true;
  return /\b(thing|assimilation|imitation|kennel|blood-test|outpost organism|shape-?shift|mimic)\b/i.test(
    causeOfDeath
  );
}

/**
 * Initializes the Arctic Horror Station "Thing" ecosystem:
 * ensures Outpost 31 paranoia is active and seeds covert infection readiness.
 */
export function initArcticThingIfNeeded(state: EngineState): void {
  if (state.config.arenaThemeId !== 'arctic_station') return;
  if (state.arcticThingInitialized) return;
  state.arcticThingInitialized = true;
}

/**
 * Assimilates a victim into a Thing:
 * - They are dead (`alive = false`, cannot win, counted as dead/assimilated)
 * - Marked `isAssimilatedThing = true`, `thingRevealed = true` (magenta card glow!)
 * - They continue infiltrating/operating alongside their team until destroyed by fire/combat.
 */
export function markTributeAssimilated(
  t: TributeState,
  sourceDesc: string
): void {
  t.isAssimilatedThing = true;
  t.thingRevealed = true;
  t.causeOfDeath = `Assimilated by The Thing (${sourceDesc})`;
}

/**
 * Runs once per Day/Night phase in `arctic_station`:
 * 1. If no Thing tribute exists yet after Day 1, an isolated tribute can be ambushed & assimilated by the Outpost Organism.
 * 2. Active assimilated Things (`isAssimilatedThing && !thingDestroyed`) continue stalking alongside their former teammates
 *    or nearby tributes—attempting to secretly assimilate an isolated victim OR triggering a tense Copper-Wire Blood Test!
 */
export function processArcticThingPhase(
  state: EngineState,
  phaseLabel: string,
  rng: () => number,
  makeEntryId: () => string,
  killAndRecord: (
    victim: TributeState,
    cause: string,
    killer: TributeState | null,
    phaseLabel: string
  ) => void
): LogEntry[] {
  if (state.config.arenaThemeId !== 'arctic_station') return [];
  initArcticThingIfNeeded(state);

  const logs: LogEntry[] = [];
  const allTributes = state.tributeOrder.map((id) => state.tributes[id]).filter(Boolean);
  const livingHumans = allTributes.filter((t) => t.alive && !t.isAssimilatedThing);
  if (livingHumans.length <= 1) return [];

  // Active assimilated Things that have NOT been permanently incinerated yet
  // (We use `isInfiltratorThing` as the "still active / not yet incinerated" flag!)
  const activeThings = allTributes.filter((t) => t.isAssimilatedThing && t.isInfiltratorThing);

  // Move active Things along with their former team (or roam randomly)
  for (const thing of activeThings) {
    if (thing.teamId && state.teams[thing.teamId]) {
      const team = state.teams[thing.teamId];
      const liveMate = team.memberIds
        .map((id) => state.tributes[id])
        .find((m) => m && m.alive);
      if (liveMate) {
        thing.location = liveMate.location;
      }
    } else {
      const locs: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
      thing.location = locs[Math.floor(rng() * locs.length)];
    }
  }

  // Case A: First outbreak — if no active Thing exists yet and Day >= 1, 28% chance the Outpost Organism strikes a lone tribute
  if (activeThings.length === 0 && state.dayNumber >= 1 && rng() < 0.32) {
    // Prefer solo tributes or someone separated
    const candidates = livingHumans.filter((t) => !t.teamId);
    const pool = candidates.length > 0 ? candidates : livingHumans;
    const victim = pool[Math.floor(rng() * pool.length)];
    if (victim && livingHumans.length > 1) {
      victim.isAssimilatedThing = true;
      victim.thingRevealed = true;
      victim.isInfiltratorThing = true;
      killAndRecord(victim, 'Assimilated by The Thing in the snowdrifts', null, phaseLabel);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `In the howling whiteout near Outpost 31, ${victim.name} is cornered by a grotesque shape-shifting Thing and assimilated! Though ${victim.name} is dead and can no longer win, the Thing now wears ${victim.name}'s exact form and continues moving through the station.`,
        involvedIds: [victim.id],
        diedIds: [victim.id],
        assimilatedIds: [victim.id],
      });
      return logs;
    }
  }

  // Case B: Each active Thing operates alongside teammates / nearby tributes
  for (const thing of activeThings) {
    const nearbyHumans = livingHumans.filter(
      (h) => h.alive && h.location === thing.location
    );
    if (nearbyHumans.length === 0) continue;

    // Prefer former teammates first (since Things continue operating as members of their team!)
    const teammates = nearbyHumans.filter((h) => thing.teamId && h.teamId === thing.teamId);
    const targetPool = teammates.length > 0 ? teammates : nearbyHumans;
    const target = targetPool[Math.floor(rng() * targetPool.length)];
    if (!target) continue;

    const roll = rng();
    if (roll < 0.34 && livingHumans.length > 1) {
      // Thing ambushes & assimilates target!
      const resistScore = target.str + target.dex + (target.weaponId ? 3 : 0) + rng() * 6;
      const thingPower = 11 + rng() * 6;
      if (resistScore > thingPower) {
        // Human fights off & incinerates the Thing!
        thing.isInfiltratorThing = false; // Permanently destroyed!
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `${target.name} catches the assimilated ${thing.name}-Thing sprouting grotesque tendrils mid-camp and torch-destroys the imitation permanently!`,
          involvedIds: [target.id, thing.id],
          assimilatedIds: [thing.id],
        });
      } else {
        target.isAssimilatedThing = true;
        target.thingRevealed = true;
        target.isInfiltratorThing = true;
        killAndRecord(target, `Assimilated by the ${thing.name}-Thing`, thing, phaseLabel);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `Operating seamlessly alongside ${teammates.length > 0 ? 'their team' : 'the survivors'}, the assimilated ${thing.name}-Thing splits open and assimilates ${target.name}! ${target.name} is dead and now walks as a Thing too.`,
          involvedIds: [thing.id, target.id],
          diedIds: [target.id],
          assimilatedIds: [thing.id, target.id],
        });
      }
    } else if (roll < 0.56) {
      // Copper-wire blood test encounter!
      const passesTest = target.int + rng() * 6 >= 9;
      if (passesTest) {
        thing.isInfiltratorThing = false; // Exposed and torched!
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `${target.name} heats a copper wire and performs a tense blood test—${thing.name}'s blood sample shrieks and leaps from the petri dish! ${target.name} torches the exposed ${thing.name}-Thing before it can strike.`,
          involvedIds: [target.id, thing.id],
          assimilatedIds: [thing.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `Paranoia grips the outpost as the assimilated ${thing.name}-Thing continues posing calmly beside ${target.name}, blending in without arousing suspicion.`,
          involvedIds: [thing.id, target.id],
          assimilatedIds: [thing.id],
        });
      }
    }
  }

  return logs;
}

// ============================================================================
// 3. GODZILLA (TOKYO) LIVING KAIJU ECOSYSTEM & CUSTOM EPILOGUES
// ============================================================================

export interface GuestKaijuDef {
  id: string;
  name: string;
  title: string;
  arrivalText: string;
  roamMoveVerb: string;
  rampageDeathVerb: string;
  injuryKind: 'burn' | 'blunt' | 'claw_gash' | 'poison';
  injuryPhrase: (partLabel: string) => string;
  escapePhrase: string;
  clashIntro: string;
  clashDeathVerb: string;
  clashInjuryPhrase: (partLabel: string) => string;
  godzillaWinText: string;
}

export const GODZILLA_GUEST_KAIJU: GuestKaijuDef[] = [
  {
    id: 'ghidorah',
    name: 'King Ghidorah',
    title: 'The Three-Headed Golden Terror',
    arrivalText: 'Golden gravity beams split the storm clouds as King Ghidorah descends from the upper atmosphere over Tokyo!',
    roamMoveVerb: 'soars on hurricane-force golden wings into',
    rampageDeathVerb: 'vaporized by King Ghidorah’s golden gravity beams',
    injuryKind: 'burn',
    injuryPhrase: (part) => `is seared across their ${part} by King Ghidorah’s grazing golden gravity lightning`,
    escapePhrase: 'dives beneath a collapsed subway stairwell just as golden lightning shatters the avenue overhead',
    clashIntro: 'Godzilla and King Ghidorah collide in a cataclysmic clash of blue atomic breath and golden gravity lightning!',
    clashDeathVerb: 'vaporized in the crossfire of Godzilla vs. King Ghidorah',
    clashInjuryPhrase: (part) => `is scorched across their ${part} by stray gravity arcs during Godzilla vs. King Ghidorah`,
    godzillaWinText: 'Godzilla blasts a point-blank spiral atomic ray across Ghidorah’s wings, forcing the three-headed dragon to retreat back into the storm clouds!',
  },
  {
    id: 'mothra',
    name: 'Mothra',
    title: 'Queen of the Monsters',
    arrivalText: 'Twin divine melodies echo across Tokyo as Mothra unfurls luminous golden wings above the shattered skyline!',
    roamMoveVerb: 'glides on shimmering luminous wings into',
    rampageDeathVerb: 'swept into collapsing rubble by Mothra’s hurricane wing-gusts',
    injuryKind: 'blunt',
    injuryPhrase: (part) => `is hurled against a steel girder by Mothra’s gale-force downdraft, brutally battering their ${part}`,
    escapePhrase: 'anchors behind a reinforced concrete pillar until Mothra’s blinding wing-gale passes',
    clashIntro: 'Mothra dives through glittering clouds of reflective scales to intercept Godzilla amidst the burning towers!',
    clashDeathVerb: 'crushed by collapsing skyscrapers during Godzilla vs. Mothra',
    clashInjuryPhrase: (part) => `is battered across their ${part} by falling masonry during Godzilla vs. Mothra`,
    godzillaWinText: 'Blinded briefly by Mothra’s golden scales, Godzilla unleashes a nuclear pulse that sends Mothra soaring back toward Infant Island!',
  },
  {
    id: 'mechagodzilla',
    name: 'Mechagodzilla',
    title: 'Cybernetic Apex Titan',
    arrivalText: 'Steel thrusters roar from the horizon as Mechagodzilla lands, locking crimson optical lasers onto the city!',
    roamMoveVerb: 'stomps with earth-shaking titanium thrusters into',
    rampageDeathVerb: 'obliterated by Mechagodzilla’s full-salvo finger missiles',
    injuryKind: 'burn',
    injuryPhrase: (part) => `is grazed across their ${part} by Mechagodzilla’s scorching prism-laser sweep`,
    escapePhrase: 'rolls into a subterranean transit arcade right before finger-missiles flatten the block',
    clashIntro: 'Godzilla charges straight into Mechagodzilla’s rainbow-beam barrage as skyscrapers shear in half around them!',
    clashDeathVerb: 'caught in the detonating crossfire of Godzilla vs. Mechagodzilla',
    clashInjuryPhrase: (part) => `is burned across their ${part} by exploding missile shrapnel during Godzilla vs. Mechagodzilla`,
    godzillaWinText: 'Godzilla rips through Mechagodzilla’s shoulder cannons and melts its titanium reactor core into slag!',
  },
  {
    id: 'rodan',
    name: 'Rodan',
    title: 'The Fire Demon',
    arrivalText: 'A sonic boom shatters every remaining window in Tokyo as volcanic demon Rodan screams low over the district!',
    roamMoveVerb: 'screeches overhead at supersonic speed into',
    rampageDeathVerb: 'incinerated by the superheated shockwave of Rodan’s sonic flyby',
    injuryKind: 'burn',
    injuryPhrase: (part) => `is blistered across their ${part} by the scorching volcanic wake of Rodan’s low dive`,
    escapePhrase: 'drops flat behind a reinforced seawall as Rodan’s flaming shockwave blasts overhead',
    clashIntro: 'Rodan swoops in a blaze of volcanic embers straight into Godzilla’s path as shockwaves flatten entire city blocks!',
    clashDeathVerb: 'incinerated in the blazing shockwaves of Godzilla vs. Rodan',
    clashInjuryPhrase: (part) => `is seared across their ${part} by volcanic fallout during Godzilla vs. Rodan`,
    godzillaWinText: 'Godzilla clips Rodan mid-dive with a sweeping tail slam and atomic blast, driving the fire demon back toward Mount Aso!',
  },
  {
    id: 'anguirus',
    name: 'Anguirus',
    title: 'The Spiked Burrower',
    arrivalText: 'Asphalt buckles and bursts skyward as the armored ankylosaur Kaiju Anguirus charges into the sector!',
    roamMoveVerb: 'barrels through crumbling avenues into',
    rampageDeathVerb: 'crushed beneath Anguirus’s rolling spiked-carapace charge',
    injuryKind: 'blunt',
    injuryPhrase: (part) => `is slammed by flying concrete slabs from Anguirus’s thunderous charge, fracturing their ${part}`,
    escapePhrase: 'vaults onto an elevated pedestrian bridge seconds before Anguirus’s spiked tail smashes the street below',
    clashIntro: 'Anguirus curls into a thunderous spiked boulder and slams headlong into Godzilla’s flank!',
    clashDeathVerb: 'flattened beneath collapsing avenues during Godzilla vs. Anguirus',
    clashInjuryPhrase: (part) => `is struck across their ${part} by tumbling boulders during Godzilla vs. Anguirus`,
    godzillaWinText: 'Godzilla pins Anguirus with colossal strength and sends the battered spiked titan retreating back underground!',
  },
  {
    id: 'gigan',
    name: 'Gigan',
    title: 'Cyborg Space Hunter',
    arrivalText: 'A crimson visor flashes through the smoke as the scythe-armed cyborg Kaiju Gigan drops from orbit!',
    roamMoveVerb: 'jets on shrieking alien thrusters into',
    rampageDeathVerb: 'bisected by Gigan’s spinning chest buzzsaw and razor hooks',
    injuryKind: 'claw_gash',
    injuryPhrase: (part) => `is deeply slashed across their ${part} by razor steel shrapnel sheared loose by Gigan’s scythes`,
    escapePhrase: 'sprints through a shattered parking deck as Gigan’s visor laser slices the street behind them',
    clashIntro: 'Sparks explode across the avenue as Gigan’s titanium scythes clash against Godzilla’s atomic-charged dorsal plates!',
    clashDeathVerb: 'shredded in the violent crossfire of Godzilla vs. Gigan',
    clashInjuryPhrase: (part) => `is gashed across their ${part} by flying titanium shrapnel during Godzilla vs. Gigan`,
    godzillaWinText: 'Godzilla grabs Gigan’s hook-arm and blasts his visor point-blank, sending the damaged cyborg rocketing back into space!',
  },
  {
    id: 'king_kong',
    name: 'King Kong',
    title: 'Ruler of Skull Island',
    arrivalText: 'A thunderous chest-beat rattles Tokyo’s foundations as King Kong leaps from the bay onto the shattered highway!',
    roamMoveVerb: 'bounds across shattered rooftops into',
    rampageDeathVerb: 'flattened beneath a concrete highway overpass hurled by King Kong',
    injuryKind: 'blunt',
    injuryPhrase: (part) => `is clipped across their ${part} by shattering highway debris hurled by King Kong`,
    escapePhrase: 'scrambles beneath a steel rail trestle just as King Kong’s titanic fist craters the boulevard',
    clashIntro: 'King Kong swings a glowing charged battle-axe straight into Godzilla’s atomic breath as the two Alphas shake Tokyo to its bedrock!',
    clashDeathVerb: 'crushed in the skyscraper-shattering brawl of Godzilla vs. King Kong',
    clashInjuryPhrase: (part) => `is battered across their ${part} by collapsing steel beams during Godzilla vs. King Kong`,
    godzillaWinText: 'After a brutal skyscraper-shattering brawl, Godzilla forces a wounded King Kong to leap back across the bay!',
  },
  {
    id: 'hedorah',
    name: 'Hedorah',
    title: 'The Smog Monster',
    arrivalText: 'Choking sulfuric sludge rains from the clouds as the towering crimson-eyed Smog Monster Hedorah oozes across Tokyo!',
    roamMoveVerb: 'oozes in a billowing tide of toxic smog into',
    rampageDeathVerb: 'dissolved by Hedorah’s corrosive sulfuric smog-mist',
    injuryKind: 'poison',
    injuryPhrase: () => 'inhales a searing plume of Hedorah’s corrosive sulfuric smog, suffering severe toxic poisoning',
    escapePhrase: 'covers their face with a damp jacket and sprints upwind ahead of Hedorah’s acid mist',
    clashIntro: 'Godzilla wades into clouds of boiling toxic sludge to trade devastating blows with the towering Smog Monster Hedorah!',
    clashDeathVerb: 'dissolved in the boiling toxic fallout of Godzilla vs. Hedorah',
    clashInjuryPhrase: () => 'is overcome by toxic sulfuric vapor billowing out of Godzilla vs. Hedorah',
    godzillaWinText: 'Godzilla superheats the skyline with sustained atomic fire, dehydrating Hedorah into brittle ash!',
  },
  {
    id: 'biollante',
    name: 'Biollante',
    title: 'Rose-Cell Bio-Titan',
    arrivalText: 'Colossal fanged vines erupt through the subway grates as the gargantuan botanical Kaiju Biollante blooms over the ruins!',
    roamMoveVerb: 'burrows and erupts in towering fanged vines inside',
    rampageDeathVerb: 'impaled by Biollante’s razor-fanged acid tendrils',
    injuryKind: 'poison',
    injuryPhrase: () => 'is splattered by Biollante’s caustic radioactive sap, suffering virulent bio-poisoning',
    escapePhrase: 'weaves through snapping vine-tendrils and slips clear of Biollante’s creeping root network',
    clashIntro: 'Biollante’s snapping vine-jaws coil around Godzilla as radioactive sap and atomic blue fire illuminate the night!',
    clashDeathVerb: 'consumed in the radioactive crossfire of Godzilla vs. Biollante',
    clashInjuryPhrase: () => 'is poisoned by airborne radioactive spores during Godzilla vs. Biollante',
    godzillaWinText: 'Godzilla fires an atomic blast straight down Biollante’s maw, dispersing the bio-titan into glittering golden spores!',
  },
];

export const GODZILLA_OUTER_LOCS: LocationId[] = ['forest', 'field', 'lake'];

export function initGodzillaEcosystem(state: EngineState, rng: () => number): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  if (state.godzillaLocation) return;
  state.godzillaAlive = true;
  state.godzillaLocation = GODZILLA_OUTER_LOCS[Math.floor(rng() * GODZILLA_OUTER_LOCS.length)];
  state.activeGuestKaiju = null;
  state.godzillaKaijuSpawnedIds = [];
  state.godzillaKaijuJustArrived = false;
}

/**
 * Spawns one of the 9 Guest Kaiju in an outer sector where Godzilla is NOT currently located.
 * Does NOT clear out tributes from that sector — the new Kaiju simply arrives there.
 */
export function pickGodzillaKaijuArrival(
  state: EngineState,
  rng: () => number,
  forcedKaijuId?: string | null
): { kaiju: GuestKaijuDef; spawnLoc: LocationId } | null {
  if (state.config.arenaThemeId !== 'godzilla_tokyo' || state.finalEventOccurred) return null;
  initGodzillaEcosystem(state, rng);
  if (!state.godzillaAlive || state.activeGuestKaiju) return null;

  let chosen: GuestKaijuDef | undefined;
  if (forcedKaijuId) {
    chosen = GODZILLA_GUEST_KAIJU.find((k) => k.id === forcedKaijuId);
  }
  if (!chosen) {
    const used = new Set(state.godzillaKaijuSpawnedIds ?? []);
    const avail = GODZILLA_GUEST_KAIJU.filter((k) => !used.has(k.id));
    const pool = avail.length > 0 ? avail : GODZILLA_GUEST_KAIJU;
    chosen = pool[Math.floor(rng() * pool.length)];
  }

  // A Kaiju can NEVER arrive in Godzilla's current location (and never in Cornucopia!)
  const validSpawnLocs = GODZILLA_OUTER_LOCS.filter((l) => l !== state.godzillaLocation);
  const spawnLoc = validSpawnLocs[Math.floor(rng() * validSpawnLocs.length)] ?? 'lake';

  state.activeGuestKaiju = {
    id: chosen.id,
    name: chosen.name,
    location: spawnLoc,
  };
  state.godzillaKaijuSpawnedIds = [...(state.godzillaKaijuSpawnedIds ?? []), chosen.id];
  state.godzillaKaijuJustArrived = true;

  return { kaiju: chosen, spawnLoc };
}

/**
 * Each Day & Night, Godzilla and any active Guest Kaiju independently decide whether to change
 * locations using tribute-like outer-sector odds (~22%, matching tributes' 20% base outer-sector
 * movement chance). Returns whether they ended up in the same location (triggering a Fight Event!).
 */
export function moveGodzillaAndGuestKaiju(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string
): {
  logs: LogEntry[];
  clashKaiju: GuestKaijuDef | null;
  clashLocation: LocationId | null;
} {
  if (state.config.arenaThemeId !== 'godzilla_tokyo' || state.finalEventOccurred) {
    return { logs: [], clashKaiju: null, clashLocation: null };
  }
  initGodzillaEcosystem(state, rng);
  if (!state.godzillaAlive || !state.godzillaLocation) {
    return { logs: [], clashKaiju: null, clashLocation: null };
  }

  const arena = getArenaTheme('godzilla_tokyo');
  const logs: LogEntry[] = [];
  const KAIJU_MOVE_CHANCE = 0.22; // Mirrors tributes' ~20% outer-sector chance to relocate

  // 1. Godzilla movement roll (outer sectors only, never Cornucopia)
  const prevGzLoc = state.godzillaLocation;
  if (rng() < KAIJU_MOVE_CHANCE) {
    const otherOuter = GODZILLA_OUTER_LOCS.filter((l) => l !== prevGzLoc);
    const nextGzLoc = otherOuter[Math.floor(rng() * otherOuter.length)];
    state.godzillaLocation = nextGzLoc;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `Seismic footsteps rattle Tokyo as Godzilla marches from ${arena.locationLabels[prevGzLoc]} into ${arena.locationLabels[nextGzLoc]}, dorsal spines crackling with blue Cherenkov radiation!`,
    });
  } else {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `Godzilla continues prowling through ${arena.locationLabels[prevGzLoc]}, his haunting roar echoing off the shattered skyscrapers.`,
    });
  }

  // 2. Active Guest Kaiju movement roll (holds its arrival zone on the exact phase it arrived)
  if (state.activeGuestKaiju) {
    const guestDef =
      GODZILLA_GUEST_KAIJU.find((k) => k.id === state.activeGuestKaiju!.id) ??
      GODZILLA_GUEST_KAIJU[0];
    const prevKLoc = state.activeGuestKaiju.location;

    if (state.godzillaKaijuJustArrived) {
      state.godzillaKaijuJustArrived = false;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${guestDef.name} looms over ${arena.locationLabels[prevKLoc]}, claiming the shattered district as its territory.`,
      });
    } else if (rng() < KAIJU_MOVE_CHANCE) {
      const otherOuter = GODZILLA_OUTER_LOCS.filter((l) => l !== prevKLoc);
      const nextKLoc = otherOuter[Math.floor(rng() * otherOuter.length)];
      state.activeGuestKaiju = {
        ...state.activeGuestKaiju,
        location: nextKLoc,
      };
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${guestDef.name} ${guestDef.roamMoveVerb} ${arena.locationLabels[nextKLoc]}!`,
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${guestDef.name} remains stalked amid the ruins of ${arena.locationLabels[prevKLoc]}.`,
      });
    }

    // Check if Godzilla and the Guest Kaiju are now in the SAME location!
    if (state.activeGuestKaiju.location === state.godzillaLocation) {
      return {
        logs,
        clashKaiju: guestDef,
        clashLocation: state.godzillaLocation,
      };
    }
  }

  return { logs, clashKaiju: null, clashLocation: null };
}

export interface KaijuSurvivalCallbacks {
  kill: (victim: TributeState, cause: string) => void;
  injure: (
    victim: TributeState,
    kind: 'burn' | 'blunt' | 'claw_gash' | 'poison',
    customLogText: (partLabel: string) => string
  ) => void;
}

/**
 * Runs optional-chance survival checks for tributes sharing a sector with Godzilla or the active
 * Guest Kaiju during Day/Night. NOT everyone in the sector has to roll a check — each tribute has
 * a ~25% chance to cross the Kaiju's path and face a DEX-based check that can result in death,
 * critical injury, or narrow escape.
 */
export function runGodzillaSectorHazards(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string,
  targetLogs: LogEntry[],
  cb: KaijuSurvivalCallbacks
): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo' || state.finalEventOccurred) {
    return;
  }
  if (!state.godzillaAlive) return;

  const arena = getArenaTheme('godzilla_tokyo');
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  // 1. Tributes sharing Godzilla's sector (partial chance per tribute to face a survival check)
  if (state.godzillaLocation) {
    const gzLocLabel = arena.locationLabels[state.godzillaLocation];
    const inGzSector = living.filter((t) => t.alive && t.location === state.godzillaLocation);
    for (const t of inGzSector) {
      const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
      if (stillAliveCount <= 1) break;
      // Only a ~26% chance each Day/Night that this tribute crosses Godzilla's direct path
      if (rng() > 0.26) continue;

      const d = Math.max(-4, Math.min(4, t.dex));
      const deathChance = 0.24 - d * 0.035; // -4 -> 38%, 0 -> 24%, +4 -> 10%
      const injuryChance = 0.36 - d * 0.035; // -4 -> 50%, 0 -> 36%, +4 -> 22%
      const roll = rng();

      if (roll < deathChance) {
        const cause =
          rng() < 0.55
            ? 'incinerated by Godzilla’s atomic breath'
            : 'crushed beneath Godzilla’s colossal footsteps';
        targetLogs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `Godzilla sweeps ${gzLocLabel}—${t.name} fails to evade his path and is ${cause}!`,
          involvedIds: [t.id],
          diedIds: [t.id],
          orangeEventIds: [t.id],
        });
        cb.kill(t, cause);
      } else if (roll < deathChance + injuryChance) {
        const isBurn = rng() < 0.55;
        cb.injure(t, isBurn ? 'burn' : 'blunt', (partLabel) =>
          isBurn
            ? `Godzilla’s atomic heat-wave sweeps ${gzLocLabel}—${t.name} barely scrambles behind a concrete retaining wall, suffering severe radiation burns across their ${partLabel}!`
            : `Godzilla’s thunderous footsteps collapse a storefront in ${gzLocLabel}—${t.name} dives clear of the rubble but suffers a crushing blow to their ${partLabel}!`
        );
      } else {
        targetLogs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `Godzilla’s blazing blue atomic beam scorches ${gzLocLabel}, forcing ${t.name} to dive behind a collapsed overpass just in time without a scratch.`,
          involvedIds: [t.id],
          orangeEventIds: [t.id],
        });
      }
    }
  }

  // 2. Tributes sharing the active Guest Kaiju's sector (partial chance per tribute)
  if (state.activeGuestKaiju) {
    const guestDef = GODZILLA_GUEST_KAIJU.find((k) => k.id === state.activeGuestKaiju!.id);
    const kLoc = state.activeGuestKaiju.location;
    if (guestDef && kLoc !== state.godzillaLocation) {
      const kLocLabel = arena.locationLabels[kLoc];
      const inGuestSector = living.filter((t) => t.alive && t.location === kLoc);
      for (const t of inGuestSector) {
        const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
        if (stillAliveCount <= 1) break;
        // Only a ~24% chance each Day/Night that this tribute has to make a survival check
        if (rng() > 0.24) continue;

        const d = Math.max(-4, Math.min(4, t.dex));
        const deathChance = 0.22 - d * 0.03; // -4 -> 34%, 0 -> 22%, +4 -> 10%
        const injuryChance = 0.35 - d * 0.035; // -4 -> 49%, 0 -> 35%, +4 -> 21%
        const roll = rng();

        if (roll < deathChance) {
          targetLogs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `${guestDef.name} tears through ${kLocLabel}—${t.name} is ${guestDef.rampageDeathVerb}!`,
            involvedIds: [t.id],
            diedIds: [t.id],
            orangeEventIds: [t.id],
          });
          cb.kill(t, guestDef.rampageDeathVerb);
        } else if (roll < deathChance + injuryChance) {
          cb.injure(t, guestDef.injuryKind, (partLabel) =>
            `${guestDef.name} attacks across ${kLocLabel}—${t.name} narrowly survives, but ${guestDef.injuryPhrase(partLabel)}!`
          );
        } else {
          targetLogs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `${guestDef.name} sweeps across ${kLocLabel}—${t.name} ${guestDef.escapePhrase}!`,
            involvedIds: [t.id],
            orangeEventIds: [t.id],
          });
        }
      }
    }
  }
}

/**
 * Sets Godzilla's final event outcome + custom Results Screen Epilogue & Banner,
 * and returns a bespoke narrative log explaining the fate of Godzilla and any active Guest Kaiju.
 * Maps the 4 Godzilla Final Event slugs (`destoroyah`, `spacegodzilla`, `oxygen_destroyer`, `burning_godzilla`).
 */
export function applyGodzillaFinalEventOutcome(
  state: EngineState,
  finalBannerKey: string
): string | null {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return null;

  const activeGuestName = state.activeGuestKaiju?.name ?? null;

  if (finalBannerKey.includes('destoroyah')) {
    state.godzillaFinalEventId = 'destoroyah';
    state.godzillaAlive = false;
    state.godzillaLocation = null;
    state.activeGuestKaiju = null;
    state.godzillaResultBannerKey = 'godzilla_res_destoroyah';
    state.godzillaEpilogueText =
      'Silence settles over the smoking ruins around the Imperial Palace Bunker after Destoroyah’s micro-oxygen onslaught claimed the King of the Monsters. With Tokyo broken beneath crimson skies, the victor emerges into a world ruled by the Oxygen Demon.';
    return activeGuestName
      ? `TITAN MASSACRE: Destoroyah tears through Tokyo with terrifying micro-oxygen beams—killing Godzilla in a cataclysmic clash and slaughtering ${activeGuestName} as well before leveling every outer district!`
      : `FALL OF THE KING: Destoroyah overwhelms and kills Godzilla amid the burning ruins of Tokyo, leaving only the Imperial Palace Bunker standing!`;
  }

  if (finalBannerKey.includes('spacegodzilla')) {
    state.godzillaFinalEventId = 'spacegodzilla';
    state.godzillaAlive = false;
    state.godzillaLocation = null;
    state.activeGuestKaiju = null;
    state.godzillaResultBannerKey = 'godzilla_res_spacegodzilla';
    state.godzillaEpilogueText =
      'Towering alien crystal spires stretch across the ruined Tokyo skyline where SpaceGodzilla struck down Godzilla. Beneath an eerie violet glare over the Imperial Palace Bunker, the Hunger Games victor survives beneath the shadow of the Crystal Fortress.';
    return activeGuestName
      ? `COSMIC ANNIHILATION: SpaceGodzilla’s corona beams and towering crystal fortress impale and kill Godzilla—and obliterate ${activeGuestName} as well—before sealing off all outer Tokyo districts!`
      : `FALL OF THE KING: SpaceGodzilla impales and kills Godzilla beneath a forest of cosmic crystal spires, forcing every surviving tribute into the Imperial Palace Bunker!`;
  }

  if (finalBannerKey.includes('oxygen_destroyer')) {
    state.godzillaFinalEventId = 'oxygen_destroyer';
    state.godzillaAlive = false;
    state.godzillaLocation = null;
    state.activeGuestKaiju = null;
    state.godzillaResultBannerKey = 'godzilla_res_oxygen';
    state.godzillaEpilogueText =
      'Out in Tokyo Bay, the Oxygen Destroyer’s bubbling vortex finally stills—leaving only a ghostly skeletal silhouette sinking silently into the deep trench. Tokyo survives, yet an eerie quiet hangs over the sea where a god once walked.';
    return activeGuestName
      ? `OXYGEN DESTROYER DETONATED: The blinding micro-oxygen shockwave kills Godzilla in Tokyo Bay—and kills ${activeGuestName} as well—dissolving every titan in the arena in an instant!`
      : `OXYGEN DESTROYER DETONATED: The lethal micro-oxygen vortex kills Godzilla in a blinding decompression flash across Tokyo Bay!`;
  }

  // Burning Godzilla
  state.godzillaFinalEventId = 'burning_godzilla';
  state.godzillaAlive = true;
  state.godzillaLocation = null;
  state.activeGuestKaiju = null;
  state.godzillaResultBannerKey = 'godzilla_res_ocean';
  state.godzillaEpilogueText =
    'Stabilized at the brink of nuclear meltdown by emergency cryo-mist, Burning Godzilla cools from glowing crimson back to charcoal slate. With the Games concluded, the King of the Monsters wades slowly back into the dawn-lit Pacific Ocean and disappears beneath the waves.';
  return activeGuestName
    ? `BURNING GODZILLA AWAKENS: Igniting into a blinding crimson thermonuclear inferno, Burning Godzilla unleashes a catastrophic spiral heat ray that instantly kills ${activeGuestName} before scorching every outer district of Tokyo!`
    : null;
}

/**
 * Ensures any completed Godzilla Tokyo game (even one that finishes BEFORE a final event!)
 * gets the iconic Pacific Ocean departure epilogue & banner.
 */
export function ensureGodzillaResultsEpilogue(state: EngineState): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  if (!state.godzillaResultBannerKey) {
    state.godzillaResultBannerKey = 'godzilla_res_ocean';
    state.godzillaEpilogueText =
      'With the sirens fading over Tokyo’s smoking skyline and the Hunger Games concluded, Godzilla turns away from the Imperial Palace Bunker, wades calmly back into Tokyo Bay, and vanishes beneath the shimmering Pacific waves.';
  }
}
