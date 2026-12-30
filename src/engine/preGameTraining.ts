import {
  EngineState,
  LogEntry,
  SimulationPage,
  TeamState,
  TrainingScoreEntry,
  TrainingScoreVariance,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import {
  nextId,
  recordGoodDeed,
  recordTeamFormed,
} from './injuriesAndNeeds';
import {
  addHate,
  addRomanticLink,
  createOfficialRomanceRecord,
  hasHate,
} from './teamsAndSocial';
import { addVengefulTarget } from './dynamicDramaEngine';
import { isGreenLanternCorpsTeamsMode } from './comicSystems';
import {
  formatNameList,
  getPronouns,
  pickRandom,
  rollChance,
  shuffle,
  v,
} from './weaponsAndText';
import { refreshAllTributePeaks, updateTributePeaks } from './trophies';
import {
  buildStorylinesSnapshot,
  syncStorylinesAfterPhase,
} from './storylines';
import { createTrackedLogs } from './snapshotHelpers';

function pairKey(aId: string, bId: string): string {
  return aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
}

function weightedPick<T>(items: { item: T; weight: number }[]): T | null {
  const valid = items.filter((e) => e.weight > 0);
  if (valid.length === 0) return null;
  const total = valid.reduce((sum, e) => sum + e.weight, 0);
  let r = Math.random() * total;
  for (const e of valid) {
    r -= e.weight;
    if (r <= 0) return e.item;
  }
  return valid[valid.length - 1].item;
}

function linkTrainingTeam(
  state: EngineState,
  a: TributeState,
  b: TributeState,
  formedNote: string
): void {
  const teamCap = state.config.teamSizeCap;
  if (teamCap <= 1 || state.config.customStartingTeamsEnabled || isGreenLanternCorpsTeamsMode(state)) return;
  const teamA = a.teamId ? state.teams[a.teamId] : null;
  const teamB = b.teamId ? state.teams[b.teamId] : null;
  if (teamA && teamB) {
    if (teamA.id === teamB.id) return;
    if (teamA.memberIds.length + teamB.memberIds.length > teamCap) return;
    for (const mA of teamA.memberIds) {
      for (const mB of teamB.memberIds) {
        if (hasHate(state.tributes[mA], mB) || hasHate(state.tributes[mB], mA)) return;
      }
    }
    for (const mId of teamB.memberIds) {
      teamA.memberIds.push(mId);
      state.tributes[mId].teamId = teamA.id;
    }
    delete state.teams[teamB.id];
    return;
  }
  if (teamA && !teamB) {
    if (teamA.memberIds.length >= teamCap) return;
    if (teamA.memberIds.some((mId) => hasHate(state.tributes[mId], b.id) || hasHate(b, mId))) {
      return;
    }
    teamA.memberIds.push(b.id);
    b.teamId = teamA.id;
    return;
  }
  if (!teamA && teamB) {
    if (teamB.memberIds.length >= teamCap) return;
    if (teamB.memberIds.some((mId) => hasHate(state.tributes[mId], a.id) || hasHate(a, mId))) {
      return;
    }
    teamB.memberIds.push(a.id);
    a.teamId = teamB.id;
    return;
  }
  const leaderId = a.initialCha >= b.initialCha ? a.id : b.id;
  const teamId = nextId('team');
  const team: TeamState = {
    id: teamId,
    leaderId,
    memberIds: [a.id, b.id],
    location: 'cornucopia',
    trap: null,
  };
  state.teams[teamId] = team;
  a.teamId = teamId;
  b.teamId = teamId;
  recordTeamFormed(state, team, 'Pre-Game Training', formedNote);
}

export function getTrainingScorePopularityBonus(score: number): number {
  if (score >= 12) return 5;
  if (score >= 10) return 4;
  if (score >= 7) return 3;
  if (score >= 4) return 2;
  if (score >= 2) return 1;
  if (score >= 1) return 0;
  return -1;
}

type DistrictShowcaseProfile = {
  specialty: string;
  greatActs: string[];
  goodActs: string[];
  midActs: string[];
  weakActs: string[];
};

const DISTRICT_SHOWCASE_PROFILES: Record<number, DistrictShowcaseProfile> = {
  1: {
    specialty: 'luxury-craft precision and glossy Career flair',
    greatActs: [
      'flashes through a dazzling dual-blade choreography, cleaving three suspended targets without breaking stride',
      'hurls a weighted javelin from across the hall, splitting a moving bullseye dead center with regal poise',
    ],
    goodActs: [
      'executes a razor-clean sword-and-shield drill with unmistakable Career polish',
      'pins a cluster of spinning wooden discs using rapid-fire throwing knives',
    ],
    midActs: [
      'delivers a sleek, rehearsed weapon routine that impresses on form if not originality',
      'showcases polished fencing footwork and poise before the Gamemaker balcony',
    ],
    weakActs: [
      'fumbles an overly flashy blade spin, sending steel skittering across the training floor',
      'spends more time posing for the judges than landing clean strikes on the sparring dummy',
    ],
  },
  2: {
    specialty: 'masonry strength and brutal Career combat mastery',
    greatActs: [
      'shatters a reinforced stone block with a heavy warhammer before driving a spear clean through an armored dummy',
      'demolishes three combat mannequins in seconds with bone-rattling masonry strength and tactical ferocity',
    ],
    goodActs: [
      'cleaves a steel-plated sparring dummy with a thunderous battle-axe combo',
      'lifts and hurls an enormous training weight straight through a wooden barricade',
    ],
    midActs: [
      'works through disciplined hand-to-hand drills and heavy spear thrusts',
      'demonstrates solid Peacekeeper-style defensive stances and mace strikes',
    ],
    weakActs: [
      'overcommits on a reckless overhead swing and loses balance in front of the Gamemakers',
      'struggles to recover rhythm after a heavy weapon slips from sweaty palms',
    ],
  },
  3: {
    specialty: 'electronics, wiring, and lethal improvised devices',
    greatActs: [
      'strips a training console in ninety seconds and rigs a remote-triggered shock snare that leaves the judges staring in silence',
      'reprograms a sparring drone mid-demonstration to disarm a dummy with surgical precision',
    ],
    goodActs: [
      'assembles a hair-trigger tripwire circuit from loose scrap wire and battery cells',
      'diagnoses and rewires a malfunctioning target track to fire three times faster',
    ],
    midActs: [
      'constructs a tidy perimeter alarm and explains its trigger mechanics calmly',
      'demonstrates careful knot-and-wire rigging at the engineering station',
    ],
    weakActs: [
      'shorts out an improvised circuit with a pop of harmless smoke, drawing stifled laughs from the balcony',
      'drops crucial wiring components and runs out of time before the device activates',
    ],
  },
  4: {
    specialty: 'trident mastery, weighted nets, and knotcraft',
    greatActs: [
      'ensnares a darting target drone with a weighted fishing net before impaling it cleanly with a long-range trident throw',
      'weaves a deadly slip-snare blindfolded, then threads a barbed trident through a swinging ring twenty paces away',
    ],
    goodActs: [
      'lashes a rock-solid net trap and follows up with fluid, practiced trident strikes',
      'demonstrates lightning-fast maritime knots and lethal spear accuracy',
    ],
    midActs: [
      'casts a weighted net neatly over a practice post and displays steady trident balance',
      'ties several survival snares and identifies edible coastal herbs at the survival table',
    ],
    weakActs: [
      'tangles a weighted net around the wrong training post while trying to recover a sloppy throw',
      'lets a trident glance awkwardly off the edge of the target frame',
    ],
  },
  5: {
    specialty: 'power-grid engineering and kinetic precision',
    greatActs: [
      'jury-rigs a pressurized tension launcher from training cables that fires a bolt straight through a steel plate',
      'rigs an ingenious counterweight deadfall using turbine pulleys that crushes a dummy on command',
    ],
    goodActs: [
      'builds a taut pulley snare and calculates target trajectories with eerie precision',
      'combines electrical knowledge with brisk, athletic vaulting across the obstacle rigging',
    ],
    midActs: [
      'sets up a sturdy spring-loaded snare and sparks a reliable fire in seconds',
      'demonstrates nimble climbing and methodical gear maintenance',
    ],
    weakActs: [
      'miscalculates the tension on a pulley trap, causing it to collapse harmlessly at the start',
      'fumbles with a makeshift igniter while the Gamemakers lose interest',
    ],
  },
  6: {
    specialty: 'camouflage, stealth, and rapid transit agility',
    greatActs: [
      'vanishes so completely into painted shadow and scaffolding that the Gamemakers do not spot the ambush until a blade rings at the center of the floor',
      'vaults effortlessly across the overhead rafters like a ghost, striking four targets without making a sound',
    ],
    goodActs: [
      'blends seamlessly into textured backdrop panels before springing out in a fluid lunge',
      'sprints the elevated beam course with dizzying speed and silent landings',
    ],
    midActs: [
      'applies practical mud-and-ash camouflage and demonstrates cautious tracking',
      'navigates the agility hurdles cleanly with measured footing',
    ],
    weakActs: [
      'smudges camouflage paint unevenly and slips off a low agility beam',
      'knocks over a rack of gear while trying to showcase stealth',
    ],
  },
  7: {
    specialty: 'lumberjack axe prowess and woodland survival',
    greatActs: [
      'whirls a twin-bit lumber axe in a blistering display, splitting a thick timber dummy from crown to base before pinning a second target from fifteen yards',
      'scales a forty-foot climbing pylon in seconds and hurls an axe straight through the heart of a swinging target below',
    ],
    goodActs: [
      'delivers devastating two-handed axe blows that splinter heavy training timber',
      'carves a sharp hunting spear and demonstrates fearless tree-climbing agility',
    ],
    midActs: [
      'splits practice logs cleanly and shows steady hatchet throwing accuracy',
      'builds a weatherproof woodland shelter and sharpens a solid stake',
    ],
    weakActs: [
      'wedges a heavy axe blade awkwardly in the first timber block and struggles to yank it free',
      'misjudges a hatchet throw, sending it clattering wide of the bullseye',
    ],
  },
  8: {
    specialty: 'textile craft, rope-weaving, and needle-sharp precision',
    greatActs: [
      'braids an unbreakable climbing whip and snare in under two minutes, snapping a hanging dummy clean off its mount with lethal finesse',
      'stitches a reinforced improvised sling and launches steel bearings straight through three bullseyes in a row',
    ],
    goodActs: [
      'weaves a concealed wire-and-cord snare with astonishing speed and precision',
      'demonstrates sharp bladework honed by years of industrial cutting looms',
    ],
    midActs: [
      'crafts neat emergency bandages, cordage, and a basic foot snare',
      'handles a short knife with careful, disciplined accuracy',
    ],
    weakActs: [
      'frays a braided snare under tension so it snaps before the judges can evaluate it',
      'hesitates with a blade far too heavy for comfort',
    ],
  },
  9: {
    specialty: 'grain-harvest sickle work and tireless endurance',
    greatActs: [
      'sweeps through the gauntlet with twin curved sickles, cutting down five target stalks in a single unbroken sprint',
      'powers through the brutal stamina course at full tilt before burying a throwing knife into the bullseye without panting',
    ],
    goodActs: [
      'wields a curved harvest blade with surprising ferocity and balanced footwork',
      'demonstrates relentless endurance on the obstacle circuit and tidy fire-starting',
    ],
    midActs: [
      'works through a steady blade routine and identifies wild edible grains and roots',
      'maintains a dependable pace across the strength and climbing stations',
    ],
    weakActs: [
      'clips a training post with a wide sickle swing and loses grip mid-turn',
      'grows visibly winded halfway through the obstacle demonstration',
    ],
  },
  10: {
    specialty: 'livestock handling, lasso traps, and butcher-blade skill',
    greatActs: [
      'whips a braided lasso around a moving target dummy, yanks it off its rails, and finishes it with a clinical cleaver strike',
      'demonstrates chillingly calm butcher-blade precision and effortless roping that hushes the Gamemaker box',
    ],
    goodActs: [
      'snags a fast-moving target post on the first lasso throw and follows with a clean knife strike',
      'exhibits rugged ranch-hand strength by hoisting heavy sandbags and throwing knives accurately',
    ],
    midActs: [
      'demonstrates sturdy knots, tracking basics, and dependable blade control',
      'shows quiet grit while working through the melee dummies',
    ],
    weakActs: [
      'lets a stiff lasso coil fall short of the target post twice in a row',
      'fumbles a heavy knife draw under the staring eyes of the judges',
    ],
  },
  11: {
    specialty: 'orchard climbing, sling accuracy, and botanical lore',
    greatActs: [
      'vaults effortlessly into the highest rafters like a bird, identifying every lethal plant on sight before shattering three targets from above with a braided sling',
      'combines breathtaking orchard agility with encyclopedic poison-plant knowledge and pinpoint slingshot strikes',
    ],
    goodActs: [
      'scales the climbing tower in record time and lands crisp slingshot shots from the perch',
      'distinguishes edible wild berries from deadly lookalikes without a second of hesitation',
    ],
    midActs: [
      'sorts medicinal leaves from toxic stems cleanly and hits two out of three sling targets',
      'demonstrates nimble climbing and quiet patience at the survival tables',
    ],
    weakActs: [
      'hesitates over the poison-plant chart and sends a sling stone ricocheting off the wall',
      'slips a rung on the climbing tower and cautiously climbs back down',
    ],
  },
  12: {
    specialty: 'coal-mine grit, improvised firecraft, and backcountry hunting',
    greatActs: [
      'draws a hunting bow in one smooth breath and nails a moving target dead center—before firing a second arrow that splits the first shaft',
      'hoists a hundred-pound mining sack effortlessly, then ignites a controlled flash-trap using flint and coal dust that rocks the hall',
    ],
    goodActs: [
      'lands three crisp arrows in tight grouping and builds a smokeless fire in seconds',
      'channels raw mine-forged strength to heave heavy iron weights and swing a pick-headed mace',
    ],
    midActs: [
      'starts a stubborn fire without matches and lands a steady shot on the archery target',
      'demonstrates stoic endurance and practical survival instincts',
    ],
    weakActs: [
      'snaps a bowstring after an awkward draw and watches the arrow skitter across the tiles',
      'struggles to spark damp tinder as the judges turn back to their wine',
    ],
  },
  13: {
    specialty: 'military discipline, tactical schematics, and cold precision',
    greatActs: [
      'executes a chillingly clinical combat drill, dismantling three armed dummies and a mock snare in under forty seconds flat',
      'maps out a flawless perimeter ambush and hits every moving mark with relentless military precision',
    ],
    goodActs: [
      'runs a sharp tactical weapon-switching sequence with zero wasted motion',
      'disarms a complex training mine and re-rigs it cleanly before the clock runs down',
    ],
    midActs: [
      'performs disciplined defensive maneuvers and field-strips a spear kit calmly',
      'demonstrates measured marksmanship and composed battlefield posture',
    ],
    weakActs: [
      'overthinks a rigid tactical sequence and mistimes the strike on a moving target',
      'stiffens under scrutiny and misses two easy marks in a row',
    ],
  },
};

function getDistrictProfile(district: number): DistrictShowcaseProfile {
  return DISTRICT_SHOWCASE_PROFILES[district] ?? DISTRICT_SHOWCASE_PROFILES[((district - 1) % 13) + 1];
}

function pickBestStat(t: TributeState): 'str' | 'dex' | 'int' | 'cha' {
  const entries: { key: 'str' | 'dex' | 'int' | 'cha'; val: number }[] = [
    { key: 'str', val: t.initialStr },
    { key: 'dex', val: t.initialDex },
    { key: 'int', val: t.initialInt },
    { key: 'cha', val: t.initialCha },
  ];
  const maxVal = Math.max(...entries.map((e) => e.val));
  return pickRandom(entries.filter((e) => e.val === maxVal)).key;
}

function rollJudgeEvaluationScore(
  t: TributeState,
  variance: TrainingScoreVariance = 'standard'
): number {
  const topCombat = Math.max(t.initialStr, t.initialDex);
  const avgStats = (t.initialStr + t.initialDex + t.initialInt + t.initialCha) / 4;
  // Base center around 6.0 for balanced (2,2,2,2) tributes; range roughly 3.0..9.2 before noise
  const statCenter =
    2.9 +
    avgStats * 1.15 +
    topCombat * 0.4 +
    (t.courage === 'brave' ? 0.45 : t.courage === 'cowardly' ? -0.55 : 0) +
    ((t.pastWins ?? 0) > 0 ? 0.55 : 0);

  // Wider spread so 11-12/12 and 0-1/12 are rare but genuinely attainable (~1.8-2.5% each on balanced tributes)
  const spreadMult = variance === 'tight' ? 0.72 : variance === 'wild' ? 1.38 : 1.0;
  const noise =
    ((Math.random() - 0.5) * 4.9 + (Math.random() - 0.5) * 4.5) * spreadMult;

  let raw = statCenter + noise;

  // Tail breakthrough (iconic stunt -> 11 more often than 12) or meltdown (1 more often than 0)
  const breakthroughChance =
    (variance === 'tight' ? 0.005 : variance === 'wild' ? 0.032 : 0.014) +
    (t.courage === 'brave' ? 0.006 : 0) +
    (avgStats >= 3 ? 0.008 : 0);
  const meltdownChance =
    (variance === 'tight' ? 0.004 : variance === 'wild' ? 0.028 : 0.011) +
    (t.courage === 'cowardly' ? 0.006 : 0) +
    (avgStats <= 1 ? 0.008 : 0);

  if (raw >= 10.6 && rollChance(t.courage === 'brave' ? 0.2 : 0.14)) {
    raw = rollChance(0.28) ? 12 : 11;
  } else if (raw <= 1.4 && rollChance(t.courage === 'cowardly' ? 0.2 : 0.14)) {
    raw = rollChance(0.28) ? 0 : 1;
  } else if (rollChance(breakthroughChance)) {
    raw = rollChance(0.26) ? 12 : 11;
  } else if (rollChance(meltdownChance)) {
    raw = rollChance(0.26) ? 0 : 1;
  }

  return Math.max(0, Math.min(12, Math.round(raw)));
}

function buildShowcasePerformance(t: TributeState, score: number): {
  cardSummary: string;
  chronicleLog: string;
} {
  const p = getPronouns(t);
  const profile = getDistrictProfile(t.district);
  const bestStat = pickBestStat(t);

  const scorePopDelta = getTrainingScorePopularityBonus(score);
  const popTag =
    scorePopDelta > 0
      ? ` (+${scorePopDelta} popularity)`
      : scorePopDelta < 0
      ? ` (${scorePopDelta} popularity)`
      : '';

  // 12/12 — Legendary, book/movie-worthy iconic stunt (super rare)
  if (score === 12) {
    const legendaryActs: string[] = [
      `furious at the distracted Gamemakers, fires a razor-straight shot that pins the apple in the roast pig's mouth right beside their banquet table`,
      t.morality === 'evil'
        ? `hangs a painted Gamemaker effigy from the rafters with a cold glare, daring the stunned panel to look away`
        : t.morality === 'good'
        ? `paints a haunting tribute memorial across the training floor in bold crimson strokes, silencing the entire Gamemaker balcony`
        : `shatters every moving target in the hall in one breathtaking sequence before saluting the speechless Gamemakers`,
      ...profile.greatActs.map((act) => `${act}—earning a stunned standing silence from the Gamemakers`),
    ];
    const act = pickRandom(legendaryActs);
    return {
      cardSummary: `12/12 — Legendary display: ${act}.`,
      chronicleLog: `Unprecedented 12/12! ${t.name} (D${t.district}) ${act}, rocketing straight to the top of Capitol odds${popTag}!`,
    };
  }

  // 10-11/12 — Elite showcase
  if (score >= 10) {
    const statElite: Record<'str' | 'dex' | 'int' | 'cha', string[]> = {
      str: [
        `heaves a monstrous iron training weight clear across the pit and splits an armored dummy in half`,
        `overwhelms the heavy combat gauntlet with terrifying raw power`,
      ],
      dex: [
        `threads three consecutive bullseyes while sprinting across the elevated agility beam`,
        `dances through a flurry of swinging targets with lethal, lightning-fast reflexes`,
      ],
      int: [
        `constructs an ingenious multi-stage snare and identifies every arena poison on sight without blinking`,
        `reprograms the target console and outsmarts the Gamemakers' mock ambush in seconds`,
      ],
      cha: [
        `commands the entire room with magnetic presence, turning a sharp weapon routine into pure Capitol theater`,
        `captivates the Gamemakers with effortless showmanship and a flawless finishing strike`,
      ],
    };
    const act = pickRandom([...profile.greatActs, ...statElite[bestStat]]);
    return {
      cardSummary: `Elite showcase: ${act}.`,
      chronicleLog: `${t.name} (D${t.district}) dazzles the Gamemakers for a ${score}/12—${act}${popTag}.`,
    };
  }

  // 7-9/12 — Strong, impressive performance
  if (score >= 7) {
    const statGood: Record<'str' | 'dex' | 'int' | 'cha', string[]> = {
      str: [`powers through the strength stations and drives heavy blows deep into the dummies`],
      dex: [`strikes moving targets cleanly with crisp, agile footwork`],
      int: [`demonstrates sharp trapcraft, camouflaging, and survival know-how`],
      cha: [`wins nodding approval from the balcony with confident, charismatic presentation`],
    };
    const act = pickRandom([...profile.goodActs, ...statGood[bestStat]]);
    return {
      cardSummary: `Strong evaluation: ${act}.`,
      chronicleLog: `${t.name} (D${t.district}) ${act}, earning a strong ${score}/12${popTag}.`,
    };
  }

  // 4-6/12 — Solid / average performance
  if (score >= 4) {
    const act = pickRandom([
      ...profile.midActs,
      `turns in a steady, unflashy survival demonstration`,
      `shows dependable fundamentals without revealing ${p.poss} full hand`,
    ]);
    return {
      cardSummary: `Steady showing: ${act}.`,
      chronicleLog: `${t.name} (D${t.district}) ${act}, posting a respectable ${score}/12.`,
    };
  }

  // 2-3/12 — Poor / underwhelming performance
  if (score >= 2) {
    const act = pickRandom([
      ...profile.weakActs,
      t.courage === 'cowardly'
        ? `trembles beneath the Gamemakers' gaze and barely manages to complete a basic drill`
        : `struggles to keep control of the training gear, leaving the judges visibly unimpressed`,
    ]);
    return {
      cardSummary: `Rough evaluation: ${act}.`,
      chronicleLog: `${t.name} (D${t.district}) falters in front of the judges for a low ${score}/12—${act}.`,
    };
  }

  // 1/12 — Dismal flop
  if (score === 1) {
    const act = pickRandom([
      `drops ${p.poss} weapon twice, trips over a practice mat, and barely avoids knocking over the archery rack`,
      `freezes completely in the center of the training floor while the Gamemakers chat over wine`,
      `botches every survival station attempted, drawing open yawns from the balcony`,
    ]);
    return {
      cardSummary: `Dismal flop: ${act}.`,
      chronicleLog: `Dismal 1/12! ${t.name} (D${t.district}) ${act}.`,
    };
  }

  // 0/12 — Catastrophic humiliation (super rare, -1 popularity)
  const disasterAct = pickRandom([
    `accidentally triggers a practice net onto ${p.refl}, crashes into a rack of spears, and knocks a tray of wine into a Gamemaker's lap`,
    `panics, bolts for the locked training-hall exit, and trips face-first across the mat while the Gamemakers laugh out loud`,
    `tries to intimidate the panel with a wild swing, loses grip of the blade, and shatters a decorative glass urn before collapsing in embarrassment`,
  ]);
  return {
    cardSummary: `0/12 — Total disaster: ${disasterAct}.`,
    chronicleLog: `Historic humiliation! ${t.name} (D${t.district}) ${disasterAct}—receiving a shocking 0/12 and losing Capitol favor (-1 popularity).`,
  };
}

function buildInterviewSpotlight(t: TributeState): {
  delta: number;
  logText: string;
  wasCapitolDefiant?: boolean;
} | null {
  // Positive spotlight ~20% avg (CHA 0: 8%, CHA 1: 14%, CHA 2: 20%, CHA 3: 26%, CHA 4: 32%)
  const posChance = 0.08 + t.initialCha * 0.06;
  // Negative spotlight ~5% avg (1/4 as common as positive; higher for low CHA)
  // CHA 0: 9%, CHA 1: 7%, CHA 2: 5%, CHA 3: 3%, CHA 4: 1%
  const negChance = Math.max(0.01, 0.09 - t.initialCha * 0.02);

  const roll = Math.random();
  let isPositive: boolean;
  if (roll < posChance) {
    isPositive = true;
  } else if (roll < posChance + negChance) {
    isPositive = false;
  } else {
    return null;
  }

  // Magnitude: 1, 2, or 3
  const magRoll = Math.random();
  let magnitude: 1 | 2 | 3;
  if (isPositive) {
    const highChaBoost = t.initialCha >= 3 ? 0.1 : 0;
    magnitude = magRoll < 0.13 + highChaBoost ? 3 : magRoll < 0.45 + highChaBoost ? 2 : 1;
  } else {
    const lowChaPenalty = t.initialCha <= 1 ? 0.1 : 0;
    magnitude = magRoll < 0.13 + lowChaPenalty ? 3 : magRoll < 0.45 + lowChaPenalty ? 2 : 1;
  }

  const delta = isPositive ? magnitude : -magnitude;
  const p = getPronouns(t);

  if (isPositive) {
    const isPastChamp = (t.pastWins ?? 0) > 0;
    const answerByTrait = (() => {
      if (isPastChamp && rollChance(0.55)) {
        return pickRandom([
          `reminds the roaring Capitol crowd what a ${t.pastWins}-time victor looks like, flashing cold champion poise`,
          `raises ${p.poss} chin to the cheering balcony and vows to claim yet another crown in this Quarter Quell`,
          `draws deafening applause by calmly warning the newcomers that surviving one arena is nothing like surviving ${p.obj}`,
        ]);
      }
      if (t.morality === 'good' && t.courage === 'brave') {
        return pickRandom([
          `vows to fight with honor and bring pride back to District ${t.district}, drawing thunderous applause`,
          `speaks fearlessly of protecting the innocent even inside the arena, bringing the studio to its feet`,
        ]);
      }
      if (t.morality === 'good' && t.courage === 'cowardly') {
        return pickRandom([
          `admits with disarming honesty that ${p.subj} ${v(t, 'is', 'are')} terrified yet refuses to lose ${p.poss} humanity, melting the hearts of Capitol sponsors`,
          `gives a tearful, heartfelt farewell to ${p.poss} family back home that leaves half the auditorium wiping their eyes`,
        ]);
      }
      if (t.morality === 'evil' && t.courage === 'brave') {
        return pickRandom([
          `flashes a wicked grin and promises the Capitol a bloodbath they will never forget, thrilling thrill-seeking donors`,
          `boasts coldly that every other tribute is already dead weight, sending a delicious chill through the cheering crowd`,
        ]);
      }
      if (t.morality === 'evil' && t.courage === 'cowardly') {
        return pickRandom([
          `spins a darkly clever joke about letting fools kill each other while ${p.subj} ${v(t, 'waits', 'wait')} in the shadows, winning sharp laughs from the crowd`,
          `charms the host with sly, self-deprecating cunning that intrigues wealthy Capitol gamblers`,
        ]);
      }
      if (t.courage === 'brave') {
        return pickRandom([
          `stares straight into the broadcast camera with fearless poise and declares ${p.refl} unstoppable`,
          `trades effortless banter with the host before promising a bold, aggressive showing at the Cornucopia`,
        ]);
      }
      if (t.courage === 'cowardly') {
        return pickRandom([
          `turns nervous energy into endearing underdog charm, winning loud cheers from sympathetic Capitol viewers`,
          `earns warm laughter with a surprisingly witty confession about just hoping to outrun everyone else`,
        ]);
      }
      if (t.morality === 'good') {
        return pickRandom([
          `wins over the auditorium with warm sincerity and quiet dignity`,
          `speaks movingly about hope and home in District ${t.district}, drawing waves of applause`,
        ]);
      }
      if (t.morality === 'evil') {
        return pickRandom([
          `delivers a razor-sharp, icy one-liner about ruthless survival that has Capitol socialites buzzing`,
          `oozes dangerous confidence on stage, convincing high-roller sponsors to place early bets`,
        ]);
      }
      return pickRandom([
        `lights up the stage with effortless poise and sharp wit, earning roaring cheers from the studio audience`,
        `delivers a magnetic, unforgettable interview that leaves Capitol sponsors scrambling for their pads`,
      ]);
    })();

    const intensityTag =
      magnitude === 3
        ? 'Showstopping Capitol Interview Spotlight'
        : magnitude === 2
        ? 'Standout Capitol Interview Spotlight'
        : 'Capitol Interview Spotlight';

    return {
      delta,
      logText: `${intensityTag}: On stage with Caesar, ${t.name} (D${t.district}) ${answerByTrait} (+${magnitude} popularity).`,
    };
  } else {
    const negativeChoice = ((): { text: string; defiant: boolean } => {
      if (t.morality === 'evil') {
        return pickRandom([
          {
            text: `snarls an ugly insult straight at the Capitol audience, triggering a chorus of angry boos`,
            defiant: true,
          },
          {
            text: `spits toward the cameras and mocks the Capitol's bloodsport on live broadcast, sparking outrage across the auditorium`,
            defiant: true,
          },
          {
            text: `glares into the lens and vows to make the Gamemakers regret ever reaping ${p.obj}, drawing furious jeers from the Capitol crowd`,
            defiant: true,
          },
          {
            text: `dismisses the host with bitter, venomous hostility that repulses even hardened sponsors`,
            defiant: false,
          },
        ]);
      }
      if (t.courage === 'cowardly') {
        return pickRandom([
          {
            text: `freezes in sheer panic beneath the studio spotlights and can barely stammer out a word before being ushered offstage`,
            defiant: false,
          },
          {
            text: `breaks down in awkward silence on live television, turning Capitol bettors cold`,
            defiant: false,
          },
          {
            text: `trembles through a tearful, defiant plea condemning the Capitol for forcing tributes into the arena, leaving the studio in stunned, hostile silence`,
            defiant: true,
          },
        ]);
      }
      if (t.morality === 'good' && t.courage === 'brave') {
        return pickRandom([
          {
            text: `snaps back at the Capitol's decadence with blunt, defiant disgust—drawing icy gasps from offended sponsors`,
            defiant: true,
          },
          {
            text: `uses ${p.poss} time on stage to denounce the Hunger Games as Capitol cruelty, prompting producers to scramble toward the cut-to-commercial switch`,
            defiant: true,
          },
          {
            text: `flashes an unmistakable salute of district defiance straight at the cameras, turning the glittering Capitol audience ice-cold`,
            defiant: true,
          },
          {
            text: `boldly tells the Capitol audience that ${p.subj} ${v(t, 'refuses', 'refuse')} to be a pawn in their sick spectacle, earning furious hisses from high-roller sponsors`,
            defiant: true,
          },
          {
            text: `refuses to play along with the host's banter, souring the glittering auditorium`,
            defiant: false,
          },
        ]);
      }
      return pickRandom([
        {
          text: `openly mocks the Capitol's obsession with the Games on live television, drawing angry boos and offended gasps from sponsors`,
          defiant: true,
        },
        {
          text: `cuts off Caesar mid-question to call out the Capitol's greed and indifference to the districts, icing over the entire studio`,
          defiant: true,
        },
        {
          text: `refuses to smile for the cameras and delivers a blunt, rebellious swipe at the Capitol elite, costing ${p.obj} sponsor backing`,
          defiant: true,
        },
        {
          text: `stumbles through a cringeworthy, rambling answer that drains all energy from the auditorium`,
          defiant: false,
        },
        {
          text: `misunderstands a simple joke on live broadcast and responds with awkward irritation, costing ${p.obj} sponsor support`,
          defiant: false,
        },
      ]);
    })();

    const intensityTag = negativeChoice.defiant
      ? magnitude === 3
        ? 'Explosive Capitol Defiance'
        : 'Defiant Capitol Interview'
      : magnitude === 3
      ? 'Disastrous Capitol Interview'
      : magnitude === 2
      ? 'Cringeworthy Capitol Interview'
      : 'Awkward Capitol Interview';

    return {
      delta,
      wasCapitolDefiant: negativeChoice.defiant,
      logText: `${intensityTag}: On stage with Caesar, ${t.name} (D${t.district}) ${negativeChoice.text} (-${magnitude} popularity).`,
    };
  }
}

export function runPreGameTrainingPhase(
  state: EngineState,
  snapshots: {
    buildRosterSnapshot: (s: EngineState) => SimulationPage['rosterSnapshot'];
    buildTeamsSnapshot: (s: EngineState) => SimulationPage['teamsSnapshot'];
    buildCurrentRomancesSnapshot: (s: EngineState) => SimulationPage['romancesSnapshot'];
  }
): SimulationPage {
  const startRosterSnapshot = snapshots.buildRosterSnapshot(state);
  const startTeamsSnapshot = snapshots.buildTeamsSnapshot(state);
  const startRomancesSnapshot = snapshots.buildCurrentRomancesSnapshot(state);
  const logs: LogEntry[] = createTrackedLogs(state);
  const trainingScores: TrainingScoreEntry[] = [];
  const theme = getArenaTheme(state.config.arenaThemeId);
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));

  logs.push({
    id: nextId('log'),
    category: 'system',
    text: `Before entering ${theme.name}, the tributes spend three intense days in the Training Center, face private Gamemaker evaluations, and step onto the Capitol interview stage.`,
  });

  // Track popularity gained per tribute during this phase
  const phasePopDelta: Record<string, number> = {};
  for (const t of living) phasePopDelta[t.id] = 0;

  const grantTrainingSpotlight = (t: TributeState, delta: number) => {
    t.spotlightPopularityBonus += delta;
    phasePopDelta[t.id] = (phasePopDelta[t.id] ?? 0) + delta;
    updateTributePeaks(state, t);
  };

  // ---------------------------------------------------------------------------
  // 1. PRE-GAME TRAINING RELATIONSHIPS (User Overrides OR Random Formation)
  // ---------------------------------------------------------------------------
  const userRelations = state.config.preGameRelationshipsEnabled
    ? (state.config.preGameRelations ?? [])
    : [];

  if (userRelations.length > 0) {
    // User-set pre-game relationships override random training formation,
    // but still generate dramatic training logs + +1 popularity spotlights!
    state.preGameRelationsApplied = true;
    const customTeamsMode = Boolean(state.config.customStartingTeamsEnabled);

    // Apply rivals first
    for (const rel of userRelations) {
      if (rel.type !== 'rival') continue;
      const a = state.tributes[rel.tributeAId];
      const b = state.tributes[rel.tributeBId];
      if (!a || !b || a.id === b.id || !a.alive || !b.alive) continue;
      const isQuellFeud = rel.origin === 'victor_quell';
      const customReason = rel.backstory
        ? rel.backstory
        : isQuellFeud
        ? 'a fierce champions’ rivalry carried into the Victor Quell'
        : 'a bitter rivalry ignited in the Training Center';
      addHate(a, b, 'pre_game_rival', customReason);
      addHate(b, a, 'pre_game_rival', customReason);
      const vengefulNote: string[] = [];
      if (rel.vengefulA) {
        addVengefulTarget(state, a, b);
        vengefulNote.push(`${a.name} enters Vengeful`);
      }
      if (rel.vengefulB) {
        addVengefulTarget(state, b, a);
        vengefulNote.push(`${b.name} enters Vengeful`);
      }
      grantTrainingSpotlight(a, 1);
      grantTrainingSpotlight(b, 1);
      const vengefulSuffix = vengefulNote.length > 0 ? ` (${vengefulNote.join(' & ')})` : '';
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: rel.backstory
          ? `Training Center Rivalry Spotlight: ${a.name} (D${a.district}) and ${b.name} (D${b.district}) clash on the training floor — bitter rivals (${rel.backstory})${vengefulSuffix}, electrifying Capitol cameras (+1 popularity each)!`
          : isQuellFeud
          ? `Victor Quell Rivalry Spotlight: Past champions ${a.name} (D${a.district}) and ${b.name} (D${b.district}) lock glares across the Training Center floor, renewing a legendary feud for Capitol cameras${vengefulSuffix} (+1 popularity each)!`
          : pickRandom([
              `Training Center Rivalry Spotlight: Sparks fly at the sparring mats as ${a.name} (D${a.district}) and ${b.name} (D${b.district}) clash furiously, locking in a bitter rivalry${vengefulSuffix} that has Capitol cameras zooming in (+1 popularity each)!`,
              `Training Center Rivalry Spotlight: ${a.name} (D${a.district}) and ${b.name} (D${b.district}) nearly come to blows over a weapons rack before Peacekeepers step in${vengefulSuffix}—audiences love the bad blood (+1 popularity each)!`,
            ]),
        involvedIds: [a.id, b.id],
      });
    }

    // Apply romantic couples
    for (const rel of userRelations) {
      if (rel.type !== 'couple') continue;
      const a = state.tributes[rel.tributeAId];
      const b = state.tributes[rel.tributeBId];
      if (!a || !b || a.id === b.id || !a.alive || !b.alive) continue;
      if (a.loverId || b.loverId) continue;
      addRomanticLink(a, b);
      if (rel.assignBloodOath && !a.bloodOathPartnerId && !b.bloodOathPartnerId) {
        a.bloodOathPartnerId = b.id;
        b.bloodOathPartnerId = a.id;
        a.bloodOathKind = 'whirlwind_romance';
        b.bloodOathKind = 'whirlwind_romance';
      }
      const rec = createOfficialRomanceRecord(a, b, 'Pre-Game Training', 0);
      rec.formedInTraining = true;
      state.romanceHistory.push(rec);
      if (!customTeamsMode) {
        linkTrainingTeam(state, a, b, 'Pre-game romantic couple');
        a.joinedTeamDay = 1;
        b.joinedTeamDay = 1;
      }
      grantTrainingSpotlight(a, 1);
      grantTrainingSpotlight(b, 1);
      const bondSuffix = rel.assignBloodOath ? ' — sealed as an unbreakable Whirlwind Romance' : '';
      logs.push({
        id: nextId('log'),
        category: 'romance',
        text: rel.backstory
          ? `Training Center Romance Spotlight: ${a.name} (D${a.district}) and ${b.name} (D${b.district}) enter the Games deeply in love (${rel.backstory})${bondSuffix}, setting Capitol hearts ablaze (+1 popularity each)!`
          : pickRandom([
              `Training Center Romance Spotlight: Cameras catch ${a.name} (D${a.district}) and ${b.name} (D${b.district}) sharing a stolen, tender moment on the rooftop garden${bondSuffix}—setting Capitol hearts ablaze (+1 popularity each)!`,
              `Training Center Romance Spotlight: Inseparable throughout training, ${a.name} (D${a.district}) and ${b.name} (D${b.district}) enter the arena as star-crossed lovers${bondSuffix}, thrilling Capitol viewers (+1 popularity each)!`,
            ]),
        involvedIds: [a.id, b.id],
      });
    }

    // Apply loyal allies
    for (const rel of userRelations) {
      if (rel.type !== 'ally') continue;
      const a = state.tributes[rel.tributeAId];
      const b = state.tributes[rel.tributeBId];
      if (!a || !b || a.id === b.id || !a.alive || !b.alive) continue;
      recordGoodDeed(a, b, state, rel.backstory || 'Pre-game loyal alliance');
      recordGoodDeed(b, a, state, rel.backstory || 'Pre-game loyal alliance');
      let bondLabel = '';
      if (rel.assignBloodOath && !a.bloodOathPartnerId && !b.bloodOathPartnerId) {
        const kind: 'blood_oath' | 'protective_pact' =
          a.morality === 'good' || b.morality === 'good' ? 'protective_pact' : 'blood_oath';
        a.bloodOathPartnerId = b.id;
        b.bloodOathPartnerId = a.id;
        a.bloodOathKind = kind;
        b.bloodOathKind = kind;
        bondLabel = kind === 'protective_pact' ? ' (Protective Pact)' : ' (Blood Oath)';
      }
      if (!customTeamsMode) {
        linkTrainingTeam(state, a, b, 'Pre-game alliance');
        a.joinedTeamDay = 1;
        b.joinedTeamDay = 1;
      }
      grantTrainingSpotlight(a, 1);
      grantTrainingSpotlight(b, 1);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: rel.backstory
          ? `Training Center Alliance Spotlight: ${a.name} (D${a.district}) and ${b.name} (D${b.district}) seal a loyal pre-game alliance${bondLabel} (${rel.backstory}), catching Capitol sponsors' eyes (+1 popularity each)!`
          : pickRandom([
              `Training Center Alliance Spotlight: ${a.name} (D${a.district}) and ${b.name} (D${b.district}) train shoulder to shoulder and seal a loyal alliance${bondLabel} before the gong (+1 popularity each)!`,
              `Training Center Alliance Spotlight: Whispering quietly beside the knot-tying station, ${a.name} (D${a.district}) and ${b.name} (D${b.district}) forge a sworn pact${bondLabel} that catches sponsors' eyes (+1 popularity each)!`,
            ]),
        involvedIds: [a.id, b.id],
      });
    }
  } else if (state.config.trainingRelationshipsEnabled !== false) {
    // Random training-center relationships!
    const pairedKeys = new Set<string>();
    const inRomanceIds = new Set<string>();

    // Helper checks
    const isPaired = (a: TributeState, b: TributeState) => pairedKeys.has(pairKey(a.id, b.id));
    const markPaired = (a: TributeState, b: TributeState) => pairedKeys.add(pairKey(a.id, b.id));

    for (const t of living) {
      // 1) Romance roll: 1.25% at CHA 0, 2.5% at CHA 2, 3.75% at CHA 4
      if (!inRomanceIds.has(t.id)) {
        const romanceChance = 0.0125 + t.initialCha * 0.00625;
        if (rollChance(romanceChance)) {
          const candidates = living
            .filter((c) => c.id !== t.id && !inRomanceIds.has(c.id) && !isPaired(t, c))
            .map((c) => ({
              item: c,
              weight: (c.district === t.district ? 3 : 1) * Math.max(1, c.initialCha + 1),
            }));
          const partner = weightedPick(candidates);
          if (partner) {
            markPaired(t, partner);
            inRomanceIds.add(t.id);
            inRomanceIds.add(partner.id);
            addRomanticLink(t, partner);
            const rec = createOfficialRomanceRecord(t, partner, 'Pre-Game Training', 0);
            rec.formedInTraining = true;
            state.romanceHistory.push(rec);
            linkTrainingTeam(state, t, partner, 'Training Center romance');
            grantTrainingSpotlight(t, 1);
            grantTrainingSpotlight(partner, 1);
            logs.push({
              id: nextId('log'),
              category: 'romance',
              text: pickRandom([
                `Training Center Romance Spotlight: After sneaking up to the Tribute Center rooftop together, ${t.name} (D${t.district}) and ${partner.name} (D${partner.district}) fall deeply in love—driving Capitol romantics wild (+1 popularity each)!`,
                `Training Center Romance Spotlight: Quiet sparring breaks turn into whispered confessions as ${t.name} (D${t.district}) and ${partner.name} (D${partner.district}) spark a whirlwind pre-game romance (+1 popularity each)!`,
                `Training Center Romance Spotlight: Caught holding hands backstage before evaluations, ${t.name} (D${t.district}) and ${partner.name} (D${partner.district}) become the Capitol's newest star-crossed couple (+1 popularity each)!`,
              ]),
              involvedIds: [t.id, partner.id],
            });
          }
        }
      }

      // 2) Loyal Ally roll: 5% at CHA 0, 10% at CHA 2, 15% at CHA 4
      const allyChance = 0.05 + t.initialCha * 0.025;
      if (rollChance(allyChance)) {
        const candidates = living
          .filter((c) => c.id !== t.id && !isPaired(t, c))
          .map((c) => ({
            item: c,
            weight: (c.district === t.district ? 3 : 1) * Math.max(1, c.initialCha + 1),
          }));
        const ally = weightedPick(candidates);
        if (ally) {
          markPaired(t, ally);
          linkTrainingTeam(state, t, ally, 'Training Center alliance');
          grantTrainingSpotlight(t, 1);
          grantTrainingSpotlight(ally, 1);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: pickRandom([
              `Training Center Alliance Spotlight: Trading survival tips at the edible-plants station, ${t.name} (D${t.district}) and ${ally.name} (D${ally.district}) forge a loyal alliance ahead of the Bloodbath (+1 popularity each)!`,
              `Training Center Alliance Spotlight: ${t.name} (D${t.district}) backs up ${ally.name} (D${ally.district}) during a tense sparring drill, cementing a staunch pre-game pact (+1 popularity each)!`,
              `Training Center Alliance Spotlight: Spotting mutual strength in each other, ${t.name} (D${t.district}) and ${ally.name} (D${ally.district}) shake hands on a loyal alliance before the gong (+1 popularity each)!`,
            ]),
            involvedIds: [t.id, ally.id],
          });
        }
      }

      // 3) Rival roll: 5% base chance
      if (rollChance(0.05)) {
        const candidates = living
          .filter((c) => c.id !== t.id && !isPaired(t, c))
          .map((c) => {
            const sameDistrictMult = c.district === t.district ? 0.35 : 1;
            const oppMorality =
              (t.morality === 'good' && c.morality === 'evil') ||
              (t.morality === 'evil' && c.morality === 'good');
            const oppCourage =
              (t.courage === 'brave' && c.courage === 'cowardly') ||
              (t.courage === 'cowardly' && c.courage === 'brave');
            const moralityMult = oppMorality ? 2.8 : 1;
            const courageMult = oppCourage ? 2.5 : 1;
            return {
              item: c,
              weight: sameDistrictMult * moralityMult * courageMult,
            };
          });
        const rival = weightedPick(candidates);
        if (rival) {
          markPaired(t, rival);
          addHate(t, rival, 'pre_game_rival', 'a bitter feud sparked during Pre-Game Training');
          addHate(rival, t, 'pre_game_rival', 'a bitter feud sparked during Pre-Game Training');
          grantTrainingSpotlight(t, 1);
          grantTrainingSpotlight(rival, 1);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: pickRandom([
              `Training Center Rivalry Spotlight: Tempers boil over at the weapon racks as ${t.name} (D${t.district}) and ${rival.name} (D${rival.district}) trade vicious threats, igniting a fierce rivalry (+1 popularity each)!`,
              `Training Center Rivalry Spotlight: ${t.name} (D${t.district}) sabotages ${rival.name}'s (D${rival.district}) practice setup and gets shoved into the mats—Peacekeepers break them up as sponsors eagerly take note (+1 popularity each)!`,
              `Training Center Rivalry Spotlight: A heated clash of personalities turns venomous between ${t.name} (D${t.district}) and ${rival.name} (D${rival.district}), locking them into a bitter pre-game feud (+1 popularity each)!`,
            ]),
            involvedIds: [t.id, rival.id],
          });
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. PRIVATE GAMEMAKER EVALUATIONS (0/12 to 12/12)
  // ---------------------------------------------------------------------------
  const variance = state.config.trainingScoreVariance ?? 'standard';
  const evaluationResults: {
    tribute: TributeState;
    score: number;
    scorePopDelta: number;
    cardSummary: string;
    chronicleLog: string;
  }[] = [];

  for (const t of living) {
    const score = rollJudgeEvaluationScore(t, variance);
    t.trainingScore = score;
    const scorePopDelta = getTrainingScorePopularityBonus(score);
    const startingFundBonus =
      score >= 12
        ? 24
        : score >= 10
        ? 16
        : score >= 7
        ? 10
        : score >= 4
        ? 5
        : score >= 2
        ? 2
        : 0;

    if (scorePopDelta !== 0) {
      grantTrainingSpotlight(t, scorePopDelta);
    }
    if (startingFundBonus > 0) {
      t.donationFund += startingFundBonus;
      t.stats.totalDonationFunds = (t.stats.totalDonationFunds ?? 0) + startingFundBonus;
    }

    const perf = buildShowcasePerformance(t, score);
    evaluationResults.push({
      tribute: t,
      score,
      scorePopDelta,
      cardSummary: perf.cardSummary,
      chronicleLog: perf.chronicleLog,
    });
  }

  // Log dramatic Gamemaker evaluation highlights (top stars, worst disasters, and a few notable displays)
  const sortedEvals = [...evaluationResults].sort(
    (a, b) => b.score - a.score || a.tribute.district - b.tribute.district
  );

  const topScore = sortedEvals[0]?.score ?? 0;
  const topScorers = sortedEvals.filter((e) => e.score === topScore);
  if (topScorers.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'gamemaker',
      text:
        topScorers.length === 1
          ? `Gamemaker Evaluation Leader: ${topScorers[0].tribute.name} (District ${topScorers[0].tribute.district}) claims the highest training score at ${topScore}/12 (${topScorers[0].scorePopDelta >= 0 ? '+' : ''}${topScorers[0].scorePopDelta} popularity)!`
          : `Gamemaker Evaluation Leaders: ${formatNameList(topScorers.map((s) => s.tribute.name))} tie atop the scoreboard at ${topScore}/12 (${topScorers[0].scorePopDelta >= 0 ? '+' : ''}${topScorers[0].scorePopDelta} popularity each)!`,
      involvedIds: topScorers.map((s) => s.tribute.id),
    });
  }

  // Log all 10-12 elite performances and all 0-1 disasters, plus up to 4 notable middle performances
  const loggedEvalIds = new Set<string>();
  for (const ev of sortedEvals) {
    if (ev.score >= 10 || ev.score <= 1) {
      loggedEvalIds.add(ev.tribute.id);
      logs.push({
        id: nextId('log'),
        category: 'gamemaker',
        text: ev.chronicleLog,
        involvedIds: [ev.tribute.id],
      });
    }
  }
  const midSpotlightPool = sortedEvals.filter(
    (ev) => !loggedEvalIds.has(ev.tribute.id) && (ev.score >= 8 || ev.score <= 3)
  );
  for (const ev of midSpotlightPool.slice(0, 4)) {
    loggedEvalIds.add(ev.tribute.id);
    logs.push({
      id: nextId('log'),
      category: 'gamemaker',
      text: ev.chronicleLog,
      involvedIds: [ev.tribute.id],
    });
  }

  // ---------------------------------------------------------------------------
  // 3. CAPITOL INTERVIEWS — ONLY log tributes that earn a spotlight (~25%)
  // ---------------------------------------------------------------------------
  const interviewDeltas: Record<string, number> = {};
  let interviewSpotlightCount = 0;

  if (state.config.trainingInterviewsEnabled !== false) {
    for (const t of living) {
      const spotlight = buildInterviewSpotlight(t);
      if (!spotlight) continue;
      interviewSpotlightCount += 1;
      interviewDeltas[t.id] = spotlight.delta;
      t.trainingInterviewHighlight = spotlight.logText;
      grantTrainingSpotlight(t, spotlight.delta);
      if (spotlight.delta > 0) {
        const bonusFunds = spotlight.delta * 4;
        t.donationFund += bonusFunds;
        t.stats.totalDonationFunds = (t.stats.totalDonationFunds ?? 0) + bonusFunds;
      }
      if (spotlight.delta < 0) {
        t.hadNegativeInterviewSpotlight = true;
        if (spotlight.wasCapitolDefiant) {
          t.wasDefiantInInterview = true;
        }
      }
      logs.push({
        id: nextId('log'),
        category: 'sponsor',
        isNegativeSpotlight: spotlight.delta < 0,
        text: spotlight.logText,
        involvedIds: [t.id],
      });
    }

    // Non-combat rivalry action: tributes with pre-game rivals may publicly smear them on stage
    let rivalSmearsLogged = 0;
    for (const t of shuffle([...living])) {
      if (rivalSmearsLogged >= 2) break;
      const rivalEntry = t.hatedTributes.find((h) => h.kind === 'pre_game_rival');
      if (!rivalEntry) continue;
      const rival = state.tributes[rivalEntry.targetId];
      if (!rival || !rival.alive) continue;
      const smearChance = t.morality === 'evil' ? 0.3 : t.morality === 'neutral' ? 0.18 : 0.08;
      if (rollChance(smearChance)) {
        rivalSmearsLogged += 1;
        const drop = t.cha >= 3 ? 2 : 1;
        grantTrainingSpotlight(rival, -drop);
        interviewDeltas[rival.id] = (interviewDeltas[rival.id] ?? 0) - drop;
        logs.push({
          id: nextId('log'),
          category: 'sponsor',
          isNegativeSpotlight: true,
          text: pickRandom([
            `Capitol Interview Smear: On stage with Caesar, ${t.name} (D${t.district}) mockingly exposes ${rival.name}'s (D${rival.district}) training-floor blunders to roaring audience laughter (-${drop} popularity for ${rival.name})!`,
            `Capitol Interview Smear: ${t.name} (D${t.district}) hijacks ${getPronouns(t).poss} interview to brand rival ${rival.name} (D${rival.district}) a fraud, souring Capitol sponsors against ${getPronouns(rival).obj} (-${drop} popularity for ${rival.name})!`,
          ]),
          involvedIds: [t.id, rival.id],
        });
      }
    }

    if (interviewSpotlightCount === 0 && rivalSmearsLogged === 0 && living.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `During the live Capitol interviews, none of the tributes manage to steal the evening's spotlight from the Gamemaker scores.`,
      });
    }
  }

  // Build final Training Scoreboard entries where message directly reflects the judge showcase & score
  for (const ev of sortedEvals) {
    const t = ev.tribute;
    trainingScores.push({
      tributeId: t.id,
      name: t.name,
      district: t.district,
      score: ev.score,
      interviewHighlight: ev.cardSummary,
      showcasePerformance: ev.cardSummary,
      popularityDelta: ev.scorePopDelta,
      interviewSpotlightDelta: interviewDeltas[t.id] ?? 0,
      avatarUrl: t.avatarUrl,
    });
  }

  syncStorylinesAfterPhase(state, logs, 'Pre-Game Training', {
    awardPhaseBuzz: false,
    allowBroadcasts: false,
  });
  refreshAllTributePeaks(state);
  state.pendingPhase = { type: 'bloodbath', dayNumber: 1 };
  state.inBloodbathPhase = false;

  return {
    id: nextId('page'),
    kind: 'training',
    title: 'Pre-Game Training & Capitol Interviews',
    subtitle: `Training alliances, Gamemaker evaluations (0–12), and Capitol interview spotlights ahead of ${theme.name}.`,
    dayNumber: 0,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    entries: [...logs],
    trainingScores,
    rosterSnapshot: snapshots.buildRosterSnapshot(state),
    teamsSnapshot: snapshots.buildTeamsSnapshot(state),
    romancesSnapshot: snapshots.buildCurrentRomancesSnapshot(state),
    startRosterSnapshot,
    startTeamsSnapshot,
    startRomancesSnapshot,
    startOrangeEventTributeIds: [],
    storylinesSnapshot: buildStorylinesSnapshot(state),
  };
}

/**
 * Gamemaker Mode: Override a tribute's Pre-Game Training Score live on the Training page.
 * Adjusts popularity bonus, donation fund delta, Training Scoreboard card, and adds a Gamemaker log entry.
 */
export function overrideTributeTrainingScore(
  state: EngineState,
  page: SimulationPage,
  tributeId: string,
  newScoreRaw: number,
  buildRosterSnapshot: (s: EngineState) => SimulationPage['rosterSnapshot']
): SimulationPage {
  const tribute = state.tributes[tributeId];
  if (!tribute) return page;
  const newScore = Math.max(0, Math.min(12, Math.round(newScoreRaw)));
  const oldScore = tribute.trainingScore ?? 6;
  if (newScore === oldScore) return page;

  const oldPop = getTrainingScorePopularityBonus(oldScore);
  const newPop = getTrainingScorePopularityBonus(newScore);
  const popDelta = newPop - oldPop;

  const getFund = (s: number) =>
    s >= 12 ? 24 : s >= 10 ? 16 : s >= 7 ? 10 : s >= 4 ? 5 : s >= 2 ? 2 : 0;
  const fundDelta = getFund(newScore) - getFund(oldScore);

  tribute.trainingScore = newScore;
  tribute.spotlightPopularityBonus += popDelta;
  tribute.donationFund = Math.max(0, tribute.donationFund + fundDelta);
  if (fundDelta > 0) {
    tribute.stats.totalDonationFunds = (tribute.stats.totalDonationFunds ?? 0) + fundDelta;
  }
  updateTributePeaks(state, tribute);

  const perf = buildShowcasePerformance(tribute, newScore);
  const gmLog: LogEntry = {
    id: nextId('log'),
    category: 'gamemaker',
    text: `Gamemaker Revision: The Head Gamemaker overrides ${tribute.name}'s (D${tribute.district}) private evaluation score from ${oldScore}/12 to ${newScore}/12 (${newPop >= 0 ? '+' : ''}${newPop} popularity).`,
    involvedIds: [tribute.id],
  };

  if (state.gamemakerActionsUsed) {
    state.gamemakerActionsUsed.log.push(
      `Pre-Game: Revised ${tribute.name}'s training score (${oldScore}/12 → ${newScore}/12)`
    );
  }

  const nextScores = (page.trainingScores ?? [])
    .map((entry) =>
      entry.tributeId === tribute.id
        ? {
            ...entry,
            score: newScore,
            popularityDelta: newPop,
            interviewHighlight: perf.cardSummary,
            showcasePerformance: perf.cardSummary,
          }
        : entry
    )
    .sort((a, b) => b.score - a.score || a.district - b.district);

  return {
    ...page,
    entries: [...page.entries, gmLog],
    trainingScores: nextScores,
    rosterSnapshot: buildRosterSnapshot(state),
  };
}
