import type { ArenaThemeId } from '../types';

export interface BiomeSystemGuide {
  systemTitle: string;
  summary: string;
  mechanics: string[];
}

/**
 * Detailed system & rulebook explanations for every biome with custom simulation mechanics,
 * displayed directly on that biome's page inside the Arena Mechanics Reference.
 */
export const BIOME_SYSTEM_GUIDES: Partial<Record<ArenaThemeId, BiomeSystemGuide>> = {
  labyrinth_maze: {
    systemTitle: 'The Shifting Labyrinth — 5-Ring Progression, Ariadne’s Thread, The Minotaur & Gate of Dawn Escapes',
    summary:
      'A colossal Cretan stone-and-hedge maze with tracked 5-ring progression (Entry Courtyard → Outer Hedges → Catacombs → Hall of Mirrors → Minotaur’s Inner Sanctum → Gate of Dawn), shifting corridor walls, Ariadne’s Golden Thread, torchlight blackouts, riddle doors, a prowling Minotaur boss, a custom Concentric Labyrinth Live Map, and 3 configurable Escape Modes.',
    mechanics: [
      'Three Escape Modes (Setup Toggle): Choose No Escapes (pure maze survival until the Collapsing Labyrinth), Escapes Active (escapees through Ring 5’s Gate of Dawn become additional Victors while the remaining tributes keep fighting), or First Escape Ends Game (the first tribute or intact team to unlock and cross the Gate of Dawn immediately wins!).',
      'Tracked 5-Ring Labyrinth Progression (0–100%): Every tribute’s depth (Ring 0 to Ring 5) and progress score are tracked live across the custom Concentric Labyrinth Map, Tribute Cards, and Standings. High INT and Torchlight accelerate breakthroughs, while panicked or unlit tributes risk dead-ends and loops.',
      'Ariadne’s Golden Thread & Shifting Stone Walls: Periodic Wall Shifts rotate the maze’s open passages visually on the map and can split teams—unless they carry Ariadne’s Golden Thread, which locks in ring progress and lets teammates follow the golden trail straight forward (while rivals can cut or trace the thread to ambush!).',
      'The Minotaur, Riddle Doors & Sunstone Relics: A towering Minotaur prowls Rings 1–4 hunting wounded tributes (clickable Boss Card; slaying it awards the Tier 4 Minotaur’s Twin-Headed Labrys!). Sphinx Riddle Doors reward high-INT tributes with shortcuts, Sunstone Lanterns, and the Sunstone Exit Key needed to unseal Ring 5.',
      'Indoor Maze Atmosphere & Collapsing Labyrinth Finale: Outdoor sky weather is disabled and replaced by Grinding Wall Shifts, Torch Blackouts, Echoing Minotaur Roars, Creeping Catacomb Fog, and Ceiling Tremors. If the game reaches the Final Event, outer rings crush inward toward the Central Brazen Sanctum.',
    ],
  },
  willy_wonka_factory: {
    systemTitle: "Willy Wonka's Chocolate Factory — Heir Favor, Temptations & The Great Glass Elevator",
    summary:
      'A sealed confectionery arena where outdoor weather and wild hunting are replaced by indoor factory anomalies, temptation fatalities, roaming Willy Wonka Heir Favor tests, Arthur Slugworth’s Gobstopper bribe, the Great Glass Elevator, and the Wonkavision Shrink-Ray.',
    mechanics: [
      'Indoor Factory Anomalies & Candy Foraging: Rain, thunderstorms, heatwaves, freezing nights, and forest hunting are completely disabled—replaced by Steam-Valve Fog, Sugar-Dust Static Surges, Boiler Overheats, Factory Blackouts, and Lickable Wallpaper / Snozzberry Ration scavenging.',
      'Temptation & "Naughty Child" Fatalities: Each wing hides a signature confectionery trap—the Chocolate River Glass Pipe, Three-Course-Dinner Blueberry Gum, Fizzy Lifting Exhaust Fan, and 100 Nut-Sorting Squirrels tossing "Bad Nuts" down the Garbage Chute.',
      'Oompa-Loompa Moralizing Choir & Cleanup Crew: Every factory-hazard death triggers a rhyming Oompa-Loompa verdict while the cleanup crew confiscates excess hoarded candy from greedy bystanders.',
      'Roaming Willy Wonka, Heir Favor & Arthur Slugworth Test: Wonka prowls the factory judging Heir Favor and entrusting Everlasting Gobstoppers (preventing starvation while held). Refusing Arthur Slugworth’s bribe unlocks the "Heir to the Chocolate Factory" Great Glass Elevator ending—while selling out grants instant elite gear at the cost of Wonka’s wrath!',
      'Great Glass Elevator, S.S. Wonkatania Tunnel & Wonkavision Shrink-Ray: Ride the Great Glass Elevator sideways and slantways across sectors, endure sanity-warping strobe visions inside the S.S. Wonkatania tunnel, and shrink to candy-bar size (-2.2 Combat) in the Wonkavision beam until stretched back at the Inventing Room Taffy Puller.',
      'Fizzy Lifting Escapes, Factory Crafting & NPC Allies: Uncork a Fizzy Lifting Drink to float out of 1 lethal melee blow (with low-INT ceiling fan risk!), craft a Burp-Valve Respirator or Sugar-Shield Apron (INT 2+), and bond with a Trained Golden Goose or Loompaland Squirrel.',
    ],
  },
  godzilla_tokyo: {
    systemTitle: 'Living Kaiju Ecosystem, Threat Tiers, Military Assaults & Nuclear Meltdown',
    summary:
      'Godzilla actively prowls outer Tokyo sectors from the start of the Games while 9 threat-tiered Guest Kaiju and multi-tier JSDF Military Assaults reshape destructible districts, fuel Godzilla’s Nuclear Meltdown meter, and ignite cataclysmic Titan Clashes.',
    mechanics: [
      'Kaiju Threat Levels (9 Guest Kaiju): Rival Titans scale in collateral destruction, Titan Clash crossfire danger, sector hazard risk, and Godzilla Nuclear Charge gain — Low Threat: Anguirus; Moderate Threat: Rodan, Mothra, King Kong (plus Godzilla’s own ambient sector hazard risk); High Threat: Gigan, Hedorah; Extreme Threat: Biollante, Mechagodzilla, King Ghidorah. Note: Although Hedorah is a High Threat to Godzilla, his toxic sulfuric smog makes him an EXTREME Threat for tributes sharing his sector!',
      'Multi-Tier JSDF / Monarch Military Assaults: Randomly strike a Kaiju-occupied district across 4 escalating tiers — Tier 1 (Apache Recon Strike), Tier 2 (Type-90 Tank & Maser Battery), Tier 3 (Super-X Gunship & Cruise Missile Salvo), and Tier 4 (Full JSDF/Monarch Defense Protocol). Bigger assaults deal more district damage, carry higher crossfire risk for tributes in that sector, and build more Nuclear Charge when targeting Godzilla.',
      'Godzilla Nuclear Meltdown Meter & Early Burning Godzilla Gate: Godzilla’s Nuclear Meltdown meter (0–100%, live on the Arena Map) builds strictly from action — BY FAR the most from Kaiju vs. Kaiju fights (+18% to +54% by threat tier), secondarily from Military Assaults on Godzilla (+3% to +15%), and zero passive buildup from rival Kaiju simply existing. Burning Godzilla ONLY occurs if Meltdown hits 100% (triggering the Final Event EARLY in rare games); otherwise only Destoroyah, SpaceGodzilla, or Oxygen Destroyer can occur.',
      'Titan Clashes & Destructible Tokyo Districts: Shinjuku, Shibuya, and Tokyo Bay each absorb 200 points of structural damage (Intact 0–34%, Damaged 35–74%, Ruined 75–100%) on the Live Arena Map. Kaiju vs. Kaiju fights deal BY FAR the heaviest area damage and pose BY FAR the deadliest crossfire risk to fleeing tributes!',
      'Per-Kaiju Sector Auras & Lingering Aftermath: Each Kaiju alters its district and leaves a 1-phase aftermath — Godzilla leaves Atomic Fallout; Mothra sprinkles healing golden scales; Ghidorah unleashes gravity storms; Hedorah blankets the sector in toxic smog; Biollante tangles tributes in spore vines; Rodan ignites volcanic heat; Mechagodzilla sweeps with orbital radar that strips camouflage; Anguirus shakes loose buried loot; and Kong’s Alpha roar grants brave fighters an adrenaline surge.',
      'Monarch ORCA Lure, Clash Relics & Subway Shelters: Smart tributes can salvage a rare ORCA Emitter to lure Godzilla or a Guest Kaiju into a rival’s sector (even igniting a Titan Clash!). Survivors can also harvest Kaiju Clash Relics, collect JSDF Air-Drops (Super-X Maser, ANEB Syringe, Seismic Beacon), evacuate Kaiju zones at boosted odds, or duck into Tokyo Subway Shelters for Foxhole Truces and Tunnel Standoffs.',
    ],
  },
  marvel_universe: {
    systemTitle: 'Marvel Superpowers, Iconic Relics, Team Combos & 8 Roaming Crisis Bosses',
    summary:
      'Every tribute receives a unique Marvel power or gimmick rated Power Level 0–12—replacing mundane weapons completely—inside a living comic world of Hero/Villain arcs, contested relics, team-up combos, Arch-Nemeses, Contingency pursuits, and 8 roaming Crisis bosses.',
    mechanics: [
      'Balanced Power Tiers (Lv 0–12) & Pure Superpower Combat: Rosters mix Lv 0–4 joke/C-list gimmicks (Eye-Scream, Soft Serve, Big Wheel, Stilt-Man, Frog-Man, Paste-Pot Pete, ForgetMeNot, Doorman, Squirrel-Swarm) with street-level heroes and cosmic powerhouses. Mundane swords, armor, and slingshots never spawn—sponsors drop Stark Power Amplifier Serums (+1 Power Lv) instead.',
      'Strictly Event-Driven Evolutions & Secondary Mutations: Powers evolve only from real arena events (kills, surviving wounds, Arena Events, losing allies/district partners, underdog clashes) and can awaken a second superpower alongside the original (+1.5 synergy). Lv 0–4 underdogs make steeper breakthrough leaps (+2 to +3 Lv).',
      'Signature Power Mechanics: Healing Factors auto-mend injuries and cheat death once; Gamma Rage scales with injuries; Vibranium reflects higher-level foes; Symbiotes feed on kills yet take +3 from Sonic attacks; Telepaths expose hidden ambushers; and Squirrel-Swarm gains +4.5 vs Lv 9+ titans.',
      'Iconic Artifacts & World Drops: Mid-game cosmic drops spawn the Infinity Stone, Mjolnir (Worthiness check — only Heroes/Good tributes can lift it!), Cosmic Cube (once-per-game reality warp save), and Ultimate Nullifier (+3.5 vs Lv 8+ titans).',
      'Hero vs. Villain Alignments & Civil War Friction: Tributes begin as Heroes, Anti-Heroes, or Villains and can undergo up to 2 meaningful Corruption or Redemption arcs—with Civil War tension sparking when a Hero and Villain share a team.',
      'Team Power Combos, Arch-Nemeses & Contingency File Pursuit: Compatible allies trigger named combos (Fastball Special, Speed-Blitz Volley, Psychic Tactical Ambush, Portal Flank, Comic Chaos Distraction) for up to +2.0 combat; repeat clashes crown Arch-Nemeses (+1.5); and high-INT/Prep/Telepath tributes unlock Secret Weakness contingency files (+3.5 one-shot counter) and actively track into their target’s sector to spring the trap!',
      '8 Roaming Crisis Bosses: Mid-game threats (Ultron Prime Squadron, Master Mold Sentinel Patrol, Terrax the Herald, Thanos & the Black Order, Doctor Doom’s Doombot Legion, Kang the Conqueror, Dormammu’s Dark Avatar, and Annihilus & the Annihilation Wave) patrol outer sectors on the Live Arena Map—rivals can rally to topple them for a +2 Power Surge, with full kills & slayers tracked on the Results screen!',
    ],
  },
  dc_universe: {
    systemTitle: 'DC Metahuman Powers, Relics, Contingency Files & 8 Roaming Crisis Bosses',
    summary:
      'Every tribute awakens a DC metahuman power or D-list gimmick rated Power Level 0–12—replacing mundane weapons completely—inside a living DC universe featuring Kryptonian solar shifts, iconic relics, Hero/Villain arcs, team-up combos, Contingency pursuits, and 8 roaming Crisis bosses.',
    mechanics: [
      'Balanced Power Tiers (Lv 0–12) & Pure Metahuman Combat: Rosters blend famously weak or eccentric DC gimmicks (Arm-Fall-Off-Boy, Condiment King, Kite Man, Matter-Eater Lad, Color Kid, Calendar Man, Dogwelder, Polka-Dot Man, Bouncing Boy, Penny Plunderer) with Gotham vigilantes, Justice icons, and Apokoliptian threats. Mundane weapons/armor never spawn—sponsors drop WayneTech Metagene Boosters (+1 Power Lv) instead.',
      'Strictly Event-Driven Evolutions & Dual-Origin Awakenings: Powers evolve only through real events (kills, surviving wounds, Arena Events, ally/partner loss, underdog clashes) and can unlock a second DC superpower (+1.5 synergy). Lv 0–4 underdogs make steeper breakthrough leaps (+2 to +3 Lv).',
      'Signature Power Mechanics: Kryptonian Solar Cells surge +2.0 by Day and dip −1.5 at Night (while Kryptonite deals +4.5 vs Kryptonians); Speed Force phases through lethal blows once; Bat-Utility Prep-Time gains +2.5 vs Lv 8+ titans; and joke gimmicks spark bespoke comedy/survival moments.',
      'Iconic DC Relics: Mid-game drops spawn the Kryptonite Shard (+4.5 vs Kryptonians), Mother Box (Boom-Tube lethal save + auto-heal), Lasso of Truth (exposes camouflaged foes), and Phantom Zone Projector (+3.5 vs Lv 8+ titans).',
      'Hero vs. Villain Alignments & Justice/Legion Team-Ups: Tributes shift meaningfully (max 2 arcs) between Hero, Anti-Hero, and Villain based on deeds, triggering Justice-style or Legion of Doom team-ups and Civil War clashes.',
      'Power Combos, Arch-Nemeses & Watchtower Contingency Pursuit: Allies unleash Fastball Specials, Speed-Blitz Volleys, Psychic Ambushes, and Portal Flanks; repeated clashes declare sworn Arch-Nemeses (+1.5); and high-INT/Prep/Telepath fighters uncover rival Secret Weaknesses (+3.5 one-shot counter) and actively pursue their target across sectors to spring the contingency!',
      '8 Roaming Crisis Bosses: Mid-game threats (Doomsday, Brainiac Collector Ship, Apokolips Parademon War-Swarm, Darkseid & the Omega Elite, Trigon the Terrible, Parallax, Starro the Conqueror, and General Zod’s Phantom Squad) prowl outer sectors on the Live Arena Map—rivals can rally to topple them for a +2 Power Surge, with full kills & slayers tracked on the Results screen!',
    ],
  },
  xmen_mansion: {
    systemTitle: 'X-Gene Mutations (Lv 0–12), Xavier vs. Brotherhood Schism, Collars, Krakoa & 8 Crisis Bosses',
    summary:
      'Every tribute awakens one of 47 X-Gene mutations spanning Power Levels 0–12—from joke mutations like Beak, Soft Serve, and ForgetMeNot up to Omega titans like Phoenix Force and Legion—inside a live ideological schism with 8 roaming Mutant Crisis bosses.',
    mechanics: [
      'Xavier’s School vs. Brotherhood Schism: Xavier’s School mutants gain steady healing, sponsor favor, and Xavier’s School Teamwork (+1.25 combat when fighting alongside a fellow Xavier mutant in the same sector), while the Brotherhood of Mutants thrives on relentless aggression (+0.75 solo combat). Ideological defections are capped at once per mutant so factions stay distinct.',
      'Power-Dampener Collars, Mutant Cure & Rare X-Gene Re-Ignition: Sentinel drones and rivals can lock blinking Power-Dampener Collars onto mutants (clamping powers to Lv 0 until an ally frees them or high-INT overrides it). Once per game, the Mutant Cure permanently depowers a Lv 9+ titan to Lv 0—though a Cured survivor who endures 3+ days has a rare chance of X-Gene Re-Ignition (re-awakening a latent Lv 3–4 mutation)!',
      'Krakoa Resurrection Gate & Vendetta Pursuit (Once-Per-Game): Mid-game, living Krakoan vines bloom in an outer sector to resurrect ONE fallen mutant with full powers and burning memories of their killer—crowning an instant Arch-Nemesis as the reborn mutant actively stalks into their killer’s sector for vengeance!',
      'Danger Room Overclock & Tactical Focus: Periodic phases shift an outer sector into a holographic Laser Grid, Zero-G Flip, or Sentinel Gauntlet on the Live Arena Map. Mutants below Lv 9 earn +1 Power Level XP, while Lv 9+ veterans earn 2-phase Danger Room Focus (+1.5 combat precision without inflating power levels to Lv 12).',
      'Contingency Files, Iconic Relics & 8 Roaming Crisis Bosses: High-INT tacticians uncover rival Weaknesses (+3.5 counter) and actively track their target across sectors. Contested drops spawn Cerebro, Crimson Gem of Cyttorak, Phoenix Force Ember Shard, and Muramasa Blade while 8 Crisis Bosses (Master Mold, Apocalypse, Juggernaut, Mister Sinister’s Marauders, Nimrod, Onslaught, Mojo & Warwolves, and the Brood Queen Swarm) prowl the Mansion!',
    ],
  },
  spiderman_nyc: {
    systemTitle: 'Spider-Verse & NYC Rogues (Lv 0–12), Daily Bugle, Secret IDs, Sinister Six & 8 Crisis Bosses',
    summary:
      'Every tribute gains one of 36 Spider-Verse & NYC powers spanning Power Levels 0–12—from absurd D-list villains like The Wall and Big Wheel up to Spider-Totems, Symbiotes, and Captain Universe—amid Manhattan’s rooftop chaos and 8 roaming NYC Crisis bosses.',
    mechanics: [
      'Daily Bugle Smears & Friendly Neighborhood Rescues: J. Jonah Jameson’s front pages periodically brand a leading Hero a "MENACE!" (capped at 2 smears per hero, −3 sponsor favor) or spotlight gritty underdogs (+2.5)—while Heroes can clear the Menace smear and win +3 sponsor favor via Friendly Neighborhood Rescue saves!',
      'Secret Identity Leaks & Body Double Decoys: Masked Heroes & Anti-Heroes start with a protected Secret Identity (+12% stealth evasion). Identity leaks are capped at 2 per match, and high-INT masked heroes can foil their first exposure with a one-time Body Double Decoy; if truly unmasked, villains gain +1.0 hunting ferocity.',
      'Sinister Six Coalition vs. Web-Warriors Counter-Rally: Villain-aligned rogues unite dynamically against NYC’s top Hero or Menace-marked target (up to 6 members for +1.5 strike synergy, with a 3-day cooldown after dismantling). When 4+ villains band together, surviving Heroes & Anti-Heroes trigger Web-Warriors Assemble (+1.25 combat vs Sinister Six members)!',
      'NYC Rooftop Verticality, Hudson River Gales & Street-Level Counter: Web-slingers and aerial rogues gain +0.9 skyline combat edge & rooftop escapes in clear skies, but Thunderstorms and Hudson River High-Wind Gales ground them (−1.0 penalty)—while grounded Street-Level fighters trigger Concrete Jungle (+1.0 combat grit during storms/gales or close-quarters Midtown Hub brawls)!',
      'Contingency Files, Iconic Relics & 8 Roaming Crisis Bosses: High-INT tacticians uncover rival Weaknesses (+3.5 counter) and pursue their target across sectors. Contested drops spawn Iron Spider Armor, Oscorp Symbiote Canister, Goblin Glider, and Web of Life Totem while 8 Crisis Bosses (Carnage, Sinister Six, Morlun, Kingpin’s Enforcers, Doctor Octopus’s Superior Octobots, Green Goblin’s Pumpkin-Bomb Raid, Kraven’s Last Hunt, and Knull’s Symbiote Dragon Hive) tear through Manhattan!',
    ],
  },
  green_lantern_oa: {
    systemTitle: 'Emotional Spectrum Power Rings (Lv 0–12), Ring Battery Charge, Entities, Oan Decrees & The Blackest Night',
    summary:
      'Every tribute is chosen by a personality-matched Emotional Spectrum Power Ring—or a Lv 0–4 Rookie/Glitched Ring—replacing mundane weapons inside a living War of Light with Battery Charge & Corps Oaths, an Emotional Spectrum Counter-Wheel, Emotional Entities, Guardians of Oa Decrees, and a persistent Rising Blackest Night crisis.',
    mechanics: [
      'Full Power Level 0–12 Spectrum & Ring Battery Charge (0–200%): Rings start at 100% charge (35% for 4%-Charge Cadets) and drain through clashes and phases; below 20% rings weaken (−2.0 combat). Lanterns recharge to 100% via authentic Corps Oaths at the Central Power Battery Plaza or with a crafted Portable Power Battery, while Green Lanterns sharing a sector with a Blue Lantern surge to 200% Hope Overcharge (+1.5 combat & +2.0 team combo)!',
      'Emotional Spectrum Counter-Wheel & Corps Passives: Green Lanterns gain "Overcome Great Fear" willpower grit (+1.0 when wounded or fighting solo, plus a +1.5 Willpower Surge for 2 phases after surviving a Yellow Fear clash). Blue (Hope) supercharges Green, drains Yellow (−20% charge & +1.5), and purges Red (+1.5). Yellow preys on low-charge/rookie Green or cowardly foes (+1.5). Orange (Avarice) siphons +20% charge (+1.0 vs non-Blue) AND traps slain foes as Orange Construct Phantoms (+1.5 combat for 3 phases)! Indigo mirrors foes 2+ Power Levels higher (+1.0) and can pacify Villains (−1.0 for 2 phases). White (Life) deals +3.5 purifying damage vs Black (Death) & Black Lanterns!',
      'Probabilistic Ring Succession & Living-Spectrum Dual Rings: Sometimes (~32% chance) when a living-spectrum Lantern falls, their ring streaks across Oa to upgrade a Lv 0–4 rookie or forge a Dual-Ring Bearer (+1.5 synergy). Event-driven Dual-Spectrum awakenings strictly draw from the 7 living Spectrum rings, keeping Black Power Rings reserved for the Blackest Night!',
      'Central Power Battery Sabotage, Emotional Entities & Oan Decrees: Yellow or Red villains can sabotage the Central Power Battery (draining −25% from Green rings and locking out Plaza recharges for 2 phases until repaired by Green/Blue Lanterns). Up to 2 mythic Emotional Entities (Ion, Parallax, The Butcher, Adara, Ophidian, The Predator, Proselyte) possess matching Lanterns (+2.5 combat for 3 phases), while periodic Oan Decrees (Lethal Force Authorized, Yellow Impurity Interference, Manhunter Lockdown Protocol, Alpha Lantern Audit) shift arena rules.',
      'The Rising Blackest Night, Coalition of Light & Brightest Day Ascension: A roster-scaled death meter triggers a dedicated Blackest Night Rising event page—spawning Nekron at the Central Power Battery Plaza (scaled higher for 36+ tribute rosters) and reanimating fallen tributes as Black Lanterns in the exact sector where they died, all tracked live on the Arena Map! Black Lanterns hunt former allies, lovers, killers, and enemies while ALL living tributes unite in the Coalition of Light. If pushed to the brink, a heroic survivor may experience a rare Brightest Day White Lantern Ascension (+3.5 vs Black & 200% Life-Light) to rally the Coalition—vanquish Nekron to resume the Games, or suffer a rare Black Lantern Corps Victory!',
      '4 Contested Oan Relics & 8 Roaming Spectrum Crisis Bosses: Contested drops spawn The Book of Oa, The Phantom Ring, Blue Power Battery Core, and Starheart Emerald Shard, while 8 Crisis Bosses (Sinestro & the Sinestro Corps Elite, Atrocitus & the Red Lantern Butcher Pack, Larfleeze’s Orange Construct Army, Krona the Renegade Guardian, Black Hand & the Black Lantern Vanguard, Cyborg Superman’s Manhunter Armada, Volthoom the First Lantern, and Relic the Lightsmith Titan) prowl Oa live on the Arena Map!',
      'Customizable Corps Rules (Setup Modifiers): Independently toggle Blackest Night on/off, auto-pair same-Corps tributes onto unified teams at the start, allow same-Corps shared victory whenever all remaining survivors wield the same light, or switch to Equal 7-Corps Odds (trait/stat-steered equal baseline spawn chances with a unified wide Lv 1–9 starting power margin).',
    ],
  },
  batman_gotham: {
    systemTitle: 'Gotham Dossiers (Lv 0–12), No-Kill Code & Arkham Breakouts, Bat-Signal, Bounties, Riddler Cases & Lazarus Pit Resurrections',
    summary:
      'Every tribute receives a Gotham Dossier (Lv 0–12)—heavily grounded in vigilante martial arts, detective work, WayneTech gadgets, contract snipers, assassins, and crime-boss syndicates alongside a select handful of Gotham’s iconic meta-rogues—inside a deep Gotham arena with Arkham Asylum Containment, the Bat-Signal, Underworld Bounties, Riddler Case-Boards, Turf Control, Fear-Toxin twists, and Ally Lazarus Pit Resurrections.',
    mechanics: [
      '38 Vigilante, Underworld & Select Meta-Rogue Dossiers (Power Lv 0–12): ~76% grounded non-superpowered specialties—from Lv 0–2 rookies/joke rogues (Condiment King, Kite-Man, Calendar Man, Penny Plunderer, Polka-Dot Man, Rookie Beat-Cop, Falcone Street Thug) to Master Detectives, Rooftop Acrobats, Cat-Burglars, GCPD SWAT, Deadshot-Grade Snipers, Grandmaster Martial Artists, Master Mercenaries, Oracle Cyber-Warfare, Crime Bosses, Red Hood Gun-Fu, League of Shadows Ninjutsu, and Dark Knight Prep-Time—paired with a curated handful of iconic Gotham meta/bio-rogues (Poison Ivy, Mr. Freeze, Clayface, Killer Croc, Man-Bat, Solomon Grundy, Bane’s Venom, Undead Talon).',
      'Vigilante "No-Kill Code" & Arkham Asylum Breakouts: Heroic, uncorrupted vigilantes routinely pull lethal blows to lock defeated foes inside Arkham Asylum instead of killing them—protecting their own sanity while building the Arkham Breakout Meter! Once the meter hits 100% (accelerated by Crisis Bosses or Rogue contraband raids), imprisoned rogues smash out of Arkham Asylum back into the Games with Arch-Nemesis vendettas!',
      'The Bat-Signal & Nighttime Predator Fear Aura vs. Daytime Operations: At Night, the Bat-Signal ignites atop Wayne Tower, granting Vigilantes and Shadow Assassins +1.25 Night Predator Aura (+1.0 extra ambush edge against cowardly, exposed, or Fear-Toxined foes). By Day, Crime Bosses, Snipers, Mercenaries, and GCPD SWAT seize +1.0 Daylight street leverage.',
      'Underworld Bounties & Assassin Contracts: Crime Bosses and ruthless Rogues post live Black Mask / Penguin contracts on unmasked vigilantes or top threats; Mercenaries, Snipers, and Assassins gain +1.5 contract-hunting power, actively track to the mark’s sector, and collect an instant black-market upgrade upon eliminating them.',
      'Riddler Trophies, Detective Case-Board & Gotham Turf Control: High-INT detectives solve glowing Riddler ciphers to unlock Batcomputer Contingency Files (+3.5 counter), WayneTech Bat-Drops, or disarm street snares. Holding Wayne Tower, Arkham Asylum, Crime Alley, or Ace Chemicals grants signature turf perks—including +1.5 Crime Alley Grit for Lv 0–5 underdogs!',
      'Fear-Toxin Twists & Rare Hidden Lazarus Pit Resurrections: Scarecrow’s Fear-Toxin rattles sanity (−1.5 combat focus) and can trigger a ruthless Knightfall/Red Hood Anti-Hero snap. Deep beneath one random Gotham sector lies a hidden subterranean Lazarus Pit—rare to unearth (boosted for League of Shadows/Master Detectives/high-INT explorers or Ra’s al Ghul encounters) and hidden from the Live Map until discovered. Once found, a living ally with access to a fallen ally’s body can haul them to the actual Pit and resurrect them from the dead—warping their personality darker, fracturing their sanity, shattering any No-Kill Code, and unleashing +1.5 berserk Lazarus Madness! (Ra’s al Ghul’s Lazarus Vial only mends/stabilizes its bearer and cannot revive the dead.)',
      'Secret IDs, Gargoyle Verticality, 4 Gotham Relics & 8 Roaming Crisis Bosses: Heroes/Anti-Heroes wield Protected Secret IDs (+12% stealth) and one-time Matches Malone Body Double Decoys; Gargoyle Agile fighters claim +0.9 rooftop advantage unless grounded by Gotham Storm Gales (−1.0 / +1.0 Alley Grit). Contested drops spawn Hellbat Gauntlets, Lazarus Pit Vial, Batcomputer Uplink, and Electrum Daggers, while 8 Crisis Bosses (The Joker, Bane, Scarecrow, Court of Owls, Ra’s al Ghul, Deathstroke, Mr. Freeze, and The Batman Who Laughs) prowl Gotham live on the Arena Map!',
    ],
  },
  arctic_station: {
    systemTitle: 'The Thing — Infiltration, Blood-Test Ledger, Sabotage, Quarantine & Blackout Endgame',
    summary:
      'Shapeshifting Things secretly operate like normal tributes with a persistent magenta glow on the Live Arena Map while paranoid survivors band together with no team size cap, run blood-test ledgers, guard station subsystems, quarantine suspects, and hunt escaped monsters until a power-killing Final Event.',
    mechanics: [
      'Covert Infiltrators & Assimilation Scaling: Unexposed Things act like normal tributes—affected by events and drawn to the Generator Compound in the Final Event—while solo Things seek teams to infiltrate. As the percentage of remaining tributes who are Things rises, survivors grow sharper at exposing them and further covert assimilations become harder to pull off.',
      'Paranoia First, Heated-Wire Blood Tests at Halfway: Until half the initial tribute count remains, survivors must rely on suspicion, accusations, quarantine, and violent betrayals to root out impostors. Once halfway, heated-wire blood tests unlock—marking cleared humans Verified Human for 2 days, and tributes who conduct blood tests become more likely to run them again.',
      'Veteran Thing-Hunter Progression: Human survivors who expose and kill Things grow sharper at spotting impostors over time AND gain escalating combat bonuses against both Things and rival living tributes.',
      'Station Subsystems & Covert Sabotage: Hidden Things can sabotage the Blood Bank (degrading blood-test accuracy), Comms Array (spiking station-wide paranoia), Sector Heat (freezing sectors to force teams to split up), or Generator Fuel (triggering an early blackout Final Event if drained to 0%).',
      'Total Blackout & Final-Two Cold Standoff: Every Final Event kills outpost power and unites all living humans against any exposed Things first. When only two tributes remain and both are human, they are far more likely to lower their weapons and wait out the cold together for dual Gamemaker extraction—whereas sitting beside a hidden Thing hands victory to the organism.',
    ],
  },
  archipelago: {
    systemTitle: 'Quarter Quell — 12-Hour Clockwork Wheel & Rebel Breakout Mode',
    summary:
      'Play as a classic Quarter Quell survival arena OR toggle Unique Story Mode: Rebel Breakout, where alliances decode the 12-hour clock, string Beetee’s wire from the 12:00 Lightning Tree to the Forcefield Dome, and shatter the arena for District 13 Hovercraft Extraction.',
    mechanics: [
      '12-Hour Clockwork Arena Wheel: The arena ticks hour by hour through scheduled wedges—12:00 Lightning Tree, 1:00 Blood Rain, 2:00 Acid Fog, 3:00 Orange Monkey Mutts, 4:00 Jabberjay Screams, 10:00 Tidal Wave—while high-INT tributes can decode the "Tick-Tock" pattern to warn their allies.',
      'Quarter Quell Hazards & Signals: Watch for the Spinning Cornucopia disorientation event, Invisible Forcefield Dome shocks, Jabberjay psychological torment, and District 13 Sponsor Bread-Roll coded drops alongside Quarter Quell gear (Finnick’s Trident, Johanna’s Axe, Katniss’s Bow, Beetee’s Wire Coil, Flotation Suits).',
      'Unique Mode — Rebel Breakout Escape (5 Steps): Decode the Clock -> Claim Beetee’s Wire Spool -> Anchor it at the 12:00 Lightning Tree -> Run the wire down to the Forcefield Dome (while rival tributes can cut or sabotage the wire!) -> Survive until Midnight Lightning shatters the dome for early District 13 Hovercraft Extraction!',
    ],
  },
  original_capitol_arena: {
    systemTitle: 'Original Capitol Arena (1st–9th Games) — Pure 1-Day Gladiatorial Brawl',
    summary:
      'The stark, unbombed marble Capitol Amphitheater used for the first nine Hunger Games. No Gamemaker events, no hazards, no weather, and no outer sectors—everyone clashes on the open sand until 2, 1, or 0 tributes remain on Day 1.',
    mechanics: [
      'Single-Location Amphitheater: Every tribute starts and stays inside the Capitol Amphitheater with nowhere to flee or hide.',
      'Zero Hazards, Zero Weather, Zero Events: No mutts, no storms, no arena disasters, and no food/water scavenging distractions.',
      'Nonstop Day 1 Reckoning: Encounters continue automatically throughout Day 1 (even shattering lone remaining alliances if 3+ survivors remain) until the Games reach their climax the same day.',
    ],
  },
  tenth_hunger_games: {
    systemTitle: '10th Hunger Games (Bombed Arena) — Mentor Drones, Rat Poison & Rainbow Snakes',
    summary:
      'Inspired by The Ballad of Songbirds and Snakes: rebel bombs have cracked open the Capitol Amphitheater’s service tunnels and grandstands while Academy mentor drones drop erratic gear and Dr. Volumnia Gaul prepares her Rainbow Mutt Snakes.',
    mechanics: [
      'Academy Mentor Drones: Unreliable Capitol drones deliver bread, clean water, covert Capitol Rat Poison, or perfume-scented Handkerchiefs (Scent Tokens)—or malfunction and crash straight into tributes!',
      'Dr. Gaul’s Rainbow Mutt Snakes: Unleashed mid-game across the bombed arena. Tributes carrying a Scent-Treated Handkerchief are completely ignored by the iridescent vipers, while unprotected tributes face lethal strikes.',
      'Rat Poison, Rabies & Reaper’s Flag Vigil: Tributes can poison rainwater puddles or rival bottles, contract furious rabies delirium (+1.5 combat), or defy Capitol cameras by draping a Panem flag over the fallen (risking Dr. Gaul’s wrath).',
    ],
  },
  fiftieth_hunger_games: {
    systemTitle: '50th Hunger Games (2nd Quarter Quell) — Poisoned Paradise, Great Volcano & Forcefield Cliff',
    summary:
      'Inspired by Sunrise on the Reaping: a dazzling pastel paradise where nearly every berry and stream is laced with deadly toxin, the Great Volcano builds toward eruption, and the Volcanic Ridge conceals an invisible rebound forcefield.',
    mechanics: [
      'Everything Beautiful Is Poisonous: Untested turquoise streams and luminous berries can poison or kill unwary tributes unless spotted by high-INT scouts or neutralized with iodine.',
      'Forcefield Cliff Edge Rebound: Tributes who discover the invisible rebound forcefield along the Volcanic Ridge can bait thrown weapons or melee lunges straight off the barrier back into their attacker for iconic rebound kills!',
      'Great Volcano, Sub-Arena Sabotage & Quell Mutts: Survive Golden Carnivorous Squirrels, Fluffy Pink Razor-Beak Birds, Stinging Candy-Winged Butterflies, and the Great Volcano’s cataclysmic eruption—or sneak into the sub-arena hatch to flood and disrupt Gamemaker mutt pods!',
    ],
  },
  capitol_city: {
    systemTitle: 'The Capitol (Mockingjay) — 76th Games PvP or Co-Op Siege on Snow’s Mansion',
    summary:
      'Choose Regular Biome (76th Hunger Games PvP with Mockingjay pods) OR Unique Story Mode: Storm President Snow’s Mansion—where ALL tributes unite as Star Squad 451 to battle pods, Peacekeepers, and Transfer sewer lizard mutts across 5 progressive stages.',
    mechanics: [
      'Authentic Gamemaker Pods & Rebel Gear: Dodge Black Tar Waves, Meat Grinder Blades, Light-Beam Incinerators, Flesh-Melting Mist, Tracker-Pod Mines, and Double-Wave Silver Parachutes. Scavenge Rebel Holo-Maps (with emergency "Nightlock, Nightlock, Nightlock" self-destruct blasts), Explosive Arrows, Incendiary Bows, and Tigris’s Capitol Disguise Cloaks.',
      'Tigris’s Underground Fur-Shop & Transfer Mutts: Discover Tigris’s hidden basement safe house to heal wounds and claim Capitol Disguise Cloaks for stealth, survive whispering pale Lizard Mutts in the Transfer sewers, and dodge Peacekeeper Hovercraft Sweeps.',
      'Unique Mode — Co-Op Siege on Snow’s Mansion: Tributes deploy into the Pod-Mined Marble Boulevards with stat- & trait-based Rebel Squad Roles (Shock Troopers, Field Medics with antipsychotics, Pod Sappers, Recon Marksmen, Propo Officers, and Breachers) and receive Rebellion Spotlights & District 13 Supply Drops. Fireteams clash against Capitol Soldiers (~75%) and Capitol Mutts (~25%) across 5 progressive stages. Early grudges spark non-lethal brawls that erode squad teamwork and trap rescues, while true escalated betrayals erupt only after heavy accumulated incidents. Obstacles dynamically scale with roster size so the Capitol holds an ~20% win rate at any tribute count.',
    ],
  },
  star_wars_tatooine: {
    systemTitle: 'Force Mastery, Bounty Contracts, Repulsor Craft & Outer Rim Factions',
    summary:
      'Survive Mos Eisley, Beggar’s Canyon, and the Dune Sea using active Light and Dark Force powers, Docking Bay 94 repulsor craft, Jabba’s Bounty Board, Mandalorian gear, and roaming Outer Rim factions.',
    mechanics: [
      'Deed-Driven & Optional Starting Force Mastery (Jedi, Dark Jedi & Sith): By default, good deeds (2+ good & ≥60% good) can awaken the Light Side (Jedi), bad deeds (2+ bad & ≥60% bad) can awaken the Dark Side (Sith), and morally torn tributes (3+ deeds between 40–60%) have a rare chance to awaken as a Dark Jedi. You can also toggle Starting Force Users in setup so either some (~30%) or all tributes begin awakened as Jedi, Sith, or super-rare Dark Jedi.',
      'Bounty Board & Mandalorian Arsenal: Jabba posts live credit bounties—hunters carrying Tracking Fobs actively pursue their bounty across sectors and lock onto them far more reliably, forge Pure Beskar armor, contest the 1-of-1 Mythic Darksaber, freeze targets in Carbonite, and use Jetpacks, Bacta Injectors, and Thermal Detonators.',
      'Unified Repulsor Craft: Claim Speeder Bikes, Landspeeders, Sail Skiffs, volatile Podracers, or captured Imperial AT-ST Walkers from Docking Bay 94—crews fight as unified combat entities and Astromech Droids auto-repair hull damage.',
      'Outer Rim World & Bosses: Trade with the roaming Jawa Sandcrawler, dodge or mind-trick Imperial Sandtrooper Patrols, parley with Tusken War-Parties, survive the Imperial Inquisitor boss, and hunt the Dune Sea Greater Krayt Dragon for a Mythic Krayt Dragon Pearl.',
    ],
  },
  star_trek_enterprise: {
    systemTitle: 'Starfleet Divisions, Borg Collective, Starship Systems & Alpha Quadrant Wildcards',
    summary:
      'Every tribute serves in a Starfleet Division aboard a Red-Alert Galaxy-class starship facing adapting Borg drones, safety-off Holodecks, cloaked Tal Shiar saboteurs, Klingon boarding parties, and the Q Continuum.',
    mechanics: [
      'Starfleet Uniform Divisions & Redshirt Curse: Every tribute starts in Command (Gold — alliance persuasion & squad morale), Sciences/Medical (Blue — faster wound/infection healing, starter Tricorders/Hyposprays & Borg de-assimilation bonus), or Operations/Security (Red — phaser accuracy, engineering/remodulator crafting, and classic Redshirt away-team vulnerability).',
      'Borg Adaptive Shielding, Locutus & De-Assimilation: After taking phaser hits, the Borg Collective adapts to standard energy weapons—forcing survivors to jury-rig Frequency Remodulators or fight with melee weapons (Bat’leth, Mek’leth, Lirpa, Ahn-woon, Kar’takin, or salvaged Tier 5 Borg Assimilation Arm). Mid-game a Borg Cube deploys Locutus, while Tricorder-armed officers can sever recently assimilated drones back from the Collective.',
      'Expanded Arsenal, Phaser Stun & Tactical Gear: Wield Compression Phasers, Hand Phasers (with non-lethal Heavy Stun for good/neutral officers), Klingon Bat’leths/Mek’leths/Disruptors, Romulan Plasma Disruptors, Vulcan Lirpas/Ahn-woons, and Jem’Hadar Kar’takin Polearms. Scavenge or loot Personal Cloaking Devices (countered by Tricorders), Medical Hyposprays, Personal Forcefield Emitters (shattering to prevent wounds/lethal blows), and Transporter Beacons.',
      'Dynamic Deck 11 Holodeck (TOS / TNG / DS9 / VOY): Each day, Deck 11 has a chance to reconfigure into one of 8 iconic holographic worlds—Dixon Hill’s 1941 San Francisco (TNG), Sherlock’s 1895 Whitechapel Fog (TNG), Vic Fontaine’s 1962 Las Vegas Lounge (DS9), the 1836 Alamo Frontier Bastion (DS9), Captain Proton’s 1939 Retro-Sci-Fi Fortress (VOY), Fair Haven Irish Coastal Village (VOY), Shore Leave Medieval Tournament Clearing (TOS), and Magna Roma Broadcast Colosseum (TOS)—each with its own bespoke banner, combat bonus, hazards, encounters, and unique safety-off Arena Event!',
      'Interactive Starship Systems & Wildcards: Use Sickbay EMH and Food Replicators when ship power is stable—until Red Alert Warp Core Power Drains knock them offline. Trigger emergency Site-to-Site Transporter beam-outs, crawl through Jefferies Tubes during Turbolift Lockouts, visit Ten Forward for Synthale or Romulan Ale, and face Q Continuum Trials, Klingon Honor Duels, Tal Shiar saboteurs, Tribble Infestations, and Vulcan Mind Melds.',
    ],
  },
  halo_ring: {
    systemTitle: 'UNSC & Covenant Arsenal, Equipment, Vehicles, Outbreak Escalation & Halo Skulls',
    summary:
      'High-tier sci-fi firearms, dual-wielding, splash grenades, single-use tactical equipment, rechargeable MJOLNIR energy shields, UNSC ordnance drop pods, vehicles, 2-way & 3-way faction battles, Flood outbreak escalation, 6 roaming Halo bosses, and 8 activatable Skulls.',
    mechanics: [
      'UNSC Starter Kit & 39 Tiered Halo Weapons: Every tribute starts with a Combat Knife and a Tier 2 UNSC Uniform. Tributes automatically equip weapons using their weaker stat if higher tier raises total score. Dual-wielding combines eligible weapons at (tier1 + tier2) × 0.75 (Combat Knives only dual-wield with another Combat Knife, Energy Swords only with another Energy Sword; grenades cannot be thrown while dual-wielding).',
      '4 UNSC/Spartan Armors & Rechargeable Energy Shields: UNSC Uniform (Tier 2), Marine Armor (Tier 4), ODST Armor (Tier 5), and Spartan MJOLNIR Armor (Tier 7 — raises unarmed fists to Tier 2 STR and grants a rechargeable Energy Shield that absorbs a lethal blow while combat continues, stripped fastest by plasma or Power Drains). Plus 4 single-use splash grenades (Frag, Plasma, Spike, Incendiary).',
      '4 Single-Use Tactical Equipment & UNSC Drop Pods: Bubble Shield (absorbs incoming grenades/ranged shots), Regenerator (heals wounds for bearer & ally), Power Drain (AoE EMP & shield strip for hijacks), and Jetpack (dodges vehicle splatters & ambushes). Orbital UNSC Drop Pods deliver contested ordnance caches mid-game.',
      'Flood Outbreak Escalation & Rare Multi-Faction Battles (71 enemies): Days 1–6 (daytime) spawn Covenant forces exclusively. On Night 6 the Flood breaks containment (80% Covenant / 20% Flood); on Night 7 Sentinels awaken (65% Covenant / 30% Flood / 5% Sentinel); by Day 10 Flood matches Covenant (45% / 45% / 10%); and from Night 15 onward Flood dominates (20% Covenant / 65% Flood / 15% Sentinel). Multi-faction clashes remain rare and only begin once Flood/Sentinels emerge.',
      '14 Halo Vehicles, Unified Crew Combat & 6 Bosses: Vehicles spawn at the Cornucopia (1 per tribute-per-district) and can be claimed when sitting out a round, winning the Bloodbath, or returning later. Multi-crew vehicles fight as ONE combined combat entity (Driver + Gunner + Passenger bonuses; only Passengers can throw grenades or use equipment inside a vehicle), while tributes stronger on foot explicitly leave vehicles parked or hand them off to teammates. Energy shields never flare while riding inside a vehicle, but if the vehicle explodes, an active shield prevents an injury or downgrades death into being downed injured. Roaming bosses include Prophet of Regret, 343 Guilty Spark (awakens Night 7+), Tartarus, Elite Spartan Killer, Covenant Phantom, and Scarab.',
      '8 Activatable Halo Skulls: Configure Grunt Birthday Party, IWHBYD, Catch, Black Eye, Famine, Thunderstorm, Mythic, and Iron directly on the Arena Setup screen to remix combat, loot, and lethality.',
    ],
  },
  matrix_construct: {
    systemTitle: 'Dual-Reality Matrix & Real-World Zion, Bullet-Time, The One & Agent Smith Virus',
    summary:
      'Fight across 4 pure Matrix sectors using Bullet-Time reflexes and 12 Matrix weapons — or find a ringing hardline to jack OUT into the Real World of Zion, where Matrix powers vanish, separate Zion hardware takes over, Operators can pull the plug on rivals, and Agent Smith can hijack a body into the Real World.',
    mechanics: [
      'Pure Matrix Sectors & 12-Weapon / 4-Armor Progression: All 4 normal locations (White Construct Armory, Rain-Slicked Megacity Alleys, Downtown Helipad Rooftops, and Mobil Ave & Abandoned Subway Station) feature Matrix-only enemies, hazards, weapons (Tiers 1–5 from Dojo Bo Staffs to Dual Berettas & Helicopter Vulcan Miniguns), and 4 tiers of Matrix Trenchcoat/Agent armor.',
      'Bullet-Time Reflexes & 1-per-Game "The One" Ascension: Red Pill Awakened tributes gain +2.0 Matrix combat, ranged gunfire evasion, and a once-per-game Bullet-Time death-save. Under high System Threat (or when surviving an Agent’s lethal blow), one tribute per game can ascend as The One (+3.5 Matrix combat, mid-air bullet stopping, immune to Agent overwrite, permanent Smith code deletion, and Machine-Sense even in Zion).',
      'System Threat (0–100%) & Escalating Agent Smith Virus: Below 45% threat, System Agents temporarily possess Blue Pills. At 45%+, unplugged Agent Smith clones persist, code-jump hosts on death, and can even hijack a body OUT through a hardline into Real-World Zion! At 80%+, up to 3 Smith vessels hunt simultaneously.',
      'The 5th Location — Real-World Zion Docklands (Jack-Out Mechanic): Red Pills can answer ringing hardline payphones to jack OUT into Zion! Their Matrix loadout is saved and swapped for Zion-exclusive hardware (Bulkhead Wrenches, Plasma Torches, Zion Lightning Rifles, APU Twin 30mm Autocannons & APU Armored Exosuits). Bullet-Time and Kung Fu do NOT work in Zion — tributes rely on raw grit, Hovercraft Galley gruel, Med-Bay healing (which carries back into the Matrix!), and Construct Training Chairs.',
      'Operator Sabotage, Plug-Pulling & Hovercraft EMP: From Zion’s Operator console, tributes can sabotage Matrix rivals (cutting hardlines, inflicting neural-feedback code spikes, or ruthlessly "Pulling the Plug" for an instant neural kill inside the Matrix!), upload weapons/Kung Fu to Matrix allies, defend against real-world Machine Sentinel breaches, or fire a Hovercraft EMP Blast that destroys Sentinels AND purges Agent Smith clones inside the Matrix.',
      'Iconic Matrix Encounters & Cypher’s Betrayal: Visit the Oracle’s Apartment (Prophecy Cookie foresight), rescue the Keymaker’s 1-use Backdoor Key, attempt the Rooftop Jump Program, dodge the Mobil Ave Trainman, or watch demoralized Red Pills cut Cypher’s Steakhouse Deal with Agent Smith to betray an ally.',
    ],
  },
  springfield: {
    systemTitle: 'Sector 7G Meltdown, Sideshow Bob, Town Landmarks & Treehouse of Horror',
    summary:
      'Homer’s overheating Sector 7G console drives radioactive fallout while Sideshow Bob lays rake-traps, tributes raid iconic Springfield stops, and rare Treehouse of Horror night twists strike.',
    mechanics: [
      'Sector 7G Meltdown Meter (0–100%) climbs each phase; tributes at the Nuclear Power Plant can hit Emergency Vent (lowering risk for sponsor funds & a good deed) or Sabotage Sector 7G. Reaching 100% triggers a Fallout Surge across the Plant and Lake (Nuclear Hazmat Suits shield wearers!).',
      'Four Location-Tied Mutations: Three Eyes (anti-ambush & +1.0 combat), Radioactive Glow (-stealth, toxic melee strikes, +1.5 combat), Blinky Gills (Lake Springfield sludge/water immunity), and Tomacco Frenzy (+2.2 aggressive surge with morale drain).',
      'Sideshow Bob stalks Springfield planting garden-rake traps (comedic head-bonk stun & morale drop) and marking high-INT or good tributes with a Vendetta (+ambush risk) until outsmarted or driven off.',
      'Iconic Springfield Stops: Moe’s Tavern (Flaming Moe elixir & bar brawls), Kwik-E-Mart (All-Syrup Super Squishees vs. risky expired roller-grill hot dogs), Flanders’ Bomb Shelter (kindness heal vs. ration raid), Mr. Burns & Smithers’ bribes/hounds, Springfield Gorge daredevil skateboard jumps, and Professor Frink’s unstable gadgets.',
      'Unique Relics & Night Twists: Stealing Jebediah Springfield’s Bronze Head grants huge sponsor appeal while drawing rival mobs; the Cursed Krusty Doll ("Evil" switch) drains sanity until flipped to "Good" or planted on a rival; rare Treehouse of Horror nights unleash Kang & Kodos UFO scans and Devil Flanders’ Donut Deals.',
    ],
  },
  shreks_swamp: {
    systemTitle: 'Ogre Rage, Fairy Godmother Potions, Rumpel Contracts & Sidekicks',
    summary:
      'Trespassing builds Shrek’s Ogre Rage while Fairy Godmother potions, Rumpelstiltskin’s Fine Print contracts, Lord Farquaad bounties, and iconic fairytale sidekicks turn every phase into fairy-tale chaos.',
    mechanics: [
      'Shrek patrols the Swamp and builds Ogre Rage (0–100%) as tributes trespass—culminating in bone-rattling evictions unless calmed with Donkey’s Waffles & Onion Stew.',
      'Fairytale Sidekicks rally to lucky tributes: Donkey boosts sanity and charms the Castle Dragon, Puss in Boots triggers pre-combat "Cute Eyes" disarms, Gingy shares gumdrop rations, Three Blind Mice scout stashes, and rare Dronkey Pups breathe fire.',
      'Fairy Godmother’s Potion Factory yields Happily Ever After Potions (+2.0 Combat), Love Potion No. 9 (instant mid-encounter truce), and Frog Hex Vials (-2.0 enemy debuff).',
      'Desperate tributes can sign Rumpelstiltskin’s Contract for instant healing or top knight gear—at the cost of a delayed Fine Print curse (drained funds, paranoia, or Lord Farquaad’s Royal Bounty).',
      'Duloc Jousting Gauntlets award Tier 3–4 knight gear including fire-proof Dragon-Scale Knight Armor, while Magic Mirrors grant ambush deflection and Poison Apple Tavern thugs lurk in the shadows.',
    ],
  },
  cyberpunk_city: {
    systemTitle: 'Black-Market Cyberware & Cyberpsychosis',
    summary:
      'Installing illicit chrome boosts lethal combat efficiency—at the mounting cost of sanity and impulse control.',
    mechanics: [
      'Tributes salvage and install Mantis Blades, Sandevistan reflex boosters, and armored subdermal chrome for major combat bonuses.',
      'Stacking too many cyberware implants triggers Cyberpsychosis sanity checks, driving tributes toward berserk attacks or betrayals.',
    ],
  },
  machine_wasteland: {
    systemTitle: 'Infiltrator Terminators & Skynet Hunter-Killers',
    summary:
      'Concealed cybernetic infiltrators walk among the human tributes while aerial Hunter-Killer patrols sweep the ruins.',
    mechanics: [
      'Hidden cybernetic infiltrators start disguised in the roster, boasting superior durability and lethal close-quarters power.',
      'EMP traps and plasma weaponry are essential to bring down hardened machine units.',
    ],
  },
  zombie_apocalypse: {
    systemTitle: 'Progressive Zombie Bite Infection & Reanimation',
    summary:
      'Undead bites don’t always kill instantly—infected survivors deteriorate across phases and can turn on allies.',
    mechanics: [
      'Tributes bitten by walkers enter a multi-stage infection track that progressively weakens them unless cured or ended early.',
      'Tributes who die from bites or undead attacks reanimate as fresh walkers, intensifying horde pressure in their sector.',
    ],
  },
  orbital_station: {
    systemTitle: 'Big Chap, Facehuggers, Ash (Order 937) & Auto-Destruct',
    summary:
      'Claustrophobic 1979 single-predator horror aboard the USCSS Nostromo: one near-unkillable Xenomorph Drone stalks the vents while synthetic Science Officer Ash enforces Special Order 937.',
    mechanics: [
      'Big Chap (The Drone Xenomorph) stalks the Air-Shaft Ducts and kills isolated tributes. Shooting or stabbing it splashes Molecular Acid Blood that burns attackers and can eat through hull decks (dropping Sector O₂).',
      'Conventional weapons only stagger Big Chap—Improvised Incinerator Flamethrowers drive it back into the vents, and killing it requires luring it into an Airlock Blowout or the Narcissus ejection finale.',
      'Facehugger latches in the Cargo Hold or Medbay start a ticking Chestburster countdown—only an INT 3+ Medbay Autodoc surgery saves the host before it bursts.',
      'Ash (Synthetic Saboteur) enforces Special Order 937 by locking bulkheads and venting decks, until exposed & decapitated at the Command Bridge. INT 2+ tributes can repair breached hull O₂.',
      'Late game (or via INT 3+ at MU/TH/UR 6000), a 10-Minute Auto-Destruct sequence arms—forcing a desperate race to the Narcissus Escape Shuttle. Jonesy the ship’s cat warns lucky carriers of vent ambushes.',
    ],
  },
  hadleys_hope: {
    systemTitle: 'Warrior Swarms, Hive Cocooning, Sentry Turrets, Power Loader & Queen Boss',
    summary:
      'High-octane 1986 Colonial Marine siege on LV-426: hold welded blast doors with M41A Pulse Rifles and automated UA 571-C Sentry Guns, rescue cocooned allies from the Hive, and survive the Xenomorph Queen before the 40-Megaton Reactor blows.',
    mechanics: [
      'Escalating waves of Xenomorph Warriors assault the colony—and often drag downed tributes into the Atmosphere Processor Hive to be cocooned, giving allies a rescue window before a Chestburster spawns another Warrior.',
      'Deploy UA 571-C Automated Sentry Guns to lock down sectors and mow down Warriors until ammo hits 0%, weld blast doors shut to fortify sectors, and carry Motion Trackers for early ambush saves.',
      'Firing heavy Pulse Rifles or Smartguns inside the Atmosphere Processor Hive ruptures the cooling core—pushing Core Instability toward a ticking 40-Megaton Reactor Meltdown countdown!',
      'The Apex Xenomorph Queen guards the Hive before storming Operations and the Landing Pad. Pilot the rare Caterpillar P-5000 Power Loader exo-suit to duel her head-on.',
      'Bishop (loyal synthetic) brings Medlab intel and remotely pilots the UD-4L Cheyenne Dropship for extraction escapes, while Weyland-Yutani exec Carter Burke sabotages doors with loose Facehuggers.',
    ],
  },
  predator_jungle: {
    systemTitle: 'Cloaked Jungle Hunter, Thermal Vision, Mud Camo, Honor Code & Mini-Nuke',
    summary:
      '1987 Val Verde guerrilla hunt: evade a cloaked Yautja apex hunter tracking your Heat Signature through the canopy, coat yourself in cold riverbank mud to vanish from infrared, rig deadfall traps, and sprint to the Extraction Chopper before its wrist-gauntlet mini-nuke detonates.',
    mechanics: [
      'The Yautja Jungle Hunter stalks active sectors under Active Optical Camouflage, using Thermal Infrared to lock onto heavily armed or high-kill tributes with soaring Heat Signatures.',
      'Strict Yautja Honor Code: the Hunter refuses to kill unarmed, injured, or downed tributes—sparing unworthy prey to stalk the deadliest warriors instead.',
      'Coat yourself in Cold Riverbank Mud at the Waterfall Gorge to become invisible to thermal vision and dodge lethal ambushes—unless monsoon rain washes the clay away.',
      'Wounding the Hunter leaks glowing fluorescent green blood (exposing its cloak) and lets cunning tributes rig guerrilla log-deadfall & spike traps; below 42% HP it drops its Bio-Mask and Plasmacaster for an honorable unmasked hand-to-hand duel.',
      'When mortally defeated, the Hunter laughs and arms its Wrist-Gauntlet Mini-Nuke countdown—triggering a frantic scramble out of the blast zone or onto the “Get to the Choppa!” LZ Extraction.',
    ],
  },
  avp_pyramid: {
    systemTitle: 'Shifting Obsidian Pyramid, 3 Youngblood Predators, Grid, Chained Queen & 3-Way War',
    summary:
      '2004 Bouvet Island blooding ritual beneath Antarctic ice: navigate a shifting stone pyramid while three Youngblood Predators (Scar, Celtic, Chopper) race for Plasmacasters, battle the net-scarred alpha Xenomorph Grid and an Unchained Queen, and forge uneasy “Enemy of My Enemy” truces.',
    mechanics: [
      'Every 2–3 phases, the Pyramid’s obsidian walls grind and realign—forcing relocations, separating allies, or briefly sealing tributes inside subterranean chambers.',
      'Youngblood Predators Scar, Celtic, and Chopper race to reclaim their three Plasmacasters from the Sacrificial Chamber Sarcophagus; tributes who steal a Plasmacaster gain devastating firepower but draw relentless Yautja aggro.',
      'True 3-Way Faction War: scarred alpha Warrior Grid actively hunts Predators alongside Pyramid Warriors while the Predators hunt both Xenomorphs and armed humans—leading to chaotic three-way collisions.',
      'An honorable survivor who slays a Xenomorph beside a Youngblood can earn the acid-etched Blooded Mark, forging an “Enemy of My Enemy” alliance with Acid-Proof Xenomorph Head-Shields & Tail-Spears (and potential Elder Yautja Honor if the Queen falls).',
      'Late in the hunt, the Chained Xenomorph Queen tears free and surges up to the Frozen Whaling Station Surface while a Yautja Wrist-Bomb threatens to implode the entire Pyramid.',
    ],
  },
  dune_arrakis: {
    systemTitle: 'Spice Melange, Holtzman Shields, The Voice & Shai-Hulud',
    summary:
      'Survival on Arrakis demands Fremen water discipline, Spice mastery, and careful tactics around personal shields and 400-meter Sandworms.',
    mechanics: [
      'Fremen Stillsuits and Fedaykin Combat Stillsuits automatically conserve moisture against Arrakis’s brutal dehydration; kills can also reclaim Water Rings.',
      'Holtzman Personal Shields deflect fast ranged fire (requiring slow-blade melee), aggressively attract Shai-Hulud in open sand, and trigger a catastrophic subatomic detonation if struck by an Imperial Lasgun.',
      'Harvesting Spice Melange builds blue-within-blue combat prescience and fatal-blow evasion—but high-Spice tributes suffer withdrawal tremors if starved of Melange.',
      'At Sietch Tabr Caverns, high-Spice tributes may attempt the lethal Water of Life trial to ascend as Lisan al-Gaib (unlocking Golden Path prescience, The Voice, and Worm-Riding mastery).',
      'Fremen Maker Hooks let tributes mount and ride Shai-Hulud straight into rival sectors, while planted Thumpers summon Sandworms onto enemy camps.',
    ],
  },
  fallout_wasteland: {
    systemTitle: 'RADs & Ghoulification, Fusion-Core Power Armor, Active V.A.T.S., Chems & Caravans',
    summary:
      'Sector-driven radiation risks Ghoul mutation or Feral frenzy while survivors scavenge Fusion Cores for Power Armor, fire Pip-Boy V.A.T.S. crits, trade Bottlecaps with roaming Caravans, and dodge Brotherhood patrols and Deathclaws.',
    mechanics: [
      'RADs build fastest in the Megaton Crater & Springvale Ruins and during Emerald Rad-Storms—crossing 85+ RADs can mutate a tribute into a rad-immune Resilient Ghoul, drive them into alliance-breaking Feral frenzy, or trigger lethal radiation sickness.',
      'T-51b and Enclave X-01 Power Armor sync with Fusion Core charges that shield against RADs and absorb lethal hits, but drain over time until refueled.',
      'Calibrated Pip-Boy 3000 units recharge V.A.T.S. Action Points (accelerated by Nuka-Cola Quantum or an ED-E Eyebot companion) to unleash narrated 95% critical strikes in combat.',
      'Scavenged chems (Stimpaks, Rad-X, RadAway, Jet, Psycho, Buffout), Stealth Boys, Vault-Tec Bobblehead perks (including Mysterious Stranger & Bloody Mess), and rare Fat Man Mini-Nukes reshape every firefight.',
      'A roaming Wasteland Caravan trades gear for scavenged Bottlecaps, while Brotherhood of Steel Paladins (hostile to Ghouls) and an Alpha Deathclaw / Super Mutant Behemoth prowl the map.',
    ],
  },
  the_backrooms: {
    systemTitle: '4 Liminal Levels, Lights-Out Blackouts, 4 Fightable Entities, Wretches & Frontrooms Exit',
    summary:
      'Every sector behaves like its own Backrooms level while rotating M.E.G. Caches, 4 fightable Entities (Howler, Smilers, Partygoers & Skin-Stealer), Lights-Out Total Blackouts, Sub-Level detours (Level ! & The Hub), the Wretched Cycle, and the Level 3999 Frontrooms Exit reshape survival.',
    mechanics: [
      '4 Distinct Level Rules: Level 0’s 60Hz fluorescent hum erodes sanity without Almond Water; Level 2’s blistering pipes drain water faster while hiding Firesalt & industrial weapons; Level Fun lures tributes with cheerful “=)” notes and Royal Rations; Level 37 Poolrooms serves as a serene Sanity Sanctuary.',
      '4 Fightable Tracked Entities & Lights-Out Blackouts: Battle, repel, or slay the Wire-Frame Howler, Blackout Smiler Swarm, Level Fun Partygoer Pack, and disguised Skin-Stealer Mimic using Tactical Flashlights, Signal Flares, Almond Water, and Firesalt Clusters. Facility-Wide Lights-Out Blackouts replace outdoor Blood Moons.',
      'Wretched Cycle, Partygoer Conversions & Fake Bottles: Unchecked insanity drags tributes into the feral Wretched Cycle (curable with Almond Water, Poolrooms rest, or Royal Rations), Partygoers can convert captives into grinning hosts, and stray bottles may turn out to be Cashew Water or caustic Liquid Pain.',
      'Sub-Level Detours & Frontrooms Escape: Noclip glitches can drop tributes into Level ! (“Run For Your Life!”) for high-tier M.E.G. loot or The Hub (M.E.G. Base Alpha) for healing and Level Keys—collecting 3 Level Keys unlocks the glowing Level 3999 Frontrooms Exit Door back to reality!',
    ],
  },
  zelda_hyrule: {
    systemTitle: 'Master Sword Trial, Shrines, Runes, Guardians & Blood Moon',
    summary:
      'Pull the unique Master Sword from the Lost Woods pedestal, clear Sheikah Shrines for 4 mechanically distinct Champion Blessings & Sheikah Slate Runes, trade Rupees with Beedle, collect Korok Seeds for Hestu, and survive Blood Moon Guardians, Lynels, Yiga assassins, and Calamity Gloom.',
    mechanics: [
      'Master Sword Pedestal Trial: The unique Blade of Evil’s Bane waits in the Korok Lost Woods—tributes must pass a Heart Container / vitality trial to draw it, unlocking radiant Sword Beams at full vitality and massive bonus power against Guardians, Lynels, and Calamity Gloom.',
      '4 Distinct Champion Blessings & Slate Runes: Mipha’s Grace revives and cures all wounds (with recharge cooldown), Daruk’s Protection grants 3 parry/deflect barrier charges, Urbosa’s Fury unleashes pre-combat lightning domes, and Revali’s Gale enables updraft escapes or aerial bow crits; Shrines also grant Stasis+, Remote Bombs, or Magnesis runes.',
      'Real Blood Moons & Roaming Threats: Crimson Blood Moons respawn and enrage the roaming Guardian Stalker (whose laser can be Perfect Parried for Ancient Arrows!) and White-Maned Lynel (drops Savage Lynel Crusher), while boosting camp cooking into Critical Hearty Meals.',
      'Fairies, Korok Seeds, Sky Dragons, Beedle & Calamity Gloom: Collect Rupees to buy Fairies-in-a-Bottle, Ancient Arrows, and Gloom-purging Sundelion Elixirs from Beedle, gather 3 Korok Seeds for Hestu’s Maraca Dance upgrades, and harvest glowing Dragon Scales from Dinraal, Naydra, or Farosh.',
    ],
  },
  monster_tamer: {
    systemTitle: '108 Dark Monsters, Sequential 6-Slot Combat, Capture Orbs, Type-Themed Gyms & Rare Poachers',
    summary:
      'A darkly twisted monster-tamer wilderness: tributes bond with a starter chosen from 108 original dark monsters across 12 elemental themes (including single-form standalone commons, dual-types, 2/3-stage evolutions, and 12 conditional Legendaries), fight monster-by-monster until their last beast falls, challenge 12 type-themed Blood-Pit Gym Leaders plus the ultra-rare 6-monster Silent Champion Crimson, and fend off rare Syndicate Rocketeers.',
    mechanics: [
      'Sequential Monster-by-Monster Combat (1v1, 2v1/3v1, Gyms & Rocketeers): Tributes carry up to 6 monsters deployed one at a time (in outnumbered 2v1/3v1 clashes, each tribute fields one active monster simultaneously). Every downed monster gets its own element-specific defeat message and its trainer releases their next non-downed monster—tributes, Gym Leaders, and Rocketeers are ONLY defeated/killed after their last standing monster falls.',
      '108 Species, 12 Elemental Themes & Unique Attack Messaging: Every element (Pyroclast, Abyssal, Volt-Wraith, Blight, Ironclad, Ossuary, Frostbite, Verdant, Umbral, Astral, Sanguine, Tempest) has unique attack-type kill, downing, and wounding messages. Monsters level up (Lv. 1–20), learn Elemental/Shared/Signature moves, and evolve across 1-, 2-, or 3-stage lines; knocked-out monsters revive in their orbs at Night’s end.',
      'Wild Encounters, Rarer No-Legendary Rocketeers & Type-Themed Gyms: Wild captures consume Iron Snare, Dread-Lock, or Apex Vault Orbs. Syndicate Rocketeers appear rarely and never carry Legendaries (looted directly without orbs). 12 type-themed Blood-Pit Gym Leaders (3–5 monsters matching their specialty element, with a small Legendary chance) guard the sectors—while the ultra-rare Silent Champion Crimson fields 6 varied-type monsters with high Legendary odds!',
      'No Safe Blackouts, Corpse Looting & Loyalty/Mutagen: When a tribute’s final monster falls, the victorious beast slaughters the tamer too. Victors loot slain tamers’ belts without needing orbs (keeping the 6 strongest). Illicit Shadow Mutagen spikes power at the cost of Loyalty—and disloyal beasts can disobey or mutiny!',
    ],
  },
  living_leviathan: {
    systemTitle: 'Violence-Driven Immune Alert, Live Body Cycle, 4 Organ Sectors, Parasite Bosses & Blowhole Ejection',
    summary:
      'Swallowed whole inside a living abyssal titan: combat spikes Immune Alert and draws fightable Macrophage Swarms, internal biological weather replaces outdoor skies, the titan dives, breaches, and contracts across 4 distinct organs, and bold survivors can trigger a Titanic Gag Reflex to eject into the open ocean.',
    mechanics: [
      'Violence-Driven Immune Alert & Cleansing Counterplay: Kills, blasts, and nerve sabotage spike Immune Alert while quiet phases cool it down. Macrophages actively hunt Antibody-Marked targets in real combat/evasion clashes—cleanse marks with an Alkaline Mucus-Weave Cloak, Swallowed Galleon Reef seawater rinses, or splash Antibody-Scent Phials onto rivals!',
      'Live Leviathan Body Cycle & Internal Biological Weather: Replaces outdoor weather & Blood Moons with Mucus Drips, Bio-Electric Neural Surges, Immune Fever Spikes, Gastric Vapor Fog, and Abyssal Feeding Frenzies. Watch the Live Arena Map as the titan shifts between Cruising, Deep-Sea Dive (acid surge), Surface Breach (fresh shipwreck salvage + escape window), and Peristalsis Contractions (shoving survivors deeper toward the stomach).',
      '4 Mechanically Distinct Organ Sectors & Roaming Parasites: Salvage Black-Powder Kegs, Shipwreck Rafts, and rations on the acid-safe Galleon Reef; brave 200 mph tidal lung gales in the Cathedral Ribcage; stimulate nerve clusters in the Synapse Plains to trigger reflex spasms or supercharge Bio-Electric Synapse Lashes; and dive into the Gastric Acid Abyss for sunken Tier-4 loot while fighting Acid Burn, Parasitic Lamprey Broods, and the roaming Abyssal Tapeworm mini-boss.',
      'Alternate Win — Trigger the Gag Reflex / Blowhole Ejection: Sabotage nerve clusters in the Synapse Plains or detonate Black-Powder Kegs in the Ribcage/Gullet to drive Gag Reflex Progress to 4/4 (or blast during a Surface Breach) and rocket out the blowhole into the open ocean as Escaped Victors!',
    ],
  },
  camelot: {
    systemTitle: 'Chivalry & Honor Code, Unique Excalibur, Holy Grail Quest, Grand Jousts & Arthurian Bosses',
    summary:
      'An Arthurian fantasy arena governed by Chivalry and Honor: pull the one-of-a-kind Excalibur from the Stone or Lady of the Lake, seek the Holy Grail, tilt for Royal Warhorses at the Grand Jousting Lists, face the Green Knight’s Beheading Game & the Great Questing Beast, or fall to Oathbreaker status under Morgana le Fay’s dark sorcery.',
    mechanics: [
      'Chivalry & Honor Code (Knights vs. Oathbreakers): Honorable deeds (Round Table oaths, tending wounded allies, passing the Green Knight’s trial, winning fair Jousts, slaying Oathbreakers) crown tributes Knights of the Round Table (+0.9 combat, Royal Favor, Grail & Excalibur worthiness). Betraying allies or accepting Morgana’s dark bargains brands tributes Oathbreakers—barring them from the Grail while unlocking dark sorcery & Mordred’s Cursed Flail.',
      'One-of-a-Kind Excalibur & Scabbard + Quest for the Holy Grail: Excalibur never drops as common loot—only one worthy survivor may draw it from the Round Table anvil or receive it from the Lady of the Lake, then pair it with Excalibur’s Scabbard at Avalon for a lethal-blow ward. Prophetic Merlin Ravens guide honorable tributes across Enchanted Sherwood & Avalon to the Holy Grail (full cure + miraculous death-save, or optional Grail Ascension Victory!).',
      '4 Distinct Arthurian Sectors & Grand Tournament Jousts: Swear oaths & try the Sword in the Stone at the Round Table Courtyard; seek Merlin’s Prophecies or Robin Hood-style Outlaw Ambush Taxes in Enchanted Sherwood; tilt in daytime Grand Tournament Jousts on the Jousting Lists for Royal Warhorses (+1.0 / +1.4 field combat) and Round-Table Full Plate; and bathe in Avalon’s Healing Mists (while Oathbreakers face spectral undertows).',
      'Roaming Bosses & Dark Sorcery: Track The Green Knight (Beheading Game awarding the Green Girdle death-save), The Great Questing Beast (slayers earn Champion of the Hunt + feast meat), Morgana le Fay (Dark Bargains & Nightshade Hexes), and Mordred’s Black Knight (actively stalking Excalibur’s wielder) live on the Arena Map!',
    ],
  },
  ancient_egypt: {
    systemTitle: 'Pharaoh’s Curse, Egyptian Pantheon Blessings, Sphinx Riddle, Weighing of the Heart & Nile Seasons',
    summary:
      'A blazing Bronze-Age arena of gilded tombs and living gods: raid sarcophagi while warding off the Pharaoh’s Curse, earn divine patronage from Ra, Anubis, Isis, or Set, solve the Great Sphinx’s riddle, survive Anubis’s Weighing of the Heart and Ammit the Devourer, battle the Awakened Mummy-Lord for the one-of-a-kind Solar Crook & Flail, and ride out cyclic Nile floods and desert plagues.',
    mechanics: [
      'Tomb Raiding & Pharaoh’s Curse: Plundering gilded sarcophagi across the Step-Pyramid Plaza, Oasis Grove, and Valley of Dunes yields Bronze-Age weapons, Anubis Obsidian Plate, and Royal Regalia—but afflicts raiders with the escalating Pharaoh’s Curse (−0.8 to −1.6 combat, fever & dread) unless warded by a crafted Ankh Sun-Mantle or cleansed in the Sacred Nile Reed-Delta.',
      'Egyptian Pantheon Blessings: Shrines bestow patronage from Ra (+1.1 daytime combat & heat resistance), Anubis (+0.9 night combat, Curse ward & ambush keenness), Isis (Curse ward + one-time Ankh of Rebirth fatal-blow save), or Set (+1.5 sandstorm/Blood Moon ferocity at the cost of sanity strain).',
      'Great Sphinx Riddle, Weighing of the Heart & Roaming Bosses: High-INT tributes can solve the Great Sphinx’s Riddle for royal regalia, Chariot relics, or Anubis Obsidian Plate—wrong answers trigger crushing sandstone punishment. At night, Anubis weighs each tribute’s heart against Ma’at’s Feather: light hearts earn Ma’at’s Favor, while bloodstained Heavy-Hearted raiders summon Ammit the Devourer! Once tombs are disturbed, the Awakened Pharaoh Mummy-Lord stalks raiders guarding the strictly unique Solar Crook & Flail of Ra.',
      'Cyclic Nile Seasons, War-Chariots & Optional Living Pharaoh Ascension: The arena cycles live between Akhet (Nile Inundation: rich oasis/delta water & food), Peret (Solar Zenith: blistering heat & Ra’s radiance), and Shemu (Season of Plagues: locust swarms, crimson Nile waters & dark sandstorms). Repairable Pharaoh War-Chariots in the Valley of Dunes grant +1.2 field combat and a one-time breakout save, and turning on Living Pharaoh Ascension lets a purified, Ma’at-favored holder of 3 Royal Regalia ascend atop the Step-Pyramid to win!',
    ],
  },
  biodome: {
    systemTitle: 'Hull Integrity, Bulkhead Lockdowns, Trench Conductivity & Emergency Dive-Pod',
    summary:
      'Deep beneath the ocean floor, pressurized glass walkways creak under mounting depth pressure while live electrical conduits supercharge combat and critical hull breaches unlock an Emergency Surface Dive-Pod.',
    mechanics: [
      'Hull Integrity % & Bulkhead Lockdowns: Structural integrity steadily erodes across phases on the Live Arena Map; emergency Bulkhead Lockdowns seal outer chambers, and at <= 30% integrity one outer sector permanently floods.',
      'Emergency Surface Dive-Pod (<= 25% Hull Integrity): When hull pressure hits critical, a titanium Emergency Dive-Pod unlocks in the Central Airlock—triggering high-stakes multi-team Dive-Pod Standoffs at <= 22% hull for fortified shelter, rations, and +1.5 combat.',
      'Flooded-Trench Conductivity & Subsea Arsenal: INT 2+ tributes rig Shock-Coils (+1 vs armored foes) that surge (+0.8) in the standing water of the Flooded Trench alongside Arc Batons, Taser Tridents, and Pressurized Harpoons.',
    ],
  },
  sinking_ocean_liner: {
    systemTitle: 'Progressive Flooding, Davit Lifeboats, Watertight Bulkheads & Marconi Wireless',
    summary:
      'An Edwardian luxury liner slowly goes down by the bow in the freezing North Atlantic—flooding deck by deck while survivors contest 3 seaworthy lifeboats, crank watertight bulkhead valves, and tap out Marconi SOS broadcasts.',
    mechanics: [
      'Rising Waterline & Ship-List Milestones: Lower compartments submerge progressively (Boiler Rooms → Promenade → Grand Ballroom) past 15° List, 30° List, and Final Stern Rise, tracked live on the Arena Map.',
      'Limited Davit Lifeboats & Watertight Bulkheads: Once waterline reaches 42%, survivors contest 3 remaining Lifeboats for fortified windbreak shelter (+1.0 defense, rations, warmth). INT/STR 2+ tributes crank Watertight Bulkhead valves to slow flooding (−5%) or seal rivals below—though trapped survivors can force overhead service hatches (STR/DEX) or be freed by allies overriding the bulkhead lever!',
      'Marconi Wireless Distress Room & Bridge Flares: While dynamos stay live (< 75% waterline), INT 2+ tributes broadcast CQD/SOS calls for Coast Guard supply drops and thermal rival sweeps; Bridge Flare Pistols expose hidden foes and Cork Lifejackets cushion cold plunges.',
    ],
  },
  microscopic_petri: {
    systemTitle: 'Micro-Scale Cellular Division & Antibiotic Sweeps',
    summary:
      'Shrunken tributes navigate agar plains alongside giant microbes, bacteriophages, and sudden lab pipette drops.',
    mechanics: [
      'Microbial blooms alter sector safety dynamically while sudden antibiotic sweeps sterilize entire zones.',
    ],
  },
  moor: {
    systemTitle: 'Will-o’-the-Wisp Lures, Tolling Mausoleum Bell & Crypt Raiding',
    summary:
      'Haunted fog, deceptive marsh lights, and the Iron Mausoleum’s tolling bell test every tribute’s sanity across the overgrown barrows.',
    mechanics: [
      'Will-o’-the-Wisp Lures (Night / Fog): Eerie marsh lights drift over the Cursed Witch-Stone Circle and Sunken Catacombs—desperate or low-INT tributes risk sunken pit sprains or ambushes, while sharp minds (INT 2+) or Warding Iron Charm bearers see past the trick and uncover hidden crypt stashes.',
      'Tolling Iron Mausoleum Bell: After dark, the rusted bell echoes across one outer sector (tracked on the Live Arena Map), rattling unwarded nerves and hardening survivors who endure multiple haunted nights into new traits.',
      'Crypt Raiding & Warding Iron Charms: Tributes in the Iron Mausoleum or Barrow Fields can pry open sealed sarcophagi for rare gothic arms and Wrought-Iron Crypt Plate (Tier 4), while Warding Iron Charms calm shaken allies and blunt Rolling Barrow Fog and Phantom Bell Echoes.',
    ],
  },
  abandoned_subway: {
    systemTitle: 'Tunnel Blackouts, Ghost Express & Live 600-Volt Third Rail',
    summary:
      'Flickering subterranean lighting, a roaring driverless express train, and energized 600V tracks turn the derelict metro into a claustrophobic trap.',
    mechanics: [
      'Emergency Lighting vs. Tunnel Blackout: Phases shift between flickering station lamps and pitch-black Tunnel Blackouts (common at Night), creating deadly dark-tunnel ambush openings unless mitigated by Rail Flares or Transit Insulator Kits.',
      'Ghost Express Train (Live Arena Map): A runaway driverless metro car periodically screams down the Express Tracks or Derailment Tunnels—forcing DEX dives into maintenance alcoves and enabling brutal pre-combat rail shoves.',
      '600-Volt Third Rail & Conductor Cabs: High-INT tributes (INT 2+) and Insulator Kit holders can throw trackside junction switches to energize or kill the live third rail on the Express Tracks, while Conductor Cabs yield emergency rations, rail flares, and transit maps.',
    ],
  },
  abandoned_waterpark: {
    systemTitle: 'Backup Generator Surges, Captain-Shark Bot, Security CCTV Hub & Prize Arcade',
    summary:
      'Daytime scavenging through sun-bleached slides, cracked CCTV security booths, and prize arcades gives way to surging backup generators and nocturnal stalking by Captain-Shark Bot.',
    mechanics: [
      'Day vs. Night Generator Rhythm & Adjacent Patrol: Power rarely surges in daylight, but Nightfall fires up backup generators and sends Captain-Shark Bot patrolling adjacent sectors on the Live Arena Map.',
      'Security Booth Camera Hub & Remote Calliope Lure: INT 2+ or Pier Electrician Kit holders can wake the CCTV monitors to track Captain-Shark’s patrol, strip camouflage from rivals in other sectors, gain +1.1 tactical combat intel, and trip remote calliope/arcade speakers to lure Captain-Shark straight into a rival’s sector!',
      'Arcade Prize Redemption, Power Sabotage & Slide Escapes: Redeeming 4 Arcade Tokens dispenses survival gear, Pier Electrician Kits, or Ticket-Prize Harpoons (at the risk of jackpot bells drawing Captain-Shark), while dry fiberglass chutes grant a one-time wave-pool escape.',
    ],
  },
  fnaf_pizzeria: {
    systemTitle: 'Night-Shift Power Reserve, Roaming Animatronics, Springlock Suits & Ventilation Crawlspaces',
    summary:
      'Daytime pizzeria scavenging gives way at midnight to a 100% Night-Shift Power Reserve, patrolling haunted animatronics (Freddy, Bonnie, Chica, Foxy & The Puppet), salvageable Springlock Suits, Security Office CCTV/blast doors, and stealth Ventilation Crawlspaces.',
    mechanics: [
      'Night-Shift Power Reserve (0–100%) & Security Office: Every Night begins at 100% reserve power. Using CCTV monitors or slamming the steel Security Doors blocks animatronics and rival attackers while draining power—hitting 0% triggers a Pitch-Black Power Outage and Freddy’s Toreador Ambush!',
      'Five Roaming Animatronics & The Music Box: Active at Night (dormant/glitching by Day), Bonnie & Chica patrol hallways and kitchens, Freddy hunts low-power sectors, Foxy launches Pirate’s Cove corridor sprints if unmonitored on CCTV, and The Puppet awakens if the Prize Corner Music Box unwinds—slipping straight past locked steel doors!',
      'Springlock Suits, Vent Crawlspaces & 6:00 AM Shift Chime: Salvaged Springlock Suits from Parts & Service grant high armor and disguise wearers from animatronics, but heavy blunt hits, hard sprints, or sprinkler water risk catastrophic Springlock Failure. Tight Air Vents allow stealth escapes (risking a Mangle ambush), while surviving to 6:00 AM resets animatronics to Day Mode and eases insanity.',
    ],
  },
  alcatraz_prison: {
    systemTitle: 'Escape the Rock Breakouts, Cellblock Control, Yard Time & Lights-Out',
    summary:
      'Daytime Yard Time drives contraband smuggling, Cellblock Control, and Escape Raft assembly, while Nighttime Lights-Out triggers outdoor Watchtower Searchlights, Cellblock Lockdowns, Riot Squads, and daring San Francisco Bay breakouts.',
    mechanics: [
      'Escape the Rock Breakouts (Configurable): Assembling 3/3 Raincoat Escape Raft parts lets an inmate or raft crew attempt a rare (~25% of games) bay breakout past freezing currents and Coast Guard searchlights—configurable as No Breakouts, Breakouts Activated (escaped inmates become additional Victors while the game continues), or First Breakout Ends Game.',
      'Watchtower Searchlights, Sabotage & Lights-Out Lockdowns: Outdoor searchlights sweep Rec Yard & Bay Cliffs at Night/Storms (blunted by Ballistic Vests, Bay Fog, or Escape Rafts), while INT 3+ or Contraband Lockpick holders can sabotage the spotlight breakers to black out searchlights for the night (+12% breakout odds)!',
      'Cellblock Control & Yard Time Contraband: Dominant inmates or crews lock down Main Cellhouse or Cellblock D tiers for +0.9 combat & contraband rations, while Yard Time fuels lockpick Guard Locker raids and prison-yard trades.',
    ],
  },
  tropical_island: {
    systemTitle: 'Tidal Reef Cycles, Castaway Shelter & Monsoon Squalls',
    summary:
      'Shifting tides expose coral caches at low tide and flood coastal coves during sudden tropical cyclones.',
    mechanics: [
      'Changing tide states alter foraging, coastal ambush cover, and reef hazards across the island’s shores.',
      'Castaway shelter building and fresh coconut/rainwater catches help survivors endure fierce monsoon squalls.',
    ],
  },
  wizard_school: {
    systemTitle: 'House Sorting & Arcane Spellcraft Duels',
    summary:
      'Tributes are sorted into rival magical Houses based on morality, courage, and charisma, unlocking house rivalries and spell duels.',
    mechanics: [
      'Each tribute is sorted into Gryffindor, Slytherin, Ravenclaw, or Hufflepuff, creating natural house loyalties and rivalries.',
      'Wands, enchanted artifacts, and shifting castle staircases replace mundane weapons.',
    ],
  },
  haunted_castle: {
    systemTitle: 'Gothic Curses, Classic Monster Bosses & Hunter Hunts',
    summary:
      'Count Dracula, Frankenstein’s Monster, the Ancient Crypt Mummy, and the Invisible Man prowl the castle while Vampirism, Lycanthropy, and Monster Hunters clash.',
    mechanics: [
      'Count Dracula hunts across sectors at night (supercharged on Blood Moons) and sleeps in his Coffin Sanctum by day—where bold hunters with Ashwood Stakes can stake him.',
      'Frankenstein’s Monster is supercharged by Rain/Lightning, repelled by Fire, and may spare or guard Good-aligned tributes who show him mercy.',
      'Vampires gain nocturnal strength, Blood-Thirst feeding, and a nightly Bat-Form Escape, but suffer Daylight Burn outdoors without a Velvet Vampire Cloak.',
      'Transformed Werewolves go berserk on Full & Blood Moons (even risking mauling allies) and regenerate unless struck by Silver weapons; Monster Hunters can cure newly bitten allies.',
    ],
  },
  lovecraft: {
    systemTitle: 'Active Eldritch Portals, Cosmic Awakening & The Innsmouth Look',
    summary:
      'Named grimoires fracture sanity across a multi-step descent into Old One Cultism, tearing open active Eldritch Portals that drive the Cosmic Awakening toward 100%.',
    mechanics: [
      'Open Eldritch Portals erode sanity in their sector, spawn dimensional ambushes, and push the Cosmic Awakening meter—unlocking Non-Euclidean Drift (35%+), Mass Hallucinations (65%+), and the Star-Spawn of R’lyeh (100%).',
      'Father Dagon, the Protoplasmic Shoggoth (weak to dynamite/fire), and the corner-stalking Hound of Tindalos roam the harbor.',
      'Coastal exposure spreads the 3-stage Innsmouth Look (water immunity & Deep-One truce at social cost), while Miskatonic Investigators with Elder Signs or the Silver Key can seal portals and banish cosmic horrors.',
    ],
  },
  infernal_hellscape: {
    systemTitle: 'Faustian Demon Pacts, Deadly Sin Marks, Soul-Forges & Four Infernal Lords',
    summary:
      'Mephistopheles tempts desperate tributes into Soul-Debt bargains while Malphas the Balrog, Baelor the Iron Chain-Warden, and Abaddon the Fallen Seraph stalk the boiling underworld.',
    mechanics: [
      'Faustian Pacts & Soul Debt: Mephistopheles offers instant healing, Hellfire Might, or Hellforged steel for a Blood Tithe. Overdue debt summons Hellhound Debt-Collectors—unless repaid in blood, voided via a high-INT contract loophole, or cleansed by an Angelic Relic.',
      'Deadly Sin Marks vs. Pure-Soul Seraphic Path: Slaughter, hoarding, pride, and betrayal brand tributes with Sin Marks (drawing Abaddon’s wrath), while pact-refusers can claim the fallen Halo Shard, Archangel’s Sun-Blade, or Consecrated Seraphic Aegis.',
      'Obsidian Citadel Soul-Forges & Four Clickable Bosses: Temper weapons into burning Hellforged steel at the Citadel, battle Malphas the Arch-Demon Balrog (supercharged in Heatwaves/Blood Moons, drops the Balrog Ember-Core), break Baelor’s white-hot chains, or face Abaddon, Fallen Seraph of Ash.',
      'Optional Ninth Circle Freeze: Toggle the Cocytus Frost-Rift twist in Biome Options for rare underworld flash-freezes that chill fire-geared tributes and briefly cool hellfire heatwaves.',
    ],
  },
  giant_insect_hive: {
    systemTitle: 'Colony Alert, Pheromone Masks, Silk-Cocoon Traps, Royal Jelly & Four Hive Bosses',
    summary:
      'Bloodshed and Royal Jelly raids drive up the Colony Alert meter while tributes mask their scent from Soldier-Ant patrols, sabotage rivals with Alarm Pheromones, cut allies free from Arachne’s silk webs, and battle four colossal insect sovereigns.',
    mechanics: [
      'Colony Alert (0–100%), Pheromone Masks & Alarm Sabotage: Harvest Hive Pheromone Glands (3 phases) to walk right past Soldier-Ant patrols untouched—or hurl Alarm Pheromone Sacs onto rivals to strip their disguise and paint them as hive intruders.',
      'Capped 3-Stage Royal Jelly Evolution (Worker → Soldier → Royal Guard): Raiding brood cells heals critical wounds and grants +0.8 per stage (capped at +2.4 in Standard mode, or uncapped in Chaos mode), at the risk of drawing Vespa and soldier patrols.',
      'Silk-Cocoon Traps & Ally Rescues: Uncloaked tributes in the Silk-Webbed Grove risk being snared in giant spider webs (−1.8 combat). Allies can cut them free for a bond boost, rivals can loot or abandon them, and Arachne immediately hunts trapped prey.',
      'Four Clickable Hive Bosses & Subterranean Climate: Battle Vespa the Brood-Mother Hornet Queen (drops Royal Queen Stinger & Queen’s Pheromone Crown), Arachne the Silk-Weaver Matriarch (drops Venom Fang Daggers & Spider-Silk Cloak), Titanus the Armored Goliath Beetle (weak to Formic Acid & Sunder Mauls), and the camouflaged Orchid-Mantis Apex. Outdoor rain, storms, and freezes are disabled—and Blood Moons become nocturnal Swarm Feeding Frenzies!',
    ],
  },
  celestial_heavens: {
    systemTitle: 'Angelic Blessings vs. Fallen Grace',
    summary:
      'Virtuous deeds earn radiant Angelic Blessings while ruthless slaughter brands tributes as Fallen Angels.',
    mechanics: [
      'Blessed tributes receive +1.5 combat grace and heightened sponsor favor; Fallen Angels gain +3.0 ruthless combat power at steep moral cost.',
    ],
  },
  hades_underworld: {
    systemTitle: 'Stygian Trials & Second-Chance Defiance',
    summary:
      'Brave or charismatic fallen souls can occasionally defy Charon and claw their way back from the brink of death.',
    mechanics: [
      'Underworld trials test courage and resolve; rare defiant tributes survive fatal blows through Stygian resilience.',
    ],
  },
  wonderland: {
    systemTitle: 'Size-Shifting Potions, Roaming Jabberwock, Cheshire Cat, Mad Hatter & Queen’s Bounty',
    summary:
      'Timed DRINK ME / EAT ME potions shift tributes between Tiny slip-away stealth and Giant strength while the Jabberwock prowls the Tulgey Wood, the Cheshire Cat offers vanishing riddles, the Mad Hatter shuffles seats at the Tea Party, and the Queen of Hearts dispatches Card Soldiers after her royal bounty.',
    mechanics: [
      'Timed Size-Shifting (2–3 Phases): EAT ME surges Giant strength (+2.2 Combat) while drawing rival & boss attention; DRINK ME shrinks tributes Tiny (−1.4 Combat) with a genuine lethal-blow slip-away dodge that returns them to normal size.',
      'Clickable Roaming Boss — The Jabberwock (135–235 HP): Prowls the Tulgey Wood and sweeps toward Giant or Bounty targets. Only one mythic Vorpal Blade spawns in the Tulgey Wood—its bearer deals massive Snicker-Snack bonus damage against the Jabberwock!',
      'Clickable Entities — Cheshire Cat, Mad Hatter & Queen’s Card Guard: Solving the Cheshire Cat’s riddle grants Cheshire Vanish (+1.1 Combat + lethal fade save); the Mad Tea Party offers enchanted tea Madness Surges or pre-final “Change Places!” warps; Painting the Roses Red on the Croquet Ground risks the Queen’s Bounty and Card Soldier patrols.',
      'Pool of Tears & Surreal Climate: Rinsing in the Pool of Tears clears Grin-Daze or unwanted size shifts and yields corked DRINK ME vials; ordinary heatwaves and freezing nights are disabled in favor of psychedelic hookah fog and magenta squalls.',
    ],
  },
  nutcracker_kingdom: {
    systemTitle: 'Strike of Midnight, Seven-Headed Mouse King, Clockwork Mainsprings & Land of Sweets',
    summary:
      'Shrunk inside an enchanted Christmas snowglobe parlor, tributes manage narrated Clockwork Mainsprings, awaken the Nutcracker Prince to fight beside Tin-Soldier Regiments at Midnight, seek Herr Drosselmeyer’s gear and the Sugar Plum Fairy’s Frost Ward, and hunt the slayable Seven-Headed Mouse King.',
    mechanics: [
      'Clickable Seven-Headed Mouse King Boss (190–320 HP, 7 Heads): Prowls sectors and leads Midnight assaults. Each battle can sever up to two crowned heads until he enrages at ≤3 heads; slaying him grants the Seven-Headed Mouse Crown (+1.8 combat), his Tier-4 Seven-Crowned Rapier, and a tracked Boss Kill!',
      'Tactile Clockwork Mainsprings & Overwound Surge: Tension ticks down each phase—dropping ≤25% stalls combat (−1.5) until rewound, while allies wind each other at camp and Drosselmeyer’s Brass Wind-Up Keys grant Overwound bursts (+1.5 combat, with a small spring-snap risk).',
      'Nutcracker Prince, Drosselmeyer & Sugar Plum Fairy: Awaken the Nutcracker Prince (+1.6 combat ally who charges the Mouse King at Midnight), visit Drosselmeyer’s Workshop for brass keys and clockwork upgrades, and receive the Sugar Plum Fairy’s Frost-Sugar Ward (+1.0 combat, heals frostbite & insanity) at the Sugar Plum Citadel.',
      'Clara’s Slipper-Throw Save & Snowglobe Climate: Rare satin-slipper distractions can save a tribute from a lethal Mouse King blow; heatwaves and rainstorms are disabled in favor of enchanted snowglobe flurries, Land of Sweets scavenging, and bespoke toy-parlor hazards.',
    ],
  },
  north_pole: {
    systemTitle: 'Naughty/Nice Ledger, Roaming Krampus Boss, Workshop Toys & Midnight Sleigh Drops',
    summary:
      'Every merciful or ruthless act shifts each tribute on Santa’s Ledger while a slayable Krampus hunts Naughty tributes, Workshop holders assemble Clockwork Toy-Soldier allies, and Christmas Eve Sleigh Drops rain gifts or coal traps across a pure polar winter.',
    mechanics: [
      'Dynamic Naughty/Nice List & Midnight Sleigh Drop: Sharing, sparing, or tending allies raises Nice standing for hot cocoa, medkits, and sponsor gifts; kills and betrayals drop tributes onto the Naughty List—risking Jack-in-the-Box Bombs or Cursed Coal that beacons Krampus.',
      'Clickable Roaming Krampus Boss (110 HP): Stalks Naughty-List and Cursed Coal bearers across sectors on the Live Arena Map. Healthy tributes and teammates can fight back, rescue allies, or slay Krampus to claim Krampus’s Birch-Iron Flail (Tier 4)!',
      'Workshop Toy-Soldier Assembly & Geothermal Cocoa Pond: Holding Santa’s Workshop lets survivors wind up a loyal Clockwork Toy-Soldier ally (+2.0 combat flank + sacrifices itself to stop one fatal ambush) or sabotage conveyor traps, while geothermal vents along the pond restore warmth with thin-ice risk.',
      'Pure Polar Climate & Aurora Nights: Rain and heatwaves are disabled; periodic Polar Aurora nights boost ranged/INT precision and expose stealthy ambushes.',
    ],
  },
  cursed_fairground: {
    systemTitle: 'Tiered Midway Prize Booth, Roaming Pumpkin King, Trick-or-Treat & House of Mirrors',
    summary:
      'A haunted October carnival where tributes win Carnival Tickets for a 3-tier Prize Booth (Cursed Masks, Rigged Trick-Weapons, and fatal-dodging Zoltar Tokens) while surviving Trick-or-Treat booths, mirror illusions, and the nocturnal Hollow-Crown Pumpkin King.',
    mechanics: [
      'Carnival Tickets & Tiered Prize Booth: Beat midway games and Trick-or-Treat stalls to cash in 3 Tickets (Cursed Harlequin Mask: +1.5 ambush stealth), 5 Tickets (Rigged Juggler Razor-Pins or High-Striker Sledge), or 7 Tickets (Zoltar Fortune-Teller Token: dodges one lethal Arena Event or ambush!).',
      'Clickable Night Boss — Hollow-Crown Pumpkin King (100 HP): Stalks the Haunted Corn Maze and Pumpkin Patch after dark, targeting tributes without a Warding Jack-o-Lantern—yet can be battled and slain for Tier 4 harvest loot and massive sponsor fame.',
      'Trick-or-Treat Booths, House of Mirrors & Corn Maze Stalking: Mystery booths yield funnel cakes, kettle corn, and bonus tickets—or spring jack-in-the-box traps, nausea, and living scarecrows; unwarded wanderers risk mirror daze or Corn Maze night separation.',
    ],
  },
  rose_chateau: {
    systemTitle: 'Masquerade Masks, Scorned Fury, Living Briar Trails, Cupid’s Arrow & Ballroom Duels',
    summary:
      'An opulent moonlit baroque palace where masked rivals court swift romances and alliances, heartbreak ignites Scorned Fury, barbed rose-hedges leave bleed trails for Clockwork Marble Hounds, and aristocratic Ballroom Duels shower Capitol gold.',
    mechanics: [
      'Masquerade Masks & Accelerated Courtship: Venetian masks grant a +1.0 surprise edge until unmasked by blood or betrayal, while moonlit balconies and swan canals spark faster alliances and true romances.',
      'Scorned Fury & Cupid’s Golden Arrow: Losing a lover to murder or infidelity ignites Scorned Fury (+2.5 combat rage & vendetta). Claiming the mythic Cupid’s Golden Arrow in the Ballroom or Orangerie unlocks lethal precision and dramatic emergency truces.',
      'Living Briar-Thorn Bleed Trails & Gilded Ballroom Honor Duels: Sprinting through the Thorn-Hedge Labyrinth without Rose-Attar Antidote or Tier 3+ armor risks briar scratches that Marble Hounds track; formal 1v1 Ballroom fencing duels award huge Capitol popularity.',
    ],
  },
  leprechaun_isles: {
    systemTitle: 'Shifting Pot of Gold, Trickster Wishes, Wishing-Well Rituals & Roaming Dullahan',
    summary:
      'Rain-swept Celtic cliffs where a shifting Pot of Gold sparks Rainbow Bridge escapes and Gold-Fever ambushes, a roaming Leprechaun grants 1–2 trickster Wishes, the Wishing-Well Peat Bog cleanses curses, and the Gold-Crazed Dullahan hunts greedy hoarders.',
    mechanics: [
      'Shifting Pot of Gold & Rainbow Bridge: Each day, a glowing rainbow anchors the Pot of Gold in a sector on the Live Arena Map. Claiming it grants rich sponsor/gear windfalls and Gold Fever (+1.2 combat), or lets injured tributes ride the Rainbow Bridge to escape danger—while tempting rivals to ambush the holder.',
      'Clickable Emerald Leprechaun & Trickster Wishes (1–2 Cap): Spotting and catching the roaming Leprechaun grants 1–2 Wishes (or inflicts Cursed Luck on a fumble). Spending a Wish cheats death with a classic trickster price—teleporting you clear while vanishing your weapon or bruising you.',
      'Wishing-Well Peat Bog & Roaming Gold-Crazed Dullahan (115 HP): Visiting the Wishing-Well Peat Bog lets tributes cleanse Cursed Luck or claim a Well Blessing (+0.8 combat). At night or during Irish storms, the headless Dullahan hunts Gold-Fever and Wish bearers and can be slain for his Tier 4 Shadow Spine-Whip.',
    ],
  },
  candy_wonderland: {
    systemTitle: 'Easter Egg Hunt, Golden Egg Jackpots, Sugar Rush/Crash Cycle & Armored March Hare',
    summary:
      'A pastel springtime meadow (with freezing weather disabled) where painted eggs hide supplies, Pop-Rock traps, and 1–2 coveted Golden Eggs, sweets trigger a Sugar Rush → Sugar Crash cycle cured by clean Mint-Spring water, and the Armored March Hare hunts Golden Egg thieves.',
    mechanics: [
      'Painted Egg Hunt & Golden Egg Jackpot: Each phase, painted eggs appear in marked map sectors. Cracked eggs grant food, healing, and Sugar Rush—or detonate as Trick Pop-Rock Eggs. Only 1–2 Golden Eggs spawn per match, granting huge sponsor & gear boosts while broadcasting the holder’s location on the Live Arena Map.',
      'Sugar Rush → Sugar Crash Cycle: Gorging on candy and eggs triggers 2 phases of Sugar Rush (+1.5 combat), followed by a Sugar Crash (−1.2 combat sluggishness) unless washed down with clean water from the Mint Spring beside the Chocolate River.',
      'Clickable Boss — Armored March Hare (110 HP): Patrols the Giant Woven Basket and Painted Egg Meadow, relentlessly hunting anyone carrying a Golden Egg. Strong fighters and allies can slay him to claim the Tier 4 Pastel Spring-Shears.',
    ],
  },
  candyland: {
    systemTitle: 'Rainbow-Tile Shortcut Cards, Sticky Molasses Swamp, King Kandy’s Crown & Lord Licorice',
    summary:
      'A storybook board-game kingdom where Color Shortcut Cards warp tributes across landmarks—or yank them backward into the Sticky Molasses Swamp—while King Kandy’s Crown, Queen Frostine, and roaming villain Lord Licorice turn every square into a trap.',
    mechanics: [
      'Rainbow-Tile Board-Game Shortcut Cards: Pre-final, tributes draw Specialty Cards to leap instantly to Peppermint Forest, Gumdrop Mountain, or Candy Castle for ambushes and loot—or draw a dreaded Swamp Card that drops them straight into the Sticky Molasses Swamp.',
      'Sticky Molasses Swamp Trap & King Kandy’s Crown: Molasses-trapped tributes suffer −1.5 combat until they pass a STR/DEX escape check (aided by Peanut-Brittle Shields) or an ally hauls them free. Claiming King Kandy’s Crown in Candy Castle grants +1.4 combat and sponsor favor while painting a target on the Live Arena Map.',
      'Clickable Boss — Lord Licorice (115 HP) & Queen Frostine: Lord Licorice stalks Peppermint Forest and the Molasses Swamp hunting stranded and Crowned tributes (slayable for his Tier 4 Shadow-Bramble Greatsword), while Queen Frostine appears over Gumdrop Mountain to bestow Mint-Chill recovery or flash-frost brawlers.',
    ],
  },
  mirror_citadel: {
    systemTitle: 'Gravity Axis Shifts, Mirror-Double Assassin, Portals & Quicksilver',
    summary:
      'An enclosed non-Euclidean labyrinth where gravity rotates between floor, walls, and ceiling while a face-stealing Mirror-Double hunts through silvered arches.',
    mechanics: [
      'Live Gravity Axis Shifts: Gravity rotates between Normal, Inverted, West, and East walls—tumbling unanchored tributes across sectors and favoring high-DEX fighters unless steadied by a Prismatic Sight-Compass.',
      'Clickable Boss — Mirror-Double Doppelgänger (3 HP): Roams the Live Arena Map wearing a tribute’s face (and stealing the face of each victim!). Prismatic Sight-Compasses pierce its illusions for massive bonus damage.',
      'Two-Way Mirrors, Portals, Decoys & Quicksilver: Spy on rivals through two-way panels for ambush intel, step through Mirror Portals to warp sectors, shatter Reflection Decoys to evade fatal strikes, and beware toxic Quicksilver exposure at the Paradox Waterfall Basin.',
      'Enclosed Optical Climate: Outdoor rain, heatwaves, and Blood Moons are disabled indoors—replaced by Prismatic Vertigo Mist.',
    ],
  },
  elven_forest: {
    systemTitle: 'Seelie & Unseelie Fae Bargains, Fairy-Ring Time Slips, Cold Iron & The Wild Hunt',
    summary:
      'An enchanted twilight woodland governed by rival Fae Courts, shimmering Glamours, space-bending Fairy Rings, and the nocturnal ride of the Unseelie Wild Hunt.',
    mechanics: [
      'Seelie & Unseelie Bargains + Geas Oaths: Emissaries offer luminous healing and Waybread (Seelie) or ruthless nocturnal power and Glamours (Unseelie) bound by a Geas toll.',
      'Fae Glamours vs Cold Iron: Woodland Glamours grant stealth and death-evasion illusions—unless shattered by Cold-Iron Fae-Bane Blades, Cold-Iron Arrows, or Cold-Iron Wards.',
      'Fairy-Ring Time Slips & Elven Waybread: Stepping into glowing Fairy Rings warps tributes across sectors while bending time (restoring stamina or draining a sudden day’s hunger).',
      'Clickable Boss — The Unseelie Wild Hunt (3 HP): Rides across the Live Arena Map after dusk with spectral stags and hounds; Cold Iron wielders can unhorse and banish the Hunt Leader.',
    ],
  },
  mushroom_forest: {
    systemTitle: 'Spore Exposure Escalation, Cordyceps Husks, Tremor Sense & Puffball Bombs',
    summary:
      'A humid, bioluminescent fungal canopy where cumulative Spore Exposure threatens Cordyceps parasitism while attuned survivors read footsteps through the Wood-Wide Web.',
    mechanics: [
      'Cumulative Spore Exposure (Stages 0–3): Drifting spore clouds escalate from mild dizziness (Stage 1) to psychedelic combat penalties (Stage 2) and Cordyceps Parasitism (Stage 3)—cleansable with Mycelium Antitoxin Salve or Glow-Caps.',
      'Clickable Boss — Cordyceps Spore-Husk (Toggleable, 3 HP): Shambling infected hosts roam the Live Arena Map, spreading exposure and assimilating Stage-3 victims into reinforcements (can be toggled off in Biome Options).',
      'Wood-Wide Web, Puffball Bombs & Glow-Caps: Attune to underground mycelium for Tremor Sense (+1.1 ambush awareness), harvest Puffball Spore-Bombs to blind attackers and escape death, and clip Bioluminescent Glow-Caps for night vision.',
    ],
  },
  grimm_fairytale: {
    systemTitle: 'Storybook Relics, Sleeping & Frog Curses, Big Bad Wolf, Gingerbread Witch & Rumpelstiltskin',
    summary:
      'A dark Black-Forest folklore arena stalked by three iconic storybook entities alongside enchanted relics, cursed spindles, poisoned apples, and Frog-Prince Pond boons.',
    mechanics: [
      'Storybook Relics & Breadcrumb Trails: Discover the Red Riding Hood Cloak (wolf stealth & death-save), Glass Slipper (+12 sponsor favor), Magic Mirror Shard (+1.4 rival insight), or Seven-League Boots (escape strides), plus fog-proof Breadcrumb Trails.',
      'Sleeping & Frog Curses: Poisoned apples and Golden Spindles knock tributes into enchanted slumber (breakable by a lover or ally’s wake-up embrace!), while the Witch transforms rivals into frogs for a phase.',
      'Three Clickable Storybook Entities: Hunt or flee the Big Bad Wolf (3 HP, weak to Huntsman Silver), outsmart the Gingerbread Witch (3 HP, hex caster), and weigh Rumpelstiltskin’s dark golden bargains (instant full heal + armor for a sanity-draining debt).',
    ],
  },
  wild_west: {
    systemTitle: 'Outlaw Bounties & High-Noon Duels',
    summary:
      'Notorious killers rack up frontier bounties that tempt rival gunslingers into high-stakes showdowns.',
    mechanics: [
      'Killing rivals builds Wanted status, triggering high-noon duel challenges and bonus loot for bounty hunters.',
    ],
  },
  roaring_twenties: {
    systemTitle: 'Syndicate Bounties & Speakeasy Turf Wars',
    summary:
      'Gangland hits place prices on top killers’ heads while speakeasy alliances fracture over bootleg spoils.',
    mechanics: [
      'Eliminating rivals escalates Syndicate heat and bounty payouts across city sectors.',
    ],
  },
  warzone: {
    systemTitle: 'High-Tier Military Firearms & Killstreak Supply Drops',
    summary:
      'Modern tactical weapons (Tiers 5–10) dramatically accelerate combat lethality alongside killstreak air-drops.',
    mechanics: [
      'Chaining kills unlocks tactical supply drops and reinforced armor plates.',
      'Biome-only firearms and explosive artillery events replace primitive melee arenas.',
    ],
  },
  ancient_greece: {
    systemTitle: 'Heroic Achilles Heel & Olympian Favor',
    summary:
      'Favored heroes can receive near-invulnerability—except against one secret fatal weakness (blade, ranged, fire, or betrayal).',
    mechanics: [
      'Tributes blessed with Heroic Protection can shrug off lethal wounds unless struck by their specific Achilles Heel.',
    ],
  },
  giant_house: {
    systemTitle: 'Giant Homeowner Routine, Prowling Housecat, Roomba Patrol & Appliance Chaos',
    summary:
      'Inch-tall survival across elevated counters and shag-carpet floors featuring a Day/Night Giant Homeowner routine, a relentless Prowling Housecat, a sweeping Robotic Vacuum, miniature household gadgets & RC vehicles, elevation climbing, and indoor climate hazards.',
    mechanics: [
      'Tracked Multi-Entity Household Ecosystem: The Giant Homeowner roams the Kitchen and Dining Room by day and sleeps at night (unless woken by noise or crumb trails); the Prowling Housecat stalks day and night (distractible with Catnip, Yarn, or a Laser Pointer); and a Robotic Vacuum (Roomba) sweeps the Shag-Carpet Living Room.',
      'Miniature Household Gear, Traps & RC Vehicles: Wield 8 household-scale weapons (Sewing-Needle Lances, Toothpick Javelins, Thumbtack Caltrops, Matchstick Torches, Mousetrap Snares, Magnifying-Glass Lenses), Bottle-Cap to Sardine-Tin armor, Paperclip Grappling Hooks, Matchbox Rafts, and Toy RC Cars / Wind-Up Racers.',
      'Verticality, Appliances & Nocturnal Pests: Climbing between floor-level carpet and elevated tabletops risks slips without a Grappling Hook. Daytime brings Garbage Disposal countdowns, Toaster Pop-Up launches, Boiling Steam, and Ceiling Fan Gales; nighttime unleashes Colossal House Mice, Black Widow webs, and Ant Colonies raiding crumb trails.',
      'Indoor Climate Only: Outdoor Rain, Thunderstorms, and Blood Moons are disabled indoors—replaced by Radiant Oven Heatwaves, A/C Vent Deep Chills, and Kitchen Boiling Steam Fog.',
    ],
  },
  jurassic_caldera: {
    systemTitle: 'Tracked Apex T-Rex, Dinosaur Nest Raids, Predator Baiting & Tar Tremors',
    summary:
      'A volcanic Mesozoic caldera where a tracked Tyrannosaurus Rex, enraged Velociraptor packs, herbivore stampedes, and boiling tar fissures turn every sector into a prehistoric survival chess match.',
    mechanics: [
      'Tracked Apex T-Rex, Blood-Scent & Tactical Counters: The T-Rex’s territory is tracked live on the Arena Map and is actively drawn toward unbandaged bleeding wounds! Counter it with prioritized Amber-Mud Scent Masks, ally distractions, pitch-flares, or by hurling stolen Dinosaur Eggs as predator bait toward rivals.',
      'Dinosaur Nest Raiding (3 Clutches) & Enraged Raptor Pursuit: Raiding up to 3 active caldera clutches yields a tactical Dinosaur Egg (eat later for rations OR toss as predator bait) and rare Ankylosaur Osteoderm Plate—while enraged Velociraptors pursue raiders.',
      'Herbivore Stampedes & Volcanic Tar-Pit Tremors: Triceratops/Ankylosaur stampedes scatter sectors while caldera tremors crack tar fissures on the Geyser Flats (slowing and scalding unwary tributes, or yielding blazing pitch-torches).',
    ],
  },
  ice_age: {
    systemTitle: 'Migrating Mammoth Herd, Mammoth-Tusk Hearth Fire, Painted Caves & La Brea Tar-Seep',
    summary:
      'Brutal Pleistocene glacial survival centered on hunting migrating Woolly Mammoths, stoking or relighting the central bone-hearth against sub-zero Night frostbite, and risking Smilodon cave dens and frozen tar seeps.',
    mechanics: [
      'Migrating Woolly Mammoth Herd & Smart Hunting AI: Track the roaming herd on the Live Arena Map—strong hunters & squads charge for massive winter rations and Mammoth Ivory Plate, while weaker solo tributes wisely shadow the herd to scavenge dropped tusks and bone splinters.',
      'Mammoth-Tusk Hearth Fire, Extinction & Relighting: Stoking the central bone-hearth keeps warmth alive—if it gutters to 0%, sub-zero Night frostbite intensifies sharply across the steppe until a survivor sparks it back to life with flint and pine-resin!',
      'Painted Cave Shelters vs. Smilodon Dens & La Brea Tar Rescues: Duck into ochre-painted caves for warmth (or face a lurking Smilodon Den), and probe the frozen La Brea Tar-Pond for Obsidian Antler Cleavers—where teammates can haul stuck allies free from the black tar.',
    ],
  },
  dragon_rider_peaks: {
    systemTitle: 'Dragon Taming Trials, Mythic Elder Wyrms, Sky-Dogfights & Wing-Injury Tactics',
    summary:
      'Every tribute bonds with one of 24 distinct dragons (Lv 1–12) before the Bloodbath—turning every clash into an aerial sky-dogfight across 4 specialized airspace sectors with a roaming Mythic Elder Dragon, Dragon-Hunter Airships, Hatchery Eggs, Flight Gear, and vengeful riderless dragons.',
    mechanics: [
      'Pre-Game Dragon Taming Trials & All-Class Rescues: Each tribute bonds with a unique named dragon across 8 Dragon Classes (Strike, Stoker, Boulder, Tidal, Mystery, Sharp, Apex Alpha, and Scrappy Hatchling). Every single dragon trait now has a signature once-per-game aerial rescue—unless the dragon is Grounded!',
      'Roaming Mythic Elder Dragon & Dragon-Hunter Fleet: Tracked live on the Arena Map with HP bars! Challenge the Mythic Elder Wyrm (The Red Death, Glacier-King Bewilderbeast, or Storm-Sovereign Skrill-Lord) for the Alpha Wyrm Crest (+1.5 combat) or attempt a legendary bond; dodge or torch patrolling Dragon-Hunter Trapper Airships to loot Sky-Bolas and Scale Mail.',
      'Wing Injuries, Grounding & Flight Gear Counterplay: Heavy cliff-shear winds, Hunter nets, or rival Weighted Sky-Bolas can Ground a dragon (−2.2 combat, no aerial rescue) until mended at the Grand Hatchery Crags. Salvage Reinforced Flight-Saddles, Dragon-Scale Flight Mail, Eel-Scent Lures, and wild Dragon-Root (replacing Nightlock berries).',
      '4 Distinct Airspace Sectors, Hatchery Eggs & Riderless Dragons: Crags mend wings and hide Unhatched Dragon Eggs (saving unmounted Nuzlocke riders or granting a Hatchling Wingman); Roosting Cliffs favor nimble fliers over giant wingspans; Ashen Caldera supercharges thermals; Sky-Fjords empower Tidal/Frost & fog ambushes. Fallen riders’ dragons can turn Vengeful & Feral or be re-bonded!',
    ],
  },
  mad_max: {
    systemTitle: 'Wasteland War-Rigs, Guzzoline, Chrome Spray, Blood-Bags, Thunderdome & Convoys',
    summary:
      'Roar across blazing salt flats in fuel-powered wasteland vehicles fighting as unified multi-crew entities, spray Chrome ("WITNESS ME!"), contest Aqua-Cola surges and sabotaged Aquifer pumps, battle on foot inside the Thunderdome, and raid roaming Gas Town & Bullet Farm convoys alongside the Doof Wagon.',
    mechanics: [
      '5 Fuel-Powered Wasteland Vehicles & Unified Crew Combat: Claim or hotwire a Pursuit Interceptor V8, Spiked Buzzard Buggy, Polecat Striker Rig, Armored War-Rig Tanker (up to 3 crew), or flying Scrapyard Gyrocopter. Multi-crew rigs fight as ONE unified combat entity with vehicle-only kills/wounds and hull damage—or explicitly dismount to fight on foot if out of Guzzoline or stronger on foot!',
      'Harpoon & Polecat Hijacking: Fighters wielding Pneumatic Harpoon Tow-Guns, Thunder-Sticks, or Polecat Striker Rigs can board enemy vehicles mid-clash to rip drivers out and seize the wheel.',
      'Chrome Spray ("WITNESS ME!") & Blood-Bag Captives: Spraying War-Boy Chrome unleashes +2.5 reckless Chrome Fury (with explosive last-stand martyrdom risk). Ruthless fighters can chain beaten rivals as Blood-Bag Captives (+0.8 vitality) until the captive breaks free in a dramatic Blood-Bag Escape or Rig-Sabotage Mutiny!',
      'Citadel Aqua-Cola Surges, Aquifer Pump Sabotage, Radiator-Stills & Red-Sand Dust-Walls: Periodic Citadel sluice-gates hydrate survivors and lure parched rivals; cunning tributes can sabotage the Aquifer pump (repairable by INT 3+ mechanics); INT 2+ survivors craft Solar Radiator-Stills; and Welded Sand-Goggles invert blinding Red-Sand Dust-Wall penalties (−1.5 -> +0.8).',
      'The Thunderdome ("Two Enter, One Leaves"): Periodic geodesic cage matches lock two rivals on foot with bungee-dropped scrap weapons—crowning a Thunderdome Champion with sponsor fame, Guzzoline, and Chrome Spray.',
      'Roaming Gas Town / Bullet Farm Convoys, The Doof Wagon & Blue Heeler Road Dogs: Raid roaming convoys live on the Arena Map for Guzzoline, Flame-Pipes, Scavenger Rifles, and Citadel Juggernaut Plate; catch +1.5 Battle Frenzy from the flame-guitar Doof Wagon (which also blows stealth cover!); and bond with loyal Blue Heeler Road Dogs.',
    ],
  },
};

export function getBiomeSystemGuide(biomeId: ArenaThemeId): BiomeSystemGuide | null {
  const direct = BIOME_SYSTEM_GUIDES[biomeId];
  if (direct) return direct;
  if (biomeId.startsWith('lotr_')) {
    const hasBoss = biomeId === 'lotr_moria' || biomeId === 'lotr_erebor';
    const bossName = biomeId === 'lotr_moria' ? 'Durin’s Bane (The Balrog)' : 'Smaug the Golden';
    const isShadow = biomeId === 'lotr_mordor' || biomeId === 'lotr_isengard';
    const isElven = biomeId === 'lotr_lothlorien' || biomeId === 'lotr_rivendell';
    const mechanics: string[] = [
      'The One Ring can be discovered in the arena—granting stealth and combat power while steadily tempting its bearer toward corruption and drawing the Nazgûl.',
      'Third Age Supplies: Tributes across Middle-Earth can discover Athelas (Kingsfoil, curing wounds, poison, insanity & Black Breath), Lembas Waybread (restoring hunger), and Miruvor Cordial (banishing chill & granting a combat surge).',
    ];
    if (biomeId === 'lotr_minas_tirith') {
      mechanics.push(
        'Great Gate Siege Progression: Mordor catapults and Grond batter the Great Gate (tracked on the Live Arena Map). Once breached (0%), Olog-hai trolls and Orcs surge through the Lower Tiers and Pelennor Fields.',
        'Lighting the Beacons of Gondor: A tribute at the Court of the White Tree can ignite the Great Beacon once per match—summoning a Rohirrim Relief Charge across Pelennor on the next phase to stabilize the Gate and scatter supplies.',
        'Witch-king, Black Breath & White Tree: Late in the siege, the Witch-king of Angmar patrols on his Fell Beast, inflicting debilitating Black Breath (curable with Athelas; counterable with a Westernesse Barrow-Blade). Tributes at the Citadel can also claim a Gondor Tower-Shield or a Blossom of the White Tree to ward off Steward’s Despair.'
      );
      return {
        systemTitle: 'Minas Tirith — Siege of Gondor & The Beacons',
        summary:
          'Hold the seven tiers against Grond and the Witch-king, ignite the Beacons for Rohan’s relief, and wield authentic Gondorian steel.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_edoras') {
      mechanics.push(
        'Rohan Warhorses & Mearas Mounts: Tributes in Meduseld Stables or the Westfold Plains can saddle a Rohirrim Warhorse or rare silver Mearas steed—gaining superior escapes and strong cavalry charge bonuses on the open plains (though steeds spook and dismount inside Dunharrow’s cliffs).',
        'Wormtongue’s Whispers: Tributes lingering inside Meduseld Hall face court intrigue and paranoia checks that can strain or fracture alliances unless resisted by high INT (3+).',
        'Oathbreaker Pact at Dunharrow: A brave tribute or wielder of a kingly blade entering the Dark Door of Dunharrow can bind the Dead Men of Dunharrow once per match—summoning spectral warriors to turn aside a fatal blow.'
      );
      return {
        systemTitle: 'Edoras & Rohan — Riders of the Mark & Dunharrow',
        summary:
          'Command cavalry charges across the Westfold, resist Wormtongue’s court paranoia, and dare the Paths of the Dead.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_helms_deep') {
      mechanics.push(
        '5-Stage Night Siege: Battle escalates across five live map stages—Storm Skirmish, Siege Ladders on the Deeping Wall, Culvert Breach, Last Stand at the Hornburg, and Dawn of the Fifth Day (Gandalf & Éomer’s relief charge).',
        'Deeping-Stream Culvert & Blasting-Fire: Before Stage 3, tributes at the Deeping-Stream can fortify the iron grate (delaying the breach for sponsor favor) or scavenge Isengard Blasting-Fire satchels for explosive combat/escape power.',
        'Horn of Helm Hammerhand & Glittering Caves: Blowing the Great Horn atop the Hornburg rallies allies (+combat & sanity) once per match. The Glittering Caves shelter tributes from rain and cold (and hide rare Galadhrim Vanguard caches), though Stage 3 blasting-fire shakes loose ceiling crystals.'
      );
      return {
        systemTitle: "Helm's Deep — The Long Night of the Hornburg",
        summary:
          'Survive five escalating siege waves, contest the Deeping-Stream culvert, and rally beneath the Horn of Helm Hammerhand.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_laketown') {
      mechanics.push(
        'Timber Integrity & Spreading Canal Fires: Every outer sector tracks live wooden Timber Integrity on the Arena Map. Fires spread across dry walkways in wind, and charred pilings (≤30%) collapse into freezing Long Lake unless escaped by Skiff or buffered by a Fur-Lined Lake-Guard Coat.',
        'Smaug’s Fury & The Belltower Windlance: Smaug periodically strafes and ignites outer sectors—unless a tribute discovers or buys a Dwarven Black Arrow and fires the Belltower Windlance atop the Belltower Roofs to slay Smaug permanently and earn the Dragonslayer title.',
        'Lake Skiffs & Master’s Black Market: Tributes can commandeer wooden Skiffs to evade fires/water plunges and salvage sunken Mirkwood barrels for Gold, then trade Gold at Great Town Hall’s Black Market for coats, weapons, Athelas, or a contraband Black Arrow.'
      );
      return {
        systemTitle: 'Lake-town (Esgaroth) — Burning Stilts & The Black Arrow',
        summary:
          'Navigate spreading canal fires by Skiff, trade at the Master’s Black Market, and load the Belltower Windlance before Smaug burns Esgaroth to the waterline.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_shire') {
      mechanics.push(
        'Second Breakfast & Old Toby Pipe-Weed: Tributes at Bag End or Farmer Maggot’s Fields can feast on Hobbit pantries (clearing hunger, thirst & stress) and gather Old Toby Pipe-Weed (calming insanity and halving betrayal risk)—though noisy feasting and Ring use raise Black Rider Alert.',
        'Black Rider Scent & Bucklebury Ferry: As Rider Alert reaches 85%, a patrolling Nazgûl sweeps the Shire. Crossing the Brandywine Ferry grants a Ferry Ward that shakes pursuit, while Barrow-Blades and the Phial drive Black Riders back.',
        'Old Man Willow, Tom Bombadil & Farmer Maggot’s Fields: Wandering the Old Forest risks drowsy willow root-snares—unless allies cut them free or Tom Bombadil arrives singing to rescue them and gift a Westernesse Barrow-Blade. Good tributes in Maggot’s Fields earn mushrooms & a ferry ride, while hostile trespassers face his guard hounds.'
      );
      return {
        systemTitle: 'The Shire — Second Breakfast, Old Forest & Black Riders',
        summary:
          'Feast in Hobbiton, soothe nerves with Old Toby, brave Old Man Willow, and race across Bucklebury Ferry ahead of the Nine.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_rivendell') {
      mechanics.push(
        'Council of Elrond & Fellowship Oath: Good or charismatic tributes at the Council Pavilion can swear a Fellowship Oath—uniting allies with strong betrayal resistance, shared Elven rations, and +1.2 combat synergy.',
        'Reforging the Shards of Narsil: Across a two-stage quest at Rivendell’s smithy, a clever or noble tribute can reforge Narsil into Andúril, Flame of the West—gaining legendary combat power, prestige, and anti-Nazgûl immunity.',
        'House of Healing, Ford of Bruinen & High Pass: Resting in the Beech Groves or Council Pavilion receives Elrond’s healing (curing wounds, poison & Black Breath). Defenders at the Ford of Bruinen can unleash Elrond’s enchanted flood to sweep away rivals and Nazgûl, while High Pass Cliffs risk mountain rockfalls.'
      );
      return {
        systemTitle: 'Rivendell (Imladris) — The Council, Andúril & The Bruinen',
        summary:
          'Forge a Fellowship Oath, reforge the Shards of Narsil into Andúril, heal in Elrond’s halls, and unleash the enchanted waters of Bruinen.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_lothlorien') {
      mechanics.push(
        'Mirror of Galadriel: Tributes visiting the Mirror Basin can peer into the silver water—Good/uncorrupted tributes earn Mirror Foresight (+2.0 combat & ambush/hazard evasion), while Evil or Ring-corrupted tributes suffer terrifying visions.',
        'Galadhrim Trial of the Heart: Hidden border sentries in the Golden Mallorn Canopy test newcomers—noble tributes earn Galadhrim Favor, Elven Longbows, Cloaks, and Lembas, while ruthless or Ring-corrupted intruders draw silent warning volleys.',
        'Mallorn Treetop Flets, Nenya & Dol Guldur: Archers perched in the Mallorn Canopy gain high-ground flet bonuses (+1.6), Nenya’s timelessness slows hunger/thirst in Caras Galadhon & Cerin Amroth, and rising Dol Guldur incursions probe the borders unless repelled with the Phial of Galadriel or Elven Cloaks.'
      );
      return {
        systemTitle: 'Lothlórien — Mirror of Galadriel & The Golden Wood',
        summary:
          'Earn Galadhrim favor in the mallorn treetops, seek foresight in Galadriel’s Mirror, and repel encroaching shadows from Dol Guldur.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_mirkwood') {
      mechanics.push(
        'Never Leave the Elf-Path: Chasing vanishing Woodland Feast-Lights or straying off the Elf-Path inflicts disorientation and diverts tributes straight into Spider Web-Thickets unless guided by high INT (3+), a Torch-Lantern, or the Phial.',
        'Enchanted Black Stream Slumber & Spider Cocoons: Drinking or crossing the Enchanted Stream risks bewitched sleep (broken by allies or Miruvor). Giant spiders can web and cocoon victims—giving allies or wielders of Sting, Glamdring, Andúril, or Mirkwood Knives a chance to slash them free before the brood returns.',
        'Thranduil’s Dungeons & Barrel-Rider Escape: Trespassers at Thranduil’s Halls risk capture by Wood-Elf guards into the cellar dungeons; nimble or clever captives (DEX/INT 2+) can escape down the Forest River inside floating wine barrels with stolen provisions.'
      );
      return {
        systemTitle: 'Mirkwood — The Stray Elf-Path, Spider Broods & Barrel-Riders',
        summary:
          'Hold the Elf-Path against feast-light illusions, wake allies from the Enchanted Stream, cut free from spider cocoons, and ride wine barrels out of Thranduil’s Halls.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_erebor') {
      mechanics.push(
        'The Arkenstone & Dragon-Sickness: Hidden in the Treasury Hall of Gold, the Heart of the Mountain grants massive sponsor fame (+3.0 popularity & +18 funds), but steadily inflicts Dragon-Sickness—breeding hoarding paranoia, morality drift, and ally betrayal unless calmed with Southfarthing pipe-weed.',
        'Great Forges of Thrór: Clever tributes (INT 2+) can rekindle the Dwarven Forges to temper their weapon (+1.2 combat) or forge Erebor Iron-Plate armor, though hammering steel spikes the Deep Noise Meter (+20%).',
        'Hidden Back Door (Thrush’s Knock): Tributes scouting Ravenhill may uncover the secret keyhole—allowing them to slip cleanly past Smaug’s dragonfire or stage a stealth raid into the Treasury Hall for bonus supplies.',
        'Deep Noise Meter, Smaug & The Great Horn: Escalating noise awakens Smaug on the Live Arena Map; tributes can recover a Dwarven Black Arrow to slay Smaug permanently or sound the Great Horn of Erebor once per match (+1.6 combat & sanity).'
      );
      return {
        systemTitle: 'Erebor (The Lonely Mountain) — Arkenstone, Forges & Smaug',
        summary:
          'Claim the Arkenstone without succumbing to Dragon-Sickness, temper steel at the Great Forges of Thrór, uncover the Hidden Back Door, and slay or survive Smaug.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_moria') {
      mechanics.push(
        'Deep Noise Meter & Durin’s Bane: Echoing clashes across Khazad-dûm fill the Deep Noise Meter—awakening Durin’s Bane (the Balrog) to roam the outer halls on the Live Arena Map.',
        'Bridge of Khazad-dûm Choke-Point Stand: When Durin’s Bane closes in on the narrow Bridge, a resolute tribute can hold the span so allies flee safely—with a chance to shatter the Bridge and stall the Balrog.',
        'Chamber of Mazarbul Ambush: Exploring Balin’s Tomb risks a Goblin & Cave Troll siege; wearing a Mithril-Mail Shirt absorbs the Cave Troll’s lethal spear thrust cleanly instead of fatal injury!',
        'Watcher in the Water & Deep Relics: Tributes at the West-Gate Pool risk erupting tentacles (severable by high STR, sharp blades, or ranged ally cover), while deep alcoves hide Mithril-Mail Shirts and Gondolin blades (Sting or Glamdring).'
      );
      return {
        systemTitle: 'Mines of Moria (Khazad-dûm) — Durin’s Bane, Mazarbul & The Watcher',
        summary:
          'Survive the Watcher in the Water and the Chamber of Mazarbul Cave Troll, hold the Bridge of Khazad-dûm against Durin’s Bane, and uncover Mithril and Gondolin steel.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_mordor') {
      mechanics.push(
        'Mount Doom — Destroy or Claim the One Ring: If the Ring-Bearer reaches Mount Doom, a willpower trial decides the Ring’s fate—casting it into the Cracks of Doom destroys the Ring and banishes the Nazgûl & Lidless Eye forever (+1.5 combat & fame), while claiming it crowns a Dark Lord (+3.0 combat, Evil, permanent Shadow targeting).',
        'Gaze of the Lidless Eye: Each phase, Sauron’s Eye sweeps across a live sector on the Arena Map—stripping stealth (-1.0 combat), accelerating Ring corruption, and calling down Nazgûl patrols.',
        'Shelob’s Lair & Cirith Ungol Infighting: Dark clefts conceal both thick spider-webs and Shelob’s venomous ambush (Sting, Andúril, or the Phial of Galadriel can drive back or slay Shelob), while rival Minas Morgul and Cirith Ungol Orcs kill each other and leave free loot.',
        'Palantír, Blasting-Fire & Black Breath: Clever tributes (INT 2+) can seize a black Palantír, scavenge Isengard Blasting-Fire satchels, and repel patrolling Nazgûl with Westernesse steel or Athelas.'
      );
      return {
        systemTitle: 'Mordor — Mount Doom, The Lidless Eye & Shelob’s Lair',
        summary:
          'Decide the fate of the One Ring inside Mount Doom, evade the sweeping Lidless Eye on the map, survive Shelob’s Lair, and scavenge Orc war-gear.',
        mechanics,
      };
    }
    if (biomeId === 'lotr_isengard') {
      mechanics.push(
        'Voice of Saruman: From the Tower of Orthanc, Saruman’s honeyed whispers bewitch low-INT or stressed tributes (-1.2 combat, high betrayal & splinter risk) unless snapped out by a charismatic ally or pipe-weed.',
        'March of the Ents & Breaking the Dam: As the game escalates, Treebeard and the Ents march from Fangorn—shattering siege works and breaking the Isen Dam to flood the smelting pits, washing away Blasting-Fire and punishing anyone bearing the White Hand.',
        'Uruk-hai Breeding Pits & White Hand Conscription: Desperate or ruthless tributes raiding the Smelting Caverns can claim Uruk weapons/plate and wear the White Hand (+1.3 combat)—at the cost of immediate Ent wrath once the March begins.',
        'Palantír of Orthanc, Blasting-Fire & Storerooms: Seize the Palantír (INT 2+), scavenge explosive Blasting-Fire satchels, and raid Saruman’s secret barrels of calming Longbottom Leaf pipe-weed.'
      );
      return {
        systemTitle: 'Isengard (Orthanc) — Voice of Saruman, Ents & Uruk War-Pits',
        summary:
          'Resist the Voice of Saruman, risk White Hand war-gear in the Uruk-hai Pits, and survive the March of the Ents when the River Isen Dam breaks.',
        mechanics,
      };
    }
    if (hasBoss) {
      mechanics.push(
        `A legendary roaming boss (${bossName}) stalks the caverns on the Live Arena Map once the Deep Noise Meter hits 100%, forcing perilous evasion checks in its sector.`
      );
    }
    if (isShadow) {
      mechanics.push(
        'Palantír Surveillance: Clever tributes (INT 2+) may uncover a black Palantír seeing-stone—gaining awareness while dark whispers twist their morality.'
      );
    }
    if (isElven) {
      mechanics.push(
        'Elven Sanctuary Gifts: Noble tributes may be gifted Lembas Bread, an Elven Cloak, or the Phial of Galadriel.'
      );
    }
    return {
      systemTitle: 'Middle-Earth — The One Ring & Third Age Relics',
      summary:
        'Tolkien’s Third Age brings the corrupting temptation of the One Ring, Third Age supplies (Athelas, Lembas, Miruvor, Pipe-Weed), legendary steel, and realm-specific threats.',
      mechanics,
    };
  }
  return null;
}
