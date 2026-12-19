import { ARENA_THEMES } from './arenaThemes';
import { SeasonStatsStore, SeasonTributeRecord } from './seasonStats';
import {
  ArenaThemeId,
  SimulationPage,
  TributeBadgeId,
  TributeSnapshot,
} from './types';

export const ALL_ARENA_BIOMES: ArenaThemeId[] = [
  'classic',
  'desert',
  'tundra',
  'jungle',
  'ruins',
];

export const ALL_13_ARENA_BIOMES: ArenaThemeId[] = Object.keys(
  ARENA_THEMES
) as ArenaThemeId[];

export type BadgeCategory =
  | 'victory'
  | 'combat'
  | 'social'
  | 'survival'
  | 'career'
  | 'meta';

export interface TributeBadgeDefinition {
  id: TributeBadgeId;
  name: string;
  description: string;
  category: BadgeCategory;
  scope: 'single_game' | 'career' | 'meta';
}

export const TRIBUTE_BADGE_DEFINITIONS: TributeBadgeDefinition[] = [
  // Victory & Survival
  {
    id: 'pacifist_victor',
    name: 'Pacifist Victor',
    description: 'Win a game with 0 kills.',
    category: 'victory',
    scope: 'single_game',
  },
  {
    id: 'bloodbath_champion',
    name: 'Bloodbath Champion',
    description:
      'Score at least 1 kill during the Bloodbath and be part of the winning party that claims and fully loots the Cornucopia.',
    category: 'victory',
    scope: 'single_game',
  },
  {
    id: 'unscathed_victor',
    name: 'Unscathed Victor',
    description: 'Win a game without ever receiving a critical injury.',
    category: 'victory',
    scope: 'single_game',
  },
  {
    id: 'against_all_odds',
    name: 'Against All Odds',
    description: 'Win a game after surviving 3 or more critical injuries.',
    category: 'victory',
    scope: 'single_game',
  },
  {
    id: 'underdog',
    name: 'Underdog',
    description: 'Win a game with a starting STR of 0 and a starting DEX of 0.',
    category: 'victory',
    scope: 'single_game',
  },
  {
    id: 'back_to_back_victor',
    name: 'Back-to-Back Victor',
    description: 'Win 2 games in a row.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'nine_lives',
    name: 'Nine Lives',
    description: 'Be spared 2 or more times in a single game.',
    category: 'survival',
    scope: 'single_game',
  },
  {
    id: 'ghost_in_the_woods',
    name: 'Ghost in the Woods',
    description: 'Reach the top 3 without ever being caught in a fight until the finale.',
    category: 'survival',
    scope: 'single_game',
  },

  // Combat, Traps & Cunning
  {
    id: 'apex_predator',
    name: 'Apex Predator',
    description: 'Score 10 or more kills in a single game.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'reaper',
    name: 'Reaper',
    description: 'Reach 100 or more career kills.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'even_fight',
    name: 'Then it is an Even Fight...',
    description: 'Win an outnumbered fight of 1v3 or worse.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'master_trapper',
    name: 'Master Trapper',
    description: 'Trap 2 or more tributes in a single game.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'this_tastes_funny',
    name: 'This Tastes... Funny',
    description: 'Successfully poison a rival or teammate using Nightlock berries.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'silver_tongued_devil',
    name: 'Silver-Tongued Devil',
    description: 'Persuade a team to let you join despite being hated by members of that team.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'mastermind',
    name: 'Mastermind',
    description:
      'Pull off a successful mutiny where the entire rest of the team turns on the previous leader and accepts you as the new leader.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'the_ultimate_price',
    name: 'The Ultimate Price',
    description: 'Sacrifice yourself to save a teammate or romantic partner.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'vengeance',
    name: 'Vengeance',
    description: 'Get revenge on a tribute who killed a former romantic partner.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'one_man_army',
    name: 'One Man Army',
    description: 'Achieve a combat score of 12 or more.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'king_of_the_sea',
    name: 'King of the Sea',
    description: 'Acquire a trident.',
    category: 'combat',
    scope: 'single_game',
  },
  {
    id: 'beast_slayer',
    name: 'Beast Slayer',
    description: 'Kill a bear in combat.',
    category: 'survival',
    scope: 'single_game',
  },
  {
    id: 'mercy',
    name: 'Mercy',
    description: 'Perform a mercy kill during a Final Event.',
    category: 'combat',
    scope: 'single_game',
  },

  // Romance, Social & Drama
  {
    id: 'star_crossed',
    name: 'Star-Crossed',
    description: 'Be part of a dual-victor ending or romantic standoff/mutual suicide in the finale.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'polycule_pioneer',
    name: 'Polycule Pioneer',
    description: 'Be part of a romantic relationship with 3 or more tributes.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'forbidden_love',
    name: 'Forbidden Love',
    description: 'Enter a romantic relationship with someone who previously killed a romantic partner of yours.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'life_of_the_party',
    name: 'Life of the Party',
    description: 'Participate in a team orgy.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'homewrecker',
    name: 'Homewrecker',
    description: 'Have an affair and get caught.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'super_secret_sex_scandal',
    name: 'Super Secret Sex Scandal',
    description: 'Have an affair that is never caught.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'public_enemy_1',
    name: 'Public Enemy #1',
    description: 'Be hated by 5 or more tributes at once in a single game.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'capitol_darling',
    name: 'Capitol Darling',
    description: 'Reach 30 or more peak popularity in a game.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'cupid',
    name: 'Cupid',
    description: 'Be involved in 3 or more romances in a single game.',
    category: 'social',
    scope: 'single_game',
  },
  {
    id: 'professional_sex_haver',
    name: 'Professional Sex Haver',
    description: 'Have sex 5 or more times in a single game.',
    category: 'social',
    scope: 'single_game',
  },

  // Wild & Rare Survival
  {
    id: 'lightning_rod',
    name: 'Lightning Rod',
    description: 'Get struck by lightning and die.',
    category: 'survival',
    scope: 'single_game',
  },
  {
    id: 'back_from_the_brink',
    name: 'Back from the Brink',
    description: 'Recover from having 3 insanity critical injuries at once using antipsychotic pills.',
    category: 'survival',
    scope: 'single_game',
  },
  {
    id: 'dumb_ways_to_die',
    name: 'Dumb Ways to Die',
    description: 'Receive a Darwin Award trophy.',
    category: 'survival',
    scope: 'single_game',
  },
  {
    id: 'the_trophy_badge',
    name: 'The Trophy Badge',
    description: 'Earn 10 or more trophies in a single game.',
    category: 'meta',
    scope: 'single_game',
  },

  // Career Milestones
  {
    id: 'super_seducer',
    name: 'Super Seducer',
    description: 'Be in 30 or more career romances.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'genghis_khan',
    name: 'Genghis Khan',
    description: 'Have sex 100 or more times across your career.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'scandalous',
    name: 'Scandalous',
    description: 'Have 10 or more career affairs.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'trophy_collector',
    name: 'Trophy Collector',
    description: 'Earn 100 or more career trophies.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'backstabber',
    name: 'Backstabber',
    description: 'Commit 10 or more career betrayals.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'the_top_1_percent',
    name: 'The Top 1%',
    description: 'Receive 5,000 or more total career sponsor funds.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'another_one',
    name: 'Another One',
    description: 'Win 5 or more career games.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'veteran',
    name: 'Veteran',
    description: 'Play in 50 or more career games.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'patron_saint',
    name: 'Patron Saint',
    description: 'Perform 50 or more career good deeds.',
    category: 'career',
    scope: 'career',
  },
  {
    id: 'antichrist',
    name: 'Antichrist',
    description: 'Commit 50 or more career bad deeds.',
    category: 'career',
    scope: 'career',
  },

  // New Feature Badges
  {
    id: 'perfect_twelve',
    name: 'Perfect Twelve',
    description: 'Earn a perfect 12/12 evaluation score in Pre-Game Training.',
    category: 'survival',
    scope: 'single_game',
  },
  {
    id: 'zero_to_hero',
    name: 'From Zero to Hero',
    description: 'Earn a 0/12 evaluation score in Pre-Game Training and still win the Hunger Games.',
    category: 'victory',
    scope: 'single_game',
  },
  {
    id: 'all_star_victor',
    name: 'All-Star Victor',
    description: 'Win a Victor Quell populated entirely with past champions.',
    category: 'victory',
    scope: 'single_game',
  },
  {
    id: 'jungle_apex',
    name: 'Jungle Apex',
    description: 'Survive 3 or more predator encounters in a single Tropical Jungle game.',
    category: 'survival',
    scope: 'single_game',
  },
  {
    id: 'biome_specialist',
    name: 'Biome Specialist',
    description: 'Win games across 3 or more different arena biomes over your career.',
    category: 'career',
    scope: 'career',
  },

  // Meta Badge
  {
    id: 'the_badge_badge',
    name: 'The Badge Badge',
    description: 'Earn all 50 other tribute badges.',
    category: 'meta',
    scope: 'meta',
  },
];

export const TRIBUTE_BADGE_MAP: Record<TributeBadgeId, TributeBadgeDefinition> =
  TRIBUTE_BADGE_DEFINITIONS.reduce((acc, def) => {
    acc[def.id] = def;
    return acc;
  }, {} as Record<TributeBadgeId, TributeBadgeDefinition>);

export const ALL_NON_META_BADGE_IDS: TributeBadgeId[] = TRIBUTE_BADGE_DEFINITIONS.filter(
  (b) => b.id !== 'the_badge_badge'
).map((b) => b.id);

export const VALID_TRIBUTE_BADGE_IDS = new Set<string>(
  TRIBUTE_BADGE_DEFINITIONS.map((b) => b.id)
);

export function sanitizeBadgeList(raw: unknown): TributeBadgeId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<TributeBadgeId>();
  const out: TributeBadgeId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_TRIBUTE_BADGE_IDS.has(item)) {
      const id = item as TributeBadgeId;
      if (!seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

export function evaluateSingleGameBadgesForTribute(params: {
  snapshot: TributeSnapshot;
  isWin: boolean;
  placement: number;
  gameRomances: number;
  gameSex: number;
  gameTrophies: number;
  wonDarwinAward: boolean;
  isFullVictorQuell?: boolean;
}): TributeBadgeId[] {
  const {
    snapshot: t,
    isWin,
    placement,
    gameRomances,
    gameSex,
    gameTrophies,
    wonDarwinAward,
    isFullVictorQuell,
  } = params;
  const s = t.gameBadgeStats;
  const earned: TributeBadgeId[] = [];
  const add = (id: TributeBadgeId) => {
    if (!earned.includes(id)) earned.push(id);
  };

  if (isWin && t.kills === 0) add('pacifist_victor');
  if (s && s.bloodbathKills >= 1 && s.wonBloodbathFullLoot) add('bloodbath_champion');
  if (isWin && s && s.criticalInjuriesReceived === 0) add('unscathed_victor');
  if (isWin && s && s.criticalInjuriesReceived >= 3) add('against_all_odds');
  if (isWin && t.initialStr === 0 && t.initialDex === 0) add('underdog');
  if (s && s.timesSpared >= 2) add('nine_lives');
  if (placement <= 3 && s && !s.foughtBeforeFinale) add('ghost_in_the_woods');
  if (t.kills >= 10) add('apex_predator');
  if (s?.wonOutnumbered1v3Plus) add('even_fight');
  if (s && s.tributesTrapped >= 2) add('master_trapper');
  if (s?.poisonedWithNightlock) add('this_tastes_funny');
  if (s?.joinedHatedTeam) add('silver_tongued_devil');
  if (s?.fullMutinyTakeover) add('mastermind');
  if (s?.selfSacrificed) add('the_ultimate_price');
  if (s?.starCrossedFinale) add('star_crossed');
  if (s?.inPolycule3Plus) add('polycule_pioneer');
  if (s?.inLoverKillerRomance) add('forbidden_love');
  if (s && s.orgyCount >= 1) add('life_of_the_party');
  if (s?.caughtInAffair) add('homewrecker');
  if (s?.uncaughtAffair) add('super_secret_sex_scandal');
  if (s && s.maxSimultaneousHaters >= 5) add('public_enemy_1');
  if (s && s.highestPopularity >= 30) add('capitol_darling');
  if (s?.mercyKilledInFinalEvent) add('mercy');
  if (s?.struckByLightning) add('lightning_rod');
  if (s?.killedBear) add('beast_slayer');
  if (s?.recoveredFrom3Insanity) add('back_from_the_brink');
  if (s && s.highestCombatScore >= 12) add('one_man_army');
  if (s?.acquiredTrident) add('king_of_the_sea');
  if (gameRomances >= 3) add('cupid');
  if (gameSex >= 5) add('professional_sex_haver');
  if (gameTrophies >= 10) add('the_trophy_badge');
  if (wonDarwinAward) add('dumb_ways_to_die');
  if (s?.avengedLover) add('vengeance');
  const tScore = s?.trainingScore ?? t.trainingScore;
  if (tScore === 12) add('perfect_twelve');
  if (isWin && tScore === 0) add('zero_to_hero');
  if (isWin && isFullVictorQuell) add('all_star_victor');
  if (s && (s.junglePredatorsSurvived ?? 0) >= 3) add('jungle_apex');

  return earned;
}

export function applyCareerBadgesToRecord(rec: SeasonTributeRecord): TributeBadgeId[] {
  const set = new Set<TributeBadgeId>(sanitizeBadgeList(rec.badges));

  if ((rec.bestWinStreak ?? 0) >= 2 || (rec.currentWinStreak ?? 0) >= 2) {
    set.add('back_to_back_victor');
  }
  if ((rec.bestSingleGameKills ?? 0) >= 10) set.add('apex_predator');
  if (rec.totalKills >= 100) set.add('reaper');
  if ((rec.bestSingleGameRomances ?? 0) >= 3) set.add('cupid');
  if (rec.totalRomances >= 30) set.add('super_seducer');
  if ((rec.bestSingleGameSex ?? 0) >= 5) set.add('professional_sex_haver');
  if ((rec.totalSex ?? 0) >= 100) set.add('genghis_khan');
  if ((rec.totalAffairs ?? 0) >= 10) set.add('scandalous');
  if ((rec.totalTrophies ?? 0) >= 100) set.add('trophy_collector');
  if (rec.totalBetrayals >= 10) set.add('backstabber');
  if ((rec.totalFundsReceived ?? 0) >= 5000) set.add('the_top_1_percent');
  if (rec.wins >= 5) set.add('another_one');
  if (rec.gamesPlayed >= 50) set.add('veteran');
  if ((rec.totalGoodDeeds ?? 0) >= 50) set.add('patron_saint');
  if ((rec.totalBadDeeds ?? 0) >= 50) set.add('antichrist');
  if ((rec.bestSingleGameTrophies ?? 0) >= 10) set.add('the_trophy_badge');
  if ((rec.bestPeakPopularity ?? 0) >= 30) set.add('capitol_darling');
  if ((rec.bestPeakCombatScore ?? 0) >= 12) set.add('one_man_army');
  if ((rec.maxSimultaneousHaters ?? 0) >= 5) set.add('public_enemy_1');
  if ((rec.winningBiomes?.length ?? 0) >= 3) set.add('biome_specialist');

  // The Badge Badge: earned when all 50 other badges are owned
  if (ALL_NON_META_BADGE_IDS.every((id) => set.has(id))) {
    set.add('the_badge_badge');
  }

  const ordered = TRIBUTE_BADGE_DEFINITIONS.map((b) => b.id).filter((id) => set.has(id));
  rec.badges = ordered;
  return ordered;
}

// ============================================================
// USER ACHIEVEMENTS
// ============================================================

export type AchievementCategory =
  | 'endings'
  | 'romance_drama'
  | 'combat_chaos'
  | 'arena_milestones'
  | 'tribute_badges'
  | 'meta';

export interface UserAchievementDefinition {
  id: string;
  name: string;
  description: string;
  lockedDescription?: string;
  secret?: boolean;
  category: AchievementCategory;
  categories?: AchievementCategory[];
  linkedBadgeId?: TributeBadgeId;
}

export function getAchievementCategories(
  def: UserAchievementDefinition
): AchievementCategory[] {
  const cats: AchievementCategory[] = [def.category];
  if (def.categories) {
    for (const c of def.categories) {
      if (!cats.includes(c)) cats.push(c);
    }
  }
  if (def.linkedBadgeId && !cats.includes('tribute_badges')) {
    cats.push('tribute_badges');
  }
  return cats;
}

export function getAchievementDisplayDescription(
  def: UserAchievementDefinition,
  isUnlocked: boolean
): string {
  if (isUnlocked) return def.description;
  return def.lockedDescription ?? def.description;
}

export const ALL_FINAL_EVENT_TYPES = [
  'mutts',
  'lizard_mutts',
  'dome',
  'flood',
  'birds',
  'blizzard',
] as const;

export const ALL_TROPHY_IDS = [
  'serial_killer',
  'pin_cushion',
  'nomad',
  'war_machine',
  'wimp',
  'socialite',
  'the_great_betrayer',
  'horndog',
  'heartthrob',
  'cheater',
  'fan_favorite',
  'piggy_bank',
  'cursed',
  'the_french',
  'worm',
  'pig',
  'the_hunger_game',
  'fish',
  'raisin',
  'the_black_knight',
  'wendell',
  'psycho',
  'arsonist',
  'lightning_rod',
  'silver_tongue',
  'heartbreaker',
  'saint',
  'sinner',
  'darwin_award',
  'the_trophy_trophy',
] as const;

// Badges that already have a dedicated named achievement in the core list below
const BADGES_COVERED_BY_NAMED_ACHIEVEMENTS = new Set<TributeBadgeId>([
  'even_fight', // David vs. Goliath
  'the_ultimate_price', // Ultimate Sacrifice
  'polycule_pioneer', // Three's a Crowd
  'forbidden_love', // Enemies to Lovers
  'life_of_the_party', // Uninhibited Camp
  'mercy', // Mercy in the Madness
  'beast_slayer', // Top of the Food Chain
  'lightning_rod', // Smite Me
  'perfect_twelve', // Perfect Twelve
  'zero_to_hero', // From Zero to Hero
  'all_star_victor', // Catching Fire
  'jungle_apex', // Jungle Apex
  'biome_specialist', // Biome Specialist
  'the_trophy_badge', // The Trophy Badge Achievement
  'the_badge_badge', // The Badge Achievement
]);

const CORE_ACHIEVEMENTS: UserAchievementDefinition[] = [
  // Rare & Dramatic Endings
  {
    id: 'no_victor',
    name: 'No Victor',
    description: 'Finish a game where everyone dies and there is no victor.',
    category: 'endings',
  },
  {
    id: 'star_crossed_victors',
    name: 'Star-Crossed Victors',
    description: 'Have two tributes crowned joint victors (via the two-victor rule or dual-suicide bluff).',
    category: 'endings',
  },
  {
    id: 'double_tragedy',
    name: 'Double Tragedy',
    description: 'Witness a backfired mutual suicide or simultaneous final-two death.',
    category: 'endings',
  },
  {
    id: 'tragic_polycule',
    name: 'Tragic Polycule',
    description: 'Have 3 or more remaining tributes all in the same romance forced to turn on each other in the finale.',
    category: 'endings',
  },
  {
    id: 'the_standoff',
    name: 'The Standoff',
    description: 'Witness the final two refuse to fight and sit out a hunger/thirst standoff.',
    category: 'endings',
  },
  {
    id: 'bloodbath_massacre',
    name: 'Bloodbath Massacre',
    description: 'Have 40+ tributes or 50%+ of tributes die during the Bloodbath.',
    category: 'endings',
  },

  // Romance & Team Drama
  {
    id: 'uninhibited_camp',
    name: 'Uninhibited Camp',
    description: 'Have a team orgy occur in one of your games.',
    category: 'romance_drama',
    linkedBadgeId: 'life_of_the_party',
  },
  {
    id: 'encore_performance',
    name: 'Encore Performance',
    description: 'Have a team hold a repeat orgy in the same game.',
    category: 'romance_drama',
  },
  {
    id: 'twos_company',
    name: "Two's Company",
    description: 'Have 2 tributes form a romantic relationship in a game.',
    category: 'romance_drama',
  },
  {
    id: 'threes_a_crowd',
    name: "Three's a Crowd",
    description: 'Have 3 tributes in a romantic relationship together.',
    category: 'romance_drama',
    linkedBadgeId: 'polycule_pioneer',
  },
  {
    id: 'fours_a_party',
    name: "Four's a Party",
    description: 'Have 4 or more tributes in a romantic relationship together.',
    category: 'romance_drama',
  },
  {
    id: 'enemies_to_lovers',
    name: 'Enemies to Lovers',
    description: 'Have a tribute enter a romance with the person who killed their previous romantic partner.',
    category: 'romance_drama',
    linkedBadgeId: 'forbidden_love',
  },
  {
    id: 'forgive_and_forget',
    name: 'Forgive and Forget',
    description: "Have a tribute persuade a team to let them join even though they killed a member's romantic partner.",
    category: 'romance_drama',
  },
  {
    id: 'forgiveness',
    name: 'Forgiveness',
    description: "Have a tribute who killed another tribute's romantic partner apologize and have the apology accepted.",
    category: 'romance_drama',
  },
  {
    id: 'courtroom_drama',
    name: 'Courtroom Drama',
    description: "Have a team tie-vote pass because the leader refuses to count the accused tribute's vote.",
    category: 'romance_drama',
  },
  {
    id: 'anything_for_love',
    name: 'Anything for Love',
    description: 'Have a sentenced tribute and their romantic partner fight back together against an attempted team execution.',
    category: 'romance_drama',
  },
  {
    id: 'red_wedding',
    name: 'Red Wedding',
    description: 'Have a night betrayal kill 3 or more teammates in a single night.',
    category: 'romance_drama',
  },
  {
    id: 'seriously',
    name: 'Seriously?',
    description: 'Turn on the Herpes game variable and have a tribute transmit Herpes to another tribute.',
    category: 'romance_drama',
  },

  // Combat, Sacrifices & Chaos
  {
    id: 'ultimate_sacrifice',
    name: 'Ultimate Sacrifice',
    description: 'Have a tribute sacrifice themselves to save an ally or romantic partner.',
    category: 'combat_chaos',
    linkedBadgeId: 'the_ultimate_price',
  },
  {
    id: 'friendly_fire',
    name: 'Friendly Fire',
    description: 'Witness a tribute accidentally kill their own teammate during an outnumbered brawl.',
    category: 'combat_chaos',
  },
  {
    id: 'david_vs_goliath',
    name: 'David vs. Goliath',
    description: 'Watch a solo tribute win a 1v3 (or worse) fight.',
    category: 'combat_chaos',
    linkedBadgeId: 'even_fight',
  },
  {
    id: 'must_have_been_something_i_ate',
    name: 'Must Have Been Something I Ate',
    description: 'Have a tribute die after eating Nightlock berries.',
    category: 'combat_chaos',
  },
  {
    id: 'mercy_in_the_madness',
    name: 'Mercy in the Madness',
    description: 'Witness a mercy kill during the Final Event.',
    category: 'combat_chaos',
    linkedBadgeId: 'mercy',
  },
  {
    id: 'caught_red_handed',
    name: 'Caught Red-Handed',
    description: 'Have a camp thief caught stealing and killed.',
    category: 'combat_chaos',
  },
  {
    id: 'cockroach',
    name: 'Cockroach',
    description:
      'Have a tribute defect from their team and join the opposing team during an encounter or at the start of combat.',
    category: 'combat_chaos',
  },
  {
    id: 'badge_beast_slayer',
    name: 'Top of the Food Chain',
    description: 'Have tributes successfully kill a bear.',
    category: 'combat_chaos',
    linkedBadgeId: 'beast_slayer',
  },

  // Arena Events & Simulator Milestones
  {
    id: 'smite_me',
    name: 'Smite Me',
    description: 'Have a tribute get struck by lightning.',
    category: 'arena_milestones',
    linkedBadgeId: 'lightning_rod',
  },
  {
    id: 'full_house',
    name: 'Full House',
    description: 'Complete a 104-tribute (13 districts × 8) game from start to finish.',
    category: 'arena_milestones',
  },
  {
    id: 'games_tier_1',
    name: 'The First Annual Hunger Games',
    description: 'Complete 1 total game.',
    category: 'arena_milestones',
  },
  {
    id: 'games_tier_5',
    name: 'Veteran Gamemaker',
    description: 'Complete 5 total games.',
    category: 'arena_milestones',
  },
  {
    id: 'games_tier_10',
    name: 'Seneca Crane',
    description: 'Complete 10 total games.',
    category: 'arena_milestones',
  },
  {
    id: 'games_tier_25',
    name: 'Quarter Quell',
    description: 'Complete 25 total games.',
    category: 'arena_milestones',
  },
  {
    id: 'games_tier_100',
    name: 'Coriolanus Snow',
    description: 'Complete 100 total games.',
    category: 'arena_milestones',
  },
  {
    id: 'season_historian',
    name: 'Season Historian',
    description: 'Export a roster or individual tribute file.',
    category: 'arena_milestones',
  },
  {
    id: 'surviving_the_apocalypse',
    name: 'Surviving the Apocalypse',
    description: 'Witness every type of Final Event across your games (mutts, lizard mutts, dome, flood, birds, blizzard).',
    category: 'arena_milestones',
  },
  {
    id: 'around_the_world',
    name: 'Around the World',
    description: 'Complete a game in all 5 arena biomes (Classic, Desert, Tundra, Jungle, and Ruins).',
    category: 'arena_milestones',
  },
  {
    id: 'red_dawn',
    name: 'Red Dawn',
    description: 'Witness a Blood Moon occur during a game.',
    category: 'arena_milestones',
  },
  {
    id: 'dire_slayer',
    name: 'Dire Slayer',
    description:
      'Have a tribute or team slay a Blood Moon apex predator (Dire Wolf, Dire Jackal, or Shadow Panther).',
    category: 'combat_chaos',
  },
  {
    id: 'blood_moon_butcher',
    name: 'Blood Moon Butcher',
    description: 'Have a single tribute kill 3 or more tributes during a Blood Moon in one game.',
    category: 'combat_chaos',
  },
  {
    id: 'perfect_twelve',
    name: 'Perfect Twelve',
    description: 'Have a tribute earn the "Perfect Twelve" badge (12/12 in Pre-Game Training).',
    category: 'arena_milestones',
    linkedBadgeId: 'perfect_twelve',
  },
  {
    id: 'zero_to_hero',
    name: 'From Zero to Hero',
    description: 'Have a tribute earn the "From Zero to Hero" badge (0/12 in Pre-Game Training and win the Games).',
    category: 'endings',
    linkedBadgeId: 'zero_to_hero',
  },
  {
    id: 'catching_fire',
    name: 'Catching Fire',
    description: 'Have a tribute win a Victor Quell populated entirely with past champions.',
    category: 'endings',
    linkedBadgeId: 'all_star_victor',
  },
  {
    id: 'puppet_master',
    name: 'Puppet Master',
    description: 'Trigger Weather Control, an Arena Event, a Supply Drop, and the Two-Victor Decree in a single Gamemaker Mode game.',
    category: 'arena_milestones',
  },
  {
    id: 'jungle_apex',
    name: 'Jungle Apex',
    description: 'Have a tribute earn the "Jungle Apex" badge (survive 3+ predator encounters in one Tropical Jungle game).',
    category: 'combat_chaos',
    linkedBadgeId: 'jungle_apex',
  },
  {
    id: 'biome_specialist',
    name: 'Biome Specialist',
    description: 'Have a tribute earn the "Biome Specialist" badge (win across 3+ different arena biomes).',
    category: 'arena_milestones',
    linkedBadgeId: 'biome_specialist',
  },
  {
    id: 'hot_together',
    name: 'Hot Together',
    description:
      'Have a romantic couple who fell in love during Pre-Game Training win the Games together under the Two-Victor Rule.',
    category: 'endings',
  },
  {
    id: 'blood_moon_betrayal',
    name: 'The Blood Moon Made Me Do It',
    description:
      'Witness an ally or romantic partner betray and kill their teammate during a Blood Moon.',
    category: 'romance_drama',
  },
  {
    id: 'side_piece',
    name: 'A Side Piece for the Side Piece',
    description:
      'Have a single tribute juggle 3 or more overlapping romances and secret affairs at once in one game.',
    category: 'romance_drama',
  },
  {
    id: 'et_tu_brute',
    name: 'Et Tu, Brute?',
    description: 'Witness a team overthrow and kill its own leader in a mutiny.',
    category: 'romance_drama',
  },
  {
    id: 'against_the_elements',
    name: 'Against the Elements',
    description: 'Have a tribute survive 3 or more Arena Events in a single game.',
    category: 'arena_milestones',
  },
  {
    id: 'cold_blooded_survivor',
    name: 'Cold-Blooded Survivor',
    description:
      'Have at least 1 tribute survive a Frozen Tundra night that is both a Freezing Night and a Hailstorm.',
    category: 'arena_milestones',
  },
  {
    id: 'long_haul',
    name: 'Long Haul',
    description: 'Complete a game lasting 20 or more days.',
    category: 'endings',
  },
  {
    id: 'quickie',
    name: 'Quickie',
    description: 'Complete a game that ends before Day 2.',
    category: 'endings',
  },
  {
    id: 'karmas_wrath',
    name: "Karma's Wrath",
    description:
      'Have a tribute with deeply negative Karma die to a random hazard, trap, or storm strike.',
    category: 'combat_chaos',
  },
  {
    id: 'the_mockingjay',
    name: 'The Mockingjay',
    description:
      'Have a past champion survive a Gamemaker-triggered Arena Event or Gamemaker-queued hostile encounter and win the game.',
    category: 'endings',
  },
  {
    id: 'desert_phantom',
    name: 'Desert Phantom',
    description: 'Complete a game in the Scorched Desert biome.',
    category: 'arena_milestones',
  },
  {
    id: 'frostborn',
    name: 'Frostborn',
    description: 'Complete a game in the Frozen Tundra biome.',
    category: 'arena_milestones',
  },
  {
    id: 'jungle_stalker',
    name: 'Jungle Stalker',
    description: 'Complete a game in the Tropical Jungle biome.',
    category: 'arena_milestones',
  },
  {
    id: 'urban_ghost',
    name: 'Urban Ghost',
    description: 'Complete a game in the Ruined Metropolis biome.',
    category: 'arena_milestones',
  },
  {
    id: 'natural_selection',
    name: 'Natural Selection',
    description:
      'Witness a tribute walk straight into the arena perimeter barrier while changing locations or fleeing.',
    category: 'combat_chaos',
  },
  {
    id: 'the_first_man',
    name: 'The First Man',
    description: 'Name a tribute "Adam".',
    lockedDescription: 'The conditions for unlocking this achievement are a secret.',
    secret: true,
    category: 'arena_milestones',
  },
];

const BADGE_SECONDARY_CATEGORIES: Partial<Record<TributeBadgeId, AchievementCategory[]>> = {
  pacifist_victor: ['endings'],
  unscathed_victor: ['endings'],
  against_all_odds: ['endings'],
  underdog: ['endings'],
  star_crossed: ['endings', 'romance_drama'],
  bloodbath_champion: ['combat_chaos'],
  apex_predator: ['combat_chaos'],
  reaper: ['combat_chaos'],
  master_trapper: ['combat_chaos'],
  this_tastes_funny: ['combat_chaos'],
  vengeance: ['combat_chaos', 'romance_drama'],
  one_man_army: ['combat_chaos'],
  king_of_the_sea: ['combat_chaos'],
  nine_lives: ['combat_chaos'],
  dumb_ways_to_die: ['combat_chaos'],
  silver_tongued_devil: ['romance_drama'],
  mastermind: ['romance_drama'],
  homewrecker: ['romance_drama'],
  super_secret_sex_scandal: ['romance_drama'],
  public_enemy_1: ['romance_drama'],
  cupid: ['romance_drama'],
  professional_sex_haver: ['romance_drama'],
  super_seducer: ['romance_drama'],
  genghis_khan: ['romance_drama'],
  scandalous: ['romance_drama'],
  backstabber: ['romance_drama'],
  back_to_back_victor: ['arena_milestones'],
  ghost_in_the_woods: ['arena_milestones'],
  capitol_darling: ['arena_milestones'],
  back_from_the_brink: ['arena_milestones'],
  trophy_collector: ['arena_milestones'],
  the_top_1_percent: ['arena_milestones'],
  another_one: ['arena_milestones'],
  veteran: ['arena_milestones'],
  patron_saint: ['arena_milestones'],
  antichrist: ['arena_milestones'],
};

// Auto-generate matching achievements for every tribute badge not already covered above
const BADGE_MIRROR_ACHIEVEMENTS: UserAchievementDefinition[] = TRIBUTE_BADGE_DEFINITIONS.filter(
  (b) => !BADGES_COVERED_BY_NAMED_ACHIEVEMENTS.has(b.id)
).map((b) => ({
  id: `badge_${b.id}`,
  name: b.name,
  description: `Have a tribute earn the "${b.name}" badge: ${b.description}`,
  category: 'tribute_badges' as const,
  categories: BADGE_SECONDARY_CATEGORIES[b.id],
  linkedBadgeId: b.id,
}));

const META_ACHIEVEMENTS: UserAchievementDefinition[] = [
  {
    id: 'the_trophy_achievement',
    name: 'The Trophy Achievement',
    description: 'Have at least 1 of every end-of-game trophy appear in the results screen at some point.',
    category: 'meta',
  },
  {
    id: 'the_trophy_badge_achievement',
    name: 'The Trophy Badge Achievement',
    description: 'Have a tribute earn "The Trophy Badge" badge (10+ trophies in a single game).',
    category: 'meta',
    linkedBadgeId: 'the_trophy_badge',
  },
  {
    id: 'the_badge_achievement',
    name: 'The Badge Achievement',
    description: 'Have a tribute earn "The Badge Badge" badge (all other tribute badges).',
    category: 'meta',
    linkedBadgeId: 'the_badge_badge',
  },
  {
    id: 'the_achievement_achievement',
    name: 'The Achievement Achievement',
    description: 'Unlock every other achievement in the game.',
    category: 'meta',
  },
];

export const USER_ACHIEVEMENT_DEFINITIONS: UserAchievementDefinition[] = [
  ...CORE_ACHIEVEMENTS,
  ...BADGE_MIRROR_ACHIEVEMENTS,
  ...META_ACHIEVEMENTS,
];

export const ALL_NON_META_ACHIEVEMENT_IDS: string[] = USER_ACHIEVEMENT_DEFINITIONS.filter(
  (a) => a.id !== 'the_achievement_achievement'
).map((a) => a.id);

export function hasAllTributeBadges(badges: TributeBadgeId[] | undefined): boolean {
  if (!badges || badges.length === 0) return false;
  const owned = new Set(badges);
  if (owned.has('the_badge_badge')) return true;
  return TRIBUTE_BADGE_DEFINITIONS.every(
    (b) => b.id === 'the_badge_badge' || owned.has(b.id)
  );
}

export type SeenEndingType = 'solo' | 'dual' | 'none';

export interface UserAchievementsStore {
  unlocked: Record<string, string>; // achievementId -> ISO timestamp
  unlockedGameNumbers?: Record<string, number>; // achievementId -> game number when unlocked
  gamesCompleted: number;
  recordedGameIds: string[];
  seenFinalEvents: string[];
  seenTrophyIds: string[];
  completedBiomes?: ArenaThemeId[];
  unlockedThemeIds?: string[];
  seenEndingTypes?: SeenEndingType[];
}

const ACHIEVEMENTS_STORAGE_KEY = 'uhg_user_achievements_v1';

export function createEmptyAchievementsStore(): UserAchievementsStore {
  return {
    unlocked: {},
    unlockedGameNumbers: {},
    gamesCompleted: 0,
    recordedGameIds: [],
    seenFinalEvents: [],
    seenTrophyIds: [],
    completedBiomes: [],
    unlockedThemeIds: [],
    seenEndingTypes: [],
  };
}

export function loadUserAchievements(): UserAchievementsStore {
  try {
    const raw = window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return createEmptyAchievementsStore();
    const parsed = JSON.parse(raw) as Partial<UserAchievementsStore>;
    if (!parsed || typeof parsed !== 'object') return createEmptyAchievementsStore();
    const unlockedGameNumbers: Record<string, number> = {};
    if (parsed.unlockedGameNumbers && typeof parsed.unlockedGameNumbers === 'object') {
      for (const [k, v] of Object.entries(parsed.unlockedGameNumbers)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          unlockedGameNumbers[k] = v;
        }
      }
    }
    const validEndings = new Set<SeenEndingType>(['solo', 'dual', 'none']);
    return {
      unlocked:
        parsed.unlocked && typeof parsed.unlocked === 'object' ? { ...parsed.unlocked } : {},
      unlockedGameNumbers,
      gamesCompleted:
        typeof parsed.gamesCompleted === 'number' && parsed.gamesCompleted >= 0
          ? parsed.gamesCompleted
          : 0,
      recordedGameIds: Array.isArray(parsed.recordedGameIds) ? [...parsed.recordedGameIds] : [],
      seenFinalEvents: Array.isArray(parsed.seenFinalEvents) ? [...parsed.seenFinalEvents] : [],
      seenTrophyIds: Array.isArray(parsed.seenTrophyIds) ? [...parsed.seenTrophyIds] : [],
      completedBiomes: Array.isArray(parsed.completedBiomes)
        ? Array.from(new Set(parsed.completedBiomes))
        : [],
      unlockedThemeIds: Array.isArray(parsed.unlockedThemeIds)
        ? Array.from(
            new Set(
              parsed.unlockedThemeIds.filter(
                (id): id is string => typeof id === 'string' && id.trim().length > 0
              )
            )
          )
        : [],
      seenEndingTypes: Array.isArray(parsed.seenEndingTypes)
        ? Array.from(
            new Set(
              parsed.seenEndingTypes.filter((e): e is SeenEndingType =>
                validEndings.has(e as SeenEndingType)
              )
            )
          )
        : [],
    };
  } catch {
    return createEmptyAchievementsStore();
  }
}

export function saveUserAchievements(store: UserAchievementsStore): void {
  try {
    window.localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetUserAchievements(): UserAchievementsStore {
  const empty = createEmptyAchievementsStore();
  saveUserAchievements(empty);
  return empty;
}

export interface ExportedThemeUnlockInfo {
  unlockedThemeIds: string[];
  completedBiomes: ArenaThemeId[];
  activeThemeId?: string;
}

export interface ExportedAchievementsPayload {
  format: 'uhg-achievements-v1' | 'uhg-achievements-v2';
  exportedAt: string;
  store: UserAchievementsStore;
  themes?: ExportedThemeUnlockInfo;
}

export function exportUserAchievementsJson(
  store: UserAchievementsStore,
  themeInfo?: ExportedThemeUnlockInfo
): string {
  const validBiomeSet = new Set<string>(Object.keys(ARENA_THEMES));
  const combinedCompletedBiomes = Array.from(
    new Set<ArenaThemeId>([
      ...(store.completedBiomes ?? []),
      ...(themeInfo?.completedBiomes ?? []),
    ])
  ).filter((b) => validBiomeSet.has(b));

  const combinedUnlockedThemeIds = Array.from(
    new Set<string>([
      ...(store.unlockedThemeIds ?? []),
      ...(themeInfo?.unlockedThemeIds ?? []),
    ])
  ).filter((id) => typeof id === 'string' && id.trim().length > 0);

  const normalizedStore: UserAchievementsStore = {
    ...store,
    completedBiomes: combinedCompletedBiomes,
    unlockedThemeIds: combinedUnlockedThemeIds,
  };

  const payload: ExportedAchievementsPayload = {
    format: 'uhg-achievements-v2',
    exportedAt: new Date().toISOString(),
    store: normalizedStore,
    themes: {
      unlockedThemeIds: combinedUnlockedThemeIds,
      completedBiomes: combinedCompletedBiomes,
      ...(themeInfo?.activeThemeId ? { activeThemeId: themeInfo.activeThemeId } : {}),
    },
  };
  return JSON.stringify(payload, null, 2);
}

export function importUserAchievementsJson(
  rawJson: string
):
  | {
      ok: true;
      store: UserAchievementsStore;
      totalUnlocked: number;
      newlyAdded: number;
      importedActiveThemeId?: string;
    }
  | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as
      | (Partial<ExportedAchievementsPayload> & {
          unlockedThemes?: Partial<ExportedThemeUnlockInfo>;
        })
      | Partial<UserAchievementsStore>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid achievements file format.' };
    }
    const incoming: Partial<UserAchievementsStore> =
      'store' in parsed && parsed.store && typeof parsed.store === 'object'
        ? parsed.store
        : (parsed as Partial<UserAchievementsStore>);

    const incomingThemesSection: Partial<ExportedThemeUnlockInfo> | undefined =
      'themes' in parsed && parsed.themes && typeof parsed.themes === 'object'
        ? parsed.themes
        : 'unlockedThemes' in parsed &&
          parsed.unlockedThemes &&
          typeof parsed.unlockedThemes === 'object'
        ? parsed.unlockedThemes
        : undefined;

    if (!incoming.unlocked || typeof incoming.unlocked !== 'object') {
      return { ok: false, error: 'File does not contain valid unlocked achievements data.' };
    }

    const validIds = new Set(USER_ACHIEVEMENT_DEFINITIONS.map((d) => d.id));
    const validBiomeSet = new Set<string>(Object.keys(ARENA_THEMES));
    const current = loadUserAchievements();
    const mergedUnlocked: Record<string, string> = { ...current.unlocked };
    const mergedGameNums: Record<string, number> = { ...(current.unlockedGameNumbers ?? {}) };

    let newlyAdded = 0;
    for (const [id, iso] of Object.entries(incoming.unlocked)) {
      if (!validIds.has(id)) continue;
      if (typeof iso !== 'string' || !iso.trim()) continue;
      if (!mergedUnlocked[id]) {
        newlyAdded += 1;
        mergedUnlocked[id] = iso;
      }
    }

    if (incoming.unlockedGameNumbers && typeof incoming.unlockedGameNumbers === 'object') {
      for (const [id, num] of Object.entries(incoming.unlockedGameNumbers)) {
        if (validIds.has(id) && typeof num === 'number' && Number.isFinite(num) && num > 0) {
          if (!mergedGameNums[id]) mergedGameNums[id] = num;
        }
      }
    }

    const rawUnlockedThemeIds: string[] = [
      ...(current.unlockedThemeIds ?? []),
      ...(Array.isArray(incoming.unlockedThemeIds)
        ? incoming.unlockedThemeIds.filter(
            (x): x is string => typeof x === 'string' && x.trim().length > 0
          )
        : []),
      ...(Array.isArray(incomingThemesSection?.unlockedThemeIds)
        ? incomingThemesSection.unlockedThemeIds.filter(
            (x): x is string => typeof x === 'string' && x.trim().length > 0
          )
        : []),
    ];
    const mergedUnlockedThemeIds = Array.from(new Set(rawUnlockedThemeIds));

    // Also recover biome completions from any `arena_<biomeId>` theme IDs in the export
    const biomesFromThemeIds: ArenaThemeId[] = [];
    for (const tid of mergedUnlockedThemeIds) {
      if (tid.startsWith('arena_')) {
        const maybeBiome = tid.slice('arena_'.length);
        if (validBiomeSet.has(maybeBiome)) {
          biomesFromThemeIds.push(maybeBiome as ArenaThemeId);
        }
      }
    }

    const mergedCompletedBiomes = Array.from(
      new Set<ArenaThemeId>([
        ...(current.completedBiomes ?? []),
        ...(Array.isArray(incoming.completedBiomes)
          ? incoming.completedBiomes.filter((x): x is ArenaThemeId =>
              typeof x === 'string' && validBiomeSet.has(x)
            )
          : []),
        ...(Array.isArray(incomingThemesSection?.completedBiomes)
          ? incomingThemesSection.completedBiomes.filter((x): x is ArenaThemeId =>
              typeof x === 'string' && validBiomeSet.has(x)
            )
          : []),
        ...biomesFromThemeIds,
      ])
    );

    const importedActiveThemeId =
      typeof incomingThemesSection?.activeThemeId === 'string' &&
      incomingThemesSection.activeThemeId.trim().length > 0
        ? incomingThemesSection.activeThemeId.trim()
        : undefined;

    const validEndings = new Set<SeenEndingType>(['solo', 'dual', 'none']);
    const mergedSeenEndingTypes = Array.from(
      new Set<SeenEndingType>([
        ...(current.seenEndingTypes ?? []),
        ...(Array.isArray(incoming.seenEndingTypes)
          ? incoming.seenEndingTypes.filter((x): x is SeenEndingType =>
              validEndings.has(x as SeenEndingType)
            )
          : []),
      ])
    );

    const merged: UserAchievementsStore = {
      unlocked: mergedUnlocked,
      unlockedGameNumbers: mergedGameNums,
      gamesCompleted: Math.max(
        current.gamesCompleted,
        typeof incoming.gamesCompleted === 'number' && incoming.gamesCompleted >= 0
          ? Math.floor(incoming.gamesCompleted)
          : 0
      ),
      recordedGameIds: Array.from(
        new Set([
          ...current.recordedGameIds,
          ...(Array.isArray(incoming.recordedGameIds)
            ? incoming.recordedGameIds.filter((x): x is string => typeof x === 'string')
            : []),
        ])
      ),
      seenFinalEvents: Array.from(
        new Set([
          ...current.seenFinalEvents,
          ...(Array.isArray(incoming.seenFinalEvents)
            ? incoming.seenFinalEvents.filter((x): x is string => typeof x === 'string')
            : []),
        ])
      ),
      seenTrophyIds: Array.from(
        new Set([
          ...current.seenTrophyIds,
          ...(Array.isArray(incoming.seenTrophyIds)
            ? incoming.seenTrophyIds.filter((x): x is string => typeof x === 'string')
            : []),
        ])
      ),
      completedBiomes: mergedCompletedBiomes,
      unlockedThemeIds: mergedUnlockedThemeIds,
      seenEndingTypes: mergedSeenEndingTypes,
    };

    const newlyUnlockedMeta: string[] = [];
    finalizeMetaAchievement(merged, new Date().toISOString(), newlyUnlockedMeta);
    saveUserAchievements(merged);

    const totalUnlocked = USER_ACHIEVEMENT_DEFINITIONS.filter((d) =>
      Boolean(merged.unlocked[d.id])
    ).length;

    return {
      ok: true,
      store: merged,
      totalUnlocked,
      newlyAdded: newlyAdded + newlyUnlockedMeta.length,
      importedActiveThemeId,
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON file. Make sure you selected an exported achievements file.' };
  }
}

export function unlockSpecialThemeIds(themeIds: string[]): UserAchievementsStore {
  const store = loadUserAchievements();
  const nextSet = new Set<string>(store.unlockedThemeIds ?? []);
  let changed = false;
  for (const id of themeIds) {
    if (typeof id === 'string' && id.trim().length > 0 && !nextSet.has(id)) {
      nextSet.add(id);
      changed = true;
    }
  }
  if (changed) {
    store.unlockedThemeIds = Array.from(nextSet);
    saveUserAchievements(store);
  }
  return store;
}

function finalizeMetaAchievement(
  store: UserAchievementsStore,
  nowIso: string,
  newlyUnlocked: string[],
  gameNumber?: number
): void {
  if (
    !store.unlocked['the_achievement_achievement'] &&
    ALL_NON_META_ACHIEVEMENT_IDS.every((id) => Boolean(store.unlocked[id]))
  ) {
    store.unlocked['the_achievement_achievement'] = nowIso;
    if (typeof gameNumber === 'number' && gameNumber > 0) {
      store.unlockedGameNumbers = store.unlockedGameNumbers ?? {};
      store.unlockedGameNumbers['the_achievement_achievement'] = gameNumber;
    }
    newlyUnlocked.push('the_achievement_achievement');
  }
}

export function unlockSeasonHistorianAchievement(): {
  store: UserAchievementsStore;
  newlyUnlocked: string[];
} {
  const store = loadUserAchievements();
  const nowIso = new Date().toISOString();
  const newlyUnlocked: string[] = [];
  if (!store.unlocked['season_historian']) {
    store.unlocked['season_historian'] = nowIso;
    newlyUnlocked.push('season_historian');
  }
  finalizeMetaAchievement(store, nowIso, newlyUnlocked);
  saveUserAchievements(store);
  return { store, newlyUnlocked };
}

export function checkAndUnlockNamingAchievements(names: string[]): {
  store: UserAchievementsStore;
  newlyUnlocked: string[];
} {
  const hasAdam = names.some((n) => n.trim().toLowerCase() === 'adam');
  const store = loadUserAchievements();
  if (!hasAdam || store.unlocked['the_first_man']) {
    return { store, newlyUnlocked: [] };
  }
  const nowIso = new Date().toISOString();
  const newlyUnlocked: string[] = [];
  store.unlocked['the_first_man'] = nowIso;
  newlyUnlocked.push('the_first_man');
  finalizeMetaAchievement(store, nowIso, newlyUnlocked);
  saveUserAchievements(store);
  return { store, newlyUnlocked };
}

export function syncBadgeAchievementsFromSeason(
  seasonStore: SeasonStatsStore
): { store: UserAchievementsStore; newlyUnlocked: string[] } {
  const store = loadUserAchievements();
  const nowIso = new Date().toISOString();
  const newlyUnlocked: string[] = [];

  const unlock = (id: string) => {
    if (!store.unlocked[id]) {
      store.unlocked[id] = nowIso;
      newlyUnlocked.push(id);
    }
  };

  const allOwnedBadges = new Set<TributeBadgeId>();
  for (const rec of Object.values(seasonStore.tributes)) {
    for (const b of rec.badges ?? []) {
      allOwnedBadges.add(b);
    }
  }

  for (const def of USER_ACHIEVEMENT_DEFINITIONS) {
    if (def.linkedBadgeId && allOwnedBadges.has(def.linkedBadgeId)) {
      unlock(def.id);
    }
  }

  finalizeMetaAchievement(store, nowIso, newlyUnlocked);
  saveUserAchievements(store);
  return { store, newlyUnlocked };
}

export interface CompletedGameThemeContext {
  hasCustomSettings?: boolean;
  editedTributeCount?: number;
  hallOfFameSavedGamesCount?: number;
  currentUnlockedThemesCount?: number;
}

export function recordCompletedGameAchievements(
  resultsPage: SimulationPage,
  gameSessionId: string,
  seasonStore: SeasonStatsStore,
  gameNumber?: number,
  themeContext?: CompletedGameThemeContext
): { store: UserAchievementsStore; newlyUnlocked: string[] } {
  const store = loadUserAchievements();
  if (store.recordedGameIds.includes(gameSessionId)) {
    return { store, newlyUnlocked: [] };
  }

  const nowIso = new Date().toISOString();
  const newlyUnlocked: string[] = [];
  store.gamesCompleted += 1;
  const resolvedGameNumber =
    typeof gameNumber === 'number' && gameNumber > 0 ? gameNumber : store.gamesCompleted;
  store.unlockedGameNumbers = store.unlockedGameNumbers ?? {};

  const unlock = (id: string) => {
    if (!store.unlocked[id]) {
      store.unlocked[id] = nowIso;
      store.unlockedGameNumbers![id] = resolvedGameNumber;
      newlyUnlocked.push(id);
    }
  };

  store.recordedGameIds = [...store.recordedGameIds.slice(-199), gameSessionId];

  // Game count tiers
  if (store.gamesCompleted >= 1) unlock('games_tier_1');
  if (store.gamesCompleted >= 5) unlock('games_tier_5');
  if (store.gamesCompleted >= 10) unlock('games_tier_10');
  if (store.gamesCompleted >= 25) unlock('games_tier_25');
  if (store.gamesCompleted >= 100) unlock('games_tier_100');

  const snapshot = resultsPage.rosterSnapshot ?? [];
  const flags = resultsPage.gameAchievementFlags ?? {};
  const totalTributes = flags.startingTributeCount ?? snapshot.length;
  const victorIds = resultsPage.victors?.ids ?? [];

  if (totalTributes >= 104) unlock('full_house');
  if (victorIds.length === 0 || flags.noVictor) unlock('no_victor');
  if (victorIds.length >= 2 || flags.starCrossedVictors) unlock('star_crossed_victors');
  if (flags.doubleTragedy) unlock('double_tragedy');
  if (flags.tragicPolycule) unlock('tragic_polycule');
  if (flags.theStandoff) unlock('the_standoff');

  const bbDeaths =
    flags.bloodbathDeaths ??
    (resultsPage.allDeathsOrdered ?? []).filter((d) =>
      /bloodbath/i.test(d.phaseLabel)
    ).length;
  if (totalTributes > 0 && (bbDeaths >= 40 || bbDeaths / totalTributes >= 0.5)) {
    unlock('bloodbath_massacre');
  }

  // Orgies
  if ((resultsPage.orgyCount ?? 0) >= 1) unlock('uninhibited_camp');
  if (flags.repeatOrgyOccurred) unlock('encore_performance');

  // Romances
  const allRomances = resultsPage.allRomances ?? [];
  for (const r of allRomances) {
    const memberCount = Math.max(
      r.maxMemberCount ?? 2,
      new Set([r.tributeAId, r.tributeBId, ...(r.allMemberIds ?? []), ...(r.memberIds ?? [])]).size
    );
    if (memberCount >= 2) unlock('twos_company');
    if (memberCount >= 3) unlock('threes_a_crowd');
    if (memberCount >= 4) unlock('fours_a_party');
    if (r.involvesLoverKiller) unlock('enemies_to_lovers');
  }

  // Event flags
  if (flags.forgiveAndForget) unlock('forgive_and_forget');
  if (flags.loverKillerApologyAccepted) unlock('forgiveness');
  if (flags.courtroomDrama) unlock('courtroom_drama');
  if (flags.anythingForLove) unlock('anything_for_love');
  if (flags.redWedding) unlock('red_wedding');
  if (flags.ultimateSacrifice) unlock('ultimate_sacrifice');
  if (flags.friendlyFireKill) unlock('friendly_fire');
  if (flags.davidVsGoliath) unlock('david_vs_goliath');
  if (flags.nightlockEatingDeath) unlock('must_have_been_something_i_ate');
  if (flags.mercyInTheMadness) unlock('mercy_in_the_madness');
  if (flags.caughtRedHanded) unlock('caught_red_handed');
  if (flags.cockroach) unlock('cockroach');
  if (flags.smiteMe) unlock('smite_me');
  if (flags.herpesTransmitted) unlock('seriously');
  if (snapshot.some((t) => t.name.trim().toLowerCase() === 'adam')) {
    unlock('the_first_man');
  }
  if (snapshot.some((t) => Boolean(t.gameBadgeStats?.killedBear))) {
    unlock('badge_beast_slayer');
  }
  if (flags.bloodMoonOccurred || (resultsPage.bloodMoonCount ?? 0) > 0) {
    unlock('red_dawn');
  }
  if (
    flags.direWolfSlain ||
    (resultsPage.direWolvesSlain ?? 0) > 0 ||
    snapshot.some((t) => Boolean(t.killedDireWolf || t.gameBadgeStats?.killedDireWolf))
  ) {
    unlock('dire_slayer');
  }
  if (
    flags.bloodMoonButcher ||
    snapshot.some((t) => (t.bloodMoonKills ?? t.gameBadgeStats?.bloodMoonKills ?? 0) >= 3)
  ) {
    unlock('blood_moon_butcher');
  }
  if (flags.puppetMaster) {
    unlock('puppet_master');
  }
  if (flags.hotTogether) unlock('hot_together');
  if (flags.bloodMoonBetrayal) unlock('blood_moon_betrayal');
  if (flags.sidePiece) unlock('side_piece');
  if (flags.etTuBrute) unlock('et_tu_brute');
  if (flags.againstTheElements) unlock('against_the_elements');
  if (flags.coldBloodedSurvivor) unlock('cold_blooded_survivor');
  if (flags.longHaul || (resultsPage.dayNumber ?? 0) >= 20) unlock('long_haul');
  if (flags.quickie || (resultsPage.dayNumber ?? 99) < 2) unlock('quickie');
  if (flags.karmasWrath) unlock('karmas_wrath');
  if (flags.theMockingjay) unlock('the_mockingjay');
  if (flags.naturalSelection) unlock('natural_selection');

  // Track completed biomes for Around the World & individual biome achievements
  const completedBiomeId: ArenaThemeId =
    flags.completedBiomeId ?? resultsPage.arenaThemeId ?? 'classic';
  const biomeSet = new Set<ArenaThemeId>(store.completedBiomes ?? []);
  biomeSet.add(completedBiomeId);
  store.completedBiomes = Array.from(biomeSet);
  if (completedBiomeId === 'desert') unlock('desert_phantom');
  if (completedBiomeId === 'tundra') unlock('frostborn');
  if (completedBiomeId === 'jungle') unlock('jungle_stalker');
  if (completedBiomeId === 'ruins') unlock('urban_ghost');
  if (ALL_ARENA_BIOMES.every((b) => biomeSet.has(b))) {
    unlock('around_the_world');
  }

  // Final Events seen
  if (resultsPage.finalEventType && !store.seenFinalEvents.includes(resultsPage.finalEventType)) {
    store.seenFinalEvents = [...store.seenFinalEvents, resultsPage.finalEventType];
  }
  if (ALL_FINAL_EVENT_TYPES.every((ft) => store.seenFinalEvents.includes(ft))) {
    unlock('surviving_the_apocalypse');
  }

  // Trophies seen
  const seenTrophySet = new Set(store.seenTrophyIds);
  for (const award of resultsPage.allTrophies ?? []) {
    if (award.winners && award.winners.length > 0) {
      seenTrophySet.add(award.id);
    }
  }
  store.seenTrophyIds = Array.from(seenTrophySet);
  if (ALL_TROPHY_IDS.every((tid) => seenTrophySet.has(tid))) {
    unlock('the_trophy_achievement');
  }

  // Sync badges from both this game's snapshots and season records
  const earnedBadgesUnion = new Set<TributeBadgeId>();
  for (const snap of snapshot) {
    for (const b of snap.earnedBadgesThisGame ?? []) {
      earnedBadgesUnion.add(b);
    }
  }
  for (const rec of Object.values(seasonStore.tributes)) {
    for (const b of rec.badges ?? []) {
      earnedBadgesUnion.add(b);
    }
  }

  for (const def of USER_ACHIEVEMENT_DEFINITIONS) {
    if (def.linkedBadgeId && earnedBadgesUnion.has(def.linkedBadgeId)) {
      unlock(def.id);
    }
  }

  // Track ending types & evaluate the 8 transformative special theme milestones
  const endingSet = new Set<SeenEndingType>(store.seenEndingTypes ?? []);
  if (store.unlocked['star_crossed_victors']) endingSet.add('dual');
  if (store.unlocked['no_victor']) endingSet.add('none');
  if (victorIds.length === 0 || flags.noVictor) {
    endingSet.add('none');
  } else if (victorIds.length >= 2 || flags.starCrossedVictors) {
    endingSet.add('dual');
  } else {
    endingSet.add('solo');
  }
  store.seenEndingTypes = Array.from(endingSet);

  const unlockedThemesSet = new Set<string>(store.unlockedThemeIds ?? []);
  if ((themeContext?.hallOfFameSavedGamesCount ?? 0) >= 3) {
    unlockedThemesSet.add('win95_desktop');
  }
  if (endingSet.has('solo') && endingSet.has('dual') && endingSet.has('none')) {
    unlockedThemesSet.add('stained_glass_cathedral');
  }
  if ((store.completedBiomes?.length ?? 0) >= 5) {
    unlockedThemesSet.add('classified_dossier');
  }
  if (themeContext?.hasCustomSettings || store.gamesCompleted >= 10) {
    unlockedThemesSet.add('frutiger_aero');
  }
  const victorSnaps = snapshot.filter((t) => victorIds.includes(t.id));
  if (
    store.unlocked['pacifist_victor'] ||
    victorSnaps.some((v) => v.kills === 0 || v.kills >= 5)
  ) {
    unlockedThemesSet.add('ukiyo_e_woodblock');
  }
  if (
    (themeContext?.editedTributeCount ?? 0) >= 6 ||
    (store.completedBiomes?.length ?? 0) >= 3
  ) {
    unlockedThemesSet.add('hand_drawn_sketchbook');
  }
  if (store.seenFinalEvents.length >= 5) {
    unlockedThemesSet.add('vhs_camcorder');
  }
  if (
    (store.completedBiomes?.length ?? 0) >= 25 ||
    (themeContext?.currentUnlockedThemesCount ?? 0) >= 100
  ) {
    unlockedThemesSet.add('iridescent_foil');
  }
  store.unlockedThemeIds = Array.from(unlockedThemesSet);

  finalizeMetaAchievement(store, nowIso, newlyUnlocked, resolvedGameNumber);
  saveUserAchievements(store);
  return { store, newlyUnlocked };
}
