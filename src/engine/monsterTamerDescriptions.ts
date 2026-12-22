import type { DarkMonsterSpecies } from './monsterTamerCatalog';

/**
 * Hand-crafted physical & ecological descriptions for every single evolution stage
 * across all 108 Dark Monster species in the Monster-Tamer Wilderness.
 *
 * Index 0 = Stage 1, Index 1 = Stage 2 (if maxStage >= 2), Index 2 = Stage 3 (if maxStage === 3).
 */
export const MONSTER_EVOLUTION_DESCRIPTIONS: Record<string, string[]> = {
  // ======================== 1. PYROCLAST (base 4 + exp 4 + common 1) ========================
  cinderjaw: [
    'A gaunt, soot-coated hound whose ribcage glows orange through cracked charcoal hide and vents sparks with every panting breath.',
    'A broad-shouldered volcanic wolf armored in cooling magma plates, trailing dripping embers from a hinged furnace jaw.',
    'A towering kiln-backed hellhound wreathed in roaring forge-fire, with molten slag pouring like saliva between iron-hard fangs.',
  ],
  ashmoth: [
    'A lantern-sized nocturnal moth with brittle, charred-paper wings that shed glowing cinder dust whenever it beats the air.',
    'A sprawling, spectral crematorium moth cloaked in billowing ember-shrouds whose wingspan blazes like burning burial banners.',
  ],
  slagback: [
    'A squat, heavy-shelled tortoise capped in jagged black basalt seams that pulse with slow, molten-orange magma veins.',
    'A boulder-sized foundry reptile carrying a cracked crucible dome on its back that belches choking black smelter smoke.',
    'A colossal walking volcanic caldera with lava-vents crowning its armored carapace and glowing fissures splitting its colossal legs.',
  ],
  wickfiend: [
    'A hunched, impish gremlin sculpted from dripping crimson tallow with a burning funeral wick flickering straight from its skull.',
    'A towering, melted-wax phantom whose weeping limbs drip boiling scarlet paraffin and sprout a crown of dancing blue flames.',
  ],
  cinderjack: [
    'A sleek, long-legged jackal whose hollow spine acts like a glowing cast-iron stove pipe, roaring with blue backdraft flames as it sprints.',
  ],
  pyrevult: [
    'A bald, smoke-stained carrion vulture whose bare charcoal neck glows ember-red and whose flight feathers smolder at the tips.',
    'A massive, bone-crowned thermal condor riding columns of superheated ash, leaving burning cinders raining in its wake.',
  ],
  magmarok: [
    'A hulking, four-legged obsidian hulk stitched together by incandescent magma seams that groan like shifting tectonic plates.',
    'A mountainous basalt colossus whose iron-plated shoulders split open to reveal a roaring volcanic core.',
  ],
  vulcanrax: [
    'A mythic winged caldera sovereign armored in jagged black volcanic glass, trailing a storm-front of lightning-laced pyroclastic ash.',
  ],
  sootrat: [
    'A plump, ash-dusted burrow rodent with singed whiskers and a glowing coal-tipped snout used to tunnel through warm slag heaps.',
  ],

  // ======================== 2. ABYSSAL (base 4 + exp 4 + common 1) ========================
  gulperon: [
    'A slick, ink-black trench eel with translucent needle teeth and a pale bioluminescent lure dangling just above its snapping snout.',
    'A bloated, rubbery deep-sea gulper whose elastic throat expands to triple its width while eerie blue spots pulse down its flanks.',
    'A titanic abyssal sea-serpent plated in pale pressure-scarred hide, sporting a gaping cavern-jaw lined with rows of glass-clear fangs.',
  ],
  brineveil: [
    'A drifting, translucent jellyfish bell trailing curtain-like indigo filaments that hum with eerie underwater choir tones.',
    'A sprawling, tattered deep-ocean specter wrapped in choking curtains of black silt and stinging, ghost-lit brine tendrils.',
  ],
  barnaclux: [
    'A squat crustacean wedged inside a corroded brass ship-bell, dragging one oversized barnacle-encrusted pincer across the mud.',
    'An armored shipwreck crab wearing splintered hull planks and rusted iron chains across its shell, wielding twin anchor-claws.',
    'A walking dreadnought crustacean fused with the shattered bow of a sunken galleon, bristling with jagged steel ribs and crushing claws.',
  ],
  mirenip: [
    'A lean, silver-black barracuda hovering effortlessly over damp ground, its needle-jaw packed with crystal-clear cutting fangs.',
    'A razor-finned coastal predator streaked in crimson brine, slicing through mist on bladed pectoral fins at blinding speed.',
  ],
  trenchmaw: [
    'A hunched, blind-eyed angler beast with mottled pitch-black skin and a swaying lantern-stalk hovering over a trapdoor mouth of glass fangs.',
  ],
  kralken: [
    'A muscular, oil-slick cephalopod crawling on eight barbed tentacles tipped with curved bone-hooks and glaring amber eyes.',
    'A monstrous maelstrom kraken whose scarred mantle churns whirlpools around a colossal beak ringed by whirling hooked arms.',
  ],
  pelagorex: [
    'An ancient, slate-armored pliosaur covered in glacial scars and jagged dorsal plates, propelled across flooded flats on sweeping flipper-blades.',
  ],
  abysseidon: [
    'A towering, crowned deep-trench leviathan draped in star-flecked bioluminescent fins that bends crushing ocean pressure around its wake.',
  ],
  kelpslug: [
    'A sluggish, olive-black sea slug draped in tangled wet kelp fronds that oozes thick, suffocating trench-silt as it crawls.',
  ],

  // ======================== 3. VOLT-WRAITH (base 4 + exp 4 + common 1) ========================
  galvanix: [
    'A wiry, feral jackal with exposed copper rods jutting along its spine that crackle with erratic blue static arcs.',
    'A lean, lightning-scarred hound wrapped in humming brass coils whose fangs glow white-hot with live electrical charge.',
    'A radiant, six-winged storm-jackal forged of crackling plasma and levitating copper halos that turns the air acrid with ozone.',
  ],
  teslure: [
    'A segmented, glass-shelled centipede lined with glowing filament legs that click together like snapping high-voltage switches.',
    'A thick, cable-bodied substation wyrm pulsing with captive blue lightning inside translucent transformer rings.',
  ],
  staticrow: [
    'A ragged, wire-feathered crow perched on sparks, its iron talons and twitching glass eyes flickering with static.',
    'A heavy-winged storm rook with lightning-rod pinions and a jagged bronze beak that screeches like blown speakers.',
    'A fierce, tempest-riding shrike clad in magnetized steel plumage, trailing ribbons of forked blue lightning behind its stoop.',
  ],
  faradusk: [
    'A floating, hollow cast-iron storm bell with glowing cyan slits for eyes and dangling braided copper clappers.',
    'A towering, capacitor-ringed iron sentinel humming with pent-up thunder, discharging blinding arcs from twin coil-horns.',
  ],
  sparklynx: [
    'A tufted wildcat whose bristling golden-blue mane stands permanently on end, shedding crackling sparks across the tall grass.',
  ],
  coilgeist: [
    'A flickering, half-visible poltergeist tangled in snapped power cables and shattered glass insulators that shriek in the dark.',
    'A shrieking, high-tension phantom wrapped in looping arcs of blue-white plasma and floating transformer shards.',
  ],
  fulgurax: [
    'A gaunt, wing-webbed storm wyvern carrying a crackling orb of ball lightning trapped inside its exposed ribcage.',
    'A colossal, thunder-crested sky drake whose roaring wings split storm clouds and rain concentrated arcs of white lightning.',
  ],
  raijenvolt: [
    'A transcendent storm archon ringed by orbiting drums of captive ionosphere lightning, shimmering like a living aurora of pure voltage.',
  ],
  sparkmidge: [
    'A jittery, thumb-sized glowing gnat with hair-thin tungsten wings that buzz like a live wire and snap tiny blue jolts.',
  ],

  // ======================== 4. BLIGHT (base 4 + exp 4 + common 1) ========================
  rotmaw: [
    'A mangy, hunched scavenger hyena with patchy greenish hide and blistered gums dripping thick, foul-smelling yellow drool.',
    'A broad-jawed plague hound oozing caustic pus along its scarred ribs, leaving wilted black footprints in the grass.',
    'A towering, tumor-crested alpha carrion beast with a split necrotic maw that exhales visible clouds of greenish rot.',
  ],
  mycogrim: [
    'A pale, twitching stalker topped with a bruised bell-cap mushroom whose dangling white hyphae sway like puppet strings.',
    'A gnarled, fungus-ridden wretch bursting with glowing chartreuse spore-pods and trailing carpets of creeping mycelial threads.',
  ],
  biletoad: [
    'A squat, wart-covered swamp toad with a translucent chartreuse throat sac sloshing visibly with bubbling stomach acid.',
    'A bloated, cauldron-bellied mire amphibian studded with ruptured poison glands that hiss whenever it drags itself forward.',
    'A massive, crowned sludge-toad riding a rolling tide of viscous toxic mire, its gaping gullet glowing with caustic vapor.',
  ],
  tickwraith: [
    'A spindly, six-legged parasite sporting a swollen translucent abdomen and a needle-sharp glass proboscis.',
    'A hunched, chitin-plated blood-louse fiend with barbed syringe-limbs and twitching antennae that scent warm veins from afar.',
  ],
  miretick: [
    'A swollen, fist-sized marsh mite with glossy olive carapace plates and hooked mandibles that pulse with dark paralytic venom.',
  ],
  cankerwyrm: [
    'A mottled, acid-slick bog serpent ringed by weeping purple blisters along its hood and a crown of dripping venom-fangs.',
    'A multi-headed necrotic swamp hydra whose pale bone-plated necks weave through clouds of choking green plague mist.',
  ],
  blightmare: [
    'A gaunt, spectral war-horse with rotting emerald mane-tendrils, hollow smoking eye sockets, and hooves that blacken the soil beneath it.',
  ],
  pestilox: [
    'A towering, antlered plague sovereign draped in rotting moss and blooming spore-crowns, spreading toxic decay with every measured stride.',
  ],
  pustulek: [
    'A slick, mottled mire newt covered in translucent lime-green bile sacs that pop into stinging mist when startled.',
  ],

  // ======================== 5. IRONCLAD (base 4 + exp 4 + common 1) ========================
  rivetjaw: [
    'A low-slung, scrap-iron crocodilian assembled from bolted sheet metal with serrated sawblade teeth and squealing jaw hinges.',
    'A hulking, boiler-chested steel gator venting scalding steam from riveted dorsal stacks as its hydraulic jaws grind shut.',
    'A gigantic industrial foundry tyrannosaur plated in blast-furnace steel, dragging a wrecking-ball tail forged of solid iron.',
  ],
  shrapneling: [
    'A buzzing cluster of magnetized steel bearings, bent nails, and jagged razor-cogs orbiting a single glowing red sensor core.',
    'A sleek, blade-winged swarm construct whose spinning metallic feathers shear stone and hide alike in a howling metal hail.',
  ],
  ironmaiden: [
    'A creaking, upright rusted iron reliquary box balancing on clawed metal feet, with gleaming spikes peeking through its hinged crack.',
    'A tall, chained torture-cage automaton dragging rattling manacles and slamming its needle-lined steel doors shut on prey.',
    'A monolithic iron sarcophagus juggernaut crowned with cathedral spikes, housing a howling skeletal core behind bolted armored plates.',
  ],
  clockhound: [
    'A sleek, brass-ribbed mechanical hound with spinning clockwork gears exposed inside its chest and razor-edged pendulum claws.',
    'A lithe, mainspring-driven lynx humming with high-voltage brass coils, striking on the exact chime of its internal escapement.',
  ],
  anvilram: [
    'A dense, pig-iron bighorn ram with a solid flat-faced anvil forged straight onto its forehead and sparking steel hooves.',
  ],
  gearwasp: [
    'A whirring brass-and-steel hornet with circular sawblade wings and a spring-loaded iron stinger that whines like a power drill.',
    'A jet-fast, twin-turbine steel hornet swarm-queen slicing the air on screaming razor-rotors.',
  ],
  bastionox: [
    'A massive, bunker-plated steel bull armored in sloped iron shields and thick riveted horn-guards.',
    'A walking ironclad siege dreadnought with crenellated fortress shoulders, twin battering horns, and ground-shaking piston hooves.',
  ],
  ferrocoloss: [
    'A towering metallic colossus forged from shattered vault doors and humming lightning-coils, radiating the deafening hum of an ancient foundry.',
  ],
  nailmite: [
    'A palm-sized, rust-brown beetle with a sloped iron-flake shell and tiny pincers shaped like curved carpenter nails.',
  ],

  // ======================== 6. OSSUARY (base 4 + exp 4 + common 1) ========================
  marrowpup: [
    'A scrappy, pale hound wearing a bleached skull mask over its snout with exposed curved ribs rattling softly as it trots.',
    'A lean, ivory-armored graveyard wolf draped in interlocking spine plates and jagged shin-bone spurs.',
    'A massive catacomb dire-beast built from fused mammoth ribs and carved tomb-stone, glaring through hollow amber eye sockets.',
  ],
  skullmoth: [
    'A dusty, bone-crested vulture with a pale pelvis-shaped brow plate and dry rattling wing-quills.',
    'A silent, shadow-cloaked bone shrike whose razor-sharp ivory talons and skull beak shine starkly in the fog.',
  ],
  knuckleox: [
    'A stout, grave-earth bison capped with thick fused knuckle-bones across its shoulders and blunt yellowed horns.',
    'A heavy-horned crypt bull armored in overlapping fossilized breastplates that shed puffs of white bone-dust when it charges.',
    'A colossal prehistoric bone-aurochs crowned with towering curved ivory horns and an unbroken fortress of calcified skull plates.',
  ],
  spineweaver: [
    'A spindly, arachnid bone-construct that clicks loose vertebrae together into razor needles using six pale jointed limbs.',
    'A looming, skeletal loom-horror trailing venomous marrow-threads and firing clustered volleys of sharpened ribs.',
  ],
  graveshark: [
    'A pale, fossil-finned subterranean shark that swims silently through loose dirt and gravel with only its serrated bone dorsal crest showing.',
  ],
  ossuviper: [
    'A whip-thin serpent made of clattering articulated vertebrae that hiss like dry maracas before striking.',
    'A towering, hooded bone-cobra flaring wide rib-plates dripping with toxic marrow-venom.',
  ],
  sepulchrex: [
    'A towering, blood-stained fossil tyrant-lizard whose exposed ribcage pulses with stolen crimson sinew around a massive snapping skull.',
  ],
  mortuon: [
    'A regal, towering pale sovereign sculpted from cathedral ossuary bones and trailing tattered twilight shrouds across the battlefield.',
  ],
  knucklerat: [
    'A wiry, bone-plated burrow vole with oversized chisel-like molar teeth and a stiff tail of rattling small vertebrae.',
  ],

  // ======================== 7. FROSTBITE (base 4 + exp 4 + common 1) ========================
  rimewolf: [
    'A bristling, slate-furred direhound whose muzzle and paws are encrusted in jagged blades of black glacier ice.',
    'A hulking, permafrost-maned alpha wolf shedding freezing sleet from icicle fangs that turn breath instantly to snow.',
    'A colossal glacier beast draped in translucent blue ice-plates with a gaping subzero maw that cracks stone from cold alone.',
  ],
  hailwisp: [
    'A hovering, frost-veiled phantom trailing tinkling chimes of suspended hailstones and freezing mist.',
    'A tall, wind-whipped winter specter clad in razor-sharp sleet shrouds whose hollow gaze frosts the ground beneath it.',
  ],
  tuskglace: [
    'A shaggy, snow-caked calf mammoth sporting thick, frost-iron tusks and a frozen crust of hail along its arched back.',
    'A heavy glacial beast encased in fractured sea-ice plates that groan like colliding icebergs with every step.',
    'A monumental permafrost mammoth crowned with twin steel-hard glacier tusks and a shifting carapace of frozen iron.',
  ],
  iciclem: [
    'A slender, pale-blue mantis holding twin curved forelimbs of crystal-clear black ice poised like dueling scythes.',
    'A tall, bone-ribbed frost assassin with razor glacier-glaives and rattling frozen wing-cases.',
  ],
  sleethare: [
    'A taut, white-furred alpine jackrabbit with jagged ice-spurs jutting from its heels that kick up blinding bursts of freezing splinters.',
  ],
  cryoscarab: [
    'A domed, frost-glazed goliath beetle armored in interlocking ice-and-steel wing-plates and a massive frozen horn.',
    'A tank-sized permafrost stag-beetle gleaming with riveted glacier armor that plows straight through stone and drifts alike.',
  ],
  wendiglace: [
    'A towering, emaciated winter fiend crowned in crimson-stained ice antlers, radiating starving cold and haunting whistling breaths.',
  ],
  borealith: [
    'A cathedral-sized glacial dragon with stained-glass wings of refracted aurora ice that turns entire sectors into howling subzero whiteouts.',
  ],
  sleetshrew: [
    'A tiny, bristle-coated snow shrew with frost-rimmed claws and needle teeth that tunnels unseen beneath frozen crusts.',
  ],

  // ======================== 8. VERDANT (base 4 + exp 4 + common 1) ========================
  briarfang: [
    'A lithe, moss-pelted lynx woven with dark crimson rose-thorns along its ears, tail, and retractable vine-claws.',
    'A broad-chested bramble predator armored in coiled ironwood vines that whip outward like barbed whips.',
    'A crowned jungle sovereign of living razor-briars and blooming blood-red roses, striding on silent root-sheathed paws.',
  ],
  pitchermaw: [
    'A swaying, glossy crimson pitcher plant rooted on creeping stubby tendrils, brimming with sweet-smelling acidic digestive sap.',
    'A monstrous, bloated carnivore-stalk dripping violet rot-nectar from a wide toothed bell that snaps shut like a bear trap.',
  ],
  gallwood: [
    'A thick, gnarled tree-hulk with knotted bark fists and dangling moss-covered creepers draped like hangman ropes.',
    'A towering ironwood guardian reinforced with ancient bleached bones tangled inside its shifting wooden ribs.',
    'A colossal gallows-oak titan whose sprawling canopy branches sway with living noose-vines over a fortress trunk of fossilized timber.',
  ],
  needleburr: [
    'A stout, forest-green porcupine bristling with long hollow seed-quills tipped in glistening amber sap.',
    'A hulking, thicket-backed spine beast wearing a dense halo of barbed wooden lances it can fire in whistling volleys.',
  ],
  stranglelynx: [
    'A slender, dappled canopy panther whose long prehensile tail splits into flexible green choker-vines built for silent tree drops.',
  ],
  thornstag: [
    'A proud, bark-hided forest buck crowned with living thorn-antlers that weep bright red sap.',
    'A towering, blood-antlered woodland monarch draped in pulsing crimson vines that mend torn bark in moments.',
  ],
  dendromaw: [
    'A lumbering, jaw-split ironwood carnivore with rows of jagged splinter-teeth and rotting fungus shelves sprouting down its spine.',
  ],
  sylvanox: [
    'A primeval forest colossus where ancient petrified giant bones and towering living redwoods fuse into a walking cathedral of undergrowth.',
  ],
  burrtoad: [
    'A knobby, moss-speckled woodland hopper covered in Velcro-like thorny burrs that cling painfully to anything it bumps.',
  ],

  // ======================== 9. UMBRAL (base 4 + exp 4 + common 1) ========================
  gloomkit: [
    'A small, ink-black panther cub whose fur absorbs light completely, revealing only twin slit-pupiled yellow eyes in the gloom.',
    'A sleek, long-limbed twilight stalker whose silhouette blurs into rippling smoke whenever it springs from cover.',
    'A regal, midnight-pelted eclipse panther flanked by trailing shadow-tendrils that swallow firelight around it.',
  ],
  inkwretch: [
    'A shifting, glossy puddle-creature of living black tar that molds itself into jagged canine limbs and bubbling eyes.',
    'A hulking, dripping abyssal-tar fiend trailing suffocating slicks of pitch and whispering sunken groans.',
  ],
  bellshade: [
    'A floating, tattered burial shroud clutching a cracked bronze funeral bell that tolls softly in a ring of pale mist.',
    'A gaunt, towering knell-wraith wrapped in glowing violet astral runes whose tolling chime shatters nerves.',
    'A majestic, hooded mourning sovereign surrounded by orbiting black cathedral bells that ring out across star-flecked darkness.',
  ],
  grinmoth: [
    'A shadowy, crouching gremlin whose impossibly wide crescent of gleaming white teeth hovers in the dark even when its body fades.',
    'A terrifying, razor-clawed twilight fiend split down the torso by a vertical jagged grin that chuckles from every blind spot.',
  ],
  duskjackal: [
    'A lean, charcoal-furred jackal that casts two separate moving shadows across the ground, both striking in eerie unison.',
  ],
  noctowl: [
    'A pitch-black, silent-winged owl with crescent eclipse markings on its breast and talons honed like surgical scalpels.',
    'A vast, gale-cloaked midnight raptor whose velvet feathers make zero sound even during a blinding dive.',
  ],
  nightreaver: [
    'A tall, jagged void-stalker draped in starless shadow-tatters, wielding long curved claws that tear shimmering indigo rifts in the air.',
  ],
  eclipsophage: [
    'A terrifying winged umbral sovereign with a burning crimson eclipse ring orbiting its hollow face, drinking daylight and warmth wherever it passes.',
  ],
  duskling: [
    'A soot-feathered chimney finch with pitch-black hollow eyes that flits invisibly from shadow to shadow without a chirp.',
  ],

  // ======================== 10. ASTRAL (base 4 + exp 4 + common 1) ========================
  oculith: [
    'A hovering, faceted stone octahedron centered around a single unblinking violet eye that pulses with psychic static.',
    'A gleaming, rotating crystalline prism surrounded by three smaller orbiting lenses that refract piercing starlight beams.',
    'A transcendent geometric seraph composed of interlocking golden rings covered in luminous eyes around a blazing cosmic core.',
  ],
  vesperfox: [
    'A slender, indigo-furred fox whose deep starry coat glitters with miniature constellations and whispers directly into nearby minds.',
    'A graceful, twin-tailed psychic lynx wreathed in dim lunar haze whose violet gaze anticipates movements before muscles twitch.',
  ],
  gravimoth: [
    'A heavy, levitating obsidian cube banded in humming silver lines that makes dust and pebbles float lazily around it.',
    'A multi-ringed gyroscopic monolith whirling inside a roaring wind-field of orbiting shattered boulders.',
    'A colossal, floating singularity ark whose hollowed center houses a swirling black event horizon ringed by howling star-dust.',
  ],
  cometsnake: [
    'A long, incandescent serpent armored in glowing meteor-rock scales that trails a sparkling tail of white-hot stardust.',
    'A blazing, celestial fire-wyrm streaking overhead like a falling star, shedding flaming meteorite shards in its wake.',
  ],
  prismwisp: [
    'A hovering, razor-edged shard of refracted starlight that splits into rainbow afterimages before firing psychic needles.',
  ],
  nebuleel: [
    'A translucent, ribbon-like star-eel swimming gracefully through thin air with glowing cosmic nebulae swirling inside its body.',
    'A massive, abyssal-void leviathan trailing shimmering violet star-dust and crushing prey inside coils of folded space.',
  ],
  quasarion: [
    'A radiant, six-winged solar judge clad in blinding white-gold plasma plates, hovering above the battlefield like an executioner star.',
  ],
  aetherion: [
    'An awe-inspiring cosmic dragon stitched from fractured glass constellations and howling stratosphere winds, reshaping gravity wherever it glides.',
  ],
  starlouse: [
    'A flat, armored meteorite-crust isopod speckled with tiny glowing violet stars that curls into a hovering psychic orb.',
  ],

  // ======================== 11. SANGUINE (base 4 + exp 4 + common 1) ========================
  leechhound: [
    'A sleek, hairless crimson hound with exposed pulsing sinew and a ring of hooked lamprey fangs inside its jaw.',
    'A muscular, arterial-streaked bloodhound whose claws glisten wetly and whose ribcage swells as it drinks spilled vitality.',
    'A towering, crowned crimson apex predator draped in flowing coagulated hide plates, radiating an aura of boiling blood-heat.',
  ],
  crimsonbat: [
    'A leathery, ruby-winged cave bat whose translucent chest glows softly like a red blood-lantern in the dark.',
    'A massive, storm-riding blood-roc with sweeping crimson wing-membranes that whip up whistling scarlet downdrafts.',
  ],
  clotgolem: [
    'A dense, heavy-limbed brute formed of hardened dark-red coagulated crust stitched with iron staples.',
    'A towering, scab-armored juggernaut plated in thick riveted scarlet shields that visibly knit back together when cracked.',
    'A colossal crimson fortress-golem bristling with hammered iron spikes and pulsing arterial cables beneath impenetrable scab-steel.',
  ],
  needlefly: [
    'A buzzing, oversized ruby wasp sporting a gleaming glass-like syringe stinger and translucent veined wings.',
    'A terrifying, multi-winged parasitic hornet dripping corrosive crimson toxins from twin barbed lancet mandibles.',
  ],
  veinlynx: [
    'A taut, dark-maroon caracal with sensitive tufted ears that lock onto the faintest heartbeat from across a dark clearing.',
  ],
  hemoraptor: [
    'A lean, blood-spattered feathered raptor carrying oversized sickle-shaped bone claws stained deep scarlet.',
    'A towering, crest-skulled scarlet predator whose jagged ivory talons carve through armor with surgical ferocity.',
  ],
  carminefiend: [
    'A gaunt, nocturnal winged vampire-beast cloaked in velvet shadow membranes, gripping a jagged bone chalice of stolen vitality.',
  ],
  sanguinarch: [
    'A terrifying crimson sovereign wreathed in boiling volcanic blood-mist and glowing moon-runes, reigning supreme beneath the Blood Moon.',
  ],
  clotmoth: [
    'A ragged, scab-winged nocturnal moth with velvety dark-red scales and a coiled siphon tongue drawn to fresh wounds.',
  ],

  // ======================== 12. TEMPEST (base 4 + exp 4 + common 1) ========================
  galeraptor: [
    'A sleek, slate-blue falcon with stiff, blade-edged wingtip feathers that whistle sharply with every turn.',
    'A sweeping, crest-plumed cyclone hawk wrapped in spinning ribbons of compressed air.',
    'A colossal hurricane raptor whose massive swept-back wings unleash thunderous sonic booms and razor downdrafts.',
  ],
  vacuummaw: [
    'A crouched, slate-gray gargoyle with hollow whistling ribs that constantly inhale surrounding air into a snapping shadowed gullet.',
    'A looming, pitch-winged void-fiend whose gaping chest cavity creates suffocating low-pressure pockets around anyone nearby.',
  ],
  squallram: [
    'A nimble, cloud-fleeced mountain ram sporting thick swept-back horns that hum with whistling ridge winds.',
    'A broad-shouldered storm ram with crackling lightning arcing between its spiraled slate horns as it charges.',
    'A thunderous, tempest-maned sky-ox crowned with colossal voltage-wreathed horns that split the air like a freight train.',
  ],
  whirlshrike: [
    'A long-legged, silver-plumed crane whose sweeping tail feathers twist constantly into a miniature whirling dust-devil.',
    'A majestic, razor-feathered vortex heron gliding atop a screaming funnel of spinning debris and slicing gusts.',
  ],
  gustviper: [
    'A flat-ribbed, emerald-gray ribbon serpent that flares wide skin-flaps to glide effortlessly on warm updrafts between trees.',
  ],
  cyclohawk: [
    'A steel-pinioned storm hawk whose metallic wing-feathers clatter like stacked knives before a stoop.',
    'A proud, iron-armored storm griffin combining a steel-beaked eagle crest with sweeping gale-wreathed wings and clawed forelegs.',
  ],
  typhoonix: [
    'A towering oceanic hurricane-roc wrapped in a swirling wall of sea-spray and dark storm-clouds, its calm golden eyes glowing like the eye of a typhoon.',
  ],
  zephyrodon: [
    'A sky-spanning, serpent-bodied hurricane wyrm ringed by roaring jet-streams and crackling blue lightning, turning clear skies into screaming cyclones.',
  ],
  gustflea: [
    'A spring-legged, translucent-winged gale hopper that rides sudden gusts in erratic thirty-foot leaps.',
  ],
};

/**
 * Returns the unique description for a specific species + evolution stage (1..3).
 */
export function getMonsterStageDescription(speciesId: string, stage: number): string {
  const list = MONSTER_EVOLUTION_DESCRIPTIONS[speciesId];
  if (!list || list.length === 0) {
    return 'A fierce arena monster bred for lethal survival in the Containment Sanctuary.';
  }
  const idx = Math.max(0, Math.min(list.length - 1, Math.round(stage) - 1));
  return list[idx];
}

/**
 * Returns all evolution stage entries (name + stage number + unique visual description)
 * for display inside the Monster-Tamer Mechanics Guide compendium.
 */
export function getMonsterAllStageDescriptions(
  species: DarkMonsterSpecies
): { stage: number; name: string; description: string }[] {
  const results: { stage: number; name: string; description: string }[] = [
    {
      stage: 1,
      name: species.name,
      description: getMonsterStageDescription(species.id, 1),
    },
  ];
  if (species.maxStage >= 2) {
    results.push({
      stage: 2,
      name: species.stage2Name,
      description: getMonsterStageDescription(species.id, 2),
    });
  }
  if (species.maxStage >= 3) {
    results.push({
      stage: 3,
      name: species.stage3Name,
      description: getMonsterStageDescription(species.id, 3),
    });
  }
  return results;
}
