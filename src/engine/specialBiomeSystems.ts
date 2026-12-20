import {
  ActiveGuestKaijuState,
  ArenaThemeId,
  EngineState,
  GodzillaFinalEventId,
  KaijuCrossfireRecord,
  KaijuLedgerSnapshot,
  KaijuLedgerState,
  KaijuRampageEntry,
  KaijuTributeSurvivalStat,
  LocationId,
  LogEntry,
  SimulationPage,
  SuperpowerMode,
  TributeSnapshot,
  TributeState,
} from './types';
import { getSuperpowerModeForBiome } from './biomes/biomeCatalog';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';

// ============================================================================
// 1. SUPERPOWER "ORIGIN STORIES" SYSTEM (8 SUPERPOWER BIOMES)
// ============================================================================

export type PowerDamageKind =
  | 'energy'
  | 'burn'
  | 'slash'
  | 'blunt'
  | 'puncture'
  | 'psychic'
  | 'frost'
  | 'electric'
  | 'toxic';

export interface PowerTemplate {
  name: string;
  category: string;
  description: string;
  flavorVerb: string;
  attackNoun: string;
  damageKind: PowerDamageKind;
  isRanged?: boolean;
  minLevel: number;
  maxLevel: number;
  elementType?: string;
}

export interface PowerCombatProfile {
  name: string;
  category: string;
  flavorVerb: string;
  attackNoun: string;
  damageKind: PowerDamageKind;
  isRanged: boolean;
  level: number;
}

const XMEN_POWERS: PowerTemplate[] = [
  { name: 'Optic Concussive Blasts', category: 'Energy Projection', description: 'Fires devastating ruby-quartz kinetic beams from their eyes.', flavorVerb: 'unleashes a scorching ruby optic beam at', attackNoun: 'ruby optic blasts', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 11 },
  { name: 'Adamantium Claws & Healing Factor', category: 'Regeneration', description: 'Retractable razor claws paired with rapid cellular regeneration.', flavorVerb: 'lunges with gleaming adamantium claws at', attackNoun: 'adamantium claws', damageKind: 'slash', minLevel: 7, maxLevel: 11 },
  { name: 'Weather Manipulation', category: 'Elemental Mutant', description: 'Summons localized lightning, gale-force winds, and blinding fog.', flavorVerb: 'calls down a crackling lightning arc onto', attackNoun: 'storm-forged lightning', damageKind: 'electric', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Omega Telepathy & Telekinesis', category: 'Psionic', description: 'Reads minds and hurls objects or foes with crushing psychic force.', flavorVerb: 'slams a crushing telekinetic shockwave into', attackNoun: 'telekinetic force', damageKind: 'psychic', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Ferrokinesis (Magnetism)', category: 'Magnetic Mastery', description: 'Bends metal shards, weapons, and steel structures at will.', flavorVerb: 'hurls razor-sharp shrapnel with magnetic force at', attackNoun: 'magnetized steel shrapnel', damageKind: 'puncture', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Brimstone Teleportation', category: 'Spatial', description: 'Blinks across shadows in bursts of purple smoke and sulfur.', flavorVerb: 'teleports behind in a puff of brimstone to strike', attackNoun: 'brimstone teleport-ambushes', damageKind: 'slash', minLevel: 5, maxLevel: 10 },
  { name: 'Organic Steel Skin', category: 'Durability', description: 'Transforms flesh into near-indestructible living chrome-steel.', flavorVerb: 'delivers an armored chrome-steel haymaker to', attackNoun: 'organic steel fists', damageKind: 'blunt', minLevel: 6, maxLevel: 10 },
  { name: 'Cryokinesis (Sub-Zero Ice)', category: 'Thermokinesis', description: 'Freezes moisture instantly into jagged ice spears and armor.', flavorVerb: 'launches jagged glacial ice spears at', attackNoun: 'jagged cryokinetic ice spears', damageKind: 'frost', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Kinetic Card Charging', category: 'Explosive Kinetic', description: 'Charges everyday objects with volatile explosive kinetic energy.', flavorVerb: 'flings glowing explosive kinetic cards at', attackNoun: 'explosive charged cards', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Molecular Phasing', category: 'Intangibility', description: 'Passes effortlessly through solid walls and disrupts electronics.', flavorVerb: 'phases straight through cover to ambush', attackNoun: 'intangible phase-strikes', damageKind: 'blunt', minLevel: 4, maxLevel: 9 },
  { name: 'Power-Draining Touch', category: 'Absorption', description: 'Siphons vitality and combat reflexes on bare-skin contact.', flavorVerb: 'latches on and siphons the life force out of', attackNoun: 'power-draining touch', damageKind: 'psychic', minLevel: 6, maxLevel: 11 },
  { name: 'Sonic Scream', category: 'Acoustic', description: 'Emits bone-rattling hypersonic waves that shatter cover.', flavorVerb: 'blasts a deafening hypersonic scream at', attackNoun: 'hypersonic sonic scream', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Polymorphic Shapeshifting', category: 'Metamorph', description: 'Mimics rivals’ voices and appearances for lethal ambushes.', flavorVerb: 'shifts disguise mid-stride to ambush', attackNoun: 'shapeshifting ambush strikes', damageKind: 'blunt', minLevel: 4, maxLevel: 8 },
  { name: 'Pyrokinesis (Flame Sculpting)', category: 'Fire Control', description: 'Bends any nearby spark into roaring torrents of living flame.', flavorVerb: 'engulfs the ground in sculpted flames around', attackNoun: 'roaring pyrokinetic flames', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Probability Hexes', category: 'Chaos Luck', description: 'Subtly tilts luck so rivals stumble and traps misfire.', flavorVerb: 'warps battlefield luck to drop a freak mishap onto', attackNoun: 'probability-warping hexes', damageKind: 'energy', isRanged: true, minLevel: 4, maxLevel: 9 },
  { name: 'Bioluminescent Sparks', category: 'Minor Mutation', description: 'Emits blinding fireworks plasmoids—flashy and disorienting up close.', flavorVerb: 'flashes crackling firework plasmoids into', attackNoun: 'blinding plasma fireworks', damageKind: 'burn', isRanged: true, minLevel: 2, maxLevel: 6 },
  { name: 'Acute Lupine Senses', category: 'Feral', description: 'Razor tracking instincts, night vision, and enhanced feral fangs.', flavorVerb: 'pounces with feral fangs and claws onto', attackNoun: 'feral lupine claws', damageKind: 'slash', minLevel: 3, maxLevel: 8 },
  { name: 'Latent X-Gene Dormancy', category: 'Dormant Mutant', description: 'Flickers with sudden adrenaline spikes—capable of awakening under mortal stress.', flavorVerb: 'surges with raw latent X-Gene adrenaline at', attackNoun: 'latent X-Gene adrenaline surges', damageKind: 'blunt', minLevel: 0, maxLevel: 3 },
  { name: 'Phoenix Force Avatar', category: 'Cosmic Psionic', description: 'Channels blinding solar Phoenix fire and cosmic telepathic wrath.', flavorVerb: 'unleashes incandescent solar Phoenix fire upon', attackNoun: 'cosmic Phoenix flames', damageKind: 'burn', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Concentric Plasma Blasts', category: 'Energy Projection', description: 'Absorbs ambient cosmic radiation and vents searing concentric plasma rings.', flavorVerb: 'fires concentric rings of white-hot plasma at', attackNoun: 'concentric plasma blasts', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Organic Diamond Form', category: 'Psionic Armor', description: 'Shifts into flawless living diamond with razor edges and telepathic immunity.', flavorVerb: 'shatters guard with a gleaming diamond-knuckle blow to', attackNoun: 'razor-hard diamond strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 11 },
  { name: 'Psionic Katana & Shadow-Step', category: 'Psionic Blade', description: 'Manifests a focused violet psychic katana that slices nerve and flesh alike.', flavorVerb: 'slices with a glowing violet psionic katana at', attackNoun: 'violet psionic katana', damageKind: 'slash', minLevel: 6, maxLevel: 11 },
  { name: 'Techno-Organic Metal Wings', category: 'Aerial Mutant', description: 'Sweeps razor-sharp metallic pinions capable of launching neuro-toxin feather blades.', flavorVerb: 'looses a volley of razor steel wing-feathers at', attackNoun: 'razor metal wing-feathers', damageKind: 'puncture', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Limbo Stepping-Discs & Soulsword', category: 'Mystic Mutant', description: 'Opens demonic teleportation discs and cleaves foes with an arcane Soulsword.', flavorVerb: 'steps out of a glowing Limbo portal swinging a Soulsword at', attackNoun: 'arcane Limbo Soulsword', damageKind: 'slash', minLevel: 7, maxLevel: 12 },
  { name: 'Unstoppable Kinetic Momentum', category: 'Juggernaut', description: 'Once charging forward, nothing in the arena can halt their crimson momentum.', flavorVerb: 'barrels with unstoppable kinetic momentum into', attackNoun: 'unstoppable kinetic charge', damageKind: 'blunt', minLevel: 8, maxLevel: 12 },
  { name: 'Multiple-Body Duplication', category: 'Swarm Mutant', description: 'Splits on impact into coordinated duplicates that overwhelm enemies from every angle.', flavorVerb: 'splits into a swarming wave of duplicates around', attackNoun: 'swarming kinetic duplicates', damageKind: 'blunt', minLevel: 5, maxLevel: 10 },
  { name: 'Bone-Spike Projection', category: 'Osteokinesis', description: 'Erupts jagged skeletal spikes from knuckles and forearms as lethal natural daggers.', flavorVerb: 'impales forward with razor skeletal bone-spikes at', attackNoun: 'jagged skeletal bone-spikes', damageKind: 'puncture', minLevel: 5, maxLevel: 9 },
  { name: 'Technopathy & Cyber-Control', category: 'Technopath', description: 'Rewires arena drones, shock collars, and cybernetic turrets with a thought.', flavorVerb: 'hijacks crackling arena circuits and cyber-bolts against', attackNoun: 'technopathic cyber-shocks', damageKind: 'electric', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Gravitokinetic Crush', category: 'Gravity Control', description: 'Warps local gravity wells to slam rivals into the earth or hurl debris.', flavorVerb: 'collapses a crushing gravity well onto', attackNoun: 'crushing gravity waves', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Adaptive Survival Evolution', category: 'Reactive Mutant', description: 'Body instantaneously mutates armored scales, gills, or spikes to counter any threat.', flavorVerb: 'mutates hardened counter-spines mid-clash to strike', attackNoun: 'adaptive mutated counter-spines', damageKind: 'puncture', minLevel: 6, maxLevel: 11 },
  { name: 'Temporal Freeze-Flicker', category: 'Chronokinesis', description: 'Stutters local time for split seconds to slip past any guard untouched.', flavorVerb: 'freezes time for a heartbeat to blindside', attackNoun: 'time-stuttering blitz strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 11 },
  { name: 'Liquid Mercury Morphing', category: 'Fluid Metal', description: 'Reshapes a flowing metallic body into razor silver whips and shields.', flavorVerb: 'whips flowing blades of liquid mercury across', attackNoun: 'liquid mercury blades', damageKind: 'slash', minLevel: 5, maxLevel: 10 },
  { name: 'Pheromone Panic Mist', category: 'Empathic Mutant', description: 'Exhales hallucinogenic floral pheromones that send targets reeling in terror.', flavorVerb: 'chokes the air with disorienting toxic pheromones around', attackNoun: 'disorienting toxic pheromones', damageKind: 'toxic', isRanged: true, minLevel: 4, maxLevel: 9 },
  { name: 'Tactile Time-Bomb Plasmas', category: 'Volatile Energy', description: 'Conjures hovering plasma time-bombs that detonate in blinding chain blasts.', flavorVerb: 'plants sizzling golden plasma time-bombs beside', attackNoun: 'detonating plasma time-bombs', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 10 },
];

const MARVEL_POWERS: PowerTemplate[] = [
  { name: 'Super-Soldier Serum', category: 'Peak Human', description: 'Peak strength, tactical reflexes, and unbreakable battlefield stamina.', flavorVerb: 'drives a bone-rattling super-soldier combo into', attackNoun: 'super-soldier combat strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 10 },
  { name: 'Arc-Reactor Repulsor Gauntlets', category: 'Stark Tech', description: 'Fires high-output plasma repulsors and chest unibeams with flight thrusters.', flavorVerb: 'blasts twin Stark repulsor beams at', attackNoun: 'Stark repulsor beams', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Asgardian Storm-Lightning', category: 'Mythic', description: 'Channels booming Bifrost thunder and divine lightning through every blow.', flavorVerb: 'calls down booming Asgardian lightning onto', attackNoun: 'Asgardian storm-lightning', damageKind: 'electric', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Gamma-Irradiated Rage', category: 'Gamma Mutate', description: 'Grows monumentally stronger the more injured or cornered they become.', flavorVerb: 'unleashes a ground-cracking gamma thunderclap on', attackNoun: 'gamma-powered smashes', damageKind: 'blunt', minLevel: 8, maxLevel: 12 },
  { name: 'Mystic Eldritch Mandalas', category: 'Sorcery', description: 'Conjures glowing orange rune shields, sling-ring portals, and eldritch whips.', flavorVerb: 'lashes scorching orange eldritch whips across', attackNoun: 'eldritch mystic whips', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 12 },
  { name: 'Pym-Particle Size Shifting', category: 'Quantum', description: 'Shrinks to insect scale to strike unseen or towers to giant height.', flavorVerb: 'shifts size mid-lunge to deliver a massive Pym-particle slam to', attackNoun: 'Pym-particle size-shifting slams', damageKind: 'blunt', minLevel: 5, maxLevel: 10 },
  { name: 'Vibranium Kinetic Absorption', category: 'Wakandan', description: 'Absorbs enemy impacts in a vibranium weave and detonates violet shockwaves.', flavorVerb: 'unleashes a violet vibranium shockwave and claw flurry at', attackNoun: 'vibranium claws and kinetic blasts', damageKind: 'slash', minLevel: 7, maxLevel: 11 },
  { name: 'Photon Cosmic Blasts', category: 'Cosmic', description: 'Radiates blinding binary starlight capable of melting armored hulls.', flavorVerb: 'blasts incandescent binary photon beams into', attackNoun: 'binary photon blasts', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Symbiote Tendril Bond', category: 'Alien Symbiote', description: 'Wraps in living alien ink forming razor tendrils, axes, and fangs.', flavorVerb: 'lashes out with razor-edged black symbiote tendrils at', attackNoun: 'razor symbiote tendrils', damageKind: 'slash', minLevel: 7, maxLevel: 11 },
  { name: 'Chaos Hex Magic', category: 'Reality Warp', description: 'Warps crimson probability spheres that shred defenses and bend reality.', flavorVerb: 'hurls reality-tearing scarlet chaos hexes at', attackNoun: 'scarlet chaos hex bolts', damageKind: 'psychic', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Black-Widow Stinger Bite', category: 'Espionage', description: 'Master Red Room martial arts backed by high-voltage wrist tasers.', flavorVerb: 'zaps high-voltage Widow’s Bite wrist stingers into', attackNoun: 'high-voltage Widow’s Bite stingers', damageKind: 'electric', isRanged: true, minLevel: 4, maxLevel: 8 },
  { name: 'Trick-Arrow Mastery', category: 'Marksman', description: 'Never misses with explosive, sonic, acid, and grapple trick arrows.', flavorVerb: 'looses a pinpoint explosive trick arrow at', attackNoun: 'explosive trick arrows', damageKind: 'puncture', isRanged: true, minLevel: 4, maxLevel: 8 },
  { name: 'Super-Speed Blur', category: 'Speedster', description: 'Darts across sectors faster than the eye can track in supersonic gusts.', flavorVerb: 'whirls in a supersonic speedster blitz around', attackNoun: 'supersonic speedster strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 10 },
  { name: 'Unarmed Street Vigilante', category: 'Street-Level', description: 'Relies on brutal Hell’s Kitchen grit, boxing discipline, and ruthless counters.', flavorVerb: 'brawls with relentless street-vigilante combos against', attackNoun: 'ruthless street-vigilante strikes', damageKind: 'blunt', minLevel: 2, maxLevel: 5 },
  { name: 'Power Cosmic Silver Surfboard', category: 'Cosmic Herald', description: 'Rides a gleaming silver board channeling star-shattering Power Cosmic beams.', flavorVerb: 'sweeps overhead firing silvery Power Cosmic blasts at', attackNoun: 'Power Cosmic energy torrents', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Ghost Rider Hellfire Chain', category: 'Supernatural', description: 'Whips scorching brimstone chains and burns sinners with the Penance Stare.', flavorVerb: 'whips a blazing Spirit-of-Vengeance hellfire chain around', attackNoun: 'blazing hellfire chains', damageKind: 'burn', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Supernova Flame Body', category: 'Cosmic Rays', description: 'Ignites into blinding living fire and hurls searing plasma fireballs.', flavorVerb: 'engulfs the battlefield in supernova flame jets toward', attackNoun: 'supernova flame jets', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Invisible Force-Field Constructs', category: 'Cosmic Rays', description: 'Projects razor-edged invisible barriers and crushing psionic air-bubbles.', flavorVerb: 'slams razor-sharp invisible force fields into', attackNoun: 'invisible force-field constructs', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Cosmic Craggy Rock Strength', category: 'Cosmic Rays', description: 'Encased in orange boulder-hard hide with seismic clobbering fists.', flavorVerb: 'roars and delivers a seismic rocky clobbering slam to', attackNoun: 'boulder-hard rocky fists', damageKind: 'blunt', minLevel: 7, maxLevel: 11 },
  { name: 'Polymorphic Elastic Reach', category: 'Cosmic Rays', description: 'Stretches limbs into colossal slingshot fists and inescapable coils.', flavorVerb: 'whips elongated elastic limbs to slam and bind', attackNoun: 'polymorphic elastic coils', damageKind: 'blunt', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Iron-Fist Chi Dragon Strike', category: 'Martial Mystic', description: 'Focuses golden K’un-Lun dragon chi into a single armor-shattering fist.', flavorVerb: 'ignites a glowing golden Iron Fist chi strike into', attackNoun: 'golden Iron Fist chi strikes', damageKind: 'energy', minLevel: 6, maxLevel: 11 },
  { name: 'Radar-Sense & Ricochet Billy Clubs', category: 'Street Vigilante', description: 'Fights by hyper-acute sonar radar, banking steel billy clubs off every surface.', flavorVerb: 'banks twin steel billy clubs with radar-sense precision into', attackNoun: 'ricocheting steel billy clubs', damageKind: 'blunt', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Vibranium Shield Ricochet', category: 'Tactical', description: 'Hurls an indestructible star-spangled disc that banks through multiple targets.', flavorVerb: 'hurls a spinning vibranium shield in a lethal bank-shot at', attackNoun: 'spinning vibranium shield', damageKind: 'blunt', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Khonshu Lunar Crescent Darts', category: 'Lunar Avatar', description: 'Shrouded in spectral silver, hurling razor crescent darts under Khonshu’s gaze.', flavorVerb: 'flings razor-sharp silver crescent darts at', attackNoun: 'silver lunar crescent darts', damageKind: 'slash', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Darkforce Dimension Cloak', category: 'Darkforce', description: 'Opens freezing portals to the Darkforce dimension that drain warmth and sight.', flavorVerb: 'unleashes freezing Darkforce void-shadows onto', attackNoun: 'freezing Darkforce shadows', damageKind: 'frost', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Lightforce Radiant Daggers', category: 'Lightforce', description: 'Summons searing twin daggers of pure living light that curve toward prey.', flavorVerb: 'hurls homing twin daggers of pure Lightforce at', attackNoun: 'radiant Lightforce daggers', damageKind: 'puncture', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Photographic Reflex Mimicry', category: 'Mercenary', description: 'Instantly mirrors any rival’s martial arts stance and turns it against them.', flavorVerb: 'reads and brutally mirrors the fighting style of', attackNoun: 'photographic reflex counter-strikes', damageKind: 'slash', minLevel: 5, maxLevel: 10 },
  { name: 'Daywalker Dhampir Glaive', category: 'Vampire Hunter', description: 'Combines supernatural dhampir reflexes with a spinning silver-edged glaive.', flavorVerb: 'whirls with dhampir speed, slicing a silver glaive across', attackNoun: 'silver-edged dhampir glaive', damageKind: 'slash', minLevel: 6, maxLevel: 10 },
  { name: 'Terrigen Seismic Quake-Gauntlets', category: 'Inhuman', description: 'Fires focused seismic resonance waves that buckle rock and shatter bones.', flavorVerb: 'blasts a bone-shattering seismic quake wave into', attackNoun: 'seismic vibration shockwaves', damageKind: 'blunt', isRanged: true, minLevel: 6, maxLevel: 11 },
  { name: 'Bionic Cyber-Arm Arsenal', category: 'Super-Ops', description: 'Titanium hydraulic cyber-arm delivers crushing grabs and precision counter-shots.', flavorVerb: 'slams a titanium hydraulic cyber-arm into', attackNoun: 'bionic titanium cyber-arm', damageKind: 'blunt', minLevel: 5, maxLevel: 10 },
  { name: 'Quantum Energy Bands', category: 'Cosmic Artifact', description: 'Twin alien wristbands forge blazing golden quantum hammers and energy beams.', flavorVerb: 'projects blazing golden quantum energy blasts at', attackNoun: 'golden quantum energy blasts', damageKind: 'energy', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Nova-Force Gravimetric Beam', category: 'Nova Corps', description: 'Harnesses the Xandarian Worldmind to fire star-hot gravimetric rays.', flavorVerb: 'rockets forward firing a blazing Nova-Force gravimetric beam at', attackNoun: 'Nova-Force gravimetric beams', damageKind: 'energy', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Wasp Wings & Bio-Electric Stings', category: 'Quantum Tech', description: 'Darts through the air at miniature scale, firing blistering bio-electric stings.', flavorVerb: 'darts through the air unleashing rapid bio-electric wasp stings at', attackNoun: 'bio-electric wasp stings', damageKind: 'electric', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Mercenary Healing & Twin Katanas', category: 'Mutate Merc', description: 'Unkillable healing factor paired with chaotic twin katana flurries and grenades.', flavorVerb: 'charges recklessly with spinning twin katanas at', attackNoun: 'chaotic mercenary katanas', damageKind: 'slash', minLevel: 6, maxLevel: 10 },
];

const DC_POWERS: PowerTemplate[] = [
  { name: 'Solar-Charged Kryptonian Physiology', category: 'Kryptonian', description: 'Heat vision, freeze breath, flight, and titanic strength under yellow sun.', flavorVerb: 'sears with blinding crimson heat vision at', attackNoun: 'Kryptonian heat vision and solar strength', damageKind: 'burn', isRanged: true, minLevel: 10, maxLevel: 12 },
  { name: 'Speed Force Conduit', category: 'Speedster', description: 'Generates crackling golden lightning while moving at relativistic speed.', flavorVerb: 'delivers a crackling infinite-mass Speed Force strike to', attackNoun: 'Speed Force lightning strikes', damageKind: 'electric', minLevel: 8, maxLevel: 12 },
  { name: 'Amazonian Demigod Prowess', category: 'Olympian', description: 'Bracelets deflect strikes while divine strength and golden lasso overwhelm rivals.', flavorVerb: 'charges with Olympian fury and divine shockwaves into', attackNoun: 'Amazonian bracer shockwaves', damageKind: 'blunt', minLevel: 8, maxLevel: 11 },
  { name: 'Atlantean Hydrokinesis', category: 'Atlantean', description: 'Commands crushing ocean currents and superhuman aquatic resilience.', flavorVerb: 'calls a crushing high-pressure hydro-surge against', attackNoun: 'Atlantean hydro-surges', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Martian Density & Telepathy', category: 'Martian', description: 'Phases through blows, shifts into apex forms, and assaults minds with Martian vision.', flavorVerb: 'phases through guard and blasts Martian psychic force into', attackNoun: 'Martian psychic and density strikes', damageKind: 'psychic', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Backwards Spellcraft', category: 'Homo Magi', description: 'Speaks inverted incantations that conjure lightning, binding chains, and arcane fire.', flavorVerb: 'chants an inverted incantation blasting arcane bolts at', attackNoun: 'backwards Homo Magi spells', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 11 },
  { name: 'Cybernetic Mother-Box Frame', category: 'Cyborg', description: 'Deploys white-noise sonic cannons and instant Apokoliptian targeting.', flavorVerb: 'fires a booming Mother-Box white-noise sonic cannon at', attackNoun: 'Mother-Box white-noise cannons', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Starbolt Tamaranean Energy', category: 'Cosmic', description: 'Hurls blazing emerald starbolts while soaring effortlessly overhead.', flavorVerb: 'launches blazing emerald Tamaranean starbolts at', attackNoun: 'emerald Tamaranean starbolts', damageKind: 'burn', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Living Shadow Portalcraft', category: 'Dark Magic', description: 'Summons spectral dark-energy tendrils and raven constructs from solid shadow.', flavorVerb: 'unleashes crushing dark-energy shadow tendrils onto', attackNoun: 'living dark-energy tendrils', damageKind: 'psychic', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Beast Morphing', category: 'Metamorph', description: 'Transforms instantaneously into emerald apex predators, rhinos, and dinosaurs.', flavorVerb: 'morphs instantaneously into a charging emerald apex beast against', attackNoun: 'shapeshifted apex-predator fangs', damageKind: 'slash', minLevel: 5, maxLevel: 9 },
  { name: 'Canary Cry', category: 'Metahuman', description: 'Shatters bone, stone, and eardrums with focused ultrasonic shockwaves.', flavorVerb: 'unleashes an ear-splitting ultrasonic Canary Cry at', attackNoun: 'ultrasonic Canary Cry', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Ninth-Level Tactician', category: 'Peak Human', description: 'Out-thinks superhumans with smoke pellets, shock traps, and surgical counter-strikes.', flavorVerb: 'springs a tactical shock-trap and counter-strike against', attackNoun: 'tactical gadgets and counter-traps', damageKind: 'blunt', minLevel: 3, maxLevel: 7 },
  { name: 'Shazam Living Lightning', category: 'Magic Champion', description: 'Calls down deafening wizard lightning bolts paired with the strength of Hercules.', flavorVerb: 'shouts a thunderous magic word calling living lightning onto', attackNoun: 'magical Shazam lightning', damageKind: 'electric', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Blue Beetle Alien Scarab', category: 'Reach Tech', description: 'Symbiotic Reach exo-armor morphs instantly into plasma blades and sonic cannons.', flavorVerb: 'morphs alien Scarab armor into blazing plasma blades against', attackNoun: 'Reach Scarab plasma blades', damageKind: 'slash', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Nth-Metal Wings & Gravity Mace', category: 'Thanagarian', description: 'Dives on soaring wings wielding an anti-gravity Nth-Metal mace that disrupts magic.', flavorVerb: 'dives from above swinging an Nth-Metal gravity mace at', attackNoun: 'Nth-Metal gravity mace', damageKind: 'blunt', minLevel: 6, maxLevel: 11 },
  { name: 'Doctor Fate Order Sorcery', category: 'Lord of Order', description: 'Channels the golden Helmet of Fate to fire ankh beams and astral bindings.', flavorVerb: 'conjures blazing golden Order ankh beams against', attackNoun: 'golden Order sorcery beams', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Firestorm Nuclear Transmutation', category: 'Nuclear Matrix', description: 'Fires searing atomic fusion blasts and transmutes surrounding matter into traps.', flavorVerb: 'blasts searing nuclear fusion energy straight into', attackNoun: 'nuclear fusion blasts', damageKind: 'burn', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Captain Atom Quantum Field', category: 'Quantum', description: 'Liquid-silver Dilustel skin vents blinding quantum-nuclear radiation blasts.', flavorVerb: 'discharges a blinding silver quantum-nuclear blast at', attackNoun: 'silver quantum energy blasts', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Plastic-Body Elastic Morphing', category: 'Metamorph', description: 'Shifts a nigh-indestructible rubberized body into colossal mallets and snares.', flavorVerb: 'morphs limbs into a giant rebounding mallet to flatten', attackNoun: 'shapeshifted elastic mallets', damageKind: 'blunt', minLevel: 6, maxLevel: 10 },
  { name: 'Bio-Belt Subatomic Shrinking', category: 'Micro-Tech', description: 'Shrinks to microscopic size while keeping full-mass momentum for blinding ambushes.', flavorVerb: 'shrinks out of sight and rockets a full-mass micro-strike into', attackNoun: 'subatomic full-mass strikes', damageKind: 'blunt', minLevel: 5, maxLevel: 10 },
  { name: 'T-Sphere Tactical Drones', category: 'Genius Tech', description: 'Commands orbiting matte-black T-Spheres that fire concussive lasers and holo-decoys.', flavorVerb: 'directs orbiting T-Sphere drones to fire precision lasers at', attackNoun: 'orbiting T-Sphere laser drones', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Tantu Totem Spirit Channeling', category: 'Mystic Totem', description: 'Calls upon the animal kingdom’s spirits for rhino force, cheetah speed, and eagle talons.', flavorVerb: 'channels glowing animal totem spirits to tear into', attackNoun: 'Tantu Totem spirit strikes', damageKind: 'slash', minLevel: 6, maxLevel: 10 },
  { name: 'Electromagnetic Static Surge', category: 'Bang Baby', description: 'Rides magnetized metal discs while hurling crackling blue electromagnetic lightning.', flavorVerb: 'hurls crackling arcs of electromagnetic static into', attackNoun: 'electromagnetic static arcs', damageKind: 'electric', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Parliament of the Green Avatar', category: 'Elemental Plant', description: 'Commands towering thorny roots, strangling vines, and toxic fungal clouds.', flavorVerb: 'erupts towering iron-hard thorny vines beneath', attackNoun: 'thorny Parliament of the Green vines', damageKind: 'puncture', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Absolute-Zero Cold Gun', category: 'Rogue Tech', description: 'Fires an absolute-zero cryo-beam that halts atomic motion and shatters limbs.', flavorVerb: 'blasts an absolute-zero freeze beam straight into', attackNoun: 'absolute-zero Cold Gun', damageKind: 'frost', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Pyrotechnic Thermite Flamethrower', category: 'Rogue Tech', description: 'Sweeps industrial white-hot thermite fire capable of melting concrete.', flavorVerb: 'sweeps a blinding torrent of thermite fire across', attackNoun: 'thermite flamethrower jets', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Mirror-Dimension Slipstream', category: 'Rogue Tech', description: 'Steps out of puddles and shards firing razor-sharp prismatic mirror lasers.', flavorVerb: 'emerges from a gleaming reflection firing mirror-lasers at', attackNoun: 'prismatic mirror-dimension lasers', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Apokoliptian Omega Beams', category: 'New God', description: 'Unleashes zigzagging crimson disintegration rays that lock onto fleeing targets.', flavorVerb: 'fires zigzagging crimson Omega Beams straight through', attackNoun: 'crimson Omega Beams', damageKind: 'burn', isRanged: true, minLevel: 10, maxLevel: 12 },
  { name: 'Czarnian Hook-Chain & Regeneration', category: 'Bounty Hunter', description: 'Fights with savage Czarnian strength, instant healing, and a heavy hooked chain.', flavorVerb: 'whips a heavy Czarnian hooked chain straight into', attackNoun: 'Czarnian hooked chain', damageKind: 'slash', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Emerald Trick-Arrow Quiver', category: 'Marksman', description: 'Looses boxing-glove, cryogenic, shock-net, and explosive trick arrows in rapid fire.', flavorVerb: 'fires a rapid volley of emerald trick arrows into', attackNoun: 'emerald trick arrows', damageKind: 'puncture', isRanged: true, minLevel: 4, maxLevel: 8 },
  { name: 'Red-Sun & Kryptonite Gauntlets', category: 'Metahuman Hunter', description: 'Powered armored gauntlets laced with red-solar emitters and radiation disruptors.', flavorVerb: 'slams radiation-charged power gauntlets into', attackNoun: 'radiation-charged power gauntlets', damageKind: 'energy', minLevel: 6, maxLevel: 10 },
  { name: 'Hellblazer Occult Sigilcraft', category: 'Occultist', description: 'Triggers glowing occult binding sigils, cursed hellfire bursts, and demon wards.', flavorVerb: 'detonates a blazing occult binding sigil beneath', attackNoun: 'cursed occult sigil blasts', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Etrigan Brimstone Hellfire', category: 'Demon-Bound', description: 'Breathes roaring demonic brimstone flames backed by horned infernal claws.', flavorVerb: 'exhales a roaring wave of demonic brimstone fire over', attackNoun: 'demonic brimstone hellfire', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Gravity-Belt Flight & Star-Rod', category: 'Cosmic Legacy', description: 'Soars on cosmic currents wielding a blazing golden Star-Rod of stellar energy.', flavorVerb: 'sweeps a blazing golden Star-Rod discharging cosmic blasts at', attackNoun: 'cosmic Star-Rod blasts', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 10 },
];

const ELEMENTAL_POWERS: PowerTemplate[] = [
  { name: 'Firebending', category: 'Fire Nation', description: 'Generates blinding jets of solar flame and scorching fire-whips.', flavorVerb: 'unleashes roaring arcs of firebending flame at', attackNoun: 'roaring firebending flames', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 11, elementType: 'Fire' },
  { name: 'Lightning Generation', category: 'Master Fire', description: 'Separates yin and yang chi to fire lethal bolts of azure lightning.', flavorVerb: 'channels cold-blooded azure lightning into', attackNoun: 'generated azure lightning', damageKind: 'electric', isRanged: true, minLevel: 8, maxLevel: 12, elementType: 'Lightning' },
  { name: 'Waterbending', category: 'Water Tribe', description: 'Shapes liquid currents into razor ice-discs and crushing water whips.', flavorVerb: 'whips razor-sharp waterbending ice blades toward', attackNoun: 'razor waterbending ice blades', damageKind: 'frost', isRanged: true, minLevel: 5, maxLevel: 11, elementType: 'Water' },
  { name: 'Bloodbending Mastery', category: 'Forbidden Water', description: 'Twists the water inside living rivals to wrench and break their bodies.', flavorVerb: 'seizes and violently twists the body of', attackNoun: 'forbidden bloodbending grip', damageKind: 'psychic', isRanged: true, minLevel: 9, maxLevel: 12, elementType: 'Water' },
  { name: 'Earthbending', category: 'Earth Kingdom', description: 'Launches seismic rock pillars and wraps limbs in crushing stone armor.', flavorVerb: 'hurls jagged seismic boulders and stone pillars at', attackNoun: 'earthbent seismic boulders', damageKind: 'blunt', isRanged: true, minLevel: 5, maxLevel: 11, elementType: 'Earth' },
  { name: 'Metalbending', category: 'Master Earth', description: 'Senses trace earth impurities to whip steel cables and shred armor.', flavorVerb: 'whips razor-taut metalbent steel cables across', attackNoun: 'metalbent steel cables', damageKind: 'slash', isRanged: true, minLevel: 7, maxLevel: 12, elementType: 'Metal' },
  { name: 'Lavabending', category: 'Rare Earth', description: 'Superheats bedrock into spinning discs of molten magma.', flavorVerb: 'hurls a spinning shuriken of molten lava at', attackNoun: 'molten lavabending magma', damageKind: 'burn', isRanged: true, minLevel: 8, maxLevel: 12, elementType: 'Lava' },
  { name: 'Airbending', category: 'Air Nomads', description: 'Evades attacks on air scooters and blasts slicing hurricane gusts.', flavorVerb: 'blasts a slicing cyclone of compressed air into', attackNoun: 'slicing airbending cyclones', damageKind: 'blunt', isRanged: true, minLevel: 5, maxLevel: 11, elementType: 'Air' },
  { name: 'Spirit-Energy Bending', category: 'Avatar Lineage', description: 'Channels raw harmonic light capable of overpowering rival elements.', flavorVerb: 'unleashes a blinding beam of harmonic spirit-energy at', attackNoun: 'harmonic spirit-energy beams', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12, elementType: 'Spirit' },
  { name: 'Chi-Blocking Acrobatics', category: 'Non-Bender', description: 'No bending—but lightning-fast nerve strikes paralyze benders mid-stance.', flavorVerb: 'strikes vital nerve pressure-points with chi-blocking precision on', attackNoun: 'chi-blocking nerve strikes', damageKind: 'blunt', minLevel: 3, maxLevel: 8, elementType: 'Chi' },
];

const SPIDERMAN_POWERS: PowerTemplate[] = [
  { name: 'Radioactive Spider-Sense & Web-Shooters', category: 'Spider-Totem', description: 'Precognitive danger tingles, proportional spider strength, and high-tensile web-shooters.', flavorVerb: 'vaults off walls firing web-lines and spider-strength strikes at', attackNoun: 'spider-strength strikes and web-shooters', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Bio-Electric Venom Blast & Camouflage', category: 'Spider-Totem', description: 'Turns invisibly translucent and discharges paralyzing bio-electricity.', flavorVerb: 'uncloaks and delivers a crackling bio-electric Venom Blast to', attackNoun: 'bio-electric Venom Blasts', damageKind: 'electric', minLevel: 7, maxLevel: 12 },
  { name: 'Black Symbiote Suit', category: 'Symbiote', description: 'Living alien suit amplifying aggression, razor tendrils, and brutal durability.', flavorVerb: 'slams writhing razor-edged symbiote coils into', attackNoun: 'black symbiote tendrils', damageKind: 'slash', minLevel: 8, maxLevel: 12 },
  { name: 'Goblin Formula & Pumpkin Bombs', category: 'Oscorp Serum', description: 'Maniacal strength, razor reflexes, and whistling incendiary pumpkin bombs.', flavorVerb: 'swoops in hurling explosive Goblin pumpkin bombs at', attackNoun: 'explosive Goblin pumpkin bombs', damageKind: 'burn', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Mechanical Tentacle Harness', category: 'Oscorp Tech', description: 'Four neural-linked titanium actuator arms crush concrete and rip through cover.', flavorVerb: 'whips four crushing titanium mechanical tentacles at', attackNoun: 'titanium mechanical tentacles', damageKind: 'blunt', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Electro-Static Surge', category: 'High-Voltage', description: 'Rides NYC power grids and arcs blinding transformer-level lightning bolts.', flavorVerb: 'discharges a blinding high-voltage lightning arc into', attackNoun: 'high-voltage Electro-Static arcs', damageKind: 'electric', isRanged: true, minLevel: 6, maxLevel: 11 },
  { name: 'Sand-Particle Morphing', category: 'Elemental Rogue', description: 'Dissolves into swirling grit and forms colossal hardened sandstone hammers.', flavorVerb: 'slams a massive morphing sandstone hammer into', attackNoun: 'morphing sandstone hammers', damageKind: 'blunt', minLevel: 6, maxLevel: 10 },
  { name: 'Daily Bugle Street Survivor', category: 'Street-Level', description: 'Unpowered New Yorker with fire-escape savvy, gritty brawling, and sharp timing.', flavorVerb: 'scraps with gritty NYC street-fighting combos against', attackNoun: 'gritty street-survivor strikes', damageKind: 'blunt', minLevel: 2, maxLevel: 6 },
];

const BATMAN_POWERS: PowerTemplate[] = [
  { name: 'League of Shadows Ninjutsu', category: 'Vigilante Master', description: 'Silent rooftop ambushes, smoke bombs, and surgical shadow-assassin takedowns.', flavorVerb: 'drops from Gotham shadows with lethal League of Shadows ninjutsu onto', attackNoun: 'League of Shadows ninjutsu strikes', damageKind: 'slash', minLevel: 6, maxLevel: 10 },
  { name: 'WayneTech Utility Arsenal', category: 'Gadgeteer', description: 'Grapple lines, explosive gel, and razor-edged electrified batarangs.', flavorVerb: 'whips electrified WayneTech batarangs and grapple lines at', attackNoun: 'electrified WayneTech batarangs', damageKind: 'slash', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Venom-Pump Super Strength', category: 'Chem-Enhanced', description: 'Emerald combat serum surges raw bone-breaking, spine-shattering strength.', flavorVerb: 'triggers a surge of emerald Venom strength to crush', attackNoun: 'Venom-juiced bone-crushing strength', damageKind: 'blunt', minLevel: 7, maxLevel: 11 },
  { name: 'Fear-Toxin Alchemy', category: 'Rogue Chemist', description: 'Releases nightmare gas and scythe-like injectors that paralyze victims in terror.', flavorVerb: 'blasts choking clouds of nightmare Fear-Toxin into', attackNoun: 'nightmare Fear-Toxin gas', damageKind: 'toxic', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Botanical Pheromone Control', category: 'Bio-Rogue', description: 'Summons strangling thorny Gotham vines and lethal botanical toxins.', flavorVerb: 'commands razor-thorned Gotham vines to lash and choke', attackNoun: 'strangling thorny Gotham vines', damageKind: 'toxic', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Sub-Zero Cryo Engineering', category: 'Cryo-Tech', description: 'Reinforced thermal suit paired with a devastating flash-freeze cryo-cannon.', flavorVerb: 'fires a shattering sub-zero cryo-cannon blast at', attackNoun: 'sub-zero cryo-cannon blasts', damageKind: 'frost', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Lazarus Pit Resilience', category: 'Al Ghul', description: 'Supernatural poise, master Al Ghul blade-work, and rapid recovery.', flavorVerb: 'strikes with ancient Lazarus-forged assassin precision at', attackNoun: 'Al Ghul assassin blade-strikes', damageKind: 'slash', minLevel: 6, maxLevel: 10 },
  { name: 'Gotham Alley Brawler', category: 'Street-Level', description: 'Pure Crime Alley toughness, brass-knuckle grit, and ruthless survival instinct.', flavorVerb: 'unleashes ruthless Crime Alley brawling combos on', attackNoun: 'Crime Alley brawling strikes', damageKind: 'blunt', minLevel: 2, maxLevel: 6 },
];

const MORTAL_KOMBAT_POWERS: PowerTemplate[] = [
  { name: 'Netherrealm Hellfire', category: 'Shirai Ryu', description: 'Ignites kunai chains and fists in vengeance-fueled spectral Netherrealm flame.', flavorVerb: 'whips a blazing Netherrealm hellfire spear-chain into', attackNoun: 'Netherrealm hellfire chains', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Lin Kuei Cryomancy', category: 'Lin Kuei', description: 'Freezes opponents solid and shatters them with razor Lin Kuei ice blades.', flavorVerb: 'fires a freezing Lin Kuei cryomancer blast and ice blade at', attackNoun: 'Lin Kuei cryomancer ice blades', damageKind: 'frost', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Thunder-God Lightning', category: 'Elder Realm', description: 'Teleports in crackling thunderclaps and unleashes blinding Elder-Realm arcs.', flavorVerb: 'blasts roaring Elder-Realm thunder-god lightning through', attackNoun: 'Elder-Realm thunder-god lightning', damageKind: 'electric', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Shaolin Dragon Fire', category: 'White Lotus', description: 'Blistering bicycle-kick flurries culminating in blazing dragon fireballs.', flavorVerb: 'launches a blazing Shaolin dragon fireball into', attackNoun: 'Shaolin dragon fireballs', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Soul-Stealing Sorcery', category: 'Outworld Magic', description: 'Drains emerald spirit energy and hurls flaming Outworld soul-skulls.', flavorVerb: 'rips emerald soul-energy and flaming skulls into', attackNoun: 'Outworld soul-stealing sorcery', damageKind: 'psychic', isRanged: true, minLevel: 7, maxLevel: 12 },
  { name: 'Tarkatan Arm-Blades', category: 'Tarkatan', description: 'Serrated bone blades erupt from both forearms in berserk slashing combos.', flavorVerb: 'slashes wildly with serrated Tarkatan arm-blades at', attackNoun: 'serrated Tarkatan arm-blades', damageKind: 'slash', minLevel: 6, maxLevel: 10 },
  { name: 'Saurian Acid & Invisibility', category: 'Zaterran', description: 'Shimmers unseen before spitting flesh-melting emerald Zaterran acid.', flavorVerb: 'uncloaks and spits sizzling emerald Saurian acid onto', attackNoun: 'corrosive Saurian acid', damageKind: 'toxic', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Shadow-Kick Stunt Force', category: 'Earthrealm', description: 'Glowing green kinetic energy wraps fists and blazing acrobatic shadow-kicks.', flavorVerb: 'launches a glowing emerald shadow-kick straight into', attackNoun: 'emerald shadow-kick force', damageKind: 'blunt', minLevel: 5, maxLevel: 9 },
];

interface LanternRingDef {
  color: string;
  corpsName: string;
  emotion: string;
  description: string;
  flavorVerb: string;
  attackNoun: string;
  damageKind: PowerDamageKind;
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
    attackNoun: 'emerald hard-light constructs',
    damageKind: 'energy',
    minLevel: 7,
    maxLevel: 12,
  },
  yellow: {
    color: 'Yellow',
    corpsName: 'Sinestro Corps Ring (Fear)',
    emotion: 'Fear',
    description: 'Channels terrifying amber nightmare constructs fed by the dread of rivals.',
    flavorVerb: 'hurls terrifying yellow fear-constructs at',
    attackNoun: 'amber fear-light constructs',
    damageKind: 'energy',
    minLevel: 7,
    maxLevel: 12,
  },
  red: {
    color: 'Red',
    corpsName: 'Red Lantern Ring (Rage)',
    emotion: 'Rage',
    description: 'Ignites boiling crimson plasma fueled by unrelenting fury and vengeance.',
    flavorVerb: 'spews scorching crimson rage-plasma across',
    attackNoun: 'boiling crimson rage-plasma',
    damageKind: 'burn',
    minLevel: 7,
    maxLevel: 12,
  },
  blue: {
    color: 'Blue',
    corpsName: 'Blue Lantern Ring (Hope)',
    emotion: 'Hope',
    description: 'Radiates serene sapphire light that shields allies and bolsters resolve.',
    flavorVerb: 'blasts purifying sapphire hope-light at',
    attackNoun: 'sapphire hope-light blasts',
    damageKind: 'energy',
    minLevel: 6,
    maxLevel: 11,
  },
  violet: {
    color: 'Violet',
    corpsName: 'Star Sapphire Ring (Love)',
    emotion: 'Love',
    description: 'Crystallizes fierce violet passion into lethal amethyst tether-constructs.',
    flavorVerb: 'slashes with razor-sharp violet crystal constructs at',
    attackNoun: 'violet Star Sapphire crystal constructs',
    damageKind: 'slash',
    minLevel: 6,
    maxLevel: 11,
  },
  orange: {
    color: 'Orange',
    corpsName: 'Orange Lantern Ring (Avarice)',
    emotion: 'Greed',
    description: 'Manifests ravenous orange constructs bent on claiming every weapon and life.',
    flavorVerb: 'unleashes ravenous orange avarice-constructs at',
    attackNoun: 'orange avarice-light constructs',
    damageKind: 'energy',
    minLevel: 7,
    maxLevel: 12,
  },
  indigo: {
    color: 'Indigo',
    corpsName: 'Indigo Tribe Staff & Ring (Compassion)',
    emotion: 'Compassion',
    description: 'Teleports in indigo flares and channels the light of rival rings nearby.',
    flavorVerb: 'blinks in an indigo flare discharging staff-light into',
    attackNoun: 'indigo light-staff blasts',
    damageKind: 'energy',
    minLevel: 6,
    maxLevel: 11,
  },
  white: {
    color: 'White',
    corpsName: 'White Lantern Ring (Life)',
    emotion: 'Life',
    description: 'An extraordinarily rare incandescent ring commanding the full emotional spectrum.',
    flavorVerb: 'unleashes blinding prismatic White-Light energy at',
    attackNoun: 'prismatic White Lantern light',
    damageKind: 'energy',
    minLevel: 10,
    maxLevel: 12,
  },
  black: {
    color: 'Black',
    corpsName: 'Black Lantern Ring (Death)',
    emotion: 'Death',
    description: 'Pulses with cold necrotic blackness that drains warmth from living hearts.',
    flavorVerb: 'lashes with chilling Black-Lantern necrotic tendrils at',
    attackNoun: 'Black Lantern necrotic tendrils',
    damageKind: 'psychic',
    minLevel: 9,
    maxLevel: 12,
  },
};

const POWER_PROFILE_BY_NAME: Record<string, Omit<PowerCombatProfile, 'level'>> = (() => {
  const map: Record<string, Omit<PowerCombatProfile, 'level'>> = {};
  const allTemplates = [
    ...XMEN_POWERS,
    ...MARVEL_POWERS,
    ...DC_POWERS,
    ...ELEMENTAL_POWERS,
    ...SPIDERMAN_POWERS,
    ...BATMAN_POWERS,
    ...MORTAL_KOMBAT_POWERS,
  ];
  for (const tpl of allTemplates) {
    map[tpl.name] = {
      name: tpl.name,
      category: tpl.category,
      flavorVerb: tpl.flavorVerb,
      attackNoun: tpl.attackNoun,
      damageKind: tpl.damageKind,
      isRanged: Boolean(tpl.isRanged),
    };
  }
  for (const ring of Object.values(LANTERN_RINGS)) {
    map[ring.corpsName] = {
      name: ring.corpsName,
      category: `${ring.emotion} Spectrum`,
      flavorVerb: ring.flavorVerb,
      attackNoun: ring.attackNoun,
      damageKind: ring.damageKind,
      isRanged: true,
    };
  }
  return map;
})();

/**
 * Returns the combat profile for a tribute's assigned superpower / Lantern ring / ability gimmick,
 * or null if the tribute does not have a superpower/gimmick (e.g. classic arena or Hogwarts House tag).
 */
export function getPowerCombatProfile(t: TributeState): PowerCombatProfile | null {
  if (!t.powerName) return null;
  const base = POWER_PROFILE_BY_NAME[t.powerName];
  if (!base) return null;
  return {
    ...base,
    level: t.powerLevel ?? 0,
  };
}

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

export interface BiomeSuperpowerGuideEntry {
  name: string;
  category: string;
  description: string;
  minLevel: number;
  maxLevel: number;
  isRanged: boolean;
  elementType?: string;
}

export function getBiomeSuperpowerPool(
  biomeId: ArenaThemeId
): {
  mode: SuperpowerMode;
  title: string;
  subtitle: string;
  intro: string;
  powers: BiomeSuperpowerGuideEntry[];
} | null {
  const mode = getSuperpowerModeForBiome(biomeId);
  if (!mode) return null;
  const meta = getOriginStoryTitle(mode);
  if (mode === 'green_lantern') {
    return {
      mode,
      ...meta,
      powers: Object.values(LANTERN_RINGS).map((ring) => ({
        name: ring.corpsName,
        category: `${ring.emotion} Spectrum`,
        description: ring.description,
        minLevel: ring.minLevel,
        maxLevel: ring.maxLevel,
        isRanged: true,
      })),
    };
  }
  const pool = getPoolForMode(mode);
  return {
    mode,
    ...meta,
    powers: pool.map((p) => ({
      name: p.name,
      category: p.category,
      description: p.description,
      minLevel: p.minLevel,
      maxLevel: p.maxLevel,
      isRanged: Boolean(p.isRanged),
      elementType: p.elementType,
    })),
  };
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
  injuryPhrase: (partLabel: string, poss?: string) => string;
  escapePhrase: string | ((poss: string, obj: string) => string);
  clashIntro: string;
  clashDeathVerb: string;
  clashInjuryPhrase: (partLabel: string, poss?: string) => string;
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
    injuryPhrase: (part, poss = 'their') => `is seared across ${poss} ${part} by King Ghidorah’s grazing golden gravity lightning`,
    escapePhrase: 'dives beneath a collapsed subway stairwell just as golden lightning shatters the avenue overhead',
    clashIntro: 'Godzilla and King Ghidorah collide in a cataclysmic clash of blue atomic breath and golden gravity lightning!',
    clashDeathVerb: 'vaporized in the crossfire of Godzilla vs. King Ghidorah',
    clashInjuryPhrase: (part, poss = 'their') => `is scorched across ${poss} ${part} by stray gravity arcs during Godzilla vs. King Ghidorah`,
    godzillaWinText: 'Godzilla blasts a point-blank spiral atomic ray straight through King Ghidorah’s chest, killing the three-headed golden terror in a blinding storm of golden ash!',
  },
  {
    id: 'mothra',
    name: 'Mothra',
    title: 'Queen of the Monsters',
    arrivalText: 'Twin divine melodies echo across Tokyo as Mothra unfurls luminous golden wings above the shattered skyline!',
    roamMoveVerb: 'glides on shimmering luminous wings into',
    rampageDeathVerb: 'swept into collapsing rubble by Mothra’s hurricane wing-gusts',
    injuryKind: 'blunt',
    injuryPhrase: (part, poss = 'their') => `is hurled against a steel girder by Mothra’s gale-force downdraft, brutally battering ${poss} ${part}`,
    escapePhrase: 'anchors behind a reinforced concrete pillar until Mothra’s blinding wing-gale passes',
    clashIntro: 'Mothra dives through glittering clouds of reflective scales to intercept Godzilla amidst the burning towers!',
    clashDeathVerb: 'crushed by collapsing skyscrapers during Godzilla vs. Mothra',
    clashInjuryPhrase: (part, poss = 'their') => `is battered across ${poss} ${part} by falling masonry during Godzilla vs. Mothra`,
    godzillaWinText: 'Blinded briefly by Mothra’s golden scales, Godzilla unleashes a point-blank nuclear pulse that kills Mothra in a shower of luminous embers!',
  },
  {
    id: 'mechagodzilla',
    name: 'Mechagodzilla',
    title: 'Cybernetic Apex Titan',
    arrivalText: 'Steel thrusters roar from the horizon as Mechagodzilla lands, locking crimson optical lasers onto the city!',
    roamMoveVerb: 'stomps with earth-shaking titanium thrusters into',
    rampageDeathVerb: 'obliterated by Mechagodzilla’s full-salvo finger missiles',
    injuryKind: 'burn',
    injuryPhrase: (part, poss = 'their') => `is grazed across ${poss} ${part} by Mechagodzilla’s scorching prism-laser sweep`,
    escapePhrase: 'rolls into a subterranean transit arcade right before finger-missiles flatten the block',
    clashIntro: 'Godzilla charges straight into Mechagodzilla’s rainbow-beam barrage as skyscrapers shear in half around them!',
    clashDeathVerb: 'caught in the detonating crossfire of Godzilla vs. Mechagodzilla',
    clashInjuryPhrase: (part, poss = 'their') => `is burned across ${poss} ${part} by exploding missile shrapnel during Godzilla vs. Mechagodzilla`,
    godzillaWinText: 'Godzilla rips through Mechagodzilla’s shoulder cannons and melts its titanium reactor core into slag, destroying the cybernetic titan for good!',
  },
  {
    id: 'rodan',
    name: 'Rodan',
    title: 'The Fire Demon',
    arrivalText: 'A sonic boom shatters every remaining window in Tokyo as volcanic demon Rodan screams low over the district!',
    roamMoveVerb: 'screeches overhead at supersonic speed into',
    rampageDeathVerb: 'incinerated by the superheated shockwave of Rodan’s sonic flyby',
    injuryKind: 'burn',
    injuryPhrase: (part, poss = 'their') => `is blistered across ${poss} ${part} by the scorching volcanic wake of Rodan’s low dive`,
    escapePhrase: 'drops flat behind a reinforced seawall as Rodan’s flaming shockwave blasts overhead',
    clashIntro: 'Rodan swoops in a blaze of volcanic embers straight into Godzilla’s path as shockwaves flatten entire city blocks!',
    clashDeathVerb: 'incinerated in the blazing shockwaves of Godzilla vs. Rodan',
    clashInjuryPhrase: (part, poss = 'their') => `is seared across ${poss} ${part} by volcanic fallout during Godzilla vs. Rodan`,
    godzillaWinText: 'Godzilla catches Rodan mid-dive with a crushing tail slam and point-blank atomic blast, killing the volcanic fire demon amid the burning ruins!',
  },
  {
    id: 'anguirus',
    name: 'Anguirus',
    title: 'The Spiked Burrower',
    arrivalText: 'Asphalt buckles and bursts skyward as the armored ankylosaur Kaiju Anguirus charges into the sector!',
    roamMoveVerb: 'barrels through crumbling avenues into',
    rampageDeathVerb: 'crushed beneath Anguirus’s rolling spiked-carapace charge',
    injuryKind: 'blunt',
    injuryPhrase: (part, poss = 'their') => `is slammed by flying concrete slabs from Anguirus’s thunderous charge, fracturing ${poss} ${part}`,
    escapePhrase: 'vaults onto an elevated pedestrian bridge seconds before Anguirus’s spiked tail smashes the street below',
    clashIntro: 'Anguirus curls into a thunderous spiked boulder and slams headlong into Godzilla’s flank!',
    clashDeathVerb: 'flattened beneath collapsing avenues during Godzilla vs. Anguirus',
    clashInjuryPhrase: (part, poss = 'their') => `is struck across ${poss} ${part} by tumbling boulders during Godzilla vs. Anguirus`,
    godzillaWinText: 'Godzilla overpowers Anguirus with colossal strength and blasts him point-blank with atomic fire, slaying the spiked armored titan amid the shattered avenues!',
  },
  {
    id: 'gigan',
    name: 'Gigan',
    title: 'Cyborg Space Hunter',
    arrivalText: 'A crimson visor flashes through the smoke as the scythe-armed cyborg Kaiju Gigan drops from orbit!',
    roamMoveVerb: 'jets on shrieking alien thrusters into',
    rampageDeathVerb: 'bisected by Gigan’s spinning chest buzzsaw and razor hooks',
    injuryKind: 'claw_gash',
    injuryPhrase: (part, poss = 'their') => `is deeply slashed across ${poss} ${part} by razor steel shrapnel sheared loose by Gigan’s scythes`,
    escapePhrase: (_poss, obj) => `sprints through a shattered parking deck as Gigan’s visor laser slices the street behind ${obj}`,
    clashIntro: 'Sparks explode across the avenue as Gigan’s titanium scythes clash against Godzilla’s atomic-charged dorsal plates!',
    clashDeathVerb: 'shredded in the violent crossfire of Godzilla vs. Gigan',
    clashInjuryPhrase: (part, poss = 'their') => `is gashed across ${poss} ${part} by flying titanium shrapnel during Godzilla vs. Gigan`,
    godzillaWinText: 'Godzilla seizes Gigan’s hook-arm and obliterates him with a point-blank atomic blast, killing the cyborg space hunter in a blinding explosion!',
  },
  {
    id: 'king_kong',
    name: 'King Kong',
    title: 'Ruler of Skull Island',
    arrivalText: 'A thunderous chest-beat rattles Tokyo’s foundations as King Kong leaps from the bay onto the shattered highway!',
    roamMoveVerb: 'bounds across shattered rooftops into',
    rampageDeathVerb: 'flattened beneath a concrete highway overpass hurled by King Kong',
    injuryKind: 'blunt',
    injuryPhrase: (part, poss = 'their') => `is clipped across ${poss} ${part} by shattering highway debris hurled by King Kong`,
    escapePhrase: 'scrambles beneath a steel rail trestle just as King Kong’s titanic fist craters the boulevard',
    clashIntro: 'King Kong swings a glowing charged battle-axe straight into Godzilla’s atomic breath as the two Alphas shake Tokyo to its bedrock!',
    clashDeathVerb: 'crushed in the skyscraper-shattering brawl of Godzilla vs. King Kong',
    clashInjuryPhrase: (part, poss = 'their') => `is battered across ${poss} ${part} by collapsing steel beams during Godzilla vs. King Kong`,
    godzillaWinText: 'After a brutal skyscraper-shattering brawl, Godzilla overwhelms King Kong and kills him with a point-blank atomic ray, claiming undisputed dominion over Tokyo!',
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
    escapePhrase: (poss) => `covers ${poss} face with a damp jacket and sprints upwind ahead of Hedorah’s acid mist`,
    clashIntro: 'Godzilla wades into clouds of boiling toxic sludge to trade devastating blows with the towering Smog Monster Hedorah!',
    clashDeathVerb: 'dissolved in the boiling toxic fallout of Godzilla vs. Hedorah',
    clashInjuryPhrase: () => 'is overcome by toxic sulfuric vapor billowing out of Godzilla vs. Hedorah',
    godzillaWinText: 'Godzilla superheats the skyline with sustained atomic fire, dehydrating and killing the Smog Monster Hedorah in a pillar of brittle ash!',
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
    godzillaWinText: 'Godzilla fires a concentrated atomic blast straight down Biollante’s maw, killing the bio-titan and scattering its remains into glittering golden spores!',
  },
];

export const GODZILLA_OUTER_LOCS: LocationId[] = ['forest', 'field', 'lake'];

export function ensureKaijuLedger(state: EngineState): KaijuLedgerState {
  if (!state.kaijuLedger) {
    state.kaijuLedger = {
      godzillaLocation: state.godzillaLocation ?? null,
      godzillaAlive: state.godzillaAlive !== false,
      godzillaStatusNote: 'Prowling Tokyo',
      activeGuestKaiju: state.activeGuestKaiju ? { ...state.activeGuestKaiju } : null,
      kaijuEntries: [],
      crossfireHistory: [],
      totalRampageChecks: 0,
      totalRampageKills: 0,
      totalRampageInjuries: 0,
      totalRampageEscapes: 0,
      totalCrossfireCaught: 0,
      totalCrossfireSurvived: 0,
      totalCrossfireInjured: 0,
      totalCrossfireKilled: 0,
      tributeSurvivalStats: [],
    };
  }
  const ledger = state.kaijuLedger;
  if (!ledger.kaijuEntries.some((e) => e.kaijuId === 'godzilla')) {
    ledger.kaijuEntries.unshift({
      kaijuId: 'godzilla',
      name: 'Godzilla',
      status: state.godzillaAlive === false ? 'slain' : 'active',
      currentLocation: state.godzillaLocation ?? null,
      arrivalPhase: 'Game Start',
      slainPhase: null,
      slainBy: null,
      phasesActive: 1,
      movesCount: 0,
      rampageChecks: 0,
      rampageKills: 0,
      rampageInjuries: 0,
      rampageEscapes: 0,
      crossfireKills: 0,
      finalEventKills: 0,
      killedTributes: [],
    });
  }
  ledger.godzillaLocation = state.godzillaLocation ?? null;
  ledger.godzillaAlive = state.godzillaAlive !== false;
  ledger.activeGuestKaiju = state.activeGuestKaiju ? { ...state.activeGuestKaiju } : null;
  return ledger;
}

function getOrCreateTributeKaijuStat(
  ledger: KaijuLedgerState,
  t: TributeState
): KaijuTributeSurvivalStat {
  let rec = ledger.tributeSurvivalStats.find((s) => s.tributeId === t.id);
  if (!rec) {
    rec = {
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      alive: t.alive,
      rampageChecksSurvived: 0,
      crossfiresSurvived: 0,
      kaijuInjuries: 0,
      killedByKaiju: null,
    };
    ledger.tributeSurvivalStats.push(rec);
  }
  rec.alive = t.alive;
  return rec;
}

function getOrCreateKaijuEntry(
  ledger: KaijuLedgerState,
  kaijuId: string,
  name: string,
  location: LocationId | null,
  arrivalPhase: string
): KaijuRampageEntry {
  let entry = ledger.kaijuEntries.find((e) => e.kaijuId === kaijuId);
  if (!entry) {
    entry = {
      kaijuId,
      name,
      status: 'active',
      currentLocation: location,
      arrivalPhase,
      slainPhase: null,
      slainBy: null,
      phasesActive: 1,
      movesCount: 0,
      rampageChecks: 0,
      rampageKills: 0,
      rampageInjuries: 0,
      rampageEscapes: 0,
      crossfireKills: 0,
      finalEventKills: 0,
      killedTributes: [],
    };
    ledger.kaijuEntries.push(entry);
  }
  if (!entry.killedTributes) entry.killedTributes = [];
  if (entry.crossfireKills === undefined) entry.crossfireKills = 0;
  if (entry.finalEventKills === undefined) entry.finalEventKills = 0;
  return entry;
}

export function recordKaijuCrossfireInLedger(
  state: EngineState,
  record: KaijuCrossfireRecord,
  tributeOutcomes: {
    tribute: TributeState;
    outcome: 'escaped' | 'injured' | 'killed';
    cause?: string;
  }[],
  phaseLabel: string
): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  const ledger = ensureKaijuLedger(state);
  ledger.crossfireHistory.push({ ...record });
  ledger.totalCrossfireCaught += record.caughtInCrossfire;
  ledger.totalCrossfireSurvived += record.escapedUnscathed + record.injured;
  ledger.totalCrossfireInjured += record.injured;
  ledger.totalCrossfireKilled += record.killed;

  // Mark the guest Kaiju as slain by Godzilla
  const gzEntry = getOrCreateKaijuEntry(
    ledger,
    'godzilla',
    'Godzilla',
    state.godzillaLocation ?? null,
    'Game Start'
  );
  const guestEntry = getOrCreateKaijuEntry(
    ledger,
    record.kaijuId,
    record.kaijuName,
    null,
    phaseLabel
  );
  guestEntry.status = 'slain';
  guestEntry.currentLocation = null;
  guestEntry.slainPhase = phaseLabel;
  guestEntry.slainBy = 'Godzilla';

  for (const item of tributeOutcomes) {
    const stat = getOrCreateTributeKaijuStat(ledger, item.tribute);
    if (item.outcome === 'escaped') {
      stat.crossfiresSurvived += 1;
    } else if (item.outcome === 'injured') {
      stat.crossfiresSurvived += 1;
      stat.kaijuInjuries += 1;
    } else if (item.outcome === 'killed') {
      stat.alive = false;
      stat.killedByKaiju = `Godzilla vs. ${record.kaijuName}`;
      const victimRec = {
        tributeId: item.tribute.id,
        tributeName: item.tribute.name,
        district: item.tribute.district,
        phaseLabel,
        cause:
          item.cause ??
          `killed in the crossfire of Godzilla vs. ${record.kaijuName}`,
        context: 'crossfire' as const,
      };
      gzEntry.crossfireKills = (gzEntry.crossfireKills ?? 0) + 1;
      gzEntry.killedTributes = [...(gzEntry.killedTributes ?? []), victimRec];
      guestEntry.crossfireKills = (guestEntry.crossfireKills ?? 0) + 1;
      guestEntry.killedTributes = [...(guestEntry.killedTributes ?? []), victimRec];
    }
  }
  ledger.activeGuestKaiju = null;
}

export function recordGodzillaFinalEventKill(
  state: EngineState,
  tribute: TributeState,
  finalBannerKey: string,
  cause: string,
  phaseLabel: string
): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  const ledger = ensureKaijuLedger(state);
  const tStat = getOrCreateTributeKaijuStat(ledger, tribute);
  tStat.alive = false;

  let targetEntry: KaijuRampageEntry | null = null;
  if (finalBannerKey.includes('destoroyah')) {
    targetEntry = getOrCreateKaijuEntry(
      ledger,
      'destoroyah',
      'Destoroyah',
      null,
      phaseLabel
    );
    targetEntry.status = 'final_event';
    tStat.killedByKaiju = 'Destoroyah';
  } else if (finalBannerKey.includes('spacegodzilla')) {
    targetEntry = getOrCreateKaijuEntry(
      ledger,
      'spacegodzilla',
      'SpaceGodzilla',
      null,
      phaseLabel
    );
    targetEntry.status = 'final_event';
    tStat.killedByKaiju = 'SpaceGodzilla';
  } else if (finalBannerKey.includes('burning_godzilla')) {
    targetEntry = getOrCreateKaijuEntry(
      ledger,
      'godzilla',
      'Godzilla',
      null,
      'Game Start'
    );
    tStat.killedByKaiju = 'Burning Godzilla';
  } else if (finalBannerKey.includes('oxygen_destroyer')) {
    tStat.killedByKaiju = 'Oxygen Destroyer';
  }

  if (targetEntry) {
    targetEntry.finalEventKills = (targetEntry.finalEventKills ?? 0) + 1;
    targetEntry.killedTributes = [
      ...(targetEntry.killedTributes ?? []),
      {
        tributeId: tribute.id,
        tributeName: tribute.name,
        district: tribute.district,
        phaseLabel,
        cause,
        context: 'final_event',
      },
    ];
  }
}

export function buildKaijuLedgerSnapshot(
  state: EngineState
): KaijuLedgerSnapshot | undefined {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return undefined;
  const ledger = ensureKaijuLedger(state);
  // Refresh living status for all tracked tributes
  const syncedTributeStats = ledger.tributeSurvivalStats.map((s) => ({
    ...s,
    alive: state.tributes[s.tributeId]?.alive ?? s.alive,
  }));
  return {
    godzillaLocation: state.godzillaLocation ?? null,
    godzillaAlive: state.godzillaAlive !== false,
    godzillaStatusNote: ledger.godzillaStatusNote,
    activeGuestKaiju: state.activeGuestKaiju ? { ...state.activeGuestKaiju } : null,
    kaijuEntries: ledger.kaijuEntries.map((e) => ({
      ...e,
      killedTributes: (e.killedTributes ?? []).map((v) => ({ ...v })),
    })),
    crossfireHistory: ledger.crossfireHistory.map((c) => ({
      ...c,
      survivorNames: [...c.survivorNames],
      casualtyNames: [...c.casualtyNames],
    })),
    totalRampageChecks: ledger.totalRampageChecks,
    totalRampageKills: ledger.totalRampageKills,
    totalRampageInjuries: ledger.totalRampageInjuries,
    totalRampageEscapes: ledger.totalRampageEscapes,
    totalCrossfireCaught: ledger.totalCrossfireCaught,
    totalCrossfireSurvived: ledger.totalCrossfireSurvived,
    totalCrossfireInjured: ledger.totalCrossfireInjured,
    totalCrossfireKilled: ledger.totalCrossfireKilled,
    tributeSurvivalStats: syncedTributeStats,
  };
}

export function initGodzillaEcosystem(state: EngineState, rng: () => number): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  if (state.godzillaLocation) {
    ensureKaijuLedger(state);
    return;
  }
  state.godzillaAlive = true;
  state.godzillaLocation = GODZILLA_OUTER_LOCS[Math.floor(rng() * GODZILLA_OUTER_LOCS.length)];
  state.activeGuestKaiju = null;
  state.godzillaKaijuSpawnedIds = [];
  state.godzillaKilledKaijuIds = [];
  state.godzillaKaijuJustArrived = false;
  const ledger = ensureKaijuLedger(state);
  const gz = ledger.kaijuEntries.find((e) => e.kaijuId === 'godzilla');
  if (gz) gz.currentLocation = state.godzillaLocation;
}

/**
 * Spawns one of the 9 Guest Kaiju in an outer sector where Godzilla is NOT currently located.
 * Does NOT clear out tributes from that sector — the new Kaiju simply arrives there.
 * Any Kaiju already killed by Godzilla during this game can never appear again.
 */
export function pickGodzillaKaijuArrival(
  state: EngineState,
  rng: () => number,
  forcedKaijuId?: string | null,
  arrivalPhaseLabel = 'Arena Event'
): { kaiju: GuestKaijuDef; spawnLoc: LocationId } | null {
  if (state.config.arenaThemeId !== 'godzilla_tokyo' || state.finalEventOccurred) return null;
  initGodzillaEcosystem(state, rng);
  if (!state.godzillaAlive || state.activeGuestKaiju) return null;

  const killed = new Set(state.godzillaKilledKaijuIds ?? []);
  const unavailable = new Set([
    ...(state.godzillaKaijuSpawnedIds ?? []),
    ...(state.godzillaKilledKaijuIds ?? []),
  ]);

  let chosen: GuestKaijuDef | undefined;
  if (forcedKaijuId) {
    if (killed.has(forcedKaijuId) || unavailable.has(forcedKaijuId)) {
      return null;
    }
    chosen = GODZILLA_GUEST_KAIJU.find((k) => k.id === forcedKaijuId);
  }
  if (!chosen) {
    const avail = GODZILLA_GUEST_KAIJU.filter((k) => !unavailable.has(k.id));
    if (avail.length === 0) return null;
    chosen = avail[Math.floor(rng() * avail.length)];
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

  const ledger = ensureKaijuLedger(state);
  const entry = getOrCreateKaijuEntry(ledger, chosen.id, chosen.name, spawnLoc, arrivalPhaseLabel);
  entry.status = 'active';
  entry.currentLocation = spawnLoc;
  ledger.activeGuestKaiju = { ...state.activeGuestKaiju };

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
  const ledger = ensureKaijuLedger(state);
  const gzEntry = getOrCreateKaijuEntry(ledger, 'godzilla', 'Godzilla', state.godzillaLocation, 'Game Start');
  gzEntry.phasesActive += 1;

  // 1. Godzilla movement roll (outer sectors only, never Cornucopia)
  const prevGzLoc = state.godzillaLocation;
  if (rng() < KAIJU_MOVE_CHANCE) {
    const otherOuter = GODZILLA_OUTER_LOCS.filter((l) => l !== prevGzLoc);
    const nextGzLoc = otherOuter[Math.floor(rng() * otherOuter.length)];
    state.godzillaLocation = nextGzLoc;
    gzEntry.currentLocation = nextGzLoc;
    gzEntry.movesCount += 1;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `Seismic footsteps rattle Tokyo as Godzilla marches from ${arena.locationLabels[prevGzLoc]} into ${arena.locationLabels[nextGzLoc]}, dorsal spines crackling with blue Cherenkov radiation!`,
    });
  } else {
    gzEntry.currentLocation = prevGzLoc;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `Godzilla continues prowling through ${arena.locationLabels[prevGzLoc]}, his haunting roar echoing off the shattered skyscrapers.`,
    });
  }
  ledger.godzillaLocation = state.godzillaLocation;

  // 2. Active Guest Kaiju movement roll (holds its arrival zone on the exact phase it arrived)
  if (state.activeGuestKaiju) {
    const guestDef =
      GODZILLA_GUEST_KAIJU.find((k) => k.id === state.activeGuestKaiju!.id) ??
      GODZILLA_GUEST_KAIJU[0];
    const prevKLoc = state.activeGuestKaiju.location;
    const guestEntry = getOrCreateKaijuEntry(ledger, guestDef.id, guestDef.name, prevKLoc, 'Arena Event');
    guestEntry.phasesActive += 1;

    if (state.godzillaKaijuJustArrived) {
      state.godzillaKaijuJustArrived = false;
      guestEntry.currentLocation = prevKLoc;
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
      guestEntry.currentLocation = nextKLoc;
      guestEntry.movesCount += 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${guestDef.name} ${guestDef.roamMoveVerb} ${arena.locationLabels[nextKLoc]}!`,
      });
    } else {
      guestEntry.currentLocation = prevKLoc;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `${guestDef.name} continues stalking amid the ruins of ${arena.locationLabels[prevKLoc]}.`,
      });
    }
    ledger.activeGuestKaiju = { ...state.activeGuestKaiju };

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
  cb: KaijuSurvivalCallbacks,
  phaseLabel = 'Arena Phase'
): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo' || state.finalEventOccurred) {
    return;
  }
  if (!state.godzillaAlive) return;

  const arena = getArenaTheme('godzilla_tokyo');
  const ledger = ensureKaijuLedger(state);
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  // 1. Tributes sharing Godzilla's sector (partial chance per tribute to face a survival check)
  if (state.godzillaLocation) {
    const gzEntry = getOrCreateKaijuEntry(ledger, 'godzilla', 'Godzilla', state.godzillaLocation, 'Game Start');
    const gzLocLabel = arena.locationLabels[state.godzillaLocation];
    const inGzSector = living.filter((t) => t.alive && t.location === state.godzillaLocation);
    for (const t of inGzSector) {
      const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
      if (stillAliveCount <= 1) break;
      // Only a ~26% chance each Day/Night that this tribute crosses Godzilla's direct path
      if (rng() > 0.26) continue;

      gzEntry.rampageChecks += 1;
      ledger.totalRampageChecks += 1;
      const tStat = getOrCreateTributeKaijuStat(ledger, t);

      const d = Math.max(-4, Math.min(4, t.dex));
      const deathChance = 0.24 - d * 0.035; // -4 -> 38%, 0 -> 24%, +4 -> 10%
      const injuryChance = 0.36 - d * 0.035; // -4 -> 50%, 0 -> 36%, +4 -> 22%
      const roll = rng();

      if (roll < deathChance) {
        const cause =
          rng() < 0.55
            ? 'incinerated by Godzilla’s atomic breath'
            : 'crushed beneath Godzilla’s colossal footsteps';
        gzEntry.rampageKills += 1;
        gzEntry.killedTributes = [
          ...(gzEntry.killedTributes ?? []),
          {
            tributeId: t.id,
            tributeName: t.name,
            district: t.district,
            phaseLabel,
            cause,
            context: 'rampage',
          },
        ];
        ledger.totalRampageKills += 1;
        tStat.alive = false;
        tStat.killedByKaiju = 'Godzilla';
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
        gzEntry.rampageInjuries += 1;
        ledger.totalRampageInjuries += 1;
        tStat.rampageChecksSurvived += 1;
        tStat.kaijuInjuries += 1;
        const isBurn = rng() < 0.55;
        const tp = getPronouns(t);
        cb.injure(t, isBurn ? 'burn' : 'blunt', (partLabel) =>
          isBurn
            ? `Godzilla’s atomic heat-wave sweeps ${gzLocLabel}—${t.name} barely scrambles behind a concrete retaining wall, suffering severe radiation burns across ${tp.poss} ${partLabel}!`
            : `Godzilla’s thunderous footsteps collapse a storefront in ${gzLocLabel}—${t.name} dives clear of the rubble but suffers a crushing blow to ${tp.poss} ${partLabel}!`
        );
      } else {
        gzEntry.rampageEscapes += 1;
        ledger.totalRampageEscapes += 1;
        tStat.rampageChecksSurvived += 1;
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
      const kEntry = getOrCreateKaijuEntry(ledger, guestDef.id, guestDef.name, kLoc, 'Arena Event');
      const kLocLabel = arena.locationLabels[kLoc];
      const inGuestSector = living.filter((t) => t.alive && t.location === kLoc);
      for (const t of inGuestSector) {
        const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
        if (stillAliveCount <= 1) break;
        // Only a ~24% chance each Day/Night that this tribute has to make a survival check
        if (rng() > 0.24) continue;

        kEntry.rampageChecks += 1;
        ledger.totalRampageChecks += 1;
        const tStat = getOrCreateTributeKaijuStat(ledger, t);

        const d = Math.max(-4, Math.min(4, t.dex));
        const deathChance = 0.22 - d * 0.03; // -4 -> 34%, 0 -> 22%, +4 -> 10%
        const injuryChance = 0.35 - d * 0.035; // -4 -> 49%, 0 -> 35%, +4 -> 21%
        const roll = rng();

        if (roll < deathChance) {
          kEntry.rampageKills += 1;
          kEntry.killedTributes = [
            ...(kEntry.killedTributes ?? []),
            {
              tributeId: t.id,
              tributeName: t.name,
              district: t.district,
              phaseLabel,
              cause: guestDef.rampageDeathVerb,
              context: 'rampage',
            },
          ];
          ledger.totalRampageKills += 1;
          tStat.alive = false;
          tStat.killedByKaiju = guestDef.name;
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
          kEntry.rampageInjuries += 1;
          ledger.totalRampageInjuries += 1;
          tStat.rampageChecksSurvived += 1;
          tStat.kaijuInjuries += 1;
          const tp = getPronouns(t);
          cb.injure(t, guestDef.injuryKind, (partLabel) =>
            `${guestDef.name} attacks across ${kLocLabel}—${t.name} narrowly survives, but ${guestDef.injuryPhrase(partLabel, tp.poss)}!`
          );
        } else {
          kEntry.rampageEscapes += 1;
          ledger.totalRampageEscapes += 1;
          tStat.rampageChecksSurvived += 1;
          const tp = getPronouns(t);
          const escapeText =
            typeof guestDef.escapePhrase === 'function'
              ? guestDef.escapePhrase(tp.poss, tp.obj)
              : guestDef.escapePhrase;
          targetLogs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `${guestDef.name} sweeps across ${kLocLabel}—${t.name} ${escapeText}!`,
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

  const ledger = ensureKaijuLedger(state);
  const gzEntry = getOrCreateKaijuEntry(ledger, 'godzilla', 'Godzilla', state.godzillaLocation ?? null, 'Game Start');
  const activeGuest = state.activeGuestKaiju ?? null;
  const activeGuestName = activeGuest?.name ?? null;
  if (activeGuest) {
    const killedSet = new Set(state.godzillaKilledKaijuIds ?? []);
    killedSet.add(activeGuest.id);
    state.godzillaKilledKaijuIds = Array.from(killedSet);
    const guestEntry = getOrCreateKaijuEntry(ledger, activeGuest.id, activeGuest.name, null, 'Arena Event');
    guestEntry.status = 'slain';
    guestEntry.currentLocation = null;
    guestEntry.slainPhase = 'Final Event';
    guestEntry.slainBy = finalBannerKey.includes('destoroyah')
      ? 'Destoroyah'
      : finalBannerKey.includes('spacegodzilla')
      ? 'SpaceGodzilla'
      : finalBannerKey.includes('oxygen_destroyer')
      ? 'Oxygen Destroyer'
      : 'Burning Godzilla';
  }

  if (finalBannerKey.includes('destoroyah')) {
    state.godzillaFinalEventId = 'destoroyah';
    state.godzillaAlive = false;
    state.godzillaLocation = null;
    state.activeGuestKaiju = null;
    gzEntry.status = 'slain';
    gzEntry.currentLocation = null;
    gzEntry.slainPhase = 'Final Event';
    gzEntry.slainBy = 'Destoroyah';
    const destoroyahEntry = getOrCreateKaijuEntry(
      ledger,
      'destoroyah',
      'Destoroyah',
      null,
      'Final Event'
    );
    destoroyahEntry.status = 'final_event';
    destoroyahEntry.currentLocation = null;
    destoroyahEntry.slainPhase = 'Epilogue';
    destoroyahEntry.slainBy = 'Burning Godzilla';
    ledger.godzillaStatusNote = 'Felled by Destoroyah (Returns as Burning Godzilla)';
    ledger.godzillaAlive = false;
    ledger.godzillaLocation = null;
    ledger.activeGuestKaiju = null;
    state.godzillaResultBannerKey = 'godzilla_res_destoroyah';
    state.godzillaEpilogueText =
      'Just as Destoroyah looms triumphant over the smoking ruins around the Imperial Palace Bunker, the shattered ground erupts in blinding crimson light—Godzilla returns as Burning Godzilla! Surging with unstoppable thermonuclear power, he unleashes a blazing red spiral ray to defeat Destoroyah, the monster that had seemingly killed him, reclaiming Tokyo’s scorched horizon as the Games conclude.';
    return activeGuestName
      ? `TITAN MASSACRE: Destoroyah tears through Tokyo with terrifying micro-oxygen beams—killing Godzilla in a cataclysmic clash and slaughtering ${activeGuestName} as well before leveling every outer district!`
      : `FALL OF THE KING: Destoroyah overwhelms and kills Godzilla amid the burning ruins of Tokyo, leaving only the Imperial Palace Bunker standing!`;
  }

  if (finalBannerKey.includes('spacegodzilla')) {
    state.godzillaFinalEventId = 'spacegodzilla';
    state.godzillaAlive = false;
    state.godzillaLocation = null;
    state.activeGuestKaiju = null;
    gzEntry.status = 'slain';
    gzEntry.currentLocation = null;
    gzEntry.slainPhase = 'Final Event';
    gzEntry.slainBy = 'SpaceGodzilla';
    const spaceEntry = getOrCreateKaijuEntry(
      ledger,
      'spacegodzilla',
      'SpaceGodzilla',
      null,
      'Final Event'
    );
    spaceEntry.status = 'final_event';
    spaceEntry.currentLocation = null;
    spaceEntry.slainPhase = 'Epilogue';
    spaceEntry.slainBy = 'Burning Godzilla';
    ledger.godzillaStatusNote = 'Felled by SpaceGodzilla (Returns as Burning Godzilla)';
    ledger.godzillaAlive = false;
    ledger.godzillaLocation = null;
    ledger.activeGuestKaiju = null;
    state.godzillaResultBannerKey = 'godzilla_res_spacegodzilla';
    state.godzillaEpilogueText =
      'Beneath the eerie violet glare of the Crystal Fortress, the shattered Tokyo skyline suddenly blazes with molten crimson fire—Godzilla returns as Burning Godzilla! Shattering the alien crystal spires in a roaring nuclear storm, he destroys SpaceGodzilla, the cosmic tyrant that had seemingly killed him, before the sirens finally fall silent over the ruins.';
    return activeGuestName
      ? `COSMIC ANNIHILATION: SpaceGodzilla’s corona beams and towering crystal fortress impale and kill Godzilla—and obliterate ${activeGuestName} as well—before sealing off all outer Tokyo districts!`
      : `FALL OF THE KING: SpaceGodzilla impales and kills Godzilla beneath a forest of cosmic crystal spires, forcing every surviving tribute into the Imperial Palace Bunker!`;
  }

  if (finalBannerKey.includes('oxygen_destroyer')) {
    state.godzillaFinalEventId = 'oxygen_destroyer';
    state.godzillaAlive = false;
    state.godzillaLocation = null;
    state.activeGuestKaiju = null;
    gzEntry.status = 'slain';
    gzEntry.currentLocation = null;
    gzEntry.slainPhase = 'Final Event';
    gzEntry.slainBy = 'Oxygen Destroyer';
    ledger.godzillaStatusNote = 'Dissolved by Oxygen Destroyer (Returns as Burning Godzilla)';
    ledger.godzillaAlive = false;
    ledger.godzillaLocation = null;
    ledger.activeGuestKaiju = null;
    state.godzillaResultBannerKey = 'godzilla_res_oxygen';
    state.godzillaEpilogueText =
      'Long after the Oxygen Destroyer’s bubbling vortex seemingly killed him in Tokyo Bay, the dark sea erupts in blinding scarlet flames—Godzilla returns as Burning Godzilla! Consumed by thermonuclear fury and enraged at humanity for unleashing the weapon against him, the incandescent King of the Monsters turns his burning wrath back toward the trembling shoreline as the Games conclude.';
    return activeGuestName
      ? `OXYGEN DESTROYER DETONATED: The blinding micro-oxygen shockwave kills Godzilla in Tokyo Bay—and kills ${activeGuestName} as well—dissolving every titan in the arena in an instant!`
      : `OXYGEN DESTROYER DETONATED: The lethal micro-oxygen vortex kills Godzilla in a blinding decompression flash across Tokyo Bay!`;
  }

  // Burning Godzilla
  state.godzillaFinalEventId = 'burning_godzilla';
  state.godzillaAlive = true;
  state.godzillaLocation = null;
  state.activeGuestKaiju = null;
  gzEntry.status = 'final_event';
  gzEntry.currentLocation = null;
  ledger.godzillaStatusNote = 'Burning Godzilla — Thermonuclear Meltdown';
  ledger.godzillaAlive = true;
  ledger.godzillaLocation = null;
  ledger.activeGuestKaiju = null;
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
