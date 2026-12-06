import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Dices,
  Minus,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import homeTributeStagingImg from '../assets/images/home_tribute_staging_1796577873557.jpg';
import {
  Courage,
  Morality,
  Pronouns,
  SimulationConfig,
  TributeSetup,
  TributesPerDistrict,
  getDefaultArmorSpawns,
  getDefaultFinalEventWindowStart,
  getDefaultTeamSizeCap,
  getDefaultWeaponSpawns,
} from '../engine/types';
import { generateBalancedStats } from './TributeModal';

export interface BulkApplyPayload {
  stats?: { str: number; dex: number; int: number; cha: number };
  randomizeStatsEach?: boolean;
  morality?: Morality | 'random';
  courage?: Courage | 'random';
  pronouns?: Pronouns | 'random';
  autoNameUnnamed: boolean;
}

interface RosterSetupPageProps {
  tributes: TributeSetup[];
  tributesPerDistrict: TributesPerDistrict;
  allowCustomStatTotals: boolean;
  onToggleCustomStatTotals: (allow: boolean) => void;
  editVariablesOpen: boolean;
  onToggleEditVariables: (open: boolean) => void;
  simConfig: SimulationConfig;
  onChangeSimConfig: (next: SimulationConfig) => void;
  onResetSimConfig: () => void;
  onChangeTributesPerDistrict: (count: TributesPerDistrict) => void;
  onEditTribute: (tribute: TributeSetup) => void;
  onAutoFillRemaining: () => void;
  onRandomizeAll: () => void;
  onResetAll: () => void;
  onBulkApply: (payload: BulkApplyPayload) => void;
  onStartSimulation: () => void;
}

const DISTRICT_SIZE_OPTIONS: { count: TributesPerDistrict; total: number }[] = [
  { count: 1, total: 12 },
  { count: 2, total: 24 },
  { count: 3, total: 36 },
  { count: 4, total: 48 },
  { count: 5, total: 60 },
  { count: 6, total: 72 },
  { count: 7, total: 84 },
  { count: 8, total: 96 },
];

const PERCENT_STEP_5 = Array.from({ length: 21 }, (_, i) => i * 5);
const COUNT_0_TO_96 = Array.from({ length: 97 }, (_, i) => i);
const COUNT_1_TO_96 = Array.from({ length: 96 }, (_, i) => i + 1);
const RATE_MULTIPLIERS_10 = [0, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const TEAM_ODDS_MULTIPLIERS = [0, 0.5, 1, 2, 3, 4, 5];
const DONATION_THRESHOLD_VALUES = [
  1, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 100, 120, 140, 160, 180, 200, 220,
  240, 260, 280, 300, 320,
];
const CRITICAL_INJURY_LIMIT_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const FINAL_EVENT_WINDOW_STARTS = [1, 6, 11, 16, 21, 26, 31, 36, 41, 46];

function formatMultiplierLabel(val: number, zeroLabel = '0x (Off)'): string {
  if (val === 0) return zeroLabel;
  if (val === 0.5) return '½x';
  return `${val}x`;
}

export const RosterSetupPage: React.FC<RosterSetupPageProps> = ({
  tributes,
  tributesPerDistrict,
  allowCustomStatTotals,
  onToggleCustomStatTotals,
  editVariablesOpen,
  onToggleEditVariables,
  simConfig,
  onChangeSimConfig,
  onResetSimConfig,
  onChangeTributesPerDistrict,
  onEditTribute,
  onAutoFillRemaining,
  onRandomizeAll,
  onResetAll,
  onBulkApply,
  onStartSimulation,
}) => {
  const updateConfig = <K extends keyof SimulationConfig>(
    key: K,
    value: SimulationConfig[K]
  ) => {
    onChangeSimConfig({ ...simConfig, [key]: value });
  };
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkStr, setBulkStr] = useState(2);
  const [bulkDex, setBulkDex] = useState(2);
  const [bulkInt, setBulkInt] = useState(2);
  const [bulkCha, setBulkCha] = useState(2);
  const [bulkMorality, setBulkMorality] = useState<
    Morality | 'random' | 'unchanged'
  >('unchanged');
  const [bulkCourage, setBulkCourage] = useState<
    Courage | 'random' | 'unchanged'
  >('unchanged');
  const [bulkPronouns, setBulkPronouns] = useState<
    Pronouns | 'random' | 'unchanged'
  >('unchanged');
  const [autoNameUnnamed, setAutoNameUnnamed] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const totalTributes = tributes.length;
  const editedCount = tributes.filter((t) => t.isEdited).length;
  const allReady = editedCount === totalTributes && totalTributes > 0;

  const bulkStatsTotal = bulkStr + bulkDex + bulkInt + bulkCha;
  const isBulkStatsValid = allowCustomStatTotals || bulkStatsTotal === 8;
  const hasTraitSelection =
    bulkMorality !== 'unchanged' ||
    bulkCourage !== 'unchanged' ||
    bulkPronouns !== 'unchanged';

  const showFeedback = (message: string) => {
    setFeedbackMsg(message);
  };

  const handleRollBulkPreset = () => {
    const rolled = generateBalancedStats(allowCustomStatTotals);
    setBulkStr(rolled.str);
    setBulkDex(rolled.dex);
    setBulkInt(rolled.int);
    setBulkCha(rolled.cha);
  };

  const handleApplyStatsOnly = () => {
    if (!isBulkStatsValid) return;
    onBulkApply({
      stats: { str: bulkStr, dex: bulkDex, int: bulkInt, cha: bulkCha },
      autoNameUnnamed,
    });
    showFeedback(
      `Applied STR ${bulkStr} · DEX ${bulkDex} · INT ${bulkInt} · CHA ${bulkCha} to all ${totalTributes} tributes.`
    );
  };

  const handleRandomizeStatsEach = () => {
    onBulkApply({
      randomizeStatsEach: true,
      autoNameUnnamed,
    });
    showFeedback(
      `Assigned random ${allowCustomStatTotals ? 'custom-total' : '8-point'} attribute scores to all ${totalTributes} tributes.`
    );
  };

  const handleApplyTraitsOnly = () => {
    if (!hasTraitSelection) return;
    onBulkApply({
      morality: bulkMorality === 'unchanged' ? undefined : bulkMorality,
      courage: bulkCourage === 'unchanged' ? undefined : bulkCourage,
      pronouns: bulkPronouns === 'unchanged' ? undefined : bulkPronouns,
      autoNameUnnamed,
    });
    showFeedback(`Applied selected traits to all ${totalTributes} tributes.`);
  };

  const handleApplyAll = () => {
    if (!isBulkStatsValid) return;
    onBulkApply({
      stats: { str: bulkStr, dex: bulkDex, int: bulkInt, cha: bulkCha },
      morality: bulkMorality === 'unchanged' ? undefined : bulkMorality,
      courage: bulkCourage === 'unchanged' ? undefined : bulkCourage,
      pronouns: bulkPronouns === 'unchanged' ? undefined : bulkPronouns,
      autoNameUnnamed,
    });
    showFeedback(
      `Applied attributes${hasTraitSelection ? ' and selected traits' : ''} to all ${totalTributes} tributes.`
    );
  };

  const districts = Array.from({ length: 12 }, (_, idx) => {
    const dNum = idx + 1;
    return {
      district: dNum,
      slots: tributes.filter((t) => t.district === dNum),
    };
  });

  const bulkStatRows: {
    key: string;
    label: string;
    short: string;
    value: number;
    setter: (v: number) => void;
  }[] = [
    { key: 'str', label: 'Strength', short: 'STR', value: bulkStr, setter: setBulkStr },
    { key: 'dex', label: 'Dexterity', short: 'DEX', value: bulkDex, setter: setBulkDex },
    { key: 'int', label: 'Intelligence', short: 'INT', value: bulkInt, setter: setBulkInt },
    { key: 'cha', label: 'Charisma', short: 'CHA', value: bulkCha, setter: setBulkCha },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative rounded-xl overflow-hidden border border-[#2A3441] bg-[#181F26]">
        <div className="relative h-64 sm:h-72 w-full">
          {!heroImgFailed ? (
            <img
              src={homeTributeStagingImg}
              alt="Underground Capitol tribute preparation atrium with glowing launch pods"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1B2430] via-[#131920] to-[#0F1419]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1419] via-[#0F1419]/65 to-[#0F1419]/25" />

          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
            <p className="text-xs font-medium text-[#D4AF37] mb-1.5">
              {totalTributes} Tributes · 12 Districts · Full Tactical Survival Simulation
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight max-w-2xl">
              Prepare the Arena Roster
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1] mt-2 max-w-2xl">
              Configure all {totalTributes} tributes with names, pronouns,{' '}
              {allowCustomStatTotals ? '0–4' : '8-point'} attribute allocations, morality, and courage before launching the Bloodbath.
            </p>
          </div>
        </div>

        {/* Workspace Toolbar */}
        <div className="px-6 py-4 bg-[#181F26] border-t border-[#2A3441] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#94A3B8] whitespace-nowrap">
                Per District
              </span>
              <div
                role="group"
                aria-label="Tributes per district"
                className="inline-flex flex-wrap items-center p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
              >
                {DISTRICT_SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => onChangeTributesPerDistrict(opt.count)}
                    aria-pressed={tributesPerDistrict === opt.count}
                    className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      tributesPerDistrict === opt.count
                        ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {opt.count} ({opt.total})
                  </button>
                ))}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={allowCustomStatTotals}
                onChange={(e) => onToggleCustomStatTotals(e.target.checked)}
                className="w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
              />
              <span>Allow custom stat totals</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={editVariablesOpen}
                onChange={(e) => onToggleEditVariables(e.target.checked)}
                className="w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
              />
              <span>Edit game variables</span>
            </label>

            <div className="flex items-center gap-3 text-sm">
              <span className="font-mono tabular-nums font-semibold text-[#F8FAFC]">
                {editedCount} / {totalTributes} Tributes Ready
              </span>
              <span aria-hidden="true" className="text-[#475569]">
                ·
              </span>
              <span className="text-[#94A3B8]">
                {allReady
                  ? 'All tributes configured'
                  : `${totalTributes - editedCount} remaining to configure`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!allReady && (
              <button
                type="button"
                onClick={onAutoFillRemaining}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
                Auto-Fill Remaining
              </button>
            )}
            <button
              type="button"
              onClick={onRandomizeAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
              Randomize All
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:text-[#F8FAFC] hover:border-[#64748B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
            <button
              type="button"
              onClick={onStartSimulation}
              disabled={!allReady}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Start Simulation
            </button>
          </div>
        </div>
      </section>

      {/* Bulk Apply Panel */}
      <section
        aria-label="Bulk Apply Options"
        className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden"
      >
        <div
          className={`px-6 py-4 flex flex-wrap items-center justify-between gap-4 ${
            bulkOpen ? 'border-b border-[#2A3441]' : ''
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#F8FAFC]">
                Apply Stats &amp; Traits to All Tributes
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Set shared attribute scores, morality, courage, or pronouns across all {totalTributes} active tributes at once.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {bulkOpen && (
              <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoNameUnnamed}
                  onChange={(e) => setAutoNameUnnamed(e.target.checked)}
                  className="w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
                />
                <span>Auto-name unnamed tributes</span>
              </label>
            )}

            <button
              type="button"
              onClick={() => setBulkOpen((v) => !v)}
              aria-expanded={bulkOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
            >
              {bulkOpen ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Hide Options
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Show Options
                </>
              )}
            </button>
          </div>
        </div>

        {bulkOpen && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: Attribute Scores */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F8FAFC]">
                      Attribute Scores
                    </h3>
                    <p className="text-xs text-[#94A3B8]">
                      {allowCustomStatTotals
                        ? '0 to 4 each. Custom stat total enabled (0 to 16).'
                        : '0 to 4 each. Total must equal 8 before applying.'}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono tabular-nums font-semibold whitespace-nowrap ${
                      isBulkStatsValid ? 'text-[#10B981]' : 'text-[#F59E0B]'
                    }`}
                  >
                    {allowCustomStatTotals ? (
                      <>Total: {bulkStatsTotal} / 16 max</>
                    ) : (
                      <>
                        Total: {bulkStatsTotal} / 8
                        {!isBulkStatsValid &&
                          (8 - bulkStatsTotal > 0
                            ? ` (${8 - bulkStatsTotal} left)`
                            : ` (${bulkStatsTotal - 8} over)`)}
                      </>
                    )}
                  </span>
                </div>

                <div className="divide-y divide-[#2A3441] border-y border-[#2A3441]">
                  {bulkStatRows.map((row) => (
                    <div
                      key={row.key}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-[#F8FAFC]">
                          {row.label}
                        </span>
                        <span className="text-xs font-mono text-[#64748B]">
                          {row.short}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => row.setter(Math.max(0, row.value - 1))}
                          disabled={row.value <= 0}
                          aria-label={`Decrease bulk ${row.label}`}
                          className="w-8 h-8 flex items-center justify-center rounded-md border border-[#2A3441] bg-[#0F1419] text-[#E6ECF2] hover:border-[#D4AF37] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono tabular-nums text-sm font-semibold text-[#F8FAFC]">
                          {row.value}
                        </span>
                        <button
                          type="button"
                          onClick={() => row.setter(Math.min(4, row.value + 1))}
                          disabled={row.value >= 4}
                          aria-label={`Increase bulk ${row.label}`}
                          className="w-8 h-8 flex items-center justify-center rounded-md border border-[#2A3441] bg-[#0F1419] text-[#E6ECF2] hover:border-[#D4AF37] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleApplyStatsOnly}
                    disabled={!isBulkStatsValid}
                    className="px-3.5 py-2 text-xs font-semibold text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37] hover:text-[#D4AF37] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Apply Stats to All
                  </button>
                  <button
                    type="button"
                    onClick={handleRollBulkPreset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#64748B] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Roll Preset
                  </button>
                  <button
                    type="button"
                    onClick={handleRandomizeStatsEach}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#64748B] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Randomize Stats for Each
                  </button>
                </div>
              </div>

              {/* Right Column: Personality Traits & Pronouns */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F8FAFC]">
                    Personality Traits &amp; Pronouns
                  </h3>
                  <p className="text-xs text-[#94A3B8]">
                    Choose values to apply across all tributes, or leave unchanged.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {/* Morality */}
                  <div>
                    <span className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Morality
                    </span>
                    <div
                      role="group"
                      aria-label="Bulk morality"
                      className="grid grid-cols-5 gap-1 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                    >
                      {(
                        [
                          { id: 'unchanged', label: 'Keep' },
                          { id: 'good', label: 'Good' },
                          { id: 'neutral', label: 'Neutral' },
                          { id: 'evil', label: 'Evil' },
                          { id: 'random', label: 'Random' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBulkMorality(opt.id)}
                          aria-pressed={bulkMorality === opt.id}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            bulkMorality === opt.id
                              ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Courage */}
                  <div>
                    <span className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Courage
                    </span>
                    <div
                      role="group"
                      aria-label="Bulk courage"
                      className="grid grid-cols-5 gap-1 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                    >
                      {(
                        [
                          { id: 'unchanged', label: 'Keep' },
                          { id: 'brave', label: 'Brave' },
                          { id: 'neutral', label: 'Neutral' },
                          { id: 'cowardly', label: 'Cowardly' },
                          { id: 'random', label: 'Random' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBulkCourage(opt.id)}
                          aria-pressed={bulkCourage === opt.id}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            bulkCourage === opt.id
                              ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pronouns */}
                  <div>
                    <span className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Pronouns
                    </span>
                    <div
                      role="group"
                      aria-label="Bulk pronouns"
                      className="grid grid-cols-5 gap-1 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                    >
                      {(
                        [
                          { id: 'unchanged', label: 'Keep' },
                          { id: 'he/him', label: 'he/him' },
                          { id: 'she/her', label: 'she/her' },
                          { id: 'they/them', label: 'they/them' },
                          { id: 'random', label: 'Random' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBulkPronouns(opt.id)}
                          aria-pressed={bulkPronouns === opt.id}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            bulkPronouns === opt.id
                              ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleApplyTraitsOnly}
                    disabled={!hasTraitSelection}
                    className="px-3.5 py-2 text-xs font-semibold text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37] hover:text-[#D4AF37] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Apply Traits to All
                  </button>
                </div>
              </div>
            </div>

            {/* Footer bar inside Bulk Apply */}
            <div className="pt-4 border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#10B981] min-h-[1rem]">
                {feedbackMsg ?? ''}
              </div>
              <button
                type="button"
                onClick={handleApplyAll}
                disabled={!isBulkStatsValid}
                className="px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Apply Stats &amp; Traits to All ({totalTributes})
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Game Variables Panel (shown when "Edit game variables" is checked) */}
      {editVariablesOpen && (
        <section
          aria-label="Game Variables"
          className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#2A3441] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <SlidersHorizontal className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Game Variables
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Customize arena probabilities, Cornucopia loot counts, alliance rules, relationships, and survival mechanics.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onResetSimConfig}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:text-[#F8FAFC] hover:border-[#64748B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Variables to Defaults
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* 1. Event chance */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Event chance
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Arena disaster or Cornucopia restock (default 10%)
                </span>
                <select
                  value={simConfig.eventChance}
                  onChange={(e) => updateConfig('eventChance', Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 2. Random encounter chance */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Random encounter chance
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Springs, berries, tracker jackers, drops (default 10%)
                </span>
                <select
                  value={simConfig.randomEncounterChance}
                  onChange={(e) =>
                    updateConfig('randomEncounterChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 3. Tribute encounter chance */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Tribute encounter chance
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Chance to run into another party outside Cornucopia (default 10%)
                </span>
                <select
                  value={simConfig.tributeEncounterChance}
                  onChange={(e) =>
                    updateConfig('tributeEncounterChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 4. Odds of rain */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Odds of rain
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Rain probability each day and night (default 10%)
                </span>
                <select
                  value={simConfig.rainChance}
                  onChange={(e) => updateConfig('rainChance', Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 5. Odds of rain storm being a thunderstorm */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Thunderstorm chance during rain
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Odds a rain storm is a thunderstorm (default 25%)
                </span>
                <select
                  value={simConfig.thunderstormChance}
                  onChange={(e) =>
                    updateConfig('thunderstormChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 6. Number of Weapon Spawns */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Number of weapon spawns
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Cornucopia &amp; restock weapons (default {getDefaultWeaponSpawns(tributesPerDistrict)})
                </span>
                <select
                  value={simConfig.weaponSpawns}
                  onChange={(e) =>
                    updateConfig('weaponSpawns', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {COUNT_0_TO_96.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              {/* 7. Number of Armor Spawns */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Number of armor spawns
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Cornucopia &amp; restock armor (default {getDefaultArmorSpawns(tributesPerDistrict)})
                </span>
                <select
                  value={simConfig.armorSpawns}
                  onChange={(e) =>
                    updateConfig('armorSpawns', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {COUNT_0_TO_96.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              {/* 8. Team size cap */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Team size cap
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Max members per team; &gt;6 uses group-of-6 rules (default {getDefaultTeamSizeCap(tributesPerDistrict)})
                </span>
                <select
                  value={simConfig.teamSizeCap}
                  onChange={(e) =>
                    updateConfig('teamSizeCap', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {COUNT_1_TO_96.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              {/* 9. Odds of being on a team multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Odds of being on a team multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales team formation &amp; recruitment; 0x disables teams (default 1x)
                </span>
                <select
                  value={simConfig.teamOddsMultiplier}
                  onChange={(e) =>
                    updateConfig('teamOddsMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {TEAM_ODDS_MULTIPLIERS.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m, '0x (Teams Off)')}
                    </option>
                  ))}
                </select>
              </label>

              {/* 10. Romance/Seduction rate multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Romance / Seduction rate multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales seduction chance; 0x turns off romance (default 2x)
                </span>
                <select
                  value={simConfig.romanceRateMultiplier}
                  onChange={(e) =>
                    updateConfig('romanceRateMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {RATE_MULTIPLIERS_10.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m, '0x (Romance Off)')}
                    </option>
                  ))}
                </select>
              </label>

              {/* 11. Horniness */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Horniness
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Nightly odds of sex for romantic couples (default 25%)
                </span>
                <select
                  value={simConfig.horninessChance}
                  onChange={(e) =>
                    updateConfig('horninessChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 12. Betrayal rate multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Betrayal rate multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales nightly betrayal chance; 0x disables betrayal (default 3x)
                </span>
                <select
                  value={simConfig.betrayalRateMultiplier}
                  onChange={(e) =>
                    updateConfig('betrayalRateMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {RATE_MULTIPLIERS_10.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m, '0x (Betrayal Off)')}
                    </option>
                  ))}
                </select>
              </label>

              {/* 13. Donation threshold */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Donation threshold
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Sponsor funds needed for a parachute (default 50)
                </span>
                <select
                  value={
                    simConfig.donationThreshold === null
                      ? 'off'
                      : String(simConfig.donationThreshold)
                  }
                  onChange={(e) =>
                    updateConfig(
                      'donationThreshold',
                      e.target.value === 'off' ? null : Number(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {DONATION_THRESHOLD_VALUES.map((val) => (
                    <option key={val} value={String(val)}>
                      {val}
                    </option>
                  ))}
                  <option value="off">Off (No Donations)</option>
                </select>
              </label>

              {/* 14. Critical injury limit */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Critical injury limit
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Fatal injury cap; higher caps allow extra wounds &amp; insanity (default 3)
                </span>
                <select
                  value={
                    simConfig.criticalInjuryLimit === null
                      ? 'unlimited'
                      : String(simConfig.criticalInjuryLimit)
                  }
                  onChange={(e) =>
                    updateConfig(
                      'criticalInjuryLimit',
                      e.target.value === 'unlimited'
                        ? null
                        : Number(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {CRITICAL_INJURY_LIMIT_VALUES.map((val) => (
                    <option key={val} value={String(val)}>
                      {val}
                    </option>
                  ))}
                  <option value="unlimited">Unlimited</option>
                </select>
              </label>

              {/* 15. Final event window */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Final event window
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Nights when the Cornucopia finale triggers (default Night {getDefaultFinalEventWindowStart(tributesPerDistrict)} - Night {getDefaultFinalEventWindowStart(tributesPerDistrict) + 4})
                </span>
                <select
                  value={simConfig.finalEventWindowStart}
                  onChange={(e) =>
                    updateConfig('finalEventWindowStart', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {FINAL_EVENT_WINDOW_STARTS.map((start) => (
                    <option key={start} value={start}>
                      Night {start} - Night {start + 4}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Boolean Rule Toggles (6 remaining variables = 21 total) */}
            <div className="pt-4 border-t border-[#2A3441] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {/* 15. Cheating */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.cheatingEnabled}
                  onChange={(e) =>
                    updateConfig('cheatingEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Cheating (affairs)
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Allow tributes already in a romance to have affairs (default: On)
                  </div>
                </div>
              </label>

              {/* 16. Critical Injury stat decreases */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.criticalInjuryStatDecreases}
                  onChange={(e) =>
                    updateConfig('criticalInjuryStatDecreases', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Critical injury stat decreases
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Apply stat penalties from wounds, illness, and deprivation (default: On)
                  </div>
                </div>
              </label>

              {/* 17. Death from starvation */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.starvationDeathEnabled}
                  onChange={(e) =>
                    updateConfig('starvationDeathEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Death from starvation
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    If off, tributes take starvation injuries but cannot die from hunger (default: On)
                  </div>
                </div>
              </label>

              {/* 18. Death from dehydration */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.dehydrationDeathEnabled}
                  onChange={(e) =>
                    updateConfig('dehydrationDeathEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Death from dehydration
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    If off, tributes take dehydration injuries but cannot die from thirst (default: On)
                  </div>
                </div>
              </label>

              {/* 19. Healing from critical injuries */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.healingCriticalInjuriesEnabled}
                  onChange={(e) =>
                    updateConfig(
                      'healingCriticalInjuriesEnabled',
                      e.target.checked
                    )
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Healing from critical injuries
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    If off, critical injuries never heal &amp; antipsychotics do not spawn; bandages prevent infections (default: On)
                  </div>
                </div>
              </label>

              {/* 20. Nightlock for all */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.nightlockForAll}
                  onChange={(e) =>
                    updateConfig('nightlockForAll', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Nightlock for all
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    All tributes start with nightlock berries and always recognize them regardless of INT (default: Off)
                  </div>
                </div>
              </label>
            </div>
          </div>
        </section>
      )}

      {/* Districts Grid */}
      <section aria-label="District Tributes">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {districts.map(({ district, slots }) => (
            <div
              key={district}
              className="bg-[#181F26] border border-[#2A3441] rounded-xl p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#2A3441]">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  District {district}
                </h2>
                <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                  {slots.filter((s) => s.isEdited).length} / {tributesPerDistrict} Ready
                </span>
              </div>

              <div className="divide-y divide-[#2A3441]">
                {slots.map((t) => (
                  <div
                    key={t.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#F8FAFC] truncate">
                          {t.isEdited && t.name
                            ? t.name
                            : `Unassigned Tribute ${t.slot}`}
                        </span>
                      </div>

                      {t.isEdited ? (
                        <>
                          <div className="mt-1 text-xs text-[#94A3B8] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <span>{t.pronouns}</span>
                            <span aria-hidden="true">·</span>
                            <span className="capitalize">{t.morality}</span>
                            <span aria-hidden="true">·</span>
                            <span className="capitalize">{t.courage}</span>
                          </div>
                          <div className="mt-1.5 text-xs font-mono tabular-nums text-[#CBD5E1]">
                            STR {t.str} · DEX {t.dex} · INT {t.int} · CHA {t.cha}
                          </div>
                        </>
                      ) : (
                        <p className="mt-1 text-xs text-[#64748B]">
                          Not yet configured
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditTribute(t)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
