import React, { useEffect, useRef, useState } from 'react';
import { Dices, Download, ImagePlus, Minus, Plus, RotateCcw, Trash2, Trophy, Upload, X } from 'lucide-react';
import {
  SeasonStatsStore,
  getSeasonRecordByName,
} from '../engine/seasonStats';
import {
  ExportedTributeSeasonStats,
  downloadSingleTributeFile,
  parseSingleTributeFile,
} from '../engine/tributeFile';
import { Courage, Morality, Pronouns, TributeSetup } from '../engine/types';
import { ExportedTributeHallOfFame } from '../engine/hallOfFame';
import {
  DEFAULT_FALLBACK_TRIBUTE_COLOR,
  FEATURED_TRIBUTE_COLORS,
  TRIBUTE_COLOR_PALETTE,
  normalizeTributeColor,
  pickUniqueTributeColor,
} from '../engine/tributeColors';
import { TributeAvatar } from './TributeAvatar';

interface TributeModalProps {
  tribute: TributeSetup | null;
  existingNames: string[];
  usedColors?: string[];
  allowCustomStatTotals: boolean;
  onToggleCustomStatTotals: (allow: boolean) => void;
  seasonStats: SeasonStatsStore;
  onClose: () => void;
  onClear?: (id: string) => void;
  onSave: (
    updated: TributeSetup,
    importedSeasonStats?: ExportedTributeSeasonStats,
    importedHallOfFame?: ExportedTributeHallOfFame
  ) => void;
}

export const SAMPLE_FIRST_NAMES = [
  'Cato', 'Clove', 'Glimmer', 'Marvel', 'Thresh', 'Rue', 'Foxface', 'Peeta',
  'Katniss', 'Finnick', 'Johanna', 'Beetee', 'Wiress', 'Mags', 'Cashmere',
  'Gloss', 'Brutus', 'Enobaria', 'Annie', 'Chaff', 'Seeder', 'Cecelia',
  'Blight', 'Woof', 'Kieran', 'Sable', 'Rowan', 'Vesper', 'Tarin', 'Lyra',
  'Dorian', 'Cora', 'Maren', 'Alaric', 'Nia', 'Cassian', 'Orin', 'Talia',
  'Soren', 'Freya', 'Bram', 'Iris', 'Gideon', 'Zara', 'Declan', 'Nora',
  'Callum', 'Maeve', 'Silas', 'Wren', 'Elias', 'Vera', 'Julian', 'Astrid',
  'Malik', 'Elena', 'Ronan', 'Clara', 'Theo', 'Hazel', 'Cyrus', 'Quinn',
  'Evander', 'Naomi', 'Jasper', 'Anya', 'Dante', 'Lydia', 'Emmett', 'Mira',
  'Felix', 'Tessa', 'Leander', 'Sylvie', 'Garrick', 'Simone', 'Arlo', 'Esme',
  'Kael', 'Junia', 'Otis', 'Camille', 'Tobias', 'Margot', 'Nolan', 'Yara',
  'Cedric', 'Bianca', 'Magnus', 'Phoebe', 'Lucian', 'Fiona', 'Stellan', 'Gemma',
  'Mateo', 'Celine', 'Henrik', 'Rhea', 'Arthur', 'Valerie', 'Victor', 'Daphne',
  'Jonah', 'Linnea', 'Bastian', 'Amara', 'Corbin', 'Elowen', 'Torin', 'Kaia',
  'Vance', 'Selene', 'Gavin', 'Isolde', 'Milo', 'Nadia', 'Rafe', 'Cleo',
  'Lachlan', 'Thalia', 'Darius', 'Sienna', 'griffin', 'Briar', 'Alden', 'Liora',
  'Ewan', 'Mabel', 'Kellan', 'Seraphina', 'Jude', 'Ophelia', 'Caleb', 'Noemi',
  'Sander', 'Aurelia', 'Rory', 'Elara', 'Benoit', 'Kestrel', 'Dax', 'Zinnia',
  'Titus', 'Petra', 'Idris', 'Mireille', 'Koda', 'Soraya', 'Lukas', 'Paloma',
  'Alistair', 'Sabine',
].map((n) => n.charAt(0).toUpperCase() + n.slice(1));

export function generateBalancedStats(allowCustomTotal = false): {
  str: number;
  dex: number;
  int: number;
  cha: number;
} {
  if (allowCustomTotal) {
    return {
      str: Math.floor(Math.random() * 5),
      dex: Math.floor(Math.random() * 5),
      int: Math.floor(Math.random() * 5),
      cha: Math.floor(Math.random() * 5),
    };
  }
  const vals = [0, 0, 0, 0];
  let remaining = 8;
  while (remaining > 0) {
    const idx = Math.floor(Math.random() * 4);
    if (vals[idx] < 4) {
      vals[idx] += 1;
      remaining -= 1;
    }
  }
  return { str: vals[0], dex: vals[1], int: vals[2], cha: vals[3] };
}

export function enforceStatRuleOnLoad(
  stats: { str: number; dex: number; int: number; cha: number },
  allowCustomStatTotals: boolean
): {
  str: number;
  dex: number;
  int: number;
  cha: number;
  wasRandomized: boolean;
} {
  const str = Number(stats.str);
  const dex = Number(stats.dex);
  const int = Number(stats.int);
  const cha = Number(stats.cha);
  const inRange =
    Number.isInteger(str) &&
    Number.isInteger(dex) &&
    Number.isInteger(int) &&
    Number.isInteger(cha) &&
    str >= 0 &&
    str <= 4 &&
    dex >= 0 &&
    dex <= 4 &&
    int >= 0 &&
    int <= 4 &&
    cha >= 0 &&
    cha <= 4;
  const total = str + dex + int + cha;
  if (!allowCustomStatTotals && (total !== 8 || !inRange)) {
    return { ...generateBalancedStats(false), wasRandomized: true };
  }
  if (!inRange) {
    return { ...generateBalancedStats(allowCustomStatTotals), wasRandomized: true };
  }
  return {
    str,
    dex,
    int,
    cha,
    wasRandomized: false,
  };
}

export function createRandomTributeValues(
  base: TributeSetup,
  usedNames: Set<string>,
  allowCustomTotal = false,
  usedColors?: Set<string>
): TributeSetup {
  const usedLower = new Set(
    Array.from(usedNames).map((n) => n.trim().toLowerCase())
  );
  const availableNames = SAMPLE_FIRST_NAMES.filter(
    (n) => !usedLower.has(n.toLowerCase())
  );
  let chosenName: string;
  if (availableNames.length > 0) {
    chosenName =
      availableNames[Math.floor(Math.random() * availableNames.length)];
  } else {
    const baseName =
      SAMPLE_FIRST_NAMES[
        Math.floor(Math.random() * SAMPLE_FIRST_NAMES.length)
      ];
    chosenName = `${baseName} D${base.district}`;
    let suffix = 2;
    while (usedLower.has(chosenName.toLowerCase())) {
      chosenName = `${baseName} D${base.district}-${suffix}`;
      suffix += 1;
    }
  }
  const stats = generateBalancedStats(allowCustomTotal);
  const pronounsList: Pronouns[] = ['he/him', 'she/her', 'they/them'];
  const moralityList: Morality[] = ['good', 'neutral', 'evil'];
  const courageList: Courage[] = ['brave', 'neutral', 'cowardly'];
  const chosenColor = pickUniqueTributeColor(usedColors ?? new Set<string>());

  return {
    ...base,
    name: chosenName,
    pronouns: pronounsList[Math.floor(Math.random() * pronounsList.length)],
    ...stats,
    morality: moralityList[Math.floor(Math.random() * moralityList.length)],
    courage: courageList[Math.floor(Math.random() * courageList.length)],
    nameColor: chosenColor,
    pastWins: undefined,
    victorQuellWins: undefined,
    pastWinningBiomes: undefined,
    isEdited: true,
  };
}

export const TributeModal: React.FC<TributeModalProps> = ({
  tribute,
  existingNames,
  usedColors = [],
  allowCustomStatTotals,
  onToggleCustomStatTotals,
  seasonStats,
  onClose,
  onClear,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [pronouns, setPronouns] = useState<Pronouns>('they/them');
  const [str, setStr] = useState(2);
  const [dex, setDex] = useState(2);
  const [intStat, setIntStat] = useState(2);
  const [cha, setCha] = useState(2);
  const [morality, setMorality] = useState<Morality>('neutral');
  const [courage, setCourage] = useState<Courage>('neutral');
  const [nameColor, setNameColor] = useState<string>(DEFAULT_FALLBACK_TRIBUTE_COLOR);
  const [showAllColors, setShowAllColors] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [avatarUrlInput, setAvatarUrlInput] = useState<string>('');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [tributeFileStatus, setTributeFileStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [importedSeasonStats, setImportedSeasonStats] =
    useState<ExportedTributeSeasonStats | null>(null);
  const [importedHallOfFame, setImportedHallOfFame] =
    useState<ExportedTributeHallOfFame | null>(null);
  const [includeImportedSeasonStats, setIncludeImportedSeasonStats] =
    useState(true);
  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const tributeFileRef = useRef<HTMLInputElement | null>(null);

  const usedColorSet = new Set(
    usedColors
      .map((c) => normalizeTributeColor(c))
      .filter((c): c is string => Boolean(c))
  );

  useEffect(() => {
    if (!tribute) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tribute, onClose]);

  useEffect(() => {
    if (tribute) {
      setName(tribute.name);
      setPronouns(tribute.pronouns);
      setStr(tribute.str);
      setDex(tribute.dex);
      setIntStat(tribute.int);
      setCha(tribute.cha);
      setMorality(tribute.morality);
      setCourage(tribute.courage);
      const initialUsed = new Set(
        usedColors
          .map((c) => normalizeTributeColor(c))
          .filter((c): c is string => Boolean(c))
      );
      const existingColor = normalizeTributeColor(tribute.nameColor);
      setNameColor(
        existingColor && !initialUsed.has(existingColor)
          ? existingColor
          : pickUniqueTributeColor(initialUsed)
      );
      setShowAllColors(false);
      const existingAvatar = tribute.avatarUrl ?? '';
      setAvatarUrl(existingAvatar);
      setAvatarUrlInput(existingAvatar.startsWith('data:') ? '' : existingAvatar);
      setAvatarError(null);
      setTributeFileStatus(null);
      setImportedSeasonStats(null);
      setImportedHallOfFame(null);
      setIncludeImportedSeasonStats(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tribute]);

  if (!tribute) return null;

  const existingSeasonRecord = getSeasonRecordByName(seasonStats, name);

  const handleDownloadThisTribute = () => {
    const trimmedName = name.trim() || `Tribute ${tribute.slot}`;
    const trimmedAvatar = avatarUrl.trim();
    downloadSingleTributeFile(
      {
        name: trimmedName,
        pronouns,
        str,
        dex,
        int: intStat,
        cha,
        morality,
        courage,
        avatarUrl: trimmedAvatar.length > 0 ? trimmedAvatar : undefined,
        nameColor,
        district: tribute.district,
      },
      existingSeasonRecord
    );
    setTributeFileStatus({
      type: 'success',
      message: existingSeasonRecord
        ? `Downloaded ${trimmedName} with attributes${trimmedAvatar ? ', portrait,' : ''} and career season stats (${existingSeasonRecord.gamesPlayed} games).`
        : `Downloaded ${trimmedName} with all attributes${trimmedAvatar ? ' and portrait' : ''}.`,
    });
  };

  const handleUploadThisTribute = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseSingleTributeFile(text);
      if (!parsed.ok) {
        setTributeFileStatus({ type: 'error', message: parsed.error });
        return;
      }
      const tb = parsed.data.tribute;
      const enforcedStats = enforceStatRuleOnLoad(tb, allowCustomStatTotals);
      setName(tb.name);
      setPronouns(tb.pronouns);
      setStr(enforcedStats.str);
      setDex(enforcedStats.dex);
      setIntStat(enforcedStats.int);
      setCha(enforcedStats.cha);
      setMorality(tb.morality);
      setCourage(tb.courage);
      const importedColor = normalizeTributeColor(tb.nameColor);
      if (importedColor && !usedColorSet.has(importedColor)) {
        setNameColor(importedColor);
      } else if (importedColor && usedColorSet.has(importedColor)) {
        setNameColor(pickUniqueTributeColor(usedColorSet));
      }
      const loadedAvatar = tb.avatarUrl ?? '';
      setAvatarUrl(loadedAvatar);
      setAvatarUrlInput(loadedAvatar.startsWith('data:') ? '' : loadedAvatar);
      setAvatarError(null);
      const randomizedNote = enforcedStats.wasRandomized
        ? ' Stats were randomized to fit the 8-point limit.'
        : '';
      if (parsed.data.seasonStats && parsed.data.seasonStats.gamesPlayed > 0) {
        setImportedSeasonStats(parsed.data.seasonStats);
        setImportedHallOfFame(parsed.data.hallOfFame ?? null);
        setIncludeImportedSeasonStats(true);
        setTributeFileStatus({
          type: 'success',
          message: `Loaded ${tb.name} with career stats (${parsed.data.seasonStats.gamesPlayed} games, ${parsed.data.seasonStats.wins} wins, ${parsed.data.seasonStats.totalKills} kills).${randomizedNote} Click Save Tribute to apply.`,
        });
      } else {
        setImportedSeasonStats(null);
        setImportedHallOfFame(parsed.data.hallOfFame ?? null);
        setTributeFileStatus({
          type: 'success',
          message: `Loaded ${tb.name} from file.${randomizedNote} Click Save Tribute to apply.`,
        });
      }
    } catch {
      setTributeFileStatus({
        type: 'error',
        message: 'Could not read that tribute file.',
      });
    }
  };

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose a valid image file (PNG, JPG, WEBP, GIF).');
      return;
    }
    setAvatarError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 160;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setAvatarUrl(compressed);
          setAvatarUrlInput('');
        } else {
          setAvatarUrl(rawDataUrl);
          setAvatarUrlInput('');
        }
      };
      img.onerror = () => {
        setAvatarError('Could not load that image file.');
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleApplyAvatarUrl = () => {
    const trimmed = avatarUrlInput.trim();
    if (!trimmed) {
      setAvatarUrl('');
      setAvatarError(null);
      return;
    }
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('data:image/')) {
      setAvatarError('Image URL must start with http:// or https://.');
      return;
    }
    setAvatarError(null);
    setAvatarUrl(trimmed);
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl('');
    setAvatarUrlInput('');
    setAvatarError(null);
  };

  const totalStats = str + dex + intStat + cha;
  const isStatValid = allowCustomStatTotals || totalStats === 8;
  const trimmedNameLower = name.trim().toLowerCase();
  const isNameValid = trimmedNameLower.length > 0;
  const isDuplicateName =
    isNameValid &&
    existingNames.some((n) => n.trim().toLowerCase() === trimmedNameLower);
  const normalizedSelectedColor =
    normalizeTributeColor(nameColor) ?? DEFAULT_FALLBACK_TRIBUTE_COLOR;
  const isDuplicateColor = usedColorSet.has(normalizedSelectedColor);
  const canSave = isStatValid && isNameValid && !isDuplicateName && !isDuplicateColor;

  const handleRandomize = () => {
    const r = createRandomTributeValues(
      tribute,
      new Set(existingNames),
      allowCustomStatTotals,
      usedColorSet
    );
    if (!name.trim() || isDuplicateName) setName(r.name);
    setPronouns(r.pronouns);
    setStr(r.str);
    setDex(r.dex);
    setIntStat(r.int);
    setCha(r.cha);
    setMorality(r.morality);
    setCourage(r.courage);
    if (r.nameColor) setNameColor(r.nameColor);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    const trimmedName = name.trim();
    const trimmedAvatar = avatarUrl.trim();
    const matchedSeason = getSeasonRecordByName(seasonStats, trimmedName);
    const useImportedStats = Boolean(importedSeasonStats && includeImportedSeasonStats);
    const syncedWins = useImportedStats
      ? importedSeasonStats!.wins
      : matchedSeason?.wins ?? 0;
    const syncedQuellWins = useImportedStats
      ? undefined
      : matchedSeason?.victorQuellWins && matchedSeason.victorQuellWins > 0
      ? matchedSeason.victorQuellWins
      : undefined;
    const syncedBiomes = useImportedStats
      ? undefined
      : matchedSeason?.winningBiomes && matchedSeason.winningBiomes.length > 0
      ? matchedSeason.winningBiomes
      : undefined;

    onSave(
      {
        ...tribute,
        name: trimmedName,
        pronouns,
        str,
        dex,
        int: intStat,
        cha,
        morality,
        courage,
        nameColor: normalizedSelectedColor,
        avatarUrl: trimmedAvatar.length > 0 ? trimmedAvatar : undefined,
        pastWins: syncedWins > 0 ? syncedWins : undefined,
        victorQuellWins: syncedWins > 0 ? syncedQuellWins : undefined,
        pastWinningBiomes: syncedWins > 0 ? syncedBiomes : undefined,
        isEdited: true,
      },
      useImportedStats ? importedSeasonStats ?? undefined : undefined,
      importedHallOfFame && includeImportedSeasonStats
        ? importedHallOfFame
        : undefined
    );
  };

  const statRows: {
    key: string;
    label: string;
    hint: string;
    value: number;
    setter: (v: number) => void;
  }[] = [
    {
      key: 'str',
      label: 'Strength',
      hint: 'Melee combat, healing speed, hunger & thirst endurance',
      value: str,
      setter: setStr,
    },
    {
      key: 'dex',
      label: 'Dexterity',
      hint: 'Ranged/light combat, stealth, escapes, hazard dodging',
      value: dex,
      setter: setDex,
    },
    {
      key: 'int',
      label: 'Intelligence',
      hint: 'Weapon crafting, traps, hunting, fire, sanity threshold',
      value: intStat,
      setter: setIntStat,
    },
    {
      key: 'cha',
      label: 'Charisma',
      hint: 'Alliances, persuasion, romance, sponsor popularity',
      value: cha,
      setter: setCha,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-tribute-heading"
    >
      <div className="w-full max-w-2xl bg-[#181F26] border border-[#2A3441] rounded-xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2A3441]">
          <div>
            <p className="text-xs text-[#94A3B8]">
              District {tribute.district} · Tribute {tribute.slot}
            </p>
            <h2
              id="edit-tribute-heading"
              className="text-xl font-bold text-[#F8FAFC] mt-0.5"
            >
              Configure Tribute
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={tributeFileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleUploadThisTribute}
              className="hidden"
              aria-label="Upload individual tribute file"
            />
            <button
              type="button"
              onClick={() => tributeFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
              Upload
            </button>
            <button
              type="button"
              onClick={handleDownloadThisTribute}
              disabled={!name.trim()}
              title="Download this tribute with all attributes and season stats"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              Download
            </button>
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
              Randomize
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#0F1419] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          {tributeFileStatus && (
            <div
              role="status"
              className={`px-3.5 py-2.5 rounded-lg text-xs border space-y-2 ${
                tributeFileStatus.type === 'success'
                  ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#A7F3D0]'
                  : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#FECACA]'
              }`}
            >
              <div>{tributeFileStatus.message}</div>
              {importedSeasonStats && (
                <label className="inline-flex items-center gap-2 text-xs text-[#E6ECF2] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeImportedSeasonStats}
                    onChange={(e) => setIncludeImportedSeasonStats(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
                  />
                  <span>
                    Import career season stats into Season Leaderboard ({importedSeasonStats.gamesPlayed}G · {importedSeasonStats.wins}W · {importedSeasonStats.totalKills}K)
                  </span>
                </label>
              )}
            </div>
          )}

          {existingSeasonRecord && !importedSeasonStats && (
            <div className="px-3.5 py-2 rounded-lg bg-[#0F1419] border border-[#2A3441] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#CBD5E1]">
                <Trophy className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="font-semibold text-[#F8FAFC]">Season Career:</span>
                <span className="font-mono tabular-nums">
                  {existingSeasonRecord.gamesPlayed}G · {existingSeasonRecord.wins}W · {existingSeasonRecord.totalKills}K · {existingSeasonRecord.totalTrophies ?? 0}T · +{existingSeasonRecord.totalGoodDeeds ?? 0}/-{existingSeasonRecord.totalBadDeeds ?? 0} · Avg #{(existingSeasonRecord.placementSum / Math.max(1, existingSeasonRecord.gamesPlayed)).toFixed(1)}
                </span>
              </div>
              <span className="text-[11px] text-[#94A3B8]">
                Included on Download
              </span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tribute-name"
                className="block text-sm font-medium text-[#E6ECF2] mb-1.5"
              >
                Tribute Name
              </label>
              <input
                id="tribute-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                maxLength={32}
                autoFocus
                className={`w-full px-3.5 py-2.5 bg-[#0F1419] border rounded-lg text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none ${
                  isDuplicateName
                    ? 'border-[#EF4444] focus:border-[#EF4444]'
                    : 'border-[#2A3441] focus:border-[#D4AF37]'
                }`}
              />
              {isDuplicateName && (
                <p className="mt-1 text-xs text-[#FCA5A5]">
                  Another tribute in this roster already uses this name (names must be unique regardless of capitalization).
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-[#E6ECF2] mb-1.5">
                Pronouns
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg">
                {(['he/him', 'she/her', 'they/them'] as Pronouns[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPronouns(p)}
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      pronouns === p
                        ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#2A3441]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  Core Attributes
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  {allowCustomStatTotals
                    ? 'Assign 0 to 4 per attribute (custom total enabled).'
                    : 'Assign 0 to 4 per attribute. Total must equal 8.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allowCustomStatTotals}
                    onChange={(e) => onToggleCustomStatTotals(e.target.checked)}
                    className="w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
                  />
                  <span>Custom stat total</span>
                </label>
                <div
                  className={`text-sm font-mono tabular-nums font-semibold ${
                    isStatValid ? 'text-[#10B981]' : 'text-[#F59E0B]'
                  }`}
                >
                  {allowCustomStatTotals
                    ? `Total: ${totalStats} / 16 max · Ready`
                    : `Total: ${totalStats} / 8 ${
                        isStatValid
                          ? '· Ready'
                          : `· ${8 - totalStats > 0 ? `${8 - totalStats} left` : `${totalStats - 8} over`}`
                      }`}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {statRows.map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-4 py-2 px-3 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#F8FAFC]">
                      {row.label}
                    </div>
                    <div className="text-xs text-[#94A3B8] truncate">
                      {row.hint}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => row.setter(Math.max(0, row.value - 1))}
                      disabled={row.value <= 0}
                      aria-label={`Decrease ${row.label}`}
                      className="w-9 h-9 flex items-center justify-center rounded-md border border-[#2A3441] bg-[#181F26] text-[#E6ECF2] hover:border-[#D4AF37] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-7 text-center font-mono tabular-nums text-base font-semibold text-[#F8FAFC]">
                      {row.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => row.setter(Math.min(4, row.value + 1))}
                      disabled={row.value >= 4}
                      aria-label={`Increase ${row.label}`}
                      className="w-9 h-9 flex items-center justify-center rounded-md border border-[#2A3441] bg-[#181F26] text-[#E6ECF2] hover:border-[#D4AF37] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2A3441]">
            <div>
              <span className="block text-sm font-medium text-[#E6ECF2] mb-1.5">
                Morality
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg">
                {(['good', 'neutral', 'evil'] as Morality[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMorality(m)}
                    className={`py-2 px-2 text-xs font-medium capitalize rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      morality === m
                        ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#E6ECF2] mb-1.5">
                Courage
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg">
                {(['brave', 'neutral', 'cowardly'] as Courage[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCourage(c)}
                    className={`py-2 px-2 text-xs font-medium capitalize rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      courage === c
                        ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tribute Color */}
          <div className="pt-4 border-t border-[#2A3441] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="block text-sm font-medium text-[#E6ECF2]">
                  Tribute Color
                </span>
                <span className="block text-xs text-[#94A3B8]">
                  Unique per tribute. Highlights their name, avatar border, and any team they lead.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TributeAvatar
                  src={avatarUrl || undefined}
                  name={name.trim() || `T${tribute.slot}`}
                  nameColor={normalizedSelectedColor}
                  size="sm"
                  showFallback
                />
                <span
                  className="text-xs font-bold"
                  style={{ color: normalizedSelectedColor }}
                >
                  {name.trim() || `Tribute ${tribute.slot}`}
                </span>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 cursor-pointer whitespace-nowrap">
                  <input
                    type="color"
                    value={normalizedSelectedColor}
                    onChange={(e) => {
                      const next = normalizeTributeColor(e.target.value);
                      if (next) setNameColor(next);
                    }}
                    aria-label="Choose custom tribute color"
                    className="w-4 h-4 rounded border-0 bg-transparent cursor-pointer p-0"
                  />
                  <span>Custom</span>
                </label>
                <button
                  type="button"
                  onClick={() => setNameColor(pickUniqueTributeColor(usedColorSet))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Random
                </button>
              </div>
            </div>

            {isDuplicateColor && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/40 text-xs text-[#FECACA]">
                <span>Another tribute in this roster already uses this exact color.</span>
                <button
                  type="button"
                  onClick={() => setNameColor(pickUniqueTributeColor(usedColorSet))}
                  className="px-2 py-0.5 text-xs font-semibold text-[#0F1419] bg-[#D4AF37] rounded hover:bg-[#E2C04F] whitespace-nowrap cursor-pointer"
                >
                  Pick Unique
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {(showAllColors ? TRIBUTE_COLOR_PALETTE : FEATURED_TRIBUTE_COLORS).map(
                (hex) => {
                  const isSelected = normalizedSelectedColor === hex;
                  const isTaken = usedColorSet.has(hex);
                  return (
                    <button
                      key={hex}
                      type="button"
                      disabled={isTaken}
                      onClick={() => setNameColor(hex)}
                      title={
                        isTaken
                          ? `${hex} (already used by another tribute)`
                          : hex
                      }
                      aria-label={`Select color ${hex}${isTaken ? ' (taken)' : ''}`}
                      style={{ backgroundColor: hex }}
                      className={`w-6 h-6 rounded-md border transition-transform relative ${
                        isSelected
                          ? 'ring-2 ring-white ring-offset-1 ring-offset-[#181F26] scale-110 border-white'
                          : isTaken
                          ? 'opacity-20 cursor-not-allowed border-black/40'
                          : 'border-white/25 hover:scale-110 cursor-pointer'
                      }`}
                    />
                  );
                }
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowAllColors((prev) => !prev)}
              className="text-xs font-medium text-[#94A3B8] hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              {showAllColors
                ? 'Show fewer colors'
                : `Show all ${TRIBUTE_COLOR_PALETTE.length} colors`}
            </button>
          </div>

          {/* Optional Avatar Portrait */}
          <div className="pt-4 border-t border-[#2A3441] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="block text-sm font-medium text-[#E6ECF2]">
                  Avatar Portrait (Optional)
                </span>
                <span className="block text-xs text-[#94A3B8]">
                  None by default. Upload an image or paste an image URL, or remove anytime.
                </span>
              </div>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#FCA5A5] bg-[#0F1419] border border-[#EF4444]/40 rounded-lg hover:bg-[#EF4444]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove Portrait
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {avatarUrl && (
                <TributeAvatar
                  src={avatarUrl}
                  name={name || 'Tribute'}
                  nameColor={normalizedSelectedColor}
                  size="lg"
                />
              )}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={avatarFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileUpload}
                    className="hidden"
                    aria-label="Upload tribute avatar portrait"
                  />
                  <button
                    type="button"
                    onClick={() => avatarFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-[#D4AF37]" />
                    {avatarUrl ? 'Replace Image File' : 'Upload Image File'}
                  </button>
                  <div className="flex-1 min-w-[200px] flex items-center gap-1.5">
                    <input
                      type="url"
                      value={avatarUrlInput}
                      onChange={(e) => setAvatarUrlInput(e.target.value)}
                      placeholder="Or paste image URL (https://...)"
                      className="flex-1 px-3 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyAvatarUrl}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Set URL
                    </button>
                  </div>
                </div>
                {avatarError && (
                  <p className="text-xs text-[#FCA5A5]">{avatarError}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#2A3441]">
            <div>
              {onClear && (
                <button
                  type="button"
                  onClick={() => onClear(tribute.id)}
                  title="Clear tribute name, portrait, and reset attributes back to defaults"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#FCA5A5] bg-[#0F1419] border border-[#EF4444]/40 rounded-lg hover:bg-[#EF4444]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear Tribute
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] border border-[#2A3441] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSave}
                className="px-5 py-2 text-sm font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                Save Tribute
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
