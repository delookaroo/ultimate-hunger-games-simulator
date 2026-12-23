import React, { useEffect } from 'react';
import {
  Activity,
  Award,
  Flame,
  Heart,
  Package,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { LOCATION_NAMES, TributeSnapshot } from '../engine/types';
import { POWER_MECHANIC_META, PowerMechanicId } from '../engine/specialBiomeSystems';
import { DRAGON_MECHANIC_META, DragonMechanicId } from '../engine/dragonRiderSystem';
import { MonsterElementIcon, getElementVisual } from './MonsterAndKaijuIcons';
import {
  getMonsterStageDescription,
  getMoveElementByName,
} from '../engine/monsterTamerCatalog';
import { TributeAvatar } from './TributeAvatar';

interface TributeInspectorModalProps {
  tribute: TributeSnapshot | null;
  onClose: () => void;
  onSpotlight?: (tributeId: string) => void;
}

export const TributeCardBody: React.FC<{ tribute: TributeSnapshot }> = ({ tribute }) => {
  const totalFood = Math.round((tribute.treatedFood + tribute.untreatedFood) * 10) / 10;
  const totalWater = Math.round((tribute.treatedWater + tribute.untreatedWater) * 10) / 10;

  const statRows: { label: string; current: number; base: number }[] = [
    { label: 'STR', current: tribute.str, base: tribute.initialStr },
    { label: 'DEX', current: tribute.dex, base: tribute.initialDex },
    { label: 'INT', current: tribute.int, base: tribute.initialInt },
    { label: 'CHA', current: tribute.cha, base: tribute.initialCha },
  ];

  const medicalItems: { label: string; count: number }[] = [
    { label: 'Bandages', count: tribute.bandages },
    { label: 'Medicinal Herbs', count: tribute.medicinalHerbs },
    { label: 'Ointment', count: tribute.ointment },
    { label: 'Antibiotics', count: tribute.antibiotics },
    { label: 'Antipsychotics', count: tribute.antipsychotics },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-5 text-sm">

          {tribute.alive && tribute.hasCapitolBounty && (
            <div className="p-3.5 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/50 text-xs text-[#FECACA] flex items-start gap-2.5">
              <Skull className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#FCA5A5]">Capitol Bounty Active: </span>
                {tribute.capitolBountyReason ?? 'Priority Target'} — 2× teammate betrayal risk,
                halved alliance persuasion odds, reduced sparing odds, plus +5 popularity and a
                sponsor fund payout equal to the donation threshold to whoever eliminates this
                tribute.
              </div>
            </div>
          )}

          {!tribute.alive && tribute.causeOfDeath && (
            <div className="p-3.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-xs text-[#FECACA] flex items-start gap-2.5">
              <Skull className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#F8FAFC]">Cause of Death: </span>
                {tribute.causeOfDeath}
              </div>
            </div>
          )}

          {/* Core Stats + Popularity */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            {statRows.map((s) => {
              const penalized = s.current < s.base;
              return (
                <div
                  key={s.label}
                  className="p-3 rounded-lg bg-[#0F1419] border border-[#2A3441] text-center"
                >
                  <div className="text-[11px] text-[#94A3B8] font-medium">{s.label}</div>
                  <div
                    className={`mt-1 text-lg font-mono tabular-nums font-bold ${
                      penalized ? 'text-[#F87171]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {s.current}
                    {penalized && (
                      <span className="text-xs font-normal text-[#64748B] ml-1">
                        /{s.base}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            <div className="p-3 rounded-lg bg-[#0F1419] border border-[#2A3441] text-center">
              <div className="text-[11px] text-[#94A3B8] font-medium">Popularity</div>
              <div className="mt-1 text-lg font-mono tabular-nums font-bold text-[#D4AF37]">
                {tribute.popularity}
              </div>
              {tribute.spotlightPopularityBonus > 0 && (
                <div className="text-[10px] font-mono tabular-nums text-[#F59E0B]">
                  +{tribute.spotlightPopularityBonus} spotlight
                </div>
              )}
            </div>
            <div className="p-3 rounded-lg bg-[#0F1419] border border-[#2A3441] text-center">
              <div className="text-[11px] text-[#94A3B8] font-medium">Sponsor Fund</div>
              <div className="mt-1 text-lg font-mono tabular-nums font-bold text-[#38BDF8]">
                {tribute.donationFund}
              </div>
            </div>
          </div>

          {/* Arctic Horror Station: Assimilated Thing Dossier */}
          {tribute.isAssimilatedThing && (
            <div className="p-4 rounded-lg bg-[#181F26] border border-[#E879F9]/55 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F5D0FE]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E879F9] shrink-0" />
                  <span>Outpost 31 · Assimilated Thing Dossier</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {tribute.thingIsPatientZero && (
                    <span className="px-2 py-0.5 rounded bg-[#D946EF]/25 border border-[#E879F9]/70 text-[10px] font-mono font-bold uppercase tracking-wider text-[#F5D0FE]">
                      Patient Zero
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-[#0F1419] border border-[#E879F9]/50 text-[10px] font-mono font-bold uppercase tracking-wider text-[#F0ABFC]">
                    {tribute.thingUntracked
                      ? 'Escaped Into Ice'
                      : tribute.thingExposed
                      ? 'Exposed Monster'
                      : 'Covert Imitation'}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded bg-[#0F1419] border border-[#2A3441] space-y-0.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    Assimilated When
                  </div>
                  <div className="text-[#F8FAFC] font-medium">
                    {tribute.thingAssimilatedWhen ?? 'Pre-Game (Patient Zero)'}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-[#0F1419] border border-[#2A3441] space-y-0.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    Organism Record
                  </div>
                  <div className="text-[#F8FAFC] font-mono tabular-nums font-medium">
                    {tribute.thingAssimilationCount ?? 0} assimilation
                    {(tribute.thingAssimilationCount ?? 0) === 1 ? '' : 's'} ·{' '}
                    {tribute.thingKillsCount ?? 0} kill
                    {(tribute.thingKillsCount ?? 0) === 1 ? '' : 's'} as a Thing
                  </div>
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#0F1419] border border-[#2A3441] text-xs space-y-1">
                <div className="text-[#CBD5E1]">
                  <span className="font-semibold text-[#F8FAFC]">How Assimilated: </span>
                  {tribute.thingAssimilatedHow ?? 'Infiltrated Outpost 31 before lockdown'}
                  {tribute.thingAssimilatedByName
                    ? ` (by ${tribute.thingAssimilatedByName})`
                    : ''}
                </div>
                {tribute.thingExposed && (
                  <div className="text-[#FCA5A5]">
                    <span className="font-semibold text-[#F8FAFC]">Exposed: </span>
                    {tribute.thingExposedWhen ?? 'During simulation'}
                    {tribute.thingExposedHow ? ` — ${tribute.thingExposedHow}` : ''}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Superpowers, Bonded Dragon, or Bonded Dark Monster Profile */}
          {(tribute.powerName || tribute.partnerMonsterName) && (
            <div className="p-4 rounded-lg bg-[#0D1622] border border-[#38BDF8]/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7DD3FC]">
                  {tribute.partnerMonsterName ? (
                    <>
                      <span className={getElementVisual(tribute.partnerMonsterElement ?? 'Pyroclast').textClass}>
                        <MonsterElementIcon element={tribute.partnerMonsterElement ?? 'Pyroclast'} className="w-4 h-4" />
                      </span>
                      <span className="text-[#F8FAFC]">Tamer Monster Squad ({tribute.monsterParty?.length ?? 1}/6)</span>
                    </>
                  ) : tribute.dragonName ? (
                    <>
                      <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span className="text-[#FDE68A]">Bonded Dragon Profile</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span>Superpowers &amp; Ability Profile</span>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {tribute.partnerMonsterElement && (() => {
                    const elVis = getElementVisual(tribute.partnerMonsterElement);
                    const secVis = tribute.partnerMonsterSecondaryElement
                      ? getElementVisual(tribute.partnerMonsterSecondaryElement)
                      : null;
                    return (
                      <>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider ${elVis.pillClass}`}>
                          <MonsterElementIcon element={tribute.partnerMonsterElement} className="w-3 h-3" />
                          {tribute.partnerMonsterElement}
                        </span>
                        {secVis && (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider ${secVis.pillClass}`}>
                            <MonsterElementIcon element={tribute.partnerMonsterSecondaryElement!} className="w-3 h-3" />
                            {tribute.partnerMonsterSecondaryElement}
                          </span>
                        )}
                      </>
                    );
                  })()}
                  {tribute.partnerMonsterRarity && (
                    <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[10px] font-mono font-bold text-[#F5D76E]">
                      {tribute.partnerMonsterRarity}
                    </span>
                  )}
                  {tribute.comicAlignment && (
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider ${
                        tribute.comicAlignment === 'hero'
                          ? 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]'
                          : tribute.comicAlignment === 'villain'
                          ? 'bg-[#EF4444]/15 border-[#EF4444]/50 text-[#FCA5A5]'
                          : 'bg-[#A855F7]/15 border-[#C084FC]/50 text-[#E9D5FF]'
                      }`}
                    >
                      {tribute.comicAlignment === 'hero'
                        ? 'Hero'
                        : tribute.comicAlignment === 'villain'
                        ? 'Villain'
                        : 'Anti-Hero'}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/50 text-[11px] font-mono tabular-nums font-bold text-[#7DD3FC]">
                    {tribute.partnerMonsterName
                      ? `Lv.${tribute.partnerMonsterLevel ?? 1} · Stg ${tribute.partnerMonsterStage ?? 1}`
                      : `Power Lv ${tribute.powerLevel ?? 0}/12`}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#F8FAFC]">
                    {tribute.partnerMonsterName
                      ? `${tribute.partnerMonsterName}${tribute.partnerMonsterEpithet ? ` — ${tribute.partnerMonsterEpithet}` : ''}`
                      : tribute.dragonName
                      ? `${tribute.dragonName} — ${tribute.powerName}`
                      : tribute.powerName}
                  </span>
                  {tribute.powerCategory && !tribute.partnerMonsterName && (
                    <span className="text-[11px] font-mono text-[#94A3B8]">
                      · {tribute.powerCategory}
                    </span>
                  )}
                </div>
                {tribute.partnerMonsterId && (
                  <p className="text-[11px] text-[#CBD5E1] leading-snug italic">
                    {getMonsterStageDescription(tribute.partnerMonsterId, tribute.partnerMonsterStage ?? 1)}
                  </p>
                )}
                {tribute.partnerMonsterStats && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5 font-mono text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#FCA5A5]">
                      ATK {tribute.partnerMonsterStats.atk}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#93C5FD]">
                      DEF {tribute.partnerMonsterStats.def}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#6EE7B7]">
                      SPD {tribute.partnerMonsterStats.spd}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#C4B5FD]">
                      SPEC {tribute.partnerMonsterStats.spec}
                    </span>
                  </div>
                )}
                {tribute.partnerMonsterSignatureMove && (
                  <div className="text-[11px] text-[#FDE68A] leading-snug">
                    <span className="font-semibold">Signature Move:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterSignatureMove}</span>
                  </div>
                )}
                {tribute.partnerMonsterMechanicName && (
                  <div className="text-[11px] text-[#7DD3FC] leading-snug">
                    <span className="font-semibold">Unique Tribute Synergy ({tribute.partnerMonsterMechanicName}):</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterMechanicDesc}</span>
                  </div>
                )}
                {tribute.partnerMonsterStrengths && (
                  <div className="text-[11px] text-[#6EE7B7] leading-snug">
                    <span className="font-semibold">Strengths:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterStrengths}</span>
                  </div>
                )}
                {tribute.partnerMonsterWeaknesses && (
                  <div className="text-[11px] text-[#FCA5A5] leading-snug">
                    <span className="font-semibold">Weaknesses:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.partnerMonsterWeaknesses}</span>
                  </div>
                )}

                {/* Full 6-Slot Monster Squad + Capture Orb Belt + Blood Badges */}
                {tribute.monsterParty && tribute.monsterParty.length > 0 && (
                  <div className="pt-2 border-t border-[#2A3441] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#F8FAFC]">
                        Active Belt Roster ({tribute.monsterParty.filter((m) => m.alive).length}/{tribute.monsterParty.length} Ready · Max 6)
                      </span>
                      {tribute.captureOrbs && (
                        <span className="font-mono text-[10px] text-[#CBD5E1]">
                          Snare: <strong className="text-[#F8FAFC]">{tribute.captureOrbs.snare}</strong> · Dread:{' '}
                          <strong className="text-[#F59E0B]">{tribute.captureOrbs.dread}</strong> · Apex:{' '}
                          <strong className="text-[#C084FC]">{tribute.captureOrbs.apex}</strong>
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {tribute.monsterParty.map((mon, idx) => {
                        const vis = getElementVisual(mon.element);
                        const secVis = mon.secondaryElement ? getElementVisual(mon.secondaryElement) : null;
                        return (
                          <div
                            key={mon.uid}
                            className={`rounded-lg border p-2.5 space-y-1 ${
                              mon.alive
                                ? 'bg-[#0F1419] border-[#2A3441]'
                                : 'bg-[#0F1419]/60 border-[#2A3441]/60 opacity-75'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={`shrink-0 ${vis.textClass}`}>
                                  <MonsterElementIcon element={mon.element} className="w-3.5 h-3.5" />
                                </span>
                                {secVis && (
                                  <span className={`shrink-0 ${secVis.textClass}`}>
                                    <MonsterElementIcon element={mon.secondaryElement!} className="w-3 h-3" />
                                  </span>
                                )}
                                <span className="text-xs font-bold text-[#F8FAFC] truncate">
                                  {idx === 0 ? '★ ' : ''}
                                  {mon.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-[#CBD5E1] shrink-0">
                                Lv.{mon.level}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1 text-[9.5px] font-mono">
                              <span className={`px-1 py-0.2 rounded border ${vis.pillClass}`}>
                                {mon.element}{mon.secondaryElement ? `/${mon.secondaryElement}` : ''}
                              </span>
                              <span className="px-1 py-0.2 rounded bg-[#181F26] border border-[#2A3441] text-[#F5D76E]">
                                {mon.rarity}
                              </span>
                              <span className="px-1 py-0.2 rounded bg-[#181F26] border border-[#2A3441] text-[#94A3B8]">
                                {mon.maxStage <= 1 ? '1-Form' : `Stg ${mon.stage}/${mon.maxStage}`}
                              </span>
                              <span
                                className={`px-1 py-0.2 rounded border ${
                                  mon.loyalty >= 65
                                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                                    : mon.loyalty >= 38
                                    ? 'bg-amber-500/10 border-amber-500/35 text-amber-300'
                                    : 'bg-rose-500/15 border-rose-500/45 text-rose-300'
                                }`}
                              >
                                Loy {mon.loyalty}%
                              </span>
                              {mon.corrupted && (
                                <span className="px-1 py-0.2 rounded bg-purple-500/20 border border-purple-500/50 text-purple-300 font-bold">
                                  Shadow
                                </span>
                              )}
                              {!mon.alive && (
                                <span className="px-1 py-0.2 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300">
                                  KO (Revives Night)
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#CBD5E1] leading-snug">
                              {getMonsterStageDescription(mon.speciesId, mon.stage)}
                            </p>
                            {mon.moves.length > 0 && (
                              <div className="text-[10px] text-[#94A3B8] leading-snug">
                                <span>Moves: </span>
                                {mon.moves.map((mv, mIdx) => {
                                  const mvEl = getMoveElementByName(mv, mon.speciesId);
                                  const mvClass = mvEl ? getElementVisual(mvEl).textClass : 'text-white';
                                  return (
                                    <React.Fragment key={`${mon.uid}_mv_${mIdx}`}>
                                      {mIdx > 0 && <span className="text-[#475569]"> · </span>}
                                      <span className={`font-medium ${mvClass}`}>{mv}</span>
                                    </React.Fragment>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {( (tribute.bloodBadges?.length ?? 0) > 0 || (tribute.wildMonstersCaught ?? 0) > 0 || (tribute.rocketeersDefeated ?? 0) > 0 ) && (
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-[#CBD5E1] pt-1">
                        {(tribute.bloodBadges?.length ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/45 text-rose-300 font-semibold">
                            Badges: {tribute.bloodBadges!.join(', ')}
                          </span>
                        )}
                        {(tribute.wildMonstersCaught ?? 0) > 0 && (
                          <span className="text-[#94A3B8]">Caught: {tribute.wildMonstersCaught}</span>
                        )}
                        {(tribute.legendariesCaught ?? 0) > 0 && (
                          <span className="text-[#F5D76E] font-bold">Legendaries: {tribute.legendariesCaught}</span>
                        )}
                        {(tribute.rocketeersDefeated ?? 0) > 0 && (
                          <span className="text-[#94A3B8]">Rocketeers Slain: {tribute.rocketeersDefeated}</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {!tribute.partnerMonsterName && tribute.powerDescription && (
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {tribute.powerDescription}
                  </p>
                )}
                {tribute.dragonStrengths && (
                  <div className="text-[11px] text-[#6EE7B7] leading-snug pt-0.5">
                    <span className="font-semibold">Strengths:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.dragonStrengths}</span>
                  </div>
                )}
                {tribute.dragonWeaknesses && (
                  <div className="text-[11px] text-[#FCA5A5] leading-snug">
                    <span className="font-semibold">Weaknesses:</span>{' '}
                    <span className="text-[#CBD5E1]">{tribute.dragonWeaknesses}</span>
                  </div>
                )}
                {tribute.powerMechanicId &&
                  (POWER_MECHANIC_META[tribute.powerMechanicId as PowerMechanicId] ||
                    DRAGON_MECHANIC_META[tribute.powerMechanicId as DragonMechanicId]) && (
                    <div className="text-[11px] text-[#FDE68A] leading-snug pt-0.5">
                      <span className="font-semibold text-[#F59E0B]">
                        {(
                          POWER_MECHANIC_META[tribute.powerMechanicId as PowerMechanicId] ??
                          DRAGON_MECHANIC_META[tribute.powerMechanicId as DragonMechanicId]
                        ).label}
                        :
                      </span>{' '}
                      <span className="text-[#CBD5E1]">
                        {(
                          POWER_MECHANIC_META[tribute.powerMechanicId as PowerMechanicId] ??
                          DRAGON_MECHANIC_META[tribute.powerMechanicId as DragonMechanicId]
                        ).summary}
                      </span>
                    </div>
                  )}
              </div>

              {tribute.secondaryPowerName && (
                <div className="pt-2.5 border-t border-[#1E293B] space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#A855F7]/20 border border-[#C084FC]/50 text-[#E9D5FF]">
                      Secondary Power
                    </span>
                    <span className="text-sm font-bold text-[#E9D5FF]">
                      {tribute.secondaryPowerName}
                    </span>
                    {tribute.secondaryPowerCategory && (
                      <span className="text-[11px] font-mono text-[#94A3B8]">
                        · {tribute.secondaryPowerCategory}
                      </span>
                    )}
                  </div>
                  {tribute.secondaryPowerDescription && (
                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                      {tribute.secondaryPowerDescription}
                    </p>
                  )}
                  {tribute.secondaryPowerMechanicId &&
                    POWER_MECHANIC_META[tribute.secondaryPowerMechanicId as PowerMechanicId] && (
                      <div className="text-[11px] text-[#FDE68A] leading-snug pt-0.5">
                        <span className="font-semibold text-[#F59E0B]">
                          {POWER_MECHANIC_META[tribute.secondaryPowerMechanicId as PowerMechanicId].label}:
                        </span>{' '}
                        <span className="text-[#CBD5E1]">
                          {POWER_MECHANIC_META[tribute.secondaryPowerMechanicId as PowerMechanicId].summary}
                        </span>
                      </div>
                    )}
                </div>
              )}

              {(tribute.comicArtifactName ||
                tribute.archNemesisName ||
                tribute.discoveredWeaknessTargetName) && (
                <div className="pt-2.5 border-t border-[#1E293B] space-y-1.5 text-xs">
                  {tribute.comicArtifactName && (
                    <div className="text-[#FDE68A]">
                      <span className="font-semibold text-[#FBBF24]">Iconic Relic:</span>{' '}
                      <span className="font-bold text-[#FEF3C7]">{tribute.comicArtifactName}</span>
                      {tribute.comicArtifactDesc ? (
                        <span className="text-[#CBD5E1]"> — {tribute.comicArtifactDesc}</span>
                      ) : null}
                    </div>
                  )}
                  {tribute.archNemesisName && (
                    <div className="text-[#FCA5A5]">
                      <span className="font-semibold text-[#F87171]">Arch-Nemesis:</span>{' '}
                      <span className="text-[#F8FAFC] font-medium">{tribute.archNemesisName}</span>{' '}
                      <span className="text-[#94A3B8]">(+1.5 rematch ferocity)</span>
                    </div>
                  )}
                  {tribute.discoveredWeaknessTargetName && (
                    <div className="text-[#7DD3FC]">
                      <span className="font-semibold text-[#38BDF8]">Contingency File:</span>{' '}
                      <span className="text-[#F8FAFC] font-medium">
                        {tribute.discoveredWeaknessTargetName}
                      </span>{' '}
                      <span className="text-[#CBD5E1]">
                        ({tribute.discoveredWeaknessLabel ?? 'secret weakness'} · +3.5 counter)
                      </span>
                    </div>
                  )}
                </div>
              )}

              {tribute.powerEvolutions && tribute.powerEvolutions.length > 0 && (
                <div className="pt-2.5 border-t border-[#1E293B] space-y-1">
                  <div className="text-[11px] font-semibold text-[#D4AF37]">
                    Event-Driven Evolutions ({tribute.powerEvolutions.length})
                  </div>
                  <ul className="space-y-0.5 text-[11px] text-[#CBD5E1] list-disc pl-4">
                    {tribute.powerEvolutions.map((evo, idx) => (
                      <li key={idx}>{evo}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Equipment & Supplies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Shield className="w-3.5 h-3.5 text-[#D4AF37]" />
                Gear &amp; Loadout
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Weapon</span>
                  <span className="text-[#F8FAFC] font-medium text-right">
                    {tribute.weaponName}
                    {tribute.weaponPoisoned ? ' (Poisoned)' : ''}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Armor</span>
                  <span className="text-[#F8FAFC] font-medium text-right">
                    {tribute.armorName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Trap</span>
                  <span className="text-[#F8FAFC] font-medium capitalize text-right">
                    {tribute.trap ?? 'None'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Water Filter</span>
                  <span className="text-[#F8FAFC] font-medium text-right">
                    {tribute.hasWaterFilter ? 'Yes' : 'No'}
                  </span>
                </div>
                {tribute.haloVehicleName && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#94A3B8]">Vehicle</span>
                      <span className="text-[#38BDF8] font-medium text-right">
                        {tribute.haloVehicleName} ({tribute.haloVehicleDamage ?? 0}/3 Hull Dmg)
                      </span>
                    </div>
                    {(tribute.haloVehicleMaxCrew ?? 1) > 1 &&
                      tribute.haloVehicleCrew &&
                      tribute.haloVehicleCrew.length > 0 && (
                        <div className="flex flex-col gap-1 pl-2.5 border-l border-[#38BDF8]/35 my-0.5">
                          <span className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                            Vehicle Crew ({tribute.haloVehicleCrew.length}/{tribute.haloVehicleMaxCrew})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {tribute.haloVehicleCrew.map((member) => (
                              <span
                                key={member.id}
                                className={`text-xs px-1.5 py-0.5 rounded border ${
                                  member.isSelf
                                    ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#E0F2FE] font-semibold'
                                    : 'bg-[#0F172A]/80 border-[#334155] text-[#CBD5E1]'
                                }`}
                              >
                                {member.name} — {member.role}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                  </>
                )}
                {tribute.haloEnergyShieldUp !== undefined && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">MJOLNIR Shield</span>
                    <span
                      className={`font-medium text-right ${
                        tribute.haloEnergyShieldUp ? 'text-[#38BDF8]' : 'text-[#F59E0B]'
                      }`}
                    >
                      {tribute.haloEnergyShieldUp ? 'Charged (Active)' : 'Depleted (Recharging)'}
                    </span>
                  </div>
                )}
                {tribute.haloGrenades && tribute.haloGrenades.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Grenades</span>
                    <span className="text-[#F5D76E] font-medium text-right">
                      {tribute.haloGrenades.join(', ')}
                    </span>
                  </div>
                )}
                {tribute.haloEquipment && tribute.haloEquipment.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Equipment</span>
                    <span className="text-[#6EE7B7] font-medium text-right">
                      {tribute.haloEquipment.join(', ')}
                    </span>
                  </div>
                )}
                {(tribute.haloOvershield || (tribute.haloActiveCamoTurns ?? 0) > 0) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Forerunner Tech</span>
                    <span className="text-[#C084FC] font-medium text-right">
                      {[
                        tribute.haloOvershield ? 'Overshield (+4)' : null,
                        (tribute.haloActiveCamoTurns ?? 0) > 0
                          ? `Active Camo (${tribute.haloActiveCamoTurns}t)`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Package className="w-3.5 h-3.5 text-[#D4AF37]" />
                Supplies &amp; Medical
              </div>
              <div className="space-y-1.5 text-xs font-mono tabular-nums">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] font-sans">Food</span>
                  <span className="text-[#F8FAFC]">
                    {totalFood} lb ({tribute.treatedFood} treated · {tribute.untreatedFood} raw)
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] font-sans">Water</span>
                  <span className="text-[#F8FAFC]">
                    {totalWater} gal ({tribute.treatedWater} clean · {tribute.untreatedWater} raw)
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] font-sans">Medical</span>
                  <span className="text-[#F8FAFC] font-sans text-right">
                    {medicalItems.length > 0
                      ? medicalItems.map((m) => `${m.label} ×${m.count}`).join(', ')
                      : 'None'}
                  </span>
                </div>
                {tribute.nightlockBerries > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8] font-sans">Nightlock Berries</span>
                    <span className="text-[#C084FC]">
                      ×{tribute.nightlockBerries} ({tribute.knowsNightlock ? 'Recognized' : 'Unknown'})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Survival Meters & Critical Injuries */}
          <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Activity className="w-3.5 h-3.5 text-[#D4AF37]" />
                Vital Signs &amp; Critical Injuries
              </div>
              <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                Hunger {tribute.hunger}/{tribute.hungerThreshold} · Thirst {tribute.thirst}/{tribute.thirstThreshold} · Insanity {tribute.insanityPoints}/{tribute.insanityThreshold}
              </span>
            </div>

            {tribute.injuryDetails.length === 0 ? (
              <p className="text-xs text-[#10B981]">No active critical injuries.</p>
            ) : (
              <div className="divide-y divide-[#2A3441]">
                {tribute.injuryDetails.map((inj, idx) => (
                  <div
                    key={`${inj.label}_${idx}`}
                    className="py-2 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-[#FCA5A5] capitalize">
                        {inj.label}
                      </span>
                      {inj.isBandaged && (
                        <span className="ml-2 text-[#10B981]">· Bandaged</span>
                      )}
                      {inj.causedByName && (
                        <span className="ml-2 text-[#94A3B8]">
                          · Inflicted by {inj.causedByName}
                        </span>
                      )}
                    </div>
                    {typeof inj.daysRemaining === 'number' && (
                      <span className="font-mono tabular-nums text-[#CBD5E1]">
                        {inj.daysRemaining}d remaining
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Social, Romances, Grudges & Kills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                <Users className="w-3.5 h-3.5 text-[#D4AF37]" />
                Social Standing &amp; Deeds
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Alliance</span>
                  <span className="text-[#F8FAFC] text-right">
                    {tribute.teamLeaderName ? `Team ${tribute.teamLeaderName}` : 'Solo'}
                  </span>
                </div>
                {tribute.currentAllyNames && tribute.currentAllyNames.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Current Allies</span>
                    <span className="text-[#CBD5E1] text-right">
                      {tribute.currentAllyNames.join(', ')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] inline-flex items-center gap-1">
                    <Heart className="w-3 h-3 text-[#F472B6]" />
                    Romance
                  </span>
                  <span className="text-[#F8FAFC] text-right">
                    {tribute.loverName ?? 'None'}
                  </span>
                </div>
                {tribute.secretAffairNames.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Secret Affairs</span>
                    <span className="text-[#FBBF24] text-right">
                      {tribute.secretAffairNames.join(', ')}
                    </span>
                  </div>
                )}
                {tribute.bloodOathPartnerName && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">
                      {tribute.bloodOathKind === 'whirlwind_romance'
                        ? 'Whirlwind Romance'
                        : tribute.bloodOathKind === 'protective_pact'
                        ? 'Protective Pact'
                        : 'Blood Oath'}
                    </span>
                    <span
                      className={`font-medium text-right ${
                        tribute.bloodOathKind === 'whirlwind_romance'
                          ? 'text-[#F472B6]'
                          : 'text-[#F59E0B]'
                      }`}
                    >
                      {tribute.bloodOathPartnerName}
                    </span>
                  </div>
                )}
                {tribute.hostageCaptorName && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Status</span>
                    <span className="text-[#FCA5A5] font-medium text-right">
                      Hostage of {tribute.hostageCaptorName}
                    </span>
                  </div>
                )}
                {tribute.bondedCompanions && tribute.bondedCompanions.length > 0 ? (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">
                      {tribute.bondedCompanions.length === 1 ? 'Companion' : 'Companions'}
                    </span>
                    <div className="text-right space-y-0.5">
                      {tribute.bondedCompanions.map((comp, idx) => (
                        <div key={`${comp.name}_${idx}`} className="text-[#38BDF8] font-medium">
                          {comp.name} ({comp.species})
                          {comp.injuries && comp.injuries.length > 0 && (
                            <span className="text-[#FCA5A5] text-[10px] ml-1">
                              [{comp.injuries.join(', ')}]
                            </span>
                          )}
                          {comp.needsFood !== false && (comp.nightsUnfed ?? 0) > 0 && (
                            <span className="text-[#F59E0B] text-[10px] ml-1">
                              (unfed {comp.nightsUnfed}n)
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : tribute.bondedCompanionName ? (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Companion</span>
                    <span className="text-[#38BDF8] font-medium text-right">
                      {tribute.bondedCompanionName}
                    </span>
                  </div>
                ) : null}
                {tribute.evolvingTraits && tribute.evolvingTraits.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94A3B8]">Traits</span>
                    <span className="text-[#D4AF37] font-medium text-right">
                      {tribute.evolvingTraits
                        .map((tr) =>
                          tr === 'battle_hardened'
                            ? 'Battle-Hardened'
                            : tr === 'vengeful_ruthless'
                            ? tribute.vengefulTargetNames && tribute.vengefulTargetNames.length > 0
                              ? `Vengeful (vs ${tribute.vengefulTargetNames.join(', ')})`
                              : 'Vengeful'
                            : tr === 'haunted_by_guilt'
                            ? 'Haunted by Guilt'
                            : 'Unbreakable Resolve'
                        )
                        .join(', ')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8] inline-flex items-center gap-1">
                    <Award className="w-3 h-3 text-[#10B981]" />
                    Deeds
                  </span>
                  <span className="font-mono tabular-nums text-[#F8FAFC]">
                    {tribute.goodDeedsGiven} good · {tribute.badDeedsCommitted} bad
                  </span>
                </div>
              </div>

              {tribute.hatedEntries.length > 0 && (
                <div className="pt-2 border-t border-[#2A3441] space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#FCA5A5]">
                    <Flame className="w-3 h-3" />
                    Current Grudges ({tribute.hatedEntries.length})
                  </div>
                  {tribute.hatedEntries.map((h, i) => (
                    <p key={i} className="text-[11px] text-[#CBD5E1]">
                      <span className="font-semibold text-[#F8FAFC]">{h.targetName}:</span>{' '}
                      {h.reason}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {tribute.biomeUniqueItems && tribute.biomeUniqueItems.length > 0 && (
              <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Biome Unique Items &amp; Gear
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tribute.biomeUniqueItems.map((item, idx) => {
                    const toneCls =
                      item.tone === 'emerald'
                        ? 'bg-[#10B981]/12 border-[#10B981]/40 text-[#6EE7B7]'
                        : item.tone === 'sky'
                        ? 'bg-[#38BDF8]/12 border-[#38BDF8]/40 text-[#7DD3FC]'
                        : item.tone === 'purple'
                        ? 'bg-[#A855F7]/14 border-[#C084FC]/45 text-[#E9D5FF]'
                        : item.tone === 'rose'
                        ? 'bg-[#F43F5E]/14 border-[#FB7185]/45 text-[#FDA4AF]'
                        : item.tone === 'slate'
                        ? 'bg-[#334155]/35 border-[#64748B]/45 text-[#E2E8F0]'
                        : 'bg-[#F59E0B]/14 border-[#FBBF24]/45 text-[#FDE68A]';
                    return (
                      <span
                        key={`${item.label}_${idx}`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium ${toneCls}`}
                      >
                        <span className="font-semibold">{item.label}</span>
                        {item.detail && (
                          <span className="font-mono text-[10px] opacity-90">
                            · {item.detail}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                  <Swords className="w-3.5 h-3.5 text-[#EF4444]" />
                  Confirmed Kills
                </div>
                <span className="text-xs font-mono tabular-nums font-bold text-[#F8FAFC]">
                  {tribute.kills}
                </span>
              </div>
              {tribute.killedNames.length === 0 ? (
                <p className="text-xs text-[#64748B]">No kills recorded yet.</p>
              ) : (
                <ul className="space-y-1 text-xs text-[#CBD5E1]">
                  {tribute.killedNames.map((victim, idx) => (
                    <li key={`${victim}_${idx}`} className="flex items-center gap-2">
                      <span className="font-mono tabular-nums text-[#64748B] w-4">
                        {idx + 1}.
                      </span>
                      <span>{victim}</span>
                    </li>
                  ))}
                </ul>
              )}
              {(tribute.randomEnemyKills ?? 0) > 0 && (
                <div className="pt-2.5 mt-2.5 border-t border-[#2A3441] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#38BDF8]">
                      Random Enemies Slain
                    </span>
                    <span className="text-xs font-mono tabular-nums font-bold text-[#38BDF8]">
                      {tribute.randomEnemyKills}
                    </span>
                  </div>
                  {tribute.randomEnemyKillsByType &&
                    Object.keys(tribute.randomEnemyKillsByType).length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(tribute.randomEnemyKillsByType)
                          .sort((a, b) => b[1] - a[1])
                          .map(([enemyType, count]) => (
                            <span
                              key={enemyType}
                              className="px-2 py-0.5 rounded bg-[#161E2B] border border-[#2A3441] text-[11px] text-[#CBD5E1]"
                            >
                              {enemyType} ×{count}
                            </span>
                          ))}
                      </div>
                    )}
                </div>
              )}
            </div>
          </div>
    </div>
  );
};

export const TributeInspectorModal: React.FC<TributeInspectorModalProps> = ({
  tribute,
  onClose,
  onSpotlight,
}) => {
  useEffect(() => {
    if (!tribute) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tribute, onClose]);

  if (!tribute) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tribute-inspector-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#181F26] border border-[#2A3441] rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2A3441] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <TributeAvatar
              src={tribute.avatarUrl}
              name={tribute.name}
              nameColor={tribute.alive ? (tribute.teamColor ?? tribute.nameColor) : undefined}
              size="lg"
              grayscale={!tribute.alive}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="tribute-inspector-title"
                  style={
                    tribute.alive && (tribute.teamColor ?? tribute.nameColor)
                      ? { color: tribute.teamColor ?? tribute.nameColor }
                      : undefined
                  }
                  className="text-xl font-bold text-[#F8FAFC] truncate"
                >
                  {tribute.name}
                </h2>
                <span
                  className={`text-xs font-semibold ${
                    tribute.alive ? 'text-[#10B981]' : 'text-[#EF4444]'
                  }`}
                >
                  {tribute.alive ? 'Alive' : 'Deceased'}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                District {tribute.district} · {tribute.pronouns} ·{' '}
                <span className="capitalize">{tribute.morality}</span> ·{' '}
                <span className="capitalize">{tribute.courage}</span>
                {tribute.alive ? ` · ${LOCATION_NAMES[tribute.location]}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onSpotlight && (
              <button
                type="button"
                onClick={() => {
                  onSpotlight(tribute.id);
                  onClose();
                }}
                className="px-3 py-1.5 text-xs font-medium text-[#D4AF37] bg-[#0F1419] border border-[#D4AF37]/40 rounded-lg hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                Spotlight in Log
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tribute inspector"
              className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#0F1419] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          <TributeCardBody tribute={tribute} />
        </div>
      </div>
    </div>
  );
};
