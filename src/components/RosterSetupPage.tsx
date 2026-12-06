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
import cornucopiaHeroImg from '../assets/images/arena_cornucopia_hero_1796532381087.jpg';
import { Courage, Morality, Pronouns, TributeSetup } from '../engine/types';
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
  tributesPerDistrict: 1 | 2 | 3 | 4;
  allowCustomStatTotals: boolean;
  onToggleCustomStatTotals: (allow: boolean) => void;
  onChangeTributesPerDistrict: (count: 1 | 2 | 3 | 4) => void;
  onEditTribute: (tribute: TributeSetup) => void;
  onAutoFillRemaining: () => void;
  onRandomizeAll: () => void;
  onResetAll: () => void;
  onBulkApply: (payload: BulkApplyPayload) => void;
  onStartSimulation: () => void;
}

const DISTRICT_SIZE_OPTIONS: { count: 1 | 2 | 3 | 4; total: number }[] = [
  { count: 1, total: 12 },
  { count: 2, total: 24 },
  { count: 3, total: 36 },
  { count: 4, total: 48 },
];

export const RosterSetupPage: React.FC<RosterSetupPageProps> = ({
  tributes,
  tributesPerDistrict,
  allowCustomStatTotals,
  onToggleCustomStatTotals,
  onChangeTributesPerDistrict,
  onEditTribute,
  onAutoFillRemaining,
  onRandomizeAll,
  onResetAll,
  onBulkApply,
  onStartSimulation,
}) => {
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
              src={cornucopiaHeroImg}
              alt="The golden Cornucopia standing in the misty arena clearing"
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
                className="inline-flex items-center p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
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
