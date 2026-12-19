import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Lock,
  Moon,
  Palette,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  USER_ACHIEVEMENT_DEFINITIONS,
  UserAchievementsStore,
} from '../engine/badgesAndAchievements';
import { ARENA_THEMES } from '../engine/arenaThemes';
import {
  SITE_THEMES,
  SiteThemeDefinition,
  SiteThemeGroup,
  ThemeUnlockContext,
  getActiveHolidayThemeIdForDate,
  getSiteThemeById,
  isSiteThemeUnlocked,
} from '../engine/siteThemes';
import { useBannerStyle } from '../engine/bannerStyle';

interface ThemeGalleryModalProps {
  open: boolean;
  onClose: () => void;
  store: UserAchievementsStore;
  activeThemeId: string;
  savedHallOfFameGamesCount?: number;
  onSelectTheme: (themeId: string) => void;
}

type ThemeGroupFilter = 'all' | SiteThemeGroup;
type ThemeStatusFilter = 'all' | 'unlocked' | 'locked';
type ThemeModeFilter = 'all' | 'dark' | 'light';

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

function getPrimaryFontName(fontStack: string): string {
  const first = fontStack.split(',')[0] ?? fontStack;
  return first.replace(/["']/g, '').trim();
}

export const ThemeGalleryModal: React.FC<ThemeGalleryModalProps> = ({
  open,
  onClose,
  store,
  activeThemeId,
  savedHallOfFameGamesCount = 0,
  onSelectTheme,
}) => {
  const [groupFilter, setGroupFilter] = useState<ThemeGroupFilter>('all');
  const [statusFilter, setStatusFilter] = useState<ThemeStatusFilter>('all');
  const [modeFilter, setModeFilter] = useState<ThemeModeFilter>('all');
  const [query, setQuery] = useState('');
  const [bannerStyle, setBannerStyle] = useBannerStyle();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const unlockedAchievementCount = useMemo(
    () =>
      USER_ACHIEVEMENT_DEFINITIONS.filter((d) => Boolean(store.unlocked[d.id])).length,
    [store]
  );

  const completedBiomes = useMemo(() => store.completedBiomes ?? [], [store]);
  const explicitUnlockedThemeIds = useMemo(() => store.unlockedThemeIds ?? [], [store]);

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

  const unlockedThemesCount = useMemo(
    () =>
      SITE_THEMES.filter((t) =>
        isSiteThemeUnlocked(
          t,
          unlockedAchievementCount,
          completedBiomes,
          explicitUnlockedThemeIds,
          themeUnlockContext
        )
      ).length,
    [unlockedAchievementCount, completedBiomes, explicitUnlockedThemeIds, themeUnlockContext]
  );

  const todayHolidayThemeId = useMemo(
    () => getActiveHolidayThemeIdForDate(new Date()),
    []
  );

  const activeTheme = useMemo(() => getSiteThemeById(activeThemeId), [activeThemeId]);

  const filteredThemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SITE_THEMES.filter((t) => {
      if (groupFilter !== 'all' && t.group !== groupFilter) return false;
      const isLight = Boolean(t.palette.isLight);
      if (modeFilter === 'light' && !isLight) return false;
      if (modeFilter === 'dark' && isLight) return false;
      const unlocked = isSiteThemeUnlocked(
        t,
        unlockedAchievementCount,
        completedBiomes,
        explicitUnlockedThemeIds,
        themeUnlockContext
      );
      if (statusFilter === 'unlocked' && !unlocked) return false;
      if (statusFilter === 'locked' && unlocked) return false;
      if (q) {
        const hay = `${t.name} ${t.subtitle} ${t.holidayDateHint ?? ''} ${t.customUnlockLabel ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    groupFilter,
    modeFilter,
    statusFilter,
    query,
    unlockedAchievementCount,
    completedBiomes,
    explicitUnlockedThemeIds,
    themeUnlockContext,
  ]);

  if (!open) return null;

  const renderThemeCard = (theme: SiteThemeDefinition) => {
    const unlocked = isSiteThemeUnlocked(
      theme,
      unlockedAchievementCount,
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
                {unlockedAchievementCount}/{theme.requiredAchievements} Ach.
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
            <p className="text-[11px] text-[#94A3B8] leading-snug mt-0.5 break-words">
              {theme.subtitle}
            </p>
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
          <span
            className="text-[10px] font-mono text-[#64748B] truncate min-w-0 flex-1"
            title={`Fonts: ${fontLabel}`}
          >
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Theme Gallery"
        className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl"
      >
        {/* Sticky Header */}
        <div className="px-6 py-4 border-b border-[#2A3441] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#F8FAFC] truncate">
                Site Theme Gallery
              </h2>
              <p className="text-xs text-[#94A3B8] truncate">
                Active: <span className="text-[#F8FAFC] font-medium">{activeTheme.name}</span> ·{' '}
                <span className="font-mono tabular-nums text-[#D4AF37]">
                  {unlockedThemesCount}/{SITE_THEMES.length}
                </span>{' '}
                unlocked
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Theme Gallery"
            className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F1419] border border-transparent hover:border-[#2A3441] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-3.5 border-b border-[#2A3441] bg-[#131920] space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Group Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {THEME_GROUP_TABS.map((tab) => {
                const active = groupFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setGroupFilter(tab.key)}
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
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
              {/* Search */}
              <div className="relative flex-1 min-w-[160px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search themes..."
                  className="w-full pl-8 pr-7 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#E6ECF2] placeholder:text-[#64748B] focus:outline-none focus:border-[#D4AF37]/60"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Dark / Light Mode Filter */}
              <div
                role="group"
                aria-label="Filter themes by light or dark mode"
                className="inline-flex rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'light', label: 'Light', icon: Sun },
                  ] as const
                ).map((item) => {
                  const Icon = 'icon' in item ? item.icon : null;
                  const active = modeFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setModeFilter(item.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {Icon && <Icon className="w-3 h-3" />}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Unlock Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ThemeStatusFilter)}
                aria-label="Filter themes by unlock status"
                className="bg-[#0F1419] border border-[#2A3441] rounded-lg px-2.5 py-1.5 text-xs text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37]/60 cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="unlocked">Unlocked Only</option>
                <option value="locked">Locked Only</option>
              </select>
            </div>

            {/* Banner Style Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Banners:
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
                  Vector
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Theme Grid */}
        <div className="overflow-y-auto px-6 py-5 flex-1">
          {filteredThemes.length === 0 ? (
            <div className="text-center py-12 text-sm text-[#94A3B8]">
              No themes match your current filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredThemes.map(renderThemeCard)}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-3.5 border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#94A3B8]">
            Showing <span className="font-mono tabular-nums text-[#F8FAFC]">{filteredThemes.length}</span> of{' '}
            <span className="font-mono tabular-nums text-[#F8FAFC]">{SITE_THEMES.length}</span> themes. Press{' '}
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-[#0F1419] border border-[#2A3441] rounded text-[#CBD5E1]">
              Esc
            </kbd>{' '}
            to close.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
