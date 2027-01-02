import {
  ARMORS,
  BiomeUniqueItemBadge,
  BondedCompanionState,
  CompanionSnapshot,
  CriticalInjury,
  EngineState,
  LogEntry,
  RomanceRecord,
  TeamSnapshot,
  TributeSnapshot,
  TributeState,
  WEAPONS,
} from './types';
import {
  formatCompanionInjuryLabel,
  getActiveCompanions,
  getCompanionCombatScore,
  isMechanicalCompanion,
} from './dynamicDramaEngine';
import {
  TRIBUTE_COLOR_PALETTE,
  normalizeTributeColor,
} from './tributeColors';
import {
  deduplicateHateReasons,
  formatNameList,
} from './weaponsAndText';
import {
  computePopularityValue,
  computeTributeSexCounts,
} from './trophies';
import { getPowerCombatProfile } from './specialBiomeSystems';
import { getClassicHungerGamesUniqueItems } from './hungerGamesClassicBiomes';
import { getFantasyBiomeUniqueItems } from './fantasyBiomesSystem';
import { getGothicEldritchUniqueItems } from './gothicEldritchSystem';
import { getInfernalHellscapeUniqueItems } from './infernalHellscapeSystem';
import { getGiantInsectHiveUniqueItems } from './giantInsectHiveSystem';
import { attachNpcAllyAndBossCards } from './entityCardBuilder';
import {
  getMonsterById,
  getMonsterStageName,
  MONSTER_MECHANICS,
  MonsterMechanicId,
} from './monsterTamerCatalog';
import {
  canDualWieldPair,
  HALO_EQUIPMENT,
  HALO_GRENADES,
  HALO_VEHICLES,
  HaloGrenadeId,
  HaloVehicleId,
} from './haloCatalog';
import { getHaloVehicleCrewRoles } from './haloSystem';
import {
  getMadMaxVehicleCrewRoles,
  getTributeMadMaxVehicle,
  hasMadMaxGoggles,
} from './madMaxSystem';
import {
  getStarWarsVehicleCrewRoles,
  getTributeStarWarsVehicle,
} from './starWarsSystem';
import {
  getStarTrekDivisionLabel,
  hasStarTrekRemodulator,
} from './starTrekSystem';
import { getShrekUniqueItemBadges } from './shrekSystem';
import { getMortalKombatUniqueItemBadges } from './mortalKombatSystem';
import { getSpringfieldUniqueItemBadges } from './springfieldSystem';
import { getMatrixUniqueItemBadges } from './matrixSystem';
import { getCapitolRoleLabel } from './capitolSiegeSystem';
import type { HaloEquipmentId } from './types';

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function formatCriticalInjuryLabelPure(inj: CriticalInjury): string {
  switch (inj.kind) {
    case 'wound': {
      const part = inj.bodyPart === 'stomach' ? 'stomach' : inj.bodyPart;
      if (inj.woundType === 'fractured ribs' || inj.woundType === 'broken ribs') {
        return 'fractured ribs';
      }
      if (inj.woundType === 'fractured bone' || inj.woundType === 'broken bone') {
        return part ? `fractured ${part}` : 'fractured bone';
      }
      if (inj.woundType === 'burn') {
        const burnPart = inj.bodyPart === 'stomach' ? 'torso' : inj.bodyPart;
        return burnPart ? `burn on ${burnPart}` : 'burn';
      }
      const wType = inj.woundType ?? 'wound';
      return part ? `${wType} on ${part}` : wType;
    }
    case 'illness':
      return inj.illnessSubtype ?? 'illness';
    case 'infection':
      return 'infection';
    case 'starvation':
      return 'starvation';
    case 'dehydration':
      return 'dehydration';
    case 'insanity':
      return 'insanity';
    case 'poison':
      return 'poison';
  }
}

export function getTributeOwnColor(t: Pick<TributeState, 'nameColor' | 'district' | 'slot'>): string {
  const norm = normalizeTributeColor(t.nameColor);
  if (norm) return norm;
  const idx = Math.abs((t.district - 1) * 8 + (t.slot - 1)) % TRIBUTE_COLOR_PALETTE.length;
  return TRIBUTE_COLOR_PALETTE[idx];
}

/**
 * Returns a tribute's active display color right now:
 * if on a team, returns the team leader's color; otherwise returns the tribute's own color.
 */
export function getLiveTributeColor(state: EngineState, tributeId: string): string {
  const t = state.tributes[tributeId];
  if (!t) return TRIBUTE_COLOR_PALETTE[0];
  if (t.alive && t.teamId && state.teams[t.teamId]) {
    const team = state.teams[t.teamId];
    const leader = state.tributes[team.leaderId];
    if (leader) {
      return getTributeOwnColor(leader);
    }
  }
  return getTributeOwnColor(t);
}

function buildBiomeUniqueItems(
  state: EngineState,
  t: TributeState
): BiomeUniqueItemBadge[] {
  const items: BiomeUniqueItemBadge[] = [];
  const bs = t.biomeState;

  // Crafted biome-specific item (across all biomes with unique crafting)
  if (t.biomeCraftedItemName) {
    items.push({ label: t.biomeCraftedItemName, detail: 'Crafted', tone: 'emerald' });
  }

  // Comic Universes iconic artifact & Lantern Ring
  if (t.comicArtifactName) {
    items.push({ label: t.comicArtifactName, detail: 'Relic', tone: 'purple' });
  }
  if (t.lanternColor && t.ringCharge !== undefined) {
    items.push({
      label: `${t.lanternColor} Power Ring`,
      detail: `${Math.round(t.ringCharge)}%`,
      tone: 'sky',
    });
  }

  if (!bs) return items;

  // Monster-Tamer Wilderness: Capture Orbs, Blood Badges, Mutagen Catalysts
  if (bs.captureOrbs) {
    const s = bs.captureOrbs.snare ?? 0;
    const d = bs.captureOrbs.dread ?? 0;
    const a = bs.captureOrbs.apex ?? 0;
    items.push({
      label: 'Capture Orbs',
      detail: `${s} Snare · ${d} Dread · ${a} Apex`,
      tone: 'purple',
    });
  }
  if ((bs.bloodBadges?.length ?? 0) > 0) {
    items.push({
      label: `Blood Badges x${bs.bloodBadges!.length}`,
      detail: bs.bloodBadges!.slice(0, 3).join(', '),
      tone: 'rose',
    });
  }
  if ((bs.mutagenCatalysts ?? 0) > 0) {
    items.push({
      label: `Mutagen Catalyst x${bs.mutagenCatalysts}`,
      tone: 'emerald',
    });
  }

  // Halo: Installation 04 unique gear
  if (bs.haloGrenades && bs.haloGrenades.length > 0) {
    const counts = new Map<string, number>();
    for (const gid of bs.haloGrenades) {
      const nm = HALO_GRENADES[gid as HaloGrenadeId]?.name ?? gid;
      counts.set(nm, (counts.get(nm) ?? 0) + 1);
    }
    const summary = Array.from(counts.entries())
      .map(([nm, c]) => (c > 1 ? `${nm} x${c}` : nm))
      .join(', ');
    items.push({ label: 'Grenades', detail: summary, tone: 'amber' });
  }
  if (bs.haloEquipment && bs.haloEquipment.length > 0) {
    const eqNames = bs.haloEquipment.map(
      (eid) => HALO_EQUIPMENT[eid as HaloEquipmentId]?.name ?? eid
    );
    items.push({ label: 'Tactical Equipment', detail: eqNames.join(', '), tone: 'sky' });
  }
  if (bs.haloOvershield) {
    items.push({ label: 'Overshield Active', tone: 'sky' });
  }
  if ((bs.haloActiveCamoTurns ?? 0) > 0) {
    items.push({ label: 'Active Camo', detail: `${bs.haloActiveCamoTurns}t`, tone: 'purple' });
  }

  // Godzilla: Tokyo Kaiju Zone
  if (bs.hasOrcaEmitter && (bs.orcaCharges ?? 0) > 0) {
    items.push({ label: 'ORCA Bio-Acoustic Emitter', detail: `${bs.orcaCharges} charges`, tone: 'sky' });
  }
  if (bs.kaijuRelicName) {
    items.push({ label: bs.kaijuRelicName, detail: 'Kaiju Relic', tone: 'amber' });
  }
  if (bs.hasSeismicBeacon) {
    items.push({ label: 'Seismic Lure Beacon', tone: 'rose' });
  }
  if (bs.hasAnebSyringe) {
    items.push({ label: 'ANEB Anti-Nuclear Syringe', tone: 'emerald' });
  }

  // Original 4 Biomes (Desert, Tundra, Jungle, Ruins)
  if ((bs.jungleAntivenomCount ?? 0) > 0) {
    items.push({ label: `Antivenom Vial x${bs.jungleAntivenomCount}`, tone: 'emerald' });
  }
  if (bs.ruinsGasMask) {
    items.push({ label: 'Civil-Defense Gas Mask', tone: 'slate' });
  }
  if (bs.ruinsTripwireSet) {
    items.push({ label: 'Rigged Stairwell Tripwire', tone: 'amber' });
  }
  if (bs.ruinsVaultGearBonus) {
    items.push({ label: 'Armored Vault Tactical Kit', tone: 'sky' });
  }
  if ((bs.tundraSnowShelterTurns ?? 0) > 0) {
    items.push({ label: 'Snow Shelter & Campfire', tone: 'sky' });
  }

  // The Capitol (Mockingjay) Role & Gear
  const capRole = getCapitolRoleLabel(bs.capitolRole);
  if (capRole) {
    const tone =
      bs.capitolRole === 'medic'
        ? 'emerald'
        : bs.capitolRole === 'vanguard' || bs.capitolRole === 'demolitions'
        ? 'rose'
        : bs.capitolRole === 'propo'
        ? 'amber'
        : 'sky';
    items.push({ label: capRole, detail: 'Star Squad 451', tone });
  }
  if (bs.hasHolo) items.push({ label: 'Rebel Holo Pod-Scanner', tone: 'sky' });
  if (bs.capitolHasDisguise || t.armorId === 'capitol_disguise_cloak') {
    items.push({ label: 'Tigris Disguise Cloak', tone: 'purple' });
  }
  if (bs.capitolHasNightlock) items.push({ label: 'Nightlock Capsule', tone: 'rose' });
  if ((bs.capitolPeacekeeperKills ?? 0) > 0 || (bs.capitolMuttKills ?? 0) > 0) {
    const parts: string[] = [];
    if ((bs.capitolPeacekeeperKills ?? 0) > 0) parts.push(`${bs.capitolPeacekeeperKills} Peacekeepers`);
    if ((bs.capitolMuttKills ?? 0) > 0) parts.push(`${bs.capitolMuttKills} Mutts`);
    items.push({ label: 'Capitol Forces Slain', detail: parts.join(' · '), tone: 'amber' });
  }
  if (bs.hasEvaSuit) items.push({ label: 'Pressurized EVA Suit', tone: 'sky' });
  if (bs.hasOneRing) {
    items.push({
      label: 'The One Ring',
      detail: `${Math.round(bs.ringCorruption ?? 0)}% Corruption`,
      tone: 'amber',
    });
  }
  if (bs.hasPalantir) items.push({ label: 'Palantír Seeing-Stone', tone: 'purple' });
  if (bs.elvenGift) items.push({ label: bs.elvenGift, detail: 'Elven Gift', tone: 'emerald' });
  if ((bs.athelasCount ?? 0) > 0) items.push({ label: `Athelas (Kingsfoil) x${bs.athelasCount}`, tone: 'emerald' });
  if ((bs.lembasCount ?? 0) > 0) items.push({ label: `Lembas Waybread x${bs.lembasCount}`, tone: 'amber' });
  if ((bs.miruvorCount ?? 0) > 0) items.push({ label: `Miruvor Cordial x${bs.miruvorCount}`, tone: 'sky' });
  if (bs.lotrWhiteTreeBlossom) items.push({ label: 'Blossom of the White Tree', detail: 'Sanity Ward', tone: 'sky' });
  if (bs.lotrTowerShield) items.push({ label: 'Gondor Tower-Shield', detail: '+Combat / Block', tone: 'slate' });
  if (bs.rohanMount === 'mearas') items.push({ label: 'Silver Mearas Steed', detail: 'Cavalry Mount', tone: 'sky' });
  else if (bs.rohanMount === 'warhorse') items.push({ label: 'Rohirrim Warhorse', detail: 'Cavalry Mount', tone: 'amber' });
  if (bs.hasOathbreakerPact) items.push({ label: 'Oathbreaker Pact', detail: 'Dunharrow Ward', tone: 'emerald' });
  if ((bs.blastingFireCount ?? 0) > 0) items.push({ label: `Isengard Blasting-Fire x${bs.blastingFireCount}`, tone: 'rose' });
  if (bs.hasBlackArrow) items.push({ label: 'Dwarven Black Arrow', detail: 'Windlance Bolt', tone: 'rose' });
  if (bs.hasLakeSkiff) items.push({ label: 'Lake-town Skiff', detail: 'Canal Boat', tone: 'sky' });
  if ((bs.laketownGold ?? 0) > 0) items.push({ label: `Lake-town Gold x${bs.laketownGold}`, detail: 'Black Market', tone: 'amber' });
  if (bs.smaugSlayer) items.push({ label: 'Dragonslayer of Esgaroth', tone: 'amber' });
  if ((bs.forbiddenTomes ?? 0) > 0) {
    items.push({ label: `Forbidden Tomes x${bs.forbiddenTomes}`, tone: 'purple' });
  }
  if (bs.cyberware && bs.cyberware.length > 0) {
    items.push({ label: 'Cyberware Chrome', detail: bs.cyberware.join(', '), tone: 'sky' });
  }
  if ((t.arcticThingsExposedCount ?? 0) + (t.arcticThingsKilledCount ?? 0) > 0 && !t.isAssimilatedThing) {
    const exp = t.arcticThingsExposedCount ?? 0;
    const kil = t.arcticThingsKilledCount ?? 0;
    items.push({
      label: 'Thing-Hunter',
      detail: `${exp} exposed${kil > 0 ? `, ${kil} slain` : ''}`,
      tone: 'rose',
    });
  }
  if (bs.cursedAztecGold) {
    items.push({ label: 'Cursed Aztec Gold Medallion', tone: 'amber' });
  } else if ((bs.treasureMapPieces ?? 0) > 0) {
    items.push({ label: `Treasure Map (${bs.treasureMapPieces}/3)`, tone: 'amber' });
  }
  if ((bs.carnivalTickets ?? 0) > 0) {
    items.push({ label: `Carnival Tickets x${bs.carnivalTickets}`, detail: 'Prize Booth (3/5/7)', tone: 'amber' });
  }
  if (bs.cursedMask) items.push({ label: 'Cursed Harlequin Mask', detail: '+1.6 Night Ambush', tone: 'purple' });
  if ((bs.zoltarTokens ?? 0) > 0) {
    items.push({ label: `Zoltar Token x${bs.zoltarTokens}`, detail: 'Dodges 1 Fatal Blow', tone: 'emerald' });
  }
  if (bs.hasClockworkToySoldier && (bs.clockworkToySoldierUses ?? 0) > 0) {
    items.push({ label: 'Clockwork Toy-Soldier', detail: `${bs.clockworkToySoldierUses} uses · Ambush Shield`, tone: 'amber' });
  }
  if (bs.hasCursedCoal) {
    items.push({ label: 'Lump of Cursed Coal', detail: 'Beacons Krampus', tone: 'rose' });
  }
  if (bs.hasMasqueradeMask && !bs.masqueradeUnmasked) {
    items.push({ label: 'Venetian Masquerade Mask', detail: 'Disguised Intent', tone: 'purple' });
  }
  if (bs.roseScornedFury) {
    items.push({ label: 'Scorned Fury', detail: '+2.3 Combat Vengeance', tone: 'rose' });
  }
  if (bs.roseBriarBleeding) {
    items.push({ label: 'Briar-Thorn Bleed', detail: 'Hound Scent Trail', tone: 'rose' });
  }
  if ((bs.roseCupidTruceTurns ?? 0) > 0) {
    items.push({ label: 'Cupid’s Truce', detail: `${bs.roseCupidTruceTurns}t`, tone: 'emerald' });
  }
  if ((bs.wishesRemaining ?? 0) > 0) {
    items.push({ label: `Trickster Wishes x${bs.wishesRemaining}`, detail: 'Fae Death-Cheat', tone: 'emerald' });
  }
  if (bs.leprechaunGoldFever) {
    items.push({ label: 'Pot of Gold (Gold Fever)', detail: '+1.2 Combat · Target', tone: 'amber' });
  }
  if (bs.leprechaunWishingWellBlessed) {
    items.push({ label: 'Wishing-Well Blessing', detail: '+0.8 Combat', tone: 'emerald' });
  }
  if (bs.cursedLuck) {
    items.push({ label: 'Cursed Leprechaun Luck', detail: '−1.4 Combat', tone: 'rose' });
  }
  if (bs.hasGoldenEgg) {
    items.push({ label: 'Golden Easter Egg', detail: '+1.5 Combat · Hunted', tone: 'amber' });
  }
  if ((bs.sugarRushTurns ?? 0) > 0) {
    items.push({ label: 'Sugar Rush', detail: `+1.5 Combat (${bs.sugarRushTurns}t)`, tone: 'emerald' });
  } else if ((bs.sugarCrashTurns ?? 0) > 0) {
    items.push({ label: 'Sugar Crash', detail: '−1.2 Combat · Needs Water', tone: 'rose' });
  }
  if (bs.candylandHasKingCrown) {
    items.push({ label: 'King Kandy’s Crown', detail: '+1.4 Combat · Target', tone: 'amber' });
  }
  if (bs.candylandMolassesTrapped) {
    items.push({ label: 'Molasses Swamp Trap', detail: '−1.5 Combat · Bogged', tone: 'rose' });
  }
  if ((bs.candylandFrostineBuff ?? 0) > 0) {
    items.push({ label: 'Queen Frostine Blessing', detail: `+1.0 Combat (${bs.candylandFrostineBuff}t)`, tone: 'sky' });
  }
  if (bs.sizeState === 'giant') {
    items.push({ label: 'Giant (EAT ME)', detail: `+2.2 Combat${bs.sizeTurns ? ` (${bs.sizeTurns}p)` : ''}`, tone: 'amber' });
  } else if (bs.sizeState === 'tiny') {
    items.push({ label: 'Tiny (DRINK ME)', detail: `−1.4 Combat · Slip-Away Save${bs.sizeTurns ? ` (${bs.sizeTurns}p)` : ''}`, tone: 'sky' });
  }
  if (bs.queenBountyTarget) {
    items.push({ label: 'Queen’s Bounty', detail: '“Off With Their Head!”', tone: 'rose' });
  }
  if (bs.wonderlandCheshireVanish) {
    items.push({ label: 'Cheshire Vanish', detail: '+1.1 Combat · Fade Save', tone: 'purple' });
  }
  if ((bs.wonderlandMadnessSurge ?? 0) > 0) {
    items.push({ label: 'Madness Surge', detail: `+1.2 Combat (${bs.wonderlandMadnessSurge}p)`, tone: 'emerald' });
  }
  if (bs.wonderlandGrinDazed) {
    items.push({ label: 'Grin-Dazed', detail: '−1.0 Combat', tone: 'rose' });
  }
  if ((bs.nostromoFacehuggerStage ?? 0) === 1) {
    items.push({ label: 'Facehugger Latched', detail: 'Incubating · Needs Medbay', tone: 'rose' });
  } else if ((bs.nostromoFacehuggerStage ?? 0) >= 2) {
    items.push({ label: 'CHESTBURSTER IMMINENT', detail: '−1.2 Combat · Lethal Next Phase', tone: 'rose' });
  }
  if (bs.nostromoHasJonesy) {
    items.push({ label: 'Jonesy the Cat', detail: '+0.45 Combat · Vent Ambush Save', tone: 'amber' });
  }
  if (bs.nostromoAcidBurned) {
    items.push({ label: 'Acid-Blood Burns', detail: '−0.9 Combat', tone: 'rose' });
  }
  if (bs.aliensHasMotionTracker) {
    items.push({ label: 'M314 Motion Tracker', detail: '+0.85 Combat · Ambush Save', tone: 'sky' });
  }
  if (bs.aliensHasPowerLoader) {
    items.push({ label: 'P-5000 Power Loader', detail: '+2.6 Melee · Queen Duel Counter', tone: 'amber' });
  }
  if ((bs.aliensCocoonedPhases ?? 0) > 0) {
    items.push({ label: 'Cocooned in Hive', detail: 'Awaiting Ally Rescue', tone: 'rose' });
  }
  if (bs.duneIsLisanAlGaib) items.push({ label: 'Lisan al-Gaib', detail: 'Golden Path Prescience', tone: 'sky' });
  if (bs.duneHasTheVoice && !bs.duneIsLisanAlGaib) items.push({ label: 'The Voice', detail: 'Bene Gesserit Command', tone: 'purple' });
  if (bs.hasStillsuit) items.push({ label: 'Fremen Stillsuit', tone: 'amber' });
  if (bs.duneShieldActive) items.push({ label: 'Holtzman Shield', detail: 'Deflects fast ranged · Draws worms', tone: 'sky' });
  if (bs.duneHasMakerHooks) items.push({ label: 'Maker Hooks', detail: 'Worm Riding', tone: 'amber' });
  if (bs.duneHasThumper) items.push({ label: 'Fremen Thumper', tone: 'amber' });
  if (bs.duneHasStilltent) items.push({ label: 'Fremen Stilltent', tone: 'emerald' });
  if ((bs.duneWaterRings ?? 0) > 0) items.push({ label: `Water Rings x${bs.duneWaterRings}`, tone: 'sky' });
  if (bs.duneSpiceWithdrawal) {
    items.push({ label: 'Spice Withdrawal', detail: 'Needs Melange', tone: 'rose' });
  } else if ((bs.spiceLevel ?? 0) >= 20) {
    items.push({ label: 'Spice Melange', detail: `${Math.round(bs.spiceLevel ?? 0)}%`, tone: 'amber' });
  }
  if (bs.hasPowerArmor) {
    const model = bs.foPowerArmorModel ?? 'T-51b';
    const cores = bs.foFusionCores ?? 0;
    items.push({
      label: `${model} Power Armor`,
      detail: cores > 0 ? `${cores} Fusion Core${cores === 1 ? '' : 's'}` : 'Unpowered',
      tone: cores > 0 ? 'slate' : 'rose',
    });
  }
  if (bs.vatsReady && !bs.foIsFeral) {
    items.push({ label: 'Pip-Boy V.A.T.S.', detail: `${Math.round(bs.foVatsAp ?? 0)} AP`, tone: 'emerald' });
  }
  if (bs.foIsFeral) {
    items.push({ label: 'Feral Ghoul', detail: 'Hostile Frenzy', tone: 'rose' });
  } else if (bs.isGhoulified) {
    items.push({ label: 'Resilient Ghoul', detail: 'Rad-Immune', tone: 'emerald' });
  } else if (bs.foRadSickness) {
    items.push({ label: 'Rad Sickness', detail: `${Math.round(bs.rads ?? 0)}% RADs`, tone: 'rose' });
  }
  if (bs.foChemBuff && (bs.foChemTurns ?? 0) > 0) {
    items.push({ label: `Chem: ${bs.foChemBuff}`, detail: `${bs.foChemTurns}t`, tone: 'amber' });
  } else if (bs.foChemAddicted) {
    items.push({ label: 'Chem Addiction', detail: 'Needs Addictol', tone: 'rose' });
  }
  if (bs.foStealthBoy) items.push({ label: 'Stealth Boy', detail: 'Optical Cloak', tone: 'sky' });
  if ((bs.foStimpaks ?? 0) > 0) items.push({ label: `Stimpaks x${bs.foStimpaks}`, tone: 'emerald' });
  if ((bs.foBottlecaps ?? 0) >= 10) items.push({ label: `${bs.foBottlecaps} Bottlecaps`, tone: 'amber' });
  if ((bs.foMiniNukes ?? 0) > 0) items.push({ label: `Mini-Nukes x${bs.foMiniNukes}`, tone: 'rose' });
  if (bs.foPerks && bs.foPerks.length > 0) {
    for (const perk of bs.foPerks) {
      items.push({ label: perk, detail: 'Vault-Tec Perk', tone: 'amber' });
    }
  }
  if ((bs.almondWaterCount ?? 0) > 0) {
    items.push({ label: `Almond Water x${bs.almondWaterCount}`, tone: 'sky' });
  }
  if (bs.backroomsHasFlashlight) {
    items.push({ label: 'M.E.G. Tactical Flashlight', detail: 'Repels Smilers', tone: 'amber' });
  }
  if ((bs.backroomsFiresaltCharges ?? 0) > 0) {
    items.push({ label: `Firesalt x${bs.backroomsFiresaltCharges}`, detail: 'Anti-Entity Crystal', tone: 'rose' });
  }
  if ((bs.backroomsLevelKeys ?? 0) > 0) {
    items.push({ label: `Level Keys (${bs.backroomsLevelKeys}/3)`, detail: 'Level 3999 Exit', tone: 'amber' });
  }
  if (bs.backroomsHasRoyalRation) {
    items.push({ label: 'Royal Ration', detail: 'Sanity & Hunger Shield', tone: 'emerald' });
  }
  if (bs.backroomsSurvivedLevelRun) {
    items.push({ label: 'Level ! Survivor', detail: '+1.0 Combat', tone: 'sky' });
  }
  if ((bs.backroomsWretchStage ?? 0) === 1) {
    items.push({ label: 'Pre-Wretch', detail: 'Needs Almond Water', tone: 'rose' });
  } else if ((bs.backroomsWretchStage ?? 0) >= 2) {
    items.push({ label: 'Backrooms Wretch', detail: '+2.2 Feral Combat', tone: 'rose' });
  }
  if (bs.backroomsPartygoerConverted) {
    items.push({ label: 'Partygoer =)', detail: 'Converted Host', tone: 'purple' });
  }
  if (bs.backroomsEscapedFrontrooms) {
    items.push({ label: 'Escaped to Frontrooms', detail: bs.backroomsEscapePhaseLabel ?? 'Level 3999', tone: 'emerald' });
  }
  if ((bs.heartContainers ?? 0) > 0) {
    items.push({ label: `Heart Containers +${bs.heartContainers}`, tone: 'rose' });
  }
  if (bs.championBlessing) {
    items.push({ label: bs.championBlessing, detail: 'Champion Blessing', tone: 'sky' });
  }
  if (bs.immuneMarked) {
    items.push({ label: 'Antibody-Marked', detail: 'Hunted by Macrophages', tone: 'rose' });
  }
  if ((bs.leviathanAcidBurnStacks ?? 0) > 0) {
    items.push({ label: `Acid Burn ${bs.leviathanAcidBurnStacks}/3`, detail: 'Gastric Abyss Corrosion', tone: 'rose' });
  }
  if (bs.leviathanHasShipRaft) {
    items.push({ label: 'Shipwreck Raft', detail: 'Gastric Acid Shield', tone: 'amber' });
  }
  if ((bs.leviathanBlackPowderKegs ?? 0) > 0) {
    items.push({ label: `Black-Powder Keg x${bs.leviathanBlackPowderKegs}`, detail: 'Triggers Gag Reflex', tone: 'amber' });
  }
  if ((bs.leviathanAntibodyPhials ?? 0) > 0) {
    items.push({ label: `Antibody Phial x${bs.leviathanAntibodyPhials}`, detail: 'Marks Rivals', tone: 'purple' });
  }
  if (bs.leviathanEjectedEscaped) {
    items.push({ label: 'Ejected to Open Ocean', detail: bs.leviathanEscapePhaseLabel ?? 'Blowhole Escape', tone: 'emerald' });
  }
  if ((bs.dragonWingGroundedTurns ?? 0) > 0) {
    items.push({
      label: `Dragon Wings Grounded (${bs.dragonWingGroundedTurns}p)`,
      detail: '−2.2 Combat · Mend at Crags',
      tone: 'rose',
    });
  }
  if (bs.dragonAlphaCrest) {
    items.push({ label: 'Alpha Wyrm Crest', detail: '+1.5 Combat · Elder Slayer', tone: 'amber' });
  }
  if (bs.dragonFlightSaddle) {
    items.push({ label: 'Reinforced Flight-Saddle', detail: '+0.9 Combat · Thermal Maneuver', tone: 'sky' });
  }
  if (bs.dragonScaleMail) {
    items.push({ label: 'Dragon-Scale Flight Mail', detail: '+1.0 Fire/Pierce Shield', tone: 'emerald' });
  }
  if (bs.dragonHatchlingWingman) {
    items.push({ label: 'Hatchling Wingman', detail: '+0.8 Combat · Crags Egg', tone: 'purple' });
  }
  if ((bs.dragonSkyBolas ?? 0) > 0) {
    items.push({ label: `Weighted Sky-Bola x${bs.dragonSkyBolas}`, detail: 'Grounds Rival Dragons', tone: 'amber' });
  }
  if ((bs.dragonEelLures ?? 0) > 0) {
    items.push({ label: `Eel-Scent Lure x${bs.dragonEelLures}`, detail: 'Spooks Dragons & Elder Wyrm', tone: 'sky' });
  }
  if ((bs.dragonRootDarts ?? 0) > 0) {
    items.push({ label: `Dragon-Root Dart x${bs.dragonRootDarts}`, detail: 'Grounds & Saps Dragons', tone: 'purple' });
  }
  if (bs.hasLifejacket) items.push({ label: 'Cork Lifejacket', tone: 'amber' });
  if (bs.biofilmArmor) items.push({ label: 'Biofilm Coat', tone: 'emerald' });
  if ((bs.atpCharges ?? 0) > 0) {
    items.push({ label: `ATP Charges x${bs.atpCharges}`, tone: 'emerald' });
  }
  if ((bs.arcadeTokens ?? 0) > 0) {
    items.push({ label: `Arcade Tokens x${bs.arcadeTokens}`, tone: 'amber' });
  }
  if ((bs.escapeRaftParts ?? 0) >= 3) {
    items.push({
      label: 'Raincoat Escape Raft',
      detail: bs.escapeRaftUsed ? 'Bay Safe' : 'Bay & Surf Ready',
      tone: 'sky',
    });
  } else if ((bs.escapeRaftParts ?? 0) > 0) {
    items.push({ label: `Escape Raft Parts (${bs.escapeRaftParts}/3)`, tone: 'slate' });
  }
  if (bs.contrabandItem) {
    items.push({ label: bs.contrabandItem, detail: 'Contraband', tone: 'rose' });
  }
  if ((bs.coconutCaches ?? 0) > 0) {
    items.push({ label: `Coconut Caches x${bs.coconutCaches}`, tone: 'emerald' });
  }
  if (bs.hasFlareGun) items.push({ label: 'Shipwreck Flare Gun', tone: 'rose' });
  if (bs.islandHasRainCatcher) items.push({ label: 'Palm-Frond Rain Catcher', tone: 'sky' });
  if (bs.islandHasOutrigger) items.push({ label: 'Driftwood Outrigger Raft', tone: 'amber' });
  if (bs.islandSpyglass) items.push({ label: 'Brass Nautical Spyglass', tone: 'amber' });

  // Volcanic Caldera, Flooded Bayou, Crystal Cavern, Alpine Peaks, Golden Savanna
  if (t.hasObsidianHoning) items.push({ label: 'Obsidian-Honed Edge', detail: '+1 Melee', tone: 'rose' });
  if ((bs.volcanoSuperheatedTurns ?? 0) > 0) {
    items.push({ label: 'Superheated Blade', detail: `${bs.volcanoSuperheatedTurns}t`, tone: 'rose' });
  }
  if (bs.volcanoHasAshRespirator) items.push({ label: 'Wet-Cloth Ash Respirator', tone: 'slate' });
  if (t.hasCypressPoultice) items.push({ label: 'Cypress Poultice', detail: 'Anti-Infection', tone: 'emerald' });
  if (bs.bayouHasSkiff) items.push({ label: 'Dugout Pole-Skiff', tone: 'amber' });
  if (bs.bayouInMossBlind) items.push({ label: 'Spanish-Moss Blind', tone: 'emerald' });
  if (t.hasGlowLantern) {
    items.push({
      label: 'Bioluminescent Lantern',
      detail: bs.cavernLanternDoused ? 'Doused' : 'Lit',
      tone: 'purple',
    });
  }
  if ((bs.cavernSporeBombs ?? 0) > 0) {
    items.push({ label: `Spore-Bombs x${bs.cavernSporeBombs}`, tone: 'purple' });
  }
  if (bs.cavernCaltropsLoc) items.push({ label: 'Quartz Caltrops Rigged', tone: 'sky' });
  if (bs.cavernFlashBlindReady) items.push({ label: 'Prismatic Flash Primed', tone: 'purple' });
  if (t.hasClimbingCrampons) items.push({ label: 'Alpine Climbing Crampons', tone: 'sky' });
  if ((bs.alpineOxygenCanisters ?? 0) > 0) {
    items.push({ label: `Oxygen Canister x${bs.alpineOxygenCanisters}`, tone: 'sky' });
  }
  if (bs.alpineHasRopeAnchor) items.push({ label: 'Alpine Rope Anchor', tone: 'slate' });
  if (t.hasAcaciaCloak) items.push({ label: 'Acacia Camo-Cloak', tone: 'amber' });

  // Fury-Road Chrome Wasteland (mad_max)
  const mmVeh = getTributeMadMaxVehicle(state, t);
  if (mmVeh) {
    const crew = getMadMaxVehicleCrewRoles(state, mmVeh.instance);
    const role = crew.find((c) => c.tribute.id === t.id)?.role ?? 'Crew';
    const crewNote = crew.length > 1 ? ` · Crew ${crew.length}/${mmVeh.def.maxCrew}` : '';
    items.push({
      label: mmVeh.def.name,
      detail: `${role} · ${Math.round(mmVeh.instance.fuel)}% Fuel · Hull ${mmVeh.instance.maxDamage - mmVeh.instance.damagePoints}/${mmVeh.instance.maxDamage}${crewNote}`,
      tone: mmVeh.instance.fuel <= 0 ? 'rose' : 'amber',
    });
  }
  if ((bs.madMaxGuzzolineCans ?? 0) > 0) {
    items.push({ label: `Guzzoline Jerrycan x${bs.madMaxGuzzolineCans}`, tone: 'amber' });
  }
  if ((bs.madMaxChromeCans ?? 0) > 0) {
    items.push({ label: `Chrome Spray x${bs.madMaxChromeCans}`, detail: 'WITNESS ME!', tone: 'slate' });
  }
  if ((bs.madMaxChromeFuryTurns ?? 0) > 0) {
    items.push({ label: 'Chrome Fury Active', detail: `+2.5 Combat (${bs.madMaxChromeFuryTurns}t)`, tone: 'rose' });
  }
  if (bs.madMaxRadiatorStill) {
    items.push({ label: 'Solar Radiator-Still', detail: 'Water Distiller', tone: 'sky' });
  }
  if (hasMadMaxGoggles(t)) {
    items.push({ label: 'Welded Sand-Goggles', detail: 'Dust-Wall Immunity', tone: 'amber' });
  }

  // Star Wars: Tatooine (star_wars_tatooine)
  const swVeh = getTributeStarWarsVehicle(state, t);
  if (swVeh) {
    const crew = getStarWarsVehicleCrewRoles(state, swVeh.instance);
    const role = crew.find((c) => c.tribute.id === t.id)?.role ?? 'Crew';
    const crewNote = crew.length > 1 ? ` · Crew ${crew.length}/${swVeh.def.maxCrew}` : '';
    items.push({
      label: swVeh.def.name,
      detail: `${role} · Hull ${swVeh.instance.maxDamage - swVeh.instance.damagePoints}/${swVeh.instance.maxDamage}${crewNote}`,
      tone: swVeh.instance.damagePoints > 0 ? 'amber' : 'sky',
    });
  }
  if (bs.forceAlignment) {
    const kyber = bs.swKyberColor ? `${bs.swKyberColor.charAt(0).toUpperCase()}${bs.swKyberColor.slice(1)} Kyber` : undefined;
    items.push({
      label:
        bs.forceAlignment === 'light'
          ? 'Jedi (Light Side)'
          : bs.forceAlignment === 'dark_jedi'
          ? 'Dark Jedi (Gray/Fallen)'
          : 'Sith (Dark Side)',
      detail: kyber,
      tone:
        bs.forceAlignment === 'light'
          ? 'sky'
          : bs.forceAlignment === 'dark_jedi'
          ? 'purple'
          : 'rose',
    });
  }
  if (bs.swHasKraytPearl) {
    items.push({ label: 'Krayt Dragon Pearl', detail: 'Mythic Lightsaber Upgrade', tone: 'amber' });
  }
  if (bs.swForcePartnerId) {
    const partner = state.tributes[bs.swForcePartnerId];
    if (partner) {
      const roleTag =
        bs.swForcePartnerRole === 'master'
          ? 'Master to'
          : bs.swForcePartnerRole === 'padawan'
          ? 'Padawan of'
          : 'Sith Partner';
      items.push({
        label: `${roleTag} ${partner.name}`,
        tone:
          bs.forceAlignment === 'dark'
            ? 'rose'
            : bs.forceAlignment === 'dark_jedi'
            ? 'purple'
            : 'sky',
      });
    }
  }
  if (bs.swHasJetpack) {
    items.push({
      label: 'Mandalorian Jetpack',
      detail: bs.swJetpackRocketUsed ? 'Rocket Spent' : 'Wrist Rocket Ready',
      tone: 'amber',
    });
  }
  if (bs.swTrackingFobTargetId) {
    const fobTarget = state.tributes[bs.swTrackingFobTargetId];
    if (fobTarget && fobTarget.alive) {
      items.push({
        label: `Tracking Fob: ${fobTarget.name}`,
        detail: '+2.5 vs Target',
        tone: 'amber',
      });
    }
  }
  if ((bs.swBountyCredits ?? 0) > 0) {
    items.push({
      label: `${bs.swBountyCredits} Bounty Credits`,
      detail: (bs.swBountiesClaimed ?? 0) > 0 ? `${bs.swBountiesClaimed} Claimed` : undefined,
      tone: 'amber',
    });
  }
  if ((bs.swBeskarIngots ?? 0) > 0) {
    items.push({
      label: `Beskar Ingot x${bs.swBeskarIngots}`,
      detail: '2 Forges Pure Beskar',
      tone: 'slate',
    });
  }
  if ((bs.swBactaCount ?? 0) > 0) {
    items.push({ label: `Bacta Injector x${bs.swBactaCount}`, tone: 'emerald' });
  }
  if ((bs.swThermalDetonators ?? 0) > 0) {
    items.push({ label: `Thermal Detonator x${bs.swThermalDetonators}`, tone: 'rose' });
  }
  if ((bs.swCarboniteFrozenTurns ?? 0) > 0) {
    items.push({
      label: 'Frozen in Carbonite',
      detail: `${bs.swCarboniteFrozenTurns} phase${bs.swCarboniteFrozenTurns === 1 ? '' : 's'}`,
      tone: 'purple',
    });
  }
  if (bs.madMaxBloodBagCaptiveId) {
    const capName = state.tributes[bs.madMaxBloodBagCaptiveId]?.name ?? 'Captive';
    items.push({ label: `Blood-Bag: ${capName}`, detail: '+0.8 Vitality', tone: 'rose' });
  }
  if (bs.madMaxBloodBagCaptorId) {
    const holdName = state.tributes[bs.madMaxBloodBagCaptorId]?.name ?? 'Captor';
    items.push({ label: `Chained Blood-Bag of ${holdName}`, detail: '-2.0 Combat', tone: 'rose' });
  }
  if ((bs.madMaxNitroBoosters ?? 0) > 0) {
    items.push({ label: `Nitro-Booster x${bs.madMaxNitroBoosters}`, detail: 'Vehicle Turbo Charge', tone: 'amber' });
  }
  if (bs.lotrHasHornOfGondor) {
    items.push({ label: 'Horn of Gondor', detail: 'Rallies Allies', tone: 'amber' });
  }
  if (state.config.arenaThemeId === 'shreks_swamp') {
    items.push(...getShrekUniqueItemBadges(t));
  }
  if (state.config.arenaThemeId === 'mortal_kombat_outworld') {
    items.push(...getMortalKombatUniqueItemBadges(t));
  }
  if (state.config.arenaThemeId === 'springfield') {
    items.push(...getSpringfieldUniqueItemBadges(t));
  }
  if (state.config.arenaThemeId === 'matrix_construct') {
    items.push(...getMatrixUniqueItemBadges(t));
  }
  if ((bs.madMaxThunderdomeWins ?? 0) > 0) {
    items.push({ label: `Thunderdome Champion (${bs.madMaxThunderdomeWins}×)`, tone: 'amber' });
  }

  // Star Trek: U.S.S. Enterprise (star_trek_enterprise)
  if (bs.stDivision) {
    const divTone =
      bs.stDivision === 'command' ? 'amber' : bs.stDivision === 'sciences' ? 'sky' : 'rose';
    items.push({
      label: getStarTrekDivisionLabel(bs.stDivision),
      detail: bs.isRedshirt ? 'Redshirt Curse' : undefined,
      tone: divTone,
    });
  }
  if (bs.stCloakingDevice && (bs.stCloakCharges ?? 0) > 0) {
    items.push({
      label: 'Personal Cloaking Device',
      detail: `${bs.stCloakCharges} charge${bs.stCloakCharges === 1 ? '' : 's'}`,
      tone: 'purple',
    });
  }
  if (bs.stHasForcefield) {
    items.push({
      label: 'Personal Forcefield Emitter',
      detail: bs.stForcefieldUp ? 'Charged' : 'Recharging',
      tone: bs.stForcefieldUp ? 'sky' : 'slate',
    });
  }
  if (bs.stHasTricorder) {
    items.push({ label: 'Starfleet Tricorder', detail: 'Detects Cloaks & Borg', tone: 'sky' });
  }
  if (bs.stHasHypospray && (bs.stHyposprayCharges ?? 0) > 0) {
    items.push({
      label: `Medical Hypospray x${bs.stHyposprayCharges}`,
      detail: 'Instant Triage',
      tone: 'emerald',
    });
  }
  if (hasStarTrekRemodulator(t)) {
    items.push({ label: 'Frequency Remodulator', detail: 'Pierces Borg Shields', tone: 'amber' });
  }
  if (bs.stHasTransporterBeacon) {
    items.push({ label: 'Transporter Beacon', detail: 'Emergency Beam-Out', tone: 'sky' });
  }
  if ((bs.stKlingonHonor ?? 0) > 0) {
    items.push({ label: `Klingon Honor (${bs.stKlingonHonor})`, tone: 'amber' });
  }
  if ((bs.stRomulanAleTurns ?? 0) > 0) {
    items.push({ label: 'Romulan Ale Surge', detail: '+1.6 Combat', tone: 'sky' });
  }
  if ((bs.stTribbleCount ?? 0) > 0) {
    items.push({ label: `Tribble Infestation x${bs.stTribbleCount}`, tone: 'rose' });
  }
  if (bs.stBorgDeassimilated) {
    items.push({ label: 'Severed from Borg', detail: '+0.8 Reflexes', tone: 'emerald' });
  }
  if (bs.stQMark === 'blessed') {
    items.push({ label: 'Q Continuum Blessing', detail: '+1.2 Combat', tone: 'amber' });
  } else if (bs.stQMark === 'cursed') {
    items.push({ label: 'Q Continuum Curse', detail: '-1.2 Combat', tone: 'rose' });
  }

  // Giant's House (giant_house)
  if (bs.giantGrappleHook) {
    items.push({ label: 'Paperclip Grappling Hook', detail: 'Safe Climbing +0.5', tone: 'sky' });
  }
  if (bs.giantMatchboxRaft) {
    items.push({ label: 'Matchbox Raft', detail: 'Sink & Drain Escape', tone: 'emerald' });
  }
  if (bs.giantRcVehicle) {
    items.push({ label: bs.giantRcVehicle, detail: 'Floor Speed & Cat Escape', tone: 'amber' });
  }
  if (bs.giantCatLure) {
    items.push({ label: bs.giantCatLure, detail: 'Distracts Housecat', tone: 'purple' });
  }
  if (bs.giantMousetrapArmed) {
    items.push({ label: 'Armed Mousetrap Snare', detail: 'Rival Ambush Trap', tone: 'rose' });
  }
  if (bs.giantCrumbTrail) {
    items.push({ label: 'Bread-Crumb Scent Trail', detail: 'Attracts Pests & Giant', tone: 'amber' });
  }

  items.push(...getClassicHungerGamesUniqueItems(t));
  items.push(...getFantasyBiomeUniqueItems(t));
  items.push(...getGothicEldritchUniqueItems(t));
  items.push(...getInfernalHellscapeUniqueItems(t));
  items.push(...getGiantInsectHiveUniqueItems(state, t));

  // Reference state so TS never flags unused if future biomes read arena state
  void state;
  return items;
}

export function buildSingleTributeSnapshot(
  state: EngineState,
  tributeId: string,
  sexCounts?: Map<string, number>
): TributeSnapshot {
  const t = state.tributes[tributeId];
  const resolvedSexCounts = sexCounts ?? computeTributeSexCounts(state);
  const team = t.teamId ? state.teams[t.teamId] : null;
  const leader = team && state.tributes[team.leaderId] ? state.tributes[team.leaderId] : null;
  const leaderName = leader ? leader.name : null;
  const currentAllyNames =
    t.alive && team
      ? team.memberIds
          .filter((mid) => mid !== t.id && Boolean(state.tributes[mid]?.alive))
          .map((mid) => state.tributes[mid].name)
      : [];
  let currentHuntingGroupNames: string[] | undefined;
  let isHuntingSoloFromTeam: boolean | undefined;
  if (t.alive && team && t.currentSubgroupId && t.currentSubgroupId.includes('_hunt_')) {
    const allLivingTeamIds = team.memberIds.filter((mid) => Boolean(state.tributes[mid]?.alive));
    const subgroupLivingIds = allLivingTeamIds.filter(
      (mid) => state.tributes[mid]?.currentSubgroupId === t.currentSubgroupId
    );
    if (subgroupLivingIds.length > 0 && subgroupLivingIds.length < allLivingTeamIds.length) {
      const huntAllies = subgroupLivingIds
        .filter((mid) => mid !== t.id)
        .map((mid) => state.tributes[mid].name);
      if (huntAllies.length > 0) {
        currentHuntingGroupNames = huntAllies;
      } else {
        isHuntingSoloFromTeam = true;
      }
    }
  }
  const ownColor = getTributeOwnColor(t);
  const teamColor = t.alive && leader ? getTributeOwnColor(leader) : null;

  const partnerIds =
    t.loverIds && t.loverIds.length > 0
      ? t.loverIds
      : t.loverId
      ? [t.loverId]
      : [];
  const partnerNames = partnerIds
    .map((pid) => state.tributes[pid]?.name)
    .filter((n): n is string => Boolean(n));
  const loverName = partnerNames.length > 0 ? formatNameList(partnerNames) : null;

  const secretAffairNames = Array.from(
    new Set(
      state.secretAffairs
        .flatMap((sa) => {
          const mIds =
            sa.memberIds && sa.memberIds.length > 0
              ? sa.memberIds
              : [sa.partnerAId, sa.partnerBId];
          if (!mIds.includes(t.id)) return [];
          return mIds
            .filter((oid) => oid !== t.id)
            .map((oid) => state.tributes[oid]?.name ?? null);
        })
        .filter((n): n is string => Boolean(n))
    )
  );

  const hatedByTarget = new Map<string, typeof t.hatedTributes>();
  for (const h of t.hatedTributes ?? []) {
    const arr = hatedByTarget.get(h.targetId) ?? [];
    arr.push(h);
    hatedByTarget.set(h.targetId, arr);
  }
  const hatedEntries: { targetName: string; reason: string }[] = [];
  for (const [targetId, entries] of hatedByTarget.entries()) {
    const targetName = state.tributes[targetId]?.name ?? 'Unknown';
    for (const reason of deduplicateHateReasons(entries)) {
      hatedEntries.push({ targetName, reason });
    }
  }

  const badDeedsCommitted = t.stats.badDeedsCommitted ?? 0;
  const hasActiveSecretAffair = state.secretAffairs.some((sa) => {
    const mIds =
      sa.memberIds && sa.memberIds.length > 0
        ? sa.memberIds
        : [sa.partnerAId, sa.partnerBId];
    return mIds.includes(t.id);
  });
  const hasUncaughtHistoricalAffair = state.romanceHistory.some(
    (r) =>
      r.startedAsSecretAffair &&
      (r.tributeAId === t.id ||
        r.tributeBId === t.id ||
        Boolean(r.memberIds?.includes(t.id))) &&
      r.endedReason !== 'cheated' &&
      !(r.revealedReason && /caught|exposed|discovered/i.test(r.revealedReason))
  );
  const hadAnySecretAffair =
    hasActiveSecretAffair ||
    hasUncaughtHistoricalAffair ||
    (t.stats.affairs?.length ?? 0) > 0;
  const uncaughtAffair =
    hasActiveSecretAffair ||
    hasUncaughtHistoricalAffair ||
    (hadAnySecretAffair && !t.stats.caughtInAffair);

  return {
    id: t.id,
    name: t.name,
    district: t.district,
    pronouns: t.pronouns,
    avatarUrl: t.avatarUrl,
    nameColor: ownColor,
    teamId: t.alive ? t.teamId : null,
    teamColor,
    initialStr: t.initialStr,
    initialDex: t.initialDex,
    initialInt: t.initialInt,
    initialCha: t.initialCha,
    str: t.str,
    dex: t.dex,
    int: t.int,
    cha: t.cha,
    morality: t.morality,
    courage: t.courage,
    alive:
      t.alive ||
      Boolean(t.biomeState?.alcatrazEscaped) ||
      Boolean(t.biomeState?.labyrinthEscaped) ||
      Boolean(t.biomeState?.backroomsEscapedFrontrooms) ||
      Boolean(t.biomeState?.nostromoEscapedNarcissus) ||
      Boolean(t.biomeState?.aliensExtractedDropship) ||
      Boolean(t.biomeState?.predChopperExtracted) ||
      Boolean(t.biomeState?.wonkaEscaped) ||
      Boolean(t.biomeState?.leviathanEjectedEscaped),
    kills: t.kills,
    killedNames: [...(t.killedNames ?? [])],
    randomEnemyKills: t.randomEnemyKills ?? 0,
    randomEnemyKillsByType: t.randomEnemyKillsByType ? { ...t.randomEnemyKillsByType } : undefined,
    location: t.location,
    weaponName: (() => {
      if (t.biomeState?.partnerMonsterId && getMonsterById(t.biomeState.partnerMonsterId)) {
        const mon = getMonsterById(t.biomeState.partnerMonsterId)!;
        return `${getMonsterStageName(mon, t.biomeState.partnerStage ?? 1)} (${mon.element})`;
      }
      if (t.dragonName && t.powerName) return `${t.dragonName} (${t.powerName})`;
      if (t.weaponId === 'fists' && getPowerCombatProfile(t)) return t.powerName!;
      if (t.weaponId === 'fists' && t.armorId === 'halo_mjolnir_plate') {
        return 'MJOLNIR Power-Fists (Tier 2 STR)';
      }
      const primaryName = WEAPONS[t.weaponId]?.name ?? 'Fists';
      const offId = t.biomeState?.haloOffhandWeaponId;
      if (offId && canDualWieldPair(t.weaponId, offId)) {
        const offName = WEAPONS[offId]?.name ?? offId;
        return offId === t.weaponId
          ? `Dual ${primaryName}s`
          : `${primaryName} + ${offName}`;
      }
      return primaryName;
    })(),
    weaponPoisoned: t.weaponPoisoned,
    armorName: ARMORS[t.armorId]?.name ?? 'None',
    hasWaterFilter: t.hasWaterFilter,
    treatedFood: t.treatedFood,
    untreatedFood: t.untreatedFood,
    treatedWater: t.treatedWater,
    untreatedWater: t.untreatedWater,
    bandages: t.bandages,
    medicinalHerbs: t.medicinalHerbs,
    ointment: t.ointment,
    antibiotics: t.antibiotics,
    antipsychotics: t.antipsychotics,
    nightlockBerries: t.nightlockBerries,
    knowsNightlock: t.knowsNightlock,
    trap: t.trap,
    hunger: t.hunger,
    hungerThreshold: t.hungerThreshold,
    thirst: t.thirst,
    thirstThreshold: t.thirstThreshold,
    insanityPoints: t.insanityPoints,
    insanityThreshold: t.insanityThreshold,
    injuryCount: t.criticalInjuries.length,
    injuryLabels: t.criticalInjuries.map(formatCriticalInjuryLabelPure),
    injuryDetails: t.criticalInjuries.map((inj) => ({
      label: formatCriticalInjuryLabelPure(inj),
      kind: inj.kind,
      daysRemaining: inj.daysRemaining,
      isBandaged: inj.isBandaged,
      causedByName: inj.causedByName,
    })),
    teamLeaderName: leaderName,
    currentAllyNames,
    currentHuntingGroupNames,
    isHuntingSoloFromTeam,
    loverName,
    secretAffairNames,
    hatedEntries,
    goodDeedsGiven: t.stats.goodDeedsPerformed ?? 0,
    badDeedsCommitted,
    popularity: computePopularityValue(state, t),
    donationFund: Math.round(t.donationFund * 10) / 10,
    totalDonationFunds: Math.round((t.stats.totalDonationFunds ?? 0) * 10) / 10,
    affairsCount: t.stats.affairs?.length ?? 0,
    sexCount: resolvedSexCounts.get(t.id) ?? 0,
    spotlightPopularityBonus: t.spotlightPopularityBonus ?? 0,
    trainingScore: t.trainingScore,
    trainingInterviewHighlight: t.trainingInterviewHighlight,
    pastWins: t.pastWins,
    victorQuellWins: t.victorQuellWins,
    hasFurCloak: t.hasFurCloak,
    hasWaterCatchTarp: t.hasWaterCatchTarp,
    hasCapitolBounty: Boolean(t.hasCapitolBounty),
    capitolBountyReason: t.capitolBountyReason ?? null,
    bloodMoonKills: t.stats.bloodMoonKills ?? 0,
    killedDireWolf: Boolean(t.stats.killedDireWolf),
    championsEliminated: t.stats.championsEliminated ?? 0,
    causeOfDeath: t.causeOfDeath,
    isAssimilatedThing: t.isAssimilatedThing,
    thingRevealed: t.thingRevealed,
    isInfiltratorThing: t.isInfiltratorThing,
    thingExposed: t.thingExposed,
    thingUntracked: t.thingUntracked,
    thingIsPatientZero: t.thingIsPatientZero,
    thingAssimilatedWhen: t.thingAssimilatedWhen,
    thingAssimilatedHow: t.thingAssimilatedHow,
    thingAssimilatedByName: t.thingAssimilatedByName,
    thingAssimilationCount: t.thingAssimilationCount ?? 0,
    thingKillsCount: t.thingKillsCount ?? 0,
    thingExposedWhen: t.thingExposedWhen,
    thingExposedHow: t.thingExposedHow,
    thingFinalStatus: t.thingFinalStatus,
    alcatrazEscaped: Boolean(t.biomeState?.alcatrazEscaped),
    alcatrazEscapePhaseLabel: t.biomeState?.alcatrazEscapePhaseLabel,
    labyrinthRing: t.biomeState?.labyrinthRing,
    labyrinthProgress: t.biomeState?.labyrinthProgress,
    labyrinthHasThread: Boolean(t.biomeState?.labyrinthHasThread),
    labyrinthHasTorch: Boolean(t.biomeState?.labyrinthHasTorch),
    labyrinthHasSunstoneLantern: Boolean(t.biomeState?.labyrinthHasSunstoneLantern),
    labyrinthHasKey: Boolean(t.biomeState?.labyrinthHasKey),
    labyrinthEscaped: Boolean(t.biomeState?.labyrinthEscaped),
    labyrinthEscapePhaseLabel: t.biomeState?.labyrinthEscapePhaseLabel,
    labyrinthRiddlesSolved: t.biomeState?.labyrinthRiddlesSolved ?? 0,
    backroomsEscaped: Boolean(t.biomeState?.backroomsEscapedFrontrooms),
    backroomsEscapePhaseLabel: t.biomeState?.backroomsEscapePhaseLabel,
    backroomsWretch: (t.biomeState?.backroomsWretchStage ?? 0) >= 2,
    backroomsPartygoer: Boolean(t.biomeState?.backroomsPartygoerConverted),
    nostromoEscaped: Boolean(t.biomeState?.nostromoEscapedNarcissus),
    hadleysEscaped: Boolean(t.biomeState?.aliensExtractedDropship),
    predatorExtracted: Boolean(t.biomeState?.predChopperExtracted),
    wonkaEscaped: Boolean(t.biomeState?.wonkaEscaped),
    leviathanEscaped: Boolean(t.biomeState?.leviathanEjectedEscaped),
    leviathanEscapePhaseLabel: t.biomeState?.leviathanEscapePhaseLabel,
    camelotRank: t.biomeState?.camelotRank,
    camelotHasExcalibur: Boolean(t.biomeState?.camelotHasExcalibur || t.weaponId === 'excalibur_blade'),
    camelotHasGrail: Boolean(t.biomeState?.camelotHasGrail),
    camelotGrailAscended: Boolean(t.biomeState?.camelotGrailAscended),
    egyptPatronGod: t.biomeState?.egyptPatronGod,
    egyptCurseLevel: t.biomeState?.egyptCurseLevel ?? 0,
    egyptMaatJudgment: t.biomeState?.egyptMaatJudgment,
    egyptHasSolarRegalia: Boolean(t.biomeState?.egyptHasSolarRegalia || t.weaponId === 'solar_crook_flail'),
    egyptPharaohAscended: Boolean(t.biomeState?.egyptPharaohAscended),
    matrixInZion: Boolean(t.biomeState?.matrixInZion),
    matrixSmithInRealWorld: Boolean(t.biomeState?.matrixSmithInRealWorld),
    naughtyScore: t.biomeState?.naughtyScore,
    hasClockworkToySoldier: Boolean(t.biomeState?.hasClockworkToySoldier),
    clockworkToySoldierUses: t.biomeState?.clockworkToySoldierUses ?? 0,
    hasCursedCoal: Boolean(t.biomeState?.hasCursedCoal),
    krampusMarked: Boolean(t.biomeState?.krampusMarked),
    carnivalTickets: t.biomeState?.carnivalTickets,
    cursedMask: Boolean(t.biomeState?.cursedMask),
    zoltarTokens: t.biomeState?.zoltarTokens ?? 0,
    trickOrTreatCount: t.biomeState?.trickOrTreatCount ?? 0,
    fairgroundIllusionDazed: Boolean(t.biomeState?.fairgroundIllusionDazed),
    hasMasqueradeMask: Boolean(t.biomeState?.hasMasqueradeMask),
    masqueradeUnmasked: Boolean(t.biomeState?.masqueradeUnmasked),
    roseScornedFury: Boolean(t.biomeState?.roseScornedFury),
    roseBriarBleeding: Boolean(t.biomeState?.roseBriarBleeding),
    roseBallroomDuelsWon: t.biomeState?.roseBallroomDuelsWon ?? 0,
    roseCupidTruceTurns: t.biomeState?.roseCupidTruceTurns ?? 0,
    leprechaunGoldFever: Boolean(t.biomeState?.leprechaunGoldFever),
    leprechaunWishingWellBlessed: Boolean(t.biomeState?.leprechaunWishingWellBlessed),
    hasGoldenEgg: Boolean(t.biomeState?.hasGoldenEgg),
    sugarRushTurns: t.biomeState?.sugarRushTurns ?? 0,
    sugarCrashTurns: t.biomeState?.sugarCrashTurns ?? 0,
    candylandMolassesTrapped: Boolean(t.biomeState?.candylandMolassesTrapped),
    candylandHasKingCrown: Boolean(t.biomeState?.candylandHasKingCrown),
    candylandFrostineBuff: t.biomeState?.candylandFrostineBuff ?? 0,
    isBlackLantern: Boolean(t.isBlackLantern),
    isBlackLanternActive: Boolean(
      (t.alive && (t.hasBlackPowerBattery || t.isBlackLanternMinion)) ||
        Boolean(
          (state.comicWorldState?.blackestNightActive ||
            state.comicWorldState?.blackestNightVictory) &&
            state.comicWorldState?.blackLanterns?.some((bl) => bl.tributeId === t.id && bl.alive)
        )
    ),
    isWhiteLantern: Boolean(t.lanternColor === 'White' || t.whiteLanternAscended),
    becameBlackLanternWhen: t.becameBlackLanternWhen,
    blackLanternKills: t.blackLanternKills ?? 0,
    blackLanternDestroyedCause: t.blackLanternDestroyedCause ?? null,
    blackLanternDestroyedWhen: t.blackLanternDestroyedWhen ?? null,
    hasBlackPowerBattery: Boolean(t.hasBlackPowerBattery),
    isBlackLanternMinion: Boolean(t.isBlackLanternMinion),
    blackLanternMasterId: t.blackLanternMasterId ?? null,
    blackLanternMasterName: t.blackLanternMasterName ?? null,
    isBorgAssimilated: Boolean(t.biomeState?.isBorgAssimilated),
    stBorgDroneActive: Boolean(
      !t.alive &&
        t.biomeState?.isBorgAssimilated &&
        t.biomeState?.stBorgDroneActive !== false
    ),
    becameBorgWhen: t.biomeState?.becameBorgWhen,
    borgKills: t.biomeState?.borgKills ?? 0,
    borgDestroyedCause: t.biomeState?.borgDestroyedCause ?? null,
    borgDestroyedWhen: t.biomeState?.borgDestroyedWhen ?? null,
    arcticClearedHuman: Boolean(
      t.alive &&
        t.arcticClearedUntilDay !== undefined &&
        t.arcticClearedUntilDay >= state.dayNumber
    ),
    arcticQuarantined: Boolean(t.alive && (t.arcticQuarantinedPhases ?? 0) > 0),
    powerName: t.powerName,
    powerCategory: t.powerCategory,
    powerDescription: t.powerDescription,
    powerLevel: t.powerLevel,
    powerMechanicId: t.powerMechanicId,
    secondaryPowerName: t.secondaryPowerName,
    secondaryPowerCategory: t.secondaryPowerCategory,
    secondaryPowerDescription: t.secondaryPowerDescription,
    secondaryPowerMechanicId: t.secondaryPowerMechanicId,
    lanternColor: t.lanternColor,
    elementType: t.elementType,
    powerEvolutions: t.powerEvolutions ? [...t.powerEvolutions] : undefined,
    dragonName: t.dragonName,
    dragonClass: t.dragonClass,
    dragonStrengths: t.dragonStrengths,
    dragonWeaknesses: t.dragonWeaknesses,
    dragonWingGrounded: (t.biomeState?.dragonWingGroundedTurns ?? 0) > 0,
    dragonAlphaCrest: Boolean(t.biomeState?.dragonAlphaCrest),
    dragonHatchlingWingman: Boolean(t.biomeState?.dragonHatchlingWingman),
    assignedGimmickIds: t.assignedGimmickIds ? [...t.assignedGimmickIds] : undefined,
    assignedGimmickLabel: t.assignedGimmickLabel,
    assignedGimmickSummary: t.assignedGimmickSummary,
    assignedGimmickBadgeColor: t.assignedGimmickBadgeColor,
    ...(() => {
      const party = t.biomeState?.monsterParty;
      const lead = party && party.length > 0 ? (party.find((m) => m.alive) ?? party[0]) : null;
      const mId = lead?.speciesId ?? t.biomeState?.partnerMonsterId;
      const sp = getMonsterById(mId);
      if (!sp) return {};
      const stg = lead?.stage ?? t.biomeState?.partnerStage ?? 1;
      const mech = MONSTER_MECHANICS[sp.mechanicId as MonsterMechanicId];
      return {
        partnerMonsterId: sp.id,
        partnerMonsterName: getMonsterStageName(sp, stg),
        partnerMonsterStage: stg,
        partnerMonsterElement: sp.element,
        partnerMonsterSecondaryElement: sp.secondaryElement,
        partnerMonsterRarity: sp.rarity,
        partnerMonsterLevel: lead?.level ?? 1,
        partnerMonsterEpithet: sp.epithet,
        partnerMonsterStats: { ...sp.stats },
        partnerMonsterStrengths: sp.strengths,
        partnerMonsterWeaknesses: sp.weaknesses,
        partnerMonsterSignatureMove: sp.signatureMove,
        partnerMonsterMechanicName: mech?.name,
        partnerMonsterMechanicDesc: mech?.shortDesc,
        partnerMonsterKills: t.biomeState?.partnerMonsterKills ?? 0,
        monsterParty: party ? party.map((m) => ({ ...m, moves: [...m.moves] })) : undefined,
        monsterHistory: t.biomeState?.monsterHistory
          ? t.biomeState.monsterHistory.map((h) => ({ ...h }))
          : undefined,
        captureOrbs: t.biomeState?.captureOrbs ? { ...t.biomeState.captureOrbs } : undefined,
        bloodBadges: t.biomeState?.bloodBadges ? [...t.biomeState.bloodBadges] : undefined,
        mutagenCatalysts: t.biomeState?.mutagenCatalysts ?? 0,
        wildMonstersCaught: t.biomeState?.wildMonstersCaught ?? 0,
        legendariesCaught: t.biomeState?.legendariesCaught ?? 0,
        gymsDefeated: t.biomeState?.gymsDefeated ?? 0,
        rocketeersDefeated: t.biomeState?.rocketeersDefeated ?? 0,
      };
    })(),
    comicAlignment: t.comicAlignment,
    comicArtifactId: t.comicArtifactId ?? null,
    comicArtifactName: t.comicArtifactName ?? null,
    comicArtifactDesc: t.comicArtifactDesc ?? null,
    archNemesisName:
      t.archNemesisId && state.tributes[t.archNemesisId]
        ? state.tributes[t.archNemesisId].name
        : null,
    discoveredWeaknessTargetName:
      t.discoveredWeaknessTargetId && state.tributes[t.discoveredWeaknessTargetId]
        ? state.tributes[t.discoveredWeaknessTargetId].name
        : null,
    discoveredWeaknessLabel: t.discoveredWeaknessLabel ?? null,
    ringCharge: t.ringCharge,
    blueHopeOvercharged: Boolean(t.blueHopeOvercharged),
    emotionalEntityName: t.emotionalEntityName ?? null,
    biomeState: t.biomeState ? { ...t.biomeState } : undefined,
    biomeTags: t.biomeTags ? [...t.biomeTags] : undefined,
    biomeCraftedItemName: t.biomeCraftedItemName ?? null,
    biomeUniqueItems: (() => {
      const list = buildBiomeUniqueItems(state, t);
      return list.length > 0 ? list : undefined;
    })(),
    ...(() => {
      const bs = t.biomeState;
      if (!bs) return {};
      const offId = bs.haloOffhandWeaponId;
      const haloOffhandWeaponName =
        offId && WEAPONS[offId] ? WEAPONS[offId].name : null;
      const haloGrenades =
        bs.haloGrenades && bs.haloGrenades.length > 0
          ? bs.haloGrenades.map(
              (gid) => HALO_GRENADES[gid as HaloGrenadeId]?.name ?? gid
            )
          : undefined;
      const vInst =
        bs.haloVehicleUid && state.biomeSystemState?.haloVehicles?.[bs.haloVehicleUid]
          ? state.biomeSystemState.haloVehicles[bs.haloVehicleUid]
          : null;
      const activeVeh = vInst && !vInst.destroyed ? vInst : null;
      const activeVehDef = activeVeh
        ? HALO_VEHICLES[activeVeh.vehicleId as HaloVehicleId] ?? null
        : null;
      const haloVehicleName = activeVeh
        ? activeVehDef?.name ?? activeVeh.vehicleId
        : null;
      const haloVehicleDamage = activeVeh ? activeVeh.damagePoints : undefined;
      const haloVehicleMaxCrew = activeVehDef ? activeVehDef.maxCrew : undefined;
      const haloVehicleCrew =
        activeVeh && activeVehDef && activeVehDef.maxCrew > 1
          ? getHaloVehicleCrewRoles(state, activeVeh).map((seat) => ({
              id: seat.tribute.id,
              name: seat.tribute.name,
              role: seat.role,
              isSelf: seat.tribute.id === t.id,
            }))
          : undefined;
      const haloEquipment =
        bs.haloEquipment && bs.haloEquipment.length > 0
          ? bs.haloEquipment.map(
              (eid) => HALO_EQUIPMENT[eid as HaloEquipmentId]?.name ?? eid
            )
          : undefined;
      const haloEnergyShieldUp =
        t.armorId === 'halo_mjolnir_plate'
          ? bs.energyShieldUp !== false
          : undefined;
      return {
        haloOffhandWeaponName,
        haloGrenades,
        haloEquipment,
        haloEnergyShieldUp,
        haloVehicleName,
        haloVehicleDamage,
        haloVehicleMaxCrew,
        haloVehicleCrew,
        haloOvershield: Boolean(bs.haloOvershield),
        haloActiveCamoTurns: bs.haloActiveCamoTurns ?? 0,
      };
    })(),
    bloodOathPartnerName:
      t.bloodOathPartnerId && state.tributes[t.bloodOathPartnerId]
        ? state.tributes[t.bloodOathPartnerId].name
        : null,
    bloodOathKind: t.bloodOathKind,
    isDoubleAgentSpy: false,
    hostageCaptorName:
      t.isHostageOfId && state.tributes[t.isHostageOfId]
        ? state.tributes[t.isHostageOfId].name
        : null,
    evolvingTraits: t.evolvingTraits ? [...t.evolvingTraits] : undefined,
    vengefulTargetNames:
      t.vengefulTargets && t.vengefulTargets.length > 0
        ? t.vengefulTargets.map((vt) => vt.targetName)
        : undefined,
    secretAgendaLabel: null,
    secretAgendaFulfilled: false,
    bondedCompanions: (() => {
      const activeComps = getActiveCompanions(t);
      if (activeComps.length === 0) return undefined;
      return activeComps.map((c) => ({
        id: c.id,
        name: c.name,
        species: c.species,
        injuries: (c.injuries ?? []).map((inj) => formatCompanionInjuryLabel(c, inj)),
        nightsUnfed: c.nightsUnfed ?? 0,
        needsFood: c.needsFood !== false,
        nonCombat: Boolean(c.nonCombat),
        isMechanical: isMechanicalCompanion(c),
        combatScore: getCompanionCombatScore(c),
        huntingBonus: c.huntingBonus ?? 0.24,
        bandagedTrustBonus: c.bandagedTrustBonus ?? 0,
        warnedAmbushes: c.warnedAmbushes ?? 0,
        biomeTraits: getCompanionBiomeTraits(state, c),
      }));
    })(),
    bondedCompanionName: (() => {
      const activeComps = getActiveCompanions(t);
      if (activeComps.length === 0) return null;
      return activeComps.map((c) => `${c.name} (${c.species})`).join(', ');
    })(),
    gameBadgeStats: {
      criticalInjuriesReceived: t.stats.receivedCriticalInjuries?.length ?? 0,
      timesSpared: t.stats.sparedByNames?.length ?? 0,
      highestPopularity: t.stats.highestPopularity ?? 0,
      highestCombatScore: t.stats.highestCombatScore ?? 0,
      struckByLightning:
        !t.alive &&
        (Boolean(t.stats.lightningPhaseLabel) ||
          Boolean(t.causeOfDeath?.toLowerCase().includes('struck by lightning'))),
      orgyCount: t.stats.orgyCount ?? 0,
      bloodbathKills: t.stats.bloodbathKills ?? 0,
      wonBloodbathFullLoot: Boolean(t.stats.wonBloodbathFullLoot),
      foughtBeforeFinale: Boolean(t.stats.foughtBeforeFinale),
      wonOutnumbered1v3Plus: Boolean(t.stats.wonOutnumbered1v3Plus),
      tributesTrapped: t.stats.tributesTrapped ?? 0,
      poisonedWithNightlock: Boolean(t.stats.poisonedWithNightlock),
      joinedHatedTeam: Boolean(t.stats.joinedHatedTeam),
      fullMutinyTakeover: Boolean(t.stats.fullMutinyTakeover),
      selfSacrificed: Boolean(t.stats.selfSacrificed),
      starCrossedFinale: Boolean(t.stats.starCrossedFinale),
      inPolycule3Plus: Boolean(t.stats.inPolycule3Plus),
      inLoverKillerRomance: Boolean(t.stats.inLoverKillerRomance),
      caughtInAffair: Boolean(t.stats.caughtInAffair),
      uncaughtAffair,
      maxSimultaneousHaters: t.stats.maxSimultaneousHaters ?? 0,
      mercyKilledInFinalEvent: Boolean(t.stats.mercyKilledInFinalEvent),
      killedBear: Boolean(t.stats.killedBear),
      killedDireWolf: Boolean(t.stats.killedDireWolf),
      bloodMoonKills: t.stats.bloodMoonKills ?? 0,
      junglePredatorsSurvived: t.stats.junglePredatorsSurvived ?? 0,
      trainingScore: t.trainingScore,
      recoveredFrom3Insanity: Boolean(t.stats.recoveredFrom3Insanity),
      acquiredTrident: Boolean(t.stats.acquiredTrident || t.weaponId === 'trident'),
      avengedLover: Boolean(t.stats.avengedLover),
    },
  };
}

export function buildRosterSnapshot(state: EngineState): TributeSnapshot[] {
  const sexCounts = computeTributeSexCounts(state);
  return state.tributeOrder.map((id) =>
    buildSingleTributeSnapshot(state, id, sexCounts)
  );
}

export function buildTeamsSnapshot(state: EngineState): TeamSnapshot[] {
  const result: TeamSnapshot[] = [];
  for (const team of Object.values(state.teams)) {
    const livingMembers = team.memberIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
    if (livingMembers.length < 2) continue;
    const leader =
      livingMembers.find((m) => m.id === team.leaderId) ?? livingMembers[0];
    const ordered = [
      leader,
      ...livingMembers.filter((m) => m.id !== leader.id),
    ];
    result.push({
      id: team.id,
      leaderId: leader.id,
      leaderName: leader.name,
      memberIds: ordered.map((m) => m.id),
      memberNames: ordered.map((m) => m.name),
      teamColor: getTributeOwnColor(leader),
      location: leader.location,
    });
  }
  return result;
}

export function buildCurrentRomancesSnapshot(state: EngineState): RomanceRecord[] {
  return state.romanceHistory
    .filter((r) => {
      if (!r.isCurrent) return false;
      const memberIds =
        r.memberIds && r.memberIds.length > 0
          ? r.memberIds
          : [r.tributeAId, r.tributeBId];
      const livingMembers = memberIds.filter((id) => state.tributes[id]?.alive);
      if (livingMembers.length < 2) {
        return false;
      }
      if (r.isSecretAffair) {
        return state.secretAffairs.some(
          (sa) =>
            sa.romanceRecordId === r.id ||
            (sa.partnerAId === r.tributeAId && sa.partnerBId === r.tributeBId) ||
            (sa.partnerAId === r.tributeBId && sa.partnerBId === r.tributeAId)
        );
      }
      return true;
    })
    .map((r) => ({ ...r }));
}

/**
 * Checks whether `name` occurs in `text` as an actual tribute name (case-sensitive whole word),
 * explicitly rejecting common English/Hunger-Games title collisions such as "the Victor",
 * "joint Victors", "Victor of", "Victor Quell", or "Team <Name>".
 */
function hasSafeNameOccurrence(text: string, name: string, isSecondaryScan: boolean): boolean {
  if (!name || name.length < 2 || !text.includes(name)) return false;
  const escaped = escapeRegex(name);
  const re = new RegExp(`(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    const before = text.slice(Math.max(0, start - 28), start);
    const after = text.slice(end, Math.min(text.length, end + 28));

    // Skip "Team <Name>" label references during secondary scans
    if (isSecondaryScan && /\bTeam\s+$/.test(before)) continue;

    // Guard "Victor" against title/status usages like "the Victor of the Hunger Games",
    // "secured Victor status", "Victor Quell", "joint Victor", "Victor's crown"
    if (name.toLowerCase() === 'victor') {
      if (/(?:the|sole|joint|co-?|returning|fellow|former|past|crowned|a|new|secured|claim(?:s|ed|ing)?|earn(?:s|ed|ing)?|win(?:s|ning)?|won|achieve(?:s|d)?|granted|true|official|final|reigning|last)\s+$/i.test(before)) {
        continue;
      }
      if (/^\s+(?:of|quell|from|crowned|status|title|honors?|crown|circle|victory|rank|badge|privileges?)\b/i.test(after)) {
        continue;
      }
    }

    // Guard other common English words/titles when preceded by articles/modifiers or inside ALL-CAPS headers
    if (/(?:^|[!?:]\s*)[A-Z0-9\s'-]{4,}$/.test(before) && /^[A-Z0-9\s'-]*[!:]/.test(after)) {
      continue;
    }

    return true;
  }
  return false;
}

/**
 * Gathers tribute IDs connected to `seedIds` via deaths, romances, grudges, or team history
 * so previously dead or referenced tributes mentioned in `entry.text` (e.g. a slain ally or dead lover)
 * are accurately linked without ever scanning unrelated roster names.
 */
function collectRelatedTributeIds(state: EngineState, seedIds: Set<string>): Set<string> {
  const related = new Set<string>();
  for (const sid of seedIds) {
    const t = state.tributes[sid];
    if (!t) continue;
    for (const h of t.hatedTributes ?? []) related.add(h.targetId);
    for (const ld of t.killedLoverDetails ?? []) {
      related.add(ld.widowId);
      related.add(ld.partnerId);
    }
    for (const ag of t.killedAllyGrudges ?? []) {
      related.add(ag.killerId);
      related.add(ag.allyId);
    }
    for (const lid of t.loverIds ?? []) related.add(lid);
    if (t.loverId) related.add(t.loverId);
    for (const bid of t.formerBetrayedIds ?? []) related.add(bid);
    for (const sid2 of t.sparedByIds ?? []) related.add(sid2);
    for (const wid of t.woundedByIds ?? []) related.add(wid);
    if (t.killedById) related.add(t.killedById);
    for (const wid of t.killedLoverOfIds ?? []) related.add(wid);
    if (t.cheatedOnById) related.add(t.cheatedOnById);
    if (t.cheatedWithId) related.add(t.cheatedWithId);
    for (const ch of t.cheatedWithHistory ?? []) {
      related.add(ch.affairPartnerId);
      related.add(ch.exPartnerId);
    }
    if (t.teamId && state.teams[t.teamId]) {
      for (const mid of state.teams[t.teamId].memberIds) related.add(mid);
    }
  }
  // Also include anyone killed by one of the seedIds (from deathLog)
  for (const d of state.deathLog) {
    if (d.killerId && seedIds.has(d.killerId)) {
      related.add(d.tributeId);
    }
    if (seedIds.has(d.tributeId) && d.killerId) {
      related.add(d.killerId);
    }
  }
  // And any historical romance partner of a seedId
  for (const r of state.romanceHistory) {
    const mIds =
      r.memberIds && r.memberIds.length > 0
        ? r.memberIds
        : [r.tributeAId, r.tributeBId];
    if (mIds.some((id) => seedIds.has(id))) {
      for (const id of mIds) related.add(id);
    }
  }
  for (const sid of seedIds) related.delete(sid);
  return related;
}

/**
 * Enriches a log entry at the exact moment it is pushed into `logs`:
 * 1. Links any related (often previously-dead) tribute mentioned in `entry.text`.
 * 2. Records `tributeColorAtMessage` (team leader's color if on a team, else tribute's own color).
 * 3. Captures `pointInTimeSnapshots` for every tribute on this entry (zero spoilers on click!).
 * 4. Computes `partyGroups` when 2+ living parties interact and at least one party is a team (2+ members).
 */
export function enrichLogEntryAtPush(state: EngineState, entry: LogEntry): void {
  if (!entry) return;

  const explicitIds: string[] = [];
  const seen = new Set<string>();
  const addId = (id: string) => {
    if (!seen.has(id) && state.tributes[id]) {
      seen.add(id);
      explicitIds.push(id);
    }
  };

  for (const id of entry.involvedIds ?? []) addId(id);
  for (const id of entry.diedIds ?? []) addId(id);
  for (const id of entry.victorIds ?? []) addId(id);
  for (const id of entry.betrayerIds ?? []) addId(id);
  for (const id of entry.donationRecipientIds ?? []) addId(id);
  for (const id of entry.orangeEventIds ?? []) addId(id);
  for (const id of entry.assimilatedIds ?? []) addId(id);
  for (const id of entry.blackLanternIds ?? []) addId(id);
  for (const id of entry.borgAssimilatedIds ?? []) addId(id);
  for (const id of entry.revivedIds ?? []) addId(id);
  for (const id of entry.breakupLeftIds ?? []) addId(id);
  for (const id of entry.breakupStayedIds ?? []) addId(id);

  // Safely link related tributes (e.g. a previously dead lover or murdered ally) mentioned in text,
  // while NEVER scanning text on victor crowning announcements, weather, or pure system messages.
  const isVictorMessage = Boolean(entry.victorIds && entry.victorIds.length > 0);
  if (
    entry.text &&
    !isVictorMessage &&
    entry.category !== 'weather' &&
    entry.category !== 'system'
  ) {
    if (explicitIds.length > 0) {
      const relatedIds = collectRelatedTributeIds(state, seen);
      const candidates = Array.from(relatedIds)
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t))
        .sort((a, b) => b.name.length - a.name.length);
      for (const cand of candidates) {
        if (hasSafeNameOccurrence(entry.text, cand.name, true)) {
          addId(cand.id);
          if (!entry.involvedIds) entry.involvedIds = [];
          if (!entry.involvedIds.includes(cand.id)) {
            entry.involvedIds.push(cand.id);
          }
        }
      }
    } else {
      // Entry had zero explicit IDs: scan roster safely with title guards
      const candidates = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t))
        .sort((a, b) => b.name.length - a.name.length);
      for (const cand of candidates) {
        if (hasSafeNameOccurrence(entry.text, cand.name, false)) {
          addId(cand.id);
          if (!entry.involvedIds) entry.involvedIds = [];
          if (!entry.involvedIds.includes(cand.id)) {
            entry.involvedIds.push(cand.id);
          }
        }
      }
    }
  }

  if (explicitIds.length === 0) {
    // Even 0-tribute logs (e.g. Kaiju movements, animatronic sightings, boss spawns) get Boss cards!
    attachNpcAllyAndBossCards(state, entry, {});
    return;
  }

  const sexCounts = computeTributeSexCounts(state);
  const colorMap: Record<string, string> = entry.tributeColorAtMessage ?? {};
  const snapMap: Record<string, TributeSnapshot> = entry.pointInTimeSnapshots ?? {};

  for (const tid of explicitIds) {
    if (!colorMap[tid]) {
      colorMap[tid] = getLiveTributeColor(state, tid);
    }
    if (!snapMap[tid]) {
      snapMap[tid] = buildSingleTributeSnapshot(state, tid, sexCounts);
    }
  }

  entry.tributeColorAtMessage = colorMap;
  entry.pointInTimeSnapshots = snapMap;

  // Detect any animal companions appearing in this log entry so they get their own companion card
  if (entry.text && !isVictorMessage && entry.category !== 'weather' && entry.category !== 'system') {
    const detectedCompanions = detectInvolvedCompanionsForEntry(state, entry, colorMap);
    if (detectedCompanions.length > 0) {
      entry.involvedCompanions = detectedCompanions;
    }
  }

  // Attach NPC ally cards (using allied tribute color, auto-included on combat logs) and Biome Boss cards
  attachNpcAllyAndBossCards(state, entry, colorMap);

  // Compute partyGroups for multi-party interactions where at least one side is a team (2+ teammates)
  if (!entry.partyGroups && explicitIds.length >= 3) {
    const activePartyIds = explicitIds.filter((tid) => {
      const t = state.tributes[tid];
      if (!t) return false;
      return t.alive || Boolean(entry.diedIds?.includes(tid));
    });

    if (activePartyIds.length >= 3) {
      const groupOrder: string[] = [];
      const groupMembers = new Map<string, string[]>();

      for (const tid of activePartyIds) {
        const t = state.tributes[tid];
        const key = t.teamId && state.teams[t.teamId] ? `team:${t.teamId}` : `solo:${tid}`;
        if (!groupMembers.has(key)) {
          groupOrder.push(key);
          groupMembers.set(key, []);
        }
        groupMembers.get(key)!.push(tid);
      }

      const hasRealTeam = groupOrder.some(
        (key) => key.startsWith('team:') && (groupMembers.get(key)?.length ?? 0) >= 2
      );

      if (groupOrder.length >= 2 && hasRealTeam) {
        entry.partyGroups = groupOrder.map((key) => {
          const memberIds = groupMembers.get(key)!;
          if (key.startsWith('team:')) {
            const teamId = key.slice(5);
            const team = state.teams[teamId];
            const leaderId = team?.leaderId ?? memberIds[0];
            const leader = state.tributes[leaderId];
            return {
              teamId,
              leaderId,
              label: leader ? `Team ${leader.name}` : undefined,
              color: leader ? getTributeOwnColor(leader) : colorMap[memberIds[0]],
              memberIds,
            };
          }
          const soloId = memberIds[0];
          return {
            leaderId: soloId,
            color: colorMap[soloId],
            memberIds,
          };
        });
      }
    }
  }
}

export function getCompanionBiomeTraits(
  state: EngineState,
  comp: {
    species: string;
    needsFood?: boolean;
    nonCombat?: boolean;
    bandagedTrustBonus?: number;
    warnedAmbushes?: number;
  }
): { label: string; detail: string }[] {
  const traits: { label: string; detail: string }[] = [];
  const sp = comp.species.toLowerCase();

  if (isMechanicalCompanion(comp)) {
    if (sp.includes('clockwork')) {
      traits.push({
        label: 'Clockwork Construct',
        detail: 'Requires no food and inflicts arc-shock burns in combat.',
      });
    } else if (comp.nonCombat) {
      traits.push({
        label: 'Utility Droid',
        detail: 'Requires no food and scouts/alerts for ambushes without fighting in combat.',
      });
    } else {
      traits.push({
        label: 'Synthetic Recon Unit',
        detail: 'Requires no food, immune to starvation, and deals shock burns in combat.',
      });
    }
  } else if (sp.includes('mockingjay')) {
    traits.push({
      label: 'Mockingjay Scout',
      detail: 'Forages for itself (needs no food), warns of ambushes with signal calls, and stays clear of combat.',
    });
  } else if (sp.includes('snow fox')) {
    traits.push({
      label: 'Arctic Scout',
      detail: 'Native tundra coat; tracks ambushes and hunts through bitter cold.',
    });
  } else if (sp.includes('fennec')) {
    traits.push({
      label: 'Desert Listener',
      detail: 'Keen desert hearing spots flanking threats across open dunes.',
    });
  } else if (sp.includes('macaw')) {
    traits.push({
      label: 'Canopy Spotter',
      detail: 'Scouts high foliage and dives at enemies during chaotic skirmishes.',
    });
  } else if (sp.includes('shiba')) {
    traits.push({
      label: 'Tokyo Loyal Hound',
      detail: 'Fiercely devoted street companion navigating rubble and kaiju fallout.',
    });
  } else if (sp.includes('blue heeler') || sp.includes('road dog')) {
    traits.push({
      label: 'Wasteland Road Dog',
      detail: 'Loyal outback cattle-dog that sniffs out tinned rations, warns of Buzzard ambushes, and rides shotgun on Fury Road.',
    });
  } else if (sp.includes('salamander')) {
    traits.push({
      label: 'Ember-Scaled',
      detail: 'Heat-adapted volcanic companion unfazed by ash and scorched ground.',
    });
  } else if (sp.includes('cave bat')) {
    traits.push({
      label: 'Cavern Echolocation',
      detail: 'Navigates pitch-dark crystal tunnels and warns of lurking foes.',
    });
  } else if (sp.includes('heron')) {
    traits.push({
      label: 'Marsh Stalker',
      detail: 'Wades silently through murky waters and strikes swiftly with its spear-beak.',
    });
  } else if (sp.includes('mearas') || sp.includes('warhorse') || sp.includes('steed') || sp.includes('horse')) {
    traits.push({
      label: 'Swift Steed',
      detail: 'Battle-trained mount boosting pursuit speed, charge momentum, and open-plain travel.',
    });
  } else if (sp.includes('pony')) {
    traits.push({
      label: 'Sturdy Shire Pony',
      detail: 'Sure-footed trail companion carrying extra provisions and steadying camp morale.',
    });
  } else if (sp.includes('eagle') || sp.includes('hawk') || sp.includes('falcon')) {
    traits.push({
      label: 'Aerial Scout',
      detail: 'Circles high overhead to spot ambushes early and harry foes from above.',
    });
  } else if (sp.includes('raven') || sp.includes('thrush')) {
    traits.push({
      label: 'Keen Messenger',
      detail: 'Sharp-eyed mountain bird that spies hidden paths, weak points, and incoming threats.',
    });
  } else if (sp.includes('stag') || sp.includes('elk') || sp.includes('hart')) {
    traits.push({
      label: 'Woodland Guardian',
      detail: 'Swift forest charger that guides its bond-mate through dense thickets.',
    });
  } else if (sp.includes('owl')) {
    traits.push({
      label: 'Nocturnal Sentinel',
      detail: 'Silent night-watch lookout that detects prowlers in darkness.',
    });
  } else if (sp.includes('wolf') || sp.includes('dire')) {
    traits.push({
      label: 'Pack Hunter',
      detail: 'Relentless tracker that coordinates flanking strikes and hunts game efficiently.',
    });
  } else if (sp.includes('bear') || sp.includes('boar')) {
    traits.push({
      label: 'Heavy Bruiser',
      detail: 'Thick-hided powerhouse capable of shrugging off glances and breaking enemy formations.',
    });
  }

  if (isMechanicalCompanion(comp)) {
    traits.push({
      label: 'Mechanical Unit',
      detail: 'Self-powered synthetic companion—requires no food and is stabilized via INT-based field repairs instead of medical bandages.',
    });
  } else if (comp.nonCombat) {
    traits.push({
      label: 'Non-Combat Scout',
      detail:
        comp.needsFood === false
          ? 'Self-foraging scout that stays out of melee fights while spotting threats and supplies.'
          : 'Scouts ahead and alerts for ambushes without directly fighting in combat.',
    });
  }
  if ((comp.bandagedTrustBonus ?? 0) > 0) {
    traits.push(
      isMechanicalCompanion(comp)
        ? {
            label: 'Field-Repaired',
            detail: `Chassis faults patched in the field (${comp.bandagedTrustBonus}×) to prevent cascading short-circuits.`,
          }
        : {
            label: 'Deepened Trust',
            detail: `Tended wounds (${comp.bandagedTrustBonus}×) strongly reduce unfed abandonment odds.`,
          }
    );
  }
  if ((comp.warnedAmbushes ?? 0) > 0) {
    traits.push({
      label: 'Vigilant Lookout',
      detail: `Warned owner of ${comp.warnedAmbushes} ambush${comp.warnedAmbushes === 1 ? '' : 'es'}.`,
    });
  }
  if (state.config.arenaThemeId === 'arctic_station' && comp.needsFood !== false) {
    traits.push({
      label: 'Polar Instinct',
      detail: 'Remains fiercely loyal to its human handler inside Outpost 31.',
    });
  }
  if (state.config.arenaThemeId === 'mortal_kombat_outworld') {
    if (sp.includes('spirit wolf')) {
      traits.push({
        label: 'Matoka Spirit Guardian',
        detail: 'Spectral emerald guardian wolf that tracks Outworld hunters and bolsters kombat resolve.',
      });
    } else if (sp.includes('war-hound')) {
      traits.push({
        label: 'Koliseum War-Hound',
        detail: 'Armored Outworld arena hound trained to tear through enemy flanks.',
      });
    } else if (sp.includes('dragon hatchling')) {
      traits.push({
        label: 'Dragon King Brood',
        detail: 'Mini-dragon hatchling breathing bursts of scorching Outworld flame in battle.',
      });
    } else if (sp.includes('cyber lin kuei')) {
      traits.push({
        label: 'Cyber Lin Kuei Drone',
        detail: 'Mechanical cybernetic reconnaissance drone — needs no rations and scans for hidden traps.',
      });
    } else if (sp.includes('zaterran')) {
      traits.push({
        label: 'Saurian Acid-Spitter',
        detail: 'Camouflaged Zaterran stalker-lizard that ambushes rivals with corrosive venom.',
      });
    } else if (sp.includes('shadow-crow')) {
      traits.push({
        label: 'Netherrealm Scout',
        detail: 'Ominous shadow-crow gliding over The Pit to warn its master of ambushes.',
      });
    }
  }
  if (state.config.arenaThemeId === 'springfield') {
    if (sp.includes('greyhound')) {
      traits.push({
        label: "Santa's Little Helper",
        detail: 'Speedy Springfield greyhound that flushes out game (+30% hunting) and sprints clear of danger.',
      });
    } else if (sp.includes('alley cat')) {
      traits.push({
        label: 'Evergreen Alley Cat',
        detail: 'Stealthy prowler that spots hidden ambushes and tracks small prey (+30% hunting).',
      });
    } else if (sp.includes('springfield pig')) {
      traits.push({
        label: 'Spider-Pig',
        detail: 'Does whatever a Spider-Pig does — sniffs out rations (+28% hunting) and lifts spirits.',
      });
    } else if (sp.includes('helper monkey')) {
      traits.push({
        label: 'Pray for Mojo',
        detail: 'Clever helper monkey skilled at scavenging stashes and spotting traps (+30% hunting).',
      });
    } else if (sp.includes('itchy-bot')) {
      traits.push({
        label: 'Reprogrammed Itchy-Bot',
        detail: 'Mechanical cartoon animatronic — needs no food, shoots lasers, and repairs via tech.',
      });
    } else if (sp.includes('elephant')) {
      traits.push({
        label: 'Stampy the Elephant',
        detail: 'Colossal circus heavyweight (Combat 8) that bulldozes rivals and intimidates predators.',
      });
    }
  }
  if (state.config.arenaThemeId === 'shreks_swamp') {
    if (sp.includes('donkey')) {
      traits.push({
        label: 'Talking Noble Steed',
        detail: 'Boosts owner sanity & morale with relentless chatter and can even calm the Castle Dragon.',
      });
    } else if (sp.includes('swashbuckler cat')) {
      traits.push({
        label: 'Cute Eyes Disarm',
        detail: 'Can stun or disarm hostile rivals before combat with irresistibly huge kitten eyes.',
      });
    } else if (sp.includes('gingerbread')) {
      traits.push({
        label: 'Drury Lane Scout',
        detail: 'Shares emergency gumdrop rations and warns of Duloc traps and ambushes.',
      });
    } else if (sp.includes('dronkey')) {
      traits.push({
        label: 'Mini-Dragon Breath',
        detail: 'Rare fire-breathing hybrid sidekick that scorches enemies in close-quarters brawls.',
      });
    } else if (sp.includes('blind mice')) {
      traits.push({
        label: 'Swamp Scouts',
        detail: 'Scurry through brambles to sniff out hidden ambushes and secret stashes.',
      });
    }
  }
  if (state.config.arenaThemeId === 'star_wars_tatooine') {
    if (sp.includes('astromech')) {
      traits.push({
        label: 'Starship Mechanic',
        detail: 'Automatically patches hull damage on its owner’s repulsor craft each phase and requires no food.',
      });
    } else if (sp.includes('bd-series')) {
      traits.push({
        label: 'Stim-Pack Explorer Droid',
        detail: 'Scans hidden caches (+28% scavenging/hunting) and requires no food.',
      });
    } else if (sp.includes('pit droid')) {
      traits.push({
        label: 'Podracer Pit Crew',
        detail: 'Scrappy mechanical unit that requires no food and assists with battlefield salvage.',
      });
    } else if (sp.includes('massiff')) {
      traits.push({
        label: 'Dune Tracker',
        detail: 'Armored Tusken desert hound with spiked hide and fierce ambush instincts.',
      });
    } else if (sp.includes('loth-cat')) {
      traits.push({
        label: 'Force-Attuned Feline',
        detail: 'Agile Outer Rim predator with uncanny reflexes against sudden ambushes.',
      });
    }
  }
  return traits;
}

export function buildCompanionSnapshot(
  state: EngineState,
  comp: BondedCompanionState,
  owner: TributeState | undefined,
  colorOverride?: string
): CompanionSnapshot {
  const ownerId = owner?.id ?? comp.ownerId ?? '';
  const ownerName = owner?.name ?? 'Unknown';
  const ownerColor =
    colorOverride ??
    (ownerId && state.tributes[ownerId]
      ? getLiveTributeColor(state, ownerId)
      : owner?.nameColor);
  const status: 'active' | 'dead' | 'departed' = comp.active
    ? 'active'
    : comp.status ?? 'departed';
  return {
    id: comp.id,
    name: comp.name,
    species: comp.species,
    ownerId,
    ownerName,
    ownerColor,
    active: Boolean(comp.active),
    downed: Boolean(comp.downed),
    status,
    departedReason: comp.departedReason,
    injuries: (comp.injuries ?? []).map((inj) => formatCompanionInjuryLabel(comp, inj)),
    nightsUnfed: comp.nightsUnfed ?? 0,
    needsFood: comp.needsFood !== false,
    nonCombat: Boolean(comp.nonCombat),
    isMechanical: isMechanicalCompanion(comp),
    combatScore: getCompanionCombatScore(comp),
    huntingBonus: comp.huntingBonus ?? 0.24,
    bandagedTrustBonus: comp.bandagedTrustBonus ?? 0,
    warnedAmbushes: comp.warnedAmbushes ?? 0,
    biomeTraits: getCompanionBiomeTraits(state, comp),
  };
}

function detectInvolvedCompanionsForEntry(
  state: EngineState,
  entry: LogEntry,
  colorMap: Record<string, string>
): CompanionSnapshot[] {
  const text = entry.text;
  if (!text) return [];
  const results: CompanionSnapshot[] = [];
  const seenCompIds = new Set<string>();

  const matchesCompanionInText = (
    compName: string,
    species: string,
    ownerName: string,
    ownerId: string
  ): boolean => {
    if (!compName) return false;
    const nameRe = new RegExp(`(?<![A-Za-z0-9])${escapeRegex(compName)}(?![A-Za-z0-9])`);
    if (!nameRe.test(text)) return false;
    const lowerText = text.toLowerCase();
    const speciesHit = Boolean(species && lowerText.includes(species.toLowerCase()));
    const ownerHit =
      Boolean(entry.involvedIds?.includes(ownerId)) ||
      Boolean(ownerName && text.includes(ownerName));
    // Require either species phrase or owner involvement so common words never false-trigger
    return speciesHit || ownerHit;
  };

  // 1. Scan companions attached to tributes (active or recently deactivated on the tribute)
  for (const tid of state.tributeOrder) {
    const owner = state.tributes[tid];
    if (!owner) continue;
    const list: BondedCompanionState[] = [
      ...(owner.bondedCompanions ?? []),
      ...(owner.bondedCompanion ? [owner.bondedCompanion] : []),
    ];
    for (const comp of list) {
      if (!comp || seenCompIds.has(comp.id)) continue;
      if (matchesCompanionInText(comp.name, comp.species, owner.name, owner.id)) {
        seenCompIds.add(comp.id);
        const ownerColor = colorMap[owner.id] ?? getLiveTributeColor(state, owner.id);
        results.push(buildCompanionSnapshot(state, comp, owner, ownerColor));
      }
    }
  }

  // 2. Scan departed/historical companions (e.g. just vanished after owner's death)
  if (state.companionHistory) {
    for (const hist of Object.values(state.companionHistory)) {
      if (!hist || seenCompIds.has(hist.id)) continue;
      if (matchesCompanionInText(hist.name, hist.species, hist.ownerName, hist.ownerId)) {
        seenCompIds.add(hist.id);
        const ownerColor =
          colorMap[hist.ownerId] ??
          hist.ownerColor ??
          (state.tributes[hist.ownerId]
            ? getLiveTributeColor(state, hist.ownerId)
            : undefined);
        results.push({
          ...hist,
          ownerColor,
          biomeTraits: hist.biomeTraits ?? getCompanionBiomeTraits(state, hist),
        });
      }
    }
  }

  return results;
}

/**
 * Refreshes a single tribute's point-in-time snapshot on an already-pushed log entry
 * (used by `killTribute` right after marking `entry.diedIds` so the death message reflects their death).
 */
export function refreshLogEntrySnapshot(
  state: EngineState,
  entry: LogEntry,
  tributeId: string
): void {
  if (!entry || !state.tributes[tributeId]) return;
  if (!entry.pointInTimeSnapshots) entry.pointInTimeSnapshots = {};
  entry.pointInTimeSnapshots[tributeId] = buildSingleTributeSnapshot(state, tributeId);
  if (!entry.tributeColorAtMessage) entry.tributeColorAtMessage = {};
  if (!entry.tributeColorAtMessage[tributeId]) {
    entry.tributeColorAtMessage[tributeId] = getLiveTributeColor(state, tributeId);
  }
}

/**
 * Walks backward through the last `lookback` log entries and refreshes the point-in-time snapshot
 * of each specified tribute on the most recent entry mentioning them.
 * Fixes lag where `logs.push(...)` runs immediately before mutating injuries, items, or gear.
 */
export function refreshRecentLogSnapshots(
  state: EngineState,
  logs: LogEntry[],
  tributeIds: string[],
  lookback = 4
): void {
  if (!logs || logs.length === 0 || tributeIds.length === 0) return;
  const startIdx = Math.max(0, logs.length - lookback);
  for (const tid of tributeIds) {
    const t = state.tributes[tid];
    if (!t) continue;
    for (let li = logs.length - 1; li >= startIdx; li--) {
      const entry = logs[li];
      if (!entry) continue;
      const mentions =
        entry.involvedIds?.includes(tid) ||
        Boolean(entry.pointInTimeSnapshots?.[tid]) ||
        entry.text.includes(t.name);
      if (!mentions) continue;
      refreshLogEntrySnapshot(state, entry, tid);
      break;
    }
  }
}

/**
 * Creates a tracked LogEntry[] array proxy that automatically enriches every pushed/unshifted
 * entry with point-in-time snapshots, active tribute/team colors, and multi-party team groups.
 */
export function createTrackedLogs(
  state: EngineState,
  initial: LogEntry[] = []
): LogEntry[] {
  const target: LogEntry[] = [];
  for (const item of initial) {
    enrichLogEntryAtPush(state, item);
    target.push(item);
  }
  return new Proxy(target, {
    get(arr, prop, receiver) {
      if (prop === 'push') {
        return (...items: LogEntry[]) => {
          for (const item of items) {
            enrichLogEntryAtPush(state, item);
          }
          return Array.prototype.push.apply(arr, items);
        };
      }
      if (prop === 'unshift') {
        return (...items: LogEntry[]) => {
          for (const item of items) {
            enrichLogEntryAtPush(state, item);
          }
          return Array.prototype.unshift.apply(arr, items);
        };
      }
      return Reflect.get(arr, prop, receiver);
    },
  });
}
