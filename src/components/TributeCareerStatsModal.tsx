import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Crosshair,
  Download,
  Eye,
  EyeOff,
  Heart,
  History,
  Lock,
  Skull,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  TRIBUTE_BADGE_DEFINITIONS,
  hasAllTributeBadges,
  sanitizeBadgeList,
} from '../engine/badgesAndAchievements';
import { ARENA_THEMES } from '../engine/arenaThemes';
import {
  CareerBondEntry,
  HallOfFameLegendRecord,
  HallOfFameRecordDefinition,
  HallOfFameSingleGameRecord,
  getHeldRecordsForTribute,
  getTributeCareerBonds,
  loadHallOfFame,
} from '../engine/hallOfFame';
import {
  SeasonTributeRecord,
  getSeasonRecordByName,
  loadSeasonStats,
} from '../engine/seasonStats';
import { TributeSetup } from '../engine/types';
import { TributeAvatar } from './TributeAvatar';
import { TributeMasteryIcons } from './TributeMasteryIcons';

export interface TributeCareerStatsBodyProps {
  tributeName: string;
  fallbackAvatarUrl?: string;
  seasonRecord?: SeasonTributeRecord;
  hofRecord?: HallOfFameLegendRecord;
  heldRecords?: {
    def: HallOfFameRecordDefinition;
    record: HallOfFameSingleGameRecord;
  }[];
  /**
   * When provided (e.g. from TributeCareerStatsModal), clicking another tribute's name
   * delegates navigation upward so the modal header also updates.
   * When omitted (e.g. embedded inside Tribute Card / Story Recap tabs), the body manages
   * its own navigation stack with a back button.
   */
  onSelectTributeName?: (name: string) => void;
  /** Optional compact header shown when navigating to another tribute inside an embedded tab */
  showEmbeddedIdentityHeader?: boolean;
}

export const TributeCareerStatsBody: React.FC<TributeCareerStatsBodyProps> = ({
  tributeName,
  fallbackAvatarUrl,
  seasonRecord: propSeasonRecord,
  hofRecord: propHofRecord,
  heldRecords: propHeldRecords,
  onSelectTributeName,
  showEmbeddedIdentityHeader = false,
}) => {
  const [showMissingBadges, setShowMissingBadges] = useState(false);
  const [navStack, setNavStack] = useState<string[]>([]);

  // Reset internal stack when root tribute prop changes
  useEffect(() => {
    setNavStack([]);
    setShowMissingBadges(false);
  }, [tributeName]);

  const activeName =
    navStack.length > 0 ? navStack[navStack.length - 1] : tributeName;
  const isNavigatedAway = navStack.length > 0;
  const prevName =
    navStack.length > 1
      ? navStack[navStack.length - 2]
      : navStack.length === 1
      ? tributeName
      : null;

  const { resolvedSeasonRec, resolvedHofRec, resolvedHeldRecords } = useMemo(() => {
    const hofStore = loadHallOfFame();
    const seasonStore = loadSeasonStats();
    const key = activeName.trim().toLowerCase();

    if (!isNavigatedAway && (propSeasonRecord || propHofRecord || propHeldRecords)) {
      return {
        resolvedSeasonRec: propSeasonRecord ?? getSeasonRecordByName(seasonStore, activeName),
        resolvedHofRec: propHofRecord ?? hofStore.tributes[key],
        resolvedHeldRecords:
          propHeldRecords ?? getHeldRecordsForTribute(hofStore, activeName),
      };
    }

    return {
      resolvedSeasonRec: getSeasonRecordByName(seasonStore, activeName),
      resolvedHofRec: hofStore.tributes[key],
      resolvedHeldRecords: getHeldRecordsForTribute(hofStore, activeName),
    };
  }, [activeName, isNavigatedAway, propSeasonRecord, propHofRecord, propHeldRecords]);

  const handleLinkClick = (targetName: string) => {
    const clean = targetName.trim();
    if (!clean) return;
    if (clean.toLowerCase() === activeName.trim().toLowerCase()) return;
    if (onSelectTributeName) {
      onSelectTributeName(clean);
    } else {
      setNavStack((prev) => [...prev, clean]);
      setShowMissingBadges(false);
    }
  };

  const mergedBadges = useMemo(() => {
    return sanitizeBadgeList([
      ...(resolvedSeasonRec?.badges ?? []),
      ...(resolvedHofRec?.badges ?? []),
    ]);
  }, [resolvedSeasonRec, resolvedHofRec]);

  const earnedBadgeSet = useMemo(() => new Set(mergedBadges), [mergedBadges]);
  const earnedDefs = useMemo(
    () => TRIBUTE_BADGE_DEFINITIONS.filter((b) => earnedBadgeSet.has(b.id)),
    [earnedBadgeSet]
  );
  const missingDefs = useMemo(
    () => TRIBUTE_BADGE_DEFINITIONS.filter((b) => !earnedBadgeSet.has(b.id)),
    [earnedBadgeSet]
  );

  const careerBonds = useMemo(
    () => getTributeCareerBonds(resolvedHofRec),
    [resolvedHofRec]
  );

  const displayName = resolvedHofRec?.name ?? resolvedSeasonRec?.name ?? activeName;
  const resolvedAvatar =
    (!isNavigatedAway ? fallbackAvatarUrl : undefined) ??
    resolvedSeasonRec?.avatarUrl ??
    resolvedHofRec?.avatarUrl;
  const isInducted = Boolean(resolvedHofRec?.inducted);
  const allBadgesEarned = hasAllTributeBadges(mergedBadges);

  const gamesPlayed = Math.max(
    resolvedSeasonRec?.gamesPlayed ?? 0,
    resolvedHofRec?.gamesPlayed ?? 0
  );
  const wins = Math.max(resolvedSeasonRec?.wins ?? 0, resolvedHofRec?.wins ?? 0);
  const winRate = gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0;
  const totalKills = Math.max(
    resolvedSeasonRec?.totalKills ?? 0,
    resolvedHofRec?.totalKills ?? 0
  );
  const avgKills = gamesPlayed > 0 ? (totalKills / gamesPlayed).toFixed(1) : '0.0';
  const bestSingleGameKills = Math.max(
    resolvedSeasonRec?.bestSingleGameKills ?? 0,
    resolvedHofRec?.bestSingleGameKills ?? 0
  );
  const bestWinStreak = Math.max(
    resolvedSeasonRec?.bestWinStreak ?? 0,
    resolvedHofRec?.bestWinStreak ?? 0
  );
  const bestPlacementRaw = Math.min(
    resolvedSeasonRec?.bestPlacement ?? 999,
    resolvedHofRec?.bestPlacement ?? 999
  );
  const bestPlacement = bestPlacementRaw < 999 ? `#${bestPlacementRaw}` : '—';
  const totalRomances = Math.max(
    resolvedSeasonRec?.totalRomances ?? 0,
    resolvedHofRec?.totalRomances ?? 0
  );
  const totalSex = Math.max(
    resolvedSeasonRec?.totalSex ?? 0,
    resolvedHofRec?.totalSex ?? 0
  );
  const totalAffairs = Math.max(
    resolvedSeasonRec?.totalAffairs ?? 0,
    resolvedHofRec?.totalAffairs ?? 0
  );
  const totalBetrayals = Math.max(
    resolvedSeasonRec?.totalBetrayals ?? 0,
    resolvedHofRec?.totalBetrayals ?? 0
  );
  const totalGoodDeeds = Math.max(
    resolvedSeasonRec?.totalGoodDeeds ?? 0,
    resolvedHofRec?.totalGoodDeeds ?? 0
  );
  const totalBadDeeds = Math.max(
    resolvedSeasonRec?.totalBadDeeds ?? 0,
    resolvedHofRec?.totalBadDeeds ?? 0
  );
  const totalFunds = Math.max(
    resolvedSeasonRec?.totalFundsReceived ?? 0,
    resolvedHofRec?.totalFundsReceived ?? 0
  );
  const totalTrophies = Math.max(
    resolvedSeasonRec?.totalTrophies ?? 0,
    resolvedHofRec?.totalTrophies ?? 0
  );
  const bestPeakPop = Math.max(
    resolvedSeasonRec?.bestPeakPopularity ?? 0,
    resolvedHofRec?.bestPeakPopularity ?? 0
  );
  const bestPeakCombat = Math.max(
    resolvedSeasonRec?.bestPeakCombatScore ?? 0,
    resolvedHofRec?.bestPeakCombatScore ?? 0
  );
  const bestDays = Math.max(
    resolvedSeasonRec?.bestSingleGameDaysSurvived ?? 0,
    resolvedHofRec?.bestSingleGameDaysSurvived ?? 0
  );

  const statItems: { label: string; value: string; highlight?: boolean }[] = [
    { label: 'Games Played', value: String(gamesPlayed) },
    { label: 'Career Wins', value: `${wins} (${winRate}%)`, highlight: wins > 0 },
    { label: 'Best Win Streak', value: String(bestWinStreak) },
    { label: 'Best Placement', value: bestPlacement },
    { label: 'Career Kills', value: `${totalKills} (${avgKills}/g)` },
    { label: 'Best Kills (1 Game)', value: String(bestSingleGameKills) },
    { label: 'Longest Survival', value: bestDays > 0 ? `${bestDays}d` : '—' },
    { label: 'Peak Popularity', value: String(bestPeakPop) },
    { label: 'Peak Combat Score', value: String(bestPeakCombat) },
    { label: 'Total Trophies', value: String(totalTrophies) },
    { label: 'Total Sponsor Funds', value: String(Math.round(totalFunds * 10) / 10) },
    { label: 'Romances / Affairs', value: `${totalRomances} / ${totalAffairs}` },
    { label: 'Intimate Encounters', value: String(totalSex) },
    { label: 'Betrayals', value: String(totalBetrayals) },
    { label: 'Good / Bad Deeds', value: `${totalGoodDeeds} / ${totalBadDeeds}` },
    {
      label: 'Tribute Badges',
      value: `${earnedDefs.length} / ${TRIBUTE_BADGE_DEFINITIONS.length}`,
      highlight: allBadgesEarned,
    },
  ];

  const bondCards: {
    id: string;
    label: string;
    subtitle: string;
    entries: CareerBondEntry[];
    icon: React.ReactNode;
    accentClass: string;
    unit: (count: number) => string;
  }[] = [
    {
      id: 'best_friend',
      label: 'Best Friend',
      subtitle: 'Most games as teammates',
      entries: careerBonds.bestFriends,
      icon: <Users className="w-3.5 h-3.5 text-[#34D399]" />,
      accentClass: 'border-[#34D399]/35',
      unit: (c: number) => `${c} ${c === 1 ? 'team' : 'teams'}`,
    },
    {
      id: 'true_love',
      label: 'True Love',
      subtitle: 'Most romances together',
      entries: careerBonds.trueLoves,
      icon: <Heart className="w-3.5 h-3.5 text-[#F472B6]" />,
      accentClass: 'border-[#F472B6]/35',
      unit: (c: number) => `${c} ${c === 1 ? 'romance' : 'romances'}`,
    },
    {
      id: 'archnemesis',
      label: 'Archnemesis',
      subtitle: 'Most games as rivals',
      entries: careerBonds.archnemeses,
      icon: <Swords className="w-3.5 h-3.5 text-[#F59E0B]" />,
      accentClass: 'border-[#F59E0B]/35',
      unit: (c: number) => `${c} ${c === 1 ? 'rivalry' : 'rivalries'}`,
    },
    {
      id: 'prey',
      label: 'Prey',
      subtitle: 'Eliminated most often',
      entries: careerBonds.prey,
      icon: <Crosshair className="w-3.5 h-3.5 text-[#38BDF8]" />,
      accentClass: 'border-[#38BDF8]/35',
      unit: (c: number) => `${c} ${c === 1 ? 'kill' : 'kills'}`,
    },
    {
      id: 'predator',
      label: 'Predator',
      subtitle: 'Eliminated by most often',
      entries: careerBonds.predators,
      icon: <Skull className="w-3.5 h-3.5 text-[#EF4444]" />,
      accentClass: 'border-[#EF4444]/35',
      unit: (c: number) => `${c} ${c === 1 ? 'death' : 'deaths'}`,
    },
  ].filter((card) => card.entries.length > 0);

  const recentWins = (resolvedHofRec?.victoryHistory ?? []).slice(0, 6);
  const recentGames = (resolvedHofRec?.recentGames ?? []).slice(0, 12);

  const renderTributeButton = (name: string, className = '') => (
    <button
      type="button"
      onClick={() => handleLinkClick(name)}
      className={`text-[#F8FAFC] hover:text-[#D4AF37] underline decoration-[#D4AF37]/40 hover:decoration-[#D4AF37] underline-offset-2 font-semibold transition-colors cursor-pointer ${className}`}
      title={`View ${name}'s Career Stats`}
    >
      {name}
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Back navigation bar when drilling into another tribute inside an embedded tab */}
      {isNavigatedAway && prevName && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#D4AF37]/35 bg-[#131920] px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <TributeAvatar src={resolvedAvatar} name={displayName} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-bold text-[#F8FAFC] truncate">
                  {displayName}
                </span>
                <TributeMasteryIcons
                  isPastVictor={wins > 0}
                  pastWins={wins}
                  isVictorQuellWinner={
                    (resolvedSeasonRec?.victorQuellWins ?? 0) > 0 ||
                    earnedBadgeSet.has('all_star_victor')
                  }
                  victorQuellWins={resolvedSeasonRec?.victorQuellWins ?? 0}
                  isInductedLegend={isInducted}
                  hasAllBadges={allBadgesEarned}
                  size="xs"
                />
              </div>
              <div className="text-[11px] font-mono text-[#94A3B8]">
                Career Profile
                {typeof resolvedHofRec?.lastDistrict === 'number'
                  ? ` · District ${resolvedHofRec.lastDistrict}`
                  : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setNavStack((prev) => prev.slice(0, -1))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#2A3441] bg-[#0F1419] text-[#CBD5E1] hover:border-[#D4AF37] hover:text-[#F8FAFC] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {prevName}
          </button>
        </div>
      )}

      {showEmbeddedIdentityHeader && !isNavigatedAway && (
        <div className="flex items-center gap-3 pb-1">
          <TributeAvatar src={resolvedAvatar} name={displayName} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-bold text-[#F8FAFC] truncate">
                {displayName}
              </span>
              <TributeMasteryIcons
                isPastVictor={wins > 0}
                pastWins={wins}
                isVictorQuellWinner={
                  (resolvedSeasonRec?.victorQuellWins ?? 0) > 0 ||
                  earnedBadgeSet.has('all_star_victor')
                }
                victorQuellWins={resolvedSeasonRec?.victorQuellWins ?? 0}
                isInductedLegend={isInducted}
                hasAllBadges={allBadgesEarned}
                size="sm"
              />
            </div>
            {isInducted &&
              resolvedHofRec?.inductionReasons &&
              resolvedHofRec.inductionReasons.length > 0 && (
                <div className="text-[11px] text-[#D4AF37] mt-0.5">
                  Hall of Fame Legend: {resolvedHofRec.inductionReasons.join(' · ')}
                </div>
              )}
          </div>
        </div>
      )}

      {/* Career Statistics */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Career Statistics
        </h3>
        {gamesPlayed === 0 ? (
          <div className="rounded-lg border border-[#2A3441] bg-[#131920] px-4 py-4 text-xs text-[#94A3B8]">
            No completed games recorded for {displayName} yet. Complete a game to start building their career ledger.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="min-w-0 overflow-hidden rounded-lg border border-[#2A3441]/80 bg-[#131920] px-3 py-2.5"
              >
                <div className="text-[10px] uppercase tracking-wider text-[#64748B] truncate">
                  {item.label}
                </div>
                <div
                  title={item.value}
                  className={`text-sm font-bold font-mono tabular-nums mt-0.5 truncate ${
                    item.highlight ? 'text-[#D4AF37]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Career Bonds & Rivalries (Best Friend, True Love, Archnemesis, Prey, Predator — max 3 ties) */}
      {bondCards.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Career Bonds &amp; Rivalries
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {bondCards.map((card) => (
              <div
                key={card.id}
                className={`rounded-lg border ${card.accentClass} bg-[#131920] px-3.5 py-2.5 space-y-1.5`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E2E8F0]">
                    {card.icon}
                    <span>{card.label}</span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                    {card.unit(card.entries[0].count)}
                  </span>
                </div>
                <div className="text-xs text-[#CBD5E1] leading-snug flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  {card.entries.map((entry, idx) => (
                    <React.Fragment key={entry.key}>
                      {renderTributeButton(entry.name)}
                      {idx < card.entries.length - 1 && (
                        <span className="text-[#64748B]">·</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <div className="text-[10px] text-[#64748B]">
                  {card.subtitle}
                  {card.entries.length > 1 ? ` (${card.entries.length}-way tie)` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Wins */}
      {recentWins.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Recent Wins ({resolvedHofRec?.victoryHistory?.length ?? recentWins.length})</span>
          </h3>
          <div className="space-y-2">
            {recentWins.map((v, idx) => {
              const biomeName = v.arenaThemeId
                ? ARENA_THEMES[v.arenaThemeId]?.name ?? v.arenaThemeId
                : null;
              return (
                <div
                  key={`${v.gameNumber}-${v.completedAt}-${idx}`}
                  className="rounded-lg border border-[#D4AF37]/35 bg-[#141C24] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#F8FAFC] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="text-[#D4AF37] font-mono tabular-nums">
                        Game #{v.gameNumber}
                      </span>
                      {biomeName && (
                        <>
                          <span className="text-[#64748B]">·</span>
                          <span className="text-[#E2E8F0]">{biomeName}</span>
                        </>
                      )}
                      <span className="text-[#64748B]">·</span>
                      <span className="text-[#94A3B8] font-mono tabular-nums">
                        #1{v.totalTributes ? ` / ${v.totalTributes}` : ''}
                      </span>
                    </div>
                    {v.coVictors && v.coVictors.length > 0 && (
                      <div className="text-[11px] text-[#94A3B8] mt-0.5 flex flex-wrap items-center gap-x-1 gap-y-0.5">
                        <span>Co-victors:</span>
                        {v.coVictors.map((cv, cIdx) => (
                          <React.Fragment key={cv}>
                            {renderTributeButton(cv, 'text-[11px]')}
                            {cIdx < v.coVictors!.length - 1 && <span>,</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#CBD5E1] shrink-0 flex items-center gap-2">
                    <span>D{v.district}</span>
                    <span className="text-[#475569]">·</span>
                    <span>{v.kills} {v.kills === 1 ? 'kill' : 'kills'}</span>
                    <span className="text-[#475569]">·</span>
                    <span>{v.daysLasted}d</span>
                    {typeof v.trophies === 'number' && v.trophies > 0 && (
                      <>
                        <span className="text-[#475569]">·</span>
                        <span className="text-[#D4AF37]">{v.trophies}T</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Games */}
      {recentGames.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Recent Games ({recentGames.length})</span>
          </h3>
          <div className="rounded-lg border border-[#2A3441] bg-[#131920] divide-y divide-[#2A3441]/70 overflow-hidden">
            {recentGames.map((g, idx) => {
              const biomeName = ARENA_THEMES[g.arenaThemeId]?.name ?? g.arenaThemeId;
              return (
                <div
                  key={`${g.gameNumber}-${g.completedAt}-${idx}`}
                  className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="font-mono tabular-nums font-semibold text-[#94A3B8]">
                        Game #{g.gameNumber}
                      </span>
                      <span className="text-[#475569]">·</span>
                      <span
                        className={`font-semibold font-mono tabular-nums ${
                          g.isWin ? 'text-[#D4AF37]' : 'text-[#E2E8F0]'
                        }`}
                      >
                        {g.isWin ? 'Victor (#1)' : `#${g.placement} / ${g.totalTributes}`}
                      </span>
                      <span className="text-[#475569]">·</span>
                      <span className="text-[#CBD5E1]">{biomeName}</span>
                    </div>
                    {!g.isWin && (g.killerName || g.causeOfDeath) && (
                      <div className="text-[11px] text-[#94A3B8] mt-0.5 truncate">
                        {g.killerName ? (
                          <>
                            Eliminated by {renderTributeButton(g.killerName, 'text-[11px]')}
                            {g.causeOfDeath ? ` — ${g.causeOfDeath}` : ''}
                          </>
                        ) : (
                          g.causeOfDeath
                        )}
                      </div>
                    )}
                    {g.isWin && g.coVictorNames && g.coVictorNames.length > 0 && (
                      <div className="text-[11px] text-[#94A3B8] mt-0.5 flex flex-wrap items-center gap-x-1">
                        <span>Won alongside</span>
                        {g.coVictorNames.map((cv, cIdx) => (
                          <React.Fragment key={cv}>
                            {renderTributeButton(cv, 'text-[11px]')}
                            {cIdx < g.coVictorNames!.length - 1 && <span>,</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#94A3B8] shrink-0 flex items-center gap-2">
                    <span>D{g.district}</span>
                    <span className="text-[#475569]">·</span>
                    <span className="text-[#E2E8F0]">
                      {g.kills} {g.kills === 1 ? 'kill' : 'kills'}
                    </span>
                    <span className="text-[#475569]">·</span>
                    <span>{g.daysSurvived}d</span>
                    {typeof g.trophies === 'number' && g.trophies > 0 && (
                      <>
                        <span className="text-[#475569]">·</span>
                        <span className="text-[#D4AF37]">{g.trophies}T</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* All-Time Records Held */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>All-Time Records Held ({resolvedHeldRecords.length})</span>
        </h3>
        {resolvedHeldRecords.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            Does not currently hold any Hall of Fame All-Time Records.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {resolvedHeldRecords.map(({ def, record }) => (
              <div
                key={def.id}
                className="rounded-lg border border-[#D4AF37]/45 bg-[#141C24] px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F8FAFC] truncate">
                    {def.title}
                  </div>
                  <div className="text-[11px] font-mono text-[#94A3B8]">
                    Game #{record.gameNumber}
                    {record.detail ? ` · ${record.detail}` : ''}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-base font-bold font-mono tabular-nums text-[#D4AF37]">
                    {record.value}
                  </div>
                  <div className="text-[10px] uppercase text-[#64748B]">{def.unit}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Badges Section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>
              Tribute Badges ({earnedDefs.length} / {TRIBUTE_BADGE_DEFINITIONS.length})
            </span>
          </h3>
          {missingDefs.length > 0 && (
            <button
              type="button"
              onClick={() => setShowMissingBadges((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#2A3441] bg-[#0F1419] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              {showMissingBadges ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-[#94A3B8]" />
                  <span>Hide Missing Badges ({missingDefs.length})</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Show Missing Badges ({missingDefs.length})</span>
                </>
              )}
            </button>
          )}
        </div>

        {earnedDefs.length === 0 ? (
          <p className="text-xs text-[#64748B]">No tribute badges earned yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {earnedDefs.map((b) => (
              <div
                key={b.id}
                className="rounded-lg border border-[#D4AF37]/45 bg-[#141C24] px-3 py-2.5 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F8FAFC]">{b.name}</div>
                  <p className="text-[11px] text-[#CBD5E1] leading-snug mt-0.5">
                    {b.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {showMissingBadges && missingDefs.length > 0 && (
          <div className="pt-2 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Unearned Badges ({missingDefs.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {missingDefs.map((b) => (
                <div
                  key={b.id}
                  className="rounded-lg border border-[#2A3441]/70 bg-[#0F1419]/80 px-3 py-2.5 flex items-start gap-2.5 opacity-80"
                >
                  <Lock className="w-4 h-4 text-[#475569] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#94A3B8]">{b.name}</div>
                    <p className="text-[11px] text-[#64748B] leading-snug mt-0.5">
                      {b.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

interface TributeCareerStatsModalProps {
  open: boolean;
  onClose: () => void;
  tributeName: string;
  avatarUrl?: string;
  seasonRecord?: SeasonTributeRecord;
  hofRecord?: HallOfFameLegendRecord;
  savedSetup?: TributeSetup;
  heldRecords: {
    def: HallOfFameRecordDefinition;
    record: HallOfFameSingleGameRecord;
  }[];
  onDownloadTribute?: () => void;
  onSelectTributeName?: (name: string) => void;
}

export const TributeCareerStatsModal: React.FC<TributeCareerStatsModalProps> = ({
  open,
  onClose,
  tributeName,
  avatarUrl,
  seasonRecord,
  hofRecord,
  savedSetup,
  heldRecords,
  onDownloadTribute,
  onSelectTributeName,
}) => {
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    if (!open) setHistory([]);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const mergedBadges = useMemo(() => {
    return sanitizeBadgeList([
      ...(seasonRecord?.badges ?? []),
      ...(hofRecord?.badges ?? []),
    ]);
  }, [seasonRecord, hofRecord]);

  const earnedBadgeSet = useMemo(() => new Set(mergedBadges), [mergedBadges]);

  if (!open) return null;

  const resolvedAvatar =
    avatarUrl || savedSetup?.avatarUrl || seasonRecord?.avatarUrl || hofRecord?.avatarUrl;
  const district =
    savedSetup?.district ?? seasonRecord?.lastDistrict ?? hofRecord?.lastDistrict;
  const isInducted = Boolean(hofRecord?.inducted);
  const allBadgesEarned = hasAllTributeBadges(mergedBadges);
  const wins = Math.max(seasonRecord?.wins ?? 0, hofRecord?.wins ?? 0);

  const str = savedSetup?.str ?? seasonRecord?.str ?? hofRecord?.str;
  const dex = savedSetup?.dex ?? seasonRecord?.dex ?? hofRecord?.dex;
  const intStat = savedSetup?.int ?? seasonRecord?.int ?? hofRecord?.int;
  const cha = savedSetup?.cha ?? seasonRecord?.cha ?? hofRecord?.cha;
  const morality = savedSetup?.morality ?? seasonRecord?.morality ?? hofRecord?.morality;
  const courage = savedSetup?.courage ?? seasonRecord?.courage ?? hofRecord?.courage;
  const pronouns = savedSetup?.pronouns ?? seasonRecord?.pronouns ?? hofRecord?.pronouns;

  const handleNavigate = (nextName: string) => {
    if (!onSelectTributeName) return;
    setHistory((prev) => [...prev, tributeName]);
    onSelectTributeName(nextName);
  };

  const handleBack = () => {
    if (!onSelectTributeName || history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    onSelectTributeName(previous);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2A3441] gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <TributeAvatar src={resolvedAvatar} name={tributeName} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-[#F8FAFC] leading-tight truncate">
                  {tributeName}
                </h2>
                <TributeMasteryIcons
                  isPastVictor={wins > 0}
                  pastWins={wins}
                  isVictorQuellWinner={
                    (seasonRecord?.victorQuellWins ?? 0) > 0 ||
                    earnedBadgeSet.has('all_star_victor')
                  }
                  victorQuellWins={seasonRecord?.victorQuellWins ?? 0}
                  isInductedLegend={isInducted}
                  hasAllBadges={allBadgesEarned}
                  size="md"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8] font-mono mt-0.5">
                {typeof district === 'number' && <span>District {district}</span>}
                {pronouns && (
                  <>
                    <span>·</span>
                    <span>{pronouns}</span>
                  </>
                )}
                {typeof str === 'number' && (
                  <>
                    <span>·</span>
                    <span>
                      STR {str} / DEX {dex ?? 0} / INT {intStat ?? 0} / CHA {cha ?? 0}
                    </span>
                  </>
                )}
                {morality && courage && (
                  <>
                    <span>·</span>
                    <span className="capitalize">
                      {morality} / {courage}
                    </span>
                  </>
                )}
              </div>
              {isInducted && hofRecord?.inductionReasons && hofRecord.inductionReasons.length > 0 && (
                <div className="text-[11px] text-[#D4AF37] mt-1">
                  Hall of Fame Legend: {hofRecord.inductionReasons.join(' · ')}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onSelectTributeName && history.length > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2A3441] bg-[#0F1419] text-[#CBD5E1] hover:border-[#D4AF37] hover:text-[#F8FAFC] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to {history[history.length - 1]}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#F8FAFC] p-1.5 rounded-lg hover:bg-[#2A3441]/50 transition-colors cursor-pointer shrink-0"
              aria-label="Close tribute career stats"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 flex-1">
          <TributeCareerStatsBody
            tributeName={tributeName}
            fallbackAvatarUrl={resolvedAvatar}
            seasonRecord={seasonRecord}
            hofRecord={hofRecord}
            heldRecords={heldRecords}
            onSelectTributeName={onSelectTributeName ? handleNavigate : undefined}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#2A3441] flex items-center justify-between gap-3">
          <div>
            {onDownloadTribute && (
              <button
                type="button"
                onClick={onDownloadTribute}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                Download Tribute
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
