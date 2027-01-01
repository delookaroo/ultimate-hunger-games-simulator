import {
  ArenaBiomeSystemState,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BossEntitySnapshot,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';

const ALL_LOCS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCS: LocationId[] = ['forest', 'field', 'lake'];

export interface WonderlandPhaseCallbacks {
  rng: () => number;
  makeEntryId: () => string;
  addPopularity: (t: TributeState, delta: number) => void;
  refreshTags: (t: TributeState) => void;
  injureSimple: (t: TributeState, label: string) => void;
  kill: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void;
}

export interface WonderlandHazardCallbacks {
  rng: () => number;
  makeEntryId: () => string;
  injure: (
    victim: TributeState,
    kind: 'blunt' | 'claw_gash' | 'burn' | 'poison' | 'hypothermia',
    makeText: (part: string) => string
  ) => void;
  kill: (victim: TributeState, cause: string, killerId: string | null) => void;
}

export function isWonderlandBiome(biomeId: string | undefined): boolean {
  return biomeId === 'wonderland';
}

export function getJabberwockMaxHp(state: EngineState): number {
  const rosterN = Object.keys(state.tributes).length;
  const base = rosterN >= 32 ? 235 : rosterN >= 18 ? 180 : 135;
  return state.config.wonderlandBossAggression === 'tyrant' ? Math.round(base * 1.25) : base;
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; refl: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', refl: 'himself' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', refl: 'herself' };
  return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves' };
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function ensureTributeBiome(t: TributeState): NonNullable<TributeState['biomeState']> {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function ensureSys(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  return state.biomeSystemState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels[loc];
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initWonderlandState(state: EngineState): void {
  if (!isWonderlandBiome(state.config.arenaThemeId)) return;
  const sys = ensureSys(state);
  const maxHp = getJabberwockMaxHp(state);
  sys.queenBountyTargetId = null;
  sys.queenBountiesCollected = 0;
  sys.wonderlandVorpalHolderId = null;
  sys.wonderlandVorpalSpawned = false;
  const bossMode = state.config.wonderlandBossAggression ?? 'standard';
  sys.jabberwockAlive = bossMode !== 'off';
  sys.jabberwockHp = maxHp;
  sys.jabberwockEnraged = false;
  sys.jabberwockLocation = bossMode === 'off' ? null : 'forest';
  sys.jabberwockKills = 0;
  sys.jabberwockKilledNames = [];
  sys.jabberwockSlayerName = null;
  sys.cheshireLocation = 'forest';
  sys.cheshireRiddlesSolved = 0;
  sys.madHatterTeaShifts = 0;
  sys.cardSoldiersLocation = 'field';
}

// ============================================================================
// STATUS TAGS & COMBAT BONUSES
// ============================================================================

export function getWonderlandStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  const tags: string[] = [];
  if (bs?.sizeState === 'giant') {
    tags.push(bs.sizeTurns ? `Giant (${bs.sizeTurns}p)` : 'Giant');
  } else if (bs?.sizeState === 'tiny') {
    tags.push(bs.sizeTurns ? `Tiny (${bs.sizeTurns}p)` : 'Tiny');
  }
  if (bs?.queenBountyTarget) tags.push('Queen’s Bounty');
  if (bs?.wonderlandCheshireVanish) tags.push('Cheshire Vanish');
  if ((bs?.wonderlandMadnessSurge ?? 0) > 0) tags.push('Madness Surge');
  if (bs?.wonderlandGrinDazed) tags.push('Grin-Dazed');
  if (t.weaponId === 'wond_vorpal_blade') tags.push('Vorpal Wielder');
  return tags;
}

export function getWonderlandCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if (bs.sizeState === 'giant') bonus += 2.2;
  if (bs.sizeState === 'tiny') bonus -= 1.4;
  if (bs.wonderlandCheshireVanish) bonus += 1.1;
  if ((bs.wonderlandMadnessSurge ?? 0) > 0) bonus += 1.2;
  if (bs.wonderlandGrinDazed) bonus -= 1.0;
  return bonus;
}

// ============================================================================
// FATAL SAVES (TINY SLIP-AWAY & CHESHIRE VANISH)
// ============================================================================

export function tryWonderlandFatalSave(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  makeEntryId: () => string
): boolean {
  if (!isWonderlandBiome(state.config.arenaThemeId)) return false;
  const bs = victim.biomeState;
  if (!bs) return false;

  const isExecution = /bleeding|starvation|dehydration|infection|suicide|self|jabberwock|house of cards|sea of tears|jubjub/i.test(
    cause
  );
  if (isExecution) return false;

  const p = getPronouns(victim);
  const saveHash =
    ((state.dayNumber * 31 + victim.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) + logs.length * 17) %
      100) /
    100;

  // 1. Tiny Slip-Away Save: agile slip-away dodge (60% base, 75% for DEX 3+) so Tiny stays thrilling without stalling matches
  if (bs.sizeState === 'tiny') {
    const dodgeOdds = victim.dex >= 3 ? 0.75 : 0.6;
    bs.sizeState = 'normal';
    bs.sizeTurns = 0;
    if (saveHash < dodgeOdds) {
      if (state.finalEventOccurred) {
        victim.location = 'cornucopia';
      } else {
        const otherLocs = ALL_LOCS.filter((l) => l !== victim.location);
        const hash = state.dayNumber + victim.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
        victim.location = otherLocs[hash % otherLocs.length] ?? 'forest';
      }
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `TINY SLIP-AWAY! Shrunk to three inches tall, ${victim.name} darts right beneath the killing strike (${cause}) through a crack in a porcelain saucer and pops back to full size in ${locLabel(
          state,
          victim.location
        )}!`,
        involvedIds: [victim.id],
      });
      return true;
    }
    return false;
  }

  // 2. Cheshire Vanish Save: fading into a floating grin (65% base, 80% for INT/CHA 4+)
  if (bs.wonderlandCheshireVanish) {
    const vanishOdds = victim.int >= 4 || victim.cha >= 4 ? 0.8 : 0.65;
    bs.wonderlandCheshireVanish = false;
    if (saveHash < vanishOdds) {
      if (state.finalEventOccurred) {
        victim.location = 'cornucopia';
      } else {
        const otherLocs = ALL_LOCS.filter((l) => l !== victim.location);
        const hash = state.dayNumber * 3 + victim.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
        victim.location = otherLocs[hash % otherLocs.length] ?? 'forest';
      }
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `CHESHIRE VANISH! Just as ${cause} closes on ${victim.name}, ${p.subj} dissolves from tail to floating grin—materializing safely across ${locLabel(
          state,
          victim.location
        )}!`,
        involvedIds: [victim.id],
      });
      return true;
    }
    return false;
  }

  return false;
}

// ============================================================================
// KILL HOOK (QUEEN'S BOUNTY CLEAR/PAYOUT + VORPAL BLADE TRANSFER)
// ============================================================================

export function onWonderlandTributeKilled(
  state: EngineState,
  victim: TributeState,
  killer: TributeState | null,
  logs: LogEntry[],
  makeEntryId: () => string,
  addPopularity: (t: TributeState, delta: number) => void,
  refreshTags: (t: TributeState) => void
): void {
  if (!isWonderlandBiome(state.config.arenaThemeId)) return;
  const sys = ensureSys(state);
  const vbs = victim.biomeState;

  // 1. Always clear Queen of Hearts Bounty even on non-tribute deaths (fixes permanent bounty lock!)
  if (vbs?.queenBountyTarget || sys.queenBountyTargetId === victim.id) {
    if (vbs) vbs.queenBountyTarget = false;
    sys.queenBountyTargetId = null;

    if (killer && killer.alive) {
      sys.queenBountiesCollected = (sys.queenBountiesCollected ?? 0) + 1;
      killer.hunger = 0;
      killer.thirst = 0;
      if (killer.criticalInjuries.length > 0) {
        killer.criticalInjuries = killer.criticalInjuries.slice(0, -1);
      }
      addPopularity(killer, 3.0);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `ROYAL BOUNTY COLLECTED! The Queen of Hearts claps from her painted rose-throne and showers ${killer.name} with gilded tarts, med-salves, and Capitol favor for taking ${victim.name}’s head!`,
        involvedIds: [killer.id, victim.id],
      });
      refreshTags(killer);
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `“WHO STOLE MY EXECUTION?!” The Queen of Hearts fumes as her bounty target ${victim.name} falls to Wonderland itself, slamming her flamingo mallet as she scans the arena for a fresh head!`,
        involvedIds: [victim.id],
      });
    }
  }

  // 2. Transfer mythic Vorpal Blade on death (strictly unique — clear corpse weaponId so looting cannot duplicate it!)
  if (victim.weaponId === 'wond_vorpal_blade' || sys.wonderlandVorpalHolderId === victim.id) {
    victim.weaponId = 'fists';
    victim.weaponPoisoned = false;
    if (killer && killer.alive) {
      killer.weaponId = 'wond_vorpal_blade';
      killer.weaponPoisoned = false;
      sys.wonderlandVorpalHolderId = killer.id;
      addPopularity(killer, 1.5);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `VORPAL BLADE CLAIMED! Standing over ${victim.name}, ${killer.name} lifts the gleaming Vorpal Blade—its snicker-snack edge singing against the Jabberwock!`,
        involvedIds: [killer.id, victim.id],
      });
      refreshTags(killer);
    } else {
      sys.wonderlandVorpalHolderId = null;
    }
  }
}

// ============================================================================
// PHASE TICK: FULL WONDERLAND ENGINE
// ============================================================================

export function runWonderlandPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: WonderlandPhaseCallbacks
): void {
  if (!isWonderlandBiome(state.config.arenaThemeId) || living.length === 0) return;
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;

  // --- A. Tick down Size-Shifting Timers, Madness Surge & Grin-Daze ---
  let wearOffLogged = false;
  for (const t of living) {
    const bs = ensureTributeBiome(t);
    let changed = false;
    if (bs.wonderlandGrinDazed) {
      bs.wonderlandGrinDazed = false;
      changed = true;
    }
    if ((bs.wonderlandMadnessSurge ?? 0) > 0) {
      bs.wonderlandMadnessSurge = Math.max(0, (bs.wonderlandMadnessSurge ?? 1) - 1);
      changed = true;
    }
    if (bs.sizeState && bs.sizeState !== 'normal') {
      const nextTurns = (bs.sizeTurns ?? 1) - 1;
      if (nextTurns <= 0) {
        const oldSize = bs.sizeState;
        bs.sizeState = 'normal';
        bs.sizeTurns = 0;
        changed = true;
        if (!wearOffLogged) {
          wearOffLogged = true;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            text: `SIZE RESTORED: The Wonderland potion wears off on ${t.name}, snapping ${getPronouns(t).obj} cleanly back from ${
              oldSize === 'giant' ? 'towering Giant height' : 'three-inch Tiny stature'
            } to normal size!`,
            involvedIds: [t.id],
          });
        }
      } else {
        bs.sizeTurns = nextTurns;
        changed = true;
      }
    }
    if (changed) refreshTags(t);
  }

  // Periodic "DRINK ME" / "EAT ME" Size-Shifting discovery (governed by wonderlandPotionChaos)
  const potionMode = state.config.wonderlandPotionChaos ?? 'standard';
  const activeSizeCount = living.filter((t) => t.biomeState?.sizeState && t.biomeState.sizeState !== 'normal').length;
  const maxActiveSized =
    potionMode === 'chaotic'
      ? Math.max(4, Math.ceil(living.length * 0.4))
      : living.length >= 20
      ? 3
      : 2;
  const potionChance = potionMode === 'chaotic' ? 0.72 : 0.34;
  const potionRolls = potionMode === 'chaotic' ? 2 : 1;
  if (potionMode !== 'off') {
    for (let pr = 0; pr < potionRolls; pr++) {
      const curSized = living.filter((t) => t.biomeState?.sizeState && t.biomeState.sizeState !== 'normal').length;
      const sizePool = living.filter((t) => !t.biomeState?.sizeState || t.biomeState.sizeState === 'normal');
      if (sizePool.length > 0 && curSized < maxActiveSized && rng() < potionChance) {
        const t = pick(sizePool, rng);
        const bs = ensureTributeBiome(t);
        const nextSize: 'tiny' | 'giant' = rng() < 0.45 ? 'tiny' : 'giant';
        const dur = rng() < 0.55 ? 2 : 3;
        bs.sizeState = nextSize;
        bs.sizeTurns = dur;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text:
            nextSize === 'tiny'
              ? `“DRINK ME” POTION! ${t.name} uncorks a shimmering vial in ${locLabel(state, t.location)} and shrinks Tiny for ${dur} phases (−1.4 Combat, with an agile slip-away chance from lethal blows)!`
              : `“EAT ME” CAKE! ${t.name} bites a frosted currant cake in ${locLabel(state, t.location)} and shoots up to towering Giant height for ${dur} phases (+2.2 Combat, though drawing every eye and the Jabberwock)!`,
          involvedIds: [t.id],
        });
        refreshTags(t);
      }
    }
  }

  // --- B. Unique Mythic Relic — The Vorpal Blade (Tulgey Wood / Tumtum Tree; strictly 1 living wielder!) ---
  const liveVorpalBearers = living.filter((t) => t.weaponId === 'wond_vorpal_blade');
  if (liveVorpalBearers.length > 1) {
    // Enforce strict uniqueness in case an external loot hook ever created a duplicate
    for (let i = 1; i < liveVorpalBearers.length; i++) {
      liveVorpalBearers[i].weaponId = 'wond_flamingo_mallet';
      refreshTags(liveVorpalBearers[i]);
    }
  }
  let vorpalHolder: TributeState | null = liveVorpalBearers[0] ?? null;
  sys.wonderlandVorpalHolderId = vorpalHolder ? vorpalHolder.id : null;

  if (!vorpalHolder && dayNumber >= 1) {
    const woodSeekers = living.filter((t) => t.location === 'forest' && t.weaponId !== 'wond_vorpal_blade');
    const fallbackSeekers = state.finalEventOccurred
      ? living.filter((t) => t.weaponId !== 'wond_vorpal_blade')
      : [];
    const pool = woodSeekers.length > 0 ? woodSeekers : fallbackSeekers;
    if (pool.length > 0 && rng() < (sys.wonderlandVorpalSpawned ? 0.32 : 0.48)) {
      const finder = pick(pool, rng);
      finder.weaponId = 'wond_vorpal_blade';
      finder.weaponPoisoned = false;
      sys.wonderlandVorpalHolderId = finder.id;
      sys.wonderlandVorpalSpawned = true;
      addPopularity(finder, 2.2);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `THE VORPAL BLADE FOUND! Beneath the tangled roots of the Tumtum Tree in ${locLabel(
          state,
          finder.location
        )}, ${finder.name} draws Wonderland’s one mythic Vorpal Blade (Tier 4 · Snicker-Snack vs. the Jabberwock)!`,
        involvedIds: [finder.id],
      });
      refreshTags(finder);
      vorpalHolder = finder;
    }
  }

  // --- C. Mad Hatter's Unbirthday Tea Party (Mad Tea-Party Pavilion — cornucopia) ---
  const teaGuests = living.filter((t) => t.location === 'cornucopia');
  if (teaGuests.length > 0 && rng() < 0.44) {
    const guest = pick(teaGuests, rng);
    const gbs = ensureTributeBiome(guest);
    const roll = rng();
    if (!state.finalEventOccurred && roll < 0.42) {
      // "CHANGE PLACES!" — pre-final only!
      const otherGuests = living.filter((o) => o.id !== guest.id && o.location !== guest.location);
      sys.madHatterTeaShifts = (sys.madHatterTeaShifts ?? 0) + 1;
      if (otherGuests.length > 0 && rng() < 0.55) {
        const partner = pick(otherGuests, rng);
        const locA = guest.location;
        const locB = partner.location;
        guest.location = locB;
        partner.location = locA;
        guest.hunger = Math.max(0, guest.hunger - 1);
        partner.hunger = Math.max(0, partner.hunger - 1);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `MAD HATTER: “CHANGE PLACES!” Slamming a golden teapot onto the endless table, the Mad Hatter swirls ${guest.name} and ${partner.name} clean across Wonderland—swapping their sectors with fresh buttered scones!`,
          involvedIds: [guest.id, partner.id],
        });
      } else {
        const dest = pick(OUTER_LOCS, rng);
        guest.location = dest;
        guest.thirst = Math.max(0, guest.thirst - 2);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `MAD HATTER: “CLEAN CUP, MOVE DOWN!” The Mad Hatter spins ${guest.name} off the Mad Tea-Party Pavilion straight into ${locLabel(
            state,
            dest
          )} with a steaming teacup of Earl Grey!`,
          involvedIds: [guest.id],
        });
      }
    } else if (roll < 0.78) {
      gbs.wonderlandMadnessSurge = 2;
      guest.hunger = Math.max(0, guest.hunger - 2);
      guest.thirst = 0;
      if (rng() < 0.4) {
        guest.insanityPoints = (guest.insanityPoints ?? 0) + 1;
      }
      addPopularity(guest, 1.0);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `UNBIRTHDAY TEA PARTY! Raising a mismatched teacup with the Mad Hatter at the Pavilion, ${guest.name} feasts on buttered scones and surges with manic Madness Surge (+1.2 Combat for 2 phases)!`,
        involvedIds: [guest.id],
      });
      refreshTags(guest);
    } else if (potionMode !== 'off') {
      const nextSize: 'tiny' | 'giant' = rng() < 0.5 ? 'tiny' : 'giant';
      gbs.sizeState = nextSize;
      gbs.sizeTurns = 2;
      guest.thirst = 0;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `TRICK TEACUP AT THE PAVILION! The Mad Hatter pours ${guest.name} a suspicious lavender brew—instantly turning ${guest.name} ${
          nextSize === 'giant' ? 'Giant (+2.2 Combat)' : 'Tiny (slip-away stealth)'
        } for 2 phases!`,
        involvedIds: [guest.id],
      });
      refreshTags(guest);
    }
  }

  // --- D. Queen of Hearts Bounty, Painting the Roses Red & Card Soldier Patrol (field) ---
  const bossAggro = state.config.wonderlandBossAggression ?? 'standard';
  let bountyHolder = sys.queenBountyTargetId ? state.tributes[sys.queenBountyTargetId] : null;
  if (bountyHolder && !bountyHolder.alive) {
    if (bountyHolder.biomeState) bountyHolder.biomeState.queenBountyTarget = false;
    sys.queenBountyTargetId = null;
    bountyHolder = null;
  }

  // Painting the Roses Red on Queen's Croquet Ground (field)
  const croquetVisitors = living.filter((t) => t.location === 'field');
  if (bossAggro !== 'off' && croquetVisitors.length > 0 && rng() < (bossAggro === 'tyrant' ? 0.58 : 0.42)) {
    const visitor = pick(croquetVisitors, rng);
    const vbs = ensureTributeBiome(visitor);
    if (visitor.dex + visitor.cha >= 6 && rng() < 0.58) {
      addPopularity(visitor, 1.4);
      if (visitor.criticalInjuries.length > 0 && rng() < 0.45) {
        visitor.criticalInjuries = visitor.criticalInjuries.slice(0, -1);
      }
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `PAINTING THE ROSES RED! Caught beside a white rosebush on the Queen’s Croquet Ground, ${visitor.name} slickly splashes crimson paint over the petals before the Queen inspects—winning royal applause and a Capitol parcel!`,
        involvedIds: [visitor.id],
      });
    } else {
      // Marked as the Queen's Bounty if none active, or ambushed by Card Soldiers!
      if (!bountyHolder && living.length >= 2) {
        sys.queenBountyTargetId = visitor.id;
        vbs.queenBountyTarget = true;
        bountyHolder = visitor;
        logs.push({
          id: makeEntryId(),
          category: 'gamemaker',
          text: `“OFF WITH THEIR HEAD!” Spotting unpainted white roses beside ${visitor.name} on the Queen’s Croquet Ground, the Queen of Hearts slaps a royal bounty right on ${visitor.name}!`,
          involvedIds: [visitor.id],
        });
        refreshTags(visitor);
      } else {
        injureSimple(visitor, 'Card-Soldier halberd graze');
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `CROQUET GROUND INSPECTION! Two-dimensional Hearts Card Soldiers catch ${visitor.name} trampling a painted rose hedge and nick ${getPronouns(
            visitor
          ).obj} with lacquered halberds before ${visitor.name} vaults a croquet hoop!`,
          involvedIds: [visitor.id],
        });
      }
    }
  }

  // Re-issue Queen's Bounty if cleared (rotates among crowd favorite, kill leader, Giant, or Croquet trespasser)
  if (bossAggro !== 'off' && !bountyHolder && living.length >= 2 && rng() < (bossAggro === 'tyrant' ? 0.82 : 0.56)) {
    const giantCandidate = living.find((t) => t.biomeState?.sizeState === 'giant');
    const killLeader = [...living].sort((a, b) => b.kills - a.kills)[0];
    const crowdFav = [...living].sort(
      (a, b) => (b.spotlightPopularityBonus ?? 0) + b.cha - ((a.spotlightPopularityBonus ?? 0) + a.cha)
    )[0];
    const chosen =
      giantCandidate && rng() < 0.45
        ? giantCandidate
        : killLeader && killLeader.kills > 0 && rng() < 0.5
        ? killLeader
        : crowdFav;
    sys.queenBountyTargetId = chosen.id;
    ensureTributeBiome(chosen).queenBountyTarget = true;
    bountyHolder = chosen;
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      text: `“OFF WITH THEIR HEAD!” Raising her flamingo scepter, the Queen of Hearts places a gleaming royal bounty on ${chosen.name}—sending her Hearts Card Guard marching after ${getPronouns(
        chosen
      ).obj}!`,
      involvedIds: [chosen.id],
    });
    refreshTags(chosen);
  }

  // Hearts Card Guard Patrol tracks the Queen's Bounty target
  sys.cardSoldiersLocation = state.finalEventOccurred
    ? 'cornucopia'
    : bountyHolder && rng() < 0.65
    ? bountyHolder.location
    : 'field';
  if (bossAggro !== 'off' && bountyHolder && bountyHolder.location === sys.cardSoldiersLocation && dayNumber >= 1 && rng() < (bossAggro === 'tyrant' ? 0.42 : 0.24)) {
    const guardPower = bountyHolder.str + bountyHolder.dex + (bountyHolder.weaponId !== 'fists' ? 2 : 0) + getWonderlandCombatBonus(bountyHolder);
    if (guardPower >= 7.5 && rng() < 0.62) {
      addPopularity(bountyHolder, 1.2);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `CARD GUARD DEFIED! Marching Hearts Card Soldiers corner bounty target ${bountyHolder.name} in ${locLabel(
          state,
          bountyHolder.location
        )}, but ${bountyHolder.name} scatters the lacquered deck like dominoes!`,
        involvedIds: [bountyHolder.id],
      });
    } else {
      injureSimple(bountyHolder, 'Hearts Card Guard halberd slash');
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `ROYAL CARD PATROL! Shouting “OFF WITH THEIR HEAD!”, the Queen’s Card Guard ambushes bounty target ${bountyHolder.name} in ${locLabel(
          state,
          bountyHolder.location
        )}, slashing ${getPronouns(bountyHolder).obj} before ${bountyHolder.name} breaks clear!`,
        involvedIds: [bountyHolder.id],
      });
    }
  }

  // --- E. Pool of Tears (lake) — Rinse Debuffs & Floating Corked DRINK ME Vials ---
  const tearVisitors = living.filter((t) => t.location === 'lake');
  if (tearVisitors.length > 0 && rng() < 0.30) {
    const swimmer =
      tearVisitors.find((t) => t.biomeState?.wonderlandGrinDazed) ??
      pick(tearVisitors, rng);
    const sbs = ensureTributeBiome(swimmer);
    if (sbs.wonderlandGrinDazed) {
      sbs.wonderlandGrinDazed = false;
      swimmer.thirst = Math.max(0, swimmer.thirst - 2);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `POOL OF TEARS CLARITY: Splashing cool brine across ${getPronouns(swimmer).poss} face beside the Pool of Tears, ${swimmer.name} shakes off Cheshire Grin-Daze and recovers clean Caucus-Race rations!`,
        involvedIds: [swimmer.id],
      });
      refreshTags(swimmer);
    } else if (potionMode !== 'off' && (!sbs.sizeState || sbs.sizeState === 'normal') && activeSizeCount < maxActiveSized && rng() < (potionMode === 'chaotic' ? 0.55 : 0.30)) {
      sbs.sizeState = 'tiny';
      sbs.sizeTurns = 2;
      swimmer.hunger = Math.max(0, swimmer.hunger - 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `CORKED BOTTLE IN THE POOL OF TEARS: ${swimmer.name} fishes a bobbing “DRINK ME” glass bottle from the shoreline—shrinking Tiny for 2 phases with an agile slip-away escape ready!`,
        involvedIds: [swimmer.id],
      });
      refreshTags(swimmer);
    } else {
      swimmer.hunger = Math.max(0, swimmer.hunger - 1);
      swimmer.thirst = Math.max(0, swimmer.thirst - 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `CAUCUS-RACE PRIZE: Drying off beside the Pool of Tears, ${swimmer.name} wins a bizarre Caucus-Race circle and pockets sweet comfits and bottled tea!`,
        involvedIds: [swimmer.id],
      });
    }
  }

  // --- F. Clickable Entity — The Cheshire Cat (Riddles & Capped Vanishing Buff) ---
  sys.cheshireLocation = state.finalEventOccurred
    ? 'cornucopia'
    : rng() < 0.55
    ? 'forest'
    : pick(OUTER_LOCS, rng);
  const activeVanishCount = living.filter((t) => t.biomeState?.wonderlandCheshireVanish).length;
  const maxActiveVanish = living.length >= 24 ? 2 : 1;
  const cheshireListeners = living.filter(
    (t) => t.location === sys.cheshireLocation && !t.biomeState?.wonderlandCheshireVanish
  );
  if (cheshireListeners.length > 0 && rng() < 0.28) {
    const listener = pick(cheshireListeners, rng);
    const lbs = ensureTributeBiome(listener);
    const riddleScore = listener.int + listener.cha + (listener.hasBiomeCraftedItem ? 1.2 : 0);
    if (activeVanishCount < maxActiveVanish && (riddleScore >= 7 || rng() < 0.34)) {
      lbs.wonderlandCheshireVanish = true;
      lbs.wonderlandGrinDazed = false;
      sys.cheshireRiddlesSolved = (sys.cheshireRiddlesSolved ?? 0) + 1;
      addPopularity(listener, 1.4);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `CHESHIRE CAT’S RIDDLE SOLVED! Perched upside-down on a glowing bough in ${locLabel(
          state,
          listener.location
        )}, the Cheshire Cat purrs at ${listener.name}’s clever answer and grants Cheshire Vanish (+1.1 Combat & fade-save chance)!`,
        involvedIds: [listener.id],
      });
      refreshTags(listener);
    } else {
      lbs.wonderlandGrinDazed = true;
      if (!state.finalEventOccurred && rng() < 0.45) {
        const dest = pick(ALL_LOCS.filter((l) => l !== listener.location), rng);
        listener.location = dest;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CHESHIRE CAT MISDIRECTION! Laughing as his body fades to a neon grin, the Cheshire Cat points ${listener.name} down a sideways path into ${locLabel(
            state,
            dest
          )}—leaving ${listener.name} Grin-Dazed (−1.0 Combat)!`,
          involvedIds: [listener.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CHESHIRE CAT’S RIDDLE FAILED! The Cheshire Cat’s floating neon grin circles ${listener.name} in ${locLabel(
            state,
            listener.location
          )}, leaving ${getPronouns(listener).obj} dizzy and Grin-Dazed (−1.0 Combat)!`,
          involvedIds: [listener.id],
        });
      }
      refreshTags(listener);
    }
  }

  // --- G. Clickable Roaming Boss — The Jabberwock (135 / 180 / 235 HP + Vorpal Snicker-Snack!) ---
  if (bossAggro !== 'off' && sys.jabberwockAlive !== false && dayNumber >= 1) {
    const jabMaxHp = getJabberwockMaxHp(state);
    const priorityPrey = living.filter(
      (t) => t.biomeState?.sizeState === 'giant' || t.biomeState?.queenBountyTarget
    );
    const stormy = Boolean(state.isFoggy || state.isThunderstormPhase || isNight);

    if (state.finalEventOccurred) {
      sys.jabberwockLocation = 'cornucopia';
    } else if (priorityPrey.length > 0 && (stormy || rng() < 0.56)) {
      sys.jabberwockLocation = pick(priorityPrey, rng).location;
    } else if (rng() < 0.58) {
      sys.jabberwockLocation = 'forest'; // Tulgey Wood lair
    } else {
      sys.jabberwockLocation = pick(OUTER_LOCS, rng);
    }

    const atLoc = living.filter((t) => t.location === sys.jabberwockLocation);
    const target =
      atLoc.find((t) => t.biomeState?.sizeState === 'giant') ??
      atLoc.find((t) => t.biomeState?.queenBountyTarget) ??
      atLoc.find((t) => t.weaponId === 'wond_vorpal_blade') ??
      (atLoc.length > 0 ? pick(atLoc, rng) : null);

    const baseEncounter =
      target?.weaponId === 'wond_vorpal_blade' || target?.biomeState?.sizeState === 'giant'
        ? 0.78
        : stormy
        ? 0.66
        : 0.48;
    const encounterChance =
      bossAggro === 'tyrant' ? Math.min(0.95, baseEncounter + 0.22) : baseEncounter;

    if (target && rng() < encounterChance) {
      const hasVorpal = target.weaponId === 'wond_vorpal_blade';
      const alliesHere = living.filter(
        (o) => o.id !== target.id && o.location === target.location && o.teamId && o.teamId === target.teamId
      );
      const weaponTier = target.weaponId !== 'fists' ? WEAPONS[target.weaponId]?.tier ?? 1 : 0;
      const fighterPower =
        target.str +
        target.dex +
        weaponTier +
        getWonderlandCombatBonus(target) +
        (hasVorpal ? 3.5 : 0) +
        (target.hasBiomeCraftedItem ? 1.2 : 0) +
        alliesHere.length * 2.0 -
        target.criticalInjuries.length * 1.8;
      const curHp = sys.jabberwockHp ?? jabMaxHp;

      if ((hasVorpal && rng() < 0.70) || (!hasVorpal && fighterPower >= 9.6 && rng() < 0.34)) {
        const baseDmg = hasVorpal
          ? 24 + fighterPower * 2.2 + rng() * 14
          : 16 + fighterPower * 1.8 + rng() * 10;
        const dmg = Math.round(hasVorpal ? baseDmg * 1.6 : baseDmg);
        const nextHp = Math.max(0, curHp - dmg);
        sys.jabberwockHp = nextHp;
        sys.jabberwockEnraged = nextHp > 0 && nextHp <= Math.round(jabMaxHp * 0.48);

        if (nextHp <= 0) {
          sys.jabberwockAlive = false;
          sys.jabberwockLocation = null;
          sys.jabberwockSlayerName = target.name;
          addPopularity(target, 4.5);
          if (!hasVorpal && !sys.wonderlandVorpalHolderId) {
            target.weaponId = 'wond_vorpal_blade';
            target.weaponPoisoned = false;
            sys.wonderlandVorpalHolderId = target.id;
            sys.wonderlandVorpalSpawned = true;
          }
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: hasVorpal
              ? `ONE, TWO! ONE, TWO! SNICKER-SNACK! Wielding the Vorpal Blade in ${locLabel(
                  state,
                  target.location
                )}, ${target.name} cleaves clean through the Jabberwock’s flaming jaws and leaves the dragon dead—returning galumphing back in Capitol triumph!`
              : `THE JABBERWOCK SLAIN! ${
                  alliesHere.length > 0 ? `${target.name} and ${alliesHere[0].name}` : target.name
                } topple the blazing-eyed Jabberwock in ${locLabel(state, target.location)}—earning legend status across Wonderland!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
          refreshTags(target);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: hasVorpal
              ? `SNICKER-SNACK STRIKE! ${target.name}’s Vorpal Blade carves a blazing ${dmg}-damage gash across the Jabberwock in ${locLabel(
                  state,
                  target.location
                )} (Jabberwock HP: ${nextHp}/${jabMaxHp})!`
              : `JABBERWOCK CLASH! Standing firm in ${locLabel(state, target.location)}, ${target.name}${
                  alliesHere.length > 0 ? ` and ${alliesHere[0].name}` : ''
                } chip through the Jabberwock’s scales for ${dmg} damage (HP: ${nextHp}/${jabMaxHp})!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
        }
      } else if (alliesHere.length > 0 && rng() < 0.44) {
        const rescuer = alliesHere[0];
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `JABBERWOCK RESCUE! As the Jabberwock’s jaws-that-bite snap toward ${target.name} in ${locLabel(
            state,
            target.location
          )}, ${rescuer.name} flings a blazing teacup between its eyes and yanks ${target.name} into the giant ferns!`,
          involvedIds: [target.id, rescuer.id],
        });
      } else if (
        (bossAggro === 'tyrant' || dayNumber >= 2) &&
        (bossAggro === 'tyrant' ||
          target.criticalInjuries.length >= 1 ||
          target.biomeState?.sizeState === 'giant' ||
          target.biomeState?.queenBountyTarget ||
          fighterPower < 7.2) &&
        rng() <
          Math.min(
            0.9,
            (target.criticalInjuries.length >= 1 ? 0.68 : hasVorpal ? 0.25 : 0.46) +
              (bossAggro === 'tyrant' ? 0.18 : 0)
          )
      ) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `JAWS THAT BITE, CLAWS THAT CATCH! With eyes of flame, the Jabberwock comes whiffling through ${locLabel(
            state,
            target.location
          )} and tears down ${target.name}!`,
          involvedIds: [target.id],
        });
        kill(target, 'slain by the Jabberwock', null, logs);
        if (!target.alive) {
          sys.jabberwockKills = (sys.jabberwockKills ?? 0) + 1;
          sys.jabberwockKilledNames = [...(sys.jabberwockKilledNames ?? []), target.name];
        }
      } else {
        injureSimple(target, 'Jabberwock flaming-claw gash');
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `JABBERWOCK SWOOP! Burbling furiously through ${locLabel(
            state,
            target.location
          )}, the Jabberwock rakes ${target.name} with razor talons before ${target.name} dives beneath a glowing toadstool!`,
          involvedIds: [target.id],
        });
      }
    }
  }
}

// ============================================================================
// BESPOKE WONDERLAND UNIQUE HAZARDS (REPLACES GENERIC HUNGER GAMES HAZARDS)
// ============================================================================

export function runWonderlandUniqueHazard(
  state: EngineState,
  victim: TributeState,
  logs: LogEntry[],
  cb: WonderlandHazardCallbacks
): boolean {
  if (!isWonderlandBiome(state.config.arenaThemeId)) return false;
  const { rng, makeEntryId, injure, kill } = cb;
  const p = getPronouns(victim);
  const loc = locLabel(state, victim.location);
  const bs = ensureTributeBiome(victim);
  const roll = rng();

  // 1. Looking-Glass Reversal
  if (roll < 0.28) {
    if (victim.int + victim.dex >= 7 && rng() < 0.56) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `LOOKING-GLASS REVERSAL: Mirrors ripple across ${loc}, flipping left to right—${victim.name} closes ${p.poss} eyes and walks cleanly backward out of the glass distortion!`,
        involvedIds: [victim.id],
      });
    } else {
      bs.wonderlandGrinDazed = true;
      injure(victim, 'blunt', (part) => `shattered Looking-Glass bruise across ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `LOOKING-GLASS REVERSAL! Reflections invert across ${loc}—${victim.name} crashes headlong through a trick mirror, emerging bruised and Grin-Dazed (−1.0 Combat)!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  // 2. Unlabeled Eat-Me / Drink-Me Mushroom Cap
  if (roll < 0.56) {
    if (victim.int >= 4 && rng() < 0.5) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `UNLABELED MUSHROOM SPORES: Spotting a glowing polka-dot cap puffing neon dust in ${loc}, ${victim.name} holds ${p.poss} breath and sidesteps the size-warping cloud!`,
        involvedIds: [victim.id],
      });
    } else {
      const nextSize: 'tiny' | 'giant' = rng() < 0.5 ? 'tiny' : 'giant';
      const allowSizeWarp = state.config.wonderlandPotionChaos !== 'off';
      if (allowSizeWarp) {
        bs.sizeState = nextSize;
        bs.sizeTurns = 2;
      }
      injure(victim, 'poison', (part) => `hallucinogenic Wonderland mushroom spores irritating ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: allowSizeWarp
          ? `UNLABELED MUSHROOM CAP! Inhaling turquoise toadstool spores in ${loc}, ${victim.name} sputters and abruptly warps ${
              nextSize === 'giant' ? 'Giant' : 'Tiny'
            } for 2 phases!`
          : `UNLABELED MUSHROOM CAP! Inhaling turquoise toadstool spores in ${loc}, ${victim.name} sputters through dizzying Wonderland poison!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  // 3. Card-Soldier Croquet Checkpoint Ambush
  if (roll < 0.80) {
    if (victim.dex >= 3 && rng() < 0.55) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `CARD-SOLDIER CHECKPOINT: Playing-card pikemen spring from the hedges of ${loc}, but ${victim.name} kicks over the Ace of Spades and topples the entire patrol like dominoes!`,
        involvedIds: [victim.id],
      });
    } else if (victim.criticalInjuries.length >= 2 && rng() < 0.25) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `CARD-SOLDIER EXECUTION! Surrounded by shrieking red-and-black playing-card halberdiers in ${loc}, a battered ${victim.name} is cut down under cries of “OFF WITH THEIR HEAD!”`,
        involvedIds: [victim.id],
      });
      kill(victim, 'cut down by Queen of Hearts Card Soldiers', null);
    } else {
      injure(victim, 'claw_gash', (part) => `razor playing-card halberd slice across ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `CARD-SOLDIER AMBUSH! Marching Hearts Card Soldiers leap from a rose arch in ${loc}, gashing ${victim.name} before ${p.subj} breaks through their paper flank!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  // 4. White Rabbit's Pocket-Watch Time-Skip
  if (victim.dex >= 3 && rng() < 0.52) {
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      text: `WHITE RABBIT’S TIME-SKIP: A colossal phantom pocket watch chimes thirteen above ${loc}, warping seconds into hours—${victim.name} sprints cleanly out of the golden distortion ring!`,
      involvedIds: [victim.id],
    });
  } else {
    victim.hunger = Math.min(5, victim.hunger + 1);
    victim.thirst = Math.min(5, victim.thirst + 1);
    injure(victim, 'blunt', (part) => `temporal whiplash strain along ${p.poss} ${part}`);
    logs.push({
      id: makeEntryId(),
      category: 'hazard',
      text: `WHITE RABBIT’S TIME-SKIP! Screaming “I’M LATE!”, a blur of white fur and brass gears tears through ${loc}—hurling ${victim.name} through a dizzying time-skip that drains ${p.poss} rations and bruises ${p.obj}!`,
      involvedIds: [victim.id],
    });
  }
  return true;
}

// ============================================================================
// LIVE ARENA MAP OVERLAY & CLICKABLE BOSS / ENTITY CARDS
// ============================================================================

export function buildWonderlandMapOverlay(
  state: EngineState,
  bossCardBuilder: (
    entityName: string,
    location: LocationId | null | undefined,
    fallback: { id: string; colorHex: string; detail: string; icon: string }
  ) => BossEntitySnapshot
): BiomeMapOverlayState | undefined {
  if (!isWonderlandBiome(state.config.arenaThemeId)) return undefined;
  const sys = state.biomeSystemState;
  const living = Object.values(state.tributes).filter((t) => t.alive);
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    if (!sectorOverlays[loc]!.badges.some((b) => b.label === label)) {
      sectorOverlays[loc]!.badges.push({ label, tone });
    }
  };

  const jabAlive = sys?.jabberwockAlive !== false;
  const jabMaxHp = getJabberwockMaxHp(state);
  const giantCount = living.filter((t) => t.biomeState?.sizeState === 'giant').length;
  const tinyCount = living.filter((t) => t.biomeState?.sizeState === 'tiny').length;
  const bountyTarget = sys?.queenBountyTargetId ? state.tributes[sys.queenBountyTargetId] : null;
  const vorpalHolder = sys?.wonderlandVorpalHolderId ? state.tributes[sys.wonderlandVorpalHolderId] : null;

  // 1. Clickable Roaming Boss — The Jabberwock
  if (jabAlive && sys?.jabberwockLocation) {
    const hp = sys.jabberwockHp ?? jabMaxHp;
    const enraged = Boolean(sys.jabberwockEnraged);
    const jabCard = bossCardBuilder('The Jabberwock', sys.jabberwockLocation, {
      id: 'jabberwock',
      colorHex: enraged ? '#EF4444' : '#EC4899',
      detail: `${hp}/${jabMaxHp} HP · Weak to Vorpal Blade`,
      icon: 'beast',
    });
    entities.push({
      id: 'jabberwock',
      name: enraged ? 'Enraged Jabberwock' : 'The Jabberwock',
      location: sys.jabberwockLocation,
      colorHex: enraged ? '#EF4444' : '#EC4899',
      icon: 'beast',
      detail: `${hp}/${jabMaxHp} HP`,
      bossCard: jabCard,
    });
    pushBadge(sys.jabberwockLocation, 'Jabberwock Prowling', 'danger');
  }

  // 2. Clickable Entity — Cheshire Cat
  if (sys?.cheshireLocation) {
    const cheshireCard = bossCardBuilder('Cheshire Cat', sys.cheshireLocation, {
      id: 'cheshire_cat',
      colorHex: '#A855F7',
      detail: 'Riddles · Grants Cheshire Vanish',
      icon: 'ghost',
    });
    entities.push({
      id: 'cheshire_cat',
      name: 'Cheshire Cat',
      location: sys.cheshireLocation,
      colorHex: '#A855F7',
      icon: 'ghost',
      detail: 'Riddle Sighting',
      bossCard: cheshireCard,
    });
  }

  // 3. Clickable Entity — Mad Hatter (Mad Tea-Party Pavilion)
  const hatterCard = bossCardBuilder('Mad Hatter', 'cornucopia', {
    id: 'mad_hatter',
    colorHex: '#22D3EE',
    detail: 'Unbirthday Tea · Change Places!',
    icon: 'ghost',
  });
  entities.push({
    id: 'mad_hatter',
    name: 'Mad Hatter',
    location: 'cornucopia',
    colorHex: '#22D3EE',
    icon: 'ghost',
    detail: 'Unbirthday Tea Party',
    bossCard: hatterCard,
  });

  // 4. Clickable Entity — Queen of Hearts' Card Guard
  const guardLoc = sys?.cardSoldiersLocation ?? 'field';
  const guardCard = bossCardBuilder('Queen of Hearts’ Card Guard', guardLoc, {
    id: 'card_guard',
    colorHex: '#F43F5E',
    detail: bountyTarget?.alive ? `Hunting ${bountyTarget.name}` : 'Patrolling Croquet Ground',
    icon: 'beast',
  });
  entities.push({
    id: 'card_guard',
    name: 'Hearts Card Guard',
    location: guardLoc,
    colorHex: '#F43F5E',
    icon: 'beast',
    detail: bountyTarget?.alive ? `Hunting ${bountyTarget.name}` : 'Croquet Patrol',
    bossCard: guardCard,
  });

  // Sector badges
  if (bountyTarget && bountyTarget.alive) {
    pushBadge(bountyTarget.location, `Queen’s Bounty: ${bountyTarget.name}`, 'danger');
  }
  if (vorpalHolder && vorpalHolder.alive && vorpalHolder.weaponId === 'wond_vorpal_blade') {
    pushBadge(vorpalHolder.location, `Vorpal Blade: ${vorpalHolder.name}`, 'magic');
  } else {
    pushBadge('forest', 'Vorpal Blade Hidden', 'magic');
  }
  pushBadge('cornucopia', 'Unbirthday Tea Party', 'info');
  pushBadge('field', 'Paint the Roses Red', 'warn');
  pushBadge('lake', 'Pool of Tears Rinse', 'info');

  const bannerTitle = jabAlive
    ? `Wonderland · Giant ${giantCount} · Tiny ${tinyCount} · Jabberwock ${sys?.jabberwockHp ?? jabMaxHp}/${jabMaxHp} HP`
    : `Wonderland · Jabberwock Slain by ${sys?.jabberwockSlayerName ?? 'Victor'} · Giant ${giantCount} · Tiny ${tinyCount}`;

  const bannerDetail = [
    bountyTarget?.alive ? `Queen’s Bounty: ${bountyTarget.name}` : 'Queen Scanning for Next Bounty',
    vorpalHolder?.alive ? `Vorpal Blade: ${vorpalHolder.name}` : 'Mythic Vorpal Blade Hidden in Tulgey Wood',
  ].join(' · ');

  return {
    bannerTitle,
    bannerDetail,
    entities,
    sectorOverlays,
  };
}
