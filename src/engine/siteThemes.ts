import { MEGA_SITE_THEMES } from './biomes';
import {
  ArenaThemeId,
  SimulationConfig,
  TributesPerDistrict,
  getDefaultDonationThreshold,
  getDefaultSimulationConfig,
} from './types';
import { setLocalStorageWithQuotaRecovery } from './storageQuota';

// 48 Website Themes (Default + 8 Auto-Equipping Holiday Themes + 13 Biome-Completion Arena Themes + 26 Achievement-Unlocked Themes)
// Changes both full color palettes, typography (display, sans, mono fonts), and theme-specific chronicle symbols dynamically.

export type SiteThemeGroup =
  | 'default'
  | 'holiday'
  | 'districts'
  | 'panem_books'
  | 'arenas'
  | 'seasons'
  | 'special';

export interface SiteThemePalette {
  bg: string; // Primary page background (#0F1419 equivalent)
  surface: string; // Primary card/modal surface (#181F26 equivalent)
  surfaceAlt: string; // Secondary recessed surface (#131920 / #141A22 equivalent)
  surfaceElevated: string; // Elevated chips/buttons (#1E2631 equivalent)
  border: string; // Standard border (#2A3441 equivalent)
  accent: string; // Primary accent (#D4AF37 equivalent)
  accentHover: string; // Hover primary accent (#E5C158 equivalent)
  accentFg: string; // Foreground text on solid accent buttons
  accentSoftText: string; // Soft highlight text (#FDE68A equivalent)
  textStrong: string; // Headings (#F8FAFC equivalent)
  text: string; // Primary body text (#E6ECF2 equivalent)
  textSecondary: string; // Secondary body text (#CBD5E1 equivalent)
  textMuted: string; // Muted labels (#94A3B8 equivalent)
  textDim: string; // Subtle captions (#64748B equivalent)
  isLight?: boolean;
}

export type SpecialThemeUnlockId =
  | 'win95_desktop'
  | 'stained_glass_cathedral'
  | 'classified_dossier'
  | 'frutiger_aero'
  | 'ukiyo_e_woodblock'
  | 'hand_drawn_sketchbook'
  | 'vhs_camcorder'
  | 'iridescent_foil';

export interface SiteThemeDefinition {
  id: string;
  name: string;
  subtitle: string;
  group: SiteThemeGroup;
  requiredAchievements: number; // 0 = unlocked by default (unless requiredCompletedBiome or customUnlockId is set)
  requiredCompletedBiome?: ArenaThemeId; // Unlocked by completing a game in this arena biome
  customUnlockId?: SpecialThemeUnlockId; // Special milestone unlock condition
  customUnlockLabel?: string; // Short human-readable unlock requirement shown on locked cards
  holidayId?: HolidayId;
  holidayDateHint?: string;
  displayFont: string;
  sansFont: string;
  monoFont: string;
  googleFontsQuery?: string; // Loaded dynamically when theme is active or previewed
  palette: SiteThemePalette;
  pixelMode?: boolean;
}

export type HolidayId =
  | 'new_years'
  | 'valentines'
  | 'st_patricks'
  | 'easter'
  | 'fourth_of_july'
  | 'halloween'
  | 'thanksgiving'
  | 'christmas';

const SITE_THEME_PREF_KEY = 'uhg_site_theme_pref_v1';

interface StoredSiteThemePreference {
  themeId: string;
  /** YYYY-MM-DD local date when user manually chose a theme (allows holiday auto-equip on future holidays) */
  manualDateKey: string;
  /** If true, user explicitly overrode a holiday on manualDateKey */
  overrodeHolidayOnDate?: string;
}

/** Anonymous Gregorian algorithm (Meeus/Jones/Butcher) for exact Easter Sunday month (1-12) & day */
export function getEasterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

/** Fourth Thursday of November (US Thanksgiving) */
export function getThanksgivingDay(year: number): number {
  const novFirstDow = new Date(year, 10, 1).getDay(); // 0=Sun..4=Thu
  const firstThursday = 1 + ((4 - novFirstDow + 7) % 7);
  return firstThursday + 21;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getActiveHolidayIdForDate(date: Date = new Date()): HolidayId | null {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1..12
  const day = date.getDate();

  if (month === 1 && day === 1) return 'new_years';
  if (month === 2 && day === 14) return 'valentines';
  if (month === 3 && day === 17) return 'st_patricks';
  const easter = getEasterSunday(year);
  if (month === easter.month && day === easter.day) return 'easter';
  if (month === 7 && day === 4) return 'fourth_of_july';
  if (month === 10 && day === 31) return 'halloween';
  if (month === 11 && day === getThanksgivingDay(year)) return 'thanksgiving';
  if (month === 12 && day === 25) return 'christmas';
  return null;
}

export function getActiveHolidayThemeIdForDate(date: Date = new Date()): string | null {
  const holidayId = getActiveHolidayIdForDate(date);
  return holidayId ? `holiday_${holidayId}` : null;
}

export function getHolidayDefaultSimulationConfig(
  tributesPerDistrict: TributesPerDistrict = 2,
  date: Date = new Date()
): { config: SimulationConfig; holidayId: HolidayId | null; holidayLabel: string | null } {
  const base = getDefaultSimulationConfig(tributesPerDistrict);
  const holidayId = getActiveHolidayIdForDate(date);
  if (!holidayId) {
    return { config: base, holidayId: null, holidayLabel: null };
  }

  const baseDonation = getDefaultDonationThreshold(tributesPerDistrict, false);

  switch (holidayId) {
    case 'christmas':
      return {
        holidayId,
        holidayLabel: 'Christmas',
        config: {
          ...base,
          activePresetId: 'holiday_christmas',
          arenaThemeId: 'north_pole',
          arenaThemeSelection: 'north_pole',
          donationThreshold: Math.max(40, baseDonation - 20),
          rainChance: 25,
          weatherEventChance: 20,
          persuasionRateMultiplier: 1.5,
        },
      };
    case 'valentines':
      return {
        holidayId,
        holidayLabel: "Valentine's Day",
        config: {
          ...base,
          activePresetId: 'holiday_valentines',
          arenaThemeId: 'rose_chateau',
          arenaThemeSelection: 'rose_chateau',
          romanceRateMultiplier: 4,
          horninessChance: 65,
          persuasionRateMultiplier: 2,
        },
      };
    case 'fourth_of_july':
      return {
        holidayId,
        holidayLabel: 'Fourth of July',
        config: {
          ...base,
          activePresetId: 'holiday_fourth_of_july',
          arenaThemeId: 'warzone',
          arenaThemeSelection: 'warzone',
          eventChance: 20,
          thunderstormChance: 40,
          biomeTwistIntensity: 'intense',
        },
      };
    case 'st_patricks':
      return {
        holidayId,
        holidayLabel: "St. Patrick's Day",
        config: {
          ...base,
          activePresetId: 'holiday_st_patricks',
          arenaThemeId: 'leprechaun_isles',
          arenaThemeSelection: 'leprechaun_isles',
          rainChance: 25,
          randomEncounterChance: 15,
          teamOddsMultiplier: 2,
          donationThreshold: Math.max(40, baseDonation - 10),
        },
      };
    case 'halloween':
      return {
        holidayId,
        holidayLabel: 'Halloween',
        config: {
          ...base,
          activePresetId: 'holiday_halloween',
          arenaThemeId: 'cursed_fairground',
          arenaThemeSelection: 'cursed_fairground',
          bloodMoonOverride: 'frequent',
          predatorMultiplier: 1.5,
          betrayalRateMultiplier: 4,
          weatherEventChance: 20,
        },
      };
    case 'thanksgiving':
      return {
        holidayId,
        holidayLabel: 'Thanksgiving',
        config: {
          ...base,
          activePresetId: 'holiday_thanksgiving',
          arenaThemeId: 'classic',
          arenaThemeSelection: 'classic',
          eventChance: 15,
          teamOddsMultiplier: 2,
          persuasionRateMultiplier: 2,
        },
      };
    case 'easter':
      return {
        holidayId,
        holidayLabel: 'Easter',
        config: {
          ...base,
          activePresetId: 'holiday_easter',
          arenaThemeId: 'candy_wonderland',
          arenaThemeSelection: 'candy_wonderland',
          randomEncounterChance: 20,
          donationThreshold: Math.max(40, baseDonation - 15),
        },
      };
    case 'new_years':
      return {
        holidayId,
        holidayLabel: "New Year's Day",
        config: {
          ...base,
          activePresetId: 'holiday_new_years',
          arenaThemeId: 'roaring_twenties',
          arenaThemeSelection: 'roaring_twenties',
          preGameTrainingEnabled: true,
          donationThreshold: getDefaultDonationThreshold(tributesPerDistrict, true),
          eventChance: 15,
          capitolBountyOdds: 'high',
          biomeTwistIntensity: 'standard',
        },
      };
  }
}

const RAW_BASE_SITE_THEMES: SiteThemeDefinition[] = [
  // ==================== DEFAULT THEME ====================
  {
    id: 'hunger_games',
    name: 'The Hunger Games',
    subtitle: 'Original obsidian & Arena Gold broadcast aesthetic (Default)',
    group: 'default',
    requiredAchievements: 0,
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    palette: {
      bg: '#0F1419',
      surface: '#181F26',
      surfaceAlt: '#131920',
      surfaceElevated: '#1E2631',
      border: '#2A3441',
      accent: '#D4AF37',
      accentHover: '#E5C158',
      accentFg: '#0F1419',
      accentSoftText: '#FDE68A',
      textStrong: '#F8FAFC',
      text: '#E6ECF2',
      textSecondary: '#CBD5E1',
      textMuted: '#94A3B8',
      textDim: '#64748B',
    },
  },

  // ==================== 8 HOLIDAY THEMES (UNLOCKED BY DEFAULT, AUTO-EQUIP ON HOLIDAY) ====================
  {
    id: 'holiday_new_years',
    name: "New Year's Day",
    subtitle: 'Midnight champagne, starlight navy & gilded fireworks',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'new_years',
    holidayDateHint: 'Jan 1',
    displayFont: '"Cormorant Garamond", Georgia, serif',
    sansFont: '"Montserrat", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Cormorant+Garamond:wght@600;700&family=Montserrat:wght@400;500;600;700',
    palette: {
      bg: '#0B1021',
      surface: '#131B33',
      surfaceAlt: '#0E1528',
      surfaceElevated: '#1C2747',
      border: '#2E3D66',
      accent: '#F5D061',
      accentHover: '#FFE28A',
      accentFg: '#0B1021',
      accentSoftText: '#FEF3C7',
      textStrong: '#FFFFFF',
      text: '#EFF4FF',
      textSecondary: '#CBD7F5',
      textMuted: '#95A7D1',
      textDim: '#6B7EA8',
    },
  },
  {
    id: 'holiday_valentines',
    name: "Valentine's Day",
    subtitle: 'Velvet burgundy, star-crossed rose & champagne blush',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'valentines',
    holidayDateHint: 'Feb 14',
    displayFont: '"Playfair Display", Georgia, serif',
    sansFont: '"DM Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Playfair+Display:wght@600;700&family=DM+Sans:wght@400;500;600;700',
    palette: {
      bg: '#1A0B12',
      surface: '#28111B',
      surfaceAlt: '#200D16',
      surfaceElevated: '#361826',
      border: '#54243A',
      accent: '#FB7185',
      accentHover: '#FDA4AF',
      accentFg: '#1A0B12',
      accentSoftText: '#FFE4E6',
      textStrong: '#FFF5F7',
      text: '#FCE7EC',
      textSecondary: '#F2C6D2',
      textMuted: '#C78CA0',
      textDim: '#8F5B6E',
    },
  },
  {
    id: 'holiday_st_patricks',
    name: "St. Patrick's Day",
    subtitle: 'Deep clover emerald, shamrock forest & Celtic gold',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'st_patricks',
    holidayDateHint: 'Mar 17',
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"Nunito", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Nunito:wght@400;600;700',
    palette: {
      bg: '#081710',
      surface: '#10261B',
      surfaceAlt: '#0C1E15',
      surfaceElevated: '#173626',
      border: '#24523A',
      accent: '#34D399',
      accentHover: '#6EE7B7',
      accentFg: '#062014',
      accentSoftText: '#FDE68A',
      textStrong: '#F0FDF4',
      text: '#DCFCE7',
      textSecondary: '#B5E8C8',
      textMuted: '#7EB896',
      textDim: '#4E8265',
    },
  },
  {
    id: 'holiday_easter',
    name: 'Easter',
    subtitle: 'Pastel spring morning, lilac blossom & meadow cream',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'easter',
    holidayDateHint: 'Easter Sunday',
    displayFont: '"Fraunces", Georgia, serif',
    sansFont: '"Quicksand", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Fraunces:wght@600;700&family=Quicksand:wght@500;600;700',
    palette: {
      bg: '#FAF5FF',
      surface: '#FFFFFF',
      surfaceAlt: '#F3E8FF',
      surfaceElevated: '#EDE9FE',
      border: '#DDD6FE',
      accent: '#9333EA',
      accentHover: '#7E22CE',
      accentFg: '#FFFFFF',
      accentSoftText: '#6B21A8',
      textStrong: '#2E1065',
      text: '#3B0764',
      textSecondary: '#581C87',
      textMuted: '#6D28D9',
      textDim: '#7C3AED',
      isLight: true,
    },
  },
  {
    id: 'holiday_fourth_of_july',
    name: 'Fourth of July',
    subtitle: 'Star-spangled navy, sparkler crimson & liberty gold',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'fourth_of_july',
    holidayDateHint: 'Jul 4',
    displayFont: '"Oswald", system-ui, sans-serif',
    sansFont: '"Barlow", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Oswald:wght@500;600;700&family=Barlow:wght@400;500;600;700',
    palette: {
      bg: '#0B132B',
      surface: '#142042',
      surfaceAlt: '#0F1936',
      surfaceElevated: '#1D2D5C',
      border: '#2E437A',
      accent: '#EF4444',
      accentHover: '#F87171',
      accentFg: '#FFFFFF',
      accentSoftText: '#FDE68A',
      textStrong: '#FFFFFF',
      text: '#EDF2FF',
      textSecondary: '#C7D6F5',
      textMuted: '#90A6D4',
      textDim: '#6278A8',
    },
  },
  {
    id: 'holiday_halloween',
    name: 'Halloween',
    subtitle: 'Witching-hour violet, jack-o-lantern ember & eerie bone',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'halloween',
    holidayDateHint: 'Oct 31',
    displayFont: '"Creepster", Georgia, serif',
    sansFont: '"Space Grotesk", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Creepster&family=Space+Grotesk:wght@400;500;600;700',
    palette: {
      bg: '#120B1C',
      surface: '#1E132E',
      surfaceAlt: '#170E24',
      surfaceElevated: '#2B1B42',
      border: '#442A66',
      accent: '#F97316',
      accentHover: '#FB923C',
      accentFg: '#140902',
      accentSoftText: '#FED7AA',
      textStrong: '#FAF5FF',
      text: '#EDE4FA',
      textSecondary: '#D2C0EB',
      textMuted: '#A58DC7',
      textDim: '#786099',
    },
  },
  {
    id: 'holiday_thanksgiving',
    name: 'Thanksgiving',
    subtitle: 'Autumn hearth, spiced mahogany & harvest amber',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'thanksgiving',
    holidayDateHint: '4th Thu Nov',
    displayFont: '"Merriweather", Georgia, serif',
    sansFont: '"Lato", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Merriweather:wght@700&family=Lato:wght@400;700',
    palette: {
      bg: '#1B110B',
      surface: '#291B12',
      surfaceAlt: '#22150D',
      surfaceElevated: '#382519',
      border: '#573B28',
      accent: '#EA580C',
      accentHover: '#F97316',
      accentFg: '#FFFBEB',
      accentSoftText: '#FDE68A',
      textStrong: '#FFFBEB',
      text: '#F7EAD9',
      textSecondary: '#DFC7AE',
      textMuted: '#B8987A',
      textDim: '#876B52',
    },
  },
  {
    id: 'holiday_christmas',
    name: 'Christmas',
    subtitle: 'Evergreen pine, holly crimson & warm candlelight gold',
    group: 'holiday',
    requiredAchievements: 0,
    holidayId: 'christmas',
    holidayDateHint: 'Dec 25',
    displayFont: '"Mountains of Christmas", Georgia, serif',
    sansFont: '"Nunito", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Mountains+of+Christmas:wght@700&family=Nunito:wght@400;600;700',
    palette: {
      bg: '#091A12',
      surface: '#11291D',
      surfaceAlt: '#0D2117',
      surfaceElevated: '#1A3B2B',
      border: '#2B5942',
      accent: '#DC2626',
      accentHover: '#EF4444',
      accentFg: '#FFFFFF',
      accentSoftText: '#FDE68A',
      textStrong: '#FEFCE8',
      text: '#ECFDF5',
      textSecondary: '#C5E8D5',
      textMuted: '#8AB89F',
      textDim: '#5B8770',
    },
  },

  // ==================== 31 UNLOCKABLE THEMES (EXACT ORDER & THRESHOLDS) ====================
  // 1..13: Districts 1 through 13
  {
    id: 'district_1',
    name: 'District 1',
    subtitle: 'Luxury — Obsidian velvet, pearl shimmer & rose-champagne gold',
    group: 'districts',
    requiredAchievements: 1,
    displayFont: '"Playfair Display", Georgia, serif',
    sansFont: '"Montserrat", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Playfair+Display:wght@600;700&family=Montserrat:wght@400;500;600;700',
    palette: {
      bg: '#161118',
      surface: '#221A26',
      surfaceAlt: '#1B141E',
      surfaceElevated: '#2E2333',
      border: '#47364F',
      accent: '#E8B4B8',
      accentHover: '#F5CED1',
      accentFg: '#161118',
      accentSoftText: '#FDE68A',
      textStrong: '#FFFDFD',
      text: '#F5EDF2',
      textSecondary: '#D8C7D3',
      textMuted: '#A891A2',
      textDim: '#7A6575',
    },
  },
  {
    id: 'district_2',
    name: 'District 2',
    subtitle: 'Masonry — Quarried granite, Peacekeeper steel & bronze',
    group: 'districts',
    requiredAchievements: 2,
    displayFont: '"Oswald", system-ui, sans-serif',
    sansFont: '"Barlow", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Oswald:wght@500;600;700&family=Barlow:wght@400;500;600;700',
    palette: {
      bg: '#141517',
      surface: '#1F2124',
      surfaceAlt: '#191B1E',
      surfaceElevated: '#2A2D32',
      border: '#3E424A',
      accent: '#CD9B5A',
      accentHover: '#DFB173',
      accentFg: '#141517',
      accentSoftText: '#F3D6A8',
      textStrong: '#F9FAFB',
      text: '#E5E7EB',
      textSecondary: '#C4C8D0',
      textMuted: '#9197A3',
      textDim: '#676C76',
    },
  },
  {
    id: 'district_3',
    name: 'District 3',
    subtitle: 'Technology — Circuit charcoal, electric cyan & phosphor telemetry',
    group: 'districts',
    requiredAchievements: 3,
    displayFont: '"Share Tech Mono", monospace',
    sansFont: '"Exo 2", system-ui, sans-serif',
    monoFont: '"Share Tech Mono", monospace',
    googleFontsQuery: 'family=Share+Tech+Mono&family=Exo+2:wght@400;500;600;700',
    palette: {
      bg: '#091118',
      surface: '#101C26',
      surfaceAlt: '#0C161F',
      surfaceElevated: '#162736',
      border: '#203B52',
      accent: '#22D3EE',
      accentHover: '#67E8F9',
      accentFg: '#06151C',
      accentSoftText: '#A5F3FC',
      textStrong: '#F0FDFF',
      text: '#DDF6FA',
      textSecondary: '#A8DAE6',
      textMuted: '#6FA9BA',
      textDim: '#477787',
    },
  },
  {
    id: 'district_4',
    name: 'District 4',
    subtitle: 'Fishing — Abyssal tide navy, seafoam turquoise & sunlit sand',
    group: 'districts',
    requiredAchievements: 4,
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"Raleway", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Raleway:wght@400;500;600;700',
    palette: {
      bg: '#081821',
      surface: '#0F2533',
      surfaceAlt: '#0B1E29',
      surfaceElevated: '#163547',
      border: '#234E66',
      accent: '#2DD4BF',
      accentHover: '#5EEAD4',
      accentFg: '#052020',
      accentSoftText: '#CCFBF1',
      textStrong: '#F0FDFA',
      text: '#D9F4F2',
      textSecondary: '#A8D8D8',
      textMuted: '#73AEB3',
      textDim: '#4A7F87',
    },
  },
  {
    id: 'district_5',
    name: 'District 5',
    subtitle: 'Power — Hydro-dam obsidian, high-voltage gold & copper coil',
    group: 'districts',
    requiredAchievements: 5,
    displayFont: '"Chakra Petch", system-ui, sans-serif',
    sansFont: '"IBM Plex Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Chakra+Petch:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600;700',
    palette: {
      bg: '#111116',
      surface: '#1A1B24',
      surfaceAlt: '#15161E',
      surfaceElevated: '#252736',
      border: '#3A3E54',
      accent: '#FACC15',
      accentHover: '#FDE047',
      accentFg: '#141204',
      accentSoftText: '#FEF08A',
      textStrong: '#FFFDF0',
      text: '#ECEEF5',
      textSecondary: '#C8CDDC',
      textMuted: '#9299B0',
      textDim: '#646B82',
    },
  },
  {
    id: 'district_6',
    name: 'District 6',
    subtitle: 'Transportation — Rail-yard iron, transit cobalt & signal ochre',
    group: 'districts',
    requiredAchievements: 6,
    displayFont: '"Archivo Black", system-ui, sans-serif',
    sansFont: '"Work Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Archivo+Black&family=Work+Sans:wght@400;500;600;700',
    palette: {
      bg: '#10141C',
      surface: '#181E2B',
      surfaceAlt: '#141924',
      surfaceElevated: '#232C3F',
      border: '#36435E',
      accent: '#F59E0B',
      accentHover: '#FBBF24',
      accentFg: '#140F02',
      accentSoftText: '#FDE68A',
      textStrong: '#F8FAFC',
      text: '#E4EAF2',
      textSecondary: '#BCC8DB',
      textMuted: '#8999B5',
      textDim: '#5D6C87',
    },
  },
  {
    id: 'district_7',
    name: 'District 7',
    subtitle: 'Lumber — Deep cedar bark, evergreen pine & warm amber resin',
    group: 'districts',
    requiredAchievements: 7,
    displayFont: '"Bitter", Georgia, serif',
    sansFont: '"Source Sans 3", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Bitter:wght@600;700&family=Source+Sans+3:wght@400;600;700',
    palette: {
      bg: '#14120D',
      surface: '#211D15',
      surfaceAlt: '#1A1711',
      surfaceElevated: '#2E281D',
      border: '#473E2D',
      accent: '#84CC16',
      accentHover: '#A3E635',
      accentFg: '#121A04',
      accentSoftText: '#D9F99D',
      textStrong: '#FAFAF5',
      text: '#ECE9DF',
      textSecondary: '#CFC9B8',
      textMuted: '#9E9682',
      textDim: '#736C5B',
    },
  },
  {
    id: 'district_8',
    name: 'District 8',
    subtitle: 'Textiles — Indigo dye vat, crimson loom thread & woven cream',
    group: 'districts',
    requiredAchievements: 8,
    displayFont: '"Cormorant Garamond", Georgia, serif',
    sansFont: '"Mulish", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Cormorant+Garamond:wght@600;700&family=Mulish:wght@400;600;700',
    palette: {
      bg: '#131121',
      surface: '#1D1A33',
      surfaceAlt: '#171529',
      surfaceElevated: '#292547',
      border: '#3E3869',
      accent: '#F43F5E',
      accentHover: '#FB7185',
      accentFg: '#FFFFFF',
      accentSoftText: '#FECDD3',
      textStrong: '#FAF8FF',
      text: '#E9E5F7',
      textSecondary: '#C8C1E3',
      textMuted: '#978EC0',
      textDim: '#6B6294',
    },
  },
  {
    id: 'district_9',
    name: 'District 9',
    subtitle: 'Grain — Twilight prairie, golden wheat sheaf & harvest bronze',
    group: 'districts',
    requiredAchievements: 9,
    displayFont: '"Lora", Georgia, serif',
    sansFont: '"Nunito Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Lora:wght@600;700&family=Nunito+Sans:wght@400;600;700',
    palette: {
      bg: '#18140E',
      surface: '#261F15',
      surfaceAlt: '#1F1911',
      surfaceElevated: '#362C1E',
      border: '#52432D',
      accent: '#EAB308',
      accentHover: '#FACC15',
      accentFg: '#1A1303',
      accentSoftText: '#FEF08A',
      textStrong: '#FFFDF5',
      text: '#F5EEDB',
      textSecondary: '#D9CEB2',
      textMuted: '#AB9D7E',
      textDim: '#7A6E56',
    },
  },
  {
    id: 'district_10',
    name: 'District 10',
    subtitle: 'Livestock — Burnished saddle leather, rust terracotta & prairie bone',
    group: 'districts',
    requiredAchievements: 10,
    displayFont: '"Rye", Georgia, serif',
    sansFont: '"Karla", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Rye&family=Karla:wght@400;600;700',
    palette: {
      bg: '#1A100C',
      surface: '#291913',
      surfaceAlt: '#21140F',
      surfaceElevated: '#3B241B',
      border: '#593729',
      accent: '#D97706',
      accentHover: '#F59E0B',
      accentFg: '#1A0E03',
      accentSoftText: '#FDE68A',
      textStrong: '#FFF8F2',
      text: '#F5E5DA',
      textSecondary: '#D9BFB0',
      textMuted: '#AD8D7C',
      textDim: '#7D6052',
    },
  },
  {
    id: 'district_11',
    name: 'District 11',
    subtitle: 'Agriculture — Orchard twilight, lush sage & sunlit pollen gold',
    group: 'districts',
    requiredAchievements: 11,
    displayFont: '"Libre Baskerville", Georgia, serif',
    sansFont: '"DM Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Libre+Baskerville:wght@700&family=DM+Sans:wght@400;500;700',
    palette: {
      bg: '#0E1712',
      surface: '#17241D',
      surfaceAlt: '#121D17',
      surfaceElevated: '#213329',
      border: '#324D3E',
      accent: '#10B981',
      accentHover: '#34D399',
      accentFg: '#041F15',
      accentSoftText: '#FDE68A',
      textStrong: '#F5FFF9',
      text: '#E0F2E8',
      textSecondary: '#BAD9C8',
      textMuted: '#86AD98',
      textDim: '#5B7F6B',
    },
  },
  {
    id: 'district_12',
    name: 'District 12',
    subtitle: 'Mining — Seam coal soot, hearth ember & mockingjay brass',
    group: 'districts',
    requiredAchievements: 12,
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"IBM Plex Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=IBM+Plex+Sans:wght@400;500;600;700',
    palette: {
      bg: '#101012',
      surface: '#1A1A1E',
      surfaceAlt: '#151518',
      surfaceElevated: '#26262C',
      border: '#3B3B44',
      accent: '#F97316',
      accentHover: '#FB923C',
      accentFg: '#140802',
      accentSoftText: '#FED7AA',
      textStrong: '#FAFAFA',
      text: '#E5E5E7',
      textSecondary: '#C4C4CC',
      textMuted: '#92929E',
      textDim: '#676773',
    },
  },
  {
    id: 'district_13',
    name: 'District 13',
    subtitle: 'Bunker Command — Subterranean slate, olive drab & Geiger amber',
    group: 'districts',
    requiredAchievements: 13,
    displayFont: '"Stardos Stencil", Georgia, serif',
    sansFont: '"Roboto", system-ui, sans-serif',
    monoFont: '"IBM Plex Mono", monospace',
    googleFontsQuery: 'family=Stardos+Stencil:wght@700&family=Roboto:wght@400;500;700&family=IBM+Plex+Mono:wght@400;600',
    palette: {
      bg: '#111411',
      surface: '#1A1F1A',
      surfaceAlt: '#151A15',
      surfaceElevated: '#252C25',
      border: '#3A453A',
      accent: '#A3E635',
      accentHover: '#BEF264',
      accentFg: '#0E1703',
      accentSoftText: '#ECFCCB',
      textStrong: '#F5F7F5',
      text: '#E1E6E1',
      textSecondary: '#BDC7BD',
      textMuted: '#8B998B',
      textDim: '#606E60',
    },
  },

  // 14..19: Capitol, Gamemakers, & Panem Books
  {
    id: 'the_capitol',
    name: 'The Capitol',
    subtitle: 'Imperial amethyst, decadent gold filigree & chandelier brilliance',
    group: 'panem_books',
    requiredAchievements: 15,
    displayFont: '"Cinzel Decorative", Georgia, serif',
    sansFont: '"Montserrat", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Cinzel+Decorative:wght@700&family=Montserrat:wght@400;500;600;700',
    palette: {
      bg: '#160B21',
      surface: '#231336',
      surfaceAlt: '#1C0F2B',
      surfaceElevated: '#311B4A',
      border: '#4D2B73',
      accent: '#F4C430',
      accentHover: '#FFE066',
      accentFg: '#160B21',
      accentSoftText: '#F5D0FE',
      textStrong: '#FDF8FF',
      text: '#F2E7FA',
      textSecondary: '#D8C2EB',
      textMuted: '#AC8CC9',
      textDim: '#7E5E9C',
    },
  },
  {
    id: 'the_gamemakers',
    name: 'The Gamemakers',
    subtitle: 'Control-room obsidian, holographic crimson & precision telemetry',
    group: 'panem_books',
    requiredAchievements: 20,
    displayFont: '"Rajdhani", system-ui, sans-serif',
    sansFont: '"Titillium Web", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Rajdhani:wght@600;700&family=Titillium+Web:wght@400;600;700',
    palette: {
      bg: '#0E0B0E',
      surface: '#191319',
      surfaceAlt: '#140F14',
      surfaceElevated: '#261D26',
      border: '#422F42',
      accent: '#EF4444',
      accentHover: '#F87171',
      accentFg: '#FFFFFF',
      accentSoftText: '#FDE68A',
      textStrong: '#FFF5F5',
      text: '#F0E4E8',
      textSecondary: '#D1BDC4',
      textMuted: '#A18891',
      textDim: '#755E66',
    },
  },
  {
    id: 'catching_fire',
    name: 'Catching Fire',
    subtitle: 'Quarter Quell cinder, blazing ember gold & phoenix crimson',
    group: 'panem_books',
    requiredAchievements: 25,
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"Outfit", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Outfit:wght@400;500;600;700',
    palette: {
      bg: '#170B08',
      surface: '#26120D',
      surfaceAlt: '#1E0E0A',
      surfaceElevated: '#361A12',
      border: '#592B1D',
      accent: '#FF6B1A',
      accentHover: '#FF8A47',
      accentFg: '#170802',
      accentSoftText: '#FDE68A',
      textStrong: '#FFF7ED',
      text: '#FAE8DC',
      textSecondary: '#E3C3B0',
      textMuted: '#B89079',
      textDim: '#87634F',
    },
  },
  {
    id: 'mockingjay',
    name: 'Mockingjay',
    subtitle: 'Rebellion smoke, sovereign gold wings & star-crossed flame',
    group: 'panem_books',
    requiredAchievements: 30,
    displayFont: '"Bebas Neue", system-ui, sans-serif',
    sansFont: '"Inter", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Bebas+Neue&family=Inter:wght@400;500;600;700',
    palette: {
      bg: '#0C1219',
      surface: '#141E29',
      surfaceAlt: '#101821',
      surfaceElevated: '#1E2C3D',
      border: '#30445C',
      accent: '#F59E0B',
      accentHover: '#FBBF24',
      accentFg: '#0C1219',
      accentSoftText: '#FEF3C7',
      textStrong: '#F8FAFC',
      text: '#E6EEF5',
      textSecondary: '#C2D1E0',
      textMuted: '#8FA3B8',
      textDim: '#5E7287',
    },
  },
  {
    id: 'ballad_songbirds_snakes',
    name: 'The Ballad of Songbirds and Snakes',
    subtitle: 'Academy emerald-black, gilded serpent brass & rose-thorn ink',
    group: 'panem_books',
    requiredAchievements: 35,
    displayFont: '"Cormorant Garamond", Georgia, serif',
    sansFont: '"Crimson Pro", Georgia, serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Cormorant+Garamond:wght@600;700&family=Crimson+Pro:wght@400;500;600;700',
    palette: {
      bg: '#0A1410',
      surface: '#12211B',
      surfaceAlt: '#0E1A15',
      surfaceElevated: '#1A3027',
      border: '#2C4D40',
      accent: '#C9A227',
      accentHover: '#DFBA44',
      accentFg: '#0A1410',
      accentSoftText: '#F5E199',
      textStrong: '#F7FAF7',
      text: '#E3EDE7',
      textSecondary: '#BED1C6',
      textMuted: '#89A696',
      textDim: '#5C7868',
    },
  },
  {
    id: 'sunrise_on_the_reaping',
    name: 'Sunrise on the Reaping',
    subtitle: '50th Quarter Quell dawn indigo, coral horizon & sunrise gold',
    group: 'panem_books',
    requiredAchievements: 40,
    displayFont: '"Fraunces", Georgia, serif',
    sansFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Fraunces:wght@600;700',
    palette: {
      bg: '#160E21',
      surface: '#241736',
      surfaceAlt: '#1D122B',
      surfaceElevated: '#33214A',
      border: '#523473',
      accent: '#FB923C',
      accentHover: '#FDBA74',
      accentFg: '#1A0B02',
      accentSoftText: '#FEF08A',
      textStrong: '#FFF9F5',
      text: '#F7EBF5',
      textSecondary: '#DEC7E0',
      textMuted: '#B393BA',
      textDim: '#82648A',
    },
  },

  // ==================== 13 ARENA BIOME THEMES (UNLOCK BY COMPLETING A GAME IN THAT BIOME) ====================
  {
    id: 'classic_arena',
    name: 'Classic Arena',
    subtitle: 'Temperate pine woodland, meadow moss & sunlit cornucopia gold',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'classic',
    displayFont: '"Merriweather", Georgia, serif',
    sansFont: '"Source Sans 3", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Merriweather:wght@700&family=Source+Sans+3:wght@400;600;700',
    palette: {
      bg: '#0E1712',
      surface: '#16241C',
      surfaceAlt: '#121D17',
      surfaceElevated: '#203328',
      border: '#314D3D',
      accent: '#D4AF37',
      accentHover: '#E5C158',
      accentFg: '#0E1712',
      accentSoftText: '#FEF08A',
      textStrong: '#F6FCF8',
      text: '#E4F0E9',
      textSecondary: '#BFD4C7',
      textMuted: '#8CA897',
      textDim: '#5E7A69',
    },
  },
  {
    id: 'desert_arena',
    name: 'Desert Arena',
    subtitle: 'Scorched sandstone canyon, molten ochre & oasis turquoise',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'desert',
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"Outfit", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Outfit:wght@400;500;600;700',
    palette: {
      bg: '#1C130C',
      surface: '#2B1D13',
      surfaceAlt: '#23170F',
      surfaceElevated: '#3D2A1C',
      border: '#5E402A',
      accent: '#F59E0B',
      accentHover: '#FBBF24',
      accentFg: '#1C1004',
      accentSoftText: '#99F6E4',
      textStrong: '#FFFBEB',
      text: '#F7EBD9',
      textSecondary: '#DEC8AF',
      textMuted: '#B39678',
      textDim: '#82674E',
    },
  },
  {
    id: 'tundra_arena',
    name: 'Tundra Arena',
    subtitle: 'Subzero glacier night, frosted sky crystal & aurora ice',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'tundra',
    displayFont: '"Montserrat", system-ui, sans-serif',
    sansFont: '"Nunito", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Montserrat:wght@600;700&family=Nunito:wght@400;600;700',
    palette: {
      bg: '#0A131E',
      surface: '#111F2E',
      surfaceAlt: '#0D1926',
      surfaceElevated: '#182C42',
      border: '#264566',
      accent: '#38BDF8',
      accentHover: '#7DD3FC',
      accentFg: '#051524',
      accentSoftText: '#E0F2FE',
      textStrong: '#F8FDFF',
      text: '#E3F2FA',
      textSecondary: '#B8D8EB',
      textMuted: '#7FAAC7',
      textDim: '#527B96',
    },
  },
  {
    id: 'jungle_arena',
    name: 'Jungle Arena',
    subtitle: 'Emerald rainforest shadow, bioluminescent canopy & wild orchid',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'jungle',
    displayFont: '"Abril Fatface", Georgia, serif',
    sansFont: '"DM Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Abril+Fatface&family=DM+Sans:wght@400;500;700',
    palette: {
      bg: '#091711',
      surface: '#10261D',
      surfaceAlt: '#0C1E16',
      surfaceElevated: '#18382A',
      border: '#255440',
      accent: '#A3E635',
      accentHover: '#BEF264',
      accentFg: '#081705',
      accentSoftText: '#ECFCCB',
      textStrong: '#F5FFF8',
      text: '#DEF5E6',
      textSecondary: '#B3DEC4',
      textMuted: '#7BB092',
      textDim: '#4E7F65',
    },
  },
  {
    id: 'ruins_arena',
    name: 'Ruins Arena',
    subtitle: 'Shattered concrete dusk, hazard caution amber & fractured steel',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'ruins',
    displayFont: '"Oswald", system-ui, sans-serif',
    sansFont: '"Space Grotesk", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Oswald:wght@500;600;700&family=Space+Grotesk:wght@400;500;600;700',
    palette: {
      bg: '#131418',
      surface: '#1C1E24',
      surfaceAlt: '#17191E',
      surfaceElevated: '#272A33',
      border: '#3C404D',
      accent: '#F59E0B',
      accentHover: '#FBBF24',
      accentFg: '#131418',
      accentSoftText: '#FDE68A',
      textStrong: '#F9FAFB',
      text: '#E4E6EB',
      textSecondary: '#C2C6D1',
      textMuted: '#8F95A6',
      textDim: '#626878',
    },
  },
  {
    id: 'volcano_arena',
    name: 'Volcanic Caldera',
    subtitle: 'Obsidian basalt crust, molten magma orange & sulfurous cinder',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'volcano',
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"Space Grotesk", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Space+Grotesk:wght@400;500;600;700',
    palette: {
      bg: '#140B09',
      surface: '#21120E',
      surfaceAlt: '#1A0E0B',
      surfaceElevated: '#301A14',
      border: '#52291E',
      accent: '#FF5A1F',
      accentHover: '#FF7D4D',
      accentFg: '#140804',
      accentSoftText: '#FDE047',
      textStrong: '#FFF7ED',
      text: '#F7E7DF',
      textSecondary: '#DFC1B4',
      textMuted: '#B38D7D',
      textDim: '#7D5C4F',
    },
  },
  {
    id: 'archipelago_arena',
    name: 'Clockwork Archipelago',
    subtitle: 'Abyssal coral lagoon, burnished clockwork brass & sunlit seafoam',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'archipelago',
    displayFont: '"Playfair Display", Georgia, serif',
    sansFont: '"Raleway", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Playfair+Display:wght@600;700&family=Raleway:wght@400;500;600;700',
    palette: {
      bg: '#07171E',
      surface: '#0E242E',
      surfaceAlt: '#0A1C24',
      surfaceElevated: '#153442',
      border: '#224F63',
      accent: '#14B8A6',
      accentHover: '#2DD4BF',
      accentFg: '#041C1B',
      accentSoftText: '#FDE68A',
      textStrong: '#F0FDFA',
      text: '#DBF5F2',
      textSecondary: '#A8D8D6',
      textMuted: '#73AEB0',
      textDim: '#4A7F85',
    },
  },
  {
    id: 'bayou_arena',
    name: 'Flooded Bayou',
    subtitle: 'Moonlit cypress mire, willow-wisp chartreuse & Spanish moss shadow',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'bayou',
    displayFont: '"Merriweather", Georgia, serif',
    sansFont: '"DM Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Merriweather:wght@700&family=DM+Sans:wght@400;500;700',
    palette: {
      bg: '#0B1410',
      surface: '#13211B',
      surfaceAlt: '#0F1A15',
      surfaceElevated: '#1C3027',
      border: '#2D4A3D',
      accent: '#84CC16',
      accentHover: '#A3E635',
      accentFg: '#0A1704',
      accentSoftText: '#BEF264',
      textStrong: '#F5FDF5',
      text: '#DFEBE1',
      textSecondary: '#B5CCB9',
      textMuted: '#82A188',
      textDim: '#56735C',
    },
  },
  {
    id: 'cavern_arena',
    name: 'Bioluminescent Caverns',
    subtitle: 'Subterranean slate indigo, glowing crystal cyan & fungal amethyst',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'cavern',
    displayFont: '"Rajdhani", system-ui, sans-serif',
    sansFont: '"Outfit", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Rajdhani:wght@600;700&family=Outfit:wght@400;500;600;700',
    palette: {
      bg: '#090D1C',
      surface: '#111830',
      surfaceAlt: '#0D1326',
      surfaceElevated: '#1A2447',
      border: '#2B3A6E',
      accent: '#22D3EE',
      accentHover: '#67E8F9',
      accentFg: '#061521',
      accentSoftText: '#E879F9',
      textStrong: '#F2FAFF',
      text: '#DFEAF7',
      textSecondary: '#B5C8E3',
      textMuted: '#7E98BF',
      textDim: '#51698F',
    },
  },
  {
    id: 'alpine_arena',
    name: 'High-Altitude Alpine',
    subtitle: 'Thin-air granite ridge, glacier cobalt & crisp summit alpenglow',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'alpine',
    displayFont: '"Montserrat", system-ui, sans-serif',
    sansFont: '"Source Sans 3", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Montserrat:wght@600;700&family=Source+Sans+3:wght@400;600;700',
    palette: {
      bg: '#0E141D',
      surface: '#172130',
      surfaceAlt: '#121A26',
      surfaceElevated: '#223147',
      border: '#354B6B',
      accent: '#60A5FA',
      accentHover: '#93C5FD',
      accentFg: '#071324',
      accentSoftText: '#FDE68A',
      textStrong: '#F8FBFF',
      text: '#E4EDF7',
      textSecondary: '#C0D1E6',
      textMuted: '#8CA3BF',
      textDim: '#5C738F',
    },
  },
  {
    id: 'biodome_arena',
    name: 'Sunken Glass Biodome',
    subtitle: 'Pressurized seafloor glass, hydroponic emerald & control-grid cyan',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'biodome',
    displayFont: '"Chakra Petch", system-ui, sans-serif',
    sansFont: '"IBM Plex Sans", system-ui, sans-serif',
    monoFont: '"Share Tech Mono", monospace',
    googleFontsQuery: 'family=Chakra+Petch:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=Share+Tech+Mono',
    palette: {
      bg: '#07131A',
      surface: '#0E202B',
      surfaceAlt: '#0A1922',
      surfaceElevated: '#152F3F',
      border: '#224C63',
      accent: '#34D399',
      accentHover: '#6EE7B7',
      accentFg: '#041C14',
      accentSoftText: '#67E8F9',
      textStrong: '#F2FFFA',
      text: '#DCF2EE',
      textSecondary: '#B0D6D4',
      textMuted: '#78A8AA',
      textDim: '#4B787D',
    },
  },
  {
    id: 'moor_arena',
    name: 'Haunted Autumn Moor',
    subtitle: 'Windswept heather fog, phantom amethyst & rusted copper moon',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'moor',
    displayFont: '"Cormorant Garamond", Georgia, serif',
    sansFont: '"Lato", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Cormorant+Garamond:wght@600;700&family=Lato:wght@400;700',
    palette: {
      bg: '#131018',
      surface: '#1F1A26',
      surfaceAlt: '#191520',
      surfaceElevated: '#2D2638',
      border: '#473D57',
      accent: '#C084FC',
      accentHover: '#D8B4FE',
      accentFg: '#150B21',
      accentSoftText: '#FDBA74',
      textStrong: '#FAF5FF',
      text: '#ECE4F5',
      textSecondary: '#CDC0DB',
      textMuted: '#9B8CAD',
      textDim: '#6B5D7D',
    },
  },
  {
    id: 'savanna_arena',
    name: 'Scorched Savanna',
    subtitle: 'Acacia dusk umber, wildfire terracotta & golden Serengeti grass',
    group: 'arenas',
    requiredAchievements: 0,
    requiredCompletedBiome: 'savanna',
    displayFont: '"Oswald", system-ui, sans-serif',
    sansFont: '"Barlow", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Oswald:wght@500;600;700&family=Barlow:wght@400;500;600;700',
    palette: {
      bg: '#1A120A',
      surface: '#291C10',
      surfaceAlt: '#21160D',
      surfaceElevated: '#3B2817',
      border: '#5C3E24',
      accent: '#EA580C',
      accentHover: '#F97316',
      accentFg: '#FFF8F0',
      accentSoftText: '#FDE047',
      textStrong: '#FFFBF2',
      text: '#F5E9D6',
      textSecondary: '#DEC7A8',
      textMuted: '#B39674',
      textDim: '#82694D',
    },
  },

  // 25..28: The 4 Seasons (Unlocked by default)
  {
    id: 'season_spring',
    name: 'Spring',
    subtitle: 'Sunlit meadow cream, blooming cherry petal & botanical emerald',
    group: 'seasons',
    requiredAchievements: 0,
    displayFont: '"Fraunces", Georgia, serif',
    sansFont: '"Quicksand", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Fraunces:wght@600;700&family=Quicksand:wght@500;600;700',
    palette: {
      bg: '#F4FAF5',
      surface: '#FFFFFF',
      surfaceAlt: '#EBF5ED',
      surfaceElevated: '#E1F0E4',
      border: '#C6DFCB',
      accent: '#059669',
      accentHover: '#047857',
      accentFg: '#FFFFFF',
      accentSoftText: '#065F46',
      textStrong: '#0F291E',
      text: '#1B3B2D',
      textSecondary: '#2F5745',
      textMuted: '#4A7562',
      textDim: '#688F7D',
      isLight: true,
    },
  },
  {
    id: 'season_summer',
    name: 'Summer',
    subtitle: 'Sun-drenched Mediterranean cobalt, warm golden sun & coral sky',
    group: 'seasons',
    requiredAchievements: 0,
    displayFont: '"Fredoka", system-ui, sans-serif',
    sansFont: '"Nunito", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700',
    palette: {
      bg: '#091B2C',
      surface: '#102942',
      surfaceAlt: '#0C2136',
      surfaceElevated: '#173A5C',
      border: '#255582',
      accent: '#FBBF24',
      accentHover: '#FCD34D',
      accentFg: '#141002',
      accentSoftText: '#FEF08A',
      textStrong: '#FFFDF5',
      text: '#E8F4FC',
      textSecondary: '#C2DDF0',
      textMuted: '#88B4D4',
      textDim: '#5B87A8',
    },
  },
  {
    id: 'season_fall',
    name: 'Fall',
    subtitle: 'Crisp October dusk, crimson maple leaf & spiced golden cider',
    group: 'seasons',
    requiredAchievements: 0,
    displayFont: '"Playfair Display", Georgia, serif',
    sansFont: '"Lato", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Playfair+Display:wght@600;700&family=Lato:wght@400;700',
    palette: {
      bg: '#1A110E',
      surface: '#291A15',
      surfaceAlt: '#211511',
      surfaceElevated: '#3B261E',
      border: '#593A2E',
      accent: '#EA580C',
      accentHover: '#F97316',
      accentFg: '#FFF8F0',
      accentSoftText: '#FDE68A',
      textStrong: '#FFF9F5',
      text: '#F5E7DF',
      textSecondary: '#DBC2B6',
      textMuted: '#B08F80',
      textDim: '#806255',
    },
  },
  {
    id: 'season_winter',
    name: 'Winter',
    subtitle: 'Crisp Nordic midnight, frosted sterling blue & pure snowlight',
    group: 'seasons',
    requiredAchievements: 0,
    displayFont: '"Cinzel", Georgia, serif',
    sansFont: '"Raleway", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Raleway:wght@400;500;600;700',
    palette: {
      bg: '#0B111C',
      surface: '#131D2E',
      surfaceAlt: '#0F1724',
      surfaceElevated: '#1C2B42',
      border: '#2E4363',
      accent: '#93C5FD',
      accentHover: '#BFDBFE',
      accentFg: '#091324',
      accentSoftText: '#E0F2FE',
      textStrong: '#FFFFFF',
      text: '#EBF2FA',
      textSecondary: '#C7D6EB',
      textMuted: '#92A8C7',
      textDim: '#627896',
    },
  },

  // Special & Prestige Style Themes (Minimalist & Dark Minimalist default + 45..90 new styles + 95 8-Bit + 101 Sci-Fi)
  {
    id: 'minimalist',
    name: 'Minimalist',
    subtitle: 'Ultra-clean editorial gallery white, crisp charcoal ink & hairline borders',
    group: 'default',
    requiredAchievements: 0,
    displayFont: '"Inter", system-ui, sans-serif',
    sansFont: '"Inter", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Inter:wght@400;500;600;700',
    palette: {
      bg: '#F8F9FA',
      surface: '#FFFFFF',
      surfaceAlt: '#F1F3F5',
      surfaceElevated: '#E9ECEF',
      border: '#D5DAE0',
      accent: '#111827',
      accentHover: '#374151',
      accentFg: '#FFFFFF',
      accentSoftText: '#1F2937',
      textStrong: '#090D16',
      text: '#1F2937',
      textSecondary: '#374151',
      textMuted: '#4B5563',
      textDim: '#6B7280',
      isLight: true,
    },
  },
  {
    id: 'minimalist_dark',
    name: 'Dark Minimalist',
    subtitle: 'Pure pitch-black canvas, crisp snow-white typography & razor-thin monochrome borders',
    group: 'default',
    requiredAchievements: 0,
    displayFont: '"Inter", system-ui, sans-serif',
    sansFont: '"Inter", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Inter:wght@400;500;600;700',
    palette: {
      bg: '#000000',
      surface: '#0A0A0A',
      surfaceAlt: '#050505',
      surfaceElevated: '#141414',
      border: '#262626',
      accent: '#FFFFFF',
      accentHover: '#E5E5E5',
      accentFg: '#000000',
      accentSoftText: '#F5F5F5',
      textStrong: '#FFFFFF',
      text: '#F5F5F5',
      textSecondary: '#D4D4D4',
      textMuted: '#A3A3A3',
      textDim: '#737373',
    },
  },
  {
    id: 'vaporwave_outrun',
    name: 'Vaporwave / Outrun',
    subtitle: '80s synthwave twilight, hot neon magenta, sunset amber & chrome cyan grid',
    group: 'special',
    requiredAchievements: 45,
    displayFont: '"Audiowide", system-ui, sans-serif',
    sansFont: '"Exo 2", system-ui, sans-serif',
    monoFont: '"Share Tech Mono", monospace',
    googleFontsQuery: 'family=Audiowide&family=Exo+2:wght@400;500;600;700&family=Share+Tech+Mono',
    palette: {
      bg: '#110724',
      surface: '#1B0D38',
      surfaceAlt: '#15092D',
      surfaceElevated: '#28144F',
      border: '#5C258D',
      accent: '#FF2A85',
      accentHover: '#FF5AA2',
      accentFg: '#FFF5FA',
      accentSoftText: '#00F5D4',
      textStrong: '#FFF5FC',
      text: '#F3E3FF',
      textSecondary: '#D8B8FA',
      textMuted: '#A784D6',
      textDim: '#7957A8',
    },
  },
  {
    id: 'illuminated_manuscript',
    name: 'Illuminated Manuscript',
    subtitle: 'Aged medieval vellum parchment, espresso quill ink, crimson wax seal & gold leaf',
    group: 'special',
    requiredAchievements: 50,
    displayFont: '"UnifrakturMaguntia", "Cinzel", Georgia, serif',
    sansFont: '"EB Garamond", Georgia, serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=UnifrakturMaguntia&family=EB+Garamond:wght@400;500;600;700',
    palette: {
      bg: '#F4EBD6',
      surface: '#FBF5E6',
      surfaceAlt: '#ECE0C6',
      surfaceElevated: '#E3D3B1',
      border: '#C4A978',
      accent: '#9B1C1C',
      accentHover: '#B91C1C',
      accentFg: '#FDF6E3',
      accentSoftText: '#854D0E',
      textStrong: '#24170B',
      text: '#362312',
      textSecondary: '#4E351F',
      textMuted: '#6B4E31',
      textDim: '#8A6D4B',
      isLight: true,
    },
  },
  {
    id: 'film_noir',
    name: '1940s Film Noir',
    subtitle: 'High-contrast silver-screen monochrome, smoky shadow & razor-sharp crimson',
    group: 'special',
    requiredAchievements: 55,
    displayFont: '"Limelight", Georgia, serif',
    sansFont: '"Special Elite", "Courier Prime", monospace',
    monoFont: '"Courier Prime", monospace',
    googleFontsQuery: 'family=Limelight&family=Special+Elite&family=Courier+Prime:wght@400;700',
    palette: {
      bg: '#09090A',
      surface: '#141416',
      surfaceAlt: '#0F0F11',
      surfaceElevated: '#1F1F23',
      border: '#38383E',
      accent: '#DC2626',
      accentHover: '#EF4444',
      accentFg: '#FAFAFA',
      accentSoftText: '#E5E5E5',
      textStrong: '#FAFAFA',
      text: '#E4E4E7',
      textSecondary: '#C4C4C9',
      textMuted: '#929299',
      textDim: '#63636B',
    },
  },
  {
    id: 'comic_pop_art',
    name: 'Comic Book / Pop Art',
    subtitle: 'Crisp newsprint white, bold ink-black frames, hero yellow & halftone cyan pop',
    group: 'special',
    requiredAchievements: 60,
    displayFont: '"Bangers", system-ui, sans-serif',
    sansFont: '"Comic Neue", "Nunito", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Bangers&family=Comic+Neue:wght@400;700',
    palette: {
      bg: '#FAF6E8',
      surface: '#FFFFFF',
      surfaceAlt: '#F3ECCF',
      surfaceElevated: '#FFF3B0',
      border: '#171717',
      accent: '#E11D48',
      accentHover: '#BE123C',
      accentFg: '#FFFFFF',
      accentSoftText: '#0284C7',
      textStrong: '#0A0A0A',
      text: '#171717',
      textSecondary: '#262626',
      textMuted: '#404040',
      textDim: '#525252',
      isLight: true,
    },
  },
  {
    id: 'steampunk_brass',
    name: 'Steampunk Brass',
    subtitle: 'Burnished mahogany leather, oxidized copper verdigris & polished clockwork brass',
    group: 'special',
    requiredAchievements: 65,
    displayFont: '"Rye", Georgia, serif',
    sansFont: '"Crimson Pro", Georgia, serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Rye&family=Crimson+Pro:wght@400;500;600;700',
    palette: {
      bg: '#160F0B',
      surface: '#231811',
      surfaceAlt: '#1C130E',
      surfaceElevated: '#312217',
      border: '#6B4C2A',
      accent: '#D99B26',
      accentHover: '#EAB308',
      accentFg: '#160F0B',
      accentSoftText: '#5EEAD4',
      textStrong: '#FDF6E7',
      text: '#F1E2C8',
      textSecondary: '#D8C29F',
      textMuted: '#AC926C',
      textDim: '#7E6747',
    },
  },
  {
    id: 'lofi_matcha',
    name: 'Cozy Lo-Fi Matcha',
    subtitle: 'Warm oat milk cream, soothing matcha sage, roasted espresso & terracotta clay',
    group: 'special',
    requiredAchievements: 70,
    displayFont: '"Fraunces", Georgia, serif',
    sansFont: '"Nunito", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Fraunces:wght@500;600;700&family=Nunito:wght@400;600;700',
    palette: {
      bg: '#F4F1EA',
      surface: '#FCFBF7',
      surfaceAlt: '#EAE5D9',
      surfaceElevated: '#E1EAD9',
      border: '#C9C4B4',
      accent: '#4F7748',
      accentHover: '#3F6239',
      accentFg: '#FCFBF7',
      accentSoftText: '#B45309',
      textStrong: '#2A231D',
      text: '#3B322A',
      textSecondary: '#54483D',
      textMuted: '#6E6154',
      textDim: '#8B7D6F',
      isLight: true,
    },
  },
  {
    id: 'matrix_terminal',
    name: 'Matrix CRT Terminal',
    subtitle: 'Pitch-black phosphor CRT screen, glowing emerald code & hacker scanlines',
    group: 'special',
    requiredAchievements: 75,
    displayFont: '"VT323", monospace',
    sansFont: '"Fira Code", monospace',
    monoFont: '"Fira Code", monospace',
    googleFontsQuery: 'family=VT323&family=Fira+Code:wght@400;500;600;700',
    palette: {
      bg: '#020804',
      surface: '#061409',
      surfaceAlt: '#040E06',
      surfaceElevated: '#0B2110',
      border: '#14532D',
      accent: '#22C55E',
      accentHover: '#4ADE80',
      accentFg: '#020804',
      accentSoftText: '#86EFAC',
      textStrong: '#DCFCE7',
      text: '#BBF7D0',
      textSecondary: '#86EFAC',
      textMuted: '#4ADE80',
      textDim: '#228B4E',
    },
  },
  {
    id: 'art_deco_gatsby',
    name: 'Art Deco Gatsby',
    subtitle: '1920s obsidian-and-emerald speakeasy velvet, geometric champagne gold & ivory',
    group: 'special',
    requiredAchievements: 80,
    displayFont: '"Poiret One", Georgia, serif',
    sansFont: '"Josefin Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Poiret+One&family=Josefin+Sans:wght@400;500;600;700',
    palette: {
      bg: '#071412',
      surface: '#0D211D',
      surfaceAlt: '#0A1A17',
      surfaceElevated: '#13302A',
      border: '#8C7038',
      accent: '#E5C158',
      accentHover: '#F3D67B',
      accentFg: '#071412',
      accentSoftText: '#FDE68A',
      textStrong: '#FEFCE8',
      text: '#F5EFE0',
      textSecondary: '#D9CEB8',
      textMuted: '#A89F8A',
      textDim: '#787262',
    },
  },
  {
    id: 'celestial_tarot',
    name: 'Celestial Tarot',
    subtitle: 'Midnight starfield indigo, astral gold leaf, lunar silver & violet nebula mist',
    group: 'special',
    requiredAchievements: 85,
    displayFont: '"Cinzel Decorative", "Cinzel", Georgia, serif',
    sansFont: '"Cormorant Garamond", Georgia, serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Cinzel+Decorative:wght@700&family=Cormorant+Garamond:wght@500;600;700',
    palette: {
      bg: '#09091C',
      surface: '#121230',
      surfaceAlt: '#0D0D25',
      surfaceElevated: '#1C1A45',
      border: '#4A3F7A',
      accent: '#F5C451',
      accentHover: '#FBD475',
      accentFg: '#09091C',
      accentSoftText: '#DDD6FE',
      textStrong: '#FAF8FF',
      text: '#ECE8FA',
      textSecondary: '#CFC8EB',
      textMuted: '#9E96C7',
      textDim: '#706899',
    },
  },
  {
    id: 'architect_blueprint',
    name: "Architect's Blueprint",
    subtitle: 'Prussian drafting blue paper, crisp technical white schematics & cyan callouts',
    group: 'special',
    requiredAchievements: 90,
    displayFont: '"Chakra Petch", system-ui, sans-serif',
    sansFont: '"IBM Plex Mono", monospace',
    monoFont: '"IBM Plex Mono", monospace',
    googleFontsQuery: 'family=Chakra+Petch:wght@600;700&family=IBM+Plex+Mono:wght@400;500;600;700',
    palette: {
      bg: '#0A2458',
      surface: '#0F3070',
      surfaceAlt: '#0C2A63',
      surfaceElevated: '#173E8A',
      border: '#3B6EC9',
      accent: '#38BDF8',
      accentHover: '#7DD3FC',
      accentFg: '#061638',
      accentSoftText: '#F0F9FF',
      textStrong: '#FFFFFF',
      text: '#E6F1FF',
      textSecondary: '#C2DCFF',
      textMuted: '#8DB8F2',
      textDim: '#5E8ED4',
    },
  },
  {
    id: 'retro_8bit',
    name: '8-Bit',
    subtitle: 'Classic CRT arcade midnight, pixel gold & neon cartridge cyan',
    group: 'special',
    requiredAchievements: 95,
    displayFont: '"Press Start 2P", monospace',
    sansFont: '"Silkscreen", monospace',
    monoFont: '"Silkscreen", monospace',
    googleFontsQuery: 'family=Press+Start+2P&family=Silkscreen:wght@400;700',
    pixelMode: true,
    palette: {
      bg: '#09091A',
      surface: '#131333',
      surfaceAlt: '#0E0E26',
      surfaceElevated: '#1E1E4D',
      border: '#3C3C8C',
      accent: '#FFE600',
      accentHover: '#FFF059',
      accentFg: '#09091A',
      accentSoftText: '#5CE1E6',
      textStrong: '#FFFFFF',
      text: '#EAEAF8',
      textSecondary: '#C2C2F0',
      textMuted: '#8F8FD6',
      textDim: '#6767AD',
    },
  },
  {
    id: 'sci_fi',
    name: 'Sci-Fi',
    subtitle: '100% Completion Master Reward — Deep space void, holographic cyan & plasma glow',
    group: 'special',
    requiredAchievements: 101,
    displayFont: '"Orbitron", system-ui, sans-serif',
    sansFont: '"Space Grotesk", system-ui, sans-serif',
    monoFont: '"Share Tech Mono", monospace',
    googleFontsQuery: 'family=Orbitron:wght@600;700;800&family=Space+Grotesk:wght@400;500;600;700&family=Share+Tech+Mono',
    palette: {
      bg: '#050814',
      surface: '#0B1226',
      surfaceAlt: '#080D1C',
      surfaceElevated: '#121E3D',
      border: '#1F3A6E',
      accent: '#00F0FF',
      accentHover: '#5CF7FF',
      accentFg: '#03121A',
      accentSoftText: '#F472B6',
      textStrong: '#F0FDFF',
      text: '#DFF7FF',
      textSecondary: '#A8DDF0',
      textMuted: '#6BA7C4',
      textDim: '#42728F',
    },
  },
  // 8 Transformative Special Milestone Themes
  {
    id: 'win95_desktop',
    name: 'Windows 95 / Retro OS',
    subtitle: 'Classic 1995 teal desktop, beveled 3D silver window frames & royal-navy title bars',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'win95_desktop',
    customUnlockLabel: 'Save 3+ Hall of Fame games or export progress',
    displayFont: '"Silkscreen", "Tahoma", sans-serif',
    sansFont: '"Tahoma", "MS Sans Serif", system-ui, sans-serif',
    monoFont: '"IBM Plex Mono", monospace',
    googleFontsQuery: 'family=Silkscreen:wght@400;700&family=IBM+Plex+Mono:wght@400;600',
    palette: {
      bg: '#008080',
      surface: '#C0C0C0',
      surfaceAlt: '#D4D0C8',
      surfaceElevated: '#DFDFDF',
      border: '#808080',
      accent: '#000080',
      accentHover: '#1034A6',
      accentFg: '#FFFFFF',
      accentSoftText: '#000080',
      textStrong: '#000000',
      text: '#111111',
      textSecondary: '#222222',
      textMuted: '#404040',
      textDim: '#595959',
      isLight: true,
    },
  },
  {
    id: 'stained_glass_cathedral',
    name: 'Stained Glass Cathedral',
    subtitle: 'Obsidian cathedral leadwork framing luminous sapphire, ruby & sunlit amber glass',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'stained_glass_cathedral',
    customUnlockLabel: 'Witness Solo, Dual & No-Victor endings',
    displayFont: '"Cinzel Decorative", "Cinzel", Georgia, serif',
    sansFont: '"Cormorant Garamond", Georgia, serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Cinzel+Decorative:wght@700&family=Cormorant+Garamond:wght@500;600;700',
    palette: {
      bg: '#090710',
      surface: '#141028',
      surfaceAlt: '#100C20',
      surfaceElevated: '#1F1740',
      border: '#4C3375',
      accent: '#F59E0B',
      accentHover: '#FBBF24',
      accentFg: '#090710',
      accentSoftText: '#FDE68A',
      textStrong: '#FFFDF7',
      text: '#F2ECFF',
      textSecondary: '#D8CCFA',
      textMuted: '#A796D4',
      textDim: '#7A6BA3',
    },
  },
  {
    id: 'classified_dossier',
    name: 'Classified Redacted Dossier',
    subtitle: 'Aged manila case folders, typewriter ink, crimson TOP SECRET stamps & redacted bars',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'classified_dossier',
    customUnlockLabel: 'Complete a game in 5 different biomes',
    displayFont: '"Special Elite", "Courier New", monospace',
    sansFont: '"Courier Prime", "Courier New", monospace',
    monoFont: '"Courier Prime", monospace',
    googleFontsQuery: 'family=Special+Elite&family=Courier+Prime:wght@400;700',
    palette: {
      bg: '#E3D7BD',
      surface: '#F4ECDA',
      surfaceAlt: '#EADFC7',
      surfaceElevated: '#DED1B4',
      border: '#7A6B52',
      accent: '#B91C1C',
      accentHover: '#991B1B',
      accentFg: '#FFFBF2',
      accentSoftText: '#991B1B',
      textStrong: '#14110D',
      text: '#1F1A14',
      textSecondary: '#383026',
      textMuted: '#574C3D',
      textDim: '#6E614E',
      isLight: true,
    },
  },
  {
    id: 'frutiger_aero',
    name: 'Frutiger Aero / Liquid Glass',
    subtitle: 'Glossy Y2K sky-aqua frosted glass panels, specular sheen headers & aquatic gel buttons',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'frutiger_aero',
    customUnlockLabel: 'Finish a custom-rules game or 10 total games',
    displayFont: '"Outfit", system-ui, sans-serif',
    sansFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Outfit:wght@600;700&family=Plus+Jakarta+Sans:wght@400;600;700',
    palette: {
      bg: '#D4F1FF',
      surface: '#F2FBFF',
      surfaceAlt: '#E2F6FF',
      surfaceElevated: '#C8EDFF',
      border: '#7CCCEB',
      accent: '#0284C7',
      accentHover: '#0369A1',
      accentFg: '#FFFFFF',
      accentSoftText: '#047857',
      textStrong: '#072A40',
      text: '#0C3B59',
      textSecondary: '#1E5273',
      textMuted: '#34698A',
      textDim: '#5283A3',
      isLight: true,
    },
  },
  {
    id: 'ukiyo_e_woodblock',
    name: 'Japanese Woodblock (Ukiyo-e)',
    subtitle: 'Warm pressed washi rice paper, Prussian indigo ink frames & vermilion hanko seals',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'ukiyo_e_woodblock',
    customUnlockLabel: 'Have a victor win with 0 kills or 5+ kills',
    displayFont: '"Shippori Mincho", Georgia, serif',
    sansFont: '"Noto Serif JP", Georgia, serif',
    monoFont: '"IBM Plex Mono", monospace',
    googleFontsQuery: 'family=Shippori+Mincho:wght@600;700;800&family=Noto+Serif+JP:wght@400;600;700',
    palette: {
      bg: '#F2EAD7',
      surface: '#FAF5E8',
      surfaceAlt: '#EBE0C7',
      surfaceElevated: '#E2D4B5',
      border: '#2B4C7E',
      accent: '#C83E2B',
      accentHover: '#A82F1E',
      accentFg: '#FFFBF2',
      accentSoftText: '#1B365D',
      textStrong: '#13243E',
      text: '#1B3152',
      textSecondary: '#2E486E',
      textMuted: '#4A6385',
      textDim: '#677E9C',
      isLight: true,
    },
  },
  {
    id: 'hand_drawn_sketchbook',
    name: 'Hand-Drawn Sketchbook',
    subtitle: 'Ruled ivory notebook paper, crimson margin line, graphite borders & inked notes',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'hand_drawn_sketchbook',
    customUnlockLabel: 'Finish with 6+ custom tributes or 3+ biomes',
    displayFont: '"Caveat", cursive',
    sansFont: '"Patrick Hand", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Caveat:wght@600;700&family=Patrick+Hand',
    palette: {
      bg: '#FBF8EE',
      surface: '#FFFDF7',
      surfaceAlt: '#F5EFE0',
      surfaceElevated: '#FEF08A',
      border: '#52525B',
      accent: '#2563EB',
      accentHover: '#1D4ED8',
      accentFg: '#FFFFFF',
      accentSoftText: '#B45309',
      textStrong: '#18181B',
      text: '#27272A',
      textSecondary: '#3F3F46',
      textMuted: '#52525B',
      textDim: '#71717A',
      isLight: true,
    },
  },
  {
    id: 'vhs_camcorder',
    name: 'VHS Camcorder / 90s Tape',
    subtitle: 'Magnetic tape charcoal, RGB chromatic headings, CRT scanlines & broadcast REC red',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'vhs_camcorder',
    customUnlockLabel: 'Open Visual Story Recap or see 5+ Final Events',
    displayFont: '"VT323", monospace',
    sansFont: '"Share Tech Mono", monospace',
    monoFont: '"Share Tech Mono", monospace',
    googleFontsQuery: 'family=VT323&family=Share+Tech+Mono',
    palette: {
      bg: '#09090E',
      surface: '#13131C',
      surfaceAlt: '#0E0E16',
      surfaceElevated: '#1D1D2B',
      border: '#3A3A52',
      accent: '#EF4444',
      accentHover: '#F87171',
      accentFg: '#FFFFFF',
      accentSoftText: '#38BDF8',
      textStrong: '#FFFFFF',
      text: '#EAEAF5',
      textSecondary: '#C8C8DC',
      textMuted: '#9898B5',
      textDim: '#6B6B8A',
    },
  },
  {
    id: 'iridescent_foil',
    name: 'Iridescent Holographic Foil',
    subtitle: 'Collector Edition — Velvet obsidian trimmed in shifting prism-foil rainbow sheen',
    group: 'special',
    requiredAchievements: 0,
    customUnlockId: 'iridescent_foil',
    customUnlockLabel: 'Unlock 100+ themes or complete 25 biomes',
    displayFont: '"Syne", system-ui, sans-serif',
    sansFont: '"Outfit", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", monospace',
    googleFontsQuery: 'family=Syne:wght@600;700;800&family=Outfit:wght@400;500;600;700',
    palette: {
      bg: '#090810',
      surface: '#12101D',
      surfaceAlt: '#0D0B16',
      surfaceElevated: '#1C1830',
      border: '#4C3D7A',
      accent: '#C084FC',
      accentHover: '#E879F9',
      accentFg: '#090810',
      accentSoftText: '#67E8F9',
      textStrong: '#FDFBFF',
      text: '#F0EBFA',
      textSecondary: '#D4CBEB',
      textMuted: '#A195C7',
      textDim: '#746899',
    },
  },
];

// Exact ordered theme registry:
// 1. Default-unlocked: Hunger Games, Minimalist, Dark Minimalist, 8 Holidays, 4 Seasons
// 2. All 100 Arena Biome themes (unlocked by completing a game in that biome)
// 3. Achievement-unlocked & Special Milestone themes
export const SITE_THEMES: SiteThemeDefinition[] = [
  ...RAW_BASE_SITE_THEMES.filter((t) => t.group === 'default'),
  ...RAW_BASE_SITE_THEMES.filter((t) => t.group === 'holiday'),
  ...RAW_BASE_SITE_THEMES.filter((t) => t.group === 'seasons'),
  ...RAW_BASE_SITE_THEMES.filter((t) => t.group === 'arenas'),
  ...MEGA_SITE_THEMES,
  ...RAW_BASE_SITE_THEMES.filter((t) => t.group === 'districts'),
  ...RAW_BASE_SITE_THEMES.filter((t) => t.group === 'panem_books'),
  ...RAW_BASE_SITE_THEMES.filter((t) => t.group === 'special'),
];

export const SITE_THEMES_BY_ID: Record<string, SiteThemeDefinition> = Object.fromEntries(
  SITE_THEMES.map((t) => [t.id, t])
);

export function getSiteThemeById(id: string | null | undefined): SiteThemeDefinition {
  if (id && SITE_THEMES_BY_ID[id]) return SITE_THEMES_BY_ID[id];
  return SITE_THEMES[0];
}

export interface ThemeUnlockContext {
  gamesCompleted?: number;
  seenFinalEventsCount?: number;
  seenEndingTypes?: ('solo' | 'dual' | 'none')[];
  savedHallOfFameGamesCount?: number;
  hasPacifistAchievement?: boolean;
}

export function isSiteThemeUnlocked(
  theme: SiteThemeDefinition,
  unlockedAchievementCount: number,
  completedBiomes: ArenaThemeId[] = [],
  explicitUnlockedThemeIds: string[] = [],
  context?: ThemeUnlockContext
): boolean {
  if (explicitUnlockedThemeIds.includes(theme.id)) {
    return true;
  }
  if (theme.customUnlockId) {
    switch (theme.customUnlockId) {
      case 'win95_desktop':
        return (context?.savedHallOfFameGamesCount ?? 0) >= 3;
      case 'stained_glass_cathedral': {
        const endings = new Set(context?.seenEndingTypes ?? []);
        return endings.has('solo') && endings.has('dual') && endings.has('none');
      }
      case 'classified_dossier':
        return completedBiomes.length >= 5;
      case 'frutiger_aero':
        return (context?.gamesCompleted ?? 0) >= 10;
      case 'ukiyo_e_woodblock':
        return Boolean(context?.hasPacifistAchievement);
      case 'hand_drawn_sketchbook':
        return completedBiomes.length >= 3;
      case 'vhs_camcorder':
        return (context?.seenFinalEventsCount ?? 0) >= 5;
      case 'iridescent_foil': {
        if (completedBiomes.length >= 25) return true;
        // Count non-iridescent unlocked themes to avoid recursion
        const otherUnlocked = SITE_THEMES.filter(
          (other) =>
            other.id !== 'iridescent_foil' &&
            isSiteThemeUnlocked(
              other,
              unlockedAchievementCount,
              completedBiomes,
              explicitUnlockedThemeIds,
              context
            )
        ).length;
        return otherUnlocked >= 100;
      }
      default:
        return false;
    }
  }
  if (theme.requiredCompletedBiome) {
    return completedBiomes.includes(theme.requiredCompletedBiome);
  }
  return unlockedAchievementCount >= theme.requiredAchievements;
}

export function loadInitialSiteThemeId(
  unlockedAchievementCount: number,
  now: Date = new Date(),
  completedBiomes: ArenaThemeId[] = [],
  explicitUnlockedThemeIds: string[] = [],
  context?: ThemeUnlockContext
): string {
  const todayKey = getLocalDateKey(now);
  const holidayThemeId = getActiveHolidayThemeIdForDate(now);

  let stored: StoredSiteThemePreference | null = null;
  try {
    const raw = window.localStorage.getItem(SITE_THEME_PREF_KEY);
    if (raw) {
      stored = JSON.parse(raw) as StoredSiteThemePreference;
    }
  } catch {
    stored = null;
  }

  // On a holiday, auto-equip that holiday's theme by default unless the user manually overrode it TODAY
  if (holidayThemeId) {
    if (stored?.overrodeHolidayOnDate === todayKey && stored.themeId) {
      const candidate = getSiteThemeById(stored.themeId);
      if (
        isSiteThemeUnlocked(
          candidate,
          unlockedAchievementCount,
          completedBiomes,
          explicitUnlockedThemeIds,
          context
        )
      ) {
        return candidate.id;
      }
    }
    return holidayThemeId;
  }

  if (stored?.themeId) {
    const candidate = getSiteThemeById(stored.themeId);
    if (
      isSiteThemeUnlocked(
        candidate,
        unlockedAchievementCount,
        completedBiomes,
        explicitUnlockedThemeIds,
        context
      )
    ) {
      return candidate.id;
    }
  }

  return 'hunger_games';
}

export function saveSiteThemePreference(themeId: string, now: Date = new Date()): void {
  const todayKey = getLocalDateKey(now);
  const holidayThemeId = getActiveHolidayThemeIdForDate(now);
  const payload: StoredSiteThemePreference = {
    themeId,
    manualDateKey: todayKey,
    overrodeHolidayOnDate: holidayThemeId ? todayKey : undefined,
  };
  setLocalStorageWithQuotaRecovery(SITE_THEME_PREF_KEY, JSON.stringify(payload));
}

const loadedFontQueries = new Set<string>();

export function ensureThemeFontLoaded(theme: SiteThemeDefinition): void {
  if (typeof document === 'undefined' || !theme.googleFontsQuery) return;
  if (loadedFontQueries.has(theme.googleFontsQuery)) return;
  loadedFontQueries.add(theme.googleFontsQuery);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  const normalizedQuery = theme.googleFontsQuery.startsWith('family=')
    ? theme.googleFontsQuery
    : `family=${theme.googleFontsQuery}`;
  link.href = `https://fonts.googleapis.com/css2?${normalizedQuery}&display=swap`;
  link.dataset.siteThemeFont = theme.id;
  document.head.appendChild(link);
}

export function applySiteThemeToDocument(theme: SiteThemeDefinition): void {
  if (typeof document === 'undefined') return;
  ensureThemeFontLoaded(theme);

  const root = document.documentElement;
  root.setAttribute('data-site-theme', theme.id);
  root.setAttribute('data-site-theme-mode', theme.palette.isLight ? 'light' : 'dark');

  const p = theme.palette;
  root.style.setProperty('--theme-bg', p.bg);
  root.style.setProperty('--theme-surface', p.surface);
  root.style.setProperty('--theme-surface-alt', p.surfaceAlt);
  root.style.setProperty('--theme-surface-elevated', p.surfaceElevated);
  root.style.setProperty('--theme-border', p.border);
  root.style.setProperty('--theme-accent', p.accent);
  root.style.setProperty('--theme-accent-hover', p.accentHover);
  root.style.setProperty('--theme-accent-fg', p.accentFg);
  root.style.setProperty('--theme-accent-soft-text', p.accentSoftText);
  root.style.setProperty('--theme-text-strong', p.textStrong);
  root.style.setProperty('--theme-text', p.text);
  root.style.setProperty('--theme-text-secondary', p.textSecondary);
  root.style.setProperty('--theme-text-muted', p.textMuted);
  root.style.setProperty('--theme-text-dim', p.textDim);

  root.style.setProperty('--font-display', theme.displayFont);
  root.style.setProperty('--font-sans', theme.sansFont);
  root.style.setProperty('--font-mono', theme.monoFont);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', p.bg);
  }
}
