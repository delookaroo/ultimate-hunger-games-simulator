import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  FolderOpen,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  MAX_SAVED_ROSTERS,
  SavedRosterEntry,
  createSavedRosterEntry,
  duplicateSavedRosterEntry,
  loadSavedRosters,
  persistSavedRosters,
} from '../engine/savedRosters';
import {
  PreGameRelation,
  TributeSetup,
  TributesPerDistrict,
} from '../engine/types';
import { TributeAvatar } from './TributeAvatar';
import { getTributeInkStyle } from '../engine/tributeColors';

interface SavedRosterLibraryModalProps {
  open: boolean;
  onClose: () => void;
  currentTributes: TributeSetup[];
  tributesPerDistrict: TributesPerDistrict;
  includeDistrict13: boolean;
  allowCustomStatTotals: boolean;
  preGameRelations: PreGameRelation[];
  onLoadRoster: (entry: SavedRosterEntry) => void;
  onCountChange?: (count: number) => void;
}

export const SavedRosterLibraryModal: React.FC<SavedRosterLibraryModalProps> = ({
  open,
  onClose,
  currentTributes,
  tributesPerDistrict,
  includeDistrict13,
  allowCustomStatTotals,
  preGameRelations,
  onLoadRoster,
  onCountChange,
}) => {
  const [rosters, setRosters] = useState<SavedRosterEntry[]>(() => loadSavedRosters());
  const [newName, setNewName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const loaded = loadSavedRosters();
    setRosters(loaded);
    onCountChange?.(loaded.length);
    setStatusMessage(null);
  }, [open, onCountChange]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (renamingId) {
          setRenamingId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, renamingId]);

  const commitRosters = (next: SavedRosterEntry[], successText: string): boolean => {
    const res = persistSavedRosters(next);
    if (!res.ok) {
      setStatusMessage({ type: 'error', text: res.error ?? 'Failed to save roster.' });
      return false;
    }
    setRosters(next);
    onCountChange?.(next.length);
    setStatusMessage({ type: 'success', text: successText });
    return true;
  };

  const handleSaveCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setStatusMessage({ type: 'error', text: 'Enter a name for this roster before saving.' });
      return;
    }
    if (rosters.length >= MAX_SAVED_ROSTERS) {
      setStatusMessage({
        type: 'error',
        text: `Saved Roster Library limit (${MAX_SAVED_ROSTERS}) reached. Delete an older roster first.`,
      });
      return;
    }
    const entry = createSavedRosterEntry({
      name: trimmed,
      tributes: currentTributes,
      tributesPerDistrict,
      includeDistrict13,
      allowCustomStatTotals,
      preGameRelations,
    });
    if (commitRosters([entry, ...rosters], `Saved "${entry.name}" to your roster library.`)) {
      setNewName('');
    }
  };

  const handleOverwrite = (entry: SavedRosterEntry) => {
    const updated: SavedRosterEntry = {
      ...entry,
      updatedAt: Date.now(),
      tributesPerDistrict,
      includeDistrict13,
      allowCustomStatTotals,
      tributes: currentTributes.map((t) => ({ ...t })),
      preGameRelations: preGameRelations.map((r) => ({ ...r })),
    };
    const next = [updated, ...rosters.filter((r) => r.id !== entry.id)];
    commitRosters(next, `Updated "${entry.name}" with the current editor roster.`);
  };

  const handleDuplicate = (entry: SavedRosterEntry) => {
    if (rosters.length >= MAX_SAVED_ROSTERS) {
      setStatusMessage({
        type: 'error',
        text: `Saved Roster Library limit (${MAX_SAVED_ROSTERS}) reached.`,
      });
      return;
    }
    const copy = duplicateSavedRosterEntry(entry);
    commitRosters([copy, ...rosters], `Created copy "${copy.name}".`);
  };

  const handleDelete = (entry: SavedRosterEntry) => {
    const next = rosters.filter((r) => r.id !== entry.id);
    commitRosters(next, `Removed "${entry.name}" from your library.`);
  };

  const handleCommitRename = (id: string) => {
    const trimmed = renameDraft.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    const next = rosters.map((r) =>
      r.id === id ? { ...r, name: trimmed, updatedAt: Date.now() } : r
    );
    if (commitRosters(next, `Renamed roster to "${trimmed}".`)) {
      setRenamingId(null);
    }
  };

  const filteredRosters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rosters;
    return rosters.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.tributes.some((t) => t.name.toLowerCase().includes(q))
    );
  }, [rosters, searchQuery]);

  const currentNamedCount = useMemo(
    () => currentTributes.filter((t) => t.name.trim().length > 0).length,
    [currentTributes]
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Roster Library"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-[#181F26] border border-[#2A3441] rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2A3441] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#D4AF37]" />
              Saved Roster Library
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Save, rename, and switch between named casts anytime ·{' '}
              <span className="font-mono tabular-nums">
                {rosters.length}/{MAX_SAVED_ROSTERS}
              </span>{' '}
              saved
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Saved Roster Library"
            className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F1419] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save Current Cast Bar */}
        <form
          onSubmit={handleSaveCurrent}
          className="px-6 py-4 bg-[#131920] border-b border-[#2A3441] space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
            <span>Save current editor roster</span>
            <span className="font-mono tabular-nums">
              {currentNamedCount}/{currentTributes.length} named · {tributesPerDistrict}/district
              {includeDistrict13 ? ' · D13 on' : ''}
              {preGameRelations.length > 0 ? ` · ${preGameRelations.length} bonds` : ''}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name this cast (e.g., Friends Group, Sci-Fi Crossover, All-Stars)..."
              maxLength={60}
              className="flex-1 px-3.5 py-2 text-sm bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Save Current Roster
            </button>
          </div>
          {statusMessage && (
            <p
              className={`text-xs ${
                statusMessage.type === 'error' ? 'text-[#FCA5A5]' : 'text-[#6EE7B7]'
              }`}
            >
              {statusMessage.text}
            </p>
          )}
        </form>

        {/* Search & Saved List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {rosters.length > 3 && (
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved rosters or tribute names..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          )}

          {filteredRosters.length === 0 ? (
            <div className="py-12 text-center space-y-2 border border-dashed border-[#2A3441] rounded-xl">
              <FolderOpen className="w-8 h-8 text-[#64748B] mx-auto" />
              <p className="text-sm font-medium text-[#CBD5E1]">
                {rosters.length === 0
                  ? 'No saved rosters yet'
                  : 'No saved rosters match your search'}
              </p>
              <p className="text-xs text-[#94A3B8] max-w-sm mx-auto">
                {rosters.length === 0
                  ? 'Give your current cast a name above to save it for instant one-click switching later.'
                  : 'Try a different roster or tribute name.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRosters.map((entry) => {
                const namedTributes = entry.tributes.filter((t) => t.name.trim().length > 0);
                const previewTributes = namedTributes.slice(0, 6);
                const isRenaming = renamingId === entry.id;
                const updatedLabel = new Date(entry.updatedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <div
                    key={entry.id}
                    className="p-4 rounded-xl bg-[#0F1419] border border-[#2A3441] hover:border-[#3B4859] transition-colors space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        {isRenaming ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCommitRename(entry.id);
                                if (e.key === 'Escape') setRenamingId(null);
                              }}
                              autoFocus
                              maxLength={60}
                              className="px-2.5 py-1 text-sm bg-[#181F26] border border-[#D4AF37] rounded-md text-[#F8FAFC] focus:outline-none w-full max-w-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleCommitRename(entry.id)}
                              aria-label="Save name"
                              className="p-1.5 rounded-md bg-[#D4AF37] text-[#0F1419] hover:bg-[#E2C04F] cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingId(null)}
                              aria-label="Cancel rename"
                              className="p-1.5 rounded-md bg-[#181F26] text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <h3 className="text-sm font-bold text-[#F8FAFC] truncate">
                            {entry.name}
                          </h3>
                        )}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#94A3B8] font-mono tabular-nums">
                          <span>
                            {namedTributes.length}/{entry.tributes.length} named
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.tributesPerDistrict}/district</span>
                          {entry.includeDistrict13 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>13 districts</span>
                            </>
                          )}
                          {entry.preGameRelations.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{entry.preGameRelations.length} bonds</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">Saved {updatedLabel}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onLoadRoster(entry);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Load Roster
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOverwrite(entry)}
                          title="Overwrite this saved slot with your current editor cast"
                          aria-label={`Overwrite ${entry.name}`}
                          className="p-1.5 rounded-lg bg-[#181F26] border border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(entry.id);
                            setRenameDraft(entry.name);
                          }}
                          title="Rename roster"
                          aria-label={`Rename ${entry.name}`}
                          className="p-1.5 rounded-lg bg-[#181F26] border border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(entry)}
                          title="Duplicate roster"
                          aria-label={`Duplicate ${entry.name}`}
                          className="p-1.5 rounded-lg bg-[#181F26] border border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(entry)}
                          title="Delete saved roster"
                          aria-label={`Delete ${entry.name}`}
                          className="p-1.5 rounded-lg bg-[#181F26] border border-[#2A3441] text-[#94A3B8] hover:border-[#EF4444]/60 hover:text-[#FCA5A5] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {previewTributes.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1E2732]">
                        {previewTributes.map((t) => (
                          <div
                            key={t.id}
                            className="inline-flex items-center gap-1.5 text-xs text-[#CBD5E1]"
                          >
                            <TributeAvatar
                              src={t.avatarUrl}
                              name={t.name}
                              nameColor={t.nameColor}
                              size="xs"
                              showFallback
                            />
                            <span
                              className={`truncate max-w-[110px] ${
                                t.nameColor ? 'tribute-ink' : ''
                              }`}
                              style={
                                t.nameColor
                                  ? (getTributeInkStyle(t.nameColor) as React.CSSProperties)
                                  : undefined
                              }
                            >
                              {t.name}
                            </span>
                          </div>
                        ))}
                        {namedTributes.length > previewTributes.length && (
                          <span className="text-xs font-mono tabular-nums text-[#64748B]">
                            +{namedTributes.length - previewTributes.length} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
