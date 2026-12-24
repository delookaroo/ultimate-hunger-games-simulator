/**
 * Bespoke per-move combat, trainer-kill, and collateral-wound templates for every single
 * move in ELEMENT_MOVE_POOLS (36 moves) and SHARED_MOVE_POOL (24 moves, including all 7
 * untyped/normal physical moves).
 *
 * Placeholders:
 *   {aSubj}   -> Attacker subject ("Alice's Cinderjaw (Lv.4)" or "The wild Sootrat (Lv.2)")
 *   {dObj}    -> Defender object ("Bob's Brineveil (Lv.3)" or "the wild Gustflea (Lv.2)")
 *   {aOwner}  -> Attacker owner name ("Alice" or "The wild beast")
 *   {aMon}    -> Attacker monster display name
 *   {dMon}    -> Defender monster display name
 *   {victim}  -> Defeated tamer's name
 *   {vSub}    -> Victim subject pronoun (he/she/they)
 *   {vObj}    -> Victim object pronoun (him/her/them)
 *   {vPos}    -> Victim possessive pronoun (his/her/their)
 *   {bodyPart}-> Injured body part
 *   {move}    -> Move name
 *   {eff}     -> Effectiveness tag (empty for untyped/normal moves)
 */

export interface MoveCombatMessageSet {
  isUntyped?: boolean;
  monsterDowned: [string, string];
  trainerKill: [string, string];
  wound: [string, string];
  woundType: string;
  isBlunt: boolean;
}

export const MOVE_COMBAT_MESSAGES: Record<string, MoveCombatMessageSet> = {
  // ==========================================================================
  // UNIVERSAL UNTYPED / NORMAL PHYSICAL MOVES (7) — NEVER use elemental imagery
  // ==========================================================================
  'Tendon Rip': {
    isUntyped: true,
    monsterDowned: [
      '{aSubj} drops low with {move}, snapping straight across {dObj}\'s hind legs and severing its tendons until it collapses!',
      'Lunging beneath its guard, {aSubj} executes {move}—ripping through {dObj}\'s hamstrings so violently that it crumples to the ground!',
    ],
    trainerKill: [
      'After dropping {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} darts past the wreckage, hamstrings {victim} with a vicious snap, and tears {vObj} open before {vSub} can crawl away!',
      'With {victim}\'s {dMon} crippled by {move}, {aOwner}\'s {aMon} shoots low to shred {victim}\'s tendons and savagely finishes {vObj} on the dirt!',
    ],
    wound: [
      'Darting past {victim}\'s {dMon}, {aOwner}\'s {aMon} snaps low with {move}, ripping a jagged gash across {victim}\'s {bodyPart}!',
      '{aOwner}\'s {aMon} follows through on {move}, raking serrated teeth across {victim}\'s {bodyPart} and leaving shredded muscle!',
    ],
    woundType: 'severed tendon gash',
    isBlunt: false,
  },
  'Throat Clamp': {
    isUntyped: true,
    monsterDowned: [
      '{aSubj} lunges forward with {move}, locking its jaws tight across {dObj}\'s windpipe until the beast goes limp!',
      'Driving straight for the neck, {aSubj} sinks {move} onto {dObj} and crushes its throat until it drops unconscious!',
    ],
    trainerKill: [
      'Releasing {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} vaults straight onto {victim} with {move}, clamping down hard on {vPos} windpipe until {victim} stops struggling!',
      'With {victim}\'s {dMon} down, {aOwner}\'s {aMon} lunges at {victim}\'s neck with {move} and crushes {vPos} throat in one brutal bite!',
    ],
    wound: [
      '{aOwner}\'s {aMon} whips sideways during {move}, catching {victim}\'s {bodyPart} in a bone-bruising snap of its jaws!',
      'As {aOwner}\'s {aMon} thrashes with {move}, its jaws clip {victim}\'s {bodyPart} and tear deep puncture marks!',
    ],
    woundType: 'crushing jaw bite',
    isBlunt: false,
  },
  'Carapace Ram': {
    isUntyped: true,
    monsterDowned: [
      '{aSubj} lowers its armored head and barrels forward with {move}, slamming {dObj} off its feet like a living battering ram!',
      'Charging at full tilt, {aSubj} delivers a thunderous {move} straight into {dObj}\'s flank, bowling it over unconscious!',
    ],
    trainerKill: [
      'Plowing straight past {victim}\'s downed {dMon}, {aOwner}\'s {aMon} slams into {victim} with {move}, shattering {vPos} chest against the ground!',
      'With {victim}\'s {dMon} bowled over by {move}, {aOwner}\'s {aMon} charges headlong into {victim} and pulverizes {vObj} on impact!',
    ],
    wound: [
      'The shock of {aOwner}\'s {aMon}\'s {move} sends {victim} sprawling backward, badly battering {victim}\'s {bodyPart}!',
      '{aOwner}\'s {aMon} clips {victim}\'s {bodyPart} during its charging {move}, leaving a heavy blunt-force bruise!',
    ],
    woundType: 'battering-ram fracture',
    isBlunt: true,
  },
  'Dread Howl': {
    isUntyped: true,
    monsterDowned: [
      '{aSubj} rears back and unleashes a marrow-curdling {move}, sending {dObj} staggering in sheer terror before crashing down!',
      'A piercing {move} bursts from {aSubj}\'s jaws, shattering {dObj}\'s nerve and dropping it trembling in the dirt!',
    ],
    trainerKill: [
      'As {victim}\'s {dMon} collapses from {move}, {aOwner}\'s {aMon} unleashes another ear-splitting shriek inches from {victim}\'s face—paralyzing {vObj} long enough to maul {vObj} to death!',
      'Leaving {victim}\'s {dMon} broken by {move}, {aOwner}\'s {aMon} corners the stunned {victim} and tears into {vObj} without hesitation!',
    ],
    wound: [
      'The concussive shriek of {aOwner}\'s {aMon}\'s {move} knocks {victim} off balance onto jagged ground, wrenching {victim}\'s {bodyPart}!',
      'Rattled by {aOwner}\'s {aMon}\'s terrifying {move}, {victim} stumbles hard and violently injures {vPos} {bodyPart}!',
    ],
    woundType: 'concussive shock trauma',
    isBlunt: true,
  },
  'Carrion Feast': {
    isUntyped: true,
    monsterDowned: [
      '{aSubj} tackles {dObj} down with {move}, tearing savage bites out of its hide until it collapses exhausted!',
      'Driven by ravenous fury, {aSubj} mauls {dObj} with {move}, ripping chunks free and knocking the beast out cold!',
    ],
    trainerKill: [
      'Standing over {victim}\'s broken {dMon}, {aOwner}\'s {aMon} turns its bloodied jaws on {victim} with {move} and devours {vObj} alive!',
      'Invigorated by {move}, {aOwner}\'s {aMon} leaps straight onto the defenseless {victim} and tears {vObj} to pieces!',
    ],
    wound: [
      'In the feeding frenzy of {move}, {aOwner}\'s {aMon} snaps sideways and rips a bloody chunk from {victim}\'s {bodyPart}!',
      '{aOwner}\'s {aMon} lunges past {victim}\'s {dMon} with {move}, leaving deep ragged tooth-gouges across {victim}\'s {bodyPart}!',
    ],
    woundType: 'ragged mauling tear',
    isBlunt: false,
  },
  'Juggernaut Stomp': {
    isUntyped: true,
    monsterDowned: [
      '{aSubj} rears high and brings {move} crashing down, flattening {dObj} into a cracked crater in the dirt!',
      'With earth-shaking force, {aSubj} slams {move} directly onto {dObj}, knocking the wind and fight straight out of it!',
    ],
    trainerKill: [
      'Having flattened {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} looms over {victim} and brings its colossal foot crashing straight down to crush {vObj}!',
      'Stepping right over {victim}\'s crushed {dMon}, {aOwner}\'s {aMon} finishes {victim} with a single earth-splitting {move}!',
    ],
    wound: [
      'The ground-buckling tremor of {aOwner}\'s {aMon}\'s {move} throws {victim} hard into the rocks, mangling {victim}\'s {bodyPart}!',
      'A glancing blow from {aOwner}\'s {aMon}\'s {move} slams into {victim}\'s {bodyPart} with bone-crushing weight!',
    ],
    woundType: 'crushing stomp impact',
    isBlunt: true,
  },
  'Cataclysm Roar': {
    isUntyped: true,
    monsterDowned: [
      '{aSubj} opens wide and unleashes {move}, blasting a deafening shockwave that hurls {dObj} tumbling into unconsciousness!',
      'A thunderous {move} erupts from {aSubj}, rattling the earth and blowing {dObj} straight off its feet!',
    ],
    trainerKill: [
      'The concussive blast of {aOwner}\'s {aMon}\'s {move} flattens {victim}\'s {dMon} and hurls {victim} into a jagged outcrop, breaking {vPos} neck on impact!',
      'With {victim}\'s {dMon} blown away by {move}, {aOwner}\'s {aMon} charges through the dust cloud and crushes the disoriented {victim}!',
    ],
    wound: [
      'The roaring pressure wave of {aOwner}\'s {aMon}\'s {move} slams {victim} off {vPos} feet, brutally wrenching {victim}\'s {bodyPart}!',
      'Flying debris kicked up by {aOwner}\'s {aMon}\'s {move} rips straight into {victim}\'s {bodyPart}!',
    ],
    woundType: 'shockwave blunt trauma',
    isBlunt: true,
  },

  // ==========================================================================
  // PYROCLAST ELEMENT MOVES (3)
  // ==========================================================================
  'Cinder Snap': {
    monsterDowned: [
      '{aSubj} snaps blistered sparks across {dObj} with {move}{eff}, peppering its hide in searing embers until it drops!',
      'With a sharp crack of heat, {aSubj} lands {move}{eff} on {dObj}, scorching it into a smoking heap!',
    ],
    trainerKill: [
      'After dropping {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} snaps a flurry of white-hot cinders into {victim}\'s face and ignites {vObj} where {vSub} falls!',
      'With {victim}\'s {dMon} smoking from {move}, {aOwner}\'s {aMon} charges in and sears {victim} to death in a shower of popping embers!',
    ],
    wound: [
      'Stray sparks from {aOwner}\'s {aMon}\'s {move}{eff} blister straight across {victim}\'s {bodyPart}!',
      'A snap of glowing embers from {aOwner}\'s {aMon}\'s {move}{eff} scorches deep burns into {victim}\'s {bodyPart}!',
    ],
    woundType: 'blistering cinder burn',
    isBlunt: false,
  },
  'Slag Torrent': {
    monsterDowned: [
      '{aSubj} heaves a blistering wave of molten rock across {dObj} with {move}{eff}, burying it under smoking slag!',
      'A roaring river of liquid slag from {aSubj}\'s {move}{eff} washes over {dObj}, knocking it out cold!',
    ],
    trainerKill: [
      'Once {victim}\'s {dMon} sinks beneath {move}, {aOwner}\'s {aMon} hurls a second wave of molten slag straight across {victim}, burning {vObj} to ash!',
      'Leaping over {victim}\'s charred {dMon}, {aOwner}\'s {aMon} engulfs {victim} in a lethal surge of {move}!',
    ],
    wound: [
      'Splattering droplets from {aOwner}\'s {aMon}\'s {move}{eff} sear straight through {victim}\'s gear and burn {vPos} {bodyPart}!',
      'A boiling splash of molten rock from {aOwner}\'s {aMon}\'s {move}{eff} scalds {victim}\'s {bodyPart}!',
    ],
    woundType: 'molten slag burn',
    isBlunt: false,
  },
  'Caldera Detonation': {
    monsterDowned: [
      '{aSubj} erupts in a blinding volcanic blast with {move}{eff}, hurling {dObj} out of the smoke cloud defeated!',
      'The ground splits in fire as {aSubj} triggers {move}{eff}, obliterating {dObj}\'s footing in one cataclysmic detonation!',
    ],
    trainerKill: [
      'The volcanic shockwave of {aOwner}\'s {aMon}\'s {move} finishes {victim}\'s {dMon} and engulfs {victim} in a pillar of superheated magma!',
      'With {victim}\'s {dMon} blasted aside by {move}, {aOwner}\'s {aMon} unleashes a point-blank magma eruption that incinerates {victim}!',
    ],
    wound: [
      'The scorching blast wave of {aOwner}\'s {aMon}\'s {move}{eff} slams {victim} back and chars {vPos} {bodyPart}!',
      'Superheated ash from {aOwner}\'s {aMon}\'s {move}{eff} lashes painfully across {victim}\'s {bodyPart}!',
    ],
    woundType: 'volcanic blast burn',
    isBlunt: false,
  },

  // ==========================================================================
  // ABYSSAL ELEMENT MOVES (3)
  // ==========================================================================
  'Brine Lash': {
    monsterDowned: [
      '{aSubj} whips a high-pressure jet of scalding salt water with {move}{eff}, slicing across {dObj} until it collapses!',
      'A razor-thin ribbon of pressurized brine from {aSubj}\'s {move}{eff} batters {dObj} flat into the mud!',
    ],
    trainerKill: [
      'Having lashed {victim}\'s {dMon} down with {move}, {aOwner}\'s {aMon} whips a scalding stream of brine straight across {victim}\'s throat!',
      'With {victim}\'s {dMon} beaten by {move}, {aOwner}\'s {aMon} cuts {victim} down with a lethal barrage of pressurized salt-water jets!',
    ],
    wound: [
      'A stray whip of pressurized brine from {aOwner}\'s {aMon}\'s {move}{eff} flays raw gashes across {victim}\'s {bodyPart}!',
      'Scalding salt-water spray from {aOwner}\'s {aMon}\'s {move}{eff} blisters {victim}\'s {bodyPart}!',
    ],
    woundType: 'pressurized brine laceration',
    isBlunt: false,
  },
  'Undertow Crush': {
    monsterDowned: [
      '{aSubj} unleashes {move}{eff}, slamming crushing trench-water pressure onto {dObj} until its knees buckle!',
      'A churning surge of heavy dark water from {aSubj}\'s {move}{eff} pins {dObj} flat and knocks it unconscious!',
    ],
    trainerKill: [
      'Dragging past {victim}\'s downed {dMon}, {aOwner}\'s {aMon} engulfs {victim} in {move}, crushing {vPos} ribs beneath relentless water pressure until {vSub} drowns!',
      'With {victim}\'s {dMon} pinned by {move}, {aOwner}\'s {aMon} coils dark crushing water around {victim} and holds {vObj} down until the struggle stops!',
    ],
    wound: [
      'A crushing surge of dark water from {aOwner}\'s {aMon}\'s {move}{eff} slams {victim} into stone, wrenching {vPos} {bodyPart}!',
      'The heavy backwash of {aOwner}\'s {aMon}\'s {move}{eff} batters {victim}\'s {bodyPart} against the rocks!',
    ],
    woundType: 'hydrostatic crush bruise',
    isBlunt: true,
  },
  'Hadal Maelstrom': {
    monsterDowned: [
      '{aSubj} summons a freezing abyssal vortex with {move}{eff}, swallowing {dObj} and spitting it out unconscious!',
      'A spiraling black whirlpool erupts from {aSubj}\'s {move}{eff}, slamming {dObj} into defeat!',
    ],
    trainerKill: [
      'The freezing vortex of {aOwner}\'s {aMon}\'s {move} tears {victim}\'s {dMon} aside and pulls {victim} into its crushing black depths until {vSub} stops breathing!',
      'With {victim}\'s {dMon} swept away by {move}, {aOwner}\'s {aMon} drags {victim} into the swirling abyssal surge and drowns {vObj}!',
    ],
    wound: [
      'The violent whirlpool spray of {aOwner}\'s {aMon}\'s {move}{eff} flings {victim} sideways, battering {vPos} {bodyPart}!',
      'Frigid debris whipped out of {aOwner}\'s {aMon}\'s {move}{eff} gashes {victim}\'s {bodyPart}!',
    ],
    woundType: 'abyssal vortex trauma',
    isBlunt: true,
  },

  // ==========================================================================
  // VOLT-WRAITH ELEMENT MOVES (3)
  // ==========================================================================
  'Static Needle': {
    monsterDowned: [
      '{aSubj} flicks razor-thin darts of lightning with {move}{eff}, locking up {dObj}\'s muscles until it topples stiff!',
      'A rapid volley of electric barbs from {aSubj}\'s {move}{eff} jolts {dObj} straight into unconsciousness!',
    ],
    trainerKill: [
      'After dropping {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} fires a concentrated volley of lightning needles straight into {victim}\'s heart!',
      'With {victim}\'s {dMon} convulsing from {move}, {aOwner}\'s {aMon} threads a lethal burst of electric darts right through {victim}!',
    ],
    wound: [
      'Errant sparks from {aOwner}\'s {aMon}\'s {move}{eff} pierce {victim}\'s {bodyPart} with stinging electric puncture burns!',
      'A stray lightning needle from {aOwner}\'s {aMon}\'s {move}{eff} jolts cleanly into {victim}\'s {bodyPart}!',
    ],
    woundType: 'electric needle burn',
    isBlunt: false,
  },
  'Arc-Coil Whip': {
    monsterDowned: [
      '{aSubj} snaps a crackling lash of blue lightning with {move}{eff}, coiling around {dObj} and frying it to the ground!',
      'A blinding plasma-blue whip from {aSubj}\'s {move}{eff} cracks across {dObj}, dropping it in a shower of sparks!',
    ],
    trainerKill: [
      'Snapping past {victim}\'s smoking {dMon}, {aOwner}\'s {aMon} lashes {move} around {victim}\'s torso and pumps lethal voltage through {vObj}!',
      'With {victim}\'s {dMon} fried by {move}, {aOwner}\'s {aMon} whips a blinding blue arc straight through {victim}\'s chest!',
    ],
    wound: [
      'The crackling tail of {aOwner}\'s {aMon}\'s {move}{eff} whips across {victim}\'s {bodyPart}, leaving charred branching burns!',
      'A rebounding blue arc from {aOwner}\'s {aMon}\'s {move}{eff} sears {victim}\'s {bodyPart}!',
    ],
    woundType: 'arc-whip electrocution burn',
    isBlunt: false,
  },
  'Kilovolt Rupture': {
    monsterDowned: [
      '{aSubj} calls down a roaring pillar of phantom voltage with {move}{eff}, blasting {dObj} out cold in blinding thunder!',
      'The air detonates with ozone as {aSubj}\'s {move}{eff} slams straight into {dObj} and flattens it!',
    ],
    trainerKill: [
      'A deafening pillar of voltage from {aOwner}\'s {aMon}\'s {move} finishes {victim}\'s {dMon} and discharges straight into {victim}, stopping {vPos} heart instantly!',
      'Standing amid crackling ozone over {victim}\'s {dMon}, {aOwner}\'s {aMon} drops a second {move} directly onto {victim}!',
    ],
    wound: [
      'Ground current from {aOwner}\'s {aMon}\'s {move}{eff} surges up through {victim}\'s {bodyPart}, searing nerves and flesh!',
      'The thunderous discharge of {aOwner}\'s {aMon}\'s {move}{eff} blasts {victim} back and scorches {vPos} {bodyPart}!',
    ],
    woundType: 'high-voltage lightning burn',
    isBlunt: false,
  },

  // ==========================================================================
  // BLIGHT ELEMENT MOVES (3)
  // ==========================================================================
  'Bile Spit': {
    monsterDowned: [
      '{aSubj} sprays a hiss of caustic green venom with {move}{eff}, blinding and dropping {dObj} onto the dirt!',
      'A blistering stream of {move}{eff} from {aSubj} coats {dObj}\'s hide until it collapses retching!',
    ],
    trainerKill: [
      'After dropping {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} hurls a thick glob of caustic bile straight across {victim}\'s face and lets the acid finish {vObj}!',
      'With {victim}\'s {dMon} incapacitated by {move}, {aOwner}\'s {aMon} drenches the defenseless {victim} in blistering digestive venom!',
    ],
    wound: [
      'Hissing droplets from {aOwner}\'s {aMon}\'s {move}{eff} splash across {victim}\'s {bodyPart}, eating painfully into the skin!',
      'A caustic spray from {aOwner}\'s {aMon}\'s {move}{eff} blisters {victim}\'s {bodyPart}!',
    ],
    woundType: 'caustic bile burn',
    isBlunt: false,
  },
  'Necrotic Cloud': {
    monsterDowned: [
      '{aSubj} floods the battlefield in choking rot-spores with {move}{eff}, suffocating {dObj} into unconsciousness!',
      'A sickly purple haze from {aSubj}\'s {move}{eff} overwhelms {dObj}, dropping it coughing to the ground!',
    ],
    trainerKill: [
      'While {victim}\'s {dMon} collapses inside {move}, {aOwner}\'s {aMon} traps {victim} in the suffocating rot-spores until {vPos} lungs give out!',
      'With {victim}\'s {dMon} felled by {move}, {aOwner}\'s {aMon} envelops {victim} in a dense plume of flesh-eating spores!',
    ],
    wound: [
      'Drifting rot-spores from {aOwner}\'s {aMon}\'s {move}{eff} blister angrily across {victim}\'s {bodyPart}!',
      'Caustic fumes from {aOwner}\'s {aMon}\'s {move}{eff} leave a stinging necrotic rash on {victim}\'s {bodyPart}!',
    ],
    woundType: 'necrotic spore burn',
    isBlunt: false,
  },
  'Plague Liquefaction': {
    monsterDowned: [
      '{aSubj} drenches the earth in bubbling septic ichor with {move}{eff}, dissolving {dObj}\'s footing and knocking it out!',
      'A surging mire of flesh-melting venom from {aSubj}\'s {move}{eff} brings {dObj} crashing down!',
    ],
    trainerKill: [
      'Once {victim}\'s {dMon} goes down in {move}, {aOwner}\'s {aMon} unleashes a foaming deluge of septic acid that dissolves {victim} on the spot!',
      'Stepping past {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} saturates {victim} in lethal {move}!',
    ],
    wound: [
      'Bubbling ichor flung by {aOwner}\'s {aMon}\'s {move}{eff} splashes across {victim}\'s {bodyPart}, searing raw flesh!',
      'Septic acid from {aOwner}\'s {aMon}\'s {move}{eff} eats cleanly through {victim}\'s gear into {vPos} {bodyPart}!',
    ],
    woundType: 'septic acid corrosion',
    isBlunt: false,
  },

  // ==========================================================================
  // IRONCLAD ELEMENT MOVES (3)
  // ==========================================================================
  'Piston Bash': {
    monsterDowned: [
      '{aSubj} drives a hydraulic iron-plated blow with {move}{eff}, hammering {dObj} flat into the dirt!',
      'With a deafening metallic clang, {aSubj} slams {move}{eff} into {dObj} and knocks it out cold!',
    ],
    trainerKill: [
      'Having hammered {victim}\'s {dMon} down with {move}, {aOwner}\'s {aMon} swings a riveted iron limb straight into {victim}, caving in {vPos} chest!',
      'With {victim}\'s {dMon} flattened by {move}, {aOwner}\'s {aMon} delivers a lethal steel-plated blow straight to {victim}\'s skull!',
    ],
    wound: [
      'A glancing strike from {aOwner}\'s {aMon}\'s {move}{eff} slams riveted steel into {victim}\'s {bodyPart}!',
      'The metallic recoil of {aOwner}\'s {aMon}\'s {move}{eff} batters {victim}\'s {bodyPart} with brutal blunt force!',
    ],
    woundType: 'piston-strike fracture',
    isBlunt: true,
  },
  'Shrapnel Guillotine': {
    monsterDowned: [
      '{aSubj} fires a storm of jagged steel shards with {move}{eff}, shredding {dObj}\'s guard until it collapses!',
      'A whirling burst of razor iron splinters from {aSubj}\'s {move}{eff} slices {dObj} down in a metallic spray!',
    ],
    trainerKill: [
      'After shredding {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} unleashes a point-blank fan of razor steel shards that cuts {victim} to ribbons!',
      'With {victim}\'s {dMon} felled by {move}, {aOwner}\'s {aMon} launches a lethal guillotine arc of spinning shrapnel across {victim}\'s neck!',
    ],
    wound: [
      'Ricocheting iron splinters from {aOwner}\'s {aMon}\'s {move}{eff} slice deep into {victim}\'s {bodyPart}!',
      'A jagged shard from {aOwner}\'s {aMon}\'s {move}{eff} buries itself straight into {victim}\'s {bodyPart}!',
    ],
    woundType: 'jagged steel shrapnel gash',
    isBlunt: false,
  },
  'Siege-Breaker Impact': {
    monsterDowned: [
      '{aSubj} crashes down with fortress-shattering momentum using {move}{eff}, burying {dObj} inside a steel-dented crater!',
      'Like a falling wrecking ball, {aSubj} slams {move}{eff} straight into {dObj} and obliterates its stance!',
    ],
    trainerKill: [
      'Leaving {victim}\'s {dMon} crushed beneath {move}, {aOwner}\'s {aMon} slams its massive iron frame straight onto {victim}, flattening {vObj} effortlessly!',
      'With {victim}\'s {dMon} broken by {move}, {aOwner}\'s {aMon} barrels through {victim} with unstoppable siege-engine force!',
    ],
    wound: [
      'The thunderous shockwave of {aOwner}\'s {aMon}\'s {move}{eff} hurls {victim} into rubble, crushing {vPos} {bodyPart}!',
      'Flying stone blasted loose by {aOwner}\'s {aMon}\'s {move}{eff} smashes squarely into {victim}\'s {bodyPart}!',
    ],
    woundType: 'siege-impact crush',
    isBlunt: true,
  },

  // ==========================================================================
  // OSSUARY ELEMENT MOVES (3)
  // ==========================================================================
  'Marrow Shatter': {
    monsterDowned: [
      '{aSubj} drives splintered bone spurs into {dObj} with {move}{eff}, cracking its guard and knocking it out!',
      'Jagged ivory spikes erupt from {aSubj}\'s {move}{eff}, impaling {dObj}\'s flank until it collapses!',
    ],
    trainerKill: [
      'After dropping {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} drives a razor bone spur straight through {victim}\'s chest!',
      'With {victim}\'s {dMon} shattered by {move}, {aOwner}\'s {aMon} skewers the defenseless {victim} on a volley of splintered bone!',
    ],
    wound: [
      'A flying bone splinter from {aOwner}\'s {aMon}\'s {move}{eff} punctures straight into {victim}\'s {bodyPart}!',
      'Jagged ivory shards from {aOwner}\'s {aMon}\'s {move}{eff} slice cleanly across {victim}\'s {bodyPart}!',
    ],
    woundType: 'splintered bone puncture',
    isBlunt: false,
  },
  'Ribcage Vise': {
    monsterDowned: [
      '{aSubj} clamps serrated ivory ribs around {dObj} with {move}{eff}, squeezing the breath straight out of it!',
      'Locked inside {aSubj}\'s snapping {move}{eff}, {dObj} goes limp and drops to the dirt!',
    ],
    trainerKill: [
      'Opening its serrated ribs off {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} snaps {move} shut around {victim} and crushes {vPos} spine!',
      'With {victim}\'s {dMon} broken by {move}, {aOwner}\'s {aMon} traps {victim} inside its jagged bone-cage until every rib snaps!',
    ],
    wound: [
      'Serrated bone prongs from {aOwner}\'s {aMon}\'s {move}{eff} rake brutally across {victim}\'s {bodyPart}!',
      'A snapping bone-ridge from {aOwner}\'s {aMon}\'s {move}{eff} clamps down on {victim}\'s {bodyPart} before {victim} wrenches free!',
    ],
    woundType: 'serrated bone crush',
    isBlunt: true,
  },
  'Catacomb Requiem': {
    monsterDowned: [
      '{aSubj} unleashes a whirling storm of screaming fossil blades with {move}{eff}, cutting {dObj} down into defeat!',
      'Hundreds of spinning bone-shards erupt from {aSubj}\'s {move}{eff}, burying {dObj} in a rattling mound!',
    ],
    trainerKill: [
      'As {victim}\'s {dMon} collapses beneath {move}, {aOwner}\'s {aMon} redirects the storm of screaming fossil blades straight through {victim}!',
      'With {victim}\'s {dMon} shredded by {move}, {aOwner}\'s {aMon} seals {victim}\'s fate beneath a lethal whirlwind of razor bone!',
    ],
    wound: [
      'Spinning fossil blades from {aOwner}\'s {aMon}\'s {move}{eff} carve deep gashes across {victim}\'s {bodyPart}!',
      'A stray shard from {aOwner}\'s {aMon}\'s {move}{eff} whistles past and slices open {victim}\'s {bodyPart}!',
    ],
    woundType: 'fossil-blade laceration',
    isBlunt: false,
  },

  // ==========================================================================
  // FROSTBITE ELEMENT MOVES (3)
  // ==========================================================================
  'Rime Fang': {
    monsterDowned: [
      '{aSubj} sinks frost-rimed teeth into {dObj} with {move}{eff}, numbing its limbs with spreading ice until it collapses!',
      'Crunching down with {move}{eff}, {aSubj} freezes {dObj}\'s hide solid around the bite and drops it cold!',
    ],
    trainerKill: [
      'Releasing {victim}\'s frozen {dMon}, {aOwner}\'s {aMon} clamps {move} onto {victim}\'s neck, freezing {vPos} blood mid-scream!',
      'With {victim}\'s {dMon} felled by {move}, {aOwner}\'s {aMon} buries its glacier-cold fangs deep into {victim} until frost claims {vObj}!',
    ],
    wound: [
      '{aOwner}\'s {aMon} snaps sideways with {move}{eff}, leaving frost-blackened fang punctures across {victim}\'s {bodyPart}!',
      'A glancing bite of {aOwner}\'s {aMon}\'s {move}{eff} freezes skin solid around {victim}\'s {bodyPart}!',
    ],
    woundType: 'frostbitten fang bite',
    isBlunt: false,
  },
  'Permafrost Lance': {
    monsterDowned: [
      '{aSubj} hurls razor spears of black glacier ice with {move}{eff}, pinning {dObj} to the earth unconscious!',
      'A whistling javelin of black ice from {aSubj}\'s {move}{eff} shatters across {dObj}, knocking it out cold!',
    ],
    trainerKill: [
      'After impaling {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} fires a second spear of black glacier ice straight through {victim}\'s chest!',
      'With {victim}\'s {dMon} pinned by {move}, {aOwner}\'s {aMon} skewers the fleeing {victim} with a razor icicle lance!',
    ],
    wound: [
      'Razor ice-shrapnel from {aOwner}\'s {aMon}\'s shattering {move}{eff} slices deep into {victim}\'s {bodyPart}!',
      'A grazing spear of black ice from {aOwner}\'s {aMon}\'s {move}{eff} cuts a frozen gash across {victim}\'s {bodyPart}!',
    ],
    woundType: 'glacial ice-lance gash',
    isBlunt: false,
  },
  'Absolute Zero Coffin': {
    monsterDowned: [
      '{aSubj} flash-freezes the air with {move}{eff}, encasing {dObj} in crackling subzero rime until it crashes down!',
      'Temperature plummets as {aSubj} triggers {move}{eff}, locking {dObj} inside a jagged shell of blue ice!',
    ],
    trainerKill: [
      'Leaving {victim}\'s {dMon} encased in {move}, {aOwner}\'s {aMon} breathes a subzero wave over {victim}, freezing {vObj} solid before shattering {vObj}!',
      'With {victim}\'s {dMon} locked in ice by {move}, {aOwner}\'s {aMon} traps {victim} inside a suffocating coffin of permafrost!',
    ],
    wound: [
      'The flash-freezing blast of {aOwner}\'s {aMon}\'s {move}{eff} turns skin white and brittle across {victim}\'s {bodyPart}!',
      'Shattering frost-shards from {aOwner}\'s {aMon}\'s {move}{eff} tear painfully into {victim}\'s {bodyPart}!',
    ],
    woundType: 'severe flash-frostbite',
    isBlunt: false,
  },

  // ==========================================================================
  // VERDANT ELEMENT MOVES (3)
  // ==========================================================================
  'Briar Snare': {
    monsterDowned: [
      '{aSubj} whips hooked ironwood thorns across {dObj} with {move}{eff}, tangling its limbs and dragging it down!',
      'Barbed brambles lash out from {aSubj}\'s {move}{eff}, slashing {dObj} off its feet!',
    ],
    trainerKill: [
      'After dragging {victim}\'s {dMon} down with {move}, {aOwner}\'s {aMon} whips barbed briar vines around {victim}\'s throat and pulls tight!',
      'With {victim}\'s {dMon} tangled in {move}, {aOwner}\'s {aMon} binds {victim} in hooked ironwood thorns and flays {vObj} alive!',
    ],
    wound: [
      'A whipping bramble from {aOwner}\'s {aMon}\'s {move}{eff} drags barbed thorns deep across {victim}\'s {bodyPart}!',
      'Hooked thorns from {aOwner}\'s {aMon}\'s {move}{eff} snag and tear open {victim}\'s {bodyPart}!',
    ],
    woundType: 'barbed briar laceration',
    isBlunt: false,
  },
  'Strangler Roots': {
    monsterDowned: [
      '{aSubj} erupts thick subterranean roots with {move}{eff}, coiling around {dObj} and crushing it unconscious!',
      'Massive barbed roots burst from the earth under {aSubj}\'s {move}{eff}, squeezing the fight out of {dObj}!',
    ],
    trainerKill: [
      'As {victim}\'s {dMon} goes limp inside {move}, subterranean roots erupt beneath {victim} and drag {vObj} underground to suffocate!',
      'With {victim}\'s {dMon} crushed by {move}, {aOwner}\'s {aMon} wraps iron-hard roots around {victim}\'s chest until {vPos} ribs snap!',
    ],
    wound: [
      'An erupting root from {aOwner}\'s {aMon}\'s {move}{eff} whips upward and smashes painfully into {victim}\'s {bodyPart}!',
      'Barbed roots from {aOwner}\'s {aMon}\'s {move}{eff} snare {victim}\'s {bodyPart}, tearing skin as {victim} rips free!',
    ],
    woundType: 'crushing root-snare tear',
    isBlunt: true,
  },
  'Carnivore Canopy': {
    monsterDowned: [
      '{aSubj} turns the earth into a snapping thicket of barbed plant-maws with {move}{eff}, chomping {dObj} into defeat!',
      'Razor-toothed botanical traps burst open under {aSubj}\'s {move}{eff}, mauling {dObj} flat!',
    ],
    trainerKill: [
      'Once {victim}\'s {dMon} falls to {move}, the snapping barbed jaws of {aOwner}\'s {aMon}\'s overgrowth clamp straight onto {victim} and swallow {vObj} whole!',
      'With {victim}\'s {dMon} devoured by {move}, {aOwner}\'s {aMon} closes a snapping canopy of thorny maws over the trapped {victim}!',
    ],
    wound: [
      'A snapping vine-maw from {aOwner}\'s {aMon}\'s {move}{eff} clamps briefly onto {victim}\'s {bodyPart}, leaving jagged puncture wounds!',
      'Thorny tendrils bursting from {aOwner}\'s {aMon}\'s {move}{eff} slash across {victim}\'s {bodyPart}!',
    ],
    woundType: 'carnivorous thorn-maw bite',
    isBlunt: false,
  },

  // ==========================================================================
  // UMBRAL ELEMENT MOVES (3)
  // ==========================================================================
  'Dusk Rake': {
    monsterDowned: [
      '{aSubj} darts through a blind spot with {move}{eff}, raking ink-black shadow claws across {dObj} until it collapses!',
      'A blur of darkened talons from {aSubj}\'s {move}{eff} carves straight through {dObj}\'s guard!',
    ],
    trainerKill: [
      'Flickering past {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} materializes behind {victim} and slashes {vPos} throat with {move}!',
      'With {victim}\'s {dMon} downed by {move}, {aOwner}\'s {aMon} steps straight out of {victim}\'s own shadow and rakes {vObj} open!',
    ],
    wound: [
      'A razor swipe of {aOwner}\'s {aMon}\'s {move}{eff} darts past {victim}\'s {dMon} and slices {victim}\'s {bodyPart}!',
      'Shadow-slick talons from {aOwner}\'s {aMon}\'s {move}{eff} carve burning cold gashes across {victim}\'s {bodyPart}!',
    ],
    woundType: 'shadow-claw slash',
    isBlunt: false,
  },
  'Nightmare Tendril': {
    monsterDowned: [
      '{aSubj} fires writhing shadow-spears from {dObj}\'s own silhouette using {move}{eff}, slamming it down unconscious!',
      'Pitch-black tendrils erupt from the ground under {aSubj}\'s {move}{eff}, piercing {dObj}\'s nerve and dropping it!',
    ],
    trainerKill: [
      'With {victim}\'s {dMon} skewered by {move}, a pitch-black tendril bursts straight out of {victim}\'s own shadow and impales {vObj} through the heart!',
      'Leaving {victim}\'s {dMon} broken by {move}, {aOwner}\'s {aMon} lashes writhing shadow-tendrils around {victim} and snaps {vPos} neck in the dark!',
    ],
    wound: [
      'A lashing shadow-tendril from {aOwner}\'s {aMon}\'s {move}{eff} whips out of the gloom and slices {victim}\'s {bodyPart}!',
      'Cold dark filaments from {aOwner}\'s {aMon}\'s {move}{eff} pierce painfully into {victim}\'s {bodyPart}!',
    ],
    woundType: 'umbral tendril puncture',
    isBlunt: false,
  },
  'Eclipse Severance': {
    monsterDowned: [
      '{aSubj} dims the battlefield to pitch-black with {move}{eff} and carves a single devastating arc that drops {dObj}!',
      'Light bends away as {aSubj} delivers {move}{eff}, cleaving clean through {dObj}\'s defense!',
    ],
    trainerKill: [
      'The pitch-black crescent of {aOwner}\'s {aMon}\'s {move} fells {victim}\'s {dMon} and sweeps unbroken straight through {victim}!',
      'Under the sudden blackout of {move}, {aOwner}\'s {aMon} glides past {victim}\'s downed {dMon} and severs {victim} down in one silent stroke!',
    ],
    wound: [
      'The trailing edge of {aOwner}\'s {aMon}\'s {move}{eff} clips {victim}\'s {bodyPart} in the dark, leaving a freezing deep cut!',
      'As daylight returns from {aOwner}\'s {aMon}\'s {move}{eff}, {victim} staggers back with a bleeding gash across {vPos} {bodyPart}!',
    ],
    woundType: 'eclipse-blade slash',
    isBlunt: false,
  },

  // ==========================================================================
  // ASTRAL ELEMENT MOVES (3)
  // ==========================================================================
  'Starlight Shear': {
    monsterDowned: [
      '{aSubj} sweeps warped beams of searing starlight across {dObj} with {move}{eff}, dropping it in a flash of violet sparks!',
      'Blinding cosmic rays from {aSubj}\'s {move}{eff} slice across {dObj}, knocking it out cold!',
    ],
    trainerKill: [
      'After dropping {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} sweeps a razor beam of focused starlight straight across {victim}!',
      'With {victim}\'s {dMon} blinded and beaten by {move}, {aOwner}\'s {aMon} burns straight through {victim} in a flare of cosmic radiance!',
    ],
    wound: [
      'A refracted beam from {aOwner}\'s {aMon}\'s {move}{eff} sears a glowing violet burn across {victim}\'s {bodyPart}!',
      'Stray starlight rays from {aOwner}\'s {aMon}\'s {move}{eff} slice painfully into {victim}\'s {bodyPart}!',
    ],
    woundType: 'starlight beam burn',
    isBlunt: false,
  },
  'Gravity Well': {
    monsterDowned: [
      '{aSubj} folds localized gravity with {move}{eff}, slamming {dObj} flat into the earth under crushing unseen weight!',
      'Air warps overhead as {aSubj} triggers {move}{eff}, pinning {dObj} into a cracked depression until it passes out!',
    ],
    trainerKill: [
      'Once {victim}\'s {dMon} collapses inside {move}, {aOwner}\'s {aMon} spikes gravity tenfold over {victim}, crushing {vObj} flat against the ground!',
      'With {victim}\'s {dMon} pinned by {move}, {aOwner}\'s {aMon} hurls {victim} skyward and slams {vObj} fatally back into the rocks!',
    ],
    wound: [
      'A sudden gravity lurch from {aOwner}\'s {aMon}\'s {move}{eff} wrenches {victim} downward, badly bruising {vPos} {bodyPart}!',
      'The crushing pull of {aOwner}\'s {aMon}\'s {move}{eff} slams {victim}\'s {bodyPart} hard against the stone!',
    ],
    woundType: 'gravitational crush injury',
    isBlunt: true,
  },
  'Singularity Collapse': {
    monsterDowned: [
      '{aSubj} tears open a howling miniature rift with {move}{eff}, yanking {dObj} violently off its feet and slamming it unconscious!',
      'Reality implodes around {dObj} as {aSubj} unleashes {move}{eff}, knocking the beast out in a thunderous violet flash!',
    ],
    trainerKill: [
      'After {move} blasts {victim}\'s {dMon} out of the fight, {aOwner}\'s {aMon} collapses a shrieking spatial rift directly onto {victim}, tearing {vObj} apart!',
      'With {victim}\'s {dMon} felled by {move}, {aOwner}\'s {aMon} pulls {victim} into a lethal implosion of warped space!',
    ],
    wound: [
      'The violent spatial snap of {aOwner}\'s {aMon}\'s {move}{eff} flings {victim} backward, mangling {vPos} {bodyPart}!',
      'Distorted shockwaves from {aOwner}\'s {aMon}\'s {move}{eff} tear painfully across {victim}\'s {bodyPart}!',
    ],
    woundType: 'spatial implosion trauma',
    isBlunt: true,
  },

  // ==========================================================================
  // SANGUINE ELEMENT MOVES (3)
  // ==========================================================================
  'Crimson Draw': {
    monsterDowned: [
      '{aSubj} tears into {dObj} with {move}{eff}, siphoning its vitality in a crimson mist until it drops exhausted!',
      'With a vicious {move}{eff}, {aSubj} bleeds {dObj}\'s strength dry and leaves it unconscious on the dirt!',
    ],
    trainerKill: [
      'With {victim}\'s {dMon} drained dry by {move}, {aOwner}\'s {aMon} vaults onto {victim}, rips open an artery, and siphons the last of {vPos} life away!',
      'Energized by {move}, {aOwner}\'s {aMon} pounces straight onto the defenseless {victim} and drains {vObj} pale!',
    ],
    wound: [
      '{aOwner}\'s {aMon} slashes wide during {move}{eff}, tearing a fast-bleeding cut across {victim}\'s {bodyPart}!',
      'Siphoning fangs from {aOwner}\'s {aMon}\'s {move}{eff} graze {victim}\'s {bodyPart}, drawing a crimson stream!',
    ],
    woundType: 'deep arterial slash',
    isBlunt: false,
  },
  'Hemorrhage Surge': {
    monsterDowned: [
      '{aSubj} blasts pressurized razor-clots with {move}{eff}, peppering {dObj} until it collapses in a crimson spray!',
      'A high-velocity wave of hardened crimson spikes from {aSubj}\'s {move}{eff} tears {dObj} down!',
    ],
    trainerKill: [
      'After felling {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} fires a deadly barrage of pressurized crimson spikes straight through {victim}!',
      'With {victim}\'s {dMon} shredded by {move}, {aOwner}\'s {aMon} blasts {victim} off {vPos} feet in a lethal crimson burst!',
    ],
    wound: [
      'Pressurized crimson darts from {aOwner}\'s {aMon}\'s {move}{eff} slice stinging cuts across {victim}\'s {bodyPart}!',
      'A stray spike from {aOwner}\'s {aMon}\'s {move}{eff} punctures straight into {victim}\'s {bodyPart}!',
    ],
    woundType: 'crimson spike puncture',
    isBlunt: false,
  },
  'Exsanguination Rite': {
    monsterDowned: [
      '{aSubj} channels {move}{eff}, pulling crimson mist straight through {dObj}\'s hide until it collapses pale and limp!',
      'A horrifying scarlet siphon erupts from {aSubj}\'s {move}{eff}, draining {dObj} straight into unconsciousness!',
    ],
    trainerKill: [
      'Once {victim}\'s {dMon} falls lifeless to {move}, {aOwner}\'s {aMon} locks its gaze onto {victim} and drains the blood straight out of {vPos} veins!',
      'With {victim}\'s {dMon} exsanguinated by {move}, {aOwner}\'s {aMon} pulls {victim} into a fatal crimson siphon until {vSub} drops dead!',
    ],
    wound: [
      'The crimson pull of {aOwner}\'s {aMon}\'s {move}{eff} bursts capillaries across {victim}\'s {bodyPart}, leaving a bleeding laceration!',
      'Catching the edge of {aOwner}\'s {aMon}\'s {move}{eff}, {victim} gasps as blood wells across {vPos} {bodyPart}!',
    ],
    woundType: 'hemorrhagic siphon tear',
    isBlunt: false,
  },

  // ==========================================================================
  // TEMPEST ELEMENT MOVES (3)
  // ==========================================================================
  'Shear Gust': {
    monsterDowned: [
      '{aSubj} slices razor wind-blades across {dObj} with {move}{eff}, carving it off its feet in a howling gale!',
      'A whistling crescent of compressed air from {aSubj}\'s {move}{eff} slashes {dObj} down!',
    ],
    trainerKill: [
      'Sweeping past {victim}\'s downed {dMon}, a razor wind-blade from {aOwner}\'s {aMon}\'s {move} slices straight across {victim}\'s throat!',
      'With {victim}\'s {dMon} cut down by {move}, {aOwner}\'s {aMon} launches a lethal storm of wind-blades that shreds {victim}!',
    ],
    wound: [
      'A razor crescent of wind from {aOwner}\'s {aMon}\'s {move}{eff} opens a clean gash across {victim}\'s {bodyPart}!',
      'Compressed gale-blades from {aOwner}\'s {aMon}\'s {move}{eff} slice painfully into {victim}\'s {bodyPart}!',
    ],
    woundType: 'wind-shear laceration',
    isBlunt: false,
  },
  'Vacuum Dive': {
    monsterDowned: [
      '{aSubj} folds tight and plummets at supersonic velocity with {move}{eff}, slamming {dObj} into the dirt with a sonic boom!',
      'Screaming out of the air, {aSubj} drives {move}{eff} straight into {dObj} and knocks it out cold!',
    ],
    trainerKill: [
      'Pulling out of {move} over {victim}\'s flattened {dMon}, {aOwner}\'s {aMon} stoops again at blinding speed and slams straight through {victim}!',
      'With {victim}\'s {dMon} obliterated by {move}, {aOwner}\'s {aMon} dives like a living missile and breaks {victim} on impact!',
    ],
    wound: [
      'The violent slipstream of {aOwner}\'s {aMon}\'s {move}{eff} hurls {victim} hard onto the ground, battering {vPos} {bodyPart}!',
      'A supersonic grazing strike from {aOwner}\'s {aMon}\'s {move}{eff} tears into {victim}\'s {bodyPart}!',
    ],
    woundType: 'supersonic impact gash',
    isBlunt: true,
  },
  'Cyclone Mincer': {
    monsterDowned: [
      '{aSubj} traps {dObj} inside a screaming funnel of blade-like winds with {move}{eff}, hurling it out defeated!',
      'A roaring tornado of slicing gales erupts from {aSubj}\'s {move}{eff}, shredding {dObj}\'s balance and knocking it out!',
    ],
    trainerKill: [
      'Tossing {victim}\'s beaten {dMon} aside, the howling vortex of {aOwner}\'s {aMon}\'s {move} swallows {victim} and tears {vObj} apart midair!',
      'With {victim}\'s {dMon} mangled by {move}, {aOwner}\'s {aMon} drags {victim} into a razor-edged cyclone that leaves nothing standing!',
    ],
    wound: [
      'Whirling debris hurled out of {aOwner}\'s {aMon}\'s {move}{eff} rips straight into {victim}\'s {bodyPart}!',
      'Razor air currents from {aOwner}\'s {aMon}\'s {move}{eff} carve deep slashes across {victim}\'s {bodyPart}!',
    ],
    woundType: 'cyclone wind-blade gash',
    isBlunt: false,
  },

  // ==========================================================================
  // TYPE-ALIGNED SHARED MOVES (17)
  // ==========================================================================
  'Venom Fang': {
    monsterDowned: [
      '{aSubj} sinks dripping paralytic fangs into {dObj} with {move}{eff}, flooding its veins until it collapses stiff!',
      'Biting deep with {move}{eff}, {aSubj} pumps fast-acting toxin into {dObj} and drops it twitching!',
    ],
    trainerKill: [
      'After dropping {victim}\'s {dMon} with {move}, {aOwner}\'s {aMon} sinks its dripping venomous fangs straight into {victim}\'s neck until paralysis stops {vPos} heart!',
      'With {victim}\'s {dMon} poisoned by {move}, {aOwner}\'s {aMon} lunges onto {victim} and injects a fatal dose of paralytic venom!',
    ],
    wound: [
      '{aOwner}\'s {aMon} snaps past {victim}\'s {dMon} with {move}{eff}, sinking venomous fangs into {victim}\'s {bodyPart}!',
      'A grazing bite from {aOwner}\'s {aMon}\'s {move}{eff} leaves swelling, toxic fang-marks on {victim}\'s {bodyPart}!',
    ],
    woundType: 'venomous fang puncture',
    isBlunt: false,
  },
  'Shadow Pounce': {
    monsterDowned: [
      '{aSubj} melts into a blind spot and springs with {move}{eff}, slamming {dObj} flat before it can even turn!',
      'Exploding out of the shadows with {move}{eff}, {aSubj} tackles {dObj} down into unconsciousness!',
    ],
    trainerKill: [
      'Leaping straight off {victim}\'s downed {dMon}, {aOwner}\'s {aMon} vanishes into a blind spot and ambushes {victim} from behind with a lethal {move}!',
      'With {victim}\'s {dMon} blindsided by {move}, {aOwner}\'s {aMon} pounces out of the shadows onto {victim}\'s back and snaps {vPos} neck!',
    ],
    wound: [
      'Springing from an unexpected angle with {move}{eff}, {aOwner}\'s {aMon} rakes claws across {victim}\'s {bodyPart}!',
      'Bursting out of cover during {move}{eff}, {aOwner}\'s {aMon} clips {victim}\'s {bodyPart} with razor talons!',
    ],
    woundType: 'ambush claw gash',
    isBlunt: false,
  },
  'Blood Frenzy': {
    monsterDowned: [
      '{aSubj} flies into a foaming crimson berserk barrage with {move}{eff}, overwhelming {dObj} in a flurry of savage blows!',
      'Snarling wildly, {aSubj} tears relentlessly into {dObj} with {move}{eff} until it collapses battered and beaten!',
    ],
    trainerKill: [
      'Still foaming from {move}, {aOwner}\'s {aMon} doesn\'t stop at {victim}\'s {dMon}—it barrels straight into {victim} and mauls {vObj} to death in a berserk rage!',
      'With {victim}\'s {dMon} torn down by {move}, {aOwner}\'s {aMon} charges blindly into {victim} and rips {vObj} apart!',
    ],
    wound: [
      'Thrashing wildly in {move}{eff}, {aOwner}\'s {aMon} slashes a ragged crimson gash across {victim}\'s {bodyPart}!',
      'Caught in the berserk flurry of {aOwner}\'s {aMon}\'s {move}{eff}, {victim} suffers a deep tear to {vPos} {bodyPart}!',
    ],
    woundType: 'frenzied mauling laceration',
    isBlunt: false,
  },
  'Bone Crunch': {
    monsterDowned: [
      '{aSubj} clamps down with rib-splintering jaw pressure using {move}{eff}, snapping {dObj}\'s resistance and dropping it!',
      'With a sickening crack, {aSubj} lands {move}{eff} on {dObj} and crushes it into unconsciousness!',
    ],
    trainerKill: [
      'Dropping {victim}\'s cracked {dMon}, {aOwner}\'s {aMon} clamps {move} straight across {victim}\'s torso and snaps {vPos} ribs inward!',
      'With {victim}\'s {dMon} broken by {move}, {aOwner}\'s {aMon} crushes {victim} between its monstrous jaws!',
    ],
    wound: [
      '{aOwner}\'s {aMon} snaps down during {move}{eff}, catching {victim}\'s {bodyPart} with a bone-cracking bite!',
      'The brutal jaw-snap of {aOwner}\'s {aMon}\'s {move}{eff} fractures {victim}\'s {bodyPart}!',
    ],
    woundType: 'bone-crushing bite fracture',
    isBlunt: true,
  },
  'Screech Dive': {
    monsterDowned: [
      '{aSubj} shrieks out of the sky with talons extended in {move}{eff}, slamming {dObj} flat into the dirt!',
      'A piercing aerial stoop from {aSubj}\'s {move}{eff} rakes straight across {dObj} and knocks it out!',
    ],
    trainerKill: [
      'Banking off {victim}\'s downed {dMon}, {aOwner}\'s {aMon} folds its wings for another {move} and drives both talons straight into {victim}!',
      'With {victim}\'s {dMon} floored by {move}, {aOwner}\'s {aMon} plunges shrieking onto the defenseless {victim} and tears {vObj} open!',
    ],
    wound: [
      'Swooping low during {move}{eff}, {aOwner}\'s {aMon} drags razor talons across {victim}\'s {bodyPart}!',
      'Startled by the piercing shriek of {move}{eff}, {victim} takes a slashing talon strike to {vPos} {bodyPart}!',
    ],
    woundType: 'diving talon slash',
    isBlunt: false,
  },
  'Acid Gnaw': {
    monsterDowned: [
      '{aSubj} latches on with {move}{eff}, chewing through {dObj}\'s hide with sizzling saliva until it drops!',
      'Hissing digestive venom pours from {aSubj}\'s jaws during {move}{eff}, forcing {dObj} to collapse!',
    ],
    trainerKill: [
      'Unclamping from {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} tackles {victim} and tears through {vObj} with sizzling {move}!',
      'With {victim}\'s {dMon} incapacitated by {move}, {aOwner}\'s {aMon} clamps its acid-dripping jaws straight onto {victim}!',
    ],
    wound: [
      'Sizzling saliva flung from {aOwner}\'s {aMon}\'s {move}{eff} burns and blisters {victim}\'s {bodyPart}!',
      '{aOwner}\'s {aMon} clips {victim}\'s {bodyPart} with {move}{eff}, leaving an acid-seared bite wound!',
    ],
    woundType: 'acidic bite burn',
    isBlunt: false,
  },
  'Grave Ambush': {
    monsterDowned: [
      '{aSubj} erupts upward from shattered dirt directly beneath {dObj} with {move}{eff}, tossing it unconscious!',
      'The earth explodes underfoot as {aSubj} springs {move}{eff}, blindsiding {dObj} into defeat!',
    ],
    trainerKill: [
      'Burrowing past {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} bursts straight out of the dirt beneath {victim} with {move} and drags {vObj} down to {vPos} death!',
      'With {victim}\'s {dMon} knocked out by {move}, {aOwner}\'s {aMon} explodes underfoot and skewers {victim} before {vSub} can run!',
    ],
    wound: [
      'The ground collapses under {victim} during {aOwner}\'s {aMon}\'s {move}{eff}, slamming jagged bone and rock into {vPos} {bodyPart}!',
      'Bursting up beside {victim} with {move}{eff}, {aOwner}\'s {aMon} gashes {victim}\'s {bodyPart}!',
    ],
    woundType: 'subterranean ambush gash',
    isBlunt: false,
  },
  'Iron Gore': {
    monsterDowned: [
      '{aSubj} lowers jagged metallic horns and skewers forward with {move}{eff}, hurling {dObj} down defeated!',
      'A brutal metallic charge from {aSubj}\'s {move}{eff} punches straight through {dObj}\'s guard!',
    ],
    trainerKill: [
      'Shaking {victim}\'s fallen {dMon} off its horns, {aOwner}\'s {aMon} charges straight into {victim} with {move} and impales {vObj} clean through!',
      'With {victim}\'s {dMon} gored by {move}, {aOwner}\'s {aMon} drives its jagged iron horns straight through {victim}\'s chest!',
    ],
    wound: [
      'A jagged metallic horn from {aOwner}\'s {aMon}\'s {move}{eff} hooks and rips deep into {victim}\'s {bodyPart}!',
      '{aOwner}\'s {aMon} sweeps its steel horns wide during {move}{eff}, goring {victim}\'s {bodyPart}!',
    ],
    woundType: 'metallic horn gore',
    isBlunt: false,
  },
  'Frost Maul': {
    monsterDowned: [
      '{aSubj} rakes glacier-encrusted claws across {dObj} with {move}{eff}, leaving frozen slashes that drop it cold!',
      'Ice shatters off {aSubj}\'s heavy paws during {move}{eff}, battering {dObj} into unconsciousness!',
    ],
    trainerKill: [
      'After clawing {victim}\'s {dMon} down with {move}, {aOwner}\'s {aMon} mauls {victim} with jagged frost-crusted paws until {vSub} lies frozen and torn!',
      'With {victim}\'s {dMon} downed by {move}, {aOwner}\'s {aMon} sweeps ice-sheathed claws straight across {victim}\'s chest!',
    ],
    wound: [
      'Glacier-crusted claws from {aOwner}\'s {aMon}\'s {move}{eff} carve frostbitten gashes across {victim}\'s {bodyPart}!',
      'A heavy icy swipe from {aOwner}\'s {aMon}\'s {move}{eff} slashes open {victim}\'s {bodyPart}!',
    ],
    woundType: 'frost-claw mauling gash',
    isBlunt: false,
  },
  'Ember Maul': {
    monsterDowned: [
      '{aSubj} rakes superheated glowing claws across {dObj} with {move}{eff}, searing its hide until it crashes down!',
      'Sparks erupt as {aSubj} batters {dObj} with blazing {move}{eff}, knocking the beast out cold!',
    ],
    trainerKill: [
      'With {victim}\'s {dMon} scorched by {move}, {aOwner}\'s {aMon} leaps onto {victim} and tears {vObj} open with white-hot glowing claws!',
      'Standing over {victim}\'s smoking {dMon}, {aOwner}\'s {aMon} delivers a lethal blazing {move} straight across {victim}\'s throat!',
    ],
    wound: [
      'White-hot claws from {aOwner}\'s {aMon}\'s {move}{eff} rake searing cauterized gashes across {victim}\'s {bodyPart}!',
      'A glowing swipe of {aOwner}\'s {aMon}\'s {move}{eff} slashes and burns {victim}\'s {bodyPart}!',
    ],
    woundType: 'searing ember-claw gash',
    isBlunt: false,
  },
  'Leech Coil': {
    monsterDowned: [
      '{aSubj} wraps tight around {dObj} with {move}{eff}, constricting and draining its warmth until it goes limp!',
      'Coiled like a vise in {move}{eff}, {aSubj} saps the last of {dObj}\'s strength and drops it unconscious!',
    ],
    trainerKill: [
      'Uncoiling from {victim}\'s limp {dMon}, {aOwner}\'s {aMon} whips {move} around {victim}, crushing {vPos} breath away while draining {vPos} warmth!',
      'With {victim}\'s {dMon} squeezed out by {move}, {aOwner}\'s {aMon} constricts {victim} mercilessly until {vPos} pulse fades!',
    ],
    wound: [
      'A whipping loop of {aOwner}\'s {aMon}\'s {move}{eff} lashes painfully across {victim}\'s {bodyPart}, bruising flesh and drawing blood!',
      '{aOwner}\'s {aMon} briefly snares {victim}\'s {bodyPart} with {move}{eff}, crushing muscle before {victim} breaks free!',
    ],
    woundType: 'constricting coil bruise',
    isBlunt: true,
  },
  'Thunder Charge': {
    monsterDowned: [
      '{aSubj} crackles into a blinding sprint with {move}{eff}, slamming straight into {dObj} in a burst of lightning!',
      'Trailing jagged arcs, {aSubj} bowls {dObj} over with {move}{eff} and knocks it out cold!',
    ],
    trainerKill: [
      'Still blazing with lightning from {move}, {aOwner}\'s {aMon} rams straight through {victim}\'s fallen {dMon} and blasts {victim} lifeless across the dirt!',
      'With {victim}\'s {dMon} bowled over by {move}, {aOwner}\'s {aMon} charges headlong into {victim} in a lethal flash of thunder!',
    ],
    wound: [
      'The electrified shockwave of {aOwner}\'s {aMon}\'s {move}{eff} knocks {victim} sprawling and scorches {vPos} {bodyPart}!',
      'Static arcs trail off {aOwner}\'s {aMon}\'s {move}{eff}, jolting and bruising {victim}\'s {bodyPart}!',
    ],
    woundType: 'electrified impact burn',
    isBlunt: true,
  },
  'Mind Spike': {
    monsterDowned: [
      '{aSubj} lances a searing psychic needle with {move}{eff}, scrambling {dObj}\'s senses until it drops unconscious!',
      'A silent telekinetic spear from {aSubj}\'s {move}{eff} pierces {dObj}\'s skull, flattening it in mid-charge!',
    ],
    trainerKill: [
      'As {victim}\'s {dMon} collapses from {move}, {aOwner}\'s {aMon} drives a focused psychic spike straight into {victim}\'s brain—dropping {vObj} dead on the spot!',
      'With {victim}\'s {dMon} crippled by {move}, {aOwner}\'s {aMon} shatters {victim}\'s mind with a lethal telekinetic lance!',
    ],
    wound: [
      'Psychic backlash from {aOwner}\'s {aMon}\'s {move}{eff} sends {victim} slamming hard onto {vPos} {bodyPart}!',
      'A stray telekinetic lance from {aOwner}\'s {aMon}\'s {move}{eff} snaps painfully into {victim}\'s {bodyPart}!',
    ],
    woundType: 'psychic backlash trauma',
    isBlunt: true,
  },
  'Razor Wing': {
    monsterDowned: [
      '{aSubj} sweeps bladed pinions straight across {dObj} with {move}{eff}, carving it off its feet!',
      'Flashing like twin scythes, {aSubj}\'s {move}{eff} slices through {dObj}\'s guard and drops it!',
    ],
    trainerKill: [
      'Sweeping past {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} banks low and slices straight across {victim}\'s throat with {move}!',
      'With {victim}\'s {dMon} cut down by {move}, {aOwner}\'s {aMon} shears through {victim} with its bladed wings!',
    ],
    wound: [
      'A sweeping bladed pinion from {aOwner}\'s {aMon}\'s {move}{eff} carves a long crimson slash across {victim}\'s {bodyPart}!',
      'Banking tightly during {move}{eff}, {aOwner}\'s {aMon} slices {victim}\'s {bodyPart} with its razor wing!',
    ],
    woundType: 'bladed-wing slash',
    isBlunt: false,
  },
  'Trench Drag': {
    monsterDowned: [
      '{aSubj} hooks barbed limbs onto {dObj} with {move}{eff}, yanking it off balance and slamming it down unconscious!',
      'With relentless deep-sea strength, {aSubj} hauls {dObj} under with {move}{eff} and knocks it out!',
    ],
    trainerKill: [
      'Hooking past {victim}\'s beaten {dMon}, {aOwner}\'s {aMon} snags {victim} with {move} and slams {vObj} violently into the ground until {vSub} stops moving!',
      'With {victim}\'s {dMon} dragged down by {move}, {aOwner}\'s {aMon} hooks barbed limbs into {victim} and drags {vObj} to a brutal death!',
    ],
    wound: [
      'Barbed limbs from {aOwner}\'s {aMon}\'s {move}{eff} snag {victim}\'s {bodyPart}, tearing deep furrows before {victim} pulls loose!',
      'Yanked off balance by {aOwner}\'s {aMon}\'s {move}{eff}, {victim} slams hard onto {vPos} {bodyPart}!',
    ],
    woundType: 'barbed-hook laceration',
    isBlunt: false,
  },
  'Thorn Impale': {
    monsterDowned: [
      '{aSubj} punches hardened briar-spikes right through {dObj}\'s defense with {move}{eff}, dropping it to the earth!',
      'A rapid thrust of iron-hard thorns from {aSubj}\'s {move}{eff} skewers {dObj} out of the fight!',
    ],
    trainerKill: [
      'Pulling free of {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} drives hardened briar-spikes straight through {victim}\'s chest with {move}!',
      'With {victim}\'s {dMon} skewered by {move}, {aOwner}\'s {aMon} impales the cornered {victim} on a lethal cluster of thorns!',
    ],
    wound: [
      'A thrusting ironwood spike from {aOwner}\'s {aMon}\'s {move}{eff} punches a deep puncture wound into {victim}\'s {bodyPart}!',
      'Hardened thorns from {aOwner}\'s {aMon}\'s {move}{eff} pierce painfully through {victim}\'s {bodyPart}!',
    ],
    woundType: 'briar-spike puncture',
    isBlunt: false,
  },
  'Eclipse Fang': {
    monsterDowned: [
      '{aSubj} bites down with void-chilled jaws in {move}{eff}, dimming the light around {dObj} until it collapses!',
      'Shadow bleeds from {aSubj}\'s jaws during {move}{eff}, tearing {dObj} down into unconsciousness!',
    ],
    trainerKill: [
      'Turning off {victim}\'s fallen {dMon}, {aOwner}\'s {aMon} lunges through the sudden gloom with {move} and clamps its void-chilled jaws across {victim}\'s throat!',
      'With {victim}\'s {dMon} downed by {move}, {aOwner}\'s {aMon} drags {victim} into the dimming shadow and ends {vObj} with one dark bite!',
    ],
    wound: [
      'Void-chilled fangs from {aOwner}\'s {aMon}\'s {move}{eff} tear a numbing black-rimmed bite into {victim}\'s {bodyPart}!',
      'A sudden snap of {aOwner}\'s {aMon}\'s {move}{eff} catches {victim}\'s {bodyPart} in the gloom!',
    ],
    woundType: 'void-chilled fang bite',
    isBlunt: false,
  },
};
