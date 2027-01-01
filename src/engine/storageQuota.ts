/**
 * Shared localStorage quota-recovery helpers.
 *
 * Browser localStorage enforces a ~5 MB origin-wide ceiling across all keys
 * (Hall of Fame, Achievements/Theme Unlocks, Season Stats, and user preferences).
 * Once the Hall of Fame approaches that ceiling after hundreds or thousands of games,
 * naive writes fail silently with QuotaExceededError — freezing `gamesRecorded`,
 * replacing the newest unsaved game in memory, and preventing new biome theme
 * unlocks from persisting.
 *
 * This module implements a deterministic, non-destructive reclamation ladder:
 * 1. Evict the oldest unsaved recent game(s) from `pastVictors` (entries whose
 *    `gameSessionId` is NOT in `savedGames`), preserving `savedGames`, `records`,
 *    `lifetimeStats`, and `gamesRecorded` intact.
 * 2. Strip bulky optional snapshots (`resultsSnapshot`, `startingRoster`) from
 *    older unsaved `pastVictors` (and duplicate `resultsSnapshot`s on `pastVictors`
 *    whose full copy is already stored in `savedGames`).
 * 3. Only if all unsaved recent games are gone and storage is still full (e.g.
 *    after 1,000+ games with thousands of one-off tribute records), compact
 *    low-value career bloat (trim old `recentGames`, prune 1-game non-inducted
 *    bond maps / oversized inline avatars) while keeping all inducted legends,
 *    winners, saved tributes, saved games, records, and lifetime stats intact.
 */

export const HALL_OF_FAME_STORAGE_KEY = 'uhg_hall_of_fame_v1';

const HEADROOM_TARGET_BYTES = 260_000;

interface MinimalPastVictor {
  gameSessionId: string;
  resultsSnapshot?: unknown;
  startingRoster?: unknown;
}

interface MinimalLegendRecord {
  inducted?: boolean;
  wins?: number;
  gamesPlayed?: number;
  avatarUrl?: string;
  recentGames?: unknown[];
  teammateCounts?: Record<string, { name: string; count: number }>;
  romanceCounts?: Record<string, { name: string; count: number }>;
  rivalCounts?: Record<string, { name: string; count: number }>;
  killedCounts?: Record<string, { name: string; count: number }>;
  killedByCounts?: Record<string, { name: string; count: number }>;
}

interface MinimalHallOfFameShape {
  gamesRecorded?: number;
  pastVictors?: MinimalPastVictor[];
  savedGames?: MinimalPastVictor[];
  tributes?: Record<string, MinimalLegendRecord>;
}

function getSavedGameIdSet(store: MinimalHallOfFameShape): Set<string> {
  const ids = new Set<string>();
  if (Array.isArray(store.savedGames)) {
    for (const g of store.savedGames) {
      if (g && typeof g.gameSessionId === 'string') {
        ids.add(g.gameSessionId);
      }
    }
  }
  return ids;
}

/**
 * Removes the single oldest unsaved game from `pastVictors` (remembering that
 * `pastVictors` is ordered newest-first, so the oldest unsaved game is the
 * highest index whose `gameSessionId` is not in `savedGames`).
 * Returns `true` if an entry was removed.
 */
function evictOldestUnsavedPastVictor<T extends MinimalHallOfFameShape>(
  store: T,
  savedIds: Set<string>,
  protectNewestCount = 1
): boolean {
  const list = store.pastVictors;
  if (!Array.isArray(list) || list.length <= protectNewestCount) return false;
  for (let i = list.length - 1; i >= protectNewestCount; i--) {
    const entry = list[i];
    if (!entry || !savedIds.has(entry.gameSessionId)) {
      store.pastVictors = [...list.slice(0, i), ...list.slice(i + 1)];
      return true;
    }
  }
  return false;
}

function pruneTopBondMap(
  map: Record<string, { name: string; count: number }> | undefined,
  maxEntries: number
): Record<string, { name: string; count: number }> {
  if (!map || typeof map !== 'object') return {};
  const entries = Object.entries(map);
  if (entries.length <= maxEntries) return map;
  entries.sort((a, b) => (b[1]?.count ?? 0) - (a[1]?.count ?? 0));
  const next: Record<string, { name: string; count: number }> = {};
  for (let i = 0; i < maxEntries; i++) {
    next[entries[i][0]] = entries[i][1];
  }
  return next;
}

function compactTributesCareerBloat(
  tributes: Record<string, MinimalLegendRecord> | undefined,
  level: 1 | 2 | 3
): Record<string, MinimalLegendRecord> | undefined {
  if (!tributes || typeof tributes !== 'object') return tributes;
  const next: Record<string, MinimalLegendRecord> = {};
  for (const [k, rec] of Object.entries(tributes)) {
    if (!rec || typeof rec !== 'object') continue;
    const isProtected =
      Boolean(rec.inducted) || (rec.wins ?? 0) > 0 || (rec.gamesPlayed ?? 0) >= 3;

    // Level 3: drop non-inducted 0-win single-game tribute records (aggregate totals
    // remain preserved in lifetimeStats and records).
    if (level >= 3 && !isProtected && (rec.gamesPlayed ?? 0) <= 1) {
      continue;
    }

    const sanitizedAvatar =
      typeof rec.avatarUrl === 'string' && rec.avatarUrl.startsWith('data:') && rec.avatarUrl.length > 8000
        ? undefined
        : rec.avatarUrl;

    if (level === 1) {
      next[k] = {
        ...rec,
        avatarUrl: sanitizedAvatar,
        recentGames: Array.isArray(rec.recentGames)
          ? rec.recentGames.slice(0, isProtected ? 8 : 3)
          : [],
        teammateCounts: isProtected ? pruneTopBondMap(rec.teammateCounts, 20) : pruneTopBondMap(rec.teammateCounts, 6),
        romanceCounts: isProtected ? pruneTopBondMap(rec.romanceCounts, 16) : pruneTopBondMap(rec.romanceCounts, 4),
        rivalCounts: isProtected ? pruneTopBondMap(rec.rivalCounts, 16) : pruneTopBondMap(rec.rivalCounts, 4),
        killedCounts: isProtected ? pruneTopBondMap(rec.killedCounts, 20) : pruneTopBondMap(rec.killedCounts, 6),
        killedByCounts: isProtected ? pruneTopBondMap(rec.killedByCounts, 12) : pruneTopBondMap(rec.killedByCounts, 4),
      };
    } else {
      // Level 2 & 3: keep top bonds for protected legends, strip bond maps & recentGames for minor tributes
      next[k] = {
        ...rec,
        avatarUrl: sanitizedAvatar,
        recentGames: isProtected && Array.isArray(rec.recentGames) ? rec.recentGames.slice(0, 5) : [],
        teammateCounts: isProtected ? pruneTopBondMap(rec.teammateCounts, 10) : {},
        romanceCounts: isProtected ? pruneTopBondMap(rec.romanceCounts, 10) : {},
        rivalCounts: isProtected ? pruneTopBondMap(rec.rivalCounts, 10) : {},
        killedCounts: isProtected ? pruneTopBondMap(rec.killedCounts, 12) : {},
        killedByCounts: isProtected ? pruneTopBondMap(rec.killedByCounts, 8) : {},
      };
    }
  }
  return next;
}

function tryWriteKey(key: string, serialized: string): boolean {
  try {
    window.localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}

/**
 * Attempts to persist the Hall of Fame store. When browser localStorage hits its
 * quota ceiling, this progressively:
 * 1. Deletes the oldest unsaved recent game(s) from `pastVictors` (preserving
 *    all `savedGames`, `records`, `lifetimeStats`, and `gamesRecorded`) and leaves
 *    headroom so Achievements/Theme Unlocks and Season Stats never fail to save.
 * 2. Deduplicates snapshots on `pastVictors` already backed up in `savedGames`.
 * 3. Strips bulky snapshots/rosters from remaining unsaved `pastVictors` if needed.
 * 4. Compacts non-essential career bloat in `tributes` (after 1,000+ games) if still tight.
 *
 * Returns the exact store object that was successfully persisted so React state
 * always stays in sync with localStorage.
 */
export function persistHallOfFameWithQuotaRecovery<T extends MinimalHallOfFameShape>(
  store: T
): { store: T; persisted: boolean; evictedCount: number } {
  const initialJson = JSON.stringify(store);
  if (tryWriteKey(HALL_OF_FAME_STORAGE_KEY, initialJson)) {
    return { store, persisted: true, evictedCount: 0 };
  }

  // Clone top-level store before mutating for quota recovery
  const working: T = {
    ...store,
    pastVictors: Array.isArray(store.pastVictors) ? store.pastVictors.map((pv) => ({ ...pv })) : [],
  };
  const savedIds = getSavedGameIdSet(working);
  let evictedCount = 0;

  // Step 1: First, deduplicate snapshots on pastVictors that already have a full
  // backup copy inside `savedGames` (zero data loss — savedGames keeps the copy).
  if (Array.isArray(working.pastVictors) && savedIds.size > 0) {
    let deduped = false;
    working.pastVictors = working.pastVictors.map((pv) => {
      if (savedIds.has(pv.gameSessionId) && (pv.resultsSnapshot !== undefined || pv.startingRoster !== undefined)) {
        deduped = true;
        return { ...pv, resultsSnapshot: undefined, startingRoster: undefined };
      }
      return pv;
    });
    if (deduped) {
      const json = JSON.stringify(working);
      if (tryWriteKey(HALL_OF_FAME_STORAGE_KEY, json)) {
        return { store: working, persisted: true, evictedCount };
      }
    }
  }

  // Step 2: Evict the oldest unsaved recent game(s) from `pastVictors` one by one.
  // Once a write succeeds, evict a small headroom buffer (if unsaved older games
  // remain) so tiny sibling keys (achievements, theme unlocks, season stats) won't
  // hit QuotaExceededError immediately on the same turn.
  while (evictOldestUnsavedPastVictor(working, savedIds, 1)) {
    evictedCount += 1;
    const json = JSON.stringify(working);
    if (tryWriteKey(HALL_OF_FAME_STORAGE_KEY, json)) {
      const savedLen = json.length;
      while (
        savedLen - JSON.stringify(working).length < HEADROOM_TARGET_BYTES &&
        evictOldestUnsavedPastVictor(working, savedIds, 5)
      ) {
        evictedCount += 1;
      }
      tryWriteKey(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(working));
      return { store: working, persisted: true, evictedCount };
    }
  }

  // Step 3: Strip bulky snapshots/startingRosters from any remaining unsaved pastVictors
  // (e.g., the newest entry itself if `pastVictors` was already down to 1 unsaved game).
  if (Array.isArray(working.pastVictors)) {
    working.pastVictors = working.pastVictors.map((pv) =>
      savedIds.has(pv.gameSessionId)
        ? { ...pv, resultsSnapshot: undefined, startingRoster: undefined }
        : { ...pv, resultsSnapshot: undefined, startingRoster: undefined }
    );
    if (tryWriteKey(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(working))) {
      return { store: working, persisted: true, evictedCount };
    }
  }

  // Step 4: Compact accumulated career tribute bloat (critical after 1,000+ games!)
  for (const level of [1, 2, 3] as const) {
    working.tributes = compactTributesCareerBloat(working.tributes, level);
    if (tryWriteKey(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(working))) {
      return { store: working, persisted: true, evictedCount };
    }
  }

  // Step 5: Absolute last resort — drop the newest unsaved pastVictor entry's row
  // (keeping gamesRecorded, lifetimeStats, records, and savedGames completely intact!).
  if (evictOldestUnsavedPastVictor(working, savedIds, 0)) {
    evictedCount += 1;
    if (tryWriteKey(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(working))) {
      return { store: working, persisted: true, evictedCount };
    }
  }

  return { store: working, persisted: false, evictedCount };
}

/**
 * Called by smaller localStorage stores (Achievements/Themes, Season Stats, Site Theme)
 * when their own `setItem` throws QuotaExceededError.
 * Frees at least `targetBytesToFree` bytes from `HALL_OF_FAME_STORAGE_KEY` by
 * evicting the oldest unsaved recent games (and deduplicating/compacting bloat if needed),
 * without ever touching `savedGames`, `records`, `lifetimeStats`, or `gamesRecorded`.
 */
export function reclaimHallOfFameStorageSpace(targetBytesToFree = HEADROOM_TARGET_BYTES): boolean {
  try {
    const raw = window.localStorage.getItem(HALL_OF_FAME_STORAGE_KEY);
    if (!raw) return false;
    const originalLen = raw.length;
    const parsed = JSON.parse(raw) as MinimalHallOfFameShape;
    if (!parsed || typeof parsed !== 'object') return false;

    const savedIds = getSavedGameIdSet(parsed);
    let currentJson = raw;

    const freedEnough = () => originalLen - currentJson.length >= targetBytesToFree;

    // 1. Deduplicate snapshots on pastVictors already backed up in savedGames
    if (Array.isArray(parsed.pastVictors) && savedIds.size > 0) {
      let changed = false;
      parsed.pastVictors = parsed.pastVictors.map((pv) => {
        if (savedIds.has(pv.gameSessionId) && (pv.resultsSnapshot !== undefined || pv.startingRoster !== undefined)) {
          changed = true;
          return { ...pv, resultsSnapshot: undefined, startingRoster: undefined };
        }
        return pv;
      });
      if (changed) {
        currentJson = JSON.stringify(parsed);
        if (freedEnough()) {
          return tryWriteKey(HALL_OF_FAME_STORAGE_KEY, currentJson);
        }
      }
    }

    // 2. Evict oldest unsaved recent games from `pastVictors`
    while (evictOldestUnsavedPastVictor(parsed, savedIds, 1)) {
      currentJson = JSON.stringify(parsed);
      if (freedEnough()) {
        return tryWriteKey(HALL_OF_FAME_STORAGE_KEY, currentJson);
      }
    }

    // 3. Strip snapshots/rosters from remaining pastVictors
    if (Array.isArray(parsed.pastVictors)) {
      parsed.pastVictors = parsed.pastVictors.map((pv) => ({
        ...pv,
        resultsSnapshot: undefined,
        startingRoster: undefined,
      }));
      currentJson = JSON.stringify(parsed);
      if (freedEnough()) {
        return tryWriteKey(HALL_OF_FAME_STORAGE_KEY, currentJson);
      }
    }

    // 4. Compact accumulated career tribute bloat (after 1,000+ games)
    for (const level of [1, 2, 3] as const) {
      parsed.tributes = compactTributesCareerBloat(parsed.tributes, level);
      currentJson = JSON.stringify(parsed);
      if (freedEnough()) {
        return tryWriteKey(HALL_OF_FAME_STORAGE_KEY, currentJson);
      }
    }

    // Persist whatever space we did manage to reclaim
    if (currentJson.length < originalLen) {
      return tryWriteKey(HALL_OF_FAME_STORAGE_KEY, currentJson);
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Helper for small critical keys (Achievements, Theme Unlocks, Season Stats, Preferences):
 * attempts `localStorage.setItem`; on QuotaExceededError, reclaims space from oldest unsaved
 * Hall of Fame recent games and retries immediately.
 */
export function setLocalStorageWithQuotaRecovery(
  key: string,
  value: string,
  minReclaimBytes = HEADROOM_TARGET_BYTES
): boolean {
  if (tryWriteKey(key, value)) {
    return true;
  }
  const target = Math.max(minReclaimBytes, value.length * 2 + 65_536);
  if (reclaimHallOfFameStorageSpace(target)) {
    return tryWriteKey(key, value);
  }
  return false;
}
