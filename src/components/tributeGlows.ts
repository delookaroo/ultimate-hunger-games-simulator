import React from 'react';
import { LogEntry, SimulationPage, TributeSnapshot } from '../engine/types';

export type TributeGlowColor =
  | 'combat'
  | 'alliance'
  | 'arena_event'
  | 'donation'
  | 'romance'
  | 'death'
  | 'victor'
  | 'betrayal';

export interface GlowPaletteDef {
  id: TributeGlowColor;
  label: string;
  shortLabel: string;
  hex: string;
  brightHex: string;
  rgb: string;
  cardClass: string;
  avatarClass: string;
  textClass: string;
}

export const GLOW_PALETTE: Record<TributeGlowColor, GlowPaletteDef> = {
  combat: {
    id: 'combat',
    label: 'Engaged in combat',
    shortLabel: 'Combat',
    hex: '#EF4444',
    brightHex: '#F87171',
    rgb: '239, 68, 68',
    cardClass: 'tribute-card-combat-pulse bg-[#EF4444]/[0.08]',
    avatarClass: 'tribute-avatar-combat-pulse',
    textClass: 'text-[#F87171]',
  },
  alliance: {
    id: 'alliance',
    label: 'Formed an alliance',
    shortLabel: 'Alliance',
    hex: '#10B981',
    brightHex: '#34D399',
    rgb: '16, 185, 129',
    cardClass: 'tribute-card-alliance-pulse bg-[#10B981]/[0.08]',
    avatarClass: 'tribute-avatar-alliance-pulse',
    textClass: 'text-[#34D399]',
  },
  arena_event: {
    id: 'arena_event',
    label: 'Involved in an arena event',
    shortLabel: 'Arena Event',
    hex: '#F97316',
    brightHex: '#FB923C',
    rgb: '249, 115, 22',
    cardClass: 'tribute-card-event-pulse bg-[#F97316]/[0.09]',
    avatarClass: 'tribute-avatar-event-pulse',
    textClass: 'text-[#FB923C]',
  },
  donation: {
    id: 'donation',
    label: 'Received a sponsor donation',
    shortLabel: 'Donation',
    hex: '#3B82F6',
    brightHex: '#60A5FA',
    rgb: '59, 130, 246',
    cardClass: 'tribute-card-donation-pulse bg-[#3B82F6]/[0.09]',
    avatarClass: 'tribute-avatar-donation-pulse',
    textClass: 'text-[#60A5FA]',
  },
  romance: {
    id: 'romance',
    label: 'Romance or intimacy',
    shortLabel: 'Romance',
    hex: '#EC4899',
    brightHex: '#F472B6',
    rgb: '236, 72, 153',
    cardClass: 'tribute-card-romance-pulse bg-[#EC4899]/[0.09]',
    avatarClass: 'tribute-avatar-romance-pulse',
    textClass: 'text-[#F472B6]',
  },
  betrayal: {
    id: 'betrayal',
    label: 'Betrayed their team',
    shortLabel: 'Betrayal',
    hex: '#A855F7',
    brightHex: '#C084FC',
    rgb: '168, 85, 247',
    cardClass: 'tribute-card-betrayal-pulse bg-[#A855F7]/[0.10]',
    avatarClass: 'tribute-avatar-betrayal-pulse',
    textClass: 'text-[#C084FC]',
  },
  death: {
    id: 'death',
    label: 'Died on this page',
    shortLabel: 'Fallen',
    hex: '#05070A',
    brightHex: '#181C24',
    rgb: '0, 0, 0',
    cardClass: 'tribute-card-death-pulse bg-[#030508]/95',
    avatarClass: 'tribute-avatar-death-pulse',
    textClass: 'text-[#94A3B8]',
  },
  victor: {
    id: 'victor',
    label: 'Victor of the Hunger Games',
    shortLabel: 'Victor',
    hex: '#EAB308',
    brightHex: '#FACC15',
    rgb: '250, 204, 21',
    cardClass: 'tribute-card-victor-pulse bg-[#FACC15]/[0.12]',
    avatarClass: 'tribute-avatar-victor-pulse',
    textClass: 'text-[#FDE047]',
  },
};

export const GLOW_ORDER: TributeGlowColor[] = [
  'victor',
  'death',
  'betrayal',
  'combat',
  'arena_event',
  'donation',
  'romance',
  'alliance',
];

const COMBAT_BETRAYAL_RE =
  /\b(fight|clash|attack|ambush|kill|kills|killed|murder|slays|strikes|wound|battle|duel|brawl|eliminat|massacre|stabs?|chokes?)\b/i;

const ALLIANCE_FORMED_RE =
  /\b(forms? a (?:new )?(?:team|alliance)|teams? up|joins? forces|merges? (?:teams|into|with)|agrees? to (?:team up|form an alliance|join|ally)|accepts? .*(?:offer|into|alliance|team)|welcomes? .* into|decides? to (?:team up|ally|join)|call(?:s|ed) a truce|strikes? a truce|forge(?:s|d)? an alliance|becomes? allies|joins? (?:team|the team|their team|the alliance)|reconciles? peacefully|agree(?:s)? to stay together as a team|alliance forms led by)\b/i;

const ALLIANCE_NEGATIVE_RE =
  /\b(refuses?|rejects?|declines?|turns? down|betrays?|abandons?|leaves? the team|walks? away|scatters?|shatters?|breaks? up|hoarding|selfishly refuses)\b/i;

const ROMANCE_NEGATIVE_RE =
  /\b(breaks? up|broke up|ends? .* relationship|dumps?|dumped|rejects?|declines?|heartbroken|refuses? .* advances|catches? .* affair|caught .* affair|confronts? .* affair|suspects? .* affair|discovers? .* affair|exposes? .* affair|exposed!)\b/i;

const DEATH_TEXT_FALLBACK_RE =
  /\b(is killed|dies|died|perish(?:es|ed)?|succumbs?|bleeds? out|takes? (?:his|her|their) own life|slays?|eliminated|decapitat|behead|bludgeon|stabs? .* fatally|chokes? .* out|breaks? .* neck|drowns?|starves? to death|freezes? to death|killed instantly|fatally|cannon|swallow(?:s|ed)? .* before the games|succumbed)\b/i;

const DONATION_TEXT_FALLBACK_RE =
  /\b(silver (?:sponsor )?parachute|gamemaker drop|covert capitol package|delivering .* donated)\b/i;

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getOrderedPageEntries(page: SimulationPage): LogEntry[] {
  const hasSections =
    (page.kind === 'day' || page.kind === 'night') &&
    Array.isArray(page.locationSections);
  if (!hasSections) return page.entries;
  return [
    ...(page.introEntries ?? []),
    ...(page.locationSections ?? []).flatMap((sec) => sec.entries),
    ...(page.outroEntries ?? []),
  ];
}

/**
 * Returns every tribute snapshot involved in a log entry (both living & deceased),
 * combining explicit IDs on the entry with a safe name-match fallback.
 */
export function resolveInvolvedTributesForEntry(
  entry: LogEntry,
  roster: TributeSnapshot[],
  rosterById: Map<string, TributeSnapshot>,
  sortedByLongestName?: TributeSnapshot[]
): TributeSnapshot[] {
  const orderedIds: string[] = [];
  const seen = new Set<string>();
  const addId = (id: string) => {
    if (!seen.has(id) && rosterById.has(id)) {
      seen.add(id);
      orderedIds.push(id);
    }
  };

  for (const id of entry.involvedIds ?? []) addId(id);
  for (const id of entry.victorIds ?? []) addId(id);
  for (const id of entry.diedIds ?? []) addId(id);
  for (const id of entry.betrayerIds ?? []) addId(id);
  for (const id of entry.donationRecipientIds ?? []) addId(id);

  // Also scan entry text for mentioned tributes (e.g. fallen allies mourned, looted, or avenged)
  // while skipping pure weather announcements so names like "Rain" or "Storm" never false-match.
  if (entry.text && entry.category !== 'weather') {
    const candidates =
      sortedByLongestName ??
      [...roster].sort((a, b) => b.name.length - a.name.length);
    let maskedText = entry.text;
    const hits: { id: string; index: number }[] = [];
    for (const snap of candidates) {
      if (!snap.name || snap.name.length < 2) continue;
      if (!maskedText.includes(snap.name)) continue;
      const prefixGuard =
        orderedIds.length > 0 ? '(?<!Team\\s)' : '';
      const re = new RegExp(
        `${prefixGuard}(?<![A-Za-z0-9_])${escapeRegex(snap.name)}(?![A-Za-z0-9_])`,
        'g'
      );
      let firstMatchIdx = -1;
      maskedText = maskedText.replace(re, (match, offset: number) => {
        if (firstMatchIdx === -1) firstMatchIdx = offset;
        return '\0'.repeat(match.length);
      });
      if (firstMatchIdx !== -1 && !seen.has(snap.id)) {
        hits.push({ id: snap.id, index: firstMatchIdx });
      }
    }
    hits.sort((a, b) => a.index - b.index);
    for (const h of hits) addId(h.id);
  }

  return orderedIds
    .map((id) => rosterById.get(id))
    .filter((s): s is TributeSnapshot => Boolean(s));
}

export interface PageDeathRevealMap {
  diedOnThisPageIds: Set<string>;
  entryOrderIndexById: Map<string, number>;
  deathEntryIndexByTributeId: Map<string, number>;
  deathEntryIdByTributeId: Map<string, string>;
}

/**
 * Computes which tributes died on THIS page and the exact display-order log entry
 * where each tribute's death occurs so earlier messages on the page don't spoil their death.
 */
export function buildPageDeathRevealMap(
  page: SimulationPage,
  prevPage: SimulationPage | undefined,
  rosterById: Map<string, TributeSnapshot>
): PageDeathRevealMap {
  const orderedEntries = getOrderedPageEntries(page);
  const entryOrderIndexById = new Map<string, number>();
  orderedEntries.forEach((e, idx) => {
    entryOrderIndexById.set(e.id, idx);
  });

  const prevAliveById = new Map<string, boolean>();
  if (prevPage) {
    for (const r of prevPage.rosterSnapshot) {
      prevAliveById.set(r.id, r.alive);
    }
  }

  const diedOnThisPageIds = new Set<string>();
  if (page.kind !== 'fallen') {
    for (const r of page.rosterSnapshot) {
      if (r.alive) continue;
      const wasAliveBefore = prevPage ? prevAliveById.get(r.id) === true : true;
      if (wasAliveBefore) {
        diedOnThisPageIds.add(r.id);
      }
    }
  }

  const deathEntryIndexByTributeId = new Map<string, number>();
  const deathEntryIdByTributeId = new Map<string, string>();

  // Pass 1: Use exact engine-tagged entry.diedIds
  orderedEntries.forEach((entry, idx) => {
    for (const tid of entry.diedIds ?? []) {
      diedOnThisPageIds.add(tid);
      if (!deathEntryIndexByTributeId.has(tid)) {
        deathEntryIndexByTributeId.set(tid, idx);
        deathEntryIdByTributeId.set(tid, entry.id);
      }
    }
  });

  // Pass 2: Fallback heuristic for any tribute who died on this page without an explicit diedIds tag
  for (const tid of diedOnThisPageIds) {
    if (deathEntryIndexByTributeId.has(tid)) continue;
    const snap = rosterById.get(tid);
    if (!snap) continue;
    let matchedIdx = -1;
    let lastMentionIdx = -1;
    for (let idx = 0; idx < orderedEntries.length; idx++) {
      const entry = orderedEntries[idx];
      const mentions =
        entry.involvedIds?.includes(tid) || entry.text.includes(snap.name);
      if (!mentions) continue;
      lastMentionIdx = idx;
      if (DEATH_TEXT_FALLBACK_RE.test(entry.text)) {
        matchedIdx = idx;
        break;
      }
    }
    const finalIdx = matchedIdx >= 0 ? matchedIdx : lastMentionIdx;
    if (finalIdx >= 0) {
      deathEntryIndexByTributeId.set(tid, finalIdx);
      deathEntryIdByTributeId.set(tid, orderedEntries[finalIdx].id);
    }
  }

  return {
    diedOnThisPageIds,
    entryOrderIndexById,
    deathEntryIndexByTributeId,
    deathEntryIdByTributeId,
  };
}

/**
 * Returns whether tribute `t` should be displayed as deceased inside the log entry at `entryId`.
 * Tributes who die later on this page appear ALIVE until the exact message where they die.
 */
export function isTributeRevealedDeadAtEntry(
  t: TributeSnapshot,
  entryId: string,
  deathMap: PageDeathRevealMap
): boolean {
  if (t.alive) return false;
  if (!deathMap.diedOnThisPageIds.has(t.id)) {
    // Already died on a previous page
    return true;
  }
  const deathIdx = deathMap.deathEntryIndexByTributeId.get(t.id);
  const curIdx = deathMap.entryOrderIndexById.get(entryId);
  if (deathIdx === undefined || curIdx === undefined) {
    return true;
  }
  return curIdx >= deathIdx;
}

/**
 * Determines the exact glow color(s) that apply to a specific tribute on a specific Chronicle message.
 */
export function getEntryGlowsForTribute(
  entry: LogEntry,
  tributeId: string,
  page: SimulationPage,
  deathMap: PageDeathRevealMap
): TributeGlowColor[] {
  const colors = new Set<TributeGlowColor>();

  // 1. Victor (Yellow)
  if (
    entry.victorIds?.includes(tributeId) ||
    (page.victorIds?.includes(tributeId) &&
      /\b(crowned|co-victors?|victor of the hunger games)\b/i.test(entry.text))
  ) {
    colors.add('victor');
  }

  // 2. Died on this exact message (Black)
  if (
    entry.diedIds?.includes(tributeId) ||
    deathMap.deathEntryIdByTributeId.get(tributeId) === entry.id
  ) {
    colors.add('death');
  }

  // 3. Betrayal (Purple)
  if (entry.betrayerIds && entry.betrayerIds.length > 0) {
    if (entry.betrayerIds.includes(tributeId)) {
      colors.add('betrayal');
    }
  } else if (entry.category === 'betrayal') {
    // Fallback if an older/untagged betrayal entry exists: avoid glowing victims who died in it
    const isVictimHere = entry.diedIds?.includes(tributeId);
    if (!isVictimHere && entry.involvedIds?.[0] === tributeId) {
      colors.add('betrayal');
    }
  }

  // 4. Sponsor Donation received (Blue)
  if (entry.donationRecipientIds && entry.donationRecipientIds.length > 0) {
    if (entry.donationRecipientIds.includes(tributeId)) {
      colors.add('donation');
    }
  } else if (
    (entry.category === 'sponsor' || entry.category === 'gamemaker') &&
    DONATION_TEXT_FALLBACK_RE.test(entry.text) &&
    !/\bsnatches .* mid-landing\b/i.test(entry.text)
  ) {
    colors.add('donation');
  }

  // 5. Romance or Sex (Pink)
  if (entry.category === 'romance' && !ROMANCE_NEGATIVE_RE.test(entry.text)) {
    colors.add('romance');
  }

  // 6. Arena Event (Orange)
  const isVictorEntry = Boolean(entry.victorIds && entry.victorIds.length > 0);
  if (
    !isVictorEntry &&
    (entry.category === 'arena' ||
      page.kind === 'event' ||
      page.kind === 'final_event')
  ) {
    colors.add('arena_event');
  }

  // 7. Combat (Red)
  if (
    entry.category === 'combat' ||
    (entry.category === 'betrayal' && COMBAT_BETRAYAL_RE.test(entry.text))
  ) {
    colors.add('combat');
  }

  // 8. Alliance formed (Green)
  if (
    entry.category === 'social' &&
    ALLIANCE_FORMED_RE.test(entry.text) &&
    !ALLIANCE_NEGATIVE_RE.test(entry.text)
  ) {
    colors.add('alliance');
  }

  return GLOW_ORDER.filter((c) => colors.has(c));
}

/**
 * Aggregates ALL glow colors that apply to each tribute across the entire page
 * (used for Arena Standings blended glows and Live Arena Map cards).
 */
export function buildPageTributeGlowMap(
  page: SimulationPage,
  rosterById: Map<string, TributeSnapshot>,
  deathMap: PageDeathRevealMap
): Map<string, TributeGlowColor[]> {
  const byId = new Map<string, Set<TributeGlowColor>>();
  const addColor = (tid: string, color: TributeGlowColor) => {
    let set = byId.get(tid);
    if (!set) {
      set = new Set<TributeGlowColor>();
      byId.set(tid, set);
    }
    set.add(color);
  };

  if (page.kind === 'fallen') {
    for (const vid of page.victorIds ?? []) {
      addColor(vid, 'victor');
    }
    const result = new Map<string, TributeGlowColor[]>();
    for (const [tid, set] of byId.entries()) {
      result.set(tid, GLOW_ORDER.filter((c) => set.has(c)));
    }
    return result;
  }

  const orderedEntries = getOrderedPageEntries(page);
  const sortedNames = [...page.rosterSnapshot].sort(
    (a, b) => b.name.length - a.name.length
  );

  for (const entry of orderedEntries) {
    const involved = resolveInvolvedTributesForEntry(
      entry,
      page.rosterSnapshot,
      rosterById,
      sortedNames
    );
    for (const snap of involved) {
      const entryColors = getEntryGlowsForTribute(entry, snap.id, page, deathMap);
      for (const c of entryColors) {
        addColor(snap.id, c);
      }
    }
  }

  // Ensure anyone who died on this page gets the black glow in Standings
  for (const tid of deathMap.diedOnThisPageIds) {
    addColor(tid, 'death');
  }

  // Ensure victor(s) on the final page get the yellow glow in Standings & Map
  for (const vid of page.victorIds ?? []) {
    addColor(vid, 'victor');
  }

  const result = new Map<string, TributeGlowColor[]>();
  for (const [tid, set] of byId.entries()) {
    result.set(tid, GLOW_ORDER.filter((c) => set.has(c)));
  }
  return result;
}

/**
 * Returns className + inline style for rendering a tribute card with either:
 * - 0 colors: neutral card styling
 * - 1 color: crisp pulsing single-color glow class
 * - 2+ colors: seamless multi-color blended border gradient + multi-halo outer glow!
 */
export function getCardGlowPresentation(
  colors: TributeGlowColor[],
  options?: {
    baseBg?: string;
    neutralClass?: string;
  }
): {
  className: string;
  style?: React.CSSProperties;
} {
  const neutralClass =
    options?.neutralClass ?? 'border-[#2A3441]/70 bg-[#131920]/85';

  if (colors.length === 0) {
    return { className: neutralClass };
  }

  if (colors.length === 1) {
    return { className: GLOW_PALETTE[colors[0]].cardClass };
  }

  // 2+ colors -> blend ALL active colors seamlessly!
  const baseBg = options?.baseBg ?? 'var(--theme-surface-alt, #11171E)';
  const borderStops = colors
    .map((c) => (c === 'death' ? '#05070A' : GLOW_PALETTE[c].brightHex))
    .join(', ');

  const tintStops = colors
    .map((c) =>
      c === 'death'
        ? 'rgba(0, 0, 0, 0.42)'
        : `rgba(${GLOW_PALETTE[c].rgb}, 0.14)`
    )
    .join(', ');

  const shadowParts: string[] = [];
  const n = colors.length;
  colors.forEach((c, idx) => {
    const angle = (idx / n) * Math.PI * 2 - Math.PI / 4;
    const dx = Math.round(Math.cos(angle) * 5);
    const dy = Math.round(Math.sin(angle) * 4);
    if (c === 'death') {
      shadowParts.push(`${dx}px ${dy}px 12px 2px rgba(0, 0, 0, 0.92)`);
    } else {
      shadowParts.push(`${dx}px ${dy}px 12px rgba(${GLOW_PALETTE[c].rgb}, 0.42)`);
    }
  });

  return {
    className: 'tribute-card-blended-pulse',
    style: {
      borderColor: 'transparent',
      backgroundImage: `linear-gradient(125deg, ${tintStops}), linear-gradient(${baseBg}, ${baseBg}), linear-gradient(125deg, ${borderStops})`,
      backgroundOrigin: 'border-box',
      backgroundClip: 'padding-box, padding-box, border-box',
      boxShadow: shadowParts.join(', '),
    },
  };
}

/**
 * Returns className + inline style for the circular TributeAvatar ring glow.
 */
export function getAvatarGlowPresentation(colors: TributeGlowColor[]): {
  className: string;
  style?: React.CSSProperties;
} {
  if (colors.length === 0) return { className: '' };
  if (colors.length === 1) {
    return { className: GLOW_PALETTE[colors[0]].avatarClass };
  }
  const shadowParts: string[] = [];
  const n = colors.length;
  colors.forEach((c, idx) => {
    const angle = (idx / n) * Math.PI * 2;
    const dx = Math.round(Math.cos(angle) * 2.5);
    const dy = Math.round(Math.sin(angle) * 2.5);
    if (c === 'death') {
      shadowParts.push(`${dx}px ${dy}px 6px 1px rgba(0, 0, 0, 0.95)`);
    } else {
      shadowParts.push(`${dx}px ${dy}px 7px rgba(${GLOW_PALETTE[c].rgb}, 0.72)`);
    }
  });
  return {
    className: 'tribute-avatar-blended-pulse',
    style: {
      boxShadow: shadowParts.join(', '),
    },
  };
}

export function formatGlowTooltip(
  tributeName: string,
  district: number,
  colors: TributeGlowColor[],
  isRevealedDead: boolean
): string {
  const parts = colors.map((c) => GLOW_PALETTE[c].label);
  if (isRevealedDead && !colors.includes('death')) {
    parts.push('Deceased');
  }
  const base = `${tributeName} (D${district})`;
  return parts.length > 0 ? `${base} — ${parts.join(' · ')}` : base;
}
