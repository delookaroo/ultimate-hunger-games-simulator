import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, Flame, Image as ImageIcon, Search, Shield, Sparkles, Swords, X, Zap } from 'lucide-react';
import {
  ARENA_THEMES,
  ARENA_THEME_LIST,
  BIOME_ARMOR_OVERRIDES,
  getBiomeWeaponPoolIds,
} from '../engine/arenaThemes';
import { getBiomeSystemGuide } from '../engine/biomes/biomeSystemGuides';
import { SITE_THEMES } from '../engine/siteThemes';
import {
  GODZILLA_GUEST_KAIJU,
  getBiomeSuperpowerPool,
} from '../engine/specialBiomeSystems';
import {
  COMIC_ARTIFACTS,
  COMIC_CRISIS_BOSSES,
  getComicUniverseForTheme,
} from '../engine/comicSystems';
import { ARMORS, ArenaThemeId, WEAPONS } from '../engine/types';
import {
  DARK_MONSTER_CATALOG,
  ELEMENT_SUPER_EFFECTIVE,
  ELEMENT_TRIBUTE_AFFINITIES,
  ELEMENT_WEAK_TO,
  getEvolutionLineLabel,
  getMonsterAllStageDescriptions,
  getSpeciesMovePool,
  MONSTER_ELEMENT_DESCRIPTIONS,
  MONSTER_ELEMENTS,
  MONSTER_MECHANICS,
  MONSTER_RARITIES,
  MonsterElement,
  MonsterRarity,
} from '../engine/monsterTamerCatalog';
import { CAPTURE_ORB_DEFS, GYM_LEADERS } from '../engine/monsterTamerSystem';
import {
  HALO_ARMOR_META,
  HALO_BOSSES,
  HALO_ENEMIES,
  HALO_EQUIPMENT,
  HALO_GRENADES,
  HALO_SKULL_LIST,
  HALO_VEHICLES,
  HALO_WEAPONS,
} from '../engine/haloCatalog';
import { MonsterElementIcon, getElementVisual } from './MonsterAndKaijuIcons';
import { AssetGalleryTab } from './AssetGalleryTab';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

const BIOME_UNIQUE_MECHANICS: Partial<
  Record<
    ArenaThemeId,
    {
      crafting: string;
      weatherAndTwists: string;
      specialNotes: string;
    }
  >
> = {
  classic: {
    crafting:
      'Standard arena crafting: sharpened spears, bows, snares, water filters, and Nightlock Blowdart Guns (Tier 1 DEX ranged weapon that inflicts poison).',
    weatherAndTwists:
      'Balanced Rain, Thunderstorms, Heatwaves, Freezing Nights, and Fog with zero biome-forced overrides.',
    specialNotes:
      'Preserves the authentic classic weapon lineup (including Sickle, Javelin, Battleaxe, and Trident) with baseline stealth and balanced scarcity.',
  },
  desert: {
    crafting:
      'Solar Water-Catch Tarp (INT 2+): distills +0.5 gal of clean drinking water every clear Day to combat extreme drought scarcity.',
    weatherAndTwists:
      'Triple Heatwave weight, near-zero rain, −6% open-terrain stealth penalty, and arid twists like blinding grit storms and dry glass-lightning.',
    specialNotes:
      'Desert weapons feature Bleed, Burn, Venom, Armor-Pierce, and Sand-Stagger combat traits rather than plain reskins.',
  },
  tundra: {
    crafting:
      'Thermal Fur Cloak (INT 2+): grants permanent immunity to Hypothermia during Freezing Nights and subzero Snowfall.',
    weatherAndTwists:
      'Rain becomes Snowfall (stealth/hunting drag & chill risk for weakened uncloaked tributes) and Thunderstorms become lethal Hailstorms that can overlap with Freezing Nights.',
    specialNotes:
      'Tundra weapons inflict Frostbite Chill (draining foe combat stamina), Heavy Stagger, and Armor-Sunder strikes.',
  },
  jungle: {
    crafting:
      'Dart-Frog Venom Coating (INT 2+): coats the tribute’s weapon in potent rainforest poison for automatic poison wound checks.',
    weatherAndTwists:
      '1.75× random encounter rate, 2.25× hostile predator weight, +8% dense-canopy stealth, frequent monsoon rains, and spore/vine twists.',
    specialNotes:
      'Jungle weapons deliver Venom, Ambush first-strike bonuses, and deep Bleed lacerations.',
  },
  ruins: {
    crafting:
      'Scrap-Armor Reinforcement (INT 2+): bolsters salvaged armor with steel plating, upgrading worn protection by +1 tier.',
    weatherAndTwists:
      'High fog and thunderstorm odds, +8% urban shadow stealth, automated Capitol sentry hazards, and live power-grid arc storms.',
    specialNotes:
      'Ruins weapons bring High-Voltage Shock (ignoring metal/heavy armor), Armor-Sunder, and Ambush urban strikes.',
  },
  volcano: {
    crafting:
      'Obsidian Edge Honing (INT 2+): knaps volcanic glass along melee weapons for a permanent +1 melee combat bonus.',
    weatherAndTwists:
      'Rain turns into choking Ashfall (visibility/stealth shift), Thunderstorms become dry Ash-Lightning strikes, and Heatwaves soar.',
    specialNotes:
      'Volcanic weapons sear foes with Burn injuries, Sunder enemy armor plates, and pierce shields with razor obsidian.',
  },
  archipelago: {
    crafting:
      'Tree-Tap Spile (INT 2+): extracts fresh potable water from mangrove trunks every Day since lagoon saltwater cannot be drunk untreated.',
    weatherAndTwists:
      'Clockwork Sector Pulses periodically trigger targeted coastal surges, tidal shifts, and tropical squalls across the reef spokes.',
    specialNotes:
      'Archipelago weapons apply Salt-Sting (worsening bleeding wounds in brine), Reach advantages, and Armor-Pierce harpoons.',
  },
  bayou: {
    crafting:
      'Cypress Tannin Poultice (INT 2+): grants protection against swamp-borne Bog-Rot infections from murky water and lacerations.',
    weatherAndTwists:
      'Heavy mist & fog (2.2× Fog weight), +10% stealth in hanging moss, and aggressive Bog-Infection risk on untreated swamp wounds.',
    specialNotes:
      'Bayou weapons carry Infection-Risk marsh blades, Venom fangs, and Bleed hook-spears.',
  },
  cavern: {
    crafting:
      'Bioluminescent Crystal Lantern (INT 2+): illuminates pitch-black tunnels to improve foraging, spotting ambushes, and navigating cave-ins.',
    weatherAndTwists:
      'Subterranean Cave-Drafts replace rain and Seismic Cave Tremors replace thunderstorms, with booming echoes in tight corridors.',
    specialNotes:
      'Cavern weapons feature Echo-Disorient (rattling foes in dark tunnels), Armor-Pierce crystal picks, and Ambush bonuses.',
  },
  alpine: {
    crafting:
      'Steel Climbing Crampons (INT 2+): stabilizes footing on sheer cliffs and icy ledges, improving escapes and reducing rockslide/chasm falls.',
    weatherAndTwists:
      'Thin high-altitude air brings Snowfall, Ridge Squall Hailstorms, frequent Freezing Nights, and violent ridge lightning.',
    specialNotes:
      'Alpine weapons combine Reach polearms, Heavy Stagger strikes, Chill blades, and Armor-Pierce ice picks.',
  },
  biodome: {
    crafting:
      'Voltage Shock-Coil (INT 2+): electrifies a tribute’s weapon for +1 bonus combat power against armored opponents.',
    weatherAndTwists:
      'Automated Mist Sprinklers replace rain, Control-Grid Surges replace storms, and pressurized Emergency Ration Lockers occasionally unseal.',
    specialNotes:
      'Biodome weapons specialize in High-Voltage Shock, Armor-Pierce rivet bolts, and Sunder plasma cutters.',
  },
  moor: {
    crafting:
      'Warding Iron Charm (INT 2+): steadies nerves against the moor’s supernatural nocturnal dread, helping prevent Insanity spirals.',
    weatherAndTwists:
      'Relentless spectral Fog (2.5× weight), elevated Blood Moon tension, +10% mist stealth, and eerie nocturnal sanity pressure.',
    specialNotes:
      'Moor weapons deliver Ambush fog strikes, Echo-Disorient phantom dread, and Bleed reaping scythes.',
  },
  savanna: {
    crafting:
      'Acacia Camo-Cloak (INT 2+): weaves golden tallgrass and thorny scrub into stealth cover across the exposed plains.',
    weatherAndTwists:
      'Blistering Heatwaves (2.4× weight), scarce watering holes forcing territorial clashes, sweeping brushfires, and stampedes.',
    specialNotes:
      'Savanna weapons excel at Reach hunting spears, Bleed serrated blades, and high-impact Stagger clubs.',
  },
};

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  const [activeTab, setActiveTab] = useState<'core' | 'biomes' | 'assets'>('core');
  const [selectedBiomeId, setSelectedBiomeId] = useState<ArenaThemeId>('classic');
  const [biomeQuery, setBiomeQuery] = useState('');

  const selectedTheme = ARENA_THEMES[selectedBiomeId];
  const biomeMeta = useMemo(() => {
    const legacy = BIOME_UNIQUE_MECHANICS[selectedBiomeId];
    if (legacy) return legacy;
    const um = selectedTheme.uniqueMechanics;
    if (um?.guideSummary) {
      return um.guideSummary;
    }
    return {
      crafting:
        'Standard arena crafting: spears, bows, snares, water filters, and poison blowdarts.',
      weatherAndTwists: `Stealth ${selectedTheme.terrain.stealthBonus >= 0 ? '+' : ''}${Math.round(
        selectedTheme.terrain.stealthBonus * 100
      )}%, Encounter Rate ${selectedTheme.randomEncounterMultiplier.toFixed(2)}×.`,
      specialNotes:
        selectedBiomeId === 'warzone'
          ? 'High-lethality military firearms (Tiers 5–10) dramatically amplify firepower alongside tactical armor and artillery events.'
          : 'Combines bespoke signature biome weapons with compatible shared classics and unique biome combat traits.',
    };
  }, [selectedBiomeId, selectedTheme]);

  const filteredBiomeList = useMemo(() => {
    const q = biomeQuery.trim().toLowerCase();
    if (!q) return ARENA_THEME_LIST;
    return ARENA_THEME_LIST.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
    );
  }, [biomeQuery]);

  const { signatureWeapons, sharedWeapons } = useMemo(() => {
    const pool = getBiomeWeaponPoolIds(selectedBiomeId);
    const sig = pool.signature
      .map((id) => WEAPONS[id])
      .filter(Boolean)
      .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
    const shared = pool.shared
      .map((id) => WEAPONS[id])
      .filter(Boolean)
      .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
    return { signatureWeapons: sig, sharedWeapons: shared };
  }, [selectedBiomeId]);

  const biomeArmors = useMemo(() => {
    if (selectedBiomeId === 'classic') {
      return ['padded', 'leather', 'chainmail', 'kevlar']
        .map((id) => ARMORS[id])
        .filter(Boolean);
    }
    const overrides = BIOME_ARMOR_OVERRIDES[selectedBiomeId] ?? {};
    const ids = Array.from(new Set(Object.values(overrides).filter(Boolean) as string[]));
    return ids
      .map((id) => ARMORS[id])
      .filter(Boolean)
      .sort((a, b) => a.tier - b.tier);
  }, [selectedBiomeId]);

  const biomeSystemGuide = useMemo(
    () => getBiomeSystemGuide(selectedBiomeId),
    [selectedBiomeId]
  );

  const biomeSuperpowerPool = useMemo(
    () => getBiomeSuperpowerPool(selectedBiomeId),
    [selectedBiomeId]
  );

  const [monsterElementFilter, setMonsterElementFilter] = useState<'ALL' | MonsterElement>('ALL');
  const [monsterRarityFilter, setMonsterRarityFilter] = useState<'ALL' | MonsterRarity>('ALL');
  const [monsterSearch, setMonsterSearch] = useState('');

  const filteredDarkMonsters = useMemo(() => {
    const q = monsterSearch.trim().toLowerCase();
    return DARK_MONSTER_CATALOG.filter((m) => {
      if (
        monsterElementFilter !== 'ALL' &&
        m.element !== monsterElementFilter &&
        m.secondaryElement !== monsterElementFilter
      ) {
        return false;
      }
      if (monsterRarityFilter !== 'ALL' && m.rarity !== monsterRarityFilter) {
        return false;
      }
      if (!q) return true;
      const mech = MONSTER_MECHANICS[m.mechanicId];
      return (
        m.name.toLowerCase().includes(q) ||
        m.stage2Name.toLowerCase().includes(q) ||
        m.stage3Name.toLowerCase().includes(q) ||
        m.epithet.toLowerCase().includes(q) ||
        m.element.toLowerCase().includes(q) ||
        (m.secondaryElement?.toLowerCase().includes(q) ?? false) ||
        m.rarity.toLowerCase().includes(q) ||
        m.signatureMove.toLowerCase().includes(q) ||
        mech.name.toLowerCase().includes(q)
      );
    });
  }, [monsterElementFilter, monsterRarityFilter, monsterSearch]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const allAreaEvents = [
    ...selectedTheme.arenaEvents.forest.map((e) => ({
      ...e,
      regionName: selectedTheme.locationLabels.forest,
    })),
    ...selectedTheme.arenaEvents.field.map((e) => ({
      ...e,
      regionName: selectedTheme.locationLabels.field,
    })),
    ...selectedTheme.arenaEvents.lake.map((e) => ({
      ...e,
      regionName: selectedTheme.locationLabels.lake,
    })),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-heading"
    >
      <div className="w-full max-w-4xl bg-[#181F26] border border-[#2A3441] rounded-xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#2A3441]">
          <div className="flex items-center gap-3">
            <h2 id="rules-heading" className="text-xl font-bold text-[#F8FAFC]">
              Arena Mechanics Reference
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-[#0F1419] border border-[#2A3441] p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab('core')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'core'
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Core Mechanics
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('biomes')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'biomes'
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Biomes &amp; Arenas ({ARENA_THEME_LIST.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('assets')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'assets'
                    ? 'bg-[#D4AF37] text-[#0F1419]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Assets
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close reference"
              className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#0F1419] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {activeTab === 'core' ? (
          <div className="p-6 overflow-y-auto space-y-5 text-sm text-[#CBD5E1] leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                Tributes, Stats, Game Presets &amp; Pre-Game Setup
              </h3>
              <p>
                Each tribute (1 to 8 per district across 12 districts, or 13 with District 13 enabled) starts with 8 stat points distributed across Strength, Dexterity, Intelligence, and Charisma (0 to 4 each, or custom totals if unlocked). Use the <strong>Game Rules Preset Selector</strong> on the setup screen to switch between Standard rules, <strong>13 specialized rulesets</strong> (such as <em>Bloodbath Blitz</em>, <em>No Alliances (Solo FFA)</em>, <em>Faction Warfare</em>, <em>Bare-Hands Survival</em>, <em>Gamemaker&apos;s Nightmare</em>, <em>Capitol Soap Opera</em>, <em>Backstabbers &amp; Traitors</em>, <em>Star-Crossed Lovers</em>, <em>Pure Canon</em>, <em>Blood Moon Apocalypse</em>, and <em>Low-Tech Ironman</em>), and all <strong>8 Holiday Specials</strong>. You can also lock slots, configure Custom Starting Teams and Pre-Game Relationships, or launch an all-champion <strong>Victor Quell</strong>. Initial Strength versus Dexterity permanently determines weapon preference. Critical injuries can temporarily lower Strength and Dexterity down to -4, and Intelligence and Charisma down to -2.
              </p>
            </section>

            <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                Pre-Game Training &amp; Capitol Interviews
              </h3>
              <p>
                Enabling <strong>Pre-Game Training &amp; Interviews</strong> runs a dedicated pre-Bloodbath showcase before tributes enter the arena (and automatically adjusts the default sponsor donation threshold to 100 while doubling Charisma&apos;s base popularity). Tributes train in the Capitol hall, where Charisma, district ties, courage, and morality can forge Loyal Allies, Bitter Rivals, or early Romances. Each tribute performs a demonstration for the Gamemakers to earn a 0/12–12/12 score (awarding -1 to +5 showcase popularity), followed by selective Caesar Flickerman Capitol Interviews. In <strong>Gamemaker Mode</strong>, you can override any tribute&apos;s 0–12 score live on the Training page.
              </p>
            </section>

            <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                {ARENA_THEME_LIST.length} Arena Biomes, Firearms, Unique Weapon Traits &amp; Biome Mechanics
              </h3>
              <p>
                Choose from <strong>{ARENA_THEME_LIST.length} distinct Arena Biomes</strong>—spanning the Original 5 Arenas, 8 natural extremes, Holiday wonderlands, Sci-Fi &amp; Cyberpunk megacities, Warzone battlefields (with high-tier military firearms), Fantasy &amp; Mythology realms, Horror settings, and Historical epochs—or select <strong>Random Biome</strong>. Open the <strong>Biomes &amp; Arenas</strong> tab above for every biome&apos;s weapons, crafting, hazards, wildlife, regional events, and 4+ final events, or open <strong>Assets</strong> to inspect all panoramic banners and theme symbols.
              </p>
              <p>
                <strong>Unique Biome Weapon Traits &amp; Hand-to-Hand Mode:</strong> Every non-classic biome equips signature weapons with mechanical combat traits (Armor-Pierce, Sunder, Shock, Reach, Ambush, Stagger, Burn, Chill, Bleed, Salt-Sting, Venom, Infection-Risk, Echo-Disorient) mixed with compatible classics. Prefer pure brawling? Enable <strong>Hand-to-Hand Only (Bare-Knuckle Brawl)</strong> to ban all weapons and armor completely, or unleash <strong>Maximum Chaos</strong> for over-the-top disasters and betrayals.
              </p>
            </section>

            <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                Bloodbath, Combat, Hatreds &amp; Critical Injuries
              </h3>
              <p>
                Before the gong sounds, tributes rise onto their podiums for a 3-2-1 countdown (0.5% chance to step off early onto a podium mine). Combat Score equals a tribute&apos;s governing stat plus Weapon Tier (0–5) plus Armor Tier (0–4), plus biome weapon trait matchups and ally bonuses. In outnumbered N-vs-1 fights, each attacker has an (N &minus; 1)% friendly-fire chance (doubled per insanity injury). Hatreds prioritize murdered lovers, pre-game rivalries, and betrayals—halving persuasion odds, eliminating mercy, and escalating active rivalries into vendetta duels tracked in the live <strong>Storylines</strong> tab.
              </p>
              <p>
                Three untreated critical injuries cause death—unless only one tribute remains, in which case the Gamemakers intervene 90% of the time. Ointment cures poison and antibiotics cure illnesses and infections (excluding hypothermia). Tributes with bandages also carry sleeping syrup to safely keep a twice-injured partner back at camp before The Feast.
              </p>
            </section>

            <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                Camp Guards, Stealth, Sabotage &amp; Alliances
              </h3>
              <p>
                Teams form before the Bloodbath (unless Custom Starting Teams or No Alliances are active) with leaders elected via Charisma-weighted raffles. Weapon crafters, critically injured members, and camp guards defend camp and traps by day. Ranged attackers discovering a mined camp can detonate mines from afar via an Intelligence check. Solo Intelligence 3–4 tributes with a critical injury can camouflage themselves, and desperate loners can attempt Foxface-style camp skimming at double stealth odds. Night brings romances, secret affairs, breakups, mutinies, and betrayals.
              </p>
            </section>

            <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                Weather, Blood Moon, Sponsors &amp; Gamemaker Mode
              </h3>
              <p>
                Tributes brave biome-adapted weather (Rain/Snowfall/Ashfall/Cave-Drafts/Mist Sprinklers, Thunderstorms/Hailstorms/Ridge Squalls/Ash-Lightning/Tremors/Grid Surges, Heatwaves, Freezing Nights, and Fog) governed in part by Karma. <strong>Blood Moons</strong> double insanity, encounters, romance/seduction, and betrayals, force all random encounters to be bad, darken morality, and unleash each biome&apos;s unique Combat Score 8 apex predator. Popularity builds Capitol sponsor funds toward donations, hot storylines earn extra sponsor heat, and <strong>Gamemaker Mode</strong> lets you stack weather, trigger biome events, drop custom gear, place Capitol Bounties, and dictate the Two-Victor Rule live.
              </p>
            </section>

            <section className="space-y-1.5 pt-4 border-t border-[#2A3441]">
              <h3 className="text-base font-semibold text-[#D4AF37]">
                Audio, Storylines, Achievements, Themes &amp; Custom Symbols
              </h3>
              <p>
                Procedural Web Audio soundscapes adapt dynamically to biomes, weather, Blood Moons, and Arena Events. Open <strong>Achievements &amp; Themes</strong> to track all 101 User Achievements, export/import progress as JSON, and customize the entire site across <strong>{SITE_THEMES.length} Website Themes</strong>—including Default, Minimalist, <strong>Dark Minimalist</strong>, all <strong>8 Holiday Themes</strong> (with bespoke symbols like presents, crossed candy canes &amp; crossed reaper scythes), <strong>4 Seasons</strong>, all <strong>{ARENA_THEME_LIST.length} Arena Biome Themes</strong> (each unlocked by completing a game in that biome), and achievement-unlocked Panem &amp; style themes.
              </p>
            </section>
          </div>
        ) : activeTab === 'assets' ? (
          <AssetGalleryTab />
        ) : (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Biome Picker Strip */}
            <div className="px-6 py-3.5 bg-[#131920] border-b border-[#2A3441] space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={biomeQuery}
                  onChange={(e) => setBiomeQuery(e.target.value)}
                  placeholder={`Search all ${ARENA_THEME_LIST.length} biomes...`}
                  className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
                />
                {biomeQuery && (
                  <button
                    type="button"
                    onClick={() => setBiomeQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {filteredBiomeList.map((theme) => {
                  const active = theme.id === selectedBiomeId;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSelectedBiomeId(theme.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F8FAFC]'
                          : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#475569]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: theme.accentHex }}
                      />
                      <span>{theme.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Biome Deep Dive */}
            <div className="p-6 space-y-5 text-sm text-[#CBD5E1] leading-relaxed">
              {/* Biome Header */}
              <div className="rounded-xl border border-[#2A3441] bg-[#0F1419]/80 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: selectedTheme.accentHex }}
                    />
                    <h3 className="text-lg font-bold text-[#F8FAFC]">{selectedTheme.name}</h3>
                  </div>
                  <span className="text-[11px] font-mono text-[#94A3B8] bg-[#181F26] border border-[#2A3441] px-2 py-0.5 rounded">
                    Complete a game here to unlock the {selectedTheme.name} Site Theme
                  </span>
                </div>
                <p className="text-xs text-[#CBD5E1]">{selectedTheme.description}</p>

                {/* Regions & Modifiers */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                  {(['cornucopia', 'forest', 'field', 'lake'] as const).map((loc) => (
                    <div
                      key={loc}
                      className="rounded-lg bg-[#181F26] border border-[#2A3441] px-2.5 py-2"
                    >
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                        {loc === 'cornucopia' ? 'Center' : loc}
                      </div>
                      <div className="text-xs font-semibold text-[#F8FAFC] mt-0.5">
                        {selectedTheme.locationLabels[loc]}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono text-[#94A3B8]">
                  <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441]">
                    Stealth: {selectedTheme.terrain.stealthBonus >= 0 ? '+' : ''}
                    {Math.round(selectedTheme.terrain.stealthBonus * 100)}%
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441]">
                    Food Hunting: {selectedTheme.scarcity.foodHuntMultiplier.toFixed(2)}&times;
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441]">
                    Water Availability: {selectedTheme.scarcity.waterSearchMultiplier.toFixed(2)}&times;
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441]">
                    Encounter Rate: {selectedTheme.randomEncounterMultiplier.toFixed(2)}&times;
                  </span>
                </div>
              </div>

              {/* Unique Mechanics & Crafting */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-lg border border-[#2A3441] bg-[#131920] p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Biome Crafting
                  </div>
                  <p className="text-xs text-[#CBD5E1]">{biomeMeta.crafting}</p>
                </div>
                <div className="rounded-lg border border-[#2A3441] bg-[#131920] p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
                    <Flame className="w-3.5 h-3.5" />
                    Weather &amp; Twists
                  </div>
                  <p className="text-xs text-[#CBD5E1]">{biomeMeta.weatherAndTwists}</p>
                </div>
                <div className="rounded-lg border border-[#2A3441] bg-[#131920] p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                    <Shield className="w-3.5 h-3.5" />
                    Combat Identity
                  </div>
                  <p className="text-xs text-[#CBD5E1]">{biomeMeta.specialNotes}</p>
                </div>
              </div>

              {/* Dedicated Biome-Specific System Guide Box */}
              {biomeSystemGuide && (
                <div className="rounded-xl border border-[#D4AF37]/40 bg-[#131920] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#FDE68A]">
                      <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
                      <span>Special Biome System: {biomeSystemGuide.systemTitle}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {biomeSystemGuide.summary}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#E6ECF2] list-disc pl-4">
                    {biomeSystemGuide.mechanics.map((line, i) => (
                      <li key={i} className="leading-relaxed">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Superpowers / Ability Gimmicks Box (for all Superpower, Lantern & Bending Biomes) */}
              {biomeSuperpowerPool && (
                <div className="rounded-xl border border-[#38BDF8]/40 bg-[#0D1622] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#7DD3FC]">
                      <Zap className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      <span>
                        {biomeSuperpowerPool.mode === 'dragon_rider'
                          ? `Bonded Dragon Roster: ${biomeSuperpowerPool.title}`
                          : `Unique Abilities & Powers: ${biomeSuperpowerPool.title}`}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                      {biomeSuperpowerPool.powers.length}{' '}
                      {biomeSuperpowerPool.mode === 'dragon_rider'
                        ? 'Possible Dragon Species'
                        : 'Possible Abilities'}{' '}
                      · Replaces Standard Weapons
                    </span>
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {biomeSuperpowerPool.intro}{' '}
                    {biomeSuperpowerPool.mode === 'dragon_rider'
                      ? 'Every dragon serves as its rider’s combat mount and weapon, carries real strengths and weaknesses tied to weather, terrain, and opposing dragon classes, and deepens its bond through battle.'
                      : 'Each tribute’s assigned power functions directly as their primary combat weapon (power rating 0–12), brings unique passive/matchup mechanics, and evolves strictly through real arena events—with a chance to awaken a Secondary Mutation / additional superpower.'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                    {biomeSuperpowerPool.powers.map((pw) => (
                      <div
                        key={pw.name}
                        className="rounded-lg border border-[#2A3441] bg-[#0F1419]/85 px-3 py-2 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#F8FAFC]">
                            {pw.name}
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-[#7DD3FC] shrink-0">
                            Lvl {pw.minLevel}–{pw.maxLevel}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-[#94A3B8]">
                          {pw.category} ·{' '}
                          {biomeSuperpowerPool.mode === 'dragon_rider'
                            ? pw.isRanged
                              ? 'Aerial Breath / Ranged'
                              : 'Close-Pass / Talon'
                            : pw.isRanged
                            ? 'Ranged'
                            : 'Close Quarters'}
                        </div>
                        <p className="text-[11px] text-[#CBD5E1] leading-snug">
                          {pw.description}
                        </p>
                        {pw.strengths && (
                          <div className="text-[10px] leading-snug text-[#6EE7B7]">
                            <span className="font-semibold">Strengths:</span> {pw.strengths}
                          </div>
                        )}
                        {pw.weaknesses && (
                          <div className="text-[10px] leading-snug text-[#FCA5A5]">
                            <span className="font-semibold">Weaknesses:</span> {pw.weaknesses}
                          </div>
                        )}
                        {pw.mechanicLabel && (
                          <div className="pt-1 border-t border-[#1E293B] text-[10px] leading-snug text-[#FDE68A]">
                            <span className="font-semibold text-[#F59E0B]">{pw.mechanicLabel}:</span>{' '}
                            <span className="text-[#CBD5E1]">{pw.mechanicSummary}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Halo: Installation 04 Full Arsenal, Vehicles, Faction Enemies & Map Bosses */}
              {selectedBiomeId === 'halo_ring' && (
                <div className="rounded-xl border border-[#38BDF8]/40 bg-[#131920] p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#7DD3FC]">
                      <Shield className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      <span>
                        Installation 04 Armory &amp; Threat Database ({Object.keys(HALO_WEAPONS).length} Weapons · {Object.keys(HALO_VEHICLES).length} Vehicles · {Object.keys(HALO_ENEMIES).length} Enemies · {Object.keys(HALO_BOSSES).length} Bosses)
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                      Dual-Wield (0.75×) · Splash Grenades · Hijacking &amp; EMP
                    </span>
                  </div>

                  {/* Armors & Grenades */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1">
                      <div className="text-[11px] font-bold text-[#7DD3FC] uppercase tracking-wider">
                        UNSC &amp; Spartan Armor (3 Tiers)
                      </div>
                      {Object.values(HALO_ARMOR_META).map((arm) => (
                        <div key={arm.id} className="text-[10.5px] text-[#CBD5E1]">
                          <strong className="text-[#F8FAFC]">{arm.name}</strong> — Tier {arm.tier} ({arm.rarity.replace('_', ' ')})
                          {arm.id === 'halo_mjolnir_plate' ? ' · Raises Fists to Tier 2 STR + Energy Shield' : ''}
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1">
                      <div className="text-[11px] font-bold text-[#F5D76E] uppercase tracking-wider">
                        Single-Use Splash Grenades (STR/DEX · No Dual-Wield)
                      </div>
                      {Object.values(HALO_GRENADES).map((g) => (
                        <div key={g.id} className="text-[10.5px] text-[#CBD5E1]">
                          <strong className="text-[#F8FAFC]">{g.name}</strong> — Tier {g.tier} ({g.rarity.replace('_', ' ')}) · Multi-target splash + friendly-fire risk
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Single-Use Equipment & Flood Escalation / Drop Pods */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1">
                      <div className="text-[11px] font-bold text-[#6EE7B7] uppercase tracking-wider">
                        4 Single-Use Tactical Equipment Pickups
                      </div>
                      {Object.values(HALO_EQUIPMENT).map((eq) => (
                        <div key={eq.id} className="text-[10.5px] text-[#CBD5E1]">
                          <strong className="text-[#F8FAFC]">{eq.name}</strong> ({eq.rarity.replace('_', ' ')}) — {eq.description}
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1.5 text-[10.5px] text-[#CBD5E1]">
                      <div className="text-[11px] font-bold text-[#C084FC] uppercase tracking-wider">
                        Flood Outbreak Escalation, Drop Pods &amp; Faction Battles
                      </div>
                      <div>
                        <strong className="text-[#F8FAFC]">Outbreak Arc (Stages 0–3):</strong> Days 1–2 feature Covenant patrols only (zero Flood or Sentinels). Containment breaches on Day 3–4, and by Day 5+ Flood hordes &amp; Sentinel legions dominate spawns.
                      </div>
                      <div>
                        <strong className="text-[#F8FAFC]">UNSC Drop Pods &amp; Ordnance:</strong> Orbital resupply pods slam into sectors mid-game, sparking scrambles for heavy weapons, grenades, MJOLNIR armor, and tactical equipment.
                      </div>
                      <div>
                        <strong className="text-[#F8FAFC]">2-Way &amp; 3-Way Faction Battles:</strong> Once the outbreak begins, Covenant, Flood, and Sentinels clash directly in chaotic multi-faction firefights that tributes can exploit or survive.
                      </div>
                    </div>
                  </div>

                  {/* 8 Activatable Halo Skulls */}
                  <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-[#38BDF8] uppercase tracking-wider">
                      8 Activatable Halo Skulls (Configure in Arena Setup)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
                      {HALO_SKULL_LIST.map((skull) => (
                        <div key={skull.id} className="rounded border border-[#2A3441] bg-[#181F26] p-2 space-y-0.5 text-[10px]">
                          <div className="font-bold text-[#F8FAFC]">{skull.name}</div>
                          <div className="text-[#7DD3FC] font-medium">{skull.tagline}</div>
                          <div className="text-[#94A3B8] leading-snug">{skull.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 6 Map-Tracked Halo Bosses */}
                  <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-[#FCA5A5] uppercase tracking-wider">
                      6 Map-Tracked Halo Bosses
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {Object.values(HALO_BOSSES).map((boss) => (
                        <div key={boss.id} className="rounded border border-[#2A3441] bg-[#181F26] p-2 space-y-0.5">
                          <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-[#F8FAFC]">
                            <span>{boss.name}</span>
                            <span className="font-mono text-[#FCA5A5]">Score {boss.combatScore}</span>
                          </div>
                          <div className="text-[10px] text-[#94A3B8]">{boss.title}</div>
                          <div className="text-[10px] text-[#CBD5E1]">{boss.dropNote}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 14 Vehicles */}
                  <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-[#6EE7B7] uppercase tracking-wider">
                      14 Halo Vehicles (3 Hull Damage · Driver Uses INT · Hijack &amp; Splatter)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {Object.values(HALO_VEHICLES).map((v) => (
                        <div key={v.id} className="rounded border border-[#2A3441] bg-[#181F26] px-2 py-1.5 text-[10px] text-[#CBD5E1]">
                          <div className="flex items-center justify-between gap-1 font-bold text-[#F8FAFC]">
                            <span>{v.name}</span>
                            <span className="font-mono text-[#6EE7B7]">
                              {v.id === 'falcon' ? 'T0/22/25' : `Tier ${v.tier}`}
                            </span>
                          </div>
                          <div className="text-[#94A3B8]">
                            Crew {v.minCrewToUse}–{v.maxCrew} · {v.rarity.replace('_', ' ')}
                            {v.flying ? ' · Flying' : ''}
                            {v.canSplatter ? ' · Splatter' : ''}
                            {v.splashDamage ? ' · Splash' : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 39 Weapons */}
                  <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-[#F5D76E] uppercase tracking-wider">
                      39 Halo Weapons (Tiers, Rarities &amp; Tactical Flags)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-1">
                      {Object.values(HALO_WEAPONS)
                        .sort((a, b) => a.tier - b.tier)
                        .map((w) => {
                          const flags = [
                            w.dualWield ? (w.dualWieldOnlyWithSelf ? 'Dual (Same Only)' : 'Dual-Wield') : null,
                            w.closeRange ? 'Close' : null,
                            w.splashDamage ? 'Splash' : null,
                            w.canSupercombine ? 'Supercombine' : null,
                            w.canEmp ? 'EMP' : null,
                            w.goodAgainstFlyingVehicles ? 'Anti-Air' : w.goodAgainstVehicles ? 'Anti-Veh' : null,
                            w.badAgainstVehicles ? 'Weak vs Veh' : null,
                          ].filter(Boolean);
                          return (
                            <div key={w.id} className="rounded border border-[#2A3441] bg-[#181F26] px-2 py-1.5 text-[10px] text-[#CBD5E1]">
                              <div className="flex items-center justify-between gap-1 font-bold text-[#F8FAFC]">
                                <span className="truncate">{w.name}</span>
                                <span className="font-mono text-[#F5D76E] shrink-0">T{w.tier}</span>
                              </div>
                              <div className="text-[#94A3B8]">
                                {w.statType === 'either' ? 'STR/DEX' : w.statType.toUpperCase()} · {w.rarity.replace('_', ' ')}
                                {flags.length > 0 ? ` · ${flags.join(', ')}` : ''}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Enemy Faction Roster Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {(['covenant', 'flood', 'sentinel'] as const).map((fac) => {
                      const list = Object.values(HALO_ENEMIES).filter((e) => e.faction === fac);
                      const getEnemyScore = (en: (typeof list)[number]) => {
                        if (typeof en.baseCombatScore === 'number') return en.baseCombatScore;
                        const scores = (en.weaponVariants ?? [])
                          .map((v) => v.combatScore)
                          .filter((s): s is number => typeof s === 'number');
                        if (scores.length > 0) return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
                        return 12 + (en.shieldScoreBonus ?? 0);
                      };
                      return (
                        <div key={fac} className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-2.5 space-y-1">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#F8FAFC]">
                            {fac} ({list.length} Units)
                          </div>
                          <div className="text-[10px] text-[#94A3B8] max-h-32 overflow-y-auto space-y-0.5 pr-1">
                            {list
                              .sort((a, b) => getEnemyScore(a) - getEnemyScore(b))
                              .map((en) => (
                                <div key={en.id} className="flex justify-between gap-1">
                                  <span className="truncate text-[#CBD5E1]">{en.name}</span>
                                  <span className="font-mono text-[#F5D76E] shrink-0">~{getEnemyScore(en)}</span>
                                </div>
                              ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Monster-Tamer Wilderness: Full 96-Species Dark Monster Compendium + Gyms + Capture Orbs */}
              {selectedBiomeId === 'monster_tamer' && (
                <div className="rounded-xl border border-[#EF4444]/40 bg-[#131920] p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#FCA5A5]">
                      <MonsterElementIcon element="Sanguine" className="w-4 h-4 text-[#F43F5E] shrink-0" />
                      <span>Dark Monster Compendium ({DARK_MONSTER_CATALOG.length} Original Species)</span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                      12 Elements · Dual-Types · 1/2/3-Stage Lines · 12 Conditional Legendaries
                    </span>
                  </div>

                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    Every tribute starts with a Common/Uncommon starter weighted by stats, traits &amp; element affinity,
                    and can carry up to <strong>6 monsters</strong> deployed one at a time (in 2v1/3v1 outnumbered clashes, each tribute fields one active monster simultaneously). Whenever a monster is downed, its trainer releases their next standing beast—tributes, Gym Leaders, and Rocketeers are only defeated after their <strong>last</strong> standing monster falls. Wild captures require <strong>3 tiers of Capture Orbs</strong>; defeated tributes &amp; rare Syndicate Rocketeers (never Legendaries) are looted directly without orbs. Knocked-out monsters revive inside their orbs at the end of each Night.
                  </p>

                  {/* 12 Monster Element Types & Themes Guide */}
                  <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] font-bold text-[#FCA5A5] uppercase tracking-wider">
                        12 Monster Types &amp; Elemental Themes
                      </div>
                      <span className="text-[10px] font-mono text-[#94A3B8]">
                        Each type has unique attack kill &amp; wound messaging + 3 strengths / 3 weaknesses
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {MONSTER_ELEMENTS.map((el) => {
                        const vis = getElementVisual(el);
                        const desc = MONSTER_ELEMENT_DESCRIPTIONS[el];
                        return (
                          <div
                            key={el}
                            className="rounded-md bg-[#131920] border border-[#2A3441]/90 p-2.5 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${vis.pillClass}`}
                              >
                                <MonsterElementIcon element={el} className="w-3 h-3" />
                                <span>{el}</span>
                              </span>
                              <span className="text-[10px] font-semibold text-[#F5D76E] text-right">
                                {desc.basedOn}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#CBD5E1] leading-snug">
                              {desc.description}
                            </p>
                            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[9.5px] font-mono pt-0.5">
                              <span className="text-[#6EE7B7]">
                                Strong vs: {ELEMENT_SUPER_EFFECTIVE[el].join(', ')}
                              </span>
                              <span className="text-[#FCA5A5]">
                                Weak to: {ELEMENT_WEAK_TO[el].join(', ')}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Capture Orb Tiers & Blood-Pit Gym Leaders quick reference */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#F5D76E] uppercase tracking-wider">
                        Capture Orb Tiers
                      </div>
                      {Object.values(CAPTURE_ORB_DEFS).map((orb) => (
                        <div key={orb.tier} className="text-[10.5px] text-[#CBD5E1]">
                          <strong className="text-[#F8FAFC]">{orb.name}</strong> ({orb.catchMultiplier}× catch): {orb.description}
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] p-3 space-y-1.5 max-h-56 overflow-y-auto">
                      <div className="text-[11px] font-bold text-[#FCA5A5] uppercase tracking-wider">
                        Blood-Pit Gym Leaders (12 Type Specialists + 1 Rare Apex Champion)
                      </div>
                      <div className="text-[10px] text-[#94A3B8]">
                        Type-themed Wardens field 3–5 monsters matching their element with a small chance of that type&apos;s Legendary. Silent Champion Crimson is the rarest &amp; hardest encounter: 6 varied-type monsters with high odds of 1–2 Legendaries!
                      </div>
                      {GYM_LEADERS.map((gym) => (
                        <div
                          key={gym.id}
                          className={`text-[10.5px] ${
                            gym.isApexChampion
                              ? 'text-[#FDE68A] bg-[#EF4444]/10 border border-[#EF4444]/35 rounded px-2 py-1 mt-1'
                              : 'text-[#CBD5E1]'
                          }`}
                        >
                          <strong className={gym.isApexChampion ? 'text-[#FEF08A]' : 'text-[#F8FAFC]'}>
                            {gym.name}
                          </strong>{' '}
                          ({gym.specialtyElement ? `${gym.specialtyElement} · ` : 'Varied 6-Monster Champion · '}
                          {gym.roster.length} monsters · {gym.isApexChampion ? 'any sector, ultra-rare' : gym.location}) — <em>{gym.badgeName}</em>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Search, Rarity & Element Filter Bar */}
                  <div className="flex flex-col gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={monsterSearch}
                        onChange={(e) => setMonsterSearch(e.target.value)}
                        placeholder={`Search ${DARK_MONSTER_CATALOG.length} monsters, evolutions, dual-types, rarities, moves, or passives...`}
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0F1419] border border-[#2A3441] text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#EF4444]/60"
                      />
                    </div>
                    {/* Rarity filter pills */}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMonsterRarityFilter('ALL')}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                          monsterRarityFilter === 'ALL'
                            ? 'bg-[#D4AF37]/20 border-[#D4AF37]/60 text-[#F5D76E]'
                            : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        All Rarities
                      </button>
                      {MONSTER_RARITIES.map((rar) => (
                        <button
                          key={rar}
                          type="button"
                          onClick={() => setMonsterRarityFilter(rar)}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                            monsterRarityFilter === rar
                              ? 'bg-[#D4AF37]/20 border-[#D4AF37]/60 text-[#F5D76E]'
                              : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {rar} ({DARK_MONSTER_CATALOG.filter((m) => m.rarity === rar).length})
                        </button>
                      ))}
                    </div>

                    {/* Element filter pills with unique SVG symbols & colors */}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMonsterElementFilter('ALL')}
                        className={`px-2 py-1 rounded text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                          monsterElementFilter === 'ALL'
                            ? 'bg-[#EF4444]/20 border-[#EF4444]/60 text-[#FCA5A5]'
                            : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        All ({filteredDarkMonsters.length})
                      </button>
                      {MONSTER_ELEMENTS.map((el) => {
                        const vis = getElementVisual(el);
                        const active = monsterElementFilter === el;
                        return (
                          <button
                            key={el}
                            type="button"
                            onClick={() => setMonsterElementFilter(el)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                              active
                                ? vis.pillClass
                                : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                            }`}
                          >
                            <MonsterElementIcon element={el} className="w-3 h-3" />
                            <span>{el}</span>
                          </button>
                        );
                      })}
                    </div>

                    {monsterElementFilter !== 'ALL' && (
                      <div className="rounded-lg bg-[#0F1419] border border-[#2A3441] px-3 py-2 space-y-1 text-[11px]">
                        <div className="text-[#F8FAFC] font-semibold">
                          {monsterElementFilter} — {MONSTER_ELEMENT_DESCRIPTIONS[monsterElementFilter].themeLabel}{' '}
                          <span className="text-[#F5D76E] font-normal">
                            ({MONSTER_ELEMENT_DESCRIPTIONS[monsterElementFilter].basedOn})
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#CBD5E1] leading-snug">
                          {MONSTER_ELEMENT_DESCRIPTIONS[monsterElementFilter].description}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          <span className="text-[#6EE7B7]">
                            <strong className="font-semibold">Super Effective vs:</strong>{' '}
                            {ELEMENT_SUPER_EFFECTIVE[monsterElementFilter].join(', ')}
                          </span>
                          <span className="text-[#FCA5A5]">
                            <strong className="font-semibold">Weak to:</strong>{' '}
                            {ELEMENT_WEAK_TO[monsterElementFilter].join(', ')}
                          </span>
                        </div>
                        <div className="text-[#93C5FD] text-[10.5px]">
                          <strong className="font-semibold">Tribute Training Affinity:</strong>{' '}
                          {ELEMENT_TRIBUTE_AFFINITIES[monsterElementFilter].summary}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Full Scrollable Monster Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[28rem] overflow-y-auto pr-1">
                    {filteredDarkMonsters.map((m) => {
                      const mech = MONSTER_MECHANICS[m.mechanicId];
                      const pVis = getElementVisual(m.element);
                      const sVis = m.secondaryElement ? getElementVisual(m.secondaryElement) : null;
                      return (
                        <div
                          key={m.id}
                          className={`rounded-lg border px-3 py-2.5 space-y-1.5 ${
                            m.rarity === 'Legendary'
                              ? 'border-[#D4AF37]/60 bg-[#17140D]'
                              : 'border-[#2A3441] bg-[#0F1419]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#F8FAFC] flex flex-wrap items-center gap-1.5">
                                <span>{m.name}</span>
                                <span
                                  className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold border ${
                                    m.rarity === 'Legendary'
                                      ? 'bg-[#D4AF37]/20 border-[#D4AF37]/60 text-[#F5D76E]'
                                      : m.rarity === 'Apex'
                                      ? 'bg-purple-500/15 border-purple-500/45 text-purple-300'
                                      : m.rarity === 'Rare'
                                      ? 'bg-sky-500/15 border-sky-500/45 text-sky-300'
                                      : 'bg-[#181F26] border-[#2A3441] text-[#94A3B8]'
                                  }`}
                                >
                                  {m.rarity}
                                </span>
                              </div>
                              <div className="text-[10px] font-mono text-[#94A3B8]">
                                {getEvolutionLineLabel(m)}
                              </div>
                              <div className="text-[10px] text-[#94A3B8]">
                                {m.epithet} · {m.archetype}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-mono font-bold ${pVis.pillClass}`}>
                                <MonsterElementIcon element={m.element} className="w-3 h-3" />
                                {m.element}
                              </span>
                              {sVis && (
                                <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-mono font-bold ${sVis.pillClass}`}>
                                  <MonsterElementIcon element={m.secondaryElement!} className="w-3 h-3" />
                                  {m.secondaryElement}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#FCA5A5]">
                              ATK {m.stats.atk}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#93C5FD]">
                              DEF {m.stats.def}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#6EE7B7]">
                              SPD {m.stats.spd}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#C4B5FD]">
                              SPEC {m.stats.spec}
                            </span>
                          </div>

                          <div className="text-[10px] text-[#94A3B8] font-mono">
                            Habitats: <span className="text-[#CBD5E1]">{m.preferredLocations.join(', ')}</span>
                            {m.preferredWeathers && m.preferredWeathers.length > 0 && (
                              <> · Weather: <span className="text-[#CBD5E1]">{m.preferredWeathers.join(', ')}</span></>
                            )}
                          </div>

                          {m.legendaryCondition && (
                            <div className="text-[10px] text-[#F5D76E] bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded px-2 py-1">
                              <strong>Legendary Spawn Condition:</strong> {m.legendaryCondition.conditionLabel}
                            </div>
                          )}

                          {/* Evolution Stage Descriptions */}
                          <div className="rounded-md bg-[#131920] border border-[#2A3441]/80 px-2.5 py-2 space-y-1">
                            {getMonsterAllStageDescriptions(m).map((evo) => (
                              <div key={`${m.id}_st_${evo.stage}`} className="text-[10px] leading-snug text-[#CBD5E1]">
                                <span className="font-semibold text-[#F8FAFC]">
                                  {m.maxStage > 1 ? `Stg ${evo.stage} · ${evo.name}:` : `${evo.name}:`}
                                </span>{' '}
                                {evo.description}
                              </div>
                            ))}
                          </div>

                          {/* All Learnable Moves — Color-Coded by Type (White = Any-Type Universal) */}
                          {(() => {
                            const movePool = getSpeciesMovePool(m);
                            const seen = new Set<string>();
                            const uniqueMoves = movePool.filter((mv) => {
                              if (seen.has(mv.name)) return false;
                              seen.add(mv.name);
                              return true;
                            });
                            return (
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2 text-[10px]">
                                  <span className="font-semibold text-[#FDE68A]">
                                    Moves ({uniqueMoves.length})
                                  </span>
                                  <span className="text-[9px] font-mono text-[#94A3B8]">
                                    Colored = Type · <span className="text-white">White</span> = Any Type
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {uniqueMoves.map((mv) => {
                                    const mvEl = mv.element;
                                    const mvColorClass = mvEl ? getElementVisual(mvEl).textClass : 'text-white';
                                    const isSig = mv.scope === 'unique';
                                    return (
                                      <span
                                        key={`${m.id}_mv_${mv.id}`}
                                        className={`px-1.5 py-0.5 rounded bg-[#181F26] border text-[9.5px] font-medium ${
                                          isSig ? 'border-[#D4AF37]/55' : 'border-[#2A3441]'
                                        } ${mvColorClass}`}
                                        title={`${mv.name} (${mvEl ?? 'Universal / Any Type'} · Power ${mv.power}${isSig ? ' · Signature Move' : ''})`}
                                      >
                                        {isSig ? '★ ' : ''}
                                        {mv.name}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          <div className="text-[10px] leading-snug text-[#6EE7B7]">
                            <span className="font-semibold">Strengths:</span>{' '}
                            <span className="text-[#CBD5E1]">{m.strengths}</span>
                          </div>
                          <div className="text-[10px] leading-snug text-[#FCA5A5]">
                            <span className="font-semibold">Weaknesses:</span>{' '}
                            <span className="text-[#CBD5E1]">{m.weaknesses}</span>
                          </div>

                          <div className="pt-1 border-t border-[#2A3441] text-[10px] leading-snug">
                            <span className="font-semibold text-[#38BDF8]">
                              {mech.name}:
                            </span>{' '}
                            <span className="text-[#CBD5E1]">{mech.tributeEffect}</span>
                          </div>
                        </div>
                      );
                    })}
                    {filteredDarkMonsters.length === 0 && (
                      <div className="col-span-full text-center py-6 text-xs text-[#94A3B8]">
                        No monsters match "{monsterSearch}".
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Superhero Biomes Dedicated Roaming Crisis Bosses & Iconic Relics Box */}
              {(() => {
                const comicUniverse = getComicUniverseForTheme(selectedBiomeId);
                if (!comicUniverse) return null;
                const bosses = COMIC_CRISIS_BOSSES.filter((b) => b.universe === comicUniverse);
                const artifacts = COMIC_ARTIFACTS.filter((a) => a.universe === comicUniverse);
                return (
                  <div className="rounded-xl border border-[#F43F5E]/40 bg-[#170E14] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#FDA4AF]">
                        <Flame className="w-4 h-4 text-[#F43F5E] shrink-0" />
                        <span>Roaming Crisis Bosses &amp; Iconic Relics</span>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                        {bosses.length} Crisis Bosses · {artifacts.length} Contested Relics
                      </span>
                    </div>

                    <p className="text-xs text-[#CBD5E1] leading-relaxed">
                      Mid-game Crisis Bosses descend into outer sectors and patrol live on the Arena Map. Tributes sharing a sector with an active Crisis Boss can clash against it—and even bitter rivals can rally together to topple it for a permanent <strong className="text-[#FDE68A]">+2 Power Surge</strong> and a spot on the Results screen Crisis Boss report.
                    </p>

                    {/* Crisis Boss Roster */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDA4AF]">
                        Possible Roaming Crisis Bosses ({bosses.length})
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {bosses.map((boss) => (
                          <div
                            key={boss.id}
                            className="rounded-lg border border-[#3B1F2B] bg-[#0F1419]/90 p-2.5 space-y-0.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-bold text-[#F8FAFC] leading-snug">
                                {boss.name}
                              </span>
                              <span className="text-[10px] font-mono tabular-nums text-[#FCA5A5] shrink-0">
                                {boss.maxHp} HP
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-[#FB7185]">{boss.title}</div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug pt-0.5">
                              Threat: {boss.killCause}.
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Iconic Relics Roster */}
                    <div className="space-y-1.5 pt-2 border-t border-white/10">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
                        Contested Iconic Relics ({artifacts.length})
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {artifacts.map((art) => (
                          <div
                            key={art.id}
                            className="rounded-lg border border-[#D4AF37]/30 bg-[#0F1419]/90 p-2.5 space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#FDE68A]">{art.name}</span>
                              <span className="text-[10px] font-mono tabular-nums text-[#38BDF8] shrink-0">
                                +{art.combatBonus.toFixed(1)} Combat
                              </span>
                            </div>
                            <p className="text-[11px] text-[#CBD5E1] leading-snug">
                              {art.shortDesc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Godzilla Biome Dedicated Kaiju Roster Box */}
              {selectedBiomeId === 'godzilla_tokyo' && (
                <div className="rounded-xl border border-[#FB923C]/40 bg-[#17110D] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#FDBA74]">
                      <Flame className="w-4 h-4 text-[#FB923C] shrink-0" />
                      <span>Kaiju That Can Appear in Tokyo</span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                      Godzilla + {GODZILLA_GUEST_KAIJU.length} Guest Kaiju + Final Event Titans
                    </span>
                  </div>

                  {/* Godzilla (Resident Alpha) */}
                  <div className="rounded-lg border border-[#38BDF8]/45 bg-[#0B1522] p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#7DD3FC]">
                        Godzilla — King of the Monsters
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#38BDF8]">
                        Always Active From Start
                      </span>
                    </div>
                    <p className="text-[11px] text-[#CBD5E1]">
                      Prowls outer Tokyo sectors (Shinjuku, Tokyo Tower, Tokyo Bay), relocating between phases (~22% chance). Unleashes atomic breath and crushing footsteps on unlucky tributes in his sector, and automatically battles any Guest Kaiju that enters his zone.
                    </p>
                  </div>

                  {/* All 9 Spawnable Guest Kaiju */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDBA74]">
                      Spawnable Rival Kaiju ({GODZILLA_GUEST_KAIJU.length}) — Each Has Its Own Arrival &amp; Godzilla Fight Event
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {GODZILLA_GUEST_KAIJU.map((k) => (
                        <div
                          key={k.id}
                          className="rounded-lg border border-[#2A3441] bg-[#0F1419]/85 p-2.5 space-y-0.5"
                        >
                          <div className="text-xs font-bold text-[#F8FAFC]">{k.name}</div>
                          <div className="text-[10px] font-mono text-[#FB923C]">{k.title}</div>
                          <p className="text-[11px] text-[#94A3B8] leading-snug pt-0.5">
                            Hazard: {k.rampageDeathVerb}.
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Final Event Titans */}
                  <div className="space-y-1.5 pt-1 border-t border-white/10">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FCA5A5]">
                      Final Event Titans &amp; Cataclysms
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#CBD5E1]">
                      <div className="rounded-lg border border-[#EF4444]/30 bg-[#0F1419]/85 p-2.5">
                        <strong className="text-[#FCA5A5]">Destoroyah:</strong>{' '}
                        Micro-oxygen demon that kills Godzilla (and any active Guest Kaiju) during the Final Event—until Godzilla returns as Burning Godzilla in the epilogue.
                      </div>
                      <div className="rounded-lg border border-[#A855F7]/30 bg-[#0F1419]/85 p-2.5">
                        <strong className="text-[#E9D5FF]">SpaceGodzilla:</strong>{' '}
                        Cosmic crystal tyrant that impales Godzilla (and any active Guest Kaiju) before Burning Godzilla rises to shatter the Crystal Fortress in the epilogue.
                      </div>
                      <div className="rounded-lg border border-[#F97316]/30 bg-[#0F1419]/85 p-2.5">
                        <strong className="text-[#FDBA74]">Burning Godzilla:</strong>{' '}
                        Godzilla surges into thermonuclear meltdown, obliterating any active Guest Kaiju and scorching every outer sector.
                      </div>
                      <div className="rounded-lg border border-[#38BDF8]/30 bg-[#0F1419]/85 p-2.5">
                        <strong className="text-[#7DD3FC]">Oxygen Destroyer:</strong>{' '}
                        Humanity’s ultimate weapon dissolves Godzilla (and any active Guest Kaiju) in Tokyo Bay—triggering Burning Godzilla’s vengeful return in the epilogue.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Unique Weapons & Armors */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#D4AF37]">
                  <Swords className="w-4 h-4" />
                  <span>
                    {selectedBiomeId === 'classic'
                      ? 'Classic Arsenal (Unmodified Original Lineup)'
                      : `${selectedTheme.name} Unique Weapons & Traits`}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {signatureWeapons.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-lg border border-[#2A3441] bg-[#0F1419]/75 px-3 py-2 flex flex-col gap-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#F8FAFC]">{w.name}</span>
                        <span className="text-[10px] font-mono text-[#94A3B8] capitalize">
                          T{w.tier} · {w.statType === 'strength' ? 'STR' : w.statType === 'dex' ? 'DEX' : 'STR/DEX'} · {w.style}
                        </span>
                      </div>
                      {w.traitLabel ? (
                        <div className="text-[11px] text-[#FDE68A]">
                          <strong>{w.traitLabel}:</strong>{' '}
                          <span className="text-[#94A3B8]">{w.traitDescription}</span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-[#64748B] capitalize">
                          {w.damageType} damage{w.inflictsPoisonOnly ? ' · Poisonous' : ''}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {sharedWeapons.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
                    <span className="text-[#94A3B8] font-semibold">Also Spawns Here:</span>
                    {sharedWeapons.map((w) => (
                      <span
                        key={w.id}
                        className="px-2 py-0.5 rounded bg-[#131920] border border-[#2A3441] text-[#CBD5E1] text-[11px]"
                      >
                        {w.name} (T{w.tier})
                      </span>
                    ))}
                  </div>
                )}

                {biomeArmors.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="text-[#94A3B8] font-semibold">Biome Armor:</span>
                    {biomeArmors.map((a) => (
                      <span
                        key={a.id}
                        className="px-2 py-0.5 rounded bg-[#131920] border border-[#2A3441] text-[#CBD5E1] text-[11px]"
                      >
                        {a.name} (Tier {a.tier})
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Hazards & Wildlife */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg border border-[#2A3441] bg-[#131920] p-3.5 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                    Unique Biome Hazards
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                    <li>
                      <strong>Snare / Terrain:</strong> {selectedTheme.hazards.quicksandName}
                    </li>
                    <li>
                      <strong>Swarm / Trap:</strong> {selectedTheme.hazards.trackerJackersName}
                    </li>
                    <li>
                      <strong>Psychological:</strong> {selectedTheme.hazards.jabberJaysName}
                    </li>
                    <li>
                      <strong>Toxic / Foraging:</strong> {selectedTheme.hazards.poisonBerriesName}
                    </li>
                  </ul>
                </div>

                <div className="rounded-lg border border-[#2A3441] bg-[#131920] p-3.5 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A3E635]">
                    Wildlife &amp; Blood Moon Apex
                  </h4>
                  <div className="space-y-1.5 text-xs text-[#CBD5E1]">
                    <div>
                      <strong className="text-[#F87171]">Blood Moon Apex (CS 8):</strong>{' '}
                      <span className="capitalize">
                        {selectedTheme.hostileWildlife.bloodMoonApex.name}
                      </span>
                    </div>
                    <div>
                      <strong>Venomous:</strong>{' '}
                      {(selectedTheme.hostileWildlife.snakes ?? [selectedTheme.hostileWildlife.snake])
                        .map((a) => a.name)
                        .join(', ')}
                    </div>
                    <div>
                      <strong>Medium Predators:</strong>{' '}
                      {(selectedTheme.hostileWildlife.boars ?? [selectedTheme.hostileWildlife.boar])
                        .map((a) => a.name)
                        .join(', ')}
                    </div>
                    <div>
                      <strong>Large Predators:</strong>{' '}
                      {(selectedTheme.hostileWildlife.bears ?? [selectedTheme.hostileWildlife.bear])
                        .map((a) => a.name)
                        .join(', ')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Arena Events & Final Events */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#2A3441] bg-[#131920] p-3.5 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#FB923C]">
                    Regional Arena Events (
                    {selectedBiomeId === 'godzilla_tokyo'
                      ? GODZILLA_GUEST_KAIJU.length * 2
                      : allAreaEvents.length}
                    )
                  </h4>
                  {selectedBiomeId === 'godzilla_tokyo' ? (
                    <ul className="space-y-1.5 text-xs text-[#CBD5E1] max-h-56 overflow-y-auto pr-1">
                      {GODZILLA_GUEST_KAIJU.map((k) => (
                        <li key={k.id}>
                          <strong className="text-[#F8FAFC]">{k.name} Arrives</strong>{' '}
                          <span className="text-[#94A3B8]">
                            + Godzilla vs. {k.name} Titan Clash
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                      {allAreaEvents.map((ev) => (
                        <li key={`${ev.regionName}_${ev.eventName}`}>
                          <strong className="text-[#F8FAFC]">{ev.eventName}</strong>{' '}
                          <span className="text-[#94A3B8]">({ev.regionName})</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-lg border border-[#2A3441] bg-[#131920] p-3.5 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#EF4444]">
                    Final Events ({selectedTheme.finalEvents.length})
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                    {selectedTheme.finalEvents.map((fe) => (
                      <li key={fe.id}>
                        <strong className="text-[#F8FAFC]">{fe.title}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="px-6 py-4 border-t border-[#2A3441] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
