import {
  BetrayalCheatingTargetInfo,
  BetrayalRecord,
  EngineState,
  LogEntry,
  TeamState,
  TributeState,
} from './types';
import {
  dissolveTeamIfSingle,
  electNewTeamLeader,
  endTeamRecord,
  getTeamMembers,
  killTribute,
  nextId,
  recordTeamFormed,
  recordTeamLeaderChange,
  recordTeamMembershipEvent,
} from './injuriesAndNeeds';
import {
  formatNameList,
  formatTributeNames,
  getEffectiveMorality,
  getPersuasionProbability,
  getPronouns,
  getSpareProbability,
  getStealthProbability,
  pickRandom,
  pv,
  rollChance,
  v,
} from './weaponsAndText';
import { recordAffairStat, recordSparedBy, updateTributePeaks } from './trophies';

export function getDistrictGroup(district: number): number {
  if (district <= 3) return 1;
  if (district <= 6) return 2;
  if (district <= 9) return 3;
  return 4;
}

export function formInitialTeams(state: EngineState): void {
  const teamMult = state.config.teamOddsMultiplier;
  const teamCap = state.config.teamSizeCap;
  if (teamMult <= 0 || teamCap <= 1) return;

  const allTributes = state.tributeOrder.map((id) => state.tributes[id]);

  const totalTributes = allTributes.length;
  const rosterSizeOddsMultiplier =
    totalTributes <= 24
      ? 1
      : totalTributes <= 36
      ? 3 / 4
      : totalTributes <= 60
      ? 1 / 2
      : totalTributes <= 84
      ? 1 / 3
      : 1 / 4;

  // Odds of being on a team based on charisma: 0->20%, 1->35%, 2->50%, 3->65%, 4->80% (scaled by multiplier)
  const teamPoolIds: string[] = [];
  for (const t of allTributes) {
    const chance = Math.min(1, (0.2 + t.initialCha * 0.15) * teamMult);
    if (rollChance(chance)) {
      teamPoolIds.push(t.id);
    }
  }

  const unassigned = new Set<string>(teamPoolIds);

  while (unassigned.size >= 2) {
    // Leader raffle: cha + 1 entries
    const raffle: string[] = [];
    for (const id of unassigned) {
      const t = state.tributes[id];
      const entries = t.initialCha + 1;
      for (let i = 0; i < entries; i++) raffle.push(id);
    }
    const leaderId = pickRandom(raffle);
    unassigned.delete(leaderId);

    const leader = state.tributes[leaderId];
    const memberIds: string[] = [leaderId];

    // 1. District partner
    for (const candId of Array.from(unassigned)) {
      if (memberIds.length >= teamCap || memberIds.length >= allTributes.length - 1) break;
      const cand = state.tributes[candId];
      if (cand.district === leader.district) {
        const baseChance =
          cand.initialCha === 4 ? 1.0 : 0.39 + cand.initialCha * 0.195;
        const chance = Math.min(1, baseChance * teamMult * rosterSizeOddsMultiplier);
        if (rollChance(chance)) {
          memberIds.push(candId);
          unassigned.delete(candId);
        }
      }
    }

    // 2. Same district group (1-3, 4-6, 7-9, 10-12)
    const leaderGroup = getDistrictGroup(leader.district);
    for (const candId of Array.from(unassigned)) {
      if (memberIds.length >= teamCap || memberIds.length >= allTributes.length - 1) break;
      const cand = state.tributes[candId];
      if (getDistrictGroup(cand.district) === leaderGroup) {
        const chance = Math.min(
          1,
          (0.26 + cand.initialCha * 0.13) * teamMult * rosterSizeOddsMultiplier
        );
        if (rollChance(chance)) {
          memberIds.push(candId);
          unassigned.delete(candId);
        }
      }
    }

    // 3. Any other tributes
    for (const candId of Array.from(unassigned)) {
      if (memberIds.length >= teamCap || memberIds.length >= allTributes.length - 1) break;
      const cand = state.tributes[candId];
      const chance = Math.min(
        1,
        (0.13 + cand.initialCha * 0.065) * teamMult * rosterSizeOddsMultiplier
      );
      if (rollChance(chance)) {
        memberIds.push(candId);
        unassigned.delete(candId);
      }
    }

    if (memberIds.length >= 2) {
      const teamId = nextId('team');
      const team: TeamState = {
        id: teamId,
        leaderId,
        memberIds,
        location: 'cornucopia',
        trap: null,
      };
      state.teams[teamId] = team;
      for (const mId of memberIds) {
        state.tributes[mId].teamId = teamId;
      }
      recordTeamFormed(state, team, 'The Bloodbath');
      if (state.tributes[team.leaderId]) {
        updateTributePeaks(state, state.tributes[team.leaderId]);
      }
    }
    // If no one joined, leader becomes solo automatically (already removed from unassigned)
  }
}

export function canFormAlliance(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[]
): boolean {
  if (state.config.teamOddsMultiplier <= 0 || state.config.teamSizeCap <= 1) {
    return false;
  }
  const livingIds = new Set(
    state.tributeOrder.filter((id) => state.tributes[id]?.alive)
  );
  if (livingIds.size <= 2) return false;
  if (partyA.length + partyB.length > state.config.teamSizeCap) return false;

  const combinedLivingIds = new Set<string>();
  for (const a of partyA) {
    if (a.alive) combinedLivingIds.add(a.id);
  }
  for (const b of partyB) {
    if (b.alive) combinedLivingIds.add(b.id);
  }
  if (combinedLivingIds.size >= livingIds.size) return false;

  for (const a of partyA) {
    for (const b of partyB) {
      if (a.formerBetrayedIds.includes(b.id) || b.formerBetrayedIds.includes(a.id)) {
        return false;
      }
    }
  }
  return true;
}

function pickLeaderBetweenTwo(a: TributeState, b: TributeState): TributeState {
  const candidates = [a, b];
  const eligible = candidates.filter((t) => t.cha >= 0);
  if (eligible.length > 0) {
    const raffle: TributeState[] = [];
    for (const c of eligible) {
      const entries = c.cha + 1;
      for (let i = 0; i < entries; i++) raffle.push(c);
    }
    return pickRandom(raffle);
  }
  const minusOne = candidates.filter((t) => t.cha === -1);
  return pickRandom(minusOne.length > 0 ? minusOne : candidates);
}

function getCurrentGroupLeader(
  state: EngineState,
  party: TributeState[]
): TributeState {
  const tId = party[0]?.teamId ?? null;
  if (tId && state.teams[tId]) {
    const leader = state.tributes[state.teams[tId].leaderId];
    if (leader && leader.alive && party.some((p) => p.id === leader.id)) {
      return leader;
    }
  }
  return party[0];
}

export function mergePartiesIntoTeam(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  forcedLeaderId?: string,
  phaseLabel = 'Unknown',
  joinReason = 'joined the team'
): TeamState {
  const livingA = partyA.filter((t) => t.alive);
  const livingB = partyB.filter((t) => t.alive);

  const findExistingTeamId = (party: TributeState[]): string | null => {
    if (party.length < 2) return null;
    const tId = party[0]?.teamId ?? null;
    if (tId && state.teams[tId] && party.every((p) => p.teamId === tId)) {
      return tId;
    }
    return null;
  };

  const teamAId = findExistingTeamId(livingA);
  const teamBId = findExistingTeamId(livingB);

  const leaderA = livingA.length > 0 ? getCurrentGroupLeader(state, livingA) : null;
  const leaderB = livingB.length > 0 ? getCurrentGroupLeader(state, livingB) : null;

  let resolvedLeaderId: string | undefined = forcedLeaderId;
  if (!resolvedLeaderId) {
    if (leaderA && leaderB) {
      if (livingA.length > livingB.length) {
        resolvedLeaderId = leaderA.id;
      } else if (livingB.length > livingA.length) {
        resolvedLeaderId = leaderB.id;
      } else {
        resolvedLeaderId = pickLeaderBetweenTwo(leaderA, leaderB).id;
      }
    } else {
      resolvedLeaderId = (leaderA ?? leaderB)?.id;
    }
  }

  // Case 1: Solo tribute(s) joining a single existing team
  if ((teamAId && !teamBId) || (!teamAId && teamBId)) {
    const hostTeamId = (teamAId ?? teamBId)!;
    const hostTeam = state.teams[hostTeamId];
    const joiners = (teamAId ? livingB : livingA).filter(
      (m) => !hostTeam.memberIds.includes(m.id)
    );
    for (const j of joiners) {
      // Detach from any stray team just in case
      if (j.teamId && j.teamId !== hostTeamId && state.teams[j.teamId]) {
        state.teams[j.teamId].memberIds = state.teams[j.teamId].memberIds.filter(
          (id) => id !== j.id
        );
        recordTeamMembershipEvent(
          state,
          j.teamId,
          'left',
          [j],
          phaseLabel,
          joinReason
        );
        dissolveTeamIfSingle(state, j.teamId, phaseLabel);
      }
      if (!hostTeam.trap && j.trap) {
        hostTeam.trap = j.trap;
      }
      j.teamId = hostTeamId;
      j.trap = null;
      hostTeam.memberIds.push(j.id);
    }
    if (resolvedLeaderId && hostTeam.memberIds.includes(resolvedLeaderId)) {
      const prevLeaderId = hostTeam.leaderId;
      hostTeam.leaderId = resolvedLeaderId;
      if (prevLeaderId !== resolvedLeaderId) {
        const prevName = state.tributes[prevLeaderId]?.name ?? 'Unknown';
        const nextName = state.tributes[resolvedLeaderId]?.name ?? 'Unknown';
        recordTeamLeaderChange(
          state,
          hostTeamId,
          prevName,
          nextName,
          phaseLabel,
          'leadership transferred during alliance'
        );
      }
    }
    if (joiners.length > 0) {
      recordTeamMembershipEvent(
        state,
        hostTeamId,
        'joined',
        joiners,
        phaseLabel,
        joinReason
      );
    }
    if (state.tributes[hostTeam.leaderId]) {
      updateTributePeaks(state, state.tributes[hostTeam.leaderId]);
    }
    return hostTeam;
  }

  // Case 2: Two separate teams merging OR two solo parties forming a new team
  const oldTeamIds = new Set<string>();
  const allMembers: TributeState[] = [];
  for (const t of [...livingA, ...livingB]) {
    if (!allMembers.some((m) => m.id === t.id)) {
      allMembers.push(t);
      if (t.teamId && state.teams[t.teamId]) oldTeamIds.add(t.teamId);
    }
  }

  let inheritedTrap = allMembers.find((m) => m.trap)?.trap ?? null;
  for (const oldId of oldTeamIds) {
    if (!inheritedTrap && state.teams[oldId]?.trap) {
      inheritedTrap = state.teams[oldId].trap;
    }
    delete state.teams[oldId];
  }

  const teamId = nextId('team');
  const team: TeamState = {
    id: teamId,
    leaderId: resolvedLeaderId ?? allMembers[0].id,
    memberIds: allMembers.map((m) => m.id),
    location: allMembers[0].location,
    trap: inheritedTrap,
  };
  state.teams[teamId] = team;
  for (const m of allMembers) {
    m.teamId = teamId;
    m.trap = null;
  }

  if (!resolvedLeaderId) {
    electNewTeamLeader(state, team);
  }

  const isMergedTeams = oldTeamIds.size >= 2;
  recordTeamFormed(
    state,
    team,
    phaseLabel,
    isMergedTeams ? 'formed by merging alliances' : undefined
  );
  const newTeamNum = state.teamHistory[state.teamHistory.length - 1]?.teamNumber;

  for (const oldId of oldTeamIds) {
    endTeamRecord(
      state,
      oldId,
      phaseLabel,
      newTeamNum ? `merged into Team #${newTeamNum}` : 'merged into another alliance'
    );
  }

  if (state.tributes[team.leaderId]) {
    updateTributePeaks(state, state.tributes[team.leaderId]);
  }
  return team;
}

export function processNightRomanceForTeam(
  state: EngineState,
  team: TeamState,
  logs: LogEntry[],
  phaseLabel = `Night ${state.dayNumber}`
): void {
  const romanceMult = state.config.romanceRateMultiplier;
  if (romanceMult <= 0) return;

  const members = getTeamMembers(state, team.id);
  if (members.length < 2) return;

  // Existing couples in this team roll intimacy using horninessChance
  const intimacyChance = state.config.horninessChance / 100;
  const handledCoupleIds = new Set<string>();
  for (const m of members) {
    if (m.loverId && !handledCoupleIds.has(m.id)) {
      const partner = members.find((p) => p.id === m.loverId);
      if (partner) {
        handledCoupleIds.add(m.id);
        handledCoupleIds.add(partner.id);
        if (rollChance(intimacyChance)) {
          const activeRom = state.romanceHistory.find(
            (r) =>
              r.isCurrent &&
              ((r.tributeAId === m.id && r.tributeBId === partner.id) ||
                (r.tributeAId === partner.id && r.tributeBId === m.id))
          );
          if (activeRom) {
            activeRom.intimateCount += 1;
          }
          const intimacyLines = [
            `${m.name} and ${partner.name} share an intimate moment together away from the rest of the camp.`,
            `${m.name} and ${partner.name} slip away from the firelight into the shadows for a passionate night together.`,
            `${m.name} and ${partner.name} steal away from their sleeping teammates and make love quietly beneath the stars.`,
            `${m.name} and ${partner.name} sneak past the edge of camp for a heated, breathless tryst in the dark.`,
            `${m.name} and ${partner.name} find solace in each other's arms, spending a passionate night tangled together away from the others.`,
            `${m.name} and ${partner.name} forget the Games for a little while, slipping out of sight to share a feverish midnight rendezvous.`,
            `${m.name} and ${partner.name} wander off under cover of darkness for a tender, intimate night together.`,
            `${m.name} and ${partner.name} trade hushed whispers and pull each other into the brush for a passionate secret encounter.`,
            `${m.name} and ${partner.name} curl up together beyond the camp perimeter, giving in to desire beneath the night sky.`,
            `${m.name} and ${partner.name} wait until the camp falls silent before sneaking off to spend the night wrapped in each other's arms.`,
          ];
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: pickRandom(intimacyLines),
            involvedIds: [m.id, partner.id],
          });
        }
      }
    }
  }

  const cheatingEnabled = state.config.cheatingEnabled;

  // Seduction rolls for every member
  for (const seducer of members) {
    if (!seducer.alive || seducer.cha < 0) continue;
    if (!cheatingEnabled && seducer.loverId) continue;

    const baseChance = (seducer.cha + 1) * 0.02; // 0->2%, 1->4%, 2->6%, 3->8%, 4->10%
    const eff = getEffectiveMorality(seducer);

    let seduceChance = baseChance;
    if (seducer.loverId) {
      if (eff === 'good') continue;
      if (eff === 'neutral') seduceChance = baseChance * 0.5;
    }

    seduceChance = Math.min(1, seduceChance * romanceMult);
    if (!rollChance(seduceChance)) continue;

    const candidates = members.filter(
      (c) =>
        c.id !== seducer.id &&
        c.id !== seducer.loverId &&
        (cheatingEnabled || !c.loverId)
    );
    if (candidates.length === 0) continue;

    const target = pickRandom(candidates);
    const targetEff = getEffectiveMorality(target);

    if (target.loverId) {
      if (targetEff === 'good') continue;
      if (targetEff === 'neutral' && !rollChance(0.5)) continue;
    }

    // Seduction succeeds! Check cheating
    const seducerWasInRomance = Boolean(seducer.loverId);
    const targetWasInRomance = Boolean(target.loverId);
    const isAffair = seducerWasInRomance || targetWasInRomance;

    let oldPartner: TributeState | undefined;
    if (seducerWasInRomance && seducer.loverId) {
      oldPartner = state.tributes[seducer.loverId];
      if (oldPartner) {
        recordAffairStat(seducer, target.name, oldPartner.name, phaseLabel);
        oldPartner.loverId = null;
        oldPartner.cheatedOnById = seducer.id;
        oldPartner.cheatedWithId = target.id;
        oldPartner.affairPopularityBonus += 1;
      }
      for (const r of state.romanceHistory) {
        if (r.isCurrent && (r.tributeAId === seducer.id || r.tributeBId === seducer.id)) {
          r.isCurrent = false;
          r.endedReason = 'cheated';
          r.endedPhaseLabel = phaseLabel;
        }
      }
    }

    let oldTargetPartner: TributeState | undefined;
    if (targetWasInRomance && target.loverId) {
      oldTargetPartner = state.tributes[target.loverId];
      if (oldTargetPartner) {
        recordAffairStat(target, seducer.name, oldTargetPartner.name, phaseLabel);
        oldTargetPartner.loverId = null;
        oldTargetPartner.cheatedOnById = target.id;
        oldTargetPartner.cheatedWithId = seducer.id;
        oldTargetPartner.affairPopularityBonus += 1;
      }
      for (const r of state.romanceHistory) {
        if (r.isCurrent && (r.tributeAId === target.id || r.tributeBId === target.id)) {
          r.isCurrent = false;
          r.endedReason = 'cheated';
          r.endedPhaseLabel = phaseLabel;
        }
      }
    }

    if (isAffair) {
      seducer.affairPopularityBonus += 1;
      target.affairPopularityBonus += 1;
    }

    seducer.loverId = target.id;
    target.loverId = seducer.id;
    seducer.wasEverInRomance = true;
    target.wasEverInRomance = true;
    updateTributePeaks(state, seducer);
    updateTributePeaks(state, target);
    if (oldPartner && oldPartner.alive) updateTributePeaks(state, oldPartner);
    if (oldTargetPartner && oldTargetPartner.alive) updateTributePeaks(state, oldTargetPartner);

    state.romanceHistory.push({
      id: nextId('rom'),
      tributeAId: seducer.id,
      tributeAName: seducer.name,
      districtA: seducer.district,
      tributeBId: target.id,
      tributeBName: target.name,
      districtB: target.district,
      startedPhaseLabel: phaseLabel,
      endedPhaseLabel: null,
      isCurrent: true,
      endedReason: null,
      intimateCount: isAffair ? 1 : 0,
    });

    if (isAffair) {
      const involvedIds = [
        seducer.id,
        target.id,
        ...(oldPartner ? [oldPartner.id] : []),
        ...(oldTargetPartner ? [oldTargetPartner.id] : []),
      ];
      let affairText: string;
      if (oldPartner && oldTargetPartner) {
        affairText = pickRandom([
          `${seducer.name} and ${target.name} have an affair, but ${seducer.name}'s partner ${oldPartner.name} and ${target.name}'s partner ${oldTargetPartner.name} catch them in the act and break up with them.`,
          `${seducer.name} and ${target.name} sneak off for a forbidden midnight tryst—only for ${oldPartner.name} and ${oldTargetPartner.name} to walk right in on them and end both relationships on the spot.`,
          `${seducer.name} and ${target.name} betray their partners in a secret fling, getting caught tangled together by a furious ${oldPartner.name} and ${oldTargetPartner.name}, who immediately dump them.`,
          `${seducer.name} and ${target.name} slip away from camp to sleep together, but ${oldPartner.name} and ${oldTargetPartner.name} catch them red-handed and call off their romances.`,
          `Sparks fly in secret between ${seducer.name} and ${target.name} until ${oldPartner.name} and ${oldTargetPartner.name} catch them in each other's arms and walk out on both of them.`,
        ]);
      } else if (oldPartner) {
        affairText = pickRandom([
          `${seducer.name} and ${target.name} have an affair, but ${seducer.name}'s partner ${oldPartner.name} catches them in the act and breaks up with ${seducer.name}.`,
          `${seducer.name} cheats on ${oldPartner.name} with ${target.name} in the dark, only for ${oldPartner.name} to catch them together and end things immediately.`,
          `${seducer.name} and ${target.name} sneak away for a passionate affair, but ${oldPartner.name} stumbles onto their secret tryst and leaves ${seducer.name} on the spot.`,
          `${oldPartner.name} catches ${seducer.name} and ${target.name} tangled together outside camp and furiously breaks up with ${seducer.name}.`,
          `${seducer.name} slips into ${target.name}'s arms behind ${oldPartner.name}'s back, gets caught red-handed by ${oldPartner.name}, and loses ${getPronouns(seducer).poss} old romance.`,
        ]);
      } else if (oldTargetPartner) {
        affairText = pickRandom([
          `${seducer.name} and ${target.name} have an affair, but ${target.name}'s partner ${oldTargetPartner.name} catches them in the act and breaks up with ${target.name}.`,
          `${target.name} cheats on ${oldTargetPartner.name} with ${seducer.name} after dark, only for ${oldTargetPartner.name} to walk in on them and end their romance.`,
          `${seducer.name} seduces ${target.name} away from camp, but ${oldTargetPartner.name} catches them in a passionate embrace and dumps ${target.name} immediately.`,
          `${oldTargetPartner.name} discovers ${target.name} and ${seducer.name} mid-affair in the shadows and breaks things off with ${target.name} on the spot.`,
          `${target.name} sneaks off for a secret night with ${seducer.name}, gets caught red-handed by ${oldTargetPartner.name}, and watches ${getPronouns(target).poss} previous relationship shatter.`,
        ]);
      } else {
        affairText = pickRandom([
          `${seducer.name} and ${target.name} have an affair—and get caught in the act, ending the previous romance.`,
          `${seducer.name} and ${target.name} sneak off for a secret fling that gets exposed in the dark, shattering the old relationship.`,
          `${seducer.name} and ${target.name} get caught in a heated affair after nightfall, bringing the prior romance to a bitter end.`,
        ]);
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: affairText,
        involvedIds,
      });
    } else {
      const romanceStartLines = [
        `${seducer.name} and ${target.name} grow close under the night sky and begin a romance.`,
        `${seducer.name} and ${target.name} share a quiet conversation by the dying embers that turns into a lingering kiss and a new romance.`,
        `In the stillness of the night, ${seducer.name} and ${target.name} admit their feelings for each other and become lovers.`,
        `${seducer.name} leans in for a stolen kiss beneath the stars, sparking a passionate romance with ${target.name}.`,
        `Bonding over the constant danger of the arena, ${seducer.name} and ${target.name} fall for each other and start a romance.`,
        `${seducer.name} and ${target.name} trade soft whispers late into the night before realizing their alliance has blossomed into romance.`,
        `${seducer.name} and ${target.name} let their guard down after dark, finding unexpected comfort in each other's arms as a new couple.`,
        `Huddled together against the night chill, ${seducer.name} and ${target.name} share a tender kiss and become romantically involved.`,
        `${seducer.name} charms ${target.name} under the moonlight, and the two begin a heartfelt romance.`,
        `Watching the stars above the arena, ${seducer.name} and ${target.name} intertwine fingers and fall into a whirlwind romance.`,
      ];
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: pickRandom(romanceStartLines),
        involvedIds: [seducer.id, target.id],
      });
    }
  }
}

export interface MutinySplitEncounter {
  teamAId: string;
  teamBId: string;
}

export function recordBetrayal(
  state: EngineState,
  params: {
    phaseLabel: string;
    betrayer: TributeState;
    kind: BetrayalRecord['kind'];
    summary: string;
    targets: TributeState[];
    currentLoverId?: string | null;
  }
): void {
  const { phaseLabel, betrayer, kind, summary, targets } = params;
  const activeLoverId =
    params.currentLoverId !== undefined ? params.currentLoverId : betrayer.loverId;
  const cheatingTargets: BetrayalCheatingTargetInfo[] = [];
  const romanticPartnerTargetNames: string[] = [];
  const seenTargetIds = new Set<string>();

  for (const t of targets) {
    if (seenTargetIds.has(t.id)) continue;
    seenTargetIds.add(t.id);
    if (activeLoverId && t.id === activeLoverId) {
      romanticPartnerTargetNames.push(t.name);
    }
    if (t.id === betrayer.cheatedOnById) {
      cheatingTargets.push({
        targetId: t.id,
        targetName: t.name,
        relation: 'cheated_on_betrayer',
      });
    } else if (t.id === betrayer.cheatedWithId) {
      const cheaterName = betrayer.cheatedOnById
        ? state.tributes[betrayer.cheatedOnById]?.name
        : undefined;
      cheatingTargets.push({
        targetId: t.id,
        targetName: t.name,
        relation: 'cheated_with_lover',
        cheaterName,
      });
    }
  }

  state.betrayalHistory.push({
    id: nextId('betrayal'),
    phaseLabel,
    betrayerId: betrayer.id,
    betrayerName: betrayer.name,
    betrayerDistrict: betrayer.district,
    kind,
    summary,
    targetIds: targets.map((t) => t.id),
    targetNames: targets.map((t) => t.name),
    cheatingTargets,
    romanticPartnerTargetNames:
      romanticPartnerTargetNames.length > 0 ? romanticPartnerTargetNames : undefined,
  });
}

function markBetrayalBlacklist(aIds: string[], bIds: string[], state: EngineState): void {
  for (const aId of aIds) {
    const a = state.tributes[aId];
    if (!a) continue;
    for (const bId of bIds) {
      if (aId !== bId && !a.formerBetrayedIds.includes(bId)) {
        a.formerBetrayedIds.push(bId);
      }
    }
  }
  for (const bId of bIds) {
    const b = state.tributes[bId];
    if (!b) continue;
    for (const aId of aIds) {
      if (aId !== bId && !b.formerBetrayedIds.includes(aId)) {
        b.formerBetrayedIds.push(aId);
      }
    }
  }
}

export function processNightBetrayalForTeam(
  state: EngineState,
  team: TeamState,
  dayNumber: number,
  logs: LogEntry[],
  phaseLabel: string,
  onCombatTrigger: (partyA: TributeState[], partyB: TributeState[], isMutiny: boolean) => void,
  onLootBodies?: (winners: TributeState[], losers: TributeState[]) => void
): void {
  const betrayalMult = state.config.betrayalRateMultiplier;
  if (betrayalMult <= 0) return;

  const members = getTeamMembers(state, team.id);
  if (members.length < 2) return;

  // Only one betrayal attempt per team per night to keep narrative coherent
  const shuffledMembers = [...members].sort(() => Math.random() - 0.5);

  for (const actor of shuffledMembers) {
    if (!actor.alive || actor.teamId !== team.id) continue;
    const eff = getEffectiveMorality(actor);
    if (eff === 'good') continue; // Good never betrays unless last team standing (handled in endgame)

    const chancePerNight = eff === 'neutral' ? 0.005 : 0.01;
    const isRomanticDuo =
      members.length === 2 &&
      actor.loverId !== null &&
      members.some((m) => m.id === actor.loverId);
    const baseBetrayalChance = Math.min(
      1,
      Math.max(0, (dayNumber - 1) * chancePerNight) * betrayalMult
    );
    const betrayalChance = isRomanticDuo ? baseBetrayalChance / 6 : baseBetrayalChance;
    if (!rollChance(betrayalChance)) continue;

    const currentMembers = getTeamMembers(state, team.id);
    if (currentMembers.length < 2) break;

    const partner =
      actor.loverId && currentMembers.some((m) => m.id === actor.loverId)
        ? state.tributes[actor.loverId]
        : null;
    // In groups > 2, a tribute can only betray their current romantic partner if that partner
    // was previously part of infidelity against them.
    const partnerWasInfidelity = Boolean(
      partner &&
        (partner.id === actor.cheatedOnById || partner.id === actor.cheatedWithId)
    );
    const protectedPartner = partner && !partnerWasInfidelity ? partner : null;

    // Group of 2 betrayal
    if (currentMembers.length === 2) {
      const other = currentMembers.find((m) => m.id !== actor.id)!;
      // Check nightlock poisoning if actor has berries & other has >= 1 lb food
      if (actor.nightlockBerries > 0 && other.treatedFood + other.untreatedFood >= 1) {
        actor.nightlockBerries -= 1;
        const duoPoisonLines = [
          `${actor.name} secretly slips crushed nightlock berries into ${other.name}'s food. ${other.name} dies swiftly after taking a bite.`,
          `${actor.name} mixes lethal nightlock juice into ${other.name}'s meal while ${getPronouns(other).subj} ${v(other, 'looks', 'look')} away; ${other.name} collapses dead moments after eating.`,
          `Feigning loyalty, ${actor.name} hands ${other.name} rations laced with nightlock berries—${other.name} never takes a second bite.`,
          `${actor.name} spikes ${other.name}'s evening rations with nightlock berries, watching coldly as ${other.name} falls lifeless seconds later.`,
        ];
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom(duoPoisonLines),
          involvedIds: [actor.id, other.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_poison',
          summary: `${actor.name} poisoned teammate ${other.name} with nightlock berries.`,
          targets: [other],
        });
        killTribute(
          state,
          other,
          `poisoned with nightlock berries by ${actor.name}`,
          phaseLabel,
          logs,
          actor.id,
          false,
          'betrayed'
        );
      } else {
        const op = getPronouns(other);
        const sleepMurderLines = [
          `${actor.name} turns on ${other.name} in the dead of night, murdering ${op.obj} while ${op.subj} ${v(other, 'sleeps', 'sleep')}.`,
          `Waiting until ${other.name} drifts off, ${actor.name} creeps over in the darkness and kills ${op.obj} in cold blood.`,
          `${actor.name} breaks ${getPronouns(actor).poss} pact in the quiet hours before dawn, striking ${other.name} down in ${op.poss} sleep.`,
          `Seizing the moment while ${other.name} rests unguarded, ${actor.name} betrays and kills ${op.obj} silently in the night.`,
        ];
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom(sleepMurderLines),
          involvedIds: [actor.id, other.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'sleep_murder',
          summary: `${actor.name} murdered teammate ${other.name} while ${getPronouns(other).subj} slept.`,
          targets: [other],
        });
        killTribute(
          state,
          other,
          `betrayed and murdered at night by ${actor.name}`,
          phaseLabel,
          logs,
          actor.id,
          false,
          'betrayed'
        );
      }
      if (actor.alive && !other.alive) {
        onLootBodies?.([actor], [other]);
      }
      break;
    }

    // Nightlock poisoning check for teams > 2
    const everyoneHasFood = currentMembers.every(
      (m) => m.treatedFood + m.untreatedFood >= 1
    );
    if (actor.nightlockBerries > 0 && everyoneHasFood) {
      actor.nightlockBerries -= 1;
      const targets = currentMembers.filter(
        (m) => m.id !== actor.id && m.id !== protectedPartner?.id
      );
      if (targets.length === 0) continue;

      let caught = false;
      for (const observer of targets) {
        if (!rollChance(getStealthProbability(actor.dex, observer.int))) {
          caught = true;
          break;
        }
      }

      if (!caught) {
        const spareNote = protectedPartner ? ` (sparing ${protectedPartner.name})` : '';
        const deathNote =
          targets.length === 1
            ? `${targets[0].name} dies in moments.`
            : `All ${targets.length} die in moments.`;
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom([
            `${actor.name} silently laces ${formatTributeNames(targets)}'s rations with nightlock berries${spareNote}. ${deathNote}`,
            `Under cover of darkness, ${actor.name} poisons ${formatTributeNames(targets)}'s food supply with crushed nightlock${spareNote}. ${deathNote}`,
            `${actor.name} slips deadly nightlock into ${formatTributeNames(targets)}'s evening meal without a trace${spareNote}. ${deathNote}`,
          ]),
          involvedIds: [actor.id, ...targets.map((t) => t.id)],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_poison',
          summary: `${actor.name} poisoned ${formatTributeNames(targets)} with nightlock berries${protectedPartner ? ` (sparing ${protectedPartner.name})` : ''}.`,
          targets,
        });
        for (const victim of targets) {
          killTribute(
            state,
            victim,
            `poisoned with nightlock berries by ${actor.name}`,
            phaseLabel,
            logs,
            actor.id,
            false,
            'betrayed'
          );
        }
        const poisonLooters = [
          actor,
          ...(protectedPartner && protectedPartner.alive ? [protectedPartner] : []),
        ].filter((t) => t.alive);
        onLootBodies?.(poisonLooters, targets);
        break;
      } else if (protectedPartner && protectedPartner.alive) {
        // Caught while having a loyal romantic partner -> turns into combat rather than execution
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} is caught trying to poison the camp's food with nightlock! ${protectedPartner.name} leaps to ${actor.name}'s defense as fighting breaks out.`,
          involvedIds: [actor.id, protectedPartner.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_caught',
          summary: `${actor.name} was caught trying to poison ${formatTributeNames(targets)}, and ${protectedPartner.name} defended ${getPronouns(actor).obj} in battle.`,
          targets,
        });
        const rebels = [actor, protectedPartner];
        const loyalists = currentMembers.filter(
          (m) => m.id !== actor.id && m.id !== protectedPartner.id
        );
        splitOffSubteam(
          state,
          team,
          rebels,
          loyalists,
          phaseLabel,
          'split off after poisoning attempt'
        );
        onCombatTrigger(rebels, loyalists, true);
        break;
      } else {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} is caught slipping nightlock berries into the team's food and is immediately executed by ${getPronouns(actor).poss} allies.`,
          involvedIds: [actor.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_caught',
          summary: `${actor.name} was caught trying to poison ${formatTributeNames(targets)} and was executed by the team.`,
          targets,
        });
        const leader = state.tributes[team.leaderId];
        killTribute(
          state,
          actor,
          `executed by ${getPronouns(actor).poss} team after a failed poisoning`,
          phaseLabel,
          logs,
          leader && leader.id !== actor.id ? leader.id : undefined,
          false,
          'executed after betrayal plot'
        );
        onLootBodies?.(getTeamMembers(state, team.id), [actor]);
        break;
      }
    }

    // Choose betrayal action
    const isLeader = team.leaderId === actor.id;
    type BetrayAction = 'convince_kill' | 'kill_and_run' | 'kill_all' | 'mutiny';
    const weights: { action: BetrayAction; weight: number }[] = [
      { action: 'convince_kill', weight: 1 },
      { action: 'kill_and_run', weight: 1 },
    ];
    if (actor.courage !== 'cowardly') {
      weights.push({
        action: 'kill_all',
        weight: actor.courage === 'neutral' ? 0.5 : 1,
      });
    }
    // Never mutiny against a current romantic partner unless they were previously part of infidelity
    if (!isLeader && (!protectedPartner || team.leaderId !== protectedPartner.id)) {
      weights.push({ action: 'mutiny', weight: 1 });
    }

    const totalWeight = weights.reduce((s, w) => s + w.weight, 0);
    let r = Math.random() * totalWeight;
    let chosenAction: BetrayAction = weights[0].action;
    for (const w of weights) {
      r -= w.weight;
      if (r <= 0) {
        chosenAction = w.action;
        break;
      }
    }

    // Helper for choosing target (cheated partner/lover priority)
    const pickTarget = (pool: TributeState[]): TributeState => {
      const cheaterTargets = pool.filter(
        (m) => m.id === actor.cheatedOnById || m.id === actor.cheatedWithId
      );
      if (cheaterTargets.length > 0) return pickRandom(cheaterTargets);
      return pickRandom(pool);
    };

    if (chosenAction === 'kill_and_run') {
      const pool = currentMembers.filter(
        (m) => m.id !== actor.id && m.id !== protectedPartner?.id
      );
      if (pool.length === 0) continue;
      const victim = pickTarget(pool);

      const remainingIds = currentMembers
        .filter((m) => m.id !== actor.id && m.id !== protectedPartner?.id && m.id !== victim.id)
        .map((m) => m.id);

      const partnerTail = protectedPartner ? ` alongside ${protectedPartner.name}` : '';
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: pickRandom([
          `${actor.name} ambushes and kills teammate ${victim.name} at night, then flees the alliance${partnerTail}.`,
          `${actor.name} strikes teammate ${victim.name} down in the dark and bolts from camp before the rest can react${partnerTail}.`,
          `In a sudden act of treachery, ${actor.name} murders ${victim.name} under cover of night and abandons the team${partnerTail}.`,
          `${actor.name} kills an unsuspecting ${victim.name} after dark and vanishes into the night${partnerTail}.`,
        ]),
        involvedIds: [actor.id, victim.id, ...(protectedPartner ? [protectedPartner.id] : [])],
      });

      recordBetrayal(state, {
        phaseLabel,
        betrayer: actor,
        kind: 'kill_and_run',
        summary: `${actor.name} ambushed and killed teammate ${victim.name} and fled the team${protectedPartner ? ` with ${protectedPartner.name}` : ''}.`,
        targets: [victim],
      });

      killTribute(
        state,
        victim,
        `betrayed and killed by ${actor.name}`,
        phaseLabel,
        logs,
        actor.id,
        false,
        'betrayed'
      );

      // Remove actor (and loyal partner if any) from team
      const fleeingMembers = [
        actor,
        ...(protectedPartner && protectedPartner.alive ? [protectedPartner] : []),
      ];
      if (state.teams[team.id]) {
        state.teams[team.id].memberIds = state.teams[team.id].memberIds.filter(
          (id) => id !== actor.id && id !== protectedPartner?.id
        );
        recordTeamMembershipEvent(
          state,
          team.id,
          'left',
          fleeingMembers,
          phaseLabel,
          'fled after betrayal'
        );
        dissolveTeamIfSingle(
          state,
          team.id,
          phaseLabel,
          'reduced to one member after betrayal'
        );
      }

      let newDuoId: string | null = null;
      if (protectedPartner && protectedPartner.alive) {
        const duoId = nextId('team');
        newDuoId = duoId;
        const duoTeam: TeamState = {
          id: duoId,
          leaderId: actor.id,
          memberIds: [actor.id, protectedPartner.id],
          location: actor.location,
          trap: null,
        };
        state.teams[duoId] = duoTeam;
        actor.teamId = duoId;
        protectedPartner.teamId = duoId;
        recordTeamFormed(
          state,
          duoTeam,
          phaseLabel,
          'formed after fleeing betrayal'
        );
        markBetrayalBlacklist([actor.id, protectedPartner.id], remainingIds, state);
      } else {
        actor.teamId = null;
        markBetrayalBlacklist([actor.id], remainingIds, state);
      }
      onLootBodies?.(
        fleeingMembers.filter((m) => m.alive),
        [victim]
      );
      if (newDuoId) {
        dissolveTeamIfSingle(state, newDuoId, phaseLabel);
      }
      break;
    }

    if (chosenAction === 'kill_all') {
      const attackers =
        protectedPartner && protectedPartner.alive ? [actor, protectedPartner] : [actor];
      const victimsPool = currentMembers.filter(
        (m) => m.id !== actor.id && m.id !== protectedPartner?.id
      );
      if (victimsPool.length === 0) continue;

      const actorLoverIdBefore = actor.loverId;
      const initialTargets = [...victimsPool];
      let caught = false;
      const killedNames: string[] = [];
      const allKilledVictims: TributeState[] = [];

      while (victimsPool.length > 0 && !caught) {
        // Each attacker kills a random remaining member
        const roundVictims: TributeState[] = [];
        for (const atk of attackers) {
          if (victimsPool.length === 0) break;
          const idx = Math.floor(Math.random() * victimsPool.length);
          const vTarget = victimsPool.splice(idx, 1)[0];
          roundVictims.push(vTarget);
          killedNames.push(vTarget.name);
        }

        for (const vTarget of roundVictims) {
          killTribute(
            state,
            vTarget,
            `murdered in ${getPronouns(vTarget).poss} sleep by ${formatTributeNames(attackers)}`,
            phaseLabel,
            logs,
            actor.id,
            false,
            'betrayed'
          );
          allKilledVictims.push(vTarget);
        }

        // Remaining awake members roll stealth detection
        for (const observer of victimsPool) {
          for (const atk of attackers) {
            if (!rollChance(getStealthProbability(atk.dex, observer.int))) {
              caught = true;
              break;
            }
          }
          if (caught) break;
        }
      }

      if (!caught) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom([
            `${formatTributeNames(attackers)} silently ${pv(attackers, 'eliminates', 'eliminate')} the entire rest of the team (${formatNameList(killedNames)}) in the dark.`,
            `Moving from bedroll to bedroll without a sound, ${formatTributeNames(attackers)} ${pv(attackers, 'murders', 'murder')} ${formatNameList(killedNames)} in their sleep.`,
            `In a chilling midnight massacre, ${formatTributeNames(attackers)} ${pv(attackers, 'wipes', 'wipe')} out the rest of the alliance (${formatNameList(killedNames)}) before anyone wakes.`,
          ]),
          involvedIds: attackers.map((a) => a.id),
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'kill_all',
          summary: `${formatTributeNames(attackers)} murdered the rest of the team (${formatNameList(killedNames)}) in their sleep.`,
          targets: initialTargets,
          currentLoverId: actorLoverIdBefore,
        });
        onLootBodies?.(
          attackers.filter((a) => a.alive),
          allKilledVictims
        );
      } else {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${formatTributeNames(attackers)} ${killedNames.length > 0 ? `silently ${pv(attackers, 'kills', 'kill')} ${formatNameList(killedNames)} before being` : pv(attackers, 'is', 'are')} spotted! A brutal fight erupts among the surviving teammates.`,
          involvedIds: [...attackers.map((a) => a.id), ...victimsPool.map((v) => v.id)],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'kill_all',
          summary: `${formatTributeNames(attackers)} ${killedNames.length > 0 ? `killed ${formatNameList(killedNames)} before being spotted` : 'was spotted attempting a mass betrayal'}, sparking internal combat.`,
          targets: initialTargets,
          currentLoverId: actorLoverIdBefore,
        });
        splitOffSubteam(
          state,
          team,
          attackers,
          victimsPool,
          phaseLabel,
          'split apart during betrayal'
        );
        onCombatTrigger(attackers, victimsPool, true);
        if (
          allKilledVictims.length > 0 &&
          attackers.some((a) => a.alive) &&
          !victimsPool.some((v) => v.alive)
        ) {
          onLootBodies?.(
            attackers.filter((a) => a.alive),
            allKilledVictims
          );
        }
      }
      break;
    }

    if (chosenAction === 'convince_kill') {
      const leader = state.tributes[team.leaderId] ?? currentMembers[0];
      const possibleVictims = currentMembers.filter(
        (m) =>
          m.id !== actor.id &&
          m.id !== protectedPartner?.id &&
          (isLeader || m.id !== leader.id)
      );
      if (possibleVictims.length === 0) continue;
      const target = pickTarget(possibleVictims);

      let leaderOnBoard =
        isLeader || (protectedPartner && protectedPartner.id === leader.id);
      if (!leaderOnBoard) {
        leaderOnBoard = rollChance(getPersuasionProbability(actor.cha));
      }

      if (!leaderOnBoard) {
        // Leader rejects and decides whether to spare or execute actor (and loyal partner if any)
        const offenders =
          protectedPartner && protectedPartner.alive ? [actor, protectedPartner] : [actor];
        const spareProb = getSpareProbability(
          getEffectiveMorality(leader),
          actor.cha,
          currentMembers.length
        );
        if (rollChance(spareProb)) {
          for (const o of offenders) recordSparedBy(o, leader.name);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} fails to convince ${leader.name} to kill ${target.name}. ${leader.name} spares ${formatTributeNames(offenders)}, banishing ${offenders.length > 1 ? 'them' : getPronouns(actor).obj} from the team.`,
            involvedIds: [leader.id, ...offenders.map((o) => o.id)],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'convince_kill',
            summary: `${actor.name} failed to convince ${leader.name} to kill ${target.name} and was banished${protectedPartner ? ` with ${protectedPartner.name}` : ''}.`,
            targets: [target],
          });
          const loyalIds = currentMembers
            .filter((m) => !offenders.some((o) => o.id === m.id))
            .map((m) => m.id);
          if (state.teams[team.id]) {
            state.teams[team.id].memberIds = loyalIds;
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              offenders,
              phaseLabel,
              'banished after betrayal plot'
            );
            dissolveTeamIfSingle(
              state,
              team.id,
              phaseLabel,
              'reduced to one member after banishing plotters'
            );
          }
          if (offenders.length === 2) {
            const duoId = nextId('team');
            const duoTeam: TeamState = {
              id: duoId,
              leaderId: offenders[0].id,
              memberIds: offenders.map((o) => o.id),
              location: offenders[0].location,
              trap: null,
            };
            state.teams[duoId] = duoTeam;
            for (const o of offenders) o.teamId = duoId;
            recordTeamFormed(
              state,
              duoTeam,
              phaseLabel,
              'banished together after betrayal plot'
            );
          } else {
            offenders[0].teamId = null;
          }
          markBetrayalBlacklist(
            offenders.map((o) => o.id),
            loyalIds,
            state
          );
        } else {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} tries to convince ${leader.name} to kill ${target.name}, but fails. ${leader.name} executes ${formatTributeNames(offenders)} on the spot.`,
            involvedIds: [leader.id, ...offenders.map((o) => o.id)],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'convince_kill',
            summary: `${actor.name} failed to convince ${leader.name} to kill ${target.name} and was executed by ${leader.name}.`,
            targets: [target],
          });
          for (const o of offenders) {
            killTribute(
              state,
              o,
              `executed by ${leader.name} for plotting against the team`,
              phaseLabel,
              logs,
              leader.id,
              false,
              'executed after betrayal plot'
            );
          }
          onLootBodies?.(getTeamMembers(state, team.id), offenders);
        }
        break;
      }

      // Leader IS on board: leader polls remaining members
      const voters = currentMembers.filter(
        (m) =>
          m.id !== leader.id &&
          m.id !== target.id &&
          m.id !== actor.id &&
          m.id !== protectedPartner?.id
      );

      let inFavor = 1; // leader
      if (!isLeader) inFavor += 1; // actor
      if (
        protectedPartner &&
        protectedPartner.id !== leader.id &&
        protectedPartner.id !== actor.id
      ) {
        inFavor += 1;
      }
      let against = 1; // target

      for (const voter of voters) {
        if (rollChance(getPersuasionProbability(leader.cha))) {
          inFavor += 1;
        } else {
          against += 1;
        }
      }

      if (inFavor >= against) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${leader.name} rallies the team to turn against ${target.name} (${inFavor} to ${against}) and executes ${target.name}.`,
          involvedIds: [leader.id, target.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'convince_kill',
          summary: isLeader
            ? `${actor.name} rallied the team (${inFavor}–${against}) to execute teammate ${target.name}.`
            : `${actor.name} convinced ${leader.name} and the team (${inFavor}–${against}) to execute ${target.name}.`,
          targets: [target],
        });
        killTribute(
          state,
          target,
          `executed by ${leader.name} and ${getPronouns(target).poss} own team`,
          phaseLabel,
          logs,
          leader.id,
          false,
          'betrayed'
        );
        onLootBodies?.(getTeamMembers(state, team.id), [target]);
      } else {
        // Mutiny/rejection of leader! New leader chosen excluding previous leader & persuader
        const excluded = isLeader ? [leader.id] : [leader.id, actor.id];
        if (
          protectedPartner &&
          protectedPartner.id !== leader.id &&
          protectedPartner.id !== actor.id
        ) {
          excluded.push(protectedPartner.id);
        }
        const newLeader = electNewTeamLeader(state, team, excluded);
        if (!newLeader) continue;
        if (newLeader.id !== leader.id) {
          recordTeamLeaderChange(
            state,
            team.id,
            leader.name,
            newLeader.name,
            phaseLabel,
            'previous leader deposed after failed plot'
          );
        }

        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `The team rejects ${leader.name}'s plot against ${target.name} (${inFavor} to ${against}) and strips ${leader.name} of leadership, choosing ${newLeader.name} as the new leader.`,
          involvedIds: [leader.id, newLeader.id, target.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'convince_kill',
          summary: `${actor.name} plotted to have the team kill ${target.name}, but the team rejected the plot (${inFavor}–${against}) and deposed ${leader.name}.`,
          targets: [target],
        });

        const plottedGroup = excluded.map((id) => state.tributes[id]).filter((t) => t?.alive);
        const sparedPlotters: TributeState[] = [];
        const executedPlotters: TributeState[] = [];

        for (const p of plottedGroup) {
          const spProb = getSpareProbability(
            getEffectiveMorality(newLeader),
            p.cha,
            currentMembers.length - plottedGroup.length
          );
          if (rollChance(spProb)) {
            recordSparedBy(p, newLeader.name);
            sparedPlotters.push(p);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${newLeader.name} spares ${p.name} and drives ${getPronouns(p).obj} out of the team.`,
              involvedIds: [newLeader.id, p.id],
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${newLeader.name} executes ${p.name} for plotting against the alliance.`,
              involvedIds: [newLeader.id, p.id],
            });
            killTribute(
              state,
              p,
              `executed by ${newLeader.name} after a failed plot`,
              phaseLabel,
              logs,
              newLeader.id,
              false,
              'executed after betrayal plot'
            );
            executedPlotters.push(p);
          }
        }

        const remainingLoyal = currentMembers
          .filter((m) => m.alive && !excluded.includes(m.id))
          .map((m) => m.id);
        if (state.teams[team.id]) {
          if (sparedPlotters.length > 0) {
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              sparedPlotters,
              phaseLabel,
              'driven out after failed betrayal plot'
            );
          }
          state.teams[team.id].memberIds = remainingLoyal;
          dissolveTeamIfSingle(
            state,
            team.id,
            phaseLabel,
            'reduced to one member after betrayal plot'
          );
        }

        if (sparedPlotters.length >= 2) {
          const newTeamId = nextId('team');
          const newTeam: TeamState = {
            id: newTeamId,
            leaderId: sparedPlotters[0].id,
            memberIds: sparedPlotters.map((p) => p.id),
            location: sparedPlotters[0].location,
            trap: null,
          };
          state.teams[newTeamId] = newTeam;
          for (const p of sparedPlotters) p.teamId = newTeamId;
          recordTeamFormed(
            state,
            newTeam,
            phaseLabel,
            'driven out together after failed betrayal plot'
          );
          markBetrayalBlacklist(
            sparedPlotters.map((p) => p.id),
            remainingLoyal,
            state
          );
        } else if (sparedPlotters.length === 1) {
          sparedPlotters[0].teamId = null;
          markBetrayalBlacklist([sparedPlotters[0].id], remainingLoyal, state);
        }

        if (executedPlotters.length > 0) {
          const loyalTributes = remainingLoyal
            .map((id) => state.tributes[id])
            .filter((t): t is TributeState => Boolean(t && t.alive));
          onLootBodies?.(loyalTributes, executedPlotters);
        }
      }
      break;
    }

    if (chosenAction === 'mutiny') {
      const oldLeader = state.tributes[team.leaderId];
      if (!oldLeader || oldLeader.id === actor.id || oldLeader.id === protectedPartner?.id) continue;

      const mutineers: TributeState[] = [actor];
      if (protectedPartner && protectedPartner.alive && protectedPartner.id !== oldLeader.id) {
        mutineers.push(protectedPartner);
      }
      const loyalists: TributeState[] = [oldLeader];

      for (const m of currentMembers) {
        if (m.id === actor.id || m.id === oldLeader.id || m.id === protectedPartner?.id) continue;
        if (rollChance(getPersuasionProbability(actor.cha))) {
          mutineers.push(m);
        } else {
          loyalists.push(m);
        }
      }

      if (loyalists.length === 1 && mutineers.length === currentMembers.length - 1) {
        // Everyone else joined the mutiny -> old leader deposed!
        team.leaderId = actor.id;
        recordTeamLeaderChange(
          state,
          team.id,
          oldLeader.name,
          actor.name,
          phaseLabel,
          'took leadership via mutiny'
        );
        const spareProb = getSpareProbability(
          getEffectiveMorality(actor),
          oldLeader.cha,
          mutineers.length
        );
        if (rollChance(spareProb)) {
          recordSparedBy(oldLeader, actor.name);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} leads a successful mutiny, turning the entire team against ${oldLeader.name}. ${actor.name} spares ${oldLeader.name} and banishes ${getPronouns(oldLeader).obj}.`,
            involvedIds: [actor.id, oldLeader.id],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'mutiny',
            summary: `${actor.name} led a unanimous mutiny against ${oldLeader.name} and banished ${getPronouns(oldLeader).obj}.`,
            targets: [oldLeader],
          });
          team.memberIds = mutineers.map((m) => m.id);
          oldLeader.teamId = null;
          recordTeamMembershipEvent(
            state,
            team.id,
            'left',
            [oldLeader],
            phaseLabel,
            'banished in mutiny'
          );
          markBetrayalBlacklist([oldLeader.id], team.memberIds, state);
          dissolveTeamIfSingle(
            state,
            team.id,
            phaseLabel,
            'reduced to one member after mutiny'
          );
        } else {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} leads a unanimous mutiny against ${oldLeader.name} and executes ${getPronouns(oldLeader).obj}.`,
            involvedIds: [actor.id, oldLeader.id],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'mutiny',
            summary: `${actor.name} led a unanimous mutiny against ${oldLeader.name} and executed ${getPronouns(oldLeader).obj}.`,
            targets: [oldLeader],
          });
          killTribute(
            state,
            oldLeader,
            `executed by ${actor.name} during a mutiny`,
            phaseLabel,
            logs,
            actor.id,
            false,
            'betrayed'
          );
          onLootBodies?.(
            mutineers.filter((m) => m.alive),
            [oldLeader]
          );
        }
      } else if (
        mutineers.length === 1 ||
        (protectedPartner &&
          mutineers.length === 2 &&
          mutineers.every((m) => m.id === actor.id || m.id === protectedPartner.id))
      ) {
        const noOtherJoined = mutineers.every(
          (m) => m.id === actor.id || m.id === protectedPartner?.id
        );
        if (noOtherJoined) {
          const spareProb = getSpareProbability(
            getEffectiveMorality(oldLeader),
            actor.cha,
            loyalists.length
          );
          if (rollChance(spareProb)) {
            for (const m of mutineers) recordSparedBy(m, oldLeader.name);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${actor.name} fails to recruit anyone for a mutiny against ${oldLeader.name}. ${oldLeader.name} spares ${formatTributeNames(mutineers)} and casts ${mutineers.length > 1 ? 'them' : getPronouns(actor).obj} out.`,
              involvedIds: [oldLeader.id, ...mutineers.map((m) => m.id)],
            });
            recordBetrayal(state, {
              phaseLabel,
              betrayer: actor,
              kind: 'mutiny',
              summary: `${actor.name} failed to rally a mutiny against ${oldLeader.name} and was cast out${mutineers.length > 1 ? ` with ${protectedPartner?.name}` : ''}.`,
              targets: [oldLeader],
            });
            team.memberIds = loyalists.map((l) => l.id);
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              mutineers,
              phaseLabel,
              'cast out after failed mutiny'
            );
            if (mutineers.length === 2) {
              const duoId = nextId('team');
              const duoTeam: TeamState = {
                id: duoId,
                leaderId: actor.id,
                memberIds: mutineers.map((m) => m.id),
                location: actor.location,
                trap: null,
              };
              state.teams[duoId] = duoTeam;
              for (const m of mutineers) m.teamId = duoId;
              recordTeamFormed(
                state,
                duoTeam,
                phaseLabel,
                'cast out together after failed mutiny'
              );
            } else {
              actor.teamId = null;
            }
            markBetrayalBlacklist(
              mutineers.map((m) => m.id),
              loyalists.map((l) => l.id),
              state
            );
            dissolveTeamIfSingle(
              state,
              team.id,
              phaseLabel,
              'reduced to one member after failed mutiny'
            );
          } else {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${actor.name}'s mutiny attempt fails completely, and ${oldLeader.name} executes ${formatTributeNames(mutineers)}.`,
              involvedIds: [oldLeader.id, ...mutineers.map((m) => m.id)],
            });
            recordBetrayal(state, {
              phaseLabel,
              betrayer: actor,
              kind: 'mutiny',
              summary: `${actor.name} failed to rally a mutiny against ${oldLeader.name} and was executed.`,
              targets: [oldLeader],
            });
            for (const m of mutineers) {
              killTribute(
                state,
                m,
                `executed by ${oldLeader.name} for a failed mutiny`,
                phaseLabel,
                logs,
                oldLeader.id,
                false,
                'executed after betrayal plot'
              );
            }
            onLootBodies?.(
              loyalists.filter((l) => l.alive),
              mutineers
            );
          }
        } else {
          // Some joined, some stayed
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} sparks a mutiny against ${oldLeader.name}, splitting the alliance into two opposing factions (${formatTributeNames(mutineers)} vs ${formatTributeNames(loyalists)})!`,
            involvedIds: currentMembers.map((m) => m.id),
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'mutiny',
            summary: `${actor.name} sparked a mutiny against ${oldLeader.name}, splitting the alliance into two fighting factions.`,
            targets: [oldLeader],
          });
          splitOffSubteam(
            state,
            team,
            mutineers,
            loyalists,
            phaseLabel,
            'split during mutiny'
          );
          onCombatTrigger(mutineers, loyalists, true);
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} sparks a mutiny against ${oldLeader.name}, splitting the alliance into two opposing factions (${formatTributeNames(mutineers)} vs ${formatTributeNames(loyalists)})!`,
          involvedIds: currentMembers.map((m) => m.id),
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'mutiny',
          summary: `${actor.name} sparked a mutiny against ${oldLeader.name}, splitting the alliance into two fighting factions.`,
          targets: [oldLeader],
        });
        splitOffSubteam(
          state,
          team,
          mutineers,
          loyalists,
          phaseLabel,
          'split during mutiny'
        );
        onCombatTrigger(mutineers, loyalists, true);
      }
      break;
    }
  }
}

function splitOffSubteam(
  state: EngineState,
  originalTeam: TeamState,
  rebels: TributeState[],
  loyalists: TributeState[],
  phaseLabel = 'Unknown',
  reason = 'split apart'
): void {
  const rebelIds = rebels.map((r) => r.id);
  const loyalIds = loyalists.map((l) => l.id);
  markBetrayalBlacklist(rebelIds, loyalIds, state);

  if (loyalists.length >= 2) {
    originalTeam.memberIds = loyalIds;
    recordTeamMembershipEvent(
      state,
      originalTeam.id,
      'left',
      rebels,
      phaseLabel,
      reason
    );
    if (!loyalIds.includes(originalTeam.leaderId)) {
      const prevLeaderId = originalTeam.leaderId;
      const newLeader = electNewTeamLeader(state, originalTeam);
      if (newLeader && newLeader.id !== prevLeaderId) {
        recordTeamLeaderChange(
          state,
          originalTeam.id,
          state.tributes[prevLeaderId]?.name ?? 'Unknown',
          newLeader.name,
          phaseLabel,
          `previous leader ${reason}`
        );
      }
    }
  } else {
    delete state.teams[originalTeam.id];
    endTeamRecord(state, originalTeam.id, phaseLabel, reason);
    for (const l of loyalists) {
      l.teamId = null;
    }
  }

  if (rebels.length >= 2) {
    const rebelTeamId = nextId('team');
    const rebelTeam: TeamState = {
      id: rebelTeamId,
      leaderId: rebels[0].id,
      memberIds: rebelIds,
      location: rebels[0].location,
      trap: null,
    };
    state.teams[rebelTeamId] = rebelTeam;
    for (const r of rebels) r.teamId = rebelTeamId;
    recordTeamFormed(state, rebelTeam, phaseLabel, reason);
  } else if (rebels.length === 1) {
    rebels[0].teamId = null;
  }
}
