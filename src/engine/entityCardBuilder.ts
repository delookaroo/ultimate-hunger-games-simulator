import {
  ArenaThemeId,
  BossEntitySnapshot,
  EngineState,
  LocationId,
  LogEntry,
  MonsterCardDetails,
  NpcAllySnapshot,
  OwnedMonster,
  TributeSnapshot,
  TributeState,
} from './types';
import { getThemeLocationLabel } from './arenaThemes';
import { classifyFnafAnimatronicCause, FnafBotKillKey } from './fnafSystem';
import { getLabyrinthRingLabel } from './labyrinthSystem';
import {
  getMonsterById,
  getMonsterStageDescription,
  getMoveElementByName,
  MONSTER_MECHANICS,
} from './monsterTamerCatalog';

function getThemeId(state: EngineState): ArenaThemeId {
  return state.config.arenaThemeId ?? 'classic';
}

interface BossKillStats {
  kills: number;
  killedNames: string[];
}

function countBossKills(state: EngineState, pattern: RegExp): BossKillStats {
  const killedNames: string[] = [];
  for (const d of state.deathLog) {
    if (pattern.test(d.causeOfDeath ?? '')) {
      killedNames.push(d.name);
    }
  }
  return { kills: killedNames.length, killedNames };
}

function countFnafBotKills(state: EngineState, bot: FnafBotKillKey): BossKillStats {
  const killedNames: string[] = [];
  for (const d of state.deathLog) {
    if (classifyFnafAnimatronicCause(d.causeOfDeath) === bot) {
      killedNames.push(d.name);
    }
  }
  return { kills: killedNames.length, killedNames };
}

function safeLocLabel(state: EngineState, loc?: LocationId | null): string | undefined {
  if (!loc) return undefined;
  return getThemeLocationLabel(state.config.arenaThemeId, loc);
}

const HELD_ITEM_LABELS: Record<string, string> = {
  focus_sash: 'Focus Sash (Survives 1 Lethal Hit)',
  leftovers: 'Leftovers (Restorative Vitality)',
  choice_band: 'Choice Band (+ATK Burst)',
  quick_claw: 'Quick Claw (Priority Strike)',
  eviolite: 'Eviolite (+DEF/SPEC While Unevolved)',
};

export function buildMonsterCardSnapshot(
  mon: OwnedMonster,
  owner: {
    id: string;
    name: string;
    color: string;
    alive: boolean;
    assists?: number;
  },
  biomeId: ArenaThemeId,
  isLead = false
): NpcAllySnapshot {
  const species = getMonsterById(mon.speciesId);
  const mech = species ? MONSTER_MECHANICS[species.mechanicId] : null;
  const stageDesc = getMonsterStageDescription(mon.speciesId, mon.stage);
  const elems = [mon.element, mon.secondaryElement].filter(Boolean).join(' / ');
  const movesWithElements = (mon.moves ?? []).map((mv) => ({
    name: mv,
    element: getMoveElementByName(mv, mon.speciesId) ?? null,
  }));
  const signatureMove = species?.signatureMove;
  const signatureMoveElement = signatureMove
    ? getMoveElementByName(signatureMove, mon.speciesId) ?? species?.element ?? mon.element
    : null;
  const heldItemLabel = mon.heldItem ? HELD_ITEM_LABELS[mon.heldItem] ?? mon.heldItem : null;

  const monsterCard: MonsterCardDetails = {
    uid: mon.uid,
    speciesId: mon.speciesId,
    element: mon.element,
    secondaryElement: mon.secondaryElement ?? null,
    rarity: mon.rarity,
    epithet: species?.epithet,
    stage: mon.stage,
    maxStage: mon.maxStage,
    level: mon.level,
    xp: mon.xp,
    loyalty: mon.loyalty,
    corrupted: Boolean(mon.corrupted),
    alive: mon.alive,
    isLead,
    stats: species ? { ...species.stats } : undefined,
    stageDescription: stageDesc,
    signatureMove,
    signatureMoveElement,
    mechanicName: mech?.name,
    mechanicDesc: mech?.tributeEffect ?? mech?.shortDesc,
    strengths: species?.strengths,
    weaknesses: species?.weaknesses,
    moves: movesWithElements,
    heldItem: heldItemLabel,
    origin: mon.origin,
    originalOwnerName: mon.originalOwnerName,
    lootedFromName: mon.lootedFromName,
    lootedByName: mon.lootedByName,
    lootedWhen: mon.lootedWhen,
  };

  return {
    id: `npc_monster_${owner.id}_${mon.uid}`,
    name: mon.name,
    role: `${isLead ? 'Lead Partner Monster' : 'Belt Roster Monster'} · ${elems || 'Dark Monster'}`,
    biomeId,
    ownerId: owner.id,
    ownerName: owner.name,
    ownerColor: owner.color,
    status: owner.alive && mon.alive ? 'active' : 'departed',
    combatBonus: Math.max(6, Math.round(mon.level * 1.15 + (mon.stage - 1) * 2 + (mon.corrupted ? 2 : 0))),
    kills: mon.kills ?? 0,
    assists: owner.assists ?? 0,
    abilities: mon.moves.length > 0 ? mon.moves.slice(0, 4) : [signatureMove ?? 'Elemental Strike'],
    loreNote:
      stageDesc ||
      `Lv.${mon.level} ${mon.rarity} partner monster bonded to ${owner.name} (Loyalty ${mon.loyalty}%).`,
    monsterCard,
  };
}

export function buildLeadMonsterCardFromSnapshot(
  tribute: TributeSnapshot,
  biomeId: ArenaThemeId
): NpcAllySnapshot | null {
  const owner = {
    id: tribute.id,
    name: tribute.name,
    color: tribute.teamColor ?? tribute.nameColor ?? '#D4AF37',
    alive: tribute.alive,
    assists: 0,
  };
  if (tribute.monsterParty && tribute.monsterParty.length > 0) {
    const lead =
      tribute.monsterParty.find(
        (m) =>
          tribute.partnerMonsterName &&
          m.name.toLowerCase() === tribute.partnerMonsterName.toLowerCase()
      ) ?? tribute.monsterParty[0];
    return buildMonsterCardSnapshot(lead, owner, biomeId, true);
  }
  if (!tribute.partnerMonsterName) return null;
  const speciesId = tribute.partnerMonsterId ?? '';
  const species = speciesId ? getMonsterById(speciesId) : null;
  const stage = tribute.partnerMonsterStage ?? 1;
  const level = tribute.partnerMonsterLevel ?? 5;
  const element = tribute.partnerMonsterElement ?? species?.element ?? 'Umbral';
  const secondaryElement = tribute.partnerMonsterSecondaryElement ?? species?.secondaryElement ?? null;
  const sigMove = tribute.partnerMonsterSignatureMove ?? species?.signatureMove;
  const sigEl = sigMove ? getMoveElementByName(sigMove, speciesId) ?? element : null;
  const stageDesc = speciesId ? getMonsterStageDescription(speciesId, stage) : undefined;
  const monsterCard: MonsterCardDetails = {
    uid: `lead_${tribute.id}`,
    speciesId,
    element,
    secondaryElement,
    rarity: species?.rarity ?? 'Rare',
    epithet: tribute.partnerMonsterEpithet ?? species?.epithet,
    stage,
    maxStage: species?.maxStage ?? 3,
    level,
    xp: 0,
    loyalty: 75,
    corrupted: false,
    alive: tribute.alive,
    isLead: true,
    stats: tribute.partnerMonsterStats ?? (species ? { ...species.stats } : undefined),
    stageDescription: stageDesc,
    signatureMove: sigMove,
    signatureMoveElement: sigEl,
    mechanicName: tribute.partnerMonsterMechanicName,
    mechanicDesc: tribute.partnerMonsterMechanicDesc,
    strengths: tribute.partnerMonsterStrengths ?? species?.strengths,
    weaknesses: tribute.partnerMonsterWeaknesses ?? species?.weaknesses,
    moves: sigMove ? [{ name: sigMove, element: sigEl }] : [],
  };
  return {
    id: `npc_monster_${tribute.id}_lead`,
    name: tribute.partnerMonsterName,
    role: `Lead Partner Monster · ${[element, secondaryElement].filter(Boolean).join(' / ')}`,
    biomeId,
    ownerId: tribute.id,
    ownerName: tribute.name,
    ownerColor: owner.color,
    status: tribute.alive ? 'active' : 'departed',
    combatBonus: Math.max(6, Math.round(level * 1.15 + (stage - 1) * 2)),
    kills: tribute.partnerMonsterKills ?? 0,
    assists: 0,
    abilities: sigMove ? [sigMove] : [`${element} Affinity`],
    loreNote: stageDesc ?? `Bonded elemental partner monster fighting alongside ${tribute.name}.`,
    monsterCard,
  };
}

// ============================================================================
// NPC ALLY CARDS (Shrek sidekicks, mounts, partner monsters, constructs, etc.)
// ============================================================================

const SHREK_SIDEKICK_META: Record<
  string,
  { role: string; combatBonus: number; pattern: RegExp; abilities: string[]; loreNote: string }
> = {
  Donkey: {
    role: 'Fairytale Sidekick · Moral Support',
    combatBonus: 6,
    pattern: /\bDonkey\b/i,
    abilities: ['+1 Sanity Cheerleader', 'Dragon Whisperer', 'Waffle Negotiator'],
    loreNote: 'Relentlessly optimistic talking steed who boosts ally morale and can calm Castle Keep Dragon.',
  },
  'Puss in Boots': {
    role: 'Fairytale Sidekick · Swashbuckler',
    combatBonus: 11,
    pattern: /\bPuss(?:\s+in\s+Boots)?\b/i,
    abilities: ['Rapier Duelist (+11 Combat)', 'Adorable Puss-Eyes Disarm', 'Acrobatic Dodge'],
    loreNote: 'Fearless feline swordsman who fights beside their allied tribute and disarms foes with wide eyes.',
  },
  Gingy: {
    role: 'Fairytale Sidekick · Saboteur',
    combatBonus: 5,
    pattern: /\bGingy\b|\bGingerbread Man\b/i,
    abilities: ['Gumdrop Distraction (+5 Combat)', 'Trap Sabotage', 'Tiny Recon'],
    loreNote: 'Fierce gingerbread rebel armed with a sharpened candy cane and an unbreakable grudge against tyrants.',
  },
  'Big Bad Wolf': {
    role: 'Fairytale Sidekick · Enforcer',
    combatBonus: 9,
    pattern: /\bBig Bad Wolf\b/i,
    abilities: ['Nightgown Brawler (+9 Combat)', 'Intimidating Snarl', 'Heavy Guard'],
    loreNote: 'Dressed in Grandma’s nightgown and always ready to throw down in melee for their allied tribute.',
  },
  'Three Blind Mice': {
    role: 'Fairytale Sidekick · Scout Trio',
    combatBonus: 5,
    pattern: /\bThree Blind Mice\b|\bBlind Mice\b/i,
    abilities: ['Ambush Early Warning', 'Distraction Swarm (+5 Combat)', 'Scavenge Assist'],
    loreNote: 'Chaotic trio of tiny scouts whose keen hearing warns their allied tribute before an ambush lands.',
  },
  'Dronkey Pup': {
    role: 'Fairytale Sidekick · Ember Flyer',
    combatBonus: 8,
    pattern: /\bDronkey(?:\s+Pup)?\b/i,
    abilities: ['Firebreath Spark (+8 Combat)', 'Aerial Recon', 'Instant Fire Starter'],
    loreNote: 'Mischievous dragon-donkey hybrid pup that breathes bursts of sparks in combat and keeps campfires lit.',
  },
  'Trained Golden Goose': {
    role: 'Wonka Factory Ally · Golden Egg Layer',
    combatBonus: 7,
    pattern: /\bTrained Golden Goose\b|\bGolden Goose\b/i,
    abilities: ['Golden Sponsor Eggs', 'Fierce Wing-Peck (+7 Combat)', 'Heir Favor Aura'],
    loreNote: 'Prized Wonka golden-egg goose that boosts sponsor favor and furiously pecks rivals during combat.',
  },
  'Loompaland Squirrel': {
    role: 'Wonka Factory Ally · Nut-Room Scout',
    combatBonus: 8,
    pattern: /\bLoompaland Squirrel\b/i,
    abilities: ['Bad-Nut Trap Immunity', 'Nimble Ambush Assist (+8 Combat)', 'Golden Walnut Scout'],
    loreNote: 'Clever nut-sorting squirrel ally that protects its bonded tribute from the Nut Room chute and harries rivals in battle.',
  },
};

function buildNpcAlliesForEntry(
  state: EngineState,
  entry: LogEntry,
  colorMap: Record<string, string>
): NpcAllySnapshot[] {
  const results: NpcAllySnapshot[] = [];
  const addedKeys = new Set<string>();
  const existingCompIds = new Set((entry.involvedCompanions ?? []).map((c) => c.id));
  const text = entry.text ?? '';
  const isCombatOrKill =
    entry.category === 'combat' || Boolean(entry.diedIds && entry.diedIds.length > 0);

  // Collect unique involved tribute IDs in entry order
  const candidateIds: string[] = [];
  const seenTribute = new Set<string>();
  const pushTid = (id: string) => {
    if (!seenTribute.has(id) && state.tributes[id]) {
      seenTribute.add(id);
      candidateIds.push(id);
    }
  };
  for (const id of entry.involvedIds ?? []) pushTid(id);
  for (const id of entry.diedIds ?? []) pushTid(id);
  for (const id of entry.revivedIds ?? []) pushTid(id);
  for (const id of entry.orangeEventIds ?? []) pushTid(id);
  for (const id of entry.betrayerIds ?? []) pushTid(id);

  const registerAlly = (
    owner: TributeState,
    allyKey: string,
    snap: Omit<NpcAllySnapshot, 'ownerId' | 'ownerName' | 'ownerColor' | 'kills' | 'assists'>,
    shouldCreditCombat: boolean
  ) => {
    if (addedKeys.has(allyKey)) return;
    addedKeys.add(allyKey);
    if (shouldCreditCombat) {
      owner.npcAllyAssists = (owner.npcAllyAssists ?? 0) + 1;
      const ownerSurvivedKill =
        owner.alive &&
        Boolean(entry.diedIds && entry.diedIds.length > 0 && !entry.diedIds.includes(owner.id));
      if (ownerSurvivedKill) {
        owner.npcAllyKills = (owner.npcAllyKills ?? 0) + 1;
      }
    }
    const ownerColor = colorMap[owner.id] ?? owner.nameColor ?? '#D4AF37';
    results.push({
      ...snap,
      ownerId: owner.id,
      ownerName: owner.name,
      ownerColor,
      kills: owner.npcAllyKills ?? 0,
      assists: owner.npcAllyAssists ?? 0,
    });
  };

  for (const tid of candidateIds) {
    const t = state.tributes[tid];
    if (!t) continue;
    const activeInEntry = t.alive || Boolean(entry.diedIds?.includes(t.id));
    const bs = t.biomeState;

    // 1. Shrek Fairytale Sidekicks
    if (bs?.sidekick) {
      const meta = SHREK_SIDEKICK_META[bs.sidekick] ?? {
        role: 'Fairytale Sidekick',
        combatBonus: 6,
        pattern: new RegExp(`\\b${bs.sidekick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
        abilities: ['Combat Assist (+6 Combat)', 'Fairytale Ally'],
        loreNote: `Loyal fairytale ally bonded to ${t.name}.`,
      };
      const mentioned = meta.pattern.test(text);
      if (mentioned || (isCombatOrKill && activeInEntry)) {
        registerAlly(
          t,
          `sidekick_${t.id}_${bs.sidekick}`,
          {
            id: `npc_sidekick_${t.id}_${bs.sidekick.toLowerCase().replace(/\s+/g, '_')}`,
            name: bs.sidekick,
            role: meta.role,
            biomeId: getThemeId(state),
            status: t.alive ? 'active' : 'departed',
            combatBonus: meta.combatBonus,
            abilities: meta.abilities,
            loreNote: meta.loreNote,
          },
          isCombatOrKill && activeInEntry
        );
      }
    }

    // 2. LOTR Edoras / Rohan Mearas Warsteed
    if (bs?.rohanMount === 'mearas') {
      const mentioned = /\bMearas\b|\bwarsteed\b|\bsteed\b|\bmount\b/i.test(text);
      if (mentioned || (isCombatOrKill && activeInEntry)) {
        registerAlly(
          t,
          `mearas_${t.id}`,
          {
            id: `npc_mearas_${t.id}`,
            name: 'Mearas Warsteed',
            role: 'Rohan Noble Mount',
            biomeId: getThemeId(state),
            status: t.alive ? 'active' : 'departed',
            combatBonus: 11,
            abilities: ['Cavalry Charge (+11 Combat)', 'High-Speed Escape', 'Fearless Mount'],
            loreNote: 'Swift silver-coated descendant of Felaróf, loyal to its rider through every battle on the plains.',
          },
          isCombatOrKill && activeInEntry
        );
      }
    }

    // 2b. North Pole Clockwork Toy-Soldier Ally
    if (getThemeId(state) === 'north_pole' && bs?.hasClockworkToySoldier) {
      const mentioned = /\bClockwork Toy-Soldier\b|\bToy-Soldier\b/i.test(text);
      if (mentioned || (isCombatOrKill && activeInEntry)) {
        registerAlly(
          t,
          `toy_soldier_${t.id}`,
          {
            id: `npc_toy_soldier_${t.id}`,
            name: 'Clockwork Toy-Soldier',
            role: 'Workshop Wind-Up Ally',
            biomeId: getThemeId(state),
            status: t.alive && (bs.clockworkToySoldierUses ?? 0) > 0 ? 'active' : 'departed',
            combatBonus: 5,
            abilities: [
              'Combat Flank (+1.8 Combat)',
              'Fatal Ambush Sacrifice Shield',
              `Remaining Wind-Up Charges: ${bs.clockworkToySoldierUses ?? 0}`,
            ],
            loreNote: `Brass-armored toy-soldier wound up inside Santa’s Workshop by ${t.name}. Flanks rivals in combat and throws itself in front of lethal ambushes.`,
          },
          isCombatOrKill && activeInEntry
        );
      }
    }

    // 3. Monster Tamer Partner & Belt Monsters (full rich Monster Cards for lead & mentioned party monsters)
    if (bs?.partnerMonster || (bs?.monsterParty && bs.monsterParty.length > 0)) {
      const party = bs.monsterParty ?? [];
      const ownerColor = colorMap[t.id] ?? t.nameColor ?? '#D4AF37';
      const leadNameLower = (bs.partnerMonster ?? party[0]?.name ?? '').toLowerCase();

      if (party.length > 0) {
        for (let idx = 0; idx < party.length; idx++) {
          const mon = party[idx];
          const isLead = idx === 0 || mon.name.toLowerCase() === leadNameLower;
          const escaped = mon.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const mentioned = new RegExp(`\\b${escaped}\\b`, 'i').test(text);
          if (!mentioned && !(isLead && isCombatOrKill && activeInEntry)) continue;
          const allyKey = `partner_monster_${t.id}_${mon.uid}`;
          if (addedKeys.has(allyKey)) continue;
          addedKeys.add(allyKey);
          if (isLead && isCombatOrKill && activeInEntry) {
            t.npcAllyAssists = (t.npcAllyAssists ?? 0) + 1;
          }
          results.push(
            buildMonsterCardSnapshot(
              mon,
              {
                id: t.id,
                name: t.name,
                color: ownerColor,
                alive: t.alive,
                assists: t.npcAllyAssists ?? 0,
              },
              getThemeId(state),
              isLead
            )
          );
        }
      } else if (bs.partnerMonster) {
        const monsterName = bs.partnerMonster;
        const escaped = monsterName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const mentioned = new RegExp(`\\b${escaped}\\b`, 'i').test(text);
        if (mentioned || (isCombatOrKill && activeInEntry)) {
          const allyKey = `partner_monster_${t.id}_${monsterName}`;
          if (!addedKeys.has(allyKey)) {
            addedKeys.add(allyKey);
            if (isCombatOrKill && activeInEntry) {
              t.npcAllyAssists = (t.npcAllyAssists ?? 0) + 1;
            }
            const species = bs.partnerMonsterId ? getMonsterById(bs.partnerMonsterId) : null;
            const mech = species ? MONSTER_MECHANICS[species.mechanicId] : null;
            const stage = bs.partnerStage ?? 1;
            const level = Math.max(1, (stage - 1) * 8 + 5);
            const element = bs.partnerMonsterElement ?? species?.element ?? 'Umbral';
            const secondaryElement = bs.partnerMonsterSecondaryElement ?? species?.secondaryElement ?? null;
            const stageDesc = bs.partnerMonsterId
              ? getMonsterStageDescription(bs.partnerMonsterId, stage)
              : undefined;
            const sigMove = species?.signatureMove;
            const sigEl = sigMove
              ? getMoveElementByName(sigMove, bs.partnerMonsterId) ?? element
              : null;
            const elems = [element, secondaryElement].filter(Boolean).join(' / ');
            results.push({
              id: `npc_monster_${t.id}_${monsterName.toLowerCase().replace(/\s+/g, '_')}`,
              name: monsterName,
              role: elems ? `Lead Partner Monster · ${elems}` : 'Lead Partner Monster',
              biomeId: getThemeId(state),
              ownerId: t.id,
              ownerName: t.name,
              ownerColor,
              status: t.alive ? 'active' : 'departed',
              combatBonus: Math.max(6, Math.round(level * 1.15 + (stage - 1) * 2)),
              kills: bs.partnerMonsterKills ?? 0,
              assists: t.npcAllyAssists ?? 0,
              abilities: sigMove ? [sigMove] : [elems ? `${elems} Affinity` : 'Elemental Strike'],
              loreNote: stageDesc ?? `Bonded elemental partner monster fighting alongside ${t.name}.`,
              monsterCard: {
                uid: `lead_${t.id}`,
                speciesId: bs.partnerMonsterId ?? '',
                element,
                secondaryElement,
                rarity: species?.rarity ?? 'Rare',
                epithet: species?.epithet,
                stage,
                maxStage: species?.maxStage ?? 3,
                level,
                xp: 0,
                loyalty: 75,
                corrupted: false,
                alive: t.alive,
                isLead: true,
                stats: species ? { ...species.stats } : undefined,
                stageDescription: stageDesc,
                signatureMove: sigMove,
                signatureMoveElement: sigEl,
                mechanicName: mech?.name,
                mechanicDesc: mech?.tributeEffect ?? mech?.shortDesc,
                strengths: species?.strengths,
                weaknesses: species?.weaknesses,
                moves: sigMove ? [{ name: sigMove, element: sigEl }] : [],
              },
            });
          }
        }
      }
    }

    // 4. Green Lantern Orange Phantom Construct Ally
    if (getThemeId(state) === 'green_lantern_oa' && t.lanternColor === 'Orange') {
      const mentioned = /\bOrange Phantom\b|\bAvarice Construct\b|\bOrange Construct\b|\bGlomulus\b/i.test(
        text
      );
      if (mentioned || (isCombatOrKill && activeInEntry)) {
        registerAlly(
          t,
          `orange_construct_${t.id}`,
          {
            id: `npc_orange_construct_${t.id}`,
            name: 'Orange Phantom Construct',
            role: 'Avarice Identity Construct',
            biomeId: getThemeId(state),
            status: t.alive ? 'active' : 'departed',
            combatBonus: 9,
            abilities: ['Hard-Light Swarm (+9 Combat)', 'Avarice Siphon', 'Relentless Shield'],
            loreNote: `Hard-light phantom forged by ${t.name}’s Orange Power Ring to swarm enemies in combat.`,
          },
          isCombatOrKill && activeInEntry
        );
      }
    }

    // 5. Star Wars Astromech / Mechanical Droid (include on combat entries if not already shown as CompanionSnapshot)
    if (isCombatOrKill && activeInEntry && t.bondedCompanions && t.bondedCompanions.length > 0) {
      for (const comp of t.bondedCompanions) {
        if (!comp.active || existingCompIds.has(comp.id)) continue;
        const isMech =
          comp.isMechanical ||
          /\b(astromech|droid|r2|r5|pit droid|probe|exocomp|automaton)\b/i.test(comp.species ?? '');
        if (!isMech) continue;
        registerAlly(
          t,
          `mech_ally_${t.id}_${comp.id}`,
          {
            id: `npc_mech_${comp.id}`,
            name: comp.name,
            role: `Mechanical Ally · ${comp.species}`,
            biomeId: getThemeId(state),
            status: comp.downed ? 'departed' : 'active',
            combatBonus: Math.max(4, Math.round((comp.baseCombatScore ?? 12) * 0.45)),
            abilities: ['Shock Prod / Distraction', 'Tactical Scanner', 'Field Slicing'],
            loreNote: `Autonomous ${comp.species} backing up ${t.name} during arena engagements.`,
          },
          true
        );
      }
    }
  }

  return results;
}

// ============================================================================
// BIOME BOSS CARDS (Kaiju, Animatronics, Shrek, Nekron, Crisis Bosses, Mutts...)
// ============================================================================

interface StaticBossRule {
  id: string;
  biomes?: string[]; // omit to match any biome if text clearly matches
  pattern: RegExp;
  excludePattern?: RegExp;
  build: (state: EngineState, text: string) => BossEntitySnapshot;
}

const STATIC_BOSS_RULES: StaticBossRule[] = [
  // ---- GODZILLA: TOKYO (All native Kaiju are invulnerable to tributes; only Godzilla clashes or Final Events can kill them!) ----
  {
    id: 'godzilla',
    biomes: ['godzilla_tokyo'],
    pattern: /\b(?:Burning )?Godzilla\b|\bKing of the Monsters\b/i,
    excludePattern: /\b(?:Mecha|Space)Godzilla\b/i,
    build: (state) => {
      const charge = Math.round(state.godzillaNuclearCharge ?? 0);
      const alive = state.godzillaAlive !== false;
      const ks = countBossKills(state, /godzilla(?!.*(?:mecha|space))|atomic breath|nuclear pulse|burning meltdown/i);
      const isBurning = charge >= 85;
      return {
        id: 'boss_godzilla',
        name: isBurning ? 'Burning Godzilla' : 'Godzilla',
        title: isBurning ? 'Critical Meltdown Titan' : 'King of the Monsters · Apex Kaiju',
        biomeId: getThemeId(state),
        accentHex: isBurning ? '#F97316' : '#38BDF8',
        iconKind: 'kaiju',
        status: !alive ? 'defeated' : charge >= 70 ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, state.godzillaLocation),
        threatLevel: isBurning ? 'EXTINCTION' : 'APEX TITAN',
        traits: [
          'Invulnerable to Tributes (Only Final Event Can Kill)',
          `Nuclear Charge: ${charge}%`,
          'Atomic Breath Sweep',
          'G-Cell Regeneration',
          isBurning ? 'Thermonuclear Pulse Active' : 'Territorial Alpha Roar',
        ],
        loreNote:
          'Ancient nuclear apex predator stalking ruined Tokyo. Invulnerable to tribute weapons — Godzilla can only fall during a catastrophic Final Event.',
      };
    },
  },
  {
    id: 'king_ghidorah',
    biomes: ['godzilla_tokyo'],
    pattern: /\b(?:King )?Ghidorah\b|\bMonster Zero\b/i,
    build: (state) => {
      const ks = countBossKills(state, /ghidorah|gravity beam|monster zero/i);
      const activeHere = state.activeGuestKaiju?.name && /ghidorah/i.test(state.activeGuestKaiju.name);
      return {
        id: 'boss_ghidorah',
        name: 'King Ghidorah',
        title: 'The Three-Headed Planet Killer',
        biomeId: getThemeId(state),
        accentHex: '#FACC15',
        iconKind: 'kaiju',
        status: activeHere ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: activeHere ? safeLocLabel(state, state.activeGuestKaiju?.location) : undefined,
        threatLevel: 'EXTINCTION',
        traits: ['Invulnerable to Tributes (Only Godzilla / Final Event)', 'Triple Gravity Beams', 'Category-6 Hurricane Wings', 'Alien Bio-Electric Storm'],
        loreNote: 'Extraterrestrial three-headed golden dragon whose hurricane wings tear apart entire Tokyo districts. Only Godzilla or a Final Event can slay it.',
      };
    },
  },
  {
    id: 'mothra',
    biomes: ['godzilla_tokyo'],
    pattern: /\bMothra\b/i,
    build: (state) => {
      const ks = countBossKills(state, /\bmothra\b/i);
      const activeHere = state.activeGuestKaiju?.name && /mothra/i.test(state.activeGuestKaiju.name);
      return {
        id: 'boss_mothra',
        name: 'Mothra',
        title: 'Queen of the Monsters · Guardian Titan',
        biomeId: getThemeId(state),
        accentHex: '#60A5FA',
        iconKind: 'kaiju',
        status: activeHere ? 'active' : 'dormant',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: activeHere ? safeLocLabel(state, state.activeGuestKaiju?.location) : undefined,
        threatLevel: 'GUARDIAN',
        traits: ['Invulnerable to Tributes (Only Godzilla / Final Event)', 'God Rays Bioluminescence', 'Protective Silk Scales', 'Sonic Wing Gust'],
        loreNote: 'Benevolent titan whose luminous pollen can shield survivors or turn the tide against rogue Kaiju. Cannot be killed by tributes.',
      };
    },
  },
  {
    id: 'mechagodzilla',
    biomes: ['godzilla_tokyo'],
    pattern: /\bMechaGodzilla\b/i,
    build: (state) => {
      const ks = countBossKills(state, /mechagodzilla|proton scream/i);
      const activeHere = state.activeGuestKaiju?.name && /mechagodzilla/i.test(state.activeGuestKaiju.name);
      return {
        id: 'boss_mechagodzilla',
        name: 'Mechagodzilla',
        title: 'Apex Cybernetic Titan',
        biomeId: getThemeId(state),
        accentHex: '#94A3B8',
        iconKind: 'kaiju',
        status: activeHere ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: activeHere ? safeLocLabel(state, state.activeGuestKaiju?.location) : undefined,
        threatLevel: 'OMEGA MECH',
        traits: ['Invulnerable to Tributes (Only Godzilla / Final Event)', 'Proton Scream Beam', 'Titanium Armor Plating', 'Missile Barrage'],
        loreNote: 'Human-engineered robotic anti-kaiju titan gone rogue across the neon skyline. Only Godzilla or a Final Event can destroy it.',
      };
    },
  },
  {
    id: 'rodan',
    biomes: ['godzilla_tokyo'],
    pattern: /\bRodan\b/i,
    build: (state) => {
      const ks = countBossKills(state, /\brodan\b/i);
      const activeHere = state.activeGuestKaiju?.name && /rodan/i.test(state.activeGuestKaiju.name);
      return {
        id: 'boss_rodan',
        name: 'Rodan',
        title: 'The Fire Demon · Volcanic Titan',
        biomeId: getThemeId(state),
        accentHex: '#FB923C',
        iconKind: 'kaiju',
        status: activeHere ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: activeHere ? safeLocLabel(state, state.activeGuestKaiju?.location) : undefined,
        threatLevel: 'APEX',
        traits: ['Invulnerable to Tributes (Only Godzilla / Final Event)', 'Supersonic Shockwave', 'Magma Wing Heat', 'Aerial Dive'],
        loreNote: 'Volcanic pteranodon titan whose flyovers flatten buildings and ignite city blocks. Only Godzilla or a Final Event can kill it.',
      };
    },
  },
  {
    id: 'destoroyah',
    biomes: ['godzilla_tokyo'],
    pattern: /\bDestoroyah\b/i,
    build: (state) => {
      const ks = countBossKills(state, /destoroyah|micro-oxygen/i);
      return {
        id: 'boss_destoroyah',
        name: 'Destoroyah',
        title: 'Living Oxygen Destroyer',
        biomeId: getThemeId(state),
        accentHex: '#EF4444',
        iconKind: 'kaiju',
        status: 'enraged',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'EXTINCTION',
        traits: ['Invulnerable to Tributes (Only Godzilla / Final Event)', 'Micro-Oxygen Beam', 'Laser Horn Katana', 'Aggregate Swarm'],
        loreNote: 'Demonic crustacean titan born from the original Oxygen Destroyer weapon. Only Godzilla or a Final Event can slay it.',
      };
    },
  },
  {
    id: 'spacegodzilla',
    biomes: ['godzilla_tokyo'],
    pattern: /\bSpaceGodzilla\b/i,
    build: (state) => {
      const ks = countBossKills(state, /spacegodzilla|corona beam/i);
      return {
        id: 'boss_spacegodzilla',
        name: 'SpaceGodzilla',
        title: 'Crystalline Cosmic Tyrant',
        biomeId: getThemeId(state),
        accentHex: '#A855F7',
        iconKind: 'kaiju',
        status: 'enraged',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'COSMIC',
        traits: ['Invulnerable to Tributes (Only Godzilla / Final Event)', 'Corona Beam', 'Crystal Fortress', 'Telekinetic Gravity Field'],
        loreNote: 'Cosmic clone mutated by black-hole radiation, seeding glowing power crystals across Tokyo. Only Godzilla or a Final Event can destroy it.',
      };
    },
  },
  {
    id: 'anguirus_gigan',
    biomes: ['godzilla_tokyo'],
    pattern: /\bAnguirus\b|\bGigan\b|\bKing Kong\b/i,
    build: (state, text) => {
      const matched =
        /\bAnguirus\b/i.test(text)
          ? { id: 'boss_anguirus', name: 'Anguirus', title: 'Spiked Carapace Kaiju', hex: '#D97706' }
          : /\bGigan\b/i.test(text)
          ? { id: 'boss_gigan', name: 'Gigan', title: 'Cybernetic Buzzsaw Kaiju', hex: '#10B981' }
          : { id: 'boss_kong', name: 'King Kong', title: 'Skull Island Alpha Titan', hex: '#A16207' };
      const ks = countBossKills(state, new RegExp(matched.name, 'i'));
      return {
        id: matched.id,
        name: matched.name,
        title: matched.title,
        biomeId: getThemeId(state),
        accentHex: matched.hex,
        iconKind: 'kaiju',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel:
          state.activeGuestKaiju?.name &&
          state.activeGuestKaiju.name.toLowerCase().includes(matched.name.toLowerCase())
            ? safeLocLabel(state, state.activeGuestKaiju.location)
            : undefined,
        threatLevel: 'TITAN',
        traits: ['Invulnerable to Tributes (Only Godzilla / Final Event)', 'Kaiju Brawl', 'Seismic Footsteps', 'Arena Disruption'],
        loreNote: `${matched.name} roams the devastated streets of Tokyo during the Kaiju convergence. Cannot be slain by tributes.`,
      };
    },
  },

  // ---- FREDDY'S AFTER-HOURS PIZZERIA (FNAF) ----
  {
    id: 'fnaf_golden_freddy',
    biomes: ['fnaf_pizzeria'],
    pattern: /\bGolden Freddy\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countFnafBotKills(state, 'goldenFreddy');
      const kills = Math.max(ks.kills, bs?.fnafAnimatronicKills?.goldenFreddy ?? 0);
      return {
        id: 'boss_fnaf_golden_freddy',
        name: 'Golden Freddy',
        title: 'Spectral Hallucination · IT’S ME',
        biomeId: getThemeId(state),
        accentHex: '#FACC15',
        iconKind: 'animatronic',
        status: 'enraged',
        kills,
        killedNames: ks.killedNames,
        threatLevel: 'PARANORMAL',
        traits: ['Bypasses Blast Doors', 'Sanity Crash', 'Instant Manifestation'],
        loreNote: 'Limp yellow springlock suit that teleports straight into the security room, ignoring locked doors.',
      };
    },
  },
  {
    id: 'fnaf_freddy',
    biomes: ['fnaf_pizzeria'],
    pattern: /\bFreddy(?: Fazbear)?\b/i,
    excludePattern: /\bGolden Freddy\b|\bFreddy'?s (?:After-Hours |Fazbear'?s )?Pizzeria\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countFnafBotKills(state, 'freddy');
      const kills = Math.max(ks.kills, bs?.fnafAnimatronicKills?.freddy ?? 0);
      return {
        id: 'boss_fnaf_freddy',
        name: 'Freddy Fazbear',
        title: 'Lead Stage Animatronic',
        biomeId: getThemeId(state),
        accentHex: '#B45309',
        iconKind: 'animatronic',
        status: bs?.fnafPowerOutage ? 'enraged' : 'active',
        kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.fnafAnimatronics?.freddy),
        threatLevel: bs?.fnafPowerOutage ? 'POWER OUTAGE' : 'HIGH',
        traits: ['Toreador March Ambush', '0% Power Outage Hunter', 'Heavy Endoskeleton'],
        loreNote: 'The star bear of the dining hall. When power hits 0%, his glowing eyes light up the dark.',
      };
    },
  },
  {
    id: 'fnaf_bonnie',
    biomes: ['fnaf_pizzeria'],
    pattern: /\bBonnie\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countFnafBotKills(state, 'bonnie');
      const kills = Math.max(ks.kills, bs?.fnafAnimatronicKills?.bonnie ?? 0);
      return {
        id: 'boss_fnaf_bonnie',
        name: 'Bonnie the Bunny',
        title: 'West Hall Stalker Animatronic',
        biomeId: getThemeId(state),
        accentHex: '#6366F1',
        iconKind: 'animatronic',
        status: 'active',
        kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.fnafAnimatronics?.bonnie),
        threatLevel: 'HIGH',
        traits: ['Rapid Room Hopping', 'Door Jammer', 'Relentless Patrol'],
        loreNote: 'The most aggressive early-night roamer, slipping silently down the West Hallway.',
      };
    },
  },
  {
    id: 'fnaf_chica',
    biomes: ['fnaf_pizzeria'],
    pattern: /\bChica\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countFnafBotKills(state, 'chica');
      const kills = Math.max(ks.kills, bs?.fnafAnimatronicKills?.chica ?? 0);
      return {
        id: 'boss_fnaf_chica',
        name: 'Chica the Chicken',
        title: 'Kitchen & East Hall Animatronic',
        biomeId: getThemeId(state),
        accentHex: '#EAB308',
        iconKind: 'animatronic',
        status: 'active',
        kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.fnafAnimatronics?.chica),
        threatLevel: 'HIGH',
        traits: ['Kitchen Clatter Ambush', 'Supply Denial', 'East Door Pressure'],
        loreNote: 'Rummages through the kitchen before lunging at scavenging tributes in the dark.',
      };
    },
  },
  {
    id: 'fnaf_foxy',
    biomes: ['fnaf_pizzeria'],
    pattern: /\bFoxy\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const aggro = bs?.fnafFoxyAggro ?? 0;
      const ks = countFnafBotKills(state, 'foxy');
      const kills = Math.max(ks.kills, bs?.fnafAnimatronicKills?.foxy ?? 0);
      return {
        id: 'boss_fnaf_foxy',
        name: 'Foxy the Pirate',
        title: 'Pirate Cove Sprinter',
        biomeId: getThemeId(state),
        accentHex: '#DC2626',
        iconKind: 'animatronic',
        status: aggro >= 2 ? 'enraged' : 'active',
        kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.fnafAnimatronics?.foxy),
        threatLevel: aggro >= 2 ? 'SPRINTING' : 'HIGH',
        traits: [`Pirate Cove Aggro: ${aggro}/3`, 'Hallway Blitz Charge', 'Steel Hook Slash'],
        loreNote: 'If left unwatched on the security cameras, Foxy bolts out of Pirate Cove at lethal speed.',
      };
    },
  },
  {
    id: 'fnaf_puppet',
    biomes: ['fnaf_pizzeria'],
    pattern: /\b(?:The )?Puppet\b|\bMarionette\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const wind = Math.round(bs?.fnafMusicBoxWind ?? 100);
      const ks = countFnafBotKills(state, 'puppet');
      const kills = Math.max(ks.kills, bs?.fnafAnimatronicKills?.puppet ?? 0);
      return {
        id: 'boss_fnaf_puppet',
        name: 'The Puppet',
        title: 'Prize Corner Marionette',
        biomeId: getThemeId(state),
        accentHex: '#A855F7',
        iconKind: 'animatronic',
        status: bs?.fnafPuppetAwake ? 'enraged' : 'dormant',
        kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.fnafAnimatronics?.puppet),
        threatLevel: bs?.fnafPuppetAwake ? 'UNLEASHED' : 'SEALED',
        traits: [`Music Box Wind: ${wind}%`, 'Ignores Freddy Mask', 'Silent Glide'],
        loreNote: 'Remains sealed inside the Prize Corner box only so long as the lullaby keeps playing.',
      };
    },
  },
  {
    id: 'fnaf_springtrap',
    biomes: ['fnaf_pizzeria'],
    pattern: /\bSpringtrap\b/i,
    build: (state) => {
      const ks = countBossKills(state, /springtrap/i);
      return {
        id: 'boss_fnaf_springtrap',
        name: 'Springtrap',
        title: 'Sealed Safe-Room Killer',
        biomeId: getThemeId(state),
        accentHex: '#65A30D',
        iconKind: 'animatronic',
        status: 'enraged',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'APEX HORROR',
        traits: ['Vent Stalker', 'Springlock Brutality', 'Relentless Hunter'],
        loreNote: 'Decayed springlock suit lurking behind the false backroom wall—always comes back.',
      };
    },
  },

  // ---- SHREK'S SWAMP ----
  {
    id: 'shrek',
    biomes: ['shreks_swamp'],
    pattern: /\bShrek\b/i,
    excludePattern: /\bShrek'?s Swamp\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const rage = Math.round(bs?.shrekOgreRage ?? 0);
      const ks = countBossKills(state, /\bshrek\b|ogre slam|swamp eviction/i);
      return {
        id: 'boss_shrek',
        name: 'Shrek',
        title: 'Territorial Ogre of the Swamp',
        biomeId: getThemeId(state),
        accentHex: '#65A30D',
        iconKind: 'ogre',
        status: rage >= 70 ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.shrekLocation),
        threatLevel: rage >= 70 ? 'GET OUT OF MY SWAMP!' : 'BOSS OGRE',
        traits: [`Ogre Rage: ${rage}%`, 'Multi-Layered Strength', 'Deafening Ogre Roar'],
        loreNote: 'Just wants peace and quiet in his swamp—until tributes trespass on his mud bath.',
      };
    },
  },
  {
    id: 'giant_homeowner',
    biomes: ['giant_house'],
    pattern: /\bGiant Homeowner\b|\bThe Giant\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const sleeping = Boolean(bs?.giantSleeping);
      const ks = countBossKills(state, /giant homeowner|giant’s thunderous footstep|giant's thunderous footstep/i);
      return {
        id: 'boss_giant_homeowner',
        name: 'The Giant Homeowner',
        title: sleeping ? 'Colossal Resident (Asleep Upstairs)' : 'Colossal Suburban Resident',
        biomeId: getThemeId(state),
        accentHex: sleeping ? '#94A3B8' : '#F59E0B',
        iconKind: 'ogre',
        status: sleeping ? 'dormant' : 'active',
        kills: Math.max(ks.kills, bs?.giantKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.giantLocation),
        threatLevel: sleeping ? 'ASLEEP' : 'COLOSSAL HAZARD',
        traits: [
          sleeping ? 'Sleeping Through the Night' : 'Daytime Kitchen & Dining Routine',
          'Thunderous Floorboard Steps',
          'Drawn to Crumb Trails & Loud Noise',
        ],
        loreNote: 'Oblivious to the inch-tall war raging across their kitchen—yet a single casual footstep or palm drop is catastrophic.',
      };
    },
  },
  {
    id: 'giant_housecat',
    biomes: ['giant_house'],
    pattern: /\b(?:Titanic Tabby |Prowling )?Housecat\b|\bTabby Cat\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const distracted = (bs?.giantCatDistractedPhases ?? 0) > 0;
      const ks = countBossKills(state, /housecat|tabby cat/i);
      return {
        id: 'boss_giant_housecat',
        name: 'Titanic Tabby Housecat',
        title: 'Apex Household Predator',
        biomeId: getThemeId(state),
        accentHex: distracted ? '#38BDF8' : '#EA580C',
        iconKind: 'mutt',
        status: distracted ? 'dormant' : 'active',
        kills: Math.max(ks.kills, bs?.giantCatKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.giantCatLocation),
        threatLevel: distracted ? 'DISTRACTED BY LURE' : 'APEX HUNTER',
        traits: [
          'Active Day & Night',
          'Razor-Claw Pounce',
          'Distractible by Catnip, Yarn & Laser Pointers',
        ],
        loreNote: 'Gleaming yellow eyes the size of headlights stalk every moving tribute across carpets and countertops alike.',
      };
    },
  },
  {
    id: 'giant_roomba',
    biomes: ['giant_house'],
    pattern: /\bRobotic Vacuum\b|\bRoomba\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const active = bs?.giantRoombaActive !== false;
      const ks = countBossKills(state, /robotic vacuum|roomba/i);
      return {
        id: 'boss_giant_roomba',
        name: 'Robotic Vacuum (Roomba)',
        title: 'Autonomous Shag-Carpet Sweeper',
        biomeId: getThemeId(state),
        accentHex: active ? '#EF4444' : '#64748B',
        iconKind: 'animatronic',
        status: active ? 'active' : 'dormant',
        kills: Math.max(ks.kills, bs?.giantRoombaKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.giantRoombaLocation),
        threatLevel: active ? 'SWEEPING FLOOR' : 'DOCKED',
        traits: [
          'Spinning Side-Brush Sweep',
          'Vacuums Crumb Trails & Loose Ground Loot',
          'Patrols Shag-Carpet Living Room',
        ],
        loreNote: 'A relentless waist-high autonomous disk that forces floor-bound tributes up furniture legs or into its roaring intake.',
      };
    },
  },
  {
    id: 'mirror_double',
    biomes: ['mirror_citadel'],
    pattern: /\bMirror-Double\b|\bMirror Doppelgänger\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = bs?.mirrorDoubleAlive !== false;
      const ks = countBossKills(state, /mirror-double|mirror doppelgänger|mirror reflection/i);
      const mimic = bs?.mirrorDoubleMimicName ? `Mimicking ${bs.mirrorDoubleMimicName}` : 'Silver-Eyed Reflection';
      return {
        id: 'boss_mirror_double',
        name: 'Mirror-Double Doppelgänger',
        title: mimic,
        biomeId: getThemeId(state),
        accentHex: '#A855F7',
        iconKind: 'villain',
        status: alive ? 'active' : 'defeated',
        kills: Math.max(ks.kills, bs?.mirrorDoubleKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.mirrorDoubleLocation),
        threatLevel: alive ? `HP ${bs?.mirrorDoubleHp ?? 3}/3 · REFLECTION ASSASSIN` : 'SHATTERED',
        traits: [
          'Mimics Tribute Faces & Combat Style',
          'Steps Through Wall Mirrors',
          'Weak to Prismatic Sight-Compass',
        ],
        loreNote: 'A silver-eyed reflection peeled loose from the infinite colonnade, hunting with twin prism blades.',
      };
    },
  },
  {
    id: 'fae_wild_hunt',
    biomes: ['elven_forest'],
    pattern: /\bUnseelie Wild Hunt\b|\bWild Hunt\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const hp = bs?.faeWildHuntHp ?? 3;
      const ks = countBossKills(state, /unseelie wild hunt|wild hunt/i);
      return {
        id: 'boss_fae_wild_hunt',
        name: 'The Unseelie Wild Hunt',
        title: 'Nocturnal Fae Cavalry & Hounds',
        biomeId: getThemeId(state),
        accentHex: '#C084FC',
        iconKind: 'mutt',
        status: hp <= 0 ? 'defeated' : bs?.faeWildHuntActive ? 'active' : 'dormant',
        kills: Math.max(ks.kills, bs?.faeWildHuntKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.faeWildHuntLocation),
        threatLevel: hp <= 0 ? 'BANISHED' : bs?.faeWildHuntActive ? `HP ${hp}/3 · RIDING` : 'DORMANT UNTIL DUSK',
        traits: [
          'Rides Under Starlight & Night',
          'Ignores Woodland Camouflage',
          'Vulnerable to Cold-Iron Blades & Wards',
        ],
        loreNote: 'Horned shadow-court riders and silver-fanged hounds sweeping through the mallorn glades after dusk.',
      };
    },
  },
  {
    id: 'cordyceps_husk',
    biomes: ['mushroom_forest'],
    pattern: /\bCordyceps Spore-Husk\b|\bSpore-Husk\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = Boolean(bs?.mushroomHuskAlive);
      const ks = countBossKills(state, /cordyceps spore-husk|cordyceps fungal/i);
      return {
        id: 'boss_cordyceps_husk',
        name: 'Cordyceps Spore-Husk',
        title: `Parasitic Fungal Shambler (${bs?.mushroomHuskCount ?? 1} Active)`,
        biomeId: getThemeId(state),
        accentHex: '#EC4899',
        iconKind: 'flood',
        status: alive ? 'active' : 'defeated',
        kills: Math.max(ks.kills, bs?.mushroomHuskKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.mushroomHuskLocation),
        threatLevel: alive ? `HP ${bs?.mushroomHuskHp ?? 3}/3 · SPORE VECTOR` : 'CLEARED',
        traits: [
          'Spreads Contagious Spore Exposure',
          'Assimilates Stage-3 Victims into New Husks',
          'Tracked Early by Wood-Wide Tremor Sense',
        ],
        loreNote: 'A glowing, spore-crowned host driven solely by the underground mycelium network.',
      };
    },
  },
  {
    id: 'grimm_big_bad_wolf',
    biomes: ['grimm_fairytale'],
    pattern: /\bBig Bad Wolf\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = bs?.grimmWolfAlive !== false;
      const ks = countBossKills(state, /big bad wolf/i);
      return {
        id: 'boss_big_bad_wolf',
        name: 'The Big Bad Wolf',
        title: 'Black-Forest Folklore Apex',
        biomeId: getThemeId(state),
        accentHex: '#DC2626',
        iconKind: 'mutt',
        status: alive ? 'active' : 'defeated',
        kills: Math.max(ks.kills, bs?.grimmWolfKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.grimmWolfLocation),
        threatLevel: alive ? `HP ${bs?.grimmWolfHp ?? 3}/3 · FOLKLORE PREDATOR` : 'SLAIN',
        traits: [
          'Stalks Pine Woods & Clearing',
          'Deadlier After Dusk',
          'Vulnerable to Huntsman Silver Weapons',
        ],
        loreNote: 'A towering black-furred wolf straight out of the darkest Grimm folktales.',
      };
    },
  },
  {
    id: 'grimm_gingerbread_witch',
    biomes: ['grimm_fairytale'],
    pattern: /\bGingerbread Witch\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = bs?.grimmWitchAlive !== false;
      const ks = countBossKills(state, /gingerbread witch/i);
      return {
        id: 'boss_gingerbread_witch',
        name: 'The Gingerbread Witch',
        title: 'Mistress of Hearth & Hex',
        biomeId: getThemeId(state),
        accentHex: '#10B981',
        iconKind: 'villain',
        status: alive ? 'active' : 'defeated',
        kills: Math.max(ks.kills, bs?.grimmWitchKills ?? 0),
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.grimmWitchLocation),
        threatLevel: alive ? `HP ${bs?.grimmWitchHp ?? 3}/3 · HEX CASTER` : 'VANQUISHED',
        traits: [
          'Casts Frog Curses & Hearth-Fire Hexes',
          'Guards the Gingerbread Clearing',
          'Can Be Outsmarted by High-INT Tributes',
        ],
        loreNote: 'Lures starving travelers to her frosted cottage with sweet aromas and scorching iron ovens.',
      };
    },
  },
  {
    id: 'grimm_rumpelstiltskin',
    biomes: ['grimm_fairytale'],
    pattern: /\bRumpelstiltskin\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      return {
        id: 'boss_rumpelstiltskin',
        name: 'Rumpelstiltskin',
        title: `Golden-Bargain Trickster (${bs?.grimmRumpelDeals ?? 0} Deals)`,
        biomeId: getThemeId(state),
        accentHex: '#F59E0B',
        iconKind: 'villain',
        status: 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.grimmRumpelLocation),
        threatLevel: 'DARK DEALMAKER',
        traits: [
          'Offers Instant Healing & Elite Armor',
          'Binds Clients with Sanity-Draining Debt',
          'Roams Seeking Desperate Tributes',
        ],
        loreNote: 'Spins straw into enchanted gold—for a price no sensible traveler ought to sign.',
      };
    },
  },
  {
    id: 'shrek_dragon',
    biomes: ['shreks_swamp'],
    pattern: /\b(?:Castle |Keep )?Dragon\b/i,
    excludePattern: /\bDronkey\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const calmed = (bs?.shrekDragonCalmedPhases ?? 0) > 0;
      const ks = countBossKills(state, /castle dragon|dragonfire|keep dragon|\bdragon\b/i);
      return {
        id: 'boss_shrek_dragon',
        name: 'Dragon',
        title: 'Guardian of the Dragon’s Keep',
        biomeId: getThemeId(state),
        accentHex: '#EC4899',
        iconKind: 'dragon',
        status: calmed ? 'dormant' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: calmed ? 'CHARMED' : 'APEX BOSS',
        traits: ['Incinerating Firebreath', 'Tower Sentinel', 'Soft Spot for Donkey'],
        loreNote: 'Massive ruby-scaled dragon guarding the lava-moat keep—fierce unless charmed by Donkey.',
      };
    },
  },
  {
    id: 'shrek_villains',
    biomes: ['shreks_swamp'],
    pattern: /\b(?:Lord )?Farquaad\b|\bFairy Godmother\b|\bRumpelstiltskin\b/i,
    build: (state, text) => {
      const isFarquaad = /farquaad/i.test(text);
      const isFgm = /fairy godmother/i.test(text);
      const name = isFarquaad
        ? 'Lord Farquaad'
        : isFgm
        ? 'Fairy Godmother'
        : 'Rumpelstiltskin';
      const ks = countBossKills(state, new RegExp(name.split(' ').pop()!, 'i'));
      return {
        id: `boss_${name.toLowerCase().replace(/\s+/g, '_')}`,
        name,
        title: isFarquaad
          ? 'Tyrant of Duloc'
          : isFgm
          ? 'Potion-Factory Schemer'
          : 'Magical Contract Trickster',
        biomeId: getThemeId(state),
        accentHex: isFarquaad ? '#DC2626' : isFgm ? '#EC4899' : '#A855F7',
        iconKind: 'villain',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'VILLAIN',
        traits: isFarquaad
          ? ['Duloc Bounty Hunts', 'Royal Knights', 'Compensating Spire']
          : isFgm
          ? ['Happily Ever After Potions', 'Wand Hexes', 'Frog Transformation']
          : ['Binding Magical Contracts', 'Day-Stealing Hex', 'Pied Piper Squad'],
        loreNote: isFarquaad
          ? 'Issues bounties on tributes and sends armored Duloc knights after trespassers.'
          : isFgm
          ? 'Controls the Far Far Away potion factory and enforces ruthless fairy-tale endings.'
          : 'Offers irresistible magical bargains with fine print that can doom any signer.',
      };
    },
  },

  // ---- WILLY WONKA'S CHOCOLATE FACTORY ----
  {
    id: 'willy_wonka',
    biomes: ['willy_wonka_factory'],
    pattern: /\bWilly Wonka\b/i,
    excludePattern: /\bWilly Wonka['’]s (?:Chocolate Factory|warning|Heir Favor|factory)\b|\bword to Willy Wonka\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const gobs = bs?.wonkaGobstoppersIssued ?? 0;
      const ks = countBossKills(state, /willy wonka|steam reprisal|wonka/i);
      return {
        id: 'boss_willy_wonka',
        name: 'Willy Wonka',
        title: 'Eccentric Chocolatier & Gamemaker',
        biomeId: getThemeId(state),
        accentHex: '#F5C542',
        iconKind: 'villain',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.wonkaLocation),
        threatLevel: 'GAMEMAKER BOSS',
        traits: [`Gobstoppers Issued: ${gobs}`, 'Hidden Heir Favor Judge', 'Great Glass Elevator'],
        loreNote: 'Prowls the factory in velvet plum and top hat, testing tributes for character, restraint, and worthiness to inherit the factory.',
      };
    },
  },
  {
    id: 'oompa_loompa_choir',
    biomes: ['willy_wonka_factory'],
    pattern: /\bOompa-?Loompa(?:s| Choir| Cleanup Crew)?\b/i,
    excludePattern: /\boompa-?loompa (?:loompaland )?overalls\b|\boompa-?loompa echo-chime\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const verdicts = bs?.wonkaOompaVerdictCount ?? 0;
      const ks = countBossKills(state, /oompa-?loompa|juicing room|fudge room|blueberry|exhaust fan/i);
      return {
        id: 'boss_oompa_loompa_choir',
        name: 'Oompa-Loompa Choir',
        title: 'Moralizing Factory Cleanup Crew',
        biomeId: getThemeId(state),
        accentHex: '#FB923C',
        iconKind: 'villain',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'CHORUS ENFORCERS',
        traits: [`Verdicts Sung: ${verdicts}`, 'Candy Confiscation', 'Juicing Room Escort'],
        loreNote: 'Synchronized Loompaland workers who deliver rhyming moral verdicts over fallen rule-breakers and confiscate hoarded candy.',
      };
    },
  },
  {
    id: 'nut_sorting_squirrels',
    biomes: ['willy_wonka_factory'],
    pattern: /\b100 Nut-Sorting Squirrels\b|\bNut-Sorting Squirrels\b/i,
    build: (state) => {
      const ks = countBossKills(state, /bad nut|nut-sorting squirrels|garbage chute/i);
      return {
        id: 'boss_nut_sorting_squirrels',
        name: '100 Nut-Sorting Squirrels',
        title: 'Nut Room Quality-Control Swarm',
        biomeId: getThemeId(state),
        accentHex: '#D97706',
        iconKind: 'mutt',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, 'field'),
        threatLevel: 'SWARM HAZARD',
        traits: ['Bad-Nut Forehead Tap', 'Incinerator Chute Drop', '100-Strong Pack'],
        loreNote: 'Disciplined legion of nut-inspectors that instantaneously judge greedy trespassers as "Bad Nuts" and heave them down the chute.',
      };
    },
  },
  {
    id: 'ss_wonkatania_tunnel',
    biomes: ['willy_wonka_factory'],
    pattern: /\bS\.S\. Wonkatania\b|\bPsychedelic Tunnel\b/i,
    excludePattern: /\bWonkatania dock\b|\bWonkatania canal\b/i,
    build: (state) => {
      const ks = countBossKills(state, /wonkatania|chocolate river|psychedelic tunnel/i);
      return {
        id: 'boss_ss_wonkatania',
        name: 'S.S. Wonkatania Tunnel',
        title: 'Psychedelic River Nightmare',
        biomeId: getThemeId(state),
        accentHex: '#C084FC',
        iconKind: 'villain',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, 'lake'),
        threatLevel: 'SANITY HAZARD',
        traits: ['+2 Insanity Strobes', 'Unstoppable River Speed', 'Hallucination Visions'],
        loreNote: 'Flashing neon rapids hurtling through pitch-black factory caverns where there is no earthly way of knowing which direction we are going.',
      };
    },
  },
  {
    id: 'arthur_slugworth',
    biomes: ['willy_wonka_factory'],
    pattern: /\bArthur Slugworth\b|\bSlugworth\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /slugworth/i);
      return {
        id: 'boss_arthur_slugworth',
        name: 'Arthur Slugworth',
        title: 'Shadowy Gobstopper Tempter',
        biomeId: getThemeId(state),
        accentHex: '#94A3B8',
        iconKind: 'villain',
        status: bs?.wonkaSlugworthActive ? 'active' : 'dormant',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'SECRET TEST',
        traits: ['Illicit Gear Bribe', 'Everlasting Gobstopper Test', 'Wonka’s Secret Agent'],
        loreNote: 'Lurks in shadowed corridors tempting Gobstopper bearers with elite gear—secretly testing who is worthy of the Chocolate Factory.',
      };
    },
  },

  // ---- THE SHIFTING LABYRINTH ----
  {
    id: 'labyrinth_minotaur',
    biomes: ['labyrinth_maze'],
    pattern: /\bThe Minotaur\b|\bMinotaur\b|\bBull of Knossos\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /\bminotaur\b|bull of knossos/i);
      const kills = Math.max(ks.kills, bs?.labyrinthMinotaurKills ?? 0);
      const killedNames =
        bs?.labyrinthMinotaurKilledNames && bs.labyrinthMinotaurKilledNames.length > 0
          ? bs.labyrinthMinotaurKilledNames
          : ks.killedNames;
      const alive = bs?.labyrinthMinotaurAlive !== false;
      const enraged = Boolean(bs?.labyrinthMinotaurEnraged);
      const ring = bs?.labyrinthMinotaurRing ?? 3;
      const hp = bs?.labyrinthMinotaurHp ?? (alive ? 150 : 0);
      return {
        id: 'boss_labyrinth_minotaur',
        name: 'The Minotaur',
        title: 'Bull of Knossos · Apex Labyrinth Stalker',
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#F97316',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp: 150,
        kills,
        killedNames,
        locationLabel: getLabyrinthRingLabel(ring),
        threatLevel: enraged ? 'ENRAGED APEX BOSS' : 'APEX LABYRINTH BOSS',
        traits: [
          'Scent-Tracks Wounded Tributes',
          'Corridor Charge & Goring',
          'Drops Twin-Headed Labrys (Tier 4)',
          ...(bs?.labyrinthMinotaurSlayerName ? [`Slain by ${bs.labyrinthMinotaurSlayerName}`] : []),
        ],
        loreNote:
          'Half-man, half-bull guardian of King Minos’s shifting corridors. Hunts injured tributes across Rings 1–4 and guards the Inner Sanctum.',
      };
    },
  },

  // ---- NORTH POLE: KRAMPUS ----
  {
    id: 'north_pole_krampus',
    biomes: ['north_pole'],
    pattern: /\bKrampus\b|\bBells-of-Dread Krampus\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /\bkrampus\b/i);
      const kills = Math.max(ks.kills, bs?.krampusKills ?? 0);
      const killedNames =
        bs?.krampusKilledNames && bs.krampusKilledNames.length > 0
          ? bs.krampusKilledNames
          : ks.killedNames;
      const alive = bs?.krampusAlive !== false;
      const enraged = Boolean(bs?.krampusEnraged);
      const hp = bs?.krampusHp ?? (alive ? 110 : 0);
      return {
        id: 'boss_north_pole_krampus',
        name: enraged ? 'Enraged Krampus' : 'Krampus',
        title: 'Chains of the Naughty List · Polar Boss',
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#DC2626',
        iconKind: 'villain',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp: 110,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.krampusLocation),
        threatLevel: enraged ? 'ENRAGED HOLIDAY BOSS' : 'NAUGHTY-LIST STALKER',
        traits: [
          'Tracks Naughty List & Cursed Coal',
          'Birch-Iron Chain Lash & Ambush',
          'Drops Krampus’s Birch-Iron Flail (Tier 4)',
          ...(bs?.krampusSlayerName ? [`Slain by ${bs.krampusSlayerName}`] : []),
        ],
        loreNote:
          'Horned winter punisher who prowls the polar snowdrifts hunting Naughty-List killers and Cursed Coal bearers. Can be driven off by allies or slain for his Tier 4 Birch-Iron Flail.',
      };
    },
  },

  // ---- CURSED HARVEST FAIRGROUND: HOLLOW-CROWN PUMPKIN KING ----
  {
    id: 'fairground_pumpkin_king',
    biomes: ['cursed_fairground'],
    pattern: /\bPumpkin King\b|\bHollow-Crown Pumpkin King\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /pumpkin king|hollow-crown/i);
      const kills = Math.max(ks.kills, bs?.pumpkinKingKills ?? 0);
      const killedNames =
        bs?.pumpkinKingKilledNames && bs.pumpkinKingKilledNames.length > 0
          ? bs.pumpkinKingKilledNames
          : ks.killedNames;
      const alive = bs?.pumpkinKingAlive !== false;
      const enraged = Boolean(bs?.pumpkinKingEnraged);
      const hp = bs?.pumpkinKingHp ?? (alive ? 105 : 0);
      return {
        id: 'boss_fairground_pumpkin_king',
        name: enraged ? 'Blazing Pumpkin King' : 'Hollow-Crown Pumpkin King',
        title: 'Nocturnal Harvest Reaper · Fairground Boss',
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#F97316',
        iconKind: 'villain',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp: 105,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.pumpkinKingLocation),
        threatLevel: enraged ? 'ENRAGED HARVEST BOSS' : 'NOCTURNAL MIDWAY BOSS',
        traits: [
          'Hunts Haunted Corn Maze & Pumpkin Patch at Night',
          'Recoils from Warding Jack-o-Lanterns',
          'Drops Rusted Harvest Scythe & +4 Tickets',
          ...(bs?.pumpkinKingSlayerName ? [`Slain by ${bs.pumpkinKingSlayerName}`] : []),
        ],
        loreNote:
          'Blazing gourd-crowned terror wielding a flaming harvest scythe through the October fog. Unwarded wanderers are prime prey—yet courageous fighters can topple him for elite loot.',
      };
    },
  },

  // ---- EMERALD LEPRECHAUN ISLES: GOLD-CRAZED DULLAHAN ----
  {
    id: 'leprechaun_dullahan',
    biomes: ['leprechaun_isles'],
    pattern: /\bDullahan\b|\bGold-Crazed Dullahan\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /\bdullahan\b/i);
      const kills = Math.max(ks.kills, bs?.dullahanKills ?? 0);
      const killedNames =
        bs?.dullahanKilledNames && bs.dullahanKilledNames.length > 0
          ? bs.dullahanKilledNames
          : ks.killedNames;
      const alive = bs?.dullahanAlive !== false;
      const enraged = Boolean(bs?.dullahanEnraged);
      const rosterN = Object.keys(state.tributes).length;
      const maxHp = rosterN >= 32 ? 170 : rosterN >= 18 ? 135 : 100;
      const hp = bs?.dullahanHp ?? (alive ? maxHp : 0);
      return {
        id: 'boss_leprechaun_dullahan',
        name: enraged ? 'Wrathful Dullahan' : 'Gold-Crazed Dullahan',
        title: 'Headless Celtic Rider · Isles Boss',
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#10B981',
        iconKind: 'villain',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.dullahanLocation),
        threatLevel: enraged ? 'ENRAGED CELTIC BOSS' : 'HEADLESS GOLD HUNTER',
        traits: [
          'Hunts Gold Fever, Wish Bearers & Cursed Luck',
          'Rides Through Night, Rain & Coastal Fog',
          'Drops Dullahan’s Shadow Spine-Whip (Tier 4)',
          ...(bs?.dullahanSlayerName ? [`Slain by ${bs.dullahanSlayerName}`] : []),
        ],
        loreNote:
          'Headless shadow-armored rider cracking a crackling spine-whip through the emerald mists. Relentlessly pursues tributes who hoard Pot of Gold loot or Leprechaun Wishes.',
      };
    },
  },

  // ---- EMERALD LEPRECHAUN ISLES: EMERALD LEPRECHAUN TRICKSTER ----
  {
    id: 'leprechaun_trickster',
    biomes: ['leprechaun_isles'],
    pattern: /\bEmerald Leprechaun\b|\bLeprechaun\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const caught = bs?.leprechaunCaughtCount ?? 0;
      return {
        id: 'boss_leprechaun_trickster',
        name: 'Emerald Leprechaun',
        title: 'Fae Trickster of the Rainbow Vault',
        biomeId: getThemeId(state),
        accentHex: '#FACC15',
        iconKind: 'agent',
        status: 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.leprechaunLocation),
        threatLevel: 'TRICKSTER ENTITY',
        traits: [
          'Grants 1–2 Trickster Wishes When Caught',
          'Wishes Cheat Death at a Trickster Price',
          'Curses Clumsy Chasers with Cursed Luck',
          `Caught ${caught} Time${caught === 1 ? '' : 's'} This Match`,
        ],
        loreNote:
          'Slippery emerald-coated fae cobbler darting between rainbow arches. Catching him yields 1–2 fate-twisting Wishes, while fumbling invites Cursed Leprechaun Luck.',
      };
    },
  },

  // ---- SPRINGTIME CANDY & EGG WONDERLAND: ARMORED MARCH HARE ----
  {
    id: 'easter_march_hare',
    biomes: ['candy_wonderland'],
    pattern: /\bMarch Hare\b|\bArmored March Hare\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /march hare/i);
      const kills = Math.max(ks.kills, bs?.marchHareKills ?? 0);
      const killedNames =
        bs?.marchHareKilledNames && bs.marchHareKilledNames.length > 0
          ? bs.marchHareKilledNames
          : ks.killedNames;
      const alive = bs?.marchHareAlive !== false;
      const enraged = Boolean(bs?.marchHareEnraged);
      const rosterN = Object.keys(state.tributes).length;
      const maxHp = rosterN >= 32 ? 165 : rosterN >= 18 ? 130 : 95;
      const hp = bs?.marchHareHp ?? (alive ? maxHp : 0);
      return {
        id: 'boss_easter_march_hare',
        name: enraged ? 'Frenzied March Hare' : 'Armored March Hare',
        title: 'Guardian of the Golden Egg · Easter Boss',
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#EC4899',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.marchHareLocation),
        threatLevel: enraged ? 'ENRAGED EASTER BOSS' : 'GOLDEN-EGG GUARDIAN',
        traits: [
          'Patrols Giant Woven Basket & Painted Egg Meadow',
          'Relentlessly Hunts Golden Egg Thieves',
          'Drops March Hare’s Pastel Spring-Shears (Tier 4)',
          ...(bs?.marchHareSlayerName ? [`Slain by ${bs.marchHareSlayerName}`] : []),
        ],
        loreNote:
          'Six-foot enameled war-hare wielding jagged pastel spring-shears. Anyone who cracks open a Golden Egg draws his immediate wrath across the meadow.',
      };
    },
  },

  // ---- SUGAR-SPIRE CANDYLAND KINGDOM: LORD LICORICE ----
  {
    id: 'candyland_lord_licorice',
    biomes: ['candyland'],
    pattern: /\bLord Licorice\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /lord licorice/i);
      const kills = Math.max(ks.kills, bs?.lordLicoriceKills ?? 0);
      const killedNames =
        bs?.lordLicoriceKilledNames && bs.lordLicoriceKilledNames.length > 0
          ? bs.lordLicoriceKilledNames
          : ks.killedNames;
      const alive = bs?.lordLicoriceAlive !== false;
      const enraged = Boolean(bs?.lordLicoriceEnraged);
      const rosterN = Object.keys(state.tributes).length;
      const maxHp = rosterN >= 32 ? 165 : rosterN >= 18 ? 130 : 95;
      const hp = bs?.lordLicoriceHp ?? (alive ? maxHp : 0);
      return {
        id: 'boss_candyland_lord_licorice',
        name: enraged ? 'Wrathful Lord Licorice' : 'Lord Licorice',
        title: 'Master of the Black-Bramble Snares · Candyland Boss',
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#A855F7',
        iconKind: 'villain',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.lordLicoriceLocation),
        threatLevel: enraged ? 'ENRAGED STORYBOOK BOSS' : 'SWAMP & FOREST VILLAIN',
        traits: [
          'Stalks Peppermint Forest & Sticky Molasses Swamp',
          'Hunts Molasses-Trapped Tributes & Crown Bearers',
          'Drops Shadow-Bramble Greatsword (Tier 4)',
          ...(bs?.lordLicoriceSlayerName ? [`Slain by ${bs.lordLicoriceSlayerName}`] : []),
        ],
        loreNote:
          'Scheming lord of thorny black-licorice snares who stalks stranded wanderers in the Molasses Swamp and covets King Kandy’s Crown.',
      };
    },
  },

  // ---- SUGAR-SPIRE CANDYLAND KINGDOM: QUEEN FROSTINE ----
  {
    id: 'candyland_queen_frostine',
    biomes: ['candyland'],
    pattern: /\bQueen Frostine\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      return {
        id: 'boss_candyland_queen_frostine',
        name: 'Queen Frostine',
        title: 'Sovereign of the Ice-Cream Sea · Gumdrop Mountain',
        biomeId: getThemeId(state),
        accentHex: '#38BDF8',
        iconKind: 'agent',
        status: bs?.queenFrostineActive ? 'active' : 'dormant',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, 'field'),
        threatLevel: 'STORYBOOK SOVEREIGN',
        traits: [
          'Appears Over Gumdrop Mountain Pass',
          'Bestows Mint-Chill Recovery (+1.0 Combat & Hydration)',
          'Can Trigger Subzero Sherbet Flash-Frost (−1.0 Combat)',
        ],
        loreNote:
          'Mercurial queen gliding down rainbow stairs from the Ice-Cream Sea—blessing fortunate climbers with cool sherbet vitality or freezing brawlers in their tracks.',
      };
    },
  },

  // ---- WONDERLAND: THE JABBERWOCK (BOSS) ----
  {
    id: 'wonderland_jabberwock',
    biomes: ['wonderland'],
    pattern: /\bJabberwock\b|\bThe Jabberwock\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /jabberwock/i);
      const kills = Math.max(ks.kills, bs?.jabberwockKills ?? 0);
      const killedNames =
        bs?.jabberwockKilledNames && bs.jabberwockKilledNames.length > 0
          ? bs.jabberwockKilledNames
          : ks.killedNames;
      const alive = bs?.jabberwockAlive !== false;
      const enraged = Boolean(bs?.jabberwockEnraged);
      const rosterN = Object.keys(state.tributes).length;
      const maxHp = rosterN >= 32 ? 235 : rosterN >= 18 ? 180 : 135;
      const hp = bs?.jabberwockHp ?? (alive ? maxHp : 0);
      return {
        id: 'boss_wonderland_jabberwock',
        name: enraged ? 'Enraged Jabberwock' : 'The Jabberwock',
        title: 'Flaming-Eyed Terror of the Tulgey Wood · Wonderland Boss',
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#EC4899',
        iconKind: 'dragon',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.jabberwockLocation),
        threatLevel: enraged ? 'ENRAGED WONDERLAND BOSS' : 'APEX TULGEY DRAGON',
        traits: [
          'Prowls Tulgey Wood & Hunts Giant / Bounty Targets',
          'Takes Massive Snicker-Snack Bonus Damage from the Vorpal Blade',
          'Slaying Grants Legendary Fame (and Vorpal Blade if Unclaimed)',
          ...(bs?.jabberwockSlayerName ? [`Slain by ${bs.jabberwockSlayerName}`] : []),
        ],
        loreNote:
          'With eyes of flame and jaws that bite, the Jabberwock comes whiffling through the Tulgey Wood—only the mythic Vorpal Blade truly makes it fear going snicker-snack.',
      };
    },
  },

  // ---- WONDERLAND: CHESHIRE CAT ----
  {
    id: 'wonderland_cheshire_cat',
    biomes: ['wonderland'],
    pattern: /\bCheshire Cat\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const solved = bs?.cheshireRiddlesSolved ?? 0;
      return {
        id: 'boss_wonderland_cheshire_cat',
        name: 'Cheshire Cat',
        title: 'Floating Grin of the Tulgey Wood',
        biomeId: getThemeId(state),
        accentHex: '#A855F7',
        iconKind: 'agent',
        status: 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.cheshireLocation),
        threatLevel: 'RIDDLE TRICKSTER',
        traits: [
          'Poses Surreal Riddles (INT + CHA Check)',
          'Grants Cheshire Vanish (+1.1 Combat + Fatal Fade Save)',
          'Failing Inflicts Grin-Daze or Sideways Misdirection',
          `${solved} Riddle${solved === 1 ? '' : 's'} Solved This Match`,
        ],
        loreNote:
          'A neon-striped feline who vanishes down to his grin—rewarding sharp minds with ghostly invisibility while leading the gullible down sideways paths.',
      };
    },
  },

  // ---- WONDERLAND: MAD HATTER ----
  {
    id: 'wonderland_mad_hatter',
    biomes: ['wonderland'],
    pattern: /\bMad Hatter\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const shifts = bs?.madHatterTeaShifts ?? 0;
      return {
        id: 'boss_wonderland_mad_hatter',
        name: 'Mad Hatter',
        title: 'Host of the Endless Unbirthday Tea Party',
        biomeId: getThemeId(state),
        accentHex: '#22D3EE',
        iconKind: 'agent',
        status: 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, 'cornucopia'),
        threatLevel: 'TEA-PARTY HOST',
        traits: [
          'Hosts the Mad Tea-Party Pavilion',
          '“Change Places!” Shuffles Sectors Pre-Final',
          'Pours Enchanted Tea for Madness Surge (+1.2 Combat) or Size Shifts',
          `${shifts} “Change Places!” Shuffle${shifts === 1 ? '' : 's'} Triggered`,
        ],
        loreNote:
          'Forever stuck at six o’clock tea time—serving steaming Earl Grey, manic Madness Surges, and chaotic seat swaps across the chessboard arena.',
      };
    },
  },

  // ---- WONDERLAND: QUEEN OF HEARTS' CARD GUARD ----
  {
    id: 'wonderland_card_guard',
    biomes: ['wonderland'],
    pattern: /\bCard Guard\b|\bHearts Card Guard\b|\bQueen of Hearts\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /card soldiers|hearts guard|card guard/i);
      const bounty = bs?.queenBountyTargetId ? state.tributes[bs.queenBountyTargetId] : null;
      return {
        id: 'boss_wonderland_card_guard',
        name: 'Queen of Hearts’ Card Guard',
        title: 'Royal Halberdiers of the Croquet Ground',
        biomeId: getThemeId(state),
        accentHex: '#F43F5E',
        iconKind: 'villain',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.cardSoldiersLocation ?? 'field'),
        threatLevel: 'ROYAL BOUNTY PATROL',
        traits: [
          bounty?.alive ? `Currently Hunting Bounty: ${bounty.name}` : 'Patrolling the Queen’s Croquet Ground',
          'Enforces “Painting the Roses Red” Inspections',
          `${bs?.queenBountiesCollected ?? 0} Royal Bount${(bs?.queenBountiesCollected ?? 0) === 1 ? 'y' : 'ies'} Collected`,
        ],
        loreNote:
          'Two-dimensional lacquered halberdiers marching in lockstep to the Queen’s shrieks of “OFF WITH THEIR HEAD!”—relentlessly tracking her marked bounty target.',
      };
    },
  },

  // ---- NUTCRACKER TOY KINGDOM: SEVEN-HEADED MOUSE KING (BOSS) ----
  {
    id: 'nutcracker_mouse_king',
    biomes: ['nutcracker_kingdom'],
    pattern: /\bSeven-Headed Mouse King\b|\bMouse King\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /mouse king/i);
      const kills = Math.max(ks.kills, bs?.mouseKingKills ?? 0);
      const killedNames =
        bs?.mouseKingKilledNames && bs.mouseKingKilledNames.length > 0
          ? bs.mouseKingKilledNames
          : ks.killedNames;
      const alive = bs?.mouseKingAlive !== false;
      const enraged = Boolean(bs?.mouseKingEnraged);
      const rosterN = Object.keys(state.tributes).length;
      const maxHp = bs?.mouseKingMaxHp ?? (rosterN >= 32 ? 320 : rosterN >= 18 ? 250 : 190);
      const hp = bs?.mouseKingHp ?? (alive ? maxHp : 0);
      const heads = bs?.mouseKingHeadsRemaining ?? (alive ? Math.max(1, Math.min(7, Math.ceil((hp / Math.max(1, maxHp)) * 7))) : 0);
      return {
        id: 'boss_nutcracker_mouse_king',
        name: enraged ? 'Enraged Mouse King' : 'Seven-Headed Mouse King',
        title: `Rodent Monarch of the Midnight Parlor · ${heads}/7 Heads`,
        biomeId: getThemeId(state),
        accentHex: enraged ? '#EF4444' : '#C084FC',
        iconKind: 'villain',
        status: !alive ? 'defeated' : enraged ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.mouseKingLocation),
        threatLevel: enraged ? 'ENRAGED MIDNIGHT BOSS' : 'SEVEN-HEADED BOSS',
        traits: [
          `${heads} of 7 Crowned Heads Remaining (Enrages at ≤3 Heads)`,
          'Leads Midnight Rodent Regiments Against Tin Soldiers',
          'Drops Seven-Headed Mouse Crown (+1.8 Combat) & Tier-4 Rapier on Death',
          ...(bs?.mouseKingSlayerName ? [`Slain by ${bs.mouseKingSlayerName}`] : []),
        ],
        loreNote:
          'When the grandfather clock strikes twelve, the towering Seven-Headed Mouse King marches from beneath the parlor floorboards—only sustained steel, Overwound mainsprings, and the Nutcracker Prince can sever all seven crowns.',
      };
    },
  },

  // ---- NUTCRACKER TOY KINGDOM: THE NUTCRACKER PRINCE ----
  {
    id: 'nutcracker_prince',
    biomes: ['nutcracker_kingdom'],
    pattern: /\bNutcracker Prince\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ally = bs?.nutPrinceAllyId ? state.tributes[bs.nutPrinceAllyId] : null;
      return {
        id: 'boss_nutcracker_prince',
        name: 'The Nutcracker Prince',
        title: 'Enchanted Wooden Commander of the Tin-Soldier Regiment',
        biomeId: getThemeId(state),
        accentHex: '#E11D48',
        iconKind: 'agent',
        status: bs?.nutPrinceRepaired ? 'active' : 'dormant',
        kills: bs?.nutPrinceMouseKills ?? 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.nutPrinceLocation ?? 'cornucopia'),
        threatLevel: 'CHAMPION ALLY',
        traits: [
          ally?.alive
            ? `Bonded Champion: ${ally.name} (+1.6 Combat)`
            : bs?.nutPrinceRepaired
            ? 'Awakened & Searching for a Champion'
            : 'Cracked & Unwound Beneath the Grand Yuletide Tree',
          'Charges the Seven-Headed Mouse King During Midnight Battles',
          'Rallies Crimson Tin-Soldier Regiments',
        ],
        loreNote:
          'Carved by Herr Drosselmeyer and cursed into varnished walnut, the Nutcracker Prince awakens at midnight to lead the Tin Soldiers against the Mouse King.',
      };
    },
  },

  // ---- NUTCRACKER TOY KINGDOM: HERR DROSSELMEYER ----
  {
    id: 'nutcracker_drosselmeyer',
    biomes: ['nutcracker_kingdom'],
    pattern: /\bHerr Drosselmeyer\b|\bDrosselmeyer\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const visits = bs?.drosselmeyerVisits ?? 0;
      return {
        id: 'boss_nutcracker_drosselmeyer',
        name: 'Herr Drosselmeyer',
        title: 'Master Clockmaker & Enigmatic Toymaker',
        biomeId: getThemeId(state),
        accentHex: '#FBBF24',
        iconKind: 'agent',
        status: 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.drosselmeyerLocation ?? 'cornucopia'),
        threatLevel: 'CLOCKWORK ARTIFICER',
        traits: [
          'Gifts Brass Wind-Up Keys (Self-Rewind + Overwound +1.5 Combat)',
          'Forges Tier-4 Clockwork Weapons & Brass Plate Armor',
          `${visits} Workshop Visit${visits === 1 ? '' : 's'} Recorded`,
        ],
        loreNote:
          'Cloaked in velvet with a brass monocle and ticking pockets, Drosselmeyer appears beside chiming pendulum clocks to wind up favored tributes.',
      };
    },
  },

  // ---- NUTCRACKER TOY KINGDOM: SUGAR PLUM FAIRY ----
  {
    id: 'nutcracker_sugar_plum',
    biomes: ['nutcracker_kingdom'],
    pattern: /\bSugar Plum Fairy\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const blessings = bs?.sugarPlumBlessings ?? 0;
      return {
        id: 'boss_nutcracker_sugar_plum',
        name: 'Sugar Plum Fairy',
        title: 'Sovereign of the Sugar Plum Citadel & Land of Sweets',
        biomeId: getThemeId(state),
        accentHex: '#F472B6',
        iconKind: 'agent',
        status: 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.sugarPlumLocation ?? 'field'),
        threatLevel: 'LAND OF SWEETS SOVEREIGN',
        traits: [
          'Bestows Frost-Sugar Ward (+1.0 Combat & Thaws Frostbite for 3 Phases)',
          'Calms Insanity & Gifts Packaged Land of Sweets Rations',
          `${blessings} Court Blessing${blessings === 1 ? '' : 's'} Bestowed`,
        ],
        loreNote:
          'Heralded by shimmering celesta chimes inside the spun-sugar turrets, the Sugar Plum Fairy shields weary tributes from the snowglobe’s midnight frost.',
      };
    },
  },

  // ---- USCSS NOSTROMO (ALIEN, 1979): BIG CHAP, ASH & JONESY ----
  {
    id: 'nostromo_big_chap',
    biomes: ['orbital_station'],
    pattern: /\bBig Chap\b|\bXenomorph Drone\b|\bNostromo Xenomorph\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /big chap|nostromo xenomorph/i);
      const kills = Math.max(ks.kills, bs?.nostromoBigChapKills ?? 0);
      const killedNames =
        bs?.nostromoBigChapKilledNames && bs.nostromoBigChapKilledNames.length > 0
          ? bs.nostromoBigChapKilledNames
          : ks.killedNames;
      const alive = bs?.nostromoBigChapAlive !== false;
      const maxHp = bs?.nostromoBigChapMaxHp ?? 180;
      const hp = bs?.nostromoBigChapHp ?? (alive ? maxHp : 0);
      return {
        id: 'boss_nostromo_big_chap',
        name: bs?.nostromoBigChapEnraged ? 'Big Chap (Enraged Drone)' : 'Big Chap',
        title: 'The Perfect Organism · USCSS Nostromo Xenomorph Drone',
        biomeId: getThemeId(state),
        accentHex: '#22C55E',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : bs?.nostromoBigChapEnraged ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.nostromoBigChapLocation ?? 'forest'),
        threatLevel: 'PERFECT ORGANISM',
        traits: [
          'Stalks Air-Shaft Ducts & Hunts Isolated Tributes',
          'Molecular Acid Blood Burns Attackers & Drops Hull O₂',
          'Driven Back Safely Only by Incinerator Flamethrowers',
          'Killed Only via Airlock Blowout or Narcissus Ejection',
          ...(bs?.nostromoBigChapSlayerName
            ? [`Ejected by ${bs.nostromoBigChapSlayerName} (${bs.nostromoBigChapKillMethod ?? 'Airlock Blowout'})`]
            : []),
        ],
        loreNote:
          '“Its structural perfection is matched only by its hostility.” One relentless biomechanical nightmare stalking the creaking industrial vents of the USCSS Nostromo.',
      };
    },
  },
  {
    id: 'nostromo_ash',
    biomes: ['orbital_station'],
    pattern: /\bAsh\b|\bScience Officer Ash\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = bs?.nostromoAshAlive !== false;
      const exposed = Boolean(bs?.nostromoAshExposed);
      return {
        id: 'boss_nostromo_ash',
        name: exposed ? 'Ash (Rogue Synthetic)' : 'Science Officer Ash',
        title: 'Weyland-Yutani Hyperdyne 120-A/2 · Special Order 937',
        biomeId: getThemeId(state),
        accentHex: exposed ? '#EF4444' : '#F59E0B',
        iconKind: 'agent',
        status: !alive ? 'defeated' : exposed ? 'enraged' : 'active',
        kills: bs?.nostromoAshKills ?? 0,
        killedNames: bs?.nostromoAshKilledNames ?? [],
        locationLabel: safeLocLabel(state, bs?.nostromoAshLocation ?? 'lake'),
        threatLevel: exposed ? 'HOSTILE SYNTHETIC' : 'COVERT SABOTEUR',
        traits: [
          'Priority One: Ensure Return of Organism · Crew Expendable',
          `Bulkhead Sabotages: ${bs?.nostromoAshSabotages ?? 0}`,
          'Can Be Exposed via MU/TH/UR 6000 (INT 3+) & Decapitated',
          ...(bs?.nostromoAshSlayerName ? [`Decapitated by ${bs.nostromoAshSlayerName}`] : []),
        ],
        loreNote:
          'A covert Weyland-Yutani synthetic science officer programmed to sacrifice the entire Nostromo crew to bring the Xenomorph back alive.',
      };
    },
  },
  {
    id: 'nostromo_jonesy',
    biomes: ['orbital_station'],
    pattern: /\bJonesy\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const carrier = bs?.nostromoJonesyCarrierId ? state.tributes[bs.nostromoJonesyCarrierId] : null;
      return {
        id: 'boss_nostromo_jonesy',
        name: 'Jonesy',
        title: 'USCSS Nostromo Ship’s Cat',
        biomeId: getThemeId(state),
        accentHex: '#FB923C',
        iconKind: 'mutt',
        status: 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.nostromoJonesyLocation ?? 'field'),
        threatLevel: 'LUCKY COMPANION',
        traits: [
          carrier?.alive ? `Currently Carried by ${carrier.name}` : 'Roaming the Nostromo Corridors',
          'Grants +0.45 Combat Awareness & 1-Time Vent Ambush Fatal Save',
          'Hisses Fiercely When Big Chap Lurks Overhead',
        ],
        loreNote:
          'The Nostromo’s orange American Shorthair tabby—remarkably good at sensing overhead Xenomorphs and surviving starship disasters.',
      };
    },
  },

  // ---- LV-426: HADLEY'S HOPE (ALIENS, 1986): QUEEN, WARRIORS, BISHOP & BURKE ----
  {
    id: 'aliens_queen',
    biomes: ['hadleys_hope'],
    pattern: /\bXenomorph Queen\b|\bThe Queen\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /xenomorph queen/i);
      const kills = Math.max(ks.kills, bs?.aliensQueenKills ?? 0);
      const killedNames =
        bs?.aliensQueenKilledNames && bs.aliensQueenKilledNames.length > 0
          ? bs.aliensQueenKilledNames
          : ks.killedNames;
      const alive = bs?.aliensQueenAlive !== false;
      const maxHp = bs?.aliensQueenMaxHp ?? 260;
      const hp = bs?.aliensQueenHp ?? (alive ? maxHp : 0);
      return {
        id: 'boss_aliens_queen',
        name: bs?.aliensQueenEnraged ? 'Xenomorph Queen (Unleashed)' : 'The Xenomorph Queen',
        title: '14-Foot Hive Matriarch · LV-426 Apex Boss',
        biomeId: getThemeId(state),
        accentHex: '#EF4444',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : bs?.aliensQueenEnraged ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.aliensQueenLocation ?? 'forest'),
        threatLevel: 'APEX HIVE MATRIARCH',
        traits: [
          'Guards the Atmosphere Processor Egg Chamber Early',
          'Detaches to Storm Operations & Landing Pad Late Game',
          'Vulnerable to Caterpillar P-5000 Power Loader Brawls',
          ...(bs?.aliensQueenSlayerName
            ? [`Slain by ${bs.aliensQueenSlayerName} (${bs.aliensQueenKillMethod ?? 'Combat'})`]
            : []),
        ],
        loreNote:
          'Towering fourteen feet tall with an armored crest and razor barbed tail, the Xenomorph Queen commands the entire LV-426 Hive.',
      };
    },
  },
  {
    id: 'aliens_warriors',
    biomes: ['hadleys_hope'],
    pattern: /\bXenomorph Warriors?\b|\bHive Swarm\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /xenomorph warriors?|cocooned in the atmosphere processor/i);
      const kills = Math.max(ks.kills, bs?.aliensWarriorKills ?? 0);
      return {
        id: 'boss_aliens_warriors',
        name: `Xenomorph Warriors (${bs?.aliensWarriorsActive ?? 0} Active)`,
        title: 'Hadley’s Hope Swarm Brood · Hive Hunters',
        biomeId: getThemeId(state),
        accentHex: '#38BDF8',
        iconKind: 'mutt',
        status: (bs?.aliensWarriorsActive ?? 0) > 0 ? 'active' : 'defeated',
        kills,
        killedNames: bs?.aliensWarriorKilledNames ?? ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.aliensWarriorLocation ?? 'lake'),
        threatLevel: 'SWARM BROOD',
        traits: [
          `Warriors Slain: ${bs?.aliensWarriorsSlain ?? 0} (${bs?.aliensSentryWarriorKills ?? 0} by UA 571-C Sentry Guns)`,
          'Drag Downed Marines Into the Hive to Be Cocooned',
          'Bypass Welded Blast Doors Through Ceiling Crawlspaces',
        ],
        loreNote:
          'Relentless biomechanical pack hunters crawling through Hadley’s Hope’s walls and ceiling ducts to drag fresh hosts back to the Egg Chamber.',
      };
    },
  },
  {
    id: 'aliens_bishop',
    biomes: ['hadleys_hope'],
    pattern: /\bBishop\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      return {
        id: 'boss_aliens_bishop',
        name: 'Bishop',
        title: 'USCM Hyperdyne 341-B Synthetic · Loyal Ally',
        biomeId: getThemeId(state),
        accentHex: '#22C55E',
        iconKind: 'agent',
        status: bs?.aliensBishopAlive !== false ? 'active' : 'defeated',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.aliensBishopLocation ?? 'cornucopia'),
        threatLevel: 'LOYAL SYNTHETIC ALLY',
        traits: [
          bs?.aliensBishopDropshipReady
            ? 'UD-4L Cheyenne Dropship Ready at Storm Landing Pad!'
            : 'Preparing Remote Dropship Uplink',
          'Assists Wounded Marines in Operations & Medlab',
          'Incapable of Harming Humans by Programming',
        ],
        loreNote:
          '“I prefer the term Artificial Person myself.” Unlike Ash aboard the Nostromo, Bishop risks everything to bring the Cheyenne Dropship down for extraction.',
      };
    },
  },
  {
    id: 'aliens_burke',
    biomes: ['hadleys_hope'],
    pattern: /\bCarter Burke\b|\bBurke\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = bs?.aliensBurkeAlive !== false;
      return {
        id: 'boss_aliens_burke',
        name: bs?.aliensBurkeExposed ? 'Carter Burke (Exposed Traitor)' : 'Carter Burke',
        title: 'Weyland-Yutani Special Projects Director',
        biomeId: getThemeId(state),
        accentHex: '#F59E0B',
        iconKind: 'agent',
        status: !alive ? 'defeated' : bs?.aliensBurkeExposed ? 'enraged' : 'active',
        kills: 0,
        killedNames: [],
        locationLabel: safeLocLabel(state, bs?.aliensBurkeLocation ?? 'cornucopia'),
        threatLevel: 'CORPORATE SABOTEUR',
        traits: [
          'Unlocks Welded Doors & Releases Medlab Facehuggers',
          `Corporate Sabotages: ${bs?.aliensBurkeSabotages ?? 0}`,
          'Prioritizes Percentage Points Over Human Lives',
        ],
        loreNote:
          'A slick Weyland-Yutani corporate executive trying to smuggle a Xenomorph embryo past quarantine regardless of how many Marines die.',
      };
    },
  },

  // ---- VAL VERDE JUNGLE (PREDATOR, 1987): YAUTJA JUNGLE HUNTER ----
  {
    id: 'pred_jungle_hunter',
    biomes: ['predator_jungle'],
    pattern: /\bYautja Jungle Hunter\b|\bJungle Hunter\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /jungle hunter|yautja|plasmacaster|wristblades/i);
      const kills = Math.max(ks.kills, bs?.predHunterTrophySkulls ?? 0);
      const killedNames =
        bs?.predHunterKilledNames && bs.predHunterKilledNames.length > 0
          ? bs.predHunterKilledNames
          : ks.killedNames;
      const alive = bs?.predHunterAlive !== false;
      const maxHp = bs?.predHunterMaxHp ?? 290;
      const hp = bs?.predHunterHp ?? (alive ? maxHp : 0);
      return {
        id: 'boss_pred_jungle_hunter',
        name: bs?.predHunterUnmasked ? 'Yautja Jungle Hunter (Unmasked)' : 'Yautja Jungle Hunter',
        title: 'Val Verde Apex Trophy Stalker · 1987 Hunter',
        biomeId: getThemeId(state),
        accentHex: bs?.predHunterUnmasked ? '#EF4444' : '#F97316',
        iconKind: 'villain',
        status: !alive ? 'defeated' : bs?.predHunterUnmasked ? 'enraged' : 'active',
        hp,
        maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.predHunterLocation ?? 'forest'),
        threatLevel: 'APEX YAUTJA HUNTER',
        traits: [
          bs?.predHunterUnmasked
            ? 'Unmasked Honor Duel Mode (Bio-Mask & Plasmacaster Dropped)'
            : bs?.predHunterCloaked
            ? 'Active Optical Camouflage + Thermal Infrared Vision'
            : 'Cloak Disrupted — Bleeding Glowing Fluorescent Green Blood',
          `Yautja Honor Code: ${bs?.predHunterSparedCount ?? 0} Unarmed/Downed Spared`,
          `Guerrilla Trap Hits Sustained: ${bs?.predTrapHits ?? 0}`,
          ...(bs?.predHunterSlayerName
            ? [`Defeated by ${bs.predHunterSlayerName} (${bs.predHunterKillMethod ?? 'Combat'})`]
            : []),
        ],
        loreNote:
          '“If it bleeds, we can kill it.” An extraterrestrial big-game hunter stalking the hottest summers of Val Verde for worthy armed skulls.',
      };
    },
  },

  // ---- BOUVET ISLAND PYRAMID (AVP, 2004): SCAR, CELTIC, CHOPPER, GRID, QUEEN & WARRIORS ----
  ...(['scar', 'celtic', 'chopper'] as const).map((predId) => ({
    id: `avp_pred_${predId}`,
    biomes: ['avp_pyramid'] as ArenaThemeId[],
    pattern: new RegExp(`\\bYoungblood\\s+${predId}\\b|\\b${predId}\\b`, 'i'),
    build: (state: EngineState): BossEntitySnapshot => {
      const pr = state.biomeSystemState?.avpPredators?.find((p) => p.id === predId);
      const displayName = predId === 'scar' ? 'Scar' : predId === 'celtic' ? 'Celtic' : 'Chopper';
      const alive = pr ? pr.alive : false;
      const ally = pr?.allyTributeId ? state.tributes[pr.allyTributeId] : null;
      return {
        id: `boss_avp_pred_${predId}`,
        name: `Youngblood ${displayName}${pr?.blooded ? ' (Blooded)' : ''}`,
        title: 'Bouvet Island Yautja Blooding Initiate · AVP',
        biomeId: getThemeId(state),
        accentHex: ally ? '#22D3EE' : '#F97316',
        iconKind: 'villain',
        status: !alive ? 'defeated' : pr?.blooded ? 'enraged' : 'active',
        hp: pr?.hp ?? 0,
        maxHp: pr?.maxHp ?? 175,
        kills: (pr?.tributeKills ?? 0) + (pr?.xenoKills ?? 0),
        killedNames: pr?.killedNames ?? [],
        locationLabel: safeLocLabel(state, pr?.location ?? 'forest'),
        threatLevel: pr?.blooded ? 'BLOODED YAUTJA' : 'YOUNGBLOOD PREDATOR',
        traits: [
          pr?.hasPlasmacaster ? 'Armed with Shoulder Plasmacaster' : 'Seeking Sarcophagus Plasmacaster',
          `Kills: ${pr?.tributeKills ?? 0} Tributes · ${pr?.xenoKills ?? 0} Xenomorphs`,
          ...(ally && ally.alive ? [`Enemy-of-My-Enemy Blood Ally: ${ally.name}`] : []),
          ...(pr?.slayerName ? [`Slain by ${pr.slayerName}`] : []),
        ],
        loreNote:
          predId === 'scar'
            ? 'The sharpest and most honorable of the three Bouvet Youngbloods—capable of blood-marking a worthy human warrior against the Hive.'
            : predId === 'celtic'
            ? 'The towering brawler of the trio, armed with heavy gauntlet wristblades and a razor Netgun.'
            : 'The aggressive skull-trophy seeker of the trio, rushing headlong into the Pyramid’s obsidian chambers.',
      };
    },
  })),
  {
    id: 'avp_grid',
    biomes: ['avp_pyramid'],
    pattern: /\bGrid\b|\bNet-Scarred Alpha\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = bs?.avpGridAlive !== false;
      return {
        id: 'boss_avp_grid',
        name: 'Grid (Net-Scarred Alpha)',
        title: 'Bouvet Pyramid Alpha Xenomorph · Predator Killer',
        biomeId: getThemeId(state),
        accentHex: '#A3E635',
        iconKind: 'mutt',
        status: alive ? 'enraged' : 'defeated',
        hp: bs?.avpGridHp ?? 0,
        maxHp: bs?.avpGridMaxHp ?? 160,
        kills: (bs?.avpGridKills ?? 0) + (bs?.avpGridPredatorKills ?? 0),
        killedNames: bs?.avpGridKilledNames ?? [],
        locationLabel: safeLocLabel(state, bs?.avpGridLocation ?? 'forest'),
        threatLevel: 'ALPHA PREDATOR-SLAYER',
        traits: [
          'Cross-Hatched Net Scars Across Armored Dome',
          `Predators Slain: ${bs?.avpGridPredatorKills ?? 0} · Tributes Slain: ${bs?.avpGridKills ?? 0}`,
          'Actively Stalks Youngblood Predators Through Pyramid Walls',
          ...(bs?.avpGridSlayerName ? [`Slain by ${bs.avpGridSlayerName}`] : []),
        ],
        loreNote:
          'Branded with a cross-hatched grid after escaping a Yautja razor-net with acid blood, Grid leads the Pyramid brood with ruthless precision.',
      };
    },
  },
  {
    id: 'avp_queen',
    biomes: ['avp_pyramid'],
    pattern: /\bBouvet Xenomorph Queen\b|\bChained Queen\b|\bUnchained Queen\b|\bXenomorph Queen\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const alive = bs?.avpQueenAlive !== false;
      return {
        id: 'boss_avp_queen',
        name: bs?.avpQueenUnchained ? 'Bouvet Xenomorph Queen (UNCHAINED)' : 'Bouvet Xenomorph Queen (Chained)',
        title: 'Ancient 16-Foot Enslaved Matriarch · Surface Boss',
        biomeId: getThemeId(state),
        accentHex: '#EF4444',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : bs?.avpQueenUnchained ? 'enraged' : 'active',
        hp: bs?.avpQueenHp ?? 0,
        maxHp: bs?.avpQueenMaxHp ?? 350,
        kills: bs?.avpQueenKills ?? 0,
        killedNames: bs?.avpQueenKilledNames ?? [],
        locationLabel: safeLocLabel(state, bs?.avpQueenLocation ?? 'lake'),
        threatLevel: 'ANCIENT HIVE MATRIARCH',
        traits: [
          bs?.avpQueenUnchained
            ? 'Shattered Shackles — Rampaging Across the Frozen Surface!'
            : 'Chained in the Cryo-Vault Producing Ritual Ovomorphs',
          'Can Be Dragged Under Antarctic Ice or Slain in Human–Yautja Duels',
          ...(bs?.avpQueenSlayerName ? [`Slain by ${bs.avpQueenSlayerName}`] : []),
        ],
        loreNote:
          'Held in cryogenic bondage for centuries by Yautja hunters to breed worthy prey, this ancient Queen shatters her shackles with acidic fury once the Pyramid awakens.',
      };
    },
  },
  {
    id: 'avp_warriors',
    biomes: ['avp_pyramid'],
    pattern: /\bPyramid Xenomorph Warriors?\b|\bXenomorph Warriors?\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      return {
        id: 'boss_avp_warriors',
        name: `Pyramid Xenomorph Warriors (${bs?.avpWarriorsActive ?? 0} Active)`,
        title: 'Bouvet Obsidian Brood · 3-Way Hive Pack',
        biomeId: getThemeId(state),
        accentHex: '#84CC16',
        iconKind: 'mutt',
        status: (bs?.avpWarriorsActive ?? 0) > 0 ? 'active' : 'defeated',
        kills: bs?.avpWarriorKills ?? 0,
        killedNames: bs?.avpWarriorKilledNames ?? [],
        locationLabel: safeLocLabel(state, bs?.avpWarriorLocation ?? 'lake'),
        threatLevel: 'PYRAMID HIVE BROOD',
        traits: [
          `Warriors Slain: ${bs?.avpWarriorsSlain ?? 0}`,
          `3-Way Predator vs. Xenomorph Clashes: ${bs?.avpThreeWayClashes ?? 0}`,
          'Ambush Both Armed Humans & Youngblood Predators During Wall Shifts',
        ],
        loreNote:
          'Hatched from ritual Facehugger eggs beneath Bouvet Island, these slick obsidian Warriors hunt anything with a pulse inside the shifting corridors.',
      };
    },
  },

  // ---- GREEN LANTERN: OA ----
  {
    id: 'gl_nekron',
    biomes: ['green_lantern_oa'],
    pattern: /\bNekron\b/i,
    build: (state) => {
      const ns = state.comicWorldState?.nekronState;
      const ks = countBossKills(state, /\bnekron\b|black scythe/i);
      const kills = Math.max(ks.kills, ns?.kills ?? 0);
      const killedNames = (ns?.killedNames && ns.killedNames.length > 0) ? ns.killedNames : ks.killedNames;
      return {
        id: 'boss_nekron',
        name: 'Nekron',
        title: 'Lord of the Unliving · Blackest Night',
        biomeId: getThemeId(state),
        accentHex: '#94A3B8',
        iconKind: 'lantern',
        status: ns ? (ns.alive ? 'enraged' : 'defeated') : 'active',
        hp: ns?.hp,
        maxHp: ns?.maxHp,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, ns?.location),
        threatLevel: 'BLACKEST NIGHT',
        traits: ['Black Lantern Resurrection', 'Death Scythe', 'Emotional Drain', 'Vulnerable to White Light'],
        loreNote: 'Embodiment of absolute death who raises every fallen tribute as a Black Lantern until destroyed.',
      };
    },
  },
  {
    id: 'gl_entities',
    biomes: ['green_lantern_oa'],
    pattern: /\bParallax\b|\bIon\b|\bThe Butcher\b|\bOphidian\b|\bAdara\b|\bProselyte\b|\bPredator Entity\b/i,
    build: (state, text) => {
      const map: [RegExp, string, string, string][] = [
        [/\bParallax\b/i, 'Parallax', 'Entity of Fear (Yellow)', '#FACC15'],
        [/\bIon\b/i, 'Ion', 'Entity of Willpower (Green)', '#22C55E'],
        [/\bThe Butcher\b/i, 'The Butcher', 'Entity of Rage (Red)', '#EF4444'],
        [/\bOphidian\b/i, 'Ophidian', 'Entity of Avarice (Orange)', '#F97316'],
        [/\bAdara\b/i, 'Adara', 'Entity of Hope (Blue)', '#38BDF8'],
        [/\bProselyte\b/i, 'Proselyte', 'Entity of Compassion (Indigo)', '#818CF8'],
        [/\bPredator/i, 'The Predator', 'Entity of Love (Violet)', '#EC4899'],
      ];
      const hit = map.find(([re]) => re.test(text)) ?? map[0];
      const ks = countBossKills(state, hit[0]);
      return {
        id: `boss_entity_${hit[1].toLowerCase().replace(/\s+/g, '_')}`,
        name: hit[1],
        title: `Emotional Spectrum · ${hit[2]}`,
        biomeId: getThemeId(state),
        accentHex: hit[3],
        iconKind: 'lantern',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'COSMIC ENTITY',
        traits: ['Spectrum Manifestation', 'Power Ring Overcharge', 'Host Possession'],
        loreNote: `Living cosmic avatar of the Emotional Spectrum unleashed across Oa.`,
      };
    },
  },

  // ---- STAR TREK: ENTERPRISE ----
  {
    id: 'star_trek_borg',
    biomes: ['star_trek_enterprise'],
    pattern: /\bBorg\b|\bLocutus\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /\bborg\b|assimilat|locutus/i);
      const locutusName = bs?.stLocutusName;
      return {
        id: 'boss_borg',
        name: locutusName && !bs?.stLocutusDefeated ? `Locutus (${locutusName})` : 'The Borg Collective',
        title: 'Cybernetic Assimilation Hive',
        biomeId: getThemeId(state),
        accentHex: '#10B981',
        iconKind: 'borg',
        status: bs?.stBorgCollectiveVictory ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'RESISTANCE IS FUTILE',
        traits: [
          'Shield Frequency Adaptation',
          'Nanoprobe Assimilation',
          `Borg Encounters: ${bs?.stBorgEncountersCount ?? 0}`,
        ],
        loreNote: 'Cybernetic collective invading the Enterprise decks, assimilating fallen or overpowered tributes into drones.',
      };
    },
  },
  {
    id: 'star_trek_q',
    biomes: ['star_trek_enterprise'],
    pattern: /\bQ Continuum\b|\bQ appears\b|\bQ snaps\b|\bQ grins\b|\bQ intervenes\b|\bQ'?s trial\b/i,
    build: (state) => ({
      id: 'boss_q',
      name: 'Q',
      title: 'Omnipotent Trickster · Q Continuum',
      biomeId: getThemeId(state),
      accentHex: '#C084FC',
      iconKind: 'agent',
      status: 'active',
      kills: 0,
      threatLevel: 'OMNIPOTENT',
      traits: ['Reality Warp Snap', 'Humanity Trial', `Visits: ${state.biomeSystemState?.stQVisitCount ?? 1}`],
      loreNote: 'Capricious cosmic judge who rearranges the Enterprise rules on a whim.',
    }),
  },

  // ---- HALO: INSTALLATION 04 ----
  {
    id: 'halo_flood',
    biomes: ['halo_ring'],
    pattern: /\bGravemind\b|\bFlood (?:Outbreak|Swarm|Combat Form|Infection|Hive)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const stage = bs?.haloFloodOutbreakStage ?? 0;
      const ks = countBossKills(state, /\bflood\b|gravemind|infection form/i);
      return {
        id: 'boss_halo_flood',
        name: stage >= 3 ? 'The Gravemind & Flood' : 'The Flood Swarm',
        title: `Parasitic Outbreak · Stage ${stage}/3`,
        biomeId: getThemeId(state),
        accentHex: '#84CC16',
        iconKind: 'flood',
        status: stage >= 2 ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: stage >= 3 ? 'RING CONTAMINATION' : 'BIOHAZARD',
        traits: [
          `Infected Forms: ${bs?.haloFloodInfectionCount ?? 0}`,
          'Combat Form Reanimation',
          'Spore Saturation',
        ],
        loreNote: 'Parasitic hive-mind that reanimates fallen tributes mid-battle as lethal Flood Combat Forms.',
      };
    },
  },

  // ---- THE MATRIX ----
  {
    id: 'matrix_smith',
    biomes: ['matrix_zion'],
    pattern: /\bAgent Smith\b|\bAgent (?:Brown|Jones)\b|\bSentinel(?:s| Swarm)\b/i,
    build: (state, text) => {
      const bs = state.biomeSystemState;
      const isSentinel = /\bSentinel/i.test(text) && !/\bAgent/i.test(text);
      const ks = countBossKills(state, isSentinel ? /sentinel/i : /agent smith|agent/i);
      return {
        id: isSentinel ? 'boss_matrix_sentinels' : 'boss_matrix_smith',
        name: isSentinel ? 'Zion Sentinel Swarm' : 'Agent Smith',
        title: isSentinel ? 'Machine Hunter-Killers' : 'Rogue System Program',
        biomeId: getThemeId(state),
        accentHex: isSentinel ? '#EF4444' : '#22C55E',
        iconKind: 'agent',
        status: ((isSentinel ? bs?.matrixSentinelThreat : bs?.matrixSystemThreat) ?? 0) >= 65 ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: isSentinel
          ? `BREACH ${Math.round(bs?.matrixSentinelThreat ?? 0)}%`
          : `SYSTEM ${Math.round(bs?.matrixSystemThreat ?? 0)}%`,
        traits: isSentinel
          ? ['Cutting Lasers', 'Hovercraft Hull Breach', 'Vulnerable to EMP']
          : ['Bullet-Time Reflexes', 'Host Overwrite', 'Viral Replication'],
        loreNote: isSentinel
          ? 'Tentacled machine-city squids hunting Zion hovercraft outside the Matrix.'
          : 'Relentless sentient security program hunting redpills and copying himself across the simulation.',
      };
    },
  },

  // ---- MORTAL KOMBAT ----
  {
    id: 'mk_boss',
    biomes: ['mortal_kombat_outworld'],
    pattern: /\bGoro\b|\bMotaro\b|\bShao Kahn\b/i,
    build: (state, text) => {
      const bs = state.biomeSystemState;
      const name = /\bShao Kahn\b/i.test(text)
        ? 'Shao Kahn'
        : /\bMotaro\b/i.test(text)
        ? 'Motaro'
        : 'Goro';
      const ks = countBossKills(state, new RegExp(`\\b${name}\\b`, 'i'));
      const isSubBoss = name === bs?.mkBossName;
      return {
        id: `boss_mk_${name.toLowerCase().replace(/\s+/g, '_')}`,
        name,
        title: name === 'Shao Kahn' ? 'Emperor of Outworld' : 'Outworld Tournament Sub-Boss',
        biomeId: getThemeId(state),
        accentHex: '#EF4444',
        iconKind: 'villain',
        status: isSubBoss && bs?.mkBossDefeated ? 'defeated' : 'enraged',
        hp: isSubBoss ? bs?.mkBossHp : undefined,
        maxHp: isSubBoss ? 100 : undefined,
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: isSubBoss ? safeLocLabel(state, bs?.mkBossLocation) : undefined,
        threatLevel: 'KAHN CHAMPION',
        traits: ['Brutal Kombo Finisher', 'Outworld Arena Boss', 'Fatality Threat'],
        loreNote: `Towering champion of Outworld who stalks the tournament grounds looking for worthy challengers.`,
      };
    },
  },

  // ---- DUNE ----
  {
    id: 'dune_sandworm',
    biomes: ['dune_arrakis'],
    pattern: /\bShai-Hulud\b|\bSandworm\b/i,
    build: (state) => {
      const ks = countBossKills(state, /shai-hulud|sandworm/i);
      return {
        id: 'boss_shai_hulud',
        name: 'Shai-Hulud',
        title: 'Great Maker of Arrakis',
        biomeId: getThemeId(state),
        accentHex: '#D97706',
        iconKind: 'kaiju',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'APEX LEVIATHAN',
        traits: ['Rhythmic Step Detection', 'Dune Breach Swallow', 'Crysknife Tooth Source'],
        loreNote: 'Colossal sandworm drawn instantly to rhythmic footsteps and active Holtzman shields.',
      };
    },
  },

  // ---- LOTR / MIDDLE-EARTH ----
  {
    id: 'lotr_bosses',
    pattern: /\bBalrog\b|\bSmaug\b|\bWitch-King\b|\bShelob\b|\bNazg[uû]l\b/i,
    build: (state, text) => {
      const hit = /\bBalrog\b/i.test(text)
        ? { id: 'boss_balrog', name: 'Durin’s Bane (Balrog)', title: 'Demon of Shadow & Flame', hex: '#F97316', kind: 'dragon' as const }
        : /\bSmaug\b/i.test(text)
        ? { id: 'boss_smaug', name: 'Smaug the Golden', title: 'Fire-Drake of Erebor', hex: '#EF4444', kind: 'dragon' as const }
        : /\bShelob\b/i.test(text)
        ? { id: 'boss_shelob', name: 'Shelob', title: 'Great Spider of Cirith Ungol', hex: '#7C3AED', kind: 'mutt' as const }
        : { id: 'boss_witch_king', name: 'Witch-King of Angmar', title: 'Lord of the Nazgûl', hex: '#6366F1', kind: 'villain' as const };
      const ks = countBossKills(state, new RegExp(hit.name.split(' ')[0], 'i'));
      return {
        id: hit.id,
        name: hit.name,
        title: hit.title,
        biomeId: getThemeId(state),
        accentHex: hit.hex,
        iconKind: hit.kind,
        status: 'enraged',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'ANCIENT EVIL',
        traits: ['Shadow Aura', 'Lethal Ambush', 'Middle-earth Boss'],
        loreNote: `Ancient terror roaming the shadowed corridors of the Middle-earth arena.`,
      };
    },
  },

  // ---- 10TH HUNGER GAMES: DR. GAUL'S RAINBOW SNAKES ----
  {
    id: 'hg10_rainbow_snakes',
    biomes: ['tenth_hunger_games'],
    pattern: /\bRainbow (?:Mutt )?(?:Snakes?|Vipers?)\b|\bDr\.? Gaul['’]?s (?:rainbow )?(?:snakes?|vipers?)\b|\biridescent (?:mutt )?(?:snakes?|vipers?)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /rainbow.*(?:snake|viper)|gaul.*(?:snake|viper)|mutt.*snake/i);
      const kills = Math.max(ks.kills, bs?.hg10SnakesKills ?? 0);
      return {
        id: 'boss_hg10_snakes',
        name: 'Dr. Gaul’s Rainbow Snakes',
        title: 'Bioluminescent Capitol Mutt Swarm',
        biomeId: getThemeId(state),
        accentHex: '#F43F5E',
        iconKind: 'mutt',
        status: bs?.hg10SnakesReleased ? 'enraged' : 'dormant',
        kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.hg10SnakesLocation),
        threatLevel: 'EXTREME MUTT',
        traits: ['Scent-Lock Tracking', 'Rapid Neurotoxin', 'Ignores Scent-Token Bearers'],
        loreNote: 'Engineered by Head Gamemaker Dr. Volumnia Gaul to hunt down every tribute lacking a mentor-handled scent token.',
      };
    },
  },

  // ---- 50TH HUNGER GAMES: 2ND QUARTER QUELL MUTTS ----
  {
    id: 'hg50_mutts',
    biomes: ['fiftieth_hunger_games'],
    pattern: /\b(?:Fluffy )?(?:Golden )?(?:Carnivorous )?Squirrels?\b|\b(?:Fluffy )?Pink (?:Razor-Beak )?Birds?\b|\b(?:Candy-Winged |Venomous )?Butterflies\b/i,
    build: (state, text) => {
      const bs = state.biomeSystemState;
      const isSquirrels = /squirrel/i.test(text);
      const isBirds = /bird/i.test(text);
      const name = isSquirrels
        ? 'Golden Carnivorous Squirrels'
        : isBirds
        ? 'Fluffy Pink Razor-Beak Birds'
        : 'Candy-Winged Venomous Butterflies';
      const ks = countBossKills(
        state,
        isSquirrels ? /squirrel/i : isBirds ? /pink.*bird|razor-beak/i : /butterfl/i
      );
      return {
        id: isSquirrels ? 'boss_hg50_squirrels' : isBirds ? 'boss_hg50_birds' : 'boss_hg50_butterflies',
        name,
        title: '50th Quarter Quell Paradise Mutts',
        biomeId: getThemeId(state),
        accentHex: isSquirrels ? '#F59E0B' : isBirds ? '#EC4899' : '#A855F7',
        iconKind: 'mutt',
        status: 'enraged',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.hg50MuttSwarmLoc),
        threatLevel: 'QUARTER QUELL MUTT',
        traits: isSquirrels
          ? ['Swarm Stripping', 'Deceptive Golden Fur', 'Relentless Pursuit']
          : isBirds
          ? ['Piercing Needle Beaks', 'Aerial Dive-Bomb', 'Poisoned Talons']
          : ['Venomous Wing-Sting', 'Acidic Pollen Cloud', 'Lethal Beauty'],
        loreNote: 'Deceptively gorgeous Capitol muttations engineered for the poisoned paradise of the 50th Hunger Games.',
      };
    },
  },

  // ---- ARCTIC STATION: THE THING ----
  {
    id: 'arctic_thing',
    biomes: ['arctic_station'],
    pattern: /\bThe Thing\b|\bThing-creature\b|\bEscaped Thing\b|\bAssimilated Thing\b/i,
    build: (state) => {
      const ks = countBossKills(state, /\bthing\b|assimilat/i);
      const escapedCount = state.arcticStationSystems?.escapedThings?.length ?? 0;
      return {
        id: 'boss_arctic_thing',
        name: 'The Thing',
        title: 'Antarctic Shape-Shifting Assimilator',
        biomeId: getThemeId(state),
        accentHex: '#38BDF8',
        iconKind: 'flood',
        status: state.arcticOutbreakOccurred ? 'enraged' : 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        threatLevel: 'PARANOIA HORROR',
        traits: [
          `Total Assimilated: ${state.arcticStats?.totalAssimilated ?? 0}`,
          `Escaped Forms: ${escapedCount}`,
          'Vulnerable to Fire & Blood Tests',
        ],
        loreNote: 'Extraterrestrial cellular mimic hiding in plain sight among the outpost crew.',
      };
    },
  },

  // ---- SPRINGFIELD: SIDESHOW BOB ----
  {
    id: 'springfield_bob',
    biomes: ['springfield_meltdown'],
    pattern: /\bSideshow Bob\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /sideshow bob/i);
      return {
        id: 'boss_sideshow_bob',
        name: 'Sideshow Bob',
        title: 'Theatrical Vendetta Stalker',
        biomeId: getThemeId(state),
        accentHex: '#DC2626',
        iconKind: 'villain',
        status: 'active',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.springfieldSideshowBobLoc),
        threatLevel: 'STALKER BOSS',
        traits: ['Machete Ambush', 'Opera Aria Warning', 'Weakness: Garden Rakes'],
        loreNote: 'Escaped Springfield mastermind hunting his chosen nemesis across Sector 7G and Moe’s.',
      };
    },
  },

  // ---- ABANDONED WATERPARK: CAPTAIN-SHARK ----
  {
    id: 'waterpark_shark',
    biomes: ['abandoned_waterpark'],
    pattern: /\bCaptain[- ]Shark\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /captain[- ]shark/i);
      return {
        id: 'boss_captain_shark',
        name: 'Captain-Shark Animatronic',
        title: 'Malfunctioning Pier Mascot',
        biomeId: getThemeId(state),
        accentHex: '#0EA5E9',
        iconKind: 'animatronic',
        status: 'enraged',
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, bs?.animatronicLocation),
        threatLevel: 'ROGUE MECH',
        traits: ['Hydraulic Jaws', 'Flooded Track Patrol', 'Live-Wire Spark'],
        loreNote: 'Rusted theme-park shark animatronic patrolling the dark wave pool on short-circuited rails.',
      };
    },
  },

  // ---- HAUNTED CASTLE: COUNT DRACULA ----
  {
    id: 'castle_dracula',
    biomes: ['haunted_castle'],
    pattern: /\bCount Dracula\b|\bDracula\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /count dracula|dracula’s|dracula's/i);
      const kills = Math.max(ks.kills, bs?.castleDraculaKills ?? 0);
      const killedNames =
        bs?.castleDraculaKilledNames && bs.castleDraculaKilledNames.length > 0
          ? bs.castleDraculaKilledNames
          : ks.killedNames;
      const alive = bs?.castleDraculaAlive !== false;
      const hp = bs?.castleDraculaHp ?? (alive ? 6 : 0);
      return {
        id: 'boss_count_dracula',
        name: 'Count Dracula',
        title: 'Vampire Lord of Transylvania',
        biomeId: getThemeId(state),
        accentHex: '#DC2626',
        iconKind: 'villain',
        status: !alive ? 'defeated' : state.isBloodMoon ? 'enraged' : 'active',
        hp,
        maxHp: 6,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.castleDraculaLocation),
        threatLevel: !alive ? 'STAKED' : state.isBloodMoon ? 'BLOOD MOON SOVEREIGN' : 'NOCTURNAL LORD',
        traits: [
          'Hunts By Night · Sleeps in Coffin Sanctum By Day',
          'Sires Vampires & Mesmerizes Thralls',
          'Vulnerable to Ashwood Stakes, Silver & Sun-Bombs',
          ...(bs?.castleDraculaSlayerName ? [`Staked by ${bs.castleDraculaSlayerName}`] : []),
        ],
        loreNote:
          'The ancient crimson-cloaked lord of the Transylvanian castle — terrifying beneath moonlight, vulnerable in his hidden coffin by day.',
      };
    },
  },

  // ---- HAUNTED CASTLE: FRANKENSTEIN'S MONSTER ----
  {
    id: 'castle_frankenstein',
    biomes: ['haunted_castle'],
    pattern: /\bFrankenstein[’']s Monster\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /frankenstein/i);
      const kills = Math.max(ks.kills, bs?.castleFrankensteinKills ?? 0);
      const killedNames =
        bs?.castleFrankensteinKilledNames && bs.castleFrankensteinKilledNames.length > 0
          ? bs.castleFrankensteinKilledNames
          : ks.killedNames;
      const alive = bs?.castleFrankensteinAlive !== false;
      const hp = bs?.castleFrankensteinHp ?? (alive ? 4 : 0);
      return {
        id: 'boss_frankenstein_monster',
        name: "Frankenstein's Monster",
        title: 'Lightning-Charged Flesh-Golem',
        biomeId: getThemeId(state),
        accentHex: '#38BDF8',
        iconKind: 'ogre',
        status: !alive ? 'defeated' : state.isThunderstormPhase ? 'enraged' : 'active',
        hp,
        maxHp: 4,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.castleFrankensteinLocation),
        threatLevel: !alive ? 'DESTROYED' : 'CLOCKTOWER TITAN',
        traits: [
          'Supercharged by Rain & Lightning',
          'Terrified & Repelled by Fire',
          'Spares & Guards Kind Good-Aligned Tributes',
          ...(bs?.castleFrankensteinSlayerName ? [`Defeated by ${bs.castleFrankensteinSlayerName}`] : []),
        ],
        loreNote:
          'A towering stitched colossus awakened by clocktower lightning — unstoppable in storms, yet driven back by flame and softened by kindness.',
      };
    },
  },

  // ---- HAUNTED CASTLE: CRYPT MUMMY ----
  {
    id: 'castle_mummy',
    biomes: ['haunted_castle'],
    pattern: /\b(?:Ancient )?Crypt Mummy\b|\bImhotep\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /crypt mummy|imhotep/i);
      const kills = Math.max(ks.kills, bs?.castleMummyKills ?? 0);
      const killedNames =
        bs?.castleMummyKilledNames && bs.castleMummyKilledNames.length > 0
          ? bs.castleMummyKilledNames
          : ks.killedNames;
      const alive = bs?.castleMummyAlive !== false;
      const hp = bs?.castleMummyHp ?? (alive ? 3 : 0);
      return {
        id: 'boss_crypt_mummy',
        name: 'Imhotep, Crypt Mummy',
        title: 'Cursed Catacomb Guardian',
        biomeId: getThemeId(state),
        accentHex: '#D97706',
        iconKind: 'villain',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 3,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.castleMummyLocation),
        threatLevel: !alive ? 'REDUCED TO ASH' : 'CURSED UNDEAD',
        traits: [
          'Inflicts Lingering Pharaoh Crypt Curse',
          'Cleansed by Silver Amulet or Holy Water',
          'Highly Vulnerable to Fire & Sun-Bombs',
          ...(bs?.castleMummySlayerName ? [`Banished by ${bs.castleMummySlayerName}`] : []),
        ],
        loreNote:
          'Linen-wrapped sorcerer guarding the flooded catacomb sarcophagi — dry bandages ignite swiftly against flame.',
      };
    },
  },

  // ---- HAUNTED CASTLE: THE INVISIBLE MAN ----
  {
    id: 'castle_invisible_man',
    biomes: ['haunted_castle'],
    pattern: /\bInvisible Man\b|\bDr\. Griffin\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /invisible man|dr\. griffin/i);
      const kills = Math.max(ks.kills, bs?.castleInvisibleManKills ?? 0);
      const killedNames =
        bs?.castleInvisibleManKilledNames && bs.castleInvisibleManKilledNames.length > 0
          ? bs.castleInvisibleManKilledNames
          : ks.killedNames;
      const alive = bs?.castleInvisibleManAlive !== false;
      const hp = bs?.castleInvisibleManHp ?? (alive ? 2 : 0);
      return {
        id: 'boss_invisible_man',
        name: 'The Invisible Man',
        title: 'Dr. Griffin · Phantom Stalker',
        biomeId: getThemeId(state),
        accentHex: '#94A3B8',
        iconKind: 'agent',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 2,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.castleInvisibleManLocation),
        threatLevel: !alive ? 'UNMASKED & SLAIN' : 'STEALTH STALKER',
        traits: [
          'Pilfers Rations & Ambushes in Fog',
          'Revealed by Rain Footprints, High INT & Hunters',
          ...(bs?.castleInvisibleManSlayerName ? [`Slain by ${bs.castleInvisibleManSlayerName}`] : []),
        ],
        loreNote:
          'Unseen chemist stalking the candlelit battlements — betrayed only by wet footprints in rain and sharp eyes.',
      };
    },
  },

  // ---- ELDITCH HARBOR: FATHER DAGON ----
  {
    id: 'lovecraft_dagon',
    biomes: ['lovecraft'],
    pattern: /\bFather Dagon\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /father dagon/i);
      const kills = Math.max(ks.kills, bs?.eldritchDagonKills ?? 0);
      const killedNames =
        bs?.eldritchDagonKilledNames && bs.eldritchDagonKilledNames.length > 0
          ? bs.eldritchDagonKilledNames
          : ks.killedNames;
      const alive = bs?.eldritchDagonAlive !== false;
      const hp = bs?.eldritchDagonHp ?? (alive ? 4 : 0);
      return {
        id: 'boss_father_dagon',
        name: 'Father Dagon',
        title: 'Deep-One Sovereign of Devil’s Reef',
        biomeId: getThemeId(state),
        accentHex: '#10B981',
        iconKind: 'kaiju',
        status: !alive ? 'defeated' : state.isThunderstormPhase ? 'enraged' : 'active',
        hp,
        maxHp: 4,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.eldritchDagonLocation),
        threatLevel: !alive ? 'DRIVEN BACK TO REEF' : 'ABYSSAL SOVEREIGN',
        traits: [
          'Empowered by Coastal Rain & Night Tides',
          'Spares Cultists & Stage-3 Deep-One Hybrids',
          'Vulnerable to Dynamite, Shotguns & Elder Wards',
          ...(bs?.eldritchDagonSlayerName ? [`Repelled by ${bs.eldritchDagonSlayerName}`] : []),
        ],
        loreNote:
          'Colossal gilled deity rising from Devil’s Reef to drag outsiders into the black Innsmouth surf.',
      };
    },
  },

  // ---- ELDITCH HARBOR: PROTOPLASMIC SHOGGOTH ----
  {
    id: 'lovecraft_shoggoth',
    biomes: ['lovecraft'],
    pattern: /\b(?:Protoplasmic )?Shoggoth\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /shoggoth/i);
      const kills = Math.max(ks.kills, bs?.eldritchShoggothKills ?? 0);
      const killedNames =
        bs?.eldritchShoggothKilledNames && bs.eldritchShoggothKilledNames.length > 0
          ? bs.eldritchShoggothKilledNames
          : ks.killedNames;
      const alive = bs?.eldritchShoggothAlive !== false;
      const hp = bs?.eldritchShoggothHp ?? (alive ? 4 : 0);
      return {
        id: 'boss_shoggoth',
        name: 'Protoplasmic Shoggoth',
        title: 'Many-Eyed Abyssal Horror ("Tekeli-li!")',
        biomeId: getThemeId(state),
        accentHex: '#84CC16',
        iconKind: 'flood',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 4,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.eldritchShoggothLocation),
        threatLevel: !alive ? 'OBLITERATED' : 'REGENERATING HORROR',
        traits: [
          'Shrugs Off Mundane Blades & Bullets',
          'Regenerates Unless Blasted w/ Dynamite or Fire',
          ...(bs?.eldritchShoggothSlayerName ? [`Destroyed by ${bs.eldritchShoggothSlayerName}`] : []),
        ],
        loreNote:
          'Rolling mass of iridescent black protoplasm piping "Tekeli-li!" as it engulfs everything in the harbor mist.',
      };
    },
  },

  // ---- ELDITCH HARBOR: HOUND OF TINDALOS ----
  {
    id: 'lovecraft_tindalos',
    biomes: ['lovecraft'],
    pattern: /\bHound of Tindalos\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /hound of tindalos/i);
      const kills = Math.max(ks.kills, bs?.eldritchTindalosKills ?? 0);
      const killedNames =
        bs?.eldritchTindalosKilledNames && bs.eldritchTindalosKilledNames.length > 0
          ? bs.eldritchTindalosKilledNames
          : ks.killedNames;
      const alive = bs?.eldritchTindalosAlive !== false;
      const hp = bs?.eldritchTindalosHp ?? (alive ? 3 : 0);
      return {
        id: 'boss_hound_tindalos',
        name: 'Hound of Tindalos',
        title: 'Angular Time-Rift Stalker',
        biomeId: getThemeId(state),
        accentHex: '#A855F7',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 3,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.eldritchTindalosLocation),
        threatLevel: !alive ? 'BANISHED' : 'DIMENSION HUNTER',
        traits: [
          'Tracks Readers of Forbidden Tomes',
          'Lunges Out of Sharp Indoor Corners',
          'Repelled by Elder Signs & Silver Key',
          ...(bs?.eldritchTindalosSlayerName ? [`Banished by ${bs.eldritchTindalosSlayerName}`] : []),
        ],
        loreNote:
          'Lean, blue-smoking dimensional hound that steps out of sharp architectural angles whenever mortals read forbidden books.',
      };
    },
  },

  // ---- ELDITCH HARBOR: STAR-SPAWN OF R'LYEH ----
  {
    id: 'lovecraft_star_spawn',
    biomes: ['lovecraft'],
    pattern: /\bStar-Spawn of R[’']lyeh\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /star-spawn/i);
      const kills = Math.max(ks.kills, bs?.eldritchStarSpawnKills ?? 0);
      const killedNames =
        bs?.eldritchStarSpawnKilledNames && bs.eldritchStarSpawnKilledNames.length > 0
          ? bs.eldritchStarSpawnKilledNames
          : ks.killedNames;
      const alive = Boolean(bs?.eldritchStarSpawnAlive);
      const hp = bs?.eldritchStarSpawnHp ?? (alive ? 5 : 0);
      return {
        id: 'boss_star_spawn',
        name: "Star-Spawn of R'lyeh",
        title: 'Awakened Herald of the Great Old One',
        biomeId: getThemeId(state),
        accentHex: '#2DD4BF',
        iconKind: 'kaiju',
        status: !alive ? 'defeated' : 'enraged',
        hp,
        maxHp: 5,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.eldritchStarSpawnLocation),
        threatLevel: !alive ? 'BANISHED TO R’LYEH' : 'COSMIC APEX',
        traits: [
          'Manifested When The Stars Are Right (100% Awakening)',
          'Shatters Unwarded Minds on Sight',
          'Banished Only by Elder Signs & Heavy Ordnance',
          ...(bs?.eldritchStarSpawnSlayerName ? [`Banished by ${bs.eldritchStarSpawnSlayerName}`] : []),
        ],
        loreNote:
          'A towering bat-winged avatar risen from sunken R’lyeh once open Eldritch Portals push Cosmic Awakening to 100%.',
      };
    },
  },

  // ---- INFERNAL HELLSCAPE: MEPHISTOPHELES, THE CONTRACT BROKER ----
  {
    id: 'infernal_mephistopheles',
    biomes: ['infernal_hellscape'],
    pattern: /\bMephistopheles\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /mephistopheles|debt-collector/i);
      const kills = Math.max(ks.kills, bs?.infernalMephistophelesKills ?? 0);
      const killedNames =
        bs?.infernalMephistophelesKilledNames && bs.infernalMephistophelesKilledNames.length > 0
          ? bs.infernalMephistophelesKilledNames
          : ks.killedNames;
      const alive = bs?.infernalMephistophelesAlive !== false;
      const hp = bs?.infernalMephistophelesHp ?? (alive ? 5 : 0);
      const pacts = bs?.infernalMephistophelesPactsSigned ?? 0;
      const broken = bs?.infernalPactsBrokenCount ?? 0;
      return {
        id: 'boss_infernal_mephistopheles',
        name: 'Mephistopheles, The Contract Broker',
        title: 'Arch-Fiend of Faustian Bargains',
        biomeId: getThemeId(state),
        accentHex: '#EF4444',
        iconKind: 'villain',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 5,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.infernalMephistophelesLocation ?? 'cornucopia'),
        threatLevel: !alive
          ? `BANISHED BY ${bs?.infernalMephistophelesSlayerName ?? 'A SLAYER'}`
          : `HP ${hp}/5 · CONTRACTS: ${pacts}`,
        traits: [
          `Faustian Contracts Sealed: ${pacts}`,
          ...(broken > 0 ? [`Loopholes Exploited: ${broken}`] : []),
          'Countered by INT 3+ Contract Loopholes & Angelic Relics',
          'Dispatches Hellhound Debt-Collectors on Unpaid Tithes',
          ...(bs?.infernalMephistophelesSlayerName ? [`Banished by ${bs.infernalMephistophelesSlayerName}`] : []),
        ],
        loreNote:
          'Velvet-tongued Arch-Fiend who tempts desperate tributes with instant healing and Hellfire power in exchange for Soul Debt and a Blood Tithe.',
      };
    },
  },

  // ---- INFERNAL HELLSCAPE: MALPHAS, ARCH-DEMON BALROG ----
  {
    id: 'infernal_balrog',
    biomes: ['infernal_hellscape'],
    pattern: /\b(Malphas|Arch-Demon Balrog)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /malphas|balrog/i);
      const kills = Math.max(ks.kills, bs?.infernalBalrogKills ?? 0);
      const killedNames =
        bs?.infernalBalrogKilledNames && bs.infernalBalrogKilledNames.length > 0
          ? bs.infernalBalrogKilledNames
          : ks.killedNames;
      const alive = bs?.infernalBalrogAlive !== false;
      const hp = bs?.infernalBalrogHp ?? (alive ? 6 : 0);
      const empowered = Boolean(state.isHeatwaveDay || state.isBloodMoon);
      return {
        id: 'boss_infernal_balrog',
        name: 'Malphas, Arch-Demon Balrog',
        title: 'Winged Colossus of Shadow & Flame',
        biomeId: getThemeId(state),
        accentHex: '#F97316',
        iconKind: 'dragon',
        status: !alive ? 'defeated' : empowered ? 'enraged' : 'active',
        hp,
        maxHp: 6,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.infernalBalrogLocation ?? 'field'),
        threatLevel: !alive
          ? `SLAIN BY ${bs?.infernalBalrogSlayerName ?? 'A CHAMPION'}`
          : `HP ${hp}/6 · ${empowered ? 'HELLFIRE SURGE' : 'APEX DEMON'}`,
        traits: [
          empowered ? 'Supercharged by Heatwave / Blood Moon' : 'Shadow & Flame Colossus',
          'Flaming Many-Tailed Whip Blocks Escapes',
          'Drops Mythic Balrog Ember-Core (+1.8 Combat)',
          ...(bs?.infernalBalrogSlayerName ? [`Slain by ${bs.infernalBalrogSlayerName}`] : []),
        ],
        loreNote:
          'A colossal shadow-and-flame demon stalking the Brimstone Plains whose fury surges during heatwaves and Blood Moons.',
      };
    },
  },

  // ---- INFERNAL HELLSCAPE: BAELOR, THE IRON CHAIN-WARDEN ----
  {
    id: 'infernal_warden',
    biomes: ['infernal_hellscape'],
    pattern: /\b(Baelor|Iron Chain-Warden)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /baelor|chain-warden/i);
      const kills = Math.max(ks.kills, bs?.infernalWardenKills ?? 0);
      const killedNames =
        bs?.infernalWardenKilledNames && bs.infernalWardenKilledNames.length > 0
          ? bs.infernalWardenKilledNames
          : ks.killedNames;
      const alive = bs?.infernalWardenAlive !== false;
      const hp = bs?.infernalWardenHp ?? (alive ? 4 : 0);
      return {
        id: 'boss_infernal_warden',
        name: 'Baelor, The Iron Chain-Warden',
        title: 'Hulking Jailer of the Boiling Lake',
        biomeId: getThemeId(state),
        accentHex: '#FB923C',
        iconKind: 'ogre',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 4,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.infernalWardenLocation ?? 'lake'),
        threatLevel: !alive
          ? `SLAIN BY ${bs?.infernalWardenSlayerName ?? 'A CHAMPION'}`
          : `HP ${hp}/4 · SHACKLE JAILER`,
        traits: [
          'White-Hot Chain Snare (−1.4 Combat for 2 Phases)',
          'Guards Harvested Soul-Embers Along the Boiling Lake',
          'Drops Infernal Iron Chain-Flail & 2 Soul-Embers',
          ...(bs?.infernalWardenSlayerName ? [`Slain by ${bs.infernalWardenSlayerName}`] : []),
        ],
        loreNote:
          'An iron-masked colossus dragging white-hot anchor chains across the Boiling Lake of Phlegethon.',
      };
    },
  },

  // ---- INFERNAL HELLSCAPE: ABADDON, FALLEN SERAPH OF ASH ----
  {
    id: 'infernal_seraph',
    biomes: ['infernal_hellscape'],
    pattern: /\b(Abaddon|Fallen Seraph of Ash)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /abaddon|fallen seraph/i);
      const kills = Math.max(ks.kills, bs?.infernalSeraphKills ?? 0);
      const killedNames =
        bs?.infernalSeraphKilledNames && bs.infernalSeraphKilledNames.length > 0
          ? bs.infernalSeraphKilledNames
          : ks.killedNames;
      const manifested = Boolean(bs?.infernalSeraphManifested);
      const alive = manifested && bs?.infernalSeraphAlive !== false;
      const hp = bs?.infernalSeraphHp ?? (alive ? 5 : 0);
      return {
        id: 'boss_infernal_seraph',
        name: 'Abaddon, Fallen Seraph of Ash',
        title: 'Six-Winged Judge of Deadly Sins',
        biomeId: getThemeId(state),
        accentHex: '#FACC15',
        iconKind: 'villain',
        status: !manifested ? 'dormant' : !alive ? 'defeated' : 'active',
        hp,
        maxHp: 5,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.infernalSeraphLocation),
        threatLevel: !manifested
          ? 'DORMANT · WATCHING FOR SINS'
          : !alive
            ? `FELLED BY ${bs?.infernalSeraphSlayerName ?? 'A CHAMPION'}`
            : `HP ${hp}/5 · SIN JUDGMENT`,
        traits: [
          'Hunts Sin-Marked & Soul-Indebted Tributes',
          'Spares Pure-Soul Tributes (Bestows Healing Grace)',
          'Drops Archangel’s Sun-Blade & Seraphic Aegis',
          ...(bs?.infernalSeraphSlayerName ? [`Felled by ${bs.infernalSeraphSlayerName}`] : []),
        ],
        loreNote:
          'A charred six-winged seraph wreathed in white-gold cinders who descends mid-game to punish Sin-Marked tributes and spare Pure Souls.',
      };
    },
  },

  // ---- GIANT INSECT HIVE: VESPA, BROOD-MOTHER HORNET QUEEN ----
  {
    id: 'hive_vespa',
    biomes: ['giant_insect_hive'],
    pattern: /\b(Vespa|Brood-Mother Hornet Queen)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /vespa|brood-mother hornet queen/i);
      const kills = Math.max(ks.kills, bs?.hiveVespaKills ?? 0);
      const killedNames =
        bs?.hiveVespaKilledNames && bs.hiveVespaKilledNames.length > 0
          ? bs.hiveVespaKilledNames
          : ks.killedNames;
      const alive = bs?.hiveVespaAlive !== false;
      const hp = bs?.hiveVespaHp ?? (alive ? 5 : 0);
      const alert = bs?.hiveColonyAlert ?? 20;
      const enraged = Boolean(state.isBloodMoon || alert >= 75);
      return {
        id: 'boss_hive_vespa',
        name: 'Vespa, Brood-Mother Hornet Queen',
        title: 'Matriarch of the Royal Brood-Chamber',
        biomeId: getThemeId(state),
        accentHex: '#F59E0B',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 5,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.hiveVespaLocation ?? 'cornucopia'),
        threatLevel: !alive
          ? `SLAIN BY ${bs?.hiveVespaSlayerName ?? 'A CHAMPION'}`
          : enraged
            ? `HP ${hp}/5 · ${state.isBloodMoon ? 'SWARM FRENZY' : 'COLONY RAGE'}`
            : `HP ${hp}/5 · ALERT ${alert}%`,
        traits: [
          'Hunts Royal Jelly Thieves & Alarm-Marked Intruders',
          'Enraged During Swarm Feeding Frenzy & Alert 75%+',
          'Drops Royal Queen Stinger & Queen’s Pheromone Crown',
          ...(bs?.hiveVespaSlayerName ? [`Slain by ${bs.hiveVespaSlayerName}`] : []),
        ],
        loreNote:
          'A colossal golden-black hornet sovereign defending the Royal Brood-Chamber with venom-dripping fury.',
      };
    },
  },

  // ---- GIANT INSECT HIVE: ARACHNE, SILK-WEAVER MATRIARCH ----
  {
    id: 'hive_arachne',
    biomes: ['giant_insect_hive'],
    pattern: /\b(Arachne|Silk-Weaver Matriarch)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /arachne|silk-weaver matriarch/i);
      const kills = Math.max(ks.kills, bs?.hiveArachneKills ?? 0);
      const killedNames =
        bs?.hiveArachneKilledNames && bs.hiveArachneKilledNames.length > 0
          ? bs.hiveArachneKilledNames
          : ks.killedNames;
      const alive = bs?.hiveArachneAlive !== false;
      const hp = bs?.hiveArachneHp ?? (alive ? 4 : 0);
      return {
        id: 'boss_hive_arachne',
        name: 'Arachne, Silk-Weaver Matriarch',
        title: 'Ambush Sovereign of the Webbed Grove',
        biomeId: getThemeId(state),
        accentHex: '#A855F7',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 4,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.hiveArachneLocation ?? 'forest'),
        threatLevel: !alive
          ? `SLAIN BY ${bs?.hiveArachneSlayerName ?? 'A CHAMPION'}`
          : `HP ${hp}/4 · WEB STALKER`,
        traits: [
          'Senses Silk-Cocooned Tributes & Hunts Trapped Prey',
          'Binds Grazed Victims in Adhesive Spider-Silk Cocoons',
          'Drops Venom Fang Daggers & Spider-Silk Cloak',
          ...(bs?.hiveArachneSlayerName ? [`Slain by ${bs.hiveArachneSlayerName}`] : []),
        ],
        loreNote:
          'A colossal orb-weaver stalking the Silk-Webbed Mycelium Grove, sensing every tremor across her braided canopy snares.',
      };
    },
  },

  // ---- GIANT INSECT HIVE: TITANUS, ARMORED GOLIATH BEETLE ----
  {
    id: 'hive_titanus',
    biomes: ['giant_insect_hive'],
    pattern: /\b(Titanus|Armored Goliath Beetle)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /titanus|armored goliath beetle/i);
      const kills = Math.max(ks.kills, bs?.hiveTitanusKills ?? 0);
      const killedNames =
        bs?.hiveTitanusKilledNames && bs.hiveTitanusKilledNames.length > 0
          ? bs.hiveTitanusKilledNames
          : ks.killedNames;
      const alive = bs?.hiveTitanusAlive !== false;
      const hp = bs?.hiveTitanusHp ?? (alive ? 4 : 0);
      return {
        id: 'boss_hive_titanus',
        name: 'Titanus, Armored Goliath Beetle',
        title: 'Living Battering Ram of the Chitin Tunnels',
        biomeId: getThemeId(state),
        accentHex: '#84CC16',
        iconKind: 'ogre',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 4,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.hiveTitanusLocation ?? 'field'),
        threatLevel: !alive
          ? `CRACKED BY ${bs?.hiveTitanusSlayerName ?? 'A CHAMPION'}`
          : `HP ${hp}/4 · ARMORED RAM`,
        traits: [
          'Thick Iron Carapace (Weak to Formic Acid & Sunder Mauls)',
          'Charges Through Narrow Chitin-Spine Colony Tunnels',
          'Drops Goliath Horn War-Maul & Goliath Beetle Carapace',
          ...(bs?.hiveTitanusSlayerName ? [`Slain by ${bs.hiveTitanusSlayerName}`] : []),
        ],
        loreNote:
          'A bus-sized armored rhinoceros beetle bulldozing straight down the honeycombed tunnels of the super-colony.',
      };
    },
  },

  // ---- GIANT INSECT HIVE: ORCHID-MANTIS APEX ----
  {
    id: 'hive_mantis',
    biomes: ['giant_insect_hive'],
    pattern: /\b(Orchid-Mantis Apex|Orchid-Mantis)\b/i,
    build: (state) => {
      const bs = state.biomeSystemState;
      const ks = countBossKills(state, /orchid-mantis/i);
      const kills = Math.max(ks.kills, bs?.hiveMantisKills ?? 0);
      const killedNames =
        bs?.hiveMantisKilledNames && bs.hiveMantisKilledNames.length > 0
          ? bs.hiveMantisKilledNames
          : ks.killedNames;
      const alive = bs?.hiveMantisAlive !== false;
      const hp = bs?.hiveMantisHp ?? (alive ? 4 : 0);
      return {
        id: 'boss_hive_mantis',
        name: 'Orchid-Mantis Apex',
        title: 'Camouflaged Assassin of the Amber Cistern',
        biomeId: getThemeId(state),
        accentHex: '#EC4899',
        iconKind: 'mutt',
        status: !alive ? 'defeated' : 'active',
        hp,
        maxHp: 4,
        kills,
        killedNames,
        locationLabel: safeLocLabel(state, bs?.hiveMantisLocation ?? 'lake'),
        threatLevel: !alive
          ? `FELLED BY ${bs?.hiveMantisSlayerName ?? 'A CHAMPION'}`
          : `HP ${hp}/4 · AMBER AMBUSH`,
        traits: [
          'Near-Invisible Petal Camouflage Near Amber Cisterns',
          'Countered by High-INT Scouts & Pheromone-Masked Tributes',
          'Drops Twin Mantis Scythes (T4 Bleed)',
          ...(bs?.hiveMantisSlayerName ? [`Slain by ${bs.hiveMantisSlayerName}`] : []),
        ],
        loreNote:
          'A pink-amber apex predator frozen motionless against glowing stalactites until unwary prey steps within scythe reach.',
      };
    },
  },
];

function buildBossCardsForEntry(state: EngineState, entry: LogEntry): BossEntitySnapshot[] {
  const text = entry.text ?? '';
  if (!text) return [];
  const bosses: BossEntitySnapshot[] = [];
  const addedIds = new Set<string>();

  const pushBoss = (boss: BossEntitySnapshot) => {
    if (addedIds.has(boss.id)) return;
    addedIds.add(boss.id);
    bosses.push(boss);
  };

  // 1. Dynamic Comic Crisis Bosses (active + history)
  const cw = state.comicWorldState;
  if (cw) {
    const crisisPool = [
      ...(cw.activeCrisisBoss ? [cw.activeCrisisBoss] : []),
      ...(cw.crisisBossHistory ?? []),
    ];
    for (const cb of crisisPool) {
      if (!cb?.name) continue;
      const re = new RegExp(`\\b${cb.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (re.test(text)) {
        pushBoss({
          id: `boss_crisis_${cb.id}`,
          name: cb.name,
          title: cb.title || 'Roaming Crisis Boss',
          biomeId: getThemeId(state),
          accentHex: '#F43F5E',
          iconKind: 'villain',
          status: cb.alive ? 'enraged' : 'defeated',
          hp: cb.hp,
          maxHp: cb.maxHp,
          kills: cb.kills ?? 0,
          killedNames: cb.killedNames ?? [],
          locationLabel: safeLocLabel(state, cb.location),
          threatLevel: 'CRISIS BOSS',
          traits: [
            cb.alive ? `HP: ${cb.hp}/${cb.maxHp}` : 'Defeated in Arena',
            cb.slayerNames && cb.slayerNames.length > 0
              ? `Slain by: ${cb.slayerNames.join(', ')}`
              : 'Multi-Tribute Raid Threat',
          ],
          loreNote: `${cb.name} (${cb.title}) descended into the arena as a universe-level crisis threat.`,
        });
      }
    }
  }

  // 2. Dynamic Halo Active Bosses (Regret, Guilty Spark, Tartarus, Scarab, Phantom, Spartan-Killer)
  const haloBosses = state.biomeSystemState?.haloActiveBosses ?? [];
  for (const hb of haloBosses) {
    const re = new RegExp(`\\b${hb.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (re.test(text)) {
      const ks = countBossKills(state, re);
      pushBoss({
        id: `boss_halo_${hb.uid}`,
        name: hb.name,
        title: 'Installation 04 High-Value Target',
        biomeId: getThemeId(state),
        accentHex: hb.bossId === 'guilty_spark' ? '#38BDF8' : '#A855F7',
        iconKind: 'villain',
        status: hb.alive ? 'enraged' : 'defeated',
        hp: hb.hp,
        maxHp: hb.maxHp,
        kills: ks.kills,
        killedNames: ks.killedNames,
        locationLabel: safeLocLabel(state, hb.location),
        threatLevel: `COMBAT ${hb.combatScore}`,
        traits: [`HP: ${hb.hp}/${hb.maxHp}`, 'Covenant / Forerunner Boss'],
        loreNote: `High-value Halo boss patrolling ${safeLocLabel(state, hb.location) ?? 'Installation 04'}.`,
      });
    }
  }

  // 3. Static Biome Boss Rules
  for (const rule of STATIC_BOSS_RULES) {
    if (rule.biomes && !rule.biomes.includes(getThemeId(state))) continue;
    if (!rule.pattern.test(text)) continue;
    if (rule.excludePattern && rule.excludePattern.test(text)) continue;
    pushBoss(rule.build(state, text));
  }

  return bosses;
}

/**
 * Attaches NPC Ally cards (with allied tribute color, included automatically on
 * combat entries) and Biome Boss cards (with distinct boss styling & tracked stats)
 * to a LogEntry during snapshot enrichment.
 */
export function attachNpcAllyAndBossCards(
  state: EngineState,
  entry: LogEntry,
  colorMap: Record<string, string>
): void {
  if (!entry || !entry.text) return;
  const isVictorMessage = Boolean(entry.victorIds && entry.victorIds.length > 0);
  if (isVictorMessage || entry.category === 'weather') return;

  const npcAllies = buildNpcAlliesForEntry(state, entry, colorMap);
  if (npcAllies.length > 0) {
    entry.involvedNpcAllies = npcAllies;
  }

  const bosses = buildBossCardsForEntry(state, entry);
  if (bosses.length > 0) {
    entry.involvedBosses = bosses;
  }
}

/**
 * Builds an inspectable BossEntitySnapshot for a roaming boss, Kaiju, or arena entity
 * rendered on the Live Arena Map, reusing all rich static & dynamic boss rules.
 */
export function buildBossCardForMapEntity(
  state: EngineState,
  entityName: string,
  location?: LocationId | null,
  fallback?: {
    id?: string;
    colorHex?: string;
    detail?: string;
    icon?: string;
  }
): BossEntitySnapshot {
  const probeEntry: LogEntry = {
    id: `map_probe_${fallback?.id ?? entityName}`,
    category: 'arena',
    locationId: location ?? undefined,
    text: `${entityName}${fallback?.detail ? ` — ${fallback.detail}` : ''}`,
  };
  const matched = buildBossCardsForEntry(state, probeEntry);
  if (matched.length > 0) {
    const primary = matched[0];
    return {
      ...primary,
      locationLabel: safeLocLabel(state, location) ?? primary.locationLabel,
    };
  }

  const iconKindMap: Record<string, BossEntitySnapshot['iconKind']> = {
    borg: 'borg',
    flood: 'flood',
    giant: 'ogre',
    dino: 'kaiju',
    beast: 'kaiju',
    ghost: 'lantern',
    army: 'agent',
    krampus: 'villain',
    clone: 'villain',
    ring: 'villain',
  };
  const escaped = entityName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const killStats = escaped
    ? countBossKills(state, new RegExp(escaped, 'i'))
    : { kills: 0, killedNames: [] };

  return {
    id: `map_entity_${fallback?.id ?? entityName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    name: entityName,
    title: fallback?.detail || 'Arena Threat',
    biomeId: getThemeId(state),
    accentHex: fallback?.colorHex || '#F59E0B',
    iconKind: (fallback?.icon && iconKindMap[fallback.icon]) || 'villain',
    status: 'active',
    kills: killStats.kills,
    killedNames: killStats.killedNames,
    locationLabel: safeLocLabel(state, location),
    threatLevel: 'ARENA ENTITY',
    traits: fallback?.detail ? [fallback.detail] : ['Active Arena Entity'],
    loreNote: `${entityName} is actively operating in ${safeLocLabel(state, location) ?? 'the arena'}.`,
  };
}

