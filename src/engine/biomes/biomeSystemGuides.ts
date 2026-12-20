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
  godzilla_tokyo: {
    systemTitle: 'Living Kaiju Ecosystem & Titan Clashes',
    summary:
      'Godzilla actively prowls outer Tokyo sectors from the start of the Games while rival Kaiju arrive as live arena entities rather than one-off hazards.',
    mechanics: [
      'Godzilla starts in a random outer sector (never the Imperial Palace Bunker) and independently rolls ~22% each Day and Night to relocate between outer districts.',
      'When an Arena Event triggers, one of 9 Guest Kaiju arrives in an outer sector Godzilla is NOT currently occupying—without clearing tributes out of that sector. No other arena events occur while a Guest Kaiju is active.',
      'Each Day and Night, tributes sharing a sector with Godzilla or an active Guest Kaiju have a partial chance (~24–26%) to cross the titan’s path and face a DEX-based survival check (escape, critical injury, or death).',
      'Whenever Godzilla and the active Guest Kaiju move into the same sector, an automatic Titan Clash event triggers—each of the 9 Kaiju has its own Arrival event and Godzilla Fight event. Once slain by Godzilla, that Kaiju cannot reappear during that game.',
      'Destoroyah, SpaceGodzilla, Oxygen Destroyer, and Burning Godzilla are dedicated Final Events that resolve the fate of Godzilla and any active Guest Kaiju, unlocking bespoke Burning Godzilla epilogues and a full Kaiju Kill Counts report on the Results screen.',
    ],
  },
  marvel_universe: {
    systemTitle: 'Marvel Superpowers, Iconic Relics, Team Combos & Roaming Crisis Threats',
    summary:
      'Every tribute receives a unique Marvel power or gimmick rated Power Level 0–12—replacing mundane weapons completely—inside a living comic world of Hero/Villain arcs, contested relics, team-up combos, Arch-Nemeses, and 8 roaming Crisis bosses.',
    mechanics: [
      'Balanced Power Tiers (Lv 0–12) & Pure Superpower Combat: Rosters mix Lv 0–4 joke/C-list gimmicks (Eye-Scream, Soft Serve, Big Wheel, Stilt-Man, Frog-Man, Paste-Pot Pete, ForgetMeNot, Doorman, Squirrel-Swarm) with street-level heroes and cosmic powerhouses. Mundane swords, armor, and slingshots never spawn—sponsors drop Stark Power Amplifier Serums (+1 Power Lv) instead.',
      'Strictly Event-Driven Evolutions & Secondary Mutations: Powers evolve only from real arena events (kills, surviving wounds, Arena Events, losing allies/district partners, underdog clashes) and can awaken a second superpower alongside the original (+1.5 synergy). Lv 0–4 underdogs make steeper breakthrough leaps (+2 to +3 Lv).',
      'Signature Power Mechanics: Healing Factors auto-mend injuries and cheat death once; Gamma Rage scales with injuries; Vibranium reflects higher-level foes; Symbiotes feed on kills yet take +3 from Sonic attacks; Telepaths unmask spies; and Squirrel-Swarm gains +4.5 vs Lv 9+ titans.',
      'Iconic Artifacts & World Drops: Mid-game cosmic drops spawn the Infinity Stone, Mjolnir (Worthiness check — only Heroes/Good tributes can lift it!), Cosmic Cube (once-per-game reality warp save), and Ultimate Nullifier (+3.5 vs Lv 8+ titans).',
      'Hero vs. Villain Alignments & Civil War Friction: Tributes begin as Heroes, Anti-Heroes, or Villains and can undergo up to 2 meaningful Corruption or Redemption arcs—with Civil War tension sparking when a Hero and Villain share a team.',
      'Team Power Combos, Arch-Nemeses & Contingency Files: Compatible allies trigger named combos (Fastball Special, Speed-Blitz Volley, Psychic Tactical Ambush, Portal Flank, Comic Chaos Distraction) for up to +2.0 combat; repeat clashes crown Arch-Nemeses (+1.5); and high-INT/Prep/Telepath tributes unlock Secret Weakness contingency files (+3.5 one-shot counter).',
      '8 Roaming Crisis Bosses: Mid-game threats (Ultron Prime Squadron, Master Mold Sentinel Patrol, Terrax the Herald, Thanos & the Black Order, Doctor Doom’s Doombot Legion, Kang the Conqueror, Dormammu’s Dark Avatar, and Annihilus & the Annihilation Wave) patrol outer sectors on the Live Arena Map—tracked with full kills & slayers on the Results screen!',
    ],
  },
  dc_universe: {
    systemTitle: 'DC Metahuman Powers, Relics, Contingency Files & Roaming Crisis Bosses',
    summary:
      'Every tribute awakens a DC metahuman power or D-list gimmick rated Power Level 0–12—replacing mundane weapons completely—inside a living DC universe featuring Kryptonian solar shifts, iconic relics, Hero/Villain arcs, team-up combos, Arch-Nemeses, and 8 roaming Crisis threats.',
    mechanics: [
      'Balanced Power Tiers (Lv 0–12) & Pure Metahuman Combat: Rosters blend famously weak or eccentric DC gimmicks (Arm-Fall-Off-Boy, Condiment King, Kite Man, Matter-Eater Lad, Color Kid, Calendar Man, Dogwelder, Polka-Dot Man, Bouncing Boy, Penny Plunderer) with Gotham vigilantes, Justice icons, and Apokoliptian threats. Mundane weapons/armor never spawn—sponsors drop WayneTech Metagene Boosters (+1 Power Lv) instead.',
      'Strictly Event-Driven Evolutions & Dual-Origin Awakenings: Powers evolve only through real events (kills, surviving wounds, Arena Events, ally/partner loss, underdog clashes) and can unlock a second DC superpower (+1.5 synergy). Lv 0–4 underdogs make steeper breakthrough leaps (+2 to +3 Lv).',
      'Signature Power Mechanics: Kryptonian Solar Cells surge +2.0 by Day and dip −1.5 at Night (while Kryptonite deals +4.5 vs Kryptonians); Speed Force phases through lethal blows once; Bat-Utility Prep-Time gains +2.5 vs Lv 8+ titans; and joke gimmicks spark bespoke comedy/survival moments.',
      'Iconic DC Relics: Mid-game drops spawn the Kryptonite Shard (+4.5 vs Kryptonians), Mother Box (Boom-Tube lethal save + auto-heal), Lasso of Truth (spy unmasking), and Phantom Zone Projector (+3.5 vs Lv 8+ titans).',
      'Hero vs. Villain Alignments & Justice/Legion Team-Ups: Tributes shift meaningfully (max 2 arcs) between Hero, Anti-Hero, and Villain based on deeds, triggering Justice-style or Legion of Doom team-ups and Civil War clashes.',
      'Power Combos, Arch-Nemeses & Watchtower Contingencies: Allies unleash Fastball Specials, Speed-Blitz Volleys, Psychic Ambushes, and Portal Flanks; repeated clashes declare sworn Arch-Nemeses (+1.5); and high-INT/Prep/Telepath fighters uncover rival Secret Weaknesses (+3.5 one-shot counter).',
      '8 Roaming Crisis Bosses: Mid-game threats (Doomsday, Brainiac Collector Ship, Apokolips Parademon War-Swarm, Darkseid & the Omega Elite, Trigon the Terrible, Parallax, Starro the Conqueror, and General Zod’s Phantom Squad) prowl outer sectors on the Live Arena Map—tracked with full kills & slayers on the Results screen!',
    ],
  },
  xmen_mansion: {
    systemTitle: 'X-Gene Mutations (Lv 0–12), Xavier vs. Brotherhood Schism, Collars, Krakoa & Danger Room',
    summary:
      'Every tribute awakens one of 47 X-Gene mutations spanning Power Levels 0–12—from joke mutations like Beak, Soft Serve, and ForgetMeNot up to Omega titans like Phoenix Force and Legion—inside a live ideological schism.',
    mechanics: [
      'Xavier vs. Magneto Ideological Schism: Mutants align with Xavier’s School (healing, steady morale & sponsor favor) or the Brotherhood of Mutants (+1.0 combat aggression), with dramatic ideological clashes and mid-game defections.',
      'Power-Dampener Collars & Mutant Cure: Sentinel drones and rivals can lock blinking Power-Dampener Collars onto mutants (clamping powers to Lv 0 until an ally frees them or high-INT overrides it), while a rare once-per-game Mutant Cure permanently depowers a dominant Lv 9+ titan!',
      'Krakoa Resurrection Gate (Once-Per-Game): Mid-game, living Krakoan vines bloom in an outer sector to resurrect ONE fallen mutant with full powers and burning memories of their killer—immediately sparking an Arch-Nemesis vendetta!',
      'Danger Room Overclock Events: Random phases shift an outer sector into a holographic Laser Grid, Zero-G Flip, or Sentinel Gauntlet on the Live Arena Map—survivors earn +1 Power Level XP while failures suffer wounds or flee.',
      'Iconic Relics & 4 Roaming Crisis Bosses: Contested drops spawn Cerebro, Crimson Gem of Cyttorak, Phoenix Force Ember Shard, and Muramasa Blade while Master Mold, Apocalypse, Juggernaut, and Mister Sinister’s Marauders prowl the Mansion.',
    ],
  },
  spiderman_nyc: {
    systemTitle: 'Spider-Verse & NYC Rogues (Lv 0–12), Daily Bugle, Secret IDs, Sinister Six & Rooftops',
    summary:
      'Every tribute gains one of 36 Spider-Verse & NYC powers spanning Power Levels 0–12—from absurd D-list villains like The Wall and Big Wheel up to Spider-Totems, Symbiotes, and Captain Universe—amid Manhattan’s rooftop chaos.',
    mechanics: [
      'Daily Bugle Headlines & J. Jonah Jameson Smear Campaigns: Front-page headlines periodically blast leading Heroes as a "MENACE!" (slashing sponsor popularity by -3) or spotlight gritty underdogs (+2.5), updating live on the Arena Map.',
      'Secret Identity Leaks: Masked Heroes & Anti-Heroes start with a protected Secret Identity (+12% stealth evasion); if a rival or Bugle scoop unmasks them, villains gain +1.0 hunting ferocity while allies rally to defend them.',
      'Dynamic Sinister Six Coalition: Villain-aligned rogues unite dynamically against NYC’s top Hero or Menace-marked target, recruiting up to 6 members for +1.5 coordinated strike synergy against their sworn target!',
      'NYC Rooftop Verticality & Storm Grounding: Web-slingers and aerial rogues (Spider-Totems, Vulture, Goblin, Symbiotes, Prowler, Black Cat) gain +1.5 skyline combat edge & rooftop escapes in clear skies, but Thunderstorms ground them (-1.0 penalty)!',
      'Iconic NYC Relics & 4 Roaming Crisis Bosses: Contested drops spawn Iron Spider Armor, Oscorp Symbiote Canister, Goblin Glider, and Web of Life Totem while Carnage, Sinister Six, Morlun, and Kingpin’s Enforcers prowl Manhattan.',
    ],
  },
  arctic_station: {
    systemTitle: 'The Thing — Hidden Assimilation & Blood-Test Paranoia',
    summary:
      'A shape-shifting alien organism silently replaces fallen or ambushed tributes at the Antarctic outpost, fueling mounting paranoia.',
    mechanics: [
      'One tribute starts secretly infected (or becomes Patient Zero early), blending into alliances while waiting for isolated targets.',
      'Assimilated tributes can secretly ambush and convert lone targets or sabotage camps while maintaining normal appearances until exposed.',
      'Survivors with high Intelligence can run heated-wire Blood Tests to unmask a hidden Thing, triggering desperate flamethrower showdowns.',
      'Assimilated tributes are highlighted with a distinct magenta indicator on live map/log views when revealed.',
    ],
  },
  capitol_city: {
    systemTitle: '76th Hunger Games — Hidden Capitol Pods & Holos',
    summary:
      'Every sector outside the Plaza is wired with lethal Capitol street pods that can be mapped only by tributes carrying a stolen Holo.',
    mechanics: [
      'Each outer sector begins seeded with active Capitol Pods (black tar wave, beam-net mines, meat-grinder traps, lizard mutt tunnels).',
      'Tributes who scavenge a Capitol Holo detect active pods ahead of time and gain bonus evasion during sector hazards.',
      'Triggering a pod unleashes localized devastation that can claim multiple nearby tributes at once.',
    ],
  },
  star_wars_tatooine: {
    systemTitle: 'Force Awakening — Light Side vs. Dark Side',
    summary:
      'Tributes attuned to the Force awaken mid-game along the Light or Dark Side based on their morality and choices.',
    mechanics: [
      'Light Side Force users gain a +1.5 combat edge and can channel Force Healing to mend critical injuries between clashes.',
      'Dark Side Force users surge with a +2.5 combat bonus and intimidating Force attacks, escalating rivalry aggression.',
      'Signature Star Wars gear (lightsabers, blasters, beskar plates) defaults to biome-only spawns for authentic duels.',
    ],
  },
  star_trek_enterprise: {
    systemTitle: 'Redshirt Mortality Curse & Borg Collective Assimilation',
    summary:
      'Low-ranking crew suffer the infamous Redshirt away-mission curse while the Borg threaten to assimilate fallen or cornered survivors.',
    mechanics: [
      'Assigned Redshirts face heightened lethal danger during shipboard anomalies and away-team hazards.',
      'Borg drones can assimilate tributes instead of merely killing them—turning assimilated survivors into relentless hive threats with reinforced resilience.',
      'Starfleet phasers, bat’leths, and tricorder tactics anchor combat across the starship decks.',
    ],
  },
  halo_ring: {
    systemTitle: 'MJOLNIR Energy Shields & Flood Infection',
    summary:
      'Spartan-grade recharging shields absorb lethal blows while parasitic Flood spores hunt across Installation 04.',
    mechanics: [
      'Tributes with active Energy Shields can deflect a fatal blow or soak heavy damage before their shield breaks and recharges.',
      'Flood encounters risk infecting wounded tributes—and fallen Flood victims can escalate infestation across their sector.',
      'UNSC firearms and Covenant plasma weapons spawn natively across the ring.',
    ],
  },
  matrix_construct: {
    systemTitle: 'Red Pill Awakening, Bullet-Time & Agent Overwrites',
    summary:
      'Tributes who glimpse the underlying green code unlock Bullet-Time reflexes, while black-suited Agents hijack bodies inside the construct.',
    mechanics: [
      'Red Pill Awakened tributes bend simulation physics for superior evasion, lethal dodge counters, and combat bonuses.',
      'System Agents periodically overwrite nearby vessels or lock down corridors, forcing high-DEX escapes.',
    ],
  },
  springfield: {
    systemTitle: 'Sector 7G Radiation Mutations',
    summary:
      'Leaking nuclear waste from Springfield Power Plant mutates tributes who linger near the cooling towers and Lake Springfield.',
    mechanics: [
      'Tributes can develop Three Eyes (+1.0 combat perception bonus) or Radioactive Glowing Skin (+1.5 combat bonus) from Sector 7G exposure.',
      'Nuclear fallout hazards and eccentric Springfield events keep encounters unpredictable.',
    ],
  },
  shreks_swamp: {
    systemTitle: 'Swamp Territorial Roars & Fairytale Sidekicks',
    summary:
      'Rival tributes battle for dominion over the swamp while iconic fairytale companions can rally to lucky survivors.',
    mechanics: [
      'Tributes can earn loyal swamp companions (such as Puss in Boots, granting a +1.5 combat boost in duels).',
      'Ogre roars and mud-bog ambushes disrupt alliances across the outer swamp.',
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
    systemTitle: 'Sector Oxygen Reserves & Hull Decompression',
    summary:
      'Each outer station wing tracks independent oxygen levels that drop when hull breaches or sabotage occur.',
    mechanics: [
      'Live sector oxygen gauges appear directly on the Live Arena Map—low-oxygen zones force tributes to evacuate or suffocate.',
      'Micro-meteor strikes and airlock vents can decompress outer modules without warning.',
    ],
  },
  dune_arrakis: {
    systemTitle: 'Spice Melange Prescience, Stillsuits & Sandworms',
    summary:
      'Desert survival hinges on water discipline, Spice visions, and avoiding rhythmic footsteps that summon Shai-Hulud.',
    mechanics: [
      'Stillsuits conserve precious body moisture against Arrakis’s brutal dehydration rate.',
      'Inhaling Spice Melange grants prescient combat insight and evasion—at the risk of Spice withdrawal or sanity strain.',
      'Loud skirmishes and open-sand movement draw colossal Sandworms to erupt beneath the dunes.',
    ],
  },
  fallout_wasteland: {
    systemTitle: 'Radiation (RADs), Power Armor & Stimpaks',
    summary:
      'Irradiated ruins steadily build RAD exposure while pre-war Power Armor turns lucky scavengers into walking tanks.',
    mechanics: [
      'Radioactive dust and contaminated water accumulate RAD levels that impair health until purged with RadAway.',
      'Salvaged Power Armor grants massive defensive superiority in firefights and wasteland hazards.',
    ],
  },
  the_backrooms: {
    systemTitle: 'Noclip Warps, Almond Water & Liminal Entities',
    summary:
      'Reality itself is unstable—tributes can noclip unpredictably across levels or even clip through fatal attacks.',
    mechanics: [
      'Tributes facing death have a chance to spontaneously noclip into another liminal sector instead of dying immediately.',
      'Scavenging Almond Water restores sanity against the endless buzzing fluorescent dread of Level 0 and beyond.',
    ],
  },
  zelda_hyrule: {
    systemTitle: 'Heart Containers, Shrines & Champion Blessings',
    summary:
      'Ancient Sheikah Shrines grant extra Heart Containers and legendary Champion Blessings that turn the tide of battle.',
    mechanics: [
      'Extra Heart Containers and Mipha’s Grace can automatically save a tribute from an otherwise fatal blow.',
      'Urbosa’s Fury (+2.5 combat) and Daruk’s Protection (+1.5 combat) empower shrine victors in combat encounters.',
    ],
  },
  monster_tamer: {
    systemTitle: 'Creature Partners & Mid-Game Evolutions',
    summary:
      'Every tribute bonds with an elemental creature partner that fights beside them and evolves through battle experience.',
    mechanics: [
      'Tributes start with or capture creature companions that boost combat power and trigger unique tandem battle logs.',
      'Surviving fights and exploring habitats allows partners to evolve into stronger mid- and final-stage forms.',
    ],
  },
  living_leviathan: {
    systemTitle: 'Gastric Acid Tides & Leviathan Immune Purge',
    summary:
      'The arena itself is alive—digestive surges and massive white-cell antibodies sweep internal chambers.',
    mechanics: [
      'Periodic immune purges target tributes who linger too long in sensitive organ sectors.',
      'Rising gastric tides force rapid relocation toward higher cartilage ridges.',
    ],
  },
  sinking_ocean_liner: {
    systemTitle: 'Progressive Deck Flooding & Lifeboat Scarcity',
    summary:
      'With every passing day, lower decks submerge further beneath freezing Atlantic waters.',
    mechanics: [
      'Flooding intensifies phase by phase, raising drowning/hypothermia danger in lower compartments and driving survivors upward.',
      'Scarcity of dry shelter and lifejackets makes upper-deck control fiercely contested.',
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
  abandoned_waterpark: {
    systemTitle: 'Rogue Animatronic Patrols & Flooded Slides',
    summary:
      'Malfunctioning theme-park mascots roam the decaying lazy rivers and wave pools, hunting movement after dark.',
    mechanics: [
      'Tracked animatronic entities patrol outer sectors on the Live Arena Map, becoming especially lethal at night.',
    ],
  },
  alcatraz_prison: {
    systemTitle: 'Lockdown Searchlights & Riot Contraband',
    summary:
      'Sweeping guard-tower spotlights expose hiding tributes while hidden cellblock caches arm desperate inmates.',
    mechanics: [
      'Searchlight sweeps cancel stealth in targeted sectors and trigger automated lockdown hazards.',
      'Improvised contraband shivs and riot gear shape brutal close-quarters cellblock brawls.',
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
    systemTitle: 'Vampiric Blood-Curse & Nocturnal Predation',
    summary:
      'Ancient vampirism spreads through twilight ambushes, granting infected tributes terrifying strength after sundown.',
    mechanics: [
      'Vampiric tributes grow significantly deadlier during Night phases and heal vitality when claiming victims.',
    ],
  },
  lovecraft: {
    systemTitle: 'Eldritch Portals & Cosmic Sanity Erosion',
    summary:
      'Reality tears open into glowing cosmic rifts that steadily fracture tributes’ minds.',
    mechanics: [
      'Active Eldritch Portals appear on the Live Arena Map, inflicting sanity strain on anyone occupying that sector.',
      'High-insanity tributes risk erratic betrayals, hallucinations, or fatal eldritch visions.',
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
    systemTitle: 'Size-Shifting Potions & Queen of Hearts Bounties',
    summary:
      'Curious potions shrink or supersize tributes while the Queen of Hearts marks targets for execution.',
    mechanics: [
      'Giant tributes surge with +4.0 raw combat power; Tiny tributes lose −2.5 combat power but slip away easily.',
      'Claiming the Queen’s marked Bounty target awards massive favor and loot.',
    ],
  },
  nutcracker_kingdom: {
    systemTitle: 'Clockwork Wind-Up Tension',
    summary:
      'Tributes inside the enchanted toy kingdom must keep their clockwork tension wound or slow to a crawl.',
    mechanics: [
      'Dropping to low Wind-Up Tension inflicts a −2.0 combat penalty until rewound at camp.',
    ],
  },
  north_pole: {
    systemTitle: 'Naughty vs. Nice List Karma',
    summary:
      'Every heroic or cruel deed shifts each tribute’s standing on Santa’s ledger, influencing gift drops and coal traps.',
    mechanics: [
      'Nice-list tributes receive generous holiday supply drops; Naughty-list killers draw harsher winter retaliation.',
    ],
  },
  mirror_citadel: {
    systemTitle: 'Mirror-Double Reflections & Shifted Illusions',
    summary:
      'Crystalline corridors spawn deceptive mirror-doubles that confuse trackers and ambush careless wanderers.',
    mechanics: [
      'Active mirror anomalies appear on the Live Arena Map, distorting stealth checks and ambush rolls.',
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
    systemTitle: 'Shrunken-Scale Survival & Roaming House Cat',
    summary:
      'Inch-tall tributes cross towering kitchen counters while avoiding a colossal prowling house cat.',
    mechanics: [
      'The roaming House Cat moves between rooms on the Live Arena Map, threatening anyone caught in the open.',
    ],
  },
  jurassic_caldera: {
    systemTitle: 'Apex Dinosaurs & Prehistoric Ambush Zones',
    summary:
      'Roaming Tyrannosaurs and Velociraptor packs stalk the caldera alongside volcanic tar geysers.',
    mechanics: [
      'Apex dinosaur sightings shift between outer sectors, escalating encounter danger wherever they hunt.',
    ],
  },
  dragon_rider_peaks: {
    systemTitle: 'Dragon Taming Trials, Aerial Combat & Bond Evolution',
    summary:
      'Every tribute bonds with one of 24 distinct dragons (Lv 1–12) before the Bloodbath. Dragons replace conventional weapons completely and turn every clash into an aerial sky-dogfight.',
    mechanics: [
      'Pre-Game Dragon Taming Trials: Each tribute earns the trust of a unique named dragon across 8 Dragon Classes (Strike, Stoker, Boulder, Tidal, Mystery, Sharp, Apex Alpha, and Scrappy Hatchling).',
      'Strengths, Weaknesses & Weather Synergies: Night-Wraiths surge at Night, Skrills surge in Thunderstorms, Frostmaws dominate Freezing Nights but wilt in Heatwaves, Scaldrons rule Rain & Sea-Stack Fjords, Sonic Thunderdrums shatter Mystery camouflage, and Scrappy Hatchlings can score hilarious +4.0 Giant-Slayer upsets against Lv 10+ Apex Titans.',
      'Overhauled Aerial Dragon Combat: Every kill and wound features swooping dives, mid-air wing-locks, saddle-unseating breath salvos, and dragon-on-dragon dogfights.',
      'Loyal Dragon Rescues & Sky Actions: Dragons dive-fish for food, cook raw rations with dragonfire, fly silent recon, shield injured riders, snatch riders from one fatal blow per game, and deepen their Dragon-Rider Bond after real combat and Arena Event milestones.',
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
      'The One Ring can be discovered in the arena—granting stealth invisibility and formidable power while slowly tempting its bearer toward corruption and betrayal.',
      'Rivals who spot or suspect the Ring-bearer become intensely motivated to hunt and claim the Ring.',
    ];
    if (hasBoss) {
      mechanics.push(
        `A legendary roaming boss (${bossName}) stalks the caverns on the Live Arena Map, forcing perilous evasion checks in its sector.`
      );
    }
    if (isShadow) {
      mechanics.push(
        'The Shadow’s oppressive gaze steadily tests sanity and fuels ruthless aggression across outer sectors.'
      );
    }
    if (isElven) {
      mechanics.push(
        'Lingering Elven sanctuary grace occasionally mends wounds and calms madness for virtuous survivors.'
      );
    }
    return {
      systemTitle: 'Middle-Earth — The One Ring & Third Age Relics',
      summary:
        'Tolkien’s Third Age brings the corrupting temptation of the One Ring, legendary elven/dwarven steel, and realm-specific threats.',
      mechanics,
    };
  }
  return null;
}
