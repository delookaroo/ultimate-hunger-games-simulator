import type {
  BiomeMapOverlayState,
  EngineState,
  FnafCustomNightLevels,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';

export interface FnafCallbacks {
  kill: (victim: TributeState, cause: string, killerId: string | null) => void;
  injure: (
    victim: TributeState,
    kind: 'blunt' | 'claw_gash' | 'burn',
    makeText: (part: string) => string,
    loc?: LocationId,
    sourceLabel?: string
  ) => void;
  makeEntryId: () => string;
  rng?: () => number;
}

const ALL_LOCS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCS: LocationId[] = ['forest', 'field', 'lake'];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; refl: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', refl: 'himself' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', refl: 'herself' };
  return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves' };
}

function ensureFnafSys(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  if (sys.fnafPowerReserve === undefined) sys.fnafPowerReserve = 100;
  if (sys.fnafPowerOutage === undefined) sys.fnafPowerOutage = false;
  if (sys.fnafMusicBoxWind === undefined) sys.fnafMusicBoxWind = 100;
  if (sys.fnafDoorsLocked === undefined) sys.fnafDoorsLocked = false;
  if (sys.fnafFoxyAggro === undefined) sys.fnafFoxyAggro = 0;
  if (sys.fnafPuppetAwake === undefined) sys.fnafPuppetAwake = false;
  if (sys.fnafShiftCount === undefined) sys.fnafShiftCount = 0;
  if (sys.fnafSprinklerWetTurns === undefined) sys.fnafSprinklerWetTurns = 0;
  if (!sys.fnafAnimatronics) {
    sys.fnafAnimatronics = {
      freddy: 'cornucopia',
      bonnie: 'cornucopia',
      chica: 'lake',
      foxy: 'forest',
      puppet: 'lake',
    };
  }
  if (!sys.fnafAnimatronicKills) {
    sys.fnafAnimatronicKills = {
      freddy: 0,
      bonnie: 0,
      chica: 0,
      foxy: 0,
      puppet: 0,
      goldenFreddy: 0,
    };
  }
  return sys;
}

export type FnafBotKillKey = 'freddy' | 'bonnie' | 'chica' | 'foxy' | 'puppet' | 'goldenFreddy';

export function getFnafAiLevel(
  state: EngineState,
  key: keyof FnafCustomNightLevels
): number {
  const raw = state.config.fnafCustomNightLevels?.[key];
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 10;
  return Math.max(0, Math.min(20, Math.round(raw)));
}

/**
 * Classifies a death record's causeOfDeath string to the responsible FNAF animatronic.
 * Power Outage / Toreador ambushes count toward Freddy Fazbear, and Golden Freddy
 * is checked first so it is never misattributed to regular Freddy Fazbear.
 */
export function classifyFnafAnimatronicCause(causeOfDeath: string | undefined | null): FnafBotKillKey | null {
  const c = (causeOfDeath ?? '').trim();
  if (!c) return null;
  if (/golden[\s-]freddy|golden hallucination|"it's me"|it's me.*hallucination/i.test(c)) {
    return 'goldenFreddy';
  }
  if (/\b(?:the )?puppet\b|\bmarionette\b|music box/i.test(c)) {
    return 'puppet';
  }
  if (/\bfoxy\b|pirate['’]?s? cove/i.test(c)) {
    return 'foxy';
  }
  if (/\bbonnie\b/i.test(c)) {
    return 'bonnie';
  }
  if (/\bchica\b/i.test(c)) {
    return 'chica';
  }
  if (/(?<!golden\s)(?<!golden-)\bfreddy\b|power outage|0% power|toreador/i.test(c)) {
    return 'freddy';
  }
  return null;
}

function recordFnafAnimatronicKill(state: EngineState, bot: FnafBotKillKey): void {
  const sys = ensureFnafSys(state);
  if (!sys.fnafAnimatronicKills) {
    sys.fnafAnimatronicKills = { freddy: 0, bonnie: 0, chica: 0, foxy: 0, puppet: 0, goldenFreddy: 0 };
  }
  sys.fnafAnimatronicKills[bot] = (sys.fnafAnimatronicKills[bot] ?? 0) + 1;
}

/**
 * Resets FNAF pizzeria backup power to 100% and snaps animatronics to Day Mode
 * at the very start of Day 2+ BEFORE the start-of-phase Live Arena Map snapshot is captured.
 */
export function resetFnafForDayStart(state: EngineState, dayNumber: number): void {
  if (state.config.arenaThemeId !== 'fnaf_pizzeria') return;
  const sys = ensureFnafSys(state);
  if (dayNumber >= 2) {
    sys.fnafPowerReserve = 100;
    sys.fnafPowerOutage = false;
    sys.fnafDoorsLocked = false;
    sys.fnafDoorLockerId = null;
    sys.fnafPuppetAwake = false;
    const anims = sys.fnafAnimatronics!;
    anims.freddy = 'cornucopia';
    anims.bonnie = 'cornucopia';
    anims.chica = 'cornucopia';
    anims.foxy = 'forest';
    anims.puppet = 'lake';
  }
}

function ensureTbs(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function isWearingSpringlock(t: TributeState): boolean {
  return Boolean(t.biomeState?.fnafSpringlockSuit || t.armorId === 'fnaf_springlock_suit');
}

/**
 * Initialize Freddy's After-Hours Pizzeria state right before Bloodbath / Day 1.
 */
export function initFnafPizzeriaState(state: EngineState, rng: () => number = Math.random): void {
  const sys = ensureFnafSys(state);
  sys.fnafPowerReserve = 100;
  sys.fnafPowerOutage = false;
  sys.fnafMusicBoxWind = 100;
  sys.fnafDoorsLocked = false;
  sys.fnafDoorLockerId = null;
  sys.fnafFoxyAggro = 0;
  sys.fnafPuppetAwake = false;
  sys.fnafShiftCount = 0;
  sys.fnafSprinklerWetTurns = 0;
  sys.fnafAnimatronics = {
    freddy: 'cornucopia',
    bonnie: 'cornucopia',
    chica: 'lake',
    foxy: 'forest',
    puppet: 'lake',
  };
  sys.fnafAnimatronicKills = {
    freddy: 0,
    bonnie: 0,
    chica: 0,
    foxy: 0,
    puppet: 0,
    goldenFreddy: 0,
  };

  // Seed a few Security Flashlights across starting tributes
  const living = state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t?.alive);
  const shuffled = [...living].sort(() => rng() - 0.5);
  const flashSeed = Math.max(2, Math.min(5, Math.round(living.length * 0.16)));
  for (let i = 0; i < Math.min(flashSeed, shuffled.length); i++) {
    ensureTbs(shuffled[i]).fnafFlashlightCharges = 2;
  }
}

/**
 * Combat modifier hook for Freddy's After-Hours Pizzeria.
 * - Security Office CCTV intel grants +1.1 tactical awareness.
 * - Wearing a Springlock Suit grants +1.2 mechanical intimidation/armor leverage.
 * - Holding locked steel doors in Security Office grants +1.0 defensive edge.
 */
export function getFnafCombatModifier(t: TributeState, state: EngineState): number {
  if (state.config.arenaThemeId !== 'fnaf_pizzeria') return 0;
  let mod = 0;
  if ((t.biomeState?.fnafCameraIntelTurns ?? 0) > 0) mod += 1.1;
  if (isWearingSpringlock(t)) mod += 1.2;
  if (t.biomeState?.fnafDoorsLocked && t.location === 'field') mod += 1.0;
  return mod;
}

/**
 * Trigger Springlock Failure check when a Springlock Suit wearer takes a heavy blunt blow,
 * sprints hard, or gets drenched by fire sprinklers / water hazards.
 */
export function checkSpringlockFailure(
  state: EngineState,
  victim: TributeState,
  triggerReason: 'blunt_hit' | 'hard_sprint' | 'sprinkler_water',
  logs: LogEntry[],
  cb: FnafCallbacks
): boolean {
  if (state.config.arenaThemeId !== 'fnaf_pizzeria') return false;
  if (!victim.alive || !isWearingSpringlock(victim)) return false;
  const springlockRisk = state.config.fnafSpringlockRisk ?? 'standard';
  if (springlockRisk === 'safe') return false;
  const rng = cb.rng ?? Math.random;

  const baseFailOdds =
    triggerReason === 'sprinkler_water'
      ? 0.48
      : triggerReason === 'blunt_hit'
      ? 0.28
      : 0.18;
  const riskMult = springlockRisk === 'hair_trigger' ? 1.75 : 1.0;
  // High INT technicians maintain their springlocks slightly better
  const failOdds = Math.min(
    0.92,
    Math.max(0.08, (baseFailOdds - Math.max(0, victim.int) * 0.025) * riskMult)
  );
  if (rng() >= failOdds) return false;

  const tbs = ensureTbs(victim);
  tbs.fnafSpringlockSuit = false;
  if (victim.armorId === 'fnaf_springlock_suit') {
    victim.armorId = 'none';
  }
  const p = getPronouns(victim);
  const triggerPhrase =
    triggerReason === 'sprinkler_water'
      ? 'overhead sprinkler moisture seeps into the rusted mascot casing'
      : triggerReason === 'blunt_hit'
      ? 'a bone-jarring impact rattles the rusted mascot latches loose'
      : 'a frantic full-speed sprint jolts the rusted mascot latches loose';

  // 62% fatal crush (78% on hair_trigger), remainder brutal survivable critical wound
  const lethalOdds = springlockRisk === 'hair_trigger' ? 0.78 : 0.62;
  const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
  if (livingCount > 1 && rng() < lethalOdds) {
    logs.push({
      id: cb.makeEntryId(),
      category: 'hazard',
      locationId: victim.location,
      involvedIds: [victim.id],
      diedIds: [victim.id],
      text: `SPRINGLOCK FAILURE!! As ${triggerPhrase}, every rusted metal rib inside ${victim.name}'s salvaged Springlock Suit snaps violently shut at once—crushing ${p.obj} inside the grinning mascot shell!`,
    });
    cb.kill(victim, 'catastrophic Springlock Suit failure', null);
    return true;
  }

  cb.injure(
    victim,
    'blunt',
    (part) =>
      `SPRINGLOCK SNAP! As ${triggerPhrase}, the internal coils of ${victim.name}'s Springlock Suit violently clamp onto ${p.poss} ${part} before ${p.subj} tears the mangled costume plates off!`,
    victim.location
  );
  victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
  return true;
}

/**
 * Attempt a silent Ventilation Crawlspace escape during combat in fnaf_pizzeria.
 * Returns true if the tribute slips into the vents (relocating to another sector),
 * with a risk of a Mangle / Vent-Crawler ambush!
 */
export function tryFnafVentCombatEscape(
  state: EngineState,
  escapee: TributeState,
  attacker: TributeState,
  logs: LogEntry[],
  cb: FnafCallbacks
): boolean {
  if (state.config.arenaThemeId !== 'fnaf_pizzeria') return false;
  if (state.finalEventOccurred || state.inFinalePhase) return false;
  if (!escapee.alive || !attacker.alive) return false;
  const tbs = ensureTbs(escapee);
  if (tbs.fnafVentEscapeUsed) return false;
  const rng = cb.rng ?? Math.random;

  // Higher DEX or smaller frame / stealth favors vent escape; heavy Springlock suits cannot squeeze in!
  if (isWearingSpringlock(escapee)) return false;
  const escapeOdds = Math.min(0.32, 0.14 + Math.max(0, escapee.dex) * 0.04);
  if (rng() >= escapeOdds) return false;

  const theme = getArenaTheme(state.config.arenaThemeId);
  const destChoices = ALL_LOCS.filter((l) => l !== escapee.location);
  const dest = pick(destChoices, rng);
  const prevLoc = escapee.location;
  tbs.fnafVentEscapeUsed = true;
  escapee.location = dest;
  escapee.teleportedAwayThisAction = true;

  const p = getPronouns(escapee);
  // 28% chance of running into Mangle / Vent-Crawler inside the duct
  if (rng() < 0.28) {
    logs.push({
      id: cb.makeEntryId(),
      category: 'hazard',
      locationId: prevLoc,
      involvedIds: [escapee.id, attacker.id],
      text: `VENTILATION ESCAPE — MANGLE AMBUSH! ${escapee.name} kicks open a rusted wall grate to escape ${attacker.name}, crawling blindly toward ${theme.locationLabels[dest]}—only for a tangled, static-hissing Mangle endoskeleton to drop from the ceiling duct and slash ${p.obj} before ${p.subj} tumbles out the far vent!`,
    });
    cb.injure(
      escapee,
      'claw_gash',
      (part) =>
        `Tangled wires and jagged steel teeth rake across ${escapee.name}'s ${part} inside the cramped air duct before ${p.subj} drops safely into ${theme.locationLabels[dest]}!`,
      dest
    );
  } else {
    logs.push({
      id: cb.makeEntryId(),
      category: 'movement',
      locationId: prevLoc,
      involvedIds: [escapee.id, attacker.id],
      text: `VENTILATION CRAWLSPACE ESCAPE: Cornered by ${attacker.name}, ${escapee.name} wrenches open a tight metal air-duct grate and crawls silently through the ceiling vents, dropping cleanly into ${theme.locationLabels[dest]}!`,
    });
  }
  return true;
}

/**
 * Main per-phase simulation engine for Freddy's After-Hours Pizzeria.
 * Runs during Day (scavenging, 6:00 AM Shift Chime, Springlock salvage, Music Box winding,
 * dormant animatronic glitches) and Night (100% Power Reserve, Security Office CCTV/Doors,
 * Power-Outage Freddy Ambush, Roaming Freddy/Bonnie/Chica/Foxy/Puppet hunts, Vent crawls).
 */
export function runFnafPhaseTick(
  state: EngineState,
  isNight: boolean,
  logsByLoc: Record<LocationId, LogEntry[]>,
  outroLogs: LogEntry[],
  cb: FnafCallbacks
): void {
  if (state.config.arenaThemeId !== 'fnaf_pizzeria') return;
  if (state.gameOver) return;
  const rng = cb.rng ?? Math.random;
  const sys = ensureFnafSys(state);
  const anims = sys.fnafAnimatronics!;
  const theme = getArenaTheme(state.config.arenaThemeId);
  const locLabel = (loc: LocationId) => theme.locationLabels[loc];
  const pushLoc = (loc: LocationId, entry: LogEntry) => {
    (logsByLoc[loc] ?? outroLogs).push(entry);
  };

  const living = () =>
    state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t && t.alive);
  if (living().length <= 1) return;

  // Decrement transient turn counters
  if ((sys.fnafSprinklerWetTurns ?? 0) > 0) {
    sys.fnafSprinklerWetTurns = Math.max(0, (sys.fnafSprinklerWetTurns ?? 0) - 1);
  }
  for (const t of living()) {
    const tbs = ensureTbs(t);
    if ((tbs.fnafCameraIntelTurns ?? 0) > 0) {
      tbs.fnafCameraIntelTurns = Math.max(0, (tbs.fnafCameraIntelTurns ?? 0) - 1);
    }
    tbs.fnafDoorsLocked = false;
    // Allow vent escape again each new Day
    if (!isNight) {
      tbs.fnafVentEscapeUsed = false;
    }
  }

  // =========================================================================
  // DAYTIME PHASE: 6:00 AM SHIFT CHIME, DAY SCAVENGING, SPRINGLOCK SALVAGE & MUSIC BOX WIND
  // =========================================================================
  if (!isNight) {
    // 1. 6:00 AM Shift Chime after surviving a Night (Day 2+)
    if (state.dayNumber >= 2) {
      sys.fnafShiftCount = (sys.fnafShiftCount ?? 0) + 1;
      sys.fnafPowerReserve = 100;
      sys.fnafPowerOutage = false;
      sys.fnafDoorsLocked = false;
      sys.fnafDoorLockerId = null;
      sys.fnafFoxyAggro = Math.max(0, (sys.fnafFoxyAggro ?? 0) - 2);
      sys.fnafPuppetAwake = false;
      // Animatronics snap back to Day Mode positions
      anims.freddy = 'cornucopia';
      anims.bonnie = 'cornucopia';
      anims.chica = 'cornucopia';
      anims.foxy = 'forest';
      anims.puppet = 'lake';

      for (const t of living()) {
        const tbs = ensureTbs(t);
        tbs.fnafSurvivedNights = (tbs.fnafSurvivedNights ?? 0) + 1;
        if (t.insanityPoints > 0 && rng() < 0.55) {
          t.insanityPoints = Math.max(0, t.insanityPoints - 1);
        }
      }
      outroLogs.push({
        id: cb.makeEntryId(),
        category: 'system',
        text: `6:00 AM SHIFT CHIME! The joyful grandfather-clock bell rings over the pizzeria intercom—fluorescent dining-hall lights flicker back on as Freddy, Bonnie, Chica, and Foxy freeze rigid in Day Mode, restoring backup generators to 100% and easing the survivors' frayed nerves.`,
      });
    }

    const freddyAi = getFnafAiLevel(state, 'freddy');
    const bonnieAi = getFnafAiLevel(state, 'bonnie');
    const chicaAi = getFnafAiLevel(state, 'chica');
    const puppetAi = getFnafAiLevel(state, 'puppet');
    const livingDayCount = living().length;
    const dayRosterTier = livingDayCount >= 64 ? 4 : livingDayCount >= 44 ? 3 : livingDayCount >= 28 ? 2 : 1;

    const boxSpeed = state.config.fnafMusicBoxDrainSpeed ?? 'standard';
    const boxDrainMult = boxSpeed === 'forgiving' ? 0.65 : boxSpeed === 'relentless' ? 1.42 : 1.0;
    const boxWindDelta = boxSpeed === 'forgiving' ? 0.16 : boxSpeed === 'relentless' ? -0.14 : 0;

    // 2. Music Box gradually unwinds even during the Day (gentler at smaller tribute counts; paused if Puppet AI = 0)
    if (puppetAi > 0) {
      const smallCountDrainScale =
        livingDayCount <= 8 ? 0.55 : livingDayCount <= 14 ? 0.68 : livingDayCount <= 24 ? 0.80 : 1.0;
      const dayEscalation = state.dayNumber >= 3 ? (livingDayCount <= 24 ? 5 : 8) : 0;
      const dayBoxDrain = Math.round(
        (24 + dayEscalation) * (0.55 + puppetAi * 0.045) * smallCountDrainScale * boxDrainMult
      );
      sys.fnafMusicBoxWind = Math.max(0, (sys.fnafMusicBoxWind ?? 100) - dayBoxDrain);
    } else {
      sys.fnafMusicBoxWind = 100;
      sys.fnafPuppetAwake = false;
    }

    // 2b. Day 3+ Show Stage Servomotor Twitch ("Day-Mode Bite" malfunction if survivors linger near the stage)
    const activeStageBots: Array<{ label: string; key: 'freddy' | 'bonnie' | 'chica'; ai: number }> = [];
    if (freddyAi > 0) activeStageBots.push({ label: 'Freddy Fazbear', key: 'freddy', ai: freddyAi });
    if (bonnieAi > 0) activeStageBots.push({ label: 'Bonnie', key: 'bonnie', ai: bonnieAi });
    if (chicaAi > 0) activeStageBots.push({ label: 'Chica', key: 'chica', ai: chicaAi });

    const stageTributes = living().filter((t) => t.location === 'cornucopia' && !isWearingSpringlock(t));
    const avgStageAi =
      activeStageBots.length > 0
        ? activeStageBots.reduce((s, b) => s + b.ai, 0) / activeStageBots.length
        : 0;
    const stageMalfunctionOdds = Math.min(0.62, 0.28 * (0.45 + avgStageAi * 0.055) + (dayRosterTier - 1) * 0.05);
    if (state.dayNumber >= 3 && activeStageBots.length > 0 && stageTributes.length > 0 && living().length > 1 && rng() < stageMalfunctionOdds) {
      const victim = pick(stageTributes, rng);
      const stageBot = pick(activeStageBots, rng);
      const stageLethalOdds = Math.min(0.72, 0.36 + (stageBot.ai - 10) * 0.014 + (dayRosterTier - 1) * 0.04);
      if (living().length > 1 && rng() < stageLethalOdds) {
        pushLoc('cornucopia', {
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          involvedIds: [victim.id],
          diedIds: [victim.id],
          orangeEventIds: [victim.id],
          text: `DAY-MODE SERVO MALFUNCTION!! As ${victim.name} cuts too close to the silent Show Stage in ${locLabel('cornucopia')}, ${stageBot.label}'s jaws violently snap awake in a shower of sparks—clamping down in a lethal bite before the animatronic freezes upright again!`,
        });
        cb.kill(victim, `killed by a Day-Mode jaw malfunction from ${stageBot.label}`, null);
        if (!victim.alive) {
          recordFnafAnimatronicKill(state, stageBot.key);
        }
      } else {
        cb.injure(
          victim,
          'blunt',
          (part) =>
            `DAY-MODE SERVO TWITCH! While scavenging near the Show Stage in ${locLabel('cornucopia')}, ${stageBot.label}'s hydraulic arm violently jerks out of lockdown, slamming into ${victim.name}'s ${part} before freezing rigid!`,
          'cornucopia',
          `${stageBot.label} (Day-Mode Servo Twitch)`
        );
        if (!victim.alive) {
          recordFnafAnimatronicKill(state, stageBot.key);
        }
        victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
      }
    }

    // 3. Prize Corner Music Box winding by tributes in Lake (more forgiving & reliable at smaller tribute counts!)
    const prizeCornerTributes = living().filter((t) => t.location === 'lake');
    const dayWindThreshold = livingDayCount <= 24 ? 75 : 65;
    const dayWindChance = Math.min(
      0.95,
      Math.max(0.15, (livingDayCount <= 14 ? 0.72 : livingDayCount <= 24 ? 0.64 : 0.50) + boxWindDelta)
    );
    if (puppetAi > 0 && (sys.fnafMusicBoxWind ?? 100) < dayWindThreshold) {
      if (prizeCornerTributes.length > 0 && rng() < dayWindChance) {
        const winder = [...prizeCornerTributes].sort((a, b) => b.int - a.int)[0];
        const gain =
          livingDayCount <= 24
            ? 38 + Math.floor(rng() * 13)
            : 30 + Math.floor(rng() * 10);
        sys.fnafMusicBoxWind = Math.min(100, (sys.fnafMusicBoxWind ?? 0) + gain);
        sys.fnafPuppetAwake = false;
        pushLoc('lake', {
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: 'lake',
          involvedIds: [winder.id],
          text: `MUSIC BOX WOUND: Hearing the haunting lullaby slow down inside ${locLabel('lake')}, ${winder.name} cranks the striped Prize Corner Music Box up to ${sys.fnafMusicBoxWind}%, buying precious time before The Puppet escapes its gift box.`,
        });
      } else if (
        prizeCornerTributes.length === 0 &&
        livingDayCount <= 16 &&
        livingDayCount > 0 &&
        (sys.fnafMusicBoxWind ?? 100) <= 35 &&
        rng() < 0.38
      ) {
        // At small survivor counts, an alert tribute in another room can hear the music slowing and hurry to wind it
        const responder = [...living()].sort((a, b) => b.int - a.int)[0];
        const gain = 36 + Math.floor(rng() * 12);
        sys.fnafMusicBoxWind = Math.min(100, (sys.fnafMusicBoxWind ?? 0) + gain);
        sys.fnafPuppetAwake = false;
        pushLoc(responder.location, {
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: responder.location,
          involvedIds: [responder.id],
          text: `MUSIC BOX DASH: Hearing the Prize Corner lullaby falter down the empty hallway, ${responder.name} sprints to ${locLabel('lake')} and cranks the Music Box back up to ${sys.fnafMusicBoxWind}% before rushing back into cover!`,
        });
      }
    }

    // 4. Parts & Service Springlock Suit Maintenance / Shedding (wounded wearers can safely unlatch) & Salvage
    const woundedSpringlockWearer = living().find(
      (t) =>
        t.location === 'forest' &&
        isWearingSpringlock(t) &&
        (t.criticalInjuries.length > 0 || (sys.fnafSprinklerWetTurns ?? 0) > 0) &&
        t.int >= 2
    );
    if (woundedSpringlockWearer && rng() < 0.55) {
      const wTbs = ensureTbs(woundedSpringlockWearer);
      wTbs.fnafSpringlockSuit = false;
      if (woundedSpringlockWearer.armorId === 'fnaf_springlock_suit') {
        woundedSpringlockWearer.armorId = 'fnaf_endo_plate';
      }
      pushLoc('forest', {
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'forest',
        involvedIds: [woundedSpringlockWearer.id],
        text: `SPRINGLOCK MAINTENANCE: Sensing the rusted mascot latches weakening inside ${locLabel('forest')}, ${woundedSpringlockWearer.name} carefully uses a hand-crank to unlatch and shed the unstable Springlock Suit before it can snap—salvaging a bolted endoskeleton chestplate instead.`,
      });
    }

    const backstageTributes = living().filter(
      (t) => t.location === 'forest' && !isWearingSpringlock(t)
    );
    const currentSpringlockWearers = living().filter((t) => isWearingSpringlock(t)).length;
    if (backstageTributes.length > 0 && currentSpringlockWearers < 2 && rng() < 0.26) {
      const finder = pick(backstageTributes, rng);
      const tbs = ensureTbs(finder);
      tbs.fnafSpringlockSuit = true;
      finder.armorId = 'fnaf_springlock_suit';
      const p = getPronouns(finder);
      pushLoc('forest', {
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'forest',
        involvedIds: [finder.id],
        text: `SPRINGLOCK SUIT SALVAGED! Deep inside ${locLabel('forest')}, ${finder.name} cranks back the rusted internal springs of a dusty golden mascot suit and climbs inside—gaining heavy armored protection and disguising ${p.refl} from roaming animatronics (though a hard blow, frantic sprint, or sprinkler water could snap the springlocks shut!).`,
      });
    }

    // 5. Daytime Flashlight / Battery Scavenge in Security Office
    const officeDayTributes = living().filter(
      (t) => t.location === 'field' && (t.biomeState?.fnafFlashlightCharges ?? 0) < 2
    );
    if (officeDayTributes.length > 0 && rng() < 0.34) {
      const finder = pick(officeDayTributes, rng);
      const tbs = ensureTbs(finder);
      tbs.fnafFlashlightCharges = Math.min(3, (tbs.fnafFlashlightCharges ?? 0) + 2);
      pushLoc('field', {
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'field',
        involvedIds: [finder.id],
        text: `SECURITY DESK SALVAGE: ${finder.name} rummages through the cluttered guard desk in ${locLabel('field')}, pocketing fresh D-cell flashlight batteries (+2 strobe charges against Foxy & hallway prowlers).`,
      });
    }

    // 6. Daytime Ventilation Crawlspace Stealth Move (1 tribute/team sneaks silently to another room)
    const ventCandidates = living().filter((t) => !isWearingSpringlock(t) && t.dex >= 2);
    if (ventCandidates.length > 0 && rng() < 0.18) {
      const crawler = pick(ventCandidates, rng);
      const oldLoc = crawler.location;
      const newLoc = pick(ALL_LOCS.filter((l) => l !== oldLoc), rng);
      crawler.location = newLoc;
      pushLoc(oldLoc, {
        id: cb.makeEntryId(),
        category: 'movement',
        locationId: oldLoc,
        involvedIds: [crawler.id],
        text: `VENTILATION CRAWLSPACE: Slipping behind a loose maintenance panel, ${crawler.name} crawls silently through the overhead air ducts from ${locLabel(oldLoc)} into ${locLabel(newLoc)} without tripping hallway sensors.`,
      });
    }

    // 7. Occasional Daytime Glitch-Twitch (unsettling sanity strain, non-lethal warning)
    const stageWatchers = living().filter((t) => t.location === 'cornucopia');
    if (freddyAi > 0 && stageWatchers.length > 0 && rng() < 0.22) {
      const witness = pick(stageWatchers, rng);
      witness.insanityPoints = (witness.insanityPoints ?? 0) + 1;
      pushLoc('cornucopia', {
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: 'cornucopia',
        involvedIds: [witness.id],
        text: `DAY-MODE GLITCH: As ${witness.name} creeps past the silent Show Stage, Freddy Fazbear's head suddenly snaps 180 degrees with a grinding servo screech—empty black sockets locking straight onto ${witness.name} before freezing still again (+1 Insanity).`,
      });
    }

    return;
  }

  // =========================================================================
  // NIGHTTIME PHASE: MIDNIGHT SHIFT — POWER RESERVE, CCTV, DOORS & ANIMATRONIC HUNTS
  // =========================================================================
  sys.fnafPowerReserve = 100;
  sys.fnafPowerOutage = false;
  sys.fnafDoorsLocked = false;
  sys.fnafDoorLockerId = null;

  // Custom Night AI Threat Levels (0 = Off/Inactive, 10 = Standard, 20 = 20-Mode Nightmare)
  const freddyAi = getFnafAiLevel(state, 'freddy');
  const bonnieAi = getFnafAiLevel(state, 'bonnie');
  const chicaAi = getFnafAiLevel(state, 'chica');
  const foxyAi = getFnafAiLevel(state, 'foxy');
  const puppetAi = getFnafAiLevel(state, 'puppet');
  const goldenAi = getFnafAiLevel(state, 'goldenFreddy');

  // Scale animatronic multi-room sweep frequency with living tribute count so larger arenas stay deadly
  const livingCount = living().length;
  const rosterTier = livingCount >= 64 ? 4 : livingCount >= 44 ? 3 : livingCount >= 28 ? 2 : 1;

  // Base overnight building power drain (fluorescent buzz, fans, emergency lights)
  const isNight5Mode = state.dayNumber >= 4;
  let powerDrain = 14 + Math.floor(rng() * 9); // 14–22% base drain

  // Pre-roll roaming animatronic targets so smart CCTV operators can conserve power when halls are clear
  anims.bonnie = bonnieAi > 0 ? pick(['cornucopia', 'field', 'forest'], rng) : 'cornucopia';
  anims.chica = chicaAi > 0 ? pick(['cornucopia', 'lake', 'field'], rng) : 'cornucopia';

  // 1. Security Office Operations: CCTV Monitoring, Audio Lure & Smart Steel Blast Doors
  const officeOccupants = living().filter((t) => t.location === 'field');
  let cctvMonitoredTonight = false;
  if (officeOccupants.length > 0) {
    const operator = [...officeOccupants].sort((a, b) => b.int - a.int)[0];
    const opTbs = ensureTbs(operator);

    // CCTV Monitor Scan (drains 16–22% power, stalls Foxy by -1 instead of full wipe, gives +1.1 tactical intel!)
    if (operator.int >= 1 || rng() < 0.65) {
      cctvMonitoredTonight = true;
      const camDrain = 16 + Math.floor(rng() * 7);
      powerDrain += camDrain;
      if (foxyAi > 0) {
        sys.fnafFoxyAggro = Math.max(0, (sys.fnafFoxyAggro ?? 0) - 1);
      }
      opTbs.fnafCameraIntelTurns = 2;
      const officeAllies = officeOccupants.filter(
        (m) => m.id === operator.id || (operator.teamId && m.teamId === operator.teamId)
      );
      for (const ally of officeAllies) {
        ensureTbs(ally).fnafCameraIntelTurns = 2;
      }
      const camTarget = living().find(
        (t) => t.location !== 'field' && t.isCamouflaged
      );
      if (camTarget) camTarget.isCamouflaged = false;

      pushLoc('field', {
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'field',
        involvedIds: officeAllies.map((m) => m.id),
        text: `SECURITY CCTV MONITOR: ${operator.name} flips through the static-laced security cameras in ${locLabel('field')} (−${camDrain}% power), ${foxyAi > 0 ? "stalling Foxy behind Pirate's Cove curtain and " : ''}tracking corridor movement (+1.1 tactical intel${camTarget ? `; exposes camouflaged ${camTarget.name} on Cam 04` : ''}).`,
      });
    }

    // FNAF 3-Style Security Audio Lure: INT 2+ operator plays Balloon Boy audio to redirect an active animatronic toward rivals!
    const lureableBots: Array<'bonnie' | 'chica'> = [];
    if (bonnieAi > 0) lureableBots.push('bonnie');
    if (chicaAi > 0) lureableBots.push('chica');
    if (lureableBots.length > 0 && operator.int >= 2 && 100 - powerDrain > 28 && rng() < 0.30) {
      const rivalSectors = ALL_LOCS.filter(
        (loc) =>
          loc !== 'field' &&
          living().some(
            (t) =>
              t.location === loc &&
              t.id !== operator.id &&
              !(operator.teamId && t.teamId === operator.teamId)
          )
      );
      if (rivalSectors.length > 0) {
        const lureLoc = pick(rivalSectors, rng);
        const luredBot = pick(lureableBots, rng);
        anims[luredBot] = lureLoc;
        powerDrain += 8;
        const botLabel = luredBot === 'bonnie' ? 'Bonnie' : 'Chica';
        pushLoc('field', {
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: 'field',
          involvedIds: [operator.id],
          text: `SECURITY AUDIO LURE! Playing a crackling Balloon Boy "Hi! Hello!" clip over the intercom in ${locLabel(lureLoc)} (−8% power), ${operator.name} redirects ${botLabel} straight toward rival tributes hiding there!`,
        });
      }
    }

    // Steel Security Blast Doors (30–40% drain; high-INT operators with CCTV conserve power if halls are clear!)
    const hallThreatened =
      (bonnieAi > 0 && anims.bonnie === 'field') ||
      (chicaAi > 0 && anims.chica === 'field') ||
      (foxyAi > 0 && (sys.fnafFoxyAggro ?? 0) >= 2);
    const smartConserve = cctvMonitoredTonight && operator.int >= 3 && !hallThreatened;
    const wantsDoorsLocked = smartConserve
      ? rng() < 0.14
      : hallThreatened
      ? rng() < 0.72
      : operator.courage === 'cowardly' ||
        officeOccupants.some((t) => t.criticalInjuries.length > 0) ||
        rng() < 0.36;
    if (wantsDoorsLocked) {
      const doorDrain = 30 + Math.floor(rng() * 11);
      powerDrain += doorDrain;
      sys.fnafDoorsLocked = true;
      sys.fnafDoorLockerId = operator.id;
      for (const occ of officeOccupants) {
        ensureTbs(occ).fnafDoorsLocked = true;
      }
      pushLoc('field', {
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'field',
        involvedIds: officeOccupants.map((m) => m.id),
        text: `SECURITY DOORS SLAMMED SHUT: Hearing heavy metallic footsteps in the West Hall, ${operator.name} slams the red door buttons in ${locLabel('field')} (−${doorDrain}% power), sealing the steel blast doors against corridor prowlers!`,
      });
    }
  }

  // Late-shift power strain (Night 4+ "Night 5 / 20-20-20 Mode" pushes generators harder)
  if (state.dayNumber >= 3) {
    powerDrain += Math.min(24, (state.dayNumber - 2) * 7);
  }
  const powerGen = state.config.fnafPowerGenerosity ?? 'standard';
  const powerDrainMult =
    powerGen === 'tight' ? 1.28 : powerGen === 'backup_generator' ? 0.64 : 1.0;
  powerDrain = Math.round(powerDrain * powerDrainMult);
  sys.fnafPowerReserve = Math.max(0, 100 - powerDrain);

  // 2. Relocate Freddy & Foxy for Midnight Shift (scaled by Custom Night AI)
  anims.freddy =
    freddyAi <= 0
      ? 'cornucopia'
      : sys.fnafPowerReserve <= 25
      ? 'field'
      : pick(['cornucopia', 'forest', 'field', 'lake'], rng);

  if (foxyAi <= 0) {
    sys.fnafFoxyAggro = 0;
    anims.foxy = 'forest';
  } else {
    const foxyCreepBoost = foxyAi >= 15 ? 2 : foxyAi >= 8 ? 1 : rng() < 0.55 ? 1 : 0;
    if (!cctvMonitoredTonight) {
      sys.fnafFoxyAggro = Math.min(3, (sys.fnafFoxyAggro ?? 0) + foxyCreepBoost + (isNight5Mode || rng() < 0.45 ? 1 : 0));
    } else if (foxyAi >= 6 || isNight5Mode) {
      // Even while cameras are checked, Foxy creeps out of Pirate's Cove as AI scales up
      const camCreepOdds = Math.min(0.92, (isNight5Mode ? 0.25 : 0) + Math.max(0, foxyAi - 4) * 0.055);
      if (rng() < camCreepOdds) {
        sys.fnafFoxyAggro = Math.min(3, (sys.fnafFoxyAggro ?? 0) + (foxyAi >= 18 ? 2 : 1));
      }
    }
    anims.foxy = (sys.fnafFoxyAggro ?? 0) >= 2 ? pick(['field', 'cornucopia', 'lake'], rng) : 'forest';
  }

  // 3. Prize Corner Music Box Unwinding & The Puppet Awakening (more forgiving at smaller tribute counts; disabled at AI 0)
  if (puppetAi <= 0) {
    sys.fnafMusicBoxWind = 100;
    sys.fnafPuppetAwake = false;
    anims.puppet = 'lake';
  } else {
    const nightBoxSpeed = state.config.fnafMusicBoxDrainSpeed ?? 'standard';
    const nightBoxDrainMult =
      nightBoxSpeed === 'forgiving' ? 0.65 : nightBoxSpeed === 'relentless' ? 1.42 : 1.0;
    const nightBoxWindDelta =
      nightBoxSpeed === 'forgiving' ? 0.16 : nightBoxSpeed === 'relentless' ? -0.14 : 0;
    const livingNightCount = living().length;
    const smallCountNightScale =
      livingNightCount <= 8 ? 0.55 : livingNightCount <= 14 ? 0.68 : livingNightCount <= 24 ? 0.80 : 1.0;
    const nightDayEscalation =
      state.dayNumber >= 3 ? (state.dayNumber - 2) * (livingNightCount <= 24 ? 4 : 7) : 0;
    const rawNightBoxDrain = 28 + Math.floor(rng() * 16) + nightDayEscalation;
    const nightBoxDrain = Math.round(
      rawNightBoxDrain * (0.48 + puppetAi * 0.052) * smallCountNightScale * nightBoxDrainMult
    );
    sys.fnafMusicBoxWind = Math.max(0, (sys.fnafMusicBoxWind ?? 100) - nightBoxDrain);
    const prizeNightTributes = living().filter((t) => t.location === 'lake');
    const nightWindThreshold = livingNightCount <= 24 ? 48 : 35;
    const nightWindChance = Math.min(
      0.92,
      Math.max(
        0.12,
        (livingNightCount <= 14 ? 0.62 : livingNightCount <= 24 ? 0.52 : 0.38) + nightBoxWindDelta
      )
    );
    if (
      prizeNightTributes.length > 0 &&
      sys.fnafMusicBoxWind > 0 &&
      sys.fnafMusicBoxWind <= nightWindThreshold &&
      rng() < nightWindChance
    ) {
      const winder = pick(prizeNightTributes, rng);
      const gain =
        livingNightCount <= 24
          ? 34 + Math.floor(rng() * 12)
          : 28 + Math.floor(rng() * 10);
      sys.fnafMusicBoxWind = Math.min(100, sys.fnafMusicBoxWind + gain);
      sys.fnafPuppetAwake = false;
      pushLoc('lake', {
        id: cb.makeEntryId(),
        category: 'supply',
        locationId: 'lake',
        involvedIds: [winder.id],
        text: `MIDNIGHT MUSIC BOX WIND: ${winder.name} desperately cranks the Prize Corner Music Box in the flickering neon dark (wound to ${sys.fnafMusicBoxWind}%), barely holding The Puppet back inside its rattling gift box.`,
      });
    }
    if (sys.fnafMusicBoxWind <= 0) {
      sys.fnafPuppetAwake = true;
      const huntTarget = pick(living(), rng);
      anims.puppet = huntTarget.location;
    } else {
      anims.puppet = 'lake';
    }
  }

  // 3b. GOLDEN FREDDY ("IT'S ME") APPARITION (scaled by Golden Freddy AI & roster tier; disabled at AI 0)
  if (goldenAi > 0 && living().length > 1) {
    const goldenAppearOdds = Math.min(0.78, 0.02 + goldenAi * 0.016 + (rosterTier - 1) * 0.04);
    const goldenSweeps = Math.min(
      3,
      Math.max(1, Math.ceil(rosterTier * 0.75) + (goldenAi >= 17 ? 1 : 0) - (goldenAi <= 4 ? 1 : 0))
    );
    const goldenHitIds = new Set<string>();
    for (let g = 0; g < goldenSweeps; g++) {
      if (living().length <= 1) break;
      const sweepOdds = g === 0 ? goldenAppearOdds : goldenAppearOdds * 0.72;
      if (rng() >= sweepOdds) continue;
      let goldenCandidates = living().filter(
        (t) =>
          !goldenHitIds.has(t.id) &&
          (goldenAi >= 15 || rosterTier >= 3 || t.location === 'field' || t.location === 'cornucopia')
      );
      if (goldenCandidates.length === 0) {
        goldenCandidates = living().filter((t) => !goldenHitIds.has(t.id));
      }
      if (goldenCandidates.length === 0) break;
      const target = pick(goldenCandidates, rng);
      goldenHitIds.add(target.id);
      const p = getPronouns(target);
      target.insanityPoints = (target.insanityPoints ?? 0) + 2;
      const intThreshold = goldenAi >= 15 ? 4 : 3;
      const goldenLethalOdds = Math.min(0.86, Math.max(0.20, 0.34 + goldenAi * 0.021 + (rosterTier - 1) * 0.04));
      if (living().length > 1 && target.int < intThreshold && rng() < goldenLethalOdds) {
        pushLoc(target.location, {
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: target.location,
          involvedIds: [target.id],
          diedIds: [target.id],
          orangeEventIds: [target.id],
          text: `IT'S ME — GOLDEN FREDDY APPARITION!! Every monitor flashes "IT'S ME" in strobing static as a lifeless, empty-eyed golden bear slumps suddenly inside ${locLabel(target.location)}! Frozen in terror, ${target.name} cannot tear ${p.poss} eyes away before a deafening screech shatters ${p.poss} mind!`,
        });
        cb.kill(target, 'overwhelmed by the Golden Freddy "IT\'S ME" hallucination', null);
        if (!target.alive) recordFnafAnimatronicKill(state, 'goldenFreddy');
      } else {
        pushLoc(target.location, {
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          involvedIds: [target.id],
          text: `IT'S ME — GOLDEN FREDDY! Static floods ${locLabel(target.location)} with flashing "IT'S ME" distortions as a slumped golden bear materializes inches from ${target.name}—${target.name} violently snaps ${p.poss} monitor up and averts ${p.poss} gaze just as the apparition vanishes (+2 Insanity)!`,
        });
      }
    }
  }

  // =========================================================================
  // 4. POWER OUTAGE (0%): FREDDY'S TOREADOR AMBUSH! (Multi-target sweep at high roster / AI; no Freddy ambush if Freddy AI = 0)
  // =========================================================================
  const hadPowerOutage = sys.fnafPowerReserve <= 0;
  if (hadPowerOutage && living().length > 1) {
    sys.fnafPowerOutage = true;
    sys.fnafDoorsLocked = false;
    for (const t of living()) ensureTbs(t).fnafDoorsLocked = false;

    if (freddyAi <= 0) {
      pushLoc('field', {
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: 'field',
        involvedIds: officeOccupants.map((t) => t.id),
        text: `0% POWER OUTAGE! The backup generator flatlines and the steel blast doors hiss open into total darkness—yet the Show Stage remains eerily silent with Freddy Fazbear powered down for the night.`,
      });
    } else {
      anims.freddy = officeOccupants.length > 0 ? 'field' : pick(ALL_LOCS, rng);
      const outageSweeps = Math.min(
        3,
        Math.max(1, rosterTier + (freddyAi >= 16 ? 1 : 0) - (freddyAi <= 4 ? 1 : 0))
      );
      const outageHitIds = new Set<string>();
      const outageLethalOdds = Math.min(0.92, Math.max(0.32, 0.72 + (freddyAi - 10) * 0.018 + (rosterTier - 1) * 0.04));
      for (let s = 0; s < outageSweeps; s++) {
        if (living().length <= 1) break;
        if (s > 0 && rng() >= Math.min(0.90, 0.56 + freddyAi * 0.018)) continue;
        const outageTargets = living().filter((t) => !outageHitIds.has(t.id) && t.location === anims.freddy);
        const fallbackTargets = living().filter((t) => !outageHitIds.has(t.id));
        const pool = outageTargets.length > 0 ? outageTargets : fallbackTargets;
        if (pool.length === 0) break;
        const victim = pick(pool, rng);
        outageHitIds.add(victim.id);
        anims.freddy = victim.location;

        if (isWearingSpringlock(victim)) {
          pushLoc(victim.location, {
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: victim.location,
            involvedIds: [victim.id],
            text: `0% POWER OUTAGE! The steel blast doors hiss open and the entire pizzeria plunges into pitch darkness—Freddy's glowing cyan eyes flicker in the doorway to the tinny chime of the Toreador March, but Freddy's facial scanner mistakes ${victim.name}'s Springlock Mascot Suit for a fellow animatronic and shuffles past!`,
          });
        } else if (living().length > 1 && rng() < outageLethalOdds) {
          pushLoc(victim.location, {
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: victim.location,
            involvedIds: [victim.id],
            diedIds: [victim.id],
            orangeEventIds: [victim.id],
            text: `0% POWER OUTAGE — FREDDY'S TOREADOR AMBUSH!! The backup generator flatlines and the steel doors retract into the ceiling! As the eerie music-box chime of the Toreador March echoes through pitch-black ${locLabel(victim.location)}, Freddy Fazbear's glowing eyes flare in the dark—lunging out of the static and stuffing ${victim.name} inside a spare endoskeleton suit!`,
          });
          cb.kill(victim, 'stuffed into an animatronic suit during a 0% Power Outage by Freddy Fazbear', null);
          if (!victim.alive) recordFnafAnimatronicKill(state, 'freddy');
        } else {
          cb.injure(
            victim,
            'blunt',
            (part) =>
              `0% POWER OUTAGE — FREDDY AMBUSH! As the generator dies and the Toreador March chimes across pitch-black ${locLabel(victim.location)}, Freddy Fazbear lunges out of the shadows, slamming ${victim.name}'s ${part} against the steel desk before ${victim.name} dives through the doorway!`,
            victim.location,
            'Freddy Fazbear (0% Power Outage)'
          );
          if (!victim.alive) recordFnafAnimatronicKill(state, 'freddy');
          victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
        }
      }
      if (living().length <= 1) return;
    }
  }

  // =========================================================================
  // 5. THE PUPPET HUNT (WHEN MUSIC BOX UNWINDS — IGNORES STEEL DOORS! Multi-target sweep at high roster / AI)
  // =========================================================================
  if (puppetAi > 0 && sys.fnafPuppetAwake && living().length > 1) {
    const puppetLivingCount = living().length;
    const puppetSweeps = Math.min(
      3,
      Math.max(1, Math.ceil(rosterTier * 0.75) + (puppetAi >= 16 ? 1 : 0) - (puppetAi <= 4 ? 1 : 0))
    );
    const smallCountLethalRelief =
      puppetLivingCount <= 12 ? 0.18 : puppetLivingCount <= 24 ? 0.10 : 0;
    const puppetLethalOdds = Math.min(
      0.92,
      Math.max(0.22, 0.70 + (puppetAi - 10) * 0.018 + (rosterTier - 1) * 0.04 - smallCountLethalRelief)
    );
    const puppetHitIds = new Set<string>();
    for (let s = 0; s < puppetSweeps; s++) {
      if (living().length <= 1) break;
      if (s > 0 && rng() >= Math.min(0.88, 0.54 + puppetAi * 0.018)) continue;
      const puppetCandidates = living().filter((t) => !puppetHitIds.has(t.id) && t.location === anims.puppet);
      const fallbackTargets = living().filter((t) => !puppetHitIds.has(t.id));
      const pool = puppetCandidates.length > 0 ? puppetCandidates : fallbackTargets;
      if (pool.length === 0) break;
      const victim = pick(pool, rng);
      puppetHitIds.add(victim.id);
      anims.puppet = victim.location;
      const bypassedDoorNote =
        victim.location === 'field' && sys.fnafDoorsLocked
          ? '—gliding silently straight through the ceiling hatch past the locked steel Security Doors!'
          : '—floating soundlessly out of the dark Prize Corner corridor!';

      if (living().length > 1 && rng() < puppetLethalOdds) {
        pushLoc(victim.location, {
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: victim.location,
          involvedIds: [victim.id],
          diedIds: [victim.id],
          orangeEventIds: [victim.id],
          text: `MUSIC BOX EMPTY — THE PUPPET AWAKENS!! Pop Goes the Weasel shrieks from the intercom as the lanky, tear-streaked Marionette descends upon ${locLabel(victim.location)} ${bypassedDoorNote} Springlock disguises and locked doors fail as The Puppet claims ${victim.name} in the dark!`,
        });
        cb.kill(victim, 'claimed by The Puppet after the Prize Corner Music Box unwound', null);
        if (!victim.alive) recordFnafAnimatronicKill(state, 'puppet');
      } else {
        cb.injure(
          victim,
          'claw_gash',
          (part) =>
            `THE PUPPET STRIKES! With the Music Box silent, the lanky Marionette sweeps through ${locLabel(victim.location)} ${bypassedDoorNote} Its razor-thin porcelain fingers slash ${victim.name}'s ${part} before ${victim.name} scrambles away!`,
          victim.location,
          'The Puppet'
        );
        if (!victim.alive) recordFnafAnimatronicKill(state, 'puppet');
        victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
      }
    }
    // Reset music box partially after a Puppet strike (more generous breathing room at smaller tribute counts)
    sys.fnafMusicBoxWind =
      puppetLivingCount <= 24
        ? puppetAi >= 17
          ? 48
          : 76
        : puppetAi >= 17
          ? 32
          : 58;
    sys.fnafPuppetAwake = false;
  }

  // =========================================================================
  // 6. FOXY'S PIRATE COVE CORRIDOR SPRINT (Scaled by Foxy AI & high tribute counts; disabled at AI 0)
  // =========================================================================
  const foxySprintTriggerOdds = Math.min(0.96, 0.45 + foxyAi * 0.036);
  if (foxyAi > 0 && (sys.fnafFoxyAggro ?? 0) >= 2 && living().length > 1 && rng() < foxySprintTriggerOdds) {
    const foxySweeps = Math.min(
      4,
      Math.max(1, rosterTier + (foxyAi >= 16 ? 1 : 0) - (foxyAi <= 4 ? 1 : 0))
    );
    const foxyLethalOdds = Math.min(
      0.92,
      Math.max(0.28, (isNight5Mode ? 0.74 : 0.64) + (foxyAi - 10) * 0.017 + (rosterTier - 1) * 0.04)
    );
    const foxyHitIds = new Set<string>();
    let foxyBlockedByDoor = false;
    for (let s = 0; s < foxySweeps; s++) {
      if (living().length <= 1 || foxyBlockedByDoor) break;
      if (s > 0 && rng() >= Math.min(0.88, 0.50 + foxyAi * 0.02)) continue;
      let foxyTargets = living().filter((t) => !foxyHitIds.has(t.id) && t.location === anims.foxy);
      if (foxyTargets.length === 0 && rng() < 0.78) {
        const available = living().filter((t) => !foxyHitIds.has(t.id));
        if (available.length > 0) {
          const redirected = pick(available, rng);
          anims.foxy = redirected.location;
          foxyTargets = living().filter((t) => !foxyHitIds.has(t.id) && t.location === anims.foxy);
        }
      }
      if (foxyTargets.length === 0) continue;
      const target = pick(foxyTargets, rng);
      foxyHitIds.add(target.id);
      const tbs = ensureTbs(target);
      if (target.location === 'field' && sys.fnafDoorsLocked) {
        const bangDrain = 14;
        sys.fnafPowerReserve = Math.max(0, (sys.fnafPowerReserve ?? 50) - bangDrain);
        foxyBlockedByDoor = true;
        pushLoc('field', {
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: 'field',
          involvedIds: [target.id],
          text: `FOXY CORRIDOR SPRINT BLOCKED! Heavy metallic sprinting echoes down the West Hall—Foxy slams full-force into the locked steel Security Door in ${locLabel('field')} (−${bangDrain}% power) before screeching back toward Pirate's Cove!`,
        });
      } else if ((tbs.fnafFlashlightCharges ?? 0) > 0 && rng() < Math.max(0.45, 0.74 - (foxyAi - 10) * 0.015)) {
        tbs.fnafFlashlightCharges = (tbs.fnafFlashlightCharges ?? 1) - 1;
        pushLoc(target.location, {
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          involvedIds: [target.id],
          text: `FLASHLIGHT STROBE REBOOT! Foxy charges full-speed down ${locLabel(target.location)} with hook raised, but ${target.name} blasts ${getPronouns(target).poss} Security Flashlight strobe straight into Foxy's optical sensors—glitching the fox back into the shadows!`,
        });
      } else if (isWearingSpringlock(target)) {
        const snapped = checkSpringlockFailure(state, target, 'hard_sprint', logsByLoc[target.location] ?? outroLogs, cb);
        if (!snapped) {
          pushLoc(target.location, {
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: target.location,
            involvedIds: [target.id],
            text: `PIRATE'S COVE SPRINT: Foxy rockets through ${locLabel(target.location)}, skidding past ${target.name}'s heavy Springlock Mascot Suit in a shower of sparks as ${target.name} dives behind an arcade cabinet!`,
          });
        }
      } else if (living().length > 1 && rng() < foxyLethalOdds) {
        pushLoc(target.location, {
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: target.location,
          involvedIds: [target.id],
          diedIds: [target.id],
          orangeEventIds: [target.id],
          text: `FOXY'S PIRATE COVE SPRINT!! Left unmonitored on the cameras, Foxy bolts down ${locLabel(target.location)} at terrifying speed—catching ${target.name} flat-footed with a lethal steel-hook lunge!`,
        });
        cb.kill(target, "mauled during Foxy's Pirate Cove corridor sprint", null);
        if (!target.alive) recordFnafAnimatronicKill(state, 'foxy');
      } else {
        cb.injure(
          target,
          'claw_gash',
          (part) =>
            `FOXY CORRIDOR AMBUSH! Unchecked on CCTV, Foxy sprints through ${locLabel(target.location)}, raking ${getPronouns(target).poss} steel hook across ${target.name}'s ${part} before retreating into the dark!`,
          target.location,
          'Foxy'
        );
        if (!target.alive) recordFnafAnimatronicKill(state, 'foxy');
      }
    }
    sys.fnafFoxyAggro = foxyAi >= 17 ? 1 : 0;
  }

  // =========================================================================
  // 7. BONNIE, CHICA & FREDDY NIGHT PATROL PROWLS (Multi-sweep scaling for large rosters & Custom Night AI)
  // =========================================================================
  const patrolRoster: Array<{
    key: 'freddy' | 'bonnie' | 'chica';
    name: string;
    loc: LocationId;
    ai: number;
    flavor: string;
    lethalBonus?: number;
  }> = [];
  if (bonnieAi > 0) {
    patrolRoster.push({
      key: 'bonnie',
      name: 'Bonnie',
      loc: anims.bonnie,
      ai: bonnieAi,
      flavor: 'the indigo rabbit animatronic stalks silently out of the flickering corridor',
    });
  }
  if (chicaAi > 0) {
    patrolRoster.push({
      key: 'chica',
      name: 'Chica',
      loc: anims.chica,
      ai: chicaAi,
      flavor: 'the clattering yellow chicken animatronic bursts from the dark kitchen doorway',
    });
  }
  // Freddy stalks from Night 2 onward—or even Night 1 on high Freddy AI (14+) or large rosters (32+ tributes)
  if (freddyAi > 0 && !hadPowerOutage && (state.dayNumber >= 2 || freddyAi >= 14 || livingCount >= 32)) {
    patrolRoster.push({
      key: 'freddy',
      name: 'Freddy Fazbear',
      loc: anims.freddy,
      ai: freddyAi,
      flavor: 'Freddy Fazbear laughs softly from the pitch-black shadows before lunging forward',
      lethalBonus: 0.10,
    });
  }

  const basePatrolChance = hadPowerOutage ? 0.78 : isNight5Mode ? 0.82 : 0.64;
  for (const bot of patrolRoster) {
    if (living().length <= 1) break;
    const botPatrolChance = Math.min(0.96, basePatrolChance * (0.38 + bot.ai * 0.062));
    const sweeps = Math.min(
      4,
      Math.max(1, rosterTier + (bot.ai >= 16 ? 1 : 0) - (bot.ai <= 4 ? 1 : 0))
    );
    const botHitIds = new Set<string>();
    let botLoc = bot.loc;

    for (let sweepIdx = 0; sweepIdx < sweeps; sweepIdx++) {
      if (living().length <= 1) break;
      const sweepChance = sweepIdx === 0 ? botPatrolChance : Math.min(0.92, botPatrolChance * 0.82);
      if (rng() >= sweepChance) continue;

      if (sweepIdx > 0 && rng() < 0.55) {
        // Patrol moves across rooms during multi-sweep hunts in crowded pizzerias
        const otherOccupied = ALL_LOCS.filter((loc) =>
          living().some((t) => !botHitIds.has(t.id) && t.location === loc)
        );
        if (otherOccupied.length > 0) {
          botLoc = pick(otherOccupied, rng);
        }
      }

      let targets = living().filter((t) => !botHitIds.has(t.id) && t.location === botLoc);
      // Sound-tracking sensors draw animatronics toward occupied rooms when their initial sector is empty
      if (targets.length === 0 && rng() < Math.min(0.92, 0.58 + bot.ai * 0.016)) {
        const remaining = living().filter((t) => !botHitIds.has(t.id));
        if (remaining.length > 0) {
          const tracked = pick(remaining, rng);
          botLoc = tracked.location;
          targets = living().filter((t) => !botHitIds.has(t.id) && t.location === botLoc);
        }
      }
      if (targets.length === 0) continue;
      const target = pick(targets, rng);
      botHitIds.add(target.id);
      anims[bot.key] = botLoc;

      if (botLoc === 'field' && sys.fnafDoorsLocked) {
        if (sweepIdx === 0) {
          pushLoc('field', {
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: 'field',
            involvedIds: [target.id],
            text: `WINDOW STARE: ${bot.name}'s shadowy silhouette presses against the reinforced Security Office glass in ${locLabel('field')}, rattling the locked steel door before drifting back down the hallway.`,
          });
        }
        continue;
      }

      if (isWearingSpringlock(target)) {
        const snapped = rng() < 0.26
          ? checkSpringlockFailure(state, target, 'hard_sprint', logsByLoc[botLoc] ?? outroLogs, cb)
          : false;
        if (!snapped) {
          pushLoc(botLoc, {
            id: cb.makeEntryId(),
            category: 'hazard',
            locationId: botLoc,
            involvedIds: [target.id],
            text: `MASCOT DISGUISE: ${bot.name} pauses inches from ${target.name} inside ${locLabel(botLoc)}, whirring servos scanning the salvaged Springlock Suit—before registering ${target.name} as an off-stage animatronic and lumbering away!`,
          });
        }
        continue;
      }

      const tbs = ensureTbs(target);
      if ((tbs.fnafFlashlightCharges ?? 0) > 0 && rng() < Math.max(0.36, 0.58 - (bot.ai - 10) * 0.012)) {
        tbs.fnafFlashlightCharges = (tbs.fnafFlashlightCharges ?? 1) - 1;
        pushLoc(botLoc, {
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: botLoc,
          involvedIds: [target.id],
          text: `STROBE REPEL: As ${bot.flavor} inside ${locLabel(botLoc)}, ${target.name} flashes a blinding Security Flashlight beam into ${bot.name}'s optics and slips away unscathed!`,
        });
        continue;
      }

      // Combat/evasion check — scales cleanly with Custom Night AI and roster size
      const hasShockWeapon =
        target.weaponId === 'fnaf_taser_baton' ||
        target.weaponId === 'fnaf_fazwrench' ||
        target.weaponId === 'fnaf_faz_blaster';
      const aiFendPenalty = (bot.ai - 10) * 0.011 + (rosterTier - 1) * 0.02;
      const fendOdds = Math.min(
        0.66,
        Math.max(0.08, 0.18 + target.dex * 0.06 + target.str * 0.04 + (hasShockWeapon ? 0.24 : 0) - aiFendPenalty)
      );
      const killOdds = Math.min(
        0.94,
        Math.max(
          0.22,
          (isNight5Mode || hadPowerOutage ? 0.75 : 0.64) +
            (bot.lethalBonus ?? 0) +
            (bot.ai - 10) * 0.017 +
            (rosterTier - 1) * 0.04
        )
      );
      if (rng() < fendOdds) {
        pushLoc(botLoc, {
          id: cb.makeEntryId(),
          category: 'combat',
          locationId: botLoc,
          involvedIds: [target.id],
          text: hasShockWeapon
            ? `CONTROLLED SHOCK! As ${bot.flavor} inside ${locLabel(botLoc)}, ${target.name} jams ${getPronouns(target).poss} electrical gear into ${bot.name}'s chest casing—sending blue sparks across the tiles and forcing ${bot.name} into emergency reboot!`
            : `NARROW ESCAPE: ${bot.name} lunges from the checkered shadows of ${locLabel(botLoc)}, but ${target.name} vaults over an overturned arcade cabinet and escapes down a side hall!`,
        });
      } else if (living().length > 1 && rng() < killOdds) {
        pushLoc(botLoc, {
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: botLoc,
          involvedIds: [target.id],
          diedIds: [target.id],
          orangeEventIds: [target.id],
          text: `ANIMATRONIC JUMPSCARE!! In pitch-black ${locLabel(botLoc)}, ${bot.flavor}—clamping steel endo-jaws around ${target.name} and dragging ${getPronouns(target).obj} backstage!`,
        });
        cb.kill(target, `ambushed and dragged backstage by ${bot.name}`, null);
        if (!target.alive) {
          recordFnafAnimatronicKill(state, bot.key);
        }
      } else {
        cb.injure(
          target,
          'blunt',
          (part) =>
            `ANIMATRONIC AMBUSH! Inside ${locLabel(botLoc)}, ${bot.flavor}—slamming a hydraulic fist into ${target.name}'s ${part} before ${target.name} scrambles behind a service counter!`,
          botLoc,
          bot.name
        );
        if (!target.alive) {
          recordFnafAnimatronicKill(state, bot.key);
        }
        target.insanityPoints = (target.insanityPoints ?? 0) + 1;
      }
    }
  }

  // =========================================================================
  // 8. SPRINKLER MOISTURE CHECK (If Kitchen Grease Fire / Sprinklers triggered!)
  // =========================================================================
  if ((sys.fnafSprinklerWetTurns ?? 0) > 0) {
    for (const wearer of living().filter((t) => isWearingSpringlock(t))) {
      checkSpringlockFailure(state, wearer, 'sprinkler_water', logsByLoc[wearer.location] ?? outroLogs, cb);
    }
  }
}

/**
 * Unique Pizzeria Hazard roll (replaces disabled poison_berries / jabber_jays / quicksand / snake).
 */
export function runFnafUniqueHazard(
  state: EngineState,
  victim: TributeState,
  logs: LogEntry[],
  cb: FnafCallbacks
): boolean {
  if (state.config.arenaThemeId !== 'fnaf_pizzeria') return false;
  const rng = cb.rng ?? Math.random;
  const theme = getArenaTheme(state.config.arenaThemeId);
  const loc = victim.location;
  const p = getPronouns(victim);
  const roll = rng();

  if (roll < 0.28) {
    // Flickering Hallway Blind-Spot Jump-Scare (sanity + panic stumble)
    victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
    if (rng() < 0.45) {
      cb.injure(
        victim,
        'blunt',
        (part) =>
          `HALLWAY BLIND-SPOT JUMPSCARE! A flickering bulb dies in ${theme.locationLabels[loc]} and a hollowed endoskeleton lunges from a storage closet—${victim.name} crashes backward into an arcade machine, bruising ${p.poss} ${part} (+1 Insanity)!`,
        loc
      );
    } else {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `HALLWAY BLIND-SPOT JUMPSCARE! A flickering bulb dies in ${theme.locationLabels[loc]} as a giggling phantom shadow flashes across ${victim.name}'s blind spot, leaving ${p.obj} hyperventilating in the dark (+1 Insanity).`,
      });
    }
    return true;
  }

  if (roll < 0.56) {
    // Exposed Arcade Wiring Shock
    const hasInsulated =
      victim.hasBiomeCraftedItem || victim.weaponId === 'fnaf_fazwrench' || victim.int >= 3;
    if (hasInsulated && rng() < 0.65) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `ARCADE WIRING SHORT: Exposed 240-volt cabinet cables snap and spark across a puddle in ${theme.locationLabels[loc]}, but ${victim.name} spots the live arc in time and leaps clear!`,
      });
    } else {
      cb.injure(
        victim,
        'burn',
        (part) =>
          `ARCADE WIRING SHOCK! ${victim.name} brushes a frayed power conduit behind a glowing prize cabinet in ${theme.locationLabels[loc]}, sending a violent electrical jolt scorching across ${p.poss} ${part}!`,
        loc
      );
      if (isWearingSpringlock(victim)) {
        checkSpringlockFailure(state, victim, 'blunt_hit', logs, cb);
      }
    }
    return true;
  }

  if (roll < 0.72) {
    // Burst Overhead Sprinkler / Kitchen Pipe Leak (soaks floor & threatens Springlock Suit wearers!)
    const sys = ensureFnafSys(state);
    sys.fnafSprinklerWetTurns = Math.max(sys.fnafSprinklerWetTurns ?? 0, 1);
    if (isWearingSpringlock(victim)) {
      const snapped = checkSpringlockFailure(state, victim, 'sprinkler_water', logs, cb);
      if (snapped) return true;
    }
    if (victim.dex >= 2 && rng() < 0.55) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `BURST KITCHEN PIPE: A corroded overhead water main ruptures across ${theme.locationLabels[loc]}, showering cold spray across the checkered tile—${victim.name} leaps clear before slipping!`,
      });
    } else {
      cb.injure(
        victim,
        'blunt',
        (part) =>
          `BURST STEAM & WATER PIPE! A rusted overhead sprinkler pipe bursts in ${theme.locationLabels[loc]}, soaking the tiles and sending ${victim.name} crashing hard onto ${p.poss} ${part}!`,
        loc
      );
    }
    return true;
  }

  if (roll < 0.88) {
    // Cramped Air-Vent Collapse / Loose Ceiling Grate
    if (victim.dex >= 3 && rng() < 0.6) {
      logs.push({
        id: cb.makeEntryId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `VENT GRATE COLLAPSE: A heavy rusted ventilation cover tears loose from the ceiling of ${theme.locationLabels[loc]}, but ${victim.name} rolls cleanly out of the falling sheet-metal's path!`,
      });
    } else {
      cb.injure(
        victim,
        'claw_gash',
        (part) =>
          `VENT COLLAPSE! A rusted overhead air-duct gives way in ${theme.locationLabels[loc]}, showering jagged sheet-metal across ${victim.name}'s ${part}!`,
        loc
      );
    }
    return true;
  }

  // Phantom Hallucination (Audio/Ventilation Error — raises insanity & can trigger clumsy fall)
  victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
  logs.push({
    id: cb.makeEntryId(),
    category: 'hazard',
    locationId: loc,
    involvedIds: [victim.id],
    text: `VENTILATION ERROR — PHANTOM HALLUCINATION! Red warning beacons strobe across ${theme.locationLabels[loc]} as stale air triggers vivid burnt-animatronic phantoms lunging from the shadows, rattling ${victim.name}'s sanity (+1 Insanity)!`,
  });
  return true;
}

/**
 * Builds the Live Arena Map overlay for Freddy's After-Hours Pizzeria.
 */
export function buildFnafMapOverlay(state: EngineState): BiomeMapOverlayState | undefined {
  if (state.config.arenaThemeId !== 'fnaf_pizzeria') return undefined;
  const sys = ensureFnafSys(state);
  const anims = sys.fnafAnimatronics!;
  const isNight = Boolean(state.isNightPhase);
  const power = Math.round(sys.fnafPowerReserve ?? 100);
  const musicBox = Math.round(sys.fnafMusicBoxWind ?? 100);
  const shiftNum = (sys.fnafShiftCount ?? 0) + 1;

  const sectorOverlays: BiomeMapOverlayState['sectorOverlays'] = {};
  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (sys.fnafPowerOutage) {
    pushBadge('field', '0% POWER OUTAGE', 'danger');
  } else if (sys.fnafDoorsLocked) {
    pushBadge('field', 'DOORS LOCKED', 'magic');
  } else if (isNight) {
    pushBadge('field', `POWER ${power}%`, power <= 25 ? 'danger' : 'info');
  } else {
    pushBadge('field', 'CCTV & DESK SALVAGE', 'info');
  }

  pushBadge(
    'lake',
    musicBox <= 0 ? 'MUSIC BOX EMPTY!' : `MUSIC BOX ${musicBox}%`,
    musicBox <= 25 ? 'danger' : musicBox <= 55 ? 'warn' : 'info'
  );

  if ((sys.fnafSprinklerWetTurns ?? 0) > 0) {
    pushBadge('lake', 'SPRINKLERS WET', 'danger');
  }

  const recordedKills = sys.fnafAnimatronicKills ?? {
    freddy: 0,
    bonnie: 0,
    chica: 0,
    foxy: 0,
    puppet: 0,
    goldenFreddy: 0,
  };
  const logKills: Record<FnafBotKillKey, number> = {
    freddy: 0,
    bonnie: 0,
    chica: 0,
    foxy: 0,
    puppet: 0,
    goldenFreddy: 0,
  };
  for (const d of state.deathLog ?? []) {
    const botKey = classifyFnafAnimatronicCause(d.causeOfDeath);
    if (botKey) logKills[botKey] += 1;
  }
  const kills = {
    freddy: Math.max(recordedKills.freddy ?? 0, logKills.freddy),
    bonnie: Math.max(recordedKills.bonnie ?? 0, logKills.bonnie),
    chica: Math.max(recordedKills.chica ?? 0, logKills.chica),
    foxy: Math.max(recordedKills.foxy ?? 0, logKills.foxy),
    puppet: Math.max(recordedKills.puppet ?? 0, logKills.puppet),
    goldenFreddy: Math.max(recordedKills.goldenFreddy ?? 0, logKills.goldenFreddy),
  };
  const fmtName = (label: string, k: number) => (k > 0 ? `${label} (${k}K)` : label);

  const freddyAi = getFnafAiLevel(state, 'freddy');
  const bonnieAi = getFnafAiLevel(state, 'bonnie');
  const chicaAi = getFnafAiLevel(state, 'chica');
  const foxyAi = getFnafAiLevel(state, 'foxy');
  const puppetAi = getFnafAiLevel(state, 'puppet');
  const goldenAi = getFnafAiLevel(state, 'goldenFreddy');
  const hasCustomAi =
    freddyAi !== 10 ||
    bonnieAi !== 10 ||
    chicaAi !== 10 ||
    foxyAi !== 10 ||
    puppetAi !== 10 ||
    goldenAi !== 10;
  const aiSuffix = (ai: number) => (hasCustomAi ? ` · AI ${ai}/20` : '');

  const entities: BiomeMapOverlayState['entities'] = [];
  if (freddyAi > 0 || kills.freddy > 0) {
    entities.push({
      id: 'fnaf_freddy',
      name: fmtName('Freddy Fazbear', kills.freddy),
      location: anims.freddy,
      colorHex: '#D97706',
      icon: 'beast',
      detail: `${isNight ? (sys.fnafPowerOutage ? 'Toreador Ambush!' : 'Stalking Dark') : 'Day Mode'}${aiSuffix(freddyAi)} · ${kills.freddy} kill${kills.freddy === 1 ? '' : 's'}`,
    });
  }
  if (bonnieAi > 0 || kills.bonnie > 0) {
    entities.push({
      id: 'fnaf_bonnie',
      name: fmtName('Bonnie', kills.bonnie),
      location: anims.bonnie,
      colorHex: '#8B5CF6',
      icon: 'clone',
      detail: `${isNight ? 'West Hall Patrol' : 'Day Mode'}${aiSuffix(bonnieAi)} · ${kills.bonnie} kill${kills.bonnie === 1 ? '' : 's'}`,
    });
  }
  if (chicaAi > 0 || kills.chica > 0) {
    entities.push({
      id: 'fnaf_chica',
      name: fmtName('Chica', kills.chica),
      location: anims.chica,
      colorHex: '#EAB308',
      icon: 'clone',
      detail: `${isNight ? 'Kitchen / East Hall' : 'Day Mode'}${aiSuffix(chicaAi)} · ${kills.chica} kill${kills.chica === 1 ? '' : 's'}`,
    });
  }
  if (foxyAi > 0 || kills.foxy > 0) {
    entities.push({
      id: 'fnaf_foxy',
      name: fmtName('Foxy', kills.foxy),
      location: anims.foxy,
      colorHex: '#EF4444',
      icon: 'beast',
      detail: `${
        isNight
          ? (sys.fnafFoxyAggro ?? 0) >= 2
            ? 'SPRINTING!'
            : `Cove Aggro ${sys.fnafFoxyAggro ?? 0}/3`
          : 'Behind Curtain'
      }${aiSuffix(foxyAi)} · ${kills.foxy} kill${kills.foxy === 1 ? '' : 's'}`,
    });
  }

  if ((puppetAi > 0 && (sys.fnafPuppetAwake || musicBox <= 30)) || kills.puppet > 0) {
    entities.push({
      id: 'fnaf_puppet',
      name: fmtName('The Puppet', kills.puppet),
      location: anims.puppet,
      colorHex: '#F43F5E',
      icon: 'ghost',
      detail: `${sys.fnafPuppetAwake ? 'UNLEASHED (Ignores Doors)' : musicBox <= 30 ? 'Stirring in Box' : 'Inside Gift Box'}${aiSuffix(puppetAi)} · ${kills.puppet} kill${kills.puppet === 1 ? '' : 's'}`,
    });
  }

  if (kills.goldenFreddy > 0 || (hasCustomAi && goldenAi >= 15)) {
    entities.push({
      id: 'fnaf_golden_freddy',
      name: fmtName('Golden Freddy', kills.goldenFreddy),
      location: 'field',
      colorHex: '#FACC15',
      icon: 'ghost',
      detail: `IT'S ME Apparition${aiSuffix(goldenAi)} · ${kills.goldenFreddy} kill${kills.goldenFreddy === 1 ? '' : 's'}`,
    });
  }

  const totalAnimKills =
    kills.freddy + kills.bonnie + kills.chica + kills.foxy + kills.puppet + kills.goldenFreddy;
  const killBreakdownParts: string[] = [];
  if (kills.freddy > 0) killBreakdownParts.push(`Freddy ${kills.freddy}`);
  if (kills.bonnie > 0) killBreakdownParts.push(`Bonnie ${kills.bonnie}`);
  if (kills.chica > 0) killBreakdownParts.push(`Chica ${kills.chica}`);
  if (kills.foxy > 0) killBreakdownParts.push(`Foxy ${kills.foxy}`);
  if (kills.puppet > 0) killBreakdownParts.push(`Puppet ${kills.puppet}`);
  if (kills.goldenFreddy > 0) killBreakdownParts.push(`Golden Freddy ${kills.goldenFreddy}`);
  const killSummaryStr =
    totalAnimKills > 0
      ? ` · Animatronic Kills (${totalAnimKills}): ${killBreakdownParts.join(', ')}`
      : '';

  const springlockCount = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t?.alive && isWearingSpringlock(t)).length;

  return {
    bannerTitle: isNight
      ? `Night Shift ${shiftNum} · Power: ${power}%${sys.fnafPowerOutage ? ' (OUTAGE!)' : ''} · Music Box: ${musicBox}%`
      : `Daytime Pizzeria · Backup Power: 100% · Prize Corner Music Box: ${musicBox}%`,
    bannerDetail: isNight
      ? `${sys.fnafDoorsLocked ? 'Security Blast Doors SEALED · ' : ''}Animatronics ACTIVE${springlockCount > 0 ? ` · ${springlockCount} Springlock Suit${springlockCount > 1 ? 's' : ''}` : ''}${killSummaryStr}`
      : `Animatronics frozen in Day Mode · Generators reset to 100% · Wind the Prize Corner Music Box (${musicBox}%)${springlockCount > 0 ? ` · ${springlockCount} Springlock Suit${springlockCount > 1 ? 's' : ''}` : ''}${killSummaryStr}`,
    meterLabel: isNight ? 'Night-Shift Power Reserve' : 'Prize Corner Music Box',
    meterPct: isNight ? power : musicBox,
    meterTone: isNight
      ? power <= 25
        ? 'danger'
        : power <= 55
        ? 'warn'
        : 'ok'
      : musicBox <= 25
      ? 'danger'
      : musicBox <= 55
      ? 'warn'
      : 'ok',
    sectorOverlays,
    entities,
  };
}
