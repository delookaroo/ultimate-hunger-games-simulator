import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Bookmark,
  BookmarkCheck,
  Crown,
  Download,
  Eye,
  Flame,
  History,
  Moon,
  Pencil,
  Radio,
  RotateCcw,
  Save,
  Skull,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  HALL_OF_FAME_RECORD_DEFINITIONS,
  HallOfFameLegendRecord,
  HallOfFameSavedTributeEntry,
  HallOfFameStore,
  HallOfFameVictorEntry,
  MAX_PAST_VICTORS,
  MAX_SAVED_GAMES,
  MAX_SAVED_TRIBUTES,
  downloadHallOfFameArchive,
  importHallOfFameArchive,
} from '../engine/hallOfFame';
import {
  TRIBUTE_BADGE_MAP,
  USER_ACHIEVEMENT_DEFINITIONS,
  UserAchievementsStore,
  hasAllTributeBadges,
} from '../engine/badgesAndAchievements';
import { downloadSingleTributeFile } from '../engine/tributeFile';
import {
  SeasonStatsStore,
  SeasonTributeRecord,
  getSeasonRecordByName,
} from '../engine/seasonStats';
import { Courage, Morality, Pronouns, TributeSetup } from '../engine/types';
import { ARENA_THEME_LIST, getArenaTheme } from '../engine/arenaThemes';
import { TributeAvatar } from './TributeAvatar';
import { TributeMasteryIcons } from './TributeMasteryIcons';

interface HallOfFameModalProps {
  open: boolean;
  onClose: () => void;
  store: HallOfFameStore;
  seasonStore: SeasonStatsStore;
  achievementsStore: UserAchievementsStore;
  onResetHallOfFame: () => void;
  onAchievementsUpdated?: () => void;
  onViewGameResults: (entry: HallOfFameVictorEntry) => void;
  onLoadRosterFromGame: (roster: TributeSetup[]) => void;
  onSaveGame: (entry: HallOfFameVictorEntry) => { saved: boolean; error?: string };
  onRemoveSavedGame: (gameSessionId: string) => void;
  onViewTributeCareerStats: (tributeName: string) => void;
  onUpdateSavedTribute: (oldKey: string, updated: TributeSetup) => void;
  onRemoveSavedTribute: (key: string) => void;
  onPopulateVictorQuell?: () => void;
  onImportHallOfFame?: (store: HallOfFameStore) => void;
}

type HallOfFameTab =
  | 'victors'
  | 'saved_games'
  | 'records'
  | 'legends'
  | 'saved_tributes'
  | 'statistics';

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
  seasonStore,
  achievementsStore,
  onResetHallOfFame,
  onAchievementsUpdated,
  onViewGameResults,
  onLoadRosterFromGame,
  onSaveGame,
  onRemoveSavedGame,
  onViewTributeCareerStats,
  onUpdateSavedTribute,
  onRemoveSavedTribute,
  onPopulateVictorQuell,
  onImportHallOfFame,
}) => {
  const [activeTab, setActiveTab] = useState<HallOfFameTab>('victors');
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [editingSavedKey, setEditingSavedKey] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<TributeSetup | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const archiveFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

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

  const savedGameIds = useMemo(
    () => new Set(store.savedGames.map((g) => g.gameSessionId)),
    [store.savedGames]
  );

  const recordsSetCount = useMemo(
    () => HALL_OF_FAME_RECORD_DEFINITIONS.filter((d) => Boolean(store.records[d.id])).length,
    [store]
  );

  const mostUsedSummary = useMemo(() => {
    const entries = Object.values(store.lifetimeStats.tributeNameUsage);
    if (entries.length === 0) return { label: '—', sub: 'No games recorded yet' };
    let maxCount = 0;
    for (const e of entries) {
      if (e.count > maxCount) maxCount = e.count;
    }
    const leaders = entries
      .filter((e) => e.count === maxCount)
      .sort((a, b) => a.name.localeCompare(b.name));
    if (leaders.length === 1) {
      return {
        label: leaders[0].name,
        sub: `${maxCount} ${maxCount === 1 ? 'game' : 'games'}`,
      };
    }
    const preview = leaders
      .slice(0, 3)
      .map((l) => l.name)
      .join(', ');
    const extra = leaders.length > 3 ? ` +${leaders.length - 3} more` : '';
    return {
      label: `Tied (${leaders.length})`,
      sub: `${maxCount} ${maxCount === 1 ? 'game' : 'games'} each: ${preview}${extra}`,
    };
  }, [store.lifetimeStats.tributeNameUsage]);

  if (!open) return null;

  const getMasteryForName = (name: string) => {
    const key = name.trim().toLowerCase();
    const hof = store.tributes[key];
    const season = seasonStore.tributes[key];
    const mergedBadges = [...(hof?.badges ?? []), ...(season?.badges ?? [])];
    const pastVictorCount = store.pastVictors.reduce(
      (acc, g) =>
        acc + (g.victors.some((v) => v.name.trim().toLowerCase() === key) ? 1 : 0),
      0
    );
    const pastWins = Math.max(hof?.wins ?? 0, season?.wins ?? 0, pastVictorCount);
    const victorQuellWins = Math.max(
      season?.victorQuellWins ?? 0,
      store.lifetimeStats.victorQuellChampions?.[key]?.wins ?? 0
    );
    return {
      isPastVictor: pastWins > 0,
      pastWins,
      isVictorQuellWinner: victorQuellWins > 0,
      victorQuellWins,
      isInductedLegend: Boolean(hof?.inducted),
      hasAllBadges: hasAllTributeBadges(mergedBadges),
    };
  };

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

  const handleTriggerSaveGame = (entry: HallOfFameVictorEntry) => {
    const res = onSaveGame(entry);
    if (res.saved) {
      setStatusBanner({
        type: 'success',
        text: `Game #${entry.gameNumber} saved to Hall of Fame.`,
      });
    } else if (res.error) {
      setStatusBanner({ type: 'error', text: res.error });
    }
  };

  const startEditSavedTribute = (entry: HallOfFameSavedTributeEntry) => {
    setEditingSavedKey(entry.key);
    setEditDraft({ ...entry.setup });
  };

  const commitEditSavedTribute = () => {
    if (!editingSavedKey || !editDraft) return;
    if (!editDraft.name.trim()) {
      setStatusBanner({ type: 'error', text: 'Tribute name cannot be empty.' });
      return;
    }
    onUpdateSavedTribute(editingSavedKey, editDraft);
    setEditingSavedKey(null);
    setEditDraft(null);
    setStatusBanner({
      type: 'success',
      text: `Updated saved tribute "${editDraft.name.trim()}".`,
    });
  };

  const handleExportArchive = () => {
    downloadHallOfFameArchive(store);
    setStatusBanner({
      type: 'success',
      text: `Exported Hall of Fame archive (${store.gamesRecorded} games, ${store.savedGames.length} saved games, ${store.savedTributes.length} saved tributes).`,
    });
  };

  const handleImportArchiveFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importHallOfFameArchive(text, importMode);
      if (result.error) {
        setStatusBanner({ type: 'error', text: result.error });
        return;
      }
      onImportHallOfFame?.(result.store);
      setStatusBanner({ type: 'success', text: result.summary });
    } catch {
      setStatusBanner({
        type: 'error',
        text: 'Could not read that Hall of Fame archive file.',
      });
    }
  };

  const renderGameCard = (
    entry: HallOfFameVictorEntry,
    mode: 'past' | 'saved'
  ) => {
    const arenaTheme = getArenaTheme(
      entry.arenaThemeId ?? entry.resultsSnapshot?.arenaThemeId
    );
    const finalEventLabel =
      entry.finalEventDisplayName ??
      entry.resultsSnapshot?.finalEventDisplayName ??
      formatFinalEventLabel(entry.finalEventType);
    const isSaved = savedGameIds.has(entry.gameSessionId);
    const recordsSet = entry.recordsSet ?? [];
    const achievementsUnlocked = entry.achievementsUnlocked ?? [];

    return (
      <div
        key={`${mode}_${entry.gameSessionId}`}
        className="rounded-lg border border-[#2A3441] bg-[#131920] px-4 py-3.5 space-y-2.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-[#94A3B8]">
              <span className="text-[#D4AF37] font-semibold">Game #{entry.gameNumber}</span>
              <span>·</span>
              <span>{new Date(entry.completedAt).toLocaleDateString()}</span>
              <span>·</span>
              <span>{entry.startingTributeCount} Tributes</span>
              <span>·</span>
              <span>
                {entry.daysLasted} {entry.daysLasted === 1 ? 'Day' : 'Days'}
              </span>
              <span>·</span>
              <span className="text-[#93C5FD]">{arenaTheme.name}</span>
              {entry.isFullVictorQuell && (
                <>
                  <span>·</span>
                  <span className="text-[#FDE68A] font-semibold">All-Star Victor Quell</span>
                </>
              )}
              {(entry.bloodMoonCount ?? 0) > 0 && (
                <>
                  <span>·</span>
                  <span className="text-[#FCA5A5]">
                    {entry.bloodMoonCount} Blood Moon{entry.bloodMoonCount === 1 ? '' : 's'}
                  </span>
                </>
              )}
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
                    <TributeAvatar name={v.name} src={v.avatarUrl} size="sm" />
                    <div className="leading-tight">
                      <div className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-1.5">
                        <span>{v.name}</span>
                        <TributeMasteryIcons {...getMasteryForName(v.name)} size="xs" />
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

            <p className="text-xs text-[#94A3B8] leading-relaxed">{entry.resolutionText}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap sm:flex-col items-stretch gap-1.5 shrink-0">
            {entry.resultsSnapshot && (
              <button
                type="button"
                onClick={() => onViewGameResults(entry)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" />
                View Results
              </button>
            )}
            {entry.startingRoster && entry.startingRoster.length > 0 && (
              <button
                type="button"
                onClick={() => onLoadRosterFromGame(entry.startingRoster!)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Load Roster
              </button>
            )}
            {mode === 'past' ? (
              <button
                type="button"
                onClick={() => handleTriggerSaveGame(entry)}
                disabled={isSaved}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  isSaved
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#D4AF37] cursor-default'
                    : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    Save Game
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onRemoveSavedGame(entry.gameSessionId);
                  setStatusBanner({
                    type: 'success',
                    text: `Removed Game #${entry.gameNumber} from Saved Games.`,
                  });
                }}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#0F1419] text-[#94A3B8] border border-[#2A3441] hover:border-[#EF4444]/60 hover:text-[#FCA5A5] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>

        {/* Notes for Records Set, Achievements Unlocked & Gamemaker Interference */}
        {(recordsSet.length > 0 ||
          achievementsUnlocked.length > 0 ||
          (entry.gamemakerActionsLog && entry.gamemakerActionsLog.length > 0)) && (
          <div className="pt-2 border-t border-[#2A3441]/70 space-y-1.5 text-[11px]">
            {recordsSet.length > 0 && (
              <div className="flex items-start gap-1.5 text-[#FDE68A]">
                <Trophy className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#D4AF37]">Records Set: </strong>
                  {recordsSet
                    .map((r) => `${r.title} (${r.value} ${r.unit} — ${r.holderName})`)
                    .join(' · ')}
                </span>
              </div>
            )}
            {achievementsUnlocked.length > 0 && (
              <div className="flex items-start gap-1.5 text-[#CBD5E1]">
                <Award className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#34D399]">Achievements Unlocked: </strong>
                  {achievementsUnlocked.map((a) => a.name).join(' · ')}
                </span>
              </div>
            )}
            {entry.gamemakerActionsLog && entry.gamemakerActionsLog.length > 0 && (
              <div className="flex items-start gap-1.5 text-[#FDE68A]/90">
                <Radio className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F59E0B]">
                    Gamemaker Interference ({entry.gamemakerActionsLog.length}):{' '}
                  </strong>
                  {entry.gamemakerActionsLog.slice(0, 4).join(' · ')}
                  {entry.gamemakerActionsLog.length > 4
                    ? ` · +${entry.gamemakerActionsLog.length - 4} more`
                    : ''}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const ls = store.lifetimeStats;
  const uniqueNamesCount = Object.keys(ls.tributeNameUsage).length;
  const unlockedAchCount = Object.keys(achievementsStore.unlocked).length;
  const totalAchCount = USER_ACHIEVEMENT_DEFINITIONS.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-5xl max-h-[88vh] flex flex-col shadow-2xl">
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
                {inductedLegends.length === 1 ? 'Legend' : 'Legends'} ·{' '}
                {store.savedTributes.length} Saved{' '}
                {store.savedTributes.length === 1 ? 'Tribute' : 'Tributes'}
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
        <div className="px-6 py-3 border-b border-[#2A3441] bg-[#131920] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  key: 'victors',
                  label: `Past Victors (${store.pastVictors.length}/${MAX_PAST_VICTORS})`,
                  icon: History,
                },
                {
                  key: 'saved_games',
                  label: `Saved Games (${store.savedGames.length}/${MAX_SAVED_GAMES})`,
                  icon: Bookmark,
                },
                {
                  key: 'records',
                  label: `All-Time Records (${recordsSetCount})`,
                  icon: Trophy,
                },
                {
                  key: 'legends',
                  label: `Inducted Legends (${inductedLegends.length})`,
                  icon: Star,
                },
                {
                  key: 'saved_tributes',
                  label: `Saved Tributes (${store.savedTributes.length}/${MAX_SAVED_TRIBUTES})`,
                  icon: Users,
                },
                {
                  key: 'statistics',
                  label: 'Statistics',
                  icon: BarChart3,
                },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveTab(key);
                  setStatusBanner(null);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === key
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#D4AF37]'
                    : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[#64748B]">
            Preserved even when Season Stats are reset
          </span>
        </div>

        {statusBanner && (
          <div
            className={`mx-6 mt-4 px-3.5 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${
              statusBanner.type === 'success'
                ? 'bg-[#10B981]/10 border-[#10B981]/40 text-[#6EE7B7]'
                : 'bg-[#EF4444]/10 border-[#EF4444]/40 text-[#FCA5A5]'
            }`}
          >
            <span>{statusBanner.text}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 flex-1">
          {/* PAST VICTORS */}
          {activeTab === 'victors' && (
            <>
              {store.pastVictors.length === 0 ? (
                <div className="text-center py-14 space-y-2">
                  <Crown className="w-8 h-8 text-[#475569] mx-auto" />
                  <p className="text-sm font-medium text-[#CBD5E1]">
                    No completed Games recorded yet.
                  </p>
                  <p className="text-xs text-[#64748B] max-w-md mx-auto">
                    Finish a simulation to enshrine its champions, kill counts, records, and
                    results screen in the Past Victors timeline (stores up to {MAX_PAST_VICTORS}{' '}
                    recent games).
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {onPopulateVictorQuell && (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0F1419] border border-[#D4AF37]/30">
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-[#F8FAFC]">
                          Host a Victor Quell
                        </div>
                        <p className="text-[11px] text-[#94A3B8]">
                          Fill your active roster with past champions for an all-victors showdown.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onPopulateVictorQuell}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        Populate Victor Quell
                      </button>
                    </div>
                  )}
                  {store.pastVictors.map((entry) => renderGameCard(entry, 'past'))}
                </div>
              )}
            </>
          )}

          {/* SAVED GAMES */}
          {activeTab === 'saved_games' && (
            <>
              {store.savedGames.length === 0 ? (
                <div className="text-center py-14 space-y-2">
                  <Bookmark className="w-8 h-8 text-[#475569] mx-auto" />
                  <p className="text-sm font-medium text-[#CBD5E1]">No saved games yet.</p>
                  <p className="text-xs text-[#64748B] max-w-md mx-auto">
                    Click &ldquo;Save Game&rdquo; on any Past Victor entry or on the Results
                    screen to keep up to {MAX_SAVED_GAMES} memorable games permanently.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {store.savedGames.map((entry) => renderGameCard(entry, 'saved'))}
                </div>
              )}
            </>
          )}

          {/* ALL-TIME RECORDS */}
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
                        <div className="pt-1 text-xs italic text-[#475569]">Unclaimed</div>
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

          {/* INDUCTED LEGENDS */}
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
                  {inductedLegends.map((leg) => {
                    const mastery = getMasteryForName(leg.name);
                    return (
                      <div
                        key={leg.key}
                        className="rounded-lg border border-[#D4AF37]/45 bg-[#141C24] px-4 py-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <TributeAvatar name={leg.name} src={leg.avatarUrl} size="md" />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-bold text-[#F8FAFC]">
                                  {leg.name}
                                </h3>
                                <TributeMasteryIcons
                                  {...mastery}
                                  isInductedLegend
                                  size="sm"
                                />
                                <span className="text-xs font-mono text-[#94A3B8]">
                                  District {leg.lastDistrict}
                                </span>
                              </div>
                              <div className="text-xs text-[#D4AF37] mt-0.5">
                                {leg.inductionReasons.join(' · ')}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onViewTributeCareerStats(leg.name)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-lg transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Career Stats
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadLegend(leg)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] rounded-lg transition-colors cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                              Download
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums">
                          <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                            <div className="text-[10px] uppercase text-[#64748B]">
                              Wins / Games
                            </div>
                            <div className="text-sm font-semibold text-[#F8FAFC]">
                              {leg.wins} / {leg.gamesPlayed}
                            </div>
                          </div>
                          <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                            <div className="text-[10px] uppercase text-[#64748B]">
                              Career Kills
                            </div>
                            <div className="text-sm font-semibold text-[#F8FAFC]">
                              {leg.totalKills} (Best {leg.bestSingleGameKills})
                            </div>
                          </div>
                          <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                            <div className="text-[10px] uppercase text-[#64748B]">
                              Best Streak
                            </div>
                            <div className="text-sm font-semibold text-[#F8FAFC]">
                              {leg.bestWinStreak}
                            </div>
                          </div>
                          <div className="bg-[#0F1419] border border-[#2A3441]/80 rounded-md px-2.5 py-2">
                            <div className="text-[10px] uppercase text-[#64748B]">
                              Peak Pop / Cbt
                            </div>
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
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* SAVED TRIBUTES */}
          {activeTab === 'saved_tributes' && (
            <>
              {store.savedTributes.length === 0 ? (
                <div className="text-center py-14 space-y-2">
                  <Users className="w-8 h-8 text-[#475569] mx-auto" />
                  <p className="text-sm font-medium text-[#CBD5E1]">No saved tributes yet.</p>
                  <p className="text-xs text-[#64748B] max-w-md mx-auto">
                    Use the Save to Hall of Fame button on any configured tribute in the Tribute
                    Editor to save their stats and traits for quick reuse (up to{' '}
                    {MAX_SAVED_TRIBUTES} tributes).
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {store.savedTributes.map((entry) => {
                    const isEditing = editingSavedKey === entry.key && editDraft !== null;
                    const seasonRec = getSeasonRecordByName(seasonStore, entry.name);
                    const hofRec = store.tributes[entry.key];
                    const mastery = getMasteryForName(entry.name);
                    const games = Math.max(
                      seasonRec?.gamesPlayed ?? 0,
                      hofRec?.gamesPlayed ?? 0
                    );
                    const wins = Math.max(seasonRec?.wins ?? 0, hofRec?.wins ?? 0);
                    const kills = Math.max(
                      seasonRec?.totalKills ?? 0,
                      hofRec?.totalKills ?? 0
                    );
                    const badgeCount = new Set([
                      ...(seasonRec?.badges ?? []),
                      ...(hofRec?.badges ?? []),
                    ]).size;

                    return (
                      <div
                        key={entry.key}
                        className="rounded-lg border border-[#2A3441] bg-[#131920] px-4 py-3.5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <TributeAvatar
                              name={entry.name}
                              src={entry.setup.avatarUrl}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-bold text-[#F8FAFC]">
                                  {entry.name}
                                </span>
                                <TributeMasteryIcons {...mastery} size="sm" />
                                <span className="text-xs font-mono text-[#64748B]">
                                  {entry.setup.pronouns}
                                </span>
                              </div>
                              <div className="text-xs font-mono tabular-nums text-[#CBD5E1] mt-0.5">
                                STR {entry.setup.str} · DEX {entry.setup.dex} · INT{' '}
                                {entry.setup.int} · CHA {entry.setup.cha} ·{' '}
                                <span className="capitalize text-[#94A3B8]">
                                  {entry.setup.morality} / {entry.setup.courage}
                                </span>
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-[#94A3B8] mt-0.5">
                                {games > 0 ? (
                                  <>
                                    Career: {games}G ·{' '}
                                    <span className="text-[#D4AF37]">{wins}W</span> · {kills}K ·{' '}
                                    {badgeCount} {badgeCount === 1 ? 'Badge' : 'Badges'}
                                  </>
                                ) : (
                                  <span>No games recorded yet</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onViewTributeCareerStats(entry.name)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-md transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Career Stats
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                isEditing
                                  ? (setEditingSavedKey(null), setEditDraft(null))
                                  : startEditSavedTribute(entry)
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-md transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              {isEditing ? 'Cancel Edit' : 'Edit Stats'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onRemoveSavedTribute(entry.key);
                                if (editingSavedKey === entry.key) {
                                  setEditingSavedKey(null);
                                  setEditDraft(null);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#0F1419] text-[#94A3B8] border border-[#2A3441] hover:border-[#EF4444]/60 hover:text-[#FCA5A5] rounded-md transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>

                        {isEditing && editDraft && (
                          <div className="pt-3 border-t border-[#2A3441] space-y-3 bg-[#0F1419]/70 rounded-lg p-3.5">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <label className="block space-y-1">
                                <span className="text-[11px] text-[#94A3B8]">Name</span>
                                <input
                                  type="text"
                                  value={editDraft.name}
                                  onChange={(e) =>
                                    setEditDraft({ ...editDraft, name: e.target.value })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-md text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                                />
                              </label>
                              <label className="block space-y-1">
                                <span className="text-[11px] text-[#94A3B8]">Pronouns</span>
                                <select
                                  value={editDraft.pronouns}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      pronouns: e.target.value as Pronouns,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-md text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                                >
                                  <option value="he/him">he/him</option>
                                  <option value="she/her">she/her</option>
                                  <option value="they/them">they/them</option>
                                </select>
                              </label>
                              <label className="block space-y-1">
                                <span className="text-[11px] text-[#94A3B8]">
                                  Avatar URL (optional)
                                </span>
                                <input
                                  type="text"
                                  value={editDraft.avatarUrl ?? ''}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      avatarUrl: e.target.value.trim() || undefined,
                                    })
                                  }
                                  placeholder="https://..."
                                  className="w-full px-2.5 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-md text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                                />
                              </label>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                              {(
                                [
                                  { key: 'str', label: 'STR' },
                                  { key: 'dex', label: 'DEX' },
                                  { key: 'int', label: 'INT' },
                                  { key: 'cha', label: 'CHA' },
                                ] as const
                              ).map(({ key, label }) => (
                                <label key={key} className="block space-y-1">
                                  <span className="text-[11px] text-[#94A3B8]">{label}</span>
                                  <input
                                    type="number"
                                    min={0}
                                    max={4}
                                    value={editDraft[key]}
                                    onChange={(e) =>
                                      setEditDraft({
                                        ...editDraft,
                                        [key]: Math.max(
                                          0,
                                          Math.min(4, Number(e.target.value) || 0)
                                        ),
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#181F26] border border-[#2A3441] rounded-md text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                                  />
                                </label>
                              ))}
                              <label className="block space-y-1">
                                <span className="text-[11px] text-[#94A3B8]">Morality</span>
                                <select
                                  value={editDraft.morality}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      morality: e.target.value as Morality,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-md text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                                >
                                  <option value="good">Good</option>
                                  <option value="neutral">Neutral</option>
                                  <option value="evil">Evil</option>
                                </select>
                              </label>
                              <label className="block space-y-1">
                                <span className="text-[11px] text-[#94A3B8]">Courage</span>
                                <select
                                  value={editDraft.courage}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      courage: e.target.value as Courage,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-md text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                                >
                                  <option value="brave">Brave</option>
                                  <option value="neutral">Neutral</option>
                                  <option value="cowardly">Cowardly</option>
                                </select>
                              </label>
                            </div>

                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSavedKey(null);
                                  setEditDraft(null);
                                }}
                                className="px-3 py-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={commitEditSavedTribute}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-md hover:bg-[#E2C04F] cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                Save Changes
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* STATISTICS */}
          {activeTab === 'statistics' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Total Games', value: ls.totalGames.toLocaleString(), accent: true },
                  {
                    label: 'Single-Victor Games',
                    value: ls.singleVictorGames.toLocaleString(),
                  },
                  { label: 'Two-Victor Games', value: ls.twoVictorGames.toLocaleString() },
                  { label: 'No-Victor Games', value: ls.noVictorGames.toLocaleString() },
                  {
                    label: 'Unique Tribute Names',
                    value: uniqueNamesCount.toLocaleString(),
                  },
                  {
                    label: 'Most Used Tribute',
                    value: mostUsedSummary.label,
                    sub: mostUsedSummary.sub,
                    accent: mostUsedSummary.label !== '—',
                  },
                  { label: 'Total Tribute Deaths', value: ls.totalDeaths.toLocaleString() },
                  { label: 'Total Kills', value: ls.totalKills.toLocaleString() },
                  { label: 'Total Romances', value: ls.totalRomances.toLocaleString() },
                  { label: 'Times Tributes Had Sex', value: ls.totalSex.toLocaleString() },
                  { label: 'Total Affairs', value: ls.totalAffairs.toLocaleString() },
                  { label: 'Total Betrayals', value: ls.totalBetrayals.toLocaleString() },
                  { label: 'Total Good Deeds', value: ls.totalGoodDeeds.toLocaleString() },
                  { label: 'Total Bad Deeds', value: ls.totalBadDeeds.toLocaleString() },
                  {
                    label: 'Total Sponsor Funds',
                    value: (Math.round(ls.totalFunds * 10) / 10).toLocaleString(),
                  },
                  { label: 'Total Trophies Awarded', value: ls.totalTrophies.toLocaleString() },
                  {
                    label: 'Total Tribute Badges',
                    value: ls.totalBadgeAwards.toLocaleString(),
                  },
                  {
                    label: 'Achievements Unlocked',
                    value: `${unlockedAchCount} / ${totalAchCount}`,
                    sub:
                      totalAchCount > 0
                        ? `${Math.round((unlockedAchCount / totalAchCount) * 100)}% complete`
                        : undefined,
                    accent: unlockedAchCount === totalAchCount && totalAchCount > 0,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-[#2A3441] bg-[#131920] px-4 py-3"
                  >
                    <div className="text-[11px] uppercase tracking-wider text-[#64748B]">
                      {stat.label}
                    </div>
                    <div
                      className={`text-lg font-bold font-mono tabular-nums mt-1 truncate ${
                        stat.accent ? 'text-[#D4AF37]' : 'text-[#F8FAFC]'
                      }`}
                      title={stat.value}
                    >
                      {stat.value}
                    </div>
                    {stat.sub && (
                      <div
                        className="text-[11px] text-[#94A3B8] mt-0.5 truncate"
                        title={stat.sub}
                      >
                        {stat.sub}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Biome Breakdown */}
              <div className="space-y-2.5 pt-2 border-t border-[#2A3441]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                  Arena Biome Breakdown
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {ARENA_THEME_LIST.map((theme) => {
                    const bStat = ls.biomeBreakdown?.[theme.id];
                    const games = bStat?.games ?? 0;
                    const avgDays =
                      games > 0 ? Math.round(((bStat?.totalDays ?? 0) / games) * 10) / 10 : 0;
                    const bMoons = bStat?.bloodMoons ?? 0;
                    return (
                      <div
                        key={theme.id}
                        className="rounded-lg border border-[#2A3441] bg-[#131920] px-3.5 py-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-[#F8FAFC] truncate">
                            {theme.name}
                          </span>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: theme.accentHex }}
                          />
                        </div>
                        <div className="text-lg font-bold font-mono tabular-nums text-[#D4AF37]">
                          {games} <span className="text-[11px] font-normal text-[#94A3B8]">{games === 1 ? 'game' : 'games'}</span>
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                          Avg {avgDays}d · {bMoons} BM
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Blood Moon, Training, Victor Quell & Gamemaker Records */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#2A3441]">
                {/* Blood Moon Records */}
                <div className="rounded-lg border border-[#EF4444]/35 bg-[#131920] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FCA5A5]">
                    <Moon className="w-3.5 h-3.5 text-[#EF4444]" />
                    <span>Blood Moon Chronicles</span>
                  </div>
                  <div className="space-y-1 text-xs font-mono tabular-nums text-[#CBD5E1]">
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Blood Moons Triggered</span>
                      <span className="font-semibold text-[#FCA5A5]">{ls.totalBloodMoons ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Blood Moon Kills</span>
                      <span className="font-semibold text-[#F8FAFC]">{ls.totalBloodMoonKills ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Dire Wolves Slain</span>
                      <span className="font-semibold text-[#F8FAFC]">{ls.totalDireWolvesSlain ?? 0}</span>
                    </div>
                  </div>
                </div>

                {/* Pre-Game Training & Interview Records */}
                <div className="rounded-lg border border-[#D4AF37]/30 bg-[#131920] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                    <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Training &amp; Interviews</span>
                  </div>
                  <div className="space-y-1 text-xs font-mono tabular-nums text-[#CBD5E1]">
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Perfect 12/12 Scores</span>
                      <span className="font-semibold text-[#D4AF37]">{ls.totalPerfectTwelves ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">0/12 Disasters</span>
                      <span className="font-semibold text-[#FCA5A5]">{ls.totalZeroScores ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Avg Training Score</span>
                      <span className="font-semibold text-[#F8FAFC]">
                        {(ls.trainingScoreCount ?? 0) > 0
                          ? `${(Math.round(((ls.trainingScoreSum ?? 0) / (ls.trainingScoreCount ?? 1)) * 10) / 10).toFixed(1)}/12`
                          : '—'}
                      </span>
                    </div>
                    {ls.highestScoringVictor && (
                      <div className="text-[11px] text-[#94A3B8] pt-0.5 truncate">
                        Top Victor Score:{' '}
                        <span className="text-[#F8FAFC]">
                          {ls.highestScoringVictor.name} ({ls.highestScoringVictor.score}/12)
                        </span>
                      </div>
                    )}
                    {ls.lowestScoringVictor && (
                      <div className="text-[11px] text-[#94A3B8] truncate">
                        Lowest Victor Score:{' '}
                        <span className="text-[#F8FAFC]">
                          {ls.lowestScoringVictor.name} ({ls.lowestScoringVictor.score}/12)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Victor Quell & Gamemaker Records */}
                <div className="rounded-lg border border-[#F59E0B]/30 bg-[#131920] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                    <Radio className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Victor Quell &amp; Gamemaker</span>
                  </div>
                  <div className="space-y-1 text-xs font-mono tabular-nums text-[#CBD5E1]">
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">All-Star Victor Quells</span>
                      <span className="font-semibold text-[#D4AF37]">{ls.totalVictorQuells ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Gamemaker Games</span>
                      <span className="font-semibold text-[#F8FAFC]">{ls.totalGamemakerGames ?? 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Total Interventions</span>
                      <span className="font-semibold text-[#F8FAFC]">{ls.totalGamemakerActions ?? 0}</span>
                    </div>
                    {ls.victorQuellChampions && Object.keys(ls.victorQuellChampions).length > 0 && (
                      <div className="text-[11px] text-[#94A3B8] pt-0.5 truncate">
                        Quell Champs:{' '}
                        <span className="text-[#FDE68A]">
                          {Object.values(ls.victorQuellChampions)
                            .sort((a, b) => b.wins - a.wins)
                            .slice(0, 2)
                            .map((c) => `${c.name} (${c.wins}W)`)
                            .join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={archiveFileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportArchiveFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleExportArchive}
              title="Download entire Hall of Fame archive (past victors, saved games, records, legends, saved tributes, and lifetime stats) as JSON"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              Export Archive
            </button>
            <div className="inline-flex items-center rounded-lg border border-[#2A3441] bg-[#0F1419] overflow-hidden">
              <select
                aria-label="Archive import mode"
                value={importMode}
                onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}
                title="Choose whether importing merges with or replaces your current Hall of Fame"
                className="px-2 py-1.5 text-xs bg-transparent text-[#CBD5E1] border-r border-[#2A3441] focus:outline-none cursor-pointer"
              >
                <option value="merge" className="bg-[#0F1419]">
                  Merge
                </option>
                <option value="replace" className="bg-[#0F1419]">
                  Replace
                </option>
              </select>
              <button
                type="button"
                onClick={() => archiveFileInputRef.current?.click()}
                title="Import a shared Hall of Fame archive (.json)"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                Import Archive
              </button>
            </div>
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#FCA5A5] bg-[#0F1419] border border-[#2A3441] hover:border-[#EF4444]/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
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
