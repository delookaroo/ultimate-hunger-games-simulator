import type { ArmorDef, WeaponDef } from '../types';
import { HALO_ARMOR_DEFS, HALO_WEAPON_DEFS } from '../haloCatalog';

export const FRANCHISE_BIOME_WEAPONS: Record<string, WeaponDef> = {
  // The Capitol (Mockingjay)
  capitol_holo_rifle: { id: 'capitol_holo_rifle', name: 'Peacekeeper Pulse Rifle', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Holo-Sight Lock', traitDescription: 'Pierces 1 armor tier with precision bursts' },
  capitol_trident_baton: { id: 'capitol_trident_baton', name: 'Peacekeeper Shock Baton', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Arc Stun', traitDescription: 'Delivers high-voltage incapacitation shocks' },
  capitol_explosive_arrow: { id: 'capitol_explosive_arrow', name: 'Beetee Explosive Bow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Detonator Tip', traitDescription: 'Explosive arrowheads inflict fiery blasts' },
  capitol_rose_stiletto: { id: 'capitol_rose_stiletto', name: 'White-Rose Poison Stiletto', tier: 2, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'venom', traitLabel: 'Snow’s Toxin', traitDescription: 'Coated in odorless Capitol toxin' },

  // Star Wars (Tatooine)
  sw_lightsaber: { id: 'sw_lightsaber', name: 'Kyber Lightsaber', tier: 4, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Plasma Blade', traitDescription: 'Slices cleanly through armor (except pure Beskar) and deflects blaster bolts' },
  sw_darksaber: { id: 'sw_darksaber', name: 'The Darksaber', tier: 5, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Mandalorian Legacy', traitDescription: 'Unique ancient black-bladed lightsaber claimed in combat' },
  sw_saberstaff: { id: 'sw_saberstaff', name: 'Double-Bladed Saberstaff', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Twin Kyber Blades', traitDescription: 'Whirling double-ended plasma blades built for outnumbered duels' },
  sw_crossguard_saber: { id: 'sw_crossguard_saber', name: 'Crossguard Lightsaber', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Unstable Plasma Vent', traitDescription: 'Crackling side-vented plasma blade that shatters guards' },
  sw_beskar_spear: { id: 'sw_beskar_spear', name: 'Pure Beskar Spear', tier: 4, statType: 'either', damageType: 'puncture', style: 'melee', biomeTrait: 'reach', traitLabel: 'Saber-Resistant Beskar', traitDescription: 'Forged from pure Mandalorian Beskar—parries lightsabers cleanly' },
  sw_electro_staff: { id: 'sw_electro_staff', name: 'Phrik Electro-Staff', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Arc-Tip Parry', traitDescription: 'Electrified phrik staff capable of clashing with lightsabers' },
  sw_vibro_ax: { id: 'sw_vibro_ax', name: 'Hutt Guard Vibro-Ax', tier: 3, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Ultrasonic Cleaver', traitDescription: 'Heavy vibrating pole-ax favored by Jabba’s palace guards' },
  sw_dl44_blaster: { id: 'sw_dl44_blaster', name: 'DL-44 Heavy Blaster', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Smuggler Quick-Draw', traitDescription: 'Superheated blaster bolts sear on impact with rapid initiative' },
  sw_amban_disruptor: { id: 'sw_amban_disruptor', name: 'Amban Phase-Pulse Rifle', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Disintegration Pulse', traitDescription: 'Long-range Mandalorian disruptor that pierces heavy armor' },
  sw_bowcaster: { id: 'sw_bowcaster', name: 'Wookiee Bowcaster', tier: 4, statType: 'strength', damageType: 'puncture', style: 'ranged', biomeTrait: 'stagger', traitLabel: 'Plasma Quarrel', traitDescription: 'High-powered magnetic quarrel wrapped in explosive plasma' },
  sw_ee3_carbine: { id: 'sw_ee3_carbine', name: 'EE-3 Carbine Rifle', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Bounty Burst', traitDescription: 'Precision three-round burst blaster favored by Outer Rim hunters' },
  sw_e11_blaster: { id: 'sw_e11_blaster', name: 'E-11 Blaster Rifle', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Imperial Standard', traitDescription: 'Compact Imperial Sandtrooper carbine' },
  sw_cycler_rifle: { id: 'sw_cycler_rifle', name: 'Tusken Cycler Rifle', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'bleed', traitLabel: 'Solid Slugthrower', traitDescription: 'Long-range kinetic slug that bypasses lightsaber deflection' },
  sw_ion_blaster: { id: 'sw_ion_blaster', name: 'Jawa Ion Blaster', tier: 2, statType: 'dex', damageType: 'blunt', style: 'ranged', biomeTrait: 'shock', traitLabel: 'Ion EMP Surge', traitDescription: 'Overloads vehicles, droids, and deflector shields' },
  sw_gaffi_stick: { id: 'sw_gaffi_stick', name: 'Tusken Gaffi Stick', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Raider Club', traitDescription: 'Heavy hooked iron staff that breaks guard' },
  sw_vibroblade: { id: 'sw_vibroblade', name: 'Mandalorian Vibroblade', tier: 3, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Ultrasonic Edge', traitDescription: 'High-frequency vibrating edge causes deep wounds' },

  // Star Trek (U.S.S. Enterprise)
  st_phaser_rifle: { id: 'st_phaser_rifle', name: 'Type-3 Compression Phaser', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Nadion Beam', traitDescription: 'High-energy Starfleet phaser beam with lethal & heavy-stun settings' },
  st_batleth: { id: 'st_batleth', name: "Klingon Bat'leth", tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Honor Blade', traitDescription: 'Curved dual-pointed warblade that sunders shields and bypasses Borg energy adaptation' },
  st_mekleth: { id: 'st_mekleth', name: "Klingon Mek'leth", tier: 3, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Curved Shortsword', traitDescription: 'Compact one-handed Klingon war-blade built for close-quarters melee that bypasses Borg adaptation' },
  st_klingon_disruptor: { id: 'st_klingon_disruptor', name: 'Klingon Disruptor Pistol', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'sunder', traitLabel: 'Molecular Rupture', traitDescription: 'Fires volatile emerald disruptor bolts that shred personal shields and armor' },
  st_romulan_disruptor: { id: 'st_romulan_disruptor', name: 'Romulan Plasma Disruptor Rifle', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Tal Shiar Beam', traitDescription: 'High-output Romulan plasma disruptor that sears straight through heavy starship armor' },
  st_lirpa: { id: 'st_lirpa', name: 'Vulcan Lirpa', tier: 3, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Kal-if-fee Polearm', traitDescription: 'Fan-bladed Vulcan staff with lethal counter-reach and melee parity against Borg drones' },
  st_ahnwoon: { id: 'st_ahnwoon', name: 'Vulcan Ahn-woon', tier: 3, statType: 'dex', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Weighted Lash', traitDescription: 'Ancient Vulcan weighted cord that trips, disarms, and incapacitates opponents' },
  st_kartakin: { id: 'st_kartakin', name: "Jem'Hadar Kar'takin Polearm", tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Dominion Halberd', traitDescription: 'Long-hafted Dominion war-blade engineered for ferocious sweeping strikes' },
  st_hand_phaser: { id: 'st_hand_phaser', name: 'Type-2 Hand Phaser', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'shock', traitLabel: 'Heavy Stun', traitDescription: 'Versatile Starfleet sidearm supporting non-lethal Heavy Stun or lethal nadion beams' },
  st_borg_arm: { id: 'st_borg_arm', name: 'Borg Assimilation Arm', tier: 5, statType: 'strength', damageType: 'puncture', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Cybernetic Tubules', traitDescription: 'Salvaged Borg prosthetic weapon that crushes plating and ignores adaptive energy shields' },

  // Halo (Installation 04) — All 39 Halo Weapons (High-Tier Arsenal + Fist of Rukt)
  ...HALO_WEAPON_DEFS,

  // Shrek's Swamp
  shrek_ogre_club: { id: 'shrek_ogre_club', name: 'Swamp-Oak Ogre Club', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Ogre Smash', traitDescription: 'Massive mossy timber club' },
  shrek_puss_rapier: { id: 'shrek_puss_rapier', name: 'Feline Duelist Rapier', tier: 4, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'ambush', traitLabel: 'Swashbuckler Thrust', traitDescription: 'Blindingly quick lunging parry blade' },
  shrek_duloc_halberd: { id: 'shrek_duloc_halberd', name: 'Duloc Knight Halberd', tier: 3, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Palace Guard Reach', traitDescription: 'Long steel polearm forged for Duloc knights' },
  shrek_gingy_spatula: { id: 'shrek_gingy_spatula', name: 'Fairy Godmother Wand', tier: 3, statType: 'dex', damageType: 'blunt', style: 'ranged', biomeTrait: 'shock', traitLabel: 'Bibbidi Blast', traitDescription: 'Fires volatile fairy-tale hex sparks' },

  // Mortal Kombat (Outworld)
  mk_kunai_chain: { id: 'mk_kunai_chain', name: 'Hellfire Kunai Spear', tier: 4, statType: 'dex', damageType: 'puncture', style: 'thrown', biomeTrait: 'burn', traitLabel: 'Get Over Here', traitDescription: 'Chained kunai yanks targets into scorching melee' },
  mk_war_fans: { id: 'mk_war_fans', name: 'Edenian Steel Fans', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Razor Gale', traitDescription: 'Bladed ceremonial war fans slice with whirlwind speed' },
  mk_wrath_hammer: { id: 'mk_wrath_hammer', name: 'Shao Kahn Wrath Hammer', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Outworld Breaker', traitDescription: 'Shatters bone and armor alike' },
  mk_razor_hat: { id: 'mk_razor_hat', name: 'Shaolin Razor-Brim Hat', tier: 3, statType: 'dex', damageType: 'slash', style: 'thrown', biomeTrait: 'ambush', traitLabel: 'Spinning Brim', traitDescription: 'Thrown steel-edged hat slices cleanly and returns' },

  // Springfield (The Simpsons)
  simp_carbon_rod: { id: 'simp_carbon_rod', name: 'Inanimate Carbon Rod', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Sector 7G Glow', traitDescription: 'Heroic radioactive rod humming with nuclear static' },
  simp_bart_slingshot: { id: 'simp_bart_slingshot', name: 'El Barto Slingshot', tier: 2, statType: 'dex', damageType: 'blunt', style: 'ranged', biomeTrait: 'ambush', traitLabel: 'Prankster Shot', traitDescription: 'Pinpoint cherry-bomb & steel-marble shots' },
  simp_moe_shotgun: { id: 'simp_moe_shotgun', name: "Moe's Double-Barrel", tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'stagger', traitLabel: 'Tavern Clearance', traitDescription: 'Close-quarters tavern blast' },
  simp_itchy_mallet: { id: 'simp_itchy_mallet', name: 'Itchy & Scratchy Mallet', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Cartoon Wallop', traitDescription: 'Absurdly heavy slapstick mallet' },

  // The Matrix
  mtx_dual_pistols: { id: 'mtx_dual_pistols', name: 'Bullet-Time Dual Berettas', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'ambush', traitLabel: 'Lobby Shootout', traitDescription: 'Acrobatic dual-wield gunfire' },
  mtx_katana_code: { id: 'mtx_katana_code', name: 'Construct Zero-One Katana', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Code Slice', traitDescription: 'Cuts directly through simulated armor physics' },
  mtx_emp_blaster: { id: 'mtx_emp_blaster', name: 'Zion Lightning Rifle', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'shock', traitLabel: 'Sentinel Arc', traitDescription: 'High-voltage EMP discharge' },
  mtx_agent_deagle: { id: 'mtx_agent_deagle', name: 'Agent .50 Hand Cannon', tier: 4, statType: 'strength', damageType: 'puncture', style: 'ranged', biomeTrait: 'sunder', traitLabel: 'System Override', traitDescription: 'Bone-shattering heavy caliber rounds' },

  // Godzilla (Tokyo)
  gz_maser_cannon: { id: 'gz_maser_cannon', name: 'Portable Maser Beam Rifle', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'shock', traitLabel: 'Anti-Kaiju Beam', traitDescription: 'Experimental JSDF electromagnetic pulse rifle' },
  gz_oxygen_spear: { id: 'gz_oxygen_spear', name: 'Micro-Oxygen Harpoon', tier: 4, statType: 'strength', damageType: 'puncture', style: 'thrown', biomeTrait: 'armor_pierce', traitLabel: 'Decompression Tip', traitDescription: 'Pierces heavy plating with micro-oxygen bursts' },
  gz_katana_tokyo: { id: 'gz_katana_tokyo', name: 'Shibuya Steel Katana', tier: 3, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Razor Draw', traitDescription: 'Balanced urban survival blade' },
  gz_jsdf_carbine: { id: 'gz_jsdf_carbine', name: 'JSDF Tactical Carbine', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'reach', traitLabel: 'Evac Squad Fire', traitDescription: 'Reliable military rifle recovered from roadblocks' },

  // Batman (Gotham City)
  bat_batarangs: { id: 'bat_batarangs', name: 'Razor-Edge Batarangs', tier: 4, statType: 'dex', damageType: 'slash', style: 'thrown', biomeTrait: 'ambush', traitLabel: 'Shadow Throw', traitDescription: 'Silent curved blades thrown from rooftops' },
  bat_escrima: { id: 'bat_escrima', name: 'Electrified Escrima Sticks', tier: 4, statType: 'dex', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Taser Strike', traitDescription: 'High-voltage vigilante batons' },
  bat_freeze_gun: { id: 'bat_freeze_gun', name: 'Cryo-Freeze Cannon', tier: 4, statType: 'dex', damageType: 'blunt', style: 'ranged', biomeTrait: 'chill', traitLabel: 'Subzero Beam', traitDescription: 'Flash-freezes foes in brittle ice' },
  bat_crowbar_joker: { id: 'bat_crowbar_joker', name: 'Venom-Tipped Cane Blade', tier: 3, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'venom', traitLabel: 'Smilex Edge', traitDescription: 'Coated in laughing toxin' },

  // Spider-Man (NYC)
  spidey_web_shooters: { id: 'spidey_web_shooters', name: 'Impact Web-Shooters', tier: 4, statType: 'dex', damageType: 'blunt', style: 'ranged', biomeTrait: 'stagger', traitLabel: 'Web Snare', traitDescription: 'High-tensile polymer blasts immobilize rivals' },
  spidey_pumpkin_bombs: { id: 'spidey_pumpkin_bombs', name: 'Oscorp Pumpkin Bombs', tier: 4, statType: 'dex', damageType: 'slash', style: 'thrown', biomeTrait: 'burn', traitLabel: 'Goblin Detonation', traitDescription: 'Incendiary Oscorp spheres' },
  spidey_kraven_spear: { id: 'spidey_kraven_spear', name: "Kraven's Hunter Spear", tier: 3, statType: 'strength', damageType: 'puncture', style: 'melee', biomeTrait: 'reach', traitLabel: 'Apex Thrust', traitDescription: 'Balanced trophy-hunter polearm' },
  spidey_shocker_gauntlets: { id: 'spidey_shocker_gauntlets', name: 'Vibro-Shock Gauntlets', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Seismic Blast', traitDescription: 'Concussive vibration gauntlets' },

  // Middle-Earth (LOTR 12 Biomes Shared & Specialized Iconic Gear)
  lotr_sting_blade: { id: 'lotr_sting_blade', name: 'Elven Glow-Blade', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'ambush', traitLabel: 'Orc-Bane Gleam', traitDescription: 'First-Age Elven dagger that warns of ambushes' },
  lotr_anduril_sword: { id: 'lotr_anduril_sword', name: 'Númenórean Greatsword', tier: 5, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Flame of the West', traitDescription: 'Masterwork king-blade that cleaves plate' },
  lotr_elven_longbow: { id: 'lotr_elven_longbow', name: 'Galadhrim Longbow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'reach', traitLabel: 'Lothlórien Flight', traitDescription: 'Unmatched precision across woodland distances' },
  lotr_dwarven_axe: { id: 'lotr_dwarven_axe', name: 'Khazad-dûm War Axe', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Dwarven Cleave', traitDescription: 'Forged deep beneath the Misty Mountains' },
  lotr_morgul_blade: { id: 'lotr_morgul_blade', name: 'Morgul Wraith-Blade', tier: 4, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'venom', traitLabel: 'Wraith Rot', traitDescription: 'Cursed dark blade leaves freezing shadow poison' },
  lotr_rohan_spear: { id: 'lotr_rohan_spear', name: 'Riddermark Cavalry Spear', tier: 3, statType: 'either', damageType: 'puncture', style: 'melee', biomeTrait: 'reach', traitLabel: 'Rohirrim Charge', traitDescription: 'Long ash-hafted spear of the horse-lords' },
  lotr_uruk_cleaver: { id: 'lotr_uruk_cleaver', name: 'Isengard Uruk-hai Cleaver', tier: 3, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Spiked Hack', traitDescription: 'Brutal forged iron cleaver from the caverns of Orthanc' },
  lotr_wizard_staff: { id: 'lotr_wizard_staff', name: 'Istari Ash Staff', tier: 4, statType: 'either', damageType: 'blunt', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Arcane Flame', traitDescription: 'Channels blinding light and fire blasts' },
  lotr_hobbit_pan: { id: 'lotr_hobbit_pan', name: 'Cast-Iron Shire Skillet', tier: 2, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Second Breakfast', traitDescription: 'Surprisingly devastating in close-quarters brawls' },
  // Kingdoms of Men & Expanded Third Age Arsenal
  lotr_fountain_halberd: { id: 'lotr_fountain_halberd', name: 'Fountain Guard Halberd', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Citadel Guard', traitDescription: 'Silver-crested Gondorian polearm forged to hold the White Tree' },
  lotr_ithilien_bow: { id: 'lotr_ithilien_bow', name: 'Ithilien Ranger Longbow', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'ambush', traitLabel: 'Far-Sight Volley', traitDescription: 'Ash-wood ambush bow carried by Faramir’s Rangers of Ithilien' },
  lotr_gondor_sword: { id: 'lotr_gondor_sword', name: 'Gondorian Knight Broadsword', tier: 3, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'stagger', traitLabel: 'White Tree Steel', traitDescription: 'Well-balanced Citadel steel broadsword of Minas Tirith' },
  lotr_herugrim_sword: { id: 'lotr_herugrim_sword', name: 'Horse-Lord Broadsword', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Golden Hall Edge', traitDescription: 'Twin-horsed royal blade of Meduseld built for mounted sweeps' },
  lotr_rohan_javelins: { id: 'lotr_rohan_javelins', name: 'Riddermark War-Javelins', tier: 2, statType: 'dex', damageType: 'puncture', style: 'thrown', biomeTrait: 'reach', traitLabel: 'Steppe Volley', traitDescription: 'Ash-shafted cavalry javelins hurled across the Westfold plains' },
  lotr_uruk_crossbow: { id: 'lotr_uruk_crossbow', name: 'Isengard Heavy Crossbow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Siege Quarrel', traitDescription: 'Steel-prodded Uruk-hai crossbow built to punch through plate' },
  lotr_uruk_pike: { id: 'lotr_uruk_pike', name: 'Isengard Siege Pike', tier: 3, statType: 'strength', damageType: 'puncture', style: 'melee', biomeTrait: 'reach', traitLabel: 'White Hand Wall', traitDescription: 'Twelve-foot spiked iron pike forged to break cavalry charges' },
  lotr_bard_greatbow: { id: 'lotr_bard_greatbow', name: 'Esgaroth Yew Greatbow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Dragonslayer Draw', traitDescription: 'Heavy long-yew bow crafted in Lake-town to pierce thick armor' },
  lotr_lake_harpoon: { id: 'lotr_lake_harpoon', name: 'Long Lake Boarding Harpoon', tier: 3, statType: 'either', damageType: 'puncture', style: 'thrown', biomeTrait: 'bleed', traitLabel: 'Canal Hook', traitDescription: 'Barbed iron dock-harpoon wielded by Esgaroth bargemen' },
  lotr_barrow_blade: { id: 'lotr_barrow_blade', name: 'Westernesse Barrow-Blade', tier: 3, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Wraith-Bane', traitDescription: 'Runed Arnorian dagger wound with ancient spells against Ringwraiths' },
  lotr_glamdring_sword: { id: 'lotr_glamdring_sword', name: 'Gondolin Foe-Hammer', tier: 5, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'First-Age Gleam', traitDescription: 'Legendary Elven sword of Gondolin that glows cold blue near Orcs' },
  lotr_elven_glaive: { id: 'lotr_elven_glaive', name: 'Last Alliance Elven Glaive', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Rivendell Sweep', traitDescription: 'Graceful curved golden-hilted poleblade of the Elven vanguard' },
  lotr_mirkwood_knives: { id: 'lotr_mirkwood_knives', name: 'Woodland Guard Twin-Knives', tier: 3, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'ambush', traitLabel: 'Canopy Strike', traitDescription: 'Curved white-handled Wood-elf hunting blades built for silent strikes' },
  lotr_dwarven_warhammer: { id: 'lotr_dwarven_warhammer', name: 'Iron Hills War-Hammer', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Mountain Breaker', traitDescription: 'Heavy steel-hafted dwarven war-hammer that shatters shields and plate' },
  lotr_dwarven_mattock: { id: 'lotr_dwarven_mattock', name: 'Khazad-dûm Iron Mattock', tier: 3, statType: 'strength', damageType: 'puncture', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Deep Delver', traitDescription: 'Double-bitted dwarven miner’s battle pick forged in Moria' },
  lotr_mordor_flail: { id: 'lotr_mordor_flail', name: 'Black Tower Spiked Flail', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Nazgûl Crush', traitDescription: 'Chained black-iron morningstar flail swung with bone-breaking force' },
  lotr_haradrim_scimitar: { id: 'lotr_haradrim_scimitar', name: 'Haradrim Curved Scimitar', tier: 3, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Southron Arc', traitDescription: 'Swept Southron war-blade carried by the Mûmakil Serpent-Guard' },
  lotr_orc_scimitar: { id: 'lotr_orc_scimitar', name: 'Jagged Orcish Scimitar', tier: 2, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'infection_risk', traitLabel: 'Foul Iron', traitDescription: 'Hook-backed Mordor blade notched to leave foul, slow-healing gashes' },
  lotr_orcrist_sword: { id: 'lotr_orcrist_sword', name: 'Orcrist, Goblin-Cleaver', tier: 5, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Goblin-Cleaver', traitDescription: 'Single-edged Gondolin sword that gleams icy blue when Orcs draw near' },
  lotr_uruk_berserker_blade: { id: 'lotr_uruk_berserker_blade', name: 'Uruk-hai Berserker Greatsword', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Berserker Cleave', traitDescription: 'Massive iron slab-blade swung two-handed by Isengard berserkers' },
  lotr_easterling_halberd: { id: 'lotr_easterling_halberd', name: 'Easterling Gilded Halberd', tier: 4, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Rhûn Phalanx', traitDescription: 'Swept golden-steel polearm of the disciplined Easterling vanguard' },
  lotr_black_numenorean_mace: { id: 'lotr_black_numenorean_mace', name: 'Black Númenórean Dread-Mace', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Dark Authority', traitDescription: 'Spiked black-iron flanged mace forged in the shadow of Barad-dûr' },
  lotr_dwarven_crossbow: { id: 'lotr_dwarven_crossbow', name: 'Iron Hills Repeating Crossbow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Dwarven Quarrel', traitDescription: 'Gear-drawn dwarven steel crossbow built to punch through troll hide' },
  lotr_mirkwood_bow: { id: 'lotr_mirkwood_bow', name: 'Mirkwood Woodland Longbow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'ambush', traitLabel: 'Canopy Loose', traitDescription: 'Recurved pale-wood warbow carried by Thranduil’s Woodland Wardens' },
  lotr_ranger_greatsword: { id: 'lotr_ranger_greatsword', name: 'Dúnedain Ranger Longsword', tier: 3, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Northern Steel', traitDescription: 'Weathered Arnorian hand-and-a-half sword of the Rangers of the North' },
  lotr_shire_staff: { id: 'lotr_shire_staff', name: 'Shire Bounder Oak-Staff', tier: 2, statType: 'either', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Bounder Sweep', traitDescription: 'Iron-shod oak quarterstaff favored by Shire Bounders and travelers' },
  lotr_troll_club: { id: 'lotr_troll_club', name: 'Iron-Shod Troll War-Club', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Bone Crusher', traitDescription: 'Spiked timber-and-iron maul capable of caving in shields and helms' },
  lotr_gondor_lance: { id: 'lotr_gondor_lance', name: 'Swan-Knight Cavalry Lance', tier: 4, statType: 'strength', damageType: 'puncture', style: 'melee', biomeTrait: 'reach', traitLabel: 'Dol Amroth Charge', traitDescription: 'Silver-pennant war-lance carried by the Swan-Knights of Dol Amroth' },

  // Fantasy / Surreal / Genre (9 Biomes)
  grimm_huntsman_axe: { id: 'grimm_huntsman_axe', name: "Huntsman's Silver Axe", tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Wolf-Bane Edge', traitDescription: 'Heavy fairytale silver-edged woodaxe' },
  grimm_spindle_needle: { id: 'grimm_spindle_needle', name: 'Cursed Spindle Rapier', tier: 3, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'venom', traitLabel: 'Sleeping Prick', traitDescription: 'Inflicts drowsy fairytale toxin' },
  wond_vorpal_blade: { id: 'wond_vorpal_blade', name: 'Vorpal Blade', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Snicker-Snack', traitDescription: 'Slays Jabberwocks and pierces any armor' },
  wond_flamingo_mallet: { id: 'wond_flamingo_mallet', name: "Queen's Croquet Mallet", tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Off With Their Heads', traitDescription: 'Wildly unpredictable royal croquet club' },
  nut_tin_saber: { id: 'nut_tin_saber', name: 'Nutcracker Cavalry Saber', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Toymaker Steel', traitDescription: 'Gleaming ceremonial toy-soldier blade' },
  nut_windup_musket: { id: 'nut_windup_musket', name: 'Clockwork Toy Musket', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'stagger', traitLabel: 'Brass Shot', traitDescription: 'Fires spring-loaded brass marbles' },
  sub_third_rail_rod: { id: 'sub_third_rail_rod', name: 'Live Third-Rail Crowbar', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: '600-Volt Arc', traitDescription: 'Crackles with stolen subway rail current' },
  sub_rivet_gun: { id: 'sub_rivet_gun', name: 'Pneumatic Tunnel Rivet Gun', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Steel Spike', traitDescription: 'Drives railway spikes through plate' },
  cel_flaming_sword: { id: 'cel_flaming_sword', name: 'Seraphim Flaming Sword', tier: 4, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'burn', traitLabel: 'Solar Judgement', traitDescription: 'Radiant blade of celestial fire' },
  cel_sun_bow: { id: 'cel_sun_bow', name: 'Archangel Lightbow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Starlight Arrow', traitDescription: 'Arrows of pure starlight pierce shadows' },
  hades_bident: { id: 'hades_bident', name: 'Stygian Bident', tier: 4, statType: 'strength', damageType: 'puncture', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Underworld Prong', traitDescription: 'Twin-pronged dark iron fork of Hades' },
  hades_soul_scythe: { id: 'hades_soul_scythe', name: 'Thanatos Soul-Scythe', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Reaper Arc', traitDescription: 'Reaps mortal vitality on contact' },
  giant_sewing_needle: { id: 'giant_sewing_needle', name: 'Towering Sewing-Needle Lance', tier: 4, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'reach', traitLabel: 'Colossal Pin', traitDescription: 'Six-foot polished steel needle wielded as a lance' },
  giant_razor_blade: { id: 'giant_razor_blade', name: 'Box-Cutter Cleaver', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Kitchen Edge', traitDescription: 'Giant snapped utility blade' },
  giant_rubber_band_bow: { id: 'giant_rubber_band_bow', name: 'Paperclip & Rubberband Launcher', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'stagger', traitLabel: 'Elastic Snap', traitDescription: 'Launches sharpened thumbtacks across tabletops' },
  hive_chitin_scythe: { id: 'hive_chitin_scythe', name: 'Mantis Forelimb Scythe', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Serrated Snap', traitDescription: 'Razor-toothed giant insect raptorial blade' },
  hive_venom_stinger: { id: 'hive_venom_stinger', name: 'Hornet Stinger Pike', tier: 4, statType: 'either', damageType: 'puncture', style: 'melee', biomeTrait: 'venom', traitLabel: 'Paralytic Sting', traitDescription: 'Dripping with giant wasp neurotoxin' },

  // Dune: Arrakis Deep Desert
  dune_crysknife: { id: 'dune_crysknife', name: 'Fremen Crysknife', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Maker’s Tooth', traitDescription: 'Milky sandworm-tooth blade that slips cleanly past shields' },
  dune_maula_pistol: { id: 'dune_maula_pistol', name: 'Spring-Loaded Maula Pistol', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'venom', traitLabel: 'Poison Dart', traitDescription: 'Silent Fremen dart pistol coated in desert neurotoxin' },
  dune_lasgun: { id: 'dune_lasgun', name: 'Imperial Lasgun', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Continuous Beam', traitDescription: 'Searing coherent-light beam that slices rock and steel' },
  dune_kindjal: { id: 'dune_kindjal', name: 'Atreides Shield-Kindjal', tier: 3, statType: 'either', damageType: 'puncture', style: 'melee', biomeTrait: 'ambush', traitLabel: 'Slow Blade', traitDescription: 'Precision dueling short-blade built to penetrate Holtzman shields' },

  // Fallout: Capital Wasteland & Vaults
  fo_plasma_rifle: { id: 'fo_plasma_rifle', name: 'Enclave Plasma Rifle', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Gooify Bolt', traitDescription: 'Superheated green plasma bolts melt heavy armor' },
  fo_super_sledge: { id: 'fo_super_sledge', name: 'Rocket-Assisted Super Sledge', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Kinetic Thruster', traitDescription: 'Hydraulic warhammer with booster-assisted bone-crushing swing' },
  fo_laser_rifle: { id: 'fo_laser_rifle', name: 'AER9 Laser Rifle', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Microfusion Beam', traitDescription: 'Instantaneous Brotherhood energy beam' },
  fo_power_fist: { id: 'fo_power_fist', name: 'Pneumatic Power Fist', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Ram Impact', traitDescription: 'Piston-driven gauntlet that shatters ribs on contact' },

  // The Backrooms
  br_fluorescent_spear: { id: 'br_fluorescent_spear', name: 'Shattered Fluorescent Tube Lance', tier: 3, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'shock', traitLabel: 'Buzzing Glass', traitDescription: 'Crackling phosphor-glass spear humming at 60Hz' },
  br_fire_axe: { id: 'br_fire_axe', name: 'Level 0 Emergency Fire Axe', tier: 3, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Drywall Breacher', traitDescription: 'Red-painted steel fire axe pried from a liminal stairwell' },
  br_liquid_pain_flask: { id: 'br_liquid_pain_flask', name: 'Liquid-Pain Caustic Vial', tier: 3, statType: 'dex', damageType: 'puncture', style: 'thrown', biomeTrait: 'venom', traitLabel: 'Liminal Burn', traitDescription: 'Crimson Backrooms reagent that sears on contact' },
  br_pipe_wrench: { id: 'br_pipe_wrench', name: 'Level 2 Steam-Pipe Wrench', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Pipe Dreams', traitDescription: 'Heavy cast-iron maintenance wrench from the boiler corridors' },

  // Hyrule: Shattered Kingdom
  zelda_master_sword: { id: 'zelda_master_sword', name: 'Blade of Evil’s Bane', tier: 4, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'armor_pierce', traitLabel: 'Sacred Beam', traitDescription: 'Legendary gleaming broadsword that banishes malice' },
  zelda_ancient_bow: { id: 'zelda_ancient_bow', name: 'Sheikah Ancient Bow', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'shock', traitLabel: 'Guardian Arrow', traitDescription: 'Blue-energy Sheikah arrows fly dead-straight at long range' },
  zelda_goron_claymore: { id: 'zelda_goron_claymore', name: 'Goron Boulder Breaker', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Volcanic Smash', traitDescription: 'Massive volcanic-iron greatsword forged inside Death Mountain' },
  zelda_boomerang: { id: 'zelda_boomerang', name: 'Gale-Force Lizal Boomerang', tier: 3, statType: 'dex', damageType: 'slash', style: 'thrown', biomeTrait: 'ambush', traitLabel: 'Returning Arc', traitDescription: 'Curved returning war-blade that catches foes off-guard' },

  // Monster-Tamer Wilderness
  mt_capture_sling: { id: 'mt_capture_sling', name: 'Prism-Orb Capture Launcher', tier: 3, statType: 'dex', damageType: 'blunt', style: 'ranged', biomeTrait: 'shock', traitLabel: 'Stasis Pulse', traitDescription: 'Launches kinetic capture capsules that stun wild beasts and rivals' },
  mt_thunder_rod: { id: 'mt_thunder_rod', name: 'Volt-Crystal Tamer Staff', tier: 4, statType: 'either', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Chain Spark', traitDescription: 'Channeling rod charged by elemental gym crystals' },
  mt_flame_blade: { id: 'mt_flame_blade', name: 'Ember-Fang Scimitar', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'burn', traitLabel: 'Flare Slash', traitDescription: 'Searing elemental blade forged from shed monster talons' },
  mt_vine_whip: { id: 'mt_vine_whip', name: 'Razor-Leaf Lash', tier: 3, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Overgrowth', traitDescription: 'Living thorn-vine whip that strikes from afar' },

  // Inside a Living Leviathan
  lev_bone_glaive: { id: 'lev_bone_glaive', name: 'Serrated Rib-Bone Glaive', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Ivory Saw', traitDescription: 'Jagged pale bone polearm carved from a cracked leviathan rib' },
  lev_bile_sprayer: { id: 'lev_bile_sprayer', name: 'Pressurized Bile Gland', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'venom', traitLabel: 'Digestive Acid', traitDescription: 'Ruptured gastric sac firing corrosive golden bile' },
  lev_nerve_whip: { id: 'lev_nerve_whip', name: 'Bio-Electric Synapse Lash', tier: 4, statType: 'dex', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Neural Surge', traitDescription: 'Severed glowing nerve fiber crackling with bio-electricity' },
  lev_harpoon_relic: { id: 'lev_harpoon_relic', name: 'Swallowed Whaler’s Harpoon', tier: 4, statType: 'strength', damageType: 'puncture', style: 'thrown', biomeTrait: 'armor_pierce', traitLabel: 'Barbed Iron', traitDescription: 'Ancient iron whaling harpoon salvaged from the gullet' },

  // Sinking Luxury Ocean Liner
  ship_flare_gun: { id: 'ship_flare_gun', name: 'Bridge Brass Flare Pistol', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'burn', traitLabel: 'Magnesium Flare', traitDescription: 'Blinding maritime distress flare that ignites on impact' },
  ship_fire_axe: { id: 'ship_fire_axe', name: 'Bulkhead Crash Axe', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Watertight Breach', traitDescription: 'Heavy naval steel axe built to chop jammed cabin doors' },
  ship_coal_shovel: { id: 'ship_coal_shovel', name: 'Boiler-Room Stoker Pike', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Furnace Iron', traitDescription: 'Soot-blackened steel furnace poker from Deck F' },
  ship_officer_revolver: { id: 'ship_officer_revolver', name: 'First-Officer Webley Revolver', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Bridge Sidearm', traitDescription: 'Issued to senior deck officers to guard the lifeboats' },

  // Microscopic Petri Dish
  petri_phage_lance: { id: 'petri_phage_lance', name: 'Bacteriophage Injector Lance', tier: 4, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'venom', traitLabel: 'Viral Lysis', traitDescription: 'Crystalline phage-tail spear that injects lytic enzymes' },
  petri_glass_shard: { id: 'petri_glass_shard', name: 'Micro-Slide Cover-Slip Blade', tier: 4, statType: 'dex', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Microtome Edge', traitDescription: 'Monomolecular glass sliver sharper than surgical steel' },
  petri_cilia_whip: { id: 'petri_cilia_whip', name: 'Flagellum Whip-Cord', tier: 3, statType: 'dex', damageType: 'blunt', style: 'melee', biomeTrait: 'reach', traitLabel: 'Fluid Snap', traitDescription: 'Bio-motorized cellular whip that lashes across agar' },
  petri_enzyme_glob: { id: 'petri_enzyme_glob', name: 'Lysosome Enzyme Pod', tier: 3, statType: 'dex', damageType: 'puncture', style: 'thrown', biomeTrait: 'burn', traitLabel: 'Cellular Dissolve', traitDescription: 'Volatile digestive vesicle that bursts on impact' },

  // Abandoned Waterpark & Pier
  park_coaster_chain: { id: 'park_coaster_chain', name: 'Rusted Lift-Hill Chain Flail', tier: 4, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Steel Links', traitDescription: 'Heavy greased roller-coaster tow chain swung with brutal force' },
  park_neon_bat: { id: 'park_neon_bat', name: 'High-Voltage Neon Sign Rod', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'shock', traitLabel: 'Boardwalk Arc', traitDescription: 'Live transformer tube ripped from the arcade marquee' },
  park_ticket_harpoon: { id: 'park_ticket_harpoon', name: 'Carnival Ring-Toss Dart Gun', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'ambush', traitLabel: 'Midway Rigged', traitDescription: 'Modified boardwalk air-rifle firing sharpened steel pegs' },
  park_lifeguard_hook: { id: 'park_lifeguard_hook', name: 'Sharpened Lifeguard Pole-Hook', tier: 3, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'reach', traitLabel: 'Wave-Pool Reach', traitDescription: 'Aluminum rescue hook ground to a wicked curving point' },

  // Alcatraz Island Penitentiary
  alc_guard_shotgun: { id: 'alc_guard_shotgun', name: 'Watchtower Riot Shotgun', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'stagger', traitLabel: 'Cellblock Clear', traitDescription: 'Heavy pump-action guard shotgun from the armory locker' },
  alc_riot_baton: { id: 'alc_riot_baton', name: 'Weighted Correctional Baton', tier: 3, statType: 'strength', damageType: 'blunt', style: 'melee', biomeTrait: 'stagger', traitLabel: 'Lockdown Blow', traitDescription: 'Steel-core warden baton built to break prison riots' },
  alc_prison_shiv: { id: 'alc_prison_shiv', name: 'Sharpened Mess-Hall Shiv', tier: 3, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'ambush', traitLabel: 'Hidden Shank', traitDescription: 'Concealed contraband steel blade honed on concrete' },
  alc_tower_rifle: { id: 'alc_tower_rifle', name: 'Bay-Watch Sniper Carbine', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Spotlight Shot', traitDescription: 'Long-range watchtower marksman rifle' },

  // Tropical Island Paradise
  trop_coral_spear: { id: 'trop_coral_spear', name: 'Reef-Coral Fishing Trident', tier: 4, statType: 'dex', damageType: 'puncture', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Serrated Reef', traitDescription: 'Barbed hardwood spear tipped with razor-edged fire coral' },
  trop_obsidian_macuahuitl: { id: 'trop_obsidian_macuahuitl', name: 'Volcanic-Glass Palm Club', tier: 4, statType: 'strength', damageType: 'slash', style: 'melee', biomeTrait: 'sunder', traitLabel: 'Volcanic Edge', traitDescription: 'Heavy ironwood paddle inlaid with black volcanic basalt teeth' },
  trop_bamboo_blowgun: { id: 'trop_bamboo_blowgun', name: 'Poison-Dart Bamboo Blowgun', tier: 3, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'venom', traitLabel: 'Dart-Frog Toxin', traitDescription: 'Silent rainforest cane tube firing venom-coated palm spines' },
  trop_machete: { id: 'trop_machete', name: 'Castaway Cane Machete', tier: 3, statType: 'either', damageType: 'slash', style: 'melee', biomeTrait: 'bleed', traitLabel: 'Jungle Cleave', traitDescription: 'Salt-pitted steel survival blade salvaged from the shipwreck' },
  trop_harpoon_sling: { id: 'trop_harpoon_sling', name: 'Hawaiian Reef-Sling Harpoon', tier: 4, statType: 'dex', damageType: 'puncture', style: 'ranged', biomeTrait: 'armor_pierce', traitLabel: 'Tidal Piercer', traitDescription: 'Elastic spear-sling built to punch through shark hide and armor' },
};

export const FRANCHISE_BIOME_ARMORS: Record<string, ArmorDef> = {
  capitol_peacekeeper_armor: { id: 'capitol_peacekeeper_armor', name: 'Capitol White Peacekeeper Plate', tier: 4 },
  capitol_rebel_vest: { id: 'capitol_rebel_vest', name: 'District 13 Tactical Armor', tier: 3 },
  sw_beskar_plate: { id: 'sw_beskar_plate', name: 'Mandalorian Beskar Cuirass', tier: 4 },
  sw_bounty_durasteel: { id: 'sw_bounty_durasteel', name: 'Bounty Hunter Durasteel Plate', tier: 3 },
  sw_trooper_plastoid: { id: 'sw_trooper_plastoid', name: 'Stormtrooper Plastoid Armor', tier: 3 },
  sw_force_robes: { id: 'sw_force_robes', name: 'Armored Force-Adept Robes', tier: 2 },
  sw_tusken_wraps: { id: 'sw_tusken_wraps', name: 'Tusken Desert Wraps', tier: 1 },
  st_starfleet_vest: { id: 'st_starfleet_vest', name: 'Starfleet Tactical Field Suit', tier: 3 },
  st_klingon_mail: { id: 'st_klingon_mail', name: 'Klingon Warrior Plate', tier: 4 },
  ...HALO_ARMOR_DEFS,
  shrek_knight_plate: { id: 'shrek_knight_plate', name: 'Duloc Tourney Plate', tier: 3 },
  mk_outworld_plate: { id: 'mk_outworld_plate', name: 'Outworld Warlord Armor', tier: 4 },
  simp_hazmat_suit: { id: 'simp_hazmat_suit', name: 'Springfield Nuclear Hazmat Suit', tier: 3 },
  mtx_trench_weave: { id: 'mtx_trench_weave', name: 'Construct Ballistic Trenchcoat', tier: 3 },
  gz_jsdf_rig: { id: 'gz_jsdf_rig', name: 'JSDF Anti-Fallout Rig', tier: 3 },
  bat_kevlar_cowl: { id: 'bat_kevlar_cowl', name: 'WayneTech Nomex Batsuit', tier: 4 },
  spidey_oscorp_weave: { id: 'spidey_oscorp_weave', name: 'Oscorp Impact Spider-Weave', tier: 4 },
  lotr_mithril_shirt: { id: 'lotr_mithril_shirt', name: 'Mithril-Mail Shirt', tier: 4 },
  lotr_gondor_plate: { id: 'lotr_gondor_plate', name: 'Citadel Guard Steel Plate', tier: 3 },
  lotr_gondor_shield_plate: { id: 'lotr_gondor_shield_plate', name: 'Fountain Guard Tower-Plate', tier: 4 },
  lotr_elven_cloak: { id: 'lotr_elven_cloak', name: 'Lothlórien Leaf-Weave Mail', tier: 3 },
  lotr_uruk_iron: { id: 'lotr_uruk_iron', name: 'Isengard Forged Iron Plate', tier: 3 },
  lotr_rohan_scale: { id: 'lotr_rohan_scale', name: 'Rohirrim Scale Hauberk', tier: 3 },
  lotr_laketown_coat: { id: 'lotr_laketown_coat', name: 'Fur-Lined Lake-Guard Coat', tier: 2 },
  lotr_dwarven_plate: { id: 'lotr_dwarven_plate', name: 'Erebor Forged Iron-Plate', tier: 4 },
  lotr_rangers_leather: { id: 'lotr_rangers_leather', name: 'Dúnedain Ranger Leathers', tier: 2 },
  lotr_woodland_mail: { id: 'lotr_woodland_mail', name: 'Woodland Realm Guard Mail', tier: 3 },
  lotr_easterling_plate: { id: 'lotr_easterling_plate', name: 'Easterling Gilded Scale-Plate', tier: 3 },
  lotr_mordor_black_iron: { id: 'lotr_mordor_black_iron', name: 'Black Gate Forged Plate', tier: 4 },
  lotr_haradrim_scale: { id: 'lotr_haradrim_scale', name: 'Haradrim Serpent-Guard Scale', tier: 2 },
  lotr_swan_knight_plate: { id: 'lotr_swan_knight_plate', name: 'Dol Amroth Swan-Knight Plate', tier: 4 },
  lotr_iron_hills_mail: { id: 'lotr_iron_hills_mail', name: 'Iron Hills Heavy Ring-Mail', tier: 3 },
  grimm_briar_coat: { id: 'grimm_briar_coat', name: 'Enchanted Huntsman Jerkin', tier: 3 },
  wond_card_cuirass: { id: 'wond_card_cuirass', name: 'Spade-Guard Lacquered Plate', tier: 3 },
  nut_tin_cuirass: { id: 'nut_tin_cuirass', name: 'Painted Tin-Soldier Cuirass', tier: 3 },
  sub_transit_vest: { id: 'sub_transit_vest', name: 'Reinforced Transit-Worker Vest', tier: 3 },
  cel_aureole_plate: { id: 'cel_aureole_plate', name: 'Aureole Seraphim Plate', tier: 4 },
  hades_stygian_mail: { id: 'hades_stygian_mail', name: 'Stygian Bronze Cuirass', tier: 4 },
  giant_thimble_helm: { id: 'giant_thimble_helm', name: 'Brass Thimble & Button Mail', tier: 3 },
  hive_chitin_plate: { id: 'hive_chitin_plate', name: 'Goliath Beetle Carapace', tier: 4 },

  // Wave 2 Biomes Armors
  dune_stillsuit: { id: 'dune_stillsuit', name: 'Fremen Desert Stillsuit', tier: 3 },
  dune_sardaukar_plate: { id: 'dune_sardaukar_plate', name: 'Sardaukar Imperial Armor', tier: 4 },
  fo_vault_suit: { id: 'fo_vault_suit', name: 'Armored Vault-Tec Jumpsuit', tier: 3 },
  fo_t51_power_armor: { id: 'fo_t51_power_armor', name: 'T-51b Power Armor Frame', tier: 4 },
  br_meg_vest: { id: 'br_meg_vest', name: 'M.E.G. Explorer Hazmat Rig', tier: 3 },
  zelda_champion_tunic: { id: 'zelda_champion_tunic', name: 'Hylian Champion’s Tunic & Shield', tier: 4 },
  zelda_zora_mail: { id: 'zelda_zora_mail', name: 'Zora Silver-Scale Armor', tier: 3 },
  mt_ranger_gear: { id: 'mt_ranger_gear', name: 'Elemental Tamer Field Harness', tier: 3 },
  lev_cartilage_plate: { id: 'lev_cartilage_plate', name: 'Calcified Leviathan Cartilage', tier: 4 },
  ship_cork_lifevest: { id: 'ship_cork_lifevest', name: 'Reinforced Canvas Cork Lifejacket', tier: 2 },
  ship_officer_greatcoat: { id: 'ship_officer_greatcoat', name: 'Heavy Wool Bridge Greatcoat', tier: 3 },
  petri_biofilm_shell: { id: 'petri_biofilm_shell', name: 'Polysaccharide Biofilm Coat', tier: 3 },
  park_mascot_shell: { id: 'park_mascot_shell', name: 'Fiberglass Mascot Torso Shell', tier: 3 },
  alc_riot_vest: { id: 'alc_riot_vest', name: 'Alcatraz Guard Ballistic Vest', tier: 4 },
  trop_shell_armor: { id: 'trop_shell_armor', name: 'Woven Palm & Tortoiseshell Brigandine', tier: 3 },
  trop_conquistador_cuirass: { id: 'trop_conquistador_cuirass', name: 'Barnacle-Crusted Shipwreck Cuirass', tier: 4 },
};
