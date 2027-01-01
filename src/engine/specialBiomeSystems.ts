import {
  ActiveGuestKaijuState,
  ArenaThemeId,
  EngineState,
  GodzillaFinalEventId,
  KaijuCrossfireRecord,
  KaijuLedgerSnapshot,
  KaijuLedgerState,
  KaijuRampageEntry,
  KaijuThreatLevel,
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
import { formatComicAlignmentLabel, initComicUniverseState } from './comicSystems';
import { enforceAllCriticalInjuryIncapacitations } from './injuriesAndNeeds';
import {
  assignDragonsAndBuildTamingPage,
  DRAGON_MECHANIC_META,
  DRAGON_SPECIES_POOL,
  DragonCombatEnvContext,
  getDragonCombatBonus,
  getDragonCombatProfile,
  getDragonMatchupBonus,
  processDragonPhaseMechanics,
  tryDragonPreventDeath,
  tryEvolveDragonBondForPhase,
} from './dragonRiderSystem';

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

export type PowerMechanicId =
  | 'gamma_rage'
  | 'healing_factor'
  | 'vibranium_reflect'
  | 'solar_kryptonian'
  | 'kryptonite_hunter'
  | 'speedster_blur'
  | 'stealth_vanish'
  | 'symbiote_hunger'
  | 'sonic_disruptor'
  | 'mystic_portal'
  | 'telepathy_read'
  | 'tactician_prep'
  | 'hellfire_vengeance'
  | 'underdog_squirrel'
  | 'comic_gadget_wild'
  | 'joke_mishap';

export const POWER_MECHANIC_META: Record<PowerMechanicId, { label: string; summary: string }> = {
  gamma_rage: {
    label: 'Gamma Rage',
    summary: 'Gains +2.5 combat per active critical injury (up to +7.5), growing deadlier the more hurt they get.',
  },
  healing_factor: {
    label: 'Healing Factor',
    summary: 'Regenerates critical injuries between phases and can survive one fatal blow per game.',
  },
  vibranium_reflect: {
    label: 'Kinetic Reflect',
    summary: 'Absorbs enemy momentum for +2.0 combat whenever fighting a higher Power Level rival.',
  },
  solar_kryptonian: {
    label: 'Yellow Sun Surge',
    summary: '+2.0 combat during Day phases under yellow sunlight; −1.5 at Night; vulnerable to Kryptonite counters.',
  },
  kryptonite_hunter: {
    label: 'Kryptonite Counter',
    summary: 'Deals a massive +4.5 counter bonus against Kryptonian tributes and high-tier solar metas.',
  },
  speedster_blur: {
    label: 'Speedster Phase',
    summary: 'Can phase/sprint out of one fatal blow per game, relocating instantly to another sector.',
  },
  stealth_vanish: {
    label: 'Unseen Slip',
    summary: 'Can slip past one fatal strike undetected and silently pilfer supplies between phases.',
  },
  symbiote_hunger: {
    label: 'Symbiote Bloodlust',
    summary: 'Gains +1.5 combat per kill (up to +3.0) and feeds on aggression, but suffers Sonic vulnerability.',
  },
  sonic_disruptor: {
    label: 'Sonic Disruptor',
    summary: 'Deals +3.0 sonic resonance bonus against Symbiotes and shatters cover in duels.',
  },
  mystic_portal: {
    label: 'Mystic Portal',
    summary: 'Can open an emergency sling-ring or arcane ward to evade one fatal blow or escape danger.',
  },
  telepathy_read: {
    label: 'Psychic Scan',
    summary: 'Reads nearby minds to expose camouflaged foes, sense ambushes, and steady composure.',
  },
  tactician_prep: {
    label: 'Prep-Time Counter',
    summary: 'Gains +2.5 tactical contingency bonus when dueling Lv 8+ superhumans.',
  },
  hellfire_vengeance: {
    label: 'Penance Vengeance',
    summary: 'Gains +2.5 supernatural vengeance bonus against ruthless killers with 2+ kills.',
  },
  underdog_squirrel: {
    label: 'Unbeatable Upset',
    summary: 'Triggers an outrageous +4.5 off-panel upset bonus against Lv 9+ cosmic titans!',
  },
  comic_gadget_wild: {
    label: 'Wildcard Gimmick',
    summary: 'Unpredictable gadgets grant +1.5 surprise edge against stronger foes and quirky phase moments.',
  },
  joke_mishap: {
    label: 'Comic Relief',
    summary: 'Low-tier gimmick triggering hilarious signature moments—and a sneaky 34% emergency escape save.',
  },
};

const MK_POWER_MECHANIC_META: Record<PowerMechanicId, { label: string; summary: string }> = {
  gamma_rage: {
    label: 'Tarkatan Blood Frenzy',
    summary: 'Gains +2.5 combat per active critical injury (up to +7.5), growing deadlier the more bloodied they get.',
  },
  healing_factor: {
    label: 'Outworld Regeneration',
    summary: 'Regenerates critical injuries between phases and can survive one fatal blow per game.',
  },
  vibranium_reflect: {
    label: 'Kombat Parry & Counter',
    summary: 'Turns enemy momentum for +2.0 combat whenever fighting a higher Power Level rival.',
  },
  solar_kryptonian: {
    label: 'Outworld Solar Surge',
    summary: '+2.0 combat during Day phases under the blazing Outworld sun; −1.5 at Night; vulnerable to Black Dragon dirty tactics.',
  },
  kryptonite_hunter: {
    label: 'Black Dragon Dirty Tactics',
    summary: 'Deals a massive +4.5 counter bonus against solar-empowered realms fighters.',
  },
  speedster_blur: {
    label: 'Shadow-Dash Evasion',
    summary: 'Can blitz out of one fatal blow per game, relocating instantly to another sector.',
  },
  stealth_vanish: {
    label: 'Kombat Vanish',
    summary: 'Can slip past one fatal strike undetected and silently raid supplies between phases.',
  },
  symbiote_hunger: {
    label: 'Soul Hunger',
    summary: 'Gains +1.5 combat per kill (up to +3.0) feeding on fallen kombatants, but vulnerable to sonic shrieks.',
  },
  sonic_disruptor: {
    label: 'Banshee Sonic Shatter',
    summary: 'Deals +3.0 sonic bonus against soul-draining fighters and shatters enemy guard in duels.',
  },
  mystic_portal: {
    label: 'Realm Portal Teleport',
    summary: 'Can tear open an emergency realm portal to evade one fatal blow or escape danger.',
  },
  telepathy_read: {
    label: 'Soul-Sense Read',
    summary: 'Senses nearby kombatants to expose camouflaged foes, anticipate ambushes, and steady composure.',
  },
  tactician_prep: {
    label: 'Kombat Mastery Counter',
    summary: 'Gains +2.5 tactical counter bonus when dueling Lv 8+ Elder-tier rivals.',
  },
  hellfire_vengeance: {
    label: 'Shirai Ryu Vengeance',
    summary: 'Gains +2.5 vengeance bonus against ruthless killers with 2+ kills.',
  },
  underdog_squirrel: {
    label: 'Realm Underdog Spirit',
    summary: 'Triggers a fierce +4.5 upset bonus when challenging Lv 9+ Elder-tier titans!',
  },
  comic_gadget_wild: {
    label: 'Outworld Trickster',
    summary: 'Unpredictable kombat tricks grant +1.5 surprise edge against stronger foes.',
  },
  joke_mishap: {
    label: 'Lucky Break',
    summary: 'Unexpected kombat fortune with a sneaky 34% emergency escape save.',
  },
};

export function getPowerMechanicMetaForBiome(
  mechId: PowerMechanicId,
  arenaThemeId?: ArenaThemeId
): { label: string; summary: string } {
  if (arenaThemeId === 'mortal_kombat_outworld') {
    return MK_POWER_MECHANIC_META[mechId] ?? POWER_MECHANIC_META[mechId];
  }
  return POWER_MECHANIC_META[mechId];
}

export function isMortalKombatPowerName(powerName?: string): boolean {
  if (!powerName) return false;
  return MORTAL_KOMBAT_POWERS.some((p) => p.name === powerName);
}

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
  mechanicId?: PowerMechanicId;
}

export interface PowerCombatProfile {
  name: string;
  category: string;
  flavorVerb: string;
  attackNoun: string;
  damageKind: PowerDamageKind;
  isRanged: boolean;
  level: number;
  mechanicId?: PowerMechanicId;
}

const XMEN_POWERS: PowerTemplate[] = [
  { name: 'Optic Concussive Blasts', category: 'Energy Projection', description: 'Fires devastating ruby-quartz kinetic beams from their eyes.', flavorVerb: 'unleashes a scorching ruby optic beam at', attackNoun: 'ruby optic blasts', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 11 },
  { name: 'Adamantium Claws & Healing Factor', category: 'Regeneration', description: 'Retractable razor claws paired with rapid cellular regeneration.', flavorVerb: 'lunges with gleaming adamantium claws at', attackNoun: 'adamantium claws', damageKind: 'slash', minLevel: 7, maxLevel: 11, mechanicId: 'healing_factor' },
  { name: 'Weather Manipulation', category: 'Elemental Mutant', description: 'Summons localized lightning, gale-force winds, and blinding fog.', flavorVerb: 'calls down a crackling lightning arc onto', attackNoun: 'storm-forged lightning', damageKind: 'electric', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Omega Telepathy & Telekinesis', category: 'Psionic', description: 'Reads minds and hurls objects or foes with crushing psychic force.', flavorVerb: 'slams a crushing telekinetic shockwave into', attackNoun: 'telekinetic force', damageKind: 'psychic', isRanged: true, minLevel: 8, maxLevel: 12, mechanicId: 'telepathy_read' },
  { name: 'Ferrokinesis (Magnetism)', category: 'Magnetic Mastery', description: 'Bends metal shards, weapons, and steel structures at will.', flavorVerb: 'hurls razor-sharp shrapnel with magnetic force at', attackNoun: 'magnetized steel shrapnel', damageKind: 'puncture', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Brimstone Teleportation', category: 'Spatial', description: 'Blinks across shadows in bursts of purple smoke and sulfur.', flavorVerb: 'teleports behind in a puff of brimstone to strike', attackNoun: 'brimstone teleport-ambushes', damageKind: 'slash', minLevel: 5, maxLevel: 10, mechanicId: 'mystic_portal' },
  { name: 'Organic Steel Skin', category: 'Durability', description: 'Transforms flesh into near-indestructible living chrome-steel.', flavorVerb: 'delivers an armored chrome-steel haymaker to', attackNoun: 'organic steel fists', damageKind: 'blunt', minLevel: 6, maxLevel: 10, mechanicId: 'vibranium_reflect' },
  { name: 'Cryokinesis (Sub-Zero Ice)', category: 'Thermokinesis', description: 'Freezes moisture instantly into jagged ice spears and armor.', flavorVerb: 'launches jagged glacial ice spears at', attackNoun: 'jagged cryokinetic ice spears', damageKind: 'frost', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Kinetic Card Charging', category: 'Explosive Kinetic', description: 'Charges everyday objects with volatile explosive kinetic energy.', flavorVerb: 'flings glowing explosive kinetic cards at', attackNoun: 'explosive charged cards', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Molecular Phasing', category: 'Intangibility', description: 'Passes effortlessly through solid walls and disrupts electronics.', flavorVerb: 'phases straight through cover to ambush', attackNoun: 'intangible phase-strikes', damageKind: 'blunt', minLevel: 4, maxLevel: 9, mechanicId: 'stealth_vanish' },
  { name: 'Power-Draining Touch', category: 'Absorption', description: 'Siphons vitality and combat reflexes on bare-skin contact.', flavorVerb: 'latches on and siphons the life force out of', attackNoun: 'power-draining touch', damageKind: 'psychic', minLevel: 6, maxLevel: 11 },
  { name: 'Sonic Scream', category: 'Acoustic', description: 'Emits bone-rattling hypersonic waves that shatter cover.', flavorVerb: 'blasts a deafening hypersonic scream at', attackNoun: 'hypersonic sonic scream', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 9, mechanicId: 'sonic_disruptor' },
  { name: 'Polymorphic Shapeshifting', category: 'Metamorph', description: 'Mimics rivals’ voices and appearances for lethal ambushes.', flavorVerb: 'shifts disguise mid-stride to ambush', attackNoun: 'shapeshifting ambush strikes', damageKind: 'blunt', minLevel: 4, maxLevel: 8, mechanicId: 'stealth_vanish' },
  { name: 'Pyrokinesis (Flame Sculpting)', category: 'Fire Control', description: 'Bends any nearby spark into roaring torrents of living flame.', flavorVerb: 'engulfs the ground in sculpted flames around', attackNoun: 'roaring pyrokinetic flames', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Probability Hexes', category: 'Chaos Luck', description: 'Subtly tilts luck so rivals stumble and traps misfire.', flavorVerb: 'warps battlefield luck to drop a freak mishap onto', attackNoun: 'probability-warping hexes', damageKind: 'energy', isRanged: true, minLevel: 4, maxLevel: 9, mechanicId: 'comic_gadget_wild' },
  { name: 'Bioluminescent Sparks', category: 'Minor Mutation', description: 'Emits blinding fireworks plasmoids—flashy and disorienting up close.', flavorVerb: 'flashes crackling firework plasmoids into', attackNoun: 'blinding plasma fireworks', damageKind: 'burn', isRanged: true, minLevel: 2, maxLevel: 6 },
  { name: 'Acute Lupine Senses', category: 'Feral', description: 'Razor tracking instincts, night vision, and enhanced feral fangs.', flavorVerb: 'pounces with feral fangs and claws onto', attackNoun: 'feral lupine claws', damageKind: 'slash', minLevel: 3, maxLevel: 8 },
  { name: 'Latent X-Gene Dormancy', category: 'Dormant Mutant', description: 'Flickers with sudden adrenaline spikes—capable of awakening under mortal stress.', flavorVerb: 'surges with raw latent X-Gene adrenaline at', attackNoun: 'latent X-Gene adrenaline surges', damageKind: 'blunt', minLevel: 0, maxLevel: 3 },
  { name: 'Phoenix Force Avatar', category: 'Cosmic Psionic', description: 'Channels blinding solar Phoenix fire and cosmic telepathic wrath.', flavorVerb: 'unleashes incandescent solar Phoenix fire upon', attackNoun: 'cosmic Phoenix flames', damageKind: 'burn', isRanged: true, minLevel: 9, maxLevel: 12, mechanicId: 'healing_factor' },
  { name: 'Concentric Plasma Blasts', category: 'Energy Projection', description: 'Absorbs ambient cosmic radiation and vents searing concentric plasma rings.', flavorVerb: 'fires concentric rings of white-hot plasma at', attackNoun: 'concentric plasma blasts', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Organic Diamond Form', category: 'Psionic Armor', description: 'Shifts into flawless living diamond with razor edges and telepathic immunity.', flavorVerb: 'shatters guard with a gleaming diamond-knuckle blow to', attackNoun: 'razor-hard diamond strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 11, mechanicId: 'vibranium_reflect' },
  { name: 'Psionic Katana & Shadow-Step', category: 'Psionic Blade', description: 'Manifests a focused violet psychic katana that slices nerve and flesh alike.', flavorVerb: 'slices with a glowing violet psionic katana at', attackNoun: 'violet psionic katana', damageKind: 'slash', minLevel: 6, maxLevel: 11 },
  { name: 'Techno-Organic Metal Wings', category: 'Aerial Mutant', description: 'Sweeps razor-sharp metallic pinions capable of launching neuro-toxin feather blades.', flavorVerb: 'looses a volley of razor steel wing-feathers at', attackNoun: 'razor metal wing-feathers', damageKind: 'puncture', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Limbo Stepping-Discs & Soulsword', category: 'Mystic Mutant', description: 'Opens demonic teleportation discs and cleaves foes with an arcane Soulsword.', flavorVerb: 'steps out of a glowing Limbo portal swinging a Soulsword at', attackNoun: 'arcane Limbo Soulsword', damageKind: 'slash', minLevel: 7, maxLevel: 12, mechanicId: 'mystic_portal' },
  { name: 'Unstoppable Kinetic Momentum', category: 'Juggernaut', description: 'Once charging forward, nothing in the arena can halt their crimson momentum.', flavorVerb: 'barrels with unstoppable kinetic momentum into', attackNoun: 'unstoppable kinetic charge', damageKind: 'blunt', minLevel: 8, maxLevel: 12 },
  { name: 'Multiple-Body Duplication', category: 'Swarm Mutant', description: 'Splits on impact into coordinated duplicates that overwhelm enemies from every angle.', flavorVerb: 'splits into a swarming wave of duplicates around', attackNoun: 'swarming kinetic duplicates', damageKind: 'blunt', minLevel: 5, maxLevel: 10 },
  { name: 'Bone-Spike Projection', category: 'Osteokinesis', description: 'Erupts jagged skeletal spikes from knuckles and forearms as lethal natural daggers.', flavorVerb: 'impales forward with razor skeletal bone-spikes at', attackNoun: 'jagged skeletal bone-spikes', damageKind: 'puncture', minLevel: 5, maxLevel: 9 },
  { name: 'Technopathy & Cyber-Control', category: 'Technopath', description: 'Rewires arena drones, shock collars, and cybernetic turrets with a thought.', flavorVerb: 'hijacks crackling arena circuits and cyber-bolts against', attackNoun: 'technopathic cyber-shocks', damageKind: 'electric', isRanged: true, minLevel: 5, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Gravitokinetic Crush', category: 'Gravity Control', description: 'Warps local gravity wells to slam rivals into the earth or hurl debris.', flavorVerb: 'collapses a crushing gravity well onto', attackNoun: 'crushing gravity waves', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Adaptive Survival Evolution', category: 'Reactive Mutant', description: 'Body instantaneously mutates armored scales, gills, or spikes to counter any threat.', flavorVerb: 'mutates hardened counter-spines mid-clash to strike', attackNoun: 'adaptive mutated counter-spines', damageKind: 'puncture', minLevel: 6, maxLevel: 11, mechanicId: 'healing_factor' },
  { name: 'Temporal Freeze-Flicker', category: 'Chronokinesis', description: 'Stutters local time for split seconds to slip past any guard untouched.', flavorVerb: 'freezes time for a heartbeat to blindside', attackNoun: 'time-stuttering blitz strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 11, mechanicId: 'speedster_blur' },
  { name: 'Liquid Mercury Morphing', category: 'Fluid Metal', description: 'Reshapes a flowing metallic body into razor silver whips and shields.', flavorVerb: 'whips flowing blades of liquid mercury across', attackNoun: 'liquid mercury blades', damageKind: 'slash', minLevel: 5, maxLevel: 10 },
  { name: 'Pheromone Panic Mist', category: 'Empathic Mutant', description: 'Exhales hallucinogenic floral pheromones that send targets reeling in terror.', flavorVerb: 'chokes the air with disorienting toxic pheromones around', attackNoun: 'disorienting toxic pheromones', damageKind: 'toxic', isRanged: true, minLevel: 4, maxLevel: 9 },
  { name: 'Tactile Time-Bomb Plasmas', category: 'Volatile Energy', description: 'Conjures hovering plasma time-bombs that detonate in blinding chain blasts.', flavorVerb: 'plants sizzling golden plasma time-bombs beside', attackNoun: 'detonating plasma time-bombs', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 10 },
  // --- Low-Tier / Joke / Minor X-Men Mutations (Lv 0–4) ---
  { name: 'Beak Avian Hollow-Bones', category: 'Minor Mutant', description: 'Fragile hollow bird bones, a small beak, and stubby feathers that can barely flutter—all heart, almost zero punch.', flavorVerb: 'flaps frantically and pecks clumsily at', attackNoun: 'frantic avian wing-slaps', damageKind: 'blunt', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Longneck Elongated Neck', category: 'Minor Mutant', description: 'A fragile three-foot giraffe-like neck—great for peeking over hedges, hilariously terrible in combat.', flavorVerb: 'swings an awkward elongated headbutt toward', attackNoun: 'wobbly elongated headbutts', damageKind: 'blunt', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Jazz Cobalt-Blue Skin', category: 'Cosmetic Mutant', description: 'Purely cosmetic bright-blue skin with zero extra strength or powers—just pure street grit and swagger.', flavorVerb: 'scraps desperately with unpowered blue-skinned grit against', attackNoun: 'unpowered street scraps', damageKind: 'blunt', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Soft Serve Confectionary Mutation', category: 'Joke Mutant', description: 'Conjures fresh soft-serve ice cream cones out of nowhere; zero combat punch, beloved for camp morale.', flavorVerb: 'flings a lukewarm waffle-cone scoop toward', attackNoun: 'flying soft-serve cones', damageKind: 'blunt', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Eye-Scream Ice Cream Morphing', category: 'Joke Mutant', description: 'Transforms into melting flavors of ice cream—harmless in brawls and terrified of sunny days.', flavorVerb: 'flops awkwardly as melting swirl-flavor ice cream onto', attackNoun: 'melting ice-cream splashes', damageKind: 'frost', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'ForgetMeNot Imperceptibility', category: 'Forgotten Mutant', description: 'Everyone immediately forgets they exist the instant eye contact breaks; zero fighting punch, uncanny stealth.', flavorVerb: 'startles an utterly bewildered', attackNoun: 'forgotten blindside shoves', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'stealth_vanish' },
  { name: 'Cypher Omnilingual Translation', category: 'Linguist Mutant', description: 'Instantly decodes every language, computer code, and combat tell—weak raw power, sharp tactical reads.', flavorVerb: 'reads body-language tells to counter-strike', attackNoun: 'omnilingual combat-pattern reads', damageKind: 'blunt', minLevel: 0, maxLevel: 3, mechanicId: 'tactician_prep' },
  { name: 'Glob Herman Translucent Bio-Wax', category: 'Minor Mutant', description: 'Translucent pink flammable paraffin body exposing a visible skeleton—awkward yet surprisingly tough.', flavorVerb: 'flings burning globs of translucent bio-wax at', attackNoun: 'flaming bio-wax globs', damageKind: 'burn', minLevel: 1, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Eye-Boy 57-Eye Vision', category: 'Sensory Mutant', description: 'Covered head-to-toe in fifty-seven eyes spotting every ambush, weak point, and hidden trap.', flavorVerb: 'spots a microscopic opening with 57-eye vision and strikes', attackNoun: '57-eye precision counters', damageKind: 'blunt', minLevel: 1, maxLevel: 4, mechanicId: 'telepathy_read' },
  { name: 'Toad Elastic Tongue & Acid Mucus', category: 'Brotherhood Rogue', description: 'Wild spring-loaded leaping, a twenty-foot prehensile tongue, and sticky corrosive mucus.', flavorVerb: 'lashes a twenty-foot prehensile tongue and acid mucus at', attackNoun: 'elastic tongue-lashes and acid mucus', damageKind: 'toxic', isRanged: true, minLevel: 2, maxLevel: 5, mechanicId: 'comic_gadget_wild' },
  // --- Additional Omega-Level X-Men Titans (Lv 9–12) ---
  { name: 'Omega Reality Warping (Legion)', category: 'Omega Mutant', description: 'Fractures battlefield physics with chaotic Omega-class psionic reality warps and splintered voices.', flavorVerb: 'warps local reality in a blinding psionic fracture around', attackNoun: 'Omega reality-warping fractures', damageKind: 'psychic', isRanged: true, minLevel: 10, maxLevel: 12, mechanicId: 'mystic_portal' },
  { name: 'Celestial Molecular Biomorphing', category: 'First Mutant', description: 'Reshapes Celestial-enhanced limbs into towering shields, razor blades, and searing energy cannons.', flavorVerb: 'morphs massive Celestial steel-blades and blasts', attackNoun: 'Celestial molecular weapons', damageKind: 'energy', isRanged: true, minLevel: 10, maxLevel: 12, mechanicId: 'vibranium_reflect' },
  { name: 'Omega Biokinesis (Elixir)', category: 'Omega Healer', description: 'Golden-skinned cellular mastery capable of knitting fatal wounds instantly or halting rival biology.', flavorVerb: 'channels lethal dark-gold cellular biokinesis into', attackNoun: 'Omega biokinetic touch', damageKind: 'toxic', minLevel: 8, maxLevel: 12, mechanicId: 'healing_factor' },
];

const MARVEL_POWERS: PowerTemplate[] = [
  // --- Low-Tier / Joke / C-List Marvel Gimmicks (Lv 0–4) ---
  { name: 'Eye-Scream Ice Cream Morphing', category: 'Joke Mutant', description: 'Can transform into any flavor of soft-serve ice cream—completely harmless in a fight and terrified of heat.', flavorVerb: 'flops awkwardly as melting swirl-flavor soft serve onto', attackNoun: 'melting ice-cream splashes', damageKind: 'frost', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Soft Serve Confectionary Generation', category: 'Joke Mutant', description: 'Produces fresh soft-serve cones out of nowhere; zero combat punch, beloved for camp morale.', flavorVerb: 'flings a lukewarm waffle-cone scoop toward', attackNoun: 'flying soft-serve cones', damageKind: 'blunt', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Big Wheel Motorized Hamster-Wheel', category: 'Joke Villain', description: 'Drives a clunky giant motorized wheel that keeps snagging on rubble—yet occasionally bowls someone over by accident.', flavorVerb: 'careens wildly in a squeaking giant motorized wheel toward', attackNoun: 'runaway Big Wheel collisions', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Stilt-Man Hydraulic Stilts', category: 'Joke Villain', description: 'Towering telescoping hydraulic stilt-legs offering an awkward 20-foot height advantage and constant tripping hazards.', flavorVerb: 'teeters twenty feet overhead swinging a clumsy hydraulic stilt at', attackNoun: 'wobbly hydraulic stilt-kicks', damageKind: 'blunt', minLevel: 0, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Frog-Man Spring-Loaded Flippers', category: 'Joke Hero', description: 'Bounces wildly across Battleworld on unstable spring-coil boots with virtually zero steering control.', flavorVerb: 'ricochets uncontrollably on giant spring-coil flippers into', attackNoun: 'erratic spring-flipper headbutts', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'ForgetMeNot Imperceptibility', category: 'Forgotten Mutant', description: 'Everyone immediately forgets they exist the moment eye contact breaks; zero fighting punch, uncanny stealth.', flavorVerb: 'startles an utterly bewildered', attackNoun: 'forgotten blindside shoves', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'stealth_vanish' },
  { name: 'Doorman Darkforce Wall-Walk', category: 'Great Lakes Avenger', description: 'Body acts as a living doorway through adjacent walls—useless in open combat, hilariously slippery in traps.', flavorVerb: 'pops awkwardly out of a nearby wall to shove', attackNoun: 'darkforce doorway ambushes', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'stealth_vanish' },
  { name: 'Paste-Pot Pete Glue Gun', category: 'Joke Villain', description: 'Industrial paste-cannon that gums up rivals’ boots and jams at the worst possible moment.', flavorVerb: 'sprays a sputtering stream of industrial glue across', attackNoun: 'sticky industrial paste blasts', damageKind: 'toxic', isRanged: true, minLevel: 1, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'D-Man Thrift-Store Wrestling Grit', category: 'Street Underdog', description: 'Enthusiastic ex-wrestler in a stitched-together costume who absorbs brutal beatings and refuses to quit.', flavorVerb: 'charges with stubborn thrift-store clothesline grit into', attackNoun: 'stubborn wrestling clotheslines', damageKind: 'blunt', minLevel: 1, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Squirrel-Swarm Whisperer', category: 'Unbeatable Gag', description: 'Commands local park squirrels—looks harmless at low power, yet mysteriously pulls off outrageous upsets against cosmic titans!', flavorVerb: 'summons a chattering tidal wave of furious squirrels onto', attackNoun: 'swarming park-squirrel blitz', damageKind: 'slash', isRanged: true, minLevel: 1, maxLevel: 3, mechanicId: 'underdog_squirrel' },
  { name: 'Batroc Savate Leaping Flair', category: 'C-List Merc', description: 'Flashy French savate kickboxing backed by dramatic mustache-twirling taunts and acrobatic leaps.', flavorVerb: 'leaps in a theatrical savate drop-kick toward', attackNoun: 'acrobatic savate kicks', damageKind: 'blunt', minLevel: 2, maxLevel: 4, mechanicId: 'tactician_prep' },
  { name: 'Unarmed Street Vigilante', category: 'Street-Level', description: 'Relies on brutal Hell’s Kitchen grit, boxing discipline, and ruthless counters.', flavorVerb: 'brawls with relentless street-vigilante combos against', attackNoun: 'ruthless street-vigilante strikes', damageKind: 'blunt', minLevel: 2, maxLevel: 5, mechanicId: 'tactician_prep' },
  // --- Street, Tech & Mid-Tier Marvel Powers (Lv 4–10) ---
  { name: 'Black-Widow Stinger Bite', category: 'Espionage', description: 'Master Red Room martial arts backed by high-voltage wrist tasers.', flavorVerb: 'zaps high-voltage Widow’s Bite wrist stingers into', attackNoun: 'high-voltage Widow’s Bite stingers', damageKind: 'electric', isRanged: true, minLevel: 4, maxLevel: 8, mechanicId: 'tactician_prep' },
  { name: 'Trick-Arrow Mastery', category: 'Marksman', description: 'Never misses with explosive, sonic, acid, and grapple trick arrows.', flavorVerb: 'looses a pinpoint explosive trick arrow at', attackNoun: 'explosive trick arrows', damageKind: 'puncture', isRanged: true, minLevel: 4, maxLevel: 8, mechanicId: 'comic_gadget_wild' },
  { name: 'Pym-Particle Size Shifting', category: 'Quantum', description: 'Shrinks to insect scale to strike unseen or towers to giant height.', flavorVerb: 'shifts size mid-lunge to deliver a massive Pym-particle slam to', attackNoun: 'Pym-particle size-shifting slams', damageKind: 'blunt', minLevel: 5, maxLevel: 10, mechanicId: 'stealth_vanish' },
  { name: 'Polymorphic Elastic Reach', category: 'Cosmic Rays', description: 'Stretches limbs into colossal slingshot fists and inescapable coils.', flavorVerb: 'whips elongated elastic limbs to slam and bind', attackNoun: 'polymorphic elastic coils', damageKind: 'blunt', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Radar-Sense & Ricochet Billy Clubs', category: 'Street Vigilante', description: 'Fights by hyper-acute sonar radar, banking steel billy clubs off every surface.', flavorVerb: 'banks twin steel billy clubs with radar-sense precision into', attackNoun: 'ricocheting steel billy clubs', damageKind: 'blunt', isRanged: true, minLevel: 5, maxLevel: 9, mechanicId: 'telepathy_read' },
  { name: 'Khonshu Lunar Crescent Darts', category: 'Lunar Avatar', description: 'Shrouded in spectral silver, hurling razor crescent darts under Khonshu’s gaze.', flavorVerb: 'flings razor-sharp silver crescent darts at', attackNoun: 'silver lunar crescent darts', damageKind: 'slash', isRanged: true, minLevel: 5, maxLevel: 10, mechanicId: 'hellfire_vengeance' },
  { name: 'Photographic Reflex Mimicry', category: 'Mercenary', description: 'Instantly mirrors any rival’s martial arts stance and turns it against them.', flavorVerb: 'reads and brutally mirrors the fighting style of', attackNoun: 'photographic reflex counter-strikes', damageKind: 'slash', minLevel: 5, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Bionic Cyber-Arm Arsenal', category: 'Super-Ops', description: 'Titanium hydraulic cyber-arm delivers crushing grabs and precision counter-shots.', flavorVerb: 'slams a titanium hydraulic cyber-arm into', attackNoun: 'bionic titanium cyber-arm', damageKind: 'blunt', minLevel: 5, maxLevel: 10 },
  { name: 'Wasp Wings & Bio-Electric Stings', category: 'Quantum Tech', description: 'Darts through the air at miniature scale, firing blistering bio-electric stings.', flavorVerb: 'darts through the air unleashing rapid bio-electric wasp stings at', attackNoun: 'bio-electric wasp stings', damageKind: 'electric', isRanged: true, minLevel: 5, maxLevel: 9, mechanicId: 'stealth_vanish' },
  { name: 'Super-Soldier Serum', category: 'Peak Human', description: 'Peak strength, tactical reflexes, and unbreakable battlefield stamina.', flavorVerb: 'drives a bone-rattling super-soldier combo into', attackNoun: 'super-soldier combat strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Super-Speed Blur', category: 'Speedster', description: 'Darts across sectors faster than the eye can track in supersonic gusts.', flavorVerb: 'whirls in a supersonic speedster blitz around', attackNoun: 'supersonic speedster strikes', damageKind: 'blunt', minLevel: 6, maxLevel: 10, mechanicId: 'speedster_blur' },
  { name: 'Iron-Fist Chi Dragon Strike', category: 'Martial Mystic', description: 'Focuses golden K’un-Lun dragon chi into a single armor-shattering fist.', flavorVerb: 'ignites a glowing golden Iron Fist chi strike into', attackNoun: 'golden Iron Fist chi strikes', damageKind: 'energy', minLevel: 6, maxLevel: 11 },
  { name: 'Vibranium Shield Ricochet', category: 'Tactical', description: 'Hurls an indestructible star-spangled disc that banks through multiple targets.', flavorVerb: 'hurls a spinning vibranium shield in a lethal bank-shot at', attackNoun: 'spinning vibranium shield', damageKind: 'blunt', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'vibranium_reflect' },
  { name: 'Darkforce Dimension Cloak', category: 'Darkforce', description: 'Opens freezing portals to the Darkforce dimension that drain warmth and sight.', flavorVerb: 'unleashes freezing Darkforce void-shadows onto', attackNoun: 'freezing Darkforce shadows', damageKind: 'frost', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'mystic_portal' },
  { name: 'Lightforce Radiant Daggers', category: 'Lightforce', description: 'Summons searing twin daggers of pure living light that curve toward prey.', flavorVerb: 'hurls homing twin daggers of pure Lightforce at', attackNoun: 'radiant Lightforce daggers', damageKind: 'puncture', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Daywalker Dhampir Glaive', category: 'Vampire Hunter', description: 'Combines supernatural dhampir reflexes with a spinning silver-edged glaive.', flavorVerb: 'whirls with dhampir speed, slicing a silver glaive across', attackNoun: 'silver-edged dhampir glaive', damageKind: 'slash', minLevel: 6, maxLevel: 10, mechanicId: 'healing_factor' },
  { name: 'Terrigen Seismic Quake-Gauntlets', category: 'Inhuman', description: 'Fires focused seismic resonance waves that buckle rock and shatter bones.', flavorVerb: 'blasts a bone-shattering seismic quake wave into', attackNoun: 'seismic vibration shockwaves', damageKind: 'blunt', isRanged: true, minLevel: 6, maxLevel: 11, mechanicId: 'sonic_disruptor' },
  { name: 'Mercenary Healing & Twin Katanas', category: 'Mutate Merc', description: 'Unkillable healing factor paired with chaotic twin katana flurries and grenades.', flavorVerb: 'charges recklessly with spinning twin katanas at', attackNoun: 'chaotic mercenary katanas', damageKind: 'slash', minLevel: 6, maxLevel: 10, mechanicId: 'healing_factor' },
  { name: 'Loki Frost-Giant Illusion Blades', category: 'Asgardian Trickster', description: 'Projects shimmering emerald mirror-decoys before striking with twin Asgardian daggers.', flavorVerb: 'vanishes behind an emerald illusion decoy to strike', attackNoun: 'Asgardian illusion daggers', damageKind: 'slash', minLevel: 7, maxLevel: 11, mechanicId: 'stealth_vanish' },
  // --- Heavyweight & Cosmic Marvel Powers (Lv 7–12) ---
  { name: 'Arc-Reactor Repulsor Gauntlets', category: 'Stark Tech', description: 'Fires high-output plasma repulsors and chest unibeams with flight thrusters.', flavorVerb: 'blasts twin Stark repulsor beams at', attackNoun: 'Stark repulsor beams', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'tactician_prep' },
  { name: 'Mystic Eldritch Mandalas', category: 'Sorcery', description: 'Conjures glowing orange rune shields, sling-ring portals, and eldritch whips.', flavorVerb: 'lashes scorching orange eldritch whips across', attackNoun: 'eldritch mystic whips', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 12, mechanicId: 'mystic_portal' },
  { name: 'Vibranium Kinetic Absorption', category: 'Wakandan', description: 'Absorbs enemy impacts in a vibranium weave and detonates violet shockwaves.', flavorVerb: 'unleashes a violet vibranium shockwave and claw flurry at', attackNoun: 'vibranium claws and kinetic blasts', damageKind: 'slash', minLevel: 7, maxLevel: 11, mechanicId: 'vibranium_reflect' },
  { name: 'Symbiote Tendril Bond', category: 'Alien Symbiote', description: 'Wraps in living alien ink forming razor tendrils, axes, and fangs.', flavorVerb: 'lashes out with razor-edged black symbiote tendrils at', attackNoun: 'razor symbiote tendrils', damageKind: 'slash', minLevel: 7, maxLevel: 11, mechanicId: 'symbiote_hunger' },
  { name: 'Supernova Flame Body', category: 'Cosmic Rays', description: 'Ignites into blinding living fire and hurls searing plasma fireballs.', flavorVerb: 'engulfs the battlefield in supernova flame jets toward', attackNoun: 'supernova flame jets', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Invisible Force-Field Constructs', category: 'Cosmic Rays', description: 'Projects razor-edged invisible barriers and crushing psionic air-bubbles.', flavorVerb: 'slams razor-sharp invisible force fields into', attackNoun: 'invisible force-field constructs', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'stealth_vanish' },
  { name: 'Cosmic Craggy Rock Strength', category: 'Cosmic Rays', description: 'Encased in orange boulder-hard hide with seismic clobbering fists.', flavorVerb: 'roars and delivers a seismic rocky clobbering slam to', attackNoun: 'boulder-hard rocky fists', damageKind: 'blunt', minLevel: 7, maxLevel: 11, mechanicId: 'vibranium_reflect' },
  { name: 'Gamma-Irradiated Rage', category: 'Gamma Mutate', description: 'Grows monumentally stronger the more injured or cornered they become.', flavorVerb: 'unleashes a ground-cracking gamma thunderclap on', attackNoun: 'gamma-powered smashes', damageKind: 'blunt', minLevel: 8, maxLevel: 12, mechanicId: 'gamma_rage' },
  { name: 'Chaos Hex Magic', category: 'Reality Warp', description: 'Warps crimson probability spheres that shred defenses and bend reality.', flavorVerb: 'hurls reality-tearing scarlet chaos hexes at', attackNoun: 'scarlet chaos hex bolts', damageKind: 'psychic', isRanged: true, minLevel: 8, maxLevel: 12, mechanicId: 'telepathy_read' },
  { name: 'Ghost Rider Hellfire Chain', category: 'Supernatural', description: 'Whips scorching brimstone chains and burns sinners with the Penance Stare.', flavorVerb: 'whips a blazing Spirit-of-Vengeance hellfire chain around', attackNoun: 'blazing hellfire chains', damageKind: 'burn', isRanged: true, minLevel: 8, maxLevel: 12, mechanicId: 'hellfire_vengeance' },
  { name: 'Quantum Energy Bands', category: 'Cosmic Artifact', description: 'Twin alien wristbands forge blazing golden quantum hammers and energy beams.', flavorVerb: 'projects blazing golden quantum energy blasts at', attackNoun: 'golden quantum energy blasts', damageKind: 'energy', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Nova-Force Gravimetric Beam', category: 'Nova Corps', description: 'Harnesses the Xandarian Worldmind to fire star-hot gravimetric rays.', flavorVerb: 'rockets forward firing a blazing Nova-Force gravimetric beam at', attackNoun: 'Nova-Force gravimetric beams', damageKind: 'energy', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Doctor Doom Latverian Sorcery-Armor', category: 'Tech-Sorcerer', description: 'Fuses titanium gauntlets, emerald mystic lightning, and genius battlefield contingencies.', flavorVerb: 'fires emerald mystic-tech gauntlet blasts straight into', attackNoun: 'Latverian arcane-tech blasts', damageKind: 'electric', isRanged: true, minLevel: 8, maxLevel: 12, mechanicId: 'tactician_prep' },
  { name: 'Asgardian Storm-Lightning', category: 'Mythic', description: 'Channels booming Bifrost thunder and divine lightning through every blow.', flavorVerb: 'calls down booming Asgardian lightning onto', attackNoun: 'Asgardian storm-lightning', damageKind: 'electric', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Photon Cosmic Blasts', category: 'Cosmic', description: 'Radiates blinding binary starlight capable of melting armored hulls.', flavorVerb: 'blasts incandescent binary photon beams into', attackNoun: 'binary photon blasts', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Power Cosmic Silver Surfboard', category: 'Cosmic Herald', description: 'Rides a gleaming silver board channeling star-shattering Power Cosmic beams.', flavorVerb: 'sweeps overhead firing silvery Power Cosmic blasts at', attackNoun: 'Power Cosmic energy torrents', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12, mechanicId: 'mystic_portal' },
];

const DC_POWERS: PowerTemplate[] = [
  // --- Low-Tier / Joke / C-List DC Gimmicks (Lv 0–4) ---
  { name: 'Color Kid Rainbow Pigment Beams', category: 'Joke Hero', description: 'Changes the color of any object on sight—zero lethal damage, occasionally ruins enemy camouflage.', flavorVerb: 'blasts a dazzling non-lethal neon-pink pigment beam across', attackNoun: 'blinding rainbow pigment beams', damageKind: 'energy', isRanged: true, minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Dogwelder Stray-Canine Welder', category: 'Absurd Antihero', description: 'Wields an inexplicable industrial welding torch gimmick that baffles opponents far more than it hurts them.', flavorVerb: 'lunges with a wildly sparking welding torch in total silence at', attackNoun: 'baffling welding-torch sparks', damageKind: 'burn', minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Arm-Fall-Off-Boy Detachable Limbs', category: 'Joke Hero', description: 'Pops off their own arm at the shoulder to swing it clumsily like a fleshy blunt club.', flavorVerb: 'yanks off their own arm and swings it wildly like a club at', attackNoun: 'detached-arm swings', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Condiment King Mustard & Ketchup Blasters', category: 'Joke Villain', description: 'Dual pressurized condiment tanks spraying stinging Dijon mustard and slippery ketchup everywhere.', flavorVerb: 'blasts pressurized streams of spicy Dijon mustard and ketchup into', attackNoun: 'pressurized mustard-and-ketchup blasts', damageKind: 'toxic', isRanged: true, minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Matter-Eater Lad Omnivorous Jaws', category: 'Legion Oddball', description: 'Can chew straight through solid steel, traps, and rocks—though biting armed supervillains is dicey.', flavorVerb: 'chomps fearlessly straight through the gear of', attackNoun: 'steel-chewing omnivorous bites', damageKind: 'puncture', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Calendar Man Holiday Almanac', category: 'Obsessive Rogue', description: 'Plots overly theatrical date-themed ambushes that completely fizzle out on ordinary Tuesdays.', flavorVerb: 'recites an obscure holiday trivia curse while ambushing', attackNoun: 'theatrical almanac traps', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Kite Man Glider Rig ("Hell Yeah")', category: 'Joke Villain', description: 'Oversized fabric hang-glider kite built for dramatic swooping escapes and awkward indoor crash-landings.', flavorVerb: 'swoops overhead shouting "Hell yeah!" while dive-bombing', attackNoun: 'runaway hang-glider dive-bombs', damageKind: 'blunt', minLevel: 0, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Penny Plunderer Giant-Coin Traps', category: 'Silver-Age Rogue', description: 'Slings absurdly oversized copper pennies and booby-trapped coin sacks with old-school flair.', flavorVerb: 'rolls an absurdly oversized copper penny straight into', attackNoun: 'giant copper penny traps', damageKind: 'blunt', isRanged: true, minLevel: 1, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Bouncing Boy Inflato-Bounce', category: 'Legion Reserve', description: 'Inflates into a giant rubberized human sphere that ricochets unpredictably off walls and rivals.', flavorVerb: 'inflates into a giant rubber sphere and pinballs straight into', attackNoun: 'inflated rubberized ricochets', damageKind: 'blunt', minLevel: 1, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Polka-Dot Man Dimension Dots', category: 'Eccentric Rogue', description: 'Peels glowing polka-dots off their suit that unpredictably transform into buzzsaws, shields, or confetti.', flavorVerb: 'hurls glowing interdimensional polka-dots that erupt around', attackNoun: 'unpredictable dimension polka-dots', damageKind: 'energy', isRanged: true, minLevel: 1, maxLevel: 3, mechanicId: 'comic_gadget_wild' },
  { name: 'Sportsmaster Rigged Baseball Kit', category: 'C-List Merc', description: 'Exploding fastballs, weighted hockey sticks, and relentless over-competitive trash talk.', flavorVerb: 'pitches a whistling rigged explosive fastball straight at', attackNoun: 'exploding rigged sports gear', damageKind: 'blunt', isRanged: true, minLevel: 2, maxLevel: 4, mechanicId: 'comic_gadget_wild' },
  // --- Street, Tech & Mid-Tier DC Powers (Lv 3–10) ---
  { name: 'Ninth-Level Tactician', category: 'Peak Human', description: 'Out-thinks superhumans with smoke pellets, shock traps, and surgical counter-strikes.', flavorVerb: 'springs a tactical shock-trap and counter-strike against', attackNoun: 'tactical gadgets and counter-traps', damageKind: 'blunt', minLevel: 3, maxLevel: 7, mechanicId: 'tactician_prep' },
  { name: 'Emerald Trick-Arrow Quiver', category: 'Marksman', description: 'Looses boxing-glove, cryogenic, shock-net, and explosive trick arrows in rapid fire.', flavorVerb: 'fires a rapid volley of emerald trick arrows into', attackNoun: 'emerald trick arrows', damageKind: 'puncture', isRanged: true, minLevel: 4, maxLevel: 8, mechanicId: 'comic_gadget_wild' },
  { name: 'Beast Morphing', category: 'Metamorph', description: 'Transforms instantaneously into emerald apex predators, rhinos, and dinosaurs.', flavorVerb: 'morphs instantaneously into a charging emerald apex beast against', attackNoun: 'shapeshifted apex-predator fangs', damageKind: 'slash', minLevel: 5, maxLevel: 9 },
  { name: 'Canary Cry', category: 'Metahuman', description: 'Shatters bone, stone, and eardrums with focused ultrasonic shockwaves.', flavorVerb: 'unleashes an ear-splitting ultrasonic Canary Cry at', attackNoun: 'ultrasonic Canary Cry', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 9, mechanicId: 'sonic_disruptor' },
  { name: 'Bio-Belt Subatomic Shrinking', category: 'Micro-Tech', description: 'Shrinks to microscopic size while keeping full-mass momentum for blinding ambushes.', flavorVerb: 'shrinks out of sight and rockets a full-mass micro-strike into', attackNoun: 'subatomic full-mass strikes', damageKind: 'blunt', minLevel: 5, maxLevel: 10, mechanicId: 'stealth_vanish' },
  { name: 'Absolute-Zero Cold Gun', category: 'Rogue Tech', description: 'Fires an absolute-zero cryo-beam that halts atomic motion and shatters limbs.', flavorVerb: 'blasts an absolute-zero freeze beam straight into', attackNoun: 'absolute-zero Cold Gun', damageKind: 'frost', isRanged: true, minLevel: 5, maxLevel: 10 },
  { name: 'Pyrotechnic Thermite Flamethrower', category: 'Rogue Tech', description: 'Sweeps industrial white-hot thermite fire capable of melting concrete.', flavorVerb: 'sweeps a blinding torrent of thermite fire across', attackNoun: 'thermite flamethrower jets', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Mirror-Dimension Slipstream', category: 'Rogue Tech', description: 'Steps out of puddles and shards firing razor-sharp prismatic mirror lasers.', flavorVerb: 'emerges from a gleaming reflection firing mirror-lasers at', attackNoun: 'prismatic mirror-dimension lasers', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 10, mechanicId: 'mystic_portal' },
  { name: 'Hellblazer Occult Sigilcraft', category: 'Occultist', description: 'Triggers glowing occult binding sigils, cursed hellfire bursts, and demon wards.', flavorVerb: 'detonates a blazing occult binding sigil beneath', attackNoun: 'cursed occult sigil blasts', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 10, mechanicId: 'mystic_portal' },
  { name: 'Backwards Spellcraft', category: 'Homo Magi', description: 'Speaks inverted incantations that conjure lightning, binding chains, and arcane fire.', flavorVerb: 'chants an inverted incantation blasting arcane bolts at', attackNoun: 'backwards Homo Magi spells', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 11, mechanicId: 'mystic_portal' },
  { name: 'Cybernetic Mother-Box Frame', category: 'Cyborg', description: 'Deploys white-noise sonic cannons and instant Apokoliptian targeting.', flavorVerb: 'fires a booming Mother-Box white-noise sonic cannon at', attackNoun: 'Mother-Box white-noise cannons', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'sonic_disruptor' },
  { name: 'Starbolt Tamaranean Energy', category: 'Cosmic', description: 'Hurls blazing emerald starbolts while soaring effortlessly overhead.', flavorVerb: 'launches blazing emerald Tamaranean starbolts at', attackNoun: 'emerald Tamaranean starbolts', damageKind: 'burn', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Nth-Metal Wings & Gravity Mace', category: 'Thanagarian', description: 'Dives on soaring wings wielding an anti-gravity Nth-Metal mace that disrupts magic.', flavorVerb: 'dives from above swinging an Nth-Metal gravity mace at', attackNoun: 'Nth-Metal gravity mace', damageKind: 'blunt', minLevel: 6, maxLevel: 11, mechanicId: 'vibranium_reflect' },
  { name: 'Plastic-Body Elastic Morphing', category: 'Metamorph', description: 'Shifts a nigh-indestructible rubberized body into colossal mallets and snares.', flavorVerb: 'morphs limbs into a giant rebounding mallet to flatten', attackNoun: 'shapeshifted elastic mallets', damageKind: 'blunt', minLevel: 6, maxLevel: 10, mechanicId: 'healing_factor' },
  { name: 'T-Sphere Tactical Drones', category: 'Genius Tech', description: 'Commands orbiting matte-black T-Spheres that fire concussive lasers and holo-decoys.', flavorVerb: 'directs orbiting T-Sphere drones to fire precision lasers at', attackNoun: 'orbiting T-Sphere laser drones', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Tantu Totem Spirit Channeling', category: 'Mystic Totem', description: 'Calls upon the animal kingdom’s spirits for rhino force, cheetah speed, and eagle talons.', flavorVerb: 'channels glowing animal totem spirits to tear into', attackNoun: 'Tantu Totem spirit strikes', damageKind: 'slash', minLevel: 6, maxLevel: 10 },
  { name: 'Electromagnetic Static Surge', category: 'Bang Baby', description: 'Rides magnetized metal discs while hurling crackling blue electromagnetic lightning.', flavorVerb: 'hurls crackling arcs of electromagnetic static into', attackNoun: 'electromagnetic static arcs', damageKind: 'electric', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Red-Sun & Kryptonite Gauntlets', category: 'Metahuman Hunter', description: 'Powered armored gauntlets laced with red-solar emitters and Kryptonite radiation disruptors.', flavorVerb: 'slams Kryptonite-laced power gauntlets into', attackNoun: 'Kryptonite power gauntlets', damageKind: 'energy', minLevel: 6, maxLevel: 10, mechanicId: 'kryptonite_hunter' },
  { name: 'Deathstroke Promethium Blade & Reflexes', category: 'Super-Assassin', description: '90% brain-capacity combat calculation paired with an energy-absorbing Promethium sword.', flavorVerb: 'carves with calculated Promethium swordsmanship through', attackNoun: 'Promethium blade-strikes', damageKind: 'slash', minLevel: 6, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Gravity-Belt Flight & Star-Rod', category: 'Cosmic Legacy', description: 'Soars on cosmic currents wielding a blazing golden Star-Rod of stellar energy.', flavorVerb: 'sweeps a blazing golden Star-Rod discharging cosmic blasts at', attackNoun: 'cosmic Star-Rod blasts', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 10 },
  // --- Heavyweight & Cosmic DC Powers (Lv 7–12) ---
  { name: 'Atlantean Hydrokinesis', category: 'Atlantean', description: 'Commands crushing ocean currents and superhuman aquatic resilience.', flavorVerb: 'calls a crushing high-pressure hydro-surge against', attackNoun: 'Atlantean hydro-surges', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Living Shadow Portalcraft', category: 'Dark Magic', description: 'Summons spectral dark-energy tendrils and raven constructs from solid shadow.', flavorVerb: 'unleashes crushing dark-energy shadow tendrils onto', attackNoun: 'living dark-energy tendrils', damageKind: 'psychic', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'mystic_portal' },
  { name: 'Blue Beetle Alien Scarab', category: 'Reach Tech', description: 'Symbiotic Reach exo-armor morphs instantly into plasma blades and sonic cannons.', flavorVerb: 'morphs alien Scarab armor into blazing plasma blades against', attackNoun: 'Reach Scarab plasma blades', damageKind: 'slash', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'sonic_disruptor' },
  { name: 'Czarnian Hook-Chain & Regeneration', category: 'Bounty Hunter', description: 'Fights with savage Czarnian strength, instant healing, and a heavy hooked chain.', flavorVerb: 'whips a heavy Czarnian hooked chain straight into', attackNoun: 'Czarnian hooked chain', damageKind: 'slash', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'healing_factor' },
  { name: 'Etrigan Brimstone Hellfire', category: 'Demon-Bound', description: 'Breathes roaring demonic brimstone flames backed by horned infernal claws.', flavorVerb: 'exhales a roaring wave of demonic brimstone fire over', attackNoun: 'demonic brimstone hellfire', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'hellfire_vengeance' },
  { name: 'LexCorp Kryptonite Warsuit', category: 'Apex Tech', description: 'Emerald-and-violet powered armor loaded with Kryptonite beams and force-field dampers.', flavorVerb: 'blasts emerald Kryptonite Warsuit cannons straight into', attackNoun: 'LexCorp Kryptonite cannons', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'kryptonite_hunter' },
  { name: 'Speed Force Conduit', category: 'Speedster', description: 'Generates crackling golden lightning while moving at relativistic speed.', flavorVerb: 'delivers a crackling infinite-mass Speed Force strike to', attackNoun: 'Speed Force lightning strikes', damageKind: 'electric', minLevel: 8, maxLevel: 12, mechanicId: 'speedster_blur' },
  { name: 'Negative Speed Force Paradox', category: 'Reverse-Speedster', description: 'Crackling crimson temporal lightning tears through foes with ruthless paradoxical precision.', flavorVerb: 'blurs in crimson Negative Speed Force lightning through', attackNoun: 'crimson Negative Speed Force strikes', damageKind: 'electric', minLevel: 8, maxLevel: 12, mechanicId: 'speedster_blur' },
  { name: 'Amazonian Demigod Prowess', category: 'Olympian', description: 'Bracelets deflect strikes while divine strength and golden lasso overwhelm rivals.', flavorVerb: 'charges with Olympian fury and divine shockwaves into', attackNoun: 'Amazonian bracer shockwaves', damageKind: 'blunt', minLevel: 8, maxLevel: 11, mechanicId: 'vibranium_reflect' },
  { name: 'Martian Density & Telepathy', category: 'Martian', description: 'Phases through blows, shifts into apex forms, and assaults minds with Martian vision.', flavorVerb: 'phases through guard and blasts Martian psychic force into', attackNoun: 'Martian psychic and density strikes', damageKind: 'psychic', isRanged: true, minLevel: 8, maxLevel: 12, mechanicId: 'telepathy_read' },
  { name: 'Firestorm Nuclear Transmutation', category: 'Nuclear Matrix', description: 'Fires searing atomic fusion blasts and transmutes surrounding matter into traps.', flavorVerb: 'blasts searing nuclear fusion energy straight into', attackNoun: 'nuclear fusion blasts', damageKind: 'burn', isRanged: true, minLevel: 8, maxLevel: 12 },
  { name: 'Parliament of the Green Avatar', category: 'Elemental Plant', description: 'Commands towering thorny roots, strangling vines, and toxic fungal clouds.', flavorVerb: 'erupts towering iron-hard thorny vines beneath', attackNoun: 'thorny Parliament of the Green vines', damageKind: 'puncture', isRanged: true, minLevel: 8, maxLevel: 12, mechanicId: 'healing_factor' },
  { name: 'Shazam Living Lightning', category: 'Magic Champion', description: 'Calls down deafening wizard lightning bolts paired with the strength of Hercules.', flavorVerb: 'shouts a thunderous magic word calling living lightning onto', attackNoun: 'magical Shazam lightning', damageKind: 'electric', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Doctor Fate Order Sorcery', category: 'Lord of Order', description: 'Channels the golden Helmet of Fate to fire ankh beams and astral bindings.', flavorVerb: 'conjures blazing golden Order ankh beams against', attackNoun: 'golden Order sorcery beams', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12, mechanicId: 'mystic_portal' },
  { name: 'Captain Atom Quantum Field', category: 'Quantum', description: 'Liquid-silver Dilustel skin vents blinding quantum-nuclear radiation blasts.', flavorVerb: 'discharges a blinding silver quantum-nuclear blast at', attackNoun: 'silver quantum energy blasts', damageKind: 'energy', isRanged: true, minLevel: 9, maxLevel: 12 },
  { name: 'Solar-Charged Kryptonian Physiology', category: 'Kryptonian', description: 'Heat vision, freeze breath, flight, and titanic strength under yellow sun.', flavorVerb: 'sears with blinding crimson heat vision at', attackNoun: 'Kryptonian heat vision and solar strength', damageKind: 'burn', isRanged: true, minLevel: 10, maxLevel: 12, mechanicId: 'solar_kryptonian' },
  { name: 'Apokoliptian Omega Beams', category: 'New God', description: 'Unleashes zigzagging crimson disintegration rays that lock onto fleeing targets.', flavorVerb: 'fires zigzagging crimson Omega Beams straight through', attackNoun: 'crimson Omega Beams', damageKind: 'burn', isRanged: true, minLevel: 10, maxLevel: 12 },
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
  { name: 'Chi-Blocking Acrobatics', category: 'Non-Bender', description: 'No bending—but lightning-fast nerve strikes paralyze benders mid-stance.', flavorVerb: 'strikes vital nerve pressure-points with chi-blocking precision on', attackNoun: 'chi-blocking nerve strikes', damageKind: 'blunt', minLevel: 3, maxLevel: 8, elementType: 'Chi', mechanicId: 'tactician_prep' },
];

const SPIDERMAN_POWERS: PowerTemplate[] = [
  // --- Low-Tier / Joke / C-List NYC Rogues (Lv 0–4) ---
  { name: 'The Wall Sentient Brick Body', category: 'Joke NYC Rogue', description: 'Literally a grumpy living brick wall with stubby limbs; glacial speed, occasionally topples onto careless rivals.', flavorVerb: 'shuffles painfully slowly and tips brick-first onto', attackNoun: 'toppling sentient brick slams', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Big Wheel Motorized Hamster-Wheel', category: 'Joke NYC Rogue', description: 'Pilots a squeaking giant motorized wheel that keeps getting wedged in alleyways—yet occasionally bowls foes over.', flavorVerb: 'careens wildly in a giant motorized Big Wheel toward', attackNoun: 'runaway Big Wheel collisions', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Typeface Metal Letter Shurikens', category: 'Joke NYC Rogue', description: 'Disgruntled sign-maker flinging giant serrated steel alphabet letters with dramatic typography puns.', flavorVerb: 'hurls jagged steel capital-letter shurikens at', attackNoun: 'serrated steel alphabet shurikens', damageKind: 'slash', isRanged: true, minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Hypno-Hustler Disco Boots', category: 'Joke NYC Rogue', description: 'Mirrored hypnosis goggles and knife-toed disco platform boots blasting funky 70s basslines.', flavorVerb: 'flashes hypnotic disco goggles and kicks with platform blades at', attackNoun: 'hypnotic disco-boot kicks', damageKind: 'psychic', minLevel: 0, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Stilt-Man Hydraulic Stilts', category: 'Joke NYC Rogue', description: 'Towering telescoping hydraulic stilt-legs offering an awkward 20-foot height advantage and constant tripping hazards.', flavorVerb: 'teeters twenty feet overhead swinging a wobbly hydraulic stilt at', attackNoun: 'wobbly hydraulic stilt-kicks', damageKind: 'blunt', minLevel: 0, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Slyde Non-Stick Teflon Suit', category: 'D-List Rogue', description: 'Coated in frictionless non-stick Teflon—weak punches, practically impossible to grab or pin down.', flavorVerb: 'skids across asphalt in a frictionless Teflon slide into', attackNoun: 'high-speed Teflon tackles', damageKind: 'blunt', minLevel: 1, maxLevel: 3, mechanicId: 'stealth_vanish' },
  { name: 'White Rabbit Umbrella Gadgets', category: 'D-List Rogue', description: 'Fires explosive carrot-bombs and glides wildly on an oversized jet-propelled rabbit-ear umbrella.', flavorVerb: 'fires explosive carrot-bombs from a spinning umbrella at', attackNoun: 'explosive carrot-umbrella gadgets', damageKind: 'burn', isRanged: true, minLevel: 1, maxLevel: 3, mechanicId: 'comic_gadget_wild' },
  { name: 'Kangaroo Super-Spring Bounce', category: 'D-List Rogue', description: 'Cyber-boosted kangaroo-kick legs with chaotic vertical bounce and questionable landing accuracy.', flavorVerb: 'launches a wild thirty-foot kangaroo dropkick at', attackNoun: 'spring-loaded kangaroo kicks', damageKind: 'blunt', minLevel: 1, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Paste-Pot Pete Adhesive Blaster', category: 'D-List Rogue', description: 'Fires super-industrial paste that glues rivals to curbs—and occasionally glues the user’s own boots.', flavorVerb: 'blasts thick industrial super-paste across', attackNoun: 'industrial super-paste blobs', damageKind: 'blunt', isRanged: true, minLevel: 1, maxLevel: 4, mechanicId: 'comic_gadget_wild' },
  { name: 'Daily Bugle Street Survivor', category: 'Street-Level', description: 'Unpowered New Yorker with fire-escape savvy, gritty brawling, and sharp street timing.', flavorVerb: 'scraps with gritty NYC street-fighting combos against', attackNoun: 'gritty street-survivor strikes', damageKind: 'blunt', minLevel: 2, maxLevel: 5 },
  // --- Mid-Tier Classic NYC Rogues & Street Vigilantes (Lv 4–9) ---
  { name: 'Chameleon Master Disguise Mask', category: 'Espionage Rogue', description: 'Flawless voice and face mimicry paired with hidden close-quarters sabotage strikes.', flavorVerb: 'drops a flawless disguise mid-stride to blindside', attackNoun: 'master-disguise ambush strikes', damageKind: 'slash', minLevel: 3, maxLevel: 7, mechanicId: 'stealth_vanish' },
  { name: 'Black Cat Bad-Luck Aura', category: 'NYC Vigilante', description: 'Acrobatic grapple-claws and probability-warping bad luck that causes rivals to stumble and misfire.', flavorVerb: 'slashes with grapple-claws while triggering freak bad luck on', attackNoun: 'bad-luck grapple-claw strikes', damageKind: 'slash', minLevel: 4, maxLevel: 8, mechanicId: 'comic_gadget_wild' },
  { name: 'Prowler Kinetic Claws & Glider', category: 'NYC Vigilante', description: 'Silent rooftop glider cloak armed with vibro-kinetic gauntlets and blinding flash-darts.', flavorVerb: 'swoops off the rooftops slashing with vibro-kinetic gauntlets at', attackNoun: 'vibro-kinetic Prowler gauntlets', damageKind: 'slash', minLevel: 4, maxLevel: 8, mechanicId: 'stealth_vanish' },
  { name: 'Vulture Electromagnetic Wings', category: 'Aerial Rogue', description: 'Razor-edged feathered turbine wings built for silent high-speed dives off Manhattan spires.', flavorVerb: 'dives from skyscraper altitude with razor turbine wings at', attackNoun: 'razor Vulture wing-dives', damageKind: 'slash', minLevel: 4, maxLevel: 8 },
  { name: 'Shocker Vibro-Shock Gauntlets', category: 'Acoustic Rogue', description: 'Quilted shock-suit firing bone-rattling concussive air-blasts that violently disrupt symbiotes.', flavorVerb: 'fires bone-rattling seismic vibro-shockwaves at', attackNoun: 'seismic vibro-shock gauntlets', damageKind: 'energy', isRanged: true, minLevel: 4, maxLevel: 8, mechanicId: 'sonic_disruptor' },
  { name: 'Mysterio Illusion Drones & Mist', category: 'Illusionist', description: 'Holographic phantom swarms, hallucinogenic smoke, and deadly hidden drone crossfire.', flavorVerb: 'engulfs in emerald illusion mist and drone fire around', attackNoun: 'holographic Mysterio drone salvos', damageKind: 'psychic', isRanged: true, minLevel: 4, maxLevel: 9, mechanicId: 'stealth_vanish' },
  { name: 'Tombstone Unbreakable Marble Skin', category: 'Crime Enforcer', description: 'Bulletproof granite-hard albino skin and crushing underworld brawler strength.', flavorVerb: 'shrugs off blows and slams marble-hard fists into', attackNoun: 'unbreakable marble-skin blows', damageKind: 'blunt', minLevel: 5, maxLevel: 8, mechanicId: 'vibranium_reflect' },
  { name: 'Kraven Hunter Herbal Elixirs', category: 'Apex Hunter', description: 'Jungle-elixir superhuman reflexes, tracking mastery, and electrified trophy-hunter snares.', flavorVerb: 'pounces from ambush with electrified hunter snares and blades on', attackNoun: 'Kraven apex-hunter strikes', damageKind: 'puncture', minLevel: 5, maxLevel: 9, mechanicId: 'tactician_prep' },
  { name: 'Scorpion Cybernetic Acid Tail', category: 'Oscorp Cyber', description: 'Bonded emerald exo-armor armed with a whipping plasma-and-acid mechanical stinger.', flavorVerb: 'whips an acid-spitting cybernetic Scorpion tail into', attackNoun: 'cybernetic Scorpion acid-tail', damageKind: 'toxic', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Rhino Polymer Horn Charge', category: 'Heavy Bruiser', description: 'Near-impenetrable armored rhinoceros hide built to smash straight through steel and concrete.', flavorVerb: 'lowers an armored horn and charges like a freight train into', attackNoun: 'freight-train Rhino horn charges', damageKind: 'blunt', minLevel: 5, maxLevel: 9, mechanicId: 'gamma_rage' },
  { name: 'Lizard Reptilian Regeneration', category: 'Bio-Mutant', description: 'Apex reptilian fangs, whipping scaly tail, and rapid cellular limb regeneration.', flavorVerb: 'mauls with razor reptilian fangs and a crushing tail-whip at', attackNoun: 'feral Lizard fangs and claws', damageKind: 'slash', minLevel: 5, maxLevel: 9, mechanicId: 'healing_factor' },
  { name: 'Mister Negative Darkforce Blade', category: 'Negative Energy', description: 'Channels inverted black-and-white Darkforce energy into corrupting katana shockwaves.', flavorVerb: 'cleaves with blinding black-and-white Darkforce katana waves at', attackNoun: 'inverted Darkforce katana waves', damageKind: 'energy', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'mystic_portal' },
  // --- High-Tier & Apex Spider-Verse / Sinister Heavyweights (Lv 6–12) ---
  { name: 'Goblin Formula & Pumpkin Bombs', category: 'Oscorp Serum', description: 'Maniacal strength, razor reflexes, and whistling incendiary pumpkin bombs.', flavorVerb: 'swoops in hurling explosive Goblin pumpkin bombs at', attackNoun: 'explosive Goblin pumpkin bombs', damageKind: 'burn', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'Mechanical Tentacle Harness', category: 'Oscorp Tech', description: 'Four neural-linked titanium actuator arms crush concrete and rip through cover.', flavorVerb: 'whips four crushing titanium mechanical tentacles at', attackNoun: 'titanium mechanical tentacles', damageKind: 'blunt', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Sand-Particle Morphing', category: 'Elemental Rogue', description: 'Dissolves into swirling grit and forms colossal hardened sandstone hammers.', flavorVerb: 'slams a massive morphing sandstone hammer into', attackNoun: 'morphing sandstone hammers', damageKind: 'blunt', minLevel: 6, maxLevel: 10 },
  { name: 'Hydro-Man Torrential Form', category: 'Elemental Rogue', description: 'Liquefies into roaring pressurized water cannons and crushing tidal surges.', flavorVerb: 'blasts a high-pressure tidal water cannon straight into', attackNoun: 'pressurized Hydro-Man torrents', damageKind: 'blunt', isRanged: true, minLevel: 6, maxLevel: 10 },
  { name: 'The Spot Interdimensional Portals', category: 'Portal Anomaly', description: 'Opens floating black ink-spot wormholes across space to redirect attacks and strike from anywhere.', flavorVerb: 'punches straight through floating black wormhole spots to blindside', attackNoun: 'interdimensional Spot wormhole strikes', damageKind: 'energy', isRanged: true, minLevel: 5, maxLevel: 11, mechanicId: 'mystic_portal' },
  { name: 'Electro-Static Surge', category: 'High-Voltage', description: 'Rides NYC power grids and arcs blinding transformer-level lightning bolts.', flavorVerb: 'discharges a blinding high-voltage lightning arc into', attackNoun: 'high-voltage Electro-Static arcs', damageKind: 'electric', isRanged: true, minLevel: 6, maxLevel: 11 },
  { name: 'Radioactive Spider-Sense & Web-Shooters', category: 'Spider-Totem', description: 'Precognitive danger tingles, proportional spider strength, and high-tensile web-shooters.', flavorVerb: 'vaults off walls firing web-lines and spider-strength strikes at', attackNoun: 'spider-strength strikes and web-shooters', damageKind: 'blunt', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'telepathy_read' },
  { name: 'Scarlet Spider Impact Webbing & Stingers', category: 'Spider-Clone', description: 'Ruthless clone-born spider strength, retractable wrist bone-stingers, and explosive impact webbing.', flavorVerb: 'unleashes explosive impact webbing and razor wrist-stingers at', attackNoun: 'impact webbing and spider-stingers', damageKind: 'puncture', isRanged: true, minLevel: 7, maxLevel: 11 },
  { name: 'Spider-2099 Talons & Speed Decoy', category: 'Future Spider', description: 'Futuristic venomous talons, laser-webs, and supersonic holographic speed-decoys.', flavorVerb: 'leaves a speed-decoy behind while slicing with futuristic talons at', attackNoun: '2099 venomous spider-talons', damageKind: 'slash', minLevel: 7, maxLevel: 11, mechanicId: 'speedster_blur' },
  { name: 'Bio-Electric Venom Blast & Camouflage', category: 'Spider-Totem', description: 'Turns invisibly translucent and discharges paralyzing bio-electricity.', flavorVerb: 'uncloaks and delivers a crackling bio-electric Venom Blast to', attackNoun: 'bio-electric Venom Blasts', damageKind: 'electric', minLevel: 7, maxLevel: 12, mechanicId: 'stealth_vanish' },
  { name: 'Black Symbiote Suit', category: 'Symbiote', description: 'Living alien suit amplifying aggression, razor tendrils, and brutal durability.', flavorVerb: 'slams writhing razor-edged symbiote coils into', attackNoun: 'black symbiote tendrils', damageKind: 'slash', minLevel: 8, maxLevel: 12, mechanicId: 'symbiote_hunger' },
  { name: 'Anti-Venom Purifying Symbiote', category: 'Healing Symbiote', description: 'Alabaster bio-symbiote that instantly knits fatal injuries and sears hostile toxins.', flavorVerb: 'lashes purifying alabaster Anti-Venom tendrils across', attackNoun: 'purifying Anti-Venom tendrils', damageKind: 'energy', minLevel: 8, maxLevel: 12, mechanicId: 'healing_factor' },
  { name: 'Carnage Maximum Crimson Symbiote', category: 'Apex Symbiote', description: 'Manic blood-red symbiote morphing into whirlwind axes, barbed spears, and unstoppable tendrils.', flavorVerb: 'erupts in a tornado of razor crimson Carnage symbiote blades onto', attackNoun: 'crimson Carnage symbiote axes', damageKind: 'slash', minLevel: 9, maxLevel: 12, mechanicId: 'symbiote_hunger' },
  { name: 'Cosmic Enigma Force (Captain Universe)', category: 'Cosmic Spider', description: 'Bonded with the cosmic Uni-Power—granting flight, molecular blasts, and radiant cosmic armor.', flavorVerb: 'unleashes a blinding beam of Cosmic Enigma Force light at', attackNoun: 'Cosmic Enigma Force blasts', damageKind: 'energy', isRanged: true, minLevel: 10, maxLevel: 12, mechanicId: 'vibranium_reflect' },
];

const BATMAN_POWERS: PowerTemplate[] = [
  // --- TIER 0–2: Weak / Amateur / Silver-Age Joke Gotham Gimmicks ---
  { name: 'Condiment King Sauce-Pack', category: 'Joke Rogue', description: 'Pressurized ketchup and mustard hoses that mostly sting eyes and ruin dry-cleaning.', flavorVerb: 'squirts pressurized mustard and spicy relish wildly at', attackNoun: 'pressurized condiment blasts', damageKind: 'toxic', isRanged: true, minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Kite-Man Glider Rig', category: 'Joke Rogue', description: 'Oversized canvas kite-harness—awkward on rooftops, occasionally catches a lucky Gotham updraft.', flavorVerb: 'swoops clumsily on an oversized canvas kite-rig into', attackNoun: 'clumsy kite-glider swoops', damageKind: 'blunt', minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Calendar Man Almanac Obsession', category: 'Joke Rogue', description: 'Obsessive holiday trivia and novelty holiday props that rarely rattle seasoned Gotham fighters.', flavorVerb: 'hurls gimmicky holiday-themed props and rants at', attackNoun: 'novelty holiday-themed props', damageKind: 'blunt', isRanged: true, minLevel: 0, maxLevel: 2, mechanicId: 'joke_mishap' },
  { name: 'Penny Plunderer Coin-Sling', category: 'Joke Rogue', description: 'Fires oversized copper pennies and clumsy coin-rolling street traps down wet alleys.', flavorVerb: 'slings heavy novelty copper pennies at', attackNoun: 'oversized copper coin-slings', damageKind: 'blunt', isRanged: true, minLevel: 0, maxLevel: 1, mechanicId: 'joke_mishap' },
  { name: 'Polka-Dot Man Costume Dots', category: 'C-List Rogue', description: 'Unpredictable detachable costume dots that occasionally pop into buzzing blades or smoke puffs.', flavorVerb: 'flings erratic detachable polka-dot gadgets at', attackNoun: 'erratic detachable polka-dots', damageKind: 'energy', isRanged: true, minLevel: 1, maxLevel: 3, mechanicId: 'joke_mishap' },
  { name: 'Rookie Gotham Beat-Cop Gear', category: 'GCPD Rookie', description: 'Standard-issue nightstick, heavy flashlight, and patrol Kevlar—gritty nerve, zero WayneTech budget.', flavorVerb: 'swings a heavy GCPD nightstick and patrol cuffs at', attackNoun: 'GCPD nightstick strikes', damageKind: 'blunt', minLevel: 1, maxLevel: 3 },
  { name: 'Low-Level Falcone Street Thug', category: 'Mob Foot-Soldier', description: 'Crowbar, brass knuckles, and back-alley intimidation picked up running the Gotham Docks.', flavorVerb: 'lunges with a rusty crowbar and brass knuckles at', attackNoun: 'back-alley crowbar swings', damageKind: 'blunt', minLevel: 1, maxLevel: 3 },

  // --- TIER 2–7: Grounded Vigilantes, Detectives, SWAT, Acrobats, Snipers & Underworld Specialists (NON-SUPERPOWERED!) ---
  { name: 'Gotham Alley Brawler', category: 'Street Vigilante', description: 'Pure Crime Alley boxing grit, dirty-fighting counters, and iron-jawed street toughness.', flavorVerb: 'unleashes ruthless Crime Alley boxing combos on', attackNoun: 'Crime Alley brawling strikes', damageKind: 'blunt', minLevel: 2, maxLevel: 6 },
  { name: 'GCPD SWAT Breacher & Riot Tactics', category: 'GCPD Tactical', description: 'Flashbangs, ballistic riot shield, shotgun breaching, and disciplined urban suppression.', flavorVerb: 'blinds with a flashbang and breaches straight through', attackNoun: 'SWAT flashbang & riot-shield charges', damageKind: 'blunt', isRanged: true, minLevel: 3, maxLevel: 7 },
  { name: 'Master Detective & Forensics Mind', category: 'Vigilante Detective', description: 'World-class deductive profiling, crime-scene forensics, and clinical weak-point takedowns.', flavorVerb: 'exploits a fatal stance opening with surgical detective precision against', attackNoun: 'surgical detective counter-strikes', damageKind: 'blunt', minLevel: 4, maxLevel: 8, mechanicId: 'tactician_prep' },
  { name: 'Gotham Rooftop Acrobats & Escrima', category: 'Vigilante Acrobat', description: 'Circus trapeze agility, dual electrified escrima sticks, and effortless gargoyle parkour.', flavorVerb: 'flips off a rooftop ledge whipping crackling escrima sticks into', attackNoun: 'electrified escrima acrobatics', damageKind: 'electric', minLevel: 4, maxLevel: 8, mechanicId: 'stealth_vanish' },
  { name: 'Master Cat-Burglar & Whipcraft', category: 'Vigilante Thief', description: 'Razor retractable claws, braided bullwhip disarms, and ghost-quiet vault infiltration.', flavorVerb: 'snaps a braided bullwhip and rakes razor burglar-claws across', attackNoun: 'bullwhip disarms & razor claws', damageKind: 'slash', minLevel: 4, maxLevel: 8, mechanicId: 'stealth_vanish' },
  { name: 'Crossbow Vigilante & Street Vendetta', category: 'Street Vigilante', description: 'Tactical hand-crossbow bolts, collapsible bo-staff strikes, and relentless Narrows ambush discipline.', flavorVerb: 'looses rapid-fire hand-crossbow bolts and bo-staff strikes at', attackNoun: 'tactical crossbow bolts & bo-staff', damageKind: 'puncture', isRanged: true, minLevel: 4, maxLevel: 7 },
  { name: 'Gotham Crime Boss & Syndicate Enforcer', category: 'Crime Boss', description: 'Trick weaponized umbrellas, black-market caches, and ruthless Iceberg Lounge syndicate leverage.', flavorVerb: 'fires a concealed trick-umbrella shotgun and brass knuckles at', attackNoun: 'syndicate trick-umbrella firepower', damageKind: 'puncture', isRanged: true, minLevel: 4, maxLevel: 8, mechanicId: 'tactician_prep' },
  { name: 'Riddler Puzzle-Trap Engineering', category: 'Mastermind Rogue', description: 'Electrified pressure plates, logic-lock snares, and lethal intellect traps rigged across Gotham blocks.', flavorVerb: 'springs an electrified neon puzzle-trap right beneath', attackNoun: 'electrified Riddler puzzle-traps', damageKind: 'electric', isRanged: true, minLevel: 4, maxLevel: 8, mechanicId: 'tactician_prep' },
  { name: 'Two-Face Dual-Coin Gunfighting', category: 'Crime Syndicate', description: 'Cold-blooded dual-pistol marksmanship and fifty-fifty ambush ruthlessness decided by a scarred silver dollar.', flavorVerb: 'flips a scarred silver dollar and unloads dual heavy pistols into', attackNoun: 'dual-pistol syndicate fusillades', damageKind: 'puncture', isRanged: true, minLevel: 4, maxLevel: 7 },
  { name: 'Master Disguise & Counterfeit Espionage', category: 'Rogue Assassin', description: 'Surgical prosthetics, flawless voice mimicry, and deadly close-quarters scalpel ambushes.', flavorVerb: 'drops a flawless disguise mid-stride and slashes with twin scalpels at', attackNoun: 'disguised close-quarters scalpel strikes', damageKind: 'slash', minLevel: 3, maxLevel: 7, mechanicId: 'stealth_vanish' },
  { name: 'Pyromaniac Jetpack & Napalm Rig', category: 'Arson Rogue', description: 'Winged thruster pack and industrial napalm flamethrower scorching Gotham’s rain-slick roofs.', flavorVerb: 'ignites a rooftop jetpack and sweeps a torrent of napalm fire over', attackNoun: 'jetpack napalm flamethrower torrents', damageKind: 'burn', isRanged: true, minLevel: 5, maxLevel: 8 },
  { name: 'Fear-Toxin Alchemy', category: 'Rogue Chemist', description: 'Releases nightmare gas canisters and scythe-like injectors that paralyze victims in sheer terror.', flavorVerb: 'blasts choking clouds of nightmare Fear-Toxin into', attackNoun: 'nightmare Fear-Toxin gas', damageKind: 'toxic', isRanged: true, minLevel: 5, maxLevel: 9 },
  { name: 'Sub-Zero Cryo Engineering', category: 'Cryo-Tech Rogue', description: 'Reinforced thermal exo-suit paired with a devastating diamond-powered flash-freeze cryo-cannon.', flavorVerb: 'fires a shattering sub-zero cryo-cannon blast at', attackNoun: 'sub-zero cryo-cannon blasts', damageKind: 'frost', isRanged: true, minLevel: 5, maxLevel: 9 },

  // --- TIER 6–10: Elite Vigilantes, Snipers, Mercenaries, Grandmaster Martial Artists & Iconic Rogues ---
  { name: 'WayneTech Utility Arsenal', category: 'Vigilante Gadgeteer', description: 'Grapple lines, explosive gel, EMP disruptors, smoke pellets, and razor-edged electrified batarangs.', flavorVerb: 'whips electrified WayneTech batarangs and explosive gel at', attackNoun: 'electrified WayneTech batarangs', damageKind: 'slash', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'League of Shadows Ninjutsu', category: 'Master Assassin', description: 'Silent rooftop ambushes, smoke bombs, pressure-point strikes, and surgical shadow-assassin takedowns.', flavorVerb: 'drops from Gotham shadows with lethal League of Shadows ninjutsu onto', attackNoun: 'League of Shadows ninjutsu strikes', damageKind: 'slash', minLevel: 6, maxLevel: 10, mechanicId: 'stealth_vanish' },
  { name: 'Deadshot-Grade Ballistic Sniper', category: 'Contract Sniper', description: 'Wrist-mounted magnums, cybernetic targeting eyepiece, and impossible bank-shot sniper rounds that never miss.', flavorVerb: 'locks a cybernetic eyepiece and threads a ricochet sniper round through', attackNoun: 'Deadshot-grade ricochet sniper rounds', damageKind: 'puncture', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Red Hood Gun-Fu & Tactical Explosives', category: 'Lethal Anti-Hero', description: 'Close-quarters dual-pistol gun-fu, shock-knives, and ruthless C4 trap ambushes across Crime Alley.', flavorVerb: 'unleashes blistering dual-pistol gun-fu and rigged C4 blasts on', attackNoun: 'tactical gun-fu & C4 charges', damageKind: 'puncture', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'hellfire_vengeance' },
  { name: 'Grandmaster Martial Arts & Body-Reading', category: 'Martial Master', description: 'Peak-human combat mastery capable of reading muscle micro-twitches to counter strikes before they happen.', flavorVerb: 'reads every telegraph and dismantles with lightning nerve-strikes', attackNoun: 'grandmaster body-reading martial arts', damageKind: 'blunt', minLevel: 7, maxLevel: 11, mechanicId: 'telepathy_read' },
  { name: 'Master Mercenary & Promethium Arsenal', category: 'Elite Mercenary', description: 'Cold-blooded tactical swordcraft, high-caliber sniper rifle, blasting staff, and contract warfare brilliance.', flavorVerb: 'closes with a Promethium broadsword and mercenary blasting-staff against', attackNoun: 'Promethium mercenary sword & blasting staff', damageKind: 'slash', minLevel: 7, maxLevel: 11, mechanicId: 'tactician_prep' },
  { name: 'Oracle Cyber-Warfare & Bat-Drone Network', category: 'Vigilante Hacker', description: 'Hijacks Gotham CCTV grids, deploys stun-armed Bat-drones, and jams rival tech in real time.', flavorVerb: 'swarms with autonomous Bat-drones and EMP grid overrides onto', attackNoun: 'Oracle Bat-drone swarms & EMP strikes', damageKind: 'electric', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'tactician_prep' },
  { name: 'Joker Chaos-Chemistry & Acid Gadgets', category: 'Chaos Rogue', description: 'Razor playing cards, lethal joy-buzzers, Smilex laughing gas, and utterly unpredictable clown-prince mayhem.', flavorVerb: 'hurls razor playing cards and blasts Smilex acid-flower spray at', attackNoun: 'Smilex gas & razor Joker cards', damageKind: 'toxic', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'hellfire_vengeance' },
  { name: 'Lazarus Pit Assassin Mastery', category: 'Al Ghul Assassin', description: 'Centuries of Al Ghul dueling blade-work paired with supernatural emerald Lazarus vitality.', flavorVerb: 'strikes with ancient Lazarus-forged assassin precision at', attackNoun: 'Al Ghul assassin blade-strikes', damageKind: 'slash', minLevel: 6, maxLevel: 10, mechanicId: 'healing_factor' },
  { name: 'Botanical Pheromone Control', category: 'Bio-Rogue', description: 'Summons strangling thorny Gotham vines and intoxicating lethal botanical pheromones.', flavorVerb: 'commands razor-thorned Gotham vines to lash and choke', attackNoun: 'strangling thorny Gotham vines', damageKind: 'toxic', isRanged: true, minLevel: 6, maxLevel: 10 },

  // --- TIER 8–12: Peak Gotham Legends, Heavy Exo-Tech & Apex Rogues ---
  { name: 'Dark Knight Prep-Time & Shadow Mastery', category: 'Apex Vigilante', description: 'Peak-human martial mastery, total gargoyle stealth, and Batcomputer contingencies prepared for every foe.', flavorVerb: 'vanishes into pitch-black cape-shadows and neutralizes with master-planned precision', attackNoun: 'Dark Knight prep-time & shadow takedowns', damageKind: 'blunt', minLevel: 9, maxLevel: 12, mechanicId: 'tactician_prep' },
  { name: 'Venom-Pump Super Strength', category: 'Master Tactician Brute', description: 'Emerald combat serum surges spine-shattering strength paired with ruthless battlefield strategy.', flavorVerb: 'triggers a surge of emerald Venom strength to crush', attackNoun: 'Venom-juiced bone-crushing strength', damageKind: 'blunt', minLevel: 7, maxLevel: 11, mechanicId: 'gamma_rage' },
  { name: 'Court of Owls Undead Talon', category: 'Labyrinth Assassin', description: 'Electrum-infused undead assassin wielding twin owl-knives and relentless regenerative endurance.', flavorVerb: 'strikes silently with twin Electrum Talon blades at', attackNoun: 'Court of Owls Electrum knives', damageKind: 'slash', minLevel: 8, maxLevel: 11, mechanicId: 'healing_factor' },
  { name: 'Man-Bat Acoustic Sonar & Winged Fury', category: 'Bio-Rogue', description: 'Mutagenic chiropteran wings, razor talons, and ear-splitting ultrasonic screeches across Gotham’s spires.', flavorVerb: 'dives on leathery wings unleashing an ultrasonic shriek and claws at', attackNoun: 'Man-Bat ultrasonic screeches & talons', damageKind: 'slash', minLevel: 6, maxLevel: 10, mechanicId: 'sonic_disruptor' },
  { name: 'Gotham Hellbat Prototype Exo-Suit', category: 'Apex WayneTech', description: 'Stealth-capable kinetic exo-armor forged for impossible odds, absorbing colossal blows and firing chest-beams.', flavorVerb: 'ignites the Hellbat Prototype Exo-Suit and unleashes a kinetic surge into', attackNoun: 'Hellbat Exo-Suit kinetic surges', damageKind: 'energy', minLevel: 9, maxLevel: 12, mechanicId: 'vibranium_reflect' },
  { name: 'Clayface Shapeshifting Bio-Mud', category: 'Apex Bio-Rogue', description: 'Hulking malleable clay physiology morphing into sledgehammers, axes, and flawless living decoys.', flavorVerb: 'morphs colossal bio-mud arms into crashing clay sledgehammers onto', attackNoun: 'shapeshifting Clayface sledgehammers', damageKind: 'blunt', minLevel: 8, maxLevel: 11, mechanicId: 'healing_factor' },
  { name: 'Killer Croc Sewer Apex Predator', category: 'Bio-Rogue Monster', description: 'Armored reptilian hide, bone-crushing jaws, and terrifying ambush strength lurking beneath Gotham’s waterways.', flavorVerb: 'lunges out of Gotham’s storm drains with armored reptilian jaws at', attackNoun: 'armored Killer Croc jaws & claws', damageKind: 'slash', minLevel: 7, maxLevel: 11, mechanicId: 'gamma_rage' },
  { name: 'Solomon Grundy Undead Swamp Resilience', category: 'Undead Meta-Rogue', description: 'Slaughter Swamp revenant of staggering superhuman strength who shrugs off mortal blows like rain.', flavorVerb: 'roars an eerie nursery rhyme and brings undead swamp fists crashing onto', attackNoun: 'Solomon Grundy undead juggernaut slams', damageKind: 'blunt', minLevel: 9, maxLevel: 12, mechanicId: 'healing_factor' },
];

const MORTAL_KOMBAT_POWERS: PowerTemplate[] = [
  // High / Signature Elder & Realm Disciplines
  { name: 'Netherrealm Hellfire', category: 'Shirai Ryu', description: 'Ignites kunai chains and fists in vengeance-fueled spectral Netherrealm flame.', flavorVerb: 'whips a blazing Netherrealm hellfire spear-chain into', attackNoun: 'Netherrealm hellfire chains', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'hellfire_vengeance' },
  { name: 'Lin Kuei Cryomancy', category: 'Lin Kuei', description: 'Freezes opponents solid and shatters them with razor Lin Kuei ice blades.', flavorVerb: 'fires a freezing Lin Kuei cryomancer blast and ice blade at', attackNoun: 'Lin Kuei cryomancer ice blades', damageKind: 'frost', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'vibranium_reflect' },
  { name: 'Thunder-God Lightning', category: 'Elder Realm', description: 'Teleports in crackling thunderclaps and unleashes blinding Elder-Realm arcs.', flavorVerb: 'blasts roaring Elder-Realm thunder-god lightning through', attackNoun: 'Elder-Realm thunder-god lightning', damageKind: 'electric', isRanged: true, minLevel: 8, maxLevel: 12, mechanicId: 'mystic_portal' },
  { name: 'Shaolin Dragon Fire', category: 'White Lotus', description: 'Blistering bicycle-kick flurries culminating in blazing dragon fireballs.', flavorVerb: 'launches a blazing Shaolin dragon fireball into', attackNoun: 'Shaolin dragon fireballs', damageKind: 'burn', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'solar_kryptonian' },
  { name: 'Soul-Stealing Sorcery', category: 'Outworld Magic', description: 'Drains emerald spirit energy and hurls flaming Outworld soul-skulls.', flavorVerb: 'rips emerald soul-energy and flaming skulls into', attackNoun: 'Outworld soul-stealing sorcery', damageKind: 'psychic', isRanged: true, minLevel: 7, maxLevel: 12, mechanicId: 'symbiote_hunger' },
  { name: 'Temporal Sand Manipulation', category: 'Hourglass', description: 'Freezes pockets of time and crushes rivals with hardened sands of the Hourglass.', flavorVerb: 'freezes time around and slams hardened temporal sand spikes into', attackNoun: 'temporal sand spikes', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'healing_factor' },
  { name: 'Osh-Tekk Blood & Sun Magik', category: 'Outworld Empire', description: 'Calls down searing solar beams and channels crimson blood magik to mend battle wounds.', flavorVerb: 'calls a searing Osh-Tekk solar beam down upon', attackNoun: 'Osh-Tekk solar beams', damageKind: 'burn', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'solar_kryptonian' },
  { name: 'Edenian Banshee Scream', category: 'Edenian Royal', description: 'Unleashes bone-shattering purple sonic shrieks that peel flesh and rupture guard.', flavorVerb: 'unleashes a flesh-flaying Edenian banshee shriek into', attackNoun: 'Edenian banshee sonic shrieks', damageKind: 'psychic', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'sonic_disruptor' },
  { name: 'Ermac Telekinetic Soul-Lift', category: 'Outworld Magic', description: 'Commands a legion of bound warrior souls to slam rivals through stone with emerald telekinesis.', flavorVerb: 'hoists skyward in emerald telekinetic soul-chains and slams', attackNoun: 'telekinetic soul-lift slams', damageKind: 'psychic', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'telepathy_read' },
  { name: 'Wind-God Fujin Tempest', category: 'Elder Realm', description: 'Channels razor-edged sky-cyclones and blinding wind-dashes across the Outworld battlefield.', flavorVerb: 'carves through with a screaming Elder-Realm wind-god tempest', attackNoun: 'Elder-Realm tempest blades', damageKind: 'energy', isRanged: true, minLevel: 7, maxLevel: 11, mechanicId: 'speedster_blur' },
  { name: 'Tremor Earth-Shaker Magma', category: 'Black Dragon', description: 'Encases fists in jagged obsidian and molten stone, erupting magma pillars beneath rivals.', flavorVerb: 'shatters the earth with a molten Black Dragon magma eruption beneath', attackNoun: 'obsidian earth-shaker magma fists', damageKind: 'burn', isRanged: true, minLevel: 6, maxLevel: 10, mechanicId: 'gamma_rage' },
  // Mid-Tier Clan & Realm Disciplines
  { name: 'Tarkatan Arm-Blades', category: 'Tarkatan', description: 'Serrated bone blades erupt from both forearms in berserk slashing combos.', flavorVerb: 'slashes wildly with serrated Tarkatan arm-blades at', attackNoun: 'serrated Tarkatan arm-blades', damageKind: 'slash', minLevel: 5, maxLevel: 9, mechanicId: 'gamma_rage' },
  { name: 'Saurian Acid & Invisibility', category: 'Zaterran', description: 'Shimmers unseen before spitting flesh-melting emerald Zaterran acid.', flavorVerb: 'uncloaks and spits sizzling emerald Saurian acid onto', attackNoun: 'corrosive Saurian acid', damageKind: 'toxic', isRanged: true, minLevel: 5, maxLevel: 9, mechanicId: 'stealth_vanish' },
  { name: 'Shadow-Clone Wraith Art', category: 'Netherrealm', description: 'Splits into living pitch-black shadow doubles that ambush from behind portals.', flavorVerb: 'sends a pitch-black Netherrealm shadow-clone tackling through', attackNoun: 'Netherrealm shadow-clone strikes', damageKind: 'psychic', isRanged: true, minLevel: 5, maxLevel: 9, mechanicId: 'stealth_vanish' },
  { name: 'Shadow-Kick Stunt Force', category: 'Earthrealm', description: 'Glowing green kinetic energy wraps fists and blazing acrobatic shadow-kicks.', flavorVerb: 'launches a glowing emerald shadow-kick straight into', attackNoun: 'emerald shadow-kick force', damageKind: 'blunt', minLevel: 5, maxLevel: 8, mechanicId: 'speedster_blur' },
  { name: 'Vaeternian Blood-Wing Vampirism', category: 'Vaeternus', description: 'Leathery vampire wings and crimson blood-orbs that drain enemy vitality to mend wounds.', flavorVerb: 'swoops on crimson vampire wings, raking Vaeternian talons across', attackNoun: 'Vaeternian blood-wing talons', damageKind: 'slash', minLevel: 5, maxLevel: 9, mechanicId: 'healing_factor' },
  { name: 'Kytinn Swarm-Hive Venom', category: 'Kytinn', description: 'Chitinous ovipositors and flesh-eating Kytinn hive swarms overwhelm foes in paralytic toxin.', flavorVerb: 'unleashes a stinging Kytinn hive-swarm and venomous ovipositor strike into', attackNoun: 'Kytinn hive-swarm venom', damageKind: 'toxic', isRanged: true, minLevel: 5, maxLevel: 9, mechanicId: 'symbiote_hunger' },
  { name: 'Chaosrealm Contortion & Ruin', category: 'Chaosrealm', description: 'Twists limbs at impossible angles to shrug off blows and hurl destabilizing chaos-spheres.', flavorVerb: 'twists unnaturally out of range and slams a crackling Chaosrealm ruin-sphere into', attackNoun: 'Chaosrealm contortion strikes', damageKind: 'blunt', minLevel: 5, maxLevel: 8, mechanicId: 'vibranium_reflect' },
  { name: 'Orderrealm Seidan Lava-Burst', category: 'Orderrealm', description: 'Disciplined Seidan flag-martialism paired with blazing directional bursts of controlled lava.', flavorVerb: 'executes a disciplined Seidan strike and erupts an Orderrealm lava-burst onto', attackNoun: 'Seidan Orderrealm lava-bursts', damageKind: 'burn', isRanged: true, minLevel: 4, maxLevel: 7, mechanicId: 'tactician_prep' },
  // Grounded Lower-Tier Kombat Disciplines (natural stratification for roster balance)
  { name: 'Cyber Lin Kuei Rocket & Net', category: 'Cyber Lin Kuei', description: 'Chest-mounted energy capture nets and shoulder micro-missiles lock down targets.', flavorVerb: 'traps in an emerald energy net and fires a Cyber Lin Kuei micro-missile at', attackNoun: 'Cyber Lin Kuei net-and-missile volleys', damageKind: 'energy', isRanged: true, minLevel: 3, maxLevel: 4, mechanicId: 'tactician_prep' },
  { name: 'Special Forces Energy-Ring Combat', category: 'Special Forces', description: 'Wrist-mounted pink plasma rings, tactical drones, and crisp military CQC takedowns.', flavorVerb: 'fires crackling Special Forces plasma rings and a tactical leg-drop into', attackNoun: 'Special Forces energy-ring blasts', damageKind: 'energy', isRanged: true, minLevel: 2, maxLevel: 4, mechanicId: 'tactician_prep' },
  { name: 'Black Dragon Cybernetic Eye-Laser', category: 'Black Dragon', description: 'Dirty mercenary brawling paired with a scorching crimson cybernetic optic laser.', flavorVerb: 'sears with a crimson Black Dragon cyber-eye laser and cannonball slam into', attackNoun: 'Black Dragon cyber-eye beams', damageKind: 'burn', isRanged: true, minLevel: 2, maxLevel: 4, mechanicId: 'kryptonite_hunter' },
  { name: 'Matoka Ancestral Spirit-Weaving', category: 'Earthrealm', description: 'Summons glowing emerald spirit bows, lightning reflection shields, and ancestral grit.', flavorVerb: 'draws a glowing emerald Matoka spirit-arrow and looses it into', attackNoun: 'Matoka ancestral spirit strikes', damageKind: 'energy', isRanged: true, minLevel: 3, maxLevel: 4, mechanicId: 'underdog_squirrel' },
  { name: 'Outworld Gunslinger Trick-Shot', category: 'Outworld Mercenary', description: 'Twin Outworld six-shooters, ricochet coin-shots, and acid-tipped sand-grenades.', flavorVerb: 'flicks a coin skyward and banks a scorching Outworld trick-shot round into', attackNoun: 'Outworld gunslinger trick-shots', damageKind: 'energy', isRanged: true, minLevel: 2, maxLevel: 4, mechanicId: 'kryptonite_hunter' },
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
  mechanicId?: PowerMechanicId;
  isUnderdogRookie?: boolean;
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
    minLevel: 1,
    maxLevel: 8,
    mechanicId: 'vibranium_reflect',
  },
  yellow: {
    color: 'Yellow',
    corpsName: 'Sinestro Corps Ring (Fear)',
    emotion: 'Fear',
    description: 'Channels terrifying amber nightmare constructs fed by the dread of rivals.',
    flavorVerb: 'hurls terrifying yellow fear-constructs at',
    attackNoun: 'amber fear-light constructs',
    damageKind: 'energy',
    minLevel: 2,
    maxLevel: 8,
    mechanicId: 'hellfire_vengeance',
  },
  red: {
    color: 'Red',
    corpsName: 'Red Lantern Ring (Rage)',
    emotion: 'Rage',
    description: 'Ignites boiling crimson plasma fueled by unrelenting fury and vengeance.',
    flavorVerb: 'spews scorching crimson rage-plasma across',
    attackNoun: 'boiling crimson rage-plasma',
    damageKind: 'burn',
    minLevel: 3,
    maxLevel: 8,
    mechanicId: 'gamma_rage',
  },
  blue: {
    color: 'Blue',
    corpsName: 'Blue Lantern Ring (Hope)',
    emotion: 'Hope',
    description: 'Radiates serene sapphire light that heals allies, shields from death once, and bolsters resolve.',
    flavorVerb: 'blasts purifying sapphire hope-light at',
    attackNoun: 'sapphire hope-light blasts',
    damageKind: 'energy',
    minLevel: 3,
    maxLevel: 8,
    mechanicId: 'healing_factor',
  },
  violet: {
    color: 'Violet',
    corpsName: 'Star Sapphire Ring (Love)',
    emotion: 'Love',
    description: 'Crystallizes fierce violet passion into lethal amethyst tethers that sense hidden betrayal.',
    flavorVerb: 'slashes with razor-sharp violet crystal constructs at',
    attackNoun: 'violet Star Sapphire crystal constructs',
    damageKind: 'slash',
    minLevel: 4,
    maxLevel: 9,
    mechanicId: 'telepathy_read',
  },
  orange: {
    color: 'Orange',
    corpsName: 'Orange Lantern Ring (Avarice)',
    emotion: 'Greed',
    description: 'Manifests ravenous orange constructs that grow deadlier with every rival claimed.',
    flavorVerb: 'unleashes ravenous orange avarice-constructs at',
    attackNoun: 'orange avarice-light constructs',
    damageKind: 'energy',
    minLevel: 6,
    maxLevel: 9,
    mechanicId: 'symbiote_hunger',
  },
  indigo: {
    color: 'Indigo',
    corpsName: 'Indigo Tribe Staff & Ring (Compassion)',
    emotion: 'Compassion',
    description: 'Teleports in indigo flares across sectors and channels the light of rival rings nearby.',
    flavorVerb: 'blinks in an indigo flare discharging staff-light into',
    attackNoun: 'indigo light-staff blasts',
    damageKind: 'energy',
    minLevel: 4,
    maxLevel: 9,
    mechanicId: 'mystic_portal',
  },
  white: {
    color: 'White',
    corpsName: 'White Lantern Ring (Life)',
    emotion: 'Life',
    description: 'An extraordinarily rare incandescent ring commanding the full emotional spectrum and defying death once.',
    flavorVerb: 'unleashes blinding prismatic White-Light energy at',
    attackNoun: 'prismatic White Lantern light',
    damageKind: 'energy',
    minLevel: 9,
    maxLevel: 12,
    mechanicId: 'healing_factor',
  },
  black: {
    color: 'Black',
    corpsName: 'Black Lantern Ring (Death)',
    emotion: 'Death',
    description: 'Pulses with cold necrotic blackness that drains warmth from living hearts and feeds on bloodshed.',
    flavorVerb: 'lashes with chilling Black-Lantern necrotic tendrils at',
    attackNoun: 'Black Lantern necrotic tendrils',
    damageKind: 'psychic',
    minLevel: 8,
    maxLevel: 12,
    mechanicId: 'symbiote_hunger',
  },
  // Low-Tier / Rookie / Underdog Lantern Rings (Lv 0–4)
  gnort_rookie: {
    color: 'Green',
    corpsName: 'G’nort’s Malfunctioning Training Ring',
    emotion: 'Willpower (Glitched)',
    description: 'A hilariously defective Sector-68 ring that sputters squeaky mallets and leaky umbrellas—yet lucks out of doom!',
    flavorVerb: 'accidentally blasts a wobbly cartoon mallet construct at',
    attackNoun: 'glitched cartoon hard-light constructs',
    damageKind: 'blunt',
    minLevel: 0,
    maxLevel: 2,
    mechanicId: 'joke_mishap',
    isUnderdogRookie: true,
  },
  cadet_low_charge: {
    color: 'Green',
    corpsName: 'Uncharged Sector-2814 Cadet Ring',
    emotion: 'Willpower (4% Charge)',
    description: 'A rookie band stuck at 4% battery, forcing clever tactical ambushes against overpowered cosmic heavyweights.',
    flavorVerb: 'flickers a razor-thin low-battery emerald beam at',
    attackNoun: 'low-battery emerald slivers',
    damageKind: 'energy',
    minLevel: 1,
    maxLevel: 3,
    mechanicId: 'tactician_prep',
    isUnderdogRookie: true,
  },
  chp_acorn: {
    color: 'Green',
    corpsName: 'Ch’p’s Squirrel-Lantern Acorn Ring',
    emotion: 'Willpower (H’lven)',
    description: 'Tiny H’lvenite emerald acorn constructs that somehow rattle towering Lv 9+ cosmic titans off balance.',
    flavorVerb: 'pelts a frantic swarm of giant emerald acorns at',
    attackNoun: 'emerald acorn constructs',
    damageKind: 'blunt',
    minLevel: 2,
    maxLevel: 4,
    mechanicId: 'underdog_squirrel',
    isUnderdogRookie: true,
  },
  manhunter_proto: {
    color: 'Blue',
    corpsName: 'Salvaged Manhunter Prototype Band',
    emotion: 'Ancient Oan Charge',
    description: 'A cracked pre-Corps Oan test ring that absorbs incoming hard-light momentum from stronger foes.',
    flavorVerb: 'discharges a sputtering prototype Oan pulse at',
    attackNoun: 'sputtering Manhunter energy arcs',
    damageKind: 'electric',
    minLevel: 2,
    maxLevel: 4,
    mechanicId: 'vibranium_reflect',
    isUnderdogRookie: true,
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
      mechanicId: tpl.mechanicId,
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
      mechanicId: ring.mechanicId,
    };
  }
  return map;
})();

/**
 * Returns the combat profile for a tribute's assigned superpower / Lantern ring / ability gimmick,
 * or null if the tribute does not have a superpower/gimmick (e.g. classic arena or Hogwarts House tag).
 */
export function getPowerCombatProfile(t: TributeState): PowerCombatProfile | null {
  if (!t.powerName && !t.lanternColor) return null;
  const dragonProfile = getDragonCombatProfile(t);
  if (dragonProfile) return dragonProfile;
  if (t.lanternColor) {
    const ringDef = LANTERN_RINGS[t.lanternColor.toLowerCase()];
    const exactBase = t.powerName ? POWER_PROFILE_BY_NAME[t.powerName] : undefined;
    if (ringDef) {
      if (
        exactBase &&
        t.lanternColor !== 'Black' &&
        t.lanternColor !== 'White' &&
        (exactBase.category === `${ringDef.emotion} Spectrum` ||
          /gnort|g’nort|training|rookie|flickering/i.test(t.powerName ?? ''))
      ) {
        return {
          ...exactBase,
          level: t.powerLevel ?? 0,
        };
      }
      return {
        name: t.powerName || ringDef.corpsName,
        category: `${ringDef.emotion} Spectrum`,
        flavorVerb: ringDef.flavorVerb,
        attackNoun: ringDef.attackNoun,
        damageKind: ringDef.damageKind,
        isRanged: true,
        mechanicId: ringDef.mechanicId,
        level: t.powerLevel ?? 0,
      };
    }
  }
  if (!t.powerName) return null;
  const base = POWER_PROFILE_BY_NAME[t.powerName];
  if (!base) return null;
  if (t.secondaryPowerName && (t.powerLevel ?? 0) <= 3) {
    const secBase = POWER_PROFILE_BY_NAME[t.secondaryPowerName];
    if (secBase) {
      return {
        ...secBase,
        level: t.powerLevel ?? 0,
      };
    }
  }
  return {
    ...base,
    level: t.powerLevel ?? 0,
  };
}

function pickLanternRing(
  t: TributeState,
  rng: () => number,
  equalOdds = false
): LanternRingDef {
  // Starting rings are strictly from the 7 regular Emotional Spectrum Corps (no defective/rookie rings).
  if (equalOdds) {
    // Equal-Odds Mode: every Corps shares the exact same baseline mean weight (10.0),
    // while each tribute's stats (STR/DEX/INT/CHA), morality, and courage still meaningfully steer which ring chooses them!
    const clampW = (v: number) => Math.max(1.5, v);
    const weights: { ring: LanternRingDef; w: number }[] = [
      {
        ring: LANTERN_RINGS.green,
        w: clampW(
          10 +
            (t.courage === 'brave' ? 5 : t.courage === 'cowardly' ? -5 : 0) +
            (t.str - 2) * 1.5 +
            (t.morality === 'good' ? 2 : t.morality === 'evil' ? -2 : 0)
        ),
      },
      {
        ring: LANTERN_RINGS.yellow,
        w: clampW(
          10 +
            (t.morality === 'evil' ? 5 : t.morality === 'good' ? -5 : 0) +
            (t.int - 2) * 1.5 +
            (t.courage === 'brave' ? 2 : t.courage === 'cowardly' ? -2 : 0)
        ),
      },
      {
        ring: LANTERN_RINGS.red,
        w: clampW(
          10 +
            (t.morality === 'evil' ? 4 : t.morality === 'good' ? -4 : 0) +
            (t.str - 2) * 2.0 +
            (t.courage === 'brave' ? 1.5 : t.courage === 'cowardly' ? -1.5 : 0)
        ),
      },
      {
        ring: LANTERN_RINGS.blue,
        w: clampW(
          10 +
            (t.morality === 'good' ? 5 : t.morality === 'evil' ? -5 : 0) +
            (t.cha - 2) * 1.5 +
            (t.courage === 'brave' ? 1.5 : t.courage === 'cowardly' ? -1.5 : 0)
        ),
      },
      {
        ring: LANTERN_RINGS.indigo,
        w: clampW(
          10 +
            (t.morality === 'good' ? 3 : t.morality === 'evil' ? -3 : 0) +
            (t.int - 2) * 2.0 +
            (t.dex - 2) * 1.5
        ),
      },
      {
        ring: LANTERN_RINGS.violet,
        w: clampW(
          10 +
            (t.cha - 2) * 2.5 +
            (t.dex - 2) * 1.5 +
            (t.morality === 'good' ? 1.5 : t.morality === 'evil' ? -1.5 : 0)
        ),
      },
      {
        ring: LANTERN_RINGS.orange,
        w: clampW(
          10 +
            (t.morality === 'evil' ? 4 : t.morality === 'good' ? -4 : 0) +
            (t.courage === 'cowardly' ? 4 : t.courage === 'brave' ? -4 : 0) +
            (t.dex - 2) * 1.5
        ),
      },
    ];
    const total = weights.reduce((acc, item) => acc + item.w, 0);
    let roll = rng() * total;
    for (const item of weights) {
      roll -= item.w;
      if (roll <= 0) return item.ring;
    }
    return LANTERN_RINGS.green;
  }

  // Default Canon Rarity Mode:
  // Overall rarity: Green (most common ~34%) > Yellow (common ~22%) > Blue (~14%) & Red (~13%) (uncommon)
  // > Indigo (~7%) & Violet/Star Sapphire (~7%) (rare) > Orange (~3%, super rare).
  // Morality gently tilts matching rings while preserving the overall rarity hierarchy.
  const weights: { ring: LanternRingDef; w: number }[] = [
    {
      ring: LANTERN_RINGS.green,
      w: t.morality === 'good' ? 42 : t.morality === 'neutral' ? 38 : 16,
    },
    {
      ring: LANTERN_RINGS.yellow,
      w: t.morality === 'evil' ? 38 : t.morality === 'neutral' ? 18 : 8,
    },
    {
      ring: LANTERN_RINGS.blue,
      w: t.morality === 'good' ? 24 : t.morality === 'neutral' ? 14 : 3,
    },
    {
      ring: LANTERN_RINGS.red,
      w: t.morality === 'evil' ? 28 : t.morality === 'neutral' ? 11 : 4,
    },
    {
      ring: LANTERN_RINGS.indigo,
      w: t.morality === 'good' ? 11 : t.morality === 'neutral' ? 8 : 3,
    },
    {
      ring: LANTERN_RINGS.violet,
      w: t.morality === 'good' ? 10 : t.morality === 'neutral' ? 8 : 4,
    },
    {
      ring: LANTERN_RINGS.orange,
      w: t.morality === 'evil' ? 6 : t.morality === 'neutral' ? 2.5 : 0.8,
    },
  ];
  const total = weights.reduce((acc, item) => acc + item.w, 0);
  let roll = rng() * total;
  for (const item of weights) {
    roll -= item.w;
    if (roll <= 0) return item.ring;
  }
  return LANTERN_RINGS.green;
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
    case 'dragon_rider': return [];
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
  mechanicLabel?: string;
  mechanicSummary?: string;
  strengths?: string;
  weaknesses?: string;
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
  if (mode === 'dragon_rider') {
    return {
      mode,
      ...meta,
      powers: DRAGON_SPECIES_POOL.map((d) => {
        const mMeta = DRAGON_MECHANIC_META[d.mechanicId];
        return {
          name: d.speciesName,
          category: d.dragonClass,
          description: d.description,
          minLevel: d.minLevel,
          maxLevel: d.maxLevel,
          isRanged: d.isRanged,
          mechanicLabel: mMeta?.label,
          mechanicSummary: mMeta?.summary,
          strengths: d.strengths,
          weaknesses: d.weaknesses,
        };
      }),
    };
  }
  if (mode === 'green_lantern') {
    return {
      mode,
      ...meta,
      powers: Object.values(LANTERN_RINGS)
        .filter((ring) => !ring.isUnderdogRookie)
        .map((ring) => {
          const mMeta = ring.mechanicId ? POWER_MECHANIC_META[ring.mechanicId] : undefined;
          return {
            name: ring.corpsName,
            category: `${ring.emotion} Spectrum`,
            description: ring.description,
            minLevel: ring.minLevel,
            maxLevel: ring.maxLevel,
            isRanged: true,
            mechanicLabel: mMeta?.label,
            mechanicSummary: mMeta?.summary,
          };
        }),
    };
  }
  const pool = getPoolForMode(mode);
  return {
    mode,
    ...meta,
    powers: pool.map((p) => {
      const mMeta = p.mechanicId ? POWER_MECHANIC_META[p.mechanicId] : undefined;
      return {
        name: p.name,
        category: p.category,
        description: p.description,
        minLevel: p.minLevel,
        maxLevel: p.maxLevel,
        isRanged: Boolean(p.isRanged),
        elementType: p.elementType,
        mechanicLabel: mMeta?.label,
        mechanicSummary: mMeta?.summary,
      };
    }),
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
        intro: 'From cosmic rays and Vibranium to hilariously cursed C-list gimmicks, S.H.I.E.L.D. catalogs every tribute’s Marvel power set, unique mechanic, and Power Level (0–12).',
      };
    case 'dc':
      return {
        title: 'DC Metahuman Origins',
        subtitle: 'Watchtower Metahuman Classification',
        intro: 'From Kryptonian solar cells and Speed Force conduits to absurd Silver-Age joke gimmicks, Watchtower logs each tribute’s DC power set, signature mechanic, and Power Level (0–12).',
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
        subtitle: 'Batcomputer Vigilante, Underworld & Rogue Profiles',
        intro: 'Inside the Batcave, every tribute’s Gotham dossier—from grounded vigilante gadgets, detective mastery, snipers, assassins, and crime-boss syndicates to C-list street gimmicks and apex rogues (Power Lv 0–12)—is cataloged.',
      };
    case 'mortal_kombat':
      return {
        title: 'Kombatant Origins',
        subtitle: 'Outworld Tournament Fighter Manifest',
        intro: 'Shang Tsung’s tournament gong rings out as every tribute’s realm magic, martial discipline, and Kombat Power Level (0–12) are revealed.',
      };
    case 'dragon_rider':
      return {
        title: 'Dragon Taming Trials',
        subtitle: 'The Roosting Crags Bonding Manifest',
        intro: 'Before the Bloodbath, every tribute ascends the basalt Roosting Crags empty-handed to bond with a living dragon (Power Lv 1–12), complete with unique strengths, weaknesses, and aerial combat instincts.',
      };
  }
}

/**
 * Helper: builds a balanced comic-book deck for Marvel & DC so every roster features
 * a natural mix of Lv 0–3 joke/low-tier gimmicks, mid-tier heroes/rogues, and Lv 8+ titans.
 */
function buildStratifiedPowerDeck(pool: PowerTemplate[], count: number, rng: () => number): PowerTemplate[] {
  const shuffle = <T,>(arr: T[]) => [...arr].sort(() => rng() - 0.5);
  const lowTier = shuffle(pool.filter((p) => p.maxLevel <= 4));
  const midTier = shuffle(pool.filter((p) => p.maxLevel > 4 && p.minLevel < 8));
  const highTier = shuffle(pool.filter((p) => p.minLevel >= 8));

  if (lowTier.length === 0) {
    return shuffle(pool);
  }

  const lowTarget = Math.min(lowTier.length, Math.max(1, Math.round(count * 0.26)));
  const highTarget = Math.min(highTier.length, Math.max(1, Math.round(count * 0.28)));
  const midTarget = Math.max(0, count - lowTarget - highTarget);

  const selected: PowerTemplate[] = [
    ...lowTier.slice(0, lowTarget),
    ...midTier.slice(0, midTarget),
    ...highTier.slice(0, highTarget),
  ];

  if (selected.length < count) {
    const usedNames = new Set(selected.map((p) => p.name));
    const rest = shuffle(pool.filter((p) => !usedNames.has(p.name)));
    selected.push(...rest.slice(0, count - selected.length));
  }

  return shuffle(selected);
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

  if (mode === 'dragon_rider') {
    return assignDragonsAndBuildTamingPage(state, rng, makeEntryId, buildRosterSnapshot);
  }

  const meta = getOriginStoryTitle(mode);
  const entries: LogEntry[] = [
    {
      id: makeEntryId(),
      category: 'gamemaker',
      text: meta.intro,
    },
  ];

  let pool = getPoolForMode(mode);
  const isComicUniverseMode =
    mode === 'marvel' ||
    mode === 'dc' ||
    mode === 'xmen' ||
    mode === 'spiderman' ||
    mode === 'batman';
  if (mode === 'batman' && state.config.batmanPowerGrounding === 'grounded_only') {
    const grounded = pool.filter(
      (p) =>
        !/Monster|Mutant|Supernatural|Venom|Clayface|Man-Bat|Grundy|Ivy|Freeze|Meta/i.test(
          `${p.name} ${p.category}`
        )
    );
    if (grounded.length >= 4) pool = grounded;
  }
  if (isComicUniverseMode) {
    if (state.config.comicRookieTierMode === 'serious_only') {
      const serious = pool.filter((p) => p.minLevel >= 3);
      if (serious.length >= 4) pool = serious;
    } else if (state.config.comicRookieTierMode === 'all_underdogs') {
      const underdogs = pool.filter((p) => p.maxLevel <= 5 || p.minLevel <= 2);
      if (underdogs.length >= 4) pool = underdogs;
    }
  }
  if (mode === 'elemental') {
    if (state.config.elementalChiBlockersEnabled === false) {
      const noChi = pool.filter((p) => p.elementType !== 'Chi');
      if (noChi.length >= 2) pool = noChi;
    }
    if (state.config.elementalAvatarCycleEnabled === false) {
      const noAvatar = pool.filter((p) => !/avatar/i.test(p.name));
      if (noAvatar.length >= 2) pool = noAvatar;
    }
  }
  const deck = isComicUniverseMode
    ? buildStratifiedPowerDeck(pool, state.tributeOrder.length, rng)
    : [...pool].sort(() => rng() - 0.5);
  let poolCursor = 0;

  // For Batman: match drawn stratified deck cards to tribute morality so Heroes lean vigilante/detective/martial & Villains lean assassin/sniper/mercenary/crime-boss/rogue!
  const remainingBatmanDeck = mode === 'batman' ? [...deck] : [];
  const isGothamVillainGimmick = (p: PowerTemplate) =>
    /Rogue|Assassin|Sniper|Mercenary|Crime Boss|Syndicate|Foot-Soldier|Brute|Monster/i.test(p.category);
  const isGothamHeroGimmick = (p: PowerTemplate) =>
    /Vigilante|GCPD|Martial|WayneTech|Detective|Acrobat|Hacker/i.test(p.category);

  for (const tid of state.tributeOrder) {
    const t = state.tributes[tid];
    if (!t) continue;

    if (mode === 'green_lantern') {
      const equalOdds = Boolean(state.config.greenLanternEqualCorpsOddsEnabled);
      const ring = pickLanternRing(t, rng, equalOdds);
      let level: number;
      if (equalOdds) {
        // Equal-Odds Mode: ALL 7 starting Corps share the same wide starting power margin (Lv 1–9)
        // so canon-rarer Corps (Orange/Violet/Indigo/Red/Blue) are NOT guaranteed higher floors!
        const lvRoll = rng();
        const wideLv =
          lvRoll < 0.24
            ? 1 + Math.floor(rng() * 2) // Lv 1–2 (raw recruit)
            : lvRoll < 0.68
            ? 3 + Math.floor(rng() * 3) // Lv 3–5 (standard corps bearer)
            : 6 + Math.floor(rng() * 4); // Lv 6–9 (veteran / elite resonance)
        level = Math.min(9, Math.max(1, wideLv));
      } else {
        // Default Canon Rarity-scaled starting Power Levels:
        // Common Green Lanterns have the widest spawn spread (Lv 1–8), while rarer Corps
        // (Yellow Lv 2–8, Blue/Red Lv 3–8, Indigo/Violet Lv 4–9, Orange Lv 6–9) guarantee stronger floors!
        let baseLv: number;
        if (ring.minLevel <= 1) {
          const lvRoll = rng();
          baseLv =
            lvRoll < 0.28
              ? 1 + Math.floor(rng() * 2) // Lv 1–2 (raw recruit)
              : lvRoll < 0.72
              ? 3 + Math.floor(rng() * 3) // Lv 3–5 (standard corps bearer)
              : 6 + Math.floor(rng() * 3); // Lv 6–8 (veteran resonance)
        } else {
          const span = Math.max(0, ring.maxLevel - ring.minLevel);
          // Smooth spread across [minLevel, maxLevel] with mild mid-tier weight for rare corps
          const blendedRoll = (rng() + rng()) * 0.5;
          baseLv = ring.minLevel + Math.round(blendedRoll * span);
        }
        level = Math.min(ring.maxLevel, Math.max(ring.minLevel, baseLv));
      }
      t.powerName = ring.corpsName;
      t.powerCategory = `${ring.emotion} Spectrum`;
      t.powerDescription = ring.description;
      t.powerLevel = level;
      t.powerMechanicId = ring.mechanicId;
      t.secondaryPowerName = undefined;
      t.secondaryPowerCategory = undefined;
      t.secondaryPowerDescription = undefined;
      t.secondaryPowerMechanicId = undefined;
      t.powerCheatDeathUsed = false;
      t.pendingPowerEvoEvents = [];
      t.lanternColor = ring.color;
      t.masteredLanternColors = [ring.color];
      t.powerEvolutions = [];
      t.powerEvoCount = 0;
      const mechTag = ring.mechanicId
        ? ` · ${POWER_MECHANIC_META[ring.mechanicId].label}`
        : '';
      entries.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `A blazing ${ring.color} ring streaks across Oa and locks onto ${t.name}'s hand: "${t.name} of District ${t.district}—you have the capacity for great ${ring.emotion.toLowerCase()}." (${ring.corpsName} · Power Lv ${level}/12${mechTag} — ${ring.description})`,
        involvedIds: [t.id],
      });
    } else {
      let tpl: PowerTemplate;
      if (mode === 'batman' && remainingBatmanDeck.length > 0) {
        let pickIdx = -1;
        if (t.morality === 'good' && rng() < 0.78) {
          pickIdx = remainingBatmanDeck.findIndex(isGothamHeroGimmick);
        } else if (t.morality === 'evil' && rng() < 0.80) {
          pickIdx = remainingBatmanDeck.findIndex(isGothamVillainGimmick);
        }
        if (pickIdx === -1) pickIdx = 0;
        tpl = remainingBatmanDeck.splice(pickIdx, 1)[0];
      } else {
        tpl = deck[poolCursor % deck.length];
        poolCursor++;
      }
      const statAvg = (t.str + t.dex + t.int + t.cha) / 4;
      const statTilt = statAvg >= 3.75 ? 1 : statAvg <= 2.25 ? -1 : 0;
      const rawLv =
        tpl.minLevel +
        Math.floor(rng() * (tpl.maxLevel - tpl.minLevel + 1)) +
        (tpl.maxLevel <= 2 ? 0 : statTilt);
      const level = Math.max(tpl.minLevel, Math.min(tpl.maxLevel, rawLv));

      t.powerName = tpl.name;
      t.powerCategory = tpl.category;
      t.powerDescription = tpl.description;
      t.powerLevel = level;
      t.powerMechanicId = tpl.mechanicId;
      t.secondaryPowerName = undefined;
      t.secondaryPowerCategory = undefined;
      t.secondaryPowerDescription = undefined;
      t.secondaryPowerMechanicId = undefined;
      t.powerCheatDeathUsed = false;
      t.pendingPowerEvoEvents = [];
      if (tpl.elementType) t.elementType = tpl.elementType;
      t.powerEvolutions = [];
      t.powerEvoCount = 0;

      const mechBadge = tpl.mechanicId
        ? ` · Trait: ${getPowerMechanicMetaForBiome(tpl.mechanicId, state.config.arenaThemeId).label}`
        : '';
      if (isComicUniverseMode) {
        t.comicAlignment =
          t.morality === 'good' ? 'hero' : t.morality === 'evil' ? 'villain' : 'antihero';
        t.comicAlignmentShifts = 0;
        t.comicClashCounts = {};
      }
      const alignTag = t.comicAlignment ? ` · ${formatComicAlignmentLabel(t.comicAlignment)}` : '';
      let extraTag = '';
      if (mode === 'xmen') {
        t.mutantFaction =
          t.comicAlignment === 'hero'
            ? 'xavier'
            : t.comicAlignment === 'villain'
            ? 'brotherhood'
            : rng() < 0.5
            ? 'xavier'
            : 'brotherhood';
        extraTag =
          t.mutantFaction === 'xavier' ? ' · Xavier’s School' : ' · Brotherhood of Mutants';
      } else if (mode === 'spiderman') {
        if (
          state.config.comicSecretIdentityEnabled !== false &&
          (t.comicAlignment === 'hero' || t.comicAlignment === 'antihero')
        ) {
          t.secretIdentityStatus = 'protected';
          extraTag += ' · Secret ID';
        }
        if (/spider|web|vulture|goblin|prowler|black cat|captain universe|spot|venom|carnage|symbiote/i.test(tpl.name)) {
          t.hasRooftopMobility = true;
          extraTag += ' · Rooftop Agile';
        }
      } else if (mode === 'batman') {
        if (
          state.config.comicSecretIdentityEnabled !== false &&
          (t.comicAlignment === 'hero' || t.comicAlignment === 'antihero')
        ) {
          t.secretIdentityStatus = 'protected';
          extraTag += ' · Secret ID';
        }
        if (/waynetech|grapple|league of shadows|acrobat|cat-burglar|dark knight|jetpack|hellbat|talon|kite-man|man-bat/i.test(tpl.name)) {
          t.hasRooftopMobility = true;
          extraTag += ' · Gargoyle Agile';
        }
      }
      const dossierVerb = mode === 'batman' ? 'operates with' : 'awakens';
      entries.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `${t.name} (District ${t.district}${alignTag}${extraTag}) ${dossierVerb} ${tpl.name} [${tpl.category} · Power Lv ${level}/12${mechBadge}] — ${tpl.description}`,
        involvedIds: [t.id],
      });
    }
  }

  if (
    mode === 'green_lantern' &&
    (state.config.greenLanternCorpsTeamsEnabled ||
      state.config.allSameTeamAutoWin ||
      state.config.greenLanternCorpsAutoWinEnabled) &&
    state.tributeOrder.length >= 2
  ) {
    const equalOdds = Boolean(state.config.greenLanternEqualCorpsOddsEnabled);
    const distinctColors = new Set(
      state.tributeOrder
        .map((id) => state.tributes[id]?.lanternColor)
        .filter((c): c is string => Boolean(c))
    );
    if (distinctColors.size <= 1) {
      const flipId = state.tributeOrder[state.tributeOrder.length - 1];
      const flipT = state.tributes[flipId];
      if (flipT) {
        const altRing = flipT.lanternColor === 'Green' ? LANTERN_RINGS.yellow : LANTERN_RINGS.green;
        const altLv = equalOdds
          ? Math.min(9, Math.max(1, flipT.powerLevel ?? 4))
          : Math.min(altRing.maxLevel, Math.max(altRing.minLevel, flipT.powerLevel ?? 4));
        flipT.powerName = altRing.corpsName;
        flipT.powerCategory = `${altRing.emotion} Spectrum`;
        flipT.powerDescription = altRing.description;
        flipT.powerLevel = altLv;
        flipT.powerMechanicId = altRing.mechanicId;
        flipT.lanternColor = altRing.color;
        flipT.masteredLanternColors = [altRing.color];
        const mechTag = altRing.mechanicId ? ` · ${POWER_MECHANIC_META[altRing.mechanicId].label}` : '';
        const idx = entries.findIndex((e) => e.involvedIds?.includes(flipT.id));
        const updatedText = `A blazing ${altRing.color} ring streaks across Oa and locks onto ${flipT.name}'s hand: "${flipT.name} of District ${flipT.district}—you have the capacity for great ${altRing.emotion.toLowerCase()}." (${altRing.corpsName} · Power Lv ${altLv}/12${mechTag} — ${altRing.description})`;
        if (idx >= 0) entries[idx].text = updatedText;
      }
    }
  }

  if (isComicUniverseMode) {
    initComicUniverseState(state);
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

function hasPowerMechanic(t: TributeState, mech: PowerMechanicId): boolean {
  return t.powerMechanicId === mech || t.secondaryPowerMechanicId === mech;
}

/**
 * Returns the combat bonus added by a tribute's Superpower Level (0..12),
 * secondary power synergy, and active individual power mechanics.
 */
export function getSuperpowerCombatBonus(
  t: TributeState,
  isNightPhase = false,
  dragonEnv?: DragonCombatEnvContext,
  arenaThemeId?: ArenaThemeId
): number {
  if (t.mutantCured || (t.powerDampenedTurns ?? 0) > 0) {
    return 0;
  }
  const isMk = arenaThemeId === 'mortal_kombat_outworld';
  let bonus = 0;
  if (t.powerLevel !== undefined && t.powerLevel > 0) {
    // Mortal Kombat combines Kombat Powers WITH full MK weapons, armor, relics, and Fatal Blows,
    // so scale powerLevel gently (0.34/lv) to keep grounded Lv 2–5 fighters competitive!
    bonus += t.powerLevel * (isMk ? 0.34 : 0.6);
  }
  if (t.secondaryPowerName) {
    bonus += isMk ? 1.1 : 1.5;
  }
  if (hasPowerMechanic(t, 'gamma_rage') && t.criticalInjuries.length > 0) {
    bonus += Math.min(7.5, t.criticalInjuries.length * 2.5);
  }
  if (hasPowerMechanic(t, 'solar_kryptonian')) {
    bonus += isNightPhase ? -1.5 : 2.0;
  }
  if (hasPowerMechanic(t, 'symbiote_hunger') && t.kills > 0) {
    bonus += Math.min(3.0, t.kills * 1.5);
  }
  if (t.dragonName) {
    bonus += getDragonCombatBonus(
      t,
      dragonEnv ?? {
        isNight: isNightPhase,
        isRain: false,
        isThunderstorm: false,
        isHeatwave: false,
        isFreezing: false,
        isFog: false,
      }
    );
  }
  return bonus;
}

/**
 * Returns matchup-specific combat bonuses based on the interaction between
 * attacker's and defender's specific Marvel/DC superpowers, gimmicks, or bonded dragons.
 */
export function getSuperpowerMatchupBonus(
  attacker: TributeState,
  defender: TributeState
): number {
  let bonus = 0;
  const attLv = attacker.powerLevel ?? 0;
  const defLv = defender.powerLevel ?? 0;

  if (hasPowerMechanic(attacker, 'kryptonite_hunter') && hasPowerMechanic(defender, 'solar_kryptonian')) {
    bonus += 4.5;
  }
  if (hasPowerMechanic(attacker, 'sonic_disruptor') && hasPowerMechanic(defender, 'symbiote_hunger')) {
    bonus += 3.0;
  }
  if (hasPowerMechanic(attacker, 'vibranium_reflect') && defLv > attLv) {
    bonus += 2.0;
  }
  if (hasPowerMechanic(attacker, 'tactician_prep') && defLv >= 8) {
    bonus += 2.5;
  }
  if (hasPowerMechanic(attacker, 'underdog_squirrel') && defLv >= 9) {
    bonus += 4.5;
  }
  if (hasPowerMechanic(attacker, 'hellfire_vengeance') && defender.kills >= 2) {
    bonus += 2.5;
  }
  if (hasPowerMechanic(attacker, 'comic_gadget_wild') && defLv > attLv) {
    bonus += 1.5;
  }
  if (attacker.dragonName || defender.dragonName) {
    bonus += getDragonMatchupBonus(attacker, defender);
  }

  return bonus;
}

/**
 * Returns a dramatic flavor phrase describing a tribute using their superpower in combat, or null.
 */
export function getSuperpowerCombatFlavor(t: TributeState): string | null {
  if (!t.powerName && !t.secondaryPowerName) return null;
  if ((t.powerLevel ?? 0) <= 0 && !t.secondaryPowerName) {
    return t.powerName ? `flailing wildly with ${t.powerName} (Lv 0)` : null;
  }
  if (t.lanternColor) {
    return `channeling their ${t.lanternColor} Lantern Ring (Lv ${t.powerLevel})`;
  }
  if (t.secondaryPowerName) {
    return `combining ${t.powerName} and ${t.secondaryPowerName} (Lv ${t.powerLevel})`;
  }
  return `unleashing ${t.powerName} (Lv ${t.powerLevel})`;
}

/**
 * Records a concrete, logged in-game event trigger on a tribute so that power evolutions
 * and secondary mutations happen directly in response to actual arena events rather than randomly.
 */
export function recordPowerEvolutionTrigger(
  state: EngineState,
  t: TributeState | null | undefined,
  kind: 'kill' | 'survived_wound' | 'arena_event' | 'ally_loss' | 'underdog_clash',
  detail: string
): void {
  if (!t || !t.alive || !t.powerName) return;
  const mode = getSuperpowerModeForBiome(state.config.arenaThemeId ?? 'classic');
  if (!mode) return;
  if (!t.pendingPowerEvoEvents) t.pendingPowerEvoEvents = [];
  if (t.pendingPowerEvoEvents.some((ev) => ev.kind === kind && ev.detail === detail)) return;
  t.pendingPowerEvoEvents.push({ kind, detail });
}

/**
 * Once-per-game power-specific lethal-blow save (Healing Factor, Speedster Phase,
 * Mystic Portal, Stealth Vanish / ForgetMeNot, or Comic Relief emergency escape).
 */
export function trySuperpowerPreventDeath(
  victim: TributeState,
  causeOfDeath: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  const mode = getSuperpowerModeForBiome(state.config.arenaThemeId ?? 'classic');
  if (!mode || !victim.alive || victim.powerCheatDeathUsed) return false;
  if (victim.mutantCured || (victim.powerDampenedTurns ?? 0) > 0) return false;
  if (mode === 'dragon_rider') {
    return tryDragonPreventDeath(
      victim,
      causeOfDeath,
      state,
      logs,
      rng,
      makeEntryId,
      recordPowerEvolutionTrigger
    );
  }
  if (/starv|dehydrat|incursion|antimatter|bottle-dome|crisis|landmine/i.test(causeOfDeath)) {
    return false;
  }

  const p = getPronouns(victim);
  const outerLocs: LocationId[] = ['forest', 'field', 'lake'];
  const otherLocs = outerLocs.filter((l) => l !== victim.location);
  const relocate = () => {
    if (state.finalEventOccurred || state.inFinalePhase) {
      victim.location = 'cornucopia';
      return;
    }
    if (otherLocs.length > 0) {
      victim.location = otherLocs[Math.floor(rng() * otherLocs.length)];
      victim.teleportedAwayThisAction = true;
    }
  };
  // Sanitize raw kill/causeOfDeath clauses so near-death saves and evolution logs always read naturally!
  const cleanThreat = (() => {
    const raw = (causeOfDeath || '').trim();
    if (/poison|venom|toxin|acid/i.test(raw)) return 'deadly toxin';
    if (/burn|fire|flame|lava|plasma|incinerat/i.test(raw)) return 'a searing blast';
    if (/electr|lightn|shock/i.test(raw)) return 'a high-voltage surge';
    if (/frost|freez|ice|cryo/i.test(raw)) return 'a flash-freeze strike';
    if (/trap|snare|pit|net/i.test(raw)) return 'a lethal arena trap';
    if (/mutt|wolf|beast|swarm|boss|sentinel|ultron|doomsday|darkseid|thanos|carnage|morlun/i.test(raw))
      return 'a monstrous ambush';
    return 'a lethal strike';
  })();

  // White Lantern self-revival: emits a dedicated 'revival' entry with white glow (not counted as a good deed)
  if (
    mode === 'green_lantern' &&
    (victim.lanternColor === 'White' || victim.whiteLanternAscended) &&
    rng() < 0.85
  ) {
    victim.powerCheatDeathUsed = true;
    victim.criticalInjuries = [];
    victim.ringCharge = Math.max(victim.ringCharge ?? 100, 150);
    recordPowerEvolutionTrigger(state, victim, 'survived_wound', `commanding the White Light to defy ${cleanThreat}`);
    logs.push({
      id: makeEntryId(),
      category: 'revival',
      locationId: victim.location,
      text: `WHITE LIGHT RESURRECTION! "${victim.name} of District ${victim.district}—LIVE!" Struck down by ${cleanThreat}, ${victim.name}’s White Lantern Ring erupts in blinding prismatic light, pulling ${p.obj} straight back from death!`,
      involvedIds: [victim.id],
      revivedIds: [victim.id],
    });
    return true;
  }

  if (hasPowerMechanic(victim, 'healing_factor') && rng() < 0.72) {
    victim.powerCheatDeathUsed = true;
    if (victim.criticalInjuries.length > 0) victim.criticalInjuries.shift();
    recordPowerEvolutionTrigger(state, victim, 'survived_wound', `regenerating through ${cleanThreat}`);
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      text:
        mode === 'mortal_kombat'
          ? `OUTWORLD REGENERATION! ${victim.name} absorbs ${cleanThreat} that should have been fatal, but ${p.poss} ${victim.powerName ?? 'kombat vitality'} knits bone and flesh back together in seconds!`
          : `HEALING FACTOR! ${victim.name} takes ${cleanThreat} that should have been fatal, but ${p.poss} hyper-accelerated regeneration knits bone and flesh back together in seconds!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  if (hasPowerMechanic(victim, 'speedster_blur') && rng() < 0.65) {
    victim.powerCheatDeathUsed = true;
    relocate();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    recordPowerEvolutionTrigger(state, victim, 'survived_wound', `evading ${cleanThreat} in a blinding blur`);
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      text:
        mode === 'mortal_kombat'
          ? `SHADOW-DASH EVASION! Milliseconds before ${cleanThreat} lands, ${victim.name} blurs clear using ${victim.powerName ?? 'kombat reflexes'}, vaulting safely into ${locName}!`
          : `SPEEDSTER PHASE! Milliseconds before ${cleanThreat} lands, ${victim.name} vibrates at relativistic speed, phasing straight through the blow and blurring all the way to ${locName}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  if (hasPowerMechanic(victim, 'mystic_portal') && rng() < 0.62) {
    victim.powerCheatDeathUsed = true;
    relocate();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    recordPowerEvolutionTrigger(state, victim, 'survived_wound', `escaping ${cleanThreat} through an emergency portal`);
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text:
        mode === 'mortal_kombat'
          ? `REALM PORTAL ESCAPE! ${victim.name} rips open a crackling Outworld portal an inch from ${cleanThreat}, rolling out unscathed in ${locName}!`
          : `ARCANE PORTAL SAVE! ${victim.name} slashes open a shimmering portal an inch from ${cleanThreat}, tumbling out unscathed in ${locName}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  if (hasPowerMechanic(victim, 'stealth_vanish') && rng() < 0.58) {
    victim.powerCheatDeathUsed = true;
    relocate();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    const pName = victim.powerName ?? '';
    let text: string;
    if (/ForgetMeNot/i.test(pName)) {
      text = `IMPERCEPTIBILITY! Mid-strike, the lethal threat abruptly forgets ${victim.name} was even standing there—letting ${victim.name} casually stroll away to ${locName}!`;
    } else if (/Doorman/i.test(pName)) {
      text = `DARKFORCE DOORWAY! Cornered by ${cleanThreat}, ${victim.name} flattens against solid rubble and steps cleanly through the wall into ${locName}!`;
    } else if (/Slyde/i.test(pName)) {
      text = `NON-STICK ESCAPE! ${cleanThreat} slides completely off ${victim.name}’s frictionless Teflon suit as ${p.subj} skids safely across the pavement into ${locName}!`;
    } else if (/Shrinking|Pym|Wasp/i.test(pName)) {
      text = `MICRO-SCALE EVASION! ${victim.name} shrinks to subatomic scale an instant before ${cleanThreat}, vanishing beneath the dust and escaping to ${locName}!`;
    } else {
      text = `UNSEEN ESCAPE! ${victim.name} slips out of sight mid-clash, narrowly evading ${cleanThreat} and retreating to ${locName}!`;
    }
    recordPowerEvolutionTrigger(state, victim, 'survived_wound', `slipping away from ${cleanThreat}`);
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      text,
      involvedIds: [victim.id],
    });
    return true;
  }

  if (hasPowerMechanic(victim, 'joke_mishap') && rng() < 0.34) {
    victim.powerCheatDeathUsed = true;
    relocate();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    const pName = victim.powerName ?? '';
    let text: string;
    if (/Kite Man/i.test(pName)) {
      text = `KITE MAN, HELL YEAH! Seconds before ${cleanThreat}, a freak updraft catches ${victim.name}’s giant fabric glider and yanks ${p.obj} dramatically into the sky toward ${locName}!`;
    } else if (/Condiment King/i.test(pName)) {
      text = `DIJON EMERGENCY! ${victim.name} panic-fires a blinding jet of extra-spicy mustard and slippery ketchup to foil ${cleanThreat}, scrambling safely into ${locName}!`;
    } else if (/Bouncing Boy|Frog-Man|Kangaroo/i.test(pName)) {
      text = `COMEDIC RICOCHET! ${victim.name} violently boings off the ground at the exact wrong—yet somehow right—angle, bouncing clear of ${cleanThreat} straight into ${locName}!`;
    } else if (/Stilt-Man/i.test(pName)) {
      text = `HYDRAULIC EJECT! ${victim.name}’s stilts misfire at maximum extension, launching ${p.obj} clumsily over ${cleanThreat} into a bush in ${locName}!`;
    } else if (/The Wall/i.test(pName)) {
      text = `BRICK-WALL DUMB LUCK! ${cleanThreat} chips off two loose bricks from ${victim.name}’s mortar—causing ${p.obj} to tumble downhill into ${locName} completely intact!`;
    } else if (/G’nort/i.test(pName)) {
      text = `G’NORT’S RING MISFIRE! ${victim.name}’s glitched training ring accidentally summons a giant emerald bouncy-castle that launches ${p.obj} clear of ${cleanThreat} all the way into ${locName}!`;
    } else {
      text = `ABSURD UNDERDOG ESCAPE! Through sheer comic-relief luck with ${pName}, ${victim.name} miraculously fumbles right out of the path of ${cleanThreat} into ${locName}!`;
    }
    recordPowerEvolutionTrigger(state, victim, 'underdog_clash', `miraculously escaping ${cleanThreat}`);
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      text,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

/**
 * Runs power-specific phase mechanics for living tributes in superpower biomes
 * (healing factor recovery, psychic spy/betrayal scans, symbiote hunger, stealth pilfering,
 * and hilarious low-tier comic-relief gimmick moments).
 */
export function processSuperpowerPhaseMechanics(
  state: EngineState,
  isNight: boolean,
  rng: () => number,
  makeEntryId: () => string
): LogEntry[] {
  const mode = getSuperpowerModeForBiome(state.config.arenaThemeId ?? 'classic');
  if (!mode) return [];
  if (mode === 'dragon_rider') {
    return processDragonPhaseMechanics(state, isNight, rng, makeEntryId);
  }

  const logs: LogEntry[] = [];
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && t.powerName);

  if (living.length <= 1) return logs;
  const theme = getArenaTheme(state.config.arenaThemeId);
  const maxEventsThisPhase = 3;
  let emitted = 0;

  for (const t of living) {
    if (hasPowerMechanic(t, 'healing_factor') && t.criticalInjuries.length > 0 && rng() < 0.65) {
      const healed = t.criticalInjuries.shift();
      const healedLabel = healed?.bodyPart
        ? `a ${healed.woundType ?? 'wound'} on ${getPronouns(t).poss} ${healed.bodyPart}`
        : healed?.illnessSubtype
        ? healed.illnessSubtype
        : healed?.kind === 'poison'
        ? 'deadly poison'
        : 'a critical injury';
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: `REGENERATION: ${t.name}’s ${t.powerName} knits away ${healedLabel} completely without needing medicine!`,
        involvedIds: [t.id],
      });
    }
  }

  const shuffled = [...living].sort(() => rng() - 0.5);
  for (const t of shuffled) {
    if (emitted >= maxEventsThisPhase) break;
    const p = getPronouns(t);
    const locName = theme.locationLabels[t.location];
    const pName = t.powerName ?? '';
    const nearby = living.filter((o) => o.id !== t.id && o.location === t.location);

    if (hasPowerMechanic(t, 'telepathy_read') && nearby.length > 0 && rng() < 0.34) {
      const hiddenFoe = nearby.find(
        (o) => o.isCamouflaged && (!t.teamId || o.teamId !== t.teamId)
      );
      if (hiddenFoe) {
        hiddenFoe.isCamouflaged = false;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `PSYCHIC SCAN: Using ${pName}, ${t.name} locks onto ${hiddenFoe.name}’s thoughts in ${locName} and blows ${getPronouns(hiddenFoe).poss} camouflage before an ambush can strike!`,
          involvedIds: [t.id, hiddenFoe.id],
        });
        emitted++;
        continue;
      }
      t.insanityPoints = Math.max(0, t.insanityPoints - 1);
      const scanned = nearby[Math.floor(rng() * nearby.length)];
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `PSYCHIC SCAN: ${t.name} probes ${scanned.name}’s mind from across ${locName} with ${pName}, memorizing ${getPronouns(scanned).poss} movements and avoiding an ambush.`,
        involvedIds: [t.id, scanned.id],
      });
      emitted++;
      continue;
    }

    if (hasPowerMechanic(t, 'stealth_vanish') && rng() < 0.28) {
      t.hunger = Math.max(0, t.hunger - 1);
      t.thirst = Math.max(0, t.thirst - 1);
      if (/ForgetMeNot/i.test(pName) && nearby.length > 0) {
        const mark = nearby[Math.floor(rng() * nearby.length)];
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `${t.name} walks straight into ${mark.name}’s camp in ${locName} and eats half ${getPronouns(mark).poss} rations—${mark.name} looks right at ${t.name}, blinks, and immediately forgets anyone was ever there.`,
          involvedIds: [t.id, mark.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `UNSEEN SCAVENGE: Using ${pName}, ${t.name} slips invisibly past rival watchposts in ${locName} and raids fresh food and water completely undetected.`,
          involvedIds: [t.id],
        });
      }
      emitted++;
      continue;
    }

    if (hasPowerMechanic(t, 'symbiote_hunger') && rng() < 0.26) {
      if (t.kills === 0) {
        t.insanityPoints = Math.min(t.insanityThreshold + 5, t.insanityPoints + 1);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text:
            mode === 'mortal_kombat'
              ? `SOUL HUNGER: Restless Outworld energy coils around ${t.name} across ${locName}, demanding fresh kombat and eroding ${p.poss} restraint.`
              : `SYMBIOTE HUNGER: The living alien suit bonded to ${t.name} snarls in ${p.poss} skull across ${locName}, demanding fresh blood and eroding ${p.poss} restraint.`,
          involvedIds: [t.id],
        });
      } else {
        t.hunger = 0;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text:
            mode === 'mortal_kombat'
              ? `SOUL SURGE: Fed by ${t.kills} ${t.kills === 1 ? 'kill' : 'kills'}, ${t.name}’s ${pName} blazes with sinister Outworld power in ${locName} (+${Math.min(3, t.kills * 1.5).toFixed(1)} combat edge).`
              : `SYMBIOTE SURGE: Fed by ${t.kills} ${t.kills === 1 ? 'kill' : 'kills'}, ${t.name}’s living symbiote swells with wicked black tendrils in ${locName} (+${Math.min(3, t.kills * 1.5).toFixed(1)} combat edge).`,
          involvedIds: [t.id],
        });
      }
      emitted++;
      continue;
    }

    if (hasPowerMechanic(t, 'solar_kryptonian') && rng() < 0.22) {
      if (!isNight) {
        t.hunger = Math.max(0, t.hunger - 1);
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text:
            mode === 'mortal_kombat'
              ? `OUTWORLD SOLAR SURGE: Soaking in scorching sunlight above ${locName}, ${t.name}’s ${pName} flares to peak intensity (+2.0 daytime combat power)!`
              : `YELLOW SUN SURGE: Soaking in golden sunlight above ${locName}, ${t.name}’s Kryptonian cells supercharge (+2.0 daytime combat power)!`,
          involvedIds: [t.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          text:
            mode === 'mortal_kombat'
              ? `OUTWORLD SOLAR FADE: With the sun vanished above ${locName}, ${t.name}’s ${pName} dims slightly through the night (−1.5 nighttime combat).`
              : `SOLAR DRAIN: Without yellow sunlight over ${locName}, ${t.name}’s Kryptonian reserves dip slightly through the night (−1.5 nighttime combat).`,
          involvedIds: [t.id],
        });
      }
      emitted++;
      continue;
    }

    if (
      mode !== 'mortal_kombat' &&
      (hasPowerMechanic(t, 'joke_mishap') || hasPowerMechanic(t, 'comic_gadget_wild') || hasPowerMechanic(t, 'underdog_squirrel')) &&
      rng() < 0.34
    ) {
      let beatText: string | null = null;
      let cat: LogEntry['category'] = 'gamemaker';
      const ids: string[] = [t.id];

      if (/Eye-Scream/i.test(pName)) {
        if (state.isHeatwaveDay) {
          t.thirst = Math.min(4, t.thirst + 1);
          beatText = `MELTDOWN PANIC! In the scorching heatwave across ${locName}, ${t.name} (Eye-Scream) starts melting into a puddle of strawberry-swirl and frantically drags ${p.refl} into the shade!`;
          cat = 'weather';
        } else {
          beatText = `${t.name} transforms into a tub of rocky-road ice cream to hide beside debris in ${locName}—somehow fooling passing scavengers.`;
        }
      } else if (/Soft Serve/i.test(pName)) {
        t.hunger = 0;
        const ally = nearby.find((o) => t.teamId && o.teamId === t.teamId);
        if (ally) {
          ally.hunger = 0;
          ally.insanityPoints = Math.max(0, ally.insanityPoints - 1);
          ids.push(ally.id);
          beatText = `SOFT SERVE MORALE! ${t.name} hands out fresh vanilla-swirl cones to ${ally.name} in ${locName}, wiping out hunger and lifting camp spirits.`;
          cat = 'social';
        } else {
          beatText = `${t.name} sits quietly in ${locName} eating freshly conjured soft-serve ice cream—still useless in combat, yet never hungry.`;
          cat = 'supply';
        }
      } else if (/Matter-Eater Lad/i.test(pName)) {
        t.hunger = 0;
        beatText = `OMNIVOROUS FEAST! Finding zero food in ${locName}, ${t.name} (Matter-Eater Lad) casually chews straight through a rusted steel barricade and a buried snare trap—full and happy!`;
        cat = 'supply';
      } else if (/Kite Man/i.test(pName)) {
        const outerLocs: LocationId[] = ['forest', 'field', 'lake'];
        const dest = outerLocs[Math.floor(rng() * outerLocs.length)];
        t.location = dest;
        beatText = `"KITE MAN, HELL YEAH!" ${t.name} catches a brisk gust on ${p.poss} oversized fabric glider and sails dramatically into ${theme.locationLabels[dest]}—narrowly clipping a lamppost on landing.`;
        cat = 'movement';
      } else if (/Stilt-Man/i.test(pName)) {
        beatText = `${t.name} extends ${p.poss} hydraulic Stilt-Man legs twenty feet high over ${locName} to scout rivals, immediately gets tangled in overhead cables, and crashes noisily into a shrub.`;
        cat = 'hazard';
      } else if (/Big Wheel/i.test(pName)) {
        beatText = `${t.name} guns the engine of ${p.poss} giant Big Wheel in ${locName}, promptly wedges it sideways between two pillars, and spends an hour rocking it loose.`;
      } else if (/Condiment King/i.test(pName)) {
        beatText = `${t.name} lays down a glossy slick of spicy Dijon mustard and relish across a bottleneck in ${locName}, cackling proudly over a moderately inconvenient trap.`;
      } else if (/Color Kid/i.test(pName) && nearby.length > 0) {
        const mark = nearby[Math.floor(rng() * nearby.length)];
        ids.push(mark.id);
        beatText = `${t.name} zaps ${mark.name}’s stealth gear in ${locName} with a Color Kid pigment beam—turning ${getPronouns(mark).poss} entire outfit blinding hot-pink!`;
      } else if (/Polka-Dot Man/i.test(pName)) {
        t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 1;
        beatText = `${t.name} peels a glowing dimension polka-dot off ${p.poss} jumpsuit in ${locName}—it bursts into a dazzling mini-shield and a shower of bizarre neon sparks.`;
      } else if (/Calendar Man/i.test(pName)) {
        beatText = `${t.name} consults ${p.poss} Calendar Man almanac in ${locName}, muttering angrily that today isn’t a major holiday and scrapping an overly elaborate trap.`;
      } else if (/Arm-Fall-Off-Boy/i.test(pName)) {
        beatText = `${t.name} detaches ${p.poss} own left arm in ${locName} to scratch an unreachable spot on ${p.poss} back, deeply unsettling nearby scavengers.`;
      } else if (/Paste-Pot Pete/i.test(pName)) {
        beatText = `${t.name} tries to reload ${p.poss} Paste-Pot Pete glue gun in ${locName} and accidentally glues ${p.poss} own boot to the pavement for twenty minutes.`;
      } else if (/Frog-Man|Bouncing Boy|Kangaroo/i.test(pName)) {
        beatText = `${t.name} attempts a heroic leap across ${locName} with ${pName} and ricochets off three walls like a pinball before landing in a heap.`;
      } else if (/The Wall/i.test(pName)) {
        beatText = `${t.name} (The Wall) stands perfectly still against an alleyway in ${locName}, successfully disguising ${p.refl} as an ordinary masonry wall while rivals walk right past.`;
      } else if (/Typeface/i.test(pName)) {
        beatText = `${t.name} painstakingly sharpens a giant metallic "Q" and a bold-italic "Z" in ${locName}, muttering angrily about kerning and serif fonts.`;
      } else if (/Hypno-Hustler/i.test(pName)) {
        t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 1;
        beatText = `${t.name} drops an impromptu 1970s funk bassline in ${locName} with ${p.poss} Hypno-Hustler disco boots, baffling nearby tributes and winning amused sponsor applause.`;
      } else if (/Beak/i.test(pName)) {
        beatText = `${t.name} tries gliding off a low rooftop in ${locName} with stubby Beak feathers, drops straight into a dumpster, and stubbornly refuses to quit.`;
      } else if (/Glob Herman/i.test(pName)) {
        beatText = `${t.name}’s translucent pink bio-wax body glows eerily beside the campfire in ${locName}, startling passing scavengers into giving ${p.obj} a wide berth.`;
      } else if (/Longneck|Jazz/i.test(pName)) {
        beatText = `${t.name} quietly scouts ${locName} using ${pName}—painfully aware ${p.subj} got the short end of the mutant genetic lottery, yet staying alive through sheer hustle.`;
      } else if (/Squirrel/i.test(pName)) {
        t.hunger = Math.max(0, t.hunger - 1);
        beatText = `A loyal scurry of park squirrels brings ${t.name} scavenged acorns and berries in ${locName}—and ominously chatters toward the arena’s strongest titans.`;
        cat = 'supply';
      }

      if (beatText) {
        logs.push({
          id: makeEntryId(),
          category: cat,
          text: beatText,
          involvedIds: ids,
        });
        emitted++;
      }
    }
  }

  return logs;
}

/**
 * Event-driven Superpower Evolution & Secondary Mutation system!
 * Evolutions ONLY trigger from real logged events experienced during the phase
 * (kills, surviving combat wounds/near-death, enduring Arena Events, losing allies,
 * or pulling off underdog clashes)—never randomly out of thin air.
 */
export function tryEvolveSuperpowersForPhase(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string
): LogEntry[] {
  const mode = getSuperpowerModeForBiome(state.config.arenaThemeId ?? 'classic');
  if (!mode) return [];
  if (mode === 'dragon_rider') {
    return tryEvolveDragonBondForPhase(state, rng, makeEntryId);
  }

  const logs: LogEntry[] = [];
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && t.powerName);

  const pool = getPoolForMode(mode);

  for (const t of living) {
    const triggers = t.pendingPowerEvoEvents ?? [];
    if (triggers.length === 0) continue;
    t.pendingPowerEvoEvents = [];

    const oldLv = t.powerLevel ?? 0;
    const evoCount = t.powerEvoCount ?? 0;
    const isWhiteLantern =
      mode === 'green_lantern' && (t.lanternColor === 'White' || Boolean(t.whiteLanternAscended));
    const isBlackLantern =
      mode === 'green_lantern' &&
      (Boolean(t.isBlackLantern) ||
        t.lanternColor === 'Black' ||
        Boolean(t.hasBlackPowerBattery) ||
        Boolean(t.isBlackLanternMinion));
    const canGainSecondary =
      !t.secondaryPowerName &&
      !isWhiteLantern &&
      !isBlackLantern &&
      (mode === 'green_lantern' || pool.length > 1);
    const maxEvos = mode === 'green_lantern' ? 5 : 2;
    const canGainLevel = oldLv < 12 && evoCount < maxEvos;
    if (!canGainLevel && !canGainSecondary) continue;

    const priorityOrder: Record<string, number> = {
      underdog_clash: 5,
      ally_loss: 5,
      survived_wound: 4,
      arena_event: 3,
      kill: 1,
    };
    const bestTrigger = [...triggers].sort(
      (a, b) => (priorityOrder[b.kind] ?? 0) - (priorityOrder[a.kind] ?? 0)
    )[0];

    let odds = 0.34;
    if (mode === 'green_lantern') {
      // Graduated Lantern Power-Up Curve:
      // Low power (Lv 1–3): powers up frequently on any meaningful trigger!
      // Mid power (Lv 4–6): moderate odds on combat/event triggers.
      // High power (Lv 7+): rare and ONLY on dramatic feats (underdog clash, ally loss, arena event, or surviving a severe wound).
      if (oldLv <= 3) {
        odds =
          bestTrigger.kind === 'underdog_clash'
            ? 0.88
            : bestTrigger.kind === 'survived_wound' || bestTrigger.kind === 'ally_loss'
            ? 0.78
            : 0.68;
      } else if (oldLv <= 6) {
        odds =
          bestTrigger.kind === 'underdog_clash'
            ? 0.56
            : bestTrigger.kind === 'survived_wound' || bestTrigger.kind === 'ally_loss'
            ? 0.44
            : bestTrigger.kind === 'arena_event'
            ? 0.38
            : 0.28;
      } else {
        if (bestTrigger.kind === 'kill') {
          odds = 0; // High-power Lanterns need extraordinary feats, not routine kills
        } else if (oldLv >= 9) {
          odds = bestTrigger.kind === 'underdog_clash' ? 0.18 : 0.11;
        } else {
          odds = bestTrigger.kind === 'underdog_clash' ? 0.26 : 0.16;
        }
      }
    } else {
      if (bestTrigger.kind === 'underdog_clash') odds = 0.72;
      else if (bestTrigger.kind === 'ally_loss') odds = 0.36;
      else if (bestTrigger.kind === 'survived_wound') odds = 0.54;
      else if (bestTrigger.kind === 'arena_event') odds = 0.44;
      else if (bestTrigger.kind === 'kill') odds = 0.32;
      if (oldLv <= 4) odds += 0.16;
      else if (oldLv >= 10) odds *= 0.62;
    }
    if (odds <= 0 || rng() > odds) continue;

    const triggerClause = (() => {
      switch (bestTrigger.kind) {
        case 'arena_event':
          return `After enduring ${bestTrigger.detail}`;
        case 'survived_wound':
          return `Pushed to the edge by ${bestTrigger.detail}`;
        case 'ally_loss':
          return `Consumed by grief and rage over ${bestTrigger.detail}`;
        case 'underdog_clash':
          return `Against impossible odds after ${bestTrigger.detail}`;
        case 'kill':
        default:
          return `Surging with battle momentum after ${bestTrigger.detail}`;
      }
    })();

    const secondaryChance =
      !canGainSecondary
        ? 0
        : mode === 'green_lantern'
        ? oldLv >= 5 && (bestTrigger.kind === 'underdog_clash' || bestTrigger.kind === 'ally_loss' || bestTrigger.kind === 'arena_event')
          ? 0.08
          : 0.02
        : !canGainLevel
        ? 0.8
        : oldLv >= 10
        ? 0.68
        : bestTrigger.kind === 'arena_event' || bestTrigger.kind === 'underdog_clash' || bestTrigger.kind === 'ally_loss'
        ? 0.48
        : bestTrigger.kind === 'survived_wound'
        ? 0.42
        : 0.3;

    if (canGainSecondary && rng() < secondaryChance) {
      if (mode === 'green_lantern') {
        const LIVING_SPECTRUM_COLORS = new Set(['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet']);
        const coreRings = Object.values(LANTERN_RINGS).filter(
          (r) =>
            !r.isUnderdogRookie &&
            LIVING_SPECTRUM_COLORS.has(r.color) &&
            r.corpsName !== t.powerName &&
            r.color !== t.lanternColor
        );
        const secRing = coreRings[Math.floor(rng() * coreRings.length)];
        if (secRing) {
          t.secondaryPowerName = secRing.corpsName;
          t.secondaryPowerCategory = `${secRing.emotion} Spectrum`;
          t.secondaryPowerDescription = secRing.description;
          t.secondaryPowerMechanicId = secRing.mechanicId;
          const lvBump = oldLv <= 4 ? 2 : oldLv < 12 ? 1 : 0;
          const newLv = Math.min(12, oldLv + lvBump);
          t.powerLevel = newLv;
          const mechNote = secRing.mechanicId
            ? ` (${POWER_MECHANIC_META[secRing.mechanicId].label})`
            : '';
          t.powerEvolutions = [
            ...(t.powerEvolutions ?? []),
            `Dual-Ring Awakening: ${secRing.corpsName}${mechNote} (${bestTrigger.detail})`,
          ];
          logs.push({
            id: makeEntryId(),
            category: 'gamemaker',
            text: `DUAL-SPECTRUM AWAKENING! ${triggerClause}, a stray ${secRing.color} Power Ring streaks across Oa and locks onto ${t.name}’s other hand—dual-wielding ${secRing.corpsName}${mechNote} alongside ${t.powerName} (Power Lv ${newLv}/12)!`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      const candidates = pool.filter(
        (p) =>
          p.name !== t.powerName &&
          p.minLevel >= 3 &&
          p.mechanicId !== 'joke_mishap'
      );
      const secondaryPool = candidates.length > 0 ? candidates : pool.filter((p) => p.name !== t.powerName);
      const sec = secondaryPool[Math.floor(rng() * secondaryPool.length)];
      if (sec) {
        t.secondaryPowerName = sec.name;
        t.secondaryPowerCategory = sec.category;
        t.secondaryPowerDescription = sec.description;
        t.secondaryPowerMechanicId = sec.mechanicId;
        const lvBump = oldLv <= 4 ? 3 : oldLv < 12 ? 1 : 0;
        const newLv = Math.min(12, oldLv + lvBump);
        t.powerLevel = newLv;
        const mechNote = sec.mechanicId
          ? ` (${getPowerMechanicMetaForBiome(sec.mechanicId, state.config.arenaThemeId).label})`
          : '';
        t.powerEvolutions = [
          ...(t.powerEvolutions ?? []),
          `${mode === 'mortal_kombat' ? 'Second Discipline' : 'Secondary Power'}: ${sec.name}${mechNote} (${bestTrigger.detail})`,
        ];

        const secHeadline =
          mode === 'xmen'
            ? 'SECONDARY MUTATION!'
            : mode === 'marvel'
            ? 'DUAL-ORIGIN AWAKENING!'
            : mode === 'dc'
            ? 'METAGENE BREAKTHROUGH!'
            : mode === 'spiderman'
            ? 'BIO-MUTATION BREAKTHROUGH!'
            : mode === 'batman'
            ? 'GOTHAM UPGRADE!'
            : mode === 'mortal_kombat'
            ? 'SECOND KOMBAT DISCIPLINE!'
            : 'SECONDARY POWER AWAKENED!';

        const secVerb =
          mode === 'batman'
            ? 'masters an additional Gotham specialty'
            : mode === 'mortal_kombat'
            ? 'masters a second Outworld kombat discipline'
            : 'manifests an additional superpower';

        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: t.location,
          text: `${secHeadline} ${triggerClause}, ${t.name} ${secVerb}—gaining ${sec.name}${mechNote} alongside ${t.powerName} (Power Lv ${newLv}/12)!`,
          involvedIds: [t.id],
        });
        continue;
      }
    }

    if (!canGainLevel) continue;
    const gain =
      oldLv <= 4
        ? bestTrigger.kind === 'underdog_clash' || bestTrigger.kind === 'ally_loss'
          ? 3
          : 2
        : 1;
    const newLv = Math.min(12, oldLv + gain);
    t.powerLevel = newLv;
    t.powerEvoCount = evoCount + 1;
    const note = `Lv ${oldLv} → Lv ${newLv} (${bestTrigger.detail})`;
    t.powerEvolutions = [...(t.powerEvolutions ?? []), note];

    let text: string;
    if (mode === 'green_lantern') {
      text = `${triggerClause}, ${t.name}’s ${t.powerName} blazes with blinding emotional resonance, surging from Level ${oldLv} to Power Level ${newLv}/12!`;
    } else if (mode === 'elemental') {
      text = `${triggerClause}, ${t.name} achieves a bending breakthrough in ${t.powerName}, ascending from Level ${oldLv} to Power Level ${newLv}/12!`;
    } else if (oldLv <= 2) {
      text = `${triggerClause}, ${t.name}’s underestimated ${t.powerName} undergoes a shock upgrade—surging from Level ${oldLv} to Power Level ${newLv}/12!`;
    } else {
      text = `${triggerClause}, ${t.name} pushes past ${getPronouns(t).poss} limits, evolving ${t.powerName} from Level ${oldLv} to Power Level ${newLv}/12!`;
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
// 2. ARCTIC HORROR STATION ("THE THING") ASSIMILATION & PARANOIA MECHANIC
// ============================================================================

export function isUnexposedThing(t: TributeState | null | undefined): boolean {
  return Boolean(
    t &&
      t.alive &&
      t.isAssimilatedThing &&
      t.isInfiltratorThing &&
      !t.thingExposed &&
      !t.thingUntracked
  );
}

export function isExposedThing(t: TributeState | null | undefined): boolean {
  return Boolean(t && t.isAssimilatedThing && t.thingExposed);
}

export function isSoloUnexposedThing(t: TributeState | null | undefined): boolean {
  return isUnexposedThing(t) && !t?.teamId;
}

export function areArcticBloodTestsUnlocked(state: EngineState): boolean {
  if (state.config.arcticBloodTestLedgerEnabled === false) return false;
  const initialCount = Math.max(2, state.tributeOrder.length);
  const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
  return livingCount <= Math.ceil(initialCount / 2);
}

export function getTributeThingHunterBonus(t?: TributeState | null): number {
  if (!t || t.isAssimilatedThing) return 0;
  const exposed = t.arcticThingsExposedCount ?? 0;
  const killed = t.arcticThingsKilledCount ?? 0;
  if (exposed <= 0 && killed <= 0) return 0;
  const effectiveExp = exposed + killed * 0.28;
  // Meaningful progression: 1 -> +0.18, 2 -> +0.36, 3 -> +0.59, 4 -> +0.82, 5+ -> +1.00
  return Math.min(1.00, effectiveExp * 0.18 + (effectiveExp >= 3 ? (effectiveExp - 2) * 0.05 : 0));
}

/**
 * Combat edge earned by human survivors who expose and kill Things in Outpost 31.
 * Improves their combat effectiveness against BOTH exposed/escaped Things AND living tributes!
 */
export function getArcticVeteranCombatBonus(t?: TributeState | null): {
  vsTributes: number;
  vsThings: number;
} {
  if (!t || t.isAssimilatedThing) return { vsTributes: 0, vsThings: 0 };
  const exposed = t.arcticThingsExposedCount ?? 0;
  const killed = t.arcticThingsKilledCount ?? 0;
  if (exposed <= 0 && killed <= 0) return { vsTributes: 0, vsThings: 0 };
  const vsTributes = Math.round(Math.min(2.6, exposed * 0.28 + killed * 0.42) * 100) / 100;
  const vsThings = Math.round(Math.min(4.2, exposed * 0.45 + killed * 0.68) * 100) / 100;
  return { vsTributes, vsThings };
}

/**
 * Returns true when in Outpost 31 (arctic_station) there are exactly 2 living tributes remaining
 * and BOTH are human (classic MacReady & Childs snow standoff where neither wants to fight).
 */
export function isArcticFinalTwoHumans(
  state: EngineState,
  partyA?: TributeState[],
  partyB?: TributeState[]
): boolean {
  if (state.config.arenaThemeId !== 'arctic_station') return false;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  if (living.length !== 2) return false;
  if (living[0].isAssimilatedThing || living[1].isAssimilatedThing) return false;
  if (partyA && partyB) {
    if (partyA.length !== 1 || partyB.length !== 1) return false;
    const ids = new Set([living[0].id, living[1].id]);
    return ids.has(partyA[0].id) && ids.has(partyB[0].id) && partyA[0].id !== partyB[0].id;
  }
  return true;
}

export function getArcticThingShare(state: EngineState): {
  livingInfiltrators: number;
  roamingExposed: number;
  totalLivingThings: number;
  totalLivingPool: number;
  thingShare: number;
} {
  const { systems } = ensureArcticSystems(state);
  const allLiving = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  const livingInfiltrators = allLiving.filter((t) => t.isAssimilatedThing).length;
  const roamingExposed = systems.escapedThings.length;
  const totalLivingThings = livingInfiltrators + roamingExposed;
  const totalLivingPool = Math.max(1, allLiving.length + roamingExposed);
  const thingShare = totalLivingThings / totalLivingPool;
  return {
    livingInfiltrators,
    roamingExposed,
    totalLivingThings,
    totalLivingPool,
    thingShare,
  };
}

/**
 * Dynamic Thing exposure scaling:
 * Driven primarily by the PERCENTAGE of remaining tributes that are Things (not just raw count),
 * plus a mild raw-count factor and the individual exposer's accumulated Thing-hunting experience!
 */
export function getArcticThingExposureMultiplier(
  state: EngineState,
  exposer?: TributeState | null
): number {
  const { totalLivingThings, thingShare } = getArcticThingShare(state);

  // Percentage-first curve:
  // 2% Things -> ~0.17x; 15% Things -> ~0.33x; 30% Things -> ~0.51x; 50% Things -> ~1.05x; 71% (5/7) -> ~1.72x
  const shareCurve =
    0.15 +
    thingShare * 1.20 +
    (thingShare > 0.35 ? (thingShare - 0.35) * 2.00 : 0);
  const mildCountBoost = Math.min(0.15, totalLivingThings * 0.007);
  const hunterBonus = getTributeThingHunterBonus(exposer);
  return Math.max(0.17, Math.min(2.80, shareCurve + mildCountBoost + hunterBonus));
}

export function getDirectedArcticSuspicion(
  accuser: TributeState,
  target: TributeState
): number {
  const direct = target.arcticSuspicionBy?.[accuser.id] ?? 0;
  const globalSusp = target.arcticSuspicion ?? 0;
  const soloFactor = (target.arcticSoloActions ?? 0) * 0.85;
  return direct * 1.55 + globalSusp * 0.65 + soloFactor;
}

export function addArcticSuspicion(
  accuser: TributeState,
  target: TributeState,
  amount: number
): void {
  if (!accuser || !target || accuser.id === target.id || amount <= 0) return;
  if (!target.arcticSuspicionBy) target.arcticSuspicionBy = {};
  target.arcticSuspicionBy[accuser.id] = Math.min(
    12,
    (target.arcticSuspicionBy[accuser.id] ?? 0) + amount
  );
  target.arcticSuspicion = Math.min(
    20,
    (target.arcticSuspicion ?? 0) + Math.max(1, Math.round(amount * 0.7))
  );
}

export function addStationSuspicion(
  state: EngineState,
  target: TributeState,
  amount: number,
  options?: { sameSectorOnly?: boolean; teamIdOnly?: string | null; excludeIds?: string[] }
): void {
  if (!target || amount <= 0) return;
  const exclude = new Set(options?.excludeIds ?? []);
  target.arcticSuspicion = Math.min(20, (target.arcticSuspicion ?? 0) + amount);
  if (!target.arcticSuspicionBy) target.arcticSuspicionBy = {};
  for (const id of state.tributeOrder) {
    const o = state.tributes[id];
    if (!o || !o.alive || o.id === target.id || exclude.has(o.id)) continue;
    if (options?.sameSectorOnly && o.location !== target.location) continue;
    if (options?.teamIdOnly && o.teamId !== options.teamIdOnly) continue;
    target.arcticSuspicionBy[o.id] = Math.min(
      12,
      (target.arcticSuspicionBy[o.id] ?? 0) + Math.max(1, Math.round(amount * 0.75))
    );
  }
}

/**
 * Records a suspicion accusation in Outpost 31:
 * raises the accuser's suspicion of the target AND immediately makes the target
 * suspicious of the accuser ("Why are you pointing fingers at me?!").
 */
export function recordArcticAccusation(
  state: EngineState,
  accuser: TributeState,
  target: TributeState,
  amount = 2
): void {
  const { stats } = ensureArcticSystems(state);
  stats.accusationsMade = (stats.accusationsMade ?? 0) + 1;
  addArcticSuspicion(accuser, target, amount);
  // Mutual suspicion: being accused makes the accused strongly suspicious of their accuser!
  addArcticSuspicion(target, accuser, Math.max(2, amount));
}

/**
 * Clears all Outpost 31 suspicion on a human tribute who successfully exposed a real Thing!
 */
export function clearArcticSuspicionOnExposer(
  state: EngineState,
  exposer: TributeState
): void {
  if (!exposer || !exposer.alive || exposer.isAssimilatedThing) return;
  const hadSuspicion =
    (exposer.arcticSuspicion ?? 0) > 0 ||
    Object.keys(exposer.arcticSuspicionBy ?? {}).length > 0;
  exposer.arcticSuspicion = 0;
  exposer.arcticSuspicionBy = {};
  exposer.arcticSoloActions = 0;
  exposer.arcticQuarantinedPhases = 0;
  exposer.arcticClearedUntilDay = Math.max(
    exposer.arcticClearedUntilDay ?? 0,
    state.dayNumber + 3
  );
  if (state.arcticStationSystems?.evidenceClues) {
    state.arcticStationSystems.evidenceClues =
      state.arcticStationSystems.evidenceClues.filter(
        (c) => c.suspectId !== exposer.id
      );
  }
  if (hadSuspicion && state.arcticStats) {
    state.arcticStats.suspicionClears = (state.arcticStats.suspicionClears ?? 0) + 1;
  }
}

export function getEffectiveTeamSizeCap(state: EngineState): number {
  if (state.config.arenaThemeId === 'arctic_station') {
    return 9999;
  }
  return state.config.teamSizeCap;
}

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

function ensureArcticSystems(state: EngineState): {
  stats: NonNullable<EngineState['arcticStats']>;
  systems: NonNullable<EngineState['arcticStationSystems']>;
} {
  if (!state.arcticStats) {
    state.arcticStats = {
      exposedThingsSlain: 0,
      exposedThingsEscaped: 0,
      totalAssimilated: 0,
      bloodTestsRun: 0,
      sabotagesCommitted: 0,
      quarantinesEnacted: 0,
      cluesDiscovered: 0,
      escapedThingAmbushes: 0,
      escapedThingsKilledLater: 0,
      accusationsMade: 0,
      confrontationsTriggered: 0,
      paranoiaBetrayalsOnThings: 0,
      paranoiaBetrayalsOnHumans: 0,
      suspicionClears: 0,
      blackoutsTriggered: 0,
    };
  } else {
    state.arcticStats.sabotagesCommitted ??= 0;
    state.arcticStats.quarantinesEnacted ??= 0;
    state.arcticStats.cluesDiscovered ??= 0;
    state.arcticStats.escapedThingAmbushes ??= 0;
    state.arcticStats.escapedThingsKilledLater ??= 0;
    state.arcticStats.accusationsMade ??= 0;
    state.arcticStats.confrontationsTriggered ??= 0;
    state.arcticStats.paranoiaBetrayalsOnThings ??= 0;
    state.arcticStats.paranoiaBetrayalsOnHumans ??= 0;
    state.arcticStats.suspicionClears ??= 0;
    state.arcticStats.blackoutsTriggered ??= 0;
  }
  if (!state.arcticStationSystems) {
    state.arcticStationSystems = {
      generatorFuel: 100,
      generatorSabotaged: false,
      generatorSabotageStacks: 0,
      bloodBankIntact: true,
      commsIntact: true,
      lastBloodTestDayByTeam: {},
      unheatedSectors: [],
      evidenceClues: [],
      escapedThings: [],
    };
  } else {
    state.arcticStationSystems.generatorSabotaged ??= false;
    state.arcticStationSystems.generatorSabotageStacks ??= 0;
    state.arcticStationSystems.lastBloodTestDayByTeam ??= {};
  }
  return { stats: state.arcticStats, systems: state.arcticStationSystems };
}

export function isArcticClearedHuman(t: TributeState, dayNumber: number): boolean {
  return Boolean(
    t.alive &&
      !t.isAssimilatedThing &&
      t.arcticClearedUntilDay !== undefined &&
      t.arcticClearedUntilDay >= dayNumber
  );
}

/**
 * Initializes the Arctic Horror Station "Thing" ecosystem:
 * seeds covert Patient Zero infiltrator(s) who operate as normal living tributes
 * while unexposed (tracked with a permanent magenta glow on the Live Arena Map)
 * and initializes Outpost 31 station subsystems.
 */
export function initArcticThingIfNeeded(
  state: EngineState,
  rng: () => number = Math.random
): void {
  if (state.config.arenaThemeId !== 'arctic_station') return;
  const { stats } = ensureArcticSystems(state);
  if (state.arcticThingInitialized) return;
  state.arcticThingInitialized = true;

  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && !t.isAssimilatedThing);
  if (living.length < 3) return;

  const patientZeroScenarios = [
    'was secretly assimilated in the kennel dog-pen after a stray sled dog broke loose',
    'was quietly assimilated in the darkroom wet lab while examining a thawing ice-core specimen',
    'was ambushed and assimilated alone in the sub-level generator corridor during a routine power check',
    'was assimilated outside in the whiteout while unloading a distressed supply helicopter',
    'was replaced in the frozen radio shack while inspecting a dead Norwegian distress beacon',
    'was silently assimilated in the medical cryo-vault when a thawed tissue sample ruptured',
  ];
  const scenarioPool = [...patientZeroScenarios];

  const cfgThingCount = state.config.arcticStartingThingCount ?? 'random';
  const targetCount =
    cfgThingCount === '1'
      ? 1
      : cfgThingCount === '2'
      ? Math.min(2, Math.max(1, living.length - 1))
      : cfgThingCount === '3'
      ? Math.min(3, Math.max(1, living.length - 1))
      : living.length >= 80
      ? 5
      : living.length >= 48
      ? 4
      : living.length >= 16
      ? 2
      : 1;
  const pool = [...living];
  for (let i = 0; i < targetCount && pool.length > 0; i++) {
    const pickIdx = Math.floor(rng() * pool.length);
    const patientZero = pool.splice(pickIdx, 1)[0];
    if (!patientZero) break;
    const scIdx = scenarioPool.length > 0 ? Math.floor(rng() * scenarioPool.length) : 0;
    const howText =
      scenarioPool.length > 0
        ? scenarioPool.splice(scIdx, 1)[0]
        : 'infiltrated Outpost 31 before lockdown as Patient Zero';
    patientZero.isAssimilatedThing = true;
    patientZero.isInfiltratorThing = true;
    patientZero.thingRevealed = true;
    patientZero.thingExposed = false;
    patientZero.thingUntracked = false;
    patientZero.thingIsPatientZero = true;
    patientZero.thingAssimilatedWhen = 'Pre-Game (Patient Zero)';
    patientZero.thingAssimilatedHow = howText;
    patientZero.thingAssimilatedByName = null;
    patientZero.thingAssimilationCount = 0;
    patientZero.thingKillsCount = 0;
    patientZero.arcticSuspicion = 0;
    patientZero.arcticSuspicionBy = {};
    patientZero.arcticSoloActions = 0;
    state.arcticOutbreakOccurred = true;
    stats.totalAssimilated += 1;
  }
}

export function buildArcticStationSummary(
  state: EngineState
): SimulationPage['arcticStationSummary'] | undefined {
  if (state.config.arenaThemeId !== 'arctic_station') return undefined;
  const { stats, systems } = ensureArcticSystems(state);
  const allThings = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.isAssimilatedThing);
  const survivingThings = allThings.filter((t) => t.alive);
  const livingHumansCount = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && !t.isAssimilatedThing).length;
  const thingsWon = survivingThings.length > 0 && livingHumansCount === 0;

  const thingDossiers = allThings.map((t) => {
    const finalStatus: NonNullable<TributeState['thingFinalStatus']> = t.alive
      ? thingsWon
        ? 'won'
        : 'alive_unexposed'
      : t.thingUntracked
      ? 'escaped'
      : t.thingExposed
      ? 'slain'
      : 'died_unexposed';
    return {
      id: t.id,
      name: t.name,
      district: t.district,
      isPatientZero: Boolean(t.thingIsPatientZero),
      assimilatedWhen: t.thingAssimilatedWhen ?? 'Pre-Game (Patient Zero)',
      assimilatedHow: t.thingAssimilatedHow ?? 'Assimilated inside Outpost 31',
      assimilatedByName: t.thingAssimilatedByName ?? null,
      assimilations: t.thingAssimilationCount ?? 0,
      kills: t.thingKillsCount ?? 0,
      exposed: Boolean(t.thingExposed),
      exposedWhen: t.thingExposedWhen ?? null,
      exposedHow: t.thingExposedHow ?? null,
      finalStatus,
    };
  });

  return {
    survivingThingNames: survivingThings.map((t) => t.name),
    exposedThingsSlain: stats.exposedThingsSlain,
    exposedThingsEscaped: stats.exposedThingsEscaped,
    totalAssimilated: stats.totalAssimilated,
    bloodTestsRun: stats.bloodTestsRun,
    sabotagesCommitted: stats.sabotagesCommitted ?? 0,
    quarantinesEnacted: stats.quarantinesEnacted ?? 0,
    cluesDiscovered: stats.cluesDiscovered ?? 0,
    escapedThingAmbushes: stats.escapedThingAmbushes ?? 0,
    escapedThingsKilledLater: stats.escapedThingsKilledLater ?? 0,
    generatorFuelRemaining: systems.generatorFuel,
    bloodBankIntact: systems.bloodBankIntact,
    commsIntact: systems.commsIntact,
    powerOutage: Boolean(state.arcticPowerOutage || state.finalEventOccurred),
    thingDossiers,
  };
}

export interface ArcticThingPhaseCallbacks {
  killAndRecord: (
    victim: TributeState,
    cause: string,
    killer: TributeState | null,
    phaseLabel: string,
    targetLogs: LogEntry[]
  ) => void;
  untrackExposedThing: (
    thing: TributeState,
    reason: string,
    phaseLabel: string
  ) => void;
  joinTeam: (
    soloThing: TributeState,
    targetParty: TributeState[],
    phaseLabel: string,
    reason: string
  ) => boolean;
  removeFromTeam: (
    tribute: TributeState,
    phaseLabel: string,
    reason: string
  ) => void;
  addParanoiaGrudge?: (accuser: TributeState, target: TributeState) => void;
}

function hasFireWeapon(t: TributeState): boolean {
  return t.weaponId === 'flamethrower' || t.weaponId === 'cryo_flare_gun';
}

function hasBloodTestKit(t: TributeState): boolean {
  return Boolean(
    t.biomeCraftedItemName &&
      /blood-test|flare kit/i.test(t.biomeCraftedItemName)
  );
}

/**
 * Runs a heated-wire blood test by `tester` on `target` (used by both routine INT tests,
 * evidence-triggered group test sessions, and quarantine release checks).
 */
function runHeatedWireBloodTest(
  state: EngineState,
  tester: TributeState,
  target: TributeState,
  witnesses: TributeState[],
  phaseLabel: string,
  rng: () => number,
  makeEntryId: () => string,
  callbacks: ArcticThingPhaseCallbacks,
  logs: LogEntry[],
  detectBonus = 0,
  fromQuarantine = false
): 'exposed' | 'cleared' | 'false_accusation' | 'missed_thing' {
  // Hard safety guard: blood tests are NEVER allowed until half of initial tributes remain
  if (!areArcticBloodTestsUnlocked(state)) return 'missed_thing';

  const { stats, systems } = ensureArcticSystems(state);
  stats.bloodTestsRun += 1;
  tester.arcticBloodTestsConducted = (tester.arcticBloodTestsConducted ?? 0) + 1;
  const bloodBankPenalty = systems.bloodBankIntact ? 0 : 0.20;
  const priorTests = Math.max(0, (tester.arcticBloodTestsConducted ?? 1) - 1);
  const hunterBonus = getTributeThingHunterBonus(tester);

  if (isUnexposedThing(target)) {
    const exposureMult = getArcticThingExposureMultiplier(state, tester);
    const rawDetect =
      0.16 +
      Math.max(0, tester.int) * 0.05 +
      (hasBloodTestKit(tester) ? 0.09 : 0) +
      Math.min(0.12, priorTests * 0.04) +
      detectBonus -
      bloodBankPenalty;
    const detectChance = Math.max(0.08, Math.min(0.86, rawDetect * exposureMult));
    if (rng() < detectChance) {
      const exposers = [tester, ...witnesses.slice(0, 3)];
      const triggerDesc = fromQuarantine
        ? `${tester.name} presses a red-hot copper wire into quarantined captive ${target.name}'s blood sample—and the petri dish shrieks and leaps onto the floor as ${target.name} snaps the restraints!`
        : `${tester.name} presses a red-hot copper wire into ${target.name}'s blood sample—and the petri dish shrieks and leaps onto the floor!`;
      target.arcticQuarantinedPhases = 0;
      resolveExposedThingFight(
        state,
        target,
        exposers,
        triggerDesc,
        phaseLabel,
        rng,
        makeEntryId,
        callbacks,
        logs,
        fromQuarantine
          ? `Exposed by ${tester.name}'s quarantine blood test`
          : `Exposed by ${tester.name}'s heated-wire blood test`
      );
      return 'exposed';
    } else {
      target.arcticSuspicion = (target.arcticSuspicion ?? 0) + 2;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: tester.location,
        text: systems.bloodBankIntact
          ? `Suspicious of ${target.name}, ${tester.name} insists on a heated-wire blood test—but the freezing draft cools the copper wire too fast, and ${target.name} slips past undetected.`
          : `With Outpost 31's blood bank sabotaged, ${tester.name}'s improvised blood test on ${target.name} misfires in the freezing draft—allowing ${target.name} to slip past undetected.`,
        involvedIds: [tester.id, target.id],
        assimilatedIds: [target.id],
      });
      return 'missed_thing';
    }
  } else {
    const expReduction = Math.min(0.18, hunterBonus * 0.09 + priorTests * 0.03);
    const falseAccusationChance = Math.max(
      0.03,
      (tester.int <= 1 ? 0.26 : tester.int === 2 ? 0.16 : 0.09) +
        (systems.bloodBankIntact ? 0 : 0.10) -
        expReduction
    );
    if (rng() < falseAccusationChance) {
      callbacks.addParanoiaGrudge?.(tester, target);
      recordArcticAccusation(state, tester, target, 2);
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: tester.location,
        text: `Gripped by polar paranoia${systems.bloodBankIntact ? '' : ' and degraded blood-test gear'}, ${tester.name} botches a blood test on ${target.name} and accuses the terrified human of being a Thing—shattering trust and leaving ${target.name} fiercely suspicious of ${tester.name} in return!`,
        involvedIds: [tester.id, target.id],
      });
      return 'false_accusation';
    } else {
      target.arcticClearedUntilDay = state.dayNumber + 2;
      target.arcticSuspicion = Math.max(0, (target.arcticSuspicion ?? 0) - 3);
      if (target.arcticSuspicionBy) delete target.arcticSuspicionBy[tester.id];
      if (fromQuarantine) {
        target.arcticQuarantinedPhases = 0;
      }
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: tester.location,
        text: fromQuarantine
          ? `${tester.name} tests quarantined captive ${target.name}'s blood with a red-hot copper wire—it hisses normally! Untied and logged as Verified Human for the next 2 days, ${target.name} rejoins the group.`
          : `${tester.name} heats a copper wire and tests ${target.name}'s blood sample—it hisses normally without reacting, logging ${target.name} as Verified Human for the next 2 days.`,
        involvedIds: [tester.id, target.id],
      });
      return 'cleared';
    }
  }
}

/**
 * Resolves the immediate monster fight when a Thing is exposed (caught mid-assimilation,
 * detected by an INT blood test, bursting out of quarantine restraints, or killed by another tribute).
 * - If humans incinerate/kill it, it dies normally.
 * - If the Thing wins or breaks away, it stops being tracked as a tribute (`untrackExposedThing`) AND
 *   is added to `systems.escapedThings` as a wandering environmental horror hazard.
 */
export function resolveExposedThingFight(
  state: EngineState,
  thing: TributeState,
  exposers: TributeState[],
  triggerDesc: string,
  phaseLabel: string,
  rng: () => number,
  makeEntryId: () => string,
  callbacks: ArcticThingPhaseCallbacks,
  logs: LogEntry[],
  exposedHowSummary?: string,
  options?: { allLivingUnite?: boolean; preventEscape?: boolean }
): void {
  const loc = thing.location;
  const { stats, systems } = ensureArcticSystems(state);
  const allLivingUnite = Boolean(options?.allLivingUnite || state.finalEventOccurred);
  const preventEscape = Boolean(options?.preventEscape || state.finalEventOccurred);

  // Permanently expose the Thing (never reverts to disguise), record dossier metadata, and strip it out of its team/quarantine
  thing.isInfiltratorThing = false;
  thing.thingExposed = true;
  if (!thing.thingExposedWhen) thing.thingExposedWhen = phaseLabel;
  if (!thing.thingExposedHow) {
    thing.thingExposedHow = exposedHowSummary ?? 'Exposed in Outpost 31';
  }
  thing.arcticQuarantinedPhases = 0;
  if (thing.teamId) {
    callbacks.removeFromTeam(thing, phaseLabel, 'exposed as a Thing');
  }

  // Gather living human fighters: during Final Event ALL living humans pause everything and unite;
  // during regular phases cap immediate skirmish to 4 witnesses so giant alliances don't dogpile.
  const fighterSet = new Map<string, TributeState>();
  const fighterPool = allLivingUnite
    ? [
        ...exposers,
        ...state.tributeOrder
          .map((id) => state.tributes[id])
          .filter(
            (t) =>
              t &&
              t.alive &&
              !t.isAssimilatedThing &&
              t.id !== thing.id &&
              (t.arcticQuarantinedPhases ?? 0) <= 0
          ),
      ]
    : exposers;
  const maxFighters = allLivingUnite ? 999 : 4;
  for (const e of fighterPool) {
    if (e && e.alive && !isUnexposedThing(e) && !e.isAssimilatedThing && e.id !== thing.id && (e.arcticQuarantinedPhases ?? 0) <= 0) {
      fighterSet.set(e.id, e);
      if (fighterSet.size >= maxFighters) break;
    }
  }
  const fighters = Array.from(fighterSet.values());
  const locLabel = getArenaTheme('arctic_station').locationLabels[loc];

  // Clear ALL Outpost 31 suspicion on every human who successfully exposed this real Thing,
  // and award Thing-hunting experience to the lead exposer who unmasked it!
  const clearedNames: string[] = [];
  const leadExposerId = exposers.find(
    (e) => e && e.alive && !e.isAssimilatedThing && e.id !== thing.id
  )?.id;
  for (const f of fighters) {
    if (!f.isAssimilatedThing) {
      const hadSusp = (f.arcticSuspicion ?? 0) > 0 || Object.keys(f.arcticSuspicionBy ?? {}).length > 0;
      clearArcticSuspicionOnExposer(state, f);
      if (hadSusp) clearedNames.push(f.name);
      if (leadExposerId && f.id === leadExposerId) {
        f.arcticThingsExposedCount = (f.arcticThingsExposedCount ?? 0) + 1;
      }
    }
  }

  // Any unexposed Things present in the same sector (or at Cornucopia during Final Event) who hang back
  // and refuse to fight the exposed Thing immediately become a major source of suspicion!
  const nonParticipatingUnexposed = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter(
      (t) =>
        t &&
        t.alive &&
        t.id !== thing.id &&
        isUnexposedThing(t) &&
        (allLivingUnite || t.location === loc) &&
        (t.arcticQuarantinedPhases ?? 0) <= 0
    );
  if (fighters.length > 0 && nonParticipatingUnexposed.length > 0) {
    const bystanders = nonParticipatingUnexposed.slice(0, allLivingUnite ? 6 : 3);
    for (const uThing of bystanders) {
      uThing.arcticSoloActions = (uThing.arcticSoloActions ?? 0) + 1;
      for (const h of fighters) {
        addArcticSuspicion(h, uThing, allLivingUnite ? 4 : 3);
      }
      addStationSuspicion(state, uThing, allLivingUnite ? 3 : 2, {
        sameSectorOnly: !allLivingUnite,
        excludeIds: nonParticipatingUnexposed.map((x) => x.id),
      });
    }
    const bystanderNames =
      bystanders.length === 1
        ? bystanders[0].name
        : bystanders.length === 2
        ? `${bystanders[0].name} and ${bystanders[1].name}`
        : `${bystanders.slice(0, -1).map((b) => b.name).join(', ')}, and ${bystanders[bystanders.length - 1].name}`;
    logs.push({
      id: makeEntryId(),
      category: 'social',
      locationId: loc,
      text: `SUSPICIOUS HESITATION! While living survivors rally to fight the exposed ${thing.name}-Thing in ${locLabel}, ${bystanderNames} notably ${bystanders.length === 1 ? 'hangs' : 'hang'} back and ${bystanders.length === 1 ? 'refuses' : 'refuse'} to join the attack—drawing intense suspicion from everyone watching!`,
      involvedIds: [...bystanders.map((b) => b.id), ...fighters.slice(0, 4).map((f) => f.id)],
      assimilatedIds: bystanders.map((b) => b.id),
    });
  }

  if (fighters.length === 0) {
    thing.thingFinalStatus = 'escaped';
    callbacks.untrackExposedThing(
      thing,
      'Exposed as a Thing and vanished into the polar dark (no longer tracked)',
      phaseLabel
    );
    stats.exposedThingsEscaped += 1;
    systems.escapedThings.push({
      id: thing.id,
      name: thing.name,
      location: loc,
      hp: 16,
      kills: 0,
    });
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: loc,
      text: `${triggerDesc} Exposed in ${locLabel}, the monstrous ${thing.name}-Thing erupts into whipping tendrils and vanishes into the freezing storm—permanently stripped of its human disguise and now prowling the outer vents.`,
      involvedIds: [thing.id],
      assimilatedIds: [thing.id],
    });
    return;
  }

  const fighterNames =
    fighters.length <= 5
      ? fighters.map((f) => f.name).join(', ')
      : `${fighters.slice(0, 4).map((f) => f.name).join(', ')} and ${fighters.length - 4} other living survivors`;
  const clearedClause =
    clearedNames.length > 0 && clearedNames.length <= 4
      ? ` Having exposed a real Thing, all suspicion against ${clearedNames.join(' and ')} immediately clears!`
      : '';
  logs.push({
    id: makeEntryId(),
    category: 'combat',
    locationId: loc,
    text: allLivingUnite
      ? `THING EXPOSED! ${triggerDesc} Permanently shedding its disguise in ${locLabel}, the ${thing.name}-Thing splits into a shrieking mass of barbed tendrils and bone-jaws—every living human (${fighterNames}) immediately pauses turning on one another and unites to destroy it!${clearedClause}`
      : `THING EXPOSED! ${triggerDesc} Permanently shedding its disguise in ${locLabel}, the ${thing.name}-Thing splits into a shrieking mass of barbed tendrils and bone-jaws—forcing ${fighterNames} into a desperate fight!${clearedClause}`,
    involvedIds: [thing.id, ...fighters.map((f) => f.id)],
    assimilatedIds: [thing.id],
  });

  // Exposed Thing combat: NO weapon/armor benefits for the Thing; significant combat disadvantage
  // so living tributes are clearly favored to bring it down, while the Thing still has a lethal threat!
  let thingHp = 13.0 + Math.max(0, thing.str) * 0.8 + Math.min(3.5, fighters.length * 1.0);
  let aliveFighters = fighters.filter((f) => f.alive);
  let burstAwayEscaped = false;

  const exposedAttackPhrases = [
    (tName: string, poss: string) =>
      `whips barbed flesh-tendrils out of its ruptured chest, wrapping around ${tName} and tearing straight through ${poss} throat`,
    (tName: string) =>
      `splits its ribcage open like tooth-lined jaws and clamps violently around ${tName}`,
    (tName: string) =>
      `unhinges its skull and sprays blistering corrosive bile across ${tName}, overwhelming ${tName} in a heartbeat`,
    (tName: string) =>
      `drives twin bone-blades erupted from its elongated forearms through ${tName}`,
  ];

  const maxRounds = preventEscape ? 14 : 5;
  for (let round = 1; round <= maxRounds && thingHp > 0 && aliveFighters.length > 0; round++) {
    const anyFireWeapon = aliveFighters.some(hasFireWeapon);
    let humanDamage = 0;
    let topContributor: TributeState = aliveFighters[0];
    let topScore = -1;
    for (const h of aliveFighters) {
      const fireBonus = hasFireWeapon(h) ? 10.5 : hasBloodTestKit(h) ? 3.5 : 0;
      const weaponBonus = h.weaponId && h.weaponId !== 'fists' ? 4.2 : 0.8;
      const vetBonus = getArcticVeteranCombatBonus(h).vsThings * 0.75;
      const rawContrib =
        Math.max(2.4, h.str + 2.4) +
        Math.max(0, h.dex) * 0.75 +
        weaponBonus +
        fireBonus +
        vetBonus +
        rng() * 3.8;
      const contrib = anyFireWeapon ? rawContrib : rawContrib * 0.88;
      humanDamage += contrib;
      if (contrib > topScore) {
        topScore = contrib;
        topContributor = h;
      }
    }
    thingHp -= humanDamage;

    if (thingHp <= 0) {
      stats.exposedThingsSlain += 1;
      thing.thingFinalStatus = 'slain';
      if (!topContributor.isAssimilatedThing) {
        topContributor.arcticThingsKilledCount = (topContributor.arcticThingsKilledCount ?? 0) + 1;
        topContributor.randomEnemyKills = (topContributor.randomEnemyKills ?? 0) + 1;
        if (!topContributor.randomEnemyKillsByType) topContributor.randomEnemyKillsByType = {};
        topContributor.randomEnemyKillsByType['The Thing'] =
          (topContributor.randomEnemyKillsByType['The Thing'] ?? 0) + 1;
      }
      if (aliveFighters.length === 2) {
        for (const f of aliveFighters) {
          if (f.id !== topContributor.id && !f.isAssimilatedThing) {
            f.arcticThingsKilledCount = (f.arcticThingsKilledCount ?? 0) + 1;
            f.randomEnemyKills = (f.randomEnemyKills ?? 0) + 1;
            if (!f.randomEnemyKillsByType) f.randomEnemyKillsByType = {};
            f.randomEnemyKillsByType['The Thing'] =
              (f.randomEnemyKillsByType['The Thing'] ?? 0) + 1;
          }
        }
      }
      const slayerNames = aliveFighters.map((f) => f.name).join(' and ');
      const killVerb = anyFireWeapon
        ? 'torches the shrieking organism to ash with blazing fuel'
        : 'hacks apart and scorches the writhing organism with improvised fuel until it stops moving';
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: loc,
        text: `${slayerNames} ${aliveFighters.length === 1 ? killVerb : killVerb.replace('torches', 'torch').replace('hacks apart and scorches', 'hack apart and scorch')}—permanently destroying the exposed ${thing.name}-Thing!`,
        involvedIds: [...aliveFighters.map((f) => f.id), thing.id],
        diedIds: [thing.id],
        assimilatedIds: [thing.id],
      });
      callbacks.killAndRecord(
        thing,
        `exposed as a Thing and incinerated by ${topContributor.name}`,
        topContributor,
        phaseLabel,
        logs
      );
      return;
    }

    // Exposed Thing fights at a significant disadvantage: humans dodge/fend off most strikes,
    // but an isolated or unlucky human can still be killed/assimilated!
    const target = aliveFighters[Math.floor(rng() * aliveFighters.length)];
    const dodgeScore =
      target.dex * 1.05 +
      target.str * 0.68 +
      (target.weaponId && target.weaponId !== 'fists' ? 1.8 : 0) +
      (hasFireWeapon(target) ? 3.2 : 0) +
      getArcticVeteranCombatBonus(target).vsThings * 0.65 +
      rng() * 6.2;
    const monsterPower = 5.9 + rng() * 4.0;
    if (monsterPower > dodgeScore) {
      const tp = getPronouns(target);
      const attackPhrase =
        exposedAttackPhrases[Math.floor(rng() * exposedAttackPhrases.length)](
          target.name,
          tp.poss
        );
      thing.thingKillsCount = (thing.thingKillsCount ?? 0) + 1;
      // Exposed Thing kill assimilates the victim; if other survivors witness it, the newly assimilated Thing is immediately & permanently exposed!
      const remainingWitnesses = aliveFighters.filter((f) => f.alive && f.id !== target.id);
      target.isAssimilatedThing = true;
      target.thingRevealed = true;
      target.thingIsPatientZero = false;
      target.thingAssimilatedWhen = phaseLabel;
      target.thingAssimilatedByName = thing.name;
      target.thingAssimilatedHow = `Killed and assimilated in combat by the exposed ${thing.name}-Thing in ${locLabel}`;
      target.thingAssimilationCount = 0;
      target.thingKillsCount = 0;
      target.arcticQuarantinedPhases = 0;
      thing.thingAssimilationCount = (thing.thingAssimilationCount ?? 0) + 1;
      stats.totalAssimilated += 1;

      if (remainingWitnesses.length > 0) {
        target.isInfiltratorThing = false;
        target.thingExposed = true;
        target.thingExposedWhen = phaseLabel;
        target.thingExposedHow = `Witnessed being assimilated by the exposed ${thing.name}-Thing`;
        target.thingFinalStatus = 'escaped';
        if (target.teamId) {
          callbacks.removeFromTeam(target, phaseLabel, 'assimilated in front of witnesses');
        }
        stats.exposedThingsEscaped += 1;
        systems.escapedThings.push({
          id: target.id,
          name: target.name,
          location: loc,
          hp: 12,
          kills: 0,
        });
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: loc,
          text: `HORRIFIC ASSIMILATION! The exposed ${thing.name}-Thing ${attackPhrase} right in front of ${remainingWitnesses.map((w) => w.name).join(' and ')}—rapidly assimilating ${tp.obj}! Permanently exposed by the witnesses, the newly mutated ${target.name}-Thing tears into the dark vents!`,
          involvedIds: [thing.id, target.id, ...remainingWitnesses.map((w) => w.id)],
          assimilatedIds: [thing.id, target.id],
        });
        callbacks.untrackExposedThing(
          target,
          `Assimilated in front of witnesses by ${thing.name}-Thing — fled exposed into the dark`,
          phaseLabel
        );
      } else {
        target.isInfiltratorThing = true;
        target.thingExposed = false;
        target.thingUntracked = false;
        target.arcticSuspicion = 2;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: loc,
          text: `UNWITNESSED ASSIMILATION! With no other humans left watching in ${locLabel}, the exposed ${thing.name}-Thing ${attackPhrase} and assimilates ${tp.obj}—leaving a newly imitated ${target.name}-Thing to walk back among the survivors!`,
          involvedIds: [thing.id, target.id],
          assimilatedIds: [thing.id, target.id],
        });
      }
      aliveFighters = aliveFighters.filter((f) => f.alive && !f.isAssimilatedThing);
    }

    if (!preventEscape && round >= 2 && thingHp > 0 && aliveFighters.length > 0 && !anyFireWeapon && rng() < 0.16) {
      burstAwayEscaped = true;
      break;
    }
  }

  if (thingHp > 0) {
    stats.exposedThingsEscaped += 1;
    thing.thingFinalStatus = 'escaped';
    systems.escapedThings.push({
      id: thing.id,
      name: thing.name,
      location: loc,
      hp: Math.max(10, Math.round(thingHp)),
      kills: 0,
    });
    const survivorsText =
      aliveFighters.length > 0
        ? burstAwayEscaped
          ? `shrugging off non-fire blows, hurling ${aliveFighters.map((f) => f.name).join(' and ')} aside, and tearing straight through a ceiling vent`
          : `breaking past ${aliveFighters.map((f) => f.name).join(' and ')} and smashing through the wall`
        : 'having assimilated everyone who exposed it';
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: loc,
      text: `The exposed ${thing.name}-Thing breaks free, ${survivorsText} before vanishing into the polar dark! Permanently stripped of its disguise, it can never blend back in—though it still stalks the outer corridors.`,
      involvedIds: [thing.id, ...aliveFighters.map((f) => f.id)],
      assimilatedIds: [thing.id],
    });
    callbacks.untrackExposedThing(
      thing,
      'Exposed as a Thing — broke free and vanished into the polar dark (no longer tracked)',
      phaseLabel
    );
  }
}

/**
 * Called from `killTribute`: whenever ANY other tribute kills an unexposed Thing in ANY way
 * (combat, betrayal, ambush, fire or non-fire weapon, even during final battles), the Thing's
 * cells violently erupt into a monster that the killer and their team/group in that sector must fight!
 */
export function tryArcticThingCombatEruption(
  state: EngineState,
  victim: TributeState,
  causeOfDeath: string,
  killer: TributeState | null,
  phaseLabel: string,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  callbacks: ArcticThingPhaseCallbacks
): boolean {
  if (state.config.arenaThemeId !== 'arctic_station') return false;
  if (!isUnexposedThing(victim) || victim.thingExposed) return false;
  if (!killer || !killer.alive || killer.id === victim.id) return false;
  // Skip ONLY if already dying from a resolved Thing exposure or non-tribute environmental cause
  if (
    /exposed as a thing|heated-wire|blood test|restraints|incinerated by/i.test(causeOfDeath)
  ) {
    return false;
  }

  const isFinalEventCoalition = Boolean(state.finalEventOccurred);
  const localWitnesses = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter(
      (t) =>
        t &&
        t.alive &&
        t.id !== killer.id &&
        t.id !== victim.id &&
        (isFinalEventCoalition || t.location === victim.location) &&
        !t.isAssimilatedThing &&
        (t.arcticQuarantinedPhases ?? 0) <= 0
    )
    .sort((a, b) => {
      const aAlly = killer.teamId && a.teamId === killer.teamId ? 1 : 0;
      const bAlly = killer.teamId && b.teamId === killer.teamId ? 1 : 0;
      return bAlly - aAlly;
    })
    .slice(0, isFinalEventCoalition ? 999 : 3);

  const exposers = !killer.isAssimilatedThing
    ? [killer, ...localWitnesses]
    : localWitnesses;

  const triggerDesc = `What should have been a lethal strike from ${killer.name} (${causeOfDeath}) triggers a horrific transformation—${victim.name}'s torso tears wide open into a shrieking Thing monster that attacks everyone nearby!`;
  resolveExposedThingFight(
    state,
    victim,
    exposers,
    triggerDesc,
    phaseLabel,
    rng,
    makeEntryId,
    callbacks,
    logs,
    `Erupted after lethal attack by ${killer.name}`,
    {
      allLivingUnite: isFinalEventCoalition,
      preventEscape: isFinalEventCoalition,
    }
  );
  return true;
}

/**
 * Called at the start of the Final Event (and between final waves if needed) in `arctic_station`:
 * Brings ALL still-living exposed Things (escaped exposed Things + any living exposed Thing tributes)
 * onto the Cornucopia/Main Generator Compound. Before any other fighting occurs, ALL living human
 * tributes team up to kill the exposed Things first, while any unexposed Things hanging back
 * become a major source of suspicion!
 */
export function runArcticFinalEventExposedThingCoalition(
  state: EngineState,
  phaseLabel: string,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  callbacks: ArcticThingPhaseCallbacks
): void {
  if (state.config.arenaThemeId !== 'arctic_station') return;
  const { stats, systems } = ensureArcticSystems(state);
  const locLabel = getArenaTheme('arctic_station').locationLabels.cornucopia;

  // Gather any living exposed Thing tributes + all roaming escaped exposed Things
  const livingExposedTributes = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && isExposedThing(t));
  const escapedQueue = [...systems.escapedThings];
  if (livingExposedTributes.length === 0 && escapedQueue.length === 0) return;

  for (const et of livingExposedTributes) {
    et.location = 'cornucopia';
  }
  for (const esc of escapedQueue) {
    esc.location = 'cornucopia';
  }

  const allLivingHumans = () =>
    state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive && !t.isAssimilatedThing);

  const initialHumans = allLivingHumans();
  const totalExposedNames = [
    ...livingExposedTributes.map((t) => `${t.name}-Thing`),
    ...escapedQueue.map((e) => `${e.name}-Thing`),
  ];

  if (initialHumans.length === 0) {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: 'cornucopia',
      text: `CONVERGENCE OF EXPOSED THINGS! Drawn by the final blackout, ${totalExposedNames.join(', ')} stalk onto ${locLabel} to join the surviving organisms—no living humans remain to oppose them!`,
      involvedIds: livingExposedTributes.map((t) => t.id),
    });
    return;
  }

  const sysAny = systems as unknown as Record<string, unknown>;
  if (!sysAny.finalConvergenceBannerLogged) {
    sysAny.finalConvergenceBannerLogged = true;
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: 'cornucopia',
      text: `EXPOSED THINGS CONVERGE ON ${locLabel.toUpperCase()}! Forced out of the freezing outer vents by the final event, ${totalExposedNames.join(', ')} ${totalExposedNames.length === 1 ? 'charges' : 'charge'} onto ${locLabel}! Before any other fighting occurs, all ${initialHumans.length} living human survivor${initialHumans.length === 1 ? '' : 's'} band together to kill the exposed monster${totalExposedNames.length === 1 ? '' : 's'} first!`,
      involvedIds: [
        ...livingExposedTributes.map((t) => t.id),
        ...initialHumans.map((h) => h.id),
      ],
      assimilatedIds: [
        ...livingExposedTributes.map((t) => t.id),
        ...escapedQueue.map((e) => e.id),
      ],
    });
  }

  // Unexposed Things refusing to join the united fight against the converging exposed Things draw heavy suspicion!
  const unexposedBystanders = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && isUnexposedThing(t) && rng() < 0.62);
  if (unexposedBystanders.length > 0) {
    for (const uThing of unexposedBystanders) {
      uThing.arcticSoloActions = (uThing.arcticSoloActions ?? 0) + 1;
      for (const h of initialHumans) {
        addArcticSuspicion(h, uThing, 3);
      }
      addStationSuspicion(state, uThing, 2, {
        excludeIds: unexposedBystanders.map((x) => x.id),
      });
    }
    const bNames =
      unexposedBystanders.length === 1
        ? unexposedBystanders[0].name
        : unexposedBystanders.length === 2
        ? `${unexposedBystanders[0].name} and ${unexposedBystanders[1].name}`
        : `${unexposedBystanders.slice(0, -1).map((b) => b.name).join(', ')}, and ${unexposedBystanders[unexposedBystanders.length - 1].name}`;
    logs.push({
      id: makeEntryId(),
      category: 'social',
      locationId: 'cornucopia',
      text: `SUSPICIOUS HESITATION! As every living human steps forward to confront the exposed Thing${totalExposedNames.length === 1 ? '' : 's'} at ${locLabel}, ${bNames} ${unexposedBystanders.length === 1 ? 'hangs' : 'hang'} back in the dark and ${unexposedBystanders.length === 1 ? 'refuses' : 'refuse'} to fire a single blow—making ${unexposedBystanders.length === 1 ? getPronouns(unexposedBystanders[0]).obj : 'them'} prime suspects for what comes next!`,
      involvedIds: [...unexposedBystanders.map((b) => b.id), ...initialHumans.slice(0, 4).map((h) => h.id)],
      assimilatedIds: unexposedBystanders.map((b) => b.id),
    });
  }

  // 1. Resolve any still-tracked living exposed Thing tributes
  for (const et of livingExposedTributes) {
    if (!et.alive) continue;
    const humans = allLivingHumans();
    if (humans.length === 0) break;
    resolveExposedThingFight(
      state,
      et,
      humans,
      `The exposed ${et.name}-Thing lunges across ${locLabel}`,
      phaseLabel,
      rng,
      makeEntryId,
      callbacks,
      logs,
      et.thingExposedHow ?? 'Converged on Cornucopia during Final Event',
      { allLivingUnite: true, preventEscape: true }
    );
  }

  // 2. Resolve every escaped exposed Thing (and any newly exposed Thing created mid-coalition battle!)
  const remainingEscaped: typeof systems.escapedThings = [];
  const queue = [...systems.escapedThings];
  systems.escapedThings = [];

  const exposedAttackPhrases = [
    (tName: string, poss: string) =>
      `lashes barbed flesh-tendrils across ${locLabel}, wrapping around ${tName} and tearing through ${poss} throat`,
    (tName: string) =>
      `splits its ribcage open like jagged bone-jaws and clamps down on ${tName}`,
    (tName: string) =>
      `sprays blistering corrosive bile over ${tName} before dragging ${tName} under`,
  ];

  while (queue.length > 0) {
    const escaped = queue.shift()!;
    let aliveHumans = allLivingHumans();
    if (aliveHumans.length === 0) {
      remainingEscaped.push(escaped);
      continue;
    }

    let monsterHp = Math.max(12, escaped.hp || 14) + Math.min(4, aliveHumans.length * 0.6);
    for (let round = 1; round <= 14 && monsterHp > 0 && aliveHumans.length > 0; round++) {
      const anyFire = aliveHumans.some(hasFireWeapon);
      let humanDamage = 0;
      let topKiller = aliveHumans[0];
      let topDmg = -1;
      for (const h of aliveHumans) {
        const fireBonus = hasFireWeapon(h) ? 10.5 : hasBloodTestKit(h) ? 3.5 : 0;
        const weaponBonus = h.weaponId && h.weaponId !== 'fists' ? 4.2 : 0.9;
        const vetBonus = getArcticVeteranCombatBonus(h).vsThings * 0.75;
        const raw =
          Math.max(2.4, h.str + 2.4) +
          Math.max(0, h.dex) * 0.75 +
          weaponBonus +
          fireBonus +
          vetBonus +
          rng() * 3.8;
        const dmg = anyFire ? raw : raw * 0.88;
        humanDamage += dmg;
        if (dmg > topDmg) {
          topDmg = dmg;
          topKiller = h;
        }
      }
      monsterHp -= humanDamage;
      if (monsterHp <= 0) {
        stats.escapedThingsKilledLater = (stats.escapedThingsKilledLater ?? 0) + 1;
        const origThing = state.tributes[escaped.id];
        if (origThing) origThing.thingFinalStatus = 'slain';
        if (!topKiller.isAssimilatedThing) {
          topKiller.arcticThingsKilledCount = (topKiller.arcticThingsKilledCount ?? 0) + 1;
          topKiller.randomEnemyKills = (topKiller.randomEnemyKills ?? 0) + 1;
          if (!topKiller.randomEnemyKillsByType) topKiller.randomEnemyKillsByType = {};
          topKiller.randomEnemyKillsByType['The Thing'] =
            (topKiller.randomEnemyKillsByType['The Thing'] ?? 0) + 1;
        }
        const slayerSummary =
          aliveHumans.length <= 3
            ? aliveHumans.map((h) => h.name).join(' and ')
            : `${topKiller.name} and the united survivors`;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: 'cornucopia',
          text: anyFire
            ? `EXPOSED THING DESTROYED! Working together on ${locLabel}, ${slayerSummary} surround the returning ${escaped.name}-Thing and incinerate it to ash with roaring flame!`
            : `EXPOSED THING DESTROYED! Working together on ${locLabel}, ${slayerSummary} overwhelm the returning ${escaped.name}-Thing, hacking it apart and torching the remains with emergency flares!`,
          involvedIds: [...aliveHumans.map((h) => h.id), escaped.id],
          assimilatedIds: [escaped.id],
        });
        break;
      }

      // Exposed Thing counter-strike — uncapped swarm bonus when exposed Things vastly outnumber the remaining humans!
      const totalActiveThingsNow =
        1 +
        queue.length +
        state.tributeOrder.filter((id) => {
          const tt = state.tributes[id];
          return Boolean(tt && tt.alive && isExposedThing(tt));
        }).length;
      const thingOutnumberDelta = Math.max(0, totalActiveThingsNow - aliveHumans.length);
      const thingSwarmBonus =
        thingOutnumberDelta > 0
          ? thingOutnumberDelta * 1.35 + Math.max(0, thingOutnumberDelta - 2) * 0.45
          : 0;
      const target = aliveHumans[Math.floor(rng() * aliveHumans.length)];
      const dodgeScore =
        target.dex * 1.1 +
        target.str * 0.7 +
        (target.weaponId && target.weaponId !== 'fists' ? 1.8 : 0) +
        (hasFireWeapon(target) ? 3.2 : 0) +
        getArcticVeteranCombatBonus(target).vsThings * 0.65 +
        rng() * 6.4;
      const monsterPower = 5.6 + thingSwarmBonus + rng() * 3.9;
      if (monsterPower > dodgeScore) {
        const tp = getPronouns(target);
        const phrase =
          exposedAttackPhrases[Math.floor(rng() * exposedAttackPhrases.length)](
            target.name,
            tp.poss
          );
        escaped.kills += 1;
        const origThing = state.tributes[escaped.id];
        if (origThing) {
          origThing.thingKillsCount = (origThing.thingKillsCount ?? 0) + 1;
          origThing.thingAssimilationCount = (origThing.thingAssimilationCount ?? 0) + 1;
        }
        target.isAssimilatedThing = true;
        target.isInfiltratorThing = false;
        target.thingRevealed = true;
        target.thingExposed = true;
        target.thingExposedWhen = phaseLabel;
        target.thingExposedHow = `Witnessed being assimilated by the returning ${escaped.name}-Thing during Final Event`;
        target.thingIsPatientZero = false;
        target.thingAssimilatedWhen = phaseLabel;
        target.thingAssimilatedByName = escaped.name;
        target.thingAssimilatedHow = `Assimilated at ${locLabel} by the returning ${escaped.name}-Thing`;
        target.thingFinalStatus = 'escaped';
        stats.totalAssimilated += 1;
        if (target.teamId) {
          callbacks.removeFromTeam(target, phaseLabel, 'assimilated during Final Event coalition');
        }
        callbacks.untrackExposedThing(
          target,
          `Assimilated at ${locLabel} by returning ${escaped.name}-Thing`,
          phaseLabel
        );
        queue.push({
          id: target.id,
          name: target.name,
          location: 'cornucopia',
          hp: 12,
          kills: 0,
        });
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: 'cornucopia',
          text: `COALITION CASUALTY! The ${escaped.name}-Thing ${phrase}, assimilating ${target.name} in plain view—the newly mutated ${target.name}-Thing erupts right into the fray!`,
          involvedIds: [escaped.id, target.id],
          assimilatedIds: [escaped.id, target.id],
        });
        aliveHumans = allLivingHumans();
      }
    }

    if (monsterHp > 0) {
      remainingEscaped.push({ ...escaped, hp: Math.max(8, Math.round(monsterHp)) });
    }
  }

  systems.escapedThings = remainingEscaped;
  const humansAfter = allLivingHumans();
  if (humansAfter.length > 0 && remainingEscaped.length === 0) {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: 'cornucopia',
      text: `With every exposed Thing on ${locLabel} reduced to smoking ash, the temporary truce shatters—the surviving tributes turn their weapons back toward whoever they suspect most!`,
      involvedIds: humansAfter.map((h) => h.id),
    });
  }
}

/**
 * Runs once per Day/Night phase in `arctic_station`:
 * 0. Ticks unheated sectors & clears quarantines once Final Event begins.
 * 1. Solo unexposed Things seek teams (unless laying low under high suspicion); high-suspicion teamed Things can slip away to solo!
 * 2. Opportunistic & Manipulative Things: assimilate teammates OR isolated enemies, or frame innocent humans to fuel paranoia!
 * 3. Covert Station Sabotage (solo Things aggressively tamper with power/generator fuel & heating!).
 * 4. Evidence Trail Discovery -> organized group blood-test sessions (raises suspicion!).
 * 5. Quarantine Lockdowns & Tie-Up Scenes.
 * 6. Routine Paranoid INT-based Blood Tests.
 * 7. Wandering Escaped Exposed Things as Environmental Hazards (never attack assimilated Things).
 */
export function processArcticThingPhase(
  state: EngineState,
  phaseLabel: string,
  isNight: boolean,
  rng: () => number,
  makeEntryId: () => string,
  callbacks: ArcticThingPhaseCallbacks
): LogEntry[] {
  if (state.config.arenaThemeId !== 'arctic_station') return [];
  initArcticThingIfNeeded(state, rng);

  const logs: LogEntry[] = [];
  const { stats, systems } = ensureArcticSystems(state);
  const locLabels = getArenaTheme('arctic_station').locationLabels;
  const allLocs: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

  // -------------------------------------------------------------------------
  // STEP 0: Tick unheated sectors, bleed sabotaged generator manifold, & release quarantines on Final Event
  // -------------------------------------------------------------------------
  systems.unheatedSectors = systems.unheatedSectors
    .map((u) => ({ ...u, phasesLeft: u.phasesLeft - 1 }))
    .filter((u) => u.phasesLeft > 0);

  // Tribute-count scaling so 104-tribute matches hit generator-fuel blackouts in roughly 1/3 of games!
  const arcticFuelScale = Math.max(1, 1 + Math.max(0, state.tributeOrder.length - 24) / 145);
  if (systems.generatorSabotaged && systems.generatorFuel > 0 && !state.finalEventOccurred) {
    const prevFuel = systems.generatorFuel;
    const stacks = Math.max(1, systems.generatorSabotageStacks ?? 1);
    const scaledBleed = Math.max(
      1.5,
      Math.round(((2.7 + (stacks - 1) * 0.90) / arcticFuelScale) * 10) / 10
    );
    systems.generatorFuel = Math.max(0, Math.round((systems.generatorFuel - scaledBleed) * 10) / 10);
    const fuelDisplay = Math.round(systems.generatorFuel);
    if (systems.generatorFuel <= 0) {
      state.arcticPowerOutage = true;
      stats.blackoutsTriggered = (stats.blackoutsTriggered ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'cornucopia',
        text: `GENERATOR FUEL EXHAUSTED! The sabotaged diesel manifold finally bleeds dry (0% fuel remaining)—Outpost 31's lights flicker out as a station-wide blackout begins!`,
      });
    } else if (prevFuel > 35 && systems.generatorFuel <= 35) {
      stats.blackoutsTriggered = (stats.blackoutsTriggered ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'cornucopia',
        text: `EMERGENCY BROWNOUT AT OUTPOST 31! Diesel continues pouring from the sabotaged generator lines (${fuelDisplay}% fuel remaining)—the main overheads die, leaving survivors fumbling by red emergency lamps and flashlights!`,
      });
    } else if (prevFuel > 18 && systems.generatorFuel <= 18) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'cornucopia',
        text: `CRITICAL FUEL ALARM: Outpost 31's generators sputter violently at ${fuelDisplay}% fuel—total station blackout is imminent!`,
      });
    }
  }

  if (state.finalEventOccurred) {
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (t) t.arcticQuarantinedPhases = 0;
    }
  }

  const allLiving = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  const livingHumans = allLiving.filter((t) => !t.isAssimilatedThing);
  if (livingHumans.length === 0) return [];

  let unexposedThings = allLiving.filter((t) => isUnexposedThing(t));

  // Fallback: if all Patient Zeros died before Day 1 ran, seed one early outbreak on Day 1
  if (
    unexposedThings.length === 0 &&
    !state.arcticOutbreakOccurred &&
    state.dayNumber === 1 &&
    livingHumans.length >= 3
  ) {
    const soloCandidates = livingHumans.filter((t) => !t.teamId);
    const pool = soloCandidates.length > 0 ? soloCandidates : livingHumans;
    const victim = pool[Math.floor(rng() * pool.length)];
    if (victim) {
      victim.isAssimilatedThing = true;
      victim.isInfiltratorThing = true;
      victim.thingRevealed = true;
      victim.thingExposed = false;
      victim.thingUntracked = false;
      victim.thingIsPatientZero = true;
      victim.thingAssimilatedWhen = phaseLabel;
      victim.thingAssimilatedHow = `Ambushed & assimilated alone in ${locLabels[victim.location]}`;
      victim.thingAssimilatedByName = null;
      victim.thingAssimilationCount = 0;
      victim.thingKillsCount = 0;
      victim.arcticSuspicion = 0;
      state.arcticOutbreakOccurred = true;
      stats.totalAssimilated += 1;
      unexposedThings = [victim];
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `Out in the howling whiteout near ${locLabels[victim.location]}, ${victim.name} is ambushed alone and secretly assimilated by an Outpost 31 Thing—now walking and acting as ${victim.name} while hunting for a group to infiltrate.`,
        involvedIds: [victim.id],
        assimilatedIds: [victim.id],
      });
    }
  }

  const actedThingIds = new Set<string>();
  const justDefectedToSoloIds = new Set<string>();

  // -------------------------------------------------------------------------
  // STEP 1A: Suspicion-Driven Thing Defection to Solo!
  // If growing suspicion mounts on a teamed Thing, it can slip away and operate solo.
  // -------------------------------------------------------------------------
  if (!state.finalEventOccurred) {
    for (const thing of unexposedThings) {
      if (!isUnexposedThing(thing) || !thing.teamId || !state.teams[thing.teamId]) continue;
      if ((thing.arcticQuarantinedPhases ?? 0) > 0) continue;
      const teamMembers = state.teams[thing.teamId].memberIds
        .map((id) => state.tributes[id])
        .filter((m) => m && m.alive && m.id !== thing.id);
      const clearedHumanTeammates = teamMembers.filter(
        (m) => !m.isAssimilatedThing && isArcticClearedHuman(m, state.dayNumber)
      ).length;
      const localClueOnThing = systems.evidenceClues.some((c) => c.suspectId === thing.id);
      const suspScore =
        (thing.arcticSuspicion ?? 0) +
        (localClueOnThing ? 1 : 0) +
        (clearedHumanTeammates >= 2 ? 1 : 0);

      if (suspScore >= 2) {
        const fleeToSoloChance = Math.min(0.75, 0.28 + (suspScore - 2) * 0.18);
        if (rng() < fleeToSoloChance) {
          const oldTeamId = thing.teamId;
          callbacks.removeFromTeam(
            thing,
            phaseLabel,
            'slipped away to go solo as suspicion mounted'
          );
          justDefectedToSoloIds.add(thing.id);
          thing.arcticSoloActions = (thing.arcticSoloActions ?? 0) + 1;
          // Leaving the group to go solo immediately spikes heavy suspicion among former teammates & nearby survivors!
          addStationSuspicion(state, thing, 3, { teamIdOnly: oldTeamId });
          addStationSuspicion(state, thing, 2, { sameSectorOnly: true });
          const otherLocs = allLocs.filter((l) => l !== thing.location);
          const dest = otherLocs[Math.floor(rng() * otherLocs.length)];
          thing.location = dest;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: dest,
            text: `Sensing mounting suspicion among ${getPronouns(thing).poss} allies, ${thing.name} slips away from the group to operate solo toward ${locLabels[dest]}—spiking immediate station-wide suspicion ("Nobody goes off alone!").`,
            involvedIds: [thing.id],
            assimilatedIds: [thing.id],
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // STEP 1C: Solo-Action Suspicion — anyone operating solo draws intense Outpost 31 suspicion!
  // -------------------------------------------------------------------------
  if (!state.finalEventOccurred && state.dayNumber >= 1) {
    const soloLiving = allLiving.filter(
      (t) =>
        t.alive &&
        !t.teamId &&
        !justDefectedToSoloIds.has(t.id) &&
        !isArcticClearedHuman(t, state.dayNumber) &&
        (t.arcticQuarantinedPhases ?? 0) <= 0
    );
    for (const loner of soloLiving) {
      const lonerSuspChance = isUnexposedThing(loner) ? 0.58 : 0.34;
      if (rng() < lonerSuspChance) {
        loner.arcticSoloActions = (loner.arcticSoloActions ?? 0) + 1;
        addStationSuspicion(state, loner, isUnexposedThing(loner) ? 2 : 1, {
          sameSectorOnly: true,
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // STEP 1B: Solo unexposed Things seek teams to infiltrate (unless actively lying low under suspicion!)
  // -------------------------------------------------------------------------
  if (!state.finalEventOccurred) {
    for (const thing of unexposedThings) {
      if (!isSoloUnexposedThing(thing) || (thing.arcticQuarantinedPhases ?? 0) > 0) continue;
      if (justDefectedToSoloIds.has(thing.id)) continue;

      // High-suspicion solo Things often prefer staying solo to tamper with power & ambush stragglers
      const highSuspicionSolo = (thing.arcticSuspicion ?? 0) >= 2;
      if (highSuspicionSolo && rng() < 0.65) continue;

      const findTargetsInLoc = (loc: LocationId): TributeState[][] => {
        const seenTeams = new Set<string>();
        const teamsHere: TributeState[][] = [];
        const solosHere: TributeState[][] = [];
        for (const other of allLiving) {
          if (!other.alive || other.id === thing.id || other.location !== loc) continue;
          if (other.teamId && state.teams[other.teamId]) {
            if (!seenTeams.has(other.teamId)) {
              seenTeams.add(other.teamId);
              const members = state.teams[other.teamId].memberIds
                .map((id) => state.tributes[id])
                .filter((m) => m && m.alive);
              if (members.length > 0) teamsHere.push(members);
            }
          } else {
            solosHere.push([other]);
          }
        }
        return teamsHere.length > 0 ? teamsHere : solosHere;
      };

      let candidates = findTargetsInLoc(thing.location);

      if (candidates.length === 0) {
        const locsWithTeams: LocationId[] = [];
        const locsWithAny: LocationId[] = [];
        for (const loc of allLocs) {
          if (loc === thing.location) continue;
          const others = allLiving.filter((o) => o.alive && o.id !== thing.id && o.location === loc);
          if (others.some((o) => Boolean(o.teamId))) locsWithTeams.push(loc);
          else if (others.length > 0) locsWithAny.push(loc);
        }
        const destPool = locsWithTeams.length > 0 ? locsWithTeams : locsWithAny;
        if (destPool.length > 0) {
          const dest = destPool[Math.floor(rng() * destPool.length)];
          thing.location = dest;
          candidates = findTargetsInLoc(dest);
        }
      }

      if (candidates.length > 0) {
        const targetParty = candidates[Math.floor(rng() * candidates.length)];
        const targetNames =
          targetParty.length === 1
            ? targetParty[0].name
            : `Team ${state.tributes[state.teams[targetParty[0].teamId ?? '']?.leaderId ?? targetParty[0].id]?.name ?? targetParty[0].name}`;
        if (rng() < 0.78) {
          const joined = callbacks.joinTeam(
            thing,
            targetParty,
            phaseLabel,
            'sought shelter with the group'
          );
          if (joined) {
            actedThingIds.add(thing.id);
            thing.arcticSuspicion = Math.max(0, (thing.arcticSuspicion ?? 0) - 1);
            logs.push({
              id: makeEntryId(),
              category: 'social',
              locationId: thing.location,
              text: `${thing.name} approaches ${targetNames} in ${locLabels[thing.location]}, urging them to stick together against the freezing dark—and is welcomed into the alliance.`,
              involvedIds: [thing.id, ...targetParty.map((m) => m.id)],
              assimilatedIds: [thing.id],
            });
          }
        }
      }
    }
  }

  unexposedThings = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => isUnexposedThing(t));

  // -------------------------------------------------------------------------
  // STEP 2: Opportunistic & Manipulative Things — Assimilation rate dampens as Thing % rises!
  // -------------------------------------------------------------------------
  let covertAssimilationsThisPhase = 0;
  const initialShareInfo = getArcticThingShare(state);
  const baseMaxAssimilations =
    state.tributeOrder.length >= 72
      ? isNight
        ? 4
        : 2
      : state.tributeOrder.length >= 40
      ? isNight
        ? 3
        : 2
      : isNight
      ? 2
      : 1;
  const maxAssimilationsThisPhase =
    initialShareInfo.thingShare >= 0.55
      ? 1
      : initialShareInfo.thingShare >= 0.35
      ? Math.max(1, Math.ceil(baseMaxAssimilations * 0.65))
      : baseMaxAssimilations;

  for (const thing of unexposedThings) {
    if (!isUnexposedThing(thing) || actedThingIds.has(thing.id)) continue;
    if ((thing.arcticQuarantinedPhases ?? 0) > 0) continue;

    const sectorHumans = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((m) => m && m.alive && !m.isAssimilatedThing && m.id !== thing.id && m.location === thing.location);
    if (sectorHumans.length === 0) continue;

    const humanTeammates = thing.teamId
      ? sectorHumans.filter((m) => m.teamId === thing.teamId)
      : [];
    const enemyHumans = sectorHumans.filter((m) => !thing.teamId || m.teamId !== thing.teamId);

    // As the percentage of assimilated tributes increases, smoothly decrease the chance of more assimilations!
    const currentShare = getArcticThingShare(state).thingShare;
    const shareDampening = Math.max(0.29, 1.0 - Math.max(0, currentShare - 0.14) * 1.15);

    const sectorUnheated = systems.unheatedSectors.some((u) => u.loc === thing.location);
    const rawAssimilateChance = Math.min(
      0.78,
      (isNight ? 0.56 : 0.42) +
        (humanTeammates.length > 0 ? 0.10 : 0) +
        (sectorUnheated ? 0.07 : 0) +
        (!systems.commsIntact ? 0.05 : 0) +
        (state.arcticPowerOutage ? 0.10 : 0)
    );
    const assimilateAttemptChance =
      covertAssimilationsThisPhase >= maxAssimilationsThisPhase
        ? 0
        : rawAssimilateChance * shareDampening;

    if (rng() < assimilateAttemptChance) {
      covertAssimilationsThisPhase += 1;
      actedThingIds.add(thing.id);
      const targetingEnemy =
        humanTeammates.length === 0 || (enemyHumans.length > 0 && rng() < 0.16);
      const candidatePool = targetingEnemy ? enemyHumans : humanTeammates;

      const quarantinedTarget = candidatePool.find((m) => (m.arcticQuarantinedPhases ?? 0) > 0);
      const localSquad =
        candidatePool.length > 4
          ? [...candidatePool].sort(() => rng() - 0.5).slice(0, 3)
          : candidatePool;
      if (quarantinedTarget && !localSquad.some((m) => m.id === quarantinedTarget.id)) {
        localSquad[0] = quarantinedTarget;
      }
      const victim =
        quarantinedTarget ?? localSquad[Math.floor(rng() * localSquad.length)];
      const otherHumanWitnesses = sectorHumans.filter(
        (m) => m.id !== victim.id && (m.arcticQuarantinedPhases ?? 0) <= 0
      );
      const maxWitnessInt = otherHumanWitnesses.reduce((mx, w) => Math.max(mx, w.int), 0);
      const sharpestObserver = [victim, ...otherHumanWitnesses].reduce<TributeState | null>(
        (best, cur) =>
          !best || (cur.arcticThingsExposedCount ?? 0) > (best.arcticThingsExposedCount ?? 0)
            ? cur
            : best,
        null
      );
      const victimAlertBonus =
        (victim.arcticQuarantinedPhases ?? 0) > 0
          ? -0.03
          : Math.max(0, victim.int - 3) * 0.012 + (hasBloodTestKit(victim) ? 0.015 : 0);
      // Percentage + veteran Thing-hunter exposure scaling!
      const exposureMult = getArcticThingExposureMultiplier(state, sharpestObserver);
      const rawWitnessed =
        0.032 +
        Math.min(3, otherHumanWitnesses.length) * 0.018 +
        Math.max(0, maxWitnessInt - 3) * 0.012 +
        victimAlertBonus -
        (!targetingEnemy ? 0.018 : 0) -
        (sectorUnheated ? 0.018 : 0) -
        (isNight ? 0.014 : 0) -
        (state.arcticPowerOutage ? 0.025 : 0) -
        (targetingEnemy && !victim.teamId ? 0.018 : 0);
      const witnessedChance = Math.max(
        0.015,
        Math.min(0.42, rawWitnessed * exposureMult)
      );

      if (rng() < witnessedChance) {
        const witnessSquad = otherHumanWitnesses.slice(0, 3);
        const anyWitnessFire = witnessSquad.some(hasFireWeapon);
        const stoppedInTime =
          witnessSquad.length === 0 ||
          rng() < Math.min(0.65, 0.42 + (anyWitnessFire ? 0.14 : 0));

        if (stoppedInTime) {
          const exposers = [
            ...((victim.arcticQuarantinedPhases ?? 0) > 0 ? [] : [victim]),
            ...witnessSquad.slice(0, 3),
          ];
          const witnessNote =
            witnessSquad.length > 0
              ? `ASSIMILATION STOPPED! ${witnessSquad.map((w) => w.name).join(' and ')} burst in and stop the assimilation just as ${thing.name}'s jaw unhinges over ${victim.name}, saving ${victim.name}!`
              : `ASSIMILATION STOPPED! ${victim.name} catches ${thing.name}'s torso splitting open mid-ambush and shouts the alarm before it can assimilate ${getPronouns(victim).obj}!`;
          resolveExposedThingFight(
            state,
            thing,
            exposers.length > 0 ? exposers : [victim],
            witnessNote,
            phaseLabel,
            rng,
            makeEntryId,
            callbacks,
            logs,
            `Caught and stopped mid-assimilation attacking ${victim.name}`
          );
        } else {
          victim.isAssimilatedThing = true;
          victim.isInfiltratorThing = false;
          victim.thingRevealed = true;
          victim.thingExposed = true;
          victim.thingExposedWhen = phaseLabel;
          victim.thingExposedHow = `Witnessed being assimilated by ${thing.name}-Thing`;
          victim.thingIsPatientZero = false;
          victim.thingAssimilatedWhen = phaseLabel;
          victim.thingAssimilatedByName = thing.name;
          victim.thingAssimilatedHow = `Assimilated by ${thing.name}-Thing in ${locLabels[thing.location]} right as witnesses arrived`;
          victim.thingAssimilationCount = 0;
          victim.thingKillsCount = 0;
          victim.arcticQuarantinedPhases = 0;
          thing.thingAssimilationCount = (thing.thingAssimilationCount ?? 0) + 1;
          stats.totalAssimilated += 1;
          actedThingIds.add(victim.id);
          if (victim.teamId) {
            callbacks.removeFromTeam(victim, phaseLabel, 'witnessed being assimilated');
          }

          const witnessNames = witnessSquad.map((w) => w.name).join(' and ');
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: thing.location,
            text: `ASSIMILATION WITNESSED TOO LATE! ${witnessNames} ${witnessSquad.length === 1 ? 'kicks' : 'kick'} open the door in ${locLabels[thing.location]} seconds too late—watching in horror as ${thing.name}-Thing finishes assimilating ${victim.name}! Both ${thing.name} and the newly mutated ${victim.name}-Thing are permanently EXPOSED!`,
            involvedIds: [thing.id, victim.id, ...witnessSquad.map((w) => w.id)],
            assimilatedIds: [thing.id, victim.id],
          });

          resolveExposedThingFight(
            state,
            thing,
            witnessSquad,
            `Caught finishing the assimilation of ${victim.name}`,
            phaseLabel,
            rng,
            makeEntryId,
            callbacks,
            logs,
            `Exposed while finishing assimilation of ${victim.name}`
          );
          const remainingWitnesses = witnessSquad.filter((w) => w.alive && !w.isAssimilatedThing);
          resolveExposedThingFight(
            state,
            victim,
            remainingWitnesses,
            `The newly assimilated ${victim.name}-Thing lunges out of the gore`,
            phaseLabel,
            rng,
            makeEntryId,
            callbacks,
            logs,
            `Exposed immediately upon assimilation by ${thing.name}-Thing`
          );
        }
      } else {
        victim.isAssimilatedThing = true;
        victim.isInfiltratorThing = true;
        victim.thingRevealed = true;
        victim.thingExposed = false;
        victim.thingUntracked = false;
        victim.thingIsPatientZero = false;
        victim.thingAssimilatedWhen = phaseLabel;
        victim.thingAssimilatedByName = thing.name;
        victim.thingAssimilationCount = 0;
        victim.thingKillsCount = 0;
        victim.arcticSuspicion = 1;
        victim.arcticSuspicionBy = {};
        victim.arcticQuarantinedPhases = 0;

        const howText = quarantinedTarget
          ? `Assimilated while tied up in quarantine by ${thing.name}-Thing in ${locLabels[thing.location]}`
          : targetingEnemy
          ? `Opportunistically ambushed and assimilated as an enemy by ${thing.name}-Thing in ${locLabels[thing.location]}`
          : `Secretly lured aside and assimilated by teammate ${thing.name}-Thing in ${locLabels[thing.location]}`;
        victim.thingAssimilatedHow = howText;

        thing.thingAssimilationCount = (thing.thingAssimilationCount ?? 0) + 1;
        // Unseen assimilation leaves subtle unaccounted time — fuels ambient unease without immediately outing the Thing
        if (rng() < 0.55) {
          addStationSuspicion(state, thing, 1, {
            sameSectorOnly: true,
            excludeIds: [victim.id],
          });
        }
        if (rng() < 0.45) {
          addStationSuspicion(state, victim, 1, {
            sameSectorOnly: true,
            excludeIds: [thing.id],
          });
        }
        stats.totalAssimilated += 1;
        actedThingIds.add(victim.id);

        if (rng() < 0.34) {
          const cluePointsToThing = rng() < 0.35;
          systems.evidenceClues.push({
            id: makeEntryId(),
            loc: thing.location,
            kind: 'torn_clothes',
            createdDay: state.dayNumber,
            suspectId: cluePointsToThing ? thing.id : victim.id,
            suspectName: cluePointsToThing ? thing.name : victim.name,
          });
        }
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: thing.location,
          text: `${
            quarantinedTarget
              ? `Slipping into the quarantine room of ${locLabels[thing.location]}, the ${thing.name}-Thing quietly kills and assimilates tied-up captive ${victim.name} unseen!`
              : targetingEnemy
              ? `Seizing an isolated opening in ${locLabels[thing.location]}, the ${thing.name}-Thing lures rival ${victim.name} out of sight, kills, and assimilates ${getPronouns(victim).obj} unseen!`
              : `Alone together in a dark corridor of ${locLabels[thing.location]}, the ${thing.name}-Thing manipulates teammate ${victim.name} away from the group, quietly killing and assimilating ${getPronouns(victim).obj} unseen!`
          } Their unaccounted absence leaves nearby survivors uneasy as a newly imitated ${victim.name}-Thing walks back into the outpost.`,
          involvedIds: [thing.id, victim.id],
          assimilatedIds: [thing.id, victim.id],
        });
      }
      continue;
    }

    // STEP 2B: Manipulative Paranoia Framing — sow distrust & mutual suspicion between innocent humans!
    if (humanTeammates.length >= 2 && rng() < 0.30) {
      actedThingIds.add(thing.id);
      const shuffledHumans = [...humanTeammates].sort(() => rng() - 0.5);
      const dupe = shuffledHumans[0];
      const framed = shuffledHumans[1];
      callbacks.addParanoiaGrudge?.(dupe, framed);
      recordArcticAccusation(state, dupe, framed, 2);
      dupe.insanityPoints = Math.min(dupe.insanityThreshold, dupe.insanityPoints + 1);
      framed.insanityPoints = Math.min(framed.insanityThreshold, framed.insanityPoints + 1);
      thing.arcticSuspicion = Math.max(0, (thing.arcticSuspicion ?? 0) - 1);
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: thing.location,
        text: `MANIPULATION! The ${thing.name}-Thing quietly plants shredded long-johns near ${framed.name}'s bunk and whispers doubts into ${dupe.name}'s ear in ${locLabels[thing.location]}—igniting mutual suspicion between ${dupe.name} and ${framed.name}!`,
        involvedIds: [thing.id, dupe.id, framed.id],
        assimilatedIds: [thing.id],
      });
      continue;
    }

    // Cold-breath clue chance in unheated/night sectors
    if ((sectorUnheated || isNight) && rng() < 0.14 && systems.evidenceClues.length < 7) {
      addStationSuspicion(state, thing, 2, { sameSectorOnly: true });
      systems.evidenceClues.push({
        id: makeEntryId(),
        loc: thing.location,
        kind: 'cold_breath',
        createdDay: state.dayNumber,
        suspectId: thing.id,
        suspectName: thing.name,
      });
    }
  }

  // -------------------------------------------------------------------------
  // STEP 3: Covert Station Sabotage (Scaled for 24- and 104-tribute games so Generator Sabotage & Blackouts hit reliably!)
  // -------------------------------------------------------------------------
  if (!state.finalEventOccurred) {
    const saboteurCandidates = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter(
        (t) =>
          isUnexposedThing(t) &&
          !actedThingIds.has(t.id) &&
          (t.arcticQuarantinedPhases ?? 0) <= 0
      )
      .sort((a, b) => {
        const aSolo = !a.teamId ? 1 : 0;
        const bSolo = !b.teamId ? 1 : 0;
        return bSolo - aSolo || rng() - 0.5;
      });

    let sabotagesThisPhase = 0;
    let fuelSabotagesThisPhase = 0;
    const maxSabotagesThisPhase =
      state.tributeOrder.length >= 72 ? 2 : 1;
    const maxFuelSabotagesThisPhase = 1;

    for (const saboteur of saboteurCandidates) {
      if (sabotagesThisPhase >= maxSabotagesThisPhase) break;
      const loc = saboteur.location;
      const isSoloThing = !saboteur.teamId;
      const sectorHumanWatchers = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter(
          (t) =>
            t &&
            t.alive &&
            !t.isAssimilatedThing &&
            t.location === loc &&
            (t.arcticQuarantinedPhases ?? 0) <= 0
        );
      const humansInSector = sectorHumanWatchers.length;
      const sabotageChance = isSoloThing
        ? isNight
          ? 0.40
          : 0.24
        : (isNight ? 0.19 : 0.11) + (humansInSector <= 2 ? 0.06 : 0);
      if (rng() >= sabotageChance) continue;

      const options: Array<'blood_bank' | 'comms' | 'sector_heat' | 'generator_fuel'> = [];
      if (systems.bloodBankIntact) options.push('blood_bank');
      if (systems.commsIntact) options.push('comms');
      if (!systems.unheatedSectors.some((u) => u.loc === loc)) {
        options.push('sector_heat', 'sector_heat');
      }
      if (systems.generatorFuel > 0 && fuelSabotagesThisPhase < maxFuelSabotagesThisPhase) {
        options.push('generator_fuel');
        if (isSoloThing) {
          options.push('generator_fuel');
        }
      }

      if (options.length === 0) continue;

      const chosenSabotage = options[Math.floor(rng() * options.length)];
      actedThingIds.add(saboteur.id);
      sabotagesThisPhase += 1;

      // Percentage + veteran Thing-hunter exposure scaling applied to catching covert sabotage red-handed
      if (sectorHumanWatchers.length > 0) {
        const sharpestWatcher = [...sectorHumanWatchers].sort(
          (a, b) => (b.arcticThingsExposedCount ?? 0) - (a.arcticThingsExposedCount ?? 0)
        )[0];
        const exposureMult = getArcticThingExposureMultiplier(state, sharpestWatcher);
        const maxWatcherInt = sectorHumanWatchers.reduce((mx, h) => Math.max(mx, h.int), 0);
        const rawCatch =
          0.03 + Math.min(3, sectorHumanWatchers.length) * 0.016 + Math.max(0, maxWatcherInt - 3) * 0.01;
        const catchSabotageChance = Math.max(0.015, Math.min(0.36, rawCatch * exposureMult));
        if (rng() < catchSabotageChance) {
          const catchers = [
            ...(sharpestWatcher ? [sharpestWatcher] : []),
            ...sectorHumanWatchers.filter((w) => w.id !== sharpestWatcher?.id),
          ].slice(0, 3);
          const sabotageLabel =
            chosenSabotage === 'blood_bank'
              ? 'slashing the frozen plasma bags in the Blood Bank'
              : chosenSabotage === 'comms'
              ? 'smashing the radio & snowcat console'
              : chosenSabotage === 'sector_heat'
              ? 'ripping out the sector radiator relays'
              : 'sabotaging the main diesel generator manifold';
          resolveExposedThingFight(
            state,
            saboteur,
            catchers,
            `CAUGHT SABOTAGING! ${catchers.map((c) => c.name).join(' and ')} ${catchers.length === 1 ? 'catches' : 'catch'} ${saboteur.name} red-handed ${sabotageLabel} in ${locLabels[loc]}—foiling the sabotage as ${saboteur.name} erupts!`,
            phaseLabel,
            rng,
            makeEntryId,
            callbacks,
            logs,
            `Caught red-handed ${sabotageLabel}`
          );
          continue;
        }
      }

      stats.sabotagesCommitted = (stats.sabotagesCommitted ?? 0) + 1;
      // Unseen sabotage spikes suspicion on the saboteur (unaccounted whereabouts!) & nearby solos
      addStationSuspicion(state, saboteur, isSoloThing ? 2 : 3, { sameSectorOnly: true });
      systems.evidenceClues.push({
        id: makeEntryId(),
        loc,
        kind: 'sabotage_marks',
        createdDay: state.dayNumber,
        suspectId: saboteur.id,
        suspectName: saboteur.name,
      });

      if (chosenSabotage === 'blood_bank') {
        systems.bloodBankIntact = false;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: `SABOTAGE AT OUTPOST 31! Under cover of ${isNight ? 'darkness' : 'the storm'} in ${locLabels[loc]}, someone gets to the Blood Bank and slashes every frozen plasma pouch—degrading blood tests and igniting frantic finger-pointing over who had the keys!`,
          involvedIds: [saboteur.id],
          assimilatedIds: [saboteur.id],
        });
      } else if (chosenSabotage === 'comms') {
        systems.commsIntact = false;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: `SABOTAGE AT OUTPOST 31! Sparks shower the console in ${locLabels[loc]} as someone secretly smashes the station's radio & snowcat ignition—cutting off all hope of rescue and spiking paranoia across every team!`,
          involvedIds: [saboteur.id],
          assimilatedIds: [saboteur.id],
        });
        const humanTargets = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t && t.alive && !t.isAssimilatedThing)
          .sort(() => rng() - 0.5)
          .slice(0, 4);
        for (const h of humanTargets) {
          h.insanityPoints = Math.min(h.insanityThreshold, h.insanityPoints + 1);
        }
      } else if (chosenSabotage === 'sector_heat') {
        systems.unheatedSectors.push({ loc, phasesLeft: 2 });
        const warmLocs = allLocs.filter(
          (l) => l !== loc && !systems.unheatedSectors.some((u) => u.loc === l)
        );
        const humansInLoc = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter(
            (t) =>
              t &&
              t.alive &&
              !t.isAssimilatedThing &&
              t.location === loc &&
              (t.arcticQuarantinedPhases ?? 0) <= 0
          );
        const displaced: TributeState[] = [];
        if (warmLocs.length > 0 && humansInLoc.length >= 2) {
          const dest = warmLocs[Math.floor(rng() * warmLocs.length)];
          for (const h of humansInLoc.slice(0, 2)) {
            if (h.teamId) {
              const hasCaptiveHere = state.tributeOrder.some((id) => {
                const m = state.tributes[id];
                return m && m.alive && m.teamId === h.teamId && m.location === loc && (m.arcticQuarantinedPhases ?? 0) > 0;
              });
              if (hasCaptiveHere) {
                const otherAbleGuardsHere = state.tributeOrder.filter((id) => {
                  const m = state.tributes[id];
                  return m && m.alive && m.id !== h.id && m.teamId === h.teamId && m.location === loc && (m.arcticQuarantinedPhases ?? 0) <= 0;
                }).length;
                if (otherAbleGuardsHere < 1) continue;
              }
            }
            if (rng() < 0.65) {
              h.location = dest;
              displaced.push(h);
            }
          }
        }
        const scatterNote =
          displaced.length > 0
            ? ` ${displaced.map((d) => d.name).join(' and ')} scramble out toward ${locLabels[displaced[0].location]} to avoid freezing, splitting up the sector!`
            : ' Temperatures plunge below -65°C inside the unheated walls!';
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: `SECTOR BLACKOUT & HEATING SABOTAGED! ${isSoloThing ? 'Skulking solo through the dark maintenance tunnels, a rogue infiltrator' : 'Someone'} severs the power relays and diesel radiator lines in ${locLabels[loc]}, plunging the sector into flashlight-only darkness.${scatterNote}`,
          involvedIds: [saboteur.id, ...displaced.map((d) => d.id)],
          assimilatedIds: [saboteur.id],
        });
      } else {
        fuelSabotagesThisPhase += 1;
        systems.generatorSabotaged = true;
        systems.generatorSabotageStacks = (systems.generatorSabotageStacks ?? 0) + 1;
        const rawDrain = (isSoloThing ? 12 : 9) + Math.floor(rng() * 3);
        const drain = Math.max(4, Math.round(rawDrain / arcticFuelScale));
        systems.generatorFuel = Math.max(0, Math.round((systems.generatorFuel - drain) * 10) / 10);
        const fuelDisplay = Math.round(systems.generatorFuel);
        const criticalFuel = systems.generatorFuel <= 0;
        if (criticalFuel) {
          state.arcticPowerOutage = true;
          stats.blackoutsTriggered = (stats.blackoutsTriggered ?? 0) + 1;
        } else if (systems.generatorFuel <= 28 && rng() < 0.3) {
          stats.blackoutsTriggered = (stats.blackoutsTriggered ?? 0) + 1;
        }
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: criticalFuel
            ? `CRITICAL POWER BLACKOUT! ${isSoloThing ? 'Operating alone in the dark, a solo Thing' : 'Someone'} bleeds the last diesel reserves dry (0% fuel remaining)—Outpost 31's generators cough out, plunging the entire station into total blackout!`
            : `GENERATOR POWER SABOTAGED! ${isSoloThing ? 'Operating solo in the shadows, a rogue infiltrator' : 'Someone'} covertly blows a valve on Outpost 31's main diesel generator manifold in ${locLabels[loc]} (${fuelDisplay}% generator fuel remaining, bleeding rapidly).`,
          involvedIds: [saboteur.id],
          assimilatedIds: [saboteur.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // STEP 4: Evidence Trails Discovery -> Spikes Heavy Suspicion (Feeds into Confrontations!)
  // Blood tests are LOCKED until half of the initial tributes remain.
  // -------------------------------------------------------------------------
  const testedIds = new Set<string>();
  const bloodTestsUnlocked = areArcticBloodTestsUnlocked(state);
  if (systems.evidenceClues.length > 0) {
    const aliveNow = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);
    const clueFinders = aliveNow
      .filter((t) => !t.isAssimilatedThing && t.int >= 1 && (t.arcticQuarantinedPhases ?? 0) <= 0)
      .sort(
        (a, b) =>
          (b.arcticThingsExposedCount ?? 0) - (a.arcticThingsExposedCount ?? 0) +
          (rng() - 0.5) * 1.6
      );

    for (const finder of clueFinders) {
      const clueIdx = systems.evidenceClues.findIndex((c) => c.loc === finder.location);
      if (clueIdx === -1) continue;
      const exposureMult = getArcticThingExposureMultiplier(state, finder);
      const findChance = Math.max(
        0.10,
        Math.min(0.72, (0.16 + Math.max(0, finder.int - 3) * 0.05) * (0.60 + 0.40 * exposureMult))
      );
      if (rng() >= findChance) continue;

      const [clue] = systems.evidenceClues.splice(clueIdx, 1);
      stats.cluesDiscovered = (stats.cluesDiscovered ?? 0) + 1;

      if (clue.suspectId && state.tributes[clue.suspectId]?.alive) {
        addStationSuspicion(state, state.tributes[clue.suspectId], 3, {
          sameSectorOnly: true,
        });
      }

      const clueDesc =
        clue.kind === 'torn_clothes'
          ? `pulls a pair of shredded, blood-caked long-johns out from behind the stove in ${locLabels[clue.loc]}`
          : clue.kind === 'cold_breath'
          ? `notices someone standing in ${locLabels[clue.loc]} wasn't exhaling warm vapor in the -50°C chill`
          : `finds fresh bolt-cutter gouges and diesel smears left on the sabotaged panel in ${locLabels[clue.loc]}`;

      const localOthers = aliveNow.filter(
        (o) =>
          o.alive &&
          o.id !== finder.id &&
          o.location === finder.location &&
          !testedIds.has(o.id)
      );

      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: finder.location,
        text: `CHILLING EVIDENCE! ${finder.name} ${clueDesc}${
          clue.suspectName && rng() < 0.55
            ? `—and the stitched name tag points suspicion straight toward ${clue.suspectName}!`
            : `—sending a jolt of raw paranoia through everyone in ${locLabels[finder.location]}!`
        }`,
        involvedIds: [
          finder.id,
          ...(clue.suspectId && state.tributes[clue.suspectId]?.alive ? [clue.suspectId] : []),
        ],
      });

      // Only run an immediate blood test once half of tributes remain & finder holds fire/blood-test gear!
      // Repeat testers who have already run blood tests are much more likely to insist on another test.
      const repeatTestBoost = (finder.arcticBloodTestsConducted ?? 0) > 0 ? 0.25 : 0;
      if (
        bloodTestsUnlocked &&
        (hasFireWeapon(finder) || hasBloodTestKit(finder)) &&
        localOthers.length > 0 &&
        rng() < Math.min(0.68, 0.30 + repeatTestBoost)
      ) {
        const sorted = [...localOthers]
          .filter((o) => !isArcticClearedHuman(o, state.dayNumber))
          .sort((a, b) => getDirectedArcticSuspicion(finder, b) - getDirectedArcticSuspicion(finder, a));
        const target = sorted[0];
        if (target && target.alive) {
          testedIds.add(target.id);
          const witnesses = localOthers.filter(
            (o) => o.alive && !o.isAssimilatedThing && o.id !== target.id
          );
          runHeatedWireBloodTest(
            state,
            finder,
            target,
            witnesses,
            phaseLabel,
            rng,
            makeEntryId,
            callbacks,
            logs,
            0.08,
            false
          );
        }
      }
      break;
    }
  }

  // -------------------------------------------------------------------------
  // STEP 4B: "THE THING" SUSPICION CONFRONTATIONS & MUTUAL ACCUSATIONS!
  // Frequent high-tension standoffs over solo trips, missing keys, sabotaged blood banks,
  // and mutual finger-pointing. Accusing someone makes them suspicious of the accuser!
  // -------------------------------------------------------------------------
  if (!state.finalEventOccurred) {
    const aliveConfront = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);
    const potentialAccusers = aliveConfront
      .filter((t) => !t.isAssimilatedThing && (t.arcticQuarantinedPhases ?? 0) <= 0)
      .sort(() => rng() - 0.5);

    const maxConfrontations =
      state.tributeOrder.length >= 72 ? 4 : state.tributeOrder.length >= 40 ? 3 : 2;
    let confrontationsDone = 0;
    let confrontationBloodTestsDone = 0;
    const confrontedPairKeys = new Set<string>();

    for (const accuser of potentialAccusers) {
      if (confrontationsDone >= maxConfrontations) break;
      if (!accuser.alive || accuser.isAssimilatedThing) continue;

      const nearbyCandidates = aliveConfront.filter(
        (o) =>
          o.alive &&
          o.id !== accuser.id &&
          o.location === accuser.location &&
          !testedIds.has(o.id) &&
          (o.arcticQuarantinedPhases ?? 0) <= 0
      );
      if (nearbyCandidates.length === 0) continue;

      // Score candidates by directed suspicion + solo actions + percentage/veteran Thing-spotting acumen!
      const accuserExposureMult = getArcticThingExposureMultiplier(state, accuser);
      const accuserHunterBonus = getTributeThingHunterBonus(accuser);
      const scored = nearbyCandidates
        .map((cand) => {
          const baseSusp = getDirectedArcticSuspicion(accuser, cand);
          const clearedPenalty = isArcticClearedHuman(cand, state.dayNumber) ? -4.0 : 0;
          const soloBonus = !cand.teamId ? 1.2 : 0;
          const uncannyTell = isUnexposedThing(cand)
            ? 0.20 + accuserExposureMult * 0.45 + accuserHunterBonus * 0.85
            : 0;
          const noiseRange = Math.max(1.5, 3.0 - accuserHunterBonus * 0.65);
          const score = baseSusp + soloBonus + uncannyTell + clearedPenalty + rng() * noiseRange;
          return { cand, baseSusp, score };
        })
        .sort((a, b) => b.score - a.score);

      const top = scored[0];
      if (!top) continue;
      const target = top.cand;
      const pairKey = [accuser.id, target.id].sort().join('_');
      if (confrontedPairKeys.has(pairKey)) continue;

      // High-tension trigger: fires reliably once suspicion >= 1.2, sabotage/clues happened, or paranoia escalates!
      const tensionBonus =
        (!systems.bloodBankIntact ? 0.16 : 0) +
        (!systems.commsIntact ? 0.12 : 0) +
        (systems.generatorSabotaged ? 0.14 : 0) +
        (systems.generatorFuel < 65 ? 0.10 : 0) +
        (isNight ? 0.08 : 0);
      const finalTwoHumanDampen = isArcticFinalTwoHumans(state) ? 0.15 : 1.0;
      const confrontChance =
        Math.min(
          0.88,
          0.24 + Math.max(0, top.score) * 0.11 + tensionBonus + accuserHunterBonus * 0.05
        ) * finalTwoHumanDampen;
      if (rng() >= confrontChance) continue;

      confrontationsDone += 1;
      confrontedPairKeys.add(pairKey);
      stats.confrontationsTriggered = (stats.confrontationsTriggered ?? 0) + 1;

      // Record mutual suspicion: accusing target immediately makes target deeply suspicious of accuser!
      recordArcticAccusation(state, accuser, target, 2);
      callbacks.addParanoiaGrudge?.(accuser, target);

      const witnesses = nearbyCandidates
        .filter((o) => o.alive && o.id !== target.id && !o.isAssimilatedThing)
        .slice(0, 3);
      const locName = locLabels[accuser.location];

      // Build authentic John Carpenter's "The Thing" confrontation trigger reason
      const suspicionReason =
        (target.arcticSoloActions ?? 0) >= 1 || !target.teamId
          ? `slipping off alone through ${locName} with no alibi`
          : !systems.bloodBankIntact
          ? `having access to the keys before the Blood Bank was slashed`
          : systems.generatorSabotaged
          ? `disappearing near the diesel generator right before the fuel lines blew`
          : (target.arcticSuspicionBy?.[accuser.id] ?? 0) >= 2
          ? `trying to deflect suspicion onto ${accuser.name} earlier`
          : `acting eerily calm while everyone else is freezing in ${locName}`;

      const anyFireHere =
        hasFireWeapon(accuser) ||
        hasBloodTestKit(accuser) ||
        witnesses.some((w) => hasFireWeapon(w) || hasBloodTestKit(w));

      const repeatTesterBoost = (accuser.arcticBloodTestsConducted ?? 0) > 0 ? 0.11 : 0;
      const bloodTestCutoff = bloodTestsUnlocked
        ? isUnexposedThing(target)
          ? Math.max(0.04, Math.min(0.32, 0.08 * accuserExposureMult + repeatTesterBoost))
          : Math.min(0.22, 0.07 + repeatTesterBoost * 0.5)
        : 0;
      const showdownBase = bloodTestsUnlocked ? 0.11 : 0.15;
      const showdownCutoff = isUnexposedThing(target)
        ? Math.max(
            bloodTestCutoff + 0.03,
            Math.min(0.48, showdownBase * accuserExposureMult + accuserHunterBonus * 0.08)
          )
        : Math.max(bloodTestCutoff + 0.02, bloodTestsUnlocked ? 0.13 : 0.16);
      const showdownScoreThreshold = bloodTestsUnlocked
        ? Math.max(5.5, 7.0 - accuserHunterBonus * 0.85)
        : Math.max(5.2, 6.6 - accuserHunterBonus * 0.75);
      const outcomeRoll = rng();
      if (
        bloodTestsUnlocked &&
        confrontationBloodTestsDone < 1 &&
        anyFireHere &&
        outcomeRoll < bloodTestCutoff
      ) {
        // Dramatic Couch/Bench Hot-Wire Blood-Test Standoff!
        confrontationBloodTestsDone += 1;
        testedIds.add(target.id);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: accuser.location,
          text: `PARANOIA CONFRONTATION! Holding a flare over ${target.name} in ${locName}, ${accuser.name} publicly accuses ${target.name} of ${suspicionReason}—forcing an immediate heated-wire blood test while ${target.name} snarls back that ${accuser.name} is the real Thing!`,
          involvedIds: [accuser.id, target.id, ...witnesses.map((w) => w.id)],
        });
        runHeatedWireBloodTest(
          state,
          accuser,
          target,
          witnesses,
          phaseLabel,
          rng,
          makeEntryId,
          callbacks,
          logs,
          0.04,
          false
        );
      } else if (top.score >= showdownScoreThreshold && outcomeRoll < showdownCutoff) {
        // Boiling-Point Standoff — Accuser snaps & strikes or forces a showdown!
        if (isUnexposedThing(target)) {
          const triggerDesc = `ACCUSATION SHOWDOWN! Cornering ${target.name} in ${locName} over ${suspicionReason}, ${accuser.name} refuses to back down as ${target.name} turns the accusation back—until ${accuser.name} lunges and forces ${target.name}'s disguise to rip wide open!`;
          resolveExposedThingFight(
            state,
            target,
            [accuser, ...witnesses],
            triggerDesc,
            phaseLabel,
            rng,
            makeEntryId,
            callbacks,
            logs,
            `Exposed during heated suspicion confrontation by ${accuser.name}`
          );
        } else {
          // Innocent human confronted — fierce mutual distrust & possible lockout/team break!
          accuser.insanityPoints = Math.min(accuser.insanityThreshold, accuser.insanityPoints + 1);
          target.insanityPoints = Math.min(target.insanityThreshold, target.insanityPoints + 1);
          if (accuser.teamId && accuser.teamId === target.teamId && rng() < 0.55) {
            callbacks.removeFromTeam(
              target,
              phaseLabel,
              `locked out after a heated Thing-accusation standoff with ${accuser.name}`
            );
            target.arcticSoloActions = (target.arcticSoloActions ?? 0) + 1;
            const otherLocs = allLocs.filter((l) => l !== target.location);
            target.location = otherLocs[Math.floor(rng() * otherLocs.length)];
            logs.push({
              id: makeEntryId(),
              category: 'social',
              locationId: accuser.location,
              text: `RADIO-ROOM LOCKOUT! Accusing ${target.name} of ${suspicionReason} in ${locName}, ${accuser.name} bars the bulkhead door and forces ${target.name} out of the group into the blizzard—leaving ${target.name} convinced ${accuser.name} is an infiltrator trying to pick them off!`,
              involvedIds: [accuser.id, target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'social',
              locationId: accuser.location,
              text: `FLASHLIGHT STANDOFF! Weapons raised in the flickering dark of ${locName}, ${accuser.name} accuses ${target.name} of ${suspicionReason}—${target.name} whips ${getPronouns(target).poss} weapon right back onto ${accuser.name}, shouting that only a Thing would try to divide the room!`,
              involvedIds: [accuser.id, target.id, ...witnesses.map((w) => w.id)],
            });
          }
        }
      } else if (witnesses.length >= 1 && outcomeRoll < 0.80) {
        // Tie-Up Couch Quarantine Standoff
        target.arcticQuarantinedPhases = 2;
        stats.quarantinesEnacted = (stats.quarantinesEnacted ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: accuser.location,
          text: `COUCH TIE-UP CONFRONTATION! Shouting over ${suspicionReason} in ${locName}, ${accuser.name} and ${witnesses[0].name} overpower ${target.name} and lash ${getPronouns(target).obj} to the rec-room bench with copper cable—while ${target.name} vows ${accuser.name} is the real monster!`,
          involvedIds: [accuser.id, target.id, witnesses[0].id],
          ...(target.isAssimilatedThing ? { assimilatedIds: [target.id] } : {}),
        });
      } else {
        // Verbal Accusation & Mutual Suspicion Spiral
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: accuser.location,
          text: `MUTUAL ACCUSATION! In the freezing quiet of ${locName}, ${accuser.name} confronts ${target.name} over ${suspicionReason}. ${target.name} fires back immediately—now both are watching each other's every move with razor-sharp suspicion!`,
          involvedIds: [accuser.id, target.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // STEP 5: Quarantine Lockdowns & Tie-Up Scenes
  // -------------------------------------------------------------------------
  const aliveForQuarantine = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  // 5A. Resolve existing quarantined captives
  for (const captive of aliveForQuarantine) {
    if (!captive.alive || (captive.arcticQuarantinedPhases ?? 0) <= 0) continue;

    const localTeammates = aliveForQuarantine.filter(
      (m) =>
        m.alive &&
        m.id !== captive.id &&
        m.location === captive.location &&
        captive.teamId &&
        m.teamId === captive.teamId &&
        (m.arcticQuarantinedPhases ?? 0) <= 0
    );
    const localHumans = localTeammates.filter((m) => !m.isAssimilatedThing);
    const sectorUnheated = systems.unheatedSectors.some((u) => u.loc === captive.location);

    if (isUnexposedThing(captive)) {
      if (rng() < 0.24) {
        const triggerDesc = `Tied to a steel bench in Quarantine inside ${locLabels[captive.location]}, ${captive.name} suddenly convulses—snapping the nylon ropes as jagged limbs burst through its ribs!`;
        resolveExposedThingFight(
          state,
          captive,
          localHumans.length > 0
            ? localHumans.slice(0, 4)
            : aliveForQuarantine
                .filter((o) => o.alive && !o.isAssimilatedThing && o.location === captive.location)
                .slice(0, 3),
          triggerDesc,
          phaseLabel,
          rng,
          makeEntryId,
          callbacks,
          logs,
          'Burst out of quarantine restraints'
        );
        continue;
      }
    } else if (bloodTestsUnlocked && localHumans.length > 0 && !sectorUnheated) {
      const tester = [...localHumans].sort(
        (a, b) =>
          (b.arcticBloodTestsConducted ?? 0) - (a.arcticBloodTestsConducted ?? 0) ||
          b.int - a.int
      )[0];
      const qTestChance = (tester.arcticBloodTestsConducted ?? 0) > 0 ? 0.55 : 0.34;
      if (rng() < qTestChance) {
        testedIds.add(captive.id);
        runHeatedWireBloodTest(
          state,
          tester,
          captive,
          localHumans.filter((h) => h.id !== tester.id),
          phaseLabel,
          rng,
          makeEntryId,
          callbacks,
          logs,
          0.08,
          true
        );
        continue;
      }
    } else if (sectorUnheated) {
      captive.insanityPoints = Math.min(captive.insanityThreshold, captive.insanityPoints + 1);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: captive.location,
        text: `Left tied up in the unheated quarantine bay of ${locLabels[captive.location]}, ${captive.name} shivers violently in the dark as frost creeps across ${getPronouns(captive).poss} restraints.`,
        involvedIds: [captive.id],
      });
    }

    captive.arcticQuarantinedPhases = Math.max(0, (captive.arcticQuarantinedPhases ?? 1) - 1);
    if (captive.arcticQuarantinedPhases === 0 && captive.alive) {
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: captive.location,
        text: `With no further proof against ${captive.name}, the group reluctantly unties ${captive.name} from quarantine in ${locLabels[captive.location]}.`,
        involvedIds: [captive.id],
      });
    }
  }

  // 5B. Enact a new Quarantine Lockdown (prioritizing suspects with higher arcticSuspicion!)
  if (!state.finalEventOccurred) {
    const teamIds = Object.keys(state.teams).sort(() => rng() - 0.5);
    let enactedThisPhase = false;
    for (const tid of teamIds) {
      if (enactedThisPhase) break;
      const team = state.teams[tid];
      if (!team) continue;
      const members = team.memberIds
        .map((id) => state.tributes[id])
        .filter((m) => m && m.alive);
      if (members.length < 3) continue;

      const highIntHumans = members.filter(
        (m) =>
          !m.isAssimilatedThing &&
          m.int >= 2 &&
          (m.arcticQuarantinedPhases ?? 0) <= 0
      );
      if (highIntHumans.length === 0) continue;

      const warden = highIntHumans[Math.floor(rng() * highIntHumans.length)];
      const suspects = members
        .filter(
          (m) =>
            m.id !== warden.id &&
            m.location === warden.location &&
            (m.arcticQuarantinedPhases ?? 0) <= 0 &&
            !isArcticClearedHuman(m, state.dayNumber)
        )
        .sort((a, b) => (b.arcticSuspicion ?? 0) - (a.arcticSuspicion ?? 0));
      if (suspects.length === 0) continue;

      const quarantineChance =
        0.18 +
        (!systems.commsIntact ? 0.10 : 0) +
        (systems.evidenceClues.some((c) => c.loc === warden.location) ? 0.10 : 0);
      if (rng() >= quarantineChance) continue;

      const suspect = suspects[0];
      suspect.arcticQuarantinedPhases = 2;
      suspect.arcticSuspicion = (suspect.arcticSuspicion ?? 0) + 2;
      stats.quarantinesEnacted = (stats.quarantinesEnacted ?? 0) + 1;
      enactedThisPhase = true;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: warden.location,
        text: bloodTestsUnlocked
          ? `QUARANTINE LOCKDOWN! Rather than open fire blindly, ${warden.name} convinces the team in ${locLabels[warden.location]} to disarm and tie up uncleared suspect ${suspect.name} in quarantine until a blood test can prove who is human.`
          : `QUARANTINE LOCKDOWN! Rather than open fire blindly, ${warden.name} convinces the team in ${locLabels[warden.location]} to disarm and tie up uncleared suspect ${suspect.name} under close guard until everyone can verify their alibi.`,
        involvedIds: [warden.id, suspect.id],
        ...(suspect.isAssimilatedThing ? { assimilatedIds: [suspect.id] } : {}),
      });
    }
  }

  // -------------------------------------------------------------------------
  // STEP 6: Routine Paranoid INT Blood Tests (unlocked at <= 50% roster) OR Ally Interrogations!
  // Tributes who have already conducted a blood test are strongly prioritized to run more tests;
  // veteran Thing-hunters get dramatically better at exposing Things over time!
  // -------------------------------------------------------------------------
  const remainingLiving = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  const step6Share = getArcticThingShare(state).thingShare;
  const potentialTesters = remainingLiving
    .filter((t) => !t.isAssimilatedThing && (t.arcticQuarantinedPhases ?? 0) <= 0)
    .sort((a, b) => {
      const aScore =
        (bloodTestsUnlocked && (a.arcticBloodTestsConducted ?? 0) > 0 ? 4.0 : 0) +
        (a.arcticThingsExposedCount ?? 0) * 1.4 +
        rng() * 2.5;
      const bScore =
        (bloodTestsUnlocked && (b.arcticBloodTestsConducted ?? 0) > 0 ? 4.0 : 0) +
        (b.arcticThingsExposedCount ?? 0) * 1.4 +
        rng() * 2.5;
      return bScore - aScore;
    });

  let testsThisPhase = 0;
  const maxTestsPerPhase = bloodTestsUnlocked && step6Share >= 0.45 ? 2 : 1;
  systems.lastBloodTestDayByTeam ??= {};

  for (const tester of potentialTesters) {
    if (testsThisPhase >= maxTestsPerPhase) break;
    if (!tester.alive || tester.isAssimilatedThing) continue;

    const cooldownKey = tester.teamId ?? `solo_${tester.id}`;
    const hasDoneBloodTestBefore = (tester.arcticBloodTestsConducted ?? 0) > 0;
    if ((systems.lastBloodTestDayByTeam[cooldownKey] ?? 0) >= state.dayNumber) {
      continue;
    }

    const nearbyOthers = remainingLiving.filter(
      (o) =>
        o.alive &&
        o.id !== tester.id &&
        o.location === tester.location &&
        !testedIds.has(o.id)
    );
    if (nearbyOthers.length === 0) continue;

    const teammates = nearbyOthers.filter((o) => tester.teamId && o.teamId === tester.teamId);
    const unclearedTeammates = teammates.filter(
      (o) => !isArcticClearedHuman(o, state.dayNumber)
    );
    const unclearedNearby = nearbyOthers.filter(
      (o) => !isArcticClearedHuman(o, state.dayNumber)
    );
    const targetPool =
      unclearedTeammates.length > 0
        ? unclearedTeammates
        : unclearedNearby.length > 0
        ? unclearedNearby
        : [];
    if (targetPool.length === 0) continue;

    const testerHunterBonus = getTributeThingHunterBonus(tester);
    const repeatTesterBonus = bloodTestsUnlocked && hasDoneBloodTestBefore ? 0.14 : 0;
    const shareUrgencyBonus = step6Share >= 0.44 ? (step6Share - 0.38) * 0.22 : 0;
    const testInitiateChance = Math.min(
      0.38,
      0.05 +
        Math.max(0, tester.int) * 0.018 +
        (hasBloodTestKit(tester) ? 0.04 : 0) +
        (!systems.commsIntact ? 0.02 : 0) +
        repeatTesterBonus +
        testerHunterBonus * 0.04 +
        shareUrgencyBonus
    );
    if (rng() >= testInitiateChance) continue;

    // Prioritize higher-suspicion targets, and veteran Thing-hunters pick out real Things much more accurately!
    const sortedTargets = [...targetPool].sort((a, b) => {
      const aTell = isUnexposedThing(a) ? testerHunterBonus * 1.1 + step6Share * 0.85 : 0;
      const bTell = isUnexposedThing(b) ? testerHunterBonus * 1.1 + step6Share * 0.85 : 0;
      return (
        (b.arcticSuspicion ?? 0) +
        bTell -
        ((a.arcticSuspicion ?? 0) + aTell) +
        (rng() - 0.5) * Math.max(0.8, 1.8 - testerHunterBonus * 0.45)
      );
    });
    const target = sortedTargets[0];
    if (!target || !target.alive) continue;

    for (const o of targetPool) {
      if (o.id !== target.id && isUnexposedThing(o)) {
        o.arcticSuspicion = (o.arcticSuspicion ?? 0) + 1;
      }
    }

    testsThisPhase += 1;
    testedIds.add(target.id);
    systems.lastBloodTestDayByTeam[cooldownKey] = state.dayNumber;

    const witnesses = nearbyOthers
      .filter(
        (o) =>
          o.alive &&
          !o.isAssimilatedThing &&
          o.id !== target.id &&
          (o.arcticQuarantinedPhases ?? 0) <= 0 &&
          (tester.teamId ? o.teamId === tester.teamId : false)
      )
      .slice(0, 3);

    // Heated-wire blood tests are ONLY available once half of the initial tributes remain!
    const canRunBloodTest =
      bloodTestsUnlocked &&
      (tester.int >= 2 || hasDoneBloodTestBefore) &&
      (hasFireWeapon(tester) ||
        hasBloodTestKit(tester) ||
        hasDoneBloodTestBefore ||
        witnesses.some(hasFireWeapon));

    if (canRunBloodTest) {
      runHeatedWireBloodTest(
        state,
        tester,
        target,
        witnesses,
        phaseLabel,
        rng,
        makeEntryId,
        callbacks,
        logs,
        0,
        false
      );
    } else {
      // Ally Interrogation: interrogator's INT + allies' CHA + veteran skill vs. the suspect's CHA!
      const supportingAllies = witnesses.slice(0, 3);
      const alliesChaBonus = supportingAllies.reduce((sum, a) => sum + Math.max(0, a.cha), 0);
      const interrogatorScore =
        tester.int +
        alliesChaBonus * 0.5 +
        (target.arcticSuspicion ?? 0) * 0.5 +
        testerHunterBonus * 1.6;
      const suspectDeception = Math.max(0, target.cha) * 1.1 + 0.9;
      const exposureMult = getArcticThingExposureMultiplier(state, tester);
      const rawSusOut = 0.22 + (interrogatorScore - suspectDeception) * 0.06;
      const susOutChance = Math.max(
        0.08,
        Math.min(0.88, rawSusOut * exposureMult)
      );
      const allyClause =
        supportingAllies.length > 0
          ? ` backed by ${supportingAllies.map((a) => a.name).join(' and ')}`
          : '';

      if (isUnexposedThing(target)) {
        if (rng() < susOutChance) {
          const triggerDesc = `INTERROGATION BREAKTHROUGH! Lacking blood-test gear in ${locLabels[tester.location]}, ${tester.name}${allyClause} corners ${target.name} with rapid-fire questions about missing hours and station logs—spotting a chilling slip in ${target.name}'s story right before ${target.name}'s face splits open!`;
          resolveExposedThingFight(
            state,
            target,
            [tester, ...supportingAllies],
            triggerDesc,
            phaseLabel,
            rng,
            makeEntryId,
            callbacks,
            logs,
            `Cracked under interrogation by ${tester.name}`
          );
        } else {
          target.arcticSuspicion = (target.arcticSuspicion ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: tester.location,
            text: `INTERROGATION! Without a flamethrower or blood-test kit, ${tester.name}${allyClause} grills ${target.name} in ${locLabels[tester.location]}—but ${target.name} smoothly talks ${getPronouns(target).refl} out of suspicion, keeping the Thing's cover intact.`,
            involvedIds: [tester.id, target.id, ...supportingAllies.map((a) => a.id)],
            assimilatedIds: [target.id],
          });
        }
      } else {
        const paranoidMisreadChance = Math.max(
          0.14,
          Math.min(0.42, 0.32 - Math.max(0, tester.int) * 0.025 - alliesChaBonus * 0.01)
        );
        if (rng() < paranoidMisreadChance) {
          callbacks.addParanoiaGrudge?.(tester, target);
          target.arcticSuspicion = (target.arcticSuspicion ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: tester.location,
            text: `HEATED INTERROGATION! ${tester.name}${allyClause} grills ${target.name} over missing gear in ${locLabels[tester.location]}—${target.name}'s panicked stammering only convinces ${tester.name} that ${target.name} is hiding something, fracturing trust!`,
            involvedIds: [tester.id, target.id, ...supportingAllies.map((a) => a.id)],
          });
        } else {
          target.arcticSuspicion = Math.max(0, (target.arcticSuspicion ?? 0) - 1);
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: tester.location,
            text: `INTERROGATION! ${tester.name}${allyClause} questions ${target.name} hard about ${getPronouns(target).poss} whereabouts in ${locLabels[tester.location]}—${target.name}'s answers check out cleanly, easing paranoia for now.`,
            involvedIds: [tester.id, target.id, ...supportingAllies.map((a) => a.id)],
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // STEP 7: Escaped Exposed Things as Wandering Environmental Horror Hazards (NEVER attack Things!)
  // -------------------------------------------------------------------------
  if (systems.escapedThings.length > 0 && !state.finalEventOccurred) {
    const aliveAfterTests = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive && !t.isAssimilatedThing);

    if (aliveAfterTests.length > 0) {
      const survivorsList: typeof systems.escapedThings = [];

      for (const escaped of systems.escapedThings) {
        const vulnerableTargets = aliveAfterTests.filter(
          (h) => !h.teamId || (h.arcticQuarantinedPhases ?? 0) > 0
        );
        if (vulnerableTargets.length > 0 && rng() < 0.7) {
          escaped.location =
            vulnerableTargets[Math.floor(rng() * vulnerableTargets.length)].location;
        } else {
          escaped.location = allLocs[Math.floor(rng() * allLocs.length)];
        }

        const step7Share = getArcticThingShare(state).thingShare;
        const step7Dampen = Math.max(0.30, 1.0 - Math.max(0, step7Share - 0.20) * 1.15);
        const strikeChance = (isNight ? 0.13 : 0.065) * step7Dampen;
        if (rng() >= strikeChance) {
          survivorsList.push(escaped);
          continue;
        }

        const humansHere = aliveAfterTests.filter(
          (h) => h.alive && h.location === escaped.location
        );
        if (humansHere.length === 0) {
          survivorsList.push(escaped);
          continue;
        }

        stats.escapedThingAmbushes = (stats.escapedThingAmbushes ?? 0) + 1;
        const fireArmed = humansHere.filter(
          (h) => hasFireWeapon(h) && (h.arcticQuarantinedPhases ?? 0) <= 0
        );

        if (fireArmed.length > 0 && rng() < 0.65) {
          const burner = fireArmed[0];
          const killChance = Math.min(
            0.94,
            0.54 + fireArmed.length * 0.18 + getArcticVeteranCombatBonus(burner).vsThings * 0.04
          );
          if (rng() < killChance) {
            stats.escapedThingsKilledLater = (stats.escapedThingsKilledLater ?? 0) + 1;
            const origThing = state.tributes[escaped.id];
            if (origThing) origThing.thingFinalStatus = 'slain';
            burner.arcticThingsExposedCount = (burner.arcticThingsExposedCount ?? 0) + 1;
            burner.arcticThingsKilledCount = (burner.arcticThingsKilledCount ?? 0) + 1;
            burner.randomEnemyKills = (burner.randomEnemyKills ?? 0) + 1;
            if (!burner.randomEnemyKillsByType) burner.randomEnemyKillsByType = {};
            burner.randomEnemyKillsByType['The Thing'] =
              (burner.randomEnemyKillsByType['The Thing'] ?? 0) + 1;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: escaped.location,
              text: `FLUSH-OUT BURN! Spotting the escaped ${escaped.name}-Thing skulking in the ceiling ducts of ${locLabels[escaped.location]}, ${burner.name} floods the corridor in roaring flame—finally incinerating the roaming horror for good!`,
              involvedIds: [burner.id],
            });
            continue;
          } else {
            const otherLocs = allLocs.filter((l) => l !== escaped.location);
            const fallbackLoc = otherLocs[Math.floor(rng() * otherLocs.length)];
            for (const h of humansHere) {
              if ((h.arcticQuarantinedPhases ?? 0) <= 0) h.location = fallbackLoc;
            }
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: escaped.location,
              text: `FLUSH-OUT BURN! Desperate to drive the escaped ${escaped.name}-Thing out of ${locLabels[escaped.location]}, ${burner.name} torches the whole corridor—forcing the monster back into the blizzard and driving the survivors out toward ${locLabels[fallbackLoc]}!`,
              involvedIds: humansHere.map((h) => h.id),
            });
            survivorsList.push(escaped);
            continue;
          }
        }

        const victimPool = humansHere.filter(
          (h) => (h.arcticQuarantinedPhases ?? 0) > 0 || !h.teamId
        );
        const target =
          (victimPool.length > 0
            ? victimPool[Math.floor(rng() * victimPool.length)]
            : humansHere[Math.floor(rng() * humansHere.length)])!;
        const isBound = (target.arcticQuarantinedPhases ?? 0) > 0;

        const defenseScore = isBound
          ? -3
          : target.str * 1.05 +
            target.dex * 0.85 +
            (target.weaponId && target.weaponId !== 'fists' ? 2.8 : 0) +
            (hasFireWeapon(target) ? 5.8 : 0) +
            getArcticVeteranCombatBonus(target).vsThings * 0.85 +
            rng() * 6.4;
        const ambushPower = 5.4 + rng() * 3.8;

        if (!isBound && defenseScore >= ambushPower + (hasFireWeapon(target) ? 0.5 : 1.6)) {
          stats.escapedThingsKilledLater = (stats.escapedThingsKilledLater ?? 0) + 1;
          const origThing = state.tributes[escaped.id];
          if (origThing) origThing.thingFinalStatus = 'slain';
          clearArcticSuspicionOnExposer(state, target);
          target.arcticThingsExposedCount = (target.arcticThingsExposedCount ?? 0) + 1;
          target.arcticThingsKilledCount = (target.arcticThingsKilledCount ?? 0) + 1;
          target.randomEnemyKills = (target.randomEnemyKills ?? 0) + 1;
          if (!target.randomEnemyKillsByType) target.randomEnemyKillsByType = {};
          target.randomEnemyKillsByType['The Thing'] =
            (target.randomEnemyKillsByType['The Thing'] ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: escaped.location,
            text: hasFireWeapon(target)
              ? `The escaped ${escaped.name}-Thing lunges out of the snowdrifts in ${locLabels[escaped.location]} at ${target.name}—but ${target.name} blasts it point-blank with blazing fire, reducing the wandering horror to ash!`
              : `The escaped ${escaped.name}-Thing ambushes ${target.name} in ${locLabels[escaped.location]}—but ${target.name} hacks the weakened creature apart and torches the remains with a spare flare!`,
            involvedIds: [target.id],
          });
          continue;
        } else if (ambushPower > defenseScore) {
          escaped.kills += 1;
          const origThing = state.tributes[escaped.id];
          if (origThing) {
            origThing.thingKillsCount = (origThing.thingKillsCount ?? 0) + 1;
            origThing.thingAssimilationCount = (origThing.thingAssimilationCount ?? 0) + 1;
          }
          // Exposed/escaped Thing kill assimilates the victim; if other humans witness it, the newly assimilated tribute is immediately exposed!
          const otherWitnesses = humansHere.filter(
            (h) => h.alive && h.id !== target.id && (h.arcticQuarantinedPhases ?? 0) <= 0
          );
          target.isAssimilatedThing = true;
          target.thingRevealed = true;
          target.thingIsPatientZero = false;
          target.thingAssimilatedWhen = phaseLabel;
          target.thingAssimilatedByName = escaped.name;
          target.thingAssimilatedHow = isBound
            ? `Ambushed and assimilated in quarantine by the escaped ${escaped.name}-Thing`
            : `Ambushed and assimilated in ${locLabels[escaped.location]} by the escaped ${escaped.name}-Thing`;
          target.thingAssimilationCount = 0;
          target.thingKillsCount = 0;
          target.arcticQuarantinedPhases = 0;
          stats.totalAssimilated += 1;

          if (otherWitnesses.length > 0) {
            target.isInfiltratorThing = false;
            target.thingExposed = true;
            target.thingExposedWhen = phaseLabel;
            target.thingExposedHow = `Witnessed being assimilated by the escaped ${escaped.name}-Thing`;
            target.thingFinalStatus = 'escaped';
            if (target.teamId) {
              callbacks.removeFromTeam(target, phaseLabel, 'witnessed being assimilated by escaped Thing');
            }
            stats.exposedThingsEscaped += 1;
            survivorsList.push({
              id: target.id,
              name: target.name,
              location: escaped.location,
              hp: 15,
              kills: 0,
            });
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: escaped.location,
              text: `WITNESSED ASSIMILATION! The escaped ${escaped.name}-Thing drops onto ${target.name} in ${locLabels[escaped.location]} and assimilates ${getPronouns(target).obj} right before ${otherWitnesses.slice(0, 2).map((w) => w.name).join(' and ')}—immediately exposing the newly mutated ${target.name}-Thing as both horrors vanish into the storm!`,
              involvedIds: [target.id, ...otherWitnesses.slice(0, 2).map((w) => w.id)],
              assimilatedIds: [target.id],
            });
            callbacks.untrackExposedThing(
              target,
              `Witnessed being assimilated by escaped ${escaped.name}-Thing — fled exposed into the storm`,
              phaseLabel
            );
          } else {
            target.isInfiltratorThing = true;
            target.thingExposed = false;
            target.thingUntracked = false;
            target.arcticSuspicion = 1;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: escaped.location,
              text: isBound
                ? `NIGHTMARE IN QUARANTINE! Alone in the locked bay of ${locLabels[escaped.location]}, the escaped ${escaped.name}-Thing slips through the vents and assimilates tied-up captive ${target.name}—leaving a newly imitated ${target.name}-Thing behind!`
                : `AMBUSH FROM THE SNOWDRIFTS! Catching ${target.name} alone in ${locLabels[escaped.location]}, the escaped ${escaped.name}-Thing assimilates ${getPronouns(target).obj} unseen—a newly imitated ${target.name}-Thing now walks back toward the outpost!`,
              involvedIds: [target.id],
              assimilatedIds: [target.id],
            });
          }
        } else {
          target.insanityPoints = Math.min(target.insanityThreshold, target.insanityPoints + 1);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: escaped.location,
            text: `The escaped ${escaped.name}-Thing lunges at ${target.name} through the frost fog of ${locLabels[escaped.location]}, but ${target.name} slams a steel bulkhead shut just in time to escape!`,
            involvedIds: [target.id],
          });
        }

        survivorsList.push(escaped);
      }

      systems.escapedThings = survivorsList;
    }
  }

  // -------------------------------------------------------------------------
  // STEP 8: Kennel Dog Paranoia Twist (Rare Thing-Mimic Companion + Blood Test!)
  // -------------------------------------------------------------------------
  if (state.dayNumber >= 2) {
    const compOwners = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter(
        (t): t is TributeState =>
          Boolean(
            t &&
              t.alive &&
              !t.isAssimilatedThing &&
              t.bondedCompanion &&
              t.bondedCompanion.active &&
              !t.bondedCompanion.isMechanical
          )
      );

    for (const owner of compOwners) {
      const comp = owner.bondedCompanion!;
      // Roll hidden mimic status once per organic Outpost 31 companion (~15% chance)
      if (comp.isThingMimic === undefined) {
        comp.isThingMimic = rng() < 0.15;
      }

      // Heated-wire blood test on companion once blood tests are unlocked
      if (!comp.arcticBloodTestedClean && areArcticBloodTestsUnlocked(state) && owner.int >= 3 && rng() < 0.28) {
        stats.bloodTestsRun += 1;
        if (comp.isThingMimic) {
          comp.active = false;
          comp.status = 'dead';
          comp.departedReason = 'Exposed as a Kennel Dog-Thing via copper-wire blood test';
          owner.insanityPoints = Math.max(0, owner.insanityPoints - 1);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: owner.location,
            text: `KENNEL BLOOD-TEST HORROR! Touching heated copper wire to a sample from ${owner.name}’s ${comp.species} ${comp.name} in ${locLabels[owner.location]}, the blood shrieks and leaps from the petri dish—${owner.name} torches the mutating Kennel Dog-Thing before it can strike!`,
            involvedIds: [owner.id],
          });
        } else {
          comp.arcticBloodTestedClean = true;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: owner.location,
            text: `KENNEL BLOOD TEST CLEARED: In ${locLabels[owner.location]}, ${owner.name} touches hot copper wire to a blood sample from ${comp.name} the ${comp.species}—only a normal hiss of steam. ${comp.name} is 100% genuine and loyal.`,
            involvedIds: [owner.id],
          });
        }
        break;
      }

      // Late-game Dog-Thing betrayal reveal if untested mimic!
      if (
        comp.isThingMimic &&
        !comp.arcticBloodTestedClean &&
        state.dayNumber >= 3 &&
        (isNight || state.arcticPowerOutage) &&
        rng() < 0.28
      ) {
        comp.active = false;
        comp.status = 'dead';
        comp.departedReason = 'Revealed itself as a Dog-Thing in camp';
        const hasFireWeapon = /flamethrower|blowtorch|flare|molotov|dynamite/i.test(owner.weaponId);
        const surviveScore = owner.str + owner.dex + (hasFireWeapon ? 5 : 0) + rng() * 5;
        if (surviveScore >= 11) {
          owner.insanityPoints = Math.min(owner.insanityThreshold, owner.insanityPoints + 1);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: owner.location,
            text: `KENNEL DOG-THING REVEAL! While ${owner.name} rests in ${locLabels[owner.location]}, ${comp.name} the ${comp.species} splits open in a nightmare of snapping tendons—only frantic reflexes${hasFireWeapon ? ' and roaring flames' : ''} let ${owner.name} destroy the mimic and survive!`,
            involvedIds: [owner.id],
          });
        } else {
          owner.criticalInjuries.push({
            id: makeEntryId(),
            kind: 'wound',
            woundType: 'laceration',
            bodyPart: 'left arm',
            daysRemaining: 3,
            causedByName: `Kennel Dog-Thing (${comp.name})`,
          });
          owner.insanityPoints = Math.min(owner.insanityThreshold, owner.insanityPoints + 2);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: owner.location,
            text: `KENNEL DOG-THING AMBUSH! In the dark of ${locLabels[owner.location]}, ${owner.name}’s trusted ${comp.species} ${comp.name} peels open into a screeching Dog-Thing, slashing ${owner.name} badly before fleeing into the blizzard!`,
            involvedIds: [owner.id],
          });
          enforceAllCriticalInjuryIncapacitations(
            state,
            logs,
            `${isNight ? 'Night' : 'Day'} ${state.dayNumber}`,
            [owner.id]
          );
        }
        break;
      }
    }
  }

  return logs;
}

// ============================================================================
// 3. GODZILLA (TOKYO) LIVING KAIJU ECOSYSTEM & CUSTOM EPILOGUES
// ============================================================================

export type GodzillaAuraKind =
  | 'fallout'
  | 'mothra_scales'
  | 'ghidorah_storm'
  | 'hedorah_smog'
  | 'biollante_spores'
  | 'rodan_heat'
  | 'orbital_scan'
  | 'seismic_tremor'
  | 'alpha_roar';

export interface GuestKaijuDef {
  id: string;
  name: string;
  title: string;
  /** Threat tier against Godzilla (drives Nuclear Charge gain, District Destruction & Titan Clash lethality) */
  threatLevel: KaijuThreatLevel;
  /** Threat tier against tributes sharing its sector (Hedorah is High for Godzilla, Extreme for tributes!) */
  tributeThreatLevel: KaijuThreatLevel;
  auraKind: GodzillaAuraKind;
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

export const KAIJU_THREAT_LABEL: Record<KaijuThreatLevel, string> = {
  low: 'Low Threat',
  moderate: 'Moderate Threat',
  high: 'High Threat',
  extreme: 'Extreme Threat',
};

export interface KaijuClashThreatTuning {
  caughtChance: number;
  deathBase: number;
  injuryBase: number;
  nuclearChargeGain: number;
  clashDestruction: number;
}

export const TOKYO_DISTRICT_MAX_DAMAGE = 150;
export const GODZILLA_NUCLEAR_THRESHOLD = 131;

export function getGodzillaNuclearPercent(rawCharge?: number): number {
  const raw = Math.max(0, rawCharge ?? 0);
  return Math.min(100, Math.round((raw / GODZILLA_NUCLEAR_THRESHOLD) * 100));
}

export function getKaijuClashConfig(kaiju: GuestKaijuDef): KaijuClashThreatTuning {
  // Kaiju vs. Kaiju fights are BY FAR the biggest source of nuclear charge, district damage, and crossfire lethality!
  switch (kaiju.threatLevel) {
    case 'low':
      return {
        caughtChance: 0.72,
        deathBase: 0.50,
        injuryBase: 0.30,
        nuclearChargeGain: 14,
        clashDestruction: 50,
      };
    case 'moderate':
      return {
        caughtChance: 0.82,
        deathBase: 0.64,
        injuryBase: 0.26,
        nuclearChargeGain: 22,
        clashDestruction: 75,
      };
    case 'high':
      return {
        caughtChance: 0.90,
        deathBase: 0.76,
        injuryBase: 0.18,
        nuclearChargeGain: 30,
        clashDestruction: 100,
      };
    case 'extreme':
      return {
        caughtChance: 0.96,
        deathBase: 0.88,
        injuryBase: 0.10,
        nuclearChargeGain: 40,
        clashDestruction: 130,
      };
  }
}

export function getKaijuRoamDestruction(level: KaijuThreatLevel): number {
  switch (level) {
    case 'low':
      return 3;
    case 'moderate':
      return 6;
    case 'high':
      return 9;
    case 'extreme':
      return 13;
  }
}

export function getDistrictDestructionTier(val: number): 'Intact' | 'Damaged' | 'Ruined' {
  if (val >= 112) return 'Ruined';
  if (val >= 52) return 'Damaged';
  return 'Intact';
}

export function getDistrictDestructionPercent(val: number): number {
  return Math.min(100, Math.max(0, Math.round((val / TOKYO_DISTRICT_MAX_DAMAGE) * 100)));
}

interface MilitaryAssaultTierDef {
  tier: 1 | 2 | 3 | 4;
  tierLabel: string;
  name: string;
  weight: number;
  areaDamage: number;
  nuclearCharge: number;
  caughtChance: number;
  deathBase: number;
  injuryBase: number;
  injuryKind: 'burn' | 'blunt';
  introText: (kaijuName: string, locLabel: string) => string;
  deathCause: (kaijuName: string) => string;
  injuryText: (name: string, poss: string, partLabel: string, kaijuName: string) => string;
  escapeText: (name: string, kaijuName: string, sheltered: boolean) => string;
}

const MILITARY_ASSAULT_TIERS: MilitaryAssaultTierDef[] = [
  {
    tier: 1,
    tierLabel: 'Tier 1 — Light Assault',
    name: 'JSDF Apache Recon Strike',
    weight: 35,
    areaDamage: 6,
    nuclearCharge: 3,
    caughtChance: 0.34,
    deathBase: 0.20,
    injuryBase: 0.26,
    injuryKind: 'blunt',
    introText: (k, loc) =>
      `JSDF MILITARY ASSAULT [TIER 1 — LIGHT]: A flight of JSDF Apache attack helicopters swoops low over ${loc}, peppering ${k} with autocannon bursts and light rockets!`,
    deathCause: (k) => `killed in the crossfire of a JSDF Apache Recon Strike against ${k}`,
    injuryText: (n, poss, part, k) =>
      `${n} is peppered across ${poss} ${part} by ricocheting autocannon shrapnel during the JSDF Apache strike on ${k}!`,
    escapeText: (n, k, sh) =>
      sh
        ? `${n} rides out the rattling JSDF helicopter strafe safely inside the underground subway platform while gunships harass ${k} overhead.`
        : `${n} ducks beneath a concrete arcade awning as JSDF helicopters strafe ${k} down the boulevard.`,
  },
  {
    tier: 2,
    tierLabel: 'Tier 2 — Moderate Assault',
    name: 'JSDF Type-90 Tank & Maser Battery',
    weight: 33,
    areaDamage: 11,
    nuclearCharge: 5,
    caughtChance: 0.48,
    deathBase: 0.32,
    injuryBase: 0.30,
    injuryKind: 'burn',
    introText: (k, loc) =>
      `JSDF MILITARY ASSAULT [TIER 2 — MODERATE]: Armored Type-90 tank columns and mobile Maser cannons roll into ${loc}, lighting up ${k} with crackling electrical beams and heavy artillery shells!`,
    deathCause: (k) => `caught in a JSDF Type-90 Tank & Maser Battery barrage against ${k}`,
    injuryText: (n, poss, part, k) =>
      `${n} suffers scorching electrical burns across ${poss} ${part} from a stray JSDF Maser discharge aimed at ${k}!`,
    escapeText: (n, k, sh) =>
      sh
        ? `Thunderous JSDF tank volleys rattle the subway ceiling, but ${n} stays safely sheltered underground as Maser beams hammer ${k}!`
        : `${n} sprints behind a steel transit barrier as JSDF Maser cannons and tank shells rock ${k} nearby!`,
  },
  {
    tier: 3,
    tierLabel: 'Tier 3 — Heavy Assault',
    name: 'Super-X Aerial Gunship & Cruise Missile Salvo',
    weight: 22,
    areaDamage: 17,
    nuclearCharge: 8,
    caughtChance: 0.62,
    deathBase: 0.46,
    injuryBase: 0.32,
    injuryKind: 'burn',
    introText: (k, loc) =>
      `JSDF MILITARY ASSAULT [TIER 3 — HEAVY]: The armored Super-X gunship descends through the clouds over ${loc} backed by F-15 cruise missile salvos, engulfing ${k} in deafening cadmium-flare explosions!`,
    deathCause: (k) => `blasted apart in a JSDF Super-X & Cruise Missile Salvo against ${k}`,
    injuryText: (n, poss, part, k) =>
      `${n} is blasted backward by a Super-X missile shockwave aimed at ${k}, scorching ${poss} ${part}!`,
    escapeText: (n, k, sh) =>
      sh
        ? `Even as Super-X cruise missiles shake the streets above, ${n} hunkers unscathed inside the reinforced subway vault while ${k} roars in fury!`
        : `${n} dives into a sunken parking garage just as Super-X cruise missiles detonate all around ${k}!`,
  },
  {
    tier: 4,
    tierLabel: 'Tier 4 — Massive Assault',
    name: 'Full JSDF/Monarch Defense Protocol',
    weight: 10,
    areaDamage: 25,
    nuclearCharge: 12,
    caughtChance: 0.76,
    deathBase: 0.62,
    injuryBase: 0.28,
    injuryKind: 'burn',
    introText: (k, loc) =>
      `JSDF MILITARY ASSAULT [TIER 4 — MASSIVE]: Emergency sirens shriek across ${loc} as the FULL JSDF/Monarch Defense Protocol unleashes Super-X2 mirror-cannons, stealth bombers, and heavy Maser divisions in an all-out bombardment against ${k}!`,
    deathCause: (k) => `obliterated in the Full JSDF/Monarch Defense Protocol bombardment of ${k}`,
    injuryText: (n, poss, part, k) =>
      `${n} is torn across ${poss} ${part} by white-hot shrapnel and reflected energy fire during the all-out JSDF bombardment of ${k}!`,
    escapeText: (n, k, sh) =>
      sh
        ? `Concrete dust rains from the subway ceiling, yet ${n} survives the full-scale JSDF/Monarch bombardment of ${k} intact underground!`
        : `${n} miraculously weaves through falling steel and blinding flare-smoke as the full JSDF/Monarch fleet hammers ${k}!`,
  },
];

function pickMilitaryAssaultTier(rng: () => number): MilitaryAssaultTierDef {
  const total = MILITARY_ASSAULT_TIERS.reduce((s, t) => s + t.weight, 0);
  let r = rng() * total;
  for (const t of MILITARY_ASSAULT_TIERS) {
    r -= t.weight;
    if (r <= 0) return t;
  }
  return MILITARY_ASSAULT_TIERS[0];
}

export const GODZILLA_GUEST_KAIJU: GuestKaijuDef[] = [
  {
    id: 'ghidorah',
    name: 'King Ghidorah',
    title: 'The Three-Headed Golden Terror',
    threatLevel: 'extreme',
    tributeThreatLevel: 'extreme',
    auraKind: 'ghidorah_storm',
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
    threatLevel: 'moderate',
    tributeThreatLevel: 'moderate',
    auraKind: 'mothra_scales',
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
    threatLevel: 'extreme',
    tributeThreatLevel: 'extreme',
    auraKind: 'orbital_scan',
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
    threatLevel: 'moderate',
    tributeThreatLevel: 'moderate',
    auraKind: 'rodan_heat',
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
    threatLevel: 'low',
    tributeThreatLevel: 'low',
    auraKind: 'seismic_tremor',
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
    threatLevel: 'high',
    tributeThreatLevel: 'high',
    auraKind: 'orbital_scan',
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
    threatLevel: 'moderate',
    tributeThreatLevel: 'moderate',
    auraKind: 'alpha_roar',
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
    threatLevel: 'high',
    tributeThreatLevel: 'extreme',
    auraKind: 'hedorah_smog',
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
    threatLevel: 'extreme',
    tributeThreatLevel: 'extreme',
    auraKind: 'biollante_spores',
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
      militaryHistory: [],
      totalRampageChecks: 0,
      totalRampageKills: 0,
      totalRampageInjuries: 0,
      totalRampageEscapes: 0,
      totalCrossfireCaught: 0,
      totalCrossfireSurvived: 0,
      totalCrossfireInjured: 0,
      totalCrossfireKilled: 0,
      totalMilitaryEncounters: 0,
      totalMilitaryKills: 0,
      totalMilitaryInjuries: 0,
      tributeSurvivalStats: [],
    };
  }
  const ledger = state.kaijuLedger;
  if (!ledger.militaryHistory) ledger.militaryHistory = [];
  if (ledger.totalMilitaryEncounters === undefined) ledger.totalMilitaryEncounters = 0;
  if (ledger.totalMilitaryKills === undefined) ledger.totalMilitaryKills = 0;
  if (ledger.totalMilitaryInjuries === undefined) ledger.totalMilitaryInjuries = 0;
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
      militaryEncounters: [],
    });
  }
  ledger.godzillaLocation = state.godzillaLocation ?? null;
  ledger.godzillaAlive = state.godzillaAlive !== false;
  ledger.godzillaNuclearCharge = getGodzillaNuclearPercent(state.godzillaNuclearCharge);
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
      militaryEncounters: [],
    };
    ledger.kaijuEntries.push(entry);
  }
  if (!entry.killedTributes) entry.killedTributes = [];
  if (!entry.militaryEncounters) entry.militaryEncounters = [];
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
    godzillaNuclearCharge: getGodzillaNuclearPercent(state.godzillaNuclearCharge),
    activeGuestKaiju: state.activeGuestKaiju ? { ...state.activeGuestKaiju } : null,
    kaijuEntries: ledger.kaijuEntries.map((e) => ({
      ...e,
      killedTributes: (e.killedTributes ?? []).map((v) => ({ ...v })),
      militaryEncounters: (e.militaryEncounters ?? []).map((m) => ({
        ...m,
        casualtyNames: [...m.casualtyNames],
      })),
    })),
    crossfireHistory: ledger.crossfireHistory.map((c) => ({
      ...c,
      survivorNames: [...c.survivorNames],
      casualtyNames: [...c.casualtyNames],
    })),
    militaryHistory: (ledger.militaryHistory ?? []).map((m) => ({
      ...m,
      casualtyNames: [...m.casualtyNames],
    })),
    totalRampageChecks: ledger.totalRampageChecks,
    totalRampageKills: ledger.totalRampageKills,
    totalRampageInjuries: ledger.totalRampageInjuries,
    totalRampageEscapes: ledger.totalRampageEscapes,
    totalCrossfireCaught: ledger.totalCrossfireCaught,
    totalCrossfireSurvived: ledger.totalCrossfireSurvived,
    totalCrossfireInjured: ledger.totalCrossfireInjured,
    totalCrossfireKilled: ledger.totalCrossfireKilled,
    totalMilitaryEncounters: ledger.totalMilitaryEncounters ?? 0,
    totalMilitaryKills: ledger.totalMilitaryKills ?? 0,
    totalMilitaryInjuries: ledger.totalMilitaryInjuries ?? 0,
    tributeSurvivalStats: syncedTributeStats,
  };
}

export function initGodzillaEcosystem(state: EngineState, rng: () => number): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  if (!state.tokyoDistrictDestruction) {
    state.tokyoDistrictDestruction = { forest: 0, field: 0, lake: 0 };
  }
  if (!state.godzillaSectorAftermath) {
    state.godzillaSectorAftermath = {};
  }
  if (!state.tokyoGroundRelics) {
    state.tokyoGroundRelics = [];
  }
  if (state.godzillaNuclearCharge === undefined) {
    state.godzillaNuclearCharge = 0;
  }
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
  state.godzillaMeltdownTriggered = false;
  state.godzillaOrcasSpawned = 0;
  const ledger = ensureKaijuLedger(state);
  const gz = ledger.kaijuEntries.find((e) => e.kaijuId === 'godzilla');
  if (gz) gz.currentLocation = state.godzillaLocation;
}

/**
 * Adds nuclear energy to Godzilla's reactor core (0..GODZILLA_NUCLEAR_THRESHOLD, displayed as 0..100%).
 * Reaching 100% triggers the early Burning Godzilla Meltdown state!
 */
export function addGodzillaNuclearCharge(
  state: EngineState,
  amount: number,
  logs?: LogEntry[],
  makeEntryId?: () => string,
  reasonLabel?: string
): boolean {
  if (state.config.arenaThemeId !== 'godzilla_tokyo' || state.godzillaAlive === false || state.finalEventOccurred) {
    return false;
  }
  const prevRaw = Math.max(0, Math.round(state.godzillaNuclearCharge ?? 0));
  const prevPct = getGodzillaNuclearPercent(prevRaw);
  const nextRaw = Math.min(GODZILLA_NUCLEAR_THRESHOLD, Math.max(0, prevRaw + Math.round(amount)));
  const nextPct = getGodzillaNuclearPercent(nextRaw);
  state.godzillaNuclearCharge = nextRaw;
  const ledger = ensureKaijuLedger(state);
  ledger.godzillaNuclearCharge = nextPct;

  if (
    state.config.godzillaMeltdownEnabled !== false &&
    nextRaw >= GODZILLA_NUCLEAR_THRESHOLD &&
    !state.godzillaMeltdownTriggered
  ) {
    state.godzillaMeltdownTriggered = true;
    ledger.godzillaStatusNote = 'CRITICAL MELTDOWN (100% — Burning Godzilla Imminent!)';
    if (logs && makeEntryId) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: state.godzillaLocation ?? 'cornucopia',
        text: `THERMONUCLEAR CRITICALITY (100%)!! ${reasonLabel ? `${reasonLabel} pushes ` : ''}Godzilla’s dorsal plates blaze molten crimson as his nuclear heart enters runaway MELTDOWN—Burning Godzilla is imminent!`,
      });
    }
    return true;
  }
  if (nextPct >= 70 && prevPct < 70 && logs && makeEntryId) {
    ledger.godzillaStatusNote = `Overcharged (${nextPct}% Nuclear Charge)`;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: state.godzillaLocation ?? 'cornucopia',
      text: `REACTOR WARNING (${nextPct}%): Cracks of glowing orange magma flare across Godzilla’s hide as his nuclear charge surges dangerously close to meltdown!`,
    });
  }
  return false;
}

/**
 * Applies Kaiju destruction points to an outer Tokyo district (0..200 scale: Intact 0-69 -> Damaged 70-149 -> Ruined 150-200).
 */
export function applyTokyoDistrictDestruction(
  state: EngineState,
  loc: LocationId,
  amount: number,
  sourceName: string,
  logs?: LogEntry[],
  makeEntryId?: () => string
): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  if (loc !== 'forest' && loc !== 'field' && loc !== 'lake') return;
  if (!state.tokyoDistrictDestruction) {
    state.tokyoDistrictDestruction = { forest: 0, field: 0, lake: 0 };
  }
  const prev = state.tokyoDistrictDestruction[loc] ?? 0;
  const prevTier = getDistrictDestructionTier(prev);
  const next = Math.min(TOKYO_DISTRICT_MAX_DAMAGE, Math.max(0, prev + Math.round(amount)));
  state.tokyoDistrictDestruction[loc] = next;
  const nextTier = getDistrictDestructionTier(next);
  const pct = getDistrictDestructionPercent(next);

  if (logs && makeEntryId && prevTier !== nextTier) {
    const arena = getArenaTheme('godzilla_tokyo');
    const locLabel = arena.locationLabels[loc];
    if (nextTier === 'Damaged') {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: loc,
        text: `DISTRICT DAMAGED (${pct}%): ${sourceName}’s rampage shatters skyscrapers and power grids across ${locLabel}, turning avenues into treacherous rubble!`,
      });
    } else if (nextTier === 'Ruined') {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: loc,
        text: `DISTRICT RUINED (${pct}%): ${sourceName} levels ${locLabel} into smoking ash and exposed steel—wiping out rooftop hiding spots and local caches!`,
      });
    }
  }
}

/**
 * Drops a harvestable Kaiju Clash Relic in the smoking aftermath of a Godzilla vs. Kaiju Clash!
 */
export function dropKaijuClashRelic(
  state: EngineState,
  kaiju: GuestKaijuDef,
  loc: LocationId,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return;
  if (!state.tokyoGroundRelics) state.tokyoGroundRelics = [];
  // Avoid cluttering a district with more than 2 ground relics
  if (state.tokyoGroundRelics.length >= 3) return;

  const relicByKaiju: Record<
    string,
    { id: 'g_cell_regen' | 'dorsal_bone_axe' | 'mechagodzilla_plating' | 'mothra_silk_cloak'; name: string; shortDesc: string }
  > = {
    king_kong: {
      id: 'dorsal_bone_axe',
      name: 'Charged Dorsal-Bone Axe',
      shortDesc: '+3.0 combat power charged with atomic energy',
    },
    mechagodzilla: {
      id: 'mechagodzilla_plating',
      name: 'Mechagodzilla Titanium Plating',
      shortDesc: '+2.5 combat defense & nearly halves Kaiju rampage death risk',
    },
    gigan: {
      id: 'mechagodzilla_plating',
      name: 'Mechagodzilla Titanium Plating',
      shortDesc: '+2.5 combat defense & nearly halves Kaiju rampage death risk',
    },
    anguirus: {
      id: 'mechagodzilla_plating',
      name: 'Mechagodzilla Titanium Plating',
      shortDesc: '+2.5 combat defense & nearly halves Kaiju rampage death risk',
    },
    mothra: {
      id: 'mothra_silk_cloak',
      name: 'Mothra Luminous Silk Cloak',
      shortDesc: '+1.5 combat & wards off atomic fallout and Kaiju hazards',
    },
    rodan: {
      id: 'mothra_silk_cloak',
      name: 'Mothra Luminous Silk Cloak',
      shortDesc: '+1.5 combat & wards off atomic fallout and Kaiju hazards',
    },
    biollante: {
      id: 'g_cell_regen',
      name: 'G-Cell Bio-Regen Sample',
      shortDesc: '+1.5 combat & auto-mends critical injuries (slight radiation flare risk)',
    },
    hedorah: {
      id: 'g_cell_regen',
      name: 'G-Cell Bio-Regen Sample',
      shortDesc: '+1.5 combat & auto-mends critical injuries (slight radiation flare risk)',
    },
    ghidorah: {
      id: 'dorsal_bone_axe',
      name: 'Charged Dorsal-Bone Axe',
      shortDesc: '+3.0 combat power charged with atomic energy',
    },
  };

  const chosen = relicByKaiju[kaiju.id] ?? {
    id: 'g_cell_regen' as const,
    name: 'G-Cell Bio-Regen Sample',
    shortDesc: '+1.5 combat & auto-mends critical injuries (slight radiation flare risk)',
  };

  // Skip if same relic already lying on ground
  if (state.tokyoGroundRelics.some((r) => r.id === chosen.id)) return;

  state.tokyoGroundRelics.push({
    ...chosen,
    location: loc,
  });
  const arena = getArenaTheme('godzilla_tokyo');
  logs.push({
    id: makeEntryId(),
    category: 'supply',
    locationId: loc,
    text: `CLASH AFTERMATH SALVAGE! Amid the smoking craters of ${arena.locationLabels[loc]}, a glowing ${chosen.name} (${chosen.shortDesc}) lies ready to be harvested by any brave tribute!`,
  });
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
    const era = state.config.godzillaKaijuEra ?? 'all';
    const monsterverseIds = new Set(['ghidorah', 'mothra', 'rodan', 'mechagodzilla', 'kong', 'muto', 'shimo', 'skar_king']);
    const classicTohoIds = new Set(['ghidorah', 'mothra', 'rodan', 'mechagodzilla', 'destoroyah', 'gigan', 'biollante', 'anguirus', 'spacegodzilla', 'hedorah']);
    const eraFiltered = GODZILLA_GUEST_KAIJU.filter((k) => {
      if (unavailable.has(k.id)) return false;
      if (era === 'monsterverse') return monsterverseIds.has(k.id);
      if (era === 'classic_toho') return classicTohoIds.has(k.id);
      return true;
    });
    const avail = eraFiltered.length > 0 ? eraFiltered : GODZILLA_GUEST_KAIJU.filter((k) => !unavailable.has(k.id));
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
    threatLevel: chosen.threatLevel,
  };
  state.godzillaKaijuSpawnedIds = [...(state.godzillaKaijuSpawnedIds ?? []), chosen.id];
  state.godzillaKaijuJustArrived = true;

  // Immediate arrival destruction + aura stamp
  applyTokyoDistrictDestruction(state, spawnLoc, Math.round(getKaijuRoamDestruction(chosen.threatLevel) * 0.75), chosen.name);
  if (!state.godzillaSectorAftermath) state.godzillaSectorAftermath = {};
  state.godzillaSectorAftermath[spawnLoc] = {
    kind: chosen.auraKind,
    sourceName: chosen.name,
    turnsLeft: 2,
  };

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

  // If Godzilla and the active Guest Kaiju are ALREADY in the same sector (e.g., drawn together by an ORCA lure),
  // immediately erupt into a full Titan Clash instead of wandering apart!
  if (state.activeGuestKaiju && state.activeGuestKaiju.location === state.godzillaLocation) {
    const guestDef =
      GODZILLA_GUEST_KAIJU.find((k) => k.id === state.activeGuestKaiju!.id) ??
      GODZILLA_GUEST_KAIJU[0];
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: state.godzillaLocation,
      text: `Lured onto a collision course inside ${arena.locationLabels[state.godzillaLocation]}, Godzilla and ${guestDef.name} (${KAIJU_THREAT_LABEL[guestDef.threatLevel]}) lock eyes and unleash a shattering roar!`,
    });
    return {
      logs,
      clashKaiju: guestDef,
      clashLocation: state.godzillaLocation,
    };
  }

  // Tick lingering sector aftermath timers before stamping fresh Kaiju occupancy
  if (!state.godzillaSectorAftermath) state.godzillaSectorAftermath = {};
  for (const locKey of GODZILLA_OUTER_LOCS) {
    const af = state.godzillaSectorAftermath[locKey];
    if (af) {
      af.turnsLeft -= 1;
      if (af.turnsLeft <= 0) delete state.godzillaSectorAftermath[locKey];
    }
  }

  // 1. Godzilla movement roll (outer sectors only, never Cornucopia)
  const prevGzLoc = state.godzillaLocation;
  if (rng() < KAIJU_MOVE_CHANCE) {
    const otherOuter = GODZILLA_OUTER_LOCS.filter((l) => l !== prevGzLoc);
    const nextGzLoc = otherOuter[Math.floor(rng() * otherOuter.length)];
    // Leave 1-phase lingering atomic fallout in previous district
    state.godzillaSectorAftermath[prevGzLoc] = {
      kind: 'fallout',
      sourceName: 'Godzilla',
      turnsLeft: 1,
    };
    state.godzillaLocation = nextGzLoc;
    gzEntry.currentLocation = nextGzLoc;
    gzEntry.movesCount += 1;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: nextGzLoc,
      text: `Seismic footsteps rattle Tokyo as Godzilla marches from ${arena.locationLabels[prevGzLoc]} into ${arena.locationLabels[nextGzLoc]}, dorsal spines crackling with blue Cherenkov radiation!`,
    });
  } else {
    gzEntry.currentLocation = prevGzLoc;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: prevGzLoc,
      text: `Godzilla continues prowling through ${arena.locationLabels[prevGzLoc]}, his haunting roar echoing off the shattered skyscrapers.`,
    });
  }
  ledger.godzillaLocation = state.godzillaLocation;
  state.godzillaSectorAftermath[state.godzillaLocation] = {
    kind: 'fallout',
    sourceName: 'Godzilla',
    turnsLeft: 2,
  };
  applyTokyoDistrictDestruction(state, state.godzillaLocation, 6, 'Godzilla', logs, makeEntryId);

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
        locationId: prevKLoc,
        text: `${guestDef.name} (${KAIJU_THREAT_LABEL[guestDef.threatLevel]}) looms over ${arena.locationLabels[prevKLoc]}, claiming the shattered district as its territory.`,
      });
    } else if (rng() < KAIJU_MOVE_CHANCE) {
      const otherOuter = GODZILLA_OUTER_LOCS.filter((l) => l !== prevKLoc);
      const nextKLoc = otherOuter[Math.floor(rng() * otherOuter.length)];
      // Leave 1-phase lingering aura aftermath in previous sector
      state.godzillaSectorAftermath[prevKLoc] = {
        kind: guestDef.auraKind,
        sourceName: guestDef.name,
        turnsLeft: 1,
      };
      state.activeGuestKaiju = {
        ...state.activeGuestKaiju,
        location: nextKLoc,
        threatLevel: guestDef.threatLevel,
      };
      guestEntry.currentLocation = nextKLoc;
      guestEntry.movesCount += 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: nextKLoc,
        text: `${guestDef.name} (${KAIJU_THREAT_LABEL[guestDef.threatLevel]}) ${guestDef.roamMoveVerb} ${arena.locationLabels[nextKLoc]}!`,
      });
    } else {
      guestEntry.currentLocation = prevKLoc;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: prevKLoc,
        text: `${guestDef.name} (${KAIJU_THREAT_LABEL[guestDef.threatLevel]}) continues stalking amid the ruins of ${arena.locationLabels[prevKLoc]}.`,
      });
    }
    ledger.activeGuestKaiju = { ...state.activeGuestKaiju };
    state.godzillaSectorAftermath[state.activeGuestKaiju.location] = {
      kind: guestDef.auraKind,
      sourceName: guestDef.name,
      turnsLeft: 2,
    };
    applyTokyoDistrictDestruction(
      state,
      state.activeGuestKaiju.location,
      getKaijuRoamDestruction(guestDef.threatLevel),
      guestDef.name,
      logs,
      makeEntryId
    );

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

function getGuestTributeRampageOdds(tributeThreat: KaijuThreatLevel): {
  checkChance: number;
  deathBase: number;
  injuryBase: number;
} {
  switch (tributeThreat) {
    case 'low':
      return { checkChance: 0.30, deathBase: 0.26, injuryBase: 0.28 };
    case 'moderate':
      return { checkChance: 0.40, deathBase: 0.38, injuryBase: 0.32 };
    case 'high':
      return { checkChance: 0.50, deathBase: 0.50, injuryBase: 0.34 };
    case 'extreme':
      return { checkChance: 0.62, deathBase: 0.64, injuryBase: 0.30 };
  }
}

/**
 * Runs Tokyo Subway Shelters, threat-scaled Kaiju survival checks, Per-Kaiju Sector Auras & Aftermath,
 * Destructible District hazards, Kaiju Bio-Harvesting & JSDF Air-Drops, and the Monarch ORCA Bio-Acoustic Lure.
 * Returns any ORCA-lured Kaiju Clash so the simulator can immediately run the Titan Clash event!
 */
export function runGodzillaSectorHazards(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string,
  targetLogs: LogEntry[],
  cb: KaijuSurvivalCallbacks,
  phaseLabel = 'Arena Phase'
): { orcaClashKaiju?: GuestKaijuDef; orcaClashLocation?: LocationId } {
  if (state.config.arenaThemeId !== 'godzilla_tokyo' || state.finalEventOccurred) {
    return {};
  }
  initGodzillaEcosystem(state, rng);
  if (!state.godzillaAlive) return {};

  const arena = getArenaTheme('godzilla_tokyo');
  const ledger = ensureKaijuLedger(state);
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  const ensureBs = (t: TributeState) => {
    if (!t.biomeState) t.biomeState = {};
    return t.biomeState;
  };

  // Clear per-phase subway shelter flag & tick temporary Godzilla buffs/debuffs
  for (const t of living) {
    const bs = ensureBs(t);
    bs.inSubwayShelter = false;
    if ((bs.radiationSicknessTurns ?? 0) > 0) bs.radiationSicknessTurns = (bs.radiationSicknessTurns ?? 1) - 1;
    if ((bs.mothraBlessingTurns ?? 0) > 0) bs.mothraBlessingTurns = (bs.mothraBlessingTurns ?? 1) - 1;
    if ((bs.biollanteTangledTurns ?? 0) > 0) bs.biollanteTangledTurns = (bs.biollanteTangledTurns ?? 1) - 1;
    if ((bs.kongAdrenalineTurns ?? 0) > 0) bs.kongAdrenalineTurns = (bs.kongAdrenalineTurns ?? 1) - 1;
  }

  // --- A. TOKYO SUBWAY SHELTERS & FOXHOLE TRUCES ---
  const kaijuLocs = new Set<LocationId>();
  if (state.godzillaLocation) kaijuLocs.add(state.godzillaLocation);
  if (state.activeGuestKaiju) kaijuLocs.add(state.activeGuestKaiju.location);

  for (const kLoc of kaijuLocs) {
    const residents = living.filter((t) => t.alive && t.location === kLoc);
    const sheltered: TributeState[] = [];
    for (const t of residents) {
      const shelterChance = t.courage === 'cowardly' ? 0.52 : t.int >= 2 ? 0.42 : 0.24;
      if (rng() < shelterChance) {
        ensureBs(t).inSubwayShelter = true;
        sheltered.push(t);
      }
    }
    if (sheltered.length >= 2) {
      // Find two non-allied tributes sheltering together in the same subway tunnel!
      const pairA = sheltered[0];
      const pairB = sheltered.find(
        (o) =>
          o.id !== pairA.id &&
          !(pairA.teamId && pairA.teamId === o.teamId)
      );
      if (pairB) {
        const kName =
          state.godzillaLocation === kLoc
            ? 'Godzilla'
            : state.activeGuestKaiju?.name ?? 'a Kaiju';
        const hostile =
          pairA.hatedTributes.some((h) => h.targetId === pairB.id) ||
          pairB.hatedTributes.some((h) => h.targetId === pairA.id) ||
          (pairA.morality === 'evil' && pairB.morality === 'evil');
        if (!hostile && rng() < 0.65) {
          pairA.treatedWater = Math.min(2, pairA.treatedWater + 0.5);
          pairB.treatedWater = Math.min(2, pairB.treatedWater + 0.5);
          targetLogs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: kLoc,
            text: `SUBWAY FOXHOLE TRUCE! Huddled inside a shaking ${arena.locationLabels[kLoc]} metro tunnel while ${kName} stomps overhead, rivals ${pairA.name} and ${pairB.name} lower their weapons, share emergency water, and hold a tense truce until the titan passes.`,
            involvedIds: [pairA.id, pairB.id],
          });
        } else {
          // Claustrophobic subway tunnel standoff forces one back to the surface!
          const pushed = pairA.str >= pairB.str ? pairB : pairA;
          const pusher = pushed.id === pairA.id ? pairB : pairA;
          ensureBs(pushed).inSubwayShelter = false;
          targetLogs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: kLoc,
            text: `SUBWAY TUNNEL STANDOFF! Cornered in a dark ${arena.locationLabels[kLoc]} metro shelter while ${kName} roars above, ${pusher.name} shoves rival ${pushed.name} back up the stairwell into the open rubble!`,
            involvedIds: [pusher.id, pushed.id],
          });
        }
      }
    } else if (sheltered.length === 1 && rng() < 0.55) {
      const s = sheltered[0];
      targetLogs.push({
        id: makeEntryId(),
        category: 'movement',
        locationId: kLoc,
        text: `SUBWAY SHELTER: Hearing civil-defense sirens wail over ${arena.locationLabels[kLoc]}, ${s.name} ducks into an underground metro platform for cover against the Kaiju overhead.`,
        involvedIds: [s.id],
      });
    }
  }

  const getProtectionMultiplier = (t: TributeState): number => {
    const bs = t.biomeState;
    let mult = 1.0;
    if (bs?.inSubwayShelter) mult *= 0.50;
    if (bs?.hasSeismicBeacon) mult *= 0.60;
    if (bs?.kaijuRelicId === 'mechagodzilla_plating') mult *= 0.62;
    if (bs?.kaijuRelicId === 'mothra_silk_cloak') mult *= 0.68;
    if ((bs?.mothraBlessingTurns ?? 0) > 0) mult *= 0.70;
    if (t.hasBiomeCraftedItem) mult *= 0.82;
    if ((bs?.biollanteTangledTurns ?? 0) > 0) mult *= 1.25;
    return Math.max(0.30, Math.min(1.4, mult));
  };

  // --- B. GODZILLA SECTOR RAMPAGE CHECKS (EQUIVALENT TO MODERATE THREAT KAIJU) ---
  if (state.godzillaLocation) {
    const gzLoc = state.godzillaLocation;
    const gzEntry = getOrCreateKaijuEntry(ledger, 'godzilla', 'Godzilla', gzLoc, 'Game Start');
    const gzLocLabel = arena.locationLabels[gzLoc];
    const inGzSector = living.filter((t) => t.alive && t.location === gzLoc);
    const gzOdds = getGuestTributeRampageOdds('moderate');
    const gzAlign = state.config.godzillaAlignment ?? 'neutral';
    const gzAlignMult = gzAlign === 'protector' ? 0.45 : gzAlign === 'destroyer' ? 1.45 : 1.0;
    for (const t of inGzSector) {
      const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
      if (stillAliveCount <= 1) break;
      const prot = getProtectionMultiplier(t);
      if (rng() > gzOdds.checkChance * gzAlignMult * Math.min(1.2, Math.max(0.45, prot))) continue;

      gzEntry.rampageChecks += 1;
      ledger.totalRampageChecks += 1;
      const tStat = getOrCreateTributeKaijuStat(ledger, t);

      const d = Math.max(-4, Math.min(4, t.dex));
      const deathChance = Math.max(0.02, (gzOdds.deathBase * gzAlignMult - d * 0.03) * prot);
      const injuryChance = Math.max(0.08, (gzOdds.injuryBase - d * 0.032) * prot);
      const roll = rng();

      if (roll < deathChance) {
        const isAtomic = rng() < 0.55;
        const cause = isAtomic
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
          locationId: gzLoc,
          text: `Godzilla sweeps ${gzLocLabel}—${t.name} fails to evade his path and is ${cause}!`,
          involvedIds: [t.id],
          diedIds: [t.id],
          orangeEventIds: [t.id],
        });
        cb.kill(t, cause);
        if (isAtomic) {
          addGodzillaNuclearCharge(state, 2, targetLogs, makeEntryId, 'Unleashing atomic fire');
        }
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
        if (isBurn && rng() < 0.35) {
          addGodzillaNuclearCharge(state, 1, targetLogs, makeEntryId);
        }
      } else {
        gzEntry.rampageEscapes += 1;
        ledger.totalRampageEscapes += 1;
        tStat.rampageChecksSurvived += 1;
        targetLogs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: gzLoc,
          text: t.biomeState?.inSubwayShelter
            ? `Godzilla’s blazing blue atomic beam scorches ${gzLocLabel} overhead, but ${t.name} rides out the shockwave unscathed inside the underground subway shelter!`
            : `Godzilla’s blazing blue atomic beam scorches ${gzLocLabel}, forcing ${t.name} to dive behind a collapsed overpass just in time without a scratch.`,
          involvedIds: [t.id],
          orangeEventIds: [t.id],
        });
      }
    }
  }

  // --- C. ACTIVE GUEST KAIJU SECTOR RAMPAGE CHECKS (SCALED BY TRIBUTE THREAT LEVEL; HEDORAH = EXTREME!) ---
  if (state.activeGuestKaiju) {
    const guestDef = GODZILLA_GUEST_KAIJU.find((k) => k.id === state.activeGuestKaiju!.id);
    const kLoc = state.activeGuestKaiju.location;
    if (guestDef && kLoc !== state.godzillaLocation) {
      const kEntry = getOrCreateKaijuEntry(ledger, guestDef.id, guestDef.name, kLoc, 'Arena Event');
      const kLocLabel = arena.locationLabels[kLoc];
      const inGuestSector = living.filter((t) => t.alive && t.location === kLoc);
      const odds = getGuestTributeRampageOdds(guestDef.tributeThreatLevel);

      for (const t of inGuestSector) {
        const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
        if (stillAliveCount <= 1) break;

        // Mothra's benevolent Divine Scales: spares Good tributes and blesses them instead of killing them!
        if (guestDef.id === 'mothra' && t.morality === 'good') {
          if (rng() < 0.45) {
            const bs = ensureBs(t);
            bs.mothraBlessingTurns = 2;
            let healNote = '';
            if (t.criticalInjuries.length > 0) {
              t.criticalInjuries.shift();
              healNote = ' sealing a critical injury and';
            }
            targetLogs.push({
              id: makeEntryId(),
              category: 'gamemaker',
              locationId: kLoc,
              text: `MOTHRA’S DIVINE SCALES! Gliding gently above ${kLocLabel}, Mothra showers kind-hearted ${t.name} in shimmering golden dust—${healNote} granting Mothra’s Blessing (+1.5 defense & Kaiju ward for 2 phases)!`,
              involvedIds: [t.id],
            });
          }
          continue;
        }

        const prot = getProtectionMultiplier(t);
        if (rng() > odds.checkChance * Math.min(1.2, Math.max(0.45, prot))) continue;

        kEntry.rampageChecks += 1;
        ledger.totalRampageChecks += 1;
        const tStat = getOrCreateTributeKaijuStat(ledger, t);

        const d = Math.max(-4, Math.min(4, t.dex));
        const deathChance = Math.max(0.03, (odds.deathBase - d * 0.03) * prot);
        const injuryChance = Math.max(0.08, (odds.injuryBase - d * 0.032) * prot);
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
            locationId: kLoc,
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
            locationId: kLoc,
            text: t.biomeState?.inSubwayShelter
              ? `${guestDef.name} sweeps across ${kLocLabel}, but ${t.name} stays safely sheltered inside the underground metro tunnel!`
              : `${guestDef.name} sweeps across ${kLocLabel}—${t.name} ${escapeText}!`,
            involvedIds: [t.id],
            orangeEventIds: [t.id],
          });
        }
      }
    }
  }

  // --- C2. MULTI-TIER JSDF / MONARCH MILITARY ASSAULTS ON KAIJU SECTORS ---
  // Randomly strikes a sector currently occupied by Godzilla or the active Guest Kaiju.
  // Bigger assaults deal more area damage, build more nuclear charge on Godzilla, and pose higher crossfire risk
  // (though Kaiju vs. Kaiju fights remain by far the largest source of nuclear charge, area damage, and crossfire deaths!).
  const assaultTargets: { loc: LocationId; kaijuId: string; kaijuName: string; isGodzilla: boolean }[] = [];
  if (state.godzillaLocation) {
    assaultTargets.push({
      loc: state.godzillaLocation,
      kaijuId: 'godzilla',
      kaijuName: 'Godzilla',
      isGodzilla: true,
    });
  }
  if (state.activeGuestKaiju && state.activeGuestKaiju.location !== state.godzillaLocation) {
    assaultTargets.push({
      loc: state.activeGuestKaiju.location,
      kaijuId: state.activeGuestKaiju.id,
      kaijuName: state.activeGuestKaiju.name,
      isGodzilla: false,
    });
  }
  if (assaultTargets.length > 0 && rng() < 0.38) {
    const picked = assaultTargets[Math.floor(rng() * assaultTargets.length)];
    const tier = pickMilitaryAssaultTier(rng);
    const locLabel = arena.locationLabels[picked.loc];
    const inAssaultLoc = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive && t.location === picked.loc);

    targetLogs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: picked.loc,
      text: tier.introText(picked.kaijuName, locLabel),
      involvedIds: inAssaultLoc.map((t) => t.id),
      orangeEventIds: inAssaultLoc.map((t) => t.id),
    });

    applyTokyoDistrictDestruction(
      state,
      picked.loc,
      tier.areaDamage,
      tier.name,
      targetLogs,
      makeEntryId
    );

    const nuclearAdded = picked.isGodzilla ? tier.nuclearCharge : 0;
    if (picked.isGodzilla) {
      addGodzillaNuclearCharge(
        state,
        tier.nuclearCharge,
        targetLogs,
        makeEntryId,
        `${tier.name} bombarding Godzilla`
      );
    }

    const targetKaijuEntry = getOrCreateKaijuEntry(
      ledger,
      picked.kaijuId,
      picked.kaijuName,
      picked.loc,
      picked.isGodzilla ? 'Game Start' : phaseLabel
    );

    let milCaught = 0;
    let milEscaped = 0;
    let milInjured = 0;
    let milKilled = 0;
    const milCasualtyNames: string[] = [];

    for (const t of inAssaultLoc) {
      const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
      if (stillAliveCount <= 1) break;
      const prot = Math.max(0.55, getProtectionMultiplier(t));
      if (rng() > tier.caughtChance * Math.min(1.2, prot)) continue;

      milCaught += 1;
      const d = Math.max(-4, Math.min(4, t.dex));
      const deathChance = Math.max(0.06, (tier.deathBase - d * 0.022) * prot);
      const injuryChance = Math.max(0.08, (tier.injuryBase - d * 0.022) * prot);
      const roll = rng();
      const tp = getPronouns(t);
      const tStat = getOrCreateTributeKaijuStat(ledger, t);

      if (roll < deathChance) {
        const cause = tier.deathCause(picked.kaijuName);
        milKilled += 1;
        milCasualtyNames.push(t.name);
        tStat.alive = false;
        tStat.killedByKaiju = `${tier.name} (vs. ${picked.kaijuName})`;
        targetKaijuEntry.killedTributes = [
          ...(targetKaijuEntry.killedTributes ?? []),
          {
            tributeId: t.id,
            tributeName: t.name,
            district: t.district,
            phaseLabel,
            cause,
            context: 'military',
          },
        ];
        targetLogs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: picked.loc,
          text: `MILITARY CROSSFIRE! ${t.name} is ${cause} in ${locLabel}!`,
          involvedIds: [t.id],
          diedIds: [t.id],
          orangeEventIds: [t.id],
        });
        cb.kill(t, cause);
      } else if (roll < deathChance + injuryChance) {
        milInjured += 1;
        tStat.kaijuInjuries += 1;
        cb.injure(t, tier.injuryKind, (partLabel) =>
          tier.injuryText(t.name, tp.poss, partLabel, picked.kaijuName)
        );
      } else {
        milEscaped += 1;
        targetLogs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: picked.loc,
          text: tier.escapeText(t.name, picked.kaijuName, Boolean(t.biomeState?.inSubwayShelter)),
          involvedIds: [t.id],
          orangeEventIds: [t.id],
        });
      }
    }

    const militaryRecord = {
      id: makeEntryId(),
      phaseLabel,
      kaijuId: picked.kaijuId,
      kaijuName: picked.kaijuName,
      tier: tier.tier,
      assaultName: tier.name,
      location: picked.loc,
      locationLabel: locLabel,
      areaDamage: tier.areaDamage,
      nuclearChargeAdded: nuclearAdded,
      tributesCaught: milCaught,
      tributesEscaped: milEscaped,
      tributesInjured: milInjured,
      tributesKilled: milKilled,
      casualtyNames: milCasualtyNames,
    };
    targetKaijuEntry.militaryEncounters = [
      ...(targetKaijuEntry.militaryEncounters ?? []),
      militaryRecord,
    ];
    ledger.militaryHistory = [...(ledger.militaryHistory ?? []), militaryRecord];
    ledger.totalMilitaryEncounters = (ledger.totalMilitaryEncounters ?? 0) + 1;
    ledger.totalMilitaryKills = (ledger.totalMilitaryKills ?? 0) + milKilled;
    ledger.totalMilitaryInjuries = (ledger.totalMilitaryInjuries ?? 0) + milInjured;
  }

  // --- D. UNIQUE PER-KAIJU SECTOR AURAS & LINGERING AFTERMATH ---
  const stillLiving = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);

  for (const loc of GODZILLA_OUTER_LOCS) {
    const aura = state.godzillaSectorAftermath?.[loc];
    if (!aura) continue;
    const targets = stillLiving.filter((t) => t.alive && t.location === loc);
    if (targets.length === 0) continue;
    const locLabel = arena.locationLabels[loc];

    if (aura.kind === 'fallout') {
      const exposed = targets.filter(
        (t) => !t.hasBiomeCraftedItem && t.biomeState?.kaijuRelicId !== 'mothra_silk_cloak' && !t.biomeState?.inSubwayShelter
      );
      if (exposed.length > 0 && rng() < 0.28) {
        const victim = exposed[Math.floor(rng() * exposed.length)];
        const bs = ensureBs(victim);
        if (bs.hasAnebSyringe) {
          bs.hasAnebSyringe = false;
          bs.radiationSicknessTurns = 0;
          targetLogs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: loc,
            text: `ANEB COUNTERMEASURE! As Godzilla’s atomic fallout sweeps ${locLabel}, ${victim.name} injects a JSDF Anti-Nuclear Energy Bacteria syringe, neutralizing the radiation instantly!`,
            involvedIds: [victim.id],
          });
        } else {
          bs.radiationSicknessTurns = 2;
          targetLogs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: loc,
            text: `ATOMIC FALLOUT! Lingering blue Cherenkov dust from Godzilla blankets ${locLabel}—unshielded ${victim.name} develops Radiation Sickness (−1.2 combat for 2 phases)!`,
            involvedIds: [victim.id],
          });
        }
      }
    } else if (aura.kind === 'mothra_scales') {
      const blessedPool = targets.filter((t) => t.morality !== 'evil');
      const evilPool = targets.filter((t) => t.morality === 'evil' && t.isCamouflaged);
      if (blessedPool.length > 0 && rng() < 0.35) {
        const lucky = blessedPool[Math.floor(rng() * blessedPool.length)];
        const bs = ensureBs(lucky);
        bs.mothraBlessingTurns = 2;
        if (lucky.criticalInjuries.length > 0) lucky.criticalInjuries.shift();
        lucky.insanityPoints = Math.max(0, (lucky.insanityPoints ?? 0) - 1);
        targetLogs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: loc,
          text: `MOTHRA’S SHIMMERING SCALES! Drifting golden pollen across ${locLabel} calms ${lucky.name}’s nerves and bathes ${getPronouns(lucky).obj} in Mothra’s Blessing (+1.5 defense for 2 phases)!`,
          involvedIds: [lucky.id],
        });
      } else if (evilPool.length > 0) {
        const dazzled = evilPool[0];
        dazzled.isCamouflaged = false;
        targetLogs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: loc,
          text: `BLINDING DIVINE SCALES! Mothra’s luminous mist in ${locLabel} dazzles ruthless ambusher ${dazzled.name}, blowing ${getPronouns(dazzled).poss} cover!`,
          involvedIds: [dazzled.id],
        });
      }
    } else if (aura.kind === 'ghidorah_storm') {
      for (const t of targets) {
        if (t.isCamouflaged) t.isCamouflaged = false;
      }
      if (rng() < 0.32) {
        const zapped = targets[Math.floor(rng() * targets.length)];
        zapped.insanityPoints = (zapped.insanityPoints ?? 0) + 1;
        targetLogs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: loc,
          text: `GHIDORAH’S GOLDEN HURRICANE! Supercell gravity-lightning howls across ${locLabel}, shredding all camouflage and rattling ${zapped.name} beneath roaring golden thunder!`,
          involvedIds: [zapped.id],
        });
      }
    } else if (aura.kind === 'hedorah_smog') {
      if (rng() < 0.38) {
        const choked = targets[Math.floor(rng() * targets.length)];
        choked.untreatedWater = 0;
        choked.thirst = Math.min(choked.thirstThreshold, choked.thirst + 1);
        ensureBs(choked).radiationSicknessTurns = Math.max(ensureBs(choked).radiationSicknessTurns ?? 0, 1);
        targetLogs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: `HEDORAH’S CORROSIVE SMOG! Bilious yellow acid-fog lingers over ${locLabel}, fouling ${choked.name}’s water supplies and searing ${getPronouns(choked).poss} lungs!`,
          involvedIds: [choked.id],
        });
      }
    } else if (aura.kind === 'biollante_spores') {
      if (rng() < 0.35) {
        const snared = targets[Math.floor(rng() * targets.length)];
        ensureBs(snared).biollanteTangledTurns = 2;
        targetLogs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: `BIOLLANTE SPORE OVERGROWTH! Thorny rose-vines burst through the cracked pavement of ${locLabel}, tangling ${snared.name}’s footing (−1.0 agility for 2 phases)!`,
          involvedIds: [snared.id],
        });
      }
    } else if (aura.kind === 'rodan_heat') {
      if (rng() < 0.35) {
        const scorched = targets[Math.floor(rng() * targets.length)];
        scorched.thirst = Math.min(scorched.thirstThreshold, scorched.thirst + 1);
        targetLogs.push({
          id: makeEntryId(),
          category: 'weather',
          locationId: loc,
          text: `RODAN’S VOLCANIC UPDRAFT! Blistering ash-winds sweep ${locLabel}, parching ${scorched.name} with scorching heat!`,
          involvedIds: [scorched.id],
        });
      }
    } else if (aura.kind === 'orbital_scan') {
      const hidden = targets.filter((t) => t.isCamouflaged);
      if (hidden.length > 0) {
        const exposed = hidden[0];
        exposed.isCamouflaged = false;
        targetLogs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: loc,
          text: `ORBITAL TARGET-LOCK! ${aura.sourceName}’s crimson optical sensors sweep ${locLabel}, painting hidden ${exposed.name} and stripping ${getPronouns(exposed).poss} camouflage!`,
          involvedIds: [exposed.id],
        });
      }
    } else if (aura.kind === 'alpha_roar') {
      const braveTarget = targets.find((t) => t.courage === 'brave');
      if (braveTarget && rng() < 0.35) {
        ensureBs(braveTarget).kongAdrenalineTurns = 2;
        targetLogs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: loc,
          text: `KONG’S ALPHA ROAR! King Kong’s thunderous chest-beat over ${locLabel} ignites primal defiance in ${braveTarget.name} (+1.0 combat adrenaline for 2 phases)!`,
          involvedIds: [braveTarget.id],
        });
      }
    }
  }

  // --- E. DESTRUCTIBLE TOKYO DISTRICT EFFECTS ---
  for (const loc of ['forest', 'field', 'lake'] as const) {
    const destr = state.tokyoDistrictDestruction?.[loc] ?? 0;
    const tier = getDistrictDestructionTier(destr);
    const locTributes = stillLiving.filter((t) => t.alive && t.location === loc);
    if (locTributes.length === 0) continue;
    const locLabel = arena.locationLabels[loc];

    if (tier === 'Intact' && rng() < 0.14) {
      const finder = locTributes[Math.floor(rng() * locTributes.length)];
      finder.treatedFood = Math.min(15, finder.treatedFood + 2);
      finder.treatedWater = Math.min(2, finder.treatedWater + 1);
      targetLogs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: loc,
        text: `INTACT DISTRICT CACHE: Searching an undamaged convenience bunker in ${locLabel}, ${finder.name} salvages sealed rations and clean bottled water!`,
        involvedIds: [finder.id],
      });
    } else if (tier === 'Ruined') {
      for (const t of locTributes) {
        if (t.isCamouflaged) t.isCamouflaged = false;
      }
      if (rng() < 0.16) {
        const choked = locTributes[Math.floor(rng() * locTributes.length)];
        choked.thirst = Math.min(choked.thirstThreshold, choked.thirst + 1);
        const destrPct = getDistrictDestructionPercent(destr);
        targetLogs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: loc,
          text: `SMOKING TOKYO RUINS: With ${locLabel} leveled to ash (${destrPct}% ruined), ${choked.name} finds zero intact cover and struggles through blistering smoke!`,
          involvedIds: [choked.id],
        });
      }
    }
  }

  // --- F. KAIJU CLASH RELIC HARVESTING, G-CELL PASSIVE & JSDF EMERGENCY AIR-DROPS ---
  if (state.tokyoGroundRelics && state.tokyoGroundRelics.length > 0) {
    const remainingRelics: typeof state.tokyoGroundRelics = [];
    for (const relic of state.tokyoGroundRelics) {
      const claimers = stillLiving.filter(
        (t) => t.alive && t.location === relic.location && !t.biomeState?.kaijuRelicId
      );
      if (claimers.length > 0 && rng() < 0.72) {
        const claimer = claimers[Math.floor(rng() * claimers.length)];
        const bs = ensureBs(claimer);
        bs.kaijuRelicId = relic.id;
        bs.kaijuRelicName = relic.name;
        targetLogs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: relic.location,
          text: `KAIJU BIO-HARVEST! Braving the smoking debris of ${arena.locationLabels[relic.location]}, ${claimer.name} recovers the ${relic.name} (${relic.shortDesc})!`,
          involvedIds: [claimer.id],
        });
      } else {
        remainingRelics.push(relic);
      }
    }
    state.tokyoGroundRelics = remainingRelics;
  }

  // G-Cell Regeneration passive healing
  for (const t of stillLiving) {
    const bs = t.biomeState;
    if (bs?.kaijuRelicId === 'g_cell_regen' && t.criticalInjuries.length > 0 && rng() < 0.55) {
      t.criticalInjuries.shift();
      let flareNote = '';
      if (rng() < 0.18) {
        bs.radiationSicknessTurns = 1;
        flareNote = '—though a brief cellular radiation flare rattles them';
      }
      targetLogs.push({
        id: makeEntryId(),
        category: 'medical',
        locationId: t.location,
        text: `G-CELL REGENERATION! Infused Godzilla bio-cells surge through ${t.name}’s veins, rapidly knitting shut a critical injury${flareNote}!`,
        involvedIds: [t.id],
      });
    }
  }

  // JSDF Emergency Air-Drop (~15% per phase in outer districts)
  if (state.dayNumber >= 2 && rng() < 0.15) {
    const outerPool = stillLiving.filter((t) => t.location !== 'cornucopia');
    if (outerPool.length > 0) {
      const finder = outerPool[Math.floor(rng() * outerPool.length)];
      const bs = ensureBs(finder);
      const dropRoll = rng();
      if (dropRoll < 0.36 && !bs.hasSeismicBeacon) {
        bs.hasSeismicBeacon = true;
        targetLogs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          text: `JSDF AIR-DROP! ${finder.name} cracks open a parachuted Monarch supply crate in ${arena.locationLabels[finder.location]} and equips a Seismic Early-Warning Beacon (halves Kaiju rampage risk)!`,
          involvedIds: [finder.id],
        });
      } else if (dropRoll < 0.70 && !bs.hasAnebSyringe) {
        bs.hasAnebSyringe = true;
        if (finder.criticalInjuries.length > 0) {
          finder.criticalInjuries.shift();
          bs.radiationSicknessTurns = 0;
        }
        targetLogs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          text: `JSDF AIR-DROP! Recovering a medical canister in ${arena.locationLabels[finder.location]}, ${finder.name} secures an Anti-Nuclear Energy Bacteria (ANEB) Syringe against atomic fallout!`,
          involvedIds: [finder.id],
        });
      } else if (finder.weaponId !== 'gz_maser_cannon') {
        finder.weaponId = 'gz_maser_cannon';
        targetLogs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          text: `JSDF AIR-DROP! ${finder.name} uncrates a military-grade Super-X Maser Cannon dropped into ${arena.locationLabels[finder.location]}!`,
          involvedIds: [finder.id],
        });
      }
    }
  }

  // --- G. MONARCH ORCA BIO-ACOUSTIC LURE (SALVAGE/CRAFT & WEAPONIZE THE KAIJU!) ---
  const orcasSpawned = state.godzillaOrcasSpawned ?? 0;
  if (state.dayNumber >= 2 && orcasSpawned < 2 && rng() < 0.11) {
    let savvy = stillLiving.filter((t) => t.int >= 2 && !t.biomeState?.hasOrcaEmitter);
    if (savvy.length === 0) {
      savvy = stillLiving.filter((t) => t.int >= 1 && !t.biomeState?.hasOrcaEmitter);
    }
    if (savvy.length > 0) {
      const builder = savvy[Math.floor(rng() * savvy.length)];
      const bs = ensureBs(builder);
      bs.hasOrcaEmitter = true;
      bs.orcaCharges = 1;
      state.godzillaOrcasSpawned = orcasSpawned + 1;
      targetLogs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: builder.location,
        text: `MONARCH ORCA ACQUIRED!! Salvaging acoustic transponders in ${arena.locationLabels[builder.location]}, ${builder.name} assembles a working Monarch ORCA Bio-Acoustic Emitter—capable of luring a Kaiju straight into a rival’s district!`,
        involvedIds: [builder.id],
      });
    }
  }

  // Activate ORCA if a living tribute holds one!
  const orcaHolder = stillLiving.find(
    (t) => t.biomeState?.hasOrcaEmitter && (t.biomeState.orcaCharges ?? 0) > 0
  );
  if (orcaHolder && rng() < 0.45) {
    const bs = ensureBs(orcaHolder);
    const inHolderSectorGz = state.godzillaLocation === orcaHolder.location;
    const inHolderSectorGuest = state.activeGuestKaiju?.location === orcaHolder.location;

    // Pick a target outer sector occupied by hated rivals or non-allies!
    const targetSectorScores = GODZILLA_OUTER_LOCS.filter((l) => l !== orcaHolder.location).map((loc) => {
      const enemies = stillLiving.filter(
        (o) =>
          o.location === loc &&
          o.id !== orcaHolder.id &&
          !(orcaHolder.teamId && orcaHolder.teamId === o.teamId)
      );
      const hatedBonus = enemies.some((e) => orcaHolder.hatedTributes.some((h) => h.targetId === e.id)) ? 3 : 0;
      return { loc, score: enemies.length + hatedBonus, enemies };
    });
    targetSectorScores.sort((a, b) => b.score - a.score);
    const bestTarget = targetSectorScores[0];

    if (bestTarget && (bestTarget.score > 0 || inHolderSectorGz || inHolderSectorGuest)) {
      bs.orcaCharges = 0;
      bs.hasOrcaEmitter = false;
      const targetLoc = bestTarget.loc;
      const lureGuest =
        Boolean(state.activeGuestKaiju) &&
        (inHolderSectorGuest || (!inHolderSectorGz && state.activeGuestKaiju!.location !== targetLoc && rng() < 0.55));

      if (lureGuest && state.activeGuestKaiju) {
        const guestDef =
          GODZILLA_GUEST_KAIJU.find((k) => k.id === state.activeGuestKaiju!.id) ?? GODZILLA_GUEST_KAIJU[0];
        state.activeGuestKaiju = {
          ...state.activeGuestKaiju,
          location: targetLoc,
          threatLevel: guestDef.threatLevel,
        };
        ledger.activeGuestKaiju = { ...state.activeGuestKaiju };
        targetLogs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: orcaHolder.location,
          text: `ORCA BIO-ACOUSTIC LURE!! ${orcaHolder.name} broadcasts a piercing Alpha frequency from ${arena.locationLabels[orcaHolder.location]}—luring ${guestDef.name} directly into ${arena.locationLabels[targetLoc]}${bestTarget.enemies.length > 0 ? ` right onto ${bestTarget.enemies[0].name}’s position` : ''}!`,
          involvedIds: [orcaHolder.id, ...bestTarget.enemies.slice(0, 2).map((e) => e.id)],
        });
        if (state.godzillaLocation === targetLoc) {
          return { orcaClashKaiju: guestDef, orcaClashLocation: targetLoc };
        }
      } else if (state.godzillaLocation && state.godzillaLocation !== targetLoc) {
        state.godzillaLocation = targetLoc;
        ledger.godzillaLocation = targetLoc;
        const gzE = ledger.kaijuEntries.find((e) => e.kaijuId === 'godzilla');
        if (gzE) gzE.currentLocation = targetLoc;
        targetLogs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          locationId: orcaHolder.location,
          text: `ORCA BIO-ACOUSTIC LURE!! ${orcaHolder.name} transmits a roaring titan sonar ping from ${arena.locationLabels[orcaHolder.location]}—drawing Godzilla straight into ${arena.locationLabels[targetLoc]}${bestTarget.enemies.length > 0 ? ` to crush rival ${bestTarget.enemies[0].name}` : ''}!`,
          involvedIds: [orcaHolder.id, ...bestTarget.enemies.slice(0, 2).map((e) => e.id)],
        });
        if (state.activeGuestKaiju && state.activeGuestKaiju.location === targetLoc) {
          const guestDef =
            GODZILLA_GUEST_KAIJU.find((k) => k.id === state.activeGuestKaiju!.id) ?? GODZILLA_GUEST_KAIJU[0];
          return { orcaClashKaiju: guestDef, orcaClashLocation: targetLoc };
        }
      }
    }
  }

  return {};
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
