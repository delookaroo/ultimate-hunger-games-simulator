import React from 'react';
import { ArenaThemeId, FnafCustomNightLevels, SimulationConfig } from '../engine/types';

interface BiomeSpecificOptionsPanelProps {
  activeBiomeId: ArenaThemeId;
  simConfig: SimulationConfig;
  onChangeSimConfig: (next: SimulationConfig) => void;
}

const ToggleChip: React.FC<{
  label: string;
  enabled: boolean;
  activeClass: string;
  onClick: () => void;
}> = ({ label, enabled, activeClass, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={enabled}
    className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
      enabled
        ? `${activeClass} border-transparent`
        : 'bg-[#0F1419] text-[#94A3B8] border-[#2A3441] hover:text-white'
    }`}
  >
    {enabled ? '✓ ' : ''}
    {label}
  </button>
);

function SegmentedGroup<T extends string | number>({
  label,
  value,
  options,
  activeClass,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { id: T; label: string }[];
  activeClass: string;
  onChange: (next: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
      <span className="px-2 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
        {label}:
      </span>
      {options.map((opt) => (
        <button
          key={String(opt.id)}
          type="button"
          onClick={() => onChange(opt.id)}
          aria-pressed={value === opt.id}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            value === opt.id ? activeClass : 'text-[#CBD5E1] hover:text-white'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export const BiomeSpecificOptionsPanel: React.FC<BiomeSpecificOptionsPanelProps> = ({
  activeBiomeId,
  simConfig,
  onChangeSimConfig,
}) => {
  // Alcatraz & Shifting Labyrinth: Require Escape to Win toggle (shown when escapes aren't 'off')
  if (
    (activeBiomeId === 'alcatraz_prison' && (simConfig.alcatrazBreakoutMode ?? 'activated') !== 'off') ||
    (activeBiomeId === 'labyrinth_maze' && (simConfig.labyrinthEscapeMode ?? 'activated') !== 'off')
  ) {
    const reqOn = Boolean(simConfig.requireEscapeToWin);
    return (
      <div className="pt-1.5 space-y-1.5">
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Require Escape to Win"
            enabled={reqOn}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({ ...simConfig, requireEscapeToWin: !reqOn })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          {reqOn
            ? 'Strict Escape Victory ON: as long as any non-escaped tribute remains alive inside, the Games continue until the Final Event. Any 1–2 survivors left inside afterward remain Alive on the results screen, but only escaped tributes are crowned Victors.'
            : 'Optional: enable to require escaping the arena to be crowned Victor (non-escaped survivors stay Alive without a Victor crown).'}
        </p>
      </div>
    );
  }

  // X-Men: Xavier's Mansion
  if (activeBiomeId === 'xmen_mansion') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
          X-Men Mutant Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Xavier vs. Brotherhood Starting Teams"
            enabled={Boolean(simConfig.xmenFactionTeamsEnabled)}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                xmenFactionTeamsEnabled: !simConfig.xmenFactionTeamsEnabled,
              })
            }
          />
          <ToggleChip
            label="Sentinel Crisis & Master Mold"
            enabled={simConfig.xmenSentinelCrisisEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                xmenSentinelCrisisEnabled: simConfig.xmenSentinelCrisisEnabled === false,
              })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          Configure starting Mutant faction teams and Sentinel Crisis bosses. Enable global All-Same-Team &amp; Faction Auto-Win below for shared faction victories.
        </p>
      </div>
    );
  }

  // Batman: Gotham City
  if (activeBiomeId === 'batman_gotham') {
    const grounding = simConfig.batmanPowerGrounding ?? 'include_meta';
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Gotham City Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <ToggleChip
            label="No-Kill Code & Arkham Capture"
            enabled={simConfig.batmanNoKillArkhamEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                batmanNoKillArkhamEnabled: simConfig.batmanNoKillArkhamEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Hidden Lazarus Pit Revivals"
            enabled={simConfig.batmanLazarusPitEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                batmanLazarusPitEnabled: simConfig.batmanLazarusPitEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Secret Identity Drama"
            enabled={simConfig.comicSecretIdentityEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicSecretIdentityEnabled: simConfig.comicSecretIdentityEnabled === false,
              })
            }
          />
        </div>
        <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
          {([
            { id: 'include_meta', label: 'Include Metahumans & Rogues' },
            { id: 'grounded_only', label: 'Grounded Gadgets & Martial Arts Only' },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeSimConfig({ ...simConfig, batmanPowerGrounding: opt.id })}
              aria-pressed={grounding === opt.id}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                grounding === opt.id
                  ? 'bg-[#D4AF37] text-[#0F1419]'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Marvel / DC / Spider-Man
  if (
    activeBiomeId === 'marvel_universe' ||
    activeBiomeId === 'dc_universe' ||
    activeBiomeId === 'spiderman_nyc'
  ) {
    const rookieMode = simConfig.comicRookieTierMode ?? 'standard';
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FCA5A5]">
          Comic Universe Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Hero vs. Villain Starting Teams"
            enabled={Boolean(simConfig.comicAlignmentTeamsEnabled)}
            activeClass="bg-[#3B82F6] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicAlignmentTeamsEnabled: !simConfig.comicAlignmentTeamsEnabled,
              })
            }
          />
          <ToggleChip
            label="Secret Identity Exposure Drama"
            enabled={simConfig.comicSecretIdentityEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicSecretIdentityEnabled: simConfig.comicSecretIdentityEnabled === false,
              })
            }
          />
        </div>
        <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
          {([
            { id: 'standard', label: 'Standard Power Mix' },
            { id: 'serious_only', label: 'Serious Powers Only' },
            { id: 'all_underdogs', label: 'All Underdogs / Street-Level' },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeSimConfig({ ...simConfig, comicRookieTierMode: opt.id })}
              aria-pressed={rookieMode === opt.id}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                rookieMode === opt.id
                  ? 'bg-[#D4AF37] text-[#0F1419]'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Wizard School
  if (activeBiomeId === 'wizard_school') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
          Wizard School Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="4-House Starting Teams"
            enabled={Boolean(simConfig.wizardHouseTeamsEnabled)}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                wizardHouseTeamsEnabled: !simConfig.wizardHouseTeamsEnabled,
              })
            }
          />
          <ToggleChip
            label="Unforgivable Curses"
            enabled={simConfig.wizardUnforgivableCursesEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                wizardUnforgivableCursesEnabled: simConfig.wizardUnforgivableCursesEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Elemental Kingdom
  if (activeBiomeId === 'elemental_kingdom') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDBA74]">
          Elemental Kingdom Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Elemental Nation Starting Teams"
            enabled={Boolean(simConfig.elementalNationTeamsEnabled)}
            activeClass="bg-[#F97316] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                elementalNationTeamsEnabled: !simConfig.elementalNationTeamsEnabled,
              })
            }
          />
          <ToggleChip
            label="Avatar Cycle"
            enabled={simConfig.elementalAvatarCycleEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                elementalAvatarCycleEnabled: simConfig.elementalAvatarCycleEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Chi-Blockers"
            enabled={simConfig.elementalChiBlockersEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                elementalChiBlockersEnabled: simConfig.elementalChiBlockersEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Godzilla: Ruined Tokyo
  if (activeBiomeId === 'godzilla_tokyo') {
    const era = simConfig.godzillaKaijuEra ?? 'all';
    const align = simConfig.godzillaAlignment ?? 'neutral';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
          Godzilla &amp; Kaiju Modifiers
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'all', label: 'All Kaiju Eras' },
              { id: 'classic_toho', label: 'Classic Toho' },
              { id: 'monsterverse', label: 'MonsterVerse' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSimConfig({ ...simConfig, godzillaKaijuEra: opt.id })}
                aria-pressed={era === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  era === opt.id
                    ? 'bg-[#38BDF8] text-[#082F49]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'protector', label: 'Protector' },
              { id: 'neutral', label: 'Neutral Force' },
              { id: 'destroyer', label: 'Destroyer' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSimConfig({ ...simConfig, godzillaAlignment: opt.id })}
                aria-pressed={align === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  align === opt.id
                    ? 'bg-[#F59E0B] text-[#0F172A]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <ToggleChip
            label="Burning Meltdown Finale"
            enabled={simConfig.godzillaMeltdownEnabled !== false}
            activeClass="bg-[#EF4444] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                godzillaMeltdownEnabled: simConfig.godzillaMeltdownEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Outpost 31 (The Thing)
  if (activeBiomeId === 'arctic_station') {
    const thingCount = simConfig.arcticStartingThingCount ?? 'random';
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F0ABFC]">
          Outpost 31 Infection Modifiers
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'random', label: 'Auto Patient Zeros' },
              { id: '1', label: '1 Starting Thing' },
              { id: '2', label: '2 Starting Things' },
              { id: '3', label: '3 Starting Things' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSimConfig({ ...simConfig, arcticStartingThingCount: opt.id })}
                aria-pressed={thingCount === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  thingCount === opt.id
                    ? 'bg-[#D946EF] text-white'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <ToggleChip
            label="Copper-Wire Blood Tests"
            enabled={simConfig.arcticBloodTestLedgerEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                arcticBloodTestLedgerEnabled: simConfig.arcticBloodTestLedgerEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Dragon Rider Peaks & Monster Tamer
  if (activeBiomeId === 'dragon_rider_peaks' || activeBiomeId === 'monster_tamer') {
    const tier = simConfig.companionStartingTier ?? 'mixed';
    const mort = simConfig.companionMortalityMode ?? 'bond_linked';
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          {activeBiomeId === 'dragon_rider_peaks' ? 'Dragon Rider Modifiers' : 'Monster Tamer Modifiers'}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'hatchlings', label: 'Hatchlings / Starters' },
              { id: 'mixed', label: 'Mixed Tiers' },
              { id: 'apex', label: 'Apex / Evolved' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSimConfig({ ...simConfig, companionStartingTier: opt.id })}
                aria-pressed={tier === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  tier === opt.id
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <SegmentedGroup
            label="Companion Mortality"
            value={mort}
            options={[
              { id: 'bond_linked', label: 'Bond-Linked' },
              { id: 'nuzlocke', label: 'Nuzlocke' },
              { id: 'replaceable', label: 'Replaceable' },
            ] as const}
            activeClass="bg-[#F97316] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, companionMortalityMode: v })}
          />
          <ToggleChip
            label="Legendary Encounters"
            enabled={simConfig.companionLegendaryEncountersEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                companionLegendaryEncountersEnabled:
                  simConfig.companionLegendaryEncountersEnabled === false,
              })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          {mort === 'nuzlocke'
            ? 'Nuzlocke: Defeated monsters are permanently lost (no overnight orb revival), and a dragon rescue permanently sacrifices your dragon.'
            : mort === 'replaceable'
            ? 'Replaceable: Zero grief strain—fainted monsters revive with +loyalty & a bonus Capture Orb, and unmounted riders can bond a replacement wild drake.'
            : 'Bond-Linked (Default): Fainted monsters revive overnight at the cost of Bond-Link sanity strain, and loyal dragons perform one heroic rescue.'}
        </p>
      </div>
    );
  }

  // Alien / Aliens / Predator / AvP
  if (
    activeBiomeId === 'orbital_station' ||
    activeBiomeId === 'hadleys_hope' ||
    activeBiomeId === 'predator_jungle' ||
    activeBiomeId === 'avp_pyramid'
  ) {
    const hasXeno = activeBiomeId !== 'predator_jungle';
    const hasQueen = activeBiomeId === 'hadleys_hope' || activeBiomeId === 'avp_pyramid';
    const hasPred = activeBiomeId === 'predator_jungle' || activeBiomeId === 'avp_pyramid';
    const honor = simConfig.yautjaHonorCode ?? 'strict';
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6EE7B7]">
          Alien / Predator Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          {hasXeno && (
            <ToggleChip
              label="Hidden Starting Chestburster Host"
              enabled={Boolean(simConfig.xenoStartingHostEnabled)}
              activeClass="bg-[#10B981] text-[#042F2E]"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  xenoStartingHostEnabled: !simConfig.xenoStartingHostEnabled,
                })
              }
            />
          )}
          {hasQueen && (
            <ToggleChip
              label="Xenomorph Queen Boss"
              enabled={simConfig.xenoQueenPresentEnabled !== false}
              activeClass="bg-[#EF4444] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  xenoQueenPresentEnabled: simConfig.xenoQueenPresentEnabled === false,
                })
              }
            />
          )}
          {hasPred && (
            <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
              {([
                { id: 'strict', label: 'Yautja Honor Code (Strict)' },
                { id: 'bad_blood', label: 'Bad Blood (Hunts All)' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeSimConfig({ ...simConfig, yautjaHonorCode: opt.id })}
                  aria-pressed={honor === opt.id}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    honor === opt.id
                      ? 'bg-[#F59E0B] text-[#0F172A]'
                      : 'text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
          {hasXeno && (
            <>
              <SegmentedGroup
                label="Xeno Swarm"
                value={simConfig.xenoSwarmScaling ?? 'standard'}
                options={[
                  { id: 'lone_stalker', label: 'Lone Stalker' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'swarm_overrun', label: 'Swarm Overrun' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                onChange={(v) => onChangeSimConfig({ ...simConfig, xenoSwarmScaling: v })}
              />
              <SegmentedGroup
                label="Chestburster Speed"
                value={simConfig.xenoFacehuggerSpeed ?? 'standard'}
                options={[
                  { id: 'slow', label: 'Slow' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'fast', label: 'Fast' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                onChange={(v) => onChangeSimConfig({ ...simConfig, xenoFacehuggerSpeed: v })}
              />
            </>
          )}
          {activeBiomeId === 'orbital_station' && (
            <SegmentedGroup
              label="Self-Destruct"
              value={simConfig.nostromoSelfDestructMode ?? 'standard'}
              options={[
                { id: 'off', label: 'Off' },
                { id: 'standard', label: 'Standard' },
                { id: 'early', label: 'Early Trigger' },
              ] as const}
              activeClass="bg-[#EF4444] text-white"
              onChange={(v) => onChangeSimConfig({ ...simConfig, nostromoSelfDestructMode: v })}
            />
          )}
          {hasPred && (
            <SegmentedGroup
              label="Yautja Pack"
              value={simConfig.predatorPackSize ?? 'standard'}
              options={[
                { id: 'lone_hunter', label: 'Lone Hunter' },
                { id: 'standard', label: 'Standard' },
                { id: 'clan_hunt', label: 'Clan Hunt' },
              ] as const}
              activeClass="bg-[#F59E0B] text-[#0F172A]"
              onChange={(v) => onChangeSimConfig({ ...simConfig, predatorPackSize: v })}
            />
          )}
          {((activeBiomeId === 'orbital_station' &&
            (simConfig.nostromoSelfDestructMode ?? 'standard') !== 'off') ||
            activeBiomeId === 'hadleys_hope' ||
            activeBiomeId === 'predator_jungle') && (
            <ToggleChip
              label="Require Escape to Win"
              enabled={Boolean(simConfig.requireEscapeToWin)}
              activeClass="bg-[#EF4444] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  requireEscapeToWin: !simConfig.requireEscapeToWin,
                })
              }
            />
          )}
        </div>
        {Boolean(simConfig.requireEscapeToWin) &&
          ((activeBiomeId === 'orbital_station' &&
            (simConfig.nostromoSelfDestructMode ?? 'standard') !== 'off') ||
            activeBiomeId === 'hadleys_hope' ||
            activeBiomeId === 'predator_jungle') && (
            <p className="text-[11px] text-[#FCA5A5] leading-snug max-w-2xl">
              Strict Escape Active: Only tributes who extract via{' '}
              {activeBiomeId === 'orbital_station'
                ? 'the Narcissus Escape Shuttle'
                : activeBiomeId === 'hadleys_hope'
                ? "Bishop's Cheyenne Dropship"
                : 'the Val Verde Extraction Chopper'}{' '}
              are crowned Victors. Non-escaped survivors remain Alive on the standings without winning.
            </p>
          )}
      </div>
    );
  }

  // Dune: Arrakis
  if (activeBiomeId === 'dune_arrakis') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Arrakis Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Lisan al-Gaib Prophecy"
            enabled={simConfig.duneProphecyEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                duneProphecyEnabled: simConfig.duneProphecyEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Shai-Hulud Sandworm Riding"
            enabled={simConfig.duneSandwormRidingEnabled !== false}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                duneSandwormRidingEnabled: simConfig.duneSandwormRidingEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Fallout: Capital Wasteland
  if (activeBiomeId === 'fallout_wasteland') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
          Wasteland Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Radiation Ghoulification"
            enabled={simConfig.falloutGhoulificationEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                falloutGhoulificationEnabled: simConfig.falloutGhoulificationEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Brotherhood Power Armor Drops"
            enabled={simConfig.falloutPowerArmorEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                falloutPowerArmorEnabled: simConfig.falloutPowerArmorEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Lord of the Rings Biomes
  if (activeBiomeId.startsWith('lotr_')) {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Middle-earth Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="The One Ring & Nazgûl"
            enabled={simConfig.lotrOneRingEnabled !== false}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lotrOneRingEnabled: simConfig.lotrOneRingEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Fellowship Mode (Good Tributes Allied)"
            enabled={Boolean(simConfig.lotrFellowshipModeEnabled)}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lotrFellowshipModeEnabled: !simConfig.lotrFellowshipModeEnabled,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Giant Mycelium & Toadstool Forest
  if (activeBiomeId === 'mushroom_forest') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
          Giant Mycelium Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Cordyceps Spore-Husk Shamblers"
            enabled={simConfig.mushroomCordycepsHusksEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                mushroomCordycepsHusksEnabled: simConfig.mushroomCordycepsHusksEnabled === false,
              })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          Toggle roaming fungal-possessed Cordyceps Spore-Husks on or off while keeping Spore Exposure, Wood-Wide Web tremor sense, and Puffball bombs active.
        </p>
      </div>
    );
  }

  // Transylvanian Haunted Castle
  if (activeBiomeId === 'haunted_castle') {
    const curseMode = simConfig.hauntedCastleCurseMode ?? 'organic';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FCA5A5]">
          Transylvanian Castle Modifiers
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'organic', label: 'Organic Curses' },
              { id: 'patient_zero', label: 'Patient Zero (1 Vamp + 1 Wolf)' },
              { id: 'factions', label: 'Gothic Factions (Vamp / Wolf / Hunter)' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeSimConfig({ ...simConfig, hauntedCastleCurseMode: opt.id })
                }
                aria-pressed={curseMode === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  curseMode === opt.id
                    ? 'bg-[#DC2626] text-white'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Classic Monster Bosses (Dracula / Frankenstein / Mummy / Invisible Man)"
            enabled={simConfig.hauntedCastleBossesEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                hauntedCastleBossesEnabled: simConfig.hauntedCastleBossesEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Eternal Midnight (No Sunlight Burn)"
            enabled={Boolean(simConfig.hauntedCastleEternalMidnight)}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                hauntedCastleEternalMidnight: !simConfig.hauntedCastleEternalMidnight,
              })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          Choose how Vampirism, Lycanthropy, and Van Helsing Hunters begin, toggle iconic Universal horror bosses, or blanket the castle in Eternal Midnight.
        </p>
      </div>
    );
  }

  // Eldritch Harbor of Innsmouth
  if (activeBiomeId === 'lovecraft') {
    const sanityRate = simConfig.lovecraftSanityRate ?? 'standard';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5EEAD4]">
          Eldritch Harbor Modifiers
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'standard', label: 'Sanity Drain: Standard' },
              { id: 'relentless', label: 'Sanity Drain: Relentless Cosmic Dread' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeSimConfig({ ...simConfig, lovecraftSanityRate: opt.id })
                }
                aria-pressed={sanityRate === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  sanityRate === opt.id
                    ? 'bg-[#14B8A6] text-[#042F2E]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Cultists Auto-Allied & Shared Victory"
            enabled={Boolean(simConfig.lovecraftCultAutoWinEnabled)}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lovecraftCultAutoWinEnabled: !simConfig.lovecraftCultAutoWinEnabled,
              })
            }
          />
          <ToggleChip
            label="The Innsmouth Look (3-Stage Hybridization)"
            enabled={simConfig.lovecraftInnsmouthLookEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lovecraftInnsmouthLookEnabled: simConfig.lovecraftInnsmouthLookEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Cosmic Awakening & Star-Spawn"
            enabled={simConfig.lovecraftAwakeningEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lovecraftAwakeningEnabled: simConfig.lovecraftAwakeningEnabled === false,
              })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          Tune cosmic madness pressure, allow Old One Cultists to automatically band together for a shared Ascension victory, or toggle Innsmouth Look mutations and the Star-Spawn of R’lyeh.
        </p>
      </div>
    );
  }

  // Infernal Brimstone Hellscape
  if (activeBiomeId === 'infernal_hellscape') {
    const pactMode = simConfig.infernalPactMode ?? 'standard';
    const startMode = simConfig.infernalStartMode ?? 'organic';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F87171]">
          Infernal Hellscape Modifiers
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'standard', label: 'Faustian Pacts: Standard' },
              { id: 'aggressive', label: 'Faustian Pacts: Aggressive' },
              { id: 'off', label: 'Faustian Pacts: Off' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeSimConfig({ ...simConfig, infernalPactMode: opt.id })
                }
                aria-pressed={pactMode === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  pactMode === opt.id
                    ? 'bg-[#EF4444] text-white'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'organic', label: 'Start: Organic Temptation' },
              { id: 'seeded_paths', label: 'Start: Demon-Bound vs. Relic Slayers' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeSimConfig({ ...simConfig, infernalStartMode: opt.id })
                }
                aria-pressed={startMode === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  startMode === opt.id
                    ? 'bg-[#F97316] text-white'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Infernal Bosses (Mephistopheles, Balrog, Chain-Warden & Abaddon)"
            enabled={simConfig.infernalBossesEnabled !== false}
            activeClass="bg-[#DC2626] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                infernalBossesEnabled: simConfig.infernalBossesEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Ninth Circle Cocytus Freeze Twist"
            enabled={Boolean(simConfig.infernalNinthCircleFreezeEnabled)}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                infernalNinthCircleFreezeEnabled: !simConfig.infernalNinthCircleFreezeEnabled,
              })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          Control Mephistopheles’s Faustian Pact frequency, seed starting Demon-Touched champions against Relic-Bearing Slayers, toggle the 4 named Infernal Bosses, or enable rare Ninth Circle Cocytus Freeze anomalies.
        </p>
      </div>
    );
  }

  // ---- Giant Insect Hive ----
  if (activeBiomeId === 'giant_insect_hive') {
    const alertIntensity = simConfig.hiveAlertIntensity ?? 'standard';
    const jellyMode = simConfig.hiveRoyalJellyMode ?? 'capped';
    return (
      <div className="mt-3 pt-3 border-t border-[#EAB308]/25 space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#FACC15]">
          Giant Insect Hive Modifiers
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'standard', label: 'Alert: Standard' },
              { id: 'frenzy', label: 'Alert: Swarm Frenzy' },
              { id: 'calm', label: 'Alert: Calm Colony' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeSimConfig({ ...simConfig, hiveAlertIntensity: opt.id })
                }
                aria-pressed={alertIntensity === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  alertIntensity === opt.id
                    ? 'bg-[#EAB308] text-[#1C1917]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="inline-flex flex-wrap gap-1 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
            {([
              { id: 'capped', label: 'Royal Jelly: 3-Stage Cap (+2.4)' },
              { id: 'uncapped', label: 'Royal Jelly: Uncapped Chaos' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeSimConfig({ ...simConfig, hiveRoyalJellyMode: opt.id })
                }
                aria-pressed={jellyMode === opt.id}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  jellyMode === opt.id
                    ? 'bg-[#84CC16] text-[#052E16]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ToggleChip
            label="Hive Bosses (Vespa, Arachne, Titanus & Orchid-Mantis)"
            enabled={simConfig.hiveBossesEnabled !== false}
            activeClass="bg-[#EAB308] text-[#1C1917]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                hiveBossesEnabled: simConfig.hiveBossesEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Silk-Cocoon Traps & Ally Rescues"
            enabled={simConfig.hiveSilkCocoonTrapsEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                hiveSilkCocoonTrapsEnabled: simConfig.hiveSilkCocoonTrapsEnabled === false,
              })
            }
          />
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          Tune Colony Alert escalation, choose between capped 3-Stage Royal Jelly evolution (Worker → Soldier → Royal Guard) or uncapped chaos stacking, toggle the 4 named Hive Bosses, or toggle Webbed Grove silk-cocoon traps.
        </p>
      </div>
    );
  }

  // ---- Freddy's After-Hours Pizzeria (Custom Night AI 0–20) ----
  if (activeBiomeId === 'fnaf_pizzeria') {
    const levels: FnafCustomNightLevels = {
      freddy: simConfig.fnafCustomNightLevels?.freddy ?? 10,
      bonnie: simConfig.fnafCustomNightLevels?.bonnie ?? 10,
      chica: simConfig.fnafCustomNightLevels?.chica ?? 10,
      foxy: simConfig.fnafCustomNightLevels?.foxy ?? 10,
      puppet: simConfig.fnafCustomNightLevels?.puppet ?? 10,
      goldenFreddy: simConfig.fnafCustomNightLevels?.goldenFreddy ?? 10,
    };

    const setLevel = (key: keyof FnafCustomNightLevels, value: number) => {
      const clamped = Math.max(0, Math.min(20, Math.round(value)));
      onChangeSimConfig({
        ...simConfig,
        fnafCustomNightLevels: { ...levels, [key]: clamped },
      });
    };

    const applyPreset = (next: FnafCustomNightLevels) => {
      onChangeSimConfig({
        ...simConfig,
        fnafCustomNightLevels: next,
      });
    };

    const tierLabel = (val: number) =>
      val === 0
        ? 'Off'
        : val <= 5
        ? 'Low'
        : val <= 12
        ? 'Standard'
        : val <= 17
        ? 'Aggressive'
        : '20-Mode';

    const bots: Array<{
      key: keyof FnafCustomNightLevels;
      name: string;
      role: string;
      accent: string;
    }> = [
      { key: 'freddy', name: 'Freddy Fazbear', role: 'Dark Stalker & 0% Power Outage', accent: '#D97706' },
      { key: 'bonnie', name: 'Bonnie', role: 'West Hallway Patrol', accent: '#8B5CF6' },
      { key: 'chica', name: 'Chica', role: 'Kitchen & East Hallway Patrol', accent: '#EAB308' },
      { key: 'foxy', name: 'Foxy', role: "Pirate's Cove Corridor Sprint", accent: '#EF4444' },
      { key: 'puppet', name: 'The Puppet', role: 'Music Box · Ignores Locked Doors', accent: '#F43F5E' },
      { key: 'goldenFreddy', name: 'Golden Freddy', role: "IT'S ME Hallucination Apparition", accent: '#FACC15' },
    ];

    return (
      <div className="mt-3 pt-3 border-t border-[#F59E0B]/25 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#FBBF24]">
            Custom Night AI Threat Levels (0–20)
          </div>
          <div className="flex flex-wrap gap-1">
            {[
              {
                label: 'Standard (10)',
                preset: { freddy: 10, bonnie: 10, chica: 10, foxy: 10, puppet: 10, goldenFreddy: 10 },
              },
              {
                label: '6/20 Mode (20)',
                preset: { freddy: 20, bonnie: 20, chica: 20, foxy: 20, puppet: 20, goldenFreddy: 20 },
              },
              {
                label: 'Chill Shift (5)',
                preset: { freddy: 5, bonnie: 5, chica: 5, foxy: 5, puppet: 5, goldenFreddy: 5 },
              },
              {
                label: 'Classic 4 Only',
                preset: { freddy: 12, bonnie: 12, chica: 12, foxy: 12, puppet: 0, goldenFreddy: 0 },
              },
              {
                label: 'All Off (0)',
                preset: { freddy: 0, bonnie: 0, chica: 0, foxy: 0, puppet: 0, goldenFreddy: 0 },
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => applyPreset(item.preset)}
                className="px-2 py-1 text-[11px] font-semibold rounded bg-[#0F1419] border border-[#2A3441] text-[#CBD5E1] hover:text-white hover:border-[#F59E0B]/60 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                applyPreset({
                  freddy: Math.floor(Math.random() * 21),
                  bonnie: Math.floor(Math.random() * 21),
                  chica: Math.floor(Math.random() * 21),
                  foxy: Math.floor(Math.random() * 21),
                  puppet: Math.floor(Math.random() * 21),
                  goldenFreddy: Math.floor(Math.random() * 21),
                })
              }
              className="px-2 py-1 text-[11px] font-semibold rounded bg-[#0F1419] border border-[#2A3441] text-[#FBBF24] hover:text-white hover:border-[#FBBF24]/70 transition-colors cursor-pointer"
            >
              Randomize
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {bots.map((bot) => {
            const val = levels[bot.key];
            return (
              <div
                key={bot.key}
                className={`rounded-lg border p-2.5 space-y-1.5 transition-colors ${
                  val === 0
                    ? 'bg-[#0C1016]/70 border-[#1E293B] opacity-75'
                    : 'bg-[#0F1419] border-[#2A3441]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: val === 0 ? '#475569' : bot.accent }}
                      />
                      <span className="text-xs font-bold text-[#F8FAFC] truncate">{bot.name}</span>
                    </div>
                    <p className="text-[10px] text-[#94A3B8] truncate">{bot.role}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className="text-sm font-mono font-bold tabular-nums"
                      style={{ color: val === 0 ? '#64748B' : bot.accent }}
                    >
                      {val}
                    </span>
                    <span className="text-[10px] font-mono text-[#64748B]">/20</span>
                    <div className="text-[9px] font-mono uppercase tracking-wider text-[#94A3B8]">
                      {tierLabel(val)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLevel(bot.key, val - 1)}
                    disabled={val <= 0}
                    className="w-6 h-6 rounded bg-[#161E29] border border-[#2A3441] text-xs font-bold text-[#CBD5E1] hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    aria-label={`Decrease ${bot.name} AI`}
                  >
                    −
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={val}
                    onChange={(e) => setLevel(bot.key, Number(e.target.value))}
                    className="flex-1 h-1.5 accent-[#F59E0B] cursor-pointer"
                    aria-label={`${bot.name} AI Threat Level`}
                  />
                  <button
                    type="button"
                    onClick={() => setLevel(bot.key, val + 1)}
                    disabled={val >= 20}
                    className="w-6 h-6 rounded bg-[#161E29] border border-[#2A3441] text-xs font-bold text-[#CBD5E1] hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    aria-label={`Increase ${bot.name} AI`}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
          Set each animatronic’s AI from 0 (completely inactive) to 20 (relentless 20-Mode nightmare). Larger tribute rosters also automatically increase how many rooms active animatronics sweep each night.
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <SegmentedGroup
            label="Power Reserve"
            value={simConfig.fnafPowerGenerosity ?? 'standard'}
            options={[
              { id: 'tight', label: 'Tight' },
              { id: 'standard', label: 'Standard' },
              { id: 'backup_generator', label: 'Backup Generator' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, fnafPowerGenerosity: v })}
          />
          <SegmentedGroup
            label="Springlock Risk"
            value={simConfig.fnafSpringlockRisk ?? 'standard'}
            options={[
              { id: 'safe', label: 'Safe' },
              { id: 'standard', label: 'Standard' },
              { id: 'hair_trigger', label: 'Hair-Trigger' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, fnafSpringlockRisk: v })}
          />
          <SegmentedGroup
            label="Music Box Drain"
            value={simConfig.fnafMusicBoxDrainSpeed ?? 'standard'}
            options={[
              { id: 'forgiving', label: 'Forgiving' },
              { id: 'standard', label: 'Standard' },
              { id: 'relentless', label: 'Relentless' },
            ] as const}
            activeClass="bg-[#A855F7] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, fnafMusicBoxDrainSpeed: v })}
          />
        </div>
      </div>
    );
  }

  // Star Wars: Tatooine
  if (activeBiomeId === 'star_wars_tatooine') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Star Wars Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Dark Side Corruption"
            value={simConfig.starWarsDarkSideRate ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'high', label: 'High' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, starWarsDarkSideRate: v })}
          />
          <SegmentedGroup
            label="Bounty Hunters"
            value={simConfig.starWarsBountyThreat ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'brutal', label: 'Brutal' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, starWarsBountyThreat: v })}
          />
          <ToggleChip
            label="Jedi vs. Sith Faction Teams"
            enabled={Boolean(simConfig.starWarsFactionTeamsEnabled)}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                starWarsFactionTeamsEnabled: !simConfig.starWarsFactionTeamsEnabled,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Star Trek: U.S.S. Enterprise
  if (activeBiomeId === 'star_trek_enterprise') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
          Enterprise Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Borg Spread"
            value={simConfig.starTrekBorgSpeed ?? 'standard'}
            options={[
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'rapid', label: 'Rapid' },
            ] as const}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, starTrekBorgSpeed: v })}
          />
          <SegmentedGroup
            label="Holodeck Safeties"
            value={simConfig.starTrekHolodeckSafety ?? 'glitching'}
            options={[
              { id: 'on', label: 'On (Safe)' },
              { id: 'glitching', label: 'Glitching' },
              { id: 'off', label: 'Off (Lethal)' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, starTrekHolodeckSafety: v })}
          />
          <ToggleChip
            label="Redshirt Curse"
            enabled={simConfig.starTrekRedshirtCurseEnabled !== false}
            activeClass="bg-[#EF4444] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                starTrekRedshirtCurseEnabled: simConfig.starTrekRedshirtCurseEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Borg Collective Auto-Win"
            enabled={Boolean(simConfig.starTrekBorgAutoWinEnabled)}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                starTrekBorgAutoWinEnabled: !simConfig.starTrekBorgAutoWinEnabled,
              })
            }
          />
        </div>
      </div>
    );
  }

  // The Matrix Construct
  if (activeBiomeId === 'matrix_construct') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4ADE80]">
          Matrix Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Agent Smith Virus"
            value={simConfig.matrixSmithSpreadSpeed ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'pandemic', label: 'Pandemic' },
            ] as const}
            activeClass="bg-[#22C55E] text-[#052E16]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, matrixSmithSpreadSpeed: v })}
          />
          <SegmentedGroup
            label="Awakening Rate"
            value={simConfig.matrixAwakeningRate ?? 'standard'}
            options={[
              { id: 'rare', label: 'Rare' },
              { id: 'standard', label: 'Standard' },
              { id: 'high', label: 'High' },
            ] as const}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, matrixAwakeningRate: v })}
          />
          <ToggleChip
            label="Zion Hardline Escapes"
            enabled={simConfig.matrixZionEscapeEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                matrixZionEscapeEnabled: simConfig.matrixZionEscapeEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Mortal Kombat: Outworld
  if (activeBiomeId === 'mortal_kombat_outworld') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F87171]">
          Outworld Tournament Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Fatality Lethality"
            value={simConfig.mkFatalityLethality ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'klassic_brutal', label: 'Klassic Brutal' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, mkFatalityLethality: v })}
          />
          <ToggleChip
            label="1v1 Tournament Duel Bias"
            enabled={simConfig.mkTournamentDuelBiasEnabled !== false}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                mkTournamentDuelBiasEnabled: simConfig.mkTournamentDuelBiasEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Shokan Champions (Goro / Shao Kahn)"
            enabled={simConfig.mkShokanChampionsEnabled !== false}
            activeClass="bg-[#DC2626] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                mkShokanChampionsEnabled: simConfig.mkShokanChampionsEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Halo: Installation 04
  if (activeBiomeId === 'halo_ring') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
          Installation 04 Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Flood Outbreak"
            value={simConfig.haloFloodIntensity ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'overrun', label: 'Overrun' },
            ] as const}
            activeClass="bg-[#84CC16] text-[#1A2E05]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, haloFloodIntensity: v })}
          />
          <ToggleChip
            label="UNSC vs. Covenant Teams"
            enabled={Boolean(simConfig.haloFactionTeamsEnabled)}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                haloFactionTeamsEnabled: !simConfig.haloFactionTeamsEnabled,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Mad Max Wasteland
  if (activeBiomeId === 'mad_max') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FB923C]">
          Wasteland Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Guzzoline Supply"
            value={simConfig.madMaxGuzzolineScarcity ?? 'standard'}
            options={[
              { id: 'abundant', label: 'Abundant' },
              { id: 'standard', label: 'Standard' },
              { id: 'dry', label: 'Bone-Dry' },
            ] as const}
            activeClass="bg-[#F97316] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, madMaxGuzzolineScarcity: v })}
          />
          <SegmentedGroup
            label="Convoy Chaos"
            value={simConfig.madMaxConvoyChaos ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'fury_road', label: 'Fury Road' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, madMaxConvoyChaos: v })}
          />
        </div>
      </div>
    );
  }

  // Willy Wonka's Chocolate Factory
  if (activeBiomeId === 'willy_wonka_factory') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F472B6]">
          Chocolate Factory Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Golden Ticket"
            value={simConfig.wonkaTicketEscapeMode ?? 'buff_only'}
            options={[
              { id: 'buff_only', label: 'Royal Buff Only' },
              { id: 'escape_victor', label: 'Escape as Victor' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonkaTicketEscapeMode: v })}
          />
          <SegmentedGroup
            label="Factory Traps"
            value={simConfig.wonkaTrapTone ?? 'whimsical'}
            options={[
              { id: 'whimsical', label: 'Whimsical' },
              { id: 'dark_lethal', label: 'Dark & Lethal' },
            ] as const}
            activeClass="bg-[#EC4899] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonkaTrapTone: v })}
          />
          {simConfig.wonkaTicketEscapeMode === 'escape_victor' && (
            <ToggleChip
              label="Require Escape to Win"
              enabled={Boolean(simConfig.requireEscapeToWin)}
              activeClass="bg-[#EF4444] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  requireEscapeToWin: !simConfig.requireEscapeToWin,
                })
              }
            />
          )}
        </div>
        {simConfig.wonkaTicketEscapeMode === 'escape_victor' &&
          Boolean(simConfig.requireEscapeToWin) && (
            <p className="text-[11px] text-[#FCA5A5] leading-snug max-w-2xl">
              Strict Escape Active: Only worthy heirs who pass Willy Wonka&apos;s Gobstopper test and soar out aboard the Great Glass Elevator are crowned Victors.
            </p>
          )}
      </div>
    );
  }

  // Wonderland
  if (activeBiomeId === 'wonderland') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C084FC]">
          Wonderland Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Drink Me / Eat Me"
            value={simConfig.wonderlandPotionChaos ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'chaotic', label: 'Chaotic' },
            ] as const}
            activeClass="bg-[#A855F7] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonderlandPotionChaos: v })}
          />
          <SegmentedGroup
            label="Queen & Jabberwocky"
            value={simConfig.wonderlandBossAggression ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'tyrant', label: 'Tyrant' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonderlandBossAggression: v })}
          />
        </div>
      </div>
    );
  }

  // Candyland
  if (activeBiomeId === 'candyland') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F472B6]">
          Candyland Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Lord Licorice & Bosses"
            value={simConfig.candylandBossAggression ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'tyrant', label: 'Tyrant' },
            ] as const}
            activeClass="bg-[#EC4899] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, candylandBossAggression: v })}
          />
        </div>
      </div>
    );
  }

  // Clockwork Archipelago
  if (activeBiomeId === 'archipelago') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
          Clockwork Arena Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Hourly Wedge Speed"
            value={simConfig.archipelagoWedgeSpeed ?? 'standard'}
            options={[
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'overload', label: 'Overload' },
            ] as const}
            activeClass="bg-[#0EA5E9] text-[#082F49]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, archipelagoWedgeSpeed: v })}
          />
        </div>
      </div>
    );
  }

  // The Capitol
  if (activeBiomeId === 'capitol_city') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Capitol Defense Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Capitol Pod Density"
            value={simConfig.capitolPodDensity ?? 'standard'}
            options={[
              { id: 'low', label: 'Low' },
              { id: 'standard', label: 'Standard' },
              { id: 'gauntlet', label: 'Gauntlet' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, capitolPodDensity: v })}
          />
        </div>
      </div>
    );
  }

  // Hyrule
  if (activeBiomeId === 'zelda_hyrule') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4ADE80]">
          Hyrule Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Triforce Spawn Rate"
            value={simConfig.hyruleTriforceSpawnRate ?? 'standard'}
            options={[
              { id: 'rare', label: 'Rare' },
              { id: 'standard', label: 'Standard' },
              { id: 'abundant', label: 'Abundant' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, hyruleTriforceSpawnRate: v })}
          />
          <ToggleChip
            label="Blood Moon Monster Respawns"
            enabled={simConfig.hyruleBloodMoonRespawnEnabled !== false}
            activeClass="bg-[#EF4444] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                hyruleBloodMoonRespawnEnabled: simConfig.hyruleBloodMoonRespawnEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // The Backrooms
  if (activeBiomeId === 'the_backrooms') {
    const escapeMode = simConfig.backroomsEscapeMode ?? 'activated';
    const reqOn = Boolean(simConfig.requireEscapeToWin);
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE047]">
          Backrooms Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Sanity Drain"
            value={simConfig.backroomsSanityRate ?? 'standard'}
            options={[
              { id: 'forgiving', label: 'Forgiving' },
              { id: 'standard', label: 'Standard' },
              { id: 'relentless', label: 'Relentless' },
            ] as const}
            activeClass="bg-[#EAB308] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsSanityRate: v })}
          />
          <SegmentedGroup
            label="Entity Density"
            value={simConfig.backroomsEntityDensity ?? 'standard'}
            options={[
              { id: 'low', label: 'Low' },
              { id: 'standard', label: 'Standard' },
              { id: 'swarm', label: 'Swarm' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEntityDensity: v })}
          />
          <SegmentedGroup
            label="Entity Cast"
            value={simConfig.backroomsEntityCast ?? 'full_cast'}
            options={[
              { id: 'full_cast', label: 'Full Cast (4)' },
              { id: 'howler_only', label: 'Howler Only' },
            ] as const}
            activeClass="bg-[#F97316] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEntityCast: v })}
          />
          <SegmentedGroup
            label="Level No-Clips"
            value={simConfig.backroomsLevelShiftRate ?? 'standard'}
            options={[
              { id: 'low', label: 'Low' },
              { id: 'standard', label: 'Standard' },
              { id: 'frequent', label: 'Frequent' },
            ] as const}
            activeClass="bg-[#A855F7] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsLevelShiftRate: v })}
          />
          <SegmentedGroup
            label="Frontrooms Exit"
            value={escapeMode}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'activated', label: 'Enabled' },
              { id: 'first_ends_game', label: '1st Ends Game' },
            ] as const}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEscapeMode: v })}
          />
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <ToggleChip
            label="Lights-Out Blackouts"
            enabled={simConfig.backroomsBlackoutsEnabled !== false}
            activeClass="bg-[#FACC15] text-[#0F172A]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                backroomsBlackoutsEnabled: !(simConfig.backroomsBlackoutsEnabled !== false),
              })
            }
          />
          <ToggleChip
            label="Sub-Level Detours (Level ! / Hub / Void)"
            enabled={simConfig.backroomsSubLevelsEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                backroomsSubLevelsEnabled: !(simConfig.backroomsSubLevelsEnabled !== false),
              })
            }
          />
          <ToggleChip
            label="Wretch & Partygoer Conversions"
            enabled={simConfig.backroomsTransformationsEnabled !== false}
            activeClass="bg-[#EC4899] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                backroomsTransformationsEnabled: !(simConfig.backroomsTransformationsEnabled !== false),
              })
            }
          />
          {escapeMode !== 'off' && (
            <ToggleChip
              label="Require Escape to Win"
              enabled={reqOn}
              activeClass="bg-[#10B981] text-[#042F2E]"
              onClick={() =>
                onChangeSimConfig({ ...simConfig, requireEscapeToWin: !reqOn })
              }
            />
          )}
        </div>
      </div>
    );
  }

  // Sinking Ocean Liner
  if (activeBiomeId === 'sinking_ocean_liner') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
          Ocean Liner Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Sinking Speed"
            value={simConfig.sinkingLinerSpeed ?? 'standard'}
            options={[
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'rapid', label: 'Rapid' },
            ] as const}
            activeClass="bg-[#0EA5E9] text-[#082F49]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, sinkingLinerSpeed: v })}
          />
          <SegmentedGroup
            label="Lifeboat Seats"
            value={simConfig.sinkingLinerLifeboatCap ?? 2}
            options={[
              { id: 1, label: '1 Seat' },
              { id: 2, label: '2 Seats' },
              { id: 4, label: '4 Seats' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            onChange={(v) => onChangeSimConfig({ ...simConfig, sinkingLinerLifeboatCap: v })}
          />
        </div>
      </div>
    );
  }

  // Shrek's Swamp
  if (activeBiomeId === 'shreks_swamp') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
          Swamp Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <ToggleChip
            label="Dragon Boss"
            enabled={simConfig.shrekDragonBossEnabled !== false}
            activeClass="bg-[#EF4444] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                shrekDragonBossEnabled: simConfig.shrekDragonBossEnabled === false,
              })
            }
          />
          <ToggleChip
            label="Fairy Godmother & Rumpelstiltskin Deals"
            enabled={simConfig.shrekFairyDealsEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                shrekFairyDealsEnabled: simConfig.shrekFairyDealsEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  // Springfield
  if (activeBiomeId === 'springfield') {
    return (
      <div className="pt-2 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE047]">
          Springfield Modifiers
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <SegmentedGroup
            label="Nuclear Meltdown"
            value={simConfig.springfieldMeltdownTimer ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'critical', label: 'Critical' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            onChange={(v) => onChangeSimConfig({ ...simConfig, springfieldMeltdownTimer: v })}
          />
          <ToggleChip
            label="Stonecutters Secret Society"
            enabled={simConfig.springfieldStonecuttersEnabled !== false}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                springfieldStonecuttersEnabled: simConfig.springfieldStonecuttersEnabled === false,
              })
            }
          />
        </div>
      </div>
    );
  }

  return null;
};
