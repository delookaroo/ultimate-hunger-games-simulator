import React, { useEffect } from 'react';
import {
  AlertTriangle,
  Biohazard,
  Bot,
  Cpu,
  Crown,
  Flame,
  MapPin,
  Shield,
  Skull,
  Sparkles,
  Star,
  Swords,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  BossEntitySnapshot,
  NpcAllySnapshot,
  TributeSnapshot,
} from '../engine/types';
import { getTributeInkStyle, hexToRgba } from '../engine/tributeColors';

export function renderBossGlyph(
  iconKind: BossEntitySnapshot['iconKind'],
  className = 'w-3.5 h-3.5',
  style?: React.CSSProperties
): React.ReactNode {
  switch (iconKind) {
    case 'kaiju':
      return <Flame className={className} style={style} />;
    case 'animatronic':
      return <Bot className={className} style={style} />;
    case 'ogre':
      return <Crown className={className} style={style} />;
    case 'dragon':
      return <Flame className={className} style={style} />;
    case 'lantern':
      return <Zap className={className} style={style} />;
    case 'borg':
      return <Cpu className={className} style={style} />;
    case 'flood':
      return <Biohazard className={className} style={style} />;
    case 'mutt':
      return <AlertTriangle className={className} style={style} />;
    case 'agent':
      return <Shield className={className} style={style} />;
    case 'villain':
    default:
      return <Skull className={className} style={style} />;
  }
}

interface EntityInspectorModalProps {
  npcAlly: NpcAllySnapshot | null;
  boss: BossEntitySnapshot | null;
  roster?: TributeSnapshot[];
  onClose: () => void;
  onInspectTribute?: (tributeId: string) => void;
}

export const EntityInspectorModal: React.FC<EntityInspectorModalProps> = ({
  npcAlly,
  boss,
  roster,
  onClose,
  onInspectTribute,
}) => {
  const isOpen = Boolean(npcAlly || boss);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!npcAlly && !boss) return null;

  // =========================================================================
  // NPC ALLY INSPECTOR VIEW
  // =========================================================================
  if (npcAlly) {
    const ownerTribute = roster?.find((t) => t.id === npcAlly.ownerId);
    const ownerColor =
      npcAlly.ownerColor ||
      ownerTribute?.teamColor ||
      ownerTribute?.nameColor ||
      '#D4AF37';
    const isDeparted = npcAlly.status === 'departed';

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="npc-ally-inspector-title"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md bg-[#121820] border-2 border-dashed rounded-xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
          style={{ borderColor: hexToRgba(ownerColor, 0.65) }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-[#253140] bg-[#0D131A] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-lg border border-dashed flex items-center justify-center shrink-0"
                style={{
                  borderColor: hexToRgba(ownerColor, 0.72),
                  backgroundColor: hexToRgba(ownerColor, 0.16),
                }}
                aria-hidden="true"
              >
                <Star className="w-5 h-5" style={{ color: ownerColor }} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    id="npc-ally-inspector-title"
                    style={getTributeInkStyle(ownerColor) as React.CSSProperties}
                    className="text-lg font-bold truncate tribute-ink"
                  >
                    {npcAlly.name}
                  </h2>
                  <span
                    className={`text-[11px] font-semibold ${
                      isDeparted ? 'text-[#94A3B8]' : 'text-[#34D399]'
                    }`}
                  >
                    {isDeparted ? 'Departed' : 'Active Ally'}
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8] mt-0.5 truncate">{npcAlly.role}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close NPC ally inspector"
              className="p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#1B2430] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto space-y-4 text-xs">
            <div className="p-3.5 rounded-lg bg-[#0B1016] border border-[#223040] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" style={{ color: ownerColor }} />
                  Allied Tribute
                </span>
                {onInspectTribute && npcAlly.ownerId ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onInspectTribute(npcAlly.ownerId);
                    }}
                    style={{ color: ownerColor }}
                    className="font-semibold hover:underline cursor-pointer text-right"
                  >
                    {npcAlly.ownerName}
                    {ownerTribute ? ` (D${ownerTribute.district})` : ''}
                  </button>
                ) : (
                  <span style={{ color: ownerColor }} className="font-semibold text-right">
                    {npcAlly.ownerName}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Combat Support Bonus
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#F8FAFC]">
                  +{npcAlly.combatBonus}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Battles Assisted
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#E2E8F0]">
                  {npcAlly.assists}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                  <Skull className="w-3.5 h-3.5 text-[#F87171]" />
                  Kill Assists
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#FCA5A5]">
                  {npcAlly.kills}
                </span>
              </div>
            </div>

            {npcAlly.abilities.length > 0 && (
              <div className="p-3.5 rounded-lg bg-[#0B1016] border border-[#223040] space-y-2">
                <div className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: ownerColor }} />
                  Abilities &amp; Perks
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {npcAlly.abilities.map((ab, idx) => (
                    <span
                      key={`${ab}_${idx}`}
                      className="px-2 py-0.5 rounded border text-[11px] font-medium text-[#E2E8F0]"
                      style={{
                        borderColor: hexToRgba(ownerColor, 0.45),
                        backgroundColor: hexToRgba(ownerColor, 0.1),
                      }}
                    >
                      {ab}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-lg bg-[#0B1016] border border-[#223040] space-y-1">
              <div className="font-semibold text-[#CBD5E1]">Field Dossier</div>
              <p className="text-[#94A3B8] leading-relaxed">{npcAlly.loreNote}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // BIOME BOSS INSPECTOR VIEW
  // =========================================================================
  const b = boss!;
  const accent = b.accentHex || '#EF4444';
  const hpPct =
    typeof b.hp === 'number' && typeof b.maxHp === 'number' && b.maxHp > 0
      ? Math.max(0, Math.min(100, Math.round((b.hp / b.maxHp) * 100)))
      : null;

  const statusBadge =
    b.status === 'defeated'
      ? { label: 'Defeated', cls: 'text-[#94A3B8] border-[#475569]/60 bg-[#1E293B]' }
      : b.status === 'enraged'
      ? { label: 'Enraged', cls: 'text-[#FCA5A5] border-[#EF4444]/60 bg-[#7F1D1D]/40' }
      : b.status === 'dormant'
      ? { label: 'Dormant', cls: 'text-[#93C5FD] border-[#3B82F6]/50 bg-[#1E3A8A]/35' }
      : { label: 'Active Threat', cls: 'text-[#FDE68A] border-[#F59E0B]/55 bg-[#78350F]/35' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="boss-inspector-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#0E1117] border-2 rounded-xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        style={{
          borderColor: hexToRgba(accent, 0.78),
          boxShadow: `0 0 36px ${hexToRgba(accent, 0.22)}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{
            borderColor: hexToRgba(accent, 0.35),
            background: `linear-gradient(135deg, ${hexToRgba(accent, 0.18)}, rgba(10, 13, 18, 0.96))`,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 rounded-lg border-2 flex items-center justify-center shrink-0"
              style={{
                borderColor: hexToRgba(accent, 0.85),
                backgroundColor: hexToRgba(accent, 0.16),
              }}
              aria-hidden="true"
            >
              {renderBossGlyph(b.iconKind, 'w-6 h-6', { color: accent })}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="boss-inspector-title"
                  className="text-lg font-extrabold tracking-tight text-[#F8FAFC] truncate"
                >
                  {b.name}
                </h2>
                <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold uppercase ${statusBadge.cls}`}>
                  {statusBadge.label}
                </span>
              </div>
              <p className="text-xs font-medium mt-0.5 truncate" style={{ color: accent }}>
                {b.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close boss inspector"
            className="p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Health Bar if tracked */}
          {hpPct !== null && (
            <div className="p-3.5 rounded-lg bg-[#090C11] border border-[#242C38] space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#94A3B8] font-semibold uppercase tracking-wider">
                  Boss Vitality
                </span>
                <span className="font-bold text-[#F8FAFC]">
                  {b.hp} / {b.maxHp} ({hpPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded bg-[#18202C] overflow-hidden">
                <div
                  className="h-full rounded transition-all"
                  style={{
                    width: `${hpPct}%`,
                    backgroundColor: accent,
                  }}
                />
              </div>
            </div>
          )}

          {/* Core Stats */}
          <div className="p-3.5 rounded-lg bg-[#090C11] border border-[#242C38] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" style={{ color: accent }} />
                Threat Classification
              </span>
              <span className="font-mono font-bold uppercase" style={{ color: accent }}>
                {b.threatLevel}
              </span>
            </div>

            {b.locationLabel && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Tracked Sector
                </span>
                <span className="font-semibold text-[#F8FAFC] text-right">
                  {b.locationLabel}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#94A3B8] inline-flex items-center gap-1.5">
                <Skull className="w-3.5 h-3.5 text-[#F87171]" />
                Confirmed Arena Kills
              </span>
              <span className="font-mono tabular-nums font-bold text-[#FCA5A5]">
                {b.kills}
              </span>
            </div>
          </div>

          {/* Confirmed Victims */}
          {b.killedNames && b.killedNames.length > 0 && (
            <div className="p-3.5 rounded-lg bg-[#090C11] border border-[#EF4444]/35 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#FCA5A5]">
                <Skull className="w-3.5 h-3.5 text-[#F87171]" />
                Fallen Victims ({b.killedNames.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {b.killedNames.map((name, idx) => (
                  <span
                    key={`${name}_${idx}`}
                    className="px-2 py-0.5 rounded bg-[#1F1215] border border-[#EF4444]/40 text-[#FECACA] font-medium"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Boss Traits */}
          {b.traits.length > 0 && (
            <div className="p-3.5 rounded-lg bg-[#090C11] border border-[#242C38] space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
                <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
                Apex Traits &amp; Mechanics
              </div>
              <div className="flex flex-wrap gap-1.5">
                {b.traits.map((tr, idx) => (
                  <span
                    key={`${tr}_${idx}`}
                    className="px-2 py-0.5 rounded border text-[11px] font-medium text-[#E2E8F0]"
                    style={{
                      borderColor: hexToRgba(accent, 0.45),
                      backgroundColor: hexToRgba(accent, 0.11),
                    }}
                  >
                    {tr}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Lore */}
          <div className="p-3.5 rounded-lg bg-[#090C11] border border-[#242C38] space-y-1">
            <div className="font-semibold text-[#CBD5E1]">Arena Dossier</div>
            <p className="text-[#94A3B8] leading-relaxed">{b.loreNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
