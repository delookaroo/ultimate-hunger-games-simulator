import React, { useEffect, useMemo } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  Flame,
  Heart,
  Package,
  PawPrint,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  ArenaThemeId,
  CompanionSnapshot,
  LOCATION_NAMES,
  LogEntry,
  NpcAllySnapshot,
  SimulationPage,
  TributeSnapshot,
} from '../engine/types';
import {
  buildLeadMonsterCardFromSnapshot,
  buildMonsterCardSnapshot,
} from '../engine/entityCardBuilder';
import {
  POWER_MECHANIC_META,
  PowerMechanicId,
  getPowerMechanicMetaForBiome,
  isMortalKombatPowerName,
} from '../engine/specialBiomeSystems';
import { DRAGON_MECHANIC_META, DragonMechanicId } from '../engine/dragonRiderSystem';
import { getLabyrinthRingLabel } from '../engine/labyrinthSystem';
import { MonsterElementIcon, getElementVisual } from './MonsterAndKaijuIcons';
import {
  getMonsterStageDescription,
  getMoveElementByName,
} from '../engine/monsterTamerCatalog';
import { formatEvolvingTraitLabel } from '../engine/dynamicDramaEngine';
import { TributeAvatar } from './TributeAvatar';
import { TributeCareerStatsBody } from './TributeCareerStatsModal';

function escapeNameRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface TributeInspectorModalProps {
  tribute: TributeSnapshot | null;
  roster?: TributeSnapshot[];
  storyPages?: SimulationPage[];
  storyCutoff?: { pageIndex: number; entryId?: string };
  arenaThemeId?: ArenaThemeId;
  onClose: () => void;
  onSpotlight?: (tributeId: string) => void;
  onInspectTribute?: (tributeId: string) => void;
  onInspectCompanion?: (companion: CompanionSnapshot) => void;
  onInspectNpcAlly?: (ally: NpcAllySnapshot) => void;
}

function getOrderedEntriesForPage(page: SimulationPage): LogEntry[] {
  const ordered: LogEntry[] = [];
  const seen = new Set<string>();
  const pushList = (list?: LogEntry[]) => {
    if (!list) return;
    for (const e of list) {
      if (!e || seen.has(e.id)) continue;
      seen.add(e.id);
      ordered.push(e);
    }
  };
  if (page.locationSections && page.locationSections.length > 0) {
    pushList(page.introEntries);
    for (const sec of page.locationSections) pushList(sec.entries);
    pushList(page.outroEntries);
  }
  pushList(page.entries);
  return ordered;
}

function entryInvolvesTribute(entry: LogEntry, tributeId: string): boolean {
  if (entry.involvedIds?.includes(tributeId)) return true;
  if (entry.diedIds?.includes(tributeId)) return true;
  if (entry.victorIds?.includes(tributeId)) return true;
  if (entry.revivedIds?.includes(tributeId)) return true;
  if (entry.betrayerIds?.includes(tributeId)) return true;
  if (entry.blackLanternIds?.includes(tributeId)) return true;
  if (entry.borgAssimilatedIds?.includes(tributeId)) return true;
  if (entry.assimilatedIds?.includes(tributeId)) return true;
  if (entry.pointInTimeSnapshots && entry.pointInTimeSnapshots[tributeId]) return true;
  return false;
}

export const TributeCardBody: React.FC<{
  tribute: TributeSnapshot;
  roster?: TributeSnapshot[];
  arenaThemeId?: ArenaThemeId;
  onInspectTribute?: (tributeId: string) => void;
  onInspectCompanion?: (companion: CompanionSnapshot) => void;
  onInspectNpcAlly?: (ally: NpcAllySnapshot) => void;
}> = ({ tribute, roster, arenaThemeId, onInspectTribute, onInspectCompanion, onInspectNpcAlly }) => {
  const totalFood = Math.round((tribute.treatedFood + tribute.untreatedFood) * 10) / 10;
  const totalWater = Math.round((tribute.treatedWater + tribute.untreatedWater) * 10) / 10;
  const ownerColor = tribute.teamColor ?? tribute.nameColor ?? '#38BDF8';

  const rosterByName = React.useMemo(() => {
    const map = new Map<string, TributeSnapshot>();
    for (const r of roster ?? []) {
      if (r.name && !map.has(r.name)) map.set(r.name, r);
    }
    return map;
  }, [roster]);

  const companionByName = React.useMemo(() => {
    const map = new Map<string, CompanionSnapshot>();
    const allSources = roster && roster.length > 0 ? roster : [tribute];
    for (const owner of allSources) {
      const oColor = owner.teamColor ?? owner.nameColor ?? '#10B981';
      for (const comp of owner.bondedCompanions ?? []) {
        if (!comp.name || map.has(comp.name)) continue;
        map.set(comp.name, {
          id: comp.id ?? `comp_${owner.id}_${comp.name}`,
          name: comp.name,
          species: comp.species,
          ownerId: owner.id,
          ownerName: owner.name,
          ownerColor: oColor,
          active: true,
          downed: comp.downed,
          status: 'active',
          injuries: comp.injuries ?? [],
          nightsUnfed: comp.nightsUnfed ?? 0,
          needsFood: comp.needsFood !== false,
          combatScore: comp.combatScore ?? ((comp.injuries?.length ?? 0) > 0 ? 3 : 4),
          bandagedTrustBonus: comp.bandagedTrustBonus,
          warnedAmbushes: comp.warnedAmbushes,
          biomeTraits: comp.biomeTraits,
        });
      }
    }
    return map;
  }, [roster, tribute]);

  const buildCompanionFromTribute = (
    comp: NonNullable<TributeSnapshot['bondedCompanions']>[number]
  ): CompanionSnapshot => ({
    id: comp.id ?? `comp_${tribute.id}_${comp.name}`,
    name: comp.name,
    species: comp.species,
    ownerId: tribute.id,
    ownerName: tribute.name,
    ownerColor,
    active: true,
    downed: comp.downed,
    status: 'active',
    injuries: comp.injuries ?? [],
    nightsUnfed: comp.nightsUnfed ?? 0,
    needsFood: comp.needsFood !== false,
    isMechanical: comp.isMechanical ?? comp.needsFood === false,
    combatScore: comp.combatScore ?? ((comp.injuries?.length ?? 0) > 0 ? 3 : 4),
    huntingBonus: comp.huntingBonus ?? 0.24,
    bandagedTrustBonus: comp.bandagedTrustBonus,
    warnedAmbushes: comp.warnedAmbushes,
    biomeTraits: comp.biomeTraits,
  });

  const renderTributeLink = (
    name: string,
    explicitId?: string,
    fallbackClassName = 'text-[#F8FAFC] font-medium'
  ): React.ReactNode => {
    const trimmed = name.trim();
    if (!trimmed) return name;
    const found =
      (explicitId ? roster?.find((r) => r.id === explicitId) : undefined) ??
      rosterByName.get(trimmed);
    if (found && onInspectTribute && found.id !== tribute.id) {
      const col = found.teamColor ?? found.nameColor;
      return (
        <button
          type="button"
          onClick={() => onInspectTribute(found.id)}
          style={col ? { color: col } : undefined}
          title={`Open ${found.name}'s tribute card`}
          className="inline font-semibold hover:underline cursor-pointer align-baseline"
        >
          {trimmed}
        </button>
      );
    }
    const foundComp = companionByName.get(trimmed);
    if (foundComp && onInspectCompanion) {
      return (
        <button
          type="button"
          onClick={() => onInspectCompanion(foundComp)}
          style={foundComp.ownerColor ? { color: foundComp.ownerColor } : undefined}
          title={`Open ${foundComp.name}'s companion card`}
          className="inline-flex items-center gap-0.5 font-semibold hover:underline cursor-pointer align-baseline"
        >
          <PawPrint className="w-2.5 h-2.5 shrink-0" />
          <span>{trimmed}</span>
        </button>
      );
    }
    return <span className={fallbackClassName}>{trimmed}</span>;
  };

  const renderLinkedList = (
    names: string[],
    fallbackClassName = 'text-[#CBD5E1]'
  ): React.ReactNode => (
    <>
      {names.map((n, idx) => (
        <React.Fragment key={`${n}_${idx}`}>
          {idx > 0 && ', '}
          {renderTributeLink(n, undefined, fallbackClassName)}
        </React.Fragment>
      ))}
    </>
  );

  const renderLinkedText = (text: string): React.ReactNode => {
    if (!text || (!onInspectTribute && !onInspectCompanion)) return text;
    const tokens: { name: string; kind: 'tribute' | 'companion'; id: string }[] = [];
    const seen = new Set<string>();
    for (const r of roster ?? []) {
      if (r.name && r.name.length >= 2 && !seen.has(r.name)) {
        seen.add(r.name);
        tokens.push({ name: r.name, kind: 'tribute', id: r.id });
      }
    }
    for (const [cName, comp] of companionByName.entries()) {
      if (cName.length >= 2 && !seen.has(cName)) {
        seen.add(cName);
        tokens.push({ name: cName, kind: 'companion', id: comp.id });
      }
    }
    if (tokens.length === 0) return text;
    tokens.sort((a, b) => b.name.length - a.name.length);
    const byName = new Map(tokens.map((tk) => [tk.name, tk]));
    const pattern = tokens.map((tk) => escapeNameRegex(tk.name)).join('|');
    const re = new RegExp(`(?<![A-Za-z0-9_])(${pattern})(?![A-Za-z0-9_])`, 'g');
    const nodes: React.ReactNode[] = [];
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    let keyIdx = 0;
    while ((match = re.exec(text)) !== null) {
      const start = match.index;
      const matchedName = match[1];
      const end = start + matchedName.length;
      const tok = byName.get(matchedName);
      if (matchedName.toLowerCase() === 'victor') {
        const before = text.slice(Math.max(0, start - 20), start);
        const after = text.slice(end, Math.min(text.length, end + 20));
        if (
          /(?:the|sole|joint|co-?|returning|fellow|former|past|crowned|a|new)\s+$/i.test(before) ||
          /^\s+(?:of|quell|from|crowned)\b/i.test(after)
        ) {
          continue;
        }
      }
      if (start > lastIdx) nodes.push(text.slice(lastIdx, start));
      if (tok?.kind === 'tribute' && onInspectTribute) {
        const found = rosterByName.get(matchedName);
        if (found && found.id !== tribute.id) {
          const col = found.teamColor ?? found.nameColor;
          nodes.push(
            <button
              key={`tl-${keyIdx++}-${found.id}`}
              type="button"
              onClick={() => onInspectTribute(found.id)}
              style={col ? { color: col } : undefined}
              title={`Open ${found.name}'s tribute card`}
              className="inline font-semibold hover:underline cursor-pointer align-baseline"
            >
              {matchedName}
            </button>
          );
        } else {
          nodes.push(matchedName);
        }
      } else if (tok?.kind === 'companion' && onInspectCompanion) {
        const comp = companionByName.get(matchedName);
        if (comp) {
          nodes.push(
            <button
              key={`cl-${keyIdx++}-${comp.id}`}
              type="button"
              onClick={() => onInspectCompanion(comp)}
              style={comp.ownerColor ? { color: comp.ownerColor } : undefined}
              title={`Open ${comp.name}'s companion card`}
              className="inline font-semibold hover:underline cursor-pointer align-baseline"
            >
              {matchedName}
            </button>
          );
        } else {
          nodes.push(matchedName);
        }
      } else {
        nodes.push(matchedName);
      }
      lastIdx = end;
    }
    if (lastIdx < text.length) nodes.push(text.slice(lastIdx));
    return <>{nodes}</>;
  };

  const statRows: { label: string; current: number; base: number }[] = [
    { label: 'STR', current: tribute.str, base: tribute.initialStr },
    { label: 'DEX', current: tribute.dex, base: tribute.initialDex },
    { label: 'INT', current: tribute.int, base: tribute.initialInt },
    { label: 'CHA', current: tribute.cha, base: tribute.initialCha },
  ];

  const medicalItems: { label: string; count: number }[] = [
    { label: 'Bandages', count: tribute.bandages },
    { label: 'Medicinal Herbs', count: tribute.medicinalHerbs },
    { label: 'Ointment', count: tribute.ointment },
    { label: 'Antibiotics', count: tribute.antibiotics },
    { label: 'Antipsychotics', count: tribute.antipsychotics },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-5 text-sm">

          {tribute.alive && tribute.hasCapitolBounty && (
            <div className="p-3.5 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/50 text-xs text-[#FECACA] flex items-start gap-2.5">
              <Skull className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#FCA5A5]">Capitol Bounty Active: </span>
                {tribute.capitolBountyReason ?? 'Priority Target'} — 2× teammate betrayal risk,
                halved alliance persuasion odds, reduced sparing odds, plus +5 popularity and a
                sponsor fund payout equal to the donation threshold to whoever eliminates this
                tribute.
              </div>
            </div>
          )}

          {tribute.alcatrazEscaped && (
            <div className="p-3.5 rounded-lg bg-[#06B6D4]/15 border border-[#06B6D4]/50 text-xs text-[#CFFAFE] flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#67E8F9]">Escaped Alcatraz (The Rock): </span>
                Successfully broke out across San Francisco Bay
                {tribute.alcatrazEscapePhaseLabel
                  ? ` during ${tribute.alcatrazEscapePhaseLabel}`
                  : ''}{' '}
                — off the island and safe from remaining arena hazards.
              </div>
            </div>
          )}

          {tribute.labyrinthEscaped && (
            <div className="p-3.5 rounded-lg bg-[#10B981]/15 border border-[#10B981]/50 text-xs text-[#D1FAE5] flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#6EE7B7]">Escaped The Shifting Labyrinth: </span>
                Navigated all 5 concentric rings and stepped through the Gate of Dawn
                {tribute.labyrinthEscapePhaseLabel
                  ? ` during ${tribute.labyrinthEscapePhaseLabel}`
                  : ''}{' '}
                — safely beyond the Minotaur and shifting walls.
              </div>
            </div>
          )}

          {typeof tribute.labyrinthProgress === 'number' && !tribute.labyrinthEscaped && (
            <div className="p-3.5 rounded-lg bg-[#D4AF37]/[0.08] border border-[#D4AF37]/40 text-xs text-[#E6E1D6] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#F5DFA0]">
                  Labyrinth Depth · Ring {tribute.labyrinthRing ?? 0} of 5
                </span>
                <span className="font-mono tabular-nums font-bold text-[#FDE68A]">
                  {tribute.labyrinthProgress}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#0F1419] border border-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D4AF37] transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, tribute.labyrinthProgress))}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#C5BFA8]">
                <span>
                  Thread:{' '}
                  <strong className={tribute.labyrinthHasThread ? 'text-[#FDE68A]' : 'text-[#94A3B8]'}>
                    {tribute.labyrinthHasThread ? "Ariadne's Golden Thread" : 'None'}
                  </strong>
                </span>
                <span>
                  Light:{' '}
                  <strong
                    className={
                      tribute.labyrinthHasSunstoneLantern
                        ? 'text-[#FBBF24]'
                        : tribute.labyrinthHasTorch
                        ? 'text-[#FDBA74]'
                        : 'text-[#FCA5A5]'
                    }
                  >
                    {tribute.labyrinthHasSunstoneLantern
                      ? 'Sunstone Lantern'
                      : tribute.labyrinthHasTorch
                      ? 'Cretan Torch'
                      : 'In Darkness'}
                  </strong>
                </span>
                {tribute.labyrinthHasKey && (
                  <span className="text-[#FDE68A] font-semibold">· Holds Sunstone Exit Key</span>
                )}
                {(tribute.labyrinthRiddlesSolved ?? 0) > 0 && (
                  <span>
                    · Riddles Solved:{' '}
                    <strong className="font-mono tabular-nums text-[#F8F5EE]">
                      {tribute.labyrinthRiddlesSolved}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          )}

          {typeof tribute.naughtyScore === 'number' && (
            <div className="p-3.5 rounded-lg bg-[#0B1929]/90 border border-[#38BDF8]/40 text-xs text-[#E0F2FE] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#F8FAFC] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Santa’s Ledger Standing:{' '}
                  <span
                    className={
                      tribute.naughtyScore >= 2
                        ? 'text-[#86EFAC]'
                        : tribute.naughtyScore <= -2
                        ? 'text-[#FCA5A5]'
                        : 'text-[#FDE68A]'
                    }
                  >
                    {tribute.naughtyScore >= 2
                      ? 'Nice List'
                      : tribute.naughtyScore <= -2
                      ? 'Naughty List'
                      : 'Neutral'}
                  </span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#BAE6FD]">
                  Score: {tribute.naughtyScore > 0 ? `+${tribute.naughtyScore}` : tribute.naughtyScore}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#CBD5E1]">
                <span>
                  Workshop Ally:{' '}
                  <strong className={tribute.hasClockworkToySoldier ? 'text-[#FDE68A]' : 'text-[#94A3B8]'}>
                    {tribute.hasClockworkToySoldier
                      ? `Clockwork Toy-Soldier (${tribute.clockworkToySoldierUses ?? 0} charges)`
                      : 'None'}
                  </strong>
                </span>
                {tribute.hasCursedCoal && (
                  <span className="text-[#FCA5A5] font-semibold">· Carrying Cursed Coal (Beacons Krampus)</span>
                )}
              </div>
            </div>
          )}

          {(typeof tribute.carnivalTickets === 'number' ||
            tribute.cursedMask ||
            (tribute.zoltarTokens ?? 0) > 0 ||
            (tribute.trickOrTreatCount ?? 0) > 0) && (
            <div className="p-3.5 rounded-lg bg-[#1A0E24]/90 border border-[#F97316]/45 text-xs text-[#FFEDD5] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#FDBA74] flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#F97316]" />
                  Midway Prize Booth Ledger
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#FDE68A]">
                  {tribute.carnivalTickets ?? 0} Carnival Ticket{(tribute.carnivalTickets ?? 0) === 1 ? '' : 's'}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#E2D4F0]">
                <span>
                  Harlequin Mask:{' '}
                  <strong className={tribute.cursedMask ? 'text-[#D8B4FE]' : 'text-[#94A3B8]'}>
                    {tribute.cursedMask ? 'Equipped (+Night Ambush)' : 'Unclaimed (3 Tix)'}
                  </strong>
                </span>
                <span>
                  Zoltar Token:{' '}
                  <strong className={(tribute.zoltarTokens ?? 0) > 0 ? 'text-[#86EFAC]' : 'text-[#94A3B8]'}>
                    {(tribute.zoltarTokens ?? 0) > 0
                      ? `x${tribute.zoltarTokens} (Fatal Dodge Ready)`
                      : 'None (7 Tix)'}
                  </strong>
                </span>
                {(tribute.trickOrTreatCount ?? 0) > 0 && (
                  <span>
                    · Stalls Visited:{' '}
                    <strong className="font-mono tabular-nums text-[#FFF7ED]">
                      {tribute.trickOrTreatCount}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          )}

          {(tribute.hasMasqueradeMask ||
            tribute.masqueradeUnmasked ||
            tribute.roseScornedFury ||
            tribute.roseBriarBleeding ||
            (tribute.roseBallroomDuelsWon ?? 0) > 0) && (
            <div className="p-3.5 rounded-lg bg-[#240C1C]/90 border border-[#F43F5E]/45 text-xs text-[#FFE4E6] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#FDA4AF] flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#F43F5E]" />
                  Château Masquerade Standing
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#FDE68A]">
                  {tribute.roseScornedFury
                    ? 'SCORNED FURY'
                    : tribute.hasMasqueradeMask && !tribute.masqueradeUnmasked
                    ? 'Masked'
                    : 'Unmasked'}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#FBCFE8]">
                {(tribute.roseBallroomDuelsWon ?? 0) > 0 && (
                  <span>
                    Ballroom Duels Won:{' '}
                    <strong className="font-mono tabular-nums text-[#FDE68A]">
                      {tribute.roseBallroomDuelsWon}
                    </strong>
                  </span>
                )}
                {tribute.roseBriarBleeding && (
                  <span className="text-[#FCA5A5] font-semibold">· Briar-Thorn Bleed (Hound Scent Trail)</span>
                )}
                {(tribute.roseCupidTruceTurns ?? 0) > 0 && (
                  <span className="text-[#86EFAC] font-semibold">
                    · Cupid’s Truce ({tribute.roseCupidTruceTurns}t)
                  </span>
                )}
              </div>
            </div>
          )}

          {(tribute.isBlackLantern ||
            tribute.hasBlackPowerBattery ||
            tribute.isBlackLanternMinion ||
            Boolean(tribute.blackLanternDestroyedCause)) && (
            <div className="p-3.5 rounded-lg bg-[#09090B] border border-[#52525B] text-xs text-[#E4E4E7] flex items-start gap-2.5 shadow-[0_0_14px_rgba(0,0,0,0.65)]">
              <Skull className="w-4 h-4 text-[#A1A1AA] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-[#FAFAFA]">
                  {tribute.hasBlackPowerBattery
                    ? 'Black Lantern Power Battery Bearer'
                    : tribute.isBlackLanternMinion
                    ? `Black Lantern Minion${tribute.blackLanternMasterName ? ` (Bound to ${tribute.blackLanternMasterName})` : ''}`
                    : tribute.isBlackLanternActive
                    ? 'Black Lantern Corps Revenant (Active)'
                    : tribute.blackLanternDestroyedCause
                    ? 'Former Black Lantern Corps Revenant (Destroyed)'
                    : 'Black Lantern Corps Revenant'}
                </div>
                <div className="text-[#A1A1AA] flex flex-wrap gap-x-3 gap-y-0.5">
                  {tribute.becameBlackLanternWhen && (
                    <span>Turned: {tribute.becameBlackLanternWhen}</span>
                  )}
                  <span>
                    Black Lantern Kills:{' '}
                    <span className="font-mono tabular-nums text-[#F4F4F5] font-semibold">
                      {tribute.blackLanternKills ?? 0}
                    </span>
                  </span>
                </div>
                {tribute.blackLanternDestroyedCause && (
                  <div className="pt-1 mt-1 border-t border-[#3F3F46]/70 text-[#E4E4E7]">
                    <span className="font-semibold text-[#FAFAFA]">
                      Cause of Death as Black Lantern
                      {tribute.blackLanternDestroyedWhen ? ` (${tribute.blackLanternDestroyedWhen})` : ''}:{' '}
                    </span>
                    {renderLinkedText(tribute.blackLanternDestroyedCause)}
                  </div>
                )}
              </div>
            </div>
          )}

          {(tribute.isBorgAssimilated || Boolean(tribute.borgDestroyedCause)) && (
            <div className="p-3.5 rounded-lg bg-[#052E16]/85 border border-[#15803D] text-xs text-[#DCFCE7] flex items-start gap-2.5">
              <Bot className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-[#86EFAC]">
                  {tribute.isBorgAssimilated && tribute.stBorgDroneActive
                    ? 'Borg Collective Drone (Active)'
                    : tribute.isBorgAssimilated && tribute.borgDestroyedCause
                    ? 'Borg Collective Drone (Destroyed)'
                    : tribute.borgDestroyedCause
                    ? 'Former Borg Collective Drone'
                    : 'Borg Collective Drone'}
                </div>
                <div className="text-[#BBF7D0]/85 flex flex-wrap gap-x-3 gap-y-0.5">
                  {tribute.becameBorgWhen && <span>Assimilated: {tribute.becameBorgWhen}</span>}
                  <span>
                    Borg Kills / Assimilations:{' '}
                    <span className="font-mono tabular-nums text-[#F0FDF4] font-semibold">
                      {tribute.borgKills ?? 0}
                    </span>
                  </span>
                </div>
                {tribute.borgDestroyedCause && (
                  <div className="pt-1 mt-1 border-t border-[#15803D]/70 text-[#DCFCE7]">
                    <span className="font-semibold text-[#BBF7D0]">
                      Cause of Death as Borg
                      {tribute.borgDestroyedWhen ? ` (${tribute.borgDestroyedWhen})` : ''}:{' '}
                    </span>
                    {renderLinkedText(tribute.borgDestroyedCause)}
                  </div>
                )}
              </div>
            </div>
          )}

          {!tribute.alive && tribute.causeOfDeath && (
            <div className="p-3.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-xs text-[#FECACA] flex items-start gap-2.5">
              <Skull className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#F8FAFC]">Cause of Death: </span>
                {renderLinkedText(tribute.causeOfDeath)}
              </div>
            </div>
          )}

          {/* Core Stats + Popularity */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            {statRows.map((s) => {
              const penalized = s.current < s.base;
              return (
                <div
                  key={s.label}
                  className="p-3 rounded-lg bg-[#0F1419] border border-[#2A3441] text-center"
                >
                  <div className="text-[11px] text-[#94A3B8] font-medium">{s.label}</div>
                  <div
                    className={`mt-1 text-lg font-mono tabular-nums font-bold ${
                      penalized ? 'text-[#F87171]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {s.current}
                    {penalized && (
                      <span className="text-xs font-normal text-[#64748B] ml-1">
                        /{s.base}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            <div className="p-3 rounded-lg bg-[#0F1419] border border-[#2A3441] text-center">
              <div className="text-[11px] text-[#94A3B8] font-medium">Popularity</div>
              <div className="mt-1 text-lg font-mono tabular-nums font-bold text-[#D4AF37]">
                {tribute.popularity}
              </div>
              {tribute.spotlightPopularityBonus > 0 && (
                <div className="text-[10px] font-mono tabular-nums text-[#F59E0B]">
                  +{tribute.spotlightPopularityBonus} spotlight
                </div>
              )}
            </div>
            <div className="p-3 rounded-lg bg-[#0F1419] border border-[#2A3441] text-center">
              <div className="text-[11px] text-[#94A3B8] font-medium">Sponsor Fund</div>
              <div className="mt-1 text-lg font-mono tabular-nums font-bold text-[#38BDF8]">
                {tribute.donationFund}
              </div>
            </div>
          </div>

          {/* Arctic Horror Station: Assimilated Thing Dossier */}
          {tribute.isAssimilatedThing && (
            <div className="p-4 rounded-lg bg-[#181F26] border border-[#E879F9]/55 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F5D0FE]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E879F9] shrink-0" />
                  <span>Outpost 31 · Assimilated Thing Dossier</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {tribute.thingIsPatientZero && (
                    <span className="px-2 py-0.5 rounded bg-[#D946EF]/25 border border-[#E879F9]/70 text-[10px] font-mono font-bold uppercase tracking-wider text-[#F5D0FE]">
                      Patient Zero
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-[#0F1419] border border-[#E879F9]/50 text-[10px] font-mono font-bold uppercase tracking-wider text-[#F0ABFC]">
                    {tribute.thingUntracked
                      ? 'Escaped Into Ice'
                      : tribute.thingExposed
                      ? 'Exposed Monster'
                      : 'Covert Imitation'}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded bg-[#0F1419] border border-[#2A3441] space-y-0.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    Assimilated When
                  </div>
                  <div className="text-[#F8FAFC] font-medium">
                    {tribute.thingAssimilatedWhen ?? 'Pre-Game (Patient Zero)'}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-[#0F1419] border border-[#2A3441] space-y-0.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    Organism Record
                  </div>
                  <div className="text-[#F8FAFC] font-mono tabular-nums font-medium">
                    {tribute.thingAssimilationCount ?? 0} assimilation
                    {(tribute.thingAssimilationCount ?? 0) === 1 ? '' : 's'} ·{' '}
                    {tribute.thingKillsCount ?? 0} kill
                    {(tribute.thingKillsCount ?? 0) === 1 ? '' : 's'} as a Thing
                  </div>
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#0F1419] border border-[#2A3441] text-xs space-y-1">
                <div className="text-[#CBD5E1]">
                  <span className="font-semibold text-[#F8FAFC]">How Assimilated: </span>
                  {renderLinkedText(
                    tribute.thingAssimilatedHow ?? 'Infiltrated Outpost 31 before lockdown'
                  )}
                  {tribute.thingAssimilatedByName ? (
                    <> (by {renderTributeLink(tribute.thingAssimilatedByName)})</>
                  ) : null}
                </div>
                {tribute.thingExposed && (
                  <div className="text-[#FCA5A5]">
                    <span className="font-semibold text-[#F8FAFC]">Exposed: </span>
                    {tribute.thingExposedWhen ?? 'During simulation'}
                    {tribute.thingExposedHow ? (
                      <> — {renderLinkedText(tribute.thingExposedHow)}</>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Superpowers, Bonded Dragon, or Bonded Dark Monster Profile */}
          {(tribute.powerName || tribute.partnerMonsterName) && (
            <div className="p-4 rounded-lg bg-[#0D1622] border border-[#38BDF8]/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7DD3FC]">
                  {tribute.partnerMonsterName ? (
                    <>
                      <span className={getElementVisual(tribute.partnerMonsterElement ?? 'Pyroclast').textClass}>
                        <MonsterElementIcon element={tribute.partnerMonsterElement ?? 'Pyroclast'} className="w-4 h-4" />
                      </span>
                      <span className="text-[#F8FAFC]">Tamer Monster Squad ({tribute.monsterParty?.length ?? 1}/6)</span>
                    </>
                  ) : tribute.dragonName ? (
                    <>
                      <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span className="text-[#FDE68A]">Bonded Dragon Profile</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span>Superpowers &amp; Ability Profile</span>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {tribute.partnerMonsterElement && (() => {
                    const elVis = getElementVisual(tribute.partnerMonsterElement);
                    const secVis = tribute.partnerMonsterSecondaryElement
                      ? getElementVisual(tribute.partnerMonsterSecondaryElement)
                      : null;
                    return (
                      <>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider ${elVis.pillClass}`}>
                          <MonsterElementIcon element={tribute.partnerMonsterElement} className="w-3 h-3" />
                          {tribute.partnerMonsterElement}
                        </span>
                        {secVis && (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider ${secVis.pillClass}`}>
                            <MonsterElementIcon element={tribute.partnerMonsterSecondaryElement!} className="w-3 h-3" />
                            {tribute.partnerMonsterSecondaryElement}
                          </span>
                        )}
                      </>
                    );
                  })()}
                  {tribute.partnerMonsterRarity && (
                    <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[10px] font-mono font-bold text-[#F5D76E]">
                      {tribute.partnerMonsterRarity}
                    </span>
                  )}
                  {tribute.comicAlignment && (
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider ${
                        tribute.comicAlignment === 'hero'
                          ? 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]'
                          : tribute.comicAlignment === 'villain'
                          ? 'bg-[#EF4444]/15 border-[#EF4444]/50 text-[#FCA5A5]'
                          : 'bg-[#A855F7]/15 border-[#C084FC]/50 text-[#E9D5FF]'
                      }`}
                    >
                      {tribute.comicAlignment === 'hero'
                        ? 'Hero'
                        : tribute.comicAlignment === 'villain'
                        ? 'Villain'
                        : 'Anti-Hero'}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/50 text-[11px] font-mono tabular-nums font-bold text-[#7DD3FC]">
                    {tribute.partnerMonsterName
                      ? `Lv.${tribute.partnerMonsterLevel ?? 1} · Stg ${tribute.partnerMonsterStage ?? 1}`
                      : `Power Lv ${tribute.powerLevel ?? 0}/12`}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {tribute.partnerMonsterName && onInspectNpcAlly ? (
                    <button
                      type="button"
                      onClick={() => {
                        const card = buildLeadMonsterCardFromSnapshot(
                          tribute,
                          arenaThemeId ?? 'monster_tamer'
                        );
                        if (card) onInspectNpcAlly(card);
                      }}
                      title="View full Monster Card"
                      className="text-sm font-bold text-[#F8FAFC] hover:text-[#38BDF8] hover:underline transition-colors cursor-pointer text-left inline-flex items-center gap-1.5"
                    >
                      <span>
                        {tribute.partnerMonsterName}
                        {tribute.partnerMonsterEpithet ? ` — ${tribute.partnerMonsterEpithet}` : ''}
                      </span>
                      <span className="text-[10px] font-mono font-normal text-[#38BDF8]/80">
                        (View Card)
                      </span>
                    </button>
                  ) : (
                    <span className="text-sm font-bold text-[#F8FAFC]">
                      {tribute.partnerMonsterName
                        ? `${tribute.partnerMonsterName}${tribute.partnerMonsterEpithet ? ` — ${tribute.partnerMonsterEpithet}` : ''}`
                        : tribute.dragonName
                        ? `${tribute.dragonName} — ${tribute.powerName}`
                        : tribute.powerName}
                    </span>
                  )}
                  {tribute.powerCategory && !tribute.partnerMonsterName && (
                    <span className="text-[11px] font-mono text-[#94A3B8]">
                      · {tribute.powerCategory}
                    </span>
                  )}
                </div>
                {tribute.partnerMonsterId && (
                  <p className="text-[11px] text-[#CBD5E1] leading-snug italic">
                    {getMonsterStageDescription(tribute.partnerMonsterId, tribute.partnerMonsterStage ?? 1)}
                  </p>
                )}
                {tribute.partnerMonsterStats && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5 font-mono text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#FCA5A5]">
                      ATK {tribute.partnerMonsterStats.atk}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#93C5FD]">
                      DEF {tribute.partnerMonsterStats.def}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#6EE7B7]">
                      SPD {tribute.partnerMonsterStats.spd}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#C4B5FD]">
                      SPEC {tribute.partnerMonsterStats.spec}
                    </span>
                  </div>
                )}
                {tribute.partnerMonsterSignatureMove && (
                  <div className="text-[11px] text-[#FDE68A] leading-snug">
                    <span className="font-semibold">Signature Move:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterSignatureMove}</span>
                  </div>
                )}
                {tribute.partnerMonsterMechanicName && (
                  <div className="text-[11px] text-[#7DD3FC] leading-snug">
                    <span className="font-semibold">Unique Tribute Synergy ({tribute.partnerMonsterMechanicName}):</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterMechanicDesc}</span>
                  </div>
                )}
                {tribute.partnerMonsterStrengths && (
                  <div className="text-[11px] text-[#6EE7B7] leading-snug">
                    <span className="font-semibold">Strengths:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterStrengths}</span>
                  </div>
                )}
                {tribute.partnerMonsterWeaknesses && (
                  <div className="text-[11px] text-[#FCA5A5] leading-snug">
                    <span className="font-semibold">Weaknesses:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterWeaknesses}</span>
                  </div>
                )}

                {/* Full 6-Slot Monster Squad + Capture Orb Belt + Blood Badges */}
                {tribute.monsterParty && tribute.monsterParty.length > 0 && (
                  <div className="pt-2 border-t border-[#2A3441] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#F8FAFC]">
                        Active Belt Roster ({tribute.monsterParty.filter((m) => m.alive).length}/{tribute.monsterParty.length} Ready · Max 6)
                      </span>
                      {tribute.captureOrbs && (
                        <span className="font-mono text-[10px] text-[#CBD5E1]">
                          Snare: <strong className="text-[#F8FAFC]">{tribute.captureOrbs.snare}</strong> · Dread:{' '}
                          <strong className="text-[#F59E0B]">{tribute.captureOrbs.dread}</strong> · Apex:{' '}
                          <strong className="text-[#C084FC]">{tribute.captureOrbs.apex}</strong>
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {tribute.monsterParty.map((mon, idx) => {
                        const vis = getElementVisual(mon.element);
                        const secVis = mon.secondaryElement ? getElementVisual(mon.secondaryElement) : null;
                        return (
                          <div
                            key={mon.uid}
                            className={`rounded-lg border p-2.5 space-y-1 ${
                              mon.alive
                                ? 'bg-[#0F1419] border-[#2A3441]'
                                : 'bg-[#0F1419]/60 border-[#2A3441]/60 opacity-75'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={`shrink-0 ${vis.textClass}`}>
                                  <MonsterElementIcon element={mon.element} className="w-3.5 h-3.5" />
                                </span>
                                {secVis && (
                                  <span className={`shrink-0 ${secVis.textClass}`}>
                                    <MonsterElementIcon element={mon.secondaryElement!} className="w-3 h-3" />
                                  </span>
                                )}
                                {onInspectNpcAlly ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const card = buildMonsterCardSnapshot(
                                        mon,
                                        {
                                          id: tribute.id,
                                          name: tribute.name,
                                          color: tribute.teamColor ?? tribute.nameColor ?? '#D4AF37',
                                          alive: tribute.alive,
                                          assists: 0,
                                        },
                                        arenaThemeId ?? 'monster_tamer',
                                        idx === 0
                                      );
                                      onInspectNpcAlly(card);
                                    }}
                                    title={`Open ${mon.name}'s Monster Card`}
                                    className="text-xs font-bold text-[#F8FAFC] hover:underline truncate cursor-pointer text-left"
                                    style={{ color: vis.color }}
                                  >
                                    {idx === 0 ? '★ ' : ''}
                                    {mon.name}
                                  </button>
                                ) : (
                                  <span className="text-xs font-bold text-[#F8FAFC] truncate">
                                    {idx === 0 ? '★ ' : ''}
                                    {mon.name}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-[#CBD5E1] shrink-0">
                                Lv.{mon.level}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1 text-[9.5px] font-mono">
                              <span className={`px-1 py-0.2 rounded border ${vis.pillClass}`}>
                                {mon.element}{mon.secondaryElement ? `/${mon.secondaryElement}` : ''}
                              </span>
                              <span className="px-1 py-0.2 rounded bg-[#181F26] border border-[#2A3441] text-[#F5D76E]">
                                {mon.rarity}
                              </span>
                              <span className="px-1 py-0.2 rounded bg-[#181F26] border border-[#2A3441] text-[#94A3B8]">
                                {mon.maxStage <= 1 ? '1-Form' : `Stg ${mon.stage}/${mon.maxStage}`}
                              </span>
                              <span
                                className={`px-1 py-0.2 rounded border ${
                                  mon.loyalty >= 65
                                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                                    : mon.loyalty >= 38
                                    ? 'bg-amber-500/10 border-amber-500/35 text-amber-300'
                                    : 'bg-rose-500/15 border-rose-500/45 text-rose-300'
                                }`}
                              >
                                Loy {mon.loyalty}%
                              </span>
                              {mon.corrupted && (
                                <span className="px-1 py-0.2 rounded bg-purple-500/20 border border-purple-500/50 text-purple-300 font-bold">
                                  Shadow
                                </span>
                              )}
                              {!mon.alive && (
                                <span className="px-1 py-0.2 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300">
                                  KO (Revives Night)
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#CBD5E1] leading-snug">
                              {getMonsterStageDescription(mon.speciesId, mon.stage)}
                            </p>
                            {mon.moves.length > 0 && (
                              <div className="text-[10px] text-[#94A3B8] leading-snug">
                                <span>Moves: </span>
                                {mon.moves.map((mv, mIdx) => {
                                  const mvEl = getMoveElementByName(mv, mon.speciesId);
                                  const mvClass = mvEl ? getElementVisual(mvEl).textClass : 'text-white';
                                  return (
                                    <React.Fragment key={`${mon.uid}_mv_${mIdx}`}>
                                      {mIdx > 0 && <span className="text-[#475569]"> · </span>}
                                      <span className={`font-medium ${mvClass}`}>{mv}</span>
                                    </React.Fragment>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {( (tribute.bloodBadges?.length ?? 0) > 0 || (tribute.wildMonstersCaught ?? 0) > 0 || (tribute.rocketeersDefeated ?? 0) > 0 ) && (
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-[#CBD5E1] pt-1">
                        {(tribute.bloodBadges?.length ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/45 text-rose-300 font-semibold">
                            Badges: {tribute.bloodBadges!.join(', ')}
                          </span>
                        )}
                        {(tribute.wildMonstersCaught ?? 0) > 0 && (
                          <span className="text-[#94A3B8]">Caught: {tribute.wildMonstersCaught}</span>
                        )}
                        {(tribute.legendariesCaught ?? 0) > 0 && (
                          <span className="text-[#F5D76E] font-bold">Legendaries: {tribute.legendariesCaught}</span>
                        )}
                        {(tribute.rocketeersDefeated ?? 0) > 0 && (
                          <span className="text-[#94A3B8]">Rocketeers Slain: {tribute.rocketeersDefeated}</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {!tribute.partnerMonsterName && tribute.powerDescription && (
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {tribute.powerDescription}
                  </p>
                )}
                {tribute.dragonStrengths && (
                  <div className="text-[11px] text-[#6EE7B7] leading-snug pt-0.5">
                    <span className="font-semibold">Strengths:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.dragonStrengths}</span>
                  </div>
                )}
                {tribute.dragonWeaknesses && (
                  <div className="text-[11px] text-[#FCA5A5] leading-snug">
                    <span className="font-semibold">Weaknesses:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.dragonWeaknesses}</span>
                  </div>
                )}
                {tribute.powerMechanicId &&
                  (POWER_MECHANIC_META[tribute.powerMechanicId as PowerMechanicId] ||
                    DRAGON_MECHANIC_META[tribute.powerMechanicId as DragonMechanicId]) && (() => {
                    const mkTheme = isMortalKombatPowerName(tribute.powerName)
                      ? ('mortal_kombat_outworld' as const)
                      : undefined;
                    const meta = POWER_MECHANIC_META[tribute.powerMechanicId as PowerMechanicId]
                      ? getPowerMechanicMetaForBiome(tribute.powerMechanicId as PowerMechanicId, mkTheme)
                      : DRAGON_MECHANIC_META[tribute.powerMechanicId as DragonMechanicId];
                    return (
                      <div className="text-[11px] text-[#FDE68A] leading-snug pt-0.5">
                        <span className="font-semibold text-[#F59E0B]">{meta.label}:</span>{' '}
                        <span className="text-[#CBD5E1]">{meta.summary}</span>
                      </div>
                    );
                  })()}
              </div>

              {tribute.secondaryPowerName && (
                <div className="pt-2.5 border-t border-[#1E293B] space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#A855F7]/20 border border-[#C084FC]/50 text-[#E9D5FF]">
                      {isMortalKombatPowerName(tribute.secondaryPowerName)
                        ? 'Second Discipline'
                        : 'Secondary Power'}
                    </span>
                    <span className="text-sm font-bold text-[#E9D5FF]">
                      {tribute.secondaryPowerName}
                    </span>
                    {tribute.secondaryPowerCategory && (
                      <span className="text-[11px] font-mono text-[#94A3B8]">
                        · {tribute.secondaryPowerCategory}
                      </span>
                    )}
                  </div>
                  {tribute.secondaryPowerDescription && (
                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                      {tribute.secondaryPowerDescription}
                    </p>
                  )}
                  {tribute.secondaryPowerMechanicId &&
                    POWER_MECHANIC_META[tribute.secondaryPowerMechanicId as PowerMechanicId] && (() => {
                      const mkTheme = isMortalKombatPowerName(tribute.secondaryPowerName)
                        ? ('mortal_kombat_outworld' as const)
                        : undefined;
                      const meta = getPowerMechanicMetaForBiome(
                        tribute.secondaryPowerMechanicId as PowerMechanicId,
                        mkTheme
                      );
                      return (
                        <div className="text-[11px] text-[#FDE68A] leading-snug pt-0.5">
                          <span className="font-semibold text-[#F59E0B]">{meta.label}:</span>{' '}
                          <span className="text-[#CBD5E1]">{meta.summary}</span>
                        </div>
                      );
                    })()}
                </div>
              )}

              {(tribute.comicArtifactName ||
                tribute.archNemesisName ||
                tribute.discoveredWeaknessTargetName) && (
                <div className="pt-2.5 border-t border-[#1E293B] space-y-1.5 text-xs">
                  {tribute.comicArtifactName && (
                    <div className="text-[#FDE68A]">
                      <span className="font-semibold text-[#FBBF24]">Iconic Relic:</span>{' '}
                      <span className="font-bold text-[#FEF3C7]">{tribute.comicArtifactName}</span>
                      {tribute.comicArtifactDesc ? (
                        <span className="text-[#CBD5E1]"> — {tribute.comicArtifactDesc}</span>
                      ) : null}
                    </div>
                  )}
                  {tribute.archNemesisName && (
                    <div className="text-[#FCA5A5]">
                      <span className="font-semibold text-[#F87171]">Arch-Nemesis:</span>{' '}
                      {renderTributeLink(tribute.archNemesisName)}{' '}
                      <span className="text-[#94A3B8]">(+1.5 rematch ferocity)</span>
                    </div>
                  )}
                  {tribute.discoveredWeaknessTargetName && (
                    <div className="text-[#7DD3FC]">
                      <span className="font-semibold text-[#38BDF8]">Contingency File:</span>{' '}
                      {renderTributeLink(tribute.discoveredWeaknessTargetName)}{' '}
                      <span className="text-[#CBD5E1]">
                        ({tribute.discoveredWeaknessLabel ?? 'secret weakness'} · +3.5 counter)
                      </span>
                    </div>
                  )}
                </div>
              )}

              {tribute.powerEvolutions && tribute.powerEvolutions.length > 0 && (
                <div className="pt-2.5 border-t border-[#1E293B] space-y-1">
                  <div className="text-[11px] font-semibold text-[#D4AF37]">
                    Event-Driven Evolutions ({tribute.powerEvolutions.length})
                  </div>
                  <ul className="space-y-0.5 text-[11px] text-[#CBD5E1] list-disc pl-4">
                    {tribute.powerEvolutions.map((evo, idx) => (
                      <li key={idx}>{evo}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Equipment & Supplies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Shield className="w-3.5 h-3.5 text-[#D4AF37]" />
                Gear &amp; Loadout
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Weapon</span>
                  <span className="text-[#F8FAFC] font-medium text-right">
                    {tribute.weaponName}
                    {tribute.weaponPoisoned ? ' (Poisoned)' : ''}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Armor</span>
                  <span className="text-[#F8FAFC] font-medium text-right">
                    {tribute.armorName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Trap</span>
                  <span className="text-[#F8FAFC] font-medium capitalize text-right">
                    {tribute.trap ?? 'None'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Water Filter</span>
                  <span className="text-[#F8FAFC] font-medium text-right">
                    {tribute.hasWaterFilter ? 'Yes' : 'No'}
                  </span>
                </div>
                {tribute.haloVehicleName && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#94A3B8]">Vehicle</span>
                      <span className="text-[#38BDF8] font-medium text-right">
                        {tribute.haloVehicleName} ({tribute.haloVehicleDamage ?? 0}/3 Hull Dmg)
                      </span>
                    </div>
                    {(tribute.haloVehicleMaxCrew ?? 1) > 1 &&
                      tribute.haloVehicleCrew &&
                      tribute.haloVehicleCrew.length > 0 && (
                        <div className="flex flex-col gap-1 pl-2.5 border-l border-[#38BDF8]/35 my-0.5">
                          <span className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                            Vehicle Crew ({tribute.haloVehicleCrew.length}/{tribute.haloVehicleMaxCrew})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {tribute.haloVehicleCrew.map((member) => {
                              const canClick = !member.isSelf && Boolean(onInspectTribute);
                              return canClick ? (
                                <button
                                  key={member.id}
                                  type="button"
                                  onClick={() => onInspectTribute?.(member.id)}
                                  title={`Open ${member.name}'s tribute card`}
                                  className="text-xs px-1.5 py-0.5 rounded border bg-[#0F172A]/80 border-[#334155] text-[#CBD5E1] hover:border-[#38BDF8]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer"
                                >
                                  {member.name} — {member.role}
                                </button>
                              ) : (
                                <span
                                  key={member.id}
                                  className={`text-xs px-1.5 py-0.5 rounded border ${
                                    member.isSelf
                                      ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#E0F2FE] font-semibold'
                                      : 'bg-[#0F172A]/80 border-[#334155] text-[#CBD5E1]'
                                  }`}
                                >
                                  {member.name} — {member.role}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </>
                )}
                {tribute.haloEnergyShieldUp !== undefined && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">MJOLNIR Shield</span>
                    <span
                      className={`font-medium text-right ${
                        tribute.haloEnergyShieldUp ? 'text-[#38BDF8]' : 'text-[#F59E0B]'
                      }`}
                    >
                      {tribute.haloEnergyShieldUp ? 'Charged (Active)' : 'Depleted (Recharging)'}
                    </span>
                  </div>
                )}
                {tribute.haloGrenades && tribute.haloGrenades.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Grenades</span>
                    <span className="text-[#F5D76E] font-medium text-right">
                      {tribute.haloGrenades.join(', ')}
                    </span>
                  </div>
                )}
                {tribute.haloEquipment && tribute.haloEquipment.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Equipment</span>
                    <span className="text-[#6EE7B7] font-medium text-right">
                      {tribute.haloEquipment.join(', ')}
                    </span>
                  </div>
                )}
                {(tribute.haloOvershield || (tribute.haloActiveCamoTurns ?? 0) > 0) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Forerunner Tech</span>
                    <span className="text-[#C084FC] font-medium text-right">
                      {[
                        tribute.haloOvershield ? 'Overshield (+4)' : null,
                        (tribute.haloActiveCamoTurns ?? 0) > 0
                          ? `Active Camo (${tribute.haloActiveCamoTurns}t)`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Package className="w-3.5 h-3.5 text-[#D4AF37]" />
                Supplies &amp; Medical
              </div>
              <div className="space-y-1.5 text-xs font-mono tabular-nums">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] font-sans">Food</span>
                  <span className="text-[#F8FAFC]">
                    {totalFood} lb ({tribute.treatedFood} treated · {tribute.untreatedFood} raw)
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] font-sans">Water</span>
                  <span className="text-[#F8FAFC]">
                    {totalWater} gal ({tribute.treatedWater} clean · {tribute.untreatedWater} raw)
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] font-sans">Medical</span>
                  <span className="text-[#F8FAFC] font-sans text-right">
                    {medicalItems.length > 0
                      ? medicalItems.map((m) => `${m.label} ×${m.count}`).join(', ')
                      : 'None'}
                  </span>
                </div>
                {tribute.nightlockBerries > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8] font-sans">Nightlock Berries</span>
                    <span className="text-[#C084FC]">
                      ×{tribute.nightlockBerries} ({tribute.knowsNightlock ? 'Recognized' : 'Unknown'})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Survival Meters & Critical Injuries */}
          <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Activity className="w-3.5 h-3.5 text-[#D4AF37]" />
                Vital Signs &amp; Critical Injuries
              </div>
              <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                Hunger {tribute.hunger}/{tribute.hungerThreshold} · Thirst {tribute.thirst}/{tribute.thirstThreshold} · Insanity {tribute.insanityPoints}/{tribute.insanityThreshold}
              </span>
            </div>

            {tribute.injuryDetails.length === 0 ? (
              <p className="text-xs text-[#10B981]">No active critical injuries.</p>
            ) : (
              <div className="divide-y divide-[#2A3441]">
                {tribute.injuryDetails.map((inj, idx) => (
                  <div
                    key={`${inj.label}_${idx}`}
                    className="py-2 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-[#FCA5A5] capitalize">
                        {inj.label}
                      </span>
                      {inj.isBandaged && (
                        <span className="ml-2 text-[#10B981]">· Bandaged</span>
                      )}
                      {inj.causedByName && (
                        <span className="ml-2 text-[#94A3B8]">
                          · Inflicted by {renderLinkedText(inj.causedByName)}
                        </span>
                      )}
                    </div>
                    {typeof inj.daysRemaining === 'number' && (
                      <span className="font-mono tabular-nums text-[#CBD5E1]">
                        {inj.daysRemaining}d remaining
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Social, Romances, Grudges & Kills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Users className="w-3.5 h-3.5 text-[#D4AF37]" />
                Social Standing &amp; Deeds
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Alliance</span>
                  <span className="text-[#F8FAFC] text-right">
                    {tribute.teamLeaderName ? (
                      <>Team {renderTributeLink(tribute.teamLeaderName)}</>
                    ) : (
                      'Solo'
                    )}
                  </span>
                </div>
                {tribute.currentAllyNames && tribute.currentAllyNames.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Current Allies</span>
                    <span className="text-[#CBD5E1] text-right">
                      {renderLinkedList(tribute.currentAllyNames)}
                    </span>
                  </div>
                )}
                {((tribute.currentHuntingGroupNames &&
                  tribute.currentHuntingGroupNames.length > 0) ||
                  tribute.isHuntingSoloFromTeam) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Current Hunting Group</span>
                    <span className="text-[#F59E0B] text-right">
                      {tribute.currentHuntingGroupNames &&
                      tribute.currentHuntingGroupNames.length > 0
                        ? renderLinkedList(
                            tribute.currentHuntingGroupNames,
                            'text-[#FCD34D]'
                          )
                        : 'Hunting solo (away from team)'}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] inline-flex items-center gap-1">
                    <Heart className="w-3 h-3 text-[#F472B6]" />
                    Romance
                  </span>
                  <span className="text-[#F8FAFC] text-right">
                    {tribute.loverName
                      ? renderLinkedList(
                          tribute.loverName
                            .split(/,\s*|\s+&\s+/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                          'text-[#F8FAFC]'
                        )
                      : 'None'}
                  </span>
                </div>
                {tribute.secretAffairNames.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Secret Affairs</span>
                    <span className="text-[#FBBF24] text-right">
                      {renderLinkedList(tribute.secretAffairNames, 'text-[#FBBF24]')}
                    </span>
                  </div>
                )}
                {tribute.bloodOathPartnerName && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">
                      {tribute.bloodOathKind === 'whirlwind_romance'
                        ? 'Whirlwind Romance'
                        : tribute.bloodOathKind === 'protective_pact'
                        ? 'Protective Pact'
                        : 'Blood Oath'}
                    </span>
                    <span
                      className={`font-medium text-right ${
                        tribute.bloodOathKind === 'whirlwind_romance'
                          ? 'text-[#F472B6]'
                          : 'text-[#F59E0B]'
                      }`}
                    >
                      {renderTributeLink(
                        tribute.bloodOathPartnerName,
                        undefined,
                        tribute.bloodOathKind === 'whirlwind_romance'
                          ? 'text-[#F472B6] font-medium'
                          : 'text-[#F59E0B] font-medium'
                      )}
                    </span>
                  </div>
                )}
                {tribute.hostageCaptorName && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Status</span>
                    <span className="text-[#FCA5A5] font-medium text-right">
                      Hostage of {renderTributeLink(tribute.hostageCaptorName, undefined, 'text-[#FCA5A5] font-medium')}
                    </span>
                  </div>
                )}
                {tribute.bondedCompanions && tribute.bondedCompanions.length > 0 ? (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">
                      {tribute.bondedCompanions.length === 1 ? 'Companion' : 'Companions'}
                    </span>
                    <div className="text-right space-y-1">
                      {tribute.bondedCompanions.map((comp, idx) => {
                        const compSnap = buildCompanionFromTribute(comp);
                        const isMech =
                          comp.isMechanical === true ||
                          comp.needsFood === false ||
                          /\b(droid|drone|bot|automaton|clockwork|sentinel|exocomp)\b/i.test(
                            comp.species ?? ''
                          );
                        const CompIcon = isMech ? Bot : PawPrint;
                        return (
                          <div key={`${comp.name}_${idx}`} className="flex items-center justify-end gap-1 flex-wrap">
                            {onInspectCompanion ? (
                              <button
                                type="button"
                                onClick={() => onInspectCompanion(compSnap)}
                                style={{ color: ownerColor }}
                                title={`Open ${comp.name}'s companion card`}
                                className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
                              >
                                <CompIcon className="w-3 h-3 shrink-0" />
                                <span>{comp.name}</span>
                              </button>
                            ) : (
                              <span
                                style={{ color: ownerColor }}
                                className="inline-flex items-center gap-1 font-semibold"
                              >
                                <CompIcon className="w-3 h-3 shrink-0" />
                                <span>{comp.name}</span>
                              </span>
                            )}
                            <span className="text-[#94A3B8]">({comp.species})</span>
                            {comp.injuries && comp.injuries.length > 0 && (
                              <span className="text-[#FCA5A5] text-[10px]">
                                [{comp.injuries.join(', ')}]
                              </span>
                            )}
                            {comp.needsFood !== false && (comp.nightsUnfed ?? 0) > 0 && (
                              <span className="text-[#F59E0B] text-[10px]">
                                (unfed {comp.nightsUnfed}n)
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : tribute.bondedCompanionName ? (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Companion</span>
                    <span
                      style={{ color: ownerColor }}
                      className="inline-flex items-center gap-1 font-semibold text-right"
                    >
                      <PawPrint className="w-3 h-3 shrink-0" />
                      <span>{tribute.bondedCompanionName}</span>
                    </span>
                  </div>
                ) : null}
                {tribute.evolvingTraits && tribute.evolvingTraits.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Traits</span>
                    <span className="text-[#D4AF37] font-medium text-right">
                      {tribute.evolvingTraits.map((tr, tIdx) => (
                        <React.Fragment key={`${tr}_${tIdx}`}>
                          {tIdx > 0 && ', '}
                          {tr === 'vengeful_ruthless' &&
                          tribute.vengefulTargetNames &&
                          tribute.vengefulTargetNames.length > 0 ? (
                            <>
                              Vengeful (vs{' '}
                              {renderLinkedList(
                                tribute.vengefulTargetNames,
                                'text-[#D4AF37] font-medium'
                              )}
                              )
                            </>
                          ) : (
                            formatEvolvingTraitLabel(tr)
                          )}
                        </React.Fragment>
                      ))}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] inline-flex items-center gap-1">
                    <Award className="w-3 h-3 text-[#10B981]" />
                    Deeds
                  </span>
                  <span className="font-mono tabular-nums text-[#F8FAFC]">
                    {tribute.goodDeedsGiven} good · {tribute.badDeedsCommitted} bad
                  </span>
                </div>
              </div>

              {tribute.hatedEntries.length > 0 && (
                <div className="pt-2 border-t border-[#2A3441] space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#FCA5A5]">
                    <Flame className="w-3 h-3" />
                    Current Grudges ({tribute.hatedEntries.length})
                  </div>
                  {tribute.hatedEntries.map((h, i) => (
                    <p key={i} className="text-[11px] text-[#CBD5E1]">
                      {renderTributeLink(h.targetName, undefined, 'font-semibold text-[#F8FAFC]')}:{' '}
                      {renderLinkedText(h.reason)}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {tribute.biomeUniqueItems && tribute.biomeUniqueItems.length > 0 && (
              <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Biome Unique Items &amp; Gear
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tribute.biomeUniqueItems.map((item, idx) => {
                    const toneCls =
                      item.tone === 'emerald'
                        ? 'bg-[#10B981]/12 border-[#10B981]/40 text-[#6EE7B7]'
                        : item.tone === 'sky'
                        ? 'bg-[#38BDF8]/12 border-[#38BDF8]/40 text-[#7DD3FC]'
                        : item.tone === 'purple'
                        ? 'bg-[#A855F7]/14 border-[#C084FC]/45 text-[#E9D5FF]'
                        : item.tone === 'rose'
                        ? 'bg-[#F43F5E]/14 border-[#FB7185]/45 text-[#FDA4AF]'
                        : item.tone === 'slate'
                        ? 'bg-[#334155]/35 border-[#64748B]/45 text-[#E2E8F0]'
                        : 'bg-[#F59E0B]/14 border-[#FBBF24]/45 text-[#FDE68A]';
                    return (
                      <span
                        key={`${item.label}_${idx}`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium ${toneCls}`}
                      >
                        <span className="font-semibold">{item.label}</span>
                        {item.detail && (
                          <span className="font-mono text-[10px] opacity-90">
                            · {item.detail}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                  <Swords className="w-3.5 h-3.5 text-[#EF4444]" />
                  Confirmed Kills
                </div>
                <span className="text-xs font-mono tabular-nums font-bold text-[#F8FAFC]">
                  {tribute.kills}
                </span>
              </div>
              {tribute.killedNames.length === 0 ? (
                <p className="text-xs text-[#64748B]">No kills recorded yet.</p>
              ) : (
                <ul className="space-y-1 text-xs text-[#CBD5E1]">
                  {tribute.killedNames.map((victim, idx) => (
                    <li key={`${victim}_${idx}`} className="flex items-center gap-2">
                      <span className="font-mono tabular-nums text-[#64748B] w-4">
                        {idx + 1}.
                      </span>
                      <span>{renderTributeLink(victim, undefined, 'text-[#CBD5E1]')}</span>
                    </li>
                  ))}
                </ul>
              )}
              {(tribute.randomEnemyKills ?? 0) > 0 && (
                <div className="pt-2.5 mt-2.5 border-t border-[#2A3441] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#38BDF8]">
                      Special &amp; Boss Kills
                    </span>
                    <span className="text-xs font-mono tabular-nums font-bold text-[#38BDF8]">
                      {tribute.randomEnemyKills}
                    </span>
                  </div>
                  {tribute.randomEnemyKillsByType &&
                    Object.keys(tribute.randomEnemyKillsByType).length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(tribute.randomEnemyKillsByType)
                          .sort((a, b) => {
                            const aBoss = a[0].includes('(Boss)') ? 1 : 0;
                            const bBoss = b[0].includes('(Boss)') ? 1 : 0;
                            if (bBoss !== aBoss) return bBoss - aBoss;
                            return b[1] - a[1];
                          })
                          .map(([enemyType, count]) => {
                            const lower = enemyType.toLowerCase();
                            const badgeTone = lower.includes('(boss)')
                              ? 'bg-[#D4AF37]/15 border-[#D4AF37]/45 text-[#FDE68A]'
                              : lower.includes('black lantern')
                              ? 'bg-[#334155]/50 border-[#94A3B8]/40 text-[#E2E8F0]'
                              : lower.includes('borg')
                              ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#6EE7B7]'
                              : lower.includes('thing')
                              ? 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#FCA5A5]'
                              : lower.includes('xenomorph') || lower.includes('grid')
                              ? 'bg-[#84CC16]/15 border-[#84CC16]/40 text-[#BEF264]'
                              : lower.includes('yautja') || lower.includes('predator') || lower.includes('youngblood')
                              ? 'bg-[#F97316]/15 border-[#F97316]/45 text-[#FDBA74]'
                              : 'bg-[#161E2B] border-[#2A3441] text-[#CBD5E1]';
                            return (
                              <span
                                key={enemyType}
                                className={`px-2 py-0.5 rounded border text-[11px] font-medium ${badgeTone}`}
                              >
                                {enemyType} ×{count}
                              </span>
                            );
                          })}
                      </div>
                    )}
                </div>
              )}
            </div>
          </div>
    </div>
  );
};

export const TributeInspectorModal: React.FC<TributeInspectorModalProps> = ({
  tribute,
  roster,
  storyPages,
  storyCutoff,
  arenaThemeId,
  onClose,
  onSpotlight,
  onInspectTribute,
  onInspectCompanion,
  onInspectNpcAlly,
}) => {
  useEffect(() => {
    if (!tribute) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tribute, onClose]);

  const [activeTab, setActiveTab] = React.useState<'current' | 'story' | 'career'>('current');

  useEffect(() => {
    setActiveTab('current');
  }, [tribute?.id]);

  const storySections = useMemo(() => {
    if (!tribute || !storyPages || storyPages.length === 0) return [];
    const maxPageIdx = Math.min(
      storyCutoff?.pageIndex ?? storyPages.length - 1,
      storyPages.length - 1
    );
    const sections: Array<{ pageId: string; title: string; entries: LogEntry[] }> = [];
    for (let i = 0; i <= maxPageIdx; i++) {
      const p = storyPages[i];
      if (!p) continue;
      const ordered = getOrderedEntriesForPage(p);
      const matched: LogEntry[] = [];
      for (const entry of ordered) {
        if (entryInvolvesTribute(entry, tribute.id)) {
          matched.push(entry);
        }
        if (i === maxPageIdx && storyCutoff?.entryId && entry.id === storyCutoff.entryId) {
          break;
        }
      }
      if (matched.length > 0) {
        sections.push({ pageId: p.id, title: p.title, entries: matched });
      }
    }
    return sections;
  }, [tribute, storyPages, storyCutoff?.pageIndex, storyCutoff?.entryId]);

  const totalStoryEvents = useMemo(
    () => storySections.reduce((sum, sec) => sum + sec.entries.length, 0),
    [storySections]
  );

  if (!tribute) return null;

  const statusBadge = tribute.alcatrazEscaped
    ? { label: 'Escaped the Rock', cls: 'text-[#22D3EE]' }
    : tribute.isBlackLanternMinion && tribute.alive
    ? { label: 'Black Lantern Minion', cls: 'text-[#D4D4D8]' }
    : !tribute.alive && tribute.isBlackLantern
    ? { label: 'Black Lantern', cls: 'text-[#A1A1AA]' }
    : !tribute.alive && tribute.isBorgAssimilated
    ? { label: 'Borg Drone', cls: 'text-[#4ADE80]' }
    : tribute.alive
    ? { label: 'Alive', cls: 'text-[#10B981]' }
    : { label: 'Deceased', cls: 'text-[#EF4444]' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tribute-inspector-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#181F26] border border-[#2A3441] rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2A3441] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <TributeAvatar
              src={tribute.avatarUrl}
              name={tribute.name}
              nameColor={tribute.alive ? (tribute.teamColor ?? tribute.nameColor) : undefined}
              size="lg"
              grayscale={!tribute.alive}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="tribute-inspector-title"
                  style={
                    tribute.alive && (tribute.teamColor ?? tribute.nameColor)
                      ? { color: tribute.teamColor ?? tribute.nameColor }
                      : undefined
                  }
                  className="text-xl font-bold text-[#F8FAFC] truncate"
                >
                  {tribute.name}
                </h2>
                <span className={`text-xs font-semibold ${statusBadge.cls}`}>
                  {statusBadge.label}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                District {tribute.district} · {tribute.pronouns} ·{' '}
                <span className="capitalize">{tribute.morality}</span> ·{' '}
                <span className="capitalize">{tribute.courage}</span>
                {tribute.alive && !tribute.alcatrazEscaped
                  ? ` · ${
                      tribute.labyrinthEscaped
                        ? getLabyrinthRingLabel(5)
                        : typeof tribute.labyrinthRing === 'number'
                        ? getLabyrinthRingLabel(tribute.labyrinthRing)
                        : LOCATION_NAMES[tribute.location]
                    }`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onSpotlight && (
              <button
                type="button"
                onClick={() => {
                  onSpotlight(tribute.id);
                  onClose();
                }}
                className="px-3 py-1.5 text-xs font-medium text-[#D4AF37] bg-[#0F1419] border border-[#D4AF37]/40 rounded-lg hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                Spotlight in Log
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tribute inspector"
              className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#0F1419] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-2.5 border-b border-[#2A3441] flex items-center gap-2 bg-[#131920]">
          <button
            type="button"
            onClick={() => setActiveTab('current')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'current'
                ? 'border-[#D4AF37] text-[#F8FAFC]'
                : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Current Game
          </button>
          {storyPages && storyPages.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('story')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'story'
                  ? 'border-[#D4AF37] text-[#F8FAFC]'
                  : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Story So Far
              <span className="text-[10px] font-mono tabular-nums text-[#94A3B8]">
                ({totalStoryEvents})
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('career')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'career'
                ? 'border-[#D4AF37] text-[#F8FAFC]'
                : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Career Stats
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {activeTab === 'career' ? (
            <TributeCareerStatsBody
              tributeName={tribute.name}
              fallbackAvatarUrl={tribute.avatarUrl}
            />
          ) : activeTab === 'story' ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                <span>
                  Chronological log for <span className="text-[#F8FAFC] font-semibold">{tribute.name}</span> up to this exact moment (no future spoilers).
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  {totalStoryEvents} {totalStoryEvents === 1 ? 'event' : 'events'}
                </span>
              </div>
              {storySections.length === 0 ? (
                <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#94A3B8]">
                  No logged events for {tribute.name} up to this point yet.
                </div>
              ) : (
                storySections.map((sec) => (
                  <div key={sec.pageId} className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37] border-b border-[#2A3441] pb-1">
                      {sec.title}
                    </div>
                    <div className="space-y-2">
                      {sec.entries.map((e) => (
                        <div
                          key={e.id}
                          className={`p-3 rounded-lg border text-xs leading-relaxed ${
                            e.category === 'revival'
                              ? 'bg-white/[0.06] border-white/40 text-white'
                              : e.diedIds?.includes(tribute.id)
                              ? 'bg-[#EF4444]/10 border-[#EF4444]/40 text-[#FECACA]'
                              : 'bg-[#0F1419] border-[#2A3441] text-[#E2E8F0]'
                          }`}
                        >
                          <div className="text-[10px] uppercase tracking-wider text-[#94A3B8] mb-1">
                            {e.category}
                          </div>
                          <div>{e.text}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <TributeCardBody
              tribute={tribute}
              roster={roster}
              arenaThemeId={arenaThemeId}
              onInspectTribute={onInspectTribute}
              onInspectCompanion={onInspectCompanion}
              onInspectNpcAlly={onInspectNpcAlly}
            />
          )}
        </div>
      </div>
    </div>
  );
};
