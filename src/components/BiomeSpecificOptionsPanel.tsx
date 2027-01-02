import React from 'react';
import {
  ArenaThemeId,
  CrossBiomeEnvRuleId,
  CrossBiomeGimmickId,
  CrossBiomeThreatId,
  FnafCustomNightLevels,
  SimulationConfig,
} from '../engine/types';
import { getCrossBiomeCompatibility } from '../engine/crossBiomeVariables';

interface BiomeSpecificOptionsPanelProps {
  activeBiomeId: ArenaThemeId;
  simConfig: SimulationConfig;
  onChangeSimConfig: (next: SimulationConfig) => void;
}

export interface CrossBiomeSystemModifiersPanelProps {
  activeBiomeId: ArenaThemeId;
  isRandomBiome: boolean;
  simConfig: SimulationConfig;
  onChangeSimConfig: (next: SimulationConfig) => void;
}

const ToggleOptionCard: React.FC<{
  label: string;
  description: string;
  enabled: boolean;
  activeClass: string;
  onClick: () => void;
}> = ({ label, description, enabled, activeClass, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={enabled}
    className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer flex flex-col gap-1 ${
      enabled
        ? 'bg-[#16202C] border-[#D4AF37]/60'
        : 'bg-[#0F1419] border-[#2A3441] hover:border-[#475569]'
    }`}
  >
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-semibold text-[#F8FAFC] leading-snug">
        {label}
      </span>
      <span
        className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded shrink-0 ${
          enabled
            ? activeClass
            : 'bg-[#181F26] text-[#64748B] border border-[#2A3441]'
        }`}
      >
        {enabled ? 'ON' : 'OFF'}
      </span>
    </div>
    <span className="text-[11px] text-[#94A3B8] leading-snug">
      {description}
    </span>
  </button>
);

function SegmentedOptionCard<T extends string | number>({
  label,
  description,
  value,
  options,
  activeClass,
  onChange,
}: {
  label: string;
  description: string;
  value: T;
  options: readonly { id: T; label: string }[];
  activeClass: string;
  onChange: (next: T) => void;
}) {
  return (
    <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-2.5 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#F8FAFC]">
          {label}
        </span>
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#181F26] p-0.5 rounded-md border border-[#2A3441]">
          {options.map((opt) => (
            <button
              key={String(opt.id)}
              type="button"
              onClick={() => onChange(opt.id)}
              aria-pressed={value === opt.id}
              className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                value === opt.id ? activeClass : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-[#94A3B8] leading-snug">
        {description}
      </p>
    </div>
  );
}

const FnafCustomNightSliders: React.FC<{
  simConfig: SimulationConfig;
  onChangeSimConfig: (next: SimulationConfig) => void;
}> = ({ simConfig, onChangeSimConfig }) => {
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
    <div className="space-y-2.5">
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
      <p className="text-[11px] text-[#94A3B8] leading-snug max-w-3xl">
        Set each animatronic’s AI from 0 (completely inactive) to 20 (relentless 20-Mode nightmare). Larger tribute rosters also automatically increase how many rooms active animatronics sweep each night.
      </p>
    </div>
  );
};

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
      <div className="pt-2 space-y-2">
        <div className="grid grid-cols-1 gap-2 max-w-2xl">
          <ToggleOptionCard
            label="Require Escape to Win"
            description={
              reqOn
                ? 'Strict Escape Victory ON: as long as any non-escaped tribute remains alive inside, the Games continue until the Final Event. Any 1–2 survivors left inside afterward remain Alive on the results screen, but only escaped tributes are crowned Victors.'
                : 'Optional: enable to require escaping the arena to be crowned Victor (non-escaped survivors stay Alive without a Victor crown).'
            }
            enabled={reqOn}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({ ...simConfig, requireEscapeToWin: !reqOn })
            }
          />
        </div>
      </div>
    );
  }

  // X-Men: Xavier's Mansion
  if (activeBiomeId === 'xmen_mansion') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
          X-Men Mutant Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Xavier vs. Brotherhood Starting Teams"
            description="Pairs mutants onto opposing Xavier's School and Brotherhood factions at the start of the Games (enable All-Same-Team Auto-Win in Rules for shared faction victories)."
            enabled={Boolean(simConfig.xmenFactionTeamsEnabled)}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                xmenFactionTeamsEnabled: !simConfig.xmenFactionTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Sentinel Crisis & Master Mold"
            description="Enables giant mutant-hunting Sentinels and Master Mold siege encounters to sweep sectors and hunt high-level mutants."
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
      </div>
    );
  }

  // Batman: Gotham City
  if (activeBiomeId === 'batman_gotham') {
    const grounding = simConfig.batmanPowerGrounding ?? 'include_meta';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Gotham City Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="No-Kill Code & Arkham Capture"
            description="Vigilantes who follow the No-Kill Code subdue defeated foes and lock them inside Arkham Asylum instead of executing them—with periodic breakout risks."
            enabled={simConfig.batmanNoKillArkhamEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                batmanNoKillArkhamEnabled: simConfig.batmanNoKillArkhamEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Hidden Lazarus Pit Revivals"
            description="Allows rare clandestine revivals of fallen tributes via Ra's al Ghul's Lazarus Pit, returning them stronger but deeply unhinged."
            enabled={simConfig.batmanLazarusPitEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                batmanLazarusPitEnabled: simConfig.batmanLazarusPitEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Secret Identity Drama"
            description="Tributes maintain hidden civilian identities that rivals can uncover to spark ambushes, blackmail, rivalries, and morale shocks."
            enabled={simConfig.comicSecretIdentityEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicSecretIdentityEnabled: simConfig.comicSecretIdentityEnabled === false,
              })
            }
          />
          <SegmentedOptionCard
            label="Power Grounding"
            value={grounding}
            options={[
              { id: 'include_meta', label: 'Metahumans & Rogues' },
              { id: 'grounded_only', label: 'Grounded Gadgets Only' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            description={
              grounding === 'grounded_only'
                ? 'Restricts Gotham tributes strictly to street-level martial arts, detective prep, and Bat-gadgets—no metahuman powers.'
                : 'Allows Gotham’s full rogue gallery including Poison Ivy flora, Clayface shapeshifting, Killer Croc strength, and Mr. Freeze cryotech.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, batmanPowerGrounding: v })}
          />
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FCA5A5]">
          Comic Universe Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Hero vs. Villain Starting Teams"
            description="Automatically pairs Hero-aligned and Villain-aligned tributes onto opposing starting teams based on morality and origin."
            enabled={Boolean(simConfig.comicAlignmentTeamsEnabled)}
            activeClass="bg-[#3B82F6] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicAlignmentTeamsEnabled: !simConfig.comicAlignmentTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Secret Identity Exposure Drama"
            description="Lets rivals investigate and expose hidden civilian identities to trigger ambushes, rivalries, and major sponsor swings."
            enabled={simConfig.comicSecretIdentityEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicSecretIdentityEnabled: simConfig.comicSecretIdentityEnabled === false,
              })
            }
          />
          <div className="md:col-span-2">
            <SegmentedOptionCard
              label="Power Tier Mix"
              value={rookieMode}
              options={[
                { id: 'standard', label: 'Standard Mix' },
                { id: 'serious_only', label: 'Serious Powers Only' },
                { id: 'all_underdogs', label: 'All Street-Level Underdogs' },
              ] as const}
              activeClass="bg-[#D4AF37] text-[#0F1419]"
              description={
                rookieMode === 'serious_only'
                  ? 'Removes quirky joke or low-tier rookie abilities so every tribute draws high-stakes combat superpowers.'
                  : rookieMode === 'all_underdogs'
                  ? 'Restricts the entire roster to gritty street-level and underdog abilities for scrappier, closer clashes.'
                  : 'Full comic-book range from street-level underdogs and quirky powers up to omega-tier titans.'
              }
              onChange={(v) => onChangeSimConfig({ ...simConfig, comicRookieTierMode: v })}
            />
          </div>
        </div>
      </div>
    );
  }

  // Wizard School
  if (activeBiomeId === 'wizard_school') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
          Wizard School Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="4-House Starting Teams"
            description="Sorts tributes into four magical House teams that begin allied together under shared House banners."
            enabled={Boolean(simConfig.wizardHouseTeamsEnabled)}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                wizardHouseTeamsEnabled: !simConfig.wizardHouseTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Unforgivable Curses"
            description="Allows ruthless or desperate casters to unleash lethal forbidden curses in wand duels at steep morality and notoriety cost."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDBA74]">
          Elemental Kingdom Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <ToggleOptionCard
            label="Elemental Nation Starting Teams"
            description="Groups Fire, Water, Earth, and Air benders into four starting nation teams that fight under shared banners."
            enabled={Boolean(simConfig.elementalNationTeamsEnabled)}
            activeClass="bg-[#F97316] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                elementalNationTeamsEnabled: !simConfig.elementalNationTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Avatar Cycle"
            description="Crowns one tribute as the Avatar who masters all four elements—reincarnating into another survivor if slain outside the Avatar State."
            enabled={simConfig.elementalAvatarCycleEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                elementalAvatarCycleEnabled: simConfig.elementalAvatarCycleEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Chi-Blockers"
            description="Enables agile non-bender martial artists who can temporarily seal an opponent's elemental bending during close combat."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Kaiju Era Roster"
            value={era}
            options={[
              { id: 'all', label: 'All Eras' },
              { id: 'classic_toho', label: 'Classic Toho' },
              { id: 'monsterverse', label: 'MonsterVerse' },
            ] as const}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            description={
              era === 'classic_toho'
                ? 'Focuses roaming titans on classic Toho icons (King Ghidorah, Mothra, Rodan, Mechagodzilla, Destoroyah).'
                : era === 'monsterverse'
                ? 'Focuses roaming titans on MonsterVerse alpha titans (Kong, MUTO, Skullcrawler, Shimo, MonsterVerse Ghidorah).'
                : 'Draws roaming kaiju and rival bosses from across both Classic Toho and modern MonsterVerse eras.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, godzillaKaijuEra: v })}
          />
          <SegmentedOptionCard
            label="Godzilla Alignment"
            value={align}
            options={[
              { id: 'protector', label: 'Protector' },
              { id: 'neutral', label: 'Neutral Force' },
              { id: 'destroyer', label: 'Destroyer' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            description={
              align === 'protector'
                ? 'Prioritizes hunting rival kaiju and villainous threats while mostly sparing non-hostile tributes.'
                : align === 'destroyer'
                ? 'Relentlessly razes Tokyo sectors with Atomic Breath and actively hunts survivors alongside rival monsters.'
                : 'Acts as an indifferent force of nature—crushing anyone caught underfoot or foolish enough to provoke him.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, godzillaAlignment: v })}
          />
          <div className="md:col-span-2">
            <ToggleOptionCard
              label="Burning Meltdown Finale"
              description="Allows Godzilla to enter a critical thermonuclear Burning state late in the Games, radiating intense heatwaves and scorching Atomic pulses across sectors."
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
      </div>
    );
  }

  // Outpost 31 (The Thing)
  if (activeBiomeId === 'arctic_station') {
    const thingCount = simConfig.arcticStartingThingCount ?? 'random';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F0ABFC]">
          Outpost 31 Infection Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Starting Things"
            value={thingCount}
            options={[
              { id: 'random', label: 'Auto' },
              { id: '1', label: '1' },
              { id: '2', label: '2' },
              { id: '3', label: '3' },
            ] as const}
            activeClass="bg-[#D946EF] text-white"
            description="Sets how many hidden shapeshifting Thing imitations secretly infiltrate the roster on Day 1 (Auto scales with roster size)."
            onChange={(v) => onChangeSimConfig({ ...simConfig, arcticStartingThingCount: v })}
          />
          <ToggleOptionCard
            label="Copper-Wire Blood Tests"
            description="Allows suspicious survivors to run heated copper-wire blood tests to expose hidden Things—or clear trusted allies on the station ledger."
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
    const isDragon = activeBiomeId === 'dragon_rider_peaks';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          {isDragon ? 'Dragon Rider Modifiers' : 'Monster Tamer Modifiers'}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Starting Companion Tier"
            value={tier}
            options={[
              { id: 'hatchlings', label: 'Hatchlings / Starters' },
              { id: 'mixed', label: 'Mixed Tiers' },
              { id: 'apex', label: 'Apex / Evolved' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            description={
              tier === 'hatchlings'
                ? 'Everyone begins with base rookie starters or young hatchlings that must level up and evolve through arena battles.'
                : tier === 'apex'
                ? 'Everyone launches straight into combat with fully evolved apex monsters or adult elder dragons from Day 1.'
                : 'Balanced mix of rookie starters, mid-stage companions, and occasional powerhouse partners across the roster.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, companionStartingTier: v })}
          />
          <SegmentedOptionCard
            label="Companion Mortality"
            value={mort}
            options={[
              { id: 'bond_linked', label: 'Bond-Linked' },
              { id: 'nuzlocke', label: 'Nuzlocke' },
              { id: 'replaceable', label: 'Replaceable' },
            ] as const}
            activeClass="bg-[#F97316] text-white"
            description={
              mort === 'nuzlocke'
                ? 'Defeated monsters are permanently lost (no overnight orb revival), and a dragon rescue permanently sacrifices your dragon.'
                : mort === 'replaceable'
                ? 'Zero grief strain—fainted monsters revive with +loyalty & a bonus Capture Orb, and unmounted riders can bond a replacement wild drake.'
                : 'Default: Fainted monsters revive overnight at the cost of Bond-Link sanity strain, and loyal dragons perform one heroic rescue.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, companionMortalityMode: v })}
          />
          <div className="md:col-span-2">
            <ToggleOptionCard
              label="Legendary Encounters"
              description={
                isDragon
                  ? 'Enables the roaming Mythic Elder Dragon boss (Red Death, Bewilderbeast, or Skrill-Lord) that riders can flee, sky-raid for the Alpha Wyrm Crest, or attempt a rare Mythic Bond.'
                  : 'Enables rare wild encounters with mythic Legendary monsters that can be battled or captured with rare orbs.'
              }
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
          {isDragon && simConfig.companionLegendaryEncountersEnabled !== false && (
            <SegmentedOptionCard
              label="Mythic Elder Dragon Mode"
              value={simConfig.dragonElderBossMode ?? 'roaming_alpha'}
              options={[
                { id: 'roaming_alpha', label: 'Roaming Alpha' },
                { id: 'nest_queen_siege', label: 'Nest-Queen Siege' },
                { id: 'off', label: 'Off' },
              ] as const}
              activeClass="bg-[#DC2626] text-white"
              description={
                (simConfig.dragonElderBossMode ?? 'roaming_alpha') === 'nest_queen_siege'
                  ? 'High-aggression siege: the Mythic Elder Wyrm spawns with boosted HP and sweeps sectors aggressively, turning the skies into a boss-raid survival gauntlet.'
                  : (simConfig.dragonElderBossMode ?? 'roaming_alpha') === 'off'
                  ? 'No Mythic Elder Dragon boss patrols Dragonspire—keeping aerial battles focused purely on rival dragon-riders and Trapper airships.'
                  : 'Balanced alpha prowler: a roaming Elder Wyrm patrols the Live Arena Map; riders can deflect it with Eel Lures, slay it for the Alpha Wyrm Crest, or attempt a rare Lv.12 Mythic Bond.'
              }
              onChange={(v) => onChangeSimConfig({ ...simConfig, dragonElderBossMode: v })}
            />
          )}
          {isDragon && (
            <SegmentedOptionCard
              label="Riderless Dragon Fate"
              value={simConfig.dragonRiderlessFate ?? 'vengeful_feral'}
              options={[
                { id: 'depart', label: 'Depart Skies' },
                { id: 'vengeful_feral', label: 'Vengeful Feral' },
                { id: 'rebondable', label: 'Re-Bondable' },
              ] as const}
              activeClass="bg-[#F97316] text-white"
              description={
                (simConfig.dragonRiderlessFate ?? 'vengeful_feral') === 'depart'
                  ? 'When a dragon-rider falls in battle, their mourning dragon lets out a final roar and glides permanently away into the clouds.'
                  : (simConfig.dragonRiderlessFate ?? 'vengeful_feral') === 'rebondable'
                  ? 'Orphaned dragons linger in their sector as tameable mounts—letting unmounted or Nuzlocke-widowed riders forge a new bond.'
                  : 'Orphaned dragons stay on the Live Arena Map as Vengeful Feral hunters, tracking down their fallen rider’s killer for 2 phases!'
              }
              onChange={(v) => onChangeSimConfig({ ...simConfig, dragonRiderlessFate: v })}
            />
          )}
          {isDragon && (
            <ToggleOptionCard
              label="Dragon-Hunter Trapper Fleet"
              description="Deploys patrolling iron-clad Trapper Airships on the Live Arena Map—their weighted nets can Ground dragons, while torching a skiff drops Sky-Bolas, Scale Mail, and Trapper weapons."
              enabled={simConfig.dragonHunterFleetEnabled !== false}
              activeClass="bg-[#64748B] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  dragonHunterFleetEnabled: simConfig.dragonHunterFleetEnabled === false,
                })
              }
            />
          )}
          {isDragon && (
            <ToggleOptionCard
              label="Wing-Injury & Grounding"
              description="Cliff-Shear Downdrafts, Trapper nets, Sky-Bolas, and Dragon-Root darts can Ground a dragon for 2 phases (−2.2 combat & no aerial rescues) until mended at the Grand Hatchery Crags."
              enabled={simConfig.dragonWingInjuryEnabled !== false}
              activeClass="bg-[#E11D48] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  dragonWingInjuryEnabled: simConfig.dragonWingInjuryEnabled === false,
                })
              }
            />
          )}
          {isDragon && (
            <div className="md:col-span-2">
              <ToggleOptionCard
                label="Hatchery Eggs & Trapper Salvage"
                description="Spawns 4 Unhatched Dragon Eggs at the Grand Hatchery Crags (granting unmounted riders a new Hatchling or mounted riders a +0.8 Wingman) plus anti-dragon Trapper weapons for unmounted fighters."
                enabled={simConfig.dragonHatcheryEggsEnabled !== false}
                activeClass="bg-[#D4AF37] text-[#0F1419]"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    dragonHatcheryEggsEnabled: simConfig.dragonHatcheryEggsEnabled === false,
                  })
                }
              />
            </div>
          )}
        </div>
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
    const swarm = simConfig.xenoSwarmScaling ?? 'standard';
    const faceSpeed = simConfig.xenoFacehuggerSpeed ?? 'standard';
    const selfDestruct = simConfig.nostromoSelfDestructMode ?? 'standard';
    const packSize = simConfig.predatorPackSize ?? 'standard';
    const canRequireEscape =
      (activeBiomeId === 'orbital_station' && selfDestruct !== 'off') ||
      activeBiomeId === 'hadleys_hope' ||
      activeBiomeId === 'predator_jungle';

    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6EE7B7]">
          Alien / Predator Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasXeno && (
            <ToggleOptionCard
              label="Hidden Starting Chestburster Host"
              description="Secretly impregnates one tribute on Day 1 with a dormant Chestburster that violently erupts mid-game to spawn a fresh Xenomorph."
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
            <ToggleOptionCard
              label="Xenomorph Queen Boss"
              description="Spawns the towering Xenomorph Queen in the Hive Chamber, laying fresh Facehugger eggs and fiercely defending her brood."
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
          {hasXeno && (
            <>
              <SegmentedOptionCard
                label="Xeno Swarm Scaling"
                value={swarm}
                options={[
                  { id: 'lone_stalker', label: 'Lone Stalker' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'swarm_overrun', label: 'Swarm Overrun' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                description={
                  swarm === 'lone_stalker'
                    ? 'A single hyper-deadly apex Xenomorph hunts through the vents instead of a multiplying hive.'
                    : swarm === 'swarm_overrun'
                    ? 'Aggressive hive multiplication and relentless multi-sector Xenomorph ambushes—especially lethal on larger rosters.'
                    : 'Balanced Xenomorph threat that scales smoothly with tribute count and intensifies on Nostromo and Hadley’s Hope.'
                }
                onChange={(v) => onChangeSimConfig({ ...simConfig, xenoSwarmScaling: v })}
              />
              <SegmentedOptionCard
                label="Chestburster Speed"
                value={faceSpeed}
                options={[
                  { id: 'slow', label: 'Slow' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'fast', label: 'Fast' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                description="Controls how rapidly Facehugger-impregnated hosts incubate before erupting into new roaming Xenomorphs."
                onChange={(v) => onChangeSimConfig({ ...simConfig, xenoFacehuggerSpeed: v })}
              />
            </>
          )}
          {activeBiomeId === 'orbital_station' && (
            <SegmentedOptionCard
              label="Nostromo Self-Destruct"
              value={selfDestruct}
              options={[
                { id: 'off', label: 'Off' },
                { id: 'standard', label: 'Standard' },
                { id: 'early', label: 'Early Trigger' },
              ] as const}
              activeClass="bg-[#EF4444] text-white"
              description={
                selfDestruct === 'off'
                  ? 'Disables the shipboard self-destruct countdown and Narcissus shuttle extraction—pure last-survivor battle.'
                  : selfDestruct === 'early'
                  ? 'Triggers MU/TH/UR’s self-destruct sequence earlier in the Games, forcing a frantic race to the Narcissus shuttle.'
                  : 'Standard late-game self-destruct sequence giving clever survivors a chance to escape aboard the Narcissus.'
              }
              onChange={(v) => onChangeSimConfig({ ...simConfig, nostromoSelfDestructMode: v })}
            />
          )}
          {hasPred && (
            <>
              <SegmentedOptionCard
                label="Yautja Honor Code"
                value={honor}
                options={[
                  { id: 'strict', label: 'Strict Honor' },
                  { id: 'bad_blood', label: 'Bad Blood' },
                ] as const}
                activeClass="bg-[#F59E0B] text-[#0F172A]"
                description={
                  honor === 'bad_blood'
                    ? 'Rogue Bad Blood Predators ignore Yautja law and ruthlessly hunt unarmed, wounded, and low-threat tributes alike.'
                    : 'Honorable Yautja hunters strictly target armed or worthy combatants and spare unarmed, non-threatening prey.'
                }
                onChange={(v) => onChangeSimConfig({ ...simConfig, yautjaHonorCode: v })}
              />
              <SegmentedOptionCard
                label="Yautja Pack Size"
                value={packSize}
                options={[
                  { id: 'lone_hunter', label: 'Lone Hunter' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'clan_hunt', label: 'Clan Hunt' },
                ] as const}
                activeClass="bg-[#F59E0B] text-[#0F172A]"
                description="Scales how many cloaked Yautja Predators stalk the hunting grounds at once (and clash with Xenomorphs if both are active)."
                onChange={(v) => onChangeSimConfig({ ...simConfig, predatorPackSize: v })}
              />
            </>
          )}
          {canRequireEscape && (
            <ToggleOptionCard
              label="Require Escape to Win"
              description={`Only tributes who extract via ${
                activeBiomeId === 'orbital_station'
                  ? 'the Narcissus Escape Shuttle'
                  : activeBiomeId === 'hadleys_hope'
                  ? "Bishop's Cheyenne Dropship"
                  : 'the Val Verde Extraction Chopper'
              } are crowned Victors. Non-escaped survivors remain Alive on the standings without winning.`}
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
      </div>
    );
  }

  // Dune: Arrakis
  if (activeBiomeId === 'dune_arrakis') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Arrakis Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Lisan al-Gaib Prophecy"
            description="Allows a deeply Spice-attuned survivor to awaken as the prophesied Kwisatz Haderach, gaining prescient combat foresight and rallying followers."
            enabled={simConfig.duneProphecyEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                duneProphecyEnabled: simConfig.duneProphecyEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Shai-Hulud Sandworm Riding"
            description="Lets skilled Fremen-attuned tributes plant thumpers and mount colossal sandworms with maker hooks instead of being swallowed."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
          Wasteland Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Radiation Ghoulification"
            description="Extreme Rad exposure can mutate survivors into radiation-immune Ghouls (or drive them Feral) instead of killing them outright."
            enabled={simConfig.falloutGhoulificationEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                falloutGhoulificationEnabled: simConfig.falloutGhoulificationEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Brotherhood Power Armor Drops"
            description="Enables rare Brotherhood of Steel T-51/T-60 Power Armor caches that grant massive ballistic and radiation protection."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Middle-earth Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="The One Ring & Nazgûl"
            description="Spawns the One Ring (granting stealth invisibility and dark power while steadily corrupting its bearer) relentlessly hunted by Ringwraiths."
            enabled={simConfig.lotrOneRingEnabled !== false}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lotrOneRingEnabled: simConfig.lotrOneRingEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Fellowship Mode (Good Tributes Allied)"
            description="Automatically unites all Good-morality tributes into a starting Fellowship alliance at the beginning of the Games."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
          Giant Mycelium Modifiers
        </div>
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <ToggleOptionCard
            label="Cordyceps Spore-Husk Shamblers"
            description="Toggles roaming fungal-possessed corpses that rise from spore-infected casualties while keeping Spore Exposure, Wood-Wide Web tremor sense, and Puffball bombs active."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div className="md:col-span-2">
            <SegmentedOptionCard
              label="Curse Origin Mode"
              value={curseMode}
              options={[
                { id: 'organic', label: 'Organic Curses' },
                { id: 'patient_zero', label: 'Patient Zero (1 Vamp + 1 Wolf)' },
                { id: 'factions', label: 'Gothic Factions (Vamp / Wolf / Hunter)' },
              ] as const}
              activeClass="bg-[#DC2626] text-white"
              description={
                curseMode === 'patient_zero'
                  ? 'Secretly seeds 1 starting Vampire and 1 starting Werewolf on Day 1 to spread their curses organically through bites.'
                  : curseMode === 'factions'
                  ? 'Divides the entire roster into three rival starting teams: Vampires, Werewolves, and silver-armed Van Helsing Monster Hunters.'
                  : 'Everyone begins mortal—Vampirism and Lycanthropy spread organically through nocturnal castle ambushes and monster encounters.'
              }
              onChange={(v) => onChangeSimConfig({ ...simConfig, hauntedCastleCurseMode: v })}
            />
          </div>
          <ToggleOptionCard
            label="Classic Monster Bosses"
            description="Enables Count Dracula, Frankenstein's Monster, the Crypt Mummy, and the Invisible Man to prowl castle wings."
            enabled={simConfig.hauntedCastleBossesEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                hauntedCastleBossesEnabled: simConfig.hauntedCastleBossesEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Eternal Midnight (No Sunlight Burn)"
            description="Shrouds the castle in permanent storm-lit darkness so Vampires never suffer daylight burn and nocturnal monsters stay at full strength."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Sanity Drain Rate"
            value={sanityRate}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'relentless', label: 'Relentless Cosmic Dread' },
            ] as const}
            activeClass="bg-[#14B8A6] text-[#042F2E]"
            description="Controls how rapidly forbidden grimoires, abyssal visions, and Innsmouth fog erode tribute sanity toward madness and cult conversion."
            onChange={(v) => onChangeSimConfig({ ...simConfig, lovecraftSanityRate: v })}
          />
          <ToggleOptionCard
            label="Cultists Auto-Allied & Shared Victory"
            description="Automatically bands shattered-mind Old One Cultists onto one unified team that can claim a shared Cosmic Ascension victory."
            enabled={Boolean(simConfig.lovecraftCultAutoWinEnabled)}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lovecraftCultAutoWinEnabled: !simConfig.lovecraftCultAutoWinEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="The Innsmouth Look (3-Stage Hybridization)"
            description="Enables progressive Deep One aquatic mutations that trade sanity and humanity for amphibious strength and water-sector prowess."
            enabled={simConfig.lovecraftInnsmouthLookEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lovecraftInnsmouthLookEnabled: simConfig.lovecraftInnsmouthLookEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Cosmic Awakening & Star-Spawn"
            description="Enables the escalating R’lyeh Awakening meter that eventually summons a towering Star-Spawn colossus into the harbor."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Faustian Pacts"
            value={pactMode}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'aggressive', label: 'Aggressive' },
              { id: 'off', label: 'Off' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Controls how frequently Mephistopheles tempts desperate tributes with healing, Hellfire Might, or death-saves in exchange for Soul Debt."
            onChange={(v) => onChangeSimConfig({ ...simConfig, infernalPactMode: v })}
          />
          <SegmentedOptionCard
            label="Starting Paths"
            value={startMode}
            options={[
              { id: 'organic', label: 'Organic Temptation' },
              { id: 'seeded_paths', label: 'Demon-Bound vs. Relic Slayers' },
            ] as const}
            activeClass="bg-[#F97316] text-white"
            description="Start everyone unaligned for organic temptation, or seed opposing Demon-Touched champions against Relic-Bearing Slayers from Day 1."
            onChange={(v) => onChangeSimConfig({ ...simConfig, infernalStartMode: v })}
          />
          <ToggleOptionCard
            label="Infernal Bosses"
            description="Enables Mephistopheles, Malphas the Balrog, the Chain-Warden, and Abaddon to stalk sectors and collect overdue Soul Debts."
            enabled={simConfig.infernalBossesEnabled !== false}
            activeClass="bg-[#DC2626] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                infernalBossesEnabled: simConfig.infernalBossesEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Ninth Circle Cocytus Freeze Twist"
            description="Allows rare freezing blizzards from Hell's frozen core to flash-chill brimstone sectors and shatter fire-based buffs."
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
      </div>
    );
  }

  // ---- Giant Insect Hive ----
  if (activeBiomeId === 'giant_insect_hive') {
    const alertIntensity = simConfig.hiveAlertIntensity ?? 'standard';
    const jellyMode = simConfig.hiveRoyalJellyMode ?? 'capped';
    return (
      <div className="mt-3 pt-3 border-t border-[#EAB308]/25 space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#FACC15]">
          Giant Insect Hive Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Colony Alert Escalation"
            value={alertIntensity}
            options={[
              { id: 'calm', label: 'Calm Colony' },
              { id: 'standard', label: 'Standard' },
              { id: 'frenzy', label: 'Swarm Frenzy' },
            ] as const}
            activeClass="bg-[#EAB308] text-[#1C1917]"
            description="Controls how rapidly soldier-ant patrols escalate when tributes disturb the hive, trigger Alarm Sacs, or steal Royal Jelly."
            onChange={(v) => onChangeSimConfig({ ...simConfig, hiveAlertIntensity: v })}
          />
          <SegmentedOptionCard
            label="Royal Jelly Evolution"
            value={jellyMode}
            options={[
              { id: 'capped', label: '3-Stage Cap (+2.4)' },
              { id: 'uncapped', label: 'Uncapped Chaos' },
            ] as const}
            activeClass="bg-[#84CC16] text-[#052E16]"
            description="Choose between balanced 3-stage Royal Jelly evolution (Worker → Soldier → Royal Guard) or uncapped stacks for runaway chitin juggernauts."
            onChange={(v) => onChangeSimConfig({ ...simConfig, hiveRoyalJellyMode: v })}
          />
          <ToggleOptionCard
            label="Hive Bosses (Vespa, Arachne, Titanus & Orchid-Mantis)"
            description="Enables the 4 named apex insect bosses to patrol tunnels, ambush Royal Jelly thieves, and duel armed survivors."
            enabled={simConfig.hiveBossesEnabled !== false}
            activeClass="bg-[#EAB308] text-[#1C1917]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                hiveBossesEnabled: simConfig.hiveBossesEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Silk-Cocoon Traps & Ally Rescues"
            description="Enables sticky silk-cocoon snares in the Webbed Grove that immobilize victims until rescued by allies or cut free."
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
      </div>
    );
  }

  // ---- Freddy's After-Hours Pizzeria (Custom Night AI 0–20) ----
  if (activeBiomeId === 'fnaf_pizzeria') {
    return (
      <div className="mt-3 pt-3 border-t border-[#F59E0B]/25 space-y-3">
        <FnafCustomNightSliders
          simConfig={simConfig}
          onChangeSimConfig={onChangeSimConfig}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
          <SegmentedOptionCard
            label="Power Reserve"
            value={simConfig.fnafPowerGenerosity ?? 'standard'}
            options={[
              { id: 'tight', label: 'Tight' },
              { id: 'standard', label: 'Standard' },
              { id: 'backup_generator', label: 'Backup Gen' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            description="Controls how fast the 0–100% night security battery drains when locking blast doors and checking cameras before a 0% blackout."
            onChange={(v) => onChangeSimConfig({ ...simConfig, fnafPowerGenerosity: v })}
          />
          <SegmentedOptionCard
            label="Springlock Risk"
            value={simConfig.fnafSpringlockRisk ?? 'standard'}
            options={[
              { id: 'safe', label: 'Safe' },
              { id: 'standard', label: 'Standard' },
              { id: 'hair_trigger', label: 'Hair-Trigger' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Sets how likely vintage springlock suits are to snap shut fatally during combat impacts, sudden movement, or damp conditions."
            onChange={(v) => onChangeSimConfig({ ...simConfig, fnafSpringlockRisk: v })}
          />
          <SegmentedOptionCard
            label="Music Box Drain"
            value={simConfig.fnafMusicBoxDrainSpeed ?? 'standard'}
            options={[
              { id: 'forgiving', label: 'Forgiving' },
              { id: 'standard', label: 'Standard' },
              { id: 'relentless', label: 'Relentless' },
            ] as const}
            activeClass="bg-[#A855F7] text-white"
            description="Controls how fast the Prize Corner Music Box unwinds before The Puppet glides out past every locked security door."
            onChange={(v) => onChangeSimConfig({ ...simConfig, fnafMusicBoxDrainSpeed: v })}
          />
        </div>
      </div>
    );
  }

  // Star Wars: Tatooine
  if (activeBiomeId === 'star_wars_tatooine') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Star Wars Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <SegmentedOptionCard
            label="Dark Side Corruption"
            value={simConfig.starWarsDarkSideRate ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'high', label: 'High' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Controls how quickly ruthless kills, hatred, and Sith relics push Force-sensitive tributes toward the Dark Side."
            onChange={(v) => onChangeSimConfig({ ...simConfig, starWarsDarkSideRate: v })}
          />
          <SegmentedOptionCard
            label="Bounty Hunters"
            value={simConfig.starWarsBountyThreat ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'brutal', label: 'Brutal' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            description="Controls whether Hutt cartels and the Guild dispatch armored bounty hunters to track leading tributes across sectors."
            onChange={(v) => onChangeSimConfig({ ...simConfig, starWarsBountyThreat: v })}
          />
          <ToggleOptionCard
            label="Jedi vs. Sith Faction Teams"
            description="Automatically aligns Light Side Jedi and Dark Side Sith onto opposing starting faction teams."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
          Enterprise Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Borg Spread Speed"
            value={simConfig.starTrekBorgSpeed ?? 'standard'}
            options={[
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'rapid', label: 'Rapid' },
            ] as const}
            activeClass="bg-[#10B981] text-[#042F2E]"
            description="Controls how rapidly active Borg drones assimilate isolated crew members and adapt their shields to phaser fire."
            onChange={(v) => onChangeSimConfig({ ...simConfig, starTrekBorgSpeed: v })}
          />
          <SegmentedOptionCard
            label="Holodeck Safeties"
            value={simConfig.starTrekHolodeckSafety ?? 'glitching'}
            options={[
              { id: 'on', label: 'On (Safe)' },
              { id: 'glitching', label: 'Glitching' },
              { id: 'off', label: 'Off (Lethal)' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            description="Sets whether Holodeck simulations remain safe, glitch unpredictably into hazards, or run permanently lethal."
            onChange={(v) => onChangeSimConfig({ ...simConfig, starTrekHolodeckSafety: v })}
          />
          <ToggleOptionCard
            label="Redshirt Curse"
            description="Gives Security and Operations redshirts heightened odds of comedic first-strike ambushes and sudden away-team hazards."
            enabled={simConfig.starTrekRedshirtCurseEnabled !== false}
            activeClass="bg-[#EF4444] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                starTrekRedshirtCurseEnabled: simConfig.starTrekRedshirtCurseEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Borg Collective Auto-Win"
            description="Allows assimilated Borg drones to immediately win as a unified Collective if every surviving tribute is assimilated."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4ADE80]">
          Matrix Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <SegmentedOptionCard
            label="Agent Smith Virus"
            value={simConfig.matrixSmithSpreadSpeed ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'pandemic', label: 'Pandemic' },
            ] as const}
            activeClass="bg-[#22C55E] text-[#052E16]"
            description="Controls whether rogue Agent Smith clones stalk the simulation and how aggressively they overwrite defeated tributes."
            onChange={(v) => onChangeSimConfig({ ...simConfig, matrixSmithSpreadSpeed: v })}
          />
          <SegmentedOptionCard
            label="Awakening Rate"
            value={simConfig.matrixAwakeningRate ?? 'standard'}
            options={[
              { id: 'rare', label: 'Rare' },
              { id: 'standard', label: 'Standard' },
              { id: 'high', label: 'High' },
            ] as const}
            activeClass="bg-[#10B981] text-[#042F2E]"
            description="Adjusts how often tributes break free of the code, master Bullet-Time dodges, or awaken as The One."
            onChange={(v) => onChangeSimConfig({ ...simConfig, matrixAwakeningRate: v })}
          />
          <ToggleOptionCard
            label="Zion Hardline Escapes"
            description="Allows unplugged tributes to answer ringing hardline phones and temporarily retreat into the real-world Zion Docklands."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F87171]">
          Outworld Tournament Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <SegmentedOptionCard
            label="Fatality Lethality"
            value={simConfig.mkFatalityLethality ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'klassic_brutal', label: 'Klassic Brutal' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Raises finishing-move execution odds so decisive Outworld clashes end in brutal Fatalities instead of retreats."
            onChange={(v) => onChangeSimConfig({ ...simConfig, mkFatalityLethality: v })}
          />
          <ToggleOptionCard
            label="1v1 Tournament Duel Bias"
            description="Prioritizes dramatic one-on-one kombat duels over chaotic multi-party skirmishes across Outworld arenas."
            enabled={simConfig.mkTournamentDuelBiasEnabled !== false}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                mkTournamentDuelBiasEnabled: simConfig.mkTournamentDuelBiasEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Shokan Champions (Goro / Shao Kahn)"
            description="Enables towering four-armed Shokan sub-bosses and Emperor Shao Kahn to challenge leading tournament fighters."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
          Installation 04 Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Flood Outbreak"
            value={simConfig.haloFloodIntensity ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'overrun', label: 'Overrun' },
            ] as const}
            activeClass="bg-[#84CC16] text-[#1A2E05]"
            description="Controls whether Flood Infection Forms escape containment and how aggressively they convert fallen tributes into Combat Forms."
            onChange={(v) => onChangeSimConfig({ ...simConfig, haloFloodIntensity: v })}
          />
          <ToggleOptionCard
            label="UNSC vs. Covenant Teams"
            description="Divides the roster into opposing UNSC Spartans/Marines and Covenant Elites/Brutes starting faction teams."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FB923C]">
          Wasteland Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Guzzoline Supply"
            value={simConfig.madMaxGuzzolineScarcity ?? 'standard'}
            options={[
              { id: 'abundant', label: 'Abundant' },
              { id: 'standard', label: 'Standard' },
              { id: 'dry', label: 'Bone-Dry' },
            ] as const}
            activeClass="bg-[#F97316] text-[#0F172A]"
            description="Sets how plentiful fuel canisters are for keeping War-Rigs and Interceptors roaring across the wasteland."
            onChange={(v) => onChangeSimConfig({ ...simConfig, madMaxGuzzolineScarcity: v })}
          />
          <SegmentedOptionCard
            label="Convoy Chaos"
            value={simConfig.madMaxConvoyChaos ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'fury_road', label: 'Fury Road' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Crank up to Fury Road for relentless high-speed ramming raids, vehicle hijackings, and War Boy convoy ambushes."
            onChange={(v) => onChangeSimConfig({ ...simConfig, madMaxConvoyChaos: v })}
          />
        </div>
      </div>
    );
  }

  // Willy Wonka's Chocolate Factory
  if (activeBiomeId === 'willy_wonka_factory') {
    const ticketMode = simConfig.wonkaTicketEscapeMode ?? 'buff_only';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F472B6]">
          Chocolate Factory Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Golden Ticket Rule"
            value={ticketMode}
            options={[
              { id: 'buff_only', label: 'Royal Buff Only' },
              { id: 'escape_victor', label: 'Escape as Victor' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            description={
              ticketMode === 'escape_victor'
                ? 'Worthy Golden Ticket holders who pass the Everlasting Gobstopper test can soar out aboard the Great Glass Elevator as Victors.'
                : 'Golden Tickets grant huge sponsor favor and stat boons without ending or escaping the factory early.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonkaTicketEscapeMode: v })}
          />
          <SegmentedOptionCard
            label="Factory Trap Tone"
            value={simConfig.wonkaTrapTone ?? 'whimsical'}
            options={[
              { id: 'whimsical', label: 'Whimsical' },
              { id: 'dark_lethal', label: 'Dark & Lethal' },
            ] as const}
            activeClass="bg-[#EC4899] text-white"
            description="Keep mishaps playful and survivable—or crank up Dark & Lethal to make taffy pullers, chocolate pipes, and fizzy-lifting fans deadly."
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonkaTrapTone: v })}
          />
          {ticketMode === 'escape_victor' && (
            <div className="md:col-span-2">
              <ToggleOptionCard
                label="Require Escape to Win"
                description="Strict Escape Victory: Only worthy heirs who pass Willy Wonka's Gobstopper test and soar out aboard the Great Glass Elevator are crowned Victors."
                enabled={Boolean(simConfig.requireEscapeToWin)}
                activeClass="bg-[#EF4444] text-white"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    requireEscapeToWin: !simConfig.requireEscapeToWin,
                  })
                }
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Wonderland
  if (activeBiomeId === 'wonderland') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C084FC]">
          Wonderland Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Drink Me / Eat Me Potions"
            value={simConfig.wonderlandPotionChaos ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'chaotic', label: 'Chaotic' },
            ] as const}
            activeClass="bg-[#A855F7] text-white"
            description="Controls how often mystery size potions shrink tributes for tiny stealth or embiggen them for monstrous melee strength."
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonderlandPotionChaos: v })}
          />
          <SegmentedOptionCard
            label="Queen & Jabberwocky"
            value={simConfig.wonderlandBossAggression ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'tyrant', label: 'Tyrant' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Scales how aggressively the Queen of Hearts' Card Soldiers and the snapping Jabberwock hunt across Wonderland."
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonderlandBossAggression: v })}
          />
        </div>
      </div>
    );
  }

  // Candyland
  if (activeBiomeId === 'candyland') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F472B6]">
          Candyland Modifiers
        </div>
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <SegmentedOptionCard
            label="Lord Licorice & Bosses"
            value={simConfig.candylandBossAggression ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'tyrant', label: 'Tyrant' },
            ] as const}
            activeClass="bg-[#EC4899] text-white"
            description="Scales how frequently Lord Licorice springs sticky licorice ambushes and how actively Candyland’s monarchs intervene."
            onChange={(v) => onChangeSimConfig({ ...simConfig, candylandBossAggression: v })}
          />
        </div>
      </div>
    );
  }

  // Clockwork Archipelago
  if (activeBiomeId === 'archipelago') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
          Clockwork Arena Modifiers
        </div>
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <SegmentedOptionCard
            label="Hourly Wedge Speed"
            value={simConfig.archipelagoWedgeSpeed ?? 'standard'}
            options={[
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'overload', label: 'Overload' },
            ] as const}
            activeClass="bg-[#0EA5E9] text-[#082F49]"
            description="Controls how rapidly the 12-hour Clockwork arena cycles through lethal wedge disasters (blood rain, jabberjays, acid fog, and lightning)."
            onChange={(v) => onChangeSimConfig({ ...simConfig, archipelagoWedgeSpeed: v })}
          />
        </div>
      </div>
    );
  }

  // The Capitol
  if (activeBiomeId === 'capitol_city') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
          Capitol Defense Modifiers
        </div>
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <SegmentedOptionCard
            label="Capitol Pod Density"
            value={simConfig.capitolPodDensity ?? 'standard'}
            options={[
              { id: 'low', label: 'Low' },
              { id: 'standard', label: 'Standard' },
              { id: 'gauntlet', label: 'Gauntlet' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Sets how densely concealed Gamemaker street pods (black-tar floods, laser grids, and meat-grinders) are mined across Capitol blocks."
            onChange={(v) => onChangeSimConfig({ ...simConfig, capitolPodDensity: v })}
          />
        </div>
      </div>
    );
  }

  // Hyrule
  if (activeBiomeId === 'zelda_hyrule') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4ADE80]">
          Hyrule Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Triforce Spawn Rate"
            value={simConfig.hyruleTriforceSpawnRate ?? 'standard'}
            options={[
              { id: 'rare', label: 'Rare' },
              { id: 'standard', label: 'Standard' },
              { id: 'abundant', label: 'Abundant' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            description="Adjusts how frequently golden Triforce fragments and legendary Hylian relics surface during exploration and shrine trials."
            onChange={(v) => onChangeSimConfig({ ...simConfig, hyruleTriforceSpawnRate: v })}
          />
          <ToggleOptionCard
            label="Blood Moon Monster Respawns"
            description="Whenever a crimson Blood Moon rises, slain Lynels, Bokoblins, and Guardians resurrect across Hyrule to hunt survivors again."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Sanity Drain"
            value={simConfig.backroomsSanityRate ?? 'standard'}
            options={[
              { id: 'forgiving', label: 'Forgiving' },
              { id: 'standard', label: 'Standard' },
              { id: 'relentless', label: 'Relentless' },
            ] as const}
            activeClass="bg-[#EAB308] text-[#0F172A]"
            description="Controls how fast buzzing fluorescent lights, damp carpet monotony, and isolation erode tribute sanity toward Wretch madness."
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsSanityRate: v })}
          />
          <SegmentedOptionCard
            label="Entity Density"
            value={simConfig.backroomsEntityDensity ?? 'standard'}
            options={[
              { id: 'low', label: 'Low' },
              { id: 'standard', label: 'Standard' },
              { id: 'swarm', label: 'Swarm' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Scales how frequently roaming Backrooms entities patrol corridors and ambush isolated wanderers."
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEntityDensity: v })}
          />
          <SegmentedOptionCard
            label="Entity Cast"
            value={simConfig.backroomsEntityCast ?? 'full_cast'}
            options={[
              { id: 'full_cast', label: 'Full Cast (4)' },
              { id: 'howler_only', label: 'Howler Only' },
            ] as const}
            activeClass="bg-[#F97316] text-white"
            description="Feature all 4 iconic entities (Howlers, Smilers, Skin-Stealers, Partygoers) or restrict encounters strictly to classic Level 0 Howlers."
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEntityCast: v })}
          />
          <SegmentedOptionCard
            label="Level No-Clips"
            value={simConfig.backroomsLevelShiftRate ?? 'standard'}
            options={[
              { id: 'low', label: 'Low' },
              { id: 'standard', label: 'Standard' },
              { id: 'frequent', label: 'Frequent' },
            ] as const}
            activeClass="bg-[#A855F7] text-white"
            description="Controls how often unstable walls and floors randomly no-clip tributes between Level 0, Level 1, the Poolrooms, and Level Fun."
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsLevelShiftRate: v })}
          />
          <SegmentedOptionCard
            label="Frontrooms Exit"
            value={escapeMode}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'activated', label: 'Enabled' },
              { id: 'first_ends_game', label: '1st Ends Game' },
            ] as const}
            activeClass="bg-[#10B981] text-[#042F2E]"
            description={
              escapeMode === 'off'
                ? 'Seals all exits back to reality—no Frontrooms escapes occur.'
                : escapeMode === 'first_ends_game'
                ? 'The first tribute (or intact group with them) to unlock a Frontrooms Exit immediately wins and ends the Games!'
                : 'Clever survivors who locate a Frontrooms Exit escape as Victors while everyone else keeps fighting inside.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEscapeMode: v })}
          />
          <ToggleOptionCard
            label="Lights-Out Blackouts"
            description="Periodically cuts fluorescent power across sectors, blinding unprepared wanderers and empowering Smilers in pitch darkness."
            enabled={simConfig.backroomsBlackoutsEnabled !== false}
            activeClass="bg-[#FACC15] text-[#0F172A]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                backroomsBlackoutsEnabled: !(simConfig.backroomsBlackoutsEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Sub-Level Detours (Level ! / Hub / Void)"
            description="Allows rare unpredictable no-clip detours into perilous Level ! (Run for Your Life), the safe Hub, or the Void."
            enabled={simConfig.backroomsSubLevelsEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                backroomsSubLevelsEnabled: !(simConfig.backroomsSubLevelsEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Wretch & Partygoer Conversions"
            description="Allows zero-sanity survivors to mutate into rabid Wretches and Partygoer victims to be converted into new Partygoers."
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
            <div className="md:col-span-2">
              <ToggleOptionCard
                label="Require Escape to Win"
                description="Strict Escape Victory: Only tributes who escape back to the Frontrooms are crowned Victors; anyone left inside stays Alive without winning."
                enabled={reqOn}
                activeClass="bg-[#10B981] text-[#042F2E]"
                onClick={() =>
                  onChangeSimConfig({ ...simConfig, requireEscapeToWin: !reqOn })
                }
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Inside a Living Leviathan
  if (activeBiomeId === 'living_leviathan') {
    const escapeMode = simConfig.leviathanEscapeMode ?? 'activated';
    const reqOn = Boolean(simConfig.requireEscapeToWin);
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FB7185]">
          Living Leviathan Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Immune Sensitivity"
            value={simConfig.leviathanImmuneSensitivity ?? 'standard'}
            options={[
              { id: 'calm', label: 'Calm' },
              { id: 'standard', label: 'Standard' },
              { id: 'hyperactive', label: 'Hyperactive' },
            ] as const}
            activeClass="bg-[#E11D48] text-white"
            description="Controls how fast combat, kills, and explosions spike Immune Alert and how aggressively the Macrophage Swarm hunts marked fighters."
            onChange={(v) => onChangeSimConfig({ ...simConfig, leviathanImmuneSensitivity: v })}
          />
          <SegmentedOptionCard
            label="Leviathan Body Cycle"
            value={simConfig.leviathanBodyCycleMode ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'turbulent', label: 'Turbulent Dives' },
            ] as const}
            activeClass="bg-[#F97316] text-white"
            description="Standard balances Cruising with dives and breaches; Turbulent Dives triggers frequent Deep-Sea Dives, Surface Breaches, and Peristalsis shoves."
            onChange={(v) => onChangeSimConfig({ ...simConfig, leviathanBodyCycleMode: v })}
          />
          <SegmentedOptionCard
            label="Gastric Acid Tide"
            value={simConfig.leviathanAcidTideMode ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'rising_surge', label: 'Rising Surge' },
            ] as const}
            activeClass="bg-[#84CC16] text-[#052E16]"
            description="Controls how rapidly digestive acid swells in the Gastric Acid Abyss and corrodes unprotected tributes without Alkaline Cloaks or Rafts."
            onChange={(v) => onChangeSimConfig({ ...simConfig, leviathanAcidTideMode: v })}
          />
          <SegmentedOptionCard
            label="Blowhole Ejection Escape"
            value={escapeMode}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'activated', label: 'Enabled' },
              { id: 'first_ends_game', label: '1st Ends Game' },
            ] as const}
            activeClass="bg-[#10B981] text-[#042F2E]"
            description={
              escapeMode === 'off'
                ? 'Seals the blowhole—no Titanic Gag Reflex escapes occur.'
                : escapeMode === 'first_ends_game'
                ? 'The first tribute (and teammates with them) to trigger a Titanic Cough rockets into the open ocean and immediately wins the Games!'
                : 'Sabotaging nerves or detonating Black-Powder Kegs triggers a Blowhole Ejection so escaped survivors win while combat continues inside.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, leviathanEscapeMode: v })}
          />
          <ToggleOptionCard
            label="Parasite Bosses (Tapeworm & Lampreys)"
            description="Spawns the roaming Abyssal Tapeworm mini-boss (drops Tier-4 Ivory Carapace or Bone Glaive if slain) and blood-draining Lamprey Broods."
            enabled={simConfig.leviathanParasiteBossesEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                leviathanParasiteBossesEnabled: !(simConfig.leviathanParasiteBossesEnabled !== false),
              })
            }
          />
          {escapeMode !== 'off' && (
            <ToggleOptionCard
              label="Require Escape to Win"
              description="Strict Escape Victory: Only survivors who eject out the blowhole into the open ocean are crowned Victors; anyone left inside stays Alive without winning."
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

  // Kingdom of Camelot
  if (activeBiomeId === 'camelot') {
    const grailMode = simConfig.camelotGrailMode ?? 'relic_boon';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#EAB308]">
          Kingdom of Camelot Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Chivalry & Honor Code"
            description="Tracks each tribute's Honor rank (Squire → Knight of the Round Table vs. Oathbreaker) based on oaths, ally care, trials, betrayals, and dark bargains."
            enabled={simConfig.camelotChivalryEnabled !== false}
            activeClass="bg-[#EAB308] text-[#0A0F1F]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                camelotChivalryEnabled: !(simConfig.camelotChivalryEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Excalibur & Sword in the Stone"
            description="Places the unique Sword in the Stone in the Round Table Courtyard (and Lady of the Lake Scabbard ward at Avalon)—strictly one wielder at a time."
            enabled={simConfig.camelotExcaliburEnabled !== false}
            activeClass="bg-[#2563EB] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                camelotExcaliburEnabled: !(simConfig.camelotExcaliburEnabled !== false),
              })
            }
          />
          <SegmentedOptionCard
            label="Quest for the Holy Grail"
            value={grailMode}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'relic_boon', label: 'Relic Boon' },
              { id: 'ascension_win', label: 'Ascension Win' },
            ] as const}
            activeClass="bg-[#D97706] text-white"
            description={
              grailMode === 'off'
                ? 'Disables the multi-step Holy Grail trail across Enchanted Sherwood and the Lake of Avalon.'
                : grailMode === 'ascension_win'
                ? 'Honorable seekers who follow 2 Merlin Raven clues and claim the Holy Grail trigger an immediate Grail Ascension Victory!'
                : 'Honorable seekers who uncover the Holy Grail receive a full cure of wounds/sickness/insanity, +1.0 combat, and a miraculous once-per-game death-save.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, camelotGrailMode: v })}
          />
          <ToggleOptionCard
            label="Green Knight & Questing Beast"
            description="Spawns The Green Knight (issuing his Beheading Game for the Green Girdle death-save) and the roaming Great Questing Beast quarry on the Live Arena Map."
            enabled={simConfig.camelotRoamingBossesEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                camelotRoamingBossesEnabled: !(simConfig.camelotRoamingBossesEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Morgana's Sorcery & Black Knight"
            description="Enables Morgana le Fay's Dark Bargains & Nightshade Hexes (branding Oathbreakers & granting Mordred's Cursed Flail) plus Mordred's roaming Black Knight."
            enabled={simConfig.camelotMorganaSorceryEnabled !== false}
            activeClass="bg-[#9333EA] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                camelotMorganaSorceryEnabled: !(simConfig.camelotMorganaSorceryEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Grand Tournament Jousts"
            description="Holds daytime chivalric Jousting Duels on the Grand Jousting Lists awarding Royal Warhorses, Round-Table Full Plate, Jousting Lances, and Royal Gold."
            enabled={simConfig.camelotJoustsEnabled !== false}
            activeClass="bg-[#0284C7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                camelotJoustsEnabled: !(simConfig.camelotJoustsEnabled !== false),
              })
            }
          />
        </div>
      </div>
    );
  }

  // Ancient Egypt & Valley of Kings
  if (activeBiomeId === 'ancient_egypt') {
    const regaliaMode = simConfig.egyptPharaohRegaliaMode ?? 'relic_boon';
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
          Ancient Egypt &amp; Valley of Kings Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Tomb Raiding & Pharaoh's Curse"
            description="Lets tributes plunder gilded tombs for Bronze-Age weapons, Anubis Obsidian Plate, and Royal Regalia at the risk of the escalating Pharaoh's Curse (warded by crafted Ankh Sun-Mantles or cleansed in the Sacred Nile Reed-Delta)."
            enabled={simConfig.egyptTombCurseEnabled !== false}
            activeClass="bg-[#D97706] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                egyptTombCurseEnabled: !(simConfig.egyptTombCurseEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Egyptian Pantheon Blessings"
            description="Enables divine shrines granting patronage from Ra (daytime power & heat ward), Anubis (night prowess & curse ward), Isis (one-time Ankh of Rebirth save), or Set (storm & Blood Moon fury)."
            enabled={simConfig.egyptPantheonEnabled !== false}
            activeClass="bg-[#EAB308] text-[#0A0F1F]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                egyptPantheonEnabled: !(simConfig.egyptPantheonEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Great Sphinx & Awakened Mummy-Lord"
            description="Spawns the Great Sphinx's Riddle challenge, repairable Pharaoh War-Chariots in the Valley of Dunes, and the roaming Awakened Pharaoh Mummy-Lord guarding the one-of-a-kind Solar Crook & Flail of Ra."
            enabled={simConfig.egyptSphinxAndMummyEnabled !== false}
            activeClass="bg-[#B45309] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                egyptSphinxAndMummyEnabled: !(simConfig.egyptSphinxAndMummyEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Weighing of the Heart & Ammit"
            description="Triggers Anubis's nocturnal Weighing of the Heart against Ma'at's Feather—rewarding righteous survivors with Ma'at's Favor while unleashing Ammit the Devourer to stalk ruthless Heavy-Hearted raiders."
            enabled={simConfig.egyptWeighingHeartEnabled !== false}
            activeClass="bg-[#9333EA] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                egyptWeighingHeartEnabled: !(simConfig.egyptWeighingHeartEnabled !== false),
              })
            }
          />
          <ToggleOptionCard
            label="Nile Inundation & Season of Plagues"
            description="Cycles the arena between Akhet (Nile floodwaters restoring oasis/delta rations), Peret (Solar Zenith heat empowering Ra's chosen), and Shemu (Season of Plagues with locusts, red silt, and Set's dust-storms)."
            enabled={simConfig.egyptNileCycleEnabled !== false}
            activeClass="bg-[#0284C7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                egyptNileCycleEnabled: !(simConfig.egyptNileCycleEnabled !== false),
              })
            }
          />
          <SegmentedOptionCard
            label="Pharaoh's Regalia & Ascension"
            value={regaliaMode}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'relic_boon', label: 'Relic Boon' },
              { id: 'ascension_win', label: 'Ascension Win' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0A0F1F]"
            description={
              regaliaMode === 'off'
                ? 'Disables Royal Regalia collection and Living Pharaoh Ascension.'
                : regaliaMode === 'ascension_win'
                ? 'A purified, Ma’at-worthy tribute who gathers 3 Royal Regalia (from tombs, Sphinx riddles, or slaying the Mummy-Lord) and reaches the Step-Pyramid Plaza on Day 5+ ascends as Living Pharaoh to win immediately!'
                : 'Collecting Royal Regalia crowns the bearer with the Solar Crook & Flail of Ra (+1.6 combat, Curse immunity) without ending the match early.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, egyptPharaohRegaliaMode: v })}
          />
        </div>
      </div>
    );
  }

  // Sinking Ocean Liner
  if (activeBiomeId === 'sinking_ocean_liner') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
          Ocean Liner Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Sinking Speed"
            value={simConfig.sinkingLinerSpeed ?? 'standard'}
            options={[
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'rapid', label: 'Rapid' },
            ] as const}
            activeClass="bg-[#0EA5E9] text-[#082F49]"
            description="Controls how rapidly freezing Atlantic floodwaters submerge lower decks and drive survivors upward toward the Boat Deck."
            onChange={(v) => onChangeSimConfig({ ...simConfig, sinkingLinerSpeed: v })}
          />
          <SegmentedOptionCard
            label="Lifeboat Seats"
            value={simConfig.sinkingLinerLifeboatCap ?? 2}
            options={[
              { id: 1, label: '1 Seat' },
              { id: 2, label: '2 Seats' },
              { id: 4, label: '4 Seats' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            description="Sets how many survivors can claim seats aboard each lowering lifeboat during final evacuation sequences."
            onChange={(v) => onChangeSimConfig({ ...simConfig, sinkingLinerLifeboatCap: v })}
          />
        </div>
      </div>
    );
  }

  // Shrek's Swamp
  if (activeBiomeId === 'shreks_swamp') {
    return (
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
          Swamp Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Dragon Boss"
            description="Enables the fire-breathing Castle Dragon to swoop across Dragon's Keep and clash with armed tributes or rival threats."
            enabled={simConfig.shrekDragonBossEnabled !== false}
            activeClass="bg-[#EF4444] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                shrekDragonBossEnabled: simConfig.shrekDragonBossEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Fairy Godmother & Rumpelstiltskin Deals"
            description="Allows desperate tributes to strike risky fairytale potion bargains or magical fine-print contracts with steep catches."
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
      <div className="pt-2 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE047]">
          Springfield Modifiers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Nuclear Meltdown Timer"
            value={simConfig.springfieldMeltdownTimer ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'critical', label: 'Critical' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Controls whether Sector 7G’s nuclear core builds toward a citywide radiation meltdown—and how quickly the timer escalates."
            onChange={(v) => onChangeSimConfig({ ...simConfig, springfieldMeltdownTimer: v })}
          />
          <ToggleOptionCard
            label="Stonecutters Secret Society"
            description="Allows tributes to be inducted into the secret Stonecutters lodge for hidden shortcuts, favors, and sponsor perks."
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

// ============================================================================
// DYNAMIC CROSS-BIOME SYSTEM MODIFIERS PANEL
// Automatically surfaces the biome-specific modifiers for any enabled
// cross-biome gimmick, world threat/boss, or environmental rule!
// ============================================================================

export const CrossBiomeSystemModifiersPanel: React.FC<CrossBiomeSystemModifiersPanelProps> = ({
  activeBiomeId,
  isRandomBiome,
  simConfig,
  onChangeSimConfig,
}) => {
  const activeGimmicks = (simConfig.crossBiomeGimmicks ?? []).filter((g) =>
    isRandomBiome ? true : getCrossBiomeCompatibility(activeBiomeId, 'gimmick', g).compatible
  );
  const activeThreats = (simConfig.crossBiomeThreats ?? []).filter((t) =>
    isRandomBiome ? true : getCrossBiomeCompatibility(activeBiomeId, 'threat', t).compatible
  );
  const activeEnvRules = (simConfig.crossBiomeEnvRules ?? []).filter((r) =>
    isRandomBiome ? true : getCrossBiomeCompatibility(activeBiomeId, 'env_rule', r).compatible
  );

  const hasG = (id: CrossBiomeGimmickId) => activeGimmicks.includes(id);
  const hasT = (id: CrossBiomeThreatId) => activeThreats.includes(id);
  const hasE = (id: CrossBiomeEnvRuleId) => activeEnvRules.includes(id);
  const notNative = (biomeId: ArenaThemeId) => isRandomBiome || activeBiomeId !== biomeId;

  const sections: Array<{
    key: string;
    title: string;
    accentHex: string;
    badge: string;
    content: React.ReactNode;
  }> = [];

  // 1. Star Wars Force Sensitivity
  if (hasG('star_wars_force') && notNative('star_wars_tatooine')) {
    const startForce = simConfig.starWarsStartingForceMode ?? 'none';
    sections.push({
      key: 'star_wars_force',
      title: 'Star Wars Force Modifiers',
      accentHex: '#38BDF8',
      badge: 'Force Sensitivity',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Starting Force Users"
            value={startForce}
            options={[
              { id: 'none', label: 'Deed-Driven' },
              { id: 'some', label: 'Some (~30%)' },
              { id: 'all', label: 'All Force Users' },
            ] as const}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            description={
              startForce === 'all'
                ? 'Every Force-eligible tribute starts awakened as Light Side Jedi or Dark Side Sith (with rare Dark Jedi possible).'
                : startForce === 'some'
                ? 'Roughly 30% start already awakened as Jedi or Sith, while others awaken through arena deeds.'
                : 'Tributes awaken dynamically as Jedi, Sith, or rare Dark Jedi based on their good and dark deeds.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, starWarsStartingForceMode: v })}
          />
          <SegmentedOptionCard
            label="Dark Side Corruption"
            value={simConfig.starWarsDarkSideRate ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'high', label: 'High' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Controls how rapidly ruthless kills, hatred, and Dark Side temptation corrupt Force users toward the Sith."
            onChange={(v) => onChangeSimConfig({ ...simConfig, starWarsDarkSideRate: v })}
          />
          <SegmentedOptionCard
            label="Bounty Hunters"
            value={simConfig.starWarsBountyThreat ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'brutal', label: 'Brutal' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            description="Controls whether Guild bounty hunters track high-profile Force users and leaders across the arena."
            onChange={(v) => onChangeSimConfig({ ...simConfig, starWarsBountyThreat: v })}
          />
          <ToggleOptionCard
            label="Jedi vs. Sith Faction Teams"
            description="Automatically pairs Light Side Jedi and Dark Side Sith onto opposing starting faction teams."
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
      ),
    });
  }

  // 2. Green Lantern Rings
  if (hasG('lantern_rings') && notNative('green_lantern_oa')) {
    sections.push({
      key: 'lantern_rings',
      title: 'Lantern Power Ring Modifiers',
      accentHex: '#10B981',
      badge: 'Lantern Corps',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Same-Corps Starting Teams"
            description="Automatically pairs ringbearers of the same Emotional Spectrum Corps onto unified starting teams."
            enabled={Boolean(simConfig.greenLanternCorpsTeamsEnabled)}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                greenLanternCorpsTeamsEnabled: !simConfig.greenLanternCorpsTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Equal 7-Corps Odds & Wide Power Spread"
            description="Gives all 7 starting Lantern Corps equal baseline odds (trait-steered) across the same wide Lv 1–9 power margin instead of canon rarity floors."
            enabled={Boolean(simConfig.greenLanternEqualCorpsOddsEnabled)}
            activeClass="bg-[#8B5CF6] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                greenLanternEqualCorpsOddsEnabled: !simConfig.greenLanternEqualCorpsOddsEnabled,
              })
            }
          />
        </div>
      ),
    });
  }

  // 3. X-Men Mutants
  if (hasG('xmen_mutants') && notNative('xmen_mansion')) {
    sections.push({
      key: 'xmen_mutants',
      title: 'X-Men Mutant Modifiers',
      accentHex: '#F59E0B',
      badge: 'X-Gene',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Xavier vs. Brotherhood Starting Teams"
            description="Pairs mutant tributes onto opposing Xavier's School and Brotherhood factions at the start of the Games."
            enabled={Boolean(simConfig.xmenFactionTeamsEnabled)}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                xmenFactionTeamsEnabled: !simConfig.xmenFactionTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Sentinel Crisis & Master Mold"
            description="Enables mutant-hunting Sentinels and Master Mold siege encounters to target X-Gene tributes."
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
      ),
    });
  }

  // 4. Gotham Vigilante & Tech
  if (hasG('batman_tech') && notNative('batman_gotham')) {
    const grounding = simConfig.batmanPowerGrounding ?? 'include_meta';
    sections.push({
      key: 'batman_tech',
      title: 'Gotham Vigilante Modifiers',
      accentHex: '#94A3B8',
      badge: 'Gotham Tech',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="No-Kill Code & Arkham Capture"
            description="Vigilantes with a No-Kill Code subdue defeated foes and lock them away instead of executing them."
            enabled={simConfig.batmanNoKillArkhamEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                batmanNoKillArkhamEnabled: simConfig.batmanNoKillArkhamEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Hidden Lazarus Pit Revivals"
            description="Allows rare Lazarus Pit revivals of fallen tributes, returning them stronger but deeply unhinged."
            enabled={simConfig.batmanLazarusPitEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                batmanLazarusPitEnabled: simConfig.batmanLazarusPitEnabled === false,
              })
            }
          />
          <SegmentedOptionCard
            label="Power Grounding"
            value={grounding}
            options={[
              { id: 'include_meta', label: 'Metahumans & Rogues' },
              { id: 'grounded_only', label: 'Grounded Gadgets Only' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            description="Include Gotham metahuman rogue powers or keep Gotham tributes strictly to martial arts, detective prep, and Bat-gadgets."
            onChange={(v) => onChangeSimConfig({ ...simConfig, batmanPowerGrounding: v })}
          />
          <ToggleOptionCard
            label="Secret Identity Drama"
            description="Lets rivals investigate and expose hidden civilian identities to trigger ambushes and morale swings."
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
      ),
    });
  }

  // 5. Comic Superpowers (Marvel / DC / Spider-Verse)
  const hasComicGimmick = hasG('marvel_powers') || hasG('dc_powers') || hasG('spider_verse');
  const isNativeComic =
    !isRandomBiome &&
    (activeBiomeId === 'marvel_universe' ||
      activeBiomeId === 'dc_universe' ||
      activeBiomeId === 'spiderman_nyc');
  if (hasComicGimmick && !isNativeComic) {
    const rookieMode = simConfig.comicRookieTierMode ?? 'standard';
    sections.push({
      key: 'comic_powers',
      title: 'Comic Universe Power Modifiers',
      accentHex: '#EF4444',
      badge: 'Superpowers',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="Hero vs. Villain Starting Teams"
            description="Automatically pairs Hero-aligned and Villain-aligned superpowered tributes onto opposing starting teams."
            enabled={Boolean(simConfig.comicAlignmentTeamsEnabled)}
            activeClass="bg-[#3B82F6] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicAlignmentTeamsEnabled: !simConfig.comicAlignmentTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Secret Identity Exposure Drama"
            description="Lets rivals uncover hidden civilian identities to spark ambushes, rivalries, and sponsor swings."
            enabled={simConfig.comicSecretIdentityEnabled !== false}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                comicSecretIdentityEnabled: simConfig.comicSecretIdentityEnabled === false,
              })
            }
          />
          <div className="md:col-span-2">
            <SegmentedOptionCard
              label="Power Tier Mix"
              value={rookieMode}
              options={[
                { id: 'standard', label: 'Standard Mix' },
                { id: 'serious_only', label: 'Serious Powers Only' },
                { id: 'all_underdogs', label: 'All Street-Level Underdogs' },
              ] as const}
              activeClass="bg-[#D4AF37] text-[#0F1419]"
              description="Choose the full comic power spectrum, cut joke/low-tier powers for high-stakes clashes, or limit everyone to gritty street-level underdog powers."
              onChange={(v) => onChangeSimConfig({ ...simConfig, comicRookieTierMode: v })}
            />
          </div>
        </div>
      ),
    });
  }

  // 6. Wizard School Spellcasting
  if (hasG('wizard_spells') && notNative('wizard_school')) {
    sections.push({
      key: 'wizard_spells',
      title: 'Wizard School Modifiers',
      accentHex: '#8B5CF6',
      badge: 'Spellcasting',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ToggleOptionCard
            label="4-House Starting Teams"
            description="Sorts wizard tributes into four magical House teams that begin allied together."
            enabled={Boolean(simConfig.wizardHouseTeamsEnabled)}
            activeClass="bg-[#A855F7] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                wizardHouseTeamsEnabled: !simConfig.wizardHouseTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Unforgivable Curses"
            description="Allows dark-aligned casters to unleash lethal forbidden curses in wand duels at steep morality cost."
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
      ),
    });
  }

  // 7. Elemental Bending Arts
  if (hasG('elemental_bending') && notNative('elemental_kingdom')) {
    sections.push({
      key: 'elemental_bending',
      title: 'Elemental Bending Modifiers',
      accentHex: '#06B6D4',
      badge: 'Bending Arts',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <ToggleOptionCard
            label="Elemental Nation Starting Teams"
            description="Groups Fire, Water, Earth, and Air benders onto four starting nation teams."
            enabled={Boolean(simConfig.elementalNationTeamsEnabled)}
            activeClass="bg-[#F97316] text-white"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                elementalNationTeamsEnabled: !simConfig.elementalNationTeamsEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="Avatar Cycle"
            description="Crowns one tribute as the Avatar mastering all four elements—reincarnating into another survivor if slain outside the Avatar State."
            enabled={simConfig.elementalAvatarCycleEnabled !== false}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                elementalAvatarCycleEnabled: simConfig.elementalAvatarCycleEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Chi-Blockers"
            description="Enables agile non-benders who can temporarily seal an opponent's bending in close combat."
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
      ),
    });
  }

  // 8. Monster Tamer & Dragon Rider Companions
  const hasCompanionGimmick = hasG('monster_tamer') || hasG('dragon_rider');
  const isNativeCompanion =
    !isRandomBiome &&
    (activeBiomeId === 'monster_tamer' || activeBiomeId === 'dragon_rider_peaks');
  if (hasCompanionGimmick && !isNativeCompanion) {
    const tier = simConfig.companionStartingTier ?? 'mixed';
    const mort = simConfig.companionMortalityMode ?? 'bond_linked';
    sections.push({
      key: 'companions',
      title: 'Monster Tamer & Dragon Rider Modifiers',
      accentHex: '#A855F7',
      badge: 'Companions',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Starting Companion Tier"
            value={tier}
            options={[
              { id: 'hatchlings', label: 'Hatchlings / Starters' },
              { id: 'mixed', label: 'Mixed Tiers' },
              { id: 'apex', label: 'Apex / Evolved' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            description="Choose whether bonded monsters and dragons begin as rookies/hatchlings, a mixed pool, or fully evolved apex titans."
            onChange={(v) => onChangeSimConfig({ ...simConfig, companionStartingTier: v })}
          />
          <SegmentedOptionCard
            label="Companion Mortality"
            value={mort}
            options={[
              { id: 'bond_linked', label: 'Bond-Linked' },
              { id: 'nuzlocke', label: 'Nuzlocke' },
              { id: 'replaceable', label: 'Replaceable' },
            ] as const}
            activeClass="bg-[#F97316] text-white"
            description={
              mort === 'nuzlocke'
                ? 'Defeated monsters are permanently lost, and a dragon rescue permanently sacrifices your dragon.'
                : mort === 'replaceable'
                ? 'Zero grief strain—fainted monsters revive with +loyalty & a bonus Capture Orb, and riders can bond replacement drakes.'
                : 'Default: Fainted monsters revive overnight with Bond-Link sanity strain, and loyal dragons perform one heroic rescue.'
            }
            onChange={(v) => onChangeSimConfig({ ...simConfig, companionMortalityMode: v })}
          />
          <div className="md:col-span-2">
            <ToggleOptionCard
              label="Legendary Encounters"
              description="Enables rare wild encounters with mythic Legendary monsters or ancient elder dragons across the arena."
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
        </div>
      ),
    });
  }

  // 9. Mortal Kombat Konjurings
  if (hasG('mortal_kombat') && notNative('mortal_kombat_outworld')) {
    sections.push({
      key: 'mortal_kombat',
      title: 'Mortal Kombat Modifiers',
      accentHex: '#F97316',
      badge: 'Kombatant',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <SegmentedOptionCard
            label="Fatality Lethality"
            value={simConfig.mkFatalityLethality ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'klassic_brutal', label: 'Klassic Brutal' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Raises finishing-move execution odds so decisive kombat duels end in brutal Fatalities."
            onChange={(v) => onChangeSimConfig({ ...simConfig, mkFatalityLethality: v })}
          />
          <ToggleOptionCard
            label="1v1 Tournament Duel Bias"
            description="Prioritizes dramatic one-on-one kombat duels over multi-party skirmishes."
            enabled={simConfig.mkTournamentDuelBiasEnabled !== false}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                mkTournamentDuelBiasEnabled: simConfig.mkTournamentDuelBiasEnabled === false,
              })
            }
          />
          <ToggleOptionCard
            label="Shokan Champions (Goro / Shao Kahn)"
            description="Enables towering Shokan champions and Shao Kahn to challenge leading fighters."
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
      ),
    });
  }

  // 10. Star Trek (Starfleet Division / Borg Collective / Holodeck Glitches)
  const hasStarfleet = hasG('starfleet_division') && notNative('star_trek_enterprise');
  const hasBorg = hasT('borg_collective') && notNative('star_trek_enterprise');
  const hasHolodeck = hasE('holodeck_glitches') && notNative('star_trek_enterprise');
  if (hasStarfleet || hasBorg || hasHolodeck) {
    sections.push({
      key: 'star_trek',
      title: 'Star Trek System Modifiers',
      accentHex: '#38BDF8',
      badge: 'Starfleet / Borg',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasBorg && (
            <>
              <SegmentedOptionCard
                label="Borg Spread Speed"
                value={simConfig.starTrekBorgSpeed ?? 'standard'}
                options={[
                  { id: 'slow', label: 'Slow' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'rapid', label: 'Rapid' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                description="Controls how aggressively Borg drones assimilate isolated tributes and adapt their shielding."
                onChange={(v) => onChangeSimConfig({ ...simConfig, starTrekBorgSpeed: v })}
              />
              <ToggleOptionCard
                label="Borg Collective Auto-Win"
                description="Allows assimilated Borg drones to immediately win together if all surviving tributes become Borg."
                enabled={Boolean(simConfig.starTrekBorgAutoWinEnabled)}
                activeClass="bg-[#10B981] text-[#042F2E]"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    starTrekBorgAutoWinEnabled: !simConfig.starTrekBorgAutoWinEnabled,
                  })
                }
              />
            </>
          )}
          {hasHolodeck && (
            <SegmentedOptionCard
              label="Holodeck Safeties"
              value={simConfig.starTrekHolodeckSafety ?? 'glitching'}
              options={[
                { id: 'on', label: 'On (Safe)' },
                { id: 'glitching', label: 'Glitching' },
                { id: 'off', label: 'Off (Lethal)' },
              ] as const}
              activeClass="bg-[#F59E0B] text-[#0F172A]"
              description="Sets whether holographic glitches stay harmless, periodically spark hazards, or run permanently lethal."
              onChange={(v) => onChangeSimConfig({ ...simConfig, starTrekHolodeckSafety: v })}
            />
          )}
          {hasStarfleet && (
            <ToggleOptionCard
              label="Redshirt Curse"
              description="Gives Security and Operations redshirts heightened odds of comedic first-strike hazards and ambushes."
              enabled={simConfig.starTrekRedshirtCurseEnabled !== false}
              activeClass="bg-[#EF4444] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  starTrekRedshirtCurseEnabled: simConfig.starTrekRedshirtCurseEnabled === false,
                })
              }
            />
          )}
        </div>
      ),
    });
  }

  // 11. The Matrix (Red-Pill Awakening / Agent Smith Virus)
  const hasMatrixAwakened = hasG('matrix_awakened') && notNative('matrix_construct');
  const hasSmith = hasT('agent_smith_virus') && notNative('matrix_construct');
  if (hasMatrixAwakened || hasSmith) {
    sections.push({
      key: 'matrix',
      title: 'Matrix Construct Modifiers',
      accentHex: '#22C55E',
      badge: 'The Matrix',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasSmith && (
            <SegmentedOptionCard
              label="Agent Smith Virus Spread"
              value={simConfig.matrixSmithSpreadSpeed ?? 'standard'}
              options={[
                { id: 'slow', label: 'Slow' },
                { id: 'standard', label: 'Standard' },
                { id: 'pandemic', label: 'Pandemic' },
              ] as const}
              activeClass="bg-[#22C55E] text-[#052E16]"
              description="Controls how aggressively self-replicating Agent Smith clones overwrite defeated or weakened tributes."
              onChange={(v) => onChangeSimConfig({ ...simConfig, matrixSmithSpreadSpeed: v })}
            />
          )}
          {hasMatrixAwakened && (
            <>
              <SegmentedOptionCard
                label="Awakening Rate"
                value={simConfig.matrixAwakeningRate ?? 'standard'}
                options={[
                  { id: 'rare', label: 'Rare' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'high', label: 'High' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                description="Controls how rapidly Red-Pill tributes deepen their Bullet-Time reflexes or awaken as The One."
                onChange={(v) => onChangeSimConfig({ ...simConfig, matrixAwakeningRate: v })}
              />
              <ToggleOptionCard
                label="Zion Hardline Escapes"
                description="Allows unplugged tributes to answer ringing hardline phones for emergency escapes from ambush threats."
                enabled={simConfig.matrixZionEscapeEnabled !== false}
                activeClass="bg-[#38BDF8] text-[#082F49]"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    matrixZionEscapeEnabled: simConfig.matrixZionEscapeEnabled === false,
                  })
                }
              />
            </>
          )}
        </div>
      ),
    });
  }

  // 12. Halo (Spartan Shields / Flood Outbreak)
  const hasHaloSpartan = hasG('halo_spartan') && notNative('halo_ring');
  const hasHaloFlood = hasT('halo_flood_outbreak') && notNative('halo_ring');
  if (hasHaloSpartan || hasHaloFlood) {
    sections.push({
      key: 'halo',
      title: 'Halo System Modifiers',
      accentHex: '#84CC16',
      badge: 'Halo',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasHaloFlood && (
            <SegmentedOptionCard
              label="Flood Outbreak Intensity"
              value={simConfig.haloFloodIntensity ?? 'standard'}
              options={[
                { id: 'standard', label: 'Standard' },
                { id: 'overrun', label: 'Overrun' },
              ] as const}
              activeClass="bg-[#84CC16] text-[#1A2E05]"
              description="Scales how fiercely Flood Infection Forms swarm sectors and convert fallen tributes into Combat Forms."
              onChange={(v) => onChangeSimConfig({ ...simConfig, haloFloodIntensity: v })}
            />
          )}
          {hasHaloSpartan && (
            <ToggleOptionCard
              label="UNSC vs. Covenant Teams"
              description="Divides Spartan-equipped tributes into opposing UNSC and Covenant starting faction teams."
              enabled={Boolean(simConfig.haloFactionTeamsEnabled)}
              activeClass="bg-[#38BDF8] text-[#082F49]"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  haloFactionTeamsEnabled: !simConfig.haloFactionTeamsEnabled,
                })
              }
            />
          )}
        </div>
      ),
    });
  }

  // 13. Alien & Predator (Xenomorph Hive / Xeno Queen / Predator Hunter)
  const isNativeXeno =
    !isRandomBiome &&
    (activeBiomeId === 'orbital_station' ||
      activeBiomeId === 'hadleys_hope' ||
      activeBiomeId === 'avp_pyramid');
  const isNativePred =
    !isRandomBiome &&
    (activeBiomeId === 'predator_jungle' || activeBiomeId === 'avp_pyramid');
  const showCrossXeno = (hasT('xenomorph_hive') || hasT('xeno_queen_boss')) && !isNativeXeno;
  const showCrossPred = hasT('predator_hunter') && !isNativePred;
  if (showCrossXeno || showCrossPred) {
    sections.push({
      key: 'avp',
      title: 'Alien & Predator Modifiers',
      accentHex: '#10B981',
      badge: 'Xenomorph / Yautja',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {showCrossXeno && (
            <>
              <ToggleOptionCard
                label="Hidden Starting Chestburster Host"
                description="Secretly impregnates one tribute on Day 1 with a dormant Chestburster that erupts mid-game."
                enabled={Boolean(simConfig.xenoStartingHostEnabled)}
                activeClass="bg-[#10B981] text-[#042F2E]"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    xenoStartingHostEnabled: !simConfig.xenoStartingHostEnabled,
                  })
                }
              />
              <SegmentedOptionCard
                label="Xeno Swarm Scaling"
                value={simConfig.xenoSwarmScaling ?? 'standard'}
                options={[
                  { id: 'lone_stalker', label: 'Lone Stalker' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'swarm_overrun', label: 'Swarm Overrun' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                description="Scales how many Xenomorph stalkers prowl the arena and how aggressively the hive expands at higher tribute counts."
                onChange={(v) => onChangeSimConfig({ ...simConfig, xenoSwarmScaling: v })}
              />
              <SegmentedOptionCard
                label="Chestburster Speed"
                value={simConfig.xenoFacehuggerSpeed ?? 'standard'}
                options={[
                  { id: 'slow', label: 'Slow' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'fast', label: 'Fast' },
                ] as const}
                activeClass="bg-[#10B981] text-[#042F2E]"
                description="Controls how rapidly Facehugger hosts incubate before erupting into new Xenomorphs."
                onChange={(v) => onChangeSimConfig({ ...simConfig, xenoFacehuggerSpeed: v })}
              />
            </>
          )}
          {showCrossPred && (
            <>
              <SegmentedOptionCard
                label="Yautja Honor Code"
                value={simConfig.yautjaHonorCode ?? 'strict'}
                options={[
                  { id: 'strict', label: 'Strict Honor' },
                  { id: 'bad_blood', label: 'Bad Blood' },
                ] as const}
                activeClass="bg-[#F59E0B] text-[#0F172A]"
                description="Strict Yautja only hunt armed or worthy combatants; Bad Blood Predators hunt everyone indiscriminately."
                onChange={(v) => onChangeSimConfig({ ...simConfig, yautjaHonorCode: v })}
              />
              <SegmentedOptionCard
                label="Yautja Pack Size"
                value={simConfig.predatorPackSize ?? 'standard'}
                options={[
                  { id: 'lone_hunter', label: 'Lone Hunter' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'clan_hunt', label: 'Clan Hunt' },
                ] as const}
                activeClass="bg-[#F59E0B] text-[#0F172A]"
                description="Scales how many cloaked Predators stalk the arena simultaneously (and clash with Xenomorphs if both are active)."
                onChange={(v) => onChangeSimConfig({ ...simConfig, predatorPackSize: v })}
              />
            </>
          )}
        </div>
      ),
    });
  }

  // 14. Freddy's After-Hours Pizzeria (Animatronics / Power Grid / Music Box)
  const hasFnafBots = hasT('fnaf_animatronics') && notNative('fnaf_pizzeria');
  const hasFnafPower = hasE('fnaf_power_and_doors') && notNative('fnaf_pizzeria');
  const hasFnafMusic = hasE('fnaf_music_box') && notNative('fnaf_pizzeria');
  if (hasFnafBots || hasFnafPower || hasFnafMusic) {
    sections.push({
      key: 'fnaf',
      title: "Freddy's After-Hours Pizzeria Modifiers",
      accentHex: '#F59E0B',
      badge: 'FNAF Night Shift',
      content: (
        <div className="space-y-3">
          {hasFnafBots && (
            <FnafCustomNightSliders
              simConfig={simConfig}
              onChangeSimConfig={onChangeSimConfig}
            />
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {hasFnafPower && (
              <SegmentedOptionCard
                label="Power Reserve"
                value={simConfig.fnafPowerGenerosity ?? 'standard'}
                options={[
                  { id: 'tight', label: 'Tight' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'backup_generator', label: 'Backup Gen' },
                ] as const}
                activeClass="bg-[#F59E0B] text-[#0F172A]"
                description="Controls how fast the 0–100% night battery reserve drains when sealing blast doors before a 0% blackout."
                onChange={(v) => onChangeSimConfig({ ...simConfig, fnafPowerGenerosity: v })}
              />
            )}
            {(hasFnafBots || hasFnafPower) && (
              <SegmentedOptionCard
                label="Springlock Risk"
                value={simConfig.fnafSpringlockRisk ?? 'standard'}
                options={[
                  { id: 'safe', label: 'Safe' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'hair_trigger', label: 'Hair-Trigger' },
                ] as const}
                activeClass="bg-[#EF4444] text-white"
                description="Controls how likely vintage springlock suits are to snap fatally during rain or heavy combat."
                onChange={(v) => onChangeSimConfig({ ...simConfig, fnafSpringlockRisk: v })}
              />
            )}
            {(hasFnafMusic || hasFnafBots) && (
              <SegmentedOptionCard
                label="Music Box Drain"
                value={simConfig.fnafMusicBoxDrainSpeed ?? 'standard'}
                options={[
                  { id: 'forgiving', label: 'Forgiving' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'relentless', label: 'Relentless' },
                ] as const}
                activeClass="bg-[#A855F7] text-white"
                description="Controls how quickly the Prize Corner Music Box unwinds before The Puppet glides past all defenses."
                onChange={(v) => onChangeSimConfig({ ...simConfig, fnafMusicBoxDrainSpeed: v })}
              />
            )}
          </div>
        </div>
      ),
    });
  }

  // 15. Outpost 31: The Thing
  if (hasT('the_thing') && notNative('arctic_station')) {
    sections.push({
      key: 'the_thing',
      title: 'The Thing Outbreak Modifiers',
      accentHex: '#F43F5E',
      badge: 'Outpost 31',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Starting Things"
            value={simConfig.arcticStartingThingCount ?? 'random'}
            options={[
              { id: 'random', label: 'Auto' },
              { id: '1', label: '1' },
              { id: '2', label: '2' },
              { id: '3', label: '3' },
            ] as const}
            activeClass="bg-[#D946EF] text-white"
            description="Sets how many hidden shapeshifting Thing imitations secretly infiltrate the roster on Day 1."
            onChange={(v) => onChangeSimConfig({ ...simConfig, arcticStartingThingCount: v })}
          />
          <ToggleOptionCard
            label="Copper-Wire Blood Tests"
            description="Allows suspicious survivors to run heated copper-wire blood tests to expose hidden Things or clear allies."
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
      ),
    });
  }

  // 16. Godzilla Kaiju
  if (hasT('godzilla_kaiju') && notNative('godzilla_tokyo')) {
    sections.push({
      key: 'godzilla',
      title: 'Godzilla & Kaiju Modifiers',
      accentHex: '#38BDF8',
      badge: 'Kaiju Boss',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <SegmentedOptionCard
            label="Kaiju Era Roster"
            value={simConfig.godzillaKaijuEra ?? 'all'}
            options={[
              { id: 'all', label: 'All' },
              { id: 'classic_toho', label: 'Classic Toho' },
              { id: 'monsterverse', label: 'MonsterVerse' },
            ] as const}
            activeClass="bg-[#38BDF8] text-[#082F49]"
            description="Filters which roaming kaiju and rival titans can emerge into the arena."
            onChange={(v) => onChangeSimConfig({ ...simConfig, godzillaKaijuEra: v })}
          />
          <SegmentedOptionCard
            label="Godzilla Alignment"
            value={simConfig.godzillaAlignment ?? 'neutral'}
            options={[
              { id: 'protector', label: 'Protector' },
              { id: 'neutral', label: 'Neutral' },
              { id: 'destroyer', label: 'Destroyer' },
            ] as const}
            activeClass="bg-[#F59E0B] text-[#0F172A]"
            description="Choose whether Godzilla focuses on rival monsters, acts as a neutral force, or relentlessly razes human sectors."
            onChange={(v) => onChangeSimConfig({ ...simConfig, godzillaAlignment: v })}
          />
          <ToggleOptionCard
            label="Burning Meltdown Finale"
            description="Enables Godzilla’s critical thermonuclear Burning state late in the Games."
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
      ),
    });
  }

  // 17. Middle-earth: The One Ring
  if (hasT('one_ring_sauron') && (isRandomBiome || !activeBiomeId.startsWith('lotr_'))) {
    sections.push({
      key: 'one_ring',
      title: 'Middle-earth Ring Modifiers',
      accentHex: '#F59E0B',
      badge: 'The One Ring',
      content: (
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <ToggleOptionCard
            label="Fellowship Mode (Good Tributes Allied)"
            description="Automatically unites Good-morality tributes into a starting Fellowship team to resist the Ringwraiths."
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
      ),
    });
  }

  // 18. Dune (Sandworms / Spice & Water)
  const hasDuneWorms = hasT('sandworms') && notNative('dune_arrakis');
  const hasDuneSpice = hasE('dune_spice_water') && notNative('dune_arrakis');
  if (hasDuneWorms || hasDuneSpice) {
    sections.push({
      key: 'dune',
      title: 'Arrakis Dune Modifiers',
      accentHex: '#D97706',
      badge: 'Dune',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasDuneSpice && (
            <ToggleOptionCard
              label="Lisan al-Gaib Prophecy"
              description="Allows a deeply Spice-attuned survivor to awaken as the prophesied Kwisatz Haderach with prescient combat foresight."
              enabled={simConfig.duneProphecyEnabled !== false}
              activeClass="bg-[#38BDF8] text-[#082F49]"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  duneProphecyEnabled: simConfig.duneProphecyEnabled === false,
                })
              }
            />
          )}
          {hasDuneWorms && (
            <ToggleOptionCard
              label="Shai-Hulud Sandworm Riding"
              description="Lets skilled tributes ride colossal sandworms with maker hooks instead of being devoured."
              enabled={simConfig.duneSandwormRidingEnabled !== false}
              activeClass="bg-[#D4AF37] text-[#0F1419]"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  duneSandwormRidingEnabled: simConfig.duneSandwormRidingEnabled === false,
                })
              }
            />
          )}
        </div>
      ),
    });
  }

  // 19. Fallout (Vault Dweller / Radiation)
  const hasFalloutG = hasG('fallout_vault') && notNative('fallout_wasteland');
  const hasFalloutE = hasE('fallout_radiation') && notNative('fallout_wasteland');
  if (hasFalloutG || hasFalloutE) {
    sections.push({
      key: 'fallout',
      title: 'Fallout Wasteland Modifiers',
      accentHex: '#84CC16',
      badge: 'Fallout',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasFalloutE && (
            <ToggleOptionCard
              label="Radiation Ghoulification"
              description="Extreme Rad exposure can mutate survivors into radiation-immune Ghouls (or Feral Ghouls) instead of killing them."
              enabled={simConfig.falloutGhoulificationEnabled !== false}
              activeClass="bg-[#10B981] text-[#042F2E]"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  falloutGhoulificationEnabled: simConfig.falloutGhoulificationEnabled === false,
                })
              }
            />
          )}
          {hasFalloutG && (
            <ToggleOptionCard
              label="Brotherhood Power Armor Drops"
              description="Enables rare heavy T-51/T-60 Power Armor caches granting massive ballistic protection."
              enabled={simConfig.falloutPowerArmorEnabled !== false}
              activeClass="bg-[#38BDF8] text-[#082F49]"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  falloutPowerArmorEnabled: simConfig.falloutPowerArmorEnabled === false,
                })
              }
            />
          )}
        </div>
      ),
    });
  }

  // 20. Hyrule Hero
  if (hasG('hyrule_hero') && notNative('zelda_hyrule')) {
    sections.push({
      key: 'hyrule',
      title: 'Hyrule Hero Modifiers',
      accentHex: '#14B8A6',
      badge: 'Hyrule',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Triforce Spawn Rate"
            value={simConfig.hyruleTriforceSpawnRate ?? 'standard'}
            options={[
              { id: 'rare', label: 'Rare' },
              { id: 'standard', label: 'Standard' },
              { id: 'abundant', label: 'Abundant' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            description="Adjusts how often golden Triforce fragments and Hylian relics surface across the arena."
            onChange={(v) => onChangeSimConfig({ ...simConfig, hyruleTriforceSpawnRate: v })}
          />
          <ToggleOptionCard
            label="Blood Moon Monster Respawns"
            description="Under crimson Blood Moons, slain Hyrule monsters and roaming beasts resurrect to hunt survivors again."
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
      ),
    });
  }

  // 21. Mad Max Vehicles
  if (hasG('mad_max_vehicles') && notNative('mad_max')) {
    sections.push({
      key: 'mad_max',
      title: 'Mad Max War-Rig Modifiers',
      accentHex: '#F97316',
      badge: 'Road Warrior',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Guzzoline Supply"
            value={simConfig.madMaxGuzzolineScarcity ?? 'standard'}
            options={[
              { id: 'abundant', label: 'Abundant' },
              { id: 'standard', label: 'Standard' },
              { id: 'dry', label: 'Bone-Dry' },
            ] as const}
            activeClass="bg-[#F97316] text-[#0F172A]"
            description="Sets how plentiful fuel canisters are for keeping War-Rigs and Interceptors roaring."
            onChange={(v) => onChangeSimConfig({ ...simConfig, madMaxGuzzolineScarcity: v })}
          />
          <SegmentedOptionCard
            label="Convoy Chaos"
            value={simConfig.madMaxConvoyChaos ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'fury_road', label: 'Fury Road' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Crank up to Fury Road for relentless high-speed ramming raids, hijackings, and War Boy ambushes."
            onChange={(v) => onChangeSimConfig({ ...simConfig, madMaxConvoyChaos: v })}
          />
        </div>
      ),
    });
  }

  // 22. Haunted Castle (Gothic Bloodlines / Gothic Monsters / Gothic Curses)
  const hasGothicBlood = hasG('gothic_bloodlines') && notNative('haunted_castle');
  const hasGothicMonsters = hasT('gothic_monsters') && notNative('haunted_castle');
  const hasGothicCurses = hasE('gothic_curses') && notNative('haunted_castle');
  if (hasGothicBlood || hasGothicMonsters || hasGothicCurses) {
    sections.push({
      key: 'gothic',
      title: 'Gothic Horror & Curse Modifiers',
      accentHex: '#DC2626',
      badge: 'Transylvanian',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {(hasGothicBlood || hasGothicCurses) && (
            <SegmentedOptionCard
              label="Curse Origin Mode"
              value={simConfig.hauntedCastleCurseMode ?? 'organic'}
              options={[
                { id: 'organic', label: 'Organic' },
                { id: 'patient_zero', label: 'Patient Zero' },
                { id: 'factions', label: 'Gothic Factions' },
              ] as const}
              activeClass="bg-[#DC2626] text-white"
              description="Spread Vampirism and Lycanthropy organically, seed 1 starting Vampire + 1 Werewolf, or split tributes into rival Gothic factions."
              onChange={(v) => onChangeSimConfig({ ...simConfig, hauntedCastleCurseMode: v })}
            />
          )}
          <ToggleOptionCard
            label="Eternal Midnight (No Sunlight Burn)"
            description="Prevents daylight sunlight burn on Vampires and keeps nocturnal Gothic monsters at peak strength."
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
      ),
    });
  }

  // 23. Lovecraft / Eldritch (Eldritch Awakening / Eldritch Portals)
  const hasEldritchT = hasT('eldritch_awakening') && notNative('lovecraft');
  const hasEldritchE = hasE('eldritch_portals') && notNative('lovecraft');
  if (hasEldritchT || hasEldritchE) {
    sections.push({
      key: 'lovecraft',
      title: 'Eldritch Horror Modifiers',
      accentHex: '#14B8A6',
      badge: 'Eldritch',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <SegmentedOptionCard
            label="Sanity Drain Rate"
            value={simConfig.lovecraftSanityRate ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'relentless', label: 'Relentless' },
            ] as const}
            activeClass="bg-[#14B8A6] text-[#042F2E]"
            description="Scales how quickly forbidden grimoires, portals, and cosmic visions shatter tribute sanity."
            onChange={(v) => onChangeSimConfig({ ...simConfig, lovecraftSanityRate: v })}
          />
          <ToggleOptionCard
            label="Cultists Auto-Allied & Shared Victory"
            description="Bands Old One Cultists onto one unified team able to claim a shared Cosmic Ascension victory."
            enabled={Boolean(simConfig.lovecraftCultAutoWinEnabled)}
            activeClass="bg-[#D4AF37] text-[#0F1419]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lovecraftCultAutoWinEnabled: !simConfig.lovecraftCultAutoWinEnabled,
              })
            }
          />
          <ToggleOptionCard
            label="The Innsmouth Look"
            description="Enables 3-stage Deep One hybridization trading sanity for amphibious combat strength."
            enabled={simConfig.lovecraftInnsmouthLookEnabled !== false}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({
                ...simConfig,
                lovecraftInnsmouthLookEnabled: simConfig.lovecraftInnsmouthLookEnabled === false,
              })
            }
          />
        </div>
      ),
    });
  }

  // 24. Infernal Hellscape (Arch-Demon Balrog / Faustian Pacts)
  const hasInfernalT = hasT('arch_demon_balrog') && notNative('infernal_hellscape');
  const hasInfernalE = hasE('faustian_pacts') && notNative('infernal_hellscape');
  if (hasInfernalT || hasInfernalE) {
    sections.push({
      key: 'infernal',
      title: 'Infernal Brimstone Modifiers',
      accentHex: '#EF4444',
      badge: 'Infernal',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasInfernalE && (
            <>
              <SegmentedOptionCard
                label="Faustian Pact Temptation"
                value={simConfig.infernalPactMode ?? 'standard'}
                options={[
                  { id: 'standard', label: 'Standard' },
                  { id: 'aggressive', label: 'Aggressive' },
                ] as const}
                activeClass="bg-[#EF4444] text-white"
                description="Controls how frequently Mephistopheles tempts desperate tributes into Soul Debt bargains."
                onChange={(v) => onChangeSimConfig({ ...simConfig, infernalPactMode: v })}
              />
              <SegmentedOptionCard
                label="Starting Paths"
                value={simConfig.infernalStartMode ?? 'organic'}
                options={[
                  { id: 'organic', label: 'Organic' },
                  { id: 'seeded_paths', label: 'Demon-Bound vs. Slayers' },
                ] as const}
                activeClass="bg-[#F97316] text-white"
                description="Start everyone unaligned or seed opposing Demon-Touched champions against Relic Slayers."
                onChange={(v) => onChangeSimConfig({ ...simConfig, infernalStartMode: v })}
              />
            </>
          )}
          <ToggleOptionCard
            label="Ninth Circle Cocytus Freeze Twist"
            description="Allows rare freezing blizzards from Hell's frozen core to flash-chill the arena and shatter fire buffs."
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
      ),
    });
  }

  // 25. Giant Insect Hive (Brood-Mother Queen / Hive Swarm Patrols)
  const hasHiveT = hasT('brood_mother_queen') && notNative('giant_insect_hive');
  const hasHiveE = hasE('hive_swarm_patrols') && notNative('giant_insect_hive');
  if (hasHiveT || hasHiveE) {
    sections.push({
      key: 'hive',
      title: 'Giant Insect Hive Modifiers',
      accentHex: '#EAB308',
      badge: 'Insect Hive',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {hasHiveE && (
            <SegmentedOptionCard
              label="Colony Alert"
              value={simConfig.hiveAlertIntensity ?? 'standard'}
              options={[
                { id: 'calm', label: 'Calm' },
                { id: 'standard', label: 'Standard' },
                { id: 'frenzy', label: 'Swarm Frenzy' },
              ] as const}
              activeClass="bg-[#EAB308] text-[#1C1917]"
              description="Controls how aggressively soldier-ant patrols escalate when disturbed or Alarm-Marked."
              onChange={(v) => onChangeSimConfig({ ...simConfig, hiveAlertIntensity: v })}
            />
          )}
          <SegmentedOptionCard
            label="Royal Jelly Evolution"
            value={simConfig.hiveRoyalJellyMode ?? 'capped'}
            options={[
              { id: 'capped', label: '3-Stage Cap' },
              { id: 'uncapped', label: 'Uncapped Chaos' },
            ] as const}
            activeClass="bg-[#84CC16] text-[#052E16]"
            description="Cap Royal Jelly mutations at 3 stages or remove the cap for runaway stat stacking."
            onChange={(v) => onChangeSimConfig({ ...simConfig, hiveRoyalJellyMode: v })}
          />
          <ToggleOptionCard
            label="Silk-Cocoon Traps & Ally Rescues"
            description="Enables sticky silk-cocoon snares that immobilize victims until rescued by allies."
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
      ),
    });
  }

  // 26. Backrooms (Entities / No-Clip Reality Shifts)
  const hasBackroomsT = hasT('backrooms_entities') && notNative('the_backrooms');
  const hasBackroomsE = hasE('backrooms_noclip') && notNative('the_backrooms');
  if (hasBackroomsT || hasBackroomsE) {
    sections.push({
      key: 'backrooms',
      title: 'Backrooms Reality & Entity Modifiers',
      accentHex: '#EAB308',
      badge: 'The Backrooms',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasBackroomsT && (
            <>
              <SegmentedOptionCard
                label="Entity Density"
                value={simConfig.backroomsEntityDensity ?? 'standard'}
                options={[
                  { id: 'low', label: 'Low' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'swarm', label: 'Swarm' },
                ] as const}
                activeClass="bg-[#EF4444] text-white"
                description="Scales how frequently Smilers, Skin-Stealers, Howlers, and Partygoers stalk sectors."
                onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEntityDensity: v })}
              />
              <SegmentedOptionCard
                label="Entity Cast"
                value={simConfig.backroomsEntityCast ?? 'full_cast'}
                options={[
                  { id: 'full_cast', label: 'Full Cast (4)' },
                  { id: 'howler_only', label: 'Howler Only' },
                ] as const}
                activeClass="bg-[#F97316] text-white"
                description="Include all 4 Backrooms entities or restrict encounters strictly to classic Howlers."
                onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsEntityCast: v })}
              />
              <ToggleOptionCard
                label="Lights-Out Blackouts"
                description="Periodically kills lights across sectors, empowering Smilers in pitch darkness."
                enabled={simConfig.backroomsBlackoutsEnabled !== false}
                activeClass="bg-[#FACC15] text-[#0F172A]"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    backroomsBlackoutsEnabled: !(simConfig.backroomsBlackoutsEnabled !== false),
                  })
                }
              />
              <ToggleOptionCard
                label="Wretch & Partygoer Conversions"
                description="Allows zero-sanity victims and Partygoer targets to transform into hostile Wretches or Partygoers."
                enabled={simConfig.backroomsTransformationsEnabled !== false}
                activeClass="bg-[#EC4899] text-white"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    backroomsTransformationsEnabled: !(simConfig.backroomsTransformationsEnabled !== false),
                  })
                }
              />
            </>
          )}
          {hasBackroomsE && (
            <>
              <SegmentedOptionCard
                label="Level No-Clip Rate"
                value={simConfig.backroomsLevelShiftRate ?? 'standard'}
                options={[
                  { id: 'low', label: 'Low' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'frequent', label: 'Frequent' },
                ] as const}
                activeClass="bg-[#A855F7] text-white"
                description="Controls how often unstable geometry randomly no-clips tributes between arena sectors."
                onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsLevelShiftRate: v })}
              />
              <SegmentedOptionCard
                label="Sanity Drain"
                value={simConfig.backroomsSanityRate ?? 'standard'}
                options={[
                  { id: 'forgiving', label: 'Forgiving' },
                  { id: 'standard', label: 'Standard' },
                  { id: 'relentless', label: 'Relentless' },
                ] as const}
                activeClass="bg-[#EAB308] text-[#0F172A]"
                description="Controls how quickly liminal reality shifts erode tribute sanity."
                onChange={(v) => onChangeSimConfig({ ...simConfig, backroomsSanityRate: v })}
              />
            </>
          )}
        </div>
      ),
    });
  }

  // 27. Wonderland (Bosses / Potions)
  const hasWonderT = hasT('wonderland_bosses') && notNative('wonderland');
  const hasWonderE = hasE('wonderland_potions') && notNative('wonderland');
  if (hasWonderT || hasWonderE) {
    sections.push({
      key: 'wonderland',
      title: 'Wonderland Modifiers',
      accentHex: '#C084FC',
      badge: 'Wonderland',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasWonderE && (
            <SegmentedOptionCard
              label="Drink Me / Eat Me Potions"
              value={simConfig.wonderlandPotionChaos ?? 'standard'}
              options={[
                { id: 'standard', label: 'Standard' },
                { id: 'chaotic', label: 'Chaotic' },
              ] as const}
              activeClass="bg-[#A855F7] text-white"
              description="Scales how often shrinking/growing mystery vials shake up stealth and melee strength."
              onChange={(v) => onChangeSimConfig({ ...simConfig, wonderlandPotionChaos: v })}
            />
          )}
          {hasWonderT && (
            <SegmentedOptionCard
              label="Queen & Jabberwocky Aggression"
              value={simConfig.wonderlandBossAggression ?? 'standard'}
              options={[
                { id: 'standard', label: 'Standard' },
                { id: 'tyrant', label: 'Tyrant' },
              ] as const}
              activeClass="bg-[#EF4444] text-white"
              description="Scales how aggressively the Queen of Hearts' Card Soldiers and Jabberwock hunt across the arena."
              onChange={(v) => onChangeSimConfig({ ...simConfig, wonderlandBossAggression: v })}
            />
          )}
        </div>
      ),
    });
  }

  // 28. Candyland Bosses
  if (hasT('candyland_bosses') && notNative('candyland')) {
    sections.push({
      key: 'candyland',
      title: 'Candyland Boss Modifiers',
      accentHex: '#EC4899',
      badge: 'Candyland',
      content: (
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <SegmentedOptionCard
            label="Lord Licorice & Frostine Activity"
            value={simConfig.candylandBossAggression ?? 'standard'}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'tyrant', label: 'Tyrant' },
            ] as const}
            activeClass="bg-[#EC4899] text-white"
            description="Scales how aggressively Lord Licorice ambushes tributes and how often Queen Frostine intervenes."
            onChange={(v) => onChangeSimConfig({ ...simConfig, candylandBossAggression: v })}
          />
        </div>
      ),
    });
  }

  // 29. Wonka Golden Tickets
  if (hasT('wonka_golden_tickets') && notNative('willy_wonka_factory')) {
    const ticketMode = simConfig.wonkaTicketEscapeMode ?? 'buff_only';
    sections.push({
      key: 'wonka',
      title: 'Wonka Golden Ticket Modifiers',
      accentHex: '#EAB308',
      badge: 'Golden Tickets',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Golden Ticket Rule"
            value={ticketMode}
            options={[
              { id: 'buff_only', label: 'Royal Buff Only' },
              { id: 'escape_victor', label: 'Escape as Victor' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            description="Grant massive sponsor/stat boons to Golden Ticket holders or allow worthy heirs to escape aboard the Great Glass Elevator as Victors."
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonkaTicketEscapeMode: v })}
          />
          <SegmentedOptionCard
            label="Factory Trap Tone"
            value={simConfig.wonkaTrapTone ?? 'whimsical'}
            options={[
              { id: 'whimsical', label: 'Whimsical' },
              { id: 'dark_lethal', label: 'Dark & Lethal' },
            ] as const}
            activeClass="bg-[#EC4899] text-white"
            description="Keep Oompa-Loompa hazards playful and survivable, or crank them up to Dark & Lethal."
            onChange={(v) => onChangeSimConfig({ ...simConfig, wonkaTrapTone: v })}
          />
        </div>
      ),
    });
  }

  // 29B. Living Leviathan (Macrophage Immune Swarm / Gastric Acid & Peristalsis)
  const hasLevT = hasT('leviathan_immune_swarm') && notNative('living_leviathan');
  const hasLevE = hasE('leviathan_gastric_peristalsis') && notNative('living_leviathan');
  if (hasLevT || hasLevE) {
    sections.push({
      key: 'living_leviathan',
      title: 'Living Leviathan Modifiers',
      accentHex: '#E11D48',
      badge: 'Living Leviathan',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasLevT && (
            <SegmentedOptionCard
              label="Immune Sensitivity"
              value={simConfig.leviathanImmuneSensitivity ?? 'standard'}
              options={[
                { id: 'calm', label: 'Calm' },
                { id: 'standard', label: 'Standard' },
                { id: 'hyperactive', label: 'Hyperactive' },
              ] as const}
              activeClass="bg-[#E11D48] text-white"
              description="Controls how fast arena violence spikes Immune Alert and draws the roaming Macrophage Swarm onto marked fighters."
              onChange={(v) => onChangeSimConfig({ ...simConfig, leviathanImmuneSensitivity: v })}
            />
          )}
          {hasLevE && (
            <>
              <SegmentedOptionCard
                label="Gastric Acid Tide"
                value={simConfig.leviathanAcidTideMode ?? 'standard'}
                options={[
                  { id: 'standard', label: 'Standard' },
                  { id: 'rising_surge', label: 'Rising Surge' },
                ] as const}
                activeClass="bg-[#84CC16] text-[#052E16]"
                description="Controls how intensely periodic digestive acid surges corrode armor and scorch unshielded tributes."
                onChange={(v) => onChangeSimConfig({ ...simConfig, leviathanAcidTideMode: v })}
              />
              <SegmentedOptionCard
                label="Peristalsis Surge Rate"
                value={simConfig.leviathanBodyCycleMode ?? 'standard'}
                options={[
                  { id: 'standard', label: 'Standard' },
                  { id: 'turbulent', label: 'Turbulent Dives' },
                ] as const}
                activeClass="bg-[#F97316] text-white"
                description="Controls how often violent peristalsis waves shove unprepared tributes between arena sectors."
                onChange={(v) => onChangeSimConfig({ ...simConfig, leviathanBodyCycleMode: v })}
              />
            </>
          )}
        </div>
      ),
    });
  }

  // 29C. Dragonspire Aerie (Mythic Elder Wyrm / Trapper Airship Fleet / Volcanic Sky-Thermals / Dragon-Rider Gimmick extras)
  const hasDragonG = hasG('dragon_rider') && notNative('dragon_rider_peaks');
  const hasDragonElderT = hasT('dragon_elder_wyrm') && notNative('dragon_rider_peaks');
  const hasDragonFleetT = hasT('dragon_hunter_fleet') && notNative('dragon_rider_peaks');
  const hasDragonThermalsE = hasE('dragon_sky_thermals') && notNative('dragon_rider_peaks');
  if (hasDragonG || hasDragonElderT || hasDragonFleetT || hasDragonThermalsE) {
    sections.push({
      key: 'dragonspire_aerie',
      title: 'Dragonspire Aerie Modifiers',
      accentHex: '#F97316',
      badge: 'Dragonspire',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasDragonElderT && (
            <SegmentedOptionCard
              label="Mythic Elder Dragon Mode"
              value={simConfig.dragonElderBossMode ?? 'roaming_alpha'}
              options={[
                { id: 'roaming_alpha', label: 'Roaming Alpha' },
                { id: 'nest_queen_siege', label: 'Nest-Queen Siege' },
                { id: 'off', label: 'Off' },
              ] as const}
              activeClass="bg-[#DC2626] text-white"
              description="Controls whether the cross-biome Mythic Elder Dragon prowls normally or ramps up into a high-HP Nest-Queen Siege."
              onChange={(v) => onChangeSimConfig({ ...simConfig, dragonElderBossMode: v })}
            />
          )}
          {(hasDragonG || hasDragonFleetT || hasDragonThermalsE) && (
            <ToggleOptionCard
              label="Wing-Injury & Grounding"
              description="Allows Trapper Airship nets and Cliff-Shear Downdrafts to Ground bonded dragons for 2 phases (−2.2 combat & disables aerial rescues)."
              enabled={simConfig.dragonWingInjuryEnabled !== false}
              activeClass="bg-[#E11D48] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  dragonWingInjuryEnabled: simConfig.dragonWingInjuryEnabled === false,
                })
              }
            />
          )}
          {hasDragonG && (
            <SegmentedOptionCard
              label="Riderless Dragon Fate"
              value={simConfig.dragonRiderlessFate ?? 'vengeful_feral'}
              options={[
                { id: 'depart', label: 'Depart Skies' },
                { id: 'vengeful_feral', label: 'Vengeful Feral' },
                { id: 'rebondable', label: 'Re-Bondable' },
              ] as const}
              activeClass="bg-[#F97316] text-white"
              description="Determines whether orphaned dragons depart, turn Vengeful Feral against their rider's killer, or remain re-bondable."
              onChange={(v) => onChangeSimConfig({ ...simConfig, dragonRiderlessFate: v })}
            />
          )}
        </div>
      ),
    });
  }

  // 29D. Kingdom of Camelot (Arthurian Chivalry / Green & Black Knights / Excalibur & Holy Grail Quest)
  const hasCamG = hasG('camelot_chivalry') && notNative('camelot');
  const hasCamT = hasT('camelot_knights_boss') && notNative('camelot');
  const hasCamE = hasE('camelot_relic_quest') && notNative('camelot');
  if (hasCamG || hasCamT || hasCamE) {
    const grailMode = simConfig.camelotGrailMode ?? 'relic_boon';
    sections.push({
      key: 'camelot',
      title: 'Kingdom of Camelot Modifiers',
      accentHex: '#EAB308',
      badge: 'Camelot',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasCamG && (
            <ToggleOptionCard
              label="Oathbreaker Dark Bargains"
              description="Allows ruthless tributes assigned Camelot Chivalry to begin as Oathbreakers empowered by Morgana's Dark Pact instead of honorable Squires."
              enabled={simConfig.camelotMorganaSorceryEnabled !== false}
              activeClass="bg-[#9333EA] text-white"
              onClick={() =>
                onChangeSimConfig({
                  ...simConfig,
                  camelotMorganaSorceryEnabled: !(simConfig.camelotMorganaSorceryEnabled !== false),
                })
              }
            />
          )}
          {hasCamE && (
            <>
              <ToggleOptionCard
                label="Unique Excalibur in the Stone"
                description="Allows one worthy survivor in the arena to draw the unique Excalibur, Blade of Avalon during the Relic Quest."
                enabled={simConfig.camelotExcaliburEnabled !== false}
                activeClass="bg-[#2563EB] text-white"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    camelotExcaliburEnabled: !(simConfig.camelotExcaliburEnabled !== false),
                  })
                }
              />
              <SegmentedOptionCard
                label="Holy Grail Quest Mode"
                value={grailMode}
                options={[
                  { id: 'off', label: 'Off' },
                  { id: 'relic_boon', label: 'Relic Boon' },
                  { id: 'ascension_win', label: 'Ascension Win' },
                ] as const}
                activeClass="bg-[#D97706] text-white"
                description="Controls whether finding the Holy Grail grants a full heal + miraculous death-save or immediately crowns the seeker in a Grail Ascension Victory."
                onChange={(v) => onChangeSimConfig({ ...simConfig, camelotGrailMode: v })}
              />
            </>
          )}
          {hasCamT && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 text-[11px] text-emerald-200/90 md:col-span-2">
              The Green Knight (Beheading Game → Green Girdle lethal-blow ward) and Mordred’s Black Knight (drops Mordred’s Cursed Iron Flail) will roam this arena as active Arthurian Challengers.
            </div>
          )}
        </div>
      ),
    });
  }

  // 29E. Ancient Egypt & Valley of Kings (Egyptian Pantheon / Mummy-Lord & Ammit / Tomb Plagues & Regalia)
  const hasEgyptG = hasG('egypt_pantheon') && notNative('ancient_egypt');
  const hasEgyptT = hasT('egypt_mummy_ammit_boss') && notNative('ancient_egypt');
  const hasEgyptE = hasE('egypt_plagues_tombs') && notNative('ancient_egypt');
  if (hasEgyptG || hasEgyptT || hasEgyptE) {
    const regaliaMode = simConfig.egyptPharaohRegaliaMode ?? 'relic_boon';
    sections.push({
      key: 'ancient_egypt',
      title: 'Ancient Egypt & Valley of Kings Modifiers',
      accentHex: '#F59E0B',
      badge: 'Ancient Egypt',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {hasEgyptE && (
            <>
              <ToggleOptionCard
                label="Tomb Raiding & Pharaoh's Curse"
                description="Spawns plunderable desert sarcophagi and curses greedy raiders unless warded by Isis/Anubis or purified at water sectors."
                enabled={simConfig.egyptTombCurseEnabled !== false}
                activeClass="bg-[#D97706] text-white"
                onClick={() =>
                  onChangeSimConfig({
                    ...simConfig,
                    egyptTombCurseEnabled: !(simConfig.egyptTombCurseEnabled !== false),
                  })
                }
              />
              <SegmentedOptionCard
                label="Pharaoh's Regalia Mode"
                value={regaliaMode}
                options={[
                  { id: 'off', label: 'Off' },
                  { id: 'relic_boon', label: 'Relic Boon' },
                  { id: 'ascension_win', label: 'Ascension Win' },
                ] as const}
                activeClass="bg-[#F59E0B] text-[#0A0F1F]"
                description="Controls whether gathering 3 Royal Regalia grants the unique Solar Crook & Flail of Ra or immediately triggers a Living Pharaoh Ascension Victory."
                onChange={(v) => onChangeSimConfig({ ...simConfig, egyptPharaohRegaliaMode: v })}
              />
            </>
          )}
          {hasEgyptG && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-[11px] text-amber-200/90 md:col-span-2">
              Tributes assigned Egyptian Pantheon Patronage begin favored by Ra (daytime power), Anubis (night keenness &amp; curse ward), Isis (Ankh of Rebirth death-save), or Set (storm/Blood Moon fury).
            </div>
          )}
          {hasEgyptT && (
            <div className="rounded-lg border border-purple-500/30 bg-purple-950/20 px-3 py-2 text-[11px] text-purple-200/90 md:col-span-2">
              The Awakened Pharaoh Mummy-Lord (guarding the one-of-a-kind Solar Crook &amp; Flail of Ra) and Ammit the Devourer (hunting ruthless killers) roam this arena as active Egyptian Bosses.
            </div>
          )}
        </div>
      ),
    });
  }

  // 30. Capitol Pods
  if (hasE('capitol_pods') && notNative('capitol_city')) {
    sections.push({
      key: 'capitol_pods',
      title: 'Capitol Street Pod Modifiers',
      accentHex: '#EF4444',
      badge: 'Capitol Pods',
      content: (
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <SegmentedOptionCard
            label="Capitol Pod Density"
            value={simConfig.capitolPodDensity ?? 'standard'}
            options={[
              { id: 'low', label: 'Low' },
              { id: 'standard', label: 'Standard' },
              { id: 'gauntlet', label: 'Gauntlet' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Controls how densely concealed Gamemaker street pods (black tar, laser grids, meat-grinders) are planted across sectors."
            onChange={(v) => onChangeSimConfig({ ...simConfig, capitolPodDensity: v })}
          />
        </div>
      ),
    });
  }

  // 31. Sinking Floodwaters
  if (hasE('sinking_floodwaters') && notNative('sinking_ocean_liner')) {
    sections.push({
      key: 'sinking_flood',
      title: 'Rising Floodwaters Modifiers',
      accentHex: '#0EA5E9',
      badge: 'Sinking Countdown',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Flooding Speed"
            value={simConfig.sinkingLinerSpeed ?? 'standard'}
            options={[
              { id: 'slow', label: 'Slow' },
              { id: 'standard', label: 'Standard' },
              { id: 'rapid', label: 'Rapid' },
            ] as const}
            activeClass="bg-[#0EA5E9] text-[#082F49]"
            description="Controls how quickly rising water submerges sectors and forces survivors onto shrinking high ground."
            onChange={(v) => onChangeSimConfig({ ...simConfig, sinkingLinerSpeed: v })}
          />
          <SegmentedOptionCard
            label="Evacuation Raft Seats"
            value={simConfig.sinkingLinerLifeboatCap ?? 2}
            options={[
              { id: 1, label: '1 Seat' },
              { id: 2, label: '2 Seats' },
              { id: 4, label: '4 Seats' },
            ] as const}
            activeClass="bg-[#D4AF37] text-[#0F172A]"
            description="Sets how many survivors can board rescue boats during high-water evacuation moments."
            onChange={(v) => onChangeSimConfig({ ...simConfig, sinkingLinerLifeboatCap: v })}
          />
        </div>
      ),
    });
  }

  // 32. Cordyceps Spore Haze
  if (hasE('cordyceps_spores') && notNative('mushroom_forest')) {
    sections.push({
      key: 'cordyceps',
      title: 'Cordyceps Spore Modifiers',
      accentHex: '#A855F7',
      badge: 'Cordyceps',
      content: (
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <ToggleOptionCard
            label="Cordyceps Spore-Husk Shamblers"
            description="Raises fallen spore-infected tributes as roaming fungal shamblers (turn off to keep only toxic spore clouds)."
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
      ),
    });
  }

  // 33. Fairytale Archetypes / Castle Dragon
  const hasFairytaleG = hasG('fairytale_archetypes') && notNative('shreks_swamp');
  const hasFairytaleT = hasT('fairytale_dragon') && notNative('shreks_swamp');
  if (hasFairytaleG || hasFairytaleT) {
    sections.push({
      key: 'shrek',
      title: 'Fairytale Swamp Modifiers',
      accentHex: '#84CC16',
      badge: 'Fairytale',
      content: (
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <ToggleOptionCard
            label="Fairy Godmother & Rumpelstiltskin Deals"
            description="Allows desperate tributes to strike risky fairytale potion bargains or fine-print magical contracts."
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
      ),
    });
  }

  // 34. Springfield Quirks & Stonecutters
  if (hasG('springfield_chaos') && notNative('springfield')) {
    sections.push({
      key: 'springfield',
      title: 'Springfield Modifiers',
      accentHex: '#FACC15',
      badge: 'Springfield',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <SegmentedOptionCard
            label="Nuclear Meltdown Timer"
            value={simConfig.springfieldMeltdownTimer ?? 'standard'}
            options={[
              { id: 'off', label: 'Off' },
              { id: 'standard', label: 'Standard' },
              { id: 'critical', label: 'Critical' },
            ] as const}
            activeClass="bg-[#EF4444] text-white"
            description="Controls whether a background nuclear core meltdown countdown threatens the arena."
            onChange={(v) => onChangeSimConfig({ ...simConfig, springfieldMeltdownTimer: v })}
          />
          <ToggleOptionCard
            label="Stonecutters Secret Society"
            description="Allows tributes to join the secret Stonecutters lodge for hidden shortcuts and sponsor favors."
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
      ),
    });
  }

  // 35. Secret Escape Exit (Alternate Win)
  const hasEscapeRule =
    hasE('escape_gate') &&
    (isRandomBiome || (activeBiomeId !== 'alcatraz_prison' && activeBiomeId !== 'labyrinth_maze'));
  if (hasEscapeRule) {
    const reqOn = Boolean(simConfig.requireEscapeToWin);
    sections.push({
      key: 'escape_gate',
      title: 'Secret Escape Exit Modifiers',
      accentHex: '#10B981',
      badge: 'Alternate Win',
      content: (
        <div className="grid grid-cols-1 max-w-2xl gap-2">
          <ToggleOptionCard
            label="Require Escape to Win"
            description={
              reqOn
                ? 'Strict Escape Victory ON: only tributes who assemble 3 escape components and flee the arena are crowned Victors; remaining survivors stay Alive without winning.'
                : 'Optional: enable so escaping through the Secret Exit is required to claim the Victor crown.'
            }
            enabled={reqOn}
            activeClass="bg-[#10B981] text-[#042F2E]"
            onClick={() =>
              onChangeSimConfig({ ...simConfig, requireEscapeToWin: !reqOn })
            }
          />
        </div>
      ),
    });
  }

  if (sections.length === 0) return null;

  return (
    <div className="space-y-3 pt-4 border-t border-[#D4AF37]/30">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
            Active Cross-Biome System Modifiers ({sections.length})
          </h3>
          <span className="px-1.5 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[10px] font-mono text-[#FDE68A]">
            Auto-Detected
          </span>
        </div>
        <p className="text-[11px] text-[#94A3B8]">
          Customize biome-specific rules and threat settings for the cross-biome mechanics you currently have enabled above.
        </p>
      </div>
      <div className="space-y-3">
        {sections.map((sec) => (
          <div
            key={sec.key}
            className="rounded-xl bg-[#0B1016]/85 border border-[#2A3441] p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: sec.accentHex }}
                />
                <span className="text-xs font-bold text-[#F8FAFC]">
                  {sec.title}
                </span>
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#CBD5E1]">
                {sec.badge}
              </span>
            </div>
            {sec.content}
          </div>
        ))}
      </div>
    </div>
  );
};
