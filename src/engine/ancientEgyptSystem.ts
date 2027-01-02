import {
  ARMORS,
  WEAPONS,
  type BiomeMapEntity,
  type BiomeTributeState,
  type EngineState,
  type LocationId,
  type LogEntry,
  type TributeState,
} from './types';

export interface AncientEgyptPhaseCallbacks {
  makeEntryId: () => string;
  killTribute: (
    victim: TributeState,
    cause: string,
    killer: TributeState | null,
    phaseLogs: LogEntry[]
  ) => void;
  addInsanity: (t: TributeState, amount: number, logs: LogEntry[], reason?: string) => void;
  addSanity: (t: TributeState, amount: number) => void;
  giveFood: (t: TributeState, lbs: number) => void;
  giveWater: (t: TributeState, gal: number) => void;
  inflictWound: (v: TributeState, causeDesc: string) => void;
  refreshTags: (t: TributeState) => void;
}

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const TOMB_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field'];

const LOC_LABELS: Record<LocationId, string> = {
  cornucopia: 'the Grand Step-Pyramid Plaza',
  forest: 'the Date-Palm Oasis Grove',
  field: 'the Golden Valley of Dunes',
  lake: 'the Sacred Nile Reed-Delta',
};

const SEASON_CYCLE: Array<'akhet_flood' | 'peret_solar' | 'shemu_plagues'> = [
  'akhet_flood',
  'peret_solar',
  'shemu_plagues',
];

const SEASON_LABELS: Record<'akhet_flood' | 'peret_solar' | 'shemu_plagues', string> = {
  akhet_flood: 'Akhet (Sacred Nile Inundation)',
  peret_solar: 'Peret (Solar Zenith of Ra)',
  shemu_plagues: 'Shemu (Season of Plagues)',
};

const PATRON_LABELS: Record<'ra' | 'anubis' | 'isis' | 'set', string> = {
  ra: 'Favored of Ra',
  anubis: 'Marked by Anubis',
  isis: 'Blessed of Isis',
  set: 'Chosen of Set',
};

function ensureBs(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; verbS: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', verbS: 's' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', verbS: 's' };
  return { subj: 'they', obj: 'them', poss: 'their', verbS: '' };
}

function hasRealWeapon(t: TributeState): boolean {
  return Boolean(t.weaponId && t.weaponId !== 'fists');
}

function getWeaponTier(t: TributeState): number {
  if (!hasRealWeapon(t)) return 0;
  return WEAPONS[t.weaponId]?.tier ?? 1;
}

function getArmorTier(t: TributeState): number {
  if (!t.armorId || t.armorId === 'none') return 0;
  return ARMORS[t.armorId]?.tier ?? 0;
}

function hasAnkhCurseWard(t: TributeState): boolean {
  return (
    t.biomeCraftedPerk === 'weather_shield' ||
    t.biomeState?.egyptPatronGod === 'isis' ||
    t.biomeState?.egyptPatronGod === 'anubis' ||
    t.weaponId === 'solar_crook_flail'
  );
}

/**
 * Ensures the Solar Crook & Flail of Ra stays strictly one-of-a-kind across all tributes.
 */
function claimSolarRegalia(
  state: EngineState,
  t: TributeState,
  refreshTags: (x: TributeState) => void
): void {
  const sys = state.biomeSystemState ?? {};
  for (const tid of state.tributeOrder) {
    const other = state.tributes[tid];
    if (
      other &&
      other.id !== t.id &&
      (other.biomeState?.egyptHasSolarRegalia || other.weaponId === 'solar_crook_flail')
    ) {
      if (other.biomeState) other.biomeState.egyptHasSolarRegalia = false;
      if (other.weaponId === 'solar_crook_flail') {
        other.weaponId = 'fists';
      }
      refreshTags(other);
    }
  }
  const bs = ensureBs(t);
  bs.egyptHasSolarRegalia = true;
  bs.egyptCurseLevel = 0; // Solar sovereignty purges tomb curses
  t.weaponId = 'solar_crook_flail';
  sys.egyptSolarRegaliaHolderId = t.id;
  sys.egyptSolarRegaliaClaimed = true;
  refreshTags(t);
}

export function initAncientEgypt(state: EngineState, rng: () => number): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const sphinxMummyOn = state.config.egyptSphinxAndMummyEnabled !== false;
  const nileCycleOn = state.config.egyptNileCycleEnabled !== false;

  sys.egyptSeason = nileCycleOn ? pick(SEASON_CYCLE, rng) : 'peret_solar';
  sys.egyptSeasonTurnCount = 0;
  sys.egyptMummyAwakened = false;
  sys.egyptMummyAlive = sphinxMummyOn;
  sys.egyptMummyLocation = null;
  sys.egyptMummyHp = 100;
  sys.egyptMummyMaxHp = 100;
  sys.egyptMummyKills = 0;

  sys.egyptAmmitAlive = false;
  sys.egyptAmmitLocation = null;
  sys.egyptAmmitHp = 85;
  sys.egyptAmmitMaxHp = 85;

  sys.egyptSphinxLocation = sphinxMummyOn ? (rng() < 0.65 ? 'cornucopia' : 'field') : null;
  sys.egyptSphinxRiddledIds = [];
  sys.egyptWeighedHeartIds = [];

  sys.egyptSolarRegaliaHolderId = null;
  sys.egyptSolarRegaliaClaimed = false;
  sys.egyptPharaohAscendedIds = [];
  sys.egyptTotalTombsRaided = 0;
  sys.egyptTotalCursesCleansed = 0;
  sys.egyptTotalChariotsClaimed = 0;

  for (const t of getLiving(state)) {
    const bs = ensureBs(t);
    bs.egyptPatronGod = null;
    bs.egyptCurseLevel = 0;
    bs.egyptHasIsisAnkh = false;
    bs.egyptIsisAnkhUsed = false;
    bs.egyptMaatJudgment = null;
    bs.egyptWarChariot = false;
    bs.egyptRegaliaCount = 0;
    bs.egyptHasSolarRegalia = false;
    bs.egyptPharaohAscended = false;
    bs.egyptSphinxSolved = false;
    bs.egyptTombsRaided = 0;
  }
}

export function getAncientEgyptCombatModifier(
  state: EngineState,
  t: TributeState
): { bonus: number } {
  const bs = t.biomeState;
  if (!bs) return { bonus: 0 };
  const isNative = state.config.arenaThemeId === 'ancient_egypt';
  const hasCross =
    (state.config.crossBiomeGimmicks ?? []).includes('egypt_pantheon') ||
    (state.config.crossBiomeEnvRules ?? []).includes('egypt_plagues_tombs');
  if (!isNative && !hasCross) return { bonus: 0 };

  let bonus = 0;
  const isNight = Boolean(state.isNightPhase);

  // Pantheon Patronage bonuses (situational and distinct)
  if (bs.egyptPatronGod === 'ra') {
    bonus += !isNight ? (state.isHeatwaveDay ? 0.95 : 0.65) : 0.2;
  } else if (bs.egyptPatronGod === 'anubis') {
    bonus += 0.65;
  } else if (bs.egyptPatronGod === 'isis') {
    bonus += 0.45;
  } else if (bs.egyptPatronGod === 'set') {
    bonus += isNight || state.biomeSystemState?.egyptSeason === 'shemu_plagues' ? 0.9 : 0.45;
  }

  // Weighing of the Heart outcome
  if (bs.egyptMaatJudgment === 'blessed') bonus += 0.55;
  else if (bs.egyptMaatJudgment === 'heavy_hearted') bonus -= 0.45;

  // Pharaoh's War-Chariot (strongest across open Valley of Dunes)
  if (bs.egyptWarChariot) {
    bonus += t.location === 'field' ? 1.0 : 0.55;
  }

  // Unique Solar Crook & Flail of Ra sovereign aura
  if (bs.egyptHasSolarRegalia || t.weaponId === 'solar_crook_flail') {
    bonus += 0.65;
  }

  // Pharaoh's Tomb Curse penalty
  const curse = bs.egyptCurseLevel ?? 0;
  if (curse > 0) {
    bonus -= Math.min(1.35, curse * 0.45);
  }

  return { bonus };
}

export function getAncientEgyptStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const tags: string[] = [];
  if (bs.egyptPharaohAscended) tags.push('Living Pharaoh');
  if (bs.egyptHasSolarRegalia || t.weaponId === 'solar_crook_flail') {
    tags.push('Solar Crook & Flail');
  }
  if (bs.egyptPatronGod) {
    tags.push(PATRON_LABELS[bs.egyptPatronGod]);
  }
  if (bs.egyptHasIsisAnkh && !bs.egyptIsisAnkhUsed) {
    tags.push('Ankh of Rebirth');
  }
  if (bs.egyptMaatJudgment === 'blessed') tags.push('Ma’at’s Blessing');
  else if (bs.egyptMaatJudgment === 'heavy_hearted') tags.push('Heavy-Hearted');
  if (bs.egyptWarChariot) tags.push('Pharaoh War-Chariot');
  if ((bs.egyptRegaliaCount ?? 0) > 0 && (bs.egyptRegaliaCount ?? 0) <= 3 && !bs.egyptPharaohAscended) {
    tags.push(`Regalia ${bs.egyptRegaliaCount}/3`);
  }
  if ((bs.egyptCurseLevel ?? 0) > 0) {
    tags.push(`Pharaoh’s Curse ×${bs.egyptCurseLevel}`);
  }
  return tags;
}

export function tryAncientEgyptPreventDeath(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!bs) return false;
  const p = getPronouns(victim);

  // 1. Isis's Ankh of Rebirth (one-time miraculous lethal-blow save)
  if (bs.egyptHasIsisAnkh && !bs.egyptIsisAnkhUsed) {
    bs.egyptIsisAnkhUsed = true;
    bs.egyptCurseLevel = 0;
    victim.criticalInjuries = victim.criticalInjuries.slice(
      0,
      Math.max(0, victim.criticalInjuries.length - 1)
    );
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `ANKH OF REBIRTH! Radiant azure magic from Isis flashes at ${victim.name}’s throat, turning aside the mortal doom (${cause}) and purging every trace of tomb-curse!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. Pharaoh's War-Chariot emergency breakout from storms, floods, tomb traps, or overwhelming ambushes
  if (
    bs.egyptWarChariot &&
    /sandstorm|khamsin|flood|crocodile|collapse|scarab|locust|sunbeam|sands of set|miasma|tomb-shaft|dart|deadfall|scorpion|mummy|ammit|ambush|spear|arrow|javelin|blade|khopesh/i.test(
      cause
    ) &&
    rng() < 0.45
  ) {
    bs.egyptWarChariot = false;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `CHARIOT BREAKOUT! Whipping the gilded reins at full gallop, ${victim.name} outruns the lethal threat (${cause}) just as ${p.poss} War-Chariot axle splinters on the sandstone!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 3. Anubis Patronage safe passage from hidden tomb traps & dart walls
  if (
    bs.egyptPatronGod === 'anubis' &&
    /dart|sarcophagus|deadfall|scorpion pit|tomb-shaft|miasma/i.test(cause) &&
    rng() < 0.55
  ) {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `ANUBIS’S PASSAGE! Guided by the Jackal-God’s mark, ${victim.name} reads the burial warnings in time and sidesteps the lethal tomb hazard (${cause})!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

export function handleAncientEgyptKillHook(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number,
  refreshTags: (t: TributeState) => void
): void {
  const isNative = state.config.arenaThemeId === 'ancient_egypt';
  const hasCross =
    (state.config.crossBiomeGimmicks ?? []).includes('egypt_pantheon') ||
    (state.config.crossBiomeEnvRules ?? []).includes('egypt_plagues_tombs');
  if (!isNative && !hasCross) return;

  const vbs = ensureBs(victim);
  const sys = state.biomeSystemState ?? {};

  // 1. Unique Solar Crook & Flail of Ra inheritance on kill (or return to Pyramid Vault)
  if (
    vbs.egyptHasSolarRegalia ||
    victim.weaponId === 'solar_crook_flail' ||
    sys.egyptSolarRegaliaHolderId === victim.id
  ) {
    vbs.egyptHasSolarRegalia = false;
    if (killer && killer.alive) {
      claimSolarRegalia(state, killer, refreshTags);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: killer.location,
        text: `SOLAR REGALIA CLAIMED! ${killer.name} pries the gleaming Solar Crook & Flail of Ra from fallen ${victim.name}, bathed in sovereign golden sunfire!`,
        involvedIds: [killer.id, victim.id],
      });
    } else {
      sys.egyptSolarRegaliaHolderId = null;
      sys.egyptSolarRegaliaClaimed = false;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `REGALIA RETURNED TO THE PYRAMID! With ${victim.name} fallen without a conqueror, swirling golden dust bears the Solar Crook & Flail of Ra back into the Grand Step-Pyramid Vault!`,
        involvedIds: [victim.id],
      });
    }
  }

  // 2. Capture War-Chariot or Sacred Regalia shard on kill
  if (killer && killer.alive) {
    const kbs = ensureBs(killer);
    if (vbs.egyptWarChariot && !kbs.egyptWarChariot && rng() < 0.55) {
      vbs.egyptWarChariot = false;
      kbs.egyptWarChariot = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: killer.location,
        text: `WAR-CHARIOT SEIZED! ${killer.name} claims ${victim.name}’s bronze-rimmed Pharaoh War-Chariot (+1.0 on the Dunes, +0.55 elsewhere)!`,
        involvedIds: [killer.id, victim.id],
      });
    }
    if ((vbs.egyptRegaliaCount ?? 0) > 0 && (kbs.egyptRegaliaCount ?? 0) < 3) {
      kbs.egyptRegaliaCount = Math.min(3, (kbs.egyptRegaliaCount ?? 0) + 1);
      vbs.egyptRegaliaCount = Math.max(0, (vbs.egyptRegaliaCount ?? 0) - 1);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: killer.location,
        text: `ROYAL REGALIA RECOVERED! ${killer.name} retrieves a Sacred Canopic Seal from fallen ${victim.name} (Regalia ${kbs.egyptRegaliaCount}/3)!`,
        involvedIds: [killer.id, victim.id],
      });
    }

    // Betraying an ally draws Set's chaotic eye (or tarnishes Ma'at's Blessing)
    const wasAlly =
      (killer.teamId && victim.teamId && killer.teamId === victim.teamId) ||
      (victim.teammateIdsAtDeath?.includes(killer.id) ?? false) ||
      (killer.loverIds?.includes(victim.id) ?? false) ||
      (killer.formerBetrayedIds?.includes(victim.id) ?? false);
    if (wasAlly && state.config.egyptPantheonEnabled !== false) {
      if (kbs.egyptMaatJudgment === 'blessed') {
        kbs.egyptMaatJudgment = 'heavy_hearted';
      }
      if (!kbs.egyptPatronGod) {
        kbs.egyptPatronGod = 'set';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: killer.location,
          text: `MARK OF SET! Drawn by ${killer.name}’s ruthless betrayal of ${victim.name}, Set—Lord of Chaos and Sandstorms—claims ${killer.name} as his Chosen (+0.9 Night/Plague Combat)!`,
          involvedIds: [killer.id],
        });
      }
    }

    refreshTags(killer);
  }
  refreshTags(victim);
}

/**
 * Main per-phase Ancient Egypt & Valley of Kings ecosystem engine.
 */
export function runAncientEgyptPhase(
  state: EngineState,
  isNight: boolean,
  isBloodMoon: boolean,
  logs: LogEntry[],
  cb: AncientEgyptPhaseCallbacks,
  rng: () => number
): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const living = getLiving(state);
  if (living.length === 0) return;

  const tombCurseOn = state.config.egyptTombCurseEnabled !== false;
  const pantheonOn = state.config.egyptPantheonEnabled !== false;
  const sphinxMummyOn = state.config.egyptSphinxAndMummyEnabled !== false;
  const weighingOn = state.config.egyptWeighingHeartEnabled !== false;
  const nileCycleOn = state.config.egyptNileCycleEnabled !== false;
  const regaliaMode = state.config.egyptPharaohRegaliaMode ?? 'relic_boon';
  const anyEgyptSystemOn =
    tombCurseOn ||
    pantheonOn ||
    sphinxMummyOn ||
    weighingOn ||
    nileCycleOn ||
    regaliaMode !== 'off';

  if (!anyEgyptSystemOn) return;

  // -------------------------------------------------------------------------
  // 1. NILE FLOOD & PLAGUE SEASON CYCLE (Every 4 phases / 2 days)
  // -------------------------------------------------------------------------
  if (nileCycleOn) {
    sys.egyptSeasonTurnCount = (sys.egyptSeasonTurnCount ?? 0) + 1;
    if (sys.egyptSeasonTurnCount >= 4) {
      sys.egyptSeasonTurnCount = 0;
      const idx = SEASON_CYCLE.indexOf(sys.egyptSeason ?? 'akhet_flood');
      const nextSeason = SEASON_CYCLE[(idx + 1) % SEASON_CYCLE.length];
      sys.egyptSeason = nextSeason;
      const flavor =
        nextSeason === 'akhet_flood'
          ? 'Nutrient-rich waters swell across the Sacred Nile Reed-Delta—refreshing desert wells while giant Sobek crocodiles prowl closer to shore!'
          : nextSeason === 'peret_solar'
            ? 'Ra’s blazing chariot climbs to zenith—amplifying solar relics, drying the outer dunes, and igniting pyramid rituals!'
            : 'Crimson dust rolls across the Valley of Kings—swarms of scarabs, locust omens, and restless tomb-curses surge through the air!';
      logs.push({
        id: cb.makeEntryId(),
        category: 'weather',
        text: `NILE SEASON SHIFT — ${SEASON_LABELS[nextSeason].toUpperCase()}! ${flavor}`,
        involvedIds: [],
      });
    }
  }
  const season = sys.egyptSeason ?? 'peret_solar';

  // -------------------------------------------------------------------------
  // 2. SECTOR IDENTITIES: OASIS SHADE, NILE PURIFICATION, CHRONIC CURSE WHISPERS
  // -------------------------------------------------------------------------
  // 2a. Date-Palm Oasis Grove: Shade shelters tributes from harsh heatwaves & restores composure
  const oasisTributes = living.filter((t) => t.location === 'forest');
  if (oasisTributes.length > 0 && !isNight && (state.isHeatwaveDay || season === 'peret_solar') && rng() < 0.20) {
    const shaded = pick(oasisTributes, rng);
    cb.giveWater(shaded, 1.5);
    cb.addSanity(shaded, 1);
    logs.push({
      id: cb.makeEntryId(),
      category: 'supply',
      locationId: 'forest',
      text: `OASIS SHADE SANCTUARY: Beneath the cool canopy of the Date-Palm Oasis Grove, ${shaded.name} escapes Ra’s blistering noon glare and fills a clay flask from a hidden spring.`,
      involvedIds: [shaded.id],
    });
  }

  // 2b. Sacred Nile Reed-Delta: Cleanse Pharaoh's Curse (with Sobek Crocodile ambush risk during Akhet Flood!)
  const nileTributes = living.filter((t) => t.location === 'lake');
  if (nileTributes.length > 0) {
    const cursedAtNile = nileTributes.find((t) => (t.biomeState?.egyptCurseLevel ?? 0) > 0);
    if (cursedAtNile && rng() < 0.65) {
      const cbs = ensureBs(cursedAtNile);
      cbs.egyptCurseLevel = 0;
      sys.egyptTotalCursesCleansed = (sys.egyptTotalCursesCleansed ?? 0) + 1;
      cb.addSanity(cursedAtNile, 2);
      cb.giveWater(cursedAtNile, 2);
      cb.refreshTags(cursedAtNile);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'lake',
        text: `NILE PURIFICATION RITUAL! Wading beside a submerged lapis-lazuli altar in the Sacred Nile Reed-Delta, ${cursedAtNile.name} washes away the Pharaoh’s Curse in sacred river water (+2 Sanity)!`,
        involvedIds: [cursedAtNile.id],
      });
    } else if (nileCycleOn && season === 'akhet_flood' && rng() < 0.18) {
      const target = pick(nileTributes, rng);
      if (target.str + target.dex + rng() * 4 >= 7.5) {
        cb.giveFood(target, 6);
        logs.push({
          id: cb.makeEntryId(),
          category: 'wildlife',
          locationId: 'lake',
          text: `AKHET FLOOD AMBUSH! A giant Sobek Nile crocodile surges through the flooded papyrus reeds at ${target.name}, who drives it back and harvests 6 lbs of river provisions!`,
          involvedIds: [target.id],
        });
      } else {
        cb.inflictWound(target, 'a flooded-Nile Sobek crocodile’s jaws');
        logs.push({
          id: cb.makeEntryId(),
          category: 'wildlife',
          locationId: 'lake',
          text: `SOBEK CROCODILE LUNGE! Swollen Akhet floodwaters conceal a massive crocodile in the Sacred Nile Reed-Delta—it clamps onto ${target.name}’s leg before ${target.name} tears free!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // 2c. Pharaoh's Curse Whispers & Shemu Plague of Locusts
  if (tombCurseOn) {
    const cursedTributes = living.filter((t) => (t.biomeState?.egyptCurseLevel ?? 0) > 0);
    if (cursedTributes.length > 0 && rng() < (season === 'shemu_plagues' ? 0.42 : 0.26)) {
      const victim = pick(cursedTributes, rng);
      const lvl = victim.biomeState?.egyptCurseLevel ?? 1;
      cb.addInsanity(victim, lvl >= 2 ? 2 : 1, logs, 'the Pharaoh’s Tomb Curse');
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `PHARAOH’S CURSE WHISPERS! Golden scarab mirages and echoing funerary chants haunt ${victim.name} across ${LOC_LABELS[victim.location]} (Curse ×${lvl}—cleanse at the Sacred Nile Reed-Delta)!`,
        involvedIds: [victim.id],
      });
    }
  }
  if (nileCycleOn && season === 'shemu_plagues' && rng() < 0.22) {
    const exposed = living.filter((t) => t.location !== 'forest' && !t.biomeState?.egyptWarChariot);
    if (exposed.length > 0) {
      const victim = pick(exposed, rng);
      const lostFood = Math.min(victim.treatedFood, 2);
      if (lostFood > 0) {
        victim.treatedFood = Math.max(0, victim.treatedFood - lostFood);
      } else {
        cb.addInsanity(victim, 1, logs, 'the Shemu Plague of Locusts');
      }
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: victim.location,
        text: `SHEMU PLAGUE OF LOCUSTS! A chittering dark swarm sweeps over ${LOC_LABELS[victim.location]}, ${lostFood > 0 ? `devouring ${lostFood} lbs of ${victim.name}’s rations` : `driving ${victim.name} toward desert panic`}!`,
        involvedIds: [victim.id],
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3. TOMB RAIDING & PHARAOH'S WAR-CHARIOTS (`forest`, `field`, `cornucopia`)
  // -------------------------------------------------------------------------
  if (tombCurseOn) {
    const tombCandidates = living.filter((t) => TOMB_LOCATIONS.includes(t.location));
    if (tombCandidates.length > 0 && rng() < (season === 'shemu_plagues' ? 0.34 : 0.26)) {
      const raider = pick(tombCandidates, rng);
      const rbs = ensureBs(raider);
      const p = getPronouns(raider);
      rbs.egyptTombsRaided = (rbs.egyptTombsRaided ?? 0) + 1;
      sys.egyptTotalTombsRaided = (sys.egyptTotalTombsRaided ?? 0) + 1;

      // Determine vault prize
      let prizeDesc = '+28 Pharaoh Gold & burial rations';
      raider.donationFund = (raider.donationFund ?? 0) + 28;
      cb.giveFood(raider, 3);
      if (getArmorTier(raider) < 4 && rng() < 0.38) {
        raider.armorId = 'anubis_obsidian_plate';
        prizeDesc = 'Obsidian-Gilded Anubis Guard Plate (Tier 4) & +28 Gold';
      } else if (getWeaponTier(raider) < 4 && raider.weaponId !== 'solar_crook_flail' && rng() < 0.50) {
        const dropWep = pick(['pharaoh_khopesh', 'anubis_staff', 'asp_fang_daggers'] as const, rng);
        raider.weaponId = dropWep;
        prizeDesc = `${WEAPONS[dropWep].name} & +28 Gold`;
      } else if (regaliaMode !== 'off' && (rbs.egyptRegaliaCount ?? 0) < 3 && rng() < 0.45) {
        rbs.egyptRegaliaCount = (rbs.egyptRegaliaCount ?? 0) + 1;
        prizeDesc = `a Sacred Canopic Seal (Regalia ${rbs.egyptRegaliaCount}/3) & +28 Gold`;
      } else if (raider.criticalInjuries.length > 0) {
        raider.criticalInjuries.shift();
        prizeDesc = 'a sealed alabaster embalming balm (1 wound mended) & +28 Gold';
      }

      // Check curse trigger — Ankh Sun-Mantle / Isis / Anubis / Solar Crook wards it!
      const curseRisk = season === 'shemu_plagues' ? 0.72 : 0.58;
      if (rng() < curseRisk) {
        if (hasAnkhCurseWard(raider)) {
          logs.push({
            id: cb.makeEntryId(),
            category: 'supply',
            locationId: raider.location,
            text: `ANKH WARD HOLDS! ${raider.name} unseals a buried sandstone tomb in ${LOC_LABELS[raider.location]} and claims ${prizeDesc}—${p.poss} ${raider.biomeCraftedPerk === 'weather_shield' ? 'crafted Ankh Sun-Mantle' : 'divine ward'} absorbs the erupting emerald tomb-curse harmlessly!`,
            involvedIds: [raider.id],
          });
        } else {
          rbs.egyptCurseLevel = Math.min(3, (rbs.egyptCurseLevel ?? 0) + 1);
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: raider.location,
            text: `PHARAOH’S TOMB RAIDED! Breaking an ancient cartouche seal in ${LOC_LABELS[raider.location]}, ${raider.name} claims ${prizeDesc}—yet green burial dust coils around ${p.obj}, inflicting PHARAOH’S CURSE (×${rbs.egyptCurseLevel})!`,
            involvedIds: [raider.id],
          });
          // First cursed tomb raid awakens the Pharaoh Mummy-Lord!
          if (sphinxMummyOn && sys.egyptMummyAlive && !sys.egyptMummyAwakened) {
            sys.egyptMummyAwakened = true;
            sys.egyptMummyLocation = raider.location;
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: raider.location,
              text: `THE PHARAOH MUMMY-LORD AWAKENS! Violated royal seals shake the bedrock of ${LOC_LABELS[raider.location]}—a gold-masked Awakened Pharaoh Mummy-Lord rises bearing the Solar Crook & Flail of Ra to hunt every cursed tomb-raider!`,
              involvedIds: [raider.id],
            });
          }
        }
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: raider.location,
          text: `UNSEALED ROYAL VAULT! Carefully disarming the sandstone counterweights in ${LOC_LABELS[raider.location]}, ${raider.name} recovers ${prizeDesc} without disturbing the dead!`,
          involvedIds: [raider.id],
        });
      }
      cb.refreshTags(raider);
    }
  }

  // Repairable Pharaoh's War-Chariot in the Golden Valley of Dunes (`field`) — governed by Sphinx & Mummy/Chariot modifier
  if (sphinxMummyOn) {
    const dunesCandidates = living.filter((t) => t.location === 'field' && !t.biomeState?.egyptWarChariot);
    if (dunesCandidates.length > 0 && (sys.egyptTotalChariotsClaimed ?? 0) < 3 && rng() < 0.38) {
      const driver = [...dunesCandidates].sort((a, b) => b.int + b.dex - (a.int + a.dex))[0];
      const dbs = ensureBs(driver);
      dbs.egyptWarChariot = true;
      sys.egyptTotalChariotsClaimed = (sys.egyptTotalChariotsClaimed ?? 0) + 1;
      cb.refreshTags(driver);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'field',
        text: `PHARAOH’S WAR-CHARIOT CLAIMED! Digging a gilded bronze-spoked War-Chariot free from the Golden Valley of Dunes, ${driver.name} harnesses desert stallions (+1.0 Dunes Combat, +0.55 elsewhere & breakout save)!`,
        involvedIds: [driver.id],
      });
    }
  }

  // -------------------------------------------------------------------------
  // 4. EGYPTIAN PANTHEON BLESSINGS (Ra, Anubis, Isis, Set)
  // -------------------------------------------------------------------------
  if (pantheonOn) {
    const unblessed = living.filter((t) => !t.biomeState?.egyptPatronGod);
    if (unblessed.length > 0 && rng() < (season === 'peret_solar' ? 0.34 : 0.24)) {
      const chosen = pick(unblessed, rng);
      const cbs = ensureBs(chosen);
      let god: 'ra' | 'anubis' | 'isis' | 'set';
      if (chosen.morality === 'evil' || (cbs.egyptCurseLevel ?? 0) >= 2) {
        god = rng() < 0.7 ? 'set' : 'anubis';
      } else if (chosen.location === 'lake' || chosen.criticalInjuries.length > 0) {
        god = rng() < 0.65 ? 'isis' : 'ra';
      } else if (chosen.location === 'cornucopia' || state.isHeatwaveDay || season === 'peret_solar') {
        god = rng() < 0.6 ? 'ra' : 'anubis';
      } else {
        god = pick(['ra', 'anubis', 'isis', 'set'] as const, rng);
      }

      cbs.egyptPatronGod = god;
      if (god === 'isis') {
        const existingAnkhs = Object.values(state.tributes).filter(
          (x) => x.biomeState?.egyptHasIsisAnkh
        ).length;
        cbs.egyptCurseLevel = 0;
        if (chosen.criticalInjuries.length > 0) {
          chosen.criticalInjuries.shift();
        }
        if (existingAnkhs < 2) {
          cbs.egyptHasIsisAnkh = true;
          cbs.egyptIsisAnkhUsed = false;
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: chosen.location,
          text:
            existingAnkhs < 2
              ? `BLESSING OF ISIS! At a lapis-inlaid shrine in ${LOC_LABELS[chosen.location]}, Goddess Isis mends ${chosen.name}’s wounds and hangs the Ankh of Rebirth around ${getPronouns(chosen).poss} neck (+0.45 Combat, Curse Immunity & 1 lethal-blow save)!`
              : `BLESSING OF ISIS! Azure temple light washes over ${chosen.name} in ${LOC_LABELS[chosen.location]}, purging curses and mending wounds (+0.45 Combat & Curse Immunity)!`,
          involvedIds: [chosen.id],
        });
      } else if (god === 'ra') {
        cb.giveWater(chosen, 2);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: chosen.location,
          text: `FAVOR OF RA! A blinding shaft of golden sunlight crowns ${chosen.name} in ${LOC_LABELS[chosen.location]}—granting solar vigor (+0.65 Day / +0.95 Heatwave Combat) and shelter from desert sun-scorch!`,
          involvedIds: [chosen.id],
        });
      } else if (god === 'anubis') {
        cbs.egyptCurseLevel = 0;
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: chosen.location,
          text: `MARK OF ANUBIS! Twin jackal statues glow obsidian-gold as Anubis marks ${chosen.name} in ${LOC_LABELS[chosen.location]}—granting +0.65 Underworld Combat, tomb-curse immunity, and safe passage past buried traps!`,
          involvedIds: [chosen.id],
        });
      } else {
        chosen.donationFund = (chosen.donationFund ?? 0) + 20;
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: chosen.location,
          text: `CHOSEN OF SET! Swirling crimson sand eddies around ${chosen.name} in ${LOC_LABELS[chosen.location]} as Set bestows chaotic fury (+0.9 Night/Plague Combat & +20 Stolen Gold)!`,
          involvedIds: [chosen.id],
        });
      }
      cb.refreshTags(chosen);
    }
  }

  // -------------------------------------------------------------------------
  // 5. THE GREAT SPHINX'S RIDDLE & WEIGHING OF THE HEART (`cornucopia` / `field`)
  // -------------------------------------------------------------------------
  if (sphinxMummyOn && sys.egyptSphinxLocation) {
    const sphinxLoc = sys.egyptSphinxLocation;
    const riddled = new Set(sys.egyptSphinxRiddledIds ?? []);
    const candidates = living.filter((t) => t.location === sphinxLoc && !riddled.has(t.id));
    if (candidates.length > 0 && rng() < 0.28) {
      const challenger = [...candidates].sort((a, b) => b.int + b.cha - (a.int + a.cha))[0];
      if (!sys.egyptSphinxRiddledIds) sys.egyptSphinxRiddledIds = [];
      sys.egyptSphinxRiddledIds.push(challenger.id);
      const cbs = ensureBs(challenger);
      const solveProb = Math.min(0.84, 0.26 + challenger.int * 0.13 + challenger.cha * 0.06);

      if (rng() < solveProb) {
        cbs.egyptSphinxSolved = true;
        challenger.donationFund = (challenger.donationFund ?? 0) + 25;
        let reward = '+25 Royal Gold';
        if (regaliaMode !== 'off' && (cbs.egyptRegaliaCount ?? 0) < 3) {
          cbs.egyptRegaliaCount = (cbs.egyptRegaliaCount ?? 0) + 1;
          reward = `a Sacred Canopic Seal (Regalia ${cbs.egyptRegaliaCount}/3) & +25 Gold`;
        } else if (!sys.egyptSolarRegaliaClaimed && !sys.egyptSolarRegaliaHolderId && rng() < 0.45) {
          claimSolarRegalia(state, challenger, cb.refreshTags);
          reward = 'the one-of-a-kind Solar Crook & Flail of Ra (Tier 5) & +25 Gold';
        } else if (getArmorTier(challenger) < 4) {
          challenger.armorId = 'anubis_obsidian_plate';
          reward = 'Obsidian-Gilded Anubis Guard Plate (Tier 4) & +25 Gold';
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: sphinxLoc,
          text: `THE SPHINX’S RIDDLE SOLVED! Answering the Great Sphinx’s resonant stone riddle in ${LOC_LABELS[sphinxLoc]} without hesitation, ${challenger.name} unlocks a hidden paws-vault and claims ${reward}!`,
          involvedIds: [challenger.id],
        });
      } else {
        cb.inflictWound(challenger, 'the Great Sphinx’s sandstone paw');
        if (tombCurseOn && !hasAnkhCurseWard(challenger)) {
          cbs.egyptCurseLevel = Math.min(3, (cbs.egyptCurseLevel ?? 0) + 1);
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: sphinxLoc,
          text: `SPHINX’S RIDDLE FAILED! Faltering before the Great Sphinx’s ancient riddle in ${LOC_LABELS[sphinxLoc]}, ${challenger.name} is lashed across the steps by a thunderous stone paw!`,
          involvedIds: [challenger.id],
        });
      }
      cb.refreshTags(challenger);
    }
  }

  // 5b. Anubis's Weighing of the Heart (Day 3+, at Grand Step-Pyramid Plaza or Tomb Shrines)
  if (weighingOn && state.dayNumber >= 3) {
    const weighed = new Set(sys.egyptWeighedHeartIds ?? []);
    const candidates = living.filter(
      (t) => (t.location === 'cornucopia' || t.location === 'forest') && !weighed.has(t.id)
    );
    if (candidates.length > 0 && rng() < 0.26) {
      const subject = pick(candidates, rng);
      if (!sys.egyptWeighedHeartIds) sys.egyptWeighedHeartIds = [];
      sys.egyptWeighedHeartIds.push(subject.id);
      const sbs = ensureBs(subject);

      const pureScore =
        (subject.morality === 'good' ? 2 : subject.morality === 'evil' ? -2 : 0) -
        (subject.kills >= 2 ? Math.min(3, subject.kills - 1) : 0) -
        (sbs.egyptCurseLevel ?? 0) * 1.5 -
        (subject.formerBetrayedIds?.length ?? 0) * 2 +
        (sbs.egyptSphinxSolved ? 1 : 0) +
        (sbs.egyptPatronGod === 'isis' || sbs.egyptPatronGod === 'ra' ? 1 : 0);

      if (pureScore >= 0) {
        sbs.egyptMaatJudgment = 'blessed';
        sbs.egyptCurseLevel = 0;
        cb.addSanity(subject, 2);
        subject.donationFund = (subject.donationFund ?? 0) + 20;
        if (regaliaMode !== 'off' && (sbs.egyptRegaliaCount ?? 0) < 3) {
          sbs.egyptRegaliaCount = (sbs.egyptRegaliaCount ?? 0) + 1;
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: subject.location,
          text: `WEIGHING OF THE HEART — FEATHER OF MA’AT! Golden scales manifest in ${LOC_LABELS[subject.location]}: ${subject.name}’s heart balances lighter than Ma’at’s white feather—earning MA’AT’S BLESSING (+0.55 Combat, Curse Purge${regaliaMode !== 'off' ? ` & Regalia ${Math.min(3, sbs.egyptRegaliaCount ?? 0)}/3` : ''})!`,
          involvedIds: [subject.id],
        });
      } else {
        sbs.egyptMaatJudgment = 'heavy_hearted';
        cb.addInsanity(subject, 1, logs, 'Anubis’s Scales of Judgment');
        if (!sys.egyptAmmitAlive) {
          sys.egyptAmmitAlive = true;
          sys.egyptAmmitLocation = subject.location;
          sys.egyptAmmitHp = 85;
          sys.egyptAmmitMaxHp = 85;
        }
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: subject.location,
          text: `WEIGHING OF THE HEART — HEAVY-HEARTED! Anubis’s golden scales tilt sharply against ${subject.name} in ${LOC_LABELS[subject.location]}—branding ${subject.name} Heavy-Hearted (−0.45 Combat) and loosing AMMIT THE DEVOURER onto ${getPronouns(subject).poss} trail!`,
          involvedIds: [subject.id],
        });
      }
      cb.refreshTags(subject);
    }
  }

  // -------------------------------------------------------------------------
  // 6. ROAMING BOSSES: AWAKENED PHARAOH MUMMY-LORD & AMMIT THE DEVOURER
  // -------------------------------------------------------------------------
  if (sphinxMummyOn && sys.egyptMummyAlive) {
    // Auto-awaken by Day 3 if no tomb raid woke him earlier
    if (!sys.egyptMummyAwakened && state.dayNumber >= 3) {
      sys.egyptMummyAwakened = true;
      sys.egyptMummyLocation = pick(TOMB_LOCATIONS, rng);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: sys.egyptMummyLocation,
        text: `THE PHARAOH MUMMY-LORD RISES! Sarcophagus lids crack open across ${LOC_LABELS[sys.egyptMummyLocation]} as the gold-masked Awakened Pharaoh Mummy-Lord marches forth wielding the Solar Crook & Flail of Ra!`,
        involvedIds: [],
      });
    }

    if (sys.egyptMummyAwakened) {
      // Stalk cursed tomb raiders preferentially
      const cursedTarget = living.find((t) => (t.biomeState?.egyptCurseLevel ?? 0) > 0);
      if (cursedTarget && rng() < 0.62) {
        sys.egyptMummyLocation = cursedTarget.location;
      } else {
        sys.egyptMummyLocation = pick(ALL_LOCATIONS, rng);
      }

      const mLoc = sys.egyptMummyLocation;
      const inSector = living.filter((t) => t.location === mLoc);
      if (inSector.length > 0 && rng() < (isNight || isBloodMoon || season === 'shemu_plagues' ? 0.42 : 0.26)) {
        const target =
          inSector.find((t) => (t.biomeState?.egyptCurseLevel ?? 0) > 0) ?? pick(inSector, rng);
        const tbs = ensureBs(target);
        const tPower =
          target.str * 1.45 +
          target.dex * 1.1 +
          getWeaponTier(target) * 1.3 +
          getArmorTier(target) * 0.9 +
          getAncientEgyptCombatModifier(state, target).bonus * 1.5 +
          rng() * 5.0;
        const mummyPower = (isBloodMoon || season === 'shemu_plagues' ? 14.8 : 12.5) + rng() * 4.2;

        if (tPower >= mummyPower) {
          const dmg = Math.round(38 + target.str * 9 + getWeaponTier(target) * 6);
          sys.egyptMummyHp = Math.max(0, (sys.egyptMummyHp ?? 100) - dmg);
          if (sys.egyptMummyHp <= 0) {
            sys.egyptMummyAlive = false;
            let spoil = '+35 Pharaoh Gold';
            target.donationFund = (target.donationFund ?? 0) + 35;
            if (!sys.egyptSolarRegaliaHolderId) {
              claimSolarRegalia(state, target, cb.refreshTags);
              spoil = 'the unique Solar Crook & Flail of Ra (Tier 5) & +35 Gold';
            } else if (getArmorTier(target) < 4) {
              target.armorId = 'anubis_obsidian_plate';
              spoil = 'Obsidian-Gilded Anubis Guard Plate (Tier 4) & +35 Gold';
            }
            if (regaliaMode !== 'off' && (tbs.egyptRegaliaCount ?? 0) < 3) {
              tbs.egyptRegaliaCount = Math.min(3, (tbs.egyptRegaliaCount ?? 0) + 1);
            }
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: mLoc,
              text: `PHARAOH MUMMY-LORD BANISHED! Shattering the golden death-mask in ${LOC_LABELS[mLoc]}, ${target.name} reduces the Awakened Pharaoh Mummy-Lord to sacred ash and claims ${spoil}!`,
              involvedIds: [target.id],
            });
            cb.refreshTags(target);
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: mLoc,
              text: `CLASH WITH THE MUMMY-LORD! ${target.name} batters back the Awakened Pharaoh Mummy-Lord across ${LOC_LABELS[mLoc]} (${sys.egyptMummyHp}/${sys.egyptMummyMaxHp} HP)!`,
              involvedIds: [target.id],
            });
          }
        } else {
          const lethal =
            (mummyPower - tPower >= 3.2 ||
              target.criticalInjuries.length >= 2 ||
              (tbs.egyptCurseLevel ?? 0) >= 2) &&
            rng() < 0.48;
          if (lethal) {
            sys.egyptMummyKills = (sys.egyptMummyKills ?? 0) + 1;
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: mLoc,
              text: `PHARAOH’S WRATH! Rising from a vortex of golden sand in ${LOC_LABELS[mLoc]}, the Awakened Pharaoh Mummy-Lord strikes ${target.name} down with searing solar fire!`,
              involvedIds: [target.id],
            });
            cb.killTribute(target, 'cut down by the Awakened Pharaoh Mummy-Lord', null, logs);
          } else {
            cb.inflictWound(target, 'the Awakened Pharaoh Mummy-Lord');
            if (tombCurseOn && !hasAnkhCurseWard(target)) {
              tbs.egyptCurseLevel = Math.min(3, (tbs.egyptCurseLevel ?? 0) + 1);
            }
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: mLoc,
              text: `MUMMY-LORD CURSE STRIKE! The Awakened Pharaoh Mummy-Lord slashes ${target.name} across ${LOC_LABELS[mLoc]}—leaving a burning tomb-scar before vanishing into dust!`,
              involvedIds: [target.id],
            });
            cb.refreshTags(target);
          }
        }
      }
    }
  }

  // 6b. Ammit the Devourer (Hunts Heavy-Hearted tributes after Weighing of the Heart)
  if (weighingOn && sys.egyptAmmitAlive) {
    const heavyTarget = living.find((t) => t.biomeState?.egyptMaatJudgment === 'heavy_hearted');
    if (heavyTarget && rng() < 0.65) {
      sys.egyptAmmitLocation = heavyTarget.location;
    } else {
      sys.egyptAmmitLocation = pick(ALL_LOCATIONS, rng);
    }
    const aLoc = sys.egyptAmmitLocation;
    const inSector = living.filter((t) => t.location === aLoc);
    if (inSector.length > 0 && rng() < 0.46) {
      const prey =
        inSector.find((t) => t.biomeState?.egyptMaatJudgment === 'heavy_hearted') ?? pick(inSector, rng);
      const preyPower =
        prey.str * 1.4 + prey.dex * 1.1 + getWeaponTier(prey) * 1.2 + getArmorTier(prey) * 0.8 + rng() * 4.5;
      const ammitPower = 12.2 + rng() * 4.0;
      if (preyPower >= ammitPower) {
        const dmg = Math.round(36 + prey.str * 9 + getWeaponTier(prey) * 5);
        sys.egyptAmmitHp = Math.max(0, (sys.egyptAmmitHp ?? 85) - dmg);
        if (sys.egyptAmmitHp <= 0) {
          sys.egyptAmmitAlive = false;
          const pbs = ensureBs(prey);
          pbs.egyptMaatJudgment = 'blessed';
          prey.donationFund = (prey.donationFund ?? 0) + 25;
          cb.refreshTags(prey);
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: aLoc,
            text: `AMMIT THE DEVOURER VANQUISHED! Driving steel through the crocodile-lion beast’s hide in ${LOC_LABELS[aLoc]}, ${prey.name} banishes Ammit back to the Duat and earns +25 Gold!`,
            involvedIds: [prey.id],
          });
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: aLoc,
            text: `SKIRMISH WITH AMMIT! ${prey.name} fends off Ammit the Devourer in ${LOC_LABELS[aLoc]} (${sys.egyptAmmitHp}/${sys.egyptAmmitMaxHp} HP)!`,
            involvedIds: [prey.id],
          });
        }
      } else if (
        (prey.biomeState?.egyptMaatJudgment === 'heavy_hearted' || prey.criticalInjuries.length >= 2) &&
        rng() < 0.45
      ) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: aLoc,
          text: `DEVOURED BY AMMIT! With crocodile jaws snapping like thunder in ${LOC_LABELS[aLoc]}, Ammit the Devourer drags Heavy-Hearted ${prey.name} down into the underworld sands!`,
          involvedIds: [prey.id],
        });
        cb.killTribute(prey, 'devoured by Ammit, Eater of Hearts', null, logs);
      } else {
        cb.inflictWound(prey, 'Ammit the Devourer’s lion claws');
        logs.push({
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: aLoc,
          text: `AMMIT POUNCE! Ammit the Devourer lunges out of the shadows of ${LOC_LABELS[aLoc]}, raking ${prey.name} with bronze-hard claws before ${prey.name} escapes!`,
          involvedIds: [prey.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 7. SACRED REGALIA & LIVING PHARAOH ASCENSION (`cornucopia` / shrines)
  // -------------------------------------------------------------------------
  if (regaliaMode !== 'off') {
    // Allow tributes without full regalia at the Pyramid Plaza or Oasis to uncover a Canopic Seal
    const regaliaSeekers = living.filter(
      (t) =>
        (t.location === 'cornucopia' || t.location === 'forest') &&
        (t.biomeState?.egyptRegaliaCount ?? 0) < 3 &&
        (t.biomeState?.egyptCurseLevel ?? 0) === 0
    );
    if (regaliaSeekers.length > 0 && rng() < (state.dayNumber >= 4 ? 0.24 : 0.16)) {
      const seeker = [...regaliaSeekers].sort(
        (a, b) => (b.biomeState?.egyptRegaliaCount ?? 0) * 3 + b.int - ((a.biomeState?.egyptRegaliaCount ?? 0) * 3 + a.int)
      )[0];
      const sbs = ensureBs(seeker);
      sbs.egyptRegaliaCount = Math.min(3, (sbs.egyptRegaliaCount ?? 0) + 1);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: seeker.location,
        text: `ROYAL REGALIA RECOVERED (${sbs.egyptRegaliaCount}/3): Deciphering gilded cartouches inside ${LOC_LABELS[seeker.location]}, ${seeker.name} recovers a Sacred Canopic Seal of the Living Pharaoh!`,
        involvedIds: [seeker.id],
      });
      cb.refreshTags(seeker);
    }

    // Check for completion (3/3 Regalia)
    const readyCandidates = living.filter(
      (t) => (t.biomeState?.egyptRegaliaCount ?? 0) === 3 && (t.biomeState?.egyptCurseLevel ?? 0) === 0
    );
    for (const champ of readyCandidates) {
      const cbs = ensureBs(champ);
      if (regaliaMode === 'ascension_win') {
        const gatesMet =
          state.dayNumber >= 5 &&
          champ.location === 'cornucopia' &&
          (!weighingOn || cbs.egyptMaatJudgment !== 'heavy_hearted');
        if (gatesMet) {
          const ascendingParty = [champ];
          if (champ.teamId) {
            for (const ally of living) {
              if (
                ally.id !== champ.id &&
                ally.teamId === champ.teamId &&
                ally.location === 'cornucopia' &&
                (ally.biomeState?.egyptCurseLevel ?? 0) === 0
              ) {
                ascendingParty.push(ally);
              }
            }
          }
          const ascendedIds: string[] = [];
          for (const m of ascendingParty) {
            const mbs = ensureBs(m);
            mbs.egyptPharaohAscended = true;
            ascendedIds.push(m.id);
            cb.refreshTags(m);
          }
          if (!sys.egyptSolarRegaliaHolderId) {
            claimSolarRegalia(state, champ, cb.refreshTags);
          }
          sys.egyptPharaohAscendedIds = ascendedIds;
          state.gameOver = true;
          state.victorIds = [...ascendedIds];
          const names = ascendingParty.map((x) => x.name).join(' & ');
          state.victoryMessage = `LIVING PHARAOH ASCENSION VICTORY! ${names} united the three Sacred Regalia atop the Grand Step-Pyramid Plaza and ascended in Ra’s golden beam as Living Pharaoh${ascendingParty.length > 1 ? 's' : ''} of Egypt!`;
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            text: `CROWNED LIVING PHARAOH! A blinding column of solar fire descends onto the Grand Step-Pyramid Plaza as ${names} unites all three Sacred Regalia—ending the bloodshed in a triumphant LIVING PHARAOH ASCENSION VICTORY!`,
            involvedIds: ascendedIds,
          });
          return;
        }
      } else if (!cbs.egyptHasSolarRegalia) {
        cbs.egyptRegaliaCount = 4; // Mark Relic Boon claimed so it triggers once cleanly
        champ.criticalInjuries = [];
        champ.insanityPoints = 0;
        cb.giveFood(champ, 4);
        cb.giveWater(champ, 4);
        const existingHolder = sys.egyptSolarRegaliaHolderId
          ? state.tributes[sys.egyptSolarRegaliaHolderId]
          : null;
        if (!existingHolder || !existingHolder.alive) {
          // Relic Boon mode: uniting 3 Regalia unlocks the unique Solar Crook & Flail of Ra + full heal!
          claimSolarRegalia(state, champ, cb.refreshTags);
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: champ.location,
            text: `PHARAOH’S REGALIA UNITED! Bringing all three Sacred Canopic Seals together in ${LOC_LABELS[champ.location]}, ${champ.name} unlocks the one-of-a-kind Solar Crook & Flail of Ra—mending all wounds and radiating sovereign golden light!`,
            involvedIds: [champ.id],
          });
        } else {
          // Solar Crook & Flail already held elsewhere: grant Sovereign Canopic Blessing without duplicating the unique relic!
          cbs.egyptMaatJudgment = 'blessed';
          champ.donationFund = (champ.donationFund ?? 0) + 35;
          if (getArmorTier(champ) < 4) champ.armorId = 'anubis_obsidian_plate';
          cb.refreshTags(champ);
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: champ.location,
            text: `SOVEREIGN CANOPIC BLESSING! Uniting all three Sacred Canopic Seals in ${LOC_LABELS[champ.location]}, ${champ.name} receives full restoration, Ma’at’s Blessing, and +35 Royal Gold!`,
            involvedIds: [champ.id],
          });
        }
        break;
      }
    }
  }
}

export function getAncientEgyptMapOverlay(state: EngineState): {
  bannerTitle: string;
  bannerDetail: string;
  entities: BiomeMapEntity[];
  sectorBadges: Record<LocationId, Array<{ label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }>>;
} {
  const sys = state.biomeSystemState ?? {};
  const living = getLiving(state);
  const entities: BiomeMapEntity[] = [];
  const sectorBadges: Record<
    LocationId,
    Array<{ label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }>
  > = {
    cornucopia: [],
    forest: [],
    field: [],
    lake: [],
  };

  if (sys.egyptMummyAwakened && sys.egyptMummyAlive && sys.egyptMummyLocation) {
    entities.push({
      id: 'egypt_mummy_lord',
      name: 'Pharaoh Mummy-Lord',
      location: sys.egyptMummyLocation,
      colorHex: '#EAB308',
      icon: 'ghost',
      detail: `Undead Sovereign · ${sys.egyptMummyHp ?? 130}/${sys.egyptMummyMaxHp ?? 130} HP`,
    });
  }

  if (sys.egyptAmmitAlive && sys.egyptAmmitLocation) {
    entities.push({
      id: 'egypt_ammit',
      name: 'Ammit the Devourer',
      location: sys.egyptAmmitLocation,
      colorHex: '#EF4444',
      icon: 'beast',
      detail: `Eater of Hearts · ${sys.egyptAmmitHp ?? 105}/${sys.egyptAmmitMaxHp ?? 105} HP`,
    });
  }

  if (state.config.egyptSphinxAndMummyEnabled !== false && sys.egyptSphinxLocation) {
    entities.push({
      id: 'egypt_sphinx',
      name: 'The Great Sphinx',
      location: sys.egyptSphinxLocation,
      colorHex: '#F59E0B',
      icon: 'giant',
      detail: 'Riddle of the Vault',
    });
  }

  if (sys.egyptSolarRegaliaHolderId) {
    const holder = state.tributes[sys.egyptSolarRegaliaHolderId];
    if (holder && holder.alive) {
      sectorBadges[holder.location].push({
        label: `CROOK & FLAIL (${holder.name})`,
        tone: 'magic',
      });
    }
  } else if (state.config.egyptPharaohRegaliaMode !== 'off') {
    sectorBadges.cornucopia.push({ label: 'PHARAOH VAULT', tone: 'magic' });
  }

  sectorBadges.lake.push({ label: 'NILE PURIFICATION', tone: 'info' });
  sectorBadges.forest.push({ label: 'OASIS SHADE & TOMBS', tone: 'warn' });

  const cursedCount = living.filter((t) => (t.biomeState?.egyptCurseLevel ?? 0) > 0).length;
  const blessedCount = living.filter((t) => Boolean(t.biomeState?.egyptPatronGod)).length;
  const seasonLabel = SEASON_LABELS[sys.egyptSeason ?? 'peret_solar'];

  return {
    bannerTitle: `Ancient Egypt · ${seasonLabel}`,
    bannerDetail: `${blessedCount} Pantheon-Blessed · ${cursedCount} Cursed · ${sys.egyptTotalTombsRaided ?? 0} Tombs Raided`,
    entities,
    sectorBadges,
  };
}
