// ============================================================================
// INSIDE A LIVING LEVIATHAN — Dedicated Living Anatomy & Bio-Horror Engine
// ============================================================================
// Implements:
//  1. Violence-Driven Immune Alert (kills, blasts & nerve sabotage spike Alert;
//     quiet phases & immune fatigue cool it down) + Cleansing Counterplay
//     (Alkaline Cloak, Reef seawater rinse, INT/DEX scrub) + Antibody-Scent
//     Phial rival-marking
//  2. Fightable, Smart-Tracking Macrophage Swarm (real combat/evasion clash
//     instead of RNG insta-kill; dispersible with HP bar & alert drop)
//  3. Internal Biological Weather (replaces outdoor rain/storms/Blood Moons):
//     Alkaline Mucus Drip, Bio-Electric Neural Surge, Immune Fever Spike,
//     Gastric Vapor Fog, and Abyssal Dive / Feeding Frenzy
//  4. Live Leviathan Body Cycle (Cruising, Deep-Sea Dive, Surface Breach /
//     Blowhole Gasp, Peristalsis Contraction) tracked on the Live Arena Map
//  5. 4 Mechanically Distinct Organ Sectors (Swallowed Galleon Reef salvage &
//     cleansing, Cathedral Ribcage & Lungs tidal gales, Pulsing Nerve-Synapse
//     Plains nerve sabotage & lash supercharge, Gastric Acid Abyss sunken loot
//     vs progressive Acid Burn & unshielded armor corrosion)
//  6. Named Roaming Internal Parasites (Abyssal Tapeworm mini-boss with Tier-4
//     loot drop + Parasitic Lamprey Brood)
//  7. Alternate Win Condition: Trigger the Gag Reflex / Blowhole Ejection
//     (Off / Enabled / First Ends Game + Require Escape to Win)
// ============================================================================

import {
  ARMORS,
  BiomeMapEntity,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];
const ORGAN_DEPTH_ORDER: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const GAG_REFLEX_TARGET = 4;

export type LeviathanBodyState = 'cruising' | 'deep_dive' | 'surface_breach' | 'peristalsis';
export type LeviathanBioWeather =
  | 'calm'
  | 'mucus_drip'
  | 'neural_surge'
  | 'immune_fever'
  | 'gastric_fog'
  | 'feeding_frenzy';

export interface LeviathanPhaseCallbacks {
  makeEntryId: () => string;
  killTribute: (victim: TributeState, cause: string, killer: TributeState | null, logs: LogEntry[]) => void;
  addInsanity: (t: TributeState, delta: number) => void;
  addSanity: (t: TributeState, delta: number) => void;
  giveFood: (t: TributeState, lbs: number) => void;
  giveWater: (t: TributeState, gal: number) => void;
  inflictWound: (t: TributeState, causeDesc: string) => void;
  refreshTags: (t: TributeState) => void;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function locLabel(state: EngineState, loc: LocationId): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels[loc] ?? loc;
}

function ensureSys(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  return state.biomeSystemState;
}

function ensureBs(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function getLivingInBelly(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && !t.biomeState?.leviathanEjectedEscaped));
}

function hasAlkalineProtection(t: TributeState): boolean {
  return Boolean(
    t.armorId === 'lev_mucus_cloak' ||
      t.hasBiomeCraftedItem
  );
}

function hasAcidProtection(t: TributeState): boolean {
  return Boolean(hasAlkalineProtection(t) || t.biomeState?.leviathanHasShipRaft);
}

function getWeaponTier(t: TributeState): number {
  return WEAPONS[t.weaponId]?.tier ?? 0;
}

function getArmorTier(t: TributeState): number {
  return t.armorId ? ARMORS[t.armorId]?.tier ?? 0 : 0;
}

function getTributeFightPower(state: EngineState, t: TributeState): number {
  const bestStat = Math.max(t.str, t.dex);
  const wepTier = getWeaponTier(t);
  const armTier = getArmorTier(t);
  const injuryPenalty = t.criticalInjuries.length * 0.75;
  const burnPenalty = (t.biomeState?.leviathanAcidBurnStacks ?? 0) * 0.4;
  const whipBonus =
    t.weaponId === 'lev_nerve_whip' &&
    (t.location === 'field' || state.biomeSystemState?.leviathanBioWeather === 'neural_surge')
      ? 1.4
      : 0;
  const alliesHere = t.teamId
    ? getLivingInBelly(state).filter((o) => o.id !== t.id && o.teamId === t.teamId && o.location === t.location)
        .length
    : 0;
  return (
    bestStat * 1.1 +
    t.int * 0.25 +
    wepTier * 1.15 +
    armTier * 0.65 +
    whipBonus +
    Math.min(2.6, alliesHere * 1.25) -
    injuryPenalty -
    burnPenalty
  );
}

function formatBodyStateLabel(bs: LeviathanBodyState): string {
  switch (bs) {
    case 'deep_dive':
      return 'Deep-Sea Dive';
    case 'surface_breach':
      return 'Surface Breach';
    case 'peristalsis':
      return 'Peristalsis Contraction';
    default:
      return 'Cruising';
  }
}

function formatBioWeatherLabel(w: LeviathanBioWeather): string {
  switch (w) {
    case 'mucus_drip':
      return 'Alkaline Mucus Drip';
    case 'neural_surge':
      return 'Bio-Electric Neural Surge';
    case 'immune_fever':
      return 'Immune Fever Spike';
    case 'gastric_fog':
      return 'Gastric Vapor Fog';
    case 'feeding_frenzy':
      return 'Abyssal Feeding Frenzy';
    default:
      return 'Steady Heartbeat';
  }
}

function formatNamesList(list: TributeState[]): string {
  if (list.length === 0) return '';
  if (list.length === 1) return list[0].name;
  if (list.length === 2) return `${list[0].name} and ${list[1].name}`;
  return `${list.slice(0, -1).map((t) => t.name).join(', ')}, and ${list[list.length - 1].name}`;
}

export function initLivingLeviathan(state: EngineState, rng: () => number): void {
  const sys = ensureSys(state);
  const living = getLivingInBelly(state);
  const scale = Math.max(0.85, Math.min(1.65, living.length / 24));

  sys.leviathanImmuneAlert = 12;
  sys.leviathanPrevDeathsCount = state.deathLog.length;
  sys.leviathanPrevCombatEvents = 0;
  sys.macrophageLocation = pick(OUTER_LOCATIONS, rng);
  const macHp = Math.round(125 * scale);
  sys.leviathanMacrophageHp = macHp;
  sys.leviathanMacrophageMaxHp = macHp;
  sys.leviathanMacrophageKills = 0;
  sys.leviathanMacrophageRespawn = 0;

  sys.leviathanBodyState = 'cruising';
  sys.leviathanBioWeather = 'calm';
  sys.leviathanAcidLevel = 14;
  sys.leviathanGagProgress = 0;

  const parasitesOn = state.config.leviathanParasiteBossesEnabled !== false;
  const wormHp = Math.round(155 * scale);
  sys.leviathanTapewormAlive = parasitesOn;
  sys.leviathanTapewormHp = wormHp;
  sys.leviathanTapewormMaxHp = wormHp;
  sys.leviathanTapewormLocation = parasitesOn ? pick(['forest', 'field'] as const, rng) : null;
  sys.leviathanTapewormKills = 0;
  sys.leviathanTapewormSlayer = null;
  sys.leviathanLampreyLocation = parasitesOn ? pick(['cornucopia', 'lake'] as const, rng) : null;

  sys.leviathanEscapedIds = [];
  sys.leviathanEscapeTriggeredBy = null;
  sys.leviathanTotalImmuneKills = 0;
  sys.leviathanTotalAcidKills = 0;
  sys.leviathanTotalParasiteKills = 0;

  // Give a few starting shipwreck/bio items to make early organ play immediately dynamic
  for (const t of living) {
    const bs = ensureBs(t);
    bs.immuneMarked = false;
    bs.leviathanAcidBurnStacks = 0;
    bs.leviathanHasShipRaft = false;
    bs.leviathanBlackPowderKegs = 0;
    bs.leviathanAntibodyPhials = 0;
    bs.leviathanNerveStimulations = 0;
    bs.leviathanEjectedEscaped = false;
    if (rng() < 0.14) {
      bs.leviathanHasShipRaft = true;
    } else if (rng() < 0.12) {
      bs.leviathanAntibodyPhials = 1;
    }
  }
}

export function getLivingLeviathanCombatModifier(
  state: EngineState,
  t: TributeState
): { bonus: number; note?: string } {
  if (state.config.arenaThemeId !== 'living_leviathan') return { bonus: 0 };
  const bs = t.biomeState;
  const sys = state.biomeSystemState;
  let bonus = 0;

  // Pulsing Nerve-Synapse Plains & Bio-Electric Neural Surge supercharge Bio-Electric Synapse Lash
  if (t.weaponId === 'lev_nerve_whip') {
    if (t.location === 'field' && sys?.leviathanBioWeather === 'neural_surge') {
      bonus += 1.6;
    } else if (t.location === 'field') {
      bonus += 1.1;
    } else if (sys?.leviathanBioWeather === 'neural_surge') {
      bonus += 0.8;
    }
  }

  // Black-Powder Kegs / Whale-Bomb explosive edge
  if (t.weaponId === 'lev_whale_bomb' || (bs?.leviathanBlackPowderKegs ?? 0) > 0) {
    bonus += 0.55;
  }

  // Shipwreck Raft provides stable footing on Gastric Acid Abyss
  if (t.location === 'lake' && bs?.leviathanHasShipRaft) {
    bonus += 0.55;
  }

  // Progressive Acid Burn weakens fighting ability
  const burns = bs?.leviathanAcidBurnStacks ?? 0;
  if (burns > 0) {
    bonus -= Math.min(1.6, burns * 0.55);
  }

  return { bonus };
}

function triggerBlowholeEjection(
  state: EngineState,
  triggerTribute: TributeState,
  methodDesc: string,
  logs: LogEntry[],
  cb: LeviathanPhaseCallbacks
): boolean {
  const sys = ensureSys(state);
  const mode = state.config.leviathanEscapeMode ?? 'activated';
  if (mode === 'off') return false;

  const phaseLabel = `Day ${state.dayNumber} ${state.isNightPhase ? 'Night' : 'Day'}`;
  const living = getLivingInBelly(state);
  // Trigger tribute + any living teammates in the same sector escape together!
  const escapees: TributeState[] = [triggerTribute];
  if (triggerTribute.teamId) {
    for (const mate of living) {
      if (
        mate.id !== triggerTribute.id &&
        mate.teamId === triggerTribute.teamId &&
        mate.location === triggerTribute.location
      ) {
        escapees.push(mate);
      }
    }
  }

  if (!sys.leviathanEscapedIds) sys.leviathanEscapedIds = [];
  for (const esc of escapees) {
    const ebs = ensureBs(esc);
    ebs.leviathanEjectedEscaped = true;
    ebs.leviathanEscapePhaseLabel = phaseLabel;
    ebs.immuneMarked = false;
    ebs.leviathanAcidBurnStacks = 0;
    if (!sys.leviathanEscapedIds.includes(esc.id)) {
      sys.leviathanEscapedIds.push(esc.id);
    }
    cb.refreshTags(esc);
  }
  sys.leviathanEscapeTriggeredBy = triggerTribute.name;
  sys.leviathanGagProgress = 0;
  sys.leviathanImmuneAlert = Math.min(100, (sys.leviathanImmuneAlert ?? 20) + 12);

  const escNames = formatNamesList(escapees);
  logs.push({
    id: cb.makeEntryId(),
    category: 'arena',
    locationId: triggerTribute.location,
    text: `TITANIC GAG REFLEX — BLOWHOLE EJECTION!! ${methodDesc} The colossal Leviathan convulses violently and rockets ${escNames} straight up the blowhole column in a towering geyser of sea-spray, splashing down safely in the sunlit open ocean!`,
    involvedIds: escapees.map((e) => e.id),
  });

  if (mode === 'first_ends_game') {
    for (const eid of sys.leviathanEscapedIds) {
      const et = state.tributes[eid];
      if (et) et.alive = true;
    }
    state.gameOver = true;
    state.victorIds = [...sys.leviathanEscapedIds];
    state.victoryMessage = `BLOWHOLE EJECTION ESCAPE! ${escNames} triggered the Leviathan’s titanic gag reflex and rocketed out into the open ocean, winning the Games!`;
    return true;
  }

  // In 'activated' mode, remove escaped tributes from inside-belly combat (restored as co-victors on finish)
  for (const esc of escapees) {
    esc.alive = false;
  }
  return false;
}

export function runLivingLeviathanPhase(
  state: EngineState,
  isNight: boolean,
  isBloodMoon: boolean,
  logs: LogEntry[],
  cb: LeviathanPhaseCallbacks,
  rng: () => number
): void {
  const sys = ensureSys(state);
  let living = getLivingInBelly(state);
  if (living.length === 0) return;

  const sens = state.config.leviathanImmuneSensitivity ?? 'standard';
  const bodyMode = state.config.leviathanBodyCycleMode ?? 'standard';
  const acidMode = state.config.leviathanAcidTideMode ?? 'standard';
  const escapeMode = state.config.leviathanEscapeMode ?? 'activated';
  const parasitesOn = state.config.leviathanParasiteBossesEnabled !== false;

  const sensMult = sens === 'calm' ? 0.68 : sens === 'hyperactive' ? 1.4 : 1.0;
  const activeLocs: LocationId[] = state.finalEventOccurred ? ['cornucopia'] : ALL_LOCATIONS;

  // ==========================================================================
  // 1. VIOLENCE-DRIVEN IMMUNE ALERT UPDATE (With natural immune fatigue & cooldown)
  // ==========================================================================
  const prevDeaths = sys.leviathanPrevDeathsCount ?? 0;
  const newDeaths = Math.max(0, state.deathLog.length - prevDeaths);
  sys.leviathanPrevDeathsCount = state.deathLog.length;

  const combatLogsThisTurn = logs.filter((l) => l.category === 'combat').length;
  const prevAlert = sys.leviathanImmuneAlert ?? 12;

  if (newDeaths > 0 || combatLogsThisTurn > 0) {
    const deathSpike = Math.min(18, newDeaths * 6 * sensMult);
    const skirmishSpike = combatLogsThisTurn > 0 ? Math.min(4, combatLogsThisTurn * 1.5 * sensMult) : 0;
    const fatigueDrain = prevAlert >= 70 ? (sens === 'hyperactive' ? 1 : 4) : 0;
    const alertDelta = Math.round(deathSpike + skirmishSpike) - fatigueDrain;
    sys.leviathanImmuneAlert = Math.max(10, Math.min(100, prevAlert + alertDelta));
    if (alertDelta >= 10) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        text: `IMMUNE ALERT SPIKES TO ${sys.leviathanImmuneAlert}%! Bloodshed and violence inside the titan’s organs send thundering alarm pulses down every artery (+${alertDelta}% Immune Alert).`,
        involvedIds: [],
      });
    }
  } else {
    // Quiet phase lets the Leviathan's immune response cool down noticeably!
    const coolDown = sens === 'calm' ? 9 : sens === 'hyperactive' ? 3 : 7;
    sys.leviathanImmuneAlert = Math.max(10, prevAlert - coolDown);
  }

  // ==========================================================================
  // 2. LIVE LEVIATHAN BODY CYCLE (Cruising / Deep-Sea Dive / Surface Breach / Peristalsis)
  // ==========================================================================
  const prevBody = sys.leviathanBodyState ?? 'cruising';
  const cycleRoll = rng();
  let nextBody: LeviathanBodyState = 'cruising';
  if (isBloodMoon) {
    nextBody = 'deep_dive';
  } else if (bodyMode === 'turbulent') {
    if (cycleRoll < 0.18) nextBody = 'cruising';
    else if (cycleRoll < 0.48) nextBody = 'deep_dive';
    else if (cycleRoll < 0.74) nextBody = 'surface_breach';
    else nextBody = 'peristalsis';
  } else {
    if (cycleRoll < 0.34) nextBody = 'cruising';
    else if (cycleRoll < 0.58) nextBody = 'deep_dive';
    else if (cycleRoll < 0.80) nextBody = 'surface_breach';
    else nextBody = 'peristalsis';
  }
  if (!isBloodMoon && nextBody === prevBody && nextBody !== 'cruising' && rng() < 0.65) {
    nextBody = 'cruising';
  }
  sys.leviathanBodyState = nextBody;

  // Acid tide baseline progression
  const baseAcidRise = acidMode === 'rising_surge' ? 8 : 4;
  let acidLevel = sys.leviathanAcidLevel ?? 14;
  if (nextBody === 'deep_dive') {
    acidLevel = Math.min(100, acidLevel + (acidMode === 'rising_surge' ? 16 : 11));
  } else if (nextBody === 'surface_breach') {
    acidLevel = Math.max(10, acidLevel - 5);
  } else {
    acidLevel = Math.min(100, acidLevel + baseAcidRise);
  }
  sys.leviathanAcidLevel = acidLevel;

  // Resolve Body Cycle phase narrative & mechanical shifts
  if (nextBody === 'deep_dive') {
    logs.push({
      id: cb.makeEntryId(),
      category: 'arena',
      text: `LEVIATHAN DEEP-SEA DIVE! The sea-titan plunges toward the crushing abyssal trench—bioluminescent veins flare crimson and the Gastric Acid Tide surges to ${acidLevel}%!`,
      involvedIds: [],
    });
    const lakeUnshielded = living.filter((t) => t.location === 'lake' && !hasAcidProtection(t));
    if (lakeUnshielded.length > 0 && rng() < 0.65) {
      const slipped = pick(lakeUnshielded, rng);
      const sbs = ensureBs(slipped);
      if (slipped.dex + rng() * 3.5 < 4.8) {
        sbs.leviathanAcidBurnStacks = Math.min(3, (sbs.leviathanAcidBurnStacks ?? 0) + 1);
        cb.inflictWound(slipped, 'gastric acid splash');
        cb.refreshTags(slipped);
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `ABYSSAL TILT: As the titan dives steep, ${slipped.name} slides off a slick spar in ${locLabel(state, 'lake')} and takes a searing splash of emerald bile (Acid Burn ${sbs.leviathanAcidBurnStacks}/3)!`,
          involvedIds: [slipped.id],
        });
      }
    }
  } else if (nextBody === 'surface_breach') {
    logs.push({
      id: cb.makeEntryId(),
      category: 'arena',
      text: `LEVIATHAN SURFACE BREACH & BLOWHOLE GASP! Saltwater and sunlit sea-spray thunder down the gullet—flushing fresh shipwreck salvage onto ${locLabel(state, 'cornucopia')}, howling through ${locLabel(state, 'forest')}, and briefly opening the Blowhole Ejection channel!`,
      involvedIds: [],
    });
    // Flush shipwreck loot to Galleon Reef (or Cathedral Ribcage if Reef is empty!)
    const reefTributes = living.filter((t) => t.location === 'cornucopia');
    const flotsamPool = reefTributes.length > 0 ? reefTributes : living.filter((t) => t.location === 'forest');
    if (flotsamPool.length > 0) {
      const lucky = pick(flotsamPool, rng);
      const lbs = ensureBs(lucky);
      const dropLoc = lucky.location;
      const lootRoll = rng();
      if (lootRoll < 0.30 && (lbs.leviathanBlackPowderKegs ?? 0) < 2) {
        lbs.leviathanBlackPowderKegs = (lbs.leviathanBlackPowderKegs ?? 0) + 1;
        cb.refreshTags(lucky);
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: dropLoc,
          text: `SHIPWRECK FLOTSAM: The breach tide washes a sealed Black-Powder Keg into ${locLabel(state, dropLoc)}—${lucky.name} hauls it dry (can detonate in the Ribcage/Gullet to trigger the Gag Reflex)!`,
          involvedIds: [lucky.id],
        });
      } else if (lootRoll < 0.56 && !lbs.leviathanHasShipRaft) {
        lbs.leviathanHasShipRaft = true;
        cb.refreshTags(lucky);
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: dropLoc,
          text: `SHIPWRECK FLOTSAM: ${lucky.name} lashes splintered oak planks from the Surface Breach into a sturdy Shipwreck Raft, shielding against the Gastric Acid Abyss!`,
          involvedIds: [lucky.id],
        });
      } else if (lootRoll < 0.78 && getWeaponTier(lucky) < 4) {
        const dropWep = rng() < 0.45 ? 'lev_harpoon_relic' : rng() < 0.75 ? 'lev_whale_bomb' : 'lev_boarding_cutlass';
        if (WEAPONS[dropWep]) {
          lucky.weaponId = dropWep;
          logs.push({
            id: cb.makeEntryId(),
            category: 'supply',
            locationId: dropLoc,
            text: `SHIPWRECK FLOTSAM: A freshly swallowed whaler's locker splits open in ${locLabel(state, dropLoc)}—${lucky.name} claims a ${WEAPONS[dropWep].name}!`,
            involvedIds: [lucky.id],
          });
        }
      } else {
        cb.giveFood(lucky, 3);
        cb.giveWater(lucky, 2);
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: dropLoc,
          text: `SHIPWRECK FLOTSAM: ${lucky.name} salvages sealed salted pork and rainwater casks washed into ${locLabel(state, dropLoc)} by the Leviathan's Surface Breach!`,
          involvedIds: [lucky.id],
        });
      }
    }
  } else if (nextBody === 'peristalsis' && !state.finalEventOccurred) {
    const pushCandidates = living.filter((t) => t.location !== 'lake');
    if (pushCandidates.length > 0) {
      const count = Math.min(pushCandidates.length, living.length >= 16 ? 2 : 1);
      const shuffled = [...pushCandidates].sort(() => rng() - 0.5).slice(0, count);
      for (const pushed of shuffled) {
        const curIdx = ORGAN_DEPTH_ORDER.indexOf(pushed.location);
        const nextLoc = ORGAN_DEPTH_ORDER[Math.min(ORGAN_DEPTH_ORDER.length - 1, curIdx + 1)];
        if (pushed.str + rng() * 3.5 >= 4.8) {
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: pushed.location,
            text: `PERISTALSIS CONTRACTION! Towering muscle rings convulse through ${locLabel(state, pushed.location)}, but ${pushed.name} anchors firmly onto a cartilage ridge and holds their ground!`,
            involvedIds: [pushed.id],
          });
        } else {
          const oldLoc = pushed.location;
          pushed.location = nextLoc;
          logs.push({
            id: cb.makeEntryId(),
            category: 'movement',
            locationId: nextLoc,
            text: `PERISTALSIS CONTRACTION! A rhythmic muscular wave surges through ${locLabel(state, oldLoc)}, shoving ${pushed.name} deeper down the titan's gut into ${locLabel(state, nextLoc)}!`,
            involvedIds: [pushed.id],
          });
        }
      }
    }
  }

  // ==========================================================================
  // 3. INTERNAL BIOLOGICAL WEATHER (Balanced rotation replacing outdoor skies)
  // ==========================================================================
  const curAlert = sys.leviathanImmuneAlert ?? 12;
  let bioWeather: LeviathanBioWeather = 'calm';
  if (isBloodMoon || (isNight && nextBody === 'deep_dive' && rng() < 0.25)) {
    bioWeather = 'feeding_frenzy';
  } else if (curAlert >= 65 && rng() < 0.28) {
    bioWeather = 'immune_fever';
  } else {
    const wr = rng();
    if (wr < 0.24) bioWeather = 'mucus_drip';
    else if (wr < 0.46) bioWeather = 'neural_surge';
    else if (wr < 0.66) bioWeather = 'gastric_fog';
    else bioWeather = 'calm';
  }
  sys.leviathanBioWeather = bioWeather;

  if (bioWeather === 'feeding_frenzy') {
    sys.leviathanImmuneAlert = Math.min(100, (sys.leviathanImmuneAlert ?? 12) + 6);
    logs.push({
      id: cb.makeEntryId(),
      category: 'weather',
      text: `ABYSSAL FEEDING FRENZY! The Leviathan's sonar booms through every bone arch as adrenaline floods its veins—Immune Alert surges, internal parasites turn rabid, and the cavern shudders with every crushing gulp!`,
      involvedIds: [],
    });
  } else if (bioWeather === 'mucus_drip') {
    const catcher = pick(living, rng);
    if (catcher) {
      cb.giveWater(catcher, 0.75);
      const cbs = ensureBs(catcher);
      if ((cbs.leviathanAcidBurnStacks ?? 0) > 0) {
        cbs.leviathanAcidBurnStacks = Math.max(0, (cbs.leviathanAcidBurnStacks ?? 0) - 1);
        cb.refreshTags(catcher);
      }
      logs.push({
        id: cb.makeEntryId(),
        category: 'weather',
        locationId: catcher.location,
        text: `ALKALINE MUCUS DRIP: Warm neutral condensation rains from the vaulted diaphragm—${catcher.name} collects clean moisture and soothes acid burns in ${locLabel(state, catcher.location)}.`,
        involvedIds: [catcher.id],
      });
    }
  } else if (bioWeather === 'neural_surge') {
    const fieldTributes = living.filter((t) => t.location === 'field');
    if (fieldTributes.length > 0) {
      const target = pick(fieldTributes, rng);
      if (target.weaponId === 'lev_nerve_whip') {
        logs.push({
          id: cb.makeEntryId(),
          category: 'weather',
          locationId: 'field',
          text: `BIO-ELECTRIC NEURAL SURGE! Blinding cyan arcs crackle across ${locLabel(state, 'field')}—supercharging ${target.name}’s Bio-Electric Synapse Lash (+1.6 combat)!`,
          involvedIds: [target.id],
        });
      } else if (target.armorId === 'lev_sailor_oilskin' || hasAlkalineProtection(target) || target.dex + rng() * 3 >= 4.5) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'weather',
          locationId: 'field',
          text: `BIO-ELECTRIC NEURAL SURGE! Millions of volts snap across the muscle ridges of ${locLabel(state, 'field')}, but ${target.name} grounds themselves on dry ship timber in time!`,
          involvedIds: [target.id],
        });
      } else {
        cb.inflictWound(target, 'bio-electric neural shock');
        logs.push({
          id: cb.makeEntryId(),
          category: 'weather',
          locationId: 'field',
          text: `BIO-ELECTRIC NEURAL SURGE! Jagged blue arcs leap from exposed axons in ${locLabel(state, 'field')}, jolting ${target.name} hard across the floor!`,
          involvedIds: [target.id],
        });
      }
    } else {
      logs.push({
        id: cb.makeEntryId(),
        category: 'weather',
        text: `BIO-ELECTRIC NEURAL SURGE: Cascades of bioluminescent lightning ripple across the distant Synapse Plains, illuminating the ribcage in eerie blue light.`,
        involvedIds: [],
      });
    }
  } else if (bioWeather === 'immune_fever') {
    for (const t of living) {
      if (!hasAlkalineProtection(t)) {
        t.thirst = Math.min(t.thirstThreshold, (t.thirst ?? 0) + 0.35);
      }
    }
    logs.push({
      id: cb.makeEntryId(),
      category: 'weather',
      text: `IMMUNE FEVER SPIKE (${sys.leviathanImmuneAlert}% Alert)! Core body temperature inside the Leviathan soars past 110°F, draining hydration and driving white-cell Macrophages into overdrive!`,
      involvedIds: [],
    });
  } else if (bioWeather === 'gastric_fog') {
    const lakeUnprotected = living.filter((t) => t.location === 'lake' && !hasAlkalineProtection(t));
    if (lakeUnprotected.length > 0) {
      const victim = pick(lakeUnprotected, rng);
      const vbs = ensureBs(victim);
      vbs.leviathanAcidBurnStacks = Math.min(3, (vbs.leviathanAcidBurnStacks ?? 0) + 1);
      cb.refreshTags(victim);
      logs.push({
        id: cb.makeEntryId(),
        category: 'weather',
        locationId: 'lake',
        text: `GASTRIC VAPOR FOG: Searing emerald mist rolls across ${locLabel(state, 'lake')}—stinging ${victim.name}’s eyes and lungs (Acid Burn ${vbs.leviathanAcidBurnStacks}/3)!`,
        involvedIds: [victim.id],
      });
    } else {
      logs.push({
        id: cb.makeEntryId(),
        category: 'weather',
        text: `GASTRIC VAPOR FOG: Thick yellow-green digestive haze drifts upward from the stomach abyss, muffling footsteps and shrouding ambushes.`,
        involvedIds: [],
      });
    }
  }

  // ==========================================================================
  // 4. ANTIBODY-SCENT PHIAL SABOTAGE & CLEANSING COUNTERPLAY
  // ==========================================================================
  living = getLivingInBelly(state);
  const phialHolders = living.filter(
    (t) =>
      (t.biomeState?.leviathanAntibodyPhials ?? 0) > 0 ||
      t.weaponId === 'lev_antibody_phial'
  );
  if (phialHolders.length > 0 && rng() < 0.55) {
    const thrower = pick(phialHolders, rng);
    const rivalsHere = living.filter(
      (r) =>
        r.id !== thrower.id &&
        r.location === thrower.location &&
        (!thrower.teamId || r.teamId !== thrower.teamId) &&
        !r.biomeState?.immuneMarked &&
        !hasAlkalineProtection(r)
    );
    if (rivalsHere.length > 0) {
      const target = pick(rivalsHere, rng);
      const tbs = ensureBs(thrower);
      const rbs = ensureBs(target);
      if ((tbs.leviathanAntibodyPhials ?? 0) > 0) {
        tbs.leviathanAntibodyPhials = Math.max(0, (tbs.leviathanAntibodyPhials ?? 0) - 1);
      }
      rbs.immuneMarked = true;
      sys.leviathanImmuneAlert = Math.min(100, (sys.leviathanImmuneAlert ?? 12) + 5);
      cb.refreshTags(thrower);
      cb.refreshTags(target);
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: thrower.location,
        text: `ANTIBODY-SCENT AMBUSH! ${thrower.name} shatters a Bioluminescent Antibody-Scent Phial across ${target.name} in ${locLabel(state, thrower.location)}—drenching them in foreign antigens that beacon straight to the Macrophage Swarm!`,
        involvedIds: [thrower.id, target.id],
      });
    }
  }

  // Cleansing Counterplay for Immune-Marked Tributes
  const markedTributes = living.filter((t) => t.biomeState?.immuneMarked);
  for (const mt of markedTributes) {
    const mbs = ensureBs(mt);
    if (hasAlkalineProtection(mt)) {
      mbs.immuneMarked = false;
      cb.refreshTags(mt);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: mt.location,
        text: `ALKALINE CLOAK CLEANSE: ${mt.name}’s Alkaline Mucus-Shield Cloak neutralizes the clinging antibodies in ${locLabel(state, mt.location)}, vanishing from the Macrophage Swarm’s scent trail!`,
        involvedIds: [mt.id],
      });
    } else if (mt.location === 'cornucopia' && rng() < 0.65) {
      mbs.immuneMarked = false;
      cb.refreshTags(mt);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        text: `SEAWATER RINSE: ${mt.name} plunges into a rushing tidepool inside ${locLabel(state, 'cornucopia')}, washing off the Leviathan’s glowing antibody markers!`,
        involvedIds: [mt.id],
      });
    } else if ((mt.int >= 2 || mt.dex >= 3) && rng() < 0.30) {
      mbs.immuneMarked = false;
      cb.refreshTags(mt);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: mt.location,
        text: `ANTIBODY SCRUB: Thinking fast, ${mt.name} smears neutral mucilage over their skin in ${locLabel(state, mt.location)}, masking their scent from roaming Macrophages!`,
        involvedIds: [mt.id],
      });
    }
  }

  // ==========================================================================
  // 5. SMART-TRACKING, FIGHTABLE MACROPHAGE SWARM
  // ==========================================================================
  living = getLivingInBelly(state);
  if ((sys.leviathanMacrophageRespawn ?? 0) > 0) {
    sys.leviathanMacrophageRespawn = Math.max(0, (sys.leviathanMacrophageRespawn ?? 0) - 1);
    if (sys.leviathanMacrophageRespawn === 0) {
      const maxHp = sys.leviathanMacrophageMaxHp ?? 95;
      sys.leviathanMacrophageHp = maxHp;
      sys.macrophageLocation = pick(activeLocs, rng);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: sys.macrophageLocation,
        text: `IMMUNE REGENERATION: Fresh translucent Macrophages pour from the arterial ducts into ${locLabel(state, sys.macrophageLocation)}, reforming the Immune Swarm!`,
        involvedIds: [],
      });
    }
  } else {
    const stillMarked = living.filter((t) => t.biomeState?.immuneMarked);
    if (state.finalEventOccurred) {
      sys.macrophageLocation = 'cornucopia';
    } else if (stillMarked.length > 0 && rng() < 0.78) {
      sys.macrophageLocation = pick(stillMarked, rng).location;
    } else {
      sys.macrophageLocation = pick(activeLocs, rng);
    }

    const alertThreshold = sens === 'hyperactive' ? 30 : sens === 'calm' ? 50 : 38;
    const alertNow = sys.leviathanImmuneAlert ?? 12;
    const macLoc = sys.macrophageLocation;

    if (macLoc && alertNow >= alertThreshold) {
      const here = living.filter((t) => t.location === macLoc);
      if (here.length > 0) {
        const maxEncounters = alertNow >= 78 && here.length >= 4 ? 2 : 1;
        const prioritized = [
          ...here.filter((t) => t.biomeState?.immuneMarked),
          ...here.filter((t) => !t.biomeState?.immuneMarked && !hasAlkalineProtection(t)),
        ];
        const chosen = prioritized.slice(0, maxEncounters);

        for (const target of chosen) {
          if (!target.alive) continue;
          const tbs = ensureBs(target);
          if (!tbs.immuneMarked) {
            if (hasAlkalineProtection(target) && alertNow < 92) {
              logs.push({
                id: cb.makeEntryId(),
                category: 'hazard',
                locationId: macLoc,
                text: `MACROPHAGE PATROL (${alertNow}%): Translucent white-cell tendrils sweep past ${target.name} in ${locLabel(state, macLoc)}, fooled completely by their Alkaline Mucus-Shield Cloak!`,
                involvedIds: [target.id],
              });
            } else {
              tbs.immuneMarked = true;
              cb.refreshTags(target);
              logs.push({
                id: cb.makeEntryId(),
                category: 'hazard',
                locationId: macLoc,
                text: `ANTIBODY MARK (${alertNow}% Alert)! Translucent Macrophages glide into ${locLabel(state, macLoc)} and drench ${target.name} in glowing antibody mist, flagging them for an Immune Purge!`,
                involvedIds: [target.id],
              });
            }
          } else {
            // REAL COMBAT / EVASION CLASH against the Macrophage Swarm!
            const power = getTributeFightPower(state, target) + rng() * 4.2;
            const feverBonus = bioWeather === 'immune_fever' ? 1.3 : 0;
            const threat =
              7.8 +
              (alertNow / 100) * 4.4 +
              feverBonus +
              (sens === 'hyperactive' ? 1.0 : sens === 'calm' ? -0.7 : 0);
            const diff = power - threat;

            if (diff >= 1.5) {
              const dmg = Math.round(34 + Math.min(34, diff * 6.5) + rng() * 14);
              sys.leviathanMacrophageHp = Math.max(0, (sys.leviathanMacrophageHp ?? 125) - dmg);
              tbs.immuneMarked = false;
              cb.refreshTags(target);
              if (sys.leviathanMacrophageHp <= 0) {
                sys.leviathanMacrophageRespawn = 2;
                sys.leviathanImmuneAlert = Math.max(15, alertNow - 22);
                logs.push({
                  id: cb.makeEntryId(),
                  category: 'combat',
                  locationId: macLoc,
                  text: `MACROPHAGE SWARM DISPERSED!! ${target.name} tears through the pulsing translucent nuclei in ${locLabel(state, macLoc)}, bursting the entire Macrophage Swarm into harmless alkaline foam (-22% Immune Alert)!`,
                  involvedIds: [target.id],
                });
                break;
              } else {
                logs.push({
                  id: cb.makeEntryId(),
                  category: 'combat',
                  locationId: macLoc,
                  text: `IMMUNE CLASH! Antibody-marked ${target.name} fights back fiercely in ${locLabel(state, macLoc)}, slashing deep into the Macrophage Swarm (${sys.leviathanMacrophageHp}/${sys.leviathanMacrophageMaxHp} HP) and tearing free of the marker!`,
                  involvedIds: [target.id],
                });
              }
            } else if (diff >= -1.0) {
              if (diff < 0.2) {
                cb.inflictWound(target, 'corrosive macrophage burn');
              }
              logs.push({
                id: cb.makeEntryId(),
                category: 'hazard',
                locationId: macLoc,
                text: `IMMUNE PURSUIT (${alertNow}%): Towering translucent Macrophages lunge at marked ${target.name} in ${locLabel(state, macLoc)}—${target.name} barely vaults clear${diff < 0.2 ? ' with searing enzyme burns' : ''}!`,
                involvedIds: [target.id],
              });
            } else {
              sys.leviathanMacrophageKills = (sys.leviathanMacrophageKills ?? 0) + 1;
              sys.leviathanTotalImmuneKills = (sys.leviathanTotalImmuneKills ?? 0) + 1;
              logs.push({
                id: cb.makeEntryId(),
                category: 'hazard',
                locationId: macLoc,
                text: `IMMUNE PURGE (${alertNow}% Alert)!! Translucent Macrophages surround antibody-marked ${target.name} in ${locLabel(state, macLoc)}, overwhelming their defenses and dissolving them inside glowing white-cell cytoplasm!`,
                involvedIds: [target.id],
              });
              cb.killTribute(target, 'the Leviathan’s Macrophage Immune Swarm', null, logs);
            }
          }
        }
      }
    }
  }

  // ==========================================================================
  // 6. 4 MECHANICALLY DISTINCT ORGAN SECTORS
  // ==========================================================================
  living = getLivingInBelly(state);

  // 6a. Swallowed Galleon Reef ('cornucopia') — Acid-safe, cools burns, shipwreck salvage
  const reefSurvivors = living.filter((t) => t.location === 'cornucopia');
  for (const rt of reefSurvivors) {
    const rbs = ensureBs(rt);
    if ((rbs.leviathanAcidBurnStacks ?? 0) > 0) {
      rbs.leviathanAcidBurnStacks = Math.max(0, (rbs.leviathanAcidBurnStacks ?? 0) - 1);
      cb.refreshTags(rt);
    }
  }
  if (reefSurvivors.length > 0 && rng() < 0.42) {
    const salvager = pick(reefSurvivors, rng);
    const sbs = ensureBs(salvager);
    const roll = rng();
    if (roll < 0.28 && (sbs.leviathanBlackPowderKegs ?? 0) < 2) {
      sbs.leviathanBlackPowderKegs = (sbs.leviathanBlackPowderKegs ?? 0) + 1;
      cb.refreshTags(salvager);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        text: `GALLEON REEF SALVAGE: Prying open a sunken whaler’s powder magazine on ${locLabel(state, 'cornucopia')}, ${salvager.name} secures a dry Black-Powder Keg!`,
        involvedIds: [salvager.id],
      });
    } else if (roll < 0.54 && (sbs.leviathanAntibodyPhials ?? 0) < 2) {
      sbs.leviathanAntibodyPhials = (sbs.leviathanAntibodyPhials ?? 0) + 1;
      cb.refreshTags(salvager);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        text: `GALLEON REEF SALVAGE: ${salvager.name} siphons glowing foreign antigens from a cracked specimen jar into an Antibody-Scent Phial!`,
        involvedIds: [salvager.id],
      });
    } else if (roll < 0.76 && !sbs.leviathanHasShipRaft) {
      sbs.leviathanHasShipRaft = true;
      cb.refreshTags(salvager);
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        text: `GALLEON REEF SALVAGE: ${salvager.name} salvages a buoyant oak life-raft from a wedged frigate on ${locLabel(state, 'cornucopia')} (protects against the Gastric Acid Abyss)!`,
        involvedIds: [salvager.id],
      });
    } else if (getArmorTier(salvager) < 2 && ARMORS['lev_calcified_vest']) {
      salvager.armorId = 'lev_calcified_vest';
      logs.push({
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        text: `GALLEON REEF SALVAGE: ${salvager.name} straps barnacle-hardened scales pried from a wedged whale-molar into a Calcified Scale Vest!`,
        involvedIds: [salvager.id],
      });
    }
  }

  // 6b. Cathedral Ribcage & Lungs ('forest') — Elevated high-ground, howling tidal lung gales
  const ribSurvivors = living.filter((t) => t.location === 'forest');
  if (ribSurvivors.length > 0 && !state.finalEventOccurred && (nextBody === 'surface_breach' || rng() < 0.34)) {
    const galeTarget = pick(ribSurvivors, rng);
    if (galeTarget.str + rng() * 3.2 < 4.2) {
      const dest: LocationId = rng() < 0.55 ? 'field' : 'cornucopia';
      galeTarget.location = dest;
      cb.inflictWound(galeTarget, 'tidal lung gale impact');
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: 'forest',
        text: `CATHEDRAL LUNG GALE! A hurricane-force exhale roars through ${locLabel(state, 'forest')}, tearing ${galeTarget.name} off an ivory rib-arch and hurling them bruised into ${locLabel(state, dest)}!`,
        involvedIds: [galeTarget.id],
      });
    } else {
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'forest',
        text: `CATHEDRAL LUNG GALE: Howling tidal breaths tear past ${galeTarget.name} high on the ivory arches of ${locLabel(state, 'forest')}, but they grip the bone spurs tight above the rising acid below.`,
        involvedIds: [galeTarget.id],
      });
    }
  }

  // 6c. Pulsing Nerve-Synapse Plains ('field') — Nerve-Cluster Sabotage (INT >= 2)
  const synapseSurvivors = living.filter((t) => t.location === 'field');
  const nerveActors = synapseSurvivors.filter((t) => t.int >= 2 || rng() < 0.25);
  const nerveSabotageChance = state.config.requireEscapeToWin ? 0.50 : 0.28;
  if (nerveActors.length > 0 && rng() < nerveSabotageChance) {
    const actor = pick(nerveActors, rng);
    const abs = ensureBs(actor);
    const wantsEscape =
      escapeMode !== 'off' &&
      (sys.leviathanGagProgress ?? 0) < GAG_REFLEX_TARGET &&
      (actor.int >= 2 || rng() < 0.55);
    if (wantsEscape) {
      sys.leviathanGagProgress = Math.min(GAG_REFLEX_TARGET, (sys.leviathanGagProgress ?? 0) + 1);
      abs.leviathanNerveStimulations = (abs.leviathanNerveStimulations ?? 0) + 1;
      sys.leviathanImmuneAlert = Math.min(100, (sys.leviathanImmuneAlert ?? 12) + 4);
      cb.refreshTags(actor);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'field',
        text: `NERVE-CLUSTER SABOTAGE (Gag Reflex ${sys.leviathanGagProgress}/${GAG_REFLEX_TARGET})! In ${locLabel(state, 'field')}, ${actor.name} drives sparks straight into a pulsing vagus-nerve bundle—sending a violent retching tremor up the Leviathan’s throat!`,
        involvedIds: [actor.id],
      });
    } else if (!state.finalEventOccurred) {
      const otherSectorRivals = living.filter(
        (r) =>
          r.location !== 'field' &&
          r.location !== 'lake' &&
          (!actor.teamId || r.teamId !== actor.teamId)
      );
      if (otherSectorRivals.length > 0) {
        const victim = pick(otherSectorRivals, rng);
        const curIdx = ORGAN_DEPTH_ORDER.indexOf(victim.location);
        const nextLoc = ORGAN_DEPTH_ORDER[Math.min(ORGAN_DEPTH_ORDER.length - 1, curIdx + 1)];
        const oldLoc = victim.location;
        victim.location = nextLoc;
        abs.leviathanNerveStimulations = (abs.leviathanNerveStimulations ?? 0) + 1;
        sys.leviathanImmuneAlert = Math.min(100, (sys.leviathanImmuneAlert ?? 12) + 4);
        cb.refreshTags(actor);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'field',
          text: `SYNAPSE REFLEX SABOTAGE! ${actor.name} jolts a glowing motor-nerve ridge in ${locLabel(state, 'field')}—triggering a localized peristalsis spasm in ${locLabel(state, oldLoc)} that shoves ${victim.name} straight into ${locLabel(state, nextLoc)}!`,
          involvedIds: [actor.id, victim.id],
        });
      }
    }
  }

  // 6d. Gastric Acid Abyss ('lake') — High-Risk Sunken Treasure vs Progressive Acid Burn & Gear Corrosion
  const lakeSurvivors = living.filter((t) => t.location === 'lake');
  for (const lt of lakeSurvivors) {
    if (!lt.alive) continue;
    const lbs = ensureBs(lt);
    if (hasAcidProtection(lt)) {
      if (rng() < 0.45) {
        const vaultRoll = rng();
        if (vaultRoll < 0.34 && getArmorTier(lt) < 3 && ARMORS['lev_mucus_cloak']) {
          lt.armorId = 'lev_mucus_cloak';
          logs.push({
            id: cb.makeEntryId(),
            category: 'supply',
            locationId: 'lake',
            text: `GASTRIC VAULT SALVAGE: Safely navigating ${locLabel(state, 'lake')}, ${lt.name} harvests tough alkaline membrane sacs to weave an Alkaline Mucus-Weave Cloak (Tier 3 acid & antibody shield)!`,
            involvedIds: [lt.id],
          });
        } else if (vaultRoll < 0.72 && getWeaponTier(lt) < 4) {
          const highWep = pick(['lev_bone_glaive', 'lev_nerve_whip', 'lev_harpoon_relic', 'lev_bile_sprayer'] as const, rng);
          if (WEAPONS[highWep]) {
            lt.weaponId = highWep;
            logs.push({
              id: cb.makeEntryId(),
              category: 'supply',
              locationId: 'lake',
              text: `GASTRIC VAULT SALVAGE: Poling across the bubbling lagoon in ${locLabel(state, 'lake')}, ${lt.name} hauls a pristine ${WEAPONS[highWep].name} from a half-submerged treasure hulk!`,
              involvedIds: [lt.id],
            });
          }
        } else if ((lbs.leviathanBlackPowderKegs ?? 0) < 2) {
          lbs.leviathanBlackPowderKegs = (lbs.leviathanBlackPowderKegs ?? 0) + 1;
          cb.refreshTags(lt);
          logs.push({
            id: cb.makeEntryId(),
            category: 'supply',
            locationId: 'lake',
            text: `GASTRIC VAULT SALVAGE: ${lt.name} hooks a tar-sealed Black-Powder Keg bobbing near a sunken galleon wreck in ${locLabel(state, 'lake')}!`,
            involvedIds: [lt.id],
          });
        }
      }
    } else {
      const highAcid = (sys.leviathanAcidLevel ?? 14) >= 68;
      if (rng() < (highAcid ? 0.80 : 0.56)) {
        const stacks = Math.min(3, (lbs.leviathanAcidBurnStacks ?? 0) + 1);
        lbs.leviathanAcidBurnStacks = stacks;
        cb.refreshTags(lt);
        if (stacks === 2 && lt.armorId && lt.armorId !== 'none' && getArmorTier(lt) <= 2) {
          const oldArm = ARMORS[lt.armorId]?.name ?? 'armor';
          lt.armorId = 'none';
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: 'lake',
            text: `ACID CORROSION (Burn 2/3): Lingering unprotected in ${locLabel(state, 'lake')}, boiling digestive fumes eat right through ${lt.name}’s ${oldArm}, dissolving it into smoking rags!`,
            involvedIds: [lt.id],
          });
        } else if (stacks >= 3 && (highAcid || rng() < 0.45)) {
          sys.leviathanTotalAcidKills = (sys.leviathanTotalAcidKills ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: 'lake',
            text: `DIGESTED IN THE GASTRIC ABYSS!! Exhausted by relentless Acid Burns without a raft or Alkaline Cloak, ${lt.name} loses their footing in ${locLabel(state, 'lake')} and vanishes beneath the sizzling emerald tide!`,
            involvedIds: [lt.id],
          });
          cb.killTribute(lt, 'the Leviathan’s Gastric Acid Abyss', null, logs);
        } else {
          if (stacks >= 2) cb.inflictWound(lt, 'gastric acid burn');
          logs.push({
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: 'lake',
            text: `GASTRIC ACID BURN (${stacks}/3): Without an Alkaline Cloak or Shipwreck Raft, corrosive splashes blister ${lt.name} across ${locLabel(state, 'lake')}!`,
            involvedIds: [lt.id],
          });
        }
      }
    }
  }

  // ==========================================================================
  // 7. NAMED ROAMING INTERNAL PARASITES (Abyssal Tapeworm Boss & Lamprey Brood)
  // ==========================================================================
  living = getLivingInBelly(state);
  if (parasitesOn && living.length > 0) {
    // 7a. Roaming Abyssal Tapeworm Leviathan-Parasite Mini-Boss
    if (sys.leviathanTapewormAlive) {
      sys.leviathanTapewormLocation = state.finalEventOccurred
        ? 'cornucopia'
        : pick(['forest', 'field'] as const, rng);
      const wormLoc = sys.leviathanTapewormLocation;
      const wormTargets = living.filter((t) => t.location === wormLoc);
      if (wormTargets.length > 0 && rng() < (bioWeather === 'feeding_frenzy' ? 0.72 : 0.48)) {
        const fighter = pick(wormTargets, rng);
        const power = getTributeFightPower(state, fighter) + rng() * 4.4;
        const wormThreat = 9.2 + (bioWeather === 'feeding_frenzy' ? 1.3 : 0);
        const diff = power - wormThreat;
        if (diff >= 1.2) {
          const dmg = Math.round(38 + Math.min(40, diff * 7.5) + rng() * 14);
          sys.leviathanTapewormHp = Math.max(0, (sys.leviathanTapewormHp ?? 155) - dmg);
          if (sys.leviathanTapewormHp <= 0) {
            sys.leviathanTapewormAlive = false;
            sys.leviathanTapewormSlayer = fighter.name;
            cb.giveFood(fighter, 6);
            let lootLabel = '6 lbs of rich parasite meat';
            if (getArmorTier(fighter) < 4 && ARMORS['lev_cartilage_plate']) {
              fighter.armorId = 'lev_cartilage_plate';
              lootLabel = 'Ivory Rib-Plate Carapace (Tier 4 armor) + 6 lbs meat';
            } else if (getWeaponTier(fighter) < 4 && WEAPONS['lev_bone_glaive']) {
              fighter.weaponId = 'lev_bone_glaive';
              lootLabel = 'Serrated Rib-Bone Glaive (Tier 4 weapon) + 6 lbs meat';
            }
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: wormLoc,
              text: `ABYSSAL TAPEWORM SLAIN!! ${fighter.name} severs the segmented spine of the colossal Abyssal Tapeworm Parasite in ${locLabel(state, wormLoc)}—harvesting ${lootLabel}!`,
              involvedIds: [fighter.id],
            });
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: wormLoc,
              text: `PARASITE BOSS CLASH! The armored Abyssal Tapeworm lunges out of a bone fissure in ${locLabel(state, wormLoc)}—${fighter.name} drives it back with a brutal strike (${sys.leviathanTapewormHp}/${sys.leviathanTapewormMaxHp} HP)!`,
              involvedIds: [fighter.id],
            });
          }
        } else if (diff >= -1.1) {
          cb.inflictWound(fighter, 'abyssal tapeworm hook-bite');
          logs.push({
            id: cb.makeEntryId(),
            category: 'wildlife',
            locationId: wormLoc,
            text: `ABYSSAL TAPEWORM AMBUSH! Hook-rimmed jaws erupt beneath ${fighter.name} in ${locLabel(state, wormLoc)}—tearing a ragged gash before ${fighter.name} scrambles clear!`,
            involvedIds: [fighter.id],
          });
        } else {
          sys.leviathanTapewormKills = (sys.leviathanTapewormKills ?? 0) + 1;
          sys.leviathanTotalParasiteKills = (sys.leviathanTotalParasiteKills ?? 0) + 1;
          logs.push({
            id: cb.makeEntryId(),
            category: 'wildlife',
            locationId: wormLoc,
            text: `ABYSSAL TAPEWORM DEVOURS PREY!! The colossal segmented parasite coils around ${fighter.name} in ${locLabel(state, wormLoc)} and drags them screaming down an intestinal burrow!`,
            involvedIds: [fighter.id],
          });
          cb.killTribute(fighter, 'the Colossal Abyssal Tapeworm Parasite', null, logs);
        }
      }
    }

    // 7b. Parasitic Lamprey Brood (patrols Galleon Reef & Gastric Abyss)
    living = getLivingInBelly(state);
    sys.leviathanLampreyLocation = state.finalEventOccurred
      ? 'cornucopia'
      : pick(['cornucopia', 'lake'] as const, rng);
    const lampLoc = sys.leviathanLampreyLocation;
    const lampTargets = living.filter((t) => t.location === lampLoc);
    if (lampTargets.length > 0 && rng() < (bioWeather === 'feeding_frenzy' ? 0.54 : 0.30)) {
      const prey = pick(lampTargets, rng);
      if (prey.str + getWeaponTier(prey) * 0.65 + rng() * 3.2 >= 5.6) {
        logs.push({
          id: cb.makeEntryId(),
          category: 'wildlife',
          locationId: lampLoc,
          text: `LAMPREY BROOD REPELLED: Pale suction-mouthed Lampreys drop from the ceiling onto ${prey.name} in ${locLabel(state, lampLoc)}, but they hack the slimy parasites loose without injury!`,
          involvedIds: [prey.id],
        });
      } else if (
        (prey.criticalInjuries.length >= 1 || (prey.biomeState?.leviathanAcidBurnStacks ?? 0) >= 2) &&
        rng() < 0.45
      ) {
        sys.leviathanTotalParasiteKills = (sys.leviathanTotalParasiteKills ?? 0) + 1;
        logs.push({
          id: cb.makeEntryId(),
          category: 'wildlife',
          locationId: lampLoc,
          text: `PARASITIC LAMPREY SWARM!! A writhing brood of toothed Abyssal Lampreys latches onto weakened ${prey.name} in ${locLabel(state, lampLoc)}, draining the last of their strength!`,
          involvedIds: [prey.id],
        });
        cb.killTribute(prey, 'a Parasitic Lamprey Brood', null, logs);
      } else {
        cb.inflictWound(prey, 'lamprey blood-drain bite');
        logs.push({
          id: cb.makeEntryId(),
          category: 'wildlife',
          locationId: lampLoc,
          text: `LAMPREY BROOD ATTACK! Clinging abyssal lampreys latch onto ${prey.name} in ${locLabel(state, lampLoc)}, inflicting nasty blood-drain bites before being pried free!`,
          involvedIds: [prey.id],
        });
      }
    }
  }

  // ==========================================================================
  // 8. ALTERNATE WIN — TRIGGER THE GAG REFLEX / BLOWHOLE EJECTION
  // ==========================================================================
  living = getLivingInBelly(state);
  const escapedCount = (sys.leviathanEscapedIds ?? []).length;
  const maxEscapesInActivated = Math.max(2, Math.round(state.tributeOrder.length * 0.14));
  const canStillEscape =
    escapeMode === 'first_ends_game' ||
    Boolean(state.config.requireEscapeToWin) ||
    escapedCount < maxEscapesInActivated;

  if (escapeMode !== 'off' && canStillEscape && living.length > 0 && !state.gameOver) {
    // In Require Escape to Win, stranded last survivors actively push toward the airway (Cathedral Ribcage)
    if (state.config.requireEscapeToWin && living.length <= 2 && !state.finalEventOccurred) {
      for (const stranded of living) {
        if (stranded.location === 'lake' || stranded.location === 'field') {
          stranded.location = 'forest';
          logs.push({
            id: cb.makeEntryId(),
            category: 'movement',
            locationId: 'forest',
            text: `DESPERATE ASCENT: Determined to escape the Leviathan, ${stranded.name} climbs upward toward the blowhole airway in ${locLabel(state, 'forest')}!`,
            involvedIds: [stranded.id],
          });
        }
      }
    }

    // 8a. Detonating Black-Powder Kegs / Whale-Bombs in Cathedral Ribcage or Galleon Reef throat!
    const throatBombers = living.filter(
      (t) =>
        (t.location === 'forest' || t.location === 'cornucopia') &&
        ((t.biomeState?.leviathanBlackPowderKegs ?? 0) > 0 || t.weaponId === 'lev_whale_bomb')
    );

    const blastOdds = state.config.requireEscapeToWin
      ? nextBody === 'surface_breach'
        ? 0.78
        : 0.52
      : nextBody === 'surface_breach'
      ? 0.56
      : (sys.leviathanGagProgress ?? 0) >= 2
      ? 0.34
      : 0.20;
    if (throatBombers.length > 0 && rng() < blastOdds) {
      const bomber = pick(throatBombers, rng);
      const bbs = ensureBs(bomber);
      const usedKeg = (bbs.leviathanBlackPowderKegs ?? 0) > 0;
      if (usedKeg) {
        bbs.leviathanBlackPowderKegs = Math.max(0, (bbs.leviathanBlackPowderKegs ?? 0) - 1);
      }
      cb.refreshTags(bomber);

      const gain = nextBody === 'surface_breach' && (usedKeg || state.config.requireEscapeToWin) ? 2 : 1;
      sys.leviathanGagProgress = Math.min(GAG_REFLEX_TARGET, (sys.leviathanGagProgress ?? 0) + gain);
      sys.leviathanImmuneAlert = Math.min(100, (sys.leviathanImmuneAlert ?? 12) + 7);

      if (sys.leviathanGagProgress >= GAG_REFLEX_TARGET && state.dayNumber >= 3) {
        const ended = triggerBlowholeEjection(
          state,
          bomber,
          `${bomber.name} ignites a salvaged Black-Powder ${usedKeg ? 'Keg' : 'Whale-Bomb'} right inside the ${locLabel(state, bomber.location)} airway${nextBody === 'surface_breach' ? ' at the exact peak of a Surface Breach' : ''}!`,
          logs,
          cb
        );
        if (ended) return;
      } else {
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: bomber.location,
          text: `GAG REFLEX BLAST (${sys.leviathanGagProgress}/${GAG_REFLEX_TARGET})! ${bomber.name} detonates a Black-Powder ${usedKeg ? 'Keg' : 'Whale-Bomb'} against the diaphragm in ${locLabel(state, bomber.location)}—making the Leviathan heave violently (+7% Immune Alert)!`,
          involvedIds: [bomber.id],
        });
      }
    } else if (
      (state.finalEventOccurred || (state.config.requireEscapeToWin && living.length <= 3)) &&
      (sys.leviathanGagProgress ?? 0) < GAG_REFLEX_TARGET &&
      rng() < (state.config.requireEscapeToWin ? 0.80 : 0.36)
    ) {
      // Late-game / Post-Final-Event gullet uvula sabotage on Galleon Reef / Ribcage so Require Escape never stalls!
      const reefSaboteurs = living.filter(
        (t) =>
          (t.location === 'cornucopia' || t.location === 'forest') &&
          (state.config.requireEscapeToWin || t.int >= 2 || t.str >= 2)
      );
      if (reefSaboteurs.length > 0) {
        const sab = pick(reefSaboteurs, rng);
        const sabGain =
          state.config.requireEscapeToWin && (nextBody === 'surface_breach' || sab.int >= 4) ? 2 : 1;
        sys.leviathanGagProgress = Math.min(GAG_REFLEX_TARGET, (sys.leviathanGagProgress ?? 0) + sabGain);
        if (sys.leviathanGagProgress >= GAG_REFLEX_TARGET && state.dayNumber >= 3) {
          const ended = triggerBlowholeEjection(
            state,
            sab,
            `Wedging a broken mast spar straight into the titan’s throat arches on ${locLabel(state, sab.location)}, ${sab.name} triggers the final convulsive heave!`,
            logs,
            cb
          );
          if (ended) return;
        } else {
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: sab.location,
            text: `GULLET SABOTAGE (Gag Reflex ${sys.leviathanGagProgress}/${GAG_REFLEX_TARGET})! Wedging a broken mast spar into the titan’s throat arches on ${locLabel(state, sab.location)}, ${sab.name} provokes a violent retching heave!`,
            involvedIds: [sab.id],
          });
        }
      }
    } else if ((sys.leviathanGagProgress ?? 0) >= GAG_REFLEX_TARGET && state.dayNumber >= 3) {
      const launchReady = living.filter((t) => t.location === 'forest' || t.location === 'cornucopia');
      const launchChance = state.config.requireEscapeToWin ? 0.92 : 0.60;
      if (launchReady.length > 0 && (nextBody === 'surface_breach' || rng() < launchChance)) {
        const sorted = [...launchReady].sort(
          (a, b) =>
            (b.biomeState?.leviathanNerveStimulations ?? 0) * 2 + b.int + b.dex -
            ((a.biomeState?.leviathanNerveStimulations ?? 0) * 2 + a.int + a.dex)
        );
        const escapee = sorted[0];
        const ended = triggerBlowholeEjection(
          state,
          escapee,
          `Overloaded nerve spasms reach critical mass in ${locLabel(state, escapee.location)} as ${escapee.name} braces atop a buoyant spar right beneath the blowhole sphincter!`,
          logs,
          cb
        );
        if (ended) return;
      }
    }
  }
}

export function getLivingLeviathanMapOverlay(state: EngineState): {
  bannerTitle: string;
  bannerDetail: string;
  entities: BiomeMapEntity[];
  sectorBadges: Record<LocationId, Array<{ label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }>>;
} {
  const sys = state.biomeSystemState ?? {};
  const alert = Math.round(sys.leviathanImmuneAlert ?? 12);
  const body = (sys.leviathanBodyState ?? 'cruising') as LeviathanBodyState;
  const bioW = (sys.leviathanBioWeather ?? 'calm') as LeviathanBioWeather;
  const acid = Math.round(sys.leviathanAcidLevel ?? 14);
  const gag = sys.leviathanGagProgress ?? 0;
  const escapedCount = (sys.leviathanEscapedIds ?? []).length;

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

  if (sys.macrophageLocation && (sys.leviathanMacrophageRespawn ?? 0) === 0) {
    entities.push({
      id: 'macrophage_swarm',
      name: 'Macrophage Swarm',
      location: sys.macrophageLocation,
      colorHex: '#E11D48',
      icon: 'flood',
      detail: `Alert ${alert}% · ${sys.leviathanMacrophageHp ?? 125}/${sys.leviathanMacrophageMaxHp ?? 125} HP`,
    });
  }

  if (sys.leviathanTapewormAlive && sys.leviathanTapewormLocation) {
    entities.push({
      id: 'abyssal_tapeworm',
      name: 'Abyssal Tapeworm',
      location: sys.leviathanTapewormLocation,
      colorHex: '#F97316',
      icon: 'beast',
      detail: `Parasite Boss · ${sys.leviathanTapewormHp ?? 155}/${sys.leviathanTapewormMaxHp ?? 155} HP`,
    });
  }

  if (sys.leviathanLampreyLocation && state.config.leviathanParasiteBossesEnabled !== false) {
    entities.push({
      id: 'lamprey_brood',
      name: 'Lamprey Brood',
      location: sys.leviathanLampreyLocation,
      colorHex: '#A855F7',
      icon: 'beast',
      detail: 'Blood Parasites',
    });
  }

  sectorBadges.cornucopia.push({ label: 'ACID-SAFE REEF', tone: 'info' });
  if (body === 'surface_breach') {
    sectorBadges.cornucopia.push({ label: 'FRESH FLOTSAM', tone: 'info' });
    sectorBadges.forest.push({ label: 'BLOWHOLE WINDOW', tone: 'magic' });
  }
  if (gag >= 2 && (state.config.leviathanEscapeMode ?? 'activated') !== 'off') {
    sectorBadges.forest.push({ label: `GAG REFLEX ${gag}/${GAG_REFLEX_TARGET}`, tone: 'magic' });
  }
  if (bioW === 'neural_surge') {
    sectorBadges.field.push({ label: 'NEURAL SURGE', tone: 'magic' });
  }
  if (acid >= 60 || body === 'deep_dive') {
    sectorBadges.lake.push({ label: `ACID SURGE ${acid}%`, tone: 'danger' });
  } else {
    sectorBadges.lake.push({ label: `ACID TIDE ${acid}%`, tone: 'warn' });
  }
  if (body === 'peristalsis') {
    sectorBadges.field.push({ label: 'PERISTALSIS WAVE', tone: 'warn' });
  }

  const escapeNote =
    (state.config.leviathanEscapeMode ?? 'activated') !== 'off'
      ? ` · Gag Reflex ${gag}/${GAG_REFLEX_TARGET}${escapedCount > 0 ? ` · Ejected: ${escapedCount}` : ''}`
      : '';

  const bannerTitle = `Leviathan: ${formatBodyStateLabel(body)} · Immune Alert ${alert}% · Acid ${acid}%`;
  const bannerDetail = `Bio-Weather: ${formatBioWeatherLabel(bioW)}${escapeNote} · Cleanse antibody marks with Alkaline Cloaks or Galleon Reef seawater.`;

  return { bannerTitle, bannerDetail, entities, sectorBadges };
}
