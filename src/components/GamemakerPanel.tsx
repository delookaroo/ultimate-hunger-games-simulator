import React, { useMemo, useState } from 'react';
import {
  CloudLightning,
  Crosshair,
  Crown,
  Flame,
  Heart,
  Package,
  Radar,
  Radio,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import {
  ArenaThemeId,
  GamemakerForcedEvent,
  GamemakerForcedFinalEvent,
  GamemakerForcedWeather,
  GamemakerOverrides,
  GamemakerQueuedEncounterKind,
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

const WEATHER_OPTIONS: { value: GamemakerForcedWeather; label: string; note?: string }[] = [
  { value: 'clear', label: 'Clear Skies' },
  { value: 'rain', label: 'Steady Rain' },
  { value: 'thunderstorm', label: 'Thunderstorm' },
  { value: 'fog', label: 'Dense Fog' },
  { value: 'heatwave', label: 'Heatwave', note: 'Day' },
  { value: 'freezing', label: 'Freezing Night', note: 'Night' },
  { value: 'blood_moon', label: 'Blood Moon', note: 'Night' },
];

type GamemakerGiftChoice =
  | 'food_water'
  | 'medicine'
  | 'weapon_t2'
  | 'weapon_t3'
  | 'weapon_t4'
  | 'weapon_t5'
  | 'armor_t2'
  | 'armor_t3'
  | 'armor_t4'
  | 'antipsychotics'
  | 'nightlock';

const GIFT_OPTIONS: {
  id: GamemakerGiftChoice;
  label: string;
}[] = [
  { id: 'food_water', label: 'Rations & Water' },
  { id: 'medicine', label: 'Medical Kit' },
  { id: 'weapon_t2', label: 'Tier 2 Weapon' },
  { id: 'weapon_t3', label: 'Tier 3 Weapon' },
  { id: 'weapon_t4', label: 'Tier 4 Weapon' },
  { id: 'weapon_t5', label: 'Tier 5 Weapon (Trident)' },
  { id: 'armor_t2', label: 'Tier 2 Armor' },
  { id: 'armor_t3', label: 'Tier 3 Armor' },
  { id: 'armor_t4', label: 'Tier 4 Armor' },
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
  const [selectedGift, setSelectedGift] = useState<GamemakerGiftChoice>('food_water');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [scoreOverrideVal, setScoreOverrideVal] = useState<number>(12);
  const [encounterTributeId, setEncounterTributeId] = useState<string>(living[0]?.id ?? '');
  const [selectedEncounterKind, setSelectedEncounterKind] =
    useState<GamemakerQueuedEncounterKind>('dire_wolf');
  const [bountyReason, setBountyReason] = useState<string>('Capitol Priority Target');

  const theme = useMemo(() => getArenaTheme(arenaThemeId), [arenaThemeId]);

  const weatherOptions = useMemo(() => {
    return WEATHER_OPTIONS.map((opt) => {
      if ((theme.id === 'tundra' || theme.id === 'alpine') && opt.value === 'rain') {
        return { ...opt, label: 'Steady Snow' };
      }
      if (theme.id === 'tundra' && opt.value === 'thunderstorm') {
        return { ...opt, label: 'Hailstorm' };
      }
      if (theme.id === 'alpine' && opt.value === 'thunderstorm') {
        return { ...opt, label: 'Ridge Squall' };
      }
      if (theme.id === 'volcano' && opt.value === 'rain') {
        return { ...opt, label: 'Ashfall' };
      }
      if (theme.id === 'volcano' && opt.value === 'thunderstorm') {
        return { ...opt, label: 'Ash-Lightning' };
      }
      if (theme.id === 'cavern' && opt.value === 'rain') {
        return { ...opt, label: 'Cave-Draft' };
      }
      if (theme.id === 'cavern' && opt.value === 'thunderstorm') {
        return { ...opt, label: 'Cave Tremor' };
      }
      if (theme.id === 'biodome' && opt.value === 'rain') {
        return { ...opt, label: 'Mist Sprinklers' };
      }
      if (theme.id === 'biodome' && opt.value === 'thunderstorm') {
        return { ...opt, label: 'Grid Surge' };
      }
      return opt;
    });
  }, [theme.id]);

  const encounterOptions = useMemo<{
    hostile: { value: GamemakerQueuedEncounterKind; label: string }[];
    beneficial: { value: GamemakerQueuedEncounterKind; label: string }[];
  }>(() => {
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    return {
      hostile: [
        {
          value: 'dire_wolf',
          label: `${cap(theme.hostileWildlife.bloodMoonApex.name)} (Blood Moon Apex)`,
        },
        {
          value: 'bear',
          label: `${cap(theme.hostileWildlife.bear.name)} (Large Predator)`,
        },
        {
          value: 'boar',
          label: `${cap(theme.hostileWildlife.boar.name)} (Aggressive Beast)`,
        },
        {
          value: 'snake',
          label:
            theme.hazards.gamemakerLabels?.snake ??
            `${cap(theme.hostileWildlife.snake.name)} (Venomous Ambush)`,
        },
        {
          value: 'quicksand',
          label:
            theme.hazards.gamemakerLabels?.quicksand ??
            `${cap(theme.hazards.quicksandName)} (Terrain Hazard)`,
        },
        {
          value: 'tracker_jackers',
          label:
            theme.hazards.gamemakerLabels?.trackerJackers ??
            `${cap(theme.hazards.trackerJackersName)} (Swarm)`,
        },
        {
          value: 'jabber_jays',
          label:
            theme.hazards.gamemakerLabels?.jabberJays ??
            `${cap(theme.hazards.jabberJaysName)} (Torment)`,
        },
        {
          value: 'poison_berries',
          label:
            theme.hazards.gamemakerLabels?.poisonBerries ??
            `${cap(theme.hazards.poisonBerriesName)} (Toxic Forage)`,
        },
        {
          value: 'enemy_trap',
          label: 'Hidden Trap Ambush',
        },
      ],
      beneficial: [
        { value: 'item_drop', label: 'Hidden Supply / Gear Cache' },
        { value: 'spring_water', label: 'Fresh Water Spring' },
        { value: 'medicinal_plants', label: 'Medicinal Herbs Patch' },
        {
          value: 'edible_berries',
          label: `${cap(theme.hazards.edibleForageName)} (Edible Forage)`,
        },
        { value: 'enemy_camp', label: 'Discover Rival Camp' },
      ],
    };
  }, [theme]);

  const allEncounterLabels = useMemo(() => {
    const map = new Map<GamemakerQueuedEncounterKind, string>();
    for (const item of [...encounterOptions.hostile, ...encounterOptions.beneficial]) {
      map.set(item.value, item.label);
    }
    return map;
  }, [encounterOptions]);

  const eventOptions = useMemo<{ value: GamemakerForcedEvent | ''; label: string }[]>(() => {
    if (theme.id === 'godzilla_tokyo') {
      const kaijuArrivalOptions: { value: GamemakerForcedEvent; label: string }[] = [
        { value: 'kaiju_ghidorah', label: 'Kaiju Arrival: King Ghidorah' },
        { value: 'kaiju_mothra', label: 'Kaiju Arrival: Mothra' },
        { value: 'kaiju_mechagodzilla', label: 'Kaiju Arrival: Mechagodzilla' },
        { value: 'kaiju_rodan', label: 'Kaiju Arrival: Rodan' },
        { value: 'kaiju_anguirus', label: 'Kaiju Arrival: Anguirus' },
        { value: 'kaiju_gigan', label: 'Kaiju Arrival: Gigan' },
        { value: 'kaiju_king_kong', label: 'Kaiju Arrival: King Kong' },
        { value: 'kaiju_hedorah', label: 'Kaiju Arrival: Hedorah' },
        { value: 'kaiju_biollante', label: 'Kaiju Arrival: Biollante' },
      ];
      return [
        { value: '', label: 'None Queued' },
        { value: 'feast', label: `The Feast (${theme.locationLabels.cornucopia} Restock)` },
        ...kaijuArrivalOptions,
      ];
    }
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

  const activeEncounterTributeId = living.some((t) => t.id === encounterTributeId)
    ? encounterTributeId
    : living[0]?.id ?? '';
  const activeEncounterTribute = living.find((t) => t.id === activeEncounterTributeId);
  const queuedEncounters = overrides.queuedEncounters ?? [];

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

            <div className="space-y-3">
              {/* Multi-Weather Overlap Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#CBD5E1]">
                    Force Next Weather (Stack Multiple Overlapping Events)
                  </span>
                  {((overrides.forceWeathers && overrides.forceWeathers.length > 0) ||
                    overrides.forceWeather) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('gamemaker');
                        onAction({
                          type: 'queue_overrides',
                          overrides: { forceWeather: null, forceWeathers: [] },
                        });
                        flashStatus('Weather returned to automatic natural rolls.');
                      }}
                      className="text-[11px] text-[#94A3B8] hover:text-[#F8FAFC] underline cursor-pointer"
                    >
                      Reset to Automatic
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {weatherOptions.map((opt) => {
                    const activeList: GamemakerForcedWeather[] =
                      overrides.forceWeathers && overrides.forceWeathers.length > 0
                        ? overrides.forceWeathers
                        : overrides.forceWeather
                        ? [overrides.forceWeather]
                        : [];
                    const isSelected = activeList.includes(opt.value);
                    const toggleWeather = () => {
                      soundEngine.play('gamemaker');
                      let nextList: GamemakerForcedWeather[];
                      if (opt.value === 'clear') {
                        nextList = isSelected ? [] : ['clear'];
                      } else if (isSelected) {
                        nextList = activeList.filter((w) => w !== opt.value);
                      } else {
                        nextList = [...activeList.filter((w) => w !== 'clear'), opt.value];
                      }
                      onAction({
                        type: 'queue_overrides',
                        overrides: {
                          forceWeather: nextList.length === 1 ? nextList[0] : null,
                          forceWeathers: nextList,
                        },
                      });
                      if (nextList.length === 0) {
                        flashStatus('Weather returned to automatic natural rolls.');
                      } else {
                        const names = nextList
                          .map((w) => weatherOptions.find((o) => o.value === w)?.label ?? w)
                          .join(' + ');
                        flashStatus(`Queued overlapping weather: ${names}`);
                      }
                    };
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={toggleWeather}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          isSelected
                            ? opt.value === 'blood_moon'
                              ? 'bg-[#EF4444]/20 border-[#EF4444]/70 text-[#FCA5A5]'
                              : 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                            : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#475569]'
                        }`}
                      >
                        {opt.label}
                        {opt.note ? (
                          <span className="ml-1 text-[10px] opacity-70">({opt.note})</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#64748B]">
                  Select multiple weather types to overlap them (e.g., Freezing Night +{' '}
                  {theme.id === 'tundra' ? 'Hailstorm' : 'Thunderstorm'}, or Fog + Blood Moon).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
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

                <button
                  type="button"
                  disabled={finalEventOccurred}
                  onClick={() => {
                    soundEngine.play('announcement');
                    const willQueue = !overrides.queueTrackerSweep;
                    onAction({ type: 'trigger_tracker_sweep' });
                    flashStatus(
                      willQueue
                        ? 'Queued Capitol Tracker Drone Sweep for next Day (strips camouflage & spikes encounters).'
                        : 'Cancelled queued Tracker Drone Sweep.'
                    );
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 ${
                    overrides.queueTrackerSweep
                      ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#BAE6FD]'
                      : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#38BDF8]/60 hover:text-[#E0F2FE]'
                  }`}
                >
                  <Radar className="w-4 h-4" />
                  {overrides.queueTrackerSweep
                    ? 'Tracker Drone Sweep Armed'
                    : 'Queue Tracker Drone Sweep'}
                </button>
              </div>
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
                    soundEngine.play('announcement');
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
                    soundEngine.play('announcement');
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

          {/* Section 1B: Queue Targeted Random Encounters */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                <Target className="w-4 h-4" />
                <span>Queue Targeted Random Encounters</span>
              </div>
              <span className="text-[11px] text-[#94A3B8]">
                Triggers on next Day or Night phase
              </span>
            </div>

            {living.length === 0 ? (
              <p className="text-xs text-[#64748B]">No living tributes remain in the arena.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Target Tribute</span>
                    <select
                      value={activeEncounterTributeId}
                      onChange={(e) => setEncounterTributeId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      {living.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} (D{t.district})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Random Encounter</span>
                    <select
                      value={selectedEncounterKind}
                      onChange={(e) =>
                        setSelectedEncounterKind(e.target.value as GamemakerQueuedEncounterKind)
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <optgroup label="Hostile / Perilous Encounters">
                        {encounterOptions.hostile.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Beneficial / Supply Encounters">
                        {encounterOptions.beneficial.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#94A3B8]">
                    Affects the tribute’s active party during their next phase roll.
                  </span>
                  <button
                    type="button"
                    disabled={!activeEncounterTribute}
                    onClick={() => {
                      if (!activeEncounterTribute) return;
                      const label =
                        allEncounterLabels.get(selectedEncounterKind) ?? selectedEncounterKind;
                      soundEngine.play('gamemaker');
                      onAction({
                        type: 'queue_encounter',
                        tributeId: activeEncounterTribute.id,
                        kind: selectedEncounterKind,
                        label,
                      });
                      flashStatus(`Queued ${label} for ${activeEncounterTribute.name}.`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#0F1419] font-semibold text-xs hover:bg-[#E5C158] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Target className="w-3.5 h-3.5" />
                    Queue Encounter
                  </button>
                </div>

                {queuedEncounters.length > 0 && (
                  <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] divide-y divide-[#2A3441]/70">
                    {queuedEncounters.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0 truncate">
                          <span className="font-semibold text-[#F8FAFC]">{q.tributeName}</span>
                          <span className="text-[#64748B] mx-1.5">→</span>
                          <span className="text-[#FDE68A]">
                            {allEncounterLabels.get(q.kind) ?? q.kind}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onAction({ type: 'remove_queued_encounter', encounterId: q.id });
                            flashStatus(`Removed queued encounter for ${q.tributeName}.`);
                          }}
                          className="p-1 rounded text-[#94A3B8] hover:text-[#F87171] hover:bg-[#1E2631] transition-colors cursor-pointer shrink-0"
                          aria-label={`Remove queued encounter for ${q.tributeName}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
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
                        setSelectedGift(e.target.value as GamemakerGiftChoice)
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

                {/* Capitol Bounty Control */}
                <div className="pt-2 mt-2 border-t border-[#2A3441]/70 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <Crosshair className="w-4 h-4 text-[#F87171] shrink-0" />
                    <select
                      value={bountyReason}
                      onChange={(e) => setBountyReason(e.target.value)}
                      aria-label="Capitol Bounty Reason"
                      className="px-2.5 py-1.5 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#EF4444]"
                    >
                      <option value="Capitol Priority Target">Priority Target</option>
                      <option value="Arena Kill Leader">Kill Leader</option>
                      <option value="Despised Capitol Outcast">Despised Outcast</option>
                      <option value="Defiance Against the Capitol">Capitol Defiance</option>
                    </select>
                  </div>
                  {activeTribute?.hasCapitolBounty ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('announcement');
                        onAction({ type: 'clear_bounty', tributeId: activeTribute.id });
                        flashStatus(`Lifted Capitol Bounty on ${activeTribute.name}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E2631] border border-[#EF4444]/60 text-[#FCA5A5] font-semibold text-xs hover:bg-[#EF4444]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Lift Active Bounty
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!activeTribute}
                      onClick={() => {
                        if (!activeTribute) return;
                        soundEngine.play('announcement');
                        onAction({
                          type: 'place_bounty',
                          tributeId: activeTribute.id,
                          reason: bountyReason,
                        });
                        flashStatus(
                          `Placed live Capitol Bounty on ${activeTribute.name} (${bountyReason})!`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444]/20 border border-[#EF4444]/60 text-[#FCA5A5] font-semibold text-xs hover:bg-[#EF4444]/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      Place Capitol Bounty
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
