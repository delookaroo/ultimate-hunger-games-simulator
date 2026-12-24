import React, { useEffect } from 'react';
import {
  Activity,
  Bot,
  Compass,
  Heart,
  PawPrint,
  Shield,
  Skull,
  Sparkles,
  Swords,
  User,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import { CompanionSnapshot, TributeSnapshot } from '../engine/types';
import { getTributeInkStyle, hexToRgba } from '../engine/tributeColors';

interface CompanionInspectorModalProps {
  companion: CompanionSnapshot | null;
  roster?: TributeSnapshot[];
  onClose: () => void;
  onInspectTribute?: (tributeId: string) => void;
}

function escapeNameRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const CompanionInspectorModal: React.FC<CompanionInspectorModalProps> = ({
  companion,
  roster,
  onClose,
  onInspectTribute,
}) => {
  useEffect(() => {
    if (!companion) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [companion, onClose]);

  if (!companion) return null;

  const ownerTribute = roster?.find((t) => t.id === companion.ownerId);
  const ownerColor =
    companion.ownerColor ??
    ownerTribute?.teamColor ??
    ownerTribute?.nameColor ??
    '#10B981';

  const isMechanical =
    companion.isMechanical === true ||
    companion.needsFood === false ||
    /\b(droid|drone|bot|automaton|clockwork|sentinel|exocomp)\b/i.test(companion.species ?? '');

  const statusMeta =
    companion.status === 'dead'
      ? {
          label: isMechanical ? 'Destroyed' : 'Deceased',
          className: 'text-[#F87171]',
        }
      : companion.status === 'departed'
      ? {
          label: isMechanical ? 'Offline / Adrift' : 'Departed',
          className: 'text-[#F59E0B]',
        }
      : companion.downed
      ? {
          label: isMechanical ? 'Disabled' : 'Downed',
          className: 'text-[#FBBF24]',
        }
      : {
          label: isMechanical ? 'Active Unit' : 'Active Companion',
          className: 'text-[#10B981]',
        };

  const renderLinkedText = (text: string): React.ReactNode => {
    if (!text || !roster || roster.length === 0 || !onInspectTribute) {
      return text;
    }
    const candidates = [...roster]
      .filter((t) => Boolean(t.name && t.name.length >= 2))
      .sort((a, b) => b.name.length - a.name.length);
    if (candidates.length === 0) return text;
    const byName = new Map<string, TributeSnapshot>();
    for (const t of candidates) {
      if (!byName.has(t.name)) byName.set(t.name, t);
    }
    const pattern = candidates.map((t) => escapeNameRegex(t.name)).join('|');
    const re = new RegExp(`(?<![A-Za-z0-9_])(${pattern})(?![A-Za-z0-9_])`, 'g');
    const nodes: React.ReactNode[] = [];
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    let keyIdx = 0;
    while ((match = re.exec(text)) !== null) {
      const start = match.index;
      const matchedName = match[1];
      const end = start + matchedName.length;
      const found = byName.get(matchedName);
      if (start > lastIdx) nodes.push(text.slice(lastIdx, start));
      if (found) {
        const col = found.teamColor ?? found.nameColor;
        nodes.push(
          <button
            key={`cl-${keyIdx++}-${found.id}`}
            type="button"
            onClick={() => onInspectTribute(found.id)}
            style={col ? { color: col } : undefined}
            className="inline font-semibold hover:underline cursor-pointer align-baseline"
          >
            {matchedName}
          </button>
        );
      } else {
        nodes.push(matchedName);
      }
      lastIdx = end;
    }
    if (lastIdx < text.length) nodes.push(text.slice(lastIdx));
    return <>{nodes}</>;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="companion-inspector-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#141C1B] border border-dashed rounded-xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        style={{ borderColor: hexToRgba(ownerColor, 0.55) }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#243431] bg-[#0F1716] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-lg border border-dashed flex items-center justify-center shrink-0"
              style={{
                borderColor: hexToRgba(ownerColor, 0.65),
                backgroundColor: hexToRgba(ownerColor, 0.14),
              }}
              aria-hidden="true"
            >
              {companion.status === 'dead' ? (
                <Skull className="w-5 h-5 text-[#F87171]" />
              ) : isMechanical ? (
                <Bot className="w-5 h-5" style={{ color: ownerColor }} />
              ) : (
                <PawPrint className="w-5 h-5" style={{ color: ownerColor }} />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="companion-inspector-title"
                  style={getTributeInkStyle(ownerColor) as React.CSSProperties}
                  className="text-lg font-bold truncate tribute-ink"
                >
                  {companion.name}
                </h2>
                <span className={`text-[11px] font-semibold ${statusMeta.className}`}>
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] capitalize mt-0.5 flex items-center gap-1.5">
                {isMechanical ? (
                  <Bot className="w-3 h-3 text-[#38BDF8] shrink-0" />
                ) : (
                  <PawPrint className="w-3 h-3 text-[#34D399] shrink-0" />
                )}
                <span className="truncate">{companion.species}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close companion inspector"
            className="p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#182422] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Core Details */}
          <div className="p-3.5 rounded-lg bg-[#0D1413] border border-[#22322F] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#34D399]" />
                Owner
              </span>
              {onInspectTribute && companion.ownerId ? (
                <button
                  type="button"
                  onClick={() => onInspectTribute(companion.ownerId)}
                  style={{ color: ownerColor }}
                  className="font-semibold hover:underline cursor-pointer text-right"
                  title={`Open ${companion.ownerName}'s tribute card`}
                >
                  {companion.ownerName}
                  {ownerTribute ? ` (D${ownerTribute.district})` : ''}
                </button>
              ) : (
                <span style={{ color: ownerColor }} className="font-semibold text-right">
                  {companion.ownerName}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-[#D4AF37]" />
                Combat Score
              </span>
              <span className="font-mono tabular-nums font-semibold text-[#F8FAFC]">
                {companion.combatScore}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#34D399]" />
                {isMechanical ? 'Tracking / Foraging Bonus' : 'Hunting Bonus'}
              </span>
              <span className="font-mono tabular-nums font-semibold text-[#6EE7B7]">
                +{Math.round((companion.huntingBonus ?? 0.24) * 100)}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                {isMechanical ? (
                  <Wrench className="w-3.5 h-3.5 text-[#38BDF8]" />
                ) : (
                  <Utensils className="w-3.5 h-3.5 text-[#F59E0B]" />
                )}
                {isMechanical ? 'Power / Rations' : 'Nights Unfed'}
              </span>
              <span
                className={`font-mono tabular-nums font-medium text-right ${
                  isMechanical
                    ? 'text-[#7DD3FC]'
                    : companion.nightsUnfed >= 3
                    ? 'text-[#FCA5A5]'
                    : companion.nightsUnfed > 0
                    ? 'text-[#FBBF24]'
                    : 'text-[#6EE7B7]'
                }`}
              >
                {isMechanical
                  ? 'Self-powered (field repairs)'
                  : `${companion.nightsUnfed} ${companion.nightsUnfed === 1 ? 'night' : 'nights'}`}
              </span>
            </div>

            {((companion.warnedAmbushes ?? 0) > 0 || (companion.bandagedTrustBonus ?? 0) > 0) && (
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#1E2D2A]">
                <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#F472B6]" />
                  {isMechanical ? 'Service Record' : 'Bond Record'}
                </span>
                <span className="text-[#CBD5E1] font-mono tabular-nums text-right">
                  {[
                    (companion.warnedAmbushes ?? 0) > 0
                      ? `${companion.warnedAmbushes} ambush${companion.warnedAmbushes === 1 ? '' : 'es'} warned`
                      : null,
                    (companion.bandagedTrustBonus ?? 0) > 0
                      ? isMechanical
                        ? 'repaired in battle'
                        : 'tended in battle'
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            )}
          </div>

          {/* Injuries / Chassis Damage */}
          <div className="p-3.5 rounded-lg bg-[#0D1413] border border-[#22322F] space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
              {isMechanical ? (
                <Wrench className="w-3.5 h-3.5 text-[#F87171]" />
              ) : (
                <Activity className="w-3.5 h-3.5 text-[#F87171]" />
              )}
              {isMechanical ? 'Chassis Damage' : 'Injuries'}
            </div>
            {companion.injuries && companion.injuries.length > 0 ? (
              <ul className="space-y-1 text-[#FCA5A5]">
                {companion.injuries.map((inj, idx) => (
                  <li key={`${inj}_${idx}`} className="capitalize flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F87171] shrink-0" />
                    <span>{inj}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#6EE7B7]">
                {isMechanical
                  ? 'All systems nominal — no active chassis damage.'
                  : 'Healthy — no active injuries.'}
              </p>
            )}
          </div>

          {/* Departure / Death Reason */}
          {companion.departedReason && (
            <div className="p-3.5 rounded-lg bg-[#0D1413] border border-[#F59E0B]/35 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#FDE68A]">
                <Shield className="w-3.5 h-3.5 text-[#F59E0B]" />
                Fate &amp; Status Note
              </div>
              <p className="text-[#CBD5E1] leading-relaxed">
                {renderLinkedText(companion.departedReason)}
              </p>
            </div>
          )}

          {/* Biome-Specific Traits & Info */}
          {companion.biomeTraits && companion.biomeTraits.length > 0 && (
            <div className="p-3.5 rounded-lg bg-[#0D1413] border border-[#34D399]/35 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#6EE7B7]">
                <Sparkles className="w-3.5 h-3.5 text-[#34D399]" />
                Companion Traits &amp; Special Info
              </div>
              <div className="space-y-2">
                {companion.biomeTraits.map((tr, idx) => (
                  <div
                    key={`${tr.label}_${idx}`}
                    className="pl-2.5 border-l-2 border-[#34D399]/45 space-y-0.5"
                  >
                    <div className="font-semibold text-[#F8FAFC]">{tr.label}</div>
                    <p className="text-[#CBD5E1] leading-snug">{tr.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
