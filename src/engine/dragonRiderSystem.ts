import {
  ArenaThemeId,
  BodyPart,
  EngineState,
  LocationId,
  LogEntry,
  SimulationPage,
  TributeSnapshot,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns, pickRandom } from './weaponsAndText';
import type { PowerCombatProfile, PowerDamageKind } from './specialBiomeSystems';

export type DragonClass =
  | 'Strike Class'
  | 'Stoker Class'
  | 'Boulder Class'
  | 'Tidal Class'
  | 'Mystery Class'
  | 'Sharp Class'
  | 'Apex Alpha'
  | 'Hatchling & Runt';

export type DragonMechanicId =
  | 'night_strike_plasma'
  | 'storm_lightning'
  | 'wildfire_stoker'
  | 'glacier_frost'
  | 'magma_boulder'
  | 'sonic_thunder'
  | 'tidal_scald'
  | 'venom_acid'
  | 'mirage_stealth'
  | 'razor_wing'
  | 'alpha_command'
  | 'scrappy_hatchling';

export interface DragonMechanicMeta {
  label: string;
  summary: string;
}

export const DRAGON_MECHANIC_META: Record<DragonMechanicId, DragonMechanicMeta> = {
  night_strike_plasma: {
    label: 'Night Plasma Dive',
    summary: '+2.5 combat at Night and +2.0 armor-piercing vs Boulder dragons; −1.5 in Heatwaves. Can vanish into clouds to rescue its rider from one fatal blow.',
  },
  storm_lightning: {
    label: 'Storm Conduit',
    summary: '+2.5 combat in Thunderstorms and +1.5 vs Tidal dragons; −1.5 in Heatwaves. Channels lightning arcs across the sky.',
  },
  wildfire_stoker: {
    label: 'Living Inferno',
    summary: '+2.0 combat in Heatwaves and +1.5 vs Frost dragons; −1.5 in Rain or Sea-Stack Fjords. Searing flame cooks raw meat effortlessly.',
  },
  glacier_frost: {
    label: 'Glacial Breath',
    summary: '+2.5 combat in Freezing Nights and +2.0 vs Stoker/Fire dragons; −2.0 in Heatwaves or Ashen Caldera. Preserves food and chills pursuit.',
  },
  magma_boulder: {
    label: 'Lava-Forged Hide',
    summary: '+2.0 defense vs Sharp/Slash dragons and resists volcanic heat; −1.5 vs agile Strike dragons. Can shield its rider from one fatal strike under granite wings.',
  },
  sonic_thunder: {
    label: 'Sonic Shockwave',
    summary: '+3.0 combat vs Mystery/Stealth dragons by shattering mirages and ambush cover; −1.5 in dense Fog where echoes bounce wildly.',
  },
  tidal_scald: {
    label: 'Boiling Deluge',
    summary: '+2.5 combat in Rain or Sea-Stack Fjords and +2.0 vs Fire dragons; −2.0 in Heatwaves. Dives into fjords to fish effortlessly.',
  },
  venom_acid: {
    label: 'Corrosive Acid',
    summary: '+2.0 armor-melting bonus vs Boulder/Armored dragons; −1.5 in Freezing Nights as acid thickens.',
  },
  mirage_stealth: {
    label: 'Sky-Mirage Cloak',
    summary: '+2.0 combat in Fog or Night and slips past ambushes unseen; −2.5 vs Sonic dragons. Can phase behind mist to rescue its rider once.',
  },
  razor_wing: {
    label: 'Blade-Wing Sweep',
    summary: '+2.0 combat in open thermal skies (Caldera/Fjords); −1.5 in cramped Roosting Cliffs.',
  },
  alpha_command: {
    label: 'Apex Alpha Aura',
    summary: '+2.0 dominance bonus vs Lv ≤ 7 dragons and rescues its falling rider once—but suffers −2.0 against tiny Scrappy Hatchlings that slip beneath its reach!',
  },
  scrappy_hatchling: {
    label: 'Plucky Underdog',
    summary: 'Tiny, chaotic, and wildly underestimated: pilfers snacks from larger roosts, slips away from 45% of fatal strikes once, and triggers a +4.0 Giant-Slayer upset vs Lv 10+ Apex Titans!',
  },
};

export interface DragonSpeciesDef {
  id: string;
  speciesName: string;
  dragonClass: DragonClass;
  minLevel: number;
  maxLevel: number;
  strengths: string;
  weaknesses: string;
  mechanicId: DragonMechanicId;
  breathNoun: string;
  attackVerb: string;
  damageKind: PowerDamageKind;
  isRanged: boolean;
  description: string;
  tamingCue: string;
}

export const DRAGON_SPECIES_POOL: DragonSpeciesDef[] = [
  // === APEX ALPHAS & STRIKE LEGENDS (Lv 9–12) ===
  {
    id: 'night_wraith',
    speciesName: 'Obsidian Night-Wraith',
    dragonClass: 'Strike Class',
    minLevel: 9,
    maxLevel: 12,
    strengths: 'Supersonic nocturnal dives (+2.5 Night), armor-piercing plasma (+2.0 vs Boulder), cloud-veil rescue',
    weaknesses: 'Overheats in blinding Heatwaves (−1.5)',
    mechanicId: 'night_strike_plasma',
    breathNoun: 'violet acetylene-plasma blasts',
    attackVerb: 'stoops out of the clouds firing violet plasma at',
    damageKind: 'energy',
    isRanged: true,
    description: 'A sleek jet-black phantom dragon that dives faster than sound and fires superheated plasma bolts.',
    tamingCue: 'folds its obsidian wings in eerie silence, studying {name} with glowing emerald slits before pressing its snout against {poss} open palm',
  },
  {
    id: 'bewilder_colossus',
    speciesName: 'Glacier-Crown Alpha Colossus',
    dragonClass: 'Apex Alpha',
    minLevel: 10,
    maxLevel: 12,
    strengths: 'Apex command aura (+2.0 vs Lv ≤ 7 dragons), towering frost-tusk charge, mid-air rider catch',
    weaknesses: 'Massive silhouette struggles against nimble Lv 1–3 Hatchlings (−2.0)',
    mechanicId: 'alpha_command',
    breathNoun: 'mountain-splitting glacial breath',
    attackVerb: 'roars an alpha-command and unleashes a blizzard of jagged frost upon',
    damageKind: 'frost',
    isRanged: true,
    description: 'A colossal crowned titan whose reverberating roar cows lesser dragons and flash-freezes entire cliffsides.',
    tamingCue: 'shakes loose a cascade of frost from its ivory horns and bows its colossal brow in solemn recognition',
  },
  {
    id: 'stormcaller_skrill',
    speciesName: 'Stormcaller Lightning-Skrill',
    dragonClass: 'Strike Class',
    minLevel: 8,
    maxLevel: 11,
    strengths: 'Rides thunderheads (+2.5 in Thunderstorms), fries Tidal dragons (+1.5)',
    weaknesses: 'Static charge drains rapidly in dry Heatwaves (−1.5)',
    mechanicId: 'storm_lightning',
    breathNoun: 'forked white-hot lightning',
    attackVerb: 'channels a jagged storm-bolt straight down onto',
    damageKind: 'electric',
    isRanged: true,
    description: 'A metallic-spined storm predator that stores lightning along its wings and fires blinding arcs across the sky.',
    tamingCue: 'snaps blue sparks from its metallic dorsal spines until {name} grounds its crackling wingtip without flinching',
  },
  {
    id: 'sunfire_starwyrm',
    speciesName: 'Aether-Crown Solar Wyrm',
    dragonClass: 'Apex Alpha',
    minLevel: 9,
    maxLevel: 12,
    strengths: 'Blinding alpha radiance (+2.0 vs Lv ≤ 7 dragons), golden firestorms, mid-air rider rescue',
    weaknesses: 'Overconfident against tiny Scrappy Hatchlings (−2.0)',
    mechanicId: 'alpha_command',
    breathNoun: 'blinding solar dragonfire',
    attackVerb: 'unfurls blazing golden wings and bathes in searing solar fire',
    damageKind: 'burn',
    isRanged: true,
    description: 'An imperial golden-scaled wyrm trailing embers like falling stars across the caldera.',
    tamingCue: 'descends through a pillar of sunlit ash and lowers one radiant gilded shoulder for its new rider to mount',
  },

  // === HIGH & UPPER-MID TIER SPECIALISTS (Lv 6–10) ===
  {
    id: 'cinderfang_wyvern',
    speciesName: 'Cinderfang Monstrous Wyvern',
    dragonClass: 'Stoker Class',
    minLevel: 7,
    maxLevel: 10,
    strengths: 'Self-igniting kerosene hide (+2.0 Heatwave, +1.5 vs Frost), cooks food on the wing',
    weaknesses: 'Doused by heavy Rain and Sea-Stack Fjords (−1.5)',
    mechanicId: 'wildfire_stoker',
    breathNoun: 'clinging gelatinous wildfire',
    attackVerb: 'ignites its own wings and hurls clinging wildfire across',
    damageKind: 'burn',
    isRanged: true,
    description: 'A ferocious horned wyvern that coats its own scales in roaring flames before barrel-rolling into dogfights.',
    tamingCue: 'snorts a warning jet of sparks, then extinguishes its fiery crest the moment {name} stands {poss} ground',
  },
  {
    id: 'glacier_frostmaw',
    speciesName: 'Glacier-Spine Frostmaw',
    dragonClass: 'Sharp Class',
    minLevel: 7,
    maxLevel: 10,
    strengths: 'Devastating in Freezing Nights (+2.5), quenches Fire/Stoker dragons (+2.0)',
    weaknesses: 'Sluggish in Heatwaves and Ashen Caldera (−2.0)',
    mechanicId: 'glacier_frost',
    breathNoun: 'sub-zero sleet-shards',
    attackVerb: 'sweeps across the wind unleashing razor sleet-shards at',
    damageKind: 'frost',
    isRanged: true,
    description: 'A crystalline ice-drake whose frozen mist crystallizes rivals’ wings mid-flight.',
    tamingCue: 'exhales a sparkling frost plume over {poss} saddle-straps and settles calmly on the snow-dusted ledge',
  },
  {
    id: 'stormcutter_fourwing',
    speciesName: 'Rift-Scale Four-Wing Stormcutter',
    dragonClass: 'Sharp Class',
    minLevel: 7,
    maxLevel: 10,
    strengths: 'Four-wing hover agility (+2.0 in open Caldera & Fjords), spiral fire-tornadoes',
    weaknesses: 'Broad dual wingspan hampered in narrow Roosting Cliffs (−1.5)',
    mechanicId: 'razor_wing',
    breathNoun: 'whirling torus-rings of fire',
    attackVerb: 'banks on four sweeping wings and hurls a spinning fire-torus at',
    damageKind: 'burn',
    isRanged: true,
    description: 'A regal owl-faced dragon with X-shaped double wings capable of pinpoint mid-air turns and sustained fire tornadoes.',
    tamingCue: 'rotates its owl-like crowned head curiously, snaps its four wings open in a regal salute, and kneels beside {obj}',
  },
  {
    id: 'obsidian_gronckle',
    speciesName: 'Magma-Forge Iron Gronckle',
    dragonClass: 'Boulder Class',
    minLevel: 6,
    maxLevel: 9,
    strengths: 'Granite-hard hide (+2.0 vs Sharp/Slash dragons), lava-ball bombardment, granite wing-shield rescue',
    weaknesses: 'Stubby wings outmaneuvered by fast Strike dragons (−1.5)',
    mechanicId: 'magma_boulder',
    breathNoun: 'molten basalt lava-blasts',
    attackVerb: 'belches a blazing molten rock-bolt straight into',
    damageKind: 'blunt',
    isRanged: true,
    description: 'A stout, heavily armored boulder dragon that chews volcanic basalt and spits white-hot lava meteors.',
    tamingCue: 'rumbling like a forge, spits out a glowing warm pebble at {poss} boots and happily accepts a scratch behind its stone horns',
  },
  {
    id: 'banshee_thunderdrum',
    speciesName: 'Banshee Sea-Thunderdrum',
    dragonClass: 'Tidal Class',
    minLevel: 6,
    maxLevel: 9,
    strengths: 'Ear-splitting sonic shockwaves (+3.0 vs Mystery/Stealth dragons), shatters illusions',
    weaknesses: 'Reverberating bellows give away position in Fog (−1.5)',
    mechanicId: 'sonic_thunder',
    breathNoun: 'concussive sonic thunder-blasts',
    attackVerb: 'opens its cavernous jaws and unleashes a bone-rattling sonic blast at',
    damageKind: 'blunt',
    isRanged: true,
    description: 'A wide-mouthed coastal titan whose sonic roar can splinter cliff stone and knock camouflaged dragons out of the sky.',
    tamingCue: 'lets out a low sub-bass hum that vibrates the cliff underfoot before letting {name} buckle the flight harness',
  },
  {
    id: 'tidal_scaldron',
    speciesName: 'Boiling-Mist Sea Scaldron',
    dragonClass: 'Tidal Class',
    minLevel: 6,
    maxLevel: 9,
    strengths: 'Dominates Rain & Sea-Stack Fjords (+2.5) and Fire dragons (+2.0), dives for ocean fish',
    weaknesses: 'Dries out quickly in Heatwaves & dry Caldera (−2.0)',
    mechanicId: 'tidal_scald',
    breathNoun: 'pressurized jets of boiling sea-water',
    attackVerb: 'sweeps low and sprays a blistering torrent of boiling water across',
    damageKind: 'burn',
    isRanged: true,
    description: 'A venomous-frilled ocean dragon that swallows freezing fjord waves and blasts them out as scalding steam jets.',
    tamingCue: 'surges out of the fjord mist, splashes {obj} with warm brine, and glides up to the stone pier to be saddled',
  },
  {
    id: 'venom_acidwing',
    speciesName: 'Venom-Spitter Emerald Acidwing',
    dragonClass: 'Mystery Class',
    minLevel: 6,
    maxLevel: 9,
    strengths: 'Armor-dissolving acid mist (+2.0 vs Boulder/Armored dragons), toxic claw strikes',
    weaknesses: 'Corrosive glands sluggish in Freezing Nights (−1.5)',
    mechanicId: 'venom_acid',
    breathNoun: 'hissing streams of emerald acid',
    attackVerb: 'arcs overhead spraying corrosive emerald acid across',
    damageKind: 'toxic',
    isRanged: true,
    description: 'A lithe jade-scaled drake whose glowing acid spray melts stone scales and leather flight-gear alike.',
    tamingCue: 'hisses softly, pulls back its dripping fangs, and carefully nudges {poss} forearm without spilling a single drop of acid',
  },
  {
    id: 'mirage_veilwing',
    speciesName: 'Mirage Glass-Veil Changewing',
    dragonClass: 'Mystery Class',
    minLevel: 5,
    maxLevel: 9,
    strengths: 'Optical camouflage (+2.0 in Fog/Night), aerial scouting, mist-vanish rider rescue',
    weaknesses: 'Disrupted violently by Sonic dragons (−2.5)',
    mechanicId: 'mirage_stealth',
    breathNoun: 'blinding shimmering acid-sparks',
    attackVerb: 'materializes out of thin air to blindside',
    damageKind: 'toxic',
    isRanged: true,
    description: 'A chameleon-scaled phantom that bends sky-light across its wings to vanish mid-flight before striking from nowhere.',
    tamingCue: 'shimmers into view only three paces away—having watched {name} silently the whole time—and shifts its scales to match {poss} cloak',
  },

  // === VERSATILE MID-TIER RIDERS (Lv 4–8) ===
  {
    id: 'razor_skycutter',
    speciesName: 'Razor-Plume Steel-Timberjack',
    dragonClass: 'Sharp Class',
    minLevel: 5,
    maxLevel: 8,
    strengths: 'Wing-edges slice through open skies (+2.0 in Caldera/Fjords), blistering speed',
    weaknesses: 'Huge razor wings snag in narrow Roosting Cliffs (−1.5)',
    mechanicId: 'razor_wing',
    breathNoun: 'razor-edged wing-sweeps and ember bursts',
    attackVerb: 'tilts a razor-sharp wingtip in a blistering low pass across',
    damageKind: 'slash',
    isRanged: false,
    description: 'A majestic forest-and-sky dragon whose giant wings have edges sharp enough to shear pine trunks in half.',
    tamingCue: 'tucks its knife-edged pinions carefully behind its shoulders so {name} can climb safely between its wings',
  },
  {
    id: 'whisper_tunnelfang',
    speciesName: 'Whispering Basalt Tunnel-Fang',
    dragonClass: 'Boulder Class',
    minLevel: 5,
    maxLevel: 8,
    strengths: 'Rotating spiked jaw-rings shred armored hides (+2.0 vs Sharp/Slash), burrows through rock for cover',
    weaknesses: 'Blinded in bright open sky against agile Strike dragons (−1.5)',
    mechanicId: 'magma_boulder',
    breathNoun: 'concentric rings of subterranean fire',
    attackVerb: 'bursts out of the cliff-rock launching spinning fire-rings at',
    damageKind: 'puncture',
    isRanged: true,
    description: 'A serpentine subterranean wyrm lined with rotating rows of volcanic spikes that ambushes from cliff tunnels.',
    tamingCue: 'erupts from a shale scree in a spray of gravel, then slows its rattling spines to a gentle purr when offered smoked jerky',
  },
  {
    id: 'spitfire_nadder',
    speciesName: 'Spine-Lancer Deadly Nadder',
    dragonClass: 'Sharp Class',
    minLevel: 5,
    maxLevel: 8,
    strengths: 'Magnesium-white flame & whip-shot tail spikes (+2.0 in open skies), razor tracking nose',
    weaknesses: 'Blind spot directly ahead & cramped cliffs slow tail-whips (−1.5)',
    mechanicId: 'razor_wing',
    breathNoun: 'volleys of venomous tail-spines and magnesium fire',
    attackVerb: 'whips a storm of needle-sharp tail-spines and white-hot magnesium flame at',
    damageKind: 'puncture',
    isRanged: true,
    description: 'A vibrant turquoise-and-gold wyvern armed with a venomous spike-flinging tail and blinding magnesium fire.',
    tamingCue: 'flares its dazzling crest feathers proudly, sniffs {poss} sleeve, and settles its tail spines flat to accept its rider',
  },
  {
    id: 'twinhead_zipple',
    speciesName: 'Twin-Maw Spark-Gas Zippleback',
    dragonClass: 'Mystery Class',
    minLevel: 5,
    maxLevel: 8,
    strengths: 'Gas-and-spark ambush clouds (+2.0 in Fog/Night), cloaks retreat once per game',
    weaknesses: 'Two bickering heads rattled by Sonic dragons (−2.5)',
    mechanicId: 'mirage_stealth',
    breathNoun: 'detonating emerald gas clouds',
    attackVerb: 'floods the air with green gas before the second head sparks a thunderous blast around',
    damageKind: 'burn',
    isRanged: true,
    description: 'A cunning two-headed dragon where one maw exhales volatile emerald vapor and the other strikes the igniting spark.',
    tamingCue: 'sniffs {obj} from both sides at once—left head hissing, right head curious—until both necks twine together in approval',
  },
  {
    id: 'ash_nightmare',
    speciesName: 'Brimstone Cinder-Hound',
    dragonClass: 'Stoker Class',
    minLevel: 4,
    maxLevel: 7,
    strengths: 'Surges in Heatwaves (+2.0) and vs Frost (+1.5), tireless thermal endurance',
    weaknesses: 'Weakened by Rain & Sea-Stack Fjords (−1.5)',
    mechanicId: 'wildfire_stoker',
    breathNoun: 'rolling streams of sulfurous ash-fire',
    attackVerb: 'barrels through the smoke breathing sulfurous ash-fire onto',
    damageKind: 'burn',
    isRanged: true,
    description: 'A lean, hound-like volcanic drake with glowing charcoal ribs that loves bounding from thermal to thermal.',
    tamingCue: 'bounds across the warm obsidian gravel like an oversized mastiff and drops a charred driftwood branch at {poss} feet',
  },
  {
    id: 'frost_glider',
    speciesName: 'Rime-Wing Snow-Glider',
    dragonClass: 'Tidal Class',
    minLevel: 4,
    maxLevel: 7,
    strengths: 'Loves Freezing Nights (+2.5) and cools Fire dragons (+2.0)',
    weaknesses: 'Wilts fast in Heatwaves and Ashen Caldera (−2.0)',
    mechanicId: 'glacier_frost',
    breathNoun: 'freezing hail-bursts',
    attackVerb: 'glides silently on icy updrafts pelting freezing hail at',
    damageKind: 'frost',
    isRanged: true,
    description: 'A pale frost-blue glider dragon with translucent snow-feathered wings built for silent arctic swoops.',
    tamingCue: 'coasts down from a frosty crag without a sound and perches gracefully beside {poss} shoulder',
  },
  {
    id: 'abyss_eelwing',
    speciesName: 'Sunken Fjord-Eel Serpent',
    dragonClass: 'Tidal Class',
    minLevel: 4,
    maxLevel: 7,
    strengths: 'Amphibious menace in Rain & Sea-Stack Fjords (+2.5, +2.0 vs Fire), effortless fishing',
    weaknesses: 'Struggles in dry Heatwaves (−2.0)',
    mechanicId: 'tidal_scald',
    breathNoun: 'pressurized brine-jets and snapping fangs',
    attackVerb: 'coils out of the sea-spray unleashing pressurized brine-jets at',
    damageKind: 'puncture',
    isRanged: true,
    description: 'A slick bioluminescent sea-wyrm that skims waves like a skipping stone and snaps up fjord prey.',
    tamingCue: 'coils playfully around a basalt sea-stack, glowing pale cyan until {name} tosses it a silver herring',
  },
  {
    id: 'bog_spitter',
    speciesName: 'Silt-Scale Venom-Draker',
    dragonClass: 'Mystery Class',
    minLevel: 3,
    maxLevel: 7,
    strengths: 'Corrosive bile eats heavy scales (+2.0 vs Boulder dragons), slippery ambush fighter',
    weaknesses: 'Chills stiff in Freezing Nights (−1.5)',
    mechanicId: 'venom_acid',
    breathNoun: 'stinging globs of corrosive bile',
    attackVerb: 'darts low and spits stinging globs of corrosive bile onto',
    damageKind: 'toxic',
    isRanged: true,
    description: 'A mottled mossy-green ambush drake that spits sticky acidic globs from misty ledges.',
    tamingCue: 'blinks sideways nictitating membranes from a mossy cleft before crawling out to curl around {poss} pack',
  },

  // === SCRAPPY LOW-TIER HATCHLINGS & UNDERDOG RUNTS (Lv 1–4) ===
  {
    id: 'ember_hatchling',
    speciesName: 'Cinder-Puff Ember Hatchling',
    dragonClass: 'Hatchling & Runt',
    minLevel: 1,
    maxLevel: 3,
    strengths: 'Slips into tiny crevices (45% emergency escape), steals snacks, outrageous +4.0 Giant-Slayer upset vs Lv 10+ Apex Titans',
    weaknesses: 'Tiny wingspan and weak direct firepower in standard mid-tier clashes',
    mechanicId: 'scrappy_hatchling',
    breathNoun: 'frantic popcorn-sparks and ankle-biting embers',
    attackVerb: 'zips erratically under the guard spitting frantic ember-sparks at',
    damageKind: 'burn',
    isRanged: true,
    description: 'A waist-high, overly ambitious baby fire-drake that mostly sneezes sparks—yet terrifies giant Apex dragons by flying straight into their nostrils.',
    tamingCue: 'tumbles straight out of a warm egg-nest into {poss} lap, sneezes a puff of glittering soot, and refuses to leave {poss} side',
  },
  {
    id: 'pocket_terror',
    speciesName: 'Terrible Pocket-Terror',
    dragonClass: 'Hatchling & Runt',
    minLevel: 1,
    maxLevel: 3,
    strengths: 'Pinpoint eyeball-shot fire pellets, 45% narrow-crevice escape, +4.0 Giant-Slayer upset vs Lv 10+ Apex Titans',
    weaknesses: 'Cat-sized body cannot carry its rider far and struggles in straight brawls',
    mechanicId: 'scrappy_hatchling',
    breathNoun: 'hyper-accurate miniature fireballs',
    attackVerb: 'flutters furiously firing pinpoint miniature fireballs at',
    damageKind: 'burn',
    isRanged: true,
    description: 'A loud, feisty housecat-sized dragon with Napoleonic rage and shockingly accurate miniature fire-blasts.',
    tamingCue: 'tries to bite {poss} thumb, gets bribed with a single strip of dried salmon, and immediately perches triumphantly atop {poss} head',
  },
  {
    id: 'mud_puff_drake',
    speciesName: 'Bumbling Mud-Puff Gronckling',
    dragonClass: 'Hatchling & Runt',
    minLevel: 1,
    maxLevel: 4,
    strengths: 'Bouncy bowling-ball tumbles, 45% panic-dodge escape, +4.0 Giant-Slayer upset vs Lv 10+ Apex Titans',
    weaknesses: 'Often forgets to flap mid-air and coughs lukewarm mud-clods',
    mechanicId: 'scrappy_hatchling',
    breathNoun: 'scalding mud-clods and headbutt tumbles',
    attackVerb: 'tumbles like a mossy cannonball spitting scalding mud-clods at',
    damageKind: 'blunt',
    isRanged: true,
    description: 'A chubby, clumsy juvenile boulder-drake that flies like a bumblebee and tackles enemies by sheer accidental gravity.',
    tamingCue: 'rolls sideways down a gravel slope straight into {poss} shins, burps warm smoke, and wags its stubby club-tail eagerly',
  },
  {
    id: 'soot_chimney_drake',
    speciesName: 'Soot-Sneeze Chimney Wingling',
    dragonClass: 'Hatchling & Runt',
    minLevel: 2,
    maxLevel: 4,
    strengths: 'Blinding ash-cloud sneezes, 45% smoke-escape save, +4.0 Giant-Slayer upset vs Lv 10+ Apex Titans',
    weaknesses: 'Coughs uncontrollably in heavy wind and lacks raw size',
    mechanicId: 'scrappy_hatchling',
    breathNoun: 'blinding soot-clouds and whistling sparks',
    attackVerb: 'erupts in a blinding soot-sneeze ambush around',
    damageKind: 'energy',
    isRanged: true,
    description: 'A scruffy soot-dusted adolescent drake whose explosive smoke sneezes blind far bigger aerial predators.',
    tamingCue: 'coughs up a thick ring of charcoal smoke, flaps awkwardly onto {poss} shoulder, and nuzzles {poss} collar for warmth',
  },
];

const DRAGON_PERSONAL_NAMES = [
  'Cinderwing',
  'Stormtalon',
  'Ashfang',
  'Frostveil',
  'Skyshear',
  'Obsidian',
  'Goldflare',
  'Galeheart',
  'Brimstone',
  'Nightshade',
  'Tidebreaker',
  'Embercrest',
  'Rimeclaw',
  'Cloudripper',
  'Pyroclast',
  'Valkyr',
  'Thunderscale',
  'Venomspike',
  'Sunburst',
  'Ironjaw',
  'Mistweaver',
  'Craghorn',
  'Sparkjaw',
  'Zephyrion',
  'Sootfoot',
  'Pebblesnout',
  'Cinderpuff',
  'Duskglider',
  'Boltscale',
  'Tempestia',
  'Shatterwing',
  'Flarewing',
];

const SPECIES_BY_NAME = new Map<string, DragonSpeciesDef>();
for (const sp of DRAGON_SPECIES_POOL) {
  SPECIES_BY_NAME.set(sp.speciesName, sp);
}

export function getDragonSpeciesByName(speciesName?: string): DragonSpeciesDef | undefined {
  if (!speciesName) return undefined;
  return SPECIES_BY_NAME.get(speciesName);
}

export function getDragonCombatProfile(t: TributeState): PowerCombatProfile | null {
  if (!t.powerName) return null;
  const sp = SPECIES_BY_NAME.get(t.powerName);
  if (!sp) return null;
  return {
    name: t.dragonName ? `${t.dragonName} (${sp.speciesName})` : sp.speciesName,
    category: sp.dragonClass,
    flavorVerb: sp.attackVerb,
    attackNoun: sp.breathNoun,
    damageKind: sp.damageKind,
    isRanged: sp.isRanged,
    level: t.powerLevel ?? 1,
  };
}

function buildStratifiedDragonDeck(count: number, rng: () => number): DragonSpeciesDef[] {
  const shuffle = <T,>(arr: T[]) => [...arr].sort(() => rng() - 0.5);
  const hatchlings = shuffle(DRAGON_SPECIES_POOL.filter((d) => d.maxLevel <= 4));
  const midTier = shuffle(DRAGON_SPECIES_POOL.filter((d) => d.maxLevel > 4 && d.minLevel < 8));
  const apexTier = shuffle(DRAGON_SPECIES_POOL.filter((d) => d.minLevel >= 8));

  const lowTarget = Math.min(hatchlings.length, Math.max(1, Math.round(count * 0.2)));
  const highTarget = Math.min(apexTier.length, Math.max(1, Math.round(count * 0.25)));
  const midTarget = Math.max(0, count - lowTarget - highTarget);

  const selected: DragonSpeciesDef[] = [
    ...hatchlings.slice(0, lowTarget),
    ...midTier.slice(0, midTarget),
    ...apexTier.slice(0, highTarget),
  ];

  if (selected.length < count) {
    const used = new Set(selected.map((d) => d.id));
    const rest = shuffle(DRAGON_SPECIES_POOL.filter((d) => !used.has(d.id)));
    selected.push(...rest.slice(0, count - selected.length));
  }

  return shuffle(selected);
}

/**
 * Builds the dedicated Pre-Game "Dragon Taming Trials" page at the start of Dragonspire Aerie.
 * Every tribute approaches the Roosting Crags, earns the trust of their unique dragon,
 * and rides into the arena with their dragon replacing conventional weapons.
 */
export function assignDragonsAndBuildTamingPage(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string,
  buildRosterSnapshot: (state: EngineState) => TributeSnapshot[]
): SimulationPage {
  const entries: LogEntry[] = [
    {
      id: makeEntryId(),
      category: 'gamemaker',
      text: 'Before the Bloodbath horn echoes across Dragonspire Aerie, each tribute ascends the basalt Roosting Crags empty-handed to bond with a living dragon. No forged swords or bows are granted here—each rider’s bonded dragon (Power Lv 1–12), with its own strengths, weaknesses, and aerial instincts, will serve as their sole weapon in the skies!',
    },
  ];

  const startTier = state.config.companionStartingTier ?? 'mixed';
  const rawDeck = buildStratifiedDragonDeck(state.tributeOrder.length, rng);
  const filteredPool =
    startTier === 'hatchlings'
      ? DRAGON_SPECIES_POOL.filter((d) => d.minLevel <= 4)
      : startTier === 'apex'
      ? DRAGON_SPECIES_POOL.filter((d) => d.maxLevel >= 8)
      : [];
  const deck =
    filteredPool.length >= 2
      ? Array.from({ length: Math.max(state.tributeOrder.length, filteredPool.length) }, (_, idx) =>
          filteredPool[(idx + Math.floor(rng() * filteredPool.length)) % filteredPool.length]
        )
      : rawDeck;
  const namePool = [...DRAGON_PERSONAL_NAMES].sort(() => rng() - 0.5);
  let cursor = 0;

  for (const tid of state.tributeOrder) {
    const t = state.tributes[tid];
    if (!t) continue;

    const sp = deck[cursor % deck.length];
    const dragonName = namePool[cursor % namePool.length] + (cursor >= namePool.length ? ` II` : '');
    cursor++;

    const statAvg = (t.str + t.dex + t.int + t.cha) / 4;
    const tilt = statAvg >= 7.5 ? 1 : statAvg <= 3.5 ? -1 : 0;
    const rawLv = sp.minLevel + Math.floor(rng() * (sp.maxLevel - sp.minLevel + 1)) + (sp.maxLevel <= 3 ? 0 : tilt);
    const level =
      startTier === 'hatchlings'
        ? Math.min(4, Math.max(1, rawLv))
        : startTier === 'apex'
        ? Math.min(12, Math.max(7, rawLv))
        : Math.max(sp.minLevel, Math.min(sp.maxLevel, rawLv));

    t.dragonName = dragonName;
    t.dragonClass = sp.dragonClass;
    t.dragonStrengths = sp.strengths;
    t.dragonWeaknesses = sp.weaknesses;
    t.powerName = sp.speciesName;
    t.powerCategory = sp.dragonClass;
    t.powerDescription = sp.description;
    t.powerLevel = level;
    t.powerMechanicId = sp.mechanicId;
    t.secondaryPowerName = undefined;
    t.secondaryPowerCategory = undefined;
    t.secondaryPowerDescription = undefined;
    t.secondaryPowerMechanicId = undefined;
    t.powerCheatDeathUsed = false;
    t.pendingPowerEvoEvents = [];
    t.powerEvolutions = [];

    const p = getPronouns(t);
    const approach =
      t.morality === 'evil'
        ? `locks a steely glare onto the roost and commands obedience`
        : t.courage === 'brave'
        ? `steps boldly onto the windswept crag with an outstretched, unshaking hand`
        : t.int >= 3
        ? `mimics the low clicking purr of the hatchery and tosses fresh smoked fjord-fish`
        : t.cha >= 3
        ? `speaks softly in a calm cadence, lowering ${p.poss} shoulders in quiet trust`
        : `edges cautiously across the warm basalt stones, holding ${p.poss} breath`;

    const mechMeta = DRAGON_MECHANIC_META[sp.mechanicId];
    const resolvedCue = sp.tamingCue
      .replace(/\{name\}/g, t.name)
      .replace(/\{poss\}/g, p.poss)
      .replace(/\{obj\}/g, p.obj);
    entries.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `${t.name} (District ${t.district}) ${approach}—and a ${sp.speciesName} ${resolvedCue}. ${t.name} names the dragon ${dragonName} [${sp.dragonClass} · Power Lv ${level}/12 · Trait: ${mechMeta.label}]! Strengths: ${sp.strengths}. Weaknesses: ${sp.weaknesses}.`,
      involvedIds: [t.id],
    });
  }

  const snap = buildRosterSnapshot(state);
  const arena = getArenaTheme(state.config.arenaThemeId);

  return {
    id: `dragon-taming-${Date.now()}`,
    kind: 'training',
    title: 'Dragon Taming Trials',
    subtitle: `${arena.name} · The Roosting Crags Bonding Manifest`,
    dayNumber: 0,
    arenaThemeId: state.config.arenaThemeId,
    bannerLocation: 'cornucopia',
    entries,
    rosterSnapshot: snap,
    startRosterSnapshot: snap,
    isOriginStoriesPage: true,
  };
}

export interface DragonCombatEnvContext {
  isNight: boolean;
  isRain: boolean;
  isThunderstorm: boolean;
  isHeatwave: boolean;
  isFreezing: boolean;
  isFog: boolean;
}

/**
 * Environmental + location + intrinsic dragon power combat bonus for Dragonspire Aerie.
 */
export function getDragonCombatBonus(
  t: TributeState,
  env: DragonCombatEnvContext
): number {
  const sp = getDragonSpeciesByName(t.powerName);
  if (!sp) return 0;

  let bonus = 0;
  // Power level base scaling (already added in getSuperpowerCombatBonus, so only add dragon-specific environmental & terrain modifiers here!)
  const mech = sp.mechanicId;

  if (mech === 'night_strike_plasma') {
    if (env.isNight) bonus += 2.5;
    if (env.isHeatwave) bonus -= 1.5;
  } else if (mech === 'storm_lightning') {
    if (env.isThunderstorm) bonus += 2.5;
    if (env.isHeatwave) bonus -= 1.5;
  } else if (mech === 'wildfire_stoker') {
    if (env.isHeatwave) bonus += 2.0;
    if (env.isRain || t.location === 'lake') bonus -= 1.5;
  } else if (mech === 'glacier_frost') {
    if (env.isFreezing) bonus += 2.5;
    if (env.isHeatwave || t.location === 'field') bonus -= 2.0;
  } else if (mech === 'sonic_thunder') {
    if (env.isFog) bonus -= 1.5;
  } else if (mech === 'tidal_scald') {
    if (env.isRain || t.location === 'lake') bonus += 2.5;
    if (env.isHeatwave || t.location === 'field') bonus -= 2.0;
  } else if (mech === 'venom_acid') {
    if (env.isFreezing) bonus -= 1.5;
  } else if (mech === 'mirage_stealth') {
    if (env.isFog || env.isNight) bonus += 2.0;
  } else if (mech === 'razor_wing') {
    if (t.location === 'field' || t.location === 'lake') bonus += 2.0;
    if (t.location === 'forest') bonus -= 1.5;
  }

  return bonus;
}

/**
 * Dragon-vs-Dragon matchup strengths & weaknesses!
 */
export function getDragonMatchupBonus(
  attacker: TributeState,
  defender: TributeState
): number {
  const attSp = getDragonSpeciesByName(attacker.powerName);
  const defSp = getDragonSpeciesByName(defender.powerName);
  if (!attSp || !defSp) return 0;

  let bonus = 0;
  const aMech = attSp.mechanicId;
  const dMech = defSp.mechanicId;
  const defLv = defender.powerLevel ?? 1;

  if (aMech === 'night_strike_plasma' && defSp.dragonClass === 'Boulder Class') bonus += 2.0;
  if (aMech === 'storm_lightning' && defSp.dragonClass === 'Tidal Class') bonus += 1.5;
  if (aMech === 'wildfire_stoker' && dMech === 'glacier_frost') bonus += 1.5;
  if (aMech === 'glacier_frost' && (dMech === 'wildfire_stoker' || defSp.dragonClass === 'Stoker Class')) bonus += 2.0;
  if (aMech === 'magma_boulder' && defSp.dragonClass === 'Sharp Class') bonus += 2.0;
  if (aMech === 'magma_boulder' && defSp.dragonClass === 'Strike Class') bonus -= 1.5;
  if (aMech === 'sonic_thunder' && (dMech === 'mirage_stealth' || defSp.dragonClass === 'Mystery Class')) bonus += 3.0;
  if (aMech === 'mirage_stealth' && dMech === 'sonic_thunder') bonus -= 2.5;
  if (aMech === 'tidal_scald' && (dMech === 'wildfire_stoker' || defSp.dragonClass === 'Stoker Class')) bonus += 2.0;
  if (aMech === 'venom_acid' && defSp.dragonClass === 'Boulder Class') bonus += 2.0;
  if (aMech === 'alpha_command' && defLv <= 7 && dMech !== 'scrappy_hatchling') bonus += 2.0;
  if (aMech === 'alpha_command' && dMech === 'scrappy_hatchling') bonus -= 2.0;
  if (aMech === 'scrappy_hatchling' && defLv >= 10) bonus += 4.0;

  return bonus;
}

/**
 * Once-per-game loyal dragon rescue when a rider is about to die in combat or hazards.
 */
export function tryDragonPreventDeath(
  victim: TributeState,
  causeOfDeath: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  recordTrigger: (
    state: EngineState,
    t: TributeState,
    kind: 'kill' | 'survived_wound' | 'arena_event' | 'ally_loss' | 'underdog_clash',
    detail: string
  ) => void
): boolean {
  const sp = getDragonSpeciesByName(victim.powerName);
  const mort = state.config.companionMortalityMode ?? 'bond_linked';
  if (!sp || !victim.alive) return false;
  if (/starv|dehydrat|landmine|podium/i.test(causeOfDeath)) return false;

  // Replaceable mode: even if their first rescue was used, allow one wild replacement drake swoop!
  if (victim.powerCheatDeathUsed) {
    const usedReplacement = Boolean(
      (victim.biomeState as Record<string, unknown> | undefined)?.dragonReplacementUsed
    );
    if (mort === 'replaceable' && !usedReplacement && rng() < 0.35) {
      if (!victim.biomeState) victim.biomeState = {};
      (victim.biomeState as Record<string, unknown>).dragonReplacementUsed = true;
      const outerLocs: LocationId[] = ['forest', 'field', 'lake'];
      const otherLocs = outerLocs.filter((l) => l !== victim.location);
      if (otherLocs.length > 0) {
        victim.location = otherLocs[Math.floor(rng() * otherLocs.length)];
      }
      const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
      recordTrigger(state, victim, 'survived_wound', 'a wild replacement drake swooping in to rescue them');
      logs.push({
        id: makeEntryId(),
        category: 'movement',
        text: `REPLACEMENT DRAKE RESCUE! As ${victim.name} is cornered, an untamed cliff-drake dives from the caldera thermals, hooks ${victim.name} clear of the killing blow, and bonds on the wing toward ${locName}!`,
        involvedIds: [victim.id],
      });
      return true;
    }
    return false;
  }

  const dName = victim.dragonName ?? sp.speciesName;
  const p = getPronouns(victim);
  const outerLocs: LocationId[] = ['forest', 'field', 'lake'];
  const otherLocs = outerLocs.filter((l) => l !== victim.location);
  const flyAway = () => {
    if (otherLocs.length > 0) {
      victim.location = otherLocs[Math.floor(rng() * otherLocs.length)];
    }
  };
  const applyNuzlockeSacrificeIfEnabled = () => {
    if (mort !== 'nuzlocke') return;
    victim.dragonName = undefined;
    victim.powerName = undefined;
    victim.powerCategory = undefined;
    victim.powerDescription = undefined;
    victim.powerLevel = 0;
    victim.powerMechanicId = undefined;
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `NUZLOCKE SACRIFICE! ${dName} (${sp.speciesName}) took the brunt of the lethal assault to save ${victim.name} and collapses permanently—leaving ${victim.name} alive, but unmounted for the rest of the Games!`,
      involvedIds: [victim.id],
    });
  };
  const mech = sp.mechanicId;

  if (mech === 'night_strike_plasma' && rng() < 0.65) {
    victim.powerCheatDeathUsed = true;
    flyAway();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    recordTrigger(state, victim, 'survived_wound', `a supersonic cloud-dive rescue with ${dName}`);
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      text: `NIGHT-WRAITH RESCUE! An instant before a lethal blow lands, ${dName} (${sp.speciesName}) folds its wings into a supersonic corkscrew, snatches ${victim.name} from doom, and vanishes into the clouds toward ${locName}!`,
      involvedIds: [victim.id],
    });
    applyNuzlockeSacrificeIfEnabled();
    return true;
  }

  if (mech === 'magma_boulder' && rng() < 0.65) {
    victim.powerCheatDeathUsed = true;
    recordTrigger(state, victim, 'survived_wound', `${dName} shielding ${p.obj} behind lava-forged wings`);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `GRANITE WING-SHIELD! ${dName} (${sp.speciesName}) slams its armored boulder-scales in front of ${victim.name}, deflecting a lethal strike in a shower of sparks and saving ${p.poss} life!`,
      involvedIds: [victim.id],
    });
    applyNuzlockeSacrificeIfEnabled();
    return true;
  }

  if (mech === 'mirage_stealth' && rng() < 0.6) {
    victim.powerCheatDeathUsed = true;
    flyAway();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    recordTrigger(state, victim, 'survived_wound', `vanishing through a sky-mirage with ${dName}`);
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      text: `SKY-MIRAGE ESCAPE! ${dName} (${sp.speciesName}) bends light across its wings at the decisive second—turning rider and dragon invisible mid-air and spiriting ${victim.name} safely away to ${locName}!`,
      involvedIds: [victim.id],
    });
    applyNuzlockeSacrificeIfEnabled();
    return true;
  }

  if (mech === 'alpha_command' && rng() < 0.62) {
    victim.powerCheatDeathUsed = true;
    flyAway();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    recordTrigger(state, victim, 'survived_wound', `${dName}'s thunderous alpha rescue`);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `ALPHA DRAGON SAVE! Roaring a deafening shockwave that blows back danger, ${dName} (${sp.speciesName}) scoops ${victim.name} out of mid-air and climbs above the spires toward ${locName}!`,
      involvedIds: [victim.id],
    });
    applyNuzlockeSacrificeIfEnabled();
    return true;
  }

  if (mech === 'scrappy_hatchling' && rng() < 0.45) {
    victim.powerCheatDeathUsed = true;
    flyAway();
    const locName = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
    recordTrigger(state, victim, 'underdog_clash', `a chaotic last-second crevice escape with ${dName}`);
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      text: `SCRAPPY HATCHLING SAVE! ${dName} (${sp.speciesName}) panics and fires a blinding puff of soot straight into the threat's eyes—giving ${victim.name} just enough chaos to dive into a narrow basalt tunnel and scramble to ${locName}!`,
      involvedIds: [victim.id],
    });
    applyNuzlockeSacrificeIfEnabled();
    return true;
  }

  return false;
}

/**
 * Dragon-specific between-phase world interactions (aerial scouting, sky-fishing,
 * thermal healing, wildfire cooking, hatchling mischief, sonic radar).
 */
export function processDragonPhaseMechanics(
  state: EngineState,
  isNight: boolean,
  rng: () => number,
  makeEntryId: () => string
): LogEntry[] {
  const logs: LogEntry[] = [];
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && getDragonSpeciesByName(t.powerName));

  if (living.length <= 1) return logs;
  const theme = getArenaTheme(state.config.arenaThemeId);
  const shuffled = [...living].sort(() => rng() - 0.5);
  let emitted = 0;

  for (const t of shuffled) {
    if (emitted >= 3) break;
    const sp = getDragonSpeciesByName(t.powerName);
    if (!sp) continue;
    const dName = t.dragonName ?? sp.speciesName;
    const p = getPronouns(t);
    const locName = theme.locationLabels[t.location];
    const mech = sp.mechanicId;

    // Tidal & Frost dragons dive-fish for food
    if ((mech === 'tidal_scald' || mech === 'glacier_frost') && (t.hunger >= 1 || t.treatedFood < 2) && rng() < 0.34) {
      t.treatedFood = Math.min(15, t.treatedFood + 2);
      t.hunger = Math.max(0, t.hunger - 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `SKY-FISHING: ${dName} (${sp.speciesName}) plunges from the crags above ${locName} and scoops up glistening silver salmon for ${t.name}, keeping hunger at bay.`,
        involvedIds: [t.id],
      });
      emitted++;
      continue;
    }

    // Wildfire Stoker dragons cook raw food automatically & warm riders at night
    if (mech === 'wildfire_stoker' && (t.untreatedFood > 0 || isNight) && rng() < 0.38) {
      if (t.untreatedFood > 0) {
        t.treatedFood = Math.min(15, t.treatedFood + t.untreatedFood);
        t.untreatedFood = 0;
        t.untreatedGrooslingFood = 0;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `DRAGONFIRE HEARTH: ${dName} (${sp.speciesName}) breathes a gentle plume of embers in ${locName}, roasting all of ${t.name}’s raw rations clean and safe to eat.`,
          involvedIds: [t.id],
        });
      } else {
        t.insanityPoints = Math.max(0, t.insanityPoints - 1);
        logs.push({
          id: makeEntryId(),
          category: 'weather',
          text: `STOKER WARMTH: As frost creeps over ${locName}, ${dName} (${sp.speciesName}) curls its glowing ember-warm wings around ${t.name}, keeping the freezing night at bay.`,
          involvedIds: [t.id],
        });
      }
      emitted++;
      continue;
    }

    // Mirage & Night-Wraith high-altitude aerial scouting (relieves dread / spots spies or stashes)
    if ((mech === 'mirage_stealth' || mech === 'night_strike_plasma') && rng() < 0.3) {
      t.insanityPoints = Math.max(0, t.insanityPoints - 1);
      const timeDesc = isNight ? 'under starlight' : 'above the cloud deck';
      logs.push({
        id: makeEntryId(),
        category: 'movement',
        text: `AERIAL RECON: ${t.name} and ${dName} (${sp.speciesName}) glide silently ${timeDesc} over ${locName}, mapping rival roosts unseen and steadying ${t.name}’s nerves.`,
        involvedIds: [t.id],
      });
      emitted++;
      continue;
    }

    // Sonic Thunderdrum shatters enemy ambushes or echoes across cliffs
    if (mech === 'sonic_thunder' && rng() < 0.28) {
      const nearbyRival = living.find(
        (o) => o.id !== t.id && o.location === t.location && (!t.teamId || o.teamId !== t.teamId)
      );
      if (nearbyRival && nearbyRival.isCamouflaged) {
        nearbyRival.isCamouflaged = false;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `SONIC ECHO-SCAN: ${dName} (${sp.speciesName}) sends a thunderous acoustic pulse across ${locName}, blowing away ${nearbyRival.name}’s hidden camouflage!`,
          involvedIds: [t.id, nearbyRival.id],
        });
        emitted++;
        continue;
      }
    }

    // Magma Boulder / Thermal roost heals a wound occasionally
    if (mech === 'magma_boulder' && t.criticalInjuries.length > 0 && rng() < 0.28) {
      t.bandages = Math.min(5, t.bandages + 1);
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: `THERMAL ROOST: ${dName} (${sp.speciesName}) shields ${t.name} inside a warm volcanic cleft in ${locName} and unearths a rider’s fireproof salve pouch (+1 bandage).`,
        involvedIds: [t.id],
      });
      emitted++;
      continue;
    }

    // Storm Conduit surges in thunderstorms
    if (mech === 'storm_lightning' && state.isThunderstormPhase && rng() < 0.4) {
      t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'weather',
        text: `LIGHTNING RIDE! ${t.name} rides ${dName} (${sp.speciesName}) straight into the thunderhead over ${locName}, drinking crackling arcs of lightning to the awe of Capitol cameras!`,
        involvedIds: [t.id],
      });
      emitted++;
      continue;
    }

    // Scrappy Hatchling comedic antics & nest-raiding
    if (mech === 'scrappy_hatchling' && rng() < 0.36) {
      t.hunger = 0;
      t.treatedFood = Math.min(15, t.treatedFood + 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `HATCHLING MISCHIEF: While larger dragons circle overhead in ${locName}, tiny ${dName} (${sp.speciesName}) sneaks into an unattended roost and trots back proudly to ${t.name} carrying stolen smoked meat!`,
        involvedIds: [t.id],
      });
      emitted++;
      continue;
    }
  }

  return logs;
}

/**
 * Event-driven Dragon-Rider Bond Evolution!
 */
export function tryEvolveDragonBondForPhase(
  state: EngineState,
  rng: () => number,
  makeEntryId: () => string
): LogEntry[] {
  const logs: LogEntry[] = [];
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && getDragonSpeciesByName(t.powerName));

  for (const t of living) {
    const triggers = t.pendingPowerEvoEvents ?? [];
    if (triggers.length === 0) continue;
    t.pendingPowerEvoEvents = [];

    const oldLv = t.powerLevel ?? 1;
    if (oldLv >= 12) continue;

    const priorityOrder: Record<string, number> = {
      underdog_clash: 5,
      survived_wound: 4,
      ally_loss: 3,
      arena_event: 2,
      kill: 1,
    };
    const best = [...triggers].sort(
      (a, b) => (priorityOrder[b.kind] ?? 0) - (priorityOrder[a.kind] ?? 0)
    )[0];

    let odds = 0.36;
    if (best.kind === 'underdog_clash') odds = 0.72;
    else if (best.kind === 'survived_wound') odds = 0.55;
    else if (best.kind === 'ally_loss') odds = 0.5;
    else if (best.kind === 'arena_event') odds = 0.45;
    if (oldLv <= 3) odds += 0.16;
    if (rng() > odds) continue;

    const sp = getDragonSpeciesByName(t.powerName)!;
    const dName = t.dragonName ?? sp.speciesName;
    const gain = oldLv <= 3 && rng() < 0.6 ? 2 : 1;
    const newLv = Math.min(12, oldLv + gain);
    t.powerLevel = newLv;
    const note = `Bond Lv ${oldLv} → Lv ${newLv} (${best.detail})`;
    t.powerEvolutions = [...(t.powerEvolutions ?? []), note];

    const lead =
      best.kind === 'arena_event'
        ? `After braving ${best.detail} wing-to-wing`
        : best.kind === 'survived_wound'
        ? `Forged through mortal peril during ${best.detail}`
        : best.kind === 'ally_loss'
        ? `Driven by fierce grief over ${best.detail}`
        : best.kind === 'underdog_clash'
        ? `Defying every odd after ${best.detail}`
        : `Roaring in aerial triumph after ${best.detail}`;

    const flavor =
      oldLv <= 3
        ? `tiny ${dName} (${sp.speciesName}) hits a fierce growth spurt—its fire hotter and its bond with ${t.name} unshakable (Power Lv ${oldLv} → ${newLv}/12)!`
        : newLv >= 11
        ? `${t.name} and ${dName} (${sp.speciesName}) achieve TITAN-WING SYNERGY—moving as a single apex force of the skies (Power Lv ${oldLv} → ${newLv}/12)!`
        : `${t.name} and ${dName} (${sp.speciesName}) deepen their rider-dragon bond, unlocking deadlier aerial maneuvers (Power Lv ${oldLv} → ${newLv}/12)!`;

    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `DRAGON BOND EVOLVED! ${lead}, ${flavor}`,
      involvedIds: [t.id],
    });
  }

  return logs;
}

/**
 * Overhauled aerial dragon-riding combat KILL messages for Dragonspire Aerie.
 * Every combat kill features the attacker's bonded dragon, its breath/talons/wings,
 * and aerial dogfighting against the victim and their dragon.
 */
export function generateDragonKillBlowMessage(
  attacker: TributeState,
  victim: TributeState,
  arenaThemeId?: ArenaThemeId
): { message: string; causeOfDeath: string; isGruesomeEvil?: boolean } {
  const a = attacker.name;
  const vName = victim.name;
  const ap = getPronouns(attacker);
  const vp = getPronouns(victim);
  const attSp = getDragonSpeciesByName(attacker.powerName);
  const defSp = getDragonSpeciesByName(victim.powerName);
  const attDragon = attacker.dragonName
    ? `${attacker.dragonName} (${attSp?.speciesName ?? attacker.powerName ?? 'dragon'})`
    : attSp?.speciesName ?? attacker.powerName ?? 'bonded dragon';
  const attShort = attacker.dragonName ?? attSp?.speciesName ?? 'dragon';
  const defShort = victim.dragonName ?? defSp?.speciesName ?? 'dragon';
  const breath = attSp?.breathNoun ?? 'blazing dragonfire';
  const dk: PowerDamageKind = attSp?.damageKind ?? 'burn';
  const loc = getArenaTheme(arenaThemeId ?? 'dragon_rider_peaks').locationNarrativeLabels[
    attacker.location
  ];

  const templatesByKind: Record<PowerDamageKind, [string, string][]> = {
    burn: [
      [
        `${a} banks ${attDragon} into a blistering high-altitude stoop over ${loc}; ${attShort} unleashes ${breath}, engulfing ${vName} in the saddle and sending ${vp.obj} spiraling lifeless from the sky.`,
        `incinerated mid-air by ${a} and ${attShort}'s ${breath}`,
      ],
      [
        `Wheeling tight around ${defShort}'s flank, ${a} signals ${attDragon} to loose a roaring torrent of ${breath}, blasting ${vName} out of ${vp.poss} saddle in flames.`,
        `burned out of the sky by ${a}'s dragon ${attShort}`,
      ],
      [
        `${a} drives ${attDragon} head-on through the smoke; ${attShort} locks wings with ${defShort} and blasts ${vName} at point-blank range with ${breath}.`,
        `killed by ${a} and ${attShort}'s ${breath}`,
      ],
    ],
    energy: [
      [
        `Diving faster than sound out of the clouds above ${loc}, ${a} guides ${attDragon} straight onto ${vName}'s tail—one crackling shot of ${breath} shatters ${vp.poss} saddle and ends ${vp.poss} life instantly.`,
        `blasted out of the sky by ${a} and ${attShort}'s ${breath}`,
      ],
      [
        `${a} snaps ${attDragon} into a razor barrel-roll past ${defShort} and fires ${breath} dead-center into ${vName}, hurling ${vp.obj} lifeless onto the basalt crags below.`,
        `struck down mid-flight by ${a}'s dragon ${attShort}`,
      ],
      [
        `With a sharp whistle from ${a}, ${attDragon} unloads a blinding salvo of ${breath} across ${vName}'s flight path, killing ${vp.obj} in a thunderclap of plasma.`,
        `obliterated in an aerial dogfight by ${a} and ${attShort}`,
      ],
    ],
    electric: [
      [
        `${a} arcs ${attDragon} high above ${loc} and channels ${breath} straight down onto ${vName}, lighting up the clouds as ${vName} plunges lifeless from ${defShort}'s back.`,
        `electrocuted mid-flight by ${a} and ${attShort}'s ${breath}`,
      ],
      [
        `Sparks rippling down its wings, ${attDragon} closes fast on ${a}'s command and jolts ${vName} square in the saddle with ${breath}, stopping ${vp.poss} heart instantly.`,
        `struck by lightning from ${a}'s dragon ${attShort}`,
      ],
    ],
    frost: [
      [
        `${a} sweeps ${attDragon} across ${vName}'s thermal climb; ${attShort} unleashes ${breath}, flash-freezing ${vName} in ${vp.poss} harness before ${vp.obj} plummets from the clouds.`,
        `frozen mid-air by ${a} and ${attShort}'s ${breath}`,
      ],
      [
        `Riding a biting downdraft over ${loc}, ${a} commands ${attDragon} to bury ${vName} in a lethal gale of ${breath}, icing ${defShort}'s wings and sending ${vName} crashing fatally to the rocks.`,
        `frozen and downed by ${a}'s dragon ${attShort}`,
      ],
    ],
    blunt: [
      [
        `${a} pulls ${attDragon} into a thunderous ramming dive; ${attShort} slams ${vName} with ${breath}, shattering ${vp.poss} guard and sending ${vp.obj} tumbling fatally off ${defShort}'s saddle.`,
        `unseated and crushed mid-air by ${a} and ${attShort}`,
      ],
      [
        `Roaring over ${loc}, ${attDragon} answers ${a}'s signal with a point-blank shockwave of ${breath} that snaps ${vName}'s ribs and hurls ${vp.obj} lifeless down the cliffside.`,
        `blasted from the sky by ${a}'s dragon ${attShort}`,
      ],
    ],
    slash: [
      [
        `${a} banks ${attDragon} sideways in a razor-close flyby over ${loc}; ${attShort}'s knife-edged wings and ${breath} slice straight across ${vName} in the saddle.`,
        `cleaved mid-flight by ${a}'s dragon ${attShort}`,
      ],
      [
        `Out-turning ${defShort} in a tight vertical loop, ${a} urges ${attDragon} in close—${attShort}'s sweeping talons and ${breath} tear fatally through ${vName}'s defenses.`,
        `torn down in an aerial clash by ${a} and ${attShort}`,
      ],
    ],
    puncture: [
      [
        `${a} whips ${attDragon} into a snap-turn above ${loc}, unleashing a storm of ${breath} that skewers ${vName} straight through the saddle.`,
        `impaled mid-air by ${a} and ${attShort}'s ${breath}`,
      ],
      [
        `${a} pins ${vName}'s flight line against the basalt spires as ${attDragon} dives in with ${breath} and hooked talons, ending ${vName}'s flight permanently.`,
        `impaled in a sky-duel by ${a}'s dragon ${attShort}`,
      ],
    ],
    toxic: [
      [
        `${a} swoops ${attDragon} cleanly over ${vName}'s blind spot and drenches ${vp.obj} in ${breath}, melting ${vp.poss} harness and dropping ${vp.obj} fatally into ${loc}.`,
        `dissolved and downed by ${a} and ${attShort}'s ${breath}`,
      ],
      [
        `Circling tight around ${defShort}, ${a} has ${attDragon} blanket ${vName} in ${breath}, overwhelming ${vp.obj} before ${vp.subj} can pull up.`,
        `killed by ${a} and ${attShort}'s ${breath}`,
      ],
    ],
    psychic: [
      [
        `${a} commands ${attDragon} into a terrifying dive, overwhelming ${vName} with ${breath} and unseating ${vp.obj} fatally over ${loc}.`,
        `downed in an aerial duel by ${a} and ${attShort}`,
      ],
    ],
  };

  // Extra hilarious giant-slayer kill line if a Scrappy Hatchling takes down a giant!
  if (attSp?.mechanicId === 'scrappy_hatchling' && (victim.powerLevel ?? 1) >= 8) {
    return {
      message: `INCREDIBLE AERIAL UPSET! Tiny ${attDragon} zooms straight past ${defShort}'s giant jaws on ${a}'s whistle, unleashing ${breath} right in ${vName}'s face—sending ${vName} pitching wildly out of the saddle to a fatal fall over ${loc}!`,
      causeOfDeath: `outmaneuvered and downed by ${a} and tiny ${attShort}`,
    };
  }

  const pool = templatesByKind[dk] ?? templatesByKind.burn;
  const picked = pickRandom(pool);
  return {
    message: picked[0],
    causeOfDeath: picked[1],
    isGruesomeEvil: attacker.morality === 'evil' && ap.subj !== '',
  };
}

/**
 * Overhauled aerial dragon-riding combat WOUND messages for Dragonspire Aerie.
 */
export function generateDragonWoundMessage(
  attacker: TributeState,
  victim: TributeState,
  bodyPart: BodyPart
): { message: string; woundType: string; isBlunt: boolean } {
  const a = attacker.name;
  const vName = victim.name;
  const vp = getPronouns(victim);
  const attSp = getDragonSpeciesByName(attacker.powerName);
  const defSp = getDragonSpeciesByName(victim.powerName);
  const attDragon = attacker.dragonName
    ? `${attacker.dragonName} (${attSp?.speciesName ?? attacker.powerName ?? 'dragon'})`
    : attSp?.speciesName ?? attacker.powerName ?? 'dragon';
  const attShort = attacker.dragonName ?? attSp?.speciesName ?? 'dragon';
  const defShort = victim.dragonName ?? defSp?.speciesName ?? 'dragon';
  const breath = attSp?.breathNoun ?? 'dragonfire';
  const dk: PowerDamageKind = attSp?.damageKind ?? 'burn';

  const isBlunt = dk === 'blunt' || dk === 'psychic';
  const woundType =
    dk === 'burn' || dk === 'energy'
      ? 'dragonfire burn'
      : dk === 'electric'
      ? 'lightning burn'
      : dk === 'frost'
      ? 'frostbite gash'
      : dk === 'slash'
      ? 'talon gash'
      : dk === 'puncture'
      ? 'spine puncture'
      : dk === 'toxic'
      ? 'acid burn'
      : bodyPart === 'stomach'
      ? 'fractured ribs'
      : 'fractured bone';

  const partLabel = bodyPart === 'stomach' ? (isBlunt ? 'ribs' : 'torso') : bodyPart;

  const lines: string[] = [
    `${a} swoops ${attDragon} past ${defShort} in a fierce dogfight, grazing ${vName}'s ${partLabel} with ${breath} and leaving a painful ${woundType}.`,
    `Banking sharp above ${vName}, ${a} signals ${attShort} to lash out with ${breath}—catching ${vName} across ${vp.poss} ${partLabel} with a nasty ${woundType} before ${defShort} veers clear.`,
    `${attDragon} locks wingtips with ${defShort} on ${a}'s command, raking ${vName}'s ${partLabel} with ${breath} and inflicting a bleeding ${woundType}.`,
  ];

  return {
    message: pickRandom(lines),
    woundType,
    isBlunt,
  };
}
