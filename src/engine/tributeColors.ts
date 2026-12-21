// Curated high-contrast unique tribute color system (112+ distinct colors for up to 104+ tributes)

export const FEATURED_TRIBUTE_COLORS: string[] = [
  '#EF4444', // Crimson
  '#F97316', // Ember Orange
  '#F59E0B', // Amber Gold
  '#EAB308', // Sunburst Yellow
  '#84CC16', // Chartreuse
  '#22C55E', // Emerald
  '#10B981', // Jade
  '#14B8A6', // Teal
  '#06B6D4', // Cyan
  '#0EA5E9', // Sky Blue
  '#3B82F6', // Cobalt
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#A855F7', // Amethyst
  '#D946EF', // Fuchsia
  '#EC4899', // Rose Pink
  '#F43F5E', // Coral Red
  '#FB7185', // Salmon Rose
  '#FB923C', // Tangerine
  '#FBBF24', // Honey
  '#A3E635', // Lime
  '#4ADE80', // Mint Green
  '#2DD4BF', // Turquoise
  '#38BDF8', // Glacier Blue
  '#60A5FA', // Cornflower
  '#818CF8', // Periwinkle
  '#C084FC', // Lavender
  '#E879F9', // Orchid
  '#F472B6', // Blossom
  '#FDA4AF', // Blush
  '#FDBA74', // Apricot
  '#FDE047', // Lemon
  '#BEF264', // Pistachio
  '#6EE7B7', // Seafoam
  '#67E8F9', // Aqua
  '#93C5FD', // Powder Blue
];

// Additional 76 distinct curated hues/shades so rosters up to 104 tributes each get a unique color
const EXTENDED_TRIBUTE_COLORS: string[] = [
  '#DC2626', '#EA580C', '#D97706', '#CA8A04', '#65A30D', '#16A34A', '#059669', '#0D9488',
  '#0891B2', '#0284C7', '#2563EB', '#4F46E5', '#7C3AED', '#9333EA', '#C026D3', '#DB2777',
  '#E11D48', '#F87171', '#FCA5A5', '#FED7AA', '#FDE68A', '#D9F99D', '#86EFAC', '#99F6E4',
  '#A5F3FC', '#BAE6FD', '#BFDBFE', '#C7D2FE', '#DDD6FE', '#E9D5FF', '#F5D0FE', '#FBCFE8',
  '#FF6B6B', '#FF8E53', '#FFB703', '#FFD166', '#9EF01A', '#38B000', '#06D6A0', '#00BBF9',
  '#4CC9F0', '#4895EF', '#4361EE', '#7209B7', '#B5179E', '#F72585', '#FF4D6D', '#FF758F',
  '#FF9F1C', '#E76F51', '#F4A261', '#E9C46A', '#2A9D8F', '#52B788', '#74C69D', '#48CAE4',
  '#90E0EF', '#5390D9', '#6930C3', '#9D4EDD', '#C77DFF', '#E0AAFF', '#FF70A6', '#FF9770',
  '#FFD670', '#E9FF70', '#70E000', '#00F5D4', '#00F0FF', '#7B2CBF', '#FF595E', '#FFCA3A',
  '#8AC926', '#1982C4', '#6A4C93', '#D4A373',
];

export const TRIBUTE_COLOR_PALETTE: string[] = Array.from(
  new Set([...FEATURED_TRIBUTE_COLORS, ...EXTENDED_TRIBUTE_COLORS].map((c) => c.toUpperCase()))
);

export const DEFAULT_FALLBACK_TRIBUTE_COLOR = '#60A5FA';

export function normalizeTributeColor(color?: string | null): string | null {
  if (!color || typeof color !== 'string') return null;
  const trimmed = color.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9A-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return null;
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Picks a unique normalized hex color not present in `usedColors`.
 * Preserves `preferredColor` if it is valid and not already used.
 */
export function pickUniqueTributeColor(
  usedColors: Set<string>,
  preferredColor?: string | null
): string {
  const normPreferred = normalizeTributeColor(preferredColor);
  if (normPreferred && !usedColors.has(normPreferred)) {
    return normPreferred;
  }

  const available = TRIBUTE_COLOR_PALETTE.filter((c) => !usedColors.has(c));
  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }

  // Fallback golden-angle HSL generator if >112 tributes exist
  let seed = usedColors.size + 1;
  for (let attempt = 0; attempt < 360; attempt++) {
    const hue = Math.round(((seed + attempt) * 137.508) % 360);
    const sat = 72 + ((attempt * 7) % 18);
    const light = 58 + ((attempt * 5) % 14);
    const candidate = hslToHex(hue, sat, light);
    if (!usedColors.has(candidate)) {
      return candidate;
    }
  }

  return DEFAULT_FALLBACK_TRIBUTE_COLOR;
}

/**
 * Ensures every item in `roster` has a valid, unique `nameColor`.
 * Preserves existing unique colors and randomizes any missing or duplicate colors.
 */
export function ensureUniqueRosterColors<T extends { nameColor?: string }>(
  roster: T[]
): T[] {
  const used = new Set<string>();
  return roster.map((item) => {
    const chosen = pickUniqueTributeColor(used, item.nameColor);
    used.add(chosen);
    if (item.nameColor === chosen) return item;
    return { ...item, nameColor: chosen };
  });
}

/**
 * Parses #RRGGBB into [r, g, b] (0..255).
 */
export function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeTributeColor(hex) ?? DEFAULT_FALLBACK_TRIBUTE_COLOR;
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16),
  ];
}

export function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Returns a darkened jewel-tone variant of a bright hex color so tribute names
 * remain crisp and legible on light themes while keeping their exact hue.
 */
export function darkenHexForLightTheme(hex: string): string {
  const norm = normalizeTributeColor(hex);
  if (!norm) return '#1E293B';
  let [r, g, b] = hexToRgb(norm);
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = (rr: number, gg: number, bb: number) =>
    0.2126 * toLin(rr) + 0.7152 * toLin(gg) + 0.0722 * toLin(bb);

  // Target relative luminance <= 0.165 (>= 5.2:1 on white, >= 3.9:1 on warm parchment/Win95 grey)
  const currentLum = lum(r, g, b);
  if (currentLum <= 0.165) return norm;

  // Binary-search a saturation-preserving scale factor so hue stays vivid instead of muddy grey
  let lo = 0.15;
  let hi = 0.96;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    const sr = Math.round(r * mid);
    const sg = Math.round(g * mid);
    const sb = Math.round(b * mid);
    if (lum(sr, sg, sb) > 0.165) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  r = Math.max(0, Math.min(255, Math.round(r * lo)));
  g = Math.max(0, Math.min(255, Math.round(g * lo)));
  b = Math.max(0, Math.min(255, Math.round(b * lo)));
  const toHex = (v: number) => v.toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Returns CSS custom properties consumed by the `.tribute-ink` class so tribute names
 * keep their exact luminous color on dark themes and automatically deepen for crisp
 * readability on light themes.
 */
export function getTributeInkStyle(
  hex?: string | null
): Record<string, string> | undefined {
  const norm = normalizeTributeColor(hex);
  if (!norm) return undefined;
  return {
    '--tribute-ink-dark': norm,
    '--tribute-ink-light': darkenHexForLightTheme(norm),
  };
}

