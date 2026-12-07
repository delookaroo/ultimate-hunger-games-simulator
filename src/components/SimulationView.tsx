import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Heart,
  MapPin,
  Package,
  Shield,
  Skull,
  Swords,
  Wind,
} from 'lucide-react';
import { LOCATION_NAMES, LocationId, LogEntry, SimulationPage } from '../engine/types';
import { formatNameList } from '../engine/weaponsAndText';
import { PhaseBannerVisual } from './PhaseBannerVisual';

const LOCATION_ORDER: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

interface SimulationViewProps {
  pages: SimulationPage[];
  currentIndex: number;
  hideRoutineSustenance: boolean;
  onToggleHideRoutineSustenance: () => void;
  onPrevPage: () => void;
  onContinue: () => void;
  onSelectPage: (index: number) => void;
}

function getCategoryLabel(cat: LogEntry['category']): string {
  switch (cat) {
    case 'combat':
      return 'Combat';
    case 'movement':
      return 'Movement';
    case 'supply':
      return 'Supplies';
    case 'social':
      return 'Alliance';
    case 'hazard':
      return 'Hazard';
    case 'medical':
      return 'Medical';
    case 'sponsor':
      return 'Sponsor';
    default:
      return 'Arena';
  }
}

function CategoryIcon({ cat }: { cat: LogEntry['category'] }) {
  const cls = 'w-4 h-4 shrink-0';
  switch (cat) {
    case 'combat':
      return <Swords className={`${cls} text-[#EF4444]`} />;
    case 'movement':
      return <Wind className={`${cls} text-[#94A3B8]`} />;
    case 'supply':
      return <Package className={`${cls} text-[#D4AF37]`} />;
    case 'social':
      return <Heart className={`${cls} text-[#F472B6]`} />;
    case 'hazard':
      return <AlertTriangle className={`${cls} text-[#F59E0B]`} />;
    case 'medical':
      return <Skull className={`${cls} text-[#FB7185]`} />;
    case 'sponsor':
      return <Shield className={`${cls} text-[#38BDF8]`} />;
    default:
      return <Shield className={`${cls} text-[#94A3B8]`} />;
  }
}

function LogEntryRow({ entry }: { entry: LogEntry }) {
  return (
    <div className="py-3.5 first:pt-1 last:pb-1 flex gap-3.5">
      <div className="mt-0.5">
        <CategoryIcon cat={entry.category} />
      </div>
      <div className="space-y-1 min-w-0">
        <div className="text-xs text-[#94A3B8]">
          {getCategoryLabel(entry.category)}
        </div>
        <p className="text-sm sm:text-[15px] text-[#E6ECF2] leading-relaxed">
          {entry.text}
        </p>
      </div>
    </div>
  );
}

export const SimulationView: React.FC<SimulationViewProps> = ({
  pages,
  currentIndex,
  hideRoutineSustenance,
  onToggleHideRoutineSustenance,
  onPrevPage,
  onContinue,
  onSelectPage,
}) => {
  const [standingsOpen, setStandingsOpen] = useState(false);
  const [hideDeadTributes, setHideDeadTributes] = useState(false);
  const page = pages[currentIndex];
  const aliveCount = page.rosterSnapshot.filter((r) => r.alive).length;
  const deadCount = page.rosterSnapshot.length - aliveCount;
  const visibleStandings = hideDeadTributes
    ? page.rosterSnapshot.filter((r) => r.alive)
    : page.rosterSnapshot;

  const isEntryVisible = (entry: LogEntry) =>
    !hideRoutineSustenance || !entry.isRoutineSustenance;

  const hasLocationSections =
    (page.kind === 'day' || page.kind === 'night') &&
    Array.isArray(page.locationSections);

  const visibleIntroEntries = (page.introEntries ?? []).filter(isEntryVisible);
  const visibleLocationSections = (page.locationSections ?? [])
    .map((sec) => ({
      location: sec.location,
      entries: sec.entries.filter(isEntryVisible),
    }))
    .filter((sec) => sec.entries.length > 0);
  const visibleOutroEntries = (page.outroEntries ?? []).filter(isEntryVisible);
  const visibleFlatEntries = page.entries.filter(isEntryVisible);

  const visibleCount = hasLocationSections
    ? visibleIntroEntries.length +
      visibleLocationSections.reduce((sum, s) => sum + s.entries.length, 0) +
      visibleOutroEntries.length
    : visibleFlatEntries.length;
  const hiddenCount = Math.max(0, page.entries.length - visibleCount);

  return (
    <div className="space-y-6">
      {/* Phase Header Banner */}
      <section className="relative rounded-xl overflow-hidden border border-[#2A3441] bg-[#181F26]">
        <div className="relative h-44 sm:h-52 w-full">
          <PhaseBannerVisual page={page} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1419] via-[#0F1419]/70 to-[#0F1419]/25" />

          <div className="absolute inset-0 flex flex-col justify-end p-6">
            <div className="text-xs text-[#D4AF37] font-medium mb-1">
              Page {currentIndex + 1} · {aliveCount} of {page.rosterSnapshot.length} Tributes Remaining
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              {page.title}
            </h1>
            <p className="text-sm text-[#CBD5E1] mt-1">{page.subtitle}</p>
          </div>
        </div>

        {/* Timeline Controls */}
        <div className="px-6 py-3.5 bg-[#181F26] border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onPrevPage}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Page
            </button>

            <select
              aria-label="Jump to visited phase"
              value={currentIndex}
              onChange={(e) => onSelectPage(Number(e.target.value))}
              className="px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37] max-w-[220px]"
            >
              {pages.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {idx + 1}. {p.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Continue
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Fallen Page Special View */}
      {page.kind === 'fallen' ? (
        <div className="space-y-6">
          <section className="bg-[#181F26] border border-[#2A3441] rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[#F8FAFC]">
                {(page.fallenThisCycle?.length ?? 0) === 1
                  ? '1 cannon shot is heard in the distance.'
                  : `${page.fallenThisCycle?.length ?? 0} cannon shots are heard in the distance.`}
              </h2>
              <p className="text-sm text-[#94A3B8] mt-1">
                Fallen tributes from Day {page.dayNumber}, Night {page.dayNumber}, and any arena events during this cycle.
              </p>
            </div>

            {page.fallenThisCycle && page.fallenThisCycle.length > 0 ? (
              <div className="divide-y divide-[#2A3441] border-t border-[#2A3441]">
                {page.fallenThisCycle.map((d) => (
                  <div
                    key={d.tributeId}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-sm font-semibold text-[#F8FAFC]">
                        {d.name}
                      </span>
                      <span className="text-xs text-[#94A3B8] ml-2">
                        District {d.district} · {d.phaseLabel}
                      </span>
                    </div>
                    <p className="text-sm text-[#EF4444]">
                      Cause of death: {d.causeOfDeath}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#CBD5E1] py-3 border-t border-[#2A3441]">
                No tributes died during this day and night cycle.
              </p>
            )}

            {page.entries.length > 0 && (
              <div className="pt-4 border-t border-[#2A3441] space-y-2">
                {page.entries.map((entry) => (
                  <p key={entry.id} className="text-sm text-[#CBD5E1]">
                    {entry.text}
                  </p>
                ))}
              </div>
            )}
          </section>

          {/* District 1-12 Status & Kills Chart */}
          <section className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2A3441]">
              <h3 className="text-base font-bold text-[#F8FAFC]">
                Tribute Status & Kill Standings
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#2A3441] text-xs text-[#94A3B8]">
                    <th className="py-3 px-6 font-medium">District</th>
                    <th className="py-3 px-4 font-medium">Tribute</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Kills</th>
                    <th className="py-3 px-6 font-medium">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A3441]">
                  {page.rosterSnapshot.map((r) => (
                    <tr
                      key={r.id}
                      className={r.alive ? 'text-[#E6ECF2]' : 'text-[#64748B]'}
                    >
                      <td className="py-3 px-6 font-mono tabular-nums text-xs">
                        District {r.district}
                      </td>
                      <td className="py-3 px-4 font-semibold">{r.name}</td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            r.alive
                              ? 'text-[#10B981] font-medium'
                              : 'text-[#EF4444] font-medium'
                          }
                        >
                          {r.alive ? 'Alive' : 'Deceased'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right">
                        {r.kills}
                      </td>
                      <td className="py-3 px-6 text-xs">
                        {r.alive
                          ? `${LOCATION_NAMES[r.location]} · ${r.weaponName}${r.weaponPoisoned ? ' (Poisoned)' : ''}${r.armorName !== 'None' ? ` · ${r.armorName}` : ''}${r.hasWaterFilter ? ' · Water Filter' : ''}${r.injuryCount > 0 ? ` · ${r.injuryCount} critical ${r.injuryCount === 1 ? 'injury' : 'injuries'}${r.injuryLabels.length > 0 ? ` (${r.injuryLabels.join(', ')})` : ''}` : ''}`
                          : r.causeOfDeath ?? 'Deceased'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        /* Normal Event / Day / Night / Bloodbath Chronicle + Sidebar Standings */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Chronicle Log */}
          <section className="lg:col-span-2 bg-[#181F26] border border-[#2A3441] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2A3441]">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  Arena Chronicle
                </h2>
                <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                  {visibleCount} {visibleCount === 1 ? 'event' : 'events'}
                  {hiddenCount > 0 ? ` · ${hiddenCount} hidden` : ''}
                </span>
              </div>

              <button
                type="button"
                onClick={onToggleHideRoutineSustenance}
                aria-pressed={hideRoutineSustenance}
                title="Hide routine messages about hunting for food/water, purifying supplies, eating/drinking, and rationing"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hideRoutineSustenance
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                    : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                }`}
              >
                {hideRoutineSustenance ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                {hideRoutineSustenance ? 'Food & Water Hidden' : 'Hide Food & Water'}
              </button>
            </div>

            {page.entries.length === 0 ? (
              <p className="text-sm text-[#94A3B8] py-4">
                The arena remains quiet throughout this phase.
              </p>
            ) : visibleCount === 0 ? (
              <p className="text-sm text-[#94A3B8] py-4">
                All {page.entries.length} events in this phase are routine food and water messages (hidden by your filter).
              </p>
            ) : hasLocationSections ? (
              <div className="space-y-5">
                {visibleIntroEntries.length > 0 && (
                  <div className="divide-y divide-[#2A3441] pb-2 border-b border-[#2A3441]">
                    {visibleIntroEntries.map((entry) => (
                      <LogEntryRow key={entry.id} entry={entry} />
                    ))}
                  </div>
                )}

                {visibleLocationSections.map((section) => (
                  <div
                    key={section.location}
                    className="rounded-lg border border-[#2A3441] bg-[#0F1419]/60 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-[#131920] border-b border-[#2A3441] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                        <h3 className="text-sm font-bold text-[#F8FAFC]">
                          {LOCATION_NAMES[section.location]}
                        </h3>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                        {section.entries.length}{' '}
                        {section.entries.length === 1 ? 'event' : 'events'}
                      </span>
                    </div>
                    <div className="px-4 py-2 divide-y divide-[#2A3441]">
                      {section.entries.map((entry) => (
                        <LogEntryRow key={entry.id} entry={entry} />
                      ))}
                    </div>
                  </div>
                ))}

                {visibleOutroEntries.length > 0 && (
                  <div className="divide-y divide-[#2A3441] pt-2 border-t border-[#2A3441]">
                    {visibleOutroEntries.map((entry) => (
                      <LogEntryRow key={entry.id} entry={entry} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#2A3441]">
                {visibleFlatEntries.map((entry) => (
                  <LogEntryRow key={entry.id} entry={entry} />
                ))}
              </div>
            )}
          </section>

          {/* Compact Standings Snapshot (Hidden by default to prevent spoilers) */}
          <aside className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setStandingsOpen((v) => !v)}
              aria-expanded={standingsOpen}
              className={`w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#1E2730] transition-colors cursor-pointer ${
                standingsOpen ? 'border-b border-[#2A3441]' : ''
              }`}
            >
              <div>
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Arena Standings
                </h2>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  {standingsOpen
                    ? 'Click to hide standings, teams, romances & locations'
                    : 'Hidden by default to avoid spoilers'}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                {standingsOpen && (
                  <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
                    {aliveCount} Alive
                  </span>
                )}
                {standingsOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#CBD5E1]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#CBD5E1]" />
                )}
              </div>
            </button>

            {standingsOpen && (
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#2A3441]">
                  <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                    {visibleStandings.length} shown
                    {hideDeadTributes && deadCount > 0 ? ` · ${deadCount} hidden` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHideDeadTributes((v) => !v)}
                    aria-pressed={hideDeadTributes}
                    title="Hide deceased tributes from Arena Standings"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hideDeadTributes
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F5D76E]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {hideDeadTributes ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    {hideDeadTributes ? 'Dead Tributes Hidden' : 'Hide Dead Tributes'}
                  </button>
                </div>

                {visibleStandings.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-2">
                    No living tributes remaining.
                  </p>
                ) : (
                  <div className="divide-y divide-[#2A3441] max-h-[600px] overflow-y-auto pr-1">
                    {visibleStandings.map((r) => (
                      <div
                        key={r.id}
                        className={`py-2.5 first:pt-0 flex items-start justify-between gap-2 text-xs ${
                          r.alive ? 'text-[#E6ECF2]' : 'text-[#64748B]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">
                            D{r.district} · {r.name}
                          </div>
                          <div className="text-[#94A3B8] mt-0.5 truncate">
                            {r.alive
                              ? `${LOCATION_NAMES[r.location]} · ${r.weaponName}${r.weaponPoisoned ? ' (Poisoned)' : ''}${r.hasWaterFilter ? ' · Water Filter' : ''}${r.teamLeaderName ? ` · Team ${r.teamLeaderName}` : ''}`
                              : `Deceased · ${r.causeOfDeath ?? 'Killed'}`}
                          </div>
                          {r.alive && r.injuryCount > 0 && (
                            <div className="text-[#F59E0B] mt-0.5 leading-snug">
                              {r.injuryCount} critical {r.injuryCount === 1 ? 'injury' : 'injuries'} ({r.injuryLabels.join(', ')})
                            </div>
                          )}
                        </div>
                        <div className="font-mono tabular-nums shrink-0 text-right">
                          <div>{r.kills} K</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Current Teams in Play */}
                <div className="pt-4 border-t border-[#2A3441] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Current Teams
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {(page.teamsSnapshot ?? []).length} Active
                    </span>
                  </div>

                  {(page.teamsSnapshot ?? []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No active teams in play.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#2A3441]">
                      {(page.teamsSnapshot ?? []).map((team) => {
                        const formattedMembers = team.memberNames.map((name, i) =>
                          i === 0 ? `${name} (Leader)` : name
                        );
                        return (
                          <div
                            key={team.id}
                            className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#E6ECF2] truncate">
                                Team {team.leaderName}
                              </span>
                              <span className="font-mono tabular-nums text-[#D4AF37] shrink-0">
                                {team.memberNames.length} Members
                              </span>
                            </div>
                            <div className="text-[#94A3B8] leading-snug">
                              {LOCATION_NAMES[team.location]} ·{' '}
                              {formatNameList(formattedMembers)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Current Romances in Play */}
                <div className="pt-4 border-t border-[#2A3441] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Current Romances
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {(page.romancesSnapshot ?? []).length} Active
                    </span>
                  </div>

                  {(page.romancesSnapshot ?? []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No active romances in play.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#2A3441]">
                      {(page.romancesSnapshot ?? []).map((rom) => (
                        <div
                          key={rom.id}
                          className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-0.5"
                        >
                          <div className="font-semibold text-[#F472B6] truncate">
                            {rom.tributeAName} &amp; {rom.tributeBName}
                          </div>
                          <div className="text-[#94A3B8]">
                            District {rom.districtA} &amp; District {rom.districtB}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tribute Locations at End of Phase */}
                <div className="pt-4 border-t border-[#2A3441] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">
                      Locations
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                      {aliveCount} Placed
                    </span>
                  </div>

                  <div className="divide-y divide-[#2A3441]">
                    {LOCATION_ORDER.map((loc) => {
                      const here = page.rosterSnapshot.filter(
                        (r) => r.alive && r.location === loc
                      );
                      return (
                        <div
                          key={loc}
                          className="py-2.5 first:pt-0 last:pb-0 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#E6ECF2]">
                              {LOCATION_NAMES[loc]}
                            </span>
                            <span className="font-mono tabular-nums text-[#D4AF37] shrink-0">
                              {here.length}{' '}
                              {here.length === 1 ? 'Tribute' : 'Tributes'}
                            </span>
                          </div>
                          {here.length === 0 ? (
                            <div className="text-[#64748B]">None</div>
                          ) : (
                            <div className="text-[#94A3B8] leading-snug">
                              {here.map((r) => r.name).join(', ')}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onPrevPage}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous Page
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap cursor-pointer"
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
