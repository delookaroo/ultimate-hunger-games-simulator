import React, { useMemo, useState } from 'react';
import {
  Compass,
  Crown,
  Flame,
  KeyRound,
  Lock,
  ShieldAlert,
  Sparkles,
  Sun,
  Unlock,
} from 'lucide-react';
import {
  BossEntitySnapshot,
  LabyrinthMapState,
  LocationId,
  PageWeatherState,
  TeamSnapshot,
  TributeSnapshot,
} from '../engine/types';
import { LABYRINTH_RING_META } from '../engine/labyrinthSystem';
import { TributeAvatar } from './TributeAvatar';
import { getTributeInkStyle } from '../engine/tributeColors';

interface LabyrinthArenaMapProps {
  roster: TributeSnapshot[];
  teams: TeamSnapshot[];
  labyrinthState?: LabyrinthMapState;
  activeWeather?: PageWeatherState;
  onInspectTribute?: (tributeId: string, snapshot?: TributeSnapshot) => void;
  onInspectBoss?: (boss: BossEntitySnapshot) => void;
}

const SVG_SIZE = 540;
const CX = SVG_SIZE / 2;
const CY = SVG_SIZE / 2;

// Concentric ring outer radii (Ring 0 = outermost courtyard, Ring 5 = central Gate of Dawn core)
const RING_OUTER_R = [252, 212, 172, 132, 92, 50] as const;
const RING_INNER_R = [212, 172, 132, 92, 50, 0] as const;

const LOCATION_BASE_ANGLE: Record<LocationId, number> = {
  cornucopia: -90,
  forest: -15,
  field: 85,
  lake: 185,
};

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function polarToCartesian(r: number, angleDeg: number): { x: number; y: number } {
  const rad = degToRad(angleDeg);
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  };
}

function describeArc(r: number, startDeg: number, endDeg: number): string {
  const start = polarToCartesian(r, startDeg);
  const end = polarToCartesian(r, endDeg);
  const sweep = ((endDeg - startDeg) % 360 + 360) % 360;
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const LabyrinthArenaMap: React.FC<LabyrinthArenaMapProps> = ({
  roster,
  teams,
  labyrinthState,
  activeWeather,
  onInspectTribute,
  onInspectBoss,
}) => {
  const [selectedRing, setSelectedRing] = useState<number | null>(null);

  // Determine which Labyrinth Ring(s) (0..4) are currently under an Arena Event / Final Event
  const hazardRingSet = useMemo(() => {
    const set = new Set<number>();
    if (!activeWeather) return set;
    if (
      activeWeather.hazardEventId === 'bloodbath' ||
      /bloodbath/i.test(activeWeather.hazardName ?? '')
    ) {
      // Tributes begin on Ring 0 (Outer Courtyard) during the Bloodbath
      set.add(0);
      return set;
    }
    if (activeWeather.hazardRings && activeWeather.hazardRings.length > 0) {
      for (const r of activeWeather.hazardRings) {
        if (r >= 0 && r <= 4) set.add(r);
      }
      return set;
    }
    if (activeWeather.isFinalEvent) {
      set.add(0);
      set.add(1);
      set.add(2);
      set.add(3);
      return set;
    }
    const locs = new Set<LocationId>();
    if (activeWeather.hazardLocation) locs.add(activeWeather.hazardLocation);
    if (activeWeather.hazardLocations) {
      for (const l of activeWeather.hazardLocations) locs.add(l);
    }
    if (locs.has('forest')) {
      set.add(0);
      set.add(1);
    }
    if (locs.has('lake')) set.add(2);
    if (locs.has('field')) set.add(3);
    if (locs.has('cornucopia')) set.add(4);
    return set;
  }, [activeWeather]);

  const state: LabyrinthMapState = labyrinthState ?? {
    escapeMode: 'activated',
    wallShiftIndex: 0,
    activeAnomaly: 'none',
    anomalyLabel: 'Corridors Steady',
    collapsedOuterRings: 0,
    exitGateState: 'sealed',
    escapedCount: 0,
    escapedNames: [],
    keyHolderName: null,
    minotaur: {
      alive: true,
      ring: 3,
      location: 'field',
      hp: 150,
      maxHp: 150,
      kills: 0,
      enraged: false,
      slayerName: null,
    },
  };

  const wallShift = ((state.wallShiftIndex % 8) + 8) % 8;
  const shiftAngle = wallShift * 45;

  const activeTributes = useMemo(
    () => roster.filter((t) => t.alive || t.labyrinthEscaped),
    [roster]
  );

  // Map tributeId -> teamId for clean grouping on the ring map & ledger
  const teamIdByTributeId = useMemo(() => {
    const map = new Map<string, string>();
    for (const tm of teams) {
      for (const mid of tm.memberIds ?? []) {
        map.set(mid, tm.id);
      }
    }
    return map;
  }, [teams]);

  // Group tributes by Ring 0..5, keeping teammates grouped together
  const tributesByRing = useMemo(() => {
    const map: Record<number, TributeSnapshot[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const t of activeTributes) {
      const r = t.labyrinthEscaped
        ? 5
        : Math.max(0, Math.min(4, t.labyrinthRing ?? 0));
      map[r].push(t);
    }
    for (let r = 0; r <= 5; r++) {
      const teamCounts = new Map<string, number>();
      for (const t of map[r]) {
        const tid = teamIdByTributeId.get(t.id) ?? t.teamLeaderName ?? '';
        if (tid) teamCounts.set(tid, (teamCounts.get(tid) ?? 0) + 1);
      }
      map[r].sort((a, b) => {
        const ta = teamIdByTributeId.get(a.id) ?? a.teamLeaderName ?? '';
        const tb = teamIdByTributeId.get(b.id) ?? b.teamLeaderName ?? '';
        const ca = ta ? teamCounts.get(ta) ?? 0 : 0;
        const cb = tb ? teamCounts.get(tb) ?? 0 : 0;
        if ((ca >= 2) !== (cb >= 2)) return ca >= 2 ? -1 : 1;
        if (ta !== tb) return ta.localeCompare(tb);
        return (b.labyrinthProgress ?? 0) - (a.labyrinthProgress ?? 0);
      });
    }
    return map;
  }, [activeTributes, teamIdByTributeId]);

  // Compute deterministic coordinates on the concentric SVG for every active/escaped tribute
  // Teammates in the same ring cluster closely along adjacent angles
  const tributeNodes = useMemo(() => {
    const nodes: Array<{
      tribute: TributeSnapshot;
      ring: number;
      x: number;
      y: number;
      angleDeg: number;
      radius: number;
      color: string;
    }> = [];

    for (let r = 0; r <= 5; r++) {
      const list = tributesByRing[r];
      if (!list || list.length === 0) continue;
      const outer = RING_OUTER_R[r];
      const inner = RING_INNER_R[r];
      const count = list.length;

      // Group list into team clusters + solo entries so teammates stand side-by-side on the ring
      const clusters: TributeSnapshot[][] = [];
      const seenClusterKey = new Map<string, number>();
      for (const t of list) {
        const tid = teamIdByTributeId.get(t.id) ?? t.teamLeaderName ?? '';
        if (tid) {
          const existingIdx = seenClusterKey.get(tid);
          if (existingIdx !== undefined) {
            clusters[existingIdx].push(t);
          } else {
            seenClusterKey.set(tid, clusters.length);
            clusters.push([t]);
          }
        } else {
          clusters.push([t]);
        }
      }

      const clusterCount = clusters.length;
      clusters.forEach((cluster, cIdx) => {
        const anchorHash = hashString(
          teamIdByTributeId.get(cluster[0].id) ?? cluster[0].id
        );
        const clusterBaseAngle =
          r === 5
            ? -90 + (360 / Math.max(clusterCount, 1)) * cIdx
            : ((anchorHash % 8) * 45 + (360 / Math.max(clusterCount, 4)) * cIdx + wallShift * 14) % 360;
        const memberStepDeg = r === 5 ? 18 : Math.min(13, Math.max(8, 22 - r * 2));

        cluster.forEach((t, mIdx) => {
          const centeredOffset = (mIdx - (cluster.length - 1) / 2) * memberStepDeg;
          const angleDeg = (clusterBaseAngle + centeredOffset + 360) % 360;

          // Place slightly further inward within the ring based on sub-ring progress
          const subProgress =
            r === 5
              ? 0.5
              : Math.max(0.15, Math.min(0.85, ((t.labyrinthProgress ?? r * 20) - r * 20) / 20));
          const bandWidth = outer - inner;
          const radius =
            r === 5
              ? count === 1
                ? 14
                : 25
              : outer - 11 - subProgress * Math.max(8, bandWidth - 22);

          const pt = polarToCartesian(radius, angleDeg);
          nodes.push({
            tribute: t,
            ring: r,
            x: pt.x,
            y: pt.y,
            angleDeg,
            radius,
            color: t.teamColor ?? t.nameColor ?? '#CBD5E1',
          });
        });
      });
    }
    return nodes;
  }, [tributesByRing, teamIdByTributeId, wallShift]);

  // Minotaur position on its current ring (1..4)
  const minotaurPos = useMemo(() => {
    const mRing = Math.max(1, Math.min(4, state.minotaur.ring));
    const midR = (RING_OUTER_R[mRing] + RING_INNER_R[mRing]) / 2;
    const baseAngle = (LOCATION_BASE_ANGLE[state.minotaur.location] ?? 45) + 32 + shiftAngle * 0.4;
    const pt = polarToCartesian(midR, baseAngle);
    return { ...pt, ring: mRing, angle: baseAngle };
  }, [state.minotaur.ring, state.minotaur.location, shiftAngle]);

  // Dynamic concentric wall arcs & radial barriers driven by wallShiftIndex
  const ringWallArcs = useMemo(() => {
    const arcs: Array<{ key: string; d: string; ring: number; collapsed: boolean }> = [];
    // Draw wall boundaries between Ring 0/1, 1/2, 2/3, 3/4, 4/5
    for (let boundary = 1; boundary <= 5; boundary++) {
      const r = RING_OUTER_R[boundary];
      const gapCount = boundary === 5 ? (state.exitGateState === 'disabled' ? 0 : 1) : boundary <= 2 ? 3 : 2;
      const collapsed = boundary <= state.collapsedOuterRings;
      if (gapCount === 0) {
        arcs.push({
          key: `full_${boundary}`,
          d: describeArc(r, 0, 359.5),
          ring: boundary,
          collapsed,
        });
        continue;
      }
      const gapDeg = boundary === 5 ? 28 : 24;
      const segSpan = 360 / gapCount;
      const offset = (boundary * 67 + shiftAngle * (boundary % 2 === 0 ? 1 : -1)) % 360;
      for (let g = 0; g < gapCount; g++) {
        const start = offset + g * segSpan + gapDeg / 2;
        const end = offset + (g + 1) * segSpan - gapDeg / 2;
        arcs.push({
          key: `arc_${boundary}_${g}`,
          d: describeArc(r, start, end),
          ring: boundary,
          collapsed,
        });
      }
    }
    return arcs;
  }, [shiftAngle, state.collapsedOuterRings, state.exitGateState]);

  const radialWalls = useMemo(() => {
    const segs: Array<{ key: string; x1: number; y1: number; x2: number; y2: number; collapsed: boolean }> = [];
    for (let ring = 0; ring <= 4; ring++) {
      const outer = RING_OUTER_R[ring];
      const inner = RING_INNER_R[ring];
      const wallCount = ring <= 1 ? 5 : ring <= 3 ? 4 : 3;
      const base = (ring * 53 + shiftAngle * (ring % 2 === 0 ? -1 : 1)) % 360;
      const collapsed = ring < state.collapsedOuterRings;
      for (let i = 0; i < wallCount; i++) {
        const angle = base + (360 / wallCount) * i;
        const p1 = polarToCartesian(inner + 3, angle);
        const p2 = polarToCartesian(outer - 3, angle);
        segs.push({
          key: `rad_${ring}_${i}`,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          collapsed,
        });
      }
    }
    return segs;
  }, [shiftAngle, state.collapsedOuterRings]);

  const handleMinotaurClick = () => {
    if (!onInspectBoss) return;
    const bossCard: BossEntitySnapshot = state.minotaur.bossCard ?? {
      id: 'boss_labyrinth_minotaur',
      name: state.minotaur.enraged ? 'The Minotaur (Enraged)' : 'The Minotaur of Knossos',
      title: 'Apex Beast of the Shifting Labyrinth',
      biomeId: 'labyrinth_maze',
      accentHex: state.minotaur.enraged ? '#EF4444' : '#D97706',
      iconKind: 'mutt',
      status: state.minotaur.alive ? (state.minotaur.enraged ? 'enraged' : 'active') : 'defeated',
      hp: state.minotaur.hp,
      maxHp: state.minotaur.maxHp,
      kills: state.minotaur.kills,
      locationLabel: LABYRINTH_RING_META[state.minotaur.ring]?.name ?? `Ring ${state.minotaur.ring}`,
      threatLevel: state.minotaur.enraged ? 'Apex' : 'Extreme',
      traits: ['Bull of Knossos', 'Scent of Blood', 'Drops Tier 4 Labrys'],
      loreNote: state.minotaur.slayerName
        ? `An ancient brazen-horned hunter of the Labyrinth — slain by ${state.minotaur.slayerName}.`
        : 'An ancient brazen-horned hunter stalking the shifting corridors of the Labyrinth.',
    };
    onInspectBoss(bossCard);
  };

  const escapeModeLabel =
    state.escapeMode === 'off'
      ? 'No Escapes (Sealed Gate)'
      : state.escapeMode === 'first_ends_game'
      ? 'First Escape Ends Game'
      : 'Escapes Active (Game Continues)';

  const gateStatusLabel =
    state.exitGateState === 'disabled'
      ? 'Gate Sealed'
      : state.exitGateState === 'breached'
      ? `Gate Breached (${state.escapedCount} Escaped)`
      : state.exitGateState === 'key_found'
      ? `Key Held by ${state.keyHolderName}`
      : 'Exit Key Hidden';

  const visibleLedgerRings =
    selectedRing !== null ? [selectedRing] : [5, 4, 3, 2, 1, 0];

  return (
    <div className="space-y-3">
      {/* Compact Labyrinth Architectural Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-lg border border-[#334155]/80 bg-[#0D1219] px-3 py-2">
          <div className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Escape Rule
          </div>
          <div className="font-semibold text-[#F5DFA0] mt-0.5 truncate" title={escapeModeLabel}>
            {escapeModeLabel}
          </div>
        </div>
        <div className="rounded-lg border border-[#334155]/80 bg-[#0D1219] px-3 py-2">
          <div className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Gate of Dawn
          </div>
          <div
            className={`font-semibold mt-0.5 flex items-center gap-1.5 truncate ${
              state.exitGateState === 'breached'
                ? 'text-[#34D399]'
                : state.exitGateState === 'key_found'
                ? 'text-[#FDE68A]'
                : 'text-[#CBD5E1]'
            }`}
            title={gateStatusLabel}
          >
            {state.exitGateState === 'breached' ? (
              <Unlock className="w-3.5 h-3.5 shrink-0" />
            ) : state.exitGateState === 'key_found' ? (
              <KeyRound className="w-3.5 h-3.5 shrink-0 text-[#D4AF37]" />
            ) : (
              <Lock className="w-3.5 h-3.5 shrink-0 text-[#94A3B8]" />
            )}
            <span className="truncate">{gateStatusLabel}</span>
          </div>
        </div>
        <div className="rounded-lg border border-[#334155]/80 bg-[#0D1219] px-3 py-2">
          <div className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Maze Condition
          </div>
          <div
            className={`font-semibold mt-0.5 truncate ${
              state.activeAnomaly === 'torch_blackout' || state.activeAnomaly === 'ceiling_tremor'
                ? 'text-[#FCA5A5]'
                : state.activeAnomaly === 'wall_shift'
                ? 'text-[#FDE68A]'
                : 'text-[#CBD5E1]'
            }`}
          >
            {state.anomalyLabel ?? 'Corridors Steady'} · Shift #{wallShift + 1}
          </div>
        </div>
        <button
          type="button"
          onClick={handleMinotaurClick}
          className={`rounded-lg border px-3 py-2 text-left transition-colors ${
            state.minotaur.alive
              ? state.minotaur.enraged
                ? 'border-[#EF4444]/60 bg-[#EF4444]/10 hover:bg-[#EF4444]/15 cursor-pointer'
                : 'border-[#D97706]/50 bg-[#D97706]/10 hover:bg-[#D97706]/15 cursor-pointer'
              : 'border-[#334155]/70 bg-[#0D1219] hover:border-[#D4AF37]/50 cursor-pointer'
          }`}
          title="Click to inspect the Minotaur Boss Card"
        >
          <div className="text-[10px] uppercase tracking-wider text-[#94A3B8] flex items-center justify-between">
            <span>The Minotaur</span>
            <span className="font-mono tabular-nums text-[10px] text-[#E2E8F0]">
              {state.minotaur.alive ? `${state.minotaur.hp}/${state.minotaur.maxHp} HP` : 'SLAIN'}
            </span>
          </div>
          <div
            className={`font-semibold mt-0.5 truncate ${
              state.minotaur.alive
                ? state.minotaur.enraged
                  ? 'text-[#FCA5A5]'
                  : 'text-[#FDBA74]'
                : 'text-[#94A3B8]'
            }`}
          >
            {state.minotaur.alive
              ? `Ring ${state.minotaur.ring} · ${LABYRINTH_RING_META[state.minotaur.ring]?.shortName}`
              : state.minotaur.slayerName
              ? `Slain by ${state.minotaur.slayerName}`
              : 'Defeated'}
          </div>
        </button>
      </div>

      {/* Main Split: Concentric SVG Maze Blueprint + Ring 5..0 Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* Left/Center: Interactive Concentric Labyrinth Map */}
        <div className="lg:col-span-7 rounded-xl border border-[#333F52] bg-[#0B0E13] p-3 relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-2 text-[11px] text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#E6E1D6]">
              <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
              Concentric Labyrinth Blueprint · 5 Ring Locations (R0–R4)
            </span>
            <span className="font-mono tabular-nums text-[10px]">
              {activeTributes.length} active · {teams.length} {teams.length === 1 ? 'team' : 'teams'}
            </span>
          </div>

          {hazardRingSet.size > 0 && activeWeather?.hazardName && (
            <div className="mb-2 px-2.5 py-1.5 rounded-lg border border-[#EF4444]/65 bg-[#EF4444]/15 flex items-center justify-between gap-2 text-[11px] text-[#FECACA]">
              <span className="inline-flex items-center gap-1.5 font-semibold truncate">
                <Flame className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                Active Arena Event: {activeWeather.hazardName}
              </span>
              <span className="font-mono text-[10px] font-bold text-[#FCA5A5] shrink-0">
                {Array.from(hazardRingSet)
                  .sort((a, b) => a - b)
                  .map((r) => `R${r}`)
                  .join(', ')}
              </span>
            </div>
          )}

          <div className="w-full max-w-[500px] mx-auto aspect-square">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="w-full h-full select-none"
              role="img"
              aria-label="Concentric map of The Shifting Labyrinth showing Rings 0 through 4 (5 arena locations), central Gate of Dawn exit, walls, Minotaur, and tribute positions"
            >
              <defs>
                <radialGradient id="labCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop
                    offset="0%"
                    stopColor={
                      state.exitGateState === 'breached'
                        ? '#10B981'
                        : state.exitGateState === 'disabled'
                        ? '#64748B'
                        : '#D4AF37'
                    }
                    stopOpacity="0.45"
                  />
                  <stop offset="100%" stopColor="#0B0E13" stopOpacity="0.05" />
                </radialGradient>
                <filter id="labHazardRedGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <pattern
                  id="labCollapsedHatch"
                  width="8"
                  height="8"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#EF4444" strokeWidth="1.5" strokeOpacity="0.35" />
                </pattern>
              </defs>

              {/* Ambient outer marble frame */}
              <circle cx={CX} cy={CY} r={RING_OUTER_R[0] + 6} fill="#0F141C" stroke="#334155" strokeWidth="1.5" />

              {/* Clickable Concentric Ring Floors (drawn outer -> inner) */}
              {[0, 1, 2, 3, 4, 5].map((r) => {
                const isCollapsed = r < state.collapsedOuterRings;
                const isSelected = selectedRing === r;
                const isEventRing = r <= 4 && hazardRingSet.has(r);
                const fillPalette = [
                  '#141A24',
                  '#171E2A',
                  '#1A2230',
                  '#1E2636',
                  '#231F24',
                  'url(#labCoreGlow)',
                ];
                return (
                  <g
                    key={`floor_${r}`}
                    onClick={() => setSelectedRing((prev) => (prev === r ? null : r))}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={CX}
                      cy={CY}
                      r={RING_OUTER_R[r]}
                      fill={isEventRing ? '#3B0F17' : fillPalette[r]}
                      stroke={isEventRing ? '#EF4444' : isSelected ? '#D4AF37' : '#263042'}
                      strokeWidth={isEventRing ? 2.6 : isSelected ? 2.2 : 1}
                    />
                    {isCollapsed && (
                      <circle
                        cx={CX}
                        cy={CY}
                        r={RING_OUTER_R[r]}
                        fill="url(#labCollapsedHatch)"
                      />
                    )}
                  </g>
                );
              })}

              {/* Vivid Red Glow Annulus Overlay on Active Arena Event Ring(s) */}
              {[0, 1, 2, 3, 4].map((r) => {
                if (!hazardRingSet.has(r)) return null;
                const midR = (RING_OUTER_R[r] + RING_INNER_R[r]) / 2;
                const bandWidth = RING_OUTER_R[r] - RING_INNER_R[r];
                return (
                  <g key={`hazard_glow_${r}`} className="pointer-events-none">
                    <circle
                      cx={CX}
                      cy={CY}
                      r={midR}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth={bandWidth - 2}
                      strokeOpacity="0.28"
                      filter="url(#labHazardRedGlow)"
                    />
                    <circle
                      cx={CX}
                      cy={CY}
                      r={RING_OUTER_R[r] - 1.5}
                      fill="none"
                      stroke="#F87171"
                      strokeWidth="2.5"
                      strokeOpacity="0.92"
                      filter="url(#labHazardRedGlow)"
                    />
                    <circle
                      cx={CX}
                      cy={CY}
                      r={RING_INNER_R[r] + 1.5}
                      fill="none"
                      stroke="#F87171"
                      strokeWidth="2"
                      strokeOpacity="0.82"
                      filter="url(#labHazardRedGlow)"
                    />
                  </g>
                );
              })}

              {/* Ring Number Labels along the northern axis */}
              {[0, 1, 2, 3, 4].map((r) => {
                const midR = (RING_OUTER_R[r] + RING_INNER_R[r]) / 2;
                const isEventRing = hazardRingSet.has(r);
                return (
                  <text
                    key={`lbl_${r}`}
                    x={CX}
                    y={CY - midR + 3}
                    textAnchor="middle"
                    fill={isEventRing ? '#FEE2E2' : r < state.collapsedOuterRings ? '#FCA5A5' : '#64748B'}
                    fontSize="9"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                    fontWeight="700"
                    className="pointer-events-none"
                  >
                    R{r}
                  </text>
                );
              })}

              {/* Central Ring 5 · Gate of Dawn Label */}
              <g className="pointer-events-none">
                <text
                  x={CX}
                  y={CY - 6}
                  textAnchor="middle"
                  fill={
                    state.exitGateState === 'breached'
                      ? '#6EE7B7'
                      : state.exitGateState === 'disabled'
                      ? '#94A3B8'
                      : '#FDE68A'
                  }
                  fontSize="9"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                  fontWeight="700"
                >
                  {state.exitGateState === 'disabled' ? 'SANCTUM' : 'GATE OF'}
                </text>
                <text
                  x={CX}
                  y={CY + 7}
                  textAnchor="middle"
                  fill={
                    state.exitGateState === 'breached'
                      ? '#34D399'
                      : state.exitGateState === 'disabled'
                      ? '#64748B'
                      : '#D4AF37'
                  }
                  fontSize="9"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                  fontWeight="700"
                >
                  {state.exitGateState === 'disabled' ? 'CORE' : 'DAWN'}
                </text>
              </g>

              {/* Dynamic Shifting Stone Wall Arcs */}
              {ringWallArcs.map((arc) => (
                <path
                  key={arc.key}
                  d={arc.d}
                  fill="none"
                  stroke={
                    arc.collapsed
                      ? '#7F1D1D'
                      : arc.ring === 5
                      ? state.exitGateState === 'breached'
                        ? '#10B981'
                        : '#D4AF37'
                      : '#7C6F5B'
                  }
                  strokeWidth={arc.ring === 5 ? 3.5 : 4.2}
                  strokeLinecap="round"
                  className="pointer-events-none"
                />
              ))}

              {/* Radial Limestone Partitions */}
              {radialWalls.map((seg) => (
                <line
                  key={seg.key}
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke={seg.collapsed ? '#7F1D1D' : '#57534E'}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className="pointer-events-none"
                />
              ))}

              {/* Ariadne's Golden Thread Trails from Outer Rim to Thread-Bearers */}
              {tributeNodes
                .filter((n) => n.tribute.labyrinthHasThread && !n.tribute.labyrinthEscaped)
                .map((n) => {
                  const rimPt = polarToCartesian(RING_OUTER_R[0] - 4, n.angleDeg);
                  const ctrlPt = polarToCartesian(
                    (RING_OUTER_R[0] + n.radius) / 2,
                    n.angleDeg + 14
                  );
                  return (
                    <path
                      key={`thread_${n.tribute.id}`}
                      d={`M ${rimPt.x.toFixed(1)} ${rimPt.y.toFixed(1)} Q ${ctrlPt.x.toFixed(
                        1
                      )} ${ctrlPt.y.toFixed(1)} ${n.x.toFixed(1)} ${n.y.toFixed(1)}`}
                      fill="none"
                      stroke="#F5D76E"
                      strokeWidth="1.5"
                      strokeDasharray="3.5 3"
                      strokeOpacity="0.72"
                      className="pointer-events-none"
                    />
                  );
                })}

              {/* Clickable Minotaur Boss Token */}
              {state.minotaur.alive && (
                <g
                  transform={`translate(${minotaurPos.x}, ${minotaurPos.y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMinotaurClick();
                  }}
                  className="cursor-pointer"
                >
                  <title>
                    {`The Minotaur (${state.minotaur.hp}/${state.minotaur.maxHp} HP) · Ring ${state.minotaur.ring} · Click to inspect Boss Card`}
                  </title>
                  <circle
                    r="16"
                    fill={state.minotaur.enraged ? '#7F1D1D' : '#451A03'}
                    stroke={state.minotaur.enraged ? '#EF4444' : '#F59E0B'}
                    strokeWidth="2.4"
                  />
                  {/* Stylized Cretan Bull Horns */}
                  <path
                    d="M -9 -3 C -11 -11 -5 -13 -3 -7 L 3 -7 C 5 -13 11 -11 9 -3 C 7 1 5 5 0 8 C -5 5 -7 1 -9 -3 Z"
                    fill={state.minotaur.enraged ? '#FCA5A5' : '#FDE68A'}
                  />
                  <circle cx="-3" cy="-1" r="1.3" fill="#7F1D1D" />
                  <circle cx="3" cy="-1" r="1.3" fill="#7F1D1D" />
                </g>
              )}

              {/* Clickable Tribute Nodes */}
              {tributeNodes.map((n) => {
                const isDimmed = selectedRing !== null && selectedRing !== n.ring;
                const hasKey = Boolean(n.tribute.labyrinthHasKey);
                const hasThread = Boolean(n.tribute.labyrinthHasThread);
                const escaped = Boolean(n.tribute.labyrinthEscaped);
                return (
                  <g
                    key={n.tribute.id}
                    transform={`translate(${n.x}, ${n.y})`}
                    opacity={isDimmed ? 0.25 : 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectTribute?.(n.tribute.id, n.tribute);
                    }}
                    className={onInspectTribute ? 'cursor-pointer' : undefined}
                  >
                    <title>
                      {`${n.tribute.name} (D${n.tribute.district}) · ${
                        escaped
                          ? 'Escaped via Gate of Dawn'
                          : `Ring ${n.ring} (${n.tribute.labyrinthProgress ?? 0}%)`
                      }${hasKey ? ' · Holds Sunstone Exit Key' : ''}${
                        hasThread ? " · Ariadne's Thread" : ''
                      } — Click to inspect`}
                    </title>
                    {(hasKey || escaped) && (
                      <circle
                        r="14.5"
                        fill="none"
                        stroke={escaped ? '#34D399' : '#FDE68A'}
                        strokeWidth="1.8"
                        strokeDasharray={escaped ? undefined : '2.5 2'}
                      />
                    )}
                    <circle
                      r="11.5"
                      fill="#0F1419"
                      stroke={hasThread ? '#F5D76E' : n.color}
                      strokeWidth={hasThread ? 2.4 : 2}
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="8.5"
                      fontFamily="ui-sans-serif, system-ui, sans-serif"
                      fontWeight="700"
                    >
                      {initialsOf(n.tribute.name)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Compact Legend Footer */}
          <div className="mt-2 pt-2 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#94A3B8]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 border-t-2 border-dashed border-[#F5D76E]" />
                Ariadne&apos;s Thread
              </span>
              <span className="inline-flex items-center gap-1 text-[#FDE68A]">
                <KeyRound className="w-3 h-3 text-[#D4AF37]" />
                Sunstone Exit Key
              </span>
              <span className="inline-flex items-center gap-1 text-[#FDBA74]">
                <ShieldAlert className="w-3 h-3 text-[#F97316]" />
                Minotaur (Click)
              </span>
            </div>
            {selectedRing !== null && (
              <button
                type="button"
                onClick={() => setSelectedRing(null)}
                className="text-[#F5D76E] hover:underline font-medium cursor-pointer"
              >
                Show All Rings
              </button>
            )}
          </div>
        </div>

        {/* Right: Ring 5 -> Ring 0 Progression Ledger */}
        <div className="lg:col-span-5 space-y-2 max-h-[560px] overflow-y-auto pr-0.5">
          {visibleLedgerRings.map((ring) => {
            const meta = LABYRINTH_RING_META[ring];
            const list = tributesByRing[ring] ?? [];
            const isCollapsed = ring < state.collapsedOuterRings;
            const isEventRing = ring <= 4 && hazardRingSet.has(ring);
            const hasMinotaur = state.minotaur.alive && state.minotaur.ring === ring;
            const isSelected = selectedRing === ring;

            return (
              <div
                key={`ledger_${ring}`}
                onClick={() => setSelectedRing((prev) => (prev === ring ? null : ring))}
                className={`rounded-lg border px-3 py-2.5 transition-colors cursor-pointer ${
                  isEventRing
                    ? 'border-[#EF4444]/85 bg-[#EF4444]/15 shadow-[0_0_18px_rgba(239,68,68,0.28)]'
                    : isSelected
                    ? 'border-[#D4AF37] bg-[#D4AF37]/[0.08]'
                    : isCollapsed
                    ? 'border-[#EF4444]/40 bg-[#EF4444]/[0.06]'
                    : ring === 5
                    ? 'border-[#10B981]/40 bg-[#10B981]/[0.06]'
                    : 'border-[#2A3441] bg-[#0F1419]/90 hover:border-[#475569]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8F5EE] flex-wrap">
                      <span className="font-mono text-[10px] text-[#D4AF37]">
                        {ring === 5 ? 'EXIT' : `R${ring}`}
                      </span>
                      <span className="truncate">
                        {ring === 5 ? 'Gate of Dawn (Escaped)' : meta?.shortName ?? `Ring ${ring}`}
                      </span>
                      {isEventRing && (
                        <span className="text-[9px] font-mono font-bold text-[#FEE2E2] bg-[#EF4444]/35 border border-[#EF4444]/70 px-1.5 py-0.2 rounded uppercase">
                          Arena Event
                        </span>
                      )}
                      {isCollapsed && (
                        <span className="text-[10px] font-mono text-[#FCA5A5] uppercase">
                          Collapsed
                        </span>
                      )}
                      {hasMinotaur && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMinotaurClick();
                          }}
                          className="text-[10px] font-mono font-bold text-[#FDBA74] hover:underline cursor-pointer"
                          title="Inspect Minotaur Boss Card"
                        >
                          · Minotaur Here
                        </button>
                      )}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-[#94A3B8] shrink-0">
                    {list.length} {ring === 5 ? 'escaped' : list.length === 1 ? 'tribute' : 'tributes'}
                  </span>
                </div>

                {list.length > 0 ? (() => {
                  const ledgerClusters: { key: string; color?: string; members: TributeSnapshot[] }[] = [];
                  const idxByTeam = new Map<string, number>();
                  for (const t of list) {
                    const tid = teamIdByTributeId.get(t.id) ?? t.teamLeaderName ?? '';
                    if (tid) {
                      const existing = idxByTeam.get(tid);
                      if (existing !== undefined) {
                        ledgerClusters[existing].members.push(t);
                      } else {
                        idxByTeam.set(tid, ledgerClusters.length);
                        ledgerClusters.push({
                          key: `t_${tid}`,
                          color: t.teamColor ?? undefined,
                          members: [t],
                        });
                      }
                    } else {
                      ledgerClusters.push({ key: `s_${t.id}`, members: [t] });
                    }
                  }
                  const renderLedgerBtn = (t: TributeSnapshot) => {
                    const ink = t.teamColor ?? t.nameColor;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectTribute?.(t.id, t);
                        }}
                        className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md border border-[#2A3441] bg-[#131920] hover:border-[#D4AF37]/70 text-[11px] text-[#E6ECF2] transition-colors cursor-pointer max-w-full"
                        title={`${t.name} (D${t.district}) · ${
                          t.labyrinthEscaped
                            ? 'Escaped via Gate of Dawn'
                            : `${t.labyrinthProgress ?? 0}% maze depth`
                        }`}
                      >
                        <TributeAvatar
                          src={t.avatarUrl}
                          name={t.name}
                          nameColor={ink}
                          size="xs"
                          showFallback
                          className="!w-4 !h-4 !text-[8px]"
                        />
                        <span
                          className={`truncate max-w-[100px] font-semibold ${ink ? 'tribute-ink' : ''}`}
                          style={ink ? (getTributeInkStyle(ink) as React.CSSProperties) : undefined}
                        >
                          {t.name}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-[#94A3B8]">
                          {t.labyrinthEscaped ? 'EXIT' : `${t.labyrinthProgress ?? 0}%`}
                        </span>
                        {t.labyrinthEscaped && (
                          <Crown className="w-3 h-3 text-[#34D399] shrink-0" />
                        )}
                        {t.labyrinthHasKey && !t.labyrinthEscaped && (
                          <KeyRound className="w-3 h-3 text-[#FDE68A] shrink-0" />
                        )}
                        {t.labyrinthHasThread && !t.labyrinthEscaped && (
                          <Sparkles className="w-3 h-3 text-[#D4AF37] shrink-0" />
                        )}
                        {t.labyrinthHasSunstoneLantern ? (
                          <Sun className="w-3 h-3 text-[#FBBF24] shrink-0" />
                        ) : t.labyrinthHasTorch && !t.labyrinthEscaped ? (
                          <Flame className="w-3 h-3 text-[#FB923C] shrink-0" />
                        ) : null}
                      </button>
                    );
                  };
                  return (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {ledgerClusters.map((c) =>
                        c.members.length >= 2 ? (
                          <div
                            key={c.key}
                            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border bg-[#0A0E14]/75 max-w-full"
                            style={{
                              borderColor: c.color ? `${c.color}66` : 'rgba(148,163,184,0.32)',
                            }}
                          >
                            {c.members.map((m) => renderLedgerBtn(m))}
                          </div>
                        ) : (
                          renderLedgerBtn(c.members[0])
                        )
                      )}
                    </div>
                  );
                })() : (
                  <div className="mt-1 text-[11px] text-[#64748B]">
                    {ring === 5
                      ? state.escapeMode === 'off'
                        ? 'Exit gate sealed for this Games.'
                        : 'No tributes have reached the Gate of Dawn yet.'
                      : 'Empty corridor.'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
