import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Dices,
  Eye,
  Search,
  Star,
  X,
} from 'lucide-react';
import { ARENA_THEME_LIST, getArenaTheme } from '../engine/arenaThemes';
import { BIOME_CATEGORIES, getBiomeCatalogMeta } from '../engine/biomes/biomeCatalog';
import { ArenaThemeId, BiomeCategory } from '../engine/types';

interface BiomePickerModalProps {
  open: boolean;
  onClose: () => void;
  selectedBiomeId: ArenaThemeId;
  isRandomSelected: boolean;
  favoriteBiomes: ArenaThemeId[];
  recentBiomes: ArenaThemeId[];
  onToggleFavorite: (biomeId: ArenaThemeId) => void;
  onSelectBiome: (biomeId: ArenaThemeId) => void;
  onSelectRandom: () => void;
}

type ModalBiomeTab = BiomeCategory | 'all' | 'favorites';

export const BiomePickerModal: React.FC<BiomePickerModalProps> = ({
  open,
  onClose,
  selectedBiomeId,
  isRandomSelected,
  favoriteBiomes,
  recentBiomes,
  onToggleFavorite,
  onSelectBiome,
  onSelectRandom,
}) => {
  const [category, setCategory] = useState<ModalBiomeTab>('all');
  const [search, setSearch] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [expandedBiomeIds, setExpandedBiomeIds] = useState<Set<ArenaThemeId>>(() => new Set());

  const toggleCardExpanded = (id: ArenaThemeId) => {
    setExpandedBiomeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const favoriteSet = useMemo(() => new Set(favoriteBiomes), [favoriteBiomes]);
  const normalizedQuery = search.trim().toLowerCase();

  const displayedBiomes = useMemo(() => {
    return ARENA_THEME_LIST.filter((t) => {
      const meta = getBiomeCatalogMeta(t.id);
      if (normalizedQuery) {
        return (
          t.name.toLowerCase().includes(normalizedQuery) ||
          t.tagline.toLowerCase().includes(normalizedQuery) ||
          t.description.toLowerCase().includes(normalizedQuery) ||
          (meta.specialTag?.toLowerCase().includes(normalizedQuery) ?? false)
        );
      }
      if (category === 'favorites') return favoriteSet.has(t.id);
      if (category !== 'all' && meta.category !== category) return false;
      return true;
    });
  }, [normalizedQuery, category, favoriteSet]);

  const activeCategoryDef = useMemo(() => {
    if (category === 'all' || category === 'favorites') return null;
    return BIOME_CATEGORIES.find((c) => c.id === category) ?? null;
  }, [category]);

  const validRecentBiomes = useMemo(
    () =>
      recentBiomes
        .map((id) => ARENA_THEME_LIST.find((t) => t.id === id))
        .filter((t): t is (typeof ARENA_THEME_LIST)[number] => Boolean(t))
        .slice(0, 6),
    [recentBiomes]
  );

  if (!open) return null;

  const activeBiomeDef = getArenaTheme(selectedBiomeId);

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
        aria-label="Choose Arena Biome"
        className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-5xl max-h-[88vh] flex flex-col shadow-2xl"
      >
        {/* Sticky Header */}
        <div className="px-6 py-4 border-b border-[#2A3441] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#F8FAFC] truncate">
                Select Arena Setting &amp; Biome
              </h2>
              <p className="text-xs text-[#94A3B8] truncate">
                Current:{' '}
                <span className="text-[#F8FAFC] font-medium">
                  {isRandomSelected ? 'Random Biome' : activeBiomeDef.name}
                </span>{' '}
                · {ARENA_THEME_LIST.length} unique arenas available
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onSelectRandom();
                onClose();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                isRandomSelected
                  ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
              }`}
            >
              <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
              Random Biome
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Biome Picker"
              className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F1419] border border-transparent hover:border-[#2A3441] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Category Tabs */}
        <div className="px-6 py-3.5 border-b border-[#2A3441] bg-[#131920] space-y-3 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search all ${ARENA_THEME_LIST.length} biomes by name, setting, or twist...`}
                className="w-full pl-9 pr-8 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear biome search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              aria-pressed={showDetails}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer shrink-0 ${
                showDetails
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#FDE68A]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
              {showDetails ? 'Compact Cards' : 'Show Full Mechanics'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearch('');
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                category === 'all' && !normalizedQuery
                  ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              All <span className="opacity-70 font-mono text-[10px]">({ARENA_THEME_LIST.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCategory('favorites');
                setSearch('');
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                category === 'favorites' && !normalizedQuery
                  ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Star className="w-3 h-3 text-[#D4AF37]" />
              <span>Favorites</span>
              <span className="opacity-70 font-mono text-[10px]">({favoriteBiomes.length})</span>
            </button>
            {BIOME_CATEGORIES.map((cat) => {
              const count = ARENA_THEME_LIST.filter(
                (b) => getBiomeCatalogMeta(b.id).category === cat.id
              ).length;
              const active = category === cat.id && !normalizedQuery;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    setSearch('');
                  }}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                      : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {cat.label} <span className="opacity-70 font-mono text-[10px]">({count})</span>
                </button>
              );
            })}
          </div>

          {activeCategoryDef && !normalizedQuery && (
            <p className="text-[11px] text-[#94A3B8]">{activeCategoryDef.description}</p>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-6 py-4 flex-1 space-y-4">
          {!normalizedQuery && category === 'all' && validRecentBiomes.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Recently Selected</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {validRecentBiomes.map((b) => {
                  const isActive = !isRandomSelected && selectedBiomeId === b.id;
                  return (
                    <button
                      key={`recent_${b.id}`}
                      type="button"
                      onClick={() => {
                        onSelectBiome(b.id);
                        onClose();
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A] font-semibold'
                          : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: b.accentHex }}
                      />
                      <span>{b.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {displayedBiomes.length === 0 ? (
            <div className="text-center py-12 text-sm text-[#94A3B8]">
              {category === 'favorites' && !normalizedQuery
                ? 'No pinned favorite biomes yet. Click the star icon on any biome to pin it here.'
                : `No biomes match "${search}".`}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
              {displayedBiomes.map((theme) => {
                const active = !isRandomSelected && selectedBiomeId === theme.id;
                const isFav = favoriteSet.has(theme.id);
                const isExpanded = showDetails || expandedBiomeIds.has(theme.id);
                const meta = getBiomeCatalogMeta(theme.id);
                return (
                  <div
                    key={theme.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      onSelectBiome(theme.id);
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectBiome(theme.id);
                        onClose();
                      }
                    }}
                    aria-pressed={active}
                    className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-start gap-1 ${
                      active
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F8FAFC] ring-1 ring-[#D4AF37]/40'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <div className={`flex ${isExpanded ? 'items-start' : 'items-center'} gap-1.5 min-w-0`}>
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${isExpanded ? 'mt-1' : ''}`}
                          style={{
                            backgroundColor: theme.accentHex,
                            opacity: active ? 1 : 0.75,
                          }}
                        />
                        <span
                          title={theme.name}
                          className={`text-xs font-semibold ${
                            isExpanded ? 'leading-snug break-words whitespace-normal' : 'truncate'
                          }`}
                        >
                          {theme.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {!showDetails && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCardExpanded(theme.id);
                            }}
                            aria-expanded={isExpanded}
                            aria-label={isExpanded ? `Collapse full description for ${theme.name}` : `Expand full description for ${theme.name}`}
                            title={isExpanded ? 'Hide full description' : 'Show full name & description'}
                            className="p-0.5 rounded text-[#64748B] hover:text-[#F8FAFC] transition-colors shrink-0 cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(theme.id);
                          }}
                          aria-label={isFav ? `Unpin ${theme.name} from favorites` : `Pin ${theme.name} to favorites`}
                          title={isFav ? 'Remove from favorites' : 'Pin to favorites'}
                          className="p-0.5 rounded text-[#64748B] hover:text-[#D4AF37] transition-colors shrink-0 cursor-pointer"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              isFav ? 'fill-[#D4AF37] text-[#D4AF37]' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                    <p
                      className={`text-[11px] text-[#94A3B8] ${
                        isExpanded ? 'leading-snug' : 'truncate'
                      }`}
                    >
                      {theme.tagline}
                    </p>
                    {meta.specialTag && (
                      <span className="mt-0.5 inline-flex self-start items-center px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider rounded bg-[#181F26] border border-[#2A3441] text-[#FDE68A]">
                        {meta.specialTag}
                      </span>
                    )}
                    {isExpanded && (
                      <div className="mt-1.5 pt-1.5 border-t border-[#2A3441]/70 space-y-1">
                        <p className="text-[11px] text-[#CBD5E1] leading-snug">
                          {theme.description}
                        </p>
                        {theme.uniqueMechanics && (
                          <p className="text-[10px] text-[#FDE68A]/90 leading-snug">
                            <span className="font-semibold">
                              {theme.uniqueMechanics.passiveTwist?.label ?? 'Biome Twist'}:
                            </span>{' '}
                            {theme.uniqueMechanics.guideSummary.weatherAndTwists}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-3 border-t border-[#2A3441] flex items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#94A3B8]">
            Click any arena card to equip it. Star your favorites for one-click access.
          </p>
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
