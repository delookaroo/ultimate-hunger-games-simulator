import { EngineState, LocationId, LogEntry, TributeState, WEAPONS } from './types';
import { getPronouns } from './weaponsAndText';

export type HolodeckSeries = 'TOS' | 'TNG' | 'DS9' | 'VOY';

export type HolodeckProgramId =
  | 'dixon_hill_noir'
  | 'sherlock_whitechapel'
  | 'vic_fontaine_vegas'
  | 'alamo_bastion'
  | 'captain_proton_fortress'
  | 'fair_haven_village'
  | 'shore_leave_camelot'
  | 'magna_roma_colosseum';

export interface HolodeckProgramEventDef {
  eventName: string;
  introText: string;
  verbDeath: string;
  failPhrase: string;
  escapePhrase: string;
  injuryKind: 'burn' | 'blunt' | 'claw_gash' | 'poison' | 'str_check';
  bannerKey: string;
}

export interface HolodeckProgramDef {
  id: HolodeckProgramId;
  series: HolodeckSeries;
  name: string;
  shortLabel: string;
  subtitle: string;
  bannerKey: string;
  accentHex: string;
  mechanicSummary: string;
  combatBonus: (t: TributeState) => number;
  transitionLog: string;
  arenaEvent: HolodeckProgramEventDef;
}

export const HOLODECK_PROGRAMS: HolodeckProgramDef[] = [
  {
    id: 'dixon_hill_noir',
    series: 'TNG',
    name: "Dixon Hill's 1941 San Francisco",
    shortLabel: '1941 Noir City',
    subtitle: 'Rain-slick alleys, jazz speakeasies & Cyrus Redblock’s tommy-gun syndicate',
    bannerKey: 'holodeck_dixon_hill_noir',
    accentHex: '#F59E0B',
    mechanicSummary: 'Noir Shadowplay: CHA/INT 2+ tributes gain +0.8 combat edge in alley ambushes; safeties-off lead slugs pierce energy defenses.',
    combatBonus: (t) => (t.cha >= 2 || t.int >= 2 ? 0.8 : 0),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — TNG): Golden holographic gridlines ripple into rain-drenched 1941 San Francisco! Neon speakeasy signs flicker over wet cobblestones as vintage Packards rumble past Dixon Hill’s office.',
    arenaEvent: {
      eventName: "Cyrus Redblock's 1941 Syndicate Raid",
      introText:
        'Tires screech across rain-slick holographic asphalt as Cyrus Redblock’s armored 1941 Packards corner Deck 11—Tommy guns blazing with safety protocols completely offline!',
      verbDeath: 'gunned down by Cyrus Redblock’s holographic mobsters',
      failPhrase: 'is pinned behind shattered neon glass under a hail of safety-off Tommy-gun fire',
      escapePhrase: 'dives down a steamy speakeasy cellar stair to evade the mobsters',
      injuryKind: 'claw_gash',
      bannerKey: 'holodeck_ev_dixon_hill_noir',
    },
  },
  {
    id: 'sherlock_whitechapel',
    series: 'TNG',
    name: "Sherlock's 1895 Whitechapel Fog",
    shortLabel: '1895 London Fog',
    subtitle: 'Gaslight cobblestones, pea-soup fog & sentient Professor Moriarty traps',
    bannerKey: 'holodeck_sherlock_whitechapel',
    accentHex: '#38BDF8',
    mechanicSummary: 'Gaslight Deductions: INT 2+ tributes gain +1.0 tactical edge & Tricorder salvage; dense Victorian fog conceals traps.',
    combatBonus: (t) => (t.int >= 2 ? 1.0 : 0),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — TNG): The holographic grid dissolves into gaslit 1895 Victorian London! Choking Thames fog curls around Baker Street carriage lamps as Professor Moriarty’s rogue subroutine awakens.',
    arenaEvent: {
      eventName: "Moriarty's Sentient Arch Lockout",
      introText:
        'The holographic arch vanishes behind brick mortar! A sentient Professor Moriarty hijacks Deck 11’s computer, flooding Whitechapel in blinding fog and unleashing armed Victorian footpads!',
      verbDeath: 'outmaneuvered and slain inside Moriarty’s lethal Victorian trap',
      failPhrase: 'walks straight into Moriarty’s rigged gaslight snare in the blinding fog',
      escapePhrase: 'cracks Moriarty’s clockwork cipher and forces open a foggy side-alley',
      injuryKind: 'blunt',
      bannerKey: 'holodeck_ev_sherlock_whitechapel',
    },
  },
  {
    id: 'vic_fontaine_vegas',
    series: 'DS9',
    name: "Vic Fontaine's 1962 Las Vegas Lounge",
    shortLabel: '1962 Vegas Lounge',
    subtitle: 'Velvet casino showroom, swing jazz sanctuary & Frankie Eyes’s mob',
    bannerKey: 'holodeck_vic_fontaine_vegas',
    accentHex: '#EC4899',
    mechanicSummary: 'Rat-Pack Composure: Swing lounge eases insanity & awards CHA 2+ tributes sponsor chips (+0.6 combat poise).',
    combatBonus: (t) => (t.cha >= 2 ? 0.6 : 0),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — DS9): Brass horns swell as Deck 11 transforms into Vic Fontaine’s glittering 1962 Las Vegas Lounge—velvet booths, roulette tables, and neon marquee lights humming beneath a desert starfield.',
    arenaEvent: {
      eventName: "Frankie Eyes's Casino Showroom Takedown",
      introText:
        'The swing band cuts dead as Frankie Eyes’s armed 1962 syndicate storms Vic’s Lounge—shattering crystal chandeliers and sweeping the velvet casino floor with safeties-off gunfire!',
      verbDeath: 'cut down in Frankie Eyes’s Las Vegas showroom shootout',
      failPhrase: 'is caught crossing the marble casino floor when mob enforcers open fire',
      escapePhrase: 'flips a heavy mahogany blackjack table for cover and slips backstage',
      injuryKind: 'burn',
      bannerKey: 'holodeck_ev_vic_fontaine_vegas',
    },
  },
  {
    id: 'alamo_bastion',
    series: 'DS9',
    name: '1836 Alamo Frontier Bastion',
    shortLabel: '1836 Alamo Fort',
    subtitle: 'O’Brien & Bashir’s besieged adobe mission walls & black-powder parapets',
    bannerKey: 'holodeck_alamo_bastion',
    accentHex: '#D97706',
    mechanicSummary: 'Fortified Ramparts: Defenders & teams gain +1.0 combat grit along the adobe battlements and close-quarters trenches.',
    combatBonus: (t) => (t.teamId ? 1.0 : t.str >= 3 ? 0.7 : 0),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — DS9): Dust and bugle calls sweep Deck 11 as Miles O’Brien’s 1836 Alamo Frontier Bastion materializes—sun-baked adobe walls, wooden palisades, and black-powder cannon embrasures under a blazing Texas sky.',
    arenaEvent: {
      eventName: "Dawn Artillery Barrage on the Alamo",
      introText:
        'Bugles scream across the holographic prairie as massive iron cannons unleash a relentless dawn barrage—blasting chunks of adobe parapet across the Alamo courtyard!',
      verbDeath: 'buried beneath collapsing adobe ramparts in the Alamo cannonade',
      failPhrase: 'is blasted off the timber parapet when a holographic cannonball detonates a powder keg',
      escapePhrase: 'vaults into a reinforced stone chapel archway as masonry rains down',
      injuryKind: 'str_check',
      bannerKey: 'holodeck_ev_alamo_bastion',
    },
  },
  {
    id: 'captain_proton_fortress',
    series: 'VOY',
    name: "Captain Proton's 1939 Retro-Sci-Fi Fortress",
    shortLabel: '1939 Retro Fortress',
    subtitle: 'Monochrome B-movie rocket lab, Dr. Chaotica’s death-ray & Satan’s Robot',
    bannerKey: 'holodeck_captain_proton_fortress',
    accentHex: '#A3A3A3',
    mechanicSummary: 'Silver-Screen Pulp: High-DEX & energy-weapon fighters gain +0.9 pulp-hero edge inside Dr. Chaotica’s crackling Tesla lab.',
    combatBonus: (t) => (t.dex >= 3 || t.weaponId.includes('phaser') || t.weaponId.includes('disruptor') ? 0.9 : 0),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — VOY): Color drains completely into dramatic 1939 black-and-white cinema! Towering Tesla coils crackle inside Dr. Chaotica’s Fortress of Doom as Captain Proton’s silver rocketship rests on the gantry.',
    arenaEvent: {
      eventName: "Dr. Chaotica's Death-Ray & Satan's Robot Rampage",
      introText:
        'Maniacal laughter booms across monochrome Deck 11! Dr. Chaotica fires his towering lightning death-ray while a towering tin-plated Satan’s Robot stomps across the laboratory floor!',
      verbDeath: 'vaporized by Dr. Chaotica’s safety-off monochrome death-ray',
      failPhrase: 'is cornered between crackling Tesla arcs and Satan’s Robot’s iron pincers',
      escapePhrase: 'swings across a hanging lab cable and shorts out the B-movie control lever',
      injuryKind: 'burn',
      bannerKey: 'holodeck_ev_captain_proton_fortress',
    },
  },
  {
    id: 'fair_haven_village',
    series: 'VOY',
    name: 'Fair Haven 1890s Irish Coastal Village',
    shortLabel: '1890s Fair Haven',
    subtitle: 'Storm-lashed Atlantic cliffs, cobblestone square & Sullivan’s warm pub',
    bannerKey: 'holodeck_fair_haven_village',
    accentHex: '#10B981',
    mechanicSummary: 'Coastal Hearth & Gale: Sullivan’s Pub restores warmth/herbs; agile DEX 2+ tributes gain +0.7 footing on slick cobblestones.',
    combatBonus: (t) => (t.dex >= 2 ? 0.7 : 0),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — VOY): Salt spray and fiddle music roll through Deck 11 as Voyager’s 1890s Irish coastal village of Fair Haven materializes—stone cottages, lantern-lit Sullivan’s Pub, and crashing emerald sea cliffs.',
    arenaEvent: {
      eventName: 'Fair Haven Rogue Atlantic Tempest',
      introText:
        'Glitching weather subroutines crank Fair Haven’s ocean gale to hurricane force! Towering icy breakers smash over the stone seawall while lightning splinters the village roofs!',
      verbDeath: 'swept off the storm-lashed Fair Haven seawall into icy breakers',
      failPhrase: 'is hammered by airborne roof slate and crashing Atlantic surf along the quay',
      escapePhrase: 'bars the oak shutters of Sullivan’s Pub and rides out the howling squall',
      injuryKind: 'str_check',
      bannerKey: 'holodeck_ev_fair_haven_village',
    },
  },
  {
    id: 'shore_leave_camelot',
    series: 'TOS',
    name: 'Shore Leave — Medieval Tournament Clearing',
    shortLabel: 'Shore Leave Glade',
    subtitle: 'TOS Omicron Delta meadow where thoughts manifest into real knights & relics',
    bannerKey: 'holodeck_shore_leave_camelot',
    accentHex: '#6366F1',
    mechanicSummary: 'Thought Manifestation: Calm tributes (low insanity) manifest supplies & +0.8 focus; paranoid tributes spawn hostile illusions!',
    combatBonus: (t) => ((t.insanityPoints ?? 0) <= 1 ? 0.8 : -0.4),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — TOS): Sunlit willow trees and silk medieval banners unfold across Deck 11—recreating the uncanny Omicron Delta Shore Leave planet where stray thoughts instantly materialize into solid reality!',
    arenaEvent: {
      eventName: 'Shore Leave Nightmare Manifestation Cascade',
      introText:
        'Subterranean illusion engines spike into redline! Terrified stray thoughts materialize all at once—charging armored Black Knights, roaring Bengal tigers, and a strafing vintage biplane tear across the sunlit glade!',
      verbDeath: 'run down by a manifested Black Knight in the Shore Leave glade',
      failPhrase: 'panics as their own darkest fears materialize into charging iron-clad horsemen',
      escapePhrase: 'clears their mind beneath the willows until the lethal illusions flicker out',
      injuryKind: 'claw_gash',
      bannerKey: 'holodeck_ev_shore_leave_camelot',
    },
  },
  {
    id: 'magna_roma_colosseum',
    series: 'TOS',
    name: 'Magna Roma Broadcast Colosseum',
    shortLabel: 'Magna Roma Arena',
    subtitle: 'TOS 20th-century Roman marble amphitheater, floodlights & gladiators',
    bannerKey: 'holodeck_magna_roma_colosseum',
    accentHex: '#EF4444',
    mechanicSummary: 'Bread & Circuses: Melee/STR fighters gain +1.1 bloodsport combat edge and bonus crowd popularity & sponsor funds!',
    combatBonus: (t) => (t.str >= 3 || t.weaponId.includes('batleth') || t.weaponId.includes('mekleth') || t.weaponId.includes('lirpa') ? 1.1 : 0.4),
    transitionLog:
      'HOLODECK MATRIX SHIFT (DECK 11 — TOS): Blinding television studio floodlights ignite over gleaming marble arches! Deck 11 becomes the Magna Roma Gladiator Colosseum—sand floor, roaring broadcast crowd, and gleaming Imperial weapon racks.',
    arenaEvent: {
      eventName: "Proconsul's Prime-Time Gladiator Games",
      introText:
        'Television studio cameras swing down on cranes as iron hypogeum grates lift—unleashing armored holographic gladiators and snarling lions onto the Magna Roma sand with safeties offline!',
      verbDeath: 'slain live on air in the Magna Roma Gladiator Colosseum',
      failPhrase: 'is trapped beneath blinding stadium floodlights by armored holographic gladiators',
      escapePhrase: 'vaults onto the emperor’s marble dais and cuts the holographic broadcast feed',
      injuryKind: 'claw_gash',
      bannerKey: 'holodeck_ev_magna_roma_colosseum',
    },
  },
];

export const HOLODECK_PROGRAM_BY_ID: Record<HolodeckProgramId, HolodeckProgramDef> = Object.fromEntries(
  HOLODECK_PROGRAMS.map((p) => [p.id, p])
) as Record<HolodeckProgramId, HolodeckProgramDef>;

export const ALL_HOLODECK_BANNER_KEYS: Set<string> = new Set(
  HOLODECK_PROGRAMS.flatMap((p) => [p.bannerKey, p.arenaEvent.bannerKey])
);

export function isHolodeckBannerKey(key: string | undefined | null): boolean {
  return Boolean(key && ALL_HOLODECK_BANNER_KEYS.has(key));
}

export function getActiveHolodeckProgram(state: EngineState): HolodeckProgramDef {
  const id = state.biomeSystemState?.stHolodeckProgramId as HolodeckProgramId | undefined;
  return (id && HOLODECK_PROGRAM_BY_ID[id]) || HOLODECK_PROGRAMS[0];
}

export function pickNextHolodeckProgram(
  state: EngineState,
  rng: () => number,
  forceDifferent = true
): HolodeckProgramDef {
  const sys = state.biomeSystemState;
  const currentId = sys?.stHolodeckProgramId ?? null;
  const history = new Set(sys?.stHolodeckHistoryIds ?? []);
  let pool = HOLODECK_PROGRAMS.filter((p) => !history.has(p.id) && (!forceDifferent || p.id !== currentId));
  if (pool.length === 0) {
    pool = HOLODECK_PROGRAMS.filter((p) => !forceDifferent || p.id !== currentId);
  }
  if (pool.length === 0) pool = HOLODECK_PROGRAMS;
  return pool[Math.floor(rng() * pool.length)];
}

export function setHolodeckProgramOnState(
  state: EngineState,
  prog: HolodeckProgramDef,
  changedToday: boolean
): void {
  if (!state.biomeSystemState) state.biomeSystemState = { initialized: true };
  const sys = state.biomeSystemState;
  sys.stHolodeckProgramId = prog.id;
  sys.stHolodeckProgramLabel = prog.name;
  sys.stHolodeckProgramSeries = prog.series;
  sys.stHolodeckProgramBannerKey = prog.bannerKey;
  sys.stHolodeckProgramChangedToday = changedToday;
  const hist = sys.stHolodeckHistoryIds ?? [];
  if (!hist.includes(prog.id)) {
    sys.stHolodeckHistoryIds = [...hist, prog.id];
  }
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive) continue;
    if (!t.biomeState) t.biomeState = {};
    t.biomeState.stHolodeckProgramId = prog.id;
  }
}

/**
 * Runs a themed random encounter or hazard inside Deck 11 Holodeck matching whichever
 * TOS / TNG / DS9 / VOY Holodeck Program is currently projected!
 */
export function runActiveHolodeckProgramEncounter(
  state: EngineState,
  player: TributeState,
  rng: () => number,
  makeLogId: () => string,
  applyWoundCb: (t: TributeState, source: string) => void,
  maybeEquipWeapon: (t: TributeState, weaponId: string) => boolean,
  logs: LogEntry[]
): void {
  const prog = getActiveHolodeckProgram(state);
  const p = getPronouns(player);
  const bs = (player.biomeState ??= {});
  const isSci = bs.stDivision === 'sciences';
  const locId: LocationId = 'forest';

  switch (prog.id) {
    case 'dixon_hill_noir': {
      if (player.cha >= 2 || player.int >= 2 || isSci || rng() < 0.48) {
        const reward = rng() < 0.5 ? 'st_hand_phaser' : 'st_tr116_rifle';
        const eq = maybeEquipWeapon(player, reward);
        player.donationFund += 35;
        logs.push({
          id: makeLogId(),
          category: 'arena',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TNG): Ducking into a smoky 1941 speakeasy, ${player.name} bluffs past Cyrus Redblock’s lookout, lifts an informant’s ledger (+$35)${eq ? ` and claims a concealed ${WEAPONS[reward].name}` : ''}!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'Cyrus Redblock’s safety-off holographic Tommy gun');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TNG): A 1941 Packard screeches out of the rain-slick alley—safeties-off Tommy-gun rounds clip ${player.name} before ${p.subj} dives into Dixon Hill’s stairwell!`,
          involvedIds: [player.id],
        });
      }
      return;
    }

    case 'sherlock_whitechapel': {
      if (player.int >= 3 || bs.stHasTricorder || isSci || rng() < 0.45) {
        bs.stHasTricorder = true;
        logs.push({
          id: makeLogId(),
          category: 'arena',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TNG): In gaslit Baker Street fog, ${player.name} outsmarts a sentient holographic Professor Moriarty and locks his override code inside a salvaged Tricorder!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'Professor Moriarty’s safety-off Victorian street trap');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TNG): Blinded by Whitechapel pea-soup fog with safeties offline, ${player.name} springs Professor Moriarty’s clockwork wire-snare and barely escapes wounded!`,
          involvedIds: [player.id],
        });
      }
      return;
    }

    case 'vic_fontaine_vegas': {
      if (player.morality !== 'evil' && (player.cha >= 2 || rng() < 0.62)) {
        player.insanityPoints = Math.max(0, (player.insanityPoints ?? 0) - 2);
        player.criticalInjuries = player.criticalInjuries.filter((i) => i.kind !== 'insanity');
        player.donationFund += 50;
        player.treatedFood = Math.min(12, Math.round((player.treatedFood + 1) * 10) / 10);
        logs.push({
          id: makeLogId(),
          category: 'social',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · DS9): Holographic crooner Vic Fontaine pours ${player.name} a velvet-booth espresso and gives sage advice between swing sets—clearing ${p.poss} nerves and drawing +$50 in high-roller sponsor tips!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'Frankie Eyes’s 1962 Vegas mob enforcers');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · DS9): Picking a fight beside the roulette wheel, ${player.name} gets jumped in the neon back alley by Frankie Eyes’s safety-off casino muscle!`,
          involvedIds: [player.id],
        });
      }
      return;
    }

    case 'alamo_bastion': {
      if (player.str >= 2 || player.teamId || rng() < 0.52) {
        const reward = rng() < 0.55 ? 'st_phaser_rifle' : 'st_batleth';
        const eq = maybeEquipWeapon(player, reward);
        player.bandages = (player.bandages ?? 0) + 1;
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · DS9): Holding O’Brien’s adobe parapet against a safety-off frontier assault, ${player.name} secures a field-dressing crate (+1 bandage)${eq ? ` and a dropped ${WEAPONS[reward].name}` : ''}!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'an Alamo black-powder parapet blast');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · DS9): A holographic mortar shell shatters the adobe crenellations beside ${player.name}, pelting ${p.obj} with blistering stone shrapnel!`,
          involvedIds: [player.id],
        });
      }
      return;
    }

    case 'captain_proton_fortress': {
      if (player.dex >= 3 || player.int >= 3 || isSci || rng() < 0.5) {
        bs.stHasRemodulator = true;
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · VOY): Dodging Satan’s Robot in crackling monochrome B-movie style, ${player.name} strips a high-frequency oscillator from Captain Proton’s rocketship to build a Frequency Remodulator!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'Dr. Chaotica’s monochrome lightning coil');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · VOY): Dr. Chaotica throws a giant copper switch—sending a sizzling safety-off lightning arc straight into ${player.name} across the Fortress of Doom!`,
          involvedIds: [player.id],
        });
      }
      return;
    }

    case 'fair_haven_village': {
      if (player.dex >= 2 || rng() < 0.58) {
        player.treatedFood = Math.min(12, Math.round((player.treatedFood + 1.5) * 10) / 10);
        player.treatedWater = Math.min(3, Math.round((player.treatedWater + 1) * 10) / 10);
        player.medicinalHerbs = (player.medicinalHerbs ?? 0) + 1;
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · VOY): Ducking out of the Atlantic squall into lantern-lit Sullivan’s Pub, ${player.name} dries off beside the peat fire and packs warm bread, fresh water, and coastal herbs!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'storm-slick Fair Haven sea cliffs');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · VOY): A rogue holographic gale slams ${player.name} against the wet granite cliff wall above Fair Haven Harbor, bruising ${p.obj} hard before ${p.subj} crawls back to cobblestone cover!`,
          involvedIds: [player.id],
        });
      }
      return;
    }

    case 'shore_leave_camelot': {
      const calm = (player.insanityPoints ?? 0) <= 1;
      if (calm && rng() < 0.72) {
        player.bandages = (player.bandages ?? 0) + 1;
        player.treatedFood = Math.min(12, Math.round((player.treatedFood + 1.5) * 10) / 10);
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TOS): Keeping a clear, focused mind in the sunlit Omicron Delta meadow, ${player.name} watches the subterranean computer materialize a medieval picnic satchel with fresh rations and bandages!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'a manifested Shore Leave Black Knight’s lance');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TOS): A flash of fear triggers the Omicron Delta projectors—an armored Black Knight thunders out of the willows and clips ${player.name} with a lowered steel lance!`,
          involvedIds: [player.id],
        });
      }
      return;
    }

    case 'magna_roma_colosseum': {
      if (player.str >= 3 || player.dex >= 3 || rng() < 0.5) {
        const reward = rng() < 0.5 ? 'st_batleth' : 'st_mekleth';
        const eq = maybeEquipWeapon(player, reward);
        bs.stKlingonHonor = (bs.stKlingonHonor ?? 0) + 1;
        player.spotlightPopularityBonus = Math.min(20, (player.spotlightPopularityBonus ?? 0) + 1.2);
        player.donationFund += 45;
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TOS): Beneath blinding television floodlights, ${player.name} defeats an armored Magna Roma gladiator on the marble sand—igniting a thunderous crowd roar (+$45 sponsor funds${eq ? ` & ${WEAPONS[reward].name}` : ''})!`,
          involvedIds: [player.id],
        });
      } else {
        applyWoundCb(player, 'a Magna Roma broadcast gladiator’s trident');
        logs.push({
          id: makeLogId(),
          category: 'hazard',
          locationId: locId,
          text: `DECK 11 HOLODECK (${prog.shortLabel} · TOS): Trapped under studio floodlights in the Magna Roma Colosseum, ${player.name} takes a brutal trident slash from a safety-off gladiator before rolling under an iron gate!`,
          involvedIds: [player.id],
        });
      }
      return;
    }
  }
}
