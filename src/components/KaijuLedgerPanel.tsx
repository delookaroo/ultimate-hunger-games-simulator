import React from 'react';
import {
  Activity,
  Crosshair,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Skull,
  Swords,
} from 'lucide-react';
import { KaijuLedgerSnapshot, LocationId } from '../engine/types';
import { getThemeLocationLabel } from '../engine/arenaThemes';
import { KaijuIcon } from './MonsterAndKaijuIcons';

interface KaijuLedgerPanelProps {
  ledger: KaijuLedgerSnapshot | undefined;
  onInspectTribute?: (tributeId: string) => void;
}

function formatSector(loc: LocationId | null): string {
  if (!loc) return 'Off-Grid / Neutralized';
  return getThemeLocationLabel('godzilla_tokyo', loc);
}

export const KaijuLedgerPanel: React.FC<KaijuLedgerPanelProps> = ({
  ledger,
  onInspectTribute,
}) => {
  if (!ledger) {
    return (
      <div className="p-8 rounded-lg bg-[#0F1419] border border-[#2A3441] text-center space-y-2">
        <KaijuIcon className="w-6 h-6 text-[#38BDF8] mx-auto" />
        <p className="text-sm font-semibold text-[#F8FAFC]">
          Kaiju Ledger Initializing
        </p>
        <p className="text-xs text-[#94A3B8]">
          Advance the simulation to begin tracking Godzilla and challenger Kaiju telemetry across Tokyo.
        </p>
      </div>
    );
  }

  const totalKaijuChecks = ledger.totalRampageChecks + ledger.totalCrossfireCaught;
  const totalKaijuKills = ledger.totalRampageKills + ledger.totalCrossfireKilled;
  const totalKaijuSurvived =
    ledger.totalRampageEscapes +
    ledger.totalRampageInjuries +
    ledger.totalCrossfireSurvived;
  const overallSurvivalPct =
    totalKaijuChecks > 0
      ? Math.round((totalKaijuSurvived / totalKaijuChecks) * 100)
      : null;
  const crossfireSurvivalPct =
    ledger.totalCrossfireCaught > 0
      ? Math.round((ledger.totalCrossfireSurvived / ledger.totalCrossfireCaught) * 100)
      : null;

  const sortedTributeStats = [...ledger.tributeSurvivalStats].sort((a, b) => {
    const scoreB = b.crossfiresSurvived * 3 + b.rampageChecksSurvived * 2 + (b.alive ? 1 : 0);
    const scoreA = a.crossfiresSurvived * 3 + a.rampageChecksSurvived * 2 + (a.alive ? 1 : 0);
    return scoreB - scoreA;
  });

  const slainCount = ledger.kaijuEntries.filter(
    (e) => e.kaijuId !== 'godzilla' && e.status === 'slain'
  ).length;
  const militaryHistory = ledger.militaryHistory ?? [];
  const totalMilitaryEncounters =
    ledger.totalMilitaryEncounters ?? militaryHistory.length;
  const totalMilitaryKills = ledger.totalMilitaryKills ?? 0;
  const totalMilitaryInjuries = ledger.totalMilitaryInjuries ?? 0;

  return (
    <div className="space-y-5">
      {/* 1. Active Kaiju Locations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8] uppercase tracking-wider">
              <KaijuIcon className="w-4 h-4" />
              King of the Monsters
            </div>
            <span
              className={`text-[11px] font-mono tabular-nums font-semibold ${
                ledger.godzillaAlive ? 'text-[#10B981]' : 'text-[#F87171]'
              }`}
            >
              {ledger.godzillaAlive ? 'ACTIVE' : 'NEUTRALIZED'}
            </span>
          </div>
          <div className="text-base font-bold text-[#F8FAFC]">Godzilla</div>
          <div className="flex items-center gap-1.5 text-xs text-[#CBD5E1]">
            <MapPin className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            <span>{formatSector(ledger.godzillaLocation)}</span>
          </div>
          <p className="text-[11px] text-[#94A3B8]">{ledger.godzillaStatusNote}</p>
        </div>

        <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B] uppercase tracking-wider">
              <Crosshair className="w-3.5 h-3.5" />
              Active Challenger Kaiju
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
              {slainCount} slain this game
            </span>
          </div>
          {ledger.activeGuestKaiju ? (
            <>
              <div className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
                <KaijuIcon kaijuId={ledger.activeGuestKaiju.id} className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span>{ledger.activeGuestKaiju.name}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#CBD5E1]">
                <MapPin className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                <span>{formatSector(ledger.activeGuestKaiju.location)}</span>
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                Other arena events suspended while challenger stalks Tokyo. Entering Godzilla&apos;s sector triggers a Titan Clash.
              </p>
            </>
          ) : (
            <>
              <div className="text-base font-semibold text-[#94A3B8]">
                No Challenger Active
              </div>
              <p className="text-xs text-[#64748B]">
                Outer sectors remain clear of rival titans until the next Kaiju Arrival event.
              </p>
            </>
          )}
        </div>
      </div>

      {/* 2. Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441]">
          <div className="text-[11px] text-[#94A3B8] font-medium">Rampage Checks</div>
          <div className="mt-1 text-xl font-mono tabular-nums font-bold text-[#F8FAFC]">
            {ledger.totalRampageChecks}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {ledger.totalRampageEscapes} escaped · {ledger.totalRampageInjuries} hurt · {ledger.totalRampageKills} killed
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441]">
          <div className="text-[11px] text-[#94A3B8] font-medium">Titan Clashes</div>
          <div className="mt-1 text-xl font-mono tabular-nums font-bold text-[#F59E0B]">
            {ledger.crossfireHistory.length}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {ledger.totalCrossfireCaught} caught in crossfire
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441]">
          <div className="text-[11px] text-[#94A3B8] font-medium">JSDF Assaults</div>
          <div className="mt-1 text-xl font-mono tabular-nums font-bold text-[#38BDF8]">
            {totalMilitaryEncounters}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {totalMilitaryInjuries} hurt · {totalMilitaryKills} killed
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441]">
          <div className="text-[11px] text-[#94A3B8] font-medium">Crossfire Survival</div>
          <div className="mt-1 text-xl font-mono tabular-nums font-bold text-[#10B981]">
            {crossfireSurvivalPct !== null ? `${crossfireSurvivalPct}%` : '—'}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {overallSurvivalPct !== null
              ? `${overallSurvivalPct}% overall Kaiju survival`
              : 'Awaiting first encounter'}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441]">
          <div className="text-[11px] text-[#94A3B8] font-medium">Total Kaiju Kills</div>
          <div className="mt-1 text-xl font-mono tabular-nums font-bold text-[#F87171]">
            {totalKaijuKills}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {ledger.totalRampageKills} rampage · {ledger.totalCrossfireKilled} crossfire
          </div>
        </div>
      </div>

      {/* 3. Per-Kaiju Rampage Ledger */}
      <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#2A3441] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
            <Activity className="w-3.5 h-3.5 text-[#D4AF37]" />
            Kaiju Activity &amp; Rampage Counts
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {ledger.kaijuEntries.length} {ledger.kaijuEntries.length === 1 ? 'titan' : 'titans'} logged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2A3441] text-[11px] text-[#94A3B8]">
                <th className="py-2.5 px-4 font-medium">Titan</th>
                <th className="py-2.5 px-3 font-medium">Location / Fate</th>
                <th className="py-2.5 px-3 font-medium text-right">Moves</th>
                <th className="py-2.5 px-3 font-medium text-right">JSDF</th>
                <th className="py-2.5 px-3 font-medium text-right">Checks</th>
                <th className="py-2.5 px-3 font-medium text-right">Escaped</th>
                <th className="py-2.5 px-3 font-medium text-right">Injured</th>
                <th className="py-2.5 px-4 font-medium text-right">Killed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {ledger.kaijuEntries.map((entry) => (
                <tr key={entry.kaijuId} className="hover:bg-[#181F26]/70">
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
                      <KaijuIcon
                        kaijuId={entry.kaijuId}
                        className={`w-4 h-4 shrink-0 ${
                          entry.kaijuId === 'godzilla' ? 'text-[#38BDF8]' : 'text-[#FB923C]'
                        }`}
                      />
                      <span>{entry.name}</span>
                    </div>
                    <div className="text-[11px] text-[#94A3B8]">
                      {entry.status === 'active'
                        ? `Active · ${entry.phasesActive}p`
                        : entry.status === 'slain'
                        ? `Slain by ${entry.slainBy ?? 'Godzilla'} (${entry.slainPhase ?? 'Clash'})`
                        : 'Final Event State'}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[#CBD5E1]">
                    {entry.currentLocation
                      ? formatSector(entry.currentLocation)
                      : entry.status === 'slain'
                      ? 'Eliminated'
                      : 'Outer Sectors Razed'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#CBD5E1]">
                    {entry.movesCount}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#38BDF8] font-medium">
                    {(entry.militaryEncounters ?? []).length}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F8FAFC] font-medium">
                    {entry.rampageChecks}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#10B981]">
                    {entry.rampageEscapes}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F59E0B]">
                    {entry.rampageInjuries}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#F87171] font-semibold">
                    {entry.rampageKills}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Titan Clash Crossfire History */}
      <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
            <Swords className="w-3.5 h-3.5 text-[#F59E0B]" />
            Godzilla vs. Challenger Crossfire Log
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {ledger.crossfireHistory.length} recorded
          </span>
        </div>

        {ledger.crossfireHistory.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            No titan clashes have erupted yet. When Godzilla and an active challenger enter the same sector, crossfire survival telemetry will appear here.
          </p>
        ) : (
          <div className="divide-y divide-[#1E293B]">
            {ledger.crossfireHistory.map((clash) => {
              const survived = clash.escapedUnscathed + clash.injured;
              const pct =
                clash.caughtInCrossfire > 0
                  ? Math.round((survived / clash.caughtInCrossfire) * 100)
                  : 100;
              return (
                <div key={clash.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-[#F8FAFC]">
                      Godzilla vs. {clash.kaijuName}
                      <span className="text-[#94A3B8] font-normal">
                        {' '}· {clash.locationLabel} · {clash.phaseLabel}
                      </span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#10B981]">
                      {pct}% survival ({survived}/{clash.caughtInCrossfire} caught)
                    </span>
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                    {clash.tributesInSector} in sector · {clash.escapedUnscathed} unscathed · {clash.injured} injured · {clash.killed} killed
                  </div>
                  {clash.survivorNames.length > 0 && (
                    <div className="text-[11px] text-[#CBD5E1]">
                      <span className="text-[#10B981] font-medium">Survived: </span>
                      {clash.survivorNames.join(', ')}
                    </div>
                  )}
                  {clash.casualtyNames.length > 0 && (
                    <div className="text-[11px] text-[#FCA5A5]">
                      <span className="text-[#F87171] font-medium">Lost in Crossfire: </span>
                      {clash.casualtyNames.join(', ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4B. JSDF / Monarch Military Encounters by Kaiju */}
      <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
            <ShieldAlert className="w-3.5 h-3.5 text-[#38BDF8]" />
            JSDF &amp; Monarch Military Encounters
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {militaryHistory.length} {militaryHistory.length === 1 ? 'assault' : 'assaults'} logged
          </span>
        </div>

        {militaryHistory.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            No JSDF or Monarch military strikes have engaged a Kaiju yet. Tank convoys, fighter wings, Maser cannons, and experimental warhead barrages will be logged per titan here.
          </p>
        ) : (
          <div className="divide-y divide-[#1E293B]">
            {militaryHistory.map((m) => (
              <div key={m.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    <span className="text-[#38BDF8]">{m.assaultName}</span>
                    <span className="text-[#CBD5E1]"> vs. {m.kaijuName}</span>
                    <span className="text-[#94A3B8] font-normal">
                      {' '}· {m.locationLabel} · {m.phaseLabel}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums uppercase text-[#94A3B8]">
                    Tier {m.tier} · +{m.areaDamage}% rubble
                    {m.nuclearChargeAdded > 0 ? ` · +${m.nuclearChargeAdded}% charge` : ''}
                  </span>
                </div>
                <div className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                  {m.tributesCaught > 0
                    ? `${m.tributesCaught} caught · ${m.tributesEscaped} escaped · ${m.tributesInjured} injured · ${m.tributesKilled} killed`
                    : 'No tributes caught in barrage'}
                </div>
                {m.casualtyNames.length > 0 && (
                  <div className="text-[11px] text-[#FCA5A5]">
                    <span className="text-[#F87171] font-medium">Military Crossfire Losses: </span>
                    {m.casualtyNames.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Tribute Crossfire & Rampage Survival Leaderboard */}
      <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            Tribute Kaiju Survival Statistics
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
            {sortedTributeStats.length} tributes tested
          </span>
        </div>

        {sortedTributeStats.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            No tributes have crossed paths with a Kaiju yet.
          </p>
        ) : (
          <div className="divide-y divide-[#1E293B]">
            {sortedTributeStats.slice(0, 12).map((ts) => (
              <div
                key={ts.tributeId}
                className="py-2 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {onInspectTribute ? (
                    <button
                      type="button"
                      onClick={() => onInspectTribute(ts.tributeId)}
                      className="font-semibold text-[#F8FAFC] hover:text-[#D4AF37] transition-colors cursor-pointer truncate"
                    >
                      {ts.tributeName}
                    </button>
                  ) : (
                    <span className="font-semibold text-[#F8FAFC] truncate">
                      {ts.tributeName}
                    </span>
                  )}
                  <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                    D{ts.district}
                  </span>
                  {ts.killedByKaiju && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#F87171]">
                      <Skull className="w-3 h-3" />
                      {ts.killedByKaiju}
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-[#CBD5E1]">
                  {ts.rampageChecksSurvived} rampage · {ts.crossfiresSurvived} crossfire
                  {ts.kaijuInjuries > 0 ? ` · ${ts.kaijuInjuries} hurt` : ''}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
