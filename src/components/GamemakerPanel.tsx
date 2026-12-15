import React, { useMemo, useState } from 'react';
import {
  CloudLightning,
  Crown,
  Flame,
  Heart,
  Package,
  Radio,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ArenaThemeId,
  GamemakerForcedEvent,
  GamemakerForcedFinalEvent,
  GamemakerForcedWeather,
  GamemakerOverrides,
  TributeSnapshot,
} from '../engine/types';
import { getArenaTheme } from '../engine/arenaThemes';
import { GamemakerAction } from '../engine/simulator';
import { soundEngine } from '../engine/soundEffects';

interface GamemakerPanelProps {
  open: boolean;
  onClose: () => void;
  roster: TributeSnapshot[];
  overrides: GamemakerOverrides;
  finalEventOccurred: boolean;
  arenaThemeId?: ArenaThemeId;
  twoVictorRuleActive?: boolean;
  gamemakerTwoVictorOutcome?: 'honored' | 'revoked' | null;
  isTrainingPhase?: boolean;
  onOverrideTrainingScore?: (tributeId: string, newScore: number) => void;
  onAction: (action: GamemakerAction) => void;
}

const WEATHER_OPTIONS: { value: GamemakerForcedWeather | ''; label: string; note?: string }[] = [
  { value: '', label: 'Automatic (Natural Roll)' },
  { value: 'clear', label: 'Clear Skies' },
  { value: 'rain', label: 'Steady Rain' },
  { value: 'thunderstorm', label: 'Thunderstorm' },
  { value: 'fog', label: 'Dense Fog' },
  { value: 'heatwave', label: 'Heatwave', note: 'Day' },
  { value: 'freezing', label: 'Freezing Night', note: 'Night' },
  { value: 'blood_moon', label: 'Blood Moon', note: 'Night' },
];

const GIFT_OPTIONS: {
  id: 'food_water' | 'medicine' | 'weapon' | 'armor' | 'antipsychotics' | 'nightlock';
  label: string;
}[] = [
  { id: 'food_water', label: 'Rations & Water' },
  { id: 'medicine', label: 'Medical Kit' },
  { id: 'weapon', label: 'Elite Weapon' },
  { id: 'armor', label: 'Chainmail Armor' },
  { id: 'antipsychotics', label: 'Antipsychotics' },
  { id: 'nightlock', label: 'Nightlock Berries' },
];

export const GamemakerPanel: React.FC<GamemakerPanelProps> = ({
  open,
  onClose,
  roster,
  overrides,
  finalEventOccurred,
  arenaThemeId = 'classic',
  twoVictorRuleActive = false,
  gamemakerTwoVictorOutcome = null,
  isTrainingPhase = false,
  onOverrideTrainingScore,
  onAction,
}) => {
  const living = roster.filter((t) => t.alive);
  const [selectedTributeId, setSelectedTributeId] = useState<string>(living[0]?.id ?? '');
  const [selectedGift, setSelectedGift] = useState<
    'food_water' | 'medicine' | 'weapon' | 'armor' | 'antipsychotics' | 'nightlock'
  >('food_water');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [scoreOverrideVal, setScoreOverrideVal] = useState<number>(12);

  const theme = useMemo(() => getArenaTheme(arenaThemeId), [arenaThemeId]);

  const eventOptions = useMemo<{ value: GamemakerForcedEvent | ''; label: string }[]>(() => {
    const biomeEvents = [
      ...theme.arenaEvents.forest,
      ...theme.arenaEvents.lake,
      ...theme.arenaEvents.field,
    ];
    return [
      { value: '', label: 'None Queued' },
      { value: 'feast', label: `The Feast (${theme.locationLabels.cornucopia} Restock)` },
      ...biomeEvents.map((ev) => ({
        value: ev.id as GamemakerForcedEvent,
        label: `${ev.eventName} (${theme.locationLabels[ev.loc]})`,
      })),
    ];
  }, [theme]);

  const finalEventOptions = useMemo<{ value: GamemakerForcedFinalEvent | ''; label: string }[]>(
    () => [
      { value: '', label: 'None Queued' },
      ...theme.finalEvents.map((fe) => ({
        value: fe.id as GamemakerForcedFinalEvent,
        label: fe.title,
      })),
    ],
    [theme]
  );

  if (!open) return null;

  const activeTributeId = living.some((t) => t.id === selectedTributeId)
    ? selectedTributeId
    : living[0]?.id ?? '';
  const activeTribute = living.find((t) => t.id === activeTributeId);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#141A22] border border-[#D4AF37]/40 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-[#141A22]/95 border-b border-[#2A3441]">
          <div className="flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-[#D4AF37]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F8FAFC] tracking-wide">
                Head Gamemaker Console
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Queue weather, disasters, or Capitol rule decrees for {theme.name}, or intervene live.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E2631] cursor-pointer"
            aria-label="Close Gamemaker Console"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {statusMessage && (
            <div className="px-3.5 py-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-xs font-medium text-[#FDE68A]">
              {statusMessage}
            </div>
          )}

          {/* Pre-Game Training Live Score Override */}
          {isTrainingPhase && onOverrideTrainingScore && living.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[#0F1419] border border-[#D4AF37]/40 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                  <Sparkles className="w-4 h-4" />
                  <span>Live Gamemaker Score Override</span>
                </div>
                <span className="text-[11px] text-[#94A3B8]">
                  Edit any tribute’s 0–12 evaluation score
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-[11px] font-medium text-[#CBD5E1]">Tribute</span>
                  <select
                    value={activeTributeId}
                    onChange={(e) => {
                      setSelectedTributeId(e.target.value);
                      const chosen = living.find((t) => t.id === e.target.value);
                      if (chosen?.trainingScore !== undefined) {
                        setScoreOverrideVal(chosen.trainingScore);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#141A22] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                  >
                    {living.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} (D{t.district}) — Current: {t.trainingScore ?? '—'}/12
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#CBD5E1]">New Score (0–12)</span>
                  <select
                    value={scoreOverrideVal}
                    onChange={(e) => setScoreOverrideVal(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#141A22] border border-[#2A3441] text-xs text-[#F8FAFC] tabular-nums focus:outline-none focus:border-[#D4AF37]"
                  >
                    {Array.from({ length: 13 }, (_, s) => 12 - s).map((score) => (
                      <option key={score} value={score}>
                        {score}/12 {score === 12 ? '(Perfect 12)' : score === 0 ? '(Disaster 0)' : ''}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#94A3B8]">
                  Updates scoreboard popularity & starting sponsor funds immediately.
                </span>
                <button
                  type="button"
                  disabled={!activeTribute}
                  onClick={() => {
                    if (!activeTribute) return;
                    soundEngine.play('gamemaker');
                    onOverrideTrainingScore(activeTribute.id, scoreOverrideVal);
                    flashStatus(
                      `Overrode ${activeTribute.name}'s evaluation score to ${scoreOverrideVal}/12.`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#0F1419] font-semibold text-xs hover:bg-[#E5C158] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Apply Score
                </button>
              </div>
            </div>
          )}

          {/* Section 1: Next-Phase Atmospheric, Event & Decree Overrides */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
              <CloudLightning className="w-4 h-4" />
              <span>Next-Phase Controls</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#CBD5E1]">
                  Force Next Weather
                </span>
                <select
                  value={overrides.forceWeather ?? ''}
                  onChange={(e) => {
                    const val = (e.target.value || null) as GamemakerForcedWeather | null;
                    soundEngine.play('gamemaker');
                    onAction({ type: 'queue_overrides', overrides: { forceWeather: val } });
                    flashStatus(
                      val
                        ? `Queued weather override: ${WEATHER_OPTIONS.find((o) => o.value === val)?.label}`
                        : 'Weather returned to natural rolls.'
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {WEATHER_OPTIONS.map((opt) => (
                    <option key={opt.value || 'auto'} value={opt.value}>
                      {opt.label}
                      {opt.note ? ` (${opt.note})` : ''}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#CBD5E1]">
                  Trigger Arena Event
                </span>
                <select
                  disabled={finalEventOccurred}
                  value={overrides.forceArenaEvent ?? ''}
                  onChange={(e) => {
                    const val = (e.target.value || null) as GamemakerForcedEvent | null;
                    soundEngine.play('gamemaker');
                    onAction({ type: 'queue_overrides', overrides: { forceArenaEvent: val } });
                    flashStatus(
                      val
                        ? `Queued Arena Event: ${eventOptions.find((o) => o.value === val)?.label}`
                        : 'Cleared queued Arena Event.'
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] disabled:opacity-45 focus:outline-none focus:border-[#D4AF37]"
                >
                  {eventOptions.map((opt) => (
                    <option key={opt.value || 'none'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {!finalEventOccurred && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#CBD5E1] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#F87171]" />
                  Trigger Final Event Early (Drives All Survivors to {theme.locationLabels.cornucopia})
                </span>
                <select
                  value={overrides.forceFinalEvent ?? ''}
                  onChange={(e) => {
                    const val = (e.target.value || null) as GamemakerForcedFinalEvent | null;
                    soundEngine.play('gamemaker');
                    onAction({ type: 'queue_overrides', overrides: { forceFinalEvent: val } });
                    flashStatus(
                      val
                        ? `Final Event armed: ${finalEventOptions.find((o) => o.value === val)?.label}`
                        : 'Cleared queued Final Event.'
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#EF4444]"
                >
                  {finalEventOptions.map((opt) => (
                    <option key={opt.value || 'none'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* Two Same-District Co-Victors Rule Decree */}
            <label className="block space-y-1.5 pt-1">
              <span className="text-xs font-medium text-[#CBD5E1] flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                {twoVictorRuleActive
                  ? 'Two-Victor District Rule (Active) — Finale Decree'
                  : 'Announce Two Same-District Co-Victors Rule'}
              </span>
              {!twoVictorRuleActive ? (
                <select
                  value={overrides.queueTwoVictorRule ?? ''}
                  onChange={(e) => {
                    const val = (e.target.value || null) as 'honored' | 'revoked' | null;
                    soundEngine.play('gamemaker');
                    onAction({ type: 'queue_overrides', overrides: { queueTwoVictorRule: val } });
                    flashStatus(
                      val === 'honored'
                        ? 'Queued Two-Victor Rule announcement — Capitol will honor joint victory.'
                        : val === 'revoked'
                        ? 'Queued Two-Victor Rule announcement — Capitol will secretly revoke it at the finale.'
                        : 'Cancelled queued Two-Victor Rule announcement.'
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="">Not Queued (Natural Chance Only)</option>
                  <option value="honored">
                    Announce Next Phase — Honor Co-Victors at Finale
                  </option>
                  <option value="revoked">
                    Announce Next Phase — Revoke Rule at Finale (Force Final Duel)
                  </option>
                </select>
              ) : (
                <select
                  value={gamemakerTwoVictorOutcome ?? ''}
                  onChange={(e) => {
                    const val = (e.target.value || null) as 'honored' | 'revoked' | null;
                    soundEngine.play('gamemaker');
                    onAction({ type: 'queue_overrides', overrides: { queueTwoVictorRule: val } });
                    flashStatus(
                      val === 'honored'
                        ? 'Two-Victor Rule locked: two same-district finalists will win together.'
                        : val === 'revoked'
                        ? 'Two-Victor Rule rigged: Capitol will revoke the rule if two district partners remain.'
                        : 'Two-Victor Rule finale outcome reset to 50/50 natural roll.'
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#D4AF37]/50 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="">Natural 50/50 Capitol Decision</option>
                  <option value="honored">Guarantee Honored — Crown Both District Partners</option>
                  <option value="revoked">Guarantee Revoked — Force Final Showdown</option>
                </select>
              )}
            </label>
          </div>

          <hr className="border-[#2A3441]" />

          {/* Section 2: Instant Tribute Interventions */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
              <Package className="w-4 h-4" />
              <span>Instant Tribute Intervention</span>
            </div>

            {living.length === 0 ? (
              <p className="text-xs text-[#64748B]">No living tributes remain in the arena.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Target Tribute</span>
                    <select
                      value={activeTributeId}
                      onChange={(e) => setSelectedTributeId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      {living.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} (D{t.district}) — {t.kills} kills
                          {t.injuryCount > 0 ? ` · ${t.injuryCount} inj` : ''}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Sponsor Parachute</span>
                    <select
                      value={selectedGift}
                      onChange={(e) =>
                        setSelectedGift(
                          e.target.value as
                            | 'food_water'
                            | 'medicine'
                            | 'weapon'
                            | 'armor'
                            | 'antipsychotics'
                            | 'nightlock'
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      {GIFT_OPTIONS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!activeTribute}
                    onClick={() => {
                      if (!activeTribute) return;
                      soundEngine.play('parachute');
                      onAction({
                        type: 'sponsor_gift',
                        tributeId: activeTribute.id,
                        gift: selectedGift,
                      });
                      flashStatus(
                        `Dropped ${GIFT_OPTIONS.find((g) => g.id === selectedGift)?.label} to ${activeTribute.name}.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#0F1419] font-semibold text-xs hover:bg-[#E5C158] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Package className="w-3.5 h-3.5" />
                    Drop Parachute
                  </button>

                  <button
                    type="button"
                    disabled={!activeTribute}
                    onClick={() => {
                      if (!activeTribute) return;
                      soundEngine.play('spotlight');
                      onAction({ type: 'spotlight', tributeId: activeTribute.id });
                      flashStatus(`Granted Capitol Spotlight (+3 popularity) to ${activeTribute.name}.`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E2631] border border-[#D4AF37]/40 text-[#FDE68A] font-medium text-xs hover:bg-[#273140] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Capitol Spotlight (+3 Pop)
                  </button>

                  <button
                    type="button"
                    disabled={!activeTribute}
                    onClick={() => {
                      if (!activeTribute) return;
                      soundEngine.play('parachute');
                      onAction({ type: 'heal_injury', tributeId: activeTribute.id });
                      flashStatus(
                        activeTribute.injuryCount > 0
                          ? `Medical drone healed an injury on ${activeTribute.name}.`
                          : `Capitol tonic restored ${activeTribute.name}'s vitality.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E2631] border border-[#10B981]/40 text-[#6EE7B7] font-medium text-xs hover:bg-[#273140] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    {activeTribute && activeTribute.injuryCount > 0
                      ? 'Heal Critical Injury'
                      : 'Restore Vitality'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
