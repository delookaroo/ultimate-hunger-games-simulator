import React, { useMemo, useState } from 'react';
import {
  Image as ImageIcon,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  X,
  ZoomIn,
} from 'lucide-react';
import { ARENA_THEMES, ARENA_THEME_LIST } from '../engine/arenaThemes';
import { SITE_THEMES } from '../engine/siteThemes';
import type { ArenaThemeId, LogEntry } from '../engine/types';
import { BannerPreviewByKey } from './PhaseBannerVisual';
import { ThemeCategoryIcon } from './ThemeSymbols';

type AssetSubTab = 'banners' | 'symbols' | 'visuals';

interface BannerItem {
  key: string;
  title: string;
  subtitle: string;
  section: 'location' | 'event' | 'final' | 'special';
}

const SPECIAL_BANNERS: BannerItem[] = [
  { key: 'training', title: 'Pre-Game Training Hall', subtitle: 'Capitol Training Center', section: 'special' },
  { key: 'blood_moon', title: 'Blood Moon Night', subtitle: 'Apex Predator Phenomenon', section: 'special' },
  { key: 'fallen', title: 'Fallen Tributes Memorial', subtitle: 'Capitol Night Sky Projection', section: 'special' },
  { key: 'acidic_fog', title: 'Acidic Fog', subtitle: 'Classic Arena Event', section: 'special' },
  { key: 'dust_storm', title: 'Blinding Dust Storm', subtitle: 'Classic Arena Event', section: 'special' },
  { key: 'dome', title: 'Shrinking Forcefield Dome', subtitle: 'Classic Final Event', section: 'special' },
  { key: 'flood', title: 'Flooded Arena', subtitle: 'Classic Final Event', section: 'special' },
  { key: 'birds', title: 'Jabberjay & Mockingjay Swarm', subtitle: 'Classic Final Event', section: 'special' },
  { key: 'blizzard', title: 'Polar Blizzard', subtitle: 'Classic Final Event', section: 'special' },
];

const SYMBOL_COLUMNS: {
  id: string;
  label: string;
  cat: LogEntry['category'];
  isVictor?: boolean;
}[] = [
  { id: 'combat', label: 'Combat', cat: 'combat' },
  { id: 'supply', label: 'Supplies', cat: 'supply' },
  { id: 'sponsor', label: 'Sponsor', cat: 'sponsor' },
  { id: 'romance', label: 'Romance', cat: 'romance' },
  { id: 'betrayal', label: 'Betrayal', cat: 'betrayal' },
  { id: 'arena', label: 'Event', cat: 'arena' },
  { id: 'hazard', label: 'Hazard', cat: 'hazard' },
  { id: 'weather', label: 'Weather', cat: 'weather' },
  { id: 'wildlife', label: 'Wildlife', cat: 'wildlife' },
  { id: 'medical', label: 'Medical', cat: 'medical' },
  { id: 'social', label: 'Social', cat: 'social' },
  { id: 'gamemaker', label: 'Gamemaker', cat: 'gamemaker' },
  { id: 'victor', label: 'Victor', cat: 'arena', isVictor: true },
];

interface SymbolThemeRow {
  themeId: string;
  name: string;
  group: 'default' | 'holiday' | 'arena_season' | 'style';
  note: string;
}

const SYMBOL_THEME_ROWS: SymbolThemeRow[] = [
  { themeId: 'hunger_games', name: 'Default Capitol', group: 'default', note: 'Baseline arena broadcast icons (purple betrayal symbol)' },
  { themeId: 'holiday_christmas', name: 'Christmas', group: 'holiday', note: 'Presents for supplies, crossed candy canes for combat, mistletoe, coal, antlers & star' },
  { themeId: 'holiday_halloween', name: 'Halloween', group: 'holiday', note: 'Crossed reaper scythes for combat, candy bucket, jack-o’-lanterns, ghosts, bats & potions' },
  { themeId: 'holiday_valentines', name: "Valentine's Day", group: 'holiday', note: 'Heart gift-boxes, Cupid arrows, rose petals & broken hearts' },
  { themeId: 'holiday_st_patricks', name: "St. Patrick's Day", group: 'holiday', note: 'Pots of gold, shamrocks, rainbows & lucky charms' },
  { themeId: 'holiday_easter', name: 'Easter', group: 'holiday', note: 'Painted eggs, baskets, spring blossoms & bunny motifs' },
  { themeId: 'holiday_fourth_of_july', name: 'Fourth of July', group: 'holiday', note: 'Fireworks bursts, stars, stripes & liberty torches' },
  { themeId: 'holiday_thanksgiving', name: 'Thanksgiving', group: 'holiday', note: 'Harvest cornucopia, maple leaves, feast platters & autumn emblems' },
  { themeId: 'holiday_new_years', name: "New Year's Day", group: 'holiday', note: 'Champagne flutes, midnight clocks & golden fireworks' },
  { themeId: 'season_fall', name: 'Autumn / Fall', group: 'arena_season', note: 'Autumn maple leaf weather' },
  { themeId: 'season_winter', name: 'Winter / Tundra', group: 'arena_season', note: 'Crystalline snowflake weather' },
  { themeId: 'volcano_arena', name: 'Volcanic Caldera', group: 'arena_season', note: 'Erupting volcano arena event emblem' },
  { themeId: 'archipelago_arena', name: 'Clockwork Archipelago', group: 'arena_season', note: 'Crossed tridents combat emblem' },
  { themeId: 'cavern_arena', name: 'Bioluminescent Caverns', group: 'arena_season', note: 'Crystal cluster supply emblem' },
  { themeId: 'alpine_arena', name: 'High-Altitude Alpine', group: 'arena_season', note: 'Mountain peak events & snowflakes' },
  { themeId: 'biodome_arena', name: 'Sunken Glass Biodome', group: 'arena_season', note: 'Hexagonal dome grid emblem' },
  { themeId: 'moor_arena', name: 'Haunted Moor / Bayou', group: 'arena_season', note: 'Will-o’-wisp lantern hazard' },
  { themeId: 'vaporwave_outrun', name: 'Vaporwave / Outrun', group: 'style', note: 'Synthwave sun, laser blades & cassette tapes' },
  { themeId: 'illuminated_manuscript', name: 'Illuminated Manuscript', group: 'style', note: 'Parchment scrolls, wax seals & chalices' },
  { themeId: 'film_noir', name: 'Film Noir', group: 'style', note: 'Detective fedoras & magnifying glasses' },
  { themeId: 'comic_pop_art', name: 'Comic Pop Art', group: 'style', note: 'Action starbursts & comic speech bubbles' },
  { themeId: 'steampunk_brass', name: 'Steampunk Brass', group: 'style', note: 'Clockwork gears, brass spyglasses & elixirs' },
  { themeId: 'lofi_matcha', name: 'Lo-Fi Matcha', group: 'style', note: 'Matcha cups, vinyl records & autumn leaves' },
  { themeId: 'matrix_terminal', name: 'Matrix Terminal', group: 'style', note: 'CRT terminal prompts, data cubes & phosphor blades' },
  { themeId: 'art_deco_gatsby', name: 'Art Deco Gatsby', group: 'style', note: 'Gilded deco fans & champagne flutes' },
  { themeId: 'celestial_tarot', name: 'Celestial Tarot', group: 'style', note: 'Crescent moons, tarot cards & golden chalices' },
  { themeId: 'architect_blueprint', name: 'Architect Blueprint', group: 'style', note: 'Drafting compasses, set squares & wireframes' },
  { themeId: 'retro_8bit', name: '8-Bit Retro', group: 'style', note: 'Pixel-art swords & treasure chests' },
  { themeId: 'sci_fi', name: 'Sci-Fi Cyber', group: 'style', note: 'Neon plasma blades, holo-cubes & terminals' },
];

const CARD_GLOW_LEGEND = [
  {
    name: 'Arena Event (Orange)',
    color: '#F97316',
    ring: 'rgba(249,115,22,0.55)',
    desc: 'Tributes caught in, escaping, wounded by, or killed by an active Arena Event (highlighted immediately at event start for affected sectors).',
  },
  {
    name: 'Sponsor Donation (Blue)',
    color: '#38BDF8',
    ring: 'rgba(56,189,248,0.55)',
    desc: 'Tributes receiving a Capitol sponsor parachute or Gamemaker supply drop during the phase.',
  },
  {
    name: 'Romance / Intimacy (Pink)',
    color: '#EC4899',
    ring: 'rgba(236,72,153,0.55)',
    desc: 'Tributes starting a romance, sharing an intimate night, or involved in romantic drama on that page.',
  },
  {
    name: 'Team Betrayal (Purple)',
    color: '#A855F7',
    ring: 'rgba(168,85,247,0.55)',
    desc: 'Tributes who betray their team or turn on an ally (paired with the purple betrayal symbol).',
  },
  {
    name: 'Combat Clash (Red)',
    color: '#EF4444',
    ring: 'rgba(239,68,68,0.55)',
    desc: 'Tributes actively fighting, wounding, or clashing in lethal encounters.',
  },
  {
    name: 'Alliance Formed (Green)',
    color: '#10B981',
    ring: 'rgba(16,185,129,0.55)',
    desc: 'Tributes forging new teams or recruiting allies during that turn.',
  },
  {
    name: 'Fallen on Page (Black)',
    color: '#111827',
    ring: 'rgba(148,163,184,0.45)',
    desc: 'Tributes killed on the current page (shown only from the message where they die onward, never spoiling early messages).',
  },
  {
    name: 'Victor Crown (Yellow / Gold)',
    color: '#FACC15',
    ring: 'rgba(250,204,21,0.6)',
    desc: 'The surviving Victor (or twin District Victors) crowned at the climax of the final page.',
  },
];

export const AssetGalleryTab: React.FC = () => {
  const [subTab, setSubTab] = useState<AssetSubTab>('banners');
  const [selectedBiome, setSelectedBiome] = useState<ArenaThemeId | 'special'>('classic');
  const [biomeQuery, setBiomeQuery] = useState('');
  const [previewNight, setPreviewNight] = useState(false);
  const [lightbox, setLightbox] = useState<BannerItem | null>(null);
  const [symbolGroupFilter, setSymbolGroupFilter] = useState<'all' | SymbolThemeRow['group']>('all');
  const [paletteGroupFilter, setPaletteGroupFilter] = useState<string>('all');

  const filteredBiomes = useMemo(() => {
    const q = biomeQuery.trim().toLowerCase();
    if (!q) return ARENA_THEME_LIST;
    return ARENA_THEME_LIST.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
    );
  }, [biomeQuery]);

  const bannerItems = useMemo<BannerItem[]>(() => {
    if (selectedBiome === 'special') return SPECIAL_BANNERS;
    const theme = ARENA_THEMES[selectedBiome];
    if (!theme) return [];
    const items: BannerItem[] = [
      {
        key: theme.locationBannerKeys.cornucopia,
        title: theme.locationLabels.cornucopia,
        subtitle: 'Location · Center',
        section: 'location',
      },
      {
        key: theme.locationBannerKeys.forest,
        title: theme.locationLabels.forest,
        subtitle: 'Location · Forest Sector',
        section: 'location',
      },
      {
        key: theme.locationBannerKeys.field,
        title: theme.locationLabels.field,
        subtitle: 'Location · Field Sector',
        section: 'location',
      },
      {
        key: theme.locationBannerKeys.lake,
        title: theme.locationLabels.lake,
        subtitle: 'Location · Water Sector',
        section: 'location',
      },
    ];

    for (const loc of ['forest', 'field', 'lake'] as const) {
      for (const ev of theme.arenaEvents[loc]) {
        items.push({
          key: ev.bannerKey,
          title: ev.eventName,
          subtitle: `Arena Event · ${theme.locationLabels[loc]}`,
          section: 'event',
        });
      }
    }

    for (const fe of theme.finalEvents) {
      items.push({
        key: fe.bannerKey,
        title: fe.title,
        subtitle: 'Final Event',
        section: 'final',
      });
    }

    return items;
  }, [selectedBiome]);

  const visibleSymbolRows = useMemo(() => {
    if (symbolGroupFilter === 'all') return SYMBOL_THEME_ROWS;
    return SYMBOL_THEME_ROWS.filter((r) => r.group === symbolGroupFilter);
  }, [symbolGroupFilter]);

  const visiblePalettes = useMemo(() => {
    if (paletteGroupFilter === 'all') return SITE_THEMES;
    return SITE_THEMES.filter((t) => t.group === paletteGroupFilter);
  }, [paletteGroupFilter]);

  return (
    <div className="flex-1 overflow-y-auto flex flex-col">
      {/* Sub-tab header */}
      <div className="px-6 py-3 border-b border-[#2A3441] bg-[#131920] flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5">
          <button
            type="button"
            onClick={() => setSubTab('banners')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'banners'
                ? 'bg-[#D4AF37] text-[#0F1419]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Banners ({ARENA_THEME_LIST.length} Biomes)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('symbols')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'symbols'
                ? 'bg-[#D4AF37] text-[#0F1419]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Theme Symbols ({SYMBOL_THEME_ROWS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('visuals')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'visuals'
                ? 'bg-[#D4AF37] text-[#0F1419]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            Glows &amp; Palettes ({SITE_THEMES.length})
          </button>
        </div>

        {subTab === 'banners' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewNight((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                previewNight
                  ? 'bg-[#1E293B] border-[#38BDF8]/60 text-[#BAE6FD]'
                  : 'bg-[#0F1419] border-[#2A3441] text-[#FDE68A] hover:border-[#D4AF37]/60'
              }`}
            >
              {previewNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {previewNight ? 'Night Lighting' : 'Day Lighting'}
            </button>
          </div>
        )}
      </div>

      {/* SUB-TAB 1: BANNERS */}
      {subTab === 'banners' && (
        <div className="p-6 space-y-5">
          {/* Biome selector bar */}
          <div className="rounded-xl border border-[#2A3441] bg-[#0F1419]/80 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={biomeQuery}
                  onChange={(e) => setBiomeQuery(e.target.value)}
                  placeholder={`Filter ${ARENA_THEME_LIST.length} biomes...`}
                  className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#131920] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
                />
                {biomeQuery && (
                  <button
                    type="button"
                    onClick={() => setBiomeQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedBiome('special')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  selectedBiome === 'special'
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                    : 'bg-[#131920] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/50'
                }`}
              >
                Special Banners ({SPECIAL_BANNERS.length})
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
              {filteredBiomes.map((b) => {
                const active = selectedBiome === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBiome(b.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F8FAFC]'
                        : 'bg-[#131920] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: b.accentHex }}
                    />
                    {b.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sectioned Banner Grid */}
          {(['location', 'event', 'final', 'special'] as const).map((sec) => {
            const list = bannerItems.filter((item) => item.section === sec);
            if (list.length === 0) return null;
            const heading =
              sec === 'location'
                ? `Locations (${list.length})`
                : sec === 'event'
                ? `Regional Arena Events (${list.length})`
                : sec === 'final'
                ? `Final Events (${list.length})`
                : `Special & Classic Event Banners (${list.length})`;
            return (
              <div key={sec} className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                  {heading}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((item, idx) => (
                    <button
                      key={`${item.key}_${idx}`}
                      type="button"
                      onClick={() => setLightbox(item)}
                      className="group text-left rounded-xl border border-[#2A3441] bg-[#0F1419] overflow-hidden hover:border-[#D4AF37]/70 transition-colors cursor-pointer"
                    >
                      <div className="relative aspect-[3/1] w-full overflow-hidden bg-[#0B0F14]">
                        <BannerPreviewByKey
                          bannerKey={item.key}
                          isNight={previewNight}
                          alt={item.title}
                        />
                        <div className="absolute top-2 right-2 p-1 rounded-md bg-black/60 text-[#F8FAFC] opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div className="px-3 py-2">
                        <div className="text-xs font-semibold text-[#F8FAFC] truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[#94A3B8] truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 2: THEME SYMBOLS MATRIX */}
      {subTab === 'symbols' && (
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#CBD5E1]">
              Every message category in the Arena Chronicle dynamically adapts its symbol to match the active Website Theme.
            </p>
            <div className="inline-flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'holiday', label: 'Holidays (8)' },
                  { id: 'arena_season', label: 'Seasons & Arenas' },
                  { id: 'style', label: 'Style Themes' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSymbolGroupFilter(f.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                    symbolGroupFilter === f.id
                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                      : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {visibleSymbolRows.map((row) => (
              <div
                key={row.themeId}
                className="rounded-xl border border-[#2A3441] bg-[#0F1419]/80 p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-[#F8FAFC]">{row.name}</span>
                  <span className="text-[11px] text-[#94A3B8]">{row.note}</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-13 gap-1.5">
                  {SYMBOL_COLUMNS.map((col) => (
                    <div
                      key={col.id}
                      className="flex flex-col items-center justify-center gap-1 rounded-lg bg-[#131920] border border-[#2A3441]/80 py-2 px-1"
                    >
                      <ThemeCategoryIcon
                        cat={col.cat}
                        themeId={row.themeId}
                        isVictorAnnouncement={Boolean(col.isVictor)}
                        className="w-5 h-5 shrink-0"
                      />
                      <span className="text-[9px] text-[#94A3B8] font-medium truncate max-w-full">
                        {col.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: GLOWS & SITE THEME PALETTES */}
      {subTab === 'visuals' && (
        <div className="p-6 space-y-6">
          {/* Tribute Card Glow Legend */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#D4AF37]">
                Tribute Card Glow Colors &amp; Standings Blending
              </h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Chronicle message cards glow strictly for the event happening in that message. Arena Standings cards blend all active glow colors earned on the current page when viewing End-of-Phase standings.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CARD_GLOW_LEGEND.map((g) => (
                <div
                  key={g.name}
                  className="rounded-xl bg-[#0F1419] p-3 flex items-start gap-3 border"
                  style={{
                    borderColor: g.color,
                    boxShadow: `0 0 12px ${g.ring}`,
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 border border-white/30"
                    style={{ backgroundColor: g.color }}
                  />
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#F8FAFC]">{g.name}</div>
                    <p className="text-[11px] text-[#CBD5E1] leading-snug">{g.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Website Theme Color Palettes */}
          <div className="space-y-3 pt-4 border-t border-[#2A3441]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#D4AF37]">
                Website Theme Color Palettes ({SITE_THEMES.length})
              </h3>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'default', label: 'Default' },
                  { id: 'holiday', label: 'Holidays' },
                  { id: 'seasons', label: 'Seasons' },
                  { id: 'arenas', label: 'Arenas' },
                  { id: 'districts', label: 'Districts' },
                  { id: 'panem_books', label: 'Capitol & Books' },
                  { id: 'special', label: 'Special' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setPaletteGroupFilter(g.id)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      paletteGroupFilter === g.id
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {visiblePalettes.map((theme) => (
                <div
                  key={theme.id}
                  className="rounded-xl border border-[#2A3441] p-3 flex items-center justify-between gap-3"
                  style={{ backgroundColor: theme.palette.bg }}
                >
                  <div className="min-w-0">
                    <div
                      className="text-xs font-bold truncate"
                      style={{ color: theme.palette.textStrong }}
                    >
                      {theme.name}
                    </div>
                    <div
                      className="text-[10px] truncate mt-0.5"
                      style={{ color: theme.palette.textMuted }}
                    >
                      {theme.requiredCompletedBiome
                        ? `Unlock: Complete a game in ${ARENA_THEMES[theme.requiredCompletedBiome]?.name ?? theme.name}`
                        : theme.requiredAchievements > 0
                        ? `Unlock: ${theme.requiredAchievements} Achievements`
                        : 'Unlocked by default'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {[
                      theme.palette.bg,
                      theme.palette.surface,
                      theme.palette.accent,
                      theme.palette.textStrong,
                    ].map((hex, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Banner Full-Size Preview */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="w-full max-w-4xl rounded-xl border border-[#D4AF37]/60 bg-[#0F1419] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[3/1] w-full bg-black">
              <BannerPreviewByKey
                bannerKey={lightbox.key}
                isNight={previewNight}
                alt={lightbox.title}
              />
            </div>
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#2A3441]">
              <div>
                <div className="text-sm font-bold text-[#F8FAFC]">{lightbox.title}</div>
                <div className="text-xs text-[#94A3B8]">
                  {lightbox.subtitle} · Key: <span className="font-mono">{lightbox.key}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewNight((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#2A3441] bg-[#181F26] text-[#F8FAFC] hover:border-[#D4AF37]/60 cursor-pointer"
                >
                  {previewNight ? <Sun className="w-3.5 h-3.5 text-[#FDE68A]" /> : <Moon className="w-3.5 h-3.5 text-[#BAE6FD]" />}
                  {previewNight ? 'Switch to Day' : 'Switch to Night'}
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#D4AF37] text-[#0F1419] hover:bg-[#E5C158] cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
