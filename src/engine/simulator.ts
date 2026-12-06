import {
  ARMORS,
  EngineState,
  LOCATION_LABELS,
  LocationId,
  LogEntry,
  RomanceRecord,
  SimulationConfig,
  SimulationPage,
  TeamSnapshot,
  TeamState,
  TributeSetup,
  TributeSnapshot,
  TributeState,
  TributesPerDistrict,
  WEAPONS,
  getDefaultSimulationConfig,
} from './types';
import {
  addFoodToTribute,
  addInsanityPoints,
  addWaterToTribute,
  applyCriticalInjury,
  chooseWoundBodyPart,
  dissolveTeamIfSingle,
  eatAndDrinkForTribute,
  endTeamRecord,
  formatCriticalInjuryLabel,
  getTeamMembers,
  getTotalFood,
  getTotalWater,
  getWoundDuration,
  killTribute,
  nextId,
  processHealingHalfDay,
  processNightDonations,
  treatFoodAndWaterForGroup,
} from './injuriesAndNeeds';
import {
  formInitialTeams,
  processNightBetrayalForTeam,
  processNightRomanceForTeam,
  recordBetrayal,
} from './teamsAndSocial';
import {
  getPartyLeader,
  preRollRandomEncounter,
  resolveChaoticFight,
  resolvePartyHuntAndEncounter,
  resolveTeamVsTeamCombat,
} from './combatAndEncounters';
import {
  chooseBestArmorFromPool,
  chooseBestWeaponFromPool,
  canUseWeapon,
  formatNameList,
  formatTributeNames,
  getEffectiveMorality,
  getPronouns,
  pickRandom,
  pv,
  rollChance,
  shuffle,
  v,
} from './weaponsAndText';

function deepCloneState(state: EngineState): EngineState {
  return JSON.parse(JSON.stringify(state)) as EngineState;
}

function buildRosterSnapshot(state: EngineState): TributeSnapshot[] {
  return state.tributeOrder.map((id) => {
    const t = state.tributes[id];
    const team = t.teamId ? state.teams[t.teamId] : null;
    const leaderName =
      team && state.tributes[team.leaderId] ? state.tributes[team.leaderId].name : null;
    return {
      id: t.id,
      name: t.name,
      district: t.district,
      alive: t.alive,
      kills: t.kills,
      location: t.location,
      weaponName: WEAPONS[t.weaponId]?.name ?? 'Fists',
      armorName: ARMORS[t.armorId]?.name ?? 'None',
      injuryCount: t.criticalInjuries.length,
      injuryLabels: t.criticalInjuries.map(formatCriticalInjuryLabel),
      teamLeaderName: leaderName,
      causeOfDeath: t.causeOfDeath,
    };
  });
}

function buildTeamsSnapshot(state: EngineState): TeamSnapshot[] {
  const result: TeamSnapshot[] = [];
  for (const team of Object.values(state.teams)) {
    const livingMembers = team.memberIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
    if (livingMembers.length < 2) continue;
    const leader =
      livingMembers.find((m) => m.id === team.leaderId) ?? livingMembers[0];
    const ordered = [
      leader,
      ...livingMembers.filter((m) => m.id !== leader.id),
    ];
    result.push({
      id: team.id,
      leaderId: leader.id,
      leaderName: leader.name,
      memberNames: ordered.map((m) => m.name),
      location: leader.location,
    });
  }
  return result;
}

function buildCurrentRomancesSnapshot(state: EngineState): RomanceRecord[] {
  return state.romanceHistory
    .filter(
      (r) =>
        r.isCurrent &&
        state.tributes[r.tributeAId]?.alive &&
        state.tributes[r.tributeBId]?.alive
    )
    .map((r) => ({ ...r }));
}

function rollCornucopiaWeapon(): string {
  const r = Math.random() * 100;
  if (r < 20) return 'mace';
  if (r < 30) return 'throwing_axes';
  if (r < 40) return 'spear';
  if (r < 45) return 'longsword';
  if (r < 69) return 'daggers';
  if (r < 74) return 'rapier';
  if (r < 84) return 'bow';
  if (r < 89) return 'crossbow';
  if (r < 99) return 'shortsword';
  return 'trident';
}

function rollCornucopiaArmor(): string {
  const r = Math.random() * 100;
  if (r < 50) return 'padded';
  if (r < 80) return 'leather';
  if (r < 95) return 'chainmail';
  return 'kevlar';
}

function spawnCornucopiaLoot(state: EngineState): void {
  for (let i = 0; i < state.config.weaponSpawns; i++) {
    state.cornucopiaWeapons.push(rollCornucopiaWeapon());
  }
  for (let i = 0; i < state.config.armorSpawns; i++) {
    state.cornucopiaArmors.push(rollCornucopiaArmor());
  }
}

export function getBloodbathDecision(
  teamSize: number,
  courage: TributeState['courage']
): 'run' | 'swipe' | 'fight' {
  const r = Math.random();
  if (teamSize === 1) {
    if (courage === 'cowardly') return 'run';
    if (courage === 'neutral') return r < 0.1 ? 'fight' : r < 0.2 ? 'swipe' : 'run';
    return r < 0.2 ? 'fight' : r < 0.4 ? 'swipe' : 'run';
  }
  if (teamSize === 2) {
    if (courage === 'cowardly') return r < 0.15 ? 'fight' : r < 0.3 ? 'swipe' : 'run';
    if (courage === 'neutral') return r < 0.25 ? 'fight' : r < 0.5 ? 'swipe' : 'run';
    return r < 0.35 ? 'fight' : r < 0.7 ? 'swipe' : 'run';
  }
  if (teamSize === 3) {
    if (courage === 'cowardly') return r < 0.3 ? 'fight' : r < 0.6 ? 'swipe' : 'run';
    if (courage === 'neutral') return r < 0.4 ? 'fight' : r < 0.8 ? 'swipe' : 'run';
    return r < 0.5 ? 'fight' : 'swipe';
  }
  if (teamSize === 4) {
    if (courage === 'cowardly') return r < 0.45 ? 'fight' : r < 0.9 ? 'swipe' : 'run';
    if (courage === 'neutral') return r < 0.55 ? 'fight' : 'swipe';
    return r < 0.65 ? 'fight' : 'swipe';
  }
  if (teamSize === 5) {
    if (courage === 'cowardly') return r < 0.6 ? 'fight' : 'swipe';
    if (courage === 'neutral') return r < 0.7 ? 'fight' : 'swipe';
    return r < 0.8 ? 'fight' : 'swipe';
  }
  // 6
  if (courage === 'cowardly') return r < 0.75 ? 'fight' : 'swipe';
  if (courage === 'neutral') return r < 0.85 ? 'fight' : 'swipe';
  return r < 0.95 ? 'fight' : 'swipe';
}

export function getRestockDecision(
  teamSize: number,
  courage: TributeState['courage']
): 'run' | 'swipe' | 'fight' {
  const r = Math.random();
  if (teamSize === 1) {
    if (courage === 'cowardly') return 'run';
    if (courage === 'neutral') return r < 0.25 ? 'fight' : r < 0.5 ? 'swipe' : 'run';
    return r < 0.5 ? 'fight' : 'swipe';
  }
  if (teamSize === 2) {
    if (courage === 'cowardly') return r < 0.75 ? 'run' : 'swipe';
    if (courage === 'neutral') return r < 0.25 ? 'fight' : r < 0.75 ? 'swipe' : 'run';
    return r < 0.5 ? 'fight' : 'swipe';
  }
  if (teamSize === 3) {
    if (courage === 'cowardly') return r < 0.5 ? 'run' : 'swipe';
    if (courage === 'neutral') return r < 0.5 ? 'fight' : 'swipe';
    return r < 0.75 ? 'fight' : 'swipe';
  }
  if (teamSize === 4) {
    if (courage === 'cowardly') return r < 0.25 ? 'run' : r < 0.75 ? 'swipe' : 'fight';
    if (courage === 'neutral') return r < 0.75 ? 'fight' : 'swipe';
    return 'fight';
  }
  if (teamSize === 5) {
    if (courage === 'cowardly') return r < 0.5 ? 'swipe' : 'fight';
    if (courage === 'neutral') return r < 0.25 ? 'swipe' : 'fight';
    return 'fight';
  }
  // 6
  if (courage === 'cowardly') return r < 0.25 ? 'swipe' : 'fight';
  return 'fight';
}

function getCornucopiaMoveChance(
  teamSize: number,
  courage: TributeState['courage']
): number {
  if (teamSize === 1) {
    return courage === 'cowardly' ? 0 : courage === 'neutral' ? 0.1 : 0.2;
  }
  if (teamSize === 2) {
    return courage === 'cowardly' ? 0.05 : courage === 'neutral' ? 0.15 : 0.25;
  }
  if (teamSize === 3) {
    return courage === 'cowardly' ? 0.1 : courage === 'neutral' ? 0.2 : 0.3;
  }
  if (teamSize === 4) {
    return courage === 'cowardly' ? 0.2 : courage === 'neutral' ? 0.25 : 0.3;
  }
  return courage === 'cowardly' ? 0.25 : courage === 'neutral' ? 0.3 : 0.35;
}

function getActiveParties(state: EngineState): TributeState[][] {
  const seenTeams = new Set<string>();
  const parties: TributeState[][] = [];
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t.alive) continue;
    if (t.teamId && state.teams[t.teamId]) {
      if (!seenTeams.has(t.teamId)) {
        seenTeams.add(t.teamId);
        const members = getTeamMembers(state, t.teamId);
        if (members.length > 0) parties.push(members);
      }
    } else {
      parties.push([t]);
    }
  }
  return parties;
}

function setPartyLocation(
  state: EngineState,
  party: TributeState[],
  loc: LocationId
): void {
  const targetLoc: LocationId = state.finalEventOccurred ? 'cornucopia' : loc;
  const teamIds = new Set<string>();
  for (const m of party) {
    if (m.alive) m.location = targetLoc;
    if (m.teamId) teamIds.add(m.teamId);
  }
  for (const teamId of teamIds) {
    const team = state.teams[teamId];
    if (team) {
      team.location = targetLoc;
      for (const memberId of team.memberIds) {
        const mem = state.tributes[memberId];
        if (mem && mem.alive) mem.location = targetLoc;
      }
    }
  }
}

export function createInitialSimulation(
  setups: TributeSetup[],
  configOverrides?: Partial<SimulationConfig>
): {
  engineState: EngineState;
  initialPage: SimulationPage;
} {
  const rawPerDistrict = Math.round(setups.length / 12);
  const tributesPerDistrict: TributesPerDistrict =
    rawPerDistrict >= 8
      ? 8
      : rawPerDistrict >= 6
      ? 6
      : (Math.max(1, Math.min(4, rawPerDistrict)) as 1 | 2 | 3 | 4);
  const resolvedConfig: SimulationConfig = {
    ...getDefaultSimulationConfig(tributesPerDistrict),
    ...configOverrides,
  };

  const sortedSetups = [...setups].sort((a, b) =>
    a.district !== b.district ? a.district - b.district : a.slot - b.slot
  );

  const tributes: Record<string, TributeState> = {};
  const tributeOrder: string[] = [];

  const hungerThresholds = [36, 41, 45, 50, 54];
  const thirstThresholds = [4, 4, 5, 5, 6];

  for (const s of sortedSetups) {
    const combatStatPreference =
      s.str > s.dex ? 'strength' : s.dex > s.str ? 'dex' : 'either';

    tributes[s.id] = {
      id: s.id,
      district: s.district,
      slot: s.slot,
      name: s.name.trim(),
      pronouns: s.pronouns,
      morality: s.morality,
      courage: s.courage,
      initialStr: s.str,
      initialDex: s.dex,
      initialInt: s.int,
      initialCha: s.cha,
      str: s.str,
      dex: s.dex,
      int: s.int,
      cha: s.cha,
      combatStatPreference,
      alive: true,
      kills: 0,
      deathOrder: null,
      causeOfDeath: null,
      deathPhaseLabel: null,
      killedById: null,
      location: 'cornucopia',
      teamId: null,
      formerBetrayedIds: [],
      weaponId: 'fists',
      armorId: 'none',
      treatedFood: 0,
      untreatedFood: 0,
      untreatedGrooslingFood: 0,
      treatedWater: 2,
      untreatedWater: 0,
      bandages: 0,
      antipsychotics: 0,
      nightlockBerries: resolvedConfig.nightlockForAll ? 1 : 0,
      trap: null,
      hunger: 0,
      thirst: 0,
      hungerThreshold: hungerThresholds[s.str] ?? 36,
      thirstThreshold: thirstThresholds[s.str] ?? 4,
      insanityPoints: 0,
      insanityThreshold: 2 + s.int,
      criticalInjuries: [],
      loverId: null,
      wasEverInRomance: false,
      cheatedOnById: null,
      cheatedWithId: null,
      killedLoverOfIds: [],
      donationFund: 0,
    };
    tributeOrder.push(s.id);
  }

  const state: EngineState = {
    config: resolvedConfig,
    dayNumber: 1,
    pendingPhase: { type: 'day', dayNumber: 1, skipRandomEvent: true },
    tributes,
    tributeOrder,
    teams: {},
    cornucopiaWeapons: [],
    cornucopiaArmors: [],
    pendingMineHolderId: null,
    deathLog: [],
    deathsThisCycle: [],
    romanceHistory: [],
    arenaEventHistory: [],
    teamHistory: [],
    betrayalHistory: [],
    finalEventOccurred: false,
    gameOver: false,
    victorIds: [],
    victoryMessage: '',
  };

  formInitialTeams(state);
  spawnCornucopiaLoot(state);

  // Run Bloodbath (Day 1)
  const logs: LogEntry[] = [];
  const phaseLabel = 'The Bloodbath';

  // Announce initial alliances
  const teamList = Object.values(state.teams);
  if (teamList.length > 0) {
    for (const tm of teamList) {
      const leader = state.tributes[tm.leaderId];
      const members = tm.memberIds.map((id) => state.tributes[id].name);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Before the gong sounds, an alliance forms led by ${leader.name} (${formatNameList(members)}).`,
        involvedIds: tm.memberIds,
      });
    }
  }

  const parties = getActiveParties(state);
  const runners: TributeState[][] = [];
  const swipersAll: TributeState[] = [];
  const fightersAll: TributeState[] = [];

  for (const party of parties) {
    const leader = getPartyLeader(state, party);
    const dec = getBloodbathDecision(party.length, leader.courage);
    if (dec === 'run') {
      runners.push(party);
    } else if (dec === 'swipe') {
      swipersAll.push(...party);
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${formatTributeNames(party)} ${pv(party, 'dashes', 'dash')} toward the Cornucopia to swipe a weapon and flee.`,
        involvedIds: party.map((p) => p.id),
      });
    } else {
      fightersAll.push(...party);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${formatTributeNames(party)} ${pv(party, 'charges', 'charge')} straight into the Cornucopia to fight for control!`,
        involvedIds: party.map((p) => p.id),
      });
    }
  }

  const outerRegions: LocationId[] = ['forest', 'field', 'lake'];
  for (const rParty of runners) {
    const dest = pickRandom(outerRegions);
    setPartyLocation(state, rParty, dest);
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: `${formatTributeNames(rParty)} ${pv(rParty, 'retreats', 'retreat')} immediately from the Cornucopia into ${LOCATION_LABELS[dest]}.`,
      involvedIds: rParty.map((p) => p.id),
    });
  }

  // Weapon grab by highest dex among swipers & fighters (random tiebreak)
  const grabbers = shuffle([...swipersAll, ...fightersAll]).sort(
    (a, b) => b.dex - a.dex
  );
  for (const g of grabbers) {
    const usable = state.cornucopiaWeapons.filter((wId) => canUseWeapon(g, wId));
    if (usable.length > 0) {
      const picked = pickRandom(usable);
      const idx = state.cornucopiaWeapons.indexOf(picked);
      if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
      g.weaponId = picked;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${g.name} snatches a ${WEAPONS[picked].name.toLowerCase()} from the Cornucopia cache.`,
        involvedIds: [g.id],
      });
    }
  }

  // Determine which swipers escape immediately (dex > all fighters) vs forced into round 1
  const maxFighterDex =
    fightersAll.length > 0 ? Math.max(...fightersAll.map((f) => f.dex)) : -99;

  const immediateEscapingSwipers: TributeState[] = [];
  const engagedSwipers: TributeState[] = [];

  for (const sw of swipersAll) {
    if (fightersAll.length === 0 || sw.dex > maxFighterDex) {
      immediateEscapingSwipers.push(sw);
    } else {
      engagedSwipers.push(sw);
    }
  }

  // Group immediate escaping swipers by team so teammates stay in same region
  const swiperEscapeTeamMap = new Map<string, LocationId>();
  for (const sw of immediateEscapingSwipers) {
    let dest: LocationId;
    if (sw.teamId && swiperEscapeTeamMap.has(sw.teamId)) {
      dest = swiperEscapeTeamMap.get(sw.teamId)!;
    } else {
      dest = pickRandom(outerRegions);
      if (sw.teamId) swiperEscapeTeamMap.set(sw.teamId, dest);
    }
    sw.location = dest;
    if (sw.teamId && state.teams[sw.teamId]) {
      state.teams[sw.teamId].location = dest;
    }
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: `With superior speed, ${sw.name} escapes the Cornucopia into ${LOCATION_LABELS[dest]} before fighting erupts.`,
      involvedIds: [sw.id],
    });
  }

  // Check if engaged swipers still fight if there are fighters (or multiple swiper groups)
  let bloodbathWinners: TributeState[] = [];
  if (fightersAll.length > 0 || engagedSwipers.length > 0) {
    const result = resolveChaoticFight(
      state,
      fightersAll,
      engagedSwipers,
      logs,
      phaseLabel,
      {
        allowCornucopiaMidLoot: true,
        escapeLocations: outerRegions,
      }
    );
    bloodbathWinners = result.winningParty;

    // Ensure any escaped swiper teammates share location with team if needed
    for (const sw of result.escapedSwipers) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${sw.name} breaks away after the first clash and flees into ${LOCATION_LABELS[sw.location]}.`,
        involvedIds: [sw.id],
      });
    }
  }

  // Experience Bloodbath insanity check (50% for everyone who swiped or fought)
  const bloodbathParticipants = [...swipersAll, ...fightersAll].filter((t) => t.alive);
  for (const p of bloodbathParticipants) {
    if (rollChance(0.5)) {
      addInsanityPoints(
        state,
        p,
        1,
        `The carnage of the Bloodbath shakes ${p.name}`,
        logs,
        phaseLabel
      );
    }
  }

  // Winner stocks up on everything at the Cornucopia
  const finalBloodbathWinners = bloodbathWinners.filter((w) => w.alive);
  if (finalBloodbathWinners.length > 0) {
    const leader = getPartyLeader(state, finalBloodbathWinners);
    const ordered = [
      leader,
      ...shuffle(finalBloodbathWinners.filter((w) => w.id !== leader.id)),
    ];

    const healingEnabled = state.config.healingCriticalInjuriesEnabled;
    for (const w of ordered) {
      const wRes = chooseBestWeaponFromPool(w, state.cornucopiaWeapons, true);
      w.weaponId = wRes.chosenId;
      state.cornucopiaWeapons = wRes.remainingPool;

      const aRes = chooseBestArmorFromPool(w, state.cornucopiaArmors);
      w.armorId = aRes.chosenId;
      state.cornucopiaArmors = aRes.remainingPool;

      if (healingEnabled) {
        w.antipsychotics += 1;
      }
      w.bandages += 2;
      addFoodToTribute(w, 15, true);
      w.treatedWater = 2;
      w.untreatedWater = 0;
    }

    const mineHolder = [...ordered].sort((a, b) => b.int - a.int)[0];
    state.pendingMineHolderId = mineHolder.id;

    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(ordered)} ${pv(ordered, 'claims', 'claim')} victory at the Cornucopia, stocking up on the best weapons and armor, 5 days of rations, bandages, ${healingEnabled ? 'antipsychotic pills, ' : ''}and mines (${mineHolder.name} takes the mines).`,
      involvedIds: ordered.map((w) => w.id),
    });

    // 50% chance of staying at Cornucopia or leaving
    if (rollChance(0.5)) {
      const dest = pickRandom(outerRegions);
      setPartyLocation(state, ordered, dest);
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${formatTributeNames(ordered)} ${pv(ordered, 'packs', 'pack')} ${ordered.length === 1 ? getPronouns(ordered[0]).poss : 'their'} spoils and ${pv(ordered, 'heads', 'head')} into ${LOCATION_LABELS[dest]}.`,
        involvedIds: ordered.map((w) => w.id),
      });
    } else {
      setPartyLocation(state, ordered, 'cornucopia');
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${formatTributeNames(ordered)} ${pv(ordered, 'decides', 'decide')} to hold the Cornucopia as ${ordered.length === 1 ? getPronouns(ordered[0]).poss : 'their'} base.`,
        involvedIds: ordered.map((w) => w.id),
      });
    }
  }

  checkSameTeamOrEndgame(state, logs, phaseLabel);

  const initialPage: SimulationPage = {
    id: nextId('page'),
    kind: 'bloodbath',
    title: 'The Bloodbath — Day 1',
    subtitle: 'Tributes launch off their pedestals around the Cornucopia.',
    dayNumber: 1,
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };

  return { engineState: state, initialPage };
}

function checkSameTeamOrEndgame(
  state: EngineState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);

  if (living.length === 0) {
    state.gameOver = true;
    state.victorIds = [];
    state.victoryMessage = 'Every tribute in the arena has perished. There is no victor.';
    return true;
  }

  if (living.length === 1) {
    state.gameOver = true;
    state.victorIds = [living[0].id];
    state.victoryMessage = `${living[0].name} of District ${living[0].district} is the sole survivor and Victor of the Hunger Games!`;
    return true;
  }

  // Check if all living tributes are on the SAME team
  const firstTeamId = living[0].teamId;
  const allSameTeam =
    firstTeamId !== null && living.every((t) => t.teamId === firstTeamId);

  if (!allSameTeam) return false;

  // If 3 or more on the same team: free-for-all until 2, 1, or 0 remain
  if (living.length >= 3) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `With no enemies left in the arena, the final ${living.length} allies (${formatTributeNames(living)}) turn on one another in a desperate free-for-all!`,
      involvedIds: living.map((l) => l.id),
    });

    // Break team so each fights for themselves until <= 2 left
    const oldTeamId = firstTeamId;
    delete state.teams[oldTeamId];
    endTeamRecord(
      state,
      oldTeamId,
      phaseLabel,
      'turned on each other in the finale'
    );
    for (const m of living) m.teamId = null;

    let remaining = [...living];
    while (remaining.length >= 3) {
      const shuffled = shuffle(remaining);
      const a = shuffled[0];
      const b = shuffled[1];
      resolveTeamVsTeamCombat(state, [a], [b], logs, phaseLabel);
      remaining = remaining.filter((t) => t.alive);
    }

    if (remaining.length === 0) {
      state.gameOver = true;
      state.victorIds = [];
      state.victoryMessage = 'All remaining tributes perished in the final clash. There is no victor.';
      return true;
    }
    if (remaining.length === 1) {
      state.gameOver = true;
      state.victorIds = [remaining[0].id];
      state.victoryMessage = `${remaining[0].name} of District ${remaining[0].district} emerges as the sole Victor!`;
      return true;
    }

    // Re-evaluate the final 2 survivors
    return resolveFinalTwoTributes(state, remaining[0], remaining[1], logs, phaseLabel, true);
  }

  // Exactly 2 living tributes on the same team
  return resolveFinalTwoTributes(state, living[0], living[1], logs, phaseLabel, true);
}

function resolveFinalTwoTributes(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  wereAllies: boolean
): boolean {
  const inRomance = tA.loverId === tB.id && tB.loverId === tA.id;
  const effA = getEffectiveMorality(tA);
  const effB = getEffectiveMorality(tB);
  const hasNightlock = tA.nightlockBerries > 0 || tB.nightlockBerries > 0;
  const killedEachOthersLover =
    tA.killedLoverOfIds.includes(tB.id) || tB.killedLoverOfIds.includes(tA.id);

  if (inRomance) {
    if (effA === 'evil' && effB !== 'evil') {
      const wep = WEAPONS[tA.weaponId] || WEAPONS.fists;
      const surpriseMsg =
        wep.style === 'ranged' || wep.style === 'unarmed'
          ? `${tA.name} embraces ${tB.name} closely—then ruthlessly chokes ${getPronouns(tB).obj} out by surprise!`
          : `${tA.name} draws ${tB.name} into an embrace, then stabs ${getPronouns(tB).obj} fatally with ${getPronouns(tA).poss} ${wep.name.toLowerCase()}!`;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: surpriseMsg,
        involvedIds: [tA.id, tB.id],
      });
      recordBetrayal(state, {
        phaseLabel,
        betrayer: tA,
        kind: 'lover_finale_betrayal',
        summary: `${tA.name} betrayed and killed ${getPronouns(tB).poss} lover ${tB.name} in the finale.`,
        targets: [tB],
      });
      killTribute(
        state,
        tB,
        `betrayed and killed by ${getPronouns(tB).poss} lover ${tA.name}`,
        phaseLabel,
        logs,
        tA.id
      );
      state.gameOver = true;
      state.victorIds = [tA.id];
      state.victoryMessage = `${tA.name} of District ${tA.district} wins the Hunger Games by betraying ${tB.name}!`;
      return true;
    }

    if (effB === 'evil' && effA !== 'evil') {
      const wep = WEAPONS[tB.weaponId] || WEAPONS.fists;
      const surpriseMsg =
        wep.style === 'ranged' || wep.style === 'unarmed'
          ? `${tB.name} embraces ${tA.name} closely—then ruthlessly chokes ${getPronouns(tA).obj} out by surprise!`
          : `${tB.name} draws ${tA.name} into an embrace, then kills ${getPronouns(tA).obj} by surprise with ${getPronouns(tB).poss} ${wep.name.toLowerCase()}!`;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: surpriseMsg,
        involvedIds: [tB.id, tA.id],
      });
      recordBetrayal(state, {
        phaseLabel,
        betrayer: tB,
        kind: 'lover_finale_betrayal',
        summary: `${tB.name} betrayed and killed ${getPronouns(tA).poss} lover ${tA.name} in the finale.`,
        targets: [tA],
      });
      killTribute(
        state,
        tA,
        `betrayed and killed by ${getPronouns(tA).poss} lover ${tB.name}`,
        phaseLabel,
        logs,
        tB.id
      );
      state.gameOver = true;
      state.victorIds = [tB.id];
      state.victoryMessage = `${tB.name} of District ${tB.district} wins the Hunger Games by betraying ${tA.name}!`;
      return true;
    }

    if (effA === 'evil' && effB === 'evil') {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `Both ${tA.name} and ${tB.name} refuse to yield and turn their romance into a final duel to the death!`,
        involvedIds: [tA.id, tB.id],
      });
      if (tA.teamId && state.teams[tA.teamId]) {
        const tmId = tA.teamId;
        delete state.teams[tmId];
        endTeamRecord(state, tmId, phaseLabel, 'turned on each other in the finale');
      }
      tA.teamId = null;
      tB.teamId = null;
      while (tA.alive && tB.alive) {
        resolveTeamVsTeamCombat(state, [tA], [tB], logs, phaseLabel);
      }
      const survivors = [tA, tB].filter((t) => t.alive);
      state.gameOver = true;
      state.victorIds = survivors.map((s) => s.id);
      state.victoryMessage =
        survivors.length === 1
          ? `${survivors[0].name} of District ${survivors[0].district} wins the Hunger Games!`
          : 'Both final tributes perished simultaneously. There is no victor.';
      return true;
    }

    // Both good or neutral in romance
    if (hasNightlock) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${tA.name} and ${tB.name} hold out poisonous nightlock berries and threaten double suicide rather than kill each other. The Gamemakers frantically halt the Games and crown both as co-victors!`,
        involvedIds: [tA.id, tB.id],
      });
      state.gameOver = true;
      state.victorIds = [tA.id, tB.id];
      state.victoryMessage = `${tA.name} (District ${tA.district}) and ${tB.name} (District ${tB.district}) are crowned joint Victors of the Hunger Games!`;
      return true;
    } else {
      return resolveStandoffByStarvation(state, tA, tB, logs, phaseLabel);
    }
  }

  // Not in romance, same team
  if (wereAllies && effA === 'good' && effB === 'good' && !killedEachOthersLover) {
    if (hasNightlock) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Refusing to turn on each other, ${tA.name} and ${tB.name} threaten to swallow nightlock berries together so there will be no victor. Both are declared co-victors!`,
        involvedIds: [tA.id, tB.id],
      });
      state.gameOver = true;
      state.victorIds = [tA.id, tB.id];
      state.victoryMessage = `${tA.name} (District ${tA.district}) and ${tB.name} (District ${tB.district}) are crowned joint Victors of the Hunger Games!`;
      return true;
    } else {
      return resolveStandoffByStarvation(state, tA, tB, logs, phaseLabel);
    }
  }

  // Otherwise fight to the death
  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: `Only ${tA.name} and ${tB.name} remain. The former allies turn on each other for the final fight!`,
    involvedIds: [tA.id, tB.id],
  });
  if (tA.teamId && state.teams[tA.teamId]) {
    const tmId = tA.teamId;
    delete state.teams[tmId];
    endTeamRecord(state, tmId, phaseLabel, 'turned on each other in the finale');
  }
  tA.teamId = null;
  tB.teamId = null;
  while (tA.alive && tB.alive) {
    resolveTeamVsTeamCombat(state, [tA], [tB], logs, phaseLabel);
  }
  const survivors = [tA, tB].filter((t) => t.alive);
  state.gameOver = true;
  state.victorIds = survivors.map((s) => s.id);
  state.victoryMessage =
    survivors.length === 1
      ? `${survivors[0].name} of District ${survivors[0].district} is the Victor of the Hunger Games!`
      : 'Both final tributes perished simultaneously. There is no victor.';
  return true;
}

function resolveStandoffByStarvation(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  logs.push({
    id: nextId('log'),
    category: 'social',
    text: `${tA.name} and ${tB.name} refuse to fight each other and sit together at the Cornucopia, waiting for hunger and natural causes to decide the victor.`,
    involvedIds: [tA.id, tB.id],
  });

  // Simulate nights sitting at Cornucopia (unlimited water at Cornucopia, only food runs out -> hunger)
  let safety = 0;
  let calledOffForDualDeath = false;
  let staleRounds = 0;

  while (
    state.tributes[tA.id].alive &&
    state.tributes[tB.id].alive &&
    safety < 200
  ) {
    safety += 1;
    const prevInjA = state.tributes[tA.id].criticalInjuries.length;
    const prevInjB = state.tributes[tB.id].criticalInjuries.length;

    const preview = deepCloneState(state);
    const pA = preview.tributes[tA.id];
    const pB = preview.tributes[tB.id];
    const stepLogs: LogEntry[] = [];
    const standoffLabel = `${phaseLabel} (Standoff)`;

    pA.treatedWater = 2;
    pB.treatedWater = 2;
    eatAndDrinkForTribute(preview, pA, stepLogs, standoffLabel);
    eatAndDrinkForTribute(preview, pB, stepLogs, standoffLabel);
    processHealingHalfDay(preview, stepLogs, standoffLabel);

    if (!pA.alive && !pB.alive) {
      calledOffForDualDeath = true;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `On the brink of both ${pA.name} and ${pB.name} perishing on the same night, the Gamemakers frantically call off the Games and crown both survivors as co-victors!`,
        involvedIds: [tA.id, tB.id],
      });
      break;
    }

    Object.assign(state, preview);
    logs.push(...stepLogs);

    const curAState = state.tributes[tA.id];
    const curBState = state.tributes[tB.id];
    const curInjA = curAState.criticalInjuries.length;
    const curInjB = curBState.criticalInjuries.length;
    if (getTotalFood(curAState) <= 0 && getTotalFood(curBState) <= 0 && curInjA === prevInjA && curInjB === prevInjB) {
      staleRounds += 1;
    } else {
      staleRounds = 0;
    }

    // If neither can die from starvation/injuries (e.g., starvation death off or unlimited injury cap), break the stalemate
    if (
      curAState.alive &&
      curBState.alive &&
      (!state.config.starvationDeathEnabled || state.config.criticalInjuryLimit === null) &&
      staleRounds >= 8
    ) {
      break;
    }
  }

  const curA = state.tributes[tA.id];
  const curB = state.tributes[tB.id];

  if (calledOffForDualDeath) {
    state.gameOver = true;
    state.victorIds = [curA.id, curB.id];
    state.victoryMessage = `${curA.name} (District ${curA.district}) and ${curB.name} (District ${curB.district}) are crowned joint Victors of the Hunger Games!`;
    return true;
  }

  if (curA.alive && curB.alive) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `Seeing that neither ${curA.name} nor ${curB.name} will perish from waiting it out, the Gamemakers force them to fight to the death!`,
      involvedIds: [curA.id, curB.id],
    });
    if (curA.teamId && state.teams[curA.teamId]) {
      const tmId = curA.teamId;
      delete state.teams[tmId];
      endTeamRecord(state, tmId, phaseLabel, 'forced to fight in the finale');
    }
    curA.teamId = null;
    curB.teamId = null;
    while (curA.alive && curB.alive) {
      resolveTeamVsTeamCombat(state, [curA], [curB], logs, phaseLabel);
    }
  }

  const survivors = [curA, curB].filter((t) => t.alive);
  state.gameOver = true;
  state.victorIds = survivors.map((s) => s.id);
  if (survivors.length === 1) {
    state.victoryMessage = `${survivors[0].name} of District ${survivors[0].district} outlasts ${survivors[0].id === curA.id ? curB.name : curA.name} and becomes the Victor!`;
  } else {
    state.victoryMessage = 'Both final tributes perished simultaneously. There is no victor.';
  }
  return true;
}

function runArenaDisasterOrRestock(
  state: EngineState,
  dayNumber: number,
  isNight: boolean
): SimulationPage | null {
  const eventChance = state.config.eventChance / 100;
  if (!rollChance(eventChance)) return null;

  const phaseLabel = `Arena Event (${isNight ? 'Night' : 'Day'} ${dayNumber})`;
  const deathsBefore = state.deathLog.length;
  const logs: LogEntry[] = [];
  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  if (rollChance(0.25)) {
    // RESTOCK EVENT
    spawnCornucopiaLoot(state);
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `A massive Restock siren echoes across the arena! Fresh weapons, armor, rations, ${healingEnabled ? 'bandages, and antipsychotic pills' : 'and bandages'} appear at the Cornucopia.`,
    });

    const parties = getActiveParties(state);
    const alreadyAtCornucopia: TributeState[][] = [];
    const travelersSwiping: TributeState[] = [];
    const travelersFighting: TributeState[] = [];
    const injuryCap = state.config.criticalInjuryLimit;

    for (const party of parties) {
      const healthy = party.filter((m) =>
        injuryCap === null ? true : m.criticalInjuries.length < Math.max(1, injuryCap - 1)
      );
      if (healthy.length === 0) {
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(party)} ${pv(party, 'is', 'are')} too critically injured to risk going to the Restock.`,
          involvedIds: party.map((p) => p.id),
        });
        continue;
      }

      const leader = getPartyLeader(state, healthy);
      const dec = getRestockDecision(healthy.length, leader.courage);

      if (party[0].location === 'cornucopia') {
        alreadyAtCornucopia.push(healthy);
        // Stock up immediately before others arrive
        const ordered = [
          leader,
          ...shuffle(healthy.filter((h) => h.id !== leader.id)),
        ];
        for (const h of ordered) {
          const wRes = chooseBestWeaponFromPool(h, state.cornucopiaWeapons, true);
          h.weaponId = wRes.chosenId;
          state.cornucopiaWeapons = wRes.remainingPool;
          const aRes = chooseBestArmorFromPool(h, state.cornucopiaArmors);
          h.armorId = aRes.chosenId;
          state.cornucopiaArmors = aRes.remainingPool;
          if (h.bandages === 0) h.bandages += 1;
          if (healingEnabled && h.antipsychotics === 0) h.antipsychotics += 1;
          addFoodToTribute(h, 15, true);
          h.treatedWater = 2;
        }
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `Already camped at the Cornucopia, ${formatTributeNames(ordered)} immediately ${pv(ordered, 'stocks', 'stock')} up on the Restock supplies.`,
          involvedIds: ordered.map((h) => h.id),
        });
        if (!state.finalEventOccurred && (dec === 'run' || dec === 'swipe')) {
          const dest = pickRandom(['forest', 'field', 'lake'] as LocationId[]);
          setPartyLocation(state, party, dest);
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `Having grabbed what ${ordered.length === 1 ? `${getPronouns(ordered[0]).subj} ${v(ordered[0], 'needs', 'need')}` : 'they need'}, ${formatTributeNames(ordered)} ${pv(ordered, 'slips', 'slip')} out into ${LOCATION_LABELS[dest]} before rivals arrive.`,
            involvedIds: ordered.map((h) => h.id),
          });
        } else {
          travelersFighting.push(...healthy);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: state.finalEventOccurred
              ? `${formatTributeNames(ordered)} ${pv(ordered, 'cannot', 'cannot')} leave the Cornucopia and ${pv(ordered, 'stays', 'stay')} to fight any challengers!`
              : `${formatTributeNames(ordered)} ${pv(ordered, 'stays', 'stay')} at the Cornucopia to fight any challengers!`,
            involvedIds: ordered.map((h) => h.id),
          });
        }
      } else {
        if (dec === 'run') {
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${formatTributeNames(healthy)} ${pv(healthy, 'ignores', 'ignore')} the Restock and ${pv(healthy, 'stays', 'stay')} hidden.`,
            involvedIds: healthy.map((h) => h.id),
          });
        } else if (dec === 'swipe') {
          setPartyLocation(state, healthy, 'cornucopia');
          travelersSwiping.push(...healthy);
          if (
            healthy.some(
              (h) => h.bandages === 0 || (healingEnabled && h.antipsychotics === 0)
            )
          ) {
            for (const h of healthy) {
              if (h.bandages === 0) h.bandages += 1;
              if (healingEnabled && h.antipsychotics === 0) h.antipsychotics += 1;
              if (h.weaponId === 'fists') {
                const usable = state.cornucopiaWeapons.filter((w) => canUseWeapon(h, w));
                if (usable.length > 0) {
                  const chosen = pickRandom(usable);
                  const idx = state.cornucopiaWeapons.indexOf(chosen);
                  if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
                  h.weaponId = chosen;
                }
              }
              addFoodToTribute(h, 3, true);
              addWaterToTribute(h, 1, true);
            }
          }
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${formatTributeNames(healthy)} ${pv(healthy, 'rushes', 'rush')} the Cornucopia to swipe food, water, medicine, and spare gear.`,
            involvedIds: healthy.map((h) => h.id),
          });
        } else {
          setPartyLocation(state, healthy, 'cornucopia');
          for (const h of healthy) {
            if (h.weaponId === 'fists') {
              const usable = state.cornucopiaWeapons.filter((w) => canUseWeapon(h, w));
              if (usable.length > 0) {
                const chosen = pickRandom(usable);
                const idx = state.cornucopiaWeapons.indexOf(chosen);
                if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
                h.weaponId = chosen;
              }
            }
          }
          travelersFighting.push(...healthy);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${formatTributeNames(healthy)} ${pv(healthy, 'marches', 'march')} on the Cornucopia to contest the Restock!`,
            involvedIds: healthy.map((h) => h.id),
          });
        }
      }
    }

    const maxFighterDex =
      travelersFighting.length > 0
        ? Math.max(...travelersFighting.map((f) => f.dex))
        : -99;
    const outerRegions: LocationId[] = ['forest', 'field', 'lake'];
    const engagedSwipers: TributeState[] = [];

    for (const sw of travelersSwiping) {
      if (!state.finalEventOccurred && (travelersFighting.length === 0 || sw.dex > maxFighterDex)) {
        const dest = pickRandom(outerRegions);
        sw.location = dest;
        if (sw.teamId && state.teams[sw.teamId]) state.teams[sw.teamId].location = dest;
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${sw.name} escapes the Restock swiftly into ${LOCATION_LABELS[dest]} without being intercepted.`,
          involvedIds: [sw.id],
        });
      } else {
        engagedSwipers.push(sw);
      }
    }

    let winners: TributeState[] = [];
    if (travelersFighting.length > 0 || engagedSwipers.length > 0) {
      const res = resolveChaoticFight(
        state,
        travelersFighting,
        engagedSwipers,
        logs,
        phaseLabel,
        {
          allowCornucopiaMidLoot: true,
          escapeLocations: state.finalEventOccurred ? undefined : outerRegions,
        }
      );
      winners = res.winningParty;
    }

    const activeParticipants = [...travelersSwiping, ...travelersFighting].filter(
      (t) => t.alive
    );
    for (const p of activeParticipants) {
      if (rollChance(0.5)) {
        addInsanityPoints(
          state,
          p,
          1,
          `The chaos of the Cornucopia Restock rattles ${p.name}`,
          logs,
          phaseLabel
        );
      }
    }

    const aliveWinners = winners.filter((w) => w.alive);
    if (aliveWinners.length > 0) {
      const leader = getPartyLeader(state, aliveWinners);
      const ordered = [
        leader,
        ...shuffle(aliveWinners.filter((w) => w.id !== leader.id)),
      ];
      for (const w of ordered) {
        const wRes = chooseBestWeaponFromPool(w, state.cornucopiaWeapons, true);
        w.weaponId = wRes.chosenId;
        state.cornucopiaWeapons = wRes.remainingPool;
        const aRes = chooseBestArmorFromPool(w, state.cornucopiaArmors);
        w.armorId = aRes.chosenId;
        state.cornucopiaArmors = aRes.remainingPool;
        if (w.bandages === 0) w.bandages += 1;
        if (healingEnabled && w.antipsychotics === 0) w.antipsychotics += 1;
        addFoodToTribute(w, 15, true);
        w.treatedWater = 2;
      }
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${formatTributeNames(ordered)} ${pv(ordered, 'wins', 'win')} the Restock clash and ${pv(ordered, 'claims', 'claim')} the remaining Cornucopia gear and rations.`,
        involvedIds: ordered.map((w) => w.id),
      });
    }

    state.arenaEventHistory.push({
      id: nextId('evt'),
      name: 'Cornucopia Restock',
      phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
      locationLabel: 'Cornucopia',
      deathsCount: state.deathLog.length - deathsBefore,
    });

    return {
      id: nextId('page'),
      kind: 'event',
      title: `Arena Event — Cornucopia Restock`,
      subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Event`,
      dayNumber,
      entries: logs,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
    };
  }

  // DISASTER EVENT (Fire Storm in Forest, Acidic Fog in Lake, Dust Storm in Field)
  const regionMap: { loc: LocationId; eventName: string; verbDeath: string }[] = [
    { loc: 'forest', eventName: 'Fire Storm', verbDeath: 'burned to death in a fire storm' },
    { loc: 'lake', eventName: 'Acidic Fog', verbDeath: 'dissolved in corrosive acidic fog' },
    { loc: 'field', eventName: 'Dust Storm', verbDeath: 'suffocated in a choking dust storm' },
  ];

  const raffle: (typeof regionMap)[number][] = [];
  for (const reg of regionMap) {
    const inRegion = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t.alive && t.location === reg.loc);
    if (inRegion.length === 0) continue;
    const minCha = Math.min(...inRegion.map((t) => t.cha));
    const entries = 5 - minCha; // -2->7, -1->6, 0->5, ..., 4->1
    for (let i = 0; i < entries; i++) raffle.push(reg);
  }

  if (raffle.length === 0) return null;

  const chosenEvent = pickRandom(raffle);
  const victims = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive && t.location === chosenEvent.loc);

  logs.push({
    id: nextId('log'),
    category: 'hazard',
    text: `Gamemakers unleash a sudden ${chosenEvent.eventName} across ${LOCATION_LABELS[chosenEvent.loc]}!`,
    involvedIds: victims.map((v) => v.id),
  });

  const otherOuter: LocationId[] = (['forest', 'field', 'lake'] as LocationId[]).filter(
    (l) => l !== chosenEvent.loc
  );

  const partyDestMap = new Map<string, LocationId>();

  for (const vic of victims) {
    const d = Math.max(-4, Math.min(4, vic.dex));
    const deathChance = 0.3 - d * 0.05; // -4->50%, ..., 4->10%
    const injuryChance = d < 0 ? 1 - deathChance : 0.6 - d * 0.1; // -4..0 -> rest, 1->50%, 2->40%, 3->30%, 4->20%
    const r = Math.random();

    if (r < deathChance) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `${vic.name} fails to outrun the ${chosenEvent.eventName.toLowerCase()} and ${chosenEvent.loc === 'forest' ? 'is consumed by the flames' : chosenEvent.loc === 'lake' ? 'is dissolved by the toxic fog' : 'suffocates in the blinding storm'}.`,
        involvedIds: [vic.id],
      });
      killTribute(state, vic, chosenEvent.verbDeath, phaseLabel, logs);
    } else if (r < deathChance + injuryChance) {
      if (chosenEvent.loc === 'field') {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${vic.name} escapes the dust storm, but inhales toxic particulate and contracts valley fever.`,
          involvedIds: [vic.id],
        });
        applyCriticalInjury(
          state,
          vic,
          {
            id: nextId('inj'),
            kind: 'illness',
            illnessSubtype: 'valley fever',
            daysRemaining: 4 - vic.initialStr * 0.5,
          },
          logs,
          phaseLabel
        );
      } else {
        const part = chooseWoundBodyPart(vic);
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${vic.name} escapes ${LOCATION_LABELS[chosenEvent.loc]} with severe ${chosenEvent.loc === 'forest' ? 'fire' : 'chemical'} burns across ${getPronouns(vic).poss} ${part === 'stomach' ? 'torso' : part}.`,
          involvedIds: [vic.id],
        });
        applyCriticalInjury(
          state,
          vic,
          {
            id: nextId('inj'),
            kind: 'wound',
            bodyPart: part,
            woundType: 'burn',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(vic.initialStr),
          },
          logs,
          phaseLabel
        );
      }
    } else {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `${vic.name} sprints out of ${LOCATION_LABELS[chosenEvent.loc]} completely unharmed.`,
        involvedIds: [vic.id],
      });
    }

    if (vic.alive) {
      let dest: LocationId;
      if (vic.teamId && partyDestMap.has(vic.teamId)) {
        dest = partyDestMap.get(vic.teamId)!;
      } else {
        dest = pickRandom(otherOuter);
        if (vic.teamId) partyDestMap.set(vic.teamId, dest);
      }
      vic.location = dest;
      if (vic.teamId && state.teams[vic.teamId]) {
        state.teams[vic.teamId].location = dest;
      }

      if (rollChance(0.5)) {
        addInsanityPoints(
          state,
          vic,
          1,
          `Surviving the ${chosenEvent.eventName.toLowerCase()} leaves ${vic.name} deeply rattled`,
          logs,
          phaseLabel
        );
      }
    }
  }

  state.arenaEventHistory.push({
    id: nextId('evt'),
    name: chosenEvent.eventName,
    phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
    locationLabel: LOCATION_LABELS[chosenEvent.loc],
    deathsCount: state.deathLog.length - deathsBefore,
  });

  return {
    id: nextId('page'),
    kind: 'event',
    title: `Arena Event — ${chosenEvent.eventName}`,
    subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Hazard in ${LOCATION_LABELS[chosenEvent.loc]}`,
    dayNumber,
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };
}

function runFinalEventAndBattle(state: EngineState, dayNumber: number): SimulationPage {
  state.finalEventOccurred = true;
  const phaseLabel = `Final Event (Night ${dayNumber})`;
  const deathsBeforeFinal = state.deathLog.length;
  const logs: LogEntry[] = [];

  const finalTypes = [
    {
      id: 'mutts',
      title: 'Mutts Unleashed',
      intro: 'Packs of vicious Capitol muttations storm out of the treeline, forcing every surviving tribute onto the Cornucopia!',
      failText: 'is mauled to death by the mutts',
      cause: 'mauled to death by Capitol mutts',
      useStr: false,
    },
    {
      id: 'dome',
      title: 'Shrinking Barrier Dome',
      intro: 'The arena forcefield begins collapsing inward at lethal speed, driving all remaining tributes toward the Cornucopia!',
      failText: 'is caught by the shrinking dome and disintegrated',
      cause: 'disintegrated by the shrinking arena dome',
      useStr: false,
    },
    {
      id: 'flood',
      title: 'Flooded Arena',
      intro: 'Torrential floodwaters surge across the arena lowlands, swarming with carnivorous piranha-like fish as tributes scramble to the top of the Cornucopia!',
      failText: 'is dragged under and devoured by carnivorous fish',
      cause: 'eaten by carnivorous fish in the flooded arena',
      useStr: false,
    },
    {
      id: 'birds',
      title: 'Carnivorous Bird Swarm',
      intro: 'A darkening cloud of flesh-eating birds blankets the arena, avoiding only the Cornucopia clearing!',
      failText: 'is torn apart by the swarm of carnivorous birds',
      cause: 'devoured by a swarm of carnivorous birds',
      useStr: false,
    },
    {
      id: 'blizzard',
      title: 'Sudden Blizzard',
      intro: 'An Arctic whiteout freezes the outer regions while a radiant heat field warms only the Cornucopia center!',
      failText: 'collapses in the snow and freezes to death',
      cause: 'froze to death in the final blizzard',
      useStr: true,
    },
  ] as const;

  const chosen = pickRandom([...finalTypes]);
  logs.push({
    id: nextId('log'),
    category: 'hazard',
    text: chosen.intro,
  });

  const livingBefore = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);

  for (const t of livingBefore) {
    if (t.location === 'cornucopia') {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `Already positioned at the Cornucopia, ${t.name} climbs safely onto the summit.`,
        involvedIds: [t.id],
      });
    } else {
      const stat = Math.max(-4, Math.min(4, chosen.useStr ? t.str : t.dex));
      const deathChance = 0.3 - stat * 0.05; // -4->50%, ..., 4->10%
      if (rollChance(deathChance)) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${t.name} ${chosen.failText} before reaching the Cornucopia.`,
          involvedIds: [t.id],
        });
        killTribute(state, t, chosen.cause, phaseLabel, logs);
      } else {
        t.location = 'cornucopia';
        if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].location = 'cornucopia';
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${t.name} fights through the chaos and climbs onto the Cornucopia.`,
          involvedIds: [t.id],
        });
      }
    }

    if (t.alive && rollChance(0.5)) {
      addInsanityPoints(
        state,
        t,
        1,
        `The terror of the final event pushes ${t.name}'s nerves to the edge`,
        logs,
        phaseLabel
      );
    }
  }

  const survivorsAtSummit = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);

  if (survivorsAtSummit.length >= 2) {
    const distinctTeams = new Set(
      survivorsAtSummit.map((t) => t.teamId ?? `solo_${t.id}`)
    );
    if (distinctTeams.size > 1) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `Atop the golden Cornucopia, the final ${survivorsAtSummit.length} tributes engage in the decisive battle!`,
        involvedIds: survivorsAtSummit.map((t) => t.id),
      });
      resolveChaoticFight(state, survivorsAtSummit, [], logs, 'The Final Battle');
    }
  }

  const gameEnded = checkSameTeamOrEndgame(state, logs, 'The Final Battle');

  if (state.deathsThisCycle.length > 0) {
    state.pendingPhase = { type: 'fallen', dayNumber };
  } else if (gameEnded || state.gameOver) {
    state.pendingPhase = { type: 'results' };
  } else {
    state.dayNumber = dayNumber + 1;
    state.pendingPhase = { type: 'day', dayNumber: dayNumber + 1 };
  }

  state.arenaEventHistory.push({
    id: nextId('evt'),
    name: chosen.title,
    phaseLabel: `Night ${dayNumber}`,
    locationLabel: 'Entire Arena',
    isFinalEvent: true,
    deathsCount: state.deathLog.length - deathsBeforeFinal,
  });

  return {
    id: nextId('page'),
    kind: 'final_event',
    title: `Final Event — ${chosen.title}`,
    subtitle: `Night ${dayNumber} Finale at the Cornucopia`,
    dayNumber,
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };
}

function handlePartyMovement(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  if (state.finalEventOccurred) return false;
  const living = party.filter((p) => p.alive);
  if (living.length === 0) return false;

  const currentLoc = living[0].location;
  const leaveChance = currentLoc === 'cornucopia' ? 0.5 : 0.2;
  if (!rollChance(leaveChance)) return false;

  // Check int === 0 barrier death before moving
  for (const m of living) {
    if (m.int === 0 && rollChance(0.05)) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `While trying to navigate to a new region, ${m.name} wanders blindly into the lethal arena perimeter barrier and is killed instantly.`,
        involvedIds: [m.id],
      });
      killTribute(
        state,
        m,
        'killed after walking into the arena perimeter barrier',
        phaseLabel,
        logs
      );
      if (living.length > 1) {
        return false; // Team cancels changing locations
      }
      return false;
    }
  }

  const leader = getPartyLeader(state, living);
  let dest: LocationId;

  if (currentLoc === 'cornucopia') {
    dest = pickRandom(['forest', 'field', 'lake'] as LocationId[]);
  } else {
    const cornucopiaChance = getCornucopiaMoveChance(living.length, leader.courage);
    if (rollChance(cornucopiaChance)) {
      dest = 'cornucopia';
    } else {
      const otherOuter = (['forest', 'field', 'lake'] as LocationId[]).filter(
        (l) => l !== currentLoc
      );
      dest = pickRandom(otherOuter);
    }
  }

  setPartyLocation(state, living, dest);
  logs.push({
    id: nextId('log'),
    category: 'movement',
    text: `${formatTributeNames(living)} ${pv(living, 'travels', 'travel')} from ${LOCATION_LABELS[currentLoc]} to ${LOCATION_LABELS[dest]}.`,
    involvedIds: living.map((m) => m.id),
  });

  if (dest === 'cornucopia') {
    const ordered = [
      leader,
      ...shuffle(living.filter((m) => m.id !== leader.id)),
    ];
    for (const m of ordered) {
      m.treatedWater = 2;
      m.untreatedWater = 0;
      const wRes = chooseBestWeaponFromPool(m, state.cornucopiaWeapons, true);
      if (wRes.chosenId !== m.weaponId) {
        m.weaponId = wRes.chosenId;
        state.cornucopiaWeapons = wRes.remainingPool;
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${m.name} picks up a ${WEAPONS[m.weaponId].name.toLowerCase()} left at the Cornucopia.`,
          involvedIds: [m.id],
        });
      }
      const aRes = chooseBestArmorFromPool(m, state.cornucopiaArmors);
      if (aRes.chosenId !== m.armorId) {
        m.armorId = aRes.chosenId;
        state.cornucopiaArmors = aRes.remainingPool;
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${m.name} equips ${ARMORS[m.armorId].name.toLowerCase()} found at the Cornucopia.`,
          involvedIds: [m.id],
        });
      }
    }
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(ordered)} ${pv(ordered, 'refills', 'refill')} ${ordered.length === 1 ? `${getPronouns(ordered[0]).poss} water tumbler` : 'their water tumblers'} from the Cornucopia barrels.`,
      involvedIds: ordered.map((m) => m.id),
    });
  }

  return true;
}

function handleDayCrafting(
  party: TributeState[],
  logs: LogEntry[]
): Set<string> {
  const craftedIds = new Set<string>();
  for (const t of party) {
    if (!t.alive) continue;
    const curTier = WEAPONS[t.weaponId]?.tier ?? 0;

    // Int >= 1 free rock if strength-preferred (or either) and fists
    if (
      t.int >= 1 &&
      t.weaponId === 'fists' &&
      (t.combatStatPreference === 'strength' ||
        (t.combatStatPreference === 'either' && t.str >= t.dex && t.int < 2))
    ) {
      t.weaponId = 'rock';
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} picks up heavy stones to use as makeshift weapons.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted bow (Int >= 4, dex-preferred or either, tier <= 1)
    if (
      t.int >= 4 &&
      curTier <= 1 &&
      (t.combatStatPreference === 'dex' || t.combatStatPreference === 'either')
    ) {
      t.weaponId = 'crafted_bow';
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} spends the day carefully fashioning a crafted bow and arrows.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted spear (Int >= 3, str-preferred or either, tier <= 1)
    if (
      t.int >= 3 &&
      curTier <= 1 &&
      (t.combatStatPreference === 'strength' || t.combatStatPreference === 'either')
    ) {
      t.weaponId = 'crafted_spear';
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} spends the day sharpening and binding a crafted spear.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted slingshot (Int >= 2, dex-preferred or either, fists)
    if (
      t.int >= 2 &&
      t.weaponId === 'fists' &&
      (t.combatStatPreference === 'dex' || t.combatStatPreference === 'either')
    ) {
      t.weaponId = 'crafted_slingshot';
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} spends the day constructing a crafted slingshot.`,
        involvedIds: [t.id],
      });
    }
  }
  return craftedIds;
}

function handleDayFoodHunting(
  party: TributeState[],
  craftedIds: Set<string>,
  logs: LogEntry[]
): void {
  const hunters = party.filter((p) => p.alive && !craftedIds.has(p.id));
  if (hunters.length === 0) return;

  const runSubHunt = (
    group: TributeState[]
  ): { meatLbs: number; isDeer: boolean; isGroosling: boolean; desc: string } => {
    const bestInt = Math.max(...group.map((g) => g.int));
    const baseChance = Math.max(0, 0.16 + bestInt * 0.08);
    let weaponBonus = 0;
    let hasTier2Plus = false;

    for (const g of group) {
      const w = WEAPONS[g.weaponId] || WEAPONS.fists;
      if (w.tier >= 2) {
        hasTier2Plus = true;
        if (w.style === 'ranged') weaponBonus = Math.max(weaponBonus, 0.32);
        else if (w.style === 'thrown') weaponBonus = Math.max(weaponBonus, 0.24);
        else if (w.style === 'melee') weaponBonus = Math.max(weaponBonus, 0.16);
      }
    }

    if (!rollChance(Math.min(1, baseChance + weaponBonus))) {
      return { meatLbs: 0, isDeer: false, isGroosling: false, desc: '' };
    }

    const r = Math.random();
    if (hasTier2Plus) {
      if (r < 0.45) return { meatLbs: 4, isDeer: false, isGroosling: false, desc: 'a wild rabbit (4 lbs)' };
      if (r < 0.75) return { meatLbs: 5, isDeer: false, isGroosling: true, desc: 'a groosling (5 lbs)' };
      if (r < 0.95) return { meatLbs: 8, isDeer: false, isGroosling: false, desc: 'two rabbits (8 lbs)' };
      return { meatLbs: 15, isDeer: true, isGroosling: false, desc: 'a full deer' };
    } else {
      if (r < 0.5) return { meatLbs: 4, isDeer: false, isGroosling: false, desc: 'a wild rabbit (4 lbs)' };
      if (r < 0.8) return { meatLbs: 5, isDeer: false, isGroosling: true, desc: 'a groosling (5 lbs)' };
      return { meatLbs: 8, isDeer: false, isGroosling: false, desc: 'two rabbits (8 lbs)' };
    }
  };

  const subGroups: TributeState[][] = [];
  if (hunters.length <= 3) {
    subGroups.push(hunters);
  } else {
    let idx = 0;
    while (idx < hunters.length) {
      const rem = hunters.length - idx;
      if (rem <= 3) {
        subGroups.push(hunters.slice(idx));
        break;
      } else if (rem === 4) {
        subGroups.push(hunters.slice(idx, idx + 2));
        subGroups.push(hunters.slice(idx + 2, idx + 4));
        break;
      } else if (rem === 5) {
        subGroups.push(hunters.slice(idx, idx + 2));
        subGroups.push(hunters.slice(idx + 2, idx + 5));
        break;
      } else {
        subGroups.push(hunters.slice(idx, idx + 3));
        idx += 3;
      }
    }
  }

  let caughtDeer = false;
  let totalRegMeat = 0;
  let totalGrooslingMeat = 0;
  const catchDescs: string[] = [];

  for (const sg of subGroups) {
    const res = runSubHunt(sg);
    if (res.isDeer) {
      caughtDeer = true;
      catchDescs.push(res.desc);
      break;
    }
    if (res.meatLbs > 0) {
      catchDescs.push(res.desc);
      if (res.isGroosling) totalGrooslingMeat += res.meatLbs;
      else totalRegMeat += res.meatLbs;
    }
  }

  const allLiving = party.filter((p) => p.alive);
  if (caughtDeer) {
    for (const m of allLiving) {
      addFoodToTribute(m, 15, false, false);
    }
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(hunters)} ${pv(hunters, 'brings', 'bring')} down a deer, filling food capacity for ${allLiving.length > 1 ? 'the entire team' : getPronouns(hunters[0]).refl}.`,
      involvedIds: allLiving.map((m) => m.id),
    });
  } else if (totalRegMeat + totalGrooslingMeat > 0) {
    const regShare = Math.round(totalRegMeat / allLiving.length);
    const groosShare = Math.round(totalGrooslingMeat / allLiving.length);
    for (const m of allLiving) {
      if (regShare > 0) addFoodToTribute(m, regShare, false, false);
      if (groosShare > 0) addFoodToTribute(m, groosShare, false, true);
    }
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(hunters)} ${pv(hunters, 'hunts', 'hunt')} successfully and ${pv(hunters, 'catches', 'catch')} ${formatNameList(catchDescs)}.`,
      involvedIds: hunters.map((h) => h.id),
    });
  } else {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(hunters)} ${pv(hunters, 'searches', 'search')} for game, but ${pv(hunters, 'returns', 'return')} empty-handed.`,
      involvedIds: hunters.map((h) => h.id),
    });
  }
}

function handleDayWaterHunting(
  party: TributeState[],
  logs: LogEntry[]
): void {
  const living = party.filter((p) => p.alive);
  if (living.length === 0) return;

  const loc = living[0].location;
  if (loc === 'cornucopia') return; // Unlimited clean water already

  const bestInt = Math.max(...living.map((m) => m.int));
  const findChance =
    loc === 'lake' ? 1.0 : Math.min(0.95, 0.65 + bestInt * 0.075);

  if (rollChance(findChance)) {
    for (const m of living) {
      addWaterToTribute(m, 2, false);
    }
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(living)} ${pv(living, 'collects', 'collect')} fresh water from ${loc === 'lake' ? 'the lake' : 'a nearby stream'} (needs purifying before drinking safely).`,
      involvedIds: living.map((m) => m.id),
    });
  } else {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(living)} ${pv(living, 'searches', 'search')} ${LOCATION_LABELS[loc]} for water, but ${pv(living, 'comes', 'come')} up dry.`,
      involvedIds: living.map((m) => m.id),
    });
  }
}

export function advanceSimulation(prevState: EngineState): {
  engineState: EngineState;
  page: SimulationPage;
} {
  const state = deepCloneState(prevState);

  if (state.pendingPhase.type === 'results') {
    const finalizedTeams = state.teamHistory.map((t) => ({
      ...t,
      isActiveAtEnd: t.endedPhaseLabel === null && Boolean(state.teams[t.id]),
      events: t.events.map((ev) => ({ ...ev })),
    }));
    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'results',
      title: 'Final Arena Results',
      subtitle: state.victoryMessage,
      dayNumber: state.dayNumber,
      entries: [],
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
      victors: {
        ids: state.victorIds,
        names: state.victorIds.map((id) => state.tributes[id].name),
        resolutionText: state.victoryMessage,
      },
      allDeathsOrdered: [...state.deathLog],
      allRomances: state.romanceHistory.map((r) => ({ ...r })),
      allArenaEvents: state.arenaEventHistory.map((e) => ({ ...e })),
      allTeams: finalizedTeams,
      allBetrayals: state.betrayalHistory.map((b) => ({
        ...b,
        cheatingTargets: b.cheatingTargets.map((ct) => ({ ...ct })),
      })),
    };
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'fallen') {
    const dayNum = state.pendingPhase.dayNumber;
    const deaths = [...state.deathsThisCycle];
    state.deathsThisCycle = [];

    const logs: LogEntry[] = [];
    const ended = checkSameTeamOrEndgame(state, logs, `End of Night ${dayNum}`);
    if (ended || state.gameOver) {
      state.pendingPhase = { type: 'results' };
    } else {
      state.dayNumber = dayNum + 1;
      state.pendingPhase = { type: 'day', dayNumber: dayNum + 1 };
    }

    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'fallen',
      title: `Fallen Tributes — Night ${dayNum}`,
      subtitle: `${deaths.length} cannon ${deaths.length === 1 ? 'shot echoes' : 'shots echo'} across the arena.`,
      dayNumber: dayNum,
      entries: logs,
      fallenThisCycle: deaths,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
    };
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'day') {
    const dayNum = state.pendingPhase.dayNumber;

    // Check 5% Arena Event before regular Day (skip Day 1 since Bloodbath just happened)
    if (!state.pendingPhase.skipRandomEvent && dayNum >= 2) {
      const eventPage = runArenaDisasterOrRestock(state, dayNum, false);
      if (eventPage) {
        if (checkSameTeamOrEndgame(state, eventPage.entries, eventPage.title)) {
          state.pendingPhase =
            state.deathsThisCycle.length > 0
              ? { type: 'fallen', dayNumber: dayNum }
              : { type: 'results' };
        } else {
          state.pendingPhase = {
            type: 'day',
            dayNumber: dayNum,
            skipRandomEvent: true,
          };
        }
        return { engineState: state, page: eventPage };
      }
    }

    const phaseLabel = `Day ${dayNum}`;
    const logs: LogEntry[] = [];

    // Day 1 Bloodbath mines check
    if (dayNum === 1 && state.pendingMineHolderId) {
      const holder = state.tributes[state.pendingMineHolderId];
      state.pendingMineHolderId = null;
      if (holder && holder.alive) {
        if (holder.int <= 1) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `While attempting to arm the Cornucopia mines at dawn, ${holder.name} mishandles the detonator and blows ${getPronouns(holder).refl} up!`,
            involvedIds: [holder.id],
          });
          killTribute(
            state,
            holder,
            'blew up trying to set up mines',
            phaseLabel,
            logs
          );
        } else {
          if (holder.teamId && state.teams[holder.teamId]) {
            state.teams[holder.teamId].trap = 'mines';
          } else {
            holder.trap = 'mines';
          }
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${holder.name} safely arms and conceals a perimeter of proximity mines around camp.`,
            involvedIds: [holder.id],
          });
        }
      }
    }

    // Weather check
    const isRaining = rollChance(state.config.rainChance / 100);
    const isThunderstorm =
      isRaining && rollChance(state.config.thunderstormChance / 100);
    if (isThunderstorm) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `A violent thunderstorm rolls across the arena, lashing every region with rain and lightning.`,
      });
    } else if (isRaining) {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `Steady rain falls across the arena, allowing clever tributes to collect clean water.`,
      });
    }

    // Randomized turn order of parties
    const initialParties = shuffle(getActiveParties(state));
    const actedTributeIds = new Set<string>();

    for (const partySnapshot of initialParties) {
      const party = partySnapshot.filter((p) => p.alive && !actedTributeIds.has(p.id));
      if (party.length === 0) continue;
      for (const m of party) actedTributeIds.add(m.id);

      if (isRaining && party.some((m) => m.int >= 1)) {
        for (const m of party) addWaterToTribute(m, 0.5, true);
      }

      const craftedIds = handleDayCrafting(party, logs);
      handlePartyMovement(state, party, logs, phaseLabel);

      const livingAfterMove = party.filter((p) => p.alive);
      if (livingAfterMove.length === 0) continue;

      const currentLoc = livingAfterMove[0].location;
      const otherPartiesInArea = getActiveParties(state).filter(
        (op) =>
          op[0].location === currentLoc &&
          !op.some((om) => livingAfterMove.some((lm) => lm.id === om.id))
      );

      const preRoll = preRollRandomEncounter(state, livingAfterMove, otherPartiesInArea);
      const encResult = resolvePartyHuntAndEncounter(
        state,
        livingAfterMove,
        otherPartiesInArea,
        preRoll,
        logs,
        phaseLabel
      );

      const livingAfterEnc = livingAfterMove.filter((p) => p.alive);
      if (livingAfterEnc.length > 0 && !encResult.skipRemainingDayHunting) {
        handleDayFoodHunting(livingAfterEnc, craftedIds, logs);
        const nonCrafters = livingAfterEnc.filter((p) => !craftedIds.has(p.id));
        if (nonCrafters.length > 0) {
          handleDayWaterHunting(nonCrafters, logs);
        }
      }

      if (isThunderstorm) {
        for (const m of livingAfterEnc) {
          if (m.alive && rollChance(0.001)) {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `A sudden bolt of lightning arcs down from the storm and strikes ${m.name} dead!`,
              involvedIds: [m.id],
            });
            killTribute(state, m, 'struck by lightning during a thunderstorm', phaseLabel, logs);
          }
        }
      }
    }

    processHealingHalfDay(state, logs, phaseLabel);

    if (checkSameTeamOrEndgame(state, logs, phaseLabel)) {
      state.pendingPhase =
        state.deathsThisCycle.length > 0
          ? { type: 'fallen', dayNumber: dayNum }
          : { type: 'results' };
    } else {
      state.pendingPhase = { type: 'night', dayNumber: dayNum };
    }

    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'day',
      title: `Day ${dayNum}`,
      subtitle: `Daylight activities across the arena`,
      dayNumber: dayNum,
      entries: logs,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
    };
    return { engineState: state, page };
  }

  // NIGHT PHASE
  const dayNum = state.pendingPhase.dayNumber;

  // Check Final Event starting in configured window (20% chance each night, guaranteed on final night of window)
  const finalWindowStart = state.config.finalEventWindowStart ?? 16;
  const finalWindowEnd = finalWindowStart + 4;
  if (
    !state.finalEventOccurred &&
    ((dayNum >= finalWindowStart && rollChance(0.2)) || dayNum >= finalWindowEnd)
  ) {
    const finalPage = runFinalEventAndBattle(state, dayNum);
    return { engineState: state, page: finalPage };
  }

  // Check 10% Arena Event before regular Night
  if (!state.pendingPhase.skipRandomEvent) {
    const eventPage = runArenaDisasterOrRestock(state, dayNum, true);
    if (eventPage) {
      if (checkSameTeamOrEndgame(state, eventPage.entries, eventPage.title)) {
        state.pendingPhase = { type: 'fallen', dayNumber: dayNum };
      } else {
        state.pendingPhase = {
          type: 'night',
          dayNumber: dayNum,
          skipRandomEvent: true,
        };
      }
      return { engineState: state, page: eventPage };
    }
  }

  const phaseLabel = `Night ${dayNum}`;
  const logs: LogEntry[] = [];

  const isRaining = rollChance(state.config.rainChance / 100);
  const isThunderstorm =
    isRaining && rollChance(state.config.thunderstormChance / 100);
  if (isThunderstorm) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: `Thunder rumbles across the night sky as a fierce storm batters the arena.`,
    });
  } else if (isRaining) {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `A cool night rain washes over the arena.`,
    });
  }

  const initialParties = shuffle(getActiveParties(state));
  const actedTributeIds = new Set<string>();

  for (const partySnapshot of initialParties) {
    const party = partySnapshot.filter((p) => p.alive && !actedTributeIds.has(p.id));
    if (party.length === 0) continue;
    for (const m of party) actedTributeIds.add(m.id);

    if (isRaining && party.some((m) => m.int >= 1)) {
      for (const m of party) addWaterToTribute(m, 0.5, true);
    }

    handlePartyMovement(state, party, logs, phaseLabel);

    const livingAfterMove = party.filter((p) => p.alive);
    if (livingAfterMove.length === 0) continue;

    const currentLoc = livingAfterMove[0].location;
    const otherPartiesInArea = getActiveParties(state).filter(
      (op) =>
        op[0].location === currentLoc &&
        !op.some((om) => livingAfterMove.some((lm) => lm.id === om.id))
    );

    const preRoll = preRollRandomEncounter(state, livingAfterMove, otherPartiesInArea);
    resolvePartyHuntAndEncounter(
      state,
      livingAfterMove,
      otherPartiesInArea,
      preRoll,
      logs,
      phaseLabel
    );

    // Sub-parties in case a chase split them
    const subGroups = new Map<string, TributeState[]>();
    for (const m of livingAfterMove) {
      if (!m.alive) continue;
      const key = m.teamId ?? `solo_${m.id}`;
      if (!subGroups.has(key)) subGroups.set(key, []);
      subGroups.get(key)!.push(m);
    }

    for (const grp of subGroups.values()) {
      treatFoodAndWaterForGroup(grp, logs);

      for (const m of grp) {
        if (m.alive) processNightDonations(state, m, logs);
      }

      for (const m of grp) {
        if (m.alive) eatAndDrinkForTribute(state, m, logs, phaseLabel);
      }

      if (isThunderstorm) {
        for (const m of grp) {
          if (m.alive && rollChance(0.001)) {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `Lightning splits the night sky and strikes ${m.name} dead!`,
              involvedIds: [m.id],
            });
            killTribute(
              state,
              m,
              'struck by lightning during a night thunderstorm',
              phaseLabel,
              logs
            );
          }
        }
      }

      const teamId = grp.find((m) => m.alive)?.teamId;
      if (teamId && state.teams[teamId]) {
        const team = state.teams[teamId];
        processNightRomanceForTeam(state, team, logs, phaseLabel);
        processNightBetrayalForTeam(state, team, dayNum, logs, phaseLabel, (a, b) => {
          resolveTeamVsTeamCombat(state, a, b, logs, phaseLabel);
        });
        dissolveTeamIfSingle(state, teamId, phaseLabel);
      }
    }
  }

  processHealingHalfDay(state, logs, phaseLabel);
  checkSameTeamOrEndgame(state, logs, phaseLabel);

  // Night always transitions to Fallen Tributes page
  state.pendingPhase = { type: 'fallen', dayNumber: dayNum };

  const page: SimulationPage = {
    id: nextId('page'),
    kind: 'night',
    title: `Night ${dayNum}`,
    subtitle: `Campfires, sponsors, and nocturnal survival`,
    dayNumber: dayNum,
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };
  return { engineState: state, page };
}
