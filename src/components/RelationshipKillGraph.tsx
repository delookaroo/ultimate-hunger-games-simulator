import React, { useMemo, useState } from 'react';
import {
  BetrayalRecord,
  DeathRecord,
  RomanceRecord,
  TributeSnapshot,
} from '../engine/types';

interface RelationshipKillGraphProps {
  roster: TributeSnapshot[];
  deaths: DeathRecord[];
  romances: RomanceRecord[];
  betrayals: BetrayalRecord[];
  victorIds: string[];
  onSelectTribute?: (tributeId: string) => void;
}

interface GraphEdge {
  id: string;
  from: string;
  to: string;
  kind: 'kill' | 'romance' | 'affair' | 'betrayal' | 'blood_moon_betrayal';
  formedInTraining?: boolean;
  label: string;
}

export const RelationshipKillGraph: React.FC<RelationshipKillGraphProps> = ({
  roster,
  deaths,
  romances,
  betrayals,
  victorIds,
  onSelectTribute,
}) => {
  const [showKills, setShowKills] = useState(true);
  const [showRomances, setShowRomances] = useState(true);
  const [showBetrayals, setShowBetrayals] = useState(true);
  const [focusedId, setFocusedId] = useState<string>('');

  const victorSet = useMemo(() => new Set(victorIds), [victorIds]);
  const rosterById = useMemo(() => new Map(roster.map((r) => [r.id, r])), [roster]);

  const allEdges = useMemo<GraphEdge[]>(() => {
    const list: GraphEdge[] = [];
    for (const d of deaths) {
      if (d.killerId && rosterById.has(d.killerId) && rosterById.has(d.tributeId)) {
        list.push({
          id: `k_${d.killerId}_${d.tributeId}_${d.order}`,
          from: d.killerId,
          to: d.tributeId,
          kind: 'kill',
          label: `${d.killerName ?? 'Killer'} killed ${d.name} (${d.phaseLabel})`,
        });
      }
    }
    for (const r of romances) {
      const isAffair = Boolean(r.isSecretAffair || r.startedAsSecretAffair);
      const memberIds =
        r.allMemberIds && r.allMemberIds.length >= 2
          ? r.allMemberIds
          : [r.tributeAId, r.tributeBId];
      const memberNames =
        r.allMemberNames && r.allMemberNames.length === memberIds.length
          ? r.allMemberNames
          : memberIds.map((id) => rosterById.get(id)?.name ?? id);
      for (let i = 0; i < memberIds.length; i++) {
        for (let j = i + 1; j < memberIds.length; j++) {
          const idA = memberIds[i];
          const idB = memberIds[j];
          if (rosterById.has(idA) && rosterById.has(idB)) {
            const trainingTag = r.formedInTraining ? ' · Training Center' : '';
            list.push({
              id: `r_${r.id}_${i}_${j}`,
              from: idA,
              to: idB,
              kind: isAffair ? 'affair' : 'romance',
              formedInTraining: Boolean(r.formedInTraining),
              label: `${memberNames[i]} & ${memberNames[j]} (${isAffair ? 'Secret Affair' : 'Romance'}, ${r.startedPhaseLabel}${trainingTag})`,
            });
          }
        }
      }
    }
    for (const b of betrayals) {
      if (!rosterById.has(b.betrayerId)) continue;
      const isBm = Boolean(b.duringBloodMoon);
      for (const tid of b.targetIds) {
        if (rosterById.has(tid) && tid !== b.betrayerId) {
          list.push({
            id: `b_${b.id}_${tid}`,
            from: b.betrayerId,
            to: tid,
            kind: isBm ? 'blood_moon_betrayal' : 'betrayal',
            label: `${b.betrayerName} betrayed ${rosterById.get(tid)?.name ?? tid} (${b.phaseLabel}${isBm ? ' · Blood Moon' : ''})`,
          });
        }
      }
    }
    return list;
  }, [deaths, romances, betrayals, rosterById]);

  const filteredEdges = useMemo(() => {
    return allEdges.filter((e) => {
      if (e.kind === 'kill' && !showKills) return false;
      if ((e.kind === 'romance' || e.kind === 'affair') && !showRomances) return false;
      if ((e.kind === 'betrayal' || e.kind === 'blood_moon_betrayal') && !showBetrayals) return false;
      if (focusedId && e.from !== focusedId && e.to !== focusedId) return false;
      return true;
    });
  }, [allEdges, showKills, showRomances, showBetrayals, focusedId]);

  // Only render nodes that participate in at least one active edge (or the focused node)
  const activeNodes = useMemo(() => {
    const ids = new Set<string>();
    for (const e of filteredEdges) {
      ids.add(e.from);
      ids.add(e.to);
    }
    if (focusedId && rosterById.has(focusedId)) {
      ids.add(focusedId);
    }
    return roster.filter((r) => ids.has(r.id));
  }, [filteredEdges, focusedId, roster, rosterById]);

  const size = 620;
  const cx = size / 2;
  const cy = size / 2;
  const radius = activeNodes.length > 32 ? 245 : 220;

  const nodePositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number; angle: number }>();
    const n = activeNodes.length;
    if (n === 0) return map;
    activeNodes.forEach((node, idx) => {
      const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
      map.set(node.id, {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
        angle,
      });
    });
    return map;
  }, [activeNodes, cx, cy, radius]);

  const focusedNode = focusedId ? rosterById.get(focusedId) ?? null : null;

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKills((v) => !v)}
            aria-pressed={showKills}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              showKills
                ? 'bg-[#EF4444]/15 border-[#EF4444]/60 text-[#FCA5A5]'
                : 'bg-[#0F1419] border-[#2A3441] text-[#64748B]'
            }`}
          >
            Kills ({allEdges.filter((e) => e.kind === 'kill').length})
          </button>
          <button
            type="button"
            onClick={() => setShowRomances((v) => !v)}
            aria-pressed={showRomances}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              showRomances
                ? 'bg-[#F472B6]/15 border-[#F472B6]/60 text-[#FBCFE8]'
                : 'bg-[#0F1419] border-[#2A3441] text-[#64748B]'
            }`}
          >
            Romances &amp; Affairs ({allEdges.filter((e) => e.kind === 'romance' || e.kind === 'affair').length})
          </button>
          <button
            type="button"
            onClick={() => setShowBetrayals((v) => !v)}
            aria-pressed={showBetrayals}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              showBetrayals
                ? 'bg-[#A855F7]/15 border-[#A855F7]/60 text-[#E9D5FF]'
                : 'bg-[#0F1419] border-[#2A3441] text-[#64748B]'
            }`}
          >
            Betrayals ({allEdges.filter((e) => e.kind === 'betrayal' || e.kind === 'blood_moon_betrayal').length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Focus graph on a tribute"
            value={focusedId}
            onChange={(e) => setFocusedId(e.target.value)}
            className="px-3 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37] max-w-[220px]"
          >
            <option value="">All Connected Tributes</option>
            {roster.map((t) => (
              <option key={t.id} value={t.id}>
                D{t.district} · {t.name}
              </option>
            ))}
          </select>
          {focusedId && (
            <button
              type="button"
              onClick={() => setFocusedId('')}
              className="text-xs font-medium text-[#D4AF37] hover:underline whitespace-nowrap cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {activeNodes.length === 0 ? (
        <p className="text-sm text-[#94A3B8] py-8 text-center">
          No kills, romances, or betrayals match the selected filters.
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* SVG Network Diagram */}
          <div className="lg:col-span-2 bg-[#0F1419] border border-[#2A3441] rounded-xl p-3 flex items-center justify-center overflow-hidden">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full max-w-[580px] h-auto select-none"
              role="img"
              aria-label="Interactive relationship and kill graph"
            >
              <defs>
                <marker
                  id="arrow-kill"
                  viewBox="0 0 10 10"
                  refX="14"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#EF4444" />
                </marker>
                <marker
                  id="arrow-betrayal"
                  viewBox="0 0 10 10"
                  refX="14"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#A855F7" />
                </marker>
                <marker
                  id="arrow-bm-betrayal"
                  viewBox="0 0 10 10"
                  refX="14"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E" />
                </marker>
              </defs>

              {/* Edges */}
              {filteredEdges.map((edge) => {
                const p1 = nodePositions.get(edge.from);
                const p2 = nodePositions.get(edge.to);
                if (!p1 || !p2) return null;

                // Slight quadratic curve toward center for clarity
                const midX = (p1.x + p2.x) / 2;
                const midY = (p1.y + p2.y) / 2;
                const curveFactor = edge.kind === 'romance' || edge.kind === 'affair' ? 0.12 : 0.22;
                const ctrlX = midX + (cx - midX) * curveFactor;
                const ctrlY = midY + (cy - midY) * curveFactor;

                const stroke =
                  edge.kind === 'kill'
                    ? '#EF4444'
                    : edge.kind === 'affair'
                    ? '#F59E0B'
                    : edge.kind === 'romance'
                    ? edge.formedInTraining
                      ? '#FDE047'
                      : '#F472B6'
                    : edge.kind === 'blood_moon_betrayal'
                    ? '#F43F5E'
                    : '#A855F7';

                return (
                  <path
                    key={edge.id}
                    d={`M ${p1.x} ${p1.y} Q ${ctrlX} ${ctrlY} ${p2.x} ${p2.y}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={focusedId ? 2.2 : edge.kind === 'blood_moon_betrayal' ? 1.9 : 1.5}
                    strokeOpacity={focusedId ? 0.88 : 0.6}
                    strokeDasharray={
                      edge.kind === 'betrayal' || edge.kind === 'blood_moon_betrayal'
                        ? '5,4'
                        : edge.kind === 'affair'
                        ? '3,3'
                        : undefined
                    }
                    markerEnd={
                      edge.kind === 'kill'
                        ? 'url(#arrow-kill)'
                        : edge.kind === 'blood_moon_betrayal'
                        ? 'url(#arrow-bm-betrayal)'
                        : edge.kind === 'betrayal'
                        ? 'url(#arrow-betrayal)'
                        : undefined
                    }
                  >
                    <title>{edge.label}</title>
                  </path>
                );
              })}

              {/* Nodes */}
              {activeNodes.map((node) => {
                const pos = nodePositions.get(node.id);
                if (!pos) return null;
                const isVictor = victorSet.has(node.id);
                const isFocused = focusedId === node.id;

                const labelRadius = radius + 16;
                const lx = cx + Math.cos(pos.angle) * labelRadius;
                const ly = cy + Math.sin(pos.angle) * labelRadius;
                const anchor =
                  Math.abs(Math.cos(pos.angle)) < 0.2
                    ? 'middle'
                    : Math.cos(pos.angle) > 0
                    ? 'start'
                    : 'end';

                return (
                  <g
                    key={node.id}
                    onClick={() =>
                      setFocusedId((cur) => (cur === node.id ? '' : node.id))
                    }
                    className="cursor-pointer"
                  >
                    <title>
                      {node.name} (District {node.district}) · {node.kills} kills — Click to focus
                    </title>
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isFocused ? 8 : isVictor ? 7 : 5.5}
                      fill={
                        isVictor
                          ? 'var(--theme-accent, #D4AF37)'
                          : isFocused
                          ? '#0EA5E9'
                          : 'var(--theme-surface-elevated, #1E293B)'
                      }
                      stroke={
                        isVictor
                          ? 'var(--theme-accent-soft-text, #FEF08A)'
                          : isFocused
                          ? '#7DD3FC'
                          : 'var(--theme-text-muted, #94A3B8)'
                      }
                      strokeWidth={isFocused || isVictor ? 2 : 1.2}
                    />
                    <text
                      x={lx}
                      y={ly + 3}
                      textAnchor={anchor}
                      fontSize={activeNodes.length > 36 ? 8.5 : 10.5}
                      fill={
                        isFocused
                          ? 'var(--theme-accent, #D4AF37)'
                          : isVictor
                          ? 'var(--theme-accent-soft-text, #FDE68A)'
                          : 'var(--theme-text-secondary, #CBD5E1)'
                      }
                      fontWeight={isFocused || isVictor ? '700' : '500'}
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend & Focused Connections List */}
          <div className="bg-[#0F1419] border border-[#2A3441] rounded-xl p-4 space-y-4">
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-[#F8FAFC] uppercase tracking-wider text-[11px]">
                Legend
              </h4>
              <div className="space-y-1.5 text-[#CBD5E1]">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-0.5 bg-[#EF4444] inline-block" />
                  <span>Red Arrow: Kill (killer → victim)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-0.5 bg-[#F472B6] inline-block" />
                  <span>Pink Line: Romance</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-0.5 bg-[#FDE047] inline-block" />
                  <span>Gold Line: Training Center Romance</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-0.5 border-t-2 border-dotted border-[#F59E0B] inline-block" />
                  <span>Amber Dotted: Secret Affair</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-0.5 border-t-2 border-dashed border-[#A855F7] inline-block" />
                  <span>Purple Dashed: Betrayal</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-0.5 border-t-2 border-dashed border-[#F43F5E] inline-block" />
                  <span>Crimson Dashed: Blood Moon Betrayal</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#2A3441] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-[#F8FAFC]">
                  {focusedNode
                    ? `${focusedNode.name}'s Connections (${filteredEdges.length})`
                    : `Connections (${filteredEdges.length})`}
                </h4>
                {focusedNode && onSelectTribute && (
                  <button
                    type="button"
                    onClick={() => onSelectTribute(focusedNode.id)}
                    className="text-[11px] font-medium text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    Story Recap
                  </button>
                )}
              </div>

              <div className="max-h-[340px] overflow-y-auto divide-y divide-[#2A3441]/70 pr-1 text-xs">
                {filteredEdges.slice(0, 60).map((e) => (
                  <div key={e.id} className="py-1.5 text-[#CBD5E1] leading-snug">
                    <span
                      className={`font-semibold mr-1.5 ${
                        e.kind === 'kill'
                          ? 'text-[#F87171]'
                          : e.kind === 'affair'
                          ? 'text-[#FBBF24]'
                          : e.kind === 'romance'
                          ? e.formedInTraining
                            ? 'text-[#FDE047]'
                            : 'text-[#F472B6]'
                          : e.kind === 'blood_moon_betrayal'
                          ? 'text-[#FB7185]'
                          : 'text-[#C084FC]'
                      }`}
                    >
                      [
                      {e.kind === 'kill'
                        ? 'Kill'
                        : e.kind === 'affair'
                        ? 'Affair'
                        : e.kind === 'romance'
                        ? e.formedInTraining
                          ? 'Training Love'
                          : 'Love'
                        : e.kind === 'blood_moon_betrayal'
                        ? 'Blood Moon Betrayal'
                        : 'Betrayal'}
                      ]
                    </span>
                    {e.label}
                  </div>
                ))}
                {filteredEdges.length > 60 && (
                  <p className="py-2 text-[#64748B]">
                    Showing first 60 connections. Pick a tribute above to filter.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
