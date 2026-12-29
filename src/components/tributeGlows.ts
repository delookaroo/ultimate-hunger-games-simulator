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
  | 'betrayal'
  | 'thing'
  | 'black_lantern'
  | 'white_lantern'
  | 'borg'
  | 'cursed'
  | 'revival';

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
    label: 'Romance, intimacy, or breakup',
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
  thing: {
    id: 'thing',
    label: 'Assimilated Thing',
    shortLabel: 'Thing',
    hex: '#D946EF',
    brightHex: '#E879F9',
    rgb: '217, 70, 239',
    cardClass: 'tribute-card-thing-pulse bg-[#D946EF]/[0.12]',
    avatarClass: 'tribute-avatar-thing-pulse',
    textClass: 'text-[#F0ABFC]',
  },
  black_lantern: {
    id: 'black_lantern',
    label: 'Black Lantern Corps (Undead / Black Power Ring)',
    shortLabel: 'Black Lantern',
    hex: '#090B10',
    brightHex: '#64748B',
    rgb: '0, 0, 0',
    cardClass: 'tribute-card-black-lantern-pulse bg-[#04060A]/95',
    avatarClass: 'tribute-avatar-black-lantern-pulse',
    textClass: 'text-[#CBD5E1]',
  },
  white_lantern: {
    id: 'white_lantern',
    label: 'White Lantern Corps (Ascended Life-Light)',
    shortLabel: 'White Lantern',
    hex: '#FFFFFF',
    brightHex: '#FFFFFF',
    rgb: '255, 255, 255',
    cardClass: 'tribute-card-white-lantern-pulse bg-white/[0.16]',
    avatarClass: 'tribute-avatar-white-lantern-pulse',
    textClass: 'text-white',
  },
  borg: {
    id: 'borg',
    label: 'Borg Collective / Assimilated Hive-Mind',
    shortLabel: 'Borg',
    hex: '#065F46',
    brightHex: '#10B981',
    rgb: '6, 95, 70',
    cardClass: 'tribute-card-borg-pulse bg-[#064E3B]/[0.28]',
    avatarClass: 'tribute-avatar-borg-pulse',
    textClass: 'text-[#34D399]',
  },
  cursed: {
    id: 'cursed',
    label: 'Biome Transformation / Corruption (Ring, Cyberpsycho, Vampire, Dark Side)',
    shortLabel: 'Biome FX',
    hex: '#F59E0B',
    brightHex: '#FBBF24',
    rgb: '245, 158, 11',
    cardClass: 'tribute-card-event-pulse bg-[#F59E0B]/[0.12]',
    avatarClass: 'tribute-avatar-event-pulse',
    textClass: 'text-[#FCD34D]',
  },
  revival: {
    id: 'revival',
    label: 'Revived from death',
    shortLabel: 'Revived',
    hex: '#FFFFFF',
    brightHex: '#FFFFFF',
    rgb: '255, 255, 255',
    cardClass: 'tribute-card-revival-pulse bg-white/[0.15]',
    avatarClass: 'tribute-avatar-revival-pulse',
    textClass: 'text-white',
  },
};

export const GLOW_ORDER: TributeGlowColor[] = [
  'victor',
  'white_lantern',
  'revival',
  'thing',
  'black_lantern',
  'borg',
  'cursed',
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
  /\b(forms? a (?:new )?(?:team|alliance)|teams? up|joins? forces|merges? (?:teams|into|with)|agrees? to (?:team up|form an alliance|join|ally)|accepts? .*(?:offer|into|alliance|team)|welcomes? .* into|decides? to (?:team up|ally|join)|call(?:s|ed) a truce|strikes? a truce|forge(?:s|d)? an alliance|becomes? allies|joins? (?:team|the team|their team|the alliance|[^.,;]+?'s (?:team|alliance|group))|brings? .* into .*?(?:team|alliance|group)|bringing .* into .*?(?:team|alliance|group)|pulls? .* into .*?(?:team|alliance|group)|recruits? .* into .*?(?:team|alliance|group)|pledges? allegiance to .*?(?:team|alliance|group)|let(?:s)? (?:him|her|them) join|climbing down to join them|takes? (?:him|her|them) in as an ally|taking (?:him|her|them) in as an ally|band(?:s)? together|new partnership|offers? an alliance|reconciles? peacefully|agree(?:s)? to stay together as a team|alliance forms led by)\b/i;

const ALLIANCE_NEGATIVE_RE =
  /\b(refuses? to let|refuses? and|refuses?\.|rejects? (?:the|an|his|her|their)|declines?|turns? down|abandons?|leaves? the team|walks? away|scatters?|shatters?|breaks? up|hoarding|selfishly refuses)\b/i;

const BREAKUP_TEXT_RE =
  /\b(breaks? up|broke up|breaks? off|broke off|ends? (?:his|her|their) (?:romantic )?relationship|ends? the (?:relationship|affair|romance)|kicks? .* out of the relationship|dumps?|dumped|calls? it quits|relationship (?:shatters|ends|collapses))\b/i;

const ROMANCE_NON_GLOW_RE =
  /\b(rejects?|declines?|refuses? .* advances|turns? down .* advances)\b/i;

const NON_ORANGE_EVENT_TEXT_RE =
  /\b(already positioned at the Cornucopia|ignores? the Feast|spotlight|moves viewers|resonates deeply|memorial|farewell|cairn|unhonored|takes over as|new leader|bandages?|treats? .* wound|applies? .* ointment|antiseptic|antibiotics|antipsychotic)\b/i;

const DEATH_TEXT_FALLBACK_RE =
  /\b(is killed|dies|died|perish(?:es|ed)?|succumbs?|bleeds? out|takes? (?:his|her|their) own life|slays?|eliminated|decapitat|behead|bludgeon|stabs? .* fatally|chokes? .* out|breaks? .* neck|drowns?|starves? to death|freezes? to death|killed instantly|fatally|cannon|swallow(?:s|ed)? .* before the games|succumbed|falls\b|fall in the brutal|cutting down|cut down|gunned down|drags? .* under)\b/i;

const DONATION_TEXT_FALLBACK_RE =
  /\b(silver (?:sponsor )?parachute|gamemaker drop|covert capitol package|delivering .* donated)\b/i;

const THING_ASSIMILATION_FALLBACK_RE =
  /\b(assimilat(?:es|ed|ing|ion)|absorbs? and replaces?|perfect biological imitation|replaces? .* with a thing|consumed by .*thing|thing-mimic|cellular assimilation)\b/i;

const BLACK_LANTERN_RISE_FALLBACK_RE =
  /\b(black lantern|black power ring|black power battery|rises? as a black lantern|black lantern minion|undead lantern|nekron.*rises?)\b/i;

const WHITE_LANTERN_ASCENSION_FALLBACK_RE =
  /\b(white lantern ascension|white lantern ring of life|becomes? a white lantern|forges? .*white lantern|blazing white lantern)\b/i;

const BORG_ASSIMILATION_FALLBACK_RE =
  /\b(borg nanoprobes|assimilated into the borg|borg drone|resistance is futile|borg collective|joined the collective)\b/i;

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

function findNamedTributesInText(
  text: string,
  candidates: TributeSnapshot[]
): { id: string; index: number }[] {
  let maskedText = text;
  const hits: { id: string; index: number }[] = [];
  const hitIds = new Set<string>();
  for (const snap of candidates) {
    if (!snap.name || snap.name.length < 2) continue;
    if (!maskedText.includes(snap.name)) continue;
    const re = new RegExp(
      `(?<![A-Za-z0-9_])${escapeRegex(snap.name)}(?![A-Za-z0-9_])`,
      'g'
    );
    let firstMatchIdx = -1;
    maskedText = maskedText.replace(re, (match, offset: number) => {
      const before = text.slice(Math.max(0, offset - 32), offset);
      const after = text.slice(
        offset + match.length,
        Math.min(text.length, offset + match.length + 32)
      );
      if (snap.name.toLowerCase() === 'victor') {
        if (
          /(?:the|sole|joint|co-?|returning|fellow|former|past|crowned|a|new|secured|claim(?:s|ed|ing)?|earn(?:s|ed|ing)?|win(?:s|ning)?|won|achieve(?:s|d)?|granted|true|official|final|reigning|last)\s+$/i.test(
            before
          ) ||
          /^\s+(?:of|quell|from|crowned|status|title|honors?|crown|circle|victory|rank|badge|privileges?)\b/i.test(
            after
          )
        ) {
          return match;
        }
      }
      if (/(?:^|[!?:]\s*)[A-Z0-9\s'-]{4,}$/.test(before) && /^[A-Z0-9\s'-]*[!:]/.test(after)) {
        return match;
      }
      if (firstMatchIdx === -1) firstMatchIdx = offset;
      return '\0'.repeat(match.length);
    });
    if (firstMatchIdx !== -1 && !hitIds.has(snap.id)) {
      hitIds.add(snap.id);
      hits.push({ id: snap.id, index: firstMatchIdx });
    }
  }
  hits.sort((a, b) => a.index - b.index);
  return hits;
}

/**
 * Returns every tribute snapshot involved in a log entry (both living & deceased).
 * - Never caps the number of tribute cards when tributes are explicitly named in the message.
 * - Omits tribute cards on global/bulk announcements that apply to many tributes without naming them.
 * - Guards common English words (like "Victor" in "crowned the Victor of the Hunger Games!").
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
  for (const id of entry.revivedIds ?? []) addId(id);
  for (const id of entry.diedIds ?? []) addId(id);
  for (const id of entry.betrayerIds ?? []) addId(id);
  for (const id of entry.donationRecipientIds ?? []) addId(id);
  for (const id of entry.orangeEventIds ?? []) addId(id);
  for (const id of entry.assimilatedIds ?? []) addId(id);
  for (const id of entry.blackLanternIds ?? []) addId(id);
  for (const id of entry.whiteLanternIds ?? []) addId(id);
  for (const id of entry.borgAssimilatedIds ?? []) addId(id);
  for (const id of entry.breakupLeftIds ?? []) addId(id);
  for (const id of entry.breakupStayedIds ?? []) addId(id);

  const isVictorMessage = Boolean(entry.victorIds && entry.victorIds.length > 0);
  const hasDeathTag = Boolean(entry.diedIds && entry.diedIds.length > 0);
  const canScanText = Boolean(
    entry.text &&
      !isVictorMessage &&
      entry.category !== 'weather' &&
      entry.category !== 'system'
  );

  if (canScanText) {
    if (orderedIds.length === 0) {
      // Entry had zero explicit IDs: scan roster safely with English-word guards
      const candidates =
        sortedByLongestName ??
        [...roster].sort((a, b) => b.name.length - a.name.length);
      const namedHits = findNamedTributesInText(entry.text, candidates);
      for (const h of namedHits) addId(h.id);
    } else if (!hasDeathTag) {
      // Entry ALREADY has explicit engine IDs (already enriched with related tributes at push time).
      // NEVER pull in unrelated roster tributes whose names happen to be English words like "Victor"!
      // Only check if ANY of the explicitly attached tributes are actually named in text,
      // so bulk/global announcements with zero names in prose still omit tribute cards cleanly.
      const explicitSnaps = orderedIds
        .map((id) => rosterById.get(id))
        .filter((s): s is TributeSnapshot => Boolean(s));
      const explicitNamedHits = findNamedTributesInText(entry.text, explicitSnaps);
      if (explicitNamedHits.length === 0) {
        return [];
      }
    }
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
  assimilatedOnThisPageIds: Set<string>;
  assimilationEntryIndexByTributeId: Map<string, number>;
  blackLanternOnThisPageIds: Set<string>;
  blackLanternEntryIndexByTributeId: Map<string, number>;
  whiteLanternOnThisPageIds: Set<string>;
  whiteLanternEntryIndexByTributeId: Map<string, number>;
  borgOnThisPageIds: Set<string>;
  borgEntryIndexByTributeId: Map<string, number>;
}

/**
 * Computes which tributes died or were newly assimilated by The Thing on THIS page,
 * along with the exact display-order log entry index where each event occurs so
 * earlier messages on the page never spoil deaths or assimilations.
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

  const startAliveById = new Map<string, boolean>();
  const startThingById = new Map<string, boolean>();
  const startBlackLanternById = new Map<string, boolean>();
  const startWhiteLanternById = new Map<string, boolean>();
  const startBorgById = new Map<string, boolean>();
  const baselineRoster = page.startRosterSnapshot ?? prevPage?.rosterSnapshot;
  if (baselineRoster) {
    for (const r of baselineRoster) {
      startAliveById.set(r.id, r.alive);
      startThingById.set(r.id, Boolean(r.isAssimilatedThing));
      startBlackLanternById.set(r.id, Boolean(r.isBlackLantern));
      startWhiteLanternById.set(r.id, Boolean(r.isWhiteLantern || r.lanternColor === 'White'));
      startBorgById.set(r.id, Boolean(r.isBorgAssimilated || r.biomeState?.isBorgAssimilated));
    }
  }

  const diedOnThisPageIds = new Set<string>();
  const assimilatedOnThisPageIds = new Set<string>();
  const blackLanternOnThisPageIds = new Set<string>();
  const whiteLanternOnThisPageIds = new Set<string>();
  const borgOnThisPageIds = new Set<string>();
  if (page.kind !== 'fallen') {
    for (const r of page.rosterSnapshot) {
      if (!r.alive) {
        const wasAliveBefore = baselineRoster ? startAliveById.get(r.id) === true : true;
        if (wasAliveBefore) {
          diedOnThisPageIds.add(r.id);
        }
      }
      if (r.isAssimilatedThing) {
        const isPreGamePatientZero =
          !r.thingAssimilatedWhen ||
          r.thingAssimilatedWhen.toLowerCase().includes('pre-game');
        const wasThingBefore = baselineRoster
          ? startThingById.get(r.id) === true
          : isPreGamePatientZero;
        if (!wasThingBefore) {
          assimilatedOnThisPageIds.add(r.id);
        }
      }
      if (r.isBlackLantern) {
        const wasBLBefore = baselineRoster ? startBlackLanternById.get(r.id) === true : false;
        if (!wasBLBefore) {
          blackLanternOnThisPageIds.add(r.id);
        }
      }
      if (r.isWhiteLantern || r.lanternColor === 'White') {
        const wasWLBefore = baselineRoster ? startWhiteLanternById.get(r.id) === true : false;
        if (!wasWLBefore) {
          whiteLanternOnThisPageIds.add(r.id);
        }
      }
      if (r.isBorgAssimilated || r.biomeState?.isBorgAssimilated) {
        const wasBorgBefore = baselineRoster ? startBorgById.get(r.id) === true : false;
        if (!wasBorgBefore) {
          borgOnThisPageIds.add(r.id);
        }
      }
    }
  }

  const deathEntryIndexByTributeId = new Map<string, number>();
  const deathEntryIdByTributeId = new Map<string, string>();
  const assimilationEntryIndexByTributeId = new Map<string, number>();
  const blackLanternEntryIndexByTributeId = new Map<string, number>();
  const whiteLanternEntryIndexByTributeId = new Map<string, number>();
  const borgEntryIndexByTributeId = new Map<string, number>();

  // Pass 1: Use exact engine-tagged IDs
  orderedEntries.forEach((entry, idx) => {
    for (const tid of entry.diedIds ?? []) {
      diedOnThisPageIds.add(tid);
      if (!deathEntryIndexByTributeId.has(tid)) {
        deathEntryIndexByTributeId.set(tid, idx);
        deathEntryIdByTributeId.set(tid, entry.id);
      }
    }
    for (const tid of entry.assimilatedIds ?? []) {
      if (
        assimilatedOnThisPageIds.has(tid) &&
        !assimilationEntryIndexByTributeId.has(tid)
      ) {
        assimilationEntryIndexByTributeId.set(tid, idx);
      }
    }
    for (const tid of entry.blackLanternIds ?? []) {
      blackLanternOnThisPageIds.add(tid);
      if (!blackLanternEntryIndexByTributeId.has(tid)) {
        blackLanternEntryIndexByTributeId.set(tid, idx);
      }
    }
    for (const tid of entry.whiteLanternIds ?? []) {
      whiteLanternOnThisPageIds.add(tid);
      if (!whiteLanternEntryIndexByTributeId.has(tid)) {
        whiteLanternEntryIndexByTributeId.set(tid, idx);
      }
    }
    for (const tid of entry.borgAssimilatedIds ?? []) {
      borgOnThisPageIds.add(tid);
      if (!borgEntryIndexByTributeId.has(tid)) {
        borgEntryIndexByTributeId.set(tid, idx);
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
      if (entry.pointInTimeSnapshots?.[tid]?.alive === true) continue;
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

  // Pass 3: Fallback heuristic for any tribute assimilated by The Thing on this page without an explicit tag
  for (const tid of assimilatedOnThisPageIds) {
    if (assimilationEntryIndexByTributeId.has(tid)) continue;
    const snap = rosterById.get(tid);
    if (!snap) continue;
    let matchedIdx = -1;
    for (let idx = 0; idx < orderedEntries.length; idx++) {
      const entry = orderedEntries[idx];
      const mentions =
        entry.involvedIds?.includes(tid) || entry.text.includes(snap.name);
      if (!mentions) continue;
      if (THING_ASSIMILATION_FALLBACK_RE.test(entry.text)) {
        matchedIdx = idx;
        break;
      }
    }
    if (matchedIdx >= 0) {
      assimilationEntryIndexByTributeId.set(tid, matchedIdx);
    }
  }

  // Pass 4: Fallback heuristic for Black Lantern & Borg rise messages without explicit tags
  for (const tid of blackLanternOnThisPageIds) {
    if (blackLanternEntryIndexByTributeId.has(tid)) continue;
    const snap = rosterById.get(tid);
    if (!snap) continue;
    for (let idx = 0; idx < orderedEntries.length; idx++) {
      const entry = orderedEntries[idx];
      if (entry.pointInTimeSnapshots?.[tid]?.isBlackLantern) {
        blackLanternEntryIndexByTributeId.set(tid, idx);
        break;
      }
      const mentions = entry.involvedIds?.includes(tid) || entry.text.includes(snap.name);
      if (mentions && BLACK_LANTERN_RISE_FALLBACK_RE.test(entry.text)) {
        blackLanternEntryIndexByTributeId.set(tid, idx);
        break;
      }
    }
  }

  for (const tid of whiteLanternOnThisPageIds) {
    if (whiteLanternEntryIndexByTributeId.has(tid)) continue;
    const snap = rosterById.get(tid);
    if (!snap) continue;
    for (let idx = 0; idx < orderedEntries.length; idx++) {
      const entry = orderedEntries[idx];
      const pit = entry.pointInTimeSnapshots?.[tid];
      if (pit && (pit.isWhiteLantern || pit.lanternColor === 'White')) {
        whiteLanternEntryIndexByTributeId.set(tid, idx);
        break;
      }
      const mentions = entry.involvedIds?.includes(tid) || entry.text.includes(snap.name);
      if (mentions && WHITE_LANTERN_ASCENSION_FALLBACK_RE.test(entry.text)) {
        whiteLanternEntryIndexByTributeId.set(tid, idx);
        break;
      }
    }
  }

  for (const tid of borgOnThisPageIds) {
    if (borgEntryIndexByTributeId.has(tid)) continue;
    const snap = rosterById.get(tid);
    if (!snap) continue;
    for (let idx = 0; idx < orderedEntries.length; idx++) {
      const entry = orderedEntries[idx];
      const pit = entry.pointInTimeSnapshots?.[tid];
      if (pit?.isBorgAssimilated || pit?.biomeState?.isBorgAssimilated) {
        borgEntryIndexByTributeId.set(tid, idx);
        break;
      }
      const mentions = entry.involvedIds?.includes(tid) || entry.text.includes(snap.name);
      if (mentions && BORG_ASSIMILATION_FALLBACK_RE.test(entry.text)) {
        borgEntryIndexByTributeId.set(tid, idx);
        break;
      }
    }
  }

  return {
    diedOnThisPageIds,
    entryOrderIndexById,
    deathEntryIndexByTributeId,
    deathEntryIdByTributeId,
    assimilatedOnThisPageIds,
    assimilationEntryIndexByTributeId,
    blackLanternOnThisPageIds,
    blackLanternEntryIndexByTributeId,
    whiteLanternOnThisPageIds,
    whiteLanternEntryIndexByTributeId,
    borgOnThisPageIds,
    borgEntryIndexByTributeId,
  };
}

/**
 * Returns whether tribute `t` should be displayed as an assimilated Thing inside the
 * Chronicle log entry `entry`. Tributes assimilated later during THIS phase stay normal
 * (no magenta Thing glow/indicator) until the exact message where they are assimilated.
 */
export function isTributeRevealedThingAtEntry(
  t: TributeSnapshot | undefined,
  tributeId: string,
  entry: LogEntry,
  deathMap: PageDeathRevealMap
): boolean {
  if (entry.assimilatedIds?.includes(tributeId)) {
    return true;
  }
  if (!t?.isAssimilatedThing) {
    return false;
  }
  if (!deathMap.assimilatedOnThisPageIds.has(tributeId)) {
    return true;
  }
  const assimIdx = deathMap.assimilationEntryIndexByTributeId.get(tributeId);
  const curIdx = deathMap.entryOrderIndexById.get(entry.id);
  if (assimIdx === undefined || curIdx === undefined) {
    return false;
  }
  return curIdx >= assimIdx;
}

/**
 * Returns whether tribute `t` is a Black Lantern at this exact Chronicle message.
 * NEVER triggers on messages before they become a Black Lantern.
 */
export function isTributeRevealedBlackLanternAtEntry(
  t: TributeSnapshot | undefined,
  tributeId: string,
  entry: LogEntry,
  deathMap: PageDeathRevealMap
): boolean {
  if (entry.blackLanternIds?.includes(tributeId)) {
    return true;
  }
  const pit = entry.pointInTimeSnapshots?.[tributeId];
  if (pit) {
    if (pit.isBlackLantern) {
      if (deathMap.blackLanternOnThisPageIds.has(tributeId)) {
        const blIdx = deathMap.blackLanternEntryIndexByTributeId.get(tributeId);
        const curIdx = deathMap.entryOrderIndexById.get(entry.id);
        if (blIdx !== undefined && curIdx !== undefined && curIdx < blIdx) {
          return false;
        }
      }
      return true;
    }
    return false;
  }
  if (!t?.isBlackLantern) {
    return false;
  }
  if (!deathMap.blackLanternOnThisPageIds.has(tributeId)) {
    return true;
  }
  const blIdx = deathMap.blackLanternEntryIndexByTributeId.get(tributeId);
  const curIdx = deathMap.entryOrderIndexById.get(entry.id);
  if (blIdx === undefined || curIdx === undefined) {
    return false;
  }
  return curIdx >= blIdx;
}

/**
 * Returns whether tribute `t` is an ascended White Lantern at this exact Chronicle message.
 * NEVER triggers on messages before the moment they become a White Lantern;
 * ALWAYS glows from the moment they become a White Lantern onward.
 */
export function isTributeRevealedWhiteLanternAtEntry(
  t: TributeSnapshot | undefined,
  tributeId: string,
  entry: LogEntry,
  deathMap: PageDeathRevealMap
): boolean {
  if (entry.whiteLanternIds?.includes(tributeId)) {
    return true;
  }
  const pit = entry.pointInTimeSnapshots?.[tributeId];
  if (pit) {
    if (pit.isWhiteLantern || pit.lanternColor === 'White') {
      if (deathMap.whiteLanternOnThisPageIds.has(tributeId)) {
        const wlIdx = deathMap.whiteLanternEntryIndexByTributeId.get(tributeId);
        const curIdx = deathMap.entryOrderIndexById.get(entry.id);
        if (wlIdx !== undefined && curIdx !== undefined && curIdx < wlIdx) {
          return false;
        }
      }
      return true;
    }
    return false;
  }
  if (!t?.isWhiteLantern && t?.lanternColor !== 'White') {
    return false;
  }
  if (!deathMap.whiteLanternOnThisPageIds.has(tributeId)) {
    return true;
  }
  const wlIdx = deathMap.whiteLanternEntryIndexByTributeId.get(tributeId);
  const curIdx = deathMap.entryOrderIndexById.get(entry.id);
  if (wlIdx === undefined || curIdx === undefined) {
    return false;
  }
  return curIdx >= wlIdx;
}

/**
 * Returns whether tribute `t` is Borg-assimilated at this exact Chronicle message.
 * NEVER triggers on messages before they are assimilated by the Borg.
 */
export function isTributeRevealedBorgAtEntry(
  t: TributeSnapshot | undefined,
  tributeId: string,
  entry: LogEntry,
  deathMap: PageDeathRevealMap
): boolean {
  if (entry.borgAssimilatedIds?.includes(tributeId)) {
    return true;
  }
  const pit = entry.pointInTimeSnapshots?.[tributeId];
  if (pit) {
    if (pit.isBorgAssimilated || pit.biomeState?.isBorgAssimilated) {
      if (deathMap.borgOnThisPageIds.has(tributeId)) {
        const borgIdx = deathMap.borgEntryIndexByTributeId.get(tributeId);
        const curIdx = deathMap.entryOrderIndexById.get(entry.id);
        if (borgIdx !== undefined && curIdx !== undefined && curIdx < borgIdx) {
          return false;
        }
      }
      return true;
    }
    return false;
  }
  if (!t?.isBorgAssimilated && !t?.biomeState?.isBorgAssimilated) {
    return false;
  }
  if (!deathMap.borgOnThisPageIds.has(tributeId)) {
    return true;
  }
  const borgIdx = deathMap.borgEntryIndexByTributeId.get(tributeId);
  const curIdx = deathMap.entryOrderIndexById.get(entry.id);
  if (borgIdx === undefined || curIdx === undefined) {
    return false;
  }
  return curIdx >= borgIdx;
}

/**
 * Returns whether tribute `t` should be displayed as deceased inside the log entry.
 * Tributes who die later on this page appear ALIVE until the exact message where they die.
 */
export function isTributeRevealedDeadAtEntry(
  t: TributeSnapshot,
  entryOrId: LogEntry | string,
  deathMap: PageDeathRevealMap
): boolean {
  const entry = typeof entryOrId === 'string' ? undefined : entryOrId;
  const entryId = typeof entryOrId === 'string' ? entryOrId : entryOrId.id;
  if (entry?.revivedIds?.includes(t.id) || (entry?.category === 'revival' && entry?.involvedIds?.includes(t.id))) {
    return false;
  }
  if (entry?.diedIds?.includes(t.id)) {
    return true;
  }
  const pitSnap = entry?.pointInTimeSnapshots?.[t.id];
  if (pitSnap && pitSnap.alive) {
    return false;
  }
  if (t.alive) return false;
  if (!deathMap.diedOnThisPageIds.has(t.id)) {
    return true;
  }
  const deathIdx = deathMap.deathEntryIndexByTributeId.get(t.id);
  const curIdx = deathMap.entryOrderIndexById.get(entryId);
  if (deathIdx === undefined || curIdx === undefined) {
    return false;
  }
  return curIdx >= deathIdx;
}

/**
 * Returns true if tribute `t` had ALREADY died prior to this exact message
 * (either on a previous page or at an earlier entry on this page).
 * Previously-dead tributes referenced in later messages render gray with a tombstone
 * and do NOT receive combat/romance/alliance/betrayal activity glows.
 */
export function isTributePreviouslyDeadAtEntry(
  t: TributeSnapshot,
  entry: LogEntry,
  deathMap: PageDeathRevealMap
): boolean {
  if (
    entry.revivedIds?.includes(t.id) ||
    (entry.category === 'revival' && entry.involvedIds?.includes(t.id)) ||
    entry.diedIds?.includes(t.id) ||
    deathMap.deathEntryIdByTributeId.get(t.id) === entry.id
  ) {
    return false;
  }
  const pitSnap = entry.pointInTimeSnapshots?.[t.id];
  if (pitSnap && pitSnap.alive) {
    return false;
  }
  if (t.alive) return false;
  if (!deathMap.diedOnThisPageIds.has(t.id)) {
    return true;
  }
  const deathIdx = deathMap.deathEntryIndexByTributeId.get(t.id);
  const curIdx = deathMap.entryOrderIndexById.get(entry.id);
  if (deathIdx === undefined || curIdx === undefined) {
    return false;
  }
  return curIdx > deathIdx;
}

/**
 * Returns true if this log entry is a breakup where `tributeId` is NO LONGER in the relationship
 * (so the UI renders a broken heart icon instead of a regular heart).
 */
export function isBreakupExitForTribute(
  entry: LogEntry,
  tributeId: string
): boolean {
  if (entry.breakupLeftIds && entry.breakupLeftIds.length > 0) {
    return entry.breakupLeftIds.includes(tributeId);
  }
  if (entry.breakupStayedIds && entry.breakupStayedIds.includes(tributeId)) {
    return false;
  }
  return BREAKUP_TEXT_RE.test(entry.text);
}

/**
 * Determines the exact glow color(s) that apply to a specific tribute on a specific Chronicle message.
 */
export function getEntryGlowsForTribute(
  entry: LogEntry,
  tributeId: string,
  page: SimulationPage,
  deathMap: PageDeathRevealMap,
  tributeSnap?: TributeSnapshot
): TributeGlowColor[] {
  const isAssimilatedHere = isTributeRevealedThingAtEntry(
    tributeSnap,
    tributeId,
    entry,
    deathMap
  );
  const isBlackLanternHere = isTributeRevealedBlackLanternAtEntry(
    tributeSnap,
    tributeId,
    entry,
    deathMap
  );
  const isWhiteLanternHere = isTributeRevealedWhiteLanternAtEntry(
    tributeSnap,
    tributeId,
    entry,
    deathMap
  );
  const isBorgHere = isTributeRevealedBorgAtEntry(
    tributeSnap,
    tributeId,
    entry,
    deathMap
  );

  // Previously-dead tributes referenced in later messages (revenge, rejected persuasion, mourning, etc.)
  // are rendered gray with a tombstone icon and NEVER highlighted with active message glows,
  // EXCEPT assimilated Things (magenta), Black Lanterns (black), White Lanterns (incandescent white), and Borg drones (dark green)!
  if (tributeSnap && isTributePreviouslyDeadAtEntry(tributeSnap, entry, deathMap)) {
    const persistentColors: TributeGlowColor[] = [];
    if (isWhiteLanternHere) persistentColors.push('white_lantern');
    if (isAssimilatedHere) persistentColors.push('thing');
    if (isBlackLanternHere) persistentColors.push('black_lantern');
    if (isBorgHere) persistentColors.push('borg');
    return persistentColors;
  }

  const colors = new Set<TributeGlowColor>();

  // 0. White Lantern (Radiant White), Assimilated by The Thing (Magenta), Black Lantern (Black), Borg Collective (Dark Green)
  if (isWhiteLanternHere) {
    colors.add('white_lantern');
  }
  if (isAssimilatedHere) {
    colors.add('thing');
  }
  if (isBlackLanternHere) {
    colors.add('black_lantern');
  }
  if (isBorgHere) {
    colors.add('borg');
  }

  // 0.5. Revived from death on this exact message (Pure White)
  if (
    entry.revivedIds?.includes(tributeId) ||
    (entry.category === 'revival' && (!entry.revivedIds || entry.revivedIds.length === 0) && entry.involvedIds?.includes(tributeId))
  ) {
    colors.add('revival');
  }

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

  // 5. Romance, Sex, or Breakup (Pink)
  const isTaggedBreakup =
    Boolean(entry.breakupLeftIds?.includes(tributeId)) ||
    Boolean(entry.breakupStayedIds?.includes(tributeId));
  if (isTaggedBreakup) {
    colors.add('romance');
  } else if (
    entry.category === 'romance' &&
    (!ROMANCE_NON_GLOW_RE.test(entry.text) || BREAKUP_TEXT_RE.test(entry.text))
  ) {
    colors.add('romance');
  } else if (BREAKUP_TEXT_RE.test(entry.text) && entry.category !== 'combat') {
    colors.add('romance');
  }

  // 6. Arena Event (Orange)
  // Respect explicit engine `orangeEventIds` when present so Feast non-participants,
  // Final Event Cornucopia residents, and post-escape spotlights/healing/honoring/takeovers stay clean.
  const isVictorEntry = Boolean(entry.victorIds && entry.victorIds.length > 0);
  if (!isVictorEntry) {
    if (entry.orangeEventIds !== undefined) {
      if (entry.orangeEventIds.includes(tributeId)) {
        colors.add('arena_event');
      }
    } else if (
      entry.category === 'arena' &&
      !NON_ORANGE_EVENT_TEXT_RE.test(entry.text)
    ) {
      colors.add('arena_event');
    }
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
 * (used for End-of-Phase Arena Standings blended glows and End-of-Phase Live Arena Map cards).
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
    for (const snap of page.rosterSnapshot) {
      if (snap.isWhiteLantern || snap.lanternColor === 'White') {
        addColor(snap.id, 'white_lantern');
      }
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
      const entryColors = getEntryGlowsForTribute(
        entry,
        snap.id,
        page,
        deathMap,
        snap
      );
      for (const c of entryColors) {
        addColor(snap.id, c);
      }
    }
  }

  // Ensure anyone who died on this page gets the black glow in End-of-Phase Standings
  for (const tid of deathMap.diedOnThisPageIds) {
    addColor(tid, 'death');
  }

  // Ensure anyone assimilated by The Thing, Black Lantern Corps, or biome hive-minds gets their glow in Standings
  for (const snap of page.rosterSnapshot) {
    if (snap.isAssimilatedThing) {
      addColor(snap.id, 'thing');
    }
    if (snap.isBlackLantern) {
      addColor(snap.id, 'black_lantern');
    }
    if (snap.isWhiteLantern || snap.lanternColor === 'White') {
      addColor(snap.id, 'white_lantern');
    }
    const bs = snap.biomeState;
    if (snap.isBorgAssimilated || bs?.isBorgAssimilated || bs?.isFloodInfected || bs?.isZombieWalker || bs?.isGhoulified) {
      addColor(snap.id, 'borg');
    }
    if (
      bs?.hasOneRing ||
      bs?.isCyberpsycho ||
      bs?.possessedByAgent ||
      bs?.werewolfTransformed ||
      bs?.isVampire ||
      bs?.forceAlignment === 'dark' ||
      bs?.angelStatus === 'fallen' ||
      bs?.cursedAztecGold ||
      (bs?.spiceLevel ?? 0) >= 50 ||
      bs?.duneIsLisanAlGaib ||
      bs?.duneHasTheVoice ||
      bs?.hasPowerArmor ||
      bs?.immuneMarked ||
      (bs?.partnerStage ?? 0) >= 3
    ) {
      addColor(snap.id, 'cursed');
    }
  }

  // Ensure victor(s) on the final page get the yellow glow in End-of-Phase Standings & Map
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
 * Builds the Start-of-Phase glow map: NO activity highlights except orange (`arena_event`)
 * for tributes who are immediately caught in an arena event at the start of the page,
 * plus persistent magenta (`thing`) for living unexposed Things so they always glow on the Arena Map.
 */
export function buildStartOfPhaseGlowMap(
  page: SimulationPage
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
  for (const tid of page.startOrangeEventTributeIds ?? []) {
    addColor(tid, 'arena_event');
  }
  const startRoster = page.startRosterSnapshot ?? page.rosterSnapshot;
  for (const snap of startRoster) {
    if (snap.isAssimilatedThing && snap.alive) {
      addColor(snap.id, 'thing');
    }
    if (snap.isWhiteLantern || snap.lanternColor === 'White') {
      addColor(snap.id, 'white_lantern');
    }
  }
  const result = new Map<string, TributeGlowColor[]>();
  for (const [tid, set] of byId.entries()) {
    result.set(tid, GLOW_ORDER.filter((c) => set.has(c)));
  }
  return result;
}

/**
 * Returns className + inline style for rendering a tribute card with:
 * - Previously dead (0 colors): muted gray slate card
 * - 0 colors + tributeColor: border tinted with the tribute's (or team leader's) unique color
 * - 1 color: crisp pulsing single-color glow class (overrides tribute color)
 * - 2+ colors: seamless multi-color blended border gradient + multi-halo outer glow (overrides tribute color)
 */
export function getCardGlowPresentation(
  colors: TributeGlowColor[],
  options?: {
    baseBg?: string;
    neutralClass?: string;
    tributeColor?: string;
    isPreviouslyDead?: boolean;
  }
): {
  className: string;
  style?: React.CSSProperties;
} {
  const neutralClass =
    options?.neutralClass ?? 'border-[#2A3441]/70 bg-[#131920]/85';

  if (colors.length === 0) {
    if (options?.isPreviouslyDead) {
      return {
        className: 'border-[#475569]/75 bg-[#1E293B]/65 text-[#94A3B8]',
      };
    }
    if (options?.tributeColor) {
      return {
        className: neutralClass,
        style: {
          borderColor: options.tributeColor,
        },
      };
    }
    return { className: neutralClass };
  }

  if (colors.length === 1) {
    return { className: GLOW_PALETTE[colors[0]].cardClass };
  }

  // 2+ colors -> blend ALL active colors seamlessly!
  const baseBg = options?.baseBg ?? 'var(--theme-surface-alt, #11171E)';
  const borderStops = colors
    .map((c) => (c === 'death' || c === 'black_lantern' ? '#05070A' : GLOW_PALETTE[c].brightHex))
    .join(', ');

  const tintStops = colors
    .map((c) =>
      c === 'death' || c === 'black_lantern'
        ? 'rgba(15, 23, 42, 0.28)'
        : `rgba(${GLOW_PALETTE[c].rgb}, 0.14)`
    )
    .join(', ');

  const shadowParts: string[] = [];
  const n = colors.length;
  colors.forEach((c, idx) => {
    const angle = (idx / n) * Math.PI * 2 - Math.PI / 4;
    const dx = Math.round(Math.cos(angle) * 5);
    const dy = Math.round(Math.sin(angle) * 4);
    if (c === 'death' || c === 'black_lantern') {
      shadowParts.push(`${dx}px ${dy}px 12px 2px rgba(0, 0, 0, 0.94)`);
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
export function getAvatarGlowPresentation(
  colors: TributeGlowColor[],
  options?: {
    tributeColor?: string;
    isPreviouslyDead?: boolean;
  }
): {
  className: string;
  style?: React.CSSProperties;
} {
  if (colors.length === 0) {
    if (options?.isPreviouslyDead) {
      return {
        className: '',
        style: { borderColor: '#64748B' },
      };
    }
    if (options?.tributeColor) {
      return {
        className: '',
        style: { borderColor: options.tributeColor },
      };
    }
    return { className: '' };
  }
  if (colors.length === 1) {
    return { className: GLOW_PALETTE[colors[0]].avatarClass };
  }
  const shadowParts: string[] = [];
  const n = colors.length;
  colors.forEach((c, idx) => {
    const angle = (idx / n) * Math.PI * 2;
    const dx = Math.round(Math.cos(angle) * 2.5);
    const dy = Math.round(Math.sin(angle) * 2.5);
    if (c === 'death' || c === 'black_lantern') {
      shadowParts.push(`${dx}px ${dy}px 6px 1px rgba(0, 0, 0, 0.96)`);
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
    parts.push('Previously Deceased');
  }
  const base = `${tributeName} (D${district})`;
  return parts.length > 0 ? `${base} — ${parts.join(' · ')}` : base;
}
