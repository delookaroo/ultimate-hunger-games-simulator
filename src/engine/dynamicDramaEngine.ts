import {
  ActiveTruceState,
  ArenaThemeId,
  DecoyTrapState,
  DeathRecord,
  EngineState,
  EvolvingTraitId,
  HostageState,
  LocationId,
  LogEntry,
  SecretAgendaId,
  SectorMutationKind,
  TeamState,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { nextId } from './injuriesAndNeeds';
import { getPronouns, pickRandom, rollChance } from './weaponsAndText';

const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

/**
 * Multiplier applied to betrayal odds when the target is a Blood Oath / Protective Pact partner.
 * Makes betrayals of a Blood Oath ally much less likely (90% reduction).
 */
export const BLOOD_OATH_BETRAYAL_MULTIPLIER = 0.1;

/**
 * Probability that a tribute's Blood Oath / Protective Pact partner joins them as an accomplice
 * when they initiate a betrayal against OTHER allies.
 */
export const BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE = 0.88;

export function isBloodOathPair(
  a: Pick<TributeState, 'id' | 'bloodOathPartnerId'> | null | undefined,
  b: Pick<TributeState, 'id' | 'bloodOathPartnerId'> | null | undefined
): boolean {
  if (!a || !b || a.id === b.id) return false;
  return a.bloodOathPartnerId === b.id && b.bloodOathPartnerId === a.id;
}

export function getLivingBloodOathPartner(
  state: EngineState,
  t: TributeState
): TributeState | null {
  if (!t.bloodOathPartnerId) return null;
  const partner = state.tributes[t.bloodOathPartnerId];
  if (!partner || !partner.alive) return null;
  if (partner.bloodOathPartnerId !== t.id) return null;
  return partner;
}

export function getLivingBloodOathPartnerOnTeam(
  state: EngineState,
  actor: TributeState,
  teamMembers: TributeState[]
): TributeState | null {
  const partner = getLivingBloodOathPartner(state, actor);
  if (!partner) return null;
  return teamMembers.some((m) => m.id === partner.id && m.alive) ? partner : null;
}

export function hasEvolvingTrait(t: TributeState, trait: EvolvingTraitId): boolean {
  return Boolean(t.evolvingTraits?.includes(trait));
}

export function grantEvolvingTrait(
  t: TributeState,
  trait: EvolvingTraitId
): boolean {
  if (!t.evolvingTraits) t.evolvingTraits = [];
  if (t.evolvingTraits.includes(trait)) return false;
  t.evolvingTraits.push(trait);
  return true;
}

export function formatEvolvingTraitLabel(trait: EvolvingTraitId): string {
  switch (trait) {
    case 'battle_hardened':
      return 'Battle-Hardened';
    case 'vengeful_ruthless':
      return 'Vengeful';
    case 'haunted_by_guilt':
      return 'Haunted by Guilt';
    case 'unbreakable_resolve':
      return 'Unbreakable Resolve';
  }
}

/**
 * Combat score bonus from Evolving Traits and Blood Oath protective synergy.
 */
export function getDynamicDramaCombatBonus(
  t: TributeState,
  alliesInFight?: TributeState[]
): number {
  let bonus = 0;
  if (hasEvolvingTrait(t, 'battle_hardened')) bonus += 1;
  if (hasEvolvingTrait(t, 'unbreakable_resolve')) bonus += 1;
  if (hasEvolvingTrait(t, 'haunted_by_guilt') && t.kills <= 2) bonus -= 1;
  if (
    t.bloodOathPartnerId &&
    alliesInFight &&
    alliesInFight.some((a) => a.alive && a.id === t.bloodOathPartnerId)
  ) {
    bonus += 2;
  }
  return bonus;
}

/**
 * When a tribute is about to suffer a lethal combat blow, checks if:
 * 1) Their Bonded Companion intervenes once to save their life (System #10), OR
 * 2) Their Blood Oath partner fighting alongside them body-blocks the strike (System #3).
 * Returns true if the lethal hit was intercepted and turned into a narrow escape/survival.
 */
export function tryDynamicLethalSave(
  state: EngineState,
  attacker: TributeState,
  defender: TributeState,
  defenderAllies: TributeState[] | undefined,
  logs: LogEntry[]
): boolean {
  // 1. Bonded Companion one-time intervention
  if (
    defender.bondedCompanion &&
    defender.bondedCompanion.active &&
    !defender.bondedCompanion.savedOwnerOnce &&
    rollChance(0.55)
  ) {
    defender.bondedCompanion.savedOwnerOnce = true;
    const comp = defender.bondedCompanion;
    const companionSurvives = rollChance(0.55);
    if (!companionSurvives) {
      comp.active = false;
    }
    const pDef = getPronouns(defender);
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: companionSurvives
        ? `${defender.name}'s bonded ${comp.species} (${comp.name}) lunges fiercely at ${attacker.name}, spoiling the killing blow and buying ${defender.name} precious seconds to scramble free!`
        : `${defender.name}'s loyal ${comp.species} (${comp.name}) throws itself directly into ${attacker.name}'s lethal strike, sacrificing itself so ${defender.name} can escape with ${pDef.poss} life!`,
      involvedIds: [defender.id, attacker.id],
      orangeEventIds: [defender.id],
    });
    return true;
  }

  // 2. Blood Oath / Protective Pact partner body-block deflection (when fighting side-by-side)
  if (defender.bloodOathPartnerId && defenderAllies && defenderAllies.length > 0) {
    const oathPartner = defenderAllies.find(
      (a) => a.alive && a.id === defender.bloodOathPartnerId
    );
    if (oathPartner && rollChance(0.32)) {
      const pactLabel =
        defender.bloodOathKind === 'protective_pact' ? 'protective pact' : 'blood oath';
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `Honoring their ${pactLabel}, ${oathPartner.name} slams into ${attacker.name} mid-swing, deflecting a fatal strike meant for ${defender.name} and pulling ${getPronouns(defender).obj} back from the brink!`,
        involvedIds: [oathPartner.id, defender.id, attacker.id],
        orangeEventIds: [oathPartner.id, defender.id],
      });
      return true;
    }
  }

  return false;
}

/**
 * Checks for weapon shattering / disarming during intense 1v1 clashes (System #8).
 */
export function maybeTriggerWeaponDisarmOrBreak(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  loserSurvived: boolean,
  logs: LogEntry[]
): void {
  if (state.config.noWeaponsOrArmor) return;
  // Power-based biomes use innate powers when weaponId === 'fists'
  const candidate =
    loserSurvived && loser.weaponId !== 'fists' && rollChance(0.14)
      ? loser
      : winner.weaponId !== 'fists' && rollChance(0.06)
      ? winner
      : null;
  if (!candidate) return;

  const opponent = candidate.id === winner.id ? loser : winner;
  const wDef = WEAPONS[candidate.weaponId];
  if (!wDef || wDef.id === 'fists') return;

  const isShatter = wDef.isCrafted || rollChance(0.45);
  candidate.weaponId = 'fists';
  candidate.weaponPoisoned = false;
  candidate.weaponBrokenCount = (candidate.weaponBrokenCount ?? 0) + 1;

  if (isShatter) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `Mid-clash, ${candidate.name}'s ${wDef.name} splinters under the brutal impact against ${opponent.name}, leaving ${candidate.name} forced back to bare hands!`,
      involvedIds: [candidate.id, opponent.id],
    });
  } else {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${opponent.name} wrenches the ${wDef.name} clean out of ${candidate.name}'s grip and sends it skittering into the brush, disarming ${getPronouns(candidate).obj}!`,
      involvedIds: [opponent.id, candidate.id],
    });
  }
}

/**
 * Mid-fight surrender or hostage capture check when an outmatched loser survives a clash (System #2 & #8).
 */
export function maybeTriggerSurrenderOrHostageCapture(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  phaseLabel: string,
  logs: LogEntry[]
): void {
  if (!winner.alive || !loser.alive || state.finalEventOccurred) return;
  if (loser.isHostageOfId || winner.isHostageOfId) return;
  if (winner.teamId && winner.teamId === loser.teamId) return;

  // Check if loser is severely wounded or disarmed
  const loserDisadvantaged =
    loser.criticalInjuries.length >= 1 || loser.weaponId === 'fists';
  if (!loserDisadvantaged || !rollChance(0.16)) return;

  const pLoser = getPronouns(loser);
  const pWin = getPronouns(winner);

  // Ruthless / Evil or strategic captor takes hostage if loser has living allies (or district partner) who could pay ransom
  const loserAllies = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter(
      (t) =>
        t &&
        t.alive &&
        t.id !== loser.id &&
        t.id !== winner.id &&
        ((loser.teamId && t.teamId === loser.teamId) ||
          t.district === loser.district ||
          t.bloodOathPartnerId === loser.id)
    );

  if (
    loserAllies.length > 0 &&
    winner.morality !== 'good' &&
    rollChance(0.55)
  ) {
    if (!state.activeHostages) state.activeHostages = [];
    // Cap concurrent hostages so drama stays crisp
    if (state.activeHostages.length < 3) {
      loser.isHostageOfId = winner.id;
      loser.weaponId = 'fists';
      state.activeHostages.push({
        id: nextId('hostage'),
        captorId: winner.id,
        hostageId: loser.id,
        location: winner.location,
        capturedPhaseLabel: phaseLabel,
        ransomRequested: false,
      });
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Cornered and bleeding, ${loser.name} drops ${pLoser.poss} guard and surrenders—${winner.name} binds ${pLoser.obj} as a hostage, intending to ransom ${pLoser.obj} back to ${loserAllies[0].name} for supplies!`,
        involvedIds: [winner.id, loser.id, loserAllies[0].id],
        orangeEventIds: [loser.id],
      });
      return;
    }
  }

  // Otherwise classic mid-fight surrender & morality-driven mercy
  if (winner.morality === 'good' || (winner.morality === 'neutral' && rollChance(0.55))) {
    loser.weaponId = 'fists';
    if (!loser.sparedByIds.includes(winner.id)) {
      loser.sparedByIds.push(winner.id);
    }
    winner.spotlightPopularityBonus = (winner.spotlightPopularityBonus ?? 0) + 1;
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Outmatched and trembling, ${loser.name} throws down ${pLoser.poss} weapon and begs for mercy. ${winner.name} lowers ${pWin.poss} guard and spares ${pLoser.obj}, letting ${loser.name} crawl away alive.`,
      involvedIds: [winner.id, loser.id],
    });
  }
}

/**
 * Evaluates Evolving Traits & Turning Points right after combat kills or hard survivals (System #11).
 */
export function evaluateEvolvingTraitsAfterCombat(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  loserDied: boolean,
  logs: LogEntry[]
): void {
  // 1. Haunted by Guilt: Good tribute gets their very first kill
  if (
    loserDied &&
    winner.alive &&
    winner.morality === 'good' &&
    winner.kills === 1 &&
    !hasEvolvingTrait(winner, 'haunted_by_guilt') &&
    rollChance(0.48)
  ) {
    grantEvolvingTrait(winner, 'haunted_by_guilt');
    winner.insanityPoints = Math.min(winner.insanityThreshold - 1, winner.insanityPoints + 1);
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Staring at ${loser.name}'s lifeless body, ${winner.name} shudders with remorse—becoming Haunted by Guilt after taking ${getPronouns(winner).poss} first life.`,
      involvedIds: [winner.id, loser.id],
    });
  }

  // 2. Battle-Hardened: Winning 2+ kills or surviving a fight while critically injured
  if (
    winner.alive &&
    (winner.kills >= 2 || winner.criticalInjuries.length >= 1) &&
    !hasEvolvingTrait(winner, 'battle_hardened') &&
    rollChance(0.32)
  ) {
    grantEvolvingTrait(winner, 'battle_hardened');
    if (winner.courage === 'cowardly') {
      winner.courage = 'neutral';
    } else if (winner.courage === 'neutral' && rollChance(0.5)) {
      winner.courage = 'brave';
    }
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Forged in blood and adrenaline, ${winner.name} hardens ${getPronouns(winner).poss} nerves—gaining the Battle-Hardened trait (+1 combat grit and heightened courage).`,
      involvedIds: [winner.id],
    });
  }

  // 3. Blood Oath Vengeance if loser died and had a living Blood Oath partner!
  if (loserDied && loser.bloodOathPartnerId) {
    const partner = state.tributes[loser.bloodOathPartnerId];
    if (partner && partner.alive && partner.id !== winner.id) {
      partner.bloodOathPartnerId = null;
      const gainedVengeful = grantEvolvingTrait(partner, 'vengeful_ruthless');
      if (partner.morality === 'good') {
        partner.morality = 'neutral';
      } else if (partner.morality === 'neutral') {
        partner.morality = 'evil';
      }
      if (!partner.hatedTributes.some((h) => h.targetId === winner.id)) {
        partner.hatedTributes.push({
          targetId: winner.id,
          kind: 'killed_ally',
          reason: `killing ${getPronouns(partner).poss} blood-oath ally ${loser.name}`,
        });
      }
      if (gainedVengeful) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `Word of ${loser.name}'s death shatters ${partner.name}'s restraint—bound by their broken blood oath, ${partner.name} turns Vengeful and swears to hunt down ${winner.name}!`,
          involvedIds: [partner.id, loser.id, winner.id],
          orangeEventIds: [partner.id],
        });
      }
    }
  }
}

/**
 * Assigns Hidden Agendas / Secret Objectives to ~35% of tributes at simulation start (System #12).
 */
export function assignInitialSecretAgendas(state: EngineState): void {
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  if (living.length < 4) return;

  // Find #1 training scorer (or highest STR+DEX) for 'hunt_top_scorer'
  const sortedByThreat = [...living].sort(
    (a, b) =>
      (b.trainingScore ?? b.initialStr + b.initialDex + 6) -
      (a.trainingScore ?? a.initialStr + a.initialDex + 6)
  );
  const topThreat = sortedByThreat[0];

  for (const t of living) {
    if (!rollChance(0.36)) continue;

    const districtPartner = living.find(
      (other) => other.id !== t.id && other.district === t.district
    );
    const candidates: { id: SecretAgendaId; label: string; targetId?: string | null }[] = [];

    if (districtPartner && t.morality !== 'evil') {
      candidates.push({
        id: 'protect_district_partner',
        label: `Protect District Partner (${districtPartner.name})`,
        targetId: districtPartner.id,
      });
    }
    if (topThreat && topThreat.id !== t.id && t.courage !== 'cowardly') {
      candidates.push({
        id: 'hunt_top_scorer',
        label: `Eliminate Frontrunner (${topThreat.name})`,
        targetId: topThreat.id,
      });
    }
    if (t.morality === 'good') {
      candidates.push({
        id: 'pacifist_victory',
        label: 'Survive Without Taking a Life',
      });
    }
    candidates.push({
      id: 'hoard_cornucopia',
      label: 'Hoard Elite Arena Gear',
    });
    if (t.morality === 'evil' || t.initialCha >= 2) {
      candidates.push({
        id: 'sow_chaos',
        label: 'Sow Paranoia & Shatter Rivalries',
      });
    }
    candidates.push({
      id: 'dismantle_largest_alliance',
      label: 'Dismantle the Largest Alliance',
    });

    const chosen = pickRandom(candidates);
    t.secretAgenda = {
      id: chosen.id,
      label: chosen.label,
      targetId: chosen.targetId ?? null,
      fulfilled: false,
    };
  }
}

function getBiomeCompanionPool(themeId: ArenaThemeId | undefined): { species: string; names: string[] } {
  const id = String(themeId ?? '');
  if (/tundra|arctic|north_pole|glacier|ice/.test(id)) {
    return { species: 'snow fox', names: ['Frost', 'Drift', 'Wisp', 'Rime'] };
  }
  if (/desert|dune|egypt|oasis|canyon/.test(id)) {
    return { species: 'fennec scout', names: ['Dune', 'Sirocco', 'Amber', 'Mirage'] };
  }
  if (/jungle|tropical|pirate|island/.test(id)) {
    return { species: 'bright-plumed macaw', names: ['Squall', 'Mango', 'Echo', 'Kestrel'] };
  }
  if (/cyber|star_wars|orbital|matrix|star_trek|halo|sci_fi|machine|space/.test(id)) {
    return { species: 'stray recon droid', names: ['Bit-7', 'Vex', 'Spark', 'Pip-9'] };
  }
  if (id === 'godzilla_tokyo') {
    return { species: 'stray Shiba Inu', names: ['Hachi', 'Kuro', 'Mochi', 'Sora'] };
  }
  if (/volcan|hades|lava|hell/.test(id)) {
    return { species: 'ember salamander', names: ['Cinder', 'Ash', 'Pyre', 'Soot'] };
  }
  if (/crystal|cavern/.test(id)) {
    return { species: 'bioluminescent cave bat', names: ['Glimmer', 'Quartz', 'Nyx', 'Prism'] };
  }
  if (/bayou|swamp|marsh/.test(id)) {
    return { species: 'marsh heron', names: ['Reed', 'Bayou', 'Cypress', 'Mist'] };
  }
  if (/clockwork|steampunk/.test(id)) {
    return { species: 'brass clockwork owl', names: ['Tick', 'Cog', 'Pendulum', 'Aether'] };
  }
  return { species: 'wild arena hound', names: ['Briar', 'Shadow', 'Bramble', 'Talon'] };
}

export interface DynamicDramaCallbacks {
  kill: (victim: TributeState, cause: string, killerId?: string) => void;
  injure: (
    victim: TributeState,
    kind: 'burn' | 'blunt' | 'claw_gash' | 'poison',
    customLogText: (partLabel: string) => string
  ) => void;
}

/**
 * Runs all 15 dynamic engagement & variety mechanics cleanly across Day and Night phases,
 * scaled with tasteful odds so every game feels alive, dramatic, and surprising without log bloat.
 */
export function runDynamicDramaPhaseEvents(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  phaseLabel: string,
  locLogsByLoc: Record<LocationId, LogEntry[]>,
  introLogs: LogEntry[],
  outroLogs: LogEntry[],
  cb: DynamicDramaCallbacks
): void {
  if (state.gameOver) return;
  const living = () =>
    state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t && t.alive);
  if (living().length <= 1) return;

  const theme = getArenaTheme(state.config.arenaThemeId);
  const locName = (loc: LocationId) => theme.locationLabels[loc] ?? loc;
  const pushToLoc = (loc: LocationId, entry: LogEntry) => {
    (locLogsByLoc[loc] ?? outroLogs).push(entry);
  };

  // =========================================================================
  // SYSTEM #14: Arena Mutation / Shifting Map Phases (Day 3+, outer sectors)
  // =========================================================================
  if (!state.mutatedSectors) state.mutatedSectors = [];
  // Clear expired mutations
  state.mutatedSectors = state.mutatedSectors.filter((m) => dayNumber <= m.expiresOnDay);

  if (!isNight && !state.finalEventOccurred && dayNumber >= 3) {
    // Chance to trigger a new sector mutation if < 1 active
    if (state.mutatedSectors.length === 0 && rollChance(0.24)) {
      const targetLoc = pickRandom(OUTER_LOCATIONS);
      const mutationOptions: { kind: SectorMutationKind; label: string; announce: string }[] = [
        {
          kind: 'flooded',
          label: 'Flash-Flooded Terrain',
          announce: `ARENA MUTATION: Gamemakers trigger subterranean sluice gates—${locName(targetLoc)} rapidly floods with surging waist-deep water for the next 2 days!`,
        },
        {
          kind: 'scorched',
          label: 'Scorched Wildfire Ruins',
          announce: `ARENA MUTATION: Incendiary vents ignite across ${locName(targetLoc)}, turning the sector into smoldering Wildfire Ruins with choking smoke!`,
        },
        {
          kind: 'toxic_miasma',
          label: 'Toxic Miasma Cloud',
          announce: `ARENA MUTATION: Heavy greenish Toxic Miasma creeps over ${locName(targetLoc)}, forcing tributes inside to fight for clean air!`,
        },
        {
          kind: 'sector_lockdown',
          label: 'Gamemaker Sector Lockdown',
          announce: `ARENA MUTATION: Blaring sirens announce a temporary Sector Lockdown in ${locName(targetLoc)}—electric perimeter pylons force everyone out into neighboring zones!`,
        },
      ];
      const chosenMut = pickRandom(mutationOptions);
      state.mutatedSectors.push({
        location: targetLoc,
        kind: chosenMut.kind,
        label: chosenMut.label,
        startedDay: dayNumber,
        expiresOnDay: dayNumber + 1,
      });
      introLogs.push({
        id: nextId('log'),
        category: 'arena',
        text: chosenMut.announce,
      });

      // Sector Lockdown immediately evacuates tributes out of that sector
      if (chosenMut.kind === 'sector_lockdown') {
        const evacuees = living().filter((t) => t.location === targetLoc);
        const altLocs = OUTER_LOCATIONS.filter((l) => l !== targetLoc);
        const movedTeamIds = new Set<string>();
        for (const t of evacuees) {
          const dest = pickRandom(altLocs);
          t.location = dest;
          if (t.teamId && state.teams[t.teamId] && !movedTeamIds.has(t.teamId)) {
            movedTeamIds.add(t.teamId);
            state.teams[t.teamId].location = dest;
            for (const mid of state.teams[t.teamId].memberIds) {
              if (state.tributes[mid]?.alive) state.tributes[mid].location = dest;
            }
          }
        }
        if (evacuees.length > 0) {
          introLogs.push({
            id: nextId('log'),
            category: 'movement',
            text: `Driven out by the lockdown barrier in ${locName(targetLoc)}, ${evacuees.map((e) => e.name).join(', ')} scramble into neighboring sectors.`,
            involvedIds: evacuees.map((e) => e.id),
          });
        }
      }
    }

    // Apply light mutation attrition to 1 random tribute remaining inside a mutated non-lockdown sector
    for (const mut of state.mutatedSectors) {
      if (mut.kind === 'sector_lockdown') continue;
      const trapped = living().filter(
        (t) => t.location === mut.location && !t.hasCamoShelter
      );
      if (trapped.length > 0 && rollChance(0.35)) {
        const victim = pickRandom(trapped);
        if (mut.kind === 'toxic_miasma') {
          cb.injure(
            victim,
            'poison',
            () =>
              `Choking on the ${mut.label} blanketing ${locName(mut.location)}, ${victim.name} inhales caustic fumes and suffers acute toxin exposure!`
          );
        } else if (mut.kind === 'scorched') {
          cb.injure(
            victim,
            'burn',
            (part) =>
              `Superheated embers sweep through the ${mut.label} of ${locName(mut.location)}, searing ${victim.name}'s ${part}!`
          );
        } else if (mut.kind === 'flooded') {
          victim.thirst = Math.max(0, victim.thirst - 1);
          pushToLoc(mut.location, {
            id: nextId('log'),
            category: 'hazard',
            text: `Wading through the ${mut.label} in ${locName(mut.location)}, ${victim.name} barely keeps ${getPronouns(victim).poss} gear above the rushing current.`,
            involvedIds: [victim.id],
          });
        }
      }
    }
  }

  // =========================================================================
  // SYSTEM #2: Resolve Pending Hostages & Ransom Negotiations
  // =========================================================================
  if (state.activeHostages && state.activeHostages.length > 0) {
    const remainingHostages: HostageState[] = [];
    for (const h of state.activeHostages) {
      const captor = state.tributes[h.captorId];
      const hostage = state.tributes[h.hostageId];
      if (!captor || !captor.alive || !hostage || !hostage.alive) {
        if (hostage) hostage.isHostageOfId = null;
        continue;
      }

      // Find an ally/district partner/blood-oath ally of the hostage to negotiate or rescue
      const rescuer = living().find(
        (t) =>
          t.id !== hostage.id &&
          t.id !== captor.id &&
          ((hostage.teamId && t.teamId === hostage.teamId) ||
            t.district === hostage.district ||
            t.bloodOathPartnerId === hostage.id)
      );

      if (rescuer) {
        const actionRoll = Math.random();
        if (actionRoll < 0.4 && (rescuer.treatedFood >= 1 || rescuer.treatedWater >= 1 || rescuer.bandages >= 1)) {
          // Ransom Paid!
          if (rescuer.treatedFood >= 1) {
            rescuer.treatedFood -= 1;
            captor.treatedFood += 1;
          } else if (rescuer.treatedWater >= 1) {
            rescuer.treatedWater -= 1;
            captor.treatedWater += 1;
          } else if (rescuer.bandages >= 1) {
            rescuer.bandages -= 1;
            captor.bandages += 1;
          }
          hostage.isHostageOfId = null;
          pushToLoc(captor.location, {
            id: nextId('log'),
            category: 'social',
            text: `RANSOM NEGOTIATION: ${rescuer.name} meets ${captor.name} at the edge of ${locName(captor.location)} and hands over precious supplies to buy ${hostage.name}'s freedom—${captor.name} cuts ${hostage.name} loose!`,
            involvedIds: [rescuer.id, captor.id, hostage.id],
            orangeEventIds: [hostage.id],
          });
        } else if (actionRoll < 0.78) {
          // Daring Rescue Ambush!
          const rescueSuccess = rollChance(0.58 + (rescuer.dex - captor.int) * 0.05);
          if (rescueSuccess) {
            hostage.isHostageOfId = null;
            cb.injure(
              captor,
              'blunt',
              (part) =>
                `HOSTAGE RESCUE: ${rescuer.name} ambushes ${captor.name}'s camp in ${locName(captor.location)}, battering ${captor.name}'s ${part} and spiriting ${hostage.name} to safety!`
            );
          } else {
            // Rescue fails -> captor uses hostage as leverage or executes them
            hostage.isHostageOfId = null;
            if (living().length > 2 && captor.morality === 'evil' && rollChance(0.55)) {
              pushToLoc(captor.location, {
                id: nextId('log'),
                category: 'combat',
                text: `BOTCHED RESCUE: ${rescuer.name}'s attempt to free ${hostage.name} trips ${captor.name}'s perimeter alarm—${captor.name} ruthlessly executes hostage ${hostage.name} before ${rescuer.name} can intervene!`,
                involvedIds: [captor.id, hostage.id, rescuer.id],
                diedIds: [hostage.id],
              });
              cb.kill(hostage, `executed as a hostage by ${captor.name}`, captor.id);
            } else {
              pushToLoc(captor.location, {
                id: nextId('log'),
                category: 'social',
                text: `${rescuer.name} creates a chaotic distraction in ${locName(captor.location)}; though forced to retreat, ${hostage.name} slips ${getPronouns(hostage).poss} bindings in the confusion and escapes!`,
                involvedIds: [rescuer.id, captor.id, hostage.id],
              });
            }
          }
        } else {
          // Allies refuse ransom -> captor either frees them as bait or executes them
          hostage.isHostageOfId = null;
          if (living().length > 2 && captor.morality === 'evil') {
            pushToLoc(captor.location, {
              id: nextId('log'),
              category: 'combat',
              text: `RANSOM REFUSED: When ${rescuer.name} refuses to pay ${captor.name}'s ransom demand, ${captor.name} executes ${hostage.name} in cold blood and leaves ${getPronouns(hostage).poss} gear as a warning.`,
              involvedIds: [captor.id, hostage.id, rescuer.id],
              diedIds: [hostage.id],
            });
            cb.kill(hostage, `executed after a refused ransom by ${captor.name}`, captor.id);
          } else {
            pushToLoc(captor.location, {
              id: nextId('log'),
              category: 'social',
              text: `With no ransom forthcoming from ${rescuer.name}, ${captor.name} strips ${hostage.name} of spare rations and leaves ${getPronouns(hostage).obj} tied up as decoy bait before moving on—${hostage.name} eventually chews free.`,
              involvedIds: [captor.id, hostage.id],
            });
          }
        }
      } else {
        // No living allies left -> hostage escapes or is released
        hostage.isHostageOfId = null;
        pushToLoc(captor.location, {
          id: nextId('log'),
          category: 'social',
          text: `Seeing no allies left to ransom ${hostage.name}, ${captor.name} loses patience—${hostage.name} seizes a distracted moment and slips away into ${locName(captor.location)}.`,
          involvedIds: [captor.id, hostage.id],
        });
      }
    }
    state.activeHostages = remainingHostages;
  }

  // =========================================================================
  // SYSTEM #3: Blood Oaths & Protective Pacts Formation
  // =========================================================================
  const teamsList = Object.values(state.teams);
  if (teamsList.length > 0 && rollChance(isNight ? 0.30 : 0.16)) {
    const eligibleTeams = teamsList.filter((tm) => {
      const aliveM = tm.memberIds.map((id) => state.tributes[id]).filter((t) => t && t.alive);
      return aliveM.length >= 2;
    });
    if (eligibleTeams.length > 0) {
      const tm = pickRandom(eligibleTeams);
      const aliveM = tm.memberIds
        .map((id) => state.tributes[id])
        .filter((t) => t && t.alive && !t.bloodOathPartnerId && t.spyTargetTeamId !== tm.id);
      if (aliveM.length >= 2) {
        const a = aliveM[0];
        const b = aliveM[1];
        const isGoodPair = a.morality === 'good' || b.morality === 'good';
        const kind: 'blood_oath' | 'protective_pact' = isGoodPair
          ? 'protective_pact'
          : 'blood_oath';
        a.bloodOathPartnerId = b.id;
        b.bloodOathPartnerId = a.id;
        a.bloodOathKind = kind;
        b.bloodOathKind = kind;
        pushToLoc(a.location, {
          id: nextId('log'),
          category: 'social',
          text:
            kind === 'protective_pact'
              ? `PROTECTIVE PACT: Beneath the shelter of ${locName(a.location)}, ${a.name} and ${b.name} swear an unbreakable Protective Pact—vowing to shield each other in battle and stand united above every other alliance.`
              : `BLOOD OATH: ${a.name} and ${b.name} press palms in a solemn Blood Oath in ${locName(a.location)}, swearing ironclad loyalty to each other—even if it means turning on the rest of their alliance together.`,
          involvedIds: [a.id, b.id],
          orangeEventIds: [a.id, b.id],
        });
      }
    }
  }

  // =========================================================================
  // SYSTEM #1: Fake Alliances & Double-Agent Spies
  // =========================================================================
  // (a) Recruit a covert spy inside an existing 3+ team
  if (rollChance(0.18)) {
    const multiTeams = teamsList.filter((tm) => {
      const aliveM = tm.memberIds.map((id) => state.tributes[id]).filter((t) => t && t.alive);
      return aliveM.length >= 3;
    });
    if (multiTeams.length > 0) {
      const tm = pickRandom(multiTeams);
      const candidates = tm.memberIds
        .map((id) => state.tributes[id])
        .filter(
          (t) =>
            t &&
            t.alive &&
            t.id !== tm.leaderId &&
            !t.spyTargetTeamId &&
            (t.morality === 'evil' || t.cha >= 2) &&
            !isBloodOathPair(t, state.tributes[tm.leaderId])
        );
      if (candidates.length > 0) {
        const spy = pickRandom(candidates);
        spy.spyTargetTeamId = tm.id;
        spy.spySabotageCount = 0;
        const leader = state.tributes[tm.leaderId];
        pushToLoc(spy.location, {
          id: nextId('log'),
          category: 'betrayal',
          text: `DOUBLE-AGENT INFILTRATION: Smiling warmly around camp, ${spy.name} is secretly operating as a double-agent spy inside ${leader ? `${leader.name}'s` : 'the'} alliance, biding ${getPronouns(spy).poss} time to sabotage their supplies.`,
          involvedIds: leader ? [spy.id, leader.id] : [spy.id],
          betrayerIds: [spy.id],
        });
      }
    }
  }

  // (b) Active double-agent spy executes sabotage / intel leak / inside strike
  const activeSpies = living().filter(
    (t) => t.spyTargetTeamId && t.teamId === t.spyTargetTeamId && state.teams[t.spyTargetTeamId]
  );
  for (const spy of activeSpies) {
    if (!spy.alive || !spy.spyTargetTeamId) continue;
    if (!rollChance(0.42)) continue;
    const tm = state.teams[spy.spyTargetTeamId];
    if (!tm) {
      spy.spyTargetTeamId = null;
      continue;
    }
    const teammates = tm.memberIds
      .map((id) => state.tributes[id])
      .filter((m) => m && m.alive && m.id !== spy.id && !isBloodOathPair(spy, m));
    if (teammates.length === 0) {
      spy.spyTargetTeamId = null;
      continue;
    }
    const target = pickRandom(teammates);
    spy.spySabotageCount = (spy.spySabotageCount ?? 0) + 1;
    const detected = rollChance(0.32 + Math.max(0, target.int - spy.cha) * 0.06);

    if (!detected) {
      // Covert sabotage or camp coordinate leak
      if (rollChance(0.55)) {
        if (target.treatedFood > 0) target.treatedFood -= 1;
        else if (target.treatedWater > 0) target.treatedWater -= 1;
        else target.hunger += 1;
        pushToLoc(spy.location, {
          id: nextId('log'),
          category: 'betrayal',
          text: `COVERT SABOTAGE: Double-agent ${spy.name} secretly slashes ${target.name}'s canteen and spoils ${getPronouns(target).poss} rations while on watch, escaping suspicion.`,
          involvedIds: [spy.id, target.id],
          betrayerIds: [spy.id],
        });
      } else {
        // Leak camp coordinates to rival solo/team in same sector
        const outsider = living().find(
          (o) => o.teamId !== tm.id && o.location === spy.location
        );
        pushToLoc(spy.location, {
          id: nextId('log'),
          category: 'betrayal',
          text: outsider
            ? `COVERT INTEL LEAK: Double-agent ${spy.name} leaves coded blaze marks leading ${outsider.name} straight toward ${target.name}'s unguarded camp!`
            : `COVERT INTEL LEAK: Double-agent ${spy.name} intentionally builds a smoky signal fire to broadcast ${target.name}'s camp location across ${locName(spy.location)}.`,
          involvedIds: outsider ? [spy.id, target.id, outsider.id] : [spy.id, target.id],
          betrayerIds: [spy.id],
        });
      }
    } else {
      // Spy cover blown! Expelled and hated
      spy.spyTargetTeamId = null;
      tm.memberIds = tm.memberIds.filter((id) => id !== spy.id);
      spy.teamId = null;
      if (!target.hatedTributes.some((h) => h.targetId === spy.id)) {
        target.hatedTributes.push({
          targetId: spy.id,
          kind: 'betrayed_team',
          reason: 'infiltrating the alliance as a double-agent spy',
        });
      }
      // Check if spy's Blood Oath partner is on the team -> VERY likely (88%) to defect with them!
      const oathPartner = getLivingBloodOathPartnerOnTeam(state, spy, tm.memberIds.map((id) => state.tributes[id]).filter(Boolean));
      let defectText = '';
      if (oathPartner && rollChance(BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE)) {
        tm.memberIds = tm.memberIds.filter((id) => id !== oathPartner.id);
        const newTeamId = nextId('team');
        state.teams[newTeamId] = {
          id: newTeamId,
          leaderId: spy.id,
          memberIds: [spy.id, oathPartner.id],
          location: spy.location,
          trap: null,
        };
        spy.teamId = newTeamId;
        oathPartner.teamId = newTeamId;
        defectText = ` Honoring their blood oath, ${oathPartner.name} immediately turns on the rest of the team and defects alongside ${spy.name}!`;
      }
      if (tm.memberIds.length <= 1) {
        for (const remId of tm.memberIds) {
          if (state.tributes[remId]) state.tributes[remId].teamId = null;
        }
        delete state.teams[tm.id];
      }
      pushToLoc(spy.location, {
        id: nextId('log'),
        category: 'betrayal',
        text: `SPY EXPOSED: ${target.name} catches ${spy.name} red-handed sabotaging the camp supplies and unmasks ${getPronouns(spy).obj} as a double-agent! ${spy.name} bolts from camp amid shouts of fury.${defectText}`,
        involvedIds: oathPartner ? [target.id, spy.id, oathPartner.id] : [target.id, spy.id],
        betrayerIds: [spy.id],
      });
    }
  }

  // =========================================================================
  // SYSTEM #4: Rumor-Mongering & Paranoia Inside Alliances
  // =========================================================================
  if (rollChance(0.22)) {
    const schemers = living().filter((t) => t.cha >= 1 || t.secretAgenda?.id === 'sow_chaos');
    const multiTeams = Object.values(state.teams).filter((tm) => {
      const aliveM = tm.memberIds.map((id) => state.tributes[id]).filter((t) => t && t.alive);
      return aliveM.length >= 3;
    });
    if (schemers.length > 0 && multiTeams.length > 0) {
      const validSetups: { schemer: TributeState; dupe: TributeState; framed: TributeState }[] = [];
      for (const s of schemers) {
        for (const tm of multiTeams) {
          const sameLocM = tm.memberIds
            .map((id) => state.tributes[id])
            .filter((m) => m && m.alive && m.id !== s.id && m.location === s.location);
          if (sameLocM.length >= 2) {
            const dupe = sameLocM[0];
            const framed = sameLocM.find((m) => m.id !== dupe.id && !isBloodOathPair(dupe, m));
            if (framed) {
              validSetups.push({ schemer: s, dupe, framed });
            }
          }
        }
      }
      if (validSetups.length > 0) {
        const { schemer, dupe, framed } = pickRandom(validSetups);
        const paranoiaWorked = rollChance(0.5 + (schemer.cha - dupe.int) * 0.06);
        if (paranoiaWorked) {
          if (!dupe.hatedTributes.some((h) => h.targetId === framed.id)) {
            dupe.hatedTributes.push({
              targetId: framed.id,
              kind: 'betrayed_team',
              reason: 'suspected supply tampering and forged betrayal notes',
            });
          }
          dupe.insanityPoints = Math.min(dupe.insanityThreshold - 1, dupe.insanityPoints + 1);
          if (schemer.secretAgenda?.id === 'sow_chaos') {
            schemer.secretAgenda.fulfilled = true;
          }
          pushToLoc(dupe.location, {
            id: nextId('log'),
            category: 'social',
            text: `PARANOIA & RUMORS: ${schemer.name} plants tampered rations and a forged note framing ${framed.name}—${dupe.name} takes the bait, eyeing ${framed.name} with bitter suspicion across the campfire!`,
            involvedIds: [schemer.id, dupe.id, framed.id],
          });
        } else {
          pushToLoc(dupe.location, {
            id: nextId('log'),
            category: 'social',
            text: `${schemer.name} tries to stir paranoia inside ${dupe.name}'s alliance by framing ${framed.name} for stolen supplies, but ${dupe.name} sees right through the clumsy rumor.`,
            involvedIds: [schemer.id, dupe.id, framed.id],
          });
        }
      }
    }
  }

  // =========================================================================
  // SYSTEM #5: Mercy, Truces & Ceasefires
  // =========================================================================
  if (!state.activeTruces) state.activeTruces = [];
  // Resolve expired truces from earlier phase
  const nextTruces: ActiveTruceState[] = [];
  for (const tr of state.activeTruces) {
    const a = state.tributes[tr.tributeAId];
    const b = state.tributes[tr.tributeBId];
    if (!a || !a.alive || !b || !b.alive || tr.resolved) continue;
    if (dayNumber > tr.expiresAfterDay) {
      tr.resolved = true;
      const sameLocation = a.location === b.location;
      const canAlly =
        sameLocation &&
        !a.teamId &&
        !b.teamId &&
        (state.config.teamSizeCap ?? 6) >= 2 &&
        rollChance(0.5);
      if (canAlly) {
        const teamId = nextId('team');
        state.teams[teamId] = {
          id: teamId,
          leaderId: a.cha >= b.cha ? a.id : b.id,
          memberIds: [a.id, b.id],
          location: a.location,
          trap: null,
        };
        a.teamId = teamId;
        b.teamId = teamId;
        // Clear grudges between them
        a.hatedTributes = a.hatedTributes.filter((h) => h.targetId !== b.id);
        b.hatedTributes = b.hatedTributes.filter((h) => h.targetId !== a.id);
        pushToLoc(a.location, {
          id: nextId('log'),
          category: 'social',
          text: `TRUCE FORGES ALLIANCE: After surviving side-by-side under their ceasefire, ${a.name} and ${b.name} set aside old hostilities and form a genuine alliance!`,
          involvedIds: [a.id, b.id],
        });
      } else if (sameLocation) {
        pushToLoc(a.location, {
          id: nextId('log'),
          category: 'social',
          text: `CEASEFIRE EXPIRED: With the temporary truce over, ${a.name} and ${b.name} lock eyes in a tense standoff before backing away in opposite directions—enemies once more.`,
          involvedIds: [a.id, b.id],
        });
      } else {
        outroLogs.push({
          id: nextId('log'),
          category: 'social',
          text: `CEASEFIRE EXPIRED: Having drifted into separate sectors, ${a.name} and ${b.name}'s temporary truce quietly expires—the two are rivals once more.`,
          involvedIds: [a.id, b.id],
        });
      }
    } else {
      nextTruces.push(tr);
    }
  }
  state.activeTruces = nextTruces;

  // Trigger a new temporary ceasefire during harsh weather or exhaustion
  const harshConditions = Boolean(
    state.isHeatwaveDay ||
      state.isThunderstormPhase ||
      state.isFoggy ||
      state.isBloodMoon ||
      (state.mutatedSectors && state.mutatedSectors.length > 0)
  );
  if (
    !state.finalEventOccurred &&
    state.activeTruces.length < 2 &&
    rollChance(harshConditions ? 0.34 : 0.14)
  ) {
    const aliveList = living();
    const candidates = aliveList.filter(
      (t) =>
        !t.isHostageOfId &&
        (harshConditions || t.hunger >= 3 || t.thirst >= 2 || t.criticalInjuries.length > 0)
    );
    if (candidates.length >= 2) {
      const a = pickRandom(candidates);
      const b = candidates.find(
        (other) =>
          other.id !== a.id &&
          other.location === a.location &&
          (!a.teamId || other.teamId !== a.teamId)
      );
      if (b) {
        state.activeTruces.push({
          id: nextId('truce'),
          tributeAId: a.id,
          tributeBId: b.id,
          expiresAfterDay: dayNumber,
          reason: harshConditions ? 'brutal arena weather' : 'mutual exhaustion',
        });
        a.hunger = Math.max(0, a.hunger - 1);
        b.hunger = Math.max(0, b.hunger - 1);
        pushToLoc(a.location, {
          id: nextId('log'),
          category: 'social',
          text: `TEMPORARY CEASEFIRE: Exhausted by ${harshConditions ? 'brutal arena conditions' : 'hunger and wounds'} in ${locName(a.location)}, rivals ${a.name} and ${b.name} call a one-phase truce to share shelter and catch their breath.`,
          involvedIds: [a.id, b.id],
        });
      }
    }
  }

  // =========================================================================
  // SYSTEM #6: Three-Way Battles & Third-Party Ambushes
  // =========================================================================
  if (living().length >= 4 && rollChance(isNight ? 0.16 : 0.22)) {
    for (const loc of [ ...OUTER_LOCATIONS, 'cornucopia' as LocationId ]) {
      const inLoc = living().filter((t) => t.location === loc && !t.isHostageOfId);
      // Need 3 tributes from 3 distinct teams/solos
      const distinctSides: TributeState[] = [];
      const seenKeys = new Set<string>();
      for (const t of inLoc) {
        const k = t.teamId ? `team:${t.teamId}` : `solo:${t.id}`;
        if (!seenKeys.has(k)) {
          seenKeys.add(k);
          distinctSides.push(t);
        }
      }
      if (distinctSides.length >= 3) {
        const fighterA = distinctSides[0];
        const fighterB = distinctSides[1];
        const thirdParty = distinctSides.slice(2).sort((x, y) => y.dex - x.dex)[0];
        const ambusherWins = rollChance(0.58 + (thirdParty.dex - Math.min(fighterA.dex, fighterB.dex)) * 0.05);
        if (ambusherWins) {
          const weakenedVictim = fighterA.str + fighterA.dex <= fighterB.str + fighterB.dex ? fighterA : fighterB;
          const survivor = weakenedVictim.id === fighterA.id ? fighterB : fighterA;
          const lethal = living().length > 2 && rollChance(0.55);
          if (lethal) {
            pushToLoc(loc, {
              id: nextId('log'),
              category: 'combat',
              text: `THIRD-PARTY AMBUSH: Lurking silently as ${fighterA.name} and ${fighterB.name} wear each other down in ${locName(loc)}, ${thirdParty.name} swoops in at the decisive moment—finishing off an exhausted ${weakenedVictim.name} and forcing ${survivor.name} to retreat!`,
              involvedIds: [thirdParty.id, fighterA.id, fighterB.id],
              diedIds: [weakenedVictim.id],
            });
            cb.kill(weakenedVictim, `third-party ambushed by ${thirdParty.name}`, thirdParty.id);
            thirdParty.treatedFood += 1;
            evaluateEvolvingTraitsAfterCombat(state, thirdParty, weakenedVictim, true, locLogsByLoc[loc] ?? outroLogs);
          } else {
            cb.injure(
              weakenedVictim,
              'claw_gash',
              (part) =>
                `THREE-WAY CLASH: Waiting for ${fighterA.name} and ${fighterB.name} to trade blows in ${locName(loc)}, ${thirdParty.name} darts in from cover—slashing ${weakenedVictim.name}'s ${part} and snatching a supply pouch before vanishing!`
            );
            thirdParty.treatedFood += 1;
          }
        } else {
          pushToLoc(loc, {
            id: nextId('log'),
            category: 'combat',
            text: `THREE-WAY STANDOFF: ${thirdParty.name} tries to third-party a fierce skirmish between ${fighterA.name} and ${fighterB.name} in ${locName(loc)}, but both combatants spot the ambush and drive ${thirdParty.name} back into cover!`,
            involvedIds: [thirdParty.id, fighterA.id, fighterB.id],
          });
        }
        break; // At most one 3-way ambush per phase
      }
    }
  }

  // =========================================================================
  // SYSTEM #7: Environmental Kills & Improvised Ambush Spots
  // =========================================================================
  if (living().length >= 3 && !state.finalEventOccurred && rollChance(0.18)) {
    const aliveList = living();
    const attacker = pickRandom(
      aliveList.filter((t) => t.int >= 0 || t.dex >= 1).length > 0
        ? aliveList.filter((t) => t.int >= 0 || t.dex >= 1)
        : aliveList
    );
    const victim = aliveList.find(
      (t) =>
        t.id !== attacker.id &&
        t.location === attacker.location &&
        (!attacker.teamId || t.teamId !== attacker.teamId) &&
        !isBloodOathPair(attacker, t)
    );
    if (victim) {
      const envTactics = [
        {
          kill: `ENVIRONMENTAL AMBUSH: Luring ${victim.name} onto an unstable ledge in ${locName(attacker.location)}, ${attacker.name} shoves ${getPronouns(victim).obj} plummeting onto the jagged terrain below!`,
          wound: (part: string) =>
            `ENVIRONMENTAL AMBUSH: ${attacker.name} shoves ${victim.name} down a steep rocky embankment in ${locName(attacker.location)}, bruising ${getPronouns(victim).poss} ${part} badly before ${victim.name} scrambles away!`,
          cause: `pushed off a cliff ledge by ${attacker.name}`,
          kind: 'blunt' as const,
        },
        {
          kill: `COLLAPSED ARCHWAY: Timing ${getPronouns(attacker).poss} strike perfectly in ${locName(attacker.location)}, ${attacker.name} triggers a loose stone overhang that crushes ${victim.name} underneath!`,
          wound: (part: string) =>
            `IMPROVISED COLLAPSE: ${attacker.name} drops loose debris from an overhang in ${locName(attacker.location)} onto ${victim.name}, battering ${getPronouns(victim).poss} ${part}!`,
          cause: `crushed under a collapsing overhang triggered by ${attacker.name}`,
          kind: 'blunt' as const,
        },
        {
          kill: `BRUSHFIRE SMOKE-OUT: ${attacker.name} ignites dry brush upwind of ${victim.name}'s hideout in ${locName(attacker.location)}—the roaring blaze traps ${victim.name} in the flames!`,
          wound: (part: string) =>
            `BRUSHFIRE SMOKE-OUT: ${attacker.name} torches the brush around ${victim.name}'s camp in ${locName(attacker.location)}, smoking ${getPronouns(victim).obj} out with searing burns across ${getPronouns(victim).poss} ${part}!`,
          cause: `trapped in a brushfire ignited by ${attacker.name}`,
          kind: 'burn' as const,
        },
      ];
      const tactic = pickRandom(envTactics);
      const successRoll = Math.random();
      if (successRoll < 0.34 && living().length > 2) {
        pushToLoc(attacker.location, {
          id: nextId('log'),
          category: 'combat',
          text: tactic.kill,
          involvedIds: [attacker.id, victim.id],
          diedIds: [victim.id],
        });
        cb.kill(victim, tactic.cause, attacker.id);
        evaluateEvolvingTraitsAfterCombat(state, attacker, victim, true, locLogsByLoc[attacker.location] ?? outroLogs);
      } else if (successRoll < 0.78) {
        cb.injure(victim, tactic.kind, tactic.wound);
      } else {
        pushToLoc(attacker.location, {
          id: nextId('log'),
          category: 'hazard',
          text: `${attacker.name} rigs an improvised environmental ambush in ${locName(attacker.location)}, but ${victim.name} spots the disturbance at the last instant and vaults clear!`,
          involvedIds: [attacker.id, victim.id],
        });
      }
    }
  }

  // =========================================================================
  // SYSTEM #9: Hidden Caches, Secret Shelters & Booby-Trapped Decoy Camps
  // =========================================================================
  if (!state.decoyTraps) state.decoyTraps = [];

  // (a) Trigger existing armed decoy traps if a scavenger enters that location
  for (const trap of state.decoyTraps) {
    if (!trap.armed) continue;
    const victim = living().find(
      (t) =>
        t.location === trap.location &&
        t.id !== trap.ownerId &&
        (!state.tributes[trap.ownerId]?.teamId ||
          t.teamId !== state.tributes[trap.ownerId]?.teamId)
    );
    if (victim && rollChance(0.45)) {
      trap.armed = false;
      const spotted = rollChance(0.25 + victim.int * 0.08);
      if (spotted) {
        victim.treatedFood += 1;
        pushToLoc(trap.location, {
          id: nextId('log'),
          category: 'supply',
          text: `DECOY TRAP DISARMED: ${victim.name} spots the tripwire hidden inside ${trap.ownerName}'s ${trap.description} in ${locName(trap.location)}, disarms it cleanly, and salvages the bait rations!`,
          involvedIds: [victim.id, trap.ownerId],
        });
      } else {
        cb.injure(
          victim,
          'claw_gash',
          (part) =>
            `BOOBY-TRAPPED DECOY: Greedy for loot, ${victim.name} rummages through ${trap.ownerName}'s ${trap.description} in ${locName(trap.location)}—springing a concealed blade trap that gashes ${getPronouns(victim).poss} ${part}!`
        );
      }
    }
  }
  state.decoyTraps = state.decoyTraps.filter((t) => t.armed);

  // (b) High-INT tribute discovers hidden cache, builds camo shelter, or rigs decoy camp
  if (!state.finalEventOccurred && rollChance(0.26)) {
    const clever = living().filter((t) => t.int >= 1);
    if (clever.length > 0) {
      const actor = pickRandom(clever);
      const roll = Math.random();
      if (roll < 0.36) {
        // Hidden Bunker Cache
        actor.treatedFood += 2;
        actor.treatedWater += 2;
        actor.bandages += 1;
        if (actor.secretAgenda?.id === 'hoard_cornucopia') {
          actor.secretAgenda.fulfilled = true;
        }
        pushToLoc(actor.location, {
          id: nextId('log'),
          category: 'supply',
          text: `HIDDEN CACHE DISCOVERED: Using keen deduction in ${locName(actor.location)}, ${actor.name} unearths a concealed Gamemaker bunker hatch stocked with sealed rations, clean water, and fresh bandages!`,
          involvedIds: [actor.id],
        });
      } else if (roll < 0.68 && !actor.hasCamoShelter) {
        // Camouflaged Secret Shelter
        actor.hasCamoShelter = true;
        actor.camoShelterLocation = actor.location;
        pushToLoc(actor.location, {
          id: nextId('log'),
          category: 'supply',
          text: `SECRET SHELTER: ${actor.name} weaves a clever camouflaged shelter deep inside ${locName(actor.location)}, shielding ${getPronouns(actor).refl} from harsh weather and prowling raiders.`,
          involvedIds: [actor.id],
        });
      } else if (state.decoyTraps.length < 3) {
        // Booby-Trapped Decoy Camp / Backpack
        const desc = pickRandom([
          'rigged decoy backpack',
          'booby-trapped abandoned campfire',
          'false supply crate',
        ]);
        state.decoyTraps.push({
          id: nextId('decoy'),
          ownerId: actor.id,
          ownerName: actor.name,
          location: actor.location,
          description: desc,
          armed: true,
        });
        pushToLoc(actor.location, {
          id: nextId('log'),
          category: 'hazard',
          text: `DECOY CAMP RIGGED: ${actor.name} leaves behind a ${desc} wired with spring-loaded snares in ${locName(actor.location)} to punish any greedy scavenger.`,
          involvedIds: [actor.id],
        });
      }
    }
  }

  // =========================================================================
  // SYSTEM #10: Tamed / Bonded Companions
  // =========================================================================
  if (!state.finalEventOccurred && rollChance(0.16)) {
    const eligible = living().filter(
      (t) => !t.bondedCompanion && (t.cha >= 1 || t.morality === 'good')
    );
    if (eligible.length > 0) {
      const actor = pickRandom(eligible);
      const pool = getBiomeCompanionPool(state.config.arenaThemeId);
      const compName = pickRandom(pool.names);
      actor.bondedCompanion = {
        name: compName,
        species: pool.species,
        active: true,
        warnedAmbushes: 0,
        savedOwnerOnce: false,
      };
      actor.spotlightPopularityBonus = (actor.spotlightPopularityBonus ?? 0) + 1;
      const hasFood = actor.treatedFood + actor.untreatedFood > 0;
      const bondLead = hasFood
        ? `Sharing scraps of food in ${locName(actor.location)}`
        : `Offering quiet shelter in ${locName(actor.location)}`;
      pushToLoc(actor.location, {
        id: nextId('log'),
        category: 'wildlife',
        text: `BONDED COMPANION: ${bondLead}, ${actor.name} befriends a stray ${pool.species} and names it ${compName}—the loyal creature now shadows ${actor.name} to warn against ambushes!`,
        involvedIds: [actor.id],
        orangeEventIds: [actor.id],
      });
    }
  }

  // Active companion ambush warning moment
  const withCompanions = living().filter((t) => t.bondedCompanion?.active);
  for (const owner of withCompanions) {
    if (rollChance(0.18)) {
      owner.bondedCompanion!.warnedAmbushes += 1;
      pushToLoc(owner.location, {
        id: nextId('log'),
        category: 'wildlife',
        text: `COMPANION WARNING: ${owner.name}'s ${owner.bondedCompanion!.species} (${owner.bondedCompanion!.name}) bristles and sounds a sharp warning in ${locName(owner.location)}, alerting ${owner.name} to a hidden stalker in time to slip away safely.`,
        involvedIds: [owner.id],
      });
    }
  }

  // =========================================================================
  // SYSTEM #11: Unbreakable Resolve Turning Point Check
  // =========================================================================
  for (const t of living()) {
    if (
      !hasEvolvingTrait(t, 'unbreakable_resolve') &&
      ((t.arenaEventsSurvivedCount ?? 0) >= 2 ||
        (t.stats.receivedCriticalInjuries?.length ?? 0) >= 2) &&
      rollChance(0.35)
    ) {
      grantEvolvingTrait(t, 'unbreakable_resolve');
      t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 2;
      outroLogs.push({
        id: nextId('log'),
        category: 'social',
        text: `TURNING POINT: Having defied death through repeated arena disasters and critical wounds, ${t.name} unlocks Unbreakable Resolve (+1 combat grit & Capitol spotlight)!`,
        involvedIds: [t.id],
        orangeEventIds: [t.id],
      });
    }
  }

  // =========================================================================
  // SYSTEM #12: Hidden Agendas / Secret Objectives Progress & Fulfillment
  // =========================================================================
  for (const t of living()) {
    const ag = t.secretAgenda;
    if (!ag || ag.fulfilled) continue;
    if (ag.id === 'hunt_top_scorer' && ag.targetId) {
      const target = state.tributes[ag.targetId];
      if (target && !target.alive && target.killedById === t.id) {
        ag.fulfilled = true;
        t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 3;
        outroLogs.push({
          id: nextId('log'),
          category: 'social',
          text: `SECRET AGENDA FULFILLED: ${t.name} has completed ${getPronouns(t).poss} hidden objective—eliminating arena frontrunner ${target.name}—drawing thunderous applause from Capitol bettors!`,
          involvedIds: [t.id, target.id],
          orangeEventIds: [t.id],
        });
      }
    } else if (ag.id === 'hoard_cornucopia' && t.weaponId !== 'fists' && t.armorId !== 'none') {
      ag.fulfilled = true;
      outroLogs.push({
        id: nextId('log'),
        category: 'supply',
        text: `SECRET AGENDA FULFILLED: Armed and armored to the teeth, ${t.name} completes ${getPronouns(t).poss} hidden objective to hoard elite arena gear!`,
        involvedIds: [t.id],
      });
    } else if (ag.id === 'protect_district_partner' && ag.targetId && dayNumber >= 4) {
      const dp = state.tributes[ag.targetId];
      if (dp && dp.alive && rollChance(0.25)) {
        ag.fulfilled = true;
        t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + 2;
        outroLogs.push({
          id: nextId('log'),
          category: 'social',
          text: `SECRET AGENDA FULFILLED: Against all odds, ${t.name} has kept District ${t.district} partner ${dp.name} alive deep into the Games—earning admiration across the Capitol!`,
          involvedIds: [t.id, dp.id],
        });
      }
    }
  }

  // =========================================================================
  // SYSTEM #13: Interactive Sponsor Auctions & Rival Sponsor Sabotage Drops
  // =========================================================================
  if (dayNumber >= 2 && rollChance(isNight ? 0.28 : 0.16)) {
    const sortedByPop = [...living()].sort(
      (a, b) =>
        (b.spotlightPopularityBonus + b.kills * 2 + b.cha) -
        (a.spotlightPopularityBonus + a.kills * 2 + a.cha)
    );
    const frontrunner = sortedByPop[0];
    if (frontrunner) {
      if (rollChance(0.58)) {
        // Capitol Sponsor Bidding War -> Luxury Care Package!
        frontrunner.treatedFood += 2;
        frontrunner.treatedWater += 2;
        frontrunner.bandages += 1;
        frontrunner.antibiotics += 1;
        frontrunner.spotlightPopularityBonus = (frontrunner.spotlightPopularityBonus ?? 0) + 1;
        outroLogs.push({
          id: nextId('log'),
          category: 'sponsor',
          text: `CAPITOL SPONSOR BIDDING WAR: Wealthy patrons clash in a frantic live auction over fan-favorite ${frontrunner.name}, parachuting down a silver luxury care package packed with hot meals, pure water, bandages, and antibiotics!`,
          involvedIds: [frontrunner.id],
          donationRecipientIds: [frontrunner.id],
        });
      } else {
        // Rival Sponsor Sabotage Drop -> Tracking Beacon or Tainted Luxury Parcel!
        const isBeacon = rollChance(0.55);
        if (isBeacon) {
          frontrunner.trackingBeaconDays = 2;
          outroLogs.push({
            id: nextId('log'),
            category: 'sponsor',
            text: `RIVAL SPONSOR SABOTAGE DROP: A sleek parachute drifts down to ${frontrunner.name}—but cracking it open triggers a shrieking Capitol tracking beacon, broadcasting ${frontrunner.name}'s coordinates across ${locName(frontrunner.location)} to every hunter nearby!`,
            involvedIds: [frontrunner.id],
            orangeEventIds: [frontrunner.id],
          });
        } else {
          const spotted = rollChance(0.35 + frontrunner.int * 0.08);
          if (spotted) {
            outroLogs.push({
              id: nextId('log'),
              category: 'sponsor',
              text: `RIVAL SPONSOR SABOTAGE FOILED: ${frontrunner.name} sniffs a lavish anonymous sponsor pastry, detects the bitter tang of sedative laced by rival bettors, and hurls it away untouched!`,
              involvedIds: [frontrunner.id],
            });
          } else {
            cb.injure(
              frontrunner,
              'poison',
              () =>
                `RIVAL SPONSOR SABOTAGE DROP: ${frontrunner.name} eagerly devours an anonymous luxury parcel—only to double over in agony from tainted sedative-laced delicacies financed by rival bettors!`
            );
          }
        }
      }
    }
  }
}

/**
 * SYSTEM #15: Mid-Game Broadcasts & Fallen Tribute Reactions
 * Runs during the Fallen Tributes sky projection phase so living tributes react
 * specifically to who died—celebrating rivals, mourning allies/Blood Oath partners/district
 * partners, or panicking when the #1 Training Scorer or kill leader falls.
 */
export function runFallenTributeBroadcastReactions(
  state: EngineState,
  deaths: DeathRecord[],
  dayNum: number,
  logs: LogEntry[]
): void {
  if (deaths.length === 0 || state.gameOver) return;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  if (living.length === 0) return;

  const reactionBudget = Math.min(3, Math.max(1, Math.min(deaths.length, living.length)));
  const usedReactors = new Set<string>();
  let added = 0;

  // Determine highest training score / kill leader among fallen
  const topFallen = [...deaths].sort((a, b) => {
    const ta = state.tributes[a.tributeId];
    const tb = state.tributes[b.tributeId];
    return (
      ((tb?.kills ?? 0) * 3 + (tb?.trainingScore ?? 0)) -
      ((ta?.kills ?? 0) * 3 + (ta?.trainingScore ?? 0))
    );
  })[0];

  for (const d of deaths) {
    if (added >= reactionBudget) break;
    const deadT = state.tributes[d.tributeId];
    if (!deadT) continue;

    // 1. Check if a living tribute hated this fallen tribute (celebration!)
    const hater = living.find(
      (t) =>
        !usedReactors.has(t.id) &&
        t.hatedTributes.some((h) => h.targetId === d.tributeId)
    );
    if (hater) {
      usedReactors.add(hater.id);
      added++;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `SKY PROJECTION REACTION: Seeing ${d.name}'s portrait illuminate the night sky, ${hater.name} exhales a bitter laugh of relief—glad ${getPronouns(hater).poss} rival is finally gone.`,
        involvedIds: [hater.id, d.tributeId],
      });
      continue;
    }

    // 2. Check if a living District partner mourns them
    const distPartner = living.find(
      (t) => !usedReactors.has(t.id) && t.district === d.district
    );
    if (distPartner) {
      usedReactors.add(distPartner.id);
      added++;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `SKY PROJECTION REACTION: Watching District ${d.district} partner ${d.name} appear in the night sky, ${distPartner.name} bows ${getPronouns(distPartner).poss} head in quiet grief and vows to carry their district home.`,
        involvedIds: [distPartner.id, d.tributeId],
      });
      continue;
    }

    // 3. Shock when a major threat (top training scorer or 2+ kills) falls
    if (
      d.tributeId === topFallen?.tributeId &&
      ((deadT.trainingScore ?? 0) >= 9 || deadT.kills >= 2)
    ) {
      const shocked = living.find((t) => !usedReactors.has(t.id));
      if (shocked) {
        usedReactors.add(shocked.id);
        added++;
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `SKY PROJECTION SHOCK: A ripple of disbelief sweeps the arena as powerhouse ${d.name} (${deadT.kills} ${deadT.kills === 1 ? 'kill' : 'kills'}) flashes across the sky—${shocked.name} realizes no one in this arena is untouchable.`,
          involvedIds: [shocked.id, d.tributeId],
        });
      }
    }
  }

  // Occasional Capitol Highlight Broadcast Commentary
  if (dayNum >= 2 && rollChance(0.65)) {
    const killLeader = [...living].sort((a, b) => b.kills - a.kills)[0];
    if (killLeader && killLeader.kills >= 2) {
      logs.push({
        id: nextId('log'),
        category: 'gamemaker',
        text: `CAPITOL HIGHLIGHT BROADCAST: Between anthem chimes, Capitol commentators replay ${killLeader.name}'s ruthless streak (${killLeader.kills} eliminations), sending sponsor odds surging ahead of Day ${dayNum + 1}!`,
        involvedIds: [killLeader.id],
      });
    } else if (deaths.length >= 3) {
      logs.push({
        id: nextId('log'),
        category: 'gamemaker',
        text: `CAPITOL HIGHLIGHT BROADCAST: With ${deaths.length} tributes falling in a single brutal cycle, Capitol analysts warn the remaining ${living.length} survivors that the Gamemakers are only getting started.`,
      });
    }
  }
}
