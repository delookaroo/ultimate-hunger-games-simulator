import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  ClipboardList,
  Heart,
  Package,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Wind,
  X,
} from 'lucide-react';
import {
  CompanionSnapshot,
  DeathRecord,
  LogEntry,
  SimulationPage,
  TributeSnapshot,
} from '../engine/types';
import { TributeAvatar } from './TributeAvatar';
import { TributeCardBody } from './TributeInspectorModal';
import { CompanionInspectorModal } from './CompanionInspectorModal';
import { TributeCareerStatsBody } from './TributeCareerStatsModal';

interface TributeTimelineModalProps {
  tribute: TributeSnapshot | null;
  placement: number | null;
  isVictor: boolean;
  deathRecord?: DeathRecord;
  pages: SimulationPage[];
  onClose: () => void;
  onInspectTribute?: (tributeId: string) => void;
}

function SmallCatIcon({ cat }: { cat: LogEntry['category'] }) {
  const cls = 'w-3.5 h-3.5 shrink-0';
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
      return <Sparkles className={`${cls} text-[#38BDF8]`} />;
    case 'character':
      return <Award className={`${cls} text-[#2DD4BF]`} />;
    default:
      return <Shield className={`${cls} text-[#94A3B8]`} />;
  }
}

export const TributeTimelineModal: React.FC<TributeTimelineModalProps> = ({
  tribute,
  placement,
  isVictor,
  deathRecord,
  pages,
  onClose,
  onInspectTribute,
}) => {
  const [activeTab, setActiveTab] = useState<'story' | 'stats' | 'career'>('story');
  const [inspectedCompanion, setInspectedCompanion] =
    useState<CompanionSnapshot | null>(null);
  const latestRoster = pages[pages.length - 1]?.rosterSnapshot ?? [];

  useEffect(() => {
    setActiveTab('story');
  }, [tribute?.id]);

  useEffect(() => {
    if (!tribute) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tribute, onClose]);

  const phaseGroups = useMemo(() => {
    if (!tribute) return [];
    const nameLower = tribute.name.toLowerCase();
    const groups: { pageId: string; title: string; entries: LogEntry[] }[] = [];

    for (const page of pages) {
      if (page.kind === 'results' || page.kind === 'fallen') continue;
      const matched = page.entries.filter((e) => {
        if (e.isRoutineSustenance) return false;
        if (e.involvedIds?.includes(tribute.id)) return true;
        return e.text.toLowerCase().includes(nameLower);
      });
      if (matched.length > 0) {
        groups.push({
          pageId: page.id,
          title: page.title,
          entries: matched,
        });
      }
    }
    return groups;
  }, [tribute, pages]);

  if (!tribute) return null;

  const totalMoments = phaseGroups.reduce((s, g) => s + g.entries.length, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tribute-timeline-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#181F26] border border-[#2A3441] rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2A3441] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <TributeAvatar
              src={tribute.avatarUrl}
              name={tribute.name}
              size="lg"
              grayscale={!isVictor}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="tribute-timeline-title"
                  className="text-xl font-bold text-[#F8FAFC] truncate"
                >
                  {tribute.name} —{' '}
                  {activeTab === 'story'
                    ? 'Story Recap'
                    : activeTab === 'stats'
                    ? 'End of Game Stats'
                    : 'Career Stats'}
                </h2>
                {isVictor ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D4AF37]">
                    <Trophy className="w-3.5 h-3.5" />
                    Victor
                  </span>
                ) : placement !== null ? (
                  <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                    Placed #{placement}
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-[#94A3B8] mt-0.5 font-mono tabular-nums">
                District {tribute.district} · {tribute.kills} {tribute.kills === 1 ? 'kill' : 'kills'} · STR {tribute.initialStr} DEX {tribute.initialDex} INT {tribute.initialInt} CHA {tribute.initialCha} · {totalMoments} key {totalMoments === 1 ? 'moment' : 'moments'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tribute timeline"
            className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#0F1419] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-[#2A3441] flex items-center gap-2 bg-[#131920]">
          <button
            type="button"
            onClick={() => setActiveTab('story')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'story'
                ? 'border-[#D4AF37] text-[#F8FAFC]'
                : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Story Recap
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'stats'
                ? 'border-[#D4AF37] text-[#F8FAFC]'
                : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            End of Game Stats
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('career')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'career'
                ? 'border-[#D4AF37] text-[#F8FAFC]'
                : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Career Stats
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {activeTab === 'career' ? (
            <TributeCareerStatsBody
              tributeName={tribute.name}
              fallbackAvatarUrl={tribute.avatarUrl}
            />
          ) : activeTab === 'stats' ? (
            <TributeCardBody
              tribute={tribute}
              roster={latestRoster}
              onInspectTribute={onInspectTribute}
              onInspectCompanion={(comp) => setInspectedCompanion(comp)}
            />
          ) : (
            <>
              {deathRecord ? (
                <div className="p-3.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-xs text-[#FECACA] flex items-start gap-2.5">
                  <Skull className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#F8FAFC]">Final Fate ({deathRecord.phaseLabel}): </span>
                    {deathRecord.causeOfDeath}
                  </div>
                </div>
              ) : isVictor ? (
                <div className="p-3.5 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-xs text-[#FDE68A] flex items-start gap-2.5">
                  <Trophy className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#F8FAFC]">Crowned Victor</span> — Survived the entire Hunger Games.
                  </div>
                </div>
              ) : null}

              {phaseGroups.length === 0 ? (
                <p className="text-sm text-[#94A3B8] py-4 text-center">
                  No major logged moments found for {tribute.name}.
                </p>
              ) : (
                <div className="space-y-4">
                  {phaseGroups.map((group) => (
                    <div
                      key={group.pageId}
                      className="rounded-lg border border-[#2A3441] bg-[#0F1419]/70 overflow-hidden"
                    >
                      <div className="px-4 py-2 bg-[#131920] border-b border-[#2A3441] flex items-center justify-between">
                        <h3 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wide">
                          {group.title}
                        </h3>
                        <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                          {group.entries.length} {group.entries.length === 1 ? 'event' : 'events'}
                        </span>
                      </div>
                      <div className="px-4 py-2 divide-y divide-[#2A3441]/70">
                        {group.entries.map((entry) => (
                          <div key={entry.id} className="py-2.5 flex items-start gap-2.5">
                            <div className="mt-0.5">
                              <SmallCatIcon cat={entry.category} />
                            </div>
                            <p className="text-xs sm:text-sm text-[#E6ECF2] leading-relaxed">
                              {entry.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <CompanionInspectorModal
        companion={inspectedCompanion}
        roster={latestRoster}
        onClose={() => setInspectedCompanion(null)}
        onInspectTribute={(tid) => {
          setInspectedCompanion(null);
          onInspectTribute?.(tid);
        }}
      />
    </div>
  );
};
