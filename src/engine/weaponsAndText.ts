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
  if (cha === 4) return 0.8;
  if (cha === 5) return 0.95;
  return 1;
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
  if (diff >= 3) return 1;
  if (diff <= -5) return 0;
  return 0.625 + diff * 0.125;
}

export function generateKillBlowMessage(
  attacker: TributeState,
  victim: TributeState,
  weapon: WeaponDef
): { message: string; causeOfDeath: string } {
  const a = attacker.name;
  const vName = victim.name;
  const ap = getPronouns(attacker);
  const vp = getPronouns(victim);

  const templates: Record<string, [string, string][]> = {
    fists: [
      [
        `${a} overwhelms ${vName} in close quarters and delivers a devastating strike to ${vp.poss} head, killing ${vp.obj} instantly.`,
        `killed by ${a} with a lethal blow to the head`,
      ],
      [
        `${a} traps ${vName} in a ruthless chokehold and crushes ${vp.poss} windpipe, ending ${vp.poss} life.`,
        `strangled to death by ${a}`,
      ],
      [
        `${a} slams a brutal series of punches into ${vName}'s chest, collapsing ${vp.poss} lungs and killing ${vp.obj}.`,
        `beaten to death by ${a}`,
      ],
      [
        `${a} tackles ${vName} to the dirt, locks ${ap.poss} hands around ${vp.poss} neck, and violently snaps ${vp.poss} spine.`,
        `neck snapped by ${a}`,
      ],
      [
        `${a} hurls ${vName} headfirst into a jagged boulder with bone-shattering force, killing ${vp.obj} on impact.`,
        `slammed headfirst into a rock by ${a}`,
      ],
      [
        `${a} pins ${vName} face-down in the mud and suffocates ${vp.obj} until ${vp.subj} ${v(victim, 'stops', 'stop')} struggling.`,
        `suffocated to death by ${a}`,
      ],
      [
        `${a} beats ${vName} relentlessly to the ground, rupturing ${vp.poss} internal organs with a vicious flurry of kicks and punches.`,
        `beaten to death by ${a}`,
      ],
    ],
    rock: [
      [
        `${a} bashes ${vName} across the skull with a heavy rock, killing ${vp.obj} on impact.`,
        `killed by ${a} with a rock strike to the head`,
      ],
      [
        `${a} brings a jagged rock down violently onto ${vName}'s neck, snapping it instantly.`,
        `killed by ${a} with a rock blow to the neck`,
      ],
      [
        `${a} pins ${vName} down and caves in ${vp.poss} chest with a heavy rock.`,
        `crushed in the chest by ${a} with a rock`,
      ],
      [
        `${a} hurls a hefty stone from close range, shattering ${vName}'s jaw and knocking ${vp.obj} lifeless to the ground.`,
        `bludgeoned to death by ${a} with a rock`,
      ],
      [
        `${a} knocks ${vName} off ${vp.poss} feet and drives a sharp-edged boulder down into ${vp.poss} spine.`,
        `spine crushed by ${a} with a rock`,
      ],
      [
        `${a} slams a jagged stone repeatedly into ${vName}'s ribs and gut until ${vp.subj} ${v(victim, 'succumbs', 'succumb')} to internal bleeding.`,
        `beaten to death by ${a} with a rock`,
      ],
      [
        `${a} crushes ${vName}'s temple with a desperate swing of a heavy rock, ending the struggle in a heartbeat.`,
        `killed by ${a} with a heavy rock`,
      ],
    ],
    mace: [
      [
        `${a} swings ${ap.poss} spiked mace directly into ${vName}'s head, shattering ${vp.poss} skull.`,
        `skull crushed by ${a}'s mace`,
      ],
      [
        `${a} crushes the side of ${vName}'s neck with a devastating mace swing, killing ${vp.obj} instantly.`,
        `killed by ${a}'s mace strike to the neck`,
      ],
      [
        `${a} drives ${ap.poss} mace squarely into ${vName}'s chest, caving in ${vp.poss} ribcage.`,
        `chest crushed by ${a}'s mace`,
      ],
      [
        `${a} hooks the spiked head of ${ap.poss} mace into ${vName}'s lower back, shattering ${vp.poss} spine in a brutal blow.`,
        `spine shattered by ${a}'s mace`,
      ],
      [
        `${a} sweeps ${vName}'s legs out from under ${vp.obj} and brings ${ap.poss} mace crashing down across ${vp.poss} abdomen, fatally rupturing ${vp.poss} organs.`,
        `bludgeoned fatally in the gut by ${a}'s mace`,
      ],
      [
        `${a} delivers a thunderous overhead blow with ${ap.poss} mace, pulverizing ${vName}'s shoulder and collar before finishing ${vp.obj} on the ground.`,
        `crushed to death by ${a}'s mace`,
      ],
      [
        `${a} whips ${ap.poss} spiked mace across ${vName}'s flank, tearing deep wounds and snapping ribs until ${vName} collapses dead.`,
        `beaten to death by ${a}'s mace`,
      ],
    ],
    throwing_axes: [
      [
        `${a} hurls a throwing axe across the clearing, burying the blade deep into ${vName}'s skull.`,
        `killed by ${a} with a thrown axe to the head`,
      ],
      [
        `${a} whips a throwing axe through the air, cleaving straight into ${vName}'s neck and killing ${vp.obj}.`,
        `killed by ${a} with a thrown axe to the neck`,
      ],
      [
        `${a} launches a throwing axe squarely into ${vName}'s chest, piercing ${vp.poss} heart.`,
        `killed by ${a} with a thrown axe to the chest`,
      ],
      [
        `${a} sends a spinning throwing axe slicing deep into ${vName}'s gut; ${vName} collapses and bleeds out in moments.`,
        `killed by ${a} with a thrown axe to the stomach`,
      ],
      [
        `${a} plants a throwing axe squarely between ${vName}'s shoulder blades, severing ${vp.poss} spine as ${vp.subj} ${v(victim, 'staggers', 'stagger')} forward.`,
        `struck in the back by ${a}'s throwing axe`,
      ],
      [
        `${a} hacks into ${vName}'s thigh in close quarters with a throwing axe, severing ${vp.poss} femoral artery before delivering the killing blow.`,
        `hacked down by ${a}'s throwing axes`,
      ],
      [
        `${a} lets fly two throwing axes in rapid succession—the first drops ${vName} to ${vp.poss} knees, and the second ends ${vp.poss} life.`,
        `killed by a barrage of ${a}'s throwing axes`,
      ],
    ],
    crafted_spear: [
      [
        `${a} lunges forward and drives ${ap.poss} crafted spear straight through ${vName}'s head.`,
        `impaled through the head by ${a}'s crafted spear`,
      ],
      [
        `${a} thrusts ${ap.poss} crafted spear upward into ${vName}'s throat, killing ${vp.obj} in seconds.`,
        `stabbed in the neck by ${a}'s crafted spear`,
      ],
      [
        `${a} plunges ${ap.poss} crafted spear deep into ${vName}'s chest, fatally piercing ${vp.poss} heart.`,
        `impaled through the chest by ${a}'s crafted spear`,
      ],
      [
        `${a} rams the fire-hardened tip of ${ap.poss} crafted spear deep into ${vName}'s stomach, leaving ${vp.obj} to bleed out in the dirt.`,
        `gutted by ${a}'s crafted spear`,
      ],
      [
        `${a} hurls ${ap.poss} crafted spear like a javelin, pinning ${vName} through the back against the ground.`,
        `impaled through the back by ${a}'s crafted spear`,
      ],
      [
        `${a} skewers ${vName} through the side beneath the ribs with ${ap.poss} crafted spear, puncturing ${vp.poss} lungs.`,
        `impaled through the side by ${a}'s crafted spear`,
      ],
      [
        `${a} trips ${vName} with the shaft of ${ap.poss} crafted spear and drives the sharpened point fatally into ${vp.poss} torso.`,
        `run through by ${a}'s crafted spear`,
      ],
    ],
    spear: [
      [
        `${a} drives the iron tip of ${ap.poss} spear clean through ${vName}'s head.`,
        `impaled through the head by ${a}'s spear`,
      ],
      [
        `${a} pierces ${vName}'s neck with a lightning-fast spear thrust, dropping ${vp.obj} instantly.`,
        `stabbed in the neck by ${a}'s spear`,
      ],
      [
        `${a} skewers ${vName} through the chest with ${ap.poss} spear, leaving ${vp.obj} lifeless on the ground.`,
        `impaled through the chest by ${a}'s spear`,
      ],
      [
        `${a} hurls ${ap.poss} spear across the arena, impaling ${vName} cleanly through the abdomen and dropping ${vp.obj} on the spot.`,
        `impaled through the gut by ${a}'s spear`,
      ],
      [
        `${a} drives ${ap.poss} spear downward through ${vName}'s collarbone and deep into ${vp.poss} lungs.`,
        `impaled by ${a}'s spear`,
      ],
      [
        `${a} catches ${vName} mid-turn and runs ${ap.poss} spear straight through ${vp.poss} spine.`,
        `impaled through the back by ${a}'s spear`,
      ],
      [
        `${a} slices open ${vName}'s femoral artery with a sweeping spear thrust before finishing ${vp.obj} with a downward plunge.`,
        `killed by ${a}'s spear`,
      ],
    ],
    longsword: [
      [
        `${a} cleaves downward with ${ap.poss} longsword, splitting ${vName}'s head in a single stroke.`,
        `killed by ${a}'s longsword strike to the head`,
      ],
      [
        `${a} sweeps ${ap.poss} longsword across ${vName}'s neck, decapitating ${vp.obj} cleanly.`,
        `decapitated by ${a}'s longsword`,
      ],
      [
        `${a} slashes diagonally across ${vName}'s chest with ${ap.poss} longsword, cutting ${vp.obj} down fatally.`,
        `slain by ${a}'s longsword across the chest`,
      ],
      [
        `${a} swings ${ap.poss} longsword in a brutal horizontal arc, disemboweling ${vName} where ${vp.subj} ${v(victim, 'stands', 'stand')}.`,
        `disemboweled by ${a}'s longsword`,
      ],
      [
        `${a} drives the full length of ${ap.poss} longsword straight through ${vName}'s midsection and out ${vp.poss} back.`,
        `run through by ${a}'s longsword`,
      ],
      [
        `${a} hacks through ${vName}'s guard with ${ap.poss} longsword, severing ${vp.poss} sword arm and cutting ${vp.obj} down before ${vp.subj} can recover.`,
        `cut down by ${a}'s longsword`,
      ],
      [
        `${a} steps past ${vName}'s strike and cleaves deeply into ${vp.poss} spine with a two-handed blow of ${ap.poss} longsword.`,
        `slain from behind by ${a}'s longsword`,
      ],
    ],
    crafted_slingshot: [
      [
        `${a} snaps a jagged stone from ${ap.poss} crafted slingshot straight into ${vName}'s temple, killing ${vp.obj} instantly.`,
        `killed by a stone from ${a}'s crafted slingshot to the head`,
      ],
      [
        `${a} fires a high-velocity stone from ${ap.poss} crafted slingshot into ${vName}'s throat, crushing ${vp.poss} larynx.`,
        `killed by ${a}'s crafted slingshot to the neck`,
      ],
      [
        `${a} launches a heavy iron pellet from ${ap.poss} crafted slingshot into ${vName}'s chest at lethal range, stopping ${vp.poss} heart.`,
        `killed by ${a}'s crafted slingshot to the chest`,
      ],
      [
        `${a} whips a razor-edged flint from ${ap.poss} crafted slingshot straight into ${vName}'s eye, dropping ${vp.obj} dead on the spot.`,
        `killed by ${a}'s crafted slingshot`,
      ],
      [
        `${a} cracks a dense river stone from ${ap.poss} crafted slingshot into the base of ${vName}'s skull, severing ${vp.poss} brainstem.`,
        `struck in the back of the head by ${a}'s crafted slingshot`,
      ],
      [
        `${a} peppers ${vName} with a relentless volley of slingshot stones, shattering ${vp.poss} ribs and dropping ${vp.obj} before a final fatal shot to the skull.`,
        `pelted to death by ${a}'s crafted slingshot`,
      ],
    ],
    daggers: [
      [
        `${a} closes the gap and drives a dagger through ${vName}'s eye socket into ${vp.poss} brain.`,
        `stabbed in the head by ${a}'s daggers`,
      ],
      [
        `${a} slips behind ${vName} and slices ${vp.poss} throat open with twin daggers.`,
        `throat slit by ${a}'s daggers`,
      ],
      [
        `${a} plunges both daggers deep into ${vName}'s chest, puncturing ${vp.poss} heart.`,
        `stabbed in the chest by ${a}'s daggers`,
      ],
      [
        `${a} ducks inside ${vName}'s reach and shreds ${vp.poss} abdomen with a blinding flurry of dagger thrusts.`,
        `stabbed fatally in the gut by ${a}'s daggers`,
      ],
      [
        `${a} slices across the inside of ${vName}'s thigh with a dagger, severing ${vp.poss} femoral artery as ${vName} bleeds out within seconds.`,
        `bled out after being slashed by ${a}'s daggers`,
      ],
      [
        `${a} twists past ${vName}'s defense and sinks both daggers deep into ${vp.poss} kidneys and spine.`,
        `stabbed in the back by ${a}'s daggers`,
      ],
      [
        `${a} hurls a dagger cleanly into ${vName}'s chest to stagger ${vp.obj}, then closes in to finish ${vp.obj} with the second blade.`,
        `slain by ${a}'s twin daggers`,
      ],
    ],
    rapier: [
      [
        `${a} executes a lethal lunge, piercing ${vName}'s skull with the needle-sharp point of ${ap.poss} rapier.`,
        `run through the head by ${a}'s rapier`,
      ],
      [
        `${a} darts forward and impales ${vName}'s neck with ${ap.poss} rapier, severing ${vp.poss} carotid artery.`,
        `impaled through the neck by ${a}'s rapier`,
      ],
      [
        `${a} thrusts ${ap.poss} rapier cleanly through ${vName}'s chest, piercing ${vp.poss} heart.`,
        `run through the chest by ${a}'s rapier`,
      ],
      [
        `${a} parries ${vName} effortlessly and slides ${ap.poss} rapier deep through ${vp.poss} stomach and spine.`,
        `skewered through the gut by ${a}'s rapier`,
      ],
      [
        `${a} flicks ${ap.poss} rapier upward beneath ${vName}'s chin, ending the duel in a single ruthless stroke.`,
        `run through by ${a}'s rapier`,
      ],
      [
        `${a} punctures both of ${vName}'s lungs with a rapid pair of rapier thrusts, leaving ${vp.obj} gasping ${vp.poss} last breath.`,
        `stabbed fatally by ${a}'s rapier`,
      ],
      [
        `${a} darts past ${vName}'s side and slips ${ap.poss} rapier straight through the gap between ${vp.poss} ribs from behind.`,
        `impaled from behind by ${a}'s rapier`,
      ],
    ],
    crafted_bow: [
      [
        `${a} looses a makeshift arrow from ${ap.poss} crafted bow straight into ${vName}'s skull.`,
        `shot in the head by ${a}'s crafted bow`,
      ],
      [
        `${a} fires an arrow from ${ap.poss} crafted bow that buries itself deep in ${vName}'s throat.`,
        `shot in the neck by ${a}'s crafted bow`,
      ],
      [
        `${a} draws ${ap.poss} crafted bow and sends an arrow straight into ${vName}'s chest, killing ${vp.obj}.`,
        `shot in the chest by ${a}'s crafted bow`,
      ],
      [
        `${a} puts a ragged arrow from ${ap.poss} crafted bow deep into ${vName}'s gut, followed quickly by a fatal second shot.`,
        `shot dead by ${a}'s crafted bow`,
      ],
      [
        `${a} catches ${vName} in the back with an arrow from ${ap.poss} crafted bow, piercing ${vp.poss} spine and dropping ${vp.obj} lifeless.`,
        `shot in the back by ${a}'s crafted bow`,
      ],
      [
        `${a} fires a point-blank arrow from ${ap.poss} crafted bow straight through ${vName}'s ribs into ${vp.poss} lungs.`,
        `shot through the lungs by ${a}'s crafted bow`,
      ],
    ],
    bow: [
      [
        `${a} releases a precision arrow from ${ap.poss} bow, striking ${vName} dead center in the forehead.`,
        `shot in the head by ${a}'s bow`,
      ],
      [
        `${a} sends a feathered arrow whistling from ${ap.poss} bow through ${vName}'s neck.`,
        `shot in the neck by ${a}'s bow`,
      ],
      [
        `${a} puts an arrow from ${ap.poss} bow squarely through ${vName}'s heart.`,
        `shot in the chest by ${a}'s bow`,
      ],
      [
        `${a} fires an arrow from ${ap.poss} bow straight through ${vName}'s back, punching through ${vp.poss} lungs and dropping ${vp.obj} instantly.`,
        `shot in the back by ${a}'s bow`,
      ],
      [
        `${a} looses two arrows from ${ap.poss} bow in seamless succession—one pierces ${vName}'s thigh to drop ${vp.obj}, and the next finishes ${vp.obj} cleanly.`,
        `gunned down by ${a}'s bow`,
      ],
      [
        `${a} sinks a barbed arrow from ${ap.poss} bow deep into ${vName}'s abdomen, severing a major artery as ${vName} collapses dead.`,
        `shot fatally in the gut by ${a}'s bow`,
      ],
      [
        `${a} threads an arrow from ${ap.poss} bow directly through ${vName}'s eye from across the clearing.`,
        `shot through the eye by ${a}'s bow`,
      ],
    ],
    crossbow: [
      [
        `${a} pulls the trigger on ${ap.poss} crossbow and drives a heavy bolt straight through ${vName}'s head.`,
        `shot in the head by ${a}'s crossbow`,
      ],
      [
        `${a} fires a crossbow bolt at lethal speed into ${vName}'s neck, killing ${vp.obj} instantly.`,
        `shot in the neck by ${a}'s crossbow`,
      ],
      [
        `${a} slams a heavy crossbow bolt directly into ${vName}'s chest, punching straight through ${vp.poss} heart.`,
        `shot in the chest by ${a}'s crossbow`,
      ],
      [
        `${a} sends a steel crossbow bolt tearing straight through ${vName}'s stomach and out ${vp.poss} spine.`,
        `shot through the gut by ${a}'s crossbow`,
      ],
      [
        `${a} fires ${ap.poss} crossbow from close range, pinning ${vName} dead against a tree trunk with a bolt through the torso.`,
        `pinned and killed by ${a}'s crossbow`,
      ],
      [
        `${a} snaps off a crossbow bolt into ${vName}'s back, shattering ${vp.poss} spine before ${vp.subj} can even turn around.`,
        `shot in the back by ${a}'s crossbow`,
      ],
      [
        `${a} puts a crossbow bolt straight through ${vName}'s upper thigh and femoral artery; ${vName} bleeds out before ${vp.subj} can crawl away.`,
        `bled out from ${a}'s crossbow bolt`,
      ],
    ],
    shortsword: [
      [
        `${a} brings ${ap.poss} shortsword down viciously across ${vName}'s skull, ending the fight instantly.`,
        `killed by ${a}'s shortsword blow to the head`,
      ],
      [
        `${a} slices ${vName}'s neck open with a sweeping strike of ${ap.poss} shortsword.`,
        `neck slashed by ${a}'s shortsword`,
      ],
      [
        `${a} drives ${ap.poss} shortsword through ${vName}'s chest in a lethal close-range thrust.`,
        `impaled through the chest by ${a}'s shortsword`,
      ],
      [
        `${a} plunges ${ap.poss} shortsword to the hilt in ${vName}'s stomach and twists, dropping ${vp.obj} fatally.`,
        `gutted by ${a}'s shortsword`,
      ],
      [
        `${a} slashes across ${vName}'s hamstrings to bring ${vp.obj} down, then drives ${ap.poss} shortsword cleanly through ${vp.poss} back.`,
        `cut down by ${a}'s shortsword`,
      ],
      [
        `${a} slips inside ${vName}'s reach and carves a lethal gash across ${vp.poss} flank and ribs with ${ap.poss} shortsword.`,
        `slain by ${a}'s shortsword`,
      ],
      [
        `${a} thrusts ${ap.poss} shortsword upward beneath ${vName}'s ribcage, piercing ${vp.poss} heart from below.`,
        `stabbed fatally by ${a}'s shortsword`,
      ],
    ],
    trident: [
      [
        `${a} thrusts ${ap.poss} trident forward, driving all three prongs through ${vName}'s head.`,
        `impaled through the head by ${a}'s trident`,
      ],
      [
        `${a} pins ${vName}'s throat against the ground with ${ap.poss} trident, piercing ${vp.poss} neck fatally.`,
        `impaled through the neck by ${a}'s trident`,
      ],
      [
        `${a} plunges ${ap.poss} trident straight through ${vName}'s chest, killing ${vp.obj} instantly.`,
        `impaled through the chest by ${a}'s trident`,
      ],
      [
        `${a} hurls ${ap.poss} trident with terrifying accuracy, skewering ${vName} through the abdomen and knocking ${vp.obj} dead into the dirt.`,
        `skewered through the gut by ${a}'s trident`,
      ],
      [
        `${a} hooks ${vName}'s leg with the prongs of ${ap.poss} trident, yanks ${vp.obj} off balance, and impales ${vp.obj} through the back.`,
        `impaled through the back by ${a}'s trident`,
      ],
      [
        `${a} drives ${ap.poss} trident cleanly through ${vName}'s side, tearing through ${vp.poss} lungs and ribs.`,
        `impaled by ${a}'s trident`,
      ],
      [
        `${a} lifts ${vName} right off the ground on the prongs of ${ap.poss} trident before casting ${vp.obj} aside lifeless.`,
        `skewered to death by ${a}'s trident`,
      ],
    ],
  };

  const list = templates[weapon.id];
  const entry = list
    ? pickRandom(list)
    : ([
        `${a} kills ${vName} with ${ap.poss} ${weapon.name.toLowerCase()}.`,
        `killed by ${a}'s ${weapon.name.toLowerCase()}`,
      ] as [string, string]);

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

  const templates: Record<string, Record<'arm' | 'leg' | 'stomach', string[]>> = {
    fists: {
      arm: [
        `${a} wrenches and breaks ${vName}'s ${partLabel} during a brutal grapple.`,
        `${a} twists ${vName}'s ${partLabel} backward until the bone snaps with an audible crack.`,
        `${a} slams ${vName}'s ${partLabel} hard against a tree trunk, fracturing it.`,
      ],
      leg: [
        `${a} stomps hard onto ${vName}'s ${partLabel}, snapping the bone.`,
        `${a} delivers a crushing kick into ${vName}'s ${partLabel}, buckling and breaking it.`,
        `${a} twists ${vName}'s ${partLabel} violently during a takedown, fracturing the bone.`,
      ],
      stomach: [
        `${a} delivers crushing punches to ${vName}'s torso, breaking ${vp.poss} ribs.`,
        `${a} drives a knee brutally into ${vName}'s midsection, cracking several of ${vp.poss} ribs.`,
        `${a} slams ${vName} rib-first onto hard ground, snapping ${vp.poss} ribs.`,
      ],
    },
    rock: {
      arm: [
        `${a} smashes a heavy rock onto ${vName}'s ${partLabel}, fracturing the bone.`,
        `${a} swings a jagged stone into ${vName}'s ${partLabel}, breaking it cleanly.`,
        `${a} batters ${vName}'s raised ${partLabel} with a heavy rock, snapping the bone.`,
      ],
      leg: [
        `${a} crushes ${vName}'s ${partLabel} with a heavy rock, breaking it.`,
        `${a} hurls a hefty stone into ${vName}'s ${partLabel}, fracturing the bone and staggering ${vp.obj}.`,
        `${a} brings a boulder down onto ${vName}'s ${partLabel}, snapping it.`,
      ],
      stomach: [
        `${a} slams a rock violently into ${vName}'s side, cracking ${vp.poss} ribs.`,
        `${a} clubs ${vName} across the torso with a heavy stone, breaking ${vp.poss} ribs.`,
        `${a} drives a heavy rock straight into ${vName}'s ribcage, fracturing several ribs.`,
      ],
    },
    mace: {
      arm: [
        `${a} clips ${vName}'s ${partLabel} with ${ap.poss} mace, shattering the bone.`,
        `${a} swings ${ap.poss} spiked mace into ${vName}'s ${partLabel}, breaking it under the impact.`,
        `${a} crushes ${vName}'s ${partLabel} with a heavy blow from ${ap.poss} mace.`,
      ],
      leg: [
        `${a} sweeps ${ap.poss} mace into ${vName}'s ${partLabel}, breaking it cleanly.`,
        `${a} smashes ${ap.poss} mace against ${vName}'s ${partLabel}, fracturing the bone.`,
        `${a} batters ${vName}'s ${partLabel} with a low swing of ${ap.poss} mace, shattering it.`,
      ],
      stomach: [
        `${a} strikes ${vName} across the torso with ${ap.poss} mace, breaking several ribs.`,
        `${a} rams ${ap.poss} mace into ${vName}'s flank, caving in ${vp.poss} ribs.`,
        `${a} lands a punishing swing of ${ap.poss} mace against ${vName}'s midsection, cracking ${vp.poss} ribs.`,
      ],
    },
    // Note: Thrown weapons are used as melee weapons in the context of a wound
    throwing_axes: {
      arm: [
        `${a} hacks into ${vName}'s ${partLabel} in close quarters with a throwing axe, leaving a deep slash.`,
        `${a} rips a vicious gash along ${vName}'s ${partLabel} with a hand-held throwing axe.`,
        `${a} catches ${vName}'s ${partLabel} with a close-range chop of ${ap.poss} throwing axe.`,
      ],
      leg: [
        `${a} slashes across ${vName}'s ${partLabel} with a hand-held throwing axe.`,
        `${a} hacks deeply into ${vName}'s ${partLabel} at close quarters with a throwing axe.`,
        `${a} carves a bleeding wound along ${vName}'s ${partLabel} with ${ap.poss} throwing axe.`,
      ],
      stomach: [
        `${a} slices a deep gash across ${vName}'s stomach in close range with a throwing axe.`,
        `${a} rakes the blade of a throwing axe across ${vName}'s abdomen, opening a nasty cut.`,
        `${a} slashes ${vName}'s midsection deeply in close quarters with a throwing axe.`,
      ],
    },
    crafted_spear: {
      arm: [
        `${a} jabs ${ap.poss} crafted spear into ${vName}'s ${partLabel}, piercing the muscle.`,
        `${a} skewers the flesh of ${vName}'s ${partLabel} with a quick thrust of ${ap.poss} crafted spear.`,
        `${a} drives the jagged point of ${ap.poss} crafted spear into ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} stabs ${vName}'s ${partLabel} with ${ap.poss} crafted spear, leaving a jagged puncture.`,
        `${a} lunges low and pierces ${vName}'s ${partLabel} with ${ap.poss} crafted spear.`,
        `${a} catches ${vName}'s ${partLabel} with a sharp jab of ${ap.poss} crafted spear.`,
      ],
      stomach: [
        `${a} grazes ${vName}'s abdomen with ${ap.poss} crafted spear, puncturing ${vp.poss} stomach.`,
        `${a} thrusts ${ap.poss} crafted spear into ${vName}'s side, leaving a bleeding stomach puncture.`,
        `${a} punches the sharpened tip of ${ap.poss} crafted spear into ${vName}'s belly.`,
      ],
    },
    spear: {
      arm: [
        `${a} drives the point of ${ap.poss} spear through ${vName}'s ${partLabel}.`,
        `${a} jabs ${ap.poss} spear sharply into ${vName}'s ${partLabel}, opening a deep puncture.`,
        `${a} pierces ${vName}'s ${partLabel} with a swift thrust of ${ap.poss} spear.`,
      ],
      leg: [
        `${a} stabs ${vName} deep in the ${partLabel} with ${ap.poss} spear.`,
        `${a} darts low and punctures ${vName}'s ${partLabel} with the iron head of ${ap.poss} spear.`,
        `${a} impales the muscle of ${vName}'s ${partLabel} with a sharp spear thrust.`,
      ],
      stomach: [
        `${a} punctures ${vName}'s stomach with a glancing thrust of ${ap.poss} spear.`,
        `${a} drives the blade of ${ap.poss} spear into ${vName}'s abdomen, wounding ${vp.obj} badly.`,
        `${a} catches ${vName} across the stomach with a stabbing lunge of ${ap.poss} spear.`,
      ],
    },
    longsword: {
      arm: [
        `${a} slashes ${vName}'s ${partLabel} deeply with ${ap.poss} longsword.`,
        `${a} carves a long, bleeding gash down ${vName}'s ${partLabel} with ${ap.poss} longsword.`,
        `${a} sweeps ${ap.poss} longsword across ${vName}'s ${partLabel}, slicing deep into the flesh.`,
      ],
      leg: [
        `${a} cuts a wide gash across ${vName}'s ${partLabel} with ${ap.poss} longsword.`,
        `${a} swings ${ap.poss} longsword low, slashing deeply into ${vName}'s ${partLabel}.`,
        `${a} tears a severe cut across ${vName}'s ${partLabel} with a heavy stroke of ${ap.poss} longsword.`,
      ],
      stomach: [
        `${a} carves a severe slash across ${vName}'s stomach with ${ap.poss} longsword.`,
        `${a} rakes the edge of ${ap.poss} longsword across ${vName}'s midsection, leaving a deep gash.`,
        `${a} slices open ${vName}'s abdomen with a sweeping blow of ${ap.poss} longsword.`,
      ],
    },
    crafted_slingshot: {
      arm: [
        `${a} snaps a stone from ${ap.poss} crafted slingshot into ${vName}'s ${partLabel}, fracturing the bone.`,
        `${a} whips a dense pellet from ${ap.poss} crafted slingshot into ${vName}'s ${partLabel}, breaking it.`,
        `${a} cracks a jagged rock from ${ap.poss} crafted slingshot squarely onto ${vName}'s ${partLabel}, snapping the bone.`,
      ],
      leg: [
        `${a} strikes ${vName}'s ${partLabel} with a slingshot stone, breaking the bone.`,
        `${a} fires a heavy stone from ${ap.poss} crafted slingshot into ${vName}'s ${partLabel}, fracturing it.`,
        `${a} lands a stinging slingshot shot right onto ${vName}'s ${partLabel}, snapping the bone.`,
      ],
      stomach: [
        `${a} launches a heavy stone from ${ap.poss} crafted slingshot into ${vName}'s torso, cracking ${vp.poss} ribs.`,
        `${a} drives a slingshot stone straight into ${vName}'s side, fracturing ${vp.poss} ribs.`,
        `${a} pelts ${vName}'s midsection with a high-velocity slingshot stone, breaking several ribs.`,
      ],
    },
    daggers: {
      arm: [
        `${a} stabs a dagger deep into ${vName}'s ${partLabel}.`,
        `${a} darts in and punches a dagger through ${vName}'s ${partLabel}.`,
        `${a} sinks ${ap.poss} dagger into ${vName}'s ${partLabel} in a blur of motion.`,
      ],
      leg: [
        `${a} sinks a dagger into ${vName}'s ${partLabel}, leaving a painful puncture wound.`,
        `${a} lunges low and drives a dagger into ${vName}'s ${partLabel}.`,
        `${a} stabs ${vName}'s ${partLabel} sharply with ${ap.poss} dagger before pulling back.`,
      ],
      stomach: [
        `${a} stabs ${vName} in the stomach with a dagger before ${vName} breaks free.`,
        `${a} slips inside ${vName}'s guard and punctures ${vp.poss} abdomen with a quick dagger thrust.`,
        `${a} jabs a dagger painfully into ${vName}'s midsection during a frantic clinch.`,
      ],
    },
    rapier: {
      arm: [
        `${a} pierces ${vName}'s ${partLabel} cleanly with the tip of ${ap.poss} rapier.`,
        `${a} flicks ${ap.poss} rapier forward, punching a narrow hole through ${vName}'s ${partLabel}.`,
        `${a} catches ${vName}'s ${partLabel} with a lightning-fast rapier thrust.`,
      ],
      leg: [
        `${a} lunges and punctures ${vName}'s ${partLabel} with ${ap.poss} rapier.`,
        `${a} drops low and pierces ${vName}'s ${partLabel} with the needle tip of ${ap.poss} rapier.`,
        `${a} stabs cleanly into ${vName}'s ${partLabel} with a swift thrust of ${ap.poss} rapier.`,
      ],
      stomach: [
        `${a} grazes and punctures ${vName}'s stomach with a sharp thrust of ${ap.poss} rapier.`,
        `${a} slips ${ap.poss} rapier past ${vName}'s guard, stabbing into ${vp.poss} abdomen.`,
        `${a} lands a precise rapier lunge straight into ${vName}'s stomach.`,
      ],
    },
    crafted_bow: {
      arm: [
        `${a} looses an arrow from ${ap.poss} crafted bow into ${vName}'s ${partLabel}.`,
        `${a} catches ${vName}'s ${partLabel} with a rough arrow from ${ap.poss} crafted bow.`,
        `${a} buries a handmade arrow from ${ap.poss} crafted bow into ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} hits ${vName} in the ${partLabel} with an arrow from ${ap.poss} crafted bow.`,
        `${a} sinks a makeshift arrow from ${ap.poss} crafted bow into ${vName}'s ${partLabel}.`,
        `${a} cripples ${vName}'s stride by putting an arrow from ${ap.poss} crafted bow into ${vp.poss} ${partLabel}.`,
      ],
      stomach: [
        `${a} lodges an arrow from ${ap.poss} crafted bow into ${vName}'s stomach.`,
        `${a} sends a handmade arrow from ${ap.poss} crafted bow piercing into ${vName}'s abdomen.`,
        `${a} strikes ${vName} painfully in the belly with an arrow from ${ap.poss} crafted bow.`,
      ],
    },
    bow: {
      arm: [
        `${a} shoots ${vName} through the ${partLabel} with ${ap.poss} bow.`,
        `${a} sends an arrow from ${ap.poss} bow ripping straight into ${vName}'s ${partLabel}.`,
        `${a} punctures ${vName}'s ${partLabel} with a well-aimed shot from ${ap.poss} bow.`,
      ],
      leg: [
        `${a} pins ${vName}'s ${partLabel} with an arrow fired from ${ap.poss} bow.`,
        `${a} puts an arrow from ${ap.poss} bow deep into ${vName}'s ${partLabel}, staggering ${vp.obj}.`,
        `${a} shoots ${vName} cleanly through the ${partLabel} with ${ap.poss} bow.`,
      ],
      stomach: [
        `${a} strikes ${vName} in the stomach with an arrow from ${ap.poss} bow.`,
        `${a} buries a feathered arrow from ${ap.poss} bow into ${vName}'s abdomen.`,
        `${a} lands a painful arrow shot from ${ap.poss} bow straight into ${vName}'s midsection.`,
      ],
    },
    crossbow: {
      arm: [
        `${a} fires a crossbow bolt straight through ${vName}'s ${partLabel}.`,
        `${a} rips a steel crossbow bolt into ${vName}'s ${partLabel}.`,
        `${a} slams a bolt from ${ap.poss} crossbow cleanly through ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} punches a crossbow bolt into ${vName}'s ${partLabel}.`,
        `${a} drops ${vName} to one knee with a crossbow bolt buried in ${vp.poss} ${partLabel}.`,
        `${a} shoots ${vName} right through the ${partLabel} with ${ap.poss} crossbow.`,
      ],
      stomach: [
        `${a} strikes ${vName} in the stomach with a heavy crossbow bolt.`,
        `${a} drives a steel bolt from ${ap.poss} crossbow deep into ${vName}'s abdomen.`,
        `${a} blasts a crossbow bolt into ${vName}'s side, puncturing ${vp.poss} stomach.`,
      ],
    },
    shortsword: {
      arm: [
        `${a} slashes a deep cut into ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
        `${a} carves across ${vName}'s ${partLabel} with a quick flick of ${ap.poss} shortsword.`,
        `${a} opens a bleeding gash along ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
      ],
      leg: [
        `${a} slices across ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
        `${a} cuts deeply into ${vName}'s ${partLabel} with a low sweep of ${ap.poss} shortsword.`,
        `${a} hacks a wide gash across ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
      ],
      stomach: [
        `${a} cuts across ${vName}'s stomach with a quick swipe of ${ap.poss} shortsword.`,
        `${a} rakes ${ap.poss} shortsword across ${vName}'s abdomen, leaving a nasty slash.`,
        `${a} slices deeply into ${vName}'s belly during a close clash with ${ap.poss} shortsword.`,
      ],
    },
    trident: {
      arm: [
        `${a} punctures ${vName}'s ${partLabel} with the prongs of ${ap.poss} trident.`,
        `${a} rakes the three points of ${ap.poss} trident into ${vName}'s ${partLabel}.`,
        `${a} stabs ${ap.poss} trident sharply through ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} stabs ${vName}'s ${partLabel} with ${ap.poss} trident.`,
        `${a} drives the barbed prongs of ${ap.poss} trident deep into ${vName}'s ${partLabel}.`,
        `${a} catches ${vName}'s ${partLabel} with a fierce low thrust of ${ap.poss} trident.`,
      ],
      stomach: [
        `${a} tears a deep puncture wound across ${vName}'s stomach with ${ap.poss} trident.`,
        `${a} jabs the prongs of ${ap.poss} trident painfully into ${vName}'s abdomen.`,
        `${a} punctures ${vName}'s midsection with a glancing lunge of ${ap.poss} trident.`,
      ],
    },
  };

  const options = templates[weapon.id]?.[zone];
  const message = options
    ? pickRandom(options)
    : `${a} inflicts a ${woundType} on ${vName}'s ${partLabel} with ${ap.poss} ${weapon.name.toLowerCase()}.`;

  return { message, woundType, isBlunt };
}
