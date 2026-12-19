import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Lock,
  Trophy,
  X,
} from 'lucide-react';
import {
  TRIBUTE_BADGE_DEFINITIONS,
  hasAllTributeBadges,
  sanitizeBadgeList,
} from '../engine/badgesAndAchievements';
import {
  HallOfFameLegendRecord,
  HallOfFameRecordDefinition,
  HallOfFameSingleGameRecord,
} from '../engine/hallOfFame';
import { SeasonTributeRecord } from '../engine/seasonStats';
import { TributeSetup } from '../engine/types';
import { TributeAvatar } from './TributeAvatar';
import { TributeMasteryIcons } from './TributeMasteryIcons';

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
}) => {
  const [showMissingBadges, setShowMissingBadges] = useState(false);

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

  const earnedDefs = useMemo(
    () => TRIBUTE_BADGE_DEFINITIONS.filter((b) => earnedBadgeSet.has(b.id)),
    [earnedBadgeSet]
  );

  const missingDefs = useMemo(
    () => TRIBUTE_BADGE_DEFINITIONS.filter((b) => !earnedBadgeSet.has(b.id)),
    [earnedBadgeSet]
  );

  if (!open) return null;

  const resolvedAvatar =
    avatarUrl || savedSetup?.avatarUrl || seasonRecord?.avatarUrl || hofRecord?.avatarUrl;
  const district =
    savedSetup?.district ?? seasonRecord?.lastDistrict ?? hofRecord?.lastDistrict;
  const isInducted = Boolean(hofRecord?.inducted);
  const allBadgesEarned = hasAllTributeBadges(mergedBadges);

  const gamesPlayed = Math.max(
    seasonRecord?.gamesPlayed ?? 0,
    hofRecord?.gamesPlayed ?? 0
  );
  const wins = Math.max(seasonRecord?.wins ?? 0, hofRecord?.wins ?? 0);
  const winRate = gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0;
  const totalKills = Math.max(seasonRecord?.totalKills ?? 0, hofRecord?.totalKills ?? 0);
  const avgKills = gamesPlayed > 0 ? (totalKills / gamesPlayed).toFixed(1) : '0.0';
  const bestSingleGameKills = Math.max(
    seasonRecord?.bestSingleGameKills ?? 0,
    hofRecord?.bestSingleGameKills ?? 0
  );
  const bestWinStreak = Math.max(
    seasonRecord?.bestWinStreak ?? 0,
    hofRecord?.bestWinStreak ?? 0
  );
  const bestPlacementRaw = Math.min(
    seasonRecord?.bestPlacement ?? 999,
    hofRecord?.bestPlacement ?? 999
  );
  const bestPlacement = bestPlacementRaw < 999 ? `#${bestPlacementRaw}` : '—';
  const totalRomances = Math.max(
    seasonRecord?.totalRomances ?? 0,
    hofRecord?.totalRomances ?? 0
  );
  const totalSex = Math.max(seasonRecord?.totalSex ?? 0, hofRecord?.totalSex ?? 0);
  const totalAffairs = Math.max(
    seasonRecord?.totalAffairs ?? 0,
    hofRecord?.totalAffairs ?? 0
  );
  const totalBetrayals = Math.max(
    seasonRecord?.totalBetrayals ?? 0,
    hofRecord?.totalBetrayals ?? 0
  );
  const totalGoodDeeds = Math.max(
    seasonRecord?.totalGoodDeeds ?? 0,
    hofRecord?.totalGoodDeeds ?? 0
  );
  const totalBadDeeds = Math.max(
    seasonRecord?.totalBadDeeds ?? 0,
    hofRecord?.totalBadDeeds ?? 0
  );
  const totalFunds = Math.max(
    seasonRecord?.totalFundsReceived ?? 0,
    hofRecord?.totalFundsReceived ?? 0
  );
  const totalTrophies = Math.max(
    seasonRecord?.totalTrophies ?? 0,
    hofRecord?.totalTrophies ?? 0
  );
  const bestPeakPop = Math.max(
    seasonRecord?.bestPeakPopularity ?? 0,
    hofRecord?.bestPeakPopularity ?? 0
  );
  const bestPeakCombat = Math.max(
    seasonRecord?.bestPeakCombatScore ?? 0,
    hofRecord?.bestPeakCombatScore ?? 0
  );
  const bestDays = Math.max(
    seasonRecord?.bestSingleGameDaysSurvived ?? 0,
    hofRecord?.bestSingleGameDaysSurvived ?? 0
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

  const str = savedSetup?.str ?? seasonRecord?.str ?? hofRecord?.str;
  const dex = savedSetup?.dex ?? seasonRecord?.dex ?? hofRecord?.dex;
  const intStat = savedSetup?.int ?? seasonRecord?.int ?? hofRecord?.int;
  const cha = savedSetup?.cha ?? seasonRecord?.cha ?? hofRecord?.cha;
  const morality = savedSetup?.morality ?? seasonRecord?.morality ?? hofRecord?.morality;
  const courage = savedSetup?.courage ?? seasonRecord?.courage ?? hofRecord?.courage;
  const pronouns = savedSetup?.pronouns ?? seasonRecord?.pronouns ?? hofRecord?.pronouns;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl">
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
          <button
            type="button"
            onClick={onClose}
            className="text-[#94A3B8] hover:text-[#F8FAFC] p-1.5 rounded-lg hover:bg-[#2A3441]/50 transition-colors cursor-pointer shrink-0"
            aria-label="Close tribute career stats"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 flex-1 space-y-6">
          {/* Career Stats */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Career Statistics
            </h3>
            {gamesPlayed === 0 ? (
              <div className="rounded-lg border border-[#2A3441] bg-[#131920] px-4 py-4 text-xs text-[#94A3B8]">
                No completed games recorded for {tributeName} yet.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {statItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[#2A3441]/80 bg-[#131920] px-3 py-2.5"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-[#64748B]">
                      {item.label}
                    </div>
                    <div
                      className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${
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

          {/* All-Time Records Held */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>All-Time Records Held ({heldRecords.length})</span>
            </h3>
            {heldRecords.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                Does not currently hold any Hall of Fame All-Time Records.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {heldRecords.map(({ def, record }) => (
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
              <p className="text-xs text-[#64748B]">
                No tribute badges earned yet.
              </p>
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
