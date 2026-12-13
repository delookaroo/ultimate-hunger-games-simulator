import React, { useMemo, useState } from 'react';
import {
  Award,
  Crown,
  Download,
  Flame,
  History,
  RotateCcw,
  Skull,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  HALL_OF_FAME_RECORD_DEFINITIONS,
  HallOfFameLegendRecord,
  HallOfFameStore,
} from '../engine/hallOfFame';
import { TRIBUTE_BADGE_MAP } from '../engine/badgesAndAchievements';
import { downloadSingleTributeFile } from '../engine/tributeFile';
import { SeasonTributeRecord } from '../engine/seasonStats';
import { TributeAvatar } from './TributeAvatar';

interface HallOfFameModalProps {
  open: boolean;
  onClose: () => void;
  store: HallOfFameStore;
  onResetHallOfFame: () => void;
  onAchievementsUpdated?: () => void;
}

type HallOfFameTab = 'victors' | 'records' | 'legends';

function formatFinalEventLabel(type?: string | null): string | null {
  switch (type) {
    case 'mutts':
      return 'Wolf Mutts';
    case 'lizard_mutts':
      return 'Lizard Mutts';
    case 'dome':
      return 'Shrinking Dome';
    case 'flood':
      return 'Arena Flood';
    case 'birds':
      return 'Mutant Birds';
    case 'blizzard':
      return 'Blizzard';
    default:
      return null;
  }
}

export const HallOfFameModal: React.FC<HallOfFameModalProps> = ({
  open,
  onClose,
  store,
  onResetHallOfFame,
  onAchievementsUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<HallOfFameTab>('victors');
  const [confirmReset, setConfirmReset] = useState(false);

  const inductedLegends = useMemo<HallOfFameLegendRecord[]>(() => {
    return Object.values(store.tributes)
      .filter((t) => t.inducted)
      .sort((a, b) => {
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (b.totalKills !== a.totalKills) return b.totalKills - a.totalKills;
        if (b.badges.length !== a.badges.length) return b.badges.length - a.badges.length;
        return a.name.localeCompare(b.name);
      });
  }, [store]);

  const recordsSetCount = useMemo(
    () => HALL_OF_FAME_RECORD_DEFINITIONS.filter((d) => Boolean(store.records[d.id])).length,
    [store]
  );

  if (!open) return null;

  const handleDownloadLegend = (legend: HallOfFameLegendRecord) => {
    const seasonRec: SeasonTributeRecord = {
      key: legend.key,
      name: legend.name,
      lastDistrict: legend.lastDistrict,
      avatarUrl: legend.avatarUrl,
      pronouns: legend.pronouns,
      str: legend.str,
      dex: legend.dex,
      int: legend.int,
      cha: legend.cha,
      morality: legend.morality,
      courage: legend.courage,
      gamesPlayed: legend.gamesPlayed,
      wins: legend.wins,
      totalKills: legend.totalKills,
      totalRomances: legend.totalRomances,
      totalBetrayals: legend.totalBetrayals,
      totalGoodDeeds: legend.totalGoodDeeds,
      totalBadDeeds: legend.totalBadDeeds,
      totalSex: legend.totalSex,
      totalAffairs: legend.totalAffairs,
      totalFundsReceived: legend.totalFundsReceived,
      totalTrophies: legend.totalTrophies,
      placementSum: Math.max(legend.gamesPlayed, legend.bestPlacement),
      bestPlacement: legend.bestPlacement,
      bestWinStreak: legend.bestWinStreak,
      bestSingleGameKills: legend.bestSingleGameKills,
      bestSingleGameDaysSurvived: legend.bestSingleGameDaysSurvived,
      bestSingleGameGoodDeeds: legend.bestSingleGameGoodDeeds,
      bestSingleGameBadDeeds: legend.bestSingleGameBadDeeds,
      bestSingleGameBetrayals: legend.bestSingleGameBetrayals,
      bestSingleGamePolyculeSize: legend.bestSingleGamePolyculeSize,
      bestSingleGameFunds: legend.bestSingleGameFunds,
      bestSingleGameRomances: legend.bestSingleGameRomances,
      bestSingleGameSex: legend.bestSingleGameSex,
      bestSingleGameTrophies: legend.bestSingleGameTrophies,
      bestPeakPopularity: legend.bestPeakPopularity,
      bestPeakCombatScore: legend.bestPeakCombatScore,
      maxSimultaneousHaters: legend.maxSimultaneousHaters,
      badges: legend.badges,
    };
    downloadSingleTributeFile(
      {
        name: legend.name,
        pronouns: legend.pronouns ?? 'they/them',
        str: typeof legend.str === 'number' ? legend.str : 2,
        dex: typeof legend.dex === 'number' ? legend.dex : 2,
        int: typeof legend.int === 'number' ? legend.int : 2,
        cha: typeof legend.cha === 'number' ? legend.cha : 2,
        morality: legend.morality ?? 'neutral',
        courage: legend.courage ?? 'neutral',
        avatarUrl: legend.avatarUrl,
        district: legend.lastDistrict,
      },
      seasonRec
    );
    onAchievementsUpdated?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2A3441] gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Crown className="w-5 h-5 text-[#D4AF37] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#F8FAFC] leading-tight">
                Hall of Fame
              </h2>
              <p className="text-xs text-[#94A3B8] font-mono tabular-nums mt-0.5">
                {store.gamesRecorded} {store.gamesRecorded === 1 ? 'Game' : 'Games'} Recorded ·{' '}
                {recordsSetCount}/{HALL_OF_FAME_RECORD_DEFINITIONS.length} Records Set ·{' '}
                {inductedLegends.length} Inducted{' '}
                {inductedLegends.length === 1 ? 'Legend' : 'Legends'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#94A3B8] hover:text-[#F8FAFC] p-1.5 rounded-lg hover:bg-[#2A3441]/50 transition-colors cursor-pointer shrink-0"
            aria-label="Close Hall of Fame window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-6 py-3 border-b border-[#2A3441] bg-[#131920] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('victors')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                activeTab === 'victors'
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#D4AF37]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Past Victors ({store.pastVictors.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                activeTab === 'records'
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#D4AF37]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>All-Time Records ({recordsSetCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('legends')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                activeTab === 'legends'
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#D4AF37]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Inducted Legends ({inductedLegends.length})</span>
            </button>
          </div>
          <span className="text-[11px] text-[#64748B]">
            Preserved even when Season Stats are reset
          </span>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 flex-1">
          {activeTab === 'victors' && (
            <>
              {store.pastVictors.length === 0 ? (
                <div className="text-center py-14 space-y-2">
                  <Crown className="w-8 h-8 text-[#475569] mx-auto" />
                  <p className="text-sm font-medium text-[#CBD5E1]">
                    No completed Games recorded yet.
                  </p>
                  <p className="text-xs text-[#64748B] max-w-md mx-auto">
                    Finish a simulation to enshrine its champions, kill counts, and finale
                    outcome in the Past Victors timeline.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {store.pastVictors.map((entry) => {
                    const finalEventLabel = formatFinalEventLabel(entry.finalEventType);
                    return (
                      <div
                        key={entry.gameSessionId}
                        className="rounded-lg border border-[#2A3441] bg-[#131920] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-[#94A3B8]">
                            <span className="text-[#D4AF37] font-semibold">
                              Game #{entry.gameNumber}
                            </span>
                            <span>·</span>
                            <span>{new Date(entry.completedAt).toLocaleDateString()}</span>
                            <span>·</span>
                            <span>{entry.startingTributeCount} Tributes</span>
                            <span>·</span>
                            <span>
                              {entry.daysLasted} {entry.daysLasted === 1 ? 'Day' : 'Days'}
                            </span>
                            {finalEventLabel && (
                              <>
                                <span>·</span>
                                <span className="text-[#CBD5E1]">{finalEventLabel}</span>
                              </>
                            )}
                          </div>

                          {entry.isNoVictor ? (
                            <div className="flex items-center gap-2 text-sm font-semibold text-[#FCA5A5]">
                              <Skull className="w-4 h-4 shrink-0" />
                              <span>No Victor — Total Arena Wipeout</span>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-3">
                              {entry.victors.map((v, idx) => (
                                <div key={`${v.name}_${idx}`} className="flex items-center gap-2">
                                  <TributeAvatar
                                    name={v.name}
                                    src={v.avatarUrl}
                                    size="sm"
                                  />
                                  <div className="leading-tight">
                                    <div className="text-sm font-semibold text-[#F8FAFC]">
                                      {v.name}
                                    </div>
                                    <div className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                                      District {v.district} · {v.kills}{' '}
                                      {v.kills === 1 ? 'Kill' : 'Kills'}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          <p className="text-xs text-[#94A3B8] leading-relaxed">
                            {entry.resolutionText}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {activeTab === 'records' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {HALL_OF_FAME_RECORD_DEFINITIONS.map((def) => {
                const rec = store.records[def.id];
                return (
                  <div
                    key={def.id}
                    className={`rounded-lg border px-4 py-3.5 flex items-start justify-between gap-3 ${
                      rec
                        ? 'bg-[#141C24] border-[#D4AF37]/40'
                        : 'bg-[#0F1419]/80 border-[#2A3441]/80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-sm font-semibold text-[#F8FAFC] leading-snug">
                        {def.title}
                      </div>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {def.description}
                      </p>
                      {rec ? (
                        <div className="pt-1 space-y-0.5">
                          <div className="text-xs font-medium text-[#E6ECF2]">
                            {rec.holderName}
                            {typeof rec.holderDistrict === 'number'
                              ? ` (District ${rec.holderDistrict})`
                              : ''}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                            Game #{rec.gameNumber} ·{' '}
                            {new Date(rec.achievedAt).toLocaleDateString()}
                            {rec.detail ? ` · ${rec.detail}` : ''}
                          </div>
                        </div>
                      ) : (
                        <div className="pt-1 text-xs italic text-[#475569]">
                          Unclaimed
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`text-xl font-bold font-mono tabular-nums leading-none ${
                          rec ? 'text-[#D4AF37]' : 'text-[#475569]'
                        }`}
                      >
                        {rec ? rec.value : '—'}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-[#64748B] mt-1">
                        {def.unit}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'legends' && (
            <>
              <div className="mb-4 rounded-lg border border-[#2A3441] bg-[#131920] px-4 py-2.5 text-xs text-[#94A3B8] flex flex-wrap items-center gap-2">
                <Flame className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>
                  <strong className="text-[#E6ECF2]">Induction Criteria:</strong> 3+ Career
                  Wins, Back-to-Back Victor (2+ Win Streak), 50+ Career Kills, or 10+ Tribute
                  Badges.
                </span>
              </div>
              {inductedLegends.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Award className="w-8 h-8 text-[#475569] mx-auto" />
                  <p className="text-sm font-medium text-[#CBD5E1]">
                    No tributes inducted yet.
                  </p>
                  <p className="text-xs text-[#64748B] max-w-md mx-auto">
                    Tributes who achieve legendary career milestones are permanently enshrined
                    here and backed up in tribute and roster downloads.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {inductedLegends.map((leg) => (
                    <div
                      key={leg.key}
                      className="rounded-lg border border-[#D4AF37]/45 bg-[#141C24] px-4 py-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <TributeAvatar
                            name={leg.name}
                            src={leg.avatarUrl}
                            size="md"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-[#F8FAFC]">
                                {leg.name}
                              </h3>
                              <span className="text-xs font-mono text-[#94A3B8]">
                                District {leg.lastDistrict}
                              </span>
                            </div>
                            <div className="text-xs text-[#D4AF37] mt-0.5">
                              {leg.inductionReasons.join(' · ')}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadLegend(leg)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                          Download Tribute
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums">
                        <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                          <div className="text-[10px] uppercase text-[#64748B]">Wins / Games</div>
                          <div className="text-sm font-semibold text-[#F8FAFC]">
                            {leg.wins} / {leg.gamesPlayed}
                          </div>
                        </div>
                        <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                          <div className="text-[10px] uppercase text-[#64748B]">Career Kills</div>
                          <div className="text-sm font-semibold text-[#F8FAFC]">
                            {leg.totalKills} (Best {leg.bestSingleGameKills})
                          </div>
                        </div>
                        <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                          <div className="text-[10px] uppercase text-[#64748B]">Best Streak</div>
                          <div className="text-sm font-semibold text-[#F8FAFC]">
                            {leg.bestWinStreak}
                          </div>
                        </div>
                        <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                          <div className="text-[10px] uppercase text-[#64748B]">Peak Pop / Cbt</div>
                          <div className="text-sm font-semibold text-[#F8FAFC]">
                            {leg.bestPeakPopularity} / {leg.bestPeakCombatScore}
                          </div>
                        </div>
                        <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                          <div className="text-[10px] uppercase text-[#64748B]">Badges</div>
                          <div className="text-sm font-semibold text-[#D4AF37]">
                            {leg.badges.length}
                          </div>
                        </div>
                      </div>

                      {leg.badges.length > 0 && (
                        <div className="text-[11px] text-[#94A3B8] leading-relaxed">
                          <span className="text-[#CBD5E1] font-medium">Badges: </span>
                          {leg.badges
                            .map((bid) => TRIBUTE_BADGE_MAP[bid]?.name ?? bid)
                            .join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
          <div>
            {confirmReset ? (
              <div className="inline-flex items-center gap-2">
                <span className="text-xs text-[#FCA5A5]">Clear entire Hall of Fame?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetHallOfFame();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 text-xs font-semibold bg-[#EF4444]/20 text-[#FCA5A5] border border-[#EF4444]/50 rounded-md hover:bg-[#EF4444]/30 transition-colors cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#FCA5A5] bg-[#0F1419] border border-[#2A3441] hover:border-[#EF4444]/40 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Hall of Fame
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
