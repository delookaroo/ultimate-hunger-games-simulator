import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Crown, Lock, RotateCcw, Search, Sparkles, Trophy, X } from 'lucide-react';
import {
  ALL_FINAL_EVENT_TYPES,
  ALL_TROPHY_IDS,
  AchievementCategory,
  TRIBUTE_BADGE_DEFINITIONS,
  USER_ACHIEVEMENT_DEFINITIONS,
  UserAchievementDefinition,
  UserAchievementsStore,
  getAchievementCategories,
  getAchievementDisplayDescription,
} from '../engine/badgesAndAchievements';

interface AchievementsModalProps {
  open: boolean;
  onClose: () => void;
  store: UserAchievementsStore;
  onResetAchievements: () => void;
}

type CategoryFilter = 'all' | AchievementCategory;
type StatusFilter = 'all' | 'unlocked' | 'locked';

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'endings', label: 'Rare Endings' },
  { key: 'romance_drama', label: 'Romance & Drama' },
  { key: 'combat_chaos', label: 'Combat & Chaos' },
  { key: 'arena_milestones', label: 'Arena & Milestones' },
  { key: 'tribute_badges', label: 'Tribute Badges' },
  { key: 'meta', label: 'Meta' },
];

const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  endings: 'Rare Endings',
  romance_drama: 'Romance & Drama',
  combat_chaos: 'Combat & Chaos',
  arena_milestones: 'Arena & Milestones',
  tribute_badges: 'Tribute Badges',
  meta: 'Meta',
};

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
  onResetAchievements,
}) => {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const totalCount = USER_ACHIEVEMENT_DEFINITIONS.length;
  const unlockedCount = useMemo(
    () => USER_ACHIEVEMENT_DEFINITIONS.filter((d) => Boolean(store.unlocked[d.id])).length,
    [store]
  );
  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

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

  if (!open) return null;

  const nonMetaBadgeCount = USER_ACHIEVEMENT_DEFINITIONS.filter(
    (d) =>
      d.linkedBadgeId &&
      d.linkedBadgeId !== 'the_badge_badge' &&
      Boolean(store.unlocked[d.id])
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2A3441] gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Award className="w-5 h-5 text-[#D4AF37] shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#F8FAFC] leading-tight">
                  Achievements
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
                {unlockedCount} / {totalCount} Unlocked ({pct}%) · {store.gamesCompleted}{' '}
                {store.gamesCompleted === 1 ? 'Game' : 'Games'} · {store.seenFinalEvents.length}/
                {ALL_FINAL_EVENT_TYPES.length} Final Events · {store.seenTrophyIds.length}/
                {ALL_TROPHY_IDS.length} Trophies · {nonMetaBadgeCount}/
                {TRIBUTE_BADGE_DEFINITIONS.length - 1} Badges
              </p>
            </div>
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

        {/* Progress Bar */}
        <div className="px-6 pt-3 pb-2 border-b border-[#2A3441] space-y-3 bg-[#131920]">
          <div className="h-1.5 w-full bg-[#0F1419] rounded-full overflow-hidden border border-[#2A3441]/60">
            <div
              className="h-full bg-[#D4AF37] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Filter Bar */}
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
        </div>

        {/* Achievement List */}
        <div className="overflow-y-auto px-6 py-5 flex-1">
          {filtered.length === 0 ? (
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
                return (
                  <div
                    key={def.id}
                    className={`rounded-lg border px-4 py-3 flex items-start gap-3 transition-colors ${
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
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`text-sm font-semibold leading-snug ${
                            isUnlocked ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {def.name}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-[#64748B] shrink-0 text-right">
                          {getAchievementCategories(def)
                            .map((c) => CATEGORY_LABELS[c])
                            .join(' · ')}
                        </span>
                      </div>
                      <p
                        className={`text-xs leading-relaxed ${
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
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#2A3441] flex items-center justify-between gap-3">
          <div>
            {confirmReset ? (
              <div className="inline-flex items-center gap-2">
                <span className="text-xs text-[#FCA5A5]">Reset all achievements?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAchievements();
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
