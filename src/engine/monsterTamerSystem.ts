import {
  CaptureOrbInventory,
  CaptureOrbTier,
  EngineState,
  LocationId,
  LogEntry,
  OwnedMonster,
  TributeState,
  WeatherType,
} from './types';
import {
  DARK_MONSTER_CATALOG,
  DarkMonsterSpecies,
  getDualElementMatchup,
  getInitialMovesForSpecies,
  getMonsterById,
  getMonsterStageName,
  getSectorElementResonance,
  getSpeciesMovePool,
  getTributeElementAffinity,
  getWeatherElementResonance,
  learnNewMovesForMonster,
  LEGENDARY_MONSTERS,
  MonsterElement,
  MonsterRarity,
  RARITY_CATCH_DIFFICULTY,
  RARITY_POWER_MULTIPLIER,
} from './monsterTamerCatalog';

export const MAX_MONSTER_PARTY_SIZE = 6;

export interface CaptureOrbDef {
  tier: CaptureOrbTier;
  name: string;
  shortName: string;
  catchMultiplier: number;
  description: string;
}

export const CAPTURE_ORB_DEFS: Record<CaptureOrbTier, CaptureOrbDef> = {
  snare: {
    tier: 'snare',
    name: 'Iron Snare Orb',
    shortName: 'Snare Orb',
    catchMultiplier: 1.0,
    description: 'Standard iron containment orb. Reliable on Common and weakened Uncommon wild beasts.',
  },
  dread: {
    tier: 'dread',
    name: 'Dread-Lock Orb',
    shortName: 'Dread Orb',
    catchMultiplier: 1.85,
    description: 'Reinforced magnetic-clamp orb built for Uncommon, Rare, and ferocious Apex monsters.',
  },
  apex: {
    tier: 'apex',
    name: 'Apex Vault Orb',
    shortName: 'Apex Orb',
    catchMultiplier: 3.6,
    description: 'Heavy-containment obsidian vault orb prized for pinning down Apex titans and Legendaries.',
  },
};

export interface GymLeaderDef {
  id: string;
  name: string;
  title: string;
  badgeName: string;
  location: LocationId;
  difficultyRank: 1 | 2 | 3 | 4;
  roster: { speciesId: string; level: number; stage: number }[];
  introBlurb: string;
}

/**
 * 4 Blood-Pit Gym Leaders guarding the 4 sectors:
 * Scales from 3 monsters (easiest) -> 4 -> 5 -> 6 monsters (Champion Warden).
 */
export const GYM_LEADERS: GymLeaderDef[] = [
  {
    id: 'gym_briarfang',
    name: 'Warden Vex',
    title: 'Thicket Blood-Warden',
    badgeName: 'Blight-Thorn Badge',
    location: 'forest',
    difficultyRank: 1,
    roster: [
      { speciesId: 'briarfang', level: 2, stage: 1 },
      { speciesId: 'rotmaw', level: 3, stage: 1 },
      { speciesId: 'thornstag', level: 4, stage: 2 },
    ],
    introBlurb: 'Warden Vex steps out of a ring of hung skulls in Briarfang Hunting Wilds, tossing three barbed orbs across the moss.',
  },
  {
    id: 'gym_lagoon',
    name: 'Warden Korrath',
    title: 'Abyssal Trench-Master',
    badgeName: 'Trench-Frost Badge',
    location: 'lake',
    difficultyRank: 2,
    roster: [
      { speciesId: 'gulperon', level: 3, stage: 1 },
      { speciesId: 'rimewolf', level: 4, stage: 2 },
      { speciesId: 'kralken', level: 5, stage: 2 },
      { speciesId: 'cryoscarab', level: 5, stage: 2 },
    ],
    introBlurb: 'Warden Korrath blocks the misty causeway at the Crystal Lagoon, rattling four frost-rimmed iron orbs.',
  },
  {
    id: 'gym_voltridge',
    name: 'Warden Nyx',
    title: 'Storm-Eclipse Executioner',
    badgeName: 'Volt-Eclipse Badge',
    location: 'field',
    difficultyRank: 3,
    roster: [
      { speciesId: 'galvanix', level: 5, stage: 2 },
      { speciesId: 'coilgeist', level: 5, stage: 2 },
      { speciesId: 'squallram', level: 6, stage: 2 },
      { speciesId: 'noctowl', level: 6, stage: 2 },
      { speciesId: 'fulgurax', level: 7, stage: 2 },
    ],
    introBlurb: 'Warden Nyx crackles atop a scorched pylon on Volt-Ridge Power Plains with a five-monster execution squad.',
  },
  {
    id: 'gym_champion',
    name: 'Champion Malakor',
    title: 'Grand Coliseum Sovereign',
    badgeName: 'Coliseum Sovereign Badge',
    location: 'cornucopia',
    difficultyRank: 4,
    roster: [
      { speciesId: 'slagback', level: 6, stage: 2 },
      { speciesId: 'ironmaiden', level: 7, stage: 2 },
      { speciesId: 'bellshade', level: 7, stage: 2 },
      { speciesId: 'hemoraptor', level: 8, stage: 2 },
      { speciesId: 'bastionox', level: 8, stage: 2 },
      { speciesId: 'sepulchrex', level: 9, stage: 1 },
    ],
    introBlurb: 'Grand Champion Malakor descends into the Shattered Champion Stadium, unclipping a full belt of six apex blood-orbs!',
  },
];

const ROCKETEER_NAMES = [
  'Rocketeer Grift',
  'Rocketeer Vane',
  'Rocketeer Sable',
  'Rocketeer Crag',
  'Rocketeer Voss',
  'Rocketeer Kestrel',
  'Rocketeer Mallow',
  'Rocketeer Rook',
];

let uidCounter = 1;
function nextMonUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}_${Math.floor(Math.random() * 1e6)}`;
}

export function createOwnedMonster(
  species: DarkMonsterSpecies,
  level: number,
  stage?: number,
  origin: OwnedMonster['origin'] = 'wild',
  tamer?: TributeState
): OwnedMonster {
  const clampedLevel = Math.max(1, Math.min(20, Math.round(level)));
  let resolvedStage = stage ?? 1;
  if (stage === undefined) {
    if (clampedLevel >= 8 && species.maxStage >= 3) resolvedStage = 3;
    else if (clampedLevel >= 4 && species.maxStage >= 2) resolvedStage = 2;
    else resolvedStage = 1;
  }
  resolvedStage = Math.max(1, Math.min(species.maxStage, resolvedStage));

  let baseLoyalty =
    origin === 'starter' ? 80 : origin === 'wild' ? 66 : origin === 'looted' ? 50 : 44;
  if (species.rarity === 'Legendary') baseLoyalty -= 14;
  else if (species.rarity === 'Apex') baseLoyalty -= 8;
  else if (species.rarity === 'Rare') baseLoyalty -= 4;
  if (tamer) {
    const aff = getTributeElementAffinity(tamer, species.element, species.secondaryElement);
    baseLoyalty += aff.loyaltyBonus + (tamer.cha - 2) * 4;
    if (tamer.morality === 'evil') baseLoyalty -= 4;
    else if (tamer.morality === 'good') baseLoyalty += 4;
  }

  return {
    uid: nextMonUid(species.id),
    speciesId: species.id,
    name: getMonsterStageName(species, resolvedStage),
    stage: resolvedStage,
    maxStage: species.maxStage,
    level: clampedLevel,
    xp: 0,
    rarity: species.rarity,
    element: species.element,
    secondaryElement: species.secondaryElement,
    alive: true,
    loyalty: Math.max(15, Math.min(100, Math.round(baseLoyalty))),
    corrupted: false,
    moves: getInitialMovesForSpecies(species, clampedLevel, resolvedStage),
    kills: 0,
    origin,
  };
}

/**
 * Computes a single monster's combat power score.
 * Used for battle resolution, party sorting (strongest first), 6-slot wild replacement, and looting.
 */
export function getOwnedMonsterPower(
  mon: OwnedMonster,
  tamer?: TributeState,
  weather?: WeatherType,
  location?: LocationId
): number {
  const sp = getMonsterById(mon.speciesId);
  if (!sp) return 5 + mon.level * 0.4;
  const { atk, def, spd, spec } = sp.stats;
  const rarityMult = RARITY_POWER_MULTIPLIER[sp.rarity] ?? 1.0;
  const baseStats = (atk * 0.34 + spec * 0.3 + def * 0.2 + spd * 0.16) * rarityMult;
  const stageBonus = mon.stage >= 3 ? 3.8 : mon.stage === 2 ? 1.9 : 0;
  const levelBonus = (Math.max(1, mon.level) - 1) * 0.52;
  const corruptBonus = mon.corrupted ? 1.85 : 0;
  const moveBonus = Math.min(1.5, Math.max(0, (mon.moves.length - 1) * 0.35));

  let tamerBonus = 0;
  if (tamer) {
    const aff = getTributeElementAffinity(tamer, sp.element, sp.secondaryElement);
    tamerBonus += aff.combatBonus;
    tamerBonus += (tamer.biomeState?.bloodBadges?.length ?? 0) * 0.45;
    if (mon.loyalty < 35) tamerBonus -= 1.2;
  }

  const weatherBonus = weather
    ? getWeatherElementResonance(weather, sp.element, sp.secondaryElement).bonus
    : 0;
  const sectorBonus = location ? getSectorElementResonance(location, sp) : 0;

  return Math.max(
    2,
    baseStats + stageBonus + levelBonus + corruptBonus + moveBonus + tamerBonus + weatherBonus + sectorBonus
  );
}

export function getPartyTotalPower(
  party: OwnedMonster[],
  tamer?: TributeState,
  weather?: WeatherType,
  location?: LocationId
): number {
  return party
    .filter((m) => m.alive)
    .reduce((sum, m) => sum + getOwnedMonsterPower(m, tamer, weather, location), 0);
}

/**
 * Ensures a monster_tamer tribute has an initialized monsterParty + starter captureOrbs,
 * and syncs legacy partnerMonster* fields to the lead monster.
 */
export function ensureTributeMonsterParty(t: TributeState): OwnedMonster[] {
  if (!t.biomeState) t.biomeState = {};
  if (!t.biomeState.captureOrbs) {
    t.biomeState.captureOrbs = {
      snare: 4,
      dread: 1,
      apex: 0,
    };
  }
  if (!t.biomeState.bloodBadges) {
    t.biomeState.bloodBadges = [];
  }
  if (!t.biomeState.monsterParty || t.biomeState.monsterParty.length === 0) {
    const sp = getMonsterById(t.biomeState.partnerMonsterId);
    if (sp) {
      const starter = createOwnedMonster(sp, 1, t.biomeState.partnerStage ?? 1, 'starter', t);
      t.biomeState.monsterParty = [starter];
    } else {
      t.biomeState.monsterParty = [];
    }
  }
  syncLeadPartnerFields(t);
  return t.biomeState.monsterParty;
}

export function syncLeadPartnerFields(t: TributeState): void {
  if (!t.biomeState) return;
  const party = t.biomeState.monsterParty;
  if (!party || party.length === 0) return;

  // Sort standing monsters strongest-first (preserving defeated monsters at the back so lead is always ready!)
  party.sort((a, b) => {
    if (a.alive !== b.alive) return a.alive ? -1 : 1;
    return getOwnedMonsterPower(b, t) - getOwnedMonsterPower(a, t);
  });

  const lead = party[0];
  const sp = getMonsterById(lead.speciesId);
  t.biomeState.partnerMonsterId = lead.speciesId;
  t.biomeState.partnerMonster = sp ? getMonsterStageName(sp, lead.stage) : lead.name;
  t.biomeState.partnerStage = lead.stage;
  t.biomeState.partnerMonsterElement = lead.element;
  t.biomeState.partnerMonsterSecondaryElement = lead.secondaryElement;
  if (sp) t.biomeState.partnerMonsterMechanicId = sp.mechanicId;

  const standingCount = party.filter((m) => m.alive).length;
  const tags: string[] = [
    `${t.biomeState.partnerMonster} Lv.${lead.level}`,
    `${standingCount}/${party.length} Monsters`,
  ];
  if ((t.biomeState.bloodBadges?.length ?? 0) > 0) {
    tags.push(`${t.biomeState.bloodBadges!.length} Blood Badge${t.biomeState.bloodBadges!.length > 1 ? 's' : ''}`);
  }
  t.biomeTags = tags;
}

/**
 * Awards XP to an OwnedMonster, handles Level-Ups (1..20), Move Learning, and Stage 1->2->3 Evolutions!
 */
export function awardMonsterXp(
  t: TributeState,
  mon: OwnedMonster,
  rawXp: number,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const sp = getMonsterById(mon.speciesId);
  if (!sp || rawXp <= 0) return;
  const aff = getTributeElementAffinity(t, sp.element, sp.secondaryElement);
  const gained = Math.max(5, Math.round(rawXp * aff.xpMultiplier));
  mon.xp += gained;
  mon.loyalty = Math.min(100, mon.loyalty + 3);

  let leveledUp = false;
  let evolvedTo: string | null = null;
  const newlyLearnedMoves: string[] = [];

  while (mon.level < 20) {
    const xpNeeded = 32 + mon.level * 14;
    if (mon.xp < xpNeeded) break;
    mon.xp -= xpNeeded;
    mon.level += 1;
    leveledUp = true;

    // Check evolution thresholds (only if species can evolve further!)
    const prevName = mon.name;
    if (mon.stage === 1 && sp.maxStage >= 2 && mon.level >= 4) {
      mon.stage = 2;
      mon.name = getMonsterStageName(sp, 2);
      evolvedTo = `${prevName} evolved into ${mon.name} (Stage 2/${sp.maxStage})`;
    } else if (mon.stage === 2 && sp.maxStage >= 3 && mon.level >= 8) {
      mon.stage = 3;
      mon.name = getMonsterStageName(sp, 3);
      evolvedTo = `${prevName} reached its final form, ${mon.name} (Stage 3/3)`;
    }

    const moveRes = learnNewMovesForMonster(sp, mon.level, mon.stage, mon.moves);
    mon.moves = moveRes.moves;
    for (const mv of moveRes.newlyLearned) {
      if (!newlyLearnedMoves.includes(mv)) newlyLearnedMoves.push(mv);
    }
  }

  if (evolvedTo) {
    const moveNote =
      newlyLearnedMoves.length > 0 ? ` and learned ${newlyLearnedMoves.join(', ')}` : '';
    logs.push({
      id: makeLogId(),
      text: `EVOLUTION: ${t.name}'s ${evolvedTo} at Lv.${mon.level}${moveNote}!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
  } else if (leveledUp && newlyLearnedMoves.length > 0) {
    logs.push({
      id: makeLogId(),
      text: `${t.name}'s ${mon.name} grew to Lv.${mon.level} and mastered the move ${newlyLearnedMoves.join(', ')}!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
  }

  syncLeadPartnerFields(t);
}

/**
 * Helper to pick a signature/active attack move name + verb from a monster's known moves.
 */
export function pickBattleMove(mon: OwnedMonster): { name: string; verb: string } {
  const sp = getMonsterById(mon.speciesId);
  if (!sp) return { name: 'Savage Lunge', verb: 'tears savagely into' };
  const pool = getSpeciesMovePool(sp);
  const known = mon.moves
    .map((mName) => pool.find((p) => p.name === mName))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  if (known.length === 0) {
    return { name: sp.signatureMove, verb: sp.attackVerb };
  }
  // Favor stronger moves
  const sorted = [...known].sort((a, b) => b.power - a.power);
  const idx = Math.random() < 0.55 ? 0 : Math.floor(Math.random() * sorted.length);
  return { name: sorted[idx].name, verb: sorted[idx].verb };
}

/**
 * Total capture orbs carried by a tribute.
 */
export function getTotalOrbs(inv?: CaptureOrbInventory): number {
  if (!inv) return 0;
  return (inv.snare ?? 0) + (inv.dread ?? 0) + (inv.apex ?? 0);
}

/**
 * Smart Orb Selection:
 * - Weak/Common monsters: strongly prefer Snare Orbs; avoid wasting Dread/Apex Orbs.
 * - Uncommon: prefer Snare, fall back to Dread.
 * - Rare: prefer Dread, fall back to Snare or Apex.
 * - Apex: strongly prefer Apex -> Dread -> Snare.
 * - Legendary: overwhelmingly prioritize Apex -> Dread -> Snare!
 */
export function chooseOrbForWildMonster(
  inv: CaptureOrbInventory,
  rarity: MonsterRarity,
  breakFreeCount: number
): CaptureOrbTier | null {
  const has = (t: CaptureOrbTier) => (inv[t] ?? 0) > 0;

  if (rarity === 'Legendary') {
    if (has('apex')) return 'apex';
    if (has('dread')) return 'dread';
    if (has('snare')) return 'snare';
    return null;
  }

  if (rarity === 'Apex') {
    if (has('apex') && (Math.random() < 0.78 || breakFreeCount >= 1)) return 'apex';
    if (has('dread')) return 'dread';
    if (has('apex')) return 'apex';
    if (has('snare')) return 'snare';
    return null;
  }

  if (rarity === 'Rare') {
    if (has('dread') && (Math.random() < 0.72 || breakFreeCount >= 1)) return 'dread';
    if (has('snare') && Math.random() < 0.65) return 'snare';
    if (has('dread')) return 'dread';
    if (has('apex') && (breakFreeCount >= 1 || Math.random() < 0.25)) return 'apex';
    if (has('snare')) return 'snare';
    return null;
  }

  if (rarity === 'Uncommon') {
    if (has('snare') && Math.random() < 0.84) return 'snare';
    if (has('dread') && (breakFreeCount >= 1 || !has('snare'))) return 'dread';
    if (has('snare')) return 'snare';
    if (has('dread')) return 'dread';
    // Rarely waste an Apex Orb on an Uncommon monster
    if (has('apex') && Math.random() < 0.12) return 'apex';
    return null;
  }

  // Common monster: never waste an Apex Orb, rarely waste a Dread Orb
  if (has('snare')) return 'snare';
  if (has('dread') && Math.random() < 0.28) return 'dread';
  return null;
}

/**
 * Full Wild Monster Capture Engine:
 * - Enforces 6-slot full-party strength check (skips if wild is weaker than all 6; replaces weakest if stronger!).
 * - Requires capture orbs.
 * - Multi-throw break-free + escalating escape loop!
 */
export function attemptWildCapture(
  state: EngineState,
  t: TributeState,
  wildMon: OwnedMonster,
  logs: LogEntry[],
  makeLogId: () => string
): { captured: boolean; orbsUsed: number; breakFrees: number; escaped: boolean; replacedWeakest: boolean } {
  const party = ensureTributeMonsterParty(t);
  const inv = t.biomeState!.captureOrbs!;
  const sp = getMonsterById(wildMon.speciesId);
  if (!sp) return { captured: false, orbsUsed: 0, breakFrees: 0, escaped: false, replacedWeakest: false };

  // 6-slot full-party rule: compare wild monster's power against weakest owned monster
  let weakestIdx = -1;
  if (party.length >= MAX_MONSTER_PARTY_SIZE) {
    let minPower = Infinity;
    for (let i = 0; i < party.length; i++) {
      const p = getOwnedMonsterPower(party[i], t);
      if (p < minPower) {
        minPower = p;
        weakestIdx = i;
      }
    }
    const wildPower = getOwnedMonsterPower(wildMon, t);
    if (wildPower <= minPower) {
      logs.push({
        id: makeLogId(),
        text: `${t.name}'s squad of 6 monsters is already stronger than the downed wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}), so ${t.name} saves ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} capture orbs and moves on.`,
        category: 'wildlife',
        involvedIds: [t.id],
        locationId: t.location,
      });
      return { captured: false, orbsUsed: 0, breakFrees: 0, escaped: false, replacedWeakest: false };
    }
  }

  if (getTotalOrbs(inv) <= 0) {
    logs.push({
      id: makeLogId(),
      text: `${t.name} weakens the wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}), but has no capture orbs left to claim it!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
    return { captured: false, orbsUsed: 0, breakFrees: 0, escaped: false, replacedWeakest: false };
  }

  let orbsUsed = 0;
  let breakFrees = 0;
  let escaped = false;
  const maxThrows = sp.rarity === 'Legendary' ? 4 : 3;
  const orbLogBits: string[] = [];

  while (orbsUsed < maxThrows) {
    const tier = chooseOrbForWildMonster(inv, sp.rarity, breakFrees);
    if (!tier) break;
    inv[tier] = Math.max(0, (inv[tier] ?? 0) - 1);
    orbsUsed += 1;

    const orbDef = CAPTURE_ORB_DEFS[tier];
    const baseDiff = RARITY_CATCH_DIFFICULTY[sp.rarity] ?? 0.45;
    const tamerSkill = 1 + t.int * 0.05 + t.dex * 0.04;
    const levelFactor = Math.max(0.65, 1 - (wildMon.level - 1) * 0.025);
    // Slightly higher catch rate after wearing it down with prior throws
    const fatigueBoost = 1 + breakFrees * 0.1;
    const catchProb = Math.min(
      0.94,
      Math.max(0.06, baseDiff * orbDef.catchMultiplier * tamerSkill * levelFactor * fatigueBoost)
    );

    if (Math.random() < catchProb) {
      // CAPTURED!
      const caughtMon = createOwnedMonster(sp, wildMon.level, wildMon.stage, 'wild', t);
      caughtMon.moves = [...wildMon.moves];
      let replacedWeakest = false;
      let swapNote = '';

      if (party.length >= MAX_MONSTER_PARTY_SIZE && weakestIdx >= 0) {
        const dropped = party[weakestIdx];
        party[weakestIdx] = caughtMon;
        replacedWeakest = true;
        swapNote = ` Because ${t.name} already carried 6 monsters, ${t.name} releases ${dropped.name} (Lv.${dropped.level}) to make room!`;
      } else {
        party.push(caughtMon);
      }

      t.biomeState!.wildMonstersCaught = (t.biomeState!.wildMonstersCaught ?? 0) + 1;
      if (sp.rarity === 'Legendary') {
        t.biomeState!.legendariesCaught = (t.biomeState!.legendariesCaught ?? 0) + 1;
        if (!state.biomeSystemState) state.biomeSystemState = {};
        if (!state.biomeSystemState.legendariesCaughtIds) {
          state.biomeSystemState.legendariesCaughtIds = [];
        }
        if (!state.biomeSystemState.legendariesCaughtIds.includes(sp.id)) {
          state.biomeSystemState.legendariesCaughtIds.push(sp.id);
        }
      }
      syncLeadPartnerFields(t);

      const breakPrefix =
        breakFrees > 0
          ? `After ${wildMon.name} shattered free ${breakFrees} time${breakFrees > 1 ? 's' : ''}, `
          : '';
      const legBanner = sp.rarity === 'Legendary' ? 'LEGENDARY CAPTURE! ' : '';
      const typeStr = sp.secondaryElement ? `${sp.element}/${sp.secondaryElement}` : sp.element;
      const orbArticle = /^[AEIOU]/i.test(orbDef.name) ? 'an' : 'a';
      logs.push({
        id: makeLogId(),
        text: `${legBanner}${breakPrefix}${t.name} hurls ${orbArticle} ${orbDef.name} and locks down the wild ${caughtMon.name} (Lv.${caughtMon.level} ${sp.rarity} ${typeStr})—bringing ${t.name}'s squad to ${party.length}/6!${swapNote}`,
        category: 'wildlife',
        involvedIds: [t.id],
        locationId: t.location,
      });
      return { captured: true, orbsUsed, breakFrees, escaped: false, replacedWeakest };
    }

    // Broke free!
    breakFrees += 1;
    orbLogBits.push(orbDef.shortName);

    // Escape chance rises sharply after every break-free (stronger monsters flee faster!)
    const rarityFleeBonus =
      sp.rarity === 'Legendary'
        ? 0.16
        : sp.rarity === 'Apex'
        ? 0.12
        : sp.rarity === 'Rare'
        ? 0.08
        : 0;
    const escapeProb = Math.min(0.92, 0.22 + breakFrees * 0.22 + rarityFleeBonus);
    if (Math.random() < escapeProb) {
      escaped = true;
      break;
    }
  }

  const orbSummary =
    orbsUsed === 1
      ? `${/^[AEIOU]/i.test(orbLogBits[0] ?? '') ? 'an' : 'a'} ${orbLogBits[0]}`
      : `${orbsUsed} orbs (${orbLogBits.join(', ')})`;

  if (escaped) {
    logs.push({
      id: makeLogId(),
      text: `${t.name} tries to capture the wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}) with ${orbSummary}, but it violently shatters free ${breakFrees > 1 ? `${breakFrees} times ` : ''}and escapes into the wilds!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
  } else {
    logs.push({
      id: makeLogId(),
      text: `The wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}) breaks out of ${orbSummary} until ${t.name} breaks off the capture attempt!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
  }

  return { captured: false, orbsUsed, breakFrees, escaped, replacedWeakest: false };
}

/**
 * Loots monsters from a slain tribute OR defeated Rocketeer (NO capture orbs needed!).
 * Combines winner's party + looted monsters, keeping up to the 6 strongest monsters!
 */
export function lootMonstersFromDefeated(
  winner: TributeState,
  defeatedMonsters: OwnedMonster[],
  defeatedOrbs: CaptureOrbInventory | undefined,
  sourceLabel: string,
  logs: LogEntry[],
  makeLogId: () => string
): { keptNewCount: number; droppedCount: number } {
  const party = ensureTributeMonsterParty(winner);

  // Loot capture orbs first
  let orbsLootedText = '';
  if (defeatedOrbs) {
    const inv = winner.biomeState!.captureOrbs!;
    const s = defeatedOrbs.snare ?? 0;
    const d = defeatedOrbs.dread ?? 0;
    const a = defeatedOrbs.apex ?? 0;
    if (s + d + a > 0) {
      inv.snare += s;
      inv.dread += d;
      inv.apex += a;
      const parts: string[] = [];
      if (s > 0) parts.push(`${s} Snare`);
      if (d > 0) parts.push(`${d} Dread`);
      if (a > 0) parts.push(`${a} Apex`);
      orbsLootedText = ` plus ${parts.join(', ')} Orb${s + d + a > 1 ? 's' : ''}`;
    }
  }

  if (!defeatedMonsters || defeatedMonsters.length === 0) {
    if (orbsLootedText) {
      logs.push({
        id: makeLogId(),
        text: `${winner.name} strips ${orbsLootedText.trim().replace(/^plus /, '')} off ${sourceLabel}.`,
        category: 'supply',
        involvedIds: [winner.id],
        locationId: winner.location,
      });
    }
    return { keptNewCount: 0, droppedCount: 0 };
  }

  // Convert defeated monsters into looted clones (revived at low loyalty when taken from a fallen foe!)
  const incoming: OwnedMonster[] = defeatedMonsters.map((m) => {
    const sp = getMonsterById(m.speciesId);
    const aff = sp ? getTributeElementAffinity(winner, sp.element, sp.secondaryElement) : null;
    const baseLoy = Math.max(
      25,
      Math.min(82, 48 + (winner.cha - 2) * 5 + (aff?.loyaltyBonus ?? 0) - (m.rarity === 'Legendary' ? 14 : m.rarity === 'Apex' ? 8 : 0))
    );
    return {
      ...m,
      uid: nextMonUid(`loot_${m.speciesId}`),
      alive: false, // Defeated in battle; will revive inside its orb at the end of the Night!
      loyalty: baseLoy,
      origin: 'looted',
      moves: [...m.moves],
    };
  });

  const existingUids = new Set(party.map((m) => m.uid));
  const combined = [...party, ...incoming];
  combined.sort((a, b) => getOwnedMonsterPower(b, winner) - getOwnedMonsterPower(a, winner));

  const kept = combined.slice(0, MAX_MONSTER_PARTY_SIZE);
  const keptNew = kept.filter((m) => !existingUids.has(m.uid));
  const droppedCount = combined.length - kept.length;

  winner.biomeState!.monsterParty = kept;
  syncLeadPartnerFields(winner);

  if (keptNew.length > 0) {
    const claimedNames = keptNew.map((m) => `${m.name} (Lv.${m.level} ${m.rarity})`).join(', ');
    const capNote =
      droppedCount > 0
        ? `, keeping ${winner.pronouns === 'he/him' ? 'his' : winner.pronouns === 'she/her' ? 'her' : 'their'} ${kept.length} strongest monsters`
        : ` (${kept.length}/6 squad)`;
    logs.push({
      id: makeLogId(),
      text: `${winner.name} claims ${claimedNames} from ${sourceLabel}'s belt without needing capture orbs${orbsLootedText}${capNote}! (Defeated monsters will revive inside their orbs at night's end.)`,
      category: 'supply',
      involvedIds: [winner.id],
      locationId: winner.location,
    });
  } else if (orbsLootedText) {
    logs.push({
      id: makeLogId(),
      text: `${winner.name} ignores ${sourceLabel}'s weaker monsters since ${winner.pronouns === 'he/him' ? 'his' : winner.pronouns === 'she/her' ? 'her' : 'their'} 6-monster squad is stronger, but loots${orbsLootedText}.`,
      category: 'supply',
      involvedIds: [winner.id],
      locationId: winner.location,
    });
  }

  return { keptNewCount: keptNew.length, droppedCount };
}

/**
 * Resolves a sequential ONE-AT-A-TIME monster battle between a Tribute's standing party
 * and an enemy monster roster (Wild monster [1], Rocketeer [1-3], or Gym Leader [3-6]).
 * Returns who won, summary narrative, disobedience/mutiny flags, and remaining standing counts.
 */
export function resolveSequentialPvEBattle(
  t: TributeState,
  enemyParty: OwnedMonster[],
  enemyLabel: string,
  weather: WeatherType,
  logs: LogEntry[],
  makeLogId: () => string,
  enemyStrengthScale = 1.0
): {
  tributeWon: boolean;
  mutinyDeath: boolean;
  mutinyMonsterName?: string;
  killerMonsterName: string;
  tributeMonstersKOd: number;
  enemyMonstersDefeated: number;
  winningTributeMonster?: OwnedMonster;
} {
  const tParty = ensureTributeMonsterParty(t);
  let tributeMonstersKOd = 0;
  let enemyMonstersDefeated = 0;

  // Give every active monster a real HP pool that carries across sequential rounds!
  const tHp = tParty.map((m) =>
    m.alive ? Math.round(getOwnedMonsterPower(m, t, weather, t.location) * 3.4 + 14) : 0
  );
  const eHp = enemyParty.map((m) =>
    m.alive
      ? Math.round(
          getOwnedMonsterPower(m, undefined, weather, t.location) * enemyStrengthScale * 3.2 + 12
        )
      : 0
  );

  let tIdx = tParty.findIndex((m, idx) => m.alive && tHp[idx] > 0);
  let eIdx = enemyParty.findIndex((m, idx) => m.alive && eHp[idx] > 0);
  let lastEnemyWinner: OwnedMonster = enemyParty[0];
  let lastTributeWinner: OwnedMonster | undefined = tParty[tIdx >= 0 ? tIdx : 0];
  let disobedienceHappened = false;

  while (tIdx >= 0 && eIdx >= 0) {
    const tMon = tParty[tIdx];
    const eMon = enemyParty[eIdx];
    const tSp = getMonsterById(tMon.speciesId);
    const eSp = getMonsterById(eMon.speciesId);

    // Loyalty & Disobedience / Mutiny check per active bout
    let disobeyMult = 1.0;
    if (tMon.loyalty < 48) {
      const disobeyChance = (52 - tMon.loyalty) / 100;
      if (Math.random() < disobeyChance) {
        if (
          tMon.loyalty < 26 &&
          (tMon.corrupted || tMon.rarity === 'Legendary' || tMon.rarity === 'Apex' || tMon.stage >= 3) &&
          Math.random() < 0.25
        ) {
          logs.push({
            id: makeLogId(),
            text: `MONSTER MUTINY! ${t.name}'s disloyal ${tMon.name} (Loyalty ${tMon.loyalty}%) snarls at ${t.name}'s command during the clash with ${enemyLabel}, whips around, and tears its own tamer apart instead!`,
            category: 'combat',
            involvedIds: [t.id],
            locationId: t.location,
          });
          return {
            tributeWon: false,
            mutinyDeath: true,
            mutinyMonsterName: tMon.name,
            killerMonsterName: tMon.name,
            tributeMonstersKOd,
            enemyMonstersDefeated,
          };
        }
        disobeyMult = 0.78;
        disobedienceHappened = true;
      }
    }

    const tPower = getOwnedMonsterPower(tMon, t, weather, t.location) * disobeyMult;
    const ePower =
      getOwnedMonsterPower(eMon, undefined, weather, t.location) * enemyStrengthScale;

    const tMatch =
      tSp && eSp
        ? getDualElementMatchup(tSp.element, tSp.secondaryElement, eSp.element, eSp.secondaryElement)
        : { multiplier: 1, label: 'neutral' as const, bestAttackElement: 'Pyroclast' as MonsterElement };
    const eMatch =
      tSp && eSp
        ? getDualElementMatchup(eSp.element, eSp.secondaryElement, tSp.element, tSp.secondaryElement)
        : { multiplier: 1, label: 'neutral' as const, bestAttackElement: 'Pyroclast' as MonsterElement };

    const tSpd = tSp?.stats.spd ?? 5;
    const eSpd = eSp?.stats.spd ?? 5;
    let tFirst = tSpd > eSpd ? true : eSpd > tSpd ? false : Math.random() < 0.5;

    // Exchange blows until one of the two active monsters hits 0 HP!
    let guard = 0;
    while (tHp[tIdx] > 0 && eHp[eIdx] > 0 && guard < 24) {
      guard += 1;
      const tDmg = Math.max(
        3,
        Math.round(tPower * tMatch.multiplier * (0.72 + Math.random() * 0.42))
      );
      const eDmg = Math.max(
        3,
        Math.round(ePower * eMatch.multiplier * (0.72 + Math.random() * 0.42))
      );

      if (tFirst) {
        eHp[eIdx] -= tDmg;
        if (eHp[eIdx] > 0) tHp[tIdx] -= eDmg;
      } else {
        tHp[tIdx] -= eDmg;
        if (tHp[tIdx] > 0) eHp[eIdx] -= tDmg;
      }
      tFirst = !tFirst;
    }

    if (eHp[eIdx] <= 0) {
      eMon.alive = false;
      enemyMonstersDefeated += 1;
      tMon.kills += 1;
      lastTributeWinner = tMon;
      eIdx = enemyParty.findIndex((m, idx) => m.alive && eHp[idx] > 0);
    } else {
      tMon.alive = false;
      tributeMonstersKOd += 1;
      if (tMon.corrupted || tMon.origin === 'looted') {
        tMon.loyalty = Math.max(8, tMon.loyalty - 6);
      }
      lastEnemyWinner = eMon;
      tIdx = tParty.findIndex((m, idx) => m.alive && tHp[idx] > 0);
    }
  }

  const tributeWon = enemyParty.every((m) => !m.alive);
  if (disobedienceHappened && tributeWon) {
    logs.push({
      id: makeLogId(),
      text: `${t.name}'s unruly monster hesitated mid-fight against ${enemyLabel}, nearly costing the clash before ${t.name} forced compliance.`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
  }
  syncLeadPartnerFields(t);

  return {
    tributeWon,
    mutinyDeath: false,
    killerMonsterName: lastEnemyWinner?.name ?? 'feral monster',
    tributeMonstersKOd,
    enemyMonstersDefeated,
    winningTributeMonster: lastTributeWinner,
  };
}

/**
 * Picks a wild monster appropriate for the tribute's location, current weather, and game day,
 * including rare conditional checks for the 12 Legendaries!
 */
export function getEngineWeather(state: EngineState): WeatherType {
  if (state.isBloodMoon) return 'blood_moon';
  if (state.isThunderstormPhase) return 'thunderstorm';
  if (state.isHeatwaveDay) return 'heatwave';
  if (state.isFoggy) return 'fog';
  return 'clear';
}

export function spawnWildMonsterForEncounter(
  state: EngineState,
  location: LocationId,
  weather: WeatherType
): OwnedMonster {
  const isNight = Boolean(state.isNightPhase);
  const day = state.dayNumber;
  const caughtLegIds = new Set(state.biomeSystemState?.legendariesCaughtIds ?? []);

  // 1. Check rare Legendary spawn conditions!
  const eligibleLegendaries = LEGENDARY_MONSTERS.filter((leg) => {
    if (caughtLegIds.has(leg.id)) return false;
    const cond = leg.legendaryCondition;
    if (!cond) return false;
    if (!cond.locations.includes(location)) return false;
    if (cond.minDay && day < cond.minDay) return false;
    if (cond.nightOnly && !isNight) return false;
    if (cond.weathers && cond.weathers.length > 0 && !cond.weathers.includes(weather)) {
      return false;
    }
    return true;
  });

  // Rare chance (~3.2%) when exact Legendary conditions align!
  if (eligibleLegendaries.length > 0 && Math.random() < 0.032) {
    const leg = eligibleLegendaries[Math.floor(Math.random() * eligibleLegendaries.length)];
    if (!state.biomeSystemState) state.biomeSystemState = {};
    if (!state.biomeSystemState.legendariesEncounteredIds) {
      state.biomeSystemState.legendariesEncounteredIds = [];
    }
    if (!state.biomeSystemState.legendariesEncounteredIds.includes(leg.id)) {
      state.biomeSystemState.legendariesEncounteredIds.push(leg.id);
    }
    const legLevel = Math.min(12, Math.max(5, 3 + day + Math.floor(Math.random() * 2)));
    return createOwnedMonster(leg, legLevel, 1, 'wild');
  }

  // 2. Standard wild encounter weighted by rarity + location habitat + weather preference
  const nonLegendaries = DARK_MONSTER_CATALOG.filter((m) => m.rarity !== 'Legendary');
  const rarityWeights: Record<MonsterRarity, number> = {
    Common: 46,
    Uncommon: 29,
    Rare: day >= 2 ? 17 : 10,
    Apex: day >= 2 ? 7.5 : 2.0,
    Legendary: 0,
  };

  const weighted = nonLegendaries.map((m) => {
    let w = rarityWeights[m.rarity] ?? 10;
    // Strong location habitat preference
    if (m.preferredLocations.includes(location)) {
      w *= 3.4;
    } else {
      w *= 0.45;
    }
    // Weather affinity boost
    if (m.preferredWeathers && m.preferredWeathers.includes(weather)) {
      w *= 2.4;
    }
    return { species: m, weight: w };
  });

  const totalW = weighted.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * totalW;
  let chosen = weighted[0].species;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) {
      chosen = item.species;
      break;
    }
  }

  const baseLvl =
    chosen.rarity === 'Apex'
      ? 2 + day
      : chosen.rarity === 'Rare'
      ? 1 + day
      : Math.max(1, Math.floor(day * 0.8));
  const lvl = Math.max(1, Math.min(12, baseLvl + Math.floor(Math.random() * 2)));
  return createOwnedMonster(chosen, lvl, undefined, 'wild');
}

/**
 * Decides whether a tribute tries to flee an outmatched encounter (Wild / Rocketeer / Gym).
 * Brave tributes are much less likely to flee; Cowardly tributes are much more likely to flee!
 */
export function rollOutmatchedFleeDecision(
  t: TributeState,
  tributePower: number,
  enemyPower: number
): { wantsToFlee: boolean; fledSafely: boolean } {
  if (enemyPower <= tributePower * 1.05) {
    return { wantsToFlee: false, fledSafely: false };
  }
  const ratio = enemyPower / Math.max(1, tributePower);
  let fleeDesire = 0.25 + Math.min(0.45, (ratio - 1.05) * 0.55);
  if (t.courage === 'cowardly') fleeDesire += 0.3;
  else if (t.courage === 'brave') fleeDesire -= 0.28;
  fleeDesire = Math.max(0.05, Math.min(0.92, fleeDesire));

  if (Math.random() >= fleeDesire) {
    return { wantsToFlee: false, fledSafely: false };
  }

  // Flee success scales with DEX and lead monster SPD
  const leadSp = getMonsterById(t.biomeState?.partnerMonsterId);
  const fleeSuccessProb = Math.min(
    0.88,
    0.42 + t.dex * 0.08 + ((leadSp?.stats.spd ?? 5) - 5) * 0.03
  );
  return {
    wantsToFlee: true,
    fledSafely: Math.random() < fleeSuccessProb,
  };
}

/**
 * Runs a complete Wild Monster Random Encounter (combat + flee check + XP + Capture Orb loop + lethal death on defeat!).
 */
export function runWildMonsterEncounter(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void
): void {
  const party = ensureTributeMonsterParty(t);
  const standing = party.filter((m) => m.alive);
  const wildMon = spawnWildMonsterForEncounter(state, t.location, getEngineWeather(state));
  const wildSp = getMonsterById(wildMon.speciesId);
  const typeLabel = wildSp?.secondaryElement
    ? `${wildSp.element}/${wildSp.secondaryElement}`
    : wildMon.element;

  const wildScale = wildMon.rarity === 'Legendary' ? 0.92 : wildMon.rarity === 'Apex' ? 0.88 : 0.82;
  const tPower = getPartyTotalPower(standing, t, getEngineWeather(state), t.location);
  const wildPower = getOwnedMonsterPower(wildMon, undefined, getEngineWeather(state), t.location) * wildScale;

  // If no standing monsters left, desperate attempt to flee!
  if (standing.length === 0) {
    if (Math.random() < 0.55 + t.dex * 0.07) {
      logs.push({
        id: makeLogId(),
        text: `With all of ${t.name}'s monsters still recovering in their orbs, ${t.name} spots a wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity}) and sprints clear before it strikes!`,
        category: 'wildlife',
        involvedIds: [t.id],
        locationId: t.location,
      });
      return;
    }
    const cause = `torn apart by a wild ${wildMon.name} while ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} monsters were knocked out`;
    logs.push({
      id: makeLogId(),
      text: `A wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) ambushes ${t.name} while all of ${t.name}'s monsters are knocked out—and ${wildMon.name} slaughters ${t.name} on the spot!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
    killTributeCb(t, cause, null);
    return;
  }

  // Legendary dramatic entrance announcement!
  const legTag =
    wildMon.rarity === 'Legendary'
      ? `LEGENDARY ENCOUNTER! The sky shifts as the mythical ${wildMon.name} (Lv.${wildMon.level} ${typeLabel}) confronts ${t.name}! `
      : '';

  // Outmatched flee check
  const fleeCheck = rollOutmatchedFleeDecision(t, tPower, wildPower);
  if (fleeCheck.wantsToFlee && fleeCheck.fledSafely) {
    logs.push({
      id: makeLogId(),
      text: `${legTag}${t.name} senses how outmatched ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} squad is against the wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) and successfully flees!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
    return;
  }

  const fleeFailNote =
    fleeCheck.wantsToFlee && !fleeCheck.fledSafely
      ? `${t.name} tries to bolt from the terrifying wild ${wildMon.name}, but it cuts off the escape route! `
      : '';

  const battleRes = resolveSequentialPvEBattle(
    t,
    [wildMon],
    `wild ${wildMon.name}`,
    getEngineWeather(state),
    logs,
    makeLogId,
    wildScale
  );

  if (battleRes.mutinyDeath) {
    killTributeCb(t, `mauled in a mutiny by ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} own disobedient ${battleRes.mutinyMonsterName}`, null);
    return;
  }

  if (battleRes.tributeWon) {
    const winMon = battleRes.winningTributeMonster ?? party[0];
    const mv = pickBattleMove(winMon);
    const koNote =
      battleRes.tributeMonstersKOd > 0
        ? ` after ${battleRes.tributeMonstersKOd} of ${t.name}'s monster${battleRes.tributeMonstersKOd > 1 ? 's were' : ' was'} knocked out`
        : '';
    logs.push({
      id: makeLogId(),
      text: `${legTag}${fleeFailNote}${t.name}'s ${winMon.name} (Lv.${winMon.level}) defeats a wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) with ${mv.name}${koNote}!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });

    // Grant XP based on wild rarity & level
    const xpGain =
      (wildMon.rarity === 'Legendary'
        ? 135
        : wildMon.rarity === 'Apex'
        ? 85
        : wildMon.rarity === 'Rare'
        ? 58
        : wildMon.rarity === 'Uncommon'
        ? 42
        : 32) + wildMon.level * 5;
    awardMonsterXp(t, winMon, xpGain, logs, makeLogId);

    // Attempt Capture Orb loop!
    attemptWildCapture(state, t, wildMon, logs, makeLogId);
  } else {
    const wildMove = pickBattleMove(wildMon);
    const cause = `killed by a wild ${wildMon.name} after ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} monster squad fell`;
    logs.push({
      id: makeLogId(),
      text: `${legTag}${fleeFailNote}A wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) tears through ${t.name}'s entire squad with ${wildMove.name}—and immediately finishes off ${t.name} as well!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
    killTributeCb(t, cause, null);
  }
}

/**
 * Runs a rare Syndicate Rocketeer poacher ambush (1–3 monsters, cannot be balled, looted on win without balls!).
 */
export function runRocketeerEncounter(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void
): void {
  const party = ensureTributeMonsterParty(t);
  const standing = party.filter((m) => m.alive);
  if (standing.length === 0) return;

  const rocketeerName =
    ROCKETEER_NAMES[Math.floor(Math.random() * ROCKETEER_NAMES.length)];
  const maxRocketeerMons = state.dayNumber <= 1 ? 1 : state.dayNumber === 2 ? 2 : 3;
  const count = 1 + Math.floor(Math.random() * maxRocketeerMons); // Scales 1..3 with day
  const pool = DARK_MONSTER_CATALOG.filter(
    (m) => m.rarity === 'Common' || m.rarity === 'Uncommon' || (state.dayNumber >= 2 && m.rarity === 'Rare')
  );
  const rocketeerParty: OwnedMonster[] = [];
  for (let i = 0; i < count; i++) {
    const sp = pool[Math.floor(Math.random() * pool.length)];
    const lvl = Math.max(1, Math.min(9, state.dayNumber + Math.floor(Math.random() * 2)));
    rocketeerParty.push(createOwnedMonster(sp, lvl, undefined, 'wild'));
  }

  const tPower = getPartyTotalPower(standing, t, getEngineWeather(state), t.location);
  const rPower = getPartyTotalPower(rocketeerParty, undefined, getEngineWeather(state), t.location);
  const rosterSummary = rocketeerParty.map((m) => `${m.name} Lv.${m.level}`).join(', ');

  const fleeCheck = rollOutmatchedFleeDecision(t, tPower, rPower);
  if (fleeCheck.wantsToFlee && fleeCheck.fledSafely) {
    logs.push({
      id: makeLogId(),
      text: `SYNDICATE AMBUSH: ${rocketeerName} corners ${t.name} with ${count} poached monster${count > 1 ? 's' : ''} (${rosterSummary}), but ${t.name} sees the odds and slips away!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
    return;
  }

  const battleRes = resolveSequentialPvEBattle(
    t,
    rocketeerParty,
    rocketeerName,
    getEngineWeather(state),
    logs,
    makeLogId
  );

  if (battleRes.mutinyDeath) {
    killTributeCb(t, `slaughtered by ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} own mutinous ${battleRes.mutinyMonsterName}`, null);
    return;
  }

  if (battleRes.tributeWon) {
    t.biomeState!.rocketeersDefeated = (t.biomeState!.rocketeersDefeated ?? 0) + 1;
    const winMon = battleRes.winningTributeMonster ?? party[0];
    logs.push({
      id: makeLogId(),
      text: `SYNDICATE AMBUSH: ${rocketeerName} ambushes ${t.name} with ${count} monster${count > 1 ? 's' : ''} (${rosterSummary})—${t.name}'s ${winMon.name} cuts through every last one and kills ${rocketeerName}!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
    awardMonsterXp(t, winMon, 42 + count * 16, logs, makeLogId);

    // Loot Rocketeer's monsters (no orbs needed!) + stolen orbs!
    const stolenOrbs: CaptureOrbInventory = {
      snare: 1 + Math.floor(Math.random() * 2),
      dread: Math.random() < 0.65 ? 1 : 0,
      apex: Math.random() < 0.18 ? 1 : 0,
    };
    lootMonstersFromDefeated(t, rocketeerParty, stolenOrbs, rocketeerName, logs, makeLogId);
  } else {
    const cause = `ambushed and killed by ${rocketeerName}'s ${battleRes.killerMonsterName}`;
    logs.push({
      id: makeLogId(),
      text: `SYNDICATE AMBUSH: ${rocketeerName} ambushes ${t.name} with ${count} poached monster${count > 1 ? 's' : ''} (${rosterSummary}). ${rocketeerName}'s ${battleRes.killerMonsterName} wipes out ${t.name}'s squad and executes ${t.name} for ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} orbs!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
    killTributeCb(t, cause, null);
  }
}

/**
 * Runs a Blood-Pit Gym Leader Challenge in the tribute's current sector (3 to 6 monsters!).
 * Defeating the Warden grants a Blood Badge, Mutagen Catalyst, Dread/Apex Orbs & huge XP.
 * Losing kills the tribute!
 */
export function runGymLeaderEncounter(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void
): boolean {
  const gym = GYM_LEADERS.find((g) => g.location === t.location);
  if (!gym) return false;
  const party = ensureTributeMonsterParty(t);
  const standing = party.filter((m) => m.alive);
  if (standing.length === 0) return false;
  if (t.biomeState?.bloodBadges?.includes(gym.badgeName)) return false;

  const gymParty: OwnedMonster[] = gym.roster
    .map((slot) => {
      const sp = getMonsterById(slot.speciesId);
      if (!sp) return null;
      return createOwnedMonster(sp, slot.level, slot.stage, 'wild');
    })
    .filter((m): m is OwnedMonster => Boolean(m));

  const tPower = getPartyTotalPower(standing, t, getEngineWeather(state), t.location);
  const gymPower = getPartyTotalPower(gymParty, undefined, getEngineWeather(state), t.location);

  // Tributes only challenge a Gym if they have reasonable confidence or courage (avoid blind suicide on Day 1 with 1 Lv.1 starter vs 6-monster Champion!)
  if (gymPower > tPower * 1.25 || standing.length < Math.max(2, gymParty.length - 2)) {
    const challengeChance =
      standing.length === 1 && gymParty.length >= 4
        ? 0.04
        : t.courage === 'brave'
        ? 0.36
        : t.courage === 'cowardly'
        ? 0.05
        : 0.16;
    if (Math.random() > challengeChance) {
      logs.push({
        id: makeLogId(),
        text: `GYM WARDEN SIGHTED: ${t.name} spots ${gym.name} (${gym.title}, ${gymParty.length} monsters) holding the Blood-Pit ring, judges the odds too steep, and backs away to train further.`,
        category: 'arena',
        involvedIds: [t.id],
        locationId: t.location,
      });
      return true;
    }
  }

  const battleRes = resolveSequentialPvEBattle(
    t,
    gymParty,
    `${gym.name} (${gym.title})`,
    getEngineWeather(state),
    logs,
    makeLogId
  );

  if (battleRes.mutinyDeath) {
    killTributeCb(t, `torn apart by ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} own disobedient ${battleRes.mutinyMonsterName} inside ${gym.name}'s Blood-Pit`, null);
    return true;
  }

  if (battleRes.tributeWon) {
    const bs = t.biomeState!;
    if (!bs.bloodBadges) bs.bloodBadges = [];
    bs.bloodBadges.push(gym.badgeName);
    bs.gymsDefeated = (bs.gymsDefeated ?? 0) + 1;
    bs.mutagenCatalysts = (bs.mutagenCatalysts ?? 0) + 1;
    bs.captureOrbs!.dread += 2;
    bs.captureOrbs!.apex += 1;
    t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 12;

    if (!state.biomeSystemState) state.biomeSystemState = {};
    if (!state.biomeSystemState.gymLeadersDefeated) state.biomeSystemState.gymLeadersDefeated = [];
    if (!state.biomeSystemState.gymLeadersDefeated.includes(gym.id)) {
      state.biomeSystemState.gymLeadersDefeated.push(gym.id);
    }

    const winMon = battleRes.winningTributeMonster ?? party[0];
    logs.push({
      id: makeLogId(),
      text: `BLOOD-PIT VICTORY! ${t.name} challenges ${gym.name} (${gymParty.length}-monster gauntlet) and triumphs with ${winMon.name}! ${t.name} claims the ${gym.badgeName}, 1 Mutagen Catalyst, 2 Dread Orbs, and 1 Apex Vault Orb!`,
      category: 'arena',
      involvedIds: [t.id],
      locationId: t.location,
    });
    awardMonsterXp(t, winMon, 65 + gym.difficultyRank * 20, logs, makeLogId);
  } else {
    const cause = `executed in ${gym.name}'s Blood-Pit by ${battleRes.killerMonsterName}`;
    logs.push({
      id: makeLogId(),
      text: `BLOOD-PIT EXECUTION: ${t.name} dares to challenge ${gym.name}'s ${gymParty.length}-monster gauntlet, takes down ${battleRes.enemyMonstersDefeated}/${gymParty.length}, but ${gym.name}'s ${battleRes.killerMonsterName} crushes ${t.name}'s final monster and slaughters ${t.name} before the roaring stands!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
    killTributeCb(t, cause, null);
  }
  return true;
}

/**
 * End-of-Night Orb Revival:
 * All defeated monsters belonging to living tributes heal and revive inside their capture orbs!
 */
export function reviveMonstersAtEndOfNight(
  state: EngineState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const revivedTributeNames: string[] = [];
  const revivedIds: string[] = [];
  let totalRevived = 0;

  for (const t of Object.values(state.tributes)) {
    if (!t.alive) continue;
    const party = t.biomeState?.monsterParty;
    if (!party || party.length === 0) continue;
    let countForT = 0;
    for (const m of party) {
      if (!m.alive) {
        m.alive = true;
        countForT += 1;
        totalRevived += 1;
      }
    }
    if (countForT > 0) {
      revivedTributeNames.push(`${t.name} (${countForT})`);
      revivedIds.push(t.id);
      syncLeadPartnerFields(t);
    }
  }

  if (totalRevived > 0) {
    logs.push({
      id: makeLogId(),
      text: `ORB REVIVAL PULSE: As night ends, containment orbs hum with restorative energy—reviving ${totalRevived} defeated monster${totalRevived > 1 ? 's' : ''} for ${revivedTributeNames.slice(0, 6).join(', ')}${revivedTributeNames.length > 6 ? ` and ${revivedTributeNames.length - 6} others` : ''}!`,
      category: 'medical',
      involvedIds: revivedIds,
      locationId: 'cornucopia',
    });
  }
}

/**
 * Handles Shadow/Mutagen injection (high-INT/Evil tributes boost a monster at the cost of loyalty)
 * and passive orb scavenging / loyalty stabilization during Day/Night biome ticks.
 */
export function processMonsterTamerPhaseUpkeep(
  state: EngineState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void
): void {
  const living = Object.values(state.tributes).filter((t) => t.alive);
  for (const t of living) {
    const party = ensureTributeMonsterParty(t);
    const inv = t.biomeState!.captureOrbs!;

    // 1. Occasional Capture Orb cache discovery (only when carrying < 8 orbs so scavenging stays scarce & non-spammy!)
    if (getTotalOrbs(inv) < 8 && Math.random() < 0.09) {
      const roll = Math.random();
      if (roll < 0.18 && state.dayNumber >= 2) {
        inv.apex += 1;
        logs.push({
          id: makeLogId(),
          text: `${t.name} pries open a League supply drop and recovers an Apex Vault Orb!`,
          category: 'supply',
          involvedIds: [t.id],
          locationId: t.location,
        });
      } else if (roll < 0.52) {
        inv.dread += 1;
        logs.push({
          id: makeLogId(),
          text: `${t.name} scavenges a Dread-Lock Orb from a shattered containment crate.`,
          category: 'supply',
          involvedIds: [t.id],
          locationId: t.location,
        });
      } else {
        inv.snare += 2;
        logs.push({
          id: makeLogId(),
          text: `${t.name} gathers 2 Iron Snare Orbs from an abandoned ranger locker.`,
          category: 'supply',
          involvedIds: [t.id],
          locationId: t.location,
        });
      }
    }

    // 2. Shadow / Mutagen Corruption Injection (if tribute holds a Mutagen Catalyst or finds one with high INT/Evil)
    const hasCatalyst = (t.biomeState!.mutagenCatalysts ?? 0) > 0;
    const uncorrupted = party.find((m) => m.alive && !m.corrupted);
    if (
      uncorrupted &&
      (hasCatalyst || (t.int >= 3 && Math.random() < 0.08)) &&
      (t.morality === 'evil' || t.int >= 3) &&
      Math.random() < 0.52
    ) {
      if (hasCatalyst) {
        t.biomeState!.mutagenCatalysts = Math.max(0, (t.biomeState!.mutagenCatalysts ?? 1) - 1);
      }
      uncorrupted.corrupted = true;
      uncorrupted.loyalty = Math.max(10, uncorrupted.loyalty - 32);
      syncLeadPartnerFields(t);
      logs.push({
        id: makeLogId(),
        text: `SHADOW MUTAGEN: ${t.name} injects illicit Arena Mutagen into ${uncorrupted.name}, mutating it into a violently stronger Corrupted Shadow-beast (Loyalty drops to ${uncorrupted.loyalty}%)!`,
        category: 'system',
        involvedIds: [t.id],
        locationId: t.location,
      });
    }

    // 3. Loyalty drift & rare camp Mutiny check for dangerously disloyal monsters!
    for (const mon of party) {
      if (!mon.alive) continue;
      const sp = getMonsterById(mon.speciesId);
      const aff = sp ? getTributeElementAffinity(t, sp.element, sp.secondaryElement) : null;
      if (t.cha >= 3 || (aff && aff.score >= 2)) {
        mon.loyalty = Math.min(100, mon.loyalty + 3);
      } else if (mon.corrupted || (aff && aff.tierLabel === 'Clashing')) {
        mon.loyalty = Math.max(8, mon.loyalty - 6);
      }

      if (
        mon.loyalty <= 24 &&
        (mon.corrupted || mon.rarity === 'Legendary' || mon.rarity === 'Apex' || mon.origin === 'looted') &&
        Math.random() < 0.16
      ) {
        logs.push({
          id: makeLogId(),
          text: `CAMP MUTINY! ${t.name}'s ${mon.corrupted ? 'Corrupted ' : ''}${mon.name} (Loyalty ${mon.loyalty}%) snaps its tether strap during rest and slaughters ${t.name} before bounding back into the wilds!`,
          category: 'combat',
          involvedIds: [t.id],
          locationId: t.location,
        });
        killTributeCb(t, `slaughtered in camp by ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} own mutinous ${mon.name}`, null);
        break;
      }
    }
  }
}

/**
 * Resolves a sparing-theft event when a winning tamer spares a defeated rival in Monster-Tamer Wilderness:
 * instead of killing them, the winner takes the rival's strongest monster!
 */
export function stealStrongestMonsterOnSpare(
  winner: TributeState,
  sparedLoser: TributeState,
  logs: LogEntry[],
  makeLogId: () => string
): boolean {
  const wParty = ensureTributeMonsterParty(winner);
  const lParty = ensureTributeMonsterParty(sparedLoser);
  if (lParty.length <= 1) return false; // Leave loser with at least 1 monster so they aren't defenseless immediately

  // Find loser's strongest monster
  let bestIdx = 0;
  let bestPow = -1;
  for (let i = 0; i < lParty.length; i++) {
    const p = getOwnedMonsterPower(lParty[i], sparedLoser);
    if (p > bestPow) {
      bestPow = p;
      bestIdx = i;
    }
  }

  const stolen = lParty[bestIdx];
  if (wParty.length >= MAX_MONSTER_PARTY_SIZE) {
    let weakIdx = 0;
    let weakPow = Infinity;
    for (let i = 0; i < wParty.length; i++) {
      const p = getOwnedMonsterPower(wParty[i], winner);
      if (p < weakPow) {
        weakPow = p;
        weakIdx = i;
      }
    }
    if (getOwnedMonsterPower(stolen, winner) <= weakPow) return false;
    wParty[weakIdx] = { ...stolen, uid: nextMonUid(`steal_${stolen.speciesId}`), loyalty: Math.max(22, stolen.loyalty - 18), origin: 'stolen' };
  } else {
    wParty.push({ ...stolen, uid: nextMonUid(`steal_${stolen.speciesId}`), loyalty: Math.max(22, stolen.loyalty - 18), origin: 'stolen' });
  }

  lParty.splice(bestIdx, 1);
  syncLeadPartnerFields(winner);
  syncLeadPartnerFields(sparedLoser);

  logs.push({
    id: makeLogId(),
    text: `MERCY TRIBUTE: ${winner.name} spares ${sparedLoser.name}'s life—but rips ${stolen.name}'s orb (Lv.${stolen.level} ${stolen.rarity}) straight off ${sparedLoser.name}'s belt as the price of walking away!`,
    category: 'combat',
    involvedIds: [winner.id, sparedLoser.id],
    locationId: winner.location,
  });
  return true;
}

/**
 * Applies realistic sequential one-at-a-time monster attrition in a Tribute-vs-Tribute duel!
 * When Winner beats Loser in PvP:
 * - Loser's monsters all fall (so the dark twist kills Loser!),
 * - Winner may have 0–2 of their frontline monsters knocked out during the multi-monster clash (which revive at end of Night!),
 * - Winner's surviving ace gains XP (level-ups, new moves, evolutions!).
 */
export function applyPvPMonsterBattleOutcomes(
  winner: TributeState,
  loser: TributeState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const wParty = ensureTributeMonsterParty(winner);
  const lParty = ensureTributeMonsterParty(loser);

  const lStanding = lParty.filter((m) => m.alive).length;
  const wStanding = wParty.filter((m) => m.alive);

  // If loser had multiple monsters, simulate attrition on winner's frontline (never KO winner's very last standing monster)
  if (lStanding >= 2 && wStanding.length >= 2) {
    const potentialKOs = Math.min(wStanding.length - 1, Math.floor(Math.random() * Math.min(3, lStanding)));
    for (let i = 0; i < potentialKOs; i++) {
      wStanding[i].alive = false;
    }
  }

  // Mark loser's monsters defeated
  for (const m of lParty) {
    m.alive = false;
  }

  // Award XP to winner's surviving champion monster
  const ace = wParty.find((m) => m.alive) ?? wParty[0];
  if (ace) {
    ace.kills += 1;
    winner.biomeState!.partnerMonsterKills = (winner.biomeState!.partnerMonsterKills ?? 0) + 1;
    awardMonsterXp(winner, ace, 48 + lStanding * 12, logs, makeLogId);
  }

  syncLeadPartnerFields(winner);
}
