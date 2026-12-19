import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Crown,
  Download,
  Lock,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_FINAL_EVENT_TYPES,
  ALL_TROPHY_IDS,
  AchievementCategory,
  TRIBUTE_BADGE_DEFINITIONS,
  USER_ACHIEVEMENT_DEFINITIONS,
  UserAchievementDefinition,
  UserAchievementsStore,
  exportUserAchievementsJson,
  getAchievementCategories,
  getAchievementDisplayDescription,
  importUserAchievementsJson,
  unlockSpecialThemeIds,
} from '../engine/badgesAndAchievements';
import { ARENA_THEMES } from '../engine/arenaThemes';
import {
  SITE_THEMES,
  SiteThemeDefinition,
  SiteThemeGroup,
  ThemeUnlockContext,
  getActiveHolidayThemeIdForDate,
  isSiteThemeUnlocked,
} from '../engine/siteThemes';
import { useBannerStyle } from '../engine/bannerStyle';

interface AchievementsModalProps {
  open: boolean;
  onClose: () => void;
  store: UserAchievementsStore;
  activeThemeId: string;
  savedHallOfFameGamesCount?: number;
  onSelectTheme: (themeId: string) => void;
  onImportAchievements: (
    nextStore: UserAchievementsStore,
    importedActiveThemeId?: string
  ) => void;
  onSpecialThemeUnlocked?: (nextStore: UserAchievementsStore) => void;
  onResetAchievements: () => void;
}

type ModalTab = 'achievements' | 'themes';
type CategoryFilter = 'all' | AchievementCategory;
type StatusFilter = 'all' | 'unlocked' | 'locked';
type ThemeGroupFilter = 'all' | SiteThemeGroup;

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'endings', label: 'Rare Endings' },
  { key: 'romance_drama', label: 'Romance & Drama' },
  { key: 'combat_chaos', label: 'Combat & Chaos' },
  { key: 'arena_milestones', label: 'Arena & Milestones' },
  { key: 'tribute_badges', label: 'Tribute Badges' },
  { key: 'meta', label: 'Meta' },
];

const THEME_GROUP_TABS: { key: ThemeGroupFilter; label: string }[] = [
  { key: 'all', label: `All (${SITE_THEMES.length})` },
  { key: 'default', label: `Default (${SITE_THEMES.filter((t) => t.group === 'default').length})` },
  { key: 'holiday', label: `Holidays (${SITE_THEMES.filter((t) => t.group === 'holiday').length})` },
  { key: 'seasons', label: `Seasons (${SITE_THEMES.filter((t) => t.group === 'seasons').length})` },
  { key: 'arenas', label: `Arenas (${SITE_THEMES.filter((t) => t.group === 'arenas').length})` },
  { key: 'districts', label: `Districts (${SITE_THEMES.filter((t) => t.group === 'districts').length})` },
  { key: 'panem_books', label: `Capitol & Books (${SITE_THEMES.filter((t) => t.group === 'panem_books').length})` },
  { key: 'special', label: `Special (${SITE_THEMES.filter((t) => t.group === 'special').length})` },
];

const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  endings: 'Rare Endings',
  romance_drama: 'Romance & Drama',
  combat_chaos: 'Combat & Chaos',
  arena_milestones: 'Arena & Milestones',
  tribute_badges: 'Tribute Badges',
  meta: 'Meta',
};

function getPrimaryFontName(fontStack: string): string {
  const first = fontStack.split(',')[0] ?? fontStack;
  return first.replace(/["']/g, '').trim();
}

function getAchievementProgressHint(
  def: UserAchievementDefinition,
  store: UserAchievementsStore,
  unlockedCount: number,
  unlockedNonMetaBadgeCount: number
): string | null {
  if (store.unlocked[def.id]) return null;
  switch (def.id) {
    case 'surviving_the_apocalypse':
      return `${store.seenFinalEvents.length}/${ALL_FINAL_EVENT_TYPES.length} final events seen`;
    case 'games_tier_100':
      return `${store.gamesCompleted}/100 games completed`;
    case 'the_trophy_achievement':
      return `${store.seenTrophyIds.length}/${ALL_TROPHY_IDS.length} trophies seen`;
    case 'the_badge_achievement': {
      const nonMetaTotal = TRIBUTE_BADGE_DEFINITIONS.length - 1;
      return `${unlockedNonMetaBadgeCount}/${nonMetaTotal} tribute badges seen`;
    }
    case 'the_achievement_achievement': {
      const otherTotal = USER_ACHIEVEMENT_DEFINITIONS.length - 1;
      return `${unlockedCount}/${otherTotal} achievements unlocked`;
    }
    default:
      return null;
  }
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  open,
  onClose,
  store,
  activeThemeId,
  savedHallOfFameGamesCount = 0,
  onSelectTheme,
  onImportAchievements,
  onSpecialThemeUnlocked,
  onResetAchievements,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('achievements');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [themeGroupFilter, setThemeGroupFilter] = useState<ThemeGroupFilter>('all');
  const [themeStatusFilter, setThemeStatusFilter] = useState<StatusFilter>('all');
  const [bannerStyle, setBannerStyle] = useBannerStyle();
  const [confirmReset, setConfirmReset] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const totalCount = USER_ACHIEVEMENT_DEFINITIONS.length;
  const unlockedCount = useMemo(
    () => USER_ACHIEVEMENT_DEFINITIONS.filter((d) => Boolean(store.unlocked[d.id])).length,
    [store]
  );
  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const completedBiomes = useMemo(() => store.completedBiomes ?? [], [store.completedBiomes]);
  const explicitUnlockedThemeIds = useMemo(
    () => store.unlockedThemeIds ?? [],
    [store.unlockedThemeIds]
  );
  const themeUnlockContext = useMemo<ThemeUnlockContext>(
    () => ({
      gamesCompleted: store.gamesCompleted,
      seenFinalEventsCount: store.seenFinalEvents.length,
      seenEndingTypes: store.seenEndingTypes ?? [],
      savedHallOfFameGamesCount,
      hasPacifistAchievement: Boolean(store.unlocked['pacifist_victor']),
    }),
    [store, savedHallOfFameGamesCount]
  );

  const unlockedThemeIds = useMemo(
    () =>
      SITE_THEMES.filter((t) =>
        isSiteThemeUnlocked(
          t,
          unlockedCount,
          completedBiomes,
          explicitUnlockedThemeIds,
          themeUnlockContext
        )
      ).map((t) => t.id),
    [unlockedCount, completedBiomes, explicitUnlockedThemeIds, themeUnlockContext]
  );
  const unlockedThemesCount = unlockedThemeIds.length;
  const todayHolidayThemeId = useMemo(() => getActiveHolidayThemeIdForDate(new Date()), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return USER_ACHIEVEMENT_DEFINITIONS.filter((def) => {
      if (category !== 'all' && !getAchievementCategories(def).includes(category)) return false;
      const isUnlocked = Boolean(store.unlocked[def.id]);
      if (statusFilter === 'unlocked' && !isUnlocked) return false;
      if (statusFilter === 'locked' && isUnlocked) return false;
      if (q) {
        const visibleDesc = getAchievementDisplayDescription(def, isUnlocked);
        const hay = `${def.name} ${visibleDesc}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, statusFilter, query, store]);

  const filteredThemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SITE_THEMES.filter((theme) => {
      if (themeGroupFilter !== 'all' && theme.group !== themeGroupFilter) return false;
      const unlocked = isSiteThemeUnlocked(
        theme,
        unlockedCount,
        completedBiomes,
        explicitUnlockedThemeIds,
        themeUnlockContext
      );
      if (themeStatusFilter === 'unlocked' && !unlocked) return false;
      if (themeStatusFilter === 'locked' && unlocked) return false;
      if (q) {
        const hay = `${theme.name} ${theme.subtitle} ${theme.holidayDateHint ?? ''} ${theme.customUnlockLabel ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    themeGroupFilter,
    themeStatusFilter,
    query,
    unlockedCount,
    completedBiomes,
    explicitUnlockedThemeIds,
    themeUnlockContext,
  ]);

  if (!open) return null;

  const nonMetaBadgeCount = USER_ACHIEVEMENT_DEFINITIONS.filter(
    (d) =>
      d.linkedBadgeId &&
      d.linkedBadgeId !== 'the_badge_badge' &&
      Boolean(store.unlocked[d.id])
  ).length;

  const handleExportAchievements = () => {
    // Exporting a progress backup also unlocks the Windows 95 / Retro OS theme
    const updatedStore = unlockSpecialThemeIds(['win95_desktop']);
    const exportThemeIds = Array.from(new Set([...unlockedThemeIds, 'win95_desktop']));
    if (updatedStore.unlockedThemeIds?.length !== (store.unlockedThemeIds?.length ?? 0)) {
      onSpecialThemeUnlocked?.(updatedStore);
    }
    const json = exportUserAchievementsJson(updatedStore, {
      unlockedThemeIds: exportThemeIds,
      completedBiomes,
      activeThemeId,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uhg-achievements-and-themes-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setImportFeedback({
      type: 'success',
      message: `Exported ${unlockedCount} unlocked achievement${unlockedCount === 1 ? '' : 's'} and ${exportThemeIds.length} unlocked theme${exportThemeIds.length === 1 ? '' : 's'} to JSON.`,
    });
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importUserAchievementsJson(text);
      if (!res.ok) {
        setImportFeedback({ type: 'error', message: res.error });
        return;
      }
      onImportAchievements(res.store, res.importedActiveThemeId);
      const nextContext: ThemeUnlockContext = {
        gamesCompleted: res.store.gamesCompleted,
        seenFinalEventsCount: res.store.seenFinalEvents.length,
        seenEndingTypes: res.store.seenEndingTypes ?? [],
        savedHallOfFameGamesCount,
        hasPacifistAchievement: Boolean(res.store.unlocked['pacifist_victor']),
      };
      const themesNowUnlocked = SITE_THEMES.filter((t) =>
        isSiteThemeUnlocked(
          t,
          res.totalUnlocked,
          res.store.completedBiomes ?? [],
          res.store.unlockedThemeIds ?? [],
          nextContext
        )
      ).length;
      setImportFeedback({
        type: 'success',
        message: `Imported achievements (${res.totalUnlocked}/${totalCount} unlocked, +${res.newlyAdded} new) and restored ${themesNowUnlocked}/${SITE_THEMES.length} unlocked themes!`,
      });
    };
    reader.onerror = () => {
      setImportFeedback({ type: 'error', message: 'Failed to read selected file.' });
    };
    reader.readAsText(file);
  };

  const renderThemeCard = (theme: SiteThemeDefinition) => {
    const unlocked = isSiteThemeUnlocked(
      theme,
      unlockedCount,
      completedBiomes,
      explicitUnlockedThemeIds,
      themeUnlockContext
    );
    const equipped = activeThemeId === theme.id;
    const isTodayHoliday = todayHolidayThemeId === theme.id;
    const requiredBiomeName = theme.requiredCompletedBiome
      ? ARENA_THEMES[theme.requiredCompletedBiome]?.name ?? theme.name
      : null;
    const displayFontLabel = getPrimaryFontName(theme.displayFont);
    const sansFontLabel = getPrimaryFontName(theme.sansFont);
    const fontLabel =
      displayFontLabel === sansFontLabel
        ? displayFontLabel
        : `${displayFontLabel} + ${sansFontLabel}`;

    return (
      <div
        key={theme.id}
        className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 transition-colors overflow-hidden min-w-0 ${
          equipped
            ? 'bg-[#141C24] border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
            : unlocked
            ? 'bg-[#141C24]/70 border-[#2A3441] hover:border-[#D4AF37]/50'
            : 'bg-[#0F1419]/80 border-[#2A3441]/70 opacity-80'
        }`}
      >
        <div className="space-y-2 min-w-0">
          {/* Palette Preview Strip */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              {[
                theme.palette.bg,
                theme.palette.surface,
                theme.palette.accent,
                theme.palette.textStrong,
              ].map((hex, i) => (
                <span
                  key={i}
                  className="w-5 h-5 rounded border border-[#2A3441] shrink-0"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
            {theme.group === 'holiday' ? (
              <span className="inline-flex items-center gap-1 max-w-full text-[10px] font-mono uppercase tracking-wider text-[#FDE68A] bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-1.5 py-0.5 rounded truncate">
                <Calendar className="w-3 h-3 shrink-0" />
                <span className="truncate">{isTodayHoliday ? 'Today!' : theme.holidayDateHint}</span>
              </span>
            ) : theme.customUnlockId ? (
              unlocked ? (
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#34D399]">
                  Milestone Met
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                  <Lock className="w-3 h-3 shrink-0 text-[#64748B]" />
                  Special Unlock
                </span>
              )
            ) : theme.requiredCompletedBiome ? (
              unlocked ? (
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#34D399]">
                  Biome Cleared
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                  <Lock className="w-3 h-3 shrink-0 text-[#64748B]" />
                  Finish Biome
                </span>
              )
            ) : theme.requiredAchievements === 0 ? (
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                Default
              </span>
            ) : unlocked ? (
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#34D399]">
                {theme.requiredAchievements} Ach. Met
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                <Lock className="w-3 h-3 shrink-0 text-[#64748B]" />
                {unlockedCount}/{theme.requiredAchievements} Ach.
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`text-sm font-bold leading-snug break-words min-w-0 ${
                  unlocked ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
                }`}
              >
                {theme.name}
              </span>
              {theme.palette.isLight && (
                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#1E2631] border border-[#2A3441] text-[#CBD5E1] shrink-0">
                  Light
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#94A3B8] leading-snug mt-0.5 break-words">{theme.subtitle}</p>
            {!unlocked && theme.customUnlockLabel && (
              <p className="text-[10px] font-mono text-[#D4AF37] leading-snug mt-1.5 break-words">
                Unlock: {theme.customUnlockLabel}
              </p>
            )}
            {!unlocked && !theme.customUnlockLabel && theme.requiredCompletedBiome && (
              <p className="text-[10px] font-mono text-[#D4AF37]/90 leading-snug mt-1.5 break-words">
                Unlock: Complete a game in {requiredBiomeName}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2A3441]/70 min-w-0">
          <span className="text-[10px] font-mono text-[#64748B] truncate min-w-0 flex-1" title={`Fonts: ${fontLabel}`}>
            {fontLabel}
          </span>
          {equipped ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/60 text-[11px] font-semibold text-[#D4AF37] shrink-0">
              <Check className="w-3 h-3" />
              Equipped
            </span>
          ) : unlocked ? (
            <button
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              className="px-2.5 py-1 rounded-md bg-[#D4AF37] text-[#0F1419] hover:bg-[#E5C158] text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
            >
              Equip
            </button>
          ) : theme.customUnlockId || theme.requiredCompletedBiome ? (
            <span
              className="text-[10px] font-mono text-[#64748B] shrink-0"
              title={
                theme.customUnlockLabel ??
                `Complete a game in ${requiredBiomeName} to unlock`
              }
            >
              Locked
            </span>
          ) : (
            <span className="text-[10px] font-mono text-[#64748B] shrink-0">
              Unlock at {theme.requiredAchievements}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2A3441] gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {activeTab === 'themes' ? (
              <Palette className="w-5 h-5 text-[#D4AF37] shrink-0" />
            ) : (
              <Award className="w-5 h-5 text-[#D4AF37] shrink-0" />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#F8FAFC] leading-tight">
                  Achievements &amp; Themes
                </h2>
                {totalCount > 0 && unlockedCount === totalCount && (
                  <span
                    title="All Achievements Unlocked!"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/70 text-[#FDE68A] text-[11px] font-semibold"
                  >
                    <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <Sparkles className="w-3 h-3 text-[#FDE68A]" />
                    <span>100% Master</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-[#94A3B8] font-mono tabular-nums mt-0.5">
                {unlockedCount}/{totalCount} Achievements ({pct}%) · {unlockedThemesCount}/
                {SITE_THEMES.length} Themes · {store.gamesCompleted}{' '}
                {store.gamesCompleted === 1 ? 'Game' : 'Games'} · {nonMetaBadgeCount}/
                {TRIBUTE_BADGE_DEFINITIONS.length - 1} Badges
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Primary Modal Tabs: Achievements vs Themes */}
            <div className="inline-flex rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('achievements');
                  setQuery('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'achievements'
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                Achievements
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('themes');
                  setQuery('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'themes'
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                Themes ({unlockedThemesCount}/{SITE_THEMES.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-[#94A3B8] hover:text-[#F8FAFC] p-1.5 rounded-lg hover:bg-[#2A3441]/50 transition-colors cursor-pointer shrink-0"
              aria-label="Close achievements window"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Progress Bar & Filter Bar */}
        <div className="px-6 pt-3 pb-2.5 border-b border-[#2A3441] space-y-3 bg-[#131920]">
          <div className="h-1.5 w-full bg-[#0F1419] rounded-full overflow-hidden border border-[#2A3441]/60">
            <div
              className="h-full bg-[#D4AF37] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          {importFeedback && (
            <div
              className={`px-3 py-2 rounded-lg text-xs border flex items-center justify-between gap-2 ${
                importFeedback.type === 'success'
                  ? 'bg-[#10B981]/15 border-[#10B981]/45 text-[#A7F3D0]'
                  : 'bg-[#EF4444]/15 border-[#EF4444]/45 text-[#FCA5A5]'
              }`}
            >
              <span>{importFeedback.message}</span>
              <button
                type="button"
                onClick={() => setImportFeedback(null)}
                className="opacity-75 hover:opacity-100 cursor-pointer"
                aria-label="Dismiss message"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeTab === 'achievements' ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCategory(tab.key)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#D4AF37]'
                          : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter..."
                    className="w-36 sm:w-44 pl-8 pr-2.5 py-1 text-xs bg-[#0F1419] border border-[#2A3441] rounded-md text-[#E6ECF2] placeholder:text-[#64748B] focus:outline-none focus:border-[#D4AF37]/60"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  aria-label="Filter by unlock status"
                  className="bg-[#0F1419] border border-[#2A3441] rounded-md px-2 py-1 text-xs text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37]/60 cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="unlocked">Unlocked</option>
                  <option value="locked">Locked</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {THEME_GROUP_TABS.map((tab) => {
                    const active = themeGroupFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setThemeGroupFilter(tab.key)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#D4AF37]'
                            : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search themes..."
                      className="w-36 sm:w-44 pl-8 pr-2.5 py-1 text-xs bg-[#0F1419] border border-[#2A3441] rounded-md text-[#E6ECF2] placeholder:text-[#64748B] focus:outline-none focus:border-[#D4AF37]/60"
                    />
                  </div>
                  <select
                    value={themeStatusFilter}
                    onChange={(e) => setThemeStatusFilter(e.target.value as StatusFilter)}
                    aria-label="Filter themes by unlock status"
                    className="bg-[#0F1419] border border-[#2A3441] rounded-md px-2 py-1 text-xs text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37]/60 cursor-pointer"
                  >
                    <option value="all">All Status</option>
                    <option value="unlocked">Unlocked</option>
                    <option value="locked">Locked</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#2A3441]/60">
                <p className="text-[11px] text-[#94A3B8] flex-1 min-w-[220px]">
                  Unlock themes by earning achievements or completing a game in any Arena Biome! All 8 Holiday themes, Seasons, and Minimalist themes are unlocked by default.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Banner Style:
                  </span>
                  <div className="inline-flex rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5">
                    <button
                      type="button"
                      onClick={() => setBannerStyle('realistic')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                        bannerStyle === 'realistic'
                          ? 'bg-[#D4AF37] text-[#0F1419]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      Realistic
                    </button>
                    <button
                      type="button"
                      onClick={() => setBannerStyle('vector')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                        bannerStyle === 'vector'
                          ? 'bg-[#D4AF37] text-[#0F1419]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      Simple Vector
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 flex-1">
          {activeTab === 'achievements' ? (
            filtered.length === 0 ? (
              <div className="text-center py-12 text-sm text-[#94A3B8]">
                No achievements match the current filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filtered.map((def) => {
                  const unlockRec = store.unlocked[def.id];
                  const isUnlocked = Boolean(unlockRec);
                  const hint = getAchievementProgressHint(
                    def,
                    store,
                    unlockedCount,
                    nonMetaBadgeCount
                  );
                  const cats = getAchievementCategories(def);
                  return (
                    <div
                      key={def.id}
                      className={`rounded-lg border px-4 py-3 flex items-start gap-3 transition-colors overflow-hidden ${
                        isUnlocked
                          ? 'bg-[#141C24] border-[#D4AF37]/50'
                          : 'bg-[#0F1419]/80 border-[#2A3441]/80'
                      }`}
                    >
                      <div className="pt-0.5 shrink-0">
                        {isUnlocked ? (
                          <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                        ) : (
                          <Lock className="w-4 h-4 text-[#475569]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 min-w-0">
                          <span
                            className={`text-sm font-semibold leading-snug break-words ${
                              isUnlocked ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {def.name}
                          </span>
                          <div className="flex flex-wrap items-center gap-1 max-w-full">
                            {cats.map((c, idx) => (
                              <span
                                key={c}
                                className="text-[10px] uppercase tracking-wider text-[#64748B] leading-tight"
                              >
                                {idx > 0 && <span className="mr-1 text-[#475569]">·</span>}
                                {CATEGORY_LABELS[c]}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p
                          className={`text-xs leading-relaxed break-words ${
                            isUnlocked
                              ? 'text-[#CBD5E1]'
                              : def.secret
                              ? 'text-[#64748B] italic'
                              : 'text-[#64748B]'
                          }`}
                        >
                          {getAchievementDisplayDescription(def, isUnlocked)}
                        </p>
                        {isUnlocked && unlockRec ? (
                          <div className="text-[11px] font-mono tabular-nums text-[#D4AF37]/80 flex items-center gap-1.5 pt-0.5">
                            <Trophy className="w-3 h-3 shrink-0" />
                            <span>
                              Unlocked {new Date(unlockRec).toLocaleDateString()}
                              {store.unlockedGameNumbers?.[def.id]
                                ? ` · Game #${store.unlockedGameNumbers[def.id]}`
                                : ''}
                            </span>
                          </div>
                        ) : hint ? (
                          <div className="text-[11px] font-mono tabular-nums text-[#94A3B8] pt-0.5">
                            Progress: {hint}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : filteredThemes.length === 0 ? (
            <div className="text-center py-12 text-sm text-[#94A3B8]">
              No themes match the current filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredThemes.map(renderThemeCard)}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportAchievements}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 rounded-lg transition-colors cursor-pointer"
              title="Download a JSON backup of your unlocked achievements and themes to transfer or restore later"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              Export Progress
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 rounded-lg transition-colors cursor-pointer"
              title="Import an exported JSON backup to restore your achievements and unlock all saved themes"
            >
              <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
              Import Progress
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFileChange}
              className="hidden"
            />

            {confirmReset ? (
              <div className="inline-flex items-center gap-2 pl-1">
                <span className="text-xs text-[#FCA5A5]">Reset all achievements?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAchievements();
                    setConfirmReset(false);
                    setImportFeedback(null);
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
                Reset Progress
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
