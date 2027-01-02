import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Crown,
  Download,
  Eye,
  Flame,
  GitFork,
  Lock,
  MapPin,
  Maximize2,
  Minimize2,
  Newspaper,
  RefreshCw,
  RotateCcw,
  Shield,
  Skull,
  SlidersHorizontal,
  Swords,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { BannerPreviewByKey } from './PhaseBannerVisual';
import { KaijuIcon, MonsterElementIcon, getElementVisual } from './MonsterAndKaijuIcons';
import { getMonsterById } from '../engine/monsterTamerCatalog';
import { useBannerExpanded } from '../engine/bannerStyle';
import { downloadChronicleTxt } from '../engine/chronicleExport';
import {
  SEASON_SORT_COLUMNS,
  SeasonSortKey,
  SeasonStatsStore,
  SortDirection,
  getDefaultSeasonSortDirection,
  getSeasonRecordByName,
  sortSeasonRecords,
} from '../engine/seasonStats';
import {
  buildTributeExportSourceFromSeasonRecord,
  buildTributeExportSourceFromSnapshot,
  downloadSingleTributeFile,
} from '../engine/tributeFile';
import {
  BossEntitySnapshot,
  KaijuVictimRecord,
  LOCATION_LABELS,
  LocationId,
  SimulationPage,
  TributeBadgeId,
} from '../engine/types';
import {
  TRIBUTE_BADGE_MAP,
  USER_ACHIEVEMENT_DEFINITIONS,
  hasAllTributeBadges,
  unlockSpecialThemeIds,
} from '../engine/badgesAndAchievements';
import {
  HallOfFameRecordSetNote,
  HallOfFameStore,
} from '../engine/hallOfFame';
import { soundEngine } from '../engine/soundEffects';
import { EntityInspectorModal } from './EntityInspectorModal';
import { LiveArenaMap } from './LiveArenaMap';
import { RelationshipKillGraph } from './RelationshipKillGraph';
import { TributeAvatar } from './TributeAvatar';
import { TributeMasteryIcons } from './TributeMasteryIcons';
import { TributeTimelineModal } from './TributeTimelineModal';
import { VisualStoryRecapModal } from './VisualStoryRecapModal';
import { classifyFnafAnimatronicCause, FnafBotKillKey } from '../engine/fnafSystem';

interface ResultsPageProps {
  page: SimulationPage;
  pages: SimulationPage[];
  canGoBack: boolean;
  onPrevPage: () => void;
  onReturnToEditor: () => void;
  onSwapTributesForNextGame: (keepIds?: string[]) => void;
  onRunAgainSameRoster: () => void;
  seasonStats: SeasonStatsStore;
  onResetSeasonStats: () => void;
  onRemoveSeasonTribute: (key: string) => void;
  onAchievementsUpdated?: () => void;
  unlockedAchievementIdsThisGame?: string[];
  newlySetRecords?: HallOfFameRecordSetNote[];
  onSaveGameToHallOfFame?: () => void;
  isGameSavedToHallOfFame?: boolean;
  saveGameError?: string | null;
  hallOfFameStore?: HallOfFameStore;
  activeSiteThemeId?: string;
  onViewTributeCareerStats?: (tributeName: string) => void;
  archiveMode?: {
    gameNumber: number;
    onBack: () => void;
    onLoadRoster?: () => void;
  };
}

type ResultsSectionKey =
  | 'kaijuKills'
  | 'standings'
  | 'trophies'
  | 'badges'
  | 'achievements'
  | 'records'
  | 'mapReplay'
  | 'graph'
  | 'season'
  | 'deaths'
  | 'deathsByLocation'
  | 'teams'
  | 'betrayals'
  | 'romances'
  | 'revenge'
  | 'events'
  | 'crisisBosses'
  | 'fnafAnimatronics'
  | 'avpClash'
  | 'alienReport'
  | 'monsterRosters';

interface CollapsibleSectionProps {
  title: React.ReactNode;
  meta?: React.ReactNode;
  isCollapsed: boolean;
  onToggle: () => void;
  noBodyPadding?: boolean;
  children: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  meta,
  isCollapsed,
  onToggle,
  noBodyPadding = false,
  children,
}) => (
  <section className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!isCollapsed}
      className={`w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#1E2732]/60 transition-colors cursor-pointer ${
        !isCollapsed ? 'border-b border-[#2A3441]' : ''
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <h2 className="text-lg font-bold text-[#F8FAFC] flex items-center gap-2.5">
          {title}
        </h2>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {meta && (
          <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
            {meta}
          </span>
        )}
        <ChevronDown
          className={`w-5 h-5 text-[#94A3B8] transition-transform duration-200 ${
            isCollapsed ? '-rotate-90' : 'rotate-0'
          }`}
        />
      </div>
    </button>
    {!isCollapsed && (
      <div className={noBodyPadding ? '' : 'p-6'}>{children}</div>
    )}
  </section>
);

export const ResultsPage: React.FC<ResultsPageProps> = ({
  page,
  pages,
  canGoBack,
  onPrevPage,
  onReturnToEditor,
  onSwapTributesForNextGame,
  onRunAgainSameRoster,
  seasonStats,
  onResetSeasonStats,
  onRemoveSeasonTribute,
  onAchievementsUpdated,
  unlockedAchievementIdsThisGame = [],
  newlySetRecords = [],
  onSaveGameToHallOfFame,
  isGameSavedToHallOfFame = false,
  saveGameError = null,
  hallOfFameStore,
  activeSiteThemeId,
  onViewTributeCareerStats,
  archiveMode,
}) => {
  const [bannerExpanded, setBannerExpanded] = useBannerExpanded();
  const [timelineTributeId, setTimelineTributeId] = useState<string | null>(null);
  const [recapOpen, setRecapOpen] = useState(false);
  const [expandedSeasonKey, setExpandedSeasonKey] = useState<string | null>(null);
  const playedVictoryCueRef = useRef<string | null>(null);

  useEffect(() => {
    if (archiveMode || playedVictoryCueRef.current === page.id) return;
    playedVictoryCueRef.current = page.id;
    soundEngine.play('victory');
  }, [archiveMode, page.id]);
  const [collapsedSections, setCollapsedSections] = useState<
    Record<ResultsSectionKey, boolean>
  >({
    kaijuKills: false,
    crisisBosses: false,
    fnafAnimatronics: false,
    avpClash: false,
    alienReport: false,
    monsterRosters: false,
    standings: false,
    trophies: false,
    badges: false,
    achievements: false,
    records: false,
    mapReplay: false,
    graph: false,
    season: false,
    deaths: false,
    deathsByLocation: false,
    teams: false,
    betrayals: false,
    romances: false,
    revenge: false,
    events: false,
  });

  const earnedBadgesByBadge = useMemo(() => {
    const map = new Map<
      TributeBadgeId,
      { tributeId: string; name: string; district: number }[]
    >();
    for (const snap of page.rosterSnapshot ?? []) {
      for (const bid of snap.earnedBadgesThisGame ?? []) {
        const list = map.get(bid) ?? [];
        if (!list.some((x) => x.tributeId === snap.id)) {
          list.push({ tributeId: snap.id, name: snap.name, district: snap.district });
        }
        map.set(bid, list);
      }
    }
    return Array.from(map.entries()).map(([badgeId, earners]) => ({
      badgeId,
      def: TRIBUTE_BADGE_MAP[badgeId],
      earners,
    }));
  }, [page.rosterSnapshot]);

  const [resultsTab, setResultsTab] = useState<'overview' | 'awards' | 'drama' | 'events' | 'all'>('overview');
  const [inspectedBoss, setInspectedBoss] = useState<BossEntitySnapshot | null>(null);

  const toggleSection = (key: ResultsSectionKey) => {
    setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllSectionsCollapsed = (collapsed: boolean) => {
    setCollapsedSections({
      kaijuKills: collapsed,
      crisisBosses: collapsed,
      fnafAnimatronics: collapsed,
      avpClash: collapsed,
      alienReport: collapsed,
      monsterRosters: collapsed,
      standings: collapsed,
      trophies: collapsed,
      badges: collapsed,
      achievements: collapsed,
      records: collapsed,
      mapReplay: collapsed,
      graph: collapsed,
      season: collapsed,
      deaths: collapsed,
      deathsByLocation: collapsed,
      teams: collapsed,
      betrayals: collapsed,
      romances: collapsed,
      revenge: collapsed,
      events: collapsed,
    });
  };

  const victors = page.victors ?? {
    ids: [],
    names: [],
    resolutionText: 'The Hunger Games have concluded.',
  };
  const deaths = page.allDeathsOrdered ?? [];
  const romances = page.allRomances ?? [];
  const arenaEvents = page.allArenaEvents ?? [];
  const teams = page.allTeams ?? [];
  const betrayals = page.allBetrayals ?? [];
  const revenges = page.allRevenges ?? [];
  const trophies = page.allTrophies ?? [];

  const fnafAnimatronicReport = useMemo(() => {
    if (page.arenaThemeId !== 'fnaf_pizzeria') return null;

    const specs: Array<{
      key: FnafBotKillKey;
      bossId: string;
      name: string;
      subtitle: string;
      accentHex: string;
    }> = [
      {
        key: 'freddy',
        bossId: 'boss_fnaf_freddy',
        name: 'Freddy Fazbear',
        subtitle: 'Lead Stage Animatronic · Includes 0% Power Outage Kills',
        accentHex: '#D97706',
      },
      {
        key: 'bonnie',
        bossId: 'boss_fnaf_bonnie',
        name: 'Bonnie',
        subtitle: 'West Hall Stalker Animatronic',
        accentHex: '#8B5CF6',
      },
      {
        key: 'chica',
        bossId: 'boss_fnaf_chica',
        name: 'Chica',
        subtitle: 'Kitchen & East Hall Animatronic',
        accentHex: '#EAB308',
      },
      {
        key: 'foxy',
        bossId: 'boss_fnaf_foxy',
        name: 'Foxy',
        subtitle: 'Pirate Cove Sprinter',
        accentHex: '#EF4444',
      },
      {
        key: 'puppet',
        bossId: 'boss_fnaf_puppet',
        name: 'The Puppet',
        subtitle: 'Prize Corner Marionette',
        accentHex: '#A855F7',
      },
      {
        key: 'goldenFreddy',
        bossId: 'boss_fnaf_golden_freddy',
        name: 'Golden Freddy',
        subtitle: 'Spectral "IT’S ME" Apparition',
        accentHex: '#FACC15',
      },
    ];

    const victimsByBot: Record<
      FnafBotKillKey,
      Array<{
        tributeId: string;
        name: string;
        district: number;
        phaseLabel: string;
        causeOfDeath: string;
        order: number;
      }>
    > = {
      freddy: [],
      bonnie: [],
      chica: [],
      foxy: [],
      puppet: [],
      goldenFreddy: [],
    };

    for (const d of deaths) {
      const botKey = classifyFnafAnimatronicCause(d.causeOfDeath);
      if (botKey) {
        victimsByBot[botKey].push({
          tributeId: d.tributeId,
          name: d.name,
          district: d.district,
          phaseLabel: d.phaseLabel,
          causeOfDeath: d.causeOfDeath,
          order: d.order,
        });
      }
    }

    const latestBossById = new Map<string, BossEntitySnapshot>();
    for (let i = pages.length - 1; i >= 0; i--) {
      const p = pages[i];
      for (const ent of p?.biomeMapOverlay?.entities ?? []) {
        if (ent.bossCard && !latestBossById.has(ent.bossCard.id)) {
          latestBossById.set(ent.bossCard.id, ent.bossCard);
        }
      }
      for (const sec of p?.locationSections ?? []) {
        for (const entry of sec.entries ?? []) {
          for (const b of entry.involvedBosses ?? []) {
            if (!latestBossById.has(b.id)) {
              latestBossById.set(b.id, b);
            }
          }
        }
      }
    }

    const rows = specs.map((spec) => {
      const victims = victimsByBot[spec.key];
      const existingBoss = latestBossById.get(spec.bossId);
      const bossSnapshot: BossEntitySnapshot = existingBoss
        ? {
            ...existingBoss,
            kills: Math.max(existingBoss.kills ?? 0, victims.length),
            killedNames: victims.map((v) => v.name),
          }
        : {
            id: spec.bossId,
            name: spec.name,
            title: spec.subtitle,
            biomeId: 'fnaf_pizzeria',
            accentHex: spec.accentHex,
            iconKind: 'animatronic',
            status: victims.length > 0 ? 'enraged' : 'active',
            kills: victims.length,
            killedNames: victims.map((v) => v.name),
            threatLevel: spec.key === 'goldenFreddy' ? 'PARANORMAL' : 'HIGH',
            traits:
              spec.key === 'freddy'
                ? ['Toreador March Ambush', '0% Power Outage Hunter', 'Heavy Endoskeleton']
                : spec.key === 'puppet'
                ? ['Ignores Locked Doors', 'Music Box Hunter', 'Silent Glide']
                : spec.key === 'goldenFreddy'
                ? ['Bypasses Blast Doors', 'Sanity Crash', 'IT’S ME Apparition']
                : ['After-Hours Pizzeria Stalker', 'Endoskeleton Ambush'],
            loreNote:
              spec.key === 'freddy'
                ? 'Lead animatronic of Fazbear’s Dining Hall—when generator power hits 0%, his glowing eyes light up the dark.'
                : spec.key === 'puppet'
                ? 'Remains sealed inside the Prize Corner box only while the Music Box stays wound.'
                : spec.key === 'goldenFreddy'
                ? 'Limp yellow springlock apparition that materializes past locked blast doors.'
                : 'After-hours pizzeria animatronic patrolling the dark corridors until 6:00 AM.',
          };
      return {
        ...spec,
        victims,
        kills: victims.length,
        bossSnapshot,
      };
    });

    const totalKills = rows.reduce((sum, r) => sum + r.kills, 0);
    return { rows, totalKills };
  }, [page.arenaThemeId, deaths, pages]);

  const alienMissionReport = useMemo(() => {
    const themeId = page.arenaThemeId;
    if (
      themeId !== 'orbital_station' &&
      themeId !== 'hadleys_hope' &&
      themeId !== 'predator_jungle' &&
      themeId !== 'avp_pyramid' &&
      themeId !== 'nutcracker_kingdom'
    )
      return null;

    const latestOverlay =
      [...pages]
        .reverse()
        .find((p) => Boolean(p?.biomeMapOverlay))?.biomeMapOverlay ?? null;

    const findCard = (id: string) =>
      latestOverlay?.entities?.find((e) => e.bossCard?.id === id)?.bossCard ?? null;

    if (themeId === 'orbital_station') {
      const bigChapVictims = deaths.filter((d) => /big chap|nostromo xenomorph/i.test(d.causeOfDeath));
      const chestbursterVictims = deaths.filter((d) => /chestburster/i.test(d.causeOfDeath));
      const ashVictims = deaths.filter((d) => /rogue synthetic ash|special order 937/i.test(d.causeOfDeath));
      const hullDestructVictims = deaths.filter((d) => /auto-destruct|depressurization|airlock/i.test(d.causeOfDeath));
      const escapedNames = page.rosterSnapshot
        .filter((r) => /narcissus/i.test(r.causeOfDeath ?? '') || page.victors?.ids.includes(r.id))
        .filter((r) => {
          const allText = pages.flatMap((p) => (p.locationSections ?? []).flatMap((s) => s.entries.map((e) => e.text)));
          return allText.some((txt) => txt.includes('NARCISSUS') && txt.includes(r.name));
        })
        .map((r) => r.name);

      return {
        mode: 'nostromo' as const,
        title: 'USCSS Nostromo — Incident & Organism Ledger',
        subtitle: 'Complete Weyland-Yutani black-box report tracking Big Chap kills, Chestburster eruptions, Ash (Special Order 937), hull breaches, and Narcissus escapees.',
        summaryMeta: `${bigChapVictims.length + chestbursterVictims.length + ashVictims.length} Organism/Synthetic Kills · ${escapedNames.length} Narcissus Escape${escapedNames.length === 1 ? '' : 's'}`,
        cards: [
          {
            key: 'big_chap',
            name: 'Big Chap (Xenomorph Drone)',
            subtitle: 'Air-Shaft Stalker · Molecular Acid Blood',
            accentHex: '#22C55E',
            victims: bigChapVictims,
            bossCard: findCard('boss_nostromo_big_chap'),
          },
          {
            key: 'chestbursters',
            name: 'Facehuggers & Chestbursters',
            subtitle: 'Medbay & Cargo Hold Incubation Eruptions',
            accentHex: '#84CC16',
            victims: chestbursterVictims,
            bossCard: null,
          },
          {
            key: 'ash',
            name: 'Ash (Special Order 937)',
            subtitle: 'Covert Weyland-Yutani Synthetic Officer',
            accentHex: '#F59E0B',
            victims: ashVictims,
            bossCard: findCard('boss_nostromo_ash'),
          },
          {
            key: 'destruct',
            name: 'Auto-Destruct & Hull Venting',
            subtitle: 'MU/TH/UR 6000 Self-Destruct & Depressurization',
            accentHex: '#EF4444',
            victims: hullDestructVictims,
            bossCard: null,
          },
        ],
        footerHighlights: [
          escapedNames.length > 0
            ? `Narcissus Shuttle Escapees: ${escapedNames.join(', ')}`
            : 'Narcissus Shuttle: No launch recorded',
          latestOverlay?.bannerDetail ?? '',
        ].filter(Boolean),
      };
    }

    if (themeId === 'hadleys_hope') {
      // LV-426: Hadley's Hope
      const queenVictims = deaths.filter((d) => /xenomorph queen/i.test(d.causeOfDeath));
      const warriorVictims = deaths.filter((d) => /xenomorph warriors?|hive swarm/i.test(d.causeOfDeath));
      const cocoonVictims = deaths.filter((d) => /cocooned in the atmosphere processor|chestburster/i.test(d.causeOfDeath));
      const meltdownVictims = deaths.filter((d) => /40-megaton|meltdown/i.test(d.causeOfDeath));
      const allLogs = pages.flatMap((p) => (p.locationSections ?? []).flatMap((s) => s.entries.map((e) => e.text)));
      const rescueCount = allLogs.filter((txt) => txt.startsWith('HIVE RESCUE!')).length;
      const extractedNames = page.rosterSnapshot
        .filter((r) => allLogs.some((txt) => (txt.includes('DROPSHIP EXTRACTION!') || txt.includes('LAST-SECOND DROPSHIP LIFT-OFF!')) && txt.includes(r.name)))
        .map((r) => r.name);

      return {
        mode: 'hadleys_hope' as const,
        title: 'LV-426: Hadley’s Hope — USCM After-Action Report',
        subtitle: 'Colonial Marine combat ledger detailing Xenomorph Queen kills, Warrior swarm losses, Hive cocoonings & rescues, Sentry Gun performance, and Dropship extractions.',
        summaryMeta: `${queenVictims.length + warriorVictims.length + cocoonVictims.length} Hive Kills · ${rescueCount} Hive Rescue${rescueCount === 1 ? '' : 's'} · ${extractedNames.length} Extracted`,
        cards: [
          {
            key: 'queen',
            name: 'The Xenomorph Queen',
            subtitle: '14-Foot Hive Matriarch · Apex Boss',
            accentHex: '#EF4444',
            victims: queenVictims,
            bossCard: findCard('boss_aliens_queen'),
          },
          {
            key: 'warriors',
            name: 'Xenomorph Warrior Swarm',
            subtitle: 'Operations, Sub-Level & Ceiling Crawlspace Assaults',
            accentHex: '#38BDF8',
            victims: warriorVictims,
            bossCard: findCard('boss_aliens_warriors'),
          },
          {
            key: 'cocoons',
            name: 'Atmosphere Processor Hive Cocoons',
            subtitle: `Unrescued Captives Claimed (${rescueCount} Rescued Alive)`,
            accentHex: '#A855F7',
            victims: cocoonVictims,
            bossCard: null,
          },
          {
            key: 'meltdown',
            name: '40-Megaton Reactor Meltdown',
            subtitle: 'Atmosphere Processor Thermonuclear Detonation',
            accentHex: '#F59E0B',
            victims: meltdownVictims,
            bossCard: null,
          },
        ],
        footerHighlights: [
          extractedNames.length > 0
            ? `Cheyenne Dropship Extracted: ${extractedNames.join(', ')}`
            : 'Cheyenne Dropship: No orbit extraction recorded',
          latestOverlay?.bannerDetail ?? '',
        ].filter(Boolean),
      };
    }

    if (themeId === 'predator_jungle') {
      const hunterVictims = deaths.filter((d) => /jungle hunter|yautja|plasmacaster|wristblades|combi-stick/i.test(d.causeOfDeath));
      const nukeVictims = deaths.filter((d) => /wrist-bomb|mini-nuke|self-destruct/i.test(d.causeOfDeath));
      const trapVictims = deaths.filter((d) => /deadfall|booby|punji|guerrilla trap/i.test(d.causeOfDeath));
      const allLogs = pages.flatMap((p) => (p.locationSections ?? []).flatMap((s) => s.entries.map((e) => e.text)));
      const spareCount = allLogs.filter((txt) => txt.includes('YAUTJA HONOR CODE')).length;
      const mudSaveCount = allLogs.filter((txt) => txt.includes('COLD MUD CAMOUFLAGE')).length;
      const chopperExtractedNames = page.rosterSnapshot
        .filter((r) => allLogs.some((txt) => txt.includes('GET TO THE CHOPPA!') && txt.includes(r.name)))
        .map((r) => r.name);

      return {
        mode: 'predator_jungle' as const,
        title: 'Val Verde Jungle — Yautja Hunt & Tactical Dossier',
        subtitle: 'Declassified 1987 Val Verde after-action report tracking the Yautja Jungle Hunter’s trophy skulls, Honor Code spares, Cold Mud saves, deadfall traps, Mini-Nuke blast, and Chopper LZ extractions.',
        summaryMeta: `${hunterVictims.length} Trophy Skulls · ${spareCount} Honor Spare${spareCount === 1 ? '' : 's'} · ${chopperExtractedNames.length} Chopper Extracted`,
        cards: [
          {
            key: 'jungle_hunter',
            name: 'Yautja Jungle Hunter',
            subtitle: 'Cloaked Apex Stalker · Thermal Infrared & Wristblades',
            accentHex: '#F97316',
            victims: hunterVictims,
            bossCard: findCard('boss_pred_jungle_hunter'),
          },
          {
            key: 'wrist_nuke',
            name: 'Wrist-Gauntlet Mini-Nuke',
            subtitle: 'Yautja Self-Destruct Countdown Blast Radius',
            accentHex: '#EF4444',
            victims: nukeVictims,
            bossCard: null,
          },
          {
            key: 'guerrilla_traps',
            name: 'Guerrilla Deadfalls & Jungle Hazards',
            subtitle: `Cold Mud Camo Events: ${mudSaveCount}`,
            accentHex: '#22C55E',
            victims: trapVictims,
            bossCard: null,
          },
        ],
        footerHighlights: [
          chopperExtractedNames.length > 0
            ? `Chopper LZ Extracted: ${chopperExtractedNames.join(', ')}`
            : 'Extraction Chopper: No airborne escape recorded',
          latestOverlay?.bannerDetail ?? '',
        ].filter(Boolean),
      };
    }

    if (themeId === 'nutcracker_kingdom') {
      const mouseKingVictims = deaths.filter((d) => /mouse king|mouse army/i.test(d.causeOfDeath));
      const toyHazardVictims = deaths.filter((d) =>
        /mousetrap|ornament|caramel|snowflake|cocoa|peppermint|clockwork|angels|tin-soldier/i.test(d.causeOfDeath)
      );
      const allLogs = pages.flatMap((p) => (p.locationSections ?? []).flatMap((s) => s.entries.map((e) => e.text)));
      const slipperSaves = allLogs.filter((txt) => txt.includes('CLARA’S SLIPPER-THROW SAVE!')).length;
      const drosselmeyerVisits = allLogs.filter((txt) => txt.includes('DROSSELMEYER’S') || txt.includes('HERR DROSSELMEYER’S')).length;
      const sugarPlumBlessings = allLogs.filter((txt) => txt.includes('DANCE OF THE SUGAR PLUM FAIRY!')).length;
      const midnightBattles = allLogs.filter((txt) => txt.includes('MIDNIGHT TOY WAR')).length;
      const overwoundSurges = allLogs.filter((txt) => txt.includes('OVERWOUND SURGE!')).length;
      const mouseKingSlainLog = allLogs.find((txt) => txt.includes('SEVEN-HEADED MOUSE KING SLAIN!')) ?? '';

      return {
        mode: 'nutcracker_kingdom' as const,
        title: 'The Nutcracker’s Toy Kingdom — Midnight Ballet & Toy War Ledger',
        subtitle:
          'Complete parlor chronicle tracking the Seven-Headed Mouse King, the Nutcracker Prince & Tin-Soldier Regiments, Herr Drosselmeyer’s Workshop, the Sugar Plum Fairy’s Frost Ward, and Clara’s Slipper-Throw saves.',
        summaryMeta: `${mouseKingVictims.length} Mouse King Casualt${mouseKingVictims.length === 1 ? 'y' : 'ies'} · ${midnightBattles} Midnight War Skirmish${midnightBattles === 1 ? '' : 'es'} · ${slipperSaves} Slipper Save${slipperSaves === 1 ? '' : 's'}`,
        cards: [
          {
            key: 'nut_mouse_king',
            name: 'Seven-Headed Mouse King',
            subtitle: mouseKingSlainLog ? 'Slain in Combat · Crown & Rapier Claimed' : 'Roaming Midnight Boss · 7 Crowned Heads',
            accentHex: '#C084FC',
            victims: mouseKingVictims,
            bossCard: findCard('boss_nutcracker_mouse_king'),
          },
          {
            key: 'nut_prince',
            name: 'The Nutcracker Prince & Tin Regiment',
            subtitle: `${midnightBattles} Midnight Toy War Clash${midnightBattles === 1 ? '' : 'es'} · ${slipperSaves} Clara Slipper Save${slipperSaves === 1 ? '' : 's'}`,
            accentHex: '#E11D48',
            victims: [],
            bossCard: findCard('boss_nutcracker_prince'),
          },
          {
            key: 'nut_drosselmeyer',
            name: 'Herr Drosselmeyer’s Workshop',
            subtitle: `${drosselmeyerVisits} Workshop Visit${drosselmeyerVisits === 1 ? '' : 's'} · ${overwoundSurges} Overwound Surge${overwoundSurges === 1 ? '' : 's'}`,
            accentHex: '#FBBF24',
            victims: [],
            bossCard: findCard('boss_nutcracker_drosselmeyer'),
          },
          {
            key: 'nut_sugar_plum',
            name: 'Sugar Plum Fairy & Parlor Hazards',
            subtitle: `${sugarPlumBlessings} Frost-Sugar Ward${sugarPlumBlessings === 1 ? '' : 's'} · ${toyHazardVictims.length} Hazard Loss${toyHazardVictims.length === 1 ? '' : 'es'}`,
            accentHex: '#F472B6',
            victims: toyHazardVictims,
            bossCard: findCard('boss_nutcracker_sugar_plum'),
          },
        ],
        footerHighlights: [
          mouseKingSlainLog
            ? 'Seven-Headed Mouse King Defeated'
            : 'Seven-Headed Mouse King Survived the Parlor',
          latestOverlay?.bannerDetail ?? '',
        ].filter(Boolean),
      };
    }

    // Bouvet Island Pyramid (AVP, 2004)
    const predVictims = deaths.filter((d) => /youngblood|scar|celtic|chopper|yautja|plasmacaster|combi-stick|netgun/i.test(d.causeOfDeath));
    const gridVictims = deaths.filter((d) => /\bgrid\b|net-scarred alpha/i.test(d.causeOfDeath));
    const queenVictims = deaths.filter((d) => /bouvet xenomorph queen|unchained queen|xenomorph queen/i.test(d.causeOfDeath));
    const warriorVictims = deaths.filter((d) => /pyramid xenomorph|xenomorph warrior|chestburster|facehugger/i.test(d.causeOfDeath));
    const implosionVictims = deaths.filter((d) => /pyramid self-destruct|implosion|obsidian wall/i.test(d.causeOfDeath));
    const allLogs = pages.flatMap((p) => (p.locationSections ?? []).flatMap((s) => s.entries.map((e) => e.text)));
    const bloodedCount = allLogs.filter((txt) => txt.includes('BLOODED ALLY!') || txt.includes('ENEMY OF MY ENEMY')).length;
    const elderHonor = allLogs.find((txt) => txt.includes('YAUTJA ELDER HONOR!')) ?? '';

    return {
      mode: 'avp_pyramid' as const,
      title: 'Bouvet Island Pyramid — 3-Way Ritual War Dossier',
      subtitle: 'Antarctic ice-core combat ledger tracking Youngblood Predators Scar, Celtic & Chopper, net-scarred alpha Xenomorph Grid, the Unchained Queen, Blooded Human–Yautja truces, and Pyramid Self-Destruct.',
      summaryMeta: `${predVictims.length} Yautja Kills · ${gridVictims.length + queenVictims.length + warriorVictims.length} Hive Kills · ${bloodedCount} Blooded Truce${bloodedCount === 1 ? '' : 's'}`,
      cards: [
        {
          key: 'avp_preds',
          name: 'Youngblood Predators (Scar, Celtic & Chopper)',
          subtitle: 'Bouvet Island Blooding Trio · Plasmacasters & Combi-Sticks',
          accentHex: '#22D3EE',
          victims: predVictims,
          bossCard: findCard('boss_avp_pred_scar') ?? findCard('boss_avp_pred_celtic') ?? findCard('boss_avp_pred_chopper'),
        },
        {
          key: 'avp_grid',
          name: 'Grid (Net-Scarred Alpha)',
          subtitle: 'Predator-Slaying Alpha Xenomorph Warrior',
          accentHex: '#A3E635',
          victims: gridVictims,
          bossCard: findCard('boss_avp_grid'),
        },
        {
          key: 'avp_queen',
          name: 'Bouvet Xenomorph Queen',
          subtitle: '16-Foot Chained → Unchained Surface Matriarch',
          accentHex: '#EF4444',
          victims: queenVictims,
          bossCard: findCard('boss_avp_queen'),
        },
        {
          key: 'avp_warriors',
          name: 'Pyramid Warriors & Self-Destruct',
          subtitle: `Obsidian Hive Brood (${warriorVictims.length}) · Implosion/Walls (${implosionVictims.length})`,
          accentHex: '#84CC16',
          victims: [...warriorVictims, ...implosionVictims],
          bossCard: findCard('boss_avp_warriors'),
        },
      ],
      footerHighlights: [
        elderHonor ? elderHonor.slice(0, 180) : '',
        latestOverlay?.bannerDetail ?? '',
      ].filter(Boolean),
    };
  }, [page.arenaThemeId, page.rosterSnapshot, page.victors, deaths, pages]);

  const arcticOutcome =
    page.arcticStationOutcome ??
    (page.arenaThemeId === 'arctic_station'
      ? victors.ids.length === 2
        ? 'two_victors'
        : victors.ids.length === 1
        ? 'one_victor'
        : 'no_victor'
      : undefined);

  const matrixOutcome =
    page.matrixArenaOutcome ??
    (page.arenaThemeId === 'matrix_construct'
      ? victors.ids.length === 2
        ? 'two_victors'
        : victors.ids.length === 1
        ? 'one_victor'
        : 'no_victor'
      : undefined);

  const duneOutcome =
    page.duneArenaOutcome ??
    (page.arenaThemeId === 'dune_arrakis'
      ? victors.ids.length === 2
        ? 'two_victors'
        : victors.ids.length === 1
        ? 'one_victor'
        : 'no_victor'
      : undefined);

  const fallbackThemeResultBannerKey = (() => {
    if (page.themeResultBannerKey) return page.themeResultBannerKey;
    const tid = page.arenaThemeId;
    const vc = victors.ids.length;
    if (tid === 'lotr_mordor') {
      if (vc === 0) return 'mordor_res_no_victor';
      if (vc === 2) return 'mordor_res_two_victors';
      return 'mordor_res_ring_destroyed';
    }
    if (tid === 'mortal_kombat_outworld') {
      return vc === 0 ? 'mk_res_no_victor' : vc === 2 ? 'mk_res_co_champions' : 'mk_res_champion';
    }
    if (tid === 'halo_ring') {
      return vc === 0 ? 'halo_res_no_victor' : vc === 2 ? 'halo_res_fireteam_victors' : 'halo_res_spartan_victor';
    }
    if (tid === 'star_trek_enterprise') {
      return vc === 0 ? 'trek_res_no_victor' : vc === 2 ? 'trek_res_starfleet_duo' : 'trek_res_starfleet_solo';
    }
    if (tid === 'star_wars_tatooine') {
      return vc === 0 ? 'sw_res_no_victor' : 'sw_res_outlaw';
    }
    if (tid === 'springfield') {
      return vc === 0 ? 'simpsons_res_no_victor' : 'simpsons_res_champion';
    }
    if (tid === 'mad_max') {
      return vc === 0 ? 'madmax_res_no_victor' : 'madmax_res_road_warrior';
    }
    if (tid === 'monster_tamer') {
      return vc === 0 ? 'tamer_res_no_victor' : vc === 2 ? 'tamer_res_co_champions' : 'tamer_res_hall_of_fame';
    }
    if (tid === 'shreks_swamp') {
      return vc === 0 ? 'shrek_res_duloc_takeover' : 'shrek_res_swamp_reclaimed';
    }
    if (tid === 'fallout_wasteland') {
      return vc === 0 ? 'fallout_res_no_victor' : vc === 2 ? 'fallout_res_co_victors' : 'fallout_res_vault_victor';
    }
    if (tid === 'zelda_hyrule') {
      return vc === 0 ? 'hyrule_res_calamity' : vc === 2 ? 'hyrule_res_co_champions' : 'hyrule_res_hero';
    }
    if (tid === 'xmen_mansion') {
      return vc === 0 ? 'xmen_res_sentinels_win' : 'xmen_res_mutants_triumph';
    }
    if (tid === 'spiderman_nyc') {
      return vc === 0 ? 'spidey_res_sinister_fall' : 'spidey_res_hero_nyc';
    }
    if (tid === 'marvel_universe') {
      return vc === 0 ? 'marvel_res_snap_ashes' : 'marvel_res_avengers_triumph';
    }
    if (tid === 'batman_gotham') {
      return vc === 0 ? 'batman_res_arkham_chaos' : 'batman_res_dark_knight';
    }
    if (tid === 'green_lantern_oa') {
      if (vc === 0 || page.blackLanternCorpsVictory) return 'gl_res_blackest_night';
      const vSnaps = page.rosterSnapshot.filter((r) => victors.ids.includes(r.id));
      const corpsSet = Array.from(
        new Set(vSnaps.map((r) => (r.lanternColor ?? '').trim()).filter(Boolean))
      );
      if (vSnaps.length > 0 && vSnaps.every((r) => Boolean(r.lanternColor)) && corpsSet.length === 1) {
        const keyByCorps: Record<string, string> = {
          Green: 'gl_res_corps_triumph',
          Yellow: 'gl_res_yellow_victory',
          Red: 'gl_res_red_victory',
          Blue: 'gl_res_blue_victory',
          Indigo: 'gl_res_indigo_victory',
          Violet: 'gl_res_violet_victory',
          Orange: 'gl_res_orange_victory',
          White: 'gl_res_white_victory',
          Black: 'gl_res_blackest_night',
        };
        if (keyByCorps[corpsSet[0]]) return keyByCorps[corpsSet[0]];
      }
      return 'gl_res_spectrum_generic';
    }
    if (tid === 'dc_universe') {
      return vc === 0 ? 'dc_res_apokolips_fall' : 'dc_res_justice_dawn';
    }
    if (tid === 'lotr_shire') {
      return vc === 0 ? 'lotr_res_shire_scoured' : 'lotr_res_shire_peace';
    }
    if (tid === 'lotr_rivendell' || tid === 'lotr_lothlorien' || tid === 'lotr_mirkwood') {
      return vc === 0 ? 'lotr_res_elven_fading' : 'lotr_res_elven_haven';
    }
    if (tid === 'lotr_minas_tirith' || tid === 'lotr_helms_deep' || tid === 'lotr_edoras') {
      return vc === 0 ? 'lotr_res_kingdoms_fallen' : 'lotr_res_gondor_rohan';
    }
    if (tid === 'lotr_moria' || tid === 'lotr_erebor' || tid === 'lotr_laketown') {
      return vc === 0 ? 'lotr_res_shadow_flame' : 'lotr_res_mountain_king';
    }
    if (tid === 'lotr_isengard') {
      return vc === 0 ? 'lotr_res_orthanc_dominion' : 'lotr_res_isengard_broken';
    }
    if (tid === 'archipelago') {
      return vc === 0 ? 'archipelago_res_collapse' : vc >= 3 ? 'archipelago_res_breakout' : 'archipelago_res_victor';
    }
    if (tid === 'capitol_city') {
      return vc === 0
        ? 'capitol_res_capitol_victory'
        : vc >= 3
        ? 'capitol_res_rebellion_victory'
        : 'capitol_res_pvp_victor';
    }
    if (tid === 'willy_wonka_factory') {
      return vc === 0 ? 'wonka_res_oompa_finale' : 'wonka_res_survivor';
    }
    if (tid === 'living_leviathan') {
      if (vc === 0) return 'leviathan_res_purged';
      const anyEjected = page.rosterSnapshot.some(
        (r) => victors.ids.includes(r.id) && r.leviathanEscaped
      );
      return anyEjected ? 'leviathan_res_ejected' : 'leviathan_res_purged';
    }
    if (tid === 'dragon_rider_peaks') {
      return vc === 0 ? 'dragonspire_res_elder_wyrm' : 'dragonspire_res_sky_sovereign';
    }
    if (tid === 'camelot') {
      if (vc === 0) return 'camelot_res_avalon_mist';
      const victorSnaps = page.rosterSnapshot.filter((r) => victors.ids.includes(r.id));
      const allOathbreakers =
        victorSnaps.length > 0 && victorSnaps.every((r) => r.camelotRank === 'oathbreaker');
      return allOathbreakers ? 'camelot_res_avalon_mist' : 'camelot_res_monarch';
    }
    if (tid === 'ancient_egypt') {
      if (vc === 0) return 'egypt_res_cursed_sands';
      const victorSnaps = page.rosterSnapshot.filter((r) => victors.ids.includes(r.id));
      const allCursedOrHeavy =
        victorSnaps.length > 0 &&
        victorSnaps.every(
          (r) =>
            !r.egyptPharaohAscended &&
            ((r.egyptCurseLevel ?? 0) >= 2 || r.egyptMaatJudgment === 'heavy_hearted')
        );
      return allCursedOrHeavy ? 'egypt_res_cursed_sands' : 'egypt_res_pharaoh';
    }
    return undefined;
  })();

  const multiVictorShortLabel =
    victors.names.length <= 2
      ? victors.names.join(' & ')
      : `${victors.names.slice(0, 2).join(', ')} & ${victors.names.length - 2} More (${victors.names.length} Survivors)`;

  const victorHeadline = page.blackLanternCorpsVictory
    ? 'Black Lantern Corps Victory'
    : arcticOutcome === 'thing_victory'
    ? 'The Thing Claims Outpost 31'
    : arcticOutcome === 'two_victors'
    ? victors.ids.length > 2
      ? `Human Survivors Extracted: ${multiVictorShortLabel}`
      : `Two Human Victors Extracted: ${victors.names.join(' & ')}`
    : arcticOutcome === 'one_victor'
    ? victors.ids.length > 2
      ? `Human Survivors Extracted: ${multiVictorShortLabel}`
      : `Sole Human Victor Extracted: ${victors.names[0]}`
    : arcticOutcome === 'no_victor'
    ? 'No Victor — Outpost 31 Lost to the Ice'
    : matrixOutcome === 'smith_victory'
    ? `Agent Smith Claims the Matrix: ${multiVictorShortLabel}`
    : matrixOutcome === 'the_one_victory'
    ? `The One Ascends: ${multiVictorShortLabel}`
    : matrixOutcome === 'two_victors'
    ? victors.ids.length > 2
      ? `Unplugged Survivors: ${multiVictorShortLabel}`
      : `Unplugged Co-Victors: ${victors.names.join(' & ')}`
    : matrixOutcome === 'one_victor'
    ? victors.ids.length > 2
      ? `Unplugged Survivors: ${multiVictorShortLabel}`
      : `Unplugged Victor: ${victors.names[0]}`
    : matrixOutcome === 'no_victor'
    ? 'No Victor — The Machines Harvest the Grid'
    : duneOutcome === 'lisan_al_gaib'
    ? `Lisan al-Gaib Ascends: ${multiVictorShortLabel}`
    : duneOutcome === 'two_victors'
    ? victors.ids.length > 2
      ? `Sietch Survivors: ${multiVictorShortLabel}`
      : `Dual Sietch Survivors: ${victors.names.join(' & ')}`
    : duneOutcome === 'one_victor'
    ? victors.ids.length > 2
      ? `Sietch Survivors: ${multiVictorShortLabel}`
      : `Sole Fremen Survivor: ${victors.names[0]}`
    : duneOutcome === 'no_victor'
    ? 'No Victor — Shai-Hulud Claims Arrakis'
    : page.themeResultHeadline
    ? page.themeResultHeadline
    : page.arenaThemeId === 'living_leviathan'
    ? victors.ids.length === 0
      ? 'No Victor — Total Immune Purge & Digestion'
      : page.rosterSnapshot.some((r) => victors.ids.includes(r.id) && r.leviathanEscaped)
      ? `Ejected into Open Ocean: ${multiVictorShortLabel}`
      : victors.ids.length === 1
      ? `Apex Survivor of the Belly: ${victors.names[0]}`
      : `Apex Survivors of the Belly: ${multiVictorShortLabel}`
    : page.arenaThemeId === 'dragon_rider_peaks'
    ? victors.ids.length === 0
      ? 'No Victor — Claimed by the Elder Wyrm & Caldera Skies'
      : victors.ids.length === 1
      ? (() => {
          const vs = page.rosterSnapshot.find((r) => r.id === victors.ids[0]);
          const isHatchlingUpset =
            vs?.dragonClass &&
            vs.powerCategory?.toLowerCase().includes('hatchling');
          if (isHatchlingUpset && vs?.dragonName) {
            return `Underdog Hatchling Upset! ${victors.names[0]} & ${vs.dragonName}`;
          }
          return vs?.dragonName
            ? `Sky-Sovereign of Dragonspire: ${victors.names[0]} & ${vs.dragonName}`
            : `Sky-Sovereign of Dragonspire: ${victors.names[0]}`;
        })()
      : `Dragon-Rider Co-Champions: ${multiVictorShortLabel}`
    : page.arenaThemeId === 'camelot'
    ? (() => {
        if (victors.ids.length === 0) return 'No Victor — Claimed by the Mists of Avalon';
        const vSnaps = page.rosterSnapshot.filter((r) => victors.ids.includes(r.id));
        if (vSnaps.some((r) => r.camelotGrailAscended)) {
          return `Grail-Blessed Champion${victors.ids.length > 1 ? 's' : ''}: ${multiVictorShortLabel}`;
        }
        if (vSnaps.length > 0 && vSnaps.every((r) => r.camelotRank === 'oathbreaker')) {
          return `Usurper’s Dark Reign: ${multiVictorShortLabel}`;
        }
        if (vSnaps.some((r) => r.camelotHasExcalibur)) {
          return victors.ids.length === 1
            ? `Once & Future Monarch: ${victors.names[0]}`
            : `Excalibur’s Sovereign Court: ${multiVictorShortLabel}`;
        }
        if (vSnaps.some((r) => r.camelotHasGrail)) {
          return `Grail-Blessed Victor: ${multiVictorShortLabel}`;
        }
        return victors.ids.length === 1
          ? `Champion of Camelot: ${victors.names[0]}`
          : `Knights of the Round Table: ${multiVictorShortLabel}`;
      })()
    : page.arenaThemeId === 'ancient_egypt'
    ? (() => {
        if (victors.ids.length === 0) return 'No Victor — Claimed by the Sands & Ammit';
        const vSnaps = page.rosterSnapshot.filter((r) => victors.ids.includes(r.id));
        if (vSnaps.some((r) => r.egyptPharaohAscended)) {
          return `Living Pharaoh Ascendant: ${multiVictorShortLabel}`;
        }
        if (
          vSnaps.length > 0 &&
          vSnaps.every((r) => (r.egyptCurseLevel ?? 0) >= 2 || r.egyptMaatJudgment === 'heavy_hearted')
        ) {
          return `Cursed Tomb-Raider’s Reign: ${multiVictorShortLabel}`;
        }
        if (vSnaps.some((r) => r.egyptHasSolarRegalia)) {
          return victors.ids.length === 1
            ? `Bearer of Ra’s Regalia: ${victors.names[0]}`
            : `Solar Dynasty of the Nile: ${multiVictorShortLabel}`;
        }
        const patronVictor = vSnaps.find((r) => r.egyptPatronGod);
        if (patronVictor?.egyptPatronGod && victors.ids.length === 1) {
          const godTitle =
            patronVictor.egyptPatronGod === 'ra'
              ? 'Favored of Ra'
              : patronVictor.egyptPatronGod === 'anubis'
              ? 'Chosen of Anubis'
              : patronVictor.egyptPatronGod === 'isis'
              ? 'Blessed of Isis'
              : 'Champion of Set';
          return `${godTitle}: ${victors.names[0]}`;
        }
        return victors.ids.length === 1
          ? `Sovereign of the Nile: ${victors.names[0]}`
          : `Co-Sovereigns of the Nile: ${multiVictorShortLabel}`;
      })()
    : victors.ids.length > 2
    ? `Victorious Survivors: ${multiVictorShortLabel}`
    : victors.ids.length === 2
    ? `Co-Victors: ${victors.names.join(' & ')}`
    : victors.ids.length === 1
    ? `Victor: ${victors.names[0]}`
    : 'No Victor Emerges';

  const resultBannerKey = page.blackLanternCorpsVictory
    ? 'black_lantern_victory'
    : arcticOutcome === 'thing_victory'
    ? 'arctic_res_thing_victory'
    : arcticOutcome === 'two_victors'
    ? 'arctic_res_two_victors'
    : arcticOutcome === 'one_victor'
    ? 'arctic_res_one_victor'
    : arcticOutcome === 'no_victor'
    ? 'arctic_res_no_victor'
    : matrixOutcome === 'smith_victory'
    ? 'matrix_res_smith_victory'
    : matrixOutcome === 'the_one_victory'
    ? 'matrix_res_the_one_victory'
    : matrixOutcome === 'two_victors'
    ? 'matrix_res_two_victors'
    : matrixOutcome === 'one_victor'
    ? 'matrix_res_one_victor'
    : matrixOutcome === 'no_victor'
    ? 'matrix_res_no_victor'
    : duneOutcome === 'lisan_al_gaib'
    ? 'dune_res_lisan_al_gaib'
    : duneOutcome === 'two_victors'
    ? 'dune_res_two_victors'
    : duneOutcome === 'one_victor'
    ? 'dune_res_one_victor'
    : duneOutcome === 'no_victor'
    ? 'dune_res_no_victor'
    : fallbackThemeResultBannerKey ??
      page.godzillaResultBannerKey ??
      (victors.ids.length === 1
        ? 'victor_one'
        : victors.ids.length >= 2
        ? 'victor_two'
        : 'victor_none');

  const victorSnapshots = useMemo(
    () => page.rosterSnapshot.filter((r) => victors.ids.includes(r.id)),
    [page.rosterSnapshot, victors.ids]
  );

  const deathByTributeId = useMemo(
    () => new Map(deaths.map((d) => [d.tributeId, d])),
    [deaths]
  );

  const selectedTimelineTribute = useMemo(
    () =>
      timelineTributeId
        ? page.rosterSnapshot.find((r) => r.id === timelineTributeId) ?? null
        : null,
    [timelineTributeId, page.rosterSnapshot]
  );

  const selectedTimelinePlacement = useMemo(() => {
    if (!selectedTimelineTribute) return null;
    if (victors.ids.includes(selectedTimelineTribute.id)) return 1;
    const d = deathByTributeId.get(selectedTimelineTribute.id);
    if (!d) return null;
    return Math.max(1, page.rosterSnapshot.length - d.order + 1);
  }, [selectedTimelineTribute, victors.ids, deathByTributeId, page.rosterSnapshot.length]);

  const activeRosterNameKeys = useMemo(
    () =>
      new Set(
        page.rosterSnapshot
          .map((r) => r.name.trim().toLowerCase())
          .filter((k) => k.length > 0)
      ),
    [page.rosterSnapshot]
  );

  const [seasonSortKey, setSeasonSortKey] = useState<SeasonSortKey>('wins');
  const [seasonSortDir, setSeasonSortDir] = useState<SortDirection>('desc');

  const handleSeasonSort = (key: SeasonSortKey) => {
    if (seasonSortKey === key) {
      setSeasonSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSeasonSortKey(key);
      setSeasonSortDir(getDefaultSeasonSortDirection(key));
    }
  };

  const seasonLeaderboard = useMemo(() => {
    const activeRecords = Object.values(seasonStats.tributes).filter((rec) =>
      activeRosterNameKeys.has(rec.key)
    );
    return sortSeasonRecords(activeRecords, seasonSortKey, seasonSortDir);
  }, [seasonStats, activeRosterNameKeys, seasonSortKey, seasonSortDir]);

  const kaijuKillReport = useMemo(() => {
    if (page.arenaThemeId !== 'godzilla_tokyo' || !page.kaijuLedgerSnapshot) {
      return null;
    }
    const ledger = page.kaijuLedgerSnapshot;
    const rosterByName = new Map(
      (page.rosterSnapshot ?? []).map((r) => [r.name, r])
    );

    const uniqueVictimIds = new Set<string>();
    const entries = ledger.kaijuEntries.map((entry) => {
      let victims: KaijuVictimRecord[] = entry.killedTributes
        ? [...entry.killedTributes]
        : [];

      // Fallback for archived Hall of Fame games recorded before killedTributes existed
      if (victims.length === 0) {
        for (const stat of ledger.tributeSurvivalStats) {
          if (!stat.killedByKaiju) continue;
          const exactMatch = stat.killedByKaiju === entry.name;
          const burningMatch =
            entry.kaijuId === 'godzilla' &&
            stat.killedByKaiju === 'Burning Godzilla';
          const crossfireMatch =
            stat.killedByKaiju === `Godzilla vs. ${entry.name}` ||
            (entry.kaijuId === 'godzilla' &&
              stat.killedByKaiju.startsWith('Godzilla vs. '));
          if (exactMatch || burningMatch || crossfireMatch) {
            victims.push({
              tributeId: stat.tributeId,
              tributeName: stat.tributeName,
              district: stat.district,
              phaseLabel: crossfireMatch ? 'Titan Clash' : 'Arena Phase',
              cause: stat.killedByKaiju,
              context: crossfireMatch ? 'crossfire' : 'rampage',
            });
          }
        }
        if (victims.length === 0) {
          for (const clash of ledger.crossfireHistory) {
            if (clash.kaijuId === entry.kaijuId || entry.kaijuId === 'godzilla') {
              for (const cname of clash.casualtyNames) {
                const snap = rosterByName.get(cname);
                victims.push({
                  tributeId: snap?.id ?? `${clash.id}_${cname}`,
                  tributeName: cname,
                  district: snap?.district ?? 0,
                  phaseLabel: clash.phaseLabel,
                  cause: `Godzilla vs. ${clash.kaijuName} crossfire`,
                  context: 'crossfire',
                });
              }
            }
          }
        }
      }

      // Deduplicate by tributeId + context just in case
      const seen = new Set<string>();
      victims = victims.filter((v) => {
        const key = `${v.tributeId}_${v.context}`;
        if (seen.has(key)) return false;
        seen.add(key);
        uniqueVictimIds.add(v.tributeId);
        return true;
      });

      const rampageKills = entry.rampageKills ?? 0;
      const crossfireKills =
        entry.crossfireKills ??
        victims.filter((v) => v.context === 'crossfire').length;
      const finalEventKills =
        entry.finalEventKills ??
        victims.filter((v) => v.context === 'final_event').length;
      const militaryKills = victims.filter((v) => v.context === 'military').length;
      const militaryEncounters =
        entry.militaryEncounters && entry.militaryEncounters.length > 0
          ? entry.militaryEncounters
          : (ledger.militaryHistory ?? []).filter(
              (m) => m.kaijuId === entry.kaijuId
            );
      const totalKills = Math.max(
        victims.length,
        rampageKills + crossfireKills + finalEventKills + militaryKills
      );

      return {
        entry,
        victims,
        rampageKills,
        crossfireKills,
        finalEventKills,
        militaryKills,
        militaryEncounters,
        totalKills,
      };
    });

    const uniqueTotalKills = Math.max(
      uniqueVictimIds.size,
      ledger.totalRampageKills +
        ledger.totalCrossfireKilled +
        (ledger.totalMilitaryKills ?? 0)
    );
    const totalMilitaryEncounters =
      ledger.totalMilitaryEncounters ??
      (ledger.militaryHistory ?? []).length;

    return {
      entries,
      uniqueTotalKills,
      crossfireCount: ledger.crossfireHistory.length,
      totalMilitaryEncounters,
    };
  }, [page.arenaThemeId, page.kaijuLedgerSnapshot, page.rosterSnapshot]);

  return (
    <div className="space-y-8">
      {archiveMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#181F26] border border-[#D4AF37]/50 rounded-xl px-5 py-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F8FAFC]">
            <Crown className="w-4 h-4 text-[#D4AF37]" />
            <span>Archived Results · Game #{archiveMode.gameNumber}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {archiveMode.onLoadRoster && (
              <button
                type="button"
                onClick={archiveMode.onLoadRoster}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0F1419] text-[#E6ECF2] border border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-lg transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Load This Roster
              </button>
            )}
            <button
              type="button"
              onClick={archiveMode.onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Back to Hall of Fame
            </button>
          </div>
        </div>
      )}

      {/* Victor Announcement Hero */}
      <section className="relative rounded-xl overflow-hidden border border-[#D4AF37]/40 bg-[#181F26]">
        <div
          className={`relative w-full transition-[height] duration-300 ease-out ${
            bannerExpanded
              ? 'h-80 sm:h-[26rem] md:h-[32rem] lg:h-[37rem] max-h-[75vh]'
              : 'h-56 sm:h-64'
          }`}
        >
          <BannerPreviewByKey
            bannerKey={resultBannerKey}
            arenaThemeId={page.arenaThemeId}
            expanded={bannerExpanded}
            className="w-full h-full"
          />
          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
              bannerExpanded
                ? 'bg-gradient-to-t from-[#0F1419]/95 via-[#0F1419]/35 to-transparent'
                : 'bg-gradient-to-t from-[#0F1419] via-[#0F1419]/70 to-[#0F1419]/20'
            }`}
          />

          <div className="phase-banner-hero-text absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setBannerExpanded(!bannerExpanded)}
              aria-expanded={bannerExpanded}
              title={bannerExpanded ? 'Collapse banner to compact height' : 'Expand banner to view more of the scene'}
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] bg-[#0F1419]/80 hover:bg-[#0F1419]/90 border border-white/20 hover:border-[#D4AF37]/70 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              {bannerExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Collapse Banner</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Expand Banner</span>
                </>
              )}
            </button>
            <div className="flex items-end gap-4">
              {victorSnapshots.some((v) => v.avatarUrl) && (
                <div className="flex items-center -space-x-2 shrink-0">
                  {victorSnapshots.slice(0, 6).map((v) => (
                    <TributeAvatar
                      key={v.id}
                      src={v.avatarUrl}
                      name={v.name}
                      size="xl"
                      className={
                        v.isWhiteLantern || v.lanternColor === 'White'
                          ? 'tribute-avatar-white-lantern-pulse ring-2 ring-white'
                          : 'ring-2 ring-[#D4AF37]'
                      }
                    />
                  ))}
                  {victorSnapshots.length > 6 && (
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0F1419]/90 border-2 border-[#D4AF37] text-xs font-mono font-bold text-[#F5D76E]">
                      +{victorSnapshots.length - 6}
                    </span>
                  )}
                </div>
              )}
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#D4AF37] mb-2">
                  <Crown className="w-4 h-4" />
                  <span>Final Results · Day {page.dayNumber}</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold text-[#F8FAFC]">
                  {victorHeadline}
                </h1>
                <p className="text-sm sm:text-base text-[#CBD5E1] mt-2 max-w-2xl">
                  {victors.resolutionText}
                </p>
              </div>
            </div>
          </div>
        </div>
        {page.godzillaEpilogueText && (
          <div className="px-6 py-4 bg-[#0B1220] border-t border-[#38BDF8]/30 flex items-start gap-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0284C7]/25 border border-[#38BDF8]/50 text-[10px] font-mono font-bold uppercase tracking-wider text-[#7DD3FC] shrink-0 mt-0.5">
              <KaijuIcon className="w-3.5 h-3.5" />
              Kaiju Epilogue
            </span>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              {page.godzillaEpilogueText}
            </p>
          </div>
        )}
        {page.arenaThemeId === 'monster_tamer' && victorSnapshots.length > 0 && (
          <div className="px-6 py-4 bg-[#120F16] border-t border-[#EF4444]/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EF4444]/20 border border-[#EF4444]/55 text-[10px] font-mono font-bold uppercase tracking-wider text-[#FCA5A5]">
                  <MonsterElementIcon element={victorSnapshots[0]?.partnerMonsterElement ?? 'Pyroclast'} className="w-3.5 h-3.5" />
                  Champion Tamer Hall of Fame
                </span>
                <span className="text-xs font-semibold text-[#F8FAFC]">
                  {victorSnapshots.map((v) => v.name).join(' & ')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#CBD5E1]">
                <span>
                  Wild Caught: <strong className="text-[#F8FAFC]">{victorSnapshots.reduce((s, v) => s + (v.wildMonstersCaught ?? 0), 0)}</strong>
                </span>
                <span>
                  Blood Badges: <strong className="text-[#FCA5A5]">{victorSnapshots.reduce((s, v) => s + (v.bloodBadges?.length ?? 0), 0)}</strong>
                </span>
                {victorSnapshots.some((v) => (v.legendariesCaught ?? 0) > 0) && (
                  <span className="text-[#F5D76E] font-bold">
                    Legendaries Claimed: {victorSnapshots.reduce((s, v) => s + (v.legendariesCaught ?? 0), 0)}
                  </span>
                )}
                {victorSnapshots.some((v) => (v.rocketeersDefeated ?? 0) > 0) && (
                  <span>
                    Rocketeers Slain: <strong className="text-[#F8FAFC]">{victorSnapshots.reduce((s, v) => s + (v.rocketeersDefeated ?? 0), 0)}</strong>
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {victorSnapshots.flatMap((v) =>
                (v.monsterParty ?? []).map((mon) => {
                  const vis = getElementVisual(mon.element);
                  const secVis = mon.secondaryElement ? getElementVisual(mon.secondaryElement) : null;
                  return (
                    <div
                      key={`${v.id}_${mon.uid}`}
                      className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 ${
                        mon.rarity === 'Legendary'
                          ? 'bg-[#1A150B] border-[#D4AF37]/60'
                          : 'bg-[#0F1419] border-[#2A3441]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#F8FAFC]">
                          <span className={vis.textClass}>
                            <MonsterElementIcon element={mon.element} className="w-3.5 h-3.5 shrink-0" />
                          </span>
                          {secVis && (
                            <span className={secVis.textClass}>
                              <MonsterElementIcon element={mon.secondaryElement!} className="w-3 h-3 shrink-0" />
                            </span>
                          )}
                          <span className="truncate">{mon.name}</span>
                          {mon.corrupted && (
                            <span className="text-[9px] font-mono px-1 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
                              Shadow
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-[#94A3B8] truncate">
                          {mon.rarity} · {mon.element}{mon.secondaryElement ? `/${mon.secondaryElement}` : ''} · {mon.kills} KO{mon.kills === 1 ? '' : 's'}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-[#F5D76E] shrink-0">
                        Lv.{mon.level}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
        {page.arenaThemeId === 'dragon_rider_peaks' && victorSnapshots.length > 0 && (
          <div className="px-6 py-4 bg-[#140E0C] border-t border-[#F97316]/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#F97316]/20 border border-[#F97316]/55 text-[10px] font-mono font-bold uppercase tracking-wider text-[#FDBA74]">
                  Sky-Sovereign Dragon Roster
                </span>
                <span className="text-xs font-semibold text-[#F8FAFC]">
                  {victorSnapshots.map((v) => v.name).join(' & ')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#CBD5E1]">
                {victorSnapshots.some((v) => v.dragonAlphaCrest) && (
                  <span className="text-[#F5D76E] font-bold">
                    Alpha Wyrm Slayer
                  </span>
                )}
                {victorSnapshots.some((v) => v.dragonHatchlingWingman) && (
                  <span className="text-[#C4B5FD] font-bold">
                    Hatchling Wingman Bonded
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {victorSnapshots.map((v) => (
                <div
                  key={`ds_victor_${v.id}`}
                  className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 ${
                    v.dragonAlphaCrest
                      ? 'bg-[#1C140A] border-[#D4AF37]/60'
                      : 'bg-[#0F1419] border-[#2A3441]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#F8FAFC]">
                      <span className="truncate">
                        {v.dragonName ? `${v.dragonName} (${v.powerName ?? 'Dragon'})` : `${v.name} — Unmounted Victor`}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-[#94A3B8] truncate">
                      Rider: {v.name}
                      {v.dragonClass ? ` · ${v.dragonClass}` : ''}
                      {v.powerCategory ? ` · ${v.powerCategory}` : ''}
                    </div>
                  </div>
                  {v.powerLevel ? (
                    <span className="text-[11px] font-mono font-bold text-[#FDBA74] shrink-0">
                      Lv.{v.powerLevel}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-[#94A3B8] shrink-0">
                      Trapper
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        {page.blackestNightSummary && (
          <div className="px-6 py-4 bg-[#090B12] border-t border-[#64748B]/40 flex items-start gap-3">
            <span
              className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 mt-0.5 ${
                page.blackLanternCorpsVictory
                  ? 'bg-[#1E293B] border-[#CBD5E1]/60 text-[#F8FAFC]'
                  : 'bg-[#0F172A] border-[#38BDF8]/50 text-[#BAE6FD]'
              }`}
            >
              {page.blackLanternCorpsVictory ? 'Black Lantern Corps' : 'Blackest Night Report'}
            </span>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              {page.blackLanternCorpsVictory
                ? `Nekron (${page.blackestNightSummary.nekronKills} reaped) and Black Lantern revenants (${page.blackestNightSummary.blackLanternNames.join(', ') || 'undead horde'} — ${page.blackestNightSummary.blackLanternKills} slain) extinguished every living light on Oa.`
                : `The Coalition of Light vanquished Nekron${
                    page.blackestNightSummary.nekronSlayers?.length
                      ? ` (dealt the final blow by ${page.blackestNightSummary.nekronSlayers.join(', ')})`
                      : ''
                  } after enduring ${page.blackestNightSummary.nekronKills} Nekron and ${page.blackestNightSummary.blackLanternKills} Black Lantern casualties (${page.blackestNightSummary.blackLanternNames.join(', ') || 'undead revenants'}).`}
            </p>
          </div>
        )}
        {page.lanternCorpsDirectory && page.lanternCorpsDirectory.corpsSummary.length > 0 && (
          <div className="px-6 py-5 bg-[#080E16] border-t border-[#10B981]/35 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded border bg-[#10B981]/15 border-[#10B981]/50 text-[10px] font-mono font-bold uppercase tracking-wider text-[#6EE7B7]">
                  Lantern Corps Directory &amp; History
                </span>
                <span className="text-[11px] font-mono text-[#94A3B8]">
                  Emotional Spectrum Roster ({page.lanternCorpsDirectory.corpsSummary.length} Corps Active)
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {page.lanternCorpsDirectory.corpsSummary.map((corps) => {
                const corpsStyle: Record<string, { border: string; badge: string; title: string }> = {
                  Green: { border: 'border-[#10B981]/45', badge: 'text-[#6EE7B7] bg-[#10B981]/15', title: 'Green Lantern Corps (Will)' },
                  Yellow: { border: 'border-[#EAB308]/45', badge: 'text-[#FDE047] bg-[#EAB308]/15', title: 'Sinestro Corps (Fear)' },
                  Red: { border: 'border-[#EF4444]/45', badge: 'text-[#FCA5A5] bg-[#EF4444]/15', title: 'Red Lantern Corps (Rage)' },
                  Blue: { border: 'border-[#38BDF8]/45', badge: 'text-[#7DD3FC] bg-[#38BDF8]/15', title: 'Blue Lantern Corps (Hope)' },
                  Orange: { border: 'border-[#F97316]/45', badge: 'text-[#FDBA74] bg-[#F97316]/15', title: 'Orange Lanterns (Avarice)' },
                  Indigo: { border: 'border-[#818CF8]/45', badge: 'text-[#C7D2FE] bg-[#818CF8]/15', title: 'Indigo Tribe (Compassion)' },
                  Violet: { border: 'border-[#EC4899]/45', badge: 'text-[#F9A8D4] bg-[#EC4899]/15', title: 'Star Sapphires (Love)' },
                  White: { border: 'border-white/60', badge: 'text-white bg-white/20', title: 'White Lantern Corps (Life)' },
                  Black: { border: 'border-[#94A3B8]/50', badge: 'text-[#E2E8F0] bg-[#1E293B]', title: 'Black Lantern Corps (Death)' },
                };
                const st = corpsStyle[corps.corpsColor] ?? {
                  border: 'border-[#334155]',
                  badge: 'text-[#CBD5E1] bg-[#1E293B]',
                  title: `${corps.corpsColor} Lantern Corps`,
                };
                return (
                  <div
                    key={corps.corpsColor}
                    className={`rounded-lg border ${st.border} bg-[#0F172A]/85 p-3 space-y-2 ${
                      corps.corpsColor === 'White' ? 'tribute-card-white-lantern-pulse' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${st.badge}`}>
                        {st.title}
                      </span>
                      <span className="text-[10px] font-mono text-[#94A3B8]">
                        {corps.totalMembers} total
                      </span>
                    </div>
                    {corps.currentMembers.length > 0 && (
                      <div className="text-[11px] text-[#E2E8F0] leading-snug">
                        <span className="text-[10px] font-mono uppercase text-[#94A3B8] mr-1">
                          Final / Standing:
                        </span>
                        {corps.currentMembers.map((m, idx) => (
                          <span key={m.id}>
                            {idx > 0 ? ', ' : ''}
                            <span className={m.alive ? 'font-semibold text-[#F8FAFC]' : 'text-[#94A3B8] line-through'}>
                              {m.name} (D{m.district})
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                    {corps.formerMembers.length > 0 && (
                      <div className="text-[11px] text-[#94A3B8] leading-snug">
                        <span className="text-[10px] font-mono uppercase text-[#64748B] mr-1">
                          Former:
                        </span>
                        {corps.formerMembers.map((fm, idx) => (
                          <span key={`${fm.id}_${idx}`}>
                            {idx > 0 ? ', ' : ''}
                            <span>
                              {fm.name}
                              {fm.leftReason ? ` (${fm.leftReason})` : ''}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {page.lanternCorpsDirectory.history.length > 0 && (
              <details className="rounded-lg border border-[#2A3441] bg-[#0B121B]/80 px-3 py-2">
                <summary className="text-[11px] font-mono font-semibold text-[#94A3B8] cursor-pointer hover:text-[#F8FAFC]">
                  Full Lantern Ring Transfer &amp; Corps History ({page.lanternCorpsDirectory.history.length} records)
                </summary>
                <div className="mt-2 max-h-52 overflow-y-auto space-y-1 pr-1">
                  {page.lanternCorpsDirectory.history.map((h, idx) => (
                    <div key={`${h.tributeId}_${idx}`} className="text-[11px] text-[#CBD5E1] flex items-center justify-between gap-2 border-b border-[#1E293B]/60 pb-1">
                      <span className="truncate">
                        <strong className="text-[#F8FAFC]">{h.tributeName}</strong> (D{h.district}) —{' '}
                        <span className="font-mono text-[#6EE7B7]">{h.corpsColor} Corps</span>{' '}
                        <span className="text-[#94A3B8]">[{h.role.replace(/_/g, ' ')}]</span>
                      </span>
                      <span className="text-[10px] font-mono text-[#64748B] shrink-0">
                        {h.joinedPhase}
                        {h.leftPhase ? ` → ${h.leftPhase}${h.leftReason ? ` (${h.leftReason})` : ''}` : h.isCurrent ? ' · Active' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}
        {page.arcticStationSummary && (
          <div className="px-6 py-4 bg-[#0B0D17] border-t border-[#E879F9]/35 space-y-3.5">
            <div className="flex items-start gap-3">
              <span
                className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 mt-0.5 ${
                  arcticOutcome === 'thing_victory'
                    ? 'bg-[#D946EF]/25 border-[#E879F9]/70 text-[#F5D0FE]'
                    : arcticOutcome === 'two_victors' || arcticOutcome === 'one_victor'
                    ? 'bg-[#0284C7]/25 border-[#38BDF8]/60 text-[#BAE6FD]'
                    : 'bg-[#1E293B] border-[#64748B]/60 text-[#CBD5E1]'
                }`}
              >
                {arcticOutcome === 'thing_victory'
                  ? 'Outpost 31 · Assimilated'
                  : 'Outpost 31 · Incident Log'}
              </span>
              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                {page.arcticStationSummary.totalAssimilated} total organism host
                {page.arcticStationSummary.totalAssimilated === 1 ? '' : 's'} tracked ·{' '}
                {page.arcticStationSummary.bloodTestsRun} blood test
                {page.arcticStationSummary.bloodTestsRun === 1 ? '' : 's'} ·{' '}
                {page.arcticStationSummary.exposedThingsSlain} exposed Thing
                {page.arcticStationSummary.exposedThingsSlain === 1 ? '' : 's'} incinerated ·{' '}
                {page.arcticStationSummary.exposedThingsEscaped} escaped into the ice
                {(page.arcticStationSummary.escapedThingsKilledLater ?? 0) > 0
                  ? ` (${page.arcticStationSummary.escapedThingsKilledLater} later burned out)`
                  : ''}
                {(page.arcticStationSummary.sabotagesCommitted ?? 0) > 0
                  ? ` · ${page.arcticStationSummary.sabotagesCommitted} sabotage${page.arcticStationSummary.sabotagesCommitted === 1 ? '' : 's'}`
                  : ''}
                {(page.arcticStationSummary.quarantinesEnacted ?? 0) > 0
                  ? ` · ${page.arcticStationSummary.quarantinesEnacted} quarantine${page.arcticStationSummary.quarantinesEnacted === 1 ? '' : 's'}`
                  : ''}
                {(page.arcticStationSummary.cluesDiscovered ?? 0) > 0
                  ? ` · ${page.arcticStationSummary.cluesDiscovered} clue${page.arcticStationSummary.cluesDiscovered === 1 ? '' : 's'} uncovered`
                  : ''}
                {(page.arcticStationSummary.escapedThingAmbushes ?? 0) > 0
                  ? ` · ${page.arcticStationSummary.escapedThingAmbushes} escaped-Thing ambush${page.arcticStationSummary.escapedThingAmbushes === 1 ? '' : 'es'}`
                  : ''}.
                {page.arcticStationSummary.survivingThingNames.length > 0
                  ? ` Surviving organism host${
                      page.arcticStationSummary.survivingThingNames.length === 1 ? '' : 's'
                    }: ${page.arcticStationSummary.survivingThingNames.join(', ')}.`
                  : ''}
                {page.arcticStationSummary.powerOutage
                  ? ' Station generators failed in the finale — extraction required Gamemaker intervention.'
                  : ''}
              </p>
            </div>

            {page.arcticStationSummary.thingDossiers &&
              page.arcticStationSummary.thingDossiers.length > 0 && (
                <div className="pt-3 border-t border-[#E879F9]/25 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#F0ABFC]">
                      &ldquo;The Things&rdquo; Outbreak Dossier ({page.arcticStationSummary.thingDossiers.length} Host
                      {page.arcticStationSummary.thingDossiers.length === 1 ? '' : 's'})
                    </div>
                    <span className="text-[11px] text-[#94A3B8]">
                      Assimilation timeline, kills, exposures &amp; final fates
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {page.arcticStationSummary.thingDossiers.map((d) => {
                      const statusLabel =
                        d.finalStatus === 'won'
                          ? 'Things Won'
                          : d.finalStatus === 'slain'
                          ? 'Incinerated'
                          : d.finalStatus === 'escaped'
                          ? 'Escaped Into Ice'
                          : d.finalStatus === 'alive_unexposed'
                          ? 'Survived Unexposed'
                          : 'Died Unexposed';
                      const statusStyle =
                        d.finalStatus === 'won' || d.finalStatus === 'alive_unexposed'
                          ? 'bg-[#D946EF]/25 border-[#E879F9]/70 text-[#F5D0FE]'
                          : d.finalStatus === 'escaped'
                          ? 'bg-[#F59E0B]/20 border-[#F59E0B]/60 text-[#FDE68A]'
                          : 'bg-[#EF4444]/15 border-[#EF4444]/50 text-[#FCA5A5]';
                      return (
                        <div
                          key={d.id}
                          className="p-3 rounded-lg bg-[#131920] border border-[#2A3441] space-y-1.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-[#F8FAFC]">{d.name}</span>
                              {d.isPatientZero && (
                                <span className="px-1.5 py-0.5 rounded bg-[#D946EF]/20 border border-[#E879F9]/60 text-[10px] font-mono font-bold uppercase text-[#F5D0FE]">
                                  Patient Zero
                                </span>
                              )}
                            </div>
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold uppercase ${statusStyle}`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#CBD5E1]">
                            <span className="text-[#94A3B8]">Assimilated: </span>
                            <span className="text-[#F8FAFC] font-medium">{d.assimilatedWhen}</span>
                            {' — '}
                            {d.assimilatedHow}
                            {d.assimilatedByName ? ` (by ${d.assimilatedByName})` : ''}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums pt-0.5">
                            <span className="text-[#F0ABFC]">
                              {d.assimilations} assimilation{d.assimilations === 1 ? '' : 's'} · {d.kills} Thing kill
                              {d.kills === 1 ? '' : 's'}
                            </span>
                            <span className={d.exposed ? 'text-[#FCA5A5]' : 'text-[#6EE7B7]'}>
                              {d.exposed
                                ? `Exposed ${d.exposedWhen ?? ''}${d.exposedHow ? ` (${d.exposedHow})` : ''}`
                                : 'Never Exposed'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
          </div>
        )}
      </section>

      {/* Compact Grouped Post-Game Action Bar */}
      <div className="bg-[#181F26] border border-[#2A3441] rounded-xl px-5 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Primary Action & Context */}
          <div className="flex flex-wrap items-center gap-3">
            {!archiveMode && (
              <button
                type="button"
                onClick={onRunAgainSameRoster}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap cursor-pointer shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Run Again (Same Roster)
              </button>
            )}
            <div className="space-y-0.5">
              <p className="text-xs text-[#94A3B8]">
                {archiveMode
                  ? 'Viewing archived results from the Hall of Fame.'
                  : 'Click any tribute in Standings for their story recap.'}
              </p>
              {saveGameError && (
                <p className="text-xs text-[#FCA5A5]">{saveGameError}</p>
              )}
            </div>
          </div>

          {/* Secondary Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {!archiveMode && victors.ids.length > 0 && (
              <button
                type="button"
                onClick={() => onSwapTributesForNextGame(victors.ids)}
                title="Lock the Victor(s) in the editor so you can randomize or replace everyone else"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#D4AF37]/40 rounded-lg hover:border-[#D4AF37] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                Keep Victor{victors.ids.length > 1 ? 's' : ''} &amp; Swap
              </button>
            )}
            {!archiveMode && (
              <button
                type="button"
                onClick={() => onSwapTributesForNextGame()}
                title="Return to the editor with your current roster & season stats intact to change some tributes"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4AF37]" />
                Swap Tributes
              </button>
            )}
            {onSaveGameToHallOfFame && (
              <button
                type="button"
                onClick={onSaveGameToHallOfFame}
                disabled={isGameSavedToHallOfFame}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  isGameSavedToHallOfFame
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#D4AF37] cursor-default'
                    : 'text-[#E6ECF2] bg-[#0F1419] border-[#2A3441] hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer'
                }`}
              >
                {isGameSavedToHallOfFame ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Save to Hall of Fame
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                unlockSpecialThemeIds(['vhs_camcorder']);
                onAchievementsUpdated?.();
                setRecapOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#F5D76E] bg-[#D4AF37]/15 border border-[#D4AF37]/60 rounded-lg hover:bg-[#D4AF37]/25 hover:border-[#D4AF37] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Newspaper className="w-3.5 h-3.5 text-[#D4AF37]" />
              Story Recap
            </button>
            {!archiveMode && (
              <button
                type="button"
                onClick={() => downloadChronicleTxt(pages)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                Chronicle (.txt)
              </button>
            )}
          </div>
        </div>

        {/* Results Category Tabs & Expand/Collapse Controls */}
        <div className="pt-3 border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Results category tabs"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { id: 'overview', label: 'Overview & Standings' },
                {
                  id: 'awards',
                  label: 'Awards & Records',
                  count:
                    trophies.length +
                    earnedBadgesByBadge.length +
                    unlockedAchievementIdsThisGame.length +
                    newlySetRecords.length,
                },
                {
                  id: 'drama',
                  label: 'Drama & Relationships',
                  count: teams.length + betrayals.length + romances.length + revenges.length,
                },
                {
                  id: 'events',
                  label: 'Deaths & Events',
                  count: deaths.length + arenaEvents.length,
                },
                { id: 'all', label: 'All Sections' },
              ] as const
            ).map((tab) => {
              const active = resultsTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setResultsTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#D4AF37] text-[#0F1419] border-[#D4AF37]'
                      : 'bg-[#0F1419] text-[#94A3B8] border-[#2A3441] hover:text-[#F8FAFC] hover:border-[#D4AF37]/50'
                  }`}
                >
                  <span>{tab.label}</span>
                  {'count' in tab && tab.count > 0 && (
                    <span
                      className={`font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded ${
                        active
                          ? 'bg-[#0F1419]/20 text-[#0F1419]'
                          : 'bg-[#181F26] text-[#CBD5E1]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setAllSectionsCollapsed(false)}
              className="px-2.5 py-1 text-[11px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] bg-[#0F1419] border border-[#2A3441] rounded-md cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => setAllSectionsCollapsed(true)}
              className="px-2.5 py-1 text-[11px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] bg-[#0F1419] border border-[#2A3441] rounded-md cursor-pointer"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {/* Godzilla Biome: Kaiju Kill Counts & Casualties */}
      {(resultsTab === 'overview' || resultsTab === 'events' || resultsTab === 'all') &&
        kaijuKillReport &&
        kaijuKillReport.entries.length > 0 && (
        <CollapsibleSection
          title={
            <>
              <Flame className="w-5 h-5 text-[#38BDF8]" />
              <span>Kaiju Kill Counts &amp; Casualties</span>
            </>
          }
          meta={`${kaijuKillReport.entries.length} Kaiju Appeared · ${kaijuKillReport.uniqueTotalKills} Tribute ${
            kaijuKillReport.uniqueTotalKills === 1 ? 'Kill' : 'Kills'
          } · ${kaijuKillReport.totalMilitaryEncounters} JSDF ${
            kaijuKillReport.totalMilitaryEncounters === 1 ? 'Assault' : 'Assaults'
          }`}
          isCollapsed={collapsedSections.kaijuKills}
          onToggle={() => toggleSection('kaijuKills')}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#94A3B8]">
              Every titan that entered Tokyo during this Games, showing total kills, JSDF/Monarch military engagements, and every tribute claimed in rampages, Titan Clash crossfires, military barrages, or Final Events. Click any fallen tribute to view their story recap.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {kaijuKillReport.entries.map(
                ({
                  entry,
                  victims,
                  rampageKills,
                  crossfireKills,
                  finalEventKills,
                  militaryKills,
                  militaryEncounters,
                  totalKills,
                }) => {
                  const isGodzilla = entry.kaijuId === 'godzilla';
                  const isFinalTitan =
                    entry.kaijuId === 'destoroyah' ||
                    entry.kaijuId === 'spacegodzilla';
                  const accentBorder = isGodzilla
                    ? 'border-[#38BDF8]/40 bg-[#0B1522]'
                    : isFinalTitan
                    ? 'border-[#EF4444]/40 bg-[#1A0E12]'
                    : 'border-[#FB923C]/35 bg-[#19120D]';
                  const nameColor = isGodzilla
                    ? 'text-[#7DD3FC]'
                    : isFinalTitan
                    ? 'text-[#FCA5A5]'
                    : 'text-[#FDBA74]';

                  const statusSummary =
                    entry.status === 'slain' && entry.slainBy
                      ? `Slain by ${entry.slainBy}${
                          entry.slainPhase ? ` (${entry.slainPhase})` : ''
                        }`
                      : entry.status === 'final_event'
                      ? isFinalTitan
                        ? `Final Event Titan${
                            entry.slainBy ? ` · Defeated by ${entry.slainBy}` : ''
                          }`
                        : 'Burning Godzilla · Final Event'
                      : isGodzilla
                      ? 'Survived · Returned to the Pacific'
                      : 'Active in Tokyo';

                  return (
                    <div
                      key={entry.kaijuId}
                      className={`rounded-xl border p-4 space-y-3 ${accentBorder}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className={`text-base font-bold ${nameColor} flex items-center gap-2 truncate`}>
                            <KaijuIcon kaijuId={entry.kaijuId} className="w-4 h-4 shrink-0" />
                            <span className="truncate">{entry.name}</span>
                          </h3>
                          <p className="text-[11px] text-[#94A3B8] mt-0.5">
                            {entry.arrivalPhase} · {statusSummary}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xl font-bold font-mono tabular-nums text-[#F8FAFC] leading-none">
                            {totalKills}
                          </div>
                          <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] mt-1">
                            {totalKills === 1 ? 'Kill' : 'Kills'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[#94A3B8] border-y border-white/10 py-2">
                        <span>
                          Rampage:{' '}
                          <strong className="text-[#E6ECF2]">{rampageKills}</strong>
                        </span>
                        {crossfireKills > 0 && (
                          <span>
                            Clash Crossfire:{' '}
                            <strong className="text-[#FDBA74]">{crossfireKills}</strong>
                          </span>
                        )}
                        {militaryKills > 0 && (
                          <span>
                            JSDF Crossfire:{' '}
                            <strong className="text-[#7DD3FC]">{militaryKills}</strong>
                          </span>
                        )}
                        {finalEventKills > 0 && (
                          <span>
                            Final Event:{' '}
                            <strong className="text-[#FCA5A5]">{finalEventKills}</strong>
                          </span>
                        )}
                        <span>
                          Injuries:{' '}
                          <strong className="text-[#CBD5E1]">
                            {entry.rampageInjuries}
                          </strong>
                        </span>
                        <span>
                          JSDF Assaults:{' '}
                          <strong className="text-[#38BDF8]">
                            {militaryEncounters.length}
                          </strong>
                        </span>
                      </div>

                      {victims.length > 0 ? (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                            <Skull className="w-3.5 h-3.5 text-[#EF4444]" />
                            <span>Tributes Killed</span>
                          </div>
                          <ul className="space-y-1">
                            {victims.map((v, idx) => {
                              const hasRosterEntry = page.rosterSnapshot.some(
                                (r) => r.id === v.tributeId
                              );
                              return (
                                <li
                                  key={`${entry.kaijuId}_${v.tributeId}_${idx}`}
                                  className="flex flex-wrap items-baseline justify-between gap-2 text-xs py-1 px-2 rounded bg-[#0F1419]/75 border border-white/5"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    {hasRosterEntry ? (
                                      <button
                                        type="button"
                                        onClick={() => setTimelineTributeId(v.tributeId)}
                                        className="font-semibold text-[#F8FAFC] hover:text-[#D4AF37] transition-colors cursor-pointer truncate"
                                        title={`View ${v.tributeName}'s full story recap`}
                                      >
                                        {v.tributeName}
                                      </button>
                                    ) : (
                                      <span className="font-semibold text-[#F8FAFC] truncate">
                                        {v.tributeName}
                                      </span>
                                    )}
                                    {v.district > 0 && (
                                      <span className="text-[10px] font-mono tabular-nums text-[#94A3B8] shrink-0">
                                        D{v.district}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#94A3B8] shrink-0">
                                    {v.context === 'crossfire' && (
                                      <span className="text-[#FDBA74]">Crossfire</span>
                                    )}
                                    {v.context === 'military' && (
                                      <span className="text-[#7DD3FC]">JSDF Barrage</span>
                                    )}
                                    {v.context === 'final_event' && (
                                      <span className="text-[#FCA5A5]">Final Event</span>
                                    )}
                                    <span>{v.phaseLabel}</span>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ) : (
                        <p className="text-xs text-[#64748B] italic">
                          No tributes killed during its time in Tokyo.
                        </p>
                      )}

                      {militaryEncounters.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-white/10">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8] flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-[#38BDF8]" />
                            <span>
                              JSDF &amp; Monarch Military Encounters ({militaryEncounters.length})
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {militaryEncounters.map((m) => (
                              <li
                                key={m.id}
                                className="text-xs py-1.5 px-2 rounded bg-[#0F1419]/75 border border-white/5 space-y-0.5"
                              >
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <span className="font-semibold text-[#E2E8F0]">
                                    {m.assaultName}{' '}
                                    <span className="text-[10px] font-mono uppercase text-[#7DD3FC]">
                                      (Tier {m.tier})
                                    </span>
                                  </span>
                                  <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                                    {m.locationLabel} · {m.phaseLabel}
                                  </span>
                                </div>
                                <div className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                                  +{m.areaDamage}% rubble
                                  {m.nuclearChargeAdded > 0
                                    ? ` · +${m.nuclearChargeAdded}% charge`
                                    : ''}
                                  {m.tributesCaught > 0
                                    ? ` · ${m.tributesEscaped} escaped, ${m.tributesInjured} hurt, ${m.tributesKilled} killed`
                                    : ' · no tributes caught'}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* Alien vs. Predator — Species Clash & Kill Ledger (Native AvP Pyramid & Cross-Biome Combinations) */}
      {(resultsTab === 'overview' || resultsTab === 'events' || resultsTab === 'all') &&
        page.avpClashReport?.active && (
        <CollapsibleSection
          title={
            <>
              <Swords className="w-5 h-5 text-[#22D3EE]" />
              <span>
                Alien vs. Predator — Species Clash &amp; Kill Ledger
                {page.avpClashReport.isCrossBiome ? ' (Cross-Biome War)' : ''}
              </span>
            </>
          }
          meta={`${page.avpClashReport.predatorXenoKills} Xenos Slain by Predators · ${page.avpClashReport.xenoPredatorKills} Predators Slain by Xenos`}
          isCollapsed={collapsedSections.avpClash}
          onToggle={() => toggleSection('avpClash')}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#94A3B8]">
              Direct species-warfare scoreboard comparing Yautja Predators (superior 1-on-1 hunters) against outnumbering Xenomorph swarms, alongside each side’s tribute kill tally.
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#22D3EE]/35 bg-[#101823] p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#67E8F9]">
                  Predators → Xenomorphs
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#22D3EE] mt-1">
                  {page.avpClashReport.predatorXenoKills}
                </div>
                <div className="text-[11px] text-[#94A3B8] mt-1">
                  Xenomorphs killed by Predators
                </div>
              </div>
              <div className="rounded-xl border border-[#A3E635]/35 bg-[#111A14] p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#BEF264]">
                  Xenomorphs → Predators
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#A3E635] mt-1">
                  {page.avpClashReport.xenoPredatorKills}
                </div>
                <div className="text-[11px] text-[#94A3B8] mt-1">
                  Predators killed by Xenomorphs
                </div>
              </div>
              <div className="rounded-xl border border-[#38BDF8]/30 bg-[#121721] p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#93C5FD]">
                  Predators → Tributes
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#38BDF8] mt-1">
                  {page.avpClashReport.predatorTributeKills}
                </div>
                <div className="text-[11px] text-[#94A3B8] mt-1">
                  Tributes claimed by Predators
                </div>
              </div>
              <div className="rounded-xl border border-[#4ADE80]/30 bg-[#121A16] p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#86EFAC]">
                  Xenomorphs → Tributes
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#4ADE80] mt-1">
                  {page.avpClashReport.xenoTributeKills}
                </div>
                <div className="text-[11px] text-[#94A3B8] mt-1">
                  Tributes claimed by Xenomorphs
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#0F1822] border border-white/10 text-[#E2E8F0]">
                Direct Species Clashes: {page.avpClashReport.totalClashes}
              </span>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#0F1822] border border-white/10 text-[#67E8F9]">
                Predators Surviving: {page.avpClashReport.predatorsRemaining}/{page.avpClashReport.predatorsTotal}
              </span>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#0F1822] border border-white/10 text-[#BEF264]">
                Xenomorphs Remaining: {page.avpClashReport.xenosRemaining} ({page.avpClashReport.xenosTotalSlain} Total Slain)
              </span>
              {page.avpClashReport.predatorNamesSlainByXenos.length > 0 && (
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#1C1216] border border-[#F43F5E]/35 text-[#FDA4AF]">
                  Predators Slain by Xenos: {page.avpClashReport.predatorNamesSlainByXenos.join(', ')}
                </span>
              )}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* USCSS Nostromo & LV-426 Hadley's Hope: Weyland-Yutani / USCM After-Action Breakdown */}
      {(resultsTab === 'overview' || resultsTab === 'events' || resultsTab === 'all') &&
        alienMissionReport && (
        <CollapsibleSection
          title={
            <>
              <Skull
                className={`w-5 h-5 ${
                  alienMissionReport.mode === 'nutcracker_kingdom' ? 'text-[#E11D48]' : 'text-[#22C55E]'
                }`}
              />
              <span>{alienMissionReport.title}</span>
            </>
          }
          meta={alienMissionReport.summaryMeta}
          isCollapsed={collapsedSections.alienReport}
          onToggle={() => toggleSection('alienReport')}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#94A3B8]">
              {alienMissionReport.subtitle}
            </p>
            {alienMissionReport.footerHighlights.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {alienMissionReport.footerHighlights.map((line, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#0F1822] border border-white/10 text-[#E2E8F0]"
                  >
                    {line}
                  </span>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alienMissionReport.cards.map((card) => {
                const hasKills = card.victims.length > 0;
                return (
                  <div
                    key={card.key}
                    className={`rounded-xl border p-4 space-y-3 ${
                      hasKills
                        ? 'border-white/15 bg-[#12161D]'
                        : 'border-[#2A3441] bg-[#10151C]/70'
                    }`}
                    style={hasKills ? { borderColor: `${card.accentHex}55` } : undefined}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: card.accentHex }}
                          />
                          {card.bossCard ? (
                            <button
                              type="button"
                              onClick={() => setInspectedBoss(card.bossCard)}
                              className="text-base font-bold text-[#F8FAFC] hover:text-[#D4AF37] transition-colors truncate text-left cursor-pointer"
                            >
                              {card.name}
                            </button>
                          ) : (
                            <h3 className="text-base font-bold text-[#F8FAFC] truncate">
                              {card.name}
                            </h3>
                          )}
                        </div>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">{card.subtitle}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div
                          className="text-xl font-bold font-mono tabular-nums leading-none"
                          style={{ color: hasKills ? card.accentHex : '#64748B' }}
                        >
                          {card.victims.length}
                        </div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] mt-1">
                          {card.victims.length === 1 ? 'Kill' : 'Kills'}
                        </div>
                      </div>
                    </div>
                    {hasKills ? (
                      <ul className="space-y-2 border-t border-white/10 pt-2.5">
                        {card.victims.map((v) => (
                          <li
                            key={`${card.key}_${v.tributeId}_${v.order}`}
                            className="rounded-lg bg-[#161D26] border border-white/5 px-3 py-2 text-xs space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setTimelineTributeId(v.tributeId)}
                                className="font-semibold text-[#F8FAFC] hover:text-[#D4AF37] transition-colors text-left cursor-pointer"
                              >
                                {v.name}
                                <span className="ml-1.5 text-[11px] font-mono font-normal text-[#94A3B8]">
                                  (District {v.district})
                                </span>
                              </button>
                              <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[#CBD5E1] shrink-0">
                                {v.phaseLabel}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug">{v.causeOfDeath}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-[#64748B] italic border-t border-white/5 pt-2">
                        No casualties recorded under this hazard.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* Comic Biomes (Marvel, DC, X-Men, Spider-Man): Roaming Crisis Bosses Encountered */}
      {(resultsTab === 'overview' || resultsTab === 'events' || resultsTab === 'all') &&
        page.comicCrisisBossReport &&
        page.comicCrisisBossReport.length > 0 && (
        <CollapsibleSection
          title={
            <>
              <Shield className="w-5 h-5 text-[#EF4444]" />
              <span>Crisis Bosses Encountered</span>
            </>
          }
          meta={`${page.comicCrisisBossReport.length} ${
            page.comicCrisisBossReport.length === 1 ? 'Crisis Threat' : 'Crisis Threats'
          } · ${page.comicCrisisBossReport.reduce((s, b) => s + b.kills, 0)} Tribute ${
            page.comicCrisisBossReport.reduce((s, b) => s + b.kills, 0) === 1 ? 'Kill' : 'Kills'
          }`}
          isCollapsed={collapsedSections.crisisBosses}
          onToggle={() => toggleSection('crisisBosses')}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#94A3B8]">
              Every roaming supervillain or Crisis-level threat that entered the arena during this Games, showing who toppled them and any tributes claimed during their rampage.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {page.comicCrisisBossReport.map((boss) => {
                const defeated = !boss.alive;
                const borderStyle = defeated
                  ? 'border-[#D4AF37]/35 bg-[#171611]'
                  : 'border-[#EF4444]/40 bg-[#1B1012]';
                const statusLine = defeated
                  ? boss.slayerNames && boss.slayerNames.length > 0
                    ? `Defeated by ${boss.slayerNames.join(' & ')}`
                    : 'Defeated in Combat'
                  : `Still Active (${boss.hp}/${boss.maxHp} HP left)`;

                return (
                  <div
                    key={boss.id}
                    className={`rounded-xl border p-4 space-y-3 ${borderStyle}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-[#F8FAFC] truncate">
                          {boss.name}
                        </h3>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">
                          {boss.title} ·{' '}
                          <span className={defeated ? 'text-[#D4AF37]' : 'text-[#FCA5A5]'}>
                            {statusLine}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xl font-bold font-mono tabular-nums text-[#F8FAFC] leading-none">
                          {boss.kills}
                        </div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] mt-1">
                          {boss.kills === 1 ? 'Kill' : 'Kills'}
                        </div>
                      </div>
                    </div>

                    {boss.killedNames.length > 0 ? (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                          <Skull className="w-3.5 h-3.5 text-[#EF4444]" />
                          <span>Tributes Claimed</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {boss.killedNames.map((kName, idx) => {
                            const snap = page.rosterSnapshot.find((r) => r.name === kName);
                            return snap ? (
                              <button
                                key={`${boss.id}_${kName}_${idx}`}
                                type="button"
                                onClick={() => setTimelineTributeId(snap.id)}
                                className="text-xs font-semibold px-2 py-0.5 rounded bg-[#0F1419]/80 border border-white/10 text-[#F8FAFC] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
                              >
                                {kName} (D{snap.district})
                              </button>
                            ) : (
                              <span
                                key={`${boss.id}_${kName}_${idx}`}
                                className="text-xs font-semibold px-2 py-0.5 rounded bg-[#0F1419]/80 border border-white/10 text-[#F8FAFC]"
                              >
                                {kName}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#64748B] italic">
                        No tributes killed during this Crisis threat.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* Freddy's After-Hours Pizzeria (FNAF): Per-Animatronic Kill Breakdown */}
      {(resultsTab === 'overview' || resultsTab === 'events' || resultsTab === 'all') &&
        fnafAnimatronicReport && (
        <CollapsibleSection
          title={
            <>
              <Skull className="w-5 h-5 text-[#F59E0B]" />
              <span>Animatronic Kill Breakdown</span>
            </>
          }
          meta={`${fnafAnimatronicReport.totalKills} Animatronic ${
            fnafAnimatronicReport.totalKills === 1 ? 'Kill' : 'Kills'
          } · 6 Animatronics`}
          isCollapsed={collapsedSections.fnafAnimatronics}
          onToggle={() => toggleSection('fnafAnimatronics')}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#94A3B8]">
              Complete after-hours kill ledger for Freddy Fazbear (including 0% Power Outage ambushes), Bonnie, Chica, Foxy, The Puppet, and Golden Freddy—detailing every tribute claimed, when it occurred, and how they fell.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fnafAnimatronicReport.rows.map((bot) => {
                const hasKills = bot.kills > 0;
                return (
                  <div
                    key={bot.key}
                    className={`rounded-xl border p-4 space-y-3 ${
                      hasKills
                        ? 'border-white/15 bg-[#12161D]'
                        : 'border-[#2A3441] bg-[#10151C]/70'
                    }`}
                    style={
                      hasKills
                        ? { borderColor: `${bot.accentHex}55` }
                        : undefined
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: bot.accentHex }}
                          />
                          {bot.bossSnapshot ? (
                            <button
                              type="button"
                              onClick={() => setInspectedBoss(bot.bossSnapshot)}
                              className="text-base font-bold text-[#F8FAFC] hover:text-[#D4AF37] transition-colors truncate text-left cursor-pointer"
                            >
                              {bot.name}
                            </button>
                          ) : (
                            <h3 className="text-base font-bold text-[#F8FAFC] truncate">
                              {bot.name}
                            </h3>
                          )}
                        </div>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">
                          {bot.subtitle}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div
                          className="text-xl font-bold font-mono tabular-nums leading-none"
                          style={{ color: hasKills ? bot.accentHex : '#64748B' }}
                        >
                          {bot.kills}
                        </div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] mt-1">
                          {bot.kills === 1 ? 'Kill' : 'Kills'}
                        </div>
                      </div>
                    </div>

                    {hasKills ? (
                      <ul className="space-y-2 border-t border-white/10 pt-2.5">
                        {bot.victims.map((v, idx) => (
                          <li
                            key={`${bot.key}_${v.tributeId}_${idx}`}
                            className="rounded-lg bg-[#0B0F14]/80 border border-white/5 px-3 py-2 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setTimelineTributeId(v.tributeId)}
                                className="text-xs font-semibold text-[#F8FAFC] hover:text-[#D4AF37] transition-colors text-left cursor-pointer"
                              >
                                {v.name}{' '}
                                <span className="text-[#94A3B8] font-normal">
                                  (District {v.district})
                                </span>
                              </button>
                              <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[#CBD5E1] shrink-0">
                                {v.phaseLabel}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug">
                              {v.causeOfDeath}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-[#64748B] italic border-t border-white/5 pt-2">
                        No tributes claimed during this shift.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* Monster-Tamer Wilderness: Every Tribute's Monster Roster, Stats & Looting Ledger */}
      {(resultsTab === 'overview' || resultsTab === 'events' || resultsTab === 'all') &&
        page.arenaThemeId === 'monster_tamer' &&
        page.rosterSnapshot.some(
          (r) => (r.monsterParty?.length ?? 0) > 0 || (r.monsterHistory?.length ?? 0) > 0
        ) && (
        <CollapsibleSection
          title={
            <>
              <KaijuIcon className="w-5 h-5 text-[#F59E0B]" />
              <span>Monster-Tamer Complete Squads, History &amp; Looting Ledger</span>
            </>
          }
          meta={`${page.rosterSnapshot.reduce(
            (sum, r) =>
              sum + Math.max(r.monsterParty?.length ?? 0, r.monsterHistory?.length ?? 0),
            0
          )} Total Monsters Owned · ${
            page.rosterSnapshot.filter(
              (r) => (r.monsterParty?.length ?? 0) > 0 || (r.monsterHistory?.length ?? 0) > 0
            ).length
          } Tamers`}
          isCollapsed={collapsedSections.monsterRosters}
          onToggle={() => toggleSection('monsterRosters')}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#94A3B8]">
              Complete record of every monster each tribute ever owned—including final squads, combat stats, kills, looting transfers, and any monsters discarded to make room for stronger captures (with when and what replaced them).
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[...page.rosterSnapshot]
                .filter(
                  (r) => (r.monsterParty?.length ?? 0) > 0 || (r.monsterHistory?.length ?? 0) > 0
                )
                .sort((a, b) => {
                  const aWin = page.victors?.ids.includes(a.id) ? 2 : a.alive ? 1 : 0;
                  const bWin = page.victors?.ids.includes(b.id) ? 2 : b.alive ? 1 : 0;
                  if (bWin !== aWin) return bWin - aWin;
                  if (b.kills !== a.kills) return b.kills - a.kills;
                  return a.district - b.district;
                })
                .map((r) => {
                  const isVictor = Boolean(page.victors?.ids.includes(r.id));
                  const party = r.monsterParty ?? [];
                  const activeUids = new Set(party.map((m) => m.uid));
                  const formerMonsters = (r.monsterHistory ?? []).filter(
                    (h) => !activeUids.has(h.uid)
                  );
                  const totalEverOwned = party.length + formerMonsters.length;
                  return (
                    <div
                      key={r.id}
                      className={`rounded-xl border p-4 space-y-3 ${
                        isVictor
                          ? 'border-[#D4AF37]/50 bg-[#1B1912]'
                          : r.alive
                          ? 'border-[#10B981]/35 bg-[#0E1816]'
                          : 'border-[#2A3441] bg-[#0F1419]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setTimelineTributeId(r.id)}
                          className="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
                        >
                          <TributeAvatar
                            src={r.avatarUrl}
                            name={r.name}
                            size="sm"
                            grayscale={!r.alive && !isVictor}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-[#F8FAFC] group-hover:text-[#D4AF37] transition-colors truncate">
                              {r.name}
                              <span className="ml-1.5 text-[11px] font-mono font-normal text-[#94A3B8]">
                                D{r.district}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                              {isVictor ? (
                                <span className="text-[#D4AF37] font-semibold">Victor</span>
                              ) : r.alive ? (
                                <span className="text-[#10B981] font-semibold">Alive</span>
                              ) : (
                                <span className="text-[#F87171]">Fallen</span>
                              )}
                              {' · '}
                              {party.length} final
                              {formerMonsters.length > 0
                                ? ` · ${totalEverOwned} total owned`
                                : party.length === 1
                                ? ' monster'
                                : ' monsters'}
                              {(r.bloodBadges?.length ?? 0) > 0
                                ? ` · ${r.bloodBadges?.length} ${r.bloodBadges?.length === 1 ? 'badge' : 'badges'}`
                                : ''}
                            </div>
                          </div>
                        </button>
                        <div className="text-right text-[11px] font-mono tabular-nums text-[#CBD5E1] shrink-0">
                          <div>{r.kills} kills</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {party.map((m, idx) => {
                          const species = getMonsterById(m.speciesId);
                          const baseStats = species?.stats ?? {
                            atk: 6,
                            def: 6,
                            spd: 6,
                            spec: 6,
                          };
                          const lvlScale = 1 + Math.max(0, m.level - 1) * 0.08;
                          const atk = Math.round(baseStats.atk * lvlScale);
                          const def = Math.round(baseStats.def * lvlScale);
                          const spd = Math.round(baseStats.spd * lvlScale);
                          const spc = Math.round(baseStats.spec * lvlScale);
                          const elemVis = getElementVisual(m.element);
                          const rarityLabel = m.rarity ?? species?.rarity ?? 'Common';
                          const rarityColor =
                            rarityLabel === 'Legendary'
                              ? 'text-[#FDE047] border-[#FDE047]/40 bg-[#FDE047]/10'
                              : rarityLabel === 'Apex'
                              ? 'text-[#E879F9] border-[#E879F9]/40 bg-[#E879F9]/10'
                              : rarityLabel === 'Rare'
                              ? 'text-[#38BDF8] border-[#38BDF8]/40 bg-[#38BDF8]/10'
                              : rarityLabel === 'Uncommon'
                              ? 'text-[#34D399] border-[#34D399]/40 bg-[#34D399]/10'
                              : 'text-[#CBD5E1] border-white/15 bg-white/5';

                          return (
                            <div
                              key={`${r.id}_${m.uid}_${idx}`}
                              className="rounded-lg bg-[#161D26] border border-white/10 px-3 py-2 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <MonsterElementIcon
                                    element={m.element}
                                    className="w-3.5 h-3.5 shrink-0"
                                  />
                                  <span className="text-xs font-bold text-[#F8FAFC] truncate">
                                    {m.name}
                                  </span>
                                  {idx === 0 && (
                                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#D4AF37]/15 text-[#FDE68A] border border-[#D4AF37]/30">
                                      Lead
                                    </span>
                                  )}
                                  <span
                                    className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border ${rarityColor}`}
                                  >
                                    {rarityLabel}
                                  </span>
                                </div>
                                <div className="text-[11px] font-mono tabular-nums text-[#CBD5E1]">
                                  Lv.{m.level} · Stage {m.stage}/{m.maxStage}
                                  {m.kills > 0 ? ` · ${m.kills} KOs` : ''}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#94A3B8]">
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                  <span className={elemVis.textClass}>
                                    {m.element}
                                    {m.secondaryElement ? ` / ${m.secondaryElement}` : ''}
                                  </span>
                                  <span>
                                    ATK <strong className="text-[#F8FAFC]">{atk}</strong>
                                  </span>
                                  <span>
                                    DEF <strong className="text-[#F8FAFC]">{def}</strong>
                                  </span>
                                  <span>
                                    SPD <strong className="text-[#F8FAFC]">{spd}</strong>
                                  </span>
                                  <span>
                                    SPC <strong className="text-[#F8FAFC]">{spc}</strong>
                                  </span>
                                  <span>
                                    LOY <strong className="text-[#CBD5E1]">{m.loyalty}%</strong>
                                  </span>
                                </div>
                                <div className="text-[10px] uppercase tracking-wide text-[#94A3B8]">
                                  {m.lootedFromName
                                    ? `Looted from ${m.lootedFromName}${m.lootedWhen ? ` (${m.lootedWhen})` : ''}`
                                    : m.origin === 'starter'
                                    ? 'Starter'
                                    : m.origin === 'stolen'
                                    ? 'Stolen'
                                    : 'Wild Caught'}
                                </div>
                              </div>

                              {m.lootedByName && (
                                <div className="text-[11px] font-semibold text-[#FBBF24] bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded px-2 py-1">
                                  Looted after defeat — taken by{' '}
                                  <span className="text-[#FDE68A]">{m.lootedByName}</span>
                                  {m.lootedWhen ? ` (${m.lootedWhen})` : ''}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {formerMonsters.length > 0 && (
                          <div className="pt-2.5 mt-2 border-t border-[#2A3441] space-y-1.5">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                              Previously Owned Monsters ({formerMonsters.length})
                            </div>
                            {formerMonsters.map((h) => {
                              const elemVis = getElementVisual(h.element);
                              const statusBadge =
                                h.status === 'discarded'
                                  ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FDE68A]'
                                  : h.status === 'stolen'
                                  ? 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#FCA5A5]'
                                  : 'bg-[#A855F7]/15 border-[#A855F7]/40 text-[#E9D5FF]';
                              return (
                                <div
                                  key={h.uid}
                                  className="rounded-lg border border-[#242D3B] bg-[#0B1017] px-2.5 py-2 space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span
                                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                                        style={{
                                          backgroundColor: `${elemVis.color}22`,
                                          border: `1px solid ${elemVis.color}55`,
                                        }}
                                      >
                                        <MonsterElementIcon element={h.element} className="w-3 h-3" />
                                      </span>
                                      <span className="text-xs font-semibold text-[#E2E8F0] truncate">
                                        {h.name}
                                      </span>
                                      <span className="text-[10px] font-mono text-[#94A3B8]">
                                        Lv.{h.level} · {h.rarity} · {h.element}
                                        {h.secondaryElement ? `/${h.secondaryElement}` : ''}
                                      </span>
                                      {h.isStarter && (
                                        <span className="px-1.5 py-0.2 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[9px] font-mono text-[#7DD3FC]">
                                          Starter
                                        </span>
                                      )}
                                    </div>
                                    <span
                                      className={`px-1.5 py-0.5 rounded border text-[9px] font-mono uppercase tracking-wider ${statusBadge}`}
                                    >
                                      {h.status === 'discarded'
                                        ? 'Discarded'
                                        : h.status === 'stolen'
                                        ? 'Confiscated'
                                        : 'Looted'}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-[#94A3B8] flex items-center justify-between gap-2 flex-wrap">
                                    <span>
                                      {h.status === 'discarded' ? (
                                        <>
                                          Discarded
                                          {h.discardedWhen ? (
                                            <>
                                              {' '}
                                              on <strong className="text-[#CBD5E1]">{h.discardedWhen}</strong>
                                            </>
                                          ) : null}
                                          {h.discardedFor ? (
                                            <>
                                              {' '}
                                              for <strong className="text-[#FDE68A]">{h.discardedFor}</strong>
                                            </>
                                          ) : null}
                                        </>
                                      ) : (
                                        <>
                                          {h.status === 'stolen' ? 'Confiscated' : 'Taken'}
                                          {h.discardedWhen ? (
                                            <>
                                              {' '}
                                              on <strong className="text-[#CBD5E1]">{h.discardedWhen}</strong>
                                            </>
                                          ) : null}
                                          {h.discardedFor ? (
                                            <>
                                              {' '}
                                              — <strong className="text-[#FCA5A5]">{h.discardedFor}</strong>
                                            </>
                                          ) : null}
                                        </>
                                      )}
                                    </span>
                                    {h.kills > 0 && (
                                      <span className="font-mono text-[10px] text-[#CBD5E1]">
                                        {h.kills} {h.kills === 1 ? 'kill' : 'kills'}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </CollapsibleSection>
      )}

      {/* District 1-12 Kills Chart */}
      {(resultsTab === 'overview' || resultsTab === 'all') && (
      <CollapsibleSection
        title="Final Standings by District"
        meta={`${page.rosterSnapshot.length} Tributes`}
        isCollapsed={collapsedSections.standings}
        onToggle={() => toggleSection('standings')}
        noBodyPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#2A3441] text-xs text-[#94A3B8]">
                <th className="py-3 px-6 font-medium whitespace-nowrap">District</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Tribute</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Ability Scores</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Traits</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Outcome</th>
                <th className="py-3 px-4 font-medium">Tributes Killed</th>
                <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Total Kills</th>
                <th className="py-3 px-5 font-medium text-right whitespace-nowrap">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A3441]">
              {page.rosterSnapshot.map((r) => {
                const isVictor = victors.ids.includes(r.id);
                const cap = (val: string) =>
                  val.charAt(0).toUpperCase() + val.slice(1);
                return (
                  <tr
                    key={r.id}
                    className={
                      isVictor
                        ? 'bg-[#D4AF37]/10 text-[#F8FAFC]'
                        : 'text-[#CBD5E1]'
                    }
                  >
                    <td className="py-3 px-6 font-mono tabular-nums text-xs text-[#94A3B8] whitespace-nowrap">
                      District {r.district}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setTimelineTributeId(r.id)}
                        title={`View ${r.name}'s full story recap`}
                        className="group flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <TributeAvatar
                          src={r.avatarUrl}
                          name={r.name}
                          size="sm"
                          grayscale={!r.alive && !isVictor}
                          className={
                            r.isWhiteLantern || r.lanternColor === 'White'
                              ? 'tribute-avatar-white-lantern-pulse'
                              : undefined
                          }
                        />
                        <div>
                          <div className="font-semibold flex items-center gap-1.5 group-hover:text-[#D4AF37] transition-colors">
                            <span>{r.name}</span>
                            <BookOpen className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#D4AF37] transition-colors" />
                          </div>
                          <div className="text-xs text-[#94A3B8]">{r.pronouns}</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#CBD5E1] whitespace-nowrap">
                      <span className="whitespace-nowrap">STR {r.initialStr}</span> ·{' '}
                      <span className="whitespace-nowrap">DEX {r.initialDex}</span> ·{' '}
                      <span className="whitespace-nowrap">INT {r.initialInt}</span> ·{' '}
                      <span className="whitespace-nowrap">CHA {r.initialCha}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#94A3B8] whitespace-nowrap">
                      {cap(r.morality)} · {cap(r.courage)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {isVictor ? (
                        <span className="text-[#D4AF37] font-semibold">
                          {r.isAssimilatedThing
                            ? 'Victor (The Thing)'
                            : r.alcatrazEscaped ||
                              r.labyrinthEscaped ||
                              r.backroomsEscaped ||
                              r.nostromoEscaped ||
                              r.hadleysEscaped ||
                              r.predatorExtracted ||
                              r.wonkaEscaped ||
                              r.leviathanEscaped
                            ? 'Victor (Escaped)'
                            : r.backroomsWretch
                            ? 'Victor (Wretch)'
                            : r.backroomsPartygoer
                            ? 'Victor (Partygoer =))'
                            : 'Victor'}
                        </span>
                      ) : r.stBorgDroneActive ? (
                        <span className="text-[#34D399] font-semibold">
                          {victors.ids.length === 0 || /BORG COLLECTIVE VICTORY/i.test(victors.resolutionText ?? '')
                            ? 'Borg Victor (Active)'
                            : 'Active Borg Drone'}
                        </span>
                      ) : r.isBlackLanternActive ? (
                        <span className="text-[#CBD5E1] font-semibold">
                          {page.blackLanternCorpsVictory
                            ? 'Black Lantern Victor'
                            : r.isBlackLanternMinion && r.alive
                            ? 'Black Lantern Minion'
                            : 'Active Black Lantern'}
                        </span>
                      ) : r.isAssimilatedThing && (r.alive || r.thingUntracked) ? (
                        <span className="text-[#F87171] font-semibold">
                          {r.thingUntracked ? 'Escaped Thing (Active)' : 'The Thing (Survived)'}
                        </span>
                      ) : r.alcatrazEscaped ? (
                        <span className="text-[#10B981] font-semibold">
                          Escaped the Rock
                        </span>
                      ) : r.labyrinthEscaped ? (
                        <span className="text-[#10B981] font-semibold">
                          Escaped Labyrinth
                        </span>
                      ) : r.backroomsEscaped ? (
                        <span className="text-[#10B981] font-semibold">
                          Escaped to Frontrooms
                        </span>
                      ) : r.nostromoEscaped ? (
                        <span className="text-[#10B981] font-semibold">
                          Escaped (Narcissus Shuttle)
                        </span>
                      ) : r.hadleysEscaped ? (
                        <span className="text-[#10B981] font-semibold">
                          Extracted (Cheyenne Dropship)
                        </span>
                      ) : r.predatorExtracted ? (
                        <span className="text-[#10B981] font-semibold">
                          Extracted (Chopper)
                        </span>
                      ) : r.wonkaEscaped ? (
                        <span className="text-[#10B981] font-semibold">
                          Escaped (Glass Elevator)
                        </span>
                      ) : r.leviathanEscaped ? (
                        <span className="text-[#10B981] font-semibold">
                          Ejected to Open Ocean
                        </span>
                      ) : r.alive ? (
                        <span className="text-[#10B981] font-semibold">
                          {r.backroomsWretch
                            ? 'Alive (Wretch)'
                            : r.backroomsPartygoer
                            ? 'Alive (Partygoer =))'
                            : 'Alive'}
                        </span>
                      ) : (
                        <span className="text-[#EF4444]">
                          {r.backroomsWretch
                            ? 'Fallen (Wretch)'
                            : r.backroomsPartygoer
                            ? 'Fallen (Partygoer =))'
                            : 'Fallen'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#94A3B8]">
                      {r.killedNames && r.killedNames.length > 0 ? (
                        <span className="text-[#E6ECF2]">
                          {r.killedNames.join(', ')}
                        </span>
                      ) : (r.randomEnemyKills ?? 0) === 0 ? (
                        '—'
                      ) : null}
                      {(r.randomEnemyKills ?? 0) > 0 && (
                        <div className={r.killedNames && r.killedNames.length > 0 ? 'mt-1.5 flex flex-wrap items-center gap-1' : 'flex flex-wrap items-center gap-1'}>
                          <span className="text-[11px] font-semibold text-[#38BDF8] mr-0.5">
                            Special Kills ({r.randomEnemyKills}):
                          </span>
                          {r.randomEnemyKillsByType && Object.keys(r.randomEnemyKillsByType).length > 0 ? (
                            Object.entries(r.randomEnemyKillsByType)
                              .sort((a, b) => {
                                const aBoss = a[0].includes('(Boss)') ? 1 : 0;
                                const bBoss = b[0].includes('(Boss)') ? 1 : 0;
                                if (bBoss !== aBoss) return bBoss - aBoss;
                                return b[1] - a[1];
                              })
                              .map(([name, cnt]) => {
                                const lower = name.toLowerCase();
                                const badgeCls = lower.includes('(boss)')
                                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/45 text-[#FDE68A]'
                                  : lower.includes('black lantern')
                                  ? 'bg-[#334155]/60 border-[#94A3B8]/40 text-[#E2E8F0]'
                                  : lower.includes('borg')
                                  ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#6EE7B7]'
                                  : lower.includes('thing')
                                  ? 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#FCA5A5]'
                                  : lower.includes('xenomorph') || lower.includes('grid')
                                  ? 'bg-[#84CC16]/15 border-[#84CC16]/40 text-[#BEF264]'
                                  : lower.includes('yautja') || lower.includes('predator') || lower.includes('youngblood')
                                  ? 'bg-[#F97316]/15 border-[#F97316]/45 text-[#FDBA74]'
                                  : 'bg-[#0F172A] border-[#38BDF8]/30 text-[#7DD3FC]';
                                return (
                                  <span
                                    key={name}
                                    className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-medium ${badgeCls}`}
                                  >
                                    {name} ×{cnt}
                                  </span>
                                );
                              })
                          ) : (
                            <span className="text-[11px] text-[#38BDF8]">
                              {r.randomEnemyKills} hostiles
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold whitespace-nowrap">
                      <div>{r.kills}</div>
                      {(r.randomEnemyKills ?? 0) > 0 && (
                        <div
                          className="text-[10px] font-normal text-[#38BDF8]"
                          title={
                            r.randomEnemyKillsByType && Object.keys(r.randomEnemyKillsByType).length > 0
                              ? Object.entries(r.randomEnemyKillsByType)
                                  .map(([name, cnt]) => `${name} ×${cnt}`)
                                  .join(', ')
                              : `${r.randomEnemyKills} special / boss kills`
                          }
                        >
                          +{r.randomEnemyKills} Special
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          downloadSingleTributeFile(
                            buildTributeExportSourceFromSnapshot(r),
                            getSeasonRecordByName(seasonStats, r.name)
                          );
                          onAchievementsUpdated?.();
                        }}
                        title={`Download ${r.name} with all attributes, season stats & badges`}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-md hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CollapsibleSection>
      )}

      {/* Trophies, Badges, Achievements & All-Time Records */}
      {(resultsTab === 'awards' || resultsTab === 'all') && (
      <>
      {/* Trophies */}
      <CollapsibleSection
        title={
          <>
            <Trophy className="w-5 h-5 text-[#D4AF37]" />
            <span>Trophies</span>
          </>
        }
        meta={`${trophies.length} ${trophies.length === 1 ? 'Trophy' : 'Trophies'} Awarded`}
        isCollapsed={collapsedSections.trophies}
        onToggle={() => toggleSection('trophies')}
      >
        {trophies.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No trophies qualified for this simulation.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trophies.map((trophy) => {
              const isTie =
                trophy.winners.length > 1 &&
                trophy.id !== 'darwin_award' &&
                trophy.id !== 'lightning_rod';
              const spanFull = trophy.winners.length > 3;
              return (
                <div
                  key={trophy.id}
                  className={`bg-[#121820] border border-[#2A3441] rounded-lg p-4 space-y-3 ${
                    spanFull ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#2A3441]/80">
                    <div>
                      <h3 className="text-sm font-bold text-[#D4AF37]">
                        {trophy.name}
                      </h3>
                      <p className="text-xs text-[#94A3B8]">{trophy.subtitle}</p>
                    </div>
                    {isTie && (
                      <span className="text-[11px] font-mono tabular-nums text-[#94A3B8] shrink-0">
                        {trophy.winners.length}-way tie
                      </span>
                    )}
                    {trophy.id === 'darwin_award' && trophy.winners.length > 1 && (
                      <span className="text-[11px] font-mono tabular-nums text-[#94A3B8] shrink-0">
                        {trophy.winners.length} winners
                      </span>
                    )}
                  </div>

                  <div
                    className={
                      spanFull
                        ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                        : 'divide-y divide-[#2A3441]/70'
                    }
                  >
                    {trophy.winners.map((w) => (
                      <div
                        key={`${trophy.id}_${w.tributeId}`}
                        className={
                          spanFull
                            ? 'bg-[#181F26]/70 border border-[#2A3441]/60 rounded-md p-3 space-y-1'
                            : 'py-2 first:pt-0 last:pb-0 space-y-1'
                        }
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                          <div>
                            <span className="text-sm font-semibold text-[#F8FAFC]">
                              {w.tributeName}
                            </span>
                            <span className="text-xs text-[#94A3B8] ml-1.5">
                              District {w.district}
                            </span>
                          </div>
                          <span className="text-xs font-mono tabular-nums text-[#E6ECF2]">
                            {w.headlineStat}
                          </span>
                        </div>
                        {w.details && w.details.length > 0 && (
                          <div className="text-xs text-[#94A3B8] space-y-0.5 leading-relaxed">
                            {w.details.length === 1 ? (
                              <p>{w.details[0]}</p>
                            ) : (
                              <ul className="list-disc pl-4 space-y-0.5">
                                {w.details.map((line, idx) => (
                                  <li key={`${trophy.id}_${w.tributeId}_d_${idx}`}>
                                    {line}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>

      {/* Tribute Badges Earned This Game */}
      <CollapsibleSection
        title={
          <>
            <Award className="w-5 h-5 text-[#D4AF37]" />
            <span>Tribute Badges Earned</span>
          </>
        }
        meta={`${earnedBadgesByBadge.length} ${earnedBadgesByBadge.length === 1 ? 'Badge' : 'Badges'} Earned`}
        isCollapsed={collapsedSections.badges}
        onToggle={() => toggleSection('badges')}
      >
        {earnedBadgesByBadge.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No tribute badges were earned during this game.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {earnedBadgesByBadge.map(({ badgeId, def, earners }) => (
              <div
                key={badgeId}
                className="bg-[#0F1419] border border-[#2A3441] rounded-lg p-3.5 space-y-2"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#D4AF37] leading-snug">
                    {def?.name ?? badgeId}
                  </h3>
                  <p className="text-xs text-[#94A3B8] leading-snug mt-0.5">
                    {def?.description ?? ''}
                  </p>
                </div>
                <div className="pt-1.5 border-t border-[#2A3441]/70 text-xs text-[#E6ECF2] leading-relaxed">
                  {earners.map((e, idx) => (
                    <React.Fragment key={e.tributeId}>
                      {idx > 0 && <span className="text-[#64748B]"> · </span>}
                      <button
                        type="button"
                        onClick={() => setTimelineTributeId(e.tributeId)}
                        className="font-semibold hover:text-[#D4AF37] transition-colors cursor-pointer"
                      >
                        {e.name}
                      </button>
                      <span className="text-[#64748B] ml-1">D{e.district}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>

      {/* Achievements Unlocked This Game */}
      <CollapsibleSection
        title={
          <>
            <Trophy className="w-5 h-5 text-[#D4AF37]" />
            <span>Achievements Unlocked</span>
          </>
        }
        meta={`${unlockedAchievementIdsThisGame.length} ${unlockedAchievementIdsThisGame.length === 1 ? 'Achievement' : 'Achievements'} Unlocked`}
        isCollapsed={collapsedSections.achievements}
        onToggle={() => toggleSection('achievements')}
      >
        {unlockedAchievementIdsThisGame.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No new achievements were unlocked during this game.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {unlockedAchievementIdsThisGame.map((achId) => {
              const def = USER_ACHIEVEMENT_DEFINITIONS.find((a) => a.id === achId);
              return (
                <div
                  key={achId}
                  className="bg-[#0F1419] border border-[#D4AF37]/40 rounded-lg p-3.5 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#D4AF37] leading-snug">
                      {def?.name ?? achId}
                    </h3>
                    {def?.category && (
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] shrink-0">
                        {def.category}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-snug">
                    {def?.description ?? ''}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>

      {/* All-Time Records Set This Game */}
      <CollapsibleSection
        title={
          <>
            <Crown className="w-5 h-5 text-[#D4AF37]" />
            <span>All-Time Records</span>
          </>
        }
        meta={`${newlySetRecords.length} ${newlySetRecords.length === 1 ? 'Record' : 'Records'} Set`}
        isCollapsed={collapsedSections.records}
        onToggle={() => toggleSection('records')}
      >
        {newlySetRecords.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No new Hall of Fame All-Time Records were set during this game.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {newlySetRecords.map((rec) => (
              <div
                key={rec.recordId}
                className="bg-[#0F1419] border border-[#D4AF37]/50 rounded-lg p-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <h3 className="text-sm font-bold text-[#D4AF37] leading-snug">
                    {rec.title}
                  </h3>
                  <div className="text-xs font-medium text-[#F8FAFC]">
                    {rec.holderName}
                    {typeof rec.holderDistrict === 'number'
                      ? ` (District ${rec.holderDistrict})`
                      : ''}
                  </div>
                  {rec.detail && (
                    <p className="text-[11px] text-[#94A3B8] leading-snug">{rec.detail}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-bold font-mono tabular-nums text-[#FDE68A] leading-none">
                    {rec.value}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[#64748B] mt-1">
                    {rec.unit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>
      </>
      )}

      {/* Arena Map Movement Replay & Sector Kill Markers */}
      {(resultsTab === 'overview' || resultsTab === 'events' || resultsTab === 'all') &&
        pages.some((p) => p.kind !== 'training' && p.kind !== 'fallen' && p.kind !== 'results') && (
        <CollapsibleSection
          title={
            <>
              <MapPin className="w-5 h-5 text-[#D4AF37]" />
              <span>Arena Map Movement Replay &amp; Kill Markers</span>
            </>
          }
          meta={`${pages.filter((p) => p.kind !== 'training' && p.kind !== 'fallen' && p.kind !== 'results').length} Phases · ${deaths.length} Fallen`}
          isCollapsed={collapsedSections.mapReplay}
          onToggle={() => toggleSection('mapReplay')}
        >
          <LiveArenaMap
            roster={page.rosterSnapshot}
            teams={page.teamsSnapshot ?? []}
            arenaThemeId={page.arenaThemeId}
            kaijuMapState={page.kaijuMapState}
            biomeMapOverlay={page.biomeMapOverlay}
            selectedRegion="all"
            onSelectRegion={() => {}}
            onInspectTribute={(id) => setTimelineTributeId(id)}
            onInspectBoss={(boss) => setInspectedBoss(boss)}
            allPages={pages}
            replayOnlyMode
          />
        </CollapsibleSection>
      )}

      {/* Visual Relationship & Kill Graph */}
      {(resultsTab === 'drama' || resultsTab === 'all') && (
      <CollapsibleSection
        title={
          <>
            <GitFork className="w-5 h-5 text-[#D4AF37]" />
            <span>Relationship &amp; Kill Graph</span>
          </>
        }
        meta={`${deaths.filter((d) => d.killerId).length} Kills · ${romances.length} Romances · ${betrayals.length} Betrayals`}
        isCollapsed={collapsedSections.graph}
        onToggle={() => toggleSection('graph')}
      >
        <RelationshipKillGraph
          roster={page.rosterSnapshot}
          deaths={deaths}
          romances={romances}
          betrayals={betrayals}
          victorIds={victors.ids}
          onSelectTribute={(id) => setTimelineTributeId(id)}
        />
      </CollapsibleSection>
      )}

      {/* Multi-Game Season Leaderboard */}
      {(resultsTab === 'overview' || resultsTab === 'all') &&
        seasonStats.gamesPlayed > 0 &&
        seasonLeaderboard.length > 0 && (
        <CollapsibleSection
          title={
            <>
              <Crown className="w-5 h-5 text-[#D4AF37]" />
              <span>Multi-Game Season Leaderboard</span>
            </>
          }
          meta={`${seasonStats.gamesPlayed} ${seasonStats.gamesPlayed === 1 ? 'Game' : 'Games'} Recorded`}
          isCollapsed={collapsedSections.season}
          onToggle={() => toggleSection('season')}
          noBodyPadding
        >
          <div className="px-6 py-3 bg-[#121820]/70 border-b border-[#2A3441] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[#94A3B8]">
              Cumulative stats across all games run in this browser (click any column header to sort).
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5">
                <label
                  htmlFor="results-season-sort"
                  className="text-xs text-[#94A3B8] whitespace-nowrap"
                >
                  Sort by:
                </label>
                <select
                  id="results-season-sort"
                  value={seasonSortKey}
                  onChange={(e) => {
                    const nextKey = e.target.value as SeasonSortKey;
                    setSeasonSortKey(nextKey);
                    setSeasonSortDir(getDefaultSeasonSortDirection(nextKey));
                  }}
                  className="bg-[#0F1419] border border-[#2A3441] rounded-md px-2 py-1 text-xs text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37]/60 cursor-pointer"
                >
                  {SEASON_SORT_COLUMNS.map((col) => (
                    <option key={col.key} value={col.key}>
                      {col.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setSeasonSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
                  }
                  title={`Toggle sort order (${seasonSortDir === 'asc' ? 'Ascending' : 'Descending'})`}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-md hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer"
                >
                  {seasonSortDir === 'asc' ? (
                    <ArrowUp className="w-3 h-3 text-[#D4AF37]" />
                  ) : (
                    <ArrowDown className="w-3 h-3 text-[#D4AF37]" />
                  )}
                  {seasonSortDir === 'asc' ? 'Asc' : 'Desc'}
                </button>
              </div>
              <button
                type="button"
                onClick={onResetSeasonStats}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#FCA5A5] bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-md hover:bg-[#EF4444]/20 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Reset Season
              </button>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#181F26] z-10">
                <tr className="border-b border-[#2A3441] text-[#94A3B8]">
                  <th className="py-2.5 px-4 font-medium">#</th>
                  {SEASON_SORT_COLUMNS.map((col) => {
                    const isActive = seasonSortKey === col.key;
                    const ariaSort = isActive
                      ? seasonSortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none';
                    return (
                      <th
                        key={col.key}
                        aria-sort={ariaSort}
                        className={`py-2.5 ${col.key === 'name' ? 'px-3' : 'px-2.5'} font-medium whitespace-nowrap ${
                          col.align === 'right' ? 'text-right' : 'text-left'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSeasonSort(col.key)}
                          className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                            col.align === 'right' ? 'justify-end ml-auto' : ''
                          } ${
                            isActive
                              ? 'text-[#D4AF37] font-semibold'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          <span>{col.label}</span>
                          {isActive ? (
                            seasonSortDir === 'asc' ? (
                              <ArrowUp className="w-3 h-3 shrink-0" />
                            ) : (
                              <ArrowDown className="w-3 h-3 shrink-0" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3 h-3 shrink-0 opacity-40" />
                          )}
                        </button>
                      </th>
                    );
                  })}
                  <th className="py-2.5 px-4 font-medium text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A3441]">
                {seasonLeaderboard.map((entry, idx) => {
                  const badgeList = entry.badges ?? [];
                  const isExpanded = expandedSeasonKey === entry.key;
                  return (
                    <React.Fragment key={entry.key}>
                      <tr className="text-[#CBD5E1]">
                        <td className="py-2.5 px-4 font-mono tabular-nums text-[#64748B]">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <TributeAvatar
                              src={entry.avatarUrl}
                              name={entry.name}
                              size="xs"
                            />
                            <span className="font-semibold text-[#F8FAFC]">
                              {entry.name}
                            </span>
                            <TributeMasteryIcons
                              isPastVictor={
                                entry.wins > 0 ||
                                (hallOfFameStore?.tributes[entry.key]?.wins ?? 0) > 0
                              }
                              pastWins={Math.max(
                                entry.wins,
                                hallOfFameStore?.tributes[entry.key]?.wins ?? 0
                              )}
                              isVictorQuellWinner={
                                (entry.victorQuellWins ?? 0) > 0 ||
                                (hallOfFameStore?.lifetimeStats.victorQuellChampions?.[entry.key]?.wins ?? 0) > 0
                              }
                              victorQuellWins={Math.max(
                                entry.victorQuellWins ?? 0,
                                hallOfFameStore?.lifetimeStats.victorQuellChampions?.[entry.key]?.wins ?? 0
                              )}
                              isInductedLegend={Boolean(
                                hallOfFameStore?.tributes[entry.key]?.inducted
                              )}
                              hasAllBadges={hasAllTributeBadges([
                                ...(entry.badges ?? []),
                                ...(hallOfFameStore?.tributes[entry.key]?.badges ?? []),
                              ])}
                              size="xs"
                            />
                            <span className="text-[#64748B] font-mono tabular-nums">
                              D{entry.lastDistrict}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right">
                          {entry.gamesPlayed}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right font-semibold text-[#D4AF37]">
                          {entry.wins}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right">
                          {entry.totalKills}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#F472B6]">
                          {entry.totalRomances}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#F9A8D4]">
                          {entry.totalSex ?? 0}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#FB7185]">
                          {entry.totalAffairs ?? 0}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#C084FC]">
                          {entry.totalBetrayals}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#34D399]">
                          {entry.totalGoodDeeds ?? 0}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#F87171]">
                          {entry.totalBadDeeds ?? 0}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#FBBF24]">
                          {Number.isInteger(entry.totalFundsReceived ?? 0)
                            ? entry.totalFundsReceived ?? 0
                            : (entry.totalFundsReceived ?? 0).toFixed(1)}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right text-[#D4AF37]">
                          {entry.totalTrophies ?? 0}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSeasonKey(isExpanded ? null : entry.key)
                            }
                            title={`Inspect ${entry.name}'s badges & career peaks`}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                              badgeList.length > 0
                                ? 'text-[#D4AF37] hover:bg-[#D4AF37]/15 font-semibold'
                                : 'text-[#64748B] hover:text-[#CBD5E1]'
                            }`}
                          >
                            <Award className="w-3 h-3 shrink-0" />
                            <span>{badgeList.length}</span>
                          </button>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums text-right">
                          #{(entry.placementSum / Math.max(1, entry.gamesPlayed)).toFixed(1)}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {onViewTributeCareerStats && (
                              <button
                                type="button"
                                onClick={() => onViewTributeCareerStats(entry.name)}
                                title={`View ${entry.name}'s full career stats & badges`}
                                className="p-1 text-[#94A3B8] hover:text-[#D4AF37] rounded transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                downloadSingleTributeFile(
                                  buildTributeExportSourceFromSeasonRecord(entry),
                                  entry
                                );
                                onAchievementsUpdated?.();
                              }}
                              title={`Download ${entry.name} with all attributes, season stats & badges`}
                              className="p-1 text-[#94A3B8] hover:text-[#D4AF37] rounded transition-colors cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveSeasonTribute(entry.key)}
                              title={`Remove ${entry.name} from Season Leaderboard`}
                              className="p-1 text-[#94A3B8] hover:text-[#FCA5A5] rounded transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-[#0F1419]/80">
                          <td
                            colSpan={SEASON_SORT_COLUMNS.length + 2}
                            className="px-5 py-3.5"
                          >
                            <div className="space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
                                <span className="font-semibold text-[#E6ECF2]">
                                  {entry.name} — Career Badges ({badgeList.length}/46)
                                </span>
                                <span className="font-mono tabular-nums text-[11px]">
                                  Win Streak: {entry.currentWinStreak ?? 0} (Best {entry.bestWinStreak ?? 0}) · Best Kills: {entry.bestSingleGameKills ?? 0} · Peak Combat: {entry.bestPeakCombatScore ?? 0} · Peak Pop: {entry.bestPeakPopularity ?? 0} · Max Haters: {entry.maxSimultaneousHaters ?? 0}
                                </span>
                              </div>
                              {badgeList.length === 0 ? (
                                <p className="text-xs text-[#64748B]">
                                  No badges earned yet.
                                </p>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                  {badgeList.map((bid) => {
                                    const def = TRIBUTE_BADGE_MAP[bid];
                                    if (!def) return null;
                                    return (
                                      <div
                                        key={bid}
                                        className="px-2.5 py-1.5 rounded-lg bg-[#181F26] border border-[#2A3441]"
                                      >
                                        <div className="text-xs font-semibold text-[#D4AF37]">
                                          {def.name}
                                        </div>
                                        <div className="text-[11px] text-[#94A3B8] leading-snug">
                                          {def.description}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CollapsibleSection>
      )}

      {/* Chronological Death Log */}
      {(resultsTab === 'events' || resultsTab === 'all') && (
      <>
      <CollapsibleSection
        title="Order of Deaths & Causes"
        meta={`${deaths.length} Fallen`}
        isCollapsed={collapsedSections.deaths}
        onToggle={() => toggleSection('deaths')}
      >
        {deaths.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">No tributes died in this simulation.</p>
        ) : (
          <div className="divide-y divide-[#2A3441]">
            {deaths.map((d) => (
              <div
                key={d.tributeId}
                className="py-3 first:pt-0 last:pb-0 space-y-1"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8] w-6">
                      #{d.order}
                    </span>
                    <div>
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        {d.name}
                      </span>
                      <span className="text-xs text-[#94A3B8] ml-2">
                        District {d.district} · {d.phaseLabel}
                      </span>
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <div className="text-sm text-[#EF4444]">
                      {d.causeOfDeath}
                    </div>
                    {d.killerName && (
                      <div className="text-xs text-[#D4AF37] font-medium mt-0.5">
                        Kill credit: {d.killerName}
                      </div>
                    )}
                  </div>
                </div>
                {d.criticalInjuries && d.criticalInjuries.length > 0 && (
                  <div className="pl-9 text-xs text-[#F59E0B]">
                    Critical injuries at death: {d.criticalInjuries.join('; ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>

      {/* Deaths by Location */}
      <CollapsibleSection
        title="Deaths by Location"
        meta={`${deaths.length} Total`}
        isCollapsed={collapsedSections.deathsByLocation}
        onToggle={() => toggleSection('deathsByLocation')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(['cornucopia', 'forest', 'field', 'lake'] as LocationId[]).map((loc) => {
            const locDeaths = deaths.filter((d) => d.location === loc);
            return (
              <div
                key={loc}
                className="bg-[#121820] border border-[#2A3441] rounded-lg p-4 space-y-2"
              >
                <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#2A3441]/80">
                  <h3 className="text-sm font-bold text-[#F8FAFC]">
                    {LOCATION_LABELS[loc].charAt(0).toUpperCase() +
                      LOCATION_LABELS[loc].slice(1)}
                  </h3>
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 ${
                      locDeaths.length > 0 ? 'text-[#EF4444]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {locDeaths.length}{' '}
                    {locDeaths.length === 1 ? 'death' : 'deaths'}
                  </span>
                </div>
                {locDeaths.length === 0 ? (
                  <p className="text-xs text-[#94A3B8]">No fatalities</p>
                ) : (
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {locDeaths.map((d) => d.name).join(', ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </CollapsibleSection>
      </>
      )}

      {/* Teams, Betrayals, Romances & Revenge */}
      {(resultsTab === 'drama' || resultsTab === 'all') && (
      <>
      <CollapsibleSection
        title="Teams & Alliances"
        meta={`${teams.length} ${teams.length === 1 ? 'Team' : 'Teams'}`}
        isCollapsed={collapsedSections.teams}
        onToggle={() => toggleSection('teams')}
      >
        {teams.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No teams formed during this simulation.
          </p>
        ) : (
          <div className="divide-y divide-[#2A3441]">
            {teams.map((tm) => {
              const endText = tm.isActiveAtEnd
                ? 'Active at end'
                : `Ended ${tm.endedPhaseLabel ?? 'later'}${
                    tm.endedReason ? ` (${tm.endedReason})` : ''
                  }`;
              return (
                <div key={tm.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
                    <div>
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        Team #{tm.teamNumber}
                      </span>
                      <span className="text-xs text-[#94A3B8] ml-2">
                        Led initially by {tm.initialLeaderName} · Initial members:{' '}
                        {tm.initialMemberNames.join(', ')}
                      </span>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-[#CBD5E1] sm:text-right shrink-0">
                      Formed {tm.formedPhaseLabel}
                      {tm.formedNote ? ` (${tm.formedNote})` : ''} ·{' '}
                      <span
                        className={
                          tm.isActiveAtEnd ? 'text-[#10B981]' : 'text-[#94A3B8]'
                        }
                      >
                        {endText}
                      </span>
                    </div>
                  </div>

                  {tm.events.length > 0 && (
                    <div className="border-l-2 border-[#2A3441] pl-3 space-y-1">
                      {tm.events.map((ev) => {
                        if (ev.kind === 'leadership') {
                          const prevName =
                            ev.previousLeaderName ?? ev.tributeNames[0] ?? 'Unknown';
                          const nextName =
                            ev.newLeaderName ?? ev.tributeNames[1] ?? 'Unknown';
                          return (
                            <div
                              key={ev.id}
                              className="text-xs text-[#CBD5E1] flex flex-wrap items-baseline gap-x-1.5"
                            >
                              <span className="font-mono tabular-nums text-[#94A3B8]">
                                {ev.phaseLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#D4AF37] font-semibold">
                                Leadership change:
                              </span>
                              <span className="text-[#F8FAFC] font-medium">
                                {prevName} → {nextName}
                              </span>
                              <span className="text-[#94A3B8]">({ev.reason})</span>
                            </div>
                          );
                        }
                        return (
                          <div
                            key={ev.id}
                            className="text-xs text-[#CBD5E1] flex flex-wrap items-baseline gap-x-1.5"
                          >
                            <span className="font-mono tabular-nums text-[#94A3B8]">
                              {ev.phaseLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                ev.kind === 'joined'
                                  ? 'text-[#10B981] font-semibold'
                                  : 'text-[#F59E0B] font-semibold'
                              }
                            >
                              {ev.kind === 'joined' ? 'Joined:' : 'Left:'}
                            </span>
                            <span className="text-[#F8FAFC] font-medium">
                              {ev.tributeNames.join(', ')}
                            </span>
                            <span className="text-[#94A3B8]">({ev.reason})</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>

      {/* Betrayals */}
      <CollapsibleSection
        title="Betrayals"
        meta={`${betrayals.length} ${betrayals.length === 1 ? 'Betrayal' : 'Betrayals'}`}
        isCollapsed={collapsedSections.betrayals}
        onToggle={() => toggleSection('betrayals')}
      >
        {betrayals.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No betrayals occurred during this simulation.
          </p>
        ) : (
          <div className="divide-y divide-[#2A3441]">
            {betrayals.map((b, idx) => (
              <div key={b.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8] w-6">
                      #{idx + 1}
                    </span>
                    <div>
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        {b.betrayerName}
                      </span>
                      <span className="text-xs text-[#94A3B8] ml-2">
                        District {b.betrayerDistrict} · {b.phaseLabel}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-[#E6ECF2] sm:text-right">
                    {b.summary}
                  </div>
                </div>

                {b.romanticPartnerTargetNames &&
                  b.romanticPartnerTargetNames.length > 0 && (
                    <div className="pl-9">
                      <p className="text-xs text-[#F472B6] font-medium">
                        Against current romantic partner:{' '}
                        {b.romanticPartnerTargetNames.join(', ')}
                      </p>
                    </div>
                  )}

                {b.cheatingTargets.length > 0 && (
                  <div className="pl-9 space-y-0.5">
                    {b.cheatingTargets.map((ct) => (
                      <p
                        key={`${b.id}_${ct.targetId}`}
                        className="text-xs text-[#F472B6] font-medium"
                      >
                        {ct.relation === 'cheated_on_betrayer'
                          ? `Retaliation: Targeted ${ct.targetName}, who had cheated on ${b.betrayerName}.`
                          : ct.relation === 'cheated_with_lover'
                          ? `Retaliation: Targeted ${ct.targetName}, whom ${
                              ct.cheaterName ?? `${b.betrayerName}'s former partner`
                            } cheated with.`
                          : `Retaliation: Targeted ${ct.targetName}, who was involved in cheating on ${b.betrayerName}.`}
                      </p>
                    ))}
                  </div>
                )}

                {b.breakupTargets && b.breakupTargets.length > 0 && (
                  <div className="pl-9 space-y-0.5">
                    {b.breakupTargets.map((bt) => (
                      <p
                        key={`${b.id}_brk_${bt.targetId}`}
                        className="text-xs text-[#F472B6] font-medium"
                      >
                        Retaliation: Targeted {bt.targetName}, who had previously broken up with{' '}
                        {b.betrayerName}.
                      </p>
                    ))}
                  </div>
                )}

                {b.hatedTargets && b.hatedTargets.length > 0 && (
                  <div className="pl-9 space-y-0.5">
                    {b.hatedTargets.map((ht) => (
                      <p
                        key={`${b.id}_hate_${ht.targetId}`}
                        className="text-xs text-[#FB923C] font-medium"
                      >
                        Hatred: Targeted {ht.targetName} for {ht.reason}.
                      </p>
                    ))}
                  </div>
                )}

                {b.teamAftermath && (
                  <div className="pl-9">
                    <p className="text-xs text-[#CBD5E1]">
                      <span className="text-[#94A3B8] font-medium">Team aftermath:</span>{' '}
                      {b.teamAftermath}
                    </p>
                  </div>
                )}

                {b.splitFactions && b.splitFactions.length >= 2 && (
                  <div className="pl-9 space-y-1">
                    <p className="text-xs font-medium text-[#94A3B8]">
                      Factions formed after the split:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {b.splitFactions.map((faction, fIdx) => (
                        <div
                          key={`${b.id}_faction_${fIdx}`}
                          className="text-xs bg-[#121820] border border-[#2A3441] rounded-md px-3 py-2"
                        >
                          <span className="font-semibold text-[#D4AF37]">
                            {faction.label}:
                          </span>{' '}
                          <span className="text-[#E6ECF2]">
                            {faction.memberNames.join(', ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {b.deaths && b.deaths.length > 0 && (
                  <div className="pl-9 space-y-0.5">
                    <p className="text-xs font-medium text-[#EF4444]">
                      Deaths from this betrayal ({b.deaths.length}):
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5 text-xs text-[#CBD5E1]">
                      {b.deaths.map((d, dIdx) => (
                        <li key={`${b.id}_death_${d.tributeId ?? dIdx}`}>
                          <span className="font-semibold text-[#F8FAFC]">
                            {d.tributeName}
                          </span>
                          {typeof d.district === 'number' && (
                            <span className="text-[#94A3B8]">
                              {' '}
                              (District {d.district})
                            </span>
                          )}
                          {' — '}
                          <span className="text-[#FCA5A5]">{d.causeOfDeath}</span>
                          {d.killerName && (
                            <span className="text-[#D4AF37]">
                              {' '}
                              (Killer: {d.killerName})
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>

      {/* Romances During the Games */}
      <CollapsibleSection
        title="Romances During the Games"
        meta={`${romances.length} ${romances.length === 1 ? 'Romance' : 'Romances'}`}
        isCollapsed={collapsedSections.romances}
        onToggle={() => toggleSection('romances')}
      >
        {romances.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No romances formed during this simulation.
          </p>
        ) : (
          <div className="divide-y divide-[#2A3441]">
            {romances.map((rom) => {
              const bothDied =
                rom.endedReason === 'death' && (rom.endedDeathDetails?.length ?? 0) >= 2;
              const reasonLabel =
                rom.endedReason === 'cheated'
                  ? 'infidelity'
                  : rom.endedReason === 'attempted_cheating'
                  ? 'attempted infidelity'
                  : rom.endedReason === 'false_affair'
                  ? 'false affair accusation'
                  : rom.endedReason === 'breakup'
                  ? 'breakup'
                  : bothDied
                  ? 'both died'
                  : 'death';
              const statusText = rom.isCurrent
                ? `Started ${rom.startedPhaseLabel} · ${
                    rom.isSecretAffair ? 'Secret affair active at end' : 'Together at end'
                  }`
                : `Started ${rom.startedPhaseLabel} · Ended ${rom.endedPhaseLabel ?? 'later'} (${reasonLabel})`;
              const allNames =
                rom.allMemberNames && rom.allMemberNames.length >= 2
                  ? rom.allMemberNames
                  : [rom.tributeAName, rom.tributeBName];
              const allDistricts =
                rom.allMemberDistricts && rom.allMemberDistricts.length >= 2
                  ? rom.allMemberDistricts
                  : [rom.districtA, rom.districtB];
              const memberDisplay =
                allNames.length <= 2
                  ? `${allNames[0]} & ${allNames[1]}`
                  : `${allNames.slice(0, -1).join(', ')} & ${allNames[allNames.length - 1]}`;
              const districtDisplay =
                allDistricts.length <= 2
                  ? `District ${allDistricts[0]} & District ${allDistricts[1]}`
                  : `Districts ${allDistricts.join(', ')}`;
              const isMultiPerson =
                (rom.maxMemberCount ?? allNames.length) > 2 || allNames.length > 2;
              return (
                <div
                  key={rom.id}
                  className="py-3 first:pt-0 last:pb-0 space-y-1.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-[#F472B6]">
                        {memberDisplay}
                      </span>
                      {isMultiPerson && (
                        <span className="ml-2 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide border border-[#F472B6]/40 bg-[#F472B6]/10 text-[#F9A8D4]">
                          {allNames.length}-Person Relationship
                        </span>
                      )}
                      <span className="text-xs text-[#94A3B8] ml-2">
                        {districtDisplay} · {statusText}
                      </span>
                    </div>
                    {rom.intimateCount > 0 && (
                      <div className="text-sm font-mono tabular-nums text-[#E6ECF2] sm:text-right">
                        Had sex {rom.intimateCount} {rom.intimateCount === 1 ? 'time' : 'times'}
                      </div>
                    )}
                  </div>

                  {rom.startedAsSecretAffair && (
                    <div className="text-xs text-[#FBBF24]">
                      <span className="font-semibold">Started as a secret affair</span>
                      {rom.revealedPhaseLabel ? (
                        <span className="text-[#CBD5E1]">
                          {' '}
                          · Stopped being secret {rom.revealedPhaseLabel}
                          {rom.revealedReason ? ` (${rom.revealedReason})` : ''}
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">
                          {' '}
                          · Remained secret
                          {rom.isCurrent ? ' through the end of the Games' : ''}
                        </span>
                      )}
                    </div>
                  )}

                  {rom.membershipEvents && rom.membershipEvents.length > 0 && (
                    <div className="text-xs text-[#CBD5E1] space-y-0.5 pl-2 border-l border-[#F472B6]/35">
                      {rom.membershipEvents.map((ev, evIdx) => {
                        const actionLabel =
                          ev.kind === 'joined'
                            ? 'joined the relationship'
                            : ev.kind === 'kicked_out'
                            ? 'was kicked out of the relationship'
                            : ev.kind === 'died'
                            ? 'died'
                            : 'left the relationship';
                        const actionColor =
                          ev.kind === 'joined'
                            ? 'text-[#34D399]'
                            : ev.kind === 'died'
                            ? 'text-[#EF4444]'
                            : 'text-[#FBBF24]';
                        return (
                          <div key={`${rom.id}_mem_${evIdx}`}>
                            <span className="text-[#94A3B8]">{ev.phaseLabel}:</span>{' '}
                            <span className={`font-medium ${actionColor}`}>
                              {ev.tributeName} (D{ev.district}) {actionLabel}
                            </span>
                            {ev.detail ? (
                              <span className="text-[#94A3B8]"> — {ev.detail}</span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {!rom.isCurrent &&
                    rom.endedReason === 'death' &&
                    rom.endedDeathDetails &&
                    rom.endedDeathDetails.length > 0 && (
                      <div className="text-xs text-[#CBD5E1] space-y-0.5">
                        {rom.endedDeathDetails.map((dd) => (
                          <div key={`${rom.id}_death_${dd.tributeId}`}>
                            <span className="text-[#EF4444] font-medium">
                              {dd.tributeName} died:
                            </span>{' '}
                            <span>{dd.causeOfDeath}</span>
                            {dd.killerName && (
                              <span className="text-[#D4AF37] font-medium">
                                {' '}
                                (Killer: {dd.killerName})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                  {!rom.isCurrent && rom.endedDetail && (
                    <div className="text-xs text-[#CBD5E1]">
                      <span className="text-[#94A3B8] font-medium">How it ended:</span>{' '}
                      {rom.endedDetail}.
                    </div>
                  )}

                  {rom.specialScenarios && rom.specialScenarios.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {rom.specialScenarios.map((sc, sIdx) => (
                        <span
                          key={`${rom.id}_sc_${sIdx}`}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs border border-[#F472B6]/40 bg-[#F472B6]/10 text-[#F9A8D4]"
                        >
                          <span className="font-semibold text-[#F472B6]">
                            {sc.label}:
                          </span>
                          <span>{sc.detail}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>

      {/* Revenge */}
      <CollapsibleSection
        title="Revenge"
        meta={`${revenges.length} ${revenges.length === 1 ? 'Partner Avenged' : 'Partners Avenged'}`}
        isCollapsed={collapsedSections.revenge}
        onToggle={() => toggleSection('revenge')}
      >
        {revenges.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No murdered romantic partners were avenged during this simulation.
          </p>
        ) : (
          <div className="divide-y divide-[#2A3441]">
            {revenges.map((rev, idx) => (
              <div key={rev.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8] w-6">
                      #{idx + 1}
                    </span>
                    <div>
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        {rev.avengerName}
                      </span>
                      <span className="text-xs text-[#94A3B8] ml-2">
                        District {rev.avengerDistrict} · Avenged{' '}
                        <span className="text-[#F472B6] font-medium">
                          {rev.partnerName}
                        </span>{' '}
                        (District {rev.partnerDistrict})
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-[#EF4444] sm:text-right shrink-0">
                    Killer slain: {rev.revengePhaseLabel}
                  </div>
                </div>
                <div className="pl-9 text-xs text-[#CBD5E1] space-y-0.5 leading-relaxed">
                  <div>
                    <span className="text-[#94A3B8]">Partner murdered:</span>{' '}
                    <span className="text-[#F8FAFC] font-medium">{rev.killerName}</span>{' '}
                    (District {rev.killerDistrict}) killed{' '}
                    <span className="text-[#F472B6] font-medium">{rev.partnerName}</span>{' '}
                    during <span className="font-mono text-[#E6ECF2]">{rev.murderPhaseLabel}</span>.
                  </div>
                  <div>
                    <span className="text-[#94A3B8]">Revenge carried out:</span>{' '}
                    <span className="text-[#F8FAFC] font-medium">{rev.avengerName}</span>{' '}
                    killed{' '}
                    <span className="text-[#EF4444] font-medium">{rev.killerName}</span>{' '}
                    during <span className="font-mono text-[#E6ECF2]">{rev.revengePhaseLabel}</span>.
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>
      </>
      )}

      {/* Arena Events Log */}
      {(resultsTab === 'events' || resultsTab === 'all') && (
      <CollapsibleSection
        title="Arena Events"
        meta={`${arenaEvents.length} ${arenaEvents.length === 1 ? 'Event' : 'Events'}`}
        isCollapsed={collapsedSections.events}
        onToggle={() => toggleSection('events')}
      >
        {arenaEvents.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">
            No arena events occurred during this simulation.
          </p>
        ) : (
          <div className="divide-y divide-[#2A3441]">
            {arenaEvents.map((evt, idx) => (
              <div
                key={evt.id}
                className="py-3 first:pt-0 last:pb-0 space-y-1.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8] w-6">
                      #{idx + 1}
                    </span>
                    <div>
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        {evt.isFinalEvent ? `Final Event — ${evt.name}` : evt.name}
                      </span>
                      <span className="text-xs text-[#94A3B8] ml-2">
                        {evt.phaseLabel}
                        {evt.locationLabel ? ` · ${evt.locationLabel}` : ''}
                      </span>
                    </div>
                  </div>
                  <div
                    className={
                      evt.deathsCount > 0
                        ? 'text-sm text-[#EF4444] sm:text-right'
                        : 'text-sm text-[#94A3B8] sm:text-right'
                    }
                  >
                    {evt.deathsCount > 0
                      ? `${evt.deathsCount} ${evt.deathsCount === 1 ? 'death' : 'deaths'}`
                      : 'No fatalities'}
                  </div>
                </div>
                {evt.deadTributeNames && evt.deadTributeNames.length > 0 && (
                  <div className="pl-9 text-xs text-[#CBD5E1]">
                    Fallen: {evt.deadTributeNames.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>
      )}

      {/* Bottom Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {canGoBack ? (
          <button
            type="button"
            onClick={onPrevPage}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Page
          </button>
        ) : (
          <div />
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => downloadChronicleTxt(pages)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#D4AF37]" />
            Download Chronicle (.txt)
          </button>

          <button
            type="button"
            onClick={onRunAgainSameRoster}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Run Again with Same Roster
          </button>

          <button
            type="button"
            onClick={() => onSwapTributesForNextGame()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
            Swap Some Tributes
          </button>

          <button
            type="button"
            onClick={onReturnToEditor}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Back to Tribute Editor
          </button>
        </div>
      </div>

      {/* Tribute Story Recap / Timeline Modal */}
      <TributeTimelineModal
        tribute={selectedTimelineTribute}
        placement={selectedTimelinePlacement}
        isVictor={
          selectedTimelineTribute
            ? victors.ids.includes(selectedTimelineTribute.id)
            : false
        }
        deathRecord={
          selectedTimelineTribute
            ? deathByTributeId.get(selectedTimelineTribute.id)
            : undefined
        }
        pages={pages}
        activeSiteThemeId={activeSiteThemeId}
        onClose={() => setTimelineTributeId(null)}
        onInspectTribute={(tid) => setTimelineTributeId(tid)}
      />

      {/* Visual Story Recap Broadsheet Modal */}
      <VisualStoryRecapModal
        open={recapOpen}
        onClose={() => setRecapOpen(false)}
        page={page}
      />

      {/* Map Boss & Kaiju Inspector Modal */}
      <EntityInspectorModal
        npcAlly={null}
        boss={inspectedBoss}
        roster={page.rosterSnapshot}
        onClose={() => setInspectedBoss(null)}
        onInspectTribute={(tid) => {
          setInspectedBoss(null);
          setTimelineTributeId(tid);
        }}
      />
    </div>
  );
};
