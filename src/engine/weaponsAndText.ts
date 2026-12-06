import {
  ARMORS,
  BodyPart,
  Morality,
  TributeState,
  WEAPONS,
  WeaponDef,
} from './types';

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function rollChance(probability: number): boolean {
  return Math.random() < probability;
}

export interface PronounSet {
  subj: string;
  obj: string;
  poss: string;
  possPro: string;
  refl: string;
  isPlural: boolean;
}

export function getPronouns(t: Pick<TributeState, 'pronouns'>): PronounSet {
  if (t.pronouns === 'he/him') {
    return {
      subj: 'he',
      obj: 'him',
      poss: 'his',
      possPro: 'his',
      refl: 'himself',
      isPlural: false,
    };
  }
  if (t.pronouns === 'she/her') {
    return {
      subj: 'she',
      obj: 'her',
      poss: 'her',
      possPro: 'hers',
      refl: 'herself',
      isPlural: false,
    };
  }
  return {
    subj: 'they',
    obj: 'them',
    poss: 'their',
    possPro: 'theirs',
    refl: 'themself',
    isPlural: true,
  };
}

export function cap(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatNameList(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function formatTributeNames(tributes: Pick<TributeState, 'name'>[]): string {
  return formatNameList(tributes.map((t) => t.name));
}

export function v(
  t: Pick<TributeState, 'pronouns'>,
  singular: string,
  plural: string
): string {
  return t.pronouns === 'they/them' ? plural : singular;
}

export function pv(
  party: Pick<TributeState, 'name'>[],
  singular: string,
  plural: string
): string {
  return party.length === 1 ? singular : plural;
}

const PLURAL_WEAPON_IDS = new Set(['daggers', 'throwing_axes', 'fists']);

export function formatWeaponWithArticle(weaponId: string): string {
  const wep = WEAPONS[weaponId];
  const name = (wep?.name ?? weaponId.replace(/_/g, ' ')).toLowerCase();
  if (PLURAL_WEAPON_IDS.has(weaponId)) {
    return name;
  }
  return `a ${name}`;
}

export function canUseWeapon(t: TributeState, weaponId: string): boolean {
  const w = WEAPONS[weaponId];
  if (!w) return false;
  if (w.statType === 'either') return true;
  if (t.combatStatPreference === 'either') return true;
  return w.statType === t.combatStatPreference;
}

export function getCombatStatValue(t: TributeState): number {
  const w = WEAPONS[t.weaponId] || WEAPONS.fists;
  if (t.combatStatPreference === 'strength') return t.str;
  if (t.combatStatPreference === 'dex') return t.dex;
  // initial str === initial dex
  if (w.statType === 'strength') return t.str;
  if (w.statType === 'dex') return t.dex;
  return Math.max(t.str, t.dex);
}

export function getCombatScore(t: TributeState): number {
  const stat = getCombatStatValue(t);
  const wTier = WEAPONS[t.weaponId]?.tier ?? 0;
  const aTier = ARMORS[t.armorId]?.tier ?? 0;
  return stat + wTier + aTier;
}

export function chooseBestWeaponFromPool(
  t: TributeState,
  pool: string[],
  stickToCurrentIfTied = true
): { chosenId: string; remainingPool: string[] } {
  const currentTier = WEAPONS[t.weaponId]?.tier ?? 0;
  const usable = pool.filter((id) => canUseWeapon(t, id));
  if (usable.length === 0) {
    return { chosenId: t.weaponId, remainingPool: pool };
  }
  const bestPoolTier = Math.max(...usable.map((id) => WEAPONS[id].tier));
  if (bestPoolTier < currentTier) {
    return { chosenId: t.weaponId, remainingPool: pool };
  }
  if (bestPoolTier === currentTier && stickToCurrentIfTied && t.weaponId !== 'fists') {
    return { chosenId: t.weaponId, remainingPool: pool };
  }
  const topChoices = usable.filter((id) => WEAPONS[id].tier === bestPoolTier);
  const chosenId = pickRandom(topChoices);
  const idx = pool.indexOf(chosenId);
  const nextPool = [...pool];
  if (idx >= 0) {
    nextPool.splice(idx, 1);
  }
  if (t.weaponId !== 'fists' && t.weaponId !== chosenId) {
    nextPool.push(t.weaponId);
  }
  return { chosenId, remainingPool: nextPool };
}

export function chooseBestArmorFromPool(
  t: TributeState,
  pool: string[]
): { chosenId: string; remainingPool: string[] } {
  const currentTier = ARMORS[t.armorId]?.tier ?? 0;
  if (pool.length === 0) {
    return { chosenId: t.armorId, remainingPool: pool };
  }
  const bestTier = Math.max(...pool.map((id) => ARMORS[id]?.tier ?? 0));
  if (bestTier <= currentTier) {
    return { chosenId: t.armorId, remainingPool: pool };
  }
  const topChoices = pool.filter((id) => (ARMORS[id]?.tier ?? 0) === bestTier);
  const chosenId = pickRandom(topChoices);
  const idx = pool.indexOf(chosenId);
  const nextPool = [...pool];
  if (idx >= 0) {
    nextPool.splice(idx, 1);
  }
  if (t.armorId !== 'none') {
    nextPool.push(t.armorId);
  }
  return { chosenId, remainingPool: nextPool };
}

export function getEffectiveMorality(t: TributeState): Morality {
  const insanityLevel = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
  if (insanityLevel >= 2) return 'evil';
  if (insanityLevel === 1) {
    if (t.morality === 'good') return 'neutral';
    return 'evil';
  }
  return t.morality;
}

export function getWinProbability(diff: number): number {
  if (diff >= 12) return 1;
  if (diff <= -12) return 0;
  return (12 + diff) / 24;
}

export function getWoundProbability(winnerDiff: number): number {
  // winnerDiff = winnerScore - loserScore
  if (winnerDiff >= 12) return 0;
  const clamped = Math.max(-11, Math.min(11, winnerDiff));
  return (12 - clamped) / 48;
}

export function getSpareProbability(
  leaderMorality: Morality,
  loserCha: number,
  winnerTeamSize: number
): number {
  let effectiveMorality: Morality | 'guaranteed_kill' = leaderMorality;
  if (winnerTeamSize >= 5) {
    if (leaderMorality === 'good') effectiveMorality = 'evil';
    else effectiveMorality = 'guaranteed_kill';
  } else if (winnerTeamSize >= 3) {
    if (leaderMorality === 'good') effectiveMorality = 'neutral';
    else if (leaderMorality === 'neutral') effectiveMorality = 'evil';
    else effectiveMorality = 'guaranteed_kill';
  }

  if (effectiveMorality === 'guaranteed_kill') return 0;

  const c = Math.max(-2, Math.min(4, loserCha));
  if (effectiveMorality === 'evil') {
    if (c <= 0) return 0;
    return c * 0.05; // 1->5%, 2->10%, 3->15%, 4->20%
  }
  if (effectiveMorality === 'neutral') {
    return (c + 2) * 0.1; // -2->0%, -1->10%, 0->20%, ..., 4->60%
  }
  // good
  return 0.1 + (c + 2) * 0.15; // -2->10%, -1->25%, ..., 4->100%
}

export function getPersuasionProbability(cha: number): number {
  if (cha <= -2) return 0;
  if (cha === -1) return 0.05;
  if (cha === 0) return 0.2;
  if (cha === 1) return 0.35;
  if (cha === 2) return 0.5;
  if (cha === 3) return 0.65;
  return 0.8;
}

export function getPerceptionProbability(intScore: number): number {
  if (intScore <= -2) return 0;
  if (intScore === -1) return 0.05;
  if (intScore === 0) return 0.2;
  if (intScore === 1) return 0.35;
  if (intScore === 2) return 0.5;
  if (intScore === 3) return 0.65;
  return 0.8;
}

export function getStealthProbability(sneakerDex: number, observerInt: number): number {
  const diff = sneakerDex - observerInt;
  if (diff >= 5) return 1;
  if (diff <= -5) return 0;
  return (5 + diff) * 0.1;
}

export function getChaseEscapeProbability(runnerDex: number, fighterDex: number): number {
  const diff = runnerDex - fighterDex;
  if (diff >= 5) return 1;
  if (diff <= -5) return 0;
  return (5 + diff) * 0.1;
}

export function generateKillBlowMessage(
  attacker: TributeState,
  victim: TributeState,
  weapon: WeaponDef
): { message: string; causeOfDeath: string } {
  const zone = pickRandom(['head', 'neck', 'chest'] as const);
  const a = attacker.name;
  const vName = victim.name;
  const ap = getPronouns(attacker);
  const vp = getPronouns(victim);

  const templates: Record<string, Record<'head' | 'neck' | 'chest', [string, string]>> = {
    fists: {
      head: [
        `${a} overwhelms ${vName} in close quarters and delivers a devastating strike to ${vp.poss} head, killing ${vp.obj} instantly.`,
        `killed by ${a} with a lethal blow to the head`,
      ],
      neck: [
        `${a} traps ${vName} in a ruthless chokehold and crushes ${vp.poss} windpipe, ending ${vp.poss} life.`,
        `strangled to death by ${a}`,
      ],
      chest: [
        `${a} slams a brutal series of punches into ${vName}'s chest, collapsing ${vp.poss} lungs and killing ${vp.obj}.`,
        `beaten to death by ${a}`,
      ],
    },
    rock: {
      head: [
        `${a} bashes ${vName} across the skull with a heavy rock, killing ${vp.obj} on impact.`,
        `killed by ${a} with a rock strike to the head`,
      ],
      neck: [
        `${a} brings a jagged rock down violently onto ${vName}'s neck, snapping it instantly.`,
        `killed by ${a} with a rock blow to the neck`,
      ],
      chest: [
        `${a} pins ${vName} down and caves in ${vp.poss} chest with a heavy rock.`,
        `crushed in the chest by ${a} with a rock`,
      ],
    },
    mace: {
      head: [
        `${a} swings ${ap.poss} spiked mace directly into ${vName}'s head, shattering ${vp.poss} skull.`,
        `skull crushed by ${a}'s mace`,
      ],
      neck: [
        `${a} crushes the side of ${vName}'s neck with a devastating mace swing, killing ${vp.obj} instantly.`,
        `killed by ${a}'s mace strike to the neck`,
      ],
      chest: [
        `${a} drives ${ap.poss} mace squarely into ${vName}'s chest, caving in ${vp.poss} ribcage.`,
        `chest crushed by ${a}'s mace`,
      ],
    },
    throwing_axes: {
      head: [
        `${a} hurls a throwing axe across the clearing, burying the blade deep into ${vName}'s skull.`,
        `killed by ${a} with a thrown axe to the head`,
      ],
      neck: [
        `${a} whips a throwing axe through the air, cleaving straight into ${vName}'s neck and killing ${vp.obj}.`,
        `killed by ${a} with a thrown axe to the neck`,
      ],
      chest: [
        `${a} launches a throwing axe squarely into ${vName}'s chest, piercing ${vp.poss} heart.`,
        `killed by ${a} with a thrown axe to the chest`,
      ],
    },
    crafted_spear: {
      head: [
        `${a} lunges forward and drives ${ap.poss} crafted spear straight through ${vName}'s head.`,
        `impaled through the head by ${a}'s crafted spear`,
      ],
      neck: [
        `${a} thrusts ${ap.poss} crafted spear upward into ${vName}'s throat, killing ${vp.obj} in seconds.`,
        `stabbed in the neck by ${a}'s crafted spear`,
      ],
      chest: [
        `${a} plunges ${ap.poss} crafted spear deep into ${vName}'s chest, fatally piercing ${vp.poss} heart.`,
        `impaled through the chest by ${a}'s crafted spear`,
      ],
    },
    spear: {
      head: [
        `${a} drives the iron tip of ${ap.poss} spear clean through ${vName}'s head.`,
        `impaled through the head by ${a}'s spear`,
      ],
      neck: [
        `${a} pierces ${vName}'s neck with a lightning-fast spear thrust, dropping ${vp.obj} instantly.`,
        `stabbed in the neck by ${a}'s spear`,
      ],
      chest: [
        `${a} skewers ${vName} through the chest with ${ap.poss} spear, leaving ${vp.obj} lifeless on the ground.`,
        `impaled through the chest by ${a}'s spear`,
      ],
    },
    longsword: {
      head: [
        `${a} cleaves downward with ${ap.poss} longsword, splitting ${vName}'s head in a single stroke.`,
        `killed by ${a}'s longsword strike to the head`,
      ],
      neck: [
        `${a} sweeps ${ap.poss} longsword across ${vName}'s neck, decapitating ${vp.obj} cleanly.`,
        `decapitated by ${a}'s longsword`,
      ],
      chest: [
        `${a} slashes diagonally across ${vName}'s chest with ${ap.poss} longsword, cutting ${vp.obj} down fatally.`,
        `slain by ${a}'s longsword across the chest`,
      ],
    },
    crafted_slingshot: {
      head: [
        `${a} snaps a jagged stone from ${ap.poss} crafted slingshot straight into ${vName}'s temple, killing ${vp.obj} instantly.`,
        `killed by a stone from ${a}'s crafted slingshot to the head`,
      ],
      neck: [
        `${a} fires a high-velocity stone from ${ap.poss} crafted slingshot into ${vName}'s throat, crushing ${vp.poss} larynx.`,
        `killed by ${a}'s crafted slingshot to the neck`,
      ],
      chest: [
        `${a} launches a heavy iron pellet from ${ap.poss} crafted slingshot into ${vName}'s chest at lethal range, stopping ${vp.poss} heart.`,
        `killed by ${a}'s crafted slingshot to the chest`,
      ],
    },
    daggers: {
      head: [
        `${a} closes the gap and drives a dagger through ${vName}'s eye socket into ${vp.poss} brain.`,
        `stabbed in the head by ${a}'s daggers`,
      ],
      neck: [
        `${a} slips behind ${vName} and slices ${vp.poss} throat open with twin daggers.`,
        `throat slit by ${a}'s daggers`,
      ],
      chest: [
        `${a} plunges both daggers deep into ${vName}'s chest, puncturing ${vp.poss} heart.`,
        `stabbed in the chest by ${a}'s daggers`,
      ],
    },
    rapier: {
      head: [
        `${a} executes a lethal lunge, piercing ${vName}'s skull with the needle-sharp point of ${ap.poss} rapier.`,
        `run through the head by ${a}'s rapier`,
      ],
      neck: [
        `${a} darts forward and impales ${vName}'s neck with ${ap.poss} rapier, severing ${vp.poss} carotid artery.`,
        `impaled through the neck by ${a}'s rapier`,
      ],
      chest: [
        `${a} thrusts ${ap.poss} rapier cleanly through ${vName}'s chest, piercing ${vp.poss} heart.`,
        `run through the chest by ${a}'s rapier`,
      ],
    },
    crafted_bow: {
      head: [
        `${a} looses a makeshift arrow from ${ap.poss} crafted bow straight into ${vName}'s skull.`,
        `shot in the head by ${a}'s crafted bow`,
      ],
      neck: [
        `${a} fires an arrow from ${ap.poss} crafted bow that buries itself deep in ${vName}'s throat.`,
        `shot in the neck by ${a}'s crafted bow`,
      ],
      chest: [
        `${a} draws ${ap.poss} crafted bow and sends an arrow straight into ${vName}'s chest, killing ${vp.obj}.`,
        `shot in the chest by ${a}'s crafted bow`,
      ],
    },
    bow: {
      head: [
        `${a} releases a precision arrow from ${ap.poss} bow, striking ${vName} dead center in the forehead.`,
        `shot in the head by ${a}'s bow`,
      ],
      neck: [
        `${a} sends a feathered arrow whistling from ${ap.poss} bow through ${vName}'s neck.`,
        `shot in the neck by ${a}'s bow`,
      ],
      chest: [
        `${a} puts an arrow from ${ap.poss} bow squarely through ${vName}'s heart.`,
        `shot in the chest by ${a}'s bow`,
      ],
    },
    crossbow: {
      head: [
        `${a} pulls the trigger on ${ap.poss} crossbow and drives a heavy bolt straight through ${vName}'s head.`,
        `shot in the head by ${a}'s crossbow`,
      ],
      neck: [
        `${a} fires a crossbow bolt at lethal speed into ${vName}'s neck, killing ${vp.obj} instantly.`,
        `shot in the neck by ${a}'s crossbow`,
      ],
      chest: [
        `${a} slams a heavy crossbow bolt directly into ${vName}'s chest, punching straight through ${vp.poss} heart.`,
        `shot in the chest by ${a}'s crossbow`,
      ],
    },
    shortsword: {
      head: [
        `${a} brings ${ap.poss} shortsword down viciously across ${vName}'s skull, ending the fight instantly.`,
        `killed by ${a}'s shortsword blow to the head`,
      ],
      neck: [
        `${a} slices ${vName}'s neck open with a sweeping strike of ${ap.poss} shortsword.`,
        `neck slashed by ${a}'s shortsword`,
      ],
      chest: [
        `${a} drives ${ap.poss} shortsword through ${vName}'s chest in a lethal close-range thrust.`,
        `impaled through the chest by ${a}'s shortsword`,
      ],
    },
    trident: {
      head: [
        `${a} thrusts ${ap.poss} trident forward, driving all three prongs through ${vName}'s head.`,
        `impaled through the head by ${a}'s trident`,
      ],
      neck: [
        `${a} pins ${vName}'s throat against the ground with ${ap.poss} trident, piercing ${vp.poss} neck fatally.`,
        `impaled through the neck by ${a}'s trident`,
      ],
      chest: [
        `${a} plunges ${ap.poss} trident straight through ${vName}'s chest, killing ${vp.obj} instantly.`,
        `impaled through the chest by ${a}'s trident`,
      ],
    },
  };

  const entry = templates[weapon.id]?.[zone] ?? [
    `${a} kills ${vName} with ${ap.poss} ${weapon.name.toLowerCase()} in the ${zone}.`,
    `killed by ${a}'s ${weapon.name.toLowerCase()}`,
  ];

  return { message: entry[0], causeOfDeath: entry[1] };
}

export function generateWoundMessage(
  attacker: TributeState,
  victim: TributeState,
  weapon: WeaponDef,
  bodyPart: BodyPart
): { message: string; woundType: string; isBlunt: boolean } {
  const a = attacker.name;
  const vName = victim.name;
  const ap = getPronouns(attacker);
  const vp = getPronouns(victim);

  const isBlunt = weapon.damageType === 'blunt';
  const woundType =
    weapon.damageType === 'blunt'
      ? bodyPart === 'stomach'
        ? 'broken ribs'
        : 'broken bone'
      : weapon.damageType === 'slash'
      ? 'deep cut'
      : 'puncture wound';

  const zone: 'arm' | 'leg' | 'stomach' =
    bodyPart === 'left arm' || bodyPart === 'right arm'
      ? 'arm'
      : bodyPart === 'left leg' || bodyPart === 'right leg'
      ? 'leg'
      : 'stomach';

  const partLabel = bodyPart === 'stomach' ? (isBlunt ? 'ribs' : 'stomach') : bodyPart;

  const templates: Record<string, Record<'arm' | 'leg' | 'stomach', string>> = {
    fists: {
      arm: `${a} wrenches and breaks ${vName}'s ${partLabel} during a brutal grapple.`,
      leg: `${a} stomps hard onto ${vName}'s ${partLabel}, snapping the bone.`,
      stomach: `${a} delivers crushing punches to ${vName}'s torso, breaking ${vp.poss} ribs.`,
    },
    rock: {
      arm: `${a} smashes a heavy rock onto ${vName}'s ${partLabel}, fracturing the bone.`,
      leg: `${a} crushes ${vName}'s ${partLabel} with a heavy rock, breaking it.`,
      stomach: `${a} slams a rock violently into ${vName}'s side, cracking ${vp.poss} ribs.`,
    },
    mace: {
      arm: `${a} clips ${vName}'s ${partLabel} with ${ap.poss} mace, shattering the bone.`,
      leg: `${a} sweeps ${ap.poss} mace into ${vName}'s ${partLabel}, breaking it cleanly.`,
      stomach: `${a} strikes ${vName} across the torso with ${ap.poss} mace, breaking several ribs.`,
    },
    // Note: prompt rule: "Thrown weapons are used as melee weapons in the context of a wound"
    throwing_axes: {
      arm: `${a} hacks into ${vName}'s ${partLabel} in close quarters with a throwing axe, leaving a deep slash.`,
      leg: `${a} slashes across ${vName}'s ${partLabel} with a hand-held throwing axe.`,
      stomach: `${a} slices a deep gash across ${vName}'s stomach in close range with a throwing axe.`,
    },
    crafted_spear: {
      arm: `${a} jabs ${ap.poss} crafted spear into ${vName}'s ${partLabel}, piercing the muscle.`,
      leg: `${a} stabs ${vName}'s ${partLabel} with ${ap.poss} crafted spear, leaving a jagged puncture.`,
      stomach: `${a} grazes ${vName}'s abdomen with ${ap.poss} crafted spear, puncturing ${vp.poss} stomach.`,
    },
    spear: {
      arm: `${a} drives the point of ${ap.poss} spear through ${vName}'s ${partLabel}.`,
      leg: `${a} stabs ${vName} deep in the ${partLabel} with ${ap.poss} spear.`,
      stomach: `${a} punctures ${vName}'s stomach with a glancing thrust of ${ap.poss} spear.`,
    },
    longsword: {
      arm: `${a} slashes ${vName}'s ${partLabel} deeply with ${ap.poss} longsword.`,
      leg: `${a} cuts a wide gash across ${vName}'s ${partLabel} with ${ap.poss} longsword.`,
      stomach: `${a} carves a severe slash across ${vName}'s stomach with ${ap.poss} longsword.`,
    },
    crafted_slingshot: {
      arm: `${a} snaps a stone from ${ap.poss} crafted slingshot into ${vName}'s ${partLabel}, fracturing the bone.`,
      leg: `${a} strikes ${vName}'s ${partLabel} with a slingshot stone, breaking the bone.`,
      stomach: `${a} launches a heavy stone from ${ap.poss} crafted slingshot into ${vName}'s torso, cracking ${vp.poss} ribs.`,
    },
    daggers: {
      arm: `${a} stabs a dagger deep into ${vName}'s ${partLabel}.`,
      leg: `${a} sinks a dagger into ${vName}'s ${partLabel}, leaving a painful puncture wound.`,
      stomach: `${a} stabs ${vName} in the stomach with a dagger before ${vName} breaks free.`,
    },
    rapier: {
      arm: `${a} pierces ${vName}'s ${partLabel} cleanly with the tip of ${ap.poss} rapier.`,
      leg: `${a} lunges and punctures ${vName}'s ${partLabel} with ${ap.poss} rapier.`,
      stomach: `${a} grazes and punctures ${vName}'s stomach with a sharp thrust of ${ap.poss} rapier.`,
    },
    crafted_bow: {
      arm: `${a} looses an arrow from ${ap.poss} crafted bow into ${vName}'s ${partLabel}.`,
      leg: `${a} hits ${vName} in the ${partLabel} with an arrow from ${ap.poss} crafted bow.`,
      stomach: `${a} lodges an arrow from ${ap.poss} crafted bow into ${vName}'s stomach.`,
    },
    bow: {
      arm: `${a} shoots ${vName} through the ${partLabel} with ${ap.poss} bow.`,
      leg: `${a} pins ${vName}'s ${partLabel} with an arrow fired from ${ap.poss} bow.`,
      stomach: `${a} strikes ${vName} in the stomach with an arrow from ${ap.poss} bow.`,
    },
    crossbow: {
      arm: `${a} fires a crossbow bolt straight through ${vName}'s ${partLabel}.`,
      leg: `${a} punches a crossbow bolt into ${vName}'s ${partLabel}.`,
      stomach: `${a} strikes ${vName} in the stomach with a heavy crossbow bolt.`,
    },
    shortsword: {
      arm: `${a} slashes a deep cut into ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
      leg: `${a} slices across ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
      stomach: `${a} cuts across ${vName}'s stomach with a quick swipe of ${ap.poss} shortsword.`,
    },
    trident: {
      arm: `${a} punctures ${vName}'s ${partLabel} with the prongs of ${ap.poss} trident.`,
      leg: `${a} stabs ${vName}'s ${partLabel} with ${ap.poss} trident.`,
      stomach: `${a} tears a deep puncture wound across ${vName}'s stomach with ${ap.poss} trident.`,
    },
  };

  const message =
    templates[weapon.id]?.[zone] ??
    `${a} inflicts a ${woundType} on ${vName}'s ${partLabel} with ${ap.poss} ${weapon.name.toLowerCase()}.`;

  return { message, woundType, isBlunt };
}
